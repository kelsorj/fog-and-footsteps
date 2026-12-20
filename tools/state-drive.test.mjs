import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { gunzipSync } from 'node:zlib'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))

test('State Drive garage connects the surveyed roof halves and both street openings', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  const { stateGarage, garageLanding, garageGrade, stateDriveCuts } = await server.ssrLoadModule('/src/stateDrive.ts')
  const { measuredHeight, measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const index = read('index')
  const raw = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(index.grid, Float32Array.from(new Int16Array(raw.buffer), x => x / 100))
  const samples = JSON.parse(gunzipSync(readFileSync('public/audit/lidar.json.gz')))
  const skyline = new Uint16Array(new Uint8Array(readFileSync('public/world/skyline.bin')).buffer)
  await R.init()
  const walker = new Walker(terrain)
  t.after(() => walker.world.free())

  const key = '-30_25', lots = read(key).b
  const offset = skyline.slice(2, 2 + index.tiles.indexOf(key)).reduce((sum, n) => sum + n, 0)
  const lot = lots.find(l => l.id === '0000034')
  const k = 2 + skyline[1] + (offset + lots.indexOf(lot)) * 7
  assert.ok(Math.abs(skyline[k + 2] / 10 - 10 + skyline[k + 4] / 20 - 27.03) < 0.08)
  const [, median, , delta] = samples[lot.id]
  assert.ok(Math.abs(lot.base + measuredHeight(lot) - median - delta) < 0.011)

  const batch = new Batch(terrain, {}), colliders = []
  const w = new Wall(batch, ...lot.p[1], ...lot.p[15])
  function point(u, v) {
    const [x, , z] = w.pt(u, 0, v)
    return [x, z]
  }
  const cuts = []
  stateDriveCuts((a, b, radius) => cuts.push([a, b, radius]))
  assert.equal(cuts.length, 2)
  for (const [a, , radius] of cuts) {
    assert.ok(radius >= 4)
    assert.equal(garageGrade(...a, 20), 20)
    assert.equal(garageLanding(...a), undefined)
  }
  assert.equal(garageLanding(...point(66, -43.6)), undefined)
  assert.equal(garageLanding(...point(120, -5), 20), undefined)
  assert.equal(garageLanding(...point(120, -5)), 25.45)
  assert.equal(garageLanding(...point(120, -84)), 28.55)
  assert.equal(garageGrade(...point(66, -7), 20), 12.4)
  assert.equal(stateGarage(batch, { ...lot, p: lot.p.slice(1) }, true, []), undefined)
  for (const near of [false, true]) {
    const parts = stateGarage(batch, lot, near, [], near ? { walker, colliders } : undefined)
    assert.equal(measuredRoof(lot, ...point(119.4, -89)), 33.47)
    assert.equal(measuredRoof(lot, ...point(125, -6)), 25.45)
    if (near) for (const part of parts) walker.wall(part.p, part.base, part.top)
  }
  const height = (x, z, y) => garageLanding(x, z, y) ?? garageGrade(x, z, terrain.at(x, z))
  walker.at = height
  function move(a, c, steps) {
    for (let j = 0; j < steps; j++) walker.tick(a * w.dx - c * w.dz, a * w.dz + c * w.dx, 6)
    for (let j = 0; j < 20; j++) walker.tick(0, 0, 0)
    const { x, y, z } = walker.position
    return [(x - w.x) * w.dx + (z - w.z) * w.dz, (z - w.z) * w.dx - (x - w.x) * w.dz, y - 0.88]
  }
  for (const [start, dir, elevation] of [[-8, 1, 17.7], [141, -1, 19.25]]) {
    walker.spawn(...point(start, -4.4))
    const [u, , y] = move(dir, 0, 184)
    assert.ok(dir > 0 ? u > 8 : u < 124)
    assert.ok(Math.abs(y - elevation) < 0.04)
    assert.ok(Math.abs(move(-dir, 0, 184)[0] - start) < 1.5)
  }
  walker.spawn(...point(122, -4.4))
  assert.ok(move(0, 1, 65)[1] < -0.42)
  walker.spawn(...point(122, -4.4))
  assert.ok(Math.abs(move(-1, 0, 1150)[2] - 27) < 0.04)
  assert.ok(move(0, -1, 423)[1] < -45)
  assert.ok(Math.abs(move(1, 0, 1150)[2] - 28.55) < 0.04)
  assert.ok(move(0, 1, 60)[1] < -43.8)
})
