import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import { createServer } from 'vite'

const lots = JSON.parse(readFileSync('public/world/4_-2.json')).b
let server, geometry, model, court, levels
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
  model = await server.ssrLoadModule('/src/davisArcade.ts')
  court = await server.ssrLoadModule('/src/davisCourt.ts')
  levels = await server.ssrLoadModule('/src/surveyLevels.ts')
})
after(() => server.close())

const batch = () => new geometry.Batch({ at: () => 3.45 }, {})
const blocked = (parts, x, z) =>
  parts.some((part) => part.base < 5.2 && part.top > 3.45 && geometry.contains(part.p, x, z))
const lot = (id) => lots.find((b) => b.id === id)
test('the Davis entrance is a flush apron, with the original street source preserved', async () => {
  const { StreetDetail } = await import('../src/streetDetail.ts')
  const data = JSON.parse(readFileSync('public/world/street-detail.json'))
  const streets = new StreetDetail(data, {})
  const raw = JSON.parse(readFileSync('public/world/4_-2.json')).r
  const copy = structuredClone(raw)
  const isCourt = ([n, w, p]) => n === 'Davis' && w === 6 && p[0][1] === -315.03
  assert.ok(raw.some(isCourt))
  const { roads } = streets.tile('4_-2', raw)
  assert.deepEqual(raw, copy)
  assert.ok(!roads.some(isCourt))
  assert.ok(roads.some(([n, w, p]) => n === 'Davis' && w > 13 && p[0][1] === -403.4))
  assert.ok(
    streets
      .tile('4_-2', [
        [
          'Davis',
          6,
          [
            [1031, -315.03],
            [1030.41, -403.4],
          ],
        ],
      ])
      .roads.some(isCourt),
  )
})

test('the deck clears the delivery lane and the fountain and planters stay out of the walks', () => {
  const parts = court.davisCourt(batch(), true)
  assert.deepEqual(
    court.davisCourt(batch(), false).map((p) => p.top),
    parts.map((p) => p.top),
  )
  assert.ok(blocked(parts, 1030.26, -322))
  assert.ok(blocked(parts, 1037.83, -388))
  assert.ok(parts.some((p) => p.top === 9.945 && p.base > 9 && geometry.contains(p.p, 1030.35, -371)))
  for (let z = -396; z < -310; z += 0.2) {
    assert.ok(!blocked(parts, 1024.2, z))
    if (z < -335) for (const x of [1027.2, 1030.35, 1033.5]) assert.ok(!blocked(parts, x, z))
  }
})
test('Davis Court has through walks under each side of the arches at both detail levels', () => {
  for (const id of ['0006559', '0147991', '0003630', '0001105']) {
    const site = lot(id)
    const original = structuredClone(site)
    const parts = model.davisArcade(batch(), site, true, [])
    assert.deepEqual(parts, model.davisArcade(batch(), site, false, []))
    assert.deepEqual(site, original)
    assert.equal(model.davisArcade(batch(), { ...site, p: site.p.slice(1) }, true, []), undefined)
    if (id === '0006559' || id === '0147991') {
      const x = id === '0006559' ? 1016.2 : 1044
      for (let z = -395; z < -373; z += 0.25) assert.ok(!blocked(parts, x, z))
      assert.ok(blocked(parts, id === '0006559' ? 1018.78 : 1041.73, -392.64))
    } else {
      const t = model.courtTower(site)
      const b = batch()
      model.courtSkyline(b, t)
      assert.ok(b.surfaces.size > 0)
      assert.equal(Math.max(...parts.map((p) => p.top)), t === 'west' ? 86.1 : 74.4)
      for (let z = -362; z < -310; z += 0.3) assert.ok(!blocked(parts, 1024, z))
    }
  }
})

test('the Davis and Washington junction has one continuous north curb and three fitted crossings', async () => {
  const { StreetDetail } = await import('../src/streetDetail.ts')
  const streets = new StreetDetail(JSON.parse(readFileSync('public/world/street-detail.json')), {})
  const tile = (key) => streets.tile(key, JSON.parse(readFileSync('public/world/' + key + '.json')).r)
  const { roads, details } = tile('4_-2')
  const davis = roads.find(([name]) => name === 'Davis St')
  assert.equal(davis[1], 9.82)
  assert.deepEqual(
    tile('4_-1').roads.find(([name]) => name === 'Davis St'),
    davis,
  )
  const arms = roads.filter(([name, , p]) => name === 'Washington' && p.some(([x]) => x === 1028))
  assert.equal(arms.length, 2)
  const curb = arms.map(([, width, p]) => p.find(([x]) => x === 1028)[1] - width / 2)
  assert.ok(Math.abs(curb[0] - curb[1]) < 0.5)
  const marks = details.marks.filter(([x, z]) => x > 1015 && x < 1040 && z < -288 && z > -312)
  assert.equal(marks.length, 3)
  for (const [x, z, u, v] of marks) assert.ok(Math.hypot(x - u, z - v) > 8.5)
})
