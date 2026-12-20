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

// Surveyed start of the facade, direction, garage and pedestrian offsets and recesses.
const approaches = new Map([
  ['0055166', [-7972.752, 4794.895, 0.99339, 0.11477, 3.34, 2.27, 6.85, 5.16]],
  ['0096698', [-7964.925, 4795.197, 0.99492, 0.10068, 4.79, 1.14, 0.85, 5.16]],
  ['0092945', [-7957.478, 4796.529, 0.99461, 0.10372, 5.61, 0.87, 0.85, 5.16]],
  ['0087085', [-7949.999, 4797.224, 0.99454, 0.10435, 4.42, 1.18, 0.85, 5.16]],
  ['0094671', [-7942.068, 4797.104, 0.99474, 0.10244, 4.76, 0.96, 0.85, 5.16]],
  ['0084309', [-7934.525, 4798.198, 0.99519, 0.09795, 4.74, 1.16, 0.85, 5.16]],
  ['0093626', [-7926.925, 4799.051, 0.99513, 0.09857, 4.47, 1.16, 0.85, 5.16]],
  ['0094606', [-7919.568, 4799.741, 0.99367, 0.11234, 4.26, 0.57, 0.85, 5.16]],
  ['0035787', [-7912.029, 4800.896, 0.99337, 0.11499, 2.47, 0.48, 7.1, 1.12]],
  ['0093805', [-7902.93, 4802.409, 0.98417, 0.17723, 4.29, 0.86, 0.85, 5.16]],
  ['0066978', [-7895.613, 4804.765, 0.98349, 0.18096, 4.82, 1.13, 0.85, 0.44]],
  ['0078744', [-7888.581, 4808.957, 0.98349, 0.18096, 4.91, 1.38, 0.85, 5.16]],
  ['0076301', [-7881.91, 4814.735, 0.98349, 0.18096, 5.56, 0.9, 0.85, 3.53]],
  ['0094647', [-7875.369, 4820.841, 0.98349, 0.18096, 4.48, 1.18, 0.85, 2.6]],
])

test('Escolta recessed openings, stair headroom and picket return agree at both distances', async t => {
  const { server, Batch, contains, Wall, terrain, measuredRoof, point } = await setup(t)
  const { escoltaHome, escoltaSite, escoltaCuts } = await server.ssrLoadModule('/src/escolta.ts')
  const lots = read('-32_19').b.filter(l => escoltaSite(l.id))
  assert.equal(lots.length, 15)
  const cuts = []
  escoltaCuts((a, b, radius) => cuts.push([a, b, radius]))
  assert.equal(cuts.length, 4)
  for (const raw of lots) {
    const { p, id } = raw
    const profiles = []
    for (const near of [false, true]) {
      const b = new Batch(terrain, {})
      const lot = { ...raw }
      const access = { walker: { box: (...args) => args }, colliders: [] }
      assert.equal(escoltaHome(b, { ...lot, p: p.slice(1) }, near), undefined, id)
      const parts = escoltaHome(b, lot, near, near ? access : undefined)
      assert.ok(parts?.length, id)
      profiles.push(parts)
      assert.ok(parts.every(part => part.top > part.base && part.p.flat().every(Number.isFinite)), id)
      const solid = (pt, h) => parts.some(part => part.base <= h && part.top > h && contains(part.p, ...pt))
      if (id === '0053175') {
        const w = new Wall(b, ...p[4], ...p[5])
        assert.ok(solid(point(w, 7, 6.29), 38.67), id)
        assert.ok(!solid(point(w, 2.39, 0.33), 39.1), id)
        continue
      }
      const [x, z, dx, dz, u, garage, door, depth] = approaches.get(id)
      const w = new Wall(b, x, z, x + dx, z + dz)
      const floor = terrain.at(...point(w, u, -garage))
      assert.ok(measuredRoof(lot, ...point(w, u, -2)) > floor + 5.71, id)
      assert.equal(access.colliders.length, near && depth > 2 ? 2 : 0, id)
      for (const [center, reach] of [[u, garage], [door, depth]]) {
        for (let j = 0; j < 22; j++) {
          const d = j * reach / 22
          const h = floor + 1.91 + (center === door && reach > 2 ? 2.61 * Math.min(1, (d + 5.16 - reach) / 4.06) : 0)
          assert.ok(!solid(point(w, center, -d), h), id + ' blocked at ' + d)
        }
        assert.ok(solid(point(w, center, -reach - 0.16), floor + 1.54), id)
      }
    }
    assert.deepEqual(...profiles)
  }
})
