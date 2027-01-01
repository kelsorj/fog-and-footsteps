import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

// Footprints between Sloat Boulevard and Ocean Avenue.
function lots() {
  const found = new Map()
  for (let x = -32; x <= -31; x++) for (let z = 20; z <= 22; z++) {
    const path = `public/world/${x}_${z}.json`
    if (!existsSync(path)) continue
    for (const lot of JSON.parse(readFileSync(path)).b) if (!found.has(lot.id)) found.set(lot.id, lot.p)
  }
  return found
}

async function load(t) {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  return {
    ...(await server.ssrLoadModule('/src/lakeshoreRows.ts')),
    ...(await server.ssrLoadModule('/src/countryClub.ts')),
  }
}

// Street order, fixed from the Sloat corners in the photographs.
const middlefield = ['0044943', '0078786', '0077552', '0073370', '0078912', '0074573', '0075384', '0074832', '0071826',
  '0063624', '0071791', '0071040', '0071263', '0092625', '0089928', '0088506', '0093365', '0090377', '0091001',
  '0087322', '0091505', '0089714', '0087756', '0044309']
const sylvan = ['0046262', '0076376', '0072192', '0068988', '0074070', '0075080', '0062765', '0064034', '0063593',
  '0065496', '0066461', '0067584', '0077407', '0098710', '0102857', '0104548', '0107035', '0104279', '0099729',
  '0124049', '0126284', '0121858', '0122287', '0030994']

test('every Lakeshore row front names one street wall of its own footprint', async (t) => {
  const { lakeshoreRows } = await load(t)
  const found = lots()
  for (const [id, fronts] of Object.entries(lakeshoreRows)) {
    const p = found.get(id)
    assert.ok(p, 'missing footprint ' + id)
    assert.ok(fronts.length === 1 || fronts.length === 2, id)
    const walls = fronts.map(([x, spec, z]) => {
      const starts = p.flatMap((v, i) => (v[0] === x && (z ?? v[1]) === v[1] ? [i] : []))
      assert.equal(starts.length, 1, id + ' has ' + starts.length + ' walls starting at ' + x)
      const a = p[starts[0]], b = p[(starts[0] + 1) % p.length]
      const length = Math.hypot(b[0] - a[0], b[1] - a[1])
      // One garage needs 3 m. A lone picture window takes the whole lot width.
      const [least, most] = spec.solo ? [2.9, 6.8] : [6.3, 8.5]
      assert.ok(length > least && length < most, id + ' front is ' + length.toFixed(1) + ' m')
      for (const [span] of spec.windows) assert.ok(span < length / (spec.solo ? 1 : 2) - 0.3, id + ' window fits')
      return { a, b, spec }
    })
    assert.notEqual(walls[0].a, walls[1]?.a)
    // Each row faces its own street: west on Middlefield, east on Sylvan.
    const west = middlefield.includes(id)
    assert.ok(west || sylvan.includes(id), id)
    for (const { a, b } of walls) assert.ok(west ? b[1] > a[1] : b[1] < a[1], id + ' faces its street')
  }
})

test('both rows keep the street order counted from Sloat Boulevard', async (t) => {
  const { lakeshoreRows } = await load(t)
  const found = lots()
  const mid = (id) => found.get(id).reduce((sum, v) => sum + v[1], 0) / found.get(id).length
  for (const row of [middlefield, sylvan]) {
    assert.equal(row.length, 24)
    for (let i = 1; i < row.length; i++) assert.ok(mid(row[i]) > mid(row[i - 1]), row[i] + ' is south of ' + row[i - 1])
  }
  // The corner houses, the house seen only at a frame edge and the one never photographed stay as they were.
  const plain = [...middlefield, ...sylvan].filter((id) => !lakeshoreRows[id])
  assert.deepEqual(plain, ['0044943', '0087756', '0044309', '0122287', '0030994'])
  // The three canted bays on Middlefield carry one picture window over one garage.
  for (const id of ['0071826', '0071040', '0089928']) {
    assert.equal(found.get(id).length, 8, id)
    assert.ok(lakeshoreRows[id][0][1].solo, id)
  }
  // The three flat fronts south of the stepped run are drawn whole.
  for (const id of ['0124049', '0126284', '0121858']) {
    assert.equal(found.get(id).length, 4, id)
    assert.equal(lakeshoreRows[id].length, 1)
    assert.equal(lakeshoreRows[id][0][1].single, -1)
  }
  assert.equal(lakeshoreRows['0046262'][0][1].garage, false)
})

test('a stepped Sylvan front has its garage south of a gated tunnel', async (t) => {
  const { lakeshoreRows } = await load(t)
  const found = lots()
  const stepped = Object.entries(lakeshoreRows).filter(([, fronts]) => fronts.length === 2)
  assert.equal(stepped.length, 13)
  for (const [id, fronts] of stepped) {
    assert.ok(sylvan.includes(id), id)
    const p = found.get(id)
    const z = (x) => p.find((v) => v[0] === x)[1]
    const garage = fronts.find(([, spec]) => spec.garage !== false)
    const tunnel = fronts.find(([, spec]) => spec.garage === false)
    assert.ok(garage && tunnel, id)
    assert.ok(garage[1].solo && tunnel[1].solo, id)
    assert.ok(tunnel[1].gate !== undefined && garage[1].gate === undefined, id)
    assert.ok(z(garage[0]) > z(tunnel[0]), id + ' garage is south of its tunnel')
    // The tunnel half stands forward of the garage half.
    assert.ok(tunnel[0] > garage[0], id)
    assert.equal(garage[1].wall, lakeshoreRows[id][0][1].wall)
    assert.ok(garage[1].windows[0][0] > tunnel[1].windows[0][0], id)
  }
})

test('a gate closes the tunnel and a blank half has no window', async (t) => {
  const { rowFront, lakeshoreRows } = await load(t)
  const draw = (spec, len) => {
    const faces = [], boxes = []
    const batch = { at: () => 0, quad() {}, triangle() {}, rod() {}, box() {}, solid() {} }
    const wall = {
      b: batch,
      len,
      pt: (u, y, out = 0) => [u, y, out],
      face: (key, colour, u, y, w, h, out = 0) => faces.push({ colour, u, y, w, h, out }),
      ledge: (colour, u, y, w, h, d, out = 0) => boxes.push({ colour, u, y, w, h, d, out }),
    }
    rowFront(wall, 0, 5.8, true, spec)
    return { faces, boxes }
  }
  // Olive house: garage under the left half, gate under the right.
  const olive = lakeshoreRows['0078786'][0][1]
  const a = draw(olive, 7.6)
  const bars = a.faces.filter((f) => f.colour === olive.gate && f.w === 0.03)
  assert.equal(bars.length, 8)
  for (const bar of bars) assert.ok(bar.u > 3.8 && bar.y === 0 && bar.h > 2)
  assert.equal(a.faces.filter((f) => f.colour === olive.door && f.w === 2.9).length, 1)
  assert.ok(a.faces.find((f) => f.colour === olive.door && f.w === 2.9).u < 3.8)
  // Tan house with the green roof: one window, over the garage.
  const tan = lakeshoreRows['0087322'][0][1]
  const glass = draw(tan, 6.7).faces.filter((f) => f.colour === 0x5d6872)
  assert.equal(glass.length, 1)
  assert.ok(glass[0].u > 3.35)
  const both = draw({ ...tan, blank: undefined }, 6.7).faces.filter((f) => f.colour === 0x5d6872)
  assert.equal(both.length, 2)
  // A tunnel half draws no garage door.
  const [, tunnel] = lakeshoreRows['0063593'].find(([, spec]) => spec.garage === false)
  const t3 = draw(tunnel, 3)
  assert.equal(t3.faces.filter((f) => f.w === 2.9).length, 0)
  assert.equal(t3.faces.filter((f) => f.colour === tunnel.gate && f.w === 0.03).length, 8)
})
