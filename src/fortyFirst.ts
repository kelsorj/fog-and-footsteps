import { type Batch, type Building, Wall } from './geometry'
import { hip, iron, ivory, panel, point, railing, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import { block, gate } from './surveyDetails'
import { approach } from './escondido'
import { driveway } from './forestView'
import { rowHouse, roomRoof, type Front } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { shutters } from './yorbaRow'

type House = Front & {
  anchor: number
  count: number
  garage: number
  cut: number
  reach: number
  enamel: number
  roof: 'hip' | 'flat' | 'gable'
  shutter?: number
  balcony?: number
}

// Three homes assigned to the Yorba path have their doors on Sloat.
// On 41st the driveway openings stagger with the curve of the road.
const homes = new Map<string, House>([
  ['0082290', { anchor: -8786.02, count: 4, edge: 2, outline: 'plain', project: 'left',
    paint: 0xd1b99a, eave: 26.25, peak: 27.04, roof: 'hip', door: 2.02, garage: 5.71, cut: 4.49, reach: 10.13, enamel: 0xe8d3b7 }],
  ['0088133', { anchor: -8781.67, count: 4, edge: 3, outline: 'plain', project: 'left',
    paint: 0x72695e, eave: 26.33, peak: 27.24, roof: 'hip', door: 1.95, garage: 5.7, cut: 5.27, reach: 9.87, enamel: 0x957e65, balcony: ivory }],
  ['0052368', { anchor: -8771.66, count: 4, edge: 2, outline: 'plain', project: 'left',
    paint: 0xeddcc3, eave: 26.52, peak: 27.49, roof: 'hip', door: 1.98, recess: 0.85, garage: 5.6, cut: 4.04, reach: 9.87, enamel: 0x512924, balcony: ivory }],
  ['0082841', { anchor: -8783.56, count: 4, edge: 1, outline: 'plain', project: 'right',
    paint: 0xc39e79, eave: 26.76, peak: 28.38, roof: 'hip', door: 5.81, recess: 0.82, garage: 1.98, cut: 1.32, reach: 10.41, enamel: 0x5b392a }],
  ['0113128', { anchor: -8783.27, count: 8, edge: 2, outline: 'plain', project: 'right',
    paint: 0x8bbbd6, eave: 27.05, peak: 27.63, roof: 'flat', door: 5.61, garage: 1.95, cut: 1.99, reach: 10.28, enamel: 0x98c1d6, shutter: 0x5a7e98 }],
  ['0053965', { anchor: -8791.21, count: 6, edge: 0, outline: 'plain', project: 'right',
    paint: 0xb8a7cc, eave: 27.03, peak: 27.99, roof: 'gable', door: 5.68, garage: 1.91, cut: 2.34, reach: 9.35, enamel: 0xb8a7cc, shutter: 0xc9bcdb }],
  ['0107190', { anchor: -8775.67, count: 8, edge: 2, outline: 'plain', project: 'right',
    paint: 0xe8e2d6, eave: 27.35, peak: 27.71, roof: 'flat', door: 5.8, recess: 1.04, garage: 2.01, cut: 3.17, reach: 8.78, enamel: 0xeae3d8, shutter: 0xd5c9ac }],
  ['0100655', { anchor: -8770.48, count: 8, edge: 2, outline: 'plain', project: 'right',
    paint: 0x886b57, eave: 27.44, peak: 28.45, roof: 'hip', door: 5.79, garage: 1.99, cut: 3.26, reach: 8.91, enamel: 0x5e3e31, shutter: 0x583e32 }],
  ['0112794', { anchor: -8769.96, count: 8, edge: 2, outline: 'plain', project: 'right',
    paint: 0xa7b7d9, eave: 27.59, peak: 28.05, roof: 'flat', door: 5.66, garage: 2.13, cut: 2.86, reach: 8.27, enamel: 0xa0aed0 }],
  ['0102001', { anchor: -8767.66, count: 8, edge: 2, outline: 'plain', project: 'right',
    paint: 0xe9e1cb, eave: 27.87, peak: 29.09, roof: 'gable', door: 5.86, recess: 0.75, garage: 2.16, cut: 1.87, reach: 7.34, enamel: 0xebdfc7, shutter: ivory }],
  ['0111011', { anchor: -8765.93, count: 8, edge: 2, outline: 'plain', project: 'right',
    paint: 0x6a706d, eave: 28.04, peak: 28.46, roof: 'flat', door: 5.91, garage: 2.09, cut: 2.34, reach: 7.92, enamel: 0xd8ded6, balcony: iron }],
  ['0108311', { anchor: -8764.39, count: 8, edge: 2, outline: 'plain', project: 'right',
    paint: 0xccc2b6, eave: 28.09, peak: 28.59, roof: 'flat', door: 5.41, garage: 1.83, cut: 1.88, reach: 8.03, enamel: 0xc6b5a3, shutter: 0xbdb4aa }],
  ['0101344', { anchor: -8760.77, count: 8, edge: 2, outline: 'plain', project: 'right',
    paint: 0xc6b894, eave: 28.21, peak: 28.69, roof: 'flat', door: 5.86, garage: 2.01, cut: 2.71, reach: 7.83, enamel: 0xe2d8ba }],
])

export function fortyFirstSite(id: string) {
  return homes.has(id) || id === '0027412'
}

function bungalow(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const { p } = lot, blue = 0x78a6bb, tile = 0x955f45
  // The front faces 41st. The long side window and the entrance
  // around the corner face the boulevard, beyond the screened porch.
  const drive = new Wall(b, ...p[1], ...p[2]), room = new Wall(b, ...p[3], ...p[4])
  const side = new Wall(b, ...p[4], ...p[5]), rear = new Wall(b, ...p[5], ...p[6])
  const deck = 23.65
  shell(b, parts, p, lot.base - 0.92, deck, blue)
  for (const w of [drive, room]) {
    hip(w, w.len, 10.28, deck, 1.29, tile)
    parts.push(volume(w, w.len / 2, -5.14, w.len * 0.49, 3.8, deck, 24.94))
  }
  block(room, parts, 1.73, 0.73, -4.93, 0.84, deck, 25.67, blue)
  room.ledge(0x5e5550, 1.73, 25.68, 0.85, 0.16, 0.93, -5.37)
  if (!near) return
  // Two rows on the west-facing hip, inside its diagonal boundaries.
  for (let i = 0; i < 2; i++) {
    const corner = (x: number, v: number) => room.pt(x, deck + 0.048 + (v + 0.22) * 1.29 / (10.28 * 0.36 + 0.22), -v)
    const x = 2.12 + i * 2.08
    b.quad('flat', 0x363c48, corner(x, 0.44), corner(x + 2, 0.44), corner(x + 2, 1.76), corner(x, 1.76))
  }
  const y = b.at(...p[4])
  approach(drive, 2.51, 2.1, 7.44, 0x88abbd, 4.17)
  windowPane(room, 1.98, y + 0.86, 3.11, 1.68, 3, 0, 0x688b9b)
  windowPane(room, 6.12, y + 0.55, 4.04, 2.11, 5, 0, iron)
  windowPane(side, 1.22, y + 0.55, 2.26, 2.11, 3, 0, iron)
  gate(side, 2.96, 1.04, 0x6e503d, true)
  driveway(side, 2.96, 2.96, 6.62, 0xb4aa93, 1.12)
  windowPane(side, 4.66, y + 0.99, 1.72, 1.38, 2, 0, 0x688b9b)
  for (const x of [0.45, 1.32, 2.21, 3.14]) shrub(room, x, 0.85, 1.28)
  for (let j = 0; j < 6; j++) shrub(rear, 2.09, 1.16 + j * 1.24, j === 1 ? 2.46 : 1.83)
  const yard = new Wall(b, ...p[6], ...p[7])
  for (const x of [0.51, 1.87, 3.14]) shrub(yard, x, 1.03, 2.42)
  windowPane(yard, 1.83, y + 0.88, 1.08, 1.46, 2)
  const annex = new Wall(b, ...p[8], ...p[9])
  windowPane(annex, 1.74, y + 0.95, 1.39, 1.51, 2)
  gate(annex, 3.26, 1.01, 0x6d4435, true)
}

// Fence follows the bend from the garage to Sloat. Leave the walk
// opposite the side door clear, including at the lower detail level.
function garden(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const front = new Wall(b, ...p[3], ...p[4]), side = new Wall(b, ...p[4], ...p[5])
  const a = point(front, 0.2, 0), corner = point(front, 0.2, 4.28)
  const bend = point(front, 7.94, 4.28), end = point(side, -1.7, 2.96)
  const gate = point(side, 2.24, 3.25)
  const chain = [a, corner, bend, end, gate, point(side, 3.72, 3.38), point(side, 13.73, 4.14)]
  for (let i = 1; i < chain.length; i++) {
    if (i === 5) continue
    const w = new Wall(b, ...chain[i - 1], ...chain[i]), floor = b.at(...point(w, w.len / 2, 0))
    parts.push(volume(w, w.len / 2, 0, w.len, 0.09, floor - 0.46, floor + 1.09))
    for (const h of [0.14, 1.01]) w.ledge(0xb0a48d, w.len / 2, floor + h, w.len, 0.051, 0.069)
    const count = Math.ceil(w.len / (near ? 0.15 : 1.26))
    for (let j = 0; j <= count; j++) {
      const u = w.len * j / count
      w.ledge(0x9c9683, u, floor + 0.47, 0.033, 1.26, 0.041)
    }
  }
  if (near) driveway(front, 4.11, 4.11, 4.27, 0x82804f, 7.65)
}

function planting(w: Wall, id: string, x: number, reach: number) {
  if (id === '0053965' || id === '0113128') {
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
      const u = x + s * 1.34, v = 0.66 + i * 0.94
      shrub(w, u, v, 0.69)
      const floor = w.b.at(...point(w, u, v))
      for (let j = 0; j < 4; j++) w.b.solid('crown', j % 2 ? 0xb74958 : 0x8d223d,
        ...w.pt(u + 0.28 * Math.sin(j + i), floor + 0.52 + j * 0.05, v + 0.21 * Math.cos(j)), 0.18, 0.17, 0.15)
    }
  } else if (id === '0102001') {
    for (const u of [3.06, 4.21]) for (let j = 0; j < 8; j++) shrub(w, u, 0.56 + j * 0.76, 0.54)
  } else if (id === '0082290' || id === '0088133' || id === '0112794' || id === '0052368') {
    for (const s of [-1, 1]) shrub(w, x + s * 1.33, reach * 0.18, id === '0082290' ? 0.61 : 1.19)
  }
}

function frontage(w: Wall, left: Wall, right: Wall, id: string, h: House) {
  const { garage, door, cut, reach, enamel, eave, paint, shutter, balcony, recess = 0 } = h
  const sloat = h.project === 'left', g = sloat ? right : left, a = sloat ? left : right
  const mid = a.len / 2, gx = g.len / 2
  const y = w.b.at(...point(w, door, -recess)), back = panel(w, 0, w.len, -recess)
  const corner = id === '0082841', porch = id === '0053965'
  approach(w, garage, cut, reach, enamel, 2.59, !['0100655', '0052368', '0082841'].includes(id))
  driveway(back, door, door, reach + recess - 0.47, corner || id === '0082290' ? 0xa44e3e : 0xb8ad98, 1.25)
  if (recess) {
    back.ledge(0x403630, door, y + 1.04, 1.27, 2.35, 0.105, 0.046)
    back.ledge(id === '0102001' ? 0x876954 : 0x554336, door, y + 1.03, 1, 2.21, 0.071, 0.1)
    back.ledge(0xc1a662, door + 0.39, y + 0.96, 0.074, 0.12, 0.11, 0.16)
  } else gate(w, door, id === '0082290' ? 1.63 : 1.24, iron, true)
  if (porch || id === '0102001' || id === '0113128') {
    for (let i = 0; i < 4; i++) for (const s of [-1, 1])
      w.ledge(paint, door + s * (0.63 - 0.051 * i), y + 2.03 + 0.094 * i, 0.13 + 0.11 * i, 0.13, 0.16, 0.143)
  }
  const dark = id === '0101344' || id === '0107190' || sloat
  if (shutter) shutters(a, mid, eave - 2.4, 1.41, shutter, id === '0113128')
  else windowPane(a, mid, eave - 2.37, corner ? 1.87 : 1.34, 1.49, 2, 0, dark ? ivory : iron)
  windowPane(g, gx, eave - 2.48, sloat ? 1.97 : 2.21, 1.77, 3, 0, porch || id === '0112794' ? iron : ivory)
  if (balcony) {
    railing(g, gx, eave - 2.59, 2.39, 0.41, balcony)
    g.ledge(paint, gx, eave - 2.66, 2.52, 0.12, 0.54, 0.19)
    if (id === '0111011') railing(a, mid, eave - 2.43, 1.65, 0.29)
    if (id === '0088133') for (let j = 0; j < 5; j++) w.ledge(0xe9dbca, garage, y + 0.53 * j, 2.58, 0.083, 0.055, 0.089)
  }
  if (id === '0112794' || id === '0107190' || sloat) {
    for (let j = 0; j < 11; j++) a.ledge(paint, mid, eave - j * 0.264, a.len, 0.244, 0.034, 0)
  }
  if (id === '0082290') {
    for (let j = 0; j < 27; j++) for (const room of [a, g])
      room.ledge(j % 2 ? 0xb6997b : 0xe1c7a4, room.len / 2, eave - 0.105 * j, room.len, 0.031, 0.022, 0.012)
    for (const s of [-1, 1]) w.b.rod(ivory, w.pt(door - 0.6 * s, y + 0.39, 0.19), w.pt(door + 0.6 * s, y + 1.93, 0.19), 0.039)
  }
  if (id === '0108311' || id === '0112794') railing(g, gx, eave - 2.56, 2.17, 0.21)
  if (id === '0102001') a.ledge(0x485353, mid, eave - 2.61, 1.72, 0.068, 0.39, 0.13)
  if (id === '0101344') for (let k = -3; k <= 3; k++) a.ledge(0xb3a07e, mid + k * 0.28, eave - 1.18, 0.035, 3.23, 0.036, 0)
  if (id === '0082841') {
    for (const room of [g, a]) railing(room, room.len / 2, eave - 2.57, 2.11, 0.28, 0x64392e)
    for (const x of [0.36, 3.54]) {
      const begin = w.pt(x, y + 0.36, 0.11)
      const end = w.pt(x - 0.55, w.b.at(...point(w, x - 0.55, 7.11)) + 0.14, 7.11)
      w.b.rod(0x953e2f, begin, end, 0.24, 'matte', 'box')
    }
  }
  if (id === '0100655') w.ledge(0xb06c50, 3.91, y + 0.14, 1.64, 0.29, 0.43, 0.18)
  if (porch) {
    g.ledge(0x62493c, gx, eave - 2.68, 3.27, 0.14, 0.48, 0.21)
    for (let j = -4; j <= 4; j++) w.b.solid('crown', 0x405631, ...g.pt(gx + j * 0.34, eave - 2.59, 0.29), 0.54, 0.28, 0.54)
  }
  planting(w, id, door, reach)
}

export function fortyFirst(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, parts: Part[] = []
  if (id === '0027412' && p.length === 10 && p[0][0] === -8796.37) {
    bungalow(b, lot, parts, near)
    garden(b, lot, parts, near)
  } else {
    const h = homes.get(id)
    if (!h || p[0][0] !== h.anchor || p.length !== h.count) return
    const { wall, left, right } = rowHouse(b, lot, parts, h)
    const sloat = h.project === 'left'
    const tile = id === '0082841' || id === '0052368' ? 0x874b35 : 0x524b47
    if (sloat || id === '0082841') {
      hip(panel(wall, 0, wall.len, 0.56), wall.len, 6.24, h.eave, h.peak - h.eave, tile)
      parts.push(volume(wall, wall.len / 2, -1.7, 1.25, 1.7, h.eave, h.peak))
    } else {
      if (id === '0100655') {
        for (const room of [left, right]) {
          hip(room, room.len, 4.72, h.eave, h.peak - h.eave, tile)
          parts.push(volume(room, room.len / 2, -1.7, 0.86, 1.12, h.eave, h.peak))
        }
      } else {
        roomRoof(right, parts, h, h.roof, tile)
        roomRoof(left, parts, h, h.roof === 'flat' && id !== '0108311' ? 'flat' : 'hip', tile,
          h.eave + Math.min(h.peak - h.eave, h.roof === 'flat' ? 0.23 : 0.73))
      }
      if (id !== '0111011') {
        wall.ledge(h.paint, 3.78, h.eave + 0.49, 0.64, 1.23, 0.87, -1.57)
        wall.ledge(tile, 3.78, h.eave + 1.14, 0.62, 0.15, 0.71, -1.57)
      }
    }
    if (near) frontage(wall, left, right, id, h)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
