import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stocktonGrade } from '../src/stocktonGrade.ts'

// Use the same grid origin and resolution as the city, with only the
// immediate surroundings loaded. Keep the low area behind the sidewalk.
function patch() {
  const raw = readFileSync('public/world/relief.bin')
  const width = 7, height = 21
  const values = Float32Array.from({length: width * height}, (_, i) =>
    raw.readInt16LE(2 * ((750 + Math.floor(i / width)) * 3001 + 2028 + i % width)) / 100)
  const info = [140, -500, width, height, 5]
  const sample = (x, z) => values[(z + 500) / 5 * width + (x - 140) / 5]
  return { values, info, width: 30, depth: 100, sample }
}

test('Stockton keeps the uphill pavement and recessed shops above the sunken court', () => {
  const terrain = patch(), { sample } = terrain
  assert.ok(sample(155,-440) < sample(150,-440) - 1)
  stocktonGrade(terrain)
  for (let z = -495; z <= -410; z += 5) {
    const rise = sample(155,z) - sample(150,z)
    assert.ok(rise > -0.03 && rise <= 0.31, String(z))
    assert.ok(Math.abs(sample(155,z) - sample(155,z - 5)) < 0.3)
    if (z >= -440) assert.ok(Math.abs(sample(155,z) - sample(160,z)) < (z === -410 ? 0.42 : 0.1))
  }
  assert.ok(Math.abs(sample(155,-440) - 30.79) < 0.02)
  assert.ok(Math.abs(sample(155,-415) - 31.76) < 0.02)
})

test('Stockton leaves the courtyard, cross streets and opposite side unchanged', () => {
  const a = patch(), b = patch()
  stocktonGrade(a)
  for (let z = -500; z <= -400; z += 5)
    for (let x = 140; x <= 170; x += 5) {
      if (x >= 150 && x <= (z >= -440 ? 160 : 155) && z >= -495 && z <= -410) continue
      assert.equal(a.sample(x,z), b.sample(x,z))
    }
  stocktonGrade(b)
  stocktonGrade(b)
  assert.deepEqual(a.values, b.values)
})
