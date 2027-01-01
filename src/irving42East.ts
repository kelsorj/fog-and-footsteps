import { type Batch, type Building, Wall } from './geometry'
import { bay, iron, ivory, panel, point, railing, roundel, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import { block, gate, projection, stoop } from './surveyDetails'
import { avenueSteps, balcony, crossGate, garageArch, paneledDrive as drive, roomRoof, shortHip, transverseFlight, type AvenueHouse } from './rowHouse'
import { driveway } from './forestView'
import { recordProfile } from './surveyLevels'
import { saddle } from './escondido'
import { entry } from './judahShops'
import type { Access } from './portalSteps'

type House = AvenueHouse & { end?: number; trim: number; width: number }

const homes = new Map<string, House>([
  ['0029036', { anchor: -8558.94, count: 6, edge: 4, outline: 'plain', trim: 0x833f3a,
    paint: 0xc1ad89, roof: 'flat', eave: 32.91, peak: 33.1, door: 12.88, garage: 0, cut: 0, reach: 4.27,
    enamel: 0x77574a, span: 0, width: 1.22, recess: 0 }],
  ['0105400', { anchor: -8555.62, count: 4, edge: 2, outline: 'plain', trim: 0x3c4042,
    paint: 0xbabba0, roof: 'hip', eave: 36.27, peak: 37.5, door: 9.91, garage: 1.49, cut: 1.41, reach: 4.17,
    enamel: 0xb3b198, span: 2.38, width: 1.36, recess: 0 }],
  ['0148323', { anchor: -8564.13, count: 9, edge: 0, end: 4, outline: 'plain', trim: 0xf0e2d2,
    paint: 0xbc9b77, roof: 'gable', eave: 33.03, peak: 34.36, door: 2.94, garage: 5.39, cut: 5.32, reach: 5.63,
    enamel: 0xaba092, span: 2.12, width: 1.48, recess: 0 }],
  ['0095600', { anchor: -8547.65, count: 6, edge: 1, end: 4, outline: 'plain', trim: 0x805044,
    paint: 0xd4b18c, roof: 'steps', eave: 33.88, peak: 34.29, door: 1.01, garage: 5.49, cut: 5.46, reach: 2.93,
    enamel: 0xa28f78, span: 2.89, width: 1.5, recess: 0 }],
  ['0048357', { anchor: -8545.9, count: 8, edge: 6, outline: 'plain', trim: 0x904646,
    paint: 0xeee1dd, roof: 'flat', eave: 36.47, peak: 36.9, door: 6.38, garage: 2.86, cut: 2.61, reach: 3.31,
    enamel: 0xd8cfc7, span: 4.51, width: 1.65, recess: 0 }],
  ['0114476', { anchor: -8558.26, count: 10, edge: 8, outline: 'plain', trim: 0xeeeadd,
    paint: 0xd9bca7, roof: 'gable', eave: 33.97, peak: 38.1, door: 3.15, garage: 5.44, cut: 5.85, reach: 3.00,
    enamel: 0xe5e0ce, span: 2.52, width: 1.44, recess: 0 }],
  ['0114577', { anchor: -8547.81, count: 4, edge: 2, outline: 'plain', trim: 0xf6edda,
    paint: 0x6a6f6e, roof: 'hip', eave: 31.55, peak: 33.2, door: 6.41, garage: 0, cut: 0, reach: 10.67,
    enamel: 0xece6d5, span: 0, width: 1.28, recess: 0 }],
  ['0139058', { anchor: -8551.85, count: 4, edge: 2, outline: 'plain', trim: 0xfaf2e1,
    paint: 0x646d70, roof: 'hip', eave: 31.7, peak: 33.28, door: 0.99, garage: 0, cut: 0, reach: 10.72,
    enamel: 0xeee4d3, span: 0, width: 1.31, recess: 0 }],
  ['0066559', { anchor: -8550.23, count: 11, edge: 5, outline: 'plain', project: 'left', trim: 0x444e65,
    paint: 0xb0b0ac, roof: 'hip', eave: 35.74, peak: 37.5, door: 6.12, garage: 2.64, cut: 2.21, reach: 6.03,
    enamel: 0xc3c0b6, span: 3.95, width: 1.41, recess: 0 }],
  ['0103485', { anchor: -8554.77, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xeee8d9,
    paint: 0xa43138, roof: 'hip', eave: 36.45, peak: 37.76, door: 1.39, garage: 5.22, cut: 5.42, reach: 6.09,
    enamel: 0x9e2e33, span: 4.12, width: 1.34, recess: 0 }],
  ['0068832', { anchor: -8555.49, count: 14, edge: 6, end: 9, outline: 'plain', project: 'right', trim: 0xf3f1e8,
    paint: 0x94bbd2, roof: 'gable', eave: 35.77, peak: 37.7, door: 1.34, garage: 4.95, cut: 4.57, reach: 5.72,
    enamel: 0xa0becf, span: 4.02, width: 1.36, recess: 0 }],
  ['0063380', { anchor: -8570.54, count: 9, edge: 0, end: 2, outline: 'plain', project: 'right', trim: 0x343139,
    paint: 0x959094, roof: 'steps', eave: 36.77, peak: 37.7, door: 1.24, garage: 4.66, cut: 5.11, reach: 5.57,
    enamel: 0xd5cdc5, span: 4.21, width: 1.22, recess: 0 }],
  ['0085084', { anchor: -8572.73, count: 6, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xb5b6b7,
    paint: 0xdbdad4, roof: 'flat', eave: 33.61, peak: 33.97, door: 1.92, garage: 5.56, cut: 5.04, reach: 4.85,
    enamel: 0xc8c8c2, span: 2.88, width: 2.08, recess: 0 }],
  ['0110518', { anchor: -8572.62, count: 10, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xe4dcc5,
    paint: 0x52554a, roof: 'gable', eave: 33.68, peak: 35.34, door: 1.86, garage: 5.38, cut: 5.94, reach: 5.24,
    enamel: 0xe4dac3, span: 2.79, width: 1.65, recess: 0 }],
  ['0105047', { anchor: -8573.81, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0x784539,
    paint: 0xece7e3, roof: 'hip', eave: 33.74, peak: 35.0, door: 1.94, garage: 5.76, cut: 5.27, reach: 5.95,
    enamel: 0xb58165, span: 2.86, width: 1.54, recess: 0 }],
  ['0128519', { anchor: -8573.68, count: 4, edge: 0, outline: 'plain', trim: 0x514f53,
    paint: 0x848ca2, roof: 'hip', eave: 34.34, peak: 35.3, door: 1.69, garage: 5.51, cut: 5.59, reach: 6.29,
    enamel: 0xa5a7b4, span: 2.39, width: 1.12, recess: 0 }],
  ['0085717', { anchor: -8557.63, count: 8, edge: 5, outline: 'plain', trim: 0xf0ece0,
    paint: 0xe0dcca, roof: 'flat', eave: 37.42, peak: 37.63, door: 6.43, garage: 1.58, cut: 1.55, reach: 5.67,
    enamel: 0xd6d4c2, span: 2.47, width: 1.4, recess: 0 }],
  ['0086336', { anchor: -8559.26, count: 8, edge: 6, outline: 'plain', trim: 0xf4ede3,
    paint: 0xb6b1a7, roof: 'flat', eave: 37.39, peak: 37.61, door: 6.42, garage: 1.56, cut: 1.51, reach: 5.6,
    enamel: 0xb2a89c, span: 2.47, width: 1.38, recess: 0 }],
  ['0121478', { anchor: -8578.34, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xeee8d8,
    paint: 0xe0dacd, roof: 'flat', eave: 34.41, peak: 34.63, door: 6.52, garage: 2.49, cut: 2.34, reach: 3.93,
    enamel: 0xe9e4d4, span: 2.66, width: 1.57, recess: 0 }],
  ['0131585', { anchor: -8579.09, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x676564,
    paint: 0xe6dcd3, roof: 'flat', eave: 34.42, peak: 34.55, door: 1.52, garage: 5.32, cut: 5.39, reach: 4.03,
    enamel: 0xd6c6b4, span: 2.76, width: 1.6, recess: 0 }],
  ['0017803', { anchor: -8579.05, count: 8, edge: 2, outline: 'plain', trim: 0x4c4645,
    paint: 0xd4ceb5, roof: 'flat', eave: 38.08, peak: 38.35, door: 6.52, garage: 1.41, cut: 1.41, reach: 3.34,
    enamel: 0xc0bba7, span: 2.51, width: 2.81, recess: 0 }],
])

export const irving42EastSite = (id: string) => homes.has(id)

function siding(w: Wall, y: number, top: number, color: number) {
  for (; y < top; y += 0.21) w.ledge(color, w.len / 2, y, w.len, 0.015, 0.024, 0.012)
}

function irving(w: Wall, h: House, lot: Building, parts: Part[], near: boolean) {
  const { peak, trim, eave } = h, x = w.len / 2
  if (lot.id === '0029036') {
    // The glazed front runs along Irving. The four high windows and
    // delivery door face 42nd, with a recessed entrance farther south.
    const side = new Wall(w.b, ...lot.p[3], ...lot.p[4])
    const y = w.b.at(...point(w, 13, 0))
    block(w, parts, x, w.len, 0.03, 0.23, eave, peak, trim)
    block(w, parts, 15.29, 1.43, 0, 1.37, y + 2.73, eave, h.paint)
    if (!near) return
    for (const u of [1.28, 5.16, 9.08, 12.73]) windowPane(w, u, y + 3.13, 1.69, 1.02, 3, 0.06, trim)
    w.face('flat', 0xb5a593, 0.39, y, 1.74, 2.72, 0.04)
    w.face('flat', trim, h.door - 0.57, y, 1.14, 2.36, 0.047)
    w.face('flat', 0xb09772, h.door - 0.5, y, 1, 2.28, 0.064)
    windowPane(w, 14.14, y + 1.36, 0.52, 0.94, 1, 0.056, trim)
    entry(panel(w, 0, w.len, -1.34), 15.29, 1.1, 2.21, 0x655045)
    windowPane(w, 17.47, y + 0.99, 2.31, 1.37, 4, 0.06, ivory)
    for (let j = -6; j <= 6; j++) w.ledge(ivory, 17.47 + j * 0.18, y + 1.64, 0.021, 1.43, 0.08, 0.12)
    side.face('flat', 0x70393b, 0, y, side.len, eave - y, 0.04)
    windowPane(side, 2.41, y + 0.48, 4.13, 2.11, 3, 0.1)
    windowPane(side, 7.74, y + 0.48, 3.26, 2.11, 2, 0.1)
    entry(side, 5.32, 1.23, 2.58, 0x502f2a, 0.08)
    side.ledge(0x863934, side.len / 2, y + 2.79, side.len, 0.27, 1.24, 0.58)
    return
  }
  roomRoof(w, parts, h, 'hip')
  const upper = projection(w, parts, 7.68, 4.13, 33.12, 36.26, h.paint)
  if (!near) return
  for (const u of [h.garage, 4.25, 7.02]) drive(w, { ...h, cut: u }, u)
  crossGate(w, h, true)
  for (const y of [30.98, 33.99]) windowPane(w, 2.57, y, 2.98, 1.58, 3, 0.051, trim)
  windowPane(w, 7.69, 30.89, 3.5, 1.73, 3, 0.051, trim)
  windowPane(upper, 2.06, 33.67, 3.5, 1.87, 3, 0.051, trim)
  railing(upper, 2.05, 33.28, 3.85, 0.31, trim)
}

function pitched(w: Wall, h: House, parts: Part[], near: boolean, id: string, access?: Access) {
  const { eave, peak, paint, door, trim } = h
  if (id === '0148323') {
    saddle(w, parts, eave, peak, 9.3, 0x9f4f42, paint)
    const left = projection(w, parts, 0.95, 1.84, 29.58, 32.42, paint)
    const right = bay(w, [[4.12, -0.03], [4.66, 0.56], [6.21, 0.56], [6.84, -0.03]], 29.93, 32.45, paint, parts)
    for (const [x, width] of [[0.95, 1.91], [5.44, 2.82]]) {
      const top = panel(w, x - width / 2, x + width / 2, 0.72)
      shortHip(top, parts, { ...h, eave: 32.42, peak: 32.92 }, 0x994936)
    }
    avenueSteps(w, h, 30.01, 3.03, 0.01, near, access, -1, 0xac8977)
    if (!near) return
    drive(w, h)
    windowPane(left, 0.92, 30.31, 1.31, 1.63, 2, 0.05, trim)
    windowPane(w, 3.51, 31.17, 0.84, 0.64, 2)
    for (const face of right.slice(0, 3)) windowPane(face, face.len / 2, 30.31, face.len - 0.18, 1.64, 1, 0.05, trim)
    w.ledge(0x96382f, door, 32.37, 1.84, 0.16, 1.21, 0.53)
  } else if (id === '0095600') {
    const bay = projection(w, parts, 5.49, 3.75, 30.06, eave, paint)
    for (const u of [1.19, 4.48, w.len - 0.39]) {
      const width = u < 2 ? 2.38 : u < 5 ? 1.29 : 0.78
      block(w, parts, u, width, 0.09, 2.54, eave, peak, paint)
      w.ledge(trim, u, peak, width, 0.093, 0.38, 0.11)
    }
    avenueSteps(w, h, 30.34, 3.67, 0.01, near, access, 1, 0xb99372)
    if (!near) return
    w.face('flat', 0x8e4133, door - 0.51, 30.34, 1.02, 2.29, 0.091)
    w.ledge(paint, door, 32.89, 1.91, 0.39, 1.27, 0.58)
    roundel(w, 2.71, 32.14, 0.42, 16, 0.092)
    windowPane(bay, 1.88, 30.69, 2.81, 1.93, 2, 0.07, trim)
    for (const y of [30.62, 32.78]) bay.ledge(trim, 1.88, y, 3.12, 0.09, 0.29, 0.12)
    garageArch(w, h.garage, h.span, drive(w, h, h.garage, 2), paint)
    for (const x of [2.37, 3.41]) {
      w.ledge(0x90483a, x, 28.03, 0.96, 0.72, 0.96, 2.64)
      w.b.post(0x50352a, ...w.pt(x, 28.36, 2.64), 1.21, 0.057)
      shrub(w, x, 2.64, 1.45)
    }
  } else {
    saddle(w, parts, eave, peak, 9.11, 0x615b57, paint)
    const front = projection(w, parts, 5.49, 3.51, 30.33, 34.42, paint)
    transverseFlight(w, h, parts, 30.36, -0.57, 2.51, 1.13, false, near, access)
    if (!near) return
    drive(w, h, h.garage, 1)
    entry(w, 0.62, 0.99, 2.23, ivory)
    windowPane(front, 1.75, 31.01, 3.17, 1.79, 4, 0.05, trim)
    windowPane(w, 1.61, 31.07, 2.83, 1.62, 3, 0.05, trim)
    windowPane(w, 3.68, 34.67, 2.62, 1.49, 3, 0.19, trim)
    for (const x of [1.18, 6.14]) windowPane(w, x, 34.44, 0.44, 0.84, 1, 0.19)
  }
}

function cottages(w: Wall, h: House, parts: Part[], near: boolean, access?: Access) {
  const inside = h.door > 4, u = inside ? 2.74 : w.len - 2.74
  const y = inside ? 28.64 : 28.76
  roomRoof(w, parts, h, 'hip', 0x40444b)
  stoop(w, h.door, h.width, y, 1.86, near, access, 0x736762)
  // Keep the paired approaches open between the two runs of white lattice.
  parts.push(volume(w, u, 2.47, 5.48, 0.13, 26.89, 28.22))
  if (!near) return
  w.face('flat', 0x505051, h.door - 0.49, y, 0.98, 2.27, 0.06)
  for (const x of [u - 1.39, u + 1.39]) windowPane(w, x, y + 0.55, 1.96, 1.59, 2, 0.055)
  siding(w, y - 0.63, h.eave, 0x515658)
  for (const s of [-1, 1]) {
    const x = h.door + s * 0.65
    w.b.rod(ivory, w.pt(x, y + 0.87, 1.1), w.pt(x, 28.17, 2.96), 0.051)
    w.ledge(ivory, x, y + 0.38, 0.08, 0.99, 0.09, 1.1)
  }
  for (let k = 0; k < 29; k++) w.ledge(ivory, u + (k - 14) * 0.184, 27.66, 0.081, 1.11, 0.1, 2.47)
  for (const y of [27.34, 27.87, 28.2]) w.ledge(ivory, u, y, 5.53, 0.12, 0.16, 2.47)
  if (!inside) shrub(w, 2.58, 2.12, 1.32)
}

function threeStorey(w: Wall, h: House, id: string, parts: Part[], near: boolean) {
  const { paint, eave, trim, peak } = h, mid = w.len / 2
  const brick = id === '0048357', blue = id === '0068832', red = id === '0103485'
  const gray = id === '0066559', violet = id === '0063380'
  const side = panel(w, gray ? mid : 0, gray ? w.len : mid, 0)
  const lo = gray ? 0 : mid, hi = gray ? mid : w.len
  const level = eave - 5.92
  if (brick) {
    block(w, parts, mid, w.len, 0.24, 1.07, eave, peak, trim)
    if (!near) return
    w.face('brick', 0x995e49, 0, level - 3.64, w.len, 3.64, 0.017)
    for (const u of [mid / 2, 1.5 * mid]) {
      w.face('flat', 0xafa594, u - 1.27, level, 2.54, 5.94, 0.026)
      for (const y of [level + 0.59, level + 3.43]) windowPane(w, u, y, 2.51, 1.94, 2, 0.068, ivory)
      for (const j of [-1, 1]) w.ledge(trim, u + j * 1.31, level + 2.96, 0.083, 5.92, 0.14, 0.08)
    }
    for (let i = 0; i < 5; i++) w.ledge(trim, mid, eave - i * 0.097, w.len, 0.089, 0.12, 0.29 + i * 0.065)
    // Four columns of light panels with dark rails, Mapillary 3797441523665159.
    const floor = w.b.at(...point(w, h.garage, 0))
    driveway(w, h.garage, h.cut, h.reach, 0xbab3a7, h.span + 0.23)
    const left = h.garage - h.span / 2
    w.face('flat', 0x452f29, left, floor, h.span, 2.24, 0.06)
    for (let col = 0; col < 4; col++) for (let row = 0; row < 5; row++)
      w.face('flat', row === 4 ? 0x60717a : 0xe4dfda, left + col * h.span / 4 + 0.04,
        floor + row * 0.44 + 0.045, h.span / 4 - 0.08, 0.36, 0.09)
    crossGate(w, h)
    return
  }
  const facets = violet ? bay(w, [[lo, -0.02], [lo + 0.77, 0.81], [hi - 0.77, 0.81], [hi, -0.02]],
    level, eave, paint, parts) : []
  const front = violet ? facets[1] : projection(w, parts, (lo + hi) / 2, hi - lo, level, eave, paint)
  const tile = blue ? 0x5484a4 : violet ? 0x86483b : 0x564f4a
  roomRoof(front, parts, h, blue ? 'gable' : 'hip', tile)
  roomRoof(side, parts, h, violet ? 'slope' : 'flat', tile, violet ? peak : eave + 0.2)
  if (!near) return
  if (blue) for (const face of [front, side]) face.face('flat', 0x689cc9, 0, level + 3.02, face.len, eave - level - 3.02, 0.009)
  if (gray || blue) for (const face of [front, side]) siding(face, level + (blue ? 3.03 : 0), eave, blue ? 0x5082aa : 0x737579)
  if (blue) {
    front.b.triangle('flat', 0x608fbe, front.pt(0, eave, 0.04), front.pt(mid, eave, 0.04), front.pt(mid / 2, peak, 0.04))
    for (let i = 0; i < 4; i++) front.ledge(0x3d6180, mid / 2, eave + 0.51 + i * 0.095, 0.41, 0.055, 0.05, 0.13)
  }
  if (red) for (const x of [0.21, mid - 0.21]) for (let j = 0; j < 12; j++)
    front.ledge(ivory, x, level + 0.28 + j * 0.49, 0.4, 0.23, 0.12, 0.048)
  if (violet) w.face('brick', 0x817674, 0, level - 3.44, w.len, 3.45, 0.018)
  for (const y of [level + 0.68, level + 3.53]) {
    windowPane(front, front.len / 2, y, violet ? 1.89 : gray ? 1.73 : 2.21, 1.73, 2, 0.06, trim)
    front.ledge(blue ? 0x4c7599 : trim, front.len / 2, y - 0.07, violet ? 2.14 : 2.57, 0.122, 0.37, 0.16)
    if (violet) for (const face of [facets[0], facets[2]]) windowPane(face, face.len / 2, y, 0.85, 1.71, 1, 0.06, trim)
    windowPane(side, side.len / 2, y, violet ? 1.28 : 2.45, 1.76, 2, 0.05, trim)
    if (violet || y < level + 1) balcony(side, violet ? 1.48 : 2.87, y - 0.09, violet ? iron : trim, blue)
  }
  drive(w, h, h.garage, gray || blue ? 4 : 0)
  if (violet) gate(w, h.door, h.width, 0x343234, true)
  else crossGate(w, h, !gray)
  if (red || violet) shrub(w, red ? 2.48 : 2.03, 0.88, 0.85)
}

function lowRow(w: Wall, h: House, id: string, parts: Part[], near: boolean) {
  const { eave, trim, paint, door, garage, span } = h, mid = w.len / 2
  const green = id === '0110518', cedar = id === '0105047', veranda = id === '0128519'
  const north = id === '0121478', south = id === '0131585'
  if (veranda) {
    saddle(w, parts, eave, h.peak, 8.87, 0x55575f, paint, true)
    if (!near) return
    w.face('brick', 0x585459, 0, eave - 6.53, w.len, 3.31, 0.016)
    for (const x of [1.76, 5.51]) {
      windowPane(w, x, eave - 2.54, 1.68, 1.89, 2, 0.046, trim)
      balcony(panel(w, x - 1.74, x + 1.74, 0), 3.48, eave - 2.83, 0xbcbdd1, true)
      for (let i = 0; i < 7; i++) w.ledge(0x918d9a, x, eave - 2.31 + i * 0.24, 1.67, 0.06, 0.06, 0.131)
    }
    for (const u of [0.19, 3.54, w.len - 0.19]) w.ledge(trim, u, eave - 1.41, 0.093, 2.91, 0.095, 0.53)
    gate(w, door, h.width, iron, true)
    drive(w, h, garage, 2)
    shrub(w, 3.23, 2.69, 0.91)
    return
  }
  const right = h.project === 'right', floor = eave - 3.07
  const front = projection(w, parts, mid * (right ? 1.5 : 0.5), mid, floor, eave, paint)
  const flank = panel(w, right ? 0 : mid, right ? mid : w.len, 0)
  const tile = green ? 0x784333 : 0x674d49
  roomRoof(front, parts, h, green ? 'gable' : cedar ? 'hip' : 'flat', green ? 0x535653 : tile)
  roomRoof(flank, parts, h, green || cedar ? 'slope' : 'flat', tile)
  if (!near) return
  if (cedar) flank.face('flat', 0x894936, 0, floor, mid, eave - floor, 0.021)
  if (id === '0085084') siding(front, floor, eave, 0x928781)
  for (const face of [front, flank]) {
    windowPane(face, mid / 2, floor + 0.64, face === flank ? 2.31 : 2.04, 1.71, green ? 2 : 3, 0.06, trim)
    face.ledge(trim, mid / 2, eave, mid + 0.13, 0.092, 0.45, 0.18)
  }
  if (green) {
    for (const s of [-1, 1]) {
      front.b.rod(trim, front.pt(mid / 2, h.peak, 0.16), front.pt(mid / 2 + mid / 2 * s, eave, 0.16), 0.092)
      w.b.triangle('flat', iron, w.pt(door, floor - 0.24, 0.15), w.pt(door + 1.15 * s, floor - 0.91, 0.15),
        w.pt(door, floor - 0.91, 0.15))
    }
  } else if (!north && !south) balcony(flank, 2.61, floor + 0.42, 0x564946, false)
  else w.ledge(ivory, mid, eave, w.len, 0.13, 1.12, 0.43)
  crossGate(w, h)
  drive(w, h, garage, green || id === '0085084' ? 3 : cedar ? 1 : 0)
  if (cedar) {
    for (let j = 0; j < 5; j++) w.ledge(trim, garage, 28.16 + j * 0.55, span, 0.084, 0.066, 0.15)
    for (const s of [-0.5, 0, 0.5]) w.ledge(trim, garage + span * s, 29.25, 0.093, 2.23, 0.052, 0.14)
  }
  if (north) for (const u of [4.47, 5.21]) {
    w.ledge(0x944632, u, 28.51, 0.81, 0.42, 0.65, 0.47)
    shrub(w, u, 0.52, 0.55)
  }
}

function apartments(w: Wall, h: House, parts: Part[], near: boolean) {
  const { eave, peak, trim } = h, mid = w.len / 2
  const front = projection(w, parts, mid, w.len, eave - 6.16, eave, h.paint)
  block(w, parts, mid, w.len, 0.58, 4.1, eave, peak, h.paint)
  if (!near) return
  const cream = h.paint === 0xe0dcca
  if (cream) siding(front, eave - 6.12, eave, 0x999379)
  for (const x of [mid * 0.5, mid * 1.5]) {
    for (const y of [eave - 5.62, eave - 2.61]) {
      windowPane(front, x, y, 2.46, 1.88, 2, 0.055, trim)
      if (cream) front.ledge(y > eave - 3 ? 0x9b765a : 0xc1a54d, x, y + 0.35, 2.26, 0.58, 0.034, 0.093)
    }
  }
  for (const u of [h.garage, 4.23]) {
    const y = drive(w, { ...h, cut: u }, u, cream ? 3 : 0)
    if (!cream) for (let i = 0; i < 5; i++) w.ledge(0x6f6258, u, y + i * 0.55, h.span, 0.12, 0.06, 0.17)
  }
  crossGate(w, h)
}

function judah(w: Wall, h: House, parts: Part[], lot: Building, near: boolean) {
  const { eave, peak, trim, paint } = h
  const side = new Wall(w.b, ...lot.p[3], ...lot.p[4])
  const front = projection(side, parts, 8.65, 11.3, 31.31, eave, paint)
  block(w, parts, w.len / 2, w.len, 0.44, side.len, eave, peak, paint)
  if (!near) return
  w.ledge(paint, w.len / 2, eave, w.len + 1.37, 0.24, 1.03, 0.38)
  side.ledge(paint, side.len / 2, eave, side.len + 1.37, 0.24, 1.43, 0.56)
  for (const y of [31.61, 34.89]) {
    windowPane(w, 1.12, y + 0.42, 0.81, 1.31, 2, 0.07, trim)
    windowPane(w, 5.48, y + 0.47, 1.09, 0.73, 2, 0.07, trim)
    windowPane(w, 10.82, y, 2.85, 1.71, 3, 0.07, trim)
    w.ledge(0xa2967e, w.len / 2, y - 0.26, w.len, 0.11, 0.16, 0.067)
    for (const x of [1.28, 15.91]) windowPane(side, x, y, 1.32, 1.64, 2, 0.052, trim)
    for (const x of [2.43, 8.87]) windowPane(front, x, y, 2.82, 1.65, 3, 0.052, trim)
  }
  // Four overhead doors and a low side annex face the avenue.
  for (const u of [1.51, 4.91, 7.69, 10.57]) drive(w, { ...h, cut: u }, u)
  drive(panel(w, -3.3, 0, -1.4), { ...h, span: 3.08, cut: 1.64, reach: h.reach + 1.4 }, 1.64)
  side.face('brick', 0xb78573, 0, 28.12, side.len, 0.89, 0.02)
  gate(side, h.door, h.width, iron, true)
  for (const x of [4.54, 8.53]) shrub(side, x, 1.14, 1.37)
}

export function irving42East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const end = h.end ?? (h.edge + 1) % p.length
  const w = new Wall(b, ...p[h.edge], ...p[end])
  const ring = [p[h.edge], ...p.slice(end, h.edge > end ? h.edge : p.length)]
  if (h.edge < end) ring.push(...p.slice(0, h.edge))
  if (id === '0029036') ring.splice(1, 0, point(w, 14.58, 0), point(w, 14.58, -1.34),
    point(w, 16, -1.34), point(w, 16, 0))
  if (id === '0017803') {
    // The annex shares a footprint with the corner apartments but ends
    // below their first window line.
    ring.splice(4)
    block(w, parts, -1.65, 3.3, -1.4, 5.9, lot.base - 0.79, 31.29, h.paint)
  }
  shell(b, parts, ring, lot.base - 0.93, h.eave, h.paint)
  if (id === '0029036' || id === '0105400') irving(w, h, lot, parts, near)
  else if (id === '0148323' || id === '0095600' || id === '0114476') pitched(w, h, parts, near, id, access)
  else if (id === '0114577' || id === '0139058') cottages(w, h, parts, near, access)
  else if (id === '0085717' || id === '0086336') apartments(w, h, parts, near)
  else if (id === '0017803') judah(w, h, parts, lot, near)
  else if (h.eave > 35) threeStorey(w, h, id, parts, near)
  else lowRow(w, h, id, parts, near)
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
