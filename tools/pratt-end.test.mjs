import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const tile = JSON.parse(readFileSync('public/city/block-2-0.json'))
const lot = tile.buildings.find((l) => l.id === '0003140')
const district = JSON.parse(readFileSync('public/world/0_-1.json'))
const corner = district.b.find((l) => l.id === '0008933')
const garage = district.b.find((l) => l.id === '0075829')
let server, Batch, core, terrain, prattEnd, prattCorner, measuredRoof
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
  const { grid } = JSON.parse(readFileSync('public/city/district.json'))
  const h = readFileSync('public/city/heights.bin')
  core = new geometry.Elevation(grid, new Float32Array(h.buffer, h.byteOffset, h.length / 4))
  const g = JSON.parse(readFileSync('public/world/index.json')).grid
  const raw = readFileSync('public/world/relief.bin')
  const city = new geometry.Elevation(
    g,
    Float32Array.from(new Int16Array(raw.buffer, raw.byteOffset, raw.length / 2), (v) => v / 100),
  )
  terrain = { at: (x, z) => (x <= core.west + core.width ? core.at(x, z) : city.at(x, z)) }
  const model = await server.ssrLoadModule('/src/prattEnd.ts')
  prattEnd = model.prattEnd
  prattCorner = model.prattCorner
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())

test('Revised footprints and adjacent lots stay with the regular model', () => {
  const b = new Batch(terrain, {})
  for (const swap of [(p) => p.slice(1), (p) => [[0, 0], ...p.slice(1)]]) {
    assert.equal(prattEnd(b, {}, { ...lot, p: swap(lot.p) }), false)
    for (const site of [garage, corner]) assert.equal(prattCorner(b, { ...site, p: swap(site.p) }, true), undefined)
  }
  assert.equal(prattEnd(b, {}, { ...lot, id: '0032203' }), false)
  assert.equal(prattCorner(b, { ...corner, id: '0008846' }, true), undefined)
  assert.equal(b.instances.size + b.surfaces.size, 0)
})

function inspect(b, parts) {
  for (const { p, base, top } of parts) {
    assert.ok(top > base)
    let area = 0
    for (const [i, [x, z]] of p.entries()) {
      const [u, v] = p[(i + 1) % p.length]
      assert.ok(Math.hypot(x - u, z - v) > 0.01)
      area += x * v - z * u
    }
    assert.ok(area < -0.01)
  }
  for (const s of b.surfaces.values()) assert.ok([s.xyz, s.uv, s.rgb].every((a) => a.every(Number.isFinite)))
  for (const s of b.instances.values()) assert.ok(s.matrices.every(Number.isFinite))
}

test('Pratt and Sacramento have low ends, a tower and four overhanging bays', () => {
  const b = new Batch(core, {})
  const parts = []
  const saved = structuredClone(lot)
  assert.equal(prattEnd(b, { wall: (p, base, top) => parts.push({ p, base, top }) }, lot), true)
  assert.deepEqual(lot, saved)
  inspect(b, parts)
  assert.ok(b.surfaces.has('glass'))
  for (const [x, z, y] of [
    [96.3, -48.8, lot.base],
    [95, -50, 72.8],
    [95, -58, 83.2],
    [85, -53, 75.3],
    [83, -65, 85.81],
    [87, -82, 87.41],
    [86, -94, 72.8],
    [87.8, -98.2, lot.base],
  ])
    assert.equal(measuredRoof(lot, x, z), y, [x, z].join(','))
  for (const x of [80.36, 84.74, 90.89, 95.13]) {
    assert.equal(measuredRoof(lot, x, -98.36), 72.8)
    const part = parts.find((t) => t.p.some(([u, z]) => Math.abs(x - u) < 1.1 && z < -98.5))
    assert.equal(part.base, x < 87 ? 58.44 : 55.85)
  }
})

test('Both detail levels keep the same Stockton corner, paired projections and rooftop blocks', () => {
  const saved = structuredClone(corner)
  let prior
  for (const near of [false, true]) {
    const b = new Batch(terrain, {})
    const parts = prattCorner(b, corner, near)
    inspect(b, parts)
    assert.deepEqual(corner, saved)
    assert.equal(b.surfaces.has('glass'), near)
    if (prior) assert.deepEqual(parts, prior)
    prior = parts
    for (const [x, z, y] of [
      [129, -30, 73.46],
      [135.83, -21, 73.46],
      [135.83, -28.65, 73.46],
      [135.83, -24.78, corner.base],
      [121.48, -13.54, 73.46],
      [132.62, -13.54, 73.46],
      [127, -17, 75.83],
      [127, -24, 77.08],
      [136.22, -33, corner.base],
      [133.36, -35.29, 73.46],
      [133.36, -35.56, corner.base],
      [127.01, -36.11, 69.96],
    ])
      assert.equal(measuredRoof(corner, x, z), y, [x, z].join(','))
  }
})

test('The stepped garage frontage and upper square bay follow the survey at both detail levels', () => {
  const saved = structuredClone(garage)
  let prior
  for (const near of [false, true]) {
    const b = new Batch(terrain, {})
    const parts = prattCorner(b, garage, near)
    inspect(b, parts)
    assert.deepEqual(garage, saved)
    if (prior) assert.deepEqual(parts, prior)
    prior = parts
    for (const [x, z, y] of [
      [124, -42, 63.2],
      [134.86, -45, 63.22],
      [135.14, -44, 53.54],
      [135.14, -50, 51.68],
      [135.86, -47.38, 53.62],
      [135.86, -44, garage.base],
      [135.86, -49, garage.base],
    ])
      assert.equal(measuredRoof(garage, x, z), y, [x, z].join(','))
  }
})
test('Pratt, the Sacramento gate and both Stockton frontages stay walkable', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const walker = new Walker(terrain)
  t.after(() => walker.world.free())
  const ground = new PlaneGeometry(68, 96, 68, 96).rotateX(-Math.PI / 2).translate(107, 0, -56)
  const v = ground.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  walker.ground(new Mesh(ground))
  prattEnd(new Batch(core, {}), walker, lot)
  for (const site of [corner, garage])
    for (const p of prattCorner(new Batch(terrain, {}), site, true)) walker.wall(p.p, p.base, p.top)
  const routes = [
    [
      [96.31, -38],
      [96.31, -48.52],
    ],
    [
      [76.31, -98.34],
      [93.5, -98.34],
      [93.5, -98.07],
      [93.5, -98.34],
      [99.37, -98.34],
    ],
    [
      [117.19, -11.79],
      [136.93, -11.79],
      [136.93, -36.4],
    ],
    [
      [136.54, -37.63],
      [136.54, -50.61],
    ],
    ...[-43.8, -47.53].map((z) => [
      [136.54, z],
      [135.87, z],
    ]),
    ...[-24.78, -28.52, -31.4, -34.17].map((z) => [
      [136.93, z],
      [135.96, z],
    ]),
  ]
  for (const path of routes)
    for (const pts of [path, [...path].reverse()]) {
      walker.spawn(...pts[0])
      for (const [x, z] of pts.slice(1)) {
        for (let i = 0; i < 1000; i++) {
          const dx = x - walker.position.x,
            dz = z - walker.position.z,
            d = Math.hypot(dx, dz)
          if (d < 0.06) break
          walker.tick(dx / d, dz / d, Math.min(3, d * 5.2))
        }
        assert.ok(
          Math.hypot(x - walker.position.x, z - walker.position.z) < 0.1,
          [x, z, ...walker.position.toArray()].join(','),
        )
      }
    }
})
