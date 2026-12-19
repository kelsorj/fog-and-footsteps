import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'
import * as R from '@dimforge/rapier3d-compat'

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))

test('Judah landmarks retain surveyed heights and all three portals are reachable uphill', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation } = await server.ssrLoadModule('/src/geometry.ts')
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  const { judahBuilding, judahPalm } = await server.ssrLoadModule('/src/judah.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(bytes.buffer), (x) => x / 100),
  )
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  await R.init()
  const player = new Walker(terrain)
  t.after(() => player.world.free())
  const colliders = []
  const building = (tile, id) => read(tile).b.find((b) => b.id === id)
  const church = building('-24_9', '0000934')
  const lots = [church, building('-34_8', '0007718'), building('-23_9', '0014899')]
  const dx = 0.9948,
    dz = 0.102
  function pt(u, v) {
    return [-5885.06 + dx * u - dz * v, 2426.665 + dz * u + dx * v]
  }
  for (const near of [false, true]) {
    for (const lot of lots) {
      const batch = new Batch(terrain, {})
      const build = (item) =>
        judahBuilding(batch, item, near, [], near ? { walker: player, colliders } : undefined)
      assert.equal(build({ ...lot, p: lot.p.slice(1) }), undefined)
      assert.equal(build({ ...lot, p: [[0, 0], ...lot.p.slice(1)] }), undefined)
      const parts = build(lot)
      assert.ok(parts.length > 0)
      for (const group of batch.surfaces.values()) assert.ok(group.xyz.every(Number.isFinite))
      for (const group of batch.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
      for (const part of parts) {
        assert.ok(part.top > part.base)
        if (near && lot === church) player.wall(part.p, part.base, part.top)
      }
      if (lot !== church)
        assert.equal(Math.max(...parts.map((p) => p.top)), lot.id === '0007718' ? 47.2 : 96.7)
    }
    for (const [u, v, top] of [
      [-10.8, -9.5, 129.67],
      [10.8, -9.5, 130.72],
      [0, -50.4, 117],
      [0, -24, 106.97],
    ]) {
      assert.ok(Math.abs(measuredRoof(church, ...pt(u, v)) - top) < 0.01)
    }
    assert.equal(colliders.length, near ? 3 : 0)
  }
  assert.ok(judahPalm(-5870.3, 2431.3))
  assert.ok(!judahPalm(-5870.3, 2431.4))
  for (const u of [-10.78, 0, 10.78]) {
    const [x, z] = pt(u, 0)
    const ground = terrain.at(...pt(u, 2.45))
    player.box(x, ground - 0.5, z, 5, 1, 11, -Math.atan2(dz, dx))
    player.spawn(...pt(u, 2.45))
    const distance = () => (player.position.z - z) * dx - (player.position.x - x) * dz
    for (let i = 0; i < 176; i++) player.tick(dz, -dx, 2.73)
    assert.ok(distance() < -3 && distance() > -3.52, 'stopped at portal ' + u)
    assert.ok(Math.abs(player.position.y - 0.88 - 82.96) < 0.12, 'top tread ' + u)
    for (let i = 0; i < 176; i++) player.tick(-dz, dx, 2.73)
    assert.ok(distance() > 2.4)
    assert.ok(Math.abs(player.position.y - 0.88 - ground) < 0.06, 'sidewalk ' + u)
  }
})
