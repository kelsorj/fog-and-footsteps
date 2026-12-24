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
  const { bernalNext8 } = await vite.ssrLoadModule('/src/bernalNext8.ts')
  const bytes = readFileSync('public/world/relief.bin')
  const grid = read('index').grid
  const [ox, oz, width, , spacing] = grid
  // Limit conversion to the corner and its two approaches.
  const ix = Math.floor((-1020 - ox) / spacing),
    iz = Math.floor((5640 - oz) / spacing)
  const n = Math.ceil(120 / spacing) + 1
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
    bernalNext8,
  }
}

const sites = {
  '0092247': [2, 3, 1.2, 26.79],
  '0102769': [2, 3, 0.28, 30.4],
  '0056111': [0, 1, 0.3, 29.82],
}
const routes = {
  '0092247': [
    [1.17, 'entry', 21.05, 0.42],
    [4.79, 'garage', 20.95, 0],
  ],
  '0102769': [
    [2.37, 'entry', 25.22, 0.94],
    [5.9, 'garage', 24.9, 0.52],
  ],
  '0056111': [
    [2.42, 'entry', 24.52, 0.94],
    [5.97, 'garage', 24.14, 0.52],
  ],
}
const sidewalks = [
  ['Bradford', -913.11, 5553.65, -950.89, 5716.97, -6.53, 153.0, 166.8],
  ['Cortland', -993.79, 5716.21, -940.38, 5728.92, 7.95, -6.5, 32.5],
]
const lots = read('-4_22').b
function face(Wall, b, id) {
  const { p } = lots.find((r) => r.id === id)
  const j = sites[id][0]
  return new Wall(b, ...p[j], ...p[sites[id][1]])
}
test('Bradford and Cortland follow three roof profiles, including the four side windows on the blue house', async (t) => {
  const { Wall, batch, measuredRoof, bernalNext8 } = await scene(t)
  const near = batch(),
    far = batch()
  const built = lots.filter((l) => bernalNext8(near, l, true))
  assert.deepEqual(built.map((l) => l.id).sort(), Object.keys(sites).sort())
  for (const lot of built) {
    const { p, id } = lot
    const [, , edge, h] = sites[id]
    assert.deepEqual(bernalNext8(far, lot, false), bernalNext8(batch(), lot, true), id)
    const w = face(Wall, near, id)
    const at = (x, z) => {
      const [X, , Z] = w.pt(x, 0, -z)
      return measuredRoof(lot, X, Z)
    }
    assert.equal(at(w.len / 2, 5), h)
    const shift = id === '0092247' ? 0 : 1.41
    const crown = h + (id === '0092247' ? 0.19 : 0.16)
    assert.equal(at(shift + 0.12, 5), h)
    assert.ok(at(shift - 0.12, 5) < h - 3)
    for (const u of [shift + 0.7, shift + w.len / 2, shift + w.len - 0.6]) {
      assert.equal(at(u, -edge + 0.06), crown, id)
      assert.ok(at(u, -edge - 0.06) < h - 3, id)
    }
    // Confirm that the modeled door jamb and driveway head are under the overhang.
    for (const [u, , , d] of routes[id]) assert.ok(at(u, d - 0.2) >= h, id)
    const front = batch()
    bernalNext8(front, lot, true)
    const glass = front.surfaces.get('glass')
    // Test the face normals, including the shorter pane on the blue return.
    const fronts = [],
      returns = []
    for (let i = 0; i < glass.xyz.length; i += 12) {
      const dx = glass.xyz[i + 3] - glass.xyz[i],
        dz = glass.xyz[i + 5] - glass.xyz[i + 2]
      const projection = (dx * w.dx + dz * w.dz) / Math.hypot(dx, dz)
      const height = glass.xyz[i + 7] - glass.xyz[i + 1]
      if (projection > 0.99) fronts.push(height)
      else {
        assert.ok(Math.abs(projection) < 0.02)
        returns.push(height)
      }
    }
    assert.equal(fronts.length, 2)
    assert.ok(fronts.every((h) => h > 1.4 && h < 1.5))
    assert.equal(returns.length, id === '0092247' ? 4 : 0)
    if (id === '0092247')
      assert.deepEqual(
        returns.map((h) => h < 1),
        [false, false, true, false],
      )
    // The atlas includes baked-in rails. Each UV crop should fit between them.
    for (let j = 0; j < glass.uv.length; j += 2) {
      const v = (glass.uv[j + 1] * 8) % 1
      assert.ok(v > 0.09 && v < 0.65)
    }
    // The leaf lies inside the jamb and the garage sits against the ground wall.
    // Neither may be hidden behind a solid front face.
    const flat = front.surfaces.get('flat')
    const vertices = flat.index.map((j) => new Vector3().fromArray(flat.xyz, j * 3))
    for (const [u, kind, sill, depth] of routes[id]) {
      const [lo, hi] = [depth - 0.088, depth - 0.016]
      for (const offset of [-0.25, 0.12, 0.25]) {
        for (const height of [0.68, 1.15, 1.71]) {
          const ray = new Ray(new Vector3(...w.pt(u + offset, sill + height, 2)), new Vector3(w.dz, 0, -w.dx))
          const point = new Vector3()
          let first = Infinity
          for (let j = 0; j < vertices.length; j += 3) {
            if (ray.intersectTriangle(vertices[j], vertices[j + 1], vertices[j + 2], false, point))
              first = Math.min(first, point.distanceTo(ray.origin) - 2)
          }
          assert.ok(first > lo && first < hi, id + ' ' + kind + ' at ' + first)
        }
      }
    }
    assert.equal(bernalNext8(near, { ...lot, id: '0000000' }, true), undefined)
    assert.equal(bernalNext8(near, { ...lot, p: p.slice(1) }, true), undefined)
    assert.equal(bernalNext8(near, { ...lot, p: [[p[0][0], 0], ...p.slice(1)] }, true), undefined)
  }
  for (const b of [near, far]) {
    assert.deepEqual([...b.surfaces.keys()].sort(), ['flat', 'glass'])
    for (const data of b.surfaces.values()) assert.ok(data.xyz.every(Number.isFinite))
    for (const data of b.instances.values()) assert.ok(data.matrices.every(Number.isFinite))
  }
  for (const [, x, z, xx, zz, offset] of sidewalks) {
    const dx = xx - x,
      dz = zz - z
    for (const { xyz } of near.surfaces.values())
      for (let i = 0; i < xyz.length; i += 3) {
        const distance = ((xyz[i] - x) * dz - (xyz[i + 2] - z) * dx) / Math.hypot(dx, dz)
        assert.ok(distance * Math.sign(offset) > 5.82, 'Paving must stay off both roads')
      }
  }
  assert.ok(far.surfaces.get('flat').index.length < near.surfaces.get('flat').index.length)
})

test('All six approaches and both sidewalks at Bradford and Cortland stay open', async (t) => {
  const { Wall, batch, walker, terrain, bernalNext8 } = await scene(t)
  const b = batch(),
    player = walker(),
    access = { walker: player, colliders: [] }
  t.after(() => player.world.free())
  const mesh = new PlaneGeometry(100, 100, 20, 20).rotateX(-Math.PI / 2).translate(-970, 0, 5700)
  const pts = mesh.attributes.position
  for (let j = 0; j < pts.count; j++) pts.setY(j, terrain.at(pts.getX(j), pts.getZ(j)))
  player.ground(new Mesh(mesh))
  for (const lot of lots.filter((l) => l.id in sites))
    for (const part of bernalNext8(b, lot, true, access)) player.wall(part.p, part.base, part.top)

  // Preserve the curb trees flanking each approach.
  for (const [x, z] of read('-4_22').t)
    if (x > -1005 && x < -935 && z > 5680 && z < 5734) player.box(x, terrain.at(x, z) + 2, z, 0.5, 4, 0.5)
  assert.equal(access.colliders.length, 6)
  const failures = []
  let tested = 0
  for (const [id, approaches] of Object.entries(routes)) {
    const faceWall = face(Wall, b, id)
    const at = (a, d) => {
      const [x, , z] = faceWall.pt(a, 0, d)
      return [x, z]
    }
    const { dx, dz } = faceWall,
      w = player
    const step = (x, z, n, s = 3) => {
      for (let i = 0; i < n; i++) w.tick(x, z, s)
    }
    // Check a second path across the low end of each garage. At
    // Cortland the level sill stands well above the hillside there.
    const [u0, , slab, depth] = approaches[1]
    for (const [u, kind, sill, setback] of [...approaches, [u0 + 1.67, 'lower apron', slab, depth]]) {
      const [tx, tz] = at(u, -setback)
      const start = at(u, 6.5)
      w.spawn(...start)
      step(dz, -dx, 245)
      step(0, 0, 20, 0)
      const feet = +(w.position.y - 0.88).toFixed(3)
      const stop = [+w.position.x.toFixed(2), +w.position.z.toFixed(2)]
      step(-dz, dx, Math.ceil((6.5 + setback) * 20 + 11))
      const gap = Math.hypot(stop[0] - tx, stop[1] - tz),
        back = Math.hypot(w.position.x - stop[0], w.position.z - stop[1])
      if (
        Math.abs(gap - 0.33) > 0.1 ||
        Math.abs(feet - sill) > 0.15 ||
        back < 6.25 ||
        Math.hypot(w.position.x - start[0], w.position.z - start[1]) > 1
      )
        failures.push({ id, kind, stop, sill, feet, gap, back, out: [w.position.x, w.position.z] })
      tested++
    }
  }
  assert.deepEqual(failures, [])
  assert.equal(tested, 9)
  for (const [street, x, z, xx, zz, offset, start, end] of sidewalks) {
    const dx = xx - x,
      dz = zz - z,
      L = Math.hypot(dx, dz),
      a = dx / L,
      c = dz / L
    const road = read('-4_22').r.find(
      ([name, , p]) => name === street && p[0][0] === x && p[0][1] === z && p[1][0] === xx && p[1][1] === zz,
    )
    assert.ok(Math.abs(offset) - road[1] / 2 >= 0.45, 'Stay outside the carriageway')
    for (const sign of [1, -1]) {
      const anchor = sign === 1 ? start : end,
        X = x + offset * c + a * anchor,
        Z = z - offset * a + c * anchor
      player.spawn(X, Z)
      let distance = 0
      for (let j = 0; j < 1700 && distance < end - start - 0.15; j++) {
        const px = player.position.x - X,
          pz = player.position.z - Z
        const drift = px * c - pz * a
        assert.ok(Math.abs(drift) < 0.12)
        assert.ok(Math.abs(offset + drift) - road[1] / 2 > 0.34)
        player.tick(sign * a - drift * c, sign * c + drift * a, 3)
        distance = sign * (px * a + pz * c)
      }
      assert.ok(distance >= end - start - 0.15, street + ' must stay clear in both directions')
    }
  }
})
