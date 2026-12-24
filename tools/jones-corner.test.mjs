import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const tile = JSON.parse(readFileSync('public/world/-2_-2.json'))
const lot = tile.b.find((l) => l.id === '0004592')
let server, Batch, terrain, jonesCorner, measuredRoof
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

  jonesCorner = (await server.ssrLoadModule('/src/jonesCorner.ts')).jonesCorner
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())

test('Only the matching corner has suspended bays, a pedestrian setback and separate roofs', () => {
  const batch = new Batch(terrain, {})
  for (const edits of [{ id: '0031827' }, { p: lot.p.slice(1) }, { p: [[0, 0], ...lot.p.slice(1)] }])
    assert.equal(jonesCorner(batch, { ...lot, ...edits }, true), undefined)
  for (const near of [false, true]) {
    const parts = jonesCorner(batch, lot, near)
    const ground = parts.filter((p) => p.base <= lot.base)
    assert.equal(ground.length, 1)
    assert.equal(Math.min(...ground[0].p.map((p) => p[1])), -494)
    assert.equal(Math.min(...ground[0].p.map((p) => p[0])), -430.34)
    for (const [x, z, h] of [
      [-412, -493, 95.4],
      [-425, -492, 96.52],
      [-425, -477, 97.1],
      [-425, -465, 97.92],
    ])
      assert.equal(measuredRoof(lot, x, z), h)
    for (const part of parts)
      for (const [x, z] of part.p) if (x < -430.35 || z < -494.01) assert.ok(part.base > terrain.at(x, z) + 2.2)
  }
})
test('Both walks turn the corner and all ten street openings are reachable', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const w = new Walker(terrain)
  t.after(() => w.world.free())

  const ground = new PlaneGeometry(50, 50, 100, 100).rotateX(-Math.PI / 2).translate(-420, 0, -480)
  const v = ground.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  w.ground(new Mesh(ground))
  for (const p of jonesCorner(new Batch(terrain, {}), lot, true)) w.wall(p.p, p.base, p.top)
  const to = ([x, z]) => {
    for (let i = 0; i < 500; i++) {
      const dx = x - w.position.x,
        dz = z - w.position.z,
        d = Math.hypot(dx, dz)
      if (d < 0.055) break
      w.tick(dx / d, dz / d, Math.min(2.85, d * 5.2))
    }
    for (let i = 0; i < 20; i++) w.tick(0, 0, 0)
    assert.ok(Math.hypot(x - w.position.x, z - w.position.z) < 0.11, [x, z, ...w.position.toArray()].join(','))
  }

  const line = [
    [-405, -495.47],
    [-408, -495.47],
    [-418, -495.47],
    [-428, -495.47],
    [-432, -495.47],
    [-432, -487],
    [-432, -479],
    [-432, -470],
    [-432, -462],
  ]
  w.spawn(...line[0])
  line.slice(1).forEach(to)
  line.slice(0, -1).reverse().forEach(to)
  const stop = ([x, z], dx, dz, d = 1.9) => {
    const along = (distance) => [x - dx * distance, z - dz * distance]
    w.spawn(...along(d))
    to(along(0.53))
    for (let i = 0; i < 66; i++) w.tick(dx, dz, 1.7)
    const gap = Math.hypot(x - w.position.x, z - w.position.z)
    assert.ok(gap > 0.305 && gap < 0.38, [x, z, gap].join(','))
    to(along(d))
  }

  for (const [x, d] of [
    [-408.96, 0.2],
    [-412.12, 0.34],
    [-415.14, 0.34],
    [-418.71, 0.34],
    [-422.09, 0.34],
  ])
    stop([x, -494 + d], 0, 1)
  for (const [z, d] of [
    [-487.44, 0.43],
    [-477.35, 0.19],
    [-474.48, 0.43],
    [-468.61, 0.18],
    [-463.07, 0.44],
  ])
    stop([-430.34 + d, z], 1, 0)
})
