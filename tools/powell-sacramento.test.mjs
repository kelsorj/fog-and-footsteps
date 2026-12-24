import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const lot = JSON.parse(readFileSync('public/city/block-2-0.json')).buildings.find((b) => b.id === '0013954')
let server, Batch, terrain, powellSacramento, measuredRoof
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
  powellSacramento = (await server.ssrLoadModule('/src/powellSacramento.ts')).powellSacramento
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())

test('The 900 Powell replacement only handles the surveyed parcel', () => {
  const b = new Batch(terrain, {})
  for (const change of [{ id: '0015104' }, { p: lot.p.slice(0, 3) }, { p: [[71, -112], ...lot.p.slice(1)] }])
    assert.equal(powellSacramento(b, {}, { ...lot, ...change }), false)
  assert.equal(b.instances.size + b.surfaces.size, 0)
})

test('The tiled overhangs, low roof and raised housings have local profiles', () => {
  const b = new Batch(terrain, {})
  const saved = structuredClone(lot)
  const walls = []
  assert.equal(powellSacramento(b, { wall: (p, base, top) => walls.push({ p, base, top }), box() {} }, lot), true)
  assert.deepEqual(lot, saved)
  for (const [x, z, y] of [
    [8.8, -119, 77.62],
    [18, -111.9, 77.62],
    [8.2, -119, lot.base],
    [15, -116, 77.1],
    [18.4, -122, 79.45],
    [18, -118.6, 78.09],
    [13.8, -118.6, 78.5],
    [22.7, -118.6, 78.53],
    [26.82, -121, 77.64],
  ])
    assert.equal(measuredRoof(lot, x, z), y)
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
      assert.ok(x > 7 && x < 28 && y > 60 && y < 80 && z > -129 && z < -111, [x, y, z].join(','))
    }
  }
})

test('Walk under the canopy, climb the steps and round both sides of the projecting cornice', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const walker = new Walker(terrain)
  t.after(() => walker.world.free())
  const pavement = new PlaneGeometry(24, 24, 24, 24).rotateX(-Math.PI / 2).translate(17, 0, -118)
  const v = pavement.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  walker.ground(new Mesh(pavement))
  powellSacramento(new Batch(terrain, {}), walker, lot)
  const walk = (dx, dz, ticks = 145) => {
    for (let i = 0; i < ticks; i++) walker.tick(dx, dz, 3)
    return walker.position.clone()
  }
  walker.spawn(7.92, -120.12)
  const start = walker.position.clone()
  const landing = walk(1, 0)
  assert.ok(Math.abs(landing.x - 12.29) < 0.06, landing.toArray().join(','))
  assert.ok(landing.y > start.y + 1.04 && landing.y < start.y + 1.35)
  const down = walk(-1, 0, 115)
  assert.ok(down.x < 8 && down.y < start.y + 0.13)
  for (const z of [-124.5, -115.4]) {
    walker.spawn(7.92, z)
    assert.ok(Math.abs(walk(1, 0).x - 9.27) < 0.06)
  }
  for (const x of [12, 18.3, 25]) {
    walker.spawn(x, -111)
    assert.ok(Math.abs(walk(0, -1).z + 112.35) < 0.06)
  }
  walker.spawn(8.3, -127.4)
  assert.ok(walk(0, 1, 322).z > -111.8)
  walker.spawn(9.1, -111.66)
  assert.ok(walk(1, 0, 365).x > 26.6)
})
