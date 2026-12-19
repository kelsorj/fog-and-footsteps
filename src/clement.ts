import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, bay, hip, ivory, volume, point, railing, shell, stair, windowPane } from './houseDetails'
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
  ['0020392', [-5589.01, 6, 0, 1]],
  ['0142406', [-5581.47, 6, 0, 1]],
  ['0038638', [-5452.76, 7, 3, 0]],
  ['0020146', [-5471.65, 6, 0, 1]],
  ['0023667', [-5441.68, 8, 4, 5]],
  ['0060720', [-5469.81, 12, 10, 11]],
  ['0017719', [-5595.13, 10, 8, 9]],
  ['0077450', [-5596.58, 4, 0, 1]],
  ['0006095', [-5478.74, 9, 7, 8]],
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
      if (lot.id === '0038638') {
        windowPane(f, f.len / 2, bottom + 0.08, span, 1.59, center ? 3 : 1, 0.02, trim)
      } else if (square && center) {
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

// At 1000 Clement the name of the west laundry was projected onto
// several unrelated fronts. Separate each lease and its upper floors.
function washBlock(s: Site) {
  const { w, lot, near, parts } = s
  const width = w.len
  if (lot.id === '0038638') {
    shell(w.b, parts, lot.p.slice(0, 4), lot.base - 2, 63.78, 0xe2cbb6)
    oriels(s, 59.82, 63.81, 0xe6cfbb, 0xeedecf)
    w.face('flat', shadow, 0.47, 55.15, width - 0.94, 4.35, 0.02)
    windowPane(w, width / 2, 56.3, width - 3.96, 2.68, 4, 0.048, 0x4f575b)
    for (const x of [1.25, width - 1.25]) door(w, x, 1.26, shadow)
    const blue = 0x146b9b
    shade(w, 0.6, width - 0.6, 59.28, 1.38, [blue])
    w.face('flat', blue, 0.6, 58.39, width - 1.2, 0.9, 1.387)
    sign(
      s,
      w,
      'wash',
      width / 2,
      58.41,
      width - 1.39,
      0.86,
      1.41,
      ['1010 Wash & Dry', 'Laundromat'],
      '#fffdf0',
      '#146b9b',
    )
    return
  }
  const clay = lot.id === '0023667'
  const orange = lot.id === '0020146'
  const top = clay ? 67.11 : orange ? 66.38 : 66.46
  const coat = clay ? 0xefdca9 : orange ? 0xe9d9b9 : 0xeee9e4
  shell(w.b, parts, lot.p, lot.base - 2, top, coat)
  const middle = top - 6.62
  const paint = clay ? 0x146458 : orange ? 0xd57c32 : 0x25262b
  w.ledge(ivory, width / 2, top - 0.08, width + 0.11, 0.18, 0.26)
  for (const floor of [0, 1]) {
    const y = middle + floor * 3.04
    if (clay) {
      windowPane(w, 3.18, y, 2.31, 1.98, 2)
      windowPane(w, 8.21, y, floor ? 2.27 : 3.05, 1.86, floor ? 2 : 3)
      w.ledge(0x727674, 3.17, y - 0.09, 3.12, 0.14, 1.17, 0.52)
      if (near) {
        railing(w, 3.17, y, 3.07, 1.04)
        for (const x of [2.34, 2.91]) {
          w.b.rod(0x626764, w.pt(x, y, 1.06), w.pt(x + 1.16, y + 3.24, 1.06), 0.041)
        }
        for (let i = 1; i <= 10; i++)
          w.ledge(0x828581, 2.62 + i * 0.106, y + i * 0.294, 0.64, 0.05, 0.06, 1.06)
      }
    } else if (orange) {
      for (const x of [2.21, 7.34]) windowPane(w, x, y, 2.09, 1.89, 2)
    } else if (floor) {
      for (const x of [3.11, 5.25]) windowPane(w, x, y, 1.08, 1.92, 1)
    } else {
      arch(w, 1.6, y - 0.19, 1.25, 1.72, 0.58, 0.055, ivory, 0x4a3d3b)
      windowPane(w, 1.6, y - 0.14, 1.15, 1.34, 2, 0.062, bronze)
      w.ledge(ivory, 1.6, y + 0.07, 2.48, 0.54, 0.21, 0.13)
      windowPane(w, 5.27, y, 1.39, 2.08, 2)
      if (near) railing(w, 1.6, y - 0.23, 2.52, 0.16)
    }
  }
  if (clay) {
    const side = new Wall(w.b, ...lot.p[5], ...lot.p[6])
    for (const y of [middle, middle + 3.04])
      for (const x of [2.2, 6.77]) windowPane(side, x, y, 2.08, 1.88, 2)
    windowPane(side, 2.4, 56.47, 4.29, 2.38, 2, 0.04, bronze)
    shade(side, 0, side.len, 59.26, 1.1, [paint])
    const rear = new Wall(w.b, ...lot.p[7], ...lot.p[0])
    for (const y of [middle, middle + 3.04])
      for (const x of [1.59, 4.12, 6.88, 9.68]) windowPane(rear, x, y, x === 4.12 ? 1.04 : 1.78, 1.8, 2)
    door(rear, 4.09, 1.44)
    rear.ledge(bronze, 4.09, 59.06, 2.85, 0.16, 0.93, 0.42)
    const chimney = volume(w, 8.71, -6.88, 2.06, 2.09, top - 0.04, 69.39)
    shell(w.b, parts, chimney.p, chimney.base, chimney.top, coat)
    door(w, 1.84, 1.47, bronze)
    windowPane(w, 4.18, 56.44, 2.44, 2.42, 1, 0.043, bronze)
    windowPane(w, 8.18, 56.44, 4.89, 2.42, 3, 0.043, bronze)
    shade(w, 0.16, width, 59.26, 1.15, [paint])
    w.ledge(paint, width / 2, 59.08, width - 0.23, 0.73, 0.1, 1.15)
    sign(
      s,
      w,
      'clay',
      width / 2,
      58.76,
      width - 0.47,
      0.65,
      1.22,
      ['The Clay Pot House'],
      '#ff8e85',
      '#126154',
    )
    return
  }
  if (orange) {
    w.face('flat', paint, 0, 54.2, width, 4.85, 0.02)
    for (const x of [1.05, width - 1.05]) door(w, x, 1.19, bronze)
    windowPane(w, width / 2, 55.78, width - 3.92, 2.62, 4, 0.04, bronze)
    w.ledge(paint, width / 2, 58.86, width, 0.97, 0.5, 0.24)
  } else {
    door(w, 1.09)
    windowPane(w, 4.27, 55.24, 5.02, 2.49, 3, 0.048, 0x7c8387)
    shade(w, 0.04, width - 0.04, 58.39, 1.12, [paint])
    w.ledge(paint, width / 2, 58.17, width - 0.075, 1.03, 0.12, 1.095)
  }
}

// A recessed entrance beside the old shop, with a single projecting
// room above the three short ground-floor windows.
function cedarCorner(s: Site) {
  const { lot, w, parts, near } = s
  const green = 0x375348
  if (lot.id === '0077450') {
    shell(w.b, parts, lot.p, lot.base - 2, 57.12, 0xb75d49)
    const u = w.len / 2
    w.ledge(0x963d31, u, 56.48, w.len, 0.18, 0.46, 0.2)
    w.b.quad(
      'flat',
      0x986548,
      w.pt(0, 56.52, 0.47),
      w.pt(w.len, 56.52, 0.47),
      w.pt(w.len, 57.17, 0),
      w.pt(0, 57.17, 0),
    )
    if (near)
      for (let x = 0.09; x < w.len; x += 0.19)
        w.b.rod(0xb27c5a, w.pt(x, 56.52, 0.47), w.pt(x, 57.17, 0), 0.063)
    w.face('flat', 0xdebf9b, 0.59, 51.46, w.len - 1.22, 1.55, 0.015)
    windowPane(w, 2.74, 52.88, 4.37, 2.1, 2, 0.034, bronze)
    windowPane(w, 6.19, 52.88, 1.89, 2.11, 2, 0.034, bronze)
    w.ledge(0x863c30, 2.7, 55.07, 4.6, 0.19, 0.36, 0.14)
    return
  }
  const side = new Wall(w.b, ...lot.p[7], ...lot.p[8])
  const wall = 0xe4bc94
  shell(w.b, parts, lot.p, lot.base - 2, 61.12, wall)
  for (const f of [w, side]) {
    cornice(f, 60.57, green, near)
    f.ledge(green, f.len / 2, 55.95, f.len, 0.18, 0.34, 0.13)
    if (near)
      for (let y = 56.13; y < 60; y += 0.17) f.ledge(0xcda47f, f.len / 2, y, f.len, 0.023, 0.019, 0.011)
    const panes = f === w ? [1.47, 3.12, 4.77, 12.93] : [1.33, 4.01, 6.78, 10.07, 13.44, 15.18, 16.92]
    for (const u of panes) {
      windowPane(f, u, 56.79, 1.13, 2.51, 1, 0.03, green)
      f.ledge(green, u, 59.33, 1.27, 0.12, 0.23, 0.084)
    }
  }
  const crown = bay(
    w,
    [
      [7.76, -0.04],
      [8.66, 0.78],
      [9.95, 0.78],
      [10.77, -0.04],
    ],
    56.06,
    59.91,
    wall,
    parts,
  )
  for (const f of crown) {
    windowPane(f, f.len / 2, 56.91, f.len - 0.08, 2.45, 1, 0.017, green)
    for (const y of [56.12, 59.83]) f.ledge(green, f.len / 2, y, f.len + 0.09, 0.14, 0.28, 0.08)
  }
  w.face('flat', green, 0, 50.66, 6.55, 5.29, 0.025)
  for (const x of [1.07, 3.44, 4.56]) windowPane(w, x, 51.93, 1, 3.63, 1, 0.043, bronze)
  for (const x of [2.29, 5.95]) door(w, x, 1.06, bronze)
  windowPane(w, 9.28, 53.47, 2.71, 1.87, 3, 0.02, green)
  w.face('flat', bronze, 8.77, 51.96, 1.07, 0.51, 0.034)
  const y = w.b.at(...point(w, 12.91, 0.1))
  w.face('flat', green, 11.86, y - 0.29, 2.11, 55.51 - y, 0.03)
  w.face('flat', bronze, 12.03, y + 0.44, 1.77, 54.56 - y, 0.06)
  w.ledge(green, 12.91, 55.21, 2.32, 0.15, 0.34, 0.16)
  stair(w, 12.91, y, 1.86, 0.57, 0xac9b87, parts, near)
  for (const x of [2.43, 6.29, 10.14, 13.5, 15.26, 17.02])
    windowPane(side, x, 52.31, 1.2, 2.77, 1, 0.02, green)
}

// Upper corner turret and paired, shallow V-shaped windows. The long
// blank plinth faces the avenue. The row of stores faces Clement.
function laundryCorner(s: Site) {
  const { w, lot, parts, near } = s
  const p = lot.p,
    rose = 0xe2b5a2,
    trim = 0x4d6359,
    cap = 62.87
  const side = new Wall(w.b, ...p[3], ...p[4])
  const bend = new Wall(w.b, ...p[4], ...p[7])
  const body = [...p.slice(0, 5), p[7], p[8]]
  shell(w.b, parts, body, lot.base - 2, cap, rose)
  const arc: Point[] = Array.from({ length: 9 }, (_, j) => {
    const angle = (Math.PI * j) / 8
    return [(bend.len * (1 - Math.cos(angle))) / 2 - 0.03 * Math.cos(angle), 1.77 * Math.sin(angle) - 0.043]
  })
  const turret = bay(bend, arc, 57.83, cap, rose, parts)
  for (const [j, f] of turret.entries()) {
    if (j % 2 === 0) windowPane(f, f.len / 2, 58.67, f.len - 0.06, 2.27, 1, 0.03, trim)
    cornice(f, 62.53, trim, near)
  }
  windowPane(bend, bend.len / 2, 54.16, bend.len - 0.18, 2.65, 2, 0.04, bronze)
  shade(bend, 0, bend.len, 57.19, 0.89, [0x711c28])
  for (const f of [w, side]) cornice(f, 62.53, trim, near)
  function pair(f: Wall, x: number) {
    const wings = bay(
      f,
      [
        [x - 1.21, -0.03],
        [x, 0.58],
        [x + 1.21, -0.03],
      ],
      57.84,
      61.92,
      rose,
      parts,
    )
    for (const u of wings) {
      windowPane(u, u.len / 2, 58.66, u.len - 0.14, 2.23, 1, 0.028, trim)
      u.ledge(0xc5957e, u.len / 2, 61.83, u.len + 0.04, 0.1, 0.13, 0.063)
    }
  }
  pair(side, 5.05)
  door(side, 0.98, 1.09, trim)
  windowPane(side, 1.39, 58.66, 1.17, 2.22, 1, 0.036, trim)
  windowPane(side, 8.74, 58.66, 2.31, 2.22, 2, 0.036, trim)
  windowPane(side, 11.3, 59.8, 1.01, 0.9, 1, 0.036, trim)
  for (const u of [1.66, 8.93, 13.02, 22.91, 27.01]) pair(w, u)
  for (const u of [5.29, 16.27, 19.65, 31.23]) windowPane(w, u, 58.66, 2.6, 2.22, 2, 0.027, trim)
  const shop = (l: number, r: number, paint: number, text: string) => {
    const width = r - l,
      u = (r + l) / 2
    const ground = w.b.at(...point(w, u, 0.2))
    w.face('flat', paint, l, ground - 0.55, width, 57.78 - ground, 0.019)
    const end = l + width * 0.63
    windowPane(w, (l + end) / 2, ground + 0.57, end - l - 0.37, 2.36, 3, 0.037, bronze)
    door(w, end + 0.69, 1.23, bronze)
    windowPane(w, (end + 1.31 + r) / 2, ground + 0.57, r - end - 1.63, 2.36, 1, 0.037, bronze)
    const ink = '#fff4dc'
    const bg = '#' + paint.toString(16).padStart(6, '0')
    shade(w, l, r, 57.29, 0.88, [paint])
    w.ledge(paint, u, 57.04, width - 0.01, 1.21, 0.12, 0.89)
    if (text) sign(s, w, 'store' + l, u, 56.53, width - 0.26, 0.95, 0.98, [text], ink, bg)
  }
  shop(0, 4.78, 0x711c28, '')
  shop(4.89, 10.88, 0x2a3335, '')
  shop(11.05, 18.91, 0x791625, 'Cafe la Flore')
  shop(19.06, 25.93, 0x1c1f22, 'WONG')
  const end = w.len,
    entrance = 29.97
  w.face('flat', brick, 26.04, 53.17, end - 26.04, 1.68, 0.025)
  windowPane(w, 27.72, 54.84, 3.19, 2.21, 2, 0.042, ivory)
  windowPane(w, 32.47, 54.84, 3.13, 2.21, 2, 0.042, ivory)
  door(w, entrance + 0.16, 1.42, 0xa14534)
  w.ledge(cream, (26 + end) / 2, 57.47, end - 26, 0.98, 0.21, 0.098)
  sign(
    s,
    w,
    'laundry',
    (26 + end) / 2,
    57.1,
    end - 26.31,
    0.75,
    0.22,
    ['CLEMENT LAUNDRY'],
    '#972b2b',
    '#f9ecd3',
  )
}

// The shop is one story deep to the sidewalk, then steps down behind
// the front hall. Next door the stair sits within the parcel, below a
// narrow side roof beside the hipped portion of the house.
function sideStreet(s: Site) {
  const { lot, w, parts, near } = s
  const p = lot.p
  if (lot.id === '0020392') {
    const left = point(w, -0.05, -16.84),
      right = point(w, w.len + 0.04, -16.84)
    shell(w.b, parts, [p[0], p[1], right, left], lot.base - 2, 57.46, 0x282524)
    shell(w.b, parts, [left, right, ...p.slice(2)], lot.base - 2, 55.36, 0xc9bfae)
    w.ledge(shadow, w.len / 2, 57.43, w.len + 0.07, 0.19, 0.24, 0.12)
    w.face('flat', 0x38492e, 0.14, 51.41, 4.91, 1.47, 0.04)
    windowPane(w, 2.61, 52.77, 4.84, 2.42, 3, 0.035, 0x90928b)
    door(w, 6.23, 1.74, shadow)
    shade(w, 0.04, w.len - 0.04, 55.59, 1.1, [0x222029])
    return
  }
  const left = point(w, 2.06, 0),
    depth = 10.36,
    plaster = 0xd0c3ae
  const main = new Wall(w.b, ...left, ...p[1])
  const back = point(w, 2.06, -depth)
  shell(w.b, parts, [left, p[1], p[2], back], lot.base - 2, 61.39, plaster)
  hip(main, main.len, depth, 61.39, 1.94, 0x716454)
  parts.push(volume(w, (w.len + 2.06) / 2, -depth / 2, 1.32, 4.5, 61.39, 63.33))
  const recess = point(w, 0, -3.34),
    inside = point(w, 2.06, -3.34)
  shell(w.b, parts, [recess, inside, back, p[3], p[4], p[5]], lot.base - 2, 58.16, plaster)
  const porch = new Wall(w.b, ...recess, ...inside)
  const ground = w.b.at(...point(w, 1, 0.12))
  stair(porch, 1.02, ground, 1.83, 2.19, 0x865d47, parts, near)
  porch.face('flat', bronze, 0.34, ground + 2.18, 1.39, 2.65, 0.035)
  if (near)
    for (let y = ground; y < 61.25; y += 0.235)
      main.ledge(0xb0a893, main.len / 2, y, main.len, 0.02, 0.026, 0.015)
  windowPane(main, 2.65, ground + 0.42, 2.21, 1.19, 3, 0.039, bronze)
  for (const level of [ground + 2.58, ground + 5.65])
    windowPane(main, 2.68, level, 3.42, 1.89, 3, 0.042, ivory)
}

export function clementBuilding(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const face = lots.get(lot.id)
  if (!face || lot.p[0]?.[0] !== face[0] || lot.p.length !== face[1]) return
  const [, , left, right] = face
  const w = new Wall(b, ...lot.p[left], ...lot.p[right])
  const s: Site = { w, lot, near, owned, parts: [] }
  if (lot.id === '0008091') market(s)
  else if (lot.id === '0008761') bank(s)
  else if (lot.id === '0020392' || lot.id === '0142406') sideStreet(s)
  else if (lot.id === '0006095') laundryCorner(s)
  else if (lot.id === '0017719' || lot.id === '0077450') cedarCorner(s)
  else if (['0038638', '0020146', '0023667', '0060720'].includes(lot.id)) washBlock(s)
  else shops(s, right > left + 1 ? [...lot.p.slice(0, left + 1), ...lot.p.slice(right)] : lot.p)
  lot.top = Math.max(...s.parts.map((p) => p.top))
  return recordProfile(lot, s.parts)
}
