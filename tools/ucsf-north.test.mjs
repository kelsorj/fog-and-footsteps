import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer } from 'vite'

let server, model, geometry, levels
before(async () => {
  server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  model = await server.ssrLoadModule('/src/ucsfNorth.ts')
  geometry = await server.ssrLoadModule('/src/geometry.ts')
  levels = await server.ssrLoadModule('/src/surveyLevels.ts')
})
after(() => server?.close())
const readLot = (tile, id) =>
  JSON.parse(readFileSync(new URL('../public/world/' + tile + '.json', import.meta.url))).b.find((t) => t.id === id)
const sandler = readLot('4_10', '0000286')
const rock = readLot('4_11', '0000540')
const at = (u, v) => [
  1043.58 + u * Math.cos(0.08184) - v * Math.sin(0.08184),
  2702.93 + u * Math.sin(0.08184) + v * Math.cos(0.08184),
]
const blocked = (parts, u, v, y = 5.3) =>
  parts.some((p) => p.base < y && p.top > y && geometry.contains(p.p, ...at(u, v)))
function build(lot, near = true) {
  const batch = new geometry.Batch({ at: () => 4.2 }, {})
  const parts = model.ucsfNorth(batch, lot, near)
  return { batch, parts }
}

test('Only the original Mission Bay footprints receive custom geometry', () => {
  for (const lot of [sandler, rock]) {
    assert.equal(build({ ...lot, id: 'unknown' }).parts, undefined)
    assert.equal(build({ ...lot, p: lot.p.slice(0, -1) }).parts, undefined)
    assert.equal(build({ ...lot, p: [[0, 0], ...lot.p.slice(1)] }).parts, undefined)
  }
})

test('Roof profiles distinguish the lab decks and individual mechanical housings', () => {
  build(sandler)
  build(rock)
  for (const [lot, u, v, y] of [
    [sandler, 13, 23, 40.8],
    [sandler, 41, 15, 40.82],
    [sandler, 35, 54, 29.91],
    [sandler, 18, 34, 37.92],
    [rock, 115, 42, 38.99],
    [rock, 110, 55, 34.56],
    [rock, 97, 72, 34.56],
  ])
    assert.equal(levels.measuredRoof(lot, ...at(u, v)), y)
})

test('The two arcades and the landscaped court stay passable at grade', () => {
  const a = build(sandler).parts,
    b = build(rock).parts
  for (const [parts, u, v] of [
    [a, 42, 60],
    [b, 123, 65],
    [b, 119, 28],
  ]) {
    assert.ok(!blocked(parts, u, v))
    assert.ok(blocked(parts, u, v, 12))
  }
  assert.ok(blocked(b, 116, 28))
  assert.ok(blocked(a, 41, 63.7))
  assert.ok(blocked(b, 125.2, 66))
  for (let v = -3; v < 89; v += 0.5) {
    assert.ok(!blocked(a, 79, v, 4.4))
    assert.ok(!blocked(b, 79, v, 4.4))
  }
  for (let v = 56; v < 89; v += 0.5) assert.ok(!blocked(a, 50, v, 4.4))
})

test('Detail switches preserve colliders and fit the existing rendering batches', () => {
  for (const lot of [sandler, rock]) {
    const original = structuredClone(lot)
    const near = build(lot),
      far = build(lot, false)
    assert.deepEqual(near.parts, far.parts)
    assert.deepEqual(lot, original)
    const size = ({ batch }) => {
      let n = 0
      for (const [key, s] of batch.surfaces) {
        assert.equal(key, 'flat')
        assert.ok(s.xyz.every(Number.isFinite))
        assert.ok(s.index.every((i) => i >= 0 && i < s.xyz.length / 3))
        n += s.index.length / 3
      }
      for (const [key, group] of batch.instances) {
        assert.match(key, /^(post|box|crown):matte$/)
        assert.ok(group.matrices.every(Number.isFinite))
        n += (group.matrices.length / 16) * (key === 'box:matte' ? 12 : key === 'post:matte' ? 40 : 20)
      }
      return n
    }
    const count = size(near)
    assert.ok(count < 12000, lot.id + ' uses ' + count + ' triangles')
    assert.ok(size(far) < count)
  }
})
