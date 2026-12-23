import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createServer } from 'vite'

const lots = JSON.parse(readFileSync('public/world/-1_-1.json')).b
const roofs = [
  ['0027104', -134, -219, 78.89],
  ['0051563', -124, -215, 83.19],
  ['0064127', -116, -219, 79.87],
  ['0065730', -108, -219, 82.16],
  ['0035231', -99, -219, 79.94],
  ['0061588', -91, -219, 80.92],
  ['0057248', -81, -219, 78.96],
  ['0058953', -66, -219, 77.21],
  ['0079538', -57, -219, 77.41],
  ['0053933', -50, -219, 76.4],
  ['0087826', -43, -219, 72.01],
  ['0055430', -36, -219, 73.61],
  ['0007876', -17, -220, 73.51],
  ['0040110', -17, -236, 68.31],
  ['0013703', -17, -248, 68.1],
  ['0041989', -133, -236, 81.02],
  ['0052477', -133, -245, 77.59],
]
const terrain = { at: (x, z) => Math.min(70.2, 58.42 - (x + 11) * 0.138) + (z + 211) * 0.11 }
async function load(t) {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { upperNext, upperNextSite } = await server.ssrLoadModule('/src/upperNext.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  return { Batch, contains, upperNext, upperNextSite, measuredRoof }
}

test('North Clay, Mason and Powell have stable near/far profiles and a shared corner mural', async (t) => {
  const { Batch, upperNext, upperNextSite, measuredRoof } = await load(t)
  const near = new Batch(terrain, {}),
    far = new Batch(terrain, {})
  const owned = []
  const oldDocument = globalThis.document
  let canvases = 0
  const noop = () => {}
  globalThis.document = {
    createElement: (tag) => {
      assert.equal(tag, 'canvas')
      canvases++
      return {
        getContext: () => ({
          fillRect: noop,
          beginPath: noop,
          moveTo: noop,
          bezierCurveTo: noop,
          quadraticCurveTo: noop,
          ellipse: noop,
          arc: noop,
          stroke: noop,
          fill: noop,
        }),
      }
    },
  }
  t.after(() => {
    if (oldDocument === undefined) delete globalThis.document
    else globalThis.document = oldDocument
    for (const m of owned) {
      m.map.dispose()
      m.dispose()
    }
  })
  for (const [id, x, z, y] of roofs) {
    const lot = lots.find((l) => l.id === id)
    assert.ok(upperNextSite(id))
    const nearParts = upperNext(near, lot, true, owned)
    assert.equal(measuredRoof(lot, x, z), y, id)
    const farParts = upperNext(far, lot, false, owned)
    assert.deepEqual(farParts, nearParts)
    assert.equal(measuredRoof(lot, x, z), y, id)
    if (id === '0051563') assert.equal(measuredRoof(lot, -124, -221), 84.98)
    if (id === '0007876') {
      assert.equal(measuredRoof(lot, -21.5, -214), 63.79)
      assert.equal(measuredRoof(lot, -21.5, -229), 76.5)
    }
  }
  assert.equal(owned.length, 1)
  assert.equal(canvases, 1)
  assert.equal(near.surfaces.get('powell-floral').xyz.length, 24)
  assert.ok(!far.surfaces.has('glass') && !far.surfaces.has('powell-floral'))
  for (const batch of [near, far]) {
    for (const s of batch.surfaces.values()) assert.ok([...s.xyz, ...s.rgb, ...s.uv].every(Number.isFinite))
    for (const { matrices } of batch.instances.values()) assert.ok(matrices.every(Number.isFinite))
    assert.ok(batch.surfaces.size + batch.instances.size <= 8)
  }
})

test('The two covered entrances admit the walker up to the closed gates', async (t) => {
  const { Batch, upperNext, contains } = await load(t)
  const batch = new Batch(terrain, {})
  for (const [id, entry, back, ceiling] of [
    ['0064127', [-117.3, -212.5], [-117.3, -213.6], 73.24],
    ['0041989', [-137.1, -236.92], [-136.2, -236.92], 69.42],
  ]) {
    const lot = lots.find((l) => l.id === id)
    const parts = upperNext(batch, lot, true)
    const solid = ([x, z], y) => parts.some(({ p, base, top }) => base < y && top > y && contains(p, x, z))
    assert.ok(!solid(entry, ceiling - 1), id)
    assert.ok(solid(entry, ceiling + 1), id)
    assert.ok(solid(back, ceiling - 1), id)
  }
})

test('Only the intended source rings can replace the generated houses', async (t) => {
  const { Batch, upperNext, upperNextSite } = await load(t)
  const batch = new Batch(terrain, {})
  for (const [id] of roofs) {
    const lot = lots.find((l) => l.id === id)
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]])
      assert.equal(upperNext(batch, { ...lot, p }, true), undefined)
  }
  for (const id of ['0012240', '0096540', 'toString']) {
    assert.equal(upperNextSite(id), false)
    assert.equal(upperNext(batch, { id, p: [] }, true), undefined)
  }
  assert.equal(batch.surfaces.size + batch.instances.size, 0)
})

test('Recessed Clay and Powell stairs have a landing, a ramp and a closed door', async (t) => {
  const { Batch, upperNext, contains } = await load(t)
  const batch = new Batch(terrain, {})
  for (const [id, entry, back, side, y] of [
    ['0065730', [-105.8, -213], [-105.8, -215.03], [-109, -213], 71.65],
    ['0058953', [-63.93, -213], [-63.93, -215.36], [-67, -213], 67.06],
    ['0007876', [-11.99, -231.16], [-13.97, -231.16], [-11.99, -225], 57.28],
    ['0040110', [-11.83, -233.98], [-13.6, -233.98], [-11.89, -237.8], 56.91],
  ]) {
    const lot = lots.find((l) => l.id === id)
    const colliders = []
    const parts = upperNext(batch, lot, true, [], { walker: { box: (...args) => args }, colliders })
    const solid = ([x, z]) => parts.some(({ p, base, top }) => base < y && top > y && contains(p, x, z))
    assert.equal(solid(entry), false, id)
    assert.ok(solid(back) && solid(side), id)
    assert.equal(colliders.length, 2)
    const [landing, ramp] = colliders
    assert.equal(landing[1] + landing[4] / 2, y)
    assert.ok(ramp[5] > 1.2 && Math.hypot(ramp[6].x, ramp[6].z) > 0.045)
  }
})
