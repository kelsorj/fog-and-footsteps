import { type Batch, type Building, Wall } from './geometry'
import { arch, garage, iron, ivory, panel, paneled, point, roundel, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, gate, stoop } from './surveyDetails'
import { driveway } from './forestView'
import { balcony, rowHouse, roomRoof, shortHip, type AvenueHouse as House } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { saddle } from './escondido'
import type { Access } from './portalSteps'

const homes = new Map<string, House>([
  ['0135252', { anchor: -8551.9, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xcaac9a,
    paint: 0xc5b39e, roof: 'gable', eave: 37.71, peak: 38.85, door: 1.46, garage: 5.39, cut: 6.49, reach: 6.34,
    enamel: 0xe0d8ca, span: 2.82, width: 1.55, recess: 0 }],
  ['0115994', { anchor: -8552.47, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x928c99,
    paint: 0xedecf2, roof: 'gable', eave: 37.82, peak: 39.02, door: 5.95, garage: 2.02, cut: 1.05, reach: 6.89,
    enamel: 0xe5e1ec, span: 2.46, width: 1.54, recess: 0 }],
  ['0119654', { anchor: -8553.26, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x716966,
    paint: 0xb7c8c3, roof: 'flat', eave: 37.73, peak: 38.64, door: 5.49, garage: 2.09, cut: 0.82, reach: 6.86,
    enamel: 0xbfc3c2, span: 2.46, width: 1.49, recess: 0 }],
  ['0110738', { anchor: -8554.0, count: 4, edge: 0, outline: 'plain', trim: 0xede8dc,
    paint: 0xc2a67b, roof: 'hip', eave: 37.48, peak: 38.29, door: 1.86, garage: 5.48, cut: 3.71, reach: 6.93,
    enamel: 0xb79b72, span: 2.46, width: 1.65, recess: 0 }],
  ['0113039', { anchor: -8554.28, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf3f1e8,
    paint: 0xe1cda9, roof: 'hip', eave: 37.56, peak: 38.79, door: 1.88, garage: 5.48, cut: 3.85, reach: 7.38,
    enamel: 0xe6ddd0, span: 2.46, width: 1.58, recess: 0 }],
  ['0117573', { anchor: -8554.97, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x512e24,
    paint: 0xe6d8c2, roof: 'gable', eave: 37.44, peak: 38.91, door: 1.81, garage: 5.28, cut: 3.48, reach: 7.53,
    enamel: 0x794430, span: 2.46, width: 1.44, recess: 0.42 }],
  ['0111722', { anchor: -8555.8, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf7f6ea,
    paint: 0xd7caac, roof: 'hip', eave: 37.35, peak: 38.54, door: 1.87, garage: 5.36, cut: 3.71, reach: 7.35,
    enamel: 0xe9e2cd, span: 2.46, width: 1.69, recess: 0 }],
  ['0122759', { anchor: -8556.59, count: 8, edge: 0, outline: 'plain', project: 'right', trim: 0x474449,
    paint: 0xc5bcb5, roof: 'gable', eave: 37.15, peak: 38.71, door: 1.88, garage: 5.42, cut: 3.72, reach: 7.45,
    enamel: 0xdcd4ca, span: 2.46, width: 1.42, recess: 0 }],
  ['0107878', { anchor: -8557.36, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x574538,
    paint: 0xeadfce, roof: 'hip', eave: 36.97, peak: 37.96, door: 1.78, garage: 5.39, cut: 3.81, reach: 7.39,
    enamel: 0xe6e2da, span: 2.46, width: 1.49, recess: 0 }],
  ['0120766', { anchor: -8558.02, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x72523d,
    paint: 0xd0b37d, roof: 'flat', eave: 36.78, peak: 37.4, door: 1.86, garage: 5.31, cut: 3.68, reach: 7.48,
    enamel: 0xbfb7a8, span: 2.46, width: 1.48, recess: 0 }],
  ['0133180', { anchor: -8545.58, count: 12, edge: 6, outline: 'plain', project: 'right', trim: 0x656168,
    paint: 0x636168, roof: 'gable', eave: 36.72, peak: 37.9, door: 1.83, garage: 5.12, cut: 3.87, reach: 7.44,
    enamel: 0xe1e3e5, span: 2.46, width: 1.42, recess: 0 }],
  ['0107297', { anchor: -8559.89, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x973c34,
    paint: 0xe5d7c4, roof: 'hip', eave: 36.76, peak: 37.94, door: 1.86, garage: 5.61, cut: 4.62, reach: 7.27,
    enamel: 0x9b4739, span: 2.46, width: 1.43, recess: 0 }],
  ['0109589', { anchor: -8560.78, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x8997a4,
    paint: 0xe7e7df, roof: 'gable', eave: 36.79, peak: 37.94, door: 1.79, garage: 5.44, cut: 3.63, reach: 7.24,
    enamel: 0xcaccce, span: 2.46, width: 1.49, recess: 0 }],
  ['0119461', { anchor: -8561.26, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xeee8dc,
    paint: 0xc09a6e, roof: 'hip', eave: 36.6, peak: 37.81, door: 1.83, garage: 5.32, cut: 3.7, reach: 7.41,
    enamel: 0xc09a6f, span: 2.46, width: 1.41, recess: 0 }],
  ['0114456', { anchor: -8562.4, count: 8, edge: 0, outline: 'plain', trim: 0xf6f4ec,
    paint: 0x9e7e6b, roof: 'hip', eave: 36.56, peak: 37.47, door: 1.92, garage: 5.39, cut: 4.59, reach: 7.01,
    enamel: 0x7b695b, span: 2.46, width: 1.6, recess: 0 }],
  ['0118569', { anchor: -8562.61, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x2d2d37,
    paint: 0x676568, roof: 'gable', eave: 36.56, peak: 37.92, door: 1.87, garage: 5.36, cut: 4.05, reach: 7.77,
    enamel: 0x625e61, span: 2.46, width: 1.6, recess: 0 }],
  ['0149381', { anchor: -8561.07, count: 6, edge: 2, outline: 'plain', project: 'right', trim: 0x89604e,
    paint: 0xebe1d7, roof: 'hip', eave: 36.27, peak: 37.98, door: 0.61, garage: 4.13, cut: 2.99, reach: 7.39,
    enamel: 0xaf8761, span: 2.46, width: 1.15, recess: 0 }],
  ['0093056', { anchor: -8561.62, count: 9, edge: 3, outline: 'plain', project: 'right', trim: 0xeae8e1,
    paint: 0xcdc0b0, roof: 'gable', eave: 36.06, peak: 37.83, door: 0.62, garage: 2.97, cut: 0.9, reach: 6.4,
    enamel: 0xc7c1b9, span: 2.46, width: 1.22, recess: 0 }],
  ['0132119', { anchor: -8564.01, count: 6, edge: 2, outline: 'plain', project: 'right', trim: 0xf0eeee,
    paint: 0xd0d3d6, roof: 'flat', eave: 36.13, peak: 36.66, door: 0.55, garage: 4.42, cut: 3, reach: 5.64,
    enamel: 0xe0ddda, span: 2.46, width: 1.07, recess: 0 }],
])

export const moragaAvenueEastSite = (id: string) => homes.has(id) || id === '0116587' || id === '0015624'

const stairs: Record<string, [number, number]> = {
  '0135252': [34.52, 4.07], '0149381': [33.11, 4.16], '0093056': [32.92, 4.51], '0132119': [32.96, 4.12],
}

function flight(w: Wall, h: House, id: string, near: boolean, access?: Access) {
  const [y, run] = stairs[id], u = h.door, span = h.width!
  const front = id === '0135252'
  stoop(w, u, span, y, run, near, access, front ? 0xb5897f : 0x923c37)
  if (!near) return
  w.face('flat', 0x403735, u - 0.51, y, 1.02, 2.23, 0.06)
  if (front) {
    w.ledge(h.paint, u, y + 2.66, 2.88, 0.34, 1.17, 0.56)
    for (let i = -4; i <= 4; i++) w.ledge(iron, u + i * 0.13, y + 1.11, 0.027, 2.26, 0.026, 0.16)
  }
  for (const s of front ? [-1, 1] : [-1]) {
    const x = u + s * span / 2, end = w.b.at(...point(w, x, 1.1 + run))
    w.ledge(h.paint, x, y - 1.43, 0.13, 4.38, 1.12, 0.55)
    for (let j = 0; j < 8; j++) {
      const height = (y - end) * (1 - j / 8) + 0.91
      w.ledge(h.paint, x, end + height / 2 - 0.11, 0.13, height, run / 8, 1.1 + run * (j + 0.5) / 8)
    }
    w.b.rod(ivory, w.pt(x, y + 1, 1.1), w.pt(x, end + 1, 1.1 + run), 0.064)
  }
  driveway(w, u, u, h.reach + (front ? 0 : id === '0093056' ? 4.17 : 2.5), 0xb6aba2, span)
}

const widths: Record<string, [number, number]> = {
  '0135252': [0, 2.17], '0115994': [2.36, 1.49], '0119654': [2.29, 1.51],
  '0110738': [1.62, 1.69], '0113039': [1.48, 1.76], '0117573': [1.54, 2.39],
  '0111722': [1.42, 2.38], '0122759': [1.11, 1.57], '0109589': [1.39, 2.24],
  '0119461': [1.25, 2.14], '0114456': [1.64, 1.72], '0118569': [1.22, 2.11],
  '0149381': [0.67, 2.46], '0093056': [0, 2.24], '0132119': [0, 2.36],
}

function upper(w: Wall, left: Wall, right: Wall, id: string, h: House) {
  const { trim = ivory, eave: y } = h
  const [lw, rw] = widths[id] ?? [1.47, 2.32]
  for (const [r, span] of [[left, lw], [right, rw]] as const) {
    if (!span) continue
    const x = r.len / 2, small = span < 1
    const tall = !h.project || (r === right && ['0135252', '0113039', '0111722', '0149381', '0132119'].includes(id))
    windowPane(r, x, y - (small ? 1.51 : tall ? 2.67 : 2.31), span, small ? 0.57 : tall ? 2.11 : 1.72,
      span > 2 ? 3 : 2, 0.032, ['0119654', '0122759', '0120766'].includes(id) ? trim : ivory)
    if (id === '0119654' || id === '0120766' || id === '0109589')
      r.ledge(id === '0119654' ? h.paint : trim, x, y - 0.42, span + 0.68, 0.14, 0.45, 0.19)
    if (id === '0109589' || (id === '0118569' && r === right))
      for (let j = -13; j <= 4; j++) {
        if (j >= -10 && j <= -3) continue
        const len = j > 0 ? r === left || id === '0118569' ? r.len * (1 - j / 6) : 0 : r.len
        if (len) r.ledge(trim, x, y + j * 0.211, len, 0.032, 0.059, 0.028)
      }
  }
  if (id === '0115994') balcony(left, 2.58, y - 2.69, ivory, false)
  if (['0117573', '0107878', '0109589', '0119461', '0118569', '0149381', '0093056'].includes(id)) {
    const white = id === '0117573' || id === '0093056'
    balcony(right, rw + 0.54, y - 2.81, white ? ivory : id === '0109589' ? trim : iron, id === '0093056')
  }
  if (!h.project) {
    const cross = id === '0110738'
    balcony(w, w.len, y - 2.97, ivory, cross)
    for (const x of [0.23, w.len / 2, w.len - 0.23]) {
      for (const s of [-1, 1]) w.ledge(ivory, x + s * 0.19, y - 1.51, 0.072, 2.99, 0.08, 0.55)
      if (cross) for (let i = 0; i < 3; i++) for (const s of [-1, 1])
        w.b.rod(ivory, w.pt(x - 0.19 * s, y - 0.05 - i * 0.71, 0.55), w.pt(x + 0.19 * s, y - 0.76 - i * 0.71, 0.55), 0.047)
    }
  }
  if (['0135252', '0113039', '0111722', '0119461', '0149381'].includes(id)) {
    for (const x of [0.16, right.len - 0.16]) for (let j = 0; j < 9; j++)
      right.ledge(trim, x, y - 0.17 - j * 0.33, j % 2 ? 0.32 : 0.4, 0.31, 0.093, 0.046)
  }
  if (id === '0113039') for (const s of [-1, 1]) for (const t of [-1, 1])
    w.b.rod(ivory, w.pt(h.door + s * 0.37, y - 2.65, 0.09), w.pt(h.door, y - 2.65 + t * 0.22, 0.09), 0.069)
  if (id === '0119461') for (let i = -6; i < 6; i++) {
    const curve = (j: number) => right.pt(right.len / 2 + j * 0.179, y + 0.29 + 0.22 * Math.cos(j * Math.PI / 6), 0.14)
    w.b.rod(ivory, curve(i), curve(i + 1), 0.133)
  }
  if (id === '0132119') roundel(left, 1.64, y - 1.04, 0.26, 16, 0.069)
  if (h.roof === 'gable') {
    const r = h.project === 'right' ? right : left
    if (['0109589', '0093056', '0118569'].includes(id)) roundel(r, r.len / 2, y + 0.55, 0.21, 14, 0.117)
    else for (let j = 0; j < 6; j++) r.ledge(iron, r.len / 2, y + 0.22 + j * 0.073, 0.26, 0.054, 0.08, 0.031)
  }
}

function streetLevel(w: Wall, id: string, h: House) {
  const { door: u, garage: g, span, reach, cut, enamel, width = 1.43, trim = ivory, paint, recess = 0 } = h
  const floor = w.b.at(...point(w, g, 0))
  const red = id === '0107878'
  driveway(w, g, cut, reach, red ? 0x9c5644 : 0xbcb8b2, span + 0.36)
  if (['0115994', '0110738', '0117573', '0133180', '0119461', '0114456', '0118569', '0149381', '0093056', '0132119'].includes(id))
    paneled(w, g, span, floor, trim, enamel)
  else garage(w, g, floor, span, enamel, id === '0135252')
  if (['0119654', '0110738', '0113039', '0111722', '0107878', '0109589', '0114456', '0118569', '0149381'].includes(id))
    w.ledge(iron, g, floor + 1.69, span - 0.24, 0.31, 0.033, 0.128)
  if (id === '0093056') for (const x of [0.47, 5.23]) shrub(w, x, 0.89, 1.47)
  if (id === '0132119') shrub(w, 1.59, 1.11, 1.01)
  if (stairs[id]) return
  const at = panel(w, 0, w.len, -recess)
  const y = w.b.at(...point(at, u, 0))
  driveway(at, u, u, reach + recess, red ? 0x9c5644 : 0xb5afa7, width)
  gate(at, u, width - 0.07, id === '0113039' || id === '0119654' ? 0x787477 : iron, true)
  if (id !== '0119654' && id !== '0117573') {
    const high = id === '0114456'
    arch(at, u, y, width / 2, high ? 1.61 : 1.98, high ? 0.78 : 0.35, 0.061, paint, iron)
  }
  if (id === '0115994') {
    for (const x of [4.45, 7.19]) {
      w.b.post(0x4c3931, ...w.pt(x, y, 1.1), 1.61, 0.08)
      for (let j = 0; j < 5; j++)
        w.b.solid('crown', 0x35452d, ...w.pt(x + Math.sin(j * 2.66) * 0.44, y + 0.65 + j * 0.31, 1.1), 0.59, 0.58, 0.62)
    }
  }
  if (id === '0117573') for (const x of [0.46, 3.21, 7.05]) {
    w.ledge(0x913f2d, x, floor + 0.14, 0.86, 0.39, 0.89, 0.53)
    shrub(w, x, 0.6, 0.85)
  }
  if (id === '0118569' || id === '0109589' || id === '0119461')
    for (const x of [0.32, 3.36]) shrub(w, x, 1.16, 1.19)
  if (id === '0110738') for (const x of [0.43, 3.39, 7.09]) for (const v of [1, 2.5, 4.1])
    shrub(w, x, v, 0.45)
}

// The two corners each have separate levels along the cross street.
function moraga(b: Batch, lot: Building, near: boolean, parts: Part[]) {
  const { p, base } = lot
  if (p.length !== 4 || p[0][0] !== -8537.65) return
  const w = new Wall(b, ...p[2], ...p[3]), side = new Wall(b, ...p[1], ...p[2])
  shell(b, parts, p, base - 0.96, 37.99, 0xb2aca3)
  shell(b, parts, [p[0], p[1], point(side, 6.04, 0), point(w, w.len - 0.54, -8.01)], 37.99, 40.66, 0xccc7bf)
  block(w, parts, 5.56, 4.23, 0.52, 0.58, 34.51, 38.27, 0xd4d1c7)
  if (near) {
    const bay = panel(w, 3.45, 7.68, 0.52)
    w.ledge(0xd4d1c7, 1.72, 36.24, 3.44, 3.49, 0.11, 0.034)
    for (const r of [bay, w]) {
      const x = r === bay ? 2.04 : 0.97
      windowPane(r, x, 35.07, r === bay ? 2.64 : 1.61, r === bay ? 1.81 : 1.46, r === bay ? 3 : 2, 0.1, ivory)
      for (const off of [0.08, 0.44]) r.ledge(0xd9d6cb, r.len / 2, (r === bay ? 38.27 : 37.99) - off, r.len, 0.083, 0.18, 0.12)
    }
    windowPane(w, 5.43, 32.62, 2.51, 1.45, 3, 0.04, ivory)
    for (let j = -7; j <= 7; j++) w.ledge(iron, 5.43 + j * 0.167, 33.31, 0.028, 1.49, 0.044, 0.126)
    const floor = b.at(...point(side, 8, 0))
    garage(side, 8, floor, 2.64, 0x5b595a, false)
    for (let j = 0; j < 8; j++) side.ledge(ivory, 8, floor + j * 0.29, 2.57, 0.088, 0.055, 0.15)
    driveway(side, 8, 8, 4.94, 0xaaa49d, 2.83)
    windowPane(side, 11, 32.73, 1.17, 1.06, 2, 0.06, ivory)
    for (const x of [2.32, 5.11, 9.2, 12.92]) windowPane(side, x, 35.14, 1.35, 1.51, 2, 0.06, ivory)
    for (const x of [1.7, 4.52]) windowPane(side, x, 38.6, 1.12, 1.29, 2, 0.06, ivory)
    for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++)
      shrub(w, 0.65 + 1.4 * j + (i % 2) * 0.6, 0.62 + i * 1.22, 0.23 + (i + j) % 3 * 0.1)
  }
  lot.top = 40.66
  return recordProfile(lot, parts)
}

function noriega(b: Batch, lot: Building, near: boolean, parts: Part[], access?: Access) {
  const { p, base } = lot
  if (p.length !== 8 || p[0][0] !== -8560.31) return
  const w = new Wall(b, ...p[5], ...p[6]), front = new Wall(b, ...p[6], ...p[7])
  const join = point(w, 6.71, 0)
  const blue = 0x526585
  shell(b, parts, [...p.slice(1, 6), join], base - 0.79, 32.98, blue)
  shell(b, parts, [join, p[6], p[7], p[0], p[1]], base - 0.79, 36.32, blue)
  block(front, parts, 7.36, 5.28, 0.85, 0.95, 32.19, 36.31, blue)
  stoop(front, 6.4, 1.78, 29.91, 0.69, near, access, 0xa79b87)
  if (near) {
    const end = new Wall(b, ...p[3], ...p[4])
    windowPane(end, 1.94, 31.11, 1.57, 0.92, 2, 0.04, 0x787777)
    for (const x of [1.66, 4.95]) windowPane(w, x, 30.83, 2.51, 1.29, 3, 0.04, 0x777980)
    for (const x of [9.83, 16.37, 22.51]) windowPane(w, x, 33.51, 1.66, 1.61, 2, 0.04, ivory)
    gate(w, 19.44, 1.38, iron, true)
    windowPane(w, 22.41, 30.33, 1.55, 1.37, 2, 0.04, ivory)
    windowPane(front, 1.04, 30.33, 1.63, 1.37, 2, 0.04, ivory)
    windowPane(front, 1.04, 32.94, 1.62, 1.96, 2, 0.04, ivory)
    windowPane(panel(front, 4.72, 10, 0.85), 2.53, 32.91, 3.91, 1.95, 3, 0.04, ivory)
    front.ledge(blue, 1.46, 32.57, 6.65, 0.76, 0.93, 0.48)
    const ledge = panel(front, -1.87, 4.78, 0.36)
    balcony(ledge, ledge.len, 32.89, ivory, false)
    front.face('flat', 0x3c465b, 5.75, 29.91, 1.3, 2.23, 0.04)
    for (let j = -5; j <= 5; j++) front.ledge(ivory, 6.4 + j * 0.11, 31.03, 0.029, 2.21, 0.05, 0.1)
    for (const x of [0.47, 2.44, 4.58, 8.04]) shrub(front, x, 0.74, 0.95)
  }
  lot.top = 36.32
  return recordProfile(lot, parts)
}

export function moragaAvenueEast(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot, h = homes.get(id)
  const parts: Part[] = []
  if (id === '0116587') return moraga(b, lot, near, parts)
  if (id === '0015624') return noriega(b, lot, near, parts, access)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const { eave, peak, paint, roof } = h
  const rooms = rowHouse(b, lot, parts, id === '0093056' || id === '0149381' ? { ...h, project: undefined } : h)
  const { wall: w } = rooms
  let { left, right } = rooms
  if (id === '0093056' || id === '0149381') {
    const x = id === '0093056' ? 2.77 : 4.1, width = id === '0093056' ? 4.41 : 4.46
    block(w, parts, x, width, 0.54, 0.61, eave - 3.01, eave, paint)
    right = panel(w, x - width / 2, x + width / 2, 0.54)
    left = panel(w, 0, x - width / 2, 0)
  }
  if (id === '0132119') {
    shell(b, parts, [point(w, -1.66, -5.91), point(w, 6.08, -5.91), p[4], p[5]], eave, 39.39, paint)
    if (near) windowPane(panel(w, 0, w.len, -5.91), 2.74, 36.99, 2.49, 1.62, 3, 0.04, ivory)
  }
  const tile = ['0107297', '0119461', '0093056', '0117573', '0122759'].includes(id) ? 0x684c43 : id === '0118569' ? 0x343340 : 0x555259
  const [bay, other] = h.project === 'right' ? [right, left] : [left, right]
  if (!h.project) shortHip(w, parts, h, tile)
  else if (roof === 'flat') {
    roomRoof(bay, parts, h, 'flat')
    roomRoof(other, parts, h, 'flat', paint, peak - 0.29)
  } else {
    if (roof === 'gable') roomRoof(bay, parts, h, 'gable', tile)
    else shortHip(bay, parts, h, tile)
    saddle(id === '0093056' ? w : other, parts, eave, peak - 0.37, 3.46, tile, paint, true)
  }
  if (stairs[id]) flight(new Wall(b, ...p[0], ...p[1]), h, id, near, access)
  if (near) {
    upper(w, left, right, id, h)
    streetLevel(w, id, h)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
