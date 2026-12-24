// 840 California spans Joice to Pratt. The upper bays extend over the
// sidewalk. A much lower roof joins the two street wings at the entrance.
import { type Batch, type Building, type Point, Wall } from './geometry'
import { type Part, bay, panel, point, shell, volume } from './houseDetails'
import { door, escapeFlight, light, bars } from './clayEast'
import { portalSteps } from './portalSteps'
import { sign } from './surveyDetails'
import { recordProfile } from './surveyLevels'
import type { Walker } from './physics'

const pale = 0xeacfc7,
  cream = 0xf0e8df,
  iron = 0x352f33,
  ink = 0x27252b,
  slate = 0x58525a

function block(
  w: Wall,
  parts: Part[],
  u: number,
  v: number,
  width: number,
  depth: number,
  low: number,
  top: number,
  color = pale,
) {
  const a = volume(w, u, v, width, depth, low, top)
  shell(w.b, parts, a.p, low, top, color)
}

// Three tones of stone make the repeating cube motif below the bows.
function mosaic(w: Wall, left: number, right: number) {
  const n = Math.round((right - left) / 0.72),
    pitch = (right - left) / n
  w.face('flat', slate, left, 58.95, right - left, 7.81, 0.014)
  for (let j = 0; j < 9; j++)
    for (let i = 0; i < n; i++) {
      const x = left + (i + 0.5) * pitch,
        y = 59.52 + j * 0.814
      const p = (u: number, v: number) => w.pt(x + (u * pitch) / 2, y + v * 0.2035, 0.019)
      w.b.quad('flat', 0x928e92, p(-1, 1), p(0, 0), p(1, 1), p(0, 2))
      w.b.quad('flat', 0x777277, p(-1, -1), p(0, -2), p(0, 0), p(-1, 1))
      w.b.quad('flat', 0x45434a, p(0, -2), p(1, -1), p(1, 1), p(0, 0))
    }
  for (const y of [62.12, 63.55, 66.71]) w.ledge(iron, (left + right) / 2, y, right - left, 0.137, 0.23, 0.08)
}

function bow(w: Wall, parts: Part[], x: number, round: boolean) {
  const outline: Point[] = round
    ? [
        [-1.76, 0],
        [-1.34, 0.82],
        [-0.55, 1.19],
        [0.55, 1.19],
        [1.34, 0.82],
        [1.76, 0],
      ]
    : [
        [-1.76, 0],
        [-1.01, 1.11],
        [1.01, 1.11],
        [1.76, 0],
      ]
  const faces = bay(
    w,
    outline.map(([u, v]) => [x + u, v]),
    66.86,
    73.12,
    cream,
    parts,
  )
  const apex = w.pt(x, 73.94, -0.1)
  for (const f of faces) {
    for (const y of [67.27, 70.52]) light(f, f.len / 2, y, f.len - 0.09, 2.17, f.len > 1.8 ? 2 : 1, ink, 0.7)
    for (const y of [66.92, 69.58, 72.91]) f.ledge(ink, f.len / 2, y, f.len + 0.05, 0.124, 0.21, 0.063)
    f.ledge(iron, f.len / 2, 73.12, f.len + 0.16, 0.132, 0.43, 0.17)
    for (const t of [0.19, 0.74]) f.ledge(slate, f.len * t, 73, 0.098, 0.23, 0.21, 0.14)
    if (round) bars(f, f.len / 2, 69.58, f.len, 0.41)
  }
  for (let i = 0; i < outline.length - 1; i++) {
    const p = (j: number) => w.pt(x + outline[j][0] * 1.11, 73.18, outline[j][1] * 1.23)
    w.b.triangle('flat', slate, p(i), p(i + 1), apex)
    w.b.rod(ink, p(i), apex, 0.046)
  }
}

// Each half has a matching pair of curled parapet ends above its escape.
function crest(w: Wall, parts: Part[], u: number) {
  block(w, parts, u, -0.26, 8.15, 0.54, 73.8, 74.81)
  for (const side of [-1, 1]) {
    const corner = u + side * 3.55
    block(w, parts, corner, -0.27, 0.94, 0.73, 74.81, 75.72)
    w.ledge(ink, corner, 75.73, 1.11, 0.13, 0.95, -0.21)
    for (const k of [-0.26, 0, 0.26]) w.ledge(iron, corner + k, 75.31, 0.073, 0.72, 0.19, 0.136)
    const arc = (i: number) =>
      w.pt(
        u + side * (0.22 + (i * 3.12) / 16),
        75.52 + 0.63 * Math.sin(Math.PI * Math.min(1, i / 7)) - (0.42 * i) / 16,
        0.033,
      )
    for (let i = 0; i < 16; i++) {
      const a = arc(i),
        b = arc(i + 1)
      w.b.quad('flat', pale, [a[0], 74.79, a[2]], [b[0], 74.79, b[2]], b, a)
      w.b.rod(iron, a, b, 0.11)
    }
    const scroll = (i: number) => {
      const t = i * 0.32,
        r = 0.41 - i * 0.015
      return w.pt(u + side * (1.01 + r * Math.sin(t)), 75.48 + r * Math.cos(t), 0.123)
    }
    for (let i = 0; i < 22; i++) w.b.rod(iron, scroll(i), scroll(i + 1), 0.091)
  }
  w.ledge(iron, u, 74.72, 8.12, 0.11, 0.24, 0.106)
  for (const d of [-0.29, 0.29]) w.ledge(iron, u + d, 73.15, 0.041, 6.28, 0.042, 0.65)
  for (let i = 0; i < 20; i++) w.ledge(iron, u, 70.2 + i * 0.31, 0.61, 0.031, 0.031, 0.65)
}

function california(w: Wall, physics: Walker, parts: Part[]) {
  const b = w.b,
    x = 9.18
  mosaic(w, 0, x - 1.15)
  mosaic(w, x + 1.15, w.len)
  for (const [u, outer] of [
    [1.86, 1],
    [6.26, 0],
    [12.08, 0],
    [16.51, 1],
  ]) {
    bow(w, parts, u, !!outer)
    for (const t of [-0.87, 0, 0.87]) {
      light(w, u + t, 64.04, 0.88, 2.17, 1, ink, 0.68)
      if (u > 3) light(w, u + t, 61.17, 0.87, 1.61, 1, ink, 0.65)
    }
    if (u < 3) light(w, u, 62.35, 2.54, 0.78, 3, ink, 0)
  }
  for (const u of [4.08, 14.28]) {
    crest(w, parts, u)
    escapeFlight(w, u, 3.22, 66.74, 3.17, -1, ink)
    escapeFlight(w, u, 3.22, 69.91, 0, 1, ink)
  }
  const rear = panel(w, x - 1.15, x + 1.15, -1.84)
  // The core grid ends at x80. The actual grade at the door is 60.7 m.
  const floor = 61.24
  portalSteps(panel(rear, 0, 2.3, 0.94), floor, 0.9, true, { walker: physics, colliders: [] }, [], 0x847574, 60.71)
  rear.ledge(0x80716d, 1.15, floor - 0.49, 2.3, 0.98, 0.94, 0.47)
  physics.box(...rear.pt(1.15, floor - 0.1, 0.47), 2.3, 0.2, 0.94)
  rear.face('flat', ink, 0, 60.7, 2.3, 3.74, 0.024)
  for (const u of [0.61, 1.69]) door(rear, u, floor, 1.02, iron, ink)
  rear.ledge(ink, 1.15, 64.38, 2.3, 0.13, 1.84, 0.92)
  for (const d of [-1, 1]) w.ledge(slate, x + d * 1.27, 62.54, 0.23, 3.96, 0.27, 0.088)
  const rib = (i: number, v: number) =>
    w.pt(x + 1.32 * Math.cos((i * Math.PI) / 18), 63.56 + 1.31 * Math.sin((i * Math.PI) / 18), v)
  for (let i = 0; i < 18; i++) {
    b.quad('flat', ink, rib(i, 0), rib(i, 1.93), rib(i + 1, 1.93), rib(i + 1, 0))
    b.triangle('flat', ink, w.pt(x, 63.56, 1.93), rib(i, 1.93), rib(i + 1, 1.93))
  }
  sign(w, [], '840', '#f7eddb', x, 63.68, 4.26, 0.45, 1.966)
}

// The alley windows share sill levels across the building, while the
// falling grade exposes more of the basement at the north end.
function side(w: Wall, pratt: boolean) {
  const u = (z: number) => (z - w.z) / w.dz
  for (const [z, width] of [
    [-35.27, 1.23],
    [-31.93, 2.48],
    [-29.35, 1.18],
    [-27.13, 1.18],
    [-24.58, 1.26],
    [-21.52, 2.48],
    [-18.83, 1.17],
  ]) {
    for (const y of [61.19, 64.06, 67.31, 70.54]) {
      if (y < 62 && (z === -27.13 || (!pratt && z > -26))) continue
      const narrow = z === -29.35 || z === -18.83
      light(w, u(z), y + (narrow ? 0.48 : 0), width, narrow ? 1.46 : 1.94, width > 2 ? 2 : 1, cream, 0.66)
    }
  }
  for (const y of [61.87, 65.09, 68.33, 71.56])
    light(w, u(-15.72), y, pratt ? 1.35 : 0.57, 0.93, 1, pratt ? cream : iron, 0)
  if (pratt)
    for (const [z, width] of [
      [-35.26, 1.27],
      [-31.94, 2.53],
      [-24.53, 1.23],
      [-21.49, 2.49],
    ]) {
      light(w, u(z), z < -29 ? 58.59 : 59.28, width, z < -29 ? 1.37 : 0.79, width > 2 ? 2 : 1, cream, 0)
    }
  else for (const z of [-35.25, -31.94]) light(w, u(z), 59.82, 1.57, 1.07, 2, cream, 0)
}

function pratt(w: Wall) {
  side(w, true)
  const b = w.b,
    x = 13.19
  const rear = panel(w, x - 0.71, x + 0.71, -0.89)
  rear.face('flat', ink, 0, 57.79, rear.len, 3.18, 0.01)
  door(rear, 0.71, 58.11, 1.19, iron, ink)
  rear.ledge(ink, 0.71, 60.73, rear.len, 0.111, 0.92, 0.44)
  for (const d of [-1, 1]) {
    const post = x + d * 0.78
    w.ledge(iron, post, 59.44, 0.13, 3.13, 0.137, 0.065)
    b.rod(ink, w.pt(post, 60.15, 0.09), w.pt(post, 61.21, 0.82), 0.09)
    b.quad(
      'flat',
      ink,
      w.pt(post, 60.63, 0.09),
      w.pt(x + d * 1.19, 61.21, 0.09),
      w.pt(x + d * 1.19, 61.21, 0.86),
      w.pt(post, 60.63, 0.86),
    )
    w.ledge(ink, post, 60.66, 0.13, 0.106, 0.84, 0.45)
  }
  const peak = w.pt(x, 61.89, 0)
  const a = w.pt(x - 1.19, 61.21, 0.91),
    c = w.pt(x + 1.19, 61.21, 0.91)
  b.triangle('flat', iron, a, c, peak)
  for (const [u, q] of [
    [x - 1.19, a],
    [x + 1.19, c],
  ] as const)
    b.triangle('flat', iron, w.pt(u, 61.21, 0), q, peak)
  w.ledge(ink, x, 61.2, 2.51, 0.1, 0.15, 0.88)
  for (const v of [0, 0.48, 0.88]) w.ledge(iron, x, 61.19, 2.35, 0.055, 0.08, v)
  for (const d of [-1, 1]) w.ledge(iron, x + d * 0.72, 60.98, 0.093, 0.46, 0.1, 0.77)
  // Horizontal masonry courses below the two paired windows.
  for (const [l, r] of [
    [0, 12.41],
    [13.97, w.len],
  ])
    for (let j = 0; j < 40; j++) w.face('flat', 0xbfa29c, l, 57.24 + j * 0.116, r - l, 0.015, 0.012)
}

export function prattWest(b: Batch, physics: Walker, item: Building): boolean {
  const p = item.p
  if (item.id !== '0008594' || p.length !== 21 || p[0][0] !== 75.01 || p[15][1] !== -14.44) return false
  const parts: Part[] = []
  const ring: Point[] = [[75.25, -13.96], [93.64, -13.96], [93.64, -37.31], ...p.slice(17), [75.25, -37.33]]
  const f = new Wall(b, ...ring[0], ...ring[1]),
    e = new Wall(b, ...ring[1], ...ring[2]),
    j = new Wall(b, ...ring[ring.length - 1], ...ring[0])
  const cut = (w: Wall, x: number, r: number, d: number) => [
    point(w, x - r, 0),
    point(w, x - r, -d),
    point(w, x + r, -d),
    point(w, x + r, 0),
  ]
  shell(
    b,
    parts,
    [ring[0], ...cut(f, 9.18, 1.15, 1.84), ring[1], ...cut(e, 13.19, 0.71, 0.89), ...ring.slice(2)],
    53,
    60.77,
    pale,
  )
  shell(b, parts, [ring[0], ...cut(f, 9.18, 1.15, 1.84), ...ring.slice(1)], 60.77, 64.41, pale)
  shell(b, parts, ring, 64.41, 65.23, pale)
  shell(b, parts, [ring[0], ...cut(f, 9.18, 1.03, 8.96), ...ring.slice(1)], 65.23, 73.8, pale)
  california(f, physics, parts)
  pratt(e)
  side(j, false)
  for (const w of [e, j]) {
    block(w, parts, w.len / 2, -0.14, w.len, 0.29, 73.8, 74.49)
    block(w, parts, w.len / 2, -0.13, 6.2, 0.31, 74.49, 75.75)
  }
  block(f, parts, 1.63, -13.29, 2.63, 2.41, 73.8, 76.1)
  block(f, parts, 7.88, -20.24, 0.55, 0.63, 73.8, 77.16)
  for (const part of parts) physics.wall(part.p, part.base, part.top)
  recordProfile(item, parts)
  return true
}
