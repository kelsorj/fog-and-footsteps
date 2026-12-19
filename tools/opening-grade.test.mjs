import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fitThreshold, framedEntry, windowSill } from '../src/openingGrade.ts'

function wall(at, length = 9) {
  const calls = []
  return {
    b: { at },
    x: 0,
    z: 0,
    len: length,
    dx: 1,
    dz: 0,
    calls,
    face: (...args) => calls.push(['face', ...args]),
    ledge: (...args) => calls.push(['ledge', ...args]),
  }
}

test('Uphill and downhill thresholds span both jambs and leave the glass clear', () => {
  for (const slope of [-0.24, 0, 0.24]) {
    const w = wall((x, z) => 30 + slope * x + z * 0.01)
    const fit = fitThreshold(w, 3, 30 + slope * 4.5, 33.5)
    assert.equal(fit.bay, 0)
    framedEntry(w, 1.5, fit, 0, [0, 0, 1, 1])
    const [, , , mid, , height] = w.calls[0]
    for (const x of [0.82, 1.5, 2.18]) {
      const terrain = w.b.at(x, 0.15)
      assert.ok(mid - height / 2 < terrain)
      assert.ok(fit.sill > terrain)
      assert.ok(w.calls[3][1] === 'glass' && w.calls[3][4] > terrain)
    }
    assert.ok(fit.sill + fit.height + 0.12 < 33.5)
  }
})

test('Keep the door off party walls and vertical drops, and find headroom further along a slope', () => {
  const w = wall((x) => (x < 3 ? 3 : 0))
  assert.equal(fitThreshold(w, 3, 0, 3).bay, 1)
  assert.equal(fitThreshold(w, 3, 0, 3, new Float64Array([-1, 4, -1])).bay, 2)
  assert.equal(fitThreshold(w, 3, 0, 3, new Float64Array([1, -1, -1])), undefined)
  assert.equal(fitThreshold(w, 3, 0, 2.1), undefined)
  assert.equal(
    fitThreshold(
      wall((x) => x * 0.4),
      3,
      0,
      20,
    ),
    undefined,
  )
  assert.equal(
    fitThreshold(
      wall(() => Number.NaN),
      3,
      0,
      20,
    ),
    undefined,
  )
})

test('Window trim clears the high end and center of its span on a rotated wall', () => {
  const w = { ...wall((x, z) => z + x), dx: 0, dz: 1 }
  const bottom = windowSill(w, 2, 1.8, 1)
  assert.ok(Math.abs(bottom - (2 + 1.005 - 0.15 + 0.18)) < 1e-6)
  assert.equal(windowSill(w, 2, 1.8, 4), 4)
  assert.equal(
    windowSill(
      wall((x) => (x === 2 ? 8 : 0)),
      2,
      1.8,
      1,
    ),
    8.18,
  )
})

test('Short outbuildings can have a service entrance without creating low doors upstairs', () => {
  const low = wall(() => 0)
  assert.equal(fitThreshold(low, 3, 0, 2), undefined)
  const fit = fitThreshold(low, 3, 0, 2, undefined, true)
  assert.equal(fit.half, 0.5)
  assert.ok(fit.height >= 1.7 && fit.sill + fit.height + 0.115 < 2)
  assert.equal(fitThreshold(low, 3, 0, 1.9, undefined, true), undefined)
  assert.equal(fitThreshold(low, 3, 0, 3, undefined, true).half, 0.68)
  assert.equal(fitThreshold(wall(x => x * 0.32), 3, 0, 3).half, 0.5)
})

test('A ridge under the outer quarter of a window does not swallow its trim', () => {
  const ridge = wall(x => 1.2 - Math.abs(x - 2.75) * 0.3)
  assert.equal(windowSill(ridge, 2, 1.79, 1.22), 1.38)
})
