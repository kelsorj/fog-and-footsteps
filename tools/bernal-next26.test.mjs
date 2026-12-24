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
  const { bernalNext26 } = await vite.ssrLoadModule('/src/bernalNext26.ts')
  const bytes = readFileSync('public/world/relief.bin')
  const grid = read('index').grid
  const [ox, oz, width, , spacing] = grid
  // Limit conversion to this section of Nevada and its approaches.
  const ix = Math.floor((-1175 - ox) / spacing),
    iz = Math.floor((5470 - oz) / spacing)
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
    bernalNext26,
  }
}


const sites = {
  // Ridge or deck control and the number of upper and lower glass groups.
  '0094196': [-73.55, 16.5, 53.95, 3],
  '0052775': [-81.25, 15.5, 51.74, 3],
  '0120979': [-89.26, 17, 51.09, 3],
  '0102896': [-98.43, 17, 50.24, 3],
  '0130556': [74.5, 13.5, 49.65, 5],
  '0110083': [82.33, 11.55, 49.88, 5],
  '0106310': [89.9, 11.4, 49.25, 5],
  '0057374': [99.05, 11.5, 48.31, 5],
}
const routes = {
  '0094196': [[-76.53, 'red gate', 45.52, 9.47]],
  '0052775': [
    [-80.48, 'patio', 45.21, 11.42],
    [-83.08, 'garage', 44.285, 10.49],
  ],
  '0120979': [
    [-86.83, 'white grille', 44.28, 10.29],
    [-91.51, 'garage', 43.72, 11.45],
  ],
  '0102896': [
    [-101.06, 'dark grille', 43.17, 10.09],
    [-96.77, 'garage', 43.29, 11.49],
  ],
  '0130556': [
    [76.33, 'upper landing', 46.37, 10.65],
    [73.45, 'garage', 44.254, 9.88],
  ],
  '0110083': [
    [80.39, 'grille', 43.69, 7.75],
    [84.18, 'garage', 43.27, 8.77],
  ],
  '0106310': [
    [88.23, 'grille', 42.923, 7.75],
    [91.88, 'garage', 42.552, 8.64],
  ],
  '0057374': [
    [96.39, 'grille', 42.179, 7.999],
    [99.83, 'garage', 41.85, 8.64],
  ],
}
const sidewalk = {
  street: 'Nevada',
  center: [
    [-1063.81, 5528.86],
    [-1101.7, 5690.5],
  ],
  // Overlap the two eastern routes between the trees at 75 and 95.
  routes: [
    [5.47, 70.7, 88.6],
    [6.01, 78.4, 101.5],
    [-6.74, 69.34, 103.25],
  ],
}
function probes() {
  const [[x, z], [X, Z]] = sidewalk.center
  const L = Math.hypot(X - x, Z - z)
  return Object.entries(routes).flatMap(([id, rows]) =>
    rows.map(([u, kind, sill, setback]) => ({
      id,
      u,
      kind,
      sill,
      setback,
      x,
      z,
      dx: (Math.sign(u) * (X - x)) / L,
      dz: (Math.sign(u) * (Z - z)) / L,
      startD: u < 0 ? -6.74 : u < 93 ? -5.47 : -6.01,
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
    const points = [[70.7, 5.47], [79, 5.47], [82, 6.01], [101.5, 6.01]]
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
const lots = read('-5_22').b
test('Lower Nevada roof heights and entrance planes match the measured row', async (t) => {
  const { batch, measuredRoof, bernalNext26 } = await scene(t)
  const near = batch(),
    far = batch(),
    tests = probes()
  const built = lots.filter((l) => bernalNext26(near, l, true))
  assert.deepEqual(built.map((l) => l.id).sort(), Object.keys(sites).sort())
  for (const lot of built) {
    const { p, id } = lot,
      [sample, depth, h, windows] = sites[id]
    const front = batch()
    assert.deepEqual(bernalNext26(far, lot, false), bernalNext26(front, lot, true))
    const group = tests.filter((r) => r.id === id)
    const { x, z, dx, dz } = group[0]
    const at = (u, d) => measuredRoof(lot, x + u * dx - d * dz, z + u * dz + d * dx)
    assert.equal(at(sample, -depth), h, id)
    assert.ok(at(sample, -5.78) < h - 1, id)
    if (id === '0120979' || id === '0102896' || id === '0094196') {
      assert.ok(at(sample + 2.78, -depth) < h - 0.35, id + ' ridge should drop to eaves')
      assert.ok(at(sample - 2.78, -depth) < h - 0.35, id + ' ridge should drop to eaves')
    }
    assert.equal(front.surfaces.get('glass')?.xyz.length ?? 0, 12 * windows, id)
    const flat = front.surfaces.get('flat')
    const highest = flat.xyz.reduce((top, v, k) => (k % 3 === 1 ? Math.max(top, v) : top), -Infinity)
    // The gable ridge sits behind the stepped street parapet. Bowed
    // 0130556 has a raised lip and the two tile hoods stand above the deck.
    const tip = {
      '0120979': 51.499, '0102896': 50.589, '0130556': 50.46,
      '0110083': 50.365, '0106310': 49.403,
    }[id] ?? h
    assert.ok(Math.abs(highest - tip) < 0.001, id + ' missing roof detail, height ' + highest)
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
    assert.equal(bernalNext26(near, { ...lot, id: '0000000' }, true), undefined)
    assert.equal(bernalNext26(near, { ...lot, p: p.slice(1) }, true), undefined)
    assert.equal(bernalNext26(near, { ...lot, p: [[p[0][0], 0], ...p.slice(1)] }, true), undefined)
  }
  for (const b of [near, far]) {
    for (const data of b.surfaces.values()) assert.ok(data.xyz.every(Number.isFinite))
    for (const data of b.instances.values()) assert.ok(data.matrices.every(Number.isFinite))
  }
  assert.ok(far.surfaces.get('flat').index.length < near.surfaces.get('flat').index.length)
})
test('All fifteen Nevada approaches, returns and both sidewalks remain walkable', async (t) => {
  const { batch, walker, terrain, bernalNext26 } = await scene(t)
  const b = batch(),
    player = walker(),
    access = { walker: player, colliders: [] }
  t.after(() => player.world.free())
  const mesh = new PlaneGeometry(190, 190, 38, 38).rotateX(-Math.PI / 2).translate(-1085, 0, 5615)
  const pts = mesh.attributes.position
  for (let j = 0; j < pts.count; j++) pts.setY(j, terrain.at(pts.getX(j), pts.getZ(j)))
  player.ground(new Mesh(mesh))
  for (const lot of lots.filter((l) => l.id in sites))
    for (const part of bernalNext26(b, lot, true, access)) player.wall(part.p, part.base, part.top)
  for (const [x, z] of read('-5_22').t)
    if (x > -1120 && x < -1040 && z > 5570 && z < 5660) player.box(x, terrain.at(x, z) + 2, z, 0.5, 4, 0.5)
  assert.equal(access.colliders.length, 10)
  const { walk, paths, links } = exercise(player, probes(), sidewalk)
  assert.equal(walk.length, 15)
  const failed = walk.filter(
    (r) =>
      Math.abs(r.gap - 0.33) > 0.05 || r.d > 0.45 || Math.abs(r.feet - r.sill) > 0.07 || r.err > 0.18 || r.ret < 1.05,
  )
  assert.deepEqual(
    failed.map(({ id, kind, feet, sill, gap, d, err, ret }) => ({ id, kind, feet, sill, gap, d, err, ret })),
    [],
  )
  const roads = read('-5_22').r.filter(([name]) => name === sidewalk.street)
  for (const [x, z] of sidewalk.center)
    assert.ok(
      roads.some(([, w, p]) => w === 9 && p.some(([a, b]) => x === a && z === b)),
      'Nevada centerline',
    )
  assert.equal(links.length, 2)
  for (const { errors } of links) assert.ok(errors.length === 3 && errors.every((e) => e < 0.035))
  assert.equal(paths.length, 6)
  for (const path of paths) {
    assert.ok(path.goal > 17)
    assert.ok(path.distance >= path.goal && path.driftMax < 0.19, JSON.stringify(path))
    assert.ok(Math.abs(path.offset) - path.driftMax - 9 / 2 > 0.4)
  }
})
