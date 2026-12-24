import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const lots = new Map(read('1_-2').b.map((lot) => [lot.id, lot]))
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
  const { nobRow9, nobRow9Site } = await vite.ssrLoadModule('/src/nobRow9.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  return { Batch, contains, nobRow9, nobRow9Site, measuredRoof, vite }
}

const roofs = [
  ['0119332', 320, -414.5, 30.42],
  ['0062104', 329, -414.5, 27.96],
  ['0131362', 335, -414.5, 24.58],
  ['0013384', 342, -414.5, 23.77],
  ['0006783', 351, -414.5, 23.21],
  ['0006859', 368, -414.5, 21.23],
  ['0015637', 381, -414.5, 21.03],
  ['0034477', 389, -414.5, 19.77],
  ['0036490', 396, -414.5, 22.71],
  ['0008021', 405, -414.5, 23.34],
]
const terrain = { at: (x, z) => 17.21 - (x - 318) * 0.074 - (z + 409) * 0.025 }
test('The ten buildings on Jackson retain the same measured roofs and passages in both models', async (t) => {
  const { Batch, nobRow9, nobRow9Site, measuredRoof } = await scene(t)
  const near = new Batch(terrain, {}),
    far = new Batch(terrain, {})
  assert.deepEqual([...lots.keys()].filter(nobRow9Site).sort(), roofs.map((r) => r[0]).sort())
  for (const [id, x, z, h] of roofs) {
    const lot = lots.get(id)
    const parts = nobRow9(near, lot, true)
    assert.equal(measuredRoof(lot, x, z), h, id)
    assert.deepEqual(nobRow9(far, lot, false), parts, id)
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

  assert.equal(measuredRoof(lots.get('0062104'), 326, -422), 30.29)
  assert.equal(measuredRoof(lots.get('0006859'), 368, -411.7), 22.56)
  assert.equal(measuredRoof(lots.get('0006859'), 368, -441.3), 24.51)
  assert.equal(measuredRoof(lots.get('0006859'), 368, -407.25), 18.61)
  assert.equal(measuredRoof(lots.get('0008021'), 404, -436.5), 25.81)
  for (const b of [near, far]) {
    for (const surface of b.surfaces.values())
      assert.ok([surface.xyz, surface.uv, surface.rgb].every((v) => v.every(Number.isFinite)))
    for (const { matrices } of b.instances.values()) assert.ok(matrices.every(Number.isFinite))
    assert.ok(b.surfaces.size + b.instances.size <= 9)
  }
  assert.ok(near.surfaces.has('glass') && !far.surfaces.has('glass'))
})

test('Do not claim neighboring sites, rear courts or mismatched lot rings', async (t) => {
  const { Batch, nobRow9, nobRow9Site } = await scene(t)
  const b = new Batch(terrain, {})
  for (const [id] of roofs) {
    const lot = lots.get(id)
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
      assert.equal(nobRow9(b, { ...lot, p }, true), undefined)
  }
  for (const id of ['0072426', '0059997', '0140217', '0004130', '0045153', '0002844', '0061975', 'toString']) {
    assert.equal(nobRow9Site(id), false)
    assert.equal(nobRow9(b, { id, p: [] }, true), undefined)
  }
  assert.equal(b.surfaces.size + b.instances.size, 0)
})

test('The old marquee and apartment outlines add no walls across the Jackson sidewalk', async (t) => {
  const { Batch, nobRow9, contains, measuredRoof } = await scene(t)
  for (const near of [false, true]) {
    const b = new Batch(terrain, {})
    for (const id of ['0166961', '0174487']) {
      const lot = lots.get(id)
      assert.deepEqual(nobRow9(b, lot, near), [])
      assert.equal(measuredRoof(lot, lot.p[0][0], lot.p[0][1]), lot.base)
      assert.equal(nobRow9(b, { ...lot, p: [[0, 0], ...lot.p.slice(1)] }, near), undefined)
    }
    const all = roofs.flatMap(([id]) => nobRow9(b, lots.get(id), near))
    for (const [x, z] of [
      [316.57, -420],
      [359.22, -410.05],
      [377.33, -410.1],
      [384.69, -411.9],
      [401.38, -408.34],
      [412.75, -442],
      [412.75, -413],
    ]) {
      assert.equal(
        all.some(({ p }) => contains(p, x, z)),
        false,
        [x, z].join(','),
      )
    }
    const roof = all.filter(({ p }) => contains(p, 368.12, -407.91))
    assert.equal(roof.length, 1)
    assert.equal(roof[0].base, 17.36)
    for (let x = 317.2; x <= 411.21; x += 0.18)
      assert.ok(all.every(({ p, base }) => !contains(p, x, -407.25) || base > terrain.at(x, -407.25) + 2.2))
  }
})
test('The walker can approach the Jackson and Kearny storefronts and reverse out', async (t) => {
  const { Batch, nobRow9, vite } = await scene(t)
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  for (const [id, from, to, grade] of [
    ['0119332', [320.55, -405.44], [320.55, -409.37], 17.02],
    ['0119332', [322.43, -405.44], [322.43, -408.79], 16.88],
    ['0062104', [325.28, -405.44], [325.28, -409.67], 16.67],
    ['0062104', [326.49, -405.44], [326.49, -409.27], 16.58],
    ['0062104', [329.83, -405.44], [329.83, -409.03], 16.33],
    ['0131362', [333.49, -405.44], [333.49, -409.08], 16.06],
    ['0131362', [335.5, -405.44], [335.5, -408.97], 15.92],
    ['0131362', [337.3, -405.44], [337.3, -409.1], 15.78],
    ['0013384', [339.3, -405.44], [339.3, -409.63], 15.63],
    ['0013384', [340.68, -405.44], [340.68, -409.65], 15.53],
    ['0013384', [342.91, -405.44], [342.91, -408.79], 15.37],
    ['0006783', [347.85, -405.44], [347.85, -409.62], 15.0],
    ['0006783', [351.57, -405.44], [351.57, -409.13], 14.73],
    ['0006783', [352.84, -405.44], [352.84, -409.1], 14.63],
    ['0006783', [355.56, -405.44], [355.56, -410.23], 14.43],
    ['0006859', [361.62, -405.44], [361.62, -408.92], 13.98],
    ['0006859', [363.38, -405.44], [363.38, -408.79], 13.85],
    ['0006859', [368.27, -405.44], [368.27, -409.86], 13.49],
    ['0006859', [374.15, -405.44], [374.15, -409.27], 13.05],
    ['0015637', [381.54, -405.44], [381.54, -409.38], 12.51],
    ['0015637', [379.4, -405.44], [379.4, -408.72], 12.67],
    ['0034477', [386.56, -405.44], [386.56, -408.89], 12.14],
    ['0034477', [389.07, -405.44], [389.07, -409.3], 11.95],
    ['0034477', [391.26, -405.44], [391.26, -409.16], 11.79],
    ['0036490', [394.33, -405.44], [394.33, -409.01], 11.56],
    ['0036490', [396.35, -405.44], [396.35, -409.6], 11.41],
    ['0036490', [398.03, -405.44], [398.03, -408.72], 11.29],
    ['0008021', [400.35, -405.44], [400.35, -409.28], 11.12],
    ['0008021', [401.93, -405.44], [401.93, -409.14], 11.0],
    ['0008021', [408.77, -405.44], [408.77, -408.72], 10.49],
    ['0008021', [414.37, -413.73], [410.65, -413.73], 10.6],
    ['0008021', [414.37, -417.69], [410.71, -417.69], 10.7],
    ['0008021', [414.37, -422.24], [410.92, -422.24], 10.81],
    ['0008021', [414.37, -427.05], [410.62, -427.05], 10.93],
    ['0008021', [414.37, -430.34], [410.52, -430.34], 11.01],
    ['0008021', [414.37, -442.18], [410.95, -442.18], 11.31],
    ['0008021', [414.37, -450.52], [411.04, -450.52], 11.52],
  ]) {
    const site = { at: () => grade }
    const walker = new Walker(site)
    t.after(() => walker.world.free())
    const parts = nobRow9(new Batch(site, {}), lots.get(id), true)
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

test('Storefront window counts follow both street elevations including the corner return', async (t) => {
  const { Batch, nobRow9 } = await scene(t)
  for (const [id, axis, wall, y, panes] of [
    ['0119332', 2, -409.12, 25, 3],
    ['0062104', 2, -409.12, 21.5, 3],
    ['0131362', 2, -409.12, 21.7, 3],
    ['0013384', 2, -409.12, 20.8, 3],
    ['0006783', 2, -409.12, 20.6, 5],
    ['0006859', 2, -409.12, 19.67, 3],
    ['0015637', 2, -409.05, 18.09, 2],
    ['0034477', 2, -409.05, 17.06, 2],
    ['0036490', 2, -409.05, 20.5, 2],
    ['0008021', 2, -409.05, 17.37, 3],
  ]) {
    const b = new Batch(terrain, {})
    nobRow9(b, lots.get(id), true)
    const { xyz } = b.surfaces.get('glass')
    let count = 0
    for (let i = 0; i < xyz.length; i += 12) {
      if (Math.abs(xyz[i + axis] - wall - (axis ? 0.062 : -0.062)) > 0.002) continue
      if (xyz[i + 1] < y && xyz[i + 7] > y) count++
    }
    assert.equal(count, panes, id + ' at ' + y)
  }
})
