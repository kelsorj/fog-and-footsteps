import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'

const read = (file) => JSON.parse(readFileSync('public/world/' + file + '.json'))

test('Surveyed fronts keep their collision and roof profiles when approaching on foot', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  const { Batch, Elevation, Wall, contains } = await server.ssrLoadModule('/src/geometry.ts')
  const { streetFronts } = await server.ssrLoadModule('/src/streetFronts.ts')
  const { hillHome, hillDrives } = await server.ssrLoadModule('/src/universityHill.ts')
  const { balconyHome, balconyDrives } = await server.ssrLoadModule('/src/universityBalconies.ts')
  const { baconCornerHome, baconCornerDrives, vacantUniversityLot, universityFence } =
    await server.ssrLoadModule('/src/universityNorth.ts')
  const { southHome } = await server.ssrLoadModule('/src/universitySouth.ts')
  const { terraceHome, universityBarrier } = await server.ssrLoadModule('/src/universityTerrace.ts')
  const { universityHome, universityDrives } = await server.ssrLoadModule('/src/universityHomes.ts')
  const { harvardHome, harvardDrives } = await server.ssrLoadModule('/src/harvardHomes.ts')
  const { brookdaleHome, brookdaleOpenings } = await server.ssrLoadModule('/src/brookdaleHomes.ts')
  const { westernFronts } = await server.ssrLoadModule('/src/westernFronts.ts')
  const { bayviewFronts } = await server.ssrLoadModule('/src/bayviewFronts.ts')
  const { missionFronts } = await server.ssrLoadModule('/src/missionFronts.ts')
  const { noeFronts } = await server.ssrLoadModule('/src/noeFronts.ts')
  const { southernFronts } = await server.ssrLoadModule('/src/southernFronts.ts')
  const { mansellHome } = await server.ssrLoadModule('/src/mansellHomes.ts')
  const { miltonHome } = await server.ssrLoadModule('/src/miltonHomes.ts')
  const { measuredRoof } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const bytes = new Uint8Array(readFileSync('public/world/relief.bin'))
  const terrain = new Elevation(
    read('index').grid,
    Float32Array.from(new Int16Array(bytes.buffer), (x) => x / 100),
  )
  const { openingTiles } = await server.ssrLoadModule('/src/curbOpenings.ts')
  const cuts = openingTiles(new Uint32Array(new Uint8Array(readFileSync('public/world/curb-openings.bin')).buffer))
  const fronts = new Set()
  for (const tile of ['-11_34', '-11_35', '-5_31']) {
    const [tx, tz] = tile.split('_').map(Number)
    const words = cuts.get(tile)
    for (const lot of read(tile).b) {
      const opening = brookdaleOpenings(lot)
      if (!opening) continue
      const { edge, gateX, span, u, narrow, flats } = opening
      const face = new Wall(new Batch(terrain, {}), ...lot.p[edge], ...lot.p[(edge + 1) % lot.p.length])
      const gateHalf = narrow ? 0.875 : flats ? 0.61 : 0.72
      assert.ok(gateX > gateHalf && gateX + gateHalf < face.len, lot.id)
      assert.ok(u > span / 2 && u + span / 2 < face.len, lot.id)
      assert.ok(Math.abs(u - gateX) > span / 2 + gateHalf, lot.id)
      // Brookdale curves downhill. Test each garage in its own wall frame.
      let aligned = false
      for (let j = 0; j < words.length; j += 2) {
        const x = tx * 250 + ((words[j] & 65535) - 1000) / 100 - face.x
        const z = tz * 250 + ((words[j] >>> 16) - 1000) / 100 - face.z
        const v = z * face.dx - x * face.dz
        const half = (words[j + 1] >>> 16) / 200
        if (v > 0 && v < 10 && Math.abs(x * face.dx + z * face.dz - u) < half - 0.25) aligned = true
      }
      assert.ok(aligned, 'No curb cut at garage ' + lot.id)
      fronts.add(lot.id)
    }
  }
  assert.equal(fronts.size, 18)
  const { eucalyptusPorch, springfieldHouse } = await server.ssrLoadModule('/src/eucalyptus.ts')
  const { sideSteps, hasSideSteps } = await server.ssrLoadModule('/src/sideSteps.ts')
  const { measuredHeight } = await server.ssrLoadModule('/src/surveyLevels.ts')
  const sylvan = read('-31_22').b.filter(({ id }) => hasSideSteps(id))
  const eucalyptus = read('-32_22').b.filter(({ id }) => hasSideSteps(id))
  assert.equal(sylvan.length, 9)
  assert.equal(eucalyptus.length, 9)
  for (const lot of [...sylvan, ...eucalyptus]) {
    const batch = new Batch(terrain, {})
    const access = { walker: { box: (...args) => args }, colliders: [] }
    const top = lot.base + (measuredHeight(lot) ?? (lot.top - lot.base))
    const sides = lot.p.filter((a, edge) => {
      const b = lot.p[(edge + 1) % lot.p.length]
      const w = new Wall(batch, ...a, ...b)
      const changed = new Wall(batch, ...a, b[0] + w.dx, b[1] + w.dz)
      assert.equal(sideSteps(changed, lot.id, edge, lot.base, top, access), false)
      return sideSteps(w, lot.id, edge, lot.base, top, access)
    })
    assert.equal(sides.length, 1, lot.id)
    assert.equal(access.colliders.length, 2, lot.id)
    const [[x, y, z, width], [rx, ry, rz, span, , slope]] = access.colliders
    assert.ok(Math.abs(span - width) < 1e-8, lot.id)
    assert.ok(width > 1 && y > lot.base + 1.9 && y < top - 2, lot.id)
    assert.ok(slope > 4.1 && ry < y && !contains(lot.p, rx, rz), lot.id)
    assert.ok(!contains(lot.p, x, z), lot.id)
  }
  {
    const lot = read('-32_22').b.find(({ id }) => id === '0021146')
    const batch = new Batch(terrain, {})
    const access = { walker: { box: (...args) => args }, colliders: [] }
    const top = lot.base + (measuredHeight(lot) ?? (lot.top - lot.base))
    const wall = (i) => new Wall(batch, ...lot.p[i], ...lot.p[(i + 1) % lot.p.length])
    assert.equal(eucalyptusPorch(wall(5), lot.base, top, access), false)
    assert.equal(eucalyptusPorch(wall(6), lot.base, top, access), true)
    assert.equal(access.colliders.length, 2)
    const [[x, y, z, width], [rx, ry, rz, span, , slope]] = access.colliders
    assert.equal(width, 1.68)
    assert.ok(Math.abs(width - span) < 1e-8)
    assert.ok(slope > 2.21 && ry < y && y < top - 2)
    assert.ok(!contains(lot.p, x, z) && !contains(lot.p, rx, rz))
  }
  {
    const lot = read('-32_22').b.find(({ id }) => id === '0026635')
    const batch = new Batch(terrain, {})
    const parts = springfieldHouse(batch, lot, true)
    assert.deepEqual(parts, springfieldHouse(new Batch(terrain, {}), lot, false))
    assert.equal(springfieldHouse(batch, { ...lot, p: lot.p.slice(1) }, true), undefined)
    const w = new Wall(batch, ...lot.p[2], ...lot.p[3])
    const inside = (u, depth, height) => {
      const [x, , z] = w.pt(u, 0, -depth)
      return parts.some(({ p, base, top }) => base < height && height < top && contains(p, x, z))
    }
    assert.ok(inside(3.67, 2, 33) && !inside(3.67, 2, 37))
    assert.ok(inside(3.67, 7, 37) && inside(10, 2, 37))
  }
  const { sylvanEnd, sylvanDrives } = await server.ssrLoadModule('/src/sylvanEnds.ts')
  const ends = new Set(['0072248', '0032244', '0080561', '0030944', '0023808'])
  const approaches = []
  for (const z of [5250, 5500]) sylvanDrives(-7750, z, (...args) => approaches.push(args))
  assert.equal(approaches.length, 6)
  assert.deepEqual(approaches[0], approaches[1]) // Ocean crosses the seam.
  for (const lot of read('-31_22').b.filter(({ id }) => ends.has(id))) {
    const batch = new Batch(terrain, {})
    const access = { walker: { box: (...args) => args }, colliders: [] }
    const glass = [], quad = batch.quad.bind(batch)
    batch.quad = (key, colour, ...rest) => {
      if (colour === 0x304353) glass.push(rest.slice(0, 4))
      quad(key, colour, ...rest)
    }
    const parts = sylvanEnd(batch, lot, true, access)
    // No window is buried in the walls as they are drawn.
    assert.ok(glass.length > 1)
    for (const pane of glass) {
      const [x, y, z] = [0, 1, 2].map((k) => pane.reduce((sum, v) => sum + v[k], 0) / 4)
      assert.ok(!parts.some((part) => part.base < y && part.top > y && contains(part.p, x, z)), lot.id + ' ' + [x, y, z])
    }
    const far = sylvanEnd(new Batch(terrain, {}), lot, false)
    assert.deepEqual(far, parts)
    assert.equal(Math.max(...parts.map(({ top }) => top)), lot.base + measuredHeight(lot))
    const corner = lot.id === '0030944' || lot.id === '0023808'
    assert.equal(access.colliders.length, corner ? 2 : 0)
    for (const [x, y, z] of access.colliders)
      assert.ok(!parts.some((part) => part.base < y && contains(part.p, x, z)), lot.id)
    const edge = !corner ? 0 : lot.id === '0030944' ? 1 : 3
    const w = new Wall(batch, ...lot.p[edge], ...lot.p[(edge + 1) % lot.p.length])
    const [tx, , tz] = w.pt(!corner ? w.len / 2 : edge === 1 ? 3.48 : 17.6, 0)
    const paths = approaches.slice(1).filter(([[x, z]]) => Math.hypot(tx - x, tz - z) < 0.02)
    assert.equal(paths.length, 1, lot.id)
    const [[x, z], [u, v], width] = paths[0]
    assert.ok(Math.abs((u - x) * w.dx + (v - z) * w.dz) < 0.03 && (v - z) * w.dx > (u - x) * w.dz)
    assert.equal(width > 6, corner)
    assert.equal(sylvanEnd(batch, { ...lot, p: lot.p.slice(1) }, false), undefined)
    ends.delete(lot.id)
  }
  assert.equal(ends.size, 0)
  const { engine24, stationReturn, engineDrives } = await server.ssrLoadModule('/src/fireStations.ts')
  // Stations 11 and 39 front the next tile. The pier drive crosses a tile seam.
  const engineAprons = new Map()
  const collect = (a, b, width) => {
    assert.ok(width > 4 && width < 21)
    assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 26)
    engineAprons.set(a.join(), [a, b, width])
  }
  const sources = JSON.parse(readFileSync('public/audit/fire-stations.json'))
  for (const { tile } of sources.stations) {
    const [x, z] = tile.split('_').map(Number)
    for (let dx = -1; dx <= 1; dx++)
      for (let dz = -1; dz <= 1; dz++) engineDrives(250 * (x + dx), 250 * (z + dz), collect)
  }
  assert.equal(engineAprons.size, 26)
  for (const [a, b, width] of engineAprons.values()) {
    for (const [x, z] of [a, b]) {
      let found = false
      engineDrives(Math.floor(x / 250) * 250, Math.floor(z / 250) * 250, (p, q, span) => {
        if (p === a && q === b && span === width) found = true
      })
      assert.ok(found, a.join())
    }
  }
  const station = read('-14_15').b.find(lot => lot.id === '0008156')
  const block = new Batch(terrain, {})
  assert.equal(engine24(block, { ...station, p: station.p.slice(1) }, [], false), undefined)
  const [hall, annex] = engine24(block, station, [], false)
  const area = p => Math.abs(p.reduce((sum, [x, z], j) => {
    const [x2, z2] = p[(j + 1) % p.length]
    return sum + x * z2 - x2 * z
  }, 0)) / 2
  assert.ok(Math.abs(area(hall.p) + area(annex.p) - area(station.p)) < 0.01)
  assert.ok(hall.top > annex.top + 1.5)
  assert.equal(measuredRoof(station, -3450, 3818), hall.top)
  assert.equal(measuredRoof(station, -3450, 3825), annex.top)
  for (const [tile, id, side] of [
    ['-29_24', '0005268', 3],
    ['-20_15', '0005468', 1],
    ['-12_5', '0007777', 3],
    ['-9_23', '0010648', 7],
    ['-21_20', '0008101', 2],
    ['-27_15', '0010508', 11],
  ]) {
    const lot = read(tile).b.find(b => b.id === id)
    const wall = new Wall(block, ...lot.p[side], ...lot.p[side + 1])
    assert.equal(stationReturn(wall, lot, side, lot.base - 2, lot.top), true, id)
    assert.equal(stationReturn(wall, { ...lot, p: lot.p.slice(1) }, side, lot.base - 2, lot.top), false, id)
  }
  for (const surface of block.surfaces.values()) assert.ok(surface.xyz.every(Number.isFinite))
  for (const group of block.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
  const north = read('-7_29').b
  assert.deepEqual(north.filter(vacantUniversityLot).map(l => l.id).sort(), ['0142068', '0150774'])
  for (const lot of north.filter(vacantUniversityLot)) assert.equal(vacantUniversityLot({ ...lot, p: lot.p.slice(1) }), false)
  const fence = universityFence(new Batch(terrain, {}), true)
  assert.ok(contains(fence.p, -1540.415, 7357.685))
  assert.deepEqual(fence, universityFence(new Batch(terrain, {}), false))
  const hillAprons = new Set()
  hillDrives(read('-7_27').b, (at, curb, width, cut) => {
    assert.ok(width >= 3 && !cut)
    const depth = Math.hypot(at[0] - curb[0], at[1] - curb[1])
    assert.ok(depth > 1 && depth < 12, String(curb))
    hillAprons.add(curb.join())
  })
  assert.equal(hillAprons.size, 25)
  const balconyAprons = []
  balconyDrives(read('-7_28').b, (at, curb, width, cut) => {
    assert.ok(width >= 5 && !cut)
    assert.ok(Math.hypot(at[0] - curb[0], at[1] - curb[1]) < 8)
    balconyAprons.push(curb)
  })
  assert.equal(balconyAprons.length, 6)
  const nearBacon = []
  baconCornerDrives(north, (at, curb, width, cut) => {
    assert.ok(width > 3 && !cut)
    assert.ok(Math.hypot(at[0] - curb[0], at[1] - curb[1]) < 8)
    nearBacon.push(curb)
  })
  assert.equal(nearBacon.length, 12)
  assert.equal(nearBacon.filter(([x]) => x < -1550).length, 1)
  const rail = universityBarrier(new Batch(terrain, {}))
  assert.ok(contains(rail.p, -1466.255, 7747.38))
  assert.ok(!contains(rail.p, -1461.17, 7750.72))
  const across = ['-6_30', '-6_31'].map(tile => {
    const crossing = []
    universityDrives(read(tile).b, (at, curb, width, cut) => {
      if (curb[1] === 7750.72) crossing.push({ at, curb, width, cut })
    })
    return crossing
  })
  assert.equal(across[0].length, 1)
  assert.deepEqual(...across)
  const harvard = [
    ['-9_28', '0061786', 107.98],
    ['-9_28', '0112583', 107.99],
    ['-9_28', '0089325', 107.58],
    ['-9_29', '0113383', 103.98],
    ['-9_29', '0120565', 103.18],
    ['-9_29', '0139443', 102.16],
    ['-9_29', '0137040', 101.17],
    ['-9_29', '0137507', 99.83],
    ['-9_29', '0128452', 98.82],
    ['-9_29', '0059860', 97.59],
    ['-9_29', '0070133', 96.97],
    ['-9_29', '0130708', 92.98],
  ]
  const drives = new Set()
  universityDrives([...read('-6_30').b, ...read('-6_31').b], (at, curb, width, cut) => {
    const distance = Math.hypot(at[0] - curb[0], at[1] - curb[1])
    assert.ok(distance > 2 && distance < 5 && width >= 2.8)
    assert.equal(cut, curb[1] === 7569.18 || curb[1] === 7750.72)
    drives.add(curb[1])
  })
  assert.equal(drives.size, 42)
  const aprons = []
  for (const tile of ['-9_28', '-9_29'])
    harvardDrives(read(tile).b, (at, curb, width, cut) => {
      const distance = Math.hypot(at[0] - curb[0], at[1] - curb[1])
      assert.ok(distance > 2 && distance < 9 && width >= 3)
      aprons.push({ curb, cut })
    })
  assert.equal(aprons.length, harvard.length)
  assert.deepEqual(aprons.filter((a) => a.cut).map((a) => a.curb), [[-2074.03, 7363]])
  for (const [tile, id, top] of [
    ...harvard,
    ['-7_27', '0063009', 64.62],
    ['-7_27', '0061823', 64.65],
    ['-7_27', '0090757', 64.70],
    ['-7_27', '0082694', 64.79],
    ['-7_27', '0074736', 64.67],
    ['-7_27', '0078325', 64.62],
    ['-7_27', '0077672', 64.51],
    ['-7_27', '0075597', 64.38],
    ['-7_27', '0074271', 64.27],
    ['-7_27', '0077537', 64.16],
    ['-7_27', '0085667', 64.07],
    ['-7_27', '0071935', 63.72],
    ['-7_27', '0120572', 63.82],
    ['-7_27', '0093172', 63.18],
    ['-7_27', '0118519', 62.36],
    ['-7_27', '0050514', 61.51],
    ['-7_27', '0096437', 65.76],
    ['-7_27', '0035789', 66.05],
    ['-7_27', '0032616', 65.98],
    ['-7_27', '0045056', 66.98],
    ['-7_27', '0038865', 66.98],
    ['-7_27', '0037174', 67.35],
    ['-7_27', '0020383', 65.31],
    ['-7_27', '0057349', 64.46],
    ['-7_27', '0073588', 63.73],
    ['-7_28', '0038713', 63.1],
    ['-7_28', '0032298', 61.13],
    ['-7_28', '0026551', 61.2],
    ['-7_28', '0040026', 61.36],
    ['-7_28', '0055544', 61.41],
    ['-7_28', '0056020', 61.65],
    ['-7_28', '0059514', 63.21],
    ['-7_29', '0067541', 63.79],
    ['-7_29', '0110293', 63.35],
    ['-7_29', '0110084', 63.29],
    ['-7_29', '0108666', 63.13],
    ['-7_29', '0074005', 62.93],
    ['-7_29', '0069243', 62.79],
    ['-7_29', '0068587', 62.75],
    ['-7_29', '0074261', 62.68],
    ['-7_29', '0061243', 61.86],
    ['-7_29', '0058317', 62.42],
    ['-7_29', '0040535', 62.06],
    ['-7_29', '0055268', 62.21],
    ['-6_31', '0144328', 111.61],
    ['-6_31', '0145998', 112.62],
    ['-6_31', '0147384', 113.67],
    ['-6_31', '0146014', 114.71],
    ['-6_31', '0080756', 114.09],
    ['-6_31', '0076211', 114.76],
    ['-6_31', '0105264', 116.0],
    ['-6_31', '0125354', 117.02],
    ['-6_31', '0146568', 120.2],
    ['-6_31', '0143967', 120.68],
    ['-6_31', '0146329', 121.62],
    ['-6_31', '0145280', 122.49],
    ['-6_31', '0115103', 123.04],
    ['-6_31', '0121364', 123.66],
    ['-6_31', '0147756', 124.26],
    ['-6_30', '0029294', 97.08],
    ['-6_31', '0042870', 97.98],
    ['-6_31', '0043325', 99.26],
    ['-6_31', '0040518', 103.15],
    ['-6_31', '0034118', 105.35],
    ['-6_31', '0078739', 103.09],
    ['-6_31', '0133056', 107.14],
    ['-6_31', '0149295', 106.09],
    ['-6_31', '0150300', 107.36],
    ['-6_31', '0118977', 108.72],
    ['-6_30', '0129768', 58.56],
    ['-6_30', '0131160', 58.71],
    ['-6_30', '0127847', 58.67],
    ['-6_30', '0078539', 58.52],
    ['-6_30', '0128385', 59.33],
    ['-6_30', '0060568', 60.61],
    ['-6_30', '0128308', 62.42],
    ['-6_30', '0081364', 63.91],
    ['-6_30', '0131973', 65.61],
    ['-6_30', '0112732', 67.77],
    ['-6_30', '0125331', 69.58],
    ['-6_30', '0153547', 71.93],
    ['-6_30', '0132124', 73.84],
    ['-6_30', '0152408', 76.05],
    ['-6_30', '0115758', 77.41],
    ['1_30', '0002322', 12.52],
    ['-35_2', '0113108', 33.83],
    ['-35_2', '0112977', 33.65],
    ['-35_3', '0140408', 34.49],
    ['-21_31', '0126181', 107.68],
    ['-21_31', '0124772', 106.95],
    ['-21_31', '0130235', 106.34],
    ['-21_31', '0127900', 106.91],
    ['-21_31', '0129679', 105.86],
    ['-5_20', '0008453', 48.65],
    ['-4_22', '0002912', 22.92],
    ['-7_19', '0001380', 29.48],
    ['-3_30', '0008609', 26.1],
    ['-6_31', '0112784', 121.02],
    ['-6_31', '0107486', 120.64],
    ['-6_31', '0127825', 119.92],
    ['-6_31', '0124609', 119.08],
    ['-5_31', '0076537', 116.62],
    ['-5_31', '0083448', 117.42],
    ['-5_31', '0129726', 116.12],
    ['-5_31', '0103047', 117.43],
    ['-6_31', '0120577', 124.16],
    ['-5_31', '0013702', 112.46],
    ['-6_31', '0145569', 124.84],
    ['-6_30', '0129138', 58.25],
    ['-12_24', '0128790', 63.02],
    ['-12_24', '0148473', 64.92],
    ['-12_24', '0144689', 64.22],
    ['-12_24', '0143485', 64.77],
    ['-11_34', '0121346', 73.48],
    ['-11_34', '0121000', 73.44],
    ['-11_34', '0099249', 73.31],
    ['-11_34', '0106339', 73.33],
    ['-11_34', '0122545', 72.95],
    ['-11_34', '0119871', 72.41],
    ['-11_35', '0057077', 71.92],
    ['-11_35', '0127359', 71.15],
    ['-11_35', '0132146', 70.23],
    ['-11_35', '0092558', 69.27],
    ['-11_35', '0080769', 71.49],
    ['-11_35', '0103034', 68.06],
    ['-11_35', '0133031', 67.36],
    ['-11_35', '0136362', 66.68],
    ['-11_35', '0141033', 65.97],
    ['-11_35', '0144997', 65.4],
    ['-11_35', '0126862', 64.36],
    ['-5_31', '0149927', 106.93],
    ['-27_19', '0001578', 139.79],
    ['-27_19', '0006969', 115.47],
    ['-27_18', '0009941', 112.44],
    ['-24_27', '0028114', 91.94],
    ['-23_19', '0036192', 118.54],
    ['-19_18', '0003170', 201.96],
    ['1_24', '0000745', 31.92],
    ['1_25', '0007576', 29.32],
    ['1_25', '0038305', 35.06],
    ['-2_31', '0150248', 42.61],
    ['1_28', '0035489', 15.97],
    ['-8_18', '0014689', 47.25],
    ['-4_15', '0000320', 24.63],
    ['-7_17', '0006904', 33.78],
    ['-7_16', '0002718', 31.59],
    ['-2_13', '0010926', 28.65],
    ['-4_13', '0001110', 24.56],
    ['-12_16', '0007796', 82.1],
    ['-12_16', '0005487', 69.44],
    ['-13_16', '0025460', 81.31],
    ['-11_20', '0079152', 57.02],
    ['-14_17', '0146625', 118.23],
    ['-13_17', '0149305', 115.22],
    ['-13_17', '0152500', 113.91],
    ['-13_17', '0114823', 112.61],
    ['-13_17', '0149166', 116.43],
  ]) {
    const lot = read(tile).b.find((b) => b.id === id)
    const parts = []
    for (const near of [false, true]) {
      const b = new Batch(terrain, {})
      const build = (item) => streetFronts(b, item, near) ?? southernFronts(b, item, near, []) ??
        hillHome(b, item, near) ?? balconyHome(b, item, near) ?? baconCornerHome(b, item, near) ?? southHome(b, item, near) ?? terraceHome(b, item, near) ?? universityHome(b, item, near) ?? harvardHome(b, item, near) ?? brookdaleHome(b, item, near) ?? mansellHome(b, item, near) ??
        miltonHome(b, item, near) ?? noeFronts(b, item, near, []) ??
        missionFronts(b, item, near, []) ?? bayviewFronts(b, item, near, []) ?? westernFronts(b, item, near, [])
      assert.equal(build({ ...lot, p: lot.p.slice(0, -1) }), undefined)
      assert.equal(build({ ...lot, p: [[0, 0], ...lot.p.slice(1)] }), undefined)
      const sections = build(lot)
      assert.ok(sections.length > 1, id)
      if (tile === '-12_24') {
        // Roof caps change the camera height without closing the stairway.
        assert.equal(lot.top, top)
        assert.ok(sections.every((part) => part.top < top))
        const [a, b] = id === '0143485' ? [6, 7] : [0, 5]
        const x = (lot.p[a][0] + lot.p[b][0]) / 2, z = (lot.p[a][1] + lot.p[b][1]) / 2
        const dx = lot.p[b][0] - lot.p[a][0], dz = lot.p[b][1] - lot.p[a][1]
        assert.equal(measuredRoof(lot, x + dz / 2, z - dx / 2), top)
      } else assert.ok(Math.abs(Math.max(...sections.map((part) => part.top)) - top) < 0.001, id)
      for (const group of b.surfaces.values()) assert.ok(group.xyz.every(Number.isFinite))
      for (const group of b.instances.values()) assert.ok(group.matrices.every(Number.isFinite))
      for (const part of sections) assert.ok(part.top > part.base)
      parts.push(sections)
      const check = (edge, u, d, y) => {
        const w = new Wall(b, ...lot.p[edge], ...lot.p[edge + 1])
        const [x, , z] = w.pt(u, 0, -d)
        assert.ok(Math.abs(measuredRoof(lot, x, z) - y) < 0.001, id + ' at ' + u + ',' + d)
      }
      if (id === '0080769') {
        check(2, 4, 2, 68.57)
        check(2, 4, 9, 71.49)
      }
      if (id === '0114823') {
        check(3, 2, 0.4, 108.27)
        check(3, 3, 3, 112.61)
      }
      if (id === '0001578') {
        check(14, -2.82, -1.67, 139.79)
        check(14, 6, 10, 123.05)
        check(14, 38, -3, 107.77)
      }
      if (id === '0003170') {
        check(18, -7.09, 0.115, 201.96)
        check(18, 6, 6.32, 192.58)
        check(18, 6, -1.1, 184.92)
      }
      if (id === '0028114') {
        check(6, 11.52, 4, 91.94)
        check(6, 9.29, -4.83, lot.base)
      }
      if (id === '0000745') {
        check(25, 1, 1.49, 31.92)
        check(25, 5, 3, 29.2)
        check(25, 10, 11, 25.36)
        // The overhead classroom must not enclose the forecourt below it.
        const at = new Wall(b, ...lot.p[25], ...lot.p[26])
        const [x, , z] = at.pt(5, 19, -3)
        assert.ok(!sections.some(part => part.base <= 19 && part.top > 19 && contains(part.p, x, z)))
      }
      if (id === '0007576') {
        check(7, 2, 1, 25.1)
        check(7, 9.5, 11, 29.32)
      }
      if (id === '0038305') check(0, 2.37, -0.4, 33.83)
      if (id === '0150248') {
        check(1, 3.3, 4, 42.61)
        check(1, 0.15, 4, 40.86)
      }
      if (id === '0014689') {
        check(4, 1.35, 0.8, 47.25)
        check(4, 6, 7, 42.06)
        check(4, 10.62, 0.8, 38.76)
        check(4, 6, -1, lot.base)
      }
      if (id === '0000320') {
        check(33, 3, -3.15, 17.54)
        check(33, 3, -4, lot.base)
      }
      if (id === '0006904') {
        check(0, 17.41, 3.1, 33.78)
        check(0, 6, 1, 30.77)
        check(0, 6, 9, 28.51)
      }
      if (id === '0007796') {
        check(1, 10, 8, 82.1)
        check(1, 10, -2, lot.base)
        check(1, 2, -2, 69.75)
      }
      if (id === '0005487') {
        check(0, 11, 0.07, 69.44)
        check(0, 11, 8, 67.49)
        check(0, 11, -1, 64.59)
      }
      if (id === '0002322') {
        check(2, 17.7, 14, 12.52)
        check(2, 37, 10, 10.25)
        check(2, 37, 28, lot.base)
      }
      if (id === '0113108') {
        check(6, 1.5, 1.8, 29.26)
        check(6, 1.5, 5, 33.01)
        check(6, 1.5, 0, lot.base)
      }
      if (id === '0008453') {
        check(2, 1.5, 1, 48.65)
        check(2, 1.5, 12, 44.1)
        check(2, 1.5, -1, lot.base)
      }
      if (id === '0002912') check(2, 7.66, 15, 22.92)
      if (id === '0112784') {
        check(6, 5.69, 1.1, 121.02)
        check(6, 1.5, 1.1, 120.18)
        check(6, 5.69, -1, lot.base)
      }
      if (id === '0127825') {
        check(6, 3.2, 1.45, 119.92)
        check(6, 3.2, 6, 118.96)
      }
      if (id === '0145569') check(1, 3.8, -0.29, 124.7)
      if (id === '0145280') check(2, 4, -0.3, 122.35)
      if (id === '0069243') {
        const w = new Wall(b, ...lot.p[0], ...lot.p[1])
        for (const [d, closed] of [[2, false], [5.5, true]]) {
          const [x, , z] = w.pt(3, 0, -d)
          assert.equal(sections.some(part => part.base < 58.7 && contains(part.p, x, z)), closed)
        }
      }
      if (id === '0076211') {
        const [x, , z] = new Wall(b, ...lot.p[6], ...lot.p[7]).pt(1.43, 0, 2.31)
        assert.ok(sections.some(part => contains(part.p, x, z)))
        check(6, 3.52, -2.31, lot.base)
      }
      if (id === '0133056') {
        check(0, 1.91, 2, 107.14)
        check(0, 5.6, 2, 104.72)
      }
      if (id === '0034118') {
        check(0, 3.8, 1, 101.79)
        check(0, 3.8, 7, 105.11)
      }
      if (id === '0040518') {
        check(0, 3.85, 0.5, 100.42)
        check(0, 3.85, 8, 103.15)
      }
      if (id === '0129138') {
        check(1, 5.34, 1, 58.25)
        check(1, 5.34, 4, 58.12)
      }
      if (id === '0001380') check(7, 9.3, 15, 29.48)
      if (id === '0008609') {
        check(0, 3, -0.4, 23.41)
        check(0, 3, -1, lot.base)
        check(2, 3, 1, 26.1)
      }
    }
    assert.deepEqual(parts[0], parts[1], id)
  }
})
