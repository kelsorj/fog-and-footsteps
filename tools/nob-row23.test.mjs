import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const lots = new Map([...read('3_-3').b, ...read('3_-4').b].map((lot) => [lot.id, lot]))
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
  const { nobRow23 } = await vite.ssrLoadModule('/src/nobRow23.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  return { Batch, contains, nobRow23, measuredRoof, vite }
}

const roofs = [
  ['0005250', 869, -801, 22.26],
  ['0005563', 851, -782, 27.12],
  ['0004911', 837, -763, 23.44],
  ['0001539', 838, -741, 19.46],
  ['0012604', 878, -795, 17.59],
  ['0002445', 904, -764, 14.56],
  ['0002974', 891, -739, 14.1],
  ['0003825', 902, -794, 22.62],
]
const terrain = { at: (x, z) => 4.35 + 0.028 * (914 - x) }
test('Surveyed roof heights and wall breaks persist at both detail levels', async (t) => {
  const { Batch, nobRow23, measuredRoof } = await scene(t)
  const near = new Batch(terrain, {}),
    far = new Batch(terrain, {})
  for (const [id, x, z, h] of roofs) {
    const lot = lots.get(id)
    const parts = nobRow23(near, lot, true)
    assert.equal(measuredRoof(lot, x, z), h, id)
    assert.deepEqual(nobRow23(far, lot, false), parts, id)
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
  const { Batch, nobRow23 } = await scene(t)
  const b = new Batch(terrain, {})
  for (const [id] of roofs) {
    const lot = lots.get(id)
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
      assert.equal(nobRow23(b, { ...lot, p }, true), undefined)
  }
  for (const id of ['0167132', '0011539', '0095783', '0041060', 'toString']) {
    assert.equal(nobRow23(b, { id, p: [] }, true), undefined)
  }
  assert.equal(b.surfaces.size + b.instances.size, 0)
})

test('A sloped Vallejo facade clears the access gap and its tall loading recess remains covered', async (t) => {
  const { Batch, nobRow23, contains } = await scene(t)
  const b = new Batch(terrain, {})
  const west = nobRow23(b, lots.get('0001539'), true)
  const east = nobRow23(b, lots.get('0002974'), true)
  assert.ok([...west, ...east].every(({ p }) => !contains(p, 872.4, -738)))
  assert.ok(!contains(east[0].p, 895.55, -725.58))
  assert.ok(contains(east[0].p, 895.55, -726.23))
  assert.ok(contains(east[1].p, 895.55, -725.58))
  assert.ok(contains(east[1].p, 876, -725.15))
  assert.ok(!contains(east[1].p, 910, -725.15))
})
test('Walking to the observed openings and piers on all four sidewalks leaves a clear way back', async (t) => {
  const { Batch, nobRow23, vite } = await scene(t)
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  for (const [id, from, to, grade] of [
    ['0005250', [828.38, -803.33], [829.67, -803.33], 5.74],
    ['0005250', [828.38, -793.83], [830.05, -793.83], 5.83],
    ['0005563', [828.38, -789.35], [830.12, -789.35], 5.87],
    ['0005563', [828.38, -785], [829.67, -785.0], 5.91],
    ['0005563', [828.38, -780.58], [830.46, -780.58], 5.95],
    ['0004911', [828.38, -775.77], [829.67, -775.77], 5.99],
    ['0004911', [828.38, -767.69], [830.55, -767.69], 6.06],
    ['0004911', [828.38, -763.69], [829.67, -763.69], 6.1],
    ['0001539', [828.38, -759.62], [829.99, -759.62], 6.14],
    ['0001539', [828.38, -751.5], [829.67, -751.5], 6.21],
    ['0001539', [828.38, -743.28], [830.02, -743.28], 6.28],
    ['0001539', [828.38, -726.83], [829.93, -726.83], 6.43],
    ['0005250', [837.21, -807.36], [837.21, -806.08], 5.55],
    ['0005250', [865.72, -807.36], [865.72, -805.5], 4.78],
    ['0012604', [874.85, -807.36], [874.85, -805.39], 4.54],
    ['0012604', [880.72, -807.36], [880.72, -805.52], 4.38],
    ['0003825', [890.58, -807.36], [890.58, -804.96], 4.11],
    ['0003825', [903.82, -807.36], [903.82, -805.88], 3.75],
    ['0003825', [915.63, -779.89], [913.53, -779.89], 3.77],
    ['0003825', [915.63, -782.92], [913.4, -782.92], 3.73],
    ['0003825', [915.63, -794.33], [914.06, -794.33], 3.61],
    ['0002445', [915.63, -751.41], [913.85, -751.41], 4.08],
    ['0002445', [915.63, -762.69], [913.82, -762.69], 3.96],
    ['0002445', [915.63, -767.19], [913.66, -767.19], 3.91],
    ['0002445', [915.63, -774.15], [914.18, -774.15], 3.83],
    ['0002974', [915.63, -733.05], [913.05, -733.05], 4.28],
    ['0002974', [915.63, -745.26], [913.2, -745.26], 4.15],
    ['0001539', [832.04, -720.1], [832.04, -721.45], 6.41],
    ['0001539', [836.29, -720.1], [836.29, -721.99], 6.3],
    ['0001539', [840.45, -720.1], [840.45, -721.79], 6.2],
    ['0001539', [844.63, -720.1], [844.63, -721.87], 6.09],
    ['0001539', [852.81, -720.1], [852.81, -721.87], 5.89],
    ['0001539', [857.23, -720.1], [857.23, -721.96], 5.78],
    ['0001539', [865.43, -720.1], [865.43, -721.83], 5.57],
    ['0002974', [879.96, -720.1], [879.96, -724.82], 5.21],
    ['0002974', [895.55, -720.1], [895.55, -725.74], 4.82],
    ['0002974', [906.82, -720.1], [906.82, -725.49], 4.54],
  ]) {
    const site = { at: () => grade }
    const walker = new Walker(site)
    t.after(() => walker.world.free())

    const parts = roofs.flatMap(([lot]) => nobRow23(new Batch(site, {}), lots.get(lot), true))

    walker.box(from[0], grade - 0.5, from[1], 32, 1, 32)
    for (const { p, base, top } of parts) walker.wall(p, base, top)
    walker.spawn(...from)
    const dx = Math.sign(to[0] - from[0]),
      dz = Math.sign(to[1] - from[1])
    for (let i = 0; i < 260; i++) walker.tick(dx, dz, 3)

    // The Vallejo facade at Front is oblique, so sustained contact slides
    // the walker sideways. Preserve the same normal-distance tolerance.
    const x = walker.position.x - to[0]
    const z = walker.position.z - to[1]
    const slide = id === '0002974' && dz !== 0
    assert.ok(
      slide ? Math.abs(x) < 0.25 && Math.abs(z + (x * 0.96) / 39.72) < 0.09 : Math.hypot(x, z) < 0.09,
      id + ' ' + walker.position.toArray(),
    )
    assert.ok(Math.abs(walker.position.y - grade - 0.88) < 0.12, id + ' ' + walker.position.toArray())
    for (let i = 0; i < 174; i++) walker.tick(-dx, -dz, 3)
    assert.ok(Math.hypot(walker.position.x - to[0], walker.position.z - to[1]) > 7.1, id)
  }
})
