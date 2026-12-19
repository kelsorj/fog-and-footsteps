import { type Batch, type Building, Wall } from './geometry'
import {
  type Part, arch, bay, garage, hip, iron, ivory, panel, point, railing, ridge, roundel, shell, shrub, slate,
  stair, volume, windowPane,
} from './houseDetails'

// Paired houses facing 27th and 31st. The old wall photos spanned parcel
// boundaries. Anchor the doors, stairs and projecting rooms to separate lots.
// Roof levels relative to each base use 2023 USGS returns. Street details
// are estimates from the Mapillary views listed in the Rivera survey.
type Site = [firstX: number, vertices: number, start: number, end: number, drive: number, depth: number]
const sites = new Map<string, Site>([
  ['0071640', [-7757, 4, 2, 3, 3.61, 6.3]], // garage faces Rivera
  ['0082971', [-7753.94, 13, 8, 11, 3.65, 5.9]],
  ['0100596', [-7744.78, 6, 0, 1, 2.12, 8.3]],
  ['0099364', [-7745.95, 11, 0, 2, 3.19, 8.8]],
  ['0100798', [-7367.4, 8, 0, 1, 5.56, 6.3]],
  ['0091906', [-7368.14, 10, 0, 1, 5.33, 7.2]],
])

function site(lot: Building) {
  const s = sites.get(lot.id)
  if (s && lot.p[0]?.[0] === s[0] && lot.p.length === s[1]) return s
}

const terra = 0xaa5337
const wood = 0x673d2a

function siding(w: Wall, from: number, to: number, near: boolean) {
  if (!near) return
  for (let y = from; y < to; y += 0.2)
    w.face('flat', 0x928b80, 0, y, w.len, 0.017, 0.009)
}

function greenCorner(w: Wall, { p, base }: Building, parts: Part[], near: boolean) {
  const b = w.b, side = new Wall(b, ...p[1], ...p[2])
  const green = 0xb3b392, top = base + 6.22
  shell(b, parts, p, base - 2, top, green)
  hip(w, w.len, 5.3, top, 0.94, 0x7b7a72)
  const loft = volume(w, 5.35, -9.21, 4.58, 8.6, top, base + 8.37)
  shell(b, parts, loft.p, top, loft.top, green)
  const attic = panel(w, 3.06, 7.64, -4.91)
  ridge(attic, 0, attic.len, loft.top, base + 9.16, 8.6, 0x786f63, green, false, 0)
  windowPane(attic, 2.2, loft.top + 0.09, 0.87, 0.41, 1)
  const floor = base + 3.22
  siding(w, floor, top, near)
  const panes = bay(w, [[0.25, 0], [0.25, 0.89], [2.56, 0.89], [2.56, 0]], floor, top, green, parts)
  for (const f of panes) windowPane(f, f.len / 2, floor + 0.54, f.len - 0.11, 2.04, f === panes[1] ? 3 : 1)
  hip(panes[1], panes[1].len, 1.9, top, 0.53, 0x787872)
  windowPane(w, 5.89, floor + 0.06, 2.88, 2.46, 3)
  w.ledge(ivory, 5.89, floor, 3.12, 0.15, 0.84, 0.39)
  railing(w, 5.89, floor, 2.98, 0.78)
  if (near) for (const u of [4.86, 5.54, 6.22, 6.9]) for (const dx of [-0.31, 0.31])
    b.rod(ivory, w.pt(u, floor + 0.18, 0.82), w.pt(u + dx, floor + 0.73, 0.82), 0.031)
  for (const u of [1.29, 5.78]) windowPane(w, u, base + 1.22, 1.24, 1.4, 1)
  for (const u of [0.02, 2.83, 7.56]) shrub(w, u, 1.25, 2.92)
  const y = b.at(...point(side, 3.61, 0))
  garage(side, 3.61, y, 4.55, 0x646a58, false)
  windowPane(side, 2.2, floor + 0.68, 2.26, 1.64, 3)
  side.ledge(wood, 7.58, y + 1.16, 1.22, 2.44, 0.12, 0.08)
  arch(side, 7.58, y, 0.86, 2.1, 0.58, 0.17, ivory, wood)
  for (const u of [10.44, 15.44]) {
    const faces = bay(side, [[u - 1.64, 0], [u - 0.95, 0.67], [u + 0.95, 0.67], [u + 1.64, 0]],
      floor, top, green, parts)
    for (const f of faces) windowPane(f, f.len / 2, floor + 0.56, f.len - 0.15, 1.93, 1)
    windowPane(side, u, base + 1.18, 1.2, 1.23, 1)
    shrub(side, u - 1.7, 1, 2.74)
  }
}

function peach(w: Wall, { p, base }: Building, parts: Part[], near: boolean, drive: number) {
  const color = 0xf1d5c1, top = base + 6.29
  const b = w.b, y = b.at(...point(w, drive, 0))
  shell(b, parts, [...p.slice(0, 9), p[11], p[12]], base - 2, top, color)
  garage(w, drive, y, 2.59, 0xd0aa98, false)
  w.face('flat', 0xe3bca9, drive - 1.29, y - 0.21, 2.58, 2.42, 0.061)
  for (const u of [drive - 0.64, drive + 0.64]) {
    for (const s of [-1, 1]) for (const h of [-1, 1])
      b.rod(0x966e5b, w.pt(u + s * 0.42, y + 1.54, 0.08), w.pt(u, y + 1.54 + h * 0.43, 0.08), 0.038)
  }
  w.ledge(ivory, 0.71, y + 1.08, 0.85, 2.19, 0.11, 0.07)
  windowPane(w, 0.71, y + 1.18, 0.54, 0.76, 1, 0.15)
  roundel(w, 1.09, base + 4.58, 0.27, 18, 0.08)
  for (const h of [0, 0.53]) w.ledge(ivory, 1.09, base + 4.58, 0.58 - h, 0.05 + h, 0.06, 0.14)
  const face = bay(w, [[1.61, 0], [1.61, 0.84], [5.63, 0.84], [5.63, 0]], base + 2.7, top + 0.34, color, parts)[1]
  windowPane(face, 2, base + 3.5, 3.15, 1.94, 1, 0, wood)
  for (const h of [5.6, 6.48]) face.ledge(ivory, 2, base + h, 4, 0.16, 0.46, 0.19)
  const entry = new Wall(b, ...p[6], ...p[7])
  const grade = b.at(...point(entry, 0.89, 4.16))
  stair(entry, 0.89, grade, 1.46, base + 3 - grade, 0xb27a69, parts, near)
  windowPane(entry, 0.83, base + 3.82, 1.22, 1.56, 1, 0, wood)
  entry.ledge(ivory, 0.91, top - 0.18, 1.84, 0.24, 0.41, 0.16)
}

function clapboard(w: Wall, { p, base }: Building, parts: Part[], near: boolean, drive: number) {
  const b = w.b, color = 0xebe7de, top = base + 5.67
  shell(b, parts, p, base - 2, top, color)
  hip(w, w.len, 5.6, top, 0.8, 0x756c60)
  const y = b.at(...point(w, drive, 0))
  siding(w, y, top, near)
  garage(w, drive, y, 2.68, wood, false)
  const front = bay(w, [[0.11, 0], [0.11, 0.86], [4.13, 0.86], [4.13, 0]],
    base + 2.83, top, color, parts)[1]
  siding(front, base + 2.85, top, near)
  windowPane(front, 2.01, base + 3.02, 3.18, 2.04, 3, 0, iron)
  railing(front, 2.01, base + 2.89, 3.66, 0.23)
  front.ledge(0xa67850, 2, base + 2.81, 4.16, 0.2, 0.56, 0.12)
  const entrance = 6.62
  w.ledge(wood, entrance, y + 1.14, 1.12, 2.32, 0.13, 0.08)
  w.ledge(iron, entrance, y + 2.36, 1.52, 0.13, 0.56, 0.23)
  for (const u of [6.36, 6.88]) for (const h of [0.66, 1.65])
    w.ledge(0x89553c, u, y + h, 0.39, 0.8, 0.036, 0.15)
  const side = new Wall(b, ...p[3], ...p[4])
  siding(side, y, top, near)
  for (const u of [2.1, 7.67]) windowPane(side, u, base + 3.23, 1.76, 1.78, 2)
  for (const u of [0.8, 2, 3.2, 4.4]) shrub(side, u, 1.18, 2.87)
  shrub(w, 7.86, 0.82, 2.82)
  shrub(w, 4.83, 1, 0.71)
}

function blueBow(w: Wall, { p, base }: Building, parts: Part[], near: boolean, drive: number) {
  const b = w.b, blue = 0x899eb4, top = base + 5.57
  // The survey tip is over the driveway, not part of the ground floor.
  shell(b, parts, [p[0], ...p.slice(2)], base - 2, top, blue)
  const y = b.at(...point(w, drive, 0))
  garage(w, drive, y, 2.36, ivory, true)
  w.ledge(iron, drive, y + 1.13, 0.045, 2.23, 0.036, 0.08)
  const faces = bay(w, [[0.69, 0], [1.63, 0.52], [2.64, 0.84], [3.69, 0.84], [4.71, 0.53], [5.69, 0]],
    base + 2.49, top + 0.47, blue, parts)
  for (const f of faces) {
    const mid = f.len / 2
    arch(f, mid, base + 3.23, mid - 0.09, 1.46, 0.42, 0.045, 0xb3bcc0, 0x8497a6)
    windowPane(f, mid, base + 3.26, f.len - 0.11, 1.45, 1, 0.11)
    f.ledge(0xc6c9c6, mid, top + 0.48, f.len + 0.04, 0.095, 0.17, 0.04)
  }
  for (const u of [0.53, 5.84]) {
    w.ledge(terra, u, top - 0.1, 1.07, 0.27, 0.57, 0.21)
    if (near) for (let j = -3; j <= 3; j++)
      b.rod(terra, w.pt(u + 0.16 * j, top + 0.16), w.pt(u + 0.16 * j, top - 0.19, 0.53), 0.16)
    shrub(w, u + (u < 1 ? 0.54 : -0.61), 1, 1.28)
  }
  const entry = new Wall(b, ...p[3], ...p[4])
  const grade = b.at(...point(entry, 0.69, 3.64))
  stair(entry, 0.69, grade, 1.34, base + 2.7 - grade, 0xa18a7a, parts, near)
  entry.ledge(wood, 0.69, base + 3.79, 1.04, 2.19, 0.14, 0.08)
}

function rose(w: Wall, { p, base }: Building, parts: Part[], near: boolean, drive: number) {
  const b = w.b, color = 0xc6a6a1, top = base + 9.7
  const y = b.at(...point(w, drive, 0))
  const landing = y + 2.67
  shell(b, parts, p, base - 2, top, color)
  garage(w, drive, y, 2.71, 0x674e4e, true)
  for (const u of [0.69, 1.58, 2.43]) shrub(w, u, 5.65, 0.61)
  windowPane(w, 2.42, y + 0.98, 0.54, 1.11, 1, 0, iron)
  arch(w, 0.98, y - 0.21, 0.85, 1.97, 0.62, 0.06, 0x8c6a65, 0x221f24)
  if (near) for (let i = -5; i <= 5; i++)
    w.ledge(iron, 0.98 + i * 0.14, y + 1.04, 0.036, 2.33 - i * i * 0.019, 0.05, 0.11)
  w.ledge(color, 1.37, landing - 0.14, 2.74, 0.26, 0.94, 0.43)
  railing(w, 1.37, landing, 2.67, 0.85)
  windowPane(w, 1.56, landing + 0.26, 1.67, 1.61, 2, 0, iron)
  windowPane(w, 1.56, landing + 3.01, 1.67, 1.83, 2, 0, iron)
  const front = bay(w, [[2.67, 0], [2.67, 0.88], [4.06, 0.88], [4.06, 0.62],
    [7.48, 0.62], [7.48, 0]], landing - 0.23, top, color, parts)[3]
  windowPane(front, 1.68, landing + 0.64, 1.86, 1.62, 3, 0, iron)
  arch(front, 1.68, landing + 3.12, 0.91, 1.32, 0.71, 0.06, iron, slate)
  for (const x of [1.34, 2.02]) front.ledge(iron, x, landing + 4.03, 0.05, 1.91, 0.05, 0.11)
  front.ledge(iron, 1.68, landing + 4.44, 1.82, 0.06, 0.06, 0.11)
  hip(front, front.len, 2.25, top, 0.54, terra)
  hip(panel(w, 0, 3.94, 0.2), 3.94, 2.25, top, 0.52, terra)
}

function whiteArch(w: Wall, { p, base }: Building, parts: Part[], near: boolean, drive: number) {
  const b = w.b, color = 0xeaddca, top = base + 6.96
  shell(b, parts, p, base - 2, top, color)
  const y = b.at(...point(w, drive, 0)), landing = y + 2.61
  garage(w, drive, y, 2.73, 0x7e4537, false)
  const front = bay(w, [[3.65, 0], [3.65, 0.82], [7.46, 0.82], [7.46, 0]],
    landing - 0.22, top, color, parts)[1]
  ridge(front, 0, front.len, top, top + 0.89, 2.18, terra, color, false, 0)
  arch(front, 1.9, landing + 0.09, 1.24, 1.44, 1.36, 0.07, wood, slate, true)
  for (const x of [1.2, 2.6]) front.ledge(iron, x, landing + 1.16, 0.062, 2.06, 0.07, 0.17)
  front.ledge(iron, 1.9, landing + 2.22, 1.41, 0.06, 0.05, 0.17)
  const entry = panel(w, 0, 3.65, 0.9)
  entry.ledge(color, 1.82, landing - 0.12, 3.65, 0.23, 0.96, -0.45)
  railing(entry, 1.08, landing, 2.14, 0)
  const grade = b.at(...point(entry, 2.85, 3.64))
  stair(entry, 2.85, grade, 1.32, landing - grade, 0x958979, parts, near)
  windowPane(w, 1.04, landing + 0.68, 1.3, 1.62, 2, 0, iron)
  w.ledge(wood, 2.87, landing + 1.08, 1.09, 2.24, 0.13, 0.08)
  windowPane(w, 2.87, landing + 0.89, 0.78, 1.14, 2, 0.16, iron)
  if (near) for (const u of [0.56, 0.89, 1.22, 1.55])
    w.ledge(iron, u, landing + 1.51, 0.034, 1.71, 0.036, 0.16)
  hip(w, 2.36, 2.21, top, 0.43, terra)
  roundel(w, 2.9, top - 0.34, 0.19, 8, 0.09)
  const side = new Wall(b, ...p[1], ...p[2])
  for (const u of [1.08, 2.52]) arch(side, u, landing + 0.32, 0.49, 1.42, 0.62, 0.07, wood, slate)
  for (const u of [5.98, 11.52, 14.93]) windowPane(side, u, landing + 0.55, 0.76, 1.36, 1, 0, iron)
  const sideGrade = b.at(...point(side, 8.56, 0))
  garage(side, 8.56, sideGrade, 2.49, 0xbcb8ad, false)
  for (const u of [4.47, 11.77]) windowPane(side, u, sideGrade + 1.21, 1.09, 1.03, 2, 0, iron)
  const sideBay = bay(side, [[7.6, 0], [7.6, 0.42], [9.98, 0.42], [9.98, 0]],
    landing, landing + 2.16, color, parts)[1]
  windowPane(sideBay, 1.19, landing + 0.26, 1.96, 1.53, 2, 0, wood)
  hip(sideBay, sideBay.len, 1.62, landing + 2.16, 0.44, terra)
  side.ledge(0xb66b50, 4.53, base + 4.32, 0.93, 6.57, 0.37, 0.17)
  const brick = 0x934e3e, line = 5.21
  // The low wall stops on either side of the driveway and the stair.
  for (const u of [0.28, 1.79, 3.84, 7.19]) {
    const floor = b.at(...point(w, u, line))
    w.ledge(brick, u, floor + 0.55, 0.37, 1.39, 0.37, line)
    w.ledge(terra, u, floor + 1.29, 0.48, 0.12, 0.48, line)
    if (near) for (let j = 1; j <= 12; j++)
      w.ledge(0xc98f79, u, floor + j * 0.094, 0.378, 0.013, 0.378, line)
    parts.push(volume(w, u, line, 0.37, 0.37, floor - 0.15, floor + 1.34))
  }
  railing(w, 1.02, b.at(...point(w, 1.02, line)), 1.44, line)
  shrub(w, 0.86, 2.57, 1.21)
}

export function riveraCrossStreet(b: Batch, lot: Building, near: boolean) {
  const s = site(lot)
  if (!s) return
  const w = new Wall(b, ...lot.p[s[2]], ...lot.p[s[3]])
  const parts: Part[] = []
  switch (lot.id) {
    case '0071640': greenCorner(w, lot, parts, near); break
    case '0082971': peach(w, lot, parts, near, s[4]); break
    case '0100596': clapboard(w, lot, parts, near, s[4]); break
    case '0099364': blueBow(w, lot, parts, near, s[4]); break
    case '0100798': whiteArch(w, lot, parts, near, s[4]); break
    case '0091906': rose(w, lot, parts, near, s[4]); break
  }
  return parts
}

// The western pair on 31st belongs to tile -32, but the driveways are
// on -31. Paint by street edge, independent of which lot is loaded.
const approaches = [
  ['0071640', -7757.84, 3899.84, -7740.27, 3901.66],
  ['0082971', -7740.04, 3891.99, -7738.71, 3886.47],
  ['0100596', -7744.78, 3933.21, -7743.8, 3925.47],
  ['0099364', -7745.95, 3940.86, -7745.07, 3934.66],
  ['0100798', -7367.4, 3972.22, -7366.08, 3964.83],
  ['0091906', -7368.14, 3979.69, -7366.44, 3972.32],
] as const

export function riveraCrossPaving(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(-7366.08, 3964.83)
  g.rotate(Math.atan2(-1.86, -15.74))
  g.fillStyle = '#b6aca1'
  g.fillRect(7.02, 0, 3.08, 6.24)
  g.restore()
  for (const [id, x, z, x2, z2] of approaches) {
    const [, , , , u, depth] = sites.get(id)!
    const side = id === '0071640'
    const red = id === '0082971'
    const width = side ? 4.61 : 3.03
    g.save()
    g.translate(x, z)
    g.rotate(Math.atan2(z2 - z, x2 - x))
    g.fillStyle = red ? '#b36050' : '#b6aca1'
    g.fillRect(u - width / 2, -0.17, width, depth + 0.17)
    g.fillStyle = red ? '#8e413a' : '#928c82'
    for (let v = 1.54; v < depth; v += 1.54) g.fillRect(u - width / 2, v, width, 0.05)
    if (id === '0100596') {
      g.fillStyle = '#a66353'
      g.fillRect(5.97, 0, 1.32, depth)
    }
    if (red || id === '0099364') {
      g.fillStyle = '#85904f'
      for (const dx of [-2.62, 1.52]) g.fillRect(u + dx, 0, 1.1, depth)
    }
    g.restore()
  }
}

// The 2023 scan shows pavement at these positions. Preserve the separate
// canopy at -7736, 3936 on the grass between the two drives.
export function riveraTree(x: number, z: number) {
  return !((x === -7359.5 && z === 3972.5) || (x === -7736.2 && z === 3931.9) || (x === -7737 && z === 3945.3))
}
