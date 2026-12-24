import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const lotsInTiles = ['-4_-3', '-3_-3'].flatMap((key) => JSON.parse(readFileSync('public/world/' + key + '.json')).b)
const ids =
  '0015616 0143072 0155625 0074328 0155719 0153958 0078805 0023490 0043314 0047498 0096763 0095630 0049594 0054520 0029650'.split(
    ' ',
  )
const lots = ids.map((id) => lotsInTiles.find((l) => l.id === id))
let server, Batch, terrain, pacificNext7, measuredRoof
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

  pacificNext7 = (await server.ssrLoadModule('/src/pacificNext7.ts')).pacificNext7
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())
test('Restrict the fifteen replacements to their matching city rings', () => {
  const b = new Batch(terrain, {})
  for (const lot of lots)
    for (const edits of [{ id: '0055353' }, { p: lot.p.slice(1) }, { p: [[0, 0], ...lot.p.slice(1)] }])
      assert.equal(pacificNext7(b, { ...lot, ...edits }, true), undefined)
  assert.equal(b.instances.size + b.surfaces.size, 0)
})
test('Both distances preserve rear vertices, measured roof heights and room below each bay', () => {
  const roofs = [
    [[-861.0, -514.9, 70.86]],
    [[-847.58, -514.9, 75.38]],
    [
      [-842.06, -514.9, 70.91],
      [-842, -520, 72.16],
    ],
    [[-835.24, -514.9, 71.45]],
    [[-827.0, -514.9, 70.71]],
    [[-820.84, -514.9, 72.72]],
    [[-814.85, -514.9, 72.0]],
    [[-800.54, -514.9, 74.81]],
    [[-791.41, -514.9, 76.73]],
    [[-783.95, -514.9, 78.05]],
    [[-776.94, -514.9, 78.57]],
    [[-769.87, -514.9, 79.49]],
    [[-762.71, -514.9, 79.94]],
    [[-755.63, -514.9, 78.54]],
    [[-748.38, -514.9, 79.55]],
  ]
  for (const [i, lot] of lots.entries()) {
    let previous
    const saved = structuredClone(lot)
    for (const near of [false, true]) {
      const b = new Batch(terrain, {})
      const parts = pacificNext7(b, lot, near)
      assert.deepEqual(lot, saved)
      if (previous) assert.deepEqual(parts, previous)
      previous = parts
      for (const [x, z, y] of roofs[i]) assert.ok(Math.abs(measuredRoof(lot, x, z) - y) < 0.002, [i, x, z].join(','))
      for (const [x, z] of lot.p.filter(([x, z]) => z < -520))
        assert.ok(parts[0].p.some(([u, v]) => u === x && v === z))
      for (const { p, base, top } of parts) {
        assert.ok(base < top)
        for (const [x, z] of p) {
          assert.ok(x >= -872)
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
      for (const s of b.surfaces.values()) assert.ok([s.xyz, s.uv, s.rgb].every((a) => a.every(Number.isFinite)))
      for (const s of b.instances.values()) assert.ok(s.matrices.every(Number.isFinite))
    }
  }
})

test('Walk Pacific, turn back and return from all twenty-nine entrances, landings and garages', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const w = new Walker(terrain)
  t.after(() => w.world.free())

  const ground = new PlaneGeometry(142, 44, 284, 88).rotateX(-Math.PI / 2).translate(-808, 0, -512)
  const v = ground.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  w.ground(new Mesh(ground))
  const route = { walker: w, colliders: [] }
  for (const lot of lots)
    for (const p of pacificNext7(new Batch(terrain, {}), lot, true, route)) w.wall(p.p, p.base, p.top)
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

  const line = Array.from({ length: 42 }, (_, i) => [-869 + i * 3, -507.56])
  w.spawn(...line[0])
  line.slice(1).forEach(to)
  line.slice(0, -1).reverse().forEach(to)
  const stops = [
    [-861.005, -512.69, 60.94],
    [-849.16, -509.67],
    [-847.03, -510.65],
    [-842.905, -509.6],
    [-841.135, -510.15],
    [-836.765, -509.6],
    [-831.96, -509.76],
    [-829.515, -509.92],
    [-825.77, -509.79],
    [-820.365, -509.3],
    [-819.005, -509.38],
    [-816.87, -509.38],
    [-802.205, -509.71],
    [-796.52, -509.81],
    [-794.6, -509.47],
    [-791.365, -509.45],
    [-786.575, -509.41],
    [-782.205, -509.3],
    [-778.775, -509.34],
    [-774.805, -509.59],
    [-772.43, -509.16],
    [-767.665, -510.22],
    [-765.59, -509.36],
    [-763.595, -509.46],
    [-760.655, -509.46],
    [-758.415, -509.59],
    [-755.61, -509.55],
    [-752.865, -509.62],
    [-745.665, -510.53],
  ]
  for (const [x, z, y] of stops) {
    w.spawn(x, -507.56)
    to([x, z + 0.53])
    for (let i = 0; i < 66; i++) w.tick(0, -1, 1.7)
    const gap = Math.hypot(x - w.position.x, z - w.position.z)
    assert.ok(gap > 0.305 && gap < 0.38, [x, z, gap].join(','))
    if (y) assert.ok(Math.abs(w.position.y - y - 0.882) < 0.04, [x, z, y, w.position.y].join(','))
    to([x, -507.56])
  }
  assert.equal(route.colliders.length, 2)
  for (const c of route.colliders) w.world.removeCollider(c, false)
})

test('Fit only the trees measured at the north Pacific garage approaches', async () => {
  const { pacificTrees, pacificCanopies } = await server.ssrLoadModule('/src/pacificTrees.ts')
  const unrelated = [
    [-860.3, -505.3],
    [-862, -506.7],
  ]
  const input = [
    ...unrelated,
    [-860.3, -506.7],
    [-856.9, -506.7],
    [-846.7, -506.7],
    [-839.2, -506.7],
    [-831.1, -506.4],
    [-766.2, -506.7],
  ]
  const before = structuredClone(input)
  const out = pacificTrees(input)
  assert.deepEqual(input, before)
  assert.deepEqual(out, [...unrelated, [-846.05, -506.35], [-839.65, -506.36], [-831.1, -506.4], [-766.2, -506.7]])
  const limits = new Map()
  pacificCanopies(limits)
  for (const p of out.slice(2))
    assert.ok(limits.get(String(p)) > 0.4 && limits.get(String(p)) <= 0.8 && p[1] + 507.56 > 0.7)
})
