// On this steep block the addresses, stairs and garage doors must follow
// the pavement, even when the parcel class disagrees with the street view.
import { Batch, Wall, cell, white, type Building, type Point, type V } from './geometry'
import { bay, panel, point, railing, shell, type Part } from './houseDetails'
import { sign } from './materials'
import { recordProfile } from './surveyLevels'
import type { Walker } from './physics'
import type { Facades } from './facades'

const ivory = 0xece4d6,
  cream = 0xd7c9b9,
  metal = 0x4c4d49,
  dark = 0x212429
function light(w: Wall, u: number, y: number, width: number, h: number, trim = ivory, panes = 1, out = 0) {
  const left = u - width / 2
  w.face('flat', trim, left - 0.07, y - 0.06, width + 0.14, h + 0.12, out + 0.036)
  w.face('glass', 0xbec9c7, left, y, width, h, out + 0.052, cell(16 + (Math.floor(Math.abs(u) * 9) % 16)))
  for (let i = 1; i < panes; i++) w.face('flat', trim, left + (width * i) / panes - 0.032, y, 0.064, h, out + 0.07)
  w.ledge(trim, u, y - 0.13, width + 0.34, 0.115, 0.23, out + 0.12)
}
function plaque(w: Wall, u: number, y: number, width: number, h: number, text: string, out = 0.04) {
  const [a, b, c, d] = sign(text, '#ede5d9', '#222223', 'bold 79px Arial')
  w.face('label', white, u - width / 2, y, width, h, out, [a + 0.007, b + 0.007, c - 0.007, d - 0.007])
}
function rectangle(x: number, z: number, x2: number, z2: number): Point[] {
  return [
    [x, z],
    [x, z2],
    [x2, z2],
    [x2, z],
  ]
}
function brocklebank(b: Batch, parts: Part[], lot: Building) {
  const p = lot.p,
    w = new Wall(b, ...p[2], ...p[3])
  const u = 8.98,
    span = 5.38,
    depth = 8.06,
    left = u - span / 2,
    right = u + span / 2
  // Brocklebank Garage, 1040 Sacramento. The facade steps once and the
  // lower and upper parking decks continue at different levels behind it.
  shell(
    b,
    parts,
    [...p.slice(0, 3), point(w, left, 0), point(w, left, -depth), point(w, right, -depth), point(w, right, 0), p[3]],
    68,
    80.74,
    ivory,
  )
  shell(b, parts, p, 80.74, 86.54, ivory)
  shell(b, parts, rectangle(-86.08, -154.74, -69.24, -112.9), 86.54, 88.42, ivory)
  shell(b, parts, rectangle(-69.24, -154.74, -53.81, -131), 86.54, 87.25, cream)
  const portal = panel(w, left, right, -depth)
  portal.face('flat', 0x131618, 0, 74.44, span, 6.26, 0.03)
  portal.ledge(0x56504d, span / 2, 80.64, span, 0.23, depth, depth / 2)
  for (const s of [-1, 1]) {
    for (const t of [1.34, 4.4, 7.2]) {
      const x = u + s * 2.34
      b.post(0xd5ae38, ...w.pt(x, b.at(...point(w, x, -t)), -t), 1.17, 0.12)
    }
    portal.ledge(0xf5f4dd, span / 2 + s * 1.45, 80.48, 1.21, 0.066, 0.18, 2.8)
  }
  w.ledge(ivory, u, 81.28, span + 0.54, 1.1, 0.28, 0.1)
  plaque(w, u, 81.06, 5.45, 0.46, 'BROCKLEBANK  GARAGE', 0.26)
  plaque(w, u, 80.81, 1.59, 0.23, '1040', 0.26)
  w.ledge(metal, u, 80.52, span, 0.16, 0.19, 0.07)
  w.ledge(0xb62b35, u + 3.15, 83.28, 0.23, 2.42, 1.29, 0.62)
  for (const side of [-1, 1]) {
    const s =
      side === 1
        ? new Wall(b, ...point(w, u + 3.28, 1.19), ...point(w, u + 3.28, 0.21))
        : new Wall(b, ...point(w, u + 3.02, 0.21), ...point(w, u + 3.02, 1.19))
    plaque(s, s.len / 2, 82.31, s.len, 1.94, 'P')
  }
  for (const [center, y, count] of [
    [8.81, 81.83, 3],
    [24.69, 79.73, 3],
  ]) {
    const width = 15.58
    for (const level of [y - 1.16, y, y + 3.23, y + 6.55]) w.ledge(ivory, center, level, width, 0.17, 0.31, 0.11)
    for (let row = -1; row < 2; row++) {
      const bottom = y + row * 3.25
      for (let section = -1; section <= 1; section++) {
        const x = center + section * 5.38
        if (row === -1 && ((center < 10 && section === 0) || (center > 20 && section === -1))) continue
        const panes = section === 0 ? 4 : 2
        for (let i = 0; i < panes; i++) {
          const pos = x + (i - (panes - 1) / 2) * 1.15
          const min = Math.max(bottom, b.at(...point(w, pos, 0)) + 0.36)
          const h = bottom + 2.09 - min
          if (h < 0.34) continue
          light(w, pos, min, 1.01, h, ivory, count)
          for (let j = 1; j < 4; j++) w.face('flat', metal, pos - 0.51, min + (h * j) / 4, 1.02, 0.023, 0.078)
        }
      }
    }
  }
  w.ledge(cream, 16.32, 81.53, 1.23, 11.14, 0.18, 0.04)
  w.face('flat', 0xbfb1a5, 17.75, 74.15, 0.95, 2.29, 0.06)
  w.ledge(metal, 18.56, 75.28, 0.056, 0.17, 0.08, 0.13)
  for (const side of [1, 3]) {
    const wall = new Wall(b, ...p[side], ...p[(side + 1) % p.length])
    for (let j = 0; j < 6; j++) light(wall, 3.1 + j * 6.71, 82.25, 4.24, 1.61, ivory, 4)
  }
}
function rollup(w: Wall, u: number, span: number, sill: number, h: number, offset = 0) {
  w.face('flat', dark, u - span / 2, sill - 0.54, span, h + 0.54, offset + 0.047)
  w.face('flat', 0x93908d, u - span / 2 + 0.09, sill - 0.37, span - 0.18, h + 0.1, offset + 0.069)
  for (let y = sill - 0.31; y < sill + h - 0.28; y += 0.089)
    w.face('flat', 0x514f4b, u - span / 2 + 0.09, y, span - 0.18, 0.019, offset + 0.08)
  for (const s of [-1, 1]) w.ledge(ivory, u + (s * span) / 2, sill + h / 2 - 0.31, 0.16, h + 0.67, 0.31, offset + 0.08)
  w.ledge(cream, u, sill + h, span + 0.21, 0.21, 0.42, offset + 0.11)
}
function powellGarage(b: Batch, parts: Part[], lot: Building) {
  const p = lot.p
  const w = new Wall(b, ...p[0], ...p[1])
  // 925 Powell. Both shutters are down. The bays either side of the
  // principal door follow the descending street in distinct groups.
  shell(b, parts, p, 59.42, 70.62, ivory)
  const pitch = w.len / 7
  for (let j = 0; j < 7; j++) {
    const u = (j + 0.5) * pitch
    light(w, u, 68.03, 3.18, 1.54, ivory, 1)
    for (const s of [-1, 1]) w.ledge(ivory, u + 0.78 * s, 68.78, 0.094, 1.56, 0.114, 0.087)
    if (j === 4) w.ledge(ivory, j * pitch, 68.36, 0.35, 3.72, 0.28, 0.069)
    else w.ledge(ivory, j * pitch, 66.4, 0.35, 7.85, 0.28, 0.069)
    w.ledge(cream, u, 67.54, 3.22, 0.073, 0.18, 0.08)
    if (j === 1 || j === 2 || j > 4) {
      const y = j <= 2 ? 64.79 : 63.75
      light(w, u, y, 3.04, 1.61, ivory, 3)
      if (j !== 2) w.ledge(cream, u, y + 0.94, 3.02, 0.072, 0.11, 0.09)
      if (j === 1) for (let i = 0; i < 19; i++) w.face('flat', 0x887f72, u - 1.52 + i * 0.162, y, 0.046, 1.61, 0.12)
    }
  }
  rollup(w, pitch / 2, 2.96, 64.61, 2.91)
  rollup(w, 14.32, 4.4, 63.56, 2.45)
  w.face('flat', dark, 16.55, 63.15, 1.01, 2.63, 0.065)
  w.ledge(metal, 17.05, 64.55, 0.94, 0.17, 0.08, 0.13)
  w.ledge(ivory, 14.84, 66.23, 5.91, 0.47, 0.39, 0.18)
  plaque(w, 11.37, 66.1, 1.19, 0.44, '925', 0.25)
  plaque(w, 11.37, 65.78, 1.03, 0.28, 'POWELL ST.', 0.25)
  w.ledge(metal, 14.82, 68.81, 0.27, 2.63, 1.18, 0.66)
  w.ledge(cream, 14.82, 67.28, 3.02, 0.41, 0.68, 0.27)
  for (const [y, d] of [
    [70.12, 0.49],
    [70.45, 0.92],
    [70.94, 0.5],
  ])
    w.ledge(cream, w.len / 2, y, w.len + 0.2, 0.21, d, 0.14)
}
// Keep the stair and landing inside the original frontage. The door sits on
// the rear wall, not across the walker's approach to the first tread.
function recessed(
  b: Batch,
  parts: Part[],
  lot: Building,
  world: Walker,
  edge: number,
  u: number,
  span: number,
  n: number,
  height: number,
  top: number,
  color: number,
) {
  const p = lot.p
  const w = new Wall(b, ...p[edge], ...p[edge + 1])
  const left = u - span / 2,
    right = u + span / 2,
    run = 0.305
  const depth = n * run + 1.06
  const y = b.at(...point(w, u, 0)) + 0.13
  const plan = [
    ...p.slice(0, edge + 1),
    point(w, left, 0),
    point(w, left, -depth),
    point(w, right, -depth),
    point(w, right, 0),
    ...p.slice(edge + 1),
  ]
  const lintel = y + height
  shell(b, parts, plan, lot.base - 3, lintel, color)
  shell(b, parts, p, lintel, top, color)
  w.ledge(0x756757, u, lintel + 0.08, span, 0.16, depth, -depth / 2)
  for (let i = 0; i <= n; i++) {
    const end = i === n ? depth : (i + 1) * run
    const length = end - i * run
    const center = -end + length / 2
    const tread = y + Math.min(n, i + 1) * 0.169
    const size = tread - y + 1
    w.ledge(0x948479, u, tread - size / 2, span, size, length, center)
    world.box(...w.pt(u, tread - size / 2, center), span, size, length, w.yaw)
    w.ledge(0xc5b9a7, u, tread - 0.032, span, 0.054, 0.041, center + length / 2)
  }
  const door = panel(w, left, right, -depth)
  const deck = y + n * 0.169
  door.face('flat', dark, 0, deck, span, lintel - deck, 0.026)
  for (const s of [-1, 1]) {
    const a = span / 2 + s * 0.465
    door.ledge(0x5a4030, a, deck + 1.16, 0.88, 2.29, 0.137, 0.067)
    door.face('glass', 0x84837a, a - 0.35, deck + 0.46, 0.7, 1.66, 0.15, cell(54 + s))
    door.ledge(0xc3a974, a - 0.31 * s, deck + 1.1, 0.062, 0.29, 0.12, 0.17)
  }
  return { w, y, lintel }
}
function residence(b: Batch, parts: Part[], lot: Building, world: Walker, west: boolean) {
  const top = west ? 85.13 : 83.25
  const paint = west ? 0xb4aa8b : 0xbaab99
  const n = west ? 10 : 8
  const u = 1.97
  const { w, y, lintel } = recessed(b, parts, lot, world, west ? 8 : 4, u, 2.04, n, 4.07, top, paint)
  const porch = west ? 0x99896f : 0x896f60
  // Arched brick portal at the western house, square plaster doorway with
  // stepped shoulders on the eastern house.
  for (const side of [-1, 1]) {
    w.ledge(west ? porch : ivory, u + side * 1.14, lintel - 1.46, 0.22, 2.96, 0.24, 0.07)
    w.ledge(porch, u + side * 1.14, y + 0.21, 0.22, 2.43, 0.21, 0.08)
    if (west) {
      const edge = (i: number, extent: number): V =>
        w.pt(
          u + side * extent * Math.cos((i * Math.PI) / 20),
          lintel - 0.97 + 0.97 * Math.sin((i * Math.PI) / 20),
          0.13,
        )
      for (let i = 0; i < 10; i++) {
        const a = edge(i, 1.02),
          c = edge(i + 1, 1.02)
        const l: V = [a[0], lintel + 0.04, a[2]],
          r: V = [c[0], lintel + 0.04, c[2]]
        if (side === 1) b.quad('flat', porch, c, a, l, r)
        else b.quad('flat', porch, a, c, r, l)
        b.rod(porch, a, c, 0.13, 'matte', 'box')
      }
    } else {
      for (let i = 0; i < 3; i++)
        w.ledge(ivory, u + side * (0.97 - i * 0.077), lintel - 0.32 + i * 0.1, 0.16, 0.13, 0.26, 0.12)
    }
    const start = side === -1 ? 0 : u + 1.02
    const width = side === -1 ? u - 1.02 : w.len - start
    w.ledge(porch, start + width / 2, y + 0.34, width, 2.86, 0.087, 0.013)
    w.ledge(porch, start + width / 2, y + 1.8, width + 0.05, 0.159, 0.23, 0.078)
  }
  w.ledge(ivory, u, lintel, 2.66, 0.17, 0.38, 0.125)
  if (west) {
    w.ledge(0x75584b, u, lintel + 0.24, 3.06, 0.2, 0.55, 0.24)
    for (let j = 0; j < 11; j++) w.ledge(cream, u + (j - 5) * 0.235, lintel + 0.35, 0.15, 0.21, 0.51, 0.26)
  }
  light(w, 4.99, y + 2.01, 2.47, 1.64, ivory, 1, 0.026)
  for (const x of [4.37, 5.61]) w.ledge(ivory, x, y + 2.82, 0.085, 1.69, 0.13, 0.12)
  w.ledge(ivory, 4.99, y + 3.21, 2.48, 0.078, 0.12, 0.132)
  w.ledge(cream, 4.99, y + 3.79, 2.84, 0.17, 0.32, 0.17)
  w.face('flat', 0x594c44, 5.77, y - 1.32, 0.9, 3, 0.092)
  w.face('flat', 0x806d5d, 5.83, y - 1.26, 0.78, 2.88, 0.119)
  if (west) w.face('flat', 0x54483b, 4.13, y + 0.4, 0.76, 0.72, 0.09)
  const bottom = lintel + 0.65
  for (const center of [1.86, 5.22]) {
    const sides = bay(
      w,
      [
        [center - 1.49, 0],
        [center - 0.83, 0.81],
        [center + 0.83, 0.81],
        [center + 1.49, 0],
      ],
      bottom,
      top - 0.14,
      paint,
      parts,
    )
    for (const side of sides) {
      const width = side.len
      for (let i = 0; i < 2; i++) {
        const row = bottom + (i * (top - bottom)) / 2
        light(side, width / 2, row + 0.51, width - 0.19, 1.89, ivory)
        side.ledge(ivory, width / 2, row + 1.65, width - 0.18, 0.076, 0.128, 0.071)
        side.ledge(cream, width / 2, row + 0.19, width + 0.09, 0.21, 0.22, 0.041)
      }
      side.ledge(cream, width / 2, top - 0.19, width + 0.14, 0.21, 0.39, 0.091)
    }
  }
  w.ledge(ivory, w.len / 2, top, w.len + 0.09, 0.26, 1.18, 0.51)
  w.ledge(cream, w.len / 2, top + 0.18, w.len + 0.16, 0.16, 1.29, 0.54)
  const rear = 2
  const wall = new Wall(b, ...lot.p[rear], ...lot.p[rear + 1])
  for (let i = 0; i < 3; i++)
    for (let row = 0; row < 3; row++) light(wall, 1.29 + 2.19 * i, top - 3.22 - row * 3.2, 1.15, 1.83)
}

// The upper striped brickwork is already in the photo atlas. The two old
// projections put the garage and half of the entry below the pavement.
// Only use the part above the first balcony and keep the opening in 3D.
function apartments(w: Wall, lot: Building, edge: number, facades: Facades, y: number, top: number) {
  const entry = facades[lot.id + '-' + edge],
    end = lot.p[edge + 1]
  if (
    entry &&
    w.b.materials['facade-' + entry.page] &&
    entry.top === lot.top &&
    entry.a[0] === w.x &&
    entry.a[1] === w.z &&
    entry.b[0] === end[0] &&
    entry.b[1] === end[1]
  ) {
    const [u, v, r, t] = entry.uv
    const cut = v + ((t - v) * (69.44 - entry.base)) / (entry.top - entry.base)
    w.face('facade-' + entry.page, white, 0, y, w.len, top - y, 0.034, [u, cut, r, t], 0.94)
  } else {
    w.face('flat', 0xab6653, 0, y, w.len, top - y, 0.012)
    const bays = edge === 4 ? 4 : 7
    for (let i = 0; i < 6; i++) {
      const base = y + (i * (top - y)) / 6
      w.ledge(cream, w.len / 2, base, w.len, 0.3, 0.21, 0.12)
      if (i === 0) for (let j = 1; j < 5; j++) w.face('flat', ivory, 0, base + j * 0.63, w.len, 0.37, 0.021)
      for (let j = 0; j < bays; j++) light(w, ((j + 0.5) * w.len) / bays, base + 0.48, 1.82, 2.19, ivory, 2, 0.03)
    }
  }
  w.ledge(ivory, w.len / 2, y, w.len + 0.1, 0.34, 0.65, 0.19)
  w.ledge(cream, w.len / 2, top - 0.13, w.len + 0.37, 0.32, 0.87, 0.26)
}

function corner(b: Batch, parts: Part[], lot: Building, world: Walker, facades: Facades) {
  const u = 8.38,
    top = 89.04
  const { w, lintel, y } = recessed(b, parts, lot, world, 4, u, 3.49, 5, 4.64, top, ivory)
  const south = new Wall(b, ...lot.p[3], ...lot.p[4])
  apartments(w, lot, 4, facades, lintel + 0.47, top)
  apartments(south, lot, 3, facades, lintel + 0.47, top)
  shell(b, parts, rectangle(-25.3, -118.9, -21.4, -116.25), top, 90.76, cream)
  for (let i = 0; i < 9; i++) {
    const h = lintel - 0.03 - i * 0.39
    w.face('flat', cream, 0, h, u - 1.74, 0.056, 0.027)
    w.face('flat', cream, u + 1.74, h, w.len - u - 1.74, 0.056, 0.027)
    south.face('flat', cream, 0, h, south.len, 0.056, 0.027)
  }
  for (const side of [-1, 1]) {
    const c = u + side * 1.72
    b.post(ivory, ...w.pt(c, y + 0.3, 0.14), lintel - y - 0.5, 0.47)
    for (const d of [-0.145, 0, 0.145]) b.post(cream, ...w.pt(c + d, y + 0.68, 0.32), lintel - y - 1.16, 0.049)
    w.ledge(cream, c, y + 0.2, 0.61, 1.1, 0.73, 0.12)
    for (const h of [y + 0.71, lintel - 0.28, lintel - 0.12]) w.ledge(ivory, c, h, 0.66, 0.15, 0.74, 0.12)
    b.rod(dark, w.pt(c - side * 0.26, y + 0.99, 0.025), w.pt(c - side * 0.26, y + 1.81, -1.47), 0.041)
    b.post(dark, ...w.pt(c - side * 0.26, y, 0.025), 1, 0.048)
  }
  b.post(metal, ...w.pt(u, lintel - 0.56, -0.92), 0.56, 0.041)
  w.ledge(dark, u, lintel - 0.68, 0.32, 0.41, 0.32, -0.92)
  w.ledge(0xf4c26e, u, lintel - 0.68, 0.29, 0.34, 0.35, -0.92)
  const balcony = lintel + 0.57
  w.ledge(metal, u, balcony, 13.99, 0.11, 0.95, 0.46)
  railing(w, u, balcony, 13.96, 0.93, dark)
  for (let j = -3; j <= 3; j++) {
    const at = u + j * 2
    b.rod(dark, w.pt(at, balcony - 0.53, 0.046), w.pt(at, balcony, 0.87), 0.071)
    w.ledge(0x614735, at, balcony + 0.49, 0.7, 0.22, 0.25, 0.69)
    w.ledge(0x355731, at, balcony + 0.64, 0.79, 0.18, 0.27, 0.69)
    for (const side of [-1, 1]) b.post(0xb93f4b, ...w.pt(at + side * 0.17, balcony + 0.69, 0.68), 0.14, 0.21)
  }
  for (const c of [2.48, 3.82, 12.85, 14.19]) light(w, c, lintel - 2.23, 0.94, 1.93, cream)
  const garage = 13.56
  const base = b.at(...point(w, garage, 0))
  w.ledge(0xa38f7c, garage, base + 0.84, 2.99, 2.67, 0.17, 0.05)
  for (let i = 1; i <= 4; i++) w.face('flat', 0x746854, garage - 1.5, base + i * 0.47, 3, 0.021, 0.14)
  w.ledge(ivory, garage, base + 2.11, 3.22, 0.21, 0.41, 0.14)
  for (const x of [-1, 0, 1]) w.face('flat', dark, garage + x - 0.28, base + 0.22, 0.56, 0.21, 0.154)
  for (const a of [11.55, 15.64]) {
    const floor = b.at(...point(w, a, 0.39))
    w.ledge(cream, a, floor + 0.31, 0.67, 0.81, 0.68, 0.39)
    for (let j = 0; j < 3; j++)
      b.solid(
        'crown',
        j % 2 ? 0x485732 : 0x37532c,
        ...w.pt(a, floor + 1.02 + j * 0.61, 0.39),
        0.72 - j * 0.11,
        0.89,
        0.68 - j * 0.09,
      )
    world.box(...w.pt(a, floor + 0.39, 0.39), 0.67, 0.78, 0.68, w.yaw)
  }
  for (let j = 0; j < 4; j++) light(south, 20.81 + 1.16 * j, lintel - 2.36, 0.72, 1.97, ivory)
  for (const c of [8, 11.78, 14.56, 17.57]) {
    const bottom = Math.max(lintel - 2.35, b.at(...point(south, c, 0)) + 0.16)
    if (lintel - bottom > 0.62) light(south, c, bottom, 1.29, lintel - bottom - 0.34, ivory)
  }
  // Low striped infill at the break between the two lots on Sacramento.
  b.box(ivory, -38.11, 71.36, -112.84, 1.88, 3.3, 0.23)
  world.box(-38.11, 71.36, -112.84, 1.88, 3.3, 0.23)
  for (const h of [71.52, 72.31]) b.box(0x8f5147, -38.11, h, -112.84, 1.89, 0.28, 0.27)
}

export function powellNorth(b: Batch, world: Walker, lot: Building, facades: Facades = {}): boolean {
  const { id, p } = lot
  if (!['0002020', '0004361', '0009401', '0043058', '0050113'].includes(id)) return false
  const parts: Part[] = []
  if (id === '0002020' && p.length === 4 && p[0][0] === -53.81) brocklebank(b, parts, lot)
  else if (id === '0004361' && p.length === 4 && p[0][0] === -10.59) powellGarage(b, parts, lot)
  else if (id === '0009401' && p.length === 14 && p[0][0] === -36.47) corner(b, parts, lot, world, facades)
  else if (id === '0050113' && p.length === 18 && p[0][0] === -48.5) residence(b, parts, lot, world, true)
  else if (id === '0043058' && p.length === 12 && p[0][0] === -40.88) residence(b, parts, lot, world, false)
  else return false
  for (const part of parts) world.wall(part.p, part.base, part.top)
  recordProfile(lot, parts)
  return true
}
