import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createServer } from 'vite'

async function district(t) {
  const server = await createServer({
    configFile: false,
    // Exercise the real district dispatch without initializing browser canvases.
    plugins: [
      {
        name: 'headless-materials',
        load(id) {
          if (id.endsWith('/src/materials.ts'))
            return "export { cell } from './geometry'; export const sign = () => { throw Error('Unexpected shop sign') }"
        },
      },
    ],
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { architecture } = await server.ssrLoadModule('/src/buildings.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const { Batch, Elevation } = await server.ssrLoadModule('/src/geometry.ts')
  const { grid } = JSON.parse(readFileSync('public/city/district.json'))
  const h = readFileSync('public/city/heights.bin')
  const ground = new Elevation(grid, new Float32Array(h.buffer, h.byteOffset, h.length / 4))
  return { architecture, measuredRoof, Batch, ground }
}

test('Nob Hill reserves display windows for matched street-facing retail walls', async (t) => {
  const { architecture, Batch } = await district(t)
  const lot = {
    id: '0123456',
    base: 0,
    top: 12,
    p: [
      [0, 0],
      [0, 10],
      [10, 10],
      [10, 0],
    ],
  }
  function build(code) {
    const b = new Batch({ at: () => 0 }, {})
    architecture(b, [lot], { wall() {} }, {}, new Uint32Array(), new Uint32Array([123456, code]))
    assert.ok(!b.surfaces.has('label'))
    return b.surfaces.get('flat').xyz
  }
  const plain = build(0)
  assert.deepEqual(build((5 << 24) | 1), plain)
  const matched = build((4 << 24) | 1)
  assert.notDeepEqual(matched, plain)
  // The shop's display surround must be on the west edge.
  const west = (xyz) => xyz.filter((x, i) => i % 3 === 0 && Math.abs(x + 0.07) < 0.0001)
  assert.ok(west(matched).length > 0)
  assert.equal(west(plain).length, 0)
})

test('1000 California has a stepped profile, gated stair and open sidewalks without storefronts', async (t) => {
  const { architecture, measuredRoof, Batch, ground } = await district(t)
  const lot = JSON.parse(readFileSync('public/city/block-1-0.json')).buildings.find((b) => b.id === '0001136')
  const batch = new Batch(ground, { leaves: {} })
  const boxes = [],
    walls = []
  architecture(batch, [lot], { box: (...args) => boxes.push(args), wall: (p) => walls.push(p) })
  assert.equal(measuredRoof(lot, -190, -50), 107.3)
  assert.equal(measuredRoof(lot, -190, -78), 98.66)
  for (const x of [-166, -218]) assert.equal(measuredRoof(lot, x, -48), 99.04)
  assert.ok(boxes.some(([x, , z, w]) => x === -192.52 && z === -14.67 && w === 5.72))
  assert.equal(boxes.filter(([x, , , width]) => x === -192.52 && width === 5.32).length, 22)
  for (const [x, z] of walls.flat()) assert.ok(x > -226 && x < -157 && z > -97 && z < -13)
  assert.ok(batch.surfaces.has('clubFence'))
  assert.ok(!batch.surfaces.has('label'))
  for (const s of batch.surfaces.values()) assert.ok([...s.xyz, ...s.uv].every(Number.isFinite))
  for (const s of batch.instances.values()) assert.ok(s.matrices.every(Number.isFinite))
  assert.ok(batch.instances.size + batch.surfaces.size <= 15)
})
