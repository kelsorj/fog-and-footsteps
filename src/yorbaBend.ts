import { type Batch, type Building, Wall } from './geometry'
import { arch, hip, iron, ivory, panel, point, railing, roundel, shell, shrub, windowPane, volume, type Part } from './houseDetails'
import { approach, entrance, saddle } from './escondido'
import { block, gate, projection, stoop } from './surveyDetails'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

// Between 35th and 36th. The two attached pairs face Yorba. Three
// corner drives turn onto the avenues, two opposite their front doors.
type Site = [anchor: number, vertices: number, edge: number, color: number, eave: number, peak: number]
const sites = new Map<string, Site>([
  ['0029127', [-8266.68, 14, 3, 0xabb2c3, 42.34, 43.56]],
  ['0067118', [-8272.39, 6, 2, 0xb96249, 40.16, 41.56]],
  ['0055932', [-8296.6, 4, 3, 0xe0cfa0, 37.62, 39.24]],
  ['0063520', [-8281.74, 4, 3, 0xc5b995, 39.12, 41.34]],
  ['0055178', [-8250.35, 12, 7, 0x9f9386, 41.83, 43.5]],
  ['0053580', [-8301.35, 11, 1, 0xbeb8a9, 37.33, 38.91]],
  ['0065227', [-8291.73, 4, 3, 0x556b88, 40.15, 40.59]],
  ['0067824', [-8276.46, 4, 0, 0xe6bb60, 40.58, 41.48]],
])
export function yorbaBendSite(id: string) {
  return sites.has(id)
}

const tile = 0x9c5542, slate = 0x5a5555
function shutter(w: Wall, x: number, y: number, width: number, height: number, trim = ivory) {
  windowPane(w, x, y, width, height, 2)
  for (const dir of [-1, 1]) {
    const u = x + dir * (width / 2 + 0.29)
    w.ledge(trim, u, y + height / 2, 0.54, height, 0.11, 0.071)
    for (let j = 1; j < 9; j++)
      w.ledge(trim, u, y + height * j / 9, 0.51, 0.041, 0.058, 0.15)
  }
}

function grille(w: Wall, u: number, width: number, curved: boolean, trim = iron) {
  const y = w.b.at(...point(w, u, 0))
  if (!curved) return gate(w, u, width, trim, true)
  arch(w, u, y - 0.09, width / 2, 1.83, 0.53, 0.06, trim, 0x332c29)
  for (let i = -5; i <= 5; i++) {
    const h = 1.8 + 0.52 * Math.sqrt(1 - (i / 5.5) ** 2)
    w.ledge(trim, u + width * i / 11, y + h / 2, 0.033, h, 0.04, 0.17)
  }
  for (const h of [0.27, 1, 1.67]) w.ledge(trim, u, y + h, width, 0.04, 0.04, 0.18)
}

function attached(w: Wall, lot: Building, parts: Part[], paint: number, eave: number, peak: number, near: boolean) {
  const blue = lot.id === '0065227', yellow = lot.id === '0067824'
  const orange = lot.id === '0067118'
  const base = lot.base - 1.07
  shell(w.b, parts, lot.p, base, eave, paint)
  if (orange) {
    const wing = new Wall(w.b, ...lot.p[4], ...lot.p[5])
    const garage = panel(w, 0, 3.73, 0)
    saddle(garage, parts, eave, peak, 7.2, tile, paint)
    block(wing, parts, wing.len / 2, wing.len, 0.1, 5.67, 37.19, eave, 0x949558)
    if (!near) return
    approach(w, 1.8, 1.6, 8.16, 0xb07443, 2.68, true)
    windowPane(w, 1.83, 37.88, 2.11, 1.62, 3)
    w.ledge(paint, 0.34, 39.77, 0.57, 2.96, 0.46, 0.16)
    shutter(panel(wing, 0, wing.len, 0.1), 1.91, 38.13, 1.58, 1.61, 0xb76647)
    wing.ledge(tile, wing.len / 2, eave, wing.len + 0.16, 0.15, 0.47, 0.21)
    grille(wing, 2.1, 1.77, true)
    windowPane(wing, 0.56, 35.37, 0.45, 1.47, 1)
    const side = new Wall(w.b, ...lot.p[5], ...lot.p[0])
    side.face('flat', 0x949558, 0, 37.19, side.len, eave - 37.19, 0.035)
    for (const u of [5.22, 13.14, 16.16]) windowPane(side, u, 38.27, 1.3, 1.04, 2, 0.05)
    for (const u of [0.12, 3.49]) shrub(wing, u, 1.21, 0.94)
  } else if (!blue && !yellow) {
    saddle(w, parts, eave, peak, 7.47, tile, paint)
    const wing = projection(w, parts, 1.87, 3.72, 35.98, eave - 0.13, paint)
    saddle(wing, parts, eave - 0.13, 40.28, 2.75, tile, paint)
    if (!near) return
    approach(w, 5.79, 4.67, 9.37, 0xe6e2cd, 2.84, true)
    grille(w, 1.93, 1.57, true, 0xcac4b6)
    roundel(w, 0.57, 34.89, 0.32, 8, 0.12)
    windowPane(wing, 1.77, 36.85, 1.38, 1.78, 2)
    windowPane(w, 5.23, 36.63, 2.37, 2.19, 3)
    roundel(wing, 1.84, 39.54, 0.29, 16, 0.12)
    roundel(w, 4.09, 40.12, 0.36, 16, 0.12)
    railing(w, 5.33, 36.4, 3.06, 0.74, 0x573c34)
    w.ledge(0x988875, 5.33, 36.37, 3.13, 0.19, 0.84, 0.37)
  } else {
    const u = blue ? 5.75 : 1.75, drive = blue ? 2.32 : 5.7
    const wing = projection(w, parts, u, 3.57, eave - 3.01, blue ? peak : eave, paint)
    if (yellow) {
      hip(w, w.len, 6.8, eave, peak - eave, tile)
      parts.push(volume(w, 3.83, -2.61, 1.37, 1.72, eave, peak))
    }
    if (!near) return
    approach(w, drive, blue ? 2.7 : 4.74, blue ? 5.42 : 5.9, blue ? 0x455674 : ivory, 2.66, true)
    grille(w, u, 1.58, yellow)
    windowPane(wing, 1.78, eave - 2.3, 2.04, 1.72, 3)
    windowPane(w, drive, eave - 2.32, 2.14, blue ? 1.53 : 1.91, 3)
    if (yellow) {
      for (const dir of [-1, 1]) wing.ledge(ivory, 1.78 + dir * 1.27, 39.11, 0.44, 1.72, 0.13, 0.08)
      railing(w, drive, 38.15, 2.29, 0.29, ivory)
    }
    wing.ledge(blue ? 0x455674 : tile, 1.78, blue ? peak - 0.16 : eave, wing.len, 0.13, 0.19, 0.12)
    for (const x of blue ? [0.44, 4.29, 7.22] : [0.63, 1.67, 2.71])
      shrub(w, x, blue ? 1.27 : 2.43, blue ? 1.98 : 0.61)
  }
}

function brickFence(w: Wall, count: number, parts: Part[], near: boolean) {
  const y = w.b.at(...point(w, w.len / 2, 0)), brick = 0x89463a
  parts.push(volume(w, w.len / 2, 0, w.len, 0.21, y - 0.64, y + 1.01))
  w.ledge(brick, w.len / 2, y - 0.15, w.len, 0.62, 0.23)
  if (near) railing(w, w.len / 2, y + 0.16, w.len, 0)
  for (let k = 0; k <= count; k++) {
    const x = w.len * k / count
    w.ledge(brick, x, y + 0.35, 0.36, 1.62, 0.36)
    if (near) w.ledge(0xa97360, x, y + 1.16, 0.46, 0.11, 0.46)
  }
}

export function yorbaBend(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot, site = sites.get(id)
  if (!site || site[0] !== p[0][0] || site[1] !== p.length) return
  const [, , edge, paint, eave, peak] = site
  const wall = (i: number) => new Wall(b, ...p[i], ...p[(i + 1) % p.length])
  const w = wall(edge), parts: Part[] = [], base = lot.base - 1.07
  if (id === '0029127') {
    const steps = wall(4), drive = wall(12), room = wall(7)
    shell(b, parts, p, base, eave, paint)
    saddle(panel(w, 0, 6.65, 0), parts, eave, peak, 6.97, slate, paint)
    saddle(drive, parts, eave, 43.46, 5.34, slate, paint)
    hip(room, room.len, 4.37, eave, 0.62, slate)
    entrance(steps, 1.19, 39.19, 3.02, near, access, 0x9a473a, 0x594035, 1.19)
    steps.ledge(0x9a473a, 1.19, 36.56, 1.19, 1.46, 1.1, 0.55)
    // Leave the gate opposite the foot of the stairs clear.
    brickFence(panel(w, -2.7, 12.09, 2.91), 5, parts, near)
    brickFence(panel(w, 14.2, 21.88, 2.91), 3, parts, near)
    brickFence(new Wall(b, ...point(w, 21.88, 2.91), ...point(drive, -0.51, 3.69)), 3, parts, near)
    if (near) {
      approach(drive, 1.94, 1.9, 8.41, ivory, 2.69, true)
      windowPane(drive, 1.98, 40.01, 1.64, 1.97, 2)
      railing(drive, 1.98, 39.94, 1.78, 0.25)
      for (const u of [0.87, 5.26, 7.57]) windowPane(w, u, u < 2 ? 39.9 : 40.32, 1.37, 1.51, 2)
      windowPane(wall(5), 1.04, 39.55, 1.21, 2.07, 2)
      windowPane(room, 1.43, 39.54, 2.71, 2.16, 2)
      for (const u of [2.97, 3.42]) wall(5).ledge(paint, u, 39.46, 0.78, 7.67, 0.42, 0.11)
      wall(5).ledge(ivory, 3.19, 43.14, 1.43, 0.15, 0.62, 0.16)
      for (let j = 0; j < 8; j++) shrub(w, 0.38 + 1.09 * j, 1.08, 0.72)
      shrub(room, 3.21, 1.49, 2.13)
      b.post(0x6f5846, ...room.pt(0.26, 36.61, 1.45), 3.38, 0.17)
      b.solid('crown', 0x713f36, ...room.pt(0.26, 40.02, 1.45), 1.92, 1.91, 1.93)
    }
  } else if (id === '0055932') {
    const drive = wall(2), porch = panel(drive, 4.06, drive.len, -1.3)
    const inner = point(w, 7.36, -2.29)
    // Lower gallery is open along Yorba, behind the shrubs.
    shell(b, parts, [p[0], p[1], p[2], point(drive, 4.06, 0), point(drive, 4.06, -1.3),
      point(drive, 5.73, -1.3), point(w, 1.32, -2.29), inner, point(w, 7.36, 0)], base, 34.47, paint)
    shell(b, parts, p, 34.47, eave, paint)
    hip(w, w.len, 7.83, eave, peak - eave, 0x855e4c)
    parts.push(volume(w, 8.87, -3.1, 9.99, 1.73, eave, peak))
    block(w, parts, 4.01, 0.23, 0, 0.25, base, 34.47, paint)
    block(w, parts, 3.67, 7.35, 0, 0.17, base, 32.39, paint)
    if (near) {
      approach(drive, 2.08, 1.84, 7.31, 0xb2a8a0, 2.38, true)
      grille(porch, 0.81, 1.46, true)
      windowPane(drive, 2.05, 35.07, 2.17, 2.15, 2)
      railing(drive, 2.05, 35.03, 2.57, 0.39)
      drive.ledge(paint, 2.05, 34.99, 2.79, 0.13, 0.51, 0.22)
      arch(drive, 2.05, eave, 1.21, 0, 0.37, 0.16, ivory, paint)
      windowPane(drive, 6.75, 35.48, 1.93, 1.88, 2)
      railing(w, 3.66, 32.31, 7.3, 0.05)
      windowPane(w, 1.14, 35.36, 1.76, 1.89, 2)
      shutter(w, 5.51, 35.58, 1.49, 1.72)
      windowPane(w, 8.09, 36.08, 1.01, 1.28, 1)
      w.face('flat', iron, 8.79, 34.84, 1.32, 2.48, 0.07)
      for (let i = 0; i < 6; i++) w.ledge(ivory, 8.91 + 0.21 * i, 36.1, 0.03, 2.42, 0.04, 0.14)
      shutter(w, 10.99, 35.33, 1.21, 1.7)
      windowPane(w, 11.31, 32.61, 0.84, 1.32, 1)
      for (const x of [14.27, 17.34]) windowPane(w, x, 36.16, x < 16 ? 0.7 : 1.68, 0.77, 1)
      for (const [x, h] of [[0.84, 3.05], [4.21, 1.86], [6.58, 4.34], [9.19, 3.51], [14.51, 3.46], [17.71, 4.1]])
        shrub(w, x, 1.22, h)
    }
  } else if (id === '0055178') {
    const drive = wall(4), door = wall(9), bay = wall(11)
    shell(b, parts, p, base, eave, paint)
    saddle(w, parts, eave, peak, 5.12, slate, paint)
    hip(panel(drive, -8.47, 5.61, 0), 14.08, 7.43, eave, 1.18, slate)
    hip(bay, bay.len, 5.12, eave, 0.79, slate)
    block(door, parts, 1.04, 2.18, 1.21, 1.28, 41.26, eave, paint)
    entrance(door, 1.04, 38.83, 2.71, near, access, 0x897465, 0x3b322e, 1.26)
    if (near) {
      approach(drive, 2.79, 2.27, 8.43, 0x746859, 4.71, true)
      windowPane(w, 2.33, 38.98, 2.76, 2.31, 3)
      for (const pos of [0.31, 4.29])
        for (let i = 0; i < 11; i++) w.ledge(0x786d60, pos, 36.54 + 0.47 * i, 0.59, 0.04, 0.07, 0.06)
      shutter(bay, 1.98, 39, 1.55, 1.96, 0x57524d)
      windowPane(wall(0), 2.17, 39.15, 1.98, 1.81, 2)
      windowPane(wall(2), 2.38, 39.44, 1.9, 1.48, 2)
      shutter(drive, 3.96, 39.29, 1.52, 1.93, iron)
      for (const u of [0.31, 4.29]) shrub(w, u, 1.33, 2.26)
      for (const u of [0.31, 5.41]) shrub(drive, u, 1.19, 2.27)
    }
  } else if (id === '0053580') {
    const turn = w.len + 0.58
    const steps = new Wall(b, ...point(w, turn, 1.66), ...point(w, turn, 0.35))
    const porch = panel(w, w.len, w.len + 2.26, 0)
    shell(b, parts, p, base, eave, paint)
    block(w, parts, turn + 0.51, 2.18, 0, 1.72, base, eave, paint)
    block(w, parts, turn + 0.54, 2.37, 1.76, 1.81, 36.88, eave, paint)
    hip(w, w.len, 6.17, eave, peak - eave, slate)
    hip(wall(3), wall(3).len, 6.71, eave, 1.07, slate)
    parts.push(volume(w, 4.72, -2.56, 3.45, 1.53, eave, peak))
    stoop(steps, 0.655, 1.31, 34.42, 3.04, near, access, 0x914a37)
    if (near) {
      porch.face('flat', 0x53392e, 0.58, 34.42, 1.09, 2.25, 0.05)
      shutter(w, 2.46, 34.72, 1.97, 1.77)
      windowPane(w, 8.04, 34.59, 2.12, 2.07, 2)
      shutter(wall(3), 3.15, 34.7, 2.74, 1.96)
      windowPane(wall(5), 1.82, 34.64, 2.21, 1.87, 2)
      const foot = b.at(...point(steps, 0, 4.14))
      b.rod(iron, steps.pt(0, 35.37, 1.1), steps.pt(0, foot + 0.95, 4.14), 0.061)
      steps.ledge(0x914a37, 0.655, 31.96, 1.31, 1.11, 1.1, 0.55)
      railing(steps, 0.64, 34.42, 1.25, 0.04)
      for (let i = 0; i <= 10; i++)
        b.post(iron, ...steps.pt(0, 34.42 + (foot - 34.42) * i / 10, 1.1 + 0.304 * i), 0.96, 0.05)
      for (let i = 0; i <= 13; i++) shrub(w, 0.33 + i * 0.92, 2.69, 0.77)
      for (const i of [0.57, 2.88]) shrub(wall(5), i, 0.89, 1.77)
    }
  } else attached(w, lot, parts, paint, eave, peak, near)
  lot.top = peak
  return recordProfile(lot, parts)
}
