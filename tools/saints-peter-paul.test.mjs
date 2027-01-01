import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import * as T from 'three'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const feet = 0.3048
const tile = '0_-5'

async function load(t) {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const geometry = await server.ssrLoadModule('/src/geometry.ts')
  const church = await server.ssrLoadModule('/src/saintsPeterPaul.ts')
  const index = read('index')
  const raw = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new geometry.Elevation(index.grid, Float32Array.from(new Int16Array(raw.buffer), (x) => x / 100))
  return { server, index, terrain, ...geometry, ...church }
}
function triangles(group) {
  let count = 0
  group.traverse((mesh) => {
    if (mesh.isMesh) count += (mesh.geometry.index.count / 3) * (mesh.isInstancedMesh ? mesh.count : 1)
  })
  return count
}

test('Saints Peter and Paul keeps its surveyed plan, 191 ft spires and south front', async (t) => {
  const { terrain, contains, saintsPeterPaul: site, spires } = await load(t)
  // The baked footprint stays in the tile. It is only left out when the tile is read.
  const lot = read(tile).b.find((b) => b.id === site.lot)
  assert.equal(lot.p.length, 12)
  const xs = lot.p.map((p) => p[0]),
    zs = lot.p.map((p) => p[1])

  // 100 ft wide, 160 ft long and 191 ft to the tops of the crosses (parish history).
  assert.ok(Math.abs(site.half * 2 - 100 * feet) < 0.3)
  assert.ok(Math.abs(site.front - site.back - 160 * feet) < 0.3)
  assert.ok(Math.abs(site.peak - site.street - 191 * feet) < 0.3)
  assert.ok(Math.abs(terrain.at(site.axis, site.front + 1) - site.street) < 0.3)
  // The false gable stands between the tower cornices and the belfries.
  assert.ok(site.roof < site.cornice && site.cornice < site.gable && site.gable < site.peak - 25)

  // Two towers, 20.7 m apart about the nave axis, both on the old footprint.
  assert.equal(spires.length, 2)
  const [west, east] = spires
  assert.ok(Math.abs(east[0] - west[0] - 20.7) < 0.01)
  assert.ok(Math.abs((east[0] + west[0]) / 2 - site.axis) < 0.01)
  for (const [x, y, z] of spires) {
    assert.equal(y, site.peak)
    assert.equal(z, site.towerZ)
    assert.ok(contains(lot.p, x, z))
    // Lidar tower axes: west (66.5, -1041.3), east (87.2, -1041.4).
    assert.ok(Math.abs(z + 1041.35) < 0.1)
  }
  assert.ok(Math.abs(west[0] - 66.5) < 0.05 && Math.abs(east[0] - 87.2) < 0.05)

  // The front faces Filbert Street and Washington Square, to the south.
  assert.ok(site.front > site.back && site.front > site.towerZ)
  assert.ok(Math.abs(site.front - Math.max(...zs)) < 1.3)
  assert.ok(Math.abs(site.back - Math.min(...zs)) < 0.2)
  assert.ok(Math.abs(site.axis + site.half - Math.max(...xs)) < 0.5)
  // Rectory and northwest wing share the footprint to the west of the nave.
  assert.ok(Math.min(...xs) < site.axis - site.half - 15)
})

test('Saints Peter and Paul stays within the lot, the landmark budget and its colliders', async (t) => {
  const { server, terrain, Batch, contains, saintsPeterPaul: site, spires, buildSaintsPeterPaul } = await load(t)
  const { buildCathedral } = await server.ssrLoadModule('/src/cathedral.ts')
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  const lot = read(tile).b.find((b) => b.id === site.lot)

  const batch = new Batch(terrain, {})
  const lots = []
  buildSaintsPeterPaul(batch, lots)
  const group = new T.Group()
  batch.build(group)
  group.updateMatrixWorld(true)
  const box = new T.Box3().setFromObject(group)
  // Nothing rises above the crosses. Only the sanctuary wall, corbels and eaves pass the footprint.
  assert.ok(Math.abs(box.max.y - site.peak) < 0.01)
  const xs = lot.p.map((p) => p[0]),
    zs = lot.p.map((p) => p[1])
  assert.ok(box.min.x > Math.min(...xs) - 0.6 && box.max.x < Math.max(...xs) + 0.6)
  assert.ok(box.min.z > Math.min(...zs) - 2.1 && box.max.z < Math.max(...zs) + 1.6)
  assert.ok(box.min.y < terrain.at(site.axis - site.half, site.front) - 1)

  // Comparable to St Mary's Cathedral, built the same way.
  const other = new T.Group()
  const second = new Batch(terrain, {})
  buildCathedral(second, [])
  second.build(other)
  const count = triangles(group)
  assert.ok(count > 8000 && count < 26000, 'triangles ' + count)
  assert.ok(count < triangles(other) * 1.6, 'cathedral ' + triangles(other))

  // Collision lots replace the generic footprint and load with the same tile.
  assert.ok(lots.length >= 8)
  for (const { id, p, base, top } of lots) {
    assert.ok(id.startsWith('central-saints-peter-paul-'))
    assert.equal(Math.floor(p[0][0] / 250) + '_' + Math.floor(p[0][1] / 250), tile)
    assert.ok(top > base && top <= site.peak)
  }
  const roof = (x, z) => Math.max(0, ...lots.filter((b) => contains(b.p, x, z)).map((b) => b.top))
  for (const [x, y, z] of spires) assert.equal(roof(x, z), y)
  assert.ok(Math.abs(roof(site.axis, site.front - 20) - 47.4) < 0.01)
  assert.ok(roof(51, -1046) > 35 && roof(51, -1046) < 40)
  // The sunken court behind the rectory, the schoolyard and the sidewalk stay open.
  assert.equal(roof(55, -1066), 0)
  assert.equal(roof(46, -1066), 0)
  assert.equal(roof(site.axis, site.front + 1), 0)

  await R.init()
  const walker = new Walker(terrain)
  t.after(() => walker.world.free())
  for (const b of lots) walker.wall(b.p, b.base - 4, b.top)
  for (const [x, stop] of [
    [site.axis, site.front],
    [51, -1037],
  ]) {
    const ground = terrain.at(x, stop + 6)
    walker.at = () => ground
    const floor = walker.box(x, ground - 0.5, stop + 3, 6, 1, 12)
    walker.spawn(x, stop + 6)
    for (let i = 0; i < 360; i++) walker.tick(0, -1, 3)
    assert.ok(walker.position.z > stop + 0.25 && walker.position.z < stop + 0.6, String(walker.position.z))
    walker.world.removeCollider(floor, false)
  }
})

test('Saints Peter and Paul hides one far-view box and has a route from the square', async (t) => {
  const { index, saintsPeterPaul: site, spires, churchProxy } = await load(t)
  const data = new Uint16Array(new Uint8Array(readFileSync('public/world/skyline.bin')).buffer)
  const lots = read(tile).b
  let cursor = 2 + data[1],
    hidden = 0
  for (const [i, key] of [...index.tiles, 'district'].entries()) {
    for (let j = 0; j < data[i + 2]; j++, cursor += 7) {
      const x = index.grid[0] + data[cursor] / 4,
        z = index.grid[1] + data[cursor + 1] / 4
      if (!churchProxy(x, z)) continue
      hidden++
      assert.equal(key, tile)
      assert.equal(lots[j].id, site.lot)
      assert.deepEqual([x, z], site.proxy)
    }
  }
  assert.equal(cursor, data.length)
  assert.equal(hidden, 1)

  const source = (name) => readFileSync('src/' + name + '.ts', 'utf8')
  assert.match(source('world'), new RegExp(`if \\(lot\\.id === '${site.lot}'\\) return \\[\\]`))
  assert.match(source('downtown'), /build\(saintsPeterPaul\.name, \(b\) => buildSaintsPeterPaul\(b, lots\)\)/)
  assert.match(source('overview'), /churchProxy\(x, z\) \|\|/)
  const route = source('main').match(
    /'saints-peter-paul',\s*\{ name: '([^']+)', x: (-?[\d.]+), z: (-?[\d.]+), yaw: (-?[\d.]+), pitch: ([\d.]+), zoom: 0 \}/,
  )
  assert.ok(route)
  assert.equal(route[1], site.name)
  const [x, z, yaw, pitch] = route.slice(2).map(Number)
  // Inside Washington Square, facing the portal, with both crosses in a 63 degree frame.
  assert.ok(x > 5 && x < 138 && z > -1020 && z < -927)
  assert.ok(Math.abs(yaw - Math.atan2(site.front - z, site.axis - x)) < 0.05)
  for (const [a, y, c] of spires) {
    const rise = Math.atan2(y - site.street - 1.6, Math.hypot(a - x, c - z))
    assert.ok(rise < pitch + (31.5 * Math.PI) / 180 && rise > pitch)
    assert.ok(Math.abs(Math.atan2(c - z, a - x) - yaw) < 0.4)
  }
})
