import { type Batch, type Building, Wall } from './geometry'
import { bow, iron, ivory, panel, point, railing, roundel, sash, shrub, tileEdge, type Part } from './houseDetails'
import { block, gate } from './surveyDetails'
import { driveway } from './forestView'
import { balcony, garageArch } from './rowHouse'
import { fanlights, pairDrive, pairedRooms, pairEntry, shutters, splitRooms, type PairHouse } from './avenuePair'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  style: 'taraval' | 'slate' | 'blue' | 'iron' | 'chimney' | 'aqua' | 'turret' | 'peach'
    | 'brown' | 'dove' | 'gold' | 'gallery' | 'mint' | 'pink' | 'glass' | 'cream'
    | 'brick' | 'siding' | 'taupe' | 'balcony' | 'wood' | 'lemon' | 'emerald'
}

const homes = new Map<string, Home>([
  ['0154090', { anchor: -9069.56, count: 4, edge: 2, style: 'taraval', paint: 0xe7e7e4, trim: 0x474848,
    eave: 23.22, peak: 23.72, roof: 'flat', outline: 'plain', garage: 5.85, span: 2.56, cut: 5.85, reach: 5.02,
    enamel: 0x4a4843, door: 2.16, width: 1.36, recess: 0 }],
  ['0151473', { anchor: -9070.29, count: 4, edge: 2, style: 'slate', paint: 0x4a4d54, trim: 0xc6c7bf,
    eave: 23.17, peak: 24.16, roof: 'slope', outline: 'plain', garage: 1.92, span: 2.56, cut: 1.92, reach: 4.85,
    enamel: 0xe5e1dc, door: 5.85, width: 1.36, recess: .35 }],
  ['0151553', { anchor: -9071.08, count: 4, edge: 2, style: 'blue', paint: 0x688cae, trim: 0xf2efe5,
    eave: 23.07, peak: 23.6, roof: 'flat', outline: 'plain', garage: 5.92, span: 2.57, cut: 5.92, reach: 5.19,
    enamel: 0xf4f3e9, door: 1.92, width: 1.36, recess: .29 }],
  ['0153655', { anchor: -9071.86, count: 6, edge: 2, style: 'iron', paint: 0xc47d49, trim: 0xf2eee3,
    eave: 23.07, peak: 24.46, roof: 'gable', outline: 'plain', garage: 1.69, span: 2.49, cut: 1.69, reach: 5.08,
    enamel: 0xeeece1, door: 5.05, width: 1.36, recess: .38, project: 'right' }],
  ['0142727', { anchor: -9068.3, count: 6, edge: 4, style: 'chimney', paint: 0x6c716b, trim: 0x47423c,
    eave: 23.03, peak: 24.48, roof: 'gable', outline: 'plain', garage: 5.32, span: 2.45, cut: 5.32, reach: 6.22,
    enamel: 0x784f33, door: 1.79, width: 1.36, recess: .56, project: 'left' }],
  ['0154588', { anchor: -9080.75, count: 4, edge: 0, style: 'aqua', paint: 0xf0efe6, trim: 0x25ab9e,
    eave: 22.85, peak: 23.15, roof: 'flat', outline: 'plain', garage: 5.6, span: 2.61, cut: 5.6, reach: 6.92,
    enamel: 0xdbdeda, door: 1.83, width: 1.36, recess: .61 }],
  ['0135078', { anchor: -9069.11, count: 6, edge: 2, style: 'turret', paint: 0xe7e5d6, trim: 0xeeece0,
    eave: 23.22, peak: 25, roof: 'hip', outline: 'plain', garage: 1.89, span: 2.58, cut: 1.89, reach: 7.77,
    enamel: 0xe0dcd0, door: 5.07, width: 1.36, recess: .58 }],
  ['0135880', { anchor: -9070.23, count: 4, edge: 2, style: 'peach', paint: 0xe7dece, trim: 0xd8a889,
    eave: 23.19, peak: 25.05, roof: 'gable', outline: 'plain', garage: 5.48, span: 2.61, cut: 5.48, reach: 7.28,
    enamel: 0xe3d7bf, door: 1.86, width: 1.36, recess: .44, project: 'left' }],
  ['0137653', { anchor: -9072.42, count: 8, edge: 6, style: 'brown', paint: 0x988371, trim: 0x604e40,
    eave: 22.76, peak: 24.14, roof: 'gable', outline: 'plain', garage: 5.82, span: 2.59, cut: 5.82, reach: 7.73,
    enamel: 0x6e5744, door: 1.91, width: 1.36, recess: .32, project: 'left' }],
  ['0095989', { anchor: -9073.22, count: 10, edge: 8, style: 'dove', paint: 0xb5c1c8, trim: 0x474c4f,
    eave: 22.61, peak: 23.74, roof: 'gable', outline: 'plain', garage: 5.57, span: 2.65, cut: 5.57, reach: 7.7,
    enamel: 0xe6e7e2, door: 1.88, width: 1.36, recess: .52, project: 'left' }],
  ['0070900', { anchor: -9069.54, count: 10, edge: 6, style: 'gold', paint: 0x405c77, trim: 0xe7c762,
    eave: 22.34, peak: 23.23, roof: 'hip', outline: 'plain', garage: 5.33, span: 2.52, cut: 5.33, reach: 7.15,
    enamel: 0x435b71, door: 1.83, width: 1.36, recess: .44, project: 'left' }],
  ['0127627', { anchor: -9072.89, count: 4, edge: 2, style: 'gallery', paint: 0x997859, trim: 0xe6dfc8,
    eave: 22.43, peak: 23.61, roof: 'hip', outline: 'plain', garage: 5.68, span: 2.61, cut: 5.68, reach: 7.04,
    enamel: 0x6f533c, door: 1.84, width: 1.36, recess: .79, project: 'left' }],
  ['0141310', { anchor: -9075.46, count: 8, edge: 6, style: 'mint', paint: 0xc2d7bd, trim: 0xeef2df,
    eave: 22.09, peak: 23.49, roof: 'gable', outline: 'plain', garage: 5.42, span: 2.55, cut: 5.42, reach: 7.72,
    enamel: 0xeae4d8, door: 1.83, width: 1.36, recess: .68, project: 'left' }],
  ['0140416', { anchor: -9086.27, count: 8, edge: 0, style: 'pink', paint: 0xe2aca0, trim: 0xf0e4d9,
    eave: 22.01, peak: 23.03, roof: 'gable', outline: 'plain', garage: 5.43, span: 2.48, cut: 5.43, reach: 7.7,
    enamel: 0xe8e3da, door: 1.8, width: 1.36, recess: .47, project: 'left' }],
  ['0141516', { anchor: -9077.05, count: 8, edge: 6, style: 'glass', paint: 0xd8dad1, trim: 0x8c9590,
    eave: 21.89, peak: 22.56, roof: 'flat', outline: 'plain', garage: 5.76, span: 2.59, cut: 5.76, reach: 8.0,
    enamel: 0xeeece5, door: 1.87, width: 1.36, recess: .93 }],
  ['0142002', { anchor: -9077.84, count: 8, edge: 6, style: 'cream', paint: 0xe7dabc, trim: 0x754936,
    eave: 21.8, peak: 22.82, roof: 'slope', outline: 'plain', garage: 5.44, span: 2.58, cut: 5.44, reach: 7.66,
    enamel: 0x473631, door: 1.77, width: 1.36, recess: .47, project: 'left' }],
  ['0138945', { anchor: -9088.53, count: 8, edge: 0, style: 'brick', paint: 0xebd4b5, trim: 0xf2e3cf,
    eave: 21.6, peak: 22.69, roof: 'gable', outline: 'plain', garage: 5.56, span: 2.58, cut: 5.56, reach: 7.77,
    enamel: 0xb69772, door: 1.88, width: 1.36, recess: .71, project: 'left' }],
  ['0032272', { anchor: -9061.63, count: 12, edge: 10, style: 'siding', paint: 0xbdb7a5, trim: 0xf1ece0,
    eave: 21.55, peak: 22.66, roof: 'gable', outline: 'plain', garage: 5.49, span: 2.62, cut: 5.49, reach: 7.75,
    enamel: 0xeae8df, door: 1.21, width: 1.36, recess: .41, project: 'left' }],
  ['0148466', { anchor: -9088.3, count: 8, edge: 0, style: 'taupe', paint: 0xa28978, trim: 0xf3e9df,
    eave: 21.39, peak: 22.44, roof: 'gable', outline: 'plain', garage: 5.76, span: 2.58, cut: 5.76, reach: 9.58,
    enamel: 0xeae3d9, door: 1.86, width: 1.36, recess: .35, project: 'left' }],
  ['0135561', { anchor: -9079.18, count: 10, edge: 6, style: 'balcony', paint: 0xeae6d4, trim: 0x335e93,
    eave: 21.47, peak: 22.57, roof: 'gable', outline: 'plain', garage: 4.95, span: 2.47, cut: 4.95, reach: 9.959999999999999,
    enamel: 0xe9e0d5, door: 1.81, width: 1.36, recess: .44, project: 'left' }],
  ['0142513', { anchor: -9082.66, count: 6, edge: 2, style: 'wood', paint: 0xad9c82, trim: 0xe4dfcf,
    eave: 20.93, peak: 21.84, roof: 'flat', outline: 'plain', garage: 3.56, span: 2.53, cut: 3.56, reach: 5.72,
    enamel: 0xdddaca, door: 1.04, width: 1.09, recess: .36, project: 'left' }],
  ['0147544', { anchor: -9085.33, count: 4, edge: 1, style: 'lemon', paint: 0xe5d199, trim: 0xf8f2e3,
    eave: 20.71, peak: 21.64, roof: 'gable', outline: 'plain', garage: 2.02, span: 2.57, cut: 2.02, reach: 4.76,
    enamel: 0xe0d8be, door: 4.49, width: 1.36, recess: .52, project: 'left' }],
  ['0148706', { anchor: -9086.93, count: 4, edge: 1, style: 'emerald', paint: 0x137451, trim: 0xf8f2e3,
    eave: 20.36, peak: 21.39, roof: 'hip', outline: 'plain', garage: 6.41, span: 2.52, cut: 6.41, reach: 4.88,
    enamel: 0x175736, door: 4.08, width: 1.36, recess: .47, project: 'right' }],
])

export const taraval45EastSite = (id: string) => homes.has(id)

function vent(face: Wall, y: number, paint: number) {
  const x = face.len / 2
  face.ledge(paint, x, y, 0.42, 0.58, 0.07, 0.055)
  for (let k = -2; k <= 2; k++) face.ledge(iron, x, y + k * 0.094, 0.29, 0.048, 0.04, 0.105)
}

function shelf(face: Wall, y: number, width: number, paint: number, count: number) {
  const x = face.len / 2
  face.ledge(paint, x, y, width, 0.113, 0.39, 0.15)
  for (let k = 0; k < count; k++) {
    const u = x + (width - 0.39) * (k / (count - 1) - 0.5)
    face.b.rod(paint, face.pt(u, y - 0.29, 0), face.pt(u, y - 0.06, 0.32), 0.115)
  }
}

// The two houses against Ulloa have opposite half-flights between the wings.
function split(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { eave, door, width, trim, reach } = h
  const green = h.style === 'emerald'
  const { w, high, low, entry, x, u, floor, lower } =
    splitRooms(b, lot, parts, h, green ? 0x55433a : 0x948679, 0xaa9181, near, access, green ? 1.92 : 2.66)
  if (!near) return
  pairDrive(w, h, h.enamel, green ? 0 : 4)
  driveway(w, door, door, reach, 0xb9aa97, width + 0.21)
  entry.ledge(green ? 0x275d46 : 0x735443, door, floor + 1.13, width, 2.26, 0.094, 0.062)
  sash(entry, door, floor + 1.24, width - 0.21, 0.79, 2, 0, trim, 0.11)
  sash(high, x, eave - 2.31, 1.72, 1.85, 2, 0, trim)
  sash(low, u, lower - 2.38, 2.12, 1.89, 3, 0, trim)
  if (green) {
    const side = new Wall(b, ...lot.p[2], ...lot.p[3])
    for (const k of [2.02, 6.71]) sash(side, k, eave - 2.32, 1.48, 1.89, 2, 0, trim)
    sash(side, 4.48, eave - 1.29, 0.58, 0.62, 1, 0, trim)
    for (const k of [0.36, 1.82, 2.85]) shrub(w, k, 0.94, k === 1.82 ? 1.51 : 0.77)
  } else {
    shutters(high, eave - 2.31, 1.72, ivory, true)
    vent(high, eave + 0.34, trim)
  }
}

function pairs(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { style: s, paint, trim, eave, peak, door, garage, span, width, enamel } = h
  const floor = eave - 2.91
  let shell = lot
  if (s === 'balcony') {
    // Only the gallery pier reaches the front of the surveyed outline.
    const p = lot.p, nose = new Wall(b, ...p[6], ...p[7])
    shell = { ...lot, p: [...p.slice(0, 6), point(nose, 0, -2.32), p[9]] }
  }
  const tile = ['peach', 'slate', 'cream', 'taupe', 'pink'].includes(s) ? 0x895743 : 0x574f4a
  const { w, l, r } = pairedRooms(b, shell, parts, h, tile)
  const x = l.len / 2, u = r.len / 2, mid = w.len / 2
  if (s === 'chimney' || s === 'gallery') {
    block(w, parts, mid, 0.73, -0.64, 0.91, eave, peak + 0.44, 0x9e795c)
    w.ledge(0x52413a, mid, peak + 0.47, 0.92, 0.13, 1.07, -1.09)
  }
  if (s === 'taraval' || s === 'blue' || s === 'glass') {
    block(w, parts, mid / 2, mid, 0.02, 0.39, peak - 0.03, peak + 0.25, paint)
    if (s !== 'glass') block(w, parts, mid / 2, mid * 0.65, 0.02, 0.39, peak + 0.24, peak + 0.46, paint)
  }
  if (s === 'turret') {
    const faces = bow(r, parts, u, r.len - 0.17, floor - 0.08, eave + 0.21, paint, 4)
    const tip = r.pt(u, peak + 0.69, -0.18)
    for (const f of faces) {
      b.triangle('flat', tile, f.pt(0, eave + 0.21, 0), f.pt(f.len, eave + 0.21, 0), tip)
      if (near) sash(f, f.len / 2, floor + 0.63, f.len - 0.05, 1.87, 1, 1, ivory)
    }
    for (const a of [0.085, r.len - 0.085]) {
      b.triangle('flat', tile, r.pt(a, eave + 0.21, 0.38), r.pt(a, eave + 0.21, -0.91), tip)
    }
    block(r, parts, u, 0.17, -0.13, 0.18, eave, peak + 0.69, tile)
  }
  if (s === 'balcony') {
    block(w, parts, 0.18, 0.36, 2.31, 2.34, lot.base - 0.5, floor, paint)
    block(w, parts, mid - 0.18, 0.36, 2.31, 2.34, lot.base - 0.5, floor, paint)
    block(w, parts, mid / 2, mid, 2.31, 2.34, floor - 0.23, floor, paint)
  }
  if (!near) return
  const path = s === 'taupe' || s === 'turret' ? 0xbf8374 : 0xb9ae9d
  const lights = ['glass', 'siding', 'balcony'].includes(s) ? 4 : 0
  const divided = s === 'blue' || s === 'iron'
  const y = divided ? b.at(...point(w, garage, 0)) : pairDrive(w, h, enamel, lights, path)
  if (s === 'taraval') {
    const side = new Wall(b, ...lot.p[1], ...lot.p[2])
    gate(side, door, width, iron, true)
    driveway(side, door, door, 5.17, path, width)
    for (const face of [side, w]) {
      const center = face === w ? 1.82 : side.len - 1.67
      sash(face, center, floor + 0.51, 2.84, 2.06, 3, 1.37, trim)
      for (const d of [0.39, 0.79, 1.12, 1.71]) face.ledge(trim, center, floor + 0.51 + d, 2.81, 0.042, 0.051, 0.081)
      face.ledge(trim, center, eave + 0.29, 3.42, 0.072, 0.09, 0.06)
    }
    sash(w, 5.92, floor + 0.53, 1.83, 1.86, 2, 1.35, trim)
    railing(w, 5.92, floor + 0.48, 2, 0.24)
    side.ledge(ivory, side.len - 1.81, y + 1.34, 1.28, 1.56, 0.16, 0.086)
    for (let j = 0; j < 4; j++) shrub(side, 0.56 + j * 0.91, 1.93, 2.25)
    return
  }

  const arched = ['taupe', 'turret', 'peach', 'mint', 'balcony'].includes(s)
  const ground = pairEntry(w, h, arched ? 'round' : 'bars', path)
  if (s === 'taupe' || s === 'slate') {
    const face = panel(w, 0, w.len, -(h.recess ?? 0))
    for (let i = -4; i <= 4; i++) face.ledge(ivory, door + i * 0.13, ground + 1.1, 0.031, 2.17, 0.046, 0.18)
    for (const dy of [0.18, 1.64, 2.17]) face.ledge(ivory, door, ground + dy, width, 0.061, 0.04, 0.18)
  }
  if (divided) {
    driveway(w, garage, h.cut, h.reach, path, span + 0.27)
    w.face('flat', iron, garage - span / 2 - 0.07, y - 0.24, span + 0.14, 2.59, 0.023)
    w.face('flat', s === 'blue' ? paint : 0x9b978b, garage - span / 2, y - 0.19, span, 2.42, 0.044)
    for (let k = 0; k <= 5; k++) w.ledge(enamel, garage, y + 0.44 * k, span, 0.096, 0.073, 0.078)
    for (const k of [-1, 0, 1]) w.ledge(enamel, garage + k * span / 2, y + 1.1, 0.111, 2.26, 0.075, 0.078)
    const blue = s === 'blue'
    for (const face of [l, r]) {
      sash(face, face.len / 2, floor + (blue ? 0.58 : 0.25), 2.07, blue ? 1.96 : 2.21, 2, 0, trim, 0.055)
      if (!blue) balcony(face, 2.38, floor + 0.24, iron, false)
    }
    if (blue) {
      shelf(l, floor + 0.21, 2.99, trim, 4)
      for (const dy of [0.12, 0.38]) w.ledge(0x405d76, mid, eave + dy, w.len, 0.068, 0.09, 0.066)
      for (const k of [0.26, 0.86, 2.96, 3.48]) shrub(w, k, 0.42, 0.52)
    } else roundel(r, u, eave + 0.44, 0.181, 11, 0.085)
    return
  }
  if (['peach', 'turret', 'wood', 'taupe'].includes(s)) fanlights(w, h, y, 4)
  if (s === 'peach') garageArch(w, garage, span, y, trim, 0.46)
  if (s === 'slate') tileEdge(w, eave)
  if (s === 'gold') {
    for (const k of [0.37, mid - 0.32, mid + 0.32]) w.ledge(trim, k, ground + 1.34, 0.28, 2.86, 0.093, 0.061)
    w.ledge(trim, garage, y + 2.36, span + 0.33, 0.12, 0.24, 0.11)
  }
  if (s === 'siding') {
    sash(w, 3.08, y + 0.62, 0.64, 1.45, 1, 1.13, trim)
    for (const k of [0.34, 2.07, 3.91]) w.ledge(trim, k, y + 1.31, 0.156, 2.73, 0.068, 0.061)
  }
  if (s === 'chimney') {
    w.ledge(0x789b87, garage, y + 2.36, span + 0.31, 0.11, 0.53, 0.22)
    for (const k of [0.61, 2.98, 3.45]) shrub(w, k, 0.77, k === 0.61 ? 2.06 : 1.39)
  }
  if (s === 'brick') {
    for (const [a, z] of [[0, door - 0.76], [door + 0.76, garage - span / 2], [garage + span / 2, w.len]])
      w.face('brick', 0x996650, a, y - 0.21, z - a, floor - y + 0.21, 0.027)
    w.face('brick', 0x996650, 0, y + 2.37, w.len, floor - y - 2.37, 0.031)
  }
  if (s === 'siding' || s === 'wood') {
    for (const face of [l, r]) for (let i = 0; i < 16; i++)
      face.ledge(paint, face.len / 2, floor + i * 0.209, face.len, 0.054, 0.059, 0.017)
    w.ledge(0xefe6ce, door + 0.94, y + 1.55, 0.19, 0.31, 0.18, 0.1)
  }
  if (s === 'gallery' || s === 'balcony') {
    const white = s === 'gallery'
    const open = white ? r : l, closed = white ? l : r
    sash(open, open.len / 2, floor + 0.09, 2.32, 2.42, 2, 0, trim, 0.06)
    sash(closed, closed.len / 2, floor + 0.52, 1.91, 1.96, 2, 0, trim)
    shutters(closed, floor + 0.52, 1.91, white ? 0x51473d : trim, true)
    if (white) {
      balcony(r, r.len, floor, trim, true)
      for (const k of [0.05, u, r.len - 0.05]) r.ledge(trim, k, floor + 1.45, 0.086, 2.89, 0.09, 0.54)
    } else {
      railing(w, x, floor, mid, 2.25, trim)
      for (const k of [0.09, mid - 0.09]) {
        for (const lift of [0.08, 0.94]) w.ledge(trim, k, floor + lift, 0.071, 0.069, 1.77, 1.39)
        for (let j = 0; j < 9; j++) w.ledge(trim, k, floor + 0.52, 0.038, 0.91, 0.038, 0.65 + j * 0.19)
      }
      for (let i = 0; i < 5; i++) l.ledge(trim, x, eave + i * 0.192, l.len - 0.59 * i, 0.086, 0.067, 0.076)
    }
    return
  }
  if (s === 'peach') {
    for (const k of [x - 0.78, x + 0.78]) sash(l, k, floor + 0.63, 1.39, 1.88, 2, 0, trim)
    shelf(l, floor, l.len, trim, 5)
  } else {
    const tall = ['taupe', 'aqua', 'pink', 'brown', 'siding', 'chimney'].includes(s)
    const glass = s === 'glass' || s === 'brick'
    sash(l, x, floor + (tall ? 0.32 : 0.57), s === 'siding' ? 1.39 : glass ? 2.67 : 2.07,
      tall ? 2.18 : 1.96, glass ? 4 : 2, tall ? 0.52 : s === 'slate' ? 0.38 : 0, s === 'chimney' ? ivory : trim, 0.056)
    if (s === 'aqua') balcony(l, 2.79, floor + 0.28, trim, true)
  }
  if (s !== 'turret') {
    const wide = s === 'peach' || s === 'brick' || s === 'siding'
    sash(r, u, floor + 0.59, wide ? 2.63 : 1.92, 1.92, wide ? 3 : 2,
      s === 'peach' || s === 'aqua' ? 0.41 : 0, s === 'chimney' ? ivory : trim, 0.056)
  }
  if (['dove', 'mint', 'pink', 'brown', 'taupe', 'brick'].includes(s)) vent(l, eave + 0.36, trim)
  if (['taupe', 'brown', 'glass', 'mint', 'cream', 'pink'].includes(s)) shelf(r, floor + 0.23, 2.49, trim, 3)
  if (['taupe', 'glass', 'dove', 'gold', 'mint'].includes(s)) shelf(l, floor, l.len, trim, s === 'glass' ? 4 : 2)
  if (s === 'taupe') {
    l.b.triangle('flat', trim, l.pt(0.13, eave + 0.04, 0.02), l.pt(l.len - 0.13, eave + 0.04, 0.02),
      l.pt(x, peak - 0.072, 0.02))
    w.ledge(trim, mid, floor, w.len, 0.109, 0.203, 0.069)
    for (const k of [garage - 1.49, garage + 1.49]) for (const sign of [-1, 1])
      for (const dir of [-1, 1]) b.rod(trim, w.pt(k + sign * 0.108, y + 1.61, 0.14), w.pt(k, y + 1.61 + dir * 0.19, 0.14), 0.046)
    shrub(w, 0.48, 0.72, 1.17)
    shrub(w, 3.49, 0.61, 0.71)
  }
}

export function taraval45East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const h = homes.get(lot.id)
  if (!h || lot.p.length !== h.count || lot.p[0][0] !== h.anchor) return
  const parts: Part[] = []
  if (h.style === 'emerald' || h.style === 'lemon') split(b, lot, parts, h, near, access)
  else pairs(b, lot, parts, h, near)
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
