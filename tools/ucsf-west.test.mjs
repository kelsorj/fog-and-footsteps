import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import { createServer } from 'vite'

const lots = JSON.parse(readFileSync('public/world/3_11.json')).b
let server, geometry, model, levels
before(async () => {
  server = await createServer({
    configFile: false,
    // The unrelated shadow renderer initializes a browser canvas on import.
    plugins: [
      {
        name: 'skip-street-canvas',
        load(id) {
          if (id.endsWith('/src/streets.ts')) return 'export function shadow(){throw new Error("unexpected shadow")}'
        },
      },
    ],
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  geometry = await server.ssrLoadModule('/src/geometry.ts')
  model = await server.ssrLoadModule('/src/ucsfWest.ts')
  levels = await server.ssrLoadModule('/src/surveyLevels.ts')
})
after(() => server.close())

const batch = () => new geometry.Batch({ at: () => 4.6 }, {})
const blocked = (parts, x, z) =>
  parts.some((part) => part.base < 6.25 && part.top > 4.6 && geometry.contains(part.p, x, z))
const lot = lots.find((b) => b.id === '0000101')
const pt = (u, v) => [1029.47 + 0.99665 * u - 0.0818 * v, 2795.25 + 0.0818 * u + 0.99665 * v]

test('the Rutter profile is confined to the original joined center and garage footprint', () => {
  const original = structuredClone(lot)
  const b = batch()
  assert.equal(model.ucsfWest(b, { ...lot, id: '0000102' }, true), undefined)
  assert.equal(model.ucsfWest(b, { ...lot, p: lot.p.slice(1) }, true), undefined)
  assert.equal(model.ucsfWest(b, { ...lot, p: [[0, 0], ...lot.p.slice(1)] }, true), undefined)
  assert.equal(b.surfaces.size, 0)
  const parts = model.ucsfWest(b, lot, true)
  assert.deepEqual(model.ucsfWest(batch(), lot, false), parts)
  assert.deepEqual(original, lot)
})

test('separate roof heights for tower, gym, pool deck, garage decks and cores', () => {
  model.ucsfWest(batch(), lot, true)
  for (const [u, v, height] of [
    [-15, 13, 48.24],
    [-31, 78, 40.05],
    [-65, 43, 19.91],
    [-102, 25, 27.92],
    [-118, 25, 29.42],
    [-85, 43, 37.18],
    [-135, 46, 33.41],
    [-22, 79, 34.1],
  ]) {
    assert.equal(levels.measuredRoof(lot, ...pt(u, v)), height)
  }
})

test('the quad approach, loading bays and west overhang stay open to pedestrians', () => {
  const parts = model.ucsfWest(batch(), lot, true)
  const clear = (u, v) => assert.ok(!blocked(parts, ...pt(u, v)), 'blocked at ' + [u, v])
  for (let v = 9; v <= 95; v++) clear(-8, v)
  for (let u = -135; u <= -12; u++) clear(u, 6.8)
  for (let u = -80; u <= -10; u++) clear(u, 96)
  for (let u = -16.48; u < -7; u += 0.25) clear(u, 44)
  for (let v = 85.3; v < 96; v += 0.25) for (const u of [-74, -68]) clear(u, v)
  for (let v = 51.5; v < 69; v += 0.25) clear(-77.21, v)
  for (const [u, v] of [
    [-14, 22],
    [-14, 88],
    [-17.26, 44],
    [-71, 88],
    [-76.5, 60],
  ])
    assert.ok(blocked(parts, ...pt(u, v)))
})

test('the medium model is cheaper and uses only existing surface batches', () => {
  const counts = [false, true].map((near) => {
    const b = batch()
    model.ucsfWest(b, lot, near)
    for (const [key, surface] of b.surfaces) {
      assert.ok(['flat', 'matte', 'stucco'].includes(key), key)
      assert.ok(surface.xyz.every(Number.isFinite))
    }
    return Array.from(b.surfaces.values()).reduce((n, s) => n + s.index.length, 0) / 3
  })
  assert.ok(counts[0] < counts[1])
  assert.ok(counts[0] < 800)
  assert.ok(counts[1] < 2100)
})
