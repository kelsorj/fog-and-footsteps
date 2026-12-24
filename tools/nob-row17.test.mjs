import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const lots = new Map(read('2_-3').b.map((lot) => [lot.id, lot]))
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
  const { nobRow17, nobRow17Site } = await vite.ssrLoadModule('/src/nobRow17.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  return { Batch, contains, nobRow17, nobRow17Site, measuredRoof, vite }
}

const roofs = [
  ['0027986', 700, -511, 19.44],
  ['0018204', 700, -525, 17.97],
  ['0002453', 689, -541, 20.71],
  ['0009086', 700, -565, 28.65],
  ['0015693', 690, -574, 24.5],
  ['0009853', 697, -583, 20.5],
]
const terrain = { at: (x, z) => 7.1 - (z + 508) * 0.084 }
test('Surveyed roof heights and wall breaks persist at both detail levels', async (t) => {
  const { Batch, nobRow17, nobRow17Site, measuredRoof } = await scene(t)
  const near = new Batch(terrain, {}),
    far = new Batch(terrain, {})
  assert.deepEqual([...lots.keys()].filter(nobRow17Site).sort(), roofs.map((r) => r[0]).sort())
  for (const [id, x, z, h] of roofs) {
    const lot = lots.get(id)
    const parts = nobRow17(near, lot, true)
    assert.equal(measuredRoof(lot, x, z), h, id)
    assert.deepEqual(nobRow17(far, lot, false), parts, id)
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
  const { Batch, nobRow17, nobRow17Site } = await scene(t)
  const b = new Batch(terrain, {})
  for (const [id] of roofs) {
    const lot = lots.get(id)
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
      assert.equal(nobRow17(b, { ...lot, p }, true), undefined)
  }
  for (const id of ['0167132', '0011539', '0011701', '0008060', 'toString']) {
    assert.equal(nobRow17Site(id), false)
    assert.equal(nobRow17(b, { id, p: [] }, true), undefined)
  }
  assert.equal(b.surfaces.size + b.instances.size, 0)
})

test('The surveyed joints meet at street level and the parking entrances have a low roof beneath the neighboring offices', async (t) => {
  const { Batch, nobRow17, contains, measuredRoof } = await scene(t)
  for (const near of [true, false]) {
    const parts = roofs.flatMap(([id]) => nobRow17(new Batch(terrain, {}), lots.get(id), near))
    const count = (x, z, y) => parts.filter(({ p, base, top }) => y > base && y < top && contains(p, x, z)).length
    for (const seam of [-518.64, -528.93, -556.92, -568.89, -577.65])
      for (const delta of [-0.03, 0.03]) assert.equal(count(698, seam + delta, 14.42), 1)
    assert.equal(count(703, -539.96, 11.65), 0)
    assert.equal(count(703, -539.96, 15.65), 1)
    assert.equal(count(703, -556.42, 24), 0)
    assert.equal(count(703, -557.42, 24), 1)
    assert.equal(measuredRoof(lots.get('0009086'), 684, -567), 31.46)
    assert.equal(measuredRoof(lots.get('0009853'), 680, -590), 22.73)
    assert.equal(measuredRoof(lots.get('0015693'), 700, -576), 26.77)
    assert.equal(measuredRoof(lots.get('0027986'), 696, -514.21), 20.68)
  }
})
test('Walking to the observed doors and glazed bays on Sansome and Pacific leaves a clear way back', async (t) => {
  const { Batch, nobRow17, vite } = await scene(t)
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  for (const [id, from, to, grade] of [
    ['0027986', [706.35, -509.05], [704.37, -509.05], 7.19],
    ['0027986', [706.35, -511.58], [704.8, -511.58], 7.4],
    ['0027986', [706.35, -514.27], [704.8, -514.27], 7.63],
    ['0027986', [706.35, -516.77], [704.58, -516.77], 7.84],
    ['0018204', [706.35, -520.89], [704.7, -520.89], 8.18],
    ['0018204', [706.35, -523.59], [704.53, -523.59], 8.41],
    ['0018204', [706.35, -525.72], [704.7, -525.72], 8.59],
    ['0018204', [706.35, -528.07], [704.37, -528.07], 8.79],
    ['0002453', [706.35, -531.89], [703.05, -531.89], 9.11],
    ['0002453', [706.35, -535.52], [704.63, -535.52], 9.41],
    ['0002453', [706.35, -539.96], [702.37, -539.96], 9.78],
    ['0002453', [706.35, -546.35], [704.05, -546.35], 10.32],
    ['0002453', [706.35, -550.58], [704.63, -550.58], 10.68],
    ['0002453', [706.35, -553.82], [704.3, -553.82], 10.95],
    ['0009086', [706.35, -558.44], [704.23, -558.44], 11.34],
    ['0009086', [706.35, -560.88], [704.56, -560.88], 11.54],
    ['0009086', [706.35, -563.5], [704.56, -563.5], 11.76],
    ['0009086', [706.35, -566.68], [703.64, -566.68], 12.03],
    ['0015693', [706.35, -571.38], [704.55, -571.38], 12.42],
    ['0015693', [706.35, -574.35], [703.93, -574.35], 12.67],
    ['0015693', [706.35, -576.3], [703.93, -576.3], 12.84],
    ['0009853', [706.35, -579.96], [704.34, -579.96], 13.14],
    ['0009853', [706.35, -583.3], [704.56, -583.3], 13.43],
    ['0009853', [706.35, -586.54], [704.56, -586.54], 13.7],
    ['0009853', [706.35, -589.78], [704.56, -589.78], 13.97],
    ['0027986', [686.7, -506.3], [686.7, -507.61], 7.94],
    ['0027986', [692.58, -506.3], [692.58, -507.61], 7.69],
    ['0027986', [698.46, -506.3], [698.46, -507.61], 7.43],
    ['0027986', [702.77, -506.3], [702.77, -508.06], 7.25],
  ]) {
    const site = { at: () => grade }
    const walker = new Walker(site)
    t.after(() => walker.world.free())

    const parts = nobRow17(new Batch(site, {}), lots.get(id), true)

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
    assert.ok(Math.abs(walker.position.y - grade - 0.88) < 0.12, id + ' ' + walker.position.toArray())
    for (let i = 0; i < 174; i++) walker.tick(-dx, -dz, 3)
    assert.ok(Math.hypot(walker.position.x - to[0], walker.position.z - to[1]) > 7.1, id)
  }
})

test('The upper openings change at each of the six measured facades', async (t) => {
  const { Batch, nobRow17 } = await scene(t)
  for (const [id, axis, wall, y, panes] of [
    ['0027986', 0, 704.47, 13.22, 4],
    ['0027986', 0, 704.47, 17.47, 4],
    ['0018204', 0, 704.37, 15.18, 3],
    ['0002453', 0, 704.3, 17.12, 4],
    ['0009086', 0, 704.23, 22.37, 3],
    ['0015693', 0, 704.22, 21.8, 2],
    ['0009853', 0, 704.23, 18.15, 4],
  ]) {
    const b = new Batch(terrain, {})
    nobRow17(b, lots.get(id), true)
    const { xyz } = b.surfaces.get('glass')
    let count = 0
    for (let i = 0; i < xyz.length; i += 12) {
      if (Math.abs(xyz[i + axis] - wall - 0.062) > 0.002) continue
      if (xyz[i + 1] < y && xyz[i + 7] > y) count++
    }
    assert.equal(count, panes, id + ' at ' + y)
  }
})
