import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { lookup, roofTone, storyRows } from '../src/roofTones.ts'
import { parcelFront } from '../src/parcelFront.ts'
import { alignmentWarning, frameHeight, gridCos, gridSin, horizon, roofCamera, streetFocal, streetHorizon, surveyBuilding } from '../src/surveyCamera.ts'

const data = JSON.parse(gunzipSync(readFileSync('public/audit/streets.json.gz')))
const summary = (name) => JSON.parse(readFileSync('docs/' + name + '-survey.json'))

test('Dense low returns support the exact footprints, installed heights and aerial rechecks', () => {
  const first = summary('low')
  const next = summary('shallow')
  const sites = { ...first.sites, ...next.sites }
  const { low } = JSON.parse(readFileSync('public/world/open-spaces.json'))
  const elevation = JSON.parse(gunzipSync(readFileSync('public/audit/lidar.json.gz')))
  const { entries } = JSON.parse(readFileSync('docs/aerial-checks.json'))
  const checks = new Map(entries.map((e) => [e.id, e.recheck]))
  const lots = new Map()
  for (const tile of JSON.parse(readFileSync('public/world/index.json')).tiles) {
    for (const lot of JSON.parse(readFileSync('public/world/' + tile + '.json')).b) {
      if (lot.id in sites) lots.set(lot.id, lot)
    }
  }
  assert.equal(first.installed, 89)
  assert.equal(next.installed, 168)
  assert.equal(lots.size, first.installed + next.installed)
  for (const { sites, installed, medianAbsoluteErrorMeters } of [first, next]) {
    assert.equal(Object.keys(sites).length, installed)
    assert.ok(medianAbsoluteErrorMeters.after < 0.15 && medianAbsoluteErrorMeters.before > 7)
  }
  for (const [id, { source, height, median, peak, fit, check }] of Object.entries(sites)) {
    const { base, top, p } = lots.get(id)
    assert.deepEqual(source, [base, top, p], id)
    assert.ok(Math.abs(top - base - 9) < 0.01 && median <= 2 && peak > 2, id)
    if (id in next.sites) {
      assert.ok(peak <= 8 && height >= 0.18 && fit[0] >= 10 && check[0] >= 30, id)
      assert.ok(Math.max(fit[2], check[2]) <= 3.3 && Math.max(fit[3], check[3]) <= 4.5, id)
      assert.equal(checks.get(id)?.revision, 'shallow-survey', id)
    } else {
      assert.ok(peak <= 3.5 && height >= 0.2, id)
      assert.ok(fit[0] >= 8 && check[0] >= 25 && Math.max(fit[2], check[2]) <= 3.2, id)
      assert.equal(checks.get(id)?.revision, 'low-survey', id)
    }
    assert.ok(Math.abs(fit[1] - check[1]) <= 0.401 && height <= 2, id)
    assert.equal(low[id], height, id)
    const [count, sample, , delta] = elevation[id]
    // The original citywide 60 cm inset can exclude very narrow strips
    // entirely. Preserve missing samples there, even after the denser pass.
    if (count) assert.ok(Math.abs(base + height - sample - delta) < 0.011, id)
    else {
      assert.ok(id in next.sites && check[0] >= 30, id)
      assert.equal(sample, null)
      assert.equal(delta, null)
    }
  }
})

test('The survey and game agree on measured roof heights on 44th, 45th and 47th avenues, Vicente, Santiago, Rivera, Quintara, Pacheco and Ortega', () => {
  const { low, yardRoofs } = JSON.parse(readFileSync('public/world/open-spaces.json'))
  const elevation = JSON.parse(gunzipSync(readFileSync('public/audit/lidar.json.gz')))
  const heights = { ...low, ...Object.fromEntries(Object.entries(yardRoofs).map(([id, r]) => [id, r.height])) }
  const measurements = JSON.parse(readFileSync('src/surveyLevels.json'))
  for (const [id, site] of Object.entries(measurements)) heights[id] = site.height
  const yard = JSON.parse(readFileSync('src/townsendPlans.json'))
  for (const { id, base, p } of JSON.parse(readFileSync('public/world/3_7.json')).b) {
    if (!yard[id]) continue
    assert.deepEqual(p, yard[id].source, id)
    heights[id] = yard[id].top - base
    const [, sample, , delta] = elevation[id]
    assert.ok(Math.abs(yard[id].top - sample - delta) < 0.011, id)
  }
  assert.equal(Object.values(heights).filter((h) => h <= 2).length, data.summary.shallow)
  for (const [id, tile, height] of [
    ['0174227', '-36_17', 1.85],
    ['0172628', '-37_18', 1.95],
    ['0173839', '-37_18', 1.71],
    ['0167618', '-37_18', 0.94],
    ['0176155', '-37_18', 1.53],
    ['0173896', '-38_18', 1.84],
    ['0176132', '-36_18', 1.70],
    ['0176169', '-36_15', 2.00],
    ['0173389', '-37_15', 2.44],
    ['0162489', '-36_15', 1.98],
    ['0169630', '-34_15', 2.46],
    ['0160548', '-27_15', 2.98],
    ['0082557', '-23_15', 10.53],
    ['0085745', '-29_15', 6.49],
    ['0072564', '-29_15', 7.02],
    ['0033671', '-31_14', 9.04],
    ['0062568', '-31_15', 9.14],
    ['0104351', '-32_14', 7.63],
    ['0089223', '-37_14', 6.14],
    ['0089866', '-37_14', 8.87],
    ['0081859', '-22_16', 11.7],
    ['0105934', '-22_16', 12.08],
    ['0020275', '-22_16', 6.84],
    ['0097180', '-27_13', 6.45],
    ['0067970', '-26_13', 4.12],
    ['0161468', '-26_13', 2.87],
    ['0001668', '-26_13', 10.78],
  ]) {
    const { base } = JSON.parse(readFileSync('public/world/' + tile + '.json')).b.find((b) => b.id === id)
    const [, median, , delta] = elevation[id]
    assert.equal(heights[id], height)
    assert.ok(Math.abs(delta - (base + height - median)) < 0.011, id)
  }
})

test('Every Ocean Avenue assignment has a usable street comparison or a separate aerial note', () => {
  const street = JSON.parse(readFileSync('docs/visual-audit.json')).entries
  const roofs = JSON.parse(readFileSync('docs/aerial-checks.json')).entries
  const usable = new Set(
    street.filter((e) => e.note && (e.finding !== 'obscured' || e.recheck?.photo)).map((e) => e.id),
  )
  const overhead = new Set(roofs.filter((e) => e.note).map((e) => e.id))
  const ids = data.segments.filter((s) => s[1] === 'OCEAN AVE').flatMap((s) => s[10].map(([id]) => id))
  assert.equal(new Set(ids).size, 284)
  for (const id of ids) assert.ok(usable.has(id) || overhead.has(id), id)
})

test('Overhead notes identify individual footprints and remain separate from approval', () => {
  const { entries } = JSON.parse(readFileSync('docs/aerial-checks.json'))
  const blocks = new Map(data.segments.map((s) => [String(s[0]), s[10]]))
  assert.equal(new Set(entries.map((e) => e.id)).size, entries.length)
  for (const entry of entries) {
    assert.ok(blocks.get(entry.segment)?.some(([key]) => key === entry.id), entry.id)
    assert.ok(entry.width > 0 && entry.note.trim())
    assert.ok(!('passed' in entry || 'status' in entry))
    for (const image of [entry.photo, entry.outline, entry.model]) assert.match(image, /^[a-f0-9]{64}$/)
    if (entry.recheck) {
      assert.match(entry.recheck.model, /^[a-f0-9]{64}$/)
      assert.ok(entry.recheck.note.trim() && entry.recheck.revision)
    }
  }
})

test('Aerial and game crops share their center, north and scale on 44th Avenue', () => {
  // tools/geo.py utm(-9025, 4511)
  const east = 543852.8670339548
  const north = 4176981.5235234587
  const center = roofCamera(east, north, 42)
  assert.equal(center.roofWidth, 42)
  assert.ok(Math.hypot(center.x + 9025, center.z - 4511) < 1e-6)
  const up = roofCamera(east, north + 1, 42)
  const right = roofCamera(east + 1, north, 42)
  assert.ok(Math.hypot(up.x - center.x - gridSin, up.z - center.z + gridCos) < 1e-6)
  assert.ok(Math.hypot(right.x - center.x - gridCos, right.z - center.z - gridSin) < 1e-6)
})

test('Warn when the selected building differs from the model at the center of the frame', () => {
  assert.match(alignmentWarning('0023345', '0026195'), /0026195.*0023345/)
  assert.match(alignmentWarning('0023345'), /No building.*0023345/)
  assert.equal(alignmentWarning('0023345', '0023345'), '')
  assert.equal(alignmentWarning('9378000/N/W/3', '0023345'), '')
})

test('Crestlake low roofs need consistent lower hits when the shifted frame clears the roof', () => {
  const rows = []
  const picked = surveyBuilding((y) => {
    const row = Math.round(((1 - y) * frameHeight) / 2)
    rows.push(row)
    return row >= horizon ? '0037141' : undefined
  })
  assert.deepEqual(rows, [200, 240, 260])
  assert.equal(picked, '0037141')
  assert.equal(surveyBuilding((y) => (y === 0 ? '0024340' : '0160490')), '0024340')
  assert.equal(surveyBuilding((y) => (y === 0 ? undefined : y < -0.25 ? '0024123' : '0046829')), undefined)
  assert.equal(surveyBuilding((y) => (y < -0.25 ? '0024123' : undefined)), undefined)
  assert.equal(surveyBuilding(() => undefined), undefined)
})

test('Low cottage views keep the center hit authoritative and sample the adjusted horizon', () => {
  assert.equal(streetFocal(), 340)
  assert.equal(streetFocal(2.5), 850)
  assert.equal(streetFocal(4), 1360)
  for (const zoom of [NaN, Infinity, 0, 4.1, '3']) assert.throws(() => streetFocal(zoom), /magnification/)
  assert.equal(streetHorizon(), horizon)
  assert.equal(streetHorizon(true), 212)
  const rows = []
  assert.equal(surveyBuilding((y) => {
    const row = Math.round((1 - y) * frameHeight / 2)
    rows.push(row)
    return row >= 212 ? '0114815' : undefined
  }, true), '0114815')
  assert.deepEqual(rows, [200, 212, 232])
  assert.equal(surveyBuilding(y => y === 0 ? '0137830' : '0114815', true), '0137830')
  assert.equal(surveyBuilding(y => y < -0.1 ? '0114815' : undefined, true), undefined)
})

test('Visual comparisons resolve to the exact footprint on the surveyed block', () => {
  const blocks = new Map(data.segments.map((s) => [String(s[0]), s[10]]))
  for (const { segment, id } of JSON.parse(readFileSync('docs/visual-audit.json')).entries) {
    if (segment)
      assert.ok(
        blocks.get(segment)?.some(([key]) => key === id),
        segment + '/' + id,
      )
  }
})

test('All streets and primary building assignments are accounted for once', () => {
  const { summary: stats, segments, districts } = data
  assert.deepEqual(stats, summary('street'))
  assert.equal(segments.length, stats.segments)
  assert.equal(new Set(segments.map((s) => s[0])).size, stats.segments)
  assert.equal(stats.sides, 2 * segments.length)
  assert.ok(stats.footprints > 170000)
  const ids = new Set()
  const sources = new Map([
    [0, 'Needs photography'],
    [1, 'Mapillary wall candidate'],
    [2, 'Panoramax candidate'],
    [3, 'Mapillary wall candidate'], // Panoramax also has a view. Count the primary once.
    [4, 'Mapillary sightline only'],
    [8, 'Directional sightline only'],
    [16, 'Oblique sightline only'],
    [32, 'Upper wall only'],
    [64, 'KartaView directional lead'],
    [128, 'Mapillary edge sightline'],
    [256, 'Partial wall sightline'],
    [512, 'Wall panel sightline'],
  ])
  const totals = {}
  let missing = 0,
    clear = 0,
    samples = 0
  for (const [cnn, street, d, , x, z, length, n, any, pano, members] of segments) {
    assert.ok(cnn && street && districts[d] && Number.isFinite(x + z + length))
    assert.ok(n >= 1 && any <= n && pano <= any && pano >= 0)
    samples += n
    for (const [id, side, xx, zz, distance, lead, sightline] of members) {
      assert.match(id, /^\d{7}(?:\.\d+)?$/)
      assert.ok(!ids.has(id))
      ids.add(id)
      assert.ok('NWSE'.includes(side) && Number.isFinite(xx + zz + distance) && distance >= 0)
      const source = sources.get(lead)
      assert.ok(source)
      totals[source] = (totals[source] ?? 0) + 1
      if (!lead) missing++
      if (sightline) {
        assert.equal(lead, 0)
        clear++
      }
    }
  }
  assert.deepEqual(totals, stats.leads)
  assert.equal(ids.size, stats.footprints)
  assert.equal(samples, stats.samples)
  assert.equal(missing, stats.leads['Needs photography'])
  assert.equal(clear, stats.gapWithStreetSightline)
  assert.equal(missing - clear, stats.gapWithoutStreetSightline)
  assert.ok(segments.find((s) => s[0] === '9820101')[10].some((b) => b[0] === '0017243'))
})
test('Binary attributes are sorted, unique and agree with the coverage summaries', () => {
  const roofs = summary('roof'),
    insets = JSON.parse(readFileSync('docs/roof-insets.json')),
    uses = summary('parcel'),
    stories = summary('story')
  const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0)
  assert.equal(sum(roofs.results), data.summary.footprints)
  assert.equal(insets.original, roofs.uniqueTonesById)
  assert.equal(sum(insets.results), insets.screened)
  assert.equal(sum(insets.tallSubset), roofs.results['parallax risk'])
  assert.ok(insets.tallSubset['additional tint'] > 0)
  for (const [reason, n] of Object.entries(insets.tallSubset)) assert.ok(n <= insets.results[reason])
  assert.equal(insets.combined, insets.original + insets.results['additional tint'])
  assert.equal(sum(uses.uses), uses.matched)
  assert.equal(sum(stories.categories), stories.matched)
  for (const [name, count] of [
    ['stories', stories.candidates],
    ['parcel-uses', sum(uses.frontageCandidates)],
    ['roof-tones', insets.combined],
  ]) {
    const buf = readFileSync('public/world/' + name + '.bin')
    const arr = new Uint32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4)
    assert.equal(arr.length, 2 * count)
    if (name === 'roof-tones') {
      const { entries } = JSON.parse(readFileSync('docs/aerial-checks.json'))
      const tall = entries.filter((e) => e.recheck?.revision === 'tall-roofs')
      assert.equal(tall.length, insets.tallSubset['additional tint'])
      for (const entry of tall) assert.ok(lookup(arr, entry.id), entry.id)
    }
    for (let i = 0; i < arr.length; i += 2) {
      if (i) assert.ok(arr[i] > arr[i - 2])
      assert.ok(arr[i + 1] > 0)
      assert.equal(lookup(arr, String(arr[i]).padStart(7, '0')), arr[i + 1])
    }
  }
})
test('Missing or ambiguous attributes preserve the procedural material and floor layout', () => {
  const pairs = new Uint32Array([10, 0xc0c0c0, 42, 0x979797])
  assert.equal(lookup(pairs, '10.1'), 0)
  assert.equal(lookup(pairs, 'radio-yard'), 0)
  assert.equal(lookup(pairs, '0000043'), 0)
  assert.equal(roofTone(pairs, '0000011', 0xd1aa00), 0xd1aa00)
  assert.notEqual(roofTone(pairs, '0000042', 0x111111), 0x111111)
  assert.equal(storyRows(2, 8.1), 2)
  assert.equal(storyRows(2, 3.5), 1)
  assert.equal(storyRows(0, 9), 3)
})
test('Ground floor enhancements stay on the matched edge and below the next story', () => {
  const parts = []
  const wall = {
    len: 14,
    b: { at: () => 4 },
    pt: (u) => [u, 0, 0],
    face: (_, c, u, y, w, h) => parts.push(y + h),
    ledge: (c, u, y, w, h) => parts.push(y + h / 2),
  }
  for (const kind of [2, 3, 4, 5, 6, 7, 8, 9]) {
    parts.length = 0
    assert.equal(parcelFront(wall, 256 + kind, 0, 4, 3.2), false)
    assert.equal(parts.length, 0)
    assert.ok(parcelFront(wall, 256 + kind, 1, 4, 3.2))
    assert.ok(parts.length > 2 && Math.max(...parts) < 7.2)
  }
})

test('Neighborhood totals reconcile to unique street leads, gaps and overlapping review flags', () => {
  const { flags, reasons } = JSON.parse(gunzipSync(readFileSync('public/audit/review.json.gz')))
  const [header, ...rows] = readFileSync('public/audit/neighborhoods.csv', 'utf8').trim().split('\n')
  const masks = Object.keys(reasons).map(Number)
  assert.deepEqual(header.split(',').slice(7), Object.values(reasons))
  const counts = data.districts.map(() => new Array(6 + masks.length).fill(0))
  const remaining = new Set(Object.keys(flags))
  for (const [, , district, , , , , , , , members] of data.segments) {
    const count = counts[district]
    count[0]++
    for (const [id, , , , , lead, visible] of members) {
      const flag = flags[id] ?? 0
      if (flag) assert.ok(remaining.delete(id))
      assert.equal(!!(flag & 128), !lead)
      count[1]++
      if (lead) count[2]++
      if (lead & 32) count[3]++
      if (!lead) count[visible ? 4 : 5]++
      masks.forEach((mask, i) => {
        if (flag & mask) count[i + 6]++
      })
    }
  }
  assert.equal(remaining.size, 0)
  const total = counts.reduce((a, b) => a.map((n, i) => n + b[i]))
  assert.equal(rows.pop(), ['Total', ...total].join(','))
  assert.deepEqual(rows.sort(), counts.map((c, i) => [data.districts[i], ...c].join(',')).sort())
})

test('Both street sides reconcile to the original sampling intervals, without public camera IDs', () => {
  const { sides, summary: stats } = JSON.parse(gunzipSync(readFileSync('public/audit/sides.json.gz')))
  assert.deepEqual(stats, summary('side'))
  assert.equal(Object.keys(sides).length, data.summary.segments)
  let withLead = 0,
    everySample = 0
  const types = {}
  for (const [id, , , , , , , n] of data.segments) {
    assert.equal(sides[id].length, 2)
    for (const codes of sides[id]) {
      assert.equal(codes.length, n)
      assert.match(codes, /^[DPX-]+$/)
      if (/[DP]/.test(codes)) withLead++
      if (!/[-X]/.test(codes)) everySample++
      for (const code of codes) types[code] = (types[code] ?? 0) + 1
    }
  }
  assert.equal(stats.sides, data.summary.sides)
  assert.equal(stats.samples, 2 * data.summary.samples)
  assert.equal(stats.everySample, everySample)
  assert.equal(stats.withLead, withLead)
  assert.deepEqual(stats.types, types)
  assert.ok(stats.aerialContext <= stats.samples)
})

test('Lidar samples and gaps reconcile to all footprints without treating mixed roofs as mismatches', () => {
  const elevation = JSON.parse(gunzipSync(readFileSync('public/audit/lidar.json.gz')))
  const { flags } = JSON.parse(gunzipSync(readFileSync('public/audit/review.json.gz')))
  const stats = summary('lidar')
  const totals = {},
    missing = {}
  let points = 0
  for (const segment of data.segments)
    for (const [id, , , , , lead] of segment[10]) {
      const [n, median, spread, delta] = elevation[id]
      points += n
      assert.ok(Number.isInteger(n) && n >= 0)
      if (n) assert.ok([median, spread, delta].every(Number.isFinite) && spread >= 0)
      else assert.deepEqual(elevation[id], [0, null, null, null])
      const reason = !n
        ? 'no sample'
        : n < 8
          ? 'sparse'
          : spread > 1.8
            ? 'mixed heights'
            : Math.abs(delta) >= 3
              ? 'check elevation'
              : 'within tolerance'
      assert.equal(Boolean(flags[id] & 1024), reason === 'check elevation')
      assert.equal(Boolean(flags[id] & 2048), n < 8)
      totals[reason] = (totals[reason] ?? 0) + 1
      if (!lead) missing[reason] = (missing[reason] ?? 0) + 1
    }
  assert.equal(Object.keys(elevation).length, data.summary.footprints)
  assert.equal(stats.firstReturns, points)
  assert.deepEqual(stats.results, totals)
  assert.deepEqual(stats.withoutStreetLead, missing)
})
