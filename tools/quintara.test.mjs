import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { gunzipSync } from 'node:zlib'
import { createServer } from 'vite'

const { entries } = JSON.parse(readFileSync('docs/visual-audit.json'))

test('Eastern Quintara has usable street or aerial evidence on all twelve segments', () => {
  const { segments } = JSON.parse(gunzipSync(readFileSync('public/audit/streets.json.gz')))
  const blocks = segments.filter((s) => s[1] === 'QUINTARA ST' && s[10].length && +s[0] <= 10856000)
  const { entries: roofs } = JSON.parse(readFileSync('docs/aerial-checks.json'))
  const compared = new Set([...entries, ...roofs]
    .filter((e) => e.finding !== 'obscured' && e.photo && e.model && e.note?.trim())
    .map((e) => e.segment + '/' + e.id))
  const sites = blocks.flatMap((s) => s[10].map(([id]) => s[0] + '/' + id))
  assert.equal(blocks.length, 12)
  assert.equal(sites.length, 104)
  assert.deepEqual(sites.filter((site) => !compared.has(site)), [])
})

test('The Quintara stall has a clear entrance, solid benches and a rear wall. The house steps back above the arches.', async () => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const { Batch, Elevation, Wall, contains } = await server.ssrLoadModule('/src/geometry.ts')
    const { measuredHeight, measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
    const { quintaraBuilding } = await server.ssrLoadModule('/src/quintara.ts')
    const { grid, tiles } = JSON.parse(readFileSync('public/world/index.json'))
    const data = new Uint8Array(readFileSync('public/world/relief.bin'))
    const b = new Batch(new Elevation(grid, Float32Array.from(new Int16Array(data.buffer), (x) => x / 100)), {})
    const skyline = new Uint16Array(new Uint8Array(readFileSync('public/world/skyline.bin')).buffer)
    for (const [tile, id, height] of [['-27_15', '0160548', 2.98], ['-23_15', '0082557', 10.53]]) {
      const block = JSON.parse(readFileSync('public/world/' + tile + '.json')).b
      const lot = block.find((s) => s.id === id)
      const original = structuredClone(lot)
      const parts = quintaraBuilding(b, lot, true)
      assert.deepEqual(parts, quintaraBuilding(b, lot, false))
      assert.deepEqual(lot, original)
      assert.equal(measuredHeight(lot, 'Quintara'), height)
      assert.equal(measuredHeight(lot, 'Rivera'), undefined)
      assert.equal(quintaraBuilding(b, { ...lot, p: lot.p.slice(1) }, true), undefined)
      assert.ok(parts.every((p) => p.top > p.base && p.p.flat().every(Number.isFinite)))
      const offset = skyline.slice(2, tiles.indexOf(tile) + 2).reduce((a, c) => a + c, 0)
      const start = 2 + skyline[1] + 7 * (block.indexOf(lot) + offset)
      const roof = skyline[start + 2] / 10 - 10 + skyline[start + 4] / 20
      assert.ok(Math.abs(roof - lot.base - height) < 0.08)
      const { p } = lot
      if (id === '0160548') {
        const w = new Wall(b, ...p[10], ...p[0])
        const blocked = (u, v) => {
          const [x, , z] = w.pt(u, 0, v)
          const ground = b.at(x, z)
          return parts.some((a) => a.top > ground + 0.24 && a.base < ground + 1.76 && contains(a.p, x, z))
        }
        for (const u of [3.56, 3.89, 4.22]) {
          for (let v = 4; v > -5; v -= 0.05) assert.equal(blocked(u, v), false)
          assert.equal(blocked(u, -6.69), true)
        }
        for (const u of [1.75, 6.5]) assert.equal(blocked(u, 1), true)
      } else {
        const w = new Wall(b, ...p[2], ...p[3])
        const level = (v) => {
          const [x, , z] = w.pt(6, 0, v)
          return +(measuredRoof(lot, x, z) - lot.base).toFixed(2)
        }
        assert.equal(level(-0.5), 6.19)
        assert.equal(level(-4.9), 10.53)
      }
    }
    for (const { xyz } of b.surfaces.values()) assert.ok(xyz.every(Number.isFinite))
    for (const { matrices } of b.instances.values()) assert.ok(matrices.every(Number.isFinite))
  } finally {
    await server.close()
  }
})

test('Quintara tour stops have matching before and after views from four camera positions', () => {
  for (const id of ['0082557', '0160548']) {
    const views = entries.filter((e) => e.id === id && e.recheck?.revision === 'quintara-1')
    assert.deepEqual(views.map((e) => e.angle).sort(), [0, 1, 2, 3])
    assert.equal(new Set(views.map((e) => e.source)).size, 4)
    assert.ok(views.every((e) => e.recheck.note.trim() && e.recheck.model !== e.model))
  }
})
