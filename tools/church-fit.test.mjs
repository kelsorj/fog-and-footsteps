import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { StreetDetail, churchOriginals, crossingEdge, paintCrossings } from '../src/streetDetail.ts'

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))
const detail = new StreetDetail(read('street-detail'), {})
const tile = (key) => detail.tile(key, read(key).r)
const hancock = [-2216.82, 3192.15]
const entrance = [-2224.17, 3280.79]
const cumberland = [-2231.54, 3369.62]

test('Church and each of its three side streets share the same junction on every tile and in traffic', () => {
  const cars = read('car-roads')
  const tiles = ['-9_12', '-9_13', '-10_12', '-10_13'].map((key) => tile(key).roads)
  for (const [id, name, width, path, copies] of [
    [4016000, 'Church', 8.2, [[-2204.88, 3103.98], [-2211.96, 3133.49], hancock], 1],
    [4017000, 'Church', 8.2, [hancock, entrance], 2],
    [4018000, 'Church', 8.2, [entrance, cumberland], 1],
    [4019000, 'Church', 8.2, [cumberland, [-2236.44, 3428.62], [-2234.33, 3458.9]], 2],
    [6661000, 'Hancock', 10.36, [hancock, [-2407.57, 3176.42]], 2],
    [981000, '19Th', 10.36, [entrance, [-2414.86, 3265.12]], 4],
    [4548000, 'Cumberland', 10.36, [cumberland, [-2404.74, 3355.42]], 2],
  ]) {
    const source = churchOriginals.get(path.join())
    assert.ok(source, 'original traffic lookup for ' + id)
    const served = tiles.flat().filter(([street, , p]) => street === name && p.join() === path.join())
    assert.equal(served.length, copies, 'tile copies for ' + id)
    assert.ok(served.every(([, w]) => w === width))
    assert.ok(!tiles.flat().some(([, , p]) => p.join() === source.join()))
    const routes = cars.filter(([cnn]) => cnn === id)
    assert.equal(routes.length, 1)
    assert.equal(routes[0][2], width)
    assert.deepEqual(routes[0][3], path)
    if (name === 'Church') assert.deepEqual(routes[0][4], [])
  }
  for (const node of [hancock, entrance, cumberland]) {
    assert.equal(cars.filter(([, , , p]) => p[0].join() === node.join() || p.at(-1).join() === node.join()).length, 3)
  }
})

test('The two Church zebras reach both curbs and the 19th Street crossing retains its seven bars', () => {
  const { marks, paint } = tile('-9_13').details
  const [x, z] = entrance
  const nearby = paint.filter(([a, b]) => Math.hypot(a - x, b - z) < 12)
  assert.equal(nearby.length, 3)
  for (const [toward, center, span, count] of [
    [hancock, 8.94, 7.56, 6],
    [cumberland, 7.39, 7.56, 6],
    [[-2414.86, 3265.12], 7.8, 9.72, 7],
  ]) {
    const edge = crossingEdge(entrance, toward, marks)
    assert.ok(Math.abs(edge - 1.5 - center) < 0.02, 'crossing at ' + center)
    const mark = nearby.find((m) => crossingEdge(entrance, toward, [m]) === edge)
    const [a, b, c, d] = mark
    const length = Math.hypot(c - a, d - b)
    assert.ok(Math.abs(length - span) < 0.02)
    assert.ok(Math.abs(Math.hypot((a + c) / 2 - x, (b + d) / 2 - z) - center) < 0.02)
    const rects = []
    paintCrossings({
      save() {}, restore() {}, translate() {}, rotate() {},
      fillRect(...args) { rects.push(args) },
    }, { paint: [mark] })
    const bars = rects.filter(([, , , h]) => h > 2)
    assert.equal(bars.length, count)
    assert.equal(bars[0][0], 0)
    assert.ok(Math.abs(bars.at(-1)[0] + bars.at(-1)[2] - span) < 0.02)
  }
})
