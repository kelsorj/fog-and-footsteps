import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

test('Residential entrances agree with streamed rings, ground level and wall clearance', async () => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const { entryBay, residentialDoor, streetEntry, wallColumns } = await server.ssrLoadModule('/src/residentialEntry.ts')
    const { Batch, Wall } = await server.ssrLoadModule('/src/geometry.ts')
    const { lookup } = await server.ssrLoadModule('/src/roofTones.ts')
    const file = readFileSync('public/world/residential-entries.bin')
    const records = new Uint32Array(file.buffer, file.byteOffset, file.length / 4)
    const stats = JSON.parse(readFileSync('docs/entry-survey.json'))
    assert.equal(records.length, 2 * stats.streetEntries)
    const { original, accessoryLot, single, shared } = stats.bySource
    assert.ok(original > 40000 && original <= stats.singleUnitMatches)
    assert.ok(single > 0 && shared > 0 && accessoryLot > 0)
    assert.ok(single + shared + accessoryLot <= stats.additionalMatches)
    assert.equal(original + single + shared + accessoryLot, stats.streetEntries)
    assert.ok(stats.streetEntries <= stats.candidates)
    for (let i = 2; i < records.length; i += 2) assert.ok(records[i] > records[i - 2])
    let hits = 0, alternate = 0
    const { tiles } = JSON.parse(readFileSync('public/world/index.json'))
    for (const tile of tiles) {
      const { b } = JSON.parse(readFileSync('public/world/' + tile + '.json'))
      for (const { p, id } of b) {
        const code = lookup(records, id)
        if (!code) continue
        const plan = entryBay(code, p)
        assert.ok(plan, id)
        if (plan.bay) alternate++
        hits++
      }
    }
    assert.equal(hits, stats.streetEntries)
    assert.equal(alternate, stats.alternateBay)
    const ring = [[0, 0], [0, 8], [9, 8], [9, 0]]
    const code = 0x04030004
    assert.equal(wallColumns(9), 3)
    assert.equal(entryBay(0, ring), undefined)
    assert.equal(entryBay(code, ring.slice(1)), undefined)
    assert.equal(entryBay(0x04020304, ring), undefined)
    assert.equal(entryBay(0x04030005, ring), undefined)
    const at = (x) => 25 + x * 0.09
    const batch = new Batch({ at }, {})
    const plan = streetEntry(batch, code, ring, 31.5, 2, new Uint32Array(), '0000123')
    assert.equal(plan.edge, 3)
    assert.equal(plan.bay, 0)
    assert.ok(Math.abs(plan.low - at(7.5 - 0.675)) < 1e-6)
    assert.ok(plan.sill > at(7.5 + 0.675))
    const ridge = { at: x => Math.abs(x - 7.1625) < 1e-6 ? 25.6 : 25 }
    assert.equal(streetEntry(ridge, code, ring, 32, 2, new Uint32Array(), '0000123'), undefined)
    const invalid = { at: () => Number.NaN }
    assert.equal(streetEntry(invalid, code, ring, 32, 2, new Uint32Array(), '0000123'), undefined)
    const blocked = new Uint32Array([123 * 256 + 3, (300 << 20) | (340 << 10)])
    assert.equal(streetEntry(batch, code, ring, 31.5, 2, blocked, '0000123'), undefined)
    assert.equal(streetEntry({ at: (x) => 21 + x * 0.51 }, code, ring, 29.5, 2, new Uint32Array(), '0000123'), undefined)
    const w = new Wall(batch, ...ring[3], ...ring[0])
    assert.equal(residentialDoor(w, 1.5, 25, 26.9, 0xffffff, '0000123'), false)
    assert.equal(batch.instances.size, 0)
    for (let i = 0; i < 16; i++) {
      assert.equal(residentialDoor(w, 1.5, at(7.5), 28.45, 0xffffff, String(i)), true)
    }
    const { xyz } = batch.surface('flat')
    assert.ok(xyz.length > 0 && xyz.every(Number.isFinite))
    assert.ok(xyz.every((y, k) => k % 3 !== 1 || (y > at(7.5) - 0.2 && y < 28.45)))
  } finally {
    await server.close()
  }
})
