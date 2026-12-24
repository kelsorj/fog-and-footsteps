import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const tile = JSON.parse(readFileSync('public/city/block-2-0.json'))
const lots = ['0003722', '0005269', '0038854', '0049833'].map((id) => tile.buildings.find((l) => l.id === id))
const [powell, annex, shop, corner] = lots
const facades = JSON.parse(readFileSync('public/facades/manifest.json')).walls
let server, Batch, terrain, sacRest, measuredRoof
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
  terrain = new geometry.Elevation(grid, new Float32Array(h.buffer, h.byteOffset, h.length / 4))
  sacRest = (await server.ssrLoadModule('/src/sacRest.ts')).sacRest
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())

test('Changed footprints and neighboring lots stay unchanged', () => {
  const b = new Batch(terrain, {})
  for (const lot of lots)
    for (const change of [{ id: '0004352' }, { p: lot.p.slice(1) }, { p: [[0, 0], ...lot.p.slice(1)] }])
      assert.equal(sacRest(b, {}, { ...lot, ...change }), false)
  assert.equal(b.instances.size + b.surfaces.size, 0)
})

test('Measured roofs, upper photos, and clockwise walls survive independent street recesses', () => {
  const b = new Batch(terrain, { 'facade-2': {} })
  const walls = []
  const saved = structuredClone(lots)
  const physics = { wall: (p, base, top) => walls.push({ p, base, top }) }
  for (const lot of lots) assert.equal(sacRest(b, physics, lot, facades), true)
  assert.deepEqual(lots, saved)
  for (const [lot, x, z, y] of [
    [powell, 14, -92, 98.29],
    [powell, 22.56, -88.42, 105.02],
    [powell, 41.12, -88.42, 105.02],
    [annex, 42, -22, 77.04],
    [annex, 39, -46, 74.61],
    [annex, 37, -39, 79.27],
    [shop, 54, -16, 72.12],
    [shop, 60, -20, 68.45],
    [corner, 66, -16, 73.86],
  ])
    assert.equal(measuredRoof(lot, x, z), y, [lot.id, x, z].join(','))
  const photos = b.surfaces.get('facade-2').xyz
  assert.equal(photos.length, 24)
  assert.ok(photos.every((v, i) => i % 3 !== 1 || v >= 73.54))
  for (const { p, base, top } of walls) {
    assert.ok(top > base)
    let area = 0
    for (const [i, [x, z]] of p.entries()) {
      const [u, v] = p[(i + 1) % p.length]
      assert.ok(Math.hypot(x - u, z - v) > 0.001)
      area += x * v - z * u
    }
    assert.ok(area < -0.01)
  }
  assert.ok(b.surfaces.has('glass'))
  assert.ok(b.surfaces.has('brick'))
  for (const s of b.surfaces.values()) assert.ok([s.xyz, s.uv, s.rgb].every((a) => a.every(Number.isFinite)))
  for (const s of b.instances.values()) assert.ok(s.matrices.every(Number.isFinite))
})

test('Powell, Sacramento and California sidewalks and entrance stops', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  const { groves } = await server.ssrLoadModule('/src/trees.ts')
  await R.init()
  const walker = new Walker(terrain)
  t.after(() => walker.world.free())
  const pavement = new PlaneGeometry(76, 100, 76, 100).rotateX(-Math.PI / 2).translate(39, 0, -55)
  const v = pavement.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  walker.ground(new Mesh(pavement))
  const b = new Batch(terrain, { leaves: {} })

  for (const lot of lots) sacRest(b, walker, lot)
  groves(
    b,
    walker,
    tile.trees.filter(([x, z]) => x > 6 && x < 75 && ((z < -77 && z > -105) || (z > -18 && z < -6))),
  )
  const reach = (x, z) => {
    for (let i = 0; i < 1200; i++) {
      const dx = x - walker.position.x,
        dz = z - walker.position.z,
        d = Math.hypot(dx, dz)
      if (d < 0.06) break
      walker.tick(dx / d, dz / d, Math.min(3, d * 5.2))
    }
    assert.ok(Math.hypot(walker.position.x - x, walker.position.z - z) < 0.1, walker.position.toArray().join(','))
  }
  walker.spawn(8.98, -77.4)
  reach(8.98, -98.54)
  reach(54, -98.54)
  walker.spawn(34, -11.45)
  reach(70, -11.45)
  for (const [x, z, dx, dz, stop] of [
    [8.98, -87.35, 1, 0, 10.51],
    [43.2, -98.54, 0, 1, -96.82],
    [18.4, -98.54, 0, 1, -96.82],
    [33, -98.54, 0, 1, -97.88],
    [43, -11.45, 0, -1, -14.71],
    [54.62, -11.45, 0, -1, -14.47],
    [65.22, -11.45, 0, -1, -13.61],
    [66.68, -11.45, 0, -1, -13.61],
  ]) {
    walker.spawn(x, z)
    for (let i = 0; i < 100; i++) walker.tick(dx, dz, 3)
    assert.ok(Math.abs((dx ? walker.position.x : walker.position.z) - stop) < 0.06, walker.position.toArray().join(','))
  }
})
