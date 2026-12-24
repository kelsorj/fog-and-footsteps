import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const lotsInTiles = ['-3_-2', '-2_-2'].flatMap((key) => JSON.parse(readFileSync('public/world/' + key + '.json')).b)
const ids =
  '0089159 0110023 0010780 0088512 0025571 0039894 0091611 0162321 0123237 0050197 0019361 0011546 0037076'.split(' ')
const lots = ids.map((id) => lotsInTiles.find((l) => l.id === id))
let server, Batch, terrain, pacificNext3, measuredRoof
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

  pacificNext3 = (await server.ssrLoadModule('/src/pacificNext3.ts')).pacificNext3
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())
test('Restrict the thirteen replacements to their matching city rings', () => {
  const b = new Batch(terrain, {})
  for (const lot of lots)
    for (const edits of [{ id: '0055353' }, { p: lot.p.slice(1) }, { p: [[0, 0], ...lot.p.slice(1)] }])
      assert.equal(pacificNext3(b, { ...lot, ...edits }, true), undefined)
  assert.equal(b.instances.size + b.surfaces.size, 0)
})
test('Both distances preserve rear vertices, measured roof heights and room below each bay', () => {
  const roofs = [
    [[-566, -490, 90.32]],
    [
      [-559, -490, 85.17],
      [-559, -483, 88.19],
    ],
    [[-549, -490, 86.63]],
    [
      [-539, -490, 91.78],
      [-537, -495.56, 91.78],
    ],
    [
      [-532, -490, 91.87],
      [-532, -472, 89.06],
    ],
    [
      [-525, -490, 88.5],
      [-525, -472, 82.72],
    ],
    [[-518, -490, 90.72]],
    [[-511, -490, 83.56]],
    [
      [-502, -490, 92.77],
      [-502, -492.4, 89.66],
    ],
    [[-497, -490, 93.16]],
    [[-489, -490, 93.76]],
    [
      [-479, -490, 93.28],
      [-475, -490, 94.28],
      [-474, -485, 95.85],
    ],
    [[-459, -490, 93.07]],
  ]
  for (const [i, lot] of lots.entries()) {
    let previous
    const saved = structuredClone(lot)
    for (const near of [false, true]) {
      const b = new Batch(terrain, {})
      const parts = pacificNext3(b, lot, near)
      assert.deepEqual(lot, saved)
      if (previous) assert.deepEqual(parts, previous)
      previous = parts
      for (const [x, z, y] of roofs[i]) assert.ok(Math.abs(measuredRoof(lot, x, z) - y) < 0.002, [i, x, z].join(','))
      for (const [x, z] of lot.p.filter(([x, z]) => z > -492))
        assert.ok(parts[0].p.some(([u, v]) => u === x && v === z))
      for (const { p, base, top } of parts) {
        assert.ok(base < top)
        for (const [x, z] of p) {
          assert.ok(x >= -569.96)
          if (z < -495.09) assert.ok(base - terrain.at(x, z) > 2.2)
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

test('Sidewalk stays under the upper bays and the garage passage ends at its gate', () => {
  for (const near of [false, true]) {
    const parts = lots.flatMap((l) => pacificNext3(new Batch(terrain, {}), l, near))
    for (const p of parts.filter((p) => p.base < 81)) {
      assert.ok(p.p.every(([x, z]) => z >= -495.05))
    }
    const gate = parts.find((p) => p.p.some(([x, z]) => Math.abs(x + 507.29) < 0.001 && Math.abs(z + 495.02) < 0.001))
    assert.ok(gate && gate.top === 82.62)
  }
})
test('Walk Pacific, turn back and return from all thirty-six doors, stair landings and garages', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const w = new Walker(terrain)
  t.after(() => w.world.free())

  const ground = new PlaneGeometry(142, 44, 284, 88).rotateX(-Math.PI / 2).translate(-509, 0, -489)
  const v = ground.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  w.ground(new Mesh(ground))
  const route = { walker: w, colliders: [] }
  for (const lot of lots)
    for (const p of pacificNext3(new Batch(terrain, {}), lot, true, route)) w.wall(p.p, p.base, p.top)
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

  const line = [-569, -557, -545, -533, -521, -509, -497, -485, -473.2, -461, -449].map((x) => [x, -495.48])
  w.spawn(...line[0])
  line.slice(1).forEach(to)
  line.slice(0, -1).reverse().forEach(to)
  const stops = [
    [-565.47, -494.83],
    [-563.745, -490.03, 80.59],
    [-559.43, -493.48],
    [-553.11, -492.86],
    [-550.28, -495.04],
    [-545.86, -494.23],
    [-540.66, -494.74],
    [-538.265, -490.43, 81.44],
    [-537.285, -490.43, 81.44],
    [-536.305, -490.43, 81.44],
    [-532.99, -494.79],
    [-529.68, -494.79],
    [-527.75, -493.78],
    [-525.07, -493.78],
    [-522.39, -493.78],
    [-520.8175, -492.27, 80.97],
    [-519.6125, -492.27, 80.97],
    [-518.18, -494.01],
    [-515.11, -494.74],
    [-511.86, -494.81],
    [-508.27, -495.02],
    [-506.23, -491.8, 82.26],
    [-505.09, -491.8, 82.26],
    [-502.79, -493.68],
    [-501.08, -493.68],
    [-499.61, -491.54],
    [-497.72, -491.54],
    [-492.975, -494.2],
    [-488.61, -492.61, 81.54],
    [-485.43, -494.82],
    [-480.5, -494.86],
    [-476.25, -493.79],
    [-474.65, -493.79],
    [-470.87, -494.86],
    [-465.32, -494.96],
    [-453.99, -494.96],
  ]
  for (const [x, z, y] of stops) {
    w.spawn(x, -495.48)
    to([x, z - 0.53])
    for (let i = 0; i < 66; i++) w.tick(0, 1, 1.7)
    const gap = Math.hypot(x - w.position.x, z - w.position.z)
    assert.ok(gap > 0.305 && gap < 0.38, [x, z, gap].join(','))
    if (y) assert.ok(Math.abs(w.position.y - y - 0.882) < 0.04, [x, z, y, w.position.y].join(','))
    to([x, -495.48])
  }
  assert.equal(route.colliders.length, 10)
  for (const c of route.colliders) w.world.removeCollider(c, false)
})
