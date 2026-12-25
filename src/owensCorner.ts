// 1700 Owens. Coordinates follow the loading dock along 16th. The upper
// west curtain wall runs diagonally across the one-storey loading deck.
// Outlines and absolute levels from CA_SanFrancisco_1_B23, not the original
// footprint extrusion. The three reused wall images stay on their own bays.
import { type Batch, type Building, type Point, Wall } from './geometry'
import { type Part, shell } from './houseDetails'
import { recordProfile } from './surveyLevels'

const angle = Math.atan2(2.22, 27.44)
const c = Math.cos(angle),
  s = Math.sin(angle)
const at = ([u, v]: Point): Point => [872.28 + c * u - s * v, 2981.7 + s * u + c * v]
const stone = 0xc7bba6,
  silver = 0xcad2d1,
  trim = 0x6e8890,
  ink = 0x23383f
type ImageWall = (key: string, source: string) => boolean

function curtain(w: Wall, lo: number, hi: number, rows: number, near: boolean, light = false) {
  const h = (hi - lo) / rows,
    l = w.len
  const panes = Math.max(1, Math.round(l / 1.49))
  for (let j = 0; j < rows; j++) {
    const y = lo + h * j
    const glass = light ? [0x2f8499, 0x429cb3, 0x60b3c2, 0x87c0ca] : [0x1a4855, 0x2b677d, 0x428497, 0x5795a7]
    const shade = glass[Math.min(3, j)]
    w.face('flat', shade, 0, y, l, h, 0.025)
    w.face('flat', light ? 0x589aad : 0x366070, 0, y, l, h * 0.23, 0.05)
    w.face('flat', silver, 0, y + h * 0.23, l, near ? 0.082 : 0.14, 0.076)
    if (near) {
      for (let i = 0; i < panes; i++) {
        const factor = Math.sin(i * 3.4 + j * 0.9)
        const x = (i * l) / panes
        w.face('flat', shade, x, y + 0.24 * h, l / panes, 0.75 * h, 0.043, undefined, 0.92 + factor * 0.13)
        if (factor > 0.49) w.face('flat', light ? 0x90c0ca : 0x7d9ba4, x, y + 0.83 * h, l / panes, 0.16 * h, 0.061)
      }
      w.face('flat', silver, 0, y + h - 0.07, l, 0.07, 0.075)
      if (!light) for (const f of [0.45, 0.68, 0.9]) w.ledge(trim, l / 2, y + h * f, l, 0.065, 0.26, 0.16)
    }
  }
  if (near)
    for (let i = 0; i <= panes; i++)
      w.face('flat', i % 3 === 0 ? silver : trim, (i * l) / panes - 0.033, lo, 0.066, hi - lo, 0.095)
}

export function owensCorner(b: Batch, lot: Building, near: boolean, bind?: ImageWall) {
  if (lot.id !== '0000575' || lot.p.length !== 29 || lot.p[0][0] !== 925.96) return
  const parts: Part[] = []
  function level(plan: Point[], base: number, top: number, wall: number, cap: number) {
    const p = plan.map(at)
    shell(b, parts, p, base, top, wall, cap)
    return p.map((a, i) => new Wall(b, ...a, ...p[(i + 1) % p.length]))
  }
  // Share the original cropped panels where the planes survive. Never wrap a
  // street image around the splayed entrance or over a setback.
  function mapped(w: Wall, index: number, source: string, lo: number, hi: number) {
    const key = lot.id + '-' + index
    if (!near || !bind?.(key, source)) return false
    const v = (y: number) => Math.max(0, Math.min(1, (y - 3.55) / 27.25))
    w.face(key, 0xffffff, 0, lo, w.len, hi - lo, 0.054, [0, v(lo), 1, v(hi)])
    return true
  }
  const rear: Point[] = [
    [78.8, -19.2],
    [57.6, -44],
    [54.6, -46.5],
    [51.4, -43.7],
    [50.2, -45.6],
    [53.6, -48.6],
    [43, -60.7],
    [31.1, -50.3],
    [33.8, -47.1],
    [32, -45.6],
    [29.5, -48.5],
  ]
  const dock = level(
    [
      [-12.3, -14.1],
      [0, -0.48],
      [27.6, -0.48],
      [28, -2.1],
      [32.4, -1.3],
      [32.4, -2.9],
      [44.6, -1.7],
      [44.6, -0.36],
      [49, -0.36],
      [71.2, -0.36],
      [71.3, -2.5],
      [78.9, -2.5],
      [82.8, -11.2],
      [78, -17.5],
      ...rear,
      [1.4, -25.2],
    ],
    2.4,
    10.44,
    stone,
    0x8b9293,
  )
  const west = dock[0]
  if (!mapped(dock[1], 10, '4127560387561892', 3.7, 9.53)) curtain(dock[1], 3.7, 9.53, 1, near)
  if (!mapped(dock[8], 18, '650664997480778', 3.7, 10.42)) curtain(dock[8], 3.7, 10.42, 1, near)
  if (!mapped(dock[5], 14, '1199119695315814', 3.7, 10.42))
    dock[5].face('flat', ink, 0.28, 5.1, dock[5].len - 0.56, 4.3, 0.063)
  if (near) {
    west.face('flat', 0x6993a1, west.len - 7.9, 4, 7.5, 5.29, 0.04)
    for (let j = 1; j <= 4; j++) west.face('flat', trim, west.len - 7.9, 4 + j, 7.5, 0.054, 0.06)
    for (const u of [0.18, 6.25, 11]) dock[1].ledge(silver, u, 6.72, 0.33, 5.6, 0.32, 0.13)
    dock[1].ledge(stone, 13.8, 10, 27.63, 1.1, 0.29, 0.11)
  }
  const upper = level(
    [
      [-5.1, -17.8],
      [-3, -8.86],
      [4.5, -7.65],
      [4.5, -5.91],
      [27.8, -2.19],
      [32.4, -1.47],
      [32.4, -2.9],
      [44.6, -1.7],
      [44.6, -0.4],
      [49, -0.4],
      [71.2, -0.4],
      [71.3, -2.36],
      [80.47, -2.36],
      [84, -10.76],
      [78, -17.5],
      ...rear,
      [1.5, -24.9],
    ],
    10.44,
    30.69,
    stone,
    0xa3a8a7,
  )
  for (const i of [0, 1, 3, 9, 11, 12, 13, 15, 20, 25, 26]) {
    const w = upper[i]
    if (i === 9 && mapped(w, 18, '650664997480778', 10.44, 30.69)) continue
    curtain(w, 10.45, 30.54, 4, near, i === 12 || i === 1 || i === 11 || i === 13)
    if (near && (i === 3 || i === 9 || i === 15))
      for (const u of [0, w.len]) w.ledge(stone, u, 20.55, 0.46, 20.38, 0.82, 0.27)
  }
  const grille = upper[6]
  if (!mapped(grille, 14, '1199119695315814', 10.44, 30.69)) {
    for (let j = 0; j < 4; j++) {
      grille.face('flat', ink, 0.28, 10.58 + j * 5, grille.len - 0.56, 3.74, 0.045)
      grille.face('flat', 0x538999, 0.28, 14.32 + j * 5, grille.len - 0.56, 1.12, 0.049)
    }
    grille.face('flat', stone, grille.len / 2 - 0.14, 10.44, 0.28, 20.25, 0.078)
  }
  for (const i of [10, 11, 12]) curtain(dock[i], 3.75, 10.42, 1, near)
  const lobby = dock[11],
    mid = lobby.len / 2
  if (near) {
    lobby.face('flat', ink, 0.07, 3.91, lobby.len - 0.14, 3.91, 0.12)
    for (const du of [-1.32, -0.66, 0, 0.66, 1.32]) lobby.face('flat', silver, mid + du - 0.046, 4, 0.092, 2.86, 0.15)
    lobby.ledge(silver, mid, 6.9, 3, 0.11, 0.45, 0.32)
    lobby.ledge(ink, mid, 7.84, lobby.len + 0.5, 0.32, 1.84, 0.78)
    for (const u of [0.12, lobby.len - 0.12]) lobby.ledge(silver, u, 6.76, 0.3, 6.5, 0.3, 0.45)
    for (const w of upper) w.ledge(0xc5c1b6, w.len / 2, 30.73, w.len, 0.16, 0.27, 0)
  }
  // The roof screen follows the wedge and steps around an open service court.
  const screen = level(
    [
      [6.8, -11.4],
      [71.5, -6.4],
      [71.7, -12.7],
      [42, -48.65],
      [7, -19.15],
    ],
    30.69,
    34.71,
    0x8b9696,
    0x727b7e,
  )
  if (near) {
    for (const w of screen) for (let j = 1; j < 8; j++) w.face('flat', 0x667578, 0, 30.71 + j * 0.49, w.len, 0.11, 0.04)
    for (let j = 0; j < 4; j++) {
      const x = 11.5 + j * 3.25
      level(
        [
          [x, -12],
          [x + 2.58, -12],
          [x + 2.58, -16.6],
          [x, -16.6],
        ],
        34.7,
        36.04,
        silver,
        0x8b9192,
      )
    }
  }
  return recordProfile(lot, parts)
}
