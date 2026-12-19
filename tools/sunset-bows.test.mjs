import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'
import { canopyLimits, streetTrees } from '../src/planting.ts'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const planting = read('planting')
const key = '-27_11'
const block = read(key)
const trees = streetTrees(planting, key, block.t)

test('Each dated planting belongs to one retained or relocated street tree', () => {
  let count = 0
  for (const [tile, records] of Object.entries(planting.young)) {
    const xy = new Set(streetTrees(planting, tile, read(tile).t).map(String))
    const sizes = canopyLimits(records)
    assert.equal(sizes.size, records.length)
    for (const [point, limit] of sizes) {
      assert.ok(xy.has(point), tile + ' ' + point)
      assert.ok(limit >= 0.42 && limit < 0.72)
      count++
    }
  }
  assert.ok(count > 4000)
  assert.equal(canopyLimits(), undefined)
  assert.equal(
    canopyLimits([
      [1, 3, 60],
      [0, 0, -1],
      [5, 11, 2.4],
    ]).size,
    0,
  )
})

async function load(t) {
  const srv = await createServer({
    configFile: false,
    // The street shader initializes a canvas in a browser. Only groves use
    // its shadow, and this test exercises the separate urban tree builder.
    plugins: [
      {
        name: 'no-grove-shadow',
        enforce: 'pre',
        load(id) {
          if (id.endsWith('/src/streets.ts')) return 'export function shadow(){}'
        },
      },
    ],
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => srv.close())
  return (name) => srv.ssrLoadModule('/src/' + name + '.ts')
}
test('Young canopies do not change the appearance of the mature trees that follow them', async (t) => {
  const { urbanTrees } = await (await load(t))('trees')
  const run = (limits) => {
    const trunks = [],
      branches = []
    urbanTrees(
      {
        materials: { leaves: true },
        at: () => 93,
        solid: (...args) => trunks.push(args),
        rod: () => {},
        quad: (...args) => branches.push(args),
      },
      [
        [-6668.1, 2927.2],
        [-6665, 2893.1],
      ],
      1,
      limits,
    )
    return { trunks, branches }
  }
  const sizes = canopyLimits(planting.young[key])
  for (const pt of ['-6667.6,2917.1', '-6668.7,2931.9', '-6668.1,2927.2']) assert.equal(sizes.get(pt), 0.42)
  const before = run(),
    after = run(sizes)
  assert.ok(after.trunks[0][5] < before.trunks[0][5])
  assert.deepEqual(after.trunks[1], before.trunks[1])
  assert.deepEqual(after.branches.slice(15), before.branches.slice(15))
})

test('The six bows clear the garage bays and the hall has three distinct roof levels', async (t) => {
  const loadModule = await load(t)
  const { Batch, Elevation, contains, Wall } = await loadModule('geometry')
  const { point } = await loadModule('houseDetails')
  const { measuredRoof } = await loadModule('surveyLevels')
  const { sunsetBows, bowDrives, hasBowSteps } = await loadModule('sunsetBows')
  const relief = new Uint8Array(readFileSync('public/world/relief.bin'))
  const b = new Batch(
    new Elevation(
      read('index').grid,
      Float32Array.from(new Int16Array(relief.buffer), (x) => x / 100),
    ),
    {},
  )
  const houses = new Map([
    ['0071313', 7],
    ['0053693', 11],
    ['0049463', 0],
    ['0051637', 0],
    ['0049569', 0],
    ['0051776', 0],
  ])
  let count = 0
  for (const lot of block.b) {
    const access = { walker: { box: (...a) => a }, colliders: [] }
    const parts = sunsetBows(b, lot, true, access)
    assert.equal(hasBowSteps(lot.id), houses.has(lot.id))
    assert.equal(access.colliders.length, houses.has(lot.id) ? 2 : 0)
    if (!parts) continue
    count++
    assert.deepEqual(sunsetBows(b, lot, false), parts)
    const stale = { ...lot, p: lot.p.slice(1) }
    assert.equal(sunsetBows(b, stale, true), undefined)
    bowDrives([stale], () => assert.fail('stale cut'))
    if (houses.has(lot.id)) {
      const [x, z] = lot.p[houses.get(lot.id)]
      const w = new Wall(b, x, z, x - 0.77, z + 7.46)
      const roof = (u, v) => measuredRoof(lot, ...point(w, u, v))
      const hits = (y) =>
        parts.filter((p) => contains(p.p, ...point(w, 4.5, 1.22)) && y > p.base && y < p.top)
      assert.equal(hits(lot.base + 1.5).length, 0)
      assert.equal(hits(lot.base + 4).length, 1)
      assert.ok(roof(4.5, -3) > 98 && roof(4.5, -3) < 100)
      assert.equal(roof(0.73, 2), lot.base)
      houses.delete(lot.id)
    } else if (lot.id === '0012786') {
      const w = new Wall(b, ...lot.p[0], ...lot.p[1])
      assert.equal(measuredRoof(lot, ...point(w, 4, -4)), 96.83)
      assert.equal(measuredRoof(lot, ...point(w, 14, -5.47)), 105.41)
      assert.equal(measuredRoof(lot, ...point(w, 28, -2)), 107.13)
    } else assert.equal(lot.id, '0080298')
  }
  assert.equal(count, 8)
  assert.equal(houses.size, 0)
  for (const group of b.surfaces.values()) assert.ok(group.xyz.every(Number.isFinite))
  for (const group of b.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
  const drives = []
  bowDrives(block.b, (p, q, width) => {
    drives.push(p)
    const len = Math.hypot(q[0] - p[0], q[1] - p[1])
    assert.ok(len > 6 && len < 10)
    for (const [x, z] of trees) {
      const distance = Math.abs((x - p[0]) * (q[1] - p[1]) - (z - p[1]) * (q[0] - p[0])) / len
      const d = ((x - p[0]) * (q[0] - p[0]) + (z - p[1]) * (q[1] - p[1])) / len
      if (d >= 0 && d <= len) assert.ok(distance > width / 2 + 0.3)
    }
  })
  assert.equal(drives.length, 7)
})
