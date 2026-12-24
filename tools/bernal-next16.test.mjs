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
  const { bernalNext16 } = await vite.ssrLoadModule('/src/bernalNext16.ts')
  const bytes = readFileSync('public/world/relief.bin')
  const grid = read('index').grid
  const [ox, oz, width, , spacing] = grid
  // Limit conversion to this section of Peralta and its approaches.
  const ix = Math.floor((-883 - ox) / spacing),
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
    bernalNext16,
  }
}

const sites = {
  '0140225': [0, 0.048, 80.07, 80.25, 4, 1.18],
  '0112931': [0, 0.054, 80.26, 80.47, 4, 1.02],
  '0152696': [0, 0.074, 77.46, 77.61, 2, 1.012],
  '0110221': [0, 0.461, 77.46, 78.078, 2, 1.39],
  '0150914': [2, 0.977, 77.51, 77.613, 2, 1.479],
  '0151684': [2, 0.35, 77.47, 78.015, 2, 1.364],
  '0151065': [2, 0.783, 77.18, 77.345, 2, 1.527],
  '0137561': [2, 0.717, 76.72, 76.868, 2, 1.437],
  '0132495': [6, 0.485, 76.6, 77.263, 2, 1.229],
  '0136809': [6, 0.651, 76.27, 76.388, 2, 1.217],
  '0149688': [2, 0.902, 75.99, 76.295, 2, 1.329],
  '0150967': [2, 0.383, 75.81, 75.932, 2, 1.151],
  '0150149': [2, 0.381, 75.27, 75.724, 2, 1.029],
  '0131289': [5, 0.949, 75.57, 75.627, 2, 0.212],
}
const routes = {
  '0140225': [
    [6.86, 'gate', 71.391, -0.045, 0.473],
    [1.523, 'garage', 71.544, 0, 0],
    [4.391, 'garage', 71.511, 0, 0],
  ],
  '0112931': [
    [6.833, 'gate', 71.591, -0.045, 0.501],
    [1.532, 'garage', 71.73, 0, 0],
    [4.342, 'garage', 71.655, 0, 0],
  ],
  '0152696': [
    [5.891, 'gate', 71.927, -0.045, 0.727],
    [1.823, 'garage', 71.896, 0, 0],
  ],
  '0110221': [
    [5.634, 'gate', 72.048, -0.045, 0.728],
    [1.914, 'garage', 71.996, 0, 0],
  ],
  '0150914': [
    [5.674, 'gate', 72.083, -0.045, 0.816],
    [1.941, 'garage', 71.968, 0, 0],
  ],
  '0151684': [
    [5.882, 'entry', 71.954, 0.721, 0.721],
    [1.889, 'garage', 71.821, 0, 0],
  ],
  '0151065': [
    [5.898, 'entry', 71.788, 0.773, 0.773],
    [1.89, 'garage', 71.624, 0, 0],
  ],
  '0137561': [
    [5.91, 'gate', 71.597, -0.045, 0.847],
    [1.838, 'garage', 71.322, 0, 0],
  ],
  '0132495': [
    [5.799, 'entry', 71.316, 1.027, 1.027],
    [1.807, 'garage', 71.008, 0, 0],
  ],
  '0136809': [
    [5.674, 'entry', 70.922, 0.872, 0.872],
    [1.803, 'garage', 70.657, 0, 0],
  ],
  '0149688': [
    [5.99, 'entry', 70.654, 0.89, 0.89],
    [1.915, 'garage', 70.361, 0, 0],
  ],
  '0150967': [
    [5.907, 'entry', 70.352, 0.94, 0.94],
    [1.901, 'garage', 70.088, 0, 0],
  ],
  '0150149': [
    [5.874, 'entry', 70.105, 0.817, 0.817],
    [1.909, 'garage', 69.812, 0, 0],
  ],
  '0131289': [
    [1.719, 'gate', 69.771, -0.045, 0.682],
    [5.66, 'garage', 69.785, 0, 0],
  ],
}
const sidewalk = ['Peralta', -788.38, 5223.97, -798.48, 5343.1, -6.795, 8.94, 114.447]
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
    for (const [u, kind, sill, setback, depth] of approaches) {
      tests.push({ id, side, u, kind, sill, setback, depth, x, z, dx, dz, startD: 2.133 })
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
const lots = [...read('-4_21').b, ...read('-4_20').b]
test('West Peralta at Ripley retains measured setbacks, roof elevations and the separate garages', async (t) => {
  const { batch, measuredRoof, bernalNext16 } = await scene(t)
  const near = batch(),
    far = batch(),
    tests = probes(lots)
  const built = lots.filter((l) => bernalNext16(near, l, true))
  assert.deepEqual(built.map((l) => l.id).sort(), Object.keys(sites).sort())
  for (const lot of built) {
    const { p, id } = lot,
      [, left, h, cap, windows, right] = sites[id]
    const front = batch()
    assert.deepEqual(bernalNext16(far, lot, false), bernalNext16(front, lot, true))
    const group = tests.filter((r) => r.id === id)
    const { x, z, dx, dz } = group[0]
    const at = (u, d) => measuredRoof(lot, x + u * dx - d * dz, z + u * dz + d * dx)

    assert.equal(at(4.12, -5.22), h, id)
    const pitched = ['0110221', '0151684', '0132495', '0150149'].includes(id)
    if (pitched) assert.equal(at(1.624, left - 1.494), cap, id)
    else assert.equal(at(1.624, left - 0.04), cap, id)
    assert.ok(at(1.624, left + 0.175) < h - 2, id)
    assert.ok(at(5.727, right + 0.175) < h - 2, id)
    assert.ok(at(5.727, right - 0.047) >= cap - 0.162, id)
    assert.equal(front.surfaces.get('glass').xyz.length, 12 * windows, id)
    const flat = front.surfaces.get('flat')
    const vertices = flat.index.map((j) => new Vector3().fromArray(flat.xyz, j * 3))
    for (const { u, sill, kind, depth } of group) {
      const origin = 2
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
    assert.equal(bernalNext16(near, { ...lot, id: '0000000' }, true), undefined)
    assert.equal(bernalNext16(near, { ...lot, p: p.slice(1) }, true), undefined)
    assert.equal(bernalNext16(near, { ...lot, p: [[p[0][0], 0], ...p.slice(1)] }, true), undefined)
  }
  for (const b of [near, far]) {
    for (const data of b.surfaces.values()) assert.ok(data.xyz.every(Number.isFinite))
    for (const data of b.instances.values()) assert.ok(data.matrices.every(Number.isFinite))
  }
  assert.ok(far.surfaces.get('flat').index.length < near.surfaces.get('flat').index.length)
})
test('All 30 west Peralta approaches and both sidewalk directions stay clear past the trees', async (t) => {
  const { batch, walker, terrain, bernalNext16 } = await scene(t)
  const b = batch(),
    player = walker(),
    access = { walker: player, colliders: [] }
  t.after(() => player.world.free())
  const mesh = new PlaneGeometry(150, 150, 30, 30).rotateX(-Math.PI / 2).translate(-795, 0, 5286)
  const pts = mesh.attributes.position
  for (let j = 0; j < pts.count; j++) pts.setY(j, terrain.at(pts.getX(j), pts.getZ(j)))
  player.ground(new Mesh(mesh))
  for (const lot of lots.filter((l) => l.id in sites))
    for (const part of bernalNext16(b, lot, true, access)) player.wall(part.p, part.base, part.top)
  for (const [x, z] of [...read('-4_20').t, ...read('-4_21').t])
    if (x > -847 && x < -753 && z > 5218 && z < 5348) player.box(x, terrain.at(x, z) + 2, z, 0.5, 4, 0.5)
  assert.equal(access.colliders.length, 30)
  const { walk, paths } = exercise(player, probes(lots), sidewalk)
  assert.equal(walk.length, 30)
  const failed = walk.filter(
    (r) =>
      Math.abs(r.gap - 0.33) > 0.05 || r.d > 0.45 || Math.abs(r.feet - r.sill) > 0.16 || r.err > 0.18 || r.ret < 1.05,
  )
  assert.deepEqual(
    failed.map(({ id, kind, feet, sill, gap, d, err, ret }) => ({ id, kind, feet, sill, gap, d, err, ret })),
    [],
  )
  const road = [...read('-4_21').r, ...read('-4_20').r].find(
    ([name, , p]) =>
      name === sidewalk[0] &&
      p.some(
        ([x, z], i) =>
          x === sidewalk[1] && z === sidewalk[2] && p[i + 1]?.[0] === sidewalk[3] && p[i + 1]?.[1] === sidewalk[4],
      ),
  )
  for (const path of paths) {
    assert.ok(path.deltaY * path.sign < -1.15, JSON.stringify(path))
    assert.ok(path.distance >= path.goal && path.driftMax < 0.19, JSON.stringify(path))
    assert.ok(Math.abs(path.offset) - path.driftMax - road[1] / 2 > 0.4)
  }
})
