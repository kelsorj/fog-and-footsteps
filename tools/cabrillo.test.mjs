import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))

test('Cabrillo roofs, overhangs and garage approaches agree across the tile boundary', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { cabrilloBuilding, cabrilloDrives, cabrilloTree } = await server.ssrLoadModule('/src/cabrillo.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(bytes.buffer), (x) => x / 100),
  )
  const lots = ['-31_3', '-32_3', '-33_2', '-33_3'].flatMap((k) => read(k).b)
  const heights = {
    '0032832': 56.07,
    '0053768': 56.12,
    '0113704': 56.72,
    '0161309': 47.52,
    '0110651': 54.26,
    '0050608': 52.37,
    '0047519': 53.89,
    '0023739': 55.19,
    '0042314': 53.49,
    '0130659': 55.13,
  }
  const all = []
  for (const lot of lots) {
    const profiles = []
    for (const near of [false, true]) {
      const b = new Batch(terrain, {})
      const item = { ...lot }
      const parts = cabrilloBuilding(b, item, near)
      if (!(lot.id in heights)) {
        assert.equal(parts, undefined)
        continue
      }
      assert.equal(cabrilloBuilding(b, { ...lot, p: lot.p.slice(1) }, near), undefined)
      assert.equal(cabrilloBuilding(b, { ...lot, p: [...lot.p.slice(1), lot.p[0]] }, near), undefined)
      assert.ok(parts.length)
      assert.ok(Math.abs(heights[lot.id] - item.top) < 0.001)
      profiles.push(parts)
      if (near) all.push(parts)
      for (const group of b.surfaces.values()) assert.ok(group.xyz.every(Number.isFinite))
      for (const group of b.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
      if (lot.id === '0032832') assert.equal(measuredRoof(item, -7747, 828), 48.78)
      if (lot.id === '0023739') assert.equal(measuredRoof(item, -8016, 796), 50.56)
    }
    assert.deepEqual(profiles[0], profiles[1])
  }
  assert.equal(all.length, 10)
  const { streetTrees } = await server.ssrLoadModule('/src/planting.ts')
  const plan = read('planting')
  const trees = ['-31_3', '-32_3', '-33_3'].flatMap((k) => streetTrees(plan, k, read(k).t)).map(cabrilloTree)
  const linked = new Set()
  cabrilloDrives(lots, ([x, z], [u, v], width) => {
    const d = Math.hypot(x - u, z - v)
    assert.ok(d > 4 && d < 11 && width > 2.5)
    assert.ok(Math.abs(Math.abs(v - 771.85 - 0.10146 * (u + 7971.4)) - 4.47) < 0.09)
    const i = all.findIndex((parts) =>
      parts.some(
        (part) =>
          part.base < terrain.at(x, z) + 1 && contains(part.p, x + (x - u) * 0.02, z + (z - v) * 0.02),
      ),
    )
    assert.ok(i >= 0, [x, z].join(','))
    for (const [a, b] of trees) {
      const t = Math.min(1, Math.max(0, ((a - x) * (u - x) + (b - z) * (v - z)) / d ** 2))
      assert.ok(Math.hypot(a - x - t * (u - x), b - z - t * (v - z)) > width / 2 + 0.23, 'Tree at ' + [a, b])
    }
    linked.add(i)
  })
  assert.equal(linked.size, 10)
})
