import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createServer } from 'vite'

test('Mason entrances remain climbable across the Dawson Place tile seam', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { powellUpper, powellUpperWorld } = await server.ssrLoadModule('/src/powellUpper.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const high = JSON.parse(readFileSync('public/city/block-1-0.json')).buildings.find((l) => l.id === '0020854')
  const houses = JSON.parse(readFileSync('public/world/-1_-1.json')).b
  const low = houses.find((l) => l.id === '0097544')
  const ground = { at: (_x, z) => 77.92 + (z + 160) * 0.2 }
  const b = new Batch(ground, {})
  const walls = [],
    boxes = []
  const walker = {
    wall: (p, base, top) => walls.push({ p, base, top }),
    box: (...args) => {
      boxes.push(args)
      return args
    },
  }
  assert.equal(powellUpper(b, walker, low), false)
  assert.equal(powellUpperWorld(b, high, true), undefined)
  for (const lot of [high, low]) {
    for (const p of [lot.p.slice(1), [[0, 0], ...lot.p.slice(1)]]) {
      assert.equal(powellUpper(b, walker, { ...lot, p }), false)
      assert.equal(powellUpperWorld(b, { ...lot, p }, true), undefined)
    }
  }
  assert.equal(walls.length, 0)
  assert.equal(b.surfaces.size, 0)
  assert.ok(powellUpper(b, walker, high))
  assert.equal(measuredRoof(high, -135, -161), 90.28)
  const colliders = []
  const parts = powellUpperWorld(b, low, true, { walker, colliders })
  assert.equal(measuredRoof(low, -135, -169), 88.12)
  assert.deepEqual(colliders, boxes.slice(2))
  assert.equal(boxes.length, 4)
  for (const [ring, z, first] of [
    [walls, -160.9, 0],
    [parts, -168.36, 2],
  ]) {
    const onPath = (x) => ring.some(({ p, base, top }) => base < 80 && top > 77 && contains(p, x, z))
    assert.equal(onPath(-136.8), false, 'the stair is recessed')
    assert.equal(onPath(-133), true, 'a wall closes the door at the landing')
    const [x, y, center, width, h] = boxes[first]
    assert.ok(Math.abs(z - center) < 0.15)
    assert.ok(width > 1.6)
    assert.ok(x < -133 && x > -136)
    assert.ok(y + h / 2 > ground.at(x, z) + 1.2)
    const [, , , , , run, rot] = boxes[first + 1]
    assert.ok(run > 2.1)
    assert.ok(Math.abs(rot.x) > 0.1)
  }
  for (const s of b.surfaces.values()) assert.ok([...s.xyz, ...s.uv, ...s.rgb].every(Number.isFinite))
  for (const group of b.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
  assert.ok(b.instances.size + b.surfaces.size <= 7)
  const far = new Batch(ground, {})
  assert.deepEqual(powellUpperWorld(far, low, false), parts)
  assert.ok(!far.surfaces.has('glass'))
})

test('Clay entrance rises behind the arch while the corner garage stays closed', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { powellUpperWorld } = await server.ssrLoadModule('/src/powellUpper.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const lot = JSON.parse(readFileSync('public/world/-1_-1.json')).b.find((l) => l.id === '0036221')
  const b = new Batch({ at: (_x, z) => 70.51 + (z + 197.32) * 0.21 }, {})
  const colliders = []
  const access = { walker: { box: (...args) => args }, colliders }
  assert.equal(powellUpperWorld(b, { ...lot, p: lot.p.slice(1) }, true, access), undefined)
  assert.equal(powellUpperWorld(b, { ...lot, p: [[0, 0], ...lot.p.slice(1)] }, true, access), undefined)
  const parts = powellUpperWorld(b, lot, true, access)
  assert.equal(measuredRoof(lot, -134, -193), 84.49)
  assert.equal(colliders.length, 2)
  assert.ok(colliders[1][5] > 6)
  assert.ok(!contains(parts[0].p, -132.2, -194), 'clear stairwell')
  assert.ok(contains(parts[0].p, -132.2, -189), 'interior door')
  assert.ok(contains(parts[0].p, -136, -197), 'garage')
  assert.ok(!contains(parts[0].p, -138.66, -196), 'raised corner bay')
  assert.equal(measuredRoof(lot, -138.66, -196), 84.49)
  assert.ok(b.instances.size + b.surfaces.size <= 7)
  for (const s of b.surfaces.values()) assert.ok([...s.xyz, ...s.uv, ...s.rgb].every(Number.isFinite))
  for (const group of b.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
  assert.deepEqual(powellUpperWorld(new Batch(b.terrain, {}), lot, false), parts)
})
