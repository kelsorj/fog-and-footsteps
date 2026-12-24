import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { phoenixPaving, phoenixSteps, phoenixTrees } from '../src/phoenixTerrace.ts'
import { streetTrees } from '../src/planting.ts'
import { StreetDetail } from '../src/streetDetail.ts'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const tile = read('-2_-2')

test('Phoenix remains pedestrian, with a 4.57 m entrance only at Pacific', () => {
  const details = new StreetDetail(read('street-detail'), {})
  const { roads, details: cell } = details.tile('-2_-2', tile.r)
  assert.ok(!roads.some(([name]) => name === 'Phoenix'))
  assert.ok(!read('car-roads').some(([id]) => id === 10413000))
  assert.ok(cell.paths.some(([name, , , kind]) => name === 'Phoenix Ter' && kind === 'footway'))
  const rectangles = []
  phoenixPaving({ save() {}, restore() {}, fillRect(...args) { rectangles.push(args) } })
  const [x, z, width, depth] = rectangles[0]
  assert.ok(Math.abs(x + 376.18) < 0.01 && Math.abs(x + width + 371.61) < 0.01)
  assert.ok(Math.abs(z + 496.43) < 0.02 && Math.abs(z + depth + 494.14) < 0.02)
})

test('The terrace stairs meet the uphill path without entering the sidewalk or the two houses', () => {
  const quads = []
  const batch = {
    at(x, z) { return 76.71 - (x + 375) * 0.08 + (z + 494) * 0.14 },
    quad(style, paint, ...points) { quads.push(points) },
  }
  assert.deepEqual(phoenixSteps(batch), [])
  assert.equal(quads.length, 7)
  for (const [x, y, z] of quads.flat()) {
    assert.ok(x > -375.28 && x < -369.94 && z > -494.14)
    assert.ok(y >= batch.at(x, z) - 0.001)
  }
  for (let i = 0; i < 6; i += 2) {
    const [a, b, c, d] = quads[i]
    assert.ok(b[1] > a[1] && c[1] > d[1])
    assert.deepEqual(quads[i + 1][0], b)
    assert.deepEqual(quads[i + 1][3], c)
  }
  assert.equal(quads[6][0][1], quads[6][3][1])
})

test('Pacific trees match the survey once, preserving the original order elsewhere', () => {
  const planted = streetTrees(read('planting'), '-2_-2', tile.t)
  const trees = phoenixTrees(planted, tile.t)
  assert.deepEqual(phoenixTrees(trees, tile.t), trees)
  for (const x of [-473.2, -380.8, -365.4, -337.7, -328.1, -322.4, -317.3, -310.7])
    assert.equal(trees.filter(([u, v]) => u === x && v === -496.06).length, 1)
  assert.equal(trees.filter(([x, z]) => x === -371.9 && (z === -489.5 || z === -486.1)).length, 2)
  assert.deepEqual(trees.slice(0, planted.length).map(p => p[0]), planted.map(p => p[0]))
})
