import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, Wall } from './geometry'
import { archedLight, bow, iron, ivory, panel, point, railing, roundel, shell, shrub, tileEdge, windowPane, type Part } from './houseDetails'
import type { Access } from './portalSteps'
import { block, gate, projection, sign } from './surveyDetails'
import { avenueSteps, roomRoof, streetShell, turningSteps } from './rowHouse'
import { pairDrive, pairEntry, type PairHouse } from './avenuePair'
import { driveway } from './forestView'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  style: 'turret' | 'plum' | 'honey' | 'mint' | 'sand' | 'scarlet' | 'pearl' | 'charcoal' |
    'ochre' | 'olive' | 'snow' | 'buff' | 'sage' | 'mission' | 'garden' | 'shingle' |
    'ladder' | 'twin' | 'cafe' | 'service'
}

const homes = new Map<string, Home>([
  ['0094547', { anchor: -8778.14, count: 14, edge: 10, end: 0, outline: 'plain', style: 'turret', trim: 0xf7f3eb,
    paint: 0xd8d4cd, roof: 'flat', eave: 28.22, peak: 28.52, door: 4.16, garage: 1.93, cut: 2.4, reach: 10.8,
    enamel: 0xeeeae1, span: 2.36, width: 1.34, recess: 0 }],
  ['0069087', { anchor: -8796.38, count: 5, edge: 2, end: 4, outline: 'plain', style: 'plum', trim: 0x5a2533,
    paint: 0xe9dee0, roof: 'flat', eave: 28.13, peak: 28.45, door: 6.04, garage: 2.61, cut: 2.9, reach: 11.4,
    enamel: 0x552a34, span: 2.59, width: 1.34, recess: 0.51 }],
  ['0103617', { anchor: -8790.95, count: 13, edge: 8, end: 10, outline: 'plain', style: 'honey', trim: 0xeeeae3,
    paint: 0xece3c5, roof: 'flat', eave: 27.98, peak: 28.23, door: 5.62, garage: 3.34, cut: 4, reach: 11.3,
    enamel: 0xece9da, span: 2.36, width: 1.34, recess: 0.24 }],
  ['0137076', { anchor: -8780.72, count: 13, edge: 11, end: 0, outline: 'plain', style: 'mint', trim: 0xe9e9df,
    paint: 0xb3c3bc, roof: 'flat', eave: 28.19, peak: 28.57, door: -0.62, garage: 3.16, cut: 3.7, reach: 11.4,
    enamel: 0xa1a8a2, span: 2.43, width: 1.34, recess: 0 }],
  ['0099511', { anchor: -8781.18, count: 17, edge: 15, end: 0, outline: 'plain', style: 'sand', trim: 0xeeeae1,
    paint: 0xdccdb5, roof: 'flat', eave: 28.15, peak: 28.51, door: -0.62, garage: 3.12, cut: 3.5, reach: 11.2,
    enamel: 0xe1d7cb, span: 2.48, width: 1.34, recess: 0 }],
  ['0127695', { anchor: -8782.27, count: 13, edge: 11, end: 0, outline: 'plain', style: 'scarlet', trim: 0xeed87c,
    paint: 0xc54430, roof: 'flat', eave: 28.19, peak: 28.53, door: -0.63, garage: 3.1, cut: 4.2, reach: 11.5,
    enamel: 0xb43928, span: 2.35, width: 1.34, recess: 0 }],
  ['0115956', { anchor: -8783.72, count: 11, edge: 0, end: 2, outline: 'plain', style: 'pearl', trim: 0xd8cda7,
    paint: 0xeee4d1, roof: 'flat', eave: 28.37, peak: 28.76, door: 0.79, garage: 4.04, cut: 5.1, reach: 11.4,
    enamel: 0xe8dbc6, span: 2.49, width: 1.34, recess: 3.43 }],
  ['0089863', { anchor: -8798.29, count: 12, edge: 6, end: 11, outline: 'plain', style: 'charcoal', trim: 0x484447,
    paint: 0x92928c, roof: 'flat', eave: 28.31, peak: 28.75, door: 0.89, garage: 4.17, cut: 4.4, reach: 11.3,
    enamel: 0x787573, span: 3.84, width: 1.34, recess: 3.36 }],
  ['0086886', { anchor: -8784.37, count: 20, edge: 15, end: 0, outline: 'plain', style: 'ochre', trim: 0x785640,
    paint: 0xdbbf94, roof: 'flat', eave: 30.94, peak: 31.17, door: 5.38, garage: 2.14, cut: 1.6, reach: 10.9,
    enamel: 0xad8b6b, span: 2.64, width: 1.34, recess: 0.83 }],
  ['0081754', { anchor: -8800.39, count: 12, edge: 6, outline: 'plain', style: 'olive', trim: 0xf6efe3,
    paint: 0x928d61, roof: 'slope', eave: 28.41, peak: 29.04, door: 1.71, garage: 5.37, cut: 5.4, reach: 11.3,
    enamel: 0xbdb5a4, span: 2.54, width: 1.34, recess: 0.33 }],
  ['0063839', { anchor: -8804.74, count: 11, edge: 6, end: 10, outline: 'plain', style: 'snow', trim: 0x24303c,
    paint: 0xebe8df, roof: 'flat', eave: 28.46, peak: 28.84, door: 6.63, garage: 3.11, cut: 3.21, reach: 10.8,
    enamel: 0xd4d1c8, span: 4.96, width: 1.34, recess: 3.11 }],
  ['0081146', { anchor: -8801.93, count: 18, edge: 8, end: 13, outline: 'plain', style: 'buff', trim: 0xb9a183,
    paint: 0xe2cdad, roof: 'flat', eave: 28.56, peak: 29.02, door: 6.47, garage: 2.81, cut: 2.51, reach: 11.62,
    enamel: 0xd4cbb4, span: 2.41, width: 1.34, recess: 0 }],
  ['0064852', { anchor: -8789.34, count: 10, edge: 0, end: 4, outline: 'plain', style: 'sage', trim: 0xf7f4eb,
    paint: 0xafb997, roof: 'flat', eave: 28.67, peak: 29.07, door: 6.27, garage: 2.32, cut: 2.5, reach: 12.2,
    enamel: 0xb9ab8b, span: 2.55, width: 1.34, recess: 0 }],
  ['0150513', { anchor: -8789.34, count: 8, edge: 7, outline: 'plain', style: 'mission', trim: 0xe4d4b8,
    paint: 0x878b78, roof: 'flat', eave: 28.72, peak: 29.96, door: 0.96, garage: 3.89, cut: 3.48, reach: 12.11,
    enamel: 0xb0a492, span: 2.5, width: 1.34, recess: 0 }],
  ['0054888', { anchor: -8790.01, count: 6, edge: 0, outline: 'plain', style: 'garden', trim: 0xf5f2e8,
    paint: 0xeee9d0, roof: 'hip', eave: 28.34, peak: 29.12, door: 7.22, garage: 3.26, cut: 3.24, reach: 11.6,
    enamel: 0x423c37, span: 2.67, width: 1.34, recess: 0 }],
  ['0038945', { anchor: -8810.4, count: 13, edge: 2, end: 8, outline: 'plain', style: 'shingle', trim: 0x585648,
    paint: 0xa7a783, roof: 'flat', eave: 31.23, peak: 31.65, door: 1.24, garage: 4.88, cut: 4.9, reach: 11.5,
    enamel: 0x969278, span: 4.91, width: 1.34, recess: 0.46 }],
  ['0112371', { anchor: -8805.85, count: 8, edge: 6, outline: 'plain', style: 'ladder', trim: 0x925747,
    paint: 0xe0c5aa, roof: 'flat', eave: 30.99, peak: 31.28, door: 1.33, garage: 4.26, cut: 4.3, reach: 11.89,
    enamel: 0x884c3d, span: 2.38, width: 1.34, recess: 3.46 }],
  ['0063326', { anchor: -8791.1, count: 8, edge: 7, outline: 'plain', style: 'twin', trim: 0xeee9de,
    paint: 0xd6c2ac, roof: 'flat', eave: 28.57, peak: 28.98, door: 1.09, garage: 4.14, cut: 3.79, reach: 10.89,
    enamel: 0xe7ddcc, span: 3.76, width: 1.34, recess: 0.96 }],
  ['0008382', { anchor: -8819.18, count: 7, edge: 1, outline: 'plain', style: 'cafe', trim: 0x3f3a36,
    paint: 0x857056, roof: 'flat', eave: 27.38, peak: 27.67, door: 1.54, garage: 0, cut: 0, reach: 5.91,
    enamel: 0x35322f, span: 0, width: 1.34, recess: 0 }],
  ['0160741', { anchor: -8774.74, count: 4, edge: 0, outline: 'plain', style: 'service', trim: 0x575545,
    paint: 0xb1b58f, roof: 'flat', eave: 26.29, peak: 26.49, door: 3.56, garage: 0, cut: 0, reach: 7.8,
    enamel: 0x909574, span: 0, width: 1.34, recess: 0 }],
])

const brick = 0x994b3e

function shop(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean, owned: MeshLambertMaterial[]) {
  const { paint, eave, peak, trim } = h
  if (h.style === 'service') {
    const w = streetShell(b, lot, parts, h)
    roomRoof(w, parts, h, 'flat')
    if (!near) return
    const y = b.at(...point(w, h.door, 0))
    w.ledge(trim, h.door, y + 1.31, 3.02, 2.62, 0.079, 0.049)
    for (let j = 0; j < 12; j++) w.ledge(h.enamel, h.door, y + 0.11 + 0.21 * j, 2.93, 0.198, 0.06, 0.108)
    driveway(w, h.door, h.door, h.reach, 0xaba39a, 2.93)
    w.ledge(trim, 3.39, eave - 0.97, 3.88, 0.9, 0.1, 0.07)
    sign(w, owned, 'Sunset Glass', '#eee9dd', 3.39, eave - 1.29, 3.54, 0.61, 0.135)
    for (let j = 0; j < 8; j++) w.ledge(paint, w.len / 2, eave - 0.06 - 0.17 * j, w.len, 0.03, 0.06, 0.022)
    return
  }
  const p = lot.p
  const judah = new Wall(b, ...p[0], ...p[1])
  const avenue = new Wall(b, ...p[1], ...p[2])
  const l = point(judah, judah.len - 1.48, 0), r = point(avenue, 1.48, 0)
  const corner = new Wall(b, ...l, ...r)
  shell(b, parts, [p[0], l, r, ...p.slice(2)], lot.base - 1, eave, paint)
  block(corner, parts, corner.len / 2, corner.len, 0, 1.7, eave, peak, paint)
  const west = panel(judah, 0, 15.77, 0)
  block(west, parts, 7.88, west.len, 0.05, 0.27, lot.base - 1, peak, 0x964636)
  if (!near) return
  const y = b.at(...p[1])
  for (const side of [panel(judah, 15.84, judah.len - 1.48, 0), panel(avenue, 1.48, 6.42, 0)]) {
    const u = side.len / 2
    side.ledge(0x334442, u, y + 0.52, side.len, 1.14, 0.11, 0.061)
    windowPane(side, u, y + 0.96, side.len - 0.2, 1.63, Math.round(side.len / 1.28), 0.1, iron)
    side.ledge(iron, u, y + 2.96, side.len, 0.39, 1.43, 0.7)
    side.ledge(trim, u, y + 2.78, side.len, 0.095, 1.5, 0.74)
  }
  for (const wall of [panel(judah, 0, judah.len - 1.48, 0), panel(avenue, 1.48, avenue.len, 0)])
    tileEdge(wall, eave - 0.05)
  const mid = corner.len / 2
  gate(corner, mid, 1.75, iron, true)
  windowPane(corner, mid, y + 0.45, 1.57, 1.82, 2, 0.14, iron)
  corner.ledge(iron, mid, y + 2.96, 3.31, 0.39, 1.47, 0.72)
  // The end wall beyond the cafe glazing is painted as a single field.
  avenue.ledge(0x93b3c8, 9.32, y + 2.19, 5.78, 4.51, 0.12, 0.065)
  for (const u of [3.9, 11.78]) {
    const level = b.at(...point(west, u, 0))
    west.ledge(0x9b2d2b, u, level + 2.78, 7.84, 0.54, 1.48, 0.73)
    gate(west, u, 1.34, trim, true)
    for (const s of [-1, 1]) windowPane(west, u + s * 2.18, level + 0.54, 2.76, 1.92, 2, 0.14, trim)
  }
}

function turret(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean, access?: Access) {
  // Outline vertices 1 and 2 follow the lower flight out into the yard.
  // Return its inside edge to the door line before constructing the turn.
  const p = lot.p
  const datum = new Wall(b, ...p[10], ...p[0])
  const corner = point(datum, 7.63, 0)
  const w = new Wall(b, ...p[10], ...corner)
  const { paint, eave, peak, door } = h
  const floor = eave - 2.94
  shell(b, parts, [p[10], corner, ...p.slice(3, 10)], lot.base - 1, eave, paint)
  roomRoof(panel(w, 0, 4.89, 0), parts, h, 'flat')
  turningSteps(w, h, parts, floor, true, 0xa58172, near, access)
  const wide = bow(w, parts, 1.84, 3.60, floor - 0.48, peak, paint, 5)
  const small = bow(w, parts, 6.49, 2.05, floor - 0.07, eave - 0.05, paint)
  roomRoof(panel(w, 5.45, 7.49, 0.54), parts, { paint, eave: eave - 0.05, peak }, 'hip', brick, peak, 2.46)
  roomRoof(panel(w, 3.94, 5.44, 0.21), parts, h, 'gable', brick, peak + 0.39, 2.4)
  if (!near) return
  const y = pairDrive(w, h, ivory, 4)
  for (const dx of [-0.58, 0.58]) windowPane(w, h.garage + dx, y + 0.31, 1.03, 1.38, 3, 0.15, ivory)
  w.ledge(ivory, door, floor + 1.04, 0.96, 2.09, 0.1, 0.091)
  w.ledge(iron, door + 0.36, floor + 0.97, 0.056, 0.16, 0.071, 0.17)
  windowPane(w, door, floor + 1.45, 0.48, 0.39, 2, 0.157)
  for (const face of wide) {
    archedLight(face, face.len / 2, floor - 0.04, face.len - 0.1, ivory)
    face.ledge(paint, 0.09, peak - 0.24, 0.16, 0.73, 0.15, 0.09)
  }
  for (const face of small) {
    tileEdge(face, eave - 0.05)
    windowPane(face, face.len / 2, floor + 0.43, face.len - 0.11, 1.44, face.len > 0.8 ? 2 : 1, 0.053)
  }
  shrub(w, 3.31, 2.1, 0.69)
}

function stairs(w: Wall, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { style, door, paint, eave } = h
  const tall = style === 'ladder' || style === 'ochre'
  const floor = eave - (tall ? 6.17 : 3.14)
  const depth = h.recess || (style === 'garden' ? 3.32 : door < 0 ? 3.06 : 0)
  const landing = panel(w, 0, w.len, -depth)
  const outside = door < 0 || door > w.len
  const width = outside ? 1.08 : style === 'ladder' ? 1.86 : style === 'ochre' ? 1.78 : h.width
  if (outside) block(landing, parts, door, width + 0.09, 0, 1.77, floor - 4.12, floor + 2.73, paint)
  if (depth && !outside) block(w, parts, door, width + 0.17, 0, depth + 0.06, floor + 2.47, eave, paint)
  const clay = style === 'mission' || style === 'scarlet' || style === 'ladder'
  avenueSteps(landing, { ...h, width }, floor, 3.89, depth, near, access, door > w.len / 2 ? 1 : -1,
    clay ? 0x994d3c : 0x988e88)
  if (!near) return
  windowPane(landing, door, floor + 0.86, 0.79, 1.09, 2, 0.12, tall ? h.trim : paint)
  if (depth) landing.ledge(h.trim, door, floor + 2.43, width, 0.12, 0.44, 0.18)
  if (style === 'ochre') {
    const at = panel(w, 0, w.len, -depth)
    at.ledge(paint, door, floor + 1.08, 1.67, 2.19, 0.13, 0.135)
    at.ledge(h.trim, door, floor + 1.07, 0.052, 2.13, 0.052, 0.22)
    for (const s of [-1, 1]) {
      windowPane(at, door + s * 0.42, floor + 1.52, 0.66, 0.58, 1, 0.22, h.trim)
      const u = door + s * (width / 2 + 0.11)
      w.ledge(paint, u, floor + 1.59, 0.26, 3.43, 1.19, 0.59)
      w.ledge(h.trim, u, floor + 0.71, 0.37, 0.11, 1.26, 0.62)
    }
    w.ledge(paint, door, floor + 2.93, 2.26, 0.58, 1.19, 0.59)
  }
  if (style === 'mission' || tall) {
    const out = depth && style === 'ladder' ? 0.17 : 1.08
    for (const s of [-1, 1]) {
      const u = door + s * (width / 2 + 0.11)
      w.ledge(paint, u, floor + 1.07, 0.23, 2.18, out + 0.12, out / 2)
      w.ledge(h.trim, u, floor + 2.08, 0.39, 0.12, out + 0.26, out / 2)
    }
    for (let j = 0; j < 16; j++) {
      const a = (j / 16 - 0.5) * Math.PI
      const z = a + Math.PI / 16
      const p = (theta: number) => w.pt(door + Math.sin(theta) * (width / 2 + 0.19),
        floor + 2.14 + 0.53 * Math.cos(theta), out)
      w.b.rod(paint, p(a), p(z), 0.21)
    }
  }
}

function plaster(w: Wall, u: number, y: number) {
  for (const side of [-1, 1]) {
    for (let j = 0; j < 9; j++) {
      const t = j / 8
      const x = u + side * (0.19 + t * 0.58)
      w.ledge(ivory, x, y - 0.13 * Math.sin(t * Math.PI), 0.087, 0.079, 0.091, 0.148)
    }
  }
  w.ledge(ivory, u, y, 0.26, 0.33, 0.1, 0.14)
  w.ledge(0xb9ad9c, u, y, 0.14, 0.21, 0.038, 0.21)
}

function curved(w: Wall, parts: Part[], h: Home, near: boolean) {
  const { style, paint, eave, trim, peak } = h
  const stepped = style === 'plum' || style === 'buff'
  const pointed = style === 'sage'
  const tiled = ['mission', 'sage', 'snow', 'buff'].includes(style)
  const three = style === 'pearl' || style === 'charcoal'
  const x = style === 'mission' ? 4.03 : pointed || style === 'buff' ? 2.19 : style === 'snow' ? 3.03 :
    three ? 4.06 : w.len / 2
  const width = style === 'plum' ? 6.58 : pointed || style === 'buff' ? 4.29 : style === 'mission' ? 4.46 :
    style === 'snow' ? 4.94 : three ? 5.13 : w.len - 0.79
  const top = tiled ? eave - 0.08 : three || stepped ? peak : eave
  const faces = bow(w, parts, x, width, eave - 3.23, top, paint, three ? 3 : style === 'sand' || style === 'honey' ? 4 : 5)
  if (style === 'mission') {
    // The shallow clay cap below the attic windows is separate from the
    // scalloped parapet rising behind it.
    for (let j = -12; j <= 12; j++) {
      const dy = Math.abs(j) / 12
      const height = dy < 0.41 ? 0.63 + 0.71 * Math.sqrt(1 - (dy / 0.42) ** 2) :
        dy < 0.54 ? 0.63 : 0.54 * (1.21 - dy)
      const u = w.len / 2 + j * w.len / 25
      block(w, parts, u, w.len / 25, 0.13, 0.37, peak, peak + height, paint)
      if (near) w.ledge(ivory, u, peak + height, w.len / 25 + 0.01, 0.083, 0.49, -0.05)
    }
  }
  if (!near) return
  if (style === 'mission') for (const u of [3.06, 3.99])
    windowPane(w, u, eave + 0.68, 0.78, 0.91, 1, 0.16, trim)
  for (const face of faces) {
    const u = face.len / 2
    if (pointed) archedLight(face, u, eave - 2.63, face.len - 0.09, ivory, true)
    else windowPane(face, u, eave - 2.59, face.len - (stepped ? 0.32 : 0.2), 1.79, face.len > 2 ? 2 : 1,
      0.05, three ? ivory : trim)
    if (tiled) {
      tileEdge(face, top)
      const ridge = w.pt(x, eave + 0.51, -0.3)
      w.b.triangle('flat', brick, face.pt(0, top, 0.11), face.pt(face.len, top, 0.11), ridge)
    } else {
      face.ledge(trim, u, eave - 0.43, face.len + 0.02, 0.135, 0.26, 0.12)
      face.ledge(trim, u, eave - 3.17, face.len + 0.01, 0.092, 0.18, 0.09)
    }
    if (stepped) face.ledge(trim, u, eave - 0.53, 0.16, 0.15, 0.22, 0.12)
    if (style === 'buff') face.ledge(paint, 0.09, peak - 0.33, 0.15, 0.76, 0.17, 0.1)
  }
  if (three) {
    const center = faces[1]
    plaster(center, center.len / 2, eave)
  }
}

function upper(w: Wall, parts: Part[], h: Home, near: boolean) {
  const { style, paint, eave, peak, trim } = h
  const upperY = eave - 2.45
  if (style === 'olive') {
    const room = projection(w, parts, 1.75, 3.22, eave - 3.24, eave, paint)
    roomRoof(room, parts, h, 'gable', 0x615848, peak + 0.32)
    if (!near) return
    windowPane(room, room.len / 2, upperY, 1.78, 1.69, 3)
    windowPane(w, 5.23, upperY, 2.03, 1.76, 2)
    w.ledge(trim, 5.23, upperY - 0.09, 2.44, 0.12, 0.71, 0.35)
    railing(w, 5.23, upperY - 0.06, 2.36, 0.66, trim)
  } else if (style === 'twin' || style === 'shingle' || style === 'ochre') {
    const tall = style === 'shingle'
    const centres = style === 'ochre' ? [2.08] : tall ? [2.04, 5.89] : [1.88, 5.56]
    for (const x of centres) {
      const top = style === 'ochre' ? eave - 2.86 : eave
      const faces = bow(w, parts, x, tall ? 3.32 : 2.96, eave - (style === 'twin' ? 3.19 : 6.35), top, paint)
      if (!near) continue
      for (const face of faces) {
        if (tall) for (let j = 0; j < 32; j++) {
          face.ledge(0x848464, face.len / 2, eave - 0.16 - j * 0.19, face.len, 0.02, 0.031, 0.02)
          for (let k = 0; k < 3; k++) face.ledge(0x848464, face.len * (k + 0.25 + (j % 2) * 0.52) / 3,
            eave - 0.07 - j * 0.19, 0.012, 0.18, 0.02, 0.02)
        }
        for (const y of tall ? [upperY, upperY - 3.15] : [top - 2.51])
          windowPane(face, face.len / 2, y, face.len - 0.17, 1.79, tall && face.len > 1 ? 2 : 1,
            0.06, style === 'ochre' ? ivory : trim)
        face.ledge(trim, face.len / 2, top - 0.05, face.len, 0.1, 0.23, 0.08)
      }
    }
    if (style === 'ochre') {
      roomRoof(panel(w, 4.11, 6.57, 1.19), parts, { paint, eave: eave - 3.17, peak: eave - 2.82 }, 'gable', trim, eave - 2.82, 1.37)
      if (!near) return
      windowPane(w, 2.14, upperY, 2.61, 1.91, 3)
      windowPane(w, 5.41, upperY, 1.06, 1.91, 1)
      roundel(w, 3.51, eave - 0.21, 0.36, 12, 0.09)
    }
    if (style === 'twin') {
      block(w, parts, 3.67, 2.52, 0.09, 0.41, peak, peak + 0.56, paint)
      if (near) plaster(w, 3.67, peak + 0.07)
    }
  } else if (style === 'ladder') {
    const wall = panel(w, 0.47, 6.46, 0.75)
    roomRoof(wall, parts, { eave: eave - 0.47, peak: peak + 0.08, paint }, 'gable', brick, peak + 0.08, 0.92)
    if (!near) return
    windowPane(w, 4.56, upperY - 3.16, 2.94, 1.72, 3, 0.062, trim)
    for (const u of [1.97, 4.93]) windowPane(w, u, upperY, 1.15, 1.63, 1, 0.067, trim)
    w.ledge(ivory, 1.74, upperY - 0.27, 2.67, 0.1, 0.95, 0.44)
    railing(w, 1.74, upperY - 0.26, 2.67, 0.91, ivory)
    for (const u of [2.74, 3.26]) w.ledge(trim, u, eave - 0.67, 0.051, 3.73, 0.07, 0.87)
    for (let j = 0; j < 12; j++) w.ledge(trim, 3, eave - 2.43 + j * 0.31, 0.54, 0.044, 0.06, 0.91)
  } else if (style === 'garden') {
    for (const u of [0.59, 5.79]) block(w, parts, u, 0.56, 4.61, 0.57, eave - 7.11, eave - 4.66, brick)
    if (near) {
      windowPane(w, 3.31, upperY, 3.97, 1.76, 4)
      w.ledge(ivory, 3.24, eave, w.len + 0.26, 0.23, 0.49, 0.22)
      for (const u of [0.59, 5.79]) {
        shrub(w, u, 1.23, 2.41)
        shrub(w, u, 2.84, 1.32)
      }
    }
  } else curved(w, parts, h, near)
}

export const irving44WestSite = (id: string) => homes.has(id)

export function irving44West(b: Batch, lot: Building, near: boolean, access?: Access, owned: MeshLambertMaterial[] = []) {
  const home = homes.get(lot.id)
  if (!home || home.anchor !== lot.p[0][0] || home.count !== lot.p.length) return
  const h = { ...home, reach: home.reach - 2.32 }
  const { style, eave, paint } = h
  const parts: Part[] = []
  if (style === 'cafe' || style === 'service') shop(b, lot, parts, h, near, owned)
  else if (style === 'turret') turret(b, lot, parts, h, near, access)
  else {
    if (style === 'ladder') h.width = 1.86
    if (style === 'ochre') h.width = 1.78
    const w = streetShell(b, lot, parts, h)
    roomRoof(w, parts, h, h.roof)
    const ground = ['plum', 'honey', 'olive', 'shingle', 'twin'].includes(style)
    if (ground) {
      block(w, parts, h.door, h.width + 0.14, 0, (h.recess ?? 0) + 0.06, eave - (style === 'shingle' ? 6.01 : 3.19), eave, paint)
      if (near) pairEntry(w, h, 'round')
    } else stairs(w, parts, h, near, access)
    upper(w, parts, h, near)
    if (style === 'sage' || style === 'buff') {
      const face = projection(w, parts, 5.13, 1.42, eave - 2.95, eave, paint)
      if (near) windowPane(face, face.len / 2, eave - 2.33, 1.15, 1.69, 2)
      if (near) tileEdge(face, eave)
    }
    if (near) {
      const y = pairDrive(w, h, h.enamel, ['scarlet', 'shingle', 'garden'].includes(style) ? 0 : 3)
      if (style === 'scarlet' || style === 'sand' || style === 'twin') {
        const u = w.len - 0.61
        if (style === 'scarlet' || style === 'twin') {
          w.ledge(h.trim, u, y + 1.11, 0.94, 2.22, 0.087, 0.056)
          w.ledge(style === 'scarlet' ? h.enamel : paint, u, y + 1.06, 0.84, 2.12, 0.066, 0.124)
          w.ledge(iron, u - 0.32, y + 1, 0.052, 0.15, 0.09, 0.178)
        } else gate(w, u, 0.92, h.enamel, true)
        driveway(w, u, u, h.reach, 0xb5aaa0, 0.94)
      }
      if (style === 'ladder') {
        w.ledge(h.enamel, 2.69, y + 1, 0.63, 1.99, 0.09, 0.06)
        windowPane(w, 2.69, y + 1.34, 0.58, 0.56, 2, 0.15, h.trim)
      }
      if (style === 'charcoal') for (const u of [1.69, 6.81]) shrub(w, u, 1.48, 3.78)
    }
  }
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
