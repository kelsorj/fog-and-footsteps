import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))

test('Alemany canopies follow the hill and leave a path through every modeled stall', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, contains, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { openRoof } = await server.ssrLoadModule('/src/openRoofs.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const { point } = await server.ssrLoadModule('/src/houseDetails.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(bytes.buffer), (x) => x / 100),
  )
  const lots = read('-5_24').b
  for (const [id, bays, lane, rise] of [
    ['0003202', 28, 5, 1.75],
    ['0002891', 16, 1.4, 1.05],
  ]) {
    const lot = lots.find((b) => b.id === id)
    const b = new Batch(terrain, {})
    const parts = openRoof(b, lot, true)
    const w = new Wall(b, ...lot.p[1], ...lot.p[2])
    const blocked = (u, d) => {
      const q = point(w, u, -d)
      return parts.some((part) => part.base < terrain.at(...q) + 1.9 && contains(part.p, ...q))
    }
    const height = (u) => measuredRoof(lot, ...point(w, u, -lane))
    assert.ok(Math.abs(height(w.len - 1) - height(1) - rise) < 0.13)
    for (let u = 1; u < w.len - 1; u += 0.35) {
      assert.ok(!blocked(u, lane), id + ' covered walk')
      assert.ok(height(u) - terrain.at(...point(w, u, -lane)) > 2.5)
    }
    const run = (w.len - 0.56) / bays
    for (let i = 0; i < bays; i++) {
      const mid = 0.28 + (i + 0.5) * run
      for (let d = 0; d <= 5.3; d += 0.2) {
        for (const shift of [-0.31, 0, 0.31]) assert.ok(!blocked(mid + shift, d), id + ' opening ' + i)
      }
      assert.ok(blocked(mid - run / 2, id === '0003202' ? 2.3 : 5), id + ' mural divider')
    }
  }
})
