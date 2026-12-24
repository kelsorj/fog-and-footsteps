import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { pacificWalls } from '../src/pacificWalls.ts'
import { StreetDetail } from '../src/streetDetail.ts'

const read = (key) => JSON.parse(readFileSync('public/world/' + key + '.json'))
const streets = new StreetDetail(read('street-detail'), {})
const lots = [...read('-1_-2').b, ...read('-1_-3').b, ...read('-2_-3').b]
const names = [
  [
    'Auburn',
    '-1_-2',
    2.34,
    ['0155722', '0156570', '0139651', '0099209', '0115643', '0128248', '0151155', '0127865', '0163253', '0085682'],
  ],
  ['Salmon', '-1_-3', 2.04, ['0061950', '0143881', '0011500', '0156217', '0044922']],
  ['Himmelmann', '-1_-3', 1.49, ['0093489', '0121665', '0160764', '0098312', '0132071', '0105093', '0045808']],
]

function signedArea(ring) {
  return (
    ring.reduce((s, [x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length]
      return s + x * v - z * u
    }, 0) / 2
  )
}

test('Only the 22 measured east frontages change. Each raw survey ring stays intact', () => {
  const targets = new Set(names.flatMap(([, , , ids]) => ids))
  const changed = []
  for (const lot of lots) {
    const original = structuredClone(lot)
    const result = pacificWalls(lot)
    assert.deepEqual(lot, original)
    if (!targets.has(lot.id)) {
      assert.equal(result, lot)
      continue
    }
    changed.push(lot.id)
    assert.notEqual(result, lot)
    assert.deepEqual({ ...result, p: lot.p }, lot)
    assert.equal(result.p.length, lot.p.length)
    const west = Math.min(...lot.p.map(([x]) => x))
    const area = signedArea(result.p)
    assert.ok(area < 0 && area > signedArea(lot.p), lot.id)
    const indices = []
    for (const [i, [x, z]] of result.p.entries()) {
      const [u, v] = lot.p[i]
      assert.equal(z, v)
      if (x === u) continue
      indices.push(i)
      assert.ok(u <= west + 1 && x - u > 0 && x - u < 1.2, lot.id)
    }
    assert.equal(indices.length, lot.id === '0093489' ? 4 : lot.id === '0143881' ? 1 : 2)
    // This also protects wall numbers used by the roof, window and photo data.
    const shifted = structuredClone(lot)
    shifted.p[indices[0]][1] += 0.01
    assert.equal(pacificWalls(shifted), shifted)
    const split = { ...lot, p: lot.p.slice(1) }
    assert.equal(pacificWalls(split), split)
    assert.equal(pacificWalls(result), result)
  }
  assert.deepEqual(changed.sort(), [...targets].sort())
})

for (const [name, key, gap, ids] of names) {
  test(name + ' leaves the walker clear of each east wall on its fitted sidewalk', () => {
    const [[, width, [[x, z], [u, v]]]] = streets.routes(
      key,
      read(key).r.filter(([street]) => street === name),
    )
    assert.ok(gap - width / 2 > 0.32)
    const offset = ([a, b]) => a - (x + ((b - z) * (u - x)) / (v - z)) - gap
    let before = 0
    for (const id of ids) {
      const lot = lots.find((l) => l.id === id)
      // For a straight street signed clearance is affine along each edge,
      // so checking its two endpoints covers the full length.
      const clearance = Math.min(...pacificWalls(lot).p.map(offset))
      assert.ok(clearance > 0.34, id + ' clearance ' + clearance)
      if (Math.min(...lot.p.map(offset)) < 0.332) before++
    }
    assert.ok(before > 0)
  })
}

test('The Himmelmann return and adjacent setback stay distinct', () => {
  const corner = pacificWalls(lots.find((l) => l.id === '0093489'))
  assert.deepEqual(corner.p.slice(2), [
    [-241.19, -581.25],
    [-241.19, -574.8],
    [-242.09, -574.83],
    [-242.09, -569.72],
  ])
  for (const id of ['0146405', '0029869', '0062419', '0081065', '0003435', '0080117', '0130527']) {
    const lot = lots.find((l) => l.id === id)
    assert.ok(lot)
    assert.equal(pacificWalls(lot), lot)
  }
})
