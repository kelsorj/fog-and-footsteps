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
  const { bradfordEast } = await vite.ssrLoadModule('/src/bradfordEast.ts')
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
    bradfordEast,
  }
}

const sites = {
  '0140811': [2, 3.76, 4, 78.13],
  '0131984': [0, 2.3, 5, 76.12],
  '0021030': [16, 3.5, 4.2, 76.16],
  '0130175': [2, 3.3, 4, 77.52],
  '0111510': [2, 2.97, 7, 75.22],
  '0104297': [4, 3.1, 4.3, 76.71],
  '0131185': [2, 3.76, 6.65, 75.81],
}
// Distance along each Bradford frontage, opening, walking elevation, recess.
const routes = {
  '0140811': [
    [1.69, 'grille', 72.18],
    [5.46, 'garage', 71.72],
  ],
  '0131984': [[5.35, 'door', 71.17, 0.94]],
  '0021030': [
    [1.21, 'grille', 70.37],
    [4.41, 'garage', 70.12],
    [8.97, 'boarded left', 69.75],
    [12.04, 'boarded right', 69.5],
  ],
  '0130175': [[4.42, 'steps', 69.31]],
  '0111510': [
    [1.91, 'garage', 68.51],
    [5.1, 'steps', 70.48, 2.04],
  ],
  '0104297': [
    [1.635, 'steps', 70.21, 1.55],
    [4.24, 'garage', 67.67],
  ],
  '0131185': [
    [1.71, 'steps', 69.89, 1.18],
    [5.29, 'garage', 67.33],
  ],
}
const path = [-887.68, 5443.75, -902.06, 5505.91, 3.93]

const lots = [...read('-4_21').b, ...read('-4_22').b]
function face(Wall, b, id) {
  const { p } = lots.find((r) => r.id === id)
  const j = sites[id][0]
  return new Wall(b, ...p[j], ...p[(j + 1) % p.length])
}
test('Bradford east has seven measured roofs, including the two fronts sharing a footprint', async (t) => {
  const { Wall, batch, measuredRoof, bradfordEast } = await scene(t)
  const near = batch(),
    far = batch()
  const built = lots.filter((l) => bradfordEast(near, l, true))
  assert.deepEqual(built.map((l) => l.id).sort(), Object.keys(sites).sort())
  for (const lot of built) {
    const { p, id } = lot
    const [, u, d, h] = sites[id]
    assert.deepEqual(bradfordEast(far, lot, false), bradfordEast(batch(), lot, true), id)
    const w = face(Wall, near, id)
    const at = (x, z) => {
      const [X, , Z] = w.pt(x, 0, -z)
      return measuredRoof(lot, X, Z)
    }
    assert.ok(Math.abs(at(u, d) - h) < 0.001, id)

    if (id === '0131984') {
      assert.equal(at(6.4, 2.3), 74.16)
      assert.ok(at(0.32, 3.1) < h - 1)
    }
    if (id === '0104297') assert.equal(at(2.63, 10), 77.35)
    if (id === '0021030') assert.equal(at(11.6, 3.1), h)
    assert.equal(bradfordEast(near, { ...lot, id: '0000000' }, true), undefined)
    assert.equal(bradfordEast(near, { ...lot, p: p.slice(1) }, true), undefined)
    assert.equal(bradfordEast(near, { ...lot, p: [[p[0][0], 0], ...p.slice(1)] }, true), undefined)
  }
  for (const b of [near, far]) {
    assert.deepEqual([...b.surfaces.keys()].sort(), ['flat', 'glass'])
    for (const data of b.surfaces.values()) assert.ok(data.xyz.every(Number.isFinite))
    for (const data of b.instances.values()) assert.ok(data.matrices.every(Number.isFinite))
  }
  const count = (b) => [...b.instances.values()].reduce((n, group) => n + group.matrices.length / 16, 0)
  assert.ok(count(far) < count(near) && count(near) < 1500)
})

test('walk to all Bradford thresholds, climb the raised porches, and return along the street', async (t) => {
  const { Wall, batch, walker, terrain, bradfordEast } = await scene(t)
  const b = batch(),
    player = walker(),
    access = { walker: player, colliders: [] }
  t.after(() => player.world.free())
  const mesh = new PlaneGeometry(80, 120, 16, 24).rotateX(-Math.PI / 2).translate(-895, 0, 5475)
  const pts = mesh.attributes.position
  for (let j = 0; j < pts.count; j++) pts.setY(j, terrain.at(pts.getX(j), pts.getZ(j)))
  player.ground(new Mesh(mesh))
  for (const lot of lots.filter((l) => l.id in sites))
    for (const part of bradfordEast(b, lot, true, access)) player.wall(part.p, part.base, part.top)

  assert.equal(access.colliders.length, 12) // Eleven entry colliders and the curbside palm.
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
  assert.equal(tested, 14)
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
