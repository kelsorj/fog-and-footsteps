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
  const { nobRow20, nobRow20Site } = await vite.ssrLoadModule('/src/nobRow20.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  return { Batch, contains, nobRow20, nobRow20Site, measuredRoof, vite }
}

const roofs = [
  ['0002584', 793, -521, 20.1],
  ['0021683', 795, -512, 16.33],
  ['0007236', 846, -545, 14.53],
  ['0041060', 835, -511, 15.33],
]
const terrain = { at: (x, z) => 4.7 - 0.029 * (z + 508) }
test('Surveyed roof heights and wall breaks persist at both detail levels', async (t) => {
  const { Batch, nobRow20, nobRow20Site, measuredRoof } = await scene(t)
  const near = new Batch(terrain, {}),
    far = new Batch(terrain, {})
  assert.deepEqual([...lots.keys()].filter(nobRow20Site).sort(), roofs.map((r) => r[0]).sort())
  for (const [id, x, z, h] of roofs) {
    const lot = lots.get(id)
    const parts = nobRow20(near, lot, true)
    assert.equal(measuredRoof(lot, x, z), h, id)
    assert.deepEqual(nobRow20(far, lot, false), parts, id)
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
  const { Batch, nobRow20, nobRow20Site } = await scene(t)
  const b = new Batch(terrain, {})
  for (const [id] of roofs) {
    const lot = lots.get(id)
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
      assert.equal(nobRow20(b, { ...lot, p }, true), undefined)
  }
  for (const id of ['0167132', '0011539', '0095783', '0110180', 'toString']) {
    assert.equal(nobRow20Site(id), false)
    assert.equal(nobRow20(b, { id, p: [] }, true), undefined)
  }
  assert.equal(b.surfaces.size + b.instances.size, 0)
})
test('The roof setbacks, post and measured corner return leave both doorways accessible', async (t) => {
  const { Batch, nobRow20, measuredRoof, contains } = await scene(t)
  const b = new Batch(terrain, {})
  const club = lots.get('0002584')
  const office = lots.get('0021683')
  nobRow20(b, club, true)
  const walls = nobRow20(b, office, true)
  assert.equal(measuredRoof(club, 774, -545), 23.26)
  assert.equal(measuredRoof(club, 802, -541), 24.46)
  assert.equal(measuredRoof(club, 795, -546), 26.93)
  assert.equal(measuredRoof(club, 808, -535), 20.1)
  assert.equal(measuredRoof(office, 784, -509), 19.65)
  assert.equal(measuredRoof(office, 806, -512), 18.89)
  assert.ok(!contains(walls[0].p, 808.05, -508.59))
  assert.ok(contains(walls[1].p, 808.05, -508.59))
  assert.ok(contains(walls[0].p, 808.05, -510.14))
})
test('Walking to the observed openings and piers along both sides of Battery leaves a clear way back', async (t) => {
  const { Batch, nobRow20, vite } = await scene(t)
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  for (const [id, from, to, grade] of [
    ['0002584', [810.89, -548.06], [809.65, -548.06], 5.8],
    ['0002584', [810.89, -543.45], [809.23, -543.45], 5.69],
    ['0002584', [810.89, -539.16], [809.65, -539.16], 5.58],
    ['0002584', [810.89, -534.66], [809.65, -534.66], 5.47],
    ['0002584', [810.89, -529.51], [809.65, -529.51], 5.34],
    ['0002584', [810.89, -524.27], [809.65, -524.27], 5.21],
    ['0002584', [810.89, -519.32], [809.65, -519.32], 5.08],
    ['0021683', [810.89, -514.12], [809.65, -514.12], 4.95],
    ['0021683', [810.89, -510.37], [809.65, -510.37], 4.86],
    ['0021683', [810.89, -509.18], [807.47, -509.18], 4.83],
    ['0021683', [810.89, -508.21], [809.47, -508.21], 4.81],
    ['0021683', [784.08, -506.08], [784.08, -507.62], 5.33],
    ['0021683', [786.05, -506.08], [786.05, -508.07], 5.29],
    ['0021683', [788.61, -506.08], [788.61, -507.62], 5.23],
    ['0021683', [792.73, -506.08], [792.73, -507.62], 5.13],
    ['0021683', [796.94, -506.08], [796.94, -507.62], 5.03],
    ['0021683', [801.26, -506.08], [801.26, -507.62], 4.94],
    ['0021683', [804.93, -506.08], [804.93, -507.62], 4.85],
    ['0021683', [808.15, -506.08], [808.15, -509.52], 4.78],
    ['0021683', [809.05, -506.08], [809.05, -507.79], 4.76],
    ['0007236', [828.55, -547.56], [830.25, -547.56], 5.76],
    ['0007236', [828.55, -543.93], [829.99, -543.93], 5.64],
    ['0007236', [828.55, -540.81], [829.99, -540.81], 5.55],
    ['0007236', [828.55, -539.43], [830.34, -539.43], 5.5],
    ['0041060', [828.55, -524.15], [830.16, -524.15], 5.03],
    ['0041060', [828.55, -522.37], [830.16, -522.37], 4.98],
    ['0041060', [828.55, -520.06], [829.99, -520.06], 4.9],
    ['0041060', [828.55, -515.01], [829.99, -515.01], 4.75],
    ['0041060', [828.55, -511.89], [829.99, -511.89], 4.65],
    ['0041060', [828.55, -509.11], [829.99, -509.11], 4.56],
    ['0041060', [831.86, -506.08], [831.86, -507.97], 4.52],
    ['0041060', [834.57, -506.08], [834.57, -507.62], 4.52],
    ['0041060', [837.65, -506.08], [837.65, -507.62], 4.52],
  ]) {
    const site = { at: () => grade }
    const walker = new Walker(site)
    t.after(() => walker.world.free())

    const colliders = []
    const parts = roofs.flatMap(([lot]) =>
      nobRow20(new Batch(site, {}), lots.get(lot), true, { walker, colliders }),
    )
    assert.equal(colliders.length, 1)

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
    assert.ok(Math.abs(walker.position.y - grade - 0.88) < 0.12, id + ' ' + walker.position.toArray())
    for (let i = 0; i < 174; i++) walker.tick(-dx, -dz, 3)
    assert.ok(Math.hypot(walker.position.x - to[0], walker.position.z - to[1]) > 7.1, id)
  }
})

test('The horizontal joints stop at the glass entrance under the canopy', async (t) => {
  const { Batch, nobRow20 } = await scene(t)
  const b = new Batch(terrain, {})
  nobRow20(b, lots.get('0002584'), true)
  const { xyz, index } = b.surfaces.get('flat')
  let courses = 0
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = index.slice(i, i + 3).map((v) => v * 3)
    const [x, y, z] = xyz.slice(a, a + 3)
    const z2 = xyz[b + 2]
    const z3 = xyz[c + 2]
    if (Math.abs(x - 809.333) > 0.001 || y < 5.49 || y >= 8.84) continue
    courses++
    assert.ok(Math.max(z, z2, z3) <= -545.08 + 0.001 || Math.min(z, z2, z3) >= -541.8 - 0.001)
  }
  assert.ok(courses >= 16)
})
