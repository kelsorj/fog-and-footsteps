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
  const { bernalNext11 } = await vite.ssrLoadModule('/src/bernalNext11.ts')
  const bytes = readFileSync('public/world/relief.bin')
  const grid = read('index').grid
  const [ox, oz, width, , spacing] = grid
  // Limit conversion to this section of Bradford and its approaches.
  const ix = Math.floor((-985 - ox) / spacing),
    iz = Math.floor((5525 - oz) / spacing)
  const n = Math.ceil(140 / spacing) + 1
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
    bernalNext11,
  }
}

const sites = {
  '0097539': [0, 1.35, 42.27, 42.46, 42.46],
  '0098454': [0, 1.33, 44.22, 44.43, 44.43],
  '0129309': [1, 1.17, 45.83, 45.98, 46.71],
  '0155302': [0, 1.1, 47.63, 47.76, 48.45],
  '0157091': [0, 1.17, 49.37, 49.52, 50.24],
  '0152271': [0, 1.12, 51.1, 51.25, 51.86],
  '0155158': [0, 1.12, 52.84, 53.1, 53.25],
  '0078388': [2, -0.42, 54.41, 56.2, 54.41],
  '0122171': [0, 1.08, 56.31, 56.42, 56.42],
}
const routes = {
  '0097539': [
    [6.46, 'gate', 37.2, -0.045],
    [2.96, 'garage', 36.59, 0],
  ],
  '0098454': [
    [6.46, 'entry', 39.17, 0.95],
    [2.96, 'garage', 38.47, 0],
  ],
  '0129309': [
    [1.16, 'porch', 40.91, 1.04, 4.15],
    [5.98, 'garage', 40.91, 1.04],
  ],
  '0155302': [
    [1.16, 'porch', 42.62, 1.04, 3.95],
    [5.44, 'garage', 42.62, 1.04],
  ],
  '0157091': [
    [1.16, 'porch', 44.08, 1.04, 3.6],
    [4.97, 'garage', 44.08, 1.04],
  ],
  '0152271': [
    [1.16, 'porch', 45.75, 1.04, 4.19],
    [5.98, 'garage', 45.75, 1.04],
  ],
  '0155158': [
    [1.16, 'porch', 47.48, 1.04, 3.55],
    [4.94, 'garage', 47.48, 1.04],
  ],
  '0078388': [
    [3.8, 'entry', 48.42, 1.5],
    [1.77, 'garage', 48.42, 1.5],
    [6.47, 'upper', 50.95, 0.42],
    [3.681, 'landing', 50.95, 0.42, 6.47],
  ],
  '0122171': [
    [1.17, 'entry', 50.45, 0.95],
    [4.99, 'garage', 50.8, 0],
  ],
}
const sidewalk = ['Bradford', -913.11, 5553.65, -950.89, 5716.97, -6.21, 6.8, 75.95]
function probes(lots) {
  const tests = []
  for (const [id, approaches] of Object.entries(routes)) {
    const p = lots.find((r) => r.id === id).p,
      side = sites[id][0],
      [a, c] = p[side],
      [X, Z] = p[side + 1],
      L = Math.hypot(X - a, Z - c)
    const dx = (X - a) / L,
      dz = (Z - c) / L,
      extra = side === 2 ? 2.8 : 0,
      x = a - extra * dx,
      z = c - extra * dz
    for (const [u, kind, sill, setback, lane = u] of approaches)
      tests.push({ id, side, u, kind, sill, setback, lane, x, z, dx, dz })
  }
  return tests
}
function exercise(w, tests, sidewalk) {
  const walk = []
  for (const row of tests) {
    const { u, setback, lane, x, z, dx, dz } = row
    const at = (a, d) => [x + dx * a - dz * d, z + dz * a + dx * d]
    const [tx, tz] = at(u, -setback)
    const step = (a, d, speed = 3) => w.tick(dx * a - dz * d, dz * a + dx * d, speed)
    const local = () => [
      (w.position.x - x) * dx + (w.position.z - z) * dz,
      (w.position.z - z) * dx - (w.position.x - x) * dz,
    ]
    const pause = () => {
      for (let i = 0; i < 22; i++) step(0, 0, 0)
    }
    const reach = (a, d) => {
      for (let i = 0; i < 225; i++) {
        const [px, pz] = local(),
          da = a - px,
          dd = d - pz,
          r = Math.hypot(da, dd)
        if (r < 0.029) break
        step(da / r, dd / r, Math.min(3, r * 4.2))
      }
      pause()
    }
    const turn = row.kind === 'landing' ? 0.346 : -0.135
    const start = at(lane, 5.49)
    w.spawn(...start)
    if (lane !== u) {
      reach(lane, turn)
      reach(u, turn)
    }
    for (let j = 0; j < 214; j++) step(0, -1)
    pause()
    const feet = w.position.y - 0.88
    const stop = [w.position.x, w.position.z]
    if (lane !== u) {
      reach(u, turn)
      reach(lane, turn)
    }
    reach(lane, 5.49)
    const out = [w.position.x, w.position.z]
    const d = Math.hypot(stop[0] - tx, stop[1] - tz)
    const ret = Math.hypot(out[0] - stop[0], out[1] - stop[1])
    const gap = (stop[1] - tz) * dx - (stop[0] - tx) * dz
    const err = Math.hypot(out[0] - start[0], out[1] - start[1])
    walk.push({ ...row, start, stop, out, feet, d, ret, gap, err })
  }
  const paths = []
  const [street, x, z, xx, zz, offset, start, end] = sidewalk
  const L = Math.hypot(xx - x, zz - z),
    a = (xx - x) / L,
    c = (zz - z) / L
  for (const sign of [1, -1]) {
    const anchor = sign === 1 ? start : end,
      X = x + c * offset + a * anchor,
      Z = z - a * offset + c * anchor
    const goal = end - start - 0.15
    w.spawn(X, Z)
    let distance = 0,
      driftMax = 0
    const lower = w.position.y
    for (let j = 0; j < 1850 && distance < goal; j++) {
      const px = w.position.x - X,
        pz = w.position.z - Z
      const drift = Math.min(0.3, Math.max(-0.3, px * c - pz * a))
      driftMax = Math.max(driftMax, Math.abs(px * c - pz * a))
      w.tick(sign * a - drift * c, sign * c + drift * a, 3)
      distance = sign * (px * a + pz * c)
    }
    paths.push({
      street,
      offset,
      goal,
      sign,
      distance,
      driftMax,
      start: [X, Z],
      end: [w.position.x, w.position.z],
      deltaY: w.position.y - lower,
    })
  }
  return { walk, paths }
}
const lots = read('-4_22').b
test('West Bradford retains the measured roof steps, gable and recessed openings up to Powhattan', async (t) => {
  const { batch, measuredRoof, bernalNext11 } = await scene(t)
  const near = batch(),
    far = batch(),
    tests = probes(lots)
  const built = lots.filter((l) => bernalNext11(near, l, true))
  assert.deepEqual(built.map((l) => l.id).sort(), Object.keys(sites).sort())
  for (const lot of built) {
    const { p, id } = lot,
      [, edge, h, cap, high] = sites[id]
    const front = batch()
    assert.deepEqual(bernalNext11(far, lot, false), bernalNext11(front, lot, true))
    const group = tests.filter((r) => r.id === id)
    const { x, z, dx, dz } = group[0]
    const at = (u, d) => measuredRoof(lot, x + u * dx - d * dz, z + u * dz + d * dx)
    if (id === '0078388') {
      assert.equal(at(3.68, -4), cap)
      for (const u of [0.41, 1.92, 2.97, 4.13, 5.21, 6.95]) {
        const fit = 56.196 - 0.461 * Math.abs(u - 3.73)
        assert.ok(Math.abs(at(u, -5) - fit) < 0.24)
      }
    } else {
      assert.equal(at(3, -4), h)
      assert.equal(at(3, edge - 0.065), cap)
      assert.equal(at(id === '0129309' || id === '0152271' ? 7.225 : 6.49, edge - 0.065), high, id)
      assert.ok(at(3, edge + 0.058) < h - 2)
      if (id === '0097539') assert.equal(at(0.8, -5.3), 43.44)
    }
    if (id === '0122171')
      assert.equal(front.surfaces.get('glass').xyz.length, 12 * 5, 'Two on Bradford, three on Powhattan')
    const flat = front.surfaces.get('flat')
    const vertices = flat.index.map((j) => new Vector3().fromArray(flat.xyz, j * 3))
    for (const { u, sill, setback, kind } of group) {
      const origin = kind === 'porch' ? 0 : 2
      const depth = kind === 'gate' ? 0.69 : setback
      for (const h of [0.81, 1.3]) {
        const ray = new Ray(
          new Vector3(x + u * dx - origin * dz, sill + h, z + u * dz + origin * dx),
          new Vector3(dz, 0, -dx),
        )
        const pt = new Vector3()
        let first = Infinity
        for (let j = 0; j < vertices.length; j += 3)
          if (ray.intersectTriangle(vertices[j], vertices[j + 1], vertices[j + 2], false, pt))
            first = Math.min(first, pt.distanceTo(ray.origin) - origin)
        assert.ok(first > depth - 0.085 && first < depth - 0.01, id + ' ' + kind + ' at ' + first)
      }
    }
    assert.equal(bernalNext11(near, { ...lot, id: '0000000' }, true), undefined)
    assert.equal(bernalNext11(near, { ...lot, p: p.slice(1) }, true), undefined)
    assert.equal(bernalNext11(near, { ...lot, p: [[p[0][0], 0], ...p.slice(1)] }, true), undefined)
  }
  for (const b of [near, far]) {
    for (const data of b.surfaces.values()) assert.ok(data.xyz.every(Number.isFinite))
    for (const data of b.instances.values()) assert.ok(data.matrices.every(Number.isFinite))
  }
  assert.ok(far.surfaces.get('flat').index.length < near.surfaces.get('flat').index.length)
})
test('All twenty approaches, including five porch turns and the upper landing, and both sidewalk directions stay clear', async (t) => {
  const { batch, walker, terrain, bernalNext11 } = await scene(t)
  const b = batch(),
    player = walker(),
    access = { walker: player, colliders: [] }
  t.after(() => player.world.free())
  const mesh = new PlaneGeometry(120, 120, 24, 24).rotateX(-Math.PI / 2).translate(-933, 0, 5593)
  const pts = mesh.attributes.position
  for (let j = 0; j < pts.count; j++) pts.setY(j, terrain.at(pts.getX(j), pts.getZ(j)))
  player.ground(new Mesh(mesh))
  for (const lot of lots.filter((l) => l.id in sites))
    for (const part of bernalNext11(b, lot, true, access)) player.wall(part.p, part.base, part.top)
  for (const [x, z] of read('-4_22').t)
    if (x > -960 && x < -896 && z > 5540 && z < 5640) player.box(x, terrain.at(x, z) + 2, z, 0.5, 4, 0.5)
  assert.equal(access.colliders.length, 15)
  const { walk, paths } = exercise(player, probes(lots), sidewalk)
  assert.equal(walk.length, 20)
  const failed = walk.filter(
    (r) =>
      Math.abs(r.gap - 0.33) > 0.05 ||
      r.d > 0.45 ||
      Math.abs(r.feet - r.sill) > 0.16 ||
      r.err > 0.18 ||
      r.ret < 4.9,
  )
  assert.deepEqual(
    failed.map(({ id, kind, feet, sill, gap, d, err, ret }) => ({ id, kind, feet, sill, gap, d, err, ret })),
    [],
  )
  const road = read('-4_22').r.find(
    ([name, , p]) => name === sidewalk[0] && p[0][0] === sidewalk[1] && p[0][1] === sidewalk[2],
  )
  for (const path of paths) {
    assert.ok(path.distance >= path.goal && path.driftMax < 0.19, JSON.stringify(path))
    assert.ok(Math.abs(path.offset) - path.driftMax - road[1] / 2 > 0.4)
  }
})
