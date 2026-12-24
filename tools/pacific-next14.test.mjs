import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const lotsInTiles = ['-8_-3'].flatMap((key) => JSON.parse(readFileSync('public/world/' + key + '.json')).b)
const ids = '0024409 0016797 0040898 0014318 0004179 0003489 0004287 0051660'.split(' ')
const lots = ids.map((id) => lotsInTiles.find((l) => l.id === id))
let server, Batch, terrain, pacificNext14, measuredRoof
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

  pacificNext14 = (await server.ssrLoadModule('/src/pacificNext14.ts')).pacificNext14
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())
test('Restrict the eight Pacific fronts to their matching city rings', () => {
  const b = new Batch(terrain, { leaves: {} })
  for (const lot of lots)
    for (const edits of [{ id: '0055353' }, { p: lot.p.slice(1) }, { p: [[0, 0], ...lot.p.slice(1)] }])
      assert.equal(pacificNext14(b, { ...lot, ...edits }, true), undefined)
  assert.equal(b.instances.size + b.surfaces.size, 0)
})
test('Both distances preserve rear vertices, measured roof heights and clearance under overhangs', () => {
  const roofs = [
    [[-1873, -516, 92.05]],
    [
      [-1861, -514, 88.23],
      [-1862, -523, 90.51],
    ],
    [[-1851, -512, 91.12]],
    [[-1840, -516, 89.51]],
    [
      [-1829, -515, 100.7],
      [-1822, -523, 104.39],
      [-1827, -544, 78.41],
    ],
    [
      [-1801, -519, 93.65],
      [-1799, -545, 82.35],
    ],
    [
      [-1782, -512, 118.54],
      [-1779, -524, 121.65],
      [-1780, -547, 74.61],
    ],
    [
      [-1889, -512, 91.51],
      [-1877, -511, 82.81],
    ],
  ]
  for (const [i, lot] of lots.entries()) {
    let previous
    const saved = structuredClone(lot)
    for (const near of [false, true]) {
      const b = new Batch(terrain, { leaves: {} })
      const parts = pacificNext14(b, lot, near)
      assert.deepEqual(lot, saved)
      if (previous) assert.deepEqual(parts, previous)
      previous = parts
      for (const [x, z, y] of roofs[i]) assert.ok(Math.abs(measuredRoof(lot, x, z) - y) < 0.002, [i, x, z].join(','))

      for (const v of lot.p.filter(([x, z]) => z < -530)) assert.ok(parts.some((part) => part.p.includes(v)))
      for (const { p, base, top } of parts) {
        assert.ok(base < top)
        for (const [x, z] of p) {
          assert.ok(x >= -1898.17 && x < -1771.02)
          if (base < terrain.at(x, z) + 2.25) assert.ok(z < -507.17, [lot.id, x, z].join(','))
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

test('Walk all three public sidewalks, then enter and leave the recesses on Pacific, Buchanan and Laguna', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const w = new Walker(terrain)
  t.after(() => w.world.free())

  const ground = new PlaneGeometry(170, 60, 340, 120).rotateX(-Math.PI / 2).translate(-1830, 0, -523)
  const v = ground.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  w.ground(new Mesh(ground))
  const route = { walker: w, colliders: [] }
  for (const lot of lots)
    for (const p of pacificNext14(new Batch(terrain, { leaves: {} }), lot, true, route)) w.wall(p.p, p.base, p.top)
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
    Array.from({ length: 44 }, (_, i) => [-1898.35 + i * 3, -506.53]),
    Array.from({ length: 4 }, (_, i) => [-1898.35, -506.53 - 3 * i]),
    Array.from({ length: 9 }, (_, i) => [-1768.72, -506.53 - 3 * i]),
  ]) {
    w.spawn(...line[0])
    line.slice(1).forEach(to)
    line.slice(0, -1).reverse().forEach(to)
  }
  const stops = [
    [-1874.21, -513.46, 81.54],
    [-1861.29, -512.84],
    [-1857.385, -517.04, 81.61],
    [-1853.305, -509.21],
    [-1848.37, -509.22],
    [-1846.14, -509.38],
    [-1841.51, -511.82],
    [-1837.125, -512.93],
    [-1831.6, -509.24],
    [-1823.69, -509.64],
    [-1815.745, -509.27],
    [-1811.045, -509.57],
    [-1806.635, -510.98],
    [-1803.18, -510.98],
    [-1798.275, -509.25],
    [-1794.0, -509.25],
    [-1773.7, -511.35, 77.47],
    [-1895.23, -509.41],
    [-1892.27, -509.41],
    [-1888.11, -509.8],
    [-1883.755, -509.41],
    [-1880.685, -509.4],
    [-1877.465, -508.84],
  ]
  for (const [x, z, y] of stops) {
    w.spawn(x, -506.53)
    if (y) to([x, z + 1.28])
    to([x, z + 0.5])
    for (let j = 0; j < 74; j++) w.tick(0, -1, 1.44)
    for (let j = 0; j < 20; j++) w.tick(0, 0, 0)
    const gap = w.position.z - z
    assert.ok(gap > 0.3 && gap < 0.37, [x, z, gap].join(','))
    if (y) assert.ok(Math.abs(w.position.y - 0.882 - y) < 0.24, [x, z, w.position.y - 0.882, y].join(','))
    to([x, -506.53])
  }
  w.spawn(-1768.72, -537.56)
  to([-1770.6, -537.56])
  for (let j = 0; j < 74; j++) w.tick(-1, 0, 1.44)
  for (let j = 0; j < 20; j++) w.tick(0, 0, 0)
  const gap = w.position.x + 1771.1
  assert.ok(gap > 0.3 && gap < 0.38)
  to([-1768.72, -537.56])
  assert.equal(route.colliders.length, 3)
  for (const c of route.colliders) w.world.removeCollider(c, false)
})
test('Only the hedge endpoints leave the street inventory and only the three Laguna crowns are capped', async () => {
  const { pacificNext14Tree, pacificNext14Canopy } = await server.ssrLoadModule('/src/pacificNext14.ts')
  const trees = JSON.parse(readFileSync('public/world/-8_-3.json')).t
  const clipped = trees.filter((t) => !pacificNext14Tree(t))
  assert.deepEqual(clipped, [
    [-1813.3, -507.6],
    [-1817.6, -507.9],
    [-1827.9, -507.5],
    [-1832.9, -507.4],
  ])
  for (const [x, z] of clipped) assert.ok(pacificNext14Tree([x, z + 0.1]))
  const limits = new Map([['-1887.8,-505.4', 0.92]])
  pacificNext14Canopy(limits)
  assert.deepEqual(
    [...limits],
    [
      ['-1887.8,-505.4', 0.92],
      ['-1785.6,-504.3', 0.69],
      ['-1781.4,-504.4', 0.69],
      ['-1776.5,-504.6', 0.69],
    ],
  )
})
