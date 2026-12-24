import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { arcTiles, cornerTiles } from '../src/curbOpenings.ts'
import { curbMesh } from '../src/curbs.ts'
import { paintCrossings, StreetDetail } from '../src/streetDetail.ts'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const source = read('street-detail')
const streets = new StreetDetail(source, {})
// Clip each gutter segment to the painted band in crossing coordinates.
// The closest point on a curved return can be between the mesh vertices.
function gutterLimits(mesh, [x, z, u, v], low, high) {
  const length = Math.hypot(u - x, v - z)
  const dx = (u - x) / length,
    dz = (v - z) / length
  const local = (i) => {
    const a = mesh.positions[3 * i] - x,
      b = mesh.positions[3 * i + 2] - z
    return [a * dx + b * dz, b * dx - a * dz]
  }
  let left = -Infinity,
    right = Infinity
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

function load(name, decode) {
  const b = readFileSync('public/world/' + name + '.bin')
  return decode(new Uint32Array(b.buffer, b.byteOffset, b.length / 4))
}
const corners = load('corner-curbs', cornerTiles)
const arcs = load('curb-arcs', arcTiles)

test('Front terminates inside Jackson and the surveyed width reaches Davis across both tiles', () => {
  for (const key of ['3_-2', '4_-2']) {
    const src = read(key).r
    const snapshot = structuredClone(src)
    const { roads } = streets.tile(key, src)
    assert.deepEqual(src, snapshot)
    const jackson = roads.filter(([n, , p]) => n === 'Jackson' && p[0][0] === 1030.41)
    assert.deepEqual(jackson, [
      [
        'Jackson',
        12.8,
        [
          [1030.41, -403.4],
          [1016, -403.28],
          [926.1, -403.16],
        ],
      ],
    ])
    if (key === '3_-2') {
      const front = roads.find(([n, , p]) => n === 'Front' && p.at(-1)[1] === -500.4)
      assert.equal(front[1], 14.95)
      assert.ok(front[2][0][1] + front[1] / 2 <= -396.8)
      assert.ok(roads.some(([n, w, p]) => n === 'Jackson' && w === 9 && p[0][0] === 925.42))
    }
  }
})

test('all six Jackson crossing bands stay between the rendered gutters at Front and Davis', () => {
  for (const key of ['3_-2', '4_-2']) {
    const [x, z] = key.split('_').map((i) => 250 * i)
    const t = streets.tile(key, read(key).r)
    const mesh = curbMesh(
      x,
      z,
      t.roads,
      t.details,
      () => {},
      () => 0,
      undefined,
      undefined,
      corners.get(key),
      arcs.get(key),
    )
    const marks = t.details.paint.filter(
      ([a, b]) => a >= Math.max(900, x) && a < Math.min(1040, x + 250) && Math.abs(b + 404) < 12,
    )
    assert.equal(marks.length, 3)
    for (const p of marks) {
      const rs = []
      paintCrossings(
        {
          save() {},
          restore() {},
          translate() {},
          rotate() {},
          fillRect(...args) {
            rs.push(args)
          },
        },
        { paint: [p] },
      )
      assert.ok(rs.length)
      const [l, r] = gutterLimits(mesh, p, -1.49, 1.49)
      assert.ok(Math.min(...rs.map((a) => a[0])) >= l)
      assert.ok(Math.max(...rs.map((a) => a[0] + a[2])) <= r)
      if (p[0] > 935 && p[0] <= 1019) assert.ok(Math.abs(p[1] - p[3]) > 12)
    }
  }
})
