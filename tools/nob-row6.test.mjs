import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const lots = new Map([...read('0_-2').b, ...read('0_-3').b].map((lot) => [lot.id, lot]))
async function scene(t) {
  const vite = await createServer({
    configFile: false,
    // The unrelated shadow renderer initializes a browser canvas on import.
    plugins: [
      {
        name: 'skip-street-canvas',
        load(id) {
          if (id.endsWith('/src/streets.ts')) return 'export function shadow(){throw new Error("unexpected shadow")}'
        },
      },
    ],
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => vite.close())
  const { Batch, contains } = await vite.ssrLoadModule('/src/geometry.ts')
  const { nobRow6, nobRow6Site } = await vite.ssrLoadModule('/src/nobRow6.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  return { Batch, contains, nobRow6, nobRow6Site, measuredRoof, vite }
}
const roofs = [
  ['0109266', 11, -450, 48.63],
  ['0026509', 14, -440, 52.09],
  ['0027060', 13, -425, 53.65],
  ['0025228', 23, -413, 53.7],
  ['0014565', 40, -418, 54.02],
  ['0013978', 65, -418, 51.91],
]
const terrain = { at: (x, z) => 43.67 - (x - 9) * 0.093 + (z + 410) * 0.09 }
test('The six Powell and Jackson buildings keep measured planes, courts and portals at both detail levels', async (t) => {
  const { Batch, nobRow6, nobRow6Site, measuredRoof } = await scene(t)
  const near = new Batch(terrain, {}),
    far = new Batch(terrain, {})
  assert.deepEqual([...lots.keys()].filter(nobRow6Site).sort(), roofs.map((r) => r[0]).sort())
  for (const [id, x, z, h] of roofs) {
    const lot = lots.get(id)
    const parts = nobRow6(near, lot, true)
    assert.equal(measuredRoof(lot, x, z), h, id)
    assert.deepEqual(nobRow6(far, lot, false), parts, id)
    assert.equal(measuredRoof(lot, x, z), h, id)
    for (const { p, base, top } of parts) {
      assert.ok(p.length >= 3 && base < top, id)
      let twiceArea = 0
      for (const [i, [x, z]] of p.entries()) {
        const [x2, z2] = p[(i + 1) % p.length]
        assert.ok(Math.hypot(x2 - x, z2 - z) > 0.001, id)
        twiceArea += x * z2 - z * x2
      }
      assert.ok(twiceArea < -0.01, id)
    }
  }
  for (const [id, x, z, h] of [
    ['0109266', 18, -448, 52.15],
    ['0109266', 22, -448, 51.45],
    ['0026509', 18, -435, 54.43],
    ['0027060', 14, -424, 56.1],
    ['0025228', 16, -418, 57.98],
    ['0025228', 18.6, -419, 55.06],
    ['0013978', 57, -418, 53.12],
  ])
    assert.equal(measuredRoof(lots.get(id), x, z), h, id)
  for (const b of [near, far]) {
    for (const surface of b.surfaces.values())
      assert.ok([surface.xyz, surface.uv, surface.rgb].every((v) => v.every(Number.isFinite)))
    for (const { matrices } of b.instances.values()) assert.ok(matrices.every(Number.isFinite))
    assert.ok(b.surfaces.size + b.instances.size <= 9)
  }
  assert.ok(near.surfaces.has('glass') && !far.surfaces.has('glass'))
})

test('Do not claim neighboring sites, rear courts or mismatched lot rings', async (t) => {
  const { Batch, nobRow6, nobRow6Site } = await scene(t)
  const b = new Batch(terrain, {})
  for (const [id] of roofs) {
    const lot = lots.get(id)
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
      assert.equal(nobRow6(b, { ...lot, p }, true), undefined)
  }
  for (const id of ['0014054', '0111012', '0114820', '0120907', '0003733', '0067256', '0023240', 'toString']) {
    assert.equal(nobRow6Site(id), false)
    assert.equal(nobRow6(b, { id, p: [] }, true), undefined)
  }
  assert.equal(b.surfaces.size + b.instances.size, 0)
})

test('The alley mouths and three inner courts stay open across both levels of detail', async (t) => {
  const { Batch, nobRow6, contains } = await scene(t)
  for (const near of [false, true]) {
    const b = new Batch(terrain, {})
    const all = roofs.flatMap(([id]) => nobRow6(b, lots.get(id), near))
    for (const [x, z] of [
      [17.3, -442],
      [17.2, -433],
      [17.4, -422.7],
      [7.8, -448],
      [7.8, -417],
      [39.9, -408.1],
      [63.26, -408.1],
      [26.88, -418],
      [32.31, -422],
      [68.75, -422],
    ])
      assert.equal(
        all.some(({ p }) => contains(p, x, z)),
        false,
        [x, z].join(','),
      )
    for (const [x, z] of [
      [8.97, -449.6],
      [9.01, -441],
      [9.14, -431.2],
      [18, -410],
      [41.56, -410],
      [63.15, -410],
    ]) {
      const hits = all.filter(({ p }) => contains(p, x, z))
      assert.equal(hits.length, 1, [x, z].join(','))
      assert.ok(hits[0].base > terrain.at(x, z) + 2.2)
    }
  }
})
test('The shops, Powell stair and corner office remain reachable through the real cutouts', async (t) => {
  const { Batch, nobRow6, vite } = await scene(t)
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  for (const [id, from, to, grade, floor] of [
    ['0109266', [6, -451.55], [9.93, -451.55], 40.11, 40.11],
    ['0026509', [6, -440.93], [9.68, -440.93], 41.39, 41.39],
    ['0026509', [6, -436.01], [10.45, -436.01], 41.84, 42.32],
    ['0027060', [6, -431.02], [9.55, -431.02], 42.28, 42.28],
    ['0027060', [6, -426.26], [9.78, -426.26], 42.6, 42.6],
    ['0027060', [6, -422.97], [9.92, -422.97], 42.88, 42.88],
    ['0025228', [17.71, -407], [17.71, -411.4], 42.9, 42.9],
    ['0014565', [34.55, -407], [34.55, -409.93], 41.25, 41.25],
    ['0014565', [39.38, -407], [39.38, -410.31], 40.81, 40.81],
    ['0014565', [41.5, -407], [41.5, -409.92], 40.68, 40.68],
    ['0014565', [48.25, -407], [48.25, -410.06], 39.99, 39.99],
    ['0013978', [51.93, -407], [51.93, -410.08], 39.5, 39.5],
    ['0013978', [56.63, -407], [56.63, -410.36], 39.11, 39.11],
    ['0013978', [62.81, -407], [62.81, -410.74], 38.58, 38.58],
  ]) {
    const site = { at: () => grade }
    const walker = new Walker(site)
    t.after(() => walker.world.free())
    const parts = nobRow6(new Batch(site, {}), lots.get(id), true, { walker, colliders: [] })
    walker.box(from[0], grade - 0.5, from[1], 24, 1, 24)
    for (const { p, base, top } of parts) walker.wall(p, base, top)
    walker.spawn(...from)
    const dx = Math.sign(to[0] - from[0]),
      dz = Math.sign(to[1] - from[1])
    for (let i = 0; i < 176; i++) walker.tick(dx, dz, 3)
    assert.ok(
      Math.hypot(walker.position.x - to[0], walker.position.z - to[1]) < 0.09,
      id + ' ' + walker.position.toArray(),
    )
    assert.ok(Math.abs(walker.position.y - floor - 0.88) < 0.12, id + ' ' + walker.position.toArray())
    for (let i = 0; i < 174; i++) walker.tick(-dx, -dz, 3)
    assert.ok(Math.hypot(walker.position.x - to[0], walker.position.z - to[1]) > 7.1, id)
  }
})

test('The upper room and the transom of the two-level Powell shop do not overlap', async (t) => {
  const { Batch, nobRow6 } = await scene(t)
  const b = new Batch({ at: () => 40.7 }, {})
  nobRow6(b, lots.get('0109266'), true)
  const { xyz } = b.surfaces.get('glass')
  const strip = []
  for (let i = 0; i < xyz.length; i += 3) {
    const [x, y, z] = xyz.slice(i, i + 3)
    if (x < 8.94 && z > -447.88 && z < -446.71) strip.push(y)
  }
  assert.ok(strip.some((y) => y > 43.4 && y < 43.92))
  assert.ok(strip.some((y) => y > 46.4))
  assert.ok(strip.every((y) => y <= 43.92 || y >= 45.04))
})

test('Only the two points absent at the seafood counter and Trenton corner lose their foliage', async (t) => {
  const { Batch, vite } = await scene(t)
  const { nobRow6Canopies } = await vite.ssrLoadModule('/src/nobRow6.ts')
  const { urbanTrees } = await vite.ssrLoadModule('/src/trees.ts')
  const { streetTrees, canopyLimits } = await vite.ssrLoadModule('/src/planting.ts')
  const planting = read('planting')
  const points = streetTrees(planting, '0_-2', read('0_-2').t)
  const limits = canopyLimits(planting.young['0_-2'])
  const expected = new Map(limits)
  expected.set('60.3,-409.9', 0)
  expected.set('69.2,-411.4', 0)
  const render = () => {
    const b = new Batch(terrain, { leaves: {} })
    urbanTrees(b, points, 1, limits)
    return { leaves: b.surfaces.get('leaves'), cones: b.instances.get('cone:matte') }
  }
  const before = render()
  nobRow6Canopies(limits)
  const after = render()
  assert.deepEqual(limits, expected)
  assert.deepEqual(after.leaves.rgb, before.leaves.rgb)
  assert.deepEqual(after.cones.colors, before.cones.colors)
  assert.ok(after.cones.matrices.every(Number.isFinite))
  assert.ok(after.leaves.xyz.every(Number.isFinite))
  const suppressed = []
  for (const [i, [x, z]] of points.entries()) {
    const mats = (v) => v.cones.matrices.slice(i * 96, (i + 1) * 96)
    const leaves = (v) => v.leaves.xyz.slice(i * 180, (i + 1) * 180)
    if (limits.get([x, z].join(',')) === 0) {
      suppressed.push([x, z])
      assert.ok(leaves(after).every((n, k) => n === [x, terrain.at(x, z), z][k % 3]))
      assert.equal(Math.hypot(...mats(after).slice(0, 3)), 0)
    } else {
      assert.deepEqual(mats(after), mats(before))
      assert.deepEqual(leaves(after), leaves(before))
    }
  }
  assert.deepEqual(suppressed.sort(), [
    [60.3, -409.9],
    [69.2, -411.4],
  ])
})
