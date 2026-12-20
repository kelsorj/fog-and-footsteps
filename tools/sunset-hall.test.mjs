import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { gunzipSync } from 'node:zlib'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))

test('Sunset Playground and the Noriega bank follow measured roofs and leave open paths', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  const { sunsetHall } = await server.ssrLoadModule('/src/sunsetHall.ts')
  const { measuredHeight, measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const index = read('index')
  const raw = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(index.grid, Float32Array.from(new Int16Array(raw.buffer), x => x / 100))
  const samples = JSON.parse(gunzipSync(readFileSync('public/audit/lidar.json.gz')))
  const skyline = new Uint16Array(new Uint8Array(readFileSync('public/world/skyline.bin')).buffer)
  await R.init()
  const walker = new Walker(terrain)
  t.after(() => walker.world.free())
  const fronts = []
  for (const [key, id, a, c, peak, far, probes] of [
    ['-30_11', '0002372', 0, 1, 95.45, 93.06, [[12.4, -19, 95.45], [10, -45, 87.36], [26, -32, 86.45]]],
    ['-29_12', '0002796', 2, 3, 105.72, 102.63, [[16, -6, 105.72], [26, -5, 105.06], [35, -20, 102.65], [9, -1, 102.65]]],
  ]) {
    const lots = read(key).b
    const lot = lots.find(b => b.id === id)
    const [, median, , delta] = samples[id]
    assert.ok(Math.abs(peak - median - delta) < 0.011, id)
    assert.ok(Math.abs(lot.base + measuredHeight(lot) - peak) < 0.001, id)
    const offset = skyline.slice(2, 2 + index.tiles.indexOf(key)).reduce((sum, n) => sum + n, 0)
    const k = 2 + skyline[1] + (offset + lots.indexOf(lot)) * 7
    assert.ok(Math.abs(skyline[k + 2] / 10 - 10 + skyline[k + 4] / 20 - far) < 0.08, id)
    const empty = new Batch(terrain, {})
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
      assert.equal(sunsetHall(empty, { ...lot, p }, true, []), undefined)
    const w = new Wall(empty, ...lot.p[a], ...lot.p[c])
    fronts.push(w)
    for (const near of [false, true]) {
      const batch = new Batch(terrain, {})
      const parts = sunsetHall(batch, lot, near, [])
      if (!near) assert.equal(Math.max(...parts.map(p => p.top)), peak)
      else for (const p of parts) walker.wall(p.p, p.base, p.top)
      for (const [u, v, level] of probes) {
        const [x, , z] = w.pt(u, 0, v)
        assert.ok(Math.abs(measuredRoof(lot, x, z) - level) < 0.01, id)
      }
      for (const { matrices } of batch.instances.values()) assert.ok(matrices.every(Number.isFinite))
      for (const { xyz } of batch.surfaces.values()) assert.ok(xyz.every(Number.isFinite))
    }
  }

  function walk(w, u, v, du, dv, ticks) {
    const [x, , z] = w.pt(u, 0, v)
    const floor = walker.box(x, terrain.at(x, z) - 0.55, z, 30, 1, 30)
    walker.spawn(x, z)
    const dx = du * w.dx - dv * w.dz, dz = du * w.dz + dv * w.dx
    for (let i = 0; i < ticks; i++) walker.tick(dx, dz, 3)
    walker.world.removeCollider(floor, true)
    return (walker.position.x - x) * dx + (walker.position.z - z) * dz
  }
  const [gym, bank] = fronts
  assert.ok(walk(gym, -7, -42.8, 1, 0, 140) > 6, 'walk through gate')
  assert.ok(walk(gym, -7, -37, 1, 0, 140) < 2.7, 'stop at fence')
  assert.ok(walk(bank, 28, -1.8, 1, 0, 210) > 9, 'walk between columns and glass')
  assert.ok(walk(bank, 36.4, 2, 0, -1, 120) < 2.4, 'stop at a column')
  const door = walk(bank, 40.2, 2, 0, -1, 120)
  assert.ok(door > 4 && door < 4.9, 'reach the recessed door')
})
