import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { after, before, test } from 'node:test'
import { createServer } from 'vite'
import * as R from '@dimforge/rapier3d-compat'

const lot = JSON.parse(readFileSync('public/city/block-2-0.json')).buildings.find((b) => b.id === '0019204')
let server, geometry, ground, powellCream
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
  powellCream = (await server.ssrLoadModule('/src/powellCream.ts')).powellCream
  const { grid } = JSON.parse(readFileSync('public/city/district.json'))
  const h = readFileSync('public/city/heights.bin')
  ground = new geometry.Elevation(grid, new Float32Array(h.buffer, h.byteOffset, h.byteLength / 4))
})
after(() => server.close())

test('The cream Powell frontage replaces the projected wall that repeated the YWCA entrance', async () => {
  const { architecture } = await server.ssrLoadModule('/src/buildings.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const facades = JSON.parse(readFileSync('public/facades/manifest.json')).walls
  const batch = new geometry.Batch(ground, { 'facade-7': {} })
  const walls = [],
    steps = []
  const physics = { wall: (p, base, top) => walls.push({ p, base, top }), box: (...args) => steps.push(args) }
  const original = structuredClone(lot)
  architecture(batch, [lot], physics, facades)
  assert.deepEqual(lot, original)
  assert.ok(!batch.surfaces.has('facade-7'))
  assert.ok(batch.surfaces.has('glass'))
  for (const [x, z, top] of [
    [9.31, -146, 77.78],
    [15, -150, 77.55],
    [19.62, -143.22, 79.87],
    [18, -142.85, 80.54],
  ])
    assert.equal(measuredRoof(lot, x, z), top)
  const blocked = (x, z, y) => walls.some((w) => w.base < y && w.top > y && geometry.contains(w.p, x, z))
  assert.ok(!blocked(9.31, -148, 63.91))
  assert.ok(blocked(9.76, -148, 63.91))
  assert.ok(!blocked(12.9, -143.65, 65.65))
  assert.ok(blocked(13.4, -143.65, 65.65))
  assert.equal(steps.length, 2)
  assert.ok(Math.abs(steps[0][1] + steps[0][4] / 2 - 64.79) < 0.001)
  for (const surface of batch.surfaces.values())
    assert.ok([surface.xyz, surface.uv, surface.rgb].every((a) => a.every(Number.isFinite)))
  for (const { matrices } of batch.instances.values()) assert.ok(matrices.every(Number.isFinite))
})

test('The neighboring YWCA and revised lot outlines are not claimed', () => {
  const b = new geometry.Batch(ground, {})
  const physics = { wall: () => assert.fail(), box: () => assert.fail() }
  for (const change of [
    { id: '0002997' },
    { p: lot.p.slice(1) },
    { p: [...lot.p.slice(0, 2), [9.24, -154.98], lot.p[3]] },
  ])
    assert.equal(powellCream(b, physics, { ...lot, ...change }), false)
  assert.equal(b.surfaces.size + b.instances.size, 0)
})

test('Climb to the upper Powell entrance, return to the sidewalk and approach the service door', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const walker = new Walker(ground)
  t.after(() => walker.world.free())
  for (let j = 0; j < 17; j++) {
    const z = -156 + j
    walker.box(11, ground.at(9.62, z) - 0.5, z, 12, 1, 1)
  }
  assert.ok(powellCream(new geometry.Batch(ground, {}), walker, lot))
  walker.spawn(8.25, -143.65)
  const from = walker.position.y
  for (let i = 0; i < 185; i++) walker.tick(1, 0, 2.8)
  assert.ok(Math.abs(walker.position.x - 12.91) < 0.07)
  assert.ok(walker.position.y - from > 1.34 && walker.position.y - from < 1.67)
  for (let i = 0; i < 129; i++) walker.tick(-1, 0, 2.8)
  assert.ok(walker.position.x < 8.4)
  assert.ok(Math.abs(walker.position.y - from) < 0.08)
  walker.spawn(8.23, -153.95)
  for (let i = 0; i < 85; i++) walker.tick(1, 0, 2.6)
  assert.ok(Math.abs(walker.position.x - 9.29) < 0.05)
})
