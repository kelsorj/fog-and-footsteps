import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

// Distances run north from Broadway. Use signed offsets from the divider
// so the same probes cover both branches, including each inward turn.
const xAt = (offset, t) => -3227.1 + (t - 616) * 0.0373 + 0.52 + offset
const close = (actual, target, tolerance = 0.003) =>
  assert.ok(Math.abs(actual - target) < tolerance, 'expected ' + target + ', got ' + actual)

async function fixture(t) {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation } = await server.ssrLoadModule('/src/geometry.ts')
  const { Walker } = await server.ssrLoadModule('/src/physics.ts')
  const { gradeLyon, lyonHeight, lyonSteps } = await server.ssrLoadModule('/src/lyonSteps.ts')
  const [ox, oz, stride] = JSON.parse(readFileSync('public/world/index.json')).grid
  const grid = new Int16Array(new Uint8Array(readFileSync('public/world/relief.bin')).buffer)
  const values = new Float32Array(9 * 21)
  for (let i = 0; i < values.length; i++) {
    const x = (-3245 - ox) / 5 + i % 9, z = (-705 - oz) / 5 + Math.floor(i / 9)
    values[i] = grid[z * stride + x] / 100
  }
  const terrain = new Elevation([-3245, -705, 9, 21, 5], values)
  gradeLyon(terrain)
  await R.init()
  const walker = new Walker(terrain), b = new Batch(terrain, {})
  t.after(() => walker.world.free())
  const boxes = [], posts = []
  b.box = (_, x, y, z, width, height, depth) =>
    boxes.push({ u: x - xAt(0, -z), t: -z, y: y + height / 2, width, depth })
  b.post = (_, x, y, z, height) => posts.push({ u: x - xAt(0, -z), t: -z, y, top: y + height })
  const parts = lyonSteps(b, walker)
  walker.world.step()
  function ray(u, t, y, dx, dy, dz, distance) {
    const origin = { x: xAt(u, t), y, z: -t }
    return walker.world.castRay(new R.Ray(origin, { x: dx, y: dy, z: dz }), distance, true)
  }
  function surface(u, t) {
    const hit = ray(u, t, 108, 0, -1, 0, 40)
    assert.ok(hit, 'missing walking surface at ' + [u, t])
    return 108 - hit.timeOfImpact
  }
  const height = (u, t) => lyonHeight(xAt(u, t), -t)
  return { boxes, posts, height, surface, ray, terrain, walker, parts }
}

test('Broadway has eight 15-step runs with attached posts and a wider halfway landing', async (t) => {
  const { boxes, posts, surface, height, terrain } = await fixture(t)
  const runs = [
    [615.95, 621.8], [622.5, 628.32], [630.2, 636], [636.8, 642.45],
    [647.55, 653.25], [654.18, 659.93], [661.95, 667.65], [668.42, 674],
  ]
  const treads = boxes.filter((p) => p.t > 615.95 && p.t < 674 && p.width > 2.8 && p.depth > 0.3 && p.depth < 0.45)
  assert.equal(treads.length, 120)
  for (const [a, c] of runs) {
    const steps = treads.filter(({ t }) => t > a && t < c)
    assert.equal(steps.length, 15)
    for (const [i, step] of steps.entries()) {
      close(step.t, a + (i + 0.5) * (c - a) / 15)
      for (const u of [-0.65, 0.65]) {
        close(height(u, step.t), step.y)
        close(surface(u, step.t), step.y)
        assert.ok(terrain.at(xAt(u, step.t), -step.t) < step.y)
      }
    }
    const supports = posts.filter((p) => p.t >= a && p.t <= c && Math.abs(p.u) < 0.05)
    assert.equal(supports.length, 5)
    for (const p of supports) {
      const deck = height(0, p.t)
      assert.ok(p.y <= deck)
      close(p.top, deck + 0.94)
    }
  }
  for (const side of [-1, 1]) {
    close(surface(side * 2.7, 645), 93.95, 0.02)
    assert.equal(height(side * 2.7, 620), undefined)
    assert.equal(height(side * 2.7, 641), undefined)
    assert.equal(height(side * 2.7, 649), undefined)
  }
  assert.equal(height(0, 612), undefined)
  assert.equal(height(0, 700), undefined)
})

test('Both switchbacks descend along the garden ends and return inward to the plaque landing', async (t) => {
  const { boxes, height, surface } = await fixture(t)
  for (const side of [-1, 1]) {
    const outer = side * 7.95
    const first = boxes.filter((p) => Math.abs(p.u - outer) < 0.05 && p.t > 675.85 && p.t < 679.5 && p.depth > 0.3)
    const turn = boxes.filter((p) => p.u * side > 1.48 && p.u * side < 6.86 && p.t === 692.5 && p.depth > 2.5)
    assert.equal(first.length, 11)
    assert.equal(turn.length, 17)
    for (const step of [...first, ...turn]) {
      close(surface(step.u, step.t), step.y)
      close(height(step.u, step.t), step.y)
    }
    for (const [u, t, y] of [
      [outer, 675, 85.11], [outer, 677.675, 84.235], [outer, 680, 83.36],
      [outer, 684.8, 83.36], [outer, 692.5, 83.36], [side * 4.17, 692.5, 81.875],
      [side * 0.65, 692.5, 80.39], [side * 0.65, 695.65, 79.295], [side * 0.65, 698.5, 78.2],
    ]) {
      close(surface(u, t), y)
      close(height(u, t), y)
    }
    assert.equal(height(outer, 696), undefined)
  }
})

test('Fourteen equal risers connect the plaque landing to Vallejo on both sides of the rail', async (t) => {
  const { boxes, surface, height, terrain } = await fixture(t)
  const flight = boxes.filter((p) => Math.abs(p.u) < 0.01 && p.width > 2.9 && p.t >= 692 && p.t < 699)
  const levels = flight.filter((p) => p.depth > 0.3).sort((a, b) => a.t - b.t)
  const edges = flight.filter((p) => p.depth < 0.05).sort((a, b) => a.t - b.t)
  // Include both landings so a half-height end riser cannot pass.
  assert.equal(levels.length, 15)
  assert.equal(edges.length, 14)
  close(levels[0].y, 80.39)
  close(levels.at(-1).y, 78.2)
  for (const [i, edge] of edges.entries()) {
    const t = 693.5 + i * 4.3 / 13
    close(levels[i].y - levels[i + 1].y, 2.19 / 14)
    close(edge.t, t - 0.009)
    close(edge.y, levels[i].y + 0.003)
    for (const u of [-0.65, 0.65]) {
      if (i < 13) {
        const step = levels[i + 1]
        close(step.t, t + 4.3 / 26)
        for (const sample of [t + 0.01, step.t, t + 4.3 / 13 - 0.01]) {
          assert.ok(ground(terrain, xAt(u, sample), -sample) < step.y)
        }
      }
      close(surface(u, t), 80.39 - i * 2.19 / 13)
      close(height(u, t), surface(u, t))
    }
  }
})

test('The overlook, planting and retaining wall prevent shortcuts while both side passages remain open', async (t) => {
  const { ray, parts, walker } = await fixture(t)
  const north = (u, t, y, length) => ray(u, t, y, 0, 0, -1, length)
  assert.ok(north(0, 676, 85.9, 2.5), 'overlook balustrade')
  assert.ok(north(0, 680, 83.9, 3), 'central bed')
  assert.ok(north(0, 689.5, 84.15, 2), 'guard above the retaining wall')
  assert.ok(ray(0, 692.5, 81.28, 0, 0, 1, 1.6), 'retaining face from the lower landing')
  for (const side of [-1, 1]) {
    assert.ok(north(side * 4.5, 676, 85.92, 1), 'upper planted edge')
    assert.ok(north(side * 4.5, 692.5, 82.86, 1.5), 'outer edge of transverse flight')
    assert.equal(north(side * 7.95, 680, 84.15, 12.5), null)
    assert.equal(north(side * 0.65, 692.5, 81.28, 2), null)
  }
  for (const part of parts) walker.world.removeCollider(part, false)
  walker.world.step()
  assert.equal(north(0, 689.5, 84.15, 2), null)
  assert.equal(ray(0, 692.5, 108, 0, -1, 0, 40), null)
})

// The 5 m world mesh is split from the northeast to southwest corner.
// Sample that actual plane, not just the bilinear height at a grid vertex.
function ground(terrain, x, z) {
  const a = Math.floor(x / 5) * 5, c = Math.floor(z / 5) * 5
  const u = (x - a) / 5, v = (z - c) / 5
  const h00 = terrain.at(a, c), h10 = terrain.at(a + 5, c)
  const h01 = terrain.at(a, c + 5), h11 = terrain.at(a + 5, c + 5)
  return u + v < 1
    ? h00 * (1 - u - v) + h10 * u + h01 * v
    : h11 * (u + v - 1) + h01 * (1 - u) + h10 * (1 - v)
}

test('Terrain stays below both switchbacks, the plaque landing and the Vallejo exit', async (t) => {
  const { terrain, surface, height } = await fixture(t)
  function clear(u, t) {
    const deck = surface(u, t)
    close(deck, height(u, t))
    const y = ground(terrain, xAt(u, t), -t)
    assert.ok(y < deck, 'terrain ' + y + ' covers deck ' + deck + ' at ' + [u, t])
  }
  for (const side of [-1, 1]) {
    for (const offset of [7, 7.95, 8.9]) {
      for (let i = 0; i <= 66; i++) clear(side * offset, 674.5 + i * 0.25)
    }
    for (const t of [691.6, 692.5, 693.3]) {
      for (let i = 0; i <= 32; i++) clear(side * (0.65 + i * 0.25), t)
    }
    for (const offset of [0.65, 1.1]) {
      clear(side * offset, 678.35)
      clear(side * offset, 691.35)
      for (let i = 0; i <= 49; i++) clear(side * offset, 693.9 + i * 0.1)
    }
  }
})
