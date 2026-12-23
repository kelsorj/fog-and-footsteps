import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createServer } from 'vite'

test('Fairmont joins the hotel court, low garage and a single tower on Sacramento', async (t) => {
  const server = await createServer({
    configFile: false,
    plugins: [
      {
        name: 'headless-materials',
        load(id) {
          if (id.endsWith('/src/materials.ts'))
            return `export {cell} from './geometry'
    export const sign=()=>[0,0,.25,.0625]`
        },
      },
    ],
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { architecture } = await server.ssrLoadModule('/src/buildings.ts')
  const { fairmontBlock } = await server.ssrLoadModule('/src/fairmontBlock.ts')
  const { Batch, Elevation } = await server.ssrLoadModule('/src/geometry.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const { grid } = JSON.parse(readFileSync('public/city/district.json'))
  const h = readFileSync('public/city/heights.bin')
  const ground = new Elevation(grid, new Float32Array(h.buffer, h.byteOffset, h.length / 4))
  const batch = new Batch(ground, { leaves: {} })
  const buildings = [1, 2].flatMap((i) => JSON.parse(readFileSync('public/city/block-' + i + '-0.json')).buildings)
  const lots = ['0000210', '0000776', '0003060'].map((id) => buildings.find((lot) => lot.id === id))
  const [hotel, garage, tower] = lots
  const walls = [],
    boxes = []
  const world = { wall: (p, base, top) => walls.push({ p, base, top }), box: (...args) => boxes.push(args) }
  for (const lot of lots) {
    assert.equal(fairmontBlock(batch, world, { ...lot, p: lot.p.slice(1) }), false)
    assert.equal(fairmontBlock(batch, world, { ...lot, p: [[0, 0], ...lot.p.slice(1)] }), false)
  }
  assert.equal(walls.length, 0)
  assert.equal(batch.surfaces.size, 0)
  architecture(batch, lots, world)
  assert.equal(measuredRoof(hotel, -88, -56), 96.81)
  assert.equal(measuredRoof(hotel, -117, -54), 119.74)
  assert.equal(measuredRoof(hotel, -66, -26), 129.8)
  assert.equal(measuredRoof(garage, -36, -55), 88.36)
  assert.equal(measuredRoof(garage, -19, -22), 93.28)
  assert.equal(measuredRoof(tower, -25, -93), 162.4)
  assert.equal(measuredRoof(tower, -41, -88), 168.8)
  // An earlier decorative tower was not a collision shape, so inspect
  // the render geometry as well as the walker's walls and camera profile.
  for (const surface of batch.surfaces.values()) {
    assert.ok([...surface.xyz, ...surface.uv, ...surface.rgb].every(Number.isFinite))
    for (let i = 0; i < surface.xyz.length; i += 3) if (surface.xyz[i + 1] > 145) assert.ok(surface.xyz[i + 2] < -74)
  }
  for (const instance of batch.instances.values()) {
    assert.ok(instance.matrices.every(Number.isFinite))
    for (let i = 0; i < instance.matrices.length; i += 16) {
      const m = instance.matrices
      if (m[i + 13] + Math.abs(m[i + 5]) * 0.5 > 145) assert.ok(m[i + 14] < -74)
    }
  }
  const groundRing = walls.find(({ base, top }) => base < 72 && top === 77.62).p
  assert.ok(groundRing.some(([x, z]) => x === -18.65 && z === -39.96))
  assert.ok(groundRing.some(([x, z]) => x === -21.71 && z === -20.1))
  for (const [x, , z, width, , depth] of boxes) {
    assert.ok(
      x + width / 2 <= -142 || x - width / 2 >= -129 || z + depth / 2 < -56.5 || z - depth / 2 > -55.5,
      'Mason canopy must have a clear central path',
    )
    assert.ok(x - width / 2 > -141, 'gardens must stop before the Mason sidewalk')
  }
  assert.ok(batch.surfaces.has('photo-fairmont'))
  assert.ok(batch.surfaces.has('label'))
  assert.ok(batch.surfaces.size + batch.instances.size <= 15)
})
