import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const tile = JSON.parse(readFileSync('public/city/block-2-0.json'))
const lot = tile.buildings.find((l) => l.id === '0008594')
let server, Batch, core, terrain, prattWest, measuredRoof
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
  core = new geometry.Elevation(grid, new Float32Array(h.buffer, h.byteOffset, h.length / 4))
  const g = JSON.parse(readFileSync('public/world/index.json')).grid
  const raw = readFileSync('public/world/relief.bin')
  const city = new geometry.Elevation(
    g,
    Float32Array.from(new Int16Array(raw.buffer, raw.byteOffset, raw.length / 2), (v) => v / 100),
  )
  terrain = { at: (x, z) => (x <= core.west + core.width ? core.at(x, z) : city.at(x, z)) }
  prattWest = (await server.ssrLoadModule('/src/prattWest.ts')).prattWest
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())

test('Changed footprints and neighboring lots stay unchanged', () => {
  const b = new Batch(terrain, {})
  for (const change of [{ id: '0008846' }, { p: lot.p.slice(1) }, { p: [[0, 0], ...lot.p.slice(1)] }])
    assert.equal(prattWest(b, {}, { ...lot, ...change }), false)
  assert.equal(b.instances.size + b.surfaces.size, 0)
})

test('The two California wings rise above a low entry bridge and a rear light well', () => {
  const b = new Batch(terrain, {})
  const walls = []
  const saved = structuredClone(lot)
  const physics = { wall: (p, base, top) => walls.push({ p, base, top }), box() {} }
  assert.equal(prattWest(b, physics, lot), true)
  assert.deepEqual(lot, saved)

  for (const [x, z, y] of [
    [77, -20, 73.8],
    [91, -20, 73.8],
    [84.43, -17.6, 65.23],
    [84.43, -27, 73.8],
    [84.43, -35, lot.base],
    [77, -13.27, 73.12],
    [91.76, -13.27, 73.12],
    [84.43, -13.27, lot.base],
    [76.82, -27.23, 76.1],
    [83.02, -34.2, 77.16],
    [93.58, -25.7, 75.75],
  ])
    assert.equal(measuredRoof(lot, x, z), y, [x, z].join(','))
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

test('Both alleys and California are clear at the district edge, with an accessible landing', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  const { groves } = await server.ssrLoadModule('/src/trees.ts')
  await R.init()
  const walker = new Walker(terrain)
  t.after(() => walker.world.free())
  const pavement = new PlaneGeometry(28, 36, 56, 72).rotateX(-Math.PI / 2).translate(85, 0, -23)
  const v = pavement.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  walker.ground(new Mesh(pavement))
  const b = new Batch(core, { leaves: {} })

  prattWest(b, walker, lot)
  groves(
    b,
    walker,
    tile.trees.filter(([x, z]) => x > 71 && x < 98 && z < 0 && z > -40),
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

  const path = [
    [74.82, -37.26],
    [74.82, -31],
    [74.82, -25],
    [74.82, -19],
    [74.82, -11.75],
    [94.36, -11.75],
    [94.36, -37.26],
  ]
  for (const points of [path, [...path].reverse()]) {
    walker.spawn(...points[0])
    for (const pt of points.slice(1)) reach(...pt)
  }
  walker.spawn(84.43, -11.75)
  const grade = walker.position.y
  reach(84.43, -15.4)
  assert.ok(walker.position.y > grade + 0.24 && walker.position.y < grade + 0.8, walker.position.toArray().join(','))
  reach(84.43, -11.75)
  for (const [x, z, dx, stop] of [
    [94.36, -27.15, -1, 93.08],
    [94.36, -18, -1, 93.97],
    [74.82, -23, 1, 74.92],
  ]) {
    walker.spawn(x, z)
    for (let i = 0; i < 80; i++) walker.tick(dx, 0, 3)
    assert.ok(Math.abs(walker.position.x - stop) < 0.06, walker.position.toArray().join(','))
  }
})
