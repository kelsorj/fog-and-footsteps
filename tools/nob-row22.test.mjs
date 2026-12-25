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
  const { nobRow22 } = await vite.ssrLoadModule('/src/nobRow22.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  return { Batch, contains, nobRow22, measuredRoof, vite }
}

const roofs = [
  ['0008914', 833, -697, 18.72],
  ['0001764', 843, -681, 16.11],
  ['0108492', 875, -695, 9.86],
  ['0007371', 886, -694, 19.39],
  ['0002885', 910, -668, 12.81],
  ['0007101', 901, -641, 21.73],
  ['0004992', 888, -624, 17.45],
  ['0001301', 840, -642, 35.96],
]
const terrain = { at: (x, z) => 4.35 + 0.028 * (914 - x) }
test('Surveyed roof heights and wall breaks persist at both detail levels', async (t) => {
  const { Batch, nobRow22, measuredRoof } = await scene(t)
  const near = new Batch(terrain, {}),
    far = new Batch(terrain, {})
  for (const [id, x, z, h] of roofs) {
    const lot = lots.get(id)
    const parts = nobRow22(near, lot, true)
    assert.equal(measuredRoof(lot, x, z), h, id)
    assert.deepEqual(nobRow22(far, lot, false), parts, id)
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
  const { Batch, nobRow22 } = await scene(t)
  const b = new Batch(terrain, {})
  for (const [id] of roofs) {
    const lot = lots.get(id)
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
      assert.equal(nobRow22(b, { ...lot, p }, true), undefined)
  }
  for (const id of ['0167132', '0011539', '0095783', '0041060', 'toString']) {
    assert.equal(nobRow22(b, { id, p: [] }, true), undefined)
  }
  assert.equal(b.surfaces.size + b.instances.size, 0)
})

test('An open court on Vallejo and a covered vehicle entrance on Front have distinct collision profiles', async (t) => {
  const { Batch, nobRow22, contains } = await scene(t)
  const b = new Batch(terrain, {})
  const court = nobRow22(b, lots.get('0001764'), true)
  assert.ok(court.every(({ p }) => !contains(p, 865, -698)))
  assert.ok(contains(court[0].p, 865, -686))
  const garage = nobRow22(b, lots.get('0002885'), true)
  assert.ok(!contains(garage[0].p, 911, -678.31))
  assert.ok(contains(garage[0].p, 907, -678.31))
  assert.ok(contains(garage[1].p, 911, -678.31))
})
test('Walking to the observed openings and piers on all four sidewalks leaves a clear way back', async (t) => {
  const { Batch, nobRow22, vite } = await scene(t)
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  for (const [id, from, to, grade] of [
    ['0008914', [828.35, -694.33], [829.82, -694.33], 6.67],
    ['0001764', [828.35, -683.62], [830.97, -683.62], 6.76],
    ['0001764', [828.35, -678.31], [829.82, -678.31], 6.8],
    ['0001764', [828.35, -673.04], [829.82, -673.04], 6.84],
    ['0001764', [828.35, -667.8], [829.82, -667.8], 6.89],
    ['0001764', [828.35, -662.78], [830.62, -662.78], 6.93],
    ['0001301', [828.35, -654.55], [832.17, -654.55], 6.99],
    ['0001301', [828.35, -644.54], [829.82, -644.54], 7.07],
    ['0001301', [828.35, -633.03], [832.06, -633.03], 7.16],
    ['0001301', [828.35, -623.68], [829.82, -623.68], 7.24],
    ['0008914', [837.52, -703.25], [837.52, -701.03], 6.49],
    ['0008914', [853.61, -703.25], [853.61, -700.38], 6.04],
    ['0008914', [857.62, -703.25], [857.62, -700.69], 5.93],
    ['0108492', [873.43, -703.25], [873.43, -700.31], 5.49],
    ['0108492', [877.54, -703.25], [877.54, -700.78], 5.37],
    ['0007371', [887.91, -703.25], [887.91, -700.78], 5.08],
    ['0007371', [896.89, -703.25], [896.89, -700.22], 4.83],
    ['0007371', [907.61, -703.25], [907.61, -700.11], 4.53],
    ['0007371', [915.63, -693.54], [913.39, -693.54], 4.35],
    ['0002885', [915.63, -682.62], [913.98, -682.62], 4.35],
    ['0002885', [915.63, -678.3], [907.58, -678.3], 4.35],
    ['0002885', [915.63, -671.73], [913.7, -671.73], 4.35],
    ['0002885', [915.63, -665.35], [913.71, -665.35], 4.35],
    ['0007101', [915.63, -649], [913.44, -649.0], 4.35],
    ['0007101', [915.63, -636.76], [913.28, -636.76], 4.35],
    ['0004992', [915.63, -629.42], [913.65, -629.42], 4.35],
    ['0004992', [915.63, -622.32], [914.33, -622.32], 4.35],
    ['0001301', [834.88, -615.33], [834.88, -617.21], 7.05],
    ['0001301', [848.23, -615.33], [848.23, -617.25], 6.6],
    ['0001301', [865.6, -615.33], [865.6, -616.74], 6.01],
    ['0004992', [880.26, -615.33], [880.26, -616.74], 5.51],
    ['0004992', [888.71, -615.33], [888.71, -617.81], 5.22],
    ['0004992', [905.33, -615.33], [905.33, -616.74], 4.65],
  ]) {
    const site = { at: () => grade }
    const walker = new Walker(site)
    t.after(() => walker.world.free())

    const parts = roofs.flatMap(([lot]) => nobRow22(new Batch(site, {}), lots.get(lot), true))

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
