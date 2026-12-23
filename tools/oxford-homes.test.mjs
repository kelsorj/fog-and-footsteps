import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const read = name => JSON.parse(readFileSync('public/world/' + name + '.json'))
async function scene(t) {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => vite.close())
  const { Batch, Elevation } = await vite.ssrLoadModule('/src/geometry.ts')
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  const { clearStreetLot } = await vite.ssrLoadModule('/src/roadsideSites.ts')
  const { oxfordPlan, oxfordHome } = await vite.ssrLoadModule('/src/oxfordHomes.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(read('index').grid, Float32Array.from(new Int16Array(bytes.buffer), v => v / 100))
  await R.init()
  const walker = new Walker(terrain)
  t.after(() => walker.world.free())
  return { batch: () => new Batch(terrain, {}), walker, measuredRoof, clearStreetLot, oxfordPlan, oxfordHome }
}

test('only the Yosemite Marsh restroom returns among removed towers and its roof stays below the canopy', async t => {
  const { batch, walker, measuredRoof, clearStreetLot, oxfordPlan, oxfordHome } = await scene(t)
  for (const [key, id] of [['-31_12', '0167994'], ['-22_32', '0168938'], ['-2_11', '0169087'], ['-9_29', '0162981']]) {
    const lot = read(key).b.find(row => row.id === id)
    assert.ok(clearStreetLot(lot))
    assert.deepEqual(oxfordPlan({ ...lot, p: lot.p.slice(1) }), [])
    assert.deepEqual(oxfordPlan({ ...lot, p: [[0, 0], ...lot.p.slice(1)] }), [])
    const replacements = oxfordPlan(lot)
    if (id !== '0162981') {
      assert.deepEqual(replacements, [])
      continue
    }
    assert.equal(replacements.length, 1)
    const [building] = replacements
    assert.equal(building.id, id)
    assert.equal(building.top, 82.12)
    assert.ok(building.top - building.base < 3)
    assert.equal(oxfordHome(batch(), lot, true), undefined)
    const parts = oxfordHome(batch(), building, true)
    assert.deepEqual(parts, oxfordHome(batch(), building, false))
    assert.equal(measuredRoof(building, -2020, 7441), 82.12)
    assert.equal(measuredRoof(building, -2025, 7441), building.base)
    for (const part of parts) walker.wall(part.p, part.base, part.top)
    walker.box(-2024, 79.1, 7441, 14, 0.5, 12)
    walker.spawn(-2025, 7439)
    const dx = 2.09 / Math.hypot(2.09, 0.91), dz = 0.91 / Math.hypot(2.09, 0.91)
    for (let i = 0; i < 102; i++) walker.tick(dx, dz, 3)
    assert.ok(walker.position.x < -2022 && walker.position.x > -2023)
  }
})

test('Oxford keeps the eleven measured shells at both distances and the sidewalk open to each front', async t => {
  const { batch, oxfordHome, walker, measuredRoof } = await scene(t)
  const ids = ['0037774','0066066','0066165','0069260','0062577','0066386','0081460','0080671','0079900','0081121','0071166']
  const near = batch(), far = batch()
  // Flat support isolates wall clearance from the full terrain mesh.
  walker.box(-1975, 74.75, 7440, 50, 0.5, 112)
  const houses = read('-8_29').b.filter(lot => oxfordHome(near, lot, true))
  assert.deepEqual(houses.map(b => b.id).sort(), ids.slice().sort())
  for (const house of houses) {
    assert.equal(oxfordHome(far, { ...house, p: house.p.slice(1) }, false), undefined)
    const parts = oxfordHome(far, house, false)
    assert.deepEqual(parts, oxfordHome(batch(), house, true))
    for (const part of parts) {
      assert.ok(part.base < part.top && part.p.length >= 3)
      walker.wall(part.p, part.base, part.top)
    }
    if (house.id === '0079900') {
      assert.equal(measuredRoof(house, -1959, 7460), 84.4)
      assert.ok(measuredRoof(house, -1968, 7461) < 82)
    }
  }
  for (const model of [near, far]) {
    assert.deepEqual([...model.surfaces.keys()].sort(), ['flat', 'glass'])
    for (const data of model.surfaces.values()) assert.ok(data.xyz.every(Number.isFinite))
    for (const data of model.instances.values()) assert.ok(data.matrices.every(Number.isFinite))
  }
  const count = b => [...b.instances.values()].reduce((n, group) => n + group.matrices.length / 16, 0)
  assert.ok(count(far) < count(near) && count(near) < 1200)
  for (const [i, id] of ids.entries()) {
    const p = houses.find(lot => lot.id === id).p
    const [x, z] = p[i === 0 ? 5 : i === 10 ? 0 : 2]
    const [a, b] = p[i === 10 ? 1 : i >= 6 || i === 1 ? 3 : p.length - 1]
    const length = Math.hypot(a - x, b - z)
    const dx = (b - z) / length, dz = (x - a) / length
    for (const u of [length * 0.17, length * 0.83]) {
      const tx = x - dz * u, tz = z + dx * u
      walker.spawn(tx - dx * 2.2, tz - dz * 2.2)
      for (let n = 0; n < 93; n++) walker.tick(dx, dz, 3)
      const distance = () => Math.hypot(walker.position.x - tx, walker.position.z - tz)
      assert.ok(Math.abs(distance() - 0.33) < 0.05, id + ' reaches the face')
      for (let n = 0; n < 75; n++) walker.tick(-dx, -dz, 3)
      assert.ok(distance() > 3, id + ' returns to the sidewalk')
    }
  }
})
