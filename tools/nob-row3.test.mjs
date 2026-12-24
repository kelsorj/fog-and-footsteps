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
  const { nobRow3, nobRow3Site } = await vite.ssrLoadModule('/src/nobRow3.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  return { Batch, contains, nobRow3, nobRow3Site, measuredRoof, vite }
}
const roofs = [
  ['0011810', -273, -316, 91.82],
  ['0013612', -268, -357, 89.66],
  ['0005512', -271, -370, 87.59],
  ['0004114', -274, -391, 87.85],
  ['0000502', -178, -322, 72.6],
]
const terrain = { at: (x, z) => x < -250 ? 77 : 59 }

test('The four apartments and cable car barn retain their roof profiles at both detail levels', async (t) => {
  const { Batch, nobRow3, nobRow3Site, measuredRoof } = await scene(t)
  const near = new Batch(terrain, {}),
    far = new Batch(terrain, {})
  assert.deepEqual([...lots.keys()].filter(nobRow3Site).sort(), roofs.map((r) => r[0]).sort())
  for (const [id, x, z, h] of roofs) {
    const lot = lots.get(id)
    const parts = nobRow3(near, lot, true)
    assert.equal(measuredRoof(lot, x, z), h, id)
    assert.deepEqual(nobRow3(far, lot, false), parts, id)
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
    ['0000502', -196.84, -313.52, 87.1],
    ['0000502', -194, -337, 75.53],
    ['0000502', -177, -362, 77.27],
    ['0004114', -252, -391, 84.78],
    ['0004114', -229, -391, 71.94],
    ['0005512', -243, -369, 82.28],
  ]) assert.equal(measuredRoof(lots.get(id), x, z), h, id)
  for (const b of [near, far]) {
    for (const surface of b.surfaces.values())
      assert.ok([surface.xyz, surface.uv, surface.rgb].every((v) => v.every(Number.isFinite)))
    for (const { matrices } of b.instances.values()) assert.ok(matrices.every(Number.isFinite))
    assert.ok(b.surfaces.size + b.instances.size <= 9)
  }
  assert.ok(near.surfaces.has('glass') && !far.surfaces.has('glass'))
})

test('Do not claim neighboring sites, rear courts or mismatched lot rings', async (t) => {
  const { Batch, nobRow3, nobRow3Site } = await scene(t)
  const b = new Batch(terrain, {})
  for (const [id] of roofs) {
    const lot = lots.get(id)
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
      assert.equal(nobRow3(b, { ...lot, p }, true), undefined)
  }
  for (const id of ['0123248', '0157799', '0104792', 'toString']) {
    assert.equal(nobRow3Site(id), false)
    assert.equal(nobRow3(b, { id, p: [] }, true), undefined)
  }
  assert.equal(b.surfaces.size + b.instances.size, 0)
})



test('Keep both Mason recesses and the Washington siding open up to the back walls', async (t) => {
  const { Batch, nobRow3, contains } = await scene(t)
  const parts = nobRow3(new Batch(terrain, {}), lots.get('0000502'), true)
  const blocked = (x, z, y) => parts.some((p) => p.base < y && y < p.top && contains(p.p, x, z))
  for (const [z, stop] of [[-314.1, -158.8], [-358.2, -163.88]]) {
    assert.ok(!blocked(stop + 0.2, z, 60) && blocked(stop - 0.2, z, 60), z)
    assert.ok(blocked(stop, z, 65), z)
  }
  for (const [x, z] of [[-202.57, -311.16], [-203.06, -311.9], [-204.22, -314.57]]) {
    assert.ok(!blocked(x, z, 68))
    assert.ok(blocked(x, z, 72))
  }
  assert.ok(blocked(-204.96, -317.85, 68))
  for (const [x, z] of [[-214.96, -392.42], [-214.55, -389.49]]) {
    assert.ok(!blocked(x, z, 68))
    assert.ok(blocked(x, z, 72))
  }
  assert.ok(blocked(-214.55, -387.1, 68))
})

test('The gated court, Taylor stair, two corner entries and Jackson garage are distinct', async (t) => {
  const { Batch, nobRow3, vite } = await scene(t)
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  for (const [id, from, to, grade, floor] of [
    ['0011810', [-287.2, -316.21], [-282.43, -316.21], 79.79, 80.85],
    ['0011810', [-271.16, -308.7], [-271.16, -312.83], 77.76, 78.22],
    ['0013612', [-286.5, -357.96], [-281.59, -357.96], 77.73, 78.71],
    ['0005512', [-286.5, -365.64], [-280.80, -365.64], 77.35, 77.35],
    ['0005512', [-286.5, -379.6], [-283.29, -379.6], 76.85, 76.85],
    ['0004114', [-251.32, -398.1], [-251.32, -393.49], 71.15, 71.15],
  ]) {
    const site = { at: () => grade }
    const walker = new Walker(site)
    t.after(() => walker.world.free())
    const parts = nobRow3(new Batch(site, {}), lots.get(id), true, { walker, colliders: [] })
    walker.box(from[0], grade - 0.5, from[1], 24, 1, 24)
    for (const { p, base, top } of parts) walker.wall(p, base, top)
    walker.spawn(...from)
    const dx = Math.sign(to[0] - from[0]), dz = Math.sign(to[1] - from[1])
    for (let i = 0; i < 176; i++) walker.tick(dx, dz, 3)
    assert.ok(Math.hypot(walker.position.x - to[0], walker.position.z - to[1]) < 0.09, id + ' ' + walker.position.toArray())
    assert.ok(Math.abs(walker.position.y - floor - 0.88) < 0.12, id + ' ' + walker.position.toArray())
    for (let i = 0; i < 174; i++) walker.tick(-dx, -dz, 3)
    assert.ok(Math.hypot(walker.position.x - to[0], walker.position.z - to[1]) > 7.1, id)
  }
})
