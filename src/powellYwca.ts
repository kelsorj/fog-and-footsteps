// YWCA on Powell. The aerial footprint includes a roof projection and
// tree cover at the center. The masonry face follows the laser returns
// at x = 9.68 to 9.80, leaving the narrow pavement open at street level.
import { type Batch, type Building, type Point, Wall } from './geometry'
import { type Part, arch, panel, point, ridge, shell } from './houseDetails'
import { door, escapeFlight, light } from './clayEast'
import { recordProfile } from './surveyLevels'
import type { Walker } from './physics'

const brick = 0x934f40,
  stone = 0x948575,
  band = 0xa99a8a,
  iron = 0x393736
const tile = 0x575649

// Raised metal letters on the long stone lintel. Draw the four outlines
// in the existing geometry batch without adding a district sign texture.
function letters(w: Wall) {
  const strokes: Point[][] = [
    [
      [0, 1],
      [0.5, 0.5],
      [1, 1],
    ],
    [
      [0.5, 0.5],
      [0.5, 0],
    ],
    [
      [2, 1],
      [2.2, 0],
      [2.5, 0.57],
      [2.8, 0],
      [3, 1],
    ],
    [
      [5, 0.88],
      [4.8, 1],
      [4.25, 1],
      [4, 0.78],
      [4, 0.22],
      [4.25, 0],
      [4.8, 0],
      [5, 0.12],
    ],
    [
      [6, 0],
      [6.5, 1],
      [7, 0],
    ],
    [
      [6.18, 0.36],
      [6.82, 0.36],
    ],
  ]
  const at = ([x, y]: Point) => w.pt(10.73 + (x - 3.5) * 0.48, 67.95 + y * 0.53, 0.374)
  for (const line of strokes)
    for (let j = 1; j < line.length; j++) w.b.rod(0xf4ead6, at(line[j - 1]), at(line[j]), 0.089, 'matte', 'box')
}

function cut(w: Wall, x: number, width: number, depth: number): Point[] {
  const l = x - width / 2,
    r = x + width / 2
  return [point(w, l, 0), point(w, l, -depth), point(w, r, -depth), point(w, r, 0)]
}

function powell(w: Wall) {
  for (let i = 0; i < 11; i++) {
    const y = 63.11 + i * 0.435
    const l = y < 65 ? 2.21 : 0,
      r = y < 65 ? 18.68 : w.len
    w.face('flat', 0x74665a, l, y, r - l, 0.026, 0.016)
  }
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 10; j++)
      w.face('flat', 0x74665a, 2.38 + i * 3.49 + (j % 2) * 1.31, 63.1 + j * 0.435, 0.026, 0.435, 0.018)
  for (const x of [1.65, 4.15, 7.78, 10.45, 13.12, 16.82]) {
    arch(w, x, 63.54, 0.86, 2.13, 0.86, 0.058, iron, 0x42464a)
    light(panel(w, x - 0.85, x + 0.85, 0.062), 0.85, 63.55, 1.7, 2.11, 4, iron, 0.52)
    for (const s of [-1, 1]) w.b.rod(iron, w.pt(x + s * 0.72, 65.68, 0.142), w.pt(x - s * 0.45, 66.34, 0.142), 0.055)
    w.ledge(stone, x, 63.43, 2.02, 0.16, 0.38, 0.16)
  }
  for (const x of [7.78, 10.45, 13.12, 16.82])
    for (let i = -2; i <= 2; i++)
      for (let j = 0; j < 3; j++) w.face('flat', iron, x + i * 0.31 - 0.098, 61.95 + j * 0.26, 0.19, 0.17, 0.041)
  const low = panel(w, 1.03, 2.21, -0.69)
  door(low, 0.59, 60.47, 0.99, iron, stone)
  w.face('flat', 0x385255, 3.21, 61.19, 1.77, 1.45, 0.052)
  w.ledge(band, 10.45, 63.22, 16.46, 0.19, 0.29, 0.13)
  w.ledge(stone, w.len / 2, 68.17, w.len, 0.97, 0.37, 0.15)
  for (const y of [67.62, 68.72]) w.ledge(band, w.len / 2, y, w.len, 0.17, 0.52, 0.22)
  letters(w)
  for (const x of [5.94, 14.91])
    for (let i = 0; i < 32; i++) w.ledge(i % 2 ? stone : band, x, 69.03 + i * 0.53, 1.03, 0.482, 0.19, 0.085)
  for (const x of [1.65, 4.15, 7.78, 10.45, 13.12, 16.82, 19.64])
    for (let i = 0; i < 6; i++) light(w, x, 69.11 + 2.91 * i, 1.18, 1.74, 2, iron, 0.66)
  const x = 19.77,
    back = panel(w, x - 1.09, x + 1.09, -1.68)
  for (const u of [0.58, 1.6]) door(back, u, 62.32, 0.97, iron, stone)
  // Rounded canopy above the upper doorway.
  const p = (i: number, d: number) =>
    w.pt(x - 1.28 * Math.cos((i * Math.PI) / 16), 65.02 + 1.64 * Math.sin((i * Math.PI) / 16), d)
  for (let i = 0; i < 16; i++) {
    w.b.quad('flat', 0xbe9884, p(i, 0), p(i + 1, 0), p(i + 1, 1.48), p(i, 1.48))
    w.b.triangle('flat', 0xc4a38e, w.pt(x, 65.02, 1.48), p(i + 1, 1.48), p(i, 1.48))
  }
  w.ledge(0x966e60, x, 64.95, 2.57, 0.17, 1.52, 0.74)
}

function clay(w: Wall) {
  const center = w.len - 2.59
  for (let i = 0; i < 65; i++) {
    const y = 54 + i * 0.14
    w.face('flat', 0xb17861, 0, y, y < 58.37 ? center - 1.08 : w.len, 0.013, 0.014)
    if (y < 58.37) w.face('flat', 0xb17861, center + 1.08, y, w.len - center - 1.08, 0.013, 0.014)
  }
  const back = panel(w, center - 1.08, center + 1.08, -1.53)
  for (const u of [0.56, 1.6]) door(back, u, 55.48, 0.99, 0x413735, iron)
  arch(w, center, 58.37, 1.09, 0.17, 1.05, 0.051, 0x65362c, 0x464445)
  w.face('flat', iron, center - 3.77, 56.55, 1.97, 1.03, 0.051)
  for (let i = 0; i < 6; i++) w.face('flat', 0xc59e65, center - 3.55 + i * 0.26, 57, 0.15, 0.23, 0.079)
  w.face('flat', 0xc79849, center + 1.38, 57.59, 1.32, 0.71, 0.053)
  for (const x of [1.69, 4.32, 7.58, 10.38])
    for (let i = 0; i < 8; i++) light(w, x, 59.95 + i * 2.86, 1.17, 1.65, 2, iron, 0.63)
  for (let j = 0; j < 7; j++) escapeFlight(w, 9.01, 4.51, 59.72 + j * 2.86, j === 6 ? 0 : 2.86, j % 2 ? 1 : -1, iron)
}

export function powellYwca(b: Batch, physics: Walker, lot: Building): boolean {
  const p = lot.p
  if (lot.id !== '0002997' || p.length !== 27 || p[0][0] !== 40.32 || p[12][0] !== 8.53) return false
  const parts: Part[] = []
  const west: Point[] = [p[9], [9.74, -176.42], [9.74, -154.99], p[16], p[17], p[8]]
  const w = new Wall(b, ...west[1], ...west[2])
  shell(
    b,
    parts,
    [west[0], west[1], ...cut(w, 1.62, 1.18, 0.69), ...cut(w, 19.77, 2.18, 1.68), ...west.slice(2)],
    54,
    65,
    stone,
  )
  shell(b, parts, west, 65, 68.67, stone)
  shell(b, parts, west, 68.67, 86.78, brick)
  const common: Point = [40.47, -170.6]
  const north: Point[] = [[40.32, -196.47], [28.61, -196.47], ...p.slice(2, 8), common]
  const c = new Wall(b, ...north[0], ...north[1])
  shell(b, parts, [north[0], ...cut(c, c.len - 2.59, 2.16, 1.53), ...north.slice(1)], 50, 58.37, brick)
  shell(b, parts, north, 58.37, 83.2, brick)
  // Lower rear roof, higher connector and the stepped roof house.
  shell(b, parts, [p[7], p[8], ...p.slice(17), common], 50, 84.19, brick)
  const block = (l: number, r: number, n: number, s: number, base: number, top: number, color: number) => {
    shell(
      b,
      parts,
      [
        [l, n],
        [l, s],
        [r, s],
        [r, n],
      ],
      base,
      top,
      color,
    )
  }
  block(21.28, 29.79, -170.56, -159.07, 84.19, 87.06, brick)
  block(22.5, 29.19, -165.15, -158.21, 87.06, 90.26, stone)
  block(21.32, 23.37, -162.32, -159.08, 87.06, 92.61, brick)
  for (const [wall, depth, lo, hi] of [
    [new Wall(b, ...west[0], ...west[1]), 21.4, 86.78, 88.72],
    [c, 25.87, 83.2, 86.02],
  ] as const) {
    ridge(wall, 0, wall.len, lo, hi, depth, tile, brick, false)
    const x = wall.len / 2
    parts.push({
      p: [
        point(wall, x - 0.41, 0),
        point(wall, x + 0.41, 0),
        point(wall, x + 0.41, -depth),
        point(wall, x - 0.41, -depth),
      ],
      base: lo,
      top: hi,
    })
  }
  // Windows above the lower roofs on the flanks of the two wings.
  for (const wall of [new Wall(b, ...west[0], ...west[1]), new Wall(b, ...west[2], ...west[3])])
    for (const x of [1.78, 4.38, 7.12, 9.72])
      for (let i = 0; i < 5; i++) light(wall, x, 72.02 + i * 2.91, 1.14, 1.74, 2, iron, 0.66)
  const side = new Wall(b, ...north.at(-1)!, ...north[0])
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 7; i++) light(side, 1.94 + 3.14 * j, 62.81 + i * 2.86, 1.08, 1.68, 2, iron)
  for (const [wall, x, width, depth, top] of [
    [w, 19.77, 2.18, 1.68, 65],
    [w, 1.62, 1.18, 0.69, 65],
    [c, c.len - 2.59, 2.16, 1.53, 58.37],
  ] as const)
    wall.ledge(stone, x, top + 0.035, width, 0.07, depth, -depth / 2)
  powell(w)
  clay(c)
  for (const part of parts) physics.wall(part.p, part.base, part.top)
  recordProfile(lot, parts)
  return true
}
