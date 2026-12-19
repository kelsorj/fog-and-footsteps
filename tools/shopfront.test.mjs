import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'
import { lookup } from '../src/roofTones.ts'
import { shopWall, storefront } from '../src/shopfront.ts'

const read = (file) => JSON.parse(readFileSync(file))
const data = readFileSync('public/world/shopfronts.bin')
const pairs = new Uint32Array(data.buffer, data.byteOffset, data.byteLength / 4)

test('Retail walls agree with parcel counts and keep valid, distinct edge indices', () => {
  const stats = read('docs/shop-survey.json')
  assert.equal(pairs.length, stats.buildings * 2)
  assert.equal(stats.buildings, stats.retail + stats.mixedRetail)
  let total = 0,
    single = 0
  for (let i = 0; i < pairs.length; i += 2) {
    assert.ok(!i || pairs[i] > pairs[i - 2])
    const code = pairs[i + 1],
      size = (code >>> 24) & 31
    const selected = Array.from({ length: size }, (_, j) => shopWall(code, size, j)).filter(Boolean)
    assert.ok(selected.length > 0)
    assert.equal(shopWall(code, size + 1, 0), 0)
    total += selected.length
    if (selected.includes(1)) single++
  }
  assert.equal(single, stats.singleFloor)
  assert.equal(total, stats.walls)
  assert.equal(shopWall(0, 4, 0), 0)
  assert.equal(shopWall((4 << 24) | 17, 4, 0), 0)
  assert.equal(shopWall(lookup(pairs, '0010956'), 4, 0), 1)
  assert.equal(shopWall(lookup(pairs, '0010956'), 4, 1), 0)
  assert.equal(shopWall(lookup(pairs, '0011422'), 4, 1), 1)
  assert.equal(shopWall(lookup(pairs, '0043226'), 7, 5), 2)
})

test('Storefronts step at the sidewalk and leave a steep or low wall intact', () => {
  const y = []
  const wall = {
    len: 15,
    b: { at: (x) => 4 + x * 0.03, quad() {}, triangle() {} },
    pt: (u, h) => [u, h, 0],
    face: (_, c, u, h, w, d) => {
      assert.ok(w > 0 && d > 0)
      y.push(h + d)
    },
    ledge: (c, u, h, w, d) => {
      assert.ok(w > 0 && d > 0)
      y.push(h + d / 2)
    },
  }
  assert.ok(storefront(wall, '0010956', 4, 8))
  assert.ok(y.length > 20 && Math.max(...y) < 8)
  y.length = 0
  assert.equal(storefront(wall, '0010956', 4, 6.8), false)
  wall.b.at = (x) => (x < 10 ? 4 : 4 + (x - 10) / 3)
  assert.equal(storefront(wall, '0010956', 4, 10), false)
  assert.equal(y.length, 0)
})

test('The three Noriega arcade fronts follow the measured returns and leave party walls alone', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { noriegaArcade } = await server.ssrLoadModule('/src/noriegaShops.ts')
  const { b } = read('public/world/-32_12.json')
  for (const id of ['0018815', '0020782', '0032392']) {
    const { p, base, top } = b.find((r) => r.id === id)
    const batch = new Batch({ at: () => base }, {})
    for (const [i, a] of p.entries()) {
      const w = new Wall(batch, ...a, ...p[(i + 1) % p.length])
      assert.equal(noriegaArcade(w, id, p, i, base - 2, top), i < (id === '0018815' ? 5 : 4))
      assert.equal(noriegaArcade(w, id, p.slice(1), i, base - 2, top), false)
    }
    const { xyz } = batch.surface('flat')
    assert.ok(xyz.length > 300 && xyz.every(Number.isFinite))
    assert.ok(Math.max(...xyz.filter((_, i) => i % 3 === 1)) > top)
  }
})
