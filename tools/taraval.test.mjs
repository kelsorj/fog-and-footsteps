import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { gunzipSync } from 'node:zlib'
import { createServer } from 'vite'

test('Every Taraval assignment has a usable street or roof record and each revised model has follow-up views', () => {
  const { segments } = JSON.parse(gunzipSync(readFileSync('public/audit/streets.json.gz')))
  const street = JSON.parse(readFileSync('docs/visual-audit.json')).entries
  const aerial = JSON.parse(readFileSync('docs/aerial-checks.json')).entries
  const observed = new Set(
    [...street.filter((e) => e.finding !== 'obscured'), ...aerial]
      .filter((e) => e.note)
      .map((e) => e.segment + '/' + e.id),
  )
  const assigned = new Set()
  for (const segment of segments.filter((s) => s[1] === 'TARAVAL ST')) {
    for (const [id] of segment[10]) {
      assert.ok(observed.has(segment[0] + '/' + id), id)
      assert.ok(!assigned.has(id), id)
      assigned.add(id)
    }
  }
  assert.equal(assigned.size, 409)
  for (const id of Object.keys(heights)) {
    const views = street.filter((e) => e.id === id && e.recheck?.revision === 'taraval-1')
    assert.ok(views.every((e) => e.recheck.note && e.recheck.model !== e.model))
    assert.deepEqual(views.map((e) => e.angle).sort(), [0, 1, 2, 3], id)
  }
})

const heights = {
  '0008903': 12.04,
  '0118579': 5.71,
  '0036175': 12.66,
  '0111627': 10.12,
  '0114427': 10.68,
  '0124192': 10.09,
  '0117014': 9.57,
  '0136933': 10.68,
  '0134847': 9.62,
  '0135481': 9.98,
  '0121069': 10.09,
  '0047137': 7.11,
}

test('Taraval school, studio and row use individual heights and preserve walk collisions', async () => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const { Batch, Elevation } = await server.ssrLoadModule('/src/geometry.ts')
    const { taravalBuilding } = await server.ssrLoadModule('/src/taraval.ts')
    const { grid } = JSON.parse(readFileSync('public/world/index.json'))
    const raw = new Uint8Array(readFileSync('public/world/relief.bin'))
    const terrain = new Elevation(
      grid,
      Float32Array.from(new Int16Array(raw.buffer), (x) => x / 100),
    )
    const lots = ['-23_18', '-26_17', '-25_17', '-37_16'].flatMap(
      (tile) => JSON.parse(readFileSync('public/world/' + tile + '.json')).b,
    )
    for (const [id, height] of Object.entries(heights)) {
      const lot = lots.find((b) => b.id === id)
      const original = structuredClone(lot)
      for (const near of [true, false]) {
        const batch = new Batch(terrain, {})
        const parts = taravalBuilding(batch, lot, near, [])
        assert.equal(parts[0].top, lot.base + height)
        assert.deepEqual(lot, original)
        assert.equal(taravalBuilding(batch, { ...lot, p: lot.p.slice(1) }, near, []), undefined)
        assert.equal(taravalBuilding(batch, { ...lot, id: '0000000' }, near, []), undefined)
        for (const { xyz } of batch.surfaces.values()) assert.ok(xyz.every(Number.isFinite))
        for (const { matrices } of batch.instances.values()) assert.ok(matrices.every(Number.isFinite))
        for (const part of parts) assert.ok(part.top > part.base)
        assert.equal(parts[0].p, lot.p)
        assert.ok(batch.surfaces.get('flat').xyz.length > 0)
      }
    }
  } finally {
    await server.close()
  }
})
