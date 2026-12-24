import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const lots = JSON.parse(readFileSync('public/city/block-2-0.json')).buildings
const [powell, joice] = ['0102456', '0017320'].map((id) => lots.find((b) => b.id === id))
let server, Batch, terrain, sacSouth, measuredRoof
before(async () => {
  server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  const geometry = await server.ssrLoadModule('/src/geometry.ts')
  Batch = geometry.Batch
  const { grid } = JSON.parse(readFileSync('public/city/district.json'))
  const h = readFileSync('public/city/heights.bin')
  terrain = new geometry.Elevation(grid, new Float32Array(h.buffer, h.byteOffset, h.length / 4))
  sacSouth = (await server.ssrLoadModule('/src/sacSouth.ts')).sacSouth
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())

test('The Powell and Joice replacements require the original parcel rings', () => {
  const b = new Batch(terrain, {})
  for (const lot of [powell, joice])
    for (const change of [{ id: '0005269' }, { p: lot.p.slice(1) }, { p: [[0, 0], ...lot.p.slice(1)] }])
      assert.equal(sacSouth(b, {}, { ...lot, ...change }), false)
  assert.equal(b.instances.size + b.surfaces.size, 0)
})

test('The upper bays clear the sidewalk and the garage roof stays below the two wings', () => {
  const b = new Batch(terrain, {})
  const walls = []
  for (const lot of [powell, joice]) {
    const saved = structuredClone(lot)
    assert.equal(sacSouth(b, { wall: (p, base, top) => walls.push({ p, base, top }), box() {} }, lot), true)
    assert.deepEqual(lot, saved)
  }
  for (const [lot, x, z, y] of [
    [powell, 9.24, -54.62, 82.42],
    [powell, 9.24, -51.24, 82.42],
    [powell, 9.24, -53, powell.base],
    [powell, 13, -52, 82.4],
    [powell, 20, -53, 84.23],
    [joice, 62.51, -98.2, 66.16],
    [joice, 67.76, -98.2, 66.16],
    [joice, 60, -94, 66.1],
    [joice, 64.81, -78.62, 68.8],
    [joice, 67, -85, 57.8],
    [joice, 69.63, -87.42, joice.base],
  ])
    assert.equal(measuredRoof(lot, x, z), y, [lot.id, x, z].join(','))
  for (const { p, base, top } of walls) {
    assert.ok(top > base)
    let area = 0
    for (const [i, [x, z]] of p.entries()) {
      const [u, v] = p[(i + 1) % p.length]
      assert.ok(Math.hypot(x - u, z - v) > 0.001)
      area += x * v - z * u
    }
    assert.ok(area < -0.01)
  }
  assert.ok(b.surfaces.has('glass'))
  for (const s of b.surfaces.values()) assert.ok([s.xyz, s.uv, s.rgb].every((a) => a.every(Number.isFinite)))
  for (const s of b.instances.values()) {
    assert.ok(s.matrices.every(Number.isFinite))
    for (let j = 0; j < s.matrices.length; j += 16) {
      const [x, y, z] = s.matrices.slice(j + 12, j + 15)
      assert.ok(x > 8 && x < 71 && y > 50 && y < 85 && z > -99 && z < -49, [x, y, z].join(','))
    }
  }
})

test('Walk to the Powell landing, both Joice doors and the garage on the district terrain', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const walker = new Walker(terrain)
  t.after(() => walker.world.free())
  for (const [lot, x, z] of [
    [powell, 17, -53],
    [joice, 65, -86],
  ]) {
    const pavement = new PlaneGeometry(32, 32, 32, 32).rotateX(-Math.PI / 2).translate(x, 0, z)
    const v = pavement.getAttribute('position')
    for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
    walker.ground(new Mesh(pavement))
    sacSouth(new Batch(terrain, {}), walker, lot)
  }
  const walk = (dx, dz, ticks = 145) => {
    for (let i = 0; i < ticks; i++) walker.tick(dx, dz, 3)
    return walker.position.clone()
  }
  walker.spawn(8.15, -51.24)
  const start = walker.position.clone()
  const landing = walk(1, 0)
  assert.ok(Math.abs(landing.x - 12.58) < 0.06, landing.toArray().join(','))
  assert.ok(landing.y > start.y + 1.16 && landing.y < start.y + 1.4)
  const down = walk(-1, 0, 115)
  assert.ok(down.x < 8.15 && down.y < start.y + 0.13)
  walker.spawn(8.15, -54.45)
  assert.ok(Math.abs(walk(1, 0).x - 9.42) < 0.06)
  for (const [z, end] of [
    [-95.45, 70.31],
    [-93.91, 70.31],
    [-89.31, 69.66],
    [-96.47, 70.81],
  ]) {
    walker.spawn(71.55, z)
    const stop = walk(-1, 0, 62)
    assert.ok(Math.abs(stop.x - end) < 0.06, stop.toArray().join(','))
  }
  for (const x of [62, 68]) {
    walker.spawn(x, -99.48)
    assert.ok(Math.abs(walk(0, 1).z + 97.79) < 0.06)
  }
  walker.spawn(71.1, -98)
  assert.ok(walk(0, 1, 515).z > -73.1)
})
