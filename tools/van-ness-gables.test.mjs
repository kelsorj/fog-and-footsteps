import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const lotsInTiles = JSON.parse(readFileSync('public/world/-5_-3.json')).b
const lot = lotsInTiles.find((item) => item.id === '0013595')
let server, Batch, terrain, vanNessGables, measuredRoof
before(async () => {
  server = await createServer({
    configFile: false,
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

  vanNessGables = (await server.ssrLoadModule('/src/vanNessGables.ts')).vanNessGables
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())

test('Van Ness twin gables keep the measured ridges close to the street and the flat roof behind them', () => {
  const batch = new Batch(terrain, {})
  for (const change of [{ id: '0007417' }, { p: lot.p.slice(1) }, { p: lot.p.map(([x,z]) => [x + 1,z]) }])
    assert.equal(vanNessGables(batch, { ...lot, ...change }, true), undefined)
  assert.equal(batch.instances.size + batch.surfaces.size, 0)
  const before = structuredClone(lot)
  const parts = vanNessGables(batch, lot, false)
  assert.deepEqual(vanNessGables(new Batch(terrain, {}), lot, true), parts)
  assert.deepEqual(lot, before)
  for (const part of parts.slice(0, 2))
    for (const v of lot.p.slice(2)) assert.ok(part.p.includes(v))
  for (const z of [-558.3, -553.7]) {
    assert.equal(measuredRoof(lot, -1154, z), 59.65)
    assert.equal(measuredRoof(lot, -1148, z), 56.28)
    assert.equal(measuredRoof(lot, -1156.4, z), lot.base)
  }
  assert.equal(measuredRoof(lot, -1154, -555.85), 56.28)
})

test('The east walk clears the former obstruction and the door is reachable between planters', async t => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const w = new Walker(terrain)
  t.after(() => w.world.free())
  const patch = new PlaneGeometry(20, 30, 4, 6).rotateX(-Math.PI / 2).translate(-1155, 0, -556)
  const v = patch.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  w.ground(new Mesh(patch))
  for (const part of vanNessGables(new Batch(terrain, {}), lot, true))
    w.wall(part.p, part.base, part.top)
  for (const x of [-1157.1, -1156.45, -1155.95]) {
    for (const [z, dir] of [[-564, 1], [-548, -1]]) {
      w.spawn(x, z)
      for (let i = 0; i < 320; i++) w.tick(0, dir, 3)
      assert.ok((w.position.z - z) * dir > 15, JSON.stringify(w.position))
      assert.ok(Math.abs(w.position.x - x) < 0.09)
    }
  }
  for (const [z, wall] of [[-556.05, -1153.98], [-558.31, -1155.34], [-553.73, -1155.34]]) {
    w.spawn(-1157.1, z)
    for (let i = 0; i < 180; i++) w.tick(1, 0, 1.8)
    assert.ok(Math.abs(w.position.x - wall + 0.332) < 0.035, JSON.stringify(w.position))
    for (let i = 0; i < 115; i++) w.tick(-1, 0, 1.8)
    assert.ok(w.position.x < -1157)
  }
})
