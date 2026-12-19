import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))

test('Irving roof steps, setback entrances, and the empty 16th Avenue parcel survive detail changes', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { irvingBuilding, emptyIrvingLot, irvingTree } = await server.ssrLoadModule('/src/irving.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(bytes.buffer), (x) => x / 100),
  )
  const lots = ['-21_8', '-21_9', '-22_8', '-22_9', '-25_8', '-25_9'].flatMap((k) => read(k).b)
  const trees = read('-25_8').t
  const moved = trees.map(irvingTree).filter((pt, i) => pt !== trees[i])
  assert.equal(moved.length, 1)
  const [[x, z]] = moved
  const irvingAxis = 2217.34 + ((x + 6026.9) * 10.21) / 98.58
  assert.ok(z - irvingAxis > 5.8 && z - irvingAxis < 7.6)
  const empty = lots.filter(emptyIrvingLot)
  assert.deepEqual(
    empty.map((l) => l.id),
    ['0161745'],
  )
  assert.ok(contains(empty[0].p, -6114, 2228))
  assert.equal(emptyIrvingLot({ ...empty[0], p: empty[0].p.slice(1) }), false)
  const roofs = {
    '0021188': 98.3,
    '0014674': 98.36,
    '0004052': 92.25,
    '0010147': 96.27,
    '0020014': 90.09,
    '0014229': 88.4,
    '0008519': 87.59,
    '0018413': 89.1,
    '0026973': 88.32,
    '0089059': 89.1,
    '0035006': 88.28,
    '0139593': 90.61,
    '0113149': 87.04,
    '0084226': 87.04,
    '0098893': 86.71,
    '0116378': 87.48,
  }
  for (const [id, height] of Object.entries(roofs)) {
    const raw = lots.find((l) => l.id === id)
    const profiles = []
    for (const near of [false, true]) {
      const lot = { ...raw }
      const b = new Batch(terrain, {})
      for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
        assert.equal(irvingBuilding(b, { ...lot, p }, near), undefined)
      const parts = irvingBuilding(b, lot, near)
      profiles.push(parts)
      assert.ok(Math.abs(lot.top - height) < 1e-6, id)
      for (const { p, base, top } of parts) {
        assert.ok(top > base && p.length >= 3)
        assert.ok(!contains(p, -6114, 2228))
      }
      for (const group of b.surfaces.values()) assert.ok(group.xyz.every(Number.isFinite))
      for (const group of b.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
      if (id === '0026973') {
        // Windows belong on the long wall facing 15th, clear of the short corner return.
        const xyz = b.surfaces.get('flat').xyz
        assert.equal(measuredRoof(lot, -6044, 2244), 85.11)
        assert.equal(measuredRoof(lot, -6044, 2235), 88.32)
        const sideWindow = (low, high) =>
          xyz.some(
            (x, i) =>
              i % 3 === 0 &&
              x > -6042.65 &&
              x < -6040.55 &&
              xyz[i + 1] > low &&
              xyz[i + 1] < high &&
              xyz[i + 2] > 2241 &&
              xyz[i + 2] < 2243,
          )
        assert.ok(sideWindow(82, 84.4))
        assert.ok(!sideWindow(85.2, 87.5))
      }
      if (id === '0014674') {
        assert.equal(measuredRoof(lot, -5323, 2307), 98.36)
        assert.equal(measuredRoof(lot, -5325, 2325), 90.08)
      }
      if (id === '0018413') assert.ok(!parts.some((t) => t.base < 83 && contains(t.p, -5431, 2265)))
      if (id === '0098893') {
        assert.ok(parts.some((t) => contains(t.p, -6111.3, 2219.45)))
        assert.ok(!parts.some((t) => contains(t.p, -6107.6, 2219.85)))
      }
    }
    assert.deepEqual(profiles[0], profiles[1])
  }
})
