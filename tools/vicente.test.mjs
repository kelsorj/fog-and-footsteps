import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { gunzipSync } from 'node:zlib'
import { createServer } from 'vite'

const row = [
  // Footprint ID, edge facing Vicente, ridge height above the survey datum.
  ['0040195', 13, 7.65],
  ['0043412', 6, 7.45],
  ['0075011', 6, 8.17],
  ['0088628', 5, 7.56],
  ['0033993', 3, 7.2],
]

test('Vicente has street or aerial observations for each assignment and four rechecks per revised house', () => {
  const { segments } = JSON.parse(gunzipSync(readFileSync('public/audit/streets.json.gz')))
  const street = JSON.parse(readFileSync('docs/visual-audit.json')).entries
  const aerial = JSON.parse(readFileSync('docs/aerial-checks.json')).entries
  const observed = new Set(
    [...street.filter((e) => e.finding !== 'obscured'), ...aerial].filter((e) => e.note).map((e) => e.segment + '/' + e.id),
  )
  const assigned = new Set()
  for (const segment of segments.filter((s) => s[1] === 'VICENTE ST')) {
    for (const [id] of segment[10]) {
      assert.ok(observed.has(segment[0] + '/' + id), id)
      assert.ok(!assigned.has(id), id)
      assigned.add(id)
    }
  }
  assert.equal(assigned.size, 305)
  for (const [id] of row) {
    // The corner house is assigned to 16th Avenue.
    const segment = id === '0033993' ? '694000' : '13242000'
    const views = street.filter((e) => e.id === id && e.segment === segment && e.recheck?.note && e.recheck.model !== e.model)
    assert.deepEqual(new Set(views.map((e) => e.angle)), new Set([0, 1, 2, 3]), id)
  }
})

test('Vicente roofs hold their heights at both detail levels and leave both sidewalks open', async () => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const { Batch, Elevation, contains, Wall } = await server.ssrLoadModule('/src/geometry.ts')
    const { vicenteHouse } = await server.ssrLoadModule('/src/vicente.ts')
    const { grid } = JSON.parse(readFileSync('public/world/index.json'))
    const raw = new Uint8Array(readFileSync('public/world/relief.bin'))
    const terrain = new Elevation(grid, Float32Array.from(new Int16Array(raw.buffer), (x) => x / 100))
    const { b } = JSON.parse(readFileSync('public/world/-26_19.json'))
    for (const [id, front, height] of row) {
      const lot = b.find((item) => item.id === id)
      const original = structuredClone(lot.p)
      for (const near of [true, false]) {
        const batch = new Batch(terrain, {})
        const parts = vicenteHouse(batch, lot, near)
        assert.deepEqual(lot.p, original)
        assert.equal(parts.length, 1)
        assert.equal(parts[0].p, lot.p)
        const ridge = lot.base + height
        assert.ok(parts[0].top >= ridge && parts[0].top < ridge + 0.4)
        const { xyz } = batch.surfaces.get('flat')
        assert.ok(xyz.every(Number.isFinite))
        assert.ok(xyz.some((v, i) => i % 3 === 1 && Math.abs(v - ridge) < 0.001), id)
        for (const { matrices } of batch.instances.values()) {
          assert.ok(matrices.every(Number.isFinite))
          for (let j = 13; j < matrices.length; j += 16) {
            assert.ok(matrices[j] > lot.base - 2 && matrices[j] < ridge + 1.5, id + ' at ' + matrices[j])
          }
        }
        for (const edge of id === '0033993' ? [front, front + 1] : [front]) {
          const wall = new Wall(batch, ...lot.p[edge], ...lot.p[(edge + 1) % lot.p.length])
          for (let u = 0; u <= wall.len; u += 0.25) {
            const [x, , z] = wall.pt(u, 0, 4.5)
            assert.ok(!parts.some(({ p }) => contains(p, x, z)), id)
          }
        }
        assert.equal(vicenteHouse(batch, { ...lot, id: '0000000' }, near), undefined)
        assert.equal(vicenteHouse(batch, { ...lot, p: lot.p.slice(1) }, near), undefined)
      }
    }
  } finally {
    await server.close()
  }
})
