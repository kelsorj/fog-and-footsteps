import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { StreetDetail } from '../src/streetDetail.ts'
import surveyed from '../src/carriageways.json' with { type: 'json' }

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))
const map = new StreetDetail(read('street-detail'), {})

test('Measured streets reach every neighboring stream tile and keep both junctions', () => {
  const runs = new Map()
  for (const [name, , a, b] of surveyed) {
    for (const [width, path, span, mid] of [a, b]) {
      runs.set(JSON.stringify([name, width, path]), [name, span, [path[0], ...mid, path[3]]])
    }
  }
  const found = new Set()
  for (const key of read('index').tiles) {
    const original = read(key).r
    const matches = original.map((r) => JSON.stringify(r)).filter((r) => runs.has(r))
    if (!matches.length) continue
    const rendered = map.tile(key, original).roads.map((r) => JSON.stringify(r))
    for (const r of matches) {
      assert.ok(rendered.includes(JSON.stringify(runs.get(r))), key + ' ' + r)
      assert.ok(!rendered.includes(r))
      found.add(r)
    }
  }
  assert.equal(found.size, 2 * surveyed.length)
  assert.ok(surveyed.length >= 167)
})

test('A changed turn, name or width cannot inherit a stale curb fit', () => {
  const [name, , [width, path]] = surveyed.find(([name]) => name === 'Lombard')
  const altered = structuredClone(path)
  altered[2][1] += 0.1
  const original = [
    [name, width, altered],
    [name, width + 1, path],
    ['Other', width, path],
  ]
  assert.deepEqual(map.tile('sample', original).roads, original)
})
