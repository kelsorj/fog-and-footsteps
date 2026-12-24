import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const lots = new Map(
  [...read('-1_-2').b, ...read('-2_-2').b, ...read('-1_-3').b, ...read('-2_-3').b].map((lot) => [lot.id, lot]),
)
async function scene(t) {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => vite.close())
  const { Batch, contains } = await vite.ssrLoadModule('/src/geometry.ts')
  const { nobRow5, nobRow5Site } = await vite.ssrLoadModule('/src/nobRow5.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  return { Batch, contains, nobRow5, nobRow5Site, measuredRoof, vite }
}
const roofs = [
  ['0006179', -133, -412, 64.85],
  ['0068760', -121, -414, 65.24],
  ['0074013', -114, -414, 66.07],
  ['0059678', -107, -414, 65.29],
  ['0079617', -99, -414, 62.36],
  ['0094979', -93, -415, 62.13],
  ['0086681', -86, -414, 61.61],
  ['0091386', -78, -414, 61.6],
  ['0097136', -73, -414, 61.11],
  ['0143456', -65, -413, 61.53],
  ['0082898', -58, -414, 60.12],
  ['0083578', -50, -415, 59.7],
  ['0038673', -42, -417, 52.11],
  ['0098853', -33, -414, 57.21],
  ['0023240', -17, -418, 57.46],
]
const terrain = { at: (x, z) => 44.4 - (x + 11) * 0.094 }
test('The fifteen Jackson buildings keep measured planes, courts and portals at both detail levels', async (t) => {
  const { Batch, nobRow5, nobRow5Site, measuredRoof } = await scene(t)
  const near = new Batch(terrain, {}),
    far = new Batch(terrain, {})
  assert.deepEqual([...lots.keys()].filter(nobRow5Site).sort(), roofs.map((r) => r[0]).sort())
  for (const [id, x, z, h] of roofs) {
    const lot = lots.get(id)
    const parts = nobRow5(near, lot, true)
    assert.equal(measuredRoof(lot, x, z), h, id)
    assert.deepEqual(nobRow5(far, lot, false), parts, id)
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
  for (const [id, x, z, h] of [
    ['0006179', -132, -431, 66.09],
    ['0006179', -132, -420, 68.28],
    ['0097136', -70, -415, 63.85],
    ['0038673', -45, -415, 55.03],
    ['0038673', -41, -412, 54.65],
    ['0023240', -24, -417, 59.93],
  ])
    assert.equal(measuredRoof(lots.get(id), x, z), h, id)
  for (const b of [near, far]) {
    for (const surface of b.surfaces.values())
      assert.ok([surface.xyz, surface.uv, surface.rgb].every((v) => v.every(Number.isFinite)))
    for (const { matrices } of b.instances.values()) assert.ok(matrices.every(Number.isFinite))
    assert.ok(b.surfaces.size + b.instances.size <= 9)
  }
  assert.ok(near.surfaces.has('glass') && !far.surfaces.has('glass'))
})

test('Do not claim neighboring sites, rear courts or mismatched lot rings', async (t) => {
  const { Batch, nobRow5, nobRow5Site } = await scene(t)
  const b = new Batch(terrain, {})
  for (const [id] of roofs) {
    const lot = lots.get(id)
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
      assert.equal(nobRow5(b, { ...lot, p }, true), undefined)
  }
  for (const id of [
    '0146781',
    '0158451',
    '0132430',
    '0145628',
    '0147462',
    '0147421',
    '0130461',
    '0125441',
    '0094280',
    '0004114',
    'toString',
  ]) {
    assert.equal(nobRow5Site(id), false)
    assert.equal(nobRow5(b, { id, p: [] }, true), undefined)
  }
  assert.equal(b.surfaces.size + b.instances.size, 0)
})

test('Raised bays clear the sidewalk and the side gate closes only the lower part of the gap', async (t) => {
  const { Batch, nobRow5, contains } = await scene(t)
  for (const [id, x, z, low, high] of [
    ['0068760', -122.38, -409.5, 56, 61],
    ['0074013', -115.27, -409.43, 55, 59],
    ['0059678', -108.34, -409.54, 54.5, 60],
    ['0079617', -98.77, -409.42, 53.5, 59],
    ['0094979', -94.23, -409.42, 53, 58],
    ['0086681', -87.21, -409.42, 52.3, 57],
    ['0091386', -80.17, -409.5, 52, 55.2],
    ['0097136', -73.09, -409.5, 51, 57],
    ['0143456', -64.8, -409.5, 50, 56],
    ['0082898', -59.59, -409.4, 49.3, 56],
    ['0083578', -52.66, -409.4, 49.25, 56],
    ['0098853', -35.59, -409.43, 47.3, 53],
    ['0023240', -25.17, -409.38, 46.6, 51],
    ['0023240', -27.82, -410.07, 51, 46.6],
  ]) {
    const parts = nobRow5(new Batch(terrain, {}), lots.get(id), false)
    const blocked = (y) => parts.some((part) => part.base < y && y < part.top && contains(part.p, x, z))
    assert.ok(!blocked(low) && blocked(high), id)
  }
})

test('The Jackson stairways, corner returns and canopy lead to recessed back walls', async (t) => {
  const { Batch, nobRow5, vite } = await scene(t)
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  for (const [id, from, to, grade, floor] of [
    ['0006179', [-126.64, -407.31], [-126.64, -411.04], 54.85, 54.85],
    ['0006179', [-140.2, -446.39], [-136.06, -446.39], 54.77, 54.77],
    ['0068760', [-119.8, -407.4], [-119.8, -411.07], 54.1, 54.1],
    ['0074013', [-115.24, -407.4], [-115.24, -413.06], 53.58, 55.13],
    ['0059678', [-107.88, -407.4], [-107.88, -412.59], 52.9, 54.25],
    ['0079617', [-102.23, -407.4], [-102.23, -412.1], 52.32, 53.04],
    ['0094979', [-91.62, -407.4], [-91.62, -410.85], 51.4, 51.4],
    ['0091386', [-80.13, -407.4], [-80.13, -412.18], 50.18, 51.19],
    ['0097136', [-69.6, -407.4], [-69.6, -412.73], 49.12, 50.39],
    ['0143456', [-64.84, -407.4], [-64.84, -410.78], 48.62, 48.62],
    ['0082898', [-59.45, -407.4], [-59.45, -412.81], 48.08, 49.54],
    ['0083578', [-52.58, -407.4], [-52.58, -412.7], 47.39, 48.7],
    ['0038673', [-42.53, -407.4], [-42.53, -411], 46.71, 46.71],
    ['0098853', [-33.29, -407.4], [-33.29, -412.86], 46, 47.38],
  ]) {
    const site = { at: () => grade }
    const walker = new Walker(site)
    t.after(() => walker.world.free())
    const parts = nobRow5(new Batch(site, {}), lots.get(id), true, { walker, colliders: [] })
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
