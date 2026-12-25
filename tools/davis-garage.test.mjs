import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import { createServer } from 'vite'

const lots = JSON.parse(readFileSync('public/world/3_-2.json')).b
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
  model = await server.ssrLoadModule('/src/davisGarage.ts')
  levels = await server.ssrLoadModule('/src/surveyLevels.ts')
})
after(() => server.close())

const batch = () => new geometry.Batch({ at: () => 3.5 }, {})
const blocked = (parts, x, z) =>
  parts.some((part) => part.base < 5.25 && part.top > 3.5 && geometry.contains(part.p, x, z))
const lot = lots.find((b) => b.id === '0000237')

test('One Maritime Plaza only replaces the original six-corner garage', () => {
  const original = structuredClone(lot)
  const b = batch()
  assert.equal(model.davisGarage(b, { ...lot, id: '0000747' }, true), undefined)
  assert.equal(model.davisGarage(b, { ...lot, p: lot.p.slice(1) }, true), undefined)
  assert.equal(model.davisGarage(b, { ...lot, p: [[0, 0], ...lot.p.slice(1)] }, true), undefined)
  assert.equal(b.surfaces.size, 0)
  const parts = model.davisGarage(b, lot, true)
  assert.deepEqual(model.davisGarage(batch(), lot, false), parts)
  assert.deepEqual(original, lot)
  assert.equal(levels.measuredRoof(lot, 1019.4, -291.3), lot.base)
  assert.equal(levels.measuredRoof(lot, 1019.1, -289), 10.45)
  assert.equal(levels.measuredRoof(lot, 1001, -253), 15.96)
})

test('the west crosswalk at Washington stays clear across its width and both approaches', () => {
  const parts = model.davisGarage(batch(), lot, true)
  assert.ok(geometry.contains(lot.p, 1019.4, -291.3))
  assert.ok(blocked(parts, 1019.21, -289.95))
  for (let z = -310.3; z <= -291.25; z += 0.1)
    for (const x of [1018.7, 1019.4, 1020.05]) {
      for (const [dx, dz] of [
        [0, 0],
        [0.34, 0],
        [-0.34, 0],
        [0, 0.34],
        [0, -0.34],
      ])
        assert.ok(!blocked(parts, x + dx, z + dz))
    }
  for (let z = -292; z < -218; z += 0.25) assert.ok(!blocked(parts, 1020.4, z))
})

test('driveways retain their recessed entrances, supporting piers and shutter', () => {
  const parts = model.davisGarage(batch(), lot, true)
  for (const [z, d] of [
    [-290.48, 1],
    [-218.45, -1],
  ]) {
    assert.ok(!blocked(parts, 963.4, z + d * 3.65))
    assert.ok(blocked(parts, 965.8, z + d * 2))
    assert.ok(blocked(parts, 963.4, z + d * 4.28))
  }
  assert.ok(blocked(parts, 968, -289.95))
  assert.ok(!blocked(parts, 968, -221))
})

test('garage and garden share stock materials and reduce detail at distance', () => {
  const counts = [false, true].map((near) => {
    const b = batch()
    model.davisGarage(b, lot, near)
    for (const [key, surface] of b.surfaces) {
      assert.ok(['flat', 'stucco'].includes(key), key)
      assert.ok(surface.xyz.every(Number.isFinite))
    }
    const triangles = Array.from(b.surfaces.values()).reduce((n, s) => n + s.index.length, 0) / 3
    const instances = Array.from(b.instances.values()).reduce((n, s) => n + s.matrices.length / 16, 0)
    return [triangles, instances]
  })
  assert.ok(counts[0][0] < 500 && counts[0][1] < 160)
  assert.ok(counts[1][0] < 3500 && counts[1][1] < 650)
})
