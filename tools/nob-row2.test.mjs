import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const lots = new Map([...read('-1_-2').b, ...read('-2_-2').b].map((lot) => [lot.id, lot]))
async function scene(t) {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => vite.close())
  const { Batch, contains } = await vite.ssrLoadModule('/src/geometry.ts')
  const { nobRow2, nobRow2Site } = await vite.ssrLoadModule('/src/nobRow2.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  return { Batch, contains, nobRow2, nobRow2Site, measuredRoof, vite }
}
const roofs = [
  ['0104792', -164, -371, 66.85],
  ['0105274', -164, -377, 69.0],
  ['0081047', -164, -385, 67.46],
]
const terrain = { at: (x, z) => 57 + (z + 377) * 0.021 }

test('The three Mason fronts retain their roof profiles at both detail levels', async (t) => {
  const { Batch, nobRow2, nobRow2Site, measuredRoof } = await scene(t)
  const near = new Batch(terrain, {}),
    far = new Batch(terrain, {})
  assert.deepEqual([...lots.keys()].filter(nobRow2Site).sort(), roofs.map((r) => r[0]).sort())
  for (const [id, x, z, h] of roofs) {
    const lot = lots.get(id)
    const parts = nobRow2(near, lot, true)
    assert.equal(measuredRoof(lot, x, z), h, id)
    assert.deepEqual(nobRow2(far, lot, false), parts, id)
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
  const { Batch, nobRow2, nobRow2Site } = await scene(t)
  const b = new Batch(terrain, {})
  for (const [id] of roofs) {
    const lot = lots.get(id)
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
      assert.equal(nobRow2(b, { ...lot, p }, true), undefined)
  }
  for (const id of ['0040536', '0022430', '0013584', 'toString']) {
    assert.equal(nobRow2Site(id), false)
    assert.equal(nobRow2(b, { id, p: [] }, true), undefined)
  }
  assert.equal(b.surfaces.size + b.instances.size, 0)
})


test('Only the two tan openings below the upper bays are set back', async (t) => {
  const { Batch, nobRow2, contains } = await scene(t)
  const b = new Batch(terrain, {})
  const parts = nobRow2(b, lots.get('0081047'), true)
  const blocked = (x,z,y) => parts.some((part) => part.base < y && y < part.top && contains(part.p, x, z))
  for (const [z, stop] of [[-382, -158.07], [-384.45, -158.54], [-385.43, -158.07], [-386.8, -159.03]]) {
    assert.ok(!blocked(stop + 0.2, z, 58) && blocked(stop - 0.2, z, 58), z)
    assert.ok(blocked(-158.28, z, 61), z)
  }
})

test('Turn up the Mason cross stair and back to the sidewalk', async (t) => {
  const { Batch, nobRow2, vite } = await scene(t)
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  const site = { at: () => 57.0 }
  const walker = new Walker(site)
  t.after(() => walker.world.free())
  const colliders = []
  const parts = nobRow2(new Batch(site, {}), lots.get('0105274'), true, { walker, colliders })
  walker.box(-158, 56.5, -378, 16, 1, 18)
  for (const { p, base, top } of parts) walker.wall(p, base, top)
  walker.spawn(-156.72, -376.84)
  const move = (x, z, y) => {
    for (let i = 0; i < 220; i++) {
      const dx = x - walker.position.x, dz = z - walker.position.z
      const d = Math.hypot(dx, dz)
      if (d < 0.08) break
      walker.tick(dx / d, dz / d, Math.min(2.6, d * 5))
    }
    for (let i = 0; i < 20; i++) walker.tick(0, 0, 0)
    assert.ok(Math.hypot(x - walker.position.x, z - walker.position.z) < 0.22, walker.position.toArray().join(','))
    assert.ok(Math.abs(walker.position.y - y - 0.88) < 0.14, walker.position.toArray().join(','))
  }
  move(-158.64, -376.84, 57)
  move(-158.64, -380.09, 59.36)
  move(-160.08, -380.09, 59.36)
  move(-160.08, -377.59, 59.36)
  move(-160.08, -380.09, 59.36)
  move(-158.64, -380.09, 59.36)
  move(-158.64, -376.84, 57)
  move(-156.72, -376.84, 57)
})
