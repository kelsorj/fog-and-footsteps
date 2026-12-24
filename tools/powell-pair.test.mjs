import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { after, before, test } from 'node:test'
import { createServer } from 'vite'
import * as R from '@dimforge/rapier3d-compat'

const buildings = JSON.parse(readFileSync('public/city/block-2-0.json')).buildings
const lots = ['0080371', '0131489'].map((id) => buildings.find((b) => b.id === id))
let server, geometry, ground, powellPair
before(async () => {
  server = await createServer({
    configFile: false,
    plugins: [
      {
        name: 'headless-materials',
        load(id) {
          if (id.endsWith('/src/materials.ts'))
            return "export { cell } from './geometry'; export const sign = () => [0, 0, .25, .0625]"
        },
      },
    ],
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  geometry = await server.ssrLoadModule('/src/geometry.ts')
  powellPair = (await server.ssrLoadModule('/src/powellPair.ts')).powellPair
  const { grid } = JSON.parse(readFileSync('public/city/district.json'))
  const h = readFileSync('public/city/heights.bin')
  ground = new geometry.Elevation(grid, new Float32Array(h.buffer, h.byteOffset, h.byteLength / 4))
})
after(() => server.close())

test('Powell pair replaces the projected stair and keeps the two measured roof profiles and light well apart', async () => {
  const { architecture } = await server.ssrLoadModule('/src/buildings.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const facades = JSON.parse(readFileSync('public/facades/manifest.json')).walls
  const b = new geometry.Batch(ground, { 'facade-7': {} })
  const walls = []
  const original = structuredClone(lots)
  architecture(b, lots, { wall: (p, base, top) => walls.push({ p, base, top }) }, facades)
  assert.deepEqual(lots, original)
  assert.ok(!b.surfaces.has('facade-7'))
  assert.ok(b.surfaces.has('glass'))
  const blocked = (x, z, y) => walls.some((w) => w.base < y && w.top > y && geometry.contains(w.p, x, z))
  for (const [lot, x, z, top] of [
    [0, 9.23, -139, 76.74],
    [0, 15, -139, 75.21],
    [0, 19, -136.8, 75.91],
    [1, 9.25, -132, 82.56],
    [1, 12.5, -130, 81.4],
    [1, 22, -132, 83.88],
    [1, 18, -132, 85.31],
    [1, 17, -133.6, 86],
  ])
    assert.equal(measuredRoof(lots[lot], x, z), top)
  for (const z of [-137.53, -135.85, -130.94, -129.22]) {
    assert.ok(!blocked(9.43, z, 65.5))
    assert.ok(blocked(9.73, z, 65.5))
  }
  assert.ok(!blocked(17, -128.8, 71))
  assert.ok(blocked(17, -130, 71))
  for (const s of b.surfaces.values()) assert.ok([s.xyz, s.uv, s.rgb].every((a) => a.every(Number.isFinite)))
  for (const { matrices } of b.instances.values()) assert.ok(matrices.every(Number.isFinite))
})

test('Exclude the cream stair next door and stale rings', () => {
  const b = new geometry.Batch(ground, {})
  const physics = { wall: () => assert.fail() }
  for (const lot of lots)
    for (const change of [{ id: '0019204' }, { p: lot.p.slice(1) }, { p: [[8.91, -133], ...lot.p.slice(1)] }]) {
      assert.equal(powellPair(b, physics, { ...lot, ...change }), false)
    }
  assert.equal(b.surfaces.size + b.instances.size, 0)
})

test('Closed gates have independent setbacks and an unobstructed path underneath the fire escape', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const walker = new Walker(ground)
  t.after(() => walker.world.free())
  for (let z = -143; z <= -127; z++) walker.box(11, ground.at(9.6, z) - 0.5, z, 12, 1, 1)
  for (const lot of lots) assert.ok(powellPair(new geometry.Batch(ground, {}), walker, lot))
  for (const [z, x] of [
    [-140.06, 9.47],
    [-137.53, 9.27],
    [-135.85, 9.27],
    [-132.87, 9.68],
    [-130.94, 9.27],
    [-129.22, 9.27],
  ]) {
    walker.spawn(8.3, z)
    for (let i = 0; i < 86; i++) walker.tick(1, 0, 2.7)
    assert.ok(Math.abs(walker.position.x - x) < 0.05, 'stopped at ' + walker.position.x + ' beside ' + z)
  }
  walker.spawn(8.91, -141.41)
  for (let i = 0; i < 290; i++) walker.tick(0, 1, 2.8)
  assert.ok(walker.position.z > -128.8)
})
