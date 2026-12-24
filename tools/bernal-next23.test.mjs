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
  const { bernalNext23 } = await vite.ssrLoadModule('/src/bernalNext23.ts')
  const bytes = readFileSync('public/world/relief.bin')
  const grid = read('index').grid
  const [ox, oz, width, , spacing] = grid
  // Limit conversion to this section of Esmeralda and its approaches.
  const ix = Math.floor((-955 - ox) / spacing),
    iz = Math.floor((5240 - oz) / spacing)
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
    bernalNext23,
  }
}

const sites = {
  // Measured roof station, depth, elevation and total glazed groups.
  '0099662': [-2.3, 13.1, 79.35, 2],
  '0046441': [6.1, 15, 81.35, 4],
  '0044420': [15, 15, 81.37, 4],
  '0047312': [24, 15, 81.4, 4],
  '0049212': [33.58, 16.85, 78.22, 4],
}
const routes = {
  '0099662': [
    [-4.812, 'entry', 73.569, 10.594],
    [-0.592, 'garage', 73.527, 9.521],
  ],
  '0046441': [
    [3.027, 'left garage', 73.585, 11.109],
    [5.648, 'entry', 73.617, 12.28],
    [6.78, 'side panel', 73.617, 12.28],
    [8.992, 'right garage', 73.564, 11.109],
  ],
  '0044420': [
    [12.367, 'left garage', 73.38, 11.195],
    [14.735, 'inner door', 73.412, 12.366],
    [15.959, 'white door', 73.412, 12.366],
    [18.127, 'right garage', 73.213, 11.195],
  ],
  '0047312': [
    [21.558, 'left garage', 72.999, 11.119],
    [23.955, 'entry', 73.031, 12.29],
    [25.108, 'side panel', 73.031, 12.29],
    [27.129, 'right garage', 72.677, 11.119],
  ],
  '0049212': [
    [31.192, 'garage', 72.413, 11.22],
    [33.344, 'entry', 72.36, 11.22],
  ],
}
// Use the same frame as the measured row. The road bends across the
// frontage, so offset the route from each actual street segment.
const sidewalk = {
  street: 'Esmeralda',
  points: [
    [-867.05, 5342.3],
    [-839.76, 5344.86],
  ],
  offset: 5.36,
  center: [
    [-876.44, 5341.68],
    [-867.05, 5342.3],
    [-844.21, 5346.22],
    [-818.84, 5346.84],
  ],
}
function streetDepth(x, z, dx, dz, t) {
  const axis = sidewalk.center.map(([X, Z]) => [(X - x) * dx + (Z - z) * dz, (X - x) * dz - (Z - z) * dx])
  for (let i = 1; i < axis.length; i++) {
    const [a, b] = axis[i - 1],
      [c, d] = axis[i]
    if (a <= t && t <= c) return b + ((t - a) * (d - b)) / (c - a)
  }
  throw Error('Esmeralda station outside survey')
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
      startD: -sidewalk.offset - streetDepth(x, z, (X - x) / len, (Z - z) / len, startU),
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
  // Track the north sidewalk by projection along the surveyed road.
  const paths = []
  const {
    street,
    offset,
    points: [[x, z], [X, Z]],
  } = sidewalk
  const L = Math.hypot(X - x, Z - z),
    dx = (X - x) / L,
    dz = (Z - z) / L

  const route = sidewalk.center.map(([X, Z], i) => {
    const u = (X - x) * dx + (Z - z) * dz
    const t = i === 0 ? -7.21 : i === 3 ? 38.38 : u
    const q = offset + streetDepth(x, z, dx, dz, t)
    return [x + t * dx + q * dz, z + t * dz - q * dx]
  })
  for (const sign of [1, -1]) {
    const [start, turn, bend, end] = sign === 1 ? route : route.slice().reverse()
    w.spawn(...start)
    const lower = w.position.y
    let distance = 0,
      goal = 0,
      driftMax = 0
    for (const [[x, z], [X, Z]] of [
      [start, turn],
      [turn, bend],
      [bend, end],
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
const lots = read('-4_21').b
test('North Esmeralda at Bradford roof heights and entrance planes match the measured row', async (t) => {
  const { batch, measuredRoof, bernalNext23 } = await scene(t)
  const near = batch(),
    far = batch(),
    tests = probes()
  const built = lots.filter((l) => bernalNext23(near, l, true))
  assert.deepEqual(built.map((l) => l.id).sort(), Object.keys(sites).sort())
  for (const lot of built) {
    const { p, id } = lot,
      [sample, depth, h, windows] = sites[id]
    const front = batch()
    assert.deepEqual(bernalNext23(far, lot, false), bernalNext23(front, lot, true))
    const group = tests.filter((r) => r.id === id)
    const { x, z, dx, dz } = group[0]
    const at = (u, d) => measuredRoof(lot, x + u * dx - d * dz, z + u * dz + d * dx)
    assert.equal(at(sample, -depth), h, id)
    assert.ok(at(sample, -6.11) < h - 1, id)
    assert.equal(front.surfaces.get('glass')?.xyz.length ?? 0, 12 * windows, id)
    const flat = front.surfaces.get('flat')
    const highest = flat.xyz.reduce((top, v, k) => (k % 3 === 1 ? Math.max(top, v) : top), -Infinity)
    assert.ok(Math.abs(highest - h) < 0.0001, id + ' visible ridge differs from the survey')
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
        assert.ok(first >= setback - 0.086 && first <= setback - 0.01, id + ' ' + kind + ' at ' + first)
      }
    }
    assert.equal(bernalNext23(near, { ...lot, id: '0000000' }, true), undefined)
    assert.equal(bernalNext23(near, { ...lot, p: p.slice(1) }, true), undefined)
    assert.equal(bernalNext23(near, { ...lot, p: [[p[0][0], 0], ...p.slice(1)] }, true), undefined)
  }
  for (const b of [near, far]) {
    for (const data of b.surfaces.values()) assert.ok(data.xyz.every(Number.isFinite))
    for (const data of b.instances.values()) assert.ok(data.matrices.every(Number.isFinite))
  }
  assert.ok(far.surfaces.get('flat').index.length < near.surfaces.get('flat').index.length)
})
test('All 16 north Esmeralda approaches, returns and both directions of the north sidewalk remain walkable', async (t) => {
  const { batch, walker, terrain, bernalNext23 } = await scene(t)
  const b = batch(),
    player = walker(),
    access = { walker: player, colliders: [] }
  t.after(() => player.world.free())
  const mesh = new PlaneGeometry(190, 190, 38, 38).rotateX(-Math.PI / 2).translate(-850, 0, 5340)
  const pts = mesh.attributes.position
  for (let j = 0; j < pts.count; j++) pts.setY(j, terrain.at(pts.getX(j), pts.getZ(j)))
  player.ground(new Mesh(mesh))
  for (const lot of lots.filter((l) => l.id in sites))
    for (const part of bernalNext23(b, lot, true, access)) player.wall(part.p, part.base, part.top)
  for (const [x, z] of read('-4_21').t)
    if (x > -910 && x < -810 && z > 5300 && z < 5390) player.box(x, terrain.at(x, z) + 2, z, 0.5, 4, 0.5)
  assert.equal(access.colliders.length, 13)
  const { walk, paths } = exercise(player, probes(), sidewalk)
  assert.equal(walk.length, 16)
  const failed = walk.filter(
    (r) =>
      Math.abs(r.gap - 0.33) > 0.05 || r.d > 0.45 || Math.abs(r.feet - r.sill) > 0.07 || r.err > 0.18 || r.ret < 1.05,
  )
  assert.deepEqual(
    failed.map(({ id, kind, feet, sill, gap, d, err, ret }) => ({ id, kind, feet, sill, gap, d, err, ret })),
    [],
  )
  const roads = read('-4_21').r.filter(([name]) => name === sidewalk.street)
  for (const [x, z] of sidewalk.center)
    assert.ok(
      roads.some(([, w, p]) => w === 9 && p.some(([a, b]) => x === a && z === b)),
      'Esmeralda centerline',
    )
  assert.equal(paths.length, 2)
  for (const path of paths) {
    assert.ok(path.goal > 45)
    assert.ok(path.distance >= path.goal && path.driftMax < 0.19, JSON.stringify(path))
    assert.ok(Math.abs(path.offset) - path.driftMax - 9 / 2 > 0.4)
  }
})
