import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const lot = JSON.parse(readFileSync('public/city/block-2-0.json')).buildings.find((b) => b.id === '0015103')
let server, Batch, terrain, joiceCorner, measuredRoof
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
  joiceCorner = (await server.ssrLoadModule('/src/joiceCorner.ts')).joiceCorner
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())

test('The Joice corner replacement only handles the surveyed parcel', () => {
  const b = new Batch(terrain, {})
  for (const change of [{ id: '0015104' }, { p: lot.p.slice(0, 3) }, { p: [[71, -112], ...lot.p.slice(1)] }])
    assert.equal(joiceCorner(b, {}, { ...lot, ...change }), false)
  assert.equal(b.instances.size + b.surfaces.size, 0)
})

test('The paired upper bays, parapet and roof house have local profiles', () => {
  const b = new Batch(terrain, {})
  const saved = structuredClone(lot)
  const walls = []
  assert.equal(joiceCorner(b, { wall: (p, base, top) => walls.push({ p, base, top }), box() {} }, lot), true)
  assert.deepEqual(lot, saved)
  for (const [x, z, y] of [
    [54.15, -112.4, 73.13],
    [66.64, -112.4, 73.13],
    [61, -112.4, lot.base],
    [63, -112.95, 74.95],
    [63, -118, 73.95],
    [57, -122, 77.2],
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
      assert.ok(x > 51 && x < 71 && y > 49 && y < 78 && z > -129 && z < -111, [x, y, z].join(','))
    }
  }
})

test('The Sacramento steps reach the recessed door and both street walls stop the walker', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const walker = new Walker(terrain)
  t.after(() => walker.world.free())
  const pavement = new PlaneGeometry(24, 24, 24, 24).rotateX(-Math.PI / 2).translate(62, 0, -118)
  const v = pavement.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  walker.ground(new Mesh(pavement))
  joiceCorner(new Batch(terrain, {}), walker, lot)
  const walk = (dx, dz, ticks = 145) => {
    for (let i = 0; i < ticks; i++) walker.tick(dx, dz, 3)
    return walker.position.clone()
  }
  walker.spawn(59.52, -110.85)
  const start = walker.position.clone()
  const landing = walk(0, -1)
  assert.ok(Math.abs(landing.z + 115.69) < 0.06, landing.toArray().join(','))
  assert.ok(landing.y > start.y + 1.04 && landing.y < start.y + 1.35)
  const down = walk(0, 1, 119)
  assert.ok(down.z > -111 && down.y < start.y + 0.13)
  walker.spawn(57.7, -110.85)
  assert.ok(Math.abs(walk(0, -1).z + 112.46) < 0.06)
  walker.spawn(71.6, -120)
  assert.ok(Math.abs(walk(-1, 0).x - 69.25) < 0.06)
  walker.spawn(52, -111.68)
  assert.ok(walk(1, 0, 357).x > 69)
})
