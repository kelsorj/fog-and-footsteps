// East Van Ness below Broadway, Mapillary 110715071768638, 851686159207256
// and 223027236417289. The steep paired gables end at the front roof break.
import { type Batch, type Building, type Point, Wall } from './geometry'
import { panel, point, ridge, shell, volume, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

export function vanNessGables(b: Batch, lot: Building, near: boolean): Part[] | undefined {
  const p = lot.p
  if (lot.id !== '0013595' || p.length !== 10 || p[0][0] !== -1156.43 || p[1][1] !== -551.73) return
  const parts: Part[] = []
  const left: Point = [-1155, -560.85], right: Point = [-1155, -551.46]
  const w = new Wall(b, ...left, ...right)
  const brick = 0x624238, slate = 0x47464a, trim = 0x28272a, sand = 0xb7a58c
  const a = 4.04, c = 5.56, depth = 1.02
  const entry = panel(w, a, c, -depth)
  const street = b.at(...point(w, (a + c) / 2, 0.05))
  // Above the low masonry walls the two sunshades extend out over the
  // walk. Only the actual planters and walls obstruct a pedestrian.
  shell(b, parts, [left, point(w, a, 0), point(w, a, -depth), point(w, c, -depth),
    point(w, c, 0), right, ...p.slice(2)], lot.base - 2, 52.38, brick)
  shell(b, parts, [left, right, ...p.slice(2)], 52.38, 56.28, slate)
  w.ledge(trim, 4.7, 52.41, 9.43, 0.16, 0.35, 0.1)
  w.ledge(trim, 4.8, 52.36, c - a, 0.06, depth, -depth / 2)
  for (const [l, r] of [[0.04, 4.94], [5.08, 9.34]]) {
    const u = (l + r) / 2
    ridge(w, l, r, 56.28, 59.65, 2.38, 0x534943, slate, false, 0.36)
    parts.push(volume(w, u, -1.01, r - l, 2.74, 56.28, 59.65))
    const span = r - l - 0.77
    const i = u - span / 2, j = u + span / 2
    const foot = b.at(...point(w, u, 0.32))
    const box = volume(w, u, 0.17, 2.8, 0.34, lot.base - 1, foot + 0.39)
    shell(b, parts, box.p, box.base, box.top, brick, 0x493b31)
    b.quad('flat', sand, w.pt(i, 56.05, 0.1), w.pt(i, 54.34, 0.71),
      w.pt(j, 54.34, 0.71), w.pt(j, 56.05, 0.1))
    w.face('flat', sand, i, 54.23, span, 0.13, 0.71)
    if (!near) continue
    for (const edge of [l, r]) {
      b.rod(trim, w.pt(edge, 56.26, 0.42), w.pt(u, 59.66, 0.42), 0.23, 'matte', 'box')
      w.ledge(trim, edge, 54.39, 0.13, 3.8, 0.12)
    }
    windowPane(w, u, 53.18, span - 0.28, 2.42, 3, 0, trim)
    for (const y of [52.61, 53.11, 56.14, 56.92, 57.7]) {
      const width = Math.min(span, (59.48 - y) * 1.33)
      w.ledge(trim, u, y, width, 0.062, 0.1)
    }
    for (let k = 0; k < 10; k++) {
      w.face('flat', 0x4c3430, u - 1.69, 52.23 - k * 0.21, 3.38, 0.014, 0.01)
      b.solid('crown', [0x465533, 0x334025, 0x5d633d][k % 3],
        ...w.pt(u - 1.23 + k * 0.27, box.top + 0.13, 0.19), 0.33, 0.35, 0.29)
    }
    windowPane(w, u, 50.95, 1.18, 0.92, 1, 0, trim)
    for (let k = -2; k <= 2; k++) w.ledge(trim, u + k * 0.17, 51.41, 0.026, 0.87, 0.045, 0.065)
  }
  if (near) {
    entry.face('flat', trim, 0, street - 0.25, entry.len, 52.36 - street + 0.25, 0.01)
    windowPane(entry, entry.len / 2, street, 1.12, 2.18, 1, 0, 0x302824)
    entry.ledge(sand, 1.15, street + 1.03, 0.04, 0.32, 0.09, 0.09)
    w.ledge(0xd4b37c, 5.86, 52.13, 0.44, 0.21, 0.13, 0.08)
  }
  return recordProfile(lot, parts)
}
