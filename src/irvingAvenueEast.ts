import { type Batch, type Building, Wall } from './geometry'
import { arch, bay, garage, iron, ivory, panel, paneled, point, roundel, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, gate, projection, stoop } from './surveyDetails'
import { driveway } from './forestView'
import { avenueSteps, balcony, garageArch, rowHouse, roomRoof, shortHip, type AvenueHouse as House } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { saddle } from './escondido'
import type { Access } from './portalSteps'

const homes = new Map<string, House>([
  ['0014495', { anchor: -8458.75, count: 20, edge: 5, outline: 'plain', trim: 0xbbb5ae,
    paint: 0xe0dacf, roof: 'flat', eave: 39.76, peak: 39.8, door: 4.79, garage: 1.43, cut: 1.37, reach: 4.11,
    enamel: 0x79252f, span: 2.68, width: 3.04, recess: 0 }],
  ['0107725', { anchor: -8454.48, count: 10, edge: 5, outline: 'left', trim: 0x535554,
    paint: 0xe3dcc0, roof: 'flat', eave: 40.31, peak: 40.89, door: 5.98, garage: 2.03, cut: 1.81, reach: 6.56,
    enamel: 0xe6e3db, span: 3.4, width: 1.52, recess: 0 }],
  ['0102883', { anchor: -8455.92, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xe5e2d9,
    paint: 0xe1e6bf, roof: 'flat', eave: 40.43, peak: 41.0, door: 1.34, garage: 5.09, cut: 4.3, reach: 6.13,
    enamel: 0xe3e6ba, span: 4.38, width: 1.63, recess: 0 }],
  ['0078339', { anchor: -8471.45, count: 8, edge: 0, outline: 'plain', trim: 0x753a32,
    paint: 0xd4b275, roof: 'flat', eave: 39.52, peak: 39.6, door: 6.87, garage: 1.71, cut: 2.93, reach: 5.79,
    enamel: 0xd3b377, span: 2.42, width: 1.31, recess: 0 }],
  ['0051257', { anchor: -8454.84, count: 12, edge: 5, outline: 'plain', trim: 0xede8e1,
    paint: 0xa1b5c3, roof: 'flat', eave: 39.52, peak: 39.6, door: 6.64, garage: 1.54, cut: 1.53, reach: 5.76,
    enamel: 0x9cafbd, span: 2.32, width: 1.32, recess: 0 }],
  ['0136167', { anchor: -8460.38, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x91a28b,
    paint: 0xede8db, roof: 'hip', eave: 37.14, peak: 37.72, door: 5.54, garage: 1.93, cut: 2.2, reach: 6.56,
    enamel: 0xe6e1d5, span: 2.39, width: 1.47, recess: 0 }],
  ['0137570', { anchor: -8472.98, count: 4, edge: 0, outline: 'plain', trim: 0xcfc4ae,
    paint: 0xf4dfb9, roof: 'flat', eave: 37.05, peak: 37.22, door: 1.64, garage: 5.58, cut: 6.62, reach: 6.56,
    enamel: 0xe5d8c3, span: 3.08, width: 1.54, recess: 0 }],
  ['0118713', { anchor: -8463.07, count: 8, edge: 4, outline: 'left', trim: 0xe7e1db,
    paint: 0xa3b895, roof: 'flat', eave: 40.71, peak: 41.27, door: 5.16, garage: 1.54, cut: 1.71, reach: 5.41,
    enamel: 0xb7cdb8, span: 2.4, width: 1.43, recess: 0 }],
  ['0120133', { anchor: -8475.59, count: 4, edge: 0, outline: 'plain', trim: 0xf4f2e8,
    paint: 0x9da1a4, roof: 'flat', eave: 37.61, peak: 37.81, door: 6.92, garage: 1.21, cut: 1.21, reach: 6.6,
    enamel: 0x797d89, span: 2.89, width: 1.24, recess: 3.13 }],
  ['0128394', { anchor: -8461.04, count: 8, edge: 3, outline: 'plain', trim: 0xf1efe7,
    paint: 0xd6d9d5, roof: 'gable', eave: 37.69, peak: 38.82, door: -1.31, garage: 3.19, cut: 2.82, reach: 6.11,
    enamel: 0xe5e2d9, span: 2.45, width: 1.14, recess: 0 }],
  ['0073066', { anchor: -8462.51, count: 10, edge: 8, outline: 'plain', trim: 0x293656,
    paint: 0x769dd9, roof: 'gable', eave: 36.87, peak: 37.69, door: -.59, garage: 3.63, cut: 1.89, reach: 5.83,
    enamel: 0x3a5071, span: 2.59, width: 1.17, recess: 0 }],
  ['0106267', { anchor: -8461.61, count: 6, edge: 2, outline: 'plain', trim: 0xe9e6db,
    paint: 0xe1e0d3, roof: 'hip', eave: 37.18, peak: 38.35, door: 7.02, garage: 3.1, cut: 2.9, reach: 6.02,
    enamel: 0xe3dfd7, span: 2.47, width: 1.22, recess: 3.39 }],
  ['0101704', { anchor: -8462.4, count: 8, edge: 2, outline: 'plain', trim: 0x85423b,
    paint: 0xe9d0b6, roof: 'hip', eave: 37.29, peak: 38.68, door: 6.59, garage: 3.24, cut: 2.92, reach: 6.94,
    enamel: 0xc79883, span: 2.4, width: 1.23, recess: 2.36 }],
  ['0038121', { anchor: -8475.21, count: 11, edge: 2, outline: 'plain', trim: 0xede9de,
    paint: 0xb4b5bd, roof: 'hip', eave: 37.92, peak: 38.53, door: -.61, garage: 2.32, cut: 3.17, reach: 4.23,
    enamel: 0xe5e3dc, span: 2.73, width: 1.25, recess: 3.82 }],
  ['0099762', { anchor: -8467.85, count: 10, edge: 8, outline: 'plain', trim: 0xd3c6b1,
    paint: 0xab6654, roof: 'hip', eave: 37.34, peak: 38.02, door: -1.01, garage: 2.69, cut: 2.65, reach: 5.35,
    enamel: 0xe3ddce, span: 2.42, width: 1.28, recess: 4.05 }],
  ['0102030', { anchor: -8465.5, count: 8, edge: 2, outline: 'plain', project: 'right', trim: 0xe6e3dc,
    paint: 0xe3e2e2, roof: 'gable', eave: 37.25, peak: 38.59, door: 5.61, garage: 1.98, cut: 2.09, reach: 5.75,
    enamel: 0x3f60a2, span: 2.42, width: 1.48, recess: 0 }],
  ['0050424', { anchor: -8463.7, count: 12, edge: 9, outline: 'plain', trim: 0x42474d,
    paint: 0xc3c7cc, roof: 'hip', eave: 37.9, peak: 39.39, door: -1.22, garage: 2.22, cut: 2.17, reach: 7.25,
    enamel: 0xc3c4c6, span: 2.43, width: 1.31, recess: 1.54 }],
  ['0129818', { anchor: -8482.25, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xebe6df,
    paint: 0xefe9df, roof: 'gable', eave: 37.74, peak: 38.69, door: 5.8, garage: 1.87, cut: 2.32, reach: 5.96,
    enamel: 0xe9e6dc, span: 2.52, width: 1.84, recess: 0 }],
  ['0115612', { anchor: -8468.95, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x6a3341,
    paint: 0xe3d9c8, roof: 'gable', eave: 37.8, peak: 38.94, door: 5.31, garage: 1.74, cut: 2.19, reach: 6.37,
    enamel: 0xd8c9b6, span: 2.11, width: 2.13, recess: 0 }],
  ['0049142', { anchor: -8468.12, count: 14, edge: 8, outline: 'plain', trim: 0xb5a996,
    paint: 0xe4dfd0, roof: 'gable', eave: 38.04, peak: 39.58, door: 5.71, garage: 2.33, cut: 2.56, reach: 4.15,
    enamel: 0x485871, span: 2.62, width: 1.27, recess: 3.63 }],
  ['0124485', { anchor: -8485.89, count: 9, edge: 1, outline: 'plain', trim: 0x4f5256,
    paint: 0xdfd8cb, roof: 'flat', eave: 38.28, peak: 38.67, door: 5.84, garage: 1.66, cut: 1.66, reach: 4.1,
    enamel: 0xddd1c1, span: 2.57, width: 1.39, recess: 0 }],
])

export const irvingAvenueEastSite = (id: string) => homes.has(id)

function shutters(w: Wall, x: number, bottom: number, span: number, height: number, color: number) {
  for (const s of [-1, 1]) {
    const u = x + s * (span / 2 + 0.28)
    w.ledge(color, u, bottom + height / 2, 0.51, height, 0.065, 0.07)
    for (let i = 1; i < 11; i++) w.ledge(color, u, bottom + height * i / 11, 0.49, 0.035, 0.046, 0.11)
  }
}


// The middle wall is the reference for the full 28 m garage row.
// The two projecting rooms belong to the residential floors only.
function apartments(b: Batch, lot: Building, parts: Part[], w: Wall, h: House, near: boolean) {
  const { p, base } = lot, { paint, eave, door, enamel } = h
  shell(b, parts, [p[1], ...p.slice(10), p[0]], base - 0.86, base + 3.16, paint)
  shell(b, parts, p, base + 3.16, eave, paint)
  block(w, parts, 20.14, 2.91, -0.05, 0.11, base - 0.47, base + 1.87, enamel)
  if (!near) return
  for (const u of [-7.57, -4.57, -1.57, 1.43, 7.98, 10.97, 13.96, 17.03]) {
    const y = b.at(...point(w, u, 0))
    garage(w, u, y, h.span, enamel, false)
    driveway(w, u, u, h.reach, 0xb8b1a5, 2.99)
  }
  w.face('brick', 0xcb8677, 3.03, base - 0.25, 3.58, 3.36, 0.046)
  gate(panel(w, 0, w.len, 0.07), door, h.width!, h.trim!, true)
  for (let i = -4; i <= 4; i++) w.ledge(0xaaa8a2, door + i * 0.32, base + 1.39, 0.025, 2.51, 0.046, 0.225)
  for (const i of [1, 3, 5, 7, 9]) {
    const r = new Wall(b, ...p[i], ...p[i + 1])
    const wing = i === 1 || i === 9
    if (wing) {
      const c = i === 1 ? 0x783543 : paint
      r.face('flat', c, 0, base + 3.18, r.len, eave - base - 3.18, 0.016)
      for (let j = 0; j < 28; j++) {
        if (i === 1) r.ledge(0x592f36, r.len * j / 28, base + 6.36, 0.018, 6.24, 0.03, 0.031)
        else r.ledge(0xbab2a7, r.len / 2, base + 3.23 + j * 0.22, r.len, 0.018, 0.03, 0.031)
      }
    }
    for (const y of [base + 3.9, base + 6.99]) {
      if (wing) windowPane(r, i === 1 ? r.len - 0.85 : 0.78, y + 0.92, 0.92, 0.53, 2, 0.067)
      else if (i === 5) for (const x of [2.26, 7.25]) windowPane(r, x, y, 2.31, 1.53, 3)
      else windowPane(r, r.len / 2, y + 0.46, 1.38, 1.13, 2)
    }
  }
  for (let i = 0; i < 17; i++) w.ledge(0x682532, 18.77 + i * 0.17, base + 0.89, 0.018, 1.94, 0.026, -0.042)
}

function garageDoor(w: Wall, h: House, id: string) {
  const { garage: x, span, trim = ivory, enamel, reach, cut } = h
  const y = w.b.at(...point(w, x, 0))
  const mint = id === '0136167', round = id === '0106267', diamonds = id === '0129818'
  driveway(w, x, cut, reach, mint || id === '0137570' ? 0xa55148 : 0xbab0a2, span + 0.29)
  if (round || diamonds || id === '0099762' || id === '0050424') {
    garage(w, x, y, span, enamel, id === '0050424')
    garageArch(w, x, span, y, h.paint)
    for (const s of [-1, 1]) {
      if (round || diamonds) roundel(w, x + s * 0.52, y + 1.71, 0.206, round ? 20 : 6, 0.141)
      else if (id === '0099762') arch(w, x + s * 0.49, y + 1.63, 0.29, 0.22, 0.12, 0.13, enamel, iron)
    }
  } else {
    paneled(w, x, span, y, trim, enamel)
    if (['0102883', '0051257', '0137570', '0118713', '0038121', '0102030'].includes(id))
      windowPane(w, x, y + 1.32, span - 0.12, 0.41, span > 3 ? 4 : 2, 0.128, trim)
    if (mint) for (const s of [-1, 1]) {
      const u = x + s * 0.56
      arch(w, u, y + 1.69, 0.47, 0.04, 0.31, 0.13, trim, iron)
      for (const t of [-0.27, 0, 0.27]) w.b.rod(trim, w.pt(u, y + 1.7, 0.15), w.pt(u + t, y + 1.98, 0.15), 0.032)
    }
  }
}

function flats(w: Wall, left: Wall, right: Wall, parts: Part[], id: string, h: House, near: boolean) {
  const { eave, paint, door, trim = ivory } = h
  const ochre = id === '0078339', pair = ochre || id === '0051257'
  const green = id === '0118713', cream = id === '0107725'
  if (green) block(w, parts, 3.49, 2.23, 1.36, 0.83, eave - 11.26, eave - 9.08, 0x8e4935)
  if (!near) return
  for (const [i, room] of [left, right].entries()) {
    for (const floor of [eave - 5.95, eave - 2.95]) {
      const x = room.len / 2
      const span = pair ? (i ? 3.13 : 2.52) : i === 1 && !cream ? 1.81 : room.len - 1.09
      if (pair) room.face('flat', ochre ? 0xa55a49 : ivory, 0, floor + 0.51, room.len, 1.66, 0.026)
      windowPane(room, x, floor + 0.5, span, pair ? 1.69 : 1.88, pair ? 4 : 2, 0.055)
      if (cream || green) room.ledge(ivory, x, floor + 1, span, 0.068, 0.091, 0.087)
      if ((cream && i) || (id === '0102883' && !i && floor < eave - 3))
        balcony(room, room.len - 0.69, floor + 0.32, cream ? 0x9a9787 : ivory, !cream)
      if (!pair && i) room.ledge(paint, x, floor + 0.36, span + 0.31, 0.1, 0.28, 0.13)
    }
  }
  garageDoor(w, h, id)
  if (pair) garageDoor(w, { ...h, garage: h.garage + 2.77, cut: h.cut + 2.26 }, id)
  gate(w, door, h.width!, ochre ? 0xb1ada5 : iron, true)
  if (cream) gate(w, 4.35, 0.98, iron, true)
  if (green) for (const x of [2.34, 3.26, 4.04]) shrub(w, x, 1.06, 1.12)
}

function pairedRooms(w: Wall, left: Wall, right: Wall, parts: Part[], h: House, id: string, near: boolean) {
  const { eave, peak, paint, door } = h
  const blue = id === '0102030', wine = id === '0115612', tan = id === '0137570'
  const mint = id === '0136167', trim = wine ? 0x632f3e : blue ? 0x294e94 : ivory
  if (h.roof === 'gable') {
    roomRoof(right, parts, h, 'gable', trim)
    if (wine) roomRoof(left, parts, h, 'gable', trim, peak - 0.32)
    else saddle(left, parts, eave, peak - 0.43, 4.19, 0x555452, paint, true)
  } else if (mint) shortHip(panel(w, 0, w.len, 0.54), parts, h)
  else roomRoof(w, parts, h, 'flat')
  if (!near) return
  garageDoor(w, h, id)
  gate(w, door, h.width!, blue ? trim : wine ? 0xb4aaa8 : iron, true)
  if (mint || tan) garageArch(w, door, h.width!, w.b.at(...point(w, door, 0)), paint)
  if (mint) driveway(w, door, door, h.reach, 0xa55249, 1.29)
  if (blue || wine) roundel(right, right.len / 2, eave + 0.39, 0.216, 16, 0.167)
  if (blue || mint) for (const x of [0.49, right.len - 0.49]) {
    for (let j = 0; j < 4; j++) right.ledge(paint, x, eave - 3.06 - j * 0.112, 0.56 - j * 0.062, 0.11, 0.5 - j * 0.09, -0.25)
  }
  for (const [i, r] of [left, right].entries()) {
    const x = r.len / 2, rail = (tan || mint) ? i === 1 : i === 0
    const width = wine ? 1.42 : mint || tan ? (i ? 2.07 : 2.46) : i ? 1.47 : 1.82
    if (wine) {
      r.face('flat', trim, 0, eave - 3.01, r.len, 3.01, 0.016)
      for (let j = 0; j < 18; j++) r.ledge(0x4e2433, x, eave - j * 0.16, r.len, 0.023, 0.031, 0.031)
    }
    const ht = rail ? 2.02 : 1.65
    windowPane(r, x, eave - ht - 0.44, width, ht, width > 2 ? 3 : 2, 0.063, wine ? iron : ivory)
    if (!wine && !tan && !mint && i) shutters(r, x, eave - ht - 0.44, width, ht, trim)
    if (rail) balcony(r, mint || blue ? width + 0.66 : r.len - 0.14, eave - 2.77,
      mint ? iron : tan ? 0xb4a68e : trim, !mint && !tan && !blue)
    if (tan) r.ledge(0xbda57a, x, eave - 0.29, width + 0.68, 0.134, 0.44, 0.17)
  }
}

function stairHouse(w: Wall, parts: Part[], h: House, id: string, near: boolean, access?: Access) {
  const { door, eave, peak, paint, garage: x } = h, y = eave - 3.01, depth = h.recess!
  const back = panel(w, 0, w.len, -depth)
  const gray = id === '0120133', peach = id === '0101704', bow = id === '0038121'
  const rust = id === '0099762', white = id === '0106267', archway = id === '0049142'
  block(back, parts, door, h.width!, 0, 1.24, y - 3.97, y + 2.85, paint)
  avenueSteps(back, h, y, 4.13, depth, near, access, door > 0 ? 1 : -1, bow || gray ? 0x524f51 : peach ? 0x9b745d : 0xb4aea6)
  if (gray) {
    block(w, parts, 1.29, 3.09, 2.04, 0.172, y - 4.31, y - 2.16, 0x797d89)
    if (!near) return
    for (let j = 0; j < 17; j++) w.ledge(0x777b81, w.len / 2, eave - j * 0.173, w.len, 0.018, 0.05, 0.017)
    windowPane(w, 2.75, eave - 2.36, 2.95, 1.76, 3)
    windowPane(w, 2.75, y - 2.23, 2.95, 1.74, 3)
    windowPane(w, 3.91, y - 3.21, 1.56, 0.31, 3)
    return
  }
  if (bow) {
    const faces = bay(w, [[0.64, -0.1], [0.64, 0], [1.37, 0.6], [3.54, 0.6], [4.28, 0], [4.28, -0.1]],
      y, eave - 0.4, paint, parts)
    shortHip(panel(w, 0.55, 4.4, 0.69), parts, h)
    if (near) {
      for (const r of faces.slice(1, 4)) windowPane(r, r.len / 2, y + 0.46, r.len - 0.11, 1.94, r.len > 1 ? 3 : 1)
      for (const r of faces.slice(1, 4)) r.ledge(ivory, r.len / 2, y + 2.02, r.len, 0.064, 0.091, 0.084)
      w.face('flat', ivory, 4.02, y - 3.47, 0.94, 2.53, 0.07)
    }
  } else if (archway) {
    const front = projection(w, parts, 2.46, 4.49, y, eave, paint)
    roomRoof(front, parts, h, 'gable')
    block(w, parts, door, 1.49, 0.15, 0.83, y + 0.76, y + 1.68, paint)
    block(w, parts, 6.46, 0.12, 0.15, 0.82, y - 3.88, y + 1.68, paint)
    if (near) {
      windowPane(front, front.len / 2, y + 0.69, 2.76, 1.78, 3)
      garageArch(w, door, h.width!, y - 1.55, paint)
    }
  } else {
    const face = peach || rust ? projection(w, parts, x, peach ? 4.88 : 4.32, y, eave, paint) : w
    const tile = peach ? 0x9a694e : rust ? 0x8c412d : 0x514d4c
    shortHip(face, parts, h, tile)
    if (near) {
      const u = peach || rust ? face.len / 2 : x
      windowPane(face, u, y + (peach ? 0.17 : 0.58), rust ? 3.21 : 2.37, peach ? 2.11 : 1.89, 3)
      if (peach || (!rust && !white)) balcony(face, 3.63, y + 0.07, peach ? 0x946355 : iron, false)
      if (peach) for (let j = 0; j < 7; j++) face.ledge(0x995a45, u, eave - j * 0.058, 3.41 + j * 0.08, 0.085, 0.122, j * 0.122)
      if (rust || white) for (const s of [-1, 1]) shrub(w, x + s * 2.21, 0.87, white ? 4.39 : 2.19)
      if (white) w.ledge(paint, x, y + 0.27, 2.95, 0.161, 0.39, 0.17)
    }
  }
  if (!near) return
  const doorWall = archway ? panel(w, 0, w.len, -1.34) : w
  garageDoor(doorWall, h, id)
  if (archway || rust || white) garageArch(w, x, h.span, w.b.at(...point(w, x, 0)), paint)
}

function cottages(w: Wall, parts: Part[], h: House, id: string, near: boolean) {
  const blue = id === '0073066', { eave, peak, paint, door } = h, floor = eave - 3.02
  const r = blue ? projection(w, parts, 2.14, 4.21, floor, eave, paint) : w
  roomRoof(r, parts, h, 'gable', blue ? 0x3f546e : 0x514e49)
  if (blue) {
    block(w, parts, 5.74, 1.07, 0.34, 1.2, floor - 3.43, peak + 0.67, paint, 0x4d4b4c)
    block(w, parts, door, h.width!, 0, 3.34, floor - 3.31, floor + 0.35, paint)
  } else block(w, parts, door, 2.28, -0.71, 2.18, floor - 4.19, floor + 0.28, paint)
  if (!near) return
  const entry = panel(w, 0, w.len, blue ? 0 : -0.71)
  const y = w.b.at(...point(entry, door, 0))
  if (blue) gate(w, door, h.width!, iron, true)
  else {
    entry.face('flat', ivory, door - 0.52, y - 0.15, 1.04, 2.41, 0.043)
    windowPane(entry, door, y + 0.54, 0.87, 1.39, 1, 0.089)
    for (let j = 0; j < 16; j++) w.ledge(0x9fa2a5, w.len / 2, eave - j * 0.184, w.len, 0.024, 0.037, 0.016)
    windowPane(w, h.garage, floor - 0.97, 2.52, 0.42, 4)
    w.ledge(0xb1aca4, h.garage, floor - 0.27, 3.56, 0.16, 0.95, 0.43)
  }
  garageDoor(w, h, id)
  windowPane(r, r.len / 2, floor + 0.72, blue ? 2.53 : 3.22, 1.76, blue ? 3 : 4)
}

function judahCorner(w: Wall, parts: Part[], lot: Building, h: House, near: boolean, access?: Access) {
  const { eave, paint } = h, y = eave - 3.19
  const { p } = lot
  const side = new Wall(w.b, ...p[2], ...p[3])
  const back = new Wall(w.b, ...p[6], ...p[7])
  roomRoof(w, parts, h, 'flat')
  const bay = projection(w, parts, 2.23, 3.99, y, eave, paint)
  const porch = panel(w, 0, w.len, -1.21)
  stoop(porch, 5.8, 1.45, y - 1.82, 1.93, near, access, 0x9f867c)
  if (!near) return
  windowPane(bay, 1.96, y + 0.63, 2.35, 1.89, 2, 0.056, iron)
  windowPane(w, 2.01, y - 2.56, 2.31, 1.56, 3, 0.058, iron)
  for (let j = 0; j < 12; j++) w.ledge(iron, 0.89 + j * 0.21, y - 1.75, 0.026, 1.73, 0.036, 0.146)
  arch(porch, 5.8, y - 1.82, 0.57, 2.04, 0.32, 0.06, paint, iron)
  for (const r of [side, back]) {
    windowPane(r, 1.74, y + 0.59, 2.71, 1.83, 3, 0.049, iron)
    windowPane(r, 1.44, y - 2.27, 2.13, 1.51, 2, 0.053, iron)
    if (r === back) windowPane(r, 5.06, y + 0.68, 1.94, 1.58, 2)
  }
}

export function irvingAvenueEast(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { p, id } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const end = id === '0101704' ? 5 : (h.edge + 1) % p.length
  const w = new Wall(b, ...p[h.edge], ...p[end])
  if (id === '0014495') apartments(b, lot, parts, w, h, near)
  else if (h.recess || id === '0124485' || id === '0073066' || id === '0128394') {
    const ring = [p[h.edge], ...p.slice(end), ...p.slice(0, h.edge)].slice(0, p.length)
    // Leave room for both independent flights in the shared gap.
    if (id === '0101704') {
      const x = h.door - h.width! / 2
      ring.splice(1, 2, point(w, x, 0), point(w, x, -2.43))
    }
    // The cadastral outline crosses the side flight behind the arch.
    // Keep its outside return behind the upper landing.
    if (id === '0049142') ring.splice(2, 3, point(w, w.len, -3.71))
    if (id === '0049142' || id === '0124485') {
      const corner = id === '0124485', d = corner ? -1.21 : -1.34
      const l = corner ? 4.89 : 1.02, r = corner ? 6.65 : 3.64
      ring.splice(1, 0, point(w, l, 0), point(w, l, d), point(w, r, d), point(w, r, 0))
      block(w, parts, (l + r) / 2, r - l, 0, -d, h.eave - (corner ? 2.73 : 3.14), h.eave, h.paint)
    }
    shell(b, parts, ring, lot.base - 0.94, h.eave, h.paint)
    if (h.recess) stairHouse(w, parts, h, id, near, access)
    else if (id === '0124485') judahCorner(w, parts, lot, h, near, access)
    else cottages(w, parts, h, id, near)
  } else {
    const { wall, left, right } = rowHouse(b, lot, parts, h)
    if (h.eave > 39) flats(wall, left, right, parts, id, h, near)
    else pairedRooms(wall, left, right, parts, h, id, near)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
