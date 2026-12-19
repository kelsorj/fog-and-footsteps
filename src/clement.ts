import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, bay, ivory, point, railing, shell, windowPane } from './houseDetails'
import { block, sign, type Site } from './marquee'
import { recordProfile } from './surveyLevels'

// First easting, ring size, and left and right corners at pavement level.
// The source outlines sometimes follow the projecting second floor instead.
const lots = new Map<string, [number, number, number, number]>([
  ['0034563', [-4839.45, 12, 6, 7]],
  ['0017269', [-4841.46, 6, 0, 1]],
  ['0019377', [-4826.24, 4, 3, 0]],
  ['0031528', [-4826.21, 11, 0, 6]],
  ['0054238', [-4809.06, 15, 9, 14]],
  ['0093735', [-4806.41, 15, 2, 8]],
  ['0008091', [-5309.83, 8, 2, 3]],
  ['0008761', [-5277.8, 4, 2, 3]],
])

const bronze = 0x403731,
  shadow = 0x141c21,
  cream = 0xf4e7c8,
  brick = 0x944631

function door(w: Wall, u: number, width = 1.05, trim = bronze) {
  const y = w.b.at(...point(w, u, 0.1))
  w.face('flat', shadow, u - width / 2, y - 0.45, width, 3.19, 0.04)
  w.ledge(trim, u, y + 2.34, width, 0.12, 0.13, 0.1)
  w.face('flat', trim, u - width / 2 + 0.07, y - 0.36, width - 0.14, 2.64, 0.065)
  w.face('flat', 0x26343c, u - width / 2 + 0.14, y + 0.39, width - 0.28, 1.77, 0.08)
  w.ledge(0xc3ae82, u + width / 2 - 0.123, y + 1.02, 0.044, 0.38, 0.087, 0.14)
}

function shade(w: Wall, l: number, r: number, y: number, depth: number, colors: number[], stripes = 1) {
  for (let i = 0; i < stripes; i++) {
    const a = l + ((r - l) * i) / stripes,
      b = l + ((r - l) * (i + 1)) / stripes
    const color = colors[i % colors.length]
    w.b.quad(
      'flat',
      color,
      w.pt(a, y, depth),
      w.pt(b, y, depth),
      w.pt(b, y + 0.43, 0.04),
      w.pt(a, y + 0.43, 0.04),
    )
    w.face('flat', color, a, y - 0.41, b - a, 0.42, depth)
    for (const x of [a, b])
      if (x === l || x === r)
        w.b.triangle('flat', color, w.pt(x, y, 0.04), w.pt(x, y, depth), w.pt(x, y + 0.43, 0.04))
  }
}

function cornice(w: Wall, y: number, color: number, near: boolean) {
  w.ledge(color, w.len / 2, y, w.len + 0.14, 0.19, 0.55, 0.23)
  w.ledge(color, w.len / 2, y - 0.44, w.len, 0.12, 0.27, 0.11)
  if (near) for (let x = 0.18; x < w.len - 0.1; x += 0.36) w.ledge(color, x, y - 0.2, 0.15, 0.29, 0.32, 0.16)
}

function oriels(s: Site, y: number, top: number, tint: number, trim: number) {
  const { w, lot, parts, near } = s
  const round = lot.id === '0054238',
    square = lot.id === '0034563'
  const half = square ? 1.28 : lot.id === '0017269' ? 1.46 : w.len / 4 - 0.145
  for (const u of [w.len * 0.25, w.len * 0.75]) {
    const l = u - half,
      r = u + half
    const profile: Point[] = round
      ? Array.from({ length: 8 }, (_, i) => [
          u - half * Math.cos((i * Math.PI) / 7),
          1.25 * Math.sin((i * Math.PI) / 7) - 0.02,
        ])
      : [
          [l, -0.025],
          [l + (square ? 0.1 : 0.8), 1.08],
          [r - (square ? 0.1 : 0.8), 1.08],
          [r, -0.025],
        ]
    const walls = bay(w, profile, y, top, tint, parts)
    for (const [j, f] of walls.entries()) {
      const center = j === (walls.length - 1) / 2
      const frame = round ? 0xcc9378 : trim
      f.ledge(frame, f.len / 2, y + 0.16, f.len + 0.06, 0.109, 0.18, 0.06)
      f.ledge(frame, f.len / 2, top - 0.16, f.len + 0.06, 0.15, 0.23, 0.085)
      if (round && j % 2 === 0) continue
      const bottom = y + (lot.id === '0093735' ? 1.03 : 0.79)
      const span = f.len * (round ? 0.97 : 0.85)
      if (!near) {
        f.face('flat', shadow, (f.len - span) / 2, bottom, span, top - bottom - 0.58, 0.04)
        continue
      }
      if (square && center) {
        for (const sign of [-1, 1])
          windowPane(f, f.len / 2 + sign * 0.565, bottom, 0.98, 2.32, 1, 0.02, cream)
      } else
        windowPane(
          f,
          f.len / 2,
          bottom,
          span,
          top - bottom - (lot.id === '0093735' ? 1.32 : 0.71),
          1,
          0.015,
          frame,
        )
      f.ledge(trim, f.len / 2, top - 0.35, f.len + 0.02, 0.075, 0.12, 0.07)
    }
  }
}

function shops(s: Site, ring: Point[]) {
  const { lot, w, parts, near } = s
  const body = (y: number, color: number) => shell(w.b, parts, ring, lot.base - 2, y, color)
  if (lot.id === '0019377') {
    body(64.4, 0xd4d8d5)
    w.face('flat', brick, 0, 54, w.len, 5, 0.017)
    windowPane(w, w.len / 2, 59.4, w.len - 0.85, 2.95, 5, 0.02, 0x26333c)
    if (!near) return
    for (let y = 62.46; y < 64.4; y += 0.17) w.ledge(0xb4bebb, w.len / 2, y, w.len, 0.023, 0.042, 0.025)
    windowPane(w, 1.87, 56.52, 2.94, 2.21, 1, 0.04, bronze)
    door(w, 4.16, 1.54, shadow)
    door(w, 5.89, 1.21)
    w.ledge(shadow, w.len / 2, 59.11, w.len, 0.98, 1.22, 0.57)
    sign(s, w, 'grill', w.len / 2, 58.69, w.len - 0.07, 0.89, 1.198, ['MOORE'], '#ee915a', '#171715')
    return
  }
  if (lot.id === '0034563') {
    body(64.2, 0xe6cd91)
    if (near)
      for (let y = 59.58; y < 64.2; y += 0.22) w.ledge(0xb69a69, w.len / 2, y, w.len, 0.03, 0.04, 0.03)
    oriels(s, 59.63, 63.81, 0xe1c78c, cream)
    shade(w, 0.27, w.len - 0.21, 63.99, 1.37, [0x534b39])
    w.ledge(cream, w.len / 2, 63.56, w.len - 0.38, 0.14, 1.41, 0.69)
    if (!near) return
    windowPane(w, 4.18, 60.05, 1.54, 2.75, 2, 0.06, bronze)
    railing(w, 4.23, 59.7, 1.89, 0.99)
    w.face('flat', 0x61746c, 0.36, 55.08, 6.69, 3.29, 0.047)
    windowPane(w, 3.69, 56.7, 6.45, 1.69, 4, 0.06, shadow)
    door(w, 3.95, 1.28, shadow)
    door(w, 7.79, 0.99)
    w.ledge(0x7b784c, 3.65, 58.89, 6.97, 1.21, 1.37, 0.64)
    sign(s, w, 'thai', 3.65, 58.37, 6.86, 0.93, 1.34, ["King's Thai Cuisine #2"], '#fff2c8', '#686339')
  } else if (lot.id === '0017269') {
    body(63.43, 0xd08c85)
    w.face('flat', 0xa22325, 0, 54, w.len, 5.52, 0.013)
    oriels(s, 59.42, 63.21, 0xd79086, 0x2c5848)
    cornice(w, 63.43, 0x22514b, near)
    if (!near) return
    for (let y = 55.46; y < 58.32; y += 0.18) w.face('flat', 0x8a2226, 0.04, y, w.len - 0.08, 0.018, 0.026)
    door(w, 0.69, 0.98, ivory)
    door(w, 2.18, 1.68, shadow)
    const glass = 0x223239
    w.face('flat', glass, 3.42, 56.83, 3.94, 1.08, 0.059)
    for (const x of [3.67, 7.11]) arch(w, x, 57, 0.25, 0.76, 0.42, 0.066, glass, glass)
    w.face('flat', glass, 3.67, 57.88, 3.44, 0.3, 0.073)
    for (const x of [4.41, 6.37]) w.ledge(shadow, x, 57.51, 0.079, 1.37, 0.102, 0.12)
    w.ledge(bronze, 5.39, 56.81, 3.88, 0.1, 0.27, 0.12)
    w.ledge(ivory, w.len / 2, 58.95, w.len, 1.19, 1.24, 0.61)
    sign(
      s,
      w,
      'dumplings',
      w.len / 2,
      58.43,
      w.len - 0.12,
      1.07,
      1.25,
      ['Dumpling King'],
      '#8f2024',
      '#edece9',
    )
  } else if (lot.id === '0031528') {
    body(64.89, 0xead8a1)
    oriels(s, 59.74, 64.1, 0xe8dbab, ivory)
    cornice(w, 64.87, ivory, near)
    shade(w, 0.07, 6.13, 58.14, 1.29, [0xde7e51, 0xf9ce8b], 5)
    if (!near) return
    windowPane(w, 2.02, 56.32, 3.26, 2.04, 3, 0, bronze)
    door(w, 4.98, 1.99)
    door(w, 6.71, 1.07)
    windowPane(w, 3.76, 58.61, 7.02, 0.89, 7, 0.02, 0x927043)
    sign(s, w, 'genki', 3.14, 58.68, 3.83, 0.68, 1.19, ['G E N K I'], '#fff4df', '#94462d')
    w.ledge(0x7b502e, 3.14, 59.04, 3.95, 0.79, 0.21, 1.068)
  } else if (lot.id === '0054238') {
    body(64.6, 0xad4f49)
    oriels(s, 59.94, 64.58, 0xb24f4c, 0x842f30)
    w.face('flat', 0xacaeaa, 1.09, 55.26, 5.21, 3.52, 0.031)
    if (!near) return
    door(w, 0.56, 0.89)
    door(w, 6.94, 1.01)
    windowPane(w, 3.68, 58.98, 4.58, 0.81, 3, 0.02, bronze)
    for (let y = 55.9; y < 58.74; y += 0.108) w.ledge(0x787c79, 3.69, y, 5.21, 0.024, 0.06, 0.061)
    w.ledge(0x677074, 3.68, 58.79, 5.36, 0.27, 0.32, 0.17)
    w.ledge(0x1b643f, 3.78, 61.04, 0.17, 1.08, 1.64, 1.17)
  } else {
    body(64.18, 0xe7d7b7)
    oriels(s, 59.87, 64.14, 0xe8dec7, ivory)
    shade(w, 1.37, 7.41, 59.13, 1.39, [0x522932])
    w.ledge(0x522932, 4.39, 58.61, 6.04, 1.07, 0.14, 1.36)
    if (!near) return
    door(w, 0.76, 0.96)
    windowPane(w, 3.49, 56.73, 3.88, 1.98, 2, 0.03, cream)
    door(w, 6.36, 1.55, bronze)
    sign(
      s,
      w,
      'restaurant',
      4.39,
      58.16,
      5.99,
      0.446,
      1.456,
      ['SINCE 1979   VIETNAMESE RESTAURANT'],
      '#ffeac5',
      '#522932',
    )
  }
}

function produce(s: Site, l: number, r: number) {
  const { w, near } = s
  const y = w.b.at(...point(w, (l + r) / 2, 0.7))
  block(s, l, r, 0.28, 1.29, y - 0.59, y + 0.78, 0x553521)
  if (!near) return
  const colors = [0xb8361b, 0x759545, 0xe79627, 0xa3b725, 0xe0b64a]
  const n = Math.floor((r - l) / 0.69),
    step = (r - l) / n
  for (let i = 0; i < n; i++) {
    const x = l + (i + 0.5) * step
    for (let row = 0; row < 2; row++) {
      const z = 1.01 - row * 0.47,
        bottom = y + 0.81 + row * 0.21
      w.ledge(0xb38650, x, bottom, step - 0.03, 0.195, 0.47, z)
      for (let j = -1; j <= 1; j++)
        w.ledge(
          colors[(i + row * 2) % colors.length],
          x + j * step * 0.28,
          bottom + 0.133,
          0.17,
          0.137,
          0.32,
          z,
        )
    }
    w.ledge(cream, x, y + 0.846, 0.21, 0.138, 0.025, 1.263)
  }
}

function market(s: Site) {
  const { w, lot, near, parts } = s
  const front = new Wall(w.b, ...lot.p[0], ...lot.p[1])
  const side = new Wall(w.b, ...lot.p[3], ...lot.p[4])
  shell(w.b, parts, lot.p, 56.1, 64.46, brick)
  block(s, 6.51, w.len, -0.42, 0.12, 64.32, 65.56, brick)
  for (const f of [front, w]) {
    f.ledge(0x6a3126, f.len / 2, 64.38, f.len, 0.17, 0.42, 0.16)
    f.ledge(0x733226, f.len / 2, 64.09, f.len, 0.09, 0.24, 0.09)
  }
  w.ledge(0x733226, 11.15, 65.52, w.len - 6.38, 0.18, 0.4, 0.17)
  w.face('flat', shadow, 0.13, 58.46, w.len - 0.39, 3.12, 0.027)
  front.face('flat', shadow, 0.17, 58.13, front.len - 0.32, 3.52, 0.04)
  windowPane(w, 11.14, 62.29, 8.06, 1.38, 9, 0.02, bronze)
  shade(w, 6.55, 15.71, 61.64, 1.91, [0x789338])
  w.ledge(0x94a346, 11.13, 62.13, 9.16, 0.98, 0.16, 1.84)
  produce(s, 6.78, 9.79)
  produce(s, 11.85, 15.21)
  // The produce counter continues around the corner. Keep its collision
  // profile on the display, clear of the entrance and awning above it.
  const returnSite = { ...s, w: side }
  block(returnSite, 0, 5.76, -0.38, 0.08, 64.32, 65.56, brick)
  side.ledge(0x733226, 2.88, 65.52, 5.88, 0.18, 0.4, 0.17)
  side.ledge(0x6a3126, side.len / 2, 64.38, side.len, 0.17, 0.42, 0.16)
  windowPane(side, 2.99, 62.26, 5.03, 1.43, 4, 0.02, bronze)
  side.face('flat', shadow, 0.23, 58.39, 5.31, 3.12, 0.028)
  shade(side, -1.8, 16.32, 61.64, 1.39, [0x285239])
  side.ledge(0x27553b, 7.26, 62.13, 18.12, 0.98, 0.16, 1.32)
  produce(returnSite, 0.32, 5.63)
  if (!near) return
  windowPane(front, 1.68, 59.13, 2.97, 2.38, 2, 0.05, ivory)
  door(front, 3.98, 1.33)
  windowPane(w, 1.09, 59.16, 1.72, 2.17, 1, 0.04, shadow)
  door(w, 2.91, 1.57, 0x344e58)
  windowPane(w, 4.99, 59.22, 2.47, 2.12, 2, 0.04, shadow)
  door(w, 10.86, 1.91)
  for (const x of [6.52, 15.56]) w.ledge(0x628779, x, 60.08, 0.27, 3.95, 0.29, 0.16)
  w.ledge(0x732c21, 3.25, 62.28, 6.48, 1.48, 0.21, 0.11)
  sign(
    s,
    w,
    'wine',
    3.25,
    61.67,
    6.35,
    1.12,
    0.232,
    ['WINE   CABLE CAR   BEER', 'LIQUOR & GROCERY'],
    '#fff2dc',
    '#742e23',
  )
  sign(s, w, 'fruit', 11.13, 61.72, 9.12, 0.83, 1.94, ['APPLE LAND PRODUCE'], '#284674', '#b1bc54')
  w.ledge(0x99291d, 6.29, 62.68, 0.28, 0.91, 2.08, 1.13)
  for (const direction of [-1, 1]) {
    const blade = new Wall(
      w.b,
      ...point(w, 6.29 + 0.15 * direction, 1.13 + direction),
      ...point(w, 6.29 + 0.15 * direction, 1.13 - direction),
    )
    sign(
      s,
      blade,
      'blade' + direction,
      1,
      62.3,
      1.99,
      0.74,
      0.009,
      ['CABLE CAR', 'LIQUOR'],
      'white',
      '#a02a1b',
    )
  }
  door(side, 11.54, 1.32, 0x754833)
  door(side, 21.62, 1.23, 0x754833)
  sign(
    s,
    side,
    'return',
    7.33,
    61.83,
    8.88,
    0.62,
    1.42,
    ['FRESH FRUIT   •   VEGETABLES'],
    '#f6e7bd',
    '#27553b',
  )
  for (const x of [14.58, 17.6, 19.8]) {
    arch(side, x, 60.02, 0.63, 1.97, 0.29, 0.05, 0x763427, 0x3a3432)
    for (let j = -2; j < 3; j++) side.ledge(bronze, x + 0.22 * j, 61.05, 0.045, 2.1, 0.065, 0.099)
  }
}

function bank(s: Site) {
  const { w, lot, parts, near } = s
  shell(w.b, parts, lot.p, 54.4, 67.33, 0xddd8c9)
  const stone = 0xece8df
  for (const f of [w, new Wall(w.b, ...lot.p[1], ...lot.p[2])]) {
    const n = f === w ? 3 : 4,
      stride = (f.len - 1.58) / n
    cornice(f, 67.23, stone, near)
    f.ledge(0xb9b0a3, f.len / 2, 66.27, f.len, 0.24, 0.32, 0.13)
    f.ledge(stone, f.len / 2, 65.78, f.len, 0.21, 0.43, 0.18)
    f.ledge(0x9f9c94, f.len / 2, 56.04, f.len, 4, 0.12, 0.045)
    if (near) for (let y = 58.13; y < 65.65; y += 0.49) f.face('flat', 0xc2bdb1, 0, y, f.len, 0.022, 0.012)
    for (let i = 0; i <= n; i++) {
      const u = 0.79 + stride * i
      const access = f === w && i === 1
      f.ledge(stone, u, 61.83, 1.12, 7.59, 0.41, 0.18)
      f.ledge(0xc9c4b9, u, 58.17, 1.46, 0.34, 0.56, 0.21)
      f.ledge(stone, u, 65.38, 1.49, 0.43, 0.67, 0.23)
      if (near)
        for (let j = -2; j <= 2; j++) f.ledge(0xd7d2c6, u + j * 0.193, 61.76, 0.066, 6.91, 0.064, 0.399)
      const t: Site = { ...s, w: f }
      block(t, u - 0.82, u + 0.82, -0.48, 0.15, 67.31, 68.68, stone)
      f.ledge(stone, u, 68.68, 1.77, 0.16, 0.77, -0.11)
      if (i === n) continue
      const x = u + stride / 2
      const y = access ? w.b.at(...point(w, x, 0.09)) - 0.2 : 58.08
      f.ledge(stone, x, 68.33, stride - 1.48, 0.18, 0.38, -0.15)
      if (near) for (let j = -6; j <= 6; j++) f.ledge(stone, x + j * 0.28, 67.78, 0.102, 0.99, 0.13, -0.14)
      if (access) f.face('flat', 0x8d857b, x - 1.71, y, 3.42, 65.66 - y, 0.13)
      arch(f, x, y, 1.34, 63.07 - y, 1.35, 0.226, stone, shadow)
      if (!near) continue
      for (let h = 59; h <= 63; h += 1.24) f.ledge(0x323438, x, h, 2.61, 0.055, 0.079, 0.267)
      f.ledge(0x323438, x, (y + 63.1) / 2, 0.083, 63.1 - y, 0.09, 0.264)
      f.ledge(stone, x, 64.45, 0.42, 0.52, 0.27, 0.29)
      if (access) {
        f.ledge(0x715035, x, y + 1.62, 2.6, 0.12, 0.18, 0.35)
        for (const sign of [-1, 1]) f.ledge(0xd7b06e, x + sign * 0.14, y + 1.45, 0.06, 0.59, 0.14, 0.4)
      }
    }
  }
}

export function clementBuilding(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const face = lots.get(lot.id)
  if (!face || lot.p[0]?.[0] !== face[0] || lot.p.length !== face[1]) return
  const [, , left, right] = face
  const w = new Wall(b, ...lot.p[left], ...lot.p[right])
  const s: Site = { w, lot, near, owned, parts: [] }
  if (lot.id === '0008091') market(s)
  else if (lot.id === '0008761') bank(s)
  else shops(s, right > left + 1 ? [...lot.p.slice(0, left + 1), ...lot.p.slice(right)] : lot.p)
  lot.top = Math.max(...s.parts.map((p) => p.top))
  return recordProfile(lot, s.parts)
}
