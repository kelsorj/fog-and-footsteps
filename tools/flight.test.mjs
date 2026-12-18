import test from 'node:test'
import assert from 'node:assert/strict'
import { direction, flightSpeed, overheadHeight } from '../src/flight.ts'

test('flight follows the orbit heading and keeps diagonal speed uniform', () => {
  assert.deepEqual(direction(1, 0, 0), { x: 1, z: 0 })
  assert.deepEqual(direction(0, 0, 0), { x: 0, z: 0 })
  const right = direction(0, 1, Math.PI / 2)
  assert.ok(Math.abs(right.x + 1) < 1e-9 && Math.abs(right.z) < 1e-9)
  const diagonal = direction(1, -1, Math.PI / 4)
  assert.ok(Math.abs(diagonal.x - 1) < 1e-9 && Math.abs(diagonal.z) < 1e-9)
})

test('flight accelerates with altitude, triples on Shift and has a speed limit', () => {
  const low = overheadHeight(0.28, 1.6)
  const high = overheadHeight(0.78, 1.6)
  assert.ok(flightSpeed(low, false) < flightSpeed(high, false))
  assert.equal(flightSpeed(high, true), flightSpeed(high, false) * 3)
  assert.equal(flightSpeed(0, false), 12)
  assert.equal(flightSpeed(overheadHeight(2, 0.6), false), 680)
})
