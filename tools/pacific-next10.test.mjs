import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const lotsInTiles = ['-6_-3', '-5_-3'].flatMap((key) => JSON.parse(readFileSync('public/world/' + key + '.json')).b)
const ids = '0010666 0004982 0009614 0019783 0013581 0121738 0007913 0003548'.split(' ')
const lots = ids.map((id) => lotsInTiles.find((l) => l.id === id))
let server, Batch, terrain, pacificNext10, measuredRoof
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

  pacificNext10 = (await server.ssrLoadModule('/src/pacificNext10.ts')).pacificNext10
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())
test('Restrict the eight Pacific fronts to their matching city rings', () => {
  const b = new Batch(terrain, {})
  for (const lot of lots)
    for (const edits of [{ id: '0055353' }, { p: lot.p.slice(1) }, { p: [[0, 0], ...lot.p.slice(1)] }])
      assert.equal(pacificNext10(b, { ...lot, ...edits }, true), undefined)
  assert.equal(b.instances.size + b.surfaces.size, 0)
})
test('Both distances preserve rear vertices, measured roof heights and clearance under overhangs', () => {
  const roofs = [
    [
      [-1305, -516, 69.37],
      [-1296, -518, 63.39],
      [-1305, -530, 70.81],
      [-1311.02, -522.7, 69.4],
    ],
    [[-1284, -514, 74.05]],
    [[-1266, -514, 76.87]],
    [[-1257, -515, 69.85]],
    [[-1245, -513, 68.33]],
    [
      [-1237, -519, 65.34],
      [-1239, -530, 65.94],
    ],
    [[-1228, -513, 67.12]],
    [[-1201, -513, 69.37]],
  ]
  for (const [i, lot] of lots.entries()) {
    let previous
    const saved = structuredClone(lot)
    for (const near of [false, true]) {
      const b = new Batch(terrain, {})
      const parts = pacificNext10(b, lot, near)
      assert.deepEqual(lot, saved)
      if (previous) assert.deepEqual(parts, previous)
      previous = parts
      if (lot.id === '0121738') {
        // Ridge heights are elevations. Check the two actual gable peaks,
        // since the footprint profile records only the walls and eave.
        const peaks = new Set()
        for (const surface of b.surfaces.values()) {
          const p = surface.xyz
          for (let j = 0; j < p.length; j += 3) {
            assert.ok(p[j + 1] > 45, 'No gable vertices below the foundation')
            if (Math.abs(p[j] + 1236.75) < 0.01 && Math.abs(p[j + 1] - 68.24) < 0.001)
              peaks.add(p[j + 2].toFixed(2))
          }
        }
        assert.deepEqual([...peaks].sort(), ['-515.93', '-525.09'])
      }
      for (const [x, z, y] of roofs[i]) assert.ok(Math.abs(measuredRoof(lot, x, z) - y) < 0.002, [i, x, z].join(','))

      if (i !== 0 && i !== 7)
        for (const v of lot.p.filter(([x, z]) => z < -530)) assert.ok(parts.some((part) => part.p.includes(v)))
      for (const { p, base, top } of parts) {
        assert.ok(base < top)
        for (const [x, z] of p) {
          assert.ok(x >= -1311.31 && x < -1191.8)
          // The only two uprights on the sidewalk are at the outer edge
          // of the black canopy. The through line is behind them.
          if (z > -507.4 && base < terrain.at(x, z) + 2.25) {
            assert.equal(lot.id, '0004982')
            assert.ok(z > -505.42 && z < -505.3)
          }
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

test('Walk Pacific, Franklin and Van Ness in both directions and reach all seventeen closed thresholds', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const w = new Walker(terrain)
  t.after(() => w.world.free())

  const ground = new PlaneGeometry(136, 60, 272, 120).rotateX(-Math.PI / 2).translate(-1250, 0, -523)
  const v = ground.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  w.ground(new Mesh(ground))
  const route = { walker: w, colliders: [] }
  for (const lot of lots)
    for (const p of pacificNext10(new Batch(terrain, {}), lot, true, route)) w.wall(p.p, p.base, p.top)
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
    Array.from({ length: 41 }, (_, i) => [-1312 + i * 3, -506.82]),
    Array.from({ length: 14 }, (_, i) => [-1311.92, -506.82 - i * 2.25]),
    Array.from({ length: 15 }, (_, i) => [-1190.7, -506.82 - 3 * i]),
  ]) {
    w.spawn(...line[0])
    line.slice(1).forEach(to)
    line.slice(0, -1).reverse().forEach(to)
  }
  const stops = [
    [-1304.43, -513.53, 60.427],
    [-1283.73, -511.46, 59.285],
    [-1274.75, -511.09],
    [-1271.46, -509.32],
    [-1267.26, -509.73, 58.16],
    [-1251.64, -509.36],
    [-1245.8, -510.55, 58.427],
    [-1243.01, -508.06],
    [-1234.265, -509.255],
    [-1227.23, -509.26],
    [-1203.865, -509.46],
  ]
  for (const [x, z, y] of stops) {
    w.spawn(x, -506.82)
    if (y) to([x, z + 1.28])
    to([x, z + 0.5])
    for (let j = 0; j < 74; j++) w.tick(0, -1, 1.44)
    for (let j = 0; j < 20; j++) w.tick(0, 0, 0)
    const gap = w.position.z - z
    assert.ok(gap > 0.3 && gap < 0.37, [x, z, gap].join(','))
    if (y) assert.ok(Math.abs(w.position.y - 0.882 - y) < 0.24, [x, z, w.position.y - 0.882, y].join(','))
    to([x, -506.82])
  }
  for (const [x, z] of [
    [-1193.56, -511.485],
    [-1193.29, -521.5],
    [-1193.33, -526.08],
    [-1193.82, -531.59],
    [-1193.36, -535.735],
    [-1193.31, -543.27],
  ]) {
    w.spawn(x + 2.4, z)
    to([x + 0.5, z])
    for (let j = 0; j < 74; j++) w.tick(-1, 0, 1.44)
    const gap = w.position.x - x
    assert.ok(gap > 0.3 && gap < 0.37, [x, z, gap].join(','))
    to([x + 2.4, z])
  }
  assert.equal(route.colliders.length, 5)
  for (const c of route.colliders) w.world.removeCollider(c, false)
})
