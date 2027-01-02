import { type Batch, type Building, Wall } from './geometry'
import { point, shell, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

type LotMeta = {
  anchor: number
  count: number
  base: number
  top: number
}

const cream3Story04000 = '0111225'
const sage3Story04000 = '0098883'
const slateArch3Story04000 = '0112695'
const oliveOrangeWest04000 = '0024912'
const oliveOrangeEast04000 = '0028175'

const lots = new Map<string, LotMeta>([
  [cream3Story04000, { anchor: -8964.88, count: 12, base: 21.69, top: 30.25 }],
  [sage3Story04000, { anchor: -8964.99, count: 10, base: 22.09, top: 30.59 }],
  [slateArch3Story04000, { anchor: -8950.52, count: 12, base: 22.5, top: 31.57 }],
  [oliveOrangeWest04000, { anchor: -8950.01, count: 14, base: 22.73, top: 28.72 }],
  [oliveOrangeEast04000, { anchor: -8927.27, count: 12, base: 23.55, top: 29.65 }],
])

export const sunsetBatch04000Site = (id: string) => lots.has(id)

function buildCream3Story(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const front = new Wall(b, ...p[8], ...p[9])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const cream = 0xd2c4a6
  const shade = 0xb4a688
  const spandrel = 0x5c5852
  const white = 0xe8e6de
  const darkEntry = 0x1e2022

  shell(b, parts, p, lo, eave, cream, shade)
  const L = front.len
  const bayH = eave - (floor + 2.48)
  // Right projecting 2-story upper bay + flat parapet coping
  front.ledge(cream, L * 0.68, floor + 2.48 + bayH / 2, L * 0.56, bayH, 0.44, 0.22)
  front.ledge(shade, L * 0.2, eave + 0.06, L * 0.4, 0.16, 0.24, 0.12)
  front.ledge(shade, L * 0.68, eave + 0.1, L * 0.58, 0.22, 0.48, 0.24)
  lot.top = Math.max(lot.top, eave + 0.24)
  if (!near) return

  // Left stack: 2nd & 3rd floor wide windows
  windowPane(front, L * 0.22, floor + 3.0, 2.22, 1.56, 2, 0.06, white)
  windowPane(front, L * 0.22, floor + 5.75, 2.22, 1.52, 2, 0.06, white)
  // Right projecting bay: tall window stack with dark spandrel band between floors
  windowPane(front, L * 0.68, floor + 3.0, 2.45, 1.62, 2, 0.46, white)
  front.face('flat', spandrel, L * 0.68 - 1.24, floor + 4.66, 2.48, 1.04, 0.45)
  windowPane(front, L * 0.68, floor + 5.75, 2.45, 1.56, 2, 0.46, white)
  // Ground floor: twin white paneled garage doors + dark recessed right entry
  for (const gx of [L * 0.06, L * 0.4]) {
    front.face('flat', white, gx, floor, 2.28, 2.08, 0.048)
    for (const gy of [floor + 0.48, floor + 0.96, floor + 1.44]) {
      front.face('flat', 0xc2c0b8, gx + 0.12, gy, 2.04, 0.04, 0.06)
    }
  }
  front.face('flat', darkEntry, L * 0.76, floor, 1.32, 2.1, 0.05)
}

function buildSage3Story(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  // Polygon has real front step: p[0]->p[1] (left wing, 2.75m) and p[2]->p[3] (right bay, 5.14m)
  const leftW = new Wall(b, ...p[0], ...p[1])
  const rightW = new Wall(b, ...p[2], ...p[3])
  const floor = b.at(...point(rightW, rightW.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const sage = 0xa2ae96
  const shade = 0x849078
  const white = 0xe8eae4
  const darkEntry = 0x1a1e1c

  shell(b, parts, p, lo, eave, sage, shade)
  // Overhanging flat eave cornice on right wing
  leftW.ledge(shade, leftW.len / 2, eave + 0.06, leftW.len + 0.1, 0.16, 0.24, 0.12)
  rightW.ledge(shade, rightW.len / 2, eave + 0.1, rightW.len + 0.24, 0.22, 0.56, 0.28)
  lot.top = Math.max(lot.top, eave + 0.24)
  if (!near) return

  // Left recessed wing windows (2nd & 3rd floor) + white garage door below
  windowPane(leftW, leftW.len * 0.52, floor + 3.0, 1.92, 1.56, 2, 0.06, white)
  windowPane(leftW, leftW.len * 0.52, floor + 5.75, 1.92, 1.52, 2, 0.06, white)
  leftW.face('flat', white, 0.24, floor, 2.24, 2.08, 0.048)
  for (const gy of [floor + 0.48, floor + 0.96, floor + 1.44]) {
    leftW.face('flat', 0xc4c6be, 0.36, gy, 2.0, 0.04, 0.06)
  }

  // Right projecting bay windows (2nd & 3rd floor) + second white garage door + dark entry right
  windowPane(rightW, rightW.len * 0.44, floor + 3.0, 2.28, 1.56, 2, 0.06, white)
  windowPane(rightW, rightW.len * 0.44, floor + 5.75, 2.28, 1.52, 2, 0.06, white)
  rightW.face('flat', white, 0.22, floor, 2.38, 2.08, 0.048)
  for (const gy of [floor + 0.48, floor + 0.96, floor + 1.44]) {
    rightW.face('flat', 0xc4c6be, 0.34, gy, 2.14, 0.04, 0.06)
  }
  rightW.face('flat', darkEntry, 3.08, floor, 1.62, 2.1, 0.05)
}

function buildSlateArch3Story(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const front = new Wall(b, ...p[8], ...p[9])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const slate = 0x708090
  const shade = 0x566472
  const white = 0xe8ecef
  const darkEntry = 0x161a1e

  shell(b, parts, p, lo, eave, slate, shade)
  const L = front.len
  const bayH = eave - (floor + 2.48)
  const rx = L * 0.68
  // Projecting right bay with curved arched crest parapet & white semicircular lunette
  front.ledge(slate, rx, floor + 2.48 + bayH / 2, L * 0.56, bayH, 0.44, 0.22)
  front.ledge(white, L * 0.2, eave + 0.08, L * 0.4, 0.16, 0.24, 0.12)
  front.ledge(slate, rx, eave + 0.24, L * 0.56, 0.48, 0.46, 0.23)
  front.ledge(slate, rx, eave + 0.56, L * 0.4, 0.28, 0.46, 0.23)
  front.ledge(slate, rx, eave + 0.78, L * 0.24, 0.2, 0.46, 0.23)
  front.face('flat', white, rx - 0.96, eave - 0.08, 1.92, 0.42, 0.46)
  // Crisp white belt course between 2nd & 3rd floor
  front.ledge(white, L / 2, floor + 5.18, L + 0.12, 0.14, 0.48, 0.24)
  lot.top = Math.max(lot.top, eave + 0.92)
  if (!near) return

  // Left & right 2nd/3rd floor crisp white-trimmed windows
  windowPane(front, L * 0.22, floor + 3.0, 1.88, 1.56, 2, 0.06, white)
  windowPane(front, L * 0.22, floor + 5.75, 1.88, 1.52, 2, 0.06, white)
  windowPane(front, rx, floor + 3.0, 2.25, 1.58, 2, 0.46, white)
  windowPane(front, rx, floor + 5.75, 2.25, 1.52, 2, 0.46, white)
  // Ground floor: white garage door left, small side window center, dark entry right
  front.face('flat', white, L * 0.05, floor, 2.28, 2.08, 0.048)
  for (const gy of [floor + 0.48, floor + 0.96, floor + 1.44]) {
    front.face('flat', 0xc0c4c8, L * 0.05 + 0.12, gy, 2.04, 0.04, 0.06)
  }
  windowPane(front, L * 0.56, floor + 0.92, 1.68, 0.92, 2, 0.06, white)
  front.face('flat', darkEntry, L * 0.74, floor, 1.38, 2.1, 0.05)
}

function buildOliveOrangeWest(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const front = new Wall(b, ...p[0], ...p[1])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const olive = 0x9ea284
  const shade = 0x808468
  const orange = 0xc46834
  const white = 0xe8e8e0

  shell(b, parts, p, lo, eave, olive, shade)
  const L = front.len
  // Signature flat overhanging terracotta-orange fascia roof
  front.ledge(orange, L / 2, eave + 0.12, L + 0.36, 0.28, 0.72, 0.36)
  // Twin projecting upper window boxes
  front.ledge(olive, L * 0.24, floor + 3.9, 2.85, 2.08, 0.54, 0.27)
  front.ledge(olive, L * 0.72, floor + 3.9, 3.05, 2.08, 0.54, 0.27)
  lot.top = Math.max(lot.top, eave + 0.3)
  if (!near) return

  // Upper brown/orange-trimmed windows on both projecting boxes
  windowPane(front, L * 0.24, floor + 3.45, 2.12, 1.24, 2, 0.56, orange)
  windowPane(front, L * 0.72, floor + 3.45, 2.42, 1.24, 2, 0.56, orange)
  // Ground floor: small high left window + wide dark right window
  windowPane(front, L * 0.24, floor + 1.88, 1.12, 0.62, 2, 0.06, white)
  windowPane(front, L * 0.72, floor + 1.05, 2.48, 1.28, 2, 0.06, white)
}

function buildOliveOrangeEast(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  const front = new Wall(b, ...p[8], ...p[9])
  const floor = b.at(...point(front, front.len / 2, 0))
  const lo = Math.min(lot.base - 0.6, floor - 0.4)
  const eave = lot.top
  const olive = 0x9ea284
  const shade = 0x808468
  const orange = 0xc46834
  const white = 0xe8e8e0

  shell(b, parts, p, lo, eave, olive, shade)
  const L = front.len
  // Matching flat overhanging terracotta-orange fascia roof
  front.ledge(orange, L / 2, eave + 0.12, L + 0.36, 0.28, 0.72, 0.36)
  lot.top = Math.max(lot.top, eave + 0.3)
  if (!near) return

  // Asymmetric window grid matching photo: wide left windows, compact right horizontal windows
  windowPane(front, L * 0.24, floor + 3.45, 2.55, 1.32, 2, 0.06, orange)
  windowPane(front, L * 0.24, floor + 1.05, 2.55, 1.32, 2, 0.06, white)
  windowPane(front, L * 0.78, floor + 3.65, 1.32, 0.72, 2, 0.06, orange)
  windowPane(front, L * 0.78, floor + 1.35, 1.32, 0.68, 2, 0.06, white)
}

export function sunsetBatch04000(b: Batch, lot: Building, near: boolean) {
  const meta = lots.get(lot.id)
  if (!meta || lot.p[0][0] !== meta.anchor || lot.p.length !== meta.count) return
  const parts: Part[] = []
  if (lot.id === cream3Story04000) buildCream3Story(b, lot, parts, near)
  else if (lot.id === sage3Story04000) buildSage3Story(b, lot, parts, near)
  else if (lot.id === slateArch3Story04000) buildSlateArch3Story(b, lot, parts, near)
  else if (lot.id === oliveOrangeWest04000) buildOliveOrangeWest(b, lot, parts, near)
  else if (lot.id === oliveOrangeEast04000) buildOliveOrangeEast(b, lot, parts, near)
  lot.top = Math.max(lot.top, ...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
