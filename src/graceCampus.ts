// Grace Cathedral and the connected institutional buildings north of the plaza.
import { Batch, Wall, cell, type Building, type Point } from './geometry'
import { arch, iron, point, ridge, roundel, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'
import type { Walker } from './physics'

const stone = 0xcbbfae,
  trim = 0xe0d5bf,
  dark = 0x484743,
  slate = 0x4c5056
function arcade(b: Batch, world: Walker) {
  // This is an open public passage at 1231 Sacramento, under the upper rooms.
  const w = new Wall(b, -337.51, -94.66, -352.74, -94.64)
  const center = w.len / 2
  for (let j = 0; j < 2; j++) {
    const y = 99.12 + 4.41 * j
    for (let i = -2; i <= 2; i++) {
      const x = center + i * 1.19
      windowPane(w, x, y, 1.18, 3.15, 2, 0.06, stone)
      w.ledge(stone, x, y + 3.72, 1.15, 1.08, 0.1, 0.062)
    }
    w.ledge(trim, center, y - 0.09, 6.36, 0.18, 0.42, 0.16)
  }
  for (const d of [-1, 1]) {
    const x = center + d * 3.32
    w.ledge(trim, x, 101.14, 0.47, 15.86, 0.33, 0.12)
    w.ledge(stone, x, 95.31, 0.93, 5.34, 1.02, 0.33)
    w.ledge(trim, x, 97.4, 1.11, 0.24, 1.19, 0.41)
    const [u, z] = point(w, x, 0.5)
    b.post(iron, u, 97.5, z, 0.77, 0.13)
    b.box(iron, u, 98.34, z, 0.39, 0.51, 0.39)
    b.box(0xf7dfaf, u, 98.36, z - 0.02, 0.29, 0.35, 0.4)
    b.solid('cone', iron, u, 98.78, z, 0.56, 0.4, 0.56)
    for (let i = 0; i < 7; i++) w.ledge(trim, x, 94.1 + i * 0.47, 0.94, 0.047, 1.06, 0.33)
    const pier = center + 5.73 * d
    const floor = b.at(...point(w, pier, 1.5))
    w.ledge(stone, pier, floor + 2.09, 1.32, 5.31, 1.45, 1.5)
    world.box(...w.pt(pier, floor + 2, 1.5), 1.32, 5.1, 1.45, w.yaw)
    for (let i = 0; i < 10; i++)
      w.ledge(i === 9 ? trim : stone, pier, floor + 0.66 + i * 0.46, i === 9 ? 1.68 : 1.39, 0.11, 1.58, 1.5)
    w.face('clubFence', iron, center + d * 4.61 - 1.19, floor - 0.32, 2.38, 2.53, 1.11, [0, 0, 3, 1])
    b.triangle(
      'flat',
      stone,
      w.pt(center, 97.91, 0.16),
      w.pt(center + 3 * d, 97.91, 0.16),
      w.pt(center + 3 * d, 97.18, 0.16),
    )
    w.ledge(dark, center + 3.85 * d, 100.53, 0.12, 13.45, 0.14, 0.12)
    w.ledge(slate, center + 5.81 * d, 103.13, 3.69, 0.18, 0.57, 0.19)
    w.b.rod(stone, w.pt(center, 97.94, 0.23), w.pt(center + d * 3.09, 97.23, 0.23), 0.38, 'matte', 'box')
  }
  w.ledge(stone, center, 98.12, 6.23, 0.46, 0.64, 0.06)
  w.ledge(trim, center, 98.34, 7.24, 0.37, 0.78, 0.1)
}

function hawthorn(b: Batch, x: number, y: number, z: number) {
  b.post(0x554437, x, y, z, 3.2, 0.18)
  for (let i = 0; i < 6; i++) {
    const theta = i * 2.4,
      a = x + Math.sin(theta) * 1.02,
      c = z + Math.cos(theta) * 1.02,
      h = y + 3.4 + 0.18 * i
    b.rod(0x554437, [x, y + 1.61 + i * 0.18, z], [a, h, c], 0.092)
    const tint = i % 2 ? 0x875565 : 0x692e4a
    for (const angle of [theta, theta + 1.57]) {
      const u = Math.cos(angle) * 1.48,
        v = Math.sin(angle) * 1.48
      new Wall(b, a - u, c - v, a + u, c + v).face('leaves', tint, 0, h - 1.07, 2.96, 2.37)
    }
  }
}

function campusWing(b: Batch, p: Point[], world: Walker) {
  const east = new Wall(b, ...p[40], ...p[0])
  const floor = b.at(...point(east, 6.8, 0.66))
  // The hipped roof over the Taylor corner has a short ridge and three dormers.
  const r = 100.99
  const a = east.pt(0, r, 0.14),
    c = east.pt(east.len, r, 0.14)
  const l = east.pt(4.78, 103.89, -6.1),
    h = east.pt(13.47, 103.89, -6.1)
  const d = east.pt(0, r, -14.7),
    e = east.pt(east.len, r, -14.7)
  b.quad('flat', slate, a, c, h, l)
  b.quad('flat', slate, e, d, l, h)
  b.triangle('flat', slate, a, l, d)
  b.triangle('flat', slate, c, e, h)
  east.ledge(dark, east.len / 2, r, east.len + 0.4, 0.27, 0.56, 0.11)
  for (const x of [4.4, 9.1, 13.8]) {
    east.ledge(slate, x, 102.34, 1.55, 1.72, 1.94, -2.27)
    windowPane(east, x, 101.78, 1.06, 1.16, 2, -1.28, dark)
  }
  for (const x of [1.22, 4.33, 7.44, 10.55, 13.66, 16.77]) {
    windowPane(east, x, 96, 1.58, 3.42, 2, 0.08, trim)
    if (x !== 7.44) windowPane(east, x, 91.86, 1.62, 3.24, 2, 0.08, trim)
  }
  east.face('flat', dark, 6.19, floor, 2.5, 5.49, 0.13)
  east.face('flat', 0x574336, 6.47, floor + 0.64, 1.94, 3.44, 0.19)
  for (const d of [-1, 1]) {
    east.ledge(trim, 7.44 + d * 1.26, floor + 2.6, 0.24, 5.75, 0.55, 0.24)
    east.ledge(0x9c8156, 7.44 + d * 0.15, floor + 1.76, 0.066, 0.48, 0.12, 0.25)
    const x = 7.44 + d * 4.68
    east.ledge(dark, x, floor - 0.22, 5.46, 1.73, 1.2, 1.17)
    world.box(...east.pt(x, floor - 0.22, 1.17), 5.46, 1.73, 1.2, east.yaw)
    for (let j = 0; j < 5; j++) b.solid('crown', 0x384329, ...east.pt(x - 2 + j, floor + 0.83, 1.14), 1.48, 0.94, 1.26)
  }
  for (let j = 0; j < 6; j++) {
    const d = 1.6 - 0.28 * j
    const y = floor + 0.155 * j - 0.59
    east.ledge(stone, 7.44, y, 3.9, 1.18, 0.28, d)
    world.box(...east.pt(7.44, y, d), 3.9, 1.18, 0.28, east.yaw)
  }
  const back = new Wall(b, ...p[0], ...p[1])
  back.ledge(dark, back.len / 2, 100.81, back.len, 0.24, 0.66, 0.1)
  for (const x of [2.52, 5.42, 8.32]) {
    windowPane(back, x, 95.34, 1.81, 3.5, 2, 0.12, trim)
    windowPane(back, x, 91.07, 1.69, 2.91, 2, 0.12, trim)
  }
  back.ledge(dark, 5.45, 90.31, 10.89, 1.14, 0.76, 1.23)
  back.face('clubFence', iron, 0.02, 90.83, 10.88, 1.71, 1.23, [0, 0, 17, 1])
  for (const x of [0.51, 10.5]) {
    back.ledge(stone, x, 91.26, 0.78, 3.36, 0.92, 1.22)
    back.ledge(trim, x, 92.91, 0.95, 0.23, 1.07, 1.22)
  }
  // Dormered Sacramento wings flanking the open passage. Short windows
  // and plinths follow the rising footway while the ridge stays level.
  const gate = new Wall(b, ...p[10], ...p[13])
  gate.face('clubFence', iron, 0, 98, gate.len, 4.65, 0.05, [0, 0, 4, 1])
  windowPane(new Wall(b, ...p[8], ...p[9]), 5.01, 100.32, 1.31, 2.48, 2, 0.07, trim)
  windowPane(new Wall(b, ...p[8], ...p[9]), 5.01, 104.47, 1.31, 2.48, 2, 0.07, trim)
  for (const [u, v] of [
    [-322.29, -337.51],
    [-352.74, -378],
  ]) {
    const w = new Wall(b, u, u === -322.29 ? -92.82 : -93.43, v, -93.43)
    ridge(w, 0, w.len, 106.8, 110.62, 13, slate, stone, true)
    const n = Math.floor(w.len / 3.12)
    for (let j = 0; j < n; j++) {
      const x = ((j + 0.5) * w.len) / n,
        floor = b.at(...point(w, x, 1.75))
      windowPane(w, x, 102.26, 1.64, 2.69, 2, 0.087, trim)
      if (floor < 98.12) windowPane(w, x, 98.35, 1.72, 2.99, 2, 0.087, trim)
      if (floor < 94.53) windowPane(w, x, 94.67, 1.7, 2.67, 2, 0.09, trim)
      if (j % 2 === 0) {
        w.ledge(stone, x, 106.65, 2.42, 4.75, 1.64, -0.65)
        windowPane(w, x, 105.42, 1.86, 2.68, 2, 0.24, trim)
        w.ledge(trim, x, 109, 2.63, 0.29, 1.92, -0.65)
      }
      w.ledge(dark, x, floor - 0.34, w.len / n, 0.95, 0.35, 1.94)
      w.face('clubFence', iron, x - w.len / n / 2, floor + 0.04, w.len / n, 1.43, 1.94, [0, 0, 5, 1])
    }
  }
}

function plaza(b: Batch, w: Wall, world: Walker) {
  w.ledge(stone, w.len / 2, 94.39, w.len, 0.87, 0.51, 0.15)
  w.ledge(trim, w.len / 2, 94.86, w.len, 0.12, 0.63, 0.17)
  for (let i = 0; i < 6; i++) {
    const x = ((i + 0.5) * w.len) / 6
    w.face('flat', iron, x - 1.41, 88.23, 2.82, 5.49, 0.047)
    for (const d of [-1, 1]) {
      w.face('glass', 0x728b8e, x + (d === 1 ? 0.05 : -1.32), 88.41, 1.27, 3.27, 0.067, cell(32 + i))
      w.ledge(0x989b97, x + d * 0.16, 90, 0.23, 0.063, 0.07, 0.117)
    }
    w.ledge(stone, x, 92, 2.84, 0.43, 0.29, 0.11)
    w.face('glass', 0x718083, x - 1.29, 92.34, 2.58, 1.27, 0.076, cell(35))
    w.ledge(stone, x, 92.98, 0.12, 1.41, 0.39, 0.2)
    if (i < 5) {
      w.ledge(stone, x + 1.54, 91.21, 0.35, 5.89, 0.78, 0.26)
      for (let j = 0; j < 6; j++) {
        w.face('leaves', j % 2 ? 0x67773c : 0x4e6930, x + 0.93, 88.63 + j * 0.8, 1.22, 1.75, 0.71)
        w.face('leaves', 0x526231, x + 1.02, 88.68 + j * 0.78, 1.13, 1.64, 0.79)
      }
      world.box(...w.pt(x + 1.54, 91, 0.36), 0.44, 5, 0.93, w.yaw)
    }
  }
  for (const z of [-55.5, -63.5]) hawthorn(b, -311, 94, z)
}

export function chapterHouse(b: Batch, world: Walker, lot: Building) {
  if (lot.id !== '0000706' || lot.p.length !== 41 || lot.p[0][0] !== -307.03) return false
  const p = lot.p,
    parts: Part[] = []
  shell(b, parts, [...p.slice(7, 28), [-378, -81.4]], 83, 109.53, stone)
  shell(
    b,
    parts,
    [[-378, -81.4], p[28], p[29], [-348.05, -80.16], [-348.05, -94.64], p[5], p[6], p[7]],
    83,
    106.8,
    stone,
  )
  shell(b, parts, [[-342.18, -80.16], p[30], [-322.29, -92.82], p[3], p[4], [-342.18, -94.66]], 83, 106.8, stone)
  shell(
    b,
    parts,
    [
      [-348.05, -94.64],
      [-348.05, -80.16],
      [-342.18, -80.16],
      [-342.18, -94.66],
    ],
    97.88,
    109.25,
    stone,
  )
  shell(b, parts, [[-322.29, -92.82], [-322.29, -71.24], ...p.slice(37), ...p.slice(0, 3)], 83, 100.95, stone)
  shell(b, parts, [[-321.99, -69], ...p.slice(31, 36)], 83, 94.06, stone)
  for (const part of parts) world.wall(part.p, part.base, part.top)
  b.box(dark, -345.115, 97.91, -87.41, 5.88, 0.16, 14.49)
  plaza(b, new Wall(b, ...p[34], ...p[35]), world)
  arcade(b, world)
  campusWing(b, p, world)
  recordProfile(lot, parts)
  return true
}

// Leaded pairs, a foiled roundel and a common hood under the clerestory.
function lancets(w: Wall, u: number, y: number, span: number, height: number, n: number) {
  const unit = span / n
  arch(w, u, y, span / 2, height + 1.27, span * 0.43, 0.08, trim, 0xa79b89, true)
  for (let i = 0; i < n; i++) {
    const c = u + (i + 0.5 - n / 2) * unit
    arch(w, c, y + 0.29, unit * 0.38, height - 1.05, 1.31, 0.17, trim, 0x363941, true)
    for (let j = 1; j < height / 0.72 - 1; j++)
      w.face('flat', 0x868885, c - unit * 0.38, y + j * 0.72, unit * 0.76, 0.055, 0.215)
    w.face('flat', 0x5c5850, c - 0.05, y + 0.3, 0.1, height, 0.223)
  }
  const cy = y + height + 1.86,
    r = Math.min(span * 0.19, 1.3)
  roundel(w, u, cy, r, 16, 0.164)
  for (let j = 0; j < 8; j++) {
    const t = (j * Math.PI) / 4
    w.b.rod(
      trim,
      w.pt(u + Math.cos(t) * r * 0.43, cy + Math.sin(t) * r * 0.43, 0.21),
      w.pt(u + Math.cos(t) * r, cy + Math.sin(t) * r, 0.21),
      0.072,
    )
  }
  roundel(w, u, cy, r * 0.45, 8, 0.222)
  w.ledge(trim, u, y, span + 0.33, 0.24, 0.48, 0.17)
}

function aisle(w: Wall, n: number) {
  const pitch = w.len / n
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) * pitch
    lancets(w, u, 101.04, pitch - 1.46, 8.53, 2)
    if (w.z < -20) for (const offset of [-0.95, 0.95]) arch(w, u + offset, 92.7, 0.67, 1.83, 0.56, 0.08, stone, dark)
  }
  for (let i = 0; i <= n; i++) {
    const u = i * pitch
    w.ledge(stone, u, 104.7, 1.09, 28.63, 1.97, 0.86)
    for (let j = 0; j < 6; j++) w.ledge(trim, u, 98 + j * 3.25, 1.16, 0.18, 2.1, 0.89)
    w.b.solid('spire', stone, ...w.pt(u, 120, 0.65), 1, 2.6, 1.34)
  }
  w.ledge(trim, w.len / 2, 116.16, w.len, 0.47, 0.89, 0.38)
}

function portal(w: Wall, u: number, floor: number, width: number) {
  const h = width * 0.69
  for (let i = 0; i < 4; i++)
    arch(
      w,
      u,
      floor,
      width / 2 - i * 0.23,
      h,
      width * 0.58 - i * 0.24,
      0.25 + i * 0.125,
      i % 2 ? stone : trim,
      i === 3 ? 0x645647 : 0x938470,
      true,
    )
  w.ledge(stone, u, floor + h * 0.83, width * 0.58, 0.31, 0.27, 0.71)
  for (const s of [-1, 1]) {
    const x = u + s * width * 0.14
    w.face('flat', 0x392b23, x - width * 0.127, floor, width * 0.254, h * 0.81, 0.66)
    for (const q of [-1, 1])
      w.ledge(0x483228, x + q * width * 0.055, floor + h * 0.41, width * 0.096, h * 0.69, 0.08, 0.73)
    w.ledge(0xb29059, u + s * 0.19, floor + 1.2, 0.075, 0.47, 0.1, 0.74)
    w.ledge(trim, u + s * (width * 0.5 + 0.12), floor + h * 0.5, 0.45, h + 0.3, 1, 0.37)
  }
}

export function cathedralWings(b: Batch, world: Walker, lot: Building) {
  // 2023 lidar distinguishes the 114 m aisles from the tall central nave,
  // the crossing (about 17 m west of the previous model) and a narrow fleche.
  const parts: Part[] = []
  const block = (x: number, z: number, width: number, depth: number, top: number, base = 84) => {
    const w = new Wall(b, x, z, x + width, z)
    shell(
      b,
      parts,
      [
        [x, z],
        [x + width, z],
        [x + width, z - depth],
        [x, z - depth],
      ],
      base,
      top,
      stone,
    )
    return w
  }
  const south = block(-423, -25.25, 91, 28.09, 114.08)
  const nave = block(-423, -30.32, 91, 17.36, 124.92)
  ridge(nave, 0, 91, 124.92, 132.04, 17.36, slate, stone, true)
  const transept = block(-400.33, -17.21, 13.26, 43.63, 121.68)
  ridge(transept, 0, transept.len, 121.68, 130.19, 43.63, slate, stone, false)
  aisle(new Wall(b, -387.07, south.z, -346, south.z), 5)
  aisle(new Wall(b, -346, -53.34, -387.07, -53.34), 5)
  const chapel = block(-426.82, -17, 26.49, 10, 114.95)
  aisle(chapel, 5)
  for (const w of [transept, new Wall(b, -387.07, -60.84, -400.33, -60.84)]) {
    const c = w.len / 2
    lancets(w, c, 104.81, 9.28, 11.16, 5)
    for (const s of [-1, 1]) {
      const x = c + s * 5.94
      const [a, z] = point(w, x, 1.04)
      w.ledge(stone, x, 107.61, 1.69, 34.21, 2.17, 0.79)
      world.box(a, 105, z, 1.69, 35, 1.69)
      for (const y of [97.93, 103.34, 112, 120.71, 124.53]) w.ledge(trim, x, y, 1.93, 0.32, 2.31, 0.92)
      b.solid('spire', stone, a, 126.31, z, 1.68, 3.48, 1.74)
    }
  }
  portal(transept, 6.63, 93.12, 8.12)
  for (let i = 0; i < 6; i++) {
    const h = 93.16 - 0.14 * i
    b.box(stone, -393.7, h - 0.62, -16.35 + i * 0.35, 9.2, 1.24, 1.82)
    world.box(-393.7, h - 0.62, -16.35 + i * 0.35, 9.2, 1.24, 1.82)
  }
  const tower = new Wall(b, -346, -19, -332, -19)
  portal(tower, 7, 90.82, 5.24)
  roundel(tower, 7, 110.12, 1.87, 24, 0.16)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    const at = (r: number) => tower.pt(7 + r * Math.sin(a), 110.12 + r * Math.cos(a), 0.23)
    b.rod(trim, at(1.29), at(1.7), 0.11)
    if (i === 10 || i === 2) b.rod(trim, at(0), at(i === 10 ? 0.89 : 1.24), 0.086)
  }
  for (const x of [4.68, 9.32]) arch(tower, x, 126.39, 1.84, 8.51, 3.31, 0.16, trim, dark, true)
  for (let i = 0; i < 6; i++) {
    const x = -382 + i * 5.9,
      y = b.at(x, -17)
    hawthorn(b, x, y, -17)
    b.box(stone, x, y - 0.15, -15.41, 5.91, 1.16, 0.56)
    new Wall(b, x - 2.95, -15.41, x + 2.95, -15.41).face('clubFence', iron, 0, y + 0.33, 5.9, 1.45, 0, [0, 0, 9, 1])
    world.box(x, y + 0.42, -15.41, 5.91, 2.28, 0.56)
  }

  // Jones climbs between the projecting apse and the lower chapel.
  const apse: Point[] = [[-422.9, -48.33], ...lot.p.slice(21, 26), [-422.9, -30.84]]
  shell(b, parts, apse, 89, 123.4, stone)
  for (let j = 1; j < apse.length - 2; j++) {
    const w = new Wall(b, ...apse[j], ...apse[j + 1])
    const c = w.len / 2
    arch(w, c, 100.36, 0.94, 10.17, 2.04, 0.09, trim, dark, true)
    for (let i = 1; i <= 11; i++) w.face('flat', 0x6f797a, c - 0.94, 100.36 + i * 0.87, 1.88, 0.047, 0.13)
    w.ledge(trim, c, 99.98, w.len, 0.31, 0.65, 0.21)
    w.ledge(stone, 0, 109.73, 1.02, 27.62, 1.18, 0.39)
    for (let i = 0; i < 5; i++) {
      const u = ((i + 0.5) * w.len) / 5
      const top = 98.56 + (39 + point(w, u, 1)[1]) * -0.15
      w.ledge(0x424b21, u, top - 0.74, w.len / 5 + 0.02, 1.48, 0.99, 0.84)
      w.face('leaves', 0x657331, u - 0.92, top - 1.27, 1.84, 1.47, 1.37)
    }
  }
  const west = new Wall(b, ...lot.p[15], ...lot.p[16])
  shell(b, parts, [lot.p[15], lot.p[16], [-418.6, -51.08], [-418.6, -68.63]], 90, 104.95, stone)
  ridge(west, west.len - 8.84, west.len, 104.95, 110.8, 10.3, slate, stone, false)
  ridge(west, 0, west.len - 8.84, 104.95, 108.3, 10.3, slate, stone, true)
  arch(west, west.len - 6.39, 99.44, 1.22, 2.41, 1.49, 0.09, trim, dark, true)
  windowPane(west, west.len - 6.39, 99.51, 1.95, 2.38, 2, 0.14, dark)
  for (const d of [1.24, 2.84, 4.44, 10.36, 11.91]) {
    const u = west.len - d
    arch(west, u, 100.63, 0.64, 2.05, 0.58, 0.08, stone, dark)
    for (let i = 0; i < 7; i++) west.ledge(0x797472, u, 100.88 + 0.29 * i, 1.28, 0.047, 0.08, 0.16)
  }
  for (let i = 0; i < 18; i++)
    if (Math.abs(i - 6) > 1) {
      const u = west.len - i,
        top = 99.85 + 0.21 * i
      west.ledge(0x444c23, u, top - 0.83, 1.03, 1.66, 1.04, 0.54)
      west.face('leaves', 0x778835, u - 0.76, top - 1.55, 1.52, 1.79, 1.09)
    }

  const cx = -393.7
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4
    const x = cx + Math.cos(angle) * 1.63,
      z = -39 + Math.sin(angle) * 1.63
    b.post(dark, x, 130, z, 11.36, 0.29)
    b.rod(dark, [x, 141.36, z], [cx, 158, -39], 0.27)
  }
  for (const h of [134, 138, 141.4]) b.box(dark, cx, h, -39, 3.76, 0.62, 3.76)
  b.solid('spire', slate, cx, 148.07, -39, 2.7, 13.65, 2.7)

  for (const part of parts) world.wall(part.p, part.base, part.top)
  // Roof bounds for the camera, including the original east front.
  for (const [x, z, w, d, top] of [
    [-377.5, -39, 91, 11, 132.04],
    [cx, -39, 10, 44, 130.19],
    [cx, -39, 3.6, 3.6, 158],
    [-339, -25, 14, 12, 142.62],
    [-339, -53, 14, 12, 142.62],
    [-333.4, -39, 6, 18, 134.42],
  ]) {
    parts.push({
      p: [
        [x - w / 2, z - d / 2],
        [x + w / 2, z - d / 2],
        [x + w / 2, z + d / 2],
        [x - w / 2, z + d / 2],
      ],
      base: 94.62,
      top,
    })
  }
  recordProfile(lot, parts)
}
