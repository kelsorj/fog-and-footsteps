import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const lotsInTiles = ['-3_-3', '-2_-3'].flatMap((key) => JSON.parse(readFileSync('public/world/' + key + '.json')).b)
const ids =
  '0046949 0102321 0126078 0021504 0078304 0160721 0110803 0045240 0063515 0097166 0108844 0127679 0025544 0130489 0097676 0023656 0071748'.split(
    ' ',
  )
const lots = ids.map((id) => lotsInTiles.find((l) => l.id === id))
let server, Batch, terrain, pacificNext6, measuredRoof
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

  pacificNext6 = (await server.ssrLoadModule('/src/pacificNext6.ts')).pacificNext6
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())
test('Restrict the seventeen replacements to their matching city rings', () => {
  const b = new Batch(terrain, {})
  for (const lot of lots)
    for (const edits of [{ id: '0055353' }, { p: lot.p.slice(1) }, { p: [[0, 0], ...lot.p.slice(1)] }])
      assert.equal(pacificNext6(b, { ...lot, ...edits }, true), undefined)
  assert.equal(b.instances.size + b.surfaces.size, 0)
})
test('Both distances preserve rear vertices, measured roof heights and room below each bay', () => {
  const roofs = [
    [[-721.94, -514.9, 79.71]],
    [[-715.34, -514.9, 78.16]],
    [[-709.43, -514.9, 77.72]],
    [[-700.79, -514.9, 81.58]],
    [[-691.37, -514.9, 79.14]],
    [[-685.11, -514.9, 76.64]],
    [[-679.41, -514.9, 76.53]],
    [[-672.12, -514.9, 80.89]],
    [[-663.49, -514.9, 83.28]],
    [[-655.88, -514.9, 81.93]],
    [
      [-649.54, -514.9, 85.35],
      [-649.5, -526, 87.44],
    ],
    [[-643.12, -514.9, 84.33]],
    [[-634.37, -514.9, 87.79]],
    [
      [-626.01, -514.9, 88.8],
      [-627, -522, 85.62],
      [-627, -527, 82.33],
    ],
    [[-619.45, -514.9, 85.48]],
    [[-610.21, -514.9, 86.84]],
    [[-601.0, -514.9, 89.46]],
  ]
  for (const [i, lot] of lots.entries()) {
    let previous
    const saved = structuredClone(lot)
    for (const near of [false, true]) {
      const b = new Batch(terrain, {})
      const parts = pacificNext6(b, lot, near)
      assert.deepEqual(lot, saved)
      if (previous) assert.deepEqual(parts, previous)
      previous = parts
      for (const [x, z, y] of roofs[i]) assert.ok(Math.abs(measuredRoof(lot, x, z) - y) < 0.002, [i, x, z].join(','))
      for (const [x, z] of lot.p.filter(([x, z]) => z < -520))
        assert.ok(parts[0].p.some(([u, v]) => u === x && v === z))
      for (const { p, base, top } of parts) {
        assert.ok(base < top)
        for (const [x, z] of p) {
          assert.ok(x >= -726.5)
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

test('Walk Pacific, turn back and return from all thirty-two entrances, landings and garages', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const w = new Walker(terrain)
  t.after(() => w.world.free())

  const ground = new PlaneGeometry(142, 44, 284, 88).rotateX(-Math.PI / 2).translate(-661, 0, -512)
  const v = ground.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  w.ground(new Mesh(ground))
  const route = { walker: w, colliders: [] }
  for (const lot of lots)
    for (const p of pacificNext6(new Batch(terrain, {}), lot, true, route)) w.wall(p.p, p.base, p.top)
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
    [-725, -507.72],
    [-723.27, -505.97],
    [-717.31, -505.97],
    ...[-716, -708, -701, -694, -685, -678, -670, -661, -650, -643, -635, -625, -616, -607, -598].map((x) => [
      x,
      -507.72,
    ]),
  ]
  w.spawn(...line[0])
  line.slice(1).forEach(to)
  line.slice(0, -1).reverse().forEach(to)
  // Pass between the shelter back and grocery in both directions.
  const back = [
    [-723.29, -508.76],
    [-720, -508.76],
    [-717.45, -508.76],
  ]
  w.spawn(...back[0])
  back.slice(1).forEach(to)
  back.slice(0, -1).reverse().forEach(to)
  const stops = [
    [-724.435, -510.82],
    [-719.38, -510.3],
    [-717.735, -510.22],
    [-713.28, -510.36],
    [-708.54, -510.57],
    [-707.255, -511.61, 70.32],
    [-702.685, -510.72],
    [-700.675, -515.64, 72.81],
    [-698.675, -510.23],
    [-691.875, -509.88],
    [-688.43, -510.38],
    [-683.425, -510.67],
    [-680.895, -509.94],
    [-675.645, -511.67, 72.98],
    [-672.27, -510.24],
    [-671.13, -510.24],
    [-662.675, -509.75],
    [-660.57, -510.07],
    [-653.385, -509.76],
    [-650.01, -509.92],
    [-647.2, -510.13],
    [-641.24, -511.04],
    [-634.92, -511.69, 76.28],
    [-633.82, -511.69, 76.28],
    [-628.11, -510.41],
    [-623.905, -510.22],
    [-622.385, -509.9],
    [-617.095, -510.07],
    [-612.79, -515.99],
    [-607.13, -515.99],
    [-602.95, -512.72, 78.94],
    [-598.555, -510.26],
  ]
  for (const [x, z, y] of stops) {
    const path = x > -722 && x < -718 ? -508.76 : -507.72
    w.spawn(x, path)
    to([x, z + 0.53])
    for (let i = 0; i < 66; i++) w.tick(0, -1, 1.7)
    const gap = Math.hypot(x - w.position.x, z - w.position.z)
    assert.ok(gap > 0.305 && gap < 0.38, [x, z, gap].join(','))
    if (y) assert.ok(Math.abs(w.position.y - y - 0.882) < 0.04, [x, z, y, w.position.y].join(','))
    to([x, path])
  }
  assert.equal(route.colliders.length, 16)
  for (const c of route.colliders) w.world.removeCollider(c, false)
})
