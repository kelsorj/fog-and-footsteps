import { judahBell } from './judahBell'
import { judahClub } from './judahClub'
import { judahShops } from './judahShops'
import { Quaternion, Vector3, type MeshLambertMaterial } from 'three'
import type { Walker } from './physics'
import { Wall, type Batch, type Building, type Point } from './geometry'
import { arch, palm, windowPane, panel, point, ridge, shell, shrub, volume, type Part } from './houseDetails'
import { artwork, lettering } from './waterfrontGeometry'
import { recordProfile } from './surveyLevels'

type Owned = MeshLambertMaterial[]

// 3410–3420 share a parapet. The street rises almost 1.6 m across the
// three shopfronts, so each sill follows its own threshold.
function shops(b: Batch, lot: Building, near: boolean, owned: Owned) {
  const parts: Part[] = []
  const wall = new Wall(b, ...lot.p[3], ...lot.p[0])
  const width = wall.len / 3
  const top = 45.22
  shell(b, parts, lot.p, lot.base - 2, top, 0xddd5c3, 0x85817e)
  wall.ledge(0xdad2c6, wall.len / 2, 46.2, wall.len, 2, 0.33, -0.12)
  parts.push(volume(wall, wall.len / 2, -0.18, wall.len, 0.36, top, 47.2))
  for (let i = 0; i < 3; i++) {
    const left = i * width,
      center = left + width / 2
    const y = b.at(...point(wall, center, 0))
    const trim = [0xaf8059, 0x74b4a6, 0x292634][i]
    const sign = [0x99bddd, 0xeee1c7, 0x455b72][i]
    wall.face('flat', sign, left, 45.06, width, 2.14, 0.06)
    wall.ledge(0xe1dbce, center, 47.19, width, 0.095, 0.35, -0.07)
    wall.face('flat', trim, left + 0.14, y - 0.42, width - 0.28, 45.44 - y, 0.045)
    wall.face('flat', 0x1c2429, left + 0.25, y + 0.78, width - 0.5, 43.78 - y, 0.06)
    for (const side of [-1, 1]) {
      const mid = center + side * 2.25
      wall.face('flat', i === 2 ? 0x7c8082 : 0x31414b, mid - 1.17, y + 0.94, 2.34, 43.26 - y, 0.074)
      wall.ledge(trim, mid, y + 0.85, 2.45, 0.12, 0.25, 0.08)
      wall.ledge(trim, center + side * 0.455, (y + 43.56) / 2, 0.885, 43.56 - y, 0.09, 0.1)
      wall.face('flat', 0x27333d, center + side * 0.455 - 0.37, y + 0.27, 0.74, 43.45 - y - 0.27, 0.157)
      if (near) wall.ledge(0xc8b99a, center + side * 0.125, y + 1.15, 0.04, 0.44, 0.14, 0.19)
    }
    const canopy = i === 0 ? 0xe0c69b : 0x333036
    wall.ledge(canopy, center, 44.62, width - 0.04, 0.14, 1.56, 0.75)
    wall.ledge(canopy, center, 44.51, width - 0.04, 0.21, 0.065, 1.51)
    if (!near) continue
    if (i === 1) {
      for (let j = 0; j < 14; j++) {
        const x = left + 0.47 + j * 0.51
        const a = 43.46 + ((x - center) / 4) ** 2 * 0.8
        b.triangle(
          'flat',
          [0xcd9367, 0xbb6655, 0x71b4a9, 0xe3ca8a][j % 4],
          wall.pt(x - 0.18, a, 0.26),
          wall.pt(x, a - 0.35, 0.26),
          wall.pt(x + 0.18, a, 0.26),
        )
      }
    }
    if (typeof document === 'undefined') continue
    const key =
      i < 2
        ? lettering(
            b,
            'judah-' + i,
            i === 0 ? 'TAZAKI  SUSHI' : 'SUNSET CANTINA',
            i === 0 ? '#3c3750' : '#ac481b',
          )
        : artwork(b, 'judah-colour', 512, 128, (g) => {
            // The eastern bay has a painted panel instead of a projecting sign.
            g.fillStyle = '#657986'
            g.fillRect(0, 0, 512, 128)
            for (const [j, ink] of ['#ebaaa0', '#333747', '#b5b6ac', '#80586a'].entries()) {
              g.beginPath()
              g.lineWidth = 27
              g.strokeStyle = ink
              g.moveTo(-20, 46 + j * 20)
              g.bezierCurveTo(108, -88 + j * 45, 248, 185 - j * 19, 546, 26 + j * 29)
              g.stroke()
            }
          })
    owned.push(b.materials[key] as MeshLambertMaterial)
    wall.face(key, 0xffffff, left + 0.12, i === 2 ? 45.11 : 45.56, width - 0.24, i === 2 ? 2 : 1.21, 0.087)
  }
  return recordProfile(lot, parts)
}

// Centered on the top step. The front runs along Judah, roughly six
// degrees off the local grid. Heights are absolute 2023 USGS elevations.
const rose = 0xe1a497,
  cream = 0xf4dfbf,
  clay = 0x994831,
  iron = 0x302938
const door = 0x522a28
const axis: Point = [-5885.06, 2426.665]

function cross(w: Wall, x: number, z: number, y: number, size: number) {
  w.ledge(0xb89254, x, y + size / 2, 0.085 * size, size, 0.085 * size, z)
  w.ledge(0xb89254, x, y + 0.68 * size, 0.6 * size, 0.085 * size, 0.085 * size, z)
}

function roseWindow(w: Wall) {
  const center = 100.55
  const at = (r: number, i: number, d: number) => w.pt(7.5 + r * Math.cos(i), center + r * Math.sin(i), d)
  for (let i = 0; i < 48; i++) {
    const a = (Math.PI * i) / 24,
      b = a + Math.PI / 24
    w.b.triangle('flat', iron, at(0, 0, 0.08), at(3.85, a, 0.08), at(3.85, b, 0.08))
    for (const r of [0.55, 3.5, 3.94]) w.b.rod(cream, at(r, a, 0.19), at(r, b, 0.19), r > 3.9 ? 0.39 : 0.14)
    if (i % 4 !== 0) continue
    const c = a + Math.PI / 12
    w.b.rod(cream, at(0.47, a, 0.19), at(3.5, a, 0.19), 0.14)
    for (const side of [-1, 1]) {
      w.b.rod(cream, at(1.28, c, 0.17), at(2.76, c + (side * Math.PI) / 12, 0.17), 0.125)
      w.b.rod(cream, at(2.76, c + (side * Math.PI) / 12, 0.17), at(3.51, c, 0.17), 0.125)
    }
  }
}

function belfry(w: Wall, parts: Part[], side: number, near: boolean) {
  const x = 10.8 * side,
    z = -9.5
  const y = side === 1 ? 124.1 : 123.05
  const shaft = volume(w, x, z, 8, 8, 75, y)
  shell(w.b, parts, shaft.p, 75, y, rose, clay)
  const front = panel(w, x - 4, x + 4, z + 4)
  // Four-sided tile cap, with a separate cross above the peak.
  for (let i = 0; i < 4; i++) {
    const face = new Wall(w.b, ...shaft.p[i], ...shaft.p[(i + 1) % 4])
    w.b.triangle('flat', clay, face.pt(0, y), face.pt(8, y), w.pt(x, y + 3.65, z))
    for (const u of [0.56, 7.44]) face.ledge(0xeab59c, u, (y + 94) / 2, 1.13, y - 94, 0.24, 0.06)
    for (const h of [y - 11, y - 5.18, y - 0.43]) face.ledge(cream, 4, h, 8.41, 0.27, 0.42, 0.09)
    for (let j = 0; j < 3; j++) {
      const u = 2.28 + j * 1.72
      for (const [start, rise] of [
        [y - 10.83, 3.61],
        [y - 5, 2.08],
      ]) {
        if (near) arch(face, u, start, 0.69, rise, 0.74, 0.065, cream, iron)
        else face.face('flat', iron, u - 0.64, start, 1.28, rise + 0.59, 0.06)
      }
      if (near) face.ledge(cream, u, y - 1.28, 1.16, 0.48, 0.13, 0.09)
    }
    if (near)
      for (const u of [3.18, 4.82]) {
        arch(face, u, y - 16.1, 0.6, 2.36, 0.64, 0.075, cream, 0xb68674)
        for (let j = 0; j < 8; j++) face.ledge(cream, u, y - 16 + j * 0.3, 1.17, 0.13, 0.12, 0.13)
      }
  }
  front.ledge(cream, 4, y - 0.1, 8.45, 0.2, 0.42, 0.16)
  parts.push(volume(w, x, z, 4, 4, y, y + 3.65))
  cross(w, x, z, y + 3.55, 3.07)
  parts.push(volume(w, x, z, 0.48, 0.48, y + 3.55, y + 6.62))
}

type Access = { walker: Walker; colliders: ReturnType<Walker['box']>[] }
function portal(w: Wall, u: number, near: boolean, access?: Access) {
  const center = u === 0,
    half = center ? 3.66 : 2.5,
    floor = 82.96
  const at = panel(w, u - half, u + half, -3.52)
  const h = 88.76
  // Recessed semicircular tympanum and the bands of moulding around it.
  arch(at, half, h, half - 0.12, 0.44, half, 0.07, cream, 0xc89376)
  for (let j = 0; j < (near ? 4 : 1); j++) {
    const r = half + 0.05 + j * 0.18
    const p = (k: number) =>
      at.pt(
        half + Math.cos((Math.PI * k) / 24) * r,
        h + 0.43 + Math.sin((Math.PI * k) / 24) * r,
        0.13 + j * 0.08,
      )
    for (let k = 0; k < 24; k++) w.b.rod(j % 2 ? 0xd4ba97 : cream, p(k), p(k + 1), 0.205)
  }
  for (const offset of center ? [-0.93, 0.93] : [0]) {
    const x = half + offset
    arch(at, x, floor, center ? 0.87 : 1.25, 3.11, 1.14, 0.09, cream, door)
    if (near) {
      at.ledge(0x261921, x, floor + 1.65, 0.047, 3.3, 0.065, 0.12)
      for (const side of [-1, 1]) {
        at.ledge(0xbd9254, x + 0.14 * side, floor + 1.08, 0.048, 0.41, 0.09, 0.16)
        for (const a of [0.88, 2.31])
          at.face('flat', 0x6c342b, x + 0.42 * side - 0.31, floor + a - 0.56, 0.62, 1.12, 0.125)
      }
    }
  }
  for (const side of [-1, 1])
    for (let i = 0; i < 2; i++) {
      const x = half + side * (half - 0.24 + 0.42 * i)
      w.b.post(cream, ...at.pt(x, floor, 0.27), 4.51, 0.33)
      for (const y of [floor + 0.24, floor + 4.34]) at.ledge(0xe8cdad, x, y, 0.44, 0.41, 0.48, 0.25)
    }
  if (near)
    for (let i = -4; i <= 4; i++) {
      const x = half + i * 0.31
      at.ledge(cream, x, h + 0.71, 0.17, 1.4, 0.07, 0.17)
      w.b.solid('ball', cream, ...at.pt(x, h + 1.51, 0.17), 0.23, 0.25, 0.16)
    }
  // Use a continuous walking surface under the treads. A wall collider
  // lacks a top face and would leave the player between successive risers.
  const run = 3.93
  const foot = Math.min(...[-half, half].map((dx) => w.b.at(...point(w, u + dx, run - 3.52)))) - 0.08
  const count = Math.ceil((floor - foot) / 0.178)
  for (let j = 0; j < count; j++) {
    const depth = run / count,
      z = (j + 0.5) * depth
    const top = floor - ((floor - foot) * j) / count
    at.ledge(0xb5a692, half, (top + foot - 0.25) / 2, half * 2, top - foot + 0.25, depth, z)
    if (near) at.ledge(0xe8d9c5, half, top, half * 2, 0.024, 0.065, z + depth / 2)
  }
  if (access) {
    const rise = floor - foot
    const rot = new Quaternion()
      .setFromAxisAngle(new Vector3(0, 1, 0), at.yaw)
      .multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.atan2(rise, run)))
    const offset = new Vector3(0, -0.1, 0).applyQuaternion(rot)
    const [x, y, z] = at.pt(half, (floor + foot) / 2 + rise / count / 2, run / 2)
    access.colliders.push(
      access.walker.box(x + offset.x, y + offset.y, z + offset.z, 2 * half, 0.2, Math.hypot(rise, run), rot),
    )
  }
  for (const x of [0, 2 * half]) {
    at.b.rod(0x463f38, at.pt(x, floor + 0.93, 0), at.pt(x, foot + 1.08, run), 0.055)
    for (let j = 0; j <= 4; j++)
      at.b.post(0x463f38, ...at.pt(x, floor - ((floor - foot) * j) / 4, (run * j) / 4), 1.01, 0.047)
  }
}

function church(b: Batch, lot: Building, near: boolean, access?: Access) {
  const w = new Wall(b, ...axis, axis[0] + 0.9948, axis[1] + 0.102)
  const parts: Part[] = []
  function block(
    x1: number,
    x2: number,
    front: number,
    back: number,
    base: number,
    top: number,
    tint = rose,
  ) {
    const v = volume(w, (x1 + x2) / 2, (front + back) / 2, x2 - x1, front - back, base, top)
    shell(b, parts, v.p, base, top, tint, 0xb47756)
    return panel(w, x1, x2, front)
  }
  // Stepped wings, clerestory, transept and raised central crossing.
  block(-17.8, 16.5, -59.3, -74.6, 74, 88.2)
  block(-14, 14, -59.2, -70.5, 83, 94.7)
  block(-22.7, -18.6, -39, -55.3, 74, 93.75)
  block(-12.83, 12.83, -13.52, -60, 74, 94.85)
  const nave = block(-8.85, 8.85, -12.8, -72.4, 92, 101.85)
  ridge(nave, 0, nave.len, 101.85, 106.97, 59.65, clay, rose, false)
  parts.push(volume(w, 0, -42.6, 10, 59.6, 101.85, 106.97))
  const transept = block(-18.8, 18.8, -41.28, -59.43, 74, 101.8)
  ridge(transept, 0, transept.len, 101.8, 106.93, 18.15, clay, rose, true)
  parts.push(volume(w, 0, -50.36, 37.6, 10, 101.8, 106.93))
  b.solid('ball', 0xad6348, ...w.pt(0, 105, -50.4), 18, 13.5, 18)
  b.post(cream, ...w.pt(0, 111.6, -50.4), 1.85, 4.25)
  b.solid('spire', clay, ...w.pt(0, 114.02, -50.4), 4.75, 1.45, 4.75)
  cross(w, 0, -50.4, 114.6, 2.4)
  parts.push(volume(w, 0, -50.4, 15, 15, 102, 111.75), volume(w, 0, -50.4, 4.5, 4.5, 111, 117))
  for (const side of [-1, 1]) {
    const a = side * 12.83
    const flank = new Wall(
      b,
      ...point(w, a, side > 0 ? -13.6 : -41.28),
      ...point(w, a, side > 0 ? -41.28 : -13.6),
    )
    for (let i = 0; i < 5; i++) {
      const x = 2.84 + i * 5.48
      arch(flank, x, 85.1, 1.13, 5.38, 1.14, 0.09, cream, 0x633e3c)
      flank.ledge(0xeebaa4, x - 2.5, 86.6, 0.54, 15.8, 0.47, 0.12)
      if (near) flank.ledge(cream, x, 87.76, 0.09, 5.35, 0.17, 0.13)
    }
    const end = side * 18.8
    const wing = new Wall(
      b,
      ...point(w, end, side > 0 ? -41.28 : -59.43),
      ...point(w, end, side > 0 ? -59.43 : -41.28),
    )
    for (const u of [5.33, 9.12, 12.91]) arch(wing, u, 88.4, 1.44, 7.36, 1.56, 0.08, cream, iron)
    block(side > 0 ? 14.7 : -19.3, side > 0 ? 18.5 : -14.7, -5.65, -13.56, 75, 94.55, 0xe9b7a2)
    belfry(w, parts, side, near)
  }

  const front = block(-7.5, 7.5, -5.69, -13.59, 75, 109.38)
  ridge(front, 0, 15, 109.38, 111.38, 5.4, clay, rose, false)
  cross(w, 0, -6.2, 111.33, 3.48)
  parts.push(volume(w, 0, -7.1, 5, 3, 109.38, 114.81))
  roseWindow(front)
  for (const h of [105.02, 108.88]) front.ledge(cream, 7.5, h, 15, 0.21, 0.41, 0.12)
  for (let i = 0; i <= 10; i++) {
    const x = 0.55 + 1.39 * i
    front.ledge(cream, x, 106.99, 0.29, 3.72, 0.28, 0.16)
    if (near) for (const h of [105.35, 108.59]) front.ledge(cream, x, h, 0.53, 0.31, 0.48, 0.18)
  }
  arch(front, 7.5, 105.11, 0.88, 2.72, 0.82, 0.43, cream, 0x8e5740)
  front.ledge(cream, 7.5, 106.27, 0.57, 2.02, 0.14, 0.5)
  b.solid('ball', cream, ...front.pt(7.5, 107.55, 0.5), 0.54, 0.61, 0.41)

  const entry = block(-15, 15, -3.52, -5.75, 75, 94.14)
  entry.ledge(cream, 15, 94.03, 30.3, 0.33, 0.49, 0.13)
  for (const y of [87.16, 88.88]) entry.ledge(cream, 15, y, 30.16, 0.25, 0.56, 0.18)
  for (let i = 0; i < 60; i++) {
    const x = i * 0.5 + 0.25
    entry.ledge(cream, x, 88, 0.14, 1.54, 0.24, 0.24)
    if (near) b.solid('ball', cream, ...entry.pt(x, 88.48, 0.27), 0.35, 0.39, 0.27)
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++)
      arch(entry, 15 + side * (4.86 + i * 1.17), 83.85, 0.41, 2.5, 0.5, 0.07, cream, 0xb58069)
    if (near) for (let i = 0; i < 7; i++) shrub(w, side * (4.32 + i * 0.54), -0.65, 1.2)
  }
  ridge(panel(w, -4.07, 4.07, -3.51), 0, 8.14, 94.14, 96.52, 2.2, clay, rose, false)
  for (const u of [-10.78, 0, 10.78]) portal(w, u, near, access)
  if (near)
    for (const [x, z, h] of judahPalms) {
      const tree = new Wall(b, x, z, x + 1, z)
      palm(tree, 0, 0, h)
      const ground = b.at(x, z)
      parts.push(volume(tree, 0, 0, 0.4, 0.4, ground - 0.15, ground + h))
    }
  return recordProfile(lot, parts)
}

// The four surveyed trunks in front of the portals are palms. Keep the
// locations from the street-tree bake and replace only their crowns.
const judahPalms = [
  [-5870.3, 2431.3, 11.8],
  [-5877.9, 2430.7, 6.64],
  [-5890.1, 2429.5, 10.2],
  [-5896.5, 2428.6, 8.74],
]
export function judahPalm(x: number, z: number) {
  return judahPalms.some(([u, v]) => x === u && z === v)
}

function corner(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const top = 96.7,
    red = 0x83453b
  shell(b, parts, lot.p, 84.6, top, 0xeee7db, 0x9b9389)
  const front = new Wall(b, ...lot.p[5], ...lot.p[0])
  const side = new Wall(b, ...lot.p[0], ...lot.p[1])
  for (const w of [front, side]) {
    w.ledge(red, w.len / 2, 96.56, w.len + 0.18, 0.29, 0.26, 0.065)
    w.ledge(red, w.len / 2, 93.11, w.len + 0.22, 0.17, 0.34, 0.12)
    const n = w === front ? 3 : 5
    for (let j = 0; j < n; j++) {
      const x = ((j + 0.5) * w.len) / n
      windowPane(w, x, 93.33, j % 2 ? 1.05 : 2.09, 1.84, j % 2 ? 1 : 2, 0, red)
      if (near) w.ledge(red, x, 95.22, j % 2 ? 1.23 : 2.31, 0.12, 0.17, 0.085)
    }
    const left = w === front ? 7.68 : 0.12,
      span = w === front ? w.len - 7.8 : 7.36
    w.face('flat', 0x283639, left, 87.62, span, 3.77, 0.04)
    for (let j = 0; j <= 4; j++) w.ledge(0x785848, left + (j * span) / 4, 89.51, 0.105, 3.8, 0.14, 0.12)
    w.ledge(0x43352e, left + span / 2, 91.68, span + 0.24, 0.65, 0.28, 0.14)
    w.ledge(0xb57c63, left + span / 2, 88.11, span, 0.61, 0.15, 0.08)
  }
  if (near) {
    front.ledge(0xe4dacd, 1.11, 89.14, 1.09, 2.64, 0.08, 0.05)
    for (let j = 0; j < 5; j++) front.ledge(0x806663, 1.36, 91.38 + j * 0.08, 1.38, 0.047, 0.08, 0.05)
  }
  return recordProfile(lot, parts)
}

export function judahBuilding(b: Batch, lot: Building, near: boolean, owned: Owned, access?: Access) {
  if (lot.id === '0005372' && lot.p.length === 18 && lot.p[0][0] === -8707.71) return judahBell(b, lot, near)
  if (lot.id === '0000934' && lot.p.length === 45 && lot.p[0][0] === -5860.92)
    return church(b, lot, near, access)
  if (lot.id === '0007718' && lot.p.length === 4 && lot.p[0][0] === -8330.07)
    return shops(b, lot, near, owned)
  if (lot.id === '0014899' && lot.p.length === 6 && lot.p[0][0] === -5507.56) return corner(b, lot, near)
  return judahShops(b, lot, near, owned) ?? judahClub(b, lot, near, owned)
}
