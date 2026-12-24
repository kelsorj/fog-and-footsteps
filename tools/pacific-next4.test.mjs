import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const lotsInTiles = ['-3_-3', '-2_-3'].flatMap((key) => JSON.parse(readFileSync('public/world/' + key + '.json')).b)
const ids =
  '0014632 0100310 0045942 0075371 0078523 0109024 0116997 0109868 0120763 0098912 0106803 0098941 0102411 0092163 0070020 0020577'.split(
    ' ',
  )
const lots = ids.map((id) => lotsInTiles.find((l) => l.id === id))
let server, Batch, terrain, pacificNext4, measuredRoof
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

  pacificNext4 = (await server.ssrLoadModule('/src/pacificNext4.ts')).pacificNext4
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())
test('Restrict the sixteen replacements to their matching city rings', () => {
  const b = new Batch(terrain, {})
  for (const lot of lots)
    for (const edits of [{ id: '0055353' }, { p: lot.p.slice(1) }, { p: [[0, 0], ...lot.p.slice(1)] }])
      assert.equal(pacificNext4(b, { ...lot, ...edits }, true), undefined)
  assert.equal(b.instances.size + b.surfaces.size, 0)
})
test('Both distances preserve rear vertices, measured roof heights and room below each bay', () => {
  const roofs = [
    [[-571, -514.9, 88.91]],
    [[-560, -514.9, 89.2]],
    [[-554, -514.9, 83.99]],
    [[-546, -514.9, 87.25]],
    [[-539, -514.9, 83.92]],
    [[-532, -514.9, 84.6]],
    [[-525, -514.9, 86.59]],
    [[-518, -514.9, 89.84]],
    [[-511, -514.9, 90.07]],
    [[-504, -514.9, 90.52]],
    [
      [-497, -514.9, 92.23],
      [-497, -511.3, 89.65],
    ],
    [[-490, -514.9, 88.78]],
    [[-483, -514.9, 91.87]],
    [[-476, -514.9, 93.21]],
    [[-468, -514.9, 93.31]],
    [[-457, -514.9, 90.29]],
  ]
  for (const [i, lot] of lots.entries()) {
    let previous
    const saved = structuredClone(lot)
    for (const near of [false, true]) {
      const b = new Batch(terrain, {})
      const parts = pacificNext4(b, lot, near)
      assert.deepEqual(lot, saved)
      if (previous) assert.deepEqual(parts, previous)
      previous = parts
      for (const [x, z, y] of roofs[i]) assert.ok(Math.abs(measuredRoof(lot, x, z) - y) < 0.002, [i, x, z].join(','))
      for (const [x, z] of lot.p.filter(([x, z]) => z < -520))
        assert.ok(parts[0].p.some(([u, v]) => u === x && v === z))
      for (const { p, base, top } of parts) {
        assert.ok(base < top)
        for (const [x, z] of p) {
          assert.ok(x >= -579)
          if (z > -509.1) assert.ok(base - terrain.at(x, z) > 2.2)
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

test('Walk Pacific, turn back and return from all thirty-three facade, landing and garage probes', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const w = new Walker(terrain)
  t.after(() => w.world.free())

  const ground = new PlaneGeometry(142, 44, 284, 88).rotateX(-Math.PI / 2).translate(-509, 0, -512)
  const v = ground.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  w.ground(new Mesh(ground))
  const route = { walker: w, colliders: [] }
  for (const lot of lots)
    for (const p of pacificNext4(new Batch(terrain, {}), lot, true, route)) w.wall(p.p, p.base, p.top)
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

  const line = [-579, -571, -560, -550, -540, -530, -520, -510, -500, -490, -480, -470, -460, -450].map((x) => [
    x,
    -507.46,
  ])
  w.spawn(...line[0])
  line.slice(1).forEach(to)
  line.slice(0, -1).reverse().forEach(to)
  const stops = [
    [-571.4, -509.55],
    [-559.29, -510.4],
    [-557.95, -510.36],
    [-553.65, -512],
    [-550.65, -509.6],
    [-545.55, -510.79],
    [-543.635, -511.53, 79.86],
    [-539.35, -511],
    [-530.08, -512.06, 80.62],
    [-525.95, -510.75],
    [-522.825, -510.81],
    [-521.33, -509.69],
    [-517.275, -514, 82.06],
    [-515.985, -514, 82.06],
    [-513.54, -511.55, 80.57],
    [-510.82, -510.11],
    [-508.47, -510.06],
    [-507.015, -510.31],
    [-502.295, -510.6],
    [-499.86, -509.77],
    [-496.38, -509.77],
    [-491.915, -510.32],
    [-488.65, -510.71],
    [-484.36, -510.52],
    [-481.18, -509.96],
    [-478.08, -510.12],
    [-476.04, -510.76],
    [-473.105, -510.09],
    [-471.66, -509.92],
    [-468.49, -509.57],
    [-465.71, -511.03],
    [-462.93, -509.85],
    [-460.09, -509.85],
  ]
  for (const [x, z, y] of stops) {
    w.spawn(x, -507.46)
    to([x, z + 0.53])
    for (let i = 0; i < 66; i++) w.tick(0, -1, 1.7)
    const gap = Math.hypot(x - w.position.x, z - w.position.z)
    assert.ok(gap > 0.305 && gap < 0.38, [x, z, gap].join(','))
    if (y) assert.ok(Math.abs(w.position.y - y - 0.882) < 0.04, [x, z, y, w.position.y].join(','))
    to([x, -507.46])
  }
  assert.equal(route.colliders.length, 8)
  for (const c of route.colliders) w.world.removeCollider(c, false)
})
