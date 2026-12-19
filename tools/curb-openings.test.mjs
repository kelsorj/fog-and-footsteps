import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { drivewaySlope, openingTiles } from '../src/curbOpenings.ts'
import { curbMesh } from '../src/curbs.ts'

const signature = 0x53464331
const line = (i, x, z, angle = 16384, width = 300) => [
  signature,
  (1 << 16) | (i & 255),
  ((z + 1000) << 16) | (x + 1000),
  (width << 16) | angle,
]
const main = [
  'Main St',
  10,
  [
    [-300, 100],
    [300, 100],
  ],
]
const grade = (x, z) => 0.05 * x + 0.021 * z
const build = (i, slope) => curbMesh(i, 0, [main], undefined, () => {}, grade, undefined, slope)
const section = (mesh, x, z) => {
  const points = []
  for (const i of new Set(mesh.indices)) {
    if (mesh.positions[i * 3] === x && mesh.positions[i * 3 + 2] === z)
      points.push(+((mesh.positions[i * 3 + 1] - grade(x, z)) * 1000).toFixed(3))
  }
  return points.sort((a, b) => a - b)
}

test('a driveway ramps up onto the sidewalk and leaves the other curb and tactile pads alone', () => {
  const tiles = openingTiles(new Uint32Array(line(0, 4000, 10500)))
  const mesh = build(0, drivewaySlope(tiles.get('0_0')))
  assert.deepEqual(section(mesh, 40, 105), [0])
  assert.deepEqual(section(mesh, 40, 106), [83.333])
  assert.deepEqual(section(mesh, 40, 107), [150])
  assert.deepEqual(section(mesh, 40, 95), [0, 150])
  assert.deepEqual(section(mesh, 44, 105), [0, 150])
  for (const i of mesh.indices) assert.equal(mesh.profile[i * 3 + 2], 4)
})

test('both tiles taper to the same height across a driveway seam', () => {
  const tiles = openingTiles(new Uint32Array([...line(-1, 24805, 10500), ...line(0, -195, 10500)]))
  for (const i of [-1, 0]) {
    const mesh = build(i * 250, drivewaySlope(tiles.get(i + '_0')))
    assert.deepEqual(section(mesh, 0, 105), [0, 56.25])
  }
})

test('offset and diagonal approaches sample world space, and bad records leave raised curbs intact', () => {
  const pair = line(0, 4250, 2250, 8192)
  const slope = drivewaySlope(new Uint32Array(pair.slice(2)))
  const d = Math.SQRT1_2
  assert.equal(slope(42.5 + d, 22.5 - d, 0), 0)
  assert.equal(slope(42.5 + 2 * d, 22.5 + 2 * d, 0), 1)
  assert.equal(slope(42.5 + 2 * d, 22.5 + 2 * d, 2), 1)
  for (const raw of [[], [0, 0], pair.slice(1), [...pair, ...pair], pair.slice(0, 3)]) {
    const tiles = openingTiles(new Uint32Array(raw))
    assert.equal(tiles.size, 0)
    assert.equal(drivewaySlope(tiles.get('0_0')), undefined)
  }
})

test('published driveway centers lower their intended faces, including neighboring tile copies', () => {
  const buf = readFileSync('public/world/curb-openings.bin')
  const data = openingTiles(new Uint32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4))
  const stats = JSON.parse(readFileSync('docs/curb-openings.json'))
  assert.equal(data.size, stats.tiles)
  assert.ok(stats.matched > 100000 && stats.matched <= stats.straight && stats.straight <= stats.records)
  const known = new Set(JSON.parse(readFileSync('public/world/index.json')).tiles)
  let total = 0
  for (const [key, words] of data) {
    assert.ok(known.has(key))
    const slope = drivewaySlope(words)
    for (let i = 0; i < words.length; i += 2) {
      const x = ((words[i] & 65535) - 1000) / 100,
        z = ((words[i] >>> 16) - 1000) / 100
      const span = (words[i + 1] >>> 16) / 100
      assert.ok(span >= 1.85 && span <= 12)
      if (x < 0 || z < 0 || x >= 250 || z >= 250) continue
      total++
      assert.equal(slope(x, z, 0), 0)
    }
  }
  assert.equal(total, stats.matched)
})
