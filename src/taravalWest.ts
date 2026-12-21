import { type Batch, type Building, Wall } from './geometry'
import { garage, iron, ivory, panel, point, railing, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import { block, gate } from './surveyDetails'
import { driveway } from './forestView'
import { rowHouse, type AvenueHouse as House } from './rowHouse'
import { saddle } from './escondido'
import { stone } from './vicenteWest'
import { recordProfile } from './surveyLevels'

// North to south from the schoolyard. The ten deep drives have a
// two-car door at left. Only the final pair have single garage bays.
const homes = new Map<string, House>([
  ['0047281', { anchor: -8714.12, count: 8, edge: 0, outline: 'plain',
    paint: 0xe5e5eb, roof: 'hip', eave: 41.41, peak: 43.24, door: 6.39, garage: 2.68, cut: 3.48, reach: 10.5,
    enamel: 0xd6d4da, span: 4.32, width: 1.29, recess: 0.65 }],
  ['0037755', { anchor: -8714.56, count: 4, edge: 0, outline: 'plain', trim: 0x6a4a36,
    paint: 0xd8c7a5, roof: 'hip', eave: 41.33, peak: 42.99, door: 6.46, garage: 2.83, cut: 3.65, reach: 10.18,
    enamel: 0xc7b395, span: 4.32, width: 1.32, recess: 0.81 }],
  ['0058157', { anchor: -8734.64, count: 8, edge: 2, outline: 'plain', trim: 0xb57460,
    paint: 0xe4decb, roof: 'flat', eave: 41.16, peak: 42.51, door: 6.43, garage: 2.88, cut: 3.61, reach: 10.62,
    enamel: 0xd7d1c9, span: 4.32, width: 1.41, recess: 0.97 }],
  ['0041961', { anchor: -8716.53, count: 6, edge: 0, outline: 'plain',
    paint: 0xce8d87, roof: 'hip', eave: 40.88, peak: 42.95, door: 6.24, garage: 2.79, cut: 3.26, reach: 10.58,
    enamel: 0xddaca3, span: 4.32, width: 1.26, recess: 1.22 }],
  ['0066699', { anchor: -8733.62, count: 4, edge: 2, outline: 'plain',
    paint: 0xd6acaa, roof: 'flat', eave: 40.67, peak: 41.59, door: 6.51, garage: 3.11, cut: 3.91, reach: 9.89,
    enamel: 0xd6c4b9, span: 4.32, width: 1.35, recess: 0.35 }],
  ['0053212', { anchor: -8736.74, count: 8, edge: 2, outline: 'plain',
    paint: 0xb3ad90, roof: 'flat', eave: 40.04, peak: 40.24, door: 6.42, garage: 3.17, cut: 3.62, reach: 9.71,
    enamel: 0xc4bfb2, span: 4.32, width: 1.31, recess: 0.86 }],
  ['0050025', { anchor: -8737.44, count: 4, edge: 2, outline: 'plain',
    paint: 0xc4ae90, roof: 'hip', eave: 39.75, peak: 40.69, door: 6.64, garage: 3.17, cut: 3.92, reach: 10.12,
    enamel: 0xbfa482, span: 4.32, width: 1.12, recess: 1.08 }],
  ['0047853', { anchor: -8738.22, count: 4, edge: 2, outline: 'plain',
    paint: 0xcebba3, roof: 'flat', eave: 39.33, peak: 39.54, door: 6.32, garage: 3.0, cut: 3.98, reach: 9.83,
    enamel: 0xd4c7b9, span: 4.32, width: 1.52, recess: 1.3 }],
  ['0050687', { anchor: -8739.04, count: 4, edge: 2, outline: 'plain',
    paint: 0xdcd5b9, roof: 'hip', eave: 38.95, peak: 39.94, door: 6.28, garage: 3.08, cut: 4.25, reach: 9.89,
    enamel: 0xd3cec7, span: 4.32, width: 1.47, recess: 0.51 }],
  ['0032418', { anchor: -8742.97, count: 6, edge: 4, outline: 'plain',
    paint: 0xcec098, roof: 'gable', eave: 38.65, peak: 39.96, door: 6.23, garage: 3.05, cut: 4.27, reach: 9.71,
    enamel: 0xd7cebb, span: 4.32, width: 1.32, recess: 0.26 }],
  ['0130894', { anchor: -8731.35, count: 4, edge: 2, outline: 'plain', project: 'right',
    paint: 0xf0e2ad, roof: 'flat', eave: 37.87, peak: 38.14, door: 5.71, garage: 2.21, cut: 3.39, reach: 7.51,
    enamel: 0xefece5, span: 2.64, width: 1.88, recess: 0 }],
  ['0127720', { anchor: -8732.01, count: 4, edge: 2, outline: 'plain', project: 'right',
    paint: 0xaf453d, roof: 'flat', eave: 37.56, peak: 37.87, door: 5.94, garage: 2.35, cut: 2.56, reach: 7.45,
    enamel: 0xa83432, span: 2.64, width: 2.03, recess: 0 }],
])

const campus = new Map<string, [number, number, number, number]>([
  // Footprint anchor, edge, roof, wall finish
  ['0168254', [-8707.77, 2, 37.22, 0xac8e59]],
  ['0173621', [-8710.13, 2, 37.26, 0xb69459]],
  ['0053303', [-8712.14, 0, 38.42, 0xdcd8cf]],
  ['0129351', [-8718.58, 3, 38.68, 0x879fab]],
])
const corner = '0015633'
export const taravalWestSite = (id: string) => id === corner || campus.has(id) || homes.has(id)

function school(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const spec = campus.get(lot.id)
  if (!spec || lot.p[0][0] !== spec[0] || lot.p.length !== (lot.id === '0129351' ? 6 : 4)) return
  const [, e, top, paint] = spec
  const w = new Wall(b, ...lot.p[e], ...lot.p[e + 1])
  shell(b, parts, lot.p, 34.13, top, paint)
  if (lot.id === '0053303') {
    w.ledge(0x974133, w.len / 2, top - 0.18, w.len + 0.42, 0.33, 0.47, 0.19)
    w.ledge(0xaa8a72, 2.29, top - 1.37, 0.92, 1.47, 0.34, 0.15)
  } else if (lot.id === '0129351') {
    w.ledge(ivory, w.len / 2, top - 0.09, w.len, 0.18, 0.23)
    if (near) for (const u of [2.27, 7.79, 10.18]) windowPane(w, u, top - 1.21, 1.22, 0.89, 1)
  } else if (near) {
    for (let u = 0.08; u < w.len; u += 0.18)
      w.ledge(0x927c52, u, top - 1.12, 0.032, 2.18, 0.05, 0.04)
  }

  // A single fence fronts all four structures. Terminate the collision
  // surface at the school gate, well before the first residential drive.
  if (lot.id === '0053303') {
    const line = new Wall(b, -8710.78, 4110.02, -8704.26, 4051.73)
    for (const [lo, hi] of [[0, 22.6], [22.6, 39.6], [39.6, 43.5], [43.5, line.len]]) {
      const f = panel(line, lo, hi, 0), x = f.len / 2
      const y = b.at(...point(f, x, 0))
      parts.push(volume(f, x, 0, f.len, 0.09, y - 0.32, y + 2.52))
      if (lo === 0) f.ledge(0x977d6b, x, y + 1.04, f.len, 2.16, 0.1)
      for (const h of [0.08, 2.43]) f.ledge(0x807e79, x, y + h, f.len, 0.057, 0.07)
      const n = Math.ceil(f.len / 3.6)
      for (let i = 0; i <= n; i++) f.ledge(0x797b78, f.len * i / n, y + 1.16, 0.087, 2.76, 0.1)
      if (near && lo > 0) for (const s of [-1, 1]) for (let i = -2.2; i < f.len; i += 0.31) {
        const at = (u: number) => f.pt(u, y + 1.24 + s * (u - i - 1.1), 0)
        b.rod(0x898882, at(Math.max(0, i)), at(Math.min(i + 2.2, f.len)), 0.012)
      }
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}

// The September 2024 corner view shows lower windows and doors under
// the fire escape where the September 2016 view still shows five garages.
function apartments(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  if (p.length !== 10 || p[0][0] !== -8718.91) return
  const w = new Wall(b, ...p[9], ...p[0]), side = new Wall(b, ...p[8], ...p[9])
  shell(b, parts, p, 29.87, 33.92, 0xbdb8ae)
  shell(b, parts, p, 33.92, 40.12, 0xedefee)
  for (const f of [w, side]) {
    f.ledge(ivory, f.len / 2, 40.11, f.len + 1.11, 0.21, 0.75, 0.33)
    if (!near) continue
    for (const y of [34.67, 37.71]) {
      for (const x of f === w ? [1.34, 7.61, 11.67, 14.56] : [2.41, 8.74, 14.68])
        windowPane(f, x, y, 1.97, 1.73, 2, 0, 0x444d52)
      if (f === w) windowPane(w, 4.61, y + 0.62, 1.08, 0.74, 1)
    }
  }
  if (near) {
    for (const x of [1.43, 11.08, 14.39]) windowPane(w, x, 31.97, 1.39, 1.45, 2, 0, iron)
    for (const x of [5.05, 9.35]) gate(w, x, 1.37, 0x504e4c, true)
    for (const x of [2.99, 7.85, 13.88]) windowPane(side, x, 32.17, 1.44, 0.9, 2)
    for (const y of [34.51, 37.53]) {
      w.ledge(0x939793, 7.88, y, 3.61, 0.14, 1.12, 0.58)
      railing(w, 7.88, y, 3.61, 1.13, ivory)
    }
    for (const v of [0.26, 1.02]) b.rod(ivory, w.pt(8.89, 34.51, v), w.pt(6.88, 37.53, v), 0.063)
    for (let i = 0; i < 15; i++) w.ledge(ivory, 8.89 - i * 0.134, 34.51 + i * 0.201, 0.19, 0.045, 0.79, 0.64)
  }
  lot.top = 40.12
  return recordProfile(lot, parts)
}

function upper(w: Wall, parts: Part[], id: string, h: House, near: boolean) {
  const { eave, peak, paint, trim, roof } = h
  const twin = id === '0047281', single = h.span < 3
  const front = panel(w, 0, w.len, 0.57), mid = w.len / 2
  if (!single) block(w, parts, mid, w.len, 0.57, 0.59, eave - 3.03, eave, paint)
  if (twin) {
    for (const u of [0.23, mid + 0.25])
      saddle(panel(front, u, u + 3.26, 0), parts, eave, peak, 3.64, 0x4a4950, paint, true)
  } else if (roof === 'hip' || roof === 'gable') {
    const tile = id === '0037755' || id === '0041961' ? 0x785a43 : 0x494849
    saddle(front, parts, eave, peak, roof === 'hip' ? 4.44 : 9.11, tile, paint, roof === 'hip')
  } else {
    block(w, parts, mid, w.len, 0.57, 1.06, eave, peak, paint)
    if (single) block(w, parts, mid - 0.29, 0.78, -0.16, 0.82, peak, peak + 1.16, paint)
  }
  if (!near) return
  const y = eave - 2.34
  if (single) {
    windowPane(w, 1.94, y, 2.21, 1.94, id === '0130894' ? 3 : 2)
    windowPane(w, 5.71, y, 1.71, 1.78, 2, 0.54)
    if (id === '0130894') for (let j = 0; j < 5; j++)
      w.ledge(0xb2a67c, 1.89, y - 0.46 + j * 0.64, 3.71, 0.016, 0.015, 0.016)
    w.ledge(paint, 1.83, eave, 3.82, 0.19, 0.48, 0.17)
  } else if (id === '0058157') {
    for (const [x, width] of [[2.23, 2.93], [4.71, 0.98], [6.59, 0.9]]) {
      windowPane(front, x, y, width, 1.92, width > 1 ? 3 : 1, 0, 0x524d49)
      front.ledge(trim!, x, eave + 0.68, width + 0.15, 0.71, 0.081, 0.04)
      front.ledge(ivory, x, eave + 0.68, width - 0.06, 0.49, 0.082, 0.09)
    }
    for (const x of [5.67, 7.29]) front.ledge(trim!, x, eave - 0.83, 0.27, 4.29, 0.14, 0.08)
  } else {
    const span = twin ? 1.91 : id === '0041961' ? 2.42 : 2.79
    for (const x of [mid / 2, mid * 1.5]) {
      windowPane(front, x, y, span, 1.96, 3)
      if (twin) {
        railing(front, x, y - 0.26, 2.74, 0.34)
        for (const s of [-1, 1]) front.ledge(ivory, x + s * 1.16, y + 0.91, 0.37, 1.98, 0.093, 0.081)
      }
      if (id === '0032418') {
        railing(front, x, y - 0.11, 2.77, 0.17, ivory)
        for (let j = 0; j < 6; j++) front.ledge(ivory, x, y + 0.18 + 0.29 * j, 2.77, 0.027, 0.041, 0.136)
      }
      if (['0041961', '0053212', '0047853', '0050687'].includes(id))
        front.ledge(ivory, x, y + 0.55, span, 0.067, 0.08, 0.078)
    }
    if (id === '0032418') {
      front.ledge(paint, mid, eave - 1.11, 0.72, 3.89, 0.25, 0.09)
      for (const u of [0.58, mid, w.len - 0.58])
        front.ledge(0x6b4432, u, eave - 0.04 + 1.15 * (1 - Math.abs(u - mid) / mid), 0.19, 0.24, 0.57, 0.16)
    }
    if (id === '0066699' || id === '0047853') {
      for (const x of [0.21, mid, w.len - 0.21]) front.ledge(0xa48a77, x, eave - 1.39, 0.51, 3.29, 0.17, 0.081)
    }
    if (id === '0041961') for (const x of [0.23, mid, w.len - 0.23])
      front.ledge(ivory, x, eave - 1.5, 0.16, 2.94, 0.13, 0.053)
    if (id === '0053212') for (const x of [0.58, 3.15, 4.47, 7.01])
      front.ledge(0x494948, x, y + 1.17, 0.43, 1.56, 0.074, 0.09)
  }
}

function lower(w: Wall, id: string, h: House) {
  const { garage: g, span, door, enamel, cut, reach, width = 1.38, recess = 0 } = h
  const y = w.b.at(...point(w, g, 0))
  const lit = !['0053212', '0050025', '0047853', '0050687', '0032418', '0127720'].includes(id)
  garage(w, g, y, span, enamel, lit)
  const back = panel(w, 0, w.len, -recess)
  gate(back, door, width, id === '0130894' ? 0xb7b3a9 : 0x262526, true)
  driveway(w, g, cut, reach, 0xb7aa9e, span + 0.27)
  driveway(back, door, door, reach + recess, id === '0047281' ? 0xa35948 : 0xb8ac9e, 1.26)
  if (id === '0037755' || id === '0066699' || id === '0058157') {
    const color = id === '0037755' ? 0x6b4735 : ivory
    for (let j = 0; j < 5; j++) w.ledge(color, g, y + j * 0.53, span, 0.074, 0.049, 0.11)
    for (let j = -2; j <= 2; j++) w.ledge(color, g + j * span / 4, y + 1.09, 0.069, 2.17, 0.049, 0.11)
  }
  if (id === '0053212' || id === '0050687')
    for (const s of [-1, 1])
      w.b.rod(0x364253, w.pt(g, y + 0.89, 0.12), w.pt(g + s * 2.04, y + 1.74, 0.12), 0.079)
  if (id === '0047853') for (const s of [-1, 1]) for (let j = 0; j < 6; j++)
    w.ledge(0x817566, g + s * 1.04, y + 0.52 + j * 0.25, 1.22, 0.045, 0.066, 0.11)
  if (id === '0032418') for (const x of [g - 1.01, g, g + 1.01])
    for (const v of [0.72, 1.44]) w.ledge(0x877a68, x, y + v, 0.13, 0.13, 0.054, 0.11)
  if (id === '0130894') {
    const base = w.b.at(...point(w, door, 0))
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++)
      w.ledge(ivory, door + s * 0.47, base + i * 0.39 + 0.13, 0.81, 0.041, 0.05, 0.19)
    return
  }
  const left = g - span / 2, right = g + span / 2, end = door - width / 2
  const brick = ['0047281', '0037755', '0041961', '0050025', '0047853', '0127720'].includes(id)
  const top = h.eave - 3.03
  for (const [a, b] of [[0, left], [right, end], [door + width / 2, w.len]])
    if (b > a) stone(w, a, b, y - 0.35, top, brick)
  if (id === '0127720' || id === '0047281') stone(w, 0, w.len, y + 2.41, top, true)
  if (['0127720', '0058157', '0032418', '0047853', '0037755'].includes(id)) {
    for (const x of [left / 2, (right + end) / 2]) {
      const floor = w.b.at(...point(w, x, 1.52))
      w.ledge(0x986b52, x, floor + 0.07, 0.78, 0.48, 1.65, 1.42)
      shrub(w, x, 1.41, id === '0032418' && x < 1 ? 2.26 : 0.89)
    }
  }
}

export function taravalWest(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, h = homes.get(id), parts: Part[] = []
  if (id === corner) return apartments(b, lot, parts, near)
  if (!h) return school(b, lot, parts, near)
  if (h.count !== p.length || h.anchor !== p[0][0]) return
  const { wall } = rowHouse(b, lot, parts, h)
  upper(wall, parts, id, h, near)
  if (id === '0130894') {
    const divider = new Wall(b, ...point(wall, 7.14, 0), ...point(wall, 7.14, 5.25))
    const y = b.at(...point(wall, 7.14, 2.58))
    parts.push(volume(divider, divider.len / 2, 0, divider.len, 0.1, y - 0.41, y + 0.99))
    if (near) railing(divider, divider.len / 2, y + 0.09, divider.len, 0, ivory)
  }
  if (id === '0127720') {
    for (const x of [0.51, 4.27]) {
      const y = b.at(...point(wall, x, 1.42))
      parts.push(volume(wall, x, 1.42, 0.78, 1.65, y - 0.35, y + 0.31))
    }
  }
  if (near) {
    lower(wall, id, h)
    if (id === '0047281') {
      const side = new Wall(b, ...p[1], ...p[2])
      side.ledge(0x80bda1, side.len / 2, 38.17, side.len, 6.62, 0.04, 0.026)
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
