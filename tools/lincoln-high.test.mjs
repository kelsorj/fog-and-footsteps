import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { gunzipSync } from 'node:zlib'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))

test('Lincoln High has two facing stepped stands, separate school roofs and a climbable 24th Avenue entrance', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  const { lincolnHigh } = await server.ssrLoadModule('/src/lincolnHigh.ts')
  const { measuredHeight, measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const index = read('index')
  const raw = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(index.grid, Float32Array.from(new Int16Array(raw.buffer), x => x / 100))
  const samples = JSON.parse(gunzipSync(readFileSync('public/audit/lidar.json.gz')))
  const skyline = new Uint16Array(new Uint8Array(readFileSync('public/world/skyline.bin')).buffer)
  await R.init()
  const walker = new Walker(terrain)
  t.after(() => walker.world.free())
  const colliders = []
  const fronts = []
  for (const [key, id, a, c, peak, far, probes] of [
    ['-28_16', '0002404', 0, 1, 125.96, 123.35, [[46, -0.2, 120.74], [46, -10.2, 125.455], [7, -10, 124.4]]],
    ['-29_16', '0014105', 7, 0, 123.12, 121.64, [[18, -1, 120.74], [18, -7.9, 122.9]]],
    ['-28_15', '0000228', 0, 1, 143.88, 139.38, [[10, -5, 139.31], [10, -30, 142.92], [148, -22, 143.88]]],
    ['-28_15', '0000469', 0, 1, 148.32, 143.56, [[16, -40, 148.32], [41, 8, 142.97]]],
    ['-29_15', '0000231', 1, 2, 150.52, 144.1, [[6, -6, 147.62], [55, -9, 150.52], [156, -9, 139.22]]],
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
      assert.equal(lincolnHigh(empty, { ...lot, p }, true, []), undefined)
    const w = new Wall(empty, ...lot.p[a], ...lot.p[c])
    fronts.push(w)
    for (const near of [false, true]) {
      const batch = new Batch(terrain, {})
      const parts = lincolnHigh(batch, lot, near, [], near ? { walker, colliders } : undefined)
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

  function climb(w, u, v, du, dv, grade, rise, ticks) {
    const [x, , z] = w.pt(u, grade, v)
    walker.box(x, grade - 0.5, z, 30, 1, 30)
    walker.spawn(x, z)
    const dx = du * w.dx - dv * w.dz, dz = du * w.dz + dv * w.dx
    const start = walker.position.y
    for (let i = 0; i < ticks; i++) walker.tick(dx, dz, 3)
    assert.ok(walker.position.y > start + rise, [start, walker.position.y, rise].join(' '))
    for (let i = 0; i < ticks + 35; i++) walker.tick(-dx, -dz, 3)
    assert.ok(Math.abs(walker.position.y - start) < 0.1)
  }
  climb(fronts[0], 46.8, 2.7, 0, -1, 120.14, 5, 360)
  climb(fronts[0], 91.75, -12.6, -1, 0, 118.62, 1.45, 225)
  climb(fronts[1], -1, -1, 1, 0, 119.48, 1.1, 110)
  // Enter at the south end and turn into the aisle from the raised apron.
  const west = fronts[1]
  const [x, , z] = west.pt(-1, 0, -1)
  walker.spawn(x, z)
  for (let i = 0; i < 331; i++) walker.tick(west.dx, west.dz, 3)
  assert.ok(Math.abs(walker.position.y - 121.62) < 0.06)
  for (let i = 0; i < 190; i++) walker.tick(west.dz, -west.dx, 3)
  assert.ok(walker.position.y > 123.7)
  for (let i = 0; i < 175; i++) walker.tick(-west.dz, west.dx, 3)
  assert.ok(walker.position.y < 121.8)
  climb(fronts[2], 163, -27.48, -1, 0, 131.66, 1.7, 205)
})
