// 1151 Washington. The 2022 views show the garage, gate and west return.
// The August 2025 sequence shows the lighter paint on the house and grille.
import { type Batch, type Building, type Point, Wall, cell } from './geometry'
import { type Part, panel, point, shell, volume } from './houseDetails'
import { block } from './surveyDetails'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const blush = 0xefd8d8,
  edge = 0x666572,
  cream = 0xf3e9db,
  gate = 0xdabebe,
  tile = 0x635754

function windowLight(w: Wall, u: number, y: number, span: number, h: number, paired: boolean) {
  const x = u - span / 2
  w.face('flat', 0xb19891, x - 0.04, y - 0.04, span + 0.08, h + 0.08, 0.021)
  w.face('flat', cream, x, y, span, h, 0.032)
  w.face('glass', 0xbcd4da, x + 0.069, y + 0.065, span - 0.138, h - 0.13, 0.048, cell(17 + Math.floor(u)))
  if (paired) {
    w.face('flat', cream, u - 0.039, y, 0.078, h, 0.07)
    for (const s of [-1, 1]) w.ledge(0x59433d, u + s * 0.068, y + 1.02, 0.029, 0.186, 0.037, 0.091)
  }
  for (let j = 1; j < 4; j++) w.face('flat', cream, x + 0.04, y + (h * j) / 4, span - 0.08, 0.031, 0.065)
}

function balcony(w: Wall) {
  const metal = 0xbba7a8
  w.ledge(blush, 3.74, 76.58, 6.14, 0.14, 0.62, 0.27)
  for (const y of [76.71, 77.04, 77.5]) {
    w.ledge(metal, 3.74, y, 6.04, 0.033, 0.033, 0.51)
    for (const u of [0.73, 6.75]) w.ledge(metal, u, y, 0.033, 0.033, 0.53, 0.25)
  }
  for (let i = 0; i <= 26; i++) w.ledge(metal, 0.73 + (i * 6.02) / 26, 77.04, 0.018, 0.84, 0.023, 0.51)
  for (let i = 0; i < 13; i++) {
    const u = 0.97 + (i * 6.02) / 13
    w.b.rod(metal, w.pt(u, 76.35, 0.01), w.pt(u, 76.51, 0.49), 0.048)
    for (const s of [-1, 1])
      w.b.rod(cream, w.pt(u - 0.099, 77.04 + 0.1 * s, 0.535), w.pt(u + 0.099, 77.04 - 0.1 * s, 0.535), 0.024)
  }
}

function entry(f: Wall, route?: Access) {
  const w = panel(f, 5.58, 7.03, -1.16),
    u = w.len / 2
  const floor = f.b.at(...point(w, u, 0)) + 0.018
  // Only the short landing is level. Leave the foot of the recess and
  // the apron on Washington's crossfall so neither forms a raised curb.
  w.ledge(0x9d8780, u, floor - 0.16, w.len, 0.32, 0.71, 0.355)
  if (route) route.colliders.push(route.walker.box(...w.pt(u, floor - 0.1, 0.355), w.len, 0.2, 0.71, w.yaw))
  w.face('flat', 0x392a2a, 0, 70.22, w.len, 3.19, 0.016)
  w.face('flat', 0x745556, 0.1, floor + 0.23, w.len - 0.2, 1.56, 0.025)
  for (let i = 0; i <= 8; i++)
    w.ledge(gate, 0.045 + (i * (w.len - 0.09)) / 8, floor + 1.12, i % 4 ? 0.019 : 0.042, 2.23, 0.04, 0.062)
  for (const h of [0.06, 0.32, 1.86, 2.2]) w.ledge(gate, u, floor + h, w.len, 0.039, 0.041, 0.064)
  for (let i = 0; i < 4; i++) {
    const a = (i * w.len) / 4,
      b = ((i + 1) * w.len) / 4
    for (const s of [-1, 1])
      w.b.rod(gate, w.pt(a, floor + 0.19 + 0.13 * s, 0.07), w.pt(b, floor + 0.19 - 0.13 * s, 0.07), 0.021)
  }
  w.face('flat', 0xdac6bb, u - 0.29, floor + 0.71, 0.58, 0.55, 0.094)
  w.ledge(0x755049, u - 0.14, floor + 1.02, 0.04, 0.2, 0.06, 0.126)
}

// The dark 1151 numerals over the gate are small enough for flat strokes.
function address(w: Wall) {
  const y = 73.77
  for (let j = 0; j < 4; j++) {
    const u = 5.71 + j * 0.176
    const digit =
      j === 2
        ? [
            [0.112, 0.222],
            [0.01, 0.222],
            [0.01, 0.12],
            [0.112, 0.12],
            [0.112, 0],
            [0, 0],
          ]
        : [
            [0, 0.163],
            [0.059, 0.222],
            [0.059, 0],
          ]
    for (let i = 1; i < digit.length; i++) {
      const p = (k: number) => w.pt(u + digit[k][0], y + digit[k][1], 0.048)
      w.b.rod(0x342d30, p(i - 1), p(i), 0.039, 'matte', 'box')
    }
  }
}

function garage(f: Wall) {
  const w = panel(f, 0.51, 5.02, -1.13),
    u = w.len / 2
  w.face('flat', 0x725652, 0, 69.49, w.len, 3.65, 0.013)
  w.face('flat', 0xe4cbbe, 0.115, 69.74, w.len - 0.23, 3.17, 0.022)
  for (let j = 0; j < 7; j++) w.face('flat', 0xccb0a6, 0.115, 70.12 + j * 0.421, w.len - 0.23, 0.021, 0.031)
  for (const s of [-1, 1]) {
    w.face('flat', 0x573c37, u + s * 1.01 - 0.29, 71.96, 0.58, 0.28, 0.047)
    w.face('glass', 0x929196, u + s * 1.01 - 0.25, 72, 0.5, 0.2, 0.053, cell(16))
    w.face('flat', 0xb9998b, u + s * 1.01 - 0.27, 70.49, 0.54, 0.11, 0.043)
  }
  w.ledge(0x7d645e, u, 71.4, 0.12, 0.052, 0.063, 0.059)
  for (let i = 0; i < 5; i++) {
    const ground = (x: number, j: number) => {
      const d = j * 0.819
      return w.pt(x, w.b.at(...point(w, x, d)) + 0.029, d)
    }
    w.b.quad('flat', 0xb5aaa3, ground(0, i), ground(0, i + 1), ground(w.len, i + 1), ground(w.len, i))
    if (i > 0) w.b.rod(0x847b76, ground(0, i), ground(w.len, i), 0.017)
  }
}

function rooftop(w: Wall, parts: Part[]) {
  // The steep strip at the street crests above a broad, nearly flat deck.
  const span = w.len
  block(w, parts, span / 2, span, -1.79, 10.95, 79.34, 79.95, blush)
  const a = w.pt(0, 79.34, 0.16),
    b = w.pt(span, 79.34, 0.16)
  const c = w.pt(span, 80.79, -1.14),
    d = w.pt(0, 80.79, -1.14)
  const e = w.pt(0, 79.95, -1.79),
    g = w.pt(span, 79.95, -1.79)
  w.b.quad('flat', tile, a, b, c, d)
  w.b.quad('flat', tile, d, c, g, e)
  w.b.quad('flat', blush, a, d, e, w.pt(0, 79.34, -1.79))
  w.b.quad('flat', blush, b, w.pt(span, 79.34, -1.79), g, c)
  w.b.rod(tile, d, c, 0.098)
  w.ledge(cream, span / 2, 79.29, span + 0.05, 0.128, 0.25, 0.085)
  for (let j = 0; j < 6; j++) {
    const height = 79.34 + ((j + 1) * 1.45) / 6
    parts.push(volume(w, span / 2, -0.095 - (j * 1.14) / 6, span, 1.14 / 6, 79.34, height))
  }
  parts.push(volume(w, span / 2, -1.465, span, 0.65, 79.34, 80.79))
  block(w, parts, 0.36, 0.76, -0.04, 1.07, 79.34, 81.94, blush)
  w.ledge(tile, 0.36, 81.99, 0.87, 0.11, 1.17, -0.57)
}

// The original 0000837 ring wraps the open court and cuts through 1151.
// The Washington wing stops 31 m short of the house. Behind the retaining
// wall the laser returns drop to the two court levels at 69.3 and 71.4 m.
function court(b: Batch, item: Building, near: boolean) {
  const parts: Part[] = []
  const concrete = 0xa39891,
    red = 0xa85343,
    iron = 0x373239
  const north = new Wall(b, -164.45, -295.96, -190.05, -295.96)
  const hall = new Wall(b, -158.51, -278.21, -196.08, -278.21)
  const link = new Wall(b, -158.94, -286.66, -164.45, -286.66)
  for (const [w, depth, top] of [
    [north, 17.75, 75.69],
    [hall, 24.4, 74.48],
    [link, 8.45, 73.22],
  ] as const) {
    block(w, parts, w.len / 2, w.len, 0, depth, 57.5, 64.85, concrete)
    block(w, parts, w.len / 2, w.len, 0, depth, 64.85, top, red, 0x706c64)
    if (near) {
      w.ledge(iron, w.len / 2, top - 0.14, w.len + 0.7, 0.29, 0.56)
      const side = new Wall(b, ...point(w, 0, -depth), ...point(w, 0, 0))
      side.ledge(iron, depth / 2, top - 0.14, depth, 0.29, 0.56)
    }
  }
  const fence = (w: Wall, height: number, top?: number) => {
    const n = Math.ceil(w.len / 2.65)
    for (let i = 0; i < n; i++) {
      const a = (i * w.len) / n,
        r = ((i + 1) * w.len) / n
      const lo = b.at(...point(w, a, 0)),
        hi = b.at(...point(w, r, 0))
      const y = top ?? Math.max(lo, hi) + 0.1
      const part = volume(w, (a + r) / 2, -0.085, r - a, 0.17, Math.min(lo, hi) - 0.7, y + height)
      parts.push(part)
      w.ledge(concrete, (a + r) / 2, (part.base + y) / 2, r - a, y - part.base, 0.17, -0.085)
      if (!near) continue
      for (const u of [a, r]) w.ledge(iron, u, y + height / 2, 0.045, height, 0.045, -0.08)
      for (let j = 0; j <= 6; j++) w.ledge(iron, (a + r) / 2, y + (height * j) / 6, r - a, 0.016, 0.018, -0.08)
      for (let j = 1; j < 10; j++) w.ledge(iron, a + ((r - a) * j) / 10, y + height / 2, 0.013, height, 0.014, -0.08)
    }
  }
  const curb = new Wall(b, -190.05, -294.72, -221.37, -294.72)
  fence(panel(curb, 0, 25.46, 0), 2.18, 69.73)
  fence(panel(curb, 25.46, curb.len, 0), 1.85)
  fence(new Wall(b, -221.37, -254.35, -196.08, -254.35), 2.02)
  fence(new Wall(b, -221.37, -282.02, -221.37, -254.35), 1.85)
  if (near) {
    const glazing = (w: Wall, u: number, y: number, width: number, h: number, nx: number, ny: number) => {
      w.face('flat', iron, u - width / 2, y, width, h, 0.023)
      w.face('glass', 0x95b7c9, u - width / 2 + 0.08, y + 0.08, width - 0.16, h - 0.16, 0.034, cell(16))
      for (let i = 1; i < nx; i++) w.ledge(iron, u - width / 2 + (i * width) / nx, y + h / 2, 0.065, h, 0.056, 0.056)
      for (let i = 1; i < ny; i++) w.ledge(iron, u, y + (i * h) / ny, width, 0.066, 0.056, 0.056)
    }
    for (const x of [6.46, 19.14]) {
      glazing(north, x, 65.22, 9.2, 3.58, 8, 3)
      glazing(north, x, 70.49, 9.2, 3.49, 8, 3)
    }
    for (const u of [2.1, 4.37, 7.06]) {
      north.face('flat', iron, u - 0.57, 62.43, 1.14, 1.43, 0.029)
      for (let j = 1; j <= 6; j++) north.ledge(concrete, u, 62.43 + j * 0.19, 1.14, 0.074, 0.18, 0.06)
    }
    const rear = new Wall(b, ...point(north, north.len, 0), ...point(north, north.len, -17.75))
    glazing(rear, 6.14, 70.45, 8.54, 3.53, 7, 3)
    const tower = new Wall(b, ...point(link, 0, -8.45), ...point(link, 0, 0))
    glazing(tower, 4.34, 62.03, 7.98, 10.95, 4, 7)
    tower.face('flat', 0xedd9ab, 5.94, 60.1, 2.6, 13.45, 0.11)
    tower.face('flat', 0x834338, 6.43, 70.86, 1.64, 1.77, 0.14)
    tower.face('flat', iron, 1.53, 60.36, 2.91, 2.96, 0.14)
    tower.ledge(iron, 2.98, 63.32, 3.46, 0.22, 0.67, 0.26)
    const east = new Wall(b, ...point(hall, 0, -24.4), ...point(hall, 0, 0))
    east.face('flat', 0xd98267, 0, 64.85, east.len, 9.3, 0.013)
    for (const x of [6.3, 18.3]) glazing(east, x, 71.54, 8.8, 1.27, 5, 1)
    glazing(east, 12.26, 64.83, 3.14, 8.05, 2, 5)
    east.face('flat', iron, 10.69, 62.3, 3.14, 2.61, 0.09)
    curb.face('flat', iron, 7.19, 66.55, 1.84, 2.82, 0.02)
    curb.face('flat', 0x43515b, 7.28, 66.68, 1.66, 2.53, 0.04)
    curb.face('flat', cream, 7.91, 68.33, 0.4, 0.41, 0.06)
    curb.face('flat', 0x255948, 25.93, 70.19, 0.81, 1.09, 0.05)
    for (let i = 0; i < 4; i++) curb.face('flat', cream, 26.06, 70.46 + 0.16 * i, 0.54, 0.036, 0.066)
  }
  return recordProfile(item, parts)
}

export function washington1151(b: Batch, item: Building, near: boolean, route?: Access) {
  const p = item.p
  if (item.id === '0000837' && p.length === 9 && p[0][0] === -222.46 && p[8][1] === -295.83) return court(b, item, near)
  if (item.id !== '0139052' || p.length !== 4 || p[0][0] !== -222.27 || p[2][1] !== -295.8) return
  const parts: Part[] = []
  const f = new Wall(b, -221.37, -294.76, -228.98, -294.76)
  const ring: Point[] = [point(f, 0, 0), point(f, f.len, 0), point(f, f.len, -12.74), point(f, 0, -12.74)]
  const recess = (l: number, r: number, d: number) => [point(f, l, 0), point(f, l, -d), point(f, r, -d), point(f, r, 0)]
  shell(
    b,
    parts,
    [ring[0], ...recess(0.51, 5.02, 1.13), ...recess(5.58, 7.03, 1.16), ...ring.slice(1)],
    67.65,
    73.13,
    blush,
  )
  shell(b, parts, [ring[0], ...recess(5.58, 7.03, 1.16), ...ring.slice(1)], 73.13, 73.41, blush)
  shell(b, parts, ring, 73.41, 79.34, blush)
  rooftop(f, parts)
  if (near) {
    f.ledge(blush, 2.765, 73.13, 4.51, 0.055, 1.13, -0.565)
    f.ledge(blush, 6.305, 73.41, 1.45, 0.055, 1.16, -0.58)
    garage(f)
    entry(f, route)
    address(f)
    for (const x of [0.18, 7.43]) {
      f.face('flat', edge, x - 0.18, 73.53, 0.36, 5.7, 0.018)
      for (let j = 0; j < 15; j++) f.face('flat', cream, x - 0.18, 73.53 + j * 0.38, 0.36, 0.019, 0.026)
    }
    for (const [u, width] of [
      [2.12, 0.81],
      [3.59, 2.01],
      [5.06, 0.81],
    ])
      windowLight(f, u, 74.01, width, 2.01, false)
    for (const x of [1.89, 5.61]) windowLight(f, x, 76.68, 1.43, 2.21, true)
    balcony(f)
    // Downhill, the return faces the fenced court. The three small lower
    // lights sit above the garage, without openings at pavement level.
    const east = new Wall(b, ...ring[3], ...ring[0])
    for (const x of [2.22, 5.94, 9.74]) {
      east.face('flat', cream, x - 0.58, 72.35, 1.16, 0.52, 0.02)
      east.face('glass', 0xa3bfcc, x - 0.51, 72.42, 1.02, 0.38, 0.04, cell(17))
      windowLight(east, x, 74.2, x === 2.22 ? 1.14 : 1.97, x === 2.22 ? 1.29 : 1.75, x !== 2.22)
      windowLight(east, x, 77.28, 1.19, 1.26, false)
    }
    const side = new Wall(b, ...ring[1], ...ring[2])
    for (let i = 0; i < 24; i++) side.face('flat', 0xb99594, 0, 70.37 + 0.403 * i, side.len, 0.023, 0.014)
    for (const [x, y, width] of [
      [1.01, 71.53, 1.52],
      [5.52, 74.5, 1.88],
      [10.14, 74.5, 1.62],
      [5.52, 77.49, 3.36],
      [10.14, 77.49, 2.33],
    ])
      side.face('flat', 0xf3e6df, x - width / 2, y, width, 1.24, 0.021)
  }
  return recordProfile(item, parts)
}
