import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const oliveSageFlat = '0142045'
const mauveClippedGable = '0142099'
const taupeBrownMansard = '0142176'
const tanPedimentFlat = '0143274'
const mintGreenGable = '0143488'

const lots = new Map<string, LotMeta>([
  [oliveSageFlat, { anchor: -9265.81, count: 4, base: 8.53, top: 14.45 }],
  [mauveClippedGable, { anchor: -9256.4, count: 4, base: 8.97, top: 14.96 }],
  [taupeBrownMansard, { anchor: -9264.21, count: 4, base: 8.75, top: 14.51 }],
  [tanPedimentFlat, { anchor: -9262.71, count: 4, base: 8.66, top: 14.58 }],
  [mintGreenGable, { anchor: -9266.95, count: 4, base: 9.28, top: 15.26 }],
])

export const taravalBatch05003fSite = (id: string) => lots.has(id)

function buildOliveSageFlat(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing front: p[2]->p[3] (len 7.44)
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const sage = 0xaba899
  const darkSage = 0x7e7b6e
  const garageTan = 0xb5956b
  const trim = 0xe8e8e4

  shell(b, parts, p, lo, eave, sage, darkSage)
  const L = wall.len
  const lu = L * 0.28
  const ru = L * 0.74

  wall.face('flat', sage, 0.06, floor + 2.46, L * 0.52, eave - (floor + 2.46) + 0.16, 0.12)
  wall.ledge(darkSage, L * 0.28, eave + 0.16, L * 0.54, 0.12, 0.18, 0.14)
  wall.ledge(darkSage, L * 0.78, eave, L * 0.46, 0.12, 0.16, 0.04)

  if (!near) return

  windowPane(wall, lu, floor + 2.86, 2.28, 1.66, 3, 0.15, trim)
  wall.ledge(0x6e6f68, lu, floor + 2.8, 2.52, 0.06, 0.2, 0.2)
  wall.ledge(0x4c4d47, lu, floor + 3.36, 2.52, 0.04, 0.05, 0.24)

  windowPane(wall, ru, floor + 2.94, 2.08, 1.56, 3, 0.045, trim)
  wall.ledge(0x6e6f68, ru, floor + 2.88, 2.28, 0.06, 0.18, 0.12)
  wall.ledge(0x4c4d47, ru, floor + 3.4, 2.28, 0.04, 0.05, 0.16)

  wall.face('flat', darkSage, lu - 1.22, floor - 0.02, 2.44, 2.12, 0.02)
  wall.face('flat', garageTan, lu - 1.12, floor, 2.24, 2.02, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0x8b6f4a, lu - 1.12, floor + i * 0.48, 2.24, 0.03, 0.046)
  }

  wall.face('flat', darkSage, ru - 0.9, floor, 1.8, 2.18, 0.025)
  wall.face('flat', 0x262420, ru - 0.78, floor, 1.56, 2.08, 0.038)
}

function buildMauveClippedGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing front: p[2]->p[3] (len 7.63). Facing west (-x), south p[2] is left, north p[3] is right.
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const mauve = 0xc3b4aa
  const darkMauve = 0x8f8077
  const roof = 0x4b2f26
  const cream = 0xd2c4b4
  const trim = 0xeeeae4

  shell(b, parts, p, lo, eave, cream, darkMauve)
  const L = wall.len
  const lu = L * 0.27
  const ru = L * 0.73

  // Left projecting mauve bay with clipped gable (jerkinhead) peak
  wall.face('flat', mauve, 0.02, floor + 2.46, L * 0.5, eave - (floor + 2.46), 0.12)
  const gp = panel(wall, 0.02, L * 0.52, 0.025)
  const gl = gp.len
  b.quad('flat', mauve, gp.pt(0, eave - 0.02, 0.12), gp.pt(gl, eave - 0.02, 0.12), gp.pt(gl * 0.78, eave + 1.12, 0.12), gp.pt(gl * 0.22, eave + 1.12, 0.12))
  b.quad('flat', mauve, gp.pt(gl * 0.22, eave + 1.12, 0.12), gp.pt(gl * 0.78, eave + 1.12, 0.12), gp.pt(gl * 0.5, eave + 1.46, 0.12), gp.pt(gl * 0.5, eave + 1.46, 0.12))

  // Corbels under left projecting bay
  wall.ledge(darkMauve, L * 0.08, floor + 2.42, 0.24, 0.22, 0.24, 0.14)
  wall.ledge(darkMauve, L * 0.45, floor + 2.42, 0.24, 0.22, 0.24, 0.14)

  // Right brown shingle mansard cap
  const rp = panel(wall, L * 0.5, L, 0.025)
  b.quad('flat', roof, rp.pt(-0.04, eave - 0.02, 0.08), rp.pt(rp.len + 0.04, eave - 0.02, 0.08), rp.pt(rp.len * 0.86, eave + 0.96, 0.08), rp.pt(rp.len * 0.14, eave + 0.96, 0.08))

  if (!near) return

  // Small dark vent near gable peak
  wall.face('flat', 0x2f2826, lu - 0.12, eave + 0.78, 0.24, 0.28, 0.135)

  // Left upper wide 3-pane window
  windowPane(wall, lu, floor + 2.86, 2.28, 1.66, 3, 0.15, trim)

  // Right upper 2-pane window with dark planter box
  windowPane(wall, ru, floor + 2.94, 1.68, 1.52, 2, 0.045, trim)
  wall.ledge(0x3a4a3a, ru, floor + 2.74, 1.82, 0.12, 0.18, 0.1)

  // Lower left dark recessed arched entry
  wall.face('flat', darkMauve, lu - 0.78, floor, 1.56, 2.18, 0.025)
  wall.face('flat', 0x1e1a18, lu - 0.66, floor, 1.32, 2.08, 0.038)

  // Lower right cream/tan garage door
  wall.face('flat', darkMauve, ru - 1.12, floor - 0.02, 2.24, 2.08, 0.02)
  wall.face('flat', 0xd8cdb8, ru - 1.02, floor, 2.04, 1.98, 0.034)
}

function buildTaupeBrownMansard(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing front: p[2]->p[3] (len 7.53). Facing west (-x), south p[2] is left, north p[3] is right.
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const taupe = 0x9b8e7e
  const darkTaupe = 0x706558
  const roof = 0x2a2522
  const trim = 0xe8e4dc

  shell(b, parts, p, lo, eave, taupe, darkTaupe)
  const L = wall.len
  const lu = L * 0.27
  const ru = L * 0.73

  // Dark charcoal mansard caps across both bays (right projecting)
  const lp = panel(wall, 0, L * 0.48, 0.025)
  b.quad('flat', roof, lp.pt(-0.04, eave - 0.02, 0.08), lp.pt(lp.len + 0.04, eave - 0.02, 0.08), lp.pt(lp.len * 0.86, eave + 0.92, 0.08), lp.pt(lp.len * 0.14, eave + 0.92, 0.08))

  const rp = panel(wall, L * 0.46, L, 0.025)
  b.quad('flat', roof, rp.pt(-0.04, eave - 0.02, 0.14), rp.pt(rp.len + 0.04, eave - 0.02, 0.14), rp.pt(rp.len * 0.82, eave + 1.18, 0.14), rp.pt(rp.len * 0.18, eave + 1.18, 0.14))

  wall.face('flat', taupe, L * 0.46, floor + 2.46, L * 0.54, eave - (floor + 2.46), 0.12)
  wall.ledge(darkTaupe, L * 0.5, floor + 2.42, 0.24, 0.2, 0.22, 0.14)
  wall.ledge(darkTaupe, L * 0.94, floor + 2.42, 0.24, 0.2, 0.22, 0.14)

  if (!near) return

  windowPane(wall, lu, floor + 2.94, 1.56, 1.48, 2, 0.045, trim)
  windowPane(wall, ru, floor + 2.86, 2.28, 1.68, 3, 0.15, trim)

  // Lower left twin vertical-paneled taupe garage door
  wall.face('flat', darkTaupe, lu - 1.1, floor - 0.02, 2.2, 2.08, 0.02)
  wall.face('flat', 0xa69986, lu - 1.0, floor, 2.0, 1.98, 0.034)
  wall.face('flat', darkTaupe, lu - 0.03, floor, 0.06, 1.98, 0.048)

  // Lower right dark barred arched entry
  wall.face('flat', darkTaupe, ru - 0.78, floor, 1.56, 2.18, 0.025)
  wall.face('flat', 0x22201e, ru - 0.66, floor, 1.32, 2.08, 0.038)
}

function buildTanPedimentFlat(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing front: p[2]->p[3] (len 7.59). Facing west (-x), south p[2] is left, north p[3] is right.
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const tan = 0xb99d73
  const darkTan = 0x8e744e
  const trim = 0xece6da

  shell(b, parts, p, lo, eave, tan, darkTan)
  const L = wall.len
  const lu = L * 0.27
  const ru = L * 0.73

  // Left flat parapet + right shallow pediment gable cap
  wall.ledge(trim, L * 0.24, eave, L * 0.48, 0.08, 0.14, 0.06)
  wall.face('flat', tan, L * 0.48, floor + 2.46, L * 0.52, eave - (floor + 2.46), 0.09)
  const gp = panel(wall, L * 0.48, L, 0.025)
  const gl = gp.len
  b.quad('flat', tan, gp.pt(0, eave - 0.02, 0.1), gp.pt(gl, eave - 0.02, 0.1), gp.pt(gl * 0.5, eave + 0.54, 0.1), gp.pt(gl * 0.5, eave + 0.54, 0.1))
  wall.ledge(trim, ru, eave + 0.1, gl * 0.9, 0.06, 0.1, 0.115)

  if (!near) return

  // Left upper 3-pane window + projecting balcony rail
  windowPane(wall, lu, floor + 2.9, 1.98, 1.62, 3, 0.045, trim)
  wall.ledge(darkTan, lu, floor + 2.52, 2.24, 0.08, 0.42, 0.34)
  wall.ledge(0x6e5b3e, lu, floor + 2.96, 2.24, 0.05, 0.08, 0.38)

  // Right upper wide 3-pane window
  windowPane(wall, ru, floor + 2.86, 2.24, 1.66, 3, 0.12, trim)

  // Lower left warm tan horizontal-paneled garage door
  wall.face('flat', darkTan, lu - 1.12, floor - 0.02, 2.24, 2.08, 0.02)
  wall.face('flat', 0x9c7f52, lu - 1.02, floor, 2.04, 1.98, 0.034)
  for (let i = 0; i < 4; i++) {
    wall.face('flat', trim, lu - 0.94, floor + 0.16 + i * 0.45, 1.88, 0.14, 0.046)
  }

  // Lower right dark barred entry alcove
  wall.face('flat', darkTan, ru - 0.78, floor, 1.56, 2.18, 0.025)
  wall.face('flat', 0x2a2622, ru - 0.66, floor, 1.32, 2.08, 0.038)
}

function buildMintGreenGable(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // North-facing front: p[2]->p[3] (len 7.53). Facing south (+z), east p[2] is left, west p[3] is right.
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const mint = 0xa7cbb3
  const darkMint = 0x769982
  const trim = 0xe8eee9

  shell(b, parts, p, lo, eave, mint, darkMint)
  const L = wall.len
  const lu = L * 0.27
  const ru = L * 0.73

  // Left flat parapet + right mint front gable peak
  wall.ledge(darkMint, L * 0.24, eave, L * 0.48, 0.1, 0.16, 0.04)
  wall.face('flat', mint, L * 0.46, floor + 2.46, L * 0.54, eave - (floor + 2.46), 0.09)
  const gp = panel(wall, L * 0.46, L, 0.025)
  const gl = gp.len
  b.quad('flat', mint, gp.pt(0, eave - 0.02, 0.095), gp.pt(gl, eave - 0.02, 0.095), gp.pt(gl * 0.5, eave + 1.38, 0.095), gp.pt(gl * 0.5, eave + 1.38, 0.095))
  wall.ledge(darkMint, ru, eave, gl + 0.06, 0.1, 0.16, 0.1)

  if (!near) return

  windowPane(wall, lu, floor + 2.94, 1.56, 1.48, 2, 0.045, trim)
  windowPane(wall, ru, floor + 2.86, 2.24, 1.66, 3, 0.12, trim)

  // Lower left cream garage door
  wall.face('flat', darkMint, lu - 1.1, floor - 0.02, 2.2, 2.08, 0.02)
  wall.face('flat', trim, lu - 1.0, floor, 2.0, 1.98, 0.034)

  // Lower right dark recessed entry
  wall.face('flat', darkMint, ru - 0.78, floor, 1.56, 2.18, 0.025)
  wall.face('flat', 0x1e221e, ru - 0.66, floor, 1.32, 2.08, 0.038)
}

export function taravalBatch05003f(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === oliveSageFlat) buildOliveSageFlat(b, lot, parts, near)
  else if (lot.id === mauveClippedGable) buildMauveClippedGable(b, lot, parts, near)
  else if (lot.id === taupeBrownMansard) buildTaupeBrownMansard(b, lot, parts, near)
  else if (lot.id === tanPedimentFlat) buildTanPedimentFlat(b, lot, parts, near)
  else if (lot.id === mintGreenGable) buildMintGreenGable(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
