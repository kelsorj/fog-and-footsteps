import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const twoToneHouse = '0069855'
const creamHouse = '0087693'
const aquaHouse = '0100166'

const lots = new Map<string, LotMeta>([
  [twoToneHouse, { anchor: -9249.32, count: 4, base: 11.02, top: 16.76 }],
  [creamHouse, { anchor: -9274.93, count: 4, base: 8.98, top: 14.77 }],
  [aquaHouse, { anchor: -9239.56, count: 12, base: 11.34, top: 17.18 }],
])

export const taravalBatch03004bSite = (id: string) => lots.has(id)

function buildTwoToneHouse(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front viewed from east looking west: p[2] south/left -> p[3] north/right
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const slate = 0x314548
  const tan = 0xd2b591
  const darkPaint = 0x263739
  const trim = 0xe8eae6

  shell(b, parts, p, lo, eave, tan, darkPaint)
  const L = wall.len
  const split = L * 0.45
  // Overlay left half with dark slate-teal stucco
  wall.face('flat', slate, 0, lo, split, eave - lo, 0.015)

  // Hipped gray-taupe shingle roof across full width
  const gp = panel(wall, 0, L, 0.025)
  const gl = gp.len
  const ridge = eave + 1.15
  b.quad('flat', 0x7c766d, gp.pt(0, eave - 0.03, 0.04), gp.pt(gl, eave - 0.03, 0.04), gp.pt(gl - 1.4, ridge, -0.75), gp.pt(1.4, ridge, -0.75))
  wall.ledge(0x635e57, gl / 2, eave - 0.01, gl + 0.04, 0.09, 0.14, 0.03)

  if (!near) return
  const leftU = L * 0.23
  const rightU = L * 0.72

  // Upper left white-trimmed 2-pane window
  windowPane(wall, leftU, floor + 3.04, 1.38, 1.38, 2, 0.03, trim)

  // Upper right white-trimmed wide 3-pane picture window with bottom transom bar
  windowPane(wall, rightU, floor + 2.94, 2.02, 1.56, 3, 0.03, trim)
  wall.face('flat', trim, rightU - 1.01, floor + 3.34, 2.02, 0.06, 0.055)

  // Lower left recessed dark entry with silver vertical security grille
  wall.face('flat', 0x161b1e, leftU - 0.76, floor, 1.52, 2.2, 0.028)
  for (let i = 0; i <= 4; i++) {
    const u = leftU - 0.68 + i * 0.34
    wall.face('flat', 0x9aa2a6, u - 0.015, floor + 0.06, 0.03, 2.08, 0.04)
  }

  // Lower right recessed white paneled garage door with dark trim panels
  wall.face('flat', 0x1e2528, rightU - 1.24, floor - 0.02, 2.48, 2.24, 0.022)
  wall.face('flat', 0xded8cc, rightU - 1.16, floor, 2.32, 2.16, 0.034)
  for (let r = 0; r < 4; r++) {
    const y = floor + 0.12 + r * 0.5
    wall.face('flat', 0x5c4738, rightU - 1.02, y, 2.04, 0.04, 0.044)
    for (let c = 0; c < 4; c++) {
      wall.face('flat', 0x705845, rightU - 0.96 + c * 0.52, y + 0.08, 0.36, 0.28, 0.046)
    }
  }
}

function buildCreamHouse(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // West-facing street front viewed from west looking east: p[2] north/left -> p[3] south/right
  const wall = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0xe4e0c8
  const darkPaint = 0xcac6ad
  const trim = 0xeff0ec
  const darkTrim = 0x3b4248

  shell(b, parts, p, lo, eave, paint, darkPaint)
  const L = wall.len

  // Slate-gray shingle roof strip with slightly taller left bay cap
  const gp = panel(wall, 0, L, 0.025)
  const gl = gp.len
  const ridge = eave + 0.96
  b.quad('flat', 0x5d6266, gp.pt(0, eave - 0.03, 0.04), gp.pt(gl, eave - 0.03, 0.04), gp.pt(gl - 0.4, ridge, -0.55), gp.pt(0.4, ridge, -0.55))
  const stepW = gl * 0.46
  b.quad('flat', 0x676d72, gp.pt(0, eave - 0.02, 0.05), gp.pt(stepW, eave - 0.02, 0.05), gp.pt(stepW - 0.4, eave + 1.18, -0.45), gp.pt(0.4, eave + 1.18, -0.45))
  wall.ledge(0x4c5054, gl / 2, eave - 0.02, gl + 0.04, 0.09, 0.14, 0.03)

  if (!near) return
  const leftU = L * 0.27
  const rightU = L * 0.74

  // Subtle horizontal bracket cornice band beneath upper right window
  wall.ledge(0xd8d4bc, rightU, floor + 2.66, 2.38, 0.14, 0.18, 0.04)

  // Upper left dark-trimmed wide window with bottom transom
  windowPane(wall, leftU, floor + 2.94, 1.56, 1.52, 1, 0.03, darkTrim)
  wall.face('flat', darkTrim, leftU - 0.78, floor + 3.36, 1.56, 0.06, 0.055)

  // Upper right white-trimmed 2-pane window
  windowPane(wall, rightU, floor + 3.04, 1.24, 1.38, 2, 0.03, trim)

  // Lower left recessed white horizontal-panel garage door with dark glass row
  wall.face('flat', 0xbbb8a8, leftU - 1.22, floor - 0.02, 2.44, 2.22, 0.02)
  wall.face('flat', 0xdcdad2, leftU - 1.14, floor, 2.28, 2.14, 0.034)
  for (let i = 1; i <= 3; i++) {
    wall.face('flat', 0xc2c0b6, leftU - 1.14, floor + i * 0.52, 2.28, 0.035, 0.044)
  }
  wall.face('flat', 0x262c32, leftU - 0.94, floor + 1.46, 0.84, 0.34, 0.05)
  wall.face('flat', 0x262c32, leftU + 0.1, floor + 1.46, 0.84, 0.34, 0.05)

  // Lower right dark recessed entry with vertical security grille
  wall.face('flat', 0x161a1e, rightU - 0.74, floor, 1.48, 2.18, 0.025)
  for (let i = 0; i <= 4; i++) {
    const u = rightU - 0.64 + i * 0.32
    wall.face('flat', 0x9aa0a4, u - 0.015, floor + 0.06, 0.03, 2.06, 0.04)
  }
}

function buildAquaHouse(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // East-facing street front viewed from east looking west: p[10] south/left -> p[11] north/right
  const wall = new Wall(b, ...p[10], ...p[11])
  const floor = b.at(...point(wall, wall.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const paint = 0x57b5a5
  const darkPaint = 0x429587
  const trim = 0xeaf2f0

  shell(b, parts, p, lo, eave, paint, darkPaint)
  const L = wall.len

  // Gray-taupe hipped shingle roof with peaked right hip
  const gp = panel(wall, 0, L, 0.025)
  const gl = gp.len
  const ridge = eave + 0.92
  b.quad('flat', 0x7a766e, gp.pt(0, eave - 0.03, 0.04), gp.pt(gl, eave - 0.03, 0.04), gp.pt(gl - 0.8, ridge, -0.55), gp.pt(0.8, ridge, -0.55))
  const peakStart = gl * 0.44
  b.quad('flat', 0x86827a, gp.pt(peakStart, eave - 0.02, 0.05), gp.pt(gl, eave - 0.02, 0.05), gp.pt(gl - 1.2, eave + 1.28, -0.45), gp.pt(peakStart + 0.8, eave + 1.28, -0.45))
  wall.ledge(0x625e57, gl / 2, eave - 0.01, gl + 0.04, 0.09, 0.14, 0.03)

  if (!near) return
  const leftU = L * 0.24
  const rightU = L * 0.72

  // Upper left white-trimmed 2-pane window
  windowPane(wall, leftU, floor + 3.04, 1.38, 1.34, 2, 0.03, trim)

  // Upper right white-trimmed wide 3-pane picture window with bottom transom bar
  windowPane(wall, rightU, floor + 2.94, 2.02, 1.56, 3, 0.03, trim)
  wall.face('flat', trim, rightU - 1.01, floor + 3.34, 2.02, 0.06, 0.055)

  // Lower left recessed dark entry with silver vertical security grille
  wall.face('flat', 0x1b2024, leftU - 0.72, floor, 1.44, 2.18, 0.024)
  for (let i = 0; i <= 4; i++) {
    const u = leftU - 0.64 + i * 0.32
    wall.face('flat', 0xa6aeb0, u - 0.015, floor + 0.06, 0.03, 2.06, 0.04)
  }

  // Lower right white-framed aqua-and-white horizontal-striped garage door
  wall.face('flat', trim, rightU - 1.24, floor - 0.02, 2.48, 2.24, 0.02)
  wall.face('flat', 0x4ca999, rightU - 1.16, floor, 2.32, 2.16, 0.034)
  for (let i = 1; i <= 4; i++) {
    wall.face('flat', trim, rightU - 1.16, floor + i * 0.42, 2.32, 0.06, 0.046)
  }
  // Small dark top glass lite on left side of garage door
  wall.face('flat', 0x1d2629, rightU - 1.02, floor + 1.42, 0.92, 0.28, 0.05)
}

export function taravalBatch03004b(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === twoToneHouse) buildTwoToneHouse(b, lot, parts, near)
  else if (lot.id === creamHouse) buildCreamHouse(b, lot, parts, near)
  else if (lot.id === aquaHouse) buildAquaHouse(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
