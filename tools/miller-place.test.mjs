import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

test('The two garages at 10 Miller flank an open lobby under the garage screens', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { millerPlace } = await server.ssrLoadModule('/src/millerPlace.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const lot = JSON.parse(readFileSync('public/city/block-2-0.json')).buildings.find((item) => item.id === '0007082')
  const batch = new Batch({ at: (x) => 59.8 - (x - 43) * 0.19 }, {})
  const parts = []
  const physics = { wall: (p, base, top) => parts.push({ p, base, top }) }
  const blocked = (x, z, y) => parts.some((r) => r.base <= y && y < r.top && contains(r.p, x, z))
  assert.equal(millerPlace(batch, physics, { ...lot, id: '0018618' }), false)
  assert.equal(millerPlace(batch, physics, { ...lot, p: lot.p.slice(1) }), false)
  assert.equal(parts.length, 0)
  assert.equal(millerPlace(batch, physics, lot), true)
  assert.ok(blocked(43.55, -112.7, 60.6))
  assert.ok(blocked(34.75, -114.6, 62))
  assert.ok(!blocked(35.75, -118.78, 62))
  assert.ok(blocked(36.16, -118.78, 62))
  assert.ok(blocked(35.75, -118.78, 65))
  assert.equal(measuredRoof(lot, 41, -125), 134.02)
  assert.equal(measuredRoof(lot, 37, -135), 130.12)
  assert.equal(measuredRoof(lot, 44, -140), 69.81)
  for (const part of parts) assert.ok(part.base < part.top)
  for (const { xyz, uv } of batch.surfaces.values()) assert.ok(xyz.every(Number.isFinite) && uv.every(Number.isFinite))
})
