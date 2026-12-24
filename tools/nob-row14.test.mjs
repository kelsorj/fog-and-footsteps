import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const lots = new Map([...read('2_-2').b, ...read('3_-2').b].map((lot) => [lot.id, lot]))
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
  const { nobRow14, nobRow14Site } = await vite.ssrLoadModule('/src/nobRow14.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  return { Batch, contains, nobRow14, nobRow14Site, measuredRoof, vite }
}

const roofs = [
  ['0012380', 734, -459, 15.83],
  ['0010158', 734, -444, 19.17],
  ['0013609', 734, -434, 17.25],
  ['0015068', 734, -427, 17.98],
  ['0008733', 735, -418, 22.03],
  ['0121401', 763, -417, 15.16],
  ['0003307', 782, -418, 28],
  ['0001754', 784, -458, 28.62],
]
const terrain = { at: (x, z) => 4.43 - (z + 409) * 0.03 - (x - 725) * 0.005 }
test('Surveyed roof heights and wall breaks persist at both detail levels', async (t) => {
  const { Batch, nobRow14, nobRow14Site, measuredRoof } = await scene(t)
  const near = new Batch(terrain, {}),
    far = new Batch(terrain, {})
  assert.deepEqual([...lots.keys()].filter(nobRow14Site).sort(), roofs.map((r) => r[0]).sort())
  for (const [id, x, z, h] of roofs) {
    const lot = lots.get(id)
    const parts = nobRow14(near, lot, true)
    assert.equal(measuredRoof(lot, x, z), h, id)
    assert.deepEqual(nobRow14(far, lot, false), parts, id)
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
  const { Batch, nobRow14, nobRow14Site } = await scene(t)
  const b = new Batch(terrain, {})
  for (const [id] of roofs) {
    const lot = lots.get(id)
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
      assert.equal(nobRow14(b, { ...lot, p }, true), undefined)
  }
  for (const id of ['0167132', '0011539', '0011701', '0008060', 'toString']) {
    assert.equal(nobRow14Site(id), false)
    assert.equal(nobRow14(b, { id, p: [] }, true), undefined)
  }
  assert.equal(b.surfaces.size + b.instances.size, 0)
})

test('The covered passage, stepped decks and notch around the raised roof survive on both sides of the tile seam', async (t) => {
  const { Batch, nobRow14, contains, measuredRoof } = await scene(t)
  for (const near of [true, false]) {
    const b = new Batch(terrain, {})
    const parts = roofs.flatMap(([id]) => nobRow14(b, lots.get(id), near))
    const count = (x, z, y = 6.8) => parts.filter(({ p, base, top }) => y > base && y < top && contains(p, x, z)).length
    for (let x = 723.6; x < 811.46; x += 0.25) assert.equal(count(x, -407.45), 0)
    for (let z = -465.6; z < -407.44; z += 0.25) for (const x of [723.6, 811.45]) assert.equal(count(x, z), 0)
    for (let x = 722; x < 752.9; x += 0.25) for (const z of [-451.31, -451, -452]) assert.equal(count(x, z), 0)
    for (const [x, z] of [
      [739, -423.9],
      [741, -422.2],
      [745, -422.1],
    ])
      assert.equal(count(x, z), 0)
    for (const [x, z] of [
      [738, -424.22],
      [745, -424.1],
      [742, -421.1],
      [726, -428],
      [764, -410],
      [768, -410],
    ])
      assert.equal(count(x, z), 1)
    assert.equal(measuredRoof(lots.get('0010158'), 726, -443.3), 15.18)
    assert.equal(measuredRoof(lots.get('0015068'), 727, -427.14), 14.38)
    assert.equal(measuredRoof(lots.get('0001754'), 804, -459.6), 33.34)
  }
})
test('Walking to each recessed door, grille, loading bay and both returns leaves a clear way back', async (t) => {
  const { Batch, nobRow14, vite } = await scene(t)
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  for (const [id, from, to, grade] of [
    ['0012380', [722.2, -463.05], [725.77, -463.05], 6.05],
    ['0012380', [722.2, -459.28], [725.42, -459.28], 6.05],
    ['0012380', [722.2, -454.53], [725.67, -454.53], 6.05],
    ['0010158', [722.2, -446.93], [725.42, -446.93], 5.57],
    ['0010158', [722.2, -443.35], [725.97, -443.35], 5.57],
    ['0010158', [722.2, -439.69], [725.42, -439.69], 5.57],
    ['0013609', [722.2, -434.93], [725.42, -434.93], 5.28],
    ['0013609', [722.2, -432.51], [725.77, -432.51], 5.28],
    ['0015068', [722.2, -429.04], [725.42, -429.04], 5.01],
    ['0015068', [722.2, -427.07], [726.59, -427.07], 5.01],
    ['0015068', [722.2, -424.98], [725.42, -424.98], 5.01],
    ['0008733', [722.2, -422.01], [725.93, -422.01], 4.74],
    ['0008733', [722.2, -418.82], [725.42, -418.82], 4.74],
    ['0008733', [722.2, -416.49], [725.42, -416.49], 4.74],
    ['0008733', [722.2, -411.16], [725.42, -411.16], 4.74],
    ['0008733', [732.62, -405.92], [732.62, -408.92], 4.24],
    ['0008733', [740.52, -405.92], [740.52, -408.92], 4.24],
    ['0008733', [747.68, -405.92], [747.68, -409.96], 4.24],
    ['0008733', [756.06, -405.92], [756.06, -409.34], 4.24],
    ['0121401', [759.36, -405.92], [759.36, -409.24], 4.24],
    ['0121401', [764.6, -405.92], [764.6, -408.92], 4.24],
    ['0003307', [769.65, -405.92], [769.65, -409.31], 4.24],
    ['0003307', [775.44, -405.92], [775.44, -409.2], 4.24],
    ['0003307', [781.83, -405.92], [781.83, -409.15], 4.24],
    ['0003307', [792.28, -405.92], [792.28, -408.92], 4.24],
    ['0003307', [804.2, -405.92], [804.2, -408.92], 4.24],
    ['0003307', [812.63, -411.8], [809.88, -411.8], 4.18],
    ['0003307', [812.63, -417.26], [809.88, -417.26], 4.18],
    ['0003307', [812.63, -422.79], [809.64, -422.79], 4.18],
    ['0003307', [812.63, -427.86], [809.46, -427.86], 4.18],
    ['0001754', [812.63, -433.5], [809.88, -433.5], 4.18],
    ['0001754', [812.63, -439.23], [809.88, -439.23], 4.18],
    ['0001754', [812.63, -448.14], [809.35, -448.14], 4.18],
    ['0001754', [812.63, -457.14], [809.88, -457.14], 4.18],
    ['0001754', [812.63, -462.86], [809.88, -462.86], 4.18],
  ]) {
    const site = { at: () => grade }
    const walker = new Walker(site)
    t.after(() => walker.world.free())

    const colliders = []
    const parts = nobRow14(new Batch(site, {}), lots.get(id), true, { walker, colliders })
    assert.equal(colliders.length, id === '0015068' ? 1 : 0)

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
    const climb = id === '0015068' && to[0] > 726 ? 0.34 : 0
    assert.ok(Math.abs(walker.position.y - grade - 0.88 - climb) < 0.12, id + ' ' + walker.position.toArray())
    for (let i = 0; i < 174; i++) walker.tick(-dx, -dz, 3)
    assert.ok(Math.hypot(walker.position.x - to[0], walker.position.z - to[1]) > 7.1, id)
  }
})

test('Storefront window counts follow both street elevations including the corner return', async (t) => {
  const { Batch, nobRow14 } = await scene(t)
  for (const [id, axis, wall, y, panes] of [
    ['0012380', 0, 725.75, 13.4, 6],
    ['0010158', 0, 725.75, 13, 3],
    ['0010158', 0, 727.15, 17, 3],
    ['0013609', 0, 725.75, 11.3, 3],
    ['0013609', 0, 725.75, 15.3, 3],
    ['0015068', 0, 725.75, 11.7, 3],
    ['0015068', 0, 728.18, 16, 3],
    ['0008733', 0, 725.75, 11.9, 2],
    ['0121401', 2, -409.25, 10.64, 1],
    ['0003307', 2, -409.25, 11, 8],
    ['0003307', 0, 809.55, 11, 4],
    ['0001754', 0, 809.55, 11, 16],
    ['0001754', 0, 809.55, 22.2, 16],
  ]) {
    const b = new Batch(terrain, {})
    nobRow14(b, lots.get(id), true)
    const { xyz } = b.surfaces.get('glass')
    let count = 0
    for (let i = 0; i < xyz.length; i += 12) {
      if (Math.abs(xyz[i + axis] - wall - (axis === 0 && wall < 800 ? -0.062 : 0.062)) > 0.002) continue
      if (xyz[i + 1] < y && xyz[i + 7] > y) count++
    }
    assert.equal(count, panes, id + ' at ' + y)
  }
})
