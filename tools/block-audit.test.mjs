import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { auditBlocks, signedOff } from '../src/blockAudit.ts'
import { streetCheck } from '../src/streetEvidence.ts'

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
