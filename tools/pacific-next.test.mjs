import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'
import { pacificWalls } from '../src/pacificWalls.ts'

const tile = JSON.parse(readFileSync('public/world/-1_-3.json'))
const ids = '0045808 0015718 0044922 0076156 0155523 0021155 0081818 0112558 0020841'.split(' ')
const lots = ids.map((id) => pacificWalls(tile.b.find((l) => l.id === id)))
let server, Batch, terrain, pacificNext, measuredRoof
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

  pacificNext = (await server.ssrLoadModule('/src/pacificNext.ts')).pacificNext
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())
test('Restrict the nine replacements to their matching city rings', () => {
  const b = new Batch(terrain, {})
  for (const lot of lots)
    for (const edits of [{ id: '0055353' }, { p: lot.p.slice(1) }, { p: [[0, 0], ...lot.p.slice(1)] }])
      assert.equal(pacificNext(b, { ...lot, ...edits }, true), undefined)
  assert.equal(b.instances.size + b.surfaces.size, 0)
})
test('Both distances preserve rear vertices, measured roof heights and room below each bay', () => {
  const roofs = [
    [
      [-239, -514, 71.9],
      [-239, -530, 70.61],
    ],
    [[-230, -515, 72.73]],
    [
      [-216, -519, 74.92],
      [-217.39, -508.36, 74.92],
    ],
    [
      [-210, -514, 70.34],
      [-210, -530, 66.67],
    ],
    [[-205, -514, 71.05]],
    [
      [-198, -514, 71.47],
      [-195, -510, 72.79],
      [-195, -513, 74.28],
      [-195, -517, 76],
      [-196, -525, 62.06],
    ],
    [[-182, -514, 63.12]],
    [[-174, -514, 66.31]],
    [
      [-164, -519, 65.42],
      [-157.98, -520, 65.42],
    ],
  ]
  for (const [i, lot] of lots.entries()) {
    let previous
    const saved = structuredClone(lot)
    for (const near of [false, true]) {
      const b = new Batch(terrain, {})
      const parts = pacificNext(b, lot, near)
      assert.deepEqual(lot, saved)
      if (previous) assert.deepEqual(parts, previous)
      previous = parts
      for (const [x, z, y] of roofs[i]) assert.equal(measuredRoof(lot, x, z), y, [i, x, z].join(','))
      for (const [x, z] of lot.p.filter(([x, z]) => z < -512 && x < -159.02))
        assert.ok(parts[0].p.some(([u, v]) => u === x && v === z))
      for (const { p, base, top } of parts) {
        assert.ok(base < top)
        for (const [x, z] of p) {
          assert.ok(x >= -242.34)
          if (z > -508.9 || x > -158.62) assert.ok(base - terrain.at(x, z) > 2.2)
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

test('Walk both sidewalks and return from all twenty-two doors, stair landings and garages', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const w = new Walker(terrain)
  t.after(() => w.world.free())

  const ground = new PlaneGeometry(110, 44, 220, 88).rotateX(-Math.PI / 2).translate(-198, 0, -518)
  const v = ground.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  w.ground(new Mesh(ground))
  const route = { walker: w, colliders: [] }
  for (const lot of lots)
    for (const p of pacificNext(new Batch(terrain, {}), lot, true, route)) w.wall(p.p, p.base, p.top)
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

  const line = [
    [-245, -507.32],
    [-230, -507.32],
    [-217, -507.32],
    [-204, -507.32],
    [-192, -507.32],
    [-180, -507.32],
    [-165, -507.32],
    [-156.44, -507.32],
    [-156.44, -517],
    [-156.44, -527],
  ]

  w.spawn(...line[0])
  line.slice(1).forEach(to)
  line.slice(0, -1).reverse().forEach(to)
  const stop = ([x, z], dx, dz, d = 1.9) => {
    const along = (distance) => [x - dx * distance, z - dz * distance]
    w.spawn(...along(d))
    to(along(0.53))
    for (let i = 0; i < 66; i++) w.tick(dx, dz, 1.7)
    const gap = Math.hypot(x - w.position.x, z - w.position.z)
    assert.ok(gap > 0.305 && gap < 0.38, [x, z, gap].join(','))
    to(along(d))
  }

  for (const [x, z] of [
    [-239.05, -509.53],
    [-237.31, -513.69],
    [-233.895, -508.91],
    [-229.795, -511.63],
    [-226.34, -508.91],
    [-218.02, -508.94],
    [-213.965, -511.82],
    [-212.37, -508.95],
    [-211.3, -508.95],
    [-207.88, -508.95],
    [-205.83, -508.95],
    [-201.78, -508.95],
    [-198.315, -509.68],
    [-191.79, -510.29],
    [-187.4, -508.96],
    [-183.59, -508.96],
    [-178.145, -510.67],
    [-175.85, -511.07],
  ])
    stop([x, z], 0, -1, -507.32 - z)
  for (const [x, z] of [
    [-163.09, -519.44],
    [-158.64, -522.2],
    [-158.64, -525.56],
  ])
    stop([x, z], -1, 0, -156.44 - x)
  stop([-159.26, -509.6], -Math.SQRT1_2, -Math.SQRT1_2, 2.94)
  assert.equal(route.colliders.length, 12)
  for (const c of route.colliders) w.world.removeCollider(c, false)
})
