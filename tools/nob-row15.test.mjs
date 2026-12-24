import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const lots = new Map(read('3_-2').b.map((lot) => [lot.id, lot]))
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
  const { nobRow15, nobRow15Site } = await vite.ssrLoadModule('/src/nobRow15.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  return { Batch, contains, nobRow15, nobRow15Site, measuredRoof, vite }
}

const roofs = [
  ['0004477', 895, -435, 13.54],
  ['0014193', 898, -447, 12.93],
  ['0008052', 900, -457, 19.55],
  ['0008857', 901, -470, 18.96],
  ['0000899', 900, -486, 15.17],
  ['0002531', 844, -432, 15.66],
  ['0005528', 862, -429, 21.94],
  ['0005880', 902, -416, 15.34],
]
const terrain = { at: (x, z) => 3.9 - (z + 409) * 0.008 - (x - 830) * 0.004 }
test('Surveyed roof heights and wall breaks persist at both detail levels', async (t) => {
  const { Batch, nobRow15, nobRow15Site, measuredRoof } = await scene(t)
  const near = new Batch(terrain, {}),
    far = new Batch(terrain, {})
  assert.deepEqual([...lots.keys()].filter(nobRow15Site).sort(), roofs.map((r) => r[0]).sort())
  for (const [id, x, z, h] of roofs) {
    const lot = lots.get(id)
    const parts = nobRow15(near, lot, true)
    assert.equal(measuredRoof(lot, x, z), h, id)
    assert.deepEqual(nobRow15(far, lot, false), parts, id)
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
  const { Batch, nobRow15, nobRow15Site } = await scene(t)
  const b = new Batch(terrain, {})
  for (const [id] of roofs) {
    const lot = lots.get(id)
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
      assert.equal(nobRow15(b, { ...lot, p }, true), undefined)
  }
  for (const id of ['0167132', '0011539', '0011701', '0008060', 'toString']) {
    assert.equal(nobRow15Site(id), false)
    assert.equal(nobRow15(b, { id, p: [] }, true), undefined)
  }
  assert.equal(b.surfaces.size + b.instances.size, 0)
})

test('The tall warehouse starts at the measured arch wall break, and the two gray wings meet without a blind alley', async (t) => {
  const { Batch, nobRow15, contains, measuredRoof } = await scene(t)
  for (const near of [true, false]) {
    const b = new Batch(terrain, {})
    const parts = roofs.flatMap(([id]) => nobRow15(b, lots.get(id), near))
    const count = (x, z, y) => parts.filter(({ p, base, top }) => y > base && y < top && contains(p, x, z)).length
    for (const seam of [-423.33, -441.85, -451.16, -463.62, -474.55]) {
      for (const delta of [-0.03, 0.03]) assert.equal(count(911, seam + delta, 5.2), 1)
    }
    assert.equal(count(911, -451.25, 18), 1)
    assert.equal(count(911, -450.75, 18), 0)
    for (const delta of [-0.04, 0.04]) {
      assert.equal(count(832, -452.46 + delta, 5), 1)
      assert.equal(count(830, -452.46 + delta, 5), 0)
      assert.equal(count(832, -452.46 + delta, 15.44), delta < 0 ? 0 : 1)
    }
    assert.equal(measuredRoof(lots.get('0002531'), 850, -444), 19.7)
    assert.equal(measuredRoof(lots.get('0000899'), 844, -481), 20.04)
    assert.equal(measuredRoof(lots.get('0000899'), 867, -484), 19.02)
    assert.equal(measuredRoof(lots.get('0005528'), 858, -413), 24.8)
    assert.equal(measuredRoof(lots.get('0005880'), 897, -421), 18.06)
  }
})
test('Walking to the observed doors and glazed bays on all four sides leaves a clear way back', async (t) => {
  const { Batch, nobRow15, vite } = await scene(t)
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  for (const [id, from, to, grade] of [
    ['0005880', [917.2, -410.23], [914.2, -410.23], 3.56],
    ['0005880', [917.2, -414.1], [914.63, -414.1], 3.59],
    ['0005880', [917.2, -417.77], [914.63, -417.77], 3.62],
    ['0005880', [917.2, -420.94], [914.63, -420.94], 3.65],
    ['0004477', [917.2, -427.79], [914.09, -427.79], 3.7],
    ['0004477', [917.2, -431.19], [914.63, -431.19], 3.73],
    ['0004477', [917.2, -434.8], [914.63, -434.8], 3.76],
    ['0004477', [917.2, -439.57], [913.95, -439.57], 3.8],
    ['0014193', [917.2, -443.21], [914.63, -443.21], 3.82],
    ['0014193', [917.2, -445.44], [914.63, -445.44], 3.84],
    ['0014193', [917.2, -447.59], [913.99, -447.59], 3.86],
    ['0014193', [917.2, -449.72], [914.63, -449.72], 3.88],
    ['0008052', [917.2, -453.74], [913.48, -453.74], 3.91],
    ['0008052', [917.2, -456.19], [913.48, -456.19], 3.93],
    ['0008052', [917.2, -457.37], [914.63, -457.37], 3.94],
    ['0008052', [917.2, -459.94], [913.48, -459.94], 3.96],
    ['0008857', [917.2, -466.54], [914.31, -466.54], 4.01],
    ['0008857', [917.2, -469.04], [914.63, -469.04], 4.03],
    ['0008857', [917.2, -471.61], [914.31, -471.61], 4.05],
    ['0000899', [917.2, -478.1], [913.88, -478.1], 4.1],
    ['0000899', [917.2, -484.12], [914.37, -484.12], 4.15],
    ['0000899', [917.2, -490.01], [914.37, -490.01], 4.2],
    ['0002531', [834.44, -405.92], [834.44, -408.9], 3.86],
    ['0002531', [840.68, -405.92], [840.68, -408.9], 3.83],
    ['0002531', [845.79, -405.92], [845.79, -408.9], 3.81],
    ['0002531', [848.01, -405.92], [848.01, -409.03], 3.8],
    ['0005528', [853.75, -405.92], [853.75, -409.68], 3.78],
    ['0005528', [857.75, -405.92], [857.75, -409.13], 3.76],
    ['0005528', [859.95, -405.92], [859.95, -408.72], 3.76],
    ['0005528', [864.2, -405.92], [864.2, -408.72], 3.74],
    ['0005528', [869.04, -405.92], [869.04, -408.72], 3.72],
    ['0005880', [878.56, -405.92], [878.56, -408.79], 3.68],
    ['0005880', [885.17, -405.92], [885.17, -408.79], 3.65],
    ['0005880', [891.7, -405.92], [891.7, -408.79], 3.63],
    ['0005880', [898.11, -405.92], [898.11, -409.25], 3.6],
    ['0005880', [904.01, -405.92], [904.01, -408.79], 3.58],
    ['0005880', [910.36, -405.92], [910.36, -408.79], 3.55],
    ['0002531', [827.4, -448.93], [830.09, -448.93], 4.23],
    ['0002531', [827.4, -434.43], [830.09, -434.43], 4.11],
    ['0002531', [827.4, -427.22], [830.74, -427.22], 4.06],
    ['0002531', [827.4, -419.94], [830.09, -419.94], 4.0],
    ['0002531', [827.4, -412.91], [830.09, -412.91], 3.94],
    ['0000899', [827.4, -489.05], [830.09, -489.05], 4.55],
    ['0000899', [827.4, -468.05], [830.09, -468.05], 4.38],
    ['0000899', [827.4, -455.31], [830.09, -455.31], 4.28],
    ['0000899', [833.78, -496.12], [833.78, -492.65], 4.58],
    ['0000899', [841, -496.12], [841, -493.38], 4.55],
    ['0000899', [873, -496.12], [873, -493.38], 4.42],
    ['0000899', [889, -496.12], [889, -493.38], 4.36],
    ['0000899', [911, -496.12], [911, -493.38], 4.27],
  ]) {
    const site = { at: () => grade }
    const walker = new Walker(site)
    t.after(() => walker.world.free())

    const colliders = []
    const parts = nobRow15(new Batch(site, {}), lots.get(id), true, { walker, colliders })
    assert.equal(colliders.length, 0)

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

test('Upper window counts distinguish the arched, factory, office and paired sash frontages', async (t) => {
  const { Batch, nobRow15 } = await scene(t)
  for (const [id, axis, wall, y, panes] of [
    ['0004477', 0, 914.3, 10.5, 6],
    ['0014193', 0, 914.3, 10.5, 4],
    ['0008052', 0, 914.3, 11.5, 6],
    ['0008052', 0, 914.3, 17.5, 6],
    ['0008857', 0, 914.3, 11.5, 2],
    ['0000899', 0, 914.04, 9.14, 4],
    ['0002531', 2, -409.23, 9.14, 3],
    ['0005528', 2, -409.05, 10.4, 8],
    ['0005528', 2, -409.05, 16.4, 8],
    ['0005880', 0, 914.3, 9.4, 6],
    ['0005880', 0, 914.3, 13.4, 6],
  ]) {
    const b = new Batch(terrain, {})
    nobRow15(b, lots.get(id), true)
    const { xyz } = b.surfaces.get('glass')
    let count = 0
    for (let i = 0; i < xyz.length; i += 12) {
      if (Math.abs(xyz[i + axis] - wall - 0.062) > 0.002) continue
      if (xyz[i + 1] < y && xyz[i + 7] > y) count++
    }
    assert.equal(count, panes, id + ' at ' + y)
  }
})
