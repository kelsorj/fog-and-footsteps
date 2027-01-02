import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const creamBlueTrimGarage = '0122952'
const crimsonPinkHip = '0126334'
const blackDoubleGarage = '0127105'

const lots = new Map<string, LotMeta>([
  [creamBlueTrimGarage, { anchor: -9255.64, count: 8, base: 9.01, top: 14.8 }],
  [crimsonPinkHip, { anchor: -9262.32, count: 4, base: 8.84, top: 14.83 }],
  [blackDoubleGarage, { anchor: -9267.39, count: 4, base: 8.49, top: 14.15 }],
])

export const taravalBatch05003bSite = (id: string) => lots.has(id)

function buildCreamBlueTrimGarage(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const wall = new Wall(b, ...p[6], ...p[7])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const cream = 0xdcd6c8
  const darkCream = 0xb5ae9e
  const darkFrame = 0x45413b
  const blueTrim = 0x3a6fa3

  shell(b, parts, p, lo, eave, cream, darkCream)
  const L = wall.len
  const lu = L * 0.28
  const ru = L * 0.72

  // Slightly stepped flat parapet cap
  wall.face('flat', cream, 0, eave, L * 0.56, 0.24, 0.025)
  wall.ledge(darkCream, L * 0.28, eave + 0.24, L * 0.56 + 0.04, 0.12, 0.16, 0.04)
  wall.ledge(darkCream, L * 0.78, eave, L * 0.44 + 0.04, 0.12, 0.16, 0.04)

  if (!near) return

  // Left upper dark-framed 3-pane window
  windowPane(wall, lu, floor + 2.86, 2.08, 1.66, 3, 0.045, darkFrame)

  // Right upper dark-framed 2-pane window
  windowPane(wall, ru, floor + 3.04, 1.62, 1.48, 2, 0.045, darkFrame)

  // Lower left ornate dark barred entry window
  wall.face('flat', darkCream, lu - 0.76, floor + 0.52, 1.52, 1.56, 0.025)
  wall.face('flat', 0x242220, lu - 0.64, floor + 0.62, 1.28, 1.36, 0.038)

  // Lower right white sectional garage door with bright blue trim
  wall.face('flat', blueTrim, ru - 1.22, floor - 0.02, 2.44, 2.12, 0.02)
  wall.face('flat', 0xe2e0dc, ru - 1.06, floor, 2.12, 1.98, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', blueTrim, ru - 1.06, floor + i * 0.48, 2.12, 0.04, 0.046)
  }
  wall.face('flat', 0x2a3542, ru - 0.96, floor + 1.42, 1.92, 0.24, 0.048)
}

function buildCrimsonPinkHip(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const crimson = 0xbc324c
  const darkCrimson = 0x8c2236
  const roof = 0x2b2928
  const trim = 0xebe6e4
  const garageTan = 0xb5a488

  shell(b, parts, p, lo, eave, crimson, darkCrimson)
  const L = wall.len
  const lu = L * 0.28
  const ru = L * 0.72

  // Dark hipped shingle roof cap across both bays
  const rp = panel(wall, 0, L, 0.025)
  b.quad('flat', roof, rp.pt(-0.08, eave - 0.02, 0.08), rp.pt(rp.len + 0.08, eave - 0.02, 0.08), rp.pt(rp.len * 0.78, eave + 1.15, 0.08), rp.pt(rp.len * 0.22, eave + 1.15, 0.08))
  wall.ledge(darkCrimson, L * 0.5, eave, L + 0.08, 0.12, 0.16, 0.04)

  if (!near) return

  // Left upper 2-pane window with white trim & shallow balcony rail
  windowPane(wall, lu, floor + 2.94, 1.56, 1.48, 2, 0.045, trim)
  wall.ledge(trim, lu, floor + 2.86, 1.78, 0.07, 0.2, 0.1)

  // Right upper wide 3-pane projecting window with lower transom bar
  wall.face('flat', crimson, L * 0.48, floor + 2.48, L * 0.5, eave - (floor + 2.48), 0.1)
  windowPane(wall, ru, floor + 2.74, 2.28, 1.88, 3, 0.13, trim)
  wall.face('flat', trim, ru - 1.14, floor + 3.24, 2.28, 0.06, 0.15)

  // Lower left dark ornate arched entry gate
  wall.face('flat', darkCrimson, lu - 0.86, floor, 1.72, 2.18, 0.025)
  wall.face('flat', 0x1a1416, lu - 0.74, floor, 1.48, 2.08, 0.038)

  // Lower right tan sectional garage door with glass strip
  wall.face('flat', darkCrimson, ru - 1.22, floor - 0.02, 2.44, 2.12, 0.02)
  wall.face('flat', garageTan, ru - 1.12, floor, 2.24, 2.02, 0.034)
  wall.face('flat', 0x221d1a, ru - 1.0, floor + 1.4, 2.0, 0.26, 0.048)
}

function buildBlackDoubleGarage(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const black = 0x1c1e1d
  const darkBlack = 0x111312
  const trim = 0xe4e6e2
  const woodGarage = 0x453b34

  shell(b, parts, p, lo, eave, black, darkBlack)
  const L = wall.len
  const lu = L * 0.28
  const ru = L * 0.74

  // Crisp white eave overhang + white chimney centered on roof
  wall.ledge(trim, L * 0.5, eave, L + 0.12, 0.12, 0.24, 0.06)
  wall.face('flat', 0xd2cec8, L * 0.52, eave + 0.1, 0.78, 0.92, 0.06)

  if (!near) return

  // Left upper projecting bay + white-trimmed 3-pane window
  wall.face('flat', black, 0.08, floor + 2.46, L * 0.48, eave - (floor + 2.46), 0.1)
  windowPane(wall, lu, floor + 2.86, 2.18, 1.72, 3, 0.13, trim)

  // Right upper white-trimmed sliding 2-pane window
  windowPane(wall, ru, floor + 3.04, 1.88, 1.48, 2, 0.045, trim)

  // Lower twin dark-brown garage doors framed in crisp white trim
  for (const gu of [L * 0.2, L * 0.54]) {
    wall.face('flat', trim, gu - 1.1, floor - 0.02, 2.2, 2.1, 0.024)
    wall.face('flat', woodGarage, gu - 1.0, floor, 2.0, 1.98, 0.036)
    for (let i = 1; i <= 3; i++) {
      wall.face('flat', 0x2b241f, gu - 1.0, floor + i * 0.48, 2.0, 0.03, 0.046)
    }
  }

  // Lower right recessed dark entry alcove
  wall.face('flat', 0x26221e, L - 1.05, floor, 0.92, 2.14, 0.032)
}

export function taravalBatch05003b(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === creamBlueTrimGarage) buildCreamBlueTrimGarage(b, lot, parts, near)
  else if (lot.id === crimsonPinkHip) buildCrimsonPinkHip(b, lot, parts, near)
  else if (lot.id === blackDoubleGarage) buildBlackDoubleGarage(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
