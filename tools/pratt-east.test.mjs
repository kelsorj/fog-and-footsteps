import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

test('California bay windows overhang the Pratt sidewalk without blocking the narrow walk', async (t) => {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, watch: null, hmr: false },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => vite.close())
  const { Batch, contains, Elevation } = await vite.ssrLoadModule('/src/geometry.ts')
  const { prattEast } = await vite.ssrLoadModule('/src/prattEast.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
  const lot = read('0_-1').b.find(({ id }) => id === '0008846')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(read('index').grid, Float32Array.from(new Int16Array(bytes.buffer), (y) => y / 100))
  const profiles = []
  for (const near of [true, false]) {
    const batch = new Batch(terrain, {})
    assert.equal(prattEast(batch, { ...lot, id: '0000000' }, near), undefined)
    assert.equal(prattEast(batch, { ...lot, p: lot.p.slice(1) }, near), undefined)
    const parts = prattEast(batch, lot, near)
    profiles.push(parts)
    for (const { xyz } of batch.surfaces.values()) assert.ok(xyz.every(Number.isFinite))
    const clear = (x, z) => parts.every(({ base, p }) => base > terrain.at(x, z) + 1.9 || !contains(p, x, z))
    for (let z = -35.8; z <= -13.2; z += 0.2) {
      assert.ok(clear(98.7, z))
      if (z < -14) assert.ok(!clear(98.97, z))
    }
    assert.ok(clear(104.86, -13.1))
    assert.equal(measuredRoof(lot, 104.86, -13.1), 71.12)
    assert.equal(measuredRoof(lot, 108.1, -20), 71.12)
  }
  assert.deepEqual(profiles[0], profiles[1])
})
