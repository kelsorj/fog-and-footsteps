import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { StreetDetail } from '../src/streetDetail.ts'
const json = (path) => JSON.parse(readFileSync('public/' + path + '.json'))
const data = json('world/street-detail')
const atlas = json('transit/map')
const map = new StreetDetail(data, atlas)
const tile = (key) => map.tile(key, json('world/' + key).r)

test('Waterfront carriageways stay separate through Chestnut and Lombard on both maps', () => {
  assert.equal(atlas.streets.length, atlas.names.length)
  const lines = atlas.streets.filter((_, i) => atlas.names[i] === 'The Embarcadero')
  assert.ok(lines.length > 90)
  for (const [key, x, z] of [
    ['2_-6', 728, -1361],
    ['3_-5', 836, -1219],
  ]) {
    for (const paths of [
      lines,
      tile(key)
        .roads.filter((r) => r[0] === 'The Embarcadero')
        .map((r) => r[2]),
    ]) {
      assert.ok(paths.length > 1)
      assert.ok(!paths.flat().some(([a, b]) => Math.hypot(x - a, z - b) < 2))
    }
  }
  const m = tile('3_-5').details.marks
  assert.ok(m.some(([x, z]) => Math.hypot(x - 796.8, z + 1242.2) < 2))
  assert.ok(m.some(([x, z]) => Math.hypot(x - 818.7, z + 1259.4) < 2))
})

test('Mapped crossings persist at tile seams and contain no zero-length spans', () => {
  assert.ok(data.marks.length > 10000)
  for (const mark of data.marks) {
    const [x, z, u, v] = mark
    assert.ok(Math.hypot(u - x, v - z) > 2)
    for (const [a, b] of [
      [x, z],
      [u, v],
    ]) {
      const key = Math.floor(a / 250) + '_' + Math.floor(b / 250)
      assert.ok(map.tile(key, []).details.marks.includes(mark))
    }
  }
})

test('Christmas Tree Point connects the two arcs of the one-way loop to the boulevard', () => {
  const roads = tile('-16_14').roads
  assert.ok(!roads.some(([name]) => name === 'Christmas Tree Point'))
  const loop = roads.filter(([name]) => name === 'Christmas Tree Point Rd').map((r) => r[2])
  assert.equal(loop.length, 3)
  const ends = loop.flatMap((p) => [p[0].join(), p.at(-1).join()])
  assert.deepEqual([...new Set(ends)].map((e) => ends.filter((o) => o === e).length).sort(), [1, 2, 3])
  assert.ok(data.summit.north.length > 30 && data.summit.wall.length > 30)
})

test('All city tiles were screened, all neighborhood samples and leads have local game renders', () => {
  const read = (key) =>
    JSON.parse(
      readFileSync('public/audit/' + key + '.js', 'utf8')
        .split(' = ')
        .slice(1)
        .join(' = '),
    )
  const sites = read('sites'),
    { tiles, leads } = read('coverage')
  assert.deepEqual(Object.keys(tiles).sort(), json('world/index').tiles.sort())
  const names = new Set(atlas.labels.map(([name]) => name))
  assert.equal(names.size, 41)
  for (const n of names) {
    for (const kind of ['landmark', 'open', 'junction'])
      assert.equal(sites.filter((s) => /^\d+-/.test(s.id) && s.name === n && s.kind === kind).length, 1)
  }
  const ids = new Set()
  for (const { id } of [...sites, ...leads]) {
    assert.ok(!ids.has(id) && existsSync('public/audit/views/' + id + '.jpg'), id)
    ids.add(id)
  }
})

test('Treasure Island streets replace old routing lines without drawing the tunnel on the hill', () => {
  const islands = json('world/islands')
  const roads = islands.roads
  assert.ok(roads.some(([name]) => name === 'Seven Seas Avenue'))
  assert.ok(roads.some(([name]) => name === 'Avenue of the Palms'))
  const lines = new Set(roads.map((r) => JSON.stringify(r)))
  for (const key of json('world/index').tiles) {
    const [u, v] = key.split('_').map(Number)
    if (u < 13 || v >= -3) continue
    for (const road of tile(key).roads) {
      assert.ok(lines.has(JSON.stringify(road)), key + ' ' + road[0])
    }
  }
  const { west, north, south, eastApproach, tower } = islands.span
  const gap = ([x, z], [u, v]) => Math.hypot(x - u, z - v)
  assert.equal(west.length, 8)
  assert.ok(gap(west.at(-1), north[0]) > 150 && gap(west.at(-1), north[0]) < 190)
  assert.ok(gap(north[0], south[0]) < 5)
  for (const [i, path] of [north, south].entries()) {
    assert.deepEqual(path.at(-1), eastApproach[i][0])
    assert.ok(path.at(-1)[0] > 7500)
    assert.ok(path.some((p) => gap(p, tower) < 230))
    for (let k = 1; k < path.length; k++) assert.ok(gap(path[k - 1], path[k]) > 0.01)
  }
})

test('The western span stays stacked through Rincon and separates by 3rd Street', () => {
  const [anchor] = json('world/islands').span.west
  const roads = new Map(data.approach.map(({ name, points }) => [name, points]))
  const upper = roads.get('I-80 Westbound'),
    lower = roads.get('I-80 Eastbound')
  assert.deepEqual(upper[0].slice(0, 4), [...anchor, 45, 10.8])
  assert.deepEqual(lower.at(-1).slice(0, 4), [...anchor, 36, 10.8])
  const closest = (points, x) => points.reduce((a, b) => (Math.abs(a[0] - x) < Math.abs(b[0] - x) ? a : b))
  const a = closest(upper, 1440),
    b = closest(lower, 1440)
  assert.ok(a[2] - b[2] > 8 && Math.abs(a[1] - b[1]) < 10)
  assert.ok(closest(lower, 750)[1] - closest(upper, 750)[1] > 30)

  assert.equal(roads.get('Fremont St fork').at(-1)[4], 2)
  assert.equal(roads.get('Folsom St fork').at(-1)[4], 1)

  // Endpoints are in driving order. Sharing a 2D node on the wrong level
  // would make the corresponding turn physically impossible.
  for (const [road, exits, entrances] of [
    [upper, ['Harrison St exit', 'Fremont St exit', '5th St exit'], ['4th St entrance']],
    [
      lower,
      ['4th St exit'],
      [
        '1st St entrance',
        'Essex St entrance',
        'Sterling St entrance',
        '5th St entrance',
        'Transbay bus ramp',
      ],
    ],
    [roads.get('Fremont St exit'), ['Fremont St fork', 'Folsom St fork', 'Transbay from I-80'], []],
  ]) {
    for (const name of [...exits, ...entrances]) {
      const [x, z, y, , , barriers] = roads.get(name).at(exits.includes(name) ? 0 : -1)
      const joint = road.find(([u, v]) => u === x && v === z)
      assert.equal(joint?.[2], y, name)
      assert.equal(barriers, 0, name + ' must open into the parent road')
    }
  }
})

test('Elevated freeway routes appear on the inset and leave the actual surface streets clear', () => {
  for (const key of ['4_4', '5_3', '2_6']) {
    assert.ok(json('world/' + key).r.some(([name]) => name.startsWith('I-80 ')))
    assert.ok(!tile(key).roads.some(([name]) => name.startsWith('I-80 ')))
  }
  for (const key of ['-1_7', '-1_10', '-4_24', '-19_28', '-2_34']) {
    const original = json('world/' + key).r
    const freeway = ([name]) => /^(I-80 |I-280 |Hwy 101 )/.test(name)
    assert.ok(original.some(freeway), key)
    assert.ok(!tile(key).roads.some(freeway), key)
  }
  for (const { name, points } of data.approach) {
    const i = atlas.names.lastIndexOf(name)
    assert.deepEqual(
      atlas.streets[i],
      points.map(([x, z]) => [x, z]),
      name,
    )
  }
})

test('Island features have stable footprints, retained review images and no duplicate distant proxies', () => {
  const islands = json('world/islands')
  assert.equal(islands.ground.baseball.length, 3)
  assert.equal(islands.ground.soccer.length, 4)
  assert.equal(islands.lots.find((b) => b.name === 'Isle House').levels, 22)
  assert.ok(islands.lots.every((b) => b.top > b.base && b.p.length >= 3))
  assert.ok(islands.piers.some(([id]) => id === 1036802529))
  const skyline = readFileSync('public/world/skyline.bin')
  const data = new Uint16Array(skyline.buffer, skyline.byteOffset, skyline.byteLength / 2)
  const omitted = new Set(islands.omit)
  let offset = data[1] + 2
  json('world/index').tiles.forEach((key, i) => {
    if (+key.split('_')[0] >= 12) {
      json('world/' + key).b.forEach(({ id }, j) => {
        if (omitted.delete(id)) assert.equal(data[offset + 7 * j + 4], 0, id)
      })
    }
    offset += 7 * data[i + 2]
  })
  assert.equal(omitted.size, 0)
  const rows = JSON.parse(readFileSync('public/audit/sites.js', 'utf8').split(' = ')[1])
  for (const r of rows.filter(
    (r) =>
      r.name === 'Treasure Island' ||
      [
        'west-span',
        'rincon',
        'double-deck',
        'harrison-loop',
        'first-essex',
        'fremont-exit',
        'third-decks',
        'fourth-fifth',
      ].includes(r.id),
  )) {
    assert.ok(existsSync('public/audit/previous/' + r.id + '.jpg'), r.id)
  }
})
test('SoMa ramps meet the correct directional roadway and fork without a gap', () => {
  const roads = new Map(data.approach.map(({ name, points }) => [name, points]))
  const meet = (ramp, end, parent) => {
    const [x, z, y] = roads.get(ramp).at(end)
    const joint = roads.get(parent).find(([u, v]) => u === x && v === z)
    assert.equal(joint?.[2], y, ramp + ' / ' + parent)
  }
  for (const [parent, exits, entries] of [
    ['I-80 Westbound', ['8th and 9th St exit', 'I-80 West to US 101 North'], ['Harrison St to I-80 West']],
    ['I-80 Eastbound', ['7th and Bryant exit'], ['Bryant St to I-80 East', 'US 101 South to I-80 East']],
    [
      'US 101 Southbound',
      ['US 101 South to I-80 East', 'Candlestick exit'],
      ['10th St entrance', 'I-80 Westbound', 'Central Freeway Southbound'],
    ],
    [
      'US 101 Northbound',
      ['I-80 Eastbound', '9th St exit from US 101', 'Central Freeway Northbound'],
      ['I-80 West to US 101 North'],
    ],
    ['8th and 9th St exit', ['8th St fork', '9th St fork'], []],
    ['7th and Bryant exit', ['7th St fork', 'Bryant St fork'], []],
    ['I-280 Northbound', ['6th St exit'], ['John Daly Blvd entrance']],
    ['I-280 Southbound', ['John Daly Blvd exit'], ['6th St entrance']],
  ]) {
    for (const name of exits) meet(name, 0, parent)
    for (const name of entries) meet(name, -1, parent)
  }
  // Follow the common collector at the two interchanges, including
  // movements where more than one branch shares the same pavement.
  for (const [a, b, c] of [
    ['US 101 Southbound', 'US 101 South to I-280 South', 'I-280 South connector'],
    ['I-280 Southbound', 'I-280 South to US 101 South', 'US 101 South connector'],
    ['I-280 Northbound', 'I-280 North to US 101 South', 'US 101 South connector'],
    ['US 101 Northbound', 'US 101 North to I-280 split', 'US 101 North to I-280 South'],
    ['US 101 Northbound', 'US 101 North to I-280 split', 'US 101 North to I-280 North'],
  ]) {
    meet(b, 0, a)
    meet(c, 0, b)
  }
  assert.ok(roads.get('I-280 Southbound').at(-1)[0] < -6600)
  assert.ok(roads.get('I-280 Northbound')[0][0] < -6600)
  assert.ok(roads.get('US 101 Southbound').at(-1)[1] > 9330)
  assert.ok(roads.get('US 101 Northbound')[0][1] > 9330)
})

test('Shared pavement has one elevation and an open edge at every freeway junction', () => {
  const nodes = new Map()
  for (const { name, points } of data.approach) {
    for (const [x, z, y, w, lanes, mask] of points) {
      assert.ok(w > 0 && lanes >= 1 && Number.isFinite(y), name)
      // The two decks at the bridge anchor have the same plan coordinate.
      if (x > 400 && z < 1900) continue
      const key = x + ',' + z
      if (!nodes.has(key)) nodes.set(key, [])
      nodes.get(key).push({ name, y, mask })
    }
  }
  let joins = 0
  for (const [key, entries] of nodes) {
    if (entries.length === 1) continue
    const label = key + ' ' + entries.map((o) => o.name).join(', ')
    assert.ok(
      entries.every((o) => o.y === entries[0].y),
      label,
    )
    assert.ok(
      entries.some((o) => o.mask === 0),
      label,
    )
    joins++
  }
  assert.ok(joins >= 100)
})

test('Mission Creek, the Chase Center site and Bayfront Park stay clear of retired routing lines', () => {
  const check = (name, p) => {
    assert.notEqual(name, 'Mission Creek')
    if (name === 'Unnamed 191' || name === 'Bridgeview' || name === 'Bridgeview Way')
      assert.ok(!p.every(([x, z]) => x > 1325 && x < 1575 && z > 2825 && z < 3035))
    if (name.startsWith('Terry A Francois')) assert.ok(!p.some(([x, z]) => x > 1620 && z > 2900 && z < 3010))
  }
  for (const key of ['5_7', '4_8', '5_11', '6_11', '6_12']) {
    for (const [name, , p] of tile(key).roads) check(name, p)
  }
  atlas.streets.forEach((p, i) => check(atlas.names[i], p))
  assert.ok(atlas.names.includes('Bridgeview Way'))
  assert.ok(atlas.names.includes('Bridgeview Dr'))
  // Both names lose their suffix in the world tiles. Preserve the Bayview street.
  assert.ok(tile('0_26').roads.some(([name]) => name === 'Bridgeview'))
  assert.ok(atlas.names.includes('Terry A Francois Blvd'))
})

test('Waterfront additions have one footprint per part and retire both solid roofs', () => {
  const data = json('world/waterfront')
  assert.ok(['0000003', '0000058'].every((id) => data.omit.includes(id)))
  assert.equal(new Set(data.lots.map((b) => b.id)).size, data.lots.length)
  assert.equal(data.lots.filter((b) => b.style === 'arena').length, 1)
  for (const b of data.lots) {
    assert.ok(b.height > 0 && b.p.length >= 3)
    assert.ok(b.p.every(([x, z]) => Number.isFinite(x + z)))
  }
  for (const id of ['1204801755', '1311373439', '1311373437', '1204801750']) {
    assert.ok(data.lots.some((l) => l.id === 'osm-' + id))
  }
})
