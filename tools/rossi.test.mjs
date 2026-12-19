import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))

test('Rossi seating has five walkable tiers, a low back and a clear path behind it', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation } = await server.ssrLoadModule('/src/geometry.ts')
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  const { measuredPlan, measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const { rossiBleachers } = await server.ssrLoadModule('/src/rossi.ts')
  const lots = read('-18_3').b
  const source = lots.find((lot) => lot.id === '0154382')
  assert.equal(lots.filter(measuredPlan).length, 1)
  assert.equal(measuredPlan({ ...source, p: source.p.slice(1) }), undefined)
  assert.equal(measuredPlan({ ...source, p: [[0, 0], ...source.p.slice(1)] }), undefined)
  const lot = measuredPlan(source)
  assert.equal(source.top, 77.05)
  assert.equal(lot.top, 69.42)
  const index = read('index')
  const skyline = new Uint16Array(new Uint8Array(readFileSync('public/world/skyline.bin')).buffer)
  const offset = skyline.slice(2, 2 + index.tiles.indexOf('-18_3')).reduce((sum, n) => sum + n, 0)
  const start = 2 + skyline[1] + 7 * (offset + lots.indexOf(source))
  const top = skyline[start + 2] / 10 - 10 + skyline[start + 4] / 20
  assert.ok(Math.abs(top - lot.top) < 0.08)
  assert.deepEqual([skyline[start + 3], skyline[start + 5]].sort((a, b) => a - b), [33, 208])

  const buf = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(index.grid, Float32Array.from(new Int16Array(buf.buffer), (x) => x / 100))
  await R.init()
  const walker = new Walker(terrain)
  t.after(() => walker.world.free())
  const colliders = []
  for (const near of [false, true]) {
    const batch = new Batch(terrain, {})
    assert.equal(rossiBleachers(batch, source, near), undefined)
    const walls = rossiBleachers(batch, lot, near, near ? { walker, colliders } : undefined)
    assert.equal(walls.length, near ? 0 : 6)
    assert.ok(batch.instances.size)
    for (const group of batch.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
    for (const [i, h] of [68.28, 68.48, 68.69, 68.92, 69.14].entries())
      assert.ok(Math.abs(measuredRoof(lot, -4482.15 - 0.63 * i, 787) - h) < 0.01)
    assert.equal(measuredRoof(lot, -4486, 787), lot.base)
  }
  assert.equal(colliders.length, 6)
  walker.box(-4483, 67.62, 787, 24, 1, 32)
  walker.spawn(-4479, 787)
  for (let i = 0; i < 160 && walker.position.x > -4484.64; i++) walker.tick(-1, 0, 4)
  assert.ok(walker.position.x < -4484.6 && walker.position.y > 69.95)
  for (let i = 0; i < 125; i++) walker.tick(1, 0, 4)
  assert.ok(walker.position.x > -4481 && walker.position.y < 69.1)
  walker.spawn(-4486, 774)
  for (let i = 0; i < 320; i++) walker.tick(0, 1, 5)
  assert.ok(walker.position.z > 798)
})
