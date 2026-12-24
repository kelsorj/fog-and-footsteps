import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stairways } from '../src/stairways.ts'
import { StreetDetail } from '../src/streetDetail.ts'

const data = JSON.parse(readFileSync('public/world/street-detail.json'))
const { paths } = data

function capture(lines, x, z, roads) {
  const shapes = { box: [], post: [], rod: [] }
  const batch = { at: (u, v) => u * 0.33 + v * 0.05 }
  for (const key in shapes) batch[key] = (...args) => shapes[key].push(args)
  stairways(batch, lines, x, z, roads)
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

test('a road splitting a flight cuts both handrails without changing the underlying walking path', () => {
  const line = [[20, 50], [75, 50]]
  const paths = [['Steps', 2, line, 'steps']]
  const roads = [['Across', 10, [[50, 12], [50, 50], [50, 92]]]]
  const { box, post, rod } = capture(paths, 0, 0, roads)
  assert.deepEqual(line, [[20, 50], [75, 50]])
  for (const shapes of [box, post]) {
    assert.ok(shapes.some(([, x]) => x < 44))
    assert.ok(shapes.some(([, x]) => x > 56))
    assert.ok(shapes.every(([, x]) => Math.abs(x - 50) >= 6))
  }
  assert.ok(rod.length > 0)
  assert.ok(rod.every(([, [x], [u]]) => Math.max(x, u) < 44 || Math.min(x, u) > 56))
})

test('citywide stair treads and rail posts remain outside the road surface', () => {
  const map = new StreetDetail(data, {})
  const seen = new Set()
  let treads = 0
  for (const flight of paths) {
    if (flight[3] !== 'steps') continue
    const xs = flight[2].map(([x]) => x)
    const zs = flight[2].map(([, z]) => z)
    for (let i = Math.floor(Math.min(...xs) / 250); i <= Math.floor(Math.max(...xs) / 250); i++) {
      for (let j = Math.floor(Math.min(...zs) / 250); j <= Math.floor(Math.max(...zs) / 250); j++) {
        const key = i + '_' + j
        if (seen.has(key)) continue
        seen.add(key)
        const { roads, details } = map.tile(key, JSON.parse(readFileSync('public/world/' + key + '.json')).r)
        if (!details) continue
        const { box, post } = capture(details.paths, i * 250, j * 250, roads)
        treads += box.filter((b) => b[4] > 0.13).length
        for (const [name, width, p] of roads) {
          for (let k = 1; k < p.length; k++) {
            const [a, b] = p[k - 1], dx = p[k][0] - a, dz = p[k][1] - b
            const length = Math.hypot(dx, dz)
            if (!length) continue
            for (const shapes of [post, box]) {
              for (const [, x, , z] of shapes) {
                const along = ((x - a) * dx + (z - b) * dz) / length
                if (along < -width / 2 || along > length + width / 2) continue
                const across = ((x - a) * dz - (z - b) * dx) / length
                if (Math.abs(across) >= width / 2) continue
                assert.ok(Math.hypot(across, Math.max(0, -along, along - length)) >= width / 2,
                  name + ' at ' + x + ', ' + z)
              }
            }
          }
        }
      }
    }
  }
  assert.ok(treads > 18000, 'preserve stair runs outside street crossings')
})
