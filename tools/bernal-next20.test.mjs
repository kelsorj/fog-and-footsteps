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
  const { bernalNext20 } = await vite.ssrLoadModule('/src/bernalNext20.ts')
  const bytes = readFileSync('public/world/relief.bin')
  const grid = read('index').grid
  const [ox, oz, width, , spacing] = grid
  // Limit conversion to this section of Ripley and its approaches.
  const ix = Math.floor((-966 - ox) / spacing),
    iz = Math.floor((5150 - oz) / spacing)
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
    bernalNext20,
  }
}

const sites = {
  // Station and depth within each measured ridge or plate, elevation and window groups.
  '0081358': [117.765, 14.05, 55.35, 4],
  '0135624': [98.513, 14.83, 54.14, 5],
  '0054158': [89.04, 18.142, 59.2, 4],
  '0074479': [80.046, 16.092, 59.56, 7],
  '0146445': [71.478, 16.57, 63.48, 6],
  '0145223': [62.681, 17.1, 66.47, 2],
  '0155897': [44.814, 19.02, 74.78, 5],
  '0086482': [33.567, 19.746, 79.39, 7],
}
const routes = {
  '0081358': [
    [115.412, 'garage', 45.992, 10.17],
    [117.577, 'lower door', 46.687, 11.522],
    [117.577, 'side stair', 49.021, 10.17, 122.667, 9.595],
  ],
  '0135624': [
    [94.992, 'arched stair', 51.376, 14.901],
    [98.413, 'garage', 48.055, 10.188],
  ],
  '0054158': [
    [86.884, 'left garage', 51.094, 15.497],
    [89.619, 'entry', 51.094, 15.783],
    [92.36, 'right garage', 51.094, 15.497],
  ],
  '0074479': [
    [80.206, 'garage', 52.568, 13.32],
    [83.05, 'stoop', 52.721, 14.361],
  ],
  '0146445': [
    [70.66, 'stair', 57.727, 13.516],
    [73.608, 'garage', 54.475, 13.516],
  ],
  '0145223': [
    [62.587, 'stair', 60.966, 14.327],
    [65.137, 'garage', 57.874, 14.327],
  ],
  '0155897': [
    [44.973, 'porch', 68.331, 14.478, 43.097, 13.926],
    [47.243, 'lower door', 65.763, 14.478],
  ],
  '0086482': [
    [31.572, 'terrace garage', 68.281, 9.434],
    [34.936, 'back garage', 68.454, 15.367],
  ],
}
const sidewalk = {
  street: 'Ripley',
  points: [
    [-788.38, 5223.97],
    [-937.93, 5211.7],
  ],
  offset: 5.72,
}
function probes() {
  const [[x, z], [X, Z]] = sidewalk.points
  const len = Math.hypot(X - x, Z - z)
  return Object.entries(routes).flatMap(([id, rows]) =>
    rows.map(([u, kind, sill, setback, startU = u, turnQ = 0]) => ({
      id,
      u,
      kind,
      sill,
      setback,
      x,
      z,
      dx: (X - x) / len,
      dz: (Z - z) / len,
      startD: -sidewalk.offset,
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
    for (let j = 0; j < 357; j++) {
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
  // Track the south sidewalk by projection along the surveyed road.
  const paths = []
  const {
    street,
    offset,
    points: [[x, z], [X, Z]],
  } = sidewalk
  const L = Math.hypot(X - x, Z - z),
    dx = (X - x) / L,
    dz = (Z - z) / L
  const route = [14, 73, 135].map((t) => [x + t * dx + offset * dz, z + t * dz - offset * dx])
  for (const sign of [1, -1]) {
    const [start, turn, end] = sign === 1 ? route : route.slice().reverse()
    w.spawn(...start)
    const lower = w.position.y
    let distance = 0,
      goal = 0,
      driftMax = 0
    for (const [[x, z], [X, Z]] of [
      [start, turn],
      [turn, end],
    ]) {
      const L = Math.hypot(X - x, Z - z),
        a = (X - x) / L,
        c = (Z - z) / L
      let progress = 0
      for (let j = 0; j < 2000 && progress < L - 0.02; j++) {
        const px = w.position.x - x,
          pz = w.position.z - z
        const e = px * c - pz * a
        driftMax = Math.max(driftMax, Math.abs(e))
        const drift = Math.min(0.31, Math.max(-0.31, 2.7 * e))
        progress = px * a + pz * c
        w.tick(a - drift * c, c + drift * a, Math.min(3, Math.max(0.02, 4 * (L - progress))))
      }
      goal += L - 0.025
      distance += progress
    }
    paths.push({
      street,
      offset,
      goal,
      sign,
      distance,
      driftMax,
      start,
      end: [w.position.x, w.position.z],
      deltaY: w.position.y - lower,
    })
  }
  return { walk, paths }
}
const lots = read('-4_20').b
test('South Ripley ridge heights and entrance planes match the measured row', async (t) => {
  const { batch, measuredRoof, bernalNext20 } = await scene(t)
  const near = batch(),
    far = batch(),
    tests = probes()
  const built = lots.filter((l) => bernalNext20(near, l, true))
  assert.deepEqual(built.map((l) => l.id).sort(), Object.keys(sites).sort())
  for (const lot of built) {
    const { p, id } = lot,
      [sample, depth, h, windows] = sites[id]
    const front = batch()
    assert.deepEqual(bernalNext20(far, lot, false), bernalNext20(front, lot, true))
    const group = tests.filter((r) => r.id === id)
    const { x, z, dx, dz } = group[0]
    const at = (u, d) => measuredRoof(lot, x + u * dx - d * dz, z + u * dz + d * dx)
    assert.equal(at(sample, -depth), h, id)
    assert.ok(at(sample, -6.11) < h - 1, id)
    assert.equal(front.surfaces.get('glass').xyz.length, 12 * windows, id)
    const flat = front.surfaces.get('flat')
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
        // The upper ray crosses the center bar on the blue door grille.
        if (id === '0146445' && kind === 'stair' && h === 1.31)
          assert.ok(Math.abs(first - (setback - 0.091)) < 0.001, 'Blue entry grille')
        else assert.ok(first >= setback - 0.086 && first <= setback - 0.01, id + ' ' + kind + ' at ' + first)
      }
    }
    assert.equal(bernalNext20(near, { ...lot, id: '0000000' }, true), undefined)
    assert.equal(bernalNext20(near, { ...lot, p: p.slice(1) }, true), undefined)
    assert.equal(bernalNext20(near, { ...lot, p: [[p[0][0], 0], ...p.slice(1)] }, true), undefined)
  }
  for (const b of [near, far]) {
    for (const data of b.surfaces.values()) assert.ok(data.xyz.every(Number.isFinite))
    for (const data of b.instances.values()) assert.ok(data.matrices.every(Number.isFinite))
  }
  assert.ok(far.surfaces.get('flat').index.length < near.surfaces.get('flat').index.length)
})
test('All 18 Ripley approaches, stair descents and both directions of the south sidewalk remain walkable', async (t) => {
  const { batch, walker, terrain, bernalNext20 } = await scene(t)
  const b = batch(),
    player = walker(),
    access = { walker: player, colliders: [] }
  t.after(() => player.world.free())
  const mesh = new PlaneGeometry(190, 190, 38, 38).rotateX(-Math.PI / 2).translate(-865, 0, 5220)
  const pts = mesh.attributes.position
  for (let j = 0; j < pts.count; j++) pts.setY(j, terrain.at(pts.getX(j), pts.getZ(j)))
  player.ground(new Mesh(mesh))
  for (const lot of lots.filter((l) => l.id in sites))
    for (const part of bernalNext20(b, lot, true, access)) player.wall(part.p, part.base, part.top)
  for (const [x, z] of read('-4_20').t)
    if (x > -947 && x < -770 && z > 5199 && z < 5269) player.box(x, terrain.at(x, z) + 2, z, 0.5, 4, 0.5)
  assert.equal(access.colliders.length, 24)
  const { walk, paths } = exercise(player, probes(), sidewalk)
  assert.equal(walk.length, 18)
  for (const [kind, minRise] of [['side stair', 3.35], ['arched stair', 2.85], ['porch', 3.95]]) {
    assert.ok(walk.find((r) => r.kind === kind).rise > minRise, kind)
  }
  const failed = walk.filter(
    (r) =>
      Math.abs(r.gap - 0.33) > 0.05 || r.d > 0.45 || Math.abs(r.feet - r.sill) > 0.07 || r.err > 0.18 || r.ret < 1.05,
  )
  assert.deepEqual(
    failed.map(({ id, kind, feet, sill, gap, d, err, ret }) => ({ id, kind, feet, sill, gap, d, err, ret })),
    [],
  )
  const road = read('-4_20').r.find(
    ([name, , p]) =>
      name === sidewalk.street && sidewalk.points.every(([x, z], i) => p[1 - i]?.[0] === x && p[1 - i]?.[1] === z),
  )
  assert.ok(road, 'Upper Ripley must follow the road segment')
  assert.equal(paths.length, 2)
  for (const path of paths) {
    assert.ok(path.goal > 120)
    assert.ok(path.distance >= path.goal && path.driftMax < 0.19, JSON.stringify(path))
    assert.ok(Math.abs(path.offset) - path.driftMax - road[1] / 2 > 0.4)
  }
})
