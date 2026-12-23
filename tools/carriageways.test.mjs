import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { StreetDetail } from '../src/streetDetail.ts'
import { curbMesh } from '../src/curbs.ts'
import surveyed from '../src/carriageways.json' with { type: 'json' }
import fits from '../src/curbFits.json' with { type: 'json' }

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

test('Single and split curb fits replace every tile copy, only on an exact source match', () => {
  const expected = new Map()
  for (const [name, w, p, span, q] of fits) {
    const key = JSON.stringify([name, w, p])
    assert.ok(!expected.has(key))
    expected.set(key, JSON.stringify(q ? [name, span, q, 1] : [name, span, p]))
    const stale = [[name, w + 0.01, p]]
    assert.deepEqual(map.tile('sample', stale).roads, stale)
  }
  const found = new Set()
  for (const key of read('index').tiles) {
    const original = read(key).r
    const matches = original.map((r) => JSON.stringify(r)).filter((k) => expected.has(k))
    if (!matches.length) continue
    const rendered = new Set(map.tile(key, original).roads.map((r) => JSON.stringify(r)))
    for (const source of matches) {
      assert.ok(rendered.has(expected.get(source)), key + ' ' + source)
      assert.ok(!rendered.has(source))
      found.add(source)
    }
  }
  assert.equal(found.size, fits.length)
})

test('Guerrero has raised walks on both sides of 14th and across the southern tile seam', () => {
  for (const key of ['-7_9', '-8_9', '-8_10']) {
    const [x, z] = key.split('_').map((n) => 250 * n)
    const { roads, details } = map.tile(key, read(key).r)
    const { positions } = curbMesh(
      x,
      z,
      roads,
      details,
      () => {},
      () => 0,
    )
    const raised = new Set()
    for (let i = 0; i < positions.length; i += 3) {
      if (positions[i + 1] > 0.12) raised.add([positions[i], positions[i + 2]].join())
    }
    const points =
      key === '-7_9'
        ? [
            [-1732, 2380],
            [-1738, 2460],
          ]
        : key === '-8_9'
          ? [
              [-1752, 2380],
              [-1759, 2460],
              [-1762, 2500],
            ]
          : [[-1762, 2500]]
    for (const p of points) assert.ok(raised.has(p.join()), key + ' missing sidewalk at ' + p)
  }
})

test('Traffic follows the fitted Guerrero arms and still connects to Brosnan and Clinton Park', () => {
  const rows = new Map(read('car-roads').map((r) => [r[0], r]))
  const sections = fits.filter(([name]) => name === 'Guerrero')
  for (const id of [6575101, 6575102, 6575103, 6575201, 6575202, 6576102, 6576103, 6576201]) {
    const [, , w, p, spaces] = rows.get(id)
    const section = sections.find(
      ([, , , , q]) => q.join() === p.join() || q.join() === [...p].reverse().join(),
    )
    assert.equal(w, -section[3])
    assert.ok(
      spaces.every((station) => station > 0),
      'no parking against the median',
    )
  }
  for (const [incoming, outgoing, sideStreet] of [
    [6575103, 6575102, 3238000],
    [6575102, 6575101, 4209000],
    [6575201, 6575202, 4210000],
  ]) {
    const junction = rows.get(incoming)[3].at(-1)
    assert.deepEqual(rows.get(outgoing)[3][0], junction)
    assert.ok(rows.get(sideStreet)[3].some((point) => point.join() === junction.join()))
  }
})
