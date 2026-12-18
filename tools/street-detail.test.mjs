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
  const { west, north, south, eastApproach, tower, rincon } = islands.span
  const gap = ([x, z], [u, v]) => Math.hypot(x - u, z - v)
  assert.ok(gap(rincon[0], west[0]) < 30)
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
    (r) => r.name === 'Treasure Island' || ['west-span', 'rincon'].includes(r.id),
  )) {
    assert.ok(existsSync('public/audit/previous/' + r.id + '.jpg'), r.id)
  }
})
