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
  const { bernalNext25 } = await vite.ssrLoadModule('/src/bernalNext25.ts')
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
    bernalNext25,
  }
}


const sites = {
  // Station and depth of a USGS roof control, elevation, window groups.
  '0148139': [-28.22, 12.5, 58.16, 2],
  '0090794': [-35.4, 12.8, 57.73, 3],
  '0120573': [-42.85, 17.45, 55.35, 2],
  '0148229': [-50.65, 17.5, 54.69, 2],
  '0051301': [39.21, 16, 58.08, 3],
  '0106135': [50.5, 13.4, 54.27, 1],
  '0129199': [58, 15.4, 53.31, 2],
  '0081289': [67.55, 18.3, 51.18, 6],
}
const routes = {
  '0148139': [
    [-26.27, 'lower door', 52.89, 10.42],
    [-28.37, 'garage', 52.476, 10.42],
    [-24.74, 'side stair', 55.07, 12.42],
  ],
  '0090794': [
    [-32.49, 'grille', 51.596, 9.92],
    [-35.94, 'garage', 51.09, 11.33],
  ],
  '0120573': [
    [-44.53, 'grille', 49.401, 9.85],
    [-41.06, 'garage', 50.079, 10.88],
  ],
  '0148229': [
    [-52.19, 'recess', 48.392, 9.89],
    [-48.81, 'garage', 48.981, 11.12],
  ],
  '0051301': [
    [39.24, 'upper landing', 52.04, 8.24, 35.51, 7.01],
    [42.02, 'garage', 48.98, 8.24],
  ],
  '0106135': [
    [49.24, 'recess', 47.96, 7.46],
    [52.27, 'garage', 47.51, 7.22],
  ],
  '0129199': [
    [56.34, 'grille', 46.82, 7.67],
    [60.06, 'garage', 46.31, 7.43],
  ],
  '0081289': [
    [69.96, 'grille', 44.98, 7.72],
    [66.86, 'garage', 45.34, 8.54],
  ],
}
const sidewalk = {
  street: 'Nevada',
  center: [
    [-1063.81, 5528.86],
    [-1101.7, 5690.5],
  ],
  routes: [
    [5.765, 33.3, 71.9],
    [-7.45, 23.8, 55.16],
  ],
}
function probes() {
  const [[x, z], [X, Z]] = sidewalk.center
  const L = Math.hypot(X - x, Z - z)
  return Object.entries(routes).flatMap(([id, rows]) =>
    rows.map(([u, kind, sill, setback, startU = u, turnQ = 0]) => ({
      id,
      u,
      kind,
      sill,
      setback,
      x,
      z,
      dx: (Math.sign(u) * (X - x)) / L,
      dz: (Math.sign(u) * (Z - z)) / L,
      startD: u < 0 ? -7.45 : -5.765,
      startU,
      turnQ,
    })),
  )
}
function exercise(w, tests, sidewalk) {
  const walk = []
  function go(X, Z) {
    for (let i = 0; i < 475; i++) {
      const a = X - w.position.x,
        c = Z - w.position.z,
        l = Math.hypot(a, c)
      if (l < 0.012) break
      w.tick(a / l, c / l, Math.min(2.4, 4 * l))
    }
    for (let i = 0; i < 24; i++) w.tick(0, 0, 0)
  }
  for (const row of tests) {
    const { u, x, z, dx, dz, startU, startD, setback } = row
    const at = (t, v) => [x + t * dx - dz * v, z + t * dz + dx * v]
    const start = at(startU, startD),
      [tx, tz] = at(u, -setback)
    w.spawn(...start)
    const ground = w.position.y - 0.88
    const corners = row.turnQ ? [at(startU, -row.turnQ), at(u, -row.turnQ)] : []
    for (const target of corners) go(...target)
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
    for (const target of corners.reverse()) go(...target)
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
  return { walk, paths }
}
const lots = read('-5_22').b
test('Nevada below Powhattan roof heights and entrance planes match the measured row', async (t) => {
  const { batch, measuredRoof, bernalNext25 } = await scene(t)
  const near = batch(),
    far = batch(),
    tests = probes()
  const built = lots.filter((l) => bernalNext25(near, l, true))
  assert.deepEqual(built.map((l) => l.id).sort(), Object.keys(sites).sort())
  for (const lot of built) {
    const { p, id } = lot,
      [sample, depth, h, windows] = sites[id]
    const front = batch()
    assert.deepEqual(bernalNext25(far, lot, false), bernalNext25(front, lot, true))
    const group = tests.filter((r) => r.id === id)
    const { x, z, dx, dz } = group[0]
    const at = (u, d) => measuredRoof(lot, x + u * dx - d * dz, z + u * dz + d * dx)
    assert.equal(at(sample, -depth), h, id)
    assert.ok(at(sample, -5.78) < h - 1, id)
    assert.equal(front.surfaces.get('glass')?.xyz.length ?? 0, 12 * windows, id)
    const flat = front.surfaces.get('flat')
    const highest = flat.xyz.reduce((top, v, k) => (k % 3 === 1 ? Math.max(top, v) : top), -Infinity)
    // The little pediment and tile cap project above their measured roof decks.
    const peak = id === '0120573' ? 56.56 : id === '0081289' ? 51.82 : h
    assert.ok(Math.abs(highest - peak) < 0.001, id + ' visible ridge differs from the survey')
    const vertices = flat.index.map((j) => new Vector3().fromArray(flat.xyz, j * 3))
    if (id === '0051301') {
      const attic = front.surfaces.get('glass').xyz
      const i = attic.findIndex((v, j) => j % 3 === 1 && v > 57)
      assert.ok(i > 0)
      const depth = (attic[i - 1] - x) * dz - (attic[i + 1] - z) * dx
      // The attic glazing has to be in front of the gable triangle.
      const pediment = vertices.find((p) => p.y === h && (p.x - x) * dz - (p.z - z) * dx < 9)
      assert.ok(depth < (pediment.x - x) * dz - (pediment.z - z) * dx)
    }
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
        assert.ok(first >= setback - 0.086 && first <= setback + (kind === 'side stair' ? 0.001 : -0.01), id + ' ' + kind + ' at ' + first)
      }
    }
    assert.equal(bernalNext25(near, { ...lot, id: '0000000' }, true), undefined)
    assert.equal(bernalNext25(near, { ...lot, p: p.slice(1) }, true), undefined)
    assert.equal(bernalNext25(near, { ...lot, p: [[p[0][0], 0], ...p.slice(1)] }, true), undefined)
  }
  for (const b of [near, far]) {
    for (const data of b.surfaces.values()) assert.ok(data.xyz.every(Number.isFinite))
    for (const data of b.instances.values()) assert.ok(data.matrices.every(Number.isFinite))
  }
  assert.ok(far.surfaces.get('flat').index.length < near.surfaces.get('flat').index.length)
})
test('All seventeen Nevada approaches, returns and both sidewalks remain walkable', async (t) => {
  const { batch, walker, terrain, bernalNext25 } = await scene(t)
  const b = batch(),
    player = walker(),
    access = { walker: player, colliders: [] }
  t.after(() => player.world.free())
  const mesh = new PlaneGeometry(190, 190, 38, 38).rotateX(-Math.PI / 2).translate(-1080, 0, 5575)
  const pts = mesh.attributes.position
  for (let j = 0; j < pts.count; j++) pts.setY(j, terrain.at(pts.getX(j), pts.getZ(j)))
  player.ground(new Mesh(mesh))
  for (const lot of lots.filter((l) => l.id in sites))
    for (const part of bernalNext25(b, lot, true, access)) player.wall(part.p, part.base, part.top)
  for (const [x, z] of read('-5_22').t)
    if (x > -1120 && x < -1040 && z > 5540 && z < 5620) player.box(x, terrain.at(x, z) + 2, z, 0.5, 4, 0.5)
  assert.equal(access.colliders.length, 13)
  const { walk, paths } = exercise(player, probes(), sidewalk)
  assert.equal(walk.length, 17)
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
  assert.equal(paths.length, 4)
  for (const path of paths) {
    assert.ok(path.goal > 23)
    assert.ok(path.distance >= path.goal && path.driftMax < 0.19, JSON.stringify(path))
    assert.ok(Math.abs(path.offset) - path.driftMax - 9 / 2 > 0.4)
  }
})
