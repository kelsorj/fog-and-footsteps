import { type Batch, type Building, Wall } from './geometry'
import { arch, garage, hip, iron, ivory, panel, point, railing, roundel, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import { block, gate, stoop } from './surveyDetails'
import { type Access } from './portalSteps'
import { driveway } from './forestView'
import { approach, saddle } from './escondido'
import { rowHouse, roomRoof, type Front } from './rowHouse'
import { recordProfile } from './surveyLevels'

// East side of 41st, downhill from Ulloa. Heights in the terrain datum.
type House = Front & {
  anchor: number
  count: number
  roof: 'gable' | 'hip' | 'flat' | 'slope'
  garage: number
  cut: number
  reach: number
  enamel: number
}

const homes = new Map<string, House>([
  ['0133190', { anchor: -8723.1, count: 8, edge: 6, outline: 'plain', project: 'left',
    paint: 0xd1d395, roof: 'slope', eave: 33.41, peak: 34.44, door: 2.0, garage: 5.93, cut: 4.67, reach: 7.51,
    enamel: 0xdad9d4, width: 1.64, recess: 0 }],
  ['0135556', { anchor: -8723.84, count: 8, edge: 6, outline: 'plain', project: 'right',
    paint: 0x889189, roof: 'gable', eave: 32.91, peak: 34.23, door: 5.77, garage: 1.95, cut: 1.42, reach: 7.59,
    enamel: 0x71837b, width: 1.74, recess: 0.95 }],
  ['0153798', { anchor: -8725.46, count: 4, edge: 2, outline: 'plain', project: 'left',
    paint: 0xdf9291, roof: 'gable', eave: 32.58, peak: 33.64, door: 1.86, garage: 5.59, cut: 5.2, reach: 7.66,
    enamel: 0xe6dedd, width: 1.86, recess: 0.83 }],
  ['0152214', { anchor: -8727.12, count: 4, edge: 2, outline: 'plain',
    paint: 0xaaab8e, roof: 'flat', eave: 31.78, peak: 32.24, door: 5.56, garage: 1.91, cut: 1.66, reach: 6.64,
    enamel: 0xbcb9a2, width: 1.6, recess: 0 }],
  ['0142490', { anchor: -8730.7, count: 8, edge: 6, outline: 'plain', project: 'left',
    paint: 0x898588, roof: 'hip', eave: 30.63, peak: 31.74, door: 2.02, garage: 5.89, cut: 5.24, reach: 4.67,
    enamel: 0x979390, width: 1.92, recess: 0 }],
  ['0152787', { anchor: -8731.37, count: 4, edge: 2, outline: 'plain', project: 'right',
    paint: 0xd7c9aa, roof: 'flat', eave: 29.83, peak: 30.33, door: 5.83, garage: 1.89, cut: 1.52, reach: 4.72,
    enamel: 0xdbcfb6, width: 2.01, recess: 0 }],
  ['0151744', { anchor: -8732.05, count: 4, edge: 2, outline: 'plain', project: 'left',
    paint: 0xdbd7bc, roof: 'slope', eave: 29.49, peak: 30.58, door: 1.89, garage: 5.62, cut: 5.24, reach: 4.72,
    enamel: 0xe3dcc2, width: 1.85, recess: 0 }],
  ['0152930', { anchor: -8741.62, count: 4, edge: 0, outline: 'plain',
    paint: 0xd7b56c, roof: 'flat', eave: 28.39, peak: 28.61, door: 5.72, garage: 1.87, cut: 1.53, reach: 5.17,
    enamel: 0xdec085, width: 1.69, recess: 0 }],
])

export function vicenteEastSite(id: string) {
  return homes.has(id) || id === '0003879' || id === '0002274' || id === '0082953'
}

const plaster = 0xddceb0, tile = 0x809895

export function panes(w: Wall, x: number, y: number, span: number, height: number, nx: number, ny: number, trim = ivory) {
  w.face('flat', 0x53616b, x - span / 2, y, span, height, 0.028)
  for (let i = 0; i <= nx; i++)
    w.ledge(trim, x + (i / nx - 0.5) * span, y + height / 2, 0.057, height + 0.045, 0.061, 0.07)
  for (let i = 0; i <= ny; i++) w.ledge(trim, x, y + i / ny * height, span, 0.052, 0.067, 0.07)
}

function hall(b: Batch, lot: Building, parts: Part[], near: boolean, access?: Access) {
  const { p } = lot
  const edge = (i: number) => new Wall(b, ...p[i], ...p[i + 1])
  shell(b, parts, p, lot.base - 1, 40.79, 0xcab896)
  const door = edge(10)
  stoop(door, 3.02, 1.93, 33.51, 0.92, near, access, 0xa73e32)
  block(door, parts, 3.02, 2.04, 0.76, 0.81, 35.91, 36.08, 0x8c9091)
  block(edge(9), parts, 0.31, 0.62, 0.31, 0.57, 32.82, 40.84, tile)
  for (const i of [7, 8]) {
    const w = edge(i)
    block(w, parts, w.len / 2, w.len, 0.74, 0.77, 36.49, 40.77, plaster)
    w.ledge(plaster, w.len / 2, 40.79, w.len + 0.41, 0.16, 1.68, 0.58)
    if (near) {
      panes(panel(w, 0, w.len, 0.74), w.len / 2, 36.94, w.len - 0.12, 3.39, 6, 3)
      windowPane(w, w.len / 2, 34.47, 0.67, 1.13, 2)
    }
  }
  if (!near) return
  for (const i of [0, 2]) {
    const court = edge(i)
    panes(court, court.len / 2, 38.11, court.len - 1.2, 1.96, i === 0 ? 14 : 8, 2)
  }
  door.ledge(ivory, 3.02, 34.73, 1.59, 2.45, 0.09, 0.046)
  door.ledge(iron, 3.02, 34.73, 0.028, 2.45, 0.03, 0.098)
  for (const d of [-1, 1]) door.ledge(iron, 3.02 + d * 0.064, 34.5, 0.04, 0.21, 0.05, 0.11)
  shrub(door, 0.24, 0.71, 0.72)
}

function classrooms(b: Batch, lot: Building, parts: Part[], near: boolean, access?: Access) {
  const { p } = lot
  const edge = (i: number) => new Wall(b, ...p[i], ...p[i + 1])
  shell(b, parts, p, lot.base - 1.1, 41.25, plaster)
  const w = edge(7)
  block(w, parts, 5.27, 10.59, 1.94, 1.99, 36.6, 36.95, 0xc7b391)
  stoop(w, 5.27, 5.3, 33.06, 3.6, near, access, 0xb1a69a)
  for (const u of [1.29, 9.25]) {
    block(w, parts, u, 2.64, 1.84, 1.89, 29.53, 33.06, plaster)
    if (near) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++)
      w.face('flat', 0x463b33, u - 0.11 + j * 0.28, 31.98 + k * 0.28, 0.22, 0.22, 1.86)
  }
  for (const u of [0.98, 3.86, 6.65, 9.53]) {
    block(w, parts, u, 0.57, 1.53, 0.59, 33.06, 36.61, tile)
    if (near) for (let j = 0; j < 5; j++) {
      const y = 33.42 + j * 0.707
      w.ledge(0x526f72, u, y, 0.5, 0.6, 0.043, 1.55)
      w.ledge(tile, u, y, 0.42, 0.51, 0.041, 1.59)
    }
  }
  if (!near) return
  for (const u of [1.97, 4.18, 6.39, 8.6]) panes(w, u, 37.45, 2.04, 2.89, 3, 3)
  panes(w, 5.27, 33.06, 2.63, 3.32, 4, 3, tile)
  for (const u of [4.69, 5.85]) w.ledge(iron, u, 34.07, 0.83, 0.09, 0.07, 0.14)
  for (const u of [2.68, 7.86]) {
    const foot = b.at(...point(w, u, 4.7))
    b.rod(iron, w.pt(u, 34, 1.1), w.pt(u, foot + 0.99, 4.7), 0.051)
    for (let i = 0; i <= 3; i++) b.post(iron, ...w.pt(u, 33.04 + (foot - 33.04) * i / 3, 1.1 + i * 1.2), 0.99, 0.046)
  }
  const end = edge(1)
  panes(end, 2.09, 32.95, 1.07, 2.24, 1, 2)
  panes(end, 2.09, 35.85, 0.84, 4.44, 4, 16)
  for (const i of [3, 11]) {
    const wall = edge(i), span = wall.len / 6
    for (let j = 0; j < 6; j++) {
      const x = span * (j + 0.5)
      panes(wall, x, 33.47, span - 0.32, 2.49, 3, 3)
      panes(wall, x, 37.15, span - 0.38, 2.69, 3, 3)
      if (j) wall.ledge(tile, j * span, 34.31, 0.33, 3.71, 0.19, 0.12)
      if (i === 11) for (const d of [-0.62, 0.62]) panes(wall, x + d, 31.44, 0.69, 0.84, 2, 2)
      for (const d of [-0.94, 0, 0.94]) shrub(wall, x + d, 1.19, 0.94 + 0.37 * Math.sin(x + d))
    }
    wall.ledge(plaster, wall.len / 2, 36.53, wall.len, 0.61, 0.57, 0.25)
  }
  for (const y of [33.47, 37.15]) panes(edge(14), 2.67, y, 2.62, 2.39, 3, 3)
}

function hipRoom(w: Wall, parts: Part[], y: number, height: number, tile: number) {
  hip(w, w.len, 3.86, y, height, tile)
  parts.push(volume(w, w.len / 2, -1.44, 1.17, 1.48, y, y + height))
}

function whiteHouse(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const { p } = lot, w = new Wall(b, ...p[4], ...p[5]), side = new Wall(b, ...p[2], ...p[3])
  shell(b, parts, p, lot.base - 0.93, 30.98, 0xe6dfcd)
  block(w, parts, w.len / 2, w.len, 0.43, 0.45, 28, 30.98, 0xe6dfcd)
  const bay = panel(w, 0, w.len, 0.43)
  hipRoom(bay, parts, 30.98, 1.72, 0x665f59)
  saddle(side, parts, 30.98, 31.72, 3.43, 0x716861, ivory, true)
  if (!near) return
  roundel(bay, 0.73, 30.16, 0.31, 8, 0.059)
  for (const dx of [-0.11, 0.11]) {
    bay.ledge(ivory, 0.73 + dx, 30.16, 0.04, 0.59, 0.05, 0.087)
    bay.ledge(ivory, 0.73, 30.16 + dx, 0.59, 0.04, 0.05, 0.087)
  }
  panes(bay, 3.25, 28.64, 1.53, 1.99, 2, 1, iron)
  bay.ledge(iron, 3.25, 28.95, 1.56, 0.057, 0.069, 0.07)
  panes(side, 1.33, 28.59, 1.92, 1.79, 3, 1, iron)
  const y = b.at(...point(w, 0.87, 0))
  w.ledge(ivory, 0.87, y + 1.12, 1.02, 2.33, 0.12, 0.055)
  w.ledge(iron, 1.26, y + 0.92, 0.059, 0.16, 0.11, 0.15)
  garage(w, 3.04, 25.1, 2.63, 0xdad5c8, false)
  for (const x of [2.01, 4.07]) w.face('flat', 0x46515c, x - 0.24, 26.86, 0.48, 0.42, 0.13)
  driveway(w, 3.04, 2.79, 5.41, 0xb7aa9d)
  driveway(w, 0.87, 0.87, 5.41, 0xafa597, 1.1)
  for (const u of [0.52, 1.77, 2.47]) shrub(side, u, 2.56, u === 2.47 ? 2.7 : 1.94)
  shrub(w, 4.67, 0.73, 1.77)
}

function house(b: Batch, lot: Building, parts: Part[], h: House, near: boolean) {
  const { id, p } = lot, { wall: w, left, right } = rowHouse(b, lot, parts, h)
  const { door, eave, peak, cut, reach, enamel, garage: g, width = 1.6, recess = 0 } = h
  const lemon = id === '0133190', rose = id === '0153798', olive = id === '0152214'
  const corner = id === '0152930', balcony = id === '0152787', green = id === '0151744'
  const slate = id === '0142490', trim = green ? 0x475754 : ivory
  for (const side of [left, right]) {
    const high = h.project ? (h.project === 'left') === (side === left) : side === right
    if (h.roof === 'gable' && high) {
      roomRoof(side, parts, rose ? h : { ...h, paint: ivory }, 'gable', rose ? 0x8d4e4b : 0x514a4c)
      if (rose) block(side, parts, side.len / 2, 0.97, 0.13, 0.34, eave, peak + 0.11, h.paint)
    } else if (h.roof === 'flat') roomRoof(side, parts, h, 'flat', undefined, high ? peak : peak - 0.17)
    else if (slate || rose) hipRoom(side, parts, eave, peak - eave - (high ? 0 : 0.3), rose ? 0x833b35 : 0x634947)
    else saddle(side, parts, eave, peak - (high ? 0 : 0.15), 2.94, lemon ? 0x717476 : 0x524748, h.paint, true)
  }
  if (!near) return
  const y = b.at(...point(w, door, -recess)), level = eave - 3.01
  const entry = panel(w, 0, w.len, -recess)
  if (slate || rose || green) arch(entry, door, y, width / 2, 2.11, 0.32, 0.05, rose ? h.paint : ivory, 0x211f23)
  gate(entry, door, width - 0.12, slate ? 0x782730 : rose ? 0x492321 : iron, true)
  driveway(w, door, door, reach, rose ? 0xcac1af : 0x968677, width)
  approach(w, g, cut, reach, enamel, 2.53)
  const base = b.at(...point(w, g, 0))
  if (olive || slate || green || corner || balcony || id === '0135556') {
    for (let j = 0; j <= 5; j++) w.ledge(trim, g, base + j * 0.45, 2.54, 0.091, 0.065, 0.14)
    w.ledge(trim, g, base + 1.12, 0.071, 2.23, 0.06, 0.14)
    for (const x of [g - 1.24, g + 1.24]) w.ledge(trim, x, base + 1.12, 0.11, 2.29, 0.06, 0.14)
    if (olive || id === '0135556') for (const s of [-1, 1])
      w.face('flat', 0x33383b, g - 0.55 + 0.62 * s, base + 1.39, 1.1, 0.36, 0.123)
    if (green) for (const s of [-1, 1]) for (let i = 0; i < 4; i++)
      b.triangle('flat', iron, w.pt(g + s * 0.13, base + 1.86, 0.14),
        w.pt(g + s * (0.23 + i * 0.26), base + 2.17 - i * 0.061, 0.14),
        w.pt(g + s * (0.44 + i * 0.26), base + 2.12 - i * 0.061, 0.14))
  }
  for (const side of [left, right]) {
    const a = side === left, big = h.project ? (h.project === 'left') === a : !a
    const x = side.len / 2, span = corner ? a ? 2.03 : 1.72 : big ? 2.59 : 1.91
    const sill = level + (big && !olive ? 0.46 : 0.81), height = big && !olive ? 2.13 : 1.64
    side.ledge(rose ? h.paint : ivory, x, eave, side.len + 0.06, 0.105, 0.16, 0.064)
    const u = corner && !a ? side.len - 1.09 : x
    panes(side, u, sill, span, height, slate && a ? 5 : 3, slate && a ? 5 : 1, olive ? iron : ivory)
    if (big && !olive) side.ledge(ivory, u, sill + 0.49, span, 0.067, 0.05, 0.082)
    if (lemon) {
      side.face('flat', 0xc7c9cd, u - span / 2, sill, span, height, 0.046)
      for (let i = 0; i < 11; i++) side.ledge(0xb8b8bc, u, sill + height * i / 11, span, 0.022, 0.024, 0.061)
    }
    if (!big && (corner || green || rose || lemon)) {
      side.ledge(trim, x, sill - 0.06, span + 0.18, 0.099, 0.37, 0.16)
      for (const dx of [-0.92, 0, 0.92]) side.ledge(green ? trim : h.paint, x + dx, sill - 0.23, 0.081, 0.32, 0.25, 0.11)
    }
    if (h.roof === 'gable' && big) {
      if (rose) panes(panel(side, 0, side.len, 0.14), x, eave + 0.24, 0.31, 0.55, 1, 4)
      else roundel(side, x, eave + 0.56, 0.19, 12, 0.164)
    }
    if (green && a) side.ledge(ivory, u, sill + 1.68, span, 0.061, 0.05, 0.082)
    if (green && a) for (const dx of [0.16, side.len - 0.16]) for (let i = 0; i < 6; i++)
      side.ledge(trim, dx, level + 0.26 + i * 0.49, 0.31, 0.46, 0.09, 0.06)
    if (balcony && a) {
      side.ledge(h.paint, x, level + 0.36, 2.91, 0.18, 0.72, 0.36)
      railing(side, x, level + 0.43, 2.84, 0.71, ivory)
    }
  }
  if (corner) {
    const turn = new Wall(b, ...p[1], ...p[2])
    panes(turn, 1.11, level + 0.46, 1.89, 2.13, 3, 1)
    turn.ledge(ivory, 1.11, level + 0.95, 1.89, 0.064, 0.05, 0.082)
    panes(turn, 1.63, 23, 1.67, 1.71, 6, 6, iron)
    panes(turn, 7.41, 23.76, 0.89, 1.27, 2, 2)
  }
  if (olive || lemon || rose || id === '0135556') {
    for (const s of [-1, 1]) shrub(w, door + 1.41 * s, 0.96, rose ? 1.72 : lemon && s > 0 ? 0.76 : 1.97)
  }
  if (green) shrub(w, 3.51, 0.88, 1.87)
}

export function vicenteEast(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot, parts: Part[] = []
  if (id === '0003879' && p.length === 17 && p[0][0] === -8698.1) hall(b, lot, parts, near, access)
  else if (id === '0002274' && p.length === 20 && p[0][0] === -8706.79) classrooms(b, lot, parts, near, access)
  else if (id === '0082953' && p.length === 6 && p[0][0] === -8721.63) whiteHouse(b, lot, parts, near)
  else {
    const h = homes.get(id)
    if (!h || p.length !== h.count || h.anchor !== p[0][0]) return
    house(b, lot, parts, h, near)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
