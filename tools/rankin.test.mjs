import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))

test('Rankin row steps downhill, with a low garage off Quesada and nine drives reaching their curbs', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { rankinRow, rankinDrives } = await server.ssrLoadModule('/src/rankin.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(bytes.buffer), (x) => x / 100),
  )
  const tile = read('-1_24')
  const row = [
    ['0068329', 22.68, 2, 2.1],
    ['0137221', 21.87, 0, 5.6],
    ['0139658', 20.96, 0, 1.9],
    ['0141372', 20.02, 7, 5.6],
    ['0137406', 19.1, 0, 1.9],
    ['0142121', 18.25, 0, 5.6],
    ['0136192', 17.2, 0, 1.9],
    ['0140470', 16.38, 0, 5.6],
  ]
  for (const [id, top, edge, u] of row) {
    const lot = tile.b.find((b) => b.id === id)
    const parts = []
    for (const near of [false, true]) {
      const b = new Batch(terrain, {})
      const build = (item) => rankinRow(b, item, near)
      for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]]) {
        const stale = { ...lot, p }
        assert.equal(build(stale), undefined)
        rankinDrives([stale], () => assert.fail('stale ring'))
      }
      const pieces = build(lot)
      const p = lot.p
      const w = new Wall(b, ...p[edge], ...p[(edge + 1) % p.length])
      const [x, , z] = w.pt(u, 0, 0.5)
      const roof = (w, u, d) => {
        const [x, , z] = w.pt(u, 0, -d)
        return measuredRoof(lot, x, z)
      }
      assert.equal(roof(w, 3.75, 6), top, id)
      assert.ok(measuredRoof(lot, x, z) > top, id)
      assert.ok(pieces.find((part) => part.base > top - 3.3 && part.top > top).base - b.at(x, z) > 2.05, id)
      if (id === '0068329') assert.equal(roof(new Wall(b, ...p[1], ...p[2]), 3.8, 2), 18.35)
      for (const group of b.surfaces.values()) assert.ok(group.xyz.every(Number.isFinite))
      for (const group of b.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
      for (const part of pieces) assert.ok(part.top > part.base)
      parts.push(pieces)
    }
    assert.deepEqual(parts[0], parts[1], id)
  }
  let drives = 0
  rankinDrives(tile.b, ([x, z], [a, c], width) => {
    drives++
    const depth = Math.hypot(x - a, z - c)
    assert.ok(width > 2.62 && depth > 7 && depth < 9)
    const road = tile.r.find(
      ([name, , [[u, v], [j, k]]]) =>
        name === (x < a ? 'Rankin' : 'Quesada') &&
        j < 0 &&
        (u === 0.61 || (name === 'Quesada' && u === -59.35)),
    )
    const [, w, [[u, v], [j, k]]] = road
    const distance = Math.abs((j - u) * (c - v) - (k - v) * (a - u)) / Math.hypot(j - u, k - v)
    assert.ok(Math.abs(distance - w / 2) < 0.001)
  })
  assert.equal(drives, 9)
})
