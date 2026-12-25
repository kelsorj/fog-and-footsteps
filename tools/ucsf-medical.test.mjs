import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const lot = JSON.parse(readFileSync('public/world/4_12.json')).b.find(({ id }) => id === '0000036')
const s = 0.0819,
  c = Math.sqrt(1 - s * s)
const at = (x, z) => [1182 + x * c - z * s, 3031 + x * s + z * c]
const grade = { at: () => 4.53 }

test('Mission Bay Medical Center on Fourth and 16th', async (t) => {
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
  const { ucsfMedical } = await vite.ssrLoadModule('/src/ucsfMedical.ts')

  await t.test('only the Mission Bay Medical Center survey polygon is replaced', () => {
    const b = new Batch(grade, {})
    for (const change of [{ id: '0000034' }, { p: lot.p.slice(0, -1) }, { p: [[0, 0], ...lot.p.slice(1)] }])
      assert.equal(ucsfMedical(b, { ...lot, ...change }, true, []), undefined)
    assert.equal(b.surfaces.size + b.instances.size, 0)
  })

  await t.test('both detail levels include Bakar and the measured hospital decks', () => {
    const counts = []
    let first
    // The old city polygon misses this entire glass wing.
    assert.equal(contains(lot.p, ...at(62, 24)), false)
    for (const near of [true, false]) {
      const b = new Batch(grade, {})
      const site = structuredClone(lot)
      const parts = ucsfMedical(b, site, near, [])
      assert.ok(parts.length)
      assert.deepEqual(site, lot)
      if (first) assert.deepEqual(parts, first)
      first = parts
      for (const [x, z, y] of [
        [62, 24, 39.81],
        [52, 35, 35.65],
        [86, 6, 40.96],
        [12, 11, 48.67],
        [30, 39, 54.96],
        [22, 65, 41.1],
        [50, 75, lot.base],
        [82, 91, lot.base], // independent Energy Center
        [4, 57, 41.1],
        [46, 139, 40.98],
        [95, 185, 17.73],
        [53, 180, 26.44],
        [82, 219, 40.96],
        [91, 245, 35.69],
        [23, 251, 17.44],
      ])
        assert.equal(measuredRoof(site, ...at(x, z)), y, [x, z].join(','))
      const blocked = (x, z) => parts.some((p) => p.base < 6.4 && p.top > 4.53 && contains(p.p, ...at(x, z)))
      for (let x = 0; x <= 108; x += 0.5) assert.ok(!blocked(x, -1))
      for (let z = 0; z <= 258; z += 0.5) assert.ok(!blocked(108, z))
      assert.ok(!blocked(65, 7) && blocked(65, 8))
      assert.ok(!blocked(101, 20) && blocked(100, 20))
      assert.ok(!blocked(5, 148) && blocked(10, 148))
      assert.deepEqual([...b.surfaces.keys()], ['flat'])
      const flat = b.surfaces.get('flat')
      counts.push(flat.index.length / 3)
      assert.ok(flat.xyz.every(Number.isFinite) && flat.index.every((i) => i >= 0 && i * 3 < flat.xyz.length))
      assert.deepEqual([...b.instances.keys()], ['box:matte'])
      assert.ok(b.instances.get('box:matte').matrices.every(Number.isFinite))
    }
    assert.ok(counts[0] < 13500 && counts[1] < 0.5 * counts[0], counts.join(','))
  })
  await t.test('walk to the new glass, the eastern setback and the adult entrance beneath its canopy', async () => {
    await R.init()
    const w = new Walker(grade)
    try {
      w.box(1200, 4.28, 3150, 350, 0.5, 400)
      const parts = ucsfMedical(new Batch(grade, {}), structuredClone(lot), true, [])
      for (const p of parts) w.wall(p.p, p.base, p.top)
      for (const [start, dx, dz, end] of [
        [[65, -2], -s, c, [65, 7.368]],
        [[108, 20], -c, -s, [100.592, 20]],
        [[-12, 148], c, s, [9.208, 148]],
      ]) {
        w.spawn(...at(...start))
        for (let i = 0; i < 540; i++) w.tick(dx, dz, 3)
        const [x, z] = at(...end)
        assert.ok(Math.hypot(x - w.position.x, z - w.position.z) < 0.08, [w.position.x, w.position.z, x, z].join(','))
      }
    } finally {
      w.world.free()
    }
  })
})
