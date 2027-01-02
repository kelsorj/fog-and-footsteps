import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const creamSkyBlueTrim = '0043938'
const slateTealFlat = '0046915'
const sandBeigeStair = '0107938'
const steelBlueBellGable = '0118667'

const lots = new Map<string, LotMeta>([
  [creamSkyBlueTrim, { anchor: -9265.08, count: 8, base: 8.44, top: 14.29 }],
  [slateTealFlat, { anchor: -9252.45, count: 8, base: 9.29, top: 15.21 }],
  [sandBeigeStair, { anchor: -9253.33, count: 8, base: 9.38, top: 15.3 }],
  [steelBlueBellGable, { anchor: -9282.43, count: 4, base: 8.75, top: 14.46 }],
])

export const taravalBatch05003Site = (id: string) => lots.has(id)

function buildCreamSkyBlueTrim(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const wall = new Wall(b, ...p[6], ...p[7])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const cream = 0xdce0de
  const darkCream = 0xb5bcba
  const sky = 0x6ea8c9
  const roof = 0x3b3d40
  const trim = 0xeaeceb

  shell(b, parts, p, lo, eave, cream, darkCream)
  const L = wall.len
  const lu = L * 0.28
  const ru = L * 0.72

  // Dark hipped shingle roof cap across both bays + sky-blue eave trim
  const rp = panel(wall, 0, L, 0.025)
  b.quad('flat', roof, rp.pt(-0.08, eave - 0.02, 0.08), rp.pt(rp.len + 0.08, eave - 0.02, 0.08), rp.pt(rp.len * 0.78, eave + 1.02, 0.08), rp.pt(rp.len * 0.22, eave + 1.02, 0.08))
  wall.ledge(sky, L * 0.5, eave, L + 0.08, 0.14, 0.18, 0.05)

  if (!near) return

  // Sky-blue ground baseboard + belt course under right bay
  wall.face('flat', sky, 0, floor, L, 0.36, 0.024)
  wall.face('flat', cream, L * 0.48, floor + 2.46, L * 0.5, eave - (floor + 2.46), 0.1)
  wall.ledge(sky, ru, floor + 2.46, L * 0.52, 0.14, 0.16, 0.12)

  // Left upper 2-pane window + balcony railing
  windowPane(wall, lu, floor + 2.86, 1.88, 1.66, 2, 0.045, sky)
  wall.ledge(0x6e787d, lu, floor + 2.8, 2.08, 0.07, 0.2, 0.12)
  wall.ledge(0x4f5659, lu, floor + 3.36, 2.08, 0.04, 0.05, 0.2)

  // Right upper 3-pane window + balcony railing
  windowPane(wall, ru, floor + 2.86, 2.28, 1.66, 3, 0.13, sky)
  wall.ledge(0x6e787d, ru, floor + 2.8, 2.48, 0.07, 0.2, 0.2)
  wall.ledge(0x4f5659, ru, floor + 3.36, 2.48, 0.04, 0.05, 0.28)

  // Lower left sky-blue & white sectional garage door with glass strip
  wall.face('flat', sky, lu - 1.22, floor - 0.02, 2.44, 2.12, 0.02)
  wall.face('flat', trim, lu - 1.12, floor, 2.24, 2.02, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', sky, lu - 1.12, floor + i * 0.48, 2.24, 0.05, 0.046)
  }
  wall.face('flat', 0x263238, lu - 1.0, floor + 1.4, 2.0, 0.26, 0.048)

  // Lower right sky-blue framed recessed dark arched entry gate
  wall.face('flat', sky, ru - 0.88, floor, 1.76, 2.18, 0.025)
  wall.face('flat', 0x1e262c, ru - 0.72, floor, 1.44, 2.04, 0.038)
}

function buildSlateTealFlat(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const wall = new Wall(b, ...p[6], ...p[7])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const teal = 0x627e85
  const darkTeal = 0x455b61
  const trim = 0xe8ecee

  shell(b, parts, p, lo, eave, teal, darkTeal)
  const L = wall.len
  const lu = L * 0.28
  const ru = L * 0.72

  // Subtle stepped flat parapet coping
  wall.ledge(darkTeal, lu, eave, L * 0.5 + 0.04, 0.14, 0.18, 0.04)
  wall.face('flat', teal, L * 0.48, eave, L * 0.52, 0.22, 0.025)
  wall.ledge(darkTeal, ru, eave + 0.22, L * 0.52 + 0.04, 0.14, 0.18, 0.05)

  if (!near) return

  // Left upper 3-pane white-framed window
  windowPane(wall, lu, floor + 2.94, 1.98, 1.56, 3, 0.045, trim)

  // Right upper wide 3-pane window with lower transom strip
  windowPane(wall, ru, floor + 2.94, 2.28, 1.56, 3, 0.045, trim)
  wall.face('flat', trim, ru - 1.14, floor + 3.28, 2.28, 0.06, 0.068)

  // Lower left white sectional garage door with glass strip
  wall.face('flat', darkTeal, lu - 1.22, floor - 0.02, 2.44, 2.12, 0.02)
  wall.face('flat', trim, lu - 1.12, floor, 2.24, 2.02, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0x7c8e94, lu - 1.12, floor + i * 0.48, 2.24, 0.03, 0.046)
  }
  wall.face('flat', 0x20282c, lu - 1.0, floor + 1.48, 2.0, 0.26, 0.048)
  wall.face('flat', trim, lu - 0.04, floor + 1.48, 0.08, 0.26, 0.056)

  // Lower right recessed dark screen entry door
  wall.face('flat', darkTeal, ru - 0.72, floor, 1.44, 2.18, 0.025)
  wall.face('flat', 0x1a2024, ru - 0.6, floor, 1.2, 2.08, 0.038)
}

function buildSandBeigeStair(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const wall = new Wall(b, ...p[6], ...p[7])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const beige = 0xcfb699
  const darkBeige = 0xa38b70
  const ochre = 0xc9b066
  const trim = 0xe8e4dc

  shell(b, parts, p, lo, eave, beige, darkBeige)
  const L = wall.len
  const midU = L * 0.56

  // Flat parapet coping
  wall.ledge(darkBeige, L * 0.5, eave, L + 0.08, 0.14, 0.18, 0.04)

  if (!near) return

  // Wide upper 3-pane window with lower transom strip and white balcony railing
  windowPane(wall, midU, floor + 2.86, 2.38, 1.72, 3, 0.045, trim)
  wall.face('flat', trim, midU - 1.19, floor + 3.24, 2.38, 0.06, 0.068)
  wall.ledge(trim, midU, floor + 2.78, 2.52, 0.08, 0.22, 0.12)
  wall.ledge(trim, midU, floor + 3.3, 2.52, 0.045, 0.06, 0.22)

  // Lower yellow-ochre sectional garage door
  wall.face('flat', darkBeige, midU - 1.22, floor - 0.02, 2.44, 2.12, 0.02)
  wall.face('flat', ochre, midU - 1.12, floor, 2.24, 2.02, 0.034)
  wall.face('flat', 0x26201a, midU - 1.0, floor + 1.48, 2.0, 0.26, 0.046)
}

function buildSteelBlueBellGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // South-facing front: p[2]->p[3] (len 7.40)
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const blue = 0x4e7b99
  const darkBlue = 0x355870
  const roof = 0x3b3f42
  const trim = 0xe8edf0

  shell(b, parts, p, lo, eave, blue, darkBlue)
  const L = wall.len
  const lu = L * 0.28
  const ru = L * 0.72

  // Left stepped bell-shaped front gable peak + right dark hipped roof cap
  const gp = panel(wall, 0.04, L * 0.5, 0.025)
  const gl = gp.len
  const gMid = gl * 0.5
  const peak = eave + 1.38
  b.quad('flat', blue, gp.pt(0, eave - 0.02, 0.06), gp.pt(gl, eave - 0.02, 0.06), gp.pt(gMid, peak, 0.06), gp.pt(gMid, peak, 0.06))
  wall.face('flat', blue, lu - 0.52, peak - 0.22, 1.04, 0.36, 0.06)

  const rp = panel(wall, L * 0.48, L, 0.025)
  b.quad('flat', roof, rp.pt(-0.08, eave - 0.02, 0.08), rp.pt(rp.len + 0.08, eave - 0.02, 0.08), rp.pt(rp.len * 0.78, eave + 1.02, 0.08), rp.pt(rp.len * 0.22, eave + 1.02, 0.08))

  if (!near) return

  // Left upper 2-pane window with transom bar + lower dark recessed entry
  windowPane(wall, lu, floor + 2.86, 1.98, 1.66, 2, 0.045, trim)
  wall.face('flat', trim, lu - 0.99, floor + 3.24, 1.98, 0.06, 0.068)
  wall.face('flat', darkBlue, lu - 0.76, floor, 1.52, 2.18, 0.025)
  wall.face('flat', 0x161e24, lu - 0.64, floor, 1.28, 2.08, 0.038)

  // Right upper 2-pane window + lower white grid-glass garage door
  windowPane(wall, ru, floor + 3.04, 1.78, 1.48, 2, 0.045, trim)
  wall.face('flat', darkBlue, ru - 1.22, floor - 0.02, 2.44, 2.12, 0.02)
  wall.face('flat', trim, ru - 1.12, floor, 2.24, 2.02, 0.034)
  for (let row = 0; row < 4; row++) {
    const py = floor + 0.16 + row * 0.46
    for (let col = 0; col < 3; col++) {
      const px = ru - 0.98 + col * 0.68
      wall.face('flat', 0x222c34, px, py, 0.54, 0.28, 0.048)
    }
  }
}

export function taravalBatch05003(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === creamSkyBlueTrim) buildCreamSkyBlueTrim(b, lot, parts, near)
  else if (lot.id === slateTealFlat) buildSlateTealFlat(b, lot, parts, near)
  else if (lot.id === sandBeigeStair) buildSandBeigeStair(b, lot, parts, near)
  else if (lot.id === steelBlueBellGable) buildSteelBlueBellGable(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
