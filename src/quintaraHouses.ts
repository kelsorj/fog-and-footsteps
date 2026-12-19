import { type Batch, type Building, Wall } from './geometry'
import {
  type Part, arch, bay, garage, hip, iron, ivory, panel, point, ridge,
  roundel, shell, shrub, stair, volume, windowPane,
} from './houseDetails'

// Each front is anchored to a surveyed edge. On the sloping cross streets
// the lot minimum can be over two metres below the entrance.
function room(w: Wall, parts: Part[], l: number, r: number, back: number, front: number,
  bottom: number, top: number, color: number) {
  return bay(w, [[l, back], [l, front], [r, front], [r, back]], bottom, top, color, parts)[1]
}

function balcony(w: Wall, u: number, y: number, span: number, color: number, paint = iron) {
  w.ledge(color, u, y, span, 0.13, 0.53, 0.25)
  for (const v of [0.14, 0.88]) w.ledge(paint, u, y + v, span, 0.052, 0.055, 0.48)
  const bars = Math.ceil(span / 0.18)
  for (let k = 0; k <= bars; k++)
    w.ledge(paint, u + span * (k / bars - 0.5), y + 0.51, 0.029, 0.76, 0.031, 0.48)
  for (const side of [-1, 1])
    w.ledge(paint, u + side * span / 2, y + 0.88, 0.05, 0.05, 0.48, 0.24)
}

// Between 25th and 26th. The red house stands against the fence on
// the east. The cream house to its west has a lower, broader wooden door.
function pairedHouse(b: Batch, { id, p, base }: Building, h: number, near: boolean) {
  const east = id === '0085745'
  const w = east ? new Wall(b, ...p[6], ...p[7]) : new Wall(b, ...p[0], ...p[1])
  const parts: Part[] = []
  const wall = east ? 0x96343a : 0xe5dfd3
  const roof = east ? 0x80726a : 0x958b78
  const y = base + h - 7.02
  shell(b, parts, p, base - 1, y + 5.94, wall)
  const front = room(w, parts, 3.67, 7.48, -0.51, 0.36, y + 3, y + 6.04, wall)
  hip(w, 3.7, 3.54, y + 5.94, 0.81, roof)
  hip(front, front.len, 3.9, y + 6.04, 0.98, roof)
  parts.push(volume(w, 3.78, -1.83, 7.2, 3.32, y + 5.94, base + h))
  if (east) {
    w.face('flat', 0x43252a, 1.17, y + 0.09, 1.66, 2.75, 0.025)
    if (near) for (let j = 0; j < 10; j++) w.ledge(iron, 1.23 + j * 0.17, y + 1.56, 0.035, 2.52, 0.05, 0.07)
    const side = new Wall(b, ...p[5], ...p[6])
    for (const u of [2, 6.7, 11]) windowPane(side, u, y + 4.04, 1.13, 1.32, 2)
    const wood = 0x795949
    w.ledge(wood, -2.9, y + 1.11, 5.8, 2.59, 0.13, 0)
    parts.push(volume(w, -2.9, 0, 5.8, 0.13, y - 0.185, y + 2.405))
    for (let j = 0; j <= 6; j++) w.ledge(0x61483f, -j * 0.96, y + 1.13, 0.11, 2.65, 0.19, 0)
  } else {
    w.face('flat', ivory, 0.91, y + 0.13, 2.16, 2.65, 0.024)
    arch(w, 2, y + 2.25, 0.43, 0.04, 0.36, 0.051, ivory, iron)
    for (const u of [1.22, 2.77]) windowPane(w, u, y + 1.01, 0.43, 1.54, 1)
    for (let k = 0; k < 4; k++) shrub(w, 0.62, k * 0.71 + 0.56, 0.79)
  }
  garage(w, 5.65, y + 0.37, east ? 2.52 : 2.74, east ? 0x98393c : 0x875846, true)
  windowPane(w, 2.03, y + 3.64, 1.73, 1.83, 2)
  windowPane(front, 1.96, y + 3.48, 2.07, 1.94, 3)
  balcony(front, 1.96, y + 3.41, 2.46, ivory, east ? ivory : iron)
  for (let i = 0; i < 7; i++) front.ledge(ivory, 0.77 + i * 0.39, y + 3.25, 0.063, 0.23, 0.43, 0.19)
  for (const u of [0.22, front.len - 0.22]) {
    for (let j = 0; j < 6; j++) front.ledge(ivory, u, y + 3.15 + j * 0.48, 0.44, 0.048, 0.052, 0.03)
  }
  return parts
}

// 29th Avenue. The porthole belongs to the low pink wing. Its neighbor's
// white gable was clipped off, and the old projection crossed their seam.
function pinkHouse(b: Batch, { p, base: y }: Building, h: number) {
  const w = new Wall(b, ...p[0], ...p[1])
  const parts: Part[] = []
  const rose = 0xda9f99, trim = 0x724c4c
  shell(b, parts, p, y - 0.6, y + 7, rose)
  const upper = room(w, parts, 0.08, 4.97, -4.24, -0.06, y + 7, y + h, rose)
  room(w, parts, 0.87, 5.23, -17.46, -4.24, y + 7, y + 8.71, rose)
  room(w, parts, 5.23, 7.79, -9.86, -6.12, y + 7, y + h, rose)
  windowPane(upper, 2.25, y + 6.96, 2.43, 1.46, 3, 0, trim)
  windowPane(w, 2.68, y + 4.35, 1.69, 1.31, 2, 0, trim)
  roundel(w, 6.02, y + 5.16, 0.31, 20, 0.045)
  w.ledge(ivory, 6.02, y + 5.16, 0.61, 0.04, 0.055, 0.07)
  windowPane(w, 8.51, y + 4.26, 1.93, 1.97, 3, 0, trim)
  w.ledge(ivory, 8.56, y + 6.29, 2.32, 0.15, 0.33, 0.16)
  w.ledge(ivory, 7.31, y + 6.85, 4.94, 0.13, 0.19, 0.08)
  const side = new Wall(b, ...p[1], ...p[2])
  for (const u of [1.51, 4.04]) windowPane(side, u, y + 4.17, 1.4, 1.64, 2, 0, trim)
  const fence = panel(w, 6.1, 9.7, 3.33)
  const floor = b.at(...point(fence, 1.8, 0))
  for (let j = 0; j <= 24; j++) {
    const u = j * 0.15
    fence.ledge(ivory, u, floor + 0.43, 0.1, 1.13, 0.061, 0)
    b.triangle('flat', ivory, fence.pt(u - 0.05, floor + 0.99), fence.pt(u + 0.05, floor + 0.99),
      fence.pt(u, floor + 1.08))
  }
  for (const v of [0.26, 0.86]) fence.ledge(ivory, 1.8, floor + v, 3.64, 0.07, 0.07, -0.05)
  parts.push(volume(fence, 1.8, 0, 3.6, 0.1, floor - 0.12, floor + 1.03))
  return parts
}

function whiteGable(b: Batch, { p, base: y }: Building, h: number, near: boolean) {
  const w = new Wall(b, ...p[2], ...p[3])
  const parts: Part[] = []
  const siding = 0xdcdad1, shingles = 0x545460
  shell(b, parts, p, y - 0.5, y + 7.84, siding)
  const gable = room(w, parts, 3.73, 7.86, -0.08, 0.81, y + 4.57, y + 7.84, siding)
  ridge(w, 0.07, 3.85, y + 7.84, y + 8.99, 2.71, shingles, siding, true)
  ridge(gable, 0, gable.len, y + 7.84, y + h, 3.93, shingles, siding, false)
  parts.push(volume(w, 4, -1.04, 7.64, 3.05, y + 7.84, y + h))
  if (near) {
    for (let j = 0; j < 16; j++) {
      w.ledge(0xc0bdb3, 1.85, y + 4.78 + j * 0.2, 3.71, 0.019, 0.025, 0.008)
      gable.ledge(0xc0bdb3, gable.len / 2, y + 4.78 + j * 0.2, gable.len, 0.019, 0.025, 0.008)
    }
  }
  gable.ledge(siding, gable.len / 2, y + 7.84, gable.len, 0.084, 0.21, 0.10)
  gable.face('flat', iron, 1.87, y + 8.06, 0.37, 0.45, 0.21)
  garage(w, 1.97, y + 2, 2.91, 0xc8bdae, false)
  arch(w, 6.63, y + 1.91, 0.75, 1.68, 0.73, 0.03, siding, 0x292c2c)
  windowPane(w, 1.99, y + 4.83, 1.62, 2.32, 2)
  balcony(w, 1.98, y + 4.64, 3.14, siding)
  windowPane(gable, 2, y + 5.32, 1.7, 1.71, 2)
  for (const u of [0.29, 4.23, 5.07, 7.47]) {
    b.post(iron, ...w.pt(u, y + 1.8, 1.67), 1.49, 0.14)
    shrub(w, u, 1.65, 1.29)
    b.solid('crown', 0x43522e, ...w.pt(u, y + 3.82, 1.68), 1.09, 0.81, 1.17)
  }
  return parts
}

// 32nd Avenue. Set the garage behind the cantilever rather than filling
// the recess with a solid wall down to the pavement.
function grayHouse(b: Batch, { p, base: y }: Building, h: number) {
  const w = new Wall(b, ...p[3], ...p[4])
  const parts: Part[] = []
  const gray = 0xb4b0ad
  const recess = point(w, 0, -0.8)
  shell(b, parts, [p[0], p[1], p[2], recess, p[5]], y - 0.56, y + 6.42, gray)
  const front = room(w, parts, 0, w.len, -0.8, 0.88, y + 3.33, y + 6.42, gray)
  hip(front, w.len, 5.88, y + 6.42, h - 6.42, 0x817869)
  const right = panel(w, w.len, 7.79, -0.75)
  hip(right, right.len, 3.69, y + 6.42, 0.76, 0x817869)
  parts.push(volume(w, 3.95, -1.87, 7.64, 3.66, y + 6.42, y + h))
  windowPane(front, 1.04, y + 4.01, 1.73, 2.05, 2)
  windowPane(right, 1.37, y + 3.85, 1.62, 1.94, 2)
  windowPane(w, 1.96, y + 1.93, 0.91, 1.01, 1, -0.8)
  garage(right, 1.45, y + 1.07, 2.52, ivory, true)
  const side = new Wall(b, ...p[2], ...recess)
  for (const u of [3.1, 7.4, 10]) windowPane(side, u, y + 4.31, 1.29, 1.51, 2)
  for (const u of [0.5, 1.72, 3.31]) shrub(w, u, 1.83, 0.84)
  for (let j = 0; j < 12; j++) {
    const u = j * 0.36 + 0.12
    const low = b.at(...point(w, u, 3.41))
    w.ledge(0xb69980, u, low + 0.09, 0.35, 0.29, 0.27, 3.41)
    parts.push(volume(w, u, 3.41, 0.36, 0.27, low - 0.055, low + 0.235))
    b.solid('crown', j % 3 ? 0x797744 : 0x944c56, ...w.pt(u, low + 0.33, 3.04), 0.64, 0.48, 0.76)
  }
  return parts
}

// 46th Avenue. Each stoop fits into a separate notch in the adjoining footprints.
function blueGarage(b: Batch, { p, base: y }: Building, h: number, near: boolean) {
  const w = new Wall(b, ...p[1], ...p[2])
  const parts: Part[] = []
  const blue = 0x49758a, white = 0xeae9e4
  shell(b, parts, p, y - 0.74, y + 5.77, white)
  const box = room(w, parts, 0.02, 4.59, -0.13, 0.65, y + 2.51, y + h, white)
  const entry = new Wall(b, ...p[3], ...p[4])
  const u = entry.len / 2
  arch(entry, u, y + 2.41, 0.49, 1.87, 0.44, 0.046, blue, 0x233649)
  stair(entry, u, y - 0.17, 1.13, 2.58, 0xbbafa1, parts, near)
  for (const i of [0.03, 1.14]) {
    b.rod(white, entry.pt(i, y + 3.13), entry.pt(i, y + 0.68, 3.82), 0.15, 'matte', 'box')
  }
  windowPane(box, 1.47, y + 3.21, 2.62, 1.81, 3, 0, blue)
  windowPane(box, 3.63, y + 3.21, 0.58, 1.81, 1, 0, blue)
  windowPane(w, 5.54, y + 3.21, 0.92, 1.79, 1, 0, blue)
  box.ledge(blue, 2.28, y + h - 0.16, 4.59, 0.18, 0.14, 0.07)
  for (const k of [-1, 1]) {
    b.rod(blue, box.pt(3.61, y + h - 0.59, 0.09), box.pt(3.61 + k * 0.46, y + h - 0.15, 0.09), 0.11)
    w.ledge(blue, 5.54, y + 5.49 + k * 0.14, 1.91, 0.12, 0.12, 0.07)
  }
  w.face('flat', blue, 1.63, y - 0.45, 2.63, 2.59, 0.042)
  for (let j = 0; j <= 5; j++) w.ledge(white, 2.94, y - 0.16 + j * 0.46, 2.61, 0.069, 0.067, 0.07)
  w.ledge(white, 2.94, y + 1, 0.071, 2.28, 0.07, 0.08)
  const side = new Wall(b, ...p[0], ...p[1])
  for (const k of [3.75, 8.12, 12.9]) windowPane(side, k, y + 3.47, 1.26, 1.43, 2, 0, blue)
  return parts
}

function dormer(b: Batch, { p, base: y }: Building, h: number, near: boolean) {
  const w = new Wall(b, ...p[2], ...p[3])
  const parts: Part[] = []
  const sand = 0xc8ae93, roof = 0x604e46, trim = 0x594438
  const eave = y + 5.59, top = y + h
  shell(b, parts, p, y - 0.69, eave, sand)
  const entry = new Wall(b, ...p[0], ...p[1])
  stair(entry, entry.len / 2, y - 0.19, 1.36, 2.62, 0xb39b85, parts, near)
  entry.face('flat', trim, 0.18, y + 2.43, 1.09, 2.22, 0.04)
  garage(w, 3.82, y - 0.15, 2.95, 0x695d4a, false)
  const upper = room(w, parts, 1.65, 5.86, -0.04, 0.51, y + 2.48, eave, sand)
  windowPane(upper, 2.09, y + 2.91, 2.89, 1.99, 3, 0, trim)
  windowPane(w, 0.71, y + 2.89, 0.88, 1.88, 1, 0, trim)
  balcony(w, 0.79, y + 2.66, 1.51, sand)
  const back = [p[0], p[1], point(w, 0, -1.49), point(w, w.len, -1.49), ...p.slice(4)]
  shell(b, parts, back, eave, top, sand)
  const a = w.pt(0, eave, 0.68), d = w.pt(w.len, eave, 0.68)
  const c = w.pt(w.len, top, -1.49), l = w.pt(0, top, -1.49)
  b.quad('flat', roof, a, d, c, l)
  b.triangle('flat', roof, a, l, w.pt(0, eave, -1.49))
  b.triangle('flat', roof, d, c, w.pt(w.len, eave, -1.49))
  w.ledge(roof, w.len / 2, eave, w.len, 0.11, 0.79, 0.31)
  const attic = room(w, parts, 2.26, 5.03, -1.49, 0.23, y + 6.12, y + 8.21, roof)
  windowPane(attic, 1.38, y + 6.33, 2.1, 1.45, 3, 0, sand)
  w.ledge(sand, 5.74, y + 7.67, 0.66, 4.34, 0.91, -1.72)
  parts.push(volume(w, 5.74, -1.72, 0.66, 0.91, eave, y + 9.84))
  return parts
}

export function quintaraHouse(b: Batch, lot: Building, height: number, near: boolean) {
  switch (lot.id) {
    case '0085745':
    case '0072564': return pairedHouse(b, lot, height, near)
    case '0033671': return pinkHouse(b, lot, height)
    case '0062568': return whiteGable(b, lot, height, near)
    case '0104351': return grayHouse(b, lot, height)
    case '0089223': return blueGarage(b, lot, height, near)
    case '0089866': return dormer(b, lot, height, near)
  }
}
