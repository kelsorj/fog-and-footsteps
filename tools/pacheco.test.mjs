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

test('Eastern Pacheco has a comparison for each assigned footprint', () => {
  const { segments } = JSON.parse(gunzipSync(readFileSync('public/audit/streets.json.gz')))
  const { entries: roofs } = JSON.parse(readFileSync('docs/aerial-checks.json'))
  const sites = segments.filter((s) => s[1] === 'PACHECO ST' && s[10].length)
    .sort((a, b) => b[4] - a[4]).slice(0, 16)
    .flatMap((s) => s[10].map(([id]) => s[0] + '/' + id))
  const compared = new Set([...entries, ...roofs]
    .filter((e) => e.finding !== 'obscured' && e.photo && e.model && e.note?.trim())
    .map((e) => e.segment + '/' + e.id))
  assert.equal(sites.length, 74)
  assert.deepEqual(sites.filter((site) => !compared.has(site)), [])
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
    const { Batch, Elevation, Wall } = await server.ssrLoadModule('/src/geometry.ts')
    const { measuredHeight, measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
    const { pachecoBuilding } = await server.ssrLoadModule('/src/pacheco.ts')
    const { grid, tiles } = JSON.parse(readFileSync('public/world/index.json'))
    const data = new Uint8Array(readFileSync('public/world/relief.bin'))
    const b = new Batch(new Elevation(grid, Float32Array.from(new Int16Array(data.buffer), (x) => x / 100)), {})
    const skyline = new Uint16Array(new Uint8Array(readFileSync('public/world/skyline.bin')).buffer)
    const block = JSON.parse(readFileSync('public/world/-22_16.json')).b
    const offset = skyline.slice(2, tiles.indexOf('-22_16') + 2).reduce((a, c) => a + c, 0)
    for (const [id, height] of homes) {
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
      if (id === '0020275') {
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
