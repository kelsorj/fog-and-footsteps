import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))

test('the Carl ramps, tower, court and Hillway drive have matching collision profiles at both distances', async (t) => {
  const server = await createServer({
    configFile: false,
    // groves() imports a canvas-backed shadow material. These models use
    // urbanTrees(), which only needs a leaf material on the batch.
    plugins: [
      {
        name: 'skip-street-canvas',
        load(id) {
          if (id.endsWith('/src/streets.ts'))
            return 'export function shadow(){throw new Error("unexpected shadow")}'
        },
      },
    ],
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { parnassus, hillwayPlan } = await server.ssrLoadModule('/src/parnassus.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(bytes.buffer), (x) => x / 100),
  )
  const tiles = [read('-19_9'), read('-20_9')]
  const lots = tiles.flatMap((tile) => tile.b)
  const roads = tiles.flatMap((tile) => tile.r)
  for (const [id, max] of Object.entries({
    '0000167': 119.3,
    '0003770': 124.12,
    '0000939': 162.35,
    '0000465': 144.96,
    '0007342': 131.92,
    '0026205': null,
  })) {
    const raw = lots.find((l) => l.id === id)
    const profiles = []
    for (const near of [false, true]) {
      const b = new Batch(terrain, { leaves: {} })
      const lot = hillwayPlan(raw) ?? { ...raw }
      for (const p of [raw.p.slice(1), [[0, 0], ...raw.p.slice(1)]]) {
        const stale = { ...lot, p }
        assert.equal(hillwayPlan(stale), undefined)
        assert.equal(parnassus(b, stale, near), undefined)
      }
      const parts = parnassus(b, lot, near)
      profiles.push(parts)
      if (max !== null) assert.equal(lot.top, max, id)
      for (const group of b.surfaces.values()) assert.ok(group.xyz.every(Number.isFinite))
      for (const group of b.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
      for (const part of parts) assert.ok(part.top > part.base)
      if (id === '0000167') {
        assert.equal(measuredRoof(lot, -4770, 2380), 116.2)
        assert.equal(measuredRoof(lot, -4659, 2359), 119.3)
        assert.ok(measuredRoof(lot, -4644, 2325) > 113.5)
        assert.ok(measuredRoof(lot, -4644, 2325) < 116.2)
      }
      if (id === '0000939') {
        assert.equal(measuredRoof(lot, -4678, 2396), 162.35)
        assert.equal(measuredRoof(lot, -4695, 2415), 156.5)
      }
      if (id === '0026205') {
        assert.ok(contains(raw.p, -4637, 2413))
        assert.ok(!contains(lot.p, -4637, 2413))
        assert.ok(!parts.some((s) => contains(s.p, -4637, 2413)))
      }
      const trunks = b.instances.get('cone:matte')?.matrices ?? []
      for (let i = 0; i < trunks.length; i += 16) {
        const x = trunks[i + 12],
          z = trunks[i + 14]
        for (const [name, width, points] of roads)
          for (let j = 1; j < points.length; j++) {
            const [a, c] = points[j - 1],
              [u, v] = points[j]
            const d = Math.max(
              0,
              Math.min(1, ((x - a) * (u - a) + (z - c) * (v - c)) / ((u - a) ** 2 + (v - c) ** 2)),
            )
            assert.ok(Math.hypot(x - a - d * (u - a), z - c - d * (v - c)) > width / 2 + 0.5, id + ' ' + name)
          }
      }
    }
    assert.deepEqual(profiles[0], profiles[1], id)
  }
})
