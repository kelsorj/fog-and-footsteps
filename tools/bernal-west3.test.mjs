import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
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
  const { bernalWest3 } = await vite.ssrLoadModule('/src/bernalWest3.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(bytes.buffer), (v) => v / 100),
  )
  await R.init()
  return {
    terrain,
    Wall,
    batch: () => new Batch(terrain, {}),
    walker: () => new Walker(terrain),
    measuredRoof,
    bernalWest3,
  }
}

const sites = {
  '0153147': [1, 3.2, 5.8, 81.81],
  '0148198': [0, 3.2, 5.8, 81.69],
  '0149473': [1, 3.2, 5.8, 81.23],
  '0073740': [0, 3.2, 5.8, 80.84],
}
const routes = {
  '0153147': [
    [5.72, 'entry', 76.4, 2.25],
    [1.97, 'garage', 76.31, 1.55],
  ],
  '0148198': [
    [5.67, 'entry', 76.08, 1.86],
    [2.1, 'garage', 76.15, 1.44],
  ],
  '0149473': [
    [5.9, 'entry', 75.76, 2.7],
    [2.14, 'garage', 75.83, 2.08],
  ],
  '0073740': [
    [6.33, 'entry', 75.16, 3.07],
    [1.98, 'garage', 75.21, 2.25],
  ],
}
const path = [-874.76, 5394.59, -882.25, 5430.23, 5.04]
const lots = [...read('-4_21').b, ...read('-4_22').b]
function face(Wall, b, id) {
  const { p } = lots.find((r) => r.id === id)
  const j = sites[id][0]
  return new Wall(b, ...p[j], p[j][0] - 7.49, p[j][1] + 35.64)
}
test('Four east Bradford homes follow the measured roof and overhang profiles', async (t) => {
  const { Wall, batch, measuredRoof, bernalWest3 } = await scene(t)
  const near = batch(),
    far = batch()
  const built = lots.filter((l) => bernalWest3(near, l, true))
  assert.deepEqual(built.map((l) => l.id).sort(), Object.keys(sites).sort())
  for (const lot of built) {
    const { p, id } = lot
    const [, u, d, h] = sites[id]
    assert.deepEqual(bernalWest3(far, lot, false), bernalWest3(batch(), lot, true), id)
    const w = face(Wall, near, id)
    const at = (x, z) => {
      const [X, , Z] = w.pt(x, 0, -z)
      return measuredRoof(lot, X, Z)
    }
    assert.ok(Math.abs(at(u, d) - h) < 0.001, id)

    const [entry, garage] = routes[id]
    const [x, , , depth] = entry
    assert.equal(at(x, depth - 0.35), id === '0149473' ? 82.05 : h)
    assert.equal(at(garage[0], garage[3] - 0.4), id === '0073740' ? h : lot.base)
    assert.equal(at(x, id === '0149473' ? 1.5 : id === '0073740' ? 1.45 : 0.82), id === '0149473' ? 82.05 : h)
    assert.equal(at(x, 0.15), lot.base)
    assert.equal(bernalWest3(near, { ...lot, id: '0000000' }, true), undefined)
    assert.equal(bernalWest3(near, { ...lot, p: p.slice(1) }, true), undefined)
    assert.equal(bernalWest3(near, { ...lot, p: [[p[0][0], 0], ...p.slice(1)] }, true), undefined)
  }
  for (const b of [near, far]) {
    assert.deepEqual([...b.surfaces.keys()].sort(), ['flat', 'glass'])
    for (const data of b.surfaces.values()) assert.ok(data.xyz.every(Number.isFinite))
    for (const data of b.instances.values()) assert.ok(data.matrices.every(Number.isFinite))
  }
  const count = (b) => [...b.instances.values()].reduce((n, group) => n + group.matrices.length / 16, 0)
  assert.ok(count(far) < count(near) && count(near) < 480)
})

test('Bradford above Mayflower has eight clear approaches and a walkable eastern sidewalk', async (t) => {
  const { Wall, batch, walker, terrain, bernalWest3 } = await scene(t)
  const b = batch(),
    player = walker(),
    access = { walker: player, colliders: [] }
  t.after(() => player.world.free())
  const mesh = new PlaneGeometry(80, 120, 16, 24).rotateX(-Math.PI / 2).translate(-879, 0, 5407)
  const pts = mesh.attributes.position
  for (let j = 0; j < pts.count; j++) pts.setY(j, terrain.at(pts.getX(j), pts.getZ(j)))
  player.ground(new Mesh(mesh))
  for (const lot of lots.filter((l) => l.id in sites))
    for (const part of bernalWest3(b, lot, true, access)) player.wall(part.p, part.base, part.top)

  // The return from Mayflower starts alongside the next house. Its corner
  // narrows the walk to about a metre, even though all four entries are clear.
  const corner = lots.find((l) => l.id === '0152578')
  player.wall(corner.p, corner.base - 1, corner.top)
  assert.equal(access.colliders.length, 12) // One level landing, one stair slope and one garage sill per home.
  const failures = []
  let tested = 0
  for (const [id, approaches] of Object.entries(routes)) {
    const w = face(Wall, b, id)
    for (const [u, kind, sill, setback = 0] of approaches) {
      const [x, , z] = w.pt(u, 0, 6.3)
      const [tx, , tz] = w.pt(u, 0, -setback)
      const distance = () => Math.hypot(player.position.x - tx, player.position.z - tz)
      player.spawn(x, z)
      for (let j = 0; j < 245; j++) player.tick(w.dz, -w.dx, 3)
      for (let j = 0; j < 20; j++) player.tick(0, 0, 0)
      const stop = distance(),
        feet = player.position.y - 0.88
      for (let j = 0; j < Math.ceil((6.3 + setback) * 20 + 18); j++) player.tick(-w.dz, w.dx, 3)
      const back = distance()
      if (Math.abs(stop - 0.33) > 0.105 || Math.abs(feet - sill) > 0.15 || back < 6.1 + setback)
        failures.push({ id, kind, stop, feet, sill, back })
      tested++
    }
  }
  assert.deepEqual(failures, [])
  assert.equal(tested, 8)
  const [x, z, xx, zz, offset] = path
  const dx = xx - x,
    dz = zz - z,
    L = Math.hypot(dx, dz),
    a = dx / L,
    c = dz / L
  const road = read('-4_21').r.find(([name, , p]) => name === 'Bradford' && p.some(([u, v]) => u === x && v === z))
  assert.ok(offset - road[1] / 2 >= 0.45, 'Stay outside the carriageway')
  for (const [u, v] of corner.p) assert.ok((u - x) * c - (v - z) * a - offset >= 0.45, 'Clear the corner house')
  for (const sign of [1, -1]) {
    const X = x + offset * c + (sign === 1 ? 0 : dx),
      Z = z - offset * a + (sign === 1 ? 0 : dz)
    player.spawn(X, Z)
    let distance = 0
    for (let j = 0; j < 1700 && distance < L - 0.15; j++) {
      const px = player.position.x - X,
        pz = player.position.z - Z
      const drift = px * c - pz * a
      assert.ok(Math.abs(drift) < 0.3)
      player.tick(sign * a - drift * c, sign * c + drift * a, 3)
      distance = sign * (px * a + pz * c)
    }
    assert.ok(distance >= L - 0.15, 'Both directions along Bradford must stay clear')
  }
})
