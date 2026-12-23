import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createServer } from 'vite'

test('Sacramento steps, the Powell corner and garages follow the surveyed grades', async (t) => {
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
  const { powellNorth } = await server.ssrLoadModule('/src/powellNorth.ts')
  const { Batch, Elevation } = await server.ssrLoadModule('/src/geometry.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const { grid } = JSON.parse(readFileSync('public/city/district.json'))
  const h = readFileSync('public/city/heights.bin')
  const ground = new Elevation(grid, new Float32Array(h.buffer, h.byteOffset, h.length / 4))
  const batch = new Batch(ground, { leaves: {}, 'facade-6': {} })
  const buildings = JSON.parse(readFileSync('public/city/block-2-0.json')).buildings
  const facades = JSON.parse(readFileSync('public/facades/manifest.json')).walls
  const lots = ['0002020', '0050113', '0043058', '0009401', '0004361'].map((id) =>
    buildings.find((lot) => lot.id === id),
  )
  const [brocklebank, west, east, corner, garage] = lots
  const walls = [],
    boxes = []
  const world = { wall: (p, base, top) => walls.push({ p, base, top }), box: (...args) => boxes.push(args) }
  for (const lot of lots) {
    assert.equal(powellNorth(batch, world, { ...lot, p: lot.p.slice(1) }), false)
    assert.equal(powellNorth(batch, world, { ...lot, p: [[0, 0], ...lot.p.slice(1)] }), false)
  }
  assert.equal(powellNorth(batch, world, { ...garage, id: '0000000' }), false)
  assert.equal(walls.length, 0)
  assert.equal(boxes.length, 0)
  assert.equal(batch.surfaces.size, 0)
  architecture(batch, lots, world, facades)
  assert.equal(measuredRoof(brocklebank, -78, -120), 88.42)
  assert.equal(measuredRoof(brocklebank, -58, -120), 86.54)
  assert.equal(measuredRoof(brocklebank, -58, -135), 87.25)
  assert.equal(measuredRoof(west, -50, -116), 85.13)
  assert.equal(measuredRoof(east, -42, -117), 83.25)
  assert.equal(measuredRoof(corner, -16, -115), 89.04)
  assert.equal(measuredRoof(corner, -23, -117), 90.76)
  assert.equal(measuredRoof(garage, -16, -141), 70.62)
  const { contains } = await server.ssrLoadModule('/src/geometry.ts')
  const blocked = (x, y, z) => walls.some((w) => w.base <= y && w.top >= y && contains(w.p, x, z))
  for (const [x, y, z, end] of [
    [-77.3, 79, -116, -122],
    [-51, 76, -115, -118],
    [-44.38, 74, -114, -117],
  ]) {
    assert.equal(blocked(x, y, z), false)
    assert.equal(blocked(x, y, end), true)
  }
  assert.equal(blocked(-12, 68, -120.6), false)
  assert.equal(blocked(-14, 68, -120.6), true)
  assert.equal(blocked(-12, 66, -126), true)
  assert.equal(blocked(-12, 65, -143), true)
  for (const [x, z, n] of [
    [-51, -115, 10],
    [-44.38, -115, 8],
    [-12, -120.6, 5],
  ]) {
    const treads = boxes.filter(
      ([a, , c, , , d]) => Math.abs(a - x) < 2 && Math.abs(c - z) < 3 && Math.abs(d - 0.305) < 1e-5,
    )
    assert.equal(treads.length, n)
    const level = ([, y, , , h]) => y + h / 2
    for (let i = 1; i < n; i++) assert.ok(Math.abs(level(treads[i]) - level(treads[i - 1]) - 0.169) < 1e-5)
  }
  const projection = batch.surfaces.get('facade-6')
  assert.equal(projection.xyz.length, 24)
  assert.ok(
    projection.xyz.every((v, i) => i % 3 !== 1 || v > 70),
    'photos stay above the entry and shutters',
  )
  for (const surface of batch.surfaces.values())
    assert.ok([...surface.xyz, ...surface.uv, ...surface.rgb].every(Number.isFinite))
  for (const instance of batch.instances.values()) assert.ok(instance.matrices.every(Number.isFinite))
  assert.ok(batch.surfaces.has('label'))
  assert.ok(batch.surfaces.size + batch.instances.size <= 9)
  const fallback = new Batch(ground, {})
  assert.equal(powellNorth(fallback, world, corner, facades), true)
  assert.ok(!fallback.surfaces.has('facade-6'))
  assert.ok(fallback.surfaces.get('glass').xyz.length > batch.surfaces.get('glass').xyz.length / 3)
})
