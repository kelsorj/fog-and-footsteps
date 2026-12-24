import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const lots = new Map(read('3_-3').b.map((lot) => [lot.id, lot]))
async function scene(t) {
  const vite = await createServer({
    configFile: false,
    // The unrelated shadow renderer initializes a browser canvas on import.
    plugins: [
      {
        name: 'skip-street-canvas',
        load(id) {
          if (id.endsWith('/src/streets.ts'))
            return 'export function shadow(){throw new Error("unexpected shadow")}'
        },
      },
    ],
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => vite.close())
  const { Batch, contains } = await vite.ssrLoadModule('/src/geometry.ts')
  const { nobRow19, nobRow19Site, sansomePassage } = await vite.ssrLoadModule('/src/nobRow19.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  return { Batch, contains, nobRow19, nobRow19Site, measuredRoof, vite, sansomePassage }
}

const roofs = [
  ['0001551', 730, -580, 32.96],
  ['0002289', 795, -563, 25.5],
]
const terrain = { at: (x, z) => 14.2 - (x - 725) * 0.083 }
test('Surveyed roof heights and wall breaks persist at both detail levels', async (t) => {
  const { Batch, nobRow19, nobRow19Site, measuredRoof } = await scene(t)
  const near = new Batch(terrain, {}),
    far = new Batch(terrain, {})
  assert.deepEqual([...lots.keys()].filter(nobRow19Site).sort(), roofs.map((r) => r[0]).sort())
  for (const [id, x, z, h] of roofs) {
    const lot = lots.get(id)
    const parts = nobRow19(near, lot, true)
    assert.equal(measuredRoof(lot, x, z), h, id)
    assert.deepEqual(nobRow19(far, lot, false), parts, id)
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

  for (const b of [near, far]) {
    for (const surface of b.surfaces.values())
      assert.ok([surface.xyz, surface.uv, surface.rgb].every((v) => v.every(Number.isFinite)))
    for (const { matrices } of b.instances.values()) assert.ok(matrices.every(Number.isFinite))
    assert.ok(b.surfaces.size + b.instances.size <= 9)
  }
  assert.ok(near.surfaces.has('glass') && !far.surfaces.has('glass'))
})

test('Do not claim neighboring sites, rear courts or mismatched lot rings', async (t) => {
  const { Batch, nobRow19, nobRow19Site } = await scene(t)
  const b = new Batch(terrain, {})
  for (const [id] of roofs) {
    const lot = lots.get(id)
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
      assert.equal(nobRow19(b, { ...lot, p }, true), undefined)
  }
  for (const id of ['0167132', '0011539', '0011701', '0008060', 'toString']) {
    assert.equal(nobRow19Site(id), false)
    assert.equal(nobRow19(b, { id, p: [] }, true), undefined)
  }
  assert.equal(b.surfaces.size + b.instances.size, 0)
})

test('The two roofs on Broadway, corner recess and Battery landing remain distinct in both detail levels', async (t) => {
  const { Batch, nobRow19, contains, measuredRoof } = await scene(t)
  for (const near of [true, false]) {
    const parts = roofs.flatMap(([id]) => nobRow19(new Batch(terrain, {}), lots.get(id), near))
    const count = (x, z, y) =>
      parts.filter(({ p, base, top }) => y > base && y < top && contains(p, x, z)).length
    for (const z of [-573.2, -577.85])
      for (const dx of [-0.03, 0.03]) assert.equal(count(803.74 + dx, z, 17.24), 1)
    assert.equal(count(725.78, -575, 15), 0)
    assert.equal(count(725.78, -575, 20), 1)
    assert.equal(count(808, -586, 8), 0)
    assert.equal(count(808, -586, 14), 1)
    assert.equal(count(806, -572, 12), 0)
    assert.equal(count(804.8, -572, 12), 1)
    assert.equal(measuredRoof(lots.get('0001551'), 783, -581), 27.05)
  }
})
test('The survey grade by 840 returns to the original street and perimeter without a step', async (t) => {
  const { sansomePassage } = await scene(t)
  for (const [x, z] of [
    [725, -570],
    [755, -570],
    [740, -580],
    [740, -560],
    [723.5, -569.9],
    [740, -590],
  ])
    assert.equal(sansomePassage(x, z, 9.3), 9.3)
  for (const x of [730, 735, 740, 745, 750])
    for (const z of [-575, -570, -565])
      assert.ok(Math.abs(sansomePassage(x, z, 10) - 12.49 - 0.012 * (x - 725)) < 0.0001)
  for (const [x, z] of [
    [725.01, -570],
    [754.99, -570],
    [740, -579.99],
    [740, -560.01],
  ])
    assert.ok(Math.abs(sansomePassage(x, z, 9.3) - 9.3) < 0.001)
})
test('A walker between 840 and the garage can turn back from beyond both former snags', async (t) => {
  const { Batch, nobRow19, vite, sansomePassage } = await scene(t)
  const { nobRow18 } = await vite.ssrLoadModule('/src/nobRow18.ts')
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  const site = { at: (x, z) => sansomePassage(x, z, 12.38 - 0.12 * (x - 725)) }
  const w = new Walker(site)
  t.after(() => w.world.free())
  const b = new Batch(site, {})
  const old = read('2_-3').b.find((lot) => lot.id === '0031327')
  const walls = [...nobRow18(b, old, true), ...nobRow19(b, lots.get('0001551'), true)]
  for (const { p, base, top } of walls) w.wall(p, base, top)
  // Recreate the two triangles per 5 m cell that the game uses here.
  const samples = [
    [12.77, 12.79, 12.64, 12.18, 11.51, 10.8, 10.22],
    [12.33, 12.38, 12.18, 11.59, 10.83, 10.1, 9.54],
    [11.88, 11.93, 11.63, 10.93, 10.13, 9.39, 8.85],
  ]
  const vertices = [],
    faces = []
  for (const [i, row] of samples.entries()) {
    for (const [j, h] of row.entries()) {
      const x = 720 + j * 5,
        z = -575 + i * 5,
        k = i * row.length + j
      vertices.push(x, sansomePassage(x, z, h), z)
      if (i < 2 && j < 6) faces.push(k, k + 7, k + 1, k + 1, k + 7, k + 8)
    }
  }
  w.world.createCollider(
    R.ColliderDesc.trimesh(
      new Float32Array(vertices),
      new Uint32Array(faces),
      R.TriMeshFlags.FIX_INTERNAL_EDGES,
    ),
  )

  for (const [z, dz] of [
    [-569.38, 0.022],
    [-569.5, 0.021],
    [-569.91, 0],
  ]) {
    w.spawn(723.93, z)
    for (let i = 0; i < 414; i++) w.tick(1, dz, 3)
    assert.ok(w.position.x > 744, w.position.toArray().join())
    for (let i = 0; i < 414; i++) w.tick(-1, -dz, 3)
    assert.ok(w.position.x < 725, w.position.toArray().join())
  }
})
test('Walking to the observed doors and columns, service panels and steps on the three street fronts leaves a clear way back', async (t) => {
  const { Batch, nobRow19, vite } = await scene(t)
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  for (const [id, from, to, grade] of [
    ['0001551', [723.53, -589.6], [725.04, -589.6], 13.9],
    ['0001551', [723.53, -586.44], [725.04, -586.44], 13.64],
    ['0001551', [723.53, -581.53], [726.32, -581.53], 13.24],
    ['0001551', [723.53, -579.77], [725.04, -579.77], 13.1],
    ['0001551', [723.53, -578.01], [726.11, -578.01], 12.96],
    ['0001551', [723.53, -575.73], [726.11, -575.73], 12.78],
    ['0001551', [723.53, -573.86], [726.11, -573.86], 12.62],
    ['0001551', [723.53, -571.5], [725.04, -571.5], 12.43],
    ['0001551', [730, -593.56], [730, -592.15], 13.79],
    ['0001551', [735.23, -593.56], [735.23, -590.8], 13.35],
    ['0001551', [740.68, -593.56], [740.68, -592.15], 12.89],
    ['0001551', [745.32, -593.56], [745.32, -590.8], 12.5],
    ['0001551', [751.74, -593.56], [751.74, -592.15], 11.96],
    ['0001551', [764.2, -593.56], [764.2, -592.23], 10.92],
    ['0001551', [782.2, -593.56], [782.2, -592.23], 9.41],
    ['0001551', [790.32, -593.56], [790.32, -591.79], 8.72],
    ['0001551', [792.86, -593.56], [792.86, -589.8], 8.51],
    ['0001551', [797.43, -593.56], [797.43, -589.8], 8.13],
    ['0001551', [802.11, -593.56], [802.11, -589.8], 7.73],
    ['0001551', [806.69, -593.56], [806.69, -589.8], 7.35],
    ['0001551', [810.66, -591.17], [809.18, -591.17], 7.33],
    ['0001551', [810.66, -588.4], [807.76, -588.4], 7.23],
    ['0001551', [810.66, -586.12], [807.76, -586.12], 7.16],
    ['0001551', [810.66, -583.22], [807.76, -583.22], 7.06],
    ['0001551', [810.66, -580.01], [807.76, -580.01], 6.96],
    ['0001551', [810.66, -578.92], [807.76, -578.92], 6.92],
    ['0001551', [810.66, -577.1], [807.76, -577.1], 6.86],
    ['0001551', [810.66, -574.64], [809.58, -574.64], 6.78],
    ['0002289', [810.66, -572.41], [805.16, -572.41], 6.66],
    ['0002289', [810.66, -571.98], [805.16, -571.98], 6.66],
    ['0002289', [810.66, -571.46], [805.16, -571.46], 6.66],
    ['0002289', [810.66, -569.6], [809.63, -569.6], 6.61],
    ['0002289', [810.66, -566.87], [809.63, -566.87], 6.52],
    ['0002289', [810.66, -563.38], [809.63, -563.38], 6.41],
    ['0002289', [810.66, -558], [809.63, -558], 6.23],
    ['0002289', [810.66, -552.97], [809.63, -552.97], 6.07],
  ]) {
    const site = { at: () => grade }
    const walker = new Walker(site)
    t.after(() => walker.world.free())

    const colliders = []
    const parts = roofs.flatMap(([lot]) =>
      nobRow19(new Batch(site, {}), lots.get(lot), true, { walker, colliders }),
    )
    assert.equal(colliders.length, 7)

    walker.box(from[0], grade - 0.5, from[1], 32, 1, 32)
    for (const { p, base, top } of parts) walker.wall(p, base, top)
    walker.spawn(...from)
    const dx = Math.sign(to[0] - from[0]),
      dz = Math.sign(to[1] - from[1])
    for (let i = 0; i < 176; i++) walker.tick(dx, dz, 3)

    assert.ok(
      Math.hypot(walker.position.x - to[0], walker.position.z - to[1]) < 0.09,
      id + ' ' + walker.position.toArray(),
    )
    assert.ok(
      Math.abs(walker.position.y - (to[0] === 805.16 ? 7.85 : grade) - 0.88) < 0.12,
      id + ' ' + walker.position.toArray(),
    )
    for (let i = 0; i < 174; i++) walker.tick(-dx, -dz, 3)
    assert.ok(Math.hypot(walker.position.x - to[0], walker.position.z - to[1]) > 7.1, id)
  }
})
