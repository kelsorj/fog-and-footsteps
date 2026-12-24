// Southeast corner of Clay and Powell. The aerial outline follows the
// projecting cornice over the sidewalk. The 2023 laser wall returns and
// pavement below it place the two shop walls at x = 9.55 and z = -196.40.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { type Part, ivory, panel, point, shell } from './houseDetails'
import { bars, escapeFlight, light } from './clayEast'
import { sign } from './surveyDetails'
import { recordProfile } from './surveyLevels'

const cream = 0xdbc69f,
  pale = 0xebdbbd,
  sandstone = 0xb08f73,
  bronze = 0x796049,
  brick = 0x805849,
  iron = 0x383236

// Distances run uphill from the corner. The three storefronts have
// splayed reveals. The grille at the fourth entrance is set a little back.
const openings = [
  { center: 3.26, width: 1.66, depth: 0.97, inset: 0.21 },
  { center: 8.62, width: 1.53, depth: 1.08, inset: 0.17 },
  { center: 14.13, width: 1.56, depth: 1.31, inset: 0.19 },
  { center: 17.46, width: 1.74, depth: 0.61, inset: 0 },
]

export function powellCorner(
  b: Batch,
  lot: Building,
  near: boolean,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  if (lot.id !== '0009216') return
  const { p } = lot
  if (
    p.length !== 5 ||
    p[0][0] !== 28.61 ||
    p[1][0] !== 8.77 ||
    p[1][1] !== -198 ||
    p[2][1] !== -177.26 ||
    p[3][0] !== 27.81 ||
    p[4][1] !== -180.15
  )
    return

  const corner: Point = [9.55, -196.4]
  const ring: Point[] = [[p[0][0], corner[1]], corner, [corner[0], p[2][1]], p[3], p[4]]
  const powell = new Wall(b, ...corner, ...ring[2])
  const clay = new Wall(b, ...ring[0], ...corner)
  const parts: Part[] = []
  const ground = ring.slice(0, 2)
  for (const { center, width, depth, inset } of openings) {
    const l = center - width / 2,
      r = center + width / 2
    ground.push(
      point(powell, l, 0),
      point(powell, l + inset, -depth),
      point(powell, r - inset, -depth),
      point(powell, r, 0),
    )
  }
  ground.push(...ring.slice(2))
  shell(b, parts, ground, 52.8, 63.43, sandstone)
  shell(b, parts, ring, 63.43, 70.11, cream)
  // Keep the high L-shaped parapet out of the ground collision ring.
  const parapet: Point[] = [
    [28.61, -197.61],
    [8.4, -197.61],
    [8.4, -177.26],
    [10.01, -177.26],
    [10.01, -196.06],
    [28.61, -196.06],
  ]
  shell(b, parts, parapet, 70.94, 71.31, pale, cream)
  const inner: Point[] = [ring[0], corner, ring[2], ...parapet.slice(3)]
  shell(b, parts, inner, 70.11, 70.94, cream)
  // Close the underside above the walk, including the corner beyond
  // the two walls. The step down to the main roof is on the inside.
  for (const [wall, start, end, out] of [
    [powell, 0, powell.len, 1.15],
    [clay, 0, clay.len + 1.15, 1.21],
  ] as const) {
    b.quad(
      'flat',
      cream,
      wall.pt(start, 70.94),
      wall.pt(end, 70.94),
      wall.pt(end, 70.94, out),
      wall.pt(start, 70.94, out),
    )
    wall.ledge(cream, wall.len / 2, 63.41, wall.len + 0.35, 0.34, 0.45, 0.18)
    wall.ledge(pale, wall.len / 2, 63.62, wall.len + 0.51, 0.11, 0.52, 0.22)
  }
  if (near) {
    upper(powell)
    upper(clay)
    shops(powell, owned)
    // The salon turns the corner. Most of the remaining Clay wall below
    // the second fire escape is blank as the sidewalk drops to the east.
    display(clay, clay.len - 4.32, clay.len - 0.63, 58.08, 61.51)
    clay.ledge(0x725847, clay.len - 1.88, 61.89, 5.12, 0.77, 0.82, 0.4)
    light(clay, 7.78, 58.33, 0.64, 1.24, 1, bronze)
    bars(clay, 7.78, 58.33, 0.64, 1.24, bronze)
    escapeFlight(clay, 9.71, 7.14, 60.24, 3.18, 1, bronze)
  }
  return recordProfile(lot, parts)
}

function upper(w: Wall) {
  // Four paired sash stacks stand between five recessed brick panels.
  const pitch = (w.len - 2.61) / 4
  for (let i = 0; i < 5; i++) {
    const mid = 1.305 + i * pitch
    w.face('flat', brick, mid - 0.88, 63.98, 1.76, 5.55, 0.02)
    for (let j = 1; j < 45; j++) w.face('flat', 0xa87c60, mid - 0.88, 63.98 + j * 0.123, 1.76, 0.012, 0.034)
    for (const s of [-1, 1]) w.ledge(pale, mid + s * 0.94, 66.75, 0.11, 5.86, 0.12, 0.047)
    w.face('flat', brick, mid - 0.84, 70.01, 1.68, 0.32, 0.028)
    if (i === 4) continue
    const x = mid + pitch / 2
    for (const y of [63.82, 67.07]) light(w, x, y, 1.51, 1.96, 1, pale, 0.67)
    // Shallow peaked heads and molded panels between the two window rows.
    for (const s of [-1, 1]) {
      w.b.rod(pale, w.pt(x, 69.22, 0.1), w.pt(x + s * 0.8, 69.04, 0.1), 0.11)
      w.ledge(sandstone, x + s * 0.52, 66.41, 0.23, 0.61, 0.09, 0.056)
    }
    w.ledge(pale, x, 66.4, 0.66, 0.81, 0.15, 0.054)
    w.ledge(cream, x, 66.4, 0.49, 0.6, 0.13, 0.11)
  }
  for (const y of [63.81, 69.77, 70.52]) w.ledge(pale, w.len / 2, y, w.len, 0.11, 0.23, 0.091)
  for (let i = 0; i < 23; i++) w.ledge(cream, ((i + 0.5) * w.len) / 23, 70.78, 0.21, 0.41, 0.99, 0.48)
  const mid = w.len / 2
  escapeFlight(w, mid, 7.04, 63.49, 3.23, -1, bronze)
  escapeFlight(w, mid, 7.04, 66.72, 0, 1, bronze)
  for (const x of [mid - 3.23, mid - 0.93, mid + 0.93, mid + 3.23])
    w.b.rod(bronze, w.pt(x, 62.8, 0.06), w.pt(x, 63.48, 1.02), 0.059)
}

function display(w: Wall, l: number, r: number, y: number, top: number) {
  w.face('flat', ivory, l, y - 0.63, r - l, 1.24, 0.022)
  light(w, (l + r) / 2, y + 0.58, r - l, top - y - 0.58, 1, iron, 0)
}

function shops(w: Wall, owned: MeshLambertMaterial[]) {
  const windows = [
    [0.58, 5.89],
    [6.14, 11.14],
    [12.08, 15.83],
  ]
  for (const [i, { center, width, depth, inset }] of openings.entries()) {
    const l = center - width / 2,
      r = center + width / 2
    const back = panel(w, l + inset, r - inset, -depth)
    const y = w.b.at(...point(w, center, 0)) + 0.06
    const top = i === 0 ? 61.52 : 62.41
    w.ledge(sandstone, center, 63.45, width, 0.09, depth, -depth / 2)
    if (i === 3) {
      back.face('flat', iron, 0, y - 0.3, width, 2.66, 0.036)
      bars(back, width / 2, y - 0.09, width, 2.33, 0x807974)
      for (const s of [-1, 1]) w.ledge(cream, center + s * 0.94, 61.3, 0.13, 2.77, 0.16, 0.061)
      w.ledge(cream, center, 62.68, 2.11, 0.17, 0.26, 0.109)
      w.ledge(brick, center, 62.74, 0.26, 0.4, 0.22, 0.14)
      continue
    }
    const [a, b] = windows[i]
    display(w, a, l, y, top)
    display(w, r, b, y, top)
    const trim = i === 2 ? 0x658397 : iron
    for (const [p, q] of [
      [point(w, l, 0), point(w, l + inset, -depth)],
      [point(w, r - inset, -depth), point(w, r, 0)],
    ]) {
      const side = new Wall(w.b, ...p, ...q)
      display(side, 0, side.len, y, top)
    }
    back.face('flat', trim, 0, y - 0.42, back.len, top - y + 0.43, 0.037)
    light(panel(back, 0, back.len, 0.04), back.len / 2, y + 0.24, back.len - 0.19, 1.96, 1, trim, 0)
    if (top - y > 2.52) light(back, back.len / 2, y + 2.34, back.len - 0.1, top - y - 2.34, 1, trim, 0)
    back.ledge(pale, back.len - 0.14, y + 1, 0.047, 0.34, 0.072, 0.17)
    w.ledge(cream, (a + b) / 2, 62.58, b - a + 0.21, 0.17, 0.29, 0.12)
  }
  w.ledge(0x725847, 2.56, 61.89, 6.5, 0.77, 0.82, 0.4)
  // The lettering canvas has wide transparent margins around short names.
  sign(w, owned, 'Hair Studio', '#ecdbc5', 2.75, 61.63, 5.61, 0.48, 0.824)
  w.face('flat', 0xcc8da0, 9.49, 60.72, 1.56, 1.55, 0.083)
  w.face('flat', 0xa9cfcc, 9.49, 60.72, 0.14, 1.55, 0.089)
  sign(w, owned, 'Salon', '#633648', 10.34, 61.34, 4.11, 0.43, 0.103)
  for (const x of [1.39, 3.79, 6.17, 8.59, 10.99]) w.ledge(brick, x, 62.94, 0.33, 0.48, 0.16, 0.11)
}
