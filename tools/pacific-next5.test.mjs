import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const lotsInTiles = ['-3_-3', '-2_-3'].flatMap((key) => JSON.parse(readFileSync('public/world/' + key + '.json')).b)
const ids =
  '0014116 0104605 0125680 0114717 0115179 0128196 0121373 0157426 0116874 0122610 0099294 0118118 0121954 0023251'.split(
    ' ',
  )
const lots = ids.map((id) => lotsInTiles.find((l) => l.id === id))
let server, Batch, terrain, pacificNext5, measuredRoof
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

  pacificNext5 = (await server.ssrLoadModule('/src/pacificNext5.ts')).pacificNext5
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())
test('Restrict the fourteen replacements to their matching city rings', () => {
  const b = new Batch(terrain, {})
  for (const lot of lots)
    for (const edits of [{ id: '0055353' }, { p: lot.p.slice(1) }, { p: [[0, 0], ...lot.p.slice(1)] }])
      assert.equal(pacificNext5(b, { ...lot, ...edits }, true), undefined)
  assert.equal(b.instances.size + b.surfaces.size, 0)
})
test('Both distances preserve rear vertices, measured roof heights and room below each bay', () => {
  const roofs = [
    [[-427, -514.9, 93.42]],
    [[-414, -514.9, 88.99]],
    [[-406, -514.9, 89.37]],
    [[-399, -514.9, 88.46]],
    [
      [-392, -514.9, 86.64],
      [-392, -521, 83.6],
    ],
    [[-378, -514.9, 82.53]],
    [[-371, -514.9, 85.01]],
    [[-366, -514.9, 87.32]],
    [[-357, -514.9, 84.72]],
    [[-350, -514.9, 85.6]],
    [[-343, -514.9, 81.95]],
    [[-336, -514.9, 83.01]],
    [[-329, -514.9, 80.46]],
    [[-315, -514.9, 80.75]],
  ]
  for (const [i, lot] of lots.entries()) {
    let previous
    const saved = structuredClone(lot)
    for (const near of [false, true]) {
      const b = new Batch(terrain, {})
      const parts = pacificNext5(b, lot, near)
      assert.deepEqual(lot, saved)
      if (previous) assert.deepEqual(parts, previous)
      previous = parts
      for (const [x, z, y] of roofs[i]) assert.ok(Math.abs(measuredRoof(lot, x, z) - y) < 0.002, [i, x, z].join(','))
      for (const [x, z] of lot.p.filter(([x, z]) => z < -520))
        assert.ok(parts[0].p.some(([u, v]) => u === x && v === z))
      for (const { p, base, top } of parts) {
        assert.ok(base < top)
        for (const [x, z] of p) {
          assert.ok(x >= -433)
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

test('Walk Pacific, turn back and return from all thirty-eight entrances, landings and garages', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const w = new Walker(terrain)
  t.after(() => w.world.free())

  const ground = new PlaneGeometry(142, 44, 284, 88).rotateX(-Math.PI / 2).translate(-367, 0, -512)
  const v = ground.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  w.ground(new Mesh(ground))
  const route = { walker: w, colliders: [] }
  for (const lot of lots)
    for (const p of pacificNext5(new Batch(terrain, {}), lot, true, route)) w.wall(p.p, p.base, p.top)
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

  const line = [-433, -424, -414, -404, -394, -384, -374, -364, -354, -344, -334, -324, -314, -303].map((x) => [
    x,
    -507.58,
  ])
  w.spawn(...line[0])
  line.slice(1).forEach(to)
  line.slice(0, -1).reverse().forEach(to)
  const stops = [
    [-430.315, -510.61],
    [-422.05, -510.39],
    [-418.7725, -511.36, 81.19],
    [-417.8375, -511.36, 81.19],
    [-416.0075, -513.3, 82.13],
    [-414.8025, -513.3, 82.13],
    [-411.67, -509.68],
    [-408.815, -510.95],
    [-405.46, -510.84],
    [-401.67, -510.6],
    [-400.651, -510.6],
    [-399.632, -510.6],
    [-393.255, -510.35],
    [-389.785, -510.7],
    [-381.08, -514.27, 79.14],
    [-377.435, -510.08],
    [-375.67, -510.06],
    [-372.21, -510.85],
    [-368.705, -511.17, 76.09],
    [-366.59, -512.94, 76.73],
    [-362.835, -509.66],
    [-361.36, -509.77],
    [-359.8675, -511.05, 75.32],
    [-358.7825, -511.05, 75.32],
    [-356.35, -509.53],
    [-354.31, -509.39],
    [-352.935, -509.17],
    [-351.5575, -513.28, 75.86],
    [-350.4925, -513.28, 75.86],
    [-348.145, -510.4],
    [-343.03, -509.25],
    [-338.935, -509.17],
    [-336.815, -510.52, 72.79],
    [-331.13, -509.28],
    [-327.79, -509.42],
    [-320.26, -509.14],
    [-315.435, -509.2],
    [-304.42, -510.02],
  ]
  for (const [x, z, y] of stops) {
    w.spawn(x, -507.58)
    to([x, z + 0.53])
    for (let i = 0; i < 66; i++) w.tick(0, -1, 1.7)
    const gap = Math.hypot(x - w.position.x, z - w.position.z)
    assert.ok(gap > 0.305 && gap < 0.38, [x, z, gap].join(','))
    if (y) assert.ok(Math.abs(w.position.y - y - 0.882) < 0.04, [x, z, y, w.position.y].join(','))
    to([x, -507.58])
  }
  assert.equal(route.colliders.length, 16)
  for (const c of route.colliders) w.world.removeCollider(c, false)
})
