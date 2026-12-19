import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { blockingRoofs } from '../src/wallClearance.ts'

const row = (id, edge, left, right, height) =>
  [id * 256 + edge, (height * 10 << 20) | (Math.round(1023 * right) << 10) | Math.round(1023 * left)]

test('A neighboring wall hides only the affected bays and leaves upstairs glass exposed', () => {
  const data = new Uint32Array([
    ...row(42, 1, 0, 1, 55), ...row(42, 2, 0, 0.25, 41),
    ...row(42, 2, 0.5, 1, 43), ...row(42, 2, 0.75, 1, 47),
    ...row(9000078, 251, 0.96, 1, 311.1),
  ])
  const limits = blockingRoofs(data, '0000042', 2, 4)
  assert.deepEqual([...limits], [41, -Infinity, 43, 47])
  assert.deepEqual(Array.from(limits, h => 42 < h), [false, false, true, true])
  assert.equal(blockingRoofs(data, '9000078', 251, 3)[2], -Infinity)
  assert.equal(blockingRoofs(data, '9000078', 251, 24)[23], 311.1)
  assert.equal(blockingRoofs(data, '0000042', 3, 1), undefined)
  assert.equal(blockingRoofs(data, 'custom', 0, 2), undefined)
  assert.equal(blockingRoofs(new Uint32Array(), '0000042', 2, 1), undefined)
})

test('The binary wall index matches the citywide clearance scan', () => {
  const values = new Uint32Array(new Uint8Array(readFileSync('public/world/wall-clearance.bin')).buffer)
  const summary = JSON.parse(readFileSync('docs/wall-clearance.json'))
  assert.equal(values.length, 2 * summary.spans)
  let lots = 0, walls = 0, last = -1
  for (let j = 0; j < values.length; j += 2) {
    const key = values[j], packed = values[j + 1]
    assert.ok(key >= last)
    if (key !== last) walls++
    if (j === 0 || (key >>> 8) !== (last >>> 8)) lots++
    assert.ok((packed & 1023) < ((packed >>> 10) & 1023))
    last = key
  }
  assert.equal(lots, summary.buildingsWithBlockedSpans)
  assert.equal(walls, summary.walls)
  assert.ok(lots > 100000)
})
