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
  const { bernalNext29 } = await vite.ssrLoadModule('/src/bernalNext29.ts')
  const bytes = readFileSync('public/world/relief.bin')
  const grid = read('index').grid
  const [ox, oz, width, , spacing] = grid
  // Limit conversion to this section of Ellsworth and its approaches.
  const ix = Math.floor((-1450 - ox) / spacing),
    iz = Math.floor((5420 - oz) / spacing)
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
    bernalNext29,
  }
}


const sites = {
  // Station, depth, median roof elevation and number of glazed openings.
  '0128857': [40, 12, 95.72, 6],
  '0137120': [47, 12, 94.81, 6],
  '0081436': [55, 12, 94.18, 6],
  '0125101': [62.83, 12, 95.35, 3],
  '0129426': [70.04, 13, 92.96, 3],
  '0141109': [78, 11, 90.44, 2],
  '0144701': [-54, 12.06, 97.92, 4],
  '0145612': [-62.98, 11, 97.32, 6],
  '0156124': [-69.34, 13, 94.46, 1],
  '0110220': [-80.51, 11, 92.25, 1],
}
const routes = {
  '0128857': [[37.21, 'arched gate', 89.77, 7.23], [41.88, 'garage', 89.24, 6.67]],
  '0137120': [[44.861, 'left recess', 88.81, 7.68], [46.019, 'right recess', 88.66, 7.68], [49.53, 'garage', 88.22, 6.67]],
  '0081436': [[54.52, 'garage', 87.53, 6.67], [58.37, 'narrow entrance', 86.91, 7.23]],
  '0125101': [[62.735, 'gated entry', 86.23, 7.35], [64.84, 'garage', 86.05, 6.62]],
  '0129426': [[67.29, 'garden entry', 85.54, 8.23]],
  '0141109': [[77.02, 'garage', 84.54, 6.79], [80.6, 'entry recess', 84.01, 7.99]],
  '0144701': [
    [-56.09, 'lower landing', 89.68, 8.51, [[-58.78, 7.19], [-56.09, 7.19]]],
    [-52.07, 'upper landing', 92.16, 8.51, [[-58.78, 7.19], [-56.09, 7.19], [-52.07, 7.19]]],
  ],
  '0145612': [
    [-65.145, 'garage', 87.37, 8.81],
    [-63.1, 'red door', 89.97, 8.54, [[-59.38, 7.35], [-63.1, 7.35]]],
  ],
  '0156124': [
    [-68.16, 'dark garage', 87.01, 9.48],
    [-67.96, 'upper entrance', 89.41, 9.48, [[-73.23, 7.42], [-67.96, 7.42]]],
  ],
  '0110220': [
    [-80.51, 'green garage', 85.01, 8.58],
    [-75.14, 'deck entrance', 88.03, 9.62, [[-74.11, 7.25], [-78.14, 7.25], [-78.14, 8.54], [-75.14, 8.54]]],
  ],
}
const sidewalk = {
  street: 'Ellsworth',
  center: [[-1339.37, 5459.28], [-1369.02, 5590]],
  routes: [[5.06, 36.65, 81.12], [-5.87, 51.9, 81.9]],
}
function probes() {
  const [[x, z], [X, Z]] = sidewalk.center
  const L = Math.hypot(X - x, Z - z), dx = (X - x) / L, dz = (Z - z) / L
  return Object.entries(routes).flatMap(([id, rows]) =>
    rows.map(([u, kind, sill, setback, via = []]) => ({
      id, u, kind, sill, setback, via, x, z, dx: Math.sign(u) * dx, dz: Math.sign(u) * dz,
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
    const start = at(row.via[0]?.[0] ?? u, startD),
      [tx, tz] = at(u, -setback)
    w.spawn(...start)
    const ground = w.position.y - 0.88
    const errors = []
    function visit([t, q]) {
      const [x, z] = at(t, -q)
      go(x, z)
      errors.push(Math.hypot(w.position.x - x, w.position.z - z))
    }
    row.via.forEach(visit)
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
    for (let k = row.via.length - 1; k >= 0; k--) visit(row.via[k])
    go(...start)
    const out = [w.position.x, w.position.z]
    const err = Math.hypot(out[0] - start[0], out[1] - start[1]),
      ret = Math.hypot(stop[0] - out[0], stop[1] - out[1])
    walk.push({ ...row, start, stop, out, feet, d, gap, err, ret, errors, rise: feet - ground })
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
    const points = [[36.65, 5.06], [49.53, 5.19], [68.45, 5.17], [81.12, 5.06]]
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
  const { batch, measuredRoof, bernalNext29 } = await scene(t)
  const near = batch(),
    far = batch(),
    tests = probes()
  const built = lots.filter((l) => bernalNext29(near, l, true))
  assert.deepEqual(built.map((l) => l.id).sort(), Object.keys(sites).sort())
  for (const lot of built) {
    const { p, id } = lot,
      [sample, depth, h, windows] = sites[id]
    const front = batch()
    assert.deepEqual(bernalNext29(far, lot, false), bernalNext29(front, lot, true))
    const group = tests.filter((r) => r.id === id)
    const { x, z, dx, dz } = group[0]
    const at = (u, d) => measuredRoof(lot, x + u * dx - d * dz, z + u * dz + d * dx)
    assert.equal(at(sample, -depth), h, id)
    assert.ok(at(sample, -4.67) < h - 1, id)
    if (['0125101', '0129426', '0145612', '0156124'].includes(id))
      assert.ok(at(sample - 1.5, -depth) < h - 0.4)
    assert.equal(front.surfaces.get('glass')?.xyz.length ?? 0, 12 * windows, id)
    const flat = front.surfaces.get('flat')
    const highest = flat.xyz.reduce((top, v, k) => (k % 3 === 1 ? Math.max(top, v) : top), -Infinity)
    const tip = id === '0128857' ? h + 0.396 : h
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
    assert.equal(bernalNext29(near, { ...lot, id: '0000000' }, true), undefined)
    assert.equal(bernalNext29(near, { ...lot, p: p.slice(1) }, true), undefined)
    assert.equal(bernalNext29(near, { ...lot, p: [[p[0][0], 0], ...p.slice(1)] }, true), undefined)
  }
  for (const b of [near, far]) {
    for (const data of b.surfaces.values()) assert.ok(data.xyz.every(Number.isFinite))
    for (const data of b.instances.values()) assert.ok(data.matrices.every(Number.isFinite))
  }
  assert.ok(far.surfaces.get('flat').index.length < near.surfaces.get('flat').index.length)
})
test('All twenty upper Ellsworth approaches, returns and both sidewalks remain walkable', async (t) => {
  const { batch, walker, terrain, bernalNext29 } = await scene(t)
  const b = batch(),
    player = walker(),
    access = { walker: player, colliders: [] }
  t.after(() => player.world.free())
  const mesh = new PlaneGeometry(190, 190, 38, 38).rotateX(-Math.PI / 2).translate(-1358, 0, 5515)
  const pts = mesh.attributes.position
  for (let j = 0; j < pts.count; j++) pts.setY(j, terrain.at(pts.getX(j), pts.getZ(j)))
  player.ground(new Mesh(mesh))
  for (const lot of lots.filter((l) => l.id in sites))
    for (const part of bernalNext29(b, lot, true, access)) player.wall(part.p, part.base, part.top)
  for (const [x, z] of read('-6_22').t)
    if (x > -1390 && x < -1330 && z > 5480 && z < 5550) player.box(x, terrain.at(x, z) + 2, z, 0.5, 4, 0.5)
  assert.equal(access.colliders.length, 12)
  const { walk, paths, links } = exercise(player, probes(), sidewalk)
  assert.equal(walk.length, 20)
  const failed = walk.filter(
    (r) =>
      Math.abs(r.gap - 0.33) > 0.05 || r.d > 0.45 || Math.abs(r.feet - r.sill) > 0.07 || r.err > 0.18 || r.ret < 1.05 || r.errors.some((v) => v > 0.035),
  )
  assert.deepEqual(
    failed.map(({ id, kind, feet, sill, gap, d, err, ret, errors }) => ({ id, kind, feet, sill, gap, d, err, ret, errors })),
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
