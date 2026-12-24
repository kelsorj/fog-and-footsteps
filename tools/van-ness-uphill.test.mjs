import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const lotsInTiles = JSON.parse(readFileSync('public/world/-5_-3.json')).b
const lot = lotsInTiles.find((b) => b.id === '0003028')
let server, Batch, terrain, pacificNext9, measuredRoof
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

  pacificNext9 = (await server.ssrLoadModule('/src/pacificNext9.ts')).pacificNext9
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())

test('Harris’s awnings leave a through walk at the surveyed Van Ness wall', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const w = new Walker(terrain)
  t.after(() => w.world.free())
  const mesh = new PlaneGeometry(20, 36, 10, 18).rotateX(-Math.PI / 2).translate(-1155, 0, -523)
  const v = mesh.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  w.ground(new Mesh(mesh))
  const parts = pacificNext9(new Batch(terrain, {}), lot, true)
  for (const p of parts) w.wall(p.p, p.base, p.top)
  for (const z of [-531.19, -529.04, -525, -521, -516]) {
    assert.equal(measuredRoof(lot, -1155.05, z), lot.base)
    assert.equal(measuredRoof(lot, -1154.74, z), 61.7)
    w.spawn(-1157.1, z)
    for (let i = 0; i < 145; i++) w.tick(1, 0, 1.8)
    assert.ok(Math.abs(w.position.x + 1154.87 + 0.332) < 0.035, JSON.stringify(w.position))
  }
  // The uphill simulation drifts toward the building on the approach.
  for (const x of [-1157.1, -1156.49, -1155.61]) {
    for (const [z, dir] of [[-538, 1], [-511, -1]]) {
      w.spawn(x, z)
      for (let i = 0; i < 540; i++) w.tick(0, dir, 3)
      assert.ok((w.position.z - z) * dir > 26, JSON.stringify(w.position))
      assert.ok(Math.abs(w.position.x - x) < 0.09)
    }
  }
})
