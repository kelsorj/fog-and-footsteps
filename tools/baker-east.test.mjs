import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const tile = JSON.parse(readFileSync('public/world/-13_-3.json'))
const ids = ['0024516', '0145548', '0050928', '0056472', '0070797', '0119374']
const lots = ids.map((id) => tile.b.find((l) => l.id === id))
let server, Batch, terrain, bakerEast, bakerStair, measuredRoof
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
  const model = await server.ssrLoadModule('/src/bakerEast.ts')
  bakerEast = model.bakerEast
  const stair = await server.ssrLoadModule('/src/bakerStair.ts')
  stair.gradeBaker(terrain)
  bakerStair = stair.bakerStair
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())

test('Only the six surveyed building rings adjoining the Baker steps are eligible', () => {
  const b = new Batch(terrain, {})
  for (const lot of lots) {
    for (const edits of [{ id: '0055353' }, { p: lot.p.slice(1) }, { p: [[0, 0], ...lot.p.slice(1)] }])
      assert.equal(bakerEast(b, { ...lot, ...edits }, true), undefined)
  }
  assert.equal(b.instances.size + b.surfaces.size, 0)
})
test('The two detail levels agree on roof setbacks, garages and clearance along the steps', () => {
  const probes = [
    [
      [-3070, -694, 83.16],
      [-3071, -679, 80.09],
    ],
    [
      [-3072, -671, 89.74],
      [-3065, -671, 89.37],
    ],
    [
      [-3063, -694, 82.43],
      [-3059, -696.34, 72.31],
    ],
    [
      [-3051, -690, 82.86],
      [-3046, -697.27, 78.25],
    ],
    [
      [-3041, -696, 77.82],
      [-3040, -687, 80.58],
    ],
    [
      [-3031, -696, 72.43],
      [-3034, -684, 84.07],
      [-3033, -680, 87.14],
    ],
  ]
  for (const [i, lot] of lots.entries()) {
    const saved = structuredClone(lot)
    let previous
    for (const near of [false, true]) {
      const b = new Batch(terrain, {})
      const parts = bakerEast(b, lot, near)
      assert.deepEqual(saved, lot)
      if (previous) assert.deepEqual(parts, previous)
      previous = parts
      for (const [x, z, y] of probes[i]) assert.equal(measuredRoof(lot, x, z), y, [i, x, z].join(','))
      for (const { p, base, top } of parts) {
        assert.ok(top > base)
        const inDriveway = Math.min(...p.map(([, z]) => z)) < -670.77 && Math.max(...p.map(([, z]) => z)) > -674.1
        const limit = inDriveway ? -3075.46 : -3077.44
        assert.ok(p.every(([x]) => x > limit), 'frontages stop east of the stair and crossing')
        let area = 0
        for (const [i, [x, z]] of p.entries()) {
          const [u, v] = p[(i + 1) % p.length]
          assert.ok(Math.hypot(x - u, z - v) > 0.005)
          area += x * v - u * z
        }
        assert.ok(area < -0.01)
      }
      for (const s of b.surfaces.values()) assert.ok([s.xyz, s.uv, s.rgb].every((a) => a.every(Number.isFinite)))
      for (const s of b.instances.values()) assert.ok(s.matrices.every(Number.isFinite))
    }
  }
})
test('Pass the two flights and the driveway and approach each residential entrance or garage', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const w = new Walker(terrain)
  t.after(() => w.world.free())
  const ground = new PlaneGeometry(68, 100, 136, 200).rotateX(-Math.PI / 2).translate(-3055, 0, -657)
  const v = ground.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  w.ground(new Mesh(ground))
  const route = { walker: w, colliders: [] }
  for (const lot of lots)
    for (const p of bakerEast(new Batch(terrain, {}), lot, true, route)) w.wall(p.p, p.base, p.top)
  const steps = bakerStair(new Batch(terrain, {}), w)
  const to = ([x, z]) => {
    for (let i = 0; i < 500; i++) {
      const dx = x - w.position.x,
        dz = z - w.position.z,
        d = Math.hypot(dx, dz)
      if (d < 0.055) break
      w.tick(dx / d, dz / d, Math.min(2.85, d * 5.2))
    }
    for (let i = 0; i < 20; i++) w.tick(0, 0, 0)
    assert.ok(Math.hypot(x - w.position.x, z - w.position.z) < 0.11, [x, z, ...w.position.toArray()].join(','))
  }

  for (const [x, z] of [
    [-3066.7, -697.3],
    [-3069.45, -697.3],
    [-3072.24, -697.3],
    [-3059.44, -697.31],
    [-3044.37, -697.12],
    [-3046.82, -697.12],
    [-3037.15, -697.42],
    [-3040.67, -697.42],
    [-3030.73, -697.41],
    [-3033.3, -697.41],
  ]) {
    w.spawn(x, z - 3)
    to([x, z - 0.45])
    for (let j = 0; j < 60; j++) w.tick(0, 1, 1.7)
    assert.ok(z - w.position.z > 0.31 && z - w.position.z < 0.36, w.position.toArray().join(','))
    to([x, z - 3])
  }
  for (const pts of [
    [
      [-3078.23, -698.3],
      [-3078.23, -690.59],
      [-3075, -690.59],
    ],
    [
      [-3081, -672.4],
      [-3078.23, -672.4],
      [-3076.17, -672.4],
      [-3075.03, -672.4],
    ],
    [
      [-3053.67, -698.81],
      [-3053.67, -696.23],
      [-3055, -696.23],
      [-3057, -696.23],
      [-3059.32, -696.23],
      [-3060.34, -696.23],
    ],
    [
      [-3052.27, -698.91],
      [-3052.27, -697.25],
      [-3052.27, -696.62],
    ],
    [
      [-3035.37, -698.72],
      [-3035.37, -695],
      [-3035.37, -690.03],
      [-3035.37, -689.54],
    ],
    [-698.35, -690, -680, -672.4, -662, -652, -642, -632, -622, -612, -609.6].map((z) => [-3078.23, z]),
  ]) {
    w.spawn(...pts[0])
    pts.slice(1).forEach(to)
    pts.slice(0, -1).reverse().forEach(to)
  }
  for (const collider of [...steps, ...route.colliders]) w.world.removeCollider(collider, false)
})
test('Vallejo keeps the surveyed trees and a clear walking line past all five frontages', async () => {
  const { bakerEastTree } = await server.ssrLoadModule('/src/bakerEast.ts')
  const { streetTrees } = await server.ssrLoadModule('/src/planting.ts')
  const planting = JSON.parse(readFileSync('public/world/planting.json'))
  const moved = streetTrees(planting, '-13_-3', tile.t).filter((tree) => bakerEastTree(tree) !== tree)
  assert.equal(moved.length, 5)
  assert.equal(new Set(moved.map((tree) => String(bakerEastTree(tree)))).size, moved.length)
  for (const tree of moved) {
    const [x, z] = bakerEastTree(tree)
    assert.ok(x > -3066 && x < -3035 && z < -700.4 && z > -701)
    assert.ok(Math.hypot(tree[0] - x, tree[1] - z) < 4.6)
    assert.deepEqual(bakerEastTree([x, z]), [x, z])
  }
  for (const point of [
    [-3078.23, -690],
    [-3080.7, -674.5],
    [-3078.23, -672.4],
    [-3183.1, -698.9],
  ])
    assert.equal(bakerEastTree(point), point)
})
