import { volume } from './houseDetails'
import type { Site } from './marquee'

export function parked(s: Site, u: number, v: number, y: number, color: number) {
  const { w, parts } = s
  const glass = 0x2e383d
  w.ledge(color, u, y + 0.56, 1.83, 0.69, 4.35, v)
  w.ledge(glass, u, y + 1.1, 1.69, 0.54, 2.76, v - 0.06)
  w.ledge(color, u, y + 1.4, 1.68, 0.085, 2.46, v - 0.05)
  parts.push(volume(w, u, v, 1.83, 4.35, y + 0.15, y + 1.44))
  if (!s.near) return
  for (const side of [-1, 1]) {
    for (const d of [-1.34, 1.34]) {
      w.b.rod(0x242320, w.pt(u + 0.75 * side, y + 0.31, v + d), w.pt(u + 0.96 * side, y + 0.31, v + d), 0.63)
      w.b.rod(0xaca9a3, w.pt(u + 0.96 * side, y + 0.31, v + d), w.pt(u + 0.98 * side, y + 0.31, v + d), 0.35)
    }
    w.ledge(color, u + 0.85 * side, y + 1.13, 0.055, 0.51, 0.1, v)
    w.ledge(0xb42d25, u + side * 0.68, y + 0.73, 0.43, 0.19, 0.09, v + 2.17)
    w.ledge(0xf2e8c8, u + side * 0.66, y + 0.69, 0.47, 0.2, 0.09, v - 2.17)
  }
  w.ledge(0xe1e0d8, u, y + 0.53, 0.37, 0.18, 0.08, v + 2.17)
}
