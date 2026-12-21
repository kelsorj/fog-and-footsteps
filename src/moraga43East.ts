import { type Batch, type Building, Wall } from './geometry'
import { arch, iron, ivory, panel, point, roundel, shrub, windowPane, type Part } from './houseDetails'
import { block, projection, stoop } from './surveyDetails'
import { portalSteps, type Access } from './portalSteps'
import { balcony, garageArch, roomRoof, streetShell } from './rowHouse'
import { driveway } from './forestView'
import { pairDrive, pairEntry, pairedRooms, quoins, type PairHouse } from './avenuePair'
import { stone } from './vicenteWest'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0134376', { anchor: -8727.4, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x8b2833,
    paint: 0xece8e5, roof: 'hip', eave: 30.11, peak: 31.41, door: 0.84, garage: 5.66, cut: 5.87, reach: 4.65,
    enamel: 0x802832, span: 2.53, width: 1.35, recess: 2.64 }],
  ['0146279', { anchor: -8738.13, count: 6, edge: 0, end: 3, outline: 'plain', project: 'right', trim: 0x517dab,
    paint: 0xe2e3e2, roof: 'gable', eave: 30.04, peak: 31.23, door: 0.84, garage: 5.19, cut: 5.21, reach: 5.42,
    enamel: 0x4b76a6, span: 2.48, width: 1.35, recess: 2.64 }],
  ['0139847', { anchor: -8728.97, count: 7, edge: 2, end: 6, outline: 'plain', project: 'right', trim: 0x594d45,
    paint: 0xdfd4bd, roof: 'hip', eave: 29.97, peak: 31.36, door: 0.84, garage: 5.72, cut: 4.91, reach: 5.21,
    enamel: 0x4f4940, span: 2.53, width: 1.35, recess: 2.64 }],
  ['0095347', { anchor: -8725.89, count: 6, edge: 2, end: 5, outline: 'plain', project: 'right', trim: 0xf4f0eb,
    paint: 0xe7e2d9, roof: 'hip', eave: 30.13, peak: 31.89, door: 1.22, garage: 5.07, cut: 3.64, reach: 5.96,
    enamel: 0xdddbd2, span: 2.51, width: 1.48, recess: 4.02 }],
  ['0135281', { anchor: -8730.33, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0x3b343b,
    paint: 0xafb0b4, roof: 'gable', eave: 29.81, peak: 31.54, door: 2.05, garage: 5.86, cut: 6.42, reach: 4.31,
    enamel: 0x464452, span: 2.57, width: 1.43, recess: 0.56 }],
  ['0143332', { anchor: -8732.34, count: 8, edge: 2, end: 7, outline: 'plain', project: 'left', trim: 0x282734,
    paint: 0xbabfa9, roof: 'hip', eave: 29.36, peak: 30.95, door: 4.31, garage: 1.83, cut: 1.81, reach: 4.45,
    enamel: 0x493f40, span: 2.48, width: 1.34, recess: 1.13 }],
  ['0143245', { anchor: -8733.19, count: 8, edge: 2, end: 7, outline: 'plain', project: 'left', trim: 0x31282d,
    paint: 0xd3aa77, roof: 'gable', eave: 29.22, peak: 30.72, door: 4.41, garage: 1.88, cut: 1.37, reach: 4.49,
    enamel: 0x413639, span: 2.51, width: 1.34, recess: 1.19 }],
  ['0143104', { anchor: -8733.95, count: 8, edge: 2, end: 7, outline: 'plain', project: 'left', trim: 0x343235,
    paint: 0x748078, roof: 'hip', eave: 29.09, peak: 30.38, door: 4.33, garage: 1.76, cut: 1.56, reach: 4.45,
    enamel: 0x35302f, span: 2.49, width: 1.34, recess: 1.15 }],
  ['0141147', { anchor: -8734.67, count: 8, edge: 2, end: 7, outline: 'plain', project: 'left', trim: 0xf1efe8,
    paint: 0xcfd7cc, roof: 'gable', eave: 28.95, peak: 30.46, door: 4.44, garage: 1.89, cut: 1.91, reach: 4.57,
    enamel: 0xecedeb, span: 2.56, width: 1.34, recess: 1.18 }],
  ['0144071', { anchor: -8735.49, count: 8, edge: 2, end: 7, outline: 'plain', project: 'left', trim: 0x3c3940,
    paint: 0xe9e6e1, roof: 'hip', eave: 28.81, peak: 30.03, door: 4.39, garage: 1.86, cut: 2.19, reach: 4.68,
    enamel: 0xe6e4e5, span: 2.55, width: 1.35, recess: 1.22 }],
  ['0141314', { anchor: -8736.21, count: 8, edge: 2, end: 7, outline: 'plain', project: 'left', trim: 0xe9e8e6,
    paint: 0x344877, roof: 'gable', eave: 28.69, peak: 30.11, door: 4.38, garage: 1.84, cut: 1.73, reach: 4.58,
    enamel: 0xe4e3d9, span: 2.47, width: 1.34, recess: 1.14 }],
  ['0137442', { anchor: -8737.04, count: 10, edge: 4, end: 9, outline: 'plain', project: 'left', trim: 0xf3f0eb,
    paint: 0xb6b8bc, roof: 'flat', eave: 28.67, peak: 29.61, door: 4.38, garage: 1.79, cut: 1.94, reach: 4.81,
    enamel: 0x868792, span: 2.45, width: 1.35, recess: 1.06 }],
  ['0066690', { anchor: -8737.9, count: 16, edge: 10, end: 15, outline: 'plain', project: 'left', trim: 0xedeae0,
    paint: 0xd3bda6, roof: 'hip', eave: 28.36, peak: 29.97, door: 4.38, garage: 1.83, cut: 1.53, reach: 4.53,
    enamel: 0xe8e4d8, span: 2.55, width: 1.34, recess: 1.24 }],
  ['0144014', { anchor: -8738.56, count: 8, edge: 2, end: 7, outline: 'plain', project: 'left', trim: 0xe2e0d2,
    paint: 0xacbfb1, roof: 'gable', eave: 28.41, peak: 29.88, door: 4.35, garage: 1.81, cut: 1.94, reach: 4.39,
    enamel: 0xa4b3aa, span: 2.53, width: 1.35, recess: 1.18 }],
  ['0141767', { anchor: -8739.4, count: 8, edge: 2, end: 7, outline: 'plain', project: 'left', trim: 0xe4ddce,
    paint: 0xcfc6b6, roof: 'hip', eave: 28.25, peak: 29.67, door: 4.35, garage: 1.82, cut: 2.25, reach: 4.39,
    enamel: 0xd2cfc1, span: 2.54, width: 1.34, recess: 1.2 }],
  ['0122143', { anchor: -8740.09, count: 10, edge: 4, end: 9, outline: 'plain', project: 'left', trim: 0xe4e2d8,
    paint: 0x8592ad, roof: 'flat', eave: 27.98, peak: 28.92, door: 4.27, garage: 1.82, cut: 2.47, reach: 4.18,
    enamel: 0xbcb7ba, span: 2.51, width: 1.34, recess: 1.28 }],
  ['0140352', { anchor: -8740.94, count: 8, edge: 2, end: 7, outline: 'plain', project: 'left', trim: 0xf5efe1,
    paint: 0xb0cbc7, roof: 'gable', eave: 27.93, peak: 29.23, door: 4.42, garage: 1.84, cut: 1.92, reach: 4.34,
    enamel: 0xebede6, span: 2.48, width: 1.35, recess: 1.11 }],
  ['0143094', { anchor: -8741.72, count: 8, edge: 2, end: 7, outline: 'plain', project: 'left', trim: 0xf2eae4,
    paint: 0xa99490, roof: 'hip', eave: 27.73, peak: 29.27, door: 4.29, garage: 1.79, cut: 2.18, reach: 4.19,
    enamel: 0xe2dddc, span: 2.49, width: 1.33, recess: 1.24 }],
  ['0132041', { anchor: -8752.6, count: 10, edge: 0, end: 5, outline: 'plain', project: 'left', trim: 0xe1dce0,
    paint: 0xb9acb7, roof: 'gable', eave: 27.76, peak: 29.22, door: 4.5, garage: 1.9, cut: 1.92, reach: 4.56,
    enamel: 0x474345, span: 2.53, width: 1.34, recess: 1.19 }],
  ['0122163', { anchor: -8741.24, count: 8, edge: 1, end: 6, outline: 'plain', project: 'right', trim: 0xeee8e1,
    paint: 0xe2dfdc, roof: 'hip', eave: 27.54, peak: 28.72, door: 3.64, garage: 6.21, cut: 5.93, reach: 4.76,
    enamel: 0x613f38, span: 2.52, width: 1.37, recess: 1.28 }],
  ['0123921', { anchor: -8742.32, count: 8, edge: 1, end: 6, outline: 'plain', project: 'right', trim: 0xe9e8d9,
    paint: 0xd1d2a8, roof: 'gable', eave: 27.35, peak: 28.75, door: 3.61, garage: 6.19, cut: 5.21, reach: 4.72,
    enamel: 0x736d51, span: 2.53, width: 1.36, recess: 1.18 }],
  ['0113105', { anchor: -8742.81, count: 8, edge: 1, outline: 'plain', project: 'left', trim: 0x171d2a,
    paint: 0x2f416b, roof: 'hip', eave: 27.12, peak: 28.44, door: 4.51, garage: 1.92, cut: 1.67, reach: 4.66,
    enamel: 0x242836, span: 2.54, width: 1.37, recess: 1.21 }],
  ['0141464', { anchor: -8726.6, count: 8, edge: 2, end: 7, outline: 'plain', project: 'right', trim: 0xd7cfc0,
    paint: 0x938059, roof: 'flat', eave: 30.28, peak: 31.06, door: 0.84, garage: 5.79, cut: 5.56, reach: 5.11,
    enamel: 0xbfb096, span: 2.58, width: 1.35, recess: 2.64 }],
])

const moraga = '0141464', red = '0134376', blue = '0146279', cream = '0139847', archTop = '0095347', crossed = '0135281'
const sage = '0143332', ochre = '0143245', pine = '0143104', celadon = '0141147', white = '0144071', marine = '0141314'
const gray = '0137442', sand = '0066690', mint = '0144014', buff = '0141767', slate = '0122143', aqua = '0140352'
const fence = '0143094', lilac = '0132041', rail = '0122163', lemon = '0123921', noriega = '0113105'

export const moraga43EastSite = (id: string) => homes.has(id)

// Four high entrances turn twice before reaching the door. Keep the three
// walking surfaces level at each turn, even on the sloping Moraga corner.
function cornerFlight(w: Wall, h: PairHouse, parts: Part[], corner: boolean, near: boolean, access?: Access) {
  const { door, width, recess = 0, paint, eave } = h
  const floor = eave - 2.74, top = floor - 1, bottom = top - 0.93
  const approach = 3.36, radius = width / 2, run = approach - door - width
  const color = corner ? 0x9b9894 : 0x913c32
  for (const [x, level] of [[door, top], [approach, bottom]]) {
    block(w, parts, x, width, width, width, floor - 3.73, level, paint)
    if (access) access.colliders.push(access.walker.box(...w.pt(x, level - 0.1, radius), width, 0.2, width, w.yaw))
  }
  const cross = new Wall(w.b, ...point(w, door + radius, width), ...point(w, door + radius, 0))
  portalSteps(cross, top, run, near, access, [0], color, bottom)
  portalSteps(panel(w, approach - radius, approach + radius, width), bottom, 1.59, near, access, [], color)
  const stair = panel(w, 0, w.len, -recess)
  portalSteps(panel(stair, door - radius, door + radius, 1.1), floor, recess - 1.1, near, access, [], color, top)
  if (access) access.colliders.push(access.walker.box(...stair.pt(door, floor - 0.1, 0.55), width, 0.2, 1.1, w.yaw))
  if (!near) return
  stair.ledge(paint, door, floor - 1.65, width, 3.3, 1.1, 0.55)
  stair.face('flat', iron, door - 0.54, floor, 1.08, 2.24, 0.059)
  windowPane(stair, door, floor + 0.82, 0.86, 1.23, 2, 0.091, iron)
  driveway(w, approach, approach, h.reach, 0xb7ab99, width)
  w.ledge(paint, door, top - 0.82, width + 0.23, 3.1, 0.16, width)
  for (let i = 0; i < 10; i++) {
    const t = (i + 0.5) / 10
    w.ledge(paint, door + radius + run * t, top - 0.82 - 0.93 * t, run / 10 + 0.01, 3.1, 0.16, width)
    for (const s of [-1, 1])
      w.ledge(paint, approach + s * (radius + 0.05), bottom - 0.16 - t * 0.94, 0.13, 1.71, 0.166, width + 1.59 * t)
  }
}

function raisedRooms(b: Batch, lot: Building, parts: Part[], h: PairHouse, tile: number) {
  const { door, width, paint, eave, recess = 0 } = h
  const w = streetShell(b, lot, parts, h)
  const main = projection(w, parts, w.len * 0.75, w.len / 2, eave - 2.89, eave, paint)
  const other = panel(w, 0, w.len / 2, 0)
  block(w, parts, door, width + 0.2, 0.12, recess + 0.24, eave - 0.31, eave, paint)
  roomRoof(main, parts, h, h.roof, tile, h.peak, 4.56)
  roomRoof(other, parts, h, h.roof === 'flat' ? 'flat' : 'slope', tile, h.peak - 0.46, 4.21)
  return { w, main, other }
}

function north(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean, access?: Access) {
  const { id } = lot
  const { trim, paint, eave, door, width, recess = 0 } = h
  const turn = id !== archTop && id !== crossed
  const tile = id === red ? 0x824234 : 0x514e4e
  // Leave the top of the stair open under its own roof.
  const { w, main, other } = id === crossed ? pairedRooms(b, lot, parts, h, tile) : raisedRooms(b, lot, parts, h, tile)
  if (turn) cornerFlight(w, h, parts, id === moraga, near, access)
  if (id === archTop) {
    stoop(panel(w, 0, w.len, -recess), door, width, 27.16, 4.41, near, access, 0x923f34)
    // The low return over the stair opening rises with the treads.
    const foot = b.at(...point(w, door, 1.49))
    for (const s of [-1, 1]) block(w, parts, door + s * 0.94, 0.35, 1.11, 1.24, foot - 0.41, foot + 3.58, paint)
    block(w, parts, door, 2.23, 1.11, 1.24, foot + 3.41, foot + 3.87, paint)
  }
  if (id === red) block(w, parts, w.len - 0.52, 0.79, -2.16, 0.91, eave - 0.1, h.peak + 0.46, paint)
  if (!near) return
  const x = main.len / 2
  pairDrive(w, h, id === moraga ? h.enamel : id === crossed ? 0xa9a6a4 : 0xdedbd1, id === moraga ? 3 : id === archTop || id === crossed ? 2 : 0)
  if (id === crossed) {
    pairEntry(w, h, 'bars')
    windowPane(other, other.len / 2, eave - 2.41, 2.36, 1.92, 2, 0.079, iron)
    balcony(other, 2.91, eave - 2.44, iron, true)
    for (const u of [0.31, 0.73, w.len / 2 - 0.73, w.len / 2 - 0.31])
      w.ledge(paint, u, eave - 3.26, 0.19, 0.72, 0.43, 0.23)
  } else if (id === archTop) {
    quoins(main, eave - 2.89, paint)
    w.ledge(iron, door, 28.24, 1.02, 2.17, 0.095, -recess + 0.04)
  } else {
    windowPane(other, 2.39, eave - 2.19, id === cream ? 0.39 : 1.04, 1.59, 1, 0.077, trim)
    if (id === moraga) {
      const side = new Wall(b, ...lot.p[1], ...lot.p[2])
      for (const u of [1.85, 4.64, 8.37]) windowPane(side, u, eave - 2.24, 1.35, 1.84, 2, 0.064, trim)
    }
  }
  if (id === cream) {
    for (const u of [x - 0.75, x + 0.75]) windowPane(main, u, eave - 2.46, 0.99, 2.06, 1, 0.082, trim)
  } else {
    windowPane(main, x, eave - 2.47, 2.57, 2.06, id === red ? 4 : 3, 0.071, trim)
    if (id === red || id === archTop) {
      arch(main, x, eave, 1.45, 0.08, 0.55, 0.137, trim, paint)
      main.ledge(trim, x, eave - 0.01, 3.49, 0.14, 0.22, 0.108)
      for (const y of id === red ? [0.63, 1.08, 1.51] : [0.54]) main.ledge(ivory, x, eave - 2.47 + y, 2.54, 0.055, 0.052, 0.157)
    }
    if (id === blue) {
      roundel(main, x, eave + 0.46, 0.24, 16, 0.11)
      balcony(main, 2.95, eave - 2.47, trim, false)
    }
    if (id === moraga) main.ledge(trim, x, eave - 0.14, 3.03, 0.14, 0.47, 0.21)
  }
  if (turn) {
    if (id === red || id === blue)
      for (const u of [h.garage - 1.43, h.garage + 1.43]) shrub(w, u, 0.61, 0.87)
    if (id === red || id === cream) {
      for (let i = -4; i <= 4; i++) w.ledge(iron, door + i * 0.135, eave - 1.41, 0.036, 2.54, 0.037, -1.41)
      for (const y of [0.31, 0.74, 1.71, 2.48]) w.ledge(iron, door, eave - y, width, 0.054, 0.059, -1.41)
    }
    if (id === blue) shrub(w, 1.31, 1.68, 0.98)
    if (id === red) {
      for (const sign of [-1, 1]) main.ledge(trim, x + sign * 1.29, eave - 1.34, 0.17, 2.53, 0.11, 0.172)
    }
  }
}

// The lilac house has a second pair of upper windows set behind the small
// roof over the stairs. The lower wing is still visible from the sidewalk.
function addition(low: Wall, h: PairHouse, parts: Part[], near: boolean) {
  const w = panel(low, -1.59, low.len, -2.93)
  const { paint, eave } = h
  const top = eave + 1.96
  block(w, parts, w.len / 2, w.len, 0, 6.05, eave - 1.17, top, paint)
  const l = panel(w, 0, 1.84, 0.14)
  roomRoof(l, parts, { ...h, eave: top }, 'gable', 0x535056, top + 0.71, 3)
  if (!near) return
  windowPane(w, 0.91, top - 1.99, 0.92, 1.43, 1, 0.074)
  windowPane(w, 2.94, top - 1.98, 1.82, 1.45, 2, 0.074)
}

function slatGate(w: Wall, parts: Part[], near: boolean) {
  const low = w.b.at(...point(w, w.len / 2, 0))
  parts.push({ p: [point(w, 0, 0), point(w, w.len, 0), point(w, w.len, -0.1), point(w, 0, -0.1)],
    base: low - 0.47, top: low + 1.1 })
  const wood = 0x776154
  for (const x of [0.04, 1.74, 3.11, w.len - 0.04]) w.ledge(wood, x, low + 0.49, 0.12, 1.31, 0.12, -0.07)
  if (!near) w.ledge(wood, w.len / 2, low + 0.51, w.len, 0.99, 0.07, 0)
  else for (let i = 0; i < 4; i++) w.ledge(wood, w.len / 2, low + 0.17 + i * 0.27, w.len, 0.19, 0.055, 0)
}

function split(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean, access?: Access) {
  const { id } = lot
  const { door, garage, eave, paint, trim, width, recess = 0 } = h
  const mirrored = h.project === 'right', dir = mirrored ? -1 : 1
  const floor = eave - 4.07, lower = eave - 1.17
  const w = streetShell(b, lot, parts, { ...h, eave: lower })
  const a = door - width / 2 - 0.08, z = door + width / 2 + 0.08
  const high = mirrored ? panel(w, z, w.len, 0) : panel(w, 0, a, 0)
  const low = mirrored ? panel(w, 0, a, 0) : panel(w, z, w.len, 0)
  const entry = panel(w, 0, w.len, -recess)
  const x = high.len / 2, u = low.len / 2
  const tile = [sand, rail, lemon, ochre].includes(id) ? 0x71493b : id === white ? 0x8b8580 : 0x504d4b
  const cap = panel(w, a - 0.09, z + 0.09, 0.72)
  block(high, parts, x, high.len, 0, 7.38, lower - 0.03, eave, paint)
  block(w, parts, door, z - a, 0.67, recess + 0.74, floor + 2.44, lower, paint)
  roomRoof(high, parts, h, h.roof, tile, h.peak, 4.32)
  const wing = mirrored ? panel(w, 0, z, 0) : panel(w, a, w.len, 0)
  roomRoof(wing, parts, { ...h, eave: lower }, h.roof === 'flat' ? 'flat' : 'slope', tile, eave - 0.19, 3.89)
  if (h.roof !== 'flat') roomRoof(cap, parts, { ...h, eave: lower }, 'hip', tile, lower + 0.51, 1.65)
  const step = [ochre, marine, lilac].includes(id) ? 0x59403a : id === celadon || id === fence ? 0xb2afa8 : 0x9f4037
  const run = 1.92
  stoop(entry, door, width, floor, run, near, access, step)
  if (id === lilac) addition(low, h, parts, near)
  if (id === fence) {
    slatGate(panel(w, 3.18, w.len, 4.07), parts, near)
    slatGate(new Wall(b, ...point(w, w.len, 4.07), ...point(w, w.len, 0)), parts, near)
  }
  if (id === noriega) {
    const side = new Wall(b, ...lot.p[2], ...lot.p[3])
    block(side, parts, 4.17, 0.87, 0.35, 1.01, floor - 1.87, h.peak + 0.26, paint)
    if (near) {
      windowPane(side, 1.82, floor + 0.21, 1.86, 2.06, 2, 0.07, trim)
      const rear = new Wall(b, ...lot.p[6], ...lot.p[7])
      for (const k of [1.58, 4.79]) windowPane(rear, k, floor + 0.36, 1.67, 1.77, 2, 0.071, trim)
    }
  }
  if (!near) return
  const lights = [sage, ochre, pine, marine, gray, lilac, lemon, noriega, slate, aqua].includes(id) ? 0 : id === white ? 3 : 2
  const path = id === slate ? 0xb76357 : id === ochre ? 0xc5b09b : 0xbab1a6
  const enamel = id === ochre || id === marine ? paint : id === rail ? ivory : id === gray || id === slate ? 0x838798
    : id === noriega ? 0x4c4f53 : id === lemon ? 0xb7b593 : id === aqua ? 0xbbcccc : h.enamel
  const ground = pairDrive(w, h, enamel, lights, path)
  driveway(w, door, door, h.reach, id === slate ? 0x8e9285 : path, width + 0.19)
  if (id === slate) {
    stone(w, 0, garage - h.span / 2, ground, ground + 2.96, false)
    stone(w, garage + h.span / 2, a, ground, ground + 2.96, false)
    stone(w, garage - h.span / 2, garage + h.span / 2, ground + 2.22, ground + 2.96, false)
    stone(w, z, w.len, ground, floor + 0.21, false)
  }
  if (id === rail || id === pine || id === lilac) {
    for (const side of [-1, 1]) shrub(w, garage + side * 1.51, 0.65, 0.92)
  }
  if (id === slate || id === lemon || id === lilac) {
    for (let j = 0; j < 9; j++) high.ledge(paint, x, eave - 2.53 + j * 0.32, high.len, 0.044, 0.05, 0.025)
    if (id === slate) for (let j = 0; j < 9; j++) low.ledge(paint, u, lower - 2.37 + j * 0.34, low.len, 0.045, 0.05, 0.025)
  }
  const wide = id === slate || id === lilac || id === fence || id === gray || id === buff
  const pane = wide ? 1.98 : id === rail ? 1.74 : 1.48
  const sash = [pine, ochre, sage, white].includes(id) ? iron : trim
  const glass = Math.min(low.len - 0.33, id === fence || id === lilac ? 1.81 : 2.09)
  windowPane(high, x, eave - 2.31, pane, 1.84, wide ? 3 : 2, 0.079, sash)
  windowPane(low, u, floor + 0.27, glass, 1.97, id === mint || id === slate ? 3 : 2, 0.091, sash)
  low.ledge(sash, u, floor + 0.73, glass, 0.071, 0.043, 0.168)
  if ([sage, ochre, rail, white].includes(id)) balcony(high, pane + 0.54, eave - 2.32, id === rail ? ivory : iron, false)
  if (id === sand || id === lemon || id === noriega) high.ledge(trim, x, eave - 1.81, pane, 0.062, 0.053, 0.143)
  if (id === pine || id === buff || id === fence) high.ledge(id === pine ? iron : paint, x, eave - 2.48, pane + 0.35, 0.14, 0.42, 0.19)
  if (h.roof === 'gable') {
    if (id === lemon) arch(high, x, eave, 0.35, 0.06, 0.37, 0.12, trim, iron)
    else for (let k = 0; k < 5; k++) high.ledge(trim, x, eave + 0.27 + k * 0.087, 0.26, 0.048, 0.054, 0.129)
  }
  const doorColor = [ochre, pine, aqua].includes(id) ? 0x62382d : id === mint || id === celadon ? 0x506254 : id === rail || id === fence ? ivory : 0x3d4045
  entry.face('flat', iron, door - 0.59, floor, 1.18, 2.24, 0.042)
  if (id === rail || id === ochre || id === sage || id === lilac || id === aqua || id === fence) {
    for (let i = 0; i < 3; i++) for (const dx of [-0.21, 0.21]) {
      entry.ledge(iron, door + dx, floor + 0.44 + i * 0.59, 0.36, 0.49, 0.024, 0.099)
      entry.ledge(doorColor, door + dx, floor + 0.44 + i * 0.59, 0.31, 0.44, 0.024, 0.12)
    }
  }
  entry.face('flat', doorColor, door - 0.54, floor, 1.08, 2.19, 0.08)
  entry.ledge(0xd0ae7c, door + 0.38, floor + 0.97, 0.069, 0.11, 0.085, 0.145)
  if ([sage, pine, sand, mint, buff, fence, lilac, rail, lemon].includes(id)) garageArch(panel(w, 0, w.len, 0.55), door, width, floor, paint)
  for (const sign of [-1, 1]) {
    const pos = door + sign * (width / 2 + 0.062)
    w.ledge(paint, pos, floor + 0.59, 0.148, 3.69, 0.69, 0.34)
    for (let j = 0; j < 7; j++) {
      const t = (j + 0.5) / 7
      entry.ledge(paint, pos, floor - 0.21 - t * (floor - ground), 0.16, 1.94, run / 7 + 0.008, 1.1 + t * run)
    }
  }
  if ([pine, gray, rail, mint, marine, aqua, buff, lilac, noriega].includes(id)) {
    const size = id === rail || id === gray ? 1.95 : id === lilac ? 1.59 : 0.79
    for (const k of [-0.45, 0.43]) shrub(low, u + k, 0.97, size)
    if (id === aqua || id === noriega) for (const v of [2.16, 3.13]) shrub(low, u + dir * 0.41, v, 0.71)
  }
}

export function moraga43East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const h = homes.get(lot.id), parts: Part[] = []
  if (!h || lot.p[0][0] !== h.anchor || lot.p.length !== h.count) return
  if ([moraga, red, blue, cream, archTop, crossed].includes(lot.id)) north(b, lot, parts, h, near, access)
  else split(b, lot, parts, h, near, access)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
