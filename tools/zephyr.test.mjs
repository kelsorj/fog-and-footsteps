import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'
import * as R from '@dimforge/rapier3d-compat'

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))

test('Zephyr keeps the garden, low roofs and drive separate at both levels of detail', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation } = await server.ssrLoadModule('/src/geometry.ts')
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  const { zephyr } = await server.ssrLoadModule('/src/zephyr.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(bytes.buffer), (x) => x / 100),
  )
  await R.init()
  const player = new Walker(terrain)
  t.after(() => player.world.free())
  const lots = read('-1_-8').b
  const hotel = lots.find((b) => b.id === '0000090')
  const garden = lots.find((b) => b.id === '0016004')
  for (const near of [false, true]) {
    const batch = new Batch(terrain, {})
    for (const lot of [hotel, garden]) {
      assert.equal(zephyr(batch, { ...lot, p: lot.p.slice(1) }, near, []), undefined)
      assert.equal(zephyr(batch, { ...lot, p: [[0, 0], ...lot.p.slice(1)] }, near, []), undefined)
      const parts = zephyr(batch, lot, near, [])
      for (const part of parts) {
        assert.ok(part.top > part.base)
        if (near) player.wall(part.p, part.base, part.top)
      }
    }
    for (const group of batch.surfaces.values()) assert.ok(group.xyz.every(Number.isFinite))
    for (const group of batch.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
    for (const [x, z, h] of [
      [-110, -1820, 15.94],
      [-65, -1820, 15.94],
      [-21, -1820, 15.94],
      [-21, -1847, 11.65],
      [-15, -1853, hotel.base],
      [-91, -1818, hotel.base],
      [-91, -1797, hotel.base],
      [-118, -1841, 7.32],
      [-129, -1809, 7.32],
      [-52, -1800, hotel.base],
      [-52, -1776, 15.94],
      [-40, -1800, 7.46],
    ]) {
      assert.equal(measuredRoof(hotel, x, z), h)
    }
    assert.equal(measuredRoof(garden, -91, -1797), 7.21)
  }
  player.box(-50, 2.9, -1795, 80, 1, 100)
  for (const [x, stop] of [
    [-52, -1825],
    [-48, -1794],
    [-60, -1771.35],
    [-73, -1771.35],
  ]) {
    player.spawn(x, -1765)
    for (let i = 0; i < 1080; i++) player.tick(0, -1, 4)
    assert.ok(Math.abs(player.position.z - stop) < 0.65, x + ' stopped at ' + player.position.z)
    assert.ok(player.grounded)
  }
})
