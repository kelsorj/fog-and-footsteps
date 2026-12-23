import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createServer } from 'vite'

test('Goldman Tennis Center uses the rebuilt campus at both detail levels', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch } = await server.ssrLoadModule('/src/geometry.ts')
  const { banks, goldmanGrade, goldmanPoint, goldmanCourts, goldmanPlan, goldmanClub, insideGoldman } =
    await server.ssrLoadModule('/src/goldman.ts')
  const batch = () => new Batch({ at: (x, z) => goldmanGrade(x, z, 75) }, {})
  const [old] = JSON.parse(readFileSync('public/world/-20_6.json', 'utf8')).b
  const plan = goldmanPlan(old)
  assert.equal(plan.id, '0011349')
  assert.equal(plan.p.length, 4)
  assert.equal(old.p.length, 8)
  assert.equal(goldmanPlan(plan), undefined)
  assert.equal(goldmanPlan({ ...old, p: old.p.slice().reverse() }), undefined)
  assert.equal(goldmanPlan({ ...old, id: 'mutated' }), undefined)
  assert.equal(goldmanClub(batch(), old, true, []), undefined)
  for (const near of [true, false]) {
    const [club, rim] = goldmanClub(batch(), plan, near, [])
    assert.equal(club.p.length, 8, 'keep the recessed doors in the collision ring')
    assert.ok(rim.top < club.top)
  }
  const count = (mini) =>
    banks.filter((group) => !!group.mini === mini).reduce((n, g) => n + g.columns * (g.rows ?? 1), 0)
  assert.equal(count(false), 16)
  assert.equal(count(true), 5)
  for (const group of banks) assert.ok(insideGoldman(...goldmanPoint(group.u, group.v)))
  assert.ok(!insideGoldman(-4800, 1650))
  assert.equal(goldmanGrade(...goldmanPoint(0, -11), 75), 73.7)
  assert.equal(goldmanGrade(...goldmanPoint(0, 11), 75), 73.7)
  assert.equal(goldmanGrade(...goldmanPoint(50, 8), 76.8), 76.8)
  const walker = { box: (...args) => args }
  const b = batch()
  const obstacles = goldmanCourts(b, true, walker)
  assert.equal(obstacles.filter((a) => a[4] === 1.14).length, 42, 'two sloping halves for each net')
  assert.ok(b.surfaces.has('chainLink'))
  const far = batch()
  assert.deepEqual(goldmanCourts(far, false, walker), [])
  assert.ok(!far.surfaces.has('chainLink'))
})
