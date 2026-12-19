import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = (file) => JSON.parse(readFileSync(file))

test('Wall paint follows the source wall, survives both detail levels and fails closed', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { paintSample, addSwatch, loadSwatches, wallTone } = await server.ssrLoadModule('/src/wallTones.ts')
  const { Wall, Batch } = await server.ssrLoadModule('/src/geometry.ts')
  const p = [
    [0, 0],
    [6, 0],
    [6, 5],
    [0, 5],
  ]
  const lot = { id: '0010000', base: 2, top: 10, p }
  const face = { a: p[0], b: p[1], photo: '114' }
  const key = '0010000-0'
  const make = (pair = ['114', 0xb3c4d5], rule, excluded = {}, masks = {}) => {
    const paint = {}
    addSwatch(paint, 't', lot.id, '0', face, { [key]: pair }, { hidden: { [key]: rule }, masks }, excluded)
    return paint.t?.[lot.id]
  }
  const samples = make()
  const measured = [179, 196, 213]
  assert.deepEqual(paintSample(lot, samples), measured)
  assert.deepEqual(make(undefined, ['114', 'fragment']), samples)
  for (const rule of [
    ['114', 'fragment', 'traffic'],
    ['113', 'fragment'],
    ['114', 'geometry'],
    ['114', 'structure'],
  ])
    assert.equal(make(undefined, rule), undefined)
  for (const pair of [
    ['113', 0x112233],
    ['114', 0x1000000],
    ['114', 0],
    ['114', NaN],
    ['114', 'white'],
  ])
    assert.equal(make(pair), undefined)
  assert.equal(make(undefined, undefined, { [key]: ['114'] }), undefined)
  assert.equal(make(undefined, undefined, {}, { [key]: ['114', []] }), undefined)
  assert.equal(paintSample({ ...lot, top: 39 }, samples), undefined)
  assert.equal(paintSample({ ...lot, p: p.slice(1) }, samples), undefined)
  assert.equal(paintSample(lot, [...samples, ...make(['114', 0x695534])]), undefined)
  assert.deepEqual(paintSample(lot, [...samples, ...make(['114', 0xb5c6d7])]), [180, 197, 214])

  for (const near of [true, false]) {
    const material = near ? 'stucco' : 'distant'
    const color = wallTone(measured, near)
    const batch = new Batch({}, {})
    new Wall(batch, ...p[0], ...p[1]).face(material, color, 0, 1, 6, 3, 0, undefined, 0.6)
    const { rgb } = batch.surface(material)
    assert.deepEqual(rgb.slice(-3), color)
    assert.deepEqual(
      rgb.slice(0, 3),
      color.map((x) => x * 0.6),
    )
    for (let value = 0; value <= 255; value++) {
      assert.ok(wallTone([value, value, value], near).every((n) => n > 0 && n < 10))
    }
  }

  const marker = { revision: '19', audit: 'report' }
  const request = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ ...marker, colors: { [key]: ['114', 1] } }),
  )
  assert.deepEqual(await loadSwatches(marker), { [key]: ['114', 1] })
  assert.deepEqual(await loadSwatches({ ...marker, audit: 'old' }), {})
  assert.deepEqual(await loadSwatches({ ...marker, revision: '18' }), {})
  request.mock.mockImplementation(async () => {
    throw Error('Offline')
  })
  assert.deepEqual(await loadSwatches(marker), {})
})

test('Released colors stay traceable to the screened source catalog', () => {
  const tones = read('public/world/wall-tones.json')
  const marker = read('public/world/revision.json')
  const report = read('docs/wall-tones.json')
  const { excluded } = read('public/facades/reviewed/reviewed.json')
  const { catalog } = read('public/world/photos.json')
  const audit = read('public/facades/audit/' + marker.audit + '.json')
  assert.equal(tones.audit, marker.audit)
  assert.equal(tones.revision, marker.revision)
  const ids = new Set()
  let count = 0,
    fragments = 0
  for (const tile of Object.values(catalog))
    for (const [key, face] of Object.entries(tile)) {
      if (!tones.colors[key]) continue
      const [photo, rgb] = tones.colors[key]
      assert.equal(photo, face.photo)
      assert.equal(face.license, 'CC-BY-SA-4.0')
      assert.ok(Number.isInteger(rgb) && rgb > 0 && rgb <= 0xffffff)
      assert.ok(!excluded[key]?.includes(photo))
      assert.ok(!audit.cuts?.[key] && !audit.masks?.[key])
      if (audit.hidden[key]) {
        assert.deepEqual(audit.hidden[key], [photo, 'fragment'])
        fragments++
      }
      count++
      ids.add(key.split('-')[0])
    }
  assert.equal(count, Object.keys(tones.colors).length)
  assert.equal(count, report.measured)
  assert.equal(fragments, report.kind.fragment)
  assert.equal(ids.size, report.buildings)
})
