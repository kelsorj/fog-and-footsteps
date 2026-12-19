import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type V, Wall } from './geometry'
import { arch, iron, ivory, panel, point, railing, volume, windowPane } from './houseDetails'
import { block, sign, type Site } from './marquee'
import { cathedral } from './oldStMarys'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const jade = 0x16675f,
  blue = 0x26898c,
  red = 0xab3126,
  tile = 0xd2823f,
  gold = 0xe6b95d,
  plaster = 0xe6c997,
  glass = 0x253742

// A shallow tile roof swept up at both ends. The end rake and ridge
// remain visible from the street as well as overhead.
function eave(
  s: Site,
  w: Wall,
  u: number,
  y: number,
  width: number,
  depth: number,
  rise: number,
  color: number,
  edge: number,
) {
  const b = w.b
  const pt = (t: number, r: number) =>
    w.pt(
      u + t * (width / 2 - r * Math.min(depth * 0.48, width * 0.18)),
      y + rise * (r * r + 0.08 * r) + Math.pow(Math.abs(t), 8) * Math.min(0.61, rise * 0.53),
      depth * (1 - r),
    )
  const steps = s.near ? 24 : 10
  for (let j = 0; j < steps; j++) {
    const a = (2 * j) / steps - 1,
      c = (2 * (j + 1)) / steps - 1
    for (let h = 0; h < 3; h++) {
      const f = h / 3,
        g = (h + 1) / 3
      b.quad('flat', color, pt(a, f), pt(c, f), pt(c, g), pt(a, g))
      if (s.near || !j) b.rod(edge, pt(a, f), pt(a, g), j === 0 ? 0.13 : 0.065)
      if (j === steps - 1) b.rod(edge, pt(c, f), pt(c, g), 0.13)
    }
    b.rod(edge, pt(a, 0), pt(c, 0), 0.14)
    b.rod(edge, pt(a, 1), pt(c, 1), 0.17)
  }
  w.ledge(jade, u, y - 0.17, width - 0.38, 0.26, depth + 0.16, depth / 2 - 0.04)
  if (s.near)
    for (let x = -width * 0.45; x < width * 0.46; x += 0.68)
      w.ledge(gold, u + x, y - 0.34, 0.13, 0.18, depth * 0.82, depth * 0.45)
}

function shop(s: Site, w: Wall, x: number, width: number, y: number, top: number, trim: number, n: number) {
  w.face('flat', trim, x - width / 2, y - 0.45, width, top - y + 0.45, 0.035)
  for (let j = 0; j < n; j++) {
    const dx = width / n,
      u = x - width / 2 + dx * j
    const door = Math.abs(u + dx / 2 - x) <= dx * 0.54
    const sill = door ? y - 0.35 : y + 0.56
    w.face('flat', glass, u + 0.055, sill, dx - 0.11, top - sill - 0.12, 0.058)
    w.face('flat', 0x415762, u + 0.055, top - 0.6, dx - 0.11, 0.45, 0.071)
    if (!s.near) continue
    w.ledge(trim, u + dx / 2, y + 2.4, dx, 0.08, 0.1, 0.1)
    if (door) {
      w.ledge(iron, u + dx / 2, y + 1.13, 0.056, 2.48, 0.11, 0.105)
      for (const d of [-0.12, 0.12]) w.ledge(0xd8c8a7, u + dx / 2 + d, y + 1.09, 0.044, 0.55, 0.06, 0.18)
      w.ledge(0xb4a89a, u + dx / 2, y, dx, 0.11, 0.32, 0.14)
    } else {
      w.face('flat', 0x364a51, u + 0.06, y + 1.76, dx - 0.12, 0.59, 0.071)
      w.ledge(trim, u + dx / 2, sill, dx, 0.105, 0.22, 0.115)
    }
  }
}

function lanterns(s: Site, rows: number[]) {
  if (!s.near) return
  const b = s.w.b
  for (const z of rows) {
    const left = z > -65 ? 281.5 : z > -180 ? 281.84 : 280.55
    const right = z > -64 ? 297.6 : z > -97 ? 292.7 : z > -153 ? 295 : 294.35
    const a = b.at(left, z) + 7.86,
      c = b.at(right, z) + 7.86
    if (z === -269 || z === -278) b.post(iron, left, 29.7, z, a - 29.7, 0.09)
    const at = (t: number): V => [left + (right - left) * t, a + (c - a) * t - 3.36 * t * (1 - t), z]
    for (let j = 1; j <= 12; j++) {
      b.rod(iron, at((j - 1) / 12), at(j / 12), 0.022)
      if (j === 12) continue
      const [x, y] = at(j / 12)
      b.post(gold, x, y - 0.75, z, 0.74, 0.046)
      b.solid('ball', 0xd63525, x, y - 0.36, z, 0.64, 0.48, 0.64)
      b.post(gold, x, y - 0.62, z, 0.075, 0.24)
      b.post(gold, x, y - 0.17, z, 0.07, 0.21)
    }
  }
}

function streetLamp(s: Site, x: number, z: number, shorten = 0) {
  if (!s.near) return
  const b = s.w.b,
    y = b.at(x, z)
  b.post(red, x, y - 0.12, z, 0.48, 0.46)
  b.post(blue, x, y + 0.31, z, 4.28 - shorten, 0.18)
  for (const h of [0.28, 0.54, 0.69, 2.37, 4.28 - shorten, 4.5 - shorten])
    b.post(gold, x, y + h, z, 0.097, h < 1 ? 0.41 : 0.24)
  const head = y - shorten
  b.box(gold, x, head + 4.65, z, 0.63, 0.12, 0.63)
  b.box(0xffe5c4, x, head + 5.07, z, 0.44, 0.79, 0.44)
  b.box(0x763227, x, head + 5.52, z, 0.76, 0.13, 0.76)
  for (const dx of [-1, 1])
    for (const dz of [-1, 1]) {
      b.post(0x763227, x + dx * 0.22, head + 4.65, z + dz * 0.22, 0.86, 0.06)
      b.rod(0x763227, [x + dx * 0.37, head + 5.54, z + dz * 0.37], [x, head + 5.81, z], 0.09)
    }
  b.post(gold, x, head + 5.57, z, 0.37, 0.12)
}

function tower(s: Site, x: number, z: number, size: number, tiers: number) {
  const { w } = s
  for (let j = 0; j < tiers; j++) {
    const dia = size - j * 1.45,
      height = 48.96 + j * 2.52
    w.ledge(red, x, height + 0.36, dia - 0.98, 2.48, dia - 0.98, z)
    const h = dia / 2
    const corners = [
      [-h, h],
      [h, h],
      [h, -h],
      [-h, -h],
    ]
    for (const [i, [u, v]] of corners.entries()) {
      const [a, c] = corners[(i + 1) % 4]
      const side = new Wall(w.b, ...point(w, x + u, z + v), ...point(w, x + a, z + c))
      side.face('flat', jade, 0.76, height - 0.56, dia - 1.52, 1.8, -0.47)
      eave(s, panel(side, 0, dia, -h), h, height + 1.54, dia + 1.34, h + 0.67, 1.33, jade, gold)
    }
  }
}

function corner(s: Site) {
  const { w, near, parts } = s
  block(s, 0, 24.5, -18.27, 0, 27, 47.6, plaster)
  const east = new Wall(w.b, ...point(w, 24.5, 0), ...point(w, 24.5, -18.27))
  for (const f of [w, east]) {
    const n = f === w ? 6 : 4
    shop(s, f, f.len / 2, f.len - 0.17, 29.58, 34.6, 0x463632, n * 2)
    for (let j = 0; j < n; j++) {
      const u = (f.len * (j + 0.5)) / n
      windowPane(f, u, 35.47, f.len / n - 0.74, 2.87, 2, 0, jade)
      windowPane(f, u, 39.48, f.len / n - 1, 2.39, 2, 0, jade)
    }
    for (let j = 0; j < n + 1; j++)
      windowPane(f, 4.92 + ((f.len - 9.84) * j) / n, 43.58, 1.23, 2.34, 2, 0, jade)
    f.ledge(jade, f.len / 2, 34.81, f.len + 0.48, 0.37, 1.37, 0.61)
    eave(s, f, f.len / 2, 47.24, f.len + 0.56, 0.92, 0.53, jade, gold)
    for (const u of [2.19, f.len - 2.19]) {
      f.ledge(plaster, u, 45.94, 4.22, 6.09, 0.81, 0.33)
      f.face('flat', 0x4ab4be, u - 1.66, 43.15, 3.32, 5.24, 0.75)
      windowPane(f, u, 43.39, 2.73, 1.88, 3, 0.77, jade)
      const disk = (d: number, out: number, color: number) =>
        w.b.rod(color, f.pt(u, 46.91, out - 0.04), f.pt(u, 46.91, out), d, 'matte', 'wheel')
      disk(1.78, 0.81, gold)
      disk(1.36, 0.86, jade)
      disk(0.91, 0.91, red)
      eave(s, f, u, 48.94, 5.25, 1.34, 0.75, jade, gold)
      eave(s, f, u, 42.65, 4.46, 1.25, 0.57, red, gold)
    }
  }
  tower(s, 22.24, -2.7, 5.1, 3)
  parts.push(volume(w, 22.24, -2.7, 5.1, 5.1, 47.6, 56.9))
  w.ledge(red, 11.4, 37.62, 15.2, 0.47, 1.36, 0.75)
  w.ledge(jade, 20.6, 38.58, 6, 0.18, 1.51, 0.72)
  if (near) {
    railing(w, 20.6, 38.68, 6, 1.42)
    railing(w, 10.31, 35, 14.46, 1.19)
    for (let j = 0; j < 14; j++) w.ledge(jade, 17.73 + j * 0.23, 39.05 + j * 0.31, 0.29, 0.09, 0.85, 0.66)
    w.b.rod(jade, w.pt(17.64, 39.87, 1.19), w.pt(20.88, 44.15, 1.19), 0.078)
  }
  w.ledge(0x2e2c2d, 21.14, 33.48, 6.44, 1.4, 0.51, 0.25)
  sign(s, w, 'dim-sum', 21.14, 32.86, 6.34, 1.2, 0.53, ['DIM SUM CORNER'], '#ebdac5', '#2e2c2d')
  // Blade above the corner doorway. Only the lower lettering is clear.
  w.ledge(red, 24.66, 38.7, 1.36, 6.78, 0.18, 0.34)
  sign(s, w, 'restaurant', 24.66, 36.31, 1.33, 2.57, 0.45, ['酒', '家'], '#fff6df', '#ab3126')
  for (const y of [36.1, 41.4]) w.ledge(iron, 24.45, y, 0.095, 0.09, 0.5, 0.14)
  streetLamp(s, 283.13, -16.74, 1.25)
  lanterns(s, [-26, -42, -57])
}

function bazaar(s: Site) {
  const { w, near } = s
  block(s, 0, 16, -23.5, 0, 20.5, 35.76, 0xc4603e)
  shop(s, w, 8, 15.38, 25.78, 30.24, 0x794533, 9)
  w.ledge(0xeae4d6, 8, 30.22, 16.12, 1.28, 1.06, 0.42)
  sign(s, w, 'shop', 8, 29.62, 15.93, 1.22, 0.97, ['C A N T O N   B A Z A A R'], '#23252d', '#f1ecdc')
  for (const u of [2.76, 8, 13.24]) windowPane(w, u, 31.06, 4.95, 3.3, 3, 0.05, 0x712c23)
  w.ledge(tile, 8, 34.94, 16.15, 0.31, 1.33, 0.53)
  w.ledge(ivory, 8, 35.22, 16.27, 0.37, 1.43, 0.57)
  if (near) {
    railing(w, 8, 30.88, 15.66, 0.8)
    const goods = [0xb37150, 0xe6b95d, 0x577b72, 0x914437, 0xbebcaa]
    for (let i = 0; i < 9; i++) {
      if (i === 4) continue
      const x = 8 + ((i - 4) * 15.38) / 9
      for (let j = 0; j < 3; j++) {
        const y = 26.45 + j * 0.69
        w.ledge(0x48342b, x, y, 1.58, 0.058, 0.11, 0.105)
        for (let k = -1; k <= 1; k++) {
          const h = 0.23 + ((k + j + i + 1) % 4) * 0.084
          w.face(
            'flat',
            goods[(i + 2 * j + k + 1) % goods.length],
            x + k * 0.49 - 0.18,
            y + 0.03,
            0.36,
            h,
            0.088,
          )
        }
      }
    }
    for (let i = 0; i < 54; i++) w.ledge(0xa3754a, 0.32 + i * 0.29, 29.44, 0.072, 0.32, 0.1, 0.85)
  }
  lanterns(s, [-71])
}

function restaurant(s: Site) {
  const { w, near } = s
  // Upper facade projects over the Sacramento sidewalk. Recess the doors
  // behind it and keep both street edges clear below the balcony.
  block(s, 0, 17.55, -14.8, -1.4, 20, 41.67, plaster)
  block(s, 0, 17.55, -1.4, -0.52, 28.39, 41.67, plaster)
  block(s, 0, 17.55, -21.7, -14.8, 20, 37.5, 0xb0907a)
  const south = new Wall(w.b, 294.06, -112.52, 315.24, -112.52)
  const main = panel(w, 0, 17.55, -0.52)
  const entry = panel(w, 0, 17.55, -1.4)
  shop(s, entry, 8.8, 17.44, 24.48, 28.45, 0x83492d, 12)
  shop(s, south, 4.6, 9.07, 24.13, 28.48, 0x83492d, 6)
  shop(s, south, 17.94, 6.26, 23.78, 27.39, 0x604532, 5)
  for (const f of [main, south]) {
    const span = f === main ? 17.55 : 14.28
    const center = span / 2
    for (let j = 0; j < 4; j++) {
      const u = (span * (j + 0.5)) / 4
      for (const h of [29.23, 33.53, 37.25]) windowPane(f, u, h, 1.95, 2.56, 2, 0.04, 0xb09570)
      f.ledge(ivory, u, 31.9, 2.28, 0.21, 0.69, 0.36)
      if (f === main) arch(main, u, 31.63, 1, 0.18, 0.67, 0.35, 0xbeac98, ivory)
    }
    f.ledge(0xceb89a, center, 41.29, span + 0.52, 0.42, 1.21, 0.49)
    f.ledge(ivory, center, 41.74, span + 0.65, 0.16, 1.45, 0.53)
    f.ledge(plaster, center, 28.95, span + 0.28, 0.21, 1.34, 0.41)
    if (near) {
      railing(f, center, 29.06, span, 0.91)
      for (let u = 0.21; u < span; u += 0.58) f.ledge(ivory, u, 40.98, 0.15, 0.35, 0.75, 0.3)
    }
  }
  for (const u of [16.38, 19.82])
    for (const y of [29.12, 33.26]) windowPane(south, u, y, 1.75, 2.54, 2, 0.04, 0x7a6652)
  w.ledge(0x159999, 12.32, 28.08, 10.46, 1.52, 0.65, -0.03)
  sign(s, w, 'seafood', 12.32, 27.36, 10.4, 1.44, 0.32, ['Sushi Boat Restaurant'], '#ffffff', '#0b949c')
  south.ledge(jade, 2.61, 28.08, 5.44, 1.56, 0.84, 0.41)
  south.ledge(0x128b87, 5.84, 26.9, 2.74, 0.37, 1.13, 0.58)
  streetLamp(s, 292.76, -115.96)
  for (let j = 0; j < 3; j++) {
    const y = 28.51 + j * 3.97
    south.ledge(iron, 8.94, y, 4.72, 0.13, 1.23, 0.63)
    if (near) {
      railing(south, 8.94, y + 0.07, 4.64, 1.16)
      for (let k = 0; k < 14; k++) south.ledge(iron, 10.71 - k * 0.27, y + k * 0.285, 0.31, 0.07, 0.74, 0.6)
      south.b.rod(iron, south.pt(10.71, y + 0.88, 0.95), south.pt(6.93, y + 4.87, 0.95), 0.062)
    }
  }
  lanterns(s, [-123])
}

function gate(s: Site) {
  const { w, parts, near } = s
  block(s, 0, 13.94, -17.15, -3.32, 22.9, 29.94, 0x77553c)
  const rear = panel(w, 0, 13.94, -3.32)
  shop(s, rear, 6.97, 13.62, 24, 29.32, 0x513524, 11)
  for (const x of [1.46, 12.48]) {
    block(s, x - 1.46, x + 1.46, -3.32, -0.16, 23.04, 29.77, 0x714938)
    for (let j = 0; j < 7; j++) w.ledge(0x4d342a, x - 1.24 + 0.41 * j, 26.51, 0.08, 4.64, 0.16, -0.12)
  }
  for (const u of [3.24, 4.87, 9.07, 10.7]) {
    w.b.post(0xd0c7b6, ...w.pt(u, 23.68, -0.91), 5.82, 0.45)
    parts.push(volume(w, u, -0.91, 0.47, 0.47, 23.68, 29.5))
    for (const [i, span] of [0.68, 0.94, 1.23].entries())
      w.ledge(i === 1 ? 0x615344 : 0xd0c7b6, u, 28.2 + i * 0.32, span, 0.26, span, -0.91)
  }
  w.ledge(0x493729, 6.97, 29.44, 13.77, 0.53, 3.68, -1.78)
  eave(s, panel(w, 0, 13.94, -2.18), 6.97, 29.93, 13.98, 2.74, 1.24, 0xad592e, tile)
  parts.push(volume(w, 6.97, -1.6, 13.9, 4.25, 29.19, 31.29))
  if (near) for (let j = 0; j < 3; j++) w.ledge(gold, 6.97, 28.1 + j * 0.22, 1.08 - j * 0.19, 0.1, 0.32, -2)
  lanterns(s, [-269, -278])
}

function sunSing(s: Site) {
  const { w, near } = s
  block(s, 0, 20.48, -12, 0, 17.2, 29.43, plaster)
  shop(s, w, 10.24, 20.16, 18.81, 22.42, 0x63462c, 16)
  for (const h of [22.94, 26.26]) {
    for (const u of [1.46, 3.51, 5.69, 8.47, 10.89, 13.39, 19.21])
      windowPane(w, u, h, 1.42, 2.21, 2, 0.03, 0x523c30)
    windowPane(w, 16.4, h, 3.29, 2.23, 4, 0.04, 0x523c30)
  }
  arch(w, 16.4, 28.48, 1.52, 0.08, 1.06, 0.05, 0xbf9358, glass)
  w.ledge(jade, 6.8, 28.9, 8.27, 0.27, 0.7, 0.34)
  w.ledge(red, 6.8, 28.63, 8.16, 0.25, 0.59, 0.31)
  for (const u of [3, 4.85, 6.78, 8.71, 10.61]) w.ledge(red, u, 28.38, 0.27, 0.38, 0.57, 0.27)
  // Fan the main canopy upward at its center and curl back both ends.
  const p = (offset: number, y: number) => w.pt(6.43 + offset, y, 1.55)
  const line = [
    [-4.23, 23.84],
    [-4.46, 23.98],
    [-4.63, 23.8],
    [-4.57, 23.45],
    [-4.24, 23.03],
    [-3.91, 22.91],
    [-0.98, 22.91],
    [0, 23.92],
  ]
  for (const dir of [-1, 1]) {
    for (let i = 1; i < line.length; i++) {
      const [x1, h] = line[i - 1],
        [x2, k] = line[i],
        a = x1 * dir,
        c = x2 * dir
      const A = p(a, h),
        B = p(c, k)
      w.b.rod(jade, A, B, 0.29, 'matte', 'box')
      w.b.rod(gold, p(a, h + 0.14), p(c, k + 0.14), 0.045)
      if (i >= 5) {
        w.b.quad('flat', jade, A, B, w.pt(6.43 + c, k + 0.38, 0.05), w.pt(6.43 + a, h + 0.38, 0.05))
        w.b.quad('flat', red, p(a, 22.38), p(c, 22.38), B, A)
      }
    }
  }
  sign(s, w, 'sun', 6.43, 21.81, 5.84, 0.71, 1.57, ['SUN SING'], '#632923', '#deb164')
  w.ledge(0x703521, 6.43, 22.08, 6.34, 0.75, 1.61, 0.74)
  sign(s, w, 'bakery', 15.45, 21.52, 7.81, 0.74, 0.14, ['GOLDEN GATE BAKERY'], '#fff6dc', '#a65a2d')
  if (near) for (let i = 0; i < 22; i++) w.ledge(gold, 2.94 + 0.33 * i, 22.67, 0.103, 0.27, 0.34, 1.45)
  if (near) {
    for (let j = 0; j < 34; j++) w.ledge(0x644135, 11.72 + j * 0.22, 20.08, 0.047, 2.94, 0.083, 0.19)
    for (const y of [22.68, 26.05]) {
      w.ledge(iron, 12.68, y, 4.21, 0.09, 1.19, 0.64)
      railing(w, 12.68, y + 0.05, 4.21, 1.12)
      for (const u of [10.8, 14.56]) w.b.rod(iron, w.pt(u, y, 1.17), w.pt(u, y - 1.34, 0), 0.07)
    }
    for (const u of [13.42, 14.16]) w.ledge(iron, u, 26.32, 0.051, 7.4, 0.08, 1.2)
    for (let i = 0; i < 22; i++) w.ledge(iron, 13.79, 22.81 + i * 0.34, 0.74, 0.043, 0.08, 1.2)
  }
  streetLamp(s, 282.37, -437.5)
  lanterns(s, [-438, -449])
}

function bank(s: Site) {
  const { w, parts } = s
  block(s, 0, 11.88, -17.69, -1.9, 16.7, 41.83, 0xb8a282)
  block(s, 0, 11.88, -1.9, 0, 22.81, 41.83, 0x974c30)
  const entry = panel(w, 0, 11.88, -1.9)
  shop(s, entry, 5.97, 5.36, 18.5, 22.45, 0x393335, 4)
  sign(s, entry, 'number', 5.97, 21.44, 2.16, 0.55, 0.105, ['1040'], '#ffffff', '#222325')
  for (const u of [2.93, 9.01]) {
    w.b.post(0xd5b889, ...w.pt(u, 18.05, -1.2), 4.77, 0.43)
    parts.push(volume(w, u, -1.2, 0.46, 0.46, 18.05, 22.82))
    const x = u < 5 ? 0.76 : 11.14
    w.ledge(0x123e89, x, 29.8, 1.36, 13.45, 0.35, 0.17)
    sign(s, w, 'bank-' + x, x, 25.24, 1.28, 5.46, 0.36, ['大', '通', '銀', '行'], '#f5f7ff', '#123e89')
  }
  w.ledge(ivory, 5.94, 22.43, 11.86, 0.49, 3.14, -0.34)
  eave(s, panel(w, 0, 11.88, -0.8), 5.94, 22.95, 11.86, 2.35, 0.66, tile, gold)
  for (let i = 0; i < 5; i++) {
    const y = 24.06 + i * 3.51
    windowPane(w, 6.37, y, 7.62, 2.27, 5, 0.04, iron)
    w.ledge(ivory, 6.37, y + 2.45, 7.89, 0.18, 0.71, 0.36)
  }
  for (let j = 0; j < 8; j++) w.ledge(0xbdafa2, 1.52 + j * 0.12, 32.45, 0.064, 18.48, 0.18, 0.15)
  parts.push(volume(w, 5.94, 0, 11.86, 3.1, 22.19, 23.85))
}

// Each surveyed frontage is tied to a particular footprint revision.
// A changed or split ring falls back to the ordinary building renderer.
const sites = new Map<
  string,
  [number, number, number, number, number, number, number, (s: Site, access?: Access) => void]
>([
  ['0002205', [322.49, -25.66, 28, 308, -21, 309, -21, cathedral]],
  ['0007662', [258.12, -31.94, 10, 258, -13.68, 282.5, -13.68, corner]],
  ['0009711', [316.61, -80.31, 4, 292.64, -80.23, 292.64, -64.23, bazaar]],
  ['0009764', [315.62, -129.98, 6, 293.54, -130.07, 293.54, -112.52, restaurant]],
  ['0015951', [262.63, -282.07, 10, 282.1, -268.65, 282.1, -282.59, gate]],
  ['0017424', [273.62, -452.36, 6, 280.76, -431.74, 280.76, -452.22, sunSing]],
  ['0020606', [294.09, -464.27, 8, 292.17, -464.59, 292.17, -452.71, bank]],
])
export function grantBuilding(
  b: Batch,
  lot: Building,
  near: boolean,
  owned: MeshLambertMaterial[],
  access?: Access,
) {
  const spec = sites.get(lot.id)
  if (!spec || spec[0] !== lot.p[0]?.[0] || spec[1] !== lot.p[0]?.[1] || spec[2] !== lot.p.length) return
  const [, , , x, z, a, c, build] = spec
  const s: Site = { w: new Wall(b, x, z, a, c), lot, near, parts: [], owned }
  build(s, access)
  return recordProfile(lot, s.parts)
}
