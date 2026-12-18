import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { houseFront, houseCuts, entryBelowCrop } from '../src/houseFronts.ts'

const { segments } = JSON.parse(gunzipSync(readFileSync('public/audit/streets.json.gz')))
const { entries } = JSON.parse(readFileSync('docs/visual-audit.json'))
const members = (cnn) => segments.find(([key]) => key === cnn)[10].map(([id]) => id)
const buildings = ['-33_21', '-33_22', '-18_14'].flatMap(
  (key) => JSON.parse(readFileSync('public/world/' + key + '.json')).b,
)

test('Every member of twenty-nine surveyed segments has its own photo comparison', () => {
  for (const cnn of [
    '4145000',
    '4146000',
    '4147000',
    '10245000',
    '1379000',
    '1588000',
    '4734000',
    '9378000',
    '6122000',
    '6784000',
    '13587000',
    '5283000',
    '5284000',
    '5285000',
    '5286000',
    '5287000',
    '6119000',
    '6120000',
    '4465000',
    '4470000',
    '4472000',
    '7098000',
    '7099000',
    '4469000',
    '4466000',
    '4468000',
    '8056000',
    '8057000',
    '8058000',
  ]) {
    const views = entries.filter((e) => e.segment === cnn)
    assert.deepEqual(new Set(views.map((e) => e.id)), new Set(members(cnn)))
    for (const e of views) if (e.recheck) assert.notEqual(e.recheck.model, e.model)
  }
})

test('Both Eucalyptus segments have two distinct camera comparisons per building', () => {
  for (const cnn of ['5283000', '5284000']) {
    for (const id of members(cnn)) {
      const pairs = entries.filter((e) => e.segment === cnn && e.id === id)
      assert.ok(new Set(pairs.map((e) => e.source)).size >= 2, id)
    }
  }
})

test('Unphotographed lots on Lakeshore and Country Club remain open', () => {
  for (const [cnn, missing] of [
    ['8055000', ['0175723']],
    ['4467000', ['0171274']],
    ['8059000', ['0168834']],
    ['4471000', ['0173357', '0175273']],
  ]) {
    const seen = new Set(entries.filter((e) => e.segment === cnn).map((e) => e.id))
    assert.deepEqual(members(cnn).filter((id) => !seen.has(id)).sort(), missing)
  }
})

// Use real edge lengths and a sloping ground plane to catch swapped
// frontage indices and zero-sized openings when footprints change.
function wall(len, y) {
  const faces = []
  const record = (...args) => {
    for (const v of args.flat()) if (typeof v !== 'string') assert.ok(Number.isFinite(v))
    faces.push(args)
  }
  return {
    len,
    faces,
    pt: (u, h, out = 0) => [u, h, out],
    b: { at: (x, z) => y + x * 0.065 - z * 0.04, quad: record, rod: record, triangle: record },
    face(...args) {
      assert.ok(args[4] > 0 && args[5] > 0)
      record(...args)
    },
    ledge(...args) {
      assert.ok(args.slice(3, 6).every((n) => n > 0))
      record(...args)
    },
  }
}

test('Custom fronts land on the reviewed houses and retain aligned photos', () => {
  for (const id of [...members('4146000'), ...members('10245000')]) {
    const { p, base, top } = buildings.find((b) => b.id === id)
    let rendered = 0
    for (let i = 0; i < p.length; i++) {
      const [x, z] = p[i],
        [a, b] = p[(i + 1) % p.length]
      const w = wall(Math.hypot(x - a, z - b), base)
      if (!houseFront(w, id, i, base - 2, top, false)) continue
      rendered++
      assert.ok(w.faces.length > 0, id)
      if (['0064473', '0086972'].includes(id)) assert.equal(houseFront(w, id, i, base - 2, top, true), false)
      assert.equal(houseFront(w, 'not-a-house', i, base - 2, top, true), false)
    }
    assert.equal(rendered > 0, id !== '0118800', id)
    if (['0025320', '0025572'].includes(id)) assert.equal(rendered, 3)
  }
})

test('Driveways open matching curbs in neighboring tiles and respect garage width', () => {
  const cuts = (x, z) => {
    const rows = []
    houseCuts(x, z, (a, b, r) => rows.push([a, b, r]))
    return rows
  }
  const west = cuts(-8250, 5250)
  assert.deepEqual(west, cuts(-8250, 5500))
  assert.equal(west.length, 25)
  const hill = cuts(-4500, 3500)
  assert.equal(hill.length, 21)
  for (const [[x, z], [u, v], r] of [...west, ...hill]) {
    const width = Math.hypot(u - x, v - z) + 2 * r
    assert.ok(width > 3.6 && width < 7.6)
  }
  assert.deepEqual(cuts(-8250, 5750), [])
  assert.deepEqual(cuts(-4250, 3500), [])
})

test('Door continuations are specific to the photographed edge and extend to grade', () => {
  for (const [key, photo] of [
    ['0007692-21', '340171657850009'],
    ['0017789-0', '1526743535271228'],
  ]) {
    const w = wall(9, 52)
    assert.equal(entryBelowCrop(w, key, 'changed-source', 50, 53.8), false)
    assert.equal(entryBelowCrop(w, 'unrelated', photo, 50, 53.8), false)
    assert.equal(w.faces.length, 0)
    assert.equal(entryBelowCrop(w, key, photo, 50, 53.8), true)
    const panels = w.faces.filter(([, , , y, , h, out]) => y === 50 && y + h === 53.8 && out > 0.03)
    assert.ok(panels.length >= 3)
    for (const [, , x, , width] of panels) assert.ok(x >= 0 && x + width <= w.len)
  }
})
