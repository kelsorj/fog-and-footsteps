import { type Batch, type Building, Wall } from './geometry'
import { bay, iron, ivory, panel, point, shrub, windowPane, type Part } from './houseDetails'
import type { Access } from './portalSteps'
import { block, projection } from './surveyDetails'
import { avenueSteps, garageArch, roomRoof, streetShell, transverseFlight } from './rowHouse'
import { fanlights, pairDrive, pairEntry, type PairHouse } from './avenuePair'
import { driveway } from './forestView'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  style: 'sand' | 'pearl' | 'linen' | 'gray' | 'palm' | 'olive' | 'stone' | 'cream' |
    'rose' | 'blue' | 'wine' | 'jade' | 'shingle' | 'round'
}

// 43rd, east side. Shirley Chisholm Village has its own newer survey.
const homes = new Map<string, Home>([
  ['0045254', { anchor: -8638.0, count: 4, edge: 1, outline: 'plain', style: 'sand', trim: 0xece1d2,
    paint: 0xbaa68e, roof: 'flat', eave: 33.25, peak: 33.52, door: 6.89, garage: 3.34, cut: 3.8, reach: 3.18,
    enamel: 0xe8e5df, span: 4.75, width: 1.34, recess: 1.21 }],
  ['0063664', { anchor: -8639.89, count: 12, edge: 10, outline: 'plain', style: 'pearl', trim: 0xeadfd2,
    paint: 0xb4b7c1, roof: 'flat', eave: 33.29, peak: 33.56, door: 6.51, garage: 2.96, cut: 3.2, reach: 3.21,
    enamel: 0xdcd4c6, span: 4.73, width: 1.34, recess: 1.28 }],
  ['0069252', { anchor: -8640.64, count: 12, edge: 10, outline: 'plain', style: 'linen', trim: 0xf6f0ea,
    paint: 0xc8c1ad, roof: 'flat', eave: 33.29, peak: 33.53, door: 6.42, garage: 2.99, cut: 3.0, reach: 3.22,
    enamel: 0xe7ded3, span: 4.69, width: 1.34, recess: 1.26 }],
  ['0072472', { anchor: -8659.76, count: 12, edge: 0, outline: 'plain', style: 'gray', trim: 0xcecac0,
    paint: 0xb8afa8, roof: 'flat', eave: 33.22, peak: 33.52, door: 6.37, garage: 2.94, cut: 3.3, reach: 3.28,
    enamel: 0xa0aba9, span: 4.67, width: 1.34, recess: 1.28 }],
  ['0044812', { anchor: -8633.24, count: 15, edge: 7, end: 9, outline: 'plain', style: 'palm', trim: 0xf4f1ee,
    paint: 0x848d9f, roof: 'flat', eave: 30.68, peak: 31.10, door: -0.75, garage: 3.62, cut: 2.72, reach: 9.01,
    enamel: 0xbbc0c5, span: 2.34, width: 1.34, recess: 0 }],
  ['0113136', { anchor: -8641.74, count: 4, edge: 2, outline: 'plain', style: 'olive', trim: 0x596240,
    paint: 0xe5dfd1, roof: 'hip', eave: 30.44, peak: 31.61, door: 1.88, garage: 5.32, cut: 5.52, reach: 8.37,
    enamel: 0xd6cdb6, span: 2.26, width: 1.34, recess: 0.31 }],
  ['0066631', { anchor: -8640.41, count: 4, edge: 2, outline: 'plain', style: 'stone', trim: 0x795849,
    paint: 0xbfb2a5, roof: 'gable', eave: 30.68, peak: 31.51, door: 1.47, garage: 5.19, cut: 4.19, reach: 8.34,
    enamel: 0xe0dcd9, span: 3.31, width: 1.34, recess: 0.35 }],
  ['0070702', { anchor: -8641.37, count: 5, edge: 3, outline: 'plain', style: 'cream', trim: 0xeeece2,
    paint: 0xe5dcce, roof: 'gable', eave: 30.71, peak: 31.51, door: 1.29, garage: 4.68, cut: 4.03, reach: 8.28,
    enamel: 0xc1b4a2, span: 2.96, width: 1.34, recess: 0.56 }],
  ['0030196', { anchor: -8654.99, count: 13, edge: 2, end: 4, outline: 'plain', style: 'rose', trim: 0xf1ece7,
    paint: 0xc69494, roof: 'gable', eave: 31.05, peak: 32.23, door: -0.71, garage: 3.61, cut: 2.58, reach: 8.77,
    enamel: 0x9b7266, span: 2.08, width: 1.34, recess: 0 }],
  ['0144635', { anchor: -8656.35, count: 6, edge: 1, outline: 'plain', style: 'blue', trim: 0xdfdfde,
    paint: 0x93a4b3, roof: 'gable', eave: 30.92, peak: 33.58, door: 3.43, garage: 1.72, cut: 1.01, reach: 9.53,
    enamel: 0xc4c7c2, span: 2.44, width: 1.34, recess: 0 }],
  ['0154950', { anchor: -8662.44, count: 6, edge: 2, outline: 'plain', style: 'wine', trim: 0xe2dcca,
    paint: 0xc6bba5, roof: 'flat', eave: 31.07, peak: 31.39, door: 4.51, garage: 2.29, cut: 1.84, reach: 4.95,
    enamel: 0xded7be, span: 2.27, width: 1.34, recess: 0.14 }],
  ['0148624', { anchor: -8669.31, count: 6, edge: 2, outline: 'plain', style: 'jade', trim: 0x394f41,
    paint: 0xe1e2dc, roof: 'gable', eave: 31.34, peak: 32.46, door: -0.53, garage: 3.5, cut: 2.88, reach: 4.84,
    enamel: 0xe2ddce, span: 2.51, width: 1.34, recess: 0 }],
  ['0148659', { anchor: -8662.16, count: 7, edge: 3, end: 5, outline: 'plain', style: 'shingle', trim: 0x625c5d,
    paint: 0xd4c4bb, roof: 'gable', eave: 31.38, peak: 32.63, door: -0.53, garage: 3.32, cut: 3.41, reach: 4.89,
    enamel: 0xe3d5c8, span: 2.56, width: 1.34, recess: 0 }],
  ['0149916', { anchor: -8663.74, count: 6, edge: 4, outline: 'plain', style: 'round', trim: 0x83836b,
    paint: 0xdddcd7, roof: 'flat', eave: 31.34, peak: 31.88, door: -0.53, garage: 3.45, cut: 2.72, reach: 4.86,
    enamel: 0xe8e6de, span: 2.43, width: 1.34, recess: 0 }],
])

function siding(w: Wall, base: number, height: number, color: number) {
  for (let y = base; y < base + height; y += 0.21)
    w.ledge(color, w.len / 2, y, w.len, 0.028, 0.032, 0.018)
}

function entrance(w: Wall, h: Home, doorColor: number) {
  const { door, recess = 0 } = h, back = panel(w, 0, w.len, -recess)
  const base = w.b.at(...point(back, door, 0))
  driveway(back, door, door, h.reach + recess, 0xbcb3a6, h.width)
  back.ledge(doorColor, door, base + 1.13, 1.14, 2.26, 0.072, 0.05)
  if (h.style === 'wine') return
  windowPane(back, door, base + 0.32, 0.96, 1.82, 2, 0.091, doorColor)
  windowPane(back, door, base + 2.23, 1.22, 0.38, 1, 0.062, doorColor)
}

// The four Irving garages sit in a continuous brick plinth. The narrow
// light beside each wide one is recessed between projecting rooms.
function irving(w: Wall, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { door, paint, eave, style, trim, garage } = h
  const floor = eave - 5.4, corner = style === 'sand'
  const left = projection(w, parts, 1.85, 3.63, floor, eave, paint)
  const right = projection(w, parts, w.len - 1.18, 2.28, floor, eave, paint)
  roomRoof(panel(w, 0, w.len, 0.54), parts, h, 'flat')
  if (!near) return
  for (const [x, end] of [[0, door - 0.73], [door + 0.73, w.len]])
    w.face('brick', 0x68493e, x, floor - 3.82, end - x, 3.82, 0.015)
  entrance(w, h, 0xbeb7ab)
  const y = pairDrive(w, h, h.enamel, style === 'pearl' ? 4 : 0)
  for (const x of [-1, 1]) w.ledge(h.enamel, garage + x * h.span / 4, y + 1.07, 0.058, 2.15, 0.033, 0.15)
  const side = new Wall(w.b, ...lot.p[0], ...lot.p[1])
  for (const face of [left, right]) face.ledge(trim, face.len / 2, floor + 0.08, face.len, 0.16, 0.1, 0.026)
  for (const base of [floor + 0.25, floor + 2.94]) {
    windowPane(left, 1.85, base, 2.62, 2.21, 3, 0.048, trim)
    windowPane(w, 4.47, base, 1.47, 2.13, 2, 0.043, trim)
    if (corner) for (const u of [2.1, 6.8, 11.4, 16.7]) windowPane(side, u, base, 1.69, 2.24, 2, 0.04, trim)
  }
  if (corner) {
    for (const u of [5.81, 13.27, 17.47]) windowPane(side, u, floor - 1.71, 1.41, 0.9, 2, 0.04, iron)
    side.ledge(trim, side.len / 2, floor, side.len, 0.16, 0.14, 0.047)
  }
}

// Retain the setback and direction of the actual short return at the
// head of each side stair. The notch is already in the lot polygon.
function sideStair(b: Batch, lot: Building, h: Home, index: number, near: boolean, access?: Access) {
  const entry = new Wall(b, ...lot.p[index], ...lot.p[index + 1])
  const right = h.style === 'wine'
  const y = h.eave - 2.86
  avenueSteps(entry, { ...h, door: entry.len / 2, width: entry.len - 0.03 }, y, 3.89,
    right ? 1.71 : 3.04, near, access, right ? 1 : -1, h.style === 'palm' ? 0x8e4035 : 0xb8ab9d)
  if (!near) return
  windowPane(entry, entry.len / 2, y + 1, 0.73, 1.06, 2, 0.073, iron)
  if (h.style === 'round') {
    for (let j = 1; j < 9; j++) entry.ledge(0x9e9a8f, j * entry.len / 9, y + 1.12, 0.025, 2.24, 0.04, 0.18)
    for (const z of [0.33, 1.86, 2.19]) entry.ledge(0x9e9a8f, entry.len / 2, y + z, entry.len, 0.041, 0.042, 0.18)
  }
}

function bows(w: Wall, parts: Part[], h: Home, near: boolean) {
  const { paint, style, garage, eave, trim } = h
  const rose = style === 'rose', base = eave - 2.86
  const faces = rose
    ? bay(w, [[1.62, -0.03], [1.67, 0.54], [2.38, 0.8], [3.15, 0.96], [3.99, 0.96],
        [4.76, 0.8], [5.47, 0.54], [5.52, -0.03]], base, eave, paint, parts)
    : bay(w, [[0.92, -0.03], [2.22, 0.92], [4.89, 0.92], [6.1, -0.03]], base, eave, paint, parts)
  roomRoof(w, parts, h, 'flat', paint, eave + 0.18)
  if (rose) {
    roomRoof(panel(w, 1.35, 5.22, 0.06), parts, { ...h, eave: eave + 0.58 }, 'gable', paint)
    block(w, parts, 3.06, 6.12, 0, 0.36, eave, eave + 0.58, paint)
    // The narrow grille stands in front of the recessed left return.
    block(w, parts, -0.7, 1.42, -0.19, 3.27, base - 3.66, eave - 0.31, paint)
  } else for (const u of [1.62, 4.46]) block(w, parts, u, 0.64, 0.24, 0.73, eave, h.peak, paint)
  for (const [index, face] of faces.entries()) {
    if (rose && (index === 0 || index === 6)) continue
    face.ledge(rose ? 0x8e5041 : ivory, face.len / 2, eave - 0.04, face.len + 0.1, 0.14, 0.28, 0.087)
    if (near) windowPane(face, face.len / 2, base + 0.69, rose ? 0.61 : face.len - 0.48, 1.76,
      !rose && index === 1 ? 3 : 1, 0.045, trim)
  }
  if (!near) return
  const y = pairDrive(w, h, h.enamel, rose ? 3 : 0, rose ? 0xad6957 : 0xb6aba1)
  if (rose) {
    garageArch(w, garage, h.span, y, paint)
    const gate = pairEntry(w, { ...h, recess: 0.19, width: 1.03 }, 'round', 0xb07362)
    for (const s of [-1, 1]) w.b.rod(0x958982, w.pt(-1.22, gate + 1.07 - s, 0), w.pt(-0.21, gate + 1.07 + s, 0), 0.056)
  } else {
    for (const x of [0.73, 1.47, 5.49]) shrub(w, x, 1.28, 0.82)
    for (const u of [0.51, 5.72]) {
      const ground = w.b.at(...point(w, u, 2.1))
      w.b.post(0x71513c, ...w.pt(u, ground, 2.1), 3.21, 0.13)
      for (let j = 0; j < 11; j++) {
        const a = j * 2.4
        w.b.rod(0x435338, w.pt(u, ground + 3.1, 2.1),
          w.pt(u + 0.74 * Math.sin(a), ground + 3.31 + j * 0.087, 2.1 + 0.74 * Math.cos(a)), 0.14)
      }
    }
  }
}

// The two horizontal fronts have different caps and ground finishes.
function pairs(w: Wall, h: Home, parts: Part[], near: boolean) {
  const { eave, style, trim, paint, garage } = h, olive = style === 'olive', stone = style === 'stone'
  const base = eave - 2.94
  if (olive) {
    const face = projection(w, parts, garage, 3.68, base, eave, paint)
    roomRoof(w, parts, h, 'slope', 0x424348, eave + 0.77, 3.28)
    roomRoof(face, parts, h, 'hip', 0x383a40, h.peak, 3.63)
    if (!near) return
    windowPane(w, 1.81, base + 0.69, 1.98, 1.79, 2, 0.056, trim)
    windowPane(face, 1.84, base + 0.53, 1.91, 2.03, 2, 0.055, trim)
    for (const x of [h.door, garage]) {
      const span = x === garage ? h.span : h.width
      for (const s of [-1, 1]) w.ledge(trim, x + s * span / 2, base - 1.68, 0.13, 2.31, 0.088, 0.035)
      w.ledge(trim, x, base - 0.51, span + 0.15, 0.14, 0.086, 0.036)
    }
  } else {
    const face = projection(w, parts, w.len / 2, w.len - 0.14, base, eave, paint)
    roomRoof(face, parts, h, 'gable', paint, h.peak, 1.38)
    block(w, parts, w.len / 2, 2.81, 0.02, 1.36, eave, h.peak, paint)
    if (!near) return
    siding(face, base, 2.94, stone ? 0x908077 : 0xc3b8a7)
    for (const u of [0.27, 0.73]) {
      const x = face.len * u
      windowPane(face, x, base + 0.68, 2.35, 1.75, 3, 0.067, trim)
      if (!stone) for (const s of [-1, 1]) face.ledge(trim, x + s * 0.81, base + 1.53, 0.034, 1.59, 0.035, 0.163)
    }
    if (stone) for (const [a, b] of [[0, 0.68], [2.25, 3.42], [6.94, w.len]])
      for (let i = 0; i < 7; i++) {
        const mid = a + (b - a) * (i % 2 ? 0.32 : 0.63)
        for (const [left, right] of [[a, mid], [mid, b]]) {
          const color = [0x997662, 0xb9937d, 0x9f8375][(i + Number(left === a)) % 3]
          w.ledge(color, (left + right) / 2, base - (i + 0.5) * 0.411, right - left - 0.025, 0.38, 0.09, 0.046)
        }
      }
  }
  const path = stone ? 0xae6458 : 0xb9ada4
  pairDrive(w, h, h.enamel, stone ? 4 : 2, path)
  pairEntry(w, h, 'bars', path)
}

function blue(w: Wall, parts: Part[], h: Home, near: boolean, access?: Access) {
  const y = h.eave - 2.57
  roomRoof(panel(w, -0.16, w.len + 0.16, 0.89), parts, h, 'gable', 0x545658, h.peak, 10.6)
  for (const x of [1.49, 5.57]) {
    const faces = bay(w, [[x - 1.44, -0.03], [x - 0.86, 0.71], [x + 0.86, 0.71],
      [x + 1.44, -0.03]], y, h.eave, h.paint, parts)
    if (near) for (const face of faces) {
      siding(face, y, 2.56, 0x727f8c)
      windowPane(face, face.len / 2, y + 0.71, face.len - 0.21, 1.66, 1, 0.049, h.trim)
    }
  }
  transverseFlight(w, h, parts, y, 6.73, 4.07, 0.14, false, near, access)
  if (!near) return
  pairDrive(w, h, ivory, 3)
  for (let i = 0; i < 12; i++) {
    const span = (1 - i / 12) * 6.97
    w.ledge(0x7f8b97, w.len / 2, h.eave + i * 0.21, span, 0.021, 0.03, 0.91)
  }
  siding(w, y - 2.44, 2.38, 0x717d89)
  windowPane(panel(w, 0, w.len, 0.92), 3.51, h.eave + 0.81, 0.86, 1.12, 1, 0.07, 0x837567)
  w.ledge(0x533933, h.door, y + 1.08, 1.02, 2.18, 0.065, 0.17)
  driveway(w, 6.49, 5.43, h.reach, 0xbdb4a9, 1.45)
}

function judah(w: Wall, parts: Part[], h: Home, near: boolean) {
  const { style, eave, peak, garage, paint, trim } = h, round = style === 'round', jade = style === 'jade'
  if (round) {
    roomRoof(w, parts, h, 'flat', paint, eave + 0.14)
    block(w, parts, 4.48, 4.09, 0.04, 1.79, eave, peak, paint)
    const face = projection(w, parts, w.len - 1.25, 2.5, eave - 2.62, eave - 0.52, paint)
    if (!near) return
    windowPane(face, 1.25, eave - 2.53, 2.36, 1.84, 3, 0.08, trim)
    face.ledge(trim, 1.25, eave - 0.52, 2.86, 0.11, 0.46, 0.086)
    for (let j = 0; j < 18; j++) {
      const at = (i: number) => w.pt(1.87 + 0.29 * Math.cos(i * Math.PI / 9), eave - 1.27 + 0.29 * Math.sin(i * Math.PI / 9), 0.05)
      w.b.rod(trim, at(j), at(j + 1), 0.052)
    }
    const y = w.b.at(...point(w, garage, 0))
    driveway(w, garage, h.cut, h.reach, 0xb4a799, h.span + 0.12)
    for (const s of [-1, 1]) {
      w.ledge(h.enamel, garage + s * 0.61, y + 1.08, 1.19, 2.18, 0.08, 0.067)
      windowPane(w, garage + s * 0.61, y + 1.64, 1.11, 0.5, 3, 0.14, trim)
    }
  } else {
    const face = projection(w, parts, garage, 3.81, eave - 2.96, eave, paint)
    roomRoof(face, parts, h, 'gable', 0xa3513a, peak, 2.76)
    if (jade) for (const inset of [0, 0.52, 1.23]) {
      const height = eave + 0.13 + inset * 0.85
      block(w, parts, w.len / 2, w.len - inset * 2, 0.011, 0.67, eave, height, paint)
      w.ledge(trim, w.len / 2, height, w.len - inset * 2, 0.1, 0.13, 0.052)
    }
    if (!near) return
    if (!jade) {
      siding(w, eave - 5.81, 5.79, 0xb2a097)
      siding(face, eave - 2.94, 2.84, 0xad9d96)
    }
    windowPane(face, 1.91, eave - 2.33, 2.4, 2.04, 3, 0.083, trim)
    const y = pairDrive(w, h, h.enamel, jade ? 2 : 0)
    if (!jade) fanlights(w, h, y, 2)
    else for (const u of [garage - 1.31, garage + 1.31]) w.ledge(trim, u, y + 1.15, 0.09, 2.33, 0.09, 0.07)
  }
  for (const u of [1.05, w.len - 0.79]) shrub(w, u, 0.84, round ? 0.99 : 0.76)
}

export const irving43EastSite = (id: string) => homes.has(id)

export function irving43East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const h = homes.get(lot.id)
  if (!h || lot.p[0][0] !== h.anchor || lot.p.length !== h.count) return
  const parts: Part[] = []
  const w = streetShell(b, lot, parts, h)
  const { style, paint, eave } = h
  if (style === 'sand' || style === 'pearl' || style === 'linen' || style === 'gray') irving(w, lot, parts, h, near)
  else if (style === 'palm' || style === 'rose') {
    bows(w, parts, h, near)
    if (style === 'palm') sideStair(b, lot, h, 5, near, access)
  } else if (style === 'olive' || style === 'stone' || style === 'cream') pairs(w, h, parts, near)
  else if (style === 'blue') blue(w, parts, h, near, access)
  else if (style === 'wine') {
    sideStair(b, lot, h, 4, near, access)
    const face = projection(w, parts, w.len / 2, w.len, eave - 2.92, eave, paint)
    roomRoof(face, parts, h, 'flat')
    if (near) {
      face.ledge(0x4b4442, face.len / 2, eave - 0.08, face.len, 0.13, 0.14, 0.06)
      windowPane(face, 2.19, eave - 2.24, 2.53, 1.61, 3, 0.06, h.trim)
      pairDrive(w, h, 0xb6aa89, 3)
      entrance(w, h, 0x6f3330)
      shrub(w, 6.54, 3.89, 1.33)
    }
  } else {
    judah(w, parts, h, near)
    sideStair(b, lot, h, h.edge - 2, near, access)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
