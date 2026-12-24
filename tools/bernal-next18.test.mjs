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
  const { bernalNext18 } = await vite.ssrLoadModule('/src/bernalNext18.ts')
  const bytes = readFileSync('public/world/relief.bin')
  const grid = read('index').grid
  const [ox, oz, width, , spacing] = grid
  // Limit conversion to this section of Franconia and its approaches.
  const ix = Math.floor((-800 - ox) / spacing),
    iz = Math.floor((5180 - oz) / spacing)
  const n = Math.ceil(175 / spacing) + 1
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
    bernalNext18,
  }
}

const sites = {
  // Ring edge, roof lip depth, roof elevation, high point, number of window groups
  '0126586': [3, 1.23, 70.81, 72.54, 4],
  '0114118': [2, 2.79, 72.59, 74.42, 3],
  '0144724': [1, 1.19, 72.61, 72.8, 3],
  '0144508': [1, 1.21, 72.51, 72.68, 3],
  '0151498': [1, 1.16, 72.61, 72.73, 3],
  '0150570': [1, 1.24, 72.48, 72.69, 3],
  '0148584': [1, 1.23, 72.4, 72.5, 3],
}
const routes = {
  '0126586': [[4.38, 'porch', 67.93, 3.74]],
  '0114118': [
    [3.878, 'stair', 70.171, 3.1],
    [5.56, 'garage', 66.61, 1.479],
  ],
  '0144724': [
    [5.92, 'entry', 66.67, 2.77],
    [1.82, 'garage', 66.63, 2.18],
  ],
  '0144508': [
    [7.38, 'entry', 66.73, 2.84],
    [2.09, 'garage', 66.71, 2.1],
  ],
  '0151498': [
    [6.31, 'gate', 66.72, 2.014],
    [1.79, 'garage', 66.74, 2.11],
  ],
  '0150570': [
    [6.58, 'gate', 66.58, 2.034],
    [1.87, 'garage', 66.68, 2.13],
  ],
  '0148584': [
    [7.01, 'entry', 66.51, 2.93],
    [1.89, 'garage', 66.46, 2.25],
  ],
}
const sidewalk = {
  street: 'Franconia',
  points: [
    [-710.18, 5238.81],
    [-725.88, 5274.49],
    [-756.88, 5317.08],
  ],
  offset: 5.72,
}
function probes(lots) {
  const tests = []
  for (const [id, approaches] of Object.entries(routes)) {
    const p = lots.find((r) => r.id === id).p,
      side = sites[id][0]
    const [x, z] = p[side],
      [X, Z] = p[(side + 1) % p.length],
      L = Math.hypot(X - x, Z - z)
    const dx = (X - x) / L,
      dz = (Z - z) / L
    for (const [u, kind, sill, setback] of approaches) {
      const startU = kind === 'stair' ? 0.611 : u
      const j = id === '0148584' || (id === '0150570' && kind === 'gate') ? 1 : 0
      const [[a, c], [b, d]] = sidewalk.points.slice(j)
      const startD =
        ((x + startU * dx - a) * (d - c) -
          (z + startU * dz - c) * (b - a) -
          Math.hypot(b - a, d - c) * sidewalk.offset) /
        (dz * (d - c) + dx * (b - a))
      tests.push({ id, side, u, kind, sill, setback, x, z, dx, dz, startD, startU })
    }
  }
  return tests
}
function exercise(w, tests, sidewalk) {
  const walk = []
  function go(X, Z) {
    for (let i = 0; i < 350; i++) {
      const a = X - w.position.x,
        c = Z - w.position.z,
        l = Math.hypot(a, c)
      if (l < 0.012) break
      w.tick(a / l, c / l, Math.min(2.4, 4 * l))
    }
    for (let i = 0; i < 24; i++) w.tick(0, 0, 0)
  }
  for (const row of tests) {
    const { u, x, z, dx, dz, startU, startD, kind, setback } = row
    const at = (t, v) => [x + t * dx - dz * v, z + t * dz + dx * v]
    const start = at(startU, startD),
      [tx, tz] = at(u, -setback)
    const corners = kind === 'stair' ? [at(startU, -2.466), at(u, -2.466)] : []
    w.spawn(...start)
    const ground = w.position.y - 0.88
    for (const turn of corners) go(...turn)
    for (let i = 0; i < 240; i++) w.tick(dz, -dx, 2.8)
    for (let i = 0; i < 22; i++) w.tick(0, 0, 0)
    const stop = [w.position.x, w.position.z],
      feet = w.position.y - 0.88
    const d = Math.hypot(stop[0] - tx, stop[1] - tz),
      gap = (stop[1] - tz) * dx - (stop[0] - tx) * dz
    for (const turn of corners.reverse()) go(...turn)
    go(...start)
    const out = [w.position.x, w.position.z]
    const err = Math.hypot(out[0] - start[0], out[1] - start[1]),
      ret = Math.hypot(stop[0] - out[0], stop[1] - out[1])
    walk.push({ ...row, start, stop, out, feet, d, gap, err, ret, rise: feet - ground })
  }
  // Follow both tangents and their shared offset intersection at the bend.
  const paths = []
  const { street, offset, points } = sidewalk
  const tangents = points.slice(1).map(([x, z], j) => {
    const dx = x - points[j][0],
      dz = z - points[j][1],
      L = Math.hypot(dx, dz)
    return [dx / L, dz / L]
  })
  const [[a, c], [b, d]] = tangents
  const k = offset / (1 + a * b + c * d)
  const route = [
    [points[0][0] + offset * c, points[0][1] - offset * a],
    [points[1][0] + k * (c + d), points[1][1] - k * (a + b)],
    [points[1][0] + d * offset + 12 * b, points[1][1] - b * offset + 12 * d],
  ]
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
      for (let j = 0; j < 1300 && progress < L - 0.02; j++) {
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
const lots = [...read('-3_21').b, ...read('-3_20').b]
test('East Franconia roof profiles and projecting walls follow the measured sections', async (t) => {
  const { batch, measuredRoof, bernalNext18 } = await scene(t)
  const near = batch(),
    far = batch(),
    tests = probes(lots)
  const built = lots.filter((l) => bernalNext18(near, l, true))
  assert.deepEqual(built.map((l) => l.id).sort(), Object.keys(sites).sort())
  for (const lot of built) {
    const { p, id } = lot,
      [, lip, h, cap, windows] = sites[id]
    const front = batch()
    assert.deepEqual(bernalNext18(far, lot, false), bernalNext18(front, lot, true))
    const group = tests.filter((r) => r.id === id)
    const { x, z, dx, dz } = group[0]
    const at = (u, d) => measuredRoof(lot, x + u * dx - d * dz, z + u * dz + d * dx)
    const peak = id === '0126586' ? 3.92 : id === '0114118' ? 4.22 : 0
    if (peak) {
      assert.equal(at(peak - 0.08, -5.1), cap, id)
      assert.ok(at(0.193, -5.1) < h + 0.3, id)
    } else assert.equal(at(4.1, -5.1), h, id)
    assert.equal(at(peak ? peak + 0.056 : 2.29, -lip - 0.123), cap, id)
    assert.ok(at(2.6, -lip + 0.15) < h - 1, id)
    assert.equal(front.surfaces.get('glass').xyz.length, 12 * windows, id)
    const flat = front.surfaces.get('flat')
    const vertices = flat.index.map((j) => new Vector3().fromArray(flat.xyz, j * 3))
    for (const { u, sill, kind, setback } of group) {
      const origin = 2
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
        const expected = kind === 'gate' ? setback + 0.096 + (id === '0151498' ? 0.55 : 0.58) : setback
        assert.ok(first >= expected - 0.086 && first <= expected - 0.01, id + ' ' + kind + ' at ' + first)
      }
    }
    assert.equal(bernalNext18(near, { ...lot, id: '0000000' }, true), undefined)
    assert.equal(bernalNext18(near, { ...lot, p: p.slice(1) }, true), undefined)
    assert.equal(bernalNext18(near, { ...lot, p: [[p[0][0], 0], ...p.slice(1)] }, true), undefined)
  }
  for (const b of [near, far]) {
    for (const data of b.surfaces.values()) assert.ok(data.xyz.every(Number.isFinite))
    for (const data of b.instances.values()) assert.ok(data.matrices.every(Number.isFinite))
  }
  assert.ok(far.surfaces.get('flat').index.length < near.surfaces.get('flat').index.length)
})
test('All 13 Franconia approaches, both stair descents and the sidewalk bend remain walkable', async (t) => {
  const { batch, walker, terrain, bernalNext18 } = await scene(t)
  const b = batch(),
    player = walker(),
    access = { walker: player, colliders: [] }
  t.after(() => player.world.free())
  const mesh = new PlaneGeometry(150, 150, 30, 30).rotateX(-Math.PI / 2).translate(-715, 0, 5265)
  const pts = mesh.attributes.position
  for (let j = 0; j < pts.count; j++) pts.setY(j, terrain.at(pts.getX(j), pts.getZ(j)))
  player.ground(new Mesh(mesh))
  for (const lot of lots.filter((l) => l.id in sites))
    for (const part of bernalNext18(b, lot, true, access)) player.wall(part.p, part.base, part.top)
  for (const [x, z] of [...read('-3_20').t, ...read('-3_21').t])
    if (x > -750 && x < -680 && z > 5218 && z < 5348) player.box(x, terrain.at(x, z) + 2, z, 0.5, 4, 0.5)
  assert.equal(access.colliders.length, 7)
  const { walk, paths } = exercise(player, probes(lots), sidewalk)
  assert.equal(walk.length, 13)
  const porch = walk.find((r) => r.kind === 'porch')
  const stair = walk.find((r) => r.kind === 'stair')
  assert.ok(porch.rise > 1.2 && porch.rise < 1.6, JSON.stringify(porch))
  assert.ok(stair.rise > 3.4 && stair.rise < 3.8, JSON.stringify(stair))
  const failed = walk.filter(
    (r) =>
      Math.abs(r.gap - 0.33) > 0.05 || r.d > 0.45 || Math.abs(r.feet - r.sill) > 0.07 || r.err > 0.18 || r.ret < 1.05,
  )
  assert.deepEqual(
    failed.map(({ id, kind, feet, sill, gap, d, err, ret }) => ({ id, kind, feet, sill, gap, d, err, ret })),
    [],
  )
  const road = [...read('-3_21').r, ...read('-3_20').r].find(
    ([name, , p]) =>
      name === sidewalk.street && sidewalk.points.every(([x, z], i) => p[i]?.[0] === x && p[i]?.[1] === z),
  )
  assert.ok(road, 'Both segments of the Franconia bend must match the survey')
  for (const path of paths) {
    assert.ok(path.goal > 50)
    assert.ok(path.distance >= path.goal && path.driftMax < 0.19, JSON.stringify(path))
    assert.ok(Math.abs(path.offset) - path.driftMax - road[1] / 2 > 0.4)
  }
})
