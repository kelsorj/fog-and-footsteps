import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { gunzipSync } from 'node:zlib'
import { createServer } from 'vite'

const read = (file) => JSON.parse(readFileSync(file))
const sample = read('src/noriegaGrade.json')

test('Noriega and 15th keep the two street levels, sidewalk mesh and solid divider separate', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { onNoriega, noriega, noriegaHome, noriegaDrives } = await server.ssrLoadModule('/src/noriega.ts')
  const { StreetDetail } = await server.ssrLoadModule('/src/streetDetail.ts')
  const { curbMesh } = await server.ssrLoadModule('/src/curbs.ts')
  const { Batch, Elevation } = await server.ssrLoadModule('/src/geometry.ts')
  const { grid } = read('public/world/index.json')
  const data = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(grid, Float32Array.from(new Int16Array(data.buffer), (x) => x / 100))
  const ground = (x, z) => noriega.height(x, z, terrain.at(x, z))
  assert.equal(sample.length, 75)
  for (const [i, [x, z, low, high]] of sample.entries()) {
    const [a, b] = sample[Math.max(0, i - 1)]
    const [c, d] = sample[Math.min(sample.length - 1, i + 1)]
    const scale = 2.85 / Math.hypot(d - b, c - a)
    for (const side of [-1, 1]) {
      const u = x + side * scale * (d - b), v = z - side * scale * (c - a)
      assert.ok(onNoriega(u, v))
      assert.ok(Math.abs(ground(u, v) - (side < 0 ? low : high)) < 0.12, String([i, side]))
    }
  }
  const streets = new StreetDetail(read('public/world/street-detail.json'), { streets: [] })
  const batch = new Batch({ at: ground }, {})
  const colliders = []
  for (const z of [2750, 3000]) {
    const key = '-25_' + z / 250
    const { r, b } = read('public/world/' + key + '.json')
    const { roads } = streets.tile(key, r)
    const split = roads.filter(([n, w]) => (n === '15Th' || n === 'Noriega') && w === 5)
    assert.equal(split.length, z === 2750 ? 3 : 6)
    assert.ok(roads.some(([n, w]) => n === '15Th' && w === 9))
    colliders.push(...noriega.walls(batch, -6250, z, { box: (...args) => args }))
    // Every raised sidewalk vertex stays outside the divider, including
    // at the streaming seam between the two tiles.
    const curb = curbMesh(-6250, z, split, undefined, noriega.clearDivider, ground)
    assert.ok(curb?.indices.length)
    const { indices, positions } = curb
    for (const k of new Set(indices)) {
      const [x, , y] = positions.slice(k * 3, k * 3 + 3)
      for (let i = 1; i < sample.length; i++) {
        const [a, b] = sample[i - 1], [u, v] = sample[i]
        if (Math.abs(a - x) > 6 || Math.abs(b - y) > 6) continue
        const dx = u - a, dy = v - b
        const t = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy)))
        assert.ok(Math.hypot(x - a - t * dx, y - b - t * dy) > 0.36, String([x, y]))
      }
    }
    if (z === 2750) continue
    const homes = b.filter((lot) => noriegaHome(batch, lot, true))
    assert.equal(homes.length, 7)
    const peaks = []
    for (const lot of homes) {
      const parts = noriegaHome(batch, lot, true)
      assert.deepEqual(parts, noriegaHome(batch, lot, false))
      assert.equal(noriegaHome(batch, { ...lot, p: lot.p.slice(1) }, true), undefined)
      assert.ok(parts.every((p) => p.top > p.base && p.p.flat().every(Number.isFinite)))
      peaks.push(Number(Math.max(...parts.map((p) => p.top)).toFixed(2)))
    }
    assert.deepEqual(peaks.sort((a,b) => a-b), [184.38, 186.07, 187.45, 188.45, 190, 190.3, 191.8])
    let drives = 0
    noriegaDrives(b, ([x, y], [u, v], width) => {
      assert.ok(Math.hypot(x-u, y-v) >= 1 && width > 5)
      drives++
    })
    assert.equal(drives, 7)
  }
  assert.equal(colliders.length, 74)
  assert.ok(colliders.every((c) => c.every(Number.isFinite) && c[4] > 1 && c[5] < 1))
})

test('All 113 eastern Noriega footprints have a roof or usable street comparison', () => {
  const { segments } = JSON.parse(gunzipSync(readFileSync('public/audit/streets.json.gz')))
  const east = new Set([
    '9643000', '9644000', '9645000', '9646000', '9647101', '9647201', '9647202',
    '9647102', '9647203', '618103', '9648203', '9649000', '9650201', '9650101',
  ])
  const sites = segments.filter((s) => east.has(String(s[0]))).flatMap((s) => s[10].map(([id]) => s[0] + '/' + id))
  const observed = ['aerial-checks', 'visual-audit'].flatMap((file) => read('docs/' + file + '.json').entries)
  const pairs = new Set(observed.filter((e) => e.photo && e.model && e.note.trim() && e.finding !== 'obscured')
    .map((e) => e.segment + '/' + e.id))
  assert.equal(sites.length, 113)
  assert.deepEqual(sites.filter((id) => !pairs.has(id)), [])
  for (const site of sites.filter((s) => s.startsWith('9648203/'))) {
    assert.equal(observed.filter((e) => e.segment + '/' + e.id === site &&
      e.recheck?.revision === 'noriega-1' && e.recheck.model !== e.model).length, 5)
  }
})

test('The next 14 Noriega segments have usable street or aerial evidence for every building', () => {
  const { segments } = JSON.parse(gunzipSync(readFileSync('public/audit/streets.json.gz')))
  const sites = segments.filter((s) => s[1] === 'NORIEGA ST' && +s[0] >= 9651000 && +s[0] <= 9664000)
  const views = ['aerial-checks', 'visual-audit'].flatMap((file) => read('docs/' + file + '.json').entries)
  const observed = new Set(views.filter((e) => e.photo && e.model && e.note.trim() && e.finding !== 'obscured')
    .map((e) => e.segment + '/' + e.id))
  assert.equal(sites.length, 14)
  assert.equal(sites.flatMap((s) => s[10]).length, 109)
  for (const s of sites) for (const [id] of s[10]) assert.ok(observed.has(s[0] + '/' + id), id)
})

test('24th and Noriega keep pump lanes open across the tile seam and separate the low service roofs', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Wall, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { noriegaCorner, stationDrives } = await server.ssrLoadModule('/src/noriegaCorner.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const b = new Batch({ at: () => 97.4 }, {})
  const w = new Wall(b, -7000, 3125, -6990, 3126)
  const lots = ['-29_12', '-28_12'].flatMap((key) => read('public/world/' + key + '.json').b)
  const parts = []
  for (const [id, u, v, height] of [
    ['0123525', -9, 8, 103.08],
    ['0158763', 1, -2, 102.79],
    ['0019629', -11, -5, 102.27],
    ['0173805', -28, -6, 99.38],
    ['0013559', -35, 17.9, 103.63],
  ]) {
    const lot = lots.find((l) => l.id === id)
    const near = noriegaCorner(b, lot, true, [])
    assert.deepEqual(near, noriegaCorner(b, lot, false, []))
    assert.equal(noriegaCorner(b, { ...lot, p: lot.p.slice(1) }, true, []), undefined)
    const [x, , z] = w.pt(u, 0, v)
    assert.ok(Math.abs(measuredRoof(lot, x, z) - height) < 0.01, id)
    parts.push(...near)
  }
  const blocked = (u, v) => {
    const [x, , z] = w.pt(u, 0, v)
    return parts.some((part) => part.base < 99.2 && part.top > 97.4 && contains(part.p, x, z))
  }
  for (let x = -18; x < 19; x += 0.2) assert.ok(!blocked(x, 8))
  for (let x = -2; x < 19; x += 0.2) assert.ok(!blocked(x, -5.45))
  for (let z = 2; z < 28; z += 0.2) {
    for (const x of [-18, -11.7, -6.4, -1]) assert.ok(!blocked(x, z))
  }
  for (const [x, z] of [[-9, 4.35], [-9, 12.55], [1.45, -2.65], [-12, -5], [-35, 7]]) assert.ok(blocked(x, z))
  const cuts = []
  stationDrives((a, b, r) => cuts.push([a, b, r]))
  assert.equal(cuts.length, 4)
  for (const [[u, v], [x, z], r] of cuts) assert.ok(Math.hypot(x - u, z - v) + 2 * r >= 8)
})
