import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { gunzipSync } from 'node:zlib'
import { createServer } from 'vite'

const houses = ['0147552', '0085812', '0049324', '0051099']

test('Every assignment on the eastern eleven Rivera segments has usable street or aerial evidence', () => {
  const { segments } = JSON.parse(gunzipSync(readFileSync('public/audit/streets.json.gz')))
  const blocks = segments.filter((s) => s[1] === 'RIVERA ST' && s[10].length && Number(s[0]) <= 11056000)
  const { entries } = JSON.parse(readFileSync('docs/visual-audit.json'))
  const { entries: roofs } = JSON.parse(readFileSync('docs/aerial-checks.json'))
  const compared = new Set([...entries, ...roofs]
    .filter((e) => e.finding !== 'obscured' && e.note?.trim() && e.photo && e.model)
    .map((e) => e.segment + '/' + e.id))
  const sites = blocks.flatMap((s) => s[10].map(([id]) => s[0] + '/' + id))
  assert.equal(blocks.length, 11)
  assert.equal(sites.length, 77)
  assert.deepEqual(sites.filter((site) => !compared.has(site)), [])
})

test('Rivera and 18th retain their setbacks, bay windows and open driveway approaches at both distances', async () => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const { Batch, Elevation, Wall, contains } = await server.ssrLoadModule('/src/geometry.ts')
    const { riveraBuilding } = await server.ssrLoadModule('/src/rivera.ts')
    const lots = ['-26_16', '-27_16'].flatMap((key) => JSON.parse(readFileSync('public/world/' + key + '.json')).b)
    const { grid } = JSON.parse(readFileSync('public/world/index.json'))
    const data = new Uint8Array(readFileSync('public/world/relief.bin'))
    const terrain = new Elevation(grid, Float32Array.from(new Int16Array(data.buffer), (x) => x / 100))
    for (const id of houses) {
      const lot = lots.find((b) => b.id === id)
      const original = structuredClone(lot)
      const batch = new Batch(terrain, {})
      const parts = riveraBuilding(batch, lot, true)
      assert.deepEqual(parts, riveraBuilding(batch, lot, false))
      assert.deepEqual(lot, original)
      assert.equal(riveraBuilding(batch, { ...lot, p: lot.p.slice(1) }, true), undefined)
      const moved = structuredClone(lot)
      moved.p[0][0] += 1
      assert.equal(riveraBuilding(batch, moved, true), undefined)
      assert.ok(parts.some((a) => a.p.length >= 4 && a.base > lot.base && a.top >= lot.base + 3), id)
      const street = id === '0147552' || id === '0085812'
      const w = street ? new Wall(batch, ...lot.p[3], ...lot.p[id === '0147552' ? 4 : 0])
        : new Wall(batch, ...lot.p.at(-2), ...lot.p.at(-1))
      const [u, door] = {
        '0147552': [7.6, -1.72], '0085812': [3.64, -1.32],
        '0049324': [1.34, 0], '0051099': [1.95, 0],
      }[id]
      const blocked = (v) => {
        const [x, , z] = w.pt(u, 0, v)
        const y = terrain.at(x, z) + 1.4
        return parts.some((a) => y > a.base && y < a.top && contains(a.p, x, z))
      }
      assert.ok(blocked(door - 0.15), id + ' missing garage')
      for (let v = door + 0.15; v < 7; v += 0.1) assert.equal(blocked(v), false, id + ' blocked apron')
      for (const { p, base, top } of parts) {
        assert.ok(p.flat().every(Number.isFinite) && top > base, id)
        for (const [x, z] of p) {
          const distance = street ? 4061.99 + (x + 6317.49) * 9.75 / 94.26 - z
            : -6505.77 - (z - 4042.53) * 21.01 / 205.94 - x
          assert.ok(distance > 7, id + ' intrudes on sidewalk')
        }
      }
      for (const { xyz } of batch.surfaces.values()) assert.ok(xyz.every(Number.isFinite))
      for (const { matrices } of batch.instances.values()) assert.ok(matrices.every(Number.isFinite))
    }
  } finally {
    await server.close()
  }
})

test('Each Rivera tour house has a new render for every inspected street angle', () => {
  const { entries } = JSON.parse(readFileSync('docs/visual-audit.json'))
  for (const id of houses) {
    const views = entries.filter((e) => e.id === id && e.recheck?.revision === 'rivera-1')
    const angles = id === '0147552' ? [0, 1, 2] : id === '0085812' ? [0, 1, 3] : [0, 1, 2, 3]
    assert.deepEqual(views.map((e) => e.angle).sort(), angles, id)
    assert.ok(views.every((e) => e.recheck.note.trim() && e.recheck.model !== e.model))
  }
})
