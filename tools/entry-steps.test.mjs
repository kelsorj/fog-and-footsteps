import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const records = (file) =>
  new Uint32Array(new Uint8Array(readFileSync('public/world/' + file + '.bin')).buffer)

test('Raised garage floors and staircases remain attached to their driveway walls', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { raisedEntry, exteriorSteps, foundationTrim } = await server.ssrLoadModule('/src/entrySteps.ts')
  const { lookup } = await server.ssrLoadModule('/src/roofTones.ts')
  const { garagePlan, fitGarage } = await server.ssrLoadModule('/src/residentialGarage.ts')
  const plans = records('raised-entries'),
    drives = records('driveways')
  const stats = JSON.parse(readFileSync('docs/raised-entries.json'))
  assert.equal(plans.length, stats.raised * 2)
  let stairs = 0
  for (let i = 0; i < plans.length; i += 2) {
    const id = String(plans[i]).padStart(7, '0'),
      code = plans[i + 1],
      driveway = lookup(drives, id)
    assert.ok(i === 0 || plans[i - 2] < plans[i])
    assert.ok(driveway && (code & 63) === (driveway & 63), id)
    assert.ok(((code >>> 6) & 3) > 0)
    if (code <= 255) continue
    stairs++
    assert.notEqual(id, '0144381')
    assert.equal(code >>> 29, 0)
    const entry = ((code >>> 8) & 255) / 20,
      rise = ((code >>> 16) & 63) / 20,
      run = ((code >>> 22) & 127) / 20
    const center = ((driveway >>> 8) & 255) / 20
    const size = (driveway >>> 16) & 31
    const width = size === 25 ? 4.75 : (size + 100) / 40
    assert.ok((driveway >>> 30) & (entry < center ? 1 : 2), id)
    assert.ok(Math.abs(entry - center) > width / 2 + 1 && entry >= 0.87, id)
    assert.ok(rise >= 1.1 && rise <= 3.15 && run >= 2.25 && run <= 5.25, id)
  }
  assert.equal(stairs, stats.stairs)
  assert.ok(stairs > 0 && stairs <= stats.profiles && stats.profiles <= stats.sampled)

  const wall = (at = () => 7) => new Wall(new Batch({ at }, {}), 0, 0, 8, 0)
  const plan = garagePlan((1 << 30) | (4 << 24) | (20 << 16) | (104 << 8) | 1, 4, 0, 8)
  const garage = fitGarage(wall(), plan, 10, 2)
  const code = 1 | (1 << 6) | (40 << 8) | (42 << 16) | (80 << 22)
  const w = wall()
  const layout = raisedEntry(w, code, 0, garage, 7, 13, 2)
  assert.equal(layout.flight.entry, 2)
  assert.equal(layout.flight.step, 9.1)
  assert.ok(layout.band > garage.head + 0.25)
  assert.equal(raisedEntry(w, code, 1, garage, 7, 13, 2), undefined)
  assert.equal(raisedEntry(w, code, 0, garage, 7, 13, 3), undefined)
  assert.equal(raisedEntry(w, code, 0, garage, 7, 11, 2), undefined)
  for (const [testWall, bits] of [
    [wall(), code & 255],
    [wall(), code + (60 << 8)],
    [wall((x, z) => 7 + z * 0.4), code],
    [wall((x) => x + 7), code],
  ]) {
    assert.equal(raisedEntry(testWall, bits, 0, garage, 7, 13, 2).flight, undefined)
  }
  foundationTrim(w, layout, 0xeeeedd)
  const colliders = []
  exteriorSteps(w, layout.flight, 0xffffff, { box: (...args) => args }, colliders)
  assert.equal(colliders.length, 4)
  for (const [x, y, z, width, height, depth] of colliders) {
    assert.ok([x, y, z, width, height, depth].every(Number.isFinite))
    assert.ok(width > 0 && height > 0 && depth > 0)
  }
  for (const group of w.b.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
})
