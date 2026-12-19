import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const data = JSON.parse(readFileSync('public/world/open-spaces.json'))
const coverage = JSON.parse(readFileSync('public/audit/coverage.js', 'utf8').split(' = ')[1])
const area = (ring) =>
  Math.abs(
    ring.reduce((sum, [x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length]
      return sum + x * v - u * z
    }, 0),
  ) / 2

const covers = (ring, x, z) =>
  ring.reduce((inside, [a, b], i) => {
    const [u, v] = ring[(i + 1) % ring.length]
    const crosses = b > z !== v > z && x < a + ((z - b) * (u - a)) / (v - b)
    return inside !== crosses
  }, false)

test('Salesforce Park loop stays a footpath and leaves planting space between the plazas', () => {
  const { walk, paving, deck } = data.roof
  const loop = walk.find((p) => p.length > 60)
  assert.deepEqual(loop[0], loop.at(-1))
  assert.ok(area(loop) > 10000)
  assert.ok(paving.reduce((a, p) => a + area(p[0]), 0) < area(deck[0][0]) * 0.2)
  assert.ok(data.roof.play.length && data.roof.grass.length && data.roof.pool.length)
  assert.ok(!data.walk.some((p) => JSON.stringify(p) === JSON.stringify(loop)))
})

test('Music Concourse keeps the museum courts, grove and pedestrian approaches clear of garage paving', () => {
  assert.equal(data.museum.length, 5, 'one roof outline with four open courts')
  const { parking } = JSON.parse(readFileSync('public/world/landscapes.json')).features
  assert.ok(parking.length > 0)
  assert.ok(!parking.some((p) => covers(p, -5493.6, 1478)), 'de Young approach')
  assert.ok(!parking.some((p) => covers(p, -5404.3, 1602)), 'Academy approach')

  // Project into the grove's frame, with the bandshell at the negative end of u.
  const c = Math.cos(0.572),
    s = Math.sin(0.572)
  const trees = data.trees.map(([x, z]) => {
    const dx = x + 5445.8,
      dz = z - 1535.4
    return [dx * c - dz * s, dx * s + dz * c]
  })
  assert.ok(trees.filter(([u, v]) => Math.abs(u) < 98 && Math.abs(v) < 36).length > 120)
  assert.ok(!trees.some(([u, v]) => u > -96 && u < -62 && Math.abs(v) < 5), 'bandshell aisle')
})

test('Every rechecked sports site has an oriented playing surface, independent of the surrounding park', () => {
  const fields = new Set(data.fields.map((f) => f.id))
  const rechecked = coverage.rechecks.filter((r) => r.kind === 'Playing field')
  assert.equal(rechecked.length, 95)
  for (const site of rechecked) assert.ok(fields.has(Number(site.id.split('-')[1])), site.id)
  for (const {
    rings,
    frame: [x, z, w, d, a],
    id,
  } of data.fields) {
    assert.ok(w >= d && d > 0 && area(rings[0]) > 3, id)
    for (const [u, v] of rings[0]) {
      const dx = u - x,
        dz = v - z
      assert.ok(Math.abs(dx * Math.cos(a) + dz * Math.sin(a)) < w / 2 + 0.1, id)
      assert.ok(Math.abs(dz * Math.cos(a) - dx * Math.sin(a)) < d / 2 + 0.1, id)
    }
  }
})

test('Shoreline parks retain mapped hardscape alongside estimated vegetation', () => {
  for (const id of ['way-40060675', 'relation-8346137', 'way-82207054']) {
    const row = coverage.rechecks.find((r) => r.id === id)
    assert.ok(row?.coverage >= 45 && row.coverage < 90, id)
  }
  assert.ok(data.omit.includes('0002752'), 'clear path at Tunnel Tops')
  for (const [x, z] of [
    [1020, 9265],
    [1291, 8663],
    [1239, 8715],
    [1332, 8622],
    [1172, 7805],
  ]) {
    assert.ok(
      data.parking.some(([ring]) => covers(ring, x, z)),
      'Missing shoreline lot at ' + [x, z],
    )
  }
  const candlestick = data.trees.filter(([x, z]) => x > 100 && x < 1600 && z > 7600 && z < 9600)
  assert.ok(candlestick.length > 20)
  for (const [ring] of data.parking) {
    assert.ok(area(ring) > 500)
    for (const [x, z] of candlestick) {
      assert.ok(!covers(ring, x, z), 'Trunk in parking area at ' + [x, z])
    }
  }
})

test('Separate Moscone lobby polygons leave Howard clear all the way from Fourth to Third', () => {
  assert.ok(area(data.soma.west) > 16000 && area(data.soma.expansion) > 3000)
  assert.ok(area(data.soma.north) < 1300)
  for (let u = -66; u <= 212; u++) {
    const x = 457 + Math.cos(0.627) * u + Math.sin(0.627) * 10
    const z = 1005 - Math.sin(0.627) * u + Math.cos(0.627) * 10
    assert.ok(!Object.values(data.soma).some((p) => covers(p, x, z)), String(u))
  }
  for (const id of ['0000015', '0000028', '0000802', '0000183', '0004625', '0020270'])
    assert.ok(data.omit.includes(id))
})

test('Street review groups repeated tile records and excludes replaced passages', () => {
  const { roads } = coverage
  assert.ok(roads.streets > 15000 && roads.buildings > 170000)
  const ids = new Set(roads.locations.map((l) => l.id))
  assert.equal(ids.size, roads.locations.length)
  assert.equal(
    roads.locations.reduce((n, row) => n + row.lines.length, 0),
    roads.segments,
  )
  for (const [i, row] of roads.locations.entries()) {
    assert.ok(row.length >= 4 && row.outline.length >= 3)
    assert.ok(!data.omit.includes(row.lot))
    assert.ok(
      !['Financial District/South Beach', 'South of Market', 'Chinatown', 'Tenderloin'].includes(row.name),
      row.id,
    )
    assert.ok(!['Robert C Levy', 'Old Chinatown', 'Lick', 'Emma', 'Ross'].includes(row.label))
    if (i) assert.ok(row.length <= roads.locations[i - 1].length)
  }
})

test('Pier 70 keeps the workshop footprints separate from the streets and the cove', () => {
  const { yard, omit } = data
  for (const id of ['0000113', '0000429', '0001567', '0001311']) assert.ok(omit.includes(id), id)
  assert.ok(Math.abs(area(yard.loft) - 5631) < 5)
  assert.ok(Math.abs(area(yard.slip) - 3883) < 5)
  assert.ok(covers(yard.beach, 1424, 3426))
  assert.ok(covers(yard.loft, 1582, 3991))
  assert.ok(covers(yard.maxwell, 1604, 4216))
  for (const [x, z] of [
    [1580, 4048],
    [1445, 3899],
    [1473, 4250],
    [1620, 4227],
  ]) {
    for (const p of Object.values(yard)) assert.ok(!covers(p, x, z), [x, z].join())
  }
  assert.ok(!coverage.roads.locations.some(({ x, z }) => x > 1320 && x < 1850 && z > 3350 && z < 4350))
})

test('Fort Point has a through entrance into its open court, and the west wall stays solid', () => {
  const { exterior, court, walls } = data.fort
  assert.ok(covers(exterior, -5583, -2969) && covers(court, -5583, -2969))
  assert.ok(!covers(walls, -5583, -2969) && !covers(walls, -5575, -2954))
  assert.ok(covers(walls, -5611, -2959))
  const passage = area(exterior) - area(court) - area(walls)
  assert.ok(passage > 50 && passage < 60)
  assert.ok(!coverage.roads.locations.some(({ lot }) => lot === 'fort-point' || lot === '0000856'))
})
