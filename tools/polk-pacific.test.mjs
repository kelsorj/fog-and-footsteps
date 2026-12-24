import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import { createServer } from 'vite'

const lots = JSON.parse(readFileSync('public/world/-4_-3.json')).b
const site = lots.find((l) => l.id === '0003838')
const garage = lots.find((l) => l.id === '0008438')
let server, Batch, terrain, contains, polkPacificPlan, polkPacific, measuredRoof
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

  contains = geometry.contains
  ;({ polkPacificPlan, polkPacific } = await server.ssrLoadModule('/src/polkPacific.ts'))
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())
test('Only replace the former store and retain the neighboring body shop at the common seam', () => {
  const changed = structuredClone(site)
  changed.p[4][1] += 0.1
  for (const other of [garage, { ...site, id: garage.id }, changed, { ...site, p: site.p.slice(1) }]) {
    assert.equal(polkPacificPlan(other), other)
    assert.equal(polkPacific(new Batch(terrain, {}), other, true), undefined)
  }
  const snapshot = structuredClone(site)
  const plan = polkPacificPlan(site)
  assert.deepEqual(snapshot, site)
  assert.equal(polkPacificPlan(plan), plan)
  assert.ok(garage.p.some(([x, z]) => x === plan.p[1][0] && z === plan.p[1][1]))
  assert.equal(contains(plan.p, -1012, -515), true)
  assert.equal(contains(plan.p, -975, -521), false)
})
test('A low courtyard, set-back top floor and six suspended bays persist across distance changes', () => {
  const lot = polkPacificPlan(site)
  let previous
  for (const near of [false, true]) {
    const b = new Batch(terrain, {})
    const parts = polkPacific(b, lot, near)
    if (previous) assert.deepEqual(parts, previous)
    previous = parts
    for (const [x, z, expected] of [
      [-984, -539, 57.66],
      [-1009, -542, 72.9],
      [-983, -518, 72.9],
      [-1017, -538, 69.64],
      [-1001, -510, 69.64],
      [-1001, -533, 75.91],
      [-1004, -527, 77.3],
    ])
      assert.equal(measuredRoof(lot, x, z), expected)
    assert.equal(parts.slice(5).length, 6)
    for (const bay of parts.slice(5)) for (const [x, z] of bay.p) assert.ok(bay.base - terrain.at(x, z) > 2.45)
    assert.ok(b.surfaces.size <= 3)
  }
})
test('Both podium faces leave their door recesses and single driveway clear of solid walls', () => {
  const lot = polkPacificPlan(site)
  const [ground] = polkPacific(new Batch(terrain, {}), lot, true)
  for (const [u, d] of [
    [8.55, 0.61],
    [10.55, 0.61],
    [12.86, 1.05],
    [20.41, 1.19],
    [29.92, 1.04],
  ]) {
    assert.ok(!contains(ground.p, -1017.8 + d - 0.04, -548.63 + u))
    assert.ok(contains(ground.p, -1017.8 + d + 0.04, -548.63 + u))
  }
  for (const [u, d] of [
    [19.73, 0.5],
    [27.24, 0.86],
    [31.18, 0.35],
    [34.91, 0.86],
  ]) {
    assert.ok(!contains(ground.p, -1017.8 + u, -509.71 - d + 0.04))
    assert.ok(contains(ground.p, -1017.8 + u, -509.71 - d - 0.04))
  }
})
