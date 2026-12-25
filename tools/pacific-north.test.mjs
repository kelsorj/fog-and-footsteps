import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { arcTiles, cornerTiles } from '../src/curbOpenings.ts'
import { curbMesh } from '../src/curbs.ts'
import { paintCrossings, StreetDetail } from '../src/streetDetail.ts'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const source = read('street-detail')
const streets = new StreetDetail(source, {})
const traffic = read('car-roads')
const north = streets.tile('-2_-3', read('-2_-3').r)
const south = streets.tile('-2_-2', read('-2_-2').r)
const west = streets.tile('-3_-3', read('-3_-3').r)

for (const [name, cnn, width, path, copies] of [
  ['Jones', 7584000, 11.58, [[-440.4, -500.93], [-440.47, -550.28]], 2],
  ['Jones', 7585000, 11.54, [[-440.47, -550.28], [-440.53, -605.12]], 1],
  ['Taylor', 12447000, 10.8, [[-294.27, -500.84], [-294.31, -550.12]], 2],
  ['Leavenworth', 8256000, 11.6, [[-587.27, -529.71], [-587.29, -550.44]], 1],
]) {
  test(name + ' ' + cnn + ' keeps its surveyed width and original route in all tiles and traffic', () => {
    const roads = [north, south, west].flatMap(tile => tile.roads)
      .filter(([street, , p]) => street === name && p.join() === path.join())
    assert.equal(roads.length, copies)
    for (const road of roads) assert.deepEqual(road, [name, width, path])
    const cars = traffic.filter(([id]) => id === cnn)
    assert.equal(cars.length, 1)
    assert.deepEqual(cars[0].slice(2, 4), [width, path])
    if (cnn === 7584000) assert.deepEqual(cars[0][4], [-126, -185, -245, 201, 261, 320, 380])
    const changed = [[name, 9.1, path]]
    assert.deepEqual(streets.routes('sample', changed), changed)
  })
}

function tileWords(name, decode) {
  const bytes = readFileSync('public/world/' + name + '.bin')
  return decode(new Uint32Array(bytes.buffer, bytes.byteOffset, bytes.length / 4)).get('-2_-3')
}
const mesh = curbMesh(-500, -750, north.roads, north.details, () => {}, () => 0,
  undefined, undefined, tileWords('corner-curbs', cornerTiles), tileWords('curb-arcs', arcTiles))

// Clip each gutter segment to the painted band in crossing coordinates.
// The closest point on a curved return can be between the mesh vertices.
function gutterLimits([x, z, u, v], low, high) {
  const length = Math.hypot(u - x, v - z)
  const dx = (u - x) / length, dz = (v - z) / length
  const local = i => {
    const a = mesh.positions[3 * i] - x, b = mesh.positions[3 * i + 2] - z
    return [a * dx + b * dz, b * dx - a * dz]
  }
  let left = -Infinity, right = Infinity
  for (let j = 0; j < mesh.gutter.length; j += 2) {
    let [a, b] = local(mesh.gutter[j])
    let [c, d] = local(mesh.gutter[j + 1])
    if (b > d) [a, b, c, d] = [c, d, a, b]
    if (d < low || b > high) continue
    const slope = b === d ? 0 : (c - a) / (d - b)
    const first = a + Math.max(0, low - b) * slope
    const last = c - Math.max(0, d - high) * slope
    if (Math.max(first, last) < length / 2) left = Math.max(left, first, last)
    else right = Math.min(right, first, last)
  }
  assert.ok(Number.isFinite(left) && Number.isFinite(right))
  return [left, right]
}

for (const [name, index, original, fitted] of [
  ['Jones', 9325, [-444.6, -508.9, -436.2, -509, 1], [-446.2, -508.88, -434.61, -509.02, 1]],
  ['Taylor', 9321, [-298.5, -508.5, -290.1, -508.5, 0], [-299.68, -508.5, -288.87, -508.5, 0]],
]) {
  test('Pacific at ' + name + ' extends the north crossing on both tiles and keeps paint clear of the gutters', () => {
    assert.deepEqual(source.marks[index], original)
    // The Oracle Park sidewalk stripe is retired before these marks.
    assert.deepEqual(streets.marks[index - 1], fitted)
    for (const { details } of [north, south]) {
      for (const marks of [details.marks, details.paint]) {
        const matches = marks.filter(m => m.join() === original.join() || m.join() === fitted.join())
        assert.deepEqual(matches, [fitted])
      }
    }
    const paint = north.details.paint.find(m => m.join() === fitted.join())
    const rects = []
    paintCrossings({
      save() {}, restore() {},
      translate(x, z) { assert.deepEqual([x, z], fitted.slice(0, 2)) },
      rotate(angle) { assert.equal(angle, Math.atan2(fitted[3] - fitted[1], fitted[2] - fitted[0])) },
      fillRect(...args) {
        assert.equal(this.fillStyle, '#e7e5dc')
        rects.push(args)
      },
    }, { paint: [paint] })
    // A worn continental stripe can be split into two rectangles at the same station.
    if (fitted[4]) assert.deepEqual(rects.map(r => r[1]), [-1.5, 1.3])
    else assert.equal(new Set(rects.map(r => r[0])).size, 10)
    const [left, right] = gutterLimits(paint, Math.min(...rects.map(r => r[1])), Math.max(...rects.map(r => r[1] + r[3])))
    const start = Math.min(...rects.map(r => r[0]))
    const end = Math.max(...rects.map(r => r[0] + r[2]))
    assert.ok(start - left >= 0.14 && right - end >= 0.14, 'paint must remain on asphalt')
    assert.ok(start - left < 1 && right - end < 1.2, 'paint must reach both curb approaches')
  })
}
