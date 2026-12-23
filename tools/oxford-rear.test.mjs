import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = name => JSON.parse(readFileSync('public/world/' + name + '.json'))

test('five Oxford rear sites keep measured low roofs and a closed fence without residential windows', async t => {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => vite.close())
  const { Batch, Elevation, contains } = await vite.ssrLoadModule('/src/geometry.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  const { oxfordRear } = await vite.ssrLoadModule('/src/oxfordRear.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(read('index').grid, Float32Array.from(new Int16Array(bytes.buffer), v => v / 100))
  const batch = new Batch(terrain, {})
  const targets = { '0174491': 78.58, '0168655': 74.76, '0174679': 74.29, '0172974': 74.31, '0164383': 75.59 }
  const found = []
  for (const lot of read('-8_29').b) {
    const parts = oxfordRear(batch, lot, true)
    if (!parts) continue
    found.push(lot.id)
    assert.deepEqual(parts, oxfordRear(new Batch(terrain, {}), lot, false))
    assert.equal(oxfordRear(batch, { ...lot, p: lot.p.slice(1) }, false), undefined)
    assert.equal(oxfordRear(batch, { ...lot, p: [[0, 0], ...lot.p.slice(1)] }, false), undefined)
    assert.equal(Math.max(...parts.map(p => p.top)), targets[lot.id])
    assert.ok(parts.every(p => p.top > p.base))
    if (lot.id === '0174491') {
      assert.ok(parts.some(part => contains(part.p, -1966.39, 7357.55)))
      assert.ok(parts.every(part => !contains(part.p, -1966.39, 7357.19)))
    }
    if (lot.id === '0174679') {
      assert.equal(measuredRoof(lot, -1953.25, 7382.66), 74.29)
      assert.ok(lot.top - measuredRoof(lot, -1953.25, 7382.66) > 6.5)
    }
  }
  assert.deepEqual(found.sort(), Object.keys(targets).sort())
  assert.deepEqual([...batch.surfaces.keys()], ['flat'])
  assert.ok(batch.surfaces.get('flat').xyz.every(Number.isFinite))
})
