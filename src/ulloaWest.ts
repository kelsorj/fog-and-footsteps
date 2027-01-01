import { type Batch, type Building, Wall } from './geometry'
import { arch, garage, iron, ivory, panel, point, railing, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, gate, projection, stoop } from './surveyDetails'
import { driveway } from './forestView'
import { rowHouse, roomRoof, shortHip, type AvenueHouse as House } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { shutters } from './yorbaRow'
import { stone } from './vicenteWest'
import type { Access } from './portalSteps'

// Long approaches include the sidewalk and part of the roadway in their
// surveyed reach. End the paving at the sidewalk and retain access lengths.
const pavingDepth = (reach: number) => reach >= 10 ? reach - 3.8 : reach

// West side of 41st from Taraval south to Ulloa. A zero door station
// means the pedestrian entrance is on another edge of the footprint.
const homes = new Map<string, House>([
  ['0075398', { anchor: -8725.19, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x43484b,
    paint: 0x9ca3a9, roof: 'hip', eave: 39.88, peak: 40.97, door: 0, garage: 1.67, cut: 4.08, reach: 7.84,
    enamel: 0xafafb0, span: 2.64, width: 1.62, recess: 0 }],
  ['0132190', { anchor: -8726.0, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x513e33,
    paint: 0xbeb68a, roof: 'gable', eave: 40.01, peak: 41.07, door: 5.91, garage: 2.41, cut: 3.65, reach: 7.88,
    enamel: 0xb6a77a, span: 4.44, width: 1.62, recess: 0 }],
  ['0128741', { anchor: -8726.58, count: 4, edge: 0, outline: 'plain', project: 'left',
    paint: 0x98745d, roof: 'hip', eave: 39.88, peak: 41.34, door: 6.21, garage: 2.7, cut: 3.15, reach: 7.99,
    enamel: 0x412c26, span: 4.63, width: 1.62, recess: 0 }],
  ['0136102', { anchor: -8727.48, count: 8, edge: 0, outline: 'plain', project: 'left',
    paint: 0xe7e4d8, roof: 'gable', eave: 40.08, peak: 41.32, door: 6.15, garage: 2.81, cut: 4.13, reach: 7.79,
    enamel: 0xe3e1d4, span: 4.95, width: 1.62, recess: 0 }],
  ['0105340', { anchor: -8728.53, count: 8, edge: 0, outline: 'plain', project: 'left',
    paint: 0x647e67, roof: 'flat', eave: 37.13, peak: 37.45, door: 1.91, garage: 5.95, cut: 5.8, reach: 8.59,
    enamel: 0x677d64, span: 2.5, width: 1.62, recess: 0.74 }],
  ['0137686', { anchor: -8730.53, count: 4, edge: 0, outline: 'plain', project: 'right',
    paint: 0xe0bfb0, roof: 'gable', eave: 37.36, peak: 38.41, door: 5.85, garage: 1.86, cut: 0.64, reach: 9.44,
    enamel: 0xf0dfd2, span: 2.55, width: 1.62, recess: 0 }],
  ['0149405', { anchor: -8732.61, count: 4, edge: 0, outline: 'plain', project: 'left',
    paint: 0xb8cac4, roof: 'flat', eave: 37.33, peak: 37.94, door: 1.66, garage: 5.27, cut: 6.45, reach: 10.51,
    enamel: 0xb5c0ac, span: 2.55, width: 1.62, recess: 0 }],
  ['0108334', { anchor: -8732.75, count: 10, edge: 0, outline: 'left', trim: 0x5593b2,
    paint: 0xe6e7e6, roof: 'gable', eave: 37.37, peak: 38.54, door: 1.69, garage: 5.66, cut: 5.54, reach: 10.83,
    enamel: 0x51a6c7, span: 2.65, width: 1.13, recess: 0.82 }],
  ['0110384', { anchor: -8733.64, count: 8, edge: 0, outline: 'plain', project: 'left',
    paint: 0xa99d89, roof: 'flat', eave: 37.41, peak: 37.71, door: 1.88, garage: 5.79, cut: 5.55, reach: 10.63,
    enamel: 0xb8ad9b, span: 2.45, width: 1.62, recess: 0.29 }],
  ['0123155', { anchor: -8748.96, count: 6, edge: 4, outline: 'plain',
    paint: 0xa4454a, roof: 'hip', eave: 37.58, peak: 38.33, door: 0, garage: 3.37, cut: 4.44, reach: 10.27,
    enamel: 0xe9e4da, span: 2.55, width: 1.62, recess: 0 }],
  ['0123152', { anchor: -8734.44, count: 6, edge: 5, outline: 'plain',
    paint: 0xbac195, roof: 'hip', eave: 37.73, peak: 38.44, door: 0, garage: 3.47, cut: 4.69, reach: 10.3,
    enamel: 0x45453e, span: 2.55, width: 1.62, recess: 0 }],
  ['0139681', { anchor: -8736.14, count: 4, edge: 0, outline: 'plain', project: 'right',
    paint: 0x858272, roof: 'gable', eave: 38.11, peak: 39.14, door: 5.87, garage: 1.75, cut: 3.46, reach: 10.21,
    enamel: 0xece9dd, span: 2.55, width: 1.62, recess: 0 }],
  ['0144443', { anchor: -8736.56, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x783c38,
    paint: 0xd5ceac, roof: 'flat', eave: 38.24, peak: 38.71, door: 1.89, garage: 5.78, cut: 5.95, reach: 10.31,
    enamel: 0xeddfbf, span: 2.6, width: 1.62, recess: 0 }],
  ['0141806', { anchor: -8737.78, count: 4, edge: 0, outline: 'plain', project: 'right',
    paint: 0xd9d3bb, roof: 'hip', eave: 38.36, peak: 39.24, door: 5.57, garage: 1.74, cut: 3.04, reach: 10.31,
    enamel: 0xc6c6a7, span: 2.55, width: 1.62, recess: 0 }],
  ['0140021', { anchor: -8738.13, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x88332e,
    paint: 0xd2c7bb, roof: 'hip', eave: 38.53, peak: 39.35, door: 1.95, garage: 5.77, cut: 4.57, reach: 10.31,
    enamel: 0x903c32, span: 2.57, width: 1.62, recess: 0.56 }],
  ['0143903', { anchor: -8739.27, count: 4, edge: 0, outline: 'plain', project: 'right',
    paint: 0xa99989, roof: 'steps', eave: 38.73, peak: 39.15, door: 5.82, garage: 1.89, cut: 2.77, reach: 10.27,
    enamel: 0xa84a36, span: 2.68, width: 1.62, recess: 0.92 }],
  ['0139801', { anchor: -8739.56, count: 4, edge: 0, outline: 'plain', project: 'left',
    paint: 0xc7ad89, roof: 'gable', eave: 38.94, peak: 39.99, door: 1.96, garage: 5.85, cut: 5.26, reach: 10.26,
    enamel: 0xd1d3db, span: 2.55, width: 1.62, recess: 0 }],
  ['0126505', { anchor: -8741.1, count: 6, edge: 0, outline: 'plain', project: 'right', trim: 0x497f92,
    paint: 0xe5e4d7, roof: 'gable', eave: 39.05, peak: 40.02, door: 5.62, garage: 1.86, cut: 3.57, reach: 10.34,
    enamel: 0x66b6c5, span: 2.57, width: 1.62, recess: 0 }],
  ['0142342', { anchor: -8741.91, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x512f2d,
    paint: 0xc69d9d, roof: 'flat', eave: 39.33, peak: 39.89, door: 5.61, garage: 1.84, cut: 1.57, reach: 10.82,
    enamel: 0xc39675, span: 2.56, width: 1.62, recess: 0 }],
  ['0141387', { anchor: -8742.86, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x454347,
    paint: 0xe6e5dc, roof: 'hip', eave: 39.61, peak: 40.38, door: 5.57, garage: 1.96, cut: 1.51, reach: 10.87,
    enamel: 0xd5b88e, span: 2.54, width: 1.62, recess: 0 }],
  ['0142656', { anchor: -8743.13, count: 4, edge: 0, outline: 'plain', project: 'left',
    paint: 0xa49170, roof: 'flat', eave: 39.61, peak: 40.19, door: 1.89, garage: 5.98, cut: 6.33, reach: 10.78,
    enamel: 0xc0ae92, span: 2.55, width: 1.62, recess: 0 }],
  ['0140695', { anchor: -8743.79, count: 4, edge: 0, outline: 'plain', project: 'left',
    paint: 0xe1dca4, roof: 'flat', eave: 39.67, peak: 40.07, door: 1.91, garage: 5.85, cut: 6.71, reach: 10.15,
    enamel: 0xe2d999, span: 2.55, width: 1.62, recess: 0 }],
  ['0143901', { anchor: -8744.91, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x383c3c,
    paint: 0x979c87, roof: 'gable', eave: 39.7, peak: 40.68, door: 5.52, garage: 1.78, cut: 1.26, reach: 10.5,
    enamel: 0xaaa992, span: 2.53, width: 1.62, recess: 0 }],
  ['0106270', { anchor: -8759.4, count: 4, edge: 2, outline: 'plain', project: 'right',
    paint: 0xbfb5aa, roof: 'hip', eave: 39.78, peak: 40.61, door: 0, garage: 5.66, cut: 6.55, reach: 10.29,
    enamel: 0xd9d6d1, span: 2.58, width: 1.62, recess: 0 }],
])

export const ulloaWestSite = (id: string) => homes.has(id)
const slate = 0x524c49

function archedGate(w: Wall, x: number, width: number, paint: number) {
  const y = w.b.at(...point(w, x, 0))
  arch(w, x, y - 0.15, width / 2, 2.36, 0.38, 0.047, paint, 0x221e22)
  gate(w, x, width - 0.08, iron, true)
}

function overhead(w: Wall, h: House, id: string, x = h.garage, cut = h.cut) {
  const { span, enamel, reach } = h
  const y = w.b.at(...point(w, x, 0))
  const lit = ['0105340', '0137686', '0149405', '0108334', '0123155', '0144443', '0139801', '0141387', '0143901'].includes(id)
  garage(w, x, y, span, enamel, lit)
  driveway(w, x, cut, pavingDepth(reach), span > 4 ? 0xafa397 : 0xb8ac9e, span + 0.08)
  if (id === '0143903' || id === '0140695') {
    for (const side of [-1, 1]) {
      const u = x + side * 0.83
      if (id === '0143903') w.ledge(iron, u, y + 1.63, 0.54, 0.16, 0.05, 0.11)
      else w.b.solid('crown', ivory, ...w.pt(u, y + 1.58, 0.118), 0.4, 0.4, 0.07)
    }
  }
  if (id === '0142342') w.face('flat', 0x3e3435, x - 1.21, y + 1.41, 2.42, 0.34, 0.092)
  if (['0132190', '0110384', '0123152', '0142342', '0142656', '0106270'].includes(id)) {
    const color = id === '0123152' ? 0xa8ad93 : h.trim ?? ivory
    const n = span > 4 ? 4 : 2
    for (let k = 0; k <= n; k++) w.ledge(color, x + (k / n - 0.5) * span, y + 1.11, 0.081, 2.23, 0.06, 0.116)
    for (let k = 0; k <= 5; k++) w.ledge(color, x, y + 0.445 * k, span, 0.098, 0.06, 0.116)
  }
}

// Taraval elevation, including the two staggered arched stair lights.
function taraval(side: Wall, parts: Part[], h: House, near: boolean) {
  const { eave, paint } = h
  const corner = projection(side, parts, 1.16, 2.32, eave - 5.93, eave, paint)
  if (!near) return
  archedGate(side, 4.39, 1.52, paint)
  driveway(side, 4.39, 4.39, 3.45, 0xa89e92, 1.68)
  for (const y of [eave - 5.56, eave - 2.62]) {
    windowPane(corner, 1.15, y, 1.84, 2.08, 2)
    corner.ledge(ivory, 1.15, y + 0.57, 1.84, 0.073, 0.06, 0.098)
    windowPane(side, 15.64, y, 2.37, 1.94, 2)
  }
  for (const x of [0.46, 1.22, 1.98, 2.74]) {
    const y = 32.69
    for (const a of [-1, 1]) for (const d of [-1, 1])
      side.b.rod(ivory, side.pt(x + a * 0.18, y, 0.05), side.pt(x, y + d * 0.18, 0.05), 0.035)
    side.b.solid('crown', iron, ...side.pt(x, y, 0.038), 0.13, 0.13, 0.066)
  }
  windowPane(side, 14.57, 32.15, 1.35, 1.03, 3)
  for (const [x, y] of [[6.04, 34.57], [8.07, 37.34]]) {
    arch(side, x, y, 0.55, 1.46, 0.56, 0.04, ivory, 0x343a41)
    for (let k = -5; k <= 5; k++) {
      const d = k * 0.19, a = Math.max(-0.53, d - 0.58), end = Math.min(0.53, d + 0.58)
      for (const s of [1, -1])
        side.b.rod(ivory, side.pt(x + a * s, y + 0.82 + (a - d) * 1.37, 0.075),
          side.pt(x + end * s, y + 0.82 + (end - d) * 1.37, 0.075), 0.027)
    }
    side.ledge(ivory, x, y - 0.06, 1.4, 0.11, 0.32, 0.15)
  }
}

// The four taller houses have two occupied floors above their garages.
function highFront(w: Wall, parts: Part[], h: House, id: string, near: boolean) {
  const { paint, eave, door, project } = h
  const mid = w.len / 2
  const left = project === 'left'
  const bay = projection(w, parts, left ? mid / 2 : mid * 1.5, mid, eave - 5.93, eave, paint)
  const plain = panel(w, left ? mid : 0, left ? w.len : mid, 0)
  if (h.roof === 'gable') {
    const gable = id === '0132190' ? plain : bay
    roomRoof(gable, parts, h, 'gable')
    shortHip(gable === plain ? bay : plain, parts, { ...h, peak: eave + 0.57 })
  } else {
    shortHip(bay, parts, h, id === '0128741' ? 0x704f43 : slate)
    shortHip(plain, parts, h)
  }
  if (!near) return
  if (door) {
    archedGate(w, door, 1.57, paint)
    driveway(w, door, door, pavingDepth(h.reach), 0xb3a89c, 1.58)
    overhead(w, h, id)
  } else {
    overhead(w, h, id, 1.67, h.cut - 1.53)
    overhead(w, h, id, 4.73, h.cut + 1.53)
  }
  for (const room of [bay, plain]) {
    const x = room.len / 2, short = left === (room === bay)
    if (id === '0128741' && room === bay) {
      for (let i = 1; i <= 28; i++) room.ledge(0x805a47, x, eave - i * 0.21, room.len, 0.021, 0.03)
    }
    for (const y of [eave - 5.67, eave - 2.68]) {
      const sill = y + (short ? 0.23 : 0)
      windowPane(room, x, sill, 1.79, short ? 1.81 : 2.12, 2, 0, ivory)
      if (!short) room.ledge(ivory, x, sill + 0.57, 1.73, 0.066, 0.071, 0.1)
      if (short || id === '0075398') room.ledge(h.trim ?? paint, x, sill - 0.065, 2.02, 0.117, 0.47, 0.2)
    }
  }
}

// The two six-vertex footprints have a separate entrance behind the left
// return. Preserve the full notch and put the red house's stair inside it.
function notched(b: Batch, lot: Building, parts: Part[], h: House, near: boolean, access?: Access) {
  const { id, p } = lot
  const { edge, paint, eave } = h, red = id === '0123155'
  const w = new Wall(b, ...p[edge], ...p[(edge + 1) % p.length])
  const side = new Wall(b, ...p[edge - 2], ...p[edge - 1])
  shell(b, parts, p, lot.base - 0.96, eave, paint)
  shortHip(w, parts, h, red ? 0x636354 : slate)
  if (red) {
    stoop(side, 0.535, 1.04, 34.55, 3.6, near, access, 0xb49185)
  } else {
    block(w, parts, 6.09, 0.7, -0.21, 0.87, eave, 38.79, 0xc0c197)
  }
  if (!near) return
  overhead(w, h, id)
  driveway(side, 0.535, 0.535, pavingDepth(h.reach) + 3.12, 0xaa9383, 1.01)
  if (red) {
    for (const h of [34.56, 34.75, 34.94]) w.ledge(ivory, -0.68, h, 1.44, 0.043, 0.049, -0.06)
    side.ledge(0x592d2b, 0.535, 35.65, 0.96, 2.21, 0.09, 0.05)
    windowPane(side, 0.535, 35.63, 0.65, 0.84, 1, 0.1)
    for (const x of [2.08, 4.68]) {
      windowPane(w, x, eave - 2.62, 1.28, 2.22, 2)
      for (const d of [1.13, 1.83]) w.ledge(ivory, x, eave - d, 1.28, 0.061, 0.049, 0.098)
    }
  } else {
    gate(side, 0.535, 0.99, paint, true)
    windowPane(w, 3.52, eave - 2.58, 3.11, 2.17, 3)
    w.ledge(ivory, 3.52, eave - 1.07, 3.09, 0.087, 0.055, 0.101)
    w.ledge(paint, 3.47, eave - 3.05, 3.58, 0.13, 0.71, 0.3)
  }
}

function lower(w: Wall, h: House, id: string) {
  const { door, reach, recess = 0, width = 1.62, eave } = h
  overhead(w, h, id)
  if (!door) {
    const y = w.b.at(...point(w, 1.94, 0)) + 1.47
    for (let i = 0; i < 8; i++) {
      const pt = (j: number) => w.pt(1.94 + 0.45 * Math.cos(Math.PI * (j + 0.5) / 4),
        y + 0.49 * Math.sin(Math.PI * (j + 0.5) / 4), 0.076)
      w.b.triangle('flat', iron, w.pt(1.94, y, 0.076), pt(i), pt(i + 1))
      w.b.rod(ivory, pt(i), pt(i + 1), 0.082)
    }
    return
  }
  const back = panel(w, 0, w.len, -recess)
  const y = w.b.at(...point(back, door, 0))
  driveway(back, door, door, pavingDepth(reach) + recess, 0xa69b8b, 1.26)
  if (recess) {
    back.ledge(id === '0108334' ? 0xaeb6bc : 0x322f32, door, y + 1.06, width - 0.08, 2.42, 0.09, 0.05)
    back.ledge(iron, door, y + 1.52, 0.46, 0.67, 0.04, 0.12)
    if (id === '0140021' || id === '0108334')
      arch(back, door, y, width * 0.49, 2.16, 0.38, 0.028, h.paint, 0x484043)
  } else gate(w, door, width, id === '0142342' ? 0x56383a : iron, true)
  if (['0105340', '0110384', '0143903', '0141387', '0139681', '0108334'].includes(id)) {
    const tall = id === '0105340' || id === '0110384'
    for (const s of [-1, 1]) {
      if (s === 1 && (id === '0108334' || id === '0139681')) continue
      if (id === '0110384') {
        const u = door + s * 1.44, ground = w.b.at(...point(w, u, 1.36))
        w.ledge(0x8e4738, u, ground + 0.21, 1.18, 0.45, 1.02, 0.66)
        for (let i = -2; i <= 2; i++)
          w.ledge(ivory, u + i * 0.21, ground + 0.57, 0.049, 0.29, 0.05, 1.12)
        w.ledge(ivory, u, ground + 0.57, 1.03, 0.045, 0.055, 1.12)
        w.b.post(0x554431, ...w.pt(u, ground, 1.43), 2.68, 0.11)
        w.b.solid('crown', 0x364632, ...w.pt(u, ground + 3.02, 1.43), 2.43, 2.54, 2.15)
      } else shrub(w, door + s * 1.29, 1.39, tall ? 2.93 : 1.54)
      const grass = id === '0105340' ? 0x657246 : 0x7e5441
      if (id === '0105340' || id === '0141387') driveway(w, door + s * 1.18, door + s * 1.18, pavingDepth(reach), grass, 1.02)
    }
  }
  if (id === '0141387') {
    for (const k of [-1, 0, 1]) {
      const u = door + 0.47 * k
      w.b.rod(0x949494, w.pt(u - 0.21, y, 0.18), w.pt(u + 0.21, y + 2.31, 0.18), 0.19)
    }
  }
  if (id === '0144443' || id === '0143903') {
    const y0 = y - 0.34, top = eave - 3.12
    stone(w, 0, Math.min(door - 0.86, h.garage - h.span / 2 - 0.08), y0, top, false)
    stone(w, Math.min(door + 0.86, h.garage + h.span / 2 + 0.08),
      Math.max(door - 0.86, h.garage - h.span / 2 - 0.08), y0, top, false)
    stone(w, Math.max(door + 0.86, h.garage + h.span / 2 + 0.08), w.len, y0, top, false)
  }
}

function upper(left: Wall, right: Wall, parts: Part[], h: House, id: string, near: boolean) {
  const { roof, eave, peak, paint, trim = ivory } = h
  const offset = h.project === 'left' || h.outline === 'left' ? left : right
  const flat = offset === left ? right : left
  if (roof === 'gable') {
    roomRoof(offset, parts, id === '0108334' ? { ...h, paint: 0x88c4cf } : h, 'gable', slate, peak)
    shortHip(flat, parts, { ...h, peak: eave + 0.52 }, id === '0108334' ? 0x91513a : slate)
  } else if (roof === 'hip') {
    shortHip(offset, parts, h)
    shortHip(flat, parts, h)
  } else {
    roomRoof(offset, parts, h, 'flat')
    if (id === '0149405' || id === '0142342') shortHip(flat, parts, h, 0x82483c)
    else roomRoof(flat, parts, h, 'flat', slate, peak - 0.21)
  }
  if (roof === 'steps') {
    for (const u of [0.29, offset.len - 0.29])
      block(offset, parts, u, 0.56, 0.06, 0.56, peak, peak + 0.34, paint)
  }
  if (!near) return
  for (const room of [left, right]) {
    const front = room === offset, x = room.len / 2
    const w = front ? 2.43 : 1.82
    const y = eave - (front ? 2.47 : 2.36)
    if (id === '0143903') stone(room, 0, room.len, eave - 2.96, peak - (front ? 0.11 : 0.34), false)
    if (front && (id === '0139801' || id === '0137686')) {
      for (const u of [0.17, room.len - 0.17])
        for (let k = 0; k < 9; k++) room.ledge(paint, u, eave - 0.17 - k * 0.33, 0.34, 0.31, 0.18, 0.084)
    }
    if ((id === '0141806' || id === '0105340' || id === '0142656') && front)
      room.ledge(paint, x, eave - 0.42, 2.89, 0.11, 0.38, 0.17)
    if ((id === '0108334' && front) || id === '0141387') {
      shutters(room, x, y, front ? 1.66 : 1.39, id === '0108334' ? 0x88c3d6 : ivory)
    } else if (id === '0140695') {
      room.ledge(0xd8d8cf, x, y + 0.91, w, 1.86, 0.11, 0.075)
      for (let i = 0; i < 14; i++) room.ledge(0xbabbb8, x, y + 0.132 * i, w, 0.045, 0.06, 0.14)
      for (let i = -2; i <= 2; i++) room.ledge(ivory, x + i * w / 4, y + 0.91, 0.076, 1.86, 0.06, 0.17)
    } else {
      const tall = id === '0137686' || id === '0139801' || id === '0142342'
      windowPane(room, x, y, w, tall ? 2.11 : 1.86, front ? 3 : 2, 0, ivory)
      if (h.trim) {
        for (const k of [-1, 1]) room.ledge(trim, x + k * (w / 2 + 0.03), y + 0.97, 0.105, tall ? 2.28 : 2.02, 0.084, 0.075)
        for (const v of [y - 0.05, y + (tall ? 2.14 : 1.9)]) room.ledge(trim, x, v, w + 0.19, 0.092, 0.084, 0.075)
      }
      if (front && !tall && id !== '0144443') room.ledge(trim, x, y + 0.54, w, 0.067, 0.048, 0.102)
    }
    if (['0143901', '0139801', '0139681', '0137686', '0108334'].includes(id) && front) {
      const color = id === '0139681' ? ivory : iron
      const span = id === '0108334' ? 1.56 : w
      for (const v of [y + 0.03, y + 1.78]) room.ledge(color, x, v, span, 0.052, 0.051, 0.156)
      for (let i = -5; i <= 5; i++) room.ledge(color, x + span * i / 10, y + 0.91, 0.021, 1.79, 0.051, 0.156)
      room.ledge(color, x, y - 0.11, w + 0.19, 0.098, 0.47, 0.19)
    }
    if (!front && (id === '0142342' || id === '0140695')) {
      const color = h.trim ?? ivory
      room.ledge(paint, x, eave - 2.96, room.len, 0.14, 0.77, 0.37)
      railing(room, x, eave - 2.9, room.len - 0.24, 0.57, color)
    }
  }
}

export function ulloaWest(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot, parts: Part[] = [], h = homes.get(id)
  if (!h || h.count !== p.length || h.anchor !== p[0][0]) return
  if (id === '0123155' || id === '0123152') notched(b, lot, parts, h, near, access)
  else if (id === '0075398' || id === '0132190' || id === '0128741' || id === '0136102') {
    shell(b, parts, p, lot.base - 0.96, h.eave, h.paint)
    highFront(new Wall(b, ...p[0], ...p[1]), parts, h, id, near)
    if (id === '0075398') taraval(new Wall(b, ...p[1], ...p[2]), parts, h, near)
  } else {
    const { wall, left, right } = rowHouse(b, lot, parts, h)
    upper(left, right, parts, h, id, near)
    if (['0108334', '0110384', '0142342', '0141387'].includes(id)) {
      const u = id === '0110384' ? 0.51 : left.len - 0.34
      const cap = h.peak + (id === '0110384' ? 0.67 : 0.49)
      block(wall, parts, u, 0.72, -0.88, 0.74, h.eave, cap, h.paint)
      block(wall, parts, u, 0.86, -0.82, 0.86, cap, cap + 0.12, 0x756c65)
    }
    if (near) {
      lower(wall, h, id)
      if (id === '0106270') {
        const side = new Wall(b, ...p[1], ...p[2])
        gate(side, 11.89, 1.29, iron, true)
        driveway(side, 11.89, 11.89, 4.44, 0xa69886, 1.42)
        for (const x of [3.39, 7.61, 12.87]) windowPane(side, x, h.eave - 2.34, 1.37, 1.68, 2)
      }
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
