import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { coverage, currentCoverage, report } from './visual-coverage.mjs'

const segment = (district, ...ids) => ({ 2: district, 10: ids.map((id) => [id]) })
const survey = {
  districts: ['North', 'South'],
  summary: { footprints: 5 },
  segments: [segment(0, '1', '2', '3'), segment(1, '4', '5')],
}
const entry = (id, finding, photo = 'a') => ({ id, finding, photo, model: 'render', note: 'observation' })

test('Alternate views, paired rechecks and aerial overlap count once per building', () => {
  const views = [
    entry('unity', 'mismatch'),
    entry('1', 'partial'),
    entry('1', 'mismatch', 'b'),
    entry('1', 'obscured', 'c'),
    { ...entry('2', 'obscured'), recheck: { photo: 'new view' } },
    { ...entry('3', 'obscured'), recheck: { model: 'second render' } },
  ]
  const aerial = [entry('1'), entry('3'), { ...entry('4'), recheck: { model: 'another roof' } }]
  const result = coverage(survey, views, aerial)
  assert.deepEqual(result, coverage(survey, views.reverse(), aerial.reverse()))
  assert.deepEqual(result.total, {
    name: 'Citywide',
    total: 5,
    compared: 4,
    remaining: 1,
    usable: 2,
    mismatch: 1,
    partial: 1,
    obscured: 1,
    overheadOnly: 1,
    overhead: 3,
    revisited: 3,
  })
  assert.equal(result.groups[0].usable, 2)
  assert.equal(result.groups[1].remaining, 1)
})

test('Reject unknown sites, duplicate assignments or comparisons, and missing evidence', () => {
  assert.throws(() => coverage(survey, [], [entry('6')]), /Unknown footprint/)
  assert.throws(
    () => coverage({ ...survey, segments: [segment(0, '1'), segment(1, '1')] }, [], []),
    /Duplicate footprint/,
  )
  const view = entry('2', 'partial')
  assert.throws(() => coverage(survey, [view, view], []), /Duplicate street/)
  assert.throws(() => coverage(survey, [], [view, view]), /Duplicate aerial/)
  assert.throws(() => coverage(survey, [{ ...view, model: '' }], []), /Incomplete/)
})

test('Neighborhood report agrees with the current logs and street index', () => {
  const result = currentCoverage()
  for (const row of [result.total, ...result.groups]) {
    assert.equal(row.compared + row.remaining, row.total)
    assert.equal(row.mismatch + row.partial, row.usable)
    assert.equal(row.usable + row.obscured + row.overheadOnly, row.compared)
  }
  assert.equal(
    report(result),
    readFileSync('docs/visual-coverage.md', 'utf8'),
    'Run npm run survey:coverage after adding comparisons',
  )
})
