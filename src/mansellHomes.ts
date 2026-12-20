import { Wall, type Batch, type Building } from './geometry'
import {
  arch, bay, garage, iron, ivory, point, ridge, roundel, shell, shrub, volume, windowPane, type Part,
} from './houseDetails'
import { entry, hood } from './judahShops'
import { recordProfile } from './surveyLevels'

// Mansell Street and the University Street corner. Absolute roof elevations
// follow the 2023 point cloud. The street photos are listed in city-survey.md.
function wall(b: Batch, lot: Building, i: number) {
  return new Wall(b, ...lot.p[i], ...lot.p[(i + 1) % lot.p.length])
}

function gate(w: Wall, x: number, span: number, color: number, near: boolean) {
  entry(w, x, span, 2.36, color)
  if (!near) return
  const base = w.b.at(...point(w, x, 0))
  for (let k = -5; k <= 5; k++) w.ledge(color, x + k * span / 11, base + 1.1, 0.03, 2.38, 0.04, 0.14)
  for (const h of [0.2, 1.96, 2.26]) w.ledge(color, x, base + h, span, 0.037, 0.045, 0.14)
}

function projection(w: Wall, parts: Part[], x: number, span: number, base: number, top: number, color: number) {
  const l = x - span / 2, r = x + span / 2
  return bay(w, [[l, -0.03], [l, 0.54], [r, 0.54], [r, -0.03]], base, top, color, parts)[1]
}

// Four successive houses step down the hill. The small gables cover the
// projecting bedroom only. The peach house has a transverse tiled ridge.
function row(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const peach = lot.id === '0107486', mint = lot.id === '0112784', gray = lot.id === '0127825'
  const w = wall(b, lot, peach ? 4 : mint || gray ? 6 : 2)
  const top = peach ? 119.65 : mint ? 120.18 : gray ? 118.96 : 118.36
  const color = peach ? 0xeab692 : mint ? 0xf0e9de : gray ? 0x716964 : 0xe6c6a8
  const trim = mint ? 0xacc0b3 : ivory
  shell(b, parts, lot.p, lot.base - 0.75, top, color)
  garage(w, 1.86, b.at(...point(w, 1.86, 0)), 2.78, gray ? iron : trim, !mint && !peach)
  gate(w, 5.48, 1.59, peach ? 0xa2714e : 0x746760, near)
  const face = projection(w, parts, w.len - 1.87, 3.68, top - 3.17, top, color)
  windowPane(w, 1.82, top - 2.04, 2.43, 1.58, 3)
  windowPane(face, 1.84, top - 2.04, 1.58, 1.58, 2)
  if (peach || gray) {
    const tile = gray ? 0x5b544f : 0xaa704e
    const peak = gray ? 119.92 : 120.64
    ridge(w, 0.12, w.len - 0.12, top, peak, 3.6, tile, color, true, 0.71)
    if (near && peach) {
      for (let i = 1; i < 6; i++) {
        const y = top + (peak - top) * i / 6, d = 0.71 - 2.51 * i / 6
        b.rod(0x865338, w.pt(0.05, y, d), w.pt(w.len - 0.05, y, d), 0.035)
      }
    }
    if (gray) hood(w, parts, w.len, w.len / 2, top - 3.18, 0.13, 0.68, ivory)
    for (let j = 0; j < 4; j++)
      parts.push(volume(w, w.len / 2, -1.45, w.len, 4.31 * (1 - (j + 0.5) / 4), top, top + (peak - top) * (j + 1) / 4))
    if (near && peach) for (const x of [3.52, 4.03, 6.71, 7.16]) shrub(w, x, 0.88, 1.05)
  } else {
    const peak = mint ? 121.02 : 119.08
    ridge(face, 0.05, face.len - 0.05, top, peak, 3.12, 0x837666, trim, false)
    for (let j = 0; j < 4; j++)
      parts.push(volume(face, face.len / 2, -1.48, face.len * (1 - (j + 0.5) / 4), 3.28, top, top + (peak - top) * (j + 1) / 4))
    hood(w, parts, w.len, w.len / 2, top - 3.19, 0.14, 0.64, trim)
    if (mint) {
      for (const s of [w, face]) {
        s.face('flat', trim, 0, top - 3.09, s === w ? w.len - 3.71 : face.len, 0.96, 0.035)
        if (near) for (let i = 0; i < 6; i++) s.ledge(0x899e91, 1.77, top - 3.02 + i * 0.16, 3.5, 0.02, 0.06, 0.055)
      }
    }
  }
  return recordProfile(lot, parts)
}

function pictureHouses(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const yellow = lot.id === '0083448'
  const w = wall(b, lot, yellow ? 0 : 6)
  const top = yellow ? 117.42 : 116.62
  const color = yellow ? 0xedbc60 : 0xe6e3d9
  shell(b, parts, lot.p, lot.base - 0.84, top, color)
  const span = yellow ? 3.5 : w.len - 0.08
  const face = projection(w, parts, w.len / 2 - (yellow ? 1.5 : 0), span, top - 3.02, top, color)
  hood(w, parts, w.len, w.len / 2, top - 0.23, 0.23, 0.78, yellow ? ivory : iron)
  windowPane(face, yellow ? 1.74 : 1.44, top - 2.16, 2.71, 1.74, 3, 0, iron)
  windowPane(yellow ? w : face, 5.48, top - 2.16, 2.56, 1.74, 3, 0, iron)
  windowPane(w, 2.69, top - 4.74, 3.14, 0.88, 4, 0, 0x817973)
  gate(w, 6.36, 1.67, yellow ? 0x796f65 : iron, near)
  if (!yellow && near) for (const x of [1.13, 2.25, 3.38, 4.46]) shrub(w, x, 0.68, 1.24)
  return recordProfile(lot, parts)
}

function pinkCorner(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const w = wall(b, lot, 1)
  shell(b, parts, lot.p, lot.base - 0.71, 109.98, 0xaf5563)
  shell(b, parts, lot.p, 109.98, 116.12, 0xd49cab)
  hood(w, parts, w.len + 0.4, w.len / 2, 115.82, 0.3, 0.62, 0x9e5653)
  gate(w, 5.33, 1.52, 0x5f3b3e, near)
  for (const y of [110.99, 113.79]) {
    for (const x of [1.61, 6.95, 12.1]) windowPane(w, x, y, x < 2 && y < 111 ? 1.01 : 1.99, 1.43, 2, 0, iron)
    const end = wall(b, lot, 2)
    for (const x of [1.84, 5.5]) windowPane(end, x, y, 1.68, 1.43, 2, 0, iron)
  }
  return recordProfile(lot, parts)
}

function cornerFlats(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const red = lot.id === '0120577'
  const w = wall(b, lot, red ? 8 : 7), side = wall(b, lot, red ? 7 : 0)
  const top = red ? 124.16 : 117.43, color = red ? 0xca5f51 : 0xd1a360
  shell(b, parts, lot.p, lot.base - 1.06, top, color)
  hood(w, parts, w.len + 0.34, w.len / 2, top - 0.18, 0.18, 0.79, ivory)
  hood(side, parts, side.len + 0.22, side.len / 2, top - 0.18, 0.18, 0.52, ivory)
  garage(w, red ? 4.96 : 2.72, top - 8.53, red ? 4.24 : 3.34, red ? 0xb6695d : 0x775745, red)
  if (red) gate(w, 1.36, 1.31, ivory, near)
  else {
    w.face('flat', 0x322d29, 4.63, top - 9.62, 3.05, 3.69, 0.035)
    entry(w, 6.62, 1.42, 2.39, 0x625448, 0.04)
  }
  for (let i = 1; i <= 2; i++) {
    const y = top - 2.94 * i
    if (red) {
      hood(w, parts, w.len + 0.12, w.len / 2, y, 0.17, 0.89, ivory)
      windowPane(w, 1.09, y + 0.22, 1.22, 2.51, 1)
      windowPane(w, 4.68, y + (i === 1 ? 1.13 : 0.21), i === 1 ? 2.25 : 3.37, i === 1 ? 1.33 : 2.52, 3)
    } else {
      windowPane(w, 2.33, y + 0.24, 3.16, 2.4, 3)
      hood(w, parts, 3.92, 2.22, y, 1.09, 1.14, 0xc2b5a1)
      windowPane(w, 7.26, y + 0.39, 1.67, 2.4, 2)
      windowPane(side, 1.12, y + 0.39, 2.03, 2.4, 2)
    }
    for (const x of red ? [4.21, 8.26] : [5.12, 9.1, 13.14])
      windowPane(side, x, y + 0.74, 1.67, 1.49, 2, 0, red ? 0x974437 : 0x9b7849)
  }
  return recordProfile(lot, parts)
}

function brickBase(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const w = wall(b, lot, 1)
  shell(b, parts, lot.p, lot.base - 0.8, 106.16, 0x97594b)
  shell(b, parts, lot.p, 106.16, 112.46, 0xd4d2ca)
  hood(w, parts, w.len, w.len / 2, 112.21, 0.25, 0.51, 0x9e9382)
  if (near) for (let i = 0; i < 34; i++) w.face('flat', 0xb6856b, 0, 102.71 + i * 0.1, w.len, 0.016, 0.01)
  arch(w, 5.77, 102.93, 1.76, 0.89, 1.74, 0.07, 0x804637, 0x432e2a)
  entry(w, 13.52, 1.16, 2.34, iron)
  roundel(w, 11.86, 107.68, 0.4, 8, 0.08)
  for (const y of [106.93, 109.88]) {
    windowPane(w, 5.32, y, 4.6, 1.77, 5, 0, 0xbdbab3)
    windowPane(w, 15.16, y, 1.28, 1.77, 2, 0, 0xbdbab3)
  }
  return recordProfile(lot, parts)
}

function endWall(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const university = lot.id === '0129138'
  const w = wall(b, lot, university ? 1 : 2)
  const top = university ? 57.41 : 124.84
  shell(b, parts, lot.p, lot.base - 0.72, top, 0xe8d8bd)
  hood(w, parts, w.len, w.len / 2, top - 0.16, 0.16, 0.31, 0xc9b796)
  if (university) {
    ridge(w, 0.1, w.len - 0.1, top, 58.12, 6.87, 0x625650, 0xdbceb8, true)
    ridge(w, 4.17, 6.51, top, 58.25, 1.83, 0x7d6d5d, 0xdcc8b5, false, 0.29)
    parts.push(volume(w, w.len / 2, -3.42, w.len, 6.88, top, 58.12), volume(w, 5.34, -0.78, 2.36, 2.1, top, 58.25))
    w.ledge(0xc6b198, w.len / 2, 54.47, w.len, 0.09, 0.13)
    windowPane(w, 5.35, 52.54, 0.93, 1.36, 2)
    for (const x of [5.35, 11.69]) windowPane(w, x, 55.37, 1.37, 1.64, 2)
    if (near) for (let j = 0; j < 11; j++) shrub(w, 0.76 + j * 1.1, 0.84, 1.15)
  } else {
    w.face('flat', 0xbcab94, 0, lot.base - 0.4, w.len, 3.54, 0.02)
    windowPane(w, 6.38, 123.19, 0.98, 0.7, 2)
    windowPane(w, 10.49, 122.42, 1.29, 1.37, 2)
    windowPane(w, 9.82, 119.83, 1.94, 1.31, 2)
  }
  return recordProfile(lot, parts)
}

// Reject a stale match if a later import changes the building ring.
const homes = new Map<string, [number, number, typeof row]>([
  ['0112784', [-1306.79, 8, row]],
  ['0107486', [-1300.47, 6, row]],
  ['0127825', [-1292.02, 8, row]],
  ['0124609', [-1290.34, 10, row]],
  ['0076537', [-1190.31, 8, pictureHouses]],
  ['0083448', [-1193.09, 9, pictureHouses]],
  ['0129726', [-1132.61, 4, pinkCorner]],
  ['0103047', [-1164.66, 8, cornerFlats]],
  ['0120577', [-1364.69, 10, cornerFlats]],
  ['0013702', [-1073.22, 8, brickBase]],
  ['0145569', [-1413.82, 4, endWall]],
  ['0129138', [-1473.89, 4, endWall]],
])

export function mansellHome(b: Batch, lot: Building, near: boolean) {
  const site = homes.get(lot.id)
  if (site && lot.p[0]?.[0] === site[0] && lot.p.length === site[1]) return site[2](b, lot, near)
}
