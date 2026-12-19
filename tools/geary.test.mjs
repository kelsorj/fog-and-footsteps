import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))

test('Geary churches and their neighbors retain distinct heights and stable collision profiles', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { gearyBuilding } = await server.ssrLoadModule('/src/geary.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(bytes.buffer), (x) => x / 100),
  )
  const lots = ['-21_1', '-27_0', '-28_0'].flatMap((tile) => read(tile).b)
  const heights = {
    '0006543': 85.1,
    '0009347': 58.06,
    '0001514': 67.36,
    '0009752': 59.87,
    '0000911': 59.71,
    '0001933': 79.48,
    '0006690': 71.28,
    '0008312': 62.61,
    '0008522': 64.69,
    '0130651': 62.33,
  }
  const all = []
  for (const lot of lots) {
    const profiles = []
    for (const near of [false, true]) {
      const b = new Batch(terrain, {})
      const item = { ...lot }
      const parts = gearyBuilding(b, item, near, [])
      if (!(lot.id in heights)) {
        assert.equal(parts, undefined)
        continue
      }
      assert.equal(gearyBuilding(b, { ...lot, p: lot.p.slice(1) }, near, []), undefined)
      assert.equal(gearyBuilding(b, { ...lot, p: [...lot.p.slice(1), lot.p[0]] }, near, []), undefined)
      assert.ok(parts.length)
      assert.ok(Math.abs(heights[lot.id] - item.top) < 0.001, lot.id+" "+item.top)
      profiles.push(parts)
      if (near) all.push(parts)
      for (const group of b.surfaces.values()) assert.ok(group.xyz.every(Number.isFinite))
      for (const group of b.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
      const probe = (i, j, u, v) => {
        const [x, z] = lot.p[i],
          dx = lot.p[j][0] - x,
          dz = lot.p[j][1] - z
        const len = Math.hypot(dx, dz)
        return [x + (u * dx - v * dz) / len, z + (u * dz + v * dx) / len]
      }
      if (lot.id === '0006543') {
        assert.equal(measuredRoof(item, ...probe(3, 6, 10.47, -13.27)), 85.1)
        for (const u of [4.87, 16.04])
          for (const v of [-7.71, -18.84]) assert.equal(measuredRoof(item, ...probe(3, 6, u, v)), 74.91)
      }
      if (lot.id === '0001514') {
        assert.equal(measuredRoof(item, ...probe(0, 6, 5.54, -1.9)), 64.05)
        assert.equal(measuredRoof(item, ...probe(0, 6, 20.29, -2.34)), 67.36)
      }
      if (lot.id === '0000911') {
        assert.equal(measuredRoof(item, ...probe(8, 10, 8, -7)), 57.82)
        for (const u of [21, 29, 34])
          for (const v of [-2, -16, -48]) {
            assert.ok(!parts.some((part) => contains(part.p, ...probe(8, 10, u, v))))
          }
      }
      if (lot.id === '0001933') {
        const [x, z] = lot.p[19]
        const len = Math.hypot(13.62, 1.34)
        const at = (u, v) => [x + (13.62 * u - 1.34 * v) / len, z + (1.34 * u + 13.62 * v) / len]
        for (const u of [2.45, 13.63]) {
          assert.equal(measuredRoof(item, ...at(u, -2.1)), 79.48)
        }
        assert.ok(measuredRoof(item, ...at(8, -2.1)) < 71)
        assert.ok(!parts.some((q) => contains(q.p, ...at(8, 1.24))))
      }
    }
    assert.deepEqual(profiles[0], profiles[1])
  }
  assert.equal(all.length, Object.keys(heights).length)
})
