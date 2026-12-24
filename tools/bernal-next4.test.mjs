import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
async function scene(t) {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => vite.close())
  const { Batch, Elevation, Wall } = await vite.ssrLoadModule('/src/geometry.ts')
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  const { bernalNext4 } = await vite.ssrLoadModule('/src/bernalNext4.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(bytes.buffer), (v) => v / 100),
  )
  await R.init()
  return {
    terrain,
    Wall,
    batch: () => new Batch(terrain, {}),
    walker: () => new Walker(terrain),
    measuredRoof,
    bernalNext4,
  }
}

const sites = {
  '0127185': [0, 3.2, 5.8, 85.27],
  '0129837': [0, 3.2, 5.8, 81.79],
  '0134918': [0, 3.2, 5.8, 82.25],
  '0099824': [0, 3.2, 5.8, 84.34],
  '0129041': [3, 3.72, 5.8, 85.06],
  '0114105': [0, 3.2, 5.8, 82.99],
}
const routes = {
  '0127185': [
    [6.53, 'entry', 76.72, 1.24],
    [2.89, 'garage', 76.61, 1],
  ],
  '0129837': [
    [5.75, 'entry', 76.65, 1.39],
    [1.95, 'garage', 76.57, 0.86],
  ],
  '0134918': [
    [6.57, 'entry', 76.5, 0.7],
    [2.84, 'garage', 76.21, 0.34],
  ],
  '0099824': [
    [6.42, 'entry', 76.42, 0.83],
    [2.85, 'garage', 76.13, 0.78],
  ],
  '0129041': [
    [3.6, 'entry', 78.66, 0],
    [1.7, 'garage', 75.43, -3.06],
  ],
  '0114105': [
    [4.12, 'entry', 74.99, 0.96],
    [1.7, 'garage', 74.59, 0.52],
  ],
}
const path = [
  [-874.45, 5379.35, -874.76, 5394.59, -7.18],
  [-874.76, 5394.59, -882.25, 5430.23, -7.18],
]
const lots = [...read('-4_21').b, ...read('-4_22').b]
function face(Wall, b, id) {
  const { p } = lots.find((r) => r.id === id)
  const j = sites[id][0]
  return new Wall(b, ...p[j], ...p[j + 1])
}
test('Six west Bradford homes follow the measured roof and overhang profiles', async (t) => {
  const { Wall, batch, measuredRoof, bernalNext4 } = await scene(t)
  const near = batch(),
    far = batch()
  const built = lots.filter((l) => bernalNext4(near, l, true))
  assert.deepEqual(built.map((l) => l.id).sort(), Object.keys(sites).sort())
  for (const lot of built) {
    const { p, id } = lot
    const [, u, d, h] = sites[id]
    assert.deepEqual(bernalNext4(far, lot, false), bernalNext4(batch(), lot, true), id)
    const w = face(Wall, near, id)
    const at = (x, z) => {
      const [X, , Z] = w.pt(x, 0, -z)
      return measuredRoof(lot, X, Z)
    }
    assert.ok(Math.abs(at(u, d) - h) < 0.001, id)

    if (id === '0129041') {
      assert.equal(at(1.7, -2.95), 78.16)
      assert.equal(at(6.5, -3.2), lot.base)
      assert.equal(at(0.42, 2.75), 82.4)
      assert.equal(at(3.2, 12.25), 81.65)
    }
    if (id === '0099824') assert.equal(at(3.2, 12.25), 81.9)
    if (id !== '0129041') {
      const [[entry], [drive, , , depth]] = routes[id]
      assert.equal(at(entry, -0.2), lot.base)
      assert.equal(at(drive, depth + 0.16), h)
    }
    assert.equal(bernalNext4(near, { ...lot, id: '0000000' }, true), undefined)
    assert.equal(bernalNext4(near, { ...lot, p: p.slice(1) }, true), undefined)
    assert.equal(bernalNext4(near, { ...lot, p: [[p[0][0], 0], ...p.slice(1)] }, true), undefined)
  }
  for (const b of [near, far]) {
    assert.deepEqual([...b.surfaces.keys()].sort(), ['flat', 'glass'])
    for (const data of b.surfaces.values()) assert.ok(data.xyz.every(Number.isFinite))
    for (const data of b.instances.values()) assert.ok(data.matrices.every(Number.isFinite))
  }
  const count = (b) => [...b.instances.values()].reduce((n, group) => n + group.matrices.length / 16, 0)
  assert.ok(count(far) < count(near) && count(near) < 640)
})

test('Bradford above Mayflower has twelve approaches and a walkable western sidewalk', async (t) => {
  const { Wall, batch, walker, terrain, bernalNext4 } = await scene(t)
  const b = batch(),
    player = walker(),
    access = { walker: player, colliders: [] }
  t.after(() => player.world.free())
  const mesh = new PlaneGeometry(80, 120, 16, 24).rotateX(-Math.PI / 2).translate(-879, 0, 5407)
  const pts = mesh.attributes.position
  for (let j = 0; j < pts.count; j++) pts.setY(j, terrain.at(pts.getX(j), pts.getZ(j)))
  player.ground(new Mesh(mesh))
  for (const lot of lots.filter((l) => l.id in sites))
    for (const part of bernalNext4(b, lot, true, access)) player.wall(part.p, part.base, part.top)

  // Leave clearance for both curb trees, including the one by the lower flight.
  for (const [x, z] of read('-4_21').t)
    if (x > -890 && x < -880 && z > 5400 && z < 5421) player.box(x, terrain.at(x, z) + 2, z, 0.5, 4, 0.5)

  assert.equal(access.colliders.length, 20)
  const failures = []
  let tested = 0
  for (const [id, approaches] of Object.entries(routes)) {
    const faceWall = face(Wall, b, id)
    const at = (a, d) => {
      const [x, , z] = faceWall.pt(a, 0, d)
      return [x, z]
    }
    const { dx, dz } = faceWall,
      w = player
    const step = (x, z, n, s = 3) => {
      for (let i = 0; i < n; i++) w.tick(x, z, s)
    }
    for (const [u, kind, sill, setback] of approaches) {
      const [tx, tz] = at(u, -setback)
      const stair = id === '0129041' && kind === 'entry'
      const start = at(stair ? 6.54 : u, id === '0129041' ? 9.5 : 6.3)
      const go = (a, d) => {
        const [X, Z] = at(a, d)
        for (let i = 0; i < 380; i++) {
          const x = X - w.position.x,
            z = Z - w.position.z,
            D = Math.hypot(x, z)
          if (D < 0.041) return
          w.tick(x / D, z / D, 3)
        }
        assert.fail('Could not reach stair waypoint ' + [a, d])
      }
      w.spawn(...start)
      if (stair) {
        go(6.54, 1.4)
        assert.ok(Math.abs(w.position.y - 0.88 - 77.44) < 0.12, 'Reach the intermediate landing')
        go(3.6, 1.4)
      }
      step(dz, -dx, 245)
      step(0, 0, 20, 0)
      const feet = +(w.position.y - 0.88).toFixed(3)
      const stop = [+w.position.x.toFixed(2), +w.position.z.toFixed(2)]
      if (stair) {
        go(3.6, 1.4)
        go(6.54, 1.4)
        assert.ok(Math.abs(w.position.y - 0.88 - 77.44) < 0.12, 'Turn back toward the sidewalk')
        go(6.54, 9.5)
      } else step(-dz, dx, Math.ceil(((id === '0129041' ? 9.5 : 6.3) + setback) * 20 + 13))

      const gap = Math.hypot(stop[0] - tx, stop[1] - tz),
        back = Math.hypot(w.position.x - stop[0], w.position.z - stop[1])
      if (
        Math.abs(gap - 0.33) > 0.1 ||
        Math.abs(feet - sill) > 0.15 ||
        back < 6.25 ||
        Math.hypot(w.position.x - start[0], w.position.z - start[1]) > 1
      )
        failures.push({ id, kind, stop, sill, feet, gap, back, out: [w.position.x, w.position.z] })
      tested++
    }
  }
  assert.deepEqual(failures, [])
  assert.equal(tested, 12)
  for (const [x, z, xx, zz, offset] of path) {
    const dx = xx - x,
      dz = zz - z,
      L = Math.hypot(dx, dz),
      a = dx / L,
      c = dz / L
    const road = read('-4_21').r.find(([name, , p]) => name === 'Bradford' && p.some(([u, v]) => u === x && v === z))
    assert.ok(-offset - road[1] / 2 >= 0.45, 'Stay outside the carriageway')
    for (const sign of [1, -1]) {
      const X = x + offset * c + (sign === 1 ? 0 : dx),
        Z = z - offset * a + (sign === 1 ? 0 : dz)
      player.spawn(X, Z)
      let distance = 0
      for (let j = 0; j < 1700 && distance < L - 0.15; j++) {
        const px = player.position.x - X,
          pz = player.position.z - Z
        const drift = px * c - pz * a
        assert.ok(Math.abs(drift) < 0.3)
        player.tick(sign * a - drift * c, sign * c + drift * a, 3)
        distance = sign * (px * a + pz * c)
      }
      assert.ok(distance >= L - 0.15, 'Both directions along Bradford must stay clear')
    }
  }
})
