import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createServer } from 'vite'

test('Taylor houses above Sacramento keep the walk clear beneath their upper bays', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { taylorNorth } = await server.ssrLoadModule('/src/taylorNorth.ts')
  const { Batch, Elevation, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const { grid } = JSON.parse(readFileSync('public/city/district.json'))
  const data = readFileSync('public/city/heights.bin')
  const ground = new Elevation(grid, new Float32Array(data.buffer, data.byteOffset, data.length / 4))
  const { buildings } = JSON.parse(readFileSync('public/city/block-0-0.json'))
  for (const [id, z, roof] of [
    ['0131066', -122.5, 97.77],
    ['0084072', -130.6, 93.93],
    ['0057225', -137, 100.6],
    ['0082819', -143, 98.65],
  ]) {
    const lot = buildings.find((v) => v.id === id)
    const source = structuredClone(lot)
    const b = new Batch(ground, {})
    const walls = []
    const boxes = []
    const physics = { box: (...args) => boxes.push(args), wall: (p, base, top) => walls.push({ p, base, top }) }
    assert.equal(taylorNorth(b, physics, { ...lot, p: lot.p.slice(1) }), false)
    assert.equal(walls.length, 0)
    assert.equal(taylorNorth(b, physics, lot), true)
    assert.deepEqual(lot, source)
    assert.equal(measuredRoof(lot, -281, z), roof, id)
    assert.equal(measuredRoof(lot, -286, z), lot.base, id)
    assert.ok(walls.length > 0)
    for (const wall of walls) {
      assert.ok(wall.top > wall.base)
      if (wall.base < ground.at(-285, z) + 1.9) assert.ok(wall.p.every(([x]) => x > -285))
    }
    if (id === '0082819') {
      assert.equal(boxes.length, 11)
      assert.ok(boxes.every(([x]) => x > -284))
      assert.ok(!walls.some((w) => contains(w.p, -283, -146) && w.base < 90))
    }
    if (id === '0131066') {
      assert.equal(measuredRoof(lot, -284.5, z), 97.65)
      assert.ok(walls.filter((w) => contains(w.p, -284.5, z)).every((w) => w.base > 91.5))
    }
    if (id === '0084072') {
      assert.equal(measuredRoof(lot, -281, -131.8), 92.49)
      assert.ok(walls.some((w) => contains(w.p, -283.86, -127.35)))
    }
    assert.ok(b.surfaces.has('glass'))
    assert.ok(b.surfaces.size + b.instances.size < 10)
    for (const s of b.surfaces.values()) assert.ok(s.xyz.every(Number.isFinite) && s.uv.every(Number.isFinite))
    for (const s of b.instances.values()) assert.ok(s.matrices.every(Number.isFinite))
  }
})
