import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

async function load(t) {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  return server
}

test('Window rows are tied to the exact screened photo and its inspection', async (t) => {
  const { loadWindows, addWindows } = await (await load(t)).ssrLoadModule('/src/wallWindows.ts')
  const marker = { revision: '5', audit: 'check' }
  const face = { photo: '22', license: 'CC-BY-SA-4.0', a: [0, 0], b: [7, 0], roof: 20, bottom: 10 }
  const row = [160, 170, 80, 199, 258, 540]
  const table = { ...marker, manifest: 'photo', version: 1, rows: { k: ['22', row] } }
  const audit = { manifest: 'photo', hidden: { k: ['22', 'traffic', 'structure'] } }
  const fetcher = t.mock.method(globalThis, 'fetch', async () => Response.json(table))
  assert.deepEqual(await loadWindows(marker), table)
  assert.equal(await loadWindows({ ...marker, revision: '6' }), undefined)
  assert.equal(await loadWindows({ ...marker, audit: 'old' }), undefined)
  fetcher.mock.mockImplementation(async () => {
    throw Error('Offline')
  })
  assert.equal(await loadWindows(marker), undefined)
  function sample(f = face, data = table, report = audit, excluded = {}) {
    const w = {}
    addWindows(w, 'tile', 'k', f, data, report, excluded)
    return w.tile?.k
  }
  assert.deepEqual(sample().rows, [row])
  for (const alt of [{ license: undefined }, { photo: '23' }, { reviewed: true }, { b: [4, 0] }])
    assert.equal(sample({ ...face, ...alt }), undefined)
  for (const alt of [
    { manifest: 'old' },
    { hidden: {} },
    { hidden: { k: ['22', 'geometry'] } },
    { cuts: { k: 0.03 } },
    { masks: { k: ['22', []] } },
  ])
    assert.equal(sample(face, table, { ...audit, ...alt }), undefined)
  for (const invalid of [
    null,
    [],
    [20, 110, 60, 320],
    [160, 145, 140, 275, 260, 407],
    [160, 180, 5, 60],
    [840, 185, 100, 420],
    [110, 92, 105, NaN],
    [160, 180, 60],
  ])
    assert.equal(sample(face, { ...table, rows: { k: ['22', invalid] } }), undefined)
  assert.equal(sample(face, table, audit, { k: ['22'] }), undefined)
})

test('Glazing preserves entrances and refuses obstructed, shifted and misaligned floors', async (t) => {
  const server = await load(t)
  const { fitWindows, glazedBand } = await server.ssrLoadModule('/src/wallWindows.ts')
  const { Batch, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const a = [0, 0],
    b = [8, 0],
    top = 14
  const batch = new Batch({}, {}),
    w = new Wall(batch, ...a, ...b)
  batch.at = () => 4
  const source = {
    a,
    b,
    roof: top,
    rows: [
      [155, 180, 70, 180, 218, 615],
      [303, 158, 100, 256],
      [750, 160, 130, 445],
    ],
  }
  const bands = fitWindows(w, source, a, b, top, 3, 3)
  assert.equal(bands.length, 1)
  assert.equal(bands[0].jambs.length, 4)
  for (const args of [
    [b, a, top],
    [a, [8, 0.1], top],
    [a, b, top + 2],
  ])
    assert.equal(fitWindows(w, source, ...args, 3, 3), undefined)
  assert.equal(fitWindows(w, source, a, b, top, 3, 1), undefined)
  batch.at = (x) => (x > 4 ? 12 : 3)
  assert.equal(fitWindows(w, source, a, b, top, 3, 3).length, 0)
  glazedBand(w, bands[0], 0xffffff, 32)
  const { xyz, index, uv } = batch.surface('glass')
  assert.equal(index.length, 24) // One narrow light and three across the 3.97 m opening.
  assert.ok([...xyz, ...uv].every(Number.isFinite))
  assert.ok(xyz.every((v, i) => (i % 3 === 0 ? v > 0 && v < 8 : i % 3 === 1 ? v > 11 && v < 14 : v > 0)))
})

test('Published opening measurements do not bring withdrawn wall textures back', async (t) => {
  const { loadWalls } = await (await load(t)).ssrLoadModule('/src/wallPhotos.ts')
  t.mock.method(globalThis, 'fetch', async (path) => new Response(readFileSync('public/' + path)))
  const { windows, catalog } = await loadWalls(undefined, true)
  const data = JSON.parse(readFileSync('public/world/wall-windows.json'))
  assert.ok(data.eligible >= data.checked && data.checked >= 16000)
  let count = 0
  for (const [tile, entries] of Object.entries(windows)) {
    for (const [key, value] of Object.entries(entries)) {
      count++
      assert.equal(catalog[tile]?.[key], undefined)
      assert.deepEqual(value.rows, data.rows[key].slice(1))
    }
  }
  assert.equal(count, Object.keys(data.rows).length)
  assert.ok(count >= 2000)
})
