import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const lot = JSON.parse(readFileSync('public/world/4_11.json')).b.find(({ id }) => id === '0000378')
const s = 0.0819,
  c = Math.sqrt(1 - s * s)
const at = (x, z) => [1175.26 + x * c - z * s, 2922.44 + x * s + z * c]
const grade = { at: () => 4.53 }

test('Mission Hall on Fourth and 16th', async (t) => {
  const vite = await createServer({
    configFile: false,
    // Tree shadows load browser-only canvas materials on import.
    plugins: [
      {
        name: 'skip-street-canvas',
        load(id) {
          if (id.endsWith('/src/streets.ts')) return 'export function shadow(){throw new Error("unexpected shadow")}'
        },
      },
    ],
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => vite.close())
  const { Batch, contains } = await vite.ssrLoadModule('/src/geometry.ts')
  const { Walker } = await vite.ssrLoadModule('/src/physics.ts')
  const { measuredRoof } = await vite.ssrLoadModule('/src/surveyLevels.ts')
  const { ucsfMissionHall } = await vite.ssrLoadModule('/src/ucsfMissionHall.ts')

  await t.test('only the Mission Hall survey polygon is replaced', () => {
    const b = new Batch(grade, {})
    for (const change of [{ id: '0000034' }, { p: lot.p.slice(0, -1) }, { p: [[0, 0], ...lot.p.slice(1)] }])
      assert.equal(ucsfMissionHall(b, { ...lot, ...change }, true, []), undefined)
    assert.equal(b.surfaces.size + b.instances.size, 0)
  })

  await t.test('both detail levels preserve the offset wings, courtyard, rooftop plant and covered walkway', () => {
    const counts = []
    let first
    for (const near of [true, false]) {
      const b = new Batch(grade, {}),
        site = structuredClone(lot)
      const parts = ucsfMissionHall(b, site, near, [])
      assert.ok(parts.length)
      assert.deepEqual(site, lot)
      if (first) assert.deepEqual(parts, first)
      first = parts
      for (const [x, z, y] of [
        [4, 17, 30.76],
        [26, 59, 30.76],
        [11, 25, 35.28],
        [17, 58, 35.28],
        [27, 21, 32.56],
        [38, 31, 27.08],
        [50, 20, 31.56],
        [76, 22, lot.base],
        [75, 31, 27.08],
        [70, 48, lot.base],
        [39, 64, lot.base],
      ])
        assert.equal(measuredRoof(site, ...at(x, z)), y, [x, z].join(','))
      const blocked = (x, z) => parts.some((p) => p.base < 6.4 && p.top > 4.53 && contains(p.p, ...at(x, z)))
      for (let z = 0; z < 69; z += 0.25) assert.ok(!blocked(4.04, z))
      for (let z = 41; z < 82; z += 0.25) assert.ok(!blocked(37, z))
      assert.ok(!blocked(8.5, 42.6) && blocked(9.6, 42.6))
      assert.ok(blocked(2, 6.65) && blocked(7, 12))
      assert.ok(!blocked(34, 39.5) && blocked(36.7, 39.5))
      assert.deepEqual([...b.surfaces.keys()], ['flat'])
      const flat = b.surfaces.get('flat')
      counts.push(flat.index.length / 3)
      assert.ok(flat.xyz.every(Number.isFinite) && flat.index.every((i) => i >= 0 && i * 3 < flat.xyz.length))
      assert.deepEqual([...b.instances.keys()], ['box:matte'])
      assert.ok(b.instances.get('box:matte').matrices.every(Number.isFinite))
    }
    assert.ok(counts[0] < 15500 && counts[1] < 0.6 * counts[0], counts.join(','))
  })
  await t.test('walk through the Fourth Street arcade and approach the two lobby walls', async () => {
    await R.init()
    const w = new Walker(grade)
    try {
      w.box(1200, 4.28, 2960, 150, 0.5, 200)
      const parts = ucsfMissionHall(new Batch(grade, {}), structuredClone(lot), true, [])
      for (const p of parts) w.wall(p.p, p.base, p.top)
      function walk(start, dx, dz, steps, end, stopOnArrival = false) {
        w.spawn(...at(...start))
        const [x, z] = at(...end)
        for (let j = 0; j < steps; j++) {
          w.tick(dx, dz, 3)
          if (stopOnArrival && Math.hypot(x - w.position.x, z - w.position.z) < 0.05) break
        }
        assert.ok(Math.hypot(x - w.position.x, z - w.position.z) < 0.08, [w.position.x, w.position.z, x, z].join(','))
      }
      walk([4.08, -2], -s, c, 1550, [4.08, 68.83], true)
      walk([-1, 42.55], c, s, 300, [9.128, 42.55])
      walk([38, 42.55], -c, -s, 200, [31.952, 42.55])
    } finally {
      w.world.free()
    }
  })
})
