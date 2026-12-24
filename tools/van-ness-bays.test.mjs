import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const lotsInTiles = JSON.parse(readFileSync('public/world/-5_-3.json')).b
const ids = ['0011786', '0012426']
const lots = ids.map((id) => lotsInTiles.find((l) => l.id === id))
let server, Batch, terrain, vanNessBays, measuredRoof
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

  vanNessBays = (await server.ssrLoadModule('/src/vanNessBays.ts')).vanNessBays
  measuredRoof = (await server.ssrLoadModule('/src/surveyLevels.ts')).measuredRoof
})
after(() => server.close())
test('Van Ness bays only replace the two matching city rings', () => {
  const b = new Batch(terrain, {})
  for (const lot of lots)
    for (const edits of [{ id: '0055353' }, { p: lot.p.slice(1) }, { p: lot.p.map(([x, z]) => [x + 0.1, z]) }])
      assert.equal(vanNessBays(b, { ...lot, ...edits }, true), undefined)
  assert.equal(b.instances.size + b.surfaces.size, 0)
})
test('Both distances preserve rear vertices, measured roof heights and clearance under overhangs', () => {
  const roofs = [
    [
      [-1152, -567, 58.44],
      [-1155.82, -569.26, 58.44],
    ],
    [
      [-1152, -581, 58.91],
      [-1155.82, -583.09, 58.91],
    ],
  ]
  for (const [i, lot] of lots.entries()) {
    let previous
    const saved = structuredClone(lot)
    for (const near of [false, true]) {
      const b = new Batch(terrain, {})
      const parts = vanNessBays(b, lot, near)
      assert.deepEqual(lot, saved)
      if (previous) assert.deepEqual(parts, previous)
      previous = parts
      for (const [x, z, y] of roofs[i]) assert.ok(Math.abs(measuredRoof(lot, x, z) - y) < 0.002, [i, x, z].join(','))

      const west = i ? -1155.12 : -1155.01
      assert.equal(Math.min(...parts[0].p.map(([x]) => x)), west)
      assert.equal(parts.filter(({ p }) => p.some(([x]) => x < west - 0.5)).length, 3)
      for (const v of lot.p.slice(i ? 16 : 11)) assert.ok(parts[0].p.includes(v))
      for (const { p, base, top } of parts) {
        assert.ok(base < top)
        for (const [x, z] of p) {
          assert.ok(x >= -1156.1)
          if (x < west) assert.ok(base - terrain.at(x, z) > 2.25)
        }
        // A diagonal parcel edge must not run through a recessed door.
        const side = ([x, z], [u, v], [r, t]) => (u - x) * (t - z) - (v - z) * (r - x)
        for (const [j, a] of p.entries()) {
          const b = p[(j + 1) % p.length]
          for (let k = j + 2; k < p.length; k++) {
            if (j === 0 && k === p.length - 1) continue
            const c = p[k],
              d = p[(k + 1) % p.length]
            assert.ok(
              side(a, b, c) * side(a, b, d) >= 0 || side(c, d, a) * side(c, d, b) >= 0,
              [lot.id, j, k].join(','),
            )
          }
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

test('Pass the Van Ness bay line both ways and reach both recessed doors', async (t) => {
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  await R.init()
  const w = new Walker(terrain)
  t.after(() => w.world.free())

  const ground = new PlaneGeometry(18, 44, 36, 88).rotateX(-Math.PI / 2).translate(-1157, 0, -577)
  const v = ground.getAttribute('position')
  for (let i = 0; i < v.count; i++) v.setY(i, terrain.at(v.getX(i), v.getZ(i)))
  w.ground(new Mesh(ground))
  const route = { walker: w, colliders: [] }
  for (const lot of lots)
    for (const p of vanNessBays(new Batch(terrain, {}), lot, true, route)) w.wall(p.p, p.base, p.top)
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

  for (const x of [-1157.8, -1157.45, -1157.1, -1156.1]) {
    for (const [z, dir] of [
      [-588, 1],
      [-561, -1],
    ]) {
      w.spawn(x, z)
      for (let i = 0; i < 542; i++) w.tick(0, dir, 3)
      assert.ok((w.position.z - z) * dir > 26.4)
      assert.ok(Math.abs(w.position.x - x) < 0.08)
    }
  }
  for (const [x, z] of [
    [-1153.25, -583.09],
    [-1153.53, -569.26],
  ]) {
    w.spawn(-1157.8, z)
    to([x - 0.55, z])
    for (let i = 0; i < 66; i++) w.tick(1, 0, 1.6)
    const gap = x - w.position.x
    assert.ok(gap > 0.3 && gap < 0.36, [x, z, gap].join(','))
    to([-1157.8, z])
  }
  assert.equal(route.colliders.length, 2)
  for (const c of route.colliders) w.world.removeCollider(c, false)
})
