import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const lot = JSON.parse(readFileSync('public/city/block-2-0.json')).buildings.find((b) => b.id === '0002997')
let server, Batch, contains, powellYwca, measuredRoof
before(async () => {
  server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  const geometry = await server.ssrLoadModule('/src/geometry.ts')
  Batch = geometry.Batch
  contains = geometry.contains
  powellYwca = (await server.ssrLoadModule('/src/powellYwca.ts')).powellYwca
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())
function model() {
  const walls = []
  const batch = new Batch({ at: () => 60 }, {})
  assert.equal(powellYwca(batch, { wall: (p, base, top) => walls.push({ p, base, top }) }, lot), true)
  return { walls, batch }
}

test('Powell, Clay and the connector retain separate YWCA roofs and leave the courtyard open', () => {
  const original = structuredClone(lot)
  const { walls, batch } = model()
  assert.deepEqual(lot, original)
  for (const [x, z, top] of [
    [12, -167, 86.78],
    [15.5, -166, 88.72],
    [30, -192, 83.2],
    [34.5, -191, 86.02],
    [36, -168, 84.19],
    [27, -168, 87.06],
    [27, -163, 90.26],
    [22, -161, 92.61],
    [25, -174, lot.base],
  ])
    assert.equal(measuredRoof(lot, x, z), top, [x, z].join(','))
  for (const { p, base, top } of walls) {
    assert.ok(base < top)
    let area = 0
    for (const [i, [x, z]] of p.entries()) {
      const [u, v] = p[(i + 1) % p.length]
      assert.ok(Math.hypot(x - u, z - v) > 0.001)
      area += x * v - z * u
    }
    assert.ok(area < -0.01)
  }
  assert.ok(batch.surfaces.has('glass'))
  for (const surface of batch.surfaces.values())
    assert.ok([surface.xyz, surface.uv, surface.rgb].every((arr) => arr.every(Number.isFinite)))
  for (const { matrices } of batch.instances.values()) assert.ok(matrices.every(Number.isFinite))
})

test('Changed outlines and neighboring parcels are left to the existing district renderer', () => {
  const batch = new Batch({ at: () => 60 }, {})
  const physics = { wall: () => assert.fail('unexpected collision wall') }
  for (const change of [{ id: '0005583' }, { p: lot.p.slice(1) }, { p: [[41, -197], ...lot.p.slice(1)] }]) {
    assert.equal(powellYwca(batch, physics, { ...lot, ...change }), false)
  }
  assert.equal(batch.surfaces.size + batch.instances.size, 0)
})

test('The Powell sidewalk clears the old projection and the three entrances stop at inset doors', async (t) => {
  const { walls } = model()
  const blocked = (x, z, y) => walls.some((w) => w.base < y && w.top > y && contains(w.p, x, z))
  for (let z = -176; z < -155; z += 0.25) assert.ok(!blocked(9.2, z, 62), String(z))
  assert.ok(blocked(9.85, -165.5, 62.5))
  assert.ok(blocked(37.4, -196.35, 56))
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  for (const [x, z, dx, dz, end, y] of [
    [8, -174.8, 1, 0, 10.1, 60.45],
    [8, -156.65, 1, 0, 11.09, 62.1],
    [31.2, -198.5, 0, 1, -195.27, 55.4],
  ]) {
    const walker = new Walker({ at: () => y })
    t.after(() => walker.world.free())
    walker.box(x, y - 0.5, z, 20, 1, 20)
    for (const w of walls) walker.wall(w.p, w.base, w.top)
    walker.spawn(x, z)
    for (let i = 0; i < 140; i++) walker.tick(dx, dz, 3)
    const stop = dx ? walker.position.x : walker.position.z
    assert.ok(Math.abs(stop - end) < 0.055, String(stop))
    for (let i = 0; i < 102; i++) walker.tick(-dx, -dz, 3)
    assert.ok((dx ? walker.position.x : walker.position.z) < stop - 3.6)
  }
})
