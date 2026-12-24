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
  const { bernalNext19 } = await vite.ssrLoadModule('/src/bernalNext19.ts')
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
    bernalNext19,
  }
}

const sites = {
  // Main roof probe, main plate, cap probe, projection depth, cap height, glazed groups
  '0086711': [10, 72.05, 12.34, 2.24, 72.19, 2],
  '0092230': [22.4, 71.04, 18.27, 1.544, 71.24, 3],
  '0091955': [26.6, 70.6, 25.98, 1.544, 70.73, 3],
  '0091700': [33.5, 69.64, 33.54, 1.544, 69.81, 3],
  '0127472': [41, 69.68, 41.4, 1.653, 69.84, 4],
}
const routes = {
  '0086711': [
    [14.6135, 'gate', 66.08, 2.89],
    [10.91, 'garage', 66.18, 1.83],
  ],
  '0092230': [
    [16.2135, 'passage', 65.95, 3.53],
    [21.548, 'garage', 65.61, 2.18],
  ],
  '0091955': [
    [23.9235, 'entry', 65.32, 3.53],
    [29.108, 'garage', 64.9, 2.18],
  ],
  '0091700': [
    [31.4835, 'entry', 64.68, 3.53],
    [36.688, 'garage', 64.15, 2.18],
  ],
  '0127472': [[41.354, 'garage', 63.59, 2.85]],
}
const sidewalk = {
  street: 'Franconia',
  points: [
    [-725.88, 5274.49],
    [-756.88, 5317.08],
  ],
  offset: 5.72,
}
function probes(lots) {
  const p = lots.find((l) => l.id === '0148584').p
  const [x, z] = p[1],
    [X, Z] = p[2],
    len = Math.hypot(X - x, Z - z)
  return Object.entries(routes).flatMap(([id, rows]) =>
    rows.map(([u, kind, sill, setback]) => ({
      id,
      u,
      kind,
      sill,
      setback,
      x,
      z,
      dx: (X - x) / len,
      dz: (Z - z) / len,
      startD: 1.19,
      startU: u,
    })),
  )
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
    const { u, x, z, dx, dz, startU, startD, setback } = row
    const at = (t, v) => [x + t * dx - dz * v, z + t * dz + dx * v]
    const start = at(startU, startD),
      [tx, tz] = at(u, -setback)
    w.spawn(...start)
    const ground = w.position.y - 0.88
    for (let i = 0; i < 240; i++) w.tick(dz, -dx, 2.8)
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
  // Traverse both sides of the new retaining wall in both directions.
  const paths = []
  const {
    offset: gap,
    points: [[x, z], [X, Z]],
  } = sidewalk
  const len = Math.hypot(X - x, Z - z),
    ax = (X - x) / len,
    az = (Z - z) / len
  const upper = [1, 27, len - 1].map((t) => [x + t * ax + gap * az, z + t * az - gap * ax])
  const m = tests[0]
  const lowerRoute = [6, 24, 43.5].map((t) => [m.x + t * m.dx - m.dz * m.startD, m.z + t * m.dz + m.dx * m.startD])
  for (const [route, street, offset] of [
    [upper, sidewalk.street, gap],
    [lowerRoute, 'Lower lane', m.startD],
  ])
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
test('Lower Franconia roof profiles and projecting walls follow the measured sections', async (t) => {
  const { batch, measuredRoof, bernalNext19 } = await scene(t)
  const near = batch(),
    far = batch(),
    tests = probes(lots)
  const built = lots.filter((l) => bernalNext19(near, l, true))
  assert.deepEqual(built.map((l) => l.id).sort(), Object.keys(sites).sort())
  for (const lot of built) {
    const { p, id } = lot,
      [sample, h, tip, lip, cap, windows] = sites[id]
    const front = batch()
    assert.deepEqual(bernalNext19(far, lot, false), bernalNext19(front, lot, true))
    const group = tests.filter((r) => r.id === id)
    const { x, z, dx, dz } = group[0]
    const at = (u, d) => measuredRoof(lot, x + u * dx - d * dz, z + u * dz + d * dx)
    assert.equal(at(sample, -6.234), h, id)
    assert.equal(at(tip, -lip - 0.089), cap, id)
    assert.ok(at(tip, -lip + 0.1) < h - 1, id)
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
        const expected = setback
        assert.ok(first >= expected - 0.086 && first <= expected - 0.01, id + ' ' + kind + ' at ' + first)
      }
    }
    assert.equal(bernalNext19(near, { ...lot, id: '0000000' }, true), undefined)
    assert.equal(bernalNext19(near, { ...lot, p: p.slice(1) }, true), undefined)
    assert.equal(bernalNext19(near, { ...lot, p: [[p[0][0], 0], ...p.slice(1)] }, true), undefined)
  }
  for (const b of [near, far]) {
    for (const data of b.surfaces.values()) assert.ok(data.xyz.every(Number.isFinite))
    for (const data of b.instances.values()) assert.ok(data.matrices.every(Number.isFinite))
  }
  assert.ok(far.surfaces.get('flat').index.length < near.surfaces.get('flat').index.length)
})
test('Nine lower Franconia approaches and both sides of the retaining wall remain walkable', async (t) => {
  const { batch, walker, terrain, bernalNext19 } = await scene(t)
  const b = batch(),
    player = walker(),
    access = { walker: player, colliders: [] }
  t.after(() => player.world.free())
  const mesh = new PlaneGeometry(150, 150, 30, 30).rotateX(-Math.PI / 2).translate(-735, 0, 5300)
  const pts = mesh.attributes.position
  for (let j = 0; j < pts.count; j++) pts.setY(j, terrain.at(pts.getX(j), pts.getZ(j)))
  player.ground(new Mesh(mesh))
  for (const lot of lots.filter((l) => l.id in sites))
    for (const part of bernalNext19(b, lot, true, access)) player.wall(part.p, part.base, part.top)
  for (const [x, z] of [...read('-3_20').t, ...read('-3_21').t])
    if (x > -762 && x < -680 && z > 5218 && z < 5348) player.box(x, terrain.at(x, z) + 2, z, 0.5, 4, 0.5)
  assert.equal(access.colliders.length, 1)
  const { walk, paths } = exercise(player, probes(lots), sidewalk)
  assert.equal(walk.length, 9)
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
      name === sidewalk.street && sidewalk.points.every(([x, z], i) => p[i + 1]?.[0] === x && p[i + 1]?.[1] === z),
  )
  assert.ok(road, 'Upper Franconia must follow the road segment')
  assert.equal(paths.length, 4)
  for (const path of paths) {
    assert.ok(path.goal > (path.street === sidewalk.street ? 50 : 37))
    assert.ok(path.distance >= path.goal && path.driftMax < 0.19, JSON.stringify(path))
    if (path.street === sidewalk.street) assert.ok(Math.abs(path.offset) - path.driftMax - road[1] / 2 > 0.4)
  }
})
