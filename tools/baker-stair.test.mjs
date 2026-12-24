import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const tile = JSON.parse(readFileSync('public/world/-13_-3.json'))
const planting = JSON.parse(readFileSync('public/world/planting.json'))
const west = -3092.84,
  east = -3078.23
let server, Batch, Walker, bakerStair, bakerTree, bakerHeight, gradeBaker, terrain, trees
before(async () => {
  server = await createServer({
    configFile: false,
    plugins: [
      {
        name: 'headless-tree-shadows',
        load(id) {
          if (id.endsWith('/src/streets.ts')) return 'export function shadow() {}'
        },
      },
    ],
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  const geometry = await server.ssrLoadModule('/src/geometry.ts')
  Batch = geometry.Batch
  const { grid } = JSON.parse(readFileSync('public/world/index.json'))
  const raw = readFileSync('public/world/relief.bin')
  terrain = new geometry.Elevation(
    grid,
    Float32Array.from(new Int16Array(raw.buffer, raw.byteOffset, raw.length / 2), (v) => v / 100),
  )
  ;({ bakerStair, bakerTree, bakerHeight, gradeBaker } = await server.ssrLoadModule('/src/bakerStair.ts'))
  ;({ Walker } = await server.ssrLoadModule('/src/physics.ts'))
  const { streetTrees } = await server.ssrLoadModule('/src/planting.ts')
  trees = streetTrees(planting, '-13_-3', tile.t)
  await R.init()
  const saved = terrain.at(-3097.08, -697.36)
  gradeBaker(terrain)
  assert.equal(terrain.at(-3097.08, -697.36), saved)
})
after(() => server.close())

test('Concrete west walk widens after 95 steps and east crosses the garage after 52 of 202 steps', () => {
  const b = new Batch(terrain, {})
  const treads = []
  const quad = b.quad.bind(b)
  b.quad = (...p) => {
    const [, , a, c, d, e] = p
    if (Math.abs(c[2] - a[2] - 0.035) < 1e-5 && a[1] === d[1]) treads.push([(a[0] + e[0]) / 2, a[1], a[2]])
    quad(...p)
  }
  assert.deepEqual(bakerStair(b), [])
  assert.equal(treads.filter(([x]) => x === west).length, 95)
  assert.equal(treads.filter(([x, , z]) => x === east && z < -674.1).length, 52)
  assert.equal(treads.filter(([x, , z]) => x === east && z > -670.8).length, 150)
  assert.equal(treads.length, 297)
  for (const [x, y, z] of treads) {
    const h = bakerHeight(x, z)
    assert.ok(y > h && y - h < 0.175)
    assert.ok(y > terrain.at(x, z))
  }
  assert.equal(bakerHeight(-3093.91, -656), undefined)
  assert.ok(bakerHeight(-3093.91, -653) > 84)
  assert.equal(bakerHeight(-3080, -674.5), undefined)
  assert.ok(Math.abs(bakerHeight(-3080, -672.4) - 77.66) < 0.02)
  for (let x = -3082.5; x < -3076; x += 0.2)
    assert.equal(bakerHeight(x, -672.4), bakerHeight(east, -672.4))
  assert.equal(bakerHeight(-3084.84, -684), undefined)
  assert.equal(bakerHeight(-3097.08, -696.8), undefined)
  assert.equal(bakerHeight(east, -609.7), undefined)
  for (const s of b.surfaces.values()) assert.ok([s.xyz, s.uv, s.rgb].every((a) => a.every(Number.isFinite)))
  for (const s of b.instances.values()) assert.ok(s.matrices.every(Number.isFinite))
})

test('The driveway, Vallejo crossing and both walk lines stay free of tree trunks', () => {
  const revised = trees.map(bakerTree)
  assert.equal(new Set(revised.map(String)).size, trees.length)
  for (const [x, z] of revised) {
    if (z < -698 || z > -611) continue
    for (const center of [west, east]) {
      assert.ok(Math.abs(x - center) > 1.04, [x, z].join(','))
      assert.equal(bakerHeight(x, z), undefined, [x, z].join(','))
    }
  }
  assert.deepEqual(bakerTree([-3092.95, -697.35]), [-3092.95, -697.35])
  assert.deepEqual(bakerTree([-3085, -625]), [-3085, -625])
})

test('The walking planes stay above the ground grid and unload with the tile', (t) => {
  const w = new Walker(terrain)
  t.after(() => w.world.free())
  const parts = bakerStair(new Batch(terrain, {}), w)
  w.world.step()
  for (const [x, start] of [
    [west, -696.04],
    [east, -697.22],
  ]) {
    for (let z = start; z < -610.15; z += 0.125) {
      for (const u of [x - 0.61, x, x + 0.61]) {
        const h = bakerHeight(u, z)
        const ray = new R.Ray({ x: u, y: 110, z }, { x: 0, y: -1, z: 0 })
        const hit = w.world.castRay(ray, 55, true)
        assert.ok(hit, [x, z].join(','))
        assert.ok(Math.abs(110 - hit.timeOfImpact - h) < 0.002)
        assert.ok(h >= terrain.at(u, z) - 0.003, [u, z, h, terrain.at(u, z)].join(','))
      }
    }
  }
  for (const collider of parts) w.world.removeCollider(collider, false)
  assert.equal(w.world.colliders.len(), 1)
})

test('Walk and run continuously from Vallejo to Broadway and back on each stair', (t) => {
  const w = new Walker(terrain)
  t.after(() => w.world.free())
  const b = new Batch(terrain, {})
  bakerStair(b, w)
  w.at = (x, z) => bakerHeight(x, z) ?? terrain.at(x, z)
  const ground = new PlaneGeometry(35, 100, 7, 20).rotateX(-Math.PI / 2).translate(-3087.5, 0, -655)
  const p = ground.getAttribute('position')
  for (let i = 0; i < p.count; i++) p.setY(i, terrain.at(p.getX(i), p.getZ(i)))
  w.ground(new Mesh(ground))
  for (const [x, z] of trees.map(bakerTree))
    if (x > -3097 && x < -3075 && z >= -701 && z <= -607) w.box(x, terrain.at(x, z) + 2, z, 0.48, 5, 0.48)
  for (const x of [west, east])
    for (const speed of [2.85, 5.6]) {
      w.spawn(x, -698.3)
      for (const direction of [1, -1]) {
        const target = direction === 1 ? -609.6 : -698.3
        for (let j = 0; j < 2500 && direction * (target - w.position.z) > 0; j++) {
          w.tick(0, direction, speed)
          const { x: u, y, z } = w.position
          const h = w.at(u, z)
          assert.ok(y - h > 0.83 && y - h < 1.04, [x, speed, direction, z, y - h].join(','))
        }
        assert.ok(Math.abs(w.position.z - target) < 0.14, [x, direction, ...w.position.toArray()].join(','))
        assert.ok(Math.abs(w.position.x - x) < 0.35)
      }
    }
})

test('Vallejo ends at the Baker parking apron with a narrow private drive and no through traffic', async () => {
  const { StreetDetail } = await import('../src/streetDetail.ts')
  const detail = new StreetDetail(JSON.parse(readFileSync('public/world/street-detail.json')), {})
  const key = '-13_-3'
  const baker = ([name, , p]) => name === 'Baker' && p.some(([, z]) => z > -703 && z < -677)
  assert.equal(tile.r.filter(baker).length, 2) // Both source segments meet at the driveway.
  assert.equal(detail.routes(key, tile.r).filter(baker).length, 0)
  const local = detail.tile(key, tile.r).roads.filter(baker)
  assert.deepEqual(local.map(([, w, , , kind]) => [w, kind]), [[9, 'apron'], [3.4, 'driveway']])
  const traffic = JSON.parse(readFileSync('public/world/car-roads.json'))
  assert.ok(!traffic.some(([id]) => id === 2628000))
  assert.ok(detail.routes(key, tile.r).some(([name, w, p]) =>
    name === 'Baker' && w === 11.81 && p[0][1] === -707.23))
})
