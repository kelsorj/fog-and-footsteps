import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const tile = JSON.parse(readFileSync('public/city/block-2-0.json'))
const lot = tile.buildings.find(({ id }) => id === '0004352')
let server, Batch, terrain, universityClub, measuredRoof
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
  universityClub = (await server.ssrLoadModule('/src/universityClub.ts')).universityClub
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())

test('The University Club guard leaves neighboring and changed footprints untouched', () => {
  const b = new Batch(terrain, {})
  for (const change of [{ id: '0005269' }, { p: lot.p.slice(1) }, { p: [[0, 0], ...lot.p.slice(1)] }])
    assert.equal(universityClub(b, {}, { ...lot, ...change }), false)
  assert.equal(b.instances.size + b.surfaces.size, 0)
})

test('The overhanging cornice and roof equipment have independent profiles above the walls', () => {
  const b = new Batch(terrain, {})
  const walls = []
  const saved = structuredClone(lot)
  const physics = { wall: (p, base, top) => walls.push({ p, base, top }), box() {} }
  assert.equal(universityClub(b, physics, lot), true)
  assert.deepEqual(lot, saved)
  for (const [x, z, y] of [
    [8.98, -24.78, 90.28],
    [17, -13.26, 90.28],
    [15, -31, 89.28],
    [18.2, -29.4, 91.39],
    [22.35, -16.44, 92.53],
    [22.58, -39.96, 91.76],
    [7.76, -36, lot.base],
  ])
    assert.equal(measuredRoof(lot, x, z), y, [x, z].join(','))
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

test('Both Powell walks pass six street trees, the club portal and the California corner', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  const { groves } = await server.ssrLoadModule('/src/trees.ts')
  await R.init()
  const walker = new Walker(terrain)
  t.after(() => walker.world.free())
  const pavement = new PlaneGeometry(30, 52, 30, 52).rotateX(-Math.PI / 2).translate(17, 0, -30)
  const v = pavement.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  walker.ground(new Mesh(pavement))
  const b = new Batch(terrain, { leaves: {} })
  universityClub(b, walker, lot)
  const trees = tile.trees.filter(([x, z]) => x > 6 && x < 29 && z > -50 && z < -8)
  assert.equal(trees.filter(([x]) => x < 9).length, 6)
  groves(b, walker, trees)
  const walk = (dx, dz, ticks) => {
    for (let i = 0; i < ticks; i++) walker.tick(dx, dz, 3)
    return walker.position.clone()
  }
  for (const d of [1, -1]) {
    walker.spawn(8.98, d > 0 ? -49.5 : -13)
    const end = walk(0, d, 744)
    assert.ok(d > 0 ? end.z > -13 : end.z < -49.5, end.toArray().join(','))
    assert.ok(Math.abs(end.x - 8.98) < 0.05, end.toArray().join(','))
    walker.spawn(d > 0 ? 8.98 : 28.1, -11.65)
    const side = walk(d, 0, 410)
    assert.ok(d > 0 ? side.x > 28.1 : side.x < 8.98, side.toArray().join(','))
    assert.ok(Math.abs(side.z + 11.65) < 0.25, side.toArray().join(','))
  }
  walker.spawn(8.98, -31.4)
  const entry = walk(1, 0, 60)
  assert.ok(Math.abs(entry.x - 10.64) < 0.05, entry.toArray().join(','))
  assert.ok(walk(-1, 0, 53).x < 9)
  for (const z of [-44, -20]) {
    walker.spawn(8.98, z)
    assert.ok(Math.abs(walk(1, 0, 40).x - 9.17) < 0.05)
  }
})
