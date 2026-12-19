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

const fmt = (n) => n.toLocaleString('en-US')
const percent = (n, d) => (d ? ((100 * n) / d).toFixed(2) + '%' : '–')
export function report({ total, groups }) {
  const row = (g) =>
    '| ' +
    [
      g.name,
      fmt(g.total),
      fmt(g.compared),
      percent(g.compared, g.total),
      ...[g.remaining, g.usable, g.mismatch, g.partial, g.obscured, g.overheadOnly].map(fmt),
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
      ')** have a recorded comparison. ' +
      fmt(total.remaining) +
      ' still need a first look. Street photos show usable detail for ' +
      fmt(total.usable) +
      ' buildings (' +
      percent(total.usable, total.total) +
      ').',
    '',
    'A comparison records what could be seen. It does not certify that a model is accurate. See the [survey methods and corrections](city-survey.md).',
    '',
    '- **Usable street** counts buildings with a visible difference or a partial assessment. A difference takes priority across all angles. A later correction keeps the original finding.',
    '- **Blocked** means the street views were obscured or misaligned. These sites can also have aerial evidence. **Overhead only** counts buildings without a street comparison. Roof views cannot confirm the facade.',
    '- **Compared** adds usable street, blocked and overhead only. Each footprint belongs to one neighborhood by its assigned street segment. Unity Plaza is excluded.',
    '',
    '| Neighborhood | Buildings | Compared | Share | Remaining | Usable street | Difference | Partial | Blocked | Overhead only |',
    '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|',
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
    'Regenerate from both logs and the street index with `npm run survey:coverage`.',
    '',
  ].join('\n')
}

export function currentCoverage() {
  const survey = JSON.parse(gunzipSync(readFileSync('public/audit/streets.json.gz')))
  const entries = (name) => JSON.parse(readFileSync('docs/' + name + '.json')).entries
  return coverage(survey, entries('visual-audit'), entries('aerial-checks'))
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = currentCoverage()
  writeFileSync('docs/visual-coverage.md', report(result))
  console.log(result.total)
}
