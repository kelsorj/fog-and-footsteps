// North side of Clay above Taylor. Upper balconies and box windows
// project across the sloping grade and the recessed garage thresholds.
import { type Batch, type Building, type Point, Wall } from './geometry'
import { type Part, bay, ivory, panel, point, railing, shell, volume } from './houseDetails'
import { bars, light } from './clayAtTaylor'
import { type Access, portalSteps } from './portalSteps'
import { recordProfile } from './surveyLevels'

const dark = 0x322c2d
type House = { lot: Building; parts: Part[]; near: boolean; access?: Access }

function grade(w: Wall, u: number, out = 0) {
  return w.b.at(...point(w, u, out))
}

function shutter(w: Wall, x: number, floor: number, width: number, height: number, color: number, vents = false) {
  const l = x - width / 2
  w.face('flat', dark, l - 0.084, floor - 0.39, width + 0.168, height + 0.47, 0.025)
  w.face('flat', color, l, floor - 0.36, width, height + 0.36, 0.044)
  for (let i = 0; i < 5; i++) {
    const y = floor + (height * i) / 5
    w.face('flat', color, l, y, width, 0.029, 0.055, undefined, 0.67)
  }
  w.ledge(dark, x, floor + 0.83, 0.24, 0.043, 0.04, 0.089)
  if (vents) {
    for (const u of [x - width * 0.34, x + width * 0.34])
      for (let i = -1; i < 2; i++) w.ledge(dark, u + i * 0.078, floor + 0.19, 0.035, 0.149, 0.044, 0.079)
  }
}

function escape(w: Wall, u: number, y: number, pitch: number, width: number, color: number, levels: number) {
  for (let j = 0; j < levels; j++) {
    const a = y + j * pitch
    w.ledge(color, u, a, width, 0.096, 1.08, 0.52)
    railing(w, u, a, width, 1.04, color)
    for (const sign of [-1, 1]) {
      const end = u + sign * (width * 0.5 - 0.07)
      w.b.rod(color, w.pt(end, a - 0.63, 0.034), w.pt(end, a, 1.04), 0.063)
      w.b.rod(color, w.pt(end, a + 0.81, 0.032), w.pt(end, a + 0.81, 1.04), 0.045)
    }
    if (j === levels - 1) break
    for (const out of [0.34, 0.89]) {
      w.b.rod(color, w.pt(u - 0.57, a, out), w.pt(u + 0.57, a + pitch, out), 0.086)
      w.b.rod(color, w.pt(u - 0.57, a + 0.69, out), w.pt(u + 0.57, a + pitch + 0.69, out), 0.038)
    }
    for (let k = 1; k < 13; k++) {
      const t = k / 13
      w.ledge(color, u - 0.57 + 1.14 * t, a + pitch * t, 0.18, 0.044, 0.63, 0.61)
    }
  }
}

function brickwork(w: Wall, base: number, height: number) {
  const bond = 0xc7986e
  // Fine mortar lines sit behind the lintels and sash frames.
  for (let k = 0; k < height / 0.092; k++)
    w.face('flat', bond, 0, base + k * 0.092, w.len, 0.012, 0.009, undefined, 0.64)
  w.ledge(0xa37955, w.len / 2, base, w.len, 0.095, 0.11, 0.06)
  w.ledge(0xa77e5e, w.len / 2, 95.17, w.len, 0.091, 0.14, 0.064)
  w.ledge(0xd8b089, w.len / 2, 98.04, w.len, 0.22, 0.53, 0.24)
  w.ledge(0xdabd9f, w.len / 2, 98.27, w.len + 0.13, 0.18, 0.78, 0.31)
}

function brickSash(w: Wall, u: number, y: number, width: number, pair = false, crown = false) {
  const trim = 0xe1d9c8
  light(w, u, y, width, 1.96, trim, pair ? 2 : 1, 0.54)
  for (const v of [y - 0.08, y + 2]) w.ledge(0xad7e56, u, v, width + 0.16, 0.122, 0.141, 0.092)
  if (!crown) return
  for (let i = 0; i < 9; i++) {
    const at = (j: number) =>
      w.pt(u + width * 0.52 * Math.cos((j * Math.PI) / 9), y + 2.06 + 0.38 * Math.sin((j * Math.PI) / 9), 0.048)
    w.b.rod(0xb08261, at(i), at(i + 1), 0.09)
  }
}

function clayCorner(b: Batch, h: House) {
  const { lot, parts, near, access } = h,
    p = lot.p
  const west = new Wall(b, ...p[0], ...p[1]),
    center = new Wall(b, ...p[2], ...p[3]),
    east = new Wall(b, ...p[4], ...p[5])
  const t = new Wall(b, ...p[5], ...p[10])
  const brick = 0xc99a72,
    pink = 0xd7aa92,
    stone = 0xe5c6a4
  const ring = [...p.slice(0, 6), ...p.slice(10)]
  const a = 0.44,
    d = 2.08,
    r = 2.56,
    u = (a + r) / 2
  const lower = [
    ...ring.slice(0, 3),
    point(center, a, 0),
    point(center, a, -d),
    point(center, r, -d),
    point(center, r, 0),
    ...ring.slice(3),
  ]
  shell(b, parts, lower, lot.base - 2, 88.32, pink)
  shell(b, parts, lower, 88.32, 90.91, brick)
  shell(b, parts, ring, 90.91, 98.03, brick)
  for (const u of [5.36, 15.97]) {
    const faces = bay(
      t,
      [
        [u - 1.76, -0.04],
        [u - 1.76, 0.91],
        [u + 1.76, 0.91],
        [u + 1.76, -0.04],
      ],
      88.84,
      98.91,
      stone,
      parts,
    )
    if (!near) continue
    for (const f of faces) {
      for (let i = 0; i < 3; i++) light(f, f.len / 2, 89.38 + i * 3.06, f.len > 2 ? 1.23 : 0.61, 1.96, ivory)
      for (const y of [95.22, 98.01, 98.28]) f.ledge(0xbd9675, f.len / 2, y, f.len + 0.09, 0.105, 0.2, 0.09)
    }
    for (const x of [u - 1.15, u + 1.15]) t.ledge(0x9e7352, x, 88.74, 0.19, 0.26, 0.92, 0.43)
  }
  // A flat main roof with a raised parapet around both streets.
  for (const f of [west, center, east, t]) {
    const cap = volume(f, f.len / 2, -0.11, f.len, 0.23, 98.03, 98.91)
    shell(b, parts, cap.p, cap.base, cap.top, brick)
  }
  if (!near) return
  for (const f of [west, east, t]) brickwork(f, 88.32, 9.69)
  brickwork(center, 90.93, 7.08)
  for (const f of [west, east])
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 3; k++) {
        const x = f.len / 2 + (k - 1) * 1.91,
          y = 89.28 + j * 3.09
        brickSash(f, x, y, 1.08, false, k === 1 && j < 2)
        if (!j && f === west) bars(f, x, y, 1.01, 1.91, 0xbfbab1)
      }
  for (let j = 0; j < 3; j++) {
    const y = 89.27 + j * 3.09
    for (const x of [2.06, 19.23]) brickSash(t, x, y, 1.13, false, j < 2)
    for (const x of [8.99, 12.26]) brickSash(t, x, y, 1.97, true)
    if (j) brickSash(center, 1.49, y, 1.85, true)
    brickSash(center, 4.28, y, 1.79, true, j === 1)
    brickSash(center, 6.25, y, 0.94)
  }
  bars(center, 4.28, 89.27, 1.75, 1.95, ivory)
  bars(center, 6.25, 89.27, 0.91, 1.95, ivory)
  escape(center, u, 91.98, 3.09, 2.77, 0xb68a6a, 2)
  escape(t, 10.64, 88.74, 3.07, 3.48, 0xba8f6e, 3)
  for (const f of [center, t]) {
    const x = f === t ? 10.61 : u
    for (const dx of [-0.24, 0.24]) f.ledge(0xb68a6a, x + dx, 97.16, 0.042, 4.26, 0.049, 1.02)
    for (let k = 0; k < 16; k++) f.ledge(0xb68a6a, x, 95.09 + k * 0.28, 0.49, 0.029, 0.035, 1.02)
  }
  for (let j = 0; j < 6; j++) {
    const x = 1.93 + j * 3.49
    const floor = grade(t, x, 0.1)
    shutter(t, x, floor, 2.48, 88.03 - floor, 0x798295, true)
    for (const dx of [-1.32, 1.32]) t.ledge(pink, x + dx, (floor + 87.7) / 2, 0.13, 88.37 - floor, 0.17, 0.065)
    t.ledge(stone, x, 88.13, 3.02, 0.17, 0.158, 0.076)
  }
  const foot = grade(center, u),
    floor = foot + 0.61
  const back = panel(center, a, r, -d)
  const landing = center.pt(u, floor - 0.12, -1.57)
  b.box(0x914e3d, ...landing, r - a, 0.24, 1.02, center.yaw)
  if (access) access.colliders.push(access.walker.box(...landing, r - a, 0.24, 1.02, center.yaw))
  portalSteps(panel(center, a, r, -1.06), floor, 1.17, near, access, [0.08, r - a - 0.08], 0x975340, foot - 0.05)
  light(back, back.len / 2, floor + 0.06, 1.74, 2.47, 0x583323, 2, 0.83)
  back.ledge(0xc69e65, 1.14, floor + 1, 0.048, 0.32, 0.061, 0.12)
  for (const x of [a - 0.24, r + 0.24]) {
    center.ledge(stone, x, 89.19, 0.23, 3.38, 0.18, 0.09)
    const y = grade(center, x, 0.23)
    center.ledge(0x995437, x, y + 0.18, 0.54, 0.6, 0.56, 0.21)
    b.solid('ball', 0x536939, ...center.pt(x, y + 0.68, 0.22), 0.66, 0.69, 0.62)
    for (let k = -1; k <= 1; k++)
      b.solid('ball', 0xc33b2e, ...center.pt(x + 0.16 * k, y + 0.91 - 0.06 * Math.abs(k), 0.45), 0.17, 0.19, 0.18)
  }
  center.ledge(stone, u, 90.92, 2.96, 0.24, 0.33, 0.13)
}
// The central garage and the smaller right door are shut in the 2025
// reference. Keep the darker left pedestrian passage open to the grille.
function amber(b: Batch, h: House) {
  const { lot, parts, near } = h,
    p = lot.p
  const ring: Point[] = [[-338.26, -211.52], [-325.9, -211.52], ...p.slice(0, 10)]
  const w = new Wall(b, ...ring[0], ...ring[1])
  const paint = 0xdfbda9,
    trim = 0xb29382
  const porch = [
    ring[0],
    point(w, 0.24, 0),
    point(w, 0.24, -3.62),
    point(w, 3.96, -3.62),
    point(w, 3.96, 0),
    point(w, 9.54, 0),
    point(w, 9.54, -0.82),
    point(w, 12.07, -0.82),
    point(w, 12.07, 0),
    ...ring.slice(1),
  ]
  shell(b, parts, porch, lot.base - 2, 93.04, paint)
  shell(b, parts, ring, 93.04, 102.16, paint)
  for (const x of [2.46, 10.65]) {
    const faces = bay(
      w,
      [
        [x - 1.52, -0.03],
        [x - 1.52, 0.53],
        [x, 1.01],
        [x + 1.52, 0.53],
        [x + 1.52, -0.03],
      ],
      93.05,
      102.22,
      paint,
      parts,
    )
    if (!near) continue
    for (const f of faces.slice(1, 3)) {
      for (let i = 0; i < 3; i++) {
        const y = 93.39 + 3.01 * i
        f.face('flat', 0xb68434, 0.09, y, f.len - 0.18, 0.61, 0.017)
        light(f, f.len / 2, y + 0.61, f.len - 0.17, 1.97, ivory, 1, 0.94)
        f.ledge(0x654731, f.len / 2, y + 0.62, f.len - 0.16, 0.059, 0.059, 0.069)
      }
    }
    for (const du of [-1.52, 1.52]) w.ledge(trim, x + du, 97.59, 0.086, 9.18, 0.61, 0.29)
  }
  if (!near) return
  const back = panel(w, 0.24, 3.96, -3.62)
  const sill = grade(back, 1.82)
  back.face('flat', dark, 0, sill - 0.59, back.len, 93.07 - sill + 0.59, 0.015)
  light(back, 1.87, sill + 0.08, 2.01, 2.12, 0x564d42, 3)
  bars(back, 1.87, sill + 0.13, 2.01, 2.09)
  const right = panel(w, 9.54, 12.07, -0.82)
  const floor = grade(right, 1.29)
  shutter(right, 1.27, floor, 2.39, 2.6, 0x443732)
  right.face('flat', 0x3e312f, 0.04, floor + 2.68, 2.46, 93.04 - floor - 2.68, 0.036)
  const y = grade(w, 6.76, 0.09)
  shutter(w, 6.76, y, 4.99, 2.24, 0x494344)
  w.face('flat', 0x362c29, 4.17, y + 2.29, 5.21, 93.04 - y - 2.29, 0.027)
  for (let j = 0; j <= 13; j++)
    w.ledge(0x473b35, 4.22 + j * 0.39, (y + 2.3 + 93.04) / 2, 0.036, 93.04 - y - 2.3, 0.044, 0.064)
  for (const x of [5.6, 7.88, 10.72]) {
    w.ledge(dark, x, 92.31, 0.22, 0.39, 0.15, 0.088)
    w.ledge(0xe4d9ba, x, 92.31, 0.11, 0.22, 0.02, 0.177)
  }
  w.ledge(0xa17944, 6.76, y + 1.94, 0.56, 0.18, 0.062, 0.095)
  const box = panel(w, 11.98, 12.33, 0)
  box.ledge(0x775445, 0.18, 90.44, 0.28, 0.29, 0.08, 0.06)
  for (let j = 0; j < 3; j++) {
    for (const x of [5.31, 7.89]) light(w, x, 93.29 + j * 3.02, 2.29, 2.38, trim, 2, 0.94)
    w.ledge(paint, 6.59, 93.06 + j * 3.02, 4.99, 0.21, 0.86, 0.41)
  }
  escape(w, 6.59, 93.18, 3.02, 5.07, 0xcabdb2, 3)
}

function hedge(w: Wall, h: House, x: number, width: number, height: number) {
  const y = grade(w, x, 0.32)
  h.parts.push(volume(w, x, 0.33, width, 0.74, y - 0.57, y + height))
  if (!h.near) return
  w.ledge(0x905e49, x, y - 0.03, width, 0.83, 0.72, 0.35)
  w.ledge(0xb88866, x, y + 0.37, width + 0.04, 0.086, 0.76, 0.35)
  const count = Math.max(1, Math.round(width / 1.45))
  for (let j = 0; j < count; j++) {
    const u = x + width * ((j + 0.5) / count - 0.5)
    const depth = height - 0.33
    const rows = Math.max(1, Math.round(depth / 0.74))
    const halfWidth = (width / count) * 0.52
    for (let row = 0; row < rows; row++) {
      const z = y + 0.33 + (depth * (row + 0.5)) / rows
      for (const k of [-1, 0, 1]) {
        const size = halfWidth * (0.88 + (0.1 * row) / rows)
        const tone = [0x364e2b, 0x41562c, 0x4c622d][(k + 1 + row + j) % 3]
        w.b.solid(
          'crown',
          tone,
          ...w.pt(u + k * size * 0.53, z, 0.46 - 0.11 * Math.abs(k)),
          size,
          (depth / rows) * 1.33,
          0.87,
          row + k,
        )
      }
    }
  }
}

function cream(b: Batch, h: House) {
  const { lot, parts, near } = h,
    p = lot.p
  const ring = [p[0], ...p.slice(5)]
  const w = new Wall(b, ...ring[0], ...ring[1])
  const paint = 0xcab89e,
    trim = 0xe8ddc3
  const low = 94.64
  const lower = [
    ring[0],
    point(w, 8.78, 0),
    point(w, 8.78, -1.59),
    point(w, 11.57, -1.59),
    point(w, 11.57, 0),
    ...ring.slice(1),
  ]
  shell(b, parts, lower, lot.base - 1, low, paint)
  shell(b, parts, ring, low, 103.15, paint)
  for (const x of [2.08, 14.73]) {
    const faces = bay(
      w,
      [
        [x - 1.76, -0.02],
        [x - 1.29, 1.08],
        [x + 1.29, 1.08],
        [x + 1.76, -0.02],
      ],
      low,
      103.77,
      trim,
      parts,
    )
    if (!near) continue
    for (const f of faces) {
      for (let j = 0; j < 3; j++) {
        const y = low + 0.19 + 2.94 * j
        for (let i = 0; i < 6; i++) f.ledge(0xcabc9f, f.len / 2, y + 2.02 + i * 0.145, f.len, 0.019, 0.04, 0.017)
        if (f.len < 2) light(f, f.len / 2, y + 0.14, 0.84, 1.96, ivory, 1, 0.51)
        else {
          light(f, 0.36, y + 0.14, 0.69, 1.96, ivory)
          light(f, 1.62, y + 0.14, 1.82, 1.96, ivory, 1, 0.95)
          for (const dh of [0.62, 1.54]) f.ledge(ivory, 0.36, y + dh, 0.63, 0.044, 0.064, 0.082)
        }
      }
      for (const y of [low, low + 0.15, 103.69]) f.ledge(trim, f.len / 2, y, f.len + 0.09, 0.091, 0.17, 0.06)
    }
  }
  hedge(w, h, 2.18, 1.46, 2.61)
  hedge(w, h, 4.54, 1.49, 2.23)
  hedge(w, h, 7.01, 3.21, 1.08)
  hedge(w, h, 12.38, 1.48, 3.44)
  hedge(w, h, 16.38, 0.79, 2.97)
  if (!near) return
  const recess = panel(w, 8.78, 11.57, -1.59)
  const y = grade(recess, 1.39)
  recess.face('flat', dark, 0, y - 0.53, recess.len, low - y + 0.54, 0.026)
  light(recess, 1.39, y + 0.02, 2.39, 2.17, 0x433d37, 2, 0.48)
  recess.ledge(0x988776, 1.4, y + 1.04, 2.38, 0.092, 0.073, 0.12)
  w.ledge(0x805f45, 7.67, 93.99, 0.19, 0.28, 0.16, 0.086)
  w.ledge(ivory, 7.67, 94.03, 0.094, 0.143, 0.043, 0.181)
  for (let i = 0; i < 11; i++)
    w.b.solid(
      'ball',
      0xe7dfc9,
      ...w.pt(5.76 + i * 0.245, grade(w, 7.01, 0.32) + 1.06 + 0.05 * Math.sin(i * 3.4), 0.52),
      0.097,
      0.083,
      0.12,
    )
  shutter(w, 14.53, grade(w, 14.53), 2.67, 2.61, 0xd9c7a9)
  for (let j = 0; j < 3; j++) {
    for (const x of [5.17, 7.61, 9.36, 11.73]) light(w, x, 95.01 + j * 2.81, 1.13, 1.73, ivory)
  }
  for (const y of [103.11, 103.33]) w.ledge(trim, w.len / 2, y, w.len, 0.16, 0.24, 0.091)
  escape(w, 8.47, 94.71, 2.81, 2.94, 0xc8b79e, 3)
}
// 1250 Clay has two wings on different grades. The green wing and
// yellow wing have separate garage recesses and face a common passage.
// The 2022 views predate the scaffolding visible in July 2025.
function wings(b: Batch, h: House, uphill: boolean) {
  const { lot, parts, near } = h,
    p = lot.p
  // The survey extends to the rear decks. Both high roofs stop roughly
  // five metres earlier, before the low returns in the back court.
  const ring: Point[] = uphill
    ? [p[6], ...p.slice(15), [-373.56, -247.85], [-390.12, -247.83], [-390.09, -233.51], ...p.slice(3, 6)]
    : [p[0], ...p.slice(9, 14), [-355.18, -247.77], [-371.8, -247.74]]
  const terrace: Point[] = uphill
    ? [[-390.12, -247.83], [-373.56, -247.85], p[0], [-390.12, -253.14]]
    : [[-371.8, -247.74], [-355.18, -247.77], p[14], p[15]]
  shell(b, parts, terrace, lot.base - 1, uphill ? 100.42 : 96.64, uphill ? 0xdac592 : 0xb3c2a5)
  const w = new Wall(b, ...ring[0], ...ring[1])
  const paint = uphill ? 0xdac592 : 0xb3c2a5,
    trim = 0xe9e2ce
  const low = uphill ? 100.52 : 96.98
  const roof = uphill ? 109.12 : 105.57
  const cap = uphill ? 110.75 : 107.13
  const garage = uphill ? 8.41 : 10.34
  const left = garage - 1.59,
    right = garage + 1.59
  const a = point(w, left, -0.37),
    r = point(w, right, -1.62)
  const lower = [ring[0], point(w, left, 0), a, r, point(w, right, 0), ...ring.slice(1)]
  const upper = [
    ring[0],
    point(w, 4.44, 0),
    point(w, 4.44, -1.06),
    point(w, 12.14, -1.06),
    point(w, 12.14, 0),
    ...ring.slice(1),
  ]
  shell(b, parts, lower, lot.base - 3, low, paint)
  shell(b, parts, upper, low, roof, paint)
  const step = (roof - low) / 3
  const back = panel(w, 4.44, 12.14, -1.06)
  const front = panel(w, 4.44, 12.14, 0)
  for (const x of [2.69, 13.89]) {
    const bottom = low + step
    const faces = bay(
      w,
      [
        [x - 1.72, -0.023],
        [x - 1.72, 0.94],
        [x + 1.72, 0.94],
        [x + 1.72, -0.023],
      ],
      bottom,
      roof + 0.56,
      paint,
      parts,
    )
    const edge = x === 2.69 ? 0.82 : w.len - 0.78
    const end = volume(w, edge, -0.36, 0.19, 2.76, roof, cap)
    shell(b, parts, end.p, roof, cap, paint)
    if (!near) continue
    light(w, x, low + 0.39, 2.93, 1.61, ivory, 3, 0.7)
    for (const f of faces) {
      const wide = f.len > 2
      for (let k = 0; k < 2; k++) {
        const y = bottom + step * k
        if (wide) {
          light(f, 1.73, y + 0.28, 3.24, 2.33, ivory, 3, 0.34)
          for (const u of [0.66, 2.79]) for (const dh of [1.46, 1.93]) f.ledge(ivory, u, y + dh, 1, 0.033, 0.064, 0.078)
          railing(f, f.len / 2, y + 0.16, f.len, 0.15, 0x969695)
        } else light(f, f.len / 2, y + 0.37, 0.81, 2.15, ivory)
        for (const dy of [0, 0.13]) f.ledge(trim, f.len / 2, y + dy, f.len + 0.08, 0.095, 0.14, 0.061)
      }
      f.ledge(trim, f.len / 2, roof + 0.48, f.len + 0.12, 0.21, 0.29, 0.11)
    }
  }
  const wall = volume(w, w.len / 2, -1.16, w.len - 0.62, 0.17, roof, roof + 0.56)
  shell(b, parts, wall.p, roof, roof + 0.56, paint)
  if (near) {
    const gate = new Wall(b, ...a, ...r)
    const y = grade(w, garage, 0)
    const returnWall = new Wall(b, ...r, ...point(w, right, 0))
    returnWall.ledge(0x584c40, 0.82, low - 0.49, 0.26, 0.133, 0.097, 0.061)
    returnWall.ledge(0x998b72, 0.68, y + 0.98, 0.097, 1.63, 0.076, 0.043)
    const doorColor = uphill ? 0xbba37c : 0xa9b4a0
    shutter(gate, gate.len / 2, y, gate.len - 0.19, low - y - 0.23, doorColor)
    w.ledge(trim, garage, low - 0.085, 3.34, 0.17, 0.21, 0.091)
    w.ledge(0xe6b550, garage, low - 0.12, 1.27, 0.12, 0.064, 0.208)
    for (let k = -3; k <= 3; k++)
      b.rod(
        dark,
        w.pt(garage + 0.16 * k - 0.04, low - 0.17, 0.246),
        w.pt(garage + 0.16 * k + 0.04, low - 0.07, 0.246),
        0.044,
      )
    for (let j = 0; j < 3; j++) {
      const y0 = low + step * j
      for (const x of [1.01, 2.44, 4.99, 6.57]) light(back, x, y0 + 0.09, 1.29, 2.27, trim, 2, 0.7)
      front.ledge(trim, 3.85, y0, 7.75, 0.18, 1.26, -0.42)
      if (j === 0) front.ledge(paint, 3.85, y0 + 0.18, 7.75, 0.42, 0.14, 0.15)
      else
        for (const x of [1.46, 6.24]) {
          front.ledge(trim, x, y0 + 0.44, 2.92, 0.88, 0.16, 0.11)
          front.ledge(0xd8cdb6, x, y0 + 0.92, 2.99, 0.12, 0.27, 0.15)
          for (let k = -9; k <= 9; k++) front.ledge(0xc9bea8, x + 0.144 * k, y0 + 0.44, 0.037, 0.82, 0.045, 0.21)
        }
      const lift = y0 + step
      if (j < 2) for (const x of [2.34, 5.36]) b.post(trim, ...front.pt(x, y0, 0.059), lift - y0, 0.085)
    }
    escape(panel(front, 0, front.len, -0.84), 3.85, low + 0.18, step, 1.93, 0xdcd1bf, 3)
    front.ledge(trim, 3.85, roof + 0.24, 7.91, 0.21, 1.44, -0.39)
    for (const x of [1.49, 6.21]) {
      front.ledge(0xb8a58a, x, low + 2 * step + 0.97, 1.31, 0.21, 0.24, 0.26)
      for (const k of [-1, 0, 1])
        b.solid(
          'ball',
          k ? 0x555e31 : 0xa84838,
          ...front.pt(x + 0.34 * k, low + 2 * step + 1.18, 0.24),
          0.41,
          0.31,
          0.29,
        )
    }
    const latch = uphill ? 9.96 : 10.03
    w.ledge(trim, latch, low + 1.02, 0.99, 0.08, 0.48, 0.19)
    railing(w, latch, low + 1.02, 0.99, 0.41, trim)
    for (const u of [latch - 0.43, latch + 0.43]) b.rod(trim, w.pt(u, low + 0.6, 0.04), w.pt(u, low + 0.98, 0.4), 0.056)
    w.ledge(0x665745, 0.61, low + 0.96, 0.21, 0.29, 0.16, 0.091)
    w.ledge(trim, 0.61, low + 0.96, 0.12, 0.17, 0.057, 0.19)
  }
  const count = uphill ? 3 : 5
  for (let j = 0; j < count; j++) hedge(w, h, 1.37 + j * 1.45, 1.28, 2.39)
  hedge(w, h, left - 0.84, 1.54, 0.81)
  if (uphill) hedge(w, h, right + 1.82, 1.53, 2.17)
}

// The surface between the wings is near 96.64 m, including behind
// the covered walk. The high returns at either edge are side walls.
// Do not extend either roof across the narrow rear survey polygon.
function passage(b: Batch, h: House) {
  const { lot, parts, near, access } = h
  shell(b, parts, lot.p, lot.base - 0.62, 96.64, 0x9c9586)
  const w = new Wall(b, -373.49, -211.51, -371.7, -211.51)
  const awning = volume(w, 0.89, -17.79, 1.8, 7.15, 99.47, 99.71)
  shell(b, parts, awning.p, awning.base, awning.top, 0xa49077)
  const landing = 96.81
  const paint = 0x956249
  for (const x of [0.096, 1.695]) {
    const stepWall = volume(w, x, -0.78, 0.18, 2.34, 95.28, landing + 0.18)
    shell(b, parts, stepWall.p, stepWall.base, stepWall.top, paint)
  }
  if (!near) return
  portalSteps(panel(w, 0.19, 1.6, -0.32), landing, 0.74, near, access, [], paint, 96.43)
  const center = w.pt(0.895, landing - 0.099, -1.54)
  b.box(paint, ...center, 1.42, 0.198, 2.44, w.yaw)
  if (access) access.colliders.push(access.walker.box(...center, 1.42, 0.198, 2.44, w.yaw))
  for (const x of [0.09, 1.69]) w.ledge(0xc58969, x, landing + 0.19, 0.21, 0.076, 2.36, -0.78)
  for (const z of [-14.27, -17.79, -21.3])
    for (const x of [0.094, 1.71]) {
      const foot = grade(w, x, z)
      b.post(0x5e5141, ...w.pt(x, foot - 0.15, z), 99.68 - foot, 0.113)
    }
}
export function taylorRest(b: Batch, lot: Building, near: boolean, access?: Access): Part[] | undefined {
  const { id, p } = lot
  if (p[0][0] < -392 || p[0][0] > -322 || p[0][1] < -254 || p[0][1] > -209) return
  const h: House = { lot, parts: [], near, access: near ? access : undefined }
  if (id === '0008343' && p.length === 14 && p[0][0] === -325.9) clayCorner(b, h)
  else if (id === '0019776' && p.length === 19 && p[0][0] === -325.4) amber(b, h)
  else if (id === '0009489' && p.length === 26 && p[0][0] === -355.06) cream(b, h)
  else if (id === '0004923' && p.length === 16 && p[0][0] === -371.68) wings(b, h, false)
  else if (id === '0004770' && p.length === 20 && p[0][0] === -373.59) wings(b, h, true)
  else if (id === '0164800' && p.length === 4 && p[0][0] === -371.82 && p[0][1] === -236.32) passage(b, h)
  else return
  return recordProfile(lot, h.parts)
}
