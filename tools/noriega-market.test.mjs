import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { gunzipSync } from 'node:zlib'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))

test('Noriega market ramp reaches the roof, street obstructions stay clear and canopies stay open', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  const { noriegaMarket } = await server.ssrLoadModule('/src/noriegaMarket.ts')
  const { measuredHeight, measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const index = read('index')
  const raw = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(index.grid, Float32Array.from(new Int16Array(raw.buffer), x => x / 100))
  const samples = JSON.parse(gunzipSync(readFileSync('public/audit/lidar.json.gz')))
  const skyline = new Uint16Array(new Uint8Array(readFileSync('public/world/skyline.bin')).buffer)
  await R.init()
  const walker = new Walker(terrain)
  t.after(() => walker.world.free())
  const { clearStreetLot, roadsideCover } = await server.ssrLoadModule('/src/roadsideSites.ts')
  const { thirdPlatform, boardingHeight } = await server.ssrLoadModule('/src/thirdPlatform.ts')
  const batch = new Batch(terrain, {})
  function site(key, id) {
    const lots = read(key).b
    const lot = lots.find(b => b.id === id)
    const offset = skyline.slice(2, 2 + index.tiles.indexOf(key)).reduce((sum, n) => sum + n, 0)
    const k = 2 + skyline[1] + (offset + lots.indexOf(lot)) * 7
    return { lot, height: skyline[k + 4] / 10, middle: skyline[k + 2] / 10 - 10 }
  }

  const { lot, height, middle } = site('-31_12', '0000557')
  assert.ok(Math.abs(middle + height / 2 - 88.53) < 0.08)
  const [, median, , delta] = samples[lot.id]
  assert.ok(Math.abs(92.7 - median - delta) < 0.011)
  assert.ok(Math.abs(lot.base + measuredHeight(lot) - 92.7) < 0.001)
  assert.equal(noriegaMarket(batch, { ...lot, p: lot.p.slice(1) }, true, []), undefined)
  const w = new Wall(batch, ...lot.p[4], ...lot.p[5])
  for (const near of [false, true]) {
    const parts = noriegaMarket(batch, lot, near, [], near ? { walker, colliders: [] } : undefined)
    assert.equal(Math.max(...parts.map(p => p.top)), 92.7)
    if (near) for (const p of parts) walker.wall(p.p, p.base, p.top)
    for (const [u, v, roof] of [[68, -5, 92.7], [30, -25, 88.53], [6, -20, 89.67], [20, -43, 88.53]]) {
      const [x, , z] = w.pt(u, 0, v)
      assert.ok(Math.abs(measuredRoof(lot, x, z) - roof) < 0.01)
    }
  }
  walker.box(...w.pt(81, 84.65, -43), 11, 1, 10, w.yaw)
  const [x, , z] = w.pt(80, 0, -43)
  walker.spawn(x, z)
  function walk(du, dv, n) {
    for (let j = 0; j < n; j++) walker.tick(du * w.dx - dv * w.dz, du * w.dz + dv * w.dx, 3)
    return walker.position
  }
  assert.ok(Math.abs(walk(-1, 0, 1000).y - 89.41) < 0.04, 'ascend the ramp')
  assert.ok(Math.abs(walk(0, 1, 310).y - 89.41) < 0.04, 'turn onto the main deck')
  walk(0, -1, 310)
  const down = walk(1, 0, 1000)
  assert.ok(Math.abs(down.y - 86.03) < 0.05 && Math.hypot(down.x - x, down.z - z) < 1.5, 'return to 30th')

  for (const [key, id] of [['-31_12', '0167994'], ['-22_32', '0168938'], ['-2_11', '0169087'], ['-9_29', '0162981']]) {
    const { lot, height } = site(key, id)
    assert.equal(height, 0)
    assert.equal(clearStreetLot(lot), true)
    assert.equal(clearStreetLot({ ...lot, p: lot.p.slice(1) }), false)
  }
  for (const [key, id, index, v] of [['-3_19', '0173184', 1, -3.28], ['-5_-2', '0175110', 0, 0.6]]) {
    const { lot, height } = site(key, id)
    assert.equal(height, 0)
    assert.equal(roadsideCover(batch, { ...lot, p: lot.p.slice(1) }, true), undefined)
    const edge = new Wall(batch, ...lot.p[index], ...lot.p[index + 1])
    const [x, , z] = edge.pt(1.66, 0, v)
    const ground = terrain.at(x, z)
    const { contains } = await server.ssrLoadModule('/src/geometry.ts')
    for (const near of [true, false]) {
      const cover = roadsideCover(batch, lot, near).filter(p => contains(p.p, x, z))
      assert.ok(cover.length && cover.every(p => p.base > ground + 2.25), id)
    }
  }

  const island = site('2_26', '0152521')
  assert.equal(island.height, 0)
  const solids = thirdPlatform(batch, island.lot, walker)
  const deck = new Wall(batch, 595.29, 6548.73, 574.45, 6594.82)
  walker.at = (x, z) => boardingHeight(terrain, x, z) ?? terrain.at(x, z)
  for (const [u, v, direction] of [[-9, -4.1, 1], [50, -0.92, -1]]) {
    const [x, , z] = deck.pt(u, 0, v)
    walker.spawn(x, z)
    for (let j = 0; j < 970; j++) {
      walker.tick(direction * deck.dx, direction * deck.dz, 3)
      const p = walker.position
      assert.ok(Math.abs(p.y - walker.at(p.x, p.z) - 0.88) < 0.1, 'level boarding surface')
    }
    assert.ok(Math.hypot(walker.position.x - x, walker.position.z - z) > 46, 'walk under the shelter')
  }
  let samplesChecked = 0
  for (const [, , path, id] of read('railways').paths) {
    if (![61558601, 160842750].includes(id)) continue
    for (let j = 1; j < path.length; j++) {
      const segment = new Wall(batch, ...path[j - 1], ...path[j])
      for (let u = 0; u <= segment.len; u += 0.25) {
        const [x, , z] = segment.pt(u, 0)
        if (x < 570 || x > 610 || z < 6537 || z > 6598) continue
        samplesChecked++
        assert.equal(boardingHeight(terrain, x, z), undefined)
        for (const box of solids) {
          const point = box.projectPoint({ x, y: terrain.at(x, z) + 0.72, z }, true).point
          assert.ok(Math.hypot(point.x - x, point.z - z) > 1.45, 'clear both tracks at ' + [x, z])
        }
      }
    }
  }
  assert.ok(samplesChecked > 440)
  for (const { matrices } of batch.instances.values()) assert.ok(matrices.every(Number.isFinite))
  for (const { xyz } of batch.surfaces.values()) assert.ok(xyz.every(Number.isFinite))
})

test('Sidewalk trees stay beside the shelter and pedestrian crossing', async () => {
  const { streetTrees } = await import('../src/planting.ts')
  const plan = read('planting')
  for (const [key, x, z] of [['-3_19', -747.1, 4803.6], ['-31_12', -7603.7, 3082.8]]) {
    const trees = streetTrees(plan, key, read(key).t)
    const distance = Math.min(...trees.map(([a, c]) => Math.hypot(x - a, z - c)))
    assert.ok(distance > 0.75 && distance < 4, 'move the trunk along the curb at ' + key)
  }
})
