import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const xAt = (u, t) => -3227.1 + 0.0373 * (t - 616) + u

async function setup(t) {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => vite.close())
  const { Batch, Elevation } = await vite.ssrLoadModule('/src/geometry.ts')
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  const { gradeLower, lowerHeight, lyonLower } = await vite.ssrLoadModule('/src/lyonLower.ts')
  const heights = new Int16Array(new Uint8Array(readFileSync('public/world/relief.bin')).buffer)
  const [west, north, stride] = read('index').grid
  const values = new Float32Array(9 * 23)
  for (let i = 0; i < values.length; i++) {
    const x = (-3240 - west) / 5 + i % 9, z = (-815 - north) / 5 + Math.floor(i / 9)
    values[i] = heights[z * stride + x] / 100
  }
  const terrain = new Elevation([-3240, -815, 9, 23, 5], values)
  await R.init()
  const before = values.slice()
  gradeLower(terrain)
  for (const [i, h] of values.entries()) {
    const x = -3240 + i % 9 * 5, z = -815 + Math.floor(i / 9) * 5
    if (![-3225, -3220].includes(x) || z < -760 || z > -715) assert.equal(h, before[i])
  }
  const walker = new Walker(terrain)
  t.after(() => walker.world.free())
  walker.at = (x, z) => lowerHeight(x, z) ?? terrain.at(x, z)
  // The terrain mesh uses 5 m squares with this diagonal and a tile seam
  // crossing the lower flight at t=750.
  for (const [start, end] of [[-815, -750], [-750, -705]]) {
    const xyz = [], index = []
    for (let z = start; z <= end; z += 5) {
      for (let x = -3240; x <= -3200; x += 5) {
        const i = xyz.length / 3
        xyz.push(x, terrain.at(x, z), z)
        if (z < end && x < -3200) index.push(i, i + 9, i + 1, i + 1, i + 9, i + 10)
      }
    }
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(xyz, 3))
    geometry.setIndex(index)
    walker.ground(new Mesh(geometry))
  }
  const b = new Batch(terrain, {})
  const parts = lyonLower(b, walker)
  return { b, walker, terrain, lowerHeight, parts }
}

test('The two narrow flights have 62 risers each and a wider, open middle landing', async (t) => {
  const { b, lowerHeight } = await setup(t)
  const panels = b.surfaces.get('flat').xyz
  const risers = [0, 0]
  for (let i = 0; i < panels.length; i += 12) {
    const [x, y, z, s, , f, , h] = panels.slice(i, i + 12)
    if (Math.abs(s - x) < 2 || f !== z || h - y < 0.14 || h - y > 0.155) continue
    assert.ok((-z >= 718.65 && -z <= 736.1) || (-z >= 739.5 && -z <= 756.95))
    const [right, lip, depth, left, , , , top] = panels.slice(i + 12, i + 24)
    assert.deepEqual([right, left, depth, lip], [x, s, z, h])
    assert.ok(top - lip > 0.03 && top - y > 0.17 && top - y < 0.19)
    risers[-z < 738 ? 0 : 1]++
  }
  assert.deepEqual(risers, [62, 62])
  for (const [t, height] of [[718.65, 77.6], [724, 74], [737, 66.19], [739.5, 66], [748, 60.57], [756.95, 55]]) {
    assert.ok(Math.abs(lowerHeight(xAt(0, t), -t) - height) < 0.12)
  }
  assert.equal(lowerHeight(xAt(2.2, 737), -737), lowerHeight(xAt(0, 737), -737))
  assert.equal(lowerHeight(xAt(2.2, 745), -745), undefined)
})

test('Every tread and exposed riser clears the actual triangles on both sides of the seam', async (t) => {
  const { b, terrain } = await setup(t)
  const ground = (x, z) => {
    const a = Math.floor(x / 5) * 5, c = Math.floor(z / 5) * 5
    const u = (x - a) / 5, v = (z - c) / 5
    const h00 = terrain.at(a, c), h10 = terrain.at(a + 5, c)
    const h01 = terrain.at(a, c + 5), h11 = terrain.at(a + 5, c + 5)
    return u + v < 1
      ? h00 * (1 - u - v) + h10 * u + h01 * v
      : h11 * (u + v - 1) + h01 * (1 - u) + h10 * (1 - v)
  }
  const panels = b.surfaces.get('flat').xyz
  let checked = 0
  for (let i = 0; i < panels.length; i += 12) {
    const [x, y, z, s, , , , h, f] = panels.slice(i, i + 12)
    if (Math.abs(s - x) < 2 || Math.abs(s - x) > 2.2 || Math.abs(h - y) > 0.2) continue
    for (const depth of [z, (z + f) / 2, f]) {
      for (const u of [-0.48, 0.6, 1.68]) {
        const gap = Math.min(y, h) - ground(xAt(u, -depth), depth)
        assert.ok(gap > 0.015, 'terrain clips concrete at ' + [u, -depth, gap])
      }
    }
    checked++
  }
  assert.equal(checked, 124 * 4)
})

function walk(walker, u, a, v, c, speed = 1.76) {
  const dx = xAt(v, c) - xAt(u, a), dz = a - c
  const length = Math.hypot(dx, dz)
  const p = walker.position
  let max = 0
  walker.spawn(xAt(u, a), -a)
  for (let i = 0; i < length * 120 / speed; i++) {
    walker.tick(dx / length, dz / length, speed)
    const along = ((p.x - xAt(u, a)) * dx + (p.z + a) * dz) / length
    const side = ((p.x - xAt(u, a)) * dz - (p.z + a) * dx) / length
    max = Math.max(max, Math.abs(side))
    assert.ok(Math.abs(p.y - 0.88 - walker.at(p.x, p.z)) < 0.28, 'unexpected height at ' + [p.x, p.y, p.z])
    if (along >= length - 0.08) return max
  }
  assert.fail('stopped at ' + [p.x, p.z] + ' going to ' + [v, c])
}

test('Both lanes work uphill and downhill, including the tile boundary and Green approaches', async (t) => {
  const { walker } = await setup(t)
  for (const u of [0, 1.2]) {
    for (const speed of [1.76, 4.7]) {
      for (const [a, c] of [[713, 762], [762, 713]]) assert.ok(walk(walker, u, a, u, c, speed) < 0.3)
    }
  }
  assert.ok(walk(walker, -1.0, 737.8, 2.1, 737.8) < 0.1)
  for (const u of [-6, 8.4]) {
    assert.ok(walk(walker, u, 802, u, 762) < 0.7)
    assert.ok(walk(walker, u, 762, 0, 759) < 0.3)
  }
})

test('The divider ends at the landing, and unloading the tile releases both flights', async (t) => {
  const { walker, parts, lowerHeight } = await setup(t)
  const blocked = (station) => {
    const p = (u) => [xAt(u, station), lowerHeight(xAt(u, station), -station) + 0.88, -station]
    return walker.blocksView(p(0), p(1.2))
  }
  walker.world.step()
  assert.equal(blocked(724), true)
  assert.equal(blocked(737.8), false)
  assert.equal(blocked(752), true)
  for (const collider of parts) walker.world.removeCollider(collider, false)
  walker.world.step()
  assert.equal(blocked(724), false)
  assert.equal(blocked(752), false)
})
