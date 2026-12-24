// Van Ness east sidewalk, between Broadway and Pacific. Mapillary
// 174800938560953, 456682053314959 and 3225370487778150, June 2022.
import { type Batch, type Building, type Point, Wall } from './geometry'
import { bay, panel, point, railing, shell, windowPane, type Part } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const cream = 0xe1d2bd, sand = 0xd2af8b, clay = 0x955c45, wood = 0x533933

export function vanNessMid(b: Batch, lot: Building, near: boolean, access?: Access): Part[] | undefined {
  const p = lot.p
  if (lot.id !== '0007417' || p.length !== 38 || p[25][0] !== -1156.83 || p[26][1] !== -537.58) return

  // The tile edge sat 1.8 m out on the walk. USGS 2023 low returns
  // cluster at -1155.02, with upper bays reaching -1155.94.
  const left: Point = [-1155.02, -551.42], right: Point = [-1155.02, -537.58]
  const back = [...p.slice(27), ...p.slice(0, 25)]
  const w = new Wall(b, ...left, ...right)
  const a = 6.66, c = 9.42, depth = 1.93, mid = (a + c) / 2
  const door = panel(w, a, c, -depth)
  const foot = b.at(...point(w, mid, 0.05)) - 0.04, floor = foot + 1.03
  const lintel = 54.26, roof = 64.8
  const parts: Part[] = []
  shell(b, parts, [left, point(w, a, 0), point(w, a, -depth), point(w, c, -depth),
    point(w, c, 0), right, ...back], lot.base - 2, lintel, cream)
  shell(b, parts, [left, right, ...back], lintel, roof, sand)
  w.ledge(cream, mid, lintel, c - a, 0.045, depth, -depth / 2)
  portalSteps(door, floor, depth, near, access, [], 0x817971, foot)

  // The high center parapet is behind the projecting cornice.
  w.ledge(sand, 6.92, 65.5, w.len, 1.42, 0.22, -0.11)
  w.ledge(sand, 6.92, 66.42, 4.1, 0.46, 0.22, -0.11)
  w.ledge(clay, 6.92, 64.58, w.len + 0.25, 0.22, 1.15, 0.53)
  w.ledge(wood, 6.92, 64.47, w.len + 0.26, 0.08, 1.18, 0.53)
  for (const u of [1.82, 12.02]) {
    const faces = bay(w, [
      [u - 1.75, -0.02], [u - 0.68, 0.84], [u + 0.68, 0.84], [u + 1.75, -0.02],
    ], 54.81, roof, sand, parts)
    for (const f of faces) {
      for (const y of [54.87, 57.73, 60.78, 63.74]) f.ledge(clay, f.len / 2, y, f.len + 0.06, 0.15, 0.21)
      if (!near) continue
      for (const y of [55.36, 58.36, 61.38]) {
        windowPane(f, f.len / 2, y, f.len - 0.16, 2.02, 1, 0, clay)
        f.face('flat', clay, 0.1, y - 0.43, f.len - 0.2, 0.33, 0.016)
        f.face('flat', sand, 0.16, y - 0.38, f.len - 0.32, 0.23, 0.022)
      }
    }
  }
  if (near) {
    for (const [l, r] of [[0, a], [c, w.len]]) {
      for (let i = 0; i < 14; i++) w.face('flat', 0xb5a693, l, 54.06 - i * 0.29, r - l, 0.02, 0.009)
      w.ledge(wood, (l + r) / 2, 52.24, r - l, 0.06, 0.09)
    }
    for (const u of [1.8, 4.9, 11.88]) windowPane(w, u, 52.25, 2.41, 1.92, 2, 0.02, wood)
    for (const u of [4.42, 11.34]) windowPane(w, u, 50.75, 0.85, 0.77, 2, 0.02, wood)
    w.face('flat', 0x382e2a, 0.73, 49.96, 0.96, 2.04, 0.03)
    for (const u of [1.1, 2.58, 11.26, 12.74]) w.ledge(clay, u, 54.58, 0.29, 0.49, 0.54, 0.24)

    // Shaded double entrance and low handrails inside the stair recess.
    door.face('flat', 0x352522, 0, floor - 0.15, door.len, lintel - floor + 0.15, 0.02)
    for (const u of [0.37, 1.01, 1.75, 2.39]) {
      door.face('flat', 0x66514a, u - 0.31, floor, 0.62, 2.17, 0.03)
      door.face('flat', 0x282a2c, u - 0.25, floor + 0.54, 0.5, 1.53, 0.04)
    }
    for (const u of [1.22, 1.54]) door.ledge(0xbd955a, u, floor + 1.06, 0.038, 0.29, 0.08, 0.072)
    for (const u of [0.09, door.len - 0.09]) b.rod(wood, door.pt(u, floor + 0.9), door.pt(u, foot + 0.94, depth), 0.05)
    w.ledge(clay, mid, 54.51, 4.16, 0.28, 0.52, 0.21)
    w.ledge(wood, mid, 54.7, 4.39, 0.09, 0.6, 0.24)
    for (let i = 0; i < 23; i++) w.ledge(clay, mid - 1.87 + i * 0.17, 54.37, 0.085, 0.13, 0.34, 0.26)

    // Paired windows flank the stacked fire escape. The USGS returns
    // put the three platforms at 55.5, 58.3 and 61.5 m.
    for (const y of [55.47, 58.36, 61.48]) {
      for (const u of [4.96, 8.88]) {
        windowPane(w, u, y - 0.09, 2.62, 2.04, 2, 0.02, clay)
        for (const dx of [-1.44, 1.44])
          b.rod(clay, w.pt(u, y + 2.35, 0.11), w.pt(u + dx, y + 2.03, 0.11), 0.13, 'matte', 'box')
      }
      windowPane(w, 6.92, y, 0.88, 2.08, 1, 0, wood)
      w.ledge(0x857260, 6.92, y, 4.17, 0.08, 1.12, 0.55)
      railing(w, 6.92, y, 4.17, 1.09, 0xb19778)
      for (const d of [0.43, 0.9]) b.rod(0xa68c6a, w.pt(6.25, y, d), w.pt(8.08, y + 3.02, d), 0.06)
      for (let i = 1; i < 14; i++) w.ledge(0xa68c6a, 6.25 + i * 0.131, y + i * 0.216, 0.14, 0.04, 0.46, 0.67)
    }
    for (let i = 0; i < 23; i++) w.ledge(clay, 0.25 + i * 0.605, 64.32, 0.13, 0.26, 0.9, 0.41)
  }
  return recordProfile(lot, parts)
}
