import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const tile = JSON.parse(readFileSync('public/world/-13_-3.json'))
const ids = ['0038731', '0056062', '0020360', '0073677']
const lots = ids.map((id) => tile.b.find((l) => l.id === id))
let server, Batch, terrain, lyonEast, lyonEastSite, lyonEastHeight, measuredRoof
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
  const model = await server.ssrLoadModule('/src/lyonEast.ts')
  lyonEast = model.lyonEast
  lyonEastSite = model.lyonEastSite
  lyonEastHeight = model.lyonEastHeight
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())

test('Only four surveyed Vallejo rings are eligible', () => {
  const b = new Batch(terrain, {})
  for (const lot of lots) {
    assert.ok(lyonEastSite(lot.id))
    for (const edits of [{ id: '0020877' }, { p: lot.p.slice(1) }, { p: [[0, 0], ...lot.p.slice(1)] }])
      assert.equal(lyonEast(b, { ...lot, ...edits }, true), undefined)
  }
  assert.ok(!lyonEastSite('0009856'))
  assert.equal(b.instances.size + b.surfaces.size, 0)
})
test('Both levels preserve separate roof, parapet, garage terrace and dormer heights', () => {
  const probes = [
    [
      [-3192, -691, 86.18],
      [-3187.15, -695.36, 86.67],
    ],
    [
      [-3174, -691, 87.04],
      [-3170, -696, 78.22],
      [-3177.58, -691.8, 88.65],
    ],
    [
      [-3157, -690, 88.8],
      [-3159, -696, 78.32],
      [-3154.03, -692.28, 90.12],
    ],
    [
      [-3101, -696, 73.76],
      [-3100, -689, 82.72],
      [-3098, -685, 86],
    ],
  ]
  for (const [i, lot] of lots.entries()) {
    const saved = structuredClone(lot)
    let previous
    for (const near of [false, true]) {
      const b = new Batch(terrain, {})
      const parts = lyonEast(b, lot, near)
      assert.deepEqual(saved, lot)
      if (previous) assert.deepEqual(parts, previous)
      previous = parts
      for (const [x, z, y] of probes[i]) assert.equal(measuredRoof(lot, x, z), y, [i, x, z].join(','))
      for (const { p, base, top } of parts) {
        assert.ok(top > base)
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
test('Walk the three entrance stairs and six garage approaches, stop at each door and return to Vallejo', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const w = new Walker(terrain)
  t.after(() => w.world.free())
  const ground = new PlaneGeometry(112, 27, 224, 54).rotateX(-Math.PI / 2).translate(-3146, 0, -693)
  const v = ground.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  w.ground(new Mesh(ground))
  const route = { walker: w, colliders: [] }
  for (const lot of lots) for (const p of lyonEast(new Batch(terrain, {}), lot, true, route)) w.wall(p.p, p.base, p.top)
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
  for (const [x, z] of [
    [-3191.47, -695.06],
    [-3169.21, -697.31],
    [-3172.41, -697.31],
    [-3158.35, -697.25],
    [-3161.73, -697.25],
    [-3101.6, -697.24],
  ]) {
    w.spawn(x, z - 4)
    to([x, z - 0.45])
    for (let i = 0; i < 45; i++) w.tick(0, 1, 1.6)
    assert.ok(z - w.position.z > 0.31 && z - w.position.z < 0.35, w.position.toArray().join(','))
    to([x, z - 4])
  }
  for (const [z, pts] of [
    [
      -694.4,
      [
        [-3187.55, -698.2],
        [-3187.55, -694.84],
      ],
    ],
    [
      -694.54,
      [
        [-3175.06, -698.34],
        [-3175.06, -697.5],
        [-3175.06, -696.44],
        [-3176.78, -696.45],
        [-3178.34, -696.45],
        [-3178.32, -695.6],
        [-3178.1, -694.96],
      ],
    ],
    [
      -690.43,
      [
        [-3097.08, -698.63],
        [-3097.08, -697.36],
        ...Array.from({ length: 7 }, (_, i) => [-3097.08 - 3.6 * ((i + 1) / 7) ** 2, -697.36 + (5.87 * (i + 1)) / 7]),
        [-3100.68, -690.91],
      ],
    ],
  ]) {
    w.spawn(...pts[0])
    pts.slice(1).forEach(to)
    for (let i = 0; i < 75; i++) w.tick(0, 1, 1.5)
    assert.ok(z - w.position.z > 0.31 && z - w.position.z < 0.35, w.position.toArray().join(','))
    pts.slice(0, -1).reverse().forEach(to)
  }
})

test('Direct arrivals respect the two raised approaches and leave the public way clear', () => {
  for (const [x, z, height] of [
    [-3187.55, -694.74, 77.56],
    [-3178.26, -695.04, 77.47 + (0.71 * 0.82) / 0.98],
    [-3100.68, -690.88, 75.78],
    [-3097.98, -694.425, 73.147],
  ])
    assert.ok(Math.abs(lyonEastHeight(x, z) - height) < 0.001)
  for (const [x, z] of [
    [-3175.08, -698.3],
    [-3191.47, -695.32],
    [-3101.61, -697.47],
    [-3095.14, -693.77],
  ])
    assert.equal(lyonEastHeight(x, z), undefined)
})
