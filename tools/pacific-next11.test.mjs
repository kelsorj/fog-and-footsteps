import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const lotsInTiles = ['-6_-3', '-5_-3'].flatMap((key) => JSON.parse(readFileSync('public/world/' + key + '.json')).b)
const ids = '0004481 0005068 0004331 0008368 0007405 0002822'.split(' ')
const lots = ids.map((id) => lotsInTiles.find((l) => l.id === id))
let server, Batch, terrain, pacificNext11, measuredRoof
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

  pacificNext11 = (await server.ssrLoadModule('/src/pacificNext11.ts')).pacificNext11
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())
test('Restrict the six Pacific fronts to their matching city rings', () => {
  const b = new Batch(terrain, {})
  for (const lot of lots)
    for (const edits of [{ id: '0055353' }, { p: lot.p.slice(1) }, { p: [[0, 0], ...lot.p.slice(1)] }])
      assert.equal(pacificNext11(b, { ...lot, ...edits }, true), undefined)
  assert.equal(b.instances.size + b.surfaces.size, 0)
})
test('Both distances preserve rear vertices, measured roof heights and clearance under overhangs', () => {
  const roofs = [
    [
      [-1451, -515, 92.8],
      [-1451, -535, 96.35],
    ],
    [[-1428, -517, 87.94]],
    [
      [-1406, -518, 86.42],
      [-1402, -518, 78.36],
    ],
    [
      [-1388, -520, 73.72],
      [-1381, -520, 72.7],
    ],
    [[-1371, -518, 83.82]],
    [[-1342, -518, 92.86]],
  ]
  for (const [i, lot] of lots.entries()) {
    let previous
    const saved = structuredClone(lot)
    for (const near of [false, true]) {
      const b = new Batch(terrain, {})
      const parts = pacificNext11(b, lot, near)
      assert.deepEqual(lot, saved)
      if (previous) assert.deepEqual(parts, previous)
      previous = parts
      for (const [x, z, y] of roofs[i]) assert.ok(Math.abs(measuredRoof(lot, x, z) - y) < 0.002, [i, x, z].join(','))

      if (i !== 0 && i !== 5)
        for (const v of lot.p.filter(([x, z]) => z < -530)) assert.ok(parts.some((part) => part.p.includes(v)))
      for (const { p, base, top } of parts) {
        assert.ok(base < top)
        for (const [x, z] of p) {
          assert.ok(x >= -1456.91 && x < -1331.1)
          if (base < terrain.at(x, z) + 2.25) assert.ok(z < -508.7, [lot.id, x, z].join(','))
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

test('Walk Pacific, Gough and Franklin and approach the individual entrances, gates and garages', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const w = new Walker(terrain)
  t.after(() => w.world.free())

  const ground = new PlaneGeometry(150, 60, 300, 120).rotateX(-Math.PI / 2).translate(-1396, 0, -523)
  const v = ground.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  w.ground(new Mesh(ground))
  const route = { walker: w, colliders: [] }
  for (const lot of lots)
    for (const p of pacificNext11(new Batch(terrain, {}), lot, true, route)) w.wall(p.p, p.base, p.top)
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
    Array.from({ length: 45 }, (_, i) => [-1461 + i * 3, -508.2]),
    Array.from({ length: 13 }, (_, i) => [-1459.05, -508.2 - 3 * i]),
    Array.from({ length: 11 }, (_, i) => [-1329.55, -508.2 - 3 * i]),
  ]) {
    w.spawn(...line[0])
    line.slice(1).forEach(to)
    line.slice(0, -1).reverse().forEach(to)
  }
  const stops = [
    [-1448.975, -513.95, 64.738],
    [-1435.87, -513.14],
    [-1429.325, -514.21],
    [-1423.06, -513.16],
    [-1418.835, -512.79],
    [-1412.68, -513.89],
    [-1406.73, -512.76],
    [-1403.02, -512.44, 63.04],
    [-1399.325, -512.44],
    [-1396.155, -513.19],
    [-1386.07, -511.05],
    [-1382.13, -515.35],
    [-1379.57, -515.36, 62.9],
    [-1376.87, -513.07],
    [-1371.53, -513.59, 61.618],
    [-1360.88, -514.44],
    [-1352.295, -518.42],
    [-1345.98, -518.42],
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
  for (const [x, z, direction] of [
    [-1456.67, -520.105, 1],
    [-1332.84, -534.215, -1],
  ]) {
    w.spawn(x - 2.4 * direction, z)
    to([x - 0.5 * direction, z])
    for (let j = 0; j < 74; j++) w.tick(direction, 0, 1.44)
    const gap = (x - w.position.x) * direction
    assert.ok(gap > 0.3 && gap < 0.37, [x, z, gap].join(','))
    to([x - 2.4 * direction, z])
  }
  assert.equal(route.colliders.length, 5)
  for (const c of route.colliders) w.world.removeCollider(c, false)
})
