import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test, after } from 'node:test'
import { createServer } from 'vite'

const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
after(() => server.close())
const { Batch } = await server.ssrLoadModule('/src/geometry.ts')
const { floatingHome, harborDeck } = await server.ssrLoadModule('/src/missionHarbor.ts')
const read = (name) => JSON.parse(readFileSync(name + '.json'))
const { sites } = read('docs/mission-harbor')

test('Only the twenty mapped harbor sites get floating models and both detail levels agree', () => {
  const actual = new Set()
  for (const tile of ['2_9', '3_9']) {
    for (const lot of read('public/world/' + tile).b) {
      const { id, p } = lot
      const ground = { at: () => -0.6 }
      const empty = new Batch(ground, {})
      const site = sites[id]
      if (!site) {
        assert.equal(floatingHome(empty, lot, true), undefined, id)
        continue
      }
      assert.ok(!actual.has(id))
      actual.add(id)
      assert.equal(floatingHome(empty, { ...lot, p: p.slice(0, -1) }, true), undefined, id)
      assert.equal(floatingHome(empty, { ...lot, p: [...p.slice(1), p[0]] }, true), undefined, id)
      assert.equal(empty.instances.size + empty.surfaces.size, 0)
      const tops = [false, true].map((near) => {
        const batch = new Batch(ground, {})
        const [part] = floatingHome(batch, lot, near)
        assert.equal(part.p, p)
        assert.equal(part.base, 0)
        if (id === '0161770') {
          assert.ok(site.p95 < 1 && part.top > 3 && part.top < 4)
        } else {
          assert.ok(part.top >= site.p65 - 0.16 && part.top <= site.p95 + 0.25, id)
        }
        assert.ok(batch.surfaces.size && batch.instances.size)
        for (const { xyz } of batch.surfaces.values()) assert.ok(xyz.every(Number.isFinite), id)
        for (const { matrices } of batch.instances.values()) assert.ok(matrices.every(Number.isFinite), id)
        return part.top
      })
      assert.equal(tops[0], tops[1])
    }
  }
  assert.equal(actual.size, 20)
  assert.deepEqual(actual, new Set(Object.keys(sites)))
})

test('Dock spans the berths and each two-meter gangway meets the bank without filling the creek', () => {
  const ground = { at: () => 3.05 }
  const height = (u, v) =>
    harborDeck(800 + 0.81730041 * u + 0.5762118 * v, 2379 - 0.5762118 * u + 0.81730041 * v, ground)
  for (let u = -161; u < 187; u++) {
    assert.equal(height(u, 1.2), 1.05)
    assert.equal(height(u, -0.1), undefined)
  }
  assert.equal(height(-163, 1), undefined)
  assert.equal(height(188, 1), undefined)
  for (const [u, end] of [
    [-84, 14],
    [25, 19],
    [119, 25],
  ]) {
    assert.ok(Math.abs(height(u, (2.4 + end) / 2) - 2.05) < 1e-5)
    assert.ok(Math.abs(height(u, end - 0.001) - ground.at()) < 0.001)
    for (const side of [-1, 1]) {
      assert.ok(height(u + side * 0.99, 5) > 1.05)
      assert.equal(height(u + side * 1.01, 5), undefined)
    }
    assert.equal(height(u, end + 0.01), undefined)
  }
})
