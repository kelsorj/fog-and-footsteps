import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))

async function scene(t, tile) {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { lawtonBuilding, lawtonDrives } = await server.ssrLoadModule('/src/lawton.ts')
  const { Batch, Elevation, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { measuredRoof, measuredHeight } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const { curbMesh } = await server.ssrLoadModule('/src/curbs.ts')
  const { grid } = read('index')
  const data = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    grid,
    Float32Array.from(new Int16Array(data.buffer), (x) => x / 100),
  )
  const { b, r } = read(tile + '_11')
  const batch = new Batch(terrain, {})
  const roads = r.filter(([name]) => name === 'Lawton')
  const curbs = (drives) =>
    curbMesh(
      tile * 250,
      2750,
      roads,
      undefined,
      (cut) => {
        for (const [a, b, width] of drives) cut(a, b, width / 2)
      },
      (x, z) => terrain.at(x, z),
    )
  return { b, roads, batch, lawtonBuilding, lawtonDrives, measuredRoof, measuredHeight, contains, curbs }
}

test('All 356 Lawton buildings have usable street or aerial evidence', () => {
  const { segments } = JSON.parse(gunzipSync(readFileSync('public/audit/streets.json.gz')))
  const sites = segments.filter((s) => s[1] === 'LAWTON ST')
  const views = ['aerial-checks', 'visual-audit'].flatMap(
    (file) => JSON.parse(readFileSync('docs/' + file + '.json')).entries,
  )
  const observed = new Set(
    views
      .filter((e) => e.photo && e.model && e.note.trim() && e.finding !== 'obscured')
      .map((e) => e.segment + '/' + e.id),
  )
  assert.equal(sites.length, 46)
  assert.equal(sites.flatMap((s) => s[10]).length, 356)
  for (const s of sites) for (const [id] of s[10]) assert.ok(observed.has(s[0] + '/' + id), id)
})

// The mesh omits triangles when all three vertices are at grade.
function lifts(mesh, u, v) {
  const heights = []
  for (let i = 0; i < mesh.positions.length; i += 3) {
    if (Math.hypot(mesh.positions[i] - u, mesh.positions[i + 2] - v) < 1) heights.push(mesh.profile[i + 1])
  }
  return Math.max(0, ...heights)
}
for (const [tile, buildings] of [
  [
    -26,
    [
      ['0069330', 124.7],
      ['0075366', 121.7],
    ],
  ],
  [
    -27,
    [
      ['0059245', 109],
      ['0155261', 102.73],
      ['0172120', 100.94],
    ],
  ],
])
  test('Lawton tile ' + tile + ' preserves roof heights and keeps the driveways open', async (t) => {
    const { b, roads, batch, lawtonBuilding, lawtonDrives, measuredHeight, measuredRoof, curbs } =
      await scene(t, tile)
    const lots = []
    for (const [id, top] of buildings) {
      const src = b.find((l) => l.id === id)
      const lot = { ...src, top: src.base + measuredHeight(src, 'Lawton') }
      lots.push(lot)
      const near = lawtonBuilding(batch, lot, true, [])
      assert.deepEqual(near, lawtonBuilding(batch, lot, false, []))
      assert.ok(Math.abs(Math.max(...near.map((s) => s.top)) - top) < 1e-4, id)
      if (id === '0059245') assert.equal(near[0].top, 103.91)
      if (id === '0155261') assert.equal(near[0].top, 101.88)
      if (id === '0172120') assert.ok(Math.abs(measuredRoof(lot, -6524, 2810.6) - 100.94) < 0.001)
      const stale = { ...lot, p: lot.p.slice(1) }
      assert.equal(lawtonBuilding(batch, stale, true, []), undefined)
      lawtonDrives([stale], () => assert.fail('stale driveway'))
    }
    if (tile === -26) {
      const divided = roads.filter((r) => r[2].length === 4)
      assert.equal(divided.length, 4)
      assert.deepEqual(divided.map((r) => r[1]).sort(), [6.08, 6.1, 7.23, 7.86])
      assert.equal(roads.find((r) => r[2][0][0] === -6377.57)[1], 15.24)
    }
    const drives = []
    lawtonDrives(lots, (...args) => drives.push(args))
    assert.equal(drives.length, 2)
    const before = curbs([]),
      after = curbs(drives)
    for (const [[x, z], [u, v], width] of drives) {
      assert.ok(width >= 3)
      assert.ok(Math.hypot(x - u, z - v) > 2)
      assert.ok(lifts(before, u, v) > 0.1)
      assert.equal(lifts(after, u, v), 0)
    }
  })
