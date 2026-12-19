import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = (name) => JSON.parse(readFileSync('public/world/' + name + '.json'))
const index = read('index')
const lots = read('3_7').b
const cabinets = ['0170853', '0172082', '0173612', '0172081', '0172080', '0171517', '0171516', '0171518', '0171514']
const skyline = new Uint16Array(new Uint8Array(readFileSync('public/world/skyline.bin')).buffer)
const offset = skyline.slice(2, 2 + index.tiles.indexOf('3_7')).reduce((sum, n) => sum + n, 0)

test('Townsend equipment replaces only the original twelve footprints at both distances', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { townsendPlan, townsendEquipment } = await server.ssrLoadModule('/src/townsend.ts')
  const buf = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(index.grid, Float32Array.from(new Int16Array(buf.buffer), (x) => x / 100))
  const ids = [...cabinets, '0106918', '0157942', '0171533']
  assert.equal(lots.filter(townsendPlan).length, ids.length)
  for (const id of ids) {
    const source = lots.find((lot) => lot.id === id)
    const original = structuredClone(source)
    const plan = townsendPlan(source)
    assert.deepEqual(source, original)
    assert.equal(townsendPlan({ ...source, id: 'elsewhere' }), undefined)
    assert.equal(townsendPlan({ ...source, p: source.p.slice(1) }), undefined)
    original.p[2][1] += 0.2
    assert.equal(townsendPlan(original), undefined)
    const start = 2 + skyline[1] + 7 * (offset + lots.indexOf(source))
    const top = skyline[start + 2] / 10 - 10 + skyline[start + 4] / 20
    assert.ok(Math.abs(plan.top - top) < 0.08, id)
    if (cabinets.includes(id)) {
      assert.ok(plan.top > 4.8 && plan.top < 4.9, id)
      const dims = [skyline[start + 3], skyline[start + 5]].sort((a, b) => a - b)
      assert.deepEqual(dims, [11, 19])
    }
    for (const near of [false, true]) {
      const b = new Batch(terrain, {})
      assert.equal(townsendEquipment(b, source, near), undefined)
      const parts = townsendEquipment(b, plan, near)
      assert.deepEqual(parts[0], { p: plan.p, base: plan.base, top: plan.top })
      assert.ok(parts.every((p) => p.top > p.base && p.p.flat().every(Number.isFinite)))
      assert.ok(b.instances.size)
      for (const { matrices } of b.instances.values()) assert.ok(matrices.every(Number.isFinite))
      for (const { xyz } of b.surfaces.values()) assert.ok(xyz.every(Number.isFinite))
      if (near && id === '0171533') {
        const blocked = (u, v) => parts.some(({ p }) => contains(p, 840 + 0.814 * u + 0.581 * v, 1951 - 0.581 * u + 0.814 * v))
        for (let u = -6.5; u < 71; u++) {
          assert.ok(blocked(u, -5.1), 'Fence at ' + u)
          assert.ok(!blocked(u, -6.3), 'Path at ' + u)
        }
      }
    }
  }
})
