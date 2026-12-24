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
  const { nobRow7, nobRow7Site } = await vite.ssrLoadModule('/src/nobRow7.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  return { Batch, contains, nobRow7, nobRow7Site, measuredRoof, vite }
}
const roofs = [
  ['0036343', 78, -415, 49.19],
  ['0007643', 95, -421, 46.94],
  ['0034982', 107, -419, 44.77],
  ['0044280', 131, -413, 43.56],
  ['0011434', 130, -435, 47.45],
  ['0027432', 124, -444, 42.6],
  ['0045367', 109, -448, 43.58],
  ['0009296', 108, -456, 41.93],
]
const terrain = { at: (x, z) => 31.9 + (134.55 - x) * 0.099 + (z + 410) * 0.04 }
test('The eight Jackson and Stockton buildings keep measured roof planes and entries at both distances', async (t) => {
  const { Batch, nobRow7, nobRow7Site, measuredRoof } = await scene(t)
  const near = new Batch(terrain, {}),
    far = new Batch(terrain, {})
  assert.deepEqual([...lots.keys()].filter(nobRow7Site).sort(), roofs.map((r) => r[0]).sort())
  for (const [id, x, z, h] of roofs) {
    const lot = lots.get(id)
    const parts = nobRow7(near, lot, true)
    assert.equal(measuredRoof(lot, x, z), h, id)
    assert.deepEqual(nobRow7(far, lot, false), parts, id)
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
  assert.equal(measuredRoof(lots.get('0034982'), 113, -415), 47.45)
  for (const b of [near, far]) {
    for (const surface of b.surfaces.values())
      assert.ok([surface.xyz, surface.uv, surface.rgb].every((v) => v.every(Number.isFinite)))
    for (const { matrices } of b.instances.values()) assert.ok(matrices.every(Number.isFinite))
    assert.ok(b.surfaces.size + b.instances.size <= 9)
  }
  assert.ok(near.surfaces.has('glass') && !far.surfaces.has('glass'))
})

test('Do not claim neighboring sites, rear courts or mismatched lot rings', async (t) => {
  const { Batch, nobRow7, nobRow7Site } = await scene(t)
  const b = new Batch(terrain, {})
  for (const [id] of roofs) {
    const lot = lots.get(id)
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
      assert.equal(nobRow7(b, { ...lot, p }, true), undefined)
  }
  for (const id of ['0013978', '0003883', '0054781', '0012855', '0035562', '0023230', 'toString']) {
    assert.equal(nobRow7Site(id), false)
    assert.equal(nobRow7(b, { id, p: [] }, true), undefined)
  }
  assert.equal(b.surfaces.size + b.instances.size, 0)
})

test('Bedford, the Trenton return, rear notches and both sidewalk lines stay clear', async (t) => {
  const { Batch, nobRow7, contains } = await scene(t)
  for (const near of [false, true]) {
    const b = new Batch(terrain, {})
    const all = roofs.flatMap(([id]) => nobRow7(b, lots.get(id), near))
    for (const [x, z] of [
      [83.48, -420],
      [84.72, -419.99],
      [91, -428],
      [124.16, -418.4],
      [117, -428.22],
      [117, -439.25],
      [117, -451.88],
      [117, -422],
      [74.89, -422],
      [104.72, -448.1],
      [104.72, -410],
      [80, -408.9],
      [111.1, -409.08],
      [135.21, -411],
      [135.2, -438],
      [135.2, -453],
    ]) {
      assert.equal(
        all.some(({ p }) => contains(p, x, z)),
        false,
        [x, z].join(','),
      )
    }
    for (const [x, z] of [
      [83.05, -409.98],
      [88.23, -410.08],
      [108.01, -411.14],
      [124.31, -410.04],
      [133.01, -417.04],
      [133.86, -433.27],
      [133.71, -444.88],
      [133.74, -449.42],
      [133.72, -455.29],
    ]) {
      const hits = all.filter(({ p }) => contains(p, x, z))
      assert.equal(hits.length, 1, [x, z].join(','))
      assert.ok(hits[0].base > terrain.at(x, z) + 2.2)
    }
  }
})
test('All shops, grilles and two inset stairs admit and release the walker', async (t) => {
  const { Batch, nobRow7, vite } = await scene(t)
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  for (const [id, from, to, grade, floor] of [
    ['0036343', [76.55, -407], [76.55, -410.47], 37.42, 37.42],
    ['0036343', [83.06, -407], [83.06, -410.38], 36.77, 36.77],
    ['0007643', [88.26, -407], [88.26, -410.39], 36.23, 36.23],
    ['0007643', [93.3, -407], [93.3, -410], 35.71, 35.71],
    ['0007643', [98.26, -407], [98.26, -409.85], 35.24, 35.24],
    ['0007643', [101.42, -407], [101.42, -409.85], 34.93, 34.93],
    ['0034982', [107.93, -407], [107.93, -411.44], 34.17, 34.66],
    ['0044280', [124.12, -407], [124.12, -410.34], 32.52, 32.52],
    ['0044280', [137, -410.51], [134.1, -410.51], 31.88, 31.88],
    ['0044280', [137, -417.24], [132.9, -417.24], 31.59, 32.12],
    ['0011434', [137, -428.52], [133.83, -428.52], 30.78, 30.78],
    ['0011434', [137, -433.33], [133.44, -433.33], 30.58, 30.58],
    ['0011434', [137, -438.49], [133.63, -438.49], 30.42, 30.42],
    ['0027432', [137, -440.88], [133.92, -440.88], 30.38, 30.38],
    ['0027432', [137, -444.9], [133.36, -444.9], 30.29, 30.29],
    ['0045367', [137, -447.38], [134.23, -447.38], 30.27, 30.27],
    ['0045367', [137, -449.49], [133.45, -449.49], 30.22, 30.22],
    ['0045367', [137, -451.66], [133.82, -451.66], 30.16, 30.16],
    ['0009296', [137, -454.48], [133.49, -454.48], 30.12, 30.12],
    ['0009296', [137, -459.63], [134.05, -459.63], 29.98, 29.98],
  ]) {
    const site = { at: () => grade }
    const walker = new Walker(site)
    t.after(() => walker.world.free())
    const parts = nobRow7(new Batch(site, {}), lots.get(id), true, { walker, colliders: [] })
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

test('Photo controls for the 818 windows, corner return and produce market gallery', async (t) => {
  const { Batch, nobRow7 } = await scene(t)
  for (const [id, axis, wall, y, panes] of [
    ['0036343', 2, -409.65, 43, 3],
    ['0007643', 2, -409.65, 41, 7],
    ['0034982', 2, -409.65, 39.6, 6],
    ['0044280', 2, -409.65, 37.35, 4],
    ['0044280', 0, 134.55, 37.35, 2],
    ['0011434', 0, 134.55, 36.7, 4],
    ['0011434', 0, 134.55, 44.1, 2],
    ['0027432', 0, 134.55, 39.4, 3],
    ['0045367', 0, 134.55, 36, 3],
    ['0009296', 0, 134.55, 35.49, 4],
  ]) {
    const b = new Batch(terrain, {})
    nobRow7(b, lots.get(id), true)
    const { xyz } = b.surfaces.get('glass')
    let count = 0
    for (let i = 0; i < xyz.length; i += 12) {
      if (Math.abs(xyz[i + axis] - wall - 0.062) > 0.002) continue
      if (xyz[i + 1] < y && xyz[i + 7] > y) count++
    }
    assert.equal(count, panes, id + ' at ' + y)
  }
})

test('Bedford permits a full return between the surveyed rear wings, including the Jackson pinch', async (t) => {
  const { Batch, nobRow7, vite } = await scene(t)
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  const site = { at: () => 32.7 }
  const walker = new Walker(site)
  t.after(() => walker.world.free())
  const batch = new Batch(site, {})
  walker.box(104.66, 32.2, -430, 12, 1, 58)
  for (const [id] of roofs) for (const { p, base, top } of nobRow7(batch, lots.get(id), true)) walker.wall(p, base, top)
  for (const x of [104.19, 104.66, 105.1]) {
    walker.spawn(x, -407.17)
    for (let i = 0; i < 903; i++) walker.tick(0, -1, 3)
    assert.ok(
      walker.position.z < -450.54 && Math.abs(walker.position.x - x) < 0.08,
      walker.position.toArray().join(','),
    )
    for (let i = 0; i < 938; i++) walker.tick(0, 1, 3)
    assert.ok(
      walker.position.z > -407.17 && Math.abs(walker.position.x - x) < 0.08,
      walker.position.toArray().join(','),
    )
  }
})
