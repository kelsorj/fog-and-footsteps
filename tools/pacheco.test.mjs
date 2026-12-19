import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { gunzipSync } from 'node:zlib'
import { createServer } from 'vite'

const { entries } = JSON.parse(readFileSync('docs/visual-audit.json'))
const homes = [
  ['0081859', 11.7, [0, 2, 3]],
  ['0105934', 12.08, [0, 1, 2, 3]],
  ['0020275', 6.84, [0, 1, 2, 3]],
]

const mandalay = [
  ['0110316', 10.28, 1, 3.36],
  ['0108698', 10.58, 1, 3.56],
  ['0106704', 10.38, 2, 3.47],
]

const corner = [
  ['0048819', 6.14, [0, 1, 2, 3]],
  ['0164759', 3.72, [0, 1]],
  ['0074650', 9.13, [0, 1, 2, 3]],
  ['0066933', 7.75, [0, 1, 2, 3]],
]

test('All 49 occupied Pacheco segments have a usable street or roof comparison per footprint', () => {
  const { segments } = JSON.parse(gunzipSync(readFileSync('public/audit/streets.json.gz')))
  const { entries: roofs } = JSON.parse(readFileSync('docs/aerial-checks.json'))
  const blocks = segments.filter((s) => s[1] === 'PACHECO ST' && s[10].length)
  const sites = blocks.flatMap((s) => s[10].map(([id]) => s[0] + '/' + id))
  const compared = new Set([...entries, ...roofs]
    .filter((e) => e.finding !== 'obscured' && e.photo && e.model && e.note?.trim())
    .map((e) => e.segment + '/' + e.id))
  assert.equal(blocks.length, 49)
  assert.equal(new Set(sites).size, 430)
  assert.deepEqual(sites.filter((site) => !compared.has(site)), [])
})

test('The 19th Avenue corner has individual rechecks at street level and overhead', () => {
  const { entries: roofs } = JSON.parse(readFileSync('docs/aerial-checks.json'))
  for (const [id, , angles] of corner) {
    const views = entries.filter((e) => e.id === id && e.recheck?.revision === 'pacheco-2')
    assert.deepEqual(views.map((e) => e.angle).sort(), angles)
    const roof = roofs.find((e) => e.id === id)
    assert.equal(roof.recheck.revision, 'pacheco-2')
    assert.ok([...views, roof].every((e) => e.recheck.note.trim() && e.model !== e.recheck.model))
  }
})

test('The hillside houses have individual rechecks at the original camera angles', () => {
  for (const [id, , angles] of homes) {
    const views = entries.filter((e) => e.id === id && e.recheck?.revision === 'pacheco-1')
    assert.deepEqual(views.map((e) => e.angle).sort(), angles)
    assert.equal(new Set(views.map((e) => e.source)).size, angles.length)
    assert.ok(views.every((e) => e.recheck.note.trim() && e.model !== e.recheck.model))
  }
})

test('The walk, skyline and roof profiles distinguish the Pacheco tree, ridges and terrace', async () => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const { Batch, Elevation, Wall, contains } = await server.ssrLoadModule('/src/geometry.ts')
    const { measuredHeight, measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
    const { pachecoBuilding } = await server.ssrLoadModule('/src/pacheco.ts')
    const { grid, tiles } = JSON.parse(readFileSync('public/world/index.json'))
    const data = new Uint8Array(readFileSync('public/world/relief.bin'))
    const b = new Batch(new Elevation(grid, Float32Array.from(new Int16Array(data.buffer), (x) => x / 100)), {})
    const skyline = new Uint16Array(new Uint8Array(readFileSync('public/world/skyline.bin')).buffer)
    for (const [id, height] of [...homes, ...corner, ...mandalay]) {
      const row = mandalay.find(([key]) => id === key)
      const tile = row ? '-25_14' : homes.some(([key]) => key === id) ? '-22_16' : '-27_14'
      const block = JSON.parse(readFileSync('public/world/' + tile + '.json')).b
      const offset = skyline.slice(2, tiles.indexOf(tile) + 2).reduce((a, c) => a + c, 0)
      const lot = block.find((s) => s.id === id)
      const { p, base } = lot
      const original = structuredClone(lot)
      const parts = pachecoBuilding(b, lot, true)
      assert.ok(parts?.length, id)
      assert.deepEqual(parts, pachecoBuilding(b, lot, false))
      assert.deepEqual(lot, original)
      assert.equal(measuredHeight(lot, 'Pacheco'), height)
      assert.equal(measuredHeight(lot, 'Quintara'), undefined)
      assert.equal(pachecoBuilding(b, { ...lot, p: p.slice(1) }, true), undefined)
      assert.ok(parts.every((part) => part.top > part.base && part.p.flat().every(Number.isFinite)))
      const start = 2 + skyline[1] + 7 * (block.indexOf(lot) + offset)
      const roof = skyline[start + 2] / 10 - 10 + skyline[start + 4] / 20
      assert.ok(Math.abs(roof - base - height) < 0.08, id)
      const level = (a, c, u, v) => {
        const [x, , z] = new Wall(b, ...p[a], ...p[c]).pt(u, 0, v)
        return +(measuredRoof(lot, x, z) - base).toFixed(2)
      }
      if (row) {
        const [, , edge, deck] = row
        assert.equal(level(edge, edge + 1, 3, -1), deck)
        assert.equal(level(edge, edge + 1, 3, -7), height)
        assert.ok(entries.some((e) => e.id === id && e.recheck?.revision === 'pacheco-3'))
      } else if (id === '0048819') {
        const axes = new Wall(b, -6539.64, 3642.8, -6529.64, 3643.8)
        const blocked = (u, v) => {
          const [x, , z] = axes.pt(u, 0, v)
          const y = b.at(x, z) + 1
          return parts.some((part) => part.base <= y && part.top >= y && contains(part.p, x, z))
        }
        for (let v = -1; v < 14; v += 0.25) assert.equal(blocked(7.6, v), false)
        for (let u = -1; u < 15; u += 0.25) assert.equal(blocked(u, 5.95), false)
        for (const u of [4.41, 11.45]) {
          for (const v of [2.44, 4.12, 7.78, 9.46]) assert.ok(blocked(u, v))
        }
        assert.equal(level(1, 2, 5, -7), 5.22)
        const [x, , z] = axes.pt(7.56, 0, 0.31)
        assert.equal(measuredRoof(lot, x, z), base + height)
      } else if (id === '0164759') {
        assert.equal(level(1, 2, 2, -3), 3.57)
        assert.equal(level(1, 2, 2, -0.05), height)
      } else if (id === '0074650') {
        assert.equal(level(2, 3, 2, 0.4), height)
        assert.equal(level(2, 3, 5.5, -1), 8.68)
      } else if (id === '0066933') {
        assert.equal(level(0, 1, 3, -2), height)
        assert.equal(level(0, 1, 3, -9), 6.46)
      } else if (id === '0020275') {
        assert.equal(level(6, 7, 3, -1), 2.58)
        assert.equal(level(6, 7, 3, -8), height)
      } else if (id === '0081859') {
        assert.ok(parts.some((part) => part.top > base + 20))
        assert.equal(level(7, 9, 3.4, -4), height)
      } else {
        assert.equal(level(5, 6, 1.36, -3), height)
      }
    }
    for (const { xyz } of b.surfaces.values()) assert.ok(xyz.every(Number.isFinite))
    for (const { matrices } of b.instances.values()) assert.ok(matrices.every(Number.isFinite))
  } finally {
    await server.close()
  }
})
