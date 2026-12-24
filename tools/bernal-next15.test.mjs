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
  const { bernalNext15 } = await vite.ssrLoadModule('/src/bernalNext15.ts')
  const bytes = readFileSync('public/world/relief.bin')
  const grid = read('index').grid
  const [ox, oz, width, , spacing] = grid
  // Limit conversion to this section of Peralta and its approaches.
  const ix = Math.floor((-909 - ox) / spacing),
    iz = Math.floor((5306 - oz) / spacing)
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
    bernalNext15,
  }
}

const sites = {
  '0025145': [8, 0.694, 75.22, 75.3, 8],
  '0030026': [1, 1.128, 74.86, 74.97, 8],
  '0136408': [0, 1.01, 73.09, 73.14, 4],
  '0024364': [0, 0.838, 72.82, 72.95, 8],
  '0141709': [1, 0.918, 68.63, 69.13, 3],
  '0099851': [2, 1.061, 65.02, 65.765, 2],
  '0116222': [0, 0.257, 68.02, 68.06, 2],
}
const routes = {
  '0025145': [
    [7.04, 'gate', 67.102, 2.469, 3.164],
    [8.226, 'gate', 67.049, 2.469, 3.164],
    [1.812, 'garage', 67.522, 2.514, 2.514],
    [4.864, 'garage', 67.256, 2.514, 2.514],
    [10.387, 'garage', 66.982, 2.514, 2.514],
    [13.532, 'garage', 66.914, 2.514, 2.514],
  ],
  '0030026': [
    [6.892, 'gate', 66.209, 2.479, 3.247],
    [8.039, 'gate', 66.099, 2.479, 3.247],
    [1.779, 'garage', 66.709, 2.524, 2.524],
    [4.737, 'garage', 66.391, 2.524, 2.524],
    [10.163, 'garage', 65.916, 2.524, 2.524],
    [13.163, 'garage', 65.619, 2.524, 2.524],
  ],
  '0136408': [
    [1.112, 'entry', 65.331, 3.009, 3.009],
    [3.234, 'garage', 65.079, 2.578, 2.578],
    [6.098, 'garage', 64.839, 2.578, 2.578],
  ],
  '0024364': [
    [7.092, 'entry', 63.988, 3.713, 3.713],
    [8.277, 'gate', 63.897, 2.758, 3.584],
    [1.869, 'garage', 64.391, 2.803, 2.803],
    [4.883, 'garage', 64.112, 2.803, 2.803],
    [10.419, 'garage', 63.644, 2.803, 2.803],
    [13.519, 'garage', 63.352, 2.803, 2.803],
  ],
  '0141709': [
    [6.476, 'gate', 62.706, 2.081, 2.778],
    [1.918, 'garage', 63.057, 2.126, 2.126],
  ],
  '0099851': [[4.213, 'gate', 61.761, 0.345, 0.39]],
  '0116222': [
    [1.103, 'entry', 61.454, 2.36, 2.36],
    [6.911, 'entry', 60.976, 2.371, 2.371],
    [3.907, 'garage', 61.171, 1.478, 1.478],
  ],
}
const sidewalk = ['Peralta', -813.28, 5365.5, -831.54, 5447.22, 5.057, -11.52, 69.997]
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
    for (const [u, kind, sill, setback, depth] of approaches) {
      const offset = ((x + u * dx - a) * (d - b) - (z + u * dz - b) * (c - a)) / roadLength
      const startD = offset - (id === '0099851' ? 3.846 : 4.291)
      tests.push({ id, side, u, kind, sill, setback, depth, x, z, dx, dz, startD })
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
test('Upper east Peralta retains measured setbacks, roof elevations and the separate garages', async (t) => {
  const { batch, measuredRoof, bernalNext15 } = await scene(t)
  const near = batch(),
    far = batch(),
    tests = probes(lots)
  const built = lots.filter((l) => bernalNext15(near, l, true))
  assert.deepEqual(built.map((l) => l.id).sort(), Object.keys(sites).sort())
  for (const lot of built) {
    const { p, id } = lot,
      [, edge, h, cap, windows] = sites[id]
    const front = batch()
    assert.deepEqual(bernalNext15(far, lot, false), bernalNext15(front, lot, true))
    const group = tests.filter((r) => r.id === id)
    const { x, z, dx, dz } = group[0]
    const at = (u, d) => measuredRoof(lot, x + u * dx - d * dz, z + u * dz + d * dx)

    if (id === '0116222') assert.equal(at(4.12, -6.45), 68.128)
    assert.equal(at(id === '0116222' ? 0.7 : 4.12, -6.45), h, id)
    if (id === '0141709') {
      assert.equal(at(1, -2.311), cap)
      assert.equal(at(5.666, -1.01), 69.317)
    } else if (id === '0099851') {
      assert.equal(at(2, -3.59), cap)
      assert.ok(at(2, -1.24) < at(2, -3.59))
      assert.ok(at(6, -1.24) < at(6, -3.59))
    } else {
      assert.equal(at(3, -edge - 0.058), cap, id)
      assert.ok(at(3, -edge + 0.091) < h - 2, id)
      if (id === '0116222') assert.ok(at(3, -3.12) > 69)
    }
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
    assert.equal(bernalNext15(near, { ...lot, id: '0000000' }, true), undefined)
    assert.equal(bernalNext15(near, { ...lot, p: p.slice(1) }, true), undefined)
    assert.equal(bernalNext15(near, { ...lot, p: [[p[0][0], 0], ...p.slice(1)] }, true), undefined)
  }
  for (const b of [near, far]) {
    for (const data of b.surfaces.values()) assert.ok(data.xyz.every(Number.isFinite))
    for (const data of b.instances.values()) assert.ok(data.matrices.every(Number.isFinite))
  }
  assert.ok(far.surfaces.get('flat').index.length < near.surfaces.get('flat').index.length)
})
test('All 27 upper east Peralta approaches and both sidewalk directions stay clear past the trees', async (t) => {
  const { batch, walker, terrain, bernalNext15 } = await scene(t)
  const b = batch(),
    player = walker(),
    access = { walker: player, colliders: [] }
  t.after(() => player.world.free())
  const mesh = new PlaneGeometry(150, 150, 30, 30).rotateX(-Math.PI / 2).translate(-822, 0, 5395)
  const pts = mesh.attributes.position
  for (let j = 0; j < pts.count; j++) pts.setY(j, terrain.at(pts.getX(j), pts.getZ(j)))
  player.ground(new Mesh(mesh))
  for (const lot of lots.filter((l) => l.id in sites))
    for (const part of bernalNext15(b, lot, true, access)) player.wall(part.p, part.base, part.top)
  for (const [x, z] of [...read('-4_22').t, ...read('-4_21').t])
    if (x > -864 && x < -790 && z > 5345 && z < 5450) player.box(x, terrain.at(x, z) + 2, z, 0.5, 4, 0.5)
  assert.equal(access.colliders.length, 27)
  const { walk, paths } = exercise(player, probes(lots), sidewalk)
  assert.equal(walk.length, 27)
  const failed = walk.filter(
    (r) =>
      Math.abs(r.gap - 0.33) > 0.05 || r.d > 0.45 || Math.abs(r.feet - r.sill) > 0.16 || r.err > 0.18 || r.ret < 1.05,
  )
  assert.deepEqual(
    failed.map(({ id, kind, feet, sill, gap, d, err, ret }) => ({ id, kind, feet, sill, gap, d, err, ret })),
    [],
  )
  const road = read('-4_21').r.find(
    ([name, , p]) =>
      name === sidewalk[0] &&
      p.some(
        ([x, z], i) =>
          x === sidewalk[1] && z === sidewalk[2] && p[i + 1]?.[0] === sidewalk[3] && p[i + 1]?.[1] === sidewalk[4],
      ),
  )
  for (const path of paths) {
    assert.ok(path.distance >= path.goal && path.driftMax < 0.19, JSON.stringify(path))
    assert.ok(Math.abs(path.offset) - path.driftMax - road[1] / 2 > 0.4)
  }
})
