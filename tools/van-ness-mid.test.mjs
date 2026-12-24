import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const lotsInTiles = JSON.parse(readFileSync('public/world/-5_-3.json')).b
const lot = lotsInTiles.find((item) => item.id === '0007417')
let server, Batch, terrain, vanNessMid, measuredRoof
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

  vanNessMid = (await server.ssrLoadModule('/src/vanNessMid.ts')).vanNessMid
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())

test('Only the surveyed apartment frontage is replaced, at either viewing distance', () => {
  const b = new Batch(terrain, {})
  for (const changes of [
    { id: '0013595' },
    { p: lot.p.slice(1) },
    { p: lot.p.map(([x, z]) => [x + 0.1, z]) },
  ])
    assert.equal(vanNessMid(b, { ...lot, ...changes }, true), undefined)
  assert.equal(b.instances.size + b.surfaces.size, 0)

  const original = structuredClone(lot)
  const parts = vanNessMid(b, lot, false)
  assert.deepEqual(vanNessMid(new Batch(terrain, {}), lot, true), parts)
  assert.deepEqual(lot, original)
  const [ground, upper, ...bays] = parts
  for (const part of [ground, upper]) {
    for (const v of [...lot.p.slice(0, 25), ...lot.p.slice(27)]) assert.ok(part.p.includes(v))
    assert.equal(Math.min(...part.p.map(([x]) => x)), -1155.02)
  }
  assert.equal(ground.top, upper.base)
  assert.equal(bays.length, 2)
  for (const { p, base } of bays) {
    assert.ok(p.some(([x]) => x < -1155.8))
    for (const [x, z] of p) assert.ok(base > terrain.at(x, z) + 2.5)
  }
  for (const [x, z] of [[-1152, -544], [-1121, -545], [-1155.4, -549.6], [-1155.4, -539.4]])
    assert.equal(measuredRoof(lot, x, z), 64.8)
  assert.equal(measuredRoof(lot, -1157.1, -551.2), lot.base)
})

test('Both tight lines clear the old Van Ness corner, and the steps reach the recessed entrance', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const w = new Walker(terrain)
  t.after(() => w.world.free())
  const patch = new PlaneGeometry(20, 30, 4, 6).rotateX(-Math.PI / 2).translate(-1155, 0, -545)
  const v = patch.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  w.ground(new Mesh(patch))
  const access = { walker: w, colliders: [] }
  for (const part of vanNessMid(new Batch(terrain, {}), lot, true, access))
    w.wall(part.p, part.base, part.top)

  for (const x of [-1157.8, -1157.45, -1157.1, -1156.1]) {
    for (const [z, dir] of [[-555, 1], [-534, -1]]) {
      w.spawn(x, z)
      for (let i = 0; i < 440; i++) w.tick(0, dir, 3)
      assert.ok((w.position.z - z) * dir > 20.9, [x, z, w.position.z].join(','))
      assert.ok(Math.abs(w.position.x - x) < 0.08)
    }
  }

  for (const [z, wall] of [[-550.25, -1155.02], [-543.38, -1153.09], [-540.1, -1155.02]]) {
    w.spawn(-1157.1, z)
    const start = w.position.y
    for (let i = 0; i < 190; i++) w.tick(1, 0, 1.8)
    const gap = wall - w.position.x
    assert.ok(gap > 0.30 && gap < 0.36, [z, gap].join(','))
    if (z === -543.38) assert.ok(w.position.y - start > 0.72)
    for (let i = 0; i < 140; i++) w.tick(-1, 0, 1.8)
    assert.ok(w.position.x < -1157)
    assert.ok(Math.abs(start - w.position.y) < 0.12)
  }
  assert.equal(access.colliders.length, 1)
  for (const collider of access.colliders) w.world.removeCollider(collider, false)
})
