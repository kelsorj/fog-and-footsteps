import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import * as T from 'three'
import { createServer } from 'vite'

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))

test('Both BART tracks and the two M-Line crossovers have continuous support above the streets', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation } = await server.ssrLoadModule('/src/geometry.ts')
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  const { mLineBridge, mLineHeight, mLineRoute } = await server.ssrLoadModule('/src/mLine.ts')
  const { RailNetwork, profiles } = await server.ssrLoadModule('/src/railNetwork.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(bytes.buffer), (h) => h / 100),
  )
  const data = read('railways')
  const center = mLineRoute(data)
  assert.equal(mLineRoute({ paths: [] }), undefined)
  assert.equal(mLineHeight(-6000, 8248), undefined)
  assert.equal(mLineHeight(-5300, 4100), undefined)
  await R.init()
  const player = new Walker(terrain)
  t.after(() => player.world.free())
  const scene = new T.Group()
  mLineBridge(new Batch(terrain, {}), scene, data, player)
  player.world.step()
  const deck = scene.getObjectByName('flat').geometry.getAttribute('position')
  assert.ok(deck.count > 10000)
  assert.ok(deck.array.every(Number.isFinite))
  const piers = []
  player.world.forEachCollider((c) => {
    if (c.shapeType() === R.ShapeType.Cuboid && Math.abs(c.halfExtents().x - 0.82) < 0.001)
      piers.push(c.translation())
  })
  assert.equal(piers.length, 43)
  for (const { x, z } of piers) {
    for (const [street, width, line] of read(Math.floor(x / 250) + '_' + Math.floor(z / 250)).r) {
      for (let i = 1; i < line.length; i++) {
        const [a, b] = line[i - 1],
          [u, v] = line[i]
        const dx = u - a,
          dz = v - b
        const fraction = Math.min(1, Math.max(0, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1)))
        assert.ok(
          Math.hypot(a + dx * fraction - x, b + dz * fraction - z) > width / 2 + 1.22,
          street + ' at ' + x,
        )
      }
    }
  }
  let samples = 0
  const crossovers = new Set()
  for (const s of new RailNetwork(data).segments) {
    if (s.kind !== 'bart') continue
    for (let i = 0; i <= s.length; i++) {
      const x = s.a[0] + i * s.dx,
        z = s.a[1] + i * s.dz
      const y = mLineHeight(x, z)
      if (y === undefined) continue
      if (s.role === 'crossover') crossovers.add(s.a.join(','))
      for (const side of [-1, 1]) {
        const w = (side * profiles.bart.width) / 2
        const origin = { x: x - s.dz * w, y: y + 1, z: z + s.dx * w }
        if (origin.x < -5990 || origin.x > -4855) continue
        const hit = player.world.castRay(new R.Ray(origin, { x: 0, y: -1, z: 0 }), 2, true)
        assert.ok(
          hit && Math.abs(origin.y - hit.timeOfImpact - mLineHeight(origin.x, origin.z)) < 0.002,
          'unsupported track edge at ' + [origin.x, origin.z],
        )
        samples++
      }
    }
  }
  assert.ok(samples > 5000)
  assert.equal(crossovers.size, 2)
  for (const d of [4855, 5990]) {
    for (const v of [-3, 0, 3])
      assert.ok(Math.abs(terrain.at(-d, center(d) + v) - mLineHeight(-d, center(d) + v)) < 0.02)
  }
  for (const [d, h] of [
    [5030, 84.9],
    [5276, 95.6],
    [5425, 100.8],
    [5573, 102.7],
    [5864, 99.2],
    [5904, 98.1],
  ]) {
    const z = center(d)
    const y = mLineHeight(-d, z)
    assert.ok(Math.abs(y - h) < 0.4)
    assert.ok(y - player.at(-d, z) > 6.8)
  }
})
