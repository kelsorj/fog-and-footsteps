import { type Batch, type Building, Wall } from './geometry'
import { type Part, volume } from './houseDetails'
import type { Access } from './portalSteps'
import levels from './surveyLevels.json'
import { recordProfile } from './surveyLevels'

// Five bands step down toward the ball field in the 2023 USGS returns.
// The narrow high strip behind the last row is separate from its seat.
export function rossiBleachers(b: Batch, lot: Building, near: boolean, access?: Access) {
  if (lot.id !== '0154382' || lot.p !== levels['0154382'].p) return
  const w = new Wall(b, ...lot.p[0], ...lot.p[1])
  const half = w.len / 2
  const foot = lot.base - 0.24
  const parts: Part[] = []
  const solid = (v: number, depth: number, top: number) => {
    parts.push(volume(w, half, v, w.len, depth, foot, top))
    // The general wall collider is hollow. Each tread needs a top face.
    if (access) access.colliders.push(access.walker.box(
      ...w.pt(half, (foot + top) / 2, v), w.len, top - foot, depth, w.yaw,
    ))
  }
  const steel = 0x53615f
  const risers = [0.23, 0.43, 0.64, 0.87, 1.09]
  const run = 0.63
  for (const [i, rise] of risers.entries()) {
    const v = -(i + 0.5) * run
    const top = lot.base + rise
    const deck = top - 0.055
    w.ledge(0xa09e95, half, (deck + foot - 0.042) / 2, w.len, deck - foot - 0.042, run, v)
    w.ledge(0xc8c7bc, half, deck - 0.021, w.len, 0.042, run, v)
    solid(v, run, top)
    for (const side of [-1, 1]) {
      const u = half + side * (half / 2 + 0.27)
      w.ledge(0xcdd0cb, u, top - 0.0275, half - 0.54, 0.055, 0.32, v + 0.15)
      if (near) w.ledge(steel, u, deck - 0.04, half - 0.54, 0.04, 0.024, v + 0.32)
    }
  }
  const back = -3.225
  w.ledge(0x928f84, half, (lot.top + foot - 0.044) / 2, w.len, lot.top - foot - 0.044, 0.15, back)
  w.ledge(steel, half, lot.top - 0.022, w.len, 0.044, 0.16, back)
  solid(back, 0.15, lot.top)
  recordProfile(lot, parts)
  return access ? [] : parts
}
