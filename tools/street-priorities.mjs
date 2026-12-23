// Run from the repo root with node --experimental-strip-types tools/street-priorities.mjs.
// Rebuild after logging checks. Each worker reads its own file from the top,
// one whole Census block per line. To park an unresolved row between runs,
// put {"0000001": "reason"} in .cache/cityPriority/deferred.json. Remove the
// key to retry. Deferred buildings stay in the totals and in their owner's file.
// near.jsonl includes blocks with a usable comparison for every remaining
// building. groups.jsonl indexes related notes by topic or prior model revision.
// shared.jsonl points to photos logged against multiple buildings on a block.
// These are alternate indexes into worker files, never additional assignments.
// Only tracked metadata and deferrals are read. No network or renderer needed.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { gunzipSync } from 'node:zlib'
import { attachSites, auditBlocks, signedOff } from '../src/blockAudit.ts'
import { streetCheck } from '../src/streetEvidence.ts'

const out = '.cache/cityPriority'
const workers = 4
// Assignment must not depend on the current rank, evidence, or other blocks.
function owner(code) {
  return 1 + createHash('sha256').update(code).digest().readUInt32BE(0) % workers
}

const themes = {
  garage: /\b(garages?|carports?|drives?|driveways?)\b/i,
  entrance: /\b(entries|entry|entrances?|stairs?|steps?|stoops?|gates?|railings?)\b/i,
  bays: /\b(bays?|projections?|projecting|angled windows?)\b/i,
  roof: /\b(roofs?|rooflines?|parapets?|gables?|eaves|cornices?|dormers?)\b/i,
  shop: /\b(shops?|storefronts?|signs?|signage|awnings?|fascia)\b/i,
}
// Keywords flag notes to read together. They cannot establish the defect or fix.
function notesFor(entries, registered) {
  const views = new Map()
  const proof = { verified: new Set(), differences: new Set(), inspected: new Set(), obstructed: new Set() }
  for (const entry of entries) {
    const { id, finding, recheck } = entry
    if (id === 'unity') continue // Plaza, not a footprint.
    if (!['mismatch', 'partial', 'obscured'].includes(finding)) throw Error('Unknown finding for ' + id)
    for (const pair of recheck?.photo ? [entry, recheck] : [entry]) {
      if (![pair.photo, pair.source, pair.model].every(x => /^[a-f0-9]{64}$/.test(x)) ||
          !/^\d{4}-\d{2}-\d{2}$/.test(pair.date) || !pair.note?.trim())
        throw Error('Incomplete street record for ' + id)
    }
    if (recheck?.verification) {
      if (!streetCheck(entry) || proof.verified.has(id)) throw Error('Invalid or duplicate verification for ' + id)
      proof.verified.add(id)
    }
    proof.inspected.add(id)
    if (finding === 'mismatch') proof.differences.add(id)
    if (!views.has(id)) views.set(id, [])
    // The same rule as the tracker. A usable replacement for a blocked shot
    // is a lead only. It never verifies the original blocked comparison.
    if (finding !== 'obscured' || recheck?.photo) views.get(id).push(entry)
  }
  const leads = new Map()
  for (const [id, comparisons] of views) {
    if (!comparisons.length) proof.obstructed.add(id)
    if (!comparisons.length || proof.verified.has(id)) continue
    const pose = registered[id]
    const aligned = comparisons.find(({ source, recheck }) => {
      const camera = recheck?.registration
      return pose && camera && pose.source === source &&
        ['source', 'x', 'z', 'yaw', 'photoYaw', 'lowRise', 'zoom'].every(key => pose[key] === camera[key])
    })
    const rechecked = aligned ?? comparisons.findLast(e => e.recheck)
    const primary = rechecked ?? comparisons.find(e => e.finding === 'mismatch') ?? comparisons[0]
    const after = primary.recheck
    const sources = new Set(comparisons.map(e => e.recheck?.photo ? e.recheck.source : e.source))
    leads.set(id, {
      sources: sources.size,
      sourceIds: [...sources],
      aligned: Boolean(aligned),
      revision: after?.revision,
      date: after?.photo ? after.date : primary.date,
      note: after?.note ?? primary.note,
    })
  }
  return { proof, leads }
}

function rank(row) {
  if (row.deferred) return 100
  if (row.status === 'blocked') return 80
  if (row.status === 'overhead') return row.wallLead ? 50 : row.lead ? 60 : 70
  return (row.aligned ? 0 : row.revision ? 10 : 20) +
    (row.sources > 1 ? 0 : 4) + (row.status === 'mismatch' ? 0 : 1)
}

// Sort actionable blocks ahead of those needing photography. In each tier
// prefer fewer remaining buildings when the full set has a usable comparison.
function compareBlocks(a, b) {
  const tier = x => !x.remaining ? 2 : !x.available ? 3 : x.available === x.remaining ? 0 : 1
  return tier(a) - tier(b) ||
    (tier(a) === 0 && a.remaining - b.remaining) ||
    b.aligned - a.aligned || b.available - a.available ||
    a.remaining - b.remaining || b.passed - a.passed || a.code.localeCompare(b.code)
}

export function priorities({ streets, geo, sites, entries, registered = {}, reviews = {}, signoffs = {}, deferred = {} }) {
  const { proof, leads } = notesFor(entries, registered)
  const { blocks, counts, total } = auditBlocks(streets, geo, proof)
  attachSites(blocks, sites)
  for (const id of proof.inspected) {
    if (!Object.hasOwn(geo.byId, id)) throw Error('Unknown comparison ' + id)
  }
  const flags = new Map()
  for (const segment of streets.segments)
    for (const [id, , , , , flag] of segment.at(-1)) flags.set(id, flag)
  const summary = {
    total, counts, remaining: total - counts.verified,
    usable: leads.size, rechecked: 0, aligned: 0, multipleSources: 0, alignedWithAlternates: 0,
    overheadWithWallLead: 0, deferred: 0,
    blocks: blocks.size, signed: 0, perimeterOnly: 0, noBuildings: 0,
    allRemainingUsable: 0, oneRemainingUsable: 0,
  }
  const batches = new Map()
  const shared = []
  const queue = []
  for (const block of blocks.values()) {
    const { code, rows, passed } = block
    if (!reviews[code] && signedOff(block, signoffs)) {
      summary.signed++
      continue
    }
    if (!rows.length) summary.noBuildings++
    else if (passed === rows.length) summary.perimeterOnly++
    const buildings = []
    const byPhoto = new Map()
    let available = 0, aligned = 0, usable = 0
    for (const row of rows) {
      if (row.status === 'verified') continue
      const { id, street, status, segment } = row
      const lead = leads.get(id)
      const flag = flags.get(id)
      const task = {
        ...row, survey: 'survey.html#' + segment + '/' + id,
        ...(lead ?? { lead: Boolean(flag), wallLead: Boolean(flag & 1) }),
      }
      buildings.push(task)
      if (deferred[id]) {
        task.deferred = deferred[id]
        summary.deferred++
      }
      if (!lead) {
        if (status === 'overhead' && task.wallLead) summary.overheadWithWallLead++
        continue
      }
      usable++
      if (lead.revision) summary.rechecked++
      if (lead.aligned) summary.aligned++
      if (lead.sources > 1) summary.multipleSources++
      if (lead.aligned && lead.sources > 1) summary.alignedWithAlternates++
      if (task.deferred) continue
      available++
      if (lead.aligned) aligned++
      for (const source of lead.sourceIds) {
        if (!byPhoto.has(source)) byPhoto.set(source, [])
        byPhoto.get(source).push(id)
      }
      // Group prior work by actual revision. Untreated mismatches get
      // keyword hints scoped to one street, never inferred fixes.
      const keys = lead.revision ? ['revisit/' + lead.revision] : status === 'mismatch'
        ? Object.keys(themes).filter(k => themes[k].test(lead.note)).map(k => 'inspect/' + street + '/' + k)
        : []
      for (const key of keys) {
        if (!batches.has(key)) batches.set(key, { key, ids: [] })
        batches.get(key).ids.push({ id, code, worker: owner(code) })
      }
    }
    for (const [source, ids] of byPhoto) {
      if (ids.length > 1) shared.push({ code, worker: owner(code), source, ids })
    }
    const remaining = buildings.length
    if (remaining && usable === remaining) {
      summary.allRemainingUsable++
      if (remaining === 1) summary.oneRemainingUsable++
    }
    buildings.sort((a, b) => rank(a) - rank(b) || a.street.localeCompare(b.street) || a.id.localeCompare(b.id))
    queue.push({
      code, worker: owner(code), tracker: 'blocks.html#' + code, passed, remaining, available, aligned, usable,
      open: reviews[code]?.open, parks: block.parks?.map(p => p.name), intersections: block.nodes,
      buildings,
    })
  }
  const groups = [...batches.values()].filter(g => g.ids.length > 1)
  groups.sort((a, b) => b.ids.length - a.ids.length || a.key.localeCompare(b.key))
  shared.sort((a, b) => b.ids.length - a.ids.length || a.code.localeCompare(b.code))
  summary.sharedViews = shared.length
  summary.sharedTargets = new Set(shared.flatMap(row => row.ids)).size
  return { summary, queue: queue.sort(compareBlocks), groups, shared }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const json = path => JSON.parse(readFileSync(path))
  const audit = file => JSON.parse(gunzipSync(readFileSync('public/audit/' + file + '.json.gz')))
  const { summary, queue, groups, shared } = priorities({
    entries: json('docs/visual-audit.json').entries, registered: json('src/registeredViews.json'),
    reviews: json('docs/block-reviews.json'), signoffs: json('docs/block-signoffs.json'),
    streets: audit('streets'), geo: audit('blocks'), sites: audit('sites'),
    deferred: existsSync(out + '/deferred.json') ? json(out + '/deferred.json') : {},
  })
  mkdirSync(out, { recursive: true })
  const lines = (name, rows) => writeFileSync(out + '/' + name + '.jsonl', rows.map(row => JSON.stringify(row) + '\n').join(''))
  summary.workers = []
  for (let worker = 1; worker <= workers; worker++) {
    const blocks = queue.filter(b => b.worker === worker)
    const sum = key => blocks.reduce((n, b) => n + b[key], 0)
    summary.workers.push({ worker, blocks: blocks.length, remaining: sum('remaining'), available: sum('available') })
    lines('worker-' + worker, blocks)
  }
  lines('shared', shared)
  lines('groups', groups)
  lines('near', queue.filter(b => b.remaining && b.remaining === b.usable))
  console.log(JSON.stringify(summary, null, 2))
  writeFileSync(out + '/summary.json', JSON.stringify(summary, null, 2) + '\n')
}
