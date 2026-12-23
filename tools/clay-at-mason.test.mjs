import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createServer } from 'vite'

test('Clay bays leave the uphill gates clear and the six treads lead under the upper rooms', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { clayAtMason } = await server.ssrLoadModule('/src/clayAtMason.ts')
  const { Batch, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const { b: lots } = JSON.parse(readFileSync('public/world/-1_-1.json'))
  for (const [id, x, top] of [
    ['0030455', -179, 88.17],
    ['0036784', -189, 83.68],
    ['0098422', -199, 86],
  ]) {
    const lot = lots.find((b) => b.id === id)
    for (const near of [false, true]) {
      const b = new Batch({ at: (x, z) => 74 - 0.114 * (x + 186) }, {})
      assert.equal(clayAtMason(b, { ...lot, p: lot.p.slice(1) }, near), undefined)
      const parts = clayAtMason(b, lot, near)
      assert.equal(measuredRoof(lot, x, -193), top)
      if (id === '0036784') assert.equal(measuredRoof(lot, x, -182), 86.22)
      if (near && id === '0098422') {
        const steps = parts.filter((p) => p.top - p.base < 1.6)
        assert.equal(steps.length, 6)
        for (let i = 1; i < steps.length; i++) assert.ok(Math.abs(steps[i].top - steps[i - 1].top - 0.153) < 1e-6)
        assert.ok(!contains(parts[0].p, -199, -196))
      }
      for (const wall of parts) if (wall.base < lot.base + 1) assert.ok(wall.p.every(([, z]) => z > -197.1))
      for (const s of b.surfaces.values()) assert.ok(s.xyz.every(Number.isFinite))
      for (const s of b.instances.values()) assert.ok(s.matrices.every(Number.isFinite))
    }
  }
})

test('Sproule infill is unique and independent of its neighbors, with open walks on both streets', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { addSprouleCorner, clayAtMason, clayPhoto } = await server.ssrLoadModule('/src/clayAtMason.ts')
  const { Batch, Wall, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { b: lots } = JSON.parse(readFileSync('public/world/-1_-1.json'))
  const n = lots.length
  addSprouleCorner(lots)
  addSprouleCorner(lots)
  assert.equal(lots.length, n + 1)
  const corner = lots.at(-1)
  assert.equal(corner.id, 'sproule-clay')
  const next = lots.find((b) => b.id === '0089342')
  const future = [next, { ...corner, id: 'future-source' }]
  addSprouleCorner(future)
  assert.equal(future.length, 2)
  const shop = lots.find((b) => b.id === '0014273')
  for (const near of [true, false]) {
    const b = new Batch({ at: (x) => 78 - 0.11 * (x + 215) }, {})
    const walls = clayAtMason(b, corner, near)
    assert.ok(contains(walls[0].p, -219, -190))
    assert.equal(Math.max(...walls.map((p) => p.top)), 93.77)
    for (const part of walls) assert.ok(part.p.every(([x, z]) => x > -227 && z > -198))
    const parts = clayAtMason(b, shop, near)
    const ground = parts[0].p
    assert.ok(!contains(ground, -169.93, -196.56))
    assert.ok(!contains(ground, -158.93, -187.7))
    assert.equal(parts.filter((p) => p.top < 75).length, near ? 3 : 0)
    assert.equal(clayAtMason(b, { ...shop, p: shop.p.slice(1) }, near), undefined)
    const front = new Wall(b, ...next.p[2], ...next.p[3])
    assert.equal(clayPhoto(front, next.id, 2, 'replaced'), 0xffffff)
    assert.ok(Array.isArray(clayPhoto(front, next.id, 2, '397069501818179')))
    for (const s of b.surfaces.values()) assert.ok(s.xyz.every(Number.isFinite))
    for (const s of b.instances.values()) assert.ok(s.matrices.every(Number.isFinite))
    if (!near) assert.equal(b.surfaces.has('glass'), false)
  }
})
