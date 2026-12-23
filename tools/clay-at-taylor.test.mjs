import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createServer } from 'vite'

test('Clay east of Taylor keeps accurate roof steps and clear walks beneath its upper bays', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { clayAtTaylor } = await server.ssrLoadModule('/src/clayAtTaylor.ts')
  const { Batch, Elevation, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const { grid } = JSON.parse(readFileSync('public/world/index.json'))
  const data = readFileSync('public/world/relief.bin')
  const ground = new Elevation(
    grid,
    Float32Array.from(new Int16Array(data.buffer, data.byteOffset, data.length / 2), (v) => v / 100),
  )
  const buildings = ['-2_-1', '-1_-1'].flatMap((key) => JSON.parse(readFileSync('public/world/' + key + '.json')).b)
  for (const [id, x, z, roof, door] of [
    ['0057607', -264, -193, 95.32, -261.57],
    ['0037550', -249, -193, 93.02, -246.54],
    ['0037841', -255, -193, 94.37],
    ['0026963', -270, -193, 96.36],
    ['0014401', -241, -193, 92.57],
    ['0015252', -282, -191, 96.76],
    ['0057595', -281, -167, 99.08],
  ]) {
    const lot = buildings.find((v) => v.id === id)
    const source = structuredClone(lot)
    let profile
    for (const near of [false, true]) {
      const b = new Batch(ground, {})
      assert.equal(clayAtTaylor(b, { ...lot, p: lot.p.slice(1) }, near), undefined)
      assert.equal(clayAtTaylor(b, { ...lot, id: 'different' }, near), undefined)
      assert.equal(b.surfaces.size, 0)
      const parts = clayAtTaylor(b, lot, near)
      assert.ok(parts?.length)
      if (profile) assert.deepEqual(parts, profile)
      profile = parts
      assert.deepEqual(lot, source)
      assert.equal(measuredRoof(lot, x, z), roof, id)
      assert.equal(measuredRoof(lot, x, -198.85), lot.base, id)
      if (id === '0015252') assert.equal(measuredRoof(lot, -282, -170), 90.53)
      if (id === '0014401') assert.equal(measuredRoof(lot, -234.48, -196.6), 93.15)
      for (const part of parts) {
        assert.ok(part.top > part.base)
        for (const [px, pz] of part.p) {
          assert.ok(Number.isFinite(px + pz))
          if (part.base < ground.at(px, pz) + 1.92) assert.ok(px > -285.7 && pz > -198.1 && px < -234, id)
        }
      }
      if (door) {
        const open = (z) => !parts.some((part) => part.base < ground.at(door, z) + 1.84 && contains(part.p, door, z))
        assert.equal(open(-196.3), true, id)
        assert.equal(open(-194.65), false, id)
      }
      for (const part of b.surfaces.values())
        assert.ok(part.xyz.every(Number.isFinite) && part.uv.every(Number.isFinite))
      for (const part of b.instances.values()) assert.ok(part.matrices.every(Number.isFinite))
      if (!near) assert.equal(b.instances.size, 0)
    }
  }
})
