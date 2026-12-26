import { after, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer } from 'vite'

const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
after(() => server.close())
const { Batch, contains } = await server.ssrLoadModule('/src/geometry.ts')
const { townsendCorner } = await server.ssrLoadModule('/src/townsendCorner.ts')
const { townsendArches } = await server.ssrLoadModule('/src/townsendArches.ts')
const lot = JSON.parse(readFileSync('public/world/5_6.json')).b.find(b => b.id === '0002572')
const batch = () => new Batch({ at: () => 5.35 }, {})

test('101 Townsend keeps its surveyed footprint and gate at both distances', () => {
  assert.equal(townsendCorner(batch(), { ...lot, id: '0006227' }, true, []), undefined)
  assert.equal(townsendCorner(batch(), { ...lot, p: lot.p.slice(1) }, true, []), undefined)
  const counts = [true, false].map(near => {
    const b = batch()
    const [main, gate] = townsendCorner(b, lot, near, [])
    assert.deepEqual(main.p, lot.p)
    assert.equal(main.top, lot.top)
    assert.ok(gate.top - gate.base > 2)
    assert.ok(contains(gate.p, 1443.25, 1560))
    let triangles = 0
    for (const s of b.surfaces.values()) {
      assert.ok(s.xyz.every(Number.isFinite))
      triangles += s.index.length / 3
    }
    return triangles
  })
  assert.ok(counts[0] < 4500 && counts[1] < 500 && counts[1] < counts[0] / 3, String(counts))
})

test('Gray Townsend hall keeps its surveyed raised roof and alley gate at both distances', () => {
  const hall = JSON.parse(readFileSync('public/world/5_6.json')).b.find(b => b.id === '0002333')
  assert.equal(townsendArches(batch(), lot, true), undefined)
  assert.equal(townsendArches(batch(), { ...hall, p: hall.p.slice(1) }, true), undefined)
  const counts = [true, false].map(near => {
    const b = batch()
    const [main, roof, raised, gate] = townsendArches(b, hall, near)
    assert.deepEqual(main.p, hall.p)
    assert.ok(roof.p.every(([x,z]) => contains(main.p, x, z)))
    assert.ok(raised.p.every(([x,z]) => contains(roof.p, x, z)))
    assert.ok(roof.top > 18 && roof.top < 18.5 && raised.top > 20 && raised.top < 21)
    assert.ok(gate.p.every(([x,z]) => !contains(main.p, x, z)))
    let triangles = 0
    for (const surface of b.surfaces.values()) {
      assert.ok(surface.xyz.every(Number.isFinite))
      triangles += surface.index.length / 3
    }
    return triangles
  })
  assert.ok(counts[0] < 5000 && counts[1] < 1000 && counts[1] < counts[0] / 3, String(counts))
})
