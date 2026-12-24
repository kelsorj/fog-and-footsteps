import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile, stat } from 'node:fs/promises'
import {
  plazaOutline,
  platformLanes,
  terminalDrive,
  terminalOpenings,
  oceanPoint,
  ways,
} from '../src/unityLayout.ts'
import {
  sites,
  modelRevision,
  reviewProgress,
  lastReview,
  checks,
  validReview,
  buildingStatus,
} from '../src/buildingReview.ts'

const station = sites[0]
test('Visual comparisons are traceable observations, separate from review decisions', async () => {
  const { entries } = JSON.parse(await readFile('docs/visual-audit.json'))
  const gallery = JSON.parse(await readFile('public/ocean/views.json'))
  const digest = (bytes) => createHash('sha256').update(bytes).digest('hex')
  const seen = new Set()
  const directions = new Set()
  const crops = new Set()
  for (const entry of entries) {
    const { id, view, finding, note, recheck } = entry
    // Several buildings have a second, separately aimed crop from the same
    // panorama. Each observation must have both a distinct crop and bearing.
    const panorama = id + '/' + entry.source
    const key = view ? id + '/' + view : panorama + '/' + entry.photo
    if (!Object.hasOwn(gallery, view)) {
      const crop = panorama + '/' + entry.photo
      assert.ok(!crops.has(crop), crop)
      crops.add(crop)
      const pose = panorama + '/' + entry.yaw
      assert.ok(!directions.has(pose), pose)
      directions.add(pose)
    }
    assert.ok(!seen.has(key), key)
    seen.add(key)
    assert.ok(['mismatch', 'partial', 'obscured'].includes(finding) && note.trim())
    for (const observation of [entry, recheck].filter(Boolean)) {
      assert.equal(validReview(observation), false)
      assert.ok(!('status' in observation || 'passed' in observation))
      assert.match(observation.model, /^[a-f0-9]{64}$/)
      if (observation === entry || observation.photo) {
        assert.match(observation.photo, /^[a-f0-9]{64}$/)
        assert.match(observation.source, /^[a-f0-9]{64}$/)
        assert.match(observation.date, /^\d{4}-\d{2}-\d{2}$/)
      }
    }
    if (!view) continue
    // Other street surveys use human-readable labels instead of Ocean asset keys.
    if (!Object.hasOwn(gallery, view)) {
      assert.match(entry.segment, /^\d+$/)
      assert.ok(view.trim() && Number.isFinite(entry.yaw))
      assert.ok(!sites.some((s) => s.id === id))
      continue
    }
    assert.ok(sites.some((s) => s.id === id && Object.hasOwn(s.views, view)))
    assert.equal(entry.source, digest(gallery[view].id))
    assert.equal(entry.photo, digest(await readFile('public/ocean/' + view + '.webp')))
    if (recheck?.revision === modelRevision(id))
      assert.equal(recheck.model, digest(await readFile('public/ocean/' + view + '-model.webp')))
  }
  for (const site of sites)
    for (const view of Object.keys(site.views)) assert.ok(seen.has(site.id + '/' + view))
})

const good = (view) => ({
  site: station.id,
  view,
  status: 'verified',
  revision: modelRevision(station.id),
  time: '2026-12-18T14:00:00Z',
  passed: checks.map(() => true),
  notes: 'Checked from street',
})

test('Ocean pilot IDs resolve to survey footprints and credited, paired photographs', async () => {
  const buildings = (
    await Promise.all(
      ['-21_27', '-22_27'].map(async (k) => JSON.parse(await readFile('public/world/' + k + '.json')).b),
    )
  ).flat()
  const photos = JSON.parse(await readFile('public/ocean/views.json'))
  const ids = new Set(),
    views = new Set()
  for (const site of sites) {
    if (site.publicSpace) assert.equal(ways[site.osm], plazaOutline)
    else assert.equal(buildings.filter((b) => b.id === site.id).length, 1)
    ids.add(site.id)
    for (const view of Object.keys(site.views)) {
      assert.ok(!views.has(view))
      views.add(view)
      const p = photos[view]
      assert.match(p.id, /^\d+$/)
      assert.equal(p.source, 'https://www.mapillary.com/app/?pKey=' + p.id)
      assert.equal(p.license, 'CC-BY-SA-4.0')
      assert.ok(p.by && p.date && p.lat > 37.72 && p.lng < -122.45 && Number.isFinite(p.yaw + p.pitch))
      for (const suffix of ['', '-before', '-model'])
        assert.ok((await stat('public/ocean/' + view + suffix + '.webp')).size > 3000)
    }
  }
  assert.equal(ids.size, 21)
  assert.equal(views.size, 33)
  assert.deepEqual(views, new Set(Object.keys(photos)))
})

test('a building is green only after every angle passes in this version', () => {
  const history = Object.keys(station.views).map(good)
  assert.ok(history.every(validReview))
  assert.equal(buildingStatus([], station), 'reconstructed')
  assert.equal(buildingStatus(history.slice(1), station), 'reconstructed')
  assert.equal(
    buildingStatus(
      history.map((r) => ({ ...r, revision: 'ocean-0' })),
      station,
    ),
    'reconstructed',
  )
  assert.equal(buildingStatus(history, station), 'verified')
  history.push({ ...good('west'), status: 'insufficient' })
  assert.equal(buildingStatus(history, station), 'insufficient')
  history.push({ ...good('station'), status: 'incorrect' })
  assert.equal(buildingStatus(history, station), 'incorrect')
  history.push(good('station'), good('west'))
  assert.equal(buildingStatus(history, station), 'verified')
})
test('coverage deduplicates saves and only revised models need another review', () => {
  const previous = { ...good('burgers'), site: '0116944', revision: 'ocean-1' }
  const history = [good('station'), good('station'), previous]
  const progress = reviewProgress(history)
  assert.equal(progress.views, 2)
  assert.equal(progress.buildings, 2)
  assert.equal(progress.pending.length, 32)
  assert.equal(progress.pending[0].view, 'burgers')
  assert.ok(progress.pending[0].updated)
  assert.equal(lastReview(history, previous.site, previous.view), undefined)
  assert.equal(lastReview(history, station.id, 'station'), history[1])
  history.push({ ...previous, revision: modelRevision(previous.site), status: 'reconstructed' })
  assert.equal(reviewProgress(history).pending.length, 31)
  assert.equal(reviewProgress(history).views, 2)
  history.push({ ...good('station'), status: 'unreviewed' })
  assert.equal(reviewProgress(history).pending[0].view, 'station')
})
test('Unity Plaza and the three terminal lanes connect to the mapped crossings', () => {
  assert.deepEqual(plazaOutline[0], plazaOutline.at(-1))
  assert.deepEqual(terminalDrive[2], ways[660088931][1])
  assert.equal(platformLanes.length, 3)
  for (const lane of platformLanes) {
    assert.deepEqual(lane[0], terminalDrive.at(-1))
    assert.deepEqual(lane.at(-1), [141.6, -74.2])
  }
  const cuts = []
  terminalOpenings((p, q, width) => cuts.push([p, q, width]))
  assert.equal(cuts.length, 4)
  assert.deepEqual(cuts[0][1], oceanPoint(ways[660088931][1]))
  for (const [p, q, r] of cuts) assert.ok([...p, ...q, r].every(Number.isFinite))
})
test('public space reviews leave building coverage unchanged', () => {
  const plaza = sites.find((s) => s.id === 'unity')
  const reviews = Object.keys(plaza.views).map((view) => ({
    ...good(view),
    site: plaza.id,
    revision: modelRevision(plaza.id),
  }))
  assert.ok(reviews.every(validReview))
  assert.equal(buildingStatus(reviews, plaza), 'verified')
  const progress = reviewProgress(reviews)
  assert.equal(progress.buildings, 0)
  assert.equal(progress.buildingViews, 0)
  assert.equal(progress.views, 2)
  assert.ok(!validReview({ ...reviews[0], view: 'station' }))
})
test('reject invalid and cross-building reviews including incomplete approvals', () => {
  const r = good('station')
  for (const patch of [
    { passed: [] },
    { passed: r.passed.map(() => false) },
    { passed: r.passed.map(() => 1) },
    { view: 'lee' },
    { view: 'toString' },
    { site: '1234567' },
    { status: '__proto__' },
    { time: 'bad' },
    { notes: 'a'.repeat(4001) },
  ])
    assert.ok(!validReview({ ...r, ...patch }))
})
