import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))

test('Richmond buildings follow the survey at both distances and leave the sheltered walk open', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { richmondBuilding } = await server.ssrLoadModule('/src/richmond.ts')
  const { gymDrive } = await server.ssrLoadModule('/src/richmondSchools.ts')
  const { measuredHeight, measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const samples = JSON.parse(gunzipSync(readFileSync('public/audit/lidar.json.gz')))
  const data = new Uint8Array(readFileSync('public/world/relief.bin'))
  const elevation = new Elevation(read('index').grid, Float32Array.from(new Int16Array(data.buffer), v => v / 100))
  const lots = ['-18_1', '-37_2', '-37_3', '-19_4', '-19_-2', '-20_1', '-20_2', '-25_0', '-25_1', '-25_3'].flatMap(k => read(k).b)
  const sites = [
    ['0001938', [-6140.63, 280.3, 63.25], [-6155.08, 258.7, 52.68], [-6133.15, 308.98, 50.36], [-6154.3, 296.32, 60.08]],
    ['0001496', [-6156.69, 1.68, 54.47], [-6155.2, 1.83, 55.4], [-6170.3, -12.77, 48.64], [-6141.19, 17.32, 48.64]],
    ['0000771', [-6146.83, 900.12, 73.6], [-6115.64, 866.16, 68.99], [-6148.52, 926.08, 67.12], [-6161.76, 927.72, 62.8]],
    ['0000514', [-4477.92, 359.66, 96.8], [-4473.42, 388.17, 75.76], [-4478.24, 419.86, 80.11], [-4444.55, 424.86, 75.76]],
    ['0000497', [-9082.15, 749.89, 14.82], [-9066.23, 751.51, 17.7], [-9027.49, 736.38, null]],
    ['0165961', [-9084.92, 750.34, 13.69], [-9083.65, 752.49, 14.84]],
    ['0006550', [-4560.86, 1115.52, 77.5], [-4553.77, 1115.9, 74.27], [-4527.8, 1117.3, null]],
    ['0045217', [-4555.69, 1128.83, 79.9], [-4561.55, 1127.2, 77.39]],
    ['0000179', [-4710.56, -301.06, 75.5], [-4732.66, -260.48, 81.15], [-4677.51, -303.05, 72.69]],
    ['0001152', [-4841, 476.54, 64], [-4865.22, 496.74, 63.85], [-4832.09, 497.17, 60]],
  ]
  for (const [id, ...points] of sites) {
    const lot = lots.find(b => b.id === id)
    assert.ok(lot, id)
    const [, median, , delta] = samples[id]
    const top = lot.base + measuredHeight(lot)
    assert.ok(Math.abs(top - median - delta) < 0.011, id)
    const empty = new Batch(elevation, {})
    for (const changed of [{ id: 'unrelated' }, { p: lot.p.slice(1) }, { p: [...lot.p.slice(1), lot.p[0]] }])
      assert.equal(richmondBuilding(empty, { ...lot, ...changed }, true, []), undefined)
    assert.equal(empty.surfaces.size + empty.instances.size, 0)
    let plan
    for (const near of [false, true]) {
      const b = new Batch(elevation, {})
      const parts = richmondBuilding(b, lot, near, [])
      assert.ok(parts?.length, id)
      assert.ok(Math.abs(Math.max(...parts.map(p => p.top)) - top) < 0.001, id)
      if (!near) plan = parts
      else assert.deepEqual(parts, plan, id)
      for (const [x, z, y] of points) assert.equal(measuredRoof(lot, x, z), y ?? lot.base, id)
      for (const { matrices } of b.instances.values()) assert.ok(matrices.every(Number.isFinite), id)
      for (const { xyz } of b.surfaces.values()) assert.ok(xyz.every(Number.isFinite), id)
      if (id === '0001938') {
        const blocked = (x, z) => parts.some(p => p.base < 48 && contains(p.p, x, z))
        assert.equal(blocked(-6133.15, 308.98), false)
        assert.equal(blocked(-6132.35, 301.27), true)
      }
      if (id === '0001496') {
        const entries = []
        gymDrive(read('-25_-1').b, (...args) => entries.push(args))
        assert.equal(entries.length, 1)
        const [[x, z], [u, v], span] = entries[0]
        const [street, width, [[a, b], [c, d]]] = read('-25_-1').r.find(
          ([name, , [[, start], [, end]]]) => name === '18Th' && start < v && end > v,
        )
        const distance = Math.abs((u - a) * (d - b) - (v - b) * (c - a)) / Math.hypot(d - b, c - a)
        assert.ok(Math.abs(distance - width / 2) < 0.15, street)
        const blocked = (x, z) => parts.some(p => p.base < 44 && contains(p.p, x, z))
        assert.ok(blocked(-6101.24, 0), 'fence along 18th')
        for (const side of [-0.45, 0, 0.45]) {
          for (let i = 0; i <= 200; i++)
            assert.ok(!blocked(x + (u - x) * i / 200, z + (v - z) * i / 200 + side * span), 'clear driveway')
        }
      }
      if (id === '0000179') assert.equal(parts.filter(p => p.base === 72.71).length, 9)
      if (id === '0001152') {
        const blocked = x => parts.some(p => p.base < 56.3 && contains(p.p, x, 497.17))
        assert.equal(blocked(-4832.09), false)
        assert.equal(blocked(-4844), true)
      }
      if (id === '0000497' || id === '0165961') {
        for (const [x, z] of [[-9084.92, 750.34], [-9082.15, 749.89], [-9080.41, 749.06]])
          assert.ok(!parts.some(p => p.base < 12.3 && contains(p.p, x, z)), id)
      }
    }
  }
})
