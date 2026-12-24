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
  const { bernalWest2 } = await vite.ssrLoadModule('/src/bernalWest2.ts')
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
    bernalWest2,
  }
}

const sites = {
  '0148079': [3, 3.2, 4.1, 77.84],
  '0150943': [3, 3.2, 4.1, 76.73],
  '0029641': [6, 2.1, 4.1, 73.83],
}
const routes = {
  '0148079': [
    [1.77, 'grille', 72.09, 0.79],
    [5.7, 'garage', 72.11, 0.79],
  ],
  '0150943': [
    [1.73, 'entry', 71.14, 1.94],
    [5.62, 'garage', 71.24, 1.01],
  ],
  '0029641': [
    [5.7, 'entry', 68.87, 0],
    [1.81, 'garage', 68.19, 0],
  ],
}
const path = [-886.51, 5438.7, -897.42, 5485.84, -5.73]
const lots = [...read('-4_21').b, ...read('-4_22').b]
function face(Wall, b, id) {
  const { p } = lots.find((r) => r.id === id)
  const j = sites[id][0]
  if (id === '0148079') return new Wall(b, ...p[3], p[3][0] + p[1][0] - p[2][0], p[3][1] + p[1][1] - p[2][1])
  return new Wall(b, ...p[j], ...p[(j + 1) % p.length])
}
test('Bradford charcoal gable, red garage and Bernal corner follow measured heights', async (t) => {
  const { Wall, batch, measuredRoof, bernalWest2 } = await scene(t)
  const near = batch(),
    far = batch()
  const built = lots.filter((l) => bernalWest2(near, l, true))
  assert.deepEqual(built.map((l) => l.id).sort(), Object.keys(sites).sort())
  for (const lot of built) {
    const { p, id } = lot
    const [, u, d, h] = sites[id]
    assert.deepEqual(bernalWest2(far, lot, false), bernalWest2(batch(), lot, true), id)
    const w = face(Wall, near, id)
    const at = (x, z) => {
      const [X, , Z] = w.pt(x, 0, -z)
      return measuredRoof(lot, X, Z)
    }
    assert.ok(Math.abs(at(u, d) - h) < 0.001, id)

    if (id === '0148079') assert.equal(at(1.85, 0.84), 78.67)
    if (id === '0150943') {
      assert.equal(at(1.73, 0.25), 76.73)
      assert.equal(at(5.62, 0.25), lot.base)
    }
    if (id === '0029641') assert.equal(at(5.7, -0.45), 73.83)
    assert.equal(bernalWest2(near, { ...lot, id: '0000000' }, true), undefined)
    assert.equal(bernalWest2(near, { ...lot, p: p.slice(1) }, true), undefined)
    assert.equal(bernalWest2(near, { ...lot, p: [[p[0][0], 0], ...p.slice(1)] }, true), undefined)
  }
  for (const b of [near, far]) {
    assert.deepEqual([...b.surfaces.keys()].sort(), ['flat', 'glass'])
    for (const data of b.surfaces.values()) assert.ok(data.xyz.every(Number.isFinite))
    for (const data of b.instances.values()) assert.ok(data.matrices.every(Number.isFinite))
  }
  const count = (b) => [...b.instances.values()].reduce((n, group) => n + group.matrices.length / 16, 0)
  assert.ok(count(far) < count(near) && count(near) < 480)
})

test('Both approaches to three remaining homes on west Bradford stay walkable', async (t) => {
  const { Wall, batch, walker, terrain, bernalWest2 } = await scene(t)
  const b = batch(),
    player = walker(),
    access = { walker: player, colliders: [] }
  t.after(() => player.world.free())
  const mesh = new PlaneGeometry(80, 120, 16, 24).rotateX(-Math.PI / 2).translate(-895, 0, 5475)
  const pts = mesh.attributes.position
  for (let j = 0; j < pts.count; j++) pts.setY(j, terrain.at(pts.getX(j), pts.getZ(j)))
  player.ground(new Mesh(mesh))
  for (const lot of lots.filter((l) => l.id in sites))
    for (const part of bernalWest2(b, lot, true, access)) player.wall(part.p, part.base, part.top)

  assert.equal(access.colliders.length, 9) // One level landing, one stair slope and one garage sill per home.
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
  assert.equal(tested, 6)
  const [x, z, xx, zz, offset] = path
  const dx = xx - x,
    dz = zz - z,
    L = Math.hypot(dx, dz),
    a = dx / L,
    c = dz / L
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
