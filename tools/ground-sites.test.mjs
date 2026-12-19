import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const { fields, tracks, swimming, omit } = read('open-spaces')
const { candidates } = JSON.parse(readFileSync('docs/surface-survey.json'))

test('Surveyed ground sites clear collision walls and skyline slots together', () => {
  const sites = new Set(Object.keys(candidates))
  assert.equal(sites.size, 99)
  const revised = JSON.parse(readFileSync('docs/aerial-checks.json')).entries.filter(
    (e) => e.recheck?.revision === 'outdoor-surfaces',
  )
  assert.deepEqual(new Set(revised.map((e) => e.id)), sites)
  for (const { model, recheck } of revised) assert.notEqual(recheck.model, recheck.previous ?? model)
  for (const id of sites) {
    const { returns, span, p90, p99, ground } = candidates[id]
    assert.ok(returns >= 250 && omit.includes(id), id)
    assert.ok(
      (span >= 0.88 && ground >= 0.7 && p90 <= 1.7 && p99 < 1.75) ||
        (span >= 0.96 && ground >= 0.5 && p90 <= 1.3),
      id,
    )
  }
  const file = readFileSync('public/world/skyline.bin')
  const sky = new Uint16Array(file.buffer, file.byteOffset, file.length / 2)
  let offset = sky[1] + 2
  read('index').tiles.forEach((tile, i) => {
    read(tile).b.forEach(({ id }, j) => {
      if (sites.delete(id)) assert.equal(sky[offset + 7 * j + 4], 0, id)
    })
    offset += 7 * sky[i + 2]
  })
  assert.equal(sites.size, 0)
})

test('Drumm Street and Lincoln High keep the playing surfaces inside the cleared lots', () => {
  const club = fields.filter(({ frame: [x, z] }) => x > 1133 && x < 1224 && z > -534 && z < -326)
  for (const sport of ['tennis', 'pickleball']) assert.equal(club.filter((f) => f.sport === sport).length, 6)
  assert.equal(swimming.length, 3)
  assert.equal(
    fields.filter(({ id, sport }) => id >= 865527407 && id <= 865527412 && sport === 'tennis').length,
    6,
  )
  assert.ok(fields.some(({ sport, frame: [, , w, d] }) => sport === 'four_square' && w * d < 64))
})

test('Running lanes keep infields open and skip the two custom tracks', () => {
  assert.ok(tracks.length >= 36)
  for (const { id, rings, lines } of tracks) {
    assert.ok(![7001625, 7767876].includes(id))
    assert.equal(rings.length, 2)
    for (const ring of [...rings, ...lines]) assert.ok(ring.length > 2)
  }
  assert.equal(tracks.find((t) => t.id === 7767098).lines.length, 5)
  for (const id of [14753665, 14753666]) assert.equal(tracks.find((t) => t.id === id).lines.length, 1)
})
