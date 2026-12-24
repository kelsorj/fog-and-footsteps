import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const lots = new Map(read('-1_-2').b.map((lot) => [lot.id, lot]))
async function scene(t) {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => vite.close())
  const { Batch, contains, Elevation } = await vite.ssrLoadModule('/src/geometry.ts')
  const { upperRow, upperRowSite } = await vite.ssrLoadModule('/src/upperRow.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  return { Batch, contains, Elevation, upperRow, upperRowSite, measuredRoof, vite }
}
const roofs = [
  ['0008790', -130, -322, 72.59],
  ['0107228', -121, -323, 69.82],
  ['0047024', -113, -322, 63.98],
  ['0022996', -103, -323, 67.59],
  ['0060352', -92, -320, 67.13],
  ['0020766', -84, -318, 66.75],
  ['0024598', -73, -320, 67.1],
  ['0036111', -60, -320, 65.43],
  ['0092970', -51, -320, 64.87],
  ['0094939', -44, -314, 62.1],
  ['0055939', -36, -316, 60.01],
  ['0058961', -29, -320, 65.21],
  ['0016411', -19, -318, 60.94],
  ['0017799', -133, -346, 68.6],
  ['0043753', -131, -356, 67.67],
  ['0022560', -131, -364, 67.46],
  ['0009277', -136, -386, 65.05],
  ['0010601', -26, -346, 56.03],
  ['0003945', -26, -365, 58.46],
  ['0060357', -21, -378, 55.96],
  ['0100091', -22, -385, 54.61],
]
const terrain = { at: (x, z) => 49.98 - 0.069 * (x + 12) + 0.047 * (z + 311) }

test('Washington, Mason and Powell preserve the 21 surveyed roof profiles at both detail levels', async (t) => {
  const { Batch, upperRow, upperRowSite, measuredRoof } = await scene(t)
  const near = new Batch(terrain, {}),
    far = new Batch(terrain, {})
  assert.deepEqual([...lots.keys()].filter(upperRowSite).sort(), roofs.map((r) => r[0]).sort())
  for (const [id, x, z, h] of roofs) {
    const lot = lots.get(id)
    const parts = upperRow(near, lot, true)
    assert.equal(measuredRoof(lot, x, z), h, id)
    assert.deepEqual(upperRow(far, lot, false), parts, id)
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
    ['0107228', -118, -317, 72.24],
    ['0094939', -44, -320, 64.51],
    ['0009277', -133, -371, 68.39],
    ['0010601', -34, -346, 58.56],
    ['0010601', -12.05, -345, 51.25],
    ['0003945', -35, -356, 61.34],
    ['0003945', -38, -370, 60.25],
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
  const { Batch, upperRow, upperRowSite } = await scene(t)
  const b = new Batch(terrain, {})
  for (const [id] of roofs) {
    const lot = lots.get(id)
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
      assert.equal(upperRow(b, { ...lot, p }, true), undefined)
  }
  for (const id of ['0040536', '0022430', '0013584', 'toString']) {
    assert.equal(upperRowSite(id), false)
    assert.equal(upperRow(b, { id, p: [] }, true), undefined)
  }
  assert.equal(b.surfaces.size + b.instances.size, 0)
})

test('Seven recessed stairs, two garages and the tiled porch have open front approaches and solid back walls', async (t) => {
  const { Batch, upperRow, contains } = await scene(t)
  const b = new Batch(terrain, {})
  for (const [id, x, z, dx, dz, floor] of [
    ['0107228', -121.64, -312.06, 0, -1.28],
    ['0047024', -111.64, -311.54, 0, -0.81],
    ['0060352', -91.02, -311, 0, -2.47, 56.21],
    ['0020766', -84.27, -311, 0, -2.58, 55.91],
    ['0024598', -72.05, -311.51, 0, -3.26, 55.49],
    ['0036111', -55.86, -311.75, 0, -3.43, 54.81],
    ['0094939', -43.08, -311.71, 0, -1.03],
    ['0055939', -34.37, -311.75, 0, -2.94, 52.54],
    ['0058961', -31.25, -311.12, 0, -2.18, 51.78],
    ['0043753', -137.41, -358.3, 2.5, 0, 58.04],
  ]) {
    const colliders = [],
      access = { colliders, walker: { box: (...args) => args } }
    const parts = upperRow(b, lots.get(id), true, [], access)
    const h = (floor ?? terrain.at(x, z)) + 1.06
    const blocked = (r) => parts.some((p) => p.base < h && p.top > h && contains(p.p, x + dx * r, z + dz * r))
    assert.ok(!blocked(0.36) && blocked(1.18), id)
    assert.equal(colliders.length, floor ? 2 : 0)
    if (floor) assert.equal(colliders[0][1] + colliders[0][4] / 2, floor)
  }
})

test('Both Powell switchbacks lead to the same upper door and return past the lower entrance', async (t) => {
  const { Batch, upperRow, vite } = await scene(t)
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  const site = { at: () => 46.5 }
  const walker = new Walker(site)
  t.after(() => walker.world.free())
  const colliders = []
  const parts = upperRow(new Batch(site, {}), lots.get('0003945'), true, [], { walker, colliders })
  walker.box(-20, 46, -364, 47, 1, 55)
  for (const { p, base, top } of parts) walker.wall(p, base, top)
  const move = (x, z) => {
    for (let i = 0; i < 220; i++) {
      const dx = x - walker.position.x,
        dz = z - walker.position.z,
        d = Math.hypot(dx, dz)
      if (d < 0.08) break
      walker.tick(dx / d, dz / d, Math.min(2.6, d * 5))
    }
    for (let i = 0; i < 20; i++) walker.tick(0, 0, 0)
    assert.ok(Math.hypot(x - walker.position.x, z - walker.position.z) < 0.22, walker.position.toArray().join(','))
  }
  const center = -364.02
  for (const s of [-1, 1]) {
    const mid = center + s * 7.47,
      z = center + s * 1.04
    walker.spawn(-10, z)
    const points = [
      [-14.09, z],
      [-14.09, mid],
      [-16.92, mid],
      [-16.92, center],
    ]
    for (const p of points) move(...p)
    assert.ok(Math.abs(walker.position.y - 51.67) < 0.1)
    move(-17.85, center)
    for (const p of points.reverse()) move(...p)
    move(-10, z)
    assert.ok(Math.abs(walker.position.y - 47.39) < 0.1)
  }
  walker.spawn(-10, center)
  move(-17.85, center)
  assert.ok(walker.position.y < 47.5)
})

test('Side gates catch the walker without filling the narrow alleys with walls', async (t) => {
  const { Batch, upperRow } = await scene(t)
  const b = new Batch(terrain, {})
  for (const [id, expected] of [
    ['0022996', [1.99, 3.08]],
    ['0016411', [1.93]],
    ['0010601', [5.21, 5.34]],
  ]) {
    const colliders = []
    const parts = upperRow(b, lots.get(id), true, [], { walker: { box: (...a) => a }, colliders })
    assert.deepEqual(parts, upperRow(new Batch(terrain, {}), lots.get(id), false))
    assert.equal(colliders.length, expected.length)
    for (const [j, box] of colliders.entries()) {
      assert.ok(box[5] < 0.1 && box[4] > 2)
      assert.ok(Math.abs(box[3] - expected[j]) < 0.08)
    }
  }
})

test('Visible wall signs are allocated once at close range', async (t) => {
  const { Batch, upperRow } = await scene(t)
  const b = new Batch(terrain, {}),
    owned = [],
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
    for (const material of owned) {
      material.map.dispose()
      material.dispose()
    }
  })
  for (const [id] of roofs) upperRow(b, lots.get(id), false, owned)
  assert.equal(owned.length, 0)
  for (const [id] of roofs) upperRow(b, lots.get(id), true, owned)
  assert.deepEqual(labels, ['The Consorcia', '1200', '1230', 'JADE EMPEROR PALACE'])
  assert.equal(owned.length, labels.length)
  for (const label of labels) assert.ok(b.surfaces.has('survey-sign-' + label))
})

test('The Washington survey camera at Wetmore clears the opposite upper bay', async (t) => {
  const { Batch, contains, Elevation, upperRow } = await scene(t)
  const { grid } = read('index')
  const raw = readFileSync('public/world/relief.bin')
  const elevation = new Elevation(
    grid,
    Float32Array.from(new Int16Array(raw.buffer, raw.byteOffset, raw.length / 2), (h) => h / 100),
  )
  const { x, z, yaw } = JSON.parse(readFileSync('src/registeredViews.json'))['0008831']
  const eye = elevation.at(x, z) + 2.45
  const parts = upperRow(new Batch(elevation, {}), lots.get('0020766'), true)
  // A center-building pick only checks footprints. A projecting room can
  // obscure the whole frame while the picker still sees the intended lot.
  for (const { p, base, top } of parts) {
    if (base > eye || top < eye) continue
    for (let d = -0.15; d <= 1; d += 0.05)
      assert.ok(!contains(p, x + d * Math.cos(yaw), z + d * Math.sin(yaw)), 'camera intersects 0020766')
  }
})
