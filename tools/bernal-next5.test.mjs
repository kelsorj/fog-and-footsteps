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
  const { bernalNext5 } = await vite.ssrLoadModule('/src/bernalNext5.ts')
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
    bernalNext5,
  }
}

const sites = {
  '0141893': [1, 6, 3.91, 4.6, 49.28],
  '0115358': [2, 3, 3.9, 5.8, 45.22],
  '0095886': [0, 4, 3.8, 5.1, 42.83],
}
const routes = {
  '0141893': [
    [3.69, 'entry', 42.96, 2.24],
    [6.09, 'garage', 40.39, 1.15],
  ],
  '0115358': [
    [4.61, 'entry', 39.09, 2.365],
    [1.98, 'garage', 39.37, 3.12],
  ],
  '0095886': [
    [5.18, 'entry', 37.21, 3.18],
    [2.13, 'garage', 37.34, 1.52],
  ],
}
const path = [-913.11, 5553.65, -950.89, 5716.97, 5.63, 50.75, 73.75]
const lots = read('-4_22').b
function face(Wall, b, id) {
  const { p } = lots.find((r) => r.id === id)
  const j = sites[id][0]
  return new Wall(b, ...p[j], ...p[sites[id][1]])
}
test('Three east Bradford homes follow the measured roof and overhang profiles', async (t) => {
  const { Wall, batch, measuredRoof, bernalNext5 } = await scene(t)
  const near = batch(),
    far = batch()
  const built = lots.filter((l) => bernalNext5(near, l, true))
  assert.deepEqual(built.map((l) => l.id).sort(), Object.keys(sites).sort())
  for (const lot of built) {
    const { p, id } = lot
    const [, , u, d, h] = sites[id]
    assert.deepEqual(bernalNext5(far, lot, false), bernalNext5(batch(), lot, true), id)
    const w = face(Wall, near, id)
    const at = (x, z) => {
      const [X, , Z] = w.pt(x, 0, -z)
      return measuredRoof(lot, X, Z)
    }
    assert.ok(Math.abs(at(u, d) - h) < 0.001, id)

    if (id === '0141893') {
      assert.equal(at(0.36, 3.82), 46.03)
      assert.equal(at(3.69, -1.7), lot.base)
      assert.equal(at(6.09, 0.69), 45.8)
    } else if (id === '0115358') {
      assert.equal(at(1.98, 1.3), lot.base)
      assert.equal(at(1.98, 2.3), h)
    } else {
      assert.equal(at(2, 0.84), 42.72)
      assert.equal(at(5.18, 1.75), h)
      assert.equal(at(2, 0.22), lot.base)
    }
    assert.equal(bernalNext5(near, { ...lot, id: '0000000' }, true), undefined)
    assert.equal(bernalNext5(near, { ...lot, p: p.slice(1) }, true), undefined)
    assert.equal(bernalNext5(near, { ...lot, p: [[p[0][0], 0], ...p.slice(1)] }, true), undefined)
  }
  for (const b of [near, far]) {
    assert.deepEqual([...b.surfaces.keys()].sort(), ['flat', 'glass'])
    for (const data of b.surfaces.values()) assert.ok(data.xyz.every(Number.isFinite))
    for (const data of b.instances.values()) assert.ok(data.matrices.every(Number.isFinite))
  }
  const [x, z, xx, zz] = path
  const dx = xx - x,
    dz = zz - z
  for (const { xyz } of near.surfaces.values())
    for (let j = 0; j < xyz.length; j += 3) {
      const clearance = ((xyz[j] - x) * dz - (xyz[j + 2] - z) * dx) / Math.hypot(dx, dz)
      assert.ok(clearance > 5.5, 'Keep garage and gate paving off the asphalt')
    }
  const count = (b) => [...b.instances.values()].reduce((n, group) => n + group.matrices.length / 16, 0)
  assert.ok(count(far) < count(near) && count(near) < 480)
})

test('Bradford below Powhattan has six approaches and a clear eastern sidewalk', async (t) => {
  const { Wall, batch, walker, terrain, bernalNext5 } = await scene(t)
  const b = batch(),
    player = walker(),
    access = { walker: player, colliders: [] }
  t.after(() => player.world.free())
  const mesh = new PlaneGeometry(80, 120, 16, 24).rotateX(-Math.PI / 2).translate(-923, 0, 5616)
  const pts = mesh.attributes.position
  for (let j = 0; j < pts.count; j++) pts.setY(j, terrain.at(pts.getX(j), pts.getZ(j)))
  player.ground(new Mesh(mesh))
  for (const lot of lots.filter((l) => l.id in sites))
    for (const part of bernalNext5(b, lot, true, access)) player.wall(part.p, part.base, part.top)

  // Keep a pedestrian lane between the gate, the tiled house and its tree.
  for (const [x, z] of read('-4_22').t)
    if (x > -929 && x < -918 && z > 5600 && z < 5635) player.box(x, terrain.at(x, z) + 2, z, 0.5, 4, 0.5)
  assert.equal(access.colliders.length, 9)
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
    for (const [u, kind, sill, setback] of approaches) {
      const [tx, tz] = at(u, -setback)
      const sideDoor = id === '0115358' && kind === 'entry'
      const start = at(sideDoor ? 4.02 : u, 6.3)
      const go = (a, d) => {
        const [X, Z] = at(a, d)
        for (let i = 0; i < 380; i++) {
          const x = X - w.position.x,
            z = Z - w.position.z,
            D = Math.hypot(x, z)
          if (D < 0.038) return
          w.tick(x / D, z / D, 3)
        }
        throw new Error('Missed turn into the garage return')
      }
      w.spawn(...start)
      if (sideDoor) {
        go(4.02, -setback)
        step(dx, dz, 30)
      } else step(dz, -dx, 245)
      step(0, 0, 20, 0)
      const feet = +(w.position.y - 0.88).toFixed(3)
      const stop = [+w.position.x.toFixed(2), +w.position.z.toFixed(2)]
      if (sideDoor) go(4.02, -setback)
      step(-dz, dx, Math.ceil((6.3 + setback) * 20 + 11))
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
  assert.equal(tested, 6)
  const [x, z, xx, zz, offset, start, end] = path
  const dx = xx - x,
    dz = zz - z,
    L = Math.hypot(dx, dz),
    a = dx / L,
    c = dz / L
  const road = read('-4_22').r.find(([name, , p]) => name === 'Bradford' && p.some(([u, v]) => u === x && v === z))
  assert.ok(offset - road[1] / 2 >= 0.45, 'Stay outside the carriageway')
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
      assert.ok(Math.abs(drift) < 0.3)
      player.tick(sign * a - drift * c, sign * c + drift * a, 3)
      distance = sign * (px * a + pz * c)
    }
    assert.ok(distance >= end - start - 0.15, 'Both directions along Bradford must stay clear')
  }
})
