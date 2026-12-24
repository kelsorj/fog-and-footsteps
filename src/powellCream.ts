// Cream house immediately uphill of the YWCA. The projected street
// photograph included part of the neighboring canopy. The 2023 wall
// returns put the plaster at x = 9.62, behind the fire escape.
import { type Batch, type Building, type Point, Wall } from './geometry'
import { type Part, ivory, panel, point, shell } from './houseDetails'
import { bars, door, escapeFlight, light } from './clayEast'
import { portalSteps } from './portalSteps'
import { recordProfile } from './surveyLevels'
import type { Walker } from './physics'

const cream = 0xead8c1,
  base = 0xd5c1ad,
  taupe = 0x9b826d,
  wood = 0x704538,
  iron = 0x3e3833

// The side windows have a broad central pane and two narrow lights
// below a divided transom. Slim pairs face the fire stair.
function windowGroup(w: Wall, x: number, bottom: number, wide: boolean) {
  const span = wide ? 2.49 : 0.98
  light(w, x, bottom, span, 1.62, 1, ivory, 0)
  const top = bottom + 1.19
  w.ledge(ivory, x, top, span, 0.075, 0.08, 0.081)
  const panes = wide ? 8 : 3
  for (let j = 1; j < panes; j++) {
    const full = wide && (j === 2 || j === 6)
    w.ledge(ivory, x + (j / panes - 0.5) * span, bottom + (full ? 0.81 : 1.4), 0.043, full ? 1.56 : 0.34, 0.064, 0.081)
  }
  w.ledge(taupe, x, bottom - 0.083, span + 0.18, 0.124, 0.24, 0.109)
}

const width = 2.19,
  depth = 3.62
function entrance(w: Wall, physics: Walker, mid: number) {
  const floor = 64.79,
    landing = 1.09
  const l = mid - width / 2,
    r = mid + width / 2
  const back = panel(w, l, r, -depth)
  const run = depth - landing
  // The street slopes along the opening. Start the treads at the low
  // jamb, then use one continuous ramp up to the separate top landing.
  back.ledge(wood, width / 2, floor - 0.21, width, 0.42, landing, landing / 2)
  physics.box(...back.pt(width / 2, floor - 0.21, landing / 2), width, 0.42, landing, w.yaw)
  portalSteps(panel(w, l, r, -run), floor, run, true, { walker: physics, colliders: [] }, [0.08, width - 0.08], wood)
  back.ledge(base, width / 2, 67.36, width, 0.1, depth, depth / 2)
  back.face('flat', iron, 0, floor, width, 2.52, 0.025)
  door(back, width / 2, floor, 1.16, wood, taupe)
  for (const x of [0.25, width - 0.25]) light(back, x, floor + 0.69, 0.35, 1.44, 1, taupe, 0.67)
  for (const s of [-1, 1]) {
    const x = mid + (s * width) / 2
    // Two shallow slopes meet at the peak over the entry.
    w.b.triangle('flat', wood, w.pt(x, 67.02, 0.05), w.pt(mid, 67.32, 0.05), w.pt(x, 67.32, 0.05))
    w.ledge(wood, x + s * 0.07, 65.06, 0.16, 4.01, 0.16, 0.067)
    w.ledge(ivory, x + s * 0.176, 65.13, 0.061, 4.28, 0.18, 0.092)
    for (const [d, c, thick] of [
      [0, wood, 0.18],
      [0.14, ivory, 0.08],
    ]) {
      w.b.rod(c, w.pt(mid, 67.33 + d, 0.089), w.pt(x + s * 0.19, 67.015 + d, 0.089), thick, 'matte', 'box')
    }
    const lamp = x + s * 0.42
    w.ledge(iron, lamp, 66.68, 0.105, 0.58, 0.29, 0.145)
    w.ledge(0xead1a3, lamp, 66.69, 0.141, 0.34, 0.124, 0.298)
    for (const y of [66.48, 66.9]) w.ledge(iron, lamp, y, 0.234, 0.087, 0.225, 0.299)
  }
}

export function powellCream(b: Batch, physics: Walker, lot: Building): boolean {
  if (lot.id !== '0019204') return false
  const p = lot.p
  if (p.length !== 4 || p[0][0] !== 25.71 || p[2][0] !== 8.76 || p[3][1] !== -141.68) return false
  const ring: Point[] = [[9.62, p[2][1]], [9.62, p[3][1]], p[0], p[1]]
  const w = new Wall(b, ...ring[0], ...ring[1])
  const mid = 11.33,
    l = mid - width / 2,
    r = mid + width / 2
  const parts: Part[] = []
  shell(
    b,
    parts,
    [ring[0], point(w, l, 0), point(w, l, -depth), point(w, r, -depth), point(w, r, 0), ...ring.slice(1)],
    57.53,
    67.31,
    base,
  )
  shell(b, parts, ring, 67.31, 67.91, base)
  shell(b, parts, ring, 67.91, 77.55, cream)
  shell(
    b,
    parts,
    [
      [8.91, -154.98],
      [8.91, -141.68],
      [10.65, -141.68],
      [10.65, -154.98],
    ],
    77.55,
    77.78,
    ivory,
  )
  shell(
    b,
    parts,
    [
      [16.38, -143.59],
      [16.38, -141.94],
      [19.94, -141.94],
      [19.94, -143.59],
    ],
    77.55,
    79.87,
    base,
  )
  shell(
    b,
    parts,
    [
      [17.26, -143.15],
      [17.26, -142.07],
      [18.95, -142.07],
      [18.95, -143.15],
    ],
    79.87,
    80.54,
    taupe,
  )
  w.ledge(cream, w.len / 2, 77.48, w.len, 0.15, 0.78, 0.34)
  w.ledge(taupe, w.len / 2, 67.83, w.len, 0.17, 0.284, 0.102)
  w.ledge(ivory, w.len / 2, 67.98, w.len, 0.074, 0.326, 0.128)
  for (let y = 64.85; y < 67.63; y += 0.435) {
    w.face('flat', taupe, 0, y, y < 67.31 ? l : w.len, 0.023, 0.018)
    if (y < 67.31) w.face('flat', taupe, r, y, w.len - r, 0.023, 0.018)
  }
  w.ledge(base, l / 2, 64.82, l, 0.16, 0.2, 0.074)
  w.face('flat', taupe, 0.59, 61.99, 0.93, 2.43, 0.03)
  w.face('flat', 0xbfa78d, 0.65, 62.04, 0.81, 2.31, 0.054)
  w.ledge(iron, 1.31, 63.21, 0.063, 0.12, 0.065, 0.098)
  for (const x of [3.14, 5.78]) {
    light(w, x, 63.33, 1.06, 0.96, 1, taupe, 0)
    bars(w, x, 63.33, 1.06, 0.96, taupe)
  }
  w.face('flat', iron, 8.97, 64.83, 0.77, 0.32, 0.038)
  for (let i = 0; i < 4; i++) {
    const y = 65.53 + i * 3.01
    windowGroup(w, 2.25, y, true)
    for (const x of [5.67, 7.64]) windowGroup(w, x, y, false)
    if (i > 0) windowGroup(w, 11.08, y, true)
  }
  for (const [i, y] of [67.98, 70.99, 73.96].entries()) escapeFlight(w, 6.74, 3.19, y, i === 2 ? 0 : 3.0, 1, 0x9d9486)
  entrance(w, physics, mid)
  for (const { p, base, top } of parts) physics.wall(p, base, top)
  recordProfile(lot, parts)
  return true
}
