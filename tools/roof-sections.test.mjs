import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { roofSections, roofTone } from '../src/roofTones.ts'

const read = (file) => JSON.parse(readFileSync(file))
const data = read('public/world/roof-sections.json')
const outline = [
  [0, 0],
  [4, 0],
  [4, 10],
  [0, 10],
]
const split = [0, 0, 4, 1, 0.3, 3, 0.7, 0xeeeeee, 0x555555]

test('Two roof finishes meet on the closing edge with the surveyed tint on each side', () => {
  const [first, second] = roofSections(outline, split)
  assert.deepEqual(first.ring, [
    [4, 3],
    [4, 10],
    [0, 10],
    [0, 3],
  ])
  assert.deepEqual(second.ring, [
    [0, 3],
    [0, 0],
    [4, 0],
    [4, 3],
  ])
  assert.equal(first.ring[0], second.ring.at(-1))
  const tones = new Uint32Array([1, split[7], 2, split[8]])
  assert.deepEqual(first.tone, roofTone(tones, '1', 0))
  assert.deepEqual(second.tone, roofTone(tones, '2', 0))
})

test('Stale, degenerate and malformed seam records fall back to the existing roof', () => {
  for (const record of [
    null,
    {},
    [],
    split.slice(1),
    ...[
      [0, 1],
      [1, 1],
      [2, 5],
      [3, -1],
      [3, 1.5],
      [4, 0],
      [4, 1],
      [5, 1],
      [5, 4],
      [6, NaN],
      [6, -1],
      [7, 0],
      [8, 0x1000000],
      [8, '123'],
    ].map(([i, bad]) => split.with(i, bad)),
  ]) {
    assert.equal(roofSections(outline, record), undefined)
  }
})

function area(ring) {
  let twice = 0
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i],
      [a, b] = ring[(i + 1) % ring.length]
    twice += x * b - z * a
  }
  return twice / 2
}

test('Every installed seam preserves the full footprint and its winding, without changing pitched roofs', () => {
  const { results, candidates } = read('docs/roof-sections.json')
  const profiles = read('public/world/roof-profiles.json')
  assert.equal(
    Object.values(results).reduce((a, b) => a + b, 0),
    candidates,
  )
  assert.equal(Object.keys(data).length, results.accepted)
  assert.ok(results.accepted > 0 && results['uncertain in wider view'] > 0)
  const seen = new Set()
  for (const key of read('public/world/index.json').tiles) {
    for (const { id, p } of read('public/world/' + key + '.json').b) {
      if (!(id in data)) continue
      assert.ok(!(id in profiles) && !seen.has(id), id)
      seen.add(id)
      const original = structuredClone(p)
      const pieces = roofSections(p, data[id])
      assert.equal(pieces?.length, 2, id)
      assert.deepEqual(p, original)
      const [a, b] = pieces.map(({ ring }) => area(ring))
      assert.ok(a * b > 0 && Math.abs(a + b - area(p)) < 1e-6, id)
      assert.notDeepEqual(pieces[0].tone, pieces[1].tone, id)
    }
  }
  assert.equal(seen.size, results.accepted)
})

test('The rendered comparison covers each installed roof on reserved sample points', () => {
  const report = read('docs/roof-section-comparison.json')
  assert.deepEqual(Object.keys(report.results).sort(), Object.keys(data).sort())
  const rows = Object.values(report.results)
  assert.equal(report.buildings, rows.length)
  assert.equal(rows.reduce((n, [count]) => n + count, 0), report.samples)
  assert.equal(rows.filter(([, before, after]) => before > after).length, report.improved)
  assert.ok(report.improved === rows.length && rows.every(([count]) => count >= 24))
})
