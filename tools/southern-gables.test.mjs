import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = (key) => JSON.parse(readFileSync('public/world/' + key + '.json'))
const rows = ['-28_17', '-28_19', '-28_22'].flatMap((k) => read(k).b)
const heights = new Map([
  ['0022512', 102.91],
  ['0060003', 87.43],
  ['0065657', 87.34],
  ['0027625', 68.992],
  ['0033365', 69.045],
  ['0027597', 68.921],
  ['0036114', 68.107],
  ['0026234', 68.369],
  ['0032135', 67.801],
  ['0024546', 68.183],
  ['0023857', 68.219],
  ['0032981', 67.236],
  ['0023669', 67.491],
])

test('Southern 21st Avenue keeps each projecting front, landing and local roof height at both distances', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { southernGables, hasSouthernGable, gableDrives } =
    await server.ssrLoadModule('/src/southernGables.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(bytes.buffer), (v) => v / 100),
  )
  const drives = new Map()
  let total = 0
  for (const original of rows) {
    const { id, p } = original
    assert.equal(hasSouthernGable(id), heights.has(id))
    const b = new Batch(terrain, {})
    if (!heights.has(id)) {
      assert.equal(southernGables(b, original, false, []), undefined)
      continue
    }
    total++
    for (const invalid of [p.slice(1), [...p.slice(1), p[0]]]) {
      const lot = { ...original, p: invalid }
      assert.equal(southernGables(b, lot, true, []), undefined)
      gableDrives([lot], () => assert.fail(id))
    }
    gableDrives([original], (start, end, width) => drives.set(id, { start, end, width }))
    const snapshots = []
    for (const near of [false, true]) {
      const lot = { ...original }
      const access = { walker: { box: (...args) => args }, colliders: [] }
      const parts = southernGables(b, lot, near, [], near ? access : undefined)
      snapshots.push(parts)
      assert.ok(Math.abs(lot.top - heights.get(id)) < 1e-3, id + ' height ' + lot.top)
      // The ten houses south of Ocean Avenue have a few steps to a lower landing and then the long flight.
      const turned = heights.get(id) < 80
      assert.equal(access.colliders.length, near && id !== '0022512' ? (turned ? 4 : 2) : 0, id)
      for (const part of parts) {
        assert.ok(part.p.length >= 3 && part.top > part.base, id)
        assert.ok(part.p.flat().every(Number.isFinite))
      }
      for (const group of b.surfaces.values()) assert.ok(group.xyz.every(Number.isFinite))
      for (const group of b.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
      if (access.colliders.length) {
        const [[x, y, z, width, , depth], [a, h, c]] = access.colliders
        assert.ok(width > 1 && depth > 1 && h < y && Math.hypot(a - x, c - z) < 3, id)
        assert.ok(
          !parts.some((k) => contains(k.p, x, z) && k.top > y + 0.2 && k.base < y + 1.6),
          id + ' blocked landing',
        )
        if (turned) {
          const [, , foot, first] = access.colliders
          assert.ok(foot[3] > 1 && foot[5] > 1 && foot[1] < h && first[1] < foot[1], id + ' lower landing')
          assert.ok(Math.hypot(foot[0] - a, foot[2] - c) < 3 && Math.hypot(first[0] - foot[0], first[2] - foot[2]) < 3.3, id)
          assert.ok(!parts.some((k) => contains(k.p, foot[0], foot[2]) && k.top > foot[1] + 0.2 && k.base < foot[1] + 1.6), id)
        }
      }
      if (id === '0036114') {
        assert.ok(Math.abs(measuredRoof(lot, -6922, 5639) - 67.13) < 1e-6)
        assert.equal(measuredRoof(lot, -6938, 5639), lot.base)
      }
    }
    assert.deepEqual(snapshots[0], snapshots[1])
  }
  assert.equal(total, heights.size)
  assert.deepEqual([...drives.keys()].sort(), ['0036114', '0060003', '0065657'])
  for (const [
    id,
    {
      start: [x, z],
      end: [a, c],
      width,
    },
  ] of drives) {
    assert.ok(width > 2.6 && width < 3.4)
    assert.equal(a < x, id === '0036114')
    assert.ok(Math.abs(c - z) < 1.03 && Math.abs(a - x) > 5)
  }
})
