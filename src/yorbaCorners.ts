import { type Batch, type Building, Wall } from './geometry'
import { arch, hip, iron, ivory, panel, point, railing, shell, shrub, windowPane, volume, type Part } from './houseDetails'
import { approach, entrance, pickets, saddle } from './escondido'
import { block, projection } from './surveyDetails'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

// Paired low wings and two separate garage openings across Yorba.
// At 35th the yellow house faces Yorba despite its easement assignment.
// The corner building beyond it has its entrance on 35th.
type Site = [anchor: number, count: number, edge: number, color: number, eave: number, peak: number]
const sites = new Map<string, Site>([
  ['0040836', [-8150.73, 6, 3, 0xe9e7df, 43.76, 46.76]],
  ['0044780', [-8152.19, 6, 1, 0xb8b79d, 43.68, 45.93]],
  ['0063084', [-8196.63, 10, 7, 0x988e85, 43.66, 45.72]],
  ['0094779', [-8200.52, 12, 3, 0xc4c8d3, 43.63, 45.17]],
  ['0037532', [-8185.65, 17, 5, 0xe6e2b6, 42.23, 43.05]],
])
export function yorbaCornerSite(id: string) {
  return sites.has(id)
}

function topiary(w: Wall, u: number, d: number, h: number) {
  const floor = w.b.at(...point(w, u, d))
  w.b.post(0x5d5246, ...w.pt(u, floor - 0.09, d), h, 0.13)
  for (let j = 0; j < 3; j++)
    w.b.solid('crown', 0x445335, ...w.pt(u, floor + h * (0.46 + j * 0.29), d), 1.7 - j * 0.21, 0.56, 1.13)
}

function porchPair(b: Batch, lot: Building, w: Wall, parts: Part[], base: number, eave: number,
  peak: number, paint: number, near: boolean, access?: Access) {
  const white = lot.id === '0040836', p = lot.p, trim = white ? ivory : 0x878471
  const left = white ? 7.26 : 9.55, right = left + 1.87
  const garage = white ? 0 : right, width = white ? left : w.len - right
  const door = panel(w, left, right, -1.23)
  const wing = panel(w, white ? right : 0, white ? w.len : left, 0)
  const cut = [point(w, left, 0), point(w, left, -1.23), point(w, right, -1.23), point(w, right, 0)]
  const edge = white ? 3 : 1, floor = white ? 40.67 : 40.85
  shell(b, parts, [...p.slice(0, edge + 1), ...cut, ...p.slice(edge + 1)], base, eave, paint)
  const top = white ? peak - 0.52 : peak
  block(w, parts, garage + width / 2, width, 0, 8.15, eave, top, paint)
  block(w, parts, left + 0.935, 1.87, 0, 1.26, floor + 2.36, eave, paint)
  if (white) {
    hip(w, width, 8.19, top, 0.52, 0x73675d)
    parts.push(volume(w, width / 2, -3.24, 2.38, 3.12, top, peak))
  }
  hip(panel(w, white ? left : 0, white ? w.len : right, 0), wing.len + 1.87, 7.89, eave, 1.04, 0x77665a)
  entrance(door, 0.94, floor, 1.93, near, access, 0x968578, white ? 0xcac7b8 : 0x5c5147, 1.42)
  const openings = white ? [1.57, 4.68] : [14.88, 17.79]
  const bay = white ? null : projection(wing, parts, 6.78, 4.55, 41.27, 43.44, paint)
  if (!white) {
    const fence = panel(w, w.len, w.len + 6.18, 0.21)
    block(fence, parts, 3.09, 6.18, 0, 0.13, base, 40.73, trim)
    if (near) {
      fence.ledge(trim, 3.09, 41.09, 6.18, 0.09, 0.11)
      for (let x = 0; x < 5.85; x += 0.34) for (const s of [0, 1])
        b.rod(trim, fence.pt(x, 40.73 + s * 0.36, 0), fence.pt(x + 0.34, 41.09 - s * 0.36, 0), 0.034)
    }
  }
  if (!near) return
  for (let n = 0; n < 2; n++) {
    const x = openings[n]
    approach(w, x, (white ? 3.98 : 16.08) + (n ? 1.46 : -1.46), white ? 8.47 : 5.26, trim, 2.57, white)
    if (!white) w.ledge(0x595444, x, 40.71, 0.041, 2.17, 0.055, 0.087)
  }
  w.ledge(trim, garage + width / 2, top, width + 0.14, 0.11, 0.28, 0.14)
  for (const side of [-1, 1])
    b.rod(paint, w.pt(left + 0.935 + side * 0.91, floor + 2.06, 0.02),
      w.pt(left + 0.935 + side * 0.62, floor + 2.38, 0.02), 0.12)
  for (const [u, span] of white ? [[0.86, 0.89], [5.52, 1.56]] : [[13.14, 1.48], [18.38, 0.91]]) {
    windowPane(w, u, 43.37, span, 1.85, span > 1.2 ? 2 : 1, 0, trim)
    if (!white) for (const dir of [-1, 1]) {
      if (u > 17 && dir > 0) continue
      const pos = u + dir * (span / 2 + 0.29)
      w.ledge(trim, pos, 44.29, 0.55, 1.85, 0.09, 0.061)
      for (let j = 0; j < 5; j++) w.ledge(iron, pos, 44.57 + j * 0.13, 0.48, 0.031, 0.041, 0.12)
    }
  }
  wing.ledge(ivory, wing.len / 2, 45.11, 0.47, 0.79, 0.48, -2.57)
  if (bay) {
    for (const u of [1.02, 3.53]) windowPane(bay, u, 41.74, 1.34, 1.38, 2)
    windowPane(wing, 2.56, 41.96, 1.81, 0.86, 2)
    w.ledge(trim, 15.79, 44.78, 0.88, 0.17, 0.17, 0.09)
    for (let i = 0; i < 5; i++) topiary(wing, 0.96 + 1.68 * i, 1.14 + i % 2, 1.74 + 0.35 * (i % 2))
    const side = new Wall(b, ...p[2], ...p[3])
    for (const x of [1.31, 6.33]) windowPane(side, x, 43.33, 0.9, 1.86, 1)
  } else {
    for (const u of [1.12, 4.13]) windowPane(wing, u, 42.02, 1.59, 1.52, 2)
    windowPane(wing, 7.54, 42.26, 2.05, 0.98, 3)
    for (const x of [6.88, 10.32, 12.26, 15.03, 17.12, 18.87])
      shrub(w, x, 1.43, x > 13 ? 2.89 : 1.81)
  }
}

function arbor(w: Wall, x: number, d: number, parts: Part[], near: boolean) {
  const y = w.b.at(...point(w, x, d))
  const peak = w.pt(x, y + 2.8, d)
  const edge = (n: number) => w.pt(x + Math.cos(n * Math.PI / 4) * 1.02, y + 2.15, d + Math.sin(n * Math.PI / 4) * 1.02)
  for (let i = 0; i < 8; i++) {
    const v = edge(i)
    w.b.triangle('flat', ivory, v, peak, edge(i + 1))
    w.b.post(ivory, v[0], y - 0.2, v[2], 2.41, 0.09)
    parts.push(volume(w, x + Math.cos(i * Math.PI / 4) * 1.02, d + Math.sin(i * Math.PI / 4) * 1.02,
      0.13, 0.13, y - 0.2, y + 2.15))
    if (near) {
      w.b.rod(ivory, v, edge(i + 1), 0.13)
      w.b.rod(ivory, v, peak, 0.06)
    }
  }
  parts.push(volume(w, x, d, 1.98, 1.98, y + 2.11, y + 2.8))
}

export function yorbaCorner(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot, s = sites.get(id)
  if (!s || s[0] !== p[0][0] || s[1] !== p.length) return
  const [, , edge, paint, eave, peak] = s
  const base = lot.base - 1.08, parts: Part[] = []
  const wall = (i: number) => new Wall(b, ...p[i], ...p[(i + 1) % p.length])
  const w = wall(edge), grey = 0x686464
  if (id === '0040836' || id === '0044780') {
    porchPair(b, lot, w, parts, base, eave, peak, paint, near, access)
  } else if (id === '0063084') {
    const corner = wall(5), door = wall(3), drive = wall(9)
    shell(b, parts, p, base, eave, paint)
    hip(corner, corner.len, 7.77, eave, 1.32, grey)
    hip(w, w.len, 8.32, eave, 1.19, grey)
    block(drive, parts, drive.len / 2, drive.len, 0, 7.83, eave, 44.32, paint)
    hip(drive, drive.len, 7.83, 44.32, peak - 44.32, grey)
    parts.push(volume(drive, 2.78, -3.27, 2.29, 2.48, 44.32, peak))
    block(door, parts, 1.46, 2.91, 1.54, 1.61, 43.03, eave, paint)
    entrance(door, 1.48, 40.19, 3.46, near, access, 0x9b4c3d)
    pickets(panel(drive, drive.len + 0.16, drive.len + 5.82, 0.56), parts, near)
    if (near) {
      approach(drive, 2.51, 3.47, 7.36, ivory, 4.66, true)
      windowPane(drive, 4.57, 41.36, 0.96, 2.35, 1)
      windowPane(w, 2.49, 41.52, 2.01, 1.63, 2)
      windowPane(corner, 1.91, 41.01, 1.56, 2.02, 1)
      windowPane(wall(4), 4.13, 41.08, 1.52, 1.95, 1)
      for (const pos of [0.24, 3.63]) {
        corner.ledge(0x786d68, pos, 42.17, 0.53, 2.94, 0.17, 0.09)
        for (let i = 0; i < 8; i++) corner.ledge(grey, pos, 40.86 + i * 0.36, 0.53, 0.034, 0.065, 0.18)
      }
      arch(corner, 1.91, 43.66, 1.13, 0.06, 0.45, 0.07, ivory, 0xa79a8a)
      corner.ledge(ivory, 1.93, 43.69, 4.18, 0.16, 0.31, 0.15)
      for (const x of [1.12, 4.18, 6.54]) windowPane(wall(0), x, 41.26, 1.04, 2.27, 1)
      topiary(drive, 5.21, 1.09, 2.31)
      topiary(w, 3.67, 0.31, 2.16)
      for (let i = 0; i < 5; i++) shrub(corner, 0.34 + i * 0.86, 0.92, 0.59)
    }
  } else if (id === '0094779') {
    // The short edge on 35th is between two chamfers. The balcony
    // spans the full center and the outside step rises to the right.
    const trim = 0x646777
    const face = panel(w, -1.36, 4.89, 0), door = wall(6)
    shell(b, parts, p, base, eave, paint)
    block(face, parts, face.len / 2, face.len, 0, 1.56, base, eave, paint)
    hip(face, face.len, 6.82, eave, peak - eave, 0x675f57)
    parts.push(volume(face, 3.09, -2.97, 2.32, 2.66, eave, peak))
    block(door, parts, 0.63, 1.37, 3.68, 3.73, 42.67, 43.25, paint)
    block(wall(1), parts, 12.38, 0.82, 0.22, 0.67, base, 45.06, paint)
    entrance(door, 0.63, 40, 4.66, near, access, 0x827b74, 0x453d39, 1.07)
    const garden = wall(1)
    // Yorba bends toward the side yard. Turn the fence before the curb.
    const turn = point(garden, 15.47, 2.64)
    pickets(panel(garden, 3.57, 10.68, 4.62), parts, near)
    pickets(new Wall(b, ...point(garden, 10.68, 4.62), ...turn), parts, near)
    pickets(new Wall(b, ...turn, ...point(face, -0.43, 0.71)), parts, near)
    arbor(garden, 13.38, 1.64, parts, near)
    if (near) {
      approach(face, 3.28, 3.29, 8.61, trim, 2.57, true)
      windowPane(face, 3.17, 40.75, 2.91, 2.19, 3, 0, iron)
      railing(face, 3.17, 40.61, 3.62, 0.55)
      face.ledge(ivory, 3.17, 40.54, 3.73, 0.16, 0.61, 0.27)
      face.ledge(trim, 3.17, 43.14, 3.72, 0.16, 0.76, 0.34)
      for (const x of [0.49, 5.79]) {
        face.ledge(trim, x, 40.68, 0.89, 5.82, 0.093, 0.06)
        for (let j = 0; j < 11; j++)
          face.ledge(0x9d9ba3, x, 37.93 + j * 0.53, 0.87, 0.033, 0.063, 0.11)
      }
      for (let j = 0; j < 8; j++) garden.ledge(0xaaa8ac, 7.64, 39.71 + 0.47 * j, 14.68, 0.027, 0.03, 0.023)
      for (let i = 0; i < 6; i++) shrub(garden, 5.11 + 1.36 * i, 2.55, i === 4 ? 3.55 : 1.18)
    }
  } else {
    const drive = wall(9), door = wall(3), bay = wall(0)
    const inset = point(drive, 0, -6.22)
    shell(b, parts, [...p.slice(0, 10), inset, ...p.slice(12)], base, eave, paint)
    block(drive, parts, drive.len / 2, drive.len, 0, 6.22, base, 40.88, paint)
    hip(w, w.len, 5.94, eave, 0.61, grey)
    hip(drive, drive.len, 6.29, 40.88, 0.69, grey)
    saddle(bay, parts, eave, peak, 5.23, grey, paint)
    entrance(door, 0.72, 39.45, 1.04, near, access, 0xab8d76, 0x514d3b, 1.16, ivory)
    const end = point(w, 8.42, 0.92)
    pickets(new Wall(b, ...point(w, -6.41, 4.73), ...point(w, -1.54, 3.95)), parts, near)
    pickets(new Wall(b, ...point(w, 0.18, 3.76), ...end), parts, near)
    pickets(new Wall(b, ...end, ...point(w, 8.42, -2.64)), parts, near)
    if (near) {
      approach(drive, 2.43, 2.17, 4.61, 0xe1d7aa, 2.94, true)
      windowPane(w, 1.95, 39.43, 3.56, 2.42, 4)
      windowPane(wall(7), 2.99, 39.79, 2.34, 2.05, 3)
      windowPane(bay, 1.76, 39.67, 2.81, 2.18, 3)
      windowPane(wall(1), 0.72, 39.67, 1.24, 2.18, 2)
      arch(bay, 1.76, 42.26, 0.65, 0.06, 0.51, 0.14, paint, 0x485f50)
      for (let j = 0; j < 7; j++) shrub(w, 1.44 + 0.92 * j, 0.81, 1.37 + Math.sin(j * 0.62))
      w.ledge(grey, 2.12, 43, 0.54, 0.55, 0.52, -2.08)
    }
  }
  lot.top = peak
  return recordProfile(lot, parts)
}
