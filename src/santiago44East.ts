import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, roundel, shell, shrub, tileEdge, windowPane, type Part } from './houseDetails'
import { block, projection } from './surveyDetails'
import { avenueSteps, balcony, garageArch, roomRoof, streetShell } from './rowHouse'
import { pairDrive, pairEntry, pairedRooms, quoins, shutters, sideDoor, yardFence, type PairHouse } from './avenuePair'
import { driveway } from './forestView'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  recess: number
  style: 'santiago' | 'gray' | 'blue' | 'checks' | 'lemon' | 'blush' | 'terrace' | 'ash' | 'tile' | 'vent'
    | 'sand' | 'orange' | 'powder' | 'mint' | 'diamond' | 'ocean' | 'ivory' | 'sage' | 'rose' | 'black'
}

// East side of 44th from Santiago to Taraval. The end buildings use the
// cross street for access. Origins for the two flights span the full chord.
const homes = new Map<string, Home>([
  ['0082888', { anchor: -8944.87, count: 8, edge: 4, end: 7, outline: 'plain', style: 'santiago', trim: 0xeee2cc,
    paint: 0xe8ddc4, roof: 'flat', eave: 29.94, peak: 30.37, door: 9.21, garage: 13.61, cut: 13.6, reach: 2.9,
    enamel: 0xe4d6bf, span: 4.3, width: 1.34, recess: 0.32 }],
  ['0090272', { anchor: -8946.83, count: 4, edge: 2, outline: 'plain', style: 'gray', trim: 0xe9e6db,
    paint: 0xbbb9ad, roof: 'gable', eave: 29.71, peak: 31.04, door: 2.52, garage: 5.48, cut: 4.24, reach: 5.9,
    enamel: 0xe3dfd9, span: 2.43, width: 1.68, recess: 0.33 }],
  ['0090561', { anchor: -8947.55, count: 4, edge: 2, outline: 'plain', style: 'blue', trim: 0x3186da,
    paint: 0x2c81d0, roof: 'flat', eave: 29.96, peak: 30.46, door: 1.77, garage: 5.46, cut: 4.66, reach: 5.89,
    enamel: 0xdcc5a1, span: 2.47, width: 1.68, recess: 0.34 }],
  ['0081938', { anchor: -8948.75, count: 4, edge: 2, outline: 'plain', style: 'checks', trim: 0x495379,
    paint: 0xeeeef0, roof: 'slope', eave: 30.08, peak: 31.12, door: 1.93, garage: 5.61, cut: 5.44, reach: 5.62,
    enamel: 0xe5e5ed, span: 2.56, width: 1.68, recess: 0.39 }],
  ['0104082', { anchor: -8949.56, count: 8, edge: 6, outline: 'plain', style: 'lemon', trim: 0x363942,
    paint: 0xede9ba, roof: 'gable', eave: 29.58, peak: 30.78, door: 1.56, garage: 5.3, cut: 5.79, reach: 6.53,
    enamel: 0xe2ddbf, span: 2.4, width: 1.68, recess: 0.38 }],
  ['0092901', { anchor: -8950.19, count: 8, edge: 6, outline: 'plain', style: 'blush', trim: 0xf3ede3,
    paint: 0xe5d3cc, roof: 'hip', eave: 29.55, peak: 30.89, door: 1.79, garage: 5.18, cut: 6.41, reach: 6.49,
    enamel: 0xe4dfd8, span: 2.56, width: 1.68, recess: 0.32 }],
  ['0045195', { anchor: -8945.91, count: 8, edge: 6, outline: 'plain', style: 'terrace', trim: 0xe4dfdb,
    paint: 0xded6ca, roof: 'gable', eave: 29.39, peak: 30.68, door: 1.88, garage: 5.31, cut: 4.4, reach: 6.32,
    enamel: 0xedebe4, span: 2.49, width: 1.92, recess: 0.4 }],
  ['0084245', { anchor: -8948.72, count: 6, edge: 4, outline: 'plain', style: 'ash', trim: 0x465260,
    paint: 0xede9d7, roof: 'hip', eave: 29.35, peak: 30.61, door: 1.49, garage: 5.18, cut: 5.41, reach: 6.47,
    enamel: 0xe5ded1, span: 2.42, width: 1.92, recess: 0.44 }],
  ['0098488', { anchor: -8952.61, count: 4, edge: 2, outline: 'plain', style: 'tile', trim: 0xe7e7ee,
    paint: 0xe8e7ee, roof: 'gable', eave: 29.26, peak: 30.58, door: 2.11, garage: 5.6, cut: 5.26, reach: 6.54,
    enamel: 0xedede6, span: 2.6, width: 1.68, recess: 0.36 }],
  ['0071135', { anchor: -8950.86, count: 4, edge: 2, outline: 'plain', style: 'vent', trim: 0xf7f6ee,
    paint: 0xcfd4d0, roof: 'hip', eave: 29.12, peak: 30.44, door: 5.76, garage: 2.1, cut: 1.83, reach: 6.42,
    enamel: 0xebeae3, span: 2.39, width: 1.68, recess: 0.31 }],
  ['0130111', { anchor: -8968.38, count: 6, edge: 0, end: 3, outline: 'plain', style: 'sand', trim: 0xe1d7bf,
    paint: 0xd2c7b6, roof: 'flat', eave: 29.17, peak: 29.89, door: 5.11, garage: 1.95, cut: 2.14, reach: 6.4,
    enamel: 0xe5ddcb, span: 2.36, width: 1.68, recess: 0.33 }],
  ['0109118', { anchor: -8956.17, count: 4, edge: 2, outline: 'plain', style: 'orange', trim: 0xe1d6b5,
    paint: 0xdbd5ac, roof: 'gable', eave: 28.99, peak: 29.96, door: 1.63, garage: 5.63, cut: 5.1, reach: 6.37,
    enamel: 0xf3e6c8, span: 2.52, width: 1.92, recess: 0.38 }],
  ['0116912', { anchor: -8956.91, count: 4, edge: 2, outline: 'plain', style: 'powder', trim: 0xedede6,
    paint: 0x94b4d2, roof: 'hip', eave: 28.67, peak: 29.78, door: 1.99, garage: 5.49, cut: 5.11, reach: 6.42,
    enamel: 0xd9dce2, span: 2.44, width: 1.68, recess: 0.37 }],
  ['0115207', { anchor: -8957.67, count: 4, edge: 2, outline: 'plain', style: 'mint', trim: 0xe5e8e3,
    paint: 0xb9cfb4, roof: 'hip', eave: 28.46, peak: 29.29, door: 2.04, garage: 5.74, cut: 4.47, reach: 6.4,
    enamel: 0xdfdfd7, span: 2.5, width: 1.68, recess: 0.35 }],
  ['0144993', { anchor: -8961.36, count: 6, edge: 2, end: 5, outline: 'plain', style: 'diamond', trim: 0xeeece4,
    paint: 0xc5c6a7, roof: 'hip', eave: 28.31, peak: 29.57, door: 1.49, garage: 5.64, cut: 5.35, reach: 6.64,
    enamel: 0xeee9da, span: 2.55, width: 1.34, recess: 0.88 }],
  ['0147002', { anchor: -8962.13, count: 6, edge: 2, end: 5, outline: 'plain', style: 'ocean', trim: 0xf5eee1,
    paint: 0xa58e7f, roof: 'flat', eave: 28.33, peak: 28.68, door: 1.42, garage: 5.63, cut: 5.71, reach: 6.69,
    enamel: 0x4881ae, span: 2.36, width: 1.34, recess: 0.89 }],
  ['0112381', { anchor: -8960.0, count: 4, edge: 2, outline: 'plain', style: 'ivory', trim: 0x424349,
    paint: 0xe0dac0, roof: 'flat', eave: 28.24, peak: 28.85, door: 1.53, garage: 5.44, cut: 4.44, reach: 6.36,
    enamel: 0xf0ebde, span: 2.4, width: 1.68, recess: 0.46 }],
  ['0082047', { anchor: -8960.82, count: 8, edge: 6, outline: 'plain', style: 'sage', trim: 0xe3e6de,
    paint: 0x888f81, roof: 'hip', eave: 28.05, peak: 29.13, door: 1.85, garage: 5.41, cut: 5.29, reach: 6.45,
    enamel: 0x909291, span: 2.5, width: 1.68, recess: 0.37 }],
  ['0076705', { anchor: -8962.64, count: 8, edge: 6, outline: 'plain', style: 'rose', trim: 0xf1ede5,
    paint: 0xbd9691, roof: 'hip', eave: 27.98, peak: 29.03, door: 1.95, garage: 5.6, cut: 5.3, reach: 5.49,
    enamel: 0x756157, span: 2.48, width: 1.68, recess: 0.31 }],
  ['0114244', { anchor: -8978.0, count: 4, edge: 0, outline: 'plain', style: 'black', trim: 0x24262a,
    paint: 0xbfa690, roof: 'hip', eave: 27.71, peak: 28.53, door: 1.96, garage: 5.64, cut: 5.76, reach: 4.62,
    enamel: 0x292931, span: 2.48, width: 1.92, recess: 0.42 }],
])

export const santiago44EastSite = (id: string) => homes.has(id) || id === '0012229'

// The projecting bay and balcony face 44th. Both entrances face Santiago.
function corner(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { eave, paint, trim } = h
  const side = streetShell(b, { ...lot, p: [...lot.p.slice(0, 5), lot.p[7]] }, parts, { ...h, edge: 3, end: 4 })
  const w = new Wall(b, ...lot.p[4], ...lot.p[7])
  const mid = w.len / 2, y = eave - 2.86
  const bay = projection(w, parts, mid / 2, mid, y, eave, paint)
  const r = panel(w, mid, w.len, 0)
  roomRoof(bay, parts, h, 'flat')
  roomRoof(r, parts, h, 'flat', 0x736a63, eave + 0.15)
  block(side, parts, h.door, 1.56, 0.04, 0.46, y, eave, paint)
  if (!near) return
  pairEntry(side, h, 'bars')
  pairDrive(side, h, h.enamel, 0, 0xb9b0a2, 3)
  for (const x of [1.77, 6.61, 11.4, 13.47])
    windowPane(side, x, y + 0.75, x < 10 ? 1.84 : 1.14, 1.59, 2, 0.047, iron)
  side.face('brick', 0xb48470, h.door - 0.72, lot.base + 2.41, 1.44, eave - lot.base - 2.41, 0.083)
  windowPane(bay, mid / 2, y + 0.63, 1.54, 1.86, 2, 0.06, iron)
  windowPane(r, mid / 2, y + 0.24, 2.63, 1.92, 3, 0.055, iron)
  balcony(r, mid - 0.11, y, trim, false)
  for (const x of [1.89, 5.69]) {
    windowPane(w, x, y - 1.36, 1.38, 0.62, 2, 0.053, trim)
    for (let i = -4; i <= 4; i++) w.ledge(iron, x + i * 0.14, y - 1.05, 0.028, 0.68, 0.03, 0.14)
    shrub(w, x + 0.62, 0.71, 1.03)
  }
}

function siding(w: Wall, y: number, color: number) {
  for (let i = 0; i < 14; i++)
    w.ledge(color, w.len / 2, y + i * 0.207, w.len, 0.025, 0.038, 0.012)
}

// A pair of elevated entrances interrupt the row of sidewalk gates.
function stairs(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { paint, trim, recess, eave, garage } = h
  const diamond = h.style === 'diamond', y = eave - 2.82
  const w = streetShell(b, lot, parts, h)
  const bay = projection(w, parts, w.len - 2.15, 4.3, y, eave, paint)
  const wing = panel(w, 0, w.len - 4.3, 0.09)
  roomRoof(bay, parts, h, h.roof, 0x4f5057, h.peak, 4.1)
  roomRoof(wing, parts, h, 'flat', 0x706a62, eave + 0.18)
  const back = panel(w, 0, w.len, -recess)
  avenueSteps(back, h, y, 4.21, recess, near, access, -1, 0xb2ac9f)
  if (diamond) {
    const grade = b.at(...point(w, 3.2, h.reach - 0.41))
    block(w, parts, 3.2, 1.65, h.reach - 0.37, 0.076, grade - 0.19, grade + 0.15, ivory)
    yardFence(w, parts, 2.37, h.reach - 0.41, near, ivory, 0.31, 0.085)
    yardFence(w, parts, 4.03, h.reach - 0.41, near, ivory, 0.31, 0.085)
  }
  if (!near) return
  const floor = pairDrive(w, h, h.enamel, 0)
  siding(bay, y, diamond ? 0x8a8c70 : 0x745f53)
  windowPane(bay, bay.len / 2, y + 0.38, 2.31, 1.95, 3, 0.063, ivory)
  bay.ledge(ivory, bay.len / 2, y + 0.86, 2.31, 0.071, 0.052, 0.132)
  windowPane(w, 2.94, y + 0.86, 0.78, 1.59, 1, 0.052, trim)
  // The return on the garage side follows the stair down to the walk.
  const u = h.door + h.width / 2
  const foot = b.at(...point(back, u, 5.31))
  for (let j = 0; j < 12; j++) {
    const rise = (y - foot) * (1 - j / 12) + 0.88
    back.ledge(paint, u, foot + rise / 2 - 0.14, 0.16, rise + 0.24, 4.21 / 12, 1.1 + 4.21 * (j + 0.5) / 12)
  }
  b.rod(trim, back.pt(u, y + 0.94, 1.1), back.pt(u, foot + 0.94, 5.31), 0.071)
  if (diamond) {
    const low = panel(w, 2.31, 4.09, h.reach - 0.41)
    driveway(w, 3.2, 3.2, h.reach - 0.41, 0x82534a, 1.62)
    for (let i = 0; i <= 9; i++) {
      const x = 0.09 + i * 0.18
      low.ledge(ivory, x, b.at(...point(low, x, 0)) + 0.23, 0.055, 0.39, 0.057, 0.04)
    }
    shrub(w, 3.27, 2.88, 0.63)
    windowPane(w, garage, floor + 1.49, 1.11, 0.26, 1, 0.139, trim)
    for (const a of [-1, 1]) for (const c of [-1, 1])
      b.rod(0x887f6c, w.pt(garage + a * 0.84, floor + 0.87, 0.146),
        w.pt(garage, floor + 0.87 + c * 0.53, 0.146), 0.044)
    for (let i = -5; i <= 5; i++) back.ledge(iron, h.door + i * 0.116, y + 1.11, 0.025, 2.22, 0.038, 0.12)
  } else {
    // Small fish on the blue roll-up, above the painted waterline.
    for (const [x, dy] of [[-0.74, 1.59], [0.12, 1.11], [-0.25, 0.66]]) {
      const u = garage + x, v = floor + dy
      b.rod(0xe59650, w.pt(u - 0.079, v, 0.18), w.pt(u + 0.079, v + 0.03, 0.18), 0.188)
      b.triangle('flat', 0xe59650, w.pt(u - 0.064, v, 0.18), w.pt(u - 0.22, v - 0.09, 0.18), w.pt(u - 0.22, v + 0.09, 0.18))
    }
    w.ledge(0x214a61, garage, floor + 0.11, h.span, 0.21, 0.047, 0.141)
  }
}

function paired(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { style: s, eave, paint, trim, door, garage, width } = h
  const right = ['blush', 'terrace', 'ash', 'tile', 'sand'].includes(s)
  const roof = s === 'lemon' || s === 'tile' ? 0x984938
    : ['gray', 'blush', 'terrace', 'orange', 'mint', 'black'].includes(s) ? 0x704d42 : 0x54565b
  const { w, l, r } = pairedRooms(b, lot, parts, { ...h, project: right ? 'right' : 'left' }, roof)
  const y = eave - 2.9
  if (s === 'blue') {
    yardFence(w, parts, 0.14, h.reach, near, ivory, 0.88, 0.093)
    yardFence(w, parts, 3.34, h.reach, near, ivory, 0.88, 0.093)
  }
  if (!near) return
  const brick = s === 'sage' || s === 'ivory' || s === 'rose'
  if (brick) {
    const tint = s === 'rose' ? 0xffdfae : s === 'ivory' ? 0xe4b69d : 0xe79983
    const x = door - width / 2 - 0.06, end = door + width / 2 + 0.06
    const veneer = (start: number, bottom: number, length: number) => {
      const stone = s === 'rose'
      const c = stone ? 0xb49981 : tint
      w.face(stone ? 'stucco' : 'brick', c, start, bottom, length, y - bottom, 0.022, [0, 0, length / 3.4, (y - bottom) / 3.4])
      if (stone) for (let v = y - 0.23; v > bottom; v -= 0.23)
        w.ledge(0x957c65, start + length / 2, v, length, 0.027, 0.025, 0.037)
    }
    veneer(0, lot.base - 0.35, x)
    veneer(end, lot.base - 0.35, w.len - end)
    veneer(x, y - 0.48, end - x)
  }
  const arch = ['lemon', 'terrace', 'ash', 'tile', 'ivory', 'sage'].includes(s)
  const red = 0x9b4942
  // End private paving at the sidewalk without shifting the garage axis.
  const reach = h.reach - 2.6
  const paving = { ...h, reach, cut: garage + (h.cut - garage) * reach / h.reach }
  const gate = pairEntry(w, paving, arch ? 'round' : s === 'checks' || s === 'rose' || s === 'blue' ? 'cross' : 'bars',
    s === 'blush' ? red : 0xb7ac9a)
  if (arch) garageArch(w, door, width, gate, brick ? 0x925949 : paint, s === 'terrace' ? 0.86 : 0.38)
  const lights = ['blue', 'checks', 'orange', 'rose', 'black'].includes(s) ? 0 : s === 'powder' ? 3 : 2
  const base = pairDrive(w, paving, s === 'orange' ? 0xb96244 : s === 'powder' ? paint : h.enamel, lights,
    s === 'mint' ? red : 0xb4a998, s === 'checks' || s === 'powder' ? 3 : 2)
  if (s === 'black') {
    for (const sign of [-1, 1])
      roundel(w, garage + sign * 1.58, base + 1.76, 0.15, 4, 0.09)
  }
  if (s === 'sage') {
    // Two red planting beds flank the path to the gate.
    for (const [x, span] of [[0.49, 0.94], [3.33, 1.21], [7.15, 0.75]]) {
      driveway(w, x, x, reach, red, span)
      for (const d of [reach * 0.34, reach * 0.83]) {
        const ground = b.at(...point(w, x, d))
        b.solid('crown', 0x526337, ...w.pt(x, ground + 0.26, d), 0.68, 0.55, 0.72)
      }
    }
  }
  if (s === 'checks') for (let j = 0; j < 4; j++) for (let i = -1; i <= 1; i++) {
    if ((j + i) % 2 === 0)
      w.ledge(trim, garage + i * h.span / 3, base + (j + 0.5) * 0.55, h.span / 3 - 0.09, 0.46, 0.031, 0.128)
  }
  if (s === 'blue') for (let i = -1; i <= 1; i++)
    windowPane(w, garage + i * 0.64, base + 1.74, 0.39, 0.31, 1, 0.135, ivory)
  if (s === 'tile') garageArch(w, garage, h.span, base, paint, 0.32)
  for (const face of [l, r]) {
    const left = face === l, mid = face.len / 2
    const rail = left ? s === 'lemon' || s === 'terrace' : ['blue', 'checks', 'blush', 'ash', 'powder', 'black'].includes(s)
    const wide = left ? s === 'vent' || s === 'sand' : !['tile', 'orange', 'terrace', 'gray', 'black'].includes(s)
    const span = wide ? 2.47 : s === 'lemon' || s === 'mint' ? 1.37 : 1.67
    const bottom = y + (rail ? 0.29 : wide ? 0.49 : 0.78)
    const frame = ['lemon', 'ash', 'terrace', 'ivory', 'checks'].includes(s) ? 0x62616a : ivory
    if (s === 'rose' || s === 'ivory' || s === 'sand' && left) siding(face, y, s === 'rose' ? 0x886965 : 0xa19a84)
    windowPane(face, mid, bottom, span, eave - bottom - 0.36, wide ? 3 : 2, 0.069, frame)
    if (wide && !rail) face.ledge(frame, mid, bottom + 0.46, span, 0.063, 0.045, 0.143)
    if (rail) balcony(face, s === 'terrace' ? face.len : s === 'lemon' ? span + 0.12 : span + 0.55, bottom, trim, false)
    if (!left && (s === 'blush' || s === 'ash' || s === 'ivory')) quoins(face, y, paint)
    if (left && (s === 'ivory' || s === 'powder')) shutters(face, bottom, span, s === 'ivory' ? 0xb7ae96 : 0x86a9ce, true)
    if (left && s === 'ash') face.ledge(trim, mid, bottom - 0.19, span + 0.21, 0.24, 0.24, 0.11)
  }
  if (s === 'vent') {
    const center = l.len / 2
    b.triangle('flat', paint, l.pt(0, eave - 0.26, 0.18), l.pt(l.len, eave - 0.26, 0.18), l.pt(center, eave + 0.61, 0.18))
    for (const x of [0, l.len]) b.rod(ivory, l.pt(x, eave - 0.26, 0.19), l.pt(center, eave + 0.61, 0.19), 0.11)
    for (const x of [4.06, 6.94]) shrub(w, x, 0.78, 0.83)
  }
  if (s === 'gray' || s === 'vent') roundel(l, l.len / 2, eave + (s === 'gray' ? 0.43 : 0.17), 0.196, 12, 0.225)
  if (s === 'tile' || s === 'lemon') tileEdge(right ? l : r, eave)
  if (s === 'checks' || s === 'orange') for (const x of [0.39, l.len - 0.39])
    l.ledge(s === 'checks' ? trim : paint, x, y - 0.16, 0.36, 0.36, 0.59, -0.24)
  if (s === 'powder' || s === 'checks' || s === 'tile' || s === 'blue' || s === 'black') {
    const size = s === 'powder' ? 2.87 : s === 'black' ? 0.77 : 1.42
    for (const x of [0.41, 3.39]) shrub(w, x, 1.05, size)
  }
}

// Retail frontage on Taraval with a recessed corner door. The long 44th
// Avenue elevation has clerestory windows, then a separate lower service wing.
function shop(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p, y = lot.base, paint = 0xb7bec2, roof = 0x383539
  const main = new Wall(b, ...p[4], ...p[5])
  const side = new Wall(b, ...p[3], ...p[4])
  const rear = new Wall(b, ...p[1], ...p[2])
  const joint = point(main, main.len, -side.len)
  shell(b, parts, [p[3], p[4], point(main, 0.31, 0), point(main, 0.31, -0.71),
    point(main, 2.71, -0.71), point(main, 2.71, 0), p[5], joint], y - 1, 25.1, paint)
  shell(b, parts, [p[0], p[1], p[2], joint], y - 1, 24.17, paint)
  block(main, parts, 1.53, 2.55, 0.08, 0.86, y + 2.89, 25.1, paint)
  block(main, parts, main.len / 2, main.len + 1.15, 1.31, 1.41, 24.77, 25.14, roof)
  block(side, parts, side.len / 2, side.len + 0.89, 0.57, 0.7, 24.79, 25.13, roof)
  block(side, parts, side.len - 1.93, 3.85, 0.04, 0.51, 25.12, 27.88, paint)
  if (!near) return
  // The later cross-street view shows an ochre finish below the windows.
  side.face('stucco', 0xd0a447, 0.08, y - 0.39, side.len - 3.98, 23.24 - y + 0.39, 0.021)
  side.ledge(roof, 10.12, 24.08, 13.99, 1.69, 0.12, 0.053)
  windowPane(side, 10.12, 23.27, 13.9, 1.57, 8, 0.125, roof)
  side.ledge(0xe1dbca, side.len - 2.04, 23.83, 3.29, 0.94, 0.159, 0.118)
  for (let i = 0; i < 13; i++) shrub(side, 2.56 + i * 1.11, 0.41, 0.44)
  main.ledge(roof, main.len / 2 + 1.35, y + 1.94, main.len - 2.73, 2.13, 0.1, 0.05)
  windowPane(main, main.len / 2 + 1.34, y + 0.96, main.len - 2.84, 1.94, 6, 0.12, roof)
  const back = panel(main, 0, main.len, -0.71)
  windowPane(back, 1.51, y + 0.14, 2.35, 2.69, 2, 0.032, roof)
  back.ledge(roof, 1.51, y + 1.13, 2.35, 0.13, 0.1, 0.113)
  driveway(back, 1.51, 1.51, 3.71, 0xb6aca1, 2.27)
  sideDoor(rear, 8.11, 1.86, ivory, 3.15)
  const floor = b.at(...point(rear, 3.12, 0))
  rear.ledge(paint, 3.12, floor + 1.15, 5.44, 2.31, 0.12, 0.061)
  for (let i = 0; i < 7; i++) rear.ledge(0x878787, 3.12, floor + i * 0.376, 5.44, 0.033, 0.03, 0.135)
  driveway(rear, 3.12, 3.12, 3.15, 0xbbaea1, 5.48)
}

export function santiago44East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const h = homes.get(lot.id), parts: Part[] = []
  if (lot.id === '0012229') {
    if (lot.p.length !== 6 || lot.p[0][0] !== -8969.45) return
    shop(b, lot, parts, near)
  } else {
    if (!h || lot.p.length !== h.count || lot.p[0][0] !== h.anchor) return
    if (h.style === 'santiago') corner(b, lot, parts, h, near)
    else if (h.style === 'diamond' || h.style === 'ocean') stairs(b, lot, parts, h, near, access)
    else paired(b, lot, parts, h, near)
  }
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
