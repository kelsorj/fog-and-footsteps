import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stairways } from '../src/stairways.ts'

const { paths } = JSON.parse(readFileSync('public/world/street-detail.json'))

function capture(lines, x, z) {
  const shapes = { box: [], post: [], rod: [] }
  const batch = { at: (u, v) => u * 0.33 + v * 0.05 }
  for (const key in shapes) batch[key] = (...args) => shapes[key].push(args)
  stairways(batch, lines, x, z)
  return shapes
}

test('Moraga mosaic has twelve separate flights, 163 treads, and seven bands per riser', () => {
  const steps = paths.filter(([name, , [[x]], kind]) => name === 'Moraga St' && x < -6000 && kind === 'steps')
  assert.equal(steps.length, 12)
  const { box } = capture(steps, -6250, 3000)
  assert.equal(box.filter((b) => b[4] > 0.2).length, 163)
  assert.equal(box.filter((b) => b[4] < 0.1).length, 163 * 7)
})

test('stair tiles split a flight without resetting its spacing or placing steps on a landing', () => {
  const lines = [
    [
      'Flight',
      2,
      [
        [245, 30],
        [255, 30],
      ],
      'steps',
    ],
    [
      'Landing',
      2,
      [
        [240, 30],
        [245, 30],
      ],
      'footway',
    ],
  ]
  const west = capture(lines, 0, 0),
    east = capture(lines, 250, 0)
  const steps = [...west.box, ...east.box]
  assert.equal(steps.length, 31)
  assert.equal(west.rod.length + east.rod.length, 14)
  for (const [i, [, x, y, z]] of steps.entries()) {
    assert.ok(Math.abs(x - 245 - ((i + 0.5) * 10) / 31) < 1e-6)
    assert.ok(Number.isFinite(y))
    assert.equal(z, 30)
  }
})

test('both Telegraph Hill turns extend outside the survey strip', () => {
  for (const [label, x, z] of [
    ['Filbert Steps', 672.9, -1017.3],
    ['Greenwich Steps', 658.5, -1131],
  ]) {
    assert.ok(
      paths.some(
        ([name, , line, kind]) =>
          name === label && kind === 'steps' && line.some(([a, b]) => Math.hypot(x - a, z - b) < 0.2),
      ),
    )
  }
  assert.ok(!paths.some(([name]) => name === 'Golding Ln'))
})
