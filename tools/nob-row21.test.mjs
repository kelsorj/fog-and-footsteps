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
  const { nobRow21, nobRow21Plan, nobRow21Site } = await vite.ssrLoadModule('/src/nobRow21.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  return { Batch, contains, nobRow21, nobRow21Plan, nobRow21Site, measuredRoof, vite }
}

const roofs = [
  ['0170246', 834, -533, 31.14],
  ['0110180', 845, -514, 31.16],
  ['0001732', 835, -585, 31.84],
  ['0001579', 879, -574, 20.27],
  ['0001370', 906, -532, 30.25],
]
const terrain = { at: (x, z) => 4.7 - 0.029 * (z + 508) }
test('Surveyed roof heights and wall breaks persist at both detail levels', async (t) => {
  const { Batch, nobRow21, nobRow21Plan, nobRow21Site, measuredRoof } = await scene(t)
  const near = new Batch(terrain, {}),
    far = new Batch(terrain, {})
  assert.deepEqual([...lots.keys()].filter(nobRow21Site).sort(), roofs.map((r) => r[0]).sort())
  for (const [id, x, z, h] of roofs) {
    const lot = lots.get(id)
    const parts = nobRow21(near, lot, true)
    assert.equal(measuredRoof(lot, x, z), h, id)
    assert.deepEqual(nobRow21(far, lot, false), parts, id)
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
  const { Batch, nobRow21, nobRow21Plan, nobRow21Site } = await scene(t)
  const b = new Batch(terrain, {})
  for (const [id] of roofs) {
    const lot = lots.get(id)
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
      assert.equal(nobRow21(b, { ...lot, p }, true), undefined)
  }
  for (const id of ['0167132', '0011539', '0095783', '0041060', 'toString']) {
    assert.equal(nobRow21Site(id), false)
    assert.equal(nobRow21(b, { id, p: [] }, true), undefined)
  }
  assert.equal(b.surfaces.size + b.instances.size, 0)
})

test('The two stale yard lots become adjoining wings with an actual gate and no passage beside the saloon', async (t) => {
  const { Batch, nobRow21, nobRow21Plan, measuredRoof, contains } = await scene(t)
  const b = new Batch(terrain, {})
  const raw = ['0170246', '0110180'].map((k) => lots.get(k))
  const [west, south] = raw.map((r) => nobRow21Plan(r)[0])
  const parts = nobRow21(b, west, true)
  nobRow21(b, south, true)
  assert.equal(measuredRoof(west, 834, -527), 16.23)
  assert.equal(measuredRoof(west, 852, -527), 35.21)
  assert.equal(measuredRoof(south, 853, -521), 35.21)
  assert.equal(measuredRoof(south, 861, -510), 27.23)
  assert.equal(measuredRoof(south, 853, -509.78), 8.94)
  assert.ok(contains(west.p, 832, -534))
  assert.ok(contains(south.p, 866, -519))
  assert.ok(!contains(west.p, 834, -513) && !contains(south.p, 834, -513))
  assert.ok(!contains(parts[0].p, 831, -527.44))
  assert.ok(contains(parts[0].p, 832, -527.44))
  for (const lot of raw) assert.equal(nobRow21Plan({ ...lot, p: [[0, 0], ...lot.p.slice(1)] }), undefined)
  assert.equal(nobRow21Plan(lots.get('0041060')), undefined)
})
test('Walking to the observed openings and piers on all four sidewalks leaves a clear way back', async (t) => {
  const { Batch, nobRow21, vite } = await scene(t)
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  for (const [id, from, to, grade] of [
    ['0170246', [828.52, -535.88], [830.28, -535.88], 5.39],
    ['0170246', [828.52, -532.01], [830.28, -532.01], 5.27],
    ['0170246', [828.52, -529.99], [830.28, -529.99], 5.21],
    ['0170246', [828.52, -527.17], [831.16, -527.17], 5.12],
    ['0170246', [828.52, -526.6], [831.16, -526.6], 5.11],
    ['0001732', [828.52, -589.51], [829.99, -589.51], 7.06],
    ['0001732', [828.52, -586.33], [829.99, -586.33], 6.96],
    ['0001732', [828.52, -583.84], [829.92, -583.84], 6.88],
    ['0001732', [828.52, -580.14], [830.21, -580.14], 6.77],
    ['0001732', [828.52, -583.36], [829.92, -583.36], 6.87],
    ['0001732', [828.52, -574.21], [830.21, -574.21], 6.58],
    ['0001732', [828.52, -571.45], [830.21, -571.45], 6.5],
    ['0001732', [828.52, -575.95], [829.92, -575.95], 6.64],
    ['0001732', [828.52, -566.18], [830.21, -566.18], 6.33],
    ['0001732', [828.52, -568.18], [829.92, -568.18], 6.4],
    ['0001732', [828.52, -560.85], [829.92, -560.85], 6.17],
    ['0001732', [828.52, -556.85], [829.92, -556.85], 6.04],
    ['0001732', [828.52, -554.61], [838.17, -554.61], 5.97],
    ['0001732', [828.52, -552.28], [838.17, -552.28], 5.9],
    ['0001732', [828.52, -550.5], [829.92, -550.5], 5.85],
    ['0110180', [841.74, -506.25], [841.74, -509.72], 4.48],
    ['0110180', [846.15, -506.25], [846.15, -507.83], 4.48],
    ['0110180', [852.93, -506.25], [852.93, -508.89], 4.48],
    ['0110180', [858.87, -506.25], [858.87, -507.83], 4.48],
    ['0110180', [863.52, -506.25], [863.52, -507.83], 4.48],
    ['0110180', [869.09, -506.25], [869.09, -508.19], 4.48],
    ['0001370', [875.53, -506.25], [875.53, -508.4], 4.48],
    ['0001370', [881.39, -506.25], [881.39, -508.33], 4.48],
    ['0001370', [884.21, -506.25], [884.21, -508.44], 4.48],
    ['0001370', [893.72, -506.25], [893.72, -507.89], 4.48],
    ['0001370', [899.24, -506.25], [899.24, -507.89], 4.48],
    ['0001370', [906.13, -506.25], [906.13, -507.89], 4.48],
    ['0001370', [911.27, -506.25], [911.27, -507.89], 4.48],
    ['0001370', [915.72, -511.32], [914.38, -511.32], 4.52],
    ['0001370', [915.72, -518.2], [914.38, -518.2], 4.52],
    ['0001370', [915.72, -523.21], [914.38, -523.21], 4.52],
    ['0001370', [915.72, -530.59], [913.55, -530.59], 4.52],
    ['0001370', [915.72, -536.98], [914.38, -536.98], 4.52],
    ['0001370', [915.72, -542.47], [914.38, -542.47], 4.52],
    ['0001370', [915.72, -549.68], [914.38, -549.68], 4.52],
    ['0001579', [915.72, -555.77], [914.38, -555.77], 4.52],
    ['0001579', [915.72, -560.11], [914.07, -560.11], 4.52],
    ['0001579', [915.72, -562.86], [914.07, -562.86], 4.52],
    ['0001579', [915.72, -565.45], [914.38, -565.45], 4.52],
    ['0001579', [915.72, -572.96], [913.92, -572.96], 4.52],
    ['0001579', [915.72, -579.36], [914.38, -579.36], 4.52],
    ['0001579', [915.72, -587.94], [914.38, -587.94], 4.52],
    ['0001732', [834.45, -594.21], [834.45, -592.21], 7.0],
    ['0001732', [842.9, -594.21], [842.9, -592.21], 6.73],
    ['0001732', [851.14, -594.21], [851.14, -592.21], 6.46],
    ['0001732', [859.83, -594.21], [859.83, -591.69], 6.18],
    ['0001732', [868.31, -594.21], [868.31, -591.54], 5.91],
    ['0001579', [876.42, -594.21], [876.42, -591.85], 5.65],
    ['0001579', [884.71, -594.21], [884.71, -592.3], 5.39],
    ['0001579', [892.98, -594.21], [892.98, -592.3], 5.12],
    ['0001579', [901.74, -594.21], [901.74, -592.3], 4.84],
    ['0001579', [909.87, -594.21], [909.87, -592.3], 4.58],
  ]) {
    const site = { at: () => grade }
    const walker = new Walker(site)
    t.after(() => walker.world.free())

    const colliders = []
    const parts = roofs.flatMap(([lot]) =>
      nobRow21(new Batch(site, {}), lots.get(lot), true, { walker, colliders }),
    )
    assert.equal(colliders.length, 6)

    walker.box(from[0], grade - 0.5, from[1], 32, 1, 32)
    for (const { p, base, top } of parts) walker.wall(p, base, top)
    walker.spawn(...from)
    const dx = Math.sign(to[0] - from[0]),
      dz = Math.sign(to[1] - from[1])
    for (let i = 0; i < 260; i++) walker.tick(dx, dz, 3)

    assert.ok(
      Math.hypot(walker.position.x - to[0], walker.position.z - to[1]) < 0.09,
      id + ' ' + walker.position.toArray(),
    )
    assert.ok(Math.abs(walker.position.y - grade - 0.88) < 0.12, id + ' ' + walker.position.toArray())
    for (let i = 0; i < 174; i++) walker.tick(-dx, -dz, 3)
    assert.ok(Math.hypot(walker.position.x - to[0], walker.position.z - to[1]) > 7.1, id)
  }
})
