import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import { createServer } from 'vite'

const lots = JSON.parse(readFileSync('public/world/3_-2.json')).b
const tower = lots.find((b) => b.id === '0003629')
const booth = lots.find((b) => b.id === '0156698')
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
  model = await server.ssrLoadModule('/src/vistaNorth.ts')
  levels = await server.ssrLoadModule('/src/surveyLevels.ts')
})
after(() => server.close())

const batch = () => new geometry.Batch({ at: () => 3.45 }, {})
const blocked = (parts, x, z) =>
  parts.some((part) => part.base < 5.2 && part.top > 3.45 && geometry.contains(part.p, x, z))
test('the dedicated models require the surveyed footprint and never change the source points', () => {
  for (const lot of [tower, booth]) {
    const b = batch()
    const before = structuredClone(lot)
    for (const change of [{ id: '0000001' }, { p: lot.p.slice(1) }, { p: lot.p.map(([x, z]) => [x + 1, z]) }])
      assert.equal(model.vistaNorth(b, { ...lot, ...change }, true, []), undefined)
    assert.equal(b.instances.size + b.surfaces.size, 0)
    const parts = model.vistaNorth(b, lot, true, [])
    assert.deepEqual(parts, model.vistaNorth(batch(), lot, false, []))
    assert.deepEqual(before, lot)
  }
})

test('both five-bay walks and the outer sidewalk stay clear below the tower', () => {
  const parts = model.vistaNorth(batch(), tower, true, [])
  for (let i = 0; i <= 5; i++) {
    const x = 936.34 + i * 6.09,
      z = -392.06 + i * 6.09
    assert.ok(blocked(parts, x, -392.16))
    assert.ok(blocked(parts, 936.23, z))
    if (i < 5) {
      assert.ok(!blocked(parts, x + 3, -392.16))
      assert.ok(!blocked(parts, 936.23, z + 3))
    }
  }
  for (let d = 0; d < 28; d += 0.25) {
    assert.ok(!blocked(parts, 937 + d, -394.91))
    assert.ok(!blocked(parts, 937 + d, -389.33))
    assert.ok(!blocked(parts, 939.45, -394.7 + d))
    assert.ok(!blocked(parts, 963.45, -394.7 + d))
  }
  assert.ok(blocked(parts, 951, -383))
  assert.equal(levels.measuredRoof(tower, 951, -383), 86.5)
  assert.equal(levels.measuredRoof(tower, 941, -383), 80.4)
  assert.equal(levels.measuredRoof(tower, 937, -389), 9.96)
})
test('the skyline has one residential tower and no curtain wall in front of the arcade', async () => {
  const { skylinePlan } = await server.ssrLoadModule('/src/skylineSite.ts')
  const plan = skylinePlan({ at: () => 3.45 })
  assert.deepEqual(
    [...plan.values()].filter(model.isVistaNorth).map((b) => b.id),
    [tower.id],
  )
  const b = batch()
  model.vistaSkyline(b)
  const flat = b.surfaces.get('flat')
  assert.ok(flat.index.length < 18000)
  for (let i = 0; i < flat.xyz.length; i += 3) {
    const [x, y, z] = flat.xyz.slice(i, i + 3)
    assert.ok([x, y, z].every(Number.isFinite))
    if (y < 8.42) assert.ok(x >= 942 && z >= -387)
  }
})
test('the booth leaves both sides of the drive open, with three separate planters', () => {
  const parts = model.vistaNorth(batch(), booth, true, [])
  for (const x of [924.7, 926.52, 928.34]) assert.ok(blocked(parts, x, -385.35))
  for (let z = -395; z < -374; z += 0.25) {
    assert.ok(!blocked(parts, 921.79, z))
    assert.ok(!blocked(parts, 932.25, z))
  }
  assert.ok(!blocked(parts, 924, -383.1))
  assert.ok(blocked(parts, 929, -380))
  assert.equal(levels.measuredRoof(booth, 929, -380), 6.31)
})
