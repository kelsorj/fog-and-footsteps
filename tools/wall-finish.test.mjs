import { test } from 'node:test'
import assert from 'node:assert/strict'
import { blendWallFinish } from '../src/wallFinish.ts'

function panel(w = 32, h = 50) {
  const pixels = new Uint8ClampedArray(w * h * 4)
  const fill = new Uint8ClampedArray(pixels.length).fill(110)
  const at = (x, y) => (y * w + x) * 4
  for (let x = 0; x < w; x++) {
    const color = x < w / 2 ? 20 : 200
    for (let y = 0; y < h; y++) {
      pixels.set([color, color, color, 255], at(x, y))
    }
  }
  const cut = (x, y) => pixels.set([255, 0, 0, 0], at(x, y))
  const run = (height = 6, exclude) => blendWallFinish(pixels, fill, w, h, height, exclude)
  return { pixels, fill, at, cut, run }
}

test('Vehicle gaps continue dark and light jambs at grade without repainting the original opaque pixels', () => {
  const { pixels, at, cut, run } = panel()
  for (let x = 0; x < 32; x++) for (let y = 39; y < 50; y++) cut(x, y)
  const before = pixels.slice()
  assert.equal(run(), 11 * 32)
  assert.deepEqual(pixels.slice(0, at(0, 39)), before.slice(0, at(0, 39)))
  for (let y = 39; y < 50; y++) {
    assert.ok(pixels[at(4, y)] < 90)
    assert.ok(pixels[at(27, y)] > 130)
    for (let x = 0; x < 32; x++) {
      const k = at(x, y)
      assert.equal(pixels[k + 3], 255)
      assert.equal(pixels[k], pixels[k + 1], 'Hidden red samples stay out of the result')
    }
  }
  const after = pixels.slice()
  assert.equal(run(), 0)
  assert.deepEqual(pixels, after)
})

test('Upper holes, tall gaps and masked color sources use only diffuse interpolation', () => {
  const { pixels, fill, at, cut, run } = panel()
  cut(2, 1)
  cut(5, 14)
  const excluded = new Uint8ClampedArray(pixels.length)
  for (let y = 0; y < 50; y++) {
    cut(10, y)
    if (y >= 26) cut(12, y)
    if (y >= 42) cut(25, y)
  }
  excluded[at(25, 40) + 3] = 255
  assert.equal(run(6, excluded), 84)
  for (const [x, y] of [
    [2, 1],
    [5, 14],
    [10, 35],
    [12, 49],
    [25, 43],
  ]) {
    const k = at(x, y)
    assert.ok(Math.abs(pixels[k] - fill[k]) <= 5)
    assert.equal(pixels[k + 3], 255)
  }
})

test('Metre cap protects high walls, and invalid inputs leave the image unchanged', () => {
  const { pixels, at, cut, run } = panel()
  for (let y = 42; y < 50; y++) cut(22, y)
  const before = pixels.slice()
  for (const bad of [0, -5, NaN, Infinity]) assert.equal(run(bad), 0)
  assert.equal(blendWallFinish(pixels, new Uint8ClampedArray(0), 32, 50, 6), 0)
  assert.deepEqual(pixels, before)
  assert.equal(run(24), 8)
  assert.ok(Math.abs(pixels[at(22, 47)] - 110) <= 5)
  const small = panel(1, 2)
  small.cut(0, 1)
  assert.equal(small.run(), 1)
  assert.ok(Math.abs(small.pixels[4] - 110) <= 5)
})
