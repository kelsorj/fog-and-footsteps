import { Wall, type Batch, type Building, type Point } from './geometry'
import { shell, shrub, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

// NPS Aquatic Park Cultural Landscape Report, Bathhouse and Speaker Towers.
// Upper setbacks estimated from 2023 USGS returns, not the full ground outline.
const cream = 0xeee9dc, trim = 0xf9f6eb, frame = 0x455658, slate = 0x44645b
function deck(span: number, radius: number): Point[] {
  const p: Point[] = []
  for (const sign of [1, -1]) {
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI * i / 8
      p.push([-1029.8 + sign * (span / 2 - radius + radius * Math.sin(a)), -1778.3 + sign * radius * Math.cos(a)])
    }
  }
  return p
}

export function speaker(b: Batch, lot: Building, near: boolean) {
  // Replace each mapped tower on its own footprint, including across tile boundaries.
  const x = lot.p.reduce((sum, p) => sum + p[0], 0) / lot.p.length
  const z = lot.p.reduce((sum, p) => sum + p[1], 0) / lot.p.length
  const y = b.at(x, z)
  b.post(0x98948a, x, y - 0.6, z, 1.7, 2.1)
  b.post(cream, x, y + 1, z, 9.8, 0.83)
  for (const side of [-1, 1]) {
    b.rod(cream, [x, y + 6.4, z], [x + side * 1.08, y + 10.7, z], 0.43)
  }
  b.post(frame, x, y + 10.67, z, 1.45, 2.6)
  for (let i = 0; i <= 5; i++) b.post(cream, x, y + 10.6 + i * 0.29, z, 0.13, 2.95)
  if (!near) return
  const bed = new Wall(b, x, z, x + 1, z)
  for (let i = 0; i < 9; i++) {
    const a = i * Math.PI / 8
    shrub(bed, 2.25 * Math.cos(a), -1.9 * Math.sin(a), 0.69)
    if (i % 2 === 0) shrub(bed, 1.42 * Math.cos(a), -1.34 * Math.sin(a), 1.8)
  }
}

export function aquaticPark(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const street = b.at(-1029.8, -1767.9)
  const first = Math.max(15, street + 5.6)
  const rings = [lot.p, deck(44, 6.52), deck(16.4, 4.54)]
  const heights = [street, first, first + 4.15, first + 7.92]
  rings.forEach((p, k) => {
    const y = heights[k], top = heights[k + 1]
    shell(b, parts, p, k ? y - 0.08 : lot.base - 4, top, cream, 0xbdb8ac)
    for (let i = 0; i < p.length; i++) {
      const w = new Wall(b, ...p[i], ...p[(i + 1) % p.length])
      const width = w.len, center = width / 2
      w.ledge(trim, center, top - 0.19, width + 0.13, 0.38, 0.38)
      if (k < 2) {
        for (const h of near ? [0.44, 0.74, 1.04] : [1.04])
          w.ledge(frame, center, top + h, width, 0.057, 0.065)
        const posts = Math.ceil(width / 2.3)
        for (let j = 0; j < posts; j++) w.ledge(frame, width * j / posts, top + 0.52, 0.057, 1.04, 0.057)
      }
      if (k === 0 && (i === 0 || i >= 16)) continue
      const h = k ? 2.12 : 3.64
      const count = width > 12 ? Math.round(width / (k ? 6 : 5.2)) : 1
      const pitch = width / count
      for (let j = 0; j < count; j++) {
        const pad = width > 12 ? (k ? 0.23 : 0.69) : 0.088
        const u = j * pitch + pad, span = pitch - 2 * pad
        w.face('flat', frame, u, y + 0.94, span, h, 0.035)
        w.face('flat', 0x557280, u + 0.066, y + 1.01, span - 0.132, h - 0.14, 0.046)
        if (near) {
          const n = Math.ceil(span / 1.14)
          for (let m = 1; m < n; m++)
            w.face('flat', trim, u + span * m / n - 0.03, y + 0.94, 0.06, h, 0.06)
          for (const t of k ? [0.7] : [0.34, 0.72])
            w.face('flat', trim, u, y + 0.94 + h * t, span, 0.065, 0.064)
        }
        if (!k && i === 8)
          w.face('flat', frame, u, street - 3.82, span, 2.58, 0.04)
      }
    }
  })
  const entry = new Wall(b, -1036.04, -1768.37, -1023.74, -1768.39)
  entry.ledge(slate, 6.15, street + 2.35, 11.8, 4.9, 0.21, 0.11)
  entry.ledge(slate, 6.15, street + 4.85, 12.38, 0.55, 1.85, 0.84)
  for (const u of [3.35, 6.15, 8.95]) {
    entry.face('flat', 0x263f46, u - 1.26, street - 0.06, 2.52, 4.34, 0.226)
    entry.ledge(0xb09a70, u, street + 2.94, 2.52, 0.108, 0.1, 0.27)
    entry.ledge(0xb09a70, u, street + 1.48, 0.085, 2.96, 0.1, 0.27)
    if (near) for (const side of [-1, 1]) {
      for (let j = 0; j < 6; j++) {
        const pt = (i: number) => entry.pt(u + side * (0.09 + 0.29 * Math.sin(i * Math.PI / 6)),
          street + 1.26 + 0.29 * Math.cos(i * Math.PI / 6), 0.36)
        b.rod(0xd3ad65, pt(j), pt(j + 1), 0.043)
      }
    }
  }
  const top = heights[3]
  b.post(trim, -1029.8, top, -1778.3, 8.1, 0.19)
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) b.post(trim, -1029.8 + s * 4.1, top, -1778.3 + t * 2.4, 5.1, 0.115)
    const x = -1029.8 + s * 13.9
    b.post(cream, x, heights[2], -1778.3, 1.37, 1.25)
    b.post(frame, x, heights[2] + 1.35, -1778.3, 0.35, 1.32)
  }
  return recordProfile(lot, parts)
}
