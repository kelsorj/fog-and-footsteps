import { type Batch, type Building, Wall } from './geometry'
import { arch, hip, iron, ivory, panel, point, railing, roundel, shell, shrub, slate, volume, windowPane, type Part } from './houseDetails'
import { approach, entrance, pickets, saddle } from './escondido'
import { block, projection } from './surveyDetails'
import { recordProfile } from './surveyLevels'
import type { Access } from './portalSteps'

// Ordered by the street sequence, with each opening measured from the
// indicated edge. The two narrow wings on the east share an approach.
type Site = [anchor: number, count: number, edge: number, color: number, eave: number, high: number]
const sites = new Map<string, Site>([
  ['0027381', [-8090.16, 8, 3, 0x54616a, 42.14, 44.42]],
  ['0020967', [-8041.57, 10, 3, 0xd8c4ac, 41.46, 43.81]],
  ['0016855', [-8054.99, 14, 1, 0xd2c1a9, 41.74, 45.61]],
  ['0020481', [-8069.1, 10, 1, 0xf1ece2, 42.56, 44.36]],
  ['0030327', [-8076.73, 11, 0, 0xcab4a2, 41.35, 45.91]],
  ['0022175', [-8115.13, 14, 1, 0xede3d8, 44.64, 45.78]],
  ['0029843', [-8090.31, 13, 1, 0xd4d2c6, 43.29, 45.59]],
])

export function yorbaSite(id: string) {
  return sites.has(id)
}

function shutters(w: Wall, x: number, y: number, span: number, h: number, color: number) {
  for (const side of [-1, 1]) {
    const u = x + side * (span / 2 + 0.22)
    w.ledge(color, u, y + h / 2, 0.39, h, 0.14, 0.074)
    for (let i = 1; i < 10; i++) w.ledge(iron, u, y + h * i / 10, 0.36, 0.028, 0.056, 0.135)
  }
}

function dividedDrive(w: Wall, x: number, cut: number, reach: number, width: number, trim: number, fill: number) {
  approach(w, x, cut, reach, fill, width)
  const y = w.b.at(...point(w, x, 0))
  for (let i = 0; i <= 4; i++) w.ledge(trim, x, y + i * 0.575, width, 0.073, 0.06, 0.082)
  for (let j = 0; j <= 4; j++) w.ledge(trim, x + width * (j / 4 - 0.5), y + 1.15, 0.067, 2.3, 0.06, 0.082)
}

export function yorba(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot
  const site = sites.get(id)
  if (!site || site[0] !== p[0][0] || site[1] !== p.length) return
  const [, , edge, paint, eave, peak] = site
  const wall = (i: number) => new Wall(b, ...p[i], ...p[(i + 1) % p.length])
  const w = wall(edge), base = lot.base - 1.18, parts: Part[] = []
  const tile = 0x8d5041, grey = 0x56535a, blue = 0x506a81
  if (id === '0027381') {
    // White pickets run across the lawn. Access is from the garage side.
    const porch = panel(w, 4.62, w.len, -1.48)
    shell(b, parts, [p[0], p[1], p[2], p[3], point(w, 4.62, 0), point(w, 4.62, -1.48),
      point(w, w.len, -1.48), ...p.slice(5)], base, eave, paint)
    block(w, parts, 2.31, 4.62, 0, 11.7, eave, 43.87, paint)
    hip(w, 4.62, 11.7, 43.87, peak - 43.87, grey)
    parts.push(volume(w, 2.31, -4.2, 1.66, 4.61, 43.87, peak))
    hip(panel(w, 4.59, w.len, 0.16), w.len - 4.59, 7.87, eave, 0.87, grey)
    block(w, parts, 8.88, 5.26, 0, 1.48, base, 39.24, paint)
    block(w, parts, 8.13, 6.99, 0.09, 1.62, eave - 0.11, eave, ivory)
    entrance(porch, 0.83, 39.24, 1.82, near, access, 0xb4abab, ivory, 1.37)
    pickets(panel(w, 4.57, w.len + 2.72, 5.14), parts, near)
    pickets(new Wall(b, ...point(w, w.len + 2.72, 5.14), ...point(w, w.len + 2.72, -8.42)), parts, near)
    if (near) {
      dividedDrive(w, 2.31, 1.42, 10.44, 3.94, ivory, 0x50565a)
      windowPane(w, 2.31, 41.07, 1.86, 1.95, 3)
      shutters(w, 2.31, 41.07, 1.86, 1.95, ivory)
      windowPane(porch, 3.78, 39.92, 3.08, 1.82, 3)
      railing(w, 8.88, 39.24, 5.26, 0.03, ivory)
      for (const u of [6.25, 11.51]) w.ledge(ivory, u, 40.65, 0.11, 2.82, 0.11)
      windowPane(wall(6), 1.26, 39.81, 1.97, 1.69, 2)
      w.ledge(grey, 7.25, 42.94, 0.55, 0.68, 0.54, -3.08)
    }
  } else if (id === '0020967' || id === '0016855') {
    const east = id === '0020967', front = wall(1), drive = east ? w : wall(13)
    const trim = east ? 0x77675a : blue, top = east ? 43.06 : 43.11
    shell(b, parts, p, base, eave, paint)
    hip(front, front.len, 6.73, eave, 0.62, trim)
    block(drive, parts, drive.len / 2, drive.len, 0, 8, eave, top, paint)
    if (east) saddle(drive, parts, top, peak, 7.89, 0xa8997d, paint)
    else hip(drive, drive.len, 7.98, top, 0.32, trim)
    const rear = panel(front, -2.6, 7.01, -8.11)
    block(rear, parts, rear.len / 2, rear.len, 0, 8, eave, east ? 43.28 : 42.78, paint)
    if (!east) {
      const high = panel(front, -3.41, 6.81, -17.82)
      block(high, parts, high.len / 2, high.len, 0, 6.84, eave, peak, paint)
      entrance(wall(3), 1.02, 38.59, 1.87, near, access)
      block(wall(2), parts, 3.53, 0.81, 0.55, 0.68, base, 43.64, paint)
      block(wall(3), parts, 1.08, 2.19, 2.26, 2.38, 41.19, 41.41, blue)
    }
    if (near) {
      dividedDrive(drive, 1.91, 1.94, east ? 7.04 : 11.78, 2.58, east ? ivory : blue, 0xcfc7ba)
      windowPane(drive, 1.91, 40.34, 1.9, 2.04, 2, 0, trim)
      if (east) shutters(drive, 1.91, 40.34, 1.9, 2.04, 0xaf9a7f)
      const height = east ? 1.92 : 2.17, sill = eave - height - 0.51
      windowPane(front, 2.43, sill, 2.63, height, 3, 0, trim)
      if (!east) shutters(front, 2.43, sill, 2.63, height, 0x7d9db3)
      front.ledge(trim, 2.43, eave - 0.09, 4.95, 0.13, 0.23, 0.09)
      if (east) {
        for (const u of [6.72, 9.83]) windowPane(wall(4), u, 41.09, 0.81, 0.97, 1, 0, trim)
        drive.ledge(trim, 1.91, 40.26, 2.33, 0.14, 0.38, 0.17)
        shrub(front, front.len - 0.25, 0.52, 3.06)
      } else {
        windowPane(wall(2), 1.29, sill, 1.9, 1.81, 2, 0, trim)
        windowPane(rear, 8.17, 40.63, 1.02, 1.55, 1, 0, blue)
        wall(2).ledge(iron, 3.53, 43.68, 1, 0.11, 0.86, 0.23)
        for (let i = 0; i < 5; i++) shrub(front, 7.38, i * 0.86 - 0.67, 1.32)
      }
      for (const u of [0.67, 3.97]) shrub(front, u, 0.83, east ? 1.75 : 0.83)
    }
  } else if (id === '0020481') {
    const drive = wall(9), entry = panel(w, -2.83, 0, -1.93)
    shell(b, parts, p, base, eave, paint)
    saddle(w, parts, eave, peak, 7.94, tile, paint)
    saddle(entry, parts, eave, 43.82, 4.76, tile, paint)
    saddle(panel(drive, 0, drive.len - 2.77, 0), parts, eave, 43.43, 4.22, tile, paint, true)
    block(wall(2), parts, 1.86, 0.73, 0.43, 0.77, base, 44.35, paint)
    entrance(entry, 1.57, 39.61, 3.52, near, access, 0x926652, 0x57342a, 1.54)
    if (near) {
      approach(drive, 1.48, 1.47, 10.89, 0x8c6446, 2.52)
      arch(entry, 1.57, 39.61, 0.69, 1.84, 0.64, 0.029, paint, 0x43352f, true)
      arch(entry, 0.47, 40.19, 0.19, 0.96, 0.23, 0.055, paint, 0x65463a)
      roundel(entry, 1.6, 43.03, 0.17, 12, 0.14)
      for (const [face, u, span] of [[w, 2.41, 2.59], [drive, 1.47, 2.33]] as const) {
        windowPane(face, u, 40.01, span, 2.11, 3)
        railing(face, u, 39.98, span + 0.19, 0.26)
        face.ledge(0xd8cdc1, u, 42.2, span + 0.23, 0.09, 0.28, 0.13)
      }
      for (const s of [-1, 1]) {
        const end = w.pt(2.4 + s * 0.76, 43.31, 0.19)
        b.rod(0xd4c9bc, w.pt(2.4, 43.48, 0.19), end, 0.091)
        b.rod(0xd4c9bc, w.pt(2.4, 43.14, 0.19), end, 0.091)
      }
      windowPane(w, 2.41, 38.02, 0.54, 1.22, 1)
      shrub(drive, 2.99, 1.46, 2.68)
      for (let i = 0; i < 6; i++) shrub(w, 0.39 + 0.78 * i, 0.85, i === 5 ? 1.89 : 0.57)
    }
  } else if (id === '0030327') {
    // Two steep offset gables. The second slopes down past the door.
    const entry = wall(2), drive = wall(4)
    shell(b, parts, p, base, eave, paint)
    saddle(w, parts, eave, peak, 8.11, 0x69514b, paint)
    const tall = panel(entry, -4.12, entry.len, 0)
    saddle(tall, parts, eave, peak - 0.09, 5.82, 0x664c44, paint)
    block(drive, parts, drive.len / 2, drive.len, 0, 8.06, eave, 43.09, paint)
    saddle(panel(drive, -2.42, drive.len, 0), parts, 43.09, 45.31, 6.72, 0x6a4d42, paint, true)
    entrance(entry, 1.14, 39.01, 1.98, near, access, 0x9a9287, 0x553125, 1.46, ivory)
    const bow = projection(w, parts, 2.62, 3.21, 38.76, 41.94, paint)
    if (near) {
      approach(drive, 1.61, 1.91, 9.46, ivory, 2.54)
      windowPane(drive, 1.61, 40.71, 1.47, 1.67, 2)
      shutters(drive, 1.61, 40.71, 1.47, 1.67, ivory)
      railing(drive, 1.61, 40.52, 1.85, 0.22)
      for (let i = 0; i < 5; i++) windowPane(bow, 0.35 + i * 0.63, 38.93, 0.64, 2.76, 1)
      railing(bow, 1.61, 38.93, 3.11, 0.17)
      bow.ledge(ivory, 1.61, 41.83, 3.32, 0.19, 0.31, 0.14)
      w.face('flat', grey, 2.46, 42.81, 0.26, 0.79, 0.14)
      for (let i = 0; i <= 8; i++) w.ledge(ivory, 2.59, 42.84 + 0.09 * i, 0.34, 0.038, 0.05, 0.19)
      b.rod(ivory, tall.pt(tall.len / 2, peak, 0.19), tall.pt(tall.len, eave, 0.19), 0.17)
      b.rod(ivory, entry.pt(1.87, eave - 0.82, 0.14), entry.pt(entry.len, eave, 0.14), 0.13)
      for (const side of [-1, 1])
        b.rod(ivory, entry.pt(1.14, 41.25, 0.19), entry.pt(1.14 + side * 0.75, 40.77, 0.19), 0.14)
      for (let u = 0.08; u < entry.len; u += 0.78) {
        const h = (entry.len - u) * 2 * (peak - 0.09 - eave) / tall.len
        entry.ledge(ivory, u, 41.29 + h / 2, 0.13, h, 0.13, 0.142)
      }
      entry.ledge(ivory, 1.28, 41.28, 2.78, 0.17, 0.23, 0.14)
      for (const u of [0.39, 4.77]) shrub(w, u, 0.67, 1.74)
      shrub(entry, 2.68, 1.31, 1.53)
    }
  } else if (id === '0022175') {
    const brown = 0x75574c, drive = wall(13), end = wall(7)
    shell(b, parts, p, base, eave, paint)
    block(w, parts, 1.38, 14.26, -3.85, 7.93, eave, peak, paint)
    const bay = projection(w, parts, 2.57, 5.15, 41.08, 44.93, paint)
    const fence = panel(drive, -7.93, -0.23, 0.83)
    block(fence, parts, fence.len / 2, fence.len, 0, 0.18, base, 40.89, 0x753c39)
    if (near) {
      approach(drive, 3.72, 4.1, 4.29, 0xeee4d5, 2.71, true)
      windowPane(drive, 1.63, 42.09, 1.49, 1.91, 1, 0, brown)
      windowPane(drive, 4.74, 42.34, 1.91, 1.54, 2)
      windowPane(bay, 2.58, 41.62, 4.65, 2.32, 3, 0, brown)
      for (const x of [1.94, 4.38]) windowPane(w, x, 39.58, 1.02, 1.34, 1, 0, brown)
      windowPane(wall(5), 1.11, 42.03, 1.23, 1.78, 1, 0, brown)
      windowPane(end, 2.94, 42.04, 2.93, 1.86, 3, 0, brown)
      for (const x of [1.45, 5.12, 8.42]) windowPane(wall(12), x, 42.23, 1.73, 1.57, 2, 0, brown)
      drive.ledge(tile, 3.65, eave - 0.15, 5.76, 0.17, 0.18, 0.08)
      for (let u = 0.84; u < drive.len; u += 0.18)
        b.rod(tile, drive.pt(u, eave - 0.13, 0.17), drive.pt(u, eave + 0.15, -0.63), 0.14)
      for (let u = 0.1; u < fence.len; u += 0.18)
        fence.ledge(0x633330, u, 39.61, 0.048, 2.49, 0.042, 0.02)
      for (let i = 0; i < 8; i++) shrub(fence, 0.49 + i * 0.96, 0.54, 1.23)
      for (let i = 0; i < 6; i++) shrub(w, i * 0.81, 1.04, i ? 0.85 : 1.88)
    }
  } else {
    const drive = wall(7), entry = wall(5)
    shell(b, parts, p, base, eave, paint)
    saddle(panel(w, -0.89, 5.69, -0.73), parts, eave, 45.32, 5.81, grey, paint, true)
    saddle(w, parts, eave, 44.46, 1.81, grey, paint)
    hip(panel(drive, -3.69, drive.len, 0), drive.len + 3.69, 9.01, eave, peak - eave, grey)
    parts.push(volume(drive, -0.56, -3.24, 2.14, 3.01, eave, peak))
    const left = wall(11)
    block(left, parts, left.len - 1.13, 0.76, 0.14, 0.74, base, 45.56, 0x8a564c)
    entrance(entry, 0.8, 39.49, 2.27, near, access, 0x764435, 0x4e2e22, 1.36)
    block(entry, parts, 0.8, 1.61, 1.19, 1.22, 41.99, 42.18, ivory)
    if (near) {
      left.ledge(iron, left.len - 1.13, 45.53, 0.87, 0.11, 0.81, -0.22)
      approach(drive, 1.28, 1.67, 11.09, 0xb6ac9f, 2.26, true)
      windowPane(drive, 1.27, 40.95, 1.34, 1.66, 1)
      shutters(drive, 1.27, 40.95, 1.34, 1.66, slate)
      for (const x of [1.09, 2.3, 3.51]) {
        windowPane(w, x, 39.09, 1.07, 3.31, 1)
        for (let k = 1; k < 8; k++) w.ledge(ivory, x, 39.09 + k * 0.41, 1.07, 0.042, 0.05, 0.068)
        for (const s of [-1, 1]) w.ledge(ivory, x + s * 0.16, 40.75, 0.041, 3.28, 0.051, 0.065)
        w.ledge(0xb9b6aa, x, 38.62, 0.97, 0.46, 0.081, 0.04)
      }
      for (const u of [0.42, 1.69, 2.9, 4.18]) {
        w.ledge(ivory, u, 40.58, 0.18, 4.61, 0.28, 0.13)
        w.ledge(ivory, u, 42.91, 0.32, 0.17, 0.35, 0.19)
      }
      w.ledge(ivory, 2.3, eave, 4.64, 0.2, 0.39, 0.17)
      for (const u of [1.61, 2.94]) windowPane(wall(4), u, 39.32, 1.23, 2.47, 2)
      for (let i = 0; i < 6; i++) shrub(w, i * 0.84, 0.64, i === 5 ? 2.28 : 0.79)
    }
  }
  lot.top = peak
  return recordProfile(lot, parts)
}
