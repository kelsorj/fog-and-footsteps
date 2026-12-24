import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { StreetDetail, paintCrossings } from '../src/streetDetail.ts'
import { nevadaCrossing } from '../src/nevadaCorner.ts'
import { curbMesh } from '../src/curbs.ts'
import { arcTiles, cornerTiles } from '../src/curbOpenings.ts'

const key = '-5_22'
const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const data = read('street-detail')
const streets = new StreetDetail(data, {})
const original = read(key).r
const { roads, details } = streets.tile(key, original)
const a = [-1071.69, 5525.42], b = [-1057.25, 5527.98]
const length = Math.hypot(b[0] - a[0], b[1] - a[1])
const dx = (b[0] - a[0]) / length, dz = (b[1] - a[1]) / length
const along = (x, z) => (x - a[0]) * dx + (z - a[1]) * dz
const across = (x, z) => (x - a[0]) * dz - (z - a[1]) * dx

function words(name, decode) {
  const bytes = readFileSync('public/world/' + name + '.bin')
  return decode(new Uint32Array(bytes.buffer, bytes.byteOffset, bytes.length / 4)).get(key)
}

test('Nevada returns and Bernal Heights bend follow the curb survey with two lowered landings', () => {
  const { positions, gutter, profile } = curbMesh(
    -1250, 5500, roads, details, () => {}, () => 0, undefined, undefined,
    words('corner-curbs', cornerTiles), words('curb-arcs', arcTiles),
  )
  const edge = gutter.map((i) => [positions[3 * i], positions[3 * i + 2], profile[3 * i + 1]])
  // DataSF curb lines along each side of Nevada and the outside of the bend.
  for (const [x, z] of [
    [-1069.29, 5528.64], [-1072.46, 5542.25], [-1058.24, 5528.68], [-1060.5, 5538.4],
    [-1061.86, 5544.24], [-1059.73, 5511.07], [-1052.78, 5507.93], [-1042.91, 5505.52],
  ]) {
    assert.ok(edge.some(([u, v]) => Math.hypot(u - x, v - z) < 0.9), 'gutter near ' + [x, z])
  }
  for (const end of [0, length]) {
    const landing = edge.filter(([x, z]) => Math.abs(along(x, z) - end) < 2 && Math.abs(across(x, z)) < 0.85)
    assert.ok(landing.length && landing.every(([, , lift]) => lift < 0.015), 'clear landing at ' + end)
  }
})

test('Nevada has one south crossing with paired white stripes and inset paint', () => {
  const near = details.marks.filter(([x, z, u, v]) => Math.hypot((x + u) / 2 + 1064, (z + v) / 2 - 5527) < 22)
  assert.deepEqual(near, [[...a, ...b, 1]])
  assert.equal(nevadaCrossing(nevadaCrossing(data)).marks.length, data.marks.length + 1)
  const mark = details.paint[details.marks.indexOf(near[0])]
  const [x, z, u, v] = mark
  assert.ok(along(x, z) > 2.6 && length - along(u, v) > 1)
  const bars = []
  paintCrossings({
    save() {}, restore() {}, translate() {}, rotate() {},
    fillRect(...rect) { bars.push([this.fillStyle, ...rect]) },
  }, { paint: [mark] })
  assert.equal(bars.length, 2)
  for (const [i, [color, , offset, span, width]] of bars.entries()) {
    assert.equal(color, '#e7e5dc')
    assert.ok(Math.abs(offset + width / 2 - (i ? 1.4 : -1.4)) < 1e-6)
    assert.ok(span > 10.6 && span < 11 && width === 0.2)
  }
})

test('The northern spur remains a stair, the added pavement stays off the car network', () => {
  const routes = streets.routes(key, original)
  assert.ok(details.paths.some(([n, , p, k]) => n === 'Nevada St' && k === 'steps' && p[0][0] === -1066.1))
  assert.ok(!routes.some(([n, , p]) => n === 'Nevada' && p.some(([x]) => x === -1073.7)))
  assert.deepEqual(roads.filter(([, , , , kind]) => kind !== 'apron'), routes)
  const bend = ([n, , , , k]) => n === 'Bernal Heights' && k === 'apron'
  assert.deepEqual(streets.tile('-5_21', read('-5_21').r).roads.find(bend), roads.find(bend))
  const [, , width, path, parking] = read('car-roads').find(([id]) => id === 9535000)
  assert.deepEqual(path, routes.find(([name, , p]) => name === 'Nevada' && p[0][0] === -1059.19)[2])
  const [[x, z], [u, v], [r, s]] = path
  const gap = Math.hypot(u - x, v - z), run = Math.hypot(r - u, s - v)
  for (const station of parking) {
    const t = Math.abs(station) / 10 - gap, side = Math.sign(station) * (width / 2 - 1.21)
    assert.ok(t >= 0)
    const px = u + ((r - u) * t - (s - v) * side) / run
    const pz = v + ((s - v) * t + (r - u) * side) / run
    assert.ok(Math.abs(across(px, pz)) > 4.6, 'parked car clear at ' + station)
  }
})
