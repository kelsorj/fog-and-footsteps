import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const tile = JSON.parse(readFileSync('public/city/block-2-0.json'))
const lots = ['0002936', '0118140', '0044794'].map((id) => tile.buildings.find((l) => l.id === id))
const [powell, upper, lower] = lots
const facades = JSON.parse(readFileSync('public/facades/manifest.json')).walls
let server, Batch, terrain, sacThird, measuredRoof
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
  const { grid } = JSON.parse(readFileSync('public/city/district.json'))
  const h = readFileSync('public/city/heights.bin')
  terrain = new geometry.Elevation(grid, new Float32Array(h.buffer, h.byteOffset, h.length / 4))
  sacThird = (await server.ssrLoadModule('/src/sacThird.ts')).sacThird
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())

test('Changed footprints and neighboring lots stay unchanged', () => {
  const b = new Batch(terrain, {})
  for (const lot of lots)
    for (const change of [{ id: '0004352' }, { p: lot.p.slice(1) }, { p: [[0, 0], ...lot.p.slice(1)] }])
      assert.equal(sacThird(b, {}, { ...lot, ...change }), false)
  assert.equal(b.instances.size + b.surfaces.size, 0)
})

test('Powell tower, low Joice wing and overhanging bays follow independent roof profiles', () => {
  const b = new Batch(terrain, {})
  const walls = []
  const saved = structuredClone(lots)
  const physics = { wall: (p, base, top) => walls.push({ p, base, top }), box() {} }
  for (const lot of lots) assert.equal(sacThird(b, physics, lot, facades), true)
  assert.deepEqual(lots, saved)
  for (const [lot, x, z, y] of [
    [powell, 14, -72, 93.96],
    [powell, 34, -66, 97.1],
    [powell, 42.68, -66.15, 97.94],
    [powell, 59, -63, 69.55],
    [powell, 65.91, -64.8, 73.92],
    [upper, 65, -41.82, 65.65],
    [upper, 69, -42.75, 67.81],
    [lower, 65, -52, 65.57],
    [lower, 58.81, -50.83, 67.76],
    [lower, 69.23, -54, 65.9],
    [lower, 69.23, -51.23, lower.base],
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
  for (const s of b.instances.values()) assert.ok(s.matrices.every(Number.isFinite))
})

test('Both Joice and Powell walks clear the pole, bays, stair canopy and street tree', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  const { groves } = await server.ssrLoadModule('/src/trees.ts')
  await R.init()
  const walker = new Walker(terrain)
  t.after(() => walker.world.free())
  const pavement = new PlaneGeometry(76, 48, 76, 48).rotateX(-Math.PI / 2).translate(39, 0, -57)
  const v = pavement.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  walker.ground(new Mesh(pavement))
  const b = new Batch(terrain, { leaves: {} })

  for (const lot of lots) sacThird(b, walker, lot)
  groves(
    b,
    walker,
    tile.trees.filter(([x, z]) => x > 6 && x < 75 && z < -37 && z > -78),
  )
  const reach = (x, z) => {
    for (let i = 0; i < 1200; i++) {
      const dx = x - walker.position.x,
        dz = z - walker.position.z,
        d = Math.hypot(dx, dz)
      if (d < 0.06) break
      walker.tick(dx / d, dz / d, Math.min(3, d * 5.2))
    }
    assert.ok(Math.hypot(walker.position.x - x, walker.position.z - z) < 0.1, walker.position.toArray().join(','))
  }

  for (const [x, a, c] of [
    [8.6, -77.35, -56.27],
    [70.4, -56.8, -37.8],
  ]) {
    walker.spawn(x, a)
    reach(x, c)
    reach(x, a)
  }
  for (const [x, z, dx, stop] of [
    [8.6, -74.7, 1, 10.87],
    [8.6, -66.35, 1, 11.93],
    [70.4, -54, -1, 68.27],
    [70.4, -51.23, -1, 69.15],
    [70.83, -44.63, -1, 70.35],
    [70.4, -42.75, -1, 69.48],
    [70.4, -39.52, -1, 69.48],
  ]) {
    walker.spawn(x, z)
    const start = walker.position.y
    for (let i = 0; i < 110; i++) walker.tick(dx, 0, 3)
    assert.ok(Math.abs(walker.position.x - stop) < 0.06, walker.position.toArray().join(','))
    if (z === -66.35)
      assert.ok(
        walker.position.y > start + 0.53 && walker.position.y < start + 0.94,
        walker.position.toArray().join(','),
      )
    reach(x, z)
  }
})
