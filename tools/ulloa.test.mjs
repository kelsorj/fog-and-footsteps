import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { gunzipSync } from 'node:zlib'
import { createServer } from 'vite'

test('Every Ulloa assignment has a usable street or roof record and each revised model has follow-up views', () => {
  const { segments } = JSON.parse(gunzipSync(readFileSync('public/audit/streets.json.gz')))
  const street = JSON.parse(readFileSync('docs/visual-audit.json')).entries
  const aerial = JSON.parse(readFileSync('docs/aerial-checks.json')).entries
  const observed = new Set(
    [...street.filter((e) => e.finding !== 'obscured'), ...aerial]
      .filter((e) => e.note)
      .map((e) => e.segment + '/' + e.id),
  )
  const assigned = new Set()
  for (const segment of segments.filter((s) => s[1] === 'ULLOA ST')) {
    for (const [id] of segment[10]) {
      assert.ok(observed.has(segment[0] + '/' + id), id)
      assert.ok(!assigned.has(id), id)
      assigned.add(id)
    }
  }
  assert.equal(assigned.size, 516)
  for (const id of ['0109653', '0124804', '0019323', '0020176', '0102040', '0005543', '0123127', '0026713']) {
    const views = street.filter((e) => e.id === id && e.recheck?.revision === 'ulloa-1')
    assert.ok(views.every((e) => e.recheck.note && e.recheck.model !== e.model))
    assert.deepEqual(
      views.map((e) => e.angle).sort(),
      ['0020176', '0102040'].includes(id) ? [1, 2, 3] : [0, 1, 2, 3],
    )
  }
})

test('Ulloa landmarks use the measured roof levels and leave both forecourts walkable', async () => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const { Batch, Elevation, Wall, contains } = await server.ssrLoadModule('/src/geometry.ts')
    const { ulloaBuilding } = await server.ssrLoadModule('/src/ulloa.ts')
    const { grid } = JSON.parse(readFileSync('public/world/index.json'))
    const raw = new Uint8Array(readFileSync('public/world/relief.bin'))
    const terrain = new Elevation(
      grid,
      Float32Array.from(new Int16Array(raw.buffer), (x) => x / 100),
    )
    const lots = ['-20_19', '-23_19', '-24_19', '-29_18'].flatMap(
      (tile) => JSON.parse(readFileSync('public/world/' + tile + '.json')).b,
    )
    const heights = {
      '0109653': 4.94,
      '0124804': 5.16,
      '0019323': 4.38,
      '0020176': 6.22,
      '0102040': 5.24,
      '0005543': 10.93,
      '0123127': 8.32,
      '0026713': 12.26,
    }
    for (const [id, height] of Object.entries(heights)) {
      const lot = lots.find((b) => b.id === id)
      const original = structuredClone(lot)
      for (const near of [true, false]) {
        const batch = new Batch(terrain, {})
        const parts = ulloaBuilding(batch, lot, near)
        assert.equal(parts[0].top, lot.base + height)
        assert.deepEqual(lot, original)
        assert.equal(ulloaBuilding(batch, { ...lot, p: lot.p.slice(1) }, near), undefined)
        assert.equal(ulloaBuilding(batch, { ...lot, id: '0000000' }, near), undefined)
        for (const { xyz } of batch.surfaces.values()) assert.ok(xyz.every(Number.isFinite))
        for (const { matrices } of batch.instances.values()) assert.ok(matrices.every(Number.isFinite))
        for (const part of parts) assert.ok(part.top > part.base)
        if (!['0109653', '0124804'].includes(id)) {
          assert.equal(parts[0].p, lot.p)
          continue
        }
        const w = new Wall(batch, ...lot.p[0], ...lot.p[1])
        function blocked(u, v) {
          const [x, , z] = w.pt(u, 0, v)
          const y = terrain.at(x, z)
          return parts.some((a) => a.base < y + 1.9 && a.top > y && contains(a.p, x, z))
        }
        assert.ok(parts[0].base > lot.base + 3.5)
        for (let u = 0; u <= w.len; u += 0.1) {
          assert.ok(!blocked(u, -1) && !blocked(u, -5.6), 'clear lanes at ' + id)
        }
        for (let v = -8; v < 1; v += 0.1) {
          assert.ok(!blocked(w.len / 2, v), 'gap between pumps at ' + id)
        }
        for (const u of [0.25, 0.75]) assert.ok(blocked(w.len * u, -3.2), 'solid island at ' + id)
      }
    }
  } finally {
    await server.close()
  }
})
