import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry, Ray, Vector3 } from 'three'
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
  const { bernalNext7 } = await vite.ssrLoadModule('/src/bernalNext7.ts')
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
    bernalNext7,
  }
}

const sites = {
  '0096560': [0, 1, 1.34, 28.2],
  '0095108': [0, 1, 1.31, 27.63],
  '0107057': [4, 5, 1.32, 27.12],
  '0098863': [0, 1, 1.33, 26.96],
}
const routes = {
  '0096560': [
    [6.42, 'entry', 23.08, -0.018],
    [3.03, 'garage', 22.55, 0],
  ],
  '0095108': [
    [6.61, 'entry', 21.91, -0.018],
    [2.99, 'garage', 21.57, 0],
  ],
  '0107057': [
    [6.37, 'entry', 21.31, -0.018],
    [2.91, 'garage', 21.1, 0],
  ],
  '0098863': [
    [6.55, 'entry', 20.97, -0.018],
    [3.02, 'garage', 20.89, 0],
  ],
}
const path = [-913.11, 5553.65, -950.89, 5716.97, -6.53, 128.21, 159.66]
const lots = read('-4_22').b
function face(Wall, b, id) {
  const { p } = lots.find((r) => r.id === id)
  const j = sites[id][0]
  return new Wall(b, ...p[j], ...p[sites[id][1]])
}
test('West Bradford follows four measured roof heights and the projecting roof caps', async (t) => {
  const { Wall, batch, measuredRoof, bernalNext7 } = await scene(t)
  const near = batch(),
    far = batch()
  const built = lots.filter((l) => bernalNext7(near, l, true))
  assert.deepEqual(built.map((l) => l.id).sort(), Object.keys(sites).sort())
  for (const lot of built) {
    const { p, id } = lot
    const [, , edge, h] = sites[id]
    assert.deepEqual(bernalNext7(far, lot, false), bernalNext7(batch(), lot, true), id)
    const w = face(Wall, near, id)
    const at = (x, z) => {
      const [X, , Z] = w.pt(x, 0, -z)
      return measuredRoof(lot, X, Z)
    }
    assert.equal(at(w.len / 2, 5), h)
    for (const u of [1.15, w.len / 2, w.len - 0.6]) {
      assert.equal(at(u, -edge + 0.06), h, id)
      assert.ok(at(u, -edge - 0.06) < h - 3, id)
    }
    // Confirm that the modeled door jamb and driveway head are under the overhang.
    for (const [u, , , d] of routes[id]) assert.equal(at(u, d - 0.29), h, id)
    const front = batch()
    bernalNext7(front, lot, true)
    const glass = front.surfaces.get('glass')
    assert.equal(glass.xyz.length, 24, 'Two window groups')
    // The atlas includes baked-in rails. Each UV crop should fit between them.
    for (let j = 0; j < glass.uv.length; j += 2) {
      const v = (glass.uv[j + 1] * 8) % 1
      assert.ok(v > 0.09 && v < 0.65)
    }
    // The closed grille stands on the threshold. A separate recessed
    // door behind it faces the street, independent of the garage opening.
    const flat = front.surfaces.get('flat')
    const vertices = flat.index.map((j) => new Vector3().fromArray(flat.xyz, j * 3))
    for (const [u, kind, sill] of routes[id]) {
      const [lo, hi] = kind === 'entry' ? [0.68, 0.77] : [-0.09, -0.02]
      for (const offset of [-0.25, 0.12, 0.25]) {
        for (const height of [0.68, 1.15, 1.71]) {
          const ray = new Ray(new Vector3(...w.pt(u + offset, sill + height, 2)), new Vector3(w.dz, 0, -w.dx))
          const point = new Vector3()
          let first = Infinity
          for (let j = 0; j < vertices.length; j += 3) {
            if (ray.intersectTriangle(vertices[j], vertices[j + 1], vertices[j + 2], false, point))
              first = Math.min(first, point.distanceTo(ray.origin) - 2)
          }
          assert.ok(first > lo && first < hi, id + ' ' + kind + ' at ' + first)
        }
      }
    }
    assert.equal(bernalNext7(near, { ...lot, id: '0000000' }, true), undefined)
    assert.equal(bernalNext7(near, { ...lot, p: p.slice(1) }, true), undefined)
    assert.equal(bernalNext7(near, { ...lot, p: [[p[0][0], 0], ...p.slice(1)] }, true), undefined)
  }
  for (const b of [near, far]) {
    assert.deepEqual([...b.surfaces.keys()].sort(), ['flat', 'glass'])
    for (const data of b.surfaces.values()) assert.ok(data.xyz.every(Number.isFinite))
    for (const data of b.instances.values()) assert.ok(data.matrices.every(Number.isFinite))
  }
  const [x, z, xx, zz] = path
  const dx = xx - x,
    dz = zz - z
  for (const { xyz } of near.surfaces.values())
    for (let j = 0; j < xyz.length; j += 3) {
      const clearance = ((xyz[j] - x) * dz - (xyz[j + 2] - z) * dx) / Math.hypot(dx, dz)
      assert.ok(clearance < -5.77, 'Keep garage and gate paving off the asphalt')
    }
  const count = (b) => [...b.instances.values()].reduce((n, group) => n + group.matrices.length / 16, 0)
  assert.equal(
    count(near) - count(far),
    (6 + 2 * 3) * 8 * 2,
    'Reduce the 12 rosettes to eight rods each at distance',
  )
  assert.ok(far.surfaces.get('flat').index.length < near.surfaces.get('flat').index.length)
})

test('West Bradford has eight clear approaches and a continuous walk from the cream balcony to the red front', async (t) => {
  const { Wall, batch, walker, terrain, bernalNext7 } = await scene(t)
  const b = batch(),
    player = walker(),
    access = { walker: player, colliders: [] }
  t.after(() => player.world.free())
  const mesh = new PlaneGeometry(80, 120, 16, 24).rotateX(-Math.PI / 2).translate(-954, 0, 5691)
  const pts = mesh.attributes.position
  for (let j = 0; j < pts.count; j++) pts.setY(j, terrain.at(pts.getX(j), pts.getZ(j)))
  player.ground(new Mesh(mesh))
  for (const lot of lots.filter((l) => l.id in sites))
    for (const part of bernalNext7(b, lot, true, access)) player.wall(part.p, part.base, part.top)

  // Preserve the curb trees flanking each approach.
  for (const [x, z] of read('-4_22').t)
    if (x > -965 && x < -935 && z > 5670 && z < 5714) player.box(x, terrain.at(x, z) + 2, z, 0.5, 4, 0.5)
  assert.equal(access.colliders.length, 8)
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
      const start = at(u, 6.5)
      w.spawn(...start)
      step(dz, -dx, 245)
      step(0, 0, 20, 0)
      const feet = +(w.position.y - 0.88).toFixed(3)
      const stop = [+w.position.x.toFixed(2), +w.position.z.toFixed(2)]
      step(-dz, dx, Math.ceil((6.5 + setback) * 20 + 11))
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
  assert.equal(tested, 8)
  const [x, z, xx, zz, offset, start, end] = path
  const dx = xx - x,
    dz = zz - z,
    L = Math.hypot(dx, dz),
    a = dx / L,
    c = dz / L
  const road = read('-4_22').r.find(
    ([name, , p]) => name === 'Bradford' && p[0][0] === x && p[0][1] === z && p[1][0] === xx && p[1][1] === zz,
  )
  assert.ok(-offset - road[1] / 2 >= 0.45, 'Stay outside the carriageway')
  for (const sign of [1, -1]) {
    const anchor = sign === 1 ? start : end,
      X = x + offset * c + a * anchor,
      Z = z - offset * a + c * anchor
    player.spawn(X, Z)
    let distance = 0
    for (let j = 0; j < 1700 && distance < end - start - 0.15; j++) {
      const px = player.position.x - X,
        pz = player.position.z - Z
      const drift = px * c - pz * a
      assert.ok(Math.abs(drift) < 0.12)
      assert.ok(-offset - drift - road[1] / 2 > 0.34)
      player.tick(sign * a - drift * c, sign * c + drift * a, 3)
      distance = sign * (px * a + pz * c)
    }
    assert.ok(distance >= end - start - 0.15, 'Both directions along Bradford must stay clear')
  }
})
