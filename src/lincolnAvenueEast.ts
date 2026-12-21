import { type Batch, type Building, Wall } from './geometry'
import { arch, bay, garage, iron, ivory, panel, paneled, point, roundel, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, gate, projection, sign, stoop } from './surveyDetails'
import { driveway } from './forestView'
import { avenueSteps, balcony, rowHouse, roomRoof, shortHip, type AvenueHouse as House } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { saddle } from './escondido'
import { portalSteps, type Access } from './portalSteps'

const homes = new Map<string, House & { end?: number }>([
  ['0114826', { anchor: -8438.45, count: 12, edge: 4, end: 8, outline: 'plain', trim: 0x812c2e,
    paint: 0xece7db, roof: 'flat', eave: 39.04, peak: 39.21, door: -.74, garage: 6.32, cut: 7.04, reach: 4.54,
    enamel: 0xeee3d5, span: 4.75, width: 1.38, recess: 4.45 }],
  ['0121613', { anchor: -8438.99, count: 8, edge: 5, outline: 'plain', trim: 0xfffaf4,
    paint: 0x969ba4, roof: 'hip', eave: 35.96, peak: 36.96, door: -.74, garage: 4.40, cut: 4.14, reach: 3.79,
    enamel: 0xd9d8d5, span: 2.46, width: 1.3, recess: 3.61 }],
  ['0130807', { anchor: -8437.27, count: 4, edge: 2, outline: 'plain', trim: 0xf3efe9,
    paint: 0xc7bbc1, roof: 'flat', eave: 39.44, peak: 39.97, door: 6.67, garage: 1.55, cut: 3.54, reach: 5.19,
    enamel: 0xb29d97, span: 2.31, width: 1.3, recess: 0 }],
  ['0127802', { anchor: -8438.55, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0x6c6c68,
    paint: 0xcbbaa9, roof: 'flat', eave: 36.23, peak: 36.52, door: 1.97, garage: 5.16, cut: 5.08, reach: 5.3,
    enamel: 0xcbb9a8, span: 2.1, width: 1.34, recess: 0 }],
  ['0131154', { anchor: -8450.46, count: 8, edge: 0, end: 3, outline: 'plain', trim: 0xeee9df,
    paint: 0xefece6, roof: 'steps', eave: 36.44, peak: 37.23, door: 1.01, garage: 6.36, cut: 5.06, reach: 6.19,
    enamel: 0xede7dc, span: 2.53, width: 1.24, recess: 0 }],
  ['0049401', { anchor: -8450.07, count: 12, edge: 0, end: 5, outline: 'plain', trim: 0x987461,
    paint: 0xcf8c76, roof: 'gable', eave: 38.94, peak: 40.4, door: 2.19, garage: 5.36, cut: 5.34, reach: 6.35,
    enamel: 0xb47161, span: 3.42, width: 1.54, recess: 0 }],
  ['0085261', { anchor: -8447.92, count: 8, edge: 2, outline: 'plain', trim: 0x30374a,
    paint: 0xe9e2d9, roof: 'hip', eave: 35.57, peak: 36.46, door: -.61, garage: 2.99, cut: 2.99, reach: 6.28,
    enamel: 0x394359, span: 2.65, width: 1.15, recess: 2.92 }],
  ['0044133', { anchor: -8444.32, count: 19, edge: 14, end: 18, outline: 'plain', trim: 0xf1ede3,
    paint: 0xe8e1d7, roof: 'flat', eave: 38.6, peak: 38.74, door: 1.17, garage: 4.65, cut: 4.25, reach: 7.12,
    enamel: 0xe5e0d8, span: 4.32, width: 1.44, recess: 0 }],
  ['0150687', { anchor: -8454.51, count: 4, edge: 0, outline: 'plain', trim: 0x4d5460,
    paint: 0x56657a, roof: 'gable', eave: 35.82, peak: 38.13, door: 2.06, garage: 4.92, cut: 2.88, reach: 13.48,
    enamel: 0x434755, span: 2.42, width: 1.46, recess: 0 }],
  ['0148102', { anchor: -8443.79, count: 8, edge: 2, end: 7, outline: 'plain', trim: 0xf2ede1,
    paint: 0x6e5c51, roof: 'gable', eave: 36.57, peak: 39.23, door: 1.93, garage: 5.23, cut: 5.09, reach: 6.5,
    enamel: 0x393136, span: 2.31, width: 1.88, recess: 0 }],
  ['0118215', { anchor: -8440.65, count: 4, edge: 2, outline: 'plain', trim: 0xefefde,
    paint: 0x57493e, roof: 'gable', eave: 35.28, peak: 38.44, door: 5.67, garage: 2.07, cut: 1.93, reach: 6.36,
    enamel: 0x443831, span: 2.56, width: 1.57, recess: 0 }],
  ['0054872', { anchor: -8454.9, count: 8, edge: 0, outline: 'plain', trim: 0x555967,
    paint: 0xe4e2de, roof: 'gable', eave: 34.96, peak: 37.19, door: 6.55, garage: 1.75, cut: 1.12, reach: 6.5,
    enamel: 0xe7e5dd, span: 2.37, width: 1.42, recess: 0 }],
  ['0120093', { anchor: -8457.41, count: 11, edge: 0, end: 4, outline: 'plain', trim: 0xf3e9dc,
    paint: 0xe9e2d8, roof: 'steps', eave: 35.44, peak: 35.7, door: 1.1, garage: 5.14, cut: 3.25, reach: 6.04,
    enamel: 0xd1afa0, span: 2.13, width: 1.43, recess: 0 }],
  ['0120926', { anchor: -8446.43, count: 8, edge: 4, end: 7, outline: 'plain', trim: 0xe6e2de,
    paint: 0x65728a, roof: 'steps', eave: 35.75, peak: 36.22, door: 1.14, garage: 5.37, cut: 5.49, reach: 7.33,
    enamel: 0x495873, span: 2.37, width: 1.51, recess: 0 }],
  ['0134962', { anchor: -8447.56, count: 11, edge: 6, end: 10, outline: 'plain', trim: 0xf6f2e7,
    paint: 0xc8b482, roof: 'steps', eave: 35.82, peak: 36.14, door: .91, garage: 4.68, cut: 4.91, reach: 7.46,
    enamel: 0xc7bdad, span: 2.25, width: 1.32, recess: 0 }],
  ['0126672', { anchor: -8457.02, count: 11, edge: 0, end: 2, outline: 'plain', trim: 0xeae6dc,
    paint: 0xaaa7b2, roof: 'steps', eave: 36.14, peak: 36.64, door: 1.16, garage: 5.75, cut: 5.31, reach: 7.19,
    enamel: 0xbab2a6, span: 2.33, width: 1.29, recess: 0 }],
  ['0101546', { anchor: -8458.02, count: 8, edge: 0, outline: 'plain', trim: 0x93b69d,
    paint: 0xe4e7de, roof: 'hip', eave: 35.74, peak: 36.68, door: 1.86, garage: 5.21, cut: 4.25, reach: 7.37,
    enamel: 0xd7e1d2, span: 2.37, width: 1.01, recess: 0 }],
  ['0130385', { anchor: -8458.7, count: 13, edge: 0, end: 2, outline: 'plain', trim: 0x663e43,
    paint: 0xebe6e3, roof: 'steps', eave: 35.91, peak: 36.21, door: 1.14, garage: 5.36, cut: 4.98, reach: 7.29,
    enamel: 0x51413e, span: 2.49, width: 1.44, recess: 0 }],
  ['0099612', { anchor: -8459.01, count: 15, edge: 0, end: 4, outline: 'plain', trim: 0xffe8c2,
    paint: 0xd6aa51, roof: 'hip', eave: 36.23, peak: 36.81, door: 2.74, garage: 5.69, cut: 5.92, reach: 7.3,
    enamel: 0xa7824b, span: 2.53, width: 1.42, recess: 0 }],
  ['0101148', { anchor: -8444.38, count: 7, edge: 1, end: 5, outline: 'plain', trim: 0xe8e2d2,
    paint: 0xc7b5a4, roof: 'steps', eave: 36.36, peak: 36.97, door: 2.65, garage: 5.5, cut: 5.85, reach: 7.34,
    enamel: 0xac9485, span: 2.39, width: 1.43, recess: 0 }],
  ['0116292', { anchor: -8446.24, count: 8, edge: 1, outline: 'plain', trim: 0x9e9e83,
    paint: 0xe1dfb8, roof: 'flat', eave: 38.82, peak: 39.09, door: 1.33, garage: 3.61, cut: 4.97, reach: 6.97,
    enamel: 0xd4d2ab, span: 2.36, width: 1.43, recess: 0 }],
  ['0018308', { anchor: -8436.23, count: 9, edge: 1, end: 5, outline: 'plain', trim: 0xdedacf,
    paint: 0xa1a587, roof: 'flat', eave: 34.97, peak: 35.45, door: 8.68, garage: 0, cut: 0, reach: 5.91,
    enamel: 0x857962, span: 0, width: 1.94, recess: 0 }],
])

export const lincolnAvenueEastSite = (id: string) => homes.has(id)

function drive(w: Wall, h: House, fan = false, lights = 0, x = h.garage) {
  const { span, enamel } = h, y = w.b.at(...point(w, x, 0))
  driveway(w, x, h.cut, h.reach, 0xb6afa4, span + 0.31)
  paneled(w, x, span, y, enamel, enamel)
  if (fan) {
    const count = span > 3 ? 4 : 2
    for (let j = 0; j < count; j++)
      arch(w, x + ((j + 0.5) / count - 0.5) * span, y + 1.72, span * 0.423 / count, 0.1, 0.19, 0.14, enamel, iron)
  }
  if (lights) windowPane(w, x, y + 1.47, span - 0.17, 0.39, lights, 0.13, enamel)
}

function bow(w: Wall, parts: Part[], near: boolean, x: number, span: number, y: number, top: number,
  paint: number, trim: number, tiers = 1, narrow = false) {
  const a = span / 2, b = a * 0.55
  const walls = bay(w, [[x - a, -0.04], [x - a, 0.08], [x - b, 0.89], [x + b, 0.89],
    [x + a, 0.08], [x + a, -0.04]], y, top, paint, parts).slice(1, 4)
  for (const r of walls) {
    r.ledge(trim, r.len / 2, top - 0.05, r.len + 0.094, 0.11, 0.15, 0.051)
    if (near) for (let j = 0; j < tiers; j++)
      windowPane(r, r.len / 2, y + j * (top - y) / tiers + 0.62, r.len - 0.22, narrow ? 1.49 : 1.81,
        r.len > 1.71 ? 2 : 1, 0.071, trim)
  }
  return walls[1]
}

function siding(w: Wall, from: number, to: number, color: number, step = 0.178) {
  for (let y = from; y < to; y += step) w.ledge(color, w.len / 2, y, w.len, 0.018, 0.028, 0.009)
}

// Two corner entries beside the garage plane, plus the narrow navy bungalow stair.
function outside(w: Wall, parts: Part[], id: string, h: House, near: boolean, access?: Access) {
  const { eave, paint, trim = ivory, recess = 0, door, width = 1.21 } = h
  const corner = id === '0114826', gray = id === '0121613'
  const floor = corner ? 32.77 : gray ? 32.57 : 32.46
  const back = panel(w, 0, w.len, -recess)
  block(back, parts, door, width, 0, 1.24, floor - 3.47, floor + 2.59, paint)
  avenueSteps(back, h, floor, corner ? 3.7 : 3.36, recess, near, access, -1, corner ? 0x85463e : 0x747584)
  if (corner) {
    roomRoof(w, parts, h, 'flat')
    const red = bow(w, parts, near, 6.71, 2.97, 33.57, 35.95, trim, trim, 1, true)
    shortHip(panel(w, 5.15, 8.28, 0.91), parts, { ...h, eave: 35.95, peak: 36.42 })
    const top = projection(w, parts, 3.65, 6.98, 36.52, eave, paint)
    if (near) {
      windowPane(top, 3.41, 36.97, 4.11, 1.52, 4, 0.062, trim)
      windowPane(w, 1.95, 33.79, 2.99, 1.69, 4, 0.06, trim)
      windowPane(w, 1.93, 31.24, 0.94, 1.26, 2, 0.06, trim)
      for (const s of [-1, 1]) red.ledge(ivory, red.len / 2 + s * 0.63, 33.32, 0.17, 0.52, 0.89, -0.47)
      shrub(w, 1.17, 0.79, 1.74)
    }
  } else {
    shortHip(w, parts, h)
    if (gray) {
      bow(w, parts, near, 4.45, 3.06, 33.46, 35.97, paint, ivory, 1, true)
      roomRoof(panel(w, 7.47, w.len, 0.14), parts, h, 'gable', 0x655d54)
      if (near) {
        windowPane(w, 1.12, 33.71, 1.62, 1.71, 2)
        windowPane(w, 8.51, 33.64, 2.75, 1.71, 3)
        windowPane(w, 8.94, 31.03, 1.19, 1.21, 6)
      }
    } else if (near) {
      w.face('flat', trim, 0, floor - 3, w.len, 3, 0.014)
      siding(w, floor, eave, 0xb3aca2)
      for (const x of [0.92, 2.92, 4.95]) windowPane(w, x, 33.3, x === 2.92 ? 1.62 : 1.15, 1.76, 2, 0.058, trim)
      for (let i = 0; i < 7; i++) w.ledge(trim, 0.19 + i * 0.91, eave - 0.1, 0.11, 0.21, 0.52, 0.24)
    }
  }
  if (near) drive(w, h, false, corner ? 4 : gray ? 2 : 0)
}

// The return walls are as important as the stair faces here. The entrance is
// reached from the driveway, turning left along the front and then inward.
function across(w: Wall, parts: Part[], h: House, floor: number, near: boolean, access?: Access) {
  const end = h.door + 0.63, right = Math.max(end + 3.09, h.garage - h.span / 2 - 0.08)
  const run = right - end
  // Keep headroom at the two low bays where the flight starts in front of the glass.
  const offset = h.garage < 5.2 ? 1.02 : 0
  const depth = offset + 1.46
  block(w, parts, h.door, 1.26, depth, depth + 0.01, floor - 3.62, floor, h.paint)
  if (access) access.colliders.push(access.walker.box(...w.pt(h.door, floor - 0.1, depth / 2), 1.26, 0.2, depth, w.yaw))
  const flight = new Wall(w.b, ...point(w, end, depth), ...point(w, end, offset + 0.01))
  portalSteps(flight, floor, run, near, access, [0], 0xa56556)
  const start = w.b.at(...point(w, right, depth))
  for (let j = 0; j < 18; j++) {
    const height = (floor - start) * (1 - j / 18) + 1.08
    w.ledge(h.paint, end + (j + 0.5) * run / 18, start + height / 2 - 0.17, run / 18 + 0.014, height, 0.154, depth)
  }
  w.ledge(h.paint, h.door, floor + 0.44, 1.26, 0.9, 0.16, depth)
}

function flats(w: Wall, parts: Part[], h: House, id: string, near: boolean, access?: Access) {
  const { eave, paint, trim = ivory, door } = h
  const brick = id === '0044133', pink = id === '0130807'
  if (id === '0049401') {
    roomRoof(w, parts, h, 'gable', 0x655657)
    const floor = 32.51
    avenueSteps(w, h, floor, 3.74, 0, near, access, -1, 0x807874)
    bow(w, parts, near, 5.37, 3.33, floor + 0.33, 35.35, paint, trim, 1, true)
    if (!near) return
    siding(w, floor, eave, 0x965e52)
    windowPane(w, 0.81, 32.94, 1.13, 1.87, 1, 0.061)
    for (const x of [2.67, 4.93]) windowPane(w, x, 36.29, 2.06, 1.67, 2, 0.042)
    w.ledge(trim, w.len / 2, 35.62, w.len, 0.27, 1.24, 0.51)
    drive(w, h, true)
    return
  }
  roomRoof(w, parts, h, 'flat')
  const y = eave - 6.09
  if (brick) {
    for (const x of [1.87, 5.72]) bow(w, parts, near, x, 3.23, y, eave, paint, 0xdfd9cf, 2)
    if (!near) return
    w.face('brick', 0x995e48, 0, y - 3.61, w.len, 3.61, 0.018)
    drive(w, h, false, 4)
  } else {
    const a = pink ? 3.85 : 0, b = pink ? w.len : 3.89
    const r = projection(w, parts, (a + b) / 2, b - a, y, eave, paint)
    const other = panel(w, pink ? 0 : b, pink ? a : w.len, 0)
    if (!near) return
    for (const z of [y + 0.67, y + 3.65]) {
      windowPane(r, r.len / 2, z, pink ? 1.94 : 3.39, 1.79, pink ? 2 : 4)
      windowPane(other, other.len / 2, z, pink ? 2.34 : 1.81, 1.79, 2)
    }
    if (pink) {
      for (const u of [0.26, r.len - 0.26]) for (let j = 0; j < 10; j++)
        r.ledge(ivory, u, y + 0.45 + j * 0.6, 0.51, 0.34, 0.13, 0.06)
    } else balcony(r, 3.65, y + 0.24, trim, false)
    drive(w, h, !pink)
    drive(w, h, !pink, 0, h.garage + 2.69)
  }
  if (!pink && !brick) arch(w, door, y - 2.81, 0.81, 1.87, 0.41, 0.034, paint, iron)
  gate(w, door, h.width!, 0x48433e, true)
}

function gables(w: Wall, parts: Part[], id: string, h: House, near: boolean, access?: Access) {
  const { eave, peak, paint, door, trim = ivory } = h
  roomRoof(w, parts, h, 'gable')
  if (id === '0150687') {
    if (!near) return
    siding(w, eave - 2.91, eave, 0x343c49)
    windowPane(w, 0.63, eave - 4.86, 1.14, 1.39, 3, 0.04)
    windowPane(w, 3.75, eave - 2.61, 2.32, 1.99, 2, 0.056)
    gate(w, door, h.width!, iron, true)
    drive(w, h)
    return
  }
  const white = id === '0054872', porch = id === '0148102'
  const y = white ? 32.08 : porch ? 32.41 : 32.19
  const x = porch ? 5.05 : 2.54
  stoop(w, door, h.width!, y, 3.68, near, access, white ? 0x828389 : 0x383435)
  const front = projection(w, parts, x, porch ? 3.26 : 3.29, y, eave - 0.14, paint)
  if (!near) return
  siding(w, y, eave, white ? 0xa29b90 : 0x40322a, white ? 0.131 : 0.214)
  for (const s of [-1, 1]) {
    const u = door + s * h.width! / 2, end = w.b.at(...point(w, u, 4.78))
    w.b.rod(trim, w.pt(u, y + 0.89, 1.1), w.pt(u, end + 0.94, 4.78), 0.071)
    for (let i = 0; i < 13; i++)
      w.b.post(trim, ...w.pt(u, y + (end - y) * i / 12, 1.1 + 3.68 * i / 12), 0.91, 0.044)
    w.ledge(trim, u, y + 0.91, 0.071, 0.064, 1.14, 0.55)
    if (porch) w.ledge(ivory, u, y + 1.39, 0.17, 2.78, 0.18, 1.06)
  }
  w.face('flat', iron, door - 0.52, y, 1.04, 2.29, 0.073)
  windowPane(front, front.len / 2, y + 0.55, 2.58, 1.72, 3, 0.055, ivory)
  if (white) {
    roundel(w, w.len / 2, peak - 1.28, 0.41, 8, 0.16)
    roundel(w, 4.89, y + 1.89, 0.28, 8, 0.12)
    for (const x of [4.11, 5.17]) windowPane(w, x, y - 1.49, 0.78, 0.83, 1, 0.087, 0x884636)
    garage(w, h.garage, y - 2.37, h.span, h.enamel, false)
    driveway(w, h.garage, h.cut, h.reach, 0xb3aea4, h.span + 0.3)
  } else {
    windowPane(w, w.len / 2, eave + 0.22, porch ? 2.47 : 1.61, 1.42, porch ? 3 : 2, 0.171)
    if (porch) w.ledge(ivory, door, y + 2.73, 2.17, 0.21, 1.35, 0.59)
    drive(w, h)
  }
}

function crest(w: Wall, y: number, color: number, edge: number) {
  for (let j = 0; j < 3; j++) {
    const span = w.len * (1 - j * 0.25)
    w.ledge(color, w.len / 2, y + j * 0.14, span, 0.24, 0.15, 0.01)
    w.ledge(edge, w.len / 2, y + j * 0.14 + 0.11, span + 0.06, 0.06, 0.21, 0.02)
  }
}

function spanish(w: Wall, parts: Part[], id: string, h: House, near: boolean, access?: Access) {
  const { paint, eave, trim = ivory, garage: g, door } = h
  const white = id === '0131154', cream = id === '0120093', blue = id === '0120926'
  const gold = id === '0134962', red = id === '0130385'
  const y = white ? 32.77 : cream ? 32.43 : blue ? 32.42 : gold ? 32.14 : red ? 32.55 : 32.39
  const tile = gold ? 0x945a47 : red ? trim : paint
  roomRoof(w, parts, h, 'flat')
  if (white) {
    const upper = projection(w, parts, 1.31, 2.46, y + 2.41, eave, paint)
    crest(panel(w, 1.55, 7.06, 0), h.peak - 0.36, paint, 0xcdc6bc)
    if (near) {
      windowPane(upper, 1.21, y + 2.47, 1.22, 0.98, 1)
      windowPane(w, 3.4, y + 0.68, 1.72, 1.83, 3)
      windowPane(w, 6.43, y + 0.68, 2.32, 1.83, 3)
    }
  } else {
    const room = bow(w, parts, near, g, 3.47, y + 0.12, eave, paint, trim)
    crest(room, h.peak - 0.37, paint, tile)
    if (!cream) crest(panel(w, 0.18, 2.19, 0), h.peak - 0.44, paint, tile)
    if (near) windowPane(w, 2.85, y + 0.88, 0.83, 1.51, 1, 0.067, trim)
  }
  if (blue || red) avenueSteps(w, h, y, 3.68, 0, near, access, -1, 0x9d493e)
  else across(w, parts, h, y, near, access)
  if (!near) return
  if (white) {
    w.face('flat', 0x4c4440, 0.47, y, 1.07, 2.21, 0.08)
    const lower = panel(w, 0.38, 1.64, 1.46)
    lower.face('flat', ivory, 0.07, y - 2.86, 1.13, 2.35, 0.041)
    arch(lower, 0.63, y - 0.93, 0.44, 0.09, 0.23, 0.086, ivory, iron)
    for (const u of [0.14, 1.12]) lower.ledge(0xb8b4ad, u, y - 1.56, 0.042, 2.37, 0.048, 0.074)
    drive(w, h, false, 5)
    return
  }
  arch(w, door, y, 0.64, 1.81, 0.46, 0.213, paint, iron)
  if (!gold) for (let i = -4; i <= 4; i++)
    w.ledge(0xa09a94, door + i * 0.127, y + 1.04, 0.034, 2.08, 0.024, 0.244)
  if (!red) {
    const u = w.len - 0.51
    w.face('flat', h.enamel, u - 0.42, w.b.at(...point(w, u, 0)), 0.84, 2.23, 0.061)
  }
  if (blue) windowPane(w, 2.88, 31.09, 1.15, 1.06, 2)
  drive(w, h, false, blue || gold ? 2 : 0)
}

function tiled(w: Wall, parts: Part[], h: House, yellow: boolean, near: boolean, access?: Access) {
  const { paint, door, eave, peak, trim = ivory } = h, y = 32.65
  const tile = 0x984e37
  avenueSteps(w, h, y, 3.81, 0, near, access, -1, 0x904432)
  const small = bow(w, parts, near, 1.08, 2.07, y, eave - 0.49, paint, trim, 1, true)
  shortHip(panel(w, 0, 2.28, 0.91), parts, { ...h, eave: eave - 0.45, peak: eave }, tile)
  const profile: [number, number][] = [[3.38, -0.08]]
  for (let i = 0; i <= 5; i++) profile.push([3.38 + i * 0.793, 0.12 + 0.87 * Math.sin(i * Math.PI / 5)])
  profile.push([7.345, -0.08])
  const room = bay(w, profile, y - 0.09, eave, paint, parts).slice(1, 6)
  if (yellow) {
    shortHip(panel(w, 3.28, w.len, 1.04), parts, h, tile)
    roomRoof(panel(w, 1.98, 3.46, 0), parts, h, 'gable', tile)
  } else {
    roomRoof(panel(w, 3.31, w.len, 0.99), parts, h, 'gable', paint)
    shortHip(panel(w, 1.85, 3.46, 0.09), parts, { ...h, peak: peak - 0.23 }, tile)
  }
  if (!near) return
  small.ledge(tile, small.len / 2, eave - 0.47, small.len, 0.15, 0.21, 0.073)
  for (const r of room) {
    const x = r.len / 2
    arch(r, x, y + 0.49, x - 0.033, 1.97, 0.42, 0.026, 0x8e735a, paint, !yellow)
    windowPane(r, x, y + 0.51, r.len - 0.06, 2.04, 1, 0.073, trim)
    if (yellow) for (let i = 0; i < 6; i++) r.ledge(tile, r.len * (i + 0.5) / 6, eave, 0.12, 0.13, 0.18, 0.08)
  }
  arch(w, door, y, 0.61, 1.96, 0.34, 0.201, paint, 0x49372a, true)
  drive(w, h, false, 4)
}

function market(b: Batch, lot: Building, parts: Part[], h: House, near: boolean, owned?: Parameters<typeof sign>[1]) {
  const { p, base } = lot, { eave, peak, paint } = h
  const w = new Wall(b, ...p[5], ...p[6])
  const side = new Wall(b, ...p[1], ...p[2])
  const entry = panel(w, 7.69, 9.67, -0.86)
  shell(b, parts, [...p.slice(0, 6), point(w, 7.69, 0), point(w, 7.69, -0.86),
    point(w, 9.67, -0.86), point(w, 9.67, 0), ...p.slice(6)], base - 0.94, eave, paint)
  block(w, parts, w.len / 2, w.len, 0, 7.44, eave, peak, paint)
  block(w, parts, 8.68, 1.98, 0, 0.86, 33.19, eave, paint)
  block(w, parts, 8.73, 21.78, 1.78, 1.83, 33.24, 33.91, 0xdcd9c1)
  w.ledge(0x888277, 9.74, 33.27, 19.84, 0.11, 1.91, 0.89)
  w.ledge(0x494239, -0.34, 34.19, 0.09, 0.09, 3.73, 0.48)
  const blade = new Wall(b, ...point(w, -0.34, 0.19), ...point(w, -0.34, 2.28))
  blade.ledge(ivory, 1.04, 34.14, 2.07, 0.98, 0.13, 0)
  if (!near) return
  windowPane(entry, 0.98, base - 0.11, 1.92, 2.71, 2, 0.09, 0x373b34)
  for (const u of [13.06, 17.03]) windowPane(w, u, base + 1.36, 3.25, 1.32, 3, 0.09, 0xc8c4ac)
  side.ledge(0x777858, 0.59, base + 1.29, 1.07, 1.63, 0.057, 0.044)
  const end = new Wall(b, ...point(w, -2.16, -0.04), ...point(w, -2.16, 1.78))
  if (owned) {
    sign(end, owned, "Clancey's", '#67382b', 0.91, 33.39, 1.68, 0.36, 0.033)
    sign(w, owned, "Clancey's", '#922e25', 3.94, base + 1.17, 5.48, 1.28)
    sign(blade, owned, "Clancey's", '#a13926', 1.04, 33.88, 1.98, 0.59)
  }
}

export function lincolnAvenueEast(b: Batch, lot: Building, near: boolean, access?: Access, owned?: Parameters<typeof sign>[1]) {
  const { p, id } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const end = h.end ?? (h.edge + 1) % p.length
  const w = new Wall(b, ...p[h.edge], ...p[end])
  if (id === '0018308') market(b, lot, parts, h, near, owned)
  else if (id === '0127802') {
    const { left, right } = rowHouse(b, lot, parts, h)
    roomRoof(w, parts, h, 'flat')
    if (near) {
      windowPane(left, 1.8, 33.14, 2.21, 1.88, 3, 0.06, 0x706d68)
      balcony(left, 2.68, 33.03, 0x888883, false)
      windowPane(right, 1.73, 33.49, 1.51, 1.64, 2, 0.06, 0x726f6a)
      gate(w, h.door, h.width!, iron, true)
      for (const x of [0.59, 3.47]) shrub(w, x, 1.27, 1.96)
      drive(w, h, false, 2)
    }
  } else {
    const ring = [p[h.edge], ...p.slice(end), ...p.slice(0, h.edge)].slice(0, p.length)
    shell(b, parts, ring, lot.base - 0.94, h.eave, h.paint)
    if (h.recess) outside(w, parts, id, h, near, access)
    else if (h.eave > 38) flats(w, parts, h, id, near, access)
    else if (h.roof === 'gable') gables(w, parts, id, h, near, access)
    else if (id === '0099612' || id === '0101148') tiled(w, parts, h, id === '0099612', near, access)
    else if (id === '0101546') {
      saddle(w, parts, h.eave, h.peak, 4.34, 0x5c5853, h.paint, true)
      if (near) {
        balcony(w, 7.26, 32.88, h.trim!, false)
        for (const u of [1.89, 5.44]) windowPane(w, u, 32.97, 1.96, 2.21, 3, 0.052, h.trim!)
        for (let j = 0; j <= 6; j++) w.ledge(h.trim!, 0.14 + j * 1.21, 34.33, 0.066, 2.91, 0.074, 0.56)
        windowPane(w, h.door, 30.04, 1.04, 2.14, 2, 0.07, h.trim!)
        drive(w, h, false, 4)
      }
    } else spanish(w, parts, id, h, near, access)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
