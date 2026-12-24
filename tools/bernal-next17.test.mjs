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
  const { bernalNext17 } = await vite.ssrLoadModule('/src/bernalNext17.ts')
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
    bernalNext17,
  }
}

const sites = {
  '0125732': [2, 1.194, 77.09, 77.768, 2, 1.166, 1],
  '0100818': [2, 1.644, 77.33, 77.688, 2, 1.681, 1],
  '0139712': [0, 1.233, 77.53, 78.062, 2, 1.271, 1],
  '0138408': [2, 1.221, 77.49, 77.617, 2, 1.181, 1],
  '0125675': [2, 1.446, 77.43, 77.809, 2, 1.565, 1],
  '0133016': [2, 1.017, 77.26, 77.867, 2, 1.262, 1],
  '0123684': [2, 1.113, 77.03, 77.443, 2, 1.278, 1],
  '0132746': [0, 1.037, 76.67, 77.109, 4, 1.367, 1],
  '0151371': [2, 1.158, 76.34, 76.845, 4, 1.507, 1],
  '0153185': [0, 0.711, 76.0, 76.312, 4, 1.237, 3],
  '0140316': [0, 1.121, 75.6, 76.071, 3, 1.306, 1],
  '0151090': [1, 1.451, 75.26, 75.903, 5, 1.061, 1],
}
const routes = {
  '0125732': [
    [5.898, 'gate', 71.518, 1.178, 1.544],
    [1.851, 'garage', 71.376, 1.223, 1.223],
  ],
  '0100818': [
    [1.583, 'gate', 71.612, 1.686, 2.374],
    [5.745, 'garage', 71.668, 1.731, 1.731],
  ],
  '0139712': [
    [1.512, 'gate', 71.809, 1.334, 2.21],
    [5.558, 'garage', 71.786, 1.379, 1.379],
  ],
  '0138408': [
    [1.625, 'entry', 71.841, 2.027, 2.027],
    [5.857, 'garage', 71.806, 1.344, 1.344],
  ],
  '0125675': [
    [1.658, 'entry', 71.838, 2.407, 2.407],
    [4.921, 'garage', 71.724, 1.692, 1.692],
  ],
  '0133016': [
    [1.395, 'gate', 71.724, 1.289, 2.021],
    [5.668, 'garage', 71.548, 1.334, 1.334],
  ],
  '0123684': [
    [1.812, 'gate', 71.457, 1.3, 1.966],
    [6.157, 'garage', 71.217, 1.345, 1.345],
  ],
  '0132746': [
    [1.28, 'entry', 71.075, 2.45, 2.45],
    [5.465, 'garage', 70.938, 1.681, 1.681],
  ],
  '0151371': [
    [1.617, 'entry', 70.81, 2.422, 2.422],
    [5.649, 'garage', 70.603, 1.641, 1.641],
  ],
  '0153185': [
    [1.652, 'gate', 70.462, 1.324, 1.991],
    [5.544, 'garage', 70.262, 1.369, 1.369],
  ],
  '0140316': [
    [1.328, 'gate', 70.111, 1.384, 1.996],
    [5.753, 'garage', 69.886, 1.429, 1.429],
  ],
  '0151090': [
    [6.151, 'entry', 69.535, 2.421, 2.421],
    [1.778, 'garage', 69.72, 1.589, 1.589],
  ],
}
const sidewalk = ['Peralta', -788.38, 5223.97, -798.48, 5343.1, 5.351, 13.258, 103.827]
function probes(lots) {
  const tests = []
  for (const [id, approaches] of Object.entries(routes)) {
    const p = lots.find((r) => r.id === id).p,
      side = sites[id][0],
      [x, z] = p[side],
      [X, Z] = p[(side + sites[id][6]) % p.length],
      L = Math.hypot(X - x, Z - z)
    const dx = (X - x) / L,
      dz = (Z - z) / L
    for (const [u, kind, sill, setback, depth] of approaches) {
      tests.push({ id, side, u, kind, sill, setback, depth, x, z, dx, dz, startD: 0.364 })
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
      // Follow the inside of the palm cluster on the last two lots.
      const u = anchor + px * a + pz * c
      const turn = 0.727 * Math.max(0, Math.min(1, (u - 85) / 5, (100 - u) / 4))
      const error = px * c - pz * a - turn
      const drift = Math.min(0.3, Math.max(-0.3, 2.35 * error))
      driftMax = Math.max(driftMax, Math.abs(error))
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
test('East Peralta at Samoset retains measured setbacks, roof elevations and the separate garages', async (t) => {
  const { batch, measuredRoof, bernalNext17 } = await scene(t)
  const near = batch(),
    far = batch(),
    tests = probes(lots)
  const built = lots.filter((l) => bernalNext17(near, l, true))
  assert.deepEqual(built.map((l) => l.id).sort(), Object.keys(sites).sort())
  for (const lot of built) {
    const { p, id } = lot,
      [, left, h, cap, windows, right] = sites[id]
    const front = batch()
    assert.deepEqual(bernalNext17(far, lot, false), bernalNext17(front, lot, true))
    const group = tests.filter((r) => r.id === id)
    const { x, z, dx, dz } = group[0]
    const at = (u, d) => measuredRoof(lot, x + u * dx - d * dz, z + u * dz + d * dx)

    assert.equal(at(4.12, -5.22), h, id)
    const peaked = id === '0133016'
    const sloping = ['0151371', '0151090', '0125732'].includes(id)
    if (id === '0139712') assert.equal(at(5.49, -right - 0.072), cap, id)
    else if (peaked) assert.equal(at(1.74, -left - 0.072), cap, id)
    else if (sloping) assert.equal(at(1.643, -left - 1.425), cap, id)
    else assert.equal(at(1.643, -left - 0.104), cap, id)
    assert.ok(at(1.624, -left + 0.172) < h - 2, id)
    assert.ok(at(5.727, -right + 0.17) < h - 2, id)
    assert.ok(at(5.727, -right - 0.047) >= h, id)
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
    assert.equal(bernalNext17(near, { ...lot, id: '0000000' }, true), undefined)
    assert.equal(bernalNext17(near, { ...lot, p: p.slice(1) }, true), undefined)
    assert.equal(bernalNext17(near, { ...lot, p: [[p[0][0], 0], ...p.slice(1)] }, true), undefined)
  }
  for (const b of [near, far]) {
    for (const data of b.surfaces.values()) assert.ok(data.xyz.every(Number.isFinite))
    for (const data of b.instances.values()) assert.ok(data.matrices.every(Number.isFinite))
  }
  assert.ok(far.surfaces.get('flat').index.length < near.surfaces.get('flat').index.length)
})
test('All 24 east Peralta approaches and both sidewalk directions stay clear past the trees', async (t) => {
  const { batch, walker, terrain, bernalNext17 } = await scene(t)
  const b = batch(),
    player = walker(),
    access = { walker: player, colliders: [] }
  t.after(() => player.world.free())
  const mesh = new PlaneGeometry(150, 150, 30, 30).rotateX(-Math.PI / 2).translate(-795, 0, 5286)
  const pts = mesh.attributes.position
  for (let j = 0; j < pts.count; j++) pts.setY(j, terrain.at(pts.getX(j), pts.getZ(j)))
  player.ground(new Mesh(mesh))
  for (const lot of lots.filter((l) => l.id in sites))
    for (const part of bernalNext17(b, lot, true, access)) player.wall(part.p, part.base, part.top)
  for (const [x, z] of [...read('-4_20').t, ...read('-4_21').t])
    if (x > -847 && x < -753 && z > 5218 && z < 5348) player.box(x, terrain.at(x, z) + 2, z, 0.5, 4, 0.5)
  assert.equal(access.colliders.length, 24)
  const { walk, paths } = exercise(player, probes(lots), sidewalk)
  assert.equal(walk.length, 24)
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
