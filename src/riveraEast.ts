import { type Batch, type Building, Wall } from './geometry'
import { garage, iron, ivory, panel, point, railing, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, gate, stoop } from './surveyDetails'
import { driveway } from './forestView'
import { rowHouse, roomRoof, shortHip, type AvenueHouse as House } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { shutters } from './yorbaRow'
import type { Access } from './portalSteps'

type Front = House & { windows?: [number, number] }
const homes = new Map<string, Front>([
  ['0150120', { anchor: -8647.77, count: 6, edge: 2, outline: 'plain', paint: 0x809383, trim: 0x575f58,
    roof: 'gable', eave: 39.88, peak: 40.84, door: 0.56, garage: 2.11, cut: 0.72, reach: 7.76,
    enamel: 0xdfdfdc, span: 2.46, windows: [1.72, 1.34] }],
  ['0149850', { anchor: -8648.53, count: 6, edge: 2, outline: 'plain', paint: 0xdedcd5, trim: 0xb8b6b2,
    roof: 'flat', eave: 39.89, peak: 40.21, door: 0.67, garage: 2.09, cut: 1.13, reach: 7.83,
    enamel: 0xe8dfce, span: 2.46, windows: [1.83, 1.43] }],
  ['0064727', { anchor: -8640.43, count: 6, edge: 1, outline: 'plain', paint: 0xe29975, trim: 0x8f6553,
    roof: 'hip', eave: 39.97, peak: 40.76, door: 0.42, garage: 2.14, cut: 1.61, reach: 7.65,
    enamel: 0xd69b7b, span: 2.46, windows: [2.28, 1.28] }],
  ['0133105', { anchor: -8649.73, count: 8, edge: 3, outline: 'plain', paint: 0xcdb89e, trim: 0x968573,
    roof: 'flat', eave: 39.97, peak: 40.34, door: 0.57, garage: 2.04, cut: 1.37, reach: 7.76,
    enamel: 0xe1d5b8, span: 2.46, windows: [1.61, 1.74] }],
  ['0149181', { anchor: -8661.16, count: 6, edge: 0, outline: 'plain', paint: 0xebe9de, trim: 0x5d564d,
    roof: 'gable', eave: 40.12, peak: 41.31, door: 0.57, garage: 2.13, cut: 1.76, reach: 7.67,
    enamel: 0x99938a, span: 2.46, windows: [1.65, 1.48] }],
  ['0149293', { anchor: -8651.61, count: 6, edge: 2, outline: 'plain', paint: 0xb49980, trim: 0x836f60,
    roof: 'flat', eave: 40.16, peak: 40.46, door: 0.61, garage: 2.08, cut: 1.14, reach: 7.68,
    enamel: 0xbda68d, span: 2.46, windows: [2.43, 1.22] }],
  ['0147907', { anchor: -8652.38, count: 6, edge: 2, outline: 'plain', paint: 0xeae8d9, trim: 0x397871,
    roof: 'gable', eave: 40.25, peak: 41.48, door: 0.58, garage: 2.08, cut: 1.52, reach: 7.66,
    enamel: 0xdfdfd6, span: 2.46, windows: [3.21, 0] }],
  ['0149417', { anchor: -8653.14, count: 6, edge: 2, outline: 'plain', paint: 0xd0ced1, trim: 0xf4f2e8,
    roof: 'flat', eave: 40.27, peak: 40.67, door: 0.58, garage: 2.13, cut: 1.3, reach: 7.73,
    enamel: 0xe7e8e1, span: 2.46, windows: [1.61, 1.56] }],
  ['0147431', { anchor: -8653.98, count: 6, edge: 2, outline: 'plain', paint: 0xe5e2da, trim: 0x475e79,
    roof: 'hip', eave: 40.41, peak: 41.12, door: 0.58, garage: 2.09, cut: 0.81, reach: 7.66,
    enamel: 0xdeddd8, span: 2.46, windows: [1.73, 1.39] }],
  ['0148484', { anchor: -8652.95, count: 8, edge: 4, outline: 'plain', paint: 0xc7c1cf, trim: 0x423b4c,
    roof: 'flat', eave: 40.39, peak: 40.72, door: 0.54, garage: 2.02, cut: 1.6, reach: 7.74,
    enamel: 0xf2f3f3, span: 2.46, windows: [2.48, 1.33] }],
  ['0149006', { anchor: -8655.5, count: 6, edge: 2, outline: 'plain', paint: 0xc6aba0, trim: 0x705f55,
    roof: 'gable', eave: 40.52, peak: 41.55, door: 0.57, garage: 2.09, cut: 1, reach: 7.71,
    enamel: 0xc1a79d, span: 2.46, windows: [2.27, 1.32] }],
  // South half, with ground-level entrances
  ['0082704', { anchor: -8651.31, count: 4, edge: 2, outline: 'plain', project: 'right',
    paint: 0xf1f0e1, roof: 'flat', eave: 41.07, peak: 41.48, door: 1.13, garage: 3.18, cut: 3.94, reach: 6.98,
    enamel: 0xc9b479, span: 2.32, width: 1.35, recess: 0 }],
  ['0049252', { anchor: -8652.53, count: 8, edge: 6, outline: 'plain', project: 'right',
    paint: 0xbcbab9, roof: 'flat', eave: 41.13, peak: 41.54, door: 1.07, garage: 3.21, cut: 3.7, reach: 6.98,
    enamel: 0xdfddd8, span: 2.32, width: 1.36, recess: 0 }],
  ['0094622', { anchor: -8653.31, count: 4, edge: 2, outline: 'plain', project: 'left',
    paint: 0xded099, roof: 'flat', eave: 41.12, peak: 41.68, door: 1.48, garage: 5.61, cut: 4.38, reach: 7.46,
    enamel: 0xe6e3da, span: 2.62, width: 1.46, recess: 0.51 }],
  ['0101699', { anchor: -8658.33, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0x43567a,
    paint: 0xebebe7, roof: 'flat', eave: 41.19, peak: 41.47, door: 1.57, garage: 5.74, cut: 3.83, reach: 7.36,
    enamel: 0xd8d9e4, span: 2.62, width: 1.51, recess: 0 }],
  ['0057551', { anchor: -8650.97, count: 4, edge: 1, outline: 'plain', project: 'left',
    paint: 0xa47667, roof: 'hip', eave: 41.35, peak: 41.98, door: 1.94, garage: 5.58, cut: 4.67, reach: 7.43,
    enamel: 0xdfb6a4, span: 2.62, width: 1.32, recess: 0.52 }],
  ['0141181', { anchor: -8659.88, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x5d786d,
    paint: 0xdedbd4, roof: 'flat', eave: 41.48, peak: 41.78, door: 1.53, garage: 5.6, cut: 5.03, reach: 7.48,
    enamel: 0xccccc6, span: 2.62, width: 1.26, recess: 0 }],
  ['0112363', { anchor: -8657.83, count: 6, edge: 4, outline: 'plain', project: 'left',
    paint: 0xc8bfb1, roof: 'gable', eave: 41.49, peak: 42.73, door: 1.66, garage: 5.69, cut: 6.39, reach: 6.7,
    enamel: 0xe0d7c8, span: 2.62, width: 1.36, recess: 0 }],
  ['0079535', { anchor: -8658.39, count: 4, edge: 2, outline: 'plain', project: 'right',
    paint: 0x666568, roof: 'flat', eave: 41.73, peak: 42.15, door: 5.68, garage: 2.07, cut: 0.73, reach: 5.52,
    enamel: 0xe2e2dd, span: 2.62, width: 1.4, recess: 0.46 }],
  ['0143007', { anchor: -8664.4, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x732b32,
    paint: 0xbe8d76, roof: 'hip', eave: 41.77, peak: 42.68, door: 1.94, garage: 5.64, cut: 4.64, reach: 5.33,
    enamel: 0xc19485, span: 2.62, width: 1.27, recess: 0 }],
  ['0142973', { anchor: -8665.18, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf6eee4,
    paint: 0xda9980, roof: 'flat', eave: 41.96, peak: 42.44, door: 1.79, garage: 5.74, cut: 4.49, reach: 5.34,
    enamel: 0xd1977d, span: 2.62, width: 1.36, recess: 0 }],
  ['0102027', { anchor: -8660.91, count: 8, edge: 6, outline: 'plain', project: 'left',
    paint: 0xada7a2, roof: 'hip', eave: 41.98, peak: 42.95, door: 1.82, garage: 5.77, cut: 4.94, reach: 5.25,
    enamel: 0xd5d1c6, span: 2.62, width: 1.31, recess: 0 }],
  ['0140888', { anchor: -8678.02, count: 6, edge: 0, outline: 'left', project: 'left',
    paint: 0xe6ae98, roof: 'flat', eave: 42.11, peak: 42.6, door: 1.94, garage: 5.69, cut: 5.23, reach: 4.82,
    enamel: 0xe5e5df, span: 2.62, width: 1.36, recess: 0 }],
])

export const riveraEastSite = (id: string) => homes.has(id)

function ribs(w: Wall, x: number, h: Front) {
  for (let i = -3; i <= 3; i++) {
    const height = h.peak - h.eave + 3.09 + (3 - Math.abs(i)) * 0.046
    w.ledge(h.paint, x + i * 0.24, h.eave - 3 + height / 2, 0.205, height, 0.092, 0.03)
  }
}

// Eleven consecutive frontages end at a narrow notch in the survey.
// The back of each notch is the raised entrance, two edges past the garage.
function raised(b: Batch, lot: Building, h: Front, parts: Part[], near: boolean, access?: Access) {
  const { id, p } = lot
  const { edge, eave, paint, peak, door, trim } = h
  const w = new Wall(b, ...p[edge], ...p[edge + 1])
  const landing = new Wall(b, ...p[edge + 2], ...p[edge + 3])
  const floor = eave - 3
  shell(b, parts, p, lot.base - 0.94, eave, paint)
  const mint = id === '0147907', white = id === '0149181', tan = id === '0149293'
  if (white) {
    roomRoof(panel(w, 0, 3.92, 0), parts, h, 'gable')
    shortHip(panel(w, 3.92, w.len, 0), parts, h, 0x92877b)
  } else if (h.roof === 'hip') shortHip(w, parts, h, 0x837569)
  else roomRoof(w, parts, h, h.roof === 'gable' ? 'gable' : 'flat')
  stoop(landing, door, landing.len, floor, 3.47, near, access, 0x998f82)
  if (!near) return
  const glass = Math.min(1.05, landing.len - 0.09)
  windowPane(landing, door, floor, glass, 2.24, 1, 0, iron)
  for (const dx of [-0.28, 0, 0.28])
    landing.ledge(0x635b53, door + dx, floor + 1.15, 0.034, 2.18, 0.03, 0.082)
  landing.ledge(0xcdab6c, door + 0.21, floor + 0.99, 0.04, 0.19, 0.06, 0.11)
  landing.ledge(paint, door, floor + 2.72, landing.len, 0.54, 1.31, 0.64)
  for (const side of [0.05, landing.len - 0.05]) {
    const foot = b.at(...point(landing, side, 4.57))
    for (let j = 0; j < 16; j++) {
      const height = 1 + (floor - foot) * (1 - (j + 0.5) / 16)
      landing.ledge(paint, side, foot - 0.14 + height / 2, 0.116, height, 0.22, 1.1 + 3.47 * (j + 0.5) / 16)
    }
    b.rod(paint, landing.pt(side, floor + 0.78, 1.1), landing.pt(side, foot + 0.91, 4.57), 0.124)
    landing.ledge(paint, side, foot + 0.39, 0.13, 0.99, 0.19, 4.57)
  }
  if (id === '0148484') ribs(w, 4.91, h)
  if (tan) w.ledge(0xceba9f, 4.82, eave - 2.61, 0.79, 5.98, 0.1, 0.035)
  const [left, right] = h.windows!
  const bottom = eave - 2.34
  const x = mint ? w.len / 2 : 2.05
  windowPane(w, x, bottom, left, 1.55, left > 2 ? 3 : 2, 0, trim)
  if (right) windowPane(w, 4.93, bottom, right, 1.55, 2, 0.091, trim)
  if (id === '0147431') {
    for (const [u, span] of [[x, left], [4.93, right]]) {
      for (const side of [-1, 1]) {
        const tip = w.pt(u + side * (span / 2 - 0.1), bottom + 0.77, 0.19)
        b.rod(ivory, tip, w.pt(u, bottom + 0.08, 0.19), 0.033)
        b.rod(ivory, tip, w.pt(u, bottom + 1.48, 0.19), 0.033)
      }
    }
  }
  if (id === '0149417') w.ledge(0xdfdede, w.len / 2, peak - 0.2, w.len - 0.1, 0.1, 0.19, 0.04)
  if (mint) {
    railing(w, x, bottom, left + 0.17, 0.21, iron)
    for (const s of [-1, 1]) {
      w.ledge(trim!, x + 0.17 * s, eave + 0.54, 0.1, 0.1, 0.11, 0.06)
      w.ledge(trim!, x, eave + 0.54 + 0.17 * s, 0.1, 0.1, 0.11, 0.06)
    }
  } else if (tan || white || id === '0147431' || id === '0148484') {
    w.ledge(trim!, x, bottom - 0.14, left + 0.37, 0.1, 0.34, 0.16)
  }
  if (mint || id === '0149417' || id === '0147431')
    w.ledge(0x834f45, 5.1, floor - 2.25, 2.61, 0.62, 0.15, 0.08)
  if (white) shrub(w, 5.48, 1.12, 0.97)
  parking(w, h, id)
}

function parking(w: Wall, h: Front, id: string) {
  const { garage: u, span, enamel, cut, reach } = h
  const floor = w.b.at(...point(w, u, 0))
  const paired = id === '0082704' || id === '0049252'
  const grid = ['0147431', '0101699', '0141181', '0143007', '0142973', '0079535', '0150120'].includes(id)
  const solid = id === '0149293' || id === '0082704' || id === '0147907' || id === '0057551' || id === '0112363'
  garage(w, u, floor, span, enamel, !solid && !grid)
  if (id === '0149293') {
    for (const offset of [-0.91, -0.3, 0.3, 0.91]) {
      const x = u + offset
      for (const s of [-1, 1])
        w.b.triangle('flat', iron, w.pt(x - 0.17, floor + 1.91, 0.08),
          w.pt(x, floor + 1.91 + s * 0.172, 0.08), w.pt(x + 0.17, floor + 1.91, 0.08))
      w.ledge(0xe1d0b8, x + 0.285, floor + 1.12, 0.036, 2.28, 0.04, 0.084)
    }
  }
  if (id === '0147907') {
    for (const s of [-1, 1]) w.ledge(h.trim!, u + s * span / 2, floor + 1.12, 0.088, 2.39, 0.079, 0.073)
    w.ledge(h.trim!, u, floor + 2.31, span + 0.1, 0.095, 0.079, 0.073)
  }
  if (paired) garage(w, u + 2.6, floor, span, enamel, !solid)
  // Leave the public sidewalk and roadway clear of private paving.
  driveway(w, u + (paired ? 1.3 : 0), cut, reach - 3.6, 0xbfb6a9, paired ? 5.26 : span + 0.18)
  if (grid) {
    const color = h.trim ?? ivory
    if (id === '0079535') w.ledge(0x424046, u, floor + 1.09, span, 2.25, 0.02, 0.069)
    for (let i = 0; i <= 4; i++) w.ledge(color, u, floor + i * 0.55, span, 0.106, 0.034, 0.105)
    for (const x of [-0.48, 0, 0.48]) w.ledge(color, u + x * span, floor + 1.1, 0.104, 2.28, 0.038, 0.11)
  }
}

function level(b: Batch, lot: Building, h: Front, parts: Part[], near: boolean) {
  const { id, p } = lot
  const { wall: w, left, right, setback } = rowHouse(b, lot, parts, h)
  const { eave, peak, roof, paint, door, width = 1.36, recess = 0 } = h
  const sand = id === '0082704', gray = id === '0049252', charcoal = id === '0079535'
  const russet = id === '0057551', rose = id === '0143007'
  const fluted = id === '0141181' || id === '0142973' || id === '0140888'
  const tile = rose ? 0x654644 : id === '0112363' ? 0x91634d : 0x5d5552
  if (rose || id === '0102027') shortHip(left, parts, h, tile)
  else roomRoof(left, parts, h, roof === 'gable' ? 'gable' : 'flat', tile, russet ? eave + 0.27 : peak)
  if (roof === 'hip' || roof === 'gable') shortHip(right, parts, h, tile)
  else roomRoof(right, parts, h, 'flat', tile, charcoal ? peak + 0.24 : peak - 0.18)
  if (sand || gray) {
    const u = sand ? 3.31 : 0.62
    block(w, parts, u, 1.16, 0.13, 0.59, eave - 3, peak + 0.36, paint)
    if (sand) block(right, parts, 1.83, 3.57, 0.03, 0.42, eave - 2.94, eave - 0.03, 0xc9b084)
  } else if (rose || russet || id === '0101699' || id === '0112363' || fluted)
    block(w, parts, 3.96, 0.56, -0.25, 0.79, eave, peak + 0.54, paint)
  if (!near) return
  const l = left.len / 2, r = right.len / 2, y = eave - 2.36
  if (fluted) ribs(left, l, h)
  if (rose || id === '0112363') shutters(left, l, y, 1.41, paint)
  else {
    const broad = id === '0094622' || charcoal
    windowPane(left, l, y, broad ? 2.44 : 1.43, 1.74, broad ? 3 : 2, fluted ? 0.095 : 0, gray ? iron : ivory)
    if (charcoal) railing(left, l, y, 2.68, 0.27)
  }
  if (id === '0094622' || charcoal) shutters(right, r, y, 1.72, ivory, charcoal)
  else {
    const span = sand || gray ? 2.83 : id === '0140888' ? 1.4 : 1.94
    windowPane(right, r + (id === '0140888' ? 0.7 : 0), y, span, 1.72, span > 2 ? 3 : 2, sand ? 0.04 : 0, gray ? iron : ivory)
    if (id === '0101699' || russet) railing(right, r, y, span + 0.14, 0.22)
  }
  if (id === '0140888') {
    const side = new Wall(b, ...p[3], ...p[4])
    for (const x of [0.87, 6.2, 9.4]) windowPane(side, x, y, 1.44, 1.74, 2)
    shrub(w, 7.04, 1.25, 0.87)
  }
  const back = panel(w, 0, w.len, -recess)
  const dark = sand || gray || charcoal || id === '0142973' || id === '0140888'
  gate(back, door, width - 0.08, dark ? iron : russet ? 0x513936 : 0x979597, !russet)
  if (id === '0142973') {
    const floor = b.at(...point(w, door, 0))
    for (const x of [door - 0.32, door, door + 0.32]) {
      for (const y of [floor + 0.58, floor + 1.76]) {
        for (const s of [-1, 1]) {
          const side = w.pt(x + 0.145 * s, y, 0.18)
          b.rod(iron, side, w.pt(x, y + 0.48, 0.18), 0.036)
          b.rod(iron, side, w.pt(x, y - 0.48, 0.18), 0.036)
        }
      }
    }
  }
  driveway(w, door, door, h.reach - 3.6 + setback, 0xb1a99f, width)
  if (russet || rose || id === '0094622') {
    shrub(w, 0.54, 1.32, rose ? 1.31 : 1.65)
    shrub(w, 3.36, 1.09, russet ? 1.37 : 0.69)
  }
  parking(w, { ...h, reach: h.reach + setback }, id)
}

export function riveraEast(b: Batch, lot: Building, near: boolean, access?: Access) {
  const h = homes.get(lot.id)
  if (!h || h.count !== lot.p.length || h.anchor !== lot.p[0][0]) return
  const parts: Part[] = []
  if (h.windows) raised(b, lot, h, parts, near, access)
  else level(b, lot, h, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
