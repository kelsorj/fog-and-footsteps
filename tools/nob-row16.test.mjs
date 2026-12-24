import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const lots = new Map(read('3_-2').b.map((lot) => [lot.id, lot]))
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
  const { nobRow16 } = await vite.ssrLoadModule('/src/nobRow16.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  return { Batch, contains, nobRow16, measuredRoof, vite }
}

const roofs = [
  ['0011570', 888.6, -385, 17.42],
  ['0148258', 909.6, -387, 17.38],
  ['0148465', 901, -364.3, 17.43],
  ['0148863', 901, -358.1, 17.42],
]
const terrain = { at: () => 3.5 }
test('Surveyed roof heights and wall breaks persist at both detail levels', async (t) => {
  const { Batch, nobRow16, measuredRoof } = await scene(t)
  const near = new Batch(terrain, {}),
    far = new Batch(terrain, {})
  for (const [id, x, z, h] of roofs) {
    const lot = lots.get(id)
    const parts = nobRow16(near, lot, true)
    assert.equal(measuredRoof(lot, x, z), h, id)
    assert.deepEqual(nobRow16(far, lot, false), parts, id)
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
  const { Batch, nobRow16 } = await scene(t)
  const b = new Batch(terrain, {})
  for (const [id] of roofs) {
    const lot = lots.get(id)
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
      assert.equal(nobRow16(b, { ...lot, p }, true), undefined)
  }
  for (const id of ['0156698', '0003629', '0001113', '0148556', '0164629', 'toString']) {
    assert.equal(nobRow16(b, lots.get(id) ?? { id, p: [] }, true), undefined)
  }
  assert.equal(b.surfaces.size + b.instances.size, 0)
})

test('All thirteen arches are open at grade with solid jambs, continuous cover and unobstructed corners', async (t) => {
  const { Batch, nobRow16, contains, measuredRoof } = await scene(t)
  for (const near of [true, false]) {
    const b = new Batch(terrain, {})
    const parts = roofs.flatMap(([id]) => nobRow16(b, lots.get(id), near))
    const filled = (x, z, y) => parts.some((p) => p.base < y && p.top > y && contains(p.p, x, z))
    for (let i = 0; i < 7; i++) {
      const x = 914.99 - i * 6.095
      assert.ok(filled(x, -392.2, 4.8))
      for (const dx of [-2, 0, 2]) {
        assert.ok(!filled(x - 3.05 + dx, -392.2, 4.8))
        assert.ok(filled(x - 3.05 + dx, -392.2, 9.2))
      }
    }
    for (let i = 0; i < 6; i++) {
      const z = -392.29 + i * 6.09
      assert.ok(filled(915, z, 4.8))
      for (const dz of [-2, 0, 2]) {
        assert.ok(!filled(915, z + 3.045 + dz, 4.8))
        assert.ok(filled(915, z + 3.045 + dz, 9.2))
      }
    }
    for (let x = 869; x < 914; x += 0.2) assert.ok(!filled(x, -389.24, 4.8))
    for (let z = -392.8; z < -355.5; z += 0.2) assert.ok(!filled(911.94, z, 4.8))
    assert.equal(measuredRoof(lots.get('0148465'), 911, -373), 9.91)
    assert.equal(measuredRoof(lots.get('0011570'), 899, -391.2), 9.91)
  }
})

test('The walker reaches both shop pairs and all piers, clears both covered corridors and can reverse', async (t) => {
  const { Batch, nobRow16, vite } = await scene(t)
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  const walker = new Walker(terrain)
  t.after(() => walker.world.free())
  walker.box(892, 3, -375, 130, 1, 130)
  const b = new Batch(terrain, {})
  for (const [id] of roofs) for (const part of nobRow16(b, lots.get(id), true)) walker.wall(part.p, part.base, part.top)
  for (const [from, to] of [
    [
      [905.85, -394.68],
      [905.85, -386.45],
    ],
    [
      [899.76, -394.68],
      [899.76, -386.45],
    ],
    [
      [893.44, -394.68],
      [893.44, -386.45],
    ],
    [
      [887.34, -394.68],
      [887.34, -386.45],
    ],
    [
      [881.25, -394.68],
      [881.25, -386.45],
    ],
    [
      [875.38, -394.68],
      [875.38, -386.45],
    ],
    [
      [917.2, -383.15],
      [909.34, -383.15],
    ],
    [
      [917.2, -377.06],
      [909.34, -377.06],
    ],
    [
      [917.2, -370.97],
      [909.34, -370.97],
    ],
    [
      [917.2, -364.88],
      [909.34, -364.88],
    ],
    [
      [917.2, -358.79],
      [909.34, -358.79],
    ],
    [
      [914.99, -394.21],
      [914.99, -392.91],
    ],
    [
      [908.895, -394.21],
      [908.895, -392.91],
    ],
    [
      [902.8, -394.21],
      [902.8, -392.91],
    ],
    [
      [896.705, -394.21],
      [896.705, -392.91],
    ],
    [
      [890.61, -394.21],
      [890.61, -392.91],
    ],
    [
      [884.515, -394.21],
      [884.515, -392.91],
    ],
    [
      [878.42, -394.21],
      [878.42, -392.91],
    ],
    [
      [872.325, -394.21],
      [872.325, -392.91],
    ],
    [
      [917.22, -386.2],
      [915.69, -386.2],
    ],
    [
      [917.22, -380.11],
      [915.69, -380.11],
    ],
    [
      [917.22, -374.02],
      [915.69, -374.02],
    ],
    [
      [917.22, -367.93],
      [915.69, -367.93],
    ],
    [
      [917.22, -361.84],
      [915.69, -361.84],
    ],
    [
      [917.22, -355.75],
      [915.69, -355.75],
    ],
  ]) {
    walker.spawn(...from)
    const dx = Math.sign(to[0] - from[0]),
      dz = Math.sign(to[1] - from[1])
    for (let i = 0; i < 235; i++) walker.tick(dx, dz, 3)
    const distance = () => Math.hypot(walker.position.x - to[0], walker.position.z - to[1])
    assert.ok(distance() < 0.09, from + ' ' + walker.position.toArray())
    assert.ok(Math.abs(walker.position.y - 4.38) < 0.12)
    for (let i = 0; i < 196; i++) walker.tick(-dx, -dz, 3)
    assert.ok(distance() > 8.23)
  }
  for (const [x, z, dx, dz, min] of [
    [911.94, -396.74, 0, 1, 41.13],
    [869.77, -389.24, 1, 0, 47.43],
  ]) {
    walker.spawn(x, z)
    const progress = () => (walker.position.x - x) * dx + (walker.position.z - z) * dz
    for (let i = 0; i < 1200 && progress() <= min; i++) walker.tick(dx, dz, 3)
    assert.ok(progress() > min)
    for (let i = 0; i < 1200 && progress() > 0; i++) walker.tick(-dx, -dz, 3)
    assert.ok(Math.hypot(walker.position.x - x, walker.position.z - z) < 0.58)
  }
})
