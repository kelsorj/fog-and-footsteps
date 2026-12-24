import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const tile = JSON.parse(readFileSync('public/world/-13_-3.json'))
const house = tile.b.find((l) => l.id === '0009856')
let server, Batch, terrain, lyonHouse, lyonHouseHeight, measuredRoof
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
  const model = await server.ssrLoadModule('/src/lyonHouse.ts')
  lyonHouse = model.lyonHouse
  lyonHouseHeight = model.lyonHouseHeight
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())

test('Only the surveyed 2460 Lyon ring can replace a building', () => {
  const b = new Batch(terrain, {})
  for (const changes of [
    { id: '0038731' },
    { p: house.p.slice(1) },
    { p: [[0, 0], ...house.p.slice(1)] },
    { p: [...house.p.slice(0, 4), [0, 0], ...house.p.slice(5)] },
  ])
    assert.equal(lyonHouse(b, { ...house, ...changes }, true), undefined)
  assert.equal(b.instances.size + b.surfaces.size, 0)
})
test('Both levels keep the roof, stacks and gate on their surveyed planes', () => {
  const saved = structuredClone(house)
  let previous
  for (const near of [false, true]) {
    const b = new Batch(terrain, {}),
      landings = []
    const parts = lyonHouse(b, house, near, { walker: { box: (...args) => args }, colliders: landings })
    assert.equal(landings.length, near ? 2 : 0)
    assert.equal(b.surfaces.has('glass'), near)
    assert.equal(b.surfaces.has('stucco'), near)
    assert.deepEqual(saved, house)
    if (previous) assert.deepEqual(parts, previous)
    previous = parts
    for (const [x, z, top] of [
      [-3204, -693, 94.94],
      [-3205.44, -670.2, 89.02],
      [-3198.4, -670.2, 88.24],
      [-3204.18, -685.14, 95.22],
      [-3197.54, -691.96, 97.17],
      [-3196.83, -675.86, 97.14],
      [-3203.31, -676.1, 97.1],
      [-3213.578, -684.56, 84.57],
      [-3214.29, -684.57, house.base],
      [-3204, -696, house.base],
    ])
      assert.equal(measuredRoof(house, x, z), top, [x, z].join(','))
    for (const { p, base, top } of parts) {
      assert.ok(top > base)
      let area = 0
      for (const [i, [x, z]] of p.entries()) {
        const [u, v] = p[(i + 1) % p.length]
        assert.ok(Math.hypot(x - u, z - v) > 0.005)
        area += x * v - u * z
        assert.ok(x + 3227.1 + 0.0373 * (z + 616) > 10, 'preserve public landing')
      }
      assert.ok(area < -0.05)
    }
    for (const s of b.surfaces.values()) assert.ok([s.xyz, s.uv, s.rgb].every((a) => a.every(Number.isFinite)))
    for (const s of b.instances.values()) assert.ok(s.matrices.every(Number.isFinite))
  }
})
test('Direct arrivals follow only the two treads from the public square', () => {
  assert.equal(lyonHouseHeight(-3214.12, -684.6), 83.72)
  assert.equal(lyonHouseHeight(-3214.435, -684.6), 83.55)
  for (const [x, z] of [
    [-3214.7, -684.6],
    [-3214.18, -685.89],
    [-3213.48, -684.5],
    [-3205, -696],
  ])
    assert.equal(lyonHouseHeight(x, z), undefined)
})

test('Reach both arched doors and climb from the 83.38 m public landing to the closed gate', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const w = new Walker(terrain)
  t.after(() => w.world.free())
  const ground = new PlaneGeometry(36, 32, 72, 64).rotateX(-Math.PI / 2).translate(-3206, 0, -690)
  const v = ground.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  w.ground(new Mesh(ground))
  // Only stand in for the public platform. The private risers and landing
  // must provide their own support between this edge and the gate.
  w.box(-3216.57, 83.28, -684.56, 4.1, 0.2, 2.6)
  w.at = (x, z) => (x < -3214.52 && Math.abs(z + 684.56) < 1.3 ? 83.38 : terrain.at(x, z))
  const route = { walker: w, colliders: [] }
  for (const part of lyonHouse(new Batch(terrain, {}), house, true, route)) w.wall(part.p, part.base, part.top)
  assert.equal(route.colliders.length, 2)
  for (const [x, z, nx, nz] of [
    [-3202.031, -695.415, 0, -1],
    [-3205.049, -695.526, 0, -1],
    [-3196.635, -695.216, 0, -1],
    [-3213.601, -684.562, -1, 0],
  ]) {
    w.spawn(x + nx * 3, z + nz * 3)
    for (let j = 0; j < 180; j++) w.tick(-nx, -nz, 1.96)
    for (let j = 0; j < 30; j++) w.tick(0, 0, 0)
    const d = (w.position.x - x) * nx + (w.position.z - z) * nz
    assert.ok(d > 0.3 && d < 0.4, [x, z, ...w.position.toArray()].join(','))
    if (nx) assert.ok(Math.abs(w.position.y - 0.87 - 83.72) < 0.04)
    for (let j = 0; j < 90; j++) w.tick(nx, nz, 1.96)
    assert.ok((w.position.x - x) * nx + (w.position.z - z) * nz > 2.5)
  }
})
