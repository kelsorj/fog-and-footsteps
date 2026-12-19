import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'
import * as R from '@dimforge/rapier3d-compat'

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))

test('The Third Street shelter has a walkable deck in both directions and clears the T tracks', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation } = await server.ssrLoadModule('/src/geometry.ts')
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  const { thirdPlatform, boardingHeight } = await server.ssrLoadModule('/src/thirdPlatform.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(bytes.buffer), (x) => x / 100),
  )
  const lot = read('1_28').b.find((b) => b.id === '0163788')
  await R.init()
  const player = new Walker(terrain)
  t.after(() => player.world.free())
  player.at = (x, z) => boardingHeight(terrain, x, z) ?? terrain.at(x, z)
  const b = new Batch(terrain, {})
  assert.equal(thirdPlatform(b, { ...lot, p: lot.p.slice(1) }, player), undefined)
  const solids = thirdPlatform(b, lot, player)
  assert.ok(solids.length > 0)
  const len = Math.hypot(-20.01, 43.78),
    dx = -20.01 / len,
    dz = 43.78 / len
  function pt(u, v = -1) {
    return [372.99 + dx * u - dz * v, 7049.25 + dz * u + dx * v]
  }
  for (const s of [1, -1]) {
    player.spawn(...pt(s > 0 ? 1 : len - 1))
    for (let i = 0; i < 584; i++) {
      player.tick(s * dx, s * dz, 4.7)
      const { x, z, y } = player.position
      assert.ok(Math.abs(y - player.at(x, z) - 0.88) < 0.12, 'walking at ' + [x, z, y])
    }
    const u = (player.position.x - 372.99) * dx + (player.position.z - 7049.25) * dz
    assert.ok(s > 0 ? u > 45 : u < 3, 'end ramp ' + u)
  }
  const tracks = read('railways').paths.filter((r) => [61558601, 160842750].includes(r[3]))
  assert.equal(tracks.length, 2)
  for (const [, , path] of tracks)
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        [a, c] = path[i]
      const steps = Math.ceil(Math.hypot(x - a, z - c) * 5)
      for (let j = 0; j <= steps; j++) {
        const px = x + ((a - x) * j) / steps,
          pz = z + ((c - z) * j) / steps
        const u = (px - 372.99) * dx + (pz - 7049.25) * dz
        if (u < 0 || u > len) continue
        assert.equal(boardingHeight(terrain, px, pz), undefined)
        const center = { x: px, y: terrain.at(px, pz) + 0.72, z: pz }
        for (const box of solids) {
          const q = box.projectPoint(center, true).point
          assert.ok(Math.hypot(q.x - px, q.y - center.y, q.z - pz) > 1.45)
        }
        assert.ok((pz - 7049.25) * dx - (px - 372.99) * dz + 0.11 > 1.48)
      }
    }
})
