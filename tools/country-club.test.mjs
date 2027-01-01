import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

// Footprints around Country Club Drive.
function lots() {
  const found = new Map()
  for (let x = -36; x <= -34; x++) for (let z = 20; z <= 23; z++) {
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
  return server.ssrLoadModule('/src/countryClub.ts')
}

test('every Country Club front names a street wall of its own footprint', async (t) => {
  const { pairedFronts, rowFronts, setBacks } = await load(t)
  const found = lots()
  const entries = [...Object.entries(pairedFronts), ...Object.entries(rowFronts)]
  assert.equal(new Set(entries.map(([id]) => id)).size, entries.length, 'one front per footprint')
  for (const [id, [corner, spec]] of [...entries, ...Object.entries(setBacks)]) {
    const p = found.get(id)
    assert.ok(p, 'missing footprint ' + id)
    const i = p.findIndex((v) => v[0] === corner)
    assert.ok(i >= 0, id + ' has no wall starting at ' + corner)
    const [x, z] = p[(i + 1) % p.length]
    const length = Math.hypot(x - p[i][0], z - p[i][1])
    // A stepped footprint shares its lot width between two walls.
    const [least, most] = spec?.solo ? [3.2, 5.6] : [7.5, 10]
    assert.ok(length > least && length < most, id + ' front is ' + length.toFixed(1) + ' m')
  }
  for (const [id, [corner]] of Object.entries(setBacks)) assert.notEqual(rowFronts[id]?.[0], corner)
})

test('the west row keeps the order fixed by the gap, the low roof and the tall house', async (t) => {
  const { pairedFronts, rowFronts } = await load(t)
  const found = lots()
  const north = (id) => Math.min(...found.get(id).map((v) => v[1]))
  const row = ['0064934', '0059766', '0057223', '0064039', '0057821', '0050524', '0058959', '0062580', '0093306',
    '0061899', '0067599', '0065479', '0093571', '0088137', '0089983', '0080012', '0050410', '0061626', '0063744',
    '0061902', '0068545']
  for (const id of row) assert.ok(rowFronts[id] || pairedFronts[id], id)
  for (let i = 1; i < row.length; i++) assert.ok(north(row[i]) > north(row[i - 1]), row[i] + ' is south of ' + row[i - 1])
  // 2418485021631119 shows open ground between the two pink houses.
  const south = (id) => Math.max(...found.get(id).map((v) => v[1]))
  assert.ok(north('0050524') - south('0057821') > 4)
  // Only the house with a third storey at the rear lowers its eave.
  assert.deepEqual(row.filter((id) => rowFronts[id]?.[1].drop), ['0061902'])
  assert.equal(rowFronts['0050410'][1].single, 1)
})

test('the north arc and south row keep their street order', async (t) => {
  const { rowFronts, setBacks, pairedFronts } = await load(t)
  const found = lots()
  const east = (id) => Math.max(...found.get(id).map((v) => v[0]))
  const arc = ['0064934', '0099909', '0074460', '0083742', '0078900', '0087651', '0082515', '0089566', '0079430',
    '0072723', '0065076', '0063125', '0060948']
  const south = ['0040640', '0040870', '0039573', '0057721', '0055282', '0061496', '0040378', '0038086']
  for (const row of [arc, south]) {
    for (const id of row) assert.ok(rowFronts[id] || pairedFronts[id], id)
    for (let i = 1; i < row.length; i++) assert.ok(east(row[i]) > east(row[i - 1]), row[i] + ' is east of ' + row[i - 1])
  }
  // The stepped footprints fix the arc: each has a window bay forward of a single garage.
  for (const id of ['0074460', '0079430', '0072723']) {
    assert.equal(rowFronts[id][1].garage, false)
    assert.equal(setBacks[id][1].solo, true)
    assert.equal(setBacks[id][1].garage, undefined)
  }
  // The low house beside the three-storey one is the lowest on the arc.
  const height = (id) => JSON.parse(readFileSync('public/world/-35_21.json')).b.find((lot) => lot.id === id)
  const low = height('0074460'), tall = height('0099909')
  assert.ok(low.top - low.base < 5.3 && tall.top - tall.base > 7)
  assert.equal(rowFronts['0099909'][1].drop, 1.7)
})

test('the inner street keeps its order from the gap and the low corner house', async (t) => {
  const { rowFronts, setBacks } = await load(t)
  const found = lots()
  const mid = (id, k) => found.get(id).reduce((sum, v) => sum + v[k], 0) / found.get(id).length
  // West side, south to north, ending at the gap beside the dark blue house.
  const west = ['0084699', '0098387', '0096563', '0085662', '0091927', '0098276', '0085044', '0098462', '0088630', '0093803', '0101711', '0076601']
  for (let i = 1; i < west.length; i++) assert.ok(mid(west[i], 1) < mid(west[i - 1], 1), west[i])
  assert.ok(mid('0076601', 1) - mid('0090520', 1) > 13, 'gap north of 0076601')
  assert.equal(rowFronts['0090520'], undefined, 'seen only across the gap')
  // Arc, west to east.
  const arc = ['0094902', '0108845', '0092795', '0094302', '0092907', '0101419', '0093418', '0133652', '0043770', '0127017',
    '0112111', '0121541']
  for (let i = 1; i < arc.length; i++) assert.ok(mid(arc[i], 0) > mid(arc[i - 1], 0), arc[i])
  // South side, east to west from the 4 m house at the corner.
  const low = JSON.parse(readFileSync('public/world/-35_22.json')).b.find((lot) => lot.id === '0023095')
  assert.ok(low.top - low.base < 4.5)
  const south = ['0067610', '0068047', '0087481', '0094485', '0067881', '0049734']
  assert.ok(mid('0023095', 0) > mid(south[0], 0))
  for (let i = 1; i < south.length; i++) assert.ok(mid(south[i], 0) < mid(south[i - 1], 0), south[i])
  for (const id of [...west, ...arc, ...south]) assert.ok(rowFronts[id], id)
  // These houses have one garage beside a front door.
  for (const id of [...west, ...arc]) {
    const [, spec] = rowFronts[id]
    if (spec.solo) assert.ok(setBacks[id], id)
    // A hedge hides the door of 0084699 in every frame.
    else assert.ok(spec.single === -1 && (spec.entry !== undefined || id === '0084699'), id)
  }
})

test('the block between Country Club and Lakeshore keeps both rows in street order', async (t) => {
  const { rowFronts, setBacks } = await load(t)
  const lot = new Map()
  for (const tile of ['-35_21', '-35_22', '-34_21', '-34_22'])
    for (const b of JSON.parse(readFileSync(`public/world/${tile}.json`)).b) if (!lot.has(b.id)) lot.set(b.id, b)
  const z = (id) => lot.get(id).p.reduce((sum, v) => sum + v[1], 0) / lot.get(id).p.length
  const height = (id) => lot.get(id).top - lot.get(id).base
  // North to south. The first and last of each row are one-storey corner houses.
  const west = ['0033587', '0124204', '0102734', '0118799', '0126425', '0118640', '0096874', '0093117', '0039055',
    '0039075', '0062392', '0057968', '0054062', '0066880', '0161638', '0093717', '0032489']
  const east = ['0026041', '0095197', '0092551', '0048023', '0061182', '0044810', '0061292', '0053912', '0062252',
    '0067148', '0046119', '0063713', '0060383', '0053063', '0088931', '0092823', '0029846']
  for (const row of [west, east]) {
    for (let i = 1; i < row.length; i++) assert.ok(z(row[i]) > z(row[i - 1]), row[i])
    for (const id of [row[0], row.at(-1)]) {
      assert.ok(height(id) < 5.6, id)
      assert.equal(rowFronts[id], undefined, id)
    }
    for (const id of row.slice(1, -1)) assert.ok(rowFronts[id], id)
  }
  // The tall house, the steep hip and the low mid-row house fix the count.
  assert.ok(height('0126425') > 8.5 && rowFronts['0126425'][1].drop > 2.5)
  assert.ok(height('0102734') > 7 && rowFronts['0102734'][1].hip && rowFronts['0102734'][1].drop)
  assert.ok(height('0046119') < 5.5 && rowFronts['0046119'][1].wing === 1)
  assert.ok(rowFronts['0061292'][1].solo && setBacks['0061292'][1].solo)
})

test('the block west of Country Club Drive keeps both rows in street order', async (t) => {
  const { pairedFronts, rowFronts, setBacks } = await load(t)
  const lot = new Map()
  for (const tile of ['-35_21', '-35_22'])
    for (const b of JSON.parse(readFileSync(`public/world/${tile}.json`)).b) if (!lot.has(b.id)) lot.set(b.id, b)
  const mean = (id, axis) => lot.get(id).p.reduce((sum, v) => sum + v[axis], 0) / lot.get(id).p.length
  const height = (id) => lot.get(id).top - lot.get(id).base
  // South to north, ending at the one-storey corner house.
  const west = ['0063884', '0057321', '0053464', '0061270', '0050196', '0078733', '0100719', '0086009', '0094100',
    '0052615', '0060411', '0065526', '0086898', '0093169', '0053970', '0062702', '0035574']
  for (let i = 1; i < west.length; i++) assert.ok(mean(west[i], 1) < mean(west[i - 1], 1), west[i])
  // 0052615 is seen only at a frame edge. 0062702 keeps the bay front drawn in the world module.
  for (const id of west) assert.equal(Boolean(rowFronts[id]), !['0052615', '0062702', '0035574'].includes(id), id)
  assert.ok(lot.get('0062702').p.some((v) => v[0] === -8715.05) && lot.get('0062702').p.length === 6)
  assert.equal(rowFronts['0053970'][1].rail, -1)
  // East to west, ending at the three-storey house and the house on the bend.
  const south = ['0089268', '0082401', '0082279', '0058355', '0068106', '0058165', '0089022', '0094529', '0085311',
    '0087392', '0069979', '0059056', '0046970', '0027162', '0041501']
  for (let i = 1; i < south.length; i++) assert.ok(mean(south[i], 0) < mean(south[i - 1], 0), south[i])
  for (const id of south)
    assert.equal(Boolean(rowFronts[id] ?? pairedFronts[id]), !['0068106', '0059056'].includes(id), id)
  assert.ok(height('0027162') > 8 && rowFronts['0027162'][1].drop > 2)
  for (const id of south) if (id !== '0027162') assert.ok(height(id) < 6.5, id)
  // Stepped street walls are drawn as two halves.
  for (const id of ['0063884', '0078733', '0094100', '0048091']) {
    assert.ok(rowFronts[id][1].solo && setBacks[id][1].solo, id)
    assert.notEqual(rowFronts[id][0], setBacks[id][0])
  }
  for (const [, front] of [...Object.values(rowFronts), ...Object.values(setBacks)])
    if (front.steep || front.twin) assert.ok(front.steep ? front.hip : front.rail, 'steep needs a hip, twin a balcony')
})

test('the row facing the lake keeps its street order and its three-storey end', async (t) => {
  const { rowFronts, setBacks } = await load(t)
  const lot = new Map()
  for (const tile of ['-36_21', '-36_22', '-35_21', '-35_22'])
    for (const b of JSON.parse(readFileSync(`public/world/${tile}.json`)).b) if (!lot.has(b.id)) lot.set(b.id, b)
  const mean = (id, axis) => lot.get(id).p.reduce((sum, v) => sum + v[axis], 0) / lot.get(id).p.length
  const height = (id) => lot.get(id).top - lot.get(id).base
  // North to south, from the one-storey corner house to the bend.
  const row = ['0029468', '0057927', '0052243', '0056014', '0057541', '0092254', '0092981', '0077751', '0048629',
    '0039006', '0065028', '0066569', '0070466', '0087273', '0077260', '0056858', '0060380', '0037135', '0062859',
    '0064566', '0049736', '0065541']
  for (let i = 1; i < row.length; i++) assert.ok(mean(row[i], 1) > mean(row[i - 1], 1), row[i])
  for (const id of row) assert.equal(Boolean(rowFronts[id]), id !== '0029468', id)
  assert.ok(height('0029468') < 5.5)
  // Only the houses the lidar measures above two storeys carry a third.
  for (const id of row.slice(1)) {
    const [, front] = rowFronts[id]
    assert.equal(Boolean(front.drop), height(id) > 7.5, id)
    assert.equal(Boolean(front.third), height(id) > 7.5, id)
    if (front.deck) assert.ok(front.third.length, id)
  }
  assert.deepEqual(row.filter((id) => rowFronts[id]?.[1].deck), ['0037135', '0049736', '0065541'])
  // The house set back behind its skirt roof shows no window above it.
  assert.deepEqual(rowFronts['0056014'][1].third, [])
  assert.ok(rowFronts['0062859'][1].steep && rowFronts['0062859'][1].third.length === 1)
  assert.ok(rowFronts['0077751'][1].solo && setBacks['0077751'][1].solo)
  assert.equal(rowFronts['0066569'][1].gables, true)
  for (const [, front] of [...Object.values(rowFronts), ...Object.values(setBacks)]) {
    if (front.third) assert.ok(front.drop, 'a third storey needs its height')
    if (front.deck) assert.ok(front.third && !front.hip, 'a deck fronts a third storey')
  }
})

test('the row facing south across Lakeshore Drive is three storeys to its low east end', async (t) => {
  const { rowFronts } = await load(t)
  const lot = new Map()
  for (const tile of ['-35_22', '-34_22'])
    for (const b of JSON.parse(readFileSync(`public/world/${tile}.json`)).b) if (!lot.has(b.id)) lot.set(b.id, b)
  const mean = (id) => lot.get(id).p.reduce((sum, v) => sum + v[0], 0) / lot.get(id).p.length
  const height = (id) => lot.get(id).top - lot.get(id).base
  // West to east.
  const row = ['0066756', '0069267', '0061088', '0056335', '0074647', '0051149', '0051479', '0044119', '0063332',
    '0047922', '0072554', '0052171', '0033495', '0046171', '0059030']
  for (let i = 1; i < row.length; i++) assert.ok(mean(row[i]) > mean(row[i - 1]), row[i])
  for (const id of row.slice(0, 12)) {
    const [, front] = rowFronts[id]
    assert.ok(height(id) > 7.5 && front.third?.length, id)
    assert.ok(Math.abs(height(id) - front.drop - 5.85) < 0.2, id + ' keeps two storeys below its eave')
  }
  // The panoramas show three storeys here, the lidar two.
  for (const id of ['0033495', '0046171']) assert.ok(height(id) < 7 && !rowFronts[id], id)
  assert.ok(height('0059030') < 6.5 && !rowFronts['0059030'][1].drop)
  assert.deepEqual(row.filter((id) => rowFronts[id]?.[1].steep), ['0056335', '0063332'])
  for (const id of ['0056335', '0063332']) assert.equal(rowFronts[id][1].third.length, 2)
  assert.deepEqual(row.filter((id) => rowFronts[id]?.[1].deck), ['0066756', '0051149'])
})

test('the fronts photographed looking south stand south of the street', async (t) => {
  const { pairedFronts, rowFronts } = await load(t)
  const found = lots()
  // 1145074729252501 shows the peach house east of the blue gable.
  const [peach, gable] = ['0087392', '0069979'].map((id) => found.get(id))
  assert.equal(pairedFronts['0087392'][1], 'peach')
  assert.equal(pairedFronts['0069979'][1], 'gable')
  const north = (p) => Math.min(...p.map((v) => v[1]))
  const west = (p) => Math.min(...p.map((v) => v[0]))
  assert.ok(north(peach) > 5605 && north(gable) > 5605)
  assert.ok(west(peach) > west(gable))
  // The houses opposite keep their own fronts.
  for (const id of ['0057721', '0055282']) {
    assert.ok(rowFronts[id] && !pairedFronts[id])
    assert.ok(Math.max(...found.get(id).map((v) => v[1])) < 5595)
  }
})

test('a row front draws one or two garage doors as specified', async (t) => {
  const { rowFront, rowFronts } = await load(t)
  const count = (id) => {
    const faces = []
    const batch = {
      at: () => 0,
      quad() {},
      triangle() {},
      rod() {},
      box() {},
      solid() {},
    }
    const wall = {
      b: batch,
      len: 8.4,
      pt: (u, y, out = 0) => [u, y, out],
      face: (key, colour, u, y, w, h) => faces.push({ colour, u, y, w, h }),
      ledge() {},
    }
    const spec = rowFronts[id][1]
    rowFront(wall, 0, 5.8, false, spec)
    return faces.filter((f) => f.colour === spec.door && f.y === 0 && Math.abs(f.w - 2.9) < 1e-9).length
  }
  assert.equal(count('0057223'), 2)
  assert.equal(count('0055282'), 2)
  assert.equal(count('0050410'), 1)
})

test('a third storey is drawn above the eave, in the wall or in the roof', async (t) => {
  const { rowFront, rowFronts } = await load(t)
  const draw = (id, height) => {
    const faces = [], boxes = [], quads = []
    const batch = {
      at: () => 0,
      quad: (key, colour, ...points) => quads.push({ colour, points }),
      triangle() {},
      rod() {},
      box() {},
      solid() {},
    }
    const wall = {
      b: batch,
      len: 9,
      pt: (u, y, out = 0) => [u, y, out],
      face: (key, colour, u, y, w, h, out = 0) => faces.push({ colour, u, y, w, h, out }),
      ledge: (colour, u, y, w, h, d, out = 0) => boxes.push({ colour, u, y, w, h, d, out }),
    }
    const spec = rowFronts[id][1]
    rowFront(wall, 0, height, true, spec)
    const eave = height - spec.drop
    // Default glass, above the eave.
    const upper = faces.filter((f) => f.colour === (spec.glass ?? 0x5d6872) && f.y > eave)
    return { spec, eave, faces, boxes, quads, upper }
  }
  // Two windows in the wall behind a balcony that reaches the roof.
  const gold = draw('0037135', 8.9)
  assert.equal(gold.upper.length, 2)
  assert.ok(gold.upper[0].u < 4.5 && gold.upper[1].u > 4.5)
  const near = (a, b) => Math.abs(a - b) < 1e-9
  const block = (d) => d.faces.some((f) => f.colour === d.spec.wall && near(f.y, d.eave) && near(f.h, d.spec.drop) && f.w === 9)
  assert.ok(block(gold))
  const posts = gold.boxes.filter((b) => b.out === 0.95 && near(b.h, gold.spec.drop))
  assert.equal(posts.length, 5)
  // One dormer stands out of a slope that climbs the whole storey.
  const dark = draw('0062859', 9.1)
  assert.equal(dark.upper.length, 1)
  assert.ok(near(dark.upper[0].u + dark.upper[0].w / 2, 4.5))
  const slope = dark.quads.find((q) => q.colour === dark.spec.tile)
  assert.ok(near(slope.points[2][1], 9.1) && slope.points[2][2] < slope.points[0][2])
  assert.ok(dark.upper[0].out > slope.points[2][2])
  // A blank upper wall carries no window of its own.
  const cream = draw('0056014', 8.1)
  assert.equal(cream.upper.length, 0)
  assert.ok(block(cream))
})
