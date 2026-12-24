import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const lotsInTiles = JSON.parse(readFileSync('public/world/-4_-3.json')).b
const ids = '0008438 0036816 0050383 0007015 0041036 0020747 0072099 0016394'.split(' ')
const lots = ids.map((id) => lotsInTiles.find((l) => l.id === id))
let server, Batch, terrain, pacificNext8, measuredRoof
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

  pacificNext8 = (await server.ssrLoadModule('/src/pacificNext8.ts')).pacificNext8
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())
test('Restrict the eight Pacific fronts to their matching city rings', () => {
  const b = new Batch(terrain, {})
  for (const lot of lots)
    for (const edits of [{ id: '0055353' }, { p: lot.p.slice(1) }, { p: [[0, 0], ...lot.p.slice(1)] }])
      assert.equal(pacificNext8(b, { ...lot, ...edits }, true), undefined)
  assert.equal(b.instances.size + b.surfaces.size, 0)
})
test('Both distances preserve rear vertices, measured roof heights and room below each bay', () => {
  const roofs = [
    [[-971, -513, 60.89]],
    [[-958, -515, 62.61]],
    [[-951, -514, 64.89]],
    [
      [-937, -510.28, 65.93],
      [-937, -514, 68.83],
      [-938, -536, 60.19],
    ],
    [
      [-926, -514, 67.34],
      [-926, -528, 68.31],
    ],
    [
      [-919, -514, 63.73],
      [-917, -526, 62.98],
    ],
    [[-906, -514, 67.63]],
    [[-895, -514, 70.19]],
  ]
  for (const [i, lot] of lots.entries()) {
    let previous
    const saved = structuredClone(lot)
    for (const near of [false, true]) {
      const b = new Batch(terrain, {})
      const parts = pacificNext8(b, lot, near)
      assert.deepEqual(lot, saved)
      if (previous) assert.deepEqual(parts, previous)
      previous = parts
      for (const [x, z, y] of roofs[i])
        assert.ok(Math.abs(measuredRoof(lot, x, z) - y) < 0.002, [i, x, z].join(','))
      for (const [x, z] of lot.p.filter(([x, z]) => z < -520 && !(x === -930.74 && z === -529.13)))
        assert.ok(parts[0].p.some(([u, v]) => u === x && v === z))
      for (const { p, base, top } of parts) {
        assert.ok(base < top)
        for (const [x, z] of p) {
          assert.ok(x >= -976.69 && x < -889.8)
          if (z > -508.7) assert.ok(base - terrain.at(x, z) > 2.2)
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

test('Walk Pacific, turn back and return from all twenty-one entrances, landings and garages', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const w = new Walker(terrain)
  t.after(() => w.world.free())

  const ground = new PlaneGeometry(102, 44, 204, 88).rotateX(-Math.PI / 2).translate(-932, 0, -514)
  const v = ground.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  w.ground(new Mesh(ground))
  const route = { walker: w, colliders: [] }
  for (const lot of lots)
    for (const p of pacificNext8(new Batch(terrain, {}), lot, true, route)) w.wall(p.p, p.base, p.top)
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

  const line = Array.from({ length: 29 }, (_, i) => [-976 + i * 3, -507.64])
  w.spawn(...line[0])
  line.slice(1).forEach(to)
  line.slice(0, -1).reverse().forEach(to)
  // Include both outside repair bays, the shutter and the door within it.
  const stops = [
    [-974.095, -511.6],
    [-971.68, -509.97],
    [-970.25, -509.97],
    [-967.395, -511.44],
    [-964.41, -510.34],
    [-956.25, -510.32, 55.77],
    [-952.85, -509.51],
    [-948.045, -509.68],
    [-942.655, -510.66],
    [-936.2, -511.21],
    [-933.93, -511.21],
    [-929.245, -510.12],
    [-925.95, -510.58],
    [-923.49, -510.44],
    [-919.725, -510],
    [-908.8, -510.01],
    [-905.23, -509.7],
    [-896.71, -510.16],
  ]
  for (const [x, z, y] of stops) {
    w.spawn(x, -507.64)
    to([x, z + 0.53])
    for (let i = 0; i < 66; i++) w.tick(0, -1, 1.7)
    const gap = Math.hypot(x - w.position.x, z - w.position.z)
    assert.ok(gap > 0.305 && gap < 0.38, [x, z, gap].join(','))
    if (y) assert.ok(Math.abs(w.position.y - y - 0.882) < 0.04, [x, z, y, w.position.y].join(','))
    to([x, -507.64])
  }
  // The diagonal and both Larkin doors face away from Pacific.
  const angles = [
    [-892.064, -510.225, -0.7071, -0.7071],
    [-892.065, -520.117, -0.99988, -0.01564],
    [-891.437, -527.628, -0.99988, -0.01564],
  ]
  for (const [x, z, dx, dz] of angles) {
    const from = [x - 2.4 * dx, z - 2.4 * dz]
    w.spawn(...from)
    to([x - 0.5 * dx, z - 0.5 * dz])
    for (let i = 0; i < 66; i++) w.tick(dx, dz, 1.7)
    const gap = Math.hypot(x - w.position.x, z - w.position.z)
    assert.ok(gap > 0.3 && gap < 0.38, [x, z, gap].join(','))
    to(from)
  }
  assert.equal(route.colliders.length, 2)
  for (const c of route.colliders) w.world.removeCollider(c, false)
})
