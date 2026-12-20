import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { curbMesh } from '../src/curbs.ts'
import { houseFront, houseCuts, entryBelowCrop, maskedEntry } from '../src/houseFronts.ts'

const { segments } = JSON.parse(gunzipSync(readFileSync('public/audit/streets.json.gz')))
const { entries } = JSON.parse(readFileSync('docs/visual-audit.json'))
const members = (cnn) => segments.find(([key]) => key === cnn)[10].map(([id]) => id)
const buildings = ['-33_21', '-33_22', '-18_14'].flatMap(
  (key) => JSON.parse(readFileSync('public/world/' + key + '.json')).b,
)

test('Every member of each fully compared segment has its own photo comparison', () => {
  for (const cnn of [
    '4145000',
    '4146000',
    '4147000',
    '10245000',
    '1379000',
    '1588000',
    '4734000',
    '9378000',
    '6122000',
    '6784000',
    '13587000',
    '5283000',
    '5284000',
    '5285000',
    '5286000',
    '5287000',
    '6119000',
    '6120000',
    '4465000',
    '4470000',
    '4472000',
    '7098000',
    '7099000',
    '4469000',
    '4466000',
    '4468000',
    '8056000',
    '8057000',
    '8058000',
    '3763000',
    '7670000',
    '10159000',
  ]) {
    const views = entries.filter((e) => e.segment === cnn)
    assert.deepEqual(new Set(views.map((e) => e.id)), new Set(members(cnn)))
    for (const e of views) if (e.recheck) assert.notEqual(e.recheck.model, e.model)
  }
})

for (const [street, count, gaps = []] of [
  ['EUCALYPTUS DR', 98],
  ['CLEARFIELD DR', 59],
  ['GELLERT DR', 60],
  ['EVERGLADE DR', 36],
  ['SPRINGFIELD DR', 47],
  ['RIVERTON DR', 66],
  ['VALE AVE', 14],
  ['PALOS PL', 7],
  ['EL MIRASOL PL', 4],
  ['CONSTANSO WAY', 5],
  ['ESCONDIDO AVE', 29],
  ['LAKESHORE PLZ', 2],
  ['ESCOLTA WAY', 32],
  ['CRESTLAKE DR', 113, ['0053003', '0174578']],
  ['FOREST VIEW DR', 76, ['0169028', '0174690']],
  ['MEADOWBROOK DR', 76],
  ['SYLVAN DR', 70],
  ['MIDDLEFIELD DR', 78, ['0052709']],
  ['MORNINGSIDE DR', 77, ['0173561']],
  ['INVERNESS DR', 70],
  ['YORBA ST', 84, ['0167382']],
  ['GABILAN WAY', 7],
  ['GOLETA AVE', 13],
  ['PARAISO PL', 12],
  ['ROSEMARY CT', 8],
  ['BONNIE BRAE LN', 8, ['0176179']],
  ['BROOKHAVEN LN', 8],
  ['LANCASTER LN', 5],
]) {
  test(`${street} has ${count - gaps.length} of ${count} assignments compared`, () => {
    const assigned = new Set()
    const missing = []
    for (const [cnn, name] of segments) {
      if (name !== street) continue
      const actual = entries.filter((e) => e.segment === cnn).map((e) => e.id)
      const expected = members(cnn)
      missing.push(...expected.filter((id) => !actual.includes(id)))
      assert.deepEqual(new Set(actual), new Set(expected.filter((id) => !gaps.includes(id))), cnn)
      for (const id of actual) assigned.add(id)
    }
    assert.deepEqual(missing.sort(), gaps)
    assert.equal(assigned.size, count - gaps.length)
  })
}

test('Both revised Eucalyptus Drive blocks have follow-ups from multiple angles', () => {
  for (const cnn of ['5283000', '5284000']) {
    for (const id of members(cnn)) {
      const pairs = entries.filter((e) => e.segment === cnn && e.id === id)
      assert.ok(new Set(pairs.map((e) => e.source)).size >= 2, id)
      const history = pairs.flatMap(({ recheck }) => [recheck, recheck?.previous])
      assert.ok(history.some((r) => r?.revision === 'eucalyptus-1' && r.note), id)
      const aligned = pairs.filter(({ recheck }) => recheck?.revision === 'eucalyptus-2')
      assert.equal(aligned.length, 1, id)
      const { source, recheck } = aligned[0]
      assert.equal(recheck.registration.source, source)
      assert.notEqual(recheck.model, (recheck.alignedBaseline ?? aligned[0]).model)
    }
  }
})

test('Unphotographed lots and the off-camera house on Emerald remain open', () => {
  for (const [cnn, missing] of [
    ['5223000', ['0081769']],
    ['5224000', []],
    ['8055000', ['0175723']],
    ['4467000', ['0171274']],
    ['8059000', ['0168834']],
    ['4471000', ['0173357', '0175273']],
  ]) {
    const seen = new Set(entries.filter((e) => e.segment === cnn).map((e) => e.id))
    assert.deepEqual(
      members(cnn)
        .filter((id) => !seen.has(id))
        .sort(),
      missing,
    )
  }
})

// Use real edge lengths and a sloping ground plane to catch swapped
// frontage indices and zero-sized openings when footprints change.
function wall(len, y) {
  const faces = []
  const record = (...args) => {
    for (const v of args.flat()) if (typeof v !== 'string') assert.ok(Number.isFinite(v))
    faces.push(args)
  }
  return {
    len,
    faces,
    pt: (u, h, out = 0) => [u, h, out],
    b: { at: (x, z) => y + x * 0.065 - z * 0.04, quad: record, rod: record, post: record, triangle: record, solid: record },
    face(...args) {
      assert.ok(args[4] > 0 && args[5] > 0)
      record(...args)
    },
    ledge(...args) {
      assert.ok(args.slice(3, 6).every((n) => n > 0))
      record(...args)
    },
  }
}

test('Custom fronts land on the reviewed houses and retain aligned photos', () => {
  for (const id of [...members('4146000'), ...members('10245000')]) {
    const { p, base, top } = buildings.find((b) => b.id === id)
    let rendered = 0
    for (let i = 0; i < p.length; i++) {
      const [x, z] = p[i],
        [a, b] = p[(i + 1) % p.length]
      const w = wall(Math.hypot(x - a, z - b), base)
      if (!houseFront(w, id, i, base - 2, top, false)) continue
      rendered++
      assert.ok(w.faces.length > 0, id)
      if (['0064473', '0086972'].includes(id)) assert.equal(houseFront(w, id, i, base - 2, top, true), false)
      assert.equal(houseFront(w, 'not-a-house', i, base - 2, top, true), false)
    }
    assert.equal(rendered > 0, id !== '0118800', id)
    if (['0025320', '0025572'].includes(id)) assert.equal(rendered, 3)
  }
})

test('Driveways open matching curbs in neighboring tiles and respect garage width', () => {
  const cuts = (x, z) => {
    const rows = []
    houseCuts(x, z, (a, b, r) => rows.push([a, b, r]))
    return rows
  }
  const west = cuts(-8250, 5250)
  assert.deepEqual(west, cuts(-8250, 5500))
  assert.equal(west.length, 25)
  const hill = cuts(-4500, 3500)
  assert.equal(hill.length, 21)
  for (const [[x, z], [u, v], r] of [...west, ...hill]) {
    const width = Math.hypot(u - x, v - z) + 2 * r
    assert.ok(width > 3.6 && width < 7.6)
  }
  assert.deepEqual(cuts(-8250, 5750), [])
  assert.deepEqual(cuts(-4250, 3500), [])
})

test('Door continuations are specific to the photographed edge and extend to grade', () => {
  for (const [key, photo] of [
    ['0007692-21', '340171657850009'],
    ['0017789-0', '1526743535271228'],
  ]) {
    const w = wall(9, 52)
    assert.equal(entryBelowCrop(w, key, 'changed-source', 50, 53.8), false)
    assert.equal(entryBelowCrop(w, 'unrelated', photo, 50, 53.8), false)
    assert.equal(w.faces.length, 0)
    assert.equal(entryBelowCrop(w, key, photo, 50, 53.8), true)
    const panels = w.faces.filter(([, , , y, , h, out]) => y === 50 && y + h === 53.8 && out > 0.03)
    assert.ok(panels.length >= 3)
    for (const [, , x, , width] of panels) assert.ok(x >= 0 && x + width <= w.len)
  }
})

test('Outer Sunset thresholds reach grade only on the measured source frames', () => {
  for (const [key, photo, height, sill] of [
    ['0080278-8', '216880086544849', 245, 177],
    ['0138258-4', '616765459721839', 242, 193],
    ['0124100-6', '1107108573145113', 225, 171],
  ]) {
    const w = wall(7.5, 8)
    assert.equal(maskedEntry(w, key, 'new-frame', 6, 8, 14), undefined)
    assert.equal(maskedEntry(w, 'other-edge', photo, 6, 8, 14), undefined)
    assert.equal(w.faces.length, 0)
    const bottom = maskedEntry(w, key, photo, 6, 8, 14)
    assert.ok(Math.abs(14 - ((14 - bottom) * sill) / height - 8) < 1e-6)
    assert.ok(w.faces.length >= 3)
    for (const [, , x, , width, , out] of w.faces) {
      assert.ok(x >= 0 && x + width <= w.len + 1e-6)
      assert.ok(out > 0 && out < 0.041, 'Fills sit behind the masked photo')
    }
    assert.ok(entries.some((e) => e.id === key.split('-')[0] && e.recheck?.revision === 'outer-sunset-1'))
  }
})

test('All 250 footprints on the seven new 47th and 48th Avenue segments have a photo or roof comparison', () => {
  const roofs = JSON.parse(readFileSync('docs/aerial-checks.json')).entries
  const streets = new Set()
  const aerial = new Set()
  for (const cnn of ['2057000', '2055000', '2054000', '2078000', '2077000', '2076000', '2075000']) {
    for (const id of members(cnn)) {
      const views = entries.filter((e) => e.id === id && e.segment === cnn)
      if (views.length) streets.add(id)
      if (views.every((e) => e.finding === 'obscured' && !e.recheck?.photo)) {
        assert.ok(roofs.some((e) => e.id === id && e.segment === cnn && e.note), id)
        aerial.add(id)
      }
    }
  }
  assert.equal(streets.size, 223)
  assert.equal(aerial.size, 45)
  assert.equal(new Set([...streets, ...aerial]).size, 250)
})

test('The Sloat house with the covered vehicle keeps a clear garage and projecting bay', () => {
  const { p, base, top } = JSON.parse(readFileSync('public/world/-36_19.json')).b.find(
    (b) => b.id === '0137278',
  )
  for (const [edge, [x, z]] of p.entries()) {
    const [a, c] = p[(edge + 1) % p.length]
    const w = wall(Math.hypot(a - x, c - z), base)
    assert.equal(houseFront(w, '0137278', edge, base - 2, top, true), false)
    assert.equal(houseFront(w, '0137278', edge, base - 2, top, false), edge === 1 || edge === 2)
    if (edge === 2) {
      assert.ok(w.faces.some((f) => f[1] === 0xd5d7d6 && f[4] > 2.8))
      assert.ok(w.faces.some((f) => f[0] === 0xe3e6e5 && f[5] > 0.6))
    }
  }
  assert.equal(houseFront(wall(4, base), '0137278', 2, base - 2, top, false), false)
})

test('Every Sloat assignment has street evidence or a separate overhead comparison', () => {
  const roofs = JSON.parse(readFileSync('docs/aerial-checks.json')).entries
  const ids = new Set()
  for (const [cnn, name] of segments) {
    if (name !== 'SLOAT BLVD') continue
    for (const id of members(cnn)) {
      const usable = entries.some((e) => e.id === id && e.segment === cnn && e.finding !== 'obscured')
      if (!usable)
        assert.ok(
          roofs.some((e) => e.id === id && e.segment === cnn && e.note),
          id,
        )
      assert.ok(!ids.has(id), id)
      ids.add(id)
    }
  }
  assert.equal(ids.size, 182)
})

test('Sloat garages reach lowered curbs on the bend, including the tile boundary', () => {
  const ids = members('11960201')
  const cuts = []
  const houses = []
  for (const x of [-9000, -8750]) {
    const { b, r } = JSON.parse(readFileSync(`public/world/${x / 250}_20.json`))
    houses.push(...b.filter((b) => ids.includes(b.id)))
    const row = []
    const mesh = curbMesh(
      x,
      5000,
      r,
      undefined,
      (cut) =>
        houseCuts(x, 5000, (a, end, radius) => {
          cut(a, end, radius)
          row.push([(a[0] + end[0]) / 2, (a[1] + end[1]) / 2])
        }),
      () => 0,
    )
    assert.equal(row.length, 14)
    if (cuts.length) assert.deepEqual(row, cuts)
    else cuts.push(...row)
    const vertices = Array.from(new Set(mesh.indices), (i) => mesh.positions.slice(i * 3, i * 3 + 3))
    for (const [u, v] of row) {
      if (u < x || u >= x + 250) continue
      const landing = vertices.filter(([a, , b]) => Math.hypot(a - u, b - v) < 1.15)
      assert.ok(landing.length && landing.every(([, h]) => h === 0), String([u, v]))
    }
  }
  assert.equal(houses.length, 15)
  const used = new Set()
  for (const { id, p, base, top } of houses) {
    const doors = []
    for (const [edge, [x, z]] of p.entries()) {
      const [a, b] = p[(edge + 1) % p.length]
      const w = wall(Math.hypot(a - x, b - z), base)
      w.dx = (a - x) / w.len
      w.dz = (b - z) / w.len
      w.yaw = Math.atan2(-w.dz, w.dx)
      w.pt = (u, y, out = 0) => [x + w.dx * u - w.dz * out, y, z + w.dz * u + w.dx * out]
      w.b.at = (u, v) => base + (u - x) * 0.025 - (v - z) * 0.04
      assert.equal(houseFront(w, id, edge, base - 2, top, true), false)
      assert.equal(houseFront(w, id, edge, base - 2, top, false), true, id)
      for (const [k, c, u, , width] of w.faces) {
        if (k === 'flat' && c === 0x332f30) {
          assert.ok(w.dx > 0.94, id)
          doors.push({ w, mid: u + width / 2 })
        }
      }
    }
    assert.equal(doors.length, id === '0122419' ? 0 : ['0034217', '0074535'].includes(id) ? 2 : 1, id)
    if (doors.length) {
      const w = doors[0].w
      const [x, , z] = w.pt(doors.reduce((n, d) => n + d.mid, 0) / doors.length, 0)
      // Project along the driveway. The curb and house aren't parallel.
      const opening = cuts.find(([u, v]) => Math.abs((u - x) * w.dx + (v - z) * w.dz) < 0.16)
      assert.ok(opening && !used.has(opening), id)
      used.add(opening)
    }
  }
  assert.equal(used.size, cuts.length)
})

test('Sloat trees do not set the height of the low timber building', () => {
  const { b } = JSON.parse(readFileSync('public/world/-29_20.json'))
  const lot = b.find((r) => r.id === '0075945')
  assert.ok(Math.abs(lot.top - lot.base - 4.26) < 0.01)
  const [count, median, spread, delta] = JSON.parse(gunzipSync(readFileSync('public/audit/lidar.json.gz')))[
    lot.id
  ]
  assert.ok(count > 0 && spread > 50)
  assert.ok(Math.abs(lot.top - median - delta) < 0.01)
})

test('Eucalyptus garages face real curb openings, including both side streets', () => {
  const row = new Map([
    ['0090762', 0xc7b299],
    ['0089034', 0xc3c5c6],
    ['0093322', 0xdce5c9],
  ])
  checkGarages(
    -8000,
    5500,
    [...members('5283000'), ...members('5284000')],
    20,
    (id) => {
      return ['0016964', '0021397'].includes(id)
        ? 0
        : id === '0021146'
          ? 3
          : ['0026635', '0039992', '0077089', '0084042', '0090053', '0092001'].includes(id)
            ? 1
            : 2
    },
    row,
  )
})

test('Sylvan keeps the hedge, balcony and gables on successive lots from Ocean', () => {
  const doubles = new Set([
    '0068535', '0063019', '0067700', '0069518', '0069522', '0044691', '0087862',
    '0068393', '0070394', '0063656', '0062298', '0064750',
  ])
  const singles = new Set(['0090213', '0084830', '0084569', '0084239', '0096648'])
  checkGarages(-7750, 5500, members('12365000'), 17, (id) => (doubles.has(id) ? 2 : singles.has(id) ? 1 : 0))
  const block = entries.filter((e) => e.segment === '12365000')
  const original = block.filter((e) => (e.recheck?.previous ?? e.recheck)?.revision === 'sylvan-1')
  const aligned = block.filter((e) => e.recheck?.revision === 'sylvan-2')
  const first = new Set([...doubles, ...singles])
  first.delete('0067700')
  first.delete('0087862')
  assert.deepEqual(new Set(original.map((e) => e.id)), first)
  assert.deepEqual(new Set(aligned.map((e) => e.id)),
    new Set([...doubles, ...singles, '0030944', '0023808', '0072248', '0032244', '0080561']))
  for (const { model, recheck } of aligned) {
    assert.ok(recheck.registration)
    assert.notEqual(recheck.model, recheck.alignedBaseline?.model ?? model)
  }
  const lots = JSON.parse(readFileSync('public/world/-31_22.json')).b
  const sequence = lots.filter(({ id }) => doubles.has(id)).filter(({ p }) => p[0][0] < -7690)
    .sort((a, b) => a.p[0][1] - b.p[0][1])
  assert.equal(sequence.length, 7)
  const doors = [0x924639, 0xb49170, 0xe4e0d7, 0xf6f1e3, 0x312e30, 0xeee9e3, 0x647154]
  for (const [index, { id, p, base, top }] of sequence.entries()) {
    const fronts = p.flatMap(([x, z], j) => {
      const [a, b] = p[(j + 1) % p.length]
      const w = wall(Math.hypot(a - x, b - z), base)
      w.dx = (a - x) / w.len
      w.dz = (b - z) / w.len
      w.yaw = Math.atan2(-w.dz, w.dx)
      w.pt = (u, h, d = 0) => [x + w.dx * u - w.dz * d, h, z + w.dz * u + w.dx * d]
      w.b.at = () => base
      houseFront(w, id, j, base - 2, top, false)
      return w.faces
    })
    const panels = fronts.filter(([kind, c, , , width, height]) =>
      kind === 'flat' && c === doors[index] && width > 2.6 && height > 2.3)
    assert.equal(panels.length, 2, id)
  }
})

function checkGarages(tileX, tileZ, ids, count, expectedDoors, row = new Map()) {
  const { b, r } = JSON.parse(readFileSync(`public/world/${tileX / 250}_${tileZ / 250}.json`))
  const cuts = []
  houseCuts(tileX, tileZ, ([x, z], [u, v]) => {
    const length = Math.hypot(u - x, v - z)
    cuts.push({ x: (x + u) / 2, z: (z + v) / 2, dx: (u - x) / length, dz: (v - z) / length, centers: [] })
  })
  const mesh = curbMesh(
    tileX,
    tileZ,
    r,
    undefined,
    (cut) => houseCuts(tileX, tileZ, cut),
    () => 0,
  )
  const vertices = Array.from(new Set(mesh.indices), (i) => mesh.positions.slice(i * 3, i * 3 + 3))
  for (const id of ids) {
    const { p, base, top } = b.find((item) => item.id === id)
    let doors = 0
    const shrubs = []
    const drives = []
    for (let i = 0; i < p.length; i++) {
      const [x, z] = p[i],
        [u, v] = p[(i + 1) % p.length]
      const w = wall(Math.hypot(u - x, v - z), base)
      w.dx = (u - x) / w.len
      w.dz = (v - z) / w.len
      w.yaw = Math.atan2(-w.dz, w.dx)
      w.pt = (a, h, out = 0) => [x + w.dx * a - w.dz * out, h, z + w.dz * a + w.dx * out]
      w.b.at = (a, c) => base + (a - x) * 0.02 - (c - z) * 0.03
      // Only the misregistered photo fronts should be replaced on this row.
      const mapped = row.has(id)
      const handled = houseFront(w, id, i, base - 2, top, mapped)
      if (mapped) {
        assert.equal(handled, i === 2, id)
        if (handled)
          assert.ok(
            w.faces.some(([k, c]) => k === 'flat' && c === row.get(id)),
            id,
          )
      }
      for (const [kind, color, a, , width] of w.faces) {
        if (kind !== 'flat' || color !== 0x332f30) continue
        doors++
        const [px, , pz] = w.pt(a + width / 2, 0)
        const dist = (c) => Math.hypot(px - c.x, pz - c.z)
        const cut = cuts.reduce((best, c) => (dist(c) < dist(best) ? c : best))
        cut.centers.push((px - cut.x) * cut.dx + (pz - cut.z) * cut.dz)
        drives.push({ px, pz, dx: w.dx, dz: w.dz })
      }
      for (const [kind, , x, , z, size] of w.faces) if (kind === 'crown') shrubs.push({ x, z, size })
    }
    for (const { px, pz, dx, dz } of drives) {
      for (const { x, z, size } of shrubs) {
        // Measure across the approach even when a shrub is on a neighboring bay.
        const depth = (z - pz) * dx - (x - px) * dz
        if (depth < 0) continue
        const side = Math.abs((x - px) * dx + (z - pz) * dz)
        assert.ok(side - size / 2 > 1, `Planting blocks the drive at ${id}`)
      }
    }
    assert.equal(doors, expectedDoors(id), id)
  }
  assert.equal(cuts.length, count)
  for (const { x, z, centers } of cuts) {
    assert.ok(centers.length > 0 && centers.length <= 2)
    assert.ok(Math.abs(centers.reduce((a, b) => a + b, 0) / centers.length) < 0.5)
    const landing = vertices.filter(([a, , b]) => Math.hypot(a - x, b - z) < 1.15)
    assert.ok(landing.length && landing.every(([, h]) => h === 0))
  }
}

test('A changed Eucalyptus edge facing away from the street falls back to the ordinary wall', () => {
  const w = wall(8.2, 50)
  w.dx = -1
  w.dz = 0
  assert.equal(houseFront(w, '0093322', 2, 48, 56, false), false)
  assert.deepEqual(w.faces, [])
})
