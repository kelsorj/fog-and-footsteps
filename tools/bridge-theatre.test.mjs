import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))

test('Geary and Blake have stable profiles with a walkable opening below the Bridge sign', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { bridgeTheatre } = await server.ssrLoadModule('/src/bridgeTheatre.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(bytes.buffer), (x) => x / 100),
  )
  const lots = read('-16_1').b
  const heights = {
    '0006781': 87.02,
    '0112572': 78.96,
    '0123620': 79.48,
    '0023900': 77.62,
    '0022827': 84.35,
  }
  const all = []
  for (const lot of lots) {
    const profiles = []
    for (const near of [false, true]) {
      const b = new Batch(terrain, {})
      const item = { ...lot }
      const parts = bridgeTheatre(b, item, near, [])
      if (!(lot.id in heights)) {
        assert.equal(parts, undefined)
        continue
      }
      assert.equal(bridgeTheatre(b, { ...lot, p: lot.p.slice(1) }, near, []), undefined)
      assert.equal(bridgeTheatre(b, { ...lot, p: [...lot.p.slice(1), lot.p[0]] }, near, []), undefined)
      assert.ok(parts.length)
      assert.ok(Math.abs(heights[lot.id] - item.top) < 0.001)
      profiles.push(parts)
      if (near) all.push(parts)
      for (const group of b.surfaces.values()) assert.ok(group.xyz.every(Number.isFinite))
      for (const group of b.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
      if (lot.id === '0006781') {
        assert.equal(measuredRoof(item, -3848.5, 501.84), 87.02)
        assert.equal(measuredRoof(item, -3848.5, 504.24), 76.25)
        for (const z of [499.4, 500.2, 501, 502, 503, 504, 505]) {
          const above = parts.filter((q) => contains(q.p, -3848.5, z))
          assert.ok(above.length > 0 && above.every((q) => q.base > terrain.at(-3848.5, z) + 2))
        }
      }
    }
    assert.deepEqual(profiles[0], profiles[1])
  }
  assert.equal(all.length, 5)
})
