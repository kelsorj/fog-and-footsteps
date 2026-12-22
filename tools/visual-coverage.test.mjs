import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { coverage, currentCoverage, report, screenCoverage } from './visual-coverage.mjs'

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
    verified: 0,
    streetOutstanding: 5,
    compared: 4,
    unseen: 1,
    usable: 2,
    mismatch: 1,
    partial: 1,
    obscured: 1,
    overheadOnly: 1,
    overhead: 3,
    revisited: 3,
  })
  assert.equal(result.groups[0].usable, 2)
  assert.equal(result.groups[1].unseen, 1)
  assert.match(report(result), /Citywide [|] 5 [|] 0 [|] 0.00% [|] 5 [|] 2 [|] 1 [|] 1 [|] 1 [|]/)
})

test('Only five documented exterior checks tied to a distinct street render count', () => {
  const evidence = {
    use: 'Residential parcel with garage', roof: 'Flat roof above two levels', doors: 'Entry to the right',
    windows: 'Bay with white trim', access: 'Open driveway', inspected: '2026-12-20', render: 'd'.repeat(64),
  }
  const view = {
    ...entry('1', 'mismatch', 'a'.repeat(64)), source: 'b'.repeat(64), model: 'c'.repeat(64), date: '2023-04-14',
    recheck: { revision: 'v1', model: evidence.render, note: 'Corrected', verification: evidence },
  }
  const testCoverage = (v) => coverage(survey, [v, entry('1', 'obscured')], [entry('1')])
  assert.equal(testCoverage(view).total.verified, 1)
  assert.equal(testCoverage(view).total.streetOutstanding, 4)
  assert.equal(testCoverage(view).groups[0].verified, 1)
  const registration = { source: view.source, x: 1, z: 2, yaw: 0.1 }
  const alignedBaseline = { source: view.source, date: view.date, photo: 'f'.repeat(64), model: '1'.repeat(64), yaw: 0.1 }
  const aligned = (overrides) => testCoverage({ ...view, recheck: { ...view.recheck, registration, alignedBaseline, ...overrides } })
  assert.equal(aligned({}).total.verified, 1)
  assert.equal(aligned({ registration: { ...registration, zoom: 2.5 } }).total.verified, 1)
  for (const zoom of [NaN, Infinity, 0, 4.01, '2'])
    assert.throws(() => aligned({ registration: { ...registration, zoom } }), /Invalid street verification/)
  assert.throws(() => aligned({ registration: { ...registration, photoYaw: NaN } }), /Invalid street verification/)
  assert.throws(() => aligned({ registration: { ...registration, source: '2'.repeat(64) } }), /Invalid street verification/)
  assert.throws(() => aligned({ alignedBaseline: { ...alignedBaseline, yaw: 0.3 } }), /Invalid street verification/)
  assert.throws(() => aligned({ alignedBaseline: { ...alignedBaseline, model: evidence.render } }), /Invalid street verification/)
  assert.equal(coverage(survey, [], [view]).total.verified, 0)
  assert.throws(() => testCoverage({ ...view, finding: 'obscured' }), /Invalid street verification/)
  for (const bad of [{ access: '' }, { use: evidence.doors }, { inspected: '2022-01-01' }, { render: view.model }]) {
    const recheck = { ...view.recheck, verification: { ...evidence, ...bad } }
    assert.throws(() => testCoverage({ ...view, recheck }), /Invalid street verification/)
  }
  assert.throws(() => coverage(survey, [view, { ...view, photo: 'e'.repeat(64) }], []), /Duplicate street verification/)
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

test('The screen covers the full index and keeps inconclusive samples separate', () => {
  const findings = ['small', 'pattern difference', 'exposure/green', 'tone difference', 'below thresholds']
  const rows = findings.map((f, i) => [
    String(i + 1), 24, i ? 22 : 3, 0, 0, 0, 0, 0, f, 'a'.repeat(64), 10, 7, 8, 6, 'b'.repeat(64),
  ])
  const counts = Object.fromEntries(findings.map(f => [f, 1]))
  const check = rows => screenCoverage(survey, { rows, counts }, new Set(['1', '2']))
  assert.deepEqual(check(rows), { flagged: 2, below: 1, uncertain: 2, unseenUncertain: 1 })
  assert.throws(() => check(rows.slice(1)), /Missing roof/)
  assert.throws(() => check([...rows, rows[0]]), /duplicate roof/)
  assert.throws(() => check([['bad']]), /Unknown/)
  assert.throws(() => check([rows[0].with(2, 21)]), /sample size/)
  assert.throws(() => check([rows[0].with(13, 9)]), /Invalid edge/)
  assert.throws(() => check([rows[0].with(10, 7)]), /Invalid edge/)
})

test('Neighborhood report agrees with the current logs and street index', () => {
  const result = currentCoverage()
  const { flagged, below, uncertain } = result.screen
  assert.equal(flagged + below + uncertain, result.total.total)
  for (const row of [result.total, ...result.groups]) {
    assert.ok(row.verified <= row.usable)
    assert.equal(row.compared + row.unseen, row.total)
    assert.equal(row.verified + row.streetOutstanding, row.total)
    assert.equal(row.mismatch + row.partial, row.usable)
    assert.equal(row.usable + row.obscured + row.overheadOnly, row.compared)
  }
  assert.equal(
    report(result),
    readFileSync('docs/visual-coverage.md', 'utf8'),
    'Run npm run survey:coverage after adding comparisons',
  )
})

test('Aligned block cameras match the indexed sources and game rechecks', () => {
  const views = JSON.parse(readFileSync('src/registeredViews.json'))
  const { entries } = JSON.parse(readFileSync('docs/visual-audit.json'))
  const found = new Set()
  for (const { id, source, yaw, recheck } of entries) {
    if (!recheck?.registration) continue
    const pose = views[id]
    if (pose.ref.startsWith('registered/')) assert.equal(pose.ref, 'registered/' + id)
    else assert.match(pose.ref, /^(?:[0-9]{7}(?:\/[1-3])?|side\/[0-9]+\/[01]\/[0-9]+)$/)
    if (pose.levelCamera) assert.equal(pose.ref, 'registered/' + id)
    if (pose.originalGPS) {
      assert.equal(pose.ref, 'registered/' + id)
      assert.equal(recheck.verification, undefined, 'Displaced camera must remain partial')
    }
    assert.equal(pose.source, source)
    assert.equal(pose.yaw, recheck.alignedBaseline?.yaw ?? yaw)
    if (pose.zoom !== undefined) assert.ok(Number.isFinite(pose.zoom) && pose.zoom >= 1 && pose.zoom <= 4)
    if (pose.photoYaw !== undefined) assert.ok(Number.isFinite(pose.photoYaw))
    for (const k of ['x', 'z', 'yaw', 'photoYaw', 'lowRise', 'zoom', 'source']) assert.equal(pose[k], recheck.registration[k])
    assert.ok(!found.has(id))
    found.add(id)
  }
  assert.deepEqual(found, new Set(Object.keys(views)))
})
