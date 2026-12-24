import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'
import { StreetDetail } from '../src/streetDetail.ts'
import { curbMesh } from '../src/curbs.ts'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))

test('The gate apron and Vallejo turnaround never create car routes through the steps', () => {
  const detail = new StreetDetail(read('street-detail'), {})
  const key = '-13_-3', source = read(key).r
  const { roads, details } = detail.tile(key, source)
  const routed = detail.routes(key, source)
  const extra = roads.filter(([name, , , lanes]) => ['Vallejo', 'Broadway'].includes(name) && lanes === 1)
  assert.equal(extra.length, 2)
  for (const [, , p] of extra) assert.ok(!routed.some(([, , r]) => r.join() === p.join()))
  assert.equal(detail.tile(key, source).roads.length, roads.length)
  assert.ok(!roads.some(([name, , p]) => name === 'Lyon' && p.some(([, z]) => z < -603 && z > -750)))
  const mesh = curbMesh(-3250, -750, roads, details, () => {}, () => 0)
  // West edges at the approach and on either side of the flat end.
  const pts = mesh.gutter.map((i) => [mesh.positions[3 * i], mesh.positions[3 * i + 2]])
  function west(z) {
    const candidates = pts.filter(([a, c]) => a < -3220 && Math.abs(c - z) <= 0.55)
    assert.ok(candidates.length > 0)
    return Math.min(...candidates.map(([a]) => a))
  }
  for (const z of [-709, -707, -705]) assert.ok(Math.abs(west(z) + 3229.23) < 0.3)
  assert.ok(Math.abs(west(-601) + 3238.13) < 0.5)
})

test('The gate and bank block entry without closing either sidewalk and unload with the tile', async (t) => {
  const server = await createServer({
    configFile: false, server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation } = await server.ssrLoadModule('/src/geometry.ts')
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  const { lyonGates } = await server.ssrLoadModule('/src/lyonGates.ts')
  const [ox, oz, stride] = read('index').grid
  const grid = new Int16Array(new Uint8Array(readFileSync('public/world/relief.bin')).buffer)
  const values = new Float32Array(16 * 33)
  for (let i = 0; i < values.length; i++) {
    const x = (-3270 - ox) / 5 + i % 16, z = (-730 - oz) / 5 + Math.floor(i / 16)
    values[i] = grid[z * stride + x] / 100
  }
  const terrain = new Elevation([-3270, -730, 16, 33, 5], values)
  await R.init()
  const walker = new Walker(terrain)
  t.after(() => walker.world.free())
  const parts = lyonGates(new Batch(terrain, {}), walker)
  walker.world.step()
  const ray = (x, z, len) => walker.world.castRay(new R.Ray(
    { x, y: terrain.at(x, z) + 0.8, z }, { x: -1, y: 0, z: 0 },
  ), len, true)
  for (const z of [-600.59, -604.4, -596.8, -608, -594]) {
    assert.ok(ray(-3236, z, 4), 'no barrier at ' + z)
    assert.equal(ray(-3236, z, 2.5), null)
  }
  assert.ok(ray(-3232, -707, 4))
  assert.equal(ray(-3232, -707, 3), null)
  for (const part of parts) walker.world.removeCollider(part, false)
  walker.world.step()
  assert.equal(ray(-3236, -600.59, 4), null)
  assert.equal(ray(-3232, -707, 4), null)
})
