import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { gunzipSync } from 'node:zlib'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))

test('19th Avenue near Pacheco has two accessible stair landings and recessed entrances', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  const { nineteenthBuilding, nineteenthDrives } = await server.ssrLoadModule('/src/nineteenth.ts')
  const { measuredHeight, measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const tile = read('-27_14')
  const index = read('index')
  const raw = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(index.grid, Float32Array.from(new Int16Array(raw.buffer), x => x / 100))
  const samples = JSON.parse(gunzipSync(readFileSync('public/audit/lidar.json.gz')))
  const skyline = new Uint16Array(new Uint8Array(readFileSync('public/world/skyline.bin')).buffer)
  const offset = skyline.slice(2, 2 + index.tiles.indexOf('-27_14')).reduce((sum, n) => sum + n, 0)
  await R.init()
  const walker = new Walker(terrain)
  t.after(() => walker.world.free())
  const colliders = []
  const fronts = []
  for (const [id, a, c, high, far, grade, rear] of [
    ['0009454', 5, 6, 139.65, 135.36, 130.78, 133.7],
    ['0026448', 2, 3, 140.98, 137.85, 130.43, 134.86],
    ['0121440', 4, 6, 138.12, 137.32, 131.08, 137.18],
  ]) {
    const lot = tile.b.find(b => b.id === id)
    const [, median, , delta] = samples[id]
    assert.ok(Math.abs(high - median - delta) < 0.011)
    assert.ok(Math.abs(lot.base + measuredHeight(lot) - high) < 0.001)
    const k = 2 + skyline[1] + (offset + tile.b.indexOf(lot)) * 7
    assert.ok(Math.abs(skyline[k + 2] / 10 - 10 + skyline[k + 4] / 20 - far) < 0.08)
    const empty = new Batch(terrain, {})
    for (const p of [lot.p.slice(1), [...lot.p.slice(1), lot.p[0]]])
      assert.equal(nineteenthBuilding(empty, { ...lot, p }, true, []), undefined)
    const w = new Wall(empty, ...lot.p[a], ...lot.p[c])
    fronts.push(w)
    // The southern stair occupies the side setback outside its garage frontage.
    const setback = id === '0121440' ? 1.4 : 0
    walker.box(...w.pt((w.len - setback) / 2, grade - 0.5), w.len + setback, 1, 16, w.yaw)
    let plan
    for (const near of [false, true]) {
      const batch = new Batch(terrain, {})
      const parts = nineteenthBuilding(batch, lot, near, [], near ? { walker, colliders } : undefined)
      assert.equal(Math.max(...parts.map(p => p.top)), high)
      const [x, , z] = w.pt(2, 0, id === '0121440' ? -10 : -22)
      assert.equal(measuredRoof(lot, x, z), rear)
      if (!near) plan = parts
      else {
        assert.deepEqual(parts, plan)
        for (const p of parts) walker.wall(p.p, p.base, p.top)
      }
      for (const { matrices } of batch.instances.values()) assert.ok(matrices.every(Number.isFinite))
      for (const { xyz } of batch.surfaces.values()) assert.ok(xyz.every(Number.isFinite))
    }
  }
  assert.equal(colliders.length, 4)
  const drives = []
  nineteenthDrives(tile.b, (...args) => drives.push(args))
  assert.equal(drives.length, 2)
  for (const [i, u] of [1.75, 3.12].entries()) {
    const w = fronts[i + 1]
    const [x, , z] = w.pt(u, 0, i ? -1.58 : -1.17)
    const [, [s, t]] = drives.find(([[a, b]]) => Math.hypot(a - x, b - z) < 0.02)
    const [, width, [, [a, b], [c, d]]] = tile.r.find(([name, , p]) => name === '19Th' && p[1][0] === -6547.94)
    const distance = Math.abs((s - a) * (d - b) - (t - b) * (c - a)) / Math.hypot(c - a, d - b)
    assert.ok(Math.abs(distance - width / 2) < 0.02)
  }
  function walk(w, u, v, du, dv, steps) {
    const [x, , z] = w.pt(u, 0, v)
    walker.spawn(x, z)
    for (let i = 0; i < steps; i++) walker.tick(du * w.dx - dv * w.dz, du * w.dz + dv * w.dx, 3)
    const p = walker.position
    return [u + (p.x - x) * w.dx + (p.z - z) * w.dz, v + (p.z - z) * w.dx - (p.x - x) * w.dz, p.y]
  }
  const [, porch] = walk(fronts[0], 7.55, 2.3, 0, -1, 125)
  assert.ok(porch < -1.8 && porch > -2)
  const [, door] = walk(fronts[2], 3.12, 2.25, 0, -1, 125)
  assert.ok(door < -1.2 && door > -1.3)
  const [north, , y] = walk(fronts[1], 2.25, -0.55, 1, 0, 160)
  assert.ok(north > 6.1 && north < 7.55 && Math.abs(y - 134.18) < 0.04)
  const [, south, h] = walk(fronts[2], -0.71, 1, 0, -1, 215)
  assert.ok(south < -4 && south > -5 && Math.abs(h - 135.11) < 0.04)
})
