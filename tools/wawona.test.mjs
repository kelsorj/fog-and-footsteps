import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { gunzipSync } from 'node:zlib'
import { createServer } from 'vite'

const world = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const street = JSON.parse(readFileSync('docs/visual-audit.json')).entries

test('Every Wawona assignment has a usable street view or a comparison from above', () => {
  const roofs = JSON.parse(readFileSync('docs/aerial-checks.json')).entries
  const { segments } = JSON.parse(gunzipSync(readFileSync('public/audit/streets.json.gz')))
  const seen = new Set()
  for (const row of segments.filter((s) => s[1] === 'WAWONA ST')) {
    for (const [id] of row[10]) {
      const matches = (e) => e.id === id && e.segment === row[0] && e.note
      assert.ok(street.some((e) => matches(e) && e.finding !== 'obscured') || roofs.some(matches), id)
      assert.ok(!seen.has(id), id)
      seen.add(id)
    }
  }
  assert.equal(seen.size, 339)
  for (const id of ['0002297', '0064854', '0092690']) {
    const views = street.filter((e) => e.id === id && e.recheck?.note && e.recheck.model !== e.model)
    assert.equal(new Set(views.map((e) => e.angle)).size, 4, id)
  }
})

function checkGeometry(batch, base, top) {
  const { xyz } = batch.surfaces.get('flat')
  assert.ok(xyz.length && xyz.every(Number.isFinite))
  assert.ok(xyz.some((v, i) => i % 3 === 1 && Math.abs(v - top) < 0.001))
  for (const { matrices } of batch.instances.values()) {
    assert.ok(matrices.every(Number.isFinite))
    for (let j = 0; j < matrices.length; j += 16) {
      const y = matrices[j + 13]
      assert.ok(y > base - 2 && y < top + 1.5, 'unexpected instance height ' + y)
    }
  }
}

test('Sloat garden paths and Wawona setbacks stay clear on the game terrain', async () => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const { Batch, Elevation, contains, Wall } = await server.ssrLoadModule('/src/geometry.ts')
    const { sloatGarden } = await server.ssrLoadModule('/src/sloatGarden.ts')
    const { wawonaCottage } = await server.ssrLoadModule('/src/wawona.ts')
    const raw = new Uint8Array(readFileSync('public/world/relief.bin'))
    const terrain = new Elevation(world('index').grid, Float32Array.from(new Int16Array(raw.buffer), (x) => x / 100))
    const c = Math.cos(0.103), s = Math.sin(0.103)
    for (const near of [true, false]) {
      const batch = new Batch(terrain, {})
      const site = sloatGarden(batch, near)
      checkGeometry(batch, 10.26, 18.62)
      const blocked = (u, v) => site.some(({ p }) => contains(p, -9191.74 + u * c - v * s, 4836.93 + u * s + v * c))
      assert.ok(blocked(-5, 12))
      if (near) {
        assert.ok(blocked(8.9, -14) && blocked(18.5, -14))
        assert.ok(blocked(-2.5, 32.45))
        for (const offset of [-0.35, 0, 0.35]) {
          for (let v = -20; v <= 32; v += 0.05) assert.ok(!blocked(12.35 + offset, v), 'center aisle at ' + v)
          for (let u = -9; u < 14; u += 0.05) assert.ok(!blocked(u, 31 + offset), 'behind stop at ' + u)
          for (let u = 5.5; u <= 23; u += 0.05) assert.ok(!blocked(u, 6.8 + offset), 'cross aisle at ' + u)
        }
      }
      for (const id of ['0064854', '0092690']) {
        const lot = world('-26_20').b.find((b) => b.id === id)
        const house = new Batch(terrain, {})
        const parts = wawonaCottage(house, lot, near)
        assert.equal(parts[0].p, lot.p)
        assert.equal(parts.length, near ? 2 : 1)
        checkGeometry(house, lot.base, lot.base + (id === '0064854' ? 6.72 : 7.16))
        const front = new Wall(house, ...lot.p.at(-2), ...lot.p.at(-1))
        const [x, , z] = front.pt(front.len / 2, 0, 3.5)
        assert.ok(!parts.some(({ p }) => contains(p, x, z)))
        assert.equal(wawonaCottage(house, { ...lot, id: '0092691' }, near), undefined)
      }
    }
  } finally {
    await server.close()
  }
})
