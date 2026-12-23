import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createServer } from 'vite'

const lots = new Map(
  ['-1_-1', '-1_-2'].flatMap((tile) =>
    JSON.parse(readFileSync('public/world/' + tile + '.json')).b.map((lot) => [lot.id, lot]),
  ),
)
const roofs = [
  ['0071057', -15, -262, 65.89],
  ['0100147', -15, -269, 62.46],
  ['0092471', -15, -276, 60.72],
  ['0107380', -15, -281, 61.14],
  ['0017882', -15, -291, 61.35],
  ['0048431', -134, -258, 75.77],
  ['0021637', -133, -266, 74.97],
  ['0013584', -132, -293, 71.34],
  ['0019613', -118, -292, 70.59],
  ['0017763', -108, -292, 69.62],
  ['0030140', -100, -292, 66.67],
  ['0008831', -84, -292, 67.74],
  ['0046157', -66, -292, 66.38],
  ['0048529', -58, -292, 65.6],
  ['0122539', -50, -292, 61.9],
  ['0116390', -44, -292, 62.23],
  ['0125998', -38, -292, 61.49],
  ['0096540', -100, -245, 71.55],
]
const terrain = { at: (x, z) => 49.78 - 0.069 * (x + 10) + 0.11 * (z + 296) }
async function load(t) {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { upperMore, upperMoreSite } = await server.ssrLoadModule('/src/upperMore.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  return { Batch, contains, upperMore, upperMoreSite, measuredRoof }
}

test('Washington, Powell and Mason roof profiles remain stable through level changes', async (t) => {
  const { Batch, upperMore, upperMoreSite, measuredRoof } = await load(t)
  const near = new Batch(terrain, {}),
    far = new Batch(terrain, {})
  for (const [id, x, z, y] of roofs) {
    assert.ok(upperMoreSite(id))
    const lot = lots.get(id)
    const parts = upperMore(near, lot, true)
    assert.equal(measuredRoof(lot, x, z), y, id)
    assert.deepEqual(upperMore(far, lot, false), parts, id)
    assert.equal(measuredRoof(lot, x, z), y, id)
  }
  const corner = lots.get('0013584')
  assert.equal(measuredRoof(corner, -127.93, -285.53), 74.12)
  assert.equal(measuredRoof(corner, -131.56, -278.53), 75.21)
  assert.equal(measuredRoof(corner, -134.86, -282.91), 71.34)
  assert.equal(measuredRoof(lots.get('0096540'), -104.01, -251.24), 71.85)
  assert.ok(near.surfaces.has('glass') && !far.surfaces.has('glass'))
  for (const batch of [near, far]) {
    for (const s of batch.surfaces.values()) assert.ok([s.xyz, s.uv, s.rgb].every((a) => a.every(Number.isFinite)))
    for (const { matrices } of batch.instances.values()) assert.ok(matrices.every(Number.isFinite))
    assert.ok(batch.surfaces.size + batch.instances.size <= 8)
  }
})
test('Only original survey rings can dispatch, and neighboring Clay lots pass through', async (t) => {
  const { Batch, upperMore, upperMoreSite } = await load(t)
  const b = new Batch(terrain, {})
  for (const [id] of roofs) {
    const lot = lots.get(id)
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
      assert.equal(upperMore(b, { ...lot, p }, true), undefined)
  }
  for (const id of ['0007876', '0055430', '0041989', '0027104', 'toString']) {
    assert.equal(upperMoreSite(id), false)
    assert.equal(upperMore(b, { id, p: [] }, true), undefined)
  }
  assert.equal(b.surfaces.size + b.instances.size, 0)
})
test('Six Washington stairs lead through open recesses to closed landings', async (t) => {
  const { Batch, upperMore, contains } = await load(t)
  const b = new Batch(terrain, {})
  for (const [id, x, inside, beyond, floor] of [
    ['0013584', -127.11, -295, -292, 59.42],
    ['0019613', -124.11, -295.3, -293, 58.56],
    ['0017763', -111.01, -295.1, -293, 57.44],
    ['0030140', -97.31, -295, -292.41, 56.71],
    ['0122539', -52.25, -295, -291.13, 54.89],
    ['0116390', -42.33, -295, -291.16, 54.44],
  ]) {
    const colliders = []
    const parts = upperMore(b, lots.get(id), true, [], { walker: { box: (...a) => a }, colliders })
    const solid = (x, z) => parts.some(({ p, base, top }) => base < floor && top > floor && contains(p, x, z))
    assert.ok(!solid(x, inside) && solid(x, beyond), id)
    assert.ok(solid(x - 1.29, inside) || solid(x + 1.29, inside), id)
    const [landing, ramp] = colliders
    assert.equal(colliders.length, 2)
    assert.equal(landing[1] + landing[4] / 2, floor)
    assert.ok(ramp[5] > 1.2 && Math.hypot(ramp[6].x, ramp[6].z) > 0.015, id)
  }
})
test('Powell shop lettering is allocated only for visible near walls', async (t) => {
  const { Batch, upperMore } = await load(t)
  const near = new Batch(terrain, {}),
    far = new Batch(terrain, {})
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
    for (const material of owned) {
      material.map.dispose()
      material.dispose()
    }
  })
  for (const [id] of roofs) {
    const lot = lots.get(id)
    upperMore(far, lot, false, owned)
    upperMore(near, lot, true, owned)
  }
  assert.deepEqual(labels, ['社道佛善至', 'Harmony MASSAGE', 'RURAL Ramen Bar', 'CABLE CAR CORNER'])
  assert.equal(owned.length, labels.length)
  for (const label of labels) {
    const key = 'survey-sign-' + label
    assert.ok(near.surfaces.has(key) && !far.surfaces.has(key))
  }
})
