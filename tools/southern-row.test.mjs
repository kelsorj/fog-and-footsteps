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
  const { southernRow } = await vite.ssrLoadModule('/src/southernRow.ts')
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
    southernRow,
  }
}

const sites = {
  // Footprint rotation and a point on the measured roof. Distances are
  // along the Orizaba wall and into the lot.
  '0040407': [3, 4, 6, 117.51],
  '0152256': [4, 4, 4.89, 123.91],
  '0094472': [6, 3, 5.87, 126.05],
  '0095907': [0, 3.4, 7, 131.67],
  '0132742': [1, 4.59, 6, 132.88],
  '0125108': [5, 3.25, 5, 137.61],
  '0139284': [4, 5, 5, 145.5],
  '0097568': [0, 4, 7, 148.81],
  '0100700': [1, 5, 5, 152.37],
  '0065935': [3, 7, 7, 155.41],
  '0016369': [1, 4, 7, 161.71],
}
// Wall index relative to the Orizaba frontage, station, opening, sill
// elevation, and any setback from the front line.
const routes = {
  '0040407': [
    [7, 5.96, 'gate', 111.84],
    [9, 4.08, 'garage', 111.71],
  ],
  '0152256': [
    [2, 1.72, 'porch', 120.22],
    [5, 1.45, 'garage', 117.99],
  ],
  '0094472': [
    [6, 0.91, 'porch', 122.56],
    [8, 3.47, 'garage', 120.65],
  ],
  '0095907': [
    [8, 1.34, 'porch', 124.13],
    [0, 1.69, 'carport', null, 4.11],
    [0, 5.04, 'carport', null, 4.11],
  ],
  '0132742': [
    [8, 0.82, 'door', 126.94],
    [4, 1.64, 'garage', 127.55],
  ],
  '0125108': [[6, 1.32, 'door', 131.13]],
  '0139284': [[4, 2.42, 'door', 141.53]],
  '0097568': [
    [2, 2.13, 'door', 143.46],
    [0, 2.01, 'garage', 141.65],
    [0, 6.08, 'garage', 142.57],
  ],
  '0100700': [
    [0, 7.22, 'gate', 146.02],
    [0, 3.05, 'garage', 145.21],
  ],
  '0065935': [
    [0, 6.79, 'gate', 149.14],
    [0, 2.96, 'garage', 148.45],
  ],
  '0016369': [
    [0, 6.32, 'door', 154.15],
    [0, 15.14, 'garage', 155.89],
  ],
}

// Orizaba fences and side gates, with positions measured in each lot's frame.
const barriers = [
  ['0152256', 4.07, 3.56],
  ['0094472', 4.21, 1.9],
  ['0095907', 8.1, -1.07],
  ['0132742', 5.26, 2.09],
  ['0125108', 4.87, 0.1],
  ['0139284', 5.37, 5.9],
  ['0097568', 9.91, 0.33],
  ['0100700', 0.694, 0.15],
  ['0016369', 7.09, 2.49],
]

const lots = [...read('-24_28').b, ...read('-24_29').b]
function face(Wall, b, id, side) {
  const { p } = lots.find((l) => l.id === id)
  const j = (sites[id][0] + side) % p.length
  return new Wall(b, ...p[j], ...p[(j + 1) % p.length])
}

test('the block between Grafton and Lakeview uses its eleven measured roofs at both distances', async (t) => {
  const { Wall, batch, measuredRoof, southernRow } = await scene(t)
  const near = batch(),
    far = batch()
  const built = lots.filter((l) => southernRow(near, l, true))
  assert.deepEqual(built.map((l) => l.id).sort(), Object.keys(sites).sort())
  for (const lot of built) {
    const { p, id } = lot
    const [, u, d, h] = sites[id]
    assert.deepEqual(southernRow(far, lot, false), southernRow(batch(), lot, true), id)
    const w = face(Wall, near, id, 0)
    const at = (x, z) => {
      const [X, , Z] = w.pt(x, 0, -z)
      return measuredRoof(lot, X, Z)
    }
    assert.equal(at(u, d), h, id)
    if (id === '0016369') {
      assert.equal(at(15, 7), 162.62)
      assert.equal(at(20, 0), 158.81)
      assert.equal(at(20, -3), lot.base)
    }
    if (id === '0132742') {
      const garage = face(Wall, near, id, 4)
      const [X, , Z] = garage.pt(1.64, 0, -2.375)
      assert.equal(measuredRoof(lot, X, Z), 131.36)
    }
    if (id === '0095907') {
      assert.equal(at(1.72, 2.2), 125.15)
      assert.equal(at(1.72, 0.4), lot.base)
      assert.equal(at(9.25, 8.01), 127.41)
    }
    assert.equal(southernRow(near, { ...lot, id: '0000000' }, true), undefined)
    assert.equal(southernRow(near, { ...lot, p: p.slice(1) }, true), undefined)
    assert.equal(southernRow(near, { ...lot, p: [[p[0][0], 0], ...p.slice(1)] }, true), undefined)
  }
  for (const b of [near, far]) {
    assert.deepEqual([...b.surfaces.keys()].sort(), ['flat', 'glass'])
    for (const data of b.surfaces.values()) assert.ok(data.xyz.every(Number.isFinite))
    for (const data of b.instances.values()) assert.ok(data.matrices.every(Number.isFinite))
  }
  const count = (b) => [...b.instances.values()].reduce((n, group) => n + group.matrices.length / 16, 0)
  assert.ok(count(far) < count(near) && count(near) < 2500)
})

test('walk the Grafton, Ashton and Orizaba entrances, sloped driveways and both open carports', async (t) => {
  const { Wall, batch, walker, terrain, southernRow } = await scene(t)
  const b = batch(),
    player = walker(),
    access = { walker: player, colliders: [] }
  t.after(() => player.world.free())
  const mesh = new PlaneGeometry(125, 240, 25, 48).rotateX(-Math.PI / 2).translate(-5912.5, 0, 7250)
  const pts = mesh.attributes.position
  for (let j = 0; j < pts.count; j++) pts.setY(j, terrain.at(pts.getX(j), pts.getZ(j)))
  player.ground(new Mesh(mesh))
  for (const lot of lots.filter((l) => l.id in sites))
    for (const part of southernRow(b, lot, true, access)) player.wall(part.p, part.base, part.top)
  assert.equal(access.colliders.length, 35)
  let tested = 0
  const failures = []
  for (const [id, approaches] of Object.entries(routes)) {
    for (const [side, u, kind, sill, setback = 0] of approaches) {
      const w = face(Wall, b, id, side)
      const yard = id === '0016369' && kind === 'door'
      const [tx, , tz] = w.pt(u, 0, -setback)
      // Ashton porches sit far back from the curb. Start across the full front yard.
      const start = side && id !== '0040407' ? 14 : 6.3
      const [x, , z] = w.pt(yard ? 12 : u, 0, start)
      const distance = () => Math.hypot(player.position.x - tx, player.position.z - tz)
      const go = (a, d) => {
        const [X, , Z] = w.pt(a, 0, d)
        for (let k = 0; k < 200; k++) {
          const dx = X - player.position.x,
            dz = Z - player.position.z,
            left = Math.hypot(dx, dz)
          if (left < 0.022) break
          player.tick(dx / left, dz / left, Math.min(3, left * 9))
        }
        for (let k = 0; k < 20; k++) player.tick(0, 0, 0)
      }
      player.spawn(x, z)
      if (yard) {
        go(12, 0.83)
        go(6.32, 0.83)
      }
      for (let k = 0; k < 360; k++) player.tick(w.dz, -w.dx, 3)
      for (let k = 0; k < 20; k++) player.tick(0, 0, 0)
      const stop = distance(),
        height = player.position.y - 0.88
      if (yard) {
        go(6.32, 0.83)
        go(12, 0.83)
        go(12, 6.3)
      } else for (let k = 0; k < Math.ceil(start * 20 + 18); k++) player.tick(-w.dz, w.dx, 3)
      const out = distance()
      if (Math.abs(stop - 0.33) > 0.11 || (sill && Math.abs(height - sill) > 0.15) || out < start - 0.3)
        failures.push([id, kind, stop, height, sill, out])
      tested++
    }
  }
  assert.deepEqual(failures, [])
  assert.equal(tested, 22)
  for (const [id, u, v] of barriers) {
    const w = id === '0100700' ? new Wall(b, -5926.3, 7303.07, -5927.39, 7303.93) : face(Wall, b, id, 0)
    const [x, , z] = w.pt(u, 0, v + 4)
    const distance = () => (player.position.z - z) * w.dx - (player.position.x - x) * w.dz + 4
    player.spawn(x, z)
    for (let k = 0; k < 120; k++) player.tick(w.dz, -w.dx, 3)
    const stop = distance()
    for (let k = 0; k < 92; k++) player.tick(-w.dz, w.dx, 3)
    const out = distance()
    assert.ok(stop > 0.34 && stop < 0.39 && out > 4.45, id)
  }
  // Stay on the block side of each street, just inside the curb.
  for (const [street, x, z, xx, zz, offset, skip] of [
    ['Orizaba', -5913.56, 7159.92, -5940.92, 7347.97, 5.1, 0],
    ['Ashton', -5878.13, 7165.03, -5896.95, 7292.45, -5.2, 0],
    ['Grafton', -5911.67, 7151.23, -5876.03, 7156.38, -5.2, 6.3],
  ]) {
    const dx = xx - x,
      dz = zz - z,
      L = Math.hypot(dx, dz),
      a = dx / L,
      c = dz / L
    const goal = street === 'Orizaba' ? 187.5 : L - 2 * skip - 1
    for (const sign of [1, -1]) {
      const X = x + c * offset + (sign === 1 ? 0 : dx) + a * skip * sign
      const Z = z - a * offset + (sign === 1 ? 0 : dz) + c * skip * sign
      player.spawn(X, Z)
      let distance = 0
      for (let j = 0; j < 4500 && distance < goal; j++) {
        const px = player.position.x - X,
          pz = player.position.z - Z
        const drift = px * c - pz * a
        assert.ok(Math.abs(drift) < 0.3, street)
        player.tick(sign * a - drift * c, sign * c + drift * a, 3)
        distance = sign * (px * a + pz * c)
      }
      assert.ok(distance >= goal, `walked only ${distance.toFixed(2)} metres along ${street}`)
    }
  }
})
