import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'
const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))

test('Grant frontages match the shipped footprints at both levels of detail', async (t) => {
  const server = await createServer({
    configFile: false,
    // Skip the unrelated street sign textures, which need a browser canvas.
    plugins: [
      {
        name: 'omit-street-textures',
        load(id) {
          if (id.endsWith('/src/streets.ts')) return 'export function shadow() {}'
        },
      },
    ],
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation } = await server.ssrLoadModule('/src/geometry.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const { grantBuilding } = await server.ssrLoadModule('/src/grantAvenue.ts')
  const buf = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(buf.buffer), (x) => x / 100),
  )
  const lots = [...read('1_-1').b, ...read('1_-2').b]
  const sample = [
    ['0002205', [308, -21, 59.7], [308, -40, 47.93], [332, -48, 37.27], [295, -39, null]],
    ['0007662', [280, -16, 56.9], [270, -20, 47.6]],
    ['0009711', [305, -73, 35.76]],
    ['0009764', [295, -114, 41.67], [312, -124, 37.5]],
    ['0015951', [273, -275, 29.94], [280.5, -275.62, 31.29]],
    ['0017424', [278, -440, 29.43]],
    ['0020606', [292.5, -458, 41.83], [291, -458, 23.85]],
  ]
  for (const [id, ...points] of sample) {
    const lot = lots.find((row) => row.id === id)
    assert.ok(lot, id)
    const batch = () => new Batch(terrain, { leaves: {} })
    const empty = batch()
    for (const changed of [
      { id: 'elsewhere' },
      { p: lot.p.slice(0, -1) },
      { p: [...lot.p.slice(1), lot.p[0]] },
    ]) {
      assert.equal(grantBuilding(empty, { ...lot, ...changed }, true, []), undefined)
    }
    assert.equal(empty.instances.size, 0)
    let footprint
    for (const near of [false, true]) {
      const model = batch()
      const access = { walker: { box: (...args) => args }, colliders: [] }
      const parts = grantBuilding(model, lot, near, [], near ? access : undefined)
      assert.ok(parts?.length, id)
      if (!near) footprint = parts
      else assert.deepEqual(parts, footprint, id)
      for (const [x, z, height] of points) assert.equal(measuredRoof(lot, x, z), height ?? lot.base, id)
      for (const { matrices } of model.instances.values()) assert.ok(matrices.every(Number.isFinite), id)
      for (const { xyz } of model.surfaces.values()) assert.ok(xyz.every(Number.isFinite), id)
      if (id === '0002205' && near) {
        assert.equal(access.colliders.length, 6)
        for (const [i, x] of [308, 301.71, 314.29].entries()) {
          const [landing, ramp] = access.colliders.slice(i * 2, i * 2 + 2)
          assert.ok(Math.abs(landing[0] - x) < 0.01 && Math.abs(ramp[0] - x) < 0.01)
          assert.ok(ramp[2] > landing[2] && ramp[1] < landing[1] && ramp[6].isQuaternion)
        }
      }
    }
  }
})
