import type { Wall } from './geometry'
import { type Part, point, slate, volume } from './houseDetails'

const red = 0xa82044
const trim = 0xf3f1e9
const dark = 0x2b2b32

export function priceSign(
  w: Wall,
  parts: Part[],
  x: number,
  z: number,
  top: number,
  color = red,
  tallHeader = false,
) {
  const y = w.b.at(...point(w, x, z))
  w.ledge(tallHeader ? trim : color, x - 0.84, (top + y) / 2 - 0.25, 0.46, top - y + 0.5, 0.46, z)
  w.ledge(color, x, top - 2, 2.14, 4, 0.46, z)
  parts.push(volume(w, x - 0.84, z, 0.46, 0.46, y - 0.5, top))
  parts.push(volume(w, x, z, 2.14, 0.46, top - 4, top))
  // Keep price rows abstract. The photographed prices are historical.
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++)
      w.ledge(trim, x + (j - 1) * s * 0.15, top - 0.27 - j * 0.19, 0.85, 0.12, 0.04, z + s * 0.24)
    for (let j = tallHeader ? 1 : 0; j < 4; j++) {
      const mid = top - 1.32 - j * 0.72 - (tallHeader ? 0.33 : 0)
      w.ledge(dark, x + 0.15, mid, 1.57, 0.58, 0.04, z + s * 0.24)
      for (let i = 0; i < 3; i++)
        w.ledge(j === 3 ? 0x65c786 : 0xf45658, x - 0.2 + 0.4 * i, mid, 0.25, 0.27, 0.03, z + s * 0.27)
    }
  }
}

export function fuelPump(w: Wall, x: number, y: number, v: number, near: boolean, color = red) {
  w.ledge(color, x, y + 0.64, 0.66, 0.94, 1.03, v)
  w.ledge(dark, x, y + 1.51, 0.62, 0.81, 1.03, v)
  w.ledge(color, x, y + 2, 0.76, 0.2, 1.22, v)
  if (!near) return
  for (const side of [-1, 1]) {
    w.ledge(trim, x + side * 0.32, y + 1.52, 0.04, 0.68, 0.84, v)
    w.ledge(slate, x + side * 0.35, y + 1.62, 0.03, 0.28, 0.53, v)
    const loop = w.pt(x + side * 0.34, y + 0.42, v + side * 0.77)
    w.b.rod(dark, w.pt(x, y + 1.98, v + side * 0.54), loop, 0.046)
    w.b.rod(dark, loop, w.pt(x + side * 0.35, y + 1.23, v + side * 0.38), 0.046)
  }
}
