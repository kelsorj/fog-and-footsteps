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
