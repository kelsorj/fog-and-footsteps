import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createServer } from 'vite'

const lots = JSON.parse(readFileSync('public/world/-1_-1.json')).b
const roofs = [
  ['0012240', -119, -193, 89.62],
  ['0019226', -101, -193, 81.87],
  ['0084732', -92, -191, 79.64],
  ['0023952', -83, -193, 78.84],
  ['0022809', -66, -191, 78.22],
  ['0031259', -57, -193, 77.74],
  ['0080073', -49, -193, 76.07],
  ['0051814', -42, -193, 73.74],
  ['0047681', -15, -193, 66.47],
  ['0019043', -14, -183, 72.08],
]
const terrain = { at: (x) => Math.min(70.4, 58.47 - (x + 11) * 0.132) }

async function load(t) {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { clayEast, clayEastSite } = await server.ssrLoadModule('/src/clayEast.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  return { Batch, contains, clayEast, clayEastSite, measuredRoof }
}

test('Clay steps downhill to Powell, preserving distinct roofs and batching both levels of detail', async (t) => {
  const { Batch, clayEast, clayEastSite, measuredRoof } = await load(t)
  const near = new Batch(terrain, {}),
    far = new Batch(terrain, {})
  const owned = []
  // Exercise the two near signs and ensure the salon shares its texture around the corner.
  const labels = []
  const previous = globalThis.document
  globalThis.document = { createElement: () => ({ getContext: () => ({ fillText: (text) => labels.push(text) }) }) }
  t.after(() => {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
    for (const material of owned) {
      material.map.dispose()
      material.dispose()
    }
  })
  for (const [id, x, z, height] of roofs) {
    const lot = lots.find((l) => l.id === id)
    assert.ok(clayEastSite(id))
    const parts = clayEast(near, lot, true, owned)
    assert.equal(measuredRoof(lot, x, z), height, id)
    assert.deepEqual(clayEast(far, lot, false), parts, id)
    assert.equal(measuredRoof(lot, x, z), height, id)
    if (id === '0047681') assert.equal(measuredRoof(lot, -30, -193), 70.03)
    if (id === '0080073') assert.equal(measuredRoof(lot, -51, -180), 78.65)
    if (id === '0012240') assert.equal(measuredRoof(lot, -116, -184), 91.32)
    if (id === '0019043') assert.equal(measuredRoof(lot, -16, -184), 74.1)
  }
  assert.deepEqual(labels, ['1083', 'BEAUTY BEGINNING'])
  assert.equal(owned.length, 2)
  assert.ok(!far.surfaces.has('glass'))
  assert.equal(Object.keys(far.materials).length, 0)
  for (const b of [near, far]) {
    for (const s of b.surfaces.values()) assert.ok([...s.xyz, ...s.uv, ...s.rgb].every(Number.isFinite))
    for (const group of b.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
    assert.ok(b.surfaces.size + b.instances.size <= 8)
  }
})

test('Unverified Wetmore lots and stale or split footprints are left intact', async (t) => {
  const { Batch, clayEast, clayEastSite } = await load(t)
  const b = new Batch(terrain, {})
  for (const id of ['0097390', '0138989', '0148987', 'toString']) {
    assert.ok(!clayEastSite(id))
    assert.equal(clayEast(b, { id, p: [] }, true), undefined)
  }
  for (const [id] of roofs) {
    const lot = lots.find((l) => l.id === id)
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
      assert.equal(clayEast(b, { ...lot, p }, true), undefined)
  }
  assert.equal(b.surfaces.size + b.instances.size, 0)
})

test('Clay stairwells reach their inset landing and stop at the rear wall, leaving garages closed', async (t) => {
  const { Batch, contains, clayEast } = await load(t)
  const b = new Batch(terrain, {})
  for (const [id, x, z, back, garage, floor] of [
    ['0012240', -119.05, -194, -190.91, -110.28, 72.72],
    ['0022809', -66.25, -195, -192.5, -63.97, 68.26],
    ['0080073', -46.79, -196, -194.59, -50.15, 64.14],
  ]) {
    const lot = lots.find((l) => l.id === id)
    const colliders = []
    const parts = clayEast(b, lot, true, [], { walker: { box: (...args) => args }, colliders })
    assert.equal(colliders.length, 2)
    const [landing, ramp] = colliders
    assert.equal(landing[1] + landing[4] / 2, floor)
    assert.ok(Math.abs(landing[0] - x) < 0.18)
    assert.ok(ramp[5] > 1.11 && Math.hypot(ramp[6].x, ramp[6].z) > 0.05)
    const solid = (x, z) => parts.some((part) => part.base < floor && part.top > floor && contains(part.p, x, z))
    assert.equal(solid(x, z), false, 'stair')
    assert.equal(solid(x, back), true, 'closed door')
    assert.equal(solid(garage, z), true, 'closed garage')
  }
})
