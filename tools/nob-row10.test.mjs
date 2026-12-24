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
  const { nobRow10, nobRow10Site } = await vite.ssrLoadModule('/src/nobRow10.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  return { Batch, contains, nobRow10, nobRow10Site, measuredRoof, vite }
}

const roofs = [
  ['0012020', 590, -414.5, 15.27],
  ['0091416', 600, -414.5, 15.47],
  ['0058578', 609, -414.5, 13.67],
  ['0043550', 616, -414.5, 16.97],
  ['0015678', 629, -414.5, 10.7],
  ['0016793', 640, -414.5, 10.69],
  ['0015667', 656, -414.5, 14.63],
]
const terrain = { at: (x, z) => 5.56 - (x - 579) * 0.008 - (z + 409) * 0.058 }
test('Seven Jackson Square buildings retain their measured roofs and stepped entrances at both distances', async (t) => {
  const { Batch, nobRow10, nobRow10Site, measuredRoof } = await scene(t)
  const near = new Batch(terrain, {}),
    far = new Batch(terrain, {})
  assert.deepEqual([...lots.keys()].filter(nobRow10Site).sort(), roofs.map((r) => r[0]).sort())
  for (const [id, x, z, h] of roofs) {
    const lot = lots.get(id)
    const parts = nobRow10(near, lot, true)
    assert.equal(measuredRoof(lot, x, z), h, id)
    assert.deepEqual(nobRow10(far, lot, false), parts, id)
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
  const { Batch, nobRow10, nobRow10Site } = await scene(t)
  const b = new Batch(terrain, {})
  for (const [id] of roofs) {
    const lot = lots.get(id)
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
      assert.equal(nobRow10(b, { ...lot, p }, true), undefined)
  }
  for (const id of ['0000643', '0000687', '0001613', 'toString']) {
    assert.equal(nobRow10Site(id), false)
    assert.equal(nobRow10(b, { id, p: [] }, true), undefined)
  }
  assert.equal(b.surfaces.size + b.instances.size, 0)
})

test('Measured party walls stay continuous and leave all four approaches open', async (t) => {
  const { Batch, nobRow10, contains } = await scene(t)
  for (const near of [false, true]) {
    const b = new Batch(terrain, {})
    const all = roofs.flatMap(([id]) => nobRow10(b, lots.get(id), near))
    for (let i = 0; i < 840; i++) {
      const x = 578.962 + i * 0.1
      assert.equal(
        all.some(({ p }) => contains(p, x, -409.2) || contains(p, x, -427.91)),
        false,
      )
      assert.equal(all.filter(({ p }) => contains(p, x, -409.32)).length >= 1, true)
      assert.equal(all.filter(({ p }) => contains(p, x, -420)).length, 2)
    }
    for (let z = -428.1; z <= -409.1; z += 0.15)
      assert.equal(
        all.some(({ p }) => contains(p, 578.86, z) || contains(p, 663.08, z)),
        false,
      )
  }
})
test('The walker can reach the Jackson, Balance and Montgomery entrances, climb the short steps and reverse', async (t) => {
  const { Batch, nobRow10, vite } = await scene(t)
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  for (const [id, from, to, grade] of [
    ['0012020', [574.87, -423.78], [578.96, -423.78], 6.55],
    ['0012020', [574.87, -418.61], [579.39, -418.61], 6.2],
    ['0012020', [574.87, -411], [579.05, -411], 5.69],
    ['0012020', [574.87, -415.82], [578.62, -415.82], 6.02],
    ['0012020', [580.3, -405.62], [580.3, -409.34], 5.55],
    ['0012020', [595.89, -405.62], [595.89, -409.3], 5.42],
    ['0012020', [589.5, -405.62], [589.5, -408.92], 5.48],
    ['0091416', [601.2, -405.62], [601.2, -409.09], 5.38],
    ['0091416', [602.98, -405.62], [602.98, -409.32], 5.37],
    ['0091416', [598.97, -405.62], [598.97, -408.92], 5.4],
    ['0058578', [605.38, -405.62], [605.38, -409.32], 5.35],
    ['0058578', [607.69, -405.62], [607.69, -408.92], 5.33],
    ['0043550', [612.915, -405.62], [612.915, -409.54], 5.29],
    ['0043550', [619.17, -405.62], [619.17, -409.64], 5.24],
    ['0043550', [614.85, -405.62], [614.85, -408.92], 5.27],
    ['0015678', [629.02, -405.62], [629.02, -409.18], 5.16],
    ['0015678', [632.33, -405.62], [632.33, -408.92], 5.13],
    ['0016793', [640.45, -405.62], [640.45, -409.05], 5.07],
    ['0016793', [643.8, -405.62], [643.8, -409.05], 5.04],
    ['0016793', [638.08, -405.62], [638.08, -408.92], 5.09],
    ['0015667', [653.155, -405.62], [653.155, -409.73], 4.97],
    ['0015667', [655.945, -405.62], [655.945, -409.16], 4.94],
    ['0015667', [661.505, -405.62], [661.505, -409.38], 4.9],
    ['0015667', [658.72, -405.62], [658.72, -408.92], 4.92],
    ['0015667', [666.04, -414.08], [662.96, -414.08], 5.2],
    ['0015667', [666.04, -418.11], [663.33, -418.11], 5.47],
  ]) {
    const site = { at: () => grade }
    const walker = new Walker(site)
    t.after(() => walker.world.free())
    const colliders = []
    const parts = nobRow10(new Batch(site, {}), lots.get(id), true, { walker, colliders })
    assert.equal(colliders.length, { '0012020': 1, '0043550': 2, '0058578': 1 }[id] ?? 0)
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
    const climb = { 612.915: 0.22, 619.17: 0.32, 574.87: from[1] === -418.61 ? 0.22 : 0, 605.38: 0.16 }[from[0]] ?? 0
    assert.ok(Math.abs(walker.position.y - grade - 0.88 - climb) < 0.12, id + ' ' + walker.position.toArray())
    for (let i = 0; i < 174; i++) walker.tick(-dx, -dz, 3)
    assert.ok(Math.hypot(walker.position.x - to[0], walker.position.z - to[1]) > 7.1, id)
  }
})

test('Storefront window counts follow both street elevations including the corner return', async (t) => {
  const { Batch, nobRow10 } = await scene(t)
  for (const [id, axis, wall, y, panes] of [
    ['0012020', 2, -409.25, 12.5, 5],
    ['0091416', 2, -409.25, 11.3, 2],
    ['0058578', 2, -409.25, 11.6, 3],
    ['0043550', 2, -409.25, 11.8, 4],
    ['0015678', 2, -409.25, 7.4, 4],
    ['0016793', 2, -409.25, 8.3, 2],
    ['0015667', 2, -409.25, 11.8, 5],

    ['0012020', 0, 578.95, 12.5, 7],
    ['0043550', 2, -409.25, 14.83, 4],
    ['0091416', 2, -409.25, 13.8, 2],
    ['0015667', 0, 663, 11.8, 3],
  ]) {
    const b = new Batch(terrain, {})
    nobRow10(b, lots.get(id), true)
    const { xyz } = b.surfaces.get('glass')
    let count = 0
    for (let i = 0; i < xyz.length; i += 12) {
      if (Math.abs(xyz[i + axis] - wall - (axis || wall === 663 ? 0.062 : -0.062)) > 0.002) continue
      if (xyz[i + 1] < y && xyz[i + 7] > y) count++
    }
    assert.equal(count, panes, id + ' at ' + y)
  }
})
