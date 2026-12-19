import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))

test('Ground-floor setbacks follow the driveway, with a separate entrance and a solid upper room', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { bayEntrance, bayFacade } = await server.ssrLoadModule('/src/bayGarage.ts')
  const left = 1 << 30
  const building = [
    [0, 0],
    [1, 1],
    [3, 1],
    [4, 0],
    [7, 0],
    [7, -12],
    [0, -12],
  ]
  const code = (left | (7 << 24) | (90 << 8) | 1) >>> 0
  const record = [4, code, 0, 0, 7, 0]
  const batch = new Batch({ at: () => 2 }, {})
  const clear = () => false
  const layout = { edge: 1, bay: 0 }
  const model = bayEntrance(batch, building, record, 11, 3, clear, layout)
  assert.deepEqual(model.lower, [
    [0, 0],
    [7, 0],
    [7, -12],
    [0, -12],
  ])
  assert.equal(model.fit.center, 4.5)
  assert.equal(model.fit.entry, 2)
  assert.equal(model.ceiling, 5)
  assert.equal(contains(model.lower, 2, 0.5), false)
  assert.equal(contains(building, 2, 0.5), true)
  assert.equal(contains(model.lower, 2, -0.5), true)
  bayFacade('0050000', building, model, 0, 11, 0xe7cba5, 0xfefefe)
  for (const g of batch.surfaces.values()) assert.ok(g.xyz.every(Number.isFinite))
  for (const g of batch.instances.values()) assert.ok(g.matrices.every(Number.isFinite))
  assert.equal(
    bayEntrance(batch, building, record, 11, 3, (i) => i === 2),
    undefined,
  )
  assert.equal(bayEntrance(batch, building, record, 11, 3, clear, { edge: 4, bay: 0 }), undefined)
  assert.equal(bayEntrance(batch, building, record, 5, 1, clear), undefined)
  assert.equal(bayEntrance(new Batch({ at: (x) => x / 3 }, {}), building, record, 11, 3, clear), undefined)
  for (const bad of [
    null,
    [],
    [4, code, 0, 0, 7.1, 0],
    [4, code - 1, 0, 0, 7, 0],
    [4, code - left, 0, 0, 7, 0],
  ])
    assert.equal(bayEntrance(batch, building, bad, 11, 3, clear), undefined)
  for (const p of [building.slice(1), [...building, [0, -7]], building.map(([x, z]) => [x, -z])])
    assert.equal(bayEntrance(batch, p, record, 11, 3, clear), undefined)
  const sunken = building.map(([x, z]) => [x, z > 0 ? 0.49 : z])
  const smaller = bayEntrance(batch, sunken, record, 7.4, 2, clear)
  assert.equal(smaller.rows, 2)
  assert.equal(smaller.ceiling, 4.7)
  assert.deepEqual(smaller.lower, model.lower)
  assert.equal(bayEntrance(batch, sunken, record, 6.9, 2, clear), undefined)
  sunken[1] = [1, 0.65]
  sunken[2] = [1.88, 0.15]
  assert.equal(bayEntrance(batch, sunken, record, 8, 2, clear), undefined)
  const wrapped = building.slice(2).concat(building.slice(0, 2))
  const second = bayEntrance(batch, wrapped, [2, code + 5, 0, 0, 7, 0], 11, 3, clear)
  assert.deepEqual(second.lower, model.lower)
  assert.deepEqual([...second.edges], [5, 6, 0, 1])
})

test('All surveyed overhangs have distinct anchors and do not replace existing driveway plans', () => {
  const catalog = read('bay-garages')
  const expected = JSON.parse(readFileSync('docs/bay-survey.json'))
  const buf = readFileSync('public/world/driveways.bin')
  const existing = new Set()
  for (let i = 0; i < buf.length; i += 8) existing.add(buf.readUInt32LE(i))
  assert.equal(Object.keys(catalog).length, expected.matches)
  assert.ok(expected.matches > 1000 && expected.projections >= expected.matches)
  for (const [id, [end, code, x, z, b, c]] of Object.entries(catalog)) {
    assert.ok(!existing.has(Number(id)), id)
    const vertices = (code >>> 24) & 63,
      start = (code & 63) - 1
    const width = Math.hypot(b - x, c - z)
    assert.ok(width >= 5.25 && width <= 12.75, id)
    assert.ok(start >= 0 && start < vertices && end >= 0 && end < vertices && code >>> 30 > 0, id)
    assert.ok((end - start + vertices) % vertices >= 3, id)
  }
})
