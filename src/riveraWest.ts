import { type Batch, type Building, Wall } from './geometry'
import { type Part, arch, bay, garage, hip, iron, ivory, panel, point, ridge, shell, shrub, volume, windowPane } from './houseDetails'

// North side of Rivera, segment 11073000. Each frontage has a slightly
// different bearing. Keep the driveway and door in the same coordinates.
type Site = [x: number, vertices: number, start: number, drive: number, depth: number]
const sites = new Map<string, Site>([
  ['0161000', [-8541.94, 4, 2, 2.4, 4.05]],
  ['0131876', [-8533.4, 4, 2, 1.94, 4.39]],
  ['0073698', [-8525.73, 10, 8, 2.03, 4.2]],
  ['0142369', [-8519.76, 4, 3, 5.42, 4.04]],
])

function site(lot: Building) {
  const s = sites.get(lot.id)
  if (s && lot.p[0]?.[0] === s[0] && lot.p.length === s[1]) return s
}

function lowGarage(w: Wall, lot: Building, parts: Part[], near: boolean, u: number, y: number) {
  const low = lot.base + 2.32, high = lot.base + 3.17
  const color = 0xbcb7a4
  const back = new Wall(w.b, ...lot.p[0], ...lot.p[1])
  shell(w.b, parts, lot.p, lot.base - 1.5, low, color)
  const a = w.pt(0, high), b = w.pt(w.len, low), c = back.pt(0, low), d = back.pt(back.len, high)
  w.b.quad('flat', 0x817d71, a, b, c, d)
  w.b.triangle('flat', color, a, w.pt(0, low), b)
  w.b.triangle('flat', color, c, back.pt(back.len, low), d)
  w.b.quad('flat', color, a, d, back.pt(back.len, low), w.pt(0, low))
  w.b.rod(iron, a, b, 0.075)
  if (near) for (let i = 0.04; i < w.len; i += 0.104) {
    const top = high + (low - high) * (i / w.len)
    w.face('flat', 0x908d80, i, y, 0.018, top - y, 0.01)
  }
  w.face('flat', 0x9c6658, 0, lot.base - 1, w.len, y + 1.12 - lot.base + 1, 0.022)
  w.face('flat', 0x53483b, u - 1.53, y - 0.32, 3.06, 2.45, 0.033)
  w.face('flat', 0xdcd0ba, u - 1.46, y - 0.32, 2.92, 2.38, 0.045)
  for (let j = 1; j < 9; j++) w.ledge(0xbfb49f, u, y + j * 0.228, 2.92, 0.018, 0.027, 0.05)
  shrub(w, 5.29, 0.82, 1.62)
}

function pickets(w: Wall, parts: Part[], near: boolean) {
  const paint = 0x402f29
  const v = 3.32
  for (const [l, r] of [[0.24, 3.86], [3.91, 7.34]]) {
    const u = (l + r) / 2, y = w.b.at(...point(w, u, v))
    for (const h of [0.21, 0.85]) w.ledge(paint, u, y + h, r - l, 0.08, 0.07, v)
    for (let i = 0; i <= 16; i++) w.ledge(paint, l + (r - l) * i / 16, y + 0.49, 0.112, 1.2, 0.066, v + 0.06)
    parts.push(volume(w, u, v, r - l, 0.15, y - 0.14, y + 1.09))
  }
  for (const u of [0.24, 7.34]) {
    const y = w.b.at(...point(w, u, v / 2))
    parts.push(volume(w, u, v / 2, 0.08, v, y - 0.14, y + 1.09))
    if (near) for (let i = 0; i < 15; i++) w.ledge(paint, u, y + 0.49, 0.08, 1.2, 0.11, i * v / 15)
    for (const h of [0.21, 0.85]) w.ledge(paint, u, y + h, 0.06, 0.08, v, v / 2)
  }
}

function tiledHouse(w: Wall, lot: Building, parts: Part[], near: boolean, drive: number, y: number) {
  const white = lot.id === '0131876'
  const wall = white ? 0xe5edf0 : 0xe6d2ab
  const accent = white ? 0x533f33 : 0x913c36
  const tile = white ? 0x857063 : 0xb57360
  const base = lot.base
  const eave = base + (white ? 5.53 : 5.18)
  const floor = base + (white ? 2.77 : 2.49)
  shell(w.b, parts, lot.p, base - 1.45, eave, wall)
  hip(w, w.len, 3.2, eave, 0.66, tile)
  const rear = lot.p.slice()
  const i = white ? 2 : 8
  rear[i] = point(w, 0, -2.75)
  rear[i + 1] = point(w, w.len - 0.25, -2.75)
  shell(w.b, parts, rear, eave, base + (white ? 5.94 : 5.6), wall)
  garage(w, drive, y, 2.9, white ? 0xf58221 : ivory, false)
  if (!white) {
    for (let j = 0; j < 5; j++) for (let k = 0; k < 3; k++)
      w.face('flat', accent, drive - 1.415 + k * 0.963, y - 0.065 + 0.464 * j, 0.89, 0.38, 0.064)
  } else if (near) {
    for (let j = 0; j < 4; j++) for (let k = 0; k < 3; k++)
      w.ledge(0xc15b18, drive + (k - 1) * 0.963, y + 0.46 + j * 0.55, 0.86, 0.04, 0.022, 0.066)
  }
  const sash = base + (white ? 3.17 : 2.94)
  windowPane(w, drive, sash, 2.21, 1.96, 3, 0, iron)
  if (near) {
    if (!white) for (let j = 0; j < 18; j++)
      w.ledge(0xc1bfb4, drive, sash + 0.15 + 0.095 * j, 2, 0.053, 0.016, 0.065)
    for (let j = -4; j <= 4; j++) w.ledge(iron, drive + j * 0.217, sash + 0.97, 0.025, 1.91, 0.04, 0.095)
    for (const j of [0.49, 1.8]) w.ledge(iron, drive, sash + j, 2.19, 0.042, 0.04, 0.095)
  }
  const projection = white ? 0.82 : 0.67
  const room = bay(w, [[3.87, 0], [3.87, projection], [w.len - 0.06, projection], [w.len - 0.06, 0]],
    floor, eave, wall, parts)[1]
  if (white) ridge(room, 0, room.len, eave, base + 6.61, 2.8, accent, wall, false)
  else hip(room, room.len, 2.6, eave, 0.7, tile)
  const mid = room.len / 2
  room.ledge(accent, mid, eave - 0.04, room.len, 0.12, 0.15, 0.07)
  if (!white) w.ledge(accent, w.len / 2, floor, w.len, 0.11, 0.14, 0.07)
  windowPane(room, mid, sash + 0.09, 1.43, 1.67, 2, 0, iron)
  for (const side of [-1, 1]) {
    room.ledge(accent, mid + side * 0.96, sash + 0.93, 0.49, 1.69, 0.075, 0.061)
    for (const h of [0.41, 1.44])
      room.ledge(iron, mid + side * 0.96, sash + h, 0.49, 0.047, 0.05, 0.12)
  }
  arch(w, 5.7, y - 0.2, 0.6, 1.99, 0.25, 0.057, wall, 0x534237)
  for (const k of [-1, 1]) w.ledge(0x392e27, 5.7 + k * 0.22, y + 1.34, 0.34, 0.94, 0.036, 0.09)
  w.ledge(ivory, 3.53, eave + 0.4, 0.66, 1.71, 0.54, -1.04)
  w.ledge(white ? ivory : accent, 3.53, eave + 1.28, 0.77, 0.11, 0.61, -1.04)
  if (white) {
    pickets(w, parts, near)
    const side = new Wall(w.b, ...lot.p[1], ...lot.p[2])
    windowPane(side, 5.6, sash + 0.21, 0.86, 1.35, 1)
  } else shrub(w, 4.01, 0.78, 2.07)
}

function sidingHouse(w: Wall, { p, base }: Building, parts: Part[], near: boolean, drive: number, y: number) {
  const top = base + 5.62
  const color = 0xe7e0ce
  shell(w.b, parts, p, base - 1.48, top, color)
  const room = bay(w, [[0, 0], [0, 0.72], [3.66, 0.72], [3.66, 0]],
    base + 2.58, top + 0.48, color, parts)[1]
  if (near) for (const f of [room, panel(w, 3.66, w.len, 0)]) {
    const h = f === room ? 3.46 : 2.97
    for (let j = 0; j < h; j += 0.136)
      f.face('flat', 0xa49d8c, 0, base + 2.6 + j, f.len, 0.03, 0.015)
  }
  windowPane(room, 1.84, base + 3.26, 1.43, 1.78, 2)
  windowPane(w, 5.48, base + 3.02, 2.36, 1.7, 3)
  garage(w, drive, y, 2.96, ivory, true)
  w.ledge(0x443e39, 1.91, y + 1, 1.02, 2.33, 0.09, 0.052)
  for (const u of [0.75, 3.06]) shrub(w, u, 1.23, 1.64)
}

export function riveraRow(b: Batch, lot: Building, near: boolean) {
  const s = site(lot)
  if (!s) return
  const [, , i, drive] = s
  const w = new Wall(b, ...lot.p[i], ...lot.p[(i + 1) % lot.p.length])
  const parts: Part[] = []
  const y = b.at(...point(w, drive, 0))
  if (lot.id === '0161000') lowGarage(w, lot, parts, near, drive, y)
  else if (lot.id === '0142369') sidingHouse(w, lot, parts, near, drive, y)
  else tiledHouse(w, lot, parts, near, drive, y)
  return parts
}

export function riveraRowPaving(g: CanvasRenderingContext2D, lots: Building[]) {
  for (const lot of lots) {
    const s = site(lot)
    if (!s) continue
    const [, , i, drive, depth] = s
    const [x, z] = lot.p[i], [a, b] = lot.p[(i + 1) % lot.p.length]
    g.save()
    g.translate(x, z)
    g.rotate(Math.atan2(b - z, a - x))
    if (lot.id === '0073698') {
      g.fillStyle = '#677d43'
      g.fillRect(3.6, 0, 3.86, depth)
    }
    g.fillStyle = '#aca69a'
    g.fillRect(drive - 1.62, -0.2, 3.24, depth + 0.2)
    if (lot.id !== '0161000') g.fillRect(drive > 4 ? 1.31 : 5.12, 0, 1.16, depth)
    g.restore()
  }
}
