import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer } from 'vite'

const read = (file) => JSON.parse(readFileSync(file))
const profiles = read('public/world/roof-profiles.json')

test('All measured pitches cover the correct footprint with upward faces and closed boundaries', async () => {
  const stats = read('docs/roof-profiles.json')
  assert.equal(stats.validated, stats.installed + stats.protected + stats.terrainExcluded)
  assert.equal(stats.installed, Object.keys(profiles).length)
  assert.ok(stats.medianClippedErrorMeters.pitched < stats.medianClippedErrorMeters.flat * 0.60)
  const photos = new Set(Object.values(read('public/world/photos.json').catalog).flatMap(w => Object.keys(w).map(k => k.split('-')[0])))
  const { tiles, grid } = read('public/world/index.json')
  const server = await createServer({
    configFile: false, server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const { Batch, Elevation } = await server.ssrLoadModule('/src/geometry.ts')
    const { fitsRoof, pitchedRoof } = await server.ssrLoadModule('/src/roofProfile.ts')
    const raw = readFileSync('public/world/relief.bin')
    const relief = new Elevation(grid, Float32Array.from(new Int16Array(raw.buffer, raw.byteOffset, raw.length / 2), h => h / 100))
    const seen = new Set()
    const counts = { hip: 0, gable: 0 }
    for (const key of tiles) {
      for (const { id, p } of read('public/world/' + key + '.json').b) {
        if (!(id in profiles)) continue
        assert.ok(!seen.has(id) && !photos.has(id), id)
        seen.add(id)
        const shape = profiles[id]
        const { points, faces, edges, eave } = shape
        counts[shape.kind]++
        const grade = p.map(([x, z]) => relief.at(x, z))
        assert.ok(fitsRoof(shape, p, grade), id)
        assert.ok(!fitsRoof(shape, p, [eave - 1]))
        assert.ok(!fitsRoof(shape, [[1e5, 1e5]], grade))
        let area = 0
        const boundary = new Set()
        for (const [i, j, k] of faces) {
          const [x, , z] = points[i], [a, , b] = points[j], [u, , v] = points[k]
          const cross = (b-z)*(u-x) - (a-x)*(v-z)
          assert.ok(cross > 0, id + ' reversed face')
          area += cross / 2
          for (const [from, to] of [[i,j],[j,k],[k,i]]) {
            if (!boundary.delete(to + '-' + from)) boundary.add(from + '-' + to)
          }
        }
        assert.deepEqual(boundary, new Set(edges.map(e => e.join('-'))), id)
        const lot = p.reduce((sum, [x, z], i) => {
          const [a, b] = p[(i + 1) % p.length]
          return sum + (x*b - z*a) / 2
        }, 0)
        assert.ok(Math.abs(area - Math.abs(lot)) < 0.005, id)
        const batch = new Batch(relief, {})
        pitchedRoof(batch, shape, 0xff0000, 0x00ff00, 0xffffff)
        const peak = eave + Math.max(...points.map(p => p[1]))
        assert.ok(peak > eave + 0.7 && peak < eave + 5, id)
        assert.equal(batch.surface('roof').xyz.length, faces.length * 9)
        for (const { xyz } of batch.surfaces.values()) {
          assert.ok(xyz.every((v,k) => Number.isFinite(v) && (k % 3 !== 1 || (v >= eave - 0.15 && v <= peak))), id)
        }
      }
    }
    assert.equal(seen.size, stats.installed)
    assert.deepEqual(counts, stats.shapes)
  } finally {
    await server.close()
  }
})

test('Flat roof measurements respect the original lot, terrain, pitched roofs and distant skyline', async (t) => {
  const report = read('docs/flat-roofs.json')
  const flat = read('public/world/flat-roofs.json')
  const surveyed = read('src/surveyLevels.json')
  for (const id of Object.keys(flat))
    assert.ok(!(id in surveyed), id + ' has a street survey height. Rebuild survey:flat-roofs.')
  const { tiles, grid } = read('public/world/index.json')
  const server = await createServer({
    configFile: false, server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Elevation } = await server.ssrLoadModule('/src/geometry.ts')
  const { setFlatRoof } = await server.ssrLoadModule('/src/roofProfile.ts')
  const raw = readFileSync('public/world/relief.bin')
  const relief = new Elevation(grid, Float32Array.from(new Int16Array(raw.buffer, raw.byteOffset, raw.length/2), h => h / 100))
  const skyline = new Uint16Array(new Uint8Array(readFileSync('public/world/skyline.bin')).buffer)
  const seen = new Set()
  let offset = 2 + skyline[1]
  for (const key of tiles) {
    for (const lot of read('public/world/' + key + '.json').b) {
      const proxy = skyline[offset + 2] / 10 + skyline[offset + 4] / 20 - 10
      if (lot.id === '0142068' || lot.id === '0150774')
        assert.equal(skyline[offset + 4], 0, 'Fenced University site has a building proxy')
      offset += 7
      const level = flat[lot.id]
      if (!level) continue
      assert.ok(!profiles[lot.id] && !seen.has(lot.id), lot.id)
      seen.add(lot.id)
      for (const altered of [{ ...lot, p: lot.p.slice(1) }, { ...lot, top: lot.top + 1 }]) {
        setFlatRoof(altered, level, relief)
        assert.ok(!altered.absoluteRoof)
      }
      setFlatRoof(lot, level, { at: () => level[4] - 1 })
      assert.ok(!lot.absoluteRoof)
      setFlatRoof(lot, level, relief)
      assert.ok(lot.absoluteRoof, lot.id)
      assert.equal(lot.top, level[4])
      assert.ok(Math.abs(proxy - lot.top) <= 0.101, String([lot.id, proxy, lot.top]))
    }
  }
  assert.ok(report.installed > 0 && report.adjacentExcluded > 0)
  assert.equal(seen.size, report.installed)
  assert.equal(seen.size, Object.keys(flat).length)
  assert.ok(report.medianAbsoluteErrorMeters.after < report.medianAbsoluteErrorMeters.before)
})

test('Surveyed roof tints survive batching on pitched and flat surfaces without clipping', async () => {
  const server = await createServer({
    configFile: false, server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const { Batch, roof } = await server.ssrLoadModule('/src/geometry.ts')
    const { pitchedRoof } = await server.ssrLoadModule('/src/roofProfile.ts')
    const { roofTone } = await server.ssrLoadModule('/src/roofTones.ts')
    const table = new Uint32Array([1, 0x464646, 2, 0xeeeeee, 3, 0xffffffff, 4, 0])
    const fallback = 0xabcd01
    for (const id of ['3', '4', '5', '1.1']) assert.equal(roofTone(table, id, fallback), fallback)
    const dark = roofTone(table, '1', fallback)
    const light = roofTone(table, '0000002', fallback)
    assert.ok(light[2] > light[1] && light[1] > light[0] && light[0] > 1)
    assert.ok(dark.every((v, i) => v > 0 && v < light[i]))
    const batch = new Batch(null, {})
    roof(batch, [[1, 1], [4, 1], [4, 4]], 3, light, 'roof')
    const shape = Object.values(profiles)[0]
    pitchedRoof(batch, shape, light, fallback, fallback)
    const surface = batch.surface('roof')
    assert.equal(surface.rgb.length, (shape.faces.length + 1) * 9)
    for (const [i, value] of surface.rgb.entries()) assert.equal(value, light[i % 3])
    const data = readFileSync('public/world/roof-tones.bin')
    const pairs = new Uint32Array(data.buffer, data.byteOffset, data.length / 4)
    for (let i = 0; i < pairs.length; i += 2) {
      const tone = roofTone(pairs, String(pairs[i]), fallback)
      assert.ok(tone.every((c) => Number.isFinite(c) && c > 0 && c < 7))
    }
  } finally {
    await server.close()
  }
})
