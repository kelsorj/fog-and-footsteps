import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const lots = new Map(
  [...read('0_-2').b, ...read('0_-3').b, ...read('1_-2').b, ...read('1_-3').b].map((lot) => [lot.id, lot]),
)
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
  const { nobRow8, nobRow8Site } = await vite.ssrLoadModule('/src/nobRow8.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  return { Batch, contains, nobRow8, nobRow8Site, measuredRoof, vite }
}

const roofs = [
  ['0017319', 163, -436, 43.75],
  ['0011886', 166, -427, 40.18],
  ['0012593', 164, -415, 43.52],
  ['0007678', 192, -421, 40.08],
  ['0011602', 203, -427, 37.39],
  ['0009600', 214, -418, 37.19],
  ['0010451', 223, -430, 35.52],
  ['0009725', 236, -419, 39.48],
  ['0027171', 245, -413, 34.14],
  ['0022150', 254, -414, 34.02],
]
const terrain = { at: (x, z) => 31.56 + (z + 409.49) * 0.058 - (x - 155.4) * 0.1 }
test('The ten buildings east of Stockton and north of Jackson keep measured roof planes and entries at both distances', async (t) => {
  const { Batch, nobRow8, nobRow8Site, measuredRoof } = await scene(t)
  const near = new Batch(terrain, {}),
    far = new Batch(terrain, {})
  assert.deepEqual([...lots.keys()].filter(nobRow8Site).sort(), roofs.map((r) => r[0]).sort())
  for (const [id, x, z, h] of roofs) {
    const lot = lots.get(id)
    const parts = nobRow8(near, lot, true)
    assert.equal(measuredRoof(lot, x, z), h, id)
    assert.deepEqual(nobRow8(far, lot, false), parts, id)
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
  assert.equal(measuredRoof(lots.get('0011886'), 177, -426), 43.37)
  assert.equal(measuredRoof(lots.get('0010451'), 223, -416), 38.16)
  assert.equal(measuredRoof(lots.get('0010451'), 220.3, -416), 38.94)
  assert.equal(measuredRoof(lots.get('0022150'), 251, -420), 35.78)
  for (const b of [near, far]) {
    for (const surface of b.surfaces.values())
      assert.ok([surface.xyz, surface.uv, surface.rgb].every((v) => v.every(Number.isFinite)))
    for (const { matrices } of b.instances.values()) assert.ok(matrices.every(Number.isFinite))
    assert.ok(b.surfaces.size + b.instances.size <= 9)
  }
  assert.ok(near.surfaces.has('glass') && !far.surfaces.has('glass'))
})

test('Do not claim neighboring sites, rear courts or mismatched lot rings', async (t) => {
  const { Batch, nobRow8, nobRow8Site } = await scene(t)
  const b = new Batch(terrain, {})
  for (const [id] of roofs) {
    const lot = lots.get(id)
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
      assert.equal(nobRow8(b, { ...lot, p }, true), undefined)
  }
  for (const id of ['0013978', '0003883', '0054781', '0012855', '0035562', '0023230', 'toString']) {
    assert.equal(nobRow8Site(id), false)
    assert.equal(nobRow8(b, { id, p: [] }, true), undefined)
  }
  assert.equal(b.surfaces.size + b.instances.size, 0)
})

test('All three lanes, covered recesses, rear notches and sidewalk lines remain clear', async (t) => {
  const { Batch, nobRow8, contains } = await scene(t)
  for (const near of [false, true]) {
    const b = new Batch(terrain, {})
    const all = roofs.flatMap(([id]) => nobRow8(b, lots.get(id), near))
    for (const [x, z] of [
      [185.73, -410],
      [185.74, -426],
      [207.02, -410.14],
      [207.02, -441],
      [228.4, -410.26],
      [228.4, -451],
      [171.2, -420.13],
      [197.2, -431.38],
      [218.32, -427.44],
      [154.68, -419],
      [154.73, -433.16],
      [190.29, -409.07],
      [202.14, -408.58],
      [221.4, -408.96],
      [228, -408.76],
      [251.1, -408.52],
    ]) {
      assert.equal(
        all.some(({ p }) => contains(p, x, z)),
        false,
        [x, z].join(','),
      )
    }
    for (const [x, z] of [
      [155.74, -436.4],
      [155.52, -427],
      [155.71, -413.4],
      [169.31, -410.04],
      [192.2, -409.84],
      [202.04, -410.04],
      [213.34, -410.03],
      [221.22, -409.67],
      [231.54, -410.21],
      [244.42, -409.79],
      [250.8, -409.78],
    ]) {
      const hits = all.filter(({ p }) => contains(p, x, z))
      assert.equal(hits.length, 1, [x, z].join(','))
      assert.ok(hits[0].base > terrain.at(x, z) + 2.21)
    }
  }
})
test('Jackson and Stockton storefront approaches admit and release the walker', async (t) => {
  const { Batch, nobRow8, vite } = await scene(t)
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  for (const [id, from, to, grade] of [
    ['0017319', [151.51, -440.0], [156.36, -440.0], 29.33],
    ['0017319', [151.51, -436.4], [156.36, -436.4], 29.6],
    ['0017319', [151.51, -433.5], [156.36, -433.5], 29.81],
    ['0011886', [151.51, -427], [155.32, -427], 30.6],
    ['0011886', [151.51, -421.8], [155.31, -421.8], 30.88],
    ['0012593', [151.51, -419.5], [155.5, -419.5], 31.01],
    ['0012593', [151.51, -416.6], [155.07, -416.6], 31.17],
    ['0012593', [151.51, -413.4], [156.01, -413.4], 31.34],
    ['0012593', [161.3, -405.44], [161.3, -409.16], 30.96],
    ['0012593', [169.4, -405.44], [169.4, -409.97], 30.13],
    ['0012593', [170.8, -405.44], [170.8, -409.88], 29.99],
    ['0012593', [176, -405.44], [176, -409.16], 29.46],
    ['0012593', [180.56, -405.44], [180.56, -409.81], 28.99],
    ['0012593', [183.21, -405.44], [183.21, -409.16], 28.72],
    ['0007678', [189.5, -405.44], [189.5, -410.39], 28.08],
    ['0007678', [192.25, -405.44], [192.25, -409.97], 27.8],
    ['0007678', [194.3, -405.44], [194.3, -409.93], 27.59],
    ['0011602', [197.97, -405.44], [197.97, -409.43], 27.22],
    ['0011602', [200.5, -405.44], [200.5, -409.16], 26.96],
    ['0011602', [202.1, -405.44], [202.1, -410.13], 26.8],
    ['0009600', [209.41, -405.44], [209.41, -409.89], 26.05],
    ['0009600', [211.22, -405.44], [211.22, -409.16], 25.87],
    ['0009600', [213.41, -405.44], [213.41, -410.1], 25.64],
    ['0009600', [216.78, -405.44], [216.78, -409.84], 25.3],
    ['0010451', [218.96, -405.44], [218.96, -409.78], 25.08],
    ['0010451', [221.27, -405.44], [221.27, -409.87], 24.84],
    ['0010451', [224.8, -405.44], [224.8, -409.16], 24.48],
    ['0009725', [231.47, -405.44], [231.47, -410.27], 23.8],
    ['0009725', [233.3, -405.44], [233.3, -409.16], 23.61],
    ['0009725', [235.74, -405.44], [235.74, -410.43], 23.37],
    ['0009725', [238.02, -405.44], [238.02, -409.57], 23.13],
    ['0027171', [240.94, -405.44], [240.94, -410.42], 22.83],
    ['0027171', [243, -405.44], [243, -409.16], 22.62],
    ['0027171', [244.36, -405.44], [244.36, -409.81], 22.49],
    ['0027171', [246.42, -405.44], [246.42, -410.45], 22.28],
    ['0022150', [250.72, -405.44], [250.72, -409.81], 21.84],
    ['0022150', [253.87, -405.44], [253.87, -409.55], 21.52],
    ['0022150', [257.1, -405.44], [257.1, -409.16], 21.19],
  ]) {
    const site = { at: () => grade }
    const walker = new Walker(site)
    t.after(() => walker.world.free())
    const parts = nobRow8(new Batch(site, {}), lots.get(id), true)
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
    assert.ok(Math.abs(walker.position.y - grade - 0.88) < 0.12, id + ' ' + walker.position.toArray())
    for (let i = 0; i < 174; i++) walker.tick(-dx, -dz, 3)
    assert.ok(Math.hypot(walker.position.x - to[0], walker.position.z - to[1]) > 7.1, id)
  }
})

test('Storefront window counts follow both street elevations including the corner return', async (t) => {
  const { Batch, nobRow8 } = await scene(t)
  for (const [id, axis, wall, y, panes] of [
    ['0017319', 0, 155.4, 37, 3],
    ['0011886', 0, 155.4, 36.1, 3],
    ['0012593', 0, 155.4, 37.3, 3],
    ['0012593', 2, -409.49, 37.3, 11],
    ['0007678', 2, -409.49, 34.1, 4],
    ['0011602', 2, -409.49, 32.3, 2],
    ['0009600', 2, -409.49, 31.3, 4],
    ['0010451', 2, -409.49, 31.3, 2],
    ['0009725', 2, -409.49, 29.6, 5],
    ['0027171', 2, -409.49, 28.3, 5],
    ['0022150', 2, -409.49, 27.3, 5],
  ]) {
    const b = new Batch(terrain, {})
    nobRow8(b, lots.get(id), true)
    const { xyz } = b.surfaces.get('glass')
    let count = 0
    for (let i = 0; i < xyz.length; i += 12) {
      if (Math.abs(xyz[i + axis] - wall - (axis ? 0.062 : -0.062)) > 0.002) continue
      if (xyz[i + 1] < y && xyz[i + 7] > y) count++
    }
    assert.equal(count, panes, id + ' at ' + y)
  }
})
