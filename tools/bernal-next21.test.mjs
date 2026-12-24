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
  const { bernalNext21 } = await vite.ssrLoadModule('/src/bernalNext21.ts')
  const bytes = readFileSync('public/world/relief.bin')
  const grid = read('index').grid
  const [ox, oz, width, , spacing] = grid
  // Limit conversion to this section of Ripley and its approaches.
  const ix = Math.floor((-1090 - ox) / spacing),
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
    bernalNext21,
  }
}

const sites = {
  // Main roof or raised rear sample, absolute height and glazed groups.
  '0094482': [13.9, 13.5, 52.1, 3],
  '0092441': [24.6, 14.3, 53.33, 2],
  '0111421': [32.35, 13.6, 54.9, 2],
  '0121990': [38.76, 14.2, 58.97, 5],
  '0125177': [49.25, 14.58, 59.93, 5],
  '0058875': [61.874, 14.5, 63.68, 5],
  '0162783': [69.36, 9.3, 55.42, 0],
  '0025144': [76.85, 13.25, 58.71, 2],
  '0135908': [85.702, 13.93, 64.25, 3],
}
const routes = {
  '0094482': [
    [13.148, 'entry', 46.219, 9.588],
    [16.754, 'garage', 46.384, 9.588],
  ],
  '0092441': [
    [21.136, 'gate', 47.433, 9.477],
    [25.126, 'garage', 47.579, 9.477],
  ],
  '0111421': [
    [29.417, 'gate', 48.676, 9.548],
    [33.208, 'garage', 49.078, 9.548],
  ],
  '0121990': [
    [38.017, 'garage', 49.997, 10.27],
    [41.387, 'entry', 50.698, 10.27],
  ],
  '0125177': [
    [46.972, 'entry', 51.354, 10.27],
    [50.691, 'garage', 51.569, 10.27],
  ],
  '0058875': [
    [60.748, 'center door', 52.65, 9.769],
    [64.691, 'side door', 53.114, 9.331],
  ],
  '0162783': [
    [67.366, 'left garage', 53.18, 8.128],
    [70.259, 'right garage', 53.456, 8.128],
  ],
  '0025144': [
    [72.925, 'entry', 54.072, 8.647],
    [75.373, 'left garage', 54.369, 8.647],
    [78.955, 'right garage', 54.65, 8.647],
  ],
  '0135908': [
    [82.664, 'left garage', 55.196, 8.69],
    [86.606, 'right garage', 55.559, 8.69],
    [88.797, 'entry', 55.76, 8.69],
  ],
}
const sidewalk = {
  street: 'Ripley',
  points: [
    [-937.93, 5211.7],
    [-1023.29, 5204.7],
  ],
  offset: 5.036,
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
    for (let j = 0; j < 186; j++) {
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
  const route = [6.32, 43, 83.22].map((t) => [x + t * dx + offset * dz, z + t * dz - offset * dx])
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
const lots = [...read('-4_20').b, ...read('-5_20').b]
test('Ripley west of Alabama roof heights and entrance planes match the measured row', async (t) => {
  const { batch, measuredRoof, bernalNext21 } = await scene(t)
  const near = batch(),
    far = batch(),
    tests = probes()
  const built = lots.filter((l) => bernalNext21(near, l, true))
  assert.deepEqual(built.map((l) => l.id).sort(), Object.keys(sites).sort())
  for (const lot of built) {
    const { p, id } = lot,
      [sample, depth, h, windows] = sites[id]
    const front = batch()
    assert.deepEqual(bernalNext21(far, lot, false), bernalNext21(front, lot, true))
    const group = tests.filter((r) => r.id === id)
    const { x, z, dx, dz } = group[0]
    const at = (u, d) => measuredRoof(lot, x + u * dx - d * dz, z + u * dz + d * dx)
    assert.equal(at(sample, -depth), h, id)
    assert.ok(at(sample, -6.11) < h - 1, id)
    assert.equal(front.surfaces.get('glass')?.xyz.length ?? 0, 12 * windows, id)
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
        if (id === '0094482' && kind === 'entry' && h > 1)
          assert.ok(Math.abs(first - (setback - 0.096)) < 0.001, 'Corner glazing')
        else if (id === '0058875' && kind === 'center door')
          assert.ok(Math.abs(first - (setback - 0.101)) < 0.001, 'Glass door')
        else assert.ok(first >= setback - 0.086 && first <= setback - 0.01, id + ' ' + kind + ' at ' + first)
      }
    }
    assert.equal(bernalNext21(near, { ...lot, id: '0000000' }, true), undefined)
    assert.equal(bernalNext21(near, { ...lot, p: p.slice(1) }, true), undefined)
    assert.equal(bernalNext21(near, { ...lot, p: [[p[0][0], 0], ...p.slice(1)] }, true), undefined)
  }
  for (const b of [near, far]) {
    for (const data of b.surfaces.values()) assert.ok(data.xyz.every(Number.isFinite))
    for (const data of b.instances.values()) assert.ok(data.matrices.every(Number.isFinite))
  }
  assert.ok(far.surfaces.get('flat').index.length < near.surfaces.get('flat').index.length)
})
test('All 20 west Ripley approaches, stair descents and both directions of the south sidewalk remain walkable', async (t) => {
  const { batch, walker, terrain, bernalNext21 } = await scene(t)
  const b = batch(),
    player = walker(),
    access = { walker: player, colliders: [] }
  t.after(() => player.world.free())
  const mesh = new PlaneGeometry(190, 190, 38, 38).rotateX(-Math.PI / 2).translate(-985, 0, 5210)
  const pts = mesh.attributes.position
  for (let j = 0; j < pts.count; j++) pts.setY(j, terrain.at(pts.getX(j), pts.getZ(j)))
  player.ground(new Mesh(mesh))
  for (const lot of lots.filter((l) => l.id in sites))
    for (const part of bernalNext21(b, lot, true, access)) player.wall(part.p, part.base, part.top)
  for (const [x, z] of [...read('-4_20').t, ...read('-5_20').t])
    if (x > -1067 && x < -890 && z > 5185 && z < 5269) player.box(x, terrain.at(x, z) + 2, z, 0.5, 4, 0.5)
  assert.equal(access.colliders.length, 24)
  const { walk, paths } = exercise(player, probes(), sidewalk)
  assert.equal(walk.length, 20)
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
    assert.ok(path.goal > 76)
    assert.ok(path.distance >= path.goal && path.driftMax < 0.19, JSON.stringify(path))
    assert.ok(Math.abs(path.offset) - path.driftMax - road[1] / 2 > 0.4)
  }
})
