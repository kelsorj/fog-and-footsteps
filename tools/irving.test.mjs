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
  const { Batch, Elevation, contains, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { irvingBuilding, emptyIrvingLot, irvingTrees } = await server.ssrLoadModule('/src/irving.ts')
  const { point } = await server.ssrLoadModule('/src/houseDetails.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(bytes.buffer), (x) => x / 100),
  )
  const lots = ['-21_8', '-21_9', '-22_8', '-22_9', '-25_8', '-25_9'].flatMap((k) => read(k).b)
  const { streetTrees } = await server.ssrLoadModule('/src/planting.ts')
  const trees = streetTrees(read('planting'), '-25_8', read('-25_8').t)
  const planted = irvingTrees('-25_8', trees)
  assert.ok(planted.every(([x, z]) => Math.hypot(x + 6053, z - 2222.7) > 1.5))
  assert.equal(irvingTrees('-25_9', trees), trees)
  const moved = planted.filter(([x, z]) => !trees.some(([a, b]) => a === x && b === z))
  assert.equal(moved.length, 6)
  for (const [x, z] of moved) {
    const irvingAxis = 2217.34 + ((x + 6026.9) * 10.21) / 98.58
    assert.ok(z - irvingAxis > 5.8 && z - irvingAxis < 7.6)
    assert.ok(!lots.some((l) => contains(l.p, x, z)))
  }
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
      const access = { walker: { box: (...args) => args }, colliders: [] }
      const parts = irvingBuilding(b, lot, near, [], near ? access : undefined)
      const { p } = lot
      const open = (i, j, u, depth) => {
        const pt = point(new Wall(b, ...p[i], ...p[j]), u, depth)
        const y = terrain.at(...pt)
        return !parts.some((part) => part.base < y + 1.85 && part.top > y && contains(part.p, ...pt))
      }
      if (id === '0004052') {
        for (const u of [0.7, 2.69, 4.67]) {
          assert.ok(open(7, 0, u, -2.26))
          assert.ok(!open(7, 0, u, -2.37))
        }
        assert.ok(!open(7, 0, 5, -0.2))
      }
      if (id === '0035006') assert.ok(open(7, 4, 6.77, -0.8) && !open(7, 4, 6.77, -0.85))
      if (id === '0020014') {
        for (const u of [3.36, 4.4]) assert.ok(open(0, 1, u, -1.19) && !open(0, 1, u, -1.25))
        assert.ok(!open(0, 1, 1, -0.2))
      }
      if (near && (id === '0113149' || id === '0116378')) {
        const studio = id === '0113149'
        assert.ok(open(0, 1, studio ? 6.09 : 1.32, 1.72))
        const ramp = access.colliders.find((box) => typeof box[6] === 'object')
        assert.ok(ramp && ramp[6].x ** 2 + ramp[6].z ** 2 > 0.05)
        assert.equal(access.colliders.length, studio ? 1 : 2)
      }
      if (near && (id === '0098893' || id === '0116378')) {
        const deck = access.colliders.find((box) => typeof box[6] === 'number')
        assert.ok(deck && Math.abs(deck[1] + deck[4] / 2 - 80.28) < 0.01 && deck[5] > 1)
      }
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

test('Irving from 19th to 22nd has a walkable fuel court, narrow fence and recessed market doors', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, contains, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { irvingMarket, gardenPlan, irvingAprons, marketTrees } =
    await server.ssrLoadModule('/src/irvingMarket.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const { point } = await server.ssrLoadModule('/src/houseDetails.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(bytes.buffer), (x) => x / 100),
  )
  const lots = ['-26_8', '-27_8'].flatMap((k) => read(k).b)
  const trees = read('-27_8').t
  const moved = marketTrees('-27_8', trees)
  assert.equal(moved.length, trees.length)
  assert.ok(moved.some(([x, z]) => x === -6676.23 && z === 2122.6))
  assert.equal(moved.filter(([x, z], i) => x !== trees[i][0] || z !== trees[i][1]).length, 1)
  for (const pt of marketTrees('-26_8', []).concat([[-6676.23, 2122.6]])) {
    assert.ok(!lots.some((l) => contains(l.p, ...pt)))
  }
  const fence = lots.find((l) => l.id === '0125671')
  assert.ok(contains(fence.p, -6361, 2197))
  assert.equal(gardenPlan({ ...fence, p: fence.p.slice(1) }), undefined)
  assert.ok(!contains(gardenPlan(fence).p, -6361, 2197))
  const cuts = []
  irvingAprons((a, b, r) => cuts.push([a, b, r]))
  assert.equal(cuts.length, 4)
  assert.ok(cuts.every(([a, b, r]) => Math.hypot(a[0] - b[0], a[1] - b[1]) + 2 * r > 7))
  const roofs = {
    '0025525': 75.05,
    '0025224': 74.58,
    '0125671': 71.89,
    '0007694': 81.89,
    '0039061': 78.46,
    '0005082': 75.91,
    '0007474': 78.3,
    '0017510': 75.67,
    '0017201': 74.31,
    '0007695': 77.9,
  }
  for (const [id, top] of Object.entries(roofs)) {
    const raw = lots.find((l) => l.id === id)
    assert.ok(raw, id)
    const profiles = []
    for (const near of [true, false]) {
      const lot = gardenPlan(raw) ?? { ...raw }
      const { p } = lot
      const b = new Batch(terrain, {})
      for (const stale of [p.slice(1), [[0, 0], ...p.slice(1)]])
        assert.equal(irvingMarket(b, { ...lot, p: stale }, near), undefined)
      const parts = irvingMarket(b, lot, near)
      profiles.push(parts)
      assert.ok(Math.abs(lot.top - top) < 1e-6, id)
      assert.ok(parts.every((v) => v.base < v.top && v.p.length >= 3))
      for (const group of b.surfaces.values()) assert.ok(group.xyz.every(Number.isFinite))
      for (const group of b.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
      const blocked = ([x, z]) =>
        parts.some((part) => part.base < terrain.at(x, z) + 1.88 && contains(part.p, x, z))
      if (id === '0025525') {
        const w = new Wall(b, ...p[3], ...p[0])
        assert.equal(measuredRoof(lot, ...point(w, 9.3, -4.85)), 74)
        for (let lane of [2.8, 9.3, 15.8])
          for (let d = -13; d < 12; d += 0.25) assert.ok(!blocked(point(w, lane, d)))
        for (const x of [5.28, 13.32])
          for (const z of [-8.41, -1.29, -6.8, -2.9]) assert.ok(blocked(point(w, x, z)))
      }
      if (id === '0125671') {
        assert.ok(!blocked([-6361, 2197]))
        assert.ok(blocked(point(new Wall(b, ...p[1], ...p[2]), 4, -0.1)))
      }
      if (id === '0005082') {
        const front = new Wall(b, ...p[1], ...p[2])
        for (let d = 0; d >= -2.3; d -= 0.1) assert.ok(!blocked(point(front, front.len * 0.42, d)))
        assert.ok(blocked(point(front, front.len * 0.42, -2.5)))
        assert.ok(blocked(point(front, 1, -1.45)))
      }
    }
    assert.deepEqual(profiles[0], profiles[1])
  }
})

test('Western Irving separates exposed stairs, the foundation tower, and the upper shop floor', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { irvingSteps } = await server.ssrLoadModule('/src/irvingSteps.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const { point } = await server.ssrLoadModule('/src/houseDetails.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(bytes.buffer), (x) => x / 100),
  )
  const lots = ['-30_8', '-31_8', '-32_7', '-32_8'].flatMap((k) => read(k).b)
  const roofs = {
    '0172931': 60,
    '0075060': 64.16,
    '0101649': 62.5,
    '0078911': 62.4,
    '0012750': 65.99,
    '0165207': 57.34,
    '0013114': 61.19,
    '0128908': 59.2,
    '0166988': 50.37,
    '0073049': 55.1,
    '0074595': 55.8,
    '0017848': 58.86,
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
        assert.equal(irvingSteps(b, { ...lot, p: stale }, near), undefined)
      const parts = irvingSteps(b, lot, near)
      profiles.push(parts)
      assert.ok(parts?.length, id)
      assert.ok(Math.abs(lot.top - top) < 1e-6, id)
      assert.ok(parts.every((v) => v.base < v.top && v.p.length >= 3))
      for (const group of b.surfaces.values()) assert.ok(group.xyz.every(Number.isFinite))
      for (const group of b.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
      const height = (start, end, u, out) =>
        Number(measuredRoof(lot, ...point(new Wall(b, ...p[start], ...p[end]), u, out)).toFixed(4))
      if (id === '0012750') {
        assert.equal(height(2, 3, 2.1, -0.8), 65.99)
        assert.equal(height(2, 3, 5.4, -0.8), 62.92)
      }
      if (id === '0017848') {
        assert.equal(height(0, 1, 6, -1), 56.28)
        assert.equal(height(0, 1, 6, -4), 58.66)
      }
      if (id === '0013114') {
        for (const u of [8.6, 9.8]) {
          assert.equal(height(10, 19, u, -2), 57.74)
          assert.equal(height(10, 19, u, -5.1), 60.72)
        }
      }
      if (id === '0078911') assert.equal(height(2, 10, 6, 3), 58.33)
      if (id === '0101649') assert.equal(height(4, 13, 3, 3), 58.36)
    }
    assert.deepEqual(profiles[0], profiles[1])
  }
})

test('7th to 9th on Irving keeps the same roof, entry recesses, and shopfronts at both distances', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, contains, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { eighthAvenue } = await server.ssrLoadModule('/src/irvingEighth.ts')
  const { point } = await server.ssrLoadModule('/src/houseDetails.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(new Uint8Array(readFileSync('public/world/relief.bin')).buffer), (x) => x / 100),
  )
  const lots = read('-22_9').b
  const entries = {
    '0035967': [91.47, 3, 4, [[3.39, -1.1], [8.55, 0]]],
    '0009259': [88.31, 0, 1, [[1.65, -0.84], [3.36, -0.84], [6.48, 0], [7.92, 0.38], [9.3, 0.38], [13.69, 0]]],
    '0017415': [87.52, 1, 2, [[6.62, -0.61]]],
    '0017481': [89.76, 0, 1, [[1.08, 0], [4.02, 0]]],
    '0043570': [91.5, 0, 6, [[2.34, 0], [5.1, 0], [8.88, 0]]],
    '0015647': [94.44, 1, 2, [[4.58, 0], [5.82, 0]]],
    '0016180': [93.74, 0, 1, [[1, 0], [6.46, 0]]],
    '0018628': [98.04, 3, 12, [[3.28, -0.51], [6.31, -0.51], [13.34, -0.51]]],
    '0007524': [89.33, 5, 6, [[3.74, 0], [5.42, 0]]],
    '0004805': [90.18, 4, 5, [[3.86, 0], [12.01, 0], [17.2, 0], [34.22, 0]]],
    '0004904': [86.73, 8, 9, [[19.45, 0]]],
  }
  for (const [id, [height, start, end, doors]] of Object.entries(entries)) {
    const raw = lots.find((l) => l.id === id)
    assert.ok(raw, id)
    const profiles = []
    for (const near of [true, false]) {
      const b = new Batch(terrain, {})
      const lot = { ...raw }
      const { p } = lot
      assert.equal(eighthAvenue(b, { ...lot, p: p.slice(1) }, near), undefined)
      assert.equal(eighthAvenue(b, { ...lot, p: [[1, 2], ...p.slice(1)] }, near), undefined)
      const parts = eighthAvenue(b, lot, near)
      profiles.push(parts)
      assert.equal(lot.top, height, id)
      const wall = new Wall(b, ...p[start], ...p[end])
      const solid = (u, d) => {
        const pt = point(wall, u, d)
        const y = terrain.at(...pt)
        return parts.some((part) => part.base < y + 1.85 && part.top > y && contains(part.p, ...pt))
      }
      for (const [u, d] of doors) {
        assert.ok(solid(u, d - 0.03), id + ' threshold ' + u)
        for (let offset = d + 0.03; offset < 4; offset += 0.2) assert.ok(!solid(u, offset), id + ' approach ' + u)
      }
      if (id === '0016180') {
        assert.equal(measuredRoof(lot, ...point(wall, 4, -10)), 93.74)
        assert.equal(measuredRoof(lot, ...point(wall, 4, -25)), 90.11)
      }
      for (const group of b.surfaces.values()) assert.ok(group.xyz.every(Number.isFinite))
      for (const group of b.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
    }
    assert.deepEqual(...profiles)
  }
})
