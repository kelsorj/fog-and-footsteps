import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'
import { pacificWalls } from '../src/pacificWalls.ts'

const tile = JSON.parse(readFileSync('public/world/-1_-2.json'))
const ids = ['0155722', '0080117', '0130527', '0074128', '0083824', '0033945', '0068847']
const lots = ids.map((id) => pacificWalls(tile.b.find((l) => l.id === id)))
let server, Batch, terrain, pacificRow, measuredRoof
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

  pacificRow = (await server.ssrLoadModule('/src/pacificRow.ts')).pacificRow
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())
test('Restrict the seven replacements to their matching city rings', () => {
  const b = new Batch(terrain, {})
  for (const lot of lots)
    for (const edits of [{ id: '0055353' }, { p: lot.p.slice(1) }, { p: [[0, 0], ...lot.p.slice(1)] }])
      assert.equal(pacificRow(b, { ...lot, ...edits }, true), undefined)
  assert.equal(b.instances.size + b.surfaces.size, 0)
})
test('The red garage and stair house no longer occupy the south Pacific sidewalk', async () => {
  const { contains } = await server.ssrLoadModule('/src/geometry.ts')
  for (const [i, x] of [[1, -204.2], [2, -199.34]]) {
    const lot = lots[i]
    assert.ok(contains(lot.p, x, -495.1))
    const parts = pacificRow(new Batch(terrain, {}), lot, true)
    const head = terrain.at(x, -495.1) + 2.2
    assert.ok(!parts.some((p) => p.base < head && contains(p.p, x, -495.1)))
    assert.ok(parts.some((p) => p.base < head && contains(p.p, x, -490)))
  }
})
test('Both distances preserve rear vertices, measured roof heights and room below each bay', () => {
  const roofs = [
    [[-213, -490, 69.27]],
    [
      [-206, -489, 68.95],
      [-202, -494.53, 68.95],
    ],
    [
      [-198, -488, 70.09],
      [-199, -494.51, 70.09],
    ],
    [
      [-191, -489, 66.47],
      [-190.75, -494.32, 66.47],
    ],
    [
      [-184, -489, 68.21],
      [-182, -484, 70.45],
    ],
    [
      [-161, -490, 66.26],
      [-177, -489, 69.11],
      [-157.46, -489, 66.26],
    ],
    [
      [-164, -485, 63.84],
      [-157.31, -485.8, 63.84],
    ],
  ]
  for (const [i, lot] of lots.entries()) {
    let previous
    const saved = structuredClone(lot)
    for (const near of [false, true]) {
      const b = new Batch(terrain, {})
      const parts = pacificRow(b, lot, near)
      assert.deepEqual(lot, saved)
      if (previous) assert.deepEqual(parts, previous)
      previous = parts
      for (const [x, z, y] of roofs[i]) assert.equal(measuredRoof(lot, x, z), y, [i, x, z].join(','))
      for (const [x, z] of lot.p.filter(([x, z]) => z > -487.76 && x < -158.2))
        assert.ok(parts[0].p.some(([u, v]) => u === x && v === z))
      for (const { p, base, top } of parts) {
        assert.ok(base < top)
        for (const [x, z] of p) {
          assert.ok(x >= -215.19)
          if (z < -493.99 || x > -157.92) assert.ok(base - terrain.at(x, z) > 2.2)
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

test('Walk both sidewalks and return from all fifteen doors, stair landings and garages', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const w = new Walker(terrain)
  t.after(() => w.world.free())

  const ground = new PlaneGeometry(80, 30, 160, 60).rotateX(-Math.PI / 2).translate(-187, 0, -490)
  const v = ground.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  w.ground(new Mesh(ground))
  const route = { walker: w, colliders: [] }
  for (const lot of lots)
    for (const p of pacificRow(new Batch(terrain, {}), lot, true, route)) w.wall(p.p, p.base, p.top)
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
    [-215.78, -482],
    [-215.78, -495.1],
    [-200, -495.1],
    [-196.4, -495.1],
    [-188, -495.1],
    [-175, -495.1],
    [-163, -495.1],
    [-156.42, -495.1],
    [-156.42, -479],
  ]
  w.spawn(...line[0])
  line.slice(1).forEach(to)
  line.slice(0, -1).reverse().forEach(to)
  const stop = ([x, z], dx, dz, d = 1.9) => {
    const along = (distance) => [x - dx * distance, z - dz * distance]
    w.spawn(...along(d))
    to(along(0.53))
    for (let i = 0; i < 66; i++) w.tick(dx, dz, 1.7)
    const gap = Math.hypot(x - w.position.x, z - w.position.z)
    assert.ok(gap > 0.305 && gap < 0.38, [x, z, gap].join(','))
    to(along(d))
  }
  for (const [x, z] of [
    [-209.675, -492.99],
    [-212.895, -493.45],
    [-201.04, -493.98],
    [-204.2, -493.98],
    [-207.48, -493.98],
    [-198.345, -490.51],
    [-187.65, -493.94],
    [-190.57, -493.2],
    [-182.95, -493.29],
    [-186.28, -493.94],
    [-171.82, -493.94],
  ])
    stop([x, z], 0, 1, z + 495.1)
  for (const p of [
    [-159.8, -489.135],
    [-159.06, -482.845],
    [-159.62, -486.365],
  ])
    stop(p, -1, 0, -156.42 - p[0])
  stop([-158.57, -493.31], -Math.SQRT1_2, Math.SQRT1_2)
  assert.equal(route.colliders.length, 6)
  for (const c of route.colliders) w.world.removeCollider(c, false)
})
