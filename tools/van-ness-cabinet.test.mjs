import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

test('The Vallejo cabinets replace only the stale sidewalk footprint and keep the west walk open', async t => {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => vite.close())
  const { vanNessCabinet, vanNessCabinetPlan } = await vite.ssrLoadModule('/src/vanNessCabinet.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  const { Batch, contains } = await vite.ssrLoadModule('/src/geometry.ts')
  const tile = JSON.parse(readFileSync('public/world/-5_-3.json'))
  const raw = tile.b.find(s => s.id === '0175871')
  const plan = vanNessCabinetPlan(raw)
  const terrain = { at: () => 41 }
  assert.equal(raw.top, 49.63)
  assert.equal(plan.top, 43.42)
  assert.equal(vanNessCabinetPlan(plan), plan)
  assert.equal(contains(plan.p, -1190.90, -688), false)
  assert.equal(contains(plan.p, -1190.30, -687.6), true)
  assert.equal(contains(plan.p, -1190.30, -688.7), false)
  for (const other of [tile.b.find(s => s.id === '0015065'), { ...raw, p: raw.p.slice(1) }, { ...plan, id: 'other' }]) {
    assert.equal(vanNessCabinetPlan(other), other)
    assert.equal(vanNessCabinet(new Batch(terrain, {}), other, true), undefined)
  }
  const far = vanNessCabinet(new Batch(terrain, {}), plan, false)
  assert.deepEqual(far.map(p => p.top), [43.42, 42.67])
  assert.equal(measuredRoof(plan, -1189.8, -688.7), 42.67)
  assert.equal(measuredRoof(plan, -1189.8, -687.65), 43.42)
  const b = new Batch(terrain, {})
  const near = vanNessCabinet(b, plan, true)
  assert.deepEqual(near.slice(0, 2), far)
  assert.equal(near.length, 4)
  assert.equal(b.instances.get('post:matte').matrices.length, 4 * 16)
  for (const { matrices } of b.instances.values()) assert.ok(matrices.every(Number.isFinite))

  await R.init()
  const walker = new Walker(terrain)
  t.after(() => walker.world.free())
  walker.box(-1191, 40.94, -689, 10, 0.4, 24)
  for (const part of near) walker.wall(part.p, part.base, part.top)
  for (const sign of [-1, 1]) {
    walker.spawn(-1190.9, -689 - 8 * sign)
    for (let i = 0; i < 340; i++) walker.tick(0, sign, 3)
    assert.ok((walker.position.z + 689) * sign > 7.5)
  }
  for (const [z, wall] of [[-687.6, -1190.4], [-688.65, -1190.15]]) {
    walker.spawn(-1192.35, z)
    for (let i = 0; i < 70; i++) walker.tick(1, 0, 3)
    assert.ok(Math.abs(walker.position.x - (wall - 0.332)) < 0.04)
  }
})
