import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = file => JSON.parse(readFileSync('public/world/' + file + '.json'))

async function setup(t) {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, contains, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { point } = await server.ssrLoadModule('/src/houseDetails.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(read('index').grid, Float32Array.from(new Int16Array(bytes.buffer), x => x / 100))
  return { server, Batch, contains, Wall, terrain, measuredRoof, point }
}

test('Forest View houses keep garages, flights and corner entrances outside the solid footprint', async t => {
  const { server, Batch, contains, Wall, terrain, measuredRoof, point } = await setup(t)
  const { forestHome, forestSite } = await server.ssrLoadModule('/src/forestView.ts')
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

// Expected west-side approaches from the photo alignment, in metres from the south corner.
const approaches = new Map([
  ['0103702', [-7514.26, 5322.15, 2.12, 5.71]],
  ['0055827', [-7514.84, 5329.51, 2.19, 5.40]],
  ['0062485', [-7515.79, 5336.64, 1.78, 5.27]],
  ['0102842', [-7516.70, 5344.61, 2.04, 5.47]],
  ['0100504', [-7517.30, 5352.18, 2.05, 5.66]],
  ['0096350', [-7518.21, 5359.94, 2.16, 5.69]],
  ['0107801', [-7518.88, 5367.34, 2.16, 5.52]],
  ['0099389', [-7519.73, 5374.95, 2.02, 5.62]],
  ['0068022', [-7520.56, 5382.89, 2.09, 6.07]],
  ['0103833', [-7521.38, 5390.22, 2.16, 5.46]],
  ['0100728', [-7522.09, 5397.44, 1.81, 4.93]],
  ['0101068', [-7522.95, 5405.38, 2.17, 5.66]],
  ['0103210', [-7523.65, 5412.92, 2.11, 5.62]],
  ['0051591', [-7524.48, 5420.44, 1.98, 5.63]],
  ['0062512', [-7525.29, 5428.11, 2.02, 5.76]],
  ['0073203', [-7526.04, 5435.80, 2.06, 5.82]],
  ['0101883', [-7526.95, 5443.33, 2.11, 5.65]],
  ['0101854', [-7527.59, 5450.81, 2.07, 5.56]],
  ['0100515', [-7528.35, 5458.55, 2.02, 5.86]],
  ['0102621', [-7529.13, 5465.98, 2.03, 5.53]],
  ['0104220', [-7530.04, 5473.55, 1.94, 5.70]],
  ['0051883', [-7530.81, 5481.35, 2.01, 5.90]],
])

test('Forest View west has two clear approaches per row house and consistent roof and fence profiles', async t => {
  const { server, Batch, contains, Wall, terrain, measuredRoof, point } = await setup(t)
  const { forestWest } = await server.ssrLoadModule('/src/forestWest.ts')
  const west = read('-31_21').b.filter(l => approaches.has(l.id) || ['0031214', '0057922'].includes(l.id))
  assert.equal(west.length, 24)
  for (const raw of west) {
    const { p, id } = raw
    const profiles = []
    for (const near of [false, true]) {
      const b = new Batch(terrain, {})
      const access = { walker: { box: (...args) => args }, colliders: [] }
      const lot = { ...raw }
      assert.equal(forestWest(b, { ...lot, p: p.slice(1) }, near), undefined, id)
      const parts = forestWest(b, lot, near, near ? access : undefined)
      assert.ok(parts?.length, id)
      profiles.push(parts)
      assert.equal(access.colliders.length, near && id === '0057922' ? 2 : 0, id)
      assert.ok(parts.every(part => part.top > part.base && part.p.flat().every(Number.isFinite)), id)
      const solid = pt => {
        const h = terrain.at(...pt) + 0.92
        return parts.some(part => part.base <= h && part.top > h && contains(part.p, ...pt))
      }
      if (id === '0031214') {
        const wall = new Wall(b, ...p[7], ...p[0])
        assert.ok(solid(point(wall, 5.2, 6.63)), id)
        assert.ok(measuredRoof(lot, ...point(wall, 4.2, -3.83)) > 52)
        // On Sloat Boulevard the steps rise into the wall beside the garage, and the room to the west is one storey high.
        const sloat = new Wall(b, ...p[0], ...p[1]), low = [-7533, 5309]
        assert.ok(solid(point(sloat, 11.2, -0.5)) && solid(point(sloat, 4.4, -0.5)), id)
        assert.ok(parts.every(part => part.top < 47.7 || part.base > 49.9 || !contains(part.p, ...point(sloat, 6.7, -2.4))), id)
        assert.ok(contains(p, ...low) && measuredRoof(lot, ...low) < 48, id)
      } else if (id === '0057922') {
        const wall = new Wall(b, ...p[7], ...p[8])
        assert.ok(measuredRoof(lot, ...point(wall, 0, -2.67)) > 49.7)
        // The entry is a covered recess at the head of the steps, and a taller wing stands over the garage.
        const side = new Wall(b, ...p[5], ...p[6]), porch = point(side, 7.3, -0.9)
        assert.ok(parts.every(part => part.top < 45.2 || part.base > 47.5 || !contains(part.p, ...porch)), id)
        assert.ok(Math.max(...parts.filter(part => contains(part.p, -7535, 5482.5)).map(part => part.top)) > 48.8, id)
      } else {
        const [x, z, garage, entry] = approaches.get(id)
        const wall = new Wall(b, x, z, x + 0.107, z - Math.sqrt(1 - 0.107 ** 2))
        assert.ok(measuredRoof(lot, ...point(wall, 3, -2)) > terrain.at(x, z) + 5.3, id)
        for (const u of [garage, entry]) {
          for (let j = -3; j <= 28; j++) assert.ok(!solid(point(wall, u, j / 4)), id)
          assert.ok(solid(point(wall, u, -1.55)), id)
        }
        if (id === '0101854') assert.ok(solid(point(wall, 4.5, 6.78)), id)
      }
    }
    assert.deepEqual(...profiles)
  }
})
