import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const tile = JSON.parse(readFileSync('public/world/-1_-2.json'))
const house = tile.b.find((l) => l.id === '0139052')
let server, Batch, terrain, washington1151, measuredRoof
before(async () => {
  server = await createServer({
    configFile: false,
    plugins: [
      {
        name: 'headless-tree-shadows',
        load(id) {
          if (id.endsWith('/src/streets.ts')) return 'export function shadow() {}'
        },
      },
    ],
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  const geometry = await server.ssrLoadModule('/src/geometry.ts')
  Batch = geometry.Batch
  const { grid } = JSON.parse(readFileSync('public/world/index.json'))
  const raw = readFileSync('public/world/relief.bin')
  terrain = new geometry.Elevation(
    grid,
    Float32Array.from(new Int16Array(raw.buffer, raw.byteOffset, raw.length / 2), (v) => v / 100),
  )
  washington1151 = (await server.ssrLoadModule('/src/washington1151.ts')).washington1151
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())

test('The replacement is limited to the surveyed Washington ring', () => {
  const b = new Batch(terrain, {})
  for (const change of [
    { id: '0080198' },
    { p: house.p.slice(1) },
    { p: [[0, 0], ...house.p.slice(1)] },
    { p: [...house.p.slice(0, 2), [0, 0], house.p[3]] },
  ])
    assert.equal(washington1151(b, { ...house, ...change }, true), undefined)
  assert.equal(b.instances.size + b.surfaces.size, 0)
})

test('Both detail levels separate the narrow ridge from the flat roof and the left chimney', () => {
  const saved = structuredClone(house)
  let previous
  for (const near of [false, true]) {
    const b = new Batch(terrain, {})
    const landings = []
    const parts = washington1151(b, house, near, { walker: { box: (...args) => args }, colliders: landings })
    assert.equal(landings.length, near ? 1 : 0)
    assert.equal(b.surfaces.has('glass'), near)
    assert.deepEqual(saved, house)
    if (previous) assert.deepEqual(parts, previous)
    previous = parts
    for (const [x, z, top] of [
      [-225, -287, 79.95],
      [-225, -293.65, 80.79],
      [-221.71, -294.25, 81.94],
      [-225, -295.44, house.base],
      [-229.13, -289, house.base],
    ])
      assert.ok(Math.abs(measuredRoof(house, x, z) - top) < 1e-5, [x, z].join(','))
    for (const { p, base, top } of parts) {
      assert.ok(top > base)
      let area = 0
      for (const [i, [x, z]] of p.entries()) {
        const [u, v] = p[(i + 1) % p.length]
        assert.ok(Math.hypot(x - u, z - v) > 0.005)
        area += x * v - u * z
      }
      assert.ok(area < -0.05)
    }
    for (const s of b.surfaces.values()) assert.ok([s.xyz, s.uv, s.rgb].every((a) => a.every(Number.isFinite)))
    for (const s of b.instances.values()) assert.ok(s.matrices.every(Number.isFinite))
  }
})

test('Reach the metal gate and garage without walking through their jambs or back walls', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const walker = new Walker(terrain)
  t.after(() => walker.world.free())
  const ground = new PlaneGeometry(25, 24, 50, 48).rotateX(-Math.PI / 2).translate(-226, 0, -292)
  const v = ground.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  walker.ground(new Mesh(ground))
  const route = { walker, colliders: [] }
  const parts = washington1151(new Batch(terrain, {}), house, true, route)
  for (const p of parts) walker.wall(p.p, p.base, p.top)
  assert.equal(route.colliders.length, 1)
  for (const [x, z] of [
    [-227.675, -293.6],
    [-224.135, -293.63],
    [-226.66, -294.76],
    [-228.74, -294.76],
  ]) {
    walker.spawn(x, -300.6)
    const move = (direction) => {
      for (let i = 0; i < 204; i++) walker.tick(Math.max(-0.08, Math.min(0.08, x - walker.position.x)), direction, 2.7)
      for (let i = 0; i < 18; i++) walker.tick(0, 0, 0)
    }
    move(1)
    const stop = walker.position.clone()
    assert.ok(z - stop.z > 0.3 && z - stop.z < 0.39, stop.toArray().join(','))
    assert.ok(Math.abs(x - stop.x) < 0.08)
    assert.ok(Math.abs(stop.y - 0.882 - terrain.at(x, z)) < 0.16)
    move(-1)
    assert.ok(stop.z - walker.position.z > 6)
  }
  for (const [x, z, dx, dz] of [
    [-235, -296.84, 1, 0],
    [-219, -296.84, -1, 0],
    [-230.71, -296.8, 0, 1],
    [-230.71, -283.4, 0, -1],
  ]) {
    walker.spawn(x, z)
    for (let i = 0; i < 290; i++) walker.tick(dx, dz, 3)
    assert.ok(Math.hypot(walker.position.x - x, walker.position.z - z) > 13)
  }
})

test('The adjacent recreation center steps around the open yard without encroaching on the garage', () => {
  const lot = tile.b.find((l) => l.id === '0000837')
  const saved = structuredClone(lot)
  const b = new Batch(terrain, {})
  for (const p of [house.p, [[0, 0], ...lot.p.slice(1)], [...lot.p.slice(0, -1), [0, 0]]])
    assert.equal(washington1151(b, { ...lot, p }, true), undefined)
  let previous
  for (const near of [false, true]) {
    const parts = washington1151(b, lot, near)
    if (previous) assert.deepEqual(parts, previous)
    previous = parts
    assert.deepEqual(lot, saved)
    for (const [x, z, h] of [
      [-222, -294.55, lot.base],
      [-221.1, -294, lot.base],
      [-215, -290, lot.base],
      [-201, -279, lot.base],
      [-172, -291, 75.69],
      [-162, -282, 73.22],
      [-187, -267, 74.48],
      [-219, -296.84, lot.base],
    ])
      assert.equal(measuredRoof(lot, x, z), h)
    assert.ok(measuredRoof(lot, -219, -294.64) > terrain.at(-219, -294.64) + 1.8)
    for (const p of parts) {
      assert.ok(p.top > p.base)
      for (const [x, z] of p.p) if (z < -282.02) assert.ok(x >= -221.37)
    }
    for (const s of b.surfaces.values()) assert.ok([s.xyz, s.uv, s.rgb].every((a) => a.every(Number.isFinite)))
    for (const s of b.instances.values()) assert.ok(s.matrices.every(Number.isFinite))
  }
})
