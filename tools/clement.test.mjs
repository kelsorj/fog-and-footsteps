import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))

test('Clement storefronts, produce stands and bank parapets retain distinct heights and stable collision profiles', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { clementBuilding } = await server.ssrLoadModule('/src/clement.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(bytes.buffer), (x) => x / 100),
  )
  const lots = ['-20_0', '-22_0'].flatMap((tile) => read(tile).b)
  const heights = {
    '0034563': 64.2,
    '0017269': 63.43,
    '0019377': 64.4,
    '0031528': 64.89,
    '0054238': 64.6,
    '0093735': 64.18,
    '0008091': 65.56,
    '0008761': 68.68,
  }
  const all = []
  for (const lot of lots) {
    const profiles = []
    for (const near of [false, true]) {
      const b = new Batch(terrain, {})
      const item = { ...lot }
      const parts = clementBuilding(b, item, near, [])
      if (!(lot.id in heights)) {
        assert.equal(parts, undefined)
        continue
      }
      assert.equal(clementBuilding(b, { ...lot, p: lot.p.slice(1) }, near, []), undefined)
      assert.equal(clementBuilding(b, { ...lot, p: [...lot.p.slice(1), lot.p[0]] }, near, []), undefined)
      assert.ok(parts.length)
      assert.ok(Math.abs(heights[lot.id] - item.top) < 0.001, lot.id + ' ' + item.top)
      profiles.push(parts)
      if (near) all.push(parts)
      for (const group of b.surfaces.values()) assert.ok(group.xyz.every(Number.isFinite))
      for (const group of b.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
      const probe = (i, j, u, v) => {
        const [x, z] = lot.p[i],
          dx = lot.p[j][0] - x,
          dz = lot.p[j][1] - z
        const len = Math.hypot(dx, dz)
        return [x + (u * dx - v * dz) / len, z + (u * dz + v * dx) / len]
      }

      if (lot.id === '0008091') {
        // Walk between the two counters. Both counters have solid bases.
        assert.equal(measuredRoof(item, ...probe(2, 3, 10.82, 0.84)), lot.base)
        for (const x of [8.6, 13.7]) {
          const y = measuredRoof(item, ...probe(2, 3, x, 0.84))
          assert.ok(y > lot.base && y < 61)
        }
        assert.equal(measuredRoof(item, ...probe(2, 3, 10.82, -3)), 64.46)
      } else if (lot.id === '0008761') {
        assert.equal(measuredRoof(item, ...probe(2, 3, 6, -6)), 67.33)
        assert.equal(measuredRoof(item, ...probe(2, 3, 0.81, -0.24)), 68.68)
      } else if (lot.id !== '0019377') {
        assert.equal(parts.length, 3)
        const first = {
          '0034563': [6, 7],
          '0017269': [0, 1],
          '0031528': [0, 6],
          '0054238': [9, 14],
          '0093735': [2, 8],
        }[lot.id]
        for (const u of [2, 5.94]) {
          const overhang = probe(...first, u, 0.57)
          assert.equal(contains(parts[0].p, ...overhang), false)
          assert.ok(parts.some((q) => contains(q.p, ...overhang) && q.base > 59 && q.top > 63))
        }
      }
    }
    assert.deepEqual(profiles[0], profiles[1])
  }
  assert.equal(all.length, Object.keys(heights).length)
})

test('The narrow sidewalk in front of the market stays clear of the old apartment model', () => {
  assert.ok(read('open-spaces').omit.includes('0176306'))
  const { entries } = JSON.parse(readFileSync('docs/visual-audit.json'))
  const views = entries.filter((e) => e.recheck?.revision === 'clement-shops')
  assert.equal(views.length, 33)
  assert.equal(new Set(views.map((e) => e.id)).size, 9)
  for (const e of views) assert.notEqual(e.model, e.recheck.model)
})
