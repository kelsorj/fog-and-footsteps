import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { streetCheck } from '../src/streetEvidence.ts'
import { priorities } from './street-priorities.mjs'

const digest = c => c.repeat(64)
const camera = { source: digest('a'), x: 1, z: 2, yaw: 3 }
const record = (id, finding = 'mismatch') => ({
  id, finding, source: digest('a'), model: digest('b'), photo: digest('c'), date: '2023-04-05',
  note: 'Missing the garage and exterior stairs.',
})
const recheck = { revision: 'new-view', model: digest('d'), registration: camera, note: 'Stairs now visible.' }
const verified = id => ({
  ...record(id),
  recheck: {
    ...recheck,
    verification: {
      inspected: '2024-01-01', render: digest('d'), use: 'house', doors: 'gate',
      windows: 'pair', roof: 'one floor', access: 'steps',
    },
  },
})
function sample() {
  return {
    streets: {
      districts: ['District'],
      summary: { footprints: 6 },
      segments: [['12', 'M ST', 0, ['a', 'b', 'c', 'd', 'e', 'f'].map(id => [id, 'N', 0, 0, 2, 1])]],
    },
    geo: { blocks: ['X', 'Y', 'Z'], byId: { a: 0, b: 0, c: 1, d: 1, e: 2, f: 0 } },
    sites: { land: { X: [0, 0], Y: [1, 1], Z: [2, 2], W: [3, 3] }, parks: {}, nodes: {} },
    registered: { a: camera },
    entries: [
      { id: 'unity' },
      { ...record('a'), recheck },
      { ...record('a', 'partial'), source: digest('e') },
      record('b'), record('c', 'obscured'), verified('e'), record('f'),
    ],
  }
}

test('one assignment per open building, even with several sources and overlapping topics', () => {
  const { summary, queue, groups, shared } = priorities(sample())
  assert.deepEqual(summary.counts, { verified: 1, mismatch: 3, partial: 0, blocked: 1, overhead: 1 })
  assert.equal(summary.remaining, 5)
  assert.equal(summary.usable, 3)
  assert.equal(summary.alignedWithAlternates, 1)
  assert.equal(summary.overheadWithWallLead, 1)
  assert.equal(summary.perimeterOnly, 1)
  assert.equal(summary.noBuildings, 1)
  assert.equal(summary.allRemainingUsable, 1)
  assert.equal(queue[0].code, 'X')
  assert.deepEqual(queue[0].buildings.map(row => row.id), ['a', 'b', 'f'])
  assert.equal(queue[0].buildings[0].note, recheck.note)
  assert.deepEqual(groups.map(g => g.key), ['inspect/M ST/entrance', 'inspect/M ST/garage'])
  assert.equal(shared.length, 1)
  assert.deepEqual(shared[0].ids, ['a', 'b', 'f'])
  assert.equal(groups[0].ids[0].worker, queue[0].worker)
  assert.equal(shared[0].worker, queue[0].worker)
})

test('rebuild keeps owners stable and parked rows visible, removes only real passes', () => {
  const input = sample()
  const owners = new Map(priorities(input).queue.map(b => [b.code, b.worker]))
  input.deferred = { a: 'Need a second look at the stairs.' }
  input.entries.push(verified('f'))
  input.entries.reverse()
  const { summary, queue, shared } = priorities(input)
  assert.equal(summary.deferred, 1)
  assert.equal(summary.remaining, 4)
  assert.equal(summary.usable, 2)
  assert.equal(shared.length, 0)
  const x = queue.find(b => b.code === 'X')
  assert.equal(x.available, 1)
  assert.deepEqual(x.buildings.map(r => r.id), ['b', 'a'])
  for (const block of queue) assert.equal(block.worker, owners.get(block.code))
})

test('a blocked shot with a replacement is a partial lead and a changed camera loses priority', () => {
  const input = sample()
  input.registered.a = { ...camera, zoom: 2 }
  input.entries.find(e => e.id === 'c').recheck = { ...record('c', 'partial'), ...recheck, date: '2024-03-03' }
  const { summary, queue } = priorities(input)
  const c = queue.flatMap(b => b.buildings).find(r => r.id === 'c')
  assert.equal(summary.aligned, 0)
  assert.equal(c.status, 'partial')
  assert.equal(c.date, '2024-03-03')
  assert.equal(summary.counts.verified, 1)
})

test('perimeter review remains until signed and reopens with a known gap', () => {
  const input = sample()
  input.signoffs = { Z: { ids: ['e'], inspected: '2024-01-01', frontages: 'A', publicSites: 'B', evidence: 'https://example.org' } }
  assert.equal(priorities(input).summary.signed, 1)
  input.reviews = { Z: { open: 'Back gate' } }
  const { summary, queue } = priorities(input)
  assert.equal(summary.signed, 0)
  assert.equal(queue.find(b => b.code === 'Z').open, 'Back gate')
})

test('invalid evidence and obsolete footprint references cannot silently alter the queue', () => {
  const input = sample()
  input.entries.push(record('unknown'))
  assert.throws(() => priorities(input), /Unknown comparison/)
  input.entries.pop()
  input.entries.push(verified('a'))
  input.entries.at(-1).recheck.verification.doors = ''
  assert.throws(() => priorities(input), /Invalid or duplicate/)
  input.entries.at(-1).photo = ''
  assert.throws(() => priorities(input), /Incomplete street record/)
})

test('four owners partition the complete city inventory without overlap or inflated passes', () => {
  const read = name => JSON.parse(gunzipSync(readFileSync('public/audit/' + name + '.json.gz')))
  const entries = JSON.parse(readFileSync('docs/visual-audit.json')).entries
  const ids = new Set(entries.filter(streetCheck).map(e => e.id))
  const { queue, summary } = priorities({ streets: read('streets'), geo: read('blocks'), sites: read('sites'), entries })
  assert.equal(summary.counts.verified, ids.size)
  assert.deepEqual(new Set(queue.map(b => b.worker)), new Set([1, 2, 3, 4]))
  assert.equal(new Set(queue.map(b => b.code)).size, summary.blocks)
  for (const block of queue) {
    for (const row of block.buildings) {
      assert.ok(!ids.has(row.id), row.id)
      ids.add(row.id)
    }
  }
  assert.equal(ids.size, summary.total)
  assert.equal(summary.usable, summary.counts.mismatch + summary.counts.partial)
})
