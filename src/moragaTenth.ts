import { Wall, type Batch, type Building } from './geometry'
import { arch, bay, garage, point, railing, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

const plaster = 0xeddcc7,
  cream = 0xf5e8d2,
  cap = 0xc0a589
const band = 142.54,
  terrace = 149.6
export const tenthGarage = 3.25

// The source outline wraps the chamfer above the sidewalk. Preserve the
// two light wells on the party side and the smaller rooftop rooms.
export function moragaTenth(b: Batch, lot: Building, near: boolean) {
  const { p } = lot
  const parts: Part[] = []
  const bottom = Math.min(...p.map((v) => b.at(...v))) - 0.8
  shell(b, parts, p, bottom, terrace, plaster, 0xb4a493)
  const wall = (i: number) => new Wall(b, ...p[i], ...p[(i + 1) % p.length])
  const front = wall(14)
  const at = (u: number, depth: number) => point(front, u, -depth)
  shell(
    b,
    parts,
    [at(0.48, 2.07), at(6.87, 2.07), at(6.87, 8.42), at(0.48, 8.42)],
    terrace,
    152.2,
    plaster,
    cap,
  )
  shell(
    b,
    parts,
    [at(0.48, 8.42), at(6.87, 8.42), at(6.87, 16.51), at(0.48, 16.51)],
    terrace,
    151.76,
    plaster,
    cap,
  )
  const levels = [band + 0.7, band + 3.89]
  for (const i of [14, 0, 1, 2, 3, 4]) {
    const w = wall(i),
      n = w.len
    w.face(
      'brick',
      0xf2fbff,
      0,
      bottom,
      n,
      band - bottom,
      0.009,
      [0, 0, n / 1.31, (band - bottom) / 1.31],
      0.97,
    )
    w.ledge(cap, n / 2, band, n, 0.12, 0.19, 0.06)
    w.ledge(cream, n / 2, terrace - 0.16, n, 0.18, 0.26, 0.08)
    if (near) for (let x = 0.18; x < n; x += 0.33) w.ledge(cap, x, terrace - 0.35, 0.15, 0.23, 0.2, 0.055)
  }

  garage(front, tenthGarage, b.at(...at(tenthGarage, 0)), 2.88, cream, false)
  const [, center] = bay(
    front,
    [
      [0.36, 0],
      [0.36, 0.32],
      [5.41, 0.32],
      [5.41, 0],
    ],
    band,
    terrace - 0.38,
    plaster,
    parts,
  )
  for (const y of levels) {
    windowPane(center, 2.52, y, 3.19, 1.98, 4, 0, cream)
    for (const u of [0.5, 4.54]) windowPane(center, u, y, 0.56, 1.98, 1, 0, cream)
    for (const i of [0, 1, 2]) {
      const w = wall(i)
      windowPane(w, w.len / 2, y, w.len - 0.15, 1.96, i === 1 ? 3 : 1, 0, cream)
    }
  }
  for (const i of [1, 2]) {
    const w = wall(i)
    windowPane(w, w.len / 2, 140.05, 0.71, 1.55, 1, 0, cream)
    if (near)
      for (const x of [-0.2, 0, 0.2]) w.ledge(0x4c4240, w.len / 2 + x, 140.83, 0.024, 1.52, 0.05, 0.094)
  }
  if (near) {
    railing(center, 2.52, levels[1] - 0.17, 2.49, 0.28)
    for (let u = 0.69; u < 5.41; u += 0.55) front.ledge(cap, u, band - 0.11, 0.19, 0.25, 0.43, 0.18)
  }
  const side = wall(3)
  const entrance = 9.38
  const floor = b.at(...point(side, entrance, 0))
  arch(side, entrance, floor - 0.22, 1.2, 2.28, 0.52, 0.04, cream, 0x403730)
  side.ledge(0x303437, entrance, floor + 0.98, 1.96, 2.18, 0.09, 0.1)
  for (const y of levels) {
    for (const u of [1.39, 5.85, 13.17, 16.75])
      windowPane(side, u, y, u === 5.85 ? 0.8 : 1.97, 1.97, 2, 0, cream)
    arch(side, entrance, y - 0.2, 1.4, 1.85, 0.57, 0.04, cream, 0x48413e)
    if (near) railing(side, entrance, y - 0.21, 2.76, 0.16)
  }
  side.ledge(plaster, 3.82, 146.79, 1.0, 8.66, 0.59, 0.26)
  side.ledge(cap, 3.82, 151.1, 1.14, 0.2, 0.74, 0.27)
  for (const x of [3.56, 4.08]) side.ledge(0xb47f63, x, 151.51, 0.24, 0.69, 0.23, 0.31)
  if (near)
    for (const y of levels) for (const u of [2.32, 5.28, 8.24]) windowPane(wall(4), u, y, 2.04, 1.84, 2)
  return recordProfile(lot, parts)
}
