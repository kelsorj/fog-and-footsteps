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
  const { nobRow4, nobRow4Site } = await vite.ssrLoadModule('/src/nobRow4.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  return { Batch, contains, nobRow4, nobRow4Site, measuredRoof, vite }
}
const roofs = [
  ['0027084', -281, -413, 87.22],
  ['0067475', -273, -414, 86.3],
  ['0042330', -266, -413, 85.34],
  ['0058134', -259, -413, 83.16],
  ['0061544', -252, -414, 81.81],
  ['0069118', -244, -414, 80.52],
  ['0021090', -236, -413, 78.69],
  ['0062419', -225, -416, 75.39],
  ['0012609', -251, -437, 85.37],
  ['0027319', -280, -467, 83.35],
  ['0039663', -281, -474, 82.82],
  ['0037166', -281, -482, 82.14],
  ['0017696', -277, -490, 79.73],
  ['0059288', -254, -492, 77.88],
  ['0101361', -247, -490, 76.04],
  ['0108988', -239, -491, 73.64],
  ['0098011', -234, -490, 72.93],
  ['0029869', -225, -491, 73.81],
]
const terrain = { at: (x, z) => (x < -250 ? 65 : 59) }

test('Jackson, Taylor and Pacific retain all eighteen measured shells at both detail levels', async (t) => {
  const { Batch, nobRow4, nobRow4Site, measuredRoof } = await scene(t)
  const near = new Batch(terrain, {}),
    far = new Batch(terrain, {})
  assert.deepEqual([...lots.keys()].filter(nobRow4Site).sort(), roofs.map((r) => r[0]).sort())
  for (const [id, x, z, h] of roofs) {
    const lot = lots.get(id)
    const parts = nobRow4(near, lot, true)
    assert.equal(measuredRoof(lot, x, z), h, id)
    assert.deepEqual(nobRow4(far, lot, false), parts, id)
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
    ['0012609', -280, -439, 86.15],
    ['0021090', -235, -417, 81.72],
    ['0042330', -266, -418, 88.14],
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
  const { Batch, nobRow4, nobRow4Site } = await scene(t)
  const b = new Batch(terrain, {})
  for (const [id] of roofs) {
    const lot = lots.get(id)
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
      assert.equal(nobRow4(b, { ...lot, p }, true), undefined)
  }
  for (const id of [
    '0017062',
    '0018781',
    '0037455',
    '0098843',
    '0130662',
    '0131873',
    '0143864',
    '0004114',
    'toString',
  ]) {
    assert.equal(nobRow4Site(id), false)
    assert.equal(nobRow4(b, { id, p: [] }, true), undefined)
  }
  assert.equal(b.surfaces.size + b.instances.size, 0)
})

test('Upper sash bays leave the sidewalk clear along all three streets', async (t) => {
  const { Batch, nobRow4, contains } = await scene(t)
  for (const [id, x, z, low, high] of [
    ['0067475', -275.69, -409.59, 75.6, 82],
    ['0042330', -268.39, -409.44, 74.74, 80],
    ['0058134', -260.75, -409.5, 73.2, 80],
    ['0061544', -253.47, -409.53, 72.77, 79],
    ['0069118', -245.92, -409.58, 71.79, 77],
    ['0062419', -224.65, -409.52, 68, 74],
    ['0037166', -284.44, -483.16, 71.26, 78],
    ['0039663', -284.44, -475.44, 71.84, 79],
    ['0027319', -284.33, -467.46, 72.5, 78],
    ['0059288', -251.73, -494.57, 66.9, 72],
    ['0101361', -244.88, -494.36, 66.2, 72],
    ['0108988', -238.18, -494.33, 65.13, 70],
    ['0098011', -234.78, -494.33, 64.28, 70],
    ['0029869', -223.58, -494.33, 62.93, 71],
  ]) {
    const parts = nobRow4(new Batch(terrain, {}), lots.get(id), false)
    const blocked = (y) => parts.some((part) => part.base < y && y < part.top && contains(part.p, x, z))
    assert.ok(!blocked(low) && blocked(high), id)
  }
})

test('Six recessed entrance flights are walkable to the door and back', async (t) => {
  const { Batch, nobRow4, vite } = await scene(t)
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  for (const [id, from, to, grade, floor] of [
    ['0027084', [-287.2, -424.01], [-282.3, -424.01], 74.76, 75.19],
    ['0061544', [-253.4, -407.41], [-253.4, -411.98], 70.92, 71.65],
    ['0062419', [-226.4, -407.7], [-226.4, -411.64], 66.74, 67.15],
    ['0012609', [-287.28, -439.04], [-281.74, -439.04], 73.54, 74.49],
    ['0027319', [-287.31, -462.74], [-281.36, -462.74], 71.59, 72.85],
    ['0017696', [-287.31, -487.19], [-282.07, -487.19], 69.5, 70.17],
  ]) {
    const site = { at: () => grade }
    const walker = new Walker(site)
    t.after(() => walker.world.free())
    const parts = nobRow4(new Batch(site, {}), lots.get(id), true, { walker, colliders: [] })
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
