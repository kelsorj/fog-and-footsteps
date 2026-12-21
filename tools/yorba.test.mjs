import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = file => JSON.parse(readFileSync('public/world/' + file + '.json'))

async function setup(t) {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, contains, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { point } = await server.ssrLoadModule('/src/houseDetails.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(read('index').grid, Float32Array.from(new Int16Array(bytes.buffer), x => x / 100))
  return { server, Batch, contains, Wall, terrain, measuredRoof, point }
}

// [source edge, distance along it, offset toward the sidewalk, landing elevation]
const routes = new Map([
  ['0027381', [[3, 2.31], [3, 5.45, -1.48, 39.24], [3, 8.15, 5.14]]],
  ['0020967', [[3, 1.91]]],
  ['0016855', [[13, 1.91], [3, 1.02, 0, 38.59]]],
  ['0020481', [[9, 1.48], [1, -1.26, -1.93, 39.61]]],
  ['0030327', [[4, 1.61], [2, 1.14, 0, 39.01]]],
  ['0022175', [[13, 3.72], [13, -1.71, 0.83]]],
  ['0029843', [[7, 1.28], [5, 0.8, 0, 39.49]]],
])

test('Yorba garage setbacks, fence stops and covered entry flights at both distances', async t => {
  const { server, Batch, contains, Wall, terrain, measuredRoof, point } = await setup(t)
  const { yorba, yorbaSite } = await server.ssrLoadModule('/src/yorba.ts')
  const lots = read('-33_20').b.filter(lot => yorbaSite(lot.id))
  assert.deepEqual(new Set(lots.map(lot => lot.id)), new Set(routes.keys()))
  for (const raw of lots) {
    const { id, p } = raw
    const profiles = []
    for (const near of [false, true]) {
      const b = new Batch(terrain, {}), lot = { ...raw }
      const access = { walker: { box: (...args) => args }, colliders: [] }
      assert.equal(yorba(b, { ...raw, p: p.slice(1) }, near), undefined, id)
      const parts = yorba(b, lot, near, near ? access : undefined)
      profiles.push(parts)
      assert.equal(Math.max(...parts.map(part => part.top)), lot.top, id)
      const solid = (pt, h) => parts.some(part => part.base < h && part.top > h && contains(part.p, ...pt))
      for (const [e, u, d = 0, floor] of routes.get(id)) {
        const w = new Wall(b, ...p[e], ...p[(e + 1) % p.length])
        const y = floor ?? terrain.at(...point(w, u, d))
        const stop = point(w, u, d - 0.041)
        const key = id + ' at ' + u
        assert.ok(solid(stop, y + 0.65) && measuredRoof(lot, ...stop) > y + 0.65, key + ' stop')
        for (const dx of [-0.32, 0, 0.32]) {
          for (let v = 0.08; v <= 4.6; v += 0.16) {
            const at = point(w, u + dx, d + v)
            assert.ok(!solid(at, y + 0.65) && !solid(at, y + 1.76), key + ' blocked at ' + v)
          }
        }
        if (floor && near) {
          const [x, z] = point(w, u, d + 0.55)
          assert.ok(access.colliders.some(c => Math.hypot(c[0] - x, c[2] - z) < 0.1 &&
            Math.abs(c[1] + c[4] / 2 - floor) < 0.01), key + ' landing')
        }
      }
    }
    assert.deepEqual(profiles[0], profiles[1], id)
  }
})
