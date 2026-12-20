import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { gunzipSync } from 'node:zlib'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))

test('Junipero Serra preserves the spire, both entrances and the grade change to Beverly', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  const { junipero, juniperoCuts } = await server.ssrLoadModule('/src/junipero.ts')
  const { measuredHeight, measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const index = read('index')
  const raw = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(index.grid, Float32Array.from(new Int16Array(raw.buffer), x => x / 100))
  const samples = JSON.parse(gunzipSync(readFileSync('public/audit/lidar.json.gz')))
  const skyline = new Uint16Array(new Uint8Array(readFileSync('public/world/skyline.bin')).buffer)
  await R.init()
  const walker = new Walker(terrain)
  t.after(() => walker.world.free())

  const key = '-28_29', lots = read(key).b
  const offset = skyline.slice(2, 2 + index.tiles.indexOf(key)).reduce((sum, n) => sum + n, 0)
  const batch = new Batch(terrain, {}), colliders = []
  const church = lots.find(l => l.id === '0001472')
  const w = new Wall(batch, ...church.p[5], ...church.p[4])
  function point(u, v) {
    const [x, , z] = w.pt(u, 0, v)
    return [x, z]
  }
  const cuts = []
  juniperoCuts((a, b, r) => cuts.push([a, b, r]))
  assert.equal(cuts.length, 3)
  for (const [id, top, overview] of [
    ['0001472', 108.58, 82.02], ['0012649', 76.55, 76.55], ['0001868', 80.99, 80.36],
  ]) {
    const lot = lots.find(l => l.id === id)
    const k = 2 + skyline[1] + (offset + lots.indexOf(lot)) * 7
    assert.ok(Math.abs(skyline[k + 2] / 10 - 10 + skyline[k + 4] / 20 - overview) < 0.08)
    const [, median, , delta] = samples[id]
    assert.ok(Math.abs(top - median - delta) < 0.011)
    assert.ok(Math.abs(lot.base + measuredHeight(lot) - top) < 0.001)
    assert.equal(junipero(batch, { ...lot, p: lot.p.slice(1) }, true, []), undefined)
    for (const near of [false, true]) {
      const parts = junipero(batch, lot, near, [], near ? { walker, colliders } : undefined)
      if (lot === church) {
        assert.equal(measuredRoof(church, ...point(-3.48, 31.29)), 108.58)
        assert.equal(measuredRoof(church, ...point(4.85, 17)), 86.97)
        assert.equal(measuredRoof(church, ...point(-14, 30)), 74.18)
        assert.equal(measuredRoof(church, ...point(14, 72)), church.base)
      }
      if (near) for (const part of parts) walker.wall(part.p, part.base, part.top)
    }
  }
  assert.equal(colliders.length, 2)
  // Recreate the game's five-meter ground mesh across the sloping block.
  const ground = new PlaneGeometry(120, 120, 24, 24).rotateX(-Math.PI / 2).translate(-6775, 0, 7320)
  const p = ground.attributes.position
  for (let i = 0; i < p.count; i++) p.setY(i, terrain.at(p.getX(i), p.getZ(i)))
  walker.ground(new Mesh(ground))
  function move(a, c, steps) {
    for (let j = 0; j < steps; j++) walker.tick(a * w.dx - c * w.dz, a * w.dz + c * w.dx, 6)
    for (let j = 0; j < 20; j++) walker.tick(0, 0, 0)
    const { x, y, z } = walker.position
    return [(x - w.x) * w.dx + (z - w.z) * w.dz, (z - w.z) * w.dx - (x - w.x) * w.dz, y - 0.88]
  }
  for (const v of [21.45, 24.9]) {
    walker.spawn(...point(-26, v))
    const [stop, , y] = move(1, 0, 260)
    assert.ok(Math.abs(stop + 2.63) < 0.09 && Math.abs(y - 73.24) < 0.12, [stop, y])
    assert.ok(move(-1, 0, 260)[0] < -26)
  }
  walker.spawn(...point(-18, 91))
  const [, stop, y] = move(0, -1, 110)
  assert.ok(Math.abs(stop - 82.1) < 0.1 && Math.abs(y - 71.78) < 0.12, [stop, y])
  assert.ok(move(0, 1, 110)[1] > 91)
  for (const [v, end] of [[88.5, 21.3], [72, 4.69]]) {
    walker.spawn(...point(38, v))
    const [u] = move(-1, 0, 410)
    assert.ok(Math.abs(u - end) < 0.11, [v, u])
    assert.ok(move(1, 0, 410)[0] > 38)
  }
})
