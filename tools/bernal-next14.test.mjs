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
  const { Batch, Elevation, contains } = await vite.ssrLoadModule('/src/geometry.ts')
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  const { bernalNext14 } = await vite.ssrLoadModule('/src/bernalNext14.ts')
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
    contains,
    batch: () => new Batch(terrain, {}),
    walker: () => new Walker(terrain),
    measuredRoof,
    bernalNext14,
  }
}

const sites = {
  '0110244': [0, 1.209, 74.97, 75.03, 4, 0.714],
  '0145482': [0, 1.614, 73.78, 73.9, 6, 0.682],
  '0142940': [0, 1.39, 71.04, 71.17, 3, 0.892],
  '0147800': [0, 1.36, 73.04, 73.17, 4, 0.756],
  '0149993': [0, 1.242, 72.48, 72.55, 4, 0.789],
  '0148099': [0, 1.515, 71.38, 71.46, 4, 0.683],
  '0151653': [0, 1.154, 70.68, 70.78, 4, 0.632],
  '0135642': [0, 1.108, 70.44, 70.57, 6, 0.729],
}
const routes = {
  '0110244': [
    [6.94, 'gate', 67.57, -0.045],
    [1.784, 'garage', 66.922, 0],
    [4.831, 'garage', 67.225, 0],
  ],
  '0145482': [
    [5.941, 'gate', 66.563, -0.045],
    [2.844, 'garage', 66.294, 0],
  ],
  '0142940': [
    [0.592, 'gate', 65.757, -0.045],
    [5.793, 'garage', 65.941, 0],
  ],
  '0147800': [
    [1.03, 'gate', 65.058, -0.045],
    [4.603, 'garage', 65.353, 0],
  ],
  '0149993': [
    [1.006, 'gate', 64.489, -0.045],
    [4.443, 'garage', 64.758, 0],
  ],
  '0148099': [
    [6.342, 'entry', 64.337, 0.683],
    [3.07, 'garage', 63.777, 0],
  ],
  '0151653': [
    [3.61, 'gate', 63.057, -0.045],
    [1.291, 'garage', 62.725, 0],
    [5.972, 'garage', 63.304, 0],
  ],
  '0135642': [
    [6.746, 'gate', 62.547, -0.045],
    [1.603, 'garage', 62.09, 0],
    [4.501, 'garage', 62.287, 0],
  ],
}
const sidewalk = ['Peralta', -813.28, 5365.5, -831.54, 5447.22, -5.506, 2.45, 62.98]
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
test('Peralta above Mayflower keeps the measured eaves, front penthouse and paired garages', async (t) => {
  const { batch, contains, measuredRoof, bernalNext14 } = await scene(t)
  const near = batch(),
    far = batch(),
    tests = probes(lots)
  const built = lots.filter((l) => bernalNext14(near, l, true))
  assert.deepEqual(built.map((l) => l.id).sort(), Object.keys(sites).sort())
  for (const lot of built) {
    const { p, id } = lot,
      [, edge, h, cap, windows, inset] = sites[id]
    const front = batch()
    const nearParts = bernalNext14(front, lot, true)
    assert.deepEqual(bernalNext14(far, lot, false), nearParts)
    const group = tests.filter((r) => r.id === id)
    const { x, z, dx, dz } = group[0]
    const at = (u, d) => measuredRoof(lot, x + u * dx - d * dz, z + u * dz + d * dx)
    assert.equal(at(4.12, -4), h, id)
    assert.equal(at(3, edge - 0.058), cap, id)
    assert.ok(at(3, edge + 0.091) < h - 2, id)
    if (id === '0135642') {
      assert.equal(at(2, -1.56), 73.04)
      assert.equal(at(5, -6.46), 70.44)
    }
    for (const { u, sill } of group) {
      // The downhill slope used to hide the thresholds. Check the clear
      // headroom beneath the overhang even for a closed grille.
      const overhang = nearParts.filter(
        (part) => part.base > sill + 0.15 && contains(part.p, x + u * dx - 0.37 * dz, z + u * dz + 0.37 * dx),
      )
      for (const part of overhang) assert.ok(part.base - sill > 2.15, id + ' low ceiling ' + (part.base - sill))
    }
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
    assert.equal(bernalNext14(near, { ...lot, id: '0000000' }, true), undefined)
    assert.equal(bernalNext14(near, { ...lot, p: p.slice(1) }, true), undefined)
    assert.equal(bernalNext14(near, { ...lot, p: [[p[0][0], 0], ...p.slice(1)] }, true), undefined)
  }
  for (const b of [near, far]) {
    for (const data of b.surfaces.values()) assert.ok(data.xyz.every(Number.isFinite))
    for (const data of b.instances.values()) assert.ok(data.matrices.every(Number.isFinite))
  }
  assert.ok(far.surfaces.get('flat').index.length < near.surfaces.get('flat').index.length)
})
test('All 19 upper Peralta approaches and both sidewalk directions stay clear past the trees', async (t) => {
  const { batch, walker, terrain, bernalNext14 } = await scene(t)
  const b = batch(),
    player = walker(),
    access = { walker: player, colliders: [] }
  t.after(() => player.world.free())
  const mesh = new PlaneGeometry(150, 150, 30, 30).rotateX(-Math.PI / 2).translate(-822, 0, 5395)
  const pts = mesh.attributes.position
  for (let j = 0; j < pts.count; j++) pts.setY(j, terrain.at(pts.getX(j), pts.getZ(j)))
  player.ground(new Mesh(mesh))
  for (const lot of lots.filter((l) => l.id in sites))
    for (const part of bernalNext14(b, lot, true, access)) player.wall(part.p, part.base, part.top)
  for (const [x, z] of [...read('-4_22').t, ...read('-4_21').t])
    if (x > -864 && x < -790 && z > 5345 && z < 5450) player.box(x, terrain.at(x, z) + 2, z, 0.5, 4, 0.5)
  assert.equal(access.colliders.length, 19)
  const { walk, paths } = exercise(player, probes(lots), sidewalk)
  assert.equal(walk.length, 19)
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
