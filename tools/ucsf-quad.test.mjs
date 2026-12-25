import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, before, after } from 'node:test'
import { createServer } from 'vite'
import { StreetDetail } from '../src/streetDetail.ts'

const data = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
let server, geom, quad, weill, terrain
before(async () => {
  server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  geom = await server.ssrLoadModule('/src/geometry.ts')
  quad = await server.ssrLoadModule('/src/koretQuad.ts')
  weill = await server.ssrLoadModule('/src/ucsfWeill.ts')
  terrain = new geom.Elevation([1000, 2750, 55, 55, 5], new Float32Array(55 * 55).fill(4.5))
  quad.quadGrade(terrain)
})
after(() => server.close())

test('Koret Quad removes exactly the pedestrian links and retains adjacent drives and Fourth', () => {
  const s = new StreetDetail(data('street-detail'), {})
  const removed = new Set()
  for (const key of ['3_11', '4_11', '4_10', '5_11']) {
    const original = data(key).r
    const copy = structuredClone(original)
    const routes = s.routes(key, original)
    const roads = s.tile(key, original).roads
    assert.deepEqual(original, copy)
    for (const [name, , p] of copy) {
      if (!['Gene Friend', 'Fifth', 'The Feeney', '04Th'].includes(name)) continue
      const walk =
        (name === 'Gene Friend' && p.join() === '1306.48,2817.98,1175.62,2807.24') ||
        p.length === 2 && p.every(([x, z]) => x >= 1020 && x < 1176 && z >= 2795 && z < 2912) && name !== '04Th'
      if (walk) removed.add(p.join())
      for (const network of [routes, roads]) {
        assert.equal(
          network.some(([n, , path]) => n === name && path.join() === p.join()),
          !walk,
          key + ' ' + name + ' ' + p,
        )
      }
    }
  }
  assert.equal(removed.size, 4)
})

test('preserve the west basin, east rise and grade outside the survey', () => {
  const y = (u, v) => terrain.at(...quad.campusPoint(u, v))
  assert.ok(y(116, 57) > 7.2)
  assert.ok(y(34, 56) < 4.6)
  assert.equal(y(160, 44), 4.5)
  assert.equal(quad.onQuad(...quad.campusPoint(149, 60)), false)
  assert.equal(quad.onQuad(...quad.campusPoint(65, 53)), true)
})

test('the center walk and perimeter stay open in both detail levels', () => {
  const parts = quad.koretQuad(new geom.Batch(terrain, {}), true)
  assert.deepEqual(quad.koretQuad(new geom.Batch(terrain, {}), false), parts)
  assert.ok(parts.length >= 70)
  const clear = (u, v) => {
    const [x, z] = quad.campusPoint(u, v)
    assert.ok(!parts.some((t) => geom.contains(t.p, x, z)), [u, v].join())
  }
  for (let i = 1; i < 133; i += 0.25)
    for (const j of [-0.7, 0, 0.7]) {
      clear(i, 0.2 + j)
      clear(i, 104.8 + j)
      if (i < 103) for (const u of [0, 70.45, 133]) clear(u + j, i)
    }
})

test('Weill keeps the Fourth Street recess and two rooftop stacks in a single batch', () => {
  const b = new geom.Batch(terrain, {})
  const { p } = data('waterfront').lots.find((t) => t.id === 'osm-976652370')
  const source = structuredClone(p)
  const previous = globalThis.document
  try {
    globalThis.document = { createElement: () => ({ getContext: () => ({ fillText() {}, fillRect() {} }) }) }
    weill.weillBuilding(b, p, 4.5, 34.12)
  } finally {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  }
  assert.deepEqual(p, source)
  assert.equal(geom.contains(p, 1182, 2863), false)
  assert.equal(geom.contains(p, 1191, 2863), true)
  assert.equal(b.surfaces.get('ucsf-weill').index.length, 6)
  const high = []
  let count = 0
  for (const { xyz, index } of b.surfaces.values()) {
    count += index.length / 3
    assert.ok(xyz.every(Number.isFinite))
    for (let i = 0; i < xyz.length; i += 3) if (xyz[i + 1] > 43) high.push(xyz[i + 2])
  }
  for (const { matrices } of b.instances.values())
    for (let i = 0; i < matrices.length; i += 16) {
      count += 12
      if (matrices[i + 13] > 43) high.push(matrices[i + 14])
    }
  assert.ok(Math.max(...high) - Math.min(...high) > 22)
  assert.ok(count < 6500, count + ' triangles')
})

test('Weill gallery stays open under the wings, with columns, recessed lobby and two diagonal setbacks', () => {
  const { p } = data('waterfront').lots.find((t) => t.id === weill.weillId)
  const solids = weill.weillSolids(p, 0, 34.12)
  const occupied = (u, v, y) =>
    solids.some((s) => y > s.base && y < s.top && geom.contains(s.p, ...quad.campusPoint(u, v)))
  for (let v = 18; v < 93; v += 0.25) {
    assert.ok(!occupied(157.3, v, 6))
    assert.ok(!occupied(161.8, v, 6))
  }
  assert.ok(occupied(160.1, 36.1, 6))
  assert.ok(!occupied(164, 55.5, 6))
  assert.ok(occupied(165, 55.5, 6))
  for (const v of [43, 68]) {
    assert.ok(occupied(158, v, 19))
    assert.ok(!occupied(158, v, 31))
    assert.ok(occupied(175, v, 31))
  }
  for (const v of [20, 89]) assert.ok(occupied(160, v, 31))
})
