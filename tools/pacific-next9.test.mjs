import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const lotsInTiles = JSON.parse(readFileSync('public/world/-5_-3.json')).b
const ids = '0003028 0004269 0012393 0004212 0018637 0025873 0015679'.split(' ')
const lots = ids.map((id) => lotsInTiles.find((l) => l.id === id))
let server, Batch, terrain, pacificNext9, measuredRoof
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

  pacificNext9 = (await server.ssrLoadModule('/src/pacificNext9.ts')).pacificNext9
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())
test('Restrict the seven Pacific fronts to their matching city rings', () => {
  const b = new Batch(terrain, {})
  for (const lot of lots)
    for (const edits of [{ id: '0055353' }, { p: lot.p.slice(1) }, { p: [[0, 0], ...lot.p.slice(1)] }])
      assert.equal(pacificNext9(b, { ...lot, ...edits }, true), undefined)
  assert.equal(b.instances.size + b.surfaces.size, 0)
})
test('Both distances preserve rear vertices, measured roof heights and clearance under overhangs', () => {
  const roofs = [
    [[-1139, -513, 61.7]],
    [
      [-1112, -514, 61.64],
      [-1112, -519, 64.18],
    ],
    [
      [-1096, -514, 63.15],
      [-1096, -537, 66.06],
    ],
    [
      [-1089, -513, 61.44],
      [-1074, -512, 61.44],
      [-1080, -514, 61.44],
      [-1081, -540, 61.44],
    ],
    [
      [-1065, -516, 62.45],
      [-1064, -537, 59.15],
    ],
    [
      [-1057, -514, 60.48],
      [-1057, -534, 56.46],
    ],
    [[-1046, -514, 59.67]],
  ]
  for (const [i, lot] of lots.entries()) {
    let previous
    const saved = structuredClone(lot)
    for (const near of [false, true]) {
      const b = new Batch(terrain, {})
      const parts = pacificNext9(b, lot, near)
      assert.deepEqual(lot, saved)
      if (previous) assert.deepEqual(parts, previous)
      previous = parts
      for (const [x, z, y] of roofs[i])
        assert.ok(Math.abs(measuredRoof(lot, x, z) - y) < 0.002, [i, x, z].join(','))
      // The NW corner of Harris’s belongs to the corrected Van Ness frontage.
      const rear = i === 0 ? lot.p.slice(0, 1) : lot.p.filter(([, z]) => z < -520)
      if (i === 0) assert.ok(parts.every(({ p }) => p.some(([x, z]) => x === -1154.87 && z === lot.p[1][1])))
      for (const [x, z] of rear)
        assert.ok(parts.flatMap((part) => part.p).some(([u, v]) => u === x && v === z))
      for (const { p, base, top } of parts) {
        assert.ok(base < top)
        for (const [x, z] of p) {
          assert.ok(x >= -1156.2 && x < -1038.4)
          if (z > -509.3) assert.ok(base - terrain.at(x, z) > 2.2)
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
      for (const s of b.surfaces.values())
        assert.ok([s.xyz, s.uv, s.rgb].every((a) => a.every(Number.isFinite)))
      for (const s of b.instances.values()) assert.ok(s.matrices.every(Number.isFinite))
    }
  }
})

test('Walk Pacific, turn back and return from the drive court and thirteen doors, gates and garages', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const w = new Walker(terrain)
  t.after(() => w.world.free())

  const ground = new PlaneGeometry(156, 64, 312, 128).rotateX(-Math.PI / 2).translate(-1097, 0, -523)
  const v = ground.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  w.ground(new Mesh(ground))
  const route = { walker: w, colliders: [] }
  for (const lot of lots)
    for (const p of pacificNext9(new Batch(terrain, {}), lot, true, route)) w.wall(p.p, p.base, p.top)
  const to = ([x, z]) => {
    for (let i = 0; i < 500; i++) {
      const dx = x - w.position.x,
        dz = z - w.position.z,
        d = Math.hypot(dx, dz)
      if (d < 0.055) break
      w.tick(dx / d, dz / d, Math.min(2.85, d * 5.2))
    }
    for (let i = 0; i < 20; i++) w.tick(0, 0, 0)
    assert.ok(
      Math.hypot(x - w.position.x, z - w.position.z) < 0.11,
      [x, z, ...w.position.toArray()].join(','),
    )
  }

  const line = Array.from({ length: 40 }, (_, i) => [-1155 + i * 3, -507.43])
  w.spawn(...line[0])
  line.slice(1).forEach(to)
  line.slice(0, -1).reverse().forEach(to)
  const court = [
    [-1080.35, -507.43],
    [-1080.35, -511],
    [-1080.35, -516],
    [-1080.35, -521],
    [-1080.35, -527],
    [-1080.35, -532],
    [-1083.3, -532],
    [-1077.5, -532],
  ]
  w.spawn(...court[0])
  court.slice(1).forEach(to)
  assert.ok(Math.abs(w.position.y - 53.06 - 0.882) < 0.04)
  court.slice(0, -1).reverse().forEach(to)
  const stops = [
    [-1143.715, -510.02],
    [-1135.66, -510.01],
    [-1125.57, -509.94],
    [-1103.71, -509.9],
    [-1099.41, -510],
    [-1095.1, -510],
    [-1065.965, -509.91],
    [-1062.525, -509.89],
    [-1061.105, -510.07],
    [-1058.325, -510.07],
    [-1053.07, -509.99],
  ]
  for (const [x, z] of stops) {
    w.spawn(x, -507.43)
    to([x, z + 0.53])
    for (let i = 0; i < 66; i++) w.tick(0, -1, 1.7)
    const gap = Math.hypot(x - w.position.x, z - w.position.z)
    assert.ok(gap > 0.305 && gap < 0.36, [x, z, gap].join(','))
    to([x, -507.43])
  }
  // Diagonal approaches on the two corner sites.
  const angles = [
    [-1152.798, -510.368, 0.7071, -0.7071],
    [-1039.9422, -511.0022, -0.7071, -0.7071],
  ]
  for (const [x, z, dx, dz] of angles) {
    const from = [x - 2.4 * dx, z - 2.4 * dz]
    w.spawn(...from)
    to([x - 0.5 * dx, z - 0.5 * dz])
    for (let i = 0; i < 66; i++) w.tick(dx, dz, 1.7)
    const gap = Math.hypot(x - w.position.x, z - w.position.z)
    assert.ok(gap > 0.3 && gap < 0.36, [x, z, gap].join(','))
    to(from)
  }
  assert.equal(route.colliders.length, 1)
  for (const c of route.colliders) w.world.removeCollider(c, false)
})
