import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { after, before, test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const lot = JSON.parse(readFileSync('public/world/0_-1.json')).b.find((b) => b.id === '0009216')
const terrain = { at: (_x, z) => 58.26 + (z + 196.4) * 0.095 }
let vite, geometry, powellCorner, measuredRoof

before(async () => {
  vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  geometry = await vite.ssrLoadModule('/src/geometry.ts')
  powellCorner = (await vite.ssrLoadModule('/src/powellCorner.ts')).powellCorner
  measuredRoof = (await vite.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => vite.close())

test('Powell from Sacramento to Clay has the same centerline in both tiles and car route 10686000', () => {
  const centerline = [
    [-0.33, -104.34],
    [-0.83, -195.07],
    [-0.6, -203.38],
  ]
  for (const tile of ['-1_-1', '0_-1']) {
    const { r } = JSON.parse(readFileSync(`public/world/${tile}.json`))
    const roads = r.filter(([street, , points]) => street === 'Powell' && points[0][1] === centerline[0][1])
    assert.equal(roads.length, 1, tile)
    assert.deepEqual(roads[0][2], centerline, tile)
  }
  const cars = JSON.parse(readFileSync('public/world/car-roads.json')).filter(([id]) => id === 10686000)
  assert.equal(cars.length, 1)
  assert.deepEqual(cars[0][3], centerline)
})

test('The Clay and Powell cornice projects beyond both shop walls at both detail levels', () => {
  const original = structuredClone(lot)
  const near = new geometry.Batch(terrain, {}),
    far = new geometry.Batch(terrain, {})
  const parts = powellCorner(near, lot, true)
  assert.deepEqual(powellCorner(far, lot, false), parts)
  assert.deepEqual(lot, original)
  assert.equal(measuredRoof(lot, 15, -188), 70.11)
  // At ground level the former corner is now open, with the cornice just above.
  for (const [x, z] of [
    [8.77, -197.45],
    [8.74, -190],
    [19, -197.5],
  ]) {
    assert.equal(measuredRoof(lot, x, z), 71.31)
    assert.ok(!parts.some((p) => p.base < 62 && geometry.contains(p.p, x, z)))
  }
  assert.equal(measuredRoof(lot, 8.77, -198), lot.base)
  for (const { p, base, top } of parts) {
    assert.ok(base < top)
    let twiceArea = 0
    for (const [i, [x, z]] of p.entries()) {
      const [x2, z2] = p[(i + 1) % p.length]
      assert.ok(Math.hypot(x2 - x, z2 - z) > 0.001)
      twiceArea += x * z2 - z * x2
    }
    assert.ok(twiceArea < -0.01)
  }
  for (const b of [near, far]) {
    for (const surface of b.surfaces.values())
      assert.ok([surface.xyz, surface.uv, surface.rgb].every((v) => v.every(Number.isFinite)))
    for (const { matrices } of b.instances.values()) assert.ok(matrices.every(Number.isFinite))
  }
  assert.ok(near.surfaces.has('glass') && !far.surfaces.has('glass'))
})

test('A changed source outline or adjacent parcel falls through without drawing', () => {
  const batch = new geometry.Batch(terrain, {})
  for (const change of [
    { id: '0047681' },
    { p: lot.p.slice(1) },
    { p: [[27, -198.3], ...lot.p.slice(1)] },
    { p: [lot.p[0], [9.55, -196.4], ...lot.p.slice(2)] },
  ])
    assert.equal(powellCorner(batch, { ...lot, ...change }, true), undefined)
  assert.equal(batch.surfaces.size + batch.instances.size, 0)
})

test('The ground wall leaves room at the curved curb and stops behind all four Powell recesses', () => {
  const parts = powellCorner(new geometry.Batch(terrain, {}), lot, true)
  const ground = parts.find((p) => p.base < 57 && p.top > 62)
  assert.ok(ground)
  // Two consecutive city survey points straddle the nearest point on the turn.
  const a = [8.65682, -197.85592],
    b = [8.1985, -197.41255]
  const [x, z] = ground.p[1]
  const distance =
    Math.abs((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) / Math.hypot(b[0] - a[0], b[1] - a[1])
  assert.ok(distance > 1.6 && distance < 1.75)
  assert.ok(ground.p.every(([u, v]) => u >= x && v >= z))
  for (const [at, depth] of [
    [-193.14, 0.97],
    [-187.78, 1.08],
    [-182.27, 1.31],
    [-178.94, 0.61],
  ]) {
    assert.ok(!geometry.contains(ground.p, 9.55 + depth - 0.1, at))
    assert.ok(geometry.contains(ground.p, 9.55 + depth + 0.1, at))
  }
  assert.ok(geometry.contains(ground.p, 9.65, -196.3))
  assert.ok(geometry.contains(ground.p, 12.2, -196.3))
})

test('The walker rounds the corner in both directions and reaches each recessed threshold', async (t) => {
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  const floor = { at: () => 58.4 }
  const walker = new Walker(floor)
  t.after(() => walker.world.free())
  walker.box(16, 57.9, -189, 40, 1, 44)
  const parts = powellCorner(new geometry.Batch(floor, {}), lot, true)
  for (const { p, base, top } of parts) walker.wall(p, base, top)
  const move = (x, z) => {
    for (let i = 0; i < 540; i++) {
      const dx = x - walker.position.x,
        dz = z - walker.position.z,
        d = Math.hypot(dx, dz)
      if (d < 0.06) break
      walker.tick(dx / d, dz / d, Math.min(2.9, d * 5.2))
    }
    for (let j = 0; j < 20; j++) walker.tick(0, 0, 0)
    assert.ok(Math.hypot(x - walker.position.x, z - walker.position.z) < 0.15, walker.position.toArray().join(','))
  }
  const turns = [
    [8.38, -177.65],
    [8.38, -193.9],
    [8.77, -196.51],
    [9.44, -197.17],
    [11.61, -197.55],
    [27.54, -197.55],
  ]
  walker.spawn(...turns[0])
  for (const p of turns.slice(1)) move(...p)
  for (const p of turns.reverse().slice(1)) move(...p)
  for (const [z, x] of [
    [-193.14, 10.19],
    [-187.78, 10.3],
    [-182.27, 10.53],
    [-178.94, 9.83],
  ]) {
    walker.spawn(8.35, z)
    move(x, z)
    move(8.35, z)
  }
})

test('Only the near view creates the two storefront signs and hands both materials to the tile', (t) => {
  const owned = [],
    labels = []
  const original = globalThis.document
  globalThis.document = {
    createElement: (tag) => {
      assert.equal(tag, 'canvas')
      return { getContext: () => ({ fillText: (label) => labels.push(label) }) }
    },
  }
  t.after(() => {
    if (original === undefined) delete globalThis.document
    else globalThis.document = original
    for (const m of owned) {
      m.map.dispose()
      m.dispose()
    }
  })
  const b = new geometry.Batch(terrain, {})
  powellCorner(b, lot, false, owned)
  assert.equal(owned.length, 0)
  powellCorner(b, lot, true, owned)
  assert.deepEqual(labels, ['Hair Studio', 'Salon'])
  assert.equal(owned.length, labels.length)
  for (const [i, label] of labels.entries()) {
    const key = 'survey-sign-' + label
    assert.ok(b.surfaces.has(key))
    assert.equal(owned[i], b.materials[key])
  }
})
