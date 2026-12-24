import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { stocktonPlan } from '../src/stocktonPlan.ts'
import { StreetDetail } from '../src/streetDetail.ts'

const read = name => JSON.parse(readFileSync('public/world/' + name + '.json'))
const streets = new StreetDetail(read('street-detail'), {})
const source = read('0_-2')
const cars = read('car-roads')
const tile = streets.tile('0_-2', source.r)

test('Stockton maintains surveyed width and a single traffic alignment either side of Jackson', () => {
  for (const [cnn, width, path] of [
    [12206000, 14.68, [[145.5, -302.45], [145.76, -401.61]]],
    [12207000, 14.71, [[145.76, -401.61], [145.66, -500.52]]],
  ]) {
    const segments = tile.roads.filter(([n, , p]) => n === 'Stockton' && p.join() === path.join())
    assert.deepEqual(segments, [['Stockton', width, path]])
    assert.deepEqual(cars.filter(r => r[0] === cnn).map(r => r.slice(2, 4)), [[width, path]])
    const other = [['Stockton', 12, path]]
    assert.deepEqual(streets.routes('sample', other), other)
  }
})

test('Four transverse crossings follow the wider roadway on Stockton', () => {
  for (const z of [-494, -410, -396, -310]) {
    const across = tile.details.paint.filter(([a,b,c,d]) => Math.abs((b+d)/2-z)<1 && Math.abs((a+c)/2-145.7)<1)
    assert.equal(across.length, 1)
    const [x, , u] = across[0]
    assert.ok(Math.abs(Math.abs(x-u)-14.7) < 0.1)
    assert.ok(Math.min(x,u) >= 138.1 && Math.max(x,u) <= 153.2)
  }
})

test('Recess Stockton walls and preserve all registered face indices and party walls', () => {
  const moved = []
  for (const lot of source.b) {
    const before = structuredClone(lot)
    const plan = stocktonPlan(lot)
    if (!plan) continue
    moved.push(lot.id)
    assert.deepEqual(before, lot)
    assert.equal(plan.p.length, before.p.length)
    for (const [i, [x, z]] of plan.p.entries()) {
      assert.equal(z, before.p[i][1])
      assert.ok(x > 153.1 + 2)
      if (before.p[i][0] > 155.4) assert.equal(x, before.p[i][0])
    }
    assert.equal(stocktonPlan(plan), undefined)
    assert.equal(stocktonPlan({ ...lot, p: lot.p.slice(1) }), undefined)
  }
  assert.deepEqual(moved.sort(), ['0004050', '0009171', '0009965', '0049806', '0061441'])
})
