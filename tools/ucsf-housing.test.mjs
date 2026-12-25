import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import { createServer } from 'vite'

const lots = [
  ['4_10', '0003398'],
  ['4_11', '0001629'],
  ['5_10', '0001634'],
  ['5_11', '0004350'],
].map(([tile, id]) => JSON.parse(readFileSync('public/world/' + tile + '.json')).b.find((b) => b.id === id))
const s = 0.0819,
  c = Math.sqrt(1 - s * s)
const at = (x, z) => [1192.55 + x * c - z * s, 2714.13 + x * s + z * c]
let server, geometry, model, levels
before(async () => {
  server = await createServer({
    configFile: false,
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
  model = await server.ssrLoadModule('/src/ucsfHousing.ts')
  levels = await server.ssrLoadModule('/src/surveyLevels.ts')
})
after(() => server.close())
const batch = () => new geometry.Batch({ at: () => 4.15 }, {})
const draw = (b, lot, near = true) => model.ucsfHousing(b, lot, near, [])

test('UCSF housing only replaces the four measured campus polygons', () => {
  const b = batch()
  for (const lot of lots) {
    for (const change of [{ id: '0000011' }, { p: lot.p.slice(0, -1) }, { p: [[0, 0], ...lot.p.slice(1)] }])
      assert.equal(draw(b, { ...lot, ...change }), undefined)
  }
  assert.equal(b.surfaces.size + b.instances.size, 0)
})

test('both detail levels retain the roof steps and registration on all four tiles', () => {
  const probes = [
    [
      [3, 27, 27.91],
      [10, 14, 31.65],
      [21, 13, 23.53],
    ],
    [
      [12, 61, 25.73],
      [49, 54, 28.92],
      [85, 42, 20.94],
    ],
    [
      [82, 4, 34.66],
      [72, 11, 39.2],
      [88, 11, 38.52],
      [46, 21, 24.12],
    ],
    [
      [111, 33, 47.46],
      [111, 47, 50.34],
      [120, 42, 51.39],
      [123.17, 31, 52.6],
    ],
  ]
  for (const [i, lot] of lots.entries()) {
    const copy = structuredClone(lot)
    const parts = draw(batch(), lot)
    assert.ok(parts.length)
    assert.deepEqual(draw(batch(), lot, false), parts)
    assert.deepEqual(lot, copy)
    for (const [x, z, h] of probes[i]) assert.equal(levels.measuredRoof(lot, ...at(x, z)), h, lot.id)
  }
})

test('the paired plaza plates, benches, palms and shop colonnade leave clear walking routes', () => {
  const parts = lots.flatMap((lot) => draw(batch(), lot))
  const blocked = (x, z) => parts.some((p) => p.base < 5.95 && p.top > 4.15 && geometry.contains(p.p, ...at(x, z)))
  for (const x of [39.85, 83.45]) {
    assert.ok(blocked(x, 77.3))
    assert.ok(!blocked(x - 0.8, 77.3))
    assert.ok(!blocked(x + 0.8, 77.3))
  }
  for (let x = 0; x <= 125; x += 0.3) for (const z of [73.48, 81.6, 83]) assert.ok(!blocked(x, z))
  for (let z = -2; z < 71; z += 0.25) assert.ok(!blocked(125.08, z))
  assert.ok(blocked(126.72, 34.45))
  assert.ok(blocked(61.7, 85.1))
  assert.ok(blocked(0.86, 64.04))
  assert.ok(!blocked(3.7, 64.04) && !blocked(3.7, 60))
  assert.ok(!blocked(115, 17) && !blocked(33, 9))
})

test('the four models share finite batches and use much simpler geometry at a distance', (t) => {
  const totals = []
  for (const near of [true, false]) {
    const b = batch()
    for (const lot of lots) draw(b, lot, near)
    assert.deepEqual([...b.surfaces.keys()], ['flat'])
    const flat = b.surfaces.get('flat')
    assert.ok(flat.xyz.every(Number.isFinite) && flat.index.every((i) => i >= 0 && i * 3 < flat.xyz.length))
    let instances = 0
    for (const group of b.instances.values()) {
      assert.ok(group.matrices.every(Number.isFinite))
      instances += group.matrices.length / 16
    }
    assert.ok(instances < 750)
    totals.push(flat.index.length / 3)
    t.diagnostic([near ? 'near' : 'medium', totals.at(-1), 'surface triangles', instances, 'instances'].join(' '))
  }
  assert.ok(totals[0] < 22000 && totals[1] < 0.5 * totals[0], totals.join(','))
})
