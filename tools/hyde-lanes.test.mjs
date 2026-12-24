import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { StreetDetail, paintCrossings } from '../src/streetDetail.ts'
import { sidewalkStreet } from '../src/curbs.ts'
import { hydePlan } from '../src/hydePlan.ts'

const read = name => JSON.parse(readFileSync('public/world/' + name + '.json'))
const traffic = read('car-roads')
const streets = new StreetDetail(read('street-detail'), {})
const tile = key => streets.tile(key, read(key).r)

test('Hyde and Washington share their fitted paths and widths with traffic', () => {
  for (const [key, name, cnn, width] of [
    ['-3_-2', 'Hyde', 7130000, 13.79],
    ['-3_-2', 'Hyde', 7131000, 13.79],
    ['-3_-3', 'Hyde', 7132000, 11.94],
    ['2_-2', 'Washington', 13408000, -14.02],
    ['2_-2', 'Washington', 13409000, -14.02],
    ['2_-2', 'Hotaling', 7025000, -6.06],
  ]) {
    const [, , span, path] = traffic.find(r => r[0] === cnn)
    assert.equal(span, width)
    assert.ok(tile(key).roads.some(([n, w, p]) => n === name && w === Math.abs(width)
      && (p.join() === path.join() || p.join() === path.slice().reverse().join())))
  }
})

test('Narrow accesses keep their walks and exclude two-way simulated traffic', () => {
  for (const [key, name, cnn, width] of [
    ['2_-2', 'Balance', 2644000, 3.2],
    ['-3_-2', 'Burgoyne', 3372000, 3.36],
    ['-4_-3', 'Morrell', 9380000, 2.59],
  ]) {
    const rows = tile(key).roads.filter(([n]) => name === n)
    assert.equal(rows.length, 1)
    assert.equal(rows[0][1], width)
    assert.equal(sidewalkStreet(name, width), true)
    assert.ok(!traffic.some(r => r[0] === cnn))
    const other = [[name, 9, [[0, 1], [0, 2]]]]
    assert.deepEqual(streets.routes('test', other), other)
  }
})

test('The four Hyde crossings and the north Larkin crossing have yellow bars on both Pacific tiles', () => {
  for (const [col, cx, cz, count] of [[-3, -733.51, -501.11, 4], [-4, -880.25, -508.34, 1]]) {
    for (const row of [-2, -3]) {
      const r = count === 4 ? 12 : 1
      const paint = tile(col+'_'+row).details.paint.filter(([a,b,c,d]) => Math.abs((a+c)/2-cx)<r && Math.abs((b+d)/2-cz)<r)
      assert.equal(paint.length, count)
      for (const mark of paint) {
        const bars = new Set()
        paintCrossings({
          save() {}, restore() {}, translate() {}, rotate() {},
          fillRect(x) { assert.equal(this.fillStyle, '#eabb56'); bars.add(x) },
        }, { paint: [mark] })
        assert.ok(bars.size >= 8)
      }
    }
  }
})

test('Projecting roofs leave the surveyed walk clear without moving rear walls or changing registration indices', () => {
  let adjusted = 0
  for (const lot of read('-3_-2').b) {
    const fit = hydePlan(lot)
    if (!fit) continue
    adjusted++
    assert.equal(fit.p.length, lot.p.length)
    assert.equal(hydePlan({ ...lot, p: lot.p.slice(1) }), undefined)
    const east = lot.id === '0061466' ? -616.3 : -724.55
    fit.p.forEach(([x,z], i) => {
      assert.ok(x >= east)
      assert.equal(z, lot.p[i][1])
      if (lot.p[i][0] > east + 0.3) assert.equal(x, lot.p[i][0])
    })
  }
  assert.equal(adjusted, 10)
})
