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
  const { nobRow, nobRowSite } = await vite.ssrLoadModule('/src/nobRow.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  return { Batch, contains, nobRow, nobRowSite, measuredRoof, vite }
}
const roofs = [
  ['0028234', -246, -317, 87.79],
  ['0027839', -238, -317, 84.15],
  ['0027215', -230, -317, 82.59],
  ['0024843', -222, -317, 81.34],
  ['0029606', -281, -325, 91.13],
  ['0026324', -281, -332, 90.97],
  ['0025310', -281, -340, 90.50],
  ['0024724', -281, -348, 90.23],
]
const terrain = { at: (x, z) => x < -280 ? 78.59 + (z + 340) * 0.051 : 72.51 - (x + 238) * 0.186 }

test('The eight Washington and Taylor homes retain their roof profiles at both detail levels', async (t) => {
  const { Batch, nobRow, nobRowSite, measuredRoof } = await scene(t)
  const near = new Batch(terrain, {}),
    far = new Batch(terrain, {})
  assert.deepEqual([...lots.keys()].filter(nobRowSite).sort(), roofs.map((r) => r[0]).sort())
  for (const [id, x, z, h] of roofs) {
    const lot = lots.get(id)
    const parts = nobRow(near, lot, true)
    assert.equal(measuredRoof(lot, x, z), h, id)
    assert.deepEqual(nobRow(far, lot, false), parts, id)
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
    ['0028234', -247, -328, 90.28],
    ['0029606', -269, -324, 92.61],
    ['0025310', -267, -341, 92.86],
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
  const { Batch, nobRow, nobRowSite } = await scene(t)
  const b = new Batch(terrain, {})
  for (const [id] of roofs) {
    const lot = lots.get(id)
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
      assert.equal(nobRow(b, { ...lot, p }, true), undefined)
  }
  for (const id of ['0040536', '0022430', '0013584', 'toString']) {
    assert.equal(nobRowSite(id), false)
    assert.equal(nobRow(b, { id, p: [] }, true), undefined)
  }
  assert.equal(b.surfaces.size + b.instances.size, 0)
})

test('Taylor stairs retain open approaches and landings while both lower doors stop at the wall', async (t) => {
  const { Batch, nobRow, contains } = await scene(t)
  const b = new Batch(terrain, {})
  for (const [id, stair, garage, service, floor, back] of [
    ['0029606', -323.41, -326.65, -328.37, 80.92, -281.18],
    ['0026324', -334.61, -331.21, -329.44, 80.72, -281.17],
    ['0025310', -338.45, -341.94, -343.72, 80.5, -281.19],
    ['0024724', -350.26, -346.71, -344.8, 80.33, -280.51],
  ]) {
    const colliders = [], access = { colliders, walker: { box: (...args) => args } }
    const parts = nobRow(b, lots.get(id), true, access)
    const blocked = (x, z, y) => parts.some((part) => part.base < y && part.top > y && contains(part.p, x, z))
    assert.ok(!blocked(-284, stair, floor + 0.55) && !blocked(back - 0.25, stair, floor + 0.55), id)
    assert.ok(blocked(back + 0.25, stair, floor + 0.55), id)
    for (const z of [garage, service]) {
      const y = terrain.at(-284, z) + 0.93
      const wall = id === '0025310' && z === garage ? -283.85 : -284.59
      assert.ok(!blocked(wall - 0.27, z, y) && blocked(wall + 0.27, z, y), id)
    }
    assert.equal(colliders.length, 2)
    assert.equal(colliders[0][1] + colliders[0][4] / 2, floor)
  }
})

test('The two flights in the white Washington porch turn and return to the street', async (t) => {
  const { Batch, nobRow, vite } = await scene(t)
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  const site = { at: () => 74.3 }
  const walker = new Walker(site)
  t.after(() => walker.world.free())
  const colliders = []
  const parts = nobRow(new Batch(site, {}), lots.get('0028234'), true, { walker, colliders })
  walker.box(-246, 73.8, -310, 16, 1, 20)
  for (const { p, base, top } of parts) walker.wall(p, base, top)
  walker.spawn(-247.17, -308.56)
  const move = (x, z, y) => {
    for (let i = 0; i < 220; i++) {
      const dx = x - walker.position.x, dz = z - walker.position.z
      const d = Math.hypot(dx, dz)
      if (d < 0.08) break
      walker.tick(dx / d, dz / d, Math.min(2.6, d * 5))
    }
    for (let i = 0; i < 20; i++) walker.tick(0, 0, 0)
    assert.ok(Math.hypot(x - walker.position.x, z - walker.position.z) < 0.22, walker.position.toArray().join(','))
    assert.ok(Math.abs(walker.position.y - y - 0.88) < 0.12)
  }
  move(-247.17, -313.68, 74.98)
  move(-243.41, -313.68, 77.07)
  move(-243.41, -314.48, 77.07)
  move(-243.41, -313.68, 77.07)
  move(-247.17, -313.68, 74.98)
  move(-247.17, -308.56, 74.3)
  // Both the barred door and the concrete side of the uphill gate block entry.
  for (const x of [-252.68, -251.41]) {
    walker.spawn(x, -308.56)
    for (let i = 0; i < 130; i++) walker.tick(0, -1, 3)
    assert.ok(walker.position.z > -311 && walker.position.z < -310.5)
    for (let i = 0; i < 156; i++) walker.tick(0, 1, 3)
    assert.ok(walker.position.z > -304, walker.position.toArray().join(','))
  }
})
