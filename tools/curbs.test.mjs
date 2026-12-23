import assert from 'node:assert/strict'
import test from 'node:test'
import { curbMesh } from '../src/curbs.ts'
import { gutters } from '../src/curbSurface.ts'

const grade = (x, z) => x * 0.04 + z * 0.1
const main = [
  'Main St',
  10,
  [
    [-10, 100],
    [510, 100],
  ],
]
const clear = () => {}

function section(mesh, at) {
  const points = []
  for (const index of new Set(mesh.indices)) {
    const [x, y, z] = mesh.positions.slice(3 * index, 3 * index + 3)
    if (x === at) points.push([+z.toFixed(5), +(y - grade(x, z)).toFixed(5)])
  }
  return points.sort(([a, h], [b, k]) => a - b || h - k)
}

test('the curb has a vertical face on both sides and tapers back to the hill', () => {
  const mesh = curbMesh(0, 0, [main], undefined, clear, grade)
  assert.deepEqual(section(mesh, 50), [
    [91, 0],
    [92, 0.036],
    [93, 0.15],
    [94, 0.15],
    [95, 0],
    [95, 0.15],
    [105, 0],
    [105, 0.15],
    [106, 0.15],
    [107, 0.15],
    [108, 0.036],
    [109, 0],
  ])
})

test('the asphalt under the gutter extends into the roadway on both sides, leaving the walks clear', () => {
  const mesh = curbMesh(0, 0, [main], undefined, clear, grade)
  let edges
  const strokes = []
  const canvas = {
    beginPath() { edges = new Set() },
    moveTo(x, z) { edges.add(z) },
    lineTo(x, z) { edges.add(z) },
    stroke() { strokes.push([...edges].sort((a, b) => a - b)) },
  }
  gutters(canvas, mesh)
  const [[north, south], lip, rim] = strokes
  assert.ok(north > 95 && south < 105)
  assert.deepEqual(lip, [95, 105])
  assert.deepEqual(rim, lip)
})

test('a marked crossing reaches road level on both curbs and rises back onto the sidewalk', () => {
  const marks = [[50, 95.3, 50, 104.7, 0]]
  const mesh = curbMesh(0, 0, [main], { marks, paths: [] }, clear, grade)
  const ramp = section(mesh, 50).filter(([z]) => z >= 93 && z <= 107)
  assert.deepEqual(ramp, [
    [93, 0.15],
    [94, 0.08333],
    [95, 0],
    [105, 0],
    [106, 0.08333],
    [107, 0.15],
  ])
  assert.ok(section(mesh, 54).some(([z, h]) => z === 105 && h === 0.15))
})

test('side streets and narrow alleys open the curb without a lip across the junction', () => {
  for (const width of [3, 10]) {
    const side = [
      'Side St',
      width,
      [
        [100, 100],
        [100, 200],
      ],
    ]
    const mesh = curbMesh(0, 0, [main, side], undefined, clear, grade)
    for (const i of mesh.indices) {
      const [x, , z] = mesh.positions.slice(3 * i, 3 * i + 3)
      assert.ok(Math.abs(z - 100) >= 5 && (z <= 100 || z >= 200 || Math.abs(x - 100) >= width / 2))
    }
    assert.ok(section(mesh, 100).some(([z, h]) => z === 93 && h === 0.15))
  }
})

test('keep pedestrian paths, track clearances, special surfaces and freeway ramps clear', () => {
  const paths = [
    [
      'Path',
      2,
      [
        [50, 90],
        [50, 110],
      ],
      'footway',
    ],
  ]
  const track = (cut) => cut([80, 90], [80, 110], 2)
  const mesh = curbMesh(0, 0, [main], { marks: [], paths }, track, grade, (x) => x > 160)
  for (const x of [50, 80, 180]) assert.deepEqual(section(mesh, x), [])
  assert.ok(section(mesh, 100).length)
  for (const name of ['Hwy 101 Northbound', 'I-80 West', 'Fifth St On', 'Mission Ramp', 'Twin Peaks Blvd'])
    assert.equal(curbMesh(0, 0, [[name, 12, main[2]]], undefined, clear, grade), undefined)
})

test('adjacent tiles agree on the faces and heights of a diagonal curb', () => {
  const roads = [
    [
      'Diagonal',
      11,
      [
        [120, 20],
        [410, 202],
      ],
    ],
  ]
  const a = section(curbMesh(0, 0, roads, undefined, clear, grade), 250)
  const b = section(curbMesh(250, 0, roads, undefined, clear, grade), 250)
  assert.ok(a.length > 8)
  // Flat triangles at the back can end on either side of the join.
  const raised = ([, h]) => h > 0
  assert.deepEqual(a.filter(raised), b.filter(raised))
})

test('measured corner radii agree at a tile seam and never bend the straight approaches', () => {
  const across = ['Side St', 10, [[244, 0], [244, 250]]]
  const tile = (x, fit) => {
    // A radius sample near (250,106) inside the southeast corner.
    const word = (96 << 24) | (1120 << 12) | (2560 - x * 10)
    return curbMesh(x, 0, [main, across], undefined, clear, grade, undefined, undefined,
      fit ? Uint32Array.of(word, 0) : undefined)
  }
  const west = tile(0, true)
  const east = tile(250, true)
  assert.deepEqual(section(west, 250), section(east, 250))
  const baseline = tile(250, false)
  assert.notDeepEqual(section(east, 250), section(baseline, 250))
  for (const x of [255, 256, 261, 275]) assert.deepEqual(section(east, x), section(baseline, x))
})

test('surveyed turns match across a seam and leave straight edges and opposite walks alone', () => {
  const across = ['Side St', 10, [[244, 0], [244, 250]]]
  const tile = (x, apply) => {
    const mid = ((10675 + 800) << 16) | (25075 - x * 100 + 800)
    const shape = (157 << 24) | ((8192 - Math.round(2500 * Math.PI * 0.75)) << 10) | 300
    return curbMesh(x, 0, [main, across], undefined, clear, grade, undefined, undefined,
      undefined, apply ? Uint32Array.of(mid, shape) : undefined)
  }
  const west = tile(0, true), east = tile(250, true)
  assert.deepEqual(section(west, 250), section(east, 250))
  const baseline = section(tile(250, false), 250)
  assert.notDeepEqual(section(east, 250), baseline)
  assert.deepEqual(section(east, 250).filter(([z]) => z < 100), baseline.filter(([z]) => z < 100))
  assert.deepEqual(section(east, 270), section(tile(250, false), 270))
})
