import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))

test('Fulton has real passages with solid walls at both detail levels', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { fultonBuilding, fultonOpening } = await server.ssrLoadModule('/src/fulton.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(bytes.buffer), (x) => x / 100),
  )
  for (const [tile, id, paths, xWall, roof] of [
    ['-7_5', '0003539', [-1533], -1541, 28.83],
    ['-12_5', '0002640', [-2876, -2867], -2871.52, 70.74],
  ]) {
    const lot = read(tile).b.find((b) => b.id === id)
    const profiles = []
    for (const near of [false, true]) {
      const item = { ...lot }
      const b = new Batch(terrain, {})
      const stale = { ...lot, p: lot.p.slice(1) }
      assert.equal(fultonBuilding(b, stale, near), undefined)
      assert.equal(fultonOpening(stale, paths[0], 1273), false)
      const parts = fultonBuilding(b, item, near)
      assert.ok(parts.length > 3)
      profiles.push(parts)
      for (const x of paths) {
        assert.equal(fultonOpening(item, x, 1273), true)
        assert.equal(measuredRoof(item, x, 1273), roof)
        for (let z = 1271; z < 1306; z += 0.5) {
          const y = terrain.at(x, z)
          assert.ok(!parts.some((p) => p.base < y + 2 && p.top > y && contains(p.p, x, z)))
        }
      }
      assert.ok(!fultonOpening(item, xWall, 1271))
      assert.ok(parts.some((p) => p.base <= lot.base && contains(p.p, xWall, 1271)))
      for (const group of b.surfaces.values()) assert.ok(group.xyz.every(Number.isFinite))
      for (const group of b.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
    }
    assert.deepEqual(profiles[0], profiles[1])
  }
})
