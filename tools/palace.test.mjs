import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  cx,
  cz,
  palaceLots,
  palaceProxy,
  palaceView,
  onSupport,
  inLagoon,
  gradePalace,
  floor,
  water,
} from '../src/palaceSite.ts'

const read = (name) => readFileSync('public/world/' + name)
const { tiles, grid } = JSON.parse(read('index.json'))

test('the six Palace buildings are replaced in both city layers without hiding any other lot', () => {
  const data = new Uint16Array(new Uint8Array(read('skyline.bin')).buffer)
  let cursor = 2 + data[1]
  const ids = []
  for (let n = 0; n < tiles.length; n++) {
    const tile = tiles[n]
    const buildings = JSON.parse(read(tile + '.json')).b
    for (const item of buildings) {
      const x = grid[0] + data[cursor] / 4,
        z = grid[1] + data[cursor + 1] / 4
      assert.equal(palaceProxy(x, z), palaceLots.has(item.id), item.id)
      if (palaceLots.has(item.id)) ids.push(item.id)
      cursor += 7
    }
  }
  assert.deepEqual(ids.sort(), ['0000031', '0000986', '0006360', '0006456', '0156555', '0157252'])
})

test('lagoon grading leaves Baker Street intact and each of the eight arches open', () => {
  const heights = Float32Array.from(new Int16Array(new Uint8Array(read('relief.bin')).buffer), (y) => y / 100)
  const terrain = { info: grid, values: heights }
  const [west, north, w, , step] = grid
  const at = (x, z) => heights[Math.round((z - north) / step) * w + Math.round((x - west) / step)]
  const road = at(-3085, cz)
  gradePalace(terrain)
  assert.equal(at(-3085, cz), road)
  assert.ok(Math.abs(at(cx, cz) - floor) < 0.01)
  assert.ok(at(...palaceView) > water && !inLagoon(...palaceView))
  assert.ok(at(cx + 65, cz) < water && inLagoon(cx + 65, cz))
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      b = a + Math.PI / 8
    for (let r = 0; r <= 27; r++) assert.ok(!onSupport(cx + r * Math.cos(a), cz + r * Math.sin(a)))
    assert.ok(onSupport(cx + 20 * Math.cos(b), cz + 20 * Math.sin(b)))
  }
})
