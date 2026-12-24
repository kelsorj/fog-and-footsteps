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
  const { nobRow11, nobRow11Site } = await vite.ssrLoadModule('/src/nobRow11.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  return { Batch, contains, nobRow11, nobRow11Site, measuredRoof, vite }
}

const roofs = [
  ['0015666', 610, -388, 18.8],
  ['0008949', 631, -388, 19.2],
  ['0014840', 645, -388, 16.05],
  ['0004045', 655, -388, 13.65],
  ['0004798', 666, -388, 14.85],
  ['0009741', 679, -414, 22.2],
  ['0112751', 693, -414, 12.07],
  ['0038644', 700, -414, 16.35],
]
const terrain = { at: (x, z) => 5.11 - (x - 601) * 0.004 - (z + 401) * 0.013 }
test('The cast iron shops and brick row retain eight survey profiles at both distances', async (t) => {
  const { Batch, nobRow11, nobRow11Site, measuredRoof } = await scene(t)
  const near = new Batch(terrain, {}),
    far = new Batch(terrain, {})
  assert.deepEqual([...lots.keys()].filter(nobRow11Site).sort(), roofs.map((r) => r[0]).sort())
  for (const [id, x, z, h] of roofs) {
    const lot = lots.get(id)
    const parts = nobRow11(near, lot, true)
    assert.equal(measuredRoof(lot, x, z), h, id)
    assert.deepEqual(nobRow11(far, lot, false), parts, id)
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

  assert.equal(measuredRoof(lots.get('0004045'), 666, -360), 13.05)
  assert.equal(measuredRoof(lots.get('0004798'), 680, -390), 17.35)
  assert.equal(measuredRoof(lots.get('0004798'), 680, -366), 17.35)
  assert.equal(measuredRoof(lots.get('0004798'), 664, -373), lots.get('0004798').base)
  for (const b of [near, far]) {
    for (const surface of b.surfaces.values())
      assert.ok([surface.xyz, surface.uv, surface.rgb].every((v) => v.every(Number.isFinite)))
    for (const { matrices } of b.instances.values()) assert.ok(matrices.every(Number.isFinite))
    assert.ok(b.surfaces.size + b.instances.size <= 9)
  }
  assert.ok(near.surfaces.has('glass') && !far.surfaces.has('glass'))
})

test('Do not claim neighboring sites, rear courts or mismatched lot rings', async (t) => {
  const { Batch, nobRow11, nobRow11Site } = await scene(t)
  const b = new Batch(terrain, {})
  for (const [id] of roofs) {
    const lot = lots.get(id)
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
      assert.equal(nobRow11(b, { ...lot, p }, true), undefined)
  }
  for (const id of ['0011017', '0015667', '0016793', '0000643', 'toString']) {
    assert.equal(nobRow11Site(id), false)
    assert.equal(nobRow11(b, { id, p: [] }, true), undefined)
  }
  assert.equal(b.surfaces.size + b.instances.size, 0)
})

test('Frontage planes on both sides keep the alley mouths open without leaving holes in the party walls', async (t) => {
  const { Batch, nobRow11, contains } = await scene(t)
  for (const near of [false, true]) {
    const b = new Batch(terrain, {})
    const all = roofs.flatMap(([id]) => nobRow11(b, lots.get(id), near))
    const crosses = (x, z, y) => all.filter(({ p, base, top }) => y > base && y < top && contains(p, x, z)).length
    for (let x = 602.03; x < 704.66; x += 0.17) {
      assert.equal(crosses(x, -394.48, 6), 0)
      assert.equal(crosses(x, -409.18, 6), 0)
      const south = x < 618.28 || (x > 624.34 && x < 685.55)
      assert.equal(crosses(x, -389, 6), south ? 1 : 0, x.toString())
      assert.equal(crosses(x, -413, 6), x > 668.1 ? 1 : 0)
    }
    for (let z = -427.7; z <= -409.26; z += 0.19) {
      assert.equal(crosses(668.03, z, 6), 0)
      assert.equal(crosses(704.78, z, 6), 0)
    }
    for (let z = -394.39; z <= -380.5; z += 0.19) {
      assert.equal(crosses(618.37, z, 6), 0)
      assert.equal(crosses(624.25, z, 6), 0)
    }
    for (const [x, z, y, expected] of [
      [692, -409.65, 10, 0],
      [692, -410.23, 10, 1],
      [692, -409.65, 12, 1],
      [665, -373, 6, 0],
      [665, -372.12, 6, 1],
      [665, -374, 6, 1],
    ]) {
      assert.equal(crosses(x, z, y), expected, [x, z, y].join(','))
    }
  }
})
test('The walker can approach and reverse at all openings including the stair at Jackson and Sansome', async (t) => {
  const { Batch, nobRow11, vite } = await scene(t)
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  for (const [id, from, to, grade] of [
    ['0015666', [611.55, -398.1], [611.55, -394.2], 5.07],
    ['0015666', [603.44, -398.1], [603.44, -394.18], 5.1],
    ['0015666', [616.74, -398.1], [616.74, -394.73], 5.05],
    ['0015666', [621.28, -387.1], [618.61, -387.1], 5.02],
    ['0008949', [635.8, -398.1], [635.8, -394.45], 4.97],
    ['0008949', [633.24, -398.1], [633.24, -393.91], 4.98],
    ['0008949', [630.75, -398.1], [630.75, -394.73], 4.99],
    ['0008949', [621.28, -388.4], [624.01, -388.4], 5.02],
    ['0014840', [646.17, -398.1], [646.17, -394.08], 4.93],
    ['0014840', [641.08, -398.1], [641.08, -394.21], 4.95],
    ['0014840', [643.6, -398.1], [643.6, -394.73], 4.94],
    ['0004045', [658.58, -398.1], [658.58, -394.35], 4.88],
    ['0004045', [653.63, -398.1], [653.63, -394.29], 4.9],
    ['0004045', [651.24, -398.1], [651.24, -394.73], 4.91],
    ['0004798', [675.5, -398.1], [675.5, -394.45], 4.81],
    ['0004798', [663.46, -398.1], [663.46, -394.31], 4.86],
    ['0004798', [680, -398.1], [680, -394.21], 4.79],
    ['0004798', [669.43, -398.1], [669.43, -394.73], 4.84],
    ['0004798', [682.28, -398.1], [682.28, -394.73], 4.78],
    ['0009741', [675.16, -405.62], [675.16, -409.47], 4.81],
    ['0009741', [686.62, -405.62], [686.62, -409.36], 4.77],
    ['0009741', [671.14, -405.62], [671.14, -408.92], 4.83],
    ['0009741', [665.55, -415.05], [667.77, -415.05], 5.02],
    ['0112751', [690.86, -405.62], [690.86, -409.47], 4.75],
    ['0112751', [693.72, -405.62], [693.72, -408.92], 4.74],
    ['0038644', [697.31, -405.62], [697.31, -410.05], 4.72],
    ['0038644', [700.17, -405.62], [700.17, -408.92], 4.71],
    ['0038644', [703.02, -405.62], [703.02, -408.92], 4.7],
    ['0038644', [708.05, -411.25], [704.38, -411.25], 5.02],
    ['0038644', [708.05, -418.55], [705, -418.55], 5.02],
  ]) {
    const site = { at: () => grade }
    const walker = new Walker(site)
    t.after(() => walker.world.free())
    const colliders = []
    const parts = nobRow11(new Batch(site, {}), lots.get(id), true, { walker, colliders })
    assert.equal(colliders.length, id === '0038644' ? 1 : 0)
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
    const climb = from[0] === 697.31 ? 0.43 : 0
    assert.ok(Math.abs(walker.position.y - grade - 0.88 - climb) < 0.12, id + ' ' + walker.position.toArray())
    for (let i = 0; i < 174; i++) walker.tick(-dx, -dz, 3)
    assert.ok(Math.hypot(walker.position.x - to[0], walker.position.z - to[1]) > 7.1, id)
  }
})

test('Storefront window counts follow both street elevations including the corner return', async (t) => {
  const { Batch, nobRow11 } = await scene(t)
  for (const [id, axis, wall, y, panes] of [
    ['0015666', 2, -394.4, 12, 6],
    ['0015666', 2, -394.4, 16, 6],
    ['0008949', 2, -394.4, 12, 5],
    ['0008949', 2, -394.4, 16, 5],
    ['0014840', 2, -394.4, 12, 3],
    ['0004045', 2, -394.4, 12, 6],
    ['0004798', 2, -394.4, 12, 10],
    ['0004798', 2, -394.4, 15, 4],
    ['0009741', 2, -409.25, 12, 10],
    ['0009741', 2, -409.25, 16, 10],
    ['0009741', 2, -409.25, 20, 10],
    ['0112751', 2, -410.09, 10, 1],
    ['0038644', 2, -409.25, 11, 3],
    ['0038644', 2, -409.25, 14, 3],
    ['0038644', 0, 704.67, 11, 5],
    ['0038644', 0, 704.67, 14, 5],
  ]) {
    const b = new Batch(terrain, {})
    nobRow11(b, lots.get(id), true)
    const { xyz } = b.surfaces.get('glass')
    let count = 0
    for (let i = 0; i < xyz.length; i += 12) {
      if (Math.abs(xyz[i + axis] - wall - (wall === -394.4 ? -0.062 : 0.062)) > 0.002) continue
      if (xyz[i + 1] < y && xyz[i + 7] > y) count++
    }
    assert.equal(count, panes, id + ' at ' + y)
  }
})

test('Only the near alleys have the two measured globes and the planting at the edges', async (t) => {
  const { Batch, nobRow11 } = await scene(t)
  for (const near of [true, false]) {
    const b = new Batch(terrain, {})
    for (const [id] of roofs.slice(0, 2)) nobRow11(b, lots.get(id), near)
    function centers(kind) {
      const m = b.instances.get(kind + ':matte')?.matrices ?? []
      return Array.from({ length: m.length / 16 }, (_, j) => m.slice(j * 16 + 12, j * 16 + 15))
    }
    assert.deepEqual(centers('ball'), near ? [[618.72, 8.6, -392.26], [623.24, 8.6, -392.26]] : [])
    const foliage = centers('crown')
    assert.equal(foliage.length, near ? 6 : 0)
    for (const [x, y, z] of foliage) {
      assert.ok((x < 619.1 || x > 623.5) && y > 7.2 && z > -391 && z < -389)
    }
  }
})
