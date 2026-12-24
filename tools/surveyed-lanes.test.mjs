import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { StreetDetail } from '../src/streetDetail.ts'
import { sidewalkStreet } from '../src/curbs.ts'

const read = path => JSON.parse(readFileSync(path))
const lanes = read('src/surveyedLanes.json')
const streets = new StreetDetail(read('public/world/street-detail.json'), {})
const routeKey = path => path.map(String).sort().join('|')

test('surveyed lanes retain both sidewalks, exact endpoints and adjacent road widths', () => {
  const seen = new Set()
  const cells = new Map()
  for (const [name, width, path, span] of lanes) {
    const [[x, z]] = path
    const key = Math.floor(x / 250) + '_' + Math.floor(z / 250)
    if (!cells.has(key)) cells.set(key, read('public/world/' + key + '.json').r)
    const road = cells.get(key).find(([n, w, p]) => n === name && w === width && String(p) === String(path))
    assert.ok(road, name)
    assert.ok(!seen.has(routeKey(path)), name)
    seen.add(routeKey(path))
    assert.ok(span > 2.2 && span <= 6.5)
    const parallel = [name, width, path.map(([a, b]) => [a + 1, b])]
    assert.deepEqual(streets.routes('test', [road, parallel]), [[name, span, path], parallel])
    assert.ok(sidewalkStreet(name, span))
  }
  assert.equal(seen.size, 91)
  assert.equal(sidewalkStreet('Unnamed footpath', 3.2), false)
})

test('narrow lanes lose default two-way traffic and parking, surviving routes use the fitted width', () => {
  const traffic = new Map(read('public/world/car-roads.json').map(r => [routeKey(r[3]), r]))
  const retained = []
  for (const [name, , path, span] of lanes) {
    const route = traffic.get(routeKey(path))
    if (!route) continue
    assert.equal(route[2], -span, name)
    assert.deepEqual(route[4], [])
    retained.push(route[0])
  }
  assert.deepEqual(retained.sort(), [12052000, 13461000])
})

test('the two cul-de-sacs and Mason at Nob Hill Place pass separate curb checks', () => {
  const scores = new Map(readFileSync('docs/intersection-audit.csv', 'utf8').trim().split('\n').map(line => {
    const [id, , , , status] = line.split(',')
    return [id, status]
  }))
  for (const id of ['50241000', '50245000', '25070000']) assert.equal(scores.get(id), 'within-tolerance')
})
