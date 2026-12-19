import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'
import { StreetDetail } from '../src/streetDetail.ts'

const world = 'public/world/'
const read = name => JSON.parse(readFileSync(world + name + '.json'))
const info = read('index')
const atlas = JSON.parse(readFileSync('public/transit/map.json'))

test('Southern footprints have terrain in the game and visible overview boxes', async () => {
  const server = await createServer({
    configFile: false, server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const { Elevation, contains } = await server.ssrLoadModule('/src/geometry.ts')
    const raw = readFileSync(world + 'relief.bin')
    const terrain = new Elevation(info.grid,
      Float32Array.from(new Int16Array(raw.buffer, raw.byteOffset, raw.length / 2), h => h / 100))
    const land = readFileSync(world + 'land.bin')
    const data = readFileSync(world + 'skyline.bin')
    const boxes = new Uint16Array(data.buffer, data.byteOffset, data.length / 2)
    const [x0, z0, nx, , step] = info.grid
    assert.ok(atlas.land.some(r => JSON.stringify(r) === JSON.stringify(info.southEdge)))
    const ids = new Set()
    let offset = 2 + boxes[1]
    for (const [i, key] of info.tiles.entries()) {
      if (+key.split('_')[1] >= 31) {
        const { b } = read(key)
        assert.equal(boxes[2 + i], b.length)
        for (const [j, { id, p }] of b.entries()) {
          if (!contains(info.southEdge, ...p[0])) continue
          ids.add(id)
          assert.ok(boxes[offset + j * 7 + 4] > 0, id)
          for (const [x, z] of p) {
            assert.ok(terrain.at(x, z) > 0, id)
            assert.ok(land[Math.round((z - z0) / step) * nx + Math.round((x - x0) / step)], id)
          }
        }
      }
      offset += 7 * boxes[i + 2]
    }
    assert.ok(ids.size >= 3303)
    for (const id of ['0002597', '0117982', '0021414', '0013319']) assert.ok(ids.has(id))
    for (const [x, z, height] of [[-668, 9324, 8], [-5095, 8859, 119], [-8047, 8174, 10], [-2111, 9423, 16]]) {
      assert.ok(Math.abs(terrain.at(x, z) - height) < 1.5)
    }
    assert.ok(terrain.at(-9420, 8320) < 0)
    assert.ok(terrain.at(-10, 9440) < 0)
  } finally {
    await server.close()
  }
})

test('Southern streets appear in their walking tiles and on the inset', () => {
  const map = new StreetDetail(read('street-detail'), atlas)
  for (const [name, key] of [['Westpark Drive', '-33_32'], ['Risel Avenue', '-21_35'], ['Ottilia Street', '-9_37']]) {
    const roads = map.tile(key, read(key).r).roads.filter(r => r[0] === name)
    assert.ok(roads.length, name)
    for (const [, width, path] of roads) {
      assert.ok(width >= 3)
      assert.ok(atlas.streets.some((p, i) => atlas.names[i] === name && p === path))
    }
  }
})
