import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  skylinePlan,
  sites,
  salesforceRing,
  skylineLots,
  skylineProxy,
  replacesFacade,
  entranceSteps,
} from '../src/skylineSite.ts'
import survey from '../src/skyline.json' with { type: 'json' }

test('the persistent skyline only removes its original proxy boxes', () => {
  const read = (name) => readFileSync('public/world/' + name)
  const { grid, tiles } = JSON.parse(read('index.json'))
  const data = new Uint16Array(new Uint8Array(read('skyline.bin')).buffer)
  let cursor = 2 + data[1]
  const found = new Set()
  const source = new Map(survey.map((b) => [b.id, b]))
  for (const [i, tile] of tiles.entries()) {
    const [tx, tz] = tile.split('_').map(Number)
    if (tx < 0 || tx >= 7 || tz < -5 || tz >= 5) {
      cursor += 7 * data[i + 2]
      continue
    }
    for (const { id, p } of JSON.parse(read(tile + '.json')).b) {
      const x = grid[0] + data[cursor] / 4,
        z = grid[1] + data[cursor + 1] / 4
      assert.equal(skylineProxy(x, z), skylineLots.has(id), id)
      if (skylineLots.has(id)) {
        assert.deepEqual(source.get(id).p, p)
        found.add(id)
      }
      cursor += 7
    }
  }
  assert.deepEqual(found, skylineLots)
})

test('model and landing heights share a terrain datum independent of the old median roof', () => {
  const lots = skylinePlan({ at: () => 5 })
  for (const { id, height } of Object.values(sites)) {
    assert.equal(lots.get(id).top, 5 + height)
    assert.ok(replacesFacade(id))
  }
  for (const id of ['0007679', '0000060', '0001035', '0001104', '0000909', '0000633']) {
    assert.ok(skylineLots.has(id) && replacesFacade(id) && !lots.has(id))
  }
  const office = lots.get('0001244')
  assert.ok(!replacesFacade(office.id))
  assert.ok(office.peak > 0 && office.peak <= 23)
  assert.ok([...lots.values()].every((b) => b.top > b.base && b.peak >= 0 && b.peak <= 23))
})

test('Salesforce tapers in all directions and Coit steps are climbable', () => {
  const { x, z } = sites.salesforce
  const radii = (t) => salesforceRing(t).map(([a, c]) => Math.hypot(x - a, z - c))
  const base = radii(0),
    middle = radii(0.6),
    top = radii(1)
  assert.ok(Math.abs(2 * Math.min(...base) - 51) < 0.01)
  assert.ok(top.every((r, i) => r < middle[i] && middle[i] < base[i]))
  assert.ok(Math.max(...top) / Math.min(...top) < 1.03)
  const steps = entranceSteps(91)
  for (let i = 1; i < steps.length; i++) {
    const rise = steps[i - 1][1] - steps[i][1]
    assert.ok(rise > 0 && rise < 0.24)
  }
})
