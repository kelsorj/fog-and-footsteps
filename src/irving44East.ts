import { type Batch, type Building, Wall } from './geometry'
import { arch, archedLight, bow, iron, ivory, panel, railing, shrub, windowPane, type Part } from './houseDetails'
import type { Access } from './portalSteps'
import { block, gate, projection } from './surveyDetails'
import { avenueSteps, balcony, roomRoof, streetShell } from './rowHouse'
import { pairDrive, pairEntry, pairedRooms, yardFence, type PairHouse } from './avenuePair'
import { driveway } from './forestView'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  style: 'green' | 'blue' | 'grille' | 'veranda' | 'narrow' | 'plain' | 'crest' | 'slit' |
    'siding' | 'ivory' | 'gray' | 'arcade' | 'smoke' | 'sage' | 'carriage' | 'dentil' |
    'rose' | 'navy' | 'diamond' | 'tower' | 'peak' | 'glass' | 'cross' | 'side'
}

const homes = new Map<string, Home>([
  ['0125356', { anchor: -8735.8, count: 4, edge: 2, outline: 'plain', style: 'blue', trim: 0x738794,
    paint: 0xe3dac4, roof: 'hip', eave: 28.27, peak: 29.65, door: 1.77, garage: 5.65, cut: 5.3, reach: 7.86,
    enamel: 0xd6d6d2, span: 2.52, width: 1.34, recess: 0.95 }],
  ['0126717', { anchor: -8736.68, count: 4, edge: 2, outline: 'plain', style: 'grille', trim: 0xf6efe1,
    paint: 0xe6ded0, roof: 'flat', eave: 28.48, peak: 28.74, door: 1.72, garage: 5.29, cut: 4.88, reach: 7.17,
    enamel: 0xded9d1, span: 2.39, width: 1.34, recess: 0.41 }],
  ['0123166', { anchor: -8750.07, count: 4, edge: 0, outline: 'plain', style: 'veranda', trim: 0x963e37,
    paint: 0xe9c4b8, roof: 'slope', eave: 28.53, peak: 29.53, door: 1.95, garage: 5.89, cut: 5.84, reach: 7.36,
    enamel: 0x963d36, span: 2.49, width: 1.34, recess: 0.81 }],
  ['0102425', { anchor: -8733.44, count: 14, edge: 6, end: 9, outline: 'plain', style: 'narrow', trim: 0xe6e7df,
    paint: 0xd2d1be, roof: 'flat', eave: 28.39, peak: 28.86, door: -0.8, garage: 2.93, cut: 2.89, reach: 8.71,
    enamel: 0xa69f90, span: 2.54, width: 1.34, recess: 0 }],
  ['0081310', { anchor: -8747.19, count: 12, edge: 2, end: 5, outline: 'plain', style: 'plain', trim: 0x946f64,
    paint: 0xe2ded2, roof: 'flat', eave: 28.52, peak: 28.96, door: -0.8, garage: 3.09, cut: 2.32, reach: 8.23,
    enamel: 0x77574f, span: 2.42, width: 1.34, recess: 0 }],
  ['0092301', { anchor: -8734.98, count: 12, edge: 5, end: 7, outline: 'plain', style: 'crest', trim: 0xa45943,
    paint: 0xe6d6c5, roof: 'flat', eave: 28.82, peak: 29.66, door: -0.59, garage: 2.9, cut: 2.61, reach: 7.84,
    enamel: 0x825044, span: 2.45, width: 1.34, recess: 0 }],
  ['0095288', { anchor: -8740.09, count: 10, edge: 7, end: 9, outline: 'plain', style: 'slit', trim: 0x555459,
    paint: 0xdedace, roof: 'flat', eave: 28.65, peak: 29.04, door: -0.78, garage: 3.12, cut: 3.39, reach: 8.34,
    enamel: 0xc0bdb5, span: 2.51, width: 1.34, recess: 0 }],
  ['0092327', { anchor: -8746.4, count: 12, edge: 8, end: 11, outline: 'plain', style: 'siding', trim: 0xe7e4db,
    paint: 0xb7b6b5, roof: 'flat', eave: 28.63, peak: 29.06, door: -0.65, garage: 3.31, cut: 2.69, reach: 8.33,
    enamel: 0x878577, span: 2.43, width: 1.34, recess: 0 }],
  ['0110349', { anchor: -8750.4, count: 11, edge: 2, end: 4, outline: 'plain', style: 'ivory', trim: 0xe6e2dd,
    paint: 0xe5e2d1, roof: 'flat', eave: 28.86, peak: 29.27, door: -0.66, garage: 3.03, cut: 3.02, reach: 8.1,
    enamel: 0xe4dfd7, span: 2.54, width: 1.34, recess: 0 }],
  ['0113938', { anchor: -8741.14, count: 12, edge: 3, end: 6, outline: 'plain', style: 'gray', trim: 0xe2ded6,
    paint: 0x96928c, roof: 'flat', eave: 28.75, peak: 29.09, door: -0.69, garage: 3.31, cut: 2.44, reach: 8.21,
    enamel: 0xa19c93, span: 2.4, width: 1.34, recess: 0 }],
  ['0100832', { anchor: -8739.44, count: 10, edge: 3, end: 6, outline: 'plain', style: 'arcade', trim: 0x576983,
    paint: 0xc2a888, roof: 'flat', eave: 28.81, peak: 29.33, door: -0.51, garage: 2.58, cut: 2.61, reach: 7.44,
    enamel: 0xae8a66, span: 2.53, width: 1.34, recess: 0 }],
  ['0120534', { anchor: -8740.9, count: 11, edge: 6, end: 8, outline: 'plain', style: 'smoke', trim: 0xf2ece4,
    paint: 0xcbc9c0, roof: 'hip', eave: 28.71, peak: 29.62, door: -0.56, garage: 2.77, cut: 2.23, reach: 7.15,
    enamel: 0xe8e7e1, span: 2.51, width: 1.34, recess: 0 }],
  ['0119643', { anchor: -8741.67, count: 12, edge: 6, end: 9, outline: 'plain', style: 'sage', trim: 0xf1ebdf,
    paint: 0x7f8171, roof: 'flat', eave: 28.74, peak: 29.55, door: -0.56, garage: 2.58, cut: 2.17, reach: 7.47,
    enamel: 0xe6e1d8, span: 2.56, width: 1.34, recess: 0 }],
  ['0122588', { anchor: -8742.55, count: 11, edge: 6, end: 8, outline: 'plain', style: 'carriage', trim: 0xe6c5ab,
    paint: 0xcc947f, roof: 'flat', eave: 28.77, peak: 29.38, door: -0.56, garage: 2.58, cut: 1.71, reach: 7.32,
    enamel: 0xa15f4d, span: 2.38, width: 1.34, recess: 0 }],
  ['0116936', { anchor: -8743.21, count: 11, edge: 6, end: 8, outline: 'plain', style: 'dentil', trim: 0xf8f5eb,
    paint: 0xdacfaf, roof: 'hip', eave: 28.87, peak: 29.83, door: -0.56, garage: 2.82, cut: 2.76, reach: 7.1,
    enamel: 0xe4ded1, span: 2.42, width: 1.34, recess: 0 }],
  ['0118734', { anchor: -8743.98, count: 12, edge: 6, end: 9, outline: 'plain', style: 'rose', trim: 0xf4ede7,
    paint: 0xe5c9bc, roof: 'flat', eave: 28.98, peak: 29.63, door: -0.56, garage: 2.66, cut: 2.28, reach: 7.48,
    enamel: 0xd8b7aa, span: 2.51, width: 1.34, recess: 0 }],
  ['0123024', { anchor: -8744.81, count: 11, edge: 6, end: 8, outline: 'plain', style: 'navy', trim: 0xf4efe1,
    paint: 0x71809b, roof: 'flat', eave: 28.89, peak: 29.45, door: -0.56, garage: 2.68, cut: 1.72, reach: 7.42,
    enamel: 0xf0ecdf, span: 2.47, width: 1.34, recess: 0 }],
  ['0099695', { anchor: -8759.76, count: 8, edge: 2, outline: 'plain', style: 'diamond', trim: 0x547393,
    paint: 0xf3f1e7, roof: 'gable', eave: 28.4, peak: 29.64, door: 5.91, garage: 2.64, cut: 1.5, reach: 6.78,
    enamel: 0xd9d3c2, span: 2.36, width: 1.34, recess: 0 }],
  ['0100152', { anchor: -8746.13, count: 10, edge: 2, end: 7, outline: 'plain', style: 'tower', trim: 0x52372e,
    paint: 0xc0a36a, roof: 'flat', eave: 28.68, peak: 29.37, door: 7.16, garage: 3.01, cut: 2.96, reach: 7.42,
    enamel: 0x513430, span: 2.47, width: 1.34, recess: 0 }],
  ['0106069', { anchor: -8762.54, count: 8, edge: 2, end: 3, outline: 'plain', style: 'peak', trim: 0x364143,
    paint: 0xe5e1d9, roof: 'gable', eave: 28.98, peak: 30.8, door: 5.48, garage: 2.23, cut: 2.72, reach: 6.76,
    enamel: 0x423c35, span: 2.36, width: 1.34, recess: 0 }],
  ['0079324', { anchor: -8761.09, count: 8, edge: 2, outline: 'plain', style: 'glass', trim: 0xe8e0d6,
    paint: 0xc2b9aa, roof: 'flat', eave: 29.08, peak: 29.59, door: -0.7, garage: 2.14, cut: 1.61, reach: 6.76,
    enamel: 0x776f66, span: 2.39, width: 1.34, recess: 0 }],
  ['0104355', { anchor: -8764.7, count: 4, edge: 0, outline: 'plain', style: 'cross', trim: 0x793b32,
    paint: 0xece7dd, roof: 'hip', eave: 28.87, peak: 30.58, door: 1.72, garage: 5.72, cut: 5.56, reach: 7.89,
    enamel: 0xe8e2dc, span: 2.49, width: 1.34, recess: 0.27 }],
  ['0026061', { anchor: -8764.78, count: 4, edge: 0, outline: 'plain', style: 'side', trim: 0xe7e6dd,
    paint: 0xdfcd97, roof: 'hip', eave: 29.01, peak: 29.74, door: 0, garage: 1.79, cut: 1.83, reach: 8.06,
    enamel: 0xd7ceae, span: 2.65, width: 1.34, recess: 0 }],
  ['0137575', { anchor: -8735.05, count: 4, edge: 2, outline: 'plain', style: 'green', trim: 0x28543e,
    paint: 0xeae9e2, roof: 'slope', eave: 28.03, peak: 28.95, door: 5.42, garage: 0, cut: 0, reach: 8.4,
    enamel: 0x525652, span: 0, width: 1.34, recess: 0.4 }],
])

const clay = 0x9c5040
const slate = 0x514e4d

// Use the plane of the garage as the datum. Some of the property lines
// split the recessed stair and landing between two mapped footprints.
function stair(w: Wall, parts: Part[], h: Home, depth: number, near: boolean, access?: Access) {
  const { paint, door, style, eave } = h
  const right = door > 0
  const width = Math.min(1.35, Math.abs(door - (right ? w.len : 0)) * 2 - 0.05)
  const landing = panel(w, 0, w.len, -depth)
  block(landing, parts, door, width + 0.11, 0, 2.47, eave - 7.22, eave - 0.32, paint)
  const floor = eave - 3.14
  avenueSteps(landing, { ...h, width }, floor, 3.89, depth, near, access, right ? 1 : -1,
    style === 'ivory' || style === 'navy' ? 0x823937 : 0x96796c)
  if (!near) return
  if (['narrow', 'siding', 'ivory', 'smoke', 'carriage', 'dentil'].includes(style)) {
    for (let j = -4; j <= 4; j++)
      landing.ledge(iron, door + j * width / 10, floor + 1.07, 0.024, 2.17, 0.07, 0.17)
    landing.ledge(iron, door, floor + 1.83, width, 0.066, 0.077, 0.17)
  } else windowPane(landing, door, floor + 0.82, 0.65, 1.13, 2, 0.07, h.trim)
  landing.ledge(h.trim, door, eave - 0.39, width + 0.12, 0.11, 0.4, 0.18)
}

function tileEdge(face: Wall, y: number) {
  face.ledge(clay, face.len / 2, y, face.len + 0.06, 0.18, 0.42, 0.12)
  const n = Math.round(face.len / 0.19)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * face.len / n
    face.b.rod(i % 2 ? 0xb6664d : 0xae5641, face.pt(x, y + 0.18, -0.06), face.pt(x, y + 0.03, 0.34), 0.129)
  }
}

function frieze(face: Wall, y: number, color: number, archColor: number) {
  face.ledge(color, face.len / 2, y, face.len + 0.03, 0.45, 0.12, 0.036)
  for (let i = 0; i < 2; i++) arch(face, face.len * (0.25 + i / 2), y - 0.22, 0.14, 0.11, 0.16,
    0.134, color, archColor)
  face.ledge(color, face.len / 2, y + 0.19, face.len + 0.07, 0.09, 0.28, 0.12)
}

function curved(w: Wall, lot: Building, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { style, trim, paint, garage, eave, peak } = h
  // The shallow northern stairs are already cut into the surveyed outline.
  // The southern bays have deeper notches with a shared return at the back.
  const depth = ({ narrow: 2.64, plain: 3.19, crest: 3.19, slit: 3.42, siding: 3.64,
    ivory: 3.18, gray: 3.12 } as Partial<Record<Home['style'], number>>)[style] ?? 3.69
  stair(w, parts, h, depth, near, access)
  const x = w.len / 2
  const triple = style === 'narrow' || style === 'slit'
  const tiled = ['plain', 'crest', 'siding', 'gray', 'smoke', 'sage', 'dentil', 'rose'].includes(style)
  const cornice = ['arcade', 'navy', 'carriage'].includes(style)
  const top = tiled ? eave : peak
  const faces = bow(w, parts, x, w.len - (w.len < 5.5 ? 0.33 : 1.12), eave - 3.09, top, paint, triple ? 3 : 5)
  // On the tiled bows the short roof falls to a curved eave in
  // front of the parapet. Carry the clay courses around each facet.
  roomRoof(w, parts, h, h.roof, style === 'crest' ? paint : clay)
  if (style === 'crest') {
    roomRoof(panel(w, 0.41, w.len - 0.41, 0.35), parts, h, 'gable', paint)
    for (const u of [0.29, w.len - 0.29]) block(w, parts, u, 0.54, 0.09, 0.46, eave, peak + 0.14, paint)
  }
  if (!near) return
  const y = pairDrive(w, h, style === 'crest' || style === 'plain' ? 0xac9083 :
    style === 'sage' || style === 'navy' ? 0x776e69 : h.enamel,
    ['ivory', 'plain', 'slit', 'smoke', 'arcade', 'crest'].includes(style) ? 2 : 0)
  for (const face of faces) {
    const u = face.len / 2
    const span = face.len - (triple && face.len > 2 ? 0.92 : 0.19)
    if (style === 'siding') for (let i = 0; i < 14; i++) face.ledge(0x777673, u,
      eave - 3 + i * 0.22, face.len, 0.017, 0.026, 0.013)
    windowPane(face, u, eave - 2.55, span, 1.77, span > 1.56 ? 2 : 1, 0.056, trim)
    if (tiled) {
      tileEdge(face, eave - 0.05)
      const height = Math.min(peak - eave, 0.51)
      const ridge = w.pt(x, eave + height, -0.45)
      face.b.triangle('flat', 0xa05241, face.pt(0, eave, 0.11), face.pt(face.len, eave, 0.11), ridge)
      for (let j = 0; j < 5; j++) face.b.rod(0xb36650,
        face.pt((j + 0.5) * face.len / 5, eave + 0.02, 0.14), ridge, 0.071)
    }
    if (cornice) frieze(face, eave - 0.22, style === 'navy' ? ivory : trim, paint)
    if (style === 'ivory' || style === 'dentil' || style === 'rose') {
      face.ledge(trim, u, eave - 0.31, face.len + 0.03, 0.093, 0.2, 0.061)
      if (style !== 'ivory') for (let i = 0; i < 4; i++)
        face.ledge(trim, (i + 0.5) * face.len / 4, eave - 0.29, 0.085, 0.16, 0.25, 0.12)
    }
    if (['crest', 'carriage', 'sage', 'dentil', 'rose'].includes(style))
      face.ledge(style === 'crest' ? clay : trim, u, eave - 3.03, face.len + 0.05, 0.11, 0.24, 0.095)
  }
  // On these narrower lots a second opening sits against the back
  // of the gap. The stair alongside it belongs to the next house.
  if (['arcade', 'smoke', 'sage', 'carriage', 'dentil', 'rose'].includes(style)) {
    const i = h.end! + 1
    const back = new Wall(w.b, ...lot.p[i], ...lot.p[i + 1])
    const u = back.len / 2
    windowPane(back, u, eave - 2.52, 0.83, 1.53, 2, 0.06, trim)
    if (style === 'smoke') {
      gate(back, u, 0.89, 0x655d52, true)
      driveway(back, u, u, 4.68 + h.reach, 0xb4a89a, 0.96)
    } else if (style === 'carriage' || style === 'rose') {
      windowPane(back, u, y + 0.94, 0.74, 0.92, 2, 0.05, trim)
    }
  }
  if (style === 'crest' || style === 'slit') {
    for (const side of [-1, 1]) {
      const u = x + side * (x - 0.76)
      windowPane(w, u, y + 1.06, 0.46, 1.04, 1, 0.05, trim)
    }
  }
  if (style === 'carriage') for (const s of [-1, 1]) {
    const u = garage + s * 0.56
    w.ledge(trim, u, y + 0.46, 0.88, 1.36, 0.07, 0.14)
    windowPane(w, u, y + 1.34, 0.92, 0.74, 3, 0.15, trim)
  }
  if (['plain', 'crest', 'narrow', 'slit', 'siding', 'gray', 'smoke', 'rose', 'navy'].includes(style)) {
    const height = style === 'narrow' ? 3.9 : style === 'gray' ? 2.31 : style === 'smoke' ? 1.94 : 0.98
    for (const u of [0.68, w.len - 0.69]) {
      if (style !== 'narrow' || u < 1) shrub(w, u, 1.04, height)
    }
  }
}

function paired(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { style, garage, trim, paint, eave } = h
  const green = style === 'green', blue = style === 'blue', veranda = style === 'veranda'
  const side = style === 'side', cross = style === 'cross'
  const width = green ? 2.93 : blue ? 2.88 : style === 'grille' ? 2.75 : 2.06
  const front: Home = { ...h, width, project: green || side ? 'right' : 'left' }
  const { w, l, r } = pairedRooms(b, lot, parts, front, side || veranda ? clay : slate, paint, 'slope', 0.57)
  if (veranda || green || blue) {
    const u = blue ? w.len - 0.43 : w.len / 2 - 0.35
    block(w, parts, u, 0.82, 0.05, 0.79, eave, eave + 1.46, paint)
    if (near) w.ledge(paint, u, eave + 1.41, 0.98, 0.13, 0.95, -0.33)
  }
  if (blue) block(w, parts, 0.62, 1.22, 0.1, 0.29, lot.base - 0.68, lot.base + 1.03, paint)
  if (veranda) {
    for (let j = 0; j < 3; j++) for (const s of [-1, 1]) {
      block(w, parts, h.door + s * (0.93 - j * 0.14), 0.16, 0.07, 0.28,
        eave - 3.71 + j * 0.15, eave - 2.89, paint)
    }
    block(w, parts, h.door, 1.24, 0.07, 0.28, eave - 3.24, eave - 2.89, paint)
  }
  if (!near) return
  const y = eave - 2.17, base = lot.base - 0.05
  if (!green) pairDrive(w, h, veranda ? 0xe6b9a6 : h.enamel, style === 'grille' ? 0 : 2)
  if (side || green) {
    const wall = new Wall(b, ...lot.p[1], ...lot.p[2])
    if (green) {
      pairDrive(wall, { ...h, garage: 4.49, span: 4.29, cut: 4.49, reach: 2.83, enamel: 0xe6e4df }, 0xe6e4df, 4)
      for (const x of [3.38, 6.68, 10.52]) windowPane(wall, x, y, 1.57, 1.52, 2)
      windowPane(wall, 10.55, base + 0.81, 2.41, 1.4, 3)
    } else {
      for (const x of [2.12, 7.39, 17.39]) windowPane(wall, x, y, 2.11, 1.53, 2)
      windowPane(wall, 3.61, base + 0.66, 3.51, 1.41, 4)
      windowPane(wall, 7.14, base + 0.76, 1.32, 1.39, 2)
      gate(wall, 10.27, 1.29, iron, near)
      archedLight(wall, 11.82, eave - 2.77, 2.04, ivory)
      tileEdge(panel(wall, 10.54, 13.1, 0.09), eave - 0.42)
      driveway(wall, 10.27, 10.27, 3.8, 0xb9ae97, 1.56)
    }
  }
  if (blue || green) {
    const face = blue ? r : l
    face.ledge(trim, face.len / 2, eave - 1.46, face.len, 2.91, 0.03, 0.025)
    for (let i = 0; i < 12; i++) face.ledge(blue ? 0x576776 : 0x1f4132, face.len / 2,
      eave - i * 0.24, face.len, 0.017, 0.033, 0.032)
  }
  const left = l.len / 2, right = r.len / 2
  windowPane(l, left, side ? y - 0.49 : y, side ? 2.33 : 1.69, side ? 2.08 : 1.51, green ? 3 : 2, 0.06,
    veranda ? trim : ivory)
  windowPane(r, right, veranda || cross ? y - 0.55 : y, 1.74, veranda || cross ? 2.19 : 1.61, 2, 0.06)
  if (side) {
    railing(l, left, y - 0.53, 2.48, 0.29, iron)
    for (const u of [4.71, 5.61, 6.47]) shrub(w, u, 0.74, 0.71)
    return
  }
  if (green) windowPane(w, 1.51, base + 0.92, 1.73, 1.43, 2)
  if (veranda || cross) {
    balcony(r, r.len - 0.2, eave - 2.79, veranda ? trim : ivory, true)
    if (veranda) {
      for (const s of [-1, 1]) {
        l.ledge(trim, left + s * 1.15, y + 0.76, 0.51, 1.66, 0.08, 0.041)
        l.ledge(paint, left + s * 1.15, y + 0.76, 0.4, 1.53, 0.06, 0.081)
        r.ledge(trim, right + s * (right - 0.11), eave - 1.42, 0.093, 2.83, 0.095, 0.53)
      }
      tileEdge(r, eave)
    }
  }
  if (veranda || blue) {
    const at = panel(w, 0, w.len, -(h.recess ?? 0))
    const door = veranda ? h.door : h.door - 0.59
    at.face('flat', veranda ? 0x735049 : 0x4e3429, door - 0.49, base - 0.34, 0.99, 2.57, 0.048)
    windowPane(at, door, base + 1, 0.55, 0.88, 1, 0.08, iron)
    if (blue) windowPane(at, h.door + 1.1, base + 1.09, 0.94, 1.13, 1)
    driveway(at, h.door, h.door, h.reach + (h.recess ?? 0), 0xb4a498, width)
    for (const u of [0.35, w.len - 0.35]) w.ledge(0x8e4437, u, base + 0.13, 0.69, 0.83, 0.13, 0.046)
  } else pairEntry(w, front, cross ? 'round' : 'bars', 0xbcb19e, cross ? trim : paint)
}

function southern(w: Wall, parts: Part[], h: Home, lot: Building, near: boolean, access?: Access) {
  const { style, trim, eave, peak, paint, garage } = h
  const white = style === 'diamond', tower = style === 'tower', glass = style === 'glass'
  const x = w.len / 2
  if (white) {
    block(w, parts, h.door, 1.15, -0.95, 4.07, lot.base - 1, eave - 2.62, paint)
    roomRoof(panel(w, 0, w.len, 0.56), parts, h, 'gable', clay)
  } else {
    stair(w, parts, h, tower ? 2.92 : 3.19, near, access)
    if (tower) {
      block(w, parts, 0.89, 1.78, 0.07, 2.38, eave, peak + 0.54, paint)
      roomRoof(panel(w, 0, 1.78, 0.1), parts, { ...h, eave: peak + 0.54, peak: peak + 1.08 }, 'gable', clay)
    }
    if (!glass && !tower) {
      block(w, parts, 0.49, 0.98, 0.04, 1.27, eave, peak - 0.07, paint)
      roomRoof(w, parts, h, 'slope', slate, peak - 0.46)
      roomRoof(panel(w, 0.61, w.len - 0.56, 0.62), parts, h, 'gable', slate)
    } else roomRoof(w, parts, h, 'flat')
  }
  const room = projection(w, parts, x, w.len - (tower ? 2.37 : 0.58), eave - 3.09, eave, paint)
  const u = room.len / 2
  if (glass) {
    block(w, parts, w.len + 0.76, 1.55, 0.01, 2.46, lot.base - 0.84, peak + 1.14, paint)
    yardFence(w, parts, -1.42, h.reach + 0.21, near, 0x755441)
    yardFence(w, parts, w.len + 1.32, h.reach + 0.21, near, 0x755441)
  }
  if (!near) return
  const y = pairDrive(w, h, white || style === 'peak' ? 0xc0b7a8 : h.enamel, 0)
  if (white) {
    archedLight(room, u, eave - 2.49, 2.6, ivory)
    for (let j = 0; j < 15; j++) {
      const t = j * Math.PI / 14
      room.ledge(trim, u + 1.48 * Math.cos(t), eave - 1.92 + 1.84 * Math.sin(t), 0.125, 0.125, 0.05, 0.15)
    }
    for (const s of [-1, 1]) {
      room.b.rod(0x805c46, room.pt(u + s * 0.23, eave + 0.28, 0.18), room.pt(u, eave + 0.52, 0.18), 0.071)
      room.b.rod(0x805c46, room.pt(u + s * 0.23, eave + 0.28, 0.18), room.pt(u, eave + 0.04, 0.18), 0.071)
    }
    gate(panel(w, 0, w.len, -0.95), h.door, 1.05, ivory, true)
  } else if (tower) {
    tileEdge(room, eave)
    windowPane(room, u, eave - 2.77, 2.73, 2.23, 3, 0.07, trim)
    railing(room, u, eave - 2.79, 2.84, 0.31, iron)
    room.ledge(trim, u, eave - 0.46, 3.12, 0.13, 0.32, 0.12)
    for (const side of [-1, 1]) shrub(w, garage + side * 1.96, 0.81, 2.46)
  } else if (glass) {
    tileEdge(room, peak - 0.39)
    for (const s of [-1, 0, 1]) {
      const width = s ? 0.65 : 1.17
      const bottom = eave - (s ? 2.17 : 2.53)
      const mid = u + s * 1.01
      room.ledge(trim, mid, bottom + (s ? 0.82 : 1.01), width, s ? 1.68 : 2.08, 0.09, 0.066)
      const n = s ? 3 : 5
      for (let j = 0; j < n; j++) for (let k = 0; k < (s ? 7 : 9); k++)
        room.ledge(0xafb6b6, mid + width * ((j + 0.5) / n - 0.5), bottom + 0.13 + k * 0.219, width / n - 0.02, 0.2, 0.044, 0.128)
    }
  } else {
    windowPane(room, u, eave - 2.37, 2.79, 1.97, 4, 0.068, trim)
    room.ledge(trim, u, eave - 0.34, 3.19, 0.17, 0.31, 0.15)
    for (let j = -7; j <= 7; j++) {
      const height = (peak - eave) * (1 - Math.abs(j) / 8)
      room.ledge(0xd1cdc4, u + j * 0.21, eave + height / 2, 0.035, height, 0.06, 0.19)
    }
    w.ledge(iron, garage - 1.46, y + 1.52, 0.11, 0.2, 0.1, 0.13)
  }
}

export const irving44EastSite = (id: string) => homes.has(id)

export function irving44East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const home = homes.get(lot.id)
  if (!home || home.anchor !== lot.p[0][0] || home.count !== lot.p.length) return
  const h = { ...home, reach: home.reach - 2.32 }
  const parts: Part[] = []
  if (['green', 'blue', 'grille', 'veranda', 'cross', 'side'].includes(h.style)) {
    paired(b, lot, parts, h, near)
  } else {
    const w = streetShell(b, lot, parts, h)
    if (['diamond', 'tower', 'peak', 'glass'].includes(h.style)) southern(w, parts, h, lot, near, access)
    else curved(w, lot, parts, h, near, access)
  }
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
