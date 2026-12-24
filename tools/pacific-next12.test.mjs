import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const lotsInTiles = ['-7_-3'].flatMap((key) => JSON.parse(readFileSync('public/world/' + key + '.json')).b)
const ids = '0007093 0015117 0014515 0030685 0006700'.split(' ')
const lots = ids.map((id) => lotsInTiles.find((l) => l.id === id))
let server, Batch, terrain, pacificNext12, measuredRoof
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

  pacificNext12 = (await server.ssrLoadModule('/src/pacificNext12.ts')).pacificNext12
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())
test('Restrict the five Pacific fronts to their matching city rings', () => {
  const b = new Batch(terrain, { leaves: {} })
  for (const lot of lots)
    for (const edits of [{ id: '0055353' }, { p: lot.p.slice(1) }, { p: [[0, 0], ...lot.p.slice(1)] }])
      assert.equal(pacificNext12(b, { ...lot, ...edits }, true), undefined)
  assert.equal(b.instances.size + b.surfaces.size, 0)
})
test('Both distances preserve rear vertices, measured roof heights and clearance under overhangs', () => {
  const roofs = [
    [
      [-1575, -520, 80.93],
      [-1575, -536, 79.51],
    ],
    [[-1555, -517, 78.92]],
    [[-1548, -522, 79.61]],
    [
      [-1536, -521, 75.73],
      [-1536, -517, 68.64],
    ],
    [[-1526, -517, 77.87]],
  ]
  for (const [i, lot] of lots.entries()) {
    let previous
    const saved = structuredClone(lot)
    for (const near of [false, true]) {
      const b = new Batch(terrain, { leaves: {} })
      const parts = pacificNext12(b, lot, near)
      assert.deepEqual(lot, saved)
      if (previous) assert.deepEqual(parts, previous)
      previous = parts
      for (const [x, z, y] of roofs[i]) assert.ok(Math.abs(measuredRoof(lot, x, z) - y) < 0.002, [i, x, z].join(','))

      for (const v of lot.p.filter(([x, z]) => z < -530)) assert.ok(parts.some((part) => part.p.includes(v)))
      for (const { p, base, top } of parts) {
        assert.ok(base < top)
        for (const [x, z] of p) {
          assert.ok(x >= -1583.53 && x < -1516.94)
          if (base < terrain.at(x, z) + 2.25) assert.ok(z < -508.71, [lot.id, x, z].join(','))
        }
        // A diagonal parcel edge must not run through a recessed door.
        const side = ([x, z], [u, v], [r, t]) => (u - x) * (t - z) - (v - z) * (r - x)
        for (const [j, a] of p.entries()) {
          const b = p[(j + 1) % p.length]
          for (let k = j + 2; k < p.length; k++) {
            if (j === 0 && k === p.length - 1) continue
            const c = p[k],
              d = p[(k + 1) % p.length]
            assert.ok(
              side(a, b, c) * side(a, b, d) >= 0 || side(c, d, a) * side(c, d, b) >= 0,
              [lot.id, j, k].join(','),
            )
          }
        }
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

test('Walk Pacific both ways, reach the doors and closed gates, then pass under the open balconies', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const w = new Walker(terrain)
  t.after(() => w.world.free())

  const ground = new PlaneGeometry(150, 60, 300, 120).rotateX(-Math.PI / 2).translate(-1546, 0, -523)
  const v = ground.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  w.ground(new Mesh(ground))
  const route = { walker: w, colliders: [] }
  for (const lot of lots)
    for (const p of pacificNext12(new Batch(terrain, { leaves: {} }), lot, true, route)) w.wall(p.p, p.base, p.top)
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

  for (const line of [
    Array.from({ length: 26 }, (_, i) => [-1587 + i * 3, -508.2]),
    Array.from({ length: 10 }, (_, i) => [-1525.77, -508.2 - 3 * i]),
  ]) {
    w.spawn(...line[0])
    line.slice(1).forEach(to)
    line.slice(0, -1).reverse().forEach(to)
  }
  const stops = [
    [-1580.34, -514.41],
    [-1575.715, -514.43],
    [-1572.31, -515.42],
    [-1567.24, -514.41],
    [-1562.815, -514.32],
    [-1553.59, -512.74, 68.46],
    [-1550.23, -510.615],
    [-1546.24, -515.92],
    [-1536.87, -514.63],
    [-1521.13, -510.175],
  ]
  for (const [x, z, y] of stops) {
    w.spawn(x, -508.2)
    if (y) to([x, z + 1.28])
    to([x, z + 0.5])
    for (let j = 0; j < 74; j++) w.tick(0, -1, 1.44)
    for (let j = 0; j < 20; j++) w.tick(0, 0, 0)
    const gap = w.position.z - z
    assert.ok(gap > 0.3 && gap < 0.37, [x, z, gap].join(','))
    if (y) assert.ok(Math.abs(w.position.y - 0.882 - y) < 0.24, [x, z, w.position.y - 0.882, y].join(','))
    to([x, -508.2])
  }
  assert.equal(route.colliders.length, 2)
  for (const c of route.colliders) w.world.removeCollider(c, false)
})

test('The crown adjustment is limited to the existing staked tree near the porch', async () => {
  const { pacificNext12Canopy, pacificNext12Tree } = await server.ssrLoadModule('/src/pacificNext12.ts')
  const limits = new Map([['-1556.8,-504.8', 0.71]])
  const planting = JSON.parse(readFileSync('public/world/planting.json'))
  assert.ok(planting.add['-7_-3'].some(([x, z]) => x === -1546.9 && z === -505))
  const planted = [[-1546.9, -505], [-1540.1, -505.7]].map(pacificNext12Tree)
  assert.deepEqual(planted, [[-1550.3, -505.45], [-1540.1, -505.7]])
  assert.deepEqual(pacificNext12Tree([-1546.9, -505.1]), [-1546.9, -505.1])
  pacificNext12Canopy(limits)
  assert.deepEqual(
    [...limits],
    [
      ['-1556.8,-504.8', 0.71],
      ['-1550.3,-505.45', 0.5],
    ],
  )
  const { urbanTrees } = await server.ssrLoadModule('/src/trees.ts')
  const b = new Batch(terrain, { leaves: {} })
  urbanTrees(b, [planted[0]], 1, limits)
  const y = terrain.at(...planted[0])
  const leaves = b.surfaces.get('leaves').xyz
  const high = Math.max(...leaves.filter((_, i) => i % 3 === 1)) - y
  assert.ok(high < 3.4 && high > 2.25)
})
test('Both gable windows lie in front of the roof plane and the ridges reach their measured elevations', () => {
  for (const [i, z, base, peak] of [
    [2, -514.6, 79.82, 83.66],
    [3, -519.91, 76.11, 79.56],
  ]) {
    const b = new Batch(terrain, { leaves: {} })
    pacificNext12(b, lots[i], true)
    const pos = b.surfaces.get('flat').xyz
    assert.ok(pos.some((y, j) => j % 3 === 1 && Math.abs(y - base) < 0.002 && pos[j + 1] > z + 0.025))
    assert.ok(Math.abs(Math.max(...pos.filter((_, j) => j % 3 === 1)) - peak) < 0.002)
  }
})
