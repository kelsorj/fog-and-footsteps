import type { MeshLambertMaterial } from 'three'
import { Wall, type Batch, type Building, type Point } from './geometry'
import {
  bay,
  garage,
  iron,
  ivory,
  panel,
  point,
  railing,
  ridge,
  roundel,
  shell,
  stair,
  volume,
  windowPane,
  type Part,
} from './houseDetails'
import { artwork, lettering } from './waterfrontGeometry'
import { recordProfile } from './surveyLevels'

// Eastern Irving. Fronts face opposite directions on the two sides of the tracks.
// Absolute roof steps follow the 2023 laser returns, with separate low back rooms.
export type Scene = {
  b: Batch
  p: Point[]
  w: Wall
  base: number
  near: boolean
  parts: Part[]
  owned: MeshLambertMaterial[]
}
const soot = 0x302e30,
  red = 0x8d3435

export function shop(w: Wall, left: number, floor: number, span: number, frame: number, door = 0.5, height = 3.2) {
  const n = Math.max(3, Math.round(span / 1.32))
  const step = span / n
  w.face('flat', frame, left, floor - 0.25, span, height + 0.25, 0.025)
  for (let i = 0; i < n; i++) {
    const entry = i === Math.floor(n * door),
      x = left + i * step + 0.065
    const sill = entry ? -0.12 : 0.47
    w.face('flat', entry ? 0x1c2428 : 0x36434a, x, floor + sill, step - 0.13, height - 0.72 - sill, 0.045)
    w.face('flat', 0x58616a, x, floor + height - 0.64, step - 0.13, 0.55, 0.045)
    if (entry) w.ledge(0xc9b092, x + step - 0.26, floor + 1.05, 0.055, 0.5, 0.09, 0.11)
  }
}

export function sign(
  s: Scene,
  text: string,
  x: number,
  bottom: number,
  width: number,
  h: number,
  depth: number,
  ink = '#fff0cb',
) {
  if (!s.near || typeof document === 'undefined') return
  const key = lettering(s.b, 'irving-' + text, text, ink)
  s.owned.push(s.b.materials[key] as MeshLambertMaterial)
  s.w.face(key, 0xffffff, x, bottom, width, h, depth)
}

export function canopy(w: Wall, left: number, y: number, width: number, c: number) {
  w.b.quad(
    'flat',
    c,
    w.pt(left, y, 1.28),
    w.pt(left + width, y, 1.28),
    w.pt(left + width, y + 0.53, 0),
    w.pt(left, y + 0.53, 0),
  )
  w.ledge(c, left + width / 2, y - 0.2, width, 0.41, 0.085, 1.25)
  for (const x of [left, left + width])
    w.b.triangle('flat', c, w.pt(x, y, 1.28), w.pt(x, y + 0.53, 0), w.pt(x, y, 0))
}

function terrace(w: Wall, center: number, y: number, span: number, near: boolean) {
  w.ledge(iron, center, y, span, 0.1, 0.91, 0.44)
  if (near) railing(w, center, y, span, 0.87)
  for (const x of [center - span / 2 + 0.05, center + span / 2 - 0.05]) {
    w.b.rod(iron, w.pt(x, y - 0.46), w.pt(x, y, 0.84), 0.065)
    w.ledge(iron, x, y + 0.82, 0.05, 0.05, 0.9, 0.44)
  }
}

function crepevine(s: Scene) {
  const { w, base, b, p, parts, near } = s
  const ochre = 0xd6a358
  shell(b, parts, p, base, 91.45, ochre, 0x72777c)
  shell(
    b,
    parts,
    [p[2], p[3], p[4], p[5], point(w, 6.76, -18.6), point(w, 0.44, -18.6)],
    91.45,
    94,
    ochre,
    0x75777b,
  )
  shop(w, 0.58, 85.75, w.len - 1.16, 0x70432b, 0.63, 3.69)
  canopy(w, 0.6, 89.07, w.len - 1.2, red)
  sign(s, 'CREPEVINE', 0.8, 88.69, 3.21, 0.36, 1.31)
  for (const u of [0.32, 4.28]) {
    const front = bay(
      w,
      [
        [u, -0.02],
        [u, 0.74],
        [u + 3.05, 0.74],
        [u + 3.05, -0.02],
      ],
      89.85,
      93.22,
      ochre,
      parts,
    )[1]
    windowPane(front, 1.52, 90.67, 2.82, 1.97, 3)
    front.ledge(0x664d35, 1.52, 89.92, 3.15, 0.19, 0.24, 0.04)
    if (near)
      for (let j = 0; j < 4; j++) front.ledge(0xb78649, 1.52, 90.16 + j * 0.12, 3.04, 0.025, 0.06, 0.04)
  }
  w.ledge(ivory, w.len / 2, 93.98, w.len, 0.13, 1.04, 0.36)
  // The billboard runs back along the roof rather than across the windows.
  const board = volume(w, 1.5, -3.1, 0.26, 6.04, 95.18, 98.3)
  shell(b, parts, board.p, board.base, board.top, 0xa85037, 0x56493f)
  for (const d of [0.55, 3.11, 5.72]) {
    b.post(iron, ...w.pt(1.5, 94, -d), 1.3, 0.15)
    b.rod(iron, w.pt(1.5, 96, -d), w.pt(0.37, 94, -d), 0.1)
  }
  if (near)
    for (const u of [1, 2.55, 6.36]) {
      b.post(iron, ...w.pt(u, 85.54, 1.6), 0.98, 0.09)
      w.ledge(0xaa7552, u, 86.52, 0.73, 0.065, 0.68, 1.6)
      for (const off of [-0.54, 0.54]) {
        w.ledge(0x94653a, u + off, 86.18, 0.41, 0.07, 0.47, 1.6)
        w.ledge(0x94653a, u + off * 1.32, 86.37, 0.055, 0.51, 0.47, 1.6)
        for (const x of [-0.15, 0.15]) b.post(iron, ...w.pt(u + off + x, 85.46, 1.6), 0.72, 0.048)
      }
    }
}

function blueHouse(s: Scene) {
  const { w, base, b, p, parts, near } = s
  const blue = 0x70869a
  shell(b, parts, p, base, 90.08, blue, 0x77797d)
  shell(b, parts, [p[2], p[3], point(w, w.len, -16), point(w, 0, -16)], 90.08, 98.36, blue, 0x696e75)
  shop(w, 0.14, 85.85, 5.7, 0x543b31, 0.48, 3.28)
  shop(w, 5.92, 85.85, 1.53, ivory)
  w.ledge(0x513834, 2.92, 89.32, 5.75, 0.79, 0.32, 0.19)
  sign(s, 'MEZZE AND MOORE', 0.46, 89.08, 4.98, 0.46, 0.37)
  for (const y of [90.34, 94.34]) {
    windowPane(w, 3.01, y + 0.21, 2.24, 2.28, 2)
    windowPane(w, 6.14, y + 0.21, 1.06, 2.28, 1)
    terrace(w, y < 94 ? 5.9 : 5.08, y, 3.13, near)
  }
  if (near) {
    for (const x of [4.48, 5.14]) b.rod(iron, w.pt(x, 90.34, 0.71), w.pt(x + 1.26, 94.34, 0.71), 0.06)
    for (let j = 0; j < 15; j++)
      w.ledge(iron, 4.81 + j * 0.084, 90.34 + (4 * j) / 15, 0.67, 0.044, 0.08, 0.71)
  }
  for (const y of [97.57, 98.28]) w.ledge(ivory, w.len / 2, y, w.len + 0.15, 0.14, 0.44, 0.13)
}

function cornerHall(s: Scene) {
  const { w, base, b, p, parts, near } = s
  const aqua = 0x76ada4
  shell(b, parts, p, base, 92.25, 0xd0c5b7, 0x989692)
  w.face('flat', aqua, 0, base, 14.5, 92.23 - base, 0.009)
  for (const [u, end, c] of [
    [0.22, 14.36, 0x574141],
    [14.58, 23.2, 0x70564d],
    [23.41, 34.16, 0xe5ddcb],
  ]) {
    const y = b.at(...point(w, (u + end) / 2, 0))
    shop(w, u, y, end - u, c, 0.76, 4.18)
    w.ledge(c, (u + end) / 2, 91.45, end - u, 0.18, 0.48, 0.16)
  }
  const side = new Wall(b, ...p[7], ...p[0])
  side.face('flat', aqua, 0, base, side.len, 92.25 - base, 0.01)
  side.ledge(0x733f40, side.len / 2, 91.4, side.len, 0.18, 0.42, 0.17)
  shop(side, 16.8, 86.97, 5.84, 0x574141, 0.57, 4.05)
  windowPane(side, 7.53, 89.27, 1.66, 0.98, 1, 0.025, soot)
  if (near) {
    for (let y = 86.96; y < 91.28; y += 0.26) side.ledge(0x679991, 8.24, y, 16.46, 0.029, 0.024, 0.025)
    for (let j = 0; j < 32; j++) {
      const edge = (i: number) =>
        side.pt(
          14.28 + Math.sin((Math.PI * i) / 16) * 1.31,
          89.23 + Math.cos((Math.PI * i) / 16) * 1.31,
          0.08,
        )
      b.triangle('flat', 0xab5776, side.pt(14.28, 89.23, 0.08), edge(j), edge(j + 1))
    }
  }
}

function missionFront(s: Scene) {
  const { w, base, b, p, parts, near } = s
  shell(b, parts, p, base, 94.62, ivory, 0xd6d5cd)
  // Join the stepped frontage at the outermost pier.
  const front = panel(w, 0, w.len, 0.61)
  front.ledge(ivory, w.len / 2, (94.62 + base) / 2, w.len, 94.62 - base, 1.18, -0.61)
  parts.push(volume(w, w.len / 2, 0.05, w.len, 1.1, base, 94.62))
  const mid = w.len / 2
  shop(front, 0.21, 85.56, mid - 0.3, 0x3b3133, 0.32)
  shop(front, mid + 0.12, 85.39, mid - 0.34, 0x483334, 0.48)
  front.ledge(0x2b2c45, mid, 89.1, w.len, 1.74, 0.23, 0.09)
  front.ledge(0x352f35, mid, 90.24, w.len, 0.17, 0.33, 0.12)
  for (const center of [2.56, mid, w.len - 2.56]) {
    if (center !== mid) front.ledge(0x50413e, center, 93.92, 4.22, 0.35, 0.18, 0.04)
    for (const x of [-1.39, 0, 1.39]) windowPane(front, center + x, 90.86, 1.16, 2.44, 1, 0.03, soot)
  }
  terrace(front, mid, 90.74, 8.53, near)
  for (const u of [0.27, mid - 2.45, mid + 2.45, w.len - 0.27]) {
    front.ledge(ivory, u, 94.05, 0.44, 2.22, 0.38, 0.11)
    front.ledge(0x673f34, u, 95.15, 0.67, 0.15, 0.51, 0.18)
  }
  for (const u of [2.59, w.len - 2.59, mid]) {
    const y = u === mid ? 93.69 : 94.59
    front.ledge(0x784639, u, y, 4.57, 0.21, 0.51, 0.12)
    if (near)
      for (let i = -11; i <= 11; i++)
        b.rod(0xac6652, front.pt(u + 0.2 * i, y + 0.14), front.pt(u + 0.2 * i, y, 0.42), 0.12)
  }
  const head = volume(front, mid, -0.11, 4.56, 0.39, 94.45, 95.21)
  shell(b, parts, head.p, head.base, head.top, ivory)
  for (let j = -6; j < 6; j++) {
    const y = 95.24 + 1.03 * Math.cos((Math.PI * (j + 0.5)) / 12) ** 2
    front.ledge(ivory, mid + (j + 0.5) * 0.38, (y + 95.15) / 2, 0.38, y - 95.15, 0.39, -0.11)
    front.ledge(0x74493a, mid + (j + 0.5) * 0.38, y, 0.4, 0.13, 0.45, -0.09)
  }
  parts.push(volume(front, mid, -0.11, 1.46, 0.39, 95.2, 96.27))
  roundel(front, mid, 95.31, 0.29, 18, 0.14)
}

// The white recessed entrance occupies a whole narrow lot. The bagel
// counter shares the next, much wider, roof with the hardware store.
function shops(s: Scene, id: string) {
  const { b, w, p, parts, base } = s
  const mid = w.len / 2
  if (id === '0020014') {
    shell(b, parts, p, base, 90.09, 0x986957, 0x707277)
    shop(w, 0.16, 85.18, w.len - 0.32, 0x463635, 0.33, 3.28)
    w.ledge(0xd9ae83, mid, 89.01, w.len - 0.33, 1.43, 0.16, 0.09)
    w.ledge(red, mid, 89.01, w.len - 0.51, 1.23, 0.17, 0.13)
    w.ledge(0x5d3b32, mid, 90.17, w.len, 0.28, 0.57, 0.21)
  }
  if (id === '0018413') {
    const inner = panel(w, 0, w.len, -2.07)
    shell(b, parts, [point(inner, 0, 0), point(inner, w.len, 0), p[1], p[2]], base, 88.24, ivory, 0xd8d7ce)
    shop(inner, 0.22, 81.92, w.len - 0.44, 0x9b7b53, 0.63, 5.64)
    for (const u of [0.19, w.len - 0.19]) {
      const pier = volume(w, u, -1.04, 0.38, 2.21, base, 89.1)
      shell(b, parts, pier.p, base, 89.1, ivory, ivory)
    }
    for (const [bottom, h] of [
      [84.85, 0.5],
      [87.48, 1.62],
    ]) {
      const band = volume(w, mid, -0.97, w.len, 2.22, bottom, bottom + h)
      shell(b, parts, band.p, bottom, bottom + h, ivory, 0xd3ccc4)
    }
    for (const y of [88.58, 89.07]) w.ledge(0xfffaef, mid, y, w.len + 0.18, 0.16, 0.5, 0.28)
  }
  if (id === '0008519') {
    shell(b, parts, p, base, 86.74, 0xc7b38e, 0x928a80)
    shell(b, parts, [p[3], p[0], point(w, w.len, -18.2), point(w, 0, -18.2)], 86.74, 87.59, red, 0x939089)
    shop(w, 0.09, 82.26, 4.94, 0x95734c, 0.31, 3.41)
    w.ledge(0xbc9b67, 2.57, 86.32, 4.95, 1.62, 0.26, 0.11)
    w.ledge(0x6e8180, 2.57, 86.32, 4.61, 1.34, 0.26, 0.15)
    sign(s, 'The Posh Bagel', 0.44, 85.98, 4.23, 0.67, 0.3, '#18282a')
    const x = 5.17,
      span = w.len - x
    shop(w, x, 82.66, span, 0x654336, 0.5, 2.86)
    w.ledge(red, x + span / 2, 86.26, span, 2.88, 0.29, 0.1)
    sign(s, 'PROGRESS HARDWARE', x + 0.23, 87.04, span - 0.46, 0.54, 0.26)
    sign(s, 'PAINT & SUPPLIES     TOOLS     ELECTRICAL', x + 0.25, 85.88, span - 0.5, 0.38, 0.26)
    sign(s, '724 IRVING          KEYS MADE', x + 0.18, 84.98, span - 0.36, 0.27, 0.26)
    w.ledge(ivory, mid, 87.74, w.len, 0.16, 0.5, 0.11)
  }
  if (id === '0014229') {
    shell(b, parts, p, base, 88.4, 0xd5be97, 0xbcb8b1)
    for (const left of [0, mid]) {
      const color = left ? 0xa45739 : 0x694640
      shop(w, left + 0.1, left ? 83.24 : 83.02, mid - 0.22, color, left ? 0.16 : 0.72, 3.42)
      w.ledge(color, left + mid / 2, 88.01, mid, 3.12, 0.23, 0.12)
      w.ledge(ivory, left + mid / 2, 87.17, mid - 0.22, 1.21, 0.36, 0.24)
      w.ledge(ivory, left + mid / 2, 89.55, mid, 0.21, 0.48, 0.11)
    }
    sign(s, 'POKE ORIGIN', 0.26, 86.89, mid - 0.52, 0.55, 0.44, '#4c323a')
    canopy(w, mid + 0.04, 86.22, mid - 0.08, 0xd19e6d)
  }
}

function laundry(s: Scene) {
  const { w, p, parts, base, b, near } = s
  const stone = 0xb1a7a2,
    blue = 0x425f80,
    mid = w.len / 2
  shell(b, parts, p, base, 85.11, stone, 0x77777b)
  // p14 to p0 is the short return in front of the main side wall.
  const side = new Wall(b, ...p[13], ...p[14])
  const step = side.len - 13.74
  shell(b, parts, [...p.slice(0, 8), point(side, step, 0), p[14]], 85.11, 88.32, stone, 0x767980)
  shop(w, 0.28, 78.38, w.len - 0.62, red, 0.54)
  shop(side, side.len - 5.1, 78.53, 4.83, red, 0.75)
  for (const wall of [w, side]) {
    const span = wall === w ? w.len : 5.24
    wall.ledge(blue, wall.len - span / 2, 81.42, span, 0.79, 0.52, 0.28)
  }
  sign(s, 'SUNSET BLUES LAUNDRY', 1.1, 81.16, w.len - 2.2, 0.5, 0.56)
  const projection = bay(
    w,
    [
      [2.2, -0.16],
      [2.2, 0.45],
      [7.28, 0.45],
      [7.28, -0.16],
    ],
    81.96,
    87.94,
    stone,
    parts,
  )[1]
  for (const y of [82.26, 85.31]) {
    windowPane(projection, projection.len / 2, y, 4.41, 2.29, 4, 0, blue)
    for (const u of [1.26, 8.23]) windowPane(w, u, y, 0.78, 2.1, 1, 0, blue)
    for (const u of [9.61, 11.95, 15.62, 18.9, 21.51, 23.75]) {
      if (y > 85 && u < step) continue
      windowPane(
        side,
        u,
        y,
        u === 15.62 || u === 21.51 ? 1.96 : 1.16,
        1.88,
        u === 15.62 || u === 21.51 ? 2 : 1,
        0,
        blue,
      )
    }
    projection.ledge(blue, projection.len / 2, y - 0.17, 5.24, 0.18, 0.32, 0.14)
  }
  for (const u of [1.32, 8.25]) {
    w.ledge(stone, u, 88.21, 1.64, 1.31, 0.87, -0.24)
    w.ledge(blue, u, 88.87, 1.81, 0.11, 1.05, -0.22)
  }
  for (const d of [-1, 1]) {
    b.rod(blue, w.pt(mid, 88.65, 0.77), w.pt(mid + d * 3.82, 87.58, 0.77), 0.26)
    if (near)
      for (let j = 1; j < 6; j++)
        w.ledge(0x62574e, mid + d * j * 0.61, 88.39 - j * 0.17, 0.12, 0.21, 0.83, 0.34)
  }
  for (const u of [3.78, 6.35]) {
    windowPane(side, u, 82.22, 1.53, 1.62, 2)
    windowPane(side, u, 79.57, 1.37, 1.38, 2, 0, iron)
  }
  side.face('flat', 0x51463e, 9.02, 78.71, 1.24, 2.47, 0.07)
  windowPane(side, 15.58, 80.31, 1.55, 0.89, 3, 0, iron)
  side.ledge(0x918e88, 17.7, 81.72, 14.0, 0.14, 0.32, 0.11)
  terrace(side, 5.1, 82.13, 4.7, near)
  terrace(side, 20.28, 82.15, 3.75, near)
  terrace(side, 22.11, 85.15, 3.83, near)
  if (near) {
    for (const u of [20.16, 20.81]) b.rod(iron, side.pt(u, 82.15, 0.73), side.pt(u + 1.49, 85.15, 0.73), 0.06)
    for (let j = 0; j < 12; j++)
      side.ledge(iron, 20.49 + j * 0.124, 82.15 + j * 0.25, 0.66, 0.045, 0.09, 0.73)
  }
}

function dormer(s: Scene) {
  const { w, b, p, parts, base, near } = s
  const dark = 0x303048
  shell(b, parts, p, base, 80.89, 0x7caac6, 0x858080)
  garage(w, 1.67, 78.32, 2.88, ivory, true)
  w.face('flat', iron, 3.26, 78.17, 1.09, 2.41, 0.035)
  windowPane(w, 5.39, 78.68, 1.99, 1.83, 1)
  if (near) railing(w, 3.41, 80.88, 6.3, 0.02)
  const upper = panel(w, 0, w.len, -2.75)
  shell(
    b,
    parts,
    [point(upper, 0, 0), point(upper, w.len, 0), p[3], p[4], ...p.slice(7)],
    80.89,
    87.13,
    dark,
    0x776e6b,
  )
  shell(b, parts, p.slice(4, 8), 80.89, 83.9, dark, 0x8a8381)
  const bow = bay(
    upper,
    [
      [3, -0.09],
      [3.58, 0.48],
      [5.57, 0.48],
      [6.21, -0.09],
    ],
    80.89,
    83.47,
    dark,
    parts,
  )
  for (const wall of bow) windowPane(wall, wall.len / 2, 81.39, wall.len - 0.09, 1.78, 1)
  upper.face('flat', 0x6f3933, 1.01, 80.94, 1.13, 2.22, 0.04)
  windowPane(upper, 1.64, 84.35, 1.34, 1.92, 1, 0.05)
  windowPane(upper, 4.52, 84.35, 2.98, 1.92, 3, 0.05)
  upper.ledge(ivory, 3.36, 87.07, w.len, 0.19, 0.76, 0.33)
  const attic = volume(upper, 3.39, -3.12, 3.27, 4.78, 87.11, 89.1)
  shell(b, parts, attic.p, attic.base, attic.top, 0xe9dcca, 0x605e61)
  windowPane(upper, 3.39, 87.48, 2.57, 0.91, 6, -0.73)
  upper.ledge(ivory, 3.39, 89.08, 3.53, 0.13, 0.62, -0.55)
}

function lotFence(s: Scene) {
  const { b, parts, near, owned } = s
  const north = new Wall(b, -6102.5, 2220.4, -6120.1, 2218.5)
  const west = new Wall(b, -6120.1, 2218.5, -6122.58, 2241.53)
  const grade = (w: Wall, u: number, d = 0) => b.at(...point(w, u, d))
  const ground = (u: number, d: number) => north.pt(u, grade(north, u, d) + 0.048, d)
  for (let u = 0; u < north.len; u += 1.5)
    for (let d = 0; d > -23; d -= 1.5) {
      const end = Math.min(north.len, u + 1.5)
      b.quad('flat', 0xb79879, ground(u, d), ground(end, d), ground(end, d - 1.5), ground(u, d - 1.5))
    }
  let mesh
  if (near && typeof document !== 'undefined') {
    mesh = artwork(b, '16th-fence', 512, 384, (g) => {
      g.strokeStyle = '#837e78'
      g.lineWidth = 1.9
      g.beginPath()
      for (let i = -18; i < 52; i++)
        for (const d of [-1, 1]) {
          g.moveTo(i * 16, 0)
          g.lineTo(i * 16 + 256 * d, 384)
        }
      g.stroke()
    })
    owned.push(b.materials[mesh] as MeshLambertMaterial)
  }
  // Leave the gate clear for walkers. No solid volume inside the lot.
  for (const [w, start, end] of [
    [north, 0, 4.31],
    [north, 5.98, north.len],
    [west, 0, west.len],
  ] as const) {
    const n = Math.ceil((end - start) / 2.77),
      span = (end - start) / n
    for (let j = 0; j <= n; j++) {
      const u = start + span * j,
        y = grade(w, u)
      b.post(0x706f69, ...w.pt(u, y - 0.21), 2.16, 0.058)
      if (j === n) continue
      const y2 = grade(w, u + span)
      parts.push(volume(w, u + span / 2, 0, span, 0.072, Math.min(y, y2) - 0.1, Math.max(y, y2) + 1.92))
      for (const h of [0.08, 1.89]) b.rod(0x8a837d, w.pt(u, y + h), w.pt(u + span, y2 + h), 0.041)
      if (mesh)
        b.quad(
          mesh,
          0xffffff,
          w.pt(u, y + 0.08),
          w.pt(u + span, y2 + 0.08),
          w.pt(u + span, y2 + 1.89),
          w.pt(u, y + 1.89),
        )
    }
  }
}

function balconies(s: Scene) {
  const { b, w, p, base, parts, near } = s
  const taupe = 0x74544c
  shell(b, parts, [p[7], ...p.slice(4, 7)], base, 81.68, taupe, 0x9f9587)
  shell(b, parts, [p[7], p[4], point(w, w.len, -17.83), point(w, 0.3, -17.83)], 81.68, 88.28, taupe, 0xbab8b2)
  shop(w, 0.14, 78.19, w.len - 0.28, 0x392e2c, 0.81, 3.03)
  for (const y of [81.72, 84.83]) {
    windowPane(w, 3.91, y + 0.22, 5.86, 1.74, 5, 0, 0x433d3b)
    const slab = volume(w, 5.28, 0.62, 3.44, 1.31, y - 0.13, y + 0.1)
    shell(b, parts, slab.p, slab.base, slab.top, 0x533d36)
    w.ledge(taupe, 5.28, y + 0.54, 3.44, 1.03, 0.16, 1.22)
    for (const u of [3.64, 6.92]) w.ledge(taupe, u, y + 0.54, 0.16, 1.03, 1.27, 0.63)
    if (near) for (const h of [1.1, 1.21]) w.ledge(iron, 5.28, y + h, 3.53, 0.05, 0.05, 1.22)
  }
  for (const u of [6.07, 6.72]) b.rod(iron, w.pt(u, 85.9, 0.65), w.pt(u, 89.1, 0.65), 0.054)
  if (near) for (let j = 0; j < 11; j++) w.ledge(iron, 6.395, 86 + j * 0.3, 0.65, 0.04, 0.05, 0.65)
}

function whiteBay(s: Scene) {
  const { w, b, p, parts, base } = s
  shell(b, parts, p, base, 85.15, ivory, 0x918e87)
  shell(b, parts, [p[7], p[0], p[1], p[6]], 85.15, 88.23, ivory, 0x736d64)
  ridge(w, 0, w.len, 88.23, 90.61, 11.4, 0x7f7876, ivory, false)
  parts.push(volume(w, w.len / 2, -5.7, 0.52, 11.4, 88.23, 90.61))
  const attic = volume(w, 2.08, -3.31, 2.12, 4.35, 88.2, 90.36)
  shell(b, parts, attic.p, attic.base, attic.top, ivory, 0x777677)
  windowPane(w, 2.08, 88.57, 1.67, 1.22, 2, -1.135)
  w.ledge(ivory, w.len / 2, 88.24, w.len, 0.28, 0.56, 0.17)
  shop(w, 0.07, 78.1, w.len - 0.14, 0x426c89, 0.44, 3.47)
  w.ledge(ivory, w.len / 2, 81.58, w.len, 0.14, 0.59, 0.23)
  const bow = bay(
    w,
    [
      [3.24, -0.03],
      [4.08, 0.67],
      [5.86, 0.67],
      [6.71, -0.03],
    ],
    82.49,
    88.18,
    ivory,
    parts,
  )
  for (const y of [82.96, 86.03]) {
    windowPane(w, 1.64, y, 1.19, 1.61, 1)
    for (const wall of bow) windowPane(wall, wall.len / 2, y - 0.15, wall.len - 0.14, 1.91, 1)
  }
}

function steppedShops(s: Scene, stairSide: boolean) {
  const { w, b, p, parts, base, near } = s
  const color = stairSide ? 0xc9b9a7 : 0xa2acb5
  const width = stairSide ? 7.63 : w.len,
    low = stairSide ? 81.04 : 80.86
  const upper = panel(w, 0, width, -1.96),
    cornice = 0x724c3d
  shell(b, parts, p, base, low, 0xd6c5ad, 0xa99b91)
  shell(
    b,
    parts,
    [point(upper, 0, 0), point(upper, width, 0), ...p.slice(stairSide ? 4 : 2)],
    low,
    87.04,
    color,
    stairSide ? 0x89847d : 0xc3c2bb,
  )
  const shopWidth = stairSide ? w.len : width
  shop(
    w,
    0.09,
    stairSide ? 78.02 : 77.89,
    shopWidth - 0.19,
    stairSide ? 0x766052 : 0xd5c8ae,
    stairSide ? 0.17 : 0.79,
    2.62,
  )
  w.ledge(stairSide ? iron : ivory, shopWidth / 2, low - 0.02, shopWidth, 0.14, 0.35, 0.14)
  const center = stairSide ? 2.11 : 5.22,
    door = stairSide ? 6.09 : 1.61
  const bow = bay(
    upper,
    [
      [center - 1.74, -0.08],
      [center - 0.87, 0.6],
      [center + 0.87, 0.6],
      [center + 1.74, -0.08],
    ],
    low,
    83.06,
    color,
    parts,
  )
  for (const wall of bow) windowPane(wall, wall.len / 2, low + 0.12, wall.len - 0.18, 1.72, 1, 0, cornice)
  upper.ledge(cornice, center, 83.07, 3.74, 0.12, 0.87, 0.36)
  windowPane(upper, center, 83.98, 3.08, 1.77, 3, 0.02, cornice)
  windowPane(upper, door, 83.98, 1.24, 1.77, 1)
  upper.face('flat', 0x583a32, door - 0.6, low, 1.2, 1.97, 0.06)
  upper.ledge(cornice, door, 83.18, 2.82, 0.31, 1.45, 0.61)
  upper.ledge(cornice, width / 2, 86.61, width, 0.41, 0.84, 0.34)
  if (near) for (let j = 0; j < 17; j++) upper.ledge(0x684535, 0.25 + j * 0.44, 86.32, 0.12, 0.29, 0.38, 0.16)
  if (stairSide) stair(upper, door, 77.99, 1.71, low - 77.99, cornice, parts, near)
}

function endHouse(s: Scene, end: boolean) {
  const { w, p, base, b, parts, near } = s
  const color = end ? 0x9d7461 : 0xc8aa99
  const top = end ? 86.71 : 87.48
  const front = end ? w : panel(w, 0, 6.89, 0)
  const left = end ? 0 : 4.26
  shell(
    b,
    parts,
    end ? [p[0], ...p.slice(5)] : [point(w, 0, 0), ...p.slice(1, 14)],
    base,
    top,
    end ? 0x9aab85 : color,
    0x78797f,
  )
  front.face('flat', color, 0, base, front.len, top - base, 0.014)
  front.face('flat', 0x705346, 0, base, front.len, 80.24 - base, 0.035)
  front.ledge(ivory, front.len / 2, 80.22, front.len, 0.12, 0.31, 0.13)
  garage(
    panel(front, 0, front.len, 0.05),
    end ? 1.48 : 2.14,
    77.8,
    end ? 2.57 : 3.46,
    end ? ivory : 0x493e3b,
    false,
  )
  if (end) {
    garage(panel(front, 0, front.len, 0.05), 4.9, 77.71, 2.66, 0x43514c, true)
    front.face('flat', soot, 6.54, 77.69, 0.87, 2.37, 0.06)
    const flank = new Wall(b, ...p[5], ...p[6])
    for (const y of [81.27, 84.32]) windowPane(flank, 7.71, y, 0.62, 1.25, 1, 0, 0x939d81)
    lotFence(s)
  } else stair(front, 5.6, 77.82, 2.16, 2.46, 0x715951, parts, near)
  const entry = left + 1.42
  front.face('flat', 0x583731, entry - 0.8, 80.29, 1.6, 2.37, 0.09)
  front.ledge(0x594238, entry, 82.94, 2.89, 0.22, 1.51, 0.63)
  for (const d of [-1, 1])
    front.b.rod(0x492f29, front.pt(entry, 83.36, 1.45), front.pt(entry + d * 1.57, 83.02, 1.45), 0.16)
  windowPane(front, entry, 83.93, 1.1, 1.81, 1, 0.06)
  const center = end ? 5.42 : 2.1
  const bow = bay(
    front,
    [
      [center - 1.75, -0.1],
      [center - 0.81, 0.61],
      [center + 0.81, 0.61],
      [center + 1.75, -0.1],
    ],
    80.33,
    end ? 82.94 : 86.21,
    color,
    parts,
  )
  for (const wall of bow) {
    windowPane(wall, wall.len / 2, 80.85, wall.len - 0.18, 1.73, 1)
    if (!end) windowPane(wall, wall.len / 2, 83.93, wall.len - 0.21, 1.81, 1)
  }
  if (end) windowPane(front, center, 83.93, 2.95, 1.79, 3, 0.04)
  for (const y of [86.17, 86.47]) front.ledge(0x715041, front.len / 2, y, front.len, 0.17, 0.71, 0.25)
  if (near)
    for (let j = 0; j < 22; j++)
      front.ledge(0x6c5346, 0.21 + (j * (front.len - 0.42)) / 21, 86.03, 0.078, 0.27, 0.37, 0.16)
}

// Keep the trunk in front of the laundry, clear of the projecting room and tracks.
export function irvingTree(pt: Point): Point {
  return pt[0] === -6046.3 && pt[1] === 2224.7 ? [-6047.2, 2222.23] : pt
}

export function emptyIrvingLot(lot: Building) {
  return lot.id === '0161745' && lot.p.length === 4 && lot.p[0][0] === -6112.51 && lot.p[0][1] === 2232.46
}

// Vertex count and anchor protect edited footprints from stale wall indices.
const sites = new Map<string, [number, number, number, number]>([
  ['0021188', [6, -5307.75, 2, 3]],
  ['0014674', [10, -5319.54, 2, 3]],
  ['0004052', [8, -5284.01, 0, 1]],
  ['0010147', [9, -5326.92, 8, 5]],
  ['0020014', [6, -5341.13, 0, 1]],
  ['0014229', [4, -5401.27, 2, 3]],
  ['0008519', [4, -5413, 3, 0]],
  ['0018413', [4, -5427.12, 3, 0]],
  ['0026973', [15, -6039.31, 1, 2]],
  ['0089059', [10, -6049.9, 1, 2]],
  ['0035006', [8, -6059.95, 7, 4]],
  ['0139593', [8, -6071.43, 7, 0]],
  ['0113149', [10, -6071.67, 0, 1]],
  ['0084226', [10, -6079.02, 0, 1]],
  ['0098893', [14, -6094.34, 0, 5]],
  ['0116378', [15, -6091.39, 0, 1]],
])
export function irvingBuilding(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[] = []) {
  const { p, id } = lot
  const site = sites.get(id)
  if (!site || p.length !== site[0] || p[0][0] !== site[1]) return
  const base = Math.min(lot.base, ...p.map((pt) => b.at(...pt))) - 0.43
  const wall = new Wall(b, ...p[site[2]], ...p[site[3]])
  const w = id === '0116378' ? panel(wall, wall.len - 6.89, wall.len, 0) : wall
  const s: Scene = { b, p, base, near, owned, w, parts: [] }
  switch (id) {
    case '0021188':
      crepevine(s)
      break
    case '0014674':
      blueHouse(s)
      break
    case '0004052':
      cornerHall(s)
      break
    case '0010147':
      missionFront(s)
      break
    case '0026973':
      laundry(s)
      break
    case '0089059':
      dormer(s)
      break
    case '0035006':
      balconies(s)
      break
    case '0139593':
      whiteBay(s)
      break
    case '0113149':
    case '0084226':
      steppedShops(s, id === '0113149')
      break
    case '0098893':
    case '0116378':
      endHouse(s, id === '0098893')
      break
    default:
      shops(s, id)
  }
  lot.top = Math.max(...s.parts.map((part) => part.top))
  return recordProfile(lot, s.parts)
}
