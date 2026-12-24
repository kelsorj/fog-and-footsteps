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
  const { bernalNext28 } = await vite.ssrLoadModule('/src/bernalNext28.ts')
  const bytes = readFileSync('public/world/relief.bin')
  const grid = read('index').grid
  const [ox, oz, width, , spacing] = grid
  // Limit conversion to this section of Ellsworth and its approaches.
  const ix = Math.floor((-1450 - ox) / spacing),
    iz = Math.floor((5462 - oz) / spacing)
  const n = Math.ceil(222 / spacing) + 1
  const heights = new Float32Array(n * n)
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) heights[i + n * j] = bytes.readInt16LE(2 * (ix + i + (iz + j) * width)) / 100
  const terrain = new Elevation([ox + ix * spacing, oz + iz * spacing, n, n, spacing], heights)
  await R.init()
  return {
    terrain,
    Wall,
    batch: () => new Batch(terrain, {}),
    walker: () => new Walker(terrain),
    measuredRoof,
    bernalNext28,
  }
}


const sites = {
  // Station, depth, median roof elevation and number of glazed openings.
  '0134245': [-85.8, 12, 90.53, 6],
  '0132498': [-93.3, 12, 89.44, 6],
  '0137654': [-101.08, 12, 91.56, 6],
  '0134834': [-108.6, 12, 90.83, 5],
  '0134047': [-116.12, 12, 89.75, 5],
  '0129074': [100.65, 11, 86.88, 5],
  '0115059': [108.27, 10, 90.17, 9],
  '0118333': [115.88, 10, 87.91, 8],
  '0100240': [124.1, 10, 86.47, 12],
}
const routes = {
  '0134245': [[-83.09, 'screen gate', 84.57, 8.64], [-86.2, 'garage', 84.1, 8.32]],
  '0132498': [[-91.04, 'ochre door', 83.5, 8.64], [-94.66, 'garage', 83.03, 8.32]],
  '0137654': [[-100.33, 'upper entry', 84.62, 10.74], [-103, 'garage', 81.94, 8.21]],
  '0134834': [[-108.2, 'upper entry', 83.69, 10.74], [-110.74, 'garage', 81, 8.21], [-105.67, 'lower door', 82.23, 8.25]],
  '0134047': [[-115.55, 'upper entry', 82.71, 10.74], [-118.16, 'garage', 80.06, 8.21], [-113.22, 'lower door', 81.21, 8.25]],
  '0129074': [[100.14, 'upper entry', 83.49, 9.2], [102.8, 'garage', 81.08, 6.94]],
  '0115059': [[108.28, 'red door', 80.79, 7.46], [110.54, 'garage', 80.13, 6.52]],
  '0118333': [[115.99, 'red door', 79.87, 7.46], [118.12, 'garage', 79.22, 6.52]],
  '0100240': [[121.14, 'paired entry', 78.81, 6.97]],
}
const sidewalk = {
  street: 'Ellsworth',
  center: [[-1339.37, 5459.28], [-1369.02, 5590]],
  routes: [[5.06, 97.45, 127.18], [-5.87, 82.4, 119.8]],
}
function probes() {
  const [[x, z], [X, Z]] = sidewalk.center
  const L = Math.hypot(X - x, Z - z), dx = (X - x) / L, dz = (Z - z) / L
  return Object.entries(routes).flatMap(([id, rows]) =>
    rows.map(([u, kind, sill, setback]) => ({
      id, u, kind, sill, setback, x, z, dx: Math.sign(u) * dx, dz: Math.sign(u) * dz,
      startD: u < 0 ? -5.87 : -5.06,
    })),
  )
}
function exercise(w, tests, sidewalk) {
  const walk = []
  function go(X, Z) {
    for (let i = 0; i < 695; i++) {
      const a = X - w.position.x,
        c = Z - w.position.z,
        l = Math.hypot(a, c)
      if (l < 0.012) break
      w.tick(a / l, c / l, Math.min(2.4, 4 * l))
    }
    for (let i = 0; i < 24; i++) w.tick(0, 0, 0)
  }
  for (const row of tests) {
    const { u, x, z, dx, dz, startD, setback } = row
    const at = (t, v) => [x + t * dx - dz * v, z + t * dz + dx * v]
    const start = at(u, startD),
      [tx, tz] = at(u, -setback)
    w.spawn(...start)
    const ground = w.position.y - 0.88
    for (let j = 0; j < 275; j++) {
      const err = (w.position.x - tx) * dx + (w.position.z - tz) * dz
      const steer = Math.min(0.33, Math.max(-0.33, 2.7 * err))
      w.tick(dz - steer * dx, -dx - steer * dz, 2.8)
    }
    for (let i = 0; i < 22; i++) w.tick(0, 0, 0)
    const stop = [w.position.x, w.position.z],
      feet = w.position.y - 0.88
    const d = Math.hypot(stop[0] - tx, stop[1] - tz),
      gap = (stop[1] - tz) * dx - (stop[0] - tx) * dz
    go(...start)
    const out = [w.position.x, w.position.z]
    const err = Math.hypot(out[0] - start[0], out[1] - start[1]),
      ret = Math.hypot(stop[0] - out[0], stop[1] - out[1])
    walk.push({ ...row, start, stop, out, feet, d, gap, err, ret, rise: feet - ground })
  }
  // Walk each sidewalk in both directions past the mapped trees.
  const paths = []
  const {
    street,
    center: [[x, z], [X, Z]],
  } = sidewalk
  const L = Math.hypot(X - x, Z - z),
    dx = (X - x) / L,
    dz = (Z - z) / L
  for (const [offset, west, east] of sidewalk.routes)
    for (const sign of [1, -1]) {
      const at = (t) => [x + t * dx + offset * dz, z + t * dz - offset * dx]
      const start = at(sign === 1 ? west : east)
      w.spawn(...start)
      const lower = w.position.y
      const goal = east - west - 0.025
      let distance = 0,
        driftMax = 0
      for (let i = 0; i < 1700 && distance < goal; i++) {
        const u = w.position.x - start[0],
          v = w.position.z - start[1]
        const d = u * dz - v * dx
        driftMax = Math.max(driftMax, Math.abs(d))
        distance = sign * (u * dx + v * dz)
        const steer = Math.min(0.23, Math.max(-0.23, d * 2.7))
        w.tick(sign * dx - steer * dz, sign * dz + steer * dx, Math.min(3, Math.max(0.38, 4 * (goal - distance))))
      }
      paths.push({
        street,
        offset,
        sign,
        goal,
        distance,
        driftMax,
        start,
        end: [w.position.x, w.position.z],
        deltaY: w.position.y - lower,
      })
    }
  // Connect the entire east route without respawning at the change
  // of walking line. Check the gap at each waypoint, in both directions.
  const links = []
  for (const sign of [1, -1]) {
    const points = [[97.45, 5.06], [102.8, 5.22], [115.99, 5.14], [127.18, 5.06]]
    if (sign < 0) points.reverse()
    const targets = points.map(([t, q]) => [x + dx * t + dz * q, z + dz * t - dx * q])
    w.spawn(...targets.shift())
    const errors = targets.map(([tx, tz]) => {
      go(tx, tz)
      return Math.hypot(w.position.x - tx, w.position.z - tz)
    })
    links.push({ sign, errors, end: [w.position.x, w.position.z] })
  }
  return { walk, paths, links }
}
const lots = read('-6_22').b
test('Ellsworth roof heights and entrance planes match the measured row', async (t) => {
  const { batch, measuredRoof, bernalNext28 } = await scene(t)
  const near = batch(),
    far = batch(),
    tests = probes()
  const built = lots.filter((l) => bernalNext28(near, l, true))
  assert.deepEqual(built.map((l) => l.id).sort(), Object.keys(sites).sort())
  for (const lot of built) {
    const { p, id } = lot,
      [sample, depth, h, windows] = sites[id]
    const front = batch()
    assert.deepEqual(bernalNext28(far, lot, false), bernalNext28(front, lot, true))
    const group = tests.filter((r) => r.id === id)
    const { x, z, dx, dz } = group[0]
    const at = (u, d) => measuredRoof(lot, x + u * dx - d * dz, z + u * dz + d * dx)
    assert.equal(at(sample, -depth), h, id)
    assert.ok(at(sample, -4.67) < h - 1, id)
    if (['0137654','0134834','0134047','0115059','0118333'].includes(id))
      assert.ok(at(sample - 1.5, -depth) < h - 0.4)
    assert.equal(front.surfaces.get('glass')?.xyz.length ?? 0, 12 * windows, id)
    const flat = front.surfaces.get('flat')
    const highest = flat.xyz.reduce((top, v, k) => (k % 3 === 1 ? Math.max(top, v) : top), -Infinity)
    const tip = h
    assert.ok(Math.abs(highest - tip) < 0.001, id + ' roof detail at ' + highest)
    const vertices = flat.index.map((j) => new Vector3().fromArray(flat.xyz, j * 3))
    for (const { u, sill, kind, setback } of group) {
      const origin = -setback + 0.61
      for (const h of [0.82, 1.31]) {
        const ray = new Ray(
          new Vector3(x + u * dx - origin * dz, sill + h, z + u * dz + origin * dx),
          new Vector3(dz, 0, -dx),
        )
        const pt = new Vector3()
        let first = Infinity
        for (let j = 0; j < vertices.length; j += 3)
          if (ray.intersectTriangle(vertices[j], vertices[j + 1], vertices[j + 2], false, pt))
            first = Math.min(first, pt.distanceTo(ray.origin) - origin)
        assert.ok(first >= setback - 0.091 && first <= setback - 0.01, id + ' ' + kind + ' at ' + first)
      }
    }
    assert.equal(bernalNext28(near, { ...lot, id: '0000000' }, true), undefined)
    assert.equal(bernalNext28(near, { ...lot, p: p.slice(1) }, true), undefined)
    assert.equal(bernalNext28(near, { ...lot, p: [[p[0][0], 0], ...p.slice(1)] }, true), undefined)
  }
  for (const b of [near, far]) {
    for (const data of b.surfaces.values()) assert.ok(data.xyz.every(Number.isFinite))
    for (const data of b.instances.values()) assert.ok(data.matrices.every(Number.isFinite))
  }
  assert.ok(far.surfaces.get('flat').index.length < near.surfaces.get('flat').index.length)
})
test('All nineteen Ellsworth approaches, returns and both sidewalks remain walkable', async (t) => {
  const { batch, walker, terrain, bernalNext28 } = await scene(t)
  const b = batch(),
    player = walker(),
    access = { walker: player, colliders: [] }
  t.after(() => player.world.free())
  const mesh = new PlaneGeometry(190, 190, 38, 38).rotateX(-Math.PI / 2).translate(-1358, 0, 5560)
  const pts = mesh.attributes.position
  for (let j = 0; j < pts.count; j++) pts.setY(j, terrain.at(pts.getX(j), pts.getZ(j)))
  player.ground(new Mesh(mesh))
  for (const lot of lots.filter((l) => l.id in sites))
    for (const part of bernalNext28(b, lot, true, access)) player.wall(part.p, part.base, part.top)
  for (const [x, z] of read('-6_22').t)
    if (x > -1390 && x < -1330 && z > 5532 && z < 5591) player.box(x, terrain.at(x, z) + 2, z, 0.5, 4, 0.5)
  assert.equal(access.colliders.length, 16)
  const { walk, paths, links } = exercise(player, probes(), sidewalk)
  assert.equal(walk.length, 19)
  const failed = walk.filter(
    (r) =>
      Math.abs(r.gap - 0.33) > 0.05 || r.d > 0.45 || Math.abs(r.feet - r.sill) > 0.07 || r.err > 0.18 || r.ret < 1.05,
  )
  assert.deepEqual(
    failed.map(({ id, kind, feet, sill, gap, d, err, ret }) => ({ id, kind, feet, sill, gap, d, err, ret })),
    [],
  )
  const roads = read('-6_22').r.filter(([name]) => name === sidewalk.street)
  for (const [x, z] of sidewalk.center)
    assert.ok(
      roads.some(([, w, p]) => w === 9 && p.some(([a, b]) => x === a && z === b)),
      'Ellsworth centerline',
    )
  assert.equal(links.length, 2)
  for (const { errors } of links) assert.ok(errors.length === 3 && errors.every((e) => e < 0.035))
  assert.equal(paths.length, 4)
  for (const path of paths) {
    assert.ok(path.goal > 29)
    assert.ok(path.distance >= path.goal && path.driftMax < 0.19, JSON.stringify(path))
    assert.ok(Math.abs(path.offset) - path.driftMax - 9 / 2 > 0.4)
  }
})
