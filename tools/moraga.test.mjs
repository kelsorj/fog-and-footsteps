import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))

async function scene(t) {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { moragaCorner, moragaDrives, moragaPlan } = await server.ssrLoadModule('/src/moraga.ts')
  const { Batch, Elevation, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { measuredRoof, measuredHeight } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const { curbMesh } = await server.ssrLoadModule('/src/curbs.ts')
  const { grid } = read('index')
  const data = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    grid,
    Float32Array.from(new Int16Array(data.buffer), (x) => x / 100),
  )
  const { b, r } = read('-23_12')
  const batch = new Batch(terrain, {})
  const roads = r.filter(([name]) => name === 'Moraga')
  const curbs = (drives) =>
    curbMesh(
      -5750,
      3000,
      roads,
      undefined,
      (cut) => {
        for (const [a, b, width] of drives) cut(a, b, width / 2)
      },
      (x, z) => terrain.at(x, z),
    )
  return { b, batch, moragaPlan, moragaCorner, moragaDrives, measuredRoof, measuredHeight, contains, curbs }
}

// The mesh omits triangles when all three vertices are at grade.
function lifts(mesh, u, v) {
  const heights = []
  for (let i = 0; i < mesh.positions.length; i += 3) {
    if (Math.hypot(mesh.positions[i] - u, mesh.positions[i + 2] - v) < 1) heights.push(mesh.profile[i + 1])
  }
  return Math.max(0, ...heights)
}

test('Moraga at 9th has three stepped terraces, open drives and a solid west end', async (t) => {
  const { b, batch, moragaPlan, moragaCorner, moragaDrives, measuredRoof, contains, curbs } = await scene(t)
  const sites = b.map(moragaPlan).filter(Boolean)
  assert.equal(sites.length, 2)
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
  const curb = curbs(drives)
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
  const views = ['aerial-checks', 'visual-audit'].flatMap(
    (file) => JSON.parse(readFileSync('docs/' + file + '.json')).entries,
  )
  const observed = new Set(
    views
      .filter((e) => e.photo && e.model && e.note.trim() && e.finding !== 'obscured')
      .map((e) => e.segment + '/' + e.id),
  )
  assert.equal(sites.length, 46)
  assert.equal(sites.flatMap((s) => s[10]).length, 367)
  for (const s of sites) for (const [id] of s[10]) assert.ok(observed.has(s[0] + '/' + id), id)
})

test('Moraga uphill row keeps six driveway cuts and three measured roofs across detail levels', async (t) => {
  const { b, batch, moragaCorner, moragaDrives, measuredHeight, contains, curbs } = await scene(t)
  const sites = []
  for (const [id, top] of [
    ['0109764', 145.6],
    ['0111427', 146],
    ['0076781', 144.1],
  ]) {
    const source = b.find((s) => s.id === id)
    const lot = { ...source, top: source.base + measuredHeight(source, 'Moraga') }
    assert.ok(Math.abs(lot.top - top) < 0.001)
    const near = moragaCorner(batch, lot, true)
    assert.equal(near[0].top, lot.top)
    assert.deepEqual(near, moragaCorner(batch, lot, false))
    const changed = { ...lot, p: lot.p.slice(1) }
    assert.equal(moragaCorner(batch, changed, true), undefined)
    moragaDrives([changed], () => assert.fail('stale cut'))
    sites.push(lot)
  }
  const drives = []
  moragaDrives(sites, (...args) => drives.push(args))
  assert.equal(drives.length, 6)
  const curb = curbs(drives)
  const original = curbs([])
  for (const [j, [[x, z], [u, v], width]] of drives.entries()) {
    assert.ok(width >= 2.6)
    assert.ok(contains(sites[Math.floor(j / 2)].p, x, z + 0.25))
    for (const lot of sites) assert.ok(!contains(lot.p, x, z - 0.25))
    assert.ok(lifts(original, u, v) > 0.1)
    assert.equal(lifts(curb, u, v), 0)
  }
})

test('10th at Moraga keeps the terrace below both rooftop rooms and opens a single driveway', async (t) => {
  const { b, batch, measuredHeight, measuredRoof, moragaCorner, moragaDrives, curbs } = await scene(t)
  const src = b.find((s) => s.id === '0022621')
  const lot = { ...src, top: src.base + measuredHeight(src, 'Moraga') }
  const parts = moragaCorner(batch, lot, true)
  assert.deepEqual(parts, moragaCorner(batch, lot, false))
  assert.equal(parts[0].top, 149.6)
  for (const [i, h] of [
    [1, 152.2],
    [2, 151.76],
  ]) {
    const p = parts[i].p
    const center = [0, 1].map((k) => p.reduce((n, q) => n + q[k], 0) / p.length)
    assert.equal(measuredRoof(lot, ...center), h)
  }
  const drives = []
  moragaDrives([lot], (...args) => drives.push(args))
  assert.equal(drives.length, 1)
  const [, at] = drives[0]
  assert.ok(lifts(curbs([]), ...at) > 0.1)
  assert.equal(lifts(curbs(drives), ...at), 0)
})
