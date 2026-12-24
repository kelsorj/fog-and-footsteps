import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'
import { vanNessStops } from '../src/vanNessStops.ts'

const tiles = [-750, -1000]
const centers = [-757.18, -747.24, -741.65, -740.42, -735.77, -725.91]
const mesh = { at: () => 0, box() {}, quad() {} }

test('Six Vallejo shelters hold their stagger and surveyed widths across the streaming boundary', () => {
  const boxes = [], panels = []
  const recording = { at: (_, z) => (z + 750) * 0.056,
    box: (_, ...args) => boxes.push(args), quad: (_, __, ...points) => panels.push(points) }
  for (const z of tiles) {
    const slice = boxes.length
    assert.deepEqual(vanNessStops(recording, z, false, { box: assert.fail }), [])
    for (const [, , v] of boxes.slice(slice)) assert.ok(v >= z && v < z + 250)
  }
  const roofs = boxes.filter(([, , , , , length]) => length === 5.4)
  assert.deepEqual(roofs.map(r => r[2]).sort((a, b) => a - b), centers)
  for (const [x, y, z, width] of roofs) {
    assert.ok(Math.abs(y - recording.at(x, z) - 2.9) < 1e-6)
    assert.equal(width, z === -757.18 ? 2.02 : x < -1173 ? 1.43 : 1.42)
  }
  panels.length = 0
  for (const z of tiles) assert.deepEqual(vanNessStops(recording, z, true), [])
  const folds = panels.filter(([a, b]) => Math.abs(a[0] - b[0]) > 1)
  for (const [x, , z, width] of roofs) {
    const roof = folds.filter(([a]) => Math.abs(a[2] - z) < 2.71 && Math.abs(a[0] - x) < 2)
    assert.ok(roof.length > 0)
    for (const [a, b] of roof) {
      assert.ok(Math.abs((a[0] + b[0]) / 2 - x) < 1e-5)
      assert.ok(Math.abs(Math.abs(a[0] - b[0]) - width) < 1e-5)
    }
    const heights = roof.flat().map(p => p[1])
    assert.ok(Math.min(...heights) > recording.at(x, z) + 2.8)
    assert.ok(Math.max(...heights) < recording.at(x, z) + 3.1)
  }
})

test('Boarding aisles, crossing and ramp mouths pass a walker in both directions while guardrails block traffic', async t => {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => vite.close())
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  await R.init()
  const walker = new Walker(mesh)
  t.after(() => walker.world.free())
  // Isolate the furniture from the road mesh with a level test deck.
  walker.box(-1173, -0.1, -740, 40, 0.48, 60)
  const blocks = tiles.flatMap(z => vanNessStops(mesh, z, true, walker))
  for (const [x, z, dx, dz, distance] of [
    [-1177.6, -718, 0, -1, 43], [-1169.03, -718, 0, -1, 43], [-1186, -719.1, 1, 0, 24],
  ]) {
    for (const sign of [1, -1]) {
      const start = sign === 1 ? 0 : distance
      walker.spawn(x + dx * start, z + dz * start)
      const goalX = x + dx * (distance - start), goalZ = z + dz * (distance - start)
      for (let i = 0; i < distance * 24; i++) {
        walker.tick(dx * sign, dz * sign, 3)
        if (Math.hypot(walker.position.x - goalX, walker.position.z - goalZ) < 0.03) break
      }
      assert.ok(Math.hypot(walker.position.x - goalX, walker.position.z - goalZ) < 0.03,
        JSON.stringify({goalX, goalZ, position: walker.position}))
    }
  }
  for (const z of [-756, -750, -729, -722]) {
    for (const [rail, sign] of [[-1179.42, 1], [-1167.24, -1]]) {
      walker.spawn(rail - sign, z)
      for (let i = 0; i < 50; i++) walker.tick(sign, 0, 3)
      assert.ok((rail - walker.position.x) * sign > 0.31)
    }
  }
  for (const block of blocks) walker.world.removeCollider(block, false)
  assert.equal(walker.world.colliders.len(), 2)
})
