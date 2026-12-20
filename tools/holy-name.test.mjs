import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { gunzipSync } from 'node:zlib'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))

test('Holy Name follows the roof survey and both Lawton stairs lead to the doors', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  const { holyName, holyNameCanopies } = await server.ssrLoadModule('/src/holyName.ts')
  const { measuredHeight, measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const index = read('index')
  const raw = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(index.grid, Float32Array.from(new Int16Array(raw.buffer), x => x / 100))
  const samples = JSON.parse(gunzipSync(readFileSync('public/audit/lidar.json.gz')))
  const skyline = new Uint16Array(new Uint8Array(readFileSync('public/world/skyline.bin')).buffer)
  await R.init()
  const walker = new Walker(terrain)
  t.after(() => walker.world.free())

  const key = '-34_10', lots = read(key).b
  const offset = skyline.slice(2, 2 + index.tiles.indexOf(key)).reduce((sum, n) => sum + n, 0)
  const limits = holyNameCanopies(new Map([['-8354.1,2561.1', 0.4]]))
  assert.equal(limits.get('-8354.1,2561.1'), 0.4)
  assert.ok(limits.get('-8427,2586.1') < 0.3)
  const batch = new Batch(terrain, {}), colliders = []
  for (const [id, index, top, overview] of [['0001106', 7, 80.81, 62.7], ['0004908', 5, 54.09, 53.19]]) {
    const lot = lots.find(l => l.id === id)
    const k = 2 + skyline[1] + (offset + lots.indexOf(lot)) * 7
    assert.ok(Math.abs(skyline[k + 2] / 10 - 10 + skyline[k + 4] / 20 - overview) < 0.08)
    const [, median, , delta] = samples[id]
    assert.ok(Math.abs(top - median - delta) < 0.011)
    assert.ok(Math.abs(lot.base + measuredHeight(lot) - top) < 0.001)
    assert.equal(holyName(batch, { ...lot, p: lot.p.slice(1) }, true), undefined)
    const w = new Wall(batch, ...lot.p[index], ...lot.p[index + 1])
    function point(u, v) {
      const [x, , z] = w.pt(u, 0, v)
      return [x, z]
    }
    for (const near of [false, true]) {
      const parts = holyName(batch, lot, near, near ? { walker, colliders } : undefined)
      if (id === '0001106') {
        assert.equal(measuredRoof(lot, ...point(11.14, -30.72)), 80.81)
        assert.ok(measuredRoof(lot, ...point(15, -30.72)) < 71)
        assert.ok(measuredRoof(lot, ...point(11, -1)) < 57)
      } else assert.equal(measuredRoof(lot, ...point(6.2, -17)), 54.09)
      if (near) for (const part of parts) walker.wall(part.p, part.base, part.top)
    }
    function walk(n) {
      for (let j = 0; j < Math.abs(n); j++)
        walker.tick(w.dz * Math.sign(n), -w.dx * Math.sign(n), 3)
      const { x, y, z } = walker.position
      return [(z - w.z) * w.dx - (x - w.x) * w.dz, y]
    }
    const [u, v, end, floor] = id === '0001106' ? [24.79, 2, -7.33, 46.25] : [4.77, 6, 0.33, 42.69]
    walker.box(...w.pt(u, terrain.at(...point(u, v)) - 0.5, 0), 12, 1, 30, w.yaw)
    walker.spawn(...point(u, v))
    const [stop, y] = walk(240)
    assert.ok(Math.abs(stop - end) < 0.07 && Math.abs(y - floor - 0.88) < 0.13, [id, stop, y])
    assert.ok(walk(-240)[0] > v)
    if (id === '0001106') {
      walker.box(...w.pt(-8, 42.3, 0), 12, 1, 16, w.yaw)
      walker.spawn(...point(-8, 3))
      assert.ok(Math.abs(walk(150)[0] + 1.45) < 0.09)
    }
  }
  assert.equal(colliders.length, 2)
})
