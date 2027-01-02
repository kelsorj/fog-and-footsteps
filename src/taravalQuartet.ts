import { type Batch, type Building, Wall } from './geometry'
import { arch, panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type QuartetLot = {
  anchor: number
  count: number
  base: number
  top: number
}

const sageGreen = '0152823'
const navyGable = '0111560'
const peachMission = '0152933'
const yellowSiding = '0153814'

const lots = new Map<string, QuartetLot>([
  [sageGreen, { anchor: -9187.08, count: 4, base: 12, top: 17.65 }],
  [navyGable, { anchor: -9187.9, count: 6, base: 11.81, top: 17.56 }],
  [peachMission, { anchor: -9189.47, count: 4, base: 11.72, top: 17.43 }],
  [yellowSiding, { anchor: -9191.23, count: 4, base: 11.59, top: 17.36 }],
])

export const taravalQuartetSite = (id: string) => lots.has(id)

function paneledGarage(
  w: Wall,
  u: number,
  floor: number,
  width: number,
  height: number,
  color = 0xdce0e4,
  frame = 0x52585e,
  glassRow = -1,
  inset = 0xc2c8ce,
) {
  const l = u - width / 2
  w.face('flat', frame, l - 0.06, floor - 0.04, width + 0.12, height + 0.08, 0.024)
  w.face('flat', color, l, floor, width, height, 0.04)
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const paneColor = row === glassRow ? 0x3b4852 : inset
      w.face(
        'flat',
        paneColor,
        l + (col * width) / 4 + 0.06,
        floor + row * (height / 4) + 0.06,
        width / 4 - 0.12,
        height / 4 - 0.12,
        0.052,
      )
    }
  }
}

function buildSageGreen(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0x7d9e89
  const trim = 0xe6eaec

  shell(b, parts, p, lo, eave, paint, 0x627c6c)

  // Flat left half; right half rises into a shallow gable parapet with small corner piers
  const split = wall.len * 0.44
  const rMid = (split + wall.len) / 2
  const gp = panel(wall, split, wall.len, 0.025)
  const gl = gp.len
  const shoulder = eave + 0.24
  const peak = eave + 0.62
  b.quad('flat', paint, gp.pt(0, eave, 0), gp.pt(gl, eave, 0), gp.pt(gl, shoulder, 0), gp.pt(0, shoulder, 0))
  b.quad('flat', paint, gp.pt(0, shoulder, 0), gp.pt(gl, shoulder, 0), gp.pt(gl / 2, peak, 0), gp.pt(gl / 2, peak, 0))
  // Small stepped corner piers flanking the right bay
  gp.ledge(0x8dad98, 0.18, eave + 0.34, 0.28, 0.24, 0.16, 0.02)
  gp.ledge(0x8dad98, gl - 0.18, eave + 0.34, 0.28, 0.24, 0.16, 0.02)
  wall.ledge(0x90af9b, split / 2, eave + 0.02, split + 0.04, 0.1, 0.16, 0.03)

  if (!near) return
  const leftU = wall.len * 0.22
  windowPane(wall, leftU, floor + 3.02, 1.84, 1.42, 3, 0.03, trim)
  paneledGarage(wall, leftU, floor, 2.42, 2.22, 0xd8dde0, 0x5c6f63, 2)

  // Right bay: wide picture window with bottom hopper strip over recessed dark entry
  windowPane(wall, rMid, floor + 2.9, 2.38, 1.62, 1, 0.03, trim)
  wall.face('flat', trim, rMid - 1.19, floor + 3.3, 2.38, 0.07, 0.055)
  wall.face('flat', 0x1c2120, rMid - 0.62, floor, 1.24, 2.26, 0.02)
  wall.face('flat', 0x2c2b29, rMid - 0.48, floor, 0.96, 2.18, 0.035)
}

function buildNavyGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0x2f3e56
  const trim = 0x8b96a3

  shell(b, parts, p, lo, eave, paint, 0x232f42)

  // Steep triangular gable over the left bay; flat parapet over the right bay
  const split = wall.len * 0.48
  const gp = panel(wall, 0, split, 0.025)
  const gl = gp.len
  const peak = eave + 1.55
  b.quad('flat', paint, gp.pt(0, eave - 0.03, 0), gp.pt(gl, eave - 0.03, 0), gp.pt(gl / 2, peak, 0), gp.pt(gl / 2, peak, 0))
  // Crisp roof edge trim on gable slopes
  b.quad('flat', 0x40526e, gp.pt(0, eave - 0.04, 0.03), gp.pt(gl / 2, peak - 0.04, 0.03), gp.pt(gl / 2, peak + 0.09, 0.03), gp.pt(0, eave + 0.09, 0.03))
  b.quad('flat', 0x40526e, gp.pt(gl / 2, peak - 0.04, 0.03), gp.pt(gl, eave - 0.04, 0.03), gp.pt(gl, eave + 0.09, 0.03), gp.pt(gl / 2, peak + 0.09, 0.03))
  wall.ledge(0x3f516c, (split + wall.len) / 2, eave + 0.03, wall.len - split + 0.04, 0.1, 0.18, 0.03)

  if (!near) return
  const leftU = split / 2
  const rightU = wall.len * 0.74

  // Left bay: wide picture window with bottom transom over recessed dark entry
  windowPane(wall, leftU, floor + 2.92, 2.34, 1.58, 1, 0.03, trim)
  wall.face('flat', trim, leftU - 1.17, floor + 3.3, 2.34, 0.06, 0.055)
  wall.face('flat', 0x12161d, leftU - 0.6, floor, 1.2, 2.26, 0.02)
  wall.face('flat', 0x1e2530, leftU - 0.46, floor, 0.92, 2.18, 0.035)

  // Right bay: square-ish 2-pane upper window over recessed slate garage door
  windowPane(wall, rightU, floor + 3.0, 1.72, 1.44, 2, 0.03, trim)
  paneledGarage(wall, rightU, floor, 2.44, 2.2, 0x263447, 0x1a2330, -1, 0x1f2b3c)
}

function buildPeachMission(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0xdcb88c
  const trim = 0xede0cb

  shell(b, parts, p, lo, eave, paint, 0xb8966f)

  // Flat left half; right half rises into a stepped Mission/Spanish parapet
  const split = wall.len * 0.48
  const rMid = (split + wall.len) / 2
  const mp = panel(wall, split, wall.len, 0.025)
  const ml = mp.len
  const shoulder = eave + 0.22
  const midH = eave + 0.72
  const capH = eave + 0.98
  b.quad('flat', paint, mp.pt(0, eave, 0), mp.pt(ml, eave, 0), mp.pt(ml, shoulder, 0), mp.pt(0, shoulder, 0))
  b.quad('flat', paint, mp.pt(ml * 0.14, shoulder, 0), mp.pt(ml * 0.86, shoulder, 0), mp.pt(ml * 0.66, midH, 0), mp.pt(ml * 0.34, midH, 0))
  b.quad('flat', paint, mp.pt(ml * 0.38, midH, 0), mp.pt(ml * 0.62, midH, 0), mp.pt(ml * 0.62, capH, 0), mp.pt(ml * 0.38, capH, 0))
  mp.ledge(trim, ml / 2, capH + 0.02, ml * 0.28, 0.09, 0.16, 0.02)
  wall.ledge(trim, split / 2, eave + 0.03, split + 0.04, 0.09, 0.18, 0.03)

  if (!near) return
  const leftU = split / 2

  // Left bay: 3-part window over white paneled garage door
  windowPane(wall, leftU, floor + 3.02, 1.85, 1.44, 3, 0.03, trim)
  paneledGarage(wall, leftU, floor, 2.42, 2.2, 0xe0dad1, 0xa88a68)

  // Right bay: wide 3-part window with lower hopper over arched entry with iron grille
  windowPane(wall, rMid, floor + 2.92, 2.22, 1.62, 3, 0.03, trim)
  wall.face('flat', trim, rMid - 1.11, floor + 3.32, 2.22, 0.07, 0.055)
  arch(wall, rMid, floor, 0.56, 1.72, 0.4, 0.025, 0xc9a57a, 0x26221e)
  for (let dx = -0.34; dx <= 0.35; dx += 0.17)
    wall.ledge(0x6e6c69, rMid + dx, floor + 1.05, 0.025, 2.08, 0.03, 0.045)
}

function buildYellowSiding(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0xdfd09c
  const trim = 0xede8dd

  shell(b, parts, p, lo, eave, paint, 0xbcae7f)

  // Subtle horizontal siding bands across the front wall
  for (let y = floor + 0.35; y < eave; y += 0.38) {
    wall.ledge(0xd2c28b, wall.len / 2, y, wall.len, 0.035, 0.015, 0.008)
  }

  // Flat parapet with shallow center step and white coping
  wall.ledge(trim, wall.len / 2, eave + 0.05, wall.len + 0.06, 0.12, 0.2, 0.03)
  const cap = panel(wall, wall.len * 0.28, wall.len * 0.72, 0.02)
  b.quad('flat', paint, cap.pt(0, eave, 0), cap.pt(cap.len, eave, 0), cap.pt(cap.len, eave + 0.16, 0), cap.pt(0, eave + 0.16, 0))

  if (!near) return
  const leftU = wall.len * 0.25
  const rightU = wall.len * 0.74

  // Left bay: wide picture window with bottom transom over dark arched entry with bars
  windowPane(wall, leftU, floor + 2.95, 2.34, 1.56, 1, 0.03, trim)
  wall.face('flat', trim, leftU - 1.17, floor + 3.32, 2.34, 0.07, 0.055)
  arch(wall, leftU, floor, 0.6, 1.7, 0.42, 0.025, 0xcab882, 0x262a2e)
  for (let dx = -0.36; dx <= 0.37; dx += 0.18)
    wall.ledge(0x63676c, leftU + dx, floor + 1.06, 0.025, 2.1, 0.03, 0.045)

  // Right bay: wide 3-pane sliding window over white 4-row garage door with glass lite row
  windowPane(wall, rightU, floor + 2.98, 2.15, 1.52, 3, 0.03, trim)
  paneledGarage(wall, rightU, floor, 2.48, 2.22, 0xe4e0d8, 0xb8aa7a, 2)
}

export function taravalQuartet(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === sageGreen) buildSageGreen(b, lot, parts, near)
  else if (lot.id === navyGable) buildNavyGable(b, lot, parts, near)
  else if (lot.id === peachMission) buildPeachMission(b, lot, parts, near)
  else if (lot.id === yellowSiding) buildYellowSiding(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
