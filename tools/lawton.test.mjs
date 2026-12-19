import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))

async function scene(t, tile, row = 11) {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { lawtonBuilding, lawtonDrives } = await server.ssrLoadModule('/src/lawton.ts')
  const { westLawton, lawtonCuts } = await server.ssrLoadModule('/src/lawtonWest.ts')
  const { Batch, Elevation, contains, Wall } = await server.ssrLoadModule('/src/geometry.ts')
  const { measuredRoof, measuredHeight } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const { curbMesh } = await server.ssrLoadModule('/src/curbs.ts')
  const { grid } = read('index')
  const data = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    grid,
    Float32Array.from(new Int16Array(data.buffer), (x) => x / 100),
  )
  const { b, r } = read(tile + '_' + row)
  const batch = new Batch(terrain, {})
  const roads = r.filter(([name]) => name === 'Lawton' || (row === 10 && name === '42Nd'))
  const curbs = (drives) =>
    curbMesh(
      tile * 250,
      row * 250,
      roads,
      undefined,
      (cut) => {
        for (const [a, b, width] of drives) cut(a, b, width / 2)
      },
      (x, z) => terrain.at(x, z),
    )
  return {
    westLawton,
    lawtonCuts,
    Wall,
    b,
    roads,
    batch,
    lawtonBuilding,
    lawtonDrives,
    measuredRoof,
    measuredHeight,
    contains,
    curbs,
  }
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

for (const [tile, buildings] of [
  [
    -35,
    [
      ['0128146', 34.44],
      ['0052412', 33.56],
      ['0010599', 32.43],
      ['0012996', 41.99],
      ['0019856', 39.3],
      ['0017887', 32.62],
    ],
  ],
  [-36, [['0012142', 22.49]]],
])
  test('West Lawton ' + tile + ' keeps the measured roof levels, pump aisles and repair bay', async (t) => {
    const { b, batch, Wall, westLawton, lawtonCuts, measuredHeight, contains, curbs } = await scene(
      t,
      tile,
      10,
    )
    for (const [id, top] of buildings) {
      const src = b.find((s) => s.id === id)
      const lot = { ...src, top: src.base + measuredHeight(src, 'Lawton') }
      const near = westLawton(batch, lot, true, [])
      assert.deepEqual(near, westLawton(batch, lot, false, []))
      assert.ok(Math.abs(Math.max(...near.map((s) => s.top)) - top) < 1e-4, id)
      assert.equal(westLawton(batch, { ...lot, p: lot.p.slice(1) }, true, []), undefined)
      if (id !== '0128146' && id !== '0052412') continue
      const pump = id === '0128146'
      const edge = pump ? 1 : 2
      const w = new Wall(batch, ...lot.p[edge], ...lot.p[edge + 1])
      const blocked = (u, v) => {
        const [x, , z] = w.pt(u, 0, -v)
        const y = batch.at(x, z) + 1.69
        return near.some((s) => s.base <= y && s.top >= y && contains(s.p, x, z))
      }
      for (const u of pump ? [-0.15, 4.65] : [6.5, 9.1, 11.8]) {
        for (let v = 0; v < (pump ? 14.8 : 6.2); v += 0.25)
          assert.equal(blocked(u, v), false, id + ' at ' + [u, v])
      }
      if (pump) {
        for (const v of [3.68, 11.04]) assert.ok(blocked(2.25, v))
      } else assert.ok(blocked(9.1, 7))
    }
    if (tile !== -35) return
    const drives = []
    lawtonCuts((a, b, r) => drives.push([a, b, 2 * r]))
    assert.equal(drives.length, 5)
    const before = curbs([]),
      after = curbs(drives)
    for (const [[x, z], [u, v]] of drives) {
      const cx = (x + u) / 2,
        cz = (z + v) / 2
      assert.ok(lifts(before, cx, cz) > 0.1, [cx, cz].join(','))
      assert.equal(lifts(after, cx, cz), 0)
    }
  })
