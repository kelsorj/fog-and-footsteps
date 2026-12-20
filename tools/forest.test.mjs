import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = file => JSON.parse(readFileSync('public/world/' + file + '.json'))

test('Forest View houses keep garages, flights and corner entrances outside the solid footprint', async t => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, contains, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { forestHome, forestSite } = await server.ssrLoadModule('/src/forestView.ts')
  const { point } = await server.ssrLoadModule('/src/houseDetails.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(read('index').grid, Float32Array.from(new Int16Array(bytes.buffer), x => x / 100))
  const east = read('-30_21').b.filter(l => forestSite(l.id))
  assert.equal(east.length, 24)
  const stairs = new Set(['0069784', '0064363', '0062321', '0070262', '0058052', '0073783',
    '0064977', '0073025', '0062468', '0066085', '0044002'])
  for (const raw of east) {
    const { p, id } = raw
    const profiles = []
    for (const near of [false, true]) {
      const lot = { ...raw }
      const b = new Batch(terrain, {})
      for (const ring of [p.slice(1), [[0,0], ...p.slice(1)]])
        assert.equal(forestHome(b, { ...lot, p: ring }, near), undefined, id)
      const access = { walker: { box: (...args) => args }, colliders: [] }
      const parts = forestHome(b, lot, near, near ? access : undefined)
      assert.ok(parts?.length, id)
      assert.equal(access.colliders.length, near && stairs.has(id) ? 2 : 0, id)
      assert.ok(parts.every(part => part.top > part.base && part.p.flat().every(Number.isFinite)), id)
      const solid = (pt, elevation) => parts.some(part =>
        part.base <= elevation && part.top > elevation && contains(part.p, ...pt))
      if (id === '0024274') {
        if (near) assert.ok(solid(point(new Wall(b, ...p[2], ...p[3]), 2, 4.67), 46.92))
        continue
      }
      if (id === '0044002') {
        const wall = new Wall(b, ...p[5], ...p[6])
        assert.equal(solid(point(wall, 1.22, 0.3), 46.8), false)
        assert.ok(solid(point(wall, 1.22, -0.3), 46.8))
      } else {
        const reverse = id === '0071316' || id === '0065204'
        const rear = new Wall(b, ...p[reverse ? 0 : 1], ...p[reverse ? p.length - 1 : 0])
        const bay = ['0062854','0064907','0069273','0073783','0064665','0057994'].includes(id)
        const [x, z] = p[reverse ? 1 : bay ? 3 : id === '0069784' ? 5 : 2]
        const depth = (rear.x - x) * rear.dz + (z - rear.z) * rear.dx
        const door = rear.len - 0.9
        const along = d => point(rear, door, depth - d)
        const floor = terrain.at(...along(0))
        assert.ok(measuredRoof(lot, ...point(rear, 3, depth - 2)) > floor + 6, id)
        assert.equal(solid(along(0.33), floor + 1.32), false, id)
        if (stairs.has(id)) {
          for (let step = 0; step <= 20; step++) {
            const d = step / 4
            const head = floor + 1.84 + Math.min(1, d / 4) * 2.53
            assert.ok(!solid(along(d), head), id + ' stair clearance ' + d)
          }
          assert.ok(solid(along(5.22), floor + 3.5), id)
        } else assert.ok(solid(along(0.77), floor + 1.32), id)
      }
      profiles.push(parts)
    }
    if (id !== '0024274') assert.deepEqual(...profiles)
  }
})
