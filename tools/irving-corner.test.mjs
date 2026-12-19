import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))

test('Irving and 21st preserve the storefront recess, porch steps and individual roof heights', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, contains, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { irvingCorner } = await server.ssrLoadModule('/src/irvingCorner.ts')
  const { point } = await server.ssrLoadModule('/src/houseDetails.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(bytes.buffer), (x) => x / 100),
  )
  const lots = read('-27_8').b
  const sites = new Map([
    ['0004417', [0, 1, 75.83, 0]],
    ['0013893', [6, 7, 77.78, 2]],
    ['0073504', [0, 1, 75.54, 1]],
    ['0050071', [3, 0, 76.12, 0]],
    ['0129692', [5, 6, 73.08, 1]],
    ['0022717', [0, 1, 76.14, 0]],
    ['0128250', [4, 9, 75.68, 1]],
    ['0037020', [0, 1, 72.91, 0]],
  ])
  for (const source of lots) {
    const id = source.id
    const b = new Batch(terrain, {})
    if (!sites.has(id)) {
      assert.equal(irvingCorner(b, source, true, []), undefined)
      continue
    }
    const [l, r, height, stairs] = sites.get(id)
    const w = new Wall(b, ...source.p[l], ...source.p[r])
    const at = (x, z) => point(w, x, z)
    for (const p of [source.p.slice(1), [...source.p.slice(1), source.p[0]]])
      assert.equal(irvingCorner(b, { ...source, p }, true, []), undefined)
    const profiles = []
    for (const near of [false, true]) {
      const lot = { ...source }
      const access = { walker: { box: (...args) => args }, colliders: [] }
      const parts = irvingCorner(b, lot, near, [], near ? access : undefined)
      assert.equal(lot.top, height, id)
      assert.equal(access.colliders.length, near ? stairs * 2 : 0, id)
      profiles.push(parts)
      const atHeight = (u, d, y) => parts.filter((p) => contains(p.p, ...at(u, d)) && y > p.base && y < p.top)
      assert.ok(atHeight(w.len / 2, -5, 70).length, id)
      if (id === '0004417') {
        assert.equal(atHeight(w.len - 2, -0.75, 69).length, 0)
        assert.equal(atHeight(w.len - 2, -0.75, 73).length, 1)
        assert.equal(atHeight(w.len - 2, -1.62, 69).length, 1)
        assert.equal(measuredRoof(lot, ...at(12, -3)), 75.83)
        assert.equal(measuredRoof(lot, ...at(12, -14)), 72.28)
        assert.equal(measuredRoof(lot, ...at(26, -20)), 73.68)
        assert.equal(measuredRoof(lot, ...at(2, -12)), 73.45)
      }
      if (id === '0128250') assert.equal(atHeight(5.2, 2, 68).length, 0)
      if (id === '0129692') assert.equal(atHeight(-0.5, -2, 69).length, 0)
      if (id === '0050071' || id === '0022717') {
        assert.equal(atHeight(1.82, 0.61, 68).length, 0)
        assert.equal(atHeight(1.82, 0.61, 72).length, 1)
      }
      for (const group of b.surfaces.values()) assert.ok(group.xyz.every(Number.isFinite))
      for (const group of b.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
    }
    assert.deepEqual(profiles[0], profiles[1])
    sites.delete(id)
  }
  assert.equal(sites.size, 0)
})
