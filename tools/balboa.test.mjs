import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))

test('Balboa Theatre, adjacent shops and curb planting have stable profiles across tiles', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { balboaBuilding, balboaPlanter } = await server.ssrLoadModule('/src/balboa.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(bytes.buffer), (x) => x / 100),
  )
  const keys = ['-32_2', '-33_2']
  const lots = keys.flatMap((k) => read(k).b)
  const heights = {
    '0008879': 68.7,
    '0029931': 67.31,
    '0015213': 62.32,
    '0035039': 61.13,
    '0037996': 62.38,
  }
  const len = Math.hypot(17.65, 1.7)
  const point = (u, v) => [-8015.83 + (17.65 * u - 1.7 * v) / len, 545.7 + (1.7 * u + 17.65 * v) / len]
  const all = []
  for (const lot of lots) {
    const profiles = []
    for (const near of [false, true]) {
      const b = new Batch(terrain, {})
      const item = { ...lot }
      const parts = balboaBuilding(b, item, near, [])
      if (!(lot.id in heights)) {
        assert.equal(parts, undefined)
        continue
      }
      assert.equal(balboaBuilding(b, { ...lot, p: lot.p.slice(1) }, near, []), undefined)
      assert.equal(balboaBuilding(b, { ...lot, p: [...lot.p.slice(1), lot.p[0]] }, near, []), undefined)
      assert.ok(parts.length)
      assert.ok(Math.abs(heights[lot.id] - item.top) < 0.001)
      profiles.push(parts)
      if (near) all.push(parts)
      for (const group of b.surfaces.values()) assert.ok(group.xyz.every(Number.isFinite))
      for (const group of b.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
      if (lot.id === '0008879') {
        assert.equal(measuredRoof(item, ...point(10.85, 1.5)), 68.7)
        assert.equal(measuredRoof(item, ...point(10.85, 3.4)), 60.32)
        for (const v of [-2, -1, 0, 1, 2, 3, 4]) {
          const xy = point(10.85, v)
          const above = parts.filter((q) => contains(q.p, ...xy))
          assert.ok(above.length > 0 && above.every((q) => q.base > terrain.at(...xy) + 2))
        }
      }
    }
    assert.deepEqual(profiles[0], profiles[1])
  }
  assert.equal(all.length, 5)
  const { streetTrees } = await server.ssrLoadModule('/src/planting.ts')
  const plan = read('planting')
  const trees = keys.flatMap((k) => streetTrees(plan, k, read(k).t))
  assert.equal(trees.filter(([x, z]) => balboaPlanter(x, z)).length, 9)
  assert.equal(balboaPlanter(-8017.2, 551.3), false)
})
