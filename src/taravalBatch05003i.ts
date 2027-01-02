import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const creamRightGable = '0152822'
const sageSteppedGable = '0152849'

const lots = new Map<string, LotMeta>([
  [creamRightGable, { anchor: -9317.26, count: 4, base: 8.38, top: 14.11 }],
  [sageSteppedGable, { anchor: -9304.29, count: 4, base: 8.39, top: 14.07 }],
])

export const taravalBatch05003iSite = (id: string) => lots.has(id)

function buildCreamRightGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing front: p[0]->p[1] (len 7.70). Facing east (+x), north p[0] is left, south p[1] is right.
  const wall = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const cream = 0xe8e0bd
  const darkCream = 0xb8af8a
  const roof = 0x4b3828
  const trim = 0xf2f0e8

  shell(b, parts, p, lo, eave, cream, darkCream)
  const L = wall.len
  const lu = L * 0.27
  const ru = L * 0.73

  // Left brown hipped roof cap
  const lp = panel(wall, 0, L * 0.48, 0.025)
  b.quad('flat', roof, lp.pt(-0.04, eave - 0.02, 0.08), lp.pt(lp.len + 0.04, eave - 0.02, 0.08), lp.pt(lp.len * 0.82, eave + 0.96, 0.08), lp.pt(lp.len * 0.18, eave + 0.96, 0.08))

  // Right projecting cream clipped-gable bay
  wall.face('flat', cream, L * 0.46, floor + 2.46, L * 0.54, eave - (floor + 2.46), 0.1)
  const gp = panel(wall, L * 0.46, L, 0.025)
  const gl = gp.len
  b.quad('flat', cream, gp.pt(0, eave - 0.02, 0.1), gp.pt(gl, eave - 0.02, 0.1), gp.pt(gl * 0.78, eave + 0.94, 0.1), gp.pt(gl * 0.22, eave + 0.94, 0.1))
  b.quad('flat', cream, gp.pt(gl * 0.22, eave + 0.94, 0.1), gp.pt(gl * 0.78, eave + 0.94, 0.1), gp.pt(gl * 0.5, eave + 1.32, 0.1), gp.pt(gl * 0.5, eave + 1.32, 0.1))

  if (!near) return

  // Small dark vent near gable peak
  wall.face('flat', 0x625a4c, ru - 0.14, eave + 0.56, 0.28, 0.28, 0.115)

  // Left upper 2-pane window + right upper wide 3-pane window
  windowPane(wall, lu, floor + 2.94, 1.66, 1.48, 2, 0.045, trim)
  windowPane(wall, ru, floor + 2.86, 2.28, 1.66, 3, 0.13, trim)

  // Lower left white sectional garage door with glass strip
  wall.face('flat', darkCream, lu - 1.12, floor - 0.02, 2.24, 2.08, 0.02)
  wall.face('flat', trim, lu - 1.02, floor, 2.04, 1.98, 0.034)
  wall.face('flat', 0x2e2a24, lu - 0.92, floor + 1.42, 1.84, 0.24, 0.046)

  // Lower right dark recessed arched entry
  wall.face('flat', darkCream, ru - 0.78, floor, 1.56, 2.18, 0.025)
  wall.face('flat', 0x1e1b18, ru - 0.66, floor, 1.32, 2.08, 0.038)
}

function buildSageSteppedGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing front: p[2]->p[3] (len 7.63). Facing east (+x), north p[2] is left, south p[3] is right.
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const sage = 0xb0b8a8
  const darkSage = 0x7e8777
  const roof = 0x2c2e2e
  const trim = 0xe8eae4

  shell(b, parts, p, lo, eave, sage, darkSage)
  const L = wall.len
  const lu = L * 0.27
  const ru = L * 0.73

  // Left projecting sage stepped-gable bay
  wall.face('flat', sage, 0.02, floor + 2.46, L * 0.52, eave - (floor + 2.46), 0.1)
  const gp = panel(wall, 0.02, L * 0.52, 0.025)
  const gl = gp.len
  b.quad('flat', sage, gp.pt(0, eave - 0.02, 0.1), gp.pt(gl, eave - 0.02, 0.1), gp.pt(gl * 0.7, eave + 0.96, 0.1), gp.pt(gl * 0.3, eave + 0.96, 0.1))
  b.quad('flat', sage, gp.pt(gl * 0.3, eave + 0.96, 0.1), gp.pt(gl * 0.7, eave + 0.96, 0.1), gp.pt(gl * 0.65, eave + 1.38, 0.1), gp.pt(gl * 0.35, eave + 1.38, 0.1))
  wall.ledge(darkSage, lu, eave + 1.38, gl * 0.34, 0.1, 0.14, 0.115)

  // Right dark charcoal hipped roof cap
  const rp = panel(wall, L * 0.5, L, 0.025)
  b.quad('flat', roof, rp.pt(-0.04, eave - 0.02, 0.08), rp.pt(rp.len + 0.04, eave - 0.02, 0.08), rp.pt(rp.len * 0.82, eave + 0.94, 0.08), rp.pt(rp.len * 0.18, eave + 0.94, 0.08))

  if (!near) return

  // Small rectangular brown louvered attic vent
  wall.face('flat', 0x5c4f3e, lu - 0.18, eave + 0.56, 0.36, 0.44, 0.115)

  // Left upper wide 3-pane window + right upper 2-pane window
  windowPane(wall, lu, floor + 2.86, 2.28, 1.66, 3, 0.13, trim)
  windowPane(wall, ru, floor + 2.94, 1.66, 1.48, 2, 0.045, trim)

  // Lower left arched dark barred entry alcove
  wall.face('flat', darkSage, lu - 0.78, floor, 1.56, 2.18, 0.025)
  wall.face('flat', 0x2a2c2b, lu - 0.66, floor, 1.32, 2.08, 0.038)

  // Lower right cream flat garage door
  wall.face('flat', darkSage, ru - 1.12, floor - 0.02, 2.24, 2.08, 0.02)
  wall.face('flat', 0xd8dad2, ru - 1.02, floor, 2.04, 1.98, 0.034)
}

export function taravalBatch05003i(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === creamRightGable) buildCreamRightGable(b, lot, parts, near)
  else if (lot.id === sageSteppedGable) buildSageSteppedGable(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
