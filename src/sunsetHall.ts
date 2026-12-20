import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shrub, volume } from './houseDetails'
import { block, sign, type Site } from './marquee'
import { measuredHeight, recordProfile } from './surveyLevels'

// Transverse section fitted to 2023 USGS returns over Sunset Playground.
// Work west across the vault from 28th Avenue. The south end faces the court.
function gym(s: Site) {
  const { w, near, parts } = s
  const cream = 0xd5c1a6, steel = 0x55554c, green = 0x7b928b
  const arch = (x: number) => 95.45 - 14.634 + Math.sqrt(14.634 ** 2 - (x - 12.4) ** 2)
  const south = -39.55, north = -0.35
  const n = near ? 36 : 18
  for (let i = 0; i < n; i++) {
    const l = -0.65 + 26.1 * i / n, r = -0.65 + 26.1 * (i + 1) / n
    const a = arch(l), b = arch(r)
    parts.push(volume(w, (l + r) / 2, (north + south) / 2, r - l, north - south, 81, Math.max(a, b)))
    w.b.quad('flat', green, w.pt(l, a, north), w.pt(r, b, north), w.pt(r, b, south), w.pt(l, a, south))
    for (const v of [north, south]) {
      const [x, y] = v === north ? [l, r] : [r, l]
      w.b.quad('flat', cream, w.pt(x, 81, v), w.pt(y, 81, v), w.pt(y, arch(y), v), w.pt(x, arch(x), v))
      w.b.rod(0x526961, w.pt(l, a, v), w.pt(r, b, v), 0.23)
    }
    if (near) {
      for (let v = south + 0.7; v < north; v += 0.7)
        w.b.quad('flat', 0x526b66, w.pt(l, a + 0.02, v), w.pt(r, b + 0.02, v),
          w.pt(r, b + 0.02, v - 0.045), w.pt(l, a + 0.02, v - 0.045))
    }
  }
  for (const u of [-0.65, 25.45]) {
    const h = arch(u)
    w.ledge(cream, u, (81 + h) / 2, 0.1, h - 81, north - south, (north + south) / 2)
    w.ledge(0x536461, u, h, 0.23, 0.15, north - south, (north + south) / 2)
  }
  block(s, 25.45, 27, -39, -3, 81, 86.45, cream)
  block(s, 6.9, 20.4, -48.2, south, 81, 87.36, cream)
  w.ledge(0x9f9582, 11.6, 87.38, 18.8, 0.2, 2, south - 1)
  w.ledge(0x9f9582, 13.65, 87.4, 14, 0.16, 8, -44.5)
  w.ledge(0x383633, 4.35, 84.6, 1.9, 2.8, 0.13, south)
  // The tall panes step down on each side of the arched end.
  for (let j = -2; j <= 2; j++) {
    const u = 12.4 + j * 3.18
    const high = arch(u + Math.sign(j || 1) * 1.6) - 0.52
    w.ledge(0xc7c0ae, u, (high + 88) / 2, 3.16, high - 88, 0.06, south)
    for (const y of [88, high]) w.ledge(steel, u, y, 3.21, 0.09, 0.12, south)
    if (!near) continue
    for (let k = -2; k <= 2; k++)
      w.ledge(steel, u + k * 0.795, (high + 88) / 2, Math.abs(k) === 2 ? 0.1 : 0.045, high - 88, 0.13, south)
    for (let y = 88.83; y < high - 0.1; y += 0.83)
      w.ledge(steel, u, y, 3.2, 0.045, 0.11, south)
  }
  if (!near) return
  for (const u of [3.94, 4.76]) w.ledge(0x233539, u, 84.8, 0.73, 2.1, 0.08, south - 0.08)
  w.ledge(0x446889, 2.71, 85.32, 0.42, 0.45, 0.08, south - 0.06)
  w.ledge(0xd9d2bc, 4.65, 85.09, 0.29, 0.36, 0.052, south - 0.15)
  w.ledge(0x648588, -0.73, 84.72, 0.1, 2.64, 1.2, -38.1)
  w.ledge(steel, -0.74, 84.72, 0.12, 2.64, 1.84, -33.8)
  for (const v of [-34.23, -33.37]) w.ledge(0x948679, -0.81, 84.7, 0.08, 2.57, 0.78, v)
  w.ledge(0x857868, -0.74, 84.66, 0.11, 2.48, 2.55, -27.3)
  for (let i = -6; i <= 6; i++) w.ledge(0x675e55, -0.81, 84.66, 0.08, 2.48, 0.05, -27.3 + i * 0.19)
  for (let i = 0; i < 5; i++) {
    const v = -40.54 - 1.66 * i
    w.ledge(steel, 6.88, 86.72, 0.11, 0.61, 1.66, v)
    w.ledge(0xa9a997, 6.8, 86.72, 0.04, 0.47, 1.53, v)
  }
  for (let i = 0; i < 8; i++) {
    const u = 7.79 + 1.66 * i
    w.ledge(steel, u, 86.72, 1.66, 0.61, 0.11, -48.2)
    w.ledge(0xa9a997, u, 86.72, 1.53, 0.47, 0.04, -48.28)
  }
  for (const [start, end] of [[-84, -46], [-39, -0.4]]) {
    const count = Math.ceil((end - start) / 3.2)
    for (let k = 0; k < count; k++) {
      const a = start + k * (end - start) / count, b = a + (end - start) / count
      const y = w.b.at(...point(w, -4.3, a)), z = w.b.at(...point(w, -4.3, b))
      const post = (v: number, base: number) => w.ledge(0x393b35, -4.3, base + 1.92, 0.083, 4.15, 0.083, v)
      post(a, y)
      if (k === count - 1) post(b, z)
      w.b.quad('chainLink', 0xffffff, w.pt(-4.3, y + 0.12, a), w.pt(-4.3, z + 0.12, b),
        w.pt(-4.3, z + 3.95, b), w.pt(-4.3, y + 3.95, a), [0, 0, Math.round((b - a) / 0.14), 27])
      for (const h of [0.2, 1.2, 2.2, 3.2, 3.95])
        w.b.rod(0x404137, w.pt(-4.3, y + h, a), w.pt(-4.3, z + h, b), h > 3.9 ? 0.059 : 0.023)
      parts.push(volume(w, -4.3, (a + b) / 2, 0.1, b - a, Math.min(y, z) - 0.2, Math.max(y, z) + 4))
    }
  }
}

// Noriega runs east along the long side. The mapped outline follows
// the canopy, with a recessed wall and a second return on the corner.
function bank(s: Site) {
  const { w, near, parts } = s
  const stucco = 0xd3c6a8, trim = 0xb75f37, brick = 0x9d5037, mullion = 0x38332d
  const roof = 0x9d9b90
  block(s, 5.2, 42.1, -16.6, -2.9, 93, 102.55, stucco)
  block(s, 25.6, 42.1, -25.7, -16.6, 93, 102.55, stucco)
  // Separate soffit and columns leave the arcade open to walkers.
  for (const [l, back, front] of [[5, -16.6, 0.12], [25.5, -25.7, -16.6]]) {
    w.ledge(trim, (l + 45) / 2, 102.15, 45 - l, 1, front - back, (front + back) / 2)
    w.ledge(roof, (l + 45) / 2, 102.65, 44.6 - l, 0.036, front - back - 0.36, (front + back) / 2)
    parts.push(volume(w, (l + 45) / 2, (front + back) / 2, 45 - l, front - back, 101.65, 102.65))
  }
  const high = 105.06, eave = 102.65
  const ring = (l: number, r: number, back: number, front: number, h: number) =>
    [w.pt(l, h, front), w.pt(r, h, front), w.pt(r, h, back), w.pt(l, h, back)] as const
  const lower = ring(10.4, 36, -9.4, -0.7, eave), upper = ring(12, 34.4, -7.8, -2.3, high)
  w.b.quad('flat', roof, ...upper)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    w.b.quad('flat', i === 0 ? trim : roof, lower[i], lower[j], upper[j], upper[i])
  }
  for (let i = 0; i < 6; i++) {
    const inset = i * 1.6 / 6
    parts.push(volume(w, 23.2, -5.05, 25.6 - inset * 2, 8.7 - inset * 2, eave, eave + (high - eave) * (i + 1) / 6))
  }
  block(s, 15, 19, -9, -4, eave, 105.72, 0xa4a095)
  if (near) for (let u = 12; u < 34.4; u += 0.46)
    w.b.rod(0x934728, w.pt(u, eave, -0.69), w.pt(u, high, -2.29), 0.047)
  const arcade = (face: Wall, count: number, span: number) => {
    for (let i = 0; i <= count; i++) {
      const u = i * span
      face.ledge(stucco, u, 97.33, 0.72, 8.66, 0.8, -0.54)
      parts.push(volume(face, u, -0.54, 0.72, 0.8, 93, 101.66))
      if (near) for (const side of [-1, 1])
        face.ledge(0xe7ddc9, u + side * 0.29, 97.33, 0.11, 8.66, 0.13, -0.11)
      if (i === count) continue
      const glazed = i < 2 || i === count - 1
      face.ledge(brick, u + span / 2, 98.75, span, 1.49, 1.93, -1.91)
      face.face('flat', 0x243338, u, 94.62, span, 3.4, -2.87)
      if (glazed) face.face('flat', 0x354145, u, 99.44, span, 2.24, -2.87)
      if (!near) continue
      for (let j = 0; j <= 7; j++) {
        const x = u + span * j / 7
        face.ledge(mullion, x, 96.3, 0.07, 3.44, 0.11, -2.82)
        if (glazed) face.ledge(mullion, x, 100.55, 0.07, 2.2, 0.11, -2.82)
        if (j === 7) continue
        if (count === 5 && i > 0 && i < 4) {
          shrub(face, x + 0.54, 0.13, 1.05)
          if (i >= 2 && j % 2 === 0) {
            face.face('flat', 0xeee8d9, x + 0.19, 95.94, 0.73, 1.17, -2.79)
            face.face('flat', 0x23608a, x + 0.22, 96.08, 0.67, 1, -2.77)
          }
        }
      }
      face.ledge(mullion, u + span / 2, 97.39, span, 0.1, 0.11, -2.82)
      if (count === 5 && i === 4) for (const side of [-1, 1]) {
        face.ledge(0x496165, u + span / 2 + side * span / 14, 96.24, span / 7 - 0.11, 2.21, 0.12, -2.79)
        face.ledge(0xc6c3b1, u + span / 2 + side * 0.15, 96.2, 0.048, 0.48, 0.07, -2.67)
      }
    }
    const mid = count === 5 ? 18.5 : 10.6
    face.ledge(0x1b5e8c, mid, 102.21, 6.34, 1, 0.31, 0.22)
    sign(s, face, 'bank-' + count, mid, 101.73, 6.3, 0.96, 0.39, ['citibank'], '#fff', '#226fa2')
  }
  arcade(panel(w, 6, 44, 0), 5, 7.6)
  arcade(new Wall(w.b, ...point(w, 45, -2.9), ...point(w, 45, -25.7)), 3, 7.6)
}

export function sunsetHall(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  if (lot.id !== '0002372' && lot.id !== '0002796') return
  if (measuredHeight(lot) === undefined) return
  const i = lot.id === '0002372' ? 0 : 2
  const s: Site = { w: new Wall(b, ...lot.p[i], ...lot.p[i + 1]), lot, parts: [], near, owned }
  if (i === 0) gym(s)
  else bank(s)
  return recordProfile(lot, s.parts)
}
