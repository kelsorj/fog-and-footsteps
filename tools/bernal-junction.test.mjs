import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { StreetDetail, paintCrossings } from '../src/streetDetail.ts'
import { curbMesh } from '../src/curbs.ts'
import { arcTiles, cornerTiles } from '../src/curbOpenings.ts'

const key = '-4_21'
const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const streets = new StreetDetail(read('street-detail'), {})
const original = read(key).r
const { roads, details } = streets.tile(key, original)
const a = [-858.52, 5338.6]
const b = [-860.94, 5353.22]
const length = Math.hypot(b[0] - a[0], b[1] - a[1])
const dx = (b[0] - a[0]) / length,
  dz = (b[1] - a[1]) / length
const along = (x, z) => (x - a[0]) * dx + (z - a[1]) * dz
const across = (x, z) => (x - a[0]) * dz - (z - a[1]) * dx
function words(name, decode) {
  const bytes = readFileSync('public/world/' + name + '.bin')
  return decode(new Uint32Array(bytes.buffer, bytes.byteOffset, bytes.length / 4)).get(key)
}
test('Bradford at Esmeralda follows both curb returns and has two lowered landings', () => {
  const { positions, gutter, profile } = curbMesh(
    -1000,
    5250,
    roads,
    details,
    () => {},
    () => 0,
    undefined,
    undefined,
    words('corner-curbs', cornerTiles),
    words('curb-arcs', arcTiles),
  )
  const edge = gutter.map((i) => [positions[3 * i], positions[3 * i + 2], profile[3 * i + 1]])
  // DataSF curb line controls, sampled independently of the fitted strokes.
  for (const [x, z] of [
    [-869.82, 5338.51],
    [-860.78, 5352.38],
    [-855.77, 5352.86],
    [-863.47, 5354.54],
    [-876.35, 5348.84],
    [-874.86, 5351.62],
    [-878.6, 5346.31],
    [-883.18, 5343.62],
  ]) {
    assert.ok(
      edge.some(([u, v]) => Math.hypot(u - x, v - z) < 1),
      'gutter near ' + [x, z],
    )
  }
  for (const end of [0, length]) {
    const landing = edge.filter(([x, z]) => Math.abs(along(x, z) - end) < 2 && Math.abs(across(x, z)) < 0.74)
    assert.ok(landing.length && landing.every(([, , lift]) => lift < 0.015), 'clear landing at ' + end)
  }
})
test('One east crossing spans the street, with white paint inside the gutter lines', () => {
  const near = details.marks.filter(([x, z, u, v]) => Math.hypot((x + u) / 2 + 867.05, (z + v) / 2 - 5342.3) < 21)
  assert.deepEqual(near, [[...a, ...b, 0]])
  const mark = details.paint[details.marks.indexOf(near[0])]
  const [x, z, u, v] = mark
  assert.ok(along(x, z) >= 1.2 && length - along(u, v) >= 1.12)
  const bars = []
  paintCrossings(
    {
      save() {},
      restore() {},
      translate() {},
      rotate() {},
      fillRect(...rect) {
        bars.push([this.fillStyle, ...rect])
      },
    },
    { paint: [mark] },
  )
  assert.equal(bars.length, 9)
  for (const [color, start, offset, width, span] of bars) {
    assert.equal(color, '#e7e5dc')
    assert.ok(start >= 0 && start + width <= Math.hypot(u - x, v - z) + 1e-6)
    assert.ok(width > 0.55 && offset === -span / 2 && span > 2.9)
  }
})
test('The pavement fit preserves the traffic graph and keeps Peralta parking out of the crossing', () => {
  const routes = streets.routes(key, original)
  const junction = ([x, z]) => x === -867.05 && z === 5342.3
  assert.equal(routes.filter(([, , p]) => p.some(junction)).length, 4)
  assert.equal(routes.filter(([, , , , shape]) => shape === 'apron').length, 0)
  const [, , width, path, parking] = read('car-roads').find(([id]) => id === 10349000)
  assert.deepEqual(path, routes.find(([name, , p]) => name === 'Peralta' && junction(p[0]))[2])
  const [[x, z], [u, v]] = path
  const distance = Math.hypot(u - x, v - z)
  for (const station of parking.filter((s) => Math.abs(s) < distance * 10)) {
    const t = Math.abs(station) / 10,
      side = Math.sign(station) * (width / 2 - 1.21)
    const px = x + ((u - x) * t - (v - z) * side) / distance
    const pz = z + ((v - z) * t + (u - x) * side) / distance
    assert.ok(across(px, pz) > 4, 'parked car clear at ' + station)
  }
})
