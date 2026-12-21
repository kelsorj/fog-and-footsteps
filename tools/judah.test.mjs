import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'
import * as R from '@dimforge/rapier3d-compat'

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))

test('Judah landmarks retain surveyed heights and all three portals are reachable uphill', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  const { judahBuilding, judahPalm } = await server.ssrLoadModule('/src/judah.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(bytes.buffer), (x) => x / 100),
  )
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  await R.init()
  const player = new Walker(terrain)
  t.after(() => player.world.free())
  const colliders = []
  const building = (tile, id) => read(tile).b.find((b) => b.id === id)
  const church = building('-24_9', '0000934')
  const bell = building('-35_8', '0005372')
  const lots = [church, bell, building('-34_8', '0007718'), building('-23_9', '0014899')]
  const dx = 0.9948,
    dz = 0.102
  function pt(u, v) {
    return [-5885.06 + dx * u - dz * v, 2426.665 + dz * u + dx * v]
  }
  for (const near of [false, true]) {
    for (const lot of lots) {
      const batch = new Batch(terrain, {})
      const build = (item) =>
        judahBuilding(batch, item, near, [], near ? { walker: player, colliders } : undefined)
      assert.equal(build({ ...lot, p: lot.p.slice(1) }), undefined)
      assert.equal(build({ ...lot, p: [[0, 0], ...lot.p.slice(1)] }), undefined)
      const parts = build(lot)
      assert.ok(parts.length > 0)
      for (const group of batch.surfaces.values()) assert.ok(group.xyz.every(Number.isFinite))
      for (const group of batch.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
      for (const part of parts) {
        assert.ok(part.top > part.base)
        if (near && lot === church) player.wall(part.p, part.base, part.top)
      }
      if (lot === bell) {
        const entry = new Wall(batch, ...bell.p[13], ...bell.p[14])
        const at = (d) => {
          const [x, , z] = entry.pt(entry.len / 2 + 0.1, 0, d + 3.05)
          return measuredRoof(bell, x, z)
        }
        assert.equal(at(-4.05), 34.69, 'Judah gable behind side entry')
        assert.equal(at(-1), 32.84, '43rd Avenue entrance gable')
        for (const d of [0.12, 1.5, 3.4, 7.5]) assert.equal(at(d), bell.base, 'side door approach')
        // Tower, gable, west wing and open court, in local street coordinates.
        for (const [u, d, level] of [
          [2.43, 2, 40.29],
          [7.8, 2, 34.69],
          [-3, 4, 33.08],
          [-11, 4, bell.base],
        ]) {
          const x = -8710.66 + dx * u + dz * d
          const z = 2134.06 + dz * u - dx * d
          assert.equal(measuredRoof(bell, x, z), level)
        }
      } else if (lot !== church)
        assert.equal(Math.max(...parts.map((p) => p.top)), lot.id === '0007718' ? 47.2 : 96.7)
    }
    for (const [u, v, top] of [
      [-10.8, -9.5, 129.67],
      [10.8, -9.5, 130.72],
      [0, -50.4, 117],
      [0, -24, 106.97],
    ]) {
      assert.ok(Math.abs(measuredRoof(church, ...pt(u, v)) - top) < 0.01)
    }
    assert.equal(colliders.length, near ? 3 : 0)
  }
  assert.ok(judahPalm(-5870.3, 2431.3))
  assert.ok(!judahPalm(-5870.3, 2431.4))
  for (const u of [-10.78, 0, 10.78]) {
    const [x, z] = pt(u, 0)
    const ground = terrain.at(...pt(u, 2.45))
    player.box(x, ground - 0.5, z, 5, 1, 11, -Math.atan2(dz, dx))
    player.spawn(...pt(u, 2.45))
    const distance = () => (player.position.z - z) * dx - (player.position.x - x) * dz
    for (let i = 0; i < 176; i++) player.tick(dz, -dx, 2.73)
    assert.ok(distance() < -3 && distance() > -3.52, 'stopped at portal ' + u)
    assert.ok(Math.abs(player.position.y - 0.88 - 82.96) < 0.12, 'top tread ' + u)
    for (let i = 0; i < 176; i++) player.tick(-dz, dx, 2.73)
    assert.ok(distance() > 2.4)
    assert.ok(Math.abs(player.position.y - 0.88 - ground) < 0.06, 'sidewalk ' + u)
  }
})

test('Judah from 28th to 31st keeps low shop windows, projecting bays and the actual roof profile', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { judahBuilding } = await server.ssrLoadModule('/src/judah.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(bytes.buffer), (x) => x / 100),
  )
  const lots = ['-29_9', '-30_9', '-30_8', '-31_8', '-31_9'].flatMap((tile) => read(tile).b)
  // Check a point inside each frontage, including both levels of the tile-capped building.
  for (const [id, start, end, height] of [
    ['0052636', 1, 2, 78.65],
    ['0017647', 1, 2, 75.55],
    ['0045762', 0, 1, 79.48],
    ['0020482', 0, 1, 77.4],
    ['0067520', 2, 6, 77.25],
    ['0034446', 0, 1, 76.35],
    ['0112646', 1, 2, 74.02],
    ['0015522', 1, 2, 75.1],
    ['0019673', 0, 1, 73.02],
    ['0017357', 0, 1, 72.18],
    ['0023106', 2, 3, 71.82],
    ['0007664', 0, 1, 77.59],
    ['0007804', 2, 3, 72.71],
    ['0008032', 0, 1, 73.28],
    ['0051087', 4, 10, 76.86],
    ['0018015', 2, 3, 73.37],
  ]) {
    const lot = lots.find((b) => b.id === id)
    for (const near of [true, false]) {
      const b = new Batch(terrain, {})
      const build = (item) => judahBuilding(b, item, near, [])
      assert.equal(build({ ...lot, p: lot.p.slice(1) }), undefined)
      assert.equal(build({ ...lot, p: [[0, 0], ...lot.p.slice(1)] }), undefined)
      const parts = build(lot)
      const w = new Wall(b, ...lot.p[start], ...lot.p[end])
      function at(depth) {
        const [x, , z] = w.pt(w.len / 2, 0, -depth)
        return measuredRoof(lot, x, z)
      }
      assert.equal(at(3), height, id)
      if (id === '0017357') assert.equal(at(12), 74.22)
      if (id === '0017647') assert.equal(at(1), 73.65)
      if (id === '0018015') {
        const [x, , z] = w.pt(2.05, 0, -1.46)
        assert.equal(measuredRoof(lot, x, z), 76.18)
        assert.equal(at(0.5), 72.43)
      }
      if (id === '0051087') {
        const [x, , z] = w.pt(1.3, 0, -2)
        assert.equal(measuredRoof(lot, x, z), 71.12)
      }
      for (const part of parts) {
        assert.ok(part.top > part.base)
        const a = part.p.reduce((sum, [x, z], i, p) => {
          const [u, v] = p[(i + 1) % p.length]
          return sum + x * v - z * u
        }, 0)
        assert.ok(Math.abs(a) > 0.01, id)
        const [x, , z] = w.pt(w.len / 2, 0, 0)
        if (part.base > terrain.at(x, z) && part.top > height)
          assert.ok(part.base - terrain.at(x, z) > 2.2, id)
      }
      for (const surface of b.surfaces.values()) assert.ok(surface.xyz.every(Number.isFinite))
      for (const group of b.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
    }
  }
})
