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

// Coordinates in each surveyed wall's local frame. Depth is positive
// toward the street. Use the same paths as the in-game walk checks.
const north = new Map([
  ['0029238', [[1, 2.45], [3, 1.13, 0, 39.97], [4, 19, 1.78]]],
  ['0047219', [[8, -2.26], [8, -5.73, -8], [8, 0.99, -1.19, 41.32]]],
  ['0033239', [[3, 1.33], [3, 3.23, 0, 41.32]]],
  ['0034447', [[6, 1.33], [6, 3.28, 0, 41.32]]],
  ['0047366', [[4, 1.48], [6, 1.18, 0, 41.17]]],
  ['0033530', [[4, 1.99], [4, 4.61, 0, 41.19]]],
  ['0047000', [[3, 2], [5, 1.26, 0, 41.04]]],
  ['0036390', [[2, 1.33], [2, 3.33, 0, 41.32]]],
  ['0024204', [[2, 2], [4, 1.26, 0, 40.94]]],
  ['0027366', [[6, 8.72], [6, 1.35, -1.39, 39.58]]],
  ['0025243', [[3, 3.54], [5, 2.25, 0, 39.34]]],
  ['0029419', [[6, 1.26, 0, 39.08], [6, 4, 4.12]]],
])

async function check(t, paths, module, name) {
  const { server, Batch, contains, Wall, terrain, measuredRoof, point } = await setup(t)
  const homes = await server.ssrLoadModule('/src/' + module + '.ts')
  const draw = homes[name]
  const lots = ['-33_20', '-32_20'].flatMap(k => read(k).b).filter(l => homes[name + 'Site'](l.id))
  assert.deepEqual(new Set(lots.map(l => l.id)), new Set(paths.keys()))
  for (const raw of lots) {
    const { id, p } = raw
    const profiles = []
    for (const near of [false, true]) {
      const b = new Batch(terrain, {}), lot = { ...raw }
      const access = { walker: { box: (...args) => args }, colliders: [] }
      assert.equal(draw(b, { ...raw, p: p.slice(1) }, near), undefined, id)
      const parts = draw(b, lot, near, near ? access : undefined)
      profiles.push(parts)
      assert.ok(parts.every(part => part.top > part.base && part.p.flat().every(Number.isFinite)), id)
      assert.ok(parts.some(part => Math.abs(part.top - lot.top) < 0.001), id)
      const solid = (pt, h) => parts.some(part => part.base < h && part.top > h && contains(part.p, ...pt))
      if (id === '0039822') {
        const room = new Wall(b, ...p[1], ...p[2])
        for (const u of [-0.26, 4.27]) assert.ok(solid(point(room, u, 1.26), 39.7), 'palm trunk')
        for (let u = -1; u < 5; u += 0.2) assert.ok(!solid(point(room, u, 0.59), 39.7), 'walk behind palms')
      }
      for (const [e, u, d = 0, floor] of paths.get(id)) {
        const w = new Wall(b, ...p[e], ...p[(e + 1) % p.length])
        const y = floor ?? terrain.at(...point(w, u, d))
        const stop = point(w, u, d - 0.045)
        const label = id + ' edge ' + e + ' at ' + u
        assert.ok(solid(stop, y + 0.65), label + ' wall')
        assert.ok(measuredRoof(lot, ...stop) > y + 0.65, label + ' height')
        for (const dx of [-0.32, 0, 0.32]) {
          for (let v = 0.08; v <= 4; v += 0.17) {
            const at = point(w, u + dx, d + v)
            assert.ok(!solid(at, y + 0.68), label + ' blocked at ' + v)
            if (floor) assert.ok(!solid(at, y + 1.76), label + ' lintel')
          }
        }
        if (floor && near) {
          const [x, z] = point(w, u, d + 0.55)
          assert.ok(access.colliders.some(c => Math.hypot(c[0] - x, c[2] - z) < 0.1 &&
            Math.abs(c[1] + c[4] / 2 - floor) < 0.01), label + ' landing')
        }
      }
    }
    assert.deepEqual(profiles[0], profiles[1], id)
  }
}

test('North Escondido garages, pickets, entry headroom and upper landings', t =>
  check(t, north, 'escondido', 'escondido'))

const south = new Map([
  ['0055829', [[7, 1.77], [3, 1.17, 0, 40.4]]],
  ['0058002', [[3, 1.77]]],
  ['0050183', [[7, 1.94], [3, 0.96, 0, 40.34]]],
  ['0057702', [[3, 1.78]]],
  ['0057395', [[7, 1.79]]],
  ['0057249', [[3, 1.79]]],
  ['0057258', [[7, 1.79], [3, 1.09, 0, 40.25]]],
  ['0056486', [[3, 1.8]]],
  ['0042597', [[7, 1.81], [3, 1.07, 0, 40.15]]],
  ['0056737', [[3, 1.8]]],
  ['0039822', [[7, 1.81]]],
  ['0056295', [[3, 1.81]]],
  ['0039690', [[9, 1.8]]],
  ['0050240', [[3, 1.79]]],
  ['0055378', [[7, 1.78]]],
  ['0055271', [[3, 1.78]]],
  ['0014849', [[3, 3.26], [1, 12.33, 0, 38.98], [3, 7.49, -0.71]]],
])

test('South Escondido paired driveways, side steps and corner fence', t =>
  check(t, south, 'escondidoSouth', 'southEscondido'))
