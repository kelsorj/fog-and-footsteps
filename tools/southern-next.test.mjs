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
  const { southernNext } = await vite.ssrLoadModule('/src/southernNext.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(read('index').grid, Float32Array.from(new Int16Array(bytes.buffer), v => v / 100))
  await R.init()
  return { batch: () => new Batch(terrain, {}), walker: () => new Walker(terrain), measuredRoof, southernNext }
}

// Surveyed frontage index, roof, gate, then one or two garage stations.
const sites = {
  '0096356': [0, 69.19, 1.49, 5.59],
  '0096945': [0, 69.78, 1.61, 5.52],
  '0097836': [0, 70.54, 1.71, 5.6],
  '0101327': [0, 71.18, 1.65, 5.5],
  '0104668': [2, 71.96, 1.66, 5.66],
  '0147716': [2, 62.86, 0.98, 3.17, 6.54],
  '0143375': [0, 62.91, 1.04, 3.55, 7.31],
  '0146451': [2, 63.0, 1.12, 3.32, 6.84],
  '0135451': [0, 63.12, 0.94, 3.2, 6.6],
  '0143678': [0, 63.23, 1.08, 3.61, 7.45],
}

test('two rows share measured roof profiles but differ in window and garage layout', async t => {
  const { batch, southernNext, measuredRoof } = await scene(t)
  const near = batch(), far = batch()
  const active = read('-4_22').b.filter(lot => southernNext(near, lot, true))
  assert.deepEqual(active.map(lot => lot.id).sort(), Object.keys(sites).sort())
  for (const lot of active) {
    const [l, high] = sites[lot.id]
    const parts = southernNext(far, lot, false)
    assert.deepEqual(parts, southernNext(batch(), lot, true), lot.id)
    assert.equal(parts.length, 2)
    assert.equal(southernNext(far, { ...lot, p: lot.p.slice(1) }, false), undefined)
    assert.equal(southernNext(far, { ...lot, p: [[0, 0], ...lot.p.slice(1)] }, false), undefined)
    assert.equal(southernNext(far, { ...lot, id: '0000000' }, false), undefined)
    const [x, z] = lot.p[l], [X, Z] = lot.p[l + 1]
    const L = Math.hypot(X - x, Z - z)
    const middle = d => measuredRoof(lot, (x + X) / 2 + d * (Z - z) / L, (z + Z) / 2 + d * (x - X) / L)
    assert.equal(middle(5), high, lot.id)
    assert.equal(middle(-0.4), high, lot.id)
    assert.equal(middle(-0.8), lot.base, lot.id)
    assert.ok(high - lot.top > 1.4)
  }
  for (const b of [near, far]) {
    assert.deepEqual([...b.surfaces.keys()].sort(), ['flat', 'glass'])
    for (const data of b.surfaces.values()) assert.ok(data.xyz.every(Number.isFinite))
  }
  const count = b => [...b.instances.values()].reduce((n, s) => n + s.matrices.length / 16, 0)
  assert.ok(count(near) < 520)
  assert.ok(count(far) < count(near))
})

test('all ten entrances and fifteen garages remain reachable beneath their own overhangs', async t => {
  const { batch, walker, southernNext } = await scene(t)
  const lots = read('-4_22').b
  for (const [id, [l, , ...stations]] of Object.entries(sites)) {
    const lot = lots.find(b => b.id === id)
    const b = batch(), w = walker()
    try {
      const parts = southernNext(b, lot, true)
      for (const part of parts) w.wall(part.p, part.base, part.top)
      const [x, z] = lot.p[l], [X, Z] = lot.p[l + 1]
      const L = Math.hypot(X - x, Z - z)
      const dx = (Z - z) / L, dz = (x - X) / L
      for (const u of stations) {
        const tx = x - dz * u, tz = z + dx * u
        const support = w.box(tx, b.at(tx, tz) - 0.25, tz, 12, 0.5, 12)
        w.spawn(tx - 3.5 * dx, tz - 3.5 * dz)
        for (let n = 0; n < 140; n++) w.tick(dx, dz, 3)
        const distance = () => Math.hypot(w.position.x - tx, w.position.z - tz)
        assert.ok(Math.abs(distance() - 0.33) < 0.1, id + ' approach ' + u + ' stops at ' + distance())
        for (let n = 0; n < 110; n++) w.tick(-dx, -dz, 3)
        assert.ok(distance() > 3, id + ' exits back to sidewalk')
        w.world.removeCollider(support, true)
      }
    } finally {
      w.world.free()
    }
  }
})
