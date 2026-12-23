import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { Mesh, PlaneGeometry } from 'three'
import { createServer } from 'vite'

const read = name => JSON.parse(readFileSync('public/world/' + name + '.json'))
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
  const { southernMore } = await vite.ssrLoadModule('/src/southernMore.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(read('index').grid, Float32Array.from(new Int16Array(bytes.buffer), v => v / 100))
  await R.init()
  return { terrain, Wall, batch: () => new Batch(terrain, {}), walker: () => new Walker(terrain), measuredRoof, southernMore }
}

// First edge, street roof, court roof, additional east wings.
const appleton = {
  '0007887': [11, 76.96, 76.96],
  '0009524': [7, 79.70, 78.58],
  '0011515': [7, 82.14, 81.06],
  '0013103': [7, 84.28, 83.16],
  '0007149': [19, 86.50, 85.39, 87.71, 88.48],
}
const sites = {
  ...appleton,
  '0007870': [11, 79.23, 78.18],
  '0009316': [7, 80.60, 79.57],
  '0011340': [7, 82.12, 81.07],
  '0012958': [6, 84.26, 83.19],
  '0007141': [5, 86.18, 85.39, 87.27, 88.46],
}
const lots = [...read('-9_22').b, ...read('-9_23').b]

function area(p) {
  return Math.abs(p.reduce((sum, [x, z], i) => {
    const [X, Z] = p[(i + 1) % p.length]
    return sum + x * Z - z * X
  }, 0) / 2)
}

test('Appleton and Highland roof sections preserve the ten outlines and courtyard gaps', async t => {
  const { Wall, batch, measuredRoof, southernMore } = await scene(t)
  const near = batch(), far = batch()
  const active = lots.filter(lot => southernMore(near, lot, true))
  assert.deepEqual(active.map(l => l.id).sort(), Object.keys(sites).sort())
  for (const lot of active) {
    const { p, id } = lot
    const [first, top, court, middle, end] = sites[id]
    const parts = southernMore(far, lot, false)
    assert.deepEqual(parts, southernMore(batch(), lot, true), id)
    assert.equal(southernMore(far, { ...lot, id: '0000000' }, false), undefined)
    assert.equal(southernMore(far, { ...lot, p: p.slice(1) }, false), undefined)
    assert.equal(southernMore(far, { ...lot, p: [[p[0][0], 0], ...p.slice(1)] }, false), undefined)
    assert.ok(Math.abs(parts.reduce((sum, r) => sum + area(r.p), 0) - area(p)) < 0.001, id)
    const w = new Wall(near, ...p[first], ...p[(first + 1) % p.length])
    const roof = (u, d) => {
      const [x, , z] = w.pt(u, 0, -d)
      return measuredRoof(lot, x, z)
    }
    assert.equal(roof(10, 2), top)
    assert.equal(roof(id in appleton ? 21 : 0, 11), court)
    assert.equal(roof(10, 13), lot.base)
    assert.equal(roof(10, -1), lot.base)
    if (middle) {
      assert.equal(roof(id in appleton ? -7 : 28, 6), middle)
      assert.equal(roof(id in appleton ? -20 : 41, 8), end)
    }
  }
  for (const b of [near, far]) {
    assert.deepEqual([...b.surfaces.keys()].sort(), ['flat', 'glass'])
    for (const data of b.surfaces.values()) assert.ok(data.xyz.every(Number.isFinite))
    for (const data of b.instances.values()) assert.ok(data.matrices.every(Number.isFinite))
  }
  const count = b => [...b.instances.values()].reduce((n, group) => n + group.matrices.length / 16, 0)
  assert.ok(count(far) < count(near) && count(near) < 3200)
})

test('walk both ways at the paired doors, singles and the side approach to the east landing', async t => {
  const { Wall, batch, walker, terrain, southernMore } = await scene(t)
  const b = batch(), player = walker(), access = { walker: player, colliders: [] }
  t.after(() => player.world.free())
  const mesh = new PlaneGeometry(240, 200, 48, 40).rotateX(-Math.PI / 2).translate(-2075, 0, 5770)
  const pts = mesh.attributes.position
  for (let j = 0; j < pts.count; j++) pts.setY(j, terrain.at(pts.getX(j), pts.getZ(j)))
  player.ground(new Mesh(mesh))
  for (const lot of lots.filter(l => l.id in sites))
    for (const part of southernMore(b, lot, true, access)) player.wall(part.p, part.base, part.top)
  assert.equal(access.colliders.length, 102) // 47 landings and flights, a side guard and seven passage gates.
  let tested = 0
  const main = [[3.56, 2], [7.81, 1], [16.15, 2]]
  const long = [[1.08, 1], [9.79, 2], [17.68, 2]]
  const short = [[3.6, 2], [13.4, 1]], extension = [[3.63, 2], [11.12, 1]]
  for (const [id, [first, top, court, middle, end]] of Object.entries(sites)) {
    const { p } = lots.find(l => l.id === id)
    function visit(edge, height, doors, reverse = false, turn = false) {
      const j = (first + edge) % p.length
      const w = new Wall(b, ...p[j], ...p[(j + 1) % p.length])
      function move(du, dv, n) {
        for (let i = 0; i < n; i++) player.tick(du * w.dx - dv * w.dz, du * w.dz + dv * w.dx, 3)
        for (let i = 0; i < 20; i++) player.tick(0, 0, 0)
      }
      for (const [station, count] of doors) {
        const u = station === null ? w.len / 2 : reverse ? w.len - station : station
        const [cx, , cz] = w.pt(u, 0)
        const floor = Math.max(height - 6.09, terrain.at(cx, cz) + 0.075)
        for (const du of count === 2 ? [-0.65, 0.65] : [0]) {
          const [tx, , tz] = w.pt(u + du, 0)
          const [x, , z] = w.pt(u + du + (turn ? 5.15 : 0), 0, turn ? 0.79 : 6.4)
          player.spawn(x, z)
          if (turn) {
            for (let k = 0; k < 170; k++) {
              const left = (player.position.x - tx) * w.dx + (player.position.z - tz) * w.dz
              if (left < 0.018) break
              player.tick(-w.dx, -w.dz, Math.min(3, 8 * left))
            }
            move(0, 0, 0)
          }
          move(0, -1, turn ? 37 : 177)
          const d = () => Math.hypot(player.position.x - tx, player.position.z - tz)
          const reason = [id, edge, u, du, d(), player.position.y - floor]
          assert.ok(Math.abs(d() - 0.33) < 0.10, String(reason))
          assert.ok(Math.abs(player.position.y - floor - 0.88) < 0.11, String(reason))
          move(0, 1, turn ? 9 : 137)
          if (turn) move(1, 0, 119)
          assert.ok(d() > 3.5, 'failed to leave ' + reason)
          tested++
        }
      }
    }
    visit(0, top, main, id in appleton)
    if (id === '0007887') {
      visit(3, court, long, true)
      visit(5, court, short)
    }
    if (id === '0007870') {
      visit(7, 76.96, short, true)
      visit(9, court, long)
    }
    if (id === '0007149') {
      visit(18, middle, extension, true)
      visit(16, end, [[null, 2]])
      visit(13, end, [[null, 2]])
    }
    if (id === '0007141') {
      visit(2, middle, extension)
      visit(4, end, [[null, 2]], false, true)
    }
  }
  assert.equal(tested, 78)
  const corners = (id, k) => {
    const { p } = lots.find(lot => lot.id === id)
    return p[(sites[id][0] + k) % p.length]
  }
  // A straight approach to the two east doors stops at the front rail.
  // The successful turns above must come from the right, past this rail.
  const landing = new Wall(b, ...corners('0007141', 4), ...corners('0007141', 5))
  for (const du of [-0.65, 0.65]) {
    const u = landing.len / 2 + du
    const [cx, , cz] = landing.pt(u, 0)
    const [sx, , sz] = landing.pt(u, 0, 5)
    player.spawn(sx, sz)
    for (let i = 0; i < 120; i++) player.tick(landing.dz, -landing.dx, 3)
    const d = Math.hypot(player.position.x - cx, player.position.z - cz)
    assert.ok(d > 1.70 && d < 1.86, 'guard at side landing ' + d)
  }
  for (const [id, at, next, end] of [
    ['0007887', 6, '0007870', 7],
    ['0009524', 3, '0007887', 11],
    ['0011515', 3, '0009524', 7],
    ['0007149', 3, '0013103', 7],
    ['0012958', 2, '0007141', 18],
    ['0009316', 2, '0011340', 6],
    ['0007870', 2, '0009316', 6],
  ]) {
    const gate = new Wall(b, ...corners(id, at), ...corners(next, end))
    const [cx, , cz] = gate.pt(gate.len / 2, 0, -0.39)
    const [sx, , sz] = gate.pt(gate.len / 2, 0, 1.3)
    player.spawn(sx, sz)
    for (let i = 0; i < 80; i++) player.tick(gate.dz, -gate.dx, 3)
    const d = Math.hypot(player.position.x - cx, player.position.z - cz)
    assert.ok(d > 0.31 && d < 0.40, 'passage gate at ' + id + ' ' + d)
  }
})
