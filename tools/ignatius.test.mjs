import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { gunzipSync } from 'node:zlib'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))

test('Rivera tennis deck follows the scan and keeps players out of the gates, nets and fencing', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  const { ignatius, tennisLanding, courtDrives } = await server.ssrLoadModule('/src/ignatius.ts')
  const { measuredHeight, measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const index = read('index')
  const raw = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(index.grid, Float32Array.from(new Int16Array(raw.buffer), x => x / 100))
  const samples = JSON.parse(gunzipSync(readFileSync('public/audit/lidar.json.gz')))
  const skyline = new Uint16Array(new Uint8Array(readFileSync('public/world/skyline.bin')).buffer)
  await R.init()
  const walker = new Walker(terrain)
  t.after(() => walker.world.free())

  const key = '-34_15', lots = read(key).b
  const lot = lots.find(l => l.id === '0000965')
  const offset = skyline.slice(2, 2 + index.tiles.indexOf(key)).reduce((sum, n) => sum + n, 0)
  const k = 2 + skyline[1] + (offset + lots.indexOf(lot)) * 7
  assert.ok(Math.abs(skyline[k + 2] / 10 - 10 + skyline[k + 4] / 20 - 47.49) < 0.08)
  const [, median, , delta] = samples[lot.id]
  assert.ok(Math.abs(47.64 - median - delta) < 0.011)
  assert.ok(Math.abs(lot.base + measuredHeight(lot) - 47.64) < 0.001)
  const batch = new Batch(terrain, {})
  assert.equal(ignatius(batch, { ...lot, p: lot.p.slice(1) }, true, []), undefined)
  const w = new Wall(batch, ...lot.p[4], ...lot.p[5])
  function point(u, v) {
    const [x, , z] = w.pt(u, 0, v)
    return [x, z]
  }
  const cuts = []
  courtDrives((a, b, r) => cuts.push([a, b, r]))
  assert.equal(cuts.length, 2)
  for (const [a, b, radius] of cuts) {
    assert.ok(radius > 2.5 && Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1]) - 12) < 0.01)
    assert.equal(tennisLanding(...b), undefined)
  }
  const colliders = []
  for (const near of [false, true]) {
    const parts = ignatius(batch, lot, near, [], near ? { walker, colliders } : undefined)
    assert.equal(measuredRoof(lot, ...point(11, -5)), 47.64)
    if (near) for (const part of parts) walker.wall(part.p, part.base, part.top)
  }
  assert.equal(colliders.length, 1)
  walker.at = (x, z) => tennisLanding(x, z) ?? terrain.at(x, z)
  walker.box(...w.pt(30, 44.25, 3), 64, 1, 6, w.yaw)
  function walk(a, b, n) {
    for (let j = 0; j < n; j++) walker.tick(a * w.dx - b * w.dz, a * w.dz + b * w.dx, 3)
    const { x, y, z } = walker.position
    return [(x - w.x) * w.dx + (z - w.z) * w.dz, (z - w.z) * w.dx - (x - w.x) * w.dz, y]
  }
  for (const u of [11.15, 25.16, 39.2, 53.25]) {
    assert.equal(tennisLanding(...point(u, -18.23)), undefined)
    for (const dir of [1, -1]) {
      const start = -18.23 + dir * 14
      walker.spawn(...point(u, start))
      assert.ok(Math.abs(walker.position.y - (47.33 - start * 0.0084 + 0.88)) < 0.025)
      const [, v, y] = walk(0, -dir, 310)
      assert.ok(Math.abs(v + 18.23 - dir * 0.38) < 0.04 && Math.abs(y - 48.36) < 0.03)
    }
  }
  walker.spawn(...point(51, -5))
  assert.ok(Math.abs(walk(1, 0, 300)[0] - 62.26) < 0.05)
  walker.spawn(...point(15.95, 3))
  const [, v, y] = walk(0, -1, 100)
  assert.ok(v > 0 && v < 0.3 && y < 46)
})
