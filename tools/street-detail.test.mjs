import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { StreetDetail } from '../src/streetDetail.ts'
import { curbMesh, sidewalkStreet } from '../src/curbs.ts'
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
  // Nevada, Beach, Jefferson and Toni Stone each add a crossing at runtime.
  // The stray longitudinal stripe on the ballpark sidewalk is removed.
  assert.equal(map.marks.length, data.marks.length + 3)
  assert.ok(map.marks.some(m => m.join() === "-157.5,-1874.6,-141.8,-1874.7,0"))
  assert.ok(map.marks.some(m => m.join() === '-653,-1764.83,-653,-1750.64,0'))
  assert.ok(map.marks.some(m => m.join() === '-652.81,-1750.5,-624.56,-1750.5,0'))
  assert.ok(!map.marks.some((m) => m.join() === '1514.5,1616,1525.2,1607.1,0'))
  assert.ok(map.marks.some((m) => m.join() === '-1071.69,5525.42,-1057.25,5527.98,1'))
  assert.ok(map.marks.length > 10000)
  for (const mark of map.marks) {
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
    { tiles, leads, rechecks } = read('coverage')
  assert.deepEqual(Object.keys(tiles).sort(), json('world/index').tiles.sort())
  const names = new Set(atlas.labels.map(([name]) => name))
  assert.equal(names.size, 41)
  for (const n of names) {
    for (const kind of ['landmark', 'open', 'junction'])
      assert.equal(sites.filter((s) => /^\d+-/.test(s.id) && s.name === n && s.kind === kind).length, 1)
  }
  for (const row of [...leads, ...rechecks]) {
    assert.ok(row.initial <= row.coverage && row.coverage <= 100, row.id)
    assert.ok(existsSync('public/audit/previous/' + row.id + '.jpg'), row.id)
  }
  const ids = new Set()
  for (const { id } of [...sites, ...leads, ...rechecks]) {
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

test('Treasure Island ground returns remove stale blocks while preserving mapped buildings', () => {
  const { candidates, sampled } = JSON.parse(readFileSync('docs/island-ground.json'))
  const { entries } = JSON.parse(readFileSync('docs/aerial-checks.json'))
  const removed = entries.filter((e) => e.recheck?.revision === 'island-ground')
  const islands = json('world/islands')
  const omitted = new Set(islands.omit)
  assert.equal(sampled, 529)
  assert.equal(removed.length, 85)
  assert.equal(omitted.size, 109)
  assert.equal(islands.lots.length, 9)
  assert.deepEqual(Object.keys(candidates).filter((id) => !omitted.has(id)), ['0168730'])
  const clearance = json('world/railways').clearance
  for (const { id, recheck } of removed) {
    const { returns, ground, span, p05, p90, p99 } = candidates[id]
    assert.ok(returns >= 250 && ground >= 0.7 && span >= 0.88, id)
    assert.ok(p90 - p05 <= 1.601 && p90 <= 1.7 && p99 < 1.75, id)
    assert.notEqual(recheck.previous, recheck.model, id)
    assert.ok(omitted.has(id) && !data.groundPlans[id] && !clearance[id], id)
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

test('Paint clears shared curb ramps citywide without moving or turning any mapped route', () => {
  const bands = new Map()
  const cells = new Set()
  for (const mark of map.marks) {
    const [x, z, u, v, style] = mark
    const length = Math.hypot(u - x, v - z)
    const dx = (u - x) / length,
      dz = (v - z) / length
    const cell = map.tile(Math.floor(x / 250) + '_' + Math.floor(z / 250), []).details
    cells.add(cell)
    const paint = cell.paint[cell.marks.indexOf(mark)]
    const [a, b, c, d, kind] = paint
    assert.equal(kind, style)
    for (const [p, q] of [
      [a, b],
      [c, d],
    ]) {
      assert.ok(Math.abs((p - x) * dz - (q - z) * dx) < 1e-6)
      const along = (p - x) * dx + (q - z) * dz
      assert.ok(along >= -1e-6 && along <= length + 1e-6)
    }
    const span = (c - a) * dx + (d - b) * dz
    assert.ok(span >= 2 - 1e-6)
    bands.set(paint, {
      x: (a + c) / 2,
      z: (b + d) / 2,
      axes: [
        [dx, dz],
        [-dz, dx],
      ],
      half: span / 2,
    })
  }
  // Independently check the four separating axes of each pair of paint rectangles.
  const radius = (r, x, z) =>
    r.half * Math.abs(r.axes[0][0] * x + r.axes[0][1] * z) +
    1.5 * Math.abs(r.axes[1][0] * x + r.axes[1][1] * z)
  for (const { paint } of cells) {
    for (let i = 0; i < paint.length; i++)
      for (let j = 0; j < i; j++) {
        const a = bands.get(paint[i]),
          b = bands.get(paint[j])
        if (Math.hypot(a.x - b.x, a.z - b.z) > a.half + b.half + 3) continue
        assert.ok(
          [...a.axes, ...b.axes].some(
            ([x, z]) => Math.abs((a.x - b.x) * x + (a.z - b.z) * z) >= radius(a, x, z) + radius(b, x, z),
          ),
          'Overlapping paint at ' + paint[i] + ' and ' + paint[j],
        )
      }
  }
})

test('The two Presidio tunnels leave pedestrian ground clear on the street, inset and overview maps', () => {
  const [west, north, width, , step] = json('world/index').grid
  const ground = readFileSync('public/world/land.bin')
  const atlas101 = atlas.streets.filter((_, i) => atlas.names[i].startsWith('Hwy 101 '))
  const assertGap = (lines, x) => {
    for (const p of lines) {
      for (let i = 1; i < p.length; i++) {
        const [a, z] = p[i - 1]
        const [b, v] = p[i]
        if (Math.max(z, v) < -1950 || Math.min(z, v) > -1650) continue
        assert.ok((x - a) * (x - b) > 0, 'Surface line across tunnel at ' + x)
      }
    }
  }
  for (const [x, z] of [
    [-3890, -1840],
    [-3890, -1855],
    [-4510, -1800],
    [-4510, -1815],
  ]) {
    assertGap(atlas101, x)
    const key = Math.floor(x / 250) + '_' + Math.floor(z / 250)
    assertGap(
      tile(key)
        .roads.filter(([n]) => n.startsWith('Hwy 101 '))
        .map((r) => r[2]),
      x,
    )
    const pixel = ground[Math.round((x - west) / step) + width * Math.round((z - north) / step)]
    assert.ok(pixel !== 3 && pixel !== 4, 'Road in overview at ' + [x, z])
  }
  const visible = atlas101.filter((p) => p.some(([x, z]) => x < -4200 && x > -4300 && z < -1700))
  assert.equal(visible.length, 2, 'both directions are visible between the tunnels')
  const halleck = tile('-15_-8').roads.find(([n]) => n === 'Halleck St')
  assert.ok(
    halleck?.[2].some(([x, z]) => Math.hypot(x + 3705, z + 1958) < 2),
    'Halleck reaches Mason',
  )
})

test('Broadway stops at both bores while the smaller streets continue across Russian Hill', () => {
  assert.ok(!atlas.names.includes('Robert C Levy Tunl'))
  const roads = tile('-2_-3').roads
  assert.ok(!roads.some(([name]) => name === 'Robert C Levy'))
  const upper = roads.filter(([name]) => name === 'Broadway')
  assert.ok(upper.length > 0)
  assert.ok(upper.every(([, w, p]) => w < 7 && p.every(([, z]) => z < -604)))
  const mouths = data.roads.filter(([name, , , lanes]) => name === 'Broadway' && lanes === 2)
  for (const x of [-679, -93]) {
    const endpoints = mouths.flatMap(([, , p]) => [p[0], p.at(-1)]).filter(([u]) => Math.abs(u - x) < 1)
    assert.equal(endpoints.length, 2)
    assert.ok(Math.abs(endpoints[0][1] - endpoints[1][1]) > 8)
  }
  assert.ok(!mouths.some(([, , p]) => p.some(([x]) => x > -678 && x < -94)))
})

test('Downtown alleys use the same narrow centerlines on the ground and inset', () => {
  for (const [key, old, name] of [
    ['0_-2', 'Ross', 'Ross Aly'],
    ['1_0', 'Mark', 'Mark Ln'],
    ['0_0', 'Emma', 'Emma St'],
    ['0_-2', 'Old Chinatown', 'Old Chinatown Ln'],
  ]) {
    const roads = tile(key).roads
    assert.ok(!roads.some(([n]) => n === old))
    const alleys = roads.filter(([n]) => n === name)
    assert.ok(alleys.length > 0)
    assert.ok(alleys.every(([, w, p]) => w <= 3.5 && atlas.streets.includes(p)))
  }
  assert.ok(!atlas.names.includes('Lick Pl'))
})

test('The five Sloat alleys have clear curb openings and only four reach Crestlake', () => {
  const alleys = data.roads.filter(([name]) => name === 'Service alley')
  assert.equal(alleys.length, 5)
  const keyAt = ([x, z]) => Math.floor(x / 250) + '_' + Math.floor(z / 250)
  function within(point, path, radius) {
    const [x, z] = point
    return path.slice(1).some(([u, v], j) => {
      const [a, b] = path[j]
      const dx = u - a
      const dz = v - b
      const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)))
      return Math.hypot(x - a - t * dx, z - b - t * dz) < radius
    })
  }
  function joins(point, name) {
    return tile(keyAt(point)).roads.some(
      ([street, width, path]) => street === name && within(point, path, width / 2),
    )
  }
  let through = 0
  for (const [name, width, path, lanes] of alleys) {
    assert.ok(width < 4 && width >= 2.5 && lanes === 1)
    assert.equal(atlas.names[atlas.streets.indexOf(path)], name)
    const [north, south] = [path[0], path.at(-1)].sort((a, b) => a[1] - b[1])
    for (const key of new Set(path.map(keyAt))) {
      const [x, z] = key.split('_').map((n) => Number(n) * 250)
      const { roads, details } = tile(key)
      assert.ok(roads.some((r) => r[2] === path))
      const { positions } = curbMesh(x, z, roads, details, () => {}, () => 0)
      for (let i = 0; i < positions.length; i += 3) {
        if (positions[i + 1] <= 0) continue
        assert.ok(!within([positions[i], positions[i + 2]], path, width / 2), key)
      }
    }
    assert.ok(joins(south, 'Sloat'))
    if (joins(north, 'Crestlake')) through++
    else assert.ok(north[1] > 5260, 'short dead end')
  }
  assert.equal(through, 4)
})

test('Superseded streets disappear from the inset and ground tiles together', () => {
  const raw = json('transit/map')
  const key = (p) => [...p[0], ...p.at(-1)].map(Math.round).join()
  const old = new Set(data.retired.map((p) => p.join()))
  const updated = { streets: raw.streets, names: raw.names }
  const revisions = new StreetDetail(data, updated)
  const current = new Set(updated.streets)
  const found = new Set()
  raw.streets.forEach((p, i) => {
    const id = data.insetAliases[key(p)] ?? key(p)
    if (!old.has(id)) return
    found.add(id)
    assert.ok(!current.has(p), id)
    const [x, z, u, v] = id.split(',').map(Number)
    const entry = [
      raw.names[i],
      6,
      [
        [x, z],
        [u, v],
      ],
    ]
    assert.ok(
      !revisions.tile(Math.floor(x / 250) + '_' + Math.floor(z / 250), [entry]).roads.includes(entry),
      id,
    )
  })
  assert.equal(old.size, 1009)
  assert.deepEqual(found, old)
})

test('Walkways stay separate from roads and both directions pass through Stonestown', () => {
  assert.ok(data.paths.some((r) => r[3] === 'steps'))
  assert.ok(data.paths.some((r) => r[3] === 'cycleway' && r[0] === 'Fulton St'))
  for (const row of data.paths) {
    const [[x, z]] = row[2]
    const { roads, details } = tile(Math.floor(x / 250) + '_' + Math.floor(z / 250))
    assert.ok(details.paths.includes(row))
    assert.ok(atlas.streets.includes(row[2]))
    assert.ok(!roads.some((r) => r[2] === row[2]))
  }
  const winston = tile('-29_24').roads.filter(
    ([name, , p]) => name === 'Winston Dr' && p.some(([x]) => x < -7100) && p.some(([x]) => x > -7040),
  )
  assert.equal(winston.length, 2)
  assert.deepEqual(winston.map(([, , p]) => Math.sign(p.at(-1)[0] - p[0][0])).sort(), [-1, 1])
})

test('Pier 70 has a continuous 22nd Street and only mapped finished roads reach the inset', () => {
  const across = data.roads.filter(([name, , p]) => name === '22nd St' && p.some(([x]) => x >= 1305))
  assert.equal(across.length, 5)
  const junctions = new Map()
  for (const [, , p] of across) {
    assert.ok(atlas.streets.includes(p))
    for (const end of [p[0], p.at(-1)]) junctions.set(end.join(), (junctions.get(end.join()) ?? 0) + 1)
  }
  assert.deepEqual([...junctions.values()].sort(), [1, 1, 2, 2, 2, 2])
  assert.ok(tile('6_16').roads.some(([name, , p]) => name === '22nd St' && p[0][0] === 1543.5))
  assert.ok(!tile('6_16').roads.some(([name, , p]) => name.startsWith('Humboldt') && p[0][0] > 1500))
  assert.ok(!atlas.streets.some((p, i) => atlas.names[i] === 'Humboldt St' && p[0][0] > 1500))
  const { works } = json('world/open-spaces')
  assert.equal(works.length, 6)
  const lines = new Set(atlas.streets.map((p) => JSON.stringify(p)))
  for (const p of works) assert.ok(!lines.has(JSON.stringify(p)))
})

test('US 101 ends on land at the Golden Gate abutment and leaves Marine Drive at ground level', () => {
  const { fort, omit, headlands } = json('world/open-spaces')
  assert.ok(omit.includes('0000856') && fort.court.length > 10)
  assert.equal(headlands[4].length % headlands[3], 0)
  const approaches = data.roads.filter(([name, , p]) => name.startsWith('Hwy 101 ') && p[0][1] < -2500)
  assert.equal(approaches.length, 4)
  const toll = data.roads.filter(([name]) => name === 'Golden Gate Toll Plaza')
  assert.equal(toll.length, 8)
  assert.equal(data.toll.booths.length, 8)
  assert.equal(data.toll.islands.length, 8)
  const south = approaches.find(([name]) => name === 'Hwy 101 Southbound')[2]
  for (const [, width, p, lanes] of toll) {
    assert.equal(lanes, 1)
    assert.ok(width > 3 && width < 4)
    assert.deepEqual(p[0], south.at(-1))
    assert.deepEqual(p.at(-1), toll[0][2].at(-1))
    assert.ok(p.every(([, z]) => z >= -2696))
  }
  for (const [, , p, lanes] of approaches) {
    assert.equal(lanes, 3)
    assert.ok(p.every(([, z]) => z >= -2696))
  }
  const { roads } = tile('-23_-12')
  assert.equal(roads.filter(([name]) => name === 'Marine Dr').length, 4)
  assert.ok(!roads.some(([n]) => n.startsWith('Hwy 101 ')))
  const [west, north, width, , step] = json('world/index').grid
  const ground = readFileSync('public/world/land.bin')
  for (const [x, z] of [
    [-5610, -2960],
    [-5615, -2850],
  ]) {
    const v = ground[Math.round((x - west) / step) + width * Math.round((z - north) / step)]
    assert.ok(v !== 3 && v !== 4, 'US 101 across fort in overview')
  }
})

test('The wharf uses the three remaining sheds, working pier and harbor basins', () => {
  const { harbor, omit } = json('world/open-spaces')
  assert.deepEqual(Object.keys(harbor.sheds).sort(), ['restaurant', 'shedA', 'shedB', 'shedD'])
  for (const id of ['0000164', '0000166', '0000201', '0003032', '0000150']) assert.ok(omit.includes(id))
  assert.equal(harbor.water.length, 3)
  assert.ok(harbor.docks.length >= 40)
  const [[x, z], [u, v]] = harbor.sub
  assert.ok(Math.abs(Math.hypot(x - u, z - v) - 94) < 2)
  for (const name of ['Pier 45', 'Al Scoma Way', 'West Access Rd']) {
    const rows = data.roads.filter((r) => r[0] === name)
    assert.ok(rows.length)
    for (const row of rows) {
      const [[x, z]] = row[2]
      assert.ok(tile(Math.floor(x / 250) + '_' + Math.floor(z / 250)).roads.some((r) => r[2] === row[2]))
      assert.ok(atlas.streets.includes(row[2]))
    }
  }
})

test('Stairs and passages remain walks and the Locust passage has two separate wings', () => {
  for (const name of ['Reno Pl', 'Vista Ln', 'Houston St'])
    assert.ok(data.paths.some((r) => r[0] === name && r[3] === 'steps'))
  for (const name of ['Pinar Ln', 'Goldberg Ln', 'Locust St', 'Redfield Aly'])
    assert.ok(data.paths.some((r) => r[0] === name && r[3] === 'footway'))
  const wings = data.groundPlans['0006129']
  assert.equal(wings.length, 2)
  const bounds = wings.map((p) => p.map(([x]) => x)).sort((a, b) => Math.min(...a) - Math.min(...b))
  assert.ok(Math.max(...bounds[0]) < -3800 && Math.min(...bounds[1]) > -3798)
})

test('Sunnydale keeps replacement blocks and the access road separate from the retired rows', () => {
  const { sunnydale, omit } = json('world/open-spaces')
  for (const key of ['hub', 'amani', 'nia', 'malosi', 'cielo', 'luca'])
    assert.ok(sunnydale[key].length >= 4, key)
  for (const id of ['0006210', '0012672', '0002304', '0169300']) assert.ok(omit.includes(id))
  const bypass = data.roads.find((r) => r[0] === 'West Access Rd')[2]
  assert.ok(bypass.length >= 6 && Math.abs(bypass.at(-1)[1] - 8580) < 1)
})

test('Girard carries local traffic under two distinct Presidio Parkway decks', () => {
  const decks = data.parkway
  assert.equal(decks.length, 4)
  assert.equal(new Set(decks.map((d) => d.name)).size, 4)
  const roads = tile('-14_-8').roads
  assert.ok(roads.some(([name]) => name === 'Girard Rd'))
  for (const { name, points, supports } of decks) {
    const i = atlas.names.lastIndexOf(name)
    assert.deepEqual(
      atlas.streets[i],
      points.map(([x, z]) => [x, z]),
      name,
    )
    assert.ok(points.every((p) => p.every(Number.isFinite)))
    for (const [index] of supports) assert.ok(index > 0 && index < points.length - 1)
    // All four structures have physical approaches at both ends.
    for (const [x, z] of [points[0], points.at(-1)]) {
      assert.ok(
        data.roads.some(([, , p]) => p.some(([u, v]) => Math.hypot(u - x, v - z) < 0.18)),
        name + ' detached at ' + [x, z],
      )
    }
  }
  for (const [name, x, z] of [
    ['Southbound', -3499, -1819.5],
    ['Northbound', -3483, -1829.5],
  ]) {
    const { points } = decks.find((r) => r.name === 'Presidio Parkway ' + name)
    assert.ok(points.some(([u, v, h]) => Math.hypot(x - u, z - v) < 2.5 && h > 9.8))
    assert.ok(
      !roads.some(
        ([, , p]) =>
          p.some(([u, v]) => Math.hypot(u - x, v - z) < 2.5) &&
          p.some(([u, v]) => Math.hypot(u - x, v - z) > 160),
      ),
    )
  }
  assert.ok(!tile('-23_-11').roads.some(([name]) => name === 'Toll Plaza Tunnel'))
  assert.equal(atlas.names.filter((name) => name === 'Toll Plaza Tunnel').length, 1)
})

test('Street review includes updated ground plans and excludes superseded survey roofs', () => {
  const { omit, housing, low } = json('world/open-spaces')
  const previous = [
    '0006698',
    '0001323',
    '0005331',
    '0092140',
    '0010347',
    '0055992',
    '0010427',
    '0010569',
    '0163985',
    '0164922',
    '0158481',
  ]
  for (const key of previous) assert.ok(omit.includes(key), key)
  assert.ok(!omit.includes('0162033'), 'Pier 96 gatehouse remains')
  assert.equal(low['0164922'], 0.1)
  assert.equal(low['0163985'], undefined, 'large first-return peak needs individual review')
  assert.ok(Object.values(low).every((h) => h > 0 && h <= 2))
  assert.deepEqual(Object.keys(housing).sort(), ['eve0', 'eve1', 'north0', 'south0'])
  assert.ok(Object.values(housing).every((p) => p.length >= 4))
  // Inset, planting and visible road geometry must agree at the private gate.
  const access = data.roads.find(([name]) => name === 'Amador')
  assert.equal(access[1], 5.6)
  assert.ok(access[2].some(([x, z]) => Math.hypot(x - 2355, z - 6155.4) < 0.2))
  assert.ok(atlas.streets.includes(access[2]))
})

test('Pacheco leaves a sidewalk outside the garages and the Mandalay steps end above the intersection', () => {
  const { roads, details } = tile('-25_14')
  const [, width, leg] = roads.find(([n, , p]) => n === 'Pacheco' && p[0][0] === -6160.87)
  const path = details.paths.find(([n]) => n === 'Mandalay Ln')[2]
  const dist = ([x, z]) => Math.min(...leg.slice(1).map(([u, v], i) => {
    const [a, b] = leg[i], dx = u - a, dz = v - b
    const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)))
    return Math.hypot(x - a - dx * t, z - b - dz * t)
  })) - width / 2
  assert.ok(dist(path.at(-1)) > 1.5)
  const houses = json('world/-25_14').b.filter(({id}) => ['0110316', '0108698', '0106704'].includes(id))
  assert.equal(houses.length, 3)
  for (const house of houses) assert.ok(house.p.every((p) => dist(p) > 1.6))
  assert.deepEqual(atlas.streets[atlas.names.indexOf('Mandalay Ln')], path)
  assert.ok(atlas.streets.some((p) => p.some(([x, z]) => x === leg[1][0] && z === leg[1][1])))
})

test('Golden Gate approaches replace the flat highway, with connected forks and clear tunnel tops', () => {
  const [south, north, exit, bridge, marina, loop] = data.golden
  const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
  for (const { name, points, supports } of data.golden) {
    const inset = atlas.streets[atlas.names.lastIndexOf(name)]
    assert.deepEqual(
      inset,
      points.map(([x, z]) => [x, z]),
      name,
    )
    if (!name.startsWith('Hwy 101 ')) assert.ok(supports.length, name)
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i]
      assert.ok(distance(a, b) > 0 && distance(a, b) < 6, name + ' gap at ' + i)
      assert.ok(Math.abs(b[2] - a[2]) < 0.09 * distance(a, b), name + ' grade at ' + i)
    }
  }
  for (const [parent, child, index] of [
    [south, exit, 0],
    [north, bridge, -1],
    [north, loop, 0],
    [exit, loop, -1],
    [bridge, marina, 0],
    [south, marina, -1],
  ]) {
    const fork = child.points.at(index)
    const joint = parent.points.find((v) => distance(v, fork) < 0.05)
    assert.ok(joint && Math.abs(fork[2] - joint[2]) < 0.15, child.name)
    assert.equal(fork[5], 0, 'open merge on ' + child.name)
    // A single common node can hide a step along the rest of the merge.
    const ramp = index === 0 ? child.points : [...child.points].reverse()
    let shared = 0, inside = 0
    for (const [x, z, y, w] of ramp) {
      let gap = Infinity, height, width
      for (let j = 1; j < parent.points.length; j++) {
        const [u, v, h, r] = parent.points[j - 1]
        const [a, b, k, s] = parent.points[j]
        const dx = a - u, dz = b - v
        const along = ((x - u) * dx + (z - v) * dz) / (dx * dx + dz * dz)
        const t = Math.max(0, Math.min(1, along))
        const d = Math.hypot(x - u - dx * t, z - v - dz * t)
        if (d >= gap) continue
        gap = d
        height = h + t * (k - h)
        width = r + t * (s - r)
      }
      if (gap > w + width) break
      assert.ok(Math.abs(y - height) < 0.01, child.name + ' raised merge at ' + [x, z])
      if (gap < width) inside++
      shared++
    }
    assert.ok(shared > 1, 'no shared pavement at ' + child.name)
    if (fork[4] > 1) {
      const end = child.points.length - 1
      assert.deepEqual(child.stripeRange, index === 0 ? [inside, end] : [0, end - inside])
    }
    const link = child.barrierLinks.find(([, i]) => data.golden[i] === parent)
    assert.ok(link && child.points[link[0]][5] & 2 && parent.points[link[2]][5] & 2, child.name)
  }
  const [west, northEdge, width, , step] = json('world/index').grid
  const land = readFileSync('public/world/land.bin')
  for (const {
    points,
    covered: [a, b],
  } of [exit, bridge]) {
    assert.ok(Math.abs(distance(points[a], points[b]) - 396.2) < 1)
    const [x, z] = points[(a + b) / 2]
    const ground = land[Math.round((x - west) / step) + width * Math.round((z - northEdge) / step)]
    assert.ok(ground !== 3 && ground !== 4, 'road painted over MacArthur Tunnel')
    assert.equal(points[a][4], 2)
    assert.ok(
      !tile(Math.floor(x / 250) + '_' + Math.floor(z / 250)).roads.some(([name]) =>
        name.startsWith('Hwy 1 '),
      ),
    )
  }
  // The northbound Veterans loop passes under US 101, including the exit.
  for (const deck of [north, south, loop]) {
    let closest = Infinity,
      gap = 0
    for (const a of deck.points)
      for (const b of bridge.points) {
        if (b[0] < -5070 || distance(a, b) >= closest) continue
        closest = distance(a, b)
        gap = a[2] - b[2]
      }
    assert.ok(closest < 3 && gap > 6, deck.name + ' ' + [closest, gap])
  }
})

test('Presidio Parkway carries both directions through Battery and Main Post without steps', () => {
  const [south, north, , , , , east, west] = data.golden
  const [batteryS, batteryN, postS, postN, exit] = data.parkwayTunnels
  for (const sequence of [
    [south, batteryS, east, postS],
    [postN, west, batteryN, north],
  ]) {
    for (let i = 1; i < sequence.length; i++) {
      const a = sequence[i - 1].points.at(-1),
        b = sequence[i].points[0]
      assert.deepEqual(a.slice(0, 5), b.slice(0, 5), sequence[i].name)
    }
  }
  assert.ok(exit.fork && postS.points.some((p) => p.slice(0, 3).every((x, i) => x === exit.points[0][i])))
  for (const { name, points, covered } of data.parkwayTunnels) {
    assert.deepEqual(covered, [0, points.length - 1])
    assert.deepEqual(
      atlas.streets[atlas.names.lastIndexOf(name)],
      points.map(([x, z]) => [x, z]),
      name,
    )
    for (const [i, p] of points.entries()) {
      if (!i) continue
      const prev = points[i - 1]
      assert.ok((p[0] - prev[0]) * (points.at(-1)[0] - points[0][0]) > 0)
      assert.ok(Math.abs(p[2] - prev[2]) < 0.06 * Math.hypot(p[0] - prev[0], p[1] - prev[1]))
    }
  }
})

test('yellow crosswalks at Jones, Vicente and Pacific stop at the audited junctions', async () => {
  const { paintCrossings } = await import('../src/streetDetail.ts')
  for (const [easting, z, color] of [
    [-440, 0, '#eabb56'],
    [-440, 107, '#e7e5dc'],
    [-8659.19, 4652.45, '#eabb56'],
    [-147.5, -501.9, '#eabb56'],
    [-147.5, -402, '#e7e5dc'],
  ]) {
    const bands = map.marks.filter(([x, a, u, b]) =>
      Math.abs((x + u) / 2 - easting) < 14 && Math.abs((a + b) / 2 - z) < 14)
    assert.equal(bands.length, 4)
    for (const mark of bands) {
      const colors = new Set()
      const ctx = {
        save() {}, restore() {}, translate() {}, rotate() {},
        fillRect() { colors.add(this.fillStyle) },
      }
      paintCrossings(ctx, { paint: [mark] })
      assert.deepEqual([...colors], [color])
    }
  }
})

test('Mason stays full width across the narrow mouth of Malvina Place', () => {
  const roads = tile('-1_-1').roads
  const near = (name) => roads.filter(([n, , path]) => n === name && path.some(([x, z]) => x === -147.24 && z === -174.1))
  assert.deepEqual(near('Mason').map(([, w]) => w).sort(), [11.73, 11.74])
  assert.deepEqual(near('Malvina').map(([, w]) => w), [5.94])
  const malvina = json('world/car-roads').find(([cnn]) => cnn === 8642000)
  assert.equal(malvina[2], 5.94)
  assert.deepEqual(malvina[3], near('Malvina')[0][2])
})

test('Miller Place uses the narrow concrete lane from Sacramento to the blind end', () => {
  const road = tile('0_-1').roads.find(([name]) => name === 'Miller')
  assert.deepEqual(road.slice(1, 3), [5.6, [[31.03, -104.37], [30.65, -114.6], [30.6, -142], [30.86, -153.89]]])
  const car = json('world/car-roads').find(([id]) => id === 9030000)
  assert.deepEqual(car.slice(2, 4), road.slice(1, 3))
})

test('Codman stops at the stair and continues to Clay on foot in both maps', () => {
  const lower = tile('-1_-2')
  const upper = tile('-1_-1')
  const codman = ([name]) => name === 'Codman Pl'
  const [alley] = lower.roads.filter(codman)
  const [footway, steps] = upper.details.paths.filter(codman)
  assert.equal(alley[1], 3.2)
  assert.equal(footway[3], 'footway')
  assert.equal(steps[3], 'steps')
  assert.ok(lower.details.paths.includes(steps))
  assert.deepEqual(footway[2].at(-1), steps[2][0])
  assert.deepEqual(steps[2].at(-1), alley[2][0])
  assert.deepEqual(alley[2].at(-1), [-32.24, -302.58])
  for (const row of [footway, steps, alley]) assert.ok(atlas.streets.includes(row[2]))
  assert.ok(!upper.roads.concat(lower.roads).some(([name]) => name === 'Codman'))
  assert.ok(!json('world/car-roads').some(([cnn]) => cnn === 4226000))
})

test('Joice from California through Sacramento to Clay preserves its narrow sidewalks', () => {
  const road = tile('0_-1').roads.find(([name, , path]) => name === 'Joice' && path[0][0] === 71.93)
  assert.equal(road[1], 3.15)
  assert.deepEqual(road[2].at(-1), [72.45, -104.41])
  const cars = json('world/car-roads')
  assert.equal(cars.some(([id]) => id === 7560000), false)
  const north = tile('0_-1').roads.find(([name, , path]) => name === 'Joice' && path[0][1] === -104.41)
  assert.deepEqual(north, ['Joice', 3.5, [[72.45, -104.41], [72.59, -203.46]]])
  assert.equal(cars.some(([id]) => id === 7561000), false)
})

test('Pratt Place keeps both surveyed curbs and cannot carry opposing traffic', () => {
  for (const key of ['0_-1', '0_0']) {
    const roads = tile(key).roads.filter(([name]) => name === 'Pratt')
    assert.deepEqual(roads, [['Pratt', 3.2, [[96.31, -48.02], [96.51, 0]]]])
  }
  const road = tile('0_-1').roads.filter(([name]) => name === 'Pratt')
  const { gutter, positions } = curbMesh(0, -250, road, undefined, () => {}, () => 0)
  // Check the actual mesh, including the dead end and both narrow walks.
  for (const [x, z] of [[94.8, -30], [98, -30], [96.31, -49.62]]) {
    assert.ok(gutter.some((i) => Math.hypot(positions[i * 3] - x, positions[i * 3 + 2] - z) < 0.55))
  }
  assert.equal(json('world/car-roads').some(([id]) => id === 10740000), false)
})

test('Mayflower steps stay behind the Bradford sidewalk on foot and on the inset', () => {
  const { details, roads } = tile('-4_21')
  const steps = details.paths.find(([name, , points]) => name === 'Mayflower St' && points[0][0] === -928.6)
  assert.equal(steps[3], 'steps')
  assert.ok(steps[1] < 1.5)
  assert.ok(atlas.streets.some((p, i) => atlas.names[i] === 'Mayflower St' && p === steps[2]))
  const routes = roads.filter(([name]) => name === 'Bradford')
  assert.ok(routes.length >= 2)
  for (const [, width, path] of routes) {
    for (const [x, z] of steps[2]) {
      for (let j = 1; j < path.length; j++) {
        const [x0, z0] = path[j - 1]
        const dx = path[j][0] - x0, dz = path[j][1] - z0
        const t = Math.min(1, Math.max(0, ((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz)))
        assert.ok(Math.hypot(x - x0 - t * dx, z - z0 - t * dz) > (width + steps[1]) / 2 + 1.6)
      }
    }
  }
  assert.ok(details.stairGardens.filter(([ring]) => ring.some(([x, z]) => Math.hypot(x + 885, z - 5435) < 14)).length >= 3)
  const other = data.paths.filter(([n, , p]) => n === 'Mayflower St' && p[0][0] > -800)
  assert.ok(other.length >= 2)
  for (const [name, , line] of other) assert.ok(atlas.streets.some((p, i) => atlas.names[i] === name && p === line))
})

test('Jack London at Brannan keeps the walking route but fits stripes inside the curbs', () => {
  const {roads,details}=tile('4_5')
  const road=roads.find(([name,,p])=>name==='Jack London' && p[0][0]===1172.78)
  assert.equal(road[1],6.1)
  const i=details.marks.findIndex(m=>m[0]===1192.59)
  const span=([x,z,u,v])=>Math.hypot(u-x,v-z)
  assert.ok(span(details.marks[i])>8)
  assert.ok(span(details.paint[i])>5.7 && span(details.paint[i])<6.1)
})

test('Lusk keeps sidewalks on the narrow Clyde leg and no through car route', () => {
  assert.ok(sidewalkStreet("Lusk",2.4))
  const a=[1086.64,1753.02], bend=[1031.73,1676.67], b=[1063.97,1653.26]
  for(const key of ['4_6','4_7']){
    const roads=tile(key).roads.filter(r=>r[0]==='Lusk')
    assert.deepEqual(roads,[['Lusk',5.5,[a,bend],1],['Lusk',2.4,[bend,b],1]])
  }
  assert.ok(!json('world/car-roads').some(r=>r[0]===8548000))
})

test('Fourth keeps the surveyed span through Brannan and Bluxome with a split rail crossing', () => {
  const spans = new Map()
  for (const key of ['3_6','3_7']) {
    for (const [name,width,path] of tile(key).roads) {
      if (name==='04Th' && [821.43,860.22,917.7].includes(path[0][0])) {
        assert.equal(width,19.05)
        spans.set(path[0][0],path.at(-1)[0])
      }
    }
  }
  assert.deepEqual([...spans].sort(),[[821.43,860.22],[860.22,917.7],[917.7,973.4]])
  const crossings=tile('3_6').details.paint.filter(([x,z])=>Math.hypot(x-860.22,z-1677.74)<21)
  assert.equal(crossings.length,5)
  const lengths=crossings.map(([x,z,u,v])=>Math.hypot(u-x,v-z))
  assert.equal(lengths.filter(l=>l>18 && l<20).length,3)
  assert.equal(lengths.filter(l=>l>6 && l<10).length,2)
})

test('Fourth at Bluxome and Townsend keeps station paving separate from car routes', () => {
  const {roads,details}=tile('3_7')
  assert.ok(roads.some(([n,w])=>n==='Bluxome' && w===15.24))
  assert.ok(roads.some(([n,w])=>n==='Townsend' && w===22))
  assert.ok(roads.some(([n,w,,,kind])=>n==='Townsend' && w===6 && kind==='apron'))
  assert.ok(!map.routes('3_7',json('world/3_7').r).some(r=>r[4]==='apron' && r[0]==='Townsend'))
  const lengths=(a,b)=>details.paint.filter(([x,z])=>Math.hypot(x-a,z-b)<21)
    .map(([x,z,u,v])=>Math.hypot(u-x,v-z))
  assert.deepEqual(lengths(917.7,1757.47).map(Math.round),[15])
  assert.deepEqual(lengths(973.4,1834.76).map(Math.round).sort(),[18,18,19,23])
})

test('Third holds its width across Toni Stone and both zebras reach the curbs', () => {
  const {roads, details} = tile('5_8')
  const third = roads.filter(([name,,path]) => name === '03Rd' &&
    path.some(([x,z]) => x === 1381.74 && z === 2095.19))
  assert.deepEqual(third.map(r => r[1]), [18.28, 18.28])
  for (const [x,z,width] of [[1382.45,2086.6,18.28],[1395.12,2096.28,9]]) {
    const marks = details.paint.filter(([a,b,u,v]) => Math.hypot((a+u)/2-x,(b+v)/2-z)<1)
    assert.equal(marks.length,1)
    const [[a,b,u,v]] = marks
    assert.ok(Math.abs(Math.hypot(a-u,b-v)-(width-0.6))<0.05)
  }
})

test('Crooked Lombard keeps eight bends, one lane and the shared Montclair junction', () => {
  const roads = tile('-3_-5').roads
  const segments = roads.filter(([name,,p]) => name === 'Lombard' &&
    p.some(([x,z]) => x === -679.12 && z === -1240.13))
  assert.equal(segments.length, 2)
  for (const [,width,,lanes] of segments) {
    assert.equal(width, 5.75)
    assert.equal(lanes, 1)
  }
  const east = segments.find(r => r[2][0][0] === -587.51)[2]
  const west = segments.find(r => r[2][0][0] === -679.12)[2]
  assert.deepEqual(east.at(-1), west[0])
  assert.equal(west.at(-1)[0], -734.36)
  const turns = east.slice(0,-1).concat(west)
  const extrema = turns.filter(([x,z], i) => x > -720 && x < -603 &&
    (turns[i-1][1]-z)*(turns[i+1][1]-z)>0)
  assert.equal(extrema.length, 8)
  assert.ok(roads.some(([name,width]) => name === 'Lombard' && width > 6))
})

test('Leavenworth north of Chestnut follows both surveyed curbs and carries the full crossing', () => {
  const { roads, details } = tile('-3_-6')
  const [, width, [[x]]] = roads.find(([name, , path]) => name === 'Leavenworth' && path[0][1] === -1339.75)
  assert.ok(Math.abs(x - width / 2 + 593.28) < 0.01)
  assert.ok(Math.abs(x + width / 2 + 580.08) < 0.01)
  const crossing = details.marks.findIndex(m => m[1] === -1349.72)
  assert.ok(crossing >= 0)
  const [left, , right] = details.paint[crossing]
  assert.ok(Math.abs(right - left - 12.56) < 0.01)
})

test('Francisco runs alongside lower Leavenworth without a false sidewalk between them', () => {
  const { roads } = tile('-3_-6')
  const [, west, upper] = roads.find(([name,,p]) => name === 'Francisco' && p[0][1] === -1397.61)
  const [, east, lower] = roads.find(([name,,p]) => name === 'Leavenworth' && p[0][1] === -1397.61)
  for (const i of [0, 1]) {
    assert.ok(upper[i][0] + west / 2 >= lower[i][0] - east / 2)
    assert.ok(Math.abs(upper[i][0] - west / 2 + 596.1) < 0.2)
    assert.ok(Math.abs(lower[i][0] + east / 2 + 580.2) < 0.2)
  }
})

test('Upper Francisco keeps its surveyed width and offset across streamed copies', () => {
  for (const key of ['-3_-6', '-4_-6']) {
    const [, width, path] = tile(key).roads.find(([name,,p]) =>
      name === 'Francisco' && p[0][0] === -601.04 && p.at(-1)[0] === -734.27)
    assert.equal(width, 11.7)
    assert.ok(Math.abs(path[0][1] - width / 2 + 1451.6) < 0.05)
    assert.ok(Math.abs(path[0][1] + width / 2 + 1439.9) < 0.05)
  }
})

test('Bay follows surveyed curbs on both sides of Leavenworth', () => {
  const segments = tile('-3_-7').roads.filter(([name,,path]) =>
    name === 'Bay' && path.some(([x,z]) => x === -587.76 && z === -1549.21))
  assert.equal(segments.length, 2)
  for (const [,width] of segments) assert.equal(width, 16.15)
  for (const x of [-597.1, -578.5]) {
    const [,z,,end] = map.marks.find(([a,,b]) => a === x && b === x)
    assert.ok(Math.abs(Math.abs(end - z) - 16.15) < 0.01)
  }
})

test('Embarcadero turn pockets do not widen the through lanes or change the western road', () => {
  const roads = data.roads.filter(r => r[0] === 'The Embarcadero')
  assert.ok(roads.some(r => r[3] === 4))
  for (const r of roads) {
    const [x,z] = r[2][0]
    const rendered = tile(Math.floor(x / 250) + '_' + Math.floor(z / 250)).roads.find(s => s[2] === r[2])
    assert.ok(rendered, JSON.stringify(r))
    if (r[2].every(p => p[0] >= 402.8)) {
      assert.equal(rendered[3], 2)
      assert.equal(rendered[1], 8.9)
    } else assert.deepEqual(rendered, r)
  }
})

test('Beach and Hyde crossings retain the two oblique approaches and reach both curbs', () => {
  const marks = tile('-3_-8').details.marks.filter(([x,z]) => Math.hypot(x+735.24,z+1759.05) < 20)
  assert.equal(marks.length, 4)
  assert.equal(marks.filter(([x,z,u,v]) => Math.min(Math.abs(u-x), Math.abs(v-z)) > 4).length, 2)
  assert.ok(marks.every(([x,z,u,v]) => Math.hypot(u-x,v-z) > 14))
})

test('Beach and Leavenworth crossings span all four surveyed approaches', () => {
  const marks = map.marks.filter(([x,z]) => Math.hypot(x+588.05,z+1758.67) < 15)
  assert.equal(marks.length, 4)
  assert.ok(marks.every(([x,z,u,v]) => Math.hypot(u-x,v-z) > 11.5))
})
