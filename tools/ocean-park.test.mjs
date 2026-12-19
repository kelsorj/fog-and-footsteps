import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { gunzipSync } from 'node:zlib'
import { createServer } from 'vite'

const world = (key) => JSON.parse(readFileSync('public/world/' + key + '.json'))
const streets = JSON.parse(gunzipSync(readFileSync('public/audit/streets.json.gz'))).segments
const views = JSON.parse(readFileSync('docs/visual-audit.json')).entries
const roofs = JSON.parse(readFileSync('docs/aerial-checks.json')).entries

test('All 141 assignments on the three avenue blocks have a usable view or a roof check', () => {
  const ids = new Set()
  for (const segment of ['2074000', '2053000', '2034000']) {
    const block = streets.find(([key]) => key === segment)
    for (const [id] of block[10]) {
      const belongs = (e) => e.id === id && e.segment === segment && e.note
      if (!views.some((e) => belongs(e) && e.finding !== 'obscured')) assert.ok(roofs.some(belongs), id)
      ids.add(id)
    }
  }
  assert.equal(ids.size, 141)
})

test('Reviewed backyard gaps remain open in the playable tiles and distant skyline', () => {
  const { omit, low, yardRoofs } = world('open-spaces')
  const { tiles } = world('index')
  const skyline = new Uint16Array(new Uint8Array(readFileSync('public/world/skyline.bin')).buffer)
  // The final count in the header belongs to the downtown core.
  const slot = (tile, id) => {
    const lot = world(tile).b.findIndex((b) => b.id === id)
    assert.ok(lot >= 0 && tiles.includes(tile), id)
    const prior = skyline.slice(2, tiles.indexOf(tile) + 2).reduce((sum, count) => sum + count, 0)
    const start = 2 + skyline[1] + 7 * (prior + lot)
    return skyline.subarray(start, start + 7)
  }
  const height = (tile, id) => slot(tile, id)[4]
  for (const [tile, id] of [
    ['-37_15', '0175658'],
    ['-38_15', '0162756'],
    ['-38_15', '0173877'],
    ['-37_18', '0172511'],
    ['-38_18', '0164903'],
    ['-35_18', '0174979'],
    ['-35_18', '0175352'],
    ['-36_18', '0171802'],
    ['-35_18', '0172615'],
    ['-31_18', '0174894'],
    ['-36_17', '0174851'],
    ['-32_17', '0170485'],
    ['-38_16', '0174006'],
    ['-28_17', '0173236'],
    ['-37_15', '0165438'],
    ['-30_16', '0167863'],
  ]) {
    assert.ok(roofs.some((e) => e.id === id && e.recheck?.model !== e.model && e.recheck?.note))
    assert.ok(omit.includes(id), id)
    assert.equal(height(tile, id), 0, id)
  }
  // The skyline starts 3 m below the lowest corner. Check the roof above
  // the highest corner, using the corrected ring for both Santiago sheds.
  const [west, north, width, , step] = world('index').grid
  const grid = readFileSync('public/world/relief.bin')
  for (const [tile, id, meters] of [['-36_18', '0176132', 1.7], ['-36_15', '0176169', 2], ['-37_15', '0173389', 2.44]]) {
    const original = world(tile).b.find((b) => b.id === id)
    const ring = yardRoofs[id]?.p ?? original.p
    const terrain = ring.map(([x, z]) => {
      const offset = Math.round((z - north) / step) * width + Math.round((x - west) / step)
      return grid.readInt16LE(offset * 2) / 100
    })
    const rise = Math.max(...terrain) - Math.min(...terrain)
    assert.equal(yardRoofs[id]?.height ?? low[id], meters)
    assert.equal(height(tile, id), Math.round(10 * (3 + rise + meters)))
    if (yardRoofs[id]) {
      const version = id === '0176169' ? 'santiago-yards-1' : 'santiago-yards-2'
      assert.equal(low[id], undefined)
      assert.ok(roofs.some((e) => e.id === id && e.recheck?.revision === version))
      assert.ok(ring[0][0] > original.p[0][0] + 0.9)
      const [x, z] = slot(tile, id)
      assert.equal(x, Math.round(ring.reduce((sum, p) => sum + p[0] - west, 0)))
      assert.equal(z, Math.round(ring.reduce((sum, p) => sum + p[1] - north, 0)))
    }
  }
  for (const [tile, neighbor] of [['-38_15', '0168757'], ['-37_18', '0171350'], ['-38_18', '0165981']]) {
    assert.ok(!omit.includes(neighbor))
    assert.ok(height(tile, neighbor) > 0, neighbor)
  }
})

test('Ocean Park preserves all five rings and splits the office roof and collision area', async () => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const { oceanPark } = await server.ssrLoadModule('/src/oceanPark.ts')
    const { Batch } = await server.ssrLoadModule('/src/geometry.ts')
    const batch = new Batch({ at: () => 9 }, {})
    const area = (p) => Math.abs(p.reduce((sum, [x, z], j) => {
      const [u, v] = p[(j + 1) % p.length]
      return sum + x * v - z * u
    }, 0)) / 2
    const lots = world('-37_19').b
    for (const id of ['0013326', '0022614', '0153536', '0155788', '0156099']) {
      const lot = lots.find((b) => b.id === id)
      const parts = oceanPark(batch, lot, [], false)
      assert.equal(parts.length, id === '0013326' ? 2 : 1)
      assert.ok(Math.abs(parts.reduce((a, r) => a + area(r.p), 0) - area(lot.p)) < 0.001)
      if (id === '0013326') assert.ok(parts[0].top - parts[1].top > 2.5)
      for (const part of parts) assert.ok(part.top > 13 && part.top < 17 && part.base < 9)
    }
    assert.equal(oceanPark(batch, lots.find((b) => b.id === '0072782'), [], false), undefined)
    assert.ok(batch.surfaces.get('flat').xyz.every(Number.isFinite))
  } finally {
    await server.close()
  }
})
