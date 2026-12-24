import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const lots = new Map(read('2_-3').b.map((lot) => [lot.id, lot]))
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
  const { nobRow18, nobRow18Site } = await vite.ssrLoadModule('/src/nobRow18.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  return { Batch, contains, nobRow18, nobRow18Site, measuredRoof, vite }
}

const roofs = [
  ['0003237', 730, -531, 30.12],
  ['0019444', 739, -554, 31.09],
  ['0031327', 737, -565, 28.94],
]
const terrain = { at: (x, z) => 7.1 - (z + 508) * 0.084 }
test('Surveyed roof heights and wall breaks persist at both detail levels', async (t) => {
  const { Batch, nobRow18, nobRow18Site, measuredRoof } = await scene(t)
  const near = new Batch(terrain, {}),
    far = new Batch(terrain, {})
  assert.deepEqual([...lots.keys()].filter(nobRow18Site).sort(), roofs.map((r) => r[0]).sort())
  for (const [id, x, z, h] of roofs) {
    const lot = lots.get(id)
    const parts = nobRow18(near, lot, true)
    assert.equal(measuredRoof(lot, x, z), h, id)
    assert.deepEqual(nobRow18(far, lot, false), parts, id)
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
  const { Batch, nobRow18, nobRow18Site } = await scene(t)
  const b = new Batch(terrain, {})
  for (const [id] of roofs) {
    const lot = lots.get(id)
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
      assert.equal(nobRow18(b, { ...lot, p }, true), undefined)
  }
  for (const id of ['0167132', '0011539', '0011701', '0008060', 'toString']) {
    assert.equal(nobRow18Site(id), false)
    assert.equal(nobRow18(b, { id, p: [] }, true), undefined)
  }
  assert.equal(b.surfaces.size + b.instances.size, 0)
})

test('The setback corridor beside 840 remains clear and the independently elevated roofs meet at two wall joints', async (t) => {
  const { Batch, nobRow18, contains, measuredRoof } = await scene(t)
  for (const near of [true, false]) {
    const parts = roofs.flatMap(([id]) => nobRow18(new Batch(terrain, {}), lots.get(id), near))
    const count = (x, z, y) => parts.filter(({ p, base, top }) => y > base && y < top && contains(p, x, z)).length
    for (const seam of [-550.31, -561.24])
      for (const delta of [-0.03, 0.03]) assert.equal(count(735, seam + delta, 14.42), 1)
    assert.equal(count(725.5, -564.65, 13), 0)
    assert.equal(count(725.5, -564.65, 18), 1)
    assert.equal(count(730, -569.45, 15), 0)
    assert.equal(count(742, -508.97, 10), 0)
    assert.equal(count(742, -508.97, 15), 1)
    assert.equal(measuredRoof(lots.get('0003237'), 744, -516), 33.54)
    assert.equal(measuredRoof(lots.get('0019444'), 731, -552), 33.09)
  }
})
test('Walking to the observed doors and glazed bays on Sansome and Pacific leaves a clear way back', async (t) => {
  const { Batch, nobRow18, vite } = await scene(t)
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  for (const [id, from, to, grade] of [
    ['0003237', [723.61, -548.0], [725.95, -548.0], 10.46],
    ['0003237', [723.61, -545.08], [725.12, -545.08], 10.21],
    ['0003237', [723.61, -536.51], [725.12, -536.51], 9.49],
    ['0003237', [723.61, -528.31], [725.12, -528.31], 8.81],
    ['0003237', [723.61, -522.61], [725.12, -522.61], 8.33],
    ['0003237', [723.61, -511.71], [725.12, -511.71], 7.41],
    ['0019444', [723.61, -559.74], [725.03, -559.74], 11.45],
    ['0019444', [723.61, -556.64], [725.03, -556.64], 11.19],
    ['0019444', [723.61, -554.93], [725.03, -554.93], 11.04],
    ['0019444', [723.61, -552.78], [725.59, -552.78], 10.86],
    ['0031327', [723.61, -568.55], [724.58, -568.55], 12.19],
    ['0031327', [723.61, -567.08], [725.09, -567.08], 12.06],
    ['0031327', [723.61, -566.09], [724.58, -566.09], 11.98],
    ['0031327', [723.61, -564.65], [725.38, -564.65], 11.86],
    ['0031327', [723.61, -563.47], [724.58, -563.47], 11.76],
    ['0031327', [723.61, -562.48], [725.56, -562.48], 11.68],
    ['0031327', [723.61, -561.5], [724.58, -561.5], 11.59],
    ['0003237', [728.99, -505.91], [728.99, -507.94], 6.95],
    ['0003237', [732.93, -505.91], [732.93, -507.63], 6.82],
    ['0003237', [735.94, -505.91], [735.94, -508.02], 6.72],
    ['0003237', [739.21, -505.91], [739.21, -507.63], 6.62],
    ['0003237', [741.55, -505.91], [741.55, -509.16], 6.54],
    ['0003237', [742.76, -505.91], [742.76, -509.16], 6.5],
    ['0003237', [744.3, -505.91], [744.3, -509.16], 6.45],
  ]) {
    const site = { at: () => grade }
    const walker = new Walker(site)
    t.after(() => walker.world.free())

    const colliders = []
    const parts = nobRow18(new Batch(site, {}), lots.get(id), true, { walker, colliders })
    assert.equal(colliders.length, id === '0003237' ? 1 : 0)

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
      Math.abs(walker.position.y - grade - 0.88 - (to[1] < -509 && to[0] > 741 ? 0.43 : 0)) < 0.12,
      id + ' ' + walker.position.toArray(),
    )
    for (let i = 0; i < 174; i++) walker.tick(-dx, -dz, 3)
    assert.ok(Math.hypot(walker.position.x - to[0], walker.position.z - to[1]) > 7.1, id)
  }
})

test('The upper openings change at each of the three measured facades', async (t) => {
  const { Batch, nobRow18 } = await scene(t)
  for (const [id, axis, wall, y, panes] of [
    ['0003237', 0, 725.45, 15.4, 18],
    ['0003237', 2, -507.96, 20.2, 9],
    ['0019444', 0, 725.36, 17.45, 5],
    ['0031327', 0, 725.42, 18.1, 3],
  ]) {
    const b = new Batch(terrain, {})
    nobRow18(b, lots.get(id), true)
    const { xyz } = b.surfaces.get('glass')
    let count = 0
    for (let i = 0; i < xyz.length; i += 12) {
      if (Math.abs(xyz[i + axis] - wall - (axis === 0 ? -0.062 : 0.062)) > 0.002) continue
      if (xyz[i + 1] < y && xyz[i + 7] > y) count++
    }
    assert.equal(count, panes, id + ' at ' + y)
  }
})
