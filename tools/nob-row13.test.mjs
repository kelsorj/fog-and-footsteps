import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const lots = new Map(read('2_-2').b.map((lot) => [lot.id, lot]))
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
  const { nobRow13, nobRow13Site } = await vite.ssrLoadModule('/src/nobRow13.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  return { Batch, contains, nobRow13, nobRow13Site, measuredRoof, vite }
}

const roofs = [
  ['0002950', 638, -321, 13.39],
  ['0117767', 701, -356, 14.35],
  ['0015801', 702, -369, 14.13],
  ['0001613', 703, -318, 36.56],
]
const terrain = { at: (x, z) => 4.65 - (x - 697) * 0.005 }
test('The four sites keep the surveyed roof profile on both detail levels', async (t) => {
  const { Batch, nobRow13, nobRow13Site, measuredRoof } = await scene(t)
  const near = new Batch(terrain, {}),
    far = new Batch(terrain, {})
  assert.deepEqual([...lots.keys()].filter(nobRow13Site).sort(), roofs.map((r) => r[0]).sort())
  for (const [id, x, z, h] of roofs) {
    const lot = lots.get(id)
    const parts = nobRow13(near, lot, true)
    assert.equal(measuredRoof(lot, x, z), h, id)
    assert.deepEqual(nobRow13(far, lot, false), parts, id)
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
  const { Batch, nobRow13, nobRow13Site } = await scene(t)
  const b = new Batch(terrain, {})
  for (const [id] of roofs) {
    const lot = lots.get(id)
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
      assert.equal(nobRow13(b, { ...lot, p }, true), undefined)
  }
  for (const id of ['0015666', '0008949', '0016793', '0000643', 'toString']) {
    assert.equal(nobRow13Site(id), false)
    assert.equal(nobRow13(b, { id, p: [] }, true), undefined)
  }
  assert.equal(b.surfaces.size + b.instances.size, 0)
})

test('The arcade remains open under the tower, and the stepped roofs register independently', async (t) => {
  const { Batch, nobRow13, contains, measuredRoof } = await scene(t)
  for (const near of [true, false]) {
    const b = new Batch(terrain, {})
    const parts = roofs.flatMap(([id]) => nobRow13(b, lots.get(id), near))
    const count = (x, z, y = 6) => parts.filter(({ p, base, top }) => y > base && y < top && contains(p, x, z)).length
    for (let x = 622; x < 707; x += 0.25) assert.equal(count(x, -308.6), 0)
    for (let z = -374.2; z < -308.6; z += 0.25) assert.equal(count(706.64, z), 0)
    for (let x = 678.6; x < 706.64; x += 0.25) for (const b of [369, 370, 371]) assert.equal(count(x, b - x), 0)
    assert.equal(count(690, -320, 19), 1)
    assert.equal(count(690, -326), 1)
    assert.equal(count(690, -313), 1)
    const tower = lots.get('0001613')
    assert.equal(measuredRoof(tower, 690, -320), 41.17)
    assert.equal(measuredRoof(tower, 669, -320), 25.85)
    assert.equal(measuredRoof(tower, 668, -313), 13.34)
    assert.equal(measuredRoof(lots.get('0002950'), 655, -326), 12.86)
  }
})
test('Walking to each recessed door, grille, loading bay and both returns leaves a clear way back', async (t) => {
  const { Batch, nobRow13, vite } = await scene(t)
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  for (const [id, from, to, grade] of [
    ['0117767', [708.54, -357.71], [703.99, -357.71], 4.6],
    ['0117767', [708.54, -358.83], [704.91, -358.83], 4.6],
    ['0117767', [708.54, -355.01], [705.14, -355.01], 4.6],
    ['0015801', [708.54, -361.15], [704.97, -361.15], 4.6],
    ['0015801', [708.54, -363.19], [704.85, -363.19], 4.6],
    ['0015801', [708.54, -367.2], [704.89, -367.2], 4.6],
    ['0015801', [708.54, -373.06], [704.64, -373.06], 4.6],
    ['0015801', [708.54, -365.16], [705.24, -365.16], 4.6],
    ['0015801', [708.54, -370.98], [705.24, -370.98], 4.6],
    ['0001613', [708.54, -343.66], [704.24, -343.66], 4.6],
    ['0001613', [708.54, -348.78], [705.17, -348.78], 4.6],
    ['0001613', [708.54, -324.18], [705.17, -324.18], 4.6],
    ['0001613', [708.54, -316.78], [705.17, -316.78], 4.6],
    ['0002950', [635.4, -306.66], [635.4, -310.6], 5.04],
    ['0002950', [640.98, -306.66], [640.98, -310.69], 5.04],
    ['0002950', [652.42, -306.66], [652.42, -310.61], 5.04],
    ['0002950', [656.48, -306.66], [656.48, -310.54], 5.04],
    ['0002950', [630.35, -306.66], [630.35, -310.22], 5.04],
    ['0002950', [660.32, -306.66], [660.32, -310.22], 5.04],
    ['0002950', [622.77, -308.7], [625.22, -311.15], 5.04],
    ['0001613', [669, -306.66], [669, -310.22], 4.65],
    ['0001613', [672, -306.66], [672, -310.22], 4.65],
    ['0001613', [690, -306.66], [690, -310.01], 4.65],
    ['0001613', [701, -306.66], [701, -310.01], 4.65],
  ]) {
    const site = { at: () => grade }
    const walker = new Walker(site)
    t.after(() => walker.world.free())

    const parts = nobRow13(new Batch(site, {}), lots.get(id), true)

    walker.box(from[0], grade - 0.5, from[1], 32, 1, 32)
    for (const { p, base, top } of parts) walker.wall(p, base, top)
    walker.spawn(...from)
    const dx = Math.sign(to[0] - from[0]),
      dz = Math.sign(to[1] - from[1])
    for (let i = 0; i < 176; i++) walker.tick(dx, dz, 3)

    const dxWall = walker.position.x - to[0]
    const dzWall = walker.position.z - to[1]
    // The diagonal walk slides along the chamfer. Test its normal depth
    // and require the capsule center to remain within the doorway.
    if (from[0] === 622.77) {
      assert.ok(Math.abs(1.36 * dxWall - 1.16 * dzWall) / Math.hypot(1.36, 1.16) < 0.035)
      assert.ok(Math.abs(1.16 * dxWall + 1.36 * dzWall) / Math.hypot(1.36, 1.16) < 0.38)
    } else assert.ok(Math.hypot(dxWall, dzWall) < 0.09, id + ' ' + walker.position.toArray())
    assert.ok(Math.abs(walker.position.y - grade - 0.88) < 0.12, id + ' ' + walker.position.toArray())
    for (let i = 0; i < 174; i++) walker.tick(-dx, -dz, 3)
    assert.ok(Math.hypot(walker.position.x - to[0], walker.position.z - to[1]) > 7.1, id)
  }
})

test('Storefront window counts follow both street elevations including the corner return', async (t) => {
  const { Batch, nobRow13 } = await scene(t)
  for (const [id, axis, wall, y, panes] of [
    ['0117767', 0, 704.81, 9, 5],
    ['0117767', 0, 704.81, 11, 5],
    ['0015801', 0, 704.91, 11, 7],
    ['0002950', 2, -310.55, 11, 18],
    ['0001613', 0, 704.84, 11, 4],
    ['0001613', 2, -310.55, 11, 4],
    ['0001613', 0, 704.84, 15, 9],
    ['0001613', 2, -310.34, 15, 9],
  ]) {
    const b = new Batch(terrain, {})
    nobRow13(b, lots.get(id), true)
    const { xyz } = b.surfaces.get('glass')
    let count = 0
    for (let i = 0; i < xyz.length; i += 12) {
      if (Math.abs(xyz[i + axis] - wall - 0.062) > 0.002) continue
      if (xyz[i + 1] < y && xyz[i + 7] > y) count++
    }
    assert.equal(count, panes, id + ' at ' + y)
  }
})
