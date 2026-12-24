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
  const { bernalNext12 } = await vite.ssrLoadModule('/src/bernalNext12.ts')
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
    bernalNext12,
  }
}

const sites = {
  '0120890': [0, 0.83, 66.82, 66.98, 2, 0.65],
  '0146492': [3, 0.72, 66.82, 67, 2, 0.74],
  '0139614': [3, 0.81, 66.64, 67.08, 2, 0.73],
  '0143379': [3, 0.53, 66.5, 66.59, 2, 1.21],
  '0154305': [0, 1.18, 69.03, 69.56, 6, 0.47],
  '0135320': [2, 1.29, 65.05, 64.72, 3, 0.54],
  '0139936': [2, 1.25, 63.08, 63.22, 2, 0.65],
  '0147704': [3, 1.51, 61.56, 61.71, 6, 1.12],
  '0135516': [2, 1.33, 60.26, 60.39, 2, 0.68],
  '0139567': [2, 1.5, 59.18, 59.32, 5, 0.685],
  '0105218': [2, 1.3, 58.02, 58.17, 2, 0.79],
  '0142609': [3, 1.09, 60.01, 60.09, 10, 1.86],
}
const routes = {
  '0120890': [
    [1.39, 'gate', 61.14, -0.045],
    [5.66, 'garage', 61.3, 0],
  ],
  '0146492': [
    [6.22, 'gate', 60.86, -0.045],
    [1.96, 'garage', 60.77, 0],
  ],
  '0139614': [
    [6.49, 'gate', 60.79, -0.045],
    [1.99, 'garage', 60.74, 0],
  ],
  '0143379': [
    [6.81, 'entry', 61.05, 1.21],
    [4.24, 'garage', 61.07, 0],
  ],
  '0154305': [
    [0.943, 'entry', 60.36, 0.47],
    [5.815, 'garage', 61.09, 0],
  ],
  '0135320': [
    [1.14, 'gate', 58.27, -0.045],
    [4.57, 'garage', 58.84, 0],
  ],
  '0139936': [
    [1.062, 'entry', 56.95, 0.65],
    [4.56, 'garage', 57.26, 0],
  ],
  '0147704': [
    [1.16, 'entry', 55.62, 1.12],
    [4.63, 'garage', 56.04, 0],
  ],
  '0135516': [
    [1.183, 'gate', 54.19, -0.045],
    [4.69, 'garage', 54.69, 0],
  ],
  '0139567': [
    [1.16, 'gate', 53, -0.045],
    [4.58, 'garage', 53.46, 0],
  ],
  '0105218': [
    [1.19, 'gate', 51.88, -0.045],
    [4.63, 'garage', 52.3, 0],
  ],
  '0142609': [
    [1.08, 'entry', 50.83, 1.86],
    [4.56, 'garage', 51.09, 0],
  ],
}
const sidewalk = ['Peralta', -831.54, 5447.22, -856.76, 5560.09, -5.95, 6.95, 113.2]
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
      const startD = -offset - 5.5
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
test('West Peralta retains the measured roof steps, solar array and both corner fronts', async (t) => {
  const { batch, measuredRoof, bernalNext12 } = await scene(t)
  const near = batch(),
    far = batch(),
    tests = probes(lots)
  const built = lots.filter((l) => bernalNext12(near, l, true))
  assert.deepEqual(built.map((l) => l.id).sort(), Object.keys(sites).sort())
  for (const lot of built) {
    const { p, id } = lot,
      [, edge, h, cap, windows, inset] = sites[id]
    const front = batch()
    assert.deepEqual(bernalNext12(far, lot, false), bernalNext12(front, lot, true))
    const group = tests.filter((r) => r.id === id)
    const { x, z, dx, dz } = group[0]
    const at = (u, d) => measuredRoof(lot, x + u * dx - d * dz, z + u * dz + d * dx)
    assert.equal(at(4.12, -4), h, id)
    assert.equal(at(3, edge - 0.058), cap, id)
    assert.ok(at(3, edge + 0.091) < h - 2, id)
    if (id === '0135320') assert.equal(at(3, -8.05), 66.34)
    if (id === '0139936') assert.equal(at(1.77, -4.79), 64.1)
    if (id === '0135516') assert.equal(at(0.786, -5.591), 61.67)
    assert.equal(front.surfaces.get('glass').xyz.length, 12 * windows, id)
    const flat = front.surfaces.get('flat')
    const vertices = flat.index.map((j) => new Vector3().fromArray(flat.xyz, j * 3))
    for (const { u, sill, setback, kind } of group) {
      const origin = 2
      const depth = kind === 'gate' ? inset : setback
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
    assert.equal(bernalNext12(near, { ...lot, id: '0000000' }, true), undefined)
    assert.equal(bernalNext12(near, { ...lot, p: p.slice(1) }, true), undefined)
    assert.equal(bernalNext12(near, { ...lot, p: [[p[0][0], 0], ...p.slice(1)] }, true), undefined)
  }
  for (const b of [near, far]) {
    for (const data of b.surfaces.values()) assert.ok(data.xyz.every(Number.isFinite))
    for (const data of b.instances.values()) assert.ok(data.matrices.every(Number.isFinite))
  }
  assert.ok(far.surfaces.get('flat').index.length < near.surfaces.get('flat').index.length)
})
test('All 24 Peralta approaches and both sidewalk directions stay clear past the trees', async (t) => {
  const { batch, walker, terrain, bernalNext12 } = await scene(t)
  const b = batch(),
    player = walker(),
    access = { walker: player, colliders: [] }
  t.after(() => player.world.free())
  const mesh = new PlaneGeometry(150, 150, 30, 30).rotateX(-Math.PI / 2).translate(-845, 0, 5504)
  const pts = mesh.attributes.position
  for (let j = 0; j < pts.count; j++) pts.setY(j, terrain.at(pts.getX(j), pts.getZ(j)))
  player.ground(new Mesh(mesh))
  for (const lot of lots.filter((l) => l.id in sites))
    for (const part of bernalNext12(b, lot, true, access)) player.wall(part.p, part.base, part.top)
  for (const [x, z] of [...read('-4_22').t, ...read('-4_21').t])
    if (x > -876 && x < -808 && z > 5433 && z < 5576) player.box(x, terrain.at(x, z) + 2, z, 0.5, 4, 0.5)
  assert.equal(access.colliders.length, 24)
  const { walk, paths } = exercise(player, probes(lots), sidewalk)
  assert.equal(walk.length, 24)
  const failed = walk.filter(
    (r) =>
      Math.abs(r.gap - 0.33) > 0.05 ||
      r.d > 0.45 ||
      Math.abs(r.feet - r.sill) > 0.16 ||
      r.err > 0.18 ||
      r.ret < 1.05,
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
