import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))

test('Moraga at 9th has three stepped terraces, open drives and a solid west end', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { moragaCorner, moragaDrives, moragaPlan } = await server.ssrLoadModule('/src/moraga.ts')
  const { Batch, Elevation, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const { curbMesh } = await server.ssrLoadModule('/src/curbs.ts')
  const { grid } = read('index')
  const data = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    grid,
    Float32Array.from(new Int16Array(data.buffer), (x) => x / 100),
  )
  const { b, r } = read('-23_12')
  const sites = b.map(moragaPlan).filter(Boolean)
  assert.equal(sites.length, 2)
  const batch = new Batch(terrain, {})
  const parts = sites.flatMap((lot) => {
    const near = moragaCorner(batch, lot, true)
    assert.deepEqual(near, moragaCorner(batch, lot, false))
    assert.equal(Math.max(...near.map((s) => s.top)), lot.top)
    const source = b.find((s) => s.id === lot.id)
    assert.equal(moragaPlan({ ...source, p: source.p.slice().reverse() }), undefined)
    assert.equal(moragaCorner(batch, source, true), undefined)
    return near
  })
  const at = (u, v) => [-5557.18 - u * 0.9949 - v * 0.101, 3109.96 - u * 0.101 + v * 0.9949]
  for (const [u, front, penthouse] of [
    [4, 143.94, 147.08],
    [14, 144.65, 147.82],
    [24, 145.23, 148.4],
  ]) {
    const lot = sites.find((s) => contains(s.p, ...at(u, 7)))
    assert.equal(measuredRoof(lot, ...at(u, 1.5)), front)
    assert.equal(measuredRoof(lot, ...at(u, 7)), penthouse)
    assert.equal(measuredRoof(lot, ...at(u, 12.4)), front)
  }
  for (let u = 0.5; u < 28; u += 0.5) {
    assert.ok(parts.some((s) => contains(s.p, ...at(u, 6))))
    assert.ok(parts.every((s) => !contains(s.p, ...at(u, -1))))
  }
  const drives = []
  moragaDrives(sites, (...args) => drives.push(args))
  assert.equal(drives.length, 3)
  const roads = r.filter(([name]) => name === 'Moraga')
  const curb = curbMesh(
    -5750,
    3000,
    roads,
    undefined,
    (cut) => {
      for (const [a, b, width] of drives) cut(a, b, width / 2)
    },
    (x, z) => terrain.at(x, z),
  )
  assert.ok(curb?.indices.length)
  for (const [[x, z], [a, c], width] of drives) {
    assert.ok(Math.hypot(x - a, z - c) > 5)
    assert.ok(width > 3.5)
    for (const i of new Set(curb.indices)) {
      const [u, , v] = curb.positions.slice(3 * i, 3 * i + 3)
      if (Math.hypot(u - a, v - c) < 1.2) assert.equal(curb.profile[3 * i + 1], 0)
    }
  }
})

test('All 367 Moraga buildings have usable street or aerial evidence', () => {
  const { segments } = JSON.parse(gunzipSync(readFileSync('public/audit/streets.json.gz')))
  const sites = segments.filter((s) => s[1] === 'MORAGA ST')
  const views = ['aerial-checks', 'visual-audit'].flatMap((file) => JSON.parse(readFileSync('docs/' + file + '.json')).entries)
  const observed = new Set(views.filter((e) => e.photo && e.model && e.note.trim() && e.finding !== 'obscured')
    .map((e) => e.segment + '/' + e.id))
  assert.equal(sites.length, 46)
  assert.equal(sites.flatMap((s) => s[10]).length, 367)
  for (const s of sites) for (const [id] of s[10]) assert.ok(observed.has(s[0] + '/' + id), id)
})
