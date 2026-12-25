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
const { ucsfDiller } = await server.ssrLoadModule('/src/ucsfDiller.ts')
const { owensCorner } = await server.ssrLoadModule('/src/owensCorner.ts')
const lot = (key, id) => JSON.parse(readFileSync('public/world/' + key + '.json')).b.find(b => b.id === id)
const diller = lot('5_10', '0000622')
const owens = lot('3_11', '0000575')
const batch = () => new Batch({ at: () => 3.6 }, {})
const roof = (parts, x, z, s, u, v) => {
  const c = Math.sqrt(1 - s*s)
  return Math.max(...parts.filter(p => contains(p.p, x+c*u-s*v, z+s*u+c*v)).map(p => p.top))
}

test('The laboratory core and the lower wing face different roof levels at Third', () => {
  const parts = ucsfDiller(batch(), diller, true, [])
  const at = (u, v) => roof(parts, 1285.26, 2616.84, 0.0819, u, v)
  assert.equal(at(19, 35), 33.86)
  assert.equal(at(35, 6), 18.68)
  assert.equal(at(35, 14), 23.61)
})

test('Owens keeps a low loading dock and only requests the matching wall panels close up', () => {
  const requested = new Set()
  const parts = owensCorner(batch(), owens, true, (key, source) => {
    requested.add(source)
    return false
  })
  const at = (u, v) => roof(parts, 872.28, 2981.7, Math.sin(Math.atan2(2.22, 27.44)), u, v)
  assert.equal(at(11, -2), 10.44)
  assert.equal(at(39, -30), 34.71)
  assert.ok(requested.has('1199119695315814'))
  owensCorner(batch(), owens, false, () => assert.fail('distant photo request'))
})

for (const [lot, build] of [[owens, owensCorner], [diller, ucsfDiller]]) {
  test(lot.id + ' checks the footprint and reduces geometry at distance', () => {
    assert.equal(build(batch(), { ...lot, id: 'other' }, false), undefined)
    assert.equal(build(batch(), { ...lot, p: lot.p.slice(1) }, false), undefined)
    const triangles = [true, false].map(near => {
      const b = batch()
      const parts = build(b, lot, near, lot === diller ? [] : undefined)
      assert.ok(parts.every(p => p.top > p.base))
      let n = 0
      for (const s of b.surfaces.values()) {
        assert.ok(s.xyz.every(Number.isFinite))
        assert.ok(s.index.every(i => i >= 0 && i < s.xyz.length / 3))
        n += s.index.length / 3
      }
      return n
    })
    assert.ok(triangles[0] > triangles[1] && triangles[1] > 0, String(triangles))
  })
}
