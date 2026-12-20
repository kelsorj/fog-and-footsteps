import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { pathToFileURL } from 'node:url'

const tally = (name) => ({
  name,
  total: 0,
  compared: 0,
  remaining: 0,
  usable: 0,
  mismatch: 0,
  partial: 0,
  obscured: 0,
  overheadOnly: 0,
  overhead: 0,
  revisited: 0,
})

// Count buildings, even if the same building was seen from several angles or re-rendered.
export function coverage(survey, street, aerial) {
  const groups = survey.districts.map(tally)
  const total = tally('Citywide')
  const buildings = new Map()
  for (const row of survey.segments) {
    const group = groups[row[2]]
    assert.ok(group, 'Unknown neighborhood for segment ' + row[0])
    for (const [id] of row[10]) {
      assert.ok(!buildings.has(id), 'Duplicate footprint ' + id)
      buildings.set(id, { group })
    }
  }
  assert.equal(buildings.size, survey.summary.footprints)
  function lookup(entry) {
    const site = buildings.get(entry.id)
    assert.ok(site, 'Unknown footprint ' + entry.id)
    assert.ok(entry.photo && entry.model && entry.note?.trim(), 'Incomplete comparison ' + entry.id)
    if (entry.recheck) site.revisited = true
    return site
  }
  const pairs = new Set()
  for (const entry of street) {
    if (entry.id === 'unity') continue // Plaza, no building.
    const site = lookup(entry)
    const pair = [entry.id, entry.photo, entry.model].join('/')
    assert.ok(!pairs.has(pair), 'Duplicate street pair ' + entry.id)
    pairs.add(pair)
    assert.ok(['mismatch', 'partial', 'obscured'].includes(entry.finding))
    if (entry.finding === 'mismatch') site.street = 'mismatch'
    else if (site.street !== 'mismatch' && (entry.finding === 'partial' || entry.recheck?.photo))
      site.street = 'partial'
    else site.street ??= 'obscured'
  }
  for (const entry of aerial) {
    const site = lookup(entry)
    assert.ok(!site.aerial, 'Duplicate aerial site ' + entry.id)
    site.aerial = true
  }
  for (const site of buildings.values()) {
    for (const row of [site.group, total]) {
      row.total++
      if (site.aerial) row.overhead++
      if (site.revisited) row.revisited++
      if (site.street) row[site.street]++
      else if (site.aerial) row.overheadOnly++
      else row.remaining++
      if (site.street === 'partial' || site.street === 'mismatch') row.usable++
      if (site.street || site.aerial) row.compared++
    }
  }
  return { total, groups: groups.sort((a, b) => a.name.localeCompare(b.name, 'en')) }
}

// A numerical screen is useful for prioritizing visits. It must never add a
// building to the visual inspection count, even when the error is very low.
export function screenCoverage(survey, ledger, inspected) {
  const pending = new Set()
  for (const segment of survey.segments)
    for (const [id] of segment[10]) pending.add(id)
  const counts = {}
  const screen = { flagged: 0, below: 0, uncertain: 0, unseenUncertain: 0 }
  for (const row of ledger.rows) {
    const [id, , pixels, , , , , , finding, digest] = row
    assert.ok(pending.delete(id), 'Unknown or duplicate roof ' + id)
    assert.match(digest, /^[a-f0-9]{64}$/)
    const [samples, photo, game, aligned, edgeDigest] = row.slice(10)
    assert.match(edgeDigest, /^[a-f0-9]{64}$/)
    assert.ok(
      [samples, photo, game, aligned].every(n => Number.isInteger(n) && n >= 0) &&
        Math.max(photo, game) <= samples && aligned <= Math.min(photo, game),
      'Invalid edge measurement ' + id,
    )
    assert.equal(pixels < 16, finding === 'small', 'Inconsistent sample size ' + id)
    if (finding === 'small' || finding === 'exposure/green') {
      screen.uncertain++
      if (!inspected.has(id)) screen.unseenUncertain++
    } else if (finding === 'below thresholds') screen.below++
    else {
      assert.ok(['less variation in game', 'more variation in game', 'tone difference', 'pattern difference'].includes(finding))
      screen.flagged++
    }
    counts[finding] = (counts[finding] ?? 0) + 1
  }
  assert.equal(pending.size, 0, 'Missing roof comparisons')
  assert.deepEqual(counts, ledger.counts)
  return screen
}

const fmt = (n) => n.toLocaleString('en-US')
const percent = (n, d) => (d ? ((100 * n) / d).toFixed(2) + '%' : '–')
export function report({ total, groups, screen }) {
  const row = (g) =>
    '| ' +
    [
      g.name,
      fmt(g.total),
      fmt(g.compared),
      percent(g.compared, g.total),
      ...[g.remaining, g.usable, g.mismatch, g.partial, g.obscured, g.overheadOnly, g.revisited].map(fmt),
    ].join(' | ') +
    ' |'
  return [
    '# Building comparisons by neighborhood',
    '',
    '**' +
      fmt(total.compared) +
      ' of ' +
      fmt(total.total) +
      ' buildings (' +
      percent(total.compared, total.total) +
      ')** have a first visual comparison.' +
      (total.remaining ? ' The inventory includes ' + fmt(total.remaining) + ' still awaiting comparison.' : ''),
    '',
    'Street photos show usable detail for **' + fmt(total.usable) + ' buildings (' +
      percent(total.usable, total.total) + ')**. The remaining comparisons cover ' +
      fmt(total.overheadOnly) + ' buildings seen only from above and ' + fmt(total.obscured) +
      ' with blocked or misaligned street views.',
    '',
    'These logs record observations and rechecks. No entry certifies all five checks for building use, height and roof, doors and ground floor, windows and finishes, and sidewalk access. See the [survey methods and corrections](city-survey.md).',
    '',
    '- **Usable street** counts buildings with a visible difference or a partial assessment. A difference takes priority across all angles. A later correction keeps the original finding.',
    '- **Blocked** means the street views were obscured or misaligned. These sites can also have aerial evidence. **Overhead only** counts buildings without a street comparison. Roof views cannot confirm the facade.',
    '- **Compared** adds usable street, blocked and overhead only. Each footprint belongs to one neighborhood by its assigned street segment. Unity Plaza is excluded. **Rechecked** counts distinct buildings with a follow-up comparison.',
    '',
    '| Neighborhood | Buildings | Compared | Share | Remaining | Usable street | Difference | Partial | Blocked | Overhead only | Rechecked |',
    '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|',
    row(total),
    ...groups.map(row),
    '',
    'Across the city, ' +
      fmt(total.overhead) +
      ' buildings have [aerial comparisons](aerial-checks.json), including ' +
      fmt(total.overhead - total.overheadOnly) +
      ' that also have [street comparisons](visual-audit.json). Follow-up checks cover ' +
      fmt(total.revisited) +
      ' distinct buildings. They do not increase the coverage count.',
    '',
    ...(screen ? [
      '## Automated roof screening',
      '',
      'The [roof screen](roof-structure.json) sampled all ' + fmt(total.total) +
        ' footprints against the 2022 aerial image. It flagged ' + fmt(screen.flagged) +
        ' for differences in color or detail. Another ' + fmt(screen.below) +
        ' fell below the thresholds. For ' + fmt(screen.uncertain) +
        ', too few clear pixels were available to classify the roof. ' +
        (screen.unseenUncertain ? fmt(screen.unseenUncertain) + ' of these still lack a visual comparison.'
          : 'All of these have a separate visual comparison.'),
      '',
      'These baseline measurements are separate from the table above. They cannot confirm building geometry, facade accuracy or current conditions.',
      '',
    ] : []),
    'Regenerate from the comparison logs, roof screen and street index with `npm run survey:coverage`.',
    '',
  ].join('\n')
}

export function currentCoverage() {
  const survey = JSON.parse(gunzipSync(readFileSync('public/audit/streets.json.gz')))
  const entries = (name) => JSON.parse(readFileSync('docs/' + name + '.json')).entries
  const street = entries('visual-audit')
  const aerial = entries('aerial-checks')
  const inspected = new Set([...street, ...aerial].map(e => e.id))
  const ledger = JSON.parse(readFileSync('docs/roof-structure.json'))
  return { ...coverage(survey, street, aerial), screen: screenCoverage(survey, ledger, inspected) }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = currentCoverage()
  writeFileSync('docs/visual-coverage.md', report(result))
  console.log(result.total)
}
