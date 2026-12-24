import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync, statSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { attachSites, auditBlocks, reviewQueue, signedOff } from '../src/blockAudit.ts'
import { streetCheck } from '../src/streetEvidence.ts'

test('block change log counts verified buildings independently of published pictures', () => {
  const log = readFileSync('docs/block-audit.md', 'utf8').split('## Change log')[1].split('\n## ')[0]
  const rows = log.split('\n').filter((s) => s.startsWith('| ')).slice(1)
  const count = (s) => Number(s.trim().replaceAll(',', ''))
  let previous = count(rows.shift().split('|')[2])
  for (const line of rows) {
    const [, block, total, added] = line.split('|')
    assert.equal(count(total) - previous, count(added), block.trim())
    previous = count(total)
  }
  const { entries } = JSON.parse(readFileSync('docs/visual-audit.json'))
  assert.equal(previous, new Set(entries.filter(streetCheck).map((r) => r.id)).size)
})

test('all game buildings appear in a real block once and match the street log', () => {
  const read = (name) => JSON.parse(gunzipSync(readFileSync('public/audit/' + name + '.json.gz')))
  const entries = JSON.parse(readFileSync('docs/visual-audit.json')).entries
  const ids = (fn) => new Set(entries.filter(fn).map((a) => a.id))
  const verified = ids(streetCheck)
  const { blocks, total, counts } = auditBlocks(read('streets'), read('blocks'), {
    verified,
    inspected: ids(() => true),
    differences: ids((a) => a.finding === 'mismatch'),
    obstructed: new Set(),
  })
  assert.equal(total, 176347)
  assert.equal(blocks.size, 5620)
  assert.ok(!blocks.has('Unassigned'))
  assert.equal(counts.verified, verified.size)
  assert.equal(
    Object.values(counts).reduce((a, b) => a + b),
    total,
  )
  assert.ok(blocks.get('060759803001033').rows.some((b) => b.id === '0011349'))
  assert.ok(blocks.get('060750112002002').rows.some((b) => b.id === '0001136' && b.status === 'verified'))
  const sites = read('sites')
  const properties = attachSites(blocks, sites)
  assert.equal(Object.keys(sites.nodes).length, 9727)
  assert.equal(Object.values(sites.nodes).filter((n) => !n.blocks.length).length, 70)
  const guerrero = sites.nodes['25835000']
  assert.equal(guerrero.status, 'discrepancy')
  assert.equal(guerrero.blocks.length, 4)
  for (const code of guerrero.blocks) assert.ok(blocks.get(code).nodes.includes('25835000'))
  const all = [...blocks.values()]
  assert.equal(blocks.size, 6057)
  assert.equal(properties.size, 253)
  assert.equal(properties.get('John McLaren Park').length, 19)
  assert.ok(!properties.has('Camp Mather'))
  assert.equal(all.filter((b) => !b.rows.length).length, 437)
  assert.equal(all.filter((b) => b.land === null).length, 4)
  assert.equal(all.filter((b) => !b.rows.length && b.parks.length).length, 80)
  assert.equal(
    all.reduce((sum, b) => sum + b.rows.length, 0),
    total,
  )
  assert.ok(
    blocks.get('060759803001033').parks.some((p) => p.name === 'Golden Gate Park - Section 7' && p.area > 150000),
  )
  assert.ok(all.filter((b) => !b.rows.length).every((b) => !signedOff(b, {})))
})

test('five checks alone cannot close a block and an inventory change reopens it', () => {
  const block = { code: 'x', rows: [{ id: 'a' }], passed: 1 }
  const review = {
    x: {
      inspected: '2026-12-23',
      ids: ['a'],
      frontages: 'walked',
      publicSites: 'none on this block',
      evidence: 'https://example.org/review',
    },
  }
  assert.equal(signedOff(block, {}), false)
  assert.equal(signedOff(block, review), true)
  assert.equal(signedOff({ ...block, passed: 0 }, review), false)
  assert.equal(signedOff({ ...block, rows: [{ id: 'b' }] }, review), false)
  assert.equal(signedOff(block, { x: { ...review.x, publicSites: '' } }), false)
})

test('land without footprints needs a site review, including every intersecting park record', () => {
  const blocks = new Map()
  attachSites(blocks, {
    nodes: {},
    land: { x: [1, 2], y: null },
    parks: { Meadow: { at: [1, 2], overlap: { x: [500, [1, 2]] } } },
  })
  const review = {
    ids: [],
    inspected: '2026-12-23',
    frontages: 'Walked both paths',
    publicSites: 'Gate and shelter',
    evidence: 'https://example.org/meadow',
  }
  assert.equal(signedOff(blocks.get('x'), { x: review }), false)
  const done = { ...review, parks: { Meadow: 'Gate and paths checked from both ends' } }
  assert.equal(signedOff(blocks.get('x'), { x: done }), true)
  assert.equal(signedOff(blocks.get('x'), { x: { ...done, parks: { Meadow: ' ' } } }), false)
  assert.equal(signedOff(blocks.get('y'), { y: review }), false)
  const corner = { ...blocks.get('x'), nodes: ['a'] }
  assert.equal(signedOff(corner, { x: done }), false)
  assert.equal(
    signedOff(corner, { x: { ...done, intersections: { a: 'Checked both returns and the crossing' } } }),
    true,
  )
  assert.throws(
    () =>
      attachSites(new Map(), { nodes: {}, land: {}, parks: { Meadow: { at: [0, 0], overlap: { x: [500, [1, 2]] } } } }),
    /Missing park block/,
  )
})

test('each tracker comparison owns its before and after files', () => {
  const source = readFileSync('src/blocks.ts', 'utf8')
  const titles = [...source.matchAll(/^[ ]+title: (['"])(.*)\1,$/gm)].map(match => match[2])
  assert.equal(new Set(titles).size, titles.length, 'comparison buttons need distinct names')
  const images = new Set()
  for (const [, name] of source.matchAll(/\bimage:\s*['"]([^'"]+)['"]/g)) {
    assert.ok(!images.has(name), 'duplicate comparison ' + name)
    images.add(name)
    for (const side of ['before', 'after']) {
      const path = 'public/audit/changes/' + name + '-' + side + '.png'
      assert.ok(statSync(path).size > 0, path)
    }
  }
  assert.ok(images.size > 0)
  assert.equal(titles.length, images.size)
})

test('review queues exclude empty, untouched and signed blocks and keep perimeter work open', () => {
  const block = (total, passed) => ({ rows: Array(total), passed })
  assert.equal(reviewQueue(block(0, 0), false), undefined)
  assert.equal(reviewQueue(block(1, 0), false), undefined)
  assert.equal(reviewQueue(block(8, 8), false), 'perimeter')
  assert.equal(reviewQueue(block(8, 8), true), undefined)
  assert.equal(reviewQueue(block(8, 7), false), 'near')
  assert.equal(reviewQueue(block(8, 6), false), 'near')
  assert.equal(reviewQueue(block(8, 5), false), undefined)
})
