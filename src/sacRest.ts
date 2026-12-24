import { type Batch, type Building, type Point, Wall } from './geometry'
import { type Part, arch, bay, panel, point, shell, volume } from './houseDetails'
import { door, escapeFlight, light } from './clayEast'
import { sign } from './surveyDetails'
import { recordProfile } from './surveyLevels'
import type { Walker } from './physics'
import type { Facades } from './facades'

const cream = 0xead6b5,
  pale = 0xf3eee1,
  stone = 0xc2a782,
  dark = 0x363033,
  trim = 0x4b4040

function block(w: Wall, parts: Part[], x: number, v: number, width: number, depth: number, y: number, top: number) {
  const p = volume(w, x, v, width, depth, y, top)
  shell(w.b, parts, p.p, y, top, stone)
}

function cut(w: Wall, x: number, width: number, depth: number) {
  const l = x - width / 2,
    r = x + width / 2
  return [point(w, l, 0), point(w, l, -depth), point(w, r, -depth), point(w, r, 0)]
}

// Retain the photographed upper floors where the original survey edge
// matches. The sloping street below needs independent openings and grade.
function upper(w: Wall, item: Building, edge: number, facades: Facades) {
  const e = facades[item.id + '-' + edge],
    a = item.p[edge],
    c = item.p[edge + 1]
  if (
    e &&
    w.b.materials['facade-' + e.page] &&
    e.top === item.top &&
    e.a[0] === a[0] &&
    e.a[1] === a[1] &&
    e.b[0] === c[0] &&
    e.b[1] === c[1]
  ) {
    const [u, v, r, t] = e.uv
    const at = (y: number) => v + ((t - v) * (y - e.base)) / (e.top - e.base)
    w.face('facade-' + e.page, 0xffffff, 0, 73.54, w.len, 25.86, 0.032, [u, at(73.54), r, at(99.4)], 0.98)
  } else {
    const cols = Math.round(w.len / 3.13)
    w.face('flat', 0xb37b63, 0, 73.54, w.len, 25.86, 0.02)
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < 8; j++) light(w, ((i + 0.5) * w.len) / cols, 74.02 + j * 3.08, 1.77, 1.83, 2, cream)
  }
  for (const y of [73.53, 98.28, 99.31]) w.ledge(cream, w.len / 2, y, w.len + 0.18, 0.23, 0.46, 0.15)
}

function powell(b: Batch, item: Building, parts: Part[], facades: Facades) {
  const p = item.p
  const ring: Point[] = [[53.18, -97.55], [9.75, -97.55], [9.75, -77.14], ...p.slice(4), p[0]]
  const s = new Wall(b, ...ring[0], ...ring[1]),
    w = new Wall(b, ...ring[1], ...ring[2])
  const garages = [
    [9.98, 4.64],
    [34.78, 3.45],
  ]
  const base = [
    ring[0],
    ...cut(s, 9.98, 4.64, 1.06),
    ...cut(s, 34.78, 3.45, 1.06),
    ring[1],
    ...cut(w, 10.2, 1.94, 1.09),
    ...ring.slice(2),
  ]
  shell(b, parts, base, 51, 70.16, cream)
  shell(b, parts, ring, 70.16, 98.29, cream)
  upper(s, item, 1, facades)
  upper(w, item, 2, facades)
  // Low deck behind the street parapet, paired raised roof rooms.
  for (const face of [s, w]) block(face, parts, face.len / 2, -0.14, face.len, 0.3, 98.29, 99.4)
  for (const x of [12.06, 30.62]) {
    block(s, parts, x, -8.46, 5.34, 8.75, 98.29, 104.08)
    block(s, parts, x, -9.13, 2.19, 3.84, 104.08, 105.02)
  }
  block(s, parts, 21.44, -4.38, 15.07, 5.9, 98.29, 100.07)
  for (const [x, width] of garages) {
    const g = panel(s, x - width / 2, x + width / 2, -1.06)
    const y = b.at(...point(s, x, 0))
    g.face('flat', dark, 0, y - 0.66, g.len, 3.09, 0.038)
    for (let j = 0; j < 13; j++)
      g.face('flat', x > 20 ? stone : trim, 0.06, y - 0.56 + 0.224 * j, g.len - 0.12, 0.205, 0.056)
    // Close the masonry above each garage without putting a wall in the driveway.
    const lintel = volume(s, x, -0.53, width, 1.06, y + 2.42, 70.16)
    shell(b, parts, lintel.p, lintel.base, lintel.top, cream)
    s.ledge(stone, x, y + 2.42, width + 0.25, 0.18, 1.24, -0.44)
  }
  for (const x of [1.65, 4.16, 6.37, 13.9, 15.25, 16.6, 19.64, 21.02, 22.4, 25.17, 26.55, 27.94]) {
    const y = x < 7 ? 58.61 : x < 18 ? 61.24 : 62.96
    if (y + 1.67 > b.at(...point(s, x, 0))) light(s, x, y, 0.88, 1.73, 1, stone)
  }
  light(s, 10, 62.92, 3.34, 1.85, 3, cream)
  for (const x of [4.09, 10, 15.74, 21.68, 27.05, 34.82, 40.05]) {
    for (const y of [65.35, 68.49, 71.58]) {
      if (x > 30 && y < 68) continue
      light(s, x, y, x === 4.09 ? 1.39 : 3.34, 1.85, x === 4.09 ? 1 : 3, cream)
    }
  }
  for (const x of [10, 21.68, 34.82])
    for (const y of [68.19, 71.31]) escapeFlight(s, x, 4.31, y, y < 70 ? 3.12 : 0, -1, stone)
  for (const x of [1.65, 3.29, 17.14, 18.78]) light(w, x, 67.98, 1.19, 2.1, 3, stone)
  for (const x of [6.78, 13.62]) {
    arch(w, x, 67.65, 1.16, 2.55, 1.11, 0.042, stone, 0xd5bf9d)
    light(panel(w, x - 1, x + 1, 0.055), 1, 67.74, 1.9, 2.22, 3, cream, 0.69)
    w.ledge(stone, x, 67.68, 2.27, 0.22, 0.38, 0.14)
  }
  const back = panel(w, 9.23, 11.17, -1.09)
  back.face('flat', dark, 0, 66.46, back.len, 3.74, 0.02)
  for (const x of [0.51, 1.43]) door(back, x, 67.01, 0.91, dark, trim)
  arch(w, 10.2, 70.16, 1.06, 0.08, 1, 0.068, stone, dark)
  w.ledge(dark, 10.2, 70.14, 1.94, 0.12, 1.25, -0.52)
  sign(w, [], '850', '#f6ecd5', 10.2, 70.32, 3.66, 0.48, 0.158)
  for (const x of [5.27, 8.34, 9.02, 11.38, 12.06, 15.12]) w.ledge(stone, x, 69.34, 0.18, 4.6, 0.19, 0.088)
  w.ledge(stone, 10.2, 71.59, 20.45, 0.23, 0.5, 0.19)
  for (let i = 0; i < 8; i++) light(w, 1.41 + 2.51 * i, 71.94, 1.71, 1.34, 3, cream)
  const east = new Wall(b, ...ring[7], ...ring[0])
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 12; j++) light(east, 1.56 + 3.22 * i, 60.15 + 3.1 * j, 1.65, 1.77, 2, stone)
}

function annex(b: Batch, parts: Part[], p: Point[]) {
  const ring: Point[] = [
    [34.51, -15.04],
    [51.4, -15.04],
    [51.45, -43.39],
    [34.78, -43.39],
  ]
  shell(b, parts, ring, 56, 77.04, 0x915444)
  for (const [i, a] of ring.entries()) {
    const face = new Wall(b, ...a, ...ring[(i + 1) % 4])
    face.face('brick', 0xffefdf, 0, 56, face.len, 21.04, 0.014, [0, 0, face.len / 2.37, 21.04 / 2.37])
    block(face, parts, face.len / 2, -0.14, face.len, 0.32, 77.04, 77.44)
    face.ledge(trim, face.len / 2, 77.42, face.len + 0.15, 0.126, 0.28, 0.045)
  }
  const w = new Wall(b, ...ring[0], ...ring[1])
  for (const x of [2.02, 5.63, 9.32, 13.08]) {
    w.face('flat', 0x4c302c, x - 0.71, 74.51, 1.42, 1.06, 0.06)
    w.face('brick', 0xd7b195, x - 0.625, 74.53, 1.31, 0.91, 0.08, [0, 0, 0.56, 0.38])
  }
  for (const x of [1.18, 5.1, 9.31, 13.35]) w.ledge(0x84483b, x, 71.39, 0.21, 6.01, 0.18, 0.087)
  shell(b, parts, [ring[3], ring[2], p[0], p[1]], 56, 72.74, 0x8b4e40)
  block(w, parts, 5.61, -31.47, 10.83, 5.31, 72.74, 74.61)
  block(w, parts, 2.57, -24.52, 1.51, 3.41, 77.04, 79.27)
}

function shop(b: Batch, parts: Part[], p: Point[]) {
  const ring: Point[] = [[51.43, -14.02], [57.81, -14.02], p[2], p[3], p[4], p[5], p[6], p[7]]
  const w = new Wall(b, ...ring[0], ...ring[1])
  shell(b, parts, [ring[0], ...cut(w, 3.19, 1.85, 0.78), ...ring.slice(1)], 58.5, 68.45, pale)
  shell(b, parts, [ring[0], ring[1], p[6], p[7]], 68.45, 72.12, pale)
  const inset = panel(w, 2.265, 4.115, -0.78)
  for (const x of [0.47, 1.38]) door(inset, x, 65.78, 0.9, 0x71372e, 0x683a31)
  for (const x of [1.25, 5.13]) light(w, x, 66.47, 1.77, 2.08, 1, trim, 0)
  light(w, 3.19, 69.97, 5.88, 0.81, 7, pale, 0)
  const curve = (i: number, x: number) =>
    w.pt(x, 68.92 + 0.99 * Math.cos((i * Math.PI) / 20), 1.35 * Math.sin((i * Math.PI) / 20))
  for (let i = 0; i < 10; i++) {
    b.quad('flat', dark, curve(i + 1, 0), curve(i + 1, w.len), curve(i, w.len), curve(i, 0))
    for (const x of [0, w.len]) b.triangle('flat', dark, w.pt(x, 68.92, 0), curve(i, x), curve(i + 1, x))
  }
  w.ledge(dark, 3.19, 68.71, w.len, 0.47, 0.08, 1.31)
  w.ledge(trim, 3.19, 71.74, w.len + 0.12, 0.56, 0.31, 0.09)
  for (let i = 0; i < 9; i++) w.ledge(pale, 0.32 + i * 0.72, 71.74, 0.23, 0.27, 0.1, 0.241)
  w.ledge(dark, 3.19, 72.12, w.len + 0.38, 0.17, 0.51, 0.19)
}

function corner(b: Batch, parts: Part[], p: Point[]) {
  const ring: Point[] = [[63.72, -13.94], [70.01, -13.94], ...p.slice(0, 7)]
  const w = new Wall(b, ...ring[0], ...ring[1])
  shell(b, parts, ring, 56, 73.86, pale)
  w.face('flat', dark, 0, 61.4, w.len, 4.96, 0.021)
  for (const x of [1.5, 2.96]) door(w, x, b.at(...point(w, x, 0)), 1.33, 0x3e2929, pale)
  w.ledge(dark, 2.23, 66.63, 3.48, 0.26, 1.62, 0.76)
  w.ledge(dark, 2.23, 66.44, 3.48, 0.41, 0.07, 1.53)
  sign(w, [], '848-844-842', '#f5f0db', 2.23, 66.32, 3.85, 0.29, 1.59)
  for (const x of [1.57, 4.71]) {
    const faces = bay(
      w,
      [
        [x - 1.35, 0],
        [x - 0.79, 0.87],
        [x + 0.79, 0.87],
        [x + 1.35, 0],
      ],
      66.91,
      73.04,
      pale,
      parts,
    )
    for (const f of faces)
      for (const y of [67.15, 70.25]) {
        light(f, f.len / 2, y, f.len - 0.11, 2.14, 1, trim, 0.68)
        f.ledge(dark, f.len / 2, y + 2.18, f.len + 0.11, 0.092, 0.21, 0.106)
      }
  }
  for (let i = 0; i < 10; i++) w.ledge(dark, 0.27 + 0.64 * i, 73.5, 0.107, 0.21, 0.31, 0.14)
  w.ledge(dark, w.len / 2, 73.87, w.len + 0.41, 0.15, 0.76, 0.32)
  const east = new Wall(b, ...ring[1], ...ring[2])
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 4; j++) {
      const u = 1.42 + i * 3.29,
        y = 61.02 + j * 3.09
      if (y > b.at(...point(east, u, 0)) + 0.23) light(east, u, y, 1.26, 1.79, 2, trim)
    }
}

export function sacRest(b: Batch, physics: Walker, item: Building, facades: Facades = {}): boolean {
  const { p, id } = item,
    parts: Part[] = []
  if (id === '0003722' && p.length === 8 && p[0][0] === 53.32 && p[2][1] === -97.97) powell(b, item, parts, facades)
  else if (id === '0005269' && p.length === 4 && p[0][0] === 51.57 && p[2][1] === -15.33) annex(b, parts, p)
  else if (id === '0038854' && p.length === 8 && p[0][0] === 51.42 && p[2][1] === -16.24) shop(b, parts, p)
  else if (id === '0049833' && p.length === 9 && p[0][0] === 69.81 && p[7][1] === -13) corner(b, parts, p)
  else return false
  for (const part of parts) physics.wall(part.p, part.base, part.top)
  recordProfile(item, parts)
  return true
}
