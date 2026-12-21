import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, railing, shrub, windowPane, type Part } from './houseDetails'
import { approach } from './escondido'
import { driveway } from './forestView'
import { block, gate } from './surveyDetails'
import { recordProfile } from './surveyLevels'
import { rowHouse, roomRoof, type Front } from './rowHouse'
import { shutters } from './yorbaRow'

type Home = Front & {
  anchor: number
  count: number
  garage: number
  cut: number
  depth: number
  enamel: number
  shutter?: number
}

// 39th to 40th. Distances use the survey edge, including negative
// garage coordinates where the edge starts halfway along a frontage.
const sites = new Map<string, Home>([
  ['0104924', { anchor: -8663.27, count: 8, edge: 5, outline: 'plain', project: 'right', paint: 0xc76d59, eave: 29.39, peak: 30.31,
    door: 5.71, garage: 2.16, cut: 2.33, depth: 7.22, enamel: ivory, shutter: 0x893c36 }],
  ['0104160', { anchor: -8655.39, count: 8, edge: 5, outline: 'plain', project: 'left', paint: 0xe4e1cc, eave: 29.74, peak: 30.43,
    door: 1.75, garage: 5.76, cut: 4.53, depth: 6.85, enamel: 0xe0daca }],
  ['0104946', { anchor: -8647.82, count: 8, edge: 5, outline: 'plain', project: 'left', paint: 0x9aaec3, eave: 30.12, peak: 30.78,
    door: 1.83, recess: 1.04, garage: 5.91, cut: 5.55, depth: 6.73, enamel: ivory }],
  ['0073595', { anchor: -8639.6, count: 10, edge: 4, outline: 'left', paint: 0xc4c19a, eave: 30.69, peak: 31.97,
    door: 1.94, garage: 5.68, cut: 4.88, depth: 6.66, enamel: ivory }],
  ['0135328', { anchor: -8647.54, count: 6, edge: 1, outline: 'right', paint: 0xc8c1b4, eave: 30.15, peak: 30.85,
    door: 1.88, garage: -1.83, cut: -1.42, depth: 5.71, enamel: ivory, shutter: 0xbfb9aa }],
  ['0138409', { anchor: -8655.13, count: 6, edge: 1, outline: 'right', paint: 0xcbba94, eave: 29.91, peak: 30.57,
    door: 1.92, garage: -1.78, cut: -1.02, depth: 5.65, enamel: 0xb6a985, shutter: ivory }],
  ['0108998', { anchor: -8662.75, count: 8, edge: 1, outline: 'right', paint: 0x949aaa, eave: 29.65, peak: 30.47,
    door: 1.88, garage: -1.69, cut: -2.19, depth: 5.67, enamel: ivory }],
  ['0084199', { anchor: -8670.25, count: 10, edge: 1, outline: 'right', paint: 0xe0c6b0, eave: 29.36, peak: 30.06,
    door: 1.96, recess: 0.91, garage: -1.71, cut: -1.7, depth: 5.73, enamel: ivory, shutter: ivory }],
  ['0103639', { anchor: -8677.72, count: 8, edge: 1, outline: 'right', paint: 0xdce2d6, eave: 29.12, peak: 30.47,
    door: 1.94, recess: 0.87, garage: -1.88, cut: -1.75, depth: 5.63, enamel: 0xc2c7b6, shutter: ivory }],
  ['0129783', { anchor: -8682.87, count: 4, edge: 1, outline: 'plain', project: 'right', paint: 0x91a5b8, eave: 29.07, peak: 30.32,
    door: 5.74, recess: 0.98, garage: 1.91, cut: 1.77, depth: 5.76, enamel: 0x788ca0, shutter: ivory }],
  ['0130553', { anchor: -8693.04, count: 6, edge: 1, outline: 'right', paint: 0xd2b695, eave: 28.76, peak: 29.42,
    door: 1.89, garage: -1.82, cut: -1.09, depth: 5.71, enamel: ivory }],
  ['0131053', { anchor: -8622.17, count: 6, edge: 4, outline: 'left', paint: 0x918e78, eave: 31.16, peak: 31.87,
    door: 1.93, recess: 0.91, garage: 5.75, cut: 5.43, depth: 8.17, enamel: 0x9d9783, shutter: ivory }],
  ['0136964', { anchor: -8623.11, count: 6, edge: 4, outline: 'left', paint: 0xd0c4a8, eave: 31.17, peak: 31.98,
    door: 1.73, recess: 1.34, width: 1.78, garage: 5.54, cut: 6.59, depth: 8.04, enamel: ivory, shutter: ivory }],
  ['0136011', { anchor: -8618.74, count: 6, edge: 0, outline: 'right', paint: 0xc6cfe5, eave: 31.29, peak: 31.71,
    door: 1.78, garage: -1.86, cut: -1.65, depth: 8.18, enamel: ivory }],
  ['0135852', { anchor: -8618.56, count: 6, edge: 4, outline: 'left', paint: 0xaabbd3, eave: 31.64, peak: 32.72,
    door: 1.71, recess: 1.19, garage: 5.78, cut: 6.37, depth: 8, enamel: 0x626388, shutter: 0x82224b }],
  ['0132933', { anchor: -8677.67, count: 4, edge: 1, outline: 'plain', project: 'left', paint: 0xbcbabe, eave: 28.44, peak: 28.94,
    door: 1.97, recess: 1.15, garage: 5.87, cut: 4.39, depth: 5.21, enamel: ivory }],
])

export function yorbaGablesSite(id: string) {
  return sites.has(id)
}

// Yard walls run across the space between the rows, not across the
// entrances on 39th. The low outbuilding behind the boards is unseen.
function yard(w: Wall, parts: Part[], near: boolean, wood: number, height: number) {
  const y = w.b.at(...point(w, w.len / 2, 0))
  block(w, parts, w.len / 2, w.len, 0, 0.14, y - 0.41, y + height, wood)
  if (!near) return
  for (let x = 0; x <= w.len; x += 0.23) w.ledge(wood, x, y + height / 2, 0.21, height, 0.049, 0.016)
  w.ledge(wood, w.len / 2, y + height, w.len, 0.069, 0.2, 0)
}

function corners(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const { id, p } = lot
  if (id === '0136011') {
    const side = new Wall(b, ...p[3], ...p[4])
    const fence = new Wall(b, -8639.92, 5059.44, ...p[3])
    yard(fence, parts, near, 0xb99264, 2.16)
    if (!near) return
    for (const u of [4.95, 10.79]) windowPane(side, u, 28.86, 1.22, 1.72, 1)
    windowPane(side, 4.95, 26.14, 1.11, 1.49, 1)
    side.ledge(0xaaafbb, 3.62, 28.43, 0.065, 5.92, 0.1, 0.078)
    side.ledge(0xd5dbea, side.len / 2, 28.28, side.len, 0.052, 0.104, 0.04)
    for (let i = 0; i < 6; i++) side.ledge(iron, 4.51 + i * 0.17, 26.89, 0.027, 1.57, 0.06, 0.11)
    for (let i = 0; i < 9; i++) shrub(side, 0.59 + i * 1.32, 0.74, 0.45 + (i % 3) * 0.16)
    for (let i = 0; i < 6; i++) shrub(fence, 0.62 + 1.27 * i, 0.71, 0.68)
  }
  if (id === '0131053') {
    const side = new Wall(b, ...p[1], ...p[2])
    const fence = new Wall(b, ...p[2], -8643.75, 5079.41)
    yard(fence, parts, near, 0x746150, 2.08)
    if (!near) return
    shutters(side, 1.28, 28.74, 1.41, ivory)
    shrub(side, 7.34, 0.92, 1.32)
    shrub(side, 6.62, 1.38, 1.14)
    for (const y of [26.04, 28.74]) shutters(side, 8.13, y, 1.02, ivory)
    for (let i = 0; i < 5; i++) shrub(fence, 2.2 + i, 0.89, 0.87)
  }
  if (id === '0132933') {
    const side = new Wall(b, ...p[2], ...p[3])
    const garden = panel(side, side.len, side.len + 2.44, 0)
    block(garden, parts, 1.22, 2.44, 0, 0.17, 22.38, 26.31, 0xbcbabe)
    const boards = new Wall(b, ...point(garden, garden.len, 0), -8670.29, 5054.37)
    yard(boards, parts, near, 0xd9d8cd, 2.53)
    if (!near) return
    side.ledge(0x696a6c, 8.59, 28.83, 0.18, 1.07, 0.18, -0.73)
    side.ledge(iron, 8.59, 29.41, 0.37, 0.12, 0.32, -0.73)
    garden.ledge(ivory, 1.13, 23.99, 1.01, 2.39, 0.13, 0.047)
    side.ledge(ivory, 6.17, 25.51, side.len, 0.1, 0.13, 0.04)
    for (const u of [1.32, 8.79]) windowPane(side, u, 26.01, 1.38, 1.66, 2)
    windowPane(side, 8.79, 23.48, 1.23, 1.48, 2)
    for (let u = 1.81; u < 12; u += 2.11) shrub(side, u, 0.66, 0.57)
  }
}

function entrance(w: Wall, h: Home, id: string) {
  const { door, depth, recess = 0 } = h
  const floor = w.b.at(...point(w, door, -recess))
  const back = panel(w, 0, w.len, -recess)
  driveway(back, door, door, depth + recess - 0.78, 0xb5ac9c, id === '0135328' ? 3.26 : 1.37)
  if (recess) {
    back.ledge(iron, door, floor + 1.06, 1.12, 2.36, 0.089, 0.052)
    back.ledge(id === '0084199' ? 0x7f6053 : 0x413933, door, floor + 1.01, 0.96, 2.21, 0.058, 0.105)
    if (id === '0131053') w.ledge(iron, 0.47, floor + 1.27, 0.47, 1.83, 0.09, 0.037)
    if (id === '0104946' || id === '0132933' || id === '0103639' || id === '0129783' || id === '0135852') {
      for (let i = 0; i < 4; i++) for (const s of [-1, 1])
        w.ledge(h.paint, door + s * (0.66 - 0.044 * i), floor + 2.08 + i * 0.098, 0.11 + 0.077 * i, 0.139, 0.18, -0.06)
    }
  } else {
    const wide = ['0104160', '0104924', '0130553', '0073595'].includes(id)
    gate(w, door, wide ? 2.32 : 1.24, iron, true)
    if (wide) for (const s of [-1, 1]) w.ledge(ivory, door + s * 0.58, floor + 1.14, 0.044, 2.31, 0.041, 0.17)
    if (id === '0073595') for (const s of [-1, 1])
      w.ledge(h.paint, door + s * 0.94, floor + 0.31, 0.66, 0.94, 0.29, 0.12)
  }
}

function topiary(w: Wall, u: number, v: number, height: number) {
  const floor = w.b.at(...point(w, u, v))
  w.b.post(0x664d3e, ...w.pt(u, floor, v), height, 0.082)
  for (let i = 0; i < 4; i++)
    w.b.solid('crown', 0x384c2d, ...w.pt(u + (i % 2 ? -0.18 : 0.15), floor + height * (1 - i * 0.23), v),
      0.97, 0.58, 0.86)
}

function details(w: Wall, left: Wall, right: Wall, h: Home, id: string) {
  const { door, garage, eave, cut, depth, enamel, paint, shutter } = h
  const g = garage < door ? left : right, upper = garage < door ? right : left
  const u = upper.len / 2, sill = eave - 2.44
  if (id === '0104924') {
    // In the September frame the door is up. A dark opening replaces
    // the panel face, with a stop at the edge of the interior.
    const y = w.b.at(...point(w, garage, 0))
    w.face('flat', ivory, garage - 1.41, y - 0.17, 2.82, 2.57, 0.033)
    w.face('flat', 0x221e21, garage - 1.29, y - 0.22, 2.58, 2.53, 0.057)
    driveway(w, garage, cut, depth, 0xbdb4a9)
    shutters(g, g.len / 2, sill, 2.07, 0x893c36, true)
  } else {
    approach(w, garage, cut, depth, enamel, 2.57, ['0104946', '0136964', '0084199', '0108998', '0130553', '0104160'].includes(id))
    if (id === '0131053') shutters(g, 2.58, sill, 1.31, ivory)
    else if (id === '0132933' || id === '0136011') windowPane(g, g.len * (id === '0132933' ? 0.72 : 0.27), sill, 1.22, 1.63, id === '0132933' ? 2 : 1)
    else windowPane(g, g.len / 2, sill - 0.12, id === '0129783' ? 1.66 : 2.16, id === '0129783' ? 2.41 : 1.89, 3)
  }
  const floor = w.b.at(...point(w, garage, 0))
  if (id === '0104946' || id === '0084199' || id === '0130553' || id === '0136964') {
    const rows = id === '0104946' ? 4 : id === '0136964' ? 1 : 2
    for (let j = 0; j < rows; j++) for (let k = -1; k <= 1; k++)
      w.ledge(id === '0136964' ? 0x918774 : 0x394654, garage + k * 0.858,
        floor + 1.93 - j * 0.55, 0.76, 0.41, 0.03, 0.061)
  }
  if (id === '0135852') for (let j = 0; j < 5; j++) for (let k = -1; k <= 1; k++)
    w.ledge(0xc5c4d7, garage + k * 0.858, floor + 0.26 + j * 0.438, 0.744, 0.31, 0.03, 0.061)
  if (id === '0132933') for (let k = -1; k <= 1; k += 2)
    w.ledge(iron, garage + k * 0.61, floor + 1.96, 0.96, 0.134, 0.038, 0.068)
  if (id === '0136964' || id === '0084199' || id === '0104924') {
    const base = w.b.at(...point(w, door, 0))
    for (const x of [door - 1.56, door + 1.56])
      for (let j = 0; j < 7; j++)
        w.ledge(id === '0136964' ? 0xb08765 : 0x963d33, x, base + j * 0.13, 0.75, 0.119, 0.13, 0.05)
  }
  if (id === '0135328') {
    for (const x of [0.11, 3.59]) driveway(w, x, x, depth - 1.11, 0x995d43, 0.15)
    topiary(w, 0.58, 0.71, 1.21)
  }
  entrance(w, h, id)
  if (shutter) shutters(upper, u, sill, id === '0104924' ? 1.96 : 1.51, shutter, id === '0104924')
  else windowPane(upper, u, sill, id === '0104160' ? 2.21 : 1.49, 1.64, id === '0136011' ? 1 : 2)
  if (id === '0129783') {
    railing(g, 1.96, eave - 2.79, 3.63, 0.52, ivory)
    g.ledge(paint, 1.96, eave - 2.87, 3.72, 0.14, 0.71, 0.28)
    g.ledge(ivory, 1.94, eave - 1.49, 0.083, 2.89, 0.087, 0.49)
  }
  if (id === '0108998') {
    for (let j = -4; j <= 4; j++) {
      const top = h.peak + 0.22 - Math.abs(j) * 0.069
      upper.ledge(j % 2 ? 0x858c9f : paint, u + 0.29 * j, (top + eave - 2.99) / 2, 0.28, top - eave + 2.99, 0.064, 0.012)
    }
    windowPane(upper, u, sill, 1.35, 1.67, 2, 0.064, iron)
  }
  if (id === '0104946') {
    for (let j = 0; j < 22; j++) upper.ledge(0x718ba6, 0.09 + j * upper.len / 22, eave - 1.5, upper.len / 22 - 0.008, 2.99, 0.039, 0)
    topiary(w, 0.48, 1.48, 2.17)
    topiary(w, 3.15, 1.66, 2.21)
  }
  if (id === '0104160') for (const x of [0.28, 3.24]) for (const v of [1.32, 3.56]) topiary(w, x, v, 2.43)
  if (id === '0131053') {
    topiary(w, 0.14, 1.92, 2.04)
    for (const x of [0.83, 3.12]) {
      driveway(w, x, x, depth - 1.56, 0x93785c, 0.86)
      for (let j = 0; j < 8; j++) {
        const u = x + 0.17 * Math.sin(j * 2), v = 0.84 + 0.73 * j
        w.b.solid('crown', j % 2 ? 0x836750 : 0xada08a, ...w.pt(u, w.b.at(...point(w, u, v)) + 0.13, v),
          0.49, 0.34, 0.39)
      }
    }
    for (const dx of [-1, 0, 1]) g.ledge(iron, 0.89 + dx * 0.14, sill + 0.97, 0.037, 0.91, 0.061, 0.044)
    for (const dy of [-1, 0, 1]) g.ledge(iron, 0.89, sill + 0.97 + dy * 0.14, 1, 0.038, 0.061, 0.044)
  }
  if (id === '0103639' || id === '0129783' || id === '0108998' || id === '0084199')
    for (const sign of [-1, 1]) for (const v of [1.26, 2.28]) shrub(w, door + 1.22 * sign, v, id === '0103639' ? 1.36 : 0.87)
  if (id === '0135328' || id === '0138409') {
    shrub(w, 3.51, 1.26, 1.21)
    shrub(w, 0.46, 0.93, 0.74)
  }
}

export function yorbaGables(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, h = sites.get(id)
  if (!h || p[0][0] !== h.anchor || p.length !== h.count) return
  const parts: Part[] = []
  const { wall, left, right, setback, split } = rowHouse(b, lot, parts, h)
  const { eave, peak, paint } = h
  const garage = h.garage < h.door ? left : right, upper = garage === left ? right : left
  const flat = ['0132933', '0108998', '0136011', '0104160'].includes(id)
  const gable = ['0103639', '0129783', '0073595', '0135852'].includes(id)
  const tile = id === '0104924' || id === '0073595' ? 0x844837 : 0x575353
  roomRoof(upper, parts, h, flat || id === '0084199' ? 'flat' : gable ? 'gable' : 'hip', tile)
  roomRoof(garage, parts, h, flat ? 'flat' : id === '0104946' || id === '0129783' ? 'slope' : 'hip',
    tile, eave + Math.min(peak - eave, flat ? 0.24 : 0.63))
  if (!flat) {
    const x = id === '0073595' ? 7.51 : id === '0131053' ? 0.13 : split - 0.17
    const foot = id === '0073595' || id === '0131053' ? eave - 3.01 : eave - 0.11
    const cap = eave + (id === '0073595' ? 1.72 : 1.36)
    if (id === '0073595') {
      wall.ledge(paint, x, (foot + cap) / 2, 0.78, cap - foot, 1.05, 0.14)
      for (const y of [foot, cap]) wall.ledge(tile, x, y, 0.83, 0.14, 1.14, 0.15)
    } else {
      wall.ledge(paint, x, (foot + cap) / 2, 0.69, cap - foot, 0.81, foot < eave - 1 ? -0.2 : -1.34)
      wall.ledge(tile, x, cap + 0.08, 0.75, 0.17, 0.92, foot < eave - 1 ? -0.2 : -1.34)
    }
  }
  corners(b, lot, parts, near)
  if (near) details(wall, left, right, { ...h, depth: h.depth + setback }, id)
  lot.top = peak
  return recordProfile(lot, parts)
}
