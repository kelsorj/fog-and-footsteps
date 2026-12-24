import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as R from '@dimforge/rapier3d-compat'
import { createServer } from 'vite'

const lot = JSON.parse(readFileSync('public/world/4_11.json')).b.find(({ id }) => id === '0000033')
const s = 0.0819,
  c = Math.sqrt(1 - s * s)
const at = (x, z) => [1020.9 + x * c - z * s, 2899.64 + x * s + z * c]
const grade = { at: () => 5.25 }

test('Genentech Hall and Byers Hall', async (t) => {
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
  const { ucsfSouth } = await vite.ssrLoadModule('/src/ucsfSouth.ts')

  await t.test('only the combined survey polygon is replaced', () => {
    const b = new Batch(grade, {})
    for (const change of [{ id: '0000034' }, { p: lot.p.slice(0, -1) }, { p: [[0, 0], ...lot.p.slice(1)] }])
      assert.equal(ucsfSouth(b, { ...lot, ...change }, true, []), undefined)
    assert.equal(b.surfaces.size + b.instances.size, 0)
  })

  await t.test('both detail levels preserve the offset wings, courtyard, rooftop plant and covered walkway', () => {
    const counts = []
    let first
    for (const near of [true, false]) {
      const b = new Batch(grade, {}),
        site = structuredClone(lot)
      const parts = ucsfSouth(b, site, near, [])
      assert.ok(parts.length)
      assert.deepEqual(site, lot)
      if (first) assert.deepEqual(parts, first)
      first = parts
      for (const [x, z, y] of [
        [-41, 15, 31.42],
        [15, 14, 31.42],
        [15, 19, 36.82],
        [14, 26, 40.23],
        [70, 84, 31.44],
        [64.35, 25, lot.base],
        [100, 30, 42.34],
        [109, 55, 42.24],
        [117, 76, 31.02],
        [131.7, 29, 31.02],
      ])
        assert.equal(measuredRoof(site, ...at(x, z)), y, [x, z].join(','))
      const blocked = (x, z) => parts.some((p) => p.base < 7 && p.top > 5.25 && contains(p.p, ...at(x, z)))
      assert.ok(blocked(129, 30) && blocked(133.9, 10.23) && blocked(64.35, 35.2))
      for (let z = 9; z < 79; z += 0.5) assert.ok(!blocked(131.7, z))
      for (let z = 4; z < 35; z += 0.5) assert.ok(!blocked(64.35, z))
      assert.deepEqual([...b.surfaces.keys()], ['flat'])
      assert.deepEqual([...b.instances.keys()].sort(), ['box:matte', 'post:matte'])
      const flat = b.surfaces.get('flat')
      assert.ok(flat.xyz.every(Number.isFinite) && flat.index.every((i) => i >= 0 && i * 3 < flat.xyz.length))
      for (const { matrices } of b.instances.values()) assert.ok(matrices.every(Number.isFinite))
      counts.push(flat.index.length / 3)
    }
    assert.ok(counts[0] < 16000 && counts[1] < counts[0] * 0.6, counts.join(','))
  })

  await t.test('one continuous collider carries walkers up the arc to the lobby and back', async () => {
    await R.init()
    const walker = new Walker(grade),
      colliders = []
    try {
      walker.box(1070, 5, 2940, 500, 0.5, 300)
      const parts = ucsfSouth(new Batch(grade, {}), structuredClone(lot), true, [], { walker, colliders })
      assert.equal(colliders.length, 1)
      for (const p of parts) walker.wall(p.p, p.base, p.top)
      walker.spawn(...at(64.35, 4))
      for (let i = 0; i < 740; i++) walker.tick(-s, c, 3)
      const [x, z] = at(64.35, 34.818)
      assert.ok(Math.hypot(walker.position.x - x, walker.position.z - z) < 0.1)
      assert.ok(Math.abs(walker.position.y - 0.87 - 11.52) < 0.03)
      for (let i = 0; i < 700; i++) walker.tick(s, -c, 3)
      assert.ok(walker.position.z < at(64.35, 7)[1])
      assert.ok(Math.abs(walker.position.y - 0.87 - 5.25) < 0.03)
    } finally {
      walker.world.free()
    }
  })
})
