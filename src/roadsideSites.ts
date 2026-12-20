import { Wall, type Batch, type Building } from './geometry'
import { point, volume, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

// Keep the survey IDs in the source tiles for future comparisons. Remove
// only the confirmed false building footprints from the streamed scene.
export function clearStreetLot({ id, p }: Building) {
  // The scan follows tree crowns beside the Oxford Street basketball court.
  if (id === '0162981' && p.length === 12 && p[0][0] === -2021.87) return true
  return (id === '0167994' && p.length === 5 && p[0][0] === -7641.56) || // 31st
    (id === '0169087' && p.length === 4 && p[0][0] === -405.01) || // Hampshire
    (id === '0168938' && p.length === 4 && p[0][0] === -5261.6) // De Wolf
}

export function roadsideCover(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot
  const bus = id === '0173184' && p[0]?.[0] === -743.02
  if (p.length !== 4 || (!bus && !(id === '0175110' && p[0][0] === -1158.54))) return
  const w = bus ? new Wall(b, ...p[1], ...p[2]) : new Wall(b, ...p[0], ...p[1])
  const parts: Part[] = []
  const box = (tint: number, u: number, v: number, width: number, depth: number, bottom: number, top: number) => {
    w.ledge(tint, u, (bottom + top) / 2, width, top - bottom, depth, v)
    parts.push(volume(w, u, v, width, depth, bottom, top))
  }
  if (bus) {
    // The old footprint spills over the south curb of Cesar Chavez.
    // Recess the bench against the back so the boarding side stays clear.
    const mid = w.len / 2, y = b.at(...point(w, mid, -3.55)), dark = 0x353837
    box(dark, mid, -3.62, w.len, 1.47, y + 2.55, y + 2.72)
    for (const u of [0.17, 2.85, 4.53]) box(dark, u, -4.22, 0.1, 0.12, y - 0.28, y + 2.56)
    box(dark, 3.68, -4.22, 1.62, 0.17, y + 0.24, y + 2.54)
    box(0x777773, 1.53, -4.01, 2.4, 0.45, y + 0.36, y + 0.48)
    if (near) {
      w.face('flat', 0xb8b6a6, 2.95, y + 0.62, 1.45, 1.64, -4.12)
      w.face('flat', 0x36424c, 3.02, y + 0.69, 1.31, 1.46, -4.11)
      w.ledge(0xaca798, mid, y + 2.55, 4.3, 0.08, 0.74, -3.52)
      for (const u of [0.48, 2.45]) w.ledge(dark, u, y + 0.14, 0.09, 0.52, 0.22, -4)
    }
  } else {
    // Van Ness. Connect a barrel awning to the actual recessed entrance.
    const y = b.at(...point(w, 2, -0.79)), brown = 0x715343
    for (const u of [0.24, w.len - 0.24]) box(0x574433, u, -0.76, 0.09, 0.09, y - 0.16, y + 2.58)
    for (const u of [0.11, w.len - 0.11]) box(brown, u, 0.72, 0.22, 3.49, y + 2.43, y + 2.86)
    const n = near ? 16 : 8
    const arch = (i: number) => y + 2.79 + Math.sin(Math.PI * i / n) * 0.88
    for (let i = 0; i < n; i++) {
      const l = w.len * i / n, r = w.len * (i + 1) / n
      b.quad('flat', brown, w.pt(l, arch(i), 2.46), w.pt(r, arch(i + 1), 2.46),
        w.pt(r, arch(i + 1), -1.02), w.pt(l, arch(i), -1.02))
      b.quad('flat', 0x946f57, w.pt(r, y + 2.49, -1.02), w.pt(l, y + 2.49, -1.02),
        w.pt(l, arch(i), -1.02), w.pt(r, arch(i + 1), -1.02))
    }
    box(0x513c33, w.len / 2, 0.72, w.len, 3.48, y + 2.47, y + 2.58)
    parts.push(volume(w, w.len / 2, 0.72, w.len, 3.48, y + 2.58, y + 3.67))
    // Frame the entrance at the end of the canopy, in front of the
    // automatic window grid on the adjoining Van Ness elevation.
    const mid = w.len / 2
    box(0xb7a994, mid, 2.23, 4.18, 0.35, y - 0.27, y + 4)
    w.ledge(0x372f2a, mid, y + 1.22, 2.95, 2.82, 0.24, 1.96)
    for (const side of [-1, 1]) {
      w.ledge(0x273439, mid + side * 0.69, y + 1.26, 1.27, 2.21, 0.1, 1.8)
      w.ledge(0xd2c4ac, mid + side * 1.78, y + 1.86, 0.4, 4.18, 0.42, 2.02)
      if (near) w.ledge(0xbaa47a, mid + side * 0.16, y + 1.15, 0.043, 0.54, 0.084, 1.72)
    }
  }
  return recordProfile(lot, parts)
}
