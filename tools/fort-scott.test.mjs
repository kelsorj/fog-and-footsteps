import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync(name + '.json'))
const { barracks, low } = read('docs/fort-scott')
const { tiles, grid } = read('public/world/index')

test('Fort Scott buildings keep measured roofs and the original footprint across detail changes', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation } = await server.ssrLoadModule('/src/geometry.ts')
  const { measuredHeight, measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const { fortScott } = await server.ssrLoadModule('/src/fortScott.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    grid,
    Float32Array.from(new Int16Array(bytes.buffer), (x) => x / 100),
  )
  const actual = new Set()
  for (const tile of tiles) {
    const [x, z] = tile.split('_').map(Number)
    if (x < -24 || x > -20 || z < -11 || z > -6) continue
    for (const lot of read('public/world/' + tile).b) {
      const { id, p } = lot
      const dorm = barracks[id],
        shed = low[id]
      const batch = new Batch(terrain, {})
      if (!dorm && !shed) {
        assert.equal(fortScott(batch, lot, true), undefined, id)
        assert.equal(batch.surfaces.size, 0, id)
        continue
      }
      assert.ok(!actual.has(id))
      actual.add(id)
      assert.equal(fortScott(batch, { ...lot, p: p.slice(1) }, true), undefined, id)
      assert.equal(fortScott(batch, { ...lot, p: [...p.slice(1), p[0]] }, true), undefined, id)
      assert.equal(batch.surfaces.size, 0, id)
      if (dorm) {
        assert.ok(Math.abs(dorm.ridge - dorm.p97) <= 0.15, id)
        assert.equal(dorm.originalTop, lot.top)
      } else {
        assert.ok(shed.samples >= 190 && shed.p80 - shed.p20 <= 1, id)
        assert.ok(lot.top - lot.base - shed.median > 7, id)
        assert.equal(measuredHeight(lot, 'Presidio'), shed.median)
        assert.equal(measuredHeight(lot, 'Ortega'), undefined)
        lot.top = lot.base + shed.median
      }
      const center = [0, 1].map((j) => p.reduce((s, row) => s + row[j], 0) / p.length)
      const heights = []
      for (const near of [true, false]) {
        const b = new Batch(terrain, {})
        const [part] = fortScott(b, lot, near)
        assert.equal(part.p, p)
        assert.ok(part.base <= Math.min(...p.map((pt) => terrain.at(...pt))))
        assert.equal(measuredRoof(lot, ...center), part.top, id)
        assert.equal(measuredRoof(lot, 0, 0), lot.base, id)
        if (dorm) assert.equal(part.top, dorm.ridge + 0.63)
        else assert.ok(part.top > lot.top && part.top < lot.top + 0.75, id)
        heights.push(part.top)
        const flat = b.surface('flat')
        assert.ok(flat.xyz.length > 0 && flat.xyz.every(Number.isFinite), id)
        assert.ok(
          flat.index.every((i) => i >= 0 && i < flat.xyz.length / 3),
          id,
        )
        assert.ok(b.instances.size > 0)
        for (const { matrices } of b.instances.values()) assert.ok(matrices.every(Number.isFinite), id)
        // The main roof panels must face skyward so that top-down renders see the tiles.
        const skip = dorm ? 0 : id === '0024315' ? 12 : 6
        const triangles = dorm ? 6 : 4
        for (let j = skip; j < skip + 3 * triangles; j += 3) {
          const [a, c, d] = flat.index.slice(j, j + 3).map((i) => flat.xyz.slice(i * 3, i * 3 + 3))
          assert.ok((c[2] - a[2]) * (d[0] - a[0]) - (c[0] - a[0]) * (d[2] - a[2]) > 0, id)
        }
      }
      assert.equal(heights[0], heights[1])
    }
  }
  assert.equal(Object.keys(barracks).length, 10)
  assert.equal(Object.keys(low).length, 8)
  assert.deepEqual(actual, new Set([...Object.keys(barracks), ...Object.keys(low)]))
})
