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
  const { oxfordNorth } = await vite.ssrLoadModule('/src/oxfordNorth.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(read('index').grid, Float32Array.from(new Int16Array(bytes.buffer), v => v / 100))
  await R.init()
  return { batch: () => new Batch(terrain, {}), walker: () => new Walker(terrain), measuredRoof, oxfordNorth }
}

// Front edge, entrance and garage stations, entrance rise, roof elevation.
// The front does not always face the street named by the parcel index.
const sites = {
  '0135525': [2, 3, 6.52, 2.75, 1.32, 84.86],
  '0133265': [2, 3, 6.48, 2.79, 1.34, 85.88],
  '0136860': [2, 3, 6.4, 2.69, 1.25, 84.43],
  '0133827': [2, 3, 6.45, 2.75, 1.37, 85.52],
  '0037648': [4, 5, 1.48, 5.2, 0.53, 83.15],
  '0123699': [0, 1, 6.52, 2.8, 1.28, 83.78],
  '0136759': [0, 1, 6.29, 2.7, 1.14, 83.07],
  '0133913': [0, 1, 6.55, 2.78, 1.31, 83.76],
  '0132988': [2, 3, 6.49, 2.76, 1.35, 83.39],
  '0078907': [3, 4, 6.87, 3.18, 0, 81.51],
  '0079173': [3, 4, 7, 3.26, 0, 81.29],
  '0079296': [2, 3, 6.9, 3.24, 0, 80.58],
  '0077705': [0, 1, 6.7, 3.14, 0, 79.98],
  '0135409': [0, 1, 6.32, 2.7, 1.04, 80.51],
  '0129294': [0, 1, 6.6, 2.84, 1.26, 81.03],
  '0112565': [0, 1, 6.47, 2.27, 1.19, 80.22],
  '0111724': [0, 3, 1.32, 4.09, 0, 79.63],
  '0076404': [0, 1, 1.29, 5.1, 0.34, 79.42],
  '0065767': [0, 3, 1.28, 5.4, 0, 77.86],
  '0071308': [2, 6, 6.25, 2.26, 0, 77.45],
  '0068754': [2, 7, 6.31, 2.3, 0, 77.32],
  '0059938': [2, 4, 6.36, 2.34, 0, 77.18],
  '0068325': [2, 6, 1.21, 5.25, 0, 77.1],
  '0054782': [6, 7, 6.39, 2.3, 0, 76.95],
  '0077130': [6, 7, 0.74, 4.59, 0, 77.42],
  '0083356': [6, 7, 0.73, 4.41, 0, 77.41],
  '0079252': [6, 7, 0.74, 4.32, 0, 77.35],
  '0081802': [6, 7, 0.73, 4.38, 0, 77.24],
  '0069817': [8, 9, 0.74, 4.47, 0, 77.1],
}

test('the 29 homes match the four street runs and guard their exact source footprints', async t => {
  const { batch, oxfordNorth, measuredRoof } = await scene(t)
  const near = batch(), far = batch()
  const active = read('-8_29').b.filter(lot => oxfordNorth(near, lot, true))
  assert.deepEqual(active.map(lot => lot.id).sort(), Object.keys(sites).sort())
  for (const lot of active) {
    const [l, r, , , , high] = sites[lot.id]
    assert.equal(oxfordNorth(far, { ...lot, p: lot.p.slice(1) }, false), undefined)
    assert.equal(oxfordNorth(far, { ...lot, p: [[0, 0], ...lot.p.slice(1)] }, false), undefined)
    assert.equal(oxfordNorth(far, { ...lot, id: '0000000' }, false), undefined)
    const parts = oxfordNorth(far, lot, false)
    assert.deepEqual(parts, oxfordNorth(batch(), lot, true), lot.id)
    assert.ok(parts.every(p => p.p.length >= 3 && p.top > p.base))
    const [x, z] = lot.p[l], [X, Z] = lot.p[r]
    const length = Math.hypot(X - x, Z - z)
    const middle = d => measuredRoof(lot, (x + X) / 2 + d * (Z - z) / length, (z + Z) / 2 + d * (x - X) / length)
    assert.equal(middle(6.8), high, lot.id)
    assert.equal(middle(-3), lot.base, lot.id)
  }
  for (const b of [near, far]) {
    assert.deepEqual([...b.surfaces.keys()].sort(), ['flat', 'glass'])
    for (const data of b.surfaces.values()) assert.ok(data.xyz.every(Number.isFinite))
    for (const data of b.instances.values()) assert.ok(data.matrices.every(Number.isFinite))
  }
  const count = b => [...b.instances.values()].reduce((n, group) => n + group.matrices.length / 16, 0)
  assert.ok(count(far) < count(near) && count(near) < 2400, 'two levels of instanced detailing')
})

test('walk to the threshold and garage of each house, including the 13 raised entries', async t => {
  const { batch, walker, oxfordNorth } = await scene(t)
  const lots = read('-8_29').b
  for (const [id, [l, r, entry, garage, rise]] of Object.entries(sites)) {
    const lot = lots.find(b => b.id === id)
    const b = batch(), w = walker()
    try {
      const access = { walker: w, colliders: [] }
      const parts = oxfordNorth(b, lot, true, access)
      assert.equal(access.colliders.length, rise ? 2 : 0, id)
      for (const part of parts) w.wall(part.p, part.base, part.top)
      const [x, z] = lot.p[l], [X, Z] = lot.p[r]
      const L = Math.hypot(X - x, Z - z)
      const dx = (Z - z) / L, dz = (x - X) / L
      for (const u of [entry, garage]) {
        const step = u === entry && ['0069817', '0077130'].includes(id) ? 1.02 : 0
        const tx = x - dz * u + dx * step, tz = z + dx * u + dz * step
        const ground = b.at(tx, tz)
        const sy = b.at(tx - 3 * dx, tz - 3 * dz)
        const support = w.box(tx, sy - 0.25, tz, 12, 0.5, 12)
        w.spawn(tx - 3.5 * dx, tz - 3.5 * dz)
        for (let n = 0; n < 140; n++) w.tick(dx, dz, 3)
        const distance = () => Math.hypot(w.position.x - tx, w.position.z - tz)
        assert.ok(Math.abs(distance() - 0.33) < 0.1, id + ' approach ' + u + ' stops at ' + distance())
        if (rise && u === entry) assert.ok(w.position.y > ground + rise + 0.58, id + ' climbs the stair')
        for (let n = 0; n < 110; n++) w.tick(-dx, -dz, 3)
        assert.ok(distance() > 3, id + ' exits back to sidewalk')
        w.world.removeCollider(support, true)
      }
    } finally {
      w.world.free()
    }
  }
})
