import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const lots = new Map(read('2_-2').b.map((lot) => [lot.id, lot]))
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
  const { nobRow12, nobRow12Site } = await vite.ssrLoadModule('/src/nobRow12.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  return { Batch, contains, nobRow12, nobRow12Site, measuredRoof, vite }
}

const roofs = [
  ['0011017', 589, -386, 23.74],
  ['0012328', 589, -375, 16.94],
  ['0004646', 589, -365, 17.97],
  ['0026269', 589, -347, 15.17],
  ['0025221', 589, -339, 14.05],
  ['0072241', 589, -330, 16.34],
  ['0014935', 589, -320, 15.94],
  ['0087623', 602, -314, 16.74],
  ['0013408', 611, -314, 16.73],
]
const terrain = { at: (x, z) => 5.31 - (x - 579) * 0.002 - (z + 355) * 0.001 }
test('The nine Montgomery and Washington profiles retain their surveyed roofs at both distances', async (t) => {
  const { Batch, nobRow12, nobRow12Site, measuredRoof } = await scene(t)
  const near = new Batch(terrain, {}),
    far = new Batch(terrain, {})
  assert.deepEqual([...lots.keys()].filter(nobRow12Site).sort(), roofs.map((r) => r[0]).sort())
  for (const [id, x, z, h] of roofs) {
    const lot = lots.get(id)
    const parts = nobRow12(near, lot, true)
    assert.equal(measuredRoof(lot, x, z), h, id)
    assert.deepEqual(nobRow12(far, lot, false), parts, id)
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
  const { Batch, nobRow12, nobRow12Site } = await scene(t)
  const b = new Batch(terrain, {})
  for (const [id] of roofs) {
    const lot = lots.get(id)
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
      assert.equal(nobRow12(b, { ...lot, p }, true), undefined)
  }
  for (const id of ['0015666', '0008949', '0016793', '0000643', 'toString']) {
    assert.equal(nobRow12Site(id), false)
    assert.equal(nobRow12(b, { id, p: [] }, true), undefined)
  }
  assert.equal(b.surfaces.size + b.instances.size, 0)
})

test('Party walls are closed and all street approaches are clear at both distances', async (t) => {
  const { Batch, nobRow12, contains } = await scene(t)
  for (const near of [false, true]) {
    const b = new Batch(terrain, {})
    const all = roofs.flatMap(([id]) => nobRow12(b, lots.get(id), near))
    const crosses = (x, z, y) => all.filter(({ p, base, top }) => y > base && y < top && contains(p, x, z)).length
    for (let z = -394.34; z < -312.96; z += 0.13) {
      assert.equal(crosses(578.97, z, 6), 0)
      assert.equal(crosses(585, z, 6), 1, z.toString())
    }
    for (let x = 581.77; x < 617.86; x += 0.11) {
      assert.equal(crosses(x, -310.21, 6), 0)
      assert.equal(crosses(x, -315, 6), 1, x.toString())
    }
    for (let z = -394.3; z < -310.34; z += 0.34) assert.equal(crosses(618.4, z, 6), 0)
    assert.equal(crosses(582, -361.54, 6), 0)
    assert.equal(crosses(583, -361.54, 6), 1)
    assert.equal(crosses(582, -361.54, 12), 1)
  }
})
test('The walker reaches the deep 722 passage, shop doors and the diagonal stair and can reverse', async (t) => {
  const { Batch, nobRow12, vite } = await scene(t)
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  for (const [id, from, to, grade] of [
    ['0011017', [574.85, -393.29], [579.39, -393.29], 5.34],
    ['0011017', [574.85, -379.97], [578.99, -379.97], 5.34],
    ['0011017', [574.85, -388.27], [578.67, -388.27], 5.34],
    ['0012328', [574.85, -374.96], [578.94, -374.96], 5.34],
    ['0012328', [574.85, -377.43], [578.67, -377.43], 5.34],
    ['0004646', [574.85, -361.54], [582.31, -361.54], 5.34],
    ['0004646', [574.85, -357.72], [579.08, -357.72], 5.34],
    ['0004646', [574.85, -365.91], [578.67, -365.91], 5.34],
    ['0004646', [574.85, -353.77], [578.67, -353.77], 5.34],
    ['0026269', [574.85, -348.08], [579.07, -348.08], 5.34],
    ['0026269', [574.85, -344.31], [578.99, -344.31], 5.34],
    ['0026269', [574.85, -351.56], [578.67, -351.56], 5.34],
    ['0025221', [574.85, -337.4], [579.77, -337.4], 5.34],
    ['0025221', [574.85, -335.13], [578.86, -335.13], 5.34],
    ['0025221', [574.85, -340.6], [579.77, -340.6], 5.34],
    ['0072241', [574.85, -330.11], [579.56, -330.11], 5.34],
    ['0072241', [574.85, -327.66], [578.88, -327.66], 5.34],
    ['0072241', [574.85, -332.57], [578.67, -332.57], 5.34],
    ['0014935', [574.85, -319.65], [578.67, -319.65], 5.34],
    ['0014935', [574.85, -315.19], [578.67, -315.19], 5.34],
    ['0011017', [600.92, -398.2], [600.92, -394.19], 5.25],
    ['0011017', [580.05, -398.2], [580.05, -393.93], 5.25],
    ['0011017', [591.61, -398.2], [591.61, -394.73], 5.25],
    ['0014935', [590.67, -306.66], [590.67, -310.37], 5.21],
    ['0014935', [596.41, -306.66], [596.41, -310.49], 5.21],
    ['0014935', [583.68, -306.66], [583.68, -309.94], 5.21],
    ['0087623', [599.26, -306.66], [599.26, -311.2], 5.21],
    ['0087623', [605.29, -306.66], [605.29, -310.35], 5.21],
    ['0087623', [603.38, -306.66], [603.38, -309.94], 5.21],
    ['0013408', [607.08, -306.66], [607.08, -310.38], 5.21],
    ['0013408', [616.72, -306.66], [616.72, -311.17], 5.21],
    ['0013408', [613.7, -306.66], [613.7, -309.94], 5.21],
    ['0014935', [577.72, -308.94], [580.96, -312.18], 5.29],
  ]) {
    const site = { at: () => grade }
    const walker = new Walker(site)
    t.after(() => walker.world.free())
    const colliders = []
    const parts = nobRow12(new Batch(site, {}), lots.get(id), true, { walker, colliders })
    assert.equal(colliders.length, id === '0014935' ? 1 : 0)
    walker.box(from[0], grade - 0.5, from[1], 32, 1, 32)
    for (const { p, base, top } of parts) walker.wall(p, base, top)
    walker.spawn(...from)
    const dx = Math.sign(to[0] - from[0]),
      dz = Math.sign(to[1] - from[1])
    for (let i = 0; i < 176; i++) walker.tick(dx, dz, 3)
    assert.ok(
      // At the diagonal portal, test the standoff along its normal. The stair
      // slope deflects the center slightly along the width of the landing.
      from[0] === 577.72
        ? Math.abs(0.694 * (walker.position.x - to[0]) - 0.72 * (walker.position.z - to[1])) < 0.05 &&
          Math.hypot(walker.position.x - to[0], walker.position.z - to[1]) < 0.2
        : Math.hypot(walker.position.x - to[0], walker.position.z - to[1]) < 0.09,
      id + ' ' + walker.position.toArray(),
    )
    const climb = from[0] === 577.72 ? 0.65 : 0
    assert.ok(Math.abs(walker.position.y - grade - 0.88 - climb) < 0.12, id + ' ' + walker.position.toArray())
    for (let i = 0; i < 174; i++) walker.tick(-dx, -dz, 3)
    assert.ok(Math.hypot(walker.position.x - to[0], walker.position.z - to[1]) > 7.1, id)
  }
})

test('Storefront window counts follow both street elevations including the corner return', async (t) => {
  const { Batch, nobRow12 } = await scene(t)
  for (const [id, axis, wall, y, panes] of [
    ['0011017', 0, 579, 13, 3],
    ['0011017', 2, -394.4, 13, 5],
    ['0012328', 0, 579, 12, 4],
    ['0004646', 0, 579, 11, 9],
    ['0004646', 0, 579, 14.5, 4],
    ['0026269', 0, 579, 11, 5],
    ['0025221', 0, 579, 11, 4],
    ['0072241', 0, 579, 11, 4],
    ['0014935', 0, 579, 13, 5],
    ['0014935', 2, -310.27, 13, 6],
    ['0087623', 2, -310.27, 11, 4],
    ['0013408', 2, -310.27, 11, 4],
  ]) {
    const b = new Batch(terrain, {})
    nobRow12(b, lots.get(id), true)
    const { xyz } = b.surfaces.get('glass')
    let count = 0
    for (let i = 0; i < xyz.length; i += 12) {
      if (Math.abs(xyz[i + axis] - wall - (wall === -310.27 ? 0.062 : -0.062)) > 0.002) continue
      if (xyz[i + 1] < y && xyz[i + 7] > y) count++
    }
    assert.equal(count, panes, id + ' at ' + y)
  }
})

test('Washington lamp heads follow the paired laser returns and are near-only', async (t) => {
  const { Batch, nobRow12 } = await scene(t)
  for (const near of [false, true]) {
    const b = new Batch(terrain, {})
    nobRow12(b, lots.get('0013408'), near)
    const m = b.instances.get('ball:matte')?.matrices ?? []
    assert.deepEqual(
      Array.from({ length: m.length / 16 }, (_, i) => m.slice(i * 16 + 12, i * 16 + 15)),
      near
        ? [
            [618.92, 8.61, -311.43],
            [623.62, 8.61, -311.59],
          ]
        : [],
    )
  }
})
