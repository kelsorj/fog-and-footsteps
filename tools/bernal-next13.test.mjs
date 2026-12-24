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
  const { bernalNext13 } = await vite.ssrLoadModule('/src/bernalNext13.ts')
  const bytes = readFileSync('public/world/relief.bin')
  const grid = read('index').grid
  const [ox, oz, width, , spacing] = grid
  // Limit conversion to this section of Peralta and its approaches.
  const ix = Math.floor((-929 - ox) / spacing),
    iz = Math.floor((5415 - oz) / spacing)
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
    bernalNext13,
  }
}

const sites = {
  '0068885': [1, 0.98, 68.14, 68.37, 5, 0.09, 1.47],
  '0107577': [3, 1.01, 65.21, 65.26, 2, 0.44, 2.12],
  '0114981': [2, 1.02, 64.77, 64.87, 3, 0.79, 2.23],
  '0120384': [0, 1.08, 63.88, 63.94, 2, 0.68, 2.37],
  '0140562': [1, 1.16, 62.78, 62.85, 2, 0.826, 2.36],
  '0138876': [0, 1.06, 61.51, 61.63, 2, 0.757, 2.3],
  '0136515': [1, 1.08, 60.26, 60.29, 2, 1.087, 2.11],
  '0107720': [0, 0.78, 58.96, 59.11, 2, 0.648, 2.16],
  '0143359': [0, 0.96, 57.68, 57.73, 2, 0.288, 2.18],
  '0145064': [1, 0.84, 56.42, 56.54, 6, 0.72, 2.04],
}
const routes = {
  '0068885': [
    [6.42, 'entry', 59.91, 1.56],
    [2.345, 'garage', 59.91, 1.47],
    [5.049, 'gate', 59.91, 1.425],
    [9.259, 'garage', 59.867, 1.47],
  ],
  '0107577': [
    [-0.947, 'gate', 59.71, 2.075],
    [2.243, 'garage', 59.61, 2.12],
    [5.963, 'garage', 59.481, 2.12],
  ],
  '0114981': [
    [1.839, 'gate', 59.11, 2.185],
    [5.943, 'garage', 58.72, 2.23],
  ],
  '0120384': [
    [1.583, 'gate', 58.36, 2.325],
    [5.604, 'garage', 57.78, 2.37],
  ],
  '0140562': [
    [6.293, 'gate', 56.56, 2.315],
    [1.91, 'garage', 57.19, 2.36],
  ],
  '0138876': [
    [6.343, 'gate', 55.386, 2.255],
    [1.873, 'garage', 55.971, 2.3],
  ],
  '0136515': [
    [6.666, 'entry', 54.078, 3.197],
    [1.893, 'garage', 54.727, 2.11],
  ],
  '0107720': [
    [6.063, 'gate', 52.778, 2.115],
    [1.821, 'garage', 53.427, 2.16],
  ],
  '0143359': [
    [6.284, 'entry', 51.545, 2.468],
    [1.826, 'garage', 52.169, 2.18],
  ],
  '0145064': [
    [6.212, 'gate', 50.368, 1.995],
    [1.793, 'garage', 50.902, 2.04],
  ],
}
const sidewalk = ['Peralta', -831.54, 5447.22, -856.76, 5560.09, 5.039, 29.83, 113.19]
function probes(lots) {
  const tests = []
  for (const [id, approaches] of Object.entries(routes)) {
    const p = lots.find((r) => r.id === id).p,
      side = sites[id][0],
      [x, z] = p[side],
      [X, Z] = p[(side + 1) % p.length],
      L = Math.hypot(X - x, Z - z)
    const dx = (X - x) / L,
      dz = (Z - z) / L
    const [, a, b, c, d] = sidewalk,
      roadLength = Math.hypot(c - a, d - b)
    for (const [u, kind, sill, setback] of approaches) {
      const offset = ((x + u * dx - a) * (d - b) - (z + u * dz - b) * (c - a)) / roadLength
      const startD = offset - (id === '0068885' ? 4.1 : 4.535)
      tests.push({ id, side, u, kind, sill, setback, x, z, dx, dz, startD })
    }
  }
  return tests
}
function exercise(w, tests, sidewalk) {
  const walk = []
  for (const row of tests) {
    const { x, z, dx, dz, u, setback, startD } = row
    const at = (d) => [x + dx * u - dz * d, z + dz * u + dx * d]
    const [tx, tz] = at(-setback),
      start = at(startD)
    w.spawn(...start)
    for (let i = 0; i < 178; i++) w.tick(dz, -dx, 3)
    for (let i = 0; i < 20; i++) w.tick(0, 0, 0)
    const stop = [w.position.x, w.position.z],
      feet = w.position.y - 0.88
    const d = Math.hypot(stop[0] - tx, stop[1] - tz)
    const gap = (stop[1] - tz) * dx - (stop[0] - tx) * dz
    for (let i = 0; i < 182; i++) {
      const a = start[0] - w.position.x,
        c = start[1] - w.position.z,
        l = Math.hypot(a, c)
      if (l < 0.03) break
      w.tick(a / l, c / l, Math.min(3, 4.2 * l))
    }
    for (let i = 0; i < 20; i++) w.tick(0, 0, 0)
    const out = [w.position.x, w.position.z]
    const err = Math.hypot(out[0] - start[0], out[1] - start[1]),
      ret = Math.hypot(stop[0] - out[0], stop[1] - out[1])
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
    for (let j = 0; j < 2670 && distance < goal; j++) {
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
const lots = [...read('-4_21').b, ...read('-4_22').b]
test('East Peralta retains measured setbacks, roof elevations and the separate garages', async (t) => {
  const { batch, measuredRoof, bernalNext13 } = await scene(t)
  const near = batch(),
    far = batch(),
    tests = probes(lots)
  const built = lots.filter((l) => bernalNext13(near, l, true))
  assert.deepEqual(built.map((l) => l.id).sort(), Object.keys(sites).sort())
  for (const lot of built) {
    const { p, id } = lot,
      [, edge, h, cap, windows, inset] = sites[id]
    const front = batch()
    assert.deepEqual(bernalNext13(far, lot, false), bernalNext13(front, lot, true))
    const group = tests.filter((r) => r.id === id)
    const { x, z, dx, dz } = group[0]
    const at = (u, d) => measuredRoof(lot, x + u * dx - d * dz, z + u * dz + d * dx)
    assert.equal(at(4.12, -4), h, id)
    assert.equal(at(3, -edge - 0.058), cap, id)
    assert.ok(at(3, -edge + 0.091) < h - 2, id)
    if (id === '0114981') assert.equal(at(0.37, -7.888), 66.035)
    if (id === '0107577') assert.equal(at(-0.88, -6.82), 64.974)
    assert.equal(front.surfaces.get('glass').xyz.length, 12 * windows, id)
    const flat = front.surfaces.get('flat')
    const vertices = flat.index.map((j) => new Vector3().fromArray(flat.xyz, j * 3))
    for (const { u, sill, setback, kind } of group) {
      const origin = 2
      const depth = kind === 'gate' ? sites[id][6] + (id === '0068885' || id === '0107577' ? 0 : inset) : setback
      if (id === '0107577' && kind === 'gate') continue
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
    assert.equal(bernalNext13(near, { ...lot, id: '0000000' }, true), undefined)
    assert.equal(bernalNext13(near, { ...lot, p: p.slice(1) }, true), undefined)
    assert.equal(bernalNext13(near, { ...lot, p: [[p[0][0], 0], ...p.slice(1)] }, true), undefined)
  }
  for (const b of [near, far]) {
    for (const data of b.surfaces.values()) assert.ok(data.xyz.every(Number.isFinite))
    for (const data of b.instances.values()) assert.ok(data.matrices.every(Number.isFinite))
  }
  assert.ok(far.surfaces.get('flat').index.length < near.surfaces.get('flat').index.length)
})
test('All 23 east Peralta approaches and both sidewalk directions stay clear past the trees', async (t) => {
  const { batch, walker, terrain, bernalNext13 } = await scene(t)
  const b = batch(),
    player = walker(),
    access = { walker: player, colliders: [] }
  t.after(() => player.world.free())
  const mesh = new PlaneGeometry(150, 150, 30, 30).rotateX(-Math.PI / 2).translate(-845, 0, 5504)
  const pts = mesh.attributes.position
  for (let j = 0; j < pts.count; j++) pts.setY(j, terrain.at(pts.getX(j), pts.getZ(j)))
  player.ground(new Mesh(mesh))
  for (const lot of lots.filter((l) => l.id in sites))
    for (const part of bernalNext13(b, lot, true, access)) player.wall(part.p, part.base, part.top)
  for (const [x, z] of [...read('-4_22').t, ...read('-4_21').t])
    if (x > -876 && x < -808 && z > 5433 && z < 5576) player.box(x, terrain.at(x, z) + 2, z, 0.5, 4, 0.5)
  assert.equal(access.colliders.length, 23)
  const { walk, paths } = exercise(player, probes(lots), sidewalk)
  assert.equal(walk.length, 23)
  const failed = walk.filter(
    (r) =>
      Math.abs(r.gap - 0.33) > 0.05 || r.d > 0.45 || Math.abs(r.feet - r.sill) > 0.16 || r.err > 0.18 || r.ret < 1.05,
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
