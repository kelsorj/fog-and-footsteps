import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))

test('Lincoln Way keeps the pump lanes open between posts and preserves neighboring roof heights', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, contains, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { lincolnBuilding } = await server.ssrLoadModule('/src/lincoln.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const { point } = await server.ssrLoadModule('/src/houseDetails.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(bytes.buffer), (x) => x / 100),
  )
  const lots = ['-22_8', '-26_7', '-26_8', '-25_8', '-29_7', '-30_7'].flatMap((key) => read(key).b)
  const lincoln = ['-29_7', '-30_7'].flatMap((key) => read(key).r).filter(([name]) => name === 'Lincoln')
  function clearance([x, z]) {
    let closest = Infinity
    for (const [, width, line] of lincoln) {
      for (let i = 1; i < line.length; i++) {
        const [a, b] = line[i - 1]
        const dx = line[i][0] - a, dz = line[i][1] - b
        const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1)))
        closest = Math.min(closest, Math.hypot(x - a - t * dx, z - b - t * dz) - width / 2)
      }
    }
    return closest
  }
  assert.ok(lincoln.length)
  const roofs = {
    '0039234': 66.77,
    '0150780': 68.56,
    '0146129': 69.54,
    '0076740': 68.53,
    '0028652': 69.88,
    '0165271': 62.46,
    '0082959': 67.39,
    '0022841': 67.36,
    '0132401': 67.68,
    '0120778': 67.43,
    '0143416': 67.82,
    '0033383': 67.95,
    '0025815': 73.35,
    '0016949': 75,
    '0072134': 78.04,
    '0171914': 71.11,
    '0126202': 82.11,
    '0006205': 101.42,
    '0138549': 83.85,
    '0025597': 88.9,
    '0107865': 85.57,
    '0050449': 89.67,
    '0093909': 87.08,
    '0036710': 89.21,
    '0058031': 89.3,
    '0079955': 88.88,
    '0021620': 88.45,
    '0018869': 92.8,
    '0033513': 92.3,
    '0040104': 87.83,
    '0137033': 83.07,
    '0035357': 87.94,
  }
  for (const [id, top] of Object.entries(roofs)) {
    const raw = lots.find((l) => l.id === id)
    assert.ok(raw, id)
    const profiles = []
    for (const near of [true, false]) {
      const lot = { ...raw }
      const { p } = lot
      const b = new Batch(terrain, {})
      for (const stale of [p.slice(1), [[0, 0], ...p.slice(1)]])
        assert.equal(lincolnBuilding(b, { ...lot, p: stale }, near), undefined)
      const parts = lincolnBuilding(b, lot, near)
      profiles.push(parts)
      assert.ok(parts?.length, id)
      assert.ok(Math.abs(lot.top - top) < 1e-6, id)
      assert.ok(parts.every((v) => v.base < v.top && v.p.length >= 3))
      for (const group of b.surfaces.values()) assert.ok(group.xyz.every(Number.isFinite))
      for (const group of b.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
      if (p[0][0] < -7100) {
        for (const part of parts) {
          const limit = part.base > raw.base + 2 ? 0.3 : 1.05
          for (const v of part.p) assert.ok(clearance(v) > limit, id + ' at ' + v + ' has gap ' + clearance(v))
        }
      }
      if (id === '0028652') {
        const entry = new Wall(b, ...p[15], ...p[16])
        assert.equal(measuredRoof(lot, ...point(entry, 2.14, 1.6)), 61.43)
        const front = new Wall(b, ...p[0], ...p[1])
        assert.equal(measuredRoof(lot, ...point(front, 2.5, -1)), 64.2)
        assert.equal(measuredRoof(lot, ...point(front, 2.5, -4)), 67.45)
        assert.equal(measuredRoof(lot, ...point(front, 2.5, -9)), 69.88)
        assert.equal(measuredRoof(lot, ...point(front, 13.8, -9)), raw.base)
      }
      if (id === '0006205') {
        const front = new Wall(b, ...p[5], ...p[0])
        assert.equal(measuredRoof(lot, ...point(front, 8, -14)), 101.42)
        assert.equal(measuredRoof(lot, ...point(front, 14, -14)), lot.base)
        assert.equal(measuredRoof(lot, ...point(front, 14, -7)), 97.68)
      }
      if (id === '0016949' || id === '0025815') {
        const ref = lots.find((l) => l.id === '0025815').p
        const w = new Wall(b, ...ref[1], ...ref[2])
        const blocked = ([x, z]) =>
          parts.some((part) => part.base < terrain.at(x, z) + 1.88 && contains(part.p, x, z))
        for (let d = -10; d <= 18; d += 0.25)
          for (const u of [-18.8, 0, 8.1, 16]) assert.ok(!blocked(point(w, u, -d)))
        if (id === '0016949') {
          assert.ok(blocked(point(w, -8, 5)))
          assert.ok(!blocked(point(w, -8, -20)))
          assert.equal(measuredRoof(lot, ...point(w, -18.83, 2)), 74.85)
        } else {
          assert.equal(measuredRoof(lot, ...point(w, 8, -6)), 72.93)
          for (const u of [4.07, 12.11])
            for (const v of [3.43, 5.96, 8.49]) assert.ok(blocked(point(w, u, -v)))
        }
      }
      if (id === '0018869') {
        // Side windows must stay on the long wall, clear of Eighth Avenue.
        const limit = Math.max(...p.map(([x]) => x)) + 0.5
        for (const { xyz } of b.surfaces.values())
          for (let i = 0; i < xyz.length; i += 3) assert.ok(xyz[i] < limit)
      }
      if (id === '0025597') {
        const w = new Wall(b, ...p[0], ...p[1])
        const blocked = ([x, z]) =>
          parts.some((part) => part.base < terrain.at(x, z) + 1.88 && contains(part.p, x, z))
        for (let d = -14; d <= 2; d += 0.25) assert.ok(!blocked(point(w, 5.5, d)))
        for (const u of [1.44, 9.6]) for (const d of [-2.74, -5.56, -8.31]) assert.ok(blocked(point(w, u, d)))
        assert.equal(measuredRoof(lot, ...point(w, 5.5, -5.55)), 86.33)
      }
    }
    assert.deepEqual(profiles[0], profiles[1])
  }
})
