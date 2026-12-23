import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createServer } from 'vite'
import { blockPaint } from '../src/wallTones.ts'

test('paint estimates require a local palette and stay deterministic', () => {
  const palette = [0xddeedd, 0x557575, 0x776655, 0xcc8962, 0x445566]
  assert.equal(blockPaint(palette.slice(0, 4), 1, 0xabcdef), undefined)
  const first = blockPaint(palette, 42, 0xabcdef)
  assert.deepEqual(blockPaint(palette, 42, 0xabcdef), first)
  assert.notDeepEqual(blockPaint(palette, 89, 0xabcdef), first)
  assert.ok(first.every((v) => v >= 0 && v <= 255))
})

const words = (file) => {
  const raw = readFileSync('public/world/' + file)
  return new Uint32Array(raw.buffer, raw.byteOffset, raw.length / 4)
}
const json = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))

test('Clannos roofs fit their original tile, stay inside the lot and share the roof batch', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { CityRoofs, raisedRoof } = await server.ssrLoadModule('/src/cityRoofs.ts')
  const { Elevation, Batch, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { grid, tiles } = json('index')
  const relief = readFileSync('public/world/relief.bin')
  const ground = new Elevation(
    grid,
    Float32Array.from(new Int16Array(relief.buffer, relief.byteOffset, relief.byteLength / 2), (h) => h / 100),
  )
  const data = words('clannos.bin')
  const roofs = new CityRoofs(data)
  let matches = 0,
    caps = 0,
    triangles = 0,
    busiest = 0,
    coverage = 0
  for (const tile of tiles) {
    const batch = new Batch(ground, {})
    const before = matches
    for (const lot of json(tile).b) {
      const levels = lot.p.map(([x, z]) => ground.at(x, z))
      const high = Math.max(...levels)
      const top = Math.max(high + 2, levels.reduce((a, b) => a + b, 0) / levels.length + lot.top - lot.base)
      const fit = roofs.fit(lot, top, high)
      if (!fit) continue
      matches++
      assert.ok(fit.level >= high + 2.6)
      if (matches === 1) {
        for (const invalid of [data.subarray(0, data.length - 2), new Uint32Array(), Uint32Array.of(0, 1, 2, 3)]) {
          assert.equal(new CityRoofs(invalid).fit(lot, top, high), undefined)
        }
        assert.equal(roofs.fit({ ...lot, absoluteRoof: true }, top, high), undefined)
        assert.equal(roofs.fit({ ...lot, p: [...lot.p].reverse() }, top, high), undefined)
        assert.equal(roofs.fit(lot, top + 10, high), undefined)
      }
      if (!fit.cap) continue
      caps++
      assert.ok(fit.cap.top > fit.cap.base && fit.cap.p.length <= 24)
      for (const [x, z] of fit.cap.p) assert.ok(contains(lot.p, x, z), lot.id)
      raisedRoof(batch, fit.cap, 0xbcc9c8)
    }
    if (matches > before) coverage++
    if (!batch.surfaces.size) continue
    assert.deepEqual([...batch.surfaces.keys()], ['roof'])
    const mesh = batch.surfaces.get('roof')
    assert.ok(mesh.xyz.every(Number.isFinite))
    assert.ok(mesh.index.every((i) => i >= 0 && i < mesh.xyz.length / 3))
    triangles += mesh.index.length / 3
    busiest = Math.max(busiest, mesh.index.length / 3)
  }
  t.diagnostic(JSON.stringify({ matches, caps, coverage, triangles, busiest }))
  assert.ok(matches > 68000 && caps > 21000 && coverage > 1000)
  assert.ok(busiest < 6000)
})
