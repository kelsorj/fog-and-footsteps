import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const lotsInTiles = ['-7_-3'].flatMap((key) => JSON.parse(readFileSync('public/world/' + key + '.json')).b)
const ids = '0003430 0006554 0004086 0006331 0004918 0009745 0024509'.split(' ')
const lots = ids.map((id) => lotsInTiles.find((l) => l.id === id))
let server, Batch, terrain, pacificNext13, measuredRoof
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

  pacificNext13 = (await server.ssrLoadModule('/src/pacificNext13.ts')).pacificNext13
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())
test('Restrict the seven Pacific fronts to their matching city rings', () => {
  const b = new Batch(terrain, { leaves: {} })
  for (const lot of lots)
    for (const edits of [{ id: '0055353' }, { p: lot.p.slice(1) }, { p: [[0, 0], ...lot.p.slice(1)] }])
      assert.equal(pacificNext13(b, { ...lot, ...edits }, true), undefined)
  assert.equal(b.instances.size + b.surfaces.size, 0)
})
test('Both distances preserve rear vertices, measured roof heights and clearance under overhangs', () => {
  const roofs = [
    [
      [-1740, -517, 98.76],
      [-1750.17, -521, 100.92],
    ],
    [[-1715, -518, 97.3]],
    [[-1699, -517, 87.28]],
    [[-1677, -520, 85.28]],
    [
      [-1661, -519, 83.58],
      [-1657, -513.29, 85.62],
      [-1652, -540, 85.01],
      [-1652, -512.24, 75.39],
    ],
    [
      [-1641, -516, 83.47],
      [-1641, -539, 83.77],
    ],
    [
      [-1628, -517, 80.69],
      [-1629.9, -514.05, 82.57],
    ],
  ]
  for (const [i, lot] of lots.entries()) {
    let previous
    const saved = structuredClone(lot)
    for (const near of [false, true]) {
      const b = new Batch(terrain, { leaves: {} })
      const parts = pacificNext13(b, lot, near)
      assert.deepEqual(lot, saved)
      if (previous) assert.deepEqual(parts, previous)
      previous = parts
      for (const [x, z, y] of roofs[i]) assert.ok(Math.abs(measuredRoof(lot, x, z) - y) < 0.002, [i, x, z].join(','))

      for (const v of lot.p.filter(([x, z]) => z < -530)) assert.ok(parts.some((part) => part.p.includes(v)))
      for (const { p, base, top } of parts) {
        assert.ok(base < top)
        for (const [x, z] of p) {
          assert.ok(x > -1752.2 && x < -1624.85)
          if (base < terrain.at(x, z) + 2.25 && z >= -508.69) {
            // Only the two canopy feet beside the trees may extend past this line.
            assert.equal(i, 0)
            assert.ok(Math.abs(z + 505.59) < 0.04)
            assert.ok([-1741.58, -1738.87].some((post) => Math.abs(x - post) < 0.04))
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

test('Walk all three public sidewalks, then enter and leave the recesses on Pacific, Laguna and Octavia', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const w = new Walker(terrain)
  t.after(() => w.world.free())

  const ground = new PlaneGeometry(170, 60, 340, 120).rotateX(-Math.PI / 2).translate(-1689, 0, -523)
  const v = ground.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  w.ground(new Mesh(ground))
  const route = { walker: w, colliders: [] }
  for (const lot of lots)
    for (const p of pacificNext13(new Batch(terrain, { leaves: {} }), lot, true, route)) w.wall(p.p, p.base, p.top)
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
    Array.from({ length: 44 }, (_, i) => [-1752.55 + i * 3, -507.92]),
    Array.from({ length: 10 }, (_, i) => [-1752.55, -507.92 - 3 * i]),
    Array.from({ length: 9 }, (_, i) => [-1622.41, -507.92 - 3 * i]),
  ]) {
    w.spawn(...line[0])
    line.slice(1).forEach(to)
    line.slice(0, -1).reverse().forEach(to)
  }
  const stops = [
    [-1740.225, -512.24],
    [-1720.09, -512.01],
    [-1715.39, -512.76],
    [-1710.69, -511.99],
    [-1705.215, -511.22],
    [-1700.31, -512.56],
    [-1690.75, -511.21],
    [-1676.905, -514.81, 73.96],
    [-1668.55, -515.12],
    [-1663.6, -517.84],
    [-1659.745, -516.14],
    [-1653.21, -509.064],
    [-1644.41, -513.22],
    [-1638.19, -512.11],
    [-1631.82, -509.525],
  ]
  for (const [x, z, y] of stops) {
    w.spawn(x, -507.92)
    if (y) to([x, z + 1.28])
    to([x, z + 0.5])
    for (let j = 0; j < 74; j++) w.tick(0, -1, 1.44)
    for (let j = 0; j < 20; j++) w.tick(0, 0, 0)
    const gap = w.position.z - z
    assert.ok(gap > 0.3 && gap < 0.37, [x, z, gap].join(','))
    if (y) assert.ok(Math.abs(w.position.y - 0.882 - y) < 0.24, [x, z, w.position.y - 0.882, y].join(','))
    to([x, -507.92])
  }
  for (const [x, z, dir] of [
    [-1749.54, -531.3, 1],
    [-1749.47, -524.05, 1],
    [-1749.54, -515.245, 1],
    [-1625.467, -523.42, -1],
  ]) {
    w.spawn(x - 2.4 * dir, z)
    to([x - 0.5 * dir, z])
    for (let j = 0; j < 74; j++) w.tick(dir, 0, 1.44)
    for (let j = 0; j < 20; j++) w.tick(0, 0, 0)
    const gap = (x - w.position.x) * dir
    assert.ok(gap > 0.3 && gap < 0.38, [x, z, gap].join(','))
    to([x - 2.4 * dir, z])
  }
  assert.equal(route.colliders.length, 2)
  for (const c of route.colliders) w.world.removeCollider(c, false)
})

test('The Octavia dormer and the pitched roof rise past the upper cornice', () => {
  const b = new Batch(terrain, { leaves: {} })
  pacificNext13(b, lots[6], true)
  const flat = b.surfaces.get('flat').xyz
  assert.ok(Math.abs(Math.max(...flat.filter((_, j) => j % 3 === 1)) - 83.61) < 0.005)
})
