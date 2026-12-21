import { type Batch, type Building, Wall } from './geometry'
import { arch, garage, iron, ivory, panel, paneled, point, railing, roundel, shell, shrub, windowPane, type Part } from './houseDetails'
import { gate, block, stoop, projection } from './surveyDetails'
import { driveway } from './forestView'
import { balcony, garageArch, rowHouse, roomRoof, shortHip, type AvenueHouse as House } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { saddle } from './escondido'
import type { Access } from './portalSteps'

const homes = new Map<string, House>([
  ['0111484', { anchor: -8496.56, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x793633,
    paint: 0xd1af9f, roof: 'hip', eave: 38.72, peak: 39.78, door: 6.01, garage: 2.22, cut: 2.24, reach: 5.25,
    enamel: 0xc9b2a1, span: 2.36, width: 1.63, recess: 0 }],
  ['0094788', { anchor: -8510.45, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xd7d9d8,
    paint: 0xddc261, roof: 'gable', eave: 38.82, peak: 40.23, door: 5.69, garage: 2.1, cut: 1.8, reach: 5.45,
    enamel: 0xd0ac50, span: 2.36, width: 1.55, recess: 0 }],
  ['0113421', { anchor: -8511.26, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x868c95,
    paint: 0xe2e3e9, roof: 'hip', eave: 38.86, peak: 40.58, door: 5.85, garage: 2.12, cut: 1.83, reach: 5.4,
    enamel: 0xd4d6dc, span: 2.36, width: 1.58, recess: 0 }],
  ['0108348', { anchor: -8512.72, count: 6, edge: 0, outline: 'plain', trim: 0xece8df,
    paint: 0xebe8df, roof: 'hip', eave: 38.86, peak: 39.78, door: 1.65, garage: 2.26, cut: 1.71, reach: 4.7,
    enamel: 0xe7e1dc, span: 2.36, width: 1.62, recess: 0 }],
  ['0118910', { anchor: -8513.18, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xeee6da,
    paint: 0xad8a73, roof: 'gable', eave: 38.97, peak: 40.65, door: 5.69, garage: 1.98, cut: 1.18, reach: 5.2,
    enamel: 0x977464, span: 2.36, width: 1.46, recess: 0 }],
  ['0116909', { anchor: -8512.74, count: 4, edge: 0, outline: 'plain', trim: 0x823c39,
    paint: 0xb69b8c, roof: 'hip', eave: 39.16, peak: 40.64, door: 5.68, garage: 1.9, cut: 2.1, reach: 6.32,
    enamel: 0xb49988, span: 2.36, width: 1.58, recess: 0 }],
  ['0116809', { anchor: -8512.79, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x81372d,
    paint: 0xbba67c, roof: 'hip', eave: 39.19, peak: 40.74, door: 5.71, garage: 1.94, cut: 1.21, reach: 7.1,
    enamel: 0xc6bb9d, span: 2.36, width: 1.52, recess: 0 }],
  ['0120265', { anchor: -8513.22, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xf7f3ec,
    paint: 0xebe6de, roof: 'gable', eave: 39.1, peak: 40.66, door: 5.81, garage: 1.93, cut: 1.87, reach: 7.39,
    enamel: 0xe4e0dc, span: 2.36, width: 1.71, recess: 0 }],
  ['0118831', { anchor: -8514.07, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xe8e3d6,
    paint: 0xded9d0, roof: 'hip', eave: 39.16, peak: 40.36, door: 5.82, garage: 1.96, cut: 1.34, reach: 7.32,
    enamel: 0xe2ded9, span: 2.36, width: 1.62, recess: 0 }],
  ['0088252', { anchor: -8514.88, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0x65615d,
    paint: 0xd6d5cb, roof: 'gable', eave: 39.36, peak: 40.62, door: 5.83, garage: 2.06, cut: 1.6, reach: 7.32,
    enamel: 0xd6d5cb, span: 2.36, width: 1.63, recess: 0 }],
  ['0100331', { anchor: -8516.42, count: 6, edge: 0, outline: 'plain', trim: 0xf8d9b7,
    paint: 0xdb9684, roof: 'hip', eave: 39.37, peak: 40.15, door: 5.88, garage: 2.26, cut: 2.03, reach: 6.55,
    enamel: 0xd89989, span: 2.36, width: 1.52, recess: 0 }],
  ['0067659', { anchor: -8516.35, count: 8, edge: 2, outline: 'plain', trim: 0xf0ebd8,
    paint: 0xd6bc76, roof: 'flat', eave: 39.41, peak: 40.16, door: 1.67, garage: 1.91, cut: 2.13, reach: 7.2,
    enamel: 0xd4bc77, span: 2.36, width: 1.51, recess: 0 }],
  ['0108030', { anchor: -8518.09, count: 4, edge: 0, outline: 'plain', trim: 0xefede5,
    paint: 0xdbdcdc, roof: 'hip', eave: 39.31, peak: 39.77, door: 5.77, garage: 1.96, cut: 1.5, reach: 6.46,
    enamel: 0xe8e5dd, span: 2.36, width: 1.69, recess: 0 }],
  ['0116920', { anchor: -8518.02, count: 6, edge: 2, outline: 'plain', trim: 0x6a3931,
    paint: 0xc2a08a, roof: 'gable', eave: 39.4, peak: 40.98, door: 1.74, garage: 1.95, cut: 3.04, reach: 6.93,
    enamel: 0xb99981, span: 2.36, width: 1.52, recess: 0 }],
  ['0117072', { anchor: -8518.63, count: 14, edge: 0, outline: 'plain', trim: 0x797670,
    paint: 0xe4ded5, roof: 'flat', eave: 39.44, peak: 39.7, door: 5.69, garage: 2.15, cut: 1.38, reach: 7.48,
    enamel: 0xe5dfdb, span: 2.36, width: 1.61, recess: 0 }],
  ['0113179', { anchor: -8519.38, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xefebe4,
    paint: 0xdcac99, roof: 'flat', eave: 39.46, peak: 39.87, door: 5.97, garage: 2.08, cut: 1.94, reach: 7.47,
    enamel: 0xc48372, span: 2.36, width: 1.56, recess: 0 }],
  ['0116941', { anchor: -8520.81, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x537786,
    paint: 0xbec1ac, roof: 'gable', eave: 39.63, peak: 41.52, door: 5.93, garage: 2.04, cut: 1.31, reach: 6.98,
    enamel: 0xe4e3e1, span: 2.36, width: 1.48, recess: 0 }],
  ['0118006', { anchor: -8521.17, count: 4, edge: 0, outline: 'plain', trim: 0x403e40,
    paint: 0xe1d6c9, roof: 'hip', eave: 39.45, peak: 41.18, door: 5.88, garage: 2.15, cut: 1.43, reach: 7.29,
    enamel: 0xc4b2a6, span: 2.36, width: 1.51, recess: 0 }],
  ['0069025', { anchor: -8521.88, count: 8, edge: 0, outline: 'plain', trim: 0xd0d4d0,
    paint: 0xe1d9c7, roof: 'hip', eave: 39.5, peak: 41.48, door: 0, garage: 3.62, cut: 3.33, reach: 7.12,
    enamel: 0x778786, span: 2.36, width: 1.17, recess: 0 }],
  ['0117164', { anchor: -8524.03, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xeceae0,
    paint: 0xc7bcaf, roof: 'flat', eave: 39.66, peak: 40.35, door: 5.84, garage: 2.18, cut: 1.54, reach: 6.04,
    enamel: 0xe5dfd8, span: 2.36, width: 1.79, recess: 1.18 }],
  ['0076021', { anchor: -8525.75, count: 5, edge: 0, outline: 'plain', project: 'left', trim: 0x50697b,
    paint: 0xb4c4d0, roof: 'flat', eave: 39.7, peak: 40.87, door: 5.76, garage: 2.16, cut: 1.54, reach: 5.05,
    enamel: 0xb0bbc0, span: 2.64, width: 1.7, recess: 0 }],
  ['0085069', { anchor: -8527.07, count: 8, edge: 0, outline: 'plain', trim: 0xe7dfcd,
    paint: 0x917466, roof: 'hip', eave: 39.72, peak: 40.68, door: 5.74, garage: 2.1, cut: 1.85, reach: 4.49,
    enamel: 0xd4ccc1, span: 2.36, width: 1.74, recess: 0 }],
  ['0119001', { anchor: -8527.25, count: 4, edge: 0, outline: 'plain', trim: 0x8c5044,
    paint: 0xecddd3, roof: 'hip', eave: 39.8, peak: 41.32, door: 5.65, garage: 2.1, cut: 2.21, reach: 5.12,
    enamel: 0xd9c0b4, span: 2.36, width: 1.69, recess: 0 }],
])

export const kirkhamAvenueEastSite = (id: string) => homes.has(id) || id === '0045534'

const lights: Record<string, [number, number]> = {
  '0111484': [2.71, 1.41], '0094788': [1.77, 1.44], '0113421': [2.56, 1.26],
  '0108348': [2.08, 1.36], '0118910': [1.83, 1.37], '0116909': [1.71, 1.42],
  '0116809': [1.84, 1.14], '0120265': [1.45, 1.17], '0118831': [1.76, 1.15],
  '0088252': [1.87, 1.49], '0100331': [1.85, 1.67], '0067659': [2.75, 1.29],
  '0108030': [1.91, 1.69], '0116920': [1.96, 1.26], '0117072': [1.88, 1.38],
  '0113179': [2.53, 1.61], '0116941': [1.75, 1.52], '0118006': [1.58, 1.63],
  '0069025': [2.53, 0], '0117164': [2.29, 1.38], '0076021': [2.49, 1.34],
  '0085069': [1.65, 1.62], '0119001': [1.53, 1.47],
}

function upper(w: Wall, left: Wall, right: Wall, id: string, h: House) {
  const { eave: y, trim = ivory } = h
  const long = ['0100331', '0108030', '0085069', '0119001'].includes(id)
  for (const [i, r] of [left, right].entries()) {
    const x = r.len / 2, span = lights[id][i]
    if (!span) continue
    const tall = long || !i && id !== '0067659' || ['0111484', '0116909', '0118006'].includes(id)
    const color = ['0118910', '0119001', '0118006', '0088252'].includes(id) ? iron : ivory
    if (id === '0088252' || !i && ['0118910', '0120265', '0116920', '0117072'].includes(id)) {
      for (let j = 1; j <= 10; j++) r.ledge(0x74695d, x, y - j * 0.28, r.len, 0.016, 0.02, 0.013)
    }
    windowPane(r, x, y - (tall ? 2.51 : 2.07), span, tall ? 2.02 : 1.55, span > 2 ? 3 : 2, 0.05, color)
    if (id === '0088252') {
      for (let k = 0; k < (tall ? 7 : 6); k++) r.ledge(iron, x, y - 0.64 - k * 0.27, span, 0.046, 0.063, 0.143)
    }
    if (['0116941', '0118831', '0085069'].includes(id) || i && id === '0116809')
      for (const s of [-1, 1]) r.ledge(id === '0116941' ? trim : ivory, x + s * (span / 2 + 0.31),
        y - (tall ? 1.5 : 1.29), 0.49, tall ? 2 : 1.56, 0.093, 0.068)
    if (id === '0116909' || i && id === '0111484' || !i &&
        ['0094788', '0108348', '0118910', '0116809', '0118831', '0088252', '0117072', '0116941', '0069025', '0076021'].includes(id)) {
      const cross = ['0094788', '0108348', '0118910', '0088252'].includes(id)
      const rail = ['0116909', '0116809', '0111484'].includes(id) ? trim :
        ['0117072', '0069025', '0116941'].includes(id) ? iron : ivory
      if (id === '0111484' || id === '0116909') {
        for (const height of [2.49, 2.31, 2.1]) r.ledge(trim, x, y - height, span + 0.47, 0.079, 0.1, 0.61)
      }
      balcony(r, cross || id === '0118831' ? r.len : span + 0.5, y - 2.68, rail, cross)
    }
    if (id === '0076021' || !i && id === '0113421')
      for (const u of [0.16, r.len - 0.16]) for (let j = 0; j < 8; j++)
        r.ledge(id === '0076021' ? trim : ivory, u, y - 0.18 - j * 0.36, j % 2 ? 0.29 : 0.39, 0.33, 0.07, 0.05)
  }
  if (long) {
    w.ledge(ivory, w.len / 2, y - 0.032, w.len + 0.1, 0.105, 0.86, 0.36)
    for (let j = 0; j < 9; j++) w.ledge(h.paint, (j + 0.5) * w.len / 9, y - 2.98, 0.056, 0.16, 0.65, 0.3)
    if (id === '0085069') {
      w.ledge(ivory, w.len / 2, y - 2.83, w.len, 0.15, 0.74, 0.34)
      for (const a of [2.62, 2.31, 1.99]) w.ledge(ivory, w.len / 2, y - a, w.len, 0.052, 0.066, 0.64)
    } else balcony(w, w.len, y - 2.85, id === '0119001' ? iron : ivory, id === '0108030')
    if (id !== '0119001') for (const u of [0.09, w.len / 2, w.len - 0.09])
      w.ledge(ivory, u, y - 1.45, 0.094, 2.89, 0.1, 0.58)
  }
  if (id === '0067659' || id === '0117164')
    left.ledge(ivory, left.len / 2, y - (id === '0067659' ? 0.41 : 2.55), 2.94, 0.11, 0.28, 0.12)
  if (id === '0111484') roundel(right, 0.41, y - 0.86, 0.32, 16, 0.08)
  if (id === '0094788') roundel(left, left.len / 2, y + 0.56, 0.27, 16, 0.16)
  if (['0116920', '0088252', '0120265', '0116941'].includes(id)) {
    const x = left.len / 2
    left.ledge(iron, x, y + 0.53, 0.31, 0.63, 0.04, 0.15)
    for (let j = 0; j < 5; j++) left.ledge(h.paint, x, y + 0.28 + j * 0.12, 0.32, 0.057, 0.046, 0.18)
  }
}

function lower(w: Wall, door: Wall, id: string, h: House) {
  const { door: u, width = 1.44, garage: x, span, trim = ivory, enamel, cut, reach, recess = 0 } = h
  const y = w.b.at(...point(w, x, 0))
  const red = ['0094788', '0111484', '0113179', '0085069', '0119001'].includes(id)
  const paving = red ? 0xa25548 : id === '0116941' ? 0x729595 : id === '0100331' ? 0xdba9a0 : 0xb5ada4
  driveway(w, x, cut, reach, paving, span + 0.34)
  if (id === '0116941' || id === '0100331' || id === '0111484') {
    for (let i = 0; i < 10; i++) for (const s of [-1, 0, 1]) {
      const v = (i + 0.5) * reach / 10, a = x + (cut - x) * v / reach + s * 0.83
      if (id === '0100331' ? (i + s) % 2 : id === '0111484' && !s) continue
      const r = id === '0111484' ? 0.31 : 0.51
      w.ledge(0xdfdace, a, w.b.at(...point(w, a, v)) + 0.076, r, 0.012, id === '0111484' ? 0.54 : 0.47, v)
    }
  }
  if (['0111484', '0094788', '0113421', '0116909', '0067659', '0116920', '0113179', '0069025', '0076021', '0119001'].includes(id))
    paneled(w, x, span, y, id === '0111484' || id === '0113179' ? ivory : trim, enamel)
  else garage(w, x, y, span, enamel, !['0118910', '0116809', '0088252', '0118006', '0085069'].includes(id))
  if (['0094788', '0113421', '0116909', '0118831', '0118006', '0116941', '0119001', '0100331'].includes(id))
    garageArch(w, x, span, y, h.paint)
  if (id === '0067659' || id === '0119001' || id === '0113179') {
    for (const s of [-1, 1]) w.face('flat', 0x35434a, x + s * span / 4 - 0.48, y + 1.19, 0.96, 0.38, 0.123)
  }
  if (id === '0076021') for (const s of [-1, 1]) w.ledge(trim, x + s * 0.66, y + 1.1, 0.09, 2.24, 0.054, 0.094)
  if (id === '0069025') return
  driveway(door, u, u, reach, red && id !== '0094788' ? paving : 0xbab3ae, width)
  if (id !== '0094788') {
    const back = panel(door, 0, door.len, -recess)
    gate(back, u, width - 0.04, id === '0076021' ? ivory : iron, true)
    if (['0113421', '0108348', '0113179', '0085069', '0076021', '0119001'].includes(id)) {
      const base = w.b.at(...point(back, u, 0))
      for (const sign of [-1, 1]) for (let j = 0; j < 3; j++) {
        const y = base + 0.08 + j * 0.68
        w.b.rod(0x979796, back.pt(u - 0.32 * sign, y, 0.18), back.pt(u + 0.32 * sign, y + 0.68, 0.18), 0.024)
      }
    }
    if (['0111484', '0113421', '0108348', '0116909', '0118831', '0088252', '0100331',
      '0116920', '0113179', '0116941', '0118006', '0119001'].includes(id)) {
      const high = id === '0108348'
      arch(back, u, w.b.at(...point(back, u, 0)), width / 2, high ? 1.66 : 2.01, high ? 0.79 : 0.39,
        0.077, id === '0113179' ? 0x965c47 : h.paint, iron)
    }
  }
  if (['0111484', '0116809', '0116941', '0118006', '0100331', '0094788', '0085069'].includes(id))
    for (const s of [-1, 1]) shrub(door, u + s * 1.31, 1.14, id === '0118006' || id === '0116809' ? 1.79 : 1.12)
}

function lawtonCorner(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { p, base } = lot
  if (p.length !== 5 || p[0][0] !== -8528.02) return
  const parts: Part[] = [], w = new Wall(b, ...p[1], ...p[2]), side = new Wall(b, ...p[2], ...p[3])
  const porch = panel(w, 0, w.len, -1.96), floor = 35.21, paint = 0xe9e3da
  shell(b, parts, [p[0], p[1], point(w, 5.1, 0), point(w, 5.1, -1.96), point(w, 6.78, -1.96),
    point(w, 6.78, 0), ...p.slice(2)], base - 1, 37.9, paint)
  shell(b, parts, p, 37.9, 41.9, paint)
  const front = projection(w, parts, w.len / 2, w.len, 37.9, 41.9, paint)
  block(w, parts, 2.51, 5.02, 0.93, 0.94, base - 0.54, 34.63, 0x883c31)
  stoop(porch, 5.94, 1.6, floor, 1.65, near, access, 0x903c31)
  if (near) {
    porch.face('flat', 0x593931, 5.4, floor, 1.11, 2.13, 0.046)
    for (const [x, span] of [[3.75, 1.35], [6.78, w.len - 6.78]])
      w.face('brick', 0xffd3bd, x, base - 0.08, span, 3.86, 0.035)
    w.face('brick', 0xecaf99, 0, base - 0.1, 5, 0.61, 0.94)
    for (let j = 0; j < 9; j++) shrub(w, 0.34 + j * 0.54, 0.44, 0.88)
    windowPane(w, 2.04, 35.92, 2.12, 1.13, 3, 0.05, iron)
    for (let j = 0; j < 13; j++) w.ledge(iron, 1 + j * 0.17, 36.49, 0.029, 1.17, 0.042, 0.16)
    for (const a of [1.92, 5.24]) windowPane(front, a, 38.77, 2.37, 2.37, 3, 0.054, ivory)
    for (let j = 1; j < 18; j++) front.ledge(0x97908a, w.len / 2, 37.9 + j * 0.22, w.len, 0.017, 0.02, 0.014)
    balcony(front, 6.01, 38.62, iron, false)
    for (const a of [1.12, 3.34, 8.54, 15.9, 17.88]) windowPane(side, a, 39.08, 1.37, 1.86, 2, 0.05, ivory)
    windowPane(side, 5.59, 36.2, 1.43, 1.16, 2, 0.05, iron)
  }
  lot.top = 41.9
  return recordProfile(lot, parts)
}

export function kirkhamAvenueEast(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot, h = homes.get(id)
  if (id === '0045534') return lawtonCorner(b, lot, near, access)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const { eave, peak, roof, paint } = h, parts: Part[] = []
  const { wall: w, ...rooms } = rowHouse(b, lot, parts, h)
  let { left, right } = rooms
  const split = ['0108348', '0067659', '0116920'].includes(id)
  if (split) {
    left = new Wall(b, ...p[0], ...p[1])
    right = new Wall(b, ...p[2], ...p[3])
  }
  const tile = ['0111484', '0094788', '0108348', '0100331', '0085069'].includes(id) ? 0x773f34 : 0x504b46
  if (id === '0069025') {
    left = w
    shortHip(w, parts, h, tile)
  } else if (id === '0117072' || id === '0116941') {
    // The cream addition extends nearly to the front. The sage house
    // next door but one retains its gable ahead of the taller volume.
    const gable = id === '0116941', d = gable ? 4.97 : 0.42
    const rear = panel(w, 0.12, w.len - 0.08, -d)
    const top = gable ? 42.8 : 43
    shell(b, parts, [point(rear, 0, 0), point(rear, rear.len, 0), ...p.slice(2, gable ? 4 : 3),
      ...(!gable ? [p[13]] : [])], eave, top, paint)
    if (gable) {
      roomRoof(left, parts, h, 'gable', tile)
      saddle(right, parts, eave, peak - 0.47, 3.9, tile, paint, true)
    }
    if (near && !gable) for (const u of [1.84, 5.48]) windowPane(rear, u, eave + 0.87, 1.49, 1.67, 2, 0.05, ivory)
  } else if (h.project || split) {
    const color = id === '0116920' ? h.trim! : id === '0067659' ? 0x75849a : paint
    if (roof === 'hip') shortHip(left, parts, h, tile)
    else roomRoof(left, parts, { ...h, paint: color }, roof === 'flat' ? 'flat' : 'gable', tile)
    if (roof === 'flat') roomRoof(right, parts, h, 'flat', paint, peak - 0.26)
    else saddle(right, parts, eave, peak - 0.34, 3.85, tile, paint, true)
    if (id === '0067659') left.face('flat', color, 0, eave - 3, left.len, 3, 0.024)
  } else if (id === '0100331' || id === '0085069') {
    // Carry the roof past the wall to the posts at the edge of the porch.
    saddle(panel(w, 0, w.len, 0.81), parts, eave, peak, 2.98, tile, paint, true)
  } else if (id === '0119001') shortHip(w, parts, h, tile)
  else saddle(w, parts, eave, peak, 4.24, tile, paint, true)
  if (id === '0094788') {
    stoop(w, h.door, 1.53, 33.38, 1.07, near, access, 0xada69b)
    if (near) {
      arch(w, h.door, 33.38, 0.76, 1.98, 0.32, 0.069, paint, iron)
      for (const s of [-1, 1]) {
        const u = h.door + s * 0.76
        const base = b.at(...point(w, u, 2.17))
        b.rod(ivory, w.pt(u, 34.21, 1.1), w.pt(u, base + 0.83, 2.17), 0.046)
        b.rod(ivory, w.pt(u, base, 2.17), w.pt(u, base + 0.83, 2.17), 0.046)
        b.rod(ivory, w.pt(u, 33.38, 1.1), w.pt(u, 34.21, 1.1), 0.046)
      }
      w.face('flat', 0x302c2a, h.door - 0.76, 33.38, 1.52, 2.1, 0.056)
      for (let j = -5; j <= 5; j++) w.ledge(ivory, h.door + j * 0.14, 34.44, 0.031, 2.13, 0.052, 0.12)
    }
  }
  if (near) {
    if (id === '0119001') for (const a of [0.53, 3.8, 7.04]) w.ledge(0xb3a99a, a, eave - 1.41, 0.031, 2.83, 0.056, 0.55)
    if (id === '0113179') w.face('brick', 0xffcfbd, 0, lot.base - 0.29, w.len, eave - lot.base - 2.74, 0.016)
    if (id === '0111484') {
      const side = new Wall(b, ...p[1], ...p[2])
      for (const x of [3.6, 9.48]) {
        windowPane(side, x, 36.65, 1.22, 1.52, 2, 0.05, ivory)
        windowPane(side, x, 33.93, 1.22, 0.88, 2, 0.05, ivory)
        for (const s of [-1, 1]) {
          side.ledge(h.trim!, x + s * 0.91, 37.41, 0.52, 1.53, 0.09, 0.07)
          side.ledge(h.trim!, x + s * 0.91, 34.37, 0.52, 0.89, 0.09, 0.07)
        }
      }
      roundel(side, 12.02, 37.55, 0.31, 16, 0.08)
    }
    upper(w, left, right, id, h)
    lower(split ? left : w, split ? right : w, id, h)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
