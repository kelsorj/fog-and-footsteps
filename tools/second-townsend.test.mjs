import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { StreetDetail } from '../src/streetDetail.ts'
import { curbMesh } from '../src/curbs.ts'
import { parkingOffset } from '../src/secondStreet.ts'

const read = file => JSON.parse(readFileSync('public/' + file + '.json'))
const map = new StreetDetail(read('world/street-detail'), read('transit/map'))
const [x, z] = [1422.06, 1510.91]
const local = (a, b) => [0.809 * (a - x) - 0.588 * (b - z), 0.588 * (a - x) + 0.809 * (b - z)]

test('Second widens toward King without changing the traffic centreline', () => {
  for (const key of ['5_5', '5_6']) {
    const raw = read('world/' + key).r
    const routes = map.routes(key, raw).filter(([name, , p]) => name === '02Nd' && String(p[0]) === String([x, z]))
    assert.equal(routes.length, 1)
    assert.equal(routes[0][1], 18.42)
    const { roads, details } = map.tile(key, raw)
    assert.equal(roads.filter(([name, , , , kind]) => name === '02Nd' && kind === 'apron').length, 2)
    if (key === '5_5') continue
    const { positions, gutter } = curbMesh(1250, 1500, roads, details, () => {}, () => 0)
    const points = gutter.map(i => local(positions[3 * i], positions[3 * i + 2]))
    for (const [distance, left, right] of [[20, -8.32, 7.89], [58, -8.8, 8.81], [90, -9.21, 9.58]]) {
      for (const u of [left, right]) {
        assert.ok(points.some(([a, b]) => Math.abs(distance - b) < 2 && Math.abs(a - u) < 0.32), [distance, u].join())
      }
    }
  }
})

test('four crossings reach both sidewalks and parking follows each separate curb', () => {
  const stripes = map.marks.filter(([a, b, c, d]) => Math.hypot((a + c) / 2 - x, (b + d) / 2 - z) < 20)
  assert.equal(stripes.length, 4)
  for (const [a, b, c, d] of stripes) {
    const [, v] = local((a + c) / 2, (b + d) / 2)
    assert.ok(Math.abs(Math.hypot(c - a, d - b) - (v > 10 ? 16 : 18.7)) < 0.8)
  }
  const [id, , width, , spaces, , ends] = read('world/car-roads').find(([n]) => n === 148000)
  assert.ok(ends.stop[0] > 18 && ends.stop[1] >= 26)
  assert.ok(spaces.length > 10)
  for (const slot of spaces) {
    const s = Math.abs(slot) / 10
    assert.ok(s > 18)
    // The straight survey curbs end at the King corner return.
    if (s > 95) {
      assert.ok(Math.abs(parkingOffset(id, width, Math.sign(slot), s)) < 8.7)
      continue
    }
    const u = -parkingOffset(id, width, Math.sign(slot), s) - 0.002 * s
    const survey = slot > 0 ? -8.06 - 0.0128 * s : 7.43 + 0.024 * s
    assert.ok(Math.abs(Math.abs(survey - u) - 1.21) < 0.2)
  }
  assert.equal(parkingOffset(147000, 19.04, 1, 20), 19.04 / 2 - 1.21)
})
