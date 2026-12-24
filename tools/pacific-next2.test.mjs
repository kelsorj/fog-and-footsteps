import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Box3, Matrix4, Mesh, PlaneGeometry, Vector3 } from 'three'
import { createServer } from 'vite'

const tile = JSON.parse(readFileSync('public/world/-2_-2.json'))
const ids = '0049946 0111624 0136236 0083884 0092675 0120396 0120184 0119404 0110807 0009669'.split(' ')
const lots = ids.map((id) => tile.b.find((l) => l.id === id))
let server, Batch, terrain, pacificNext2, measuredRoof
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

  pacificNext2 = (await server.ssrLoadModule('/src/pacificNext2.ts')).pacificNext2
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())
test('Restrict the ten replacements to their matching city rings', () => {
  const b = new Batch(terrain, {})
  for (const lot of lots)
    for (const edits of [{ id: '0055353' }, { p: lot.p.slice(1) }, { p: [[0, 0], ...lot.p.slice(1)] }])
      assert.equal(pacificNext2(b, { ...lot, ...edits }, true), undefined)
  assert.equal(b.instances.size + b.surfaces.size, 0)
})
test('Both distances preserve rear vertices, measured roof heights and room below each bay', () => {
  const roofs = [
    [
      [-402, -490, 92.05],
      [-401.13, -494.67, 92.05],
    ],
    [[-396, -490, 87.66]],
    [
      [-389, -490, 86.58],
      [-388, -486, 89.29],
    ],
    [
      [-379, -489, 85.64],
      [-377.22, -494.75, 85.64],
    ],
    [
      [-366, -490, 84.64],
      [-367.99, -494.64, 84.64],
    ],
    [[-358, -490, 83.54]],
    [
      [-352, -490, 85.62],
      [-351, -485, 88.19],
    ],
    [[-343, -490, 82.51]],
    [[-337, -490, 82]],
    [
      [-317, -490, 89.13],
      [-333, -490, 81.9],
      [-331, -489, 91.97],
      [-312, -491, 91.97],
      [-313, -489, 93.75],
    ],
  ]
  for (const [i, lot] of lots.entries()) {
    let previous
    const saved = structuredClone(lot)
    for (const near of [false, true]) {
      const b = new Batch(terrain, {})
      const parts = pacificNext2(b, lot, near)
      assert.deepEqual(lot, saved)
      if (previous) assert.deepEqual(parts, previous)
      previous = parts
      for (const [x, z, y] of roofs[i]) assert.equal(measuredRoof(lot, x, z), y, [i, x, z].join(','))
      for (const [x, z] of lot.p.filter(
        ([x, z]) => z > -493 && x < -304.7 && ![-375.69, -370.55, -350.08, -347.13].includes(x),
      ))
        assert.ok(parts[0].p.some(([u, v]) => u === x && v === z))
      for (const { p, base, top } of parts) {
        assert.ok(base < top)
        for (const [x, z] of p) {
          assert.ok(x >= -408.15)
          if (z < -494.18 || x > -304.7) assert.ok(base - terrain.at(x, z) > 2.2)
        }
        let area = 0
        for (const [i, [x, z]] of p.entries()) {
          const [u, v] = p[(i + 1) % p.length]
          assert.ok(Math.hypot(x - u, z - v) > 0.005)
          area += x * v - u * z
        }
        assert.ok(area < -0.01)
      }
      for (const s of b.surfaces.values()) assert.ok([s.xyz, s.uv, s.rgb].every((a) => a.every(Number.isFinite)))
      for (const s of b.instances.values()) assert.ok(s.matrices.every(Number.isFinite))
    }
  }
})

test('Decorative trim leaves the four stair openings clear', () => {
  for (const [lot, x, z] of [
    [0, -401.455, -494.17],
    [4, -364.32, -494.14],
    [5, -361.795, -494.14],
    [7, -345.745, -494.13],
  ]) {
    const b = new Batch(terrain, {})
    pacificNext2(b, lots[lot], true)
    // Include the band above head height which should stop at the jambs.
    const y = terrain.at(x, z)
    const clear = new Box3(
      new Vector3(x - 0.34, y + 0.31, z - 0.24),
      new Vector3(x + 0.34, y + (lot === 4 ? 3.65 : 2.01), z + 0.06),
    )
    const { matrices } = b.instances.get('box:matte')
    for (let i = 0; i < matrices.length; i += 16) {
      const trim = new Box3(new Vector3(-0.5, -0.5, -0.5), new Vector3(0.5, 0.5, 0.5)).applyMatrix4(
        new Matrix4().fromArray(matrices, i),
      )
      assert.ok(!trim.intersectsBox(clear), lots[lot].id)
    }
  }
})

test('Walk Pacific, both passages and return from all twenty-five doors, stair landings and garages', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const w = new Walker(terrain)
  t.after(() => w.world.free())

  const ground = new PlaneGeometry(122, 44, 244, 88).rotateX(-Math.PI / 2).translate(-355, 0, -489)
  const v = ground.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  w.ground(new Mesh(ground))
  const route = { walker: w, colliders: [] }
  for (const lot of lots)
    for (const p of pacificNext2(new Batch(terrain, {}), lot, true, route)) w.wall(p.p, p.base, p.top)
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

  for (const line of [
    [
      [-407, -495.47],
      [-395, -495.47],
      [-383, -495.47],
      [-371, -495.47],
      [-359, -495.47],
      [-347, -495.47],
      [-335, -495.47],
      [-323, -495.47],
      [-311, -495.47],
      [-302.76, -495.47],
      [-302.76, -485],
    ],
    [
      [-373.1, -495.47],
      [-373.1, -489],
      [-373.1, -483],
    ],
    [
      [-348.2, -495.47],
      [-348.2, -489],
      [-348.2, -483],
    ],
  ]) {
    w.spawn(...line[0])
    line.slice(1).forEach(to)
    line.slice(0, -1).reverse().forEach(to)
  }
  const stop = ([x, z], dx, dz, d = 1.9) => {
    const along = (distance) => [x - dx * distance, z - dz * distance]
    w.spawn(...along(d))
    to(along(0.53))
    for (let i = 0; i < 66; i++) w.tick(dx, dz, 1.7)
    const gap = Math.hypot(x - w.position.x, z - w.position.z)
    assert.ok(gap > 0.305 && gap < 0.38, [x, z, gap].join(','))
    to(along(d))
  }

  for (const [x, z] of [
    [-405.47, -493.73],
    [-401.455, -489.43],
    [-399.72, -494.17],
    [-395.43, -492.78],
    [-392.43, -493.38],
    [-388.93, -494.14],
    [-385.3, -494.14],
    [-381.56, -494.14],
    [-377.24, -494.14],
    [-368.01, -494.14],
    [-364.32, -489.83],
    [-361.795, -489.69],
    [-358.39, -494.14],
    [-356.26, -494.14],
    [-352.65, -494.13],
    [-345.745, -489.78],
    [-343.22, -494.13],
    [-340.92, -494.13],
    [-339.29, -494.1],
    [-336.94, -494.1],
    [-334.82, -494.1],
    [-333.26, -493.51],
    [-314.57, -493.14],
  ])
    stop([x, z], 0, 1, z + 495.47)
  // Approach the door in the uphill return of the striped garage from inside the recess.
  w.spawn(-396.77, -495.47)
  to([-396.77, -493.44])
  to([-397.06, -493.44])
  for (let i = 0; i < 66; i++) w.tick(-1, 0, 1.7)
  assert.ok(Math.abs(w.position.x + 397.23) < 0.035)
  to([-396.77, -493.44])
  to([-396.77, -495.47])
  stop([-304.71, -489.19], -1, 0, 1.95)
  assert.equal(route.colliders.length, 8)
  for (const c of route.colliders) w.world.removeCollider(c, false)
})
