import { type Batch, type Building, Wall } from './geometry'
import { point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const oliveFlatTwoStory = '0152623'
const ceruleanStreamlineTwin = '0153536'
const dustyRoseMaroonTrim = '0154263'
const grayTaupeMansard = '0155083'

const lots = new Map<string, LotMeta>([
  [oliveFlatTwoStory, { anchor: -9217.68, count: 4, base: 9.99, top: 15.72 }],
  [ceruleanStreamlineTwin, { anchor: -9221.23, count: 4, base: 8.82, top: 15.93 }],
  [dustyRoseMaroonTrim, { anchor: -9216.94, count: 4, base: 10.47, top: 16.19 }],
  [grayTaupeMansard, { anchor: -9216.12, count: 4, base: 10.64, top: 16.2 }],
])

export const taravalBatch05002dSite = (id: string) => lots.has(id)

function buildOliveFlatTwoStory(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const wall = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const olive = 0x7d7252
  const darkOlive = 0x5c533a
  const trim = 0xdcdad2
  const garageBeige = 0xa89b7e

  shell(b, parts, p, lo, eave, olive, darkOlive)
  const L = wall.len
  wall.ledge(darkOlive, L * 0.5, eave, L + 0.06, 0.12, 0.16, 0.04)

  if (!near) return

  // Left bay tall 3-pane upper window with lower transom bar
  const lu = L * 0.27
  windowPane(wall, lu, floor + 2.74, 1.98, 1.72, 3, 0.045, trim)
  wall.face('flat', trim, lu - 0.99, floor + 3.16, 1.98, 0.05, 0.068)

  // Right bay 2-pane sliding upper window
  const ru = L * 0.72
  windowPane(wall, ru, floor + 2.94, 1.74, 1.48, 2, 0.045, trim)

  // Lower left recessed dark entry bay
  wall.face('flat', darkOlive, lu - 0.68, floor, 1.36, 2.24, 0.025)
  wall.face('flat', 0x1a1814, lu - 0.58, floor, 1.16, 2.14, 0.038)

  // Lower right beige sectional garage door with glass strip
  wall.face('flat', darkOlive, ru - 1.24, floor - 0.02, 2.48, 2.12, 0.02)
  wall.face('flat', garageBeige, ru - 1.14, floor, 2.28, 2.02, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', darkOlive, ru - 1.14, floor + i * 0.48, 2.28, 0.03, 0.046)
  }
  wall.face('flat', 0x1f1e1a, ru - 1.0, floor + 1.4, 2.0, 0.26, 0.048)
  wall.face('flat', garageBeige, ru - 0.04, floor + 1.4, 0.08, 0.26, 0.056)
}

function buildCeruleanStreamlineTwin(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West street front p[2]->p[3] (len 7.09), south/left alley side wall p[1]->p[2] (len 10.62)
  const frontWall = new Wall(b, ...p[2], ...p[3])
  const alleyWall = new Wall(b, ...p[1], ...p[2])
  const floor = b.at(...point(frontWall, frontWall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const blue = 0x5291ad
  const darkBlue = 0x3a6f87
  const eyebrow = 0x457d96
  const trim = 0xe8e8dc

  shell(b, parts, p, lo, eave, blue, darkBlue)
  const L = frontWall.len

  // Rounded-feel projecting Streamline cornice eyebrows at roof and mid-floor
  frontWall.ledge(eyebrow, L * 0.5, eave, L + 0.24, 0.22, 0.36, 0.14)
  frontWall.ledge(eyebrow, L * 0.5, floor + 2.86, L + 0.24, 0.18, 0.34, 0.14)
  alleyWall.ledge(eyebrow, alleyWall.len * 0.5, eave, alleyWall.len + 0.24, 0.22, 0.36, 0.14)
  alleyWall.ledge(eyebrow, alleyWall.len * 0.5, floor + 2.86, alleyWall.len + 0.24, 0.18, 0.34, 0.14)

  if (!near) return

  // West front: gridded cream-white windows upper & lower
  windowPane(frontWall, L * 0.66, floor + 3.45, 1.56, 1.58, 2, 0.045, trim)
  windowPane(frontWall, L * 0.28, floor + 0.96, 1.48, 1.48, 2, 0.045, trim)
  windowPane(frontWall, L * 0.72, floor + 0.96, 1.92, 1.48, 3, 0.045, trim)

  // Alley wall: gridded cream-white windows
  windowPane(alleyWall, 2.8, floor + 0.96, 1.38, 1.48, 2, 0.045, trim)
  windowPane(alleyWall, alleyWall.len - 1.45, floor + 3.45, 1.48, 1.58, 2, 0.045, trim)
}

function buildDustyRoseMaroonTrim(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const wall = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const rose = 0xa98282
  const darkRose = 0x876464
  const maroon = 0x4f2a2a
  const trim = 0xdcdce0

  shell(b, parts, p, lo, eave, rose, darkRose)
  const L = wall.len

  // Stepped flat parapet coping
  wall.ledge(darkRose, L * 0.26, eave, L * 0.52 + 0.04, 0.12, 0.16, 0.04)
  wall.face('flat', rose, 0, eave, L * 0.52, 0.24, 0.025)
  wall.ledge(darkRose, L * 0.76, eave - 0.18, L * 0.48 + 0.04, 0.12, 0.16, 0.04)

  if (!near) return

  // Maroon horizontal belt course between floors
  wall.ledge(maroon, L * 0.5, floor + 2.42, L + 0.04, 0.12, 0.14, 0.04)

  // Upper left 3-pane window with lower transom strip
  const lu = L * 0.28
  windowPane(wall, lu, floor + 2.8, 2.08, 1.82, 3, 0.045, trim)
  wall.face('flat', trim, lu - 1.04, floor + 3.24, 2.08, 0.06, 0.068)

  // Upper right 2-pane window
  const ru = L * 0.73
  windowPane(wall, ru, floor + 3.04, 1.62, 1.38, 2, 0.045, trim)

  // Lower left recessed dark entry bay with maroon trim
  wall.face('flat', maroon, lu - 0.76, floor, 1.52, 2.18, 0.025)
  wall.face('flat', 0x161214, lu - 0.64, floor, 1.28, 2.08, 0.038)

  // Lower right maroon-trimmed sectional garage door with glass strip
  wall.face('flat', maroon, ru - 1.18, floor - 0.02, 2.36, 2.08, 0.02)
  wall.face('flat', rose, ru - 1.08, floor, 2.16, 1.98, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', maroon, ru - 1.08, floor + i * 0.48, 2.16, 0.04, 0.046)
  }
  wall.face('flat', 0x1f191a, ru - 0.96, floor + 1.38, 1.92, 0.26, 0.048)
  wall.face('flat', maroon, ru - 0.04, floor + 1.38, 0.08, 0.26, 0.056)
}

function buildGrayTaupeMansard(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const wall = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const taupe = 0x8f8a7d
  const darkTaupe = 0x6b665a
  const mansard = 0x24211e
  const trim = 0xdadce0
  const garageWhite = 0xdfe2e6

  shell(b, parts, p, lo, eave, taupe, darkTaupe)
  const L = wall.len
  const ru = L * 0.72

  // Dark charcoal mansard-like roof cap across top with stepped center over right bay
  wall.face('flat', mansard, 0, eave - 0.48, L, 0.78, 0.14)
  wall.face('flat', mansard, ru - 1.45, eave + 0.3, 2.9, 0.56, 0.16)
  wall.ledge(0x1a1816, ru, eave + 0.86, 2.96, 0.08, 0.18, 0.16)

  if (!near) return

  // Horizontal belt course between floors
  wall.ledge(darkTaupe, L * 0.5, floor + 2.42, L + 0.04, 0.14, 0.16, 0.05)

  // Upper left 2-pane dark-framed window
  const lu = L * 0.26
  windowPane(wall, lu, floor + 2.94, 1.88, 1.56, 2, 0.045, mansard)

  // Upper right large 3-pane projecting window with lower transom strip
  wall.face('flat', taupe, ru - 1.38, floor + 2.52, 2.76, eave - 0.48 - (floor + 2.52), 0.12)
  windowPane(wall, ru, floor + 2.8, 2.28, 1.82, 3, 0.15, trim)
  wall.face('flat', mansard, ru - 1.14, floor + 3.24, 2.28, 0.06, 0.17)

  // Lower left white grid-glass sectional garage door with flanking diamond vents
  wall.face('flat', darkTaupe, lu - 1.22, floor - 0.02, 2.44, 2.12, 0.02)
  wall.face('flat', garageWhite, lu - 1.12, floor, 2.24, 2.02, 0.034)
  for (let row = 0; row < 4; row++) {
    const py = floor + 0.16 + row * 0.46
    for (let col = 0; col < 3; col++) {
      const px = lu - 0.98 + col * 0.68
      wall.face('flat', 0x2a2d32, px, py, 0.54, 0.28, 0.048)
    }
  }
  for (const vu of [lu - 1.52, lu + 1.52]) {
    if (vu < 0.18 || vu > L - 0.18) continue
    wall.face('flat', trim, vu - 0.1, floor + 1.14, 0.2, 0.2, 0.04)
    wall.face('flat', mansard, vu - 0.06, floor + 1.18, 0.12, 0.12, 0.052)
  }

  // Lower right recessed dark entry bay
  wall.face('flat', darkTaupe, ru - 0.92, floor, 1.84, 2.18, 0.025)
  wall.face('flat', 0x1a1d20, ru - 0.8, floor, 1.6, 2.08, 0.038)
}

export function taravalBatch05002d(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === oliveFlatTwoStory) buildOliveFlatTwoStory(b, lot, parts, near)
  else if (lot.id === ceruleanStreamlineTwin) buildCeruleanStreamlineTwin(b, lot, parts, near)
  else if (lot.id === dustyRoseMaroonTrim) buildDustyRoseMaroonTrim(b, lot, parts, near)
  else if (lot.id === grayTaupeMansard) buildGrayTaupeMansard(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
