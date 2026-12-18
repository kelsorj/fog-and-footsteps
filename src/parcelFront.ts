import type { Wall } from './geometry'

// Single-parcel fallback for an unphotographed ground floor. Leave
// landmarks, covered walls, upper floors and neighboring uses intact.
export function parcelFront(w: Wall, use: number, edge: number, floor: number, height: number) {
  if (use >>> 8 !== edge || !use || height < 2.4 || w.len < 3.5) return false
  const kind = use & 255
  const industrial = kind === 4 || kind === 9,
    shop = kind === 2 || kind === 3
  const lintel = Math.min(height - 0.24, industrial ? 4 : 3.4)
  const width = w.len
  const count = Math.max(1, Math.min(22, Math.round(width / (industrial ? 5.5 : 4.4))))
  const step = width / count
  const trim = industrial ? 0x777776 : shop ? 0x3c494a : 0x636264
  const pitch = w.pt(step / 2, 0)
  const end = w.pt(width - step / 2, 0)
  // Split openings at a change in grade instead of making a single
  // portal that floats downhill or disappears into the sidewalk.
  const slope = Math.abs(w.b.at(pitch[0], pitch[2]) - w.b.at(end[0], end[2]))
  if (slope > height * 0.6) return false
  for (let i = 0; i < count; i++) {
    const u = i * step,
      mid = u + step / 2
    const [x, , z] = w.pt(mid, 0)
    const y = w.b.at(x, z) + 0.03
    const h = Math.min(lintel, height + floor - y - 0.18)
    if (h < 2.16) continue
    const opening = step - 0.42
    w.ledge(trim, mid, y + h - 0.11, step, 0.18, 0.18, 0.13)
    if (industrial) {
      w.ledge(0x4c4f50, mid, y + h * 0.44, opening, h * 0.94, 0.14, 0.13)
      for (let j = 0; j < 9; j++)
        w.face(
          'flat',
          j === 6 ? 0x3e535e : 0x92918d,
          u + 0.25,
          y + h * j * 0.099,
          opening - 0.08,
          h * 0.092,
          0.205,
        )
      continue
    }
    const entry = i === Math.floor(count / 2)
    const sill = entry ? -0.1 : shop ? 0.32 : 0.72
    w.ledge(trim, mid, y + (sill + h - 0.32) / 2, opening, h - 0.32 - sill, 0.14, 0.11)
    w.face('flat', 0x253942, u + 0.26, y + sill, opening - 0.1, h - 0.38 - sill, 0.195)
    w.face('flat', 0x536c78, u + 0.26, y + h - 0.85, opening - 0.1, 0.44, 0.2)
    const panes = Math.max(2, Math.round(step / 1.4))
    for (let k = 1; k < panes; k++)
      w.ledge(
        trim,
        u + 0.21 + (k * opening) / panes,
        y + (sill + h - 0.32) / 2,
        0.05,
        h - 0.32 - sill,
        0.08,
        0.22,
      )
    if (entry) {
      for (const sign of [-1, 1]) {
        w.ledge(0xa4a09a, mid + sign * 0.77, y + 1.04, 0.06, 2.21, 0.1, 0.24)
        w.ledge(0xc8baa1, mid + sign * 0.1, y + 1.04, 0.047, 0.4, 0.07, 0.27)
      }
    }
    if (shop) w.ledge(0x526461, mid, y + h - 0.53, opening + 0.15, 0.25, 0.69, 0.39)
  }
  return true
}
