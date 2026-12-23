// Street-level observations and USGS roof checks for the blocks adjoining
// the Flood Mansion. Keep the existing projected walls on adjoining streets.
import { Batch, Wall, cell, roof, white, type Building, type Point } from './geometry'
import { arch, bay, bow, iron, ivory, point, railing, shrub, shell, volume, type Part } from './houseDetails'
import { sign } from './materials'
import { parked } from './parkedCar'
import type { Walker } from './physics'
import { recordProfile } from './surveyLevels'

const cream = 0xe2d0b9,
  dark = 0x292727,
  glass = 0xc5d4dc,
  brass = 0xb59559

function lights(w: Wall, u: number, y: number, width: number, height: number, count: number, trim = cream, out = 0) {
  const span = width / count
  w.ledge(trim, u, y + height / 2, width + 0.14, height + 0.2, 0.12, out + 0.05)
  for (let i = 0; i < count; i++) {
    w.face(
      'glass',
      glass,
      u - width / 2 + span * i + 0.035,
      y,
      span - 0.07,
      height,
      0.13 + out,
      cell(16 + (Math.floor(u * 10 + y + i) % 16)),
    )
  }
  w.ledge(trim, u, y - 0.091, width + 0.3, 0.13, 0.31, 0.14 + out)
}
function band(w: Wall, y: number, trim = cream) {
  w.ledge(trim, w.len / 2, y, w.len + 0.05, 0.18, 0.51, 0.13)
  w.ledge(trim, w.len / 2, y - 0.19, w.len, 0.21, 0.29, 0.07)
}

export function hood(w: Wall, u: number, y: number, width: number, depth: number, rise: number) {
  const x = w.pt(u, y, depth)
  const strip = (n: number, d: number) => {
    const a = (Math.PI * n) / 18
    return w.pt(u + width * 0.5 * Math.cos(a), y + rise * Math.sin(a), d)
  }
  for (let i = 0; i < 18; i++) {
    const l = strip(i, depth),
      r = strip(i + 1, depth)
    w.b.quad('flat', dark, strip(i, 0), strip(i + 1, 0), r, l)
    w.b.triangle('flat', 0x1e1c1d, x, l, r)
  }
  w.ledge(dark, u, y - 0.115, width, 0.24, depth, depth * 0.5)
  w.ledge(brass, u, y - 0.235, width, 0.034, 0.04, depth)
}

function screen(w: Wall, y: number, trim: number) {
  const n = Math.round(w.len / 0.29)
  for (let i = 0; i < n; i++) w.ledge(trim, (w.len * (i + 0.5)) / n, y + 0.36, i % 12 ? 0.127 : 0.42, 0.73, 0.27, 0.11)
  w.ledge(trim, w.len / 2, y + 0.77, w.len, 0.13, 0.4, 0.14)
}

function crockerGarage(b: Batch, world: Walker, lot: Building) {
  if (lot.id !== '0001900' || lot.p.length !== 4 || lot.p[2][0] !== -187.5) return false
  const { p, base, top } = lot
  const w = new Wall(b, ...p[2], ...p[3])
  const center = w.len / 2
  // Keep the drive mouths clear on both sides of the central planter.
  // The model stops inside the shaded first parking bay.
  const rear: Point[] = [p[0], p[1], point(w, 0, -8.35), point(w, w.len, -8.35)]
  world.wall(rear, base - 4, top)
  roof(b, p, top, 0x949496, 'roof')
  for (const i of [0, 1, 3]) {
    const wall = new Wall(b, ...p[i], ...p[(i + 1) % p.length])
    wall.face('flat', 0xa99a89, 0, base - 3, wall.len, top - base + 3, 0)
    for (let y = 75; y < 91; y += 3.09) {
      wall.face('flat', 0x393c3d, 0.54, y, wall.len - 1.08, 1.36, 0.04)
      for (let j = 2; j < wall.len; j += 4.35) wall.ledge(cream, j, y + 0.69, 0.45, 1.51, 0.17, 0.05)
    }
  }
  const soffit = 90.94
  w.ledge(0x1c1b1b, center, 87.2, w.len, 8, 0.23, -8.35)
  w.ledge(0x686260, center, soffit + 0.17, w.len, 0.34, 8.5, -4.17)
  w.ledge(0x53504d, center, 87.39, w.len, 0.78, 8.49, -4.26)
  world.box(...w.pt(center, 87.39, -4.26), w.len, 0.78, 8.49, w.yaw)
  for (const u of [0.26, w.len - 0.26]) {
    w.ledge(0x766e67, u, 88.72, 0.52, 4.55, 8.42, -4.18)
    world.box(...w.pt(u, 88.72, -4.18), 0.52, 4.55, 8.42, w.yaw)
  }
  for (const side of [-1, 1]) {
    const u = center + side * 2.06
    w.ledge(cream, u, 89.23, 0.61, 3.5, 0.77, -0.92)
    world.box(...w.pt(u, 89.23, -0.92), 0.61, 3.5, 0.77, w.yaw)
    for (const d of [2.36, 6.27]) {
      w.ledge(0xe1dfd3, center + side * 8.36, soffit - 0.03, 1.09, 0.06, 0.48, -d, 'unlit')
    }
    for (const offset of [-2.12, 2.12])
      w.ledge(0xe8b541, center + side * 8.36 + offset, 87.797, 0.1, 0.018, 7.74, -4.28)
  }
  w.ledge(0x958c84, center, 88.06, 7.72, 0.7, 1.49, -0.8)
  world.box(...w.pt(center, 88.06, -0.8), 7.72, 0.7, 1.49, w.yaw)
  for (let i = -4; i <= 4; i++) b.solid('crown', 0x405237, ...w.pt(center + i * 0.8, 88.62, -0.8), 1.48, 1.12, 1.13)
  const site = { w, lot, parts: [], near: true, owned: [] }
  for (const [u, color] of [
    [2.18, 0x7b7a79],
    [13.88, 0x394559],
    [17.48, 0x686d70],
  ]) {
    parked(site, u, -5.34, 87.81, color)
    world.box(...w.pt(u, 88.51, -5.34), 1.89, 1.39, 4.47, w.yaw)
  }
  w.face('flat', 0x18191e, 0, soffit, w.len, top - soffit, 0)
  w.ledge(cream, center, 91.48, w.len, 1.08, 0.58, 0.23)
  for (const y of [90.95, 91.99, 94.17]) w.ledge(0xcab79e, center, y, w.len, 0.09, 0.71, 0.29)
  for (let j = 0; j < 31; j++) w.ledge(cream, 0.43 + (j * (w.len - 0.86)) / 30, 93.15, 0.56, 2.33, 0.62, 0.3)
  w.ledge(cream, center, 94.36, w.len, 0.36, 0.94, 0.24)
  w.face(
    'label',
    white,
    center - 4.16,
    91.05,
    8.32,
    0.84,
    0.535,
    sign('CROCKER  GARAGE', '#d9c7b1', '#44352e', 'bold 79px Georgia'),
  )
  return true
}

function masonSide(w: Wall, top: number, world: Walker) {
  const pale = 0xe6cdb9
  w.face('flat', dark, 0, 80, w.len, 7.75, 0)
  w.face('flat', cream, 0, 87.75, w.len, 4.04, 0)
  w.face('flat', pale, 0, 91.79, w.len, top - 91.79, 0)
  for (let j = 0; j < 9; j++) w.ledge(0xb69981, w.len / 2, 87.86 + j * 0.46, w.len, 0.018, 0.037, 0.02)
  for (const y of [87.72, 91.6, top - 4.31, top - 0.14]) band(w, y)
  screen(w, 91.6, ivory)
  const parts: Part[] = []
  for (const u of [3.58, w.len / 2, w.len - 3.58]) {
    lights(w, u, 88.44, 3.46, 2.41, 3)
    const end = Math.abs(u - w.len / 2) > 3
    const faces = end ? bow(w, parts, u, 4.73, 92.45, top - 4.22, pale, 5) : [w]
    for (let j = 0; j < 5; j++) {
      const y = 93.12 + j * 3.73
      for (const f of faces) {
        if (end) lights(f, f.len / 2, y, f.len - 0.21, 2.31, 1)
        else lights(w, u, y, 3.43, 2.31, 3)
        if (end) railing(f, f.len / 2, y - 0.1, f.len, 0.34)
      }
    }
    lights(w, u, top - 3.34, 3.28, 2.28, 3)
  }
  for (const u of [2.49, 9.44, 11.09]) lights(w, u, 84.62, 1.22, 1.73, 1, dark)
  for (const [u, width] of [
    [4.2, 6],
    [14.18, 4.98],
  ]) {
    const y = w.b.at(...point(w, u, 0.67))
    w.ledge(cream, u, y - 0.44, width, 2.24, 0.86, 0.49)
    world.box(...w.pt(u, y - 0.44, 0.49), width, 2.24, 0.86, w.yaw)
    for (let i = 0; i < 6; i++) shrub(w, u + (width * (i - 2.5)) / 6, 0.42, 1.72)
  }
}

function door(w: Wall, u: number, grade: number, width: number, trim = iron) {
  w.ledge(trim, u, grade + 1.03, width + 0.14, 2.66, 0.14, 0.074)
  w.face('flat', 0x141414, u - width / 2, grade - 0.19, width, 2.45, 0.155)
  w.face('glass', 0x8a9298, u - width * 0.41, grade + 0.42, width * 0.82, 1.7, 0.162, cell(21))
  w.ledge(brass, u + 0.28, grade + 1.06, 0.038, 0.48, 0.08, 0.2)
}

// At 1130 Sacramento the survey traces the upper windows at sidewalk level.
// Carry only the four ground walls down, leaving room to reach all three doors.
function twinBays(b: Batch, world: Walker, lot: Building) {
  const p = [lot.p[0], lot.p[1], lot.p[2], lot.p[7]]
  const w = new Wall(b, ...p[2], ...p[3])
  const paint = 0xe7c992,
    mid = w.len / 2,
    top = 108.1
  const parts = recordProfile(lot, [])
  shell(b, parts, p, lot.base - 4, top, paint)
  world.wall(p, lot.base - 4, top)
  const pent = volume(w, mid, -7.55, 7.91, 5.69, top, 110.9)
  shell(b, parts, pent.p, top, pent.top, paint)
  world.wall(pent.p, top, pent.top)
  w.face('flat', dark, 0, 86, w.len, 2.57, 0.022)
  for (let i = 0; i < 10; i++) w.ledge(0xc09f78, mid, 88.71 + i * 0.5, w.len, 0.023, 0.04, 0.006)
  door(w, mid, 87.94, 1.58)
  hood(w, mid, 90.52, 2.23, 1.65, 1.02)
  w.face('label', white, mid - 0.39, 90.66, 0.78, 0.27, 1.66, sign('1130', '#242123', '#fff6db', 'bold 88px Georgia'))
  for (const side of [-1, 1]) {
    const u = mid + side * 2.25
    door(w, mid + side * 3.08, 87.91, 1.04)
    lights(w, u, 91.02, 2.36, 1.73, 2, iron)
    railing(w, u, 90.99, 2.46, 0.25)
    const faces = bay(
      w,
      [
        [u - 1.61, -0.03],
        [u - 0.7, 0.94],
        [u + 0.7, 0.94],
        [u + 1.61, -0.03],
      ],
      93.27,
      top,
      paint,
      parts,
    )
    for (const f of faces) {
      band(f, 93.5, paint)
      for (let j = 0; j < 5; j++) {
        const y = 93.95 + 2.79 * j
        lights(f, f.len / 2, y, f.len - 0.29, j === 4 ? 2.44 : 1.92, 1, iron)
        if (j === 0 || j === 4) railing(f, f.len / 2, y - 0.05, f.len, 0.22)
      }
      band(f, top, paint)
    }
  }
  band(w, 93.5, paint)
  band(w, top, paint)
}

function raisedRoof(
  w: Wall,
  world: Walker,
  lot: Building,
  width: number,
  depth: number,
  offset: number,
  top: number,
  paint: number,
) {
  const pent = volume(w, w.len / 2, -offset, width, depth, lot.top, top)
  const parts = recordProfile(lot, [lot])
  shell(w.b, parts, pent.p, lot.top, top, paint)
  world.wall(pent.p, lot.top, top)
  return parts
}

// Paired windows alternate with narrower sashes across the pink masonry front.
function sacramentoEntrance(w: Wall, lot: Building, world: Walker) {
  // The vehicle opening occupies the west end of the otherwise symmetric front.
  const mid = (w.len + 2.54) / 2,
    paint = 0xead1bf
  raisedRoof(w, world, lot, 24.1, 10.4, 5.87, 127.7, paint)
  w.face('flat', paint, 0, lot.base - 4, w.len, lot.top - lot.base + 4)
  for (const h of [95.34, 119.91, 124.56]) band(w, h, ivory)
  for (const side of [-1, 1]) {
    for (const [d, width, n] of [
      [0.81, 0.94, 1],
      [3.84, 2.12, 2],
      [6.45, 1, 1],
      [9.1, 2.17, 2],
      [13.39, 2.47, 3],
    ]) {
      for (let i = 0; i < 10; i++) {
        if (!i && (d < 1 || (side === -1 && d > 12))) continue
        lights(w, mid + side * d, 89.13 + i * 3.51, width, 1.89, n, cream)
      }
    }
    for (let i = 0; i < 13; i++) shrub(w, mid + side * (2.46 + 0.77 * i), 0.35, 0.74)
    w.ledge(cream, mid + side * 2.42, 94.7, 0.31, 1.3, 0.6, 0.24)
    w.ledge(dark, mid + side * 2.01, 90.07, 0.21, 0.78, 0.32, 0.25)
    w.b.rod(iron, w.pt(mid + side * 1.81, 90.63, 2.19), w.pt(mid + side * 1.81, 92.45, 0.05), 0.037)
  }
  w.ledge(ivory, mid, 95.55, 5.66, 0.38, 0.85, 0.39)
  screen(new Wall(w.b, ...point(w, mid - 2.7, 0.5), ...point(w, mid + 2.7, 0.5)), 95.66, ivory)
  w.face('flat', 0x363233, 0.84, 86, 2.54, 4.73, 0.05)
  arch(w, mid, 87.4, 1.44, 3.22, 1.32, 0.12, cream, 0x302522)
  door(w, mid, 87.57, 1.84)
  hood(w, mid, 90.46, 4.41, 2.2, 1.11)
  w.face(
    'label',
    white,
    mid - 1.41,
    90.39,
    2.82,
    0.28,
    2.22,
    sign('Eleven Hundred Sacramento Street', '#211e1f', '#daba76', 'italic 76px Georgia'),
  )
  for (let i = 0; i < 16; i++) {
    const pos = (n: number) =>
      w.pt(mid + 0.29 * Math.sin((n * Math.PI) / 8), 91.09 + 0.29 * Math.cos((n * Math.PI) / 8), 2.21)
    w.b.rod(brass, pos(i), pos(i + 1), 0.036)
  }
}

export function hillBuilding(b: Batch, world: Walker, lot: Building) {
  if (lot.id === '0060287' && lot.p.length === 8 && lot.p[2][0] === -200.56) {
    twinBays(b, world, lot)
    return true
  }
  if (lot.id === '0005574' && lot.p.length === 8 && lot.p[0][0] === -158.18) {
    malvina(b, world, lot)
    return true
  }
  return crockerGarage(b, world, lot)
}

export function hillFront(w: Wall, lot: Building, edge: number, world: Walker) {
  if (lot.id === '0006767' && lot.p.length === 10 && edge === 7 && w.x === -156.79) masonSide(w, lot.top, world)
  else if (lot.id === '0003003' && lot.p.length === 10 && edge === 0 && w.x === -191.13)
    sacramentoEntrance(w, lot, world)
  else if (lot.id === '0002932' && lot.p.length === 22 && edge === 20 && w.x === -224.83) whiteBows(w, lot, world)
  else if (lot.id === '0002467' && lot.p.length === 20 && edge === 16 && w.x === -105.86) {
    terrace(new Wall(w.b, lot.p[2][0], w.z, w.x, w.z), world)
    courtWall(w, lot)
  } else if (lot.id === '0002467' && lot.p.length === 20 && lot.p[16][0] === -105.86 && edge >= 2 && edge <= 15)
    courtWall(w, lot)
  else return false
  return true
}

// The neighboring white apartment block has a recessed entry between low
// garden walls. The central bow rises one floor above the flanking ones.
function whiteBows(w: Wall, lot: Building, world: Walker) {
  const mid = w.len / 2
  const parts = raisedRoof(w, world, lot, 13.8, 9.05, 12.12, 111, ivory)
  w.face('flat', ivory, 0, lot.base - 4, w.len, lot.top - lot.base + 4)
  arch(w, mid, 87.94, 0.98, 2.67, 0.94, 0.04, brass, dark)
  door(w, mid, 88.19, 1.49, brass)
  for (const side of [-1, 1]) {
    w.b.rod(brass, w.pt(mid, 90.63, 0.06), w.pt(mid + side * 0.64, 91.31, 0.06), 0.042)
    w.ledge(ivory, mid + side * 2.39, 99.68, 0.67, 23.2, 0.94, 0.43)
    const u = mid + side * 7.29
    const fence = new Wall(w.b, ...point(w, u - 4.77, 1.14), ...point(w, u + 4.77, 1.14))
    fence.ledge(ivory, 4.77, 88.14, 9.54, 1.46, 0.37)
    screen(fence, 88.87, ivory)
    world.box(...fence.pt(4.77, 88.56), 9.54, 2.27, 0.37, w.yaw)
    for (const v of [0.27, 4.77, 9.27]) {
      fence.ledge(ivory, v, 89, 0.53, 1.59, 0.62, 0.05)
      w.b.solid('ball', cream, ...fence.pt(v, 89.99, 0.06), 0.45, 0.45, 0.45)
    }
    for (const dx of [4.35, 9.06]) {
      lights(w, mid + side * dx, 89.68, 3.47, 1.89, 4, ivory)
    }
    for (let j = 0; j < 5; j++) lights(w, mid + side * 4.35, 92.78 + j * 3.06, 3.22, 2.25, 2, ivory)
  }
  for (const offset of [-8.74, 0, 8.74]) {
    const top = offset ? 108.12 : 111.05
    const faces = bow(w, parts, mid + offset, 4.21, 92.05, top, ivory, 5)
    for (const f of faces) {
      for (let j = 0; j < (offset ? 5 : 6); j++) lights(f, f.len / 2, 92.78 + j * 3.06, f.len - 0.13, 2.27, 1, ivory)
      band(f, top, ivory)
    }
  }
}

// The terrace is level while Sacramento falls away beneath it. Stop the
// player at the actual garden boundary instead of walking up a terrain ramp.
function terrace(w: Wall, world: Walker) {
  for (let j = 0; j < 32; j++) w.b.solid('crown', 0x425133, ...w.pt(j + 0.5, 88.08, -0.81), 1.66, 1.46, 1.35)
  for (let j = 0; j < 4; j++)
    w.b.solid('crown', 0x33442d, ...w.pt(w.len - 1.04 - j * 0.76, 89.18, -1.32), 1.94, 4.63 - j * 0.73, 1.84)
  const paint = 0xe3d3c4
  const u = w.len / 2
  w.ledge(paint, u, 83.81, w.len, 7.58, 0.45)
  world.box(...w.pt(u, 84.24), w.len, 8.48, 0.45, w.yaw)
  screen(w, 87.6, paint)
  for (let i = 0; i <= 8; i++) w.ledge(paint, (i * w.len) / 8, 87.95, 0.56, 0.88, 0.53, 0.03)
  w.ledge(paint, u, 88.46, w.len, 0.11, 0.62, 0.04)
}

function courtWall(w: Wall, lot: Building) {
  w.face('flat', 0xebd8bb, 0, lot.base - 4, w.len, lot.top - lot.base + 4)
  if (w.len < 2) return
  for (const h of [88.5, 99.5, 110.5, 121.5, lot.top - 0.31]) band(w, h, ivory)
  const count = Math.max(1, Math.round(w.len / 3))
  for (let i = 0; i < count; i++)
    for (let j = 0; j < 12; j++) {
      lights(w, ((i + 0.5) * w.len) / count, 89.56 + j * 3.46, 1.23, 1.85, 1, ivory)
    }
}

// Mason above Malvina. The survey ring captures the upper central bay.
// Set the entry into the main wall, clear of the curb on the steep grade.
function malvina(b: Batch, world: Walker, lot: Building) {
  const p = lot.p,
    paint = 0xd2ad96,
    sand = 0xe5c8b4,
    frame = 0x322e2c
  const w = new Wall(b, ...p[0], ...p[5]),
    mid = w.len / 2
  const parts = recordProfile(lot, [])
  const walls = [p[0], p[5], p[6], p[7]]
  shell(b, parts, walls, 69, 97.23, paint)
  world.wall(walls, 69, 97.23)
  const pent = volume(w, mid, -11.65, 12.3, 3.82, 97.23, 100.12)
  shell(b, parts, pent.p, 97.23, 100.12, paint)
  world.wall(pent.p, 97.23, 100.12)
  const light = (wall: Wall, x: number, y: number, span: number, height: number, n = 1) => {
    for (let j = 0; j < n; j++) {
      const l = x - span / 2 + (j * span) / n
      wall.face('flat', frame, l, y, span / n, height, 0.06)
      wall.face(
        'glass',
        0xc0ddf1,
        l + 0.079,
        y + 0.092,
        span / n - 0.158,
        height - 0.164,
        0.082,
        cell(16 + (Math.floor(y + x + j) % 8)),
      )
      wall.ledge(frame, l + span / n / 2, y + height * 0.49, span / n, 0.062, 0.082, 0.093)
    }
    wall.ledge(cream, x, y - 0.083, span + 0.23, 0.146, 0.31, 0.13)
  }
  for (const x of [mid - 6.69, mid, mid + 6.69]) {
    const faces = bay(
      w,
      [
        [x - 2.04, -0.03],
        [x - 2.04, 0.045],
        [x - 0.76, 0.96],
        [x + 0.76, 0.96],
        [x + 2.04, 0.045],
        [x + 2.04, -0.03],
      ],
      81.92,
      97.26,
      paint,
      parts,
    )
    for (const face of faces.slice(1, -1)) {
      for (let j = 0; j < 5; j++) light(face, face.len / 2, 82.57 + 2.96 * j, face.len - 0.37, 1.91)
      band(face, 96.82, sand)
    }
  }
  for (const y of [81.81, 96.82, 97.35]) {
    w.ledge(sand, mid, y, w.len + 0.26, 0.21, 1.63, 0.54)
    w.ledge(0xb58e74, mid, y - 0.16, w.len, 0.13, 1.49, 0.51)
  }
  for (const d of [-1, 1]) {
    const x = mid + 3.35 * d
    for (let j = 0; j < 5; j++) light(w, x, 82.57 + 2.96 * j, 1.26, 1.91)
    const u = mid + d * 6.36
    light(w, u, 78.89, 3.42, 2.17, 4)
    if (d === 1) light(w, u, 76.14, 3.42, 2.03, 4)
    light(w, x, 77.68, 1.07, 1.91)
    light(w, x, 80.02, 1.07, 1.22)
    const planter = mid + d * 2.69
    w.ledge(paint, planter, 77.05, 1.64, 2.03, 1.14, 0.59)
    w.ledge(sand, planter, 78.1, 1.72, 0.16, 1.19, 0.59)
    world.box(...w.pt(planter, 77.13, 0.59), 1.64, 2.12, 1.14, w.yaw)
    b.solid('crown', 0x44612d, ...w.pt(planter, 78.81, 0.69), 1.21, 1.47, 1.08)
    b.solid('crown', 0x63823a, ...w.pt(planter, 79.31, 0.69), 0.92, 1.21, 0.89)
    w.ledge(sand, mid + d * 1.55, 78.76, 1.26, 5.51, 0.8, 0.34)
    for (let i = 0; i < 8; i++) w.ledge(0xb59079, mid + d * 1.55, 77.26 + i * 0.52, 1.26, 0.027, 0.82, 0.36)
  }
  w.ledge(sand, mid, 81.21, 4.49, 0.37, 0.92, 0.41)
  arch(w, mid, 76.93, 1.05, 2.64, 1.08, 0.45, sand, 0x513b2c)
  arch(w, mid, 76.93, 0.89, 2.49, 0.95, 0.55, frame, 0x201d19)
  w.face('glass', 0x8b8370, mid - 0.74, 77.16, 1.48, 2.14, 0.61, cell(22))
  world.box(...w.pt(mid, 78.56, 0.31), 1.95, 3.41, 0.62, w.yaw)
  w.ledge(brass, mid + 0.56, 78.03, 0.047, 0.4, 0.08, 0.72)
  w.face('label', white, mid - 0.62, 79.39, 1.24, 0.58, 0.64, sign('1040', '#322419', '#f4dba1', 'italic 72px Georgia'))
  w.ledge(iron, mid - 1.33, 78.43, 0.34, 0.14, 0.07, 0.76)
  for (const i of [5, 6, 7]) {
    const side = new Wall(b, ...p[i], ...p[(i + 1) % 8])
    const n = Math.floor(side.len / 3.2)
    for (let j = 0; j < n; j++) {
      const x = ((j + 0.5) * side.len) / n
      for (let k = 0; k < 6; k++) light(side, x, 79.61 + 2.96 * k, 1.62, 1.86, 2)
    }
    band(side, 97.32, sand)
  }
}
