import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const lotsInTiles = ['-8_-3', '-9_-3'].flatMap((key) => JSON.parse(readFileSync('public/world/' + key + '.json')).b)
const ids = '0006165 0007814 0019545 0045384 0044439 0027356 0010928 0010663 0003148'.split(' ')
const lots = ids.map((id) => lotsInTiles.find((l) => l.id === id))
let server, Batch, terrain, pacificNext15, measuredRoof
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

  pacificNext15 = (await server.ssrLoadModule('/src/pacificNext15.ts')).pacificNext15
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())
test('Restrict the nine Pacific fronts to their matching city rings', () => {
  const b = new Batch(terrain, { leaves: {} })
  for (const lot of lots)
    for (const edits of [{ id: '0055353' }, { p: lot.p.slice(1) }, { p: [[0, 0], ...lot.p.slice(1)] }])
      assert.equal(pacificNext15(b, { ...lot, ...edits }, true), undefined)
  assert.equal(b.instances.size + b.surfaces.size, 0)
})
test('Both distances preserve rear vertices, measured roof heights and clearance under overhangs', () => {
  const roofs = [
    [
      [-2041, -515, 111.29],
      [-2035, -526, 115],
      [-2035, -545, 83.74],
    ],
    [[-2023, -515, 104.67]],
    [
      [-2007, -514.84, 92.84],
      [-2005, -521, 95.86],
    ],
    [[-1998, -516, 90.21]],
    [[-1989, -516, 90.26]],
    [[-1980, -516, 90.27]],
    [[-1974, -515, 92.08]],
    [[-1954, -515, 92.06]],
    [
      [-1925, -515, 112.14],
      [-1942, -527, 119.43],
    ],
  ]
  for (const [i, lot] of lots.entries()) {
    let previous
    const saved = structuredClone(lot)
    for (const near of [false, true]) {
      const b = new Batch(terrain, { leaves: {} })
      const parts = pacificNext15(b, lot, near)
      assert.deepEqual(lot, saved)
      if (previous) assert.deepEqual(parts, previous)
      previous = parts
      for (const [x, z, y] of roofs[i]) assert.ok(Math.abs(measuredRoof(lot, x, z) - y) < 0.002, [i, x, z].join(','))

      if (i !== 0 && i !== 5)
        for (const v of lot.p.filter(([x, z]) => z < -530)) assert.ok(parts.some((part) => part.p.includes(v)))
      for (const { p, base, top } of parts) {
        assert.ok(base < top)
        for (const [x, z] of p) {
          assert.ok(x >= -2043.51 && x < -1917.83)
          if (base < terrain.at(x, z) + 2.25) assert.ok(z < -507.07, [lot.id, x, z].join(','))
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

test('Walk all three public sidewalks, then enter and leave the recesses on Pacific, Webster and Buchanan', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const w = new Walker(terrain)
  t.after(() => w.world.free())

  const ground = new PlaneGeometry(170, 60, 340, 120).rotateX(-Math.PI / 2).translate(-1978, 0, -523)
  const v = ground.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  w.ground(new Mesh(ground))
  const route = { walker: w, colliders: [] }
  for (const lot of lots)
    for (const p of pacificNext15(new Batch(terrain, { leaves: {} }), lot, true, route)) w.wall(p.p, p.base, p.top)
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
    Array.from({ length: 44 }, (_, i) => [-2044.42 + i * 3, -506.66]),
    Array.from({ length: 13 }, (_, i) => [-2044.42, -506.66 - 3 * i]),
    Array.from({ length: 12 }, (_, i) => [-1915.42, -506.66 - 3 * i]),
  ]) {
    w.spawn(...line[0])
    line.slice(1).forEach(to)
    line.slice(0, -1).reverse().forEach(to)
  }
  const stops = [
    [-2041.265, -511.94, 83.19],
    [-2026, -511.28],
    [-2020.77, -512.25],
    [-2015.54, -511.28],
    [-2011.86, -515.32, 83.33],
    [-2002.5, -516.83],
    [-1999, -512.38],
    [-1995.99, -512.29],
    [-1990.3, -511.88],
    [-1986.205, -512.69],
    [-1982.13, -511.44],
    [-1978.035, -512.25],
    [-1975.395, -510.59],
    [-1973.965, -510.59],
    [-1970.48, -511.3],
    [-1966.995, -510.59],
    [-1961.965, -510.61],
    [-1958.33, -511.32],
    [-1954.695, -510.61],
    [-1948.91, -514.54],
    [-1937.495, -517.86],
  ]
  for (const [x, z, y] of stops) {
    w.spawn(x, -506.66)
    if (y) to([x, z + 1.28])
    to([x, z + 0.5])
    for (let j = 0; j < 74; j++) w.tick(0, -1, 1.44)
    for (let j = 0; j < 20; j++) w.tick(0, 0, 0)
    const gap = w.position.z - z
    assert.ok(gap > 0.3 && gap < 0.37, [x, z, gap].join(','))
    if (y) assert.ok(Math.abs(w.position.y - 0.882 - y) < 0.24, [x, z, w.position.y - 0.882, y].join(','))
    to([x, -506.66])
  }
  for (const [x, z, dir] of [
    [-2042.98, -533.95, 1],
    [-2042.95, -541.75, 1],
    [-1917.85, -534.47, -1],
  ]) {
    w.spawn(x - 1.4 * dir, z)
    to([x - 0.5 * dir, z])
    for (let j = 0; j < 74; j++) w.tick(dir, 0, 1.44)
    for (let j = 0; j < 20; j++) w.tick(0, 0, 0)
    const gap = (x - w.position.x) * dir
    assert.ok(gap > 0.3 && gap < 0.38)
    to([x - 1.4 * dir, z])
  }
  assert.equal(route.colliders.length, 2)
  for (const c of route.colliders) w.world.removeCollider(c, false)
})
