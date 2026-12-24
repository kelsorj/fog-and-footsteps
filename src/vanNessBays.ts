// Van Ness east sidewalk, immediately south of Broadway. The old map
// traced upper projections through the sidewalk to grade. June 2022
// Mapillary 649985530247537, 114780457981555 and 1143349816555270
// show two flat bases, recessed steps and three raised bays per frontage.
import { type Batch, type Building, type Point, Wall } from './geometry'
import { bay, panel, point, railing, shell, windowPane, type Part } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

export function vanNessBays(b: Batch, lot: Building, near: boolean, access?: Access): Part[] | undefined {
  const corner = lot.id === '0012426',
    p = lot.p
  if (
    corner ? p.length !== 20 || p[10][0] !== -1157.25 : lot.id !== '0011786' || p.length !== 29 || p[1][0] !== -1157.52
  )
    return

  // Half-metre sections through USGS 2023 at 0.25–2.5 m above the
  // walk place the street wall near -1155 and the bays near -1156.1.
  const x = corner ? -1155.12 : -1155.01
  const front: Point = [x, corner ? -590.32 : -576.14],
    end: Point = [x, corner ? -576.14 : -562.33]
  const w = new Wall(b, ...front, ...end)
  const back: Point[] = corner ? [...p.slice(16), p[0], [-1135.44, -590.44]] : p.slice(11)
  const parts: Part[] = []
  const color = corner ? 0xa5aeae : 0xd7c9ba,
    trim = corner ? 0xf4eddf : 0x392e28
  const ledge = corner ? 52.05 : 51.88,
    roof = corner ? 58.91 : 58.44
  const mid = corner ? 7.23 : 6.88,
    half = corner ? 1.04 : 1.25,
    depth = corner ? 1.87 : 1.48
  const a = mid - half,
    c = mid + half,
    door = panel(w, a, c, -depth)
  const grade = b.at(...point(w, mid, 0.08)),
    floor = grade + (corner ? 1.08 : 0.42)
  const ceiling = floor + 2.48
  shell(
    b,
    parts,
    [front, point(w, a, 0), point(w, a, -depth), point(w, c, -depth), point(w, c, 0), end, ...back],
    lot.base - 2,
    ceiling,
    color,
  )
  shell(b, parts, [front, end, ...back], ceiling, roof, color)
  portalSteps(door, floor, depth, near, access, [], 0x888279, grade - 0.04)
  const lip = corner ? 59.41 : 58.86
  const centers = corner ? [1.96, 7.23, 12.11] : [2.88, 6.88, 11.04]
  for (const u of centers) {
    const reach = corner ? 0.96 : 1.07
    const faces = bay(
      w,
      [
        [u - 1.87, -0.03],
        [u - 1.03, reach],
        [u + 1.03, reach],
        [u + 1.87, -0.03],
      ],
      ledge,
      roof,
      color,
      parts,
    )
    for (const f of faces) {
      f.ledge(trim, f.len / 2, ledge + 0.08, f.len + 0.05, 0.16, 0.15)
      f.ledge(trim, f.len / 2, (roof + lip) / 2, f.len + 0.12, lip - roof, 0.46)
      if (near)
        for (const y of [ledge + 0.62, ledge + 3.74])
          windowPane(f, f.len / 2, y, f.len - 0.3, 2.08, f === faces[1] ? 2 : 1, 0, trim)
    }
  }
  w.ledge(trim, w.len / 2, (roof + lip) / 2, w.len, lip - roof, 0.34)
  if (corner) {
    // Preserve the shopfront around Broadway. 2025 Mapillary
    // 3101041806734789 and 692989357120570 show the three upper bays.
    const side = new Wall(b, ...back[back.length - 1], ...front)
    side.ledge(trim, side.len / 2, (roof + lip) / 2, side.len, lip - roof, 0.35)
    for (const center of [2.16, 9.84, 17.33]) {
      const faces = bay(
        side,
        [
          [center - 1.92, -0.02],
          [center - 1.15, 0.79],
          [center + 1.15, 0.79],
          [center + 1.92, -0.02],
        ],
        48.91,
        roof,
        color,
        parts,
      )
      for (const f of faces) {
        f.ledge(trim, f.len / 2, (roof + lip) / 2, f.len + 0.12, lip - roof, 0.35)
        f.ledge(trim, f.len / 2, 52.02, f.len, 0.11, 0.13)
        if (near)
          for (const y of [49.46, 52.67, 55.79])
            windowPane(f, f.len / 2, y, f.len - 0.23, 2.08, f === faces[1] ? 2 : 1, 0, trim)
      }
    }
    if (near) {
      side.face('flat', 0x514f4e, 0, lot.base - 1.8, side.len, 48.9 - lot.base + 1.8, 0.01)
      for (const u of [5.04, 7.02, 13.94])
        for (const y of [49.46, 52.67, 55.79]) windowPane(side, u, y, 1.33, 1.9, 2, 0, trim)
      side.ledge(trim, side.len / 2, 48.92, side.len, 0.12, 0.15)
      for (const [u, width, count] of [
        [1.65, 1.45, 1],
        [4.41, 2.87, 3],
        [8.7, 2.53, 2],
        [12.32, 2.25, 2],
        [17.1, 2.72, 3],
      ]) {
        const y = u === 8.7 ? 46.03 : 46.94
        side.face('flat', 0x302f31, u - width / 2, y, width, 48.6 - y, 0.03)
        for (let i = 0; i < count; i++)
          side.face(
            'flat',
            0x536067,
            u - width / 2 + (i * width) / count + 0.06,
            y + 0.07,
            width / count - 0.12,
            48.45 - y,
            0.056,
          )
      }
      // Keep the fabric hood overhead. Its two slender edge posts are
      // omitted until a sidewalk-scale placement is available.
      side.face('flat', 0x2d3556, 11.65, 49.01, 4.25, 0.62, 0.05)
      side.ledge(0x293053, 8.7, 48.86, 3.1, 0.17, 2.35, 1.17)
      side.ledge(0x293053, 8.7, 48.63, 3.1, 0.58, 0.07, 2.31)
      for (const u of [7.18, 10.22]) side.ledge(0x293053, u, 48.63, 0.07, 0.58, 2.32, 1.16)
      for (const y of [49.12, 52.46]) {
        side.ledge(0x56575a, 6.15, y, 4.26, 0.08, 1.22, 0.61)
        railing(side, 6.15, y, 4.26, 1.2, 0x606669)
      }
      for (const d of [0.81, 1.16]) b.rod(0x606669, side.pt(4.97, 49.12, d), side.pt(7.19, 52.46, d), 0.055)
      for (let i = 0; i < 14; i++) side.ledge(0x606669, 4.97 + i * 0.16, 49.12 + i * 0.239, 0.17, 0.04, 0.38, 0.99)
    }
  }
  if (near) {
    for (const [start, last] of [
      [0, a],
      [c, w.len],
    ]) {
      const sill = corner ? 48.73 : 49.49
      w.face('flat', corner ? 0x535554 : 0xc5beb5, start, lot.base - 1, last - start, sill - lot.base + 1, 0.009)
      w.ledge(trim, (start + last) / 2, ledge - 0.03, last - start, 0.14, 0.13)
      if (corner) w.ledge(trim, (start + last) / 2, sill, last - start, 0.09, 0.1)
    }
    for (const u of corner ? [1.9, 4.7, 9.51, 12.13] : [2.88, 11.1]) {
      const span = corner ? (u === 1.9 || u === 12.13 ? 2.43 : 1.48) : 3.22
      windowPane(w, u, corner ? 49.44 : 49.5, span, corner ? 1.92 : 2.12, span > 2 ? 3 : 2, 0, trim)
      if (corner && u !== 12.13) windowPane(w, u, 47.55, 1.24, 0.84, 2, 0, 0x424242)
    }
    if (corner)
      for (const u of [4.61, 9.66]) for (const y of [52.67, 55.79]) windowPane(w, u, y, 1.34, 2.08, 2, 0, trim)
    else {
      const sideFloor = b.at(...point(w, 0.58, 0)) - 0.13
      w.face('flat', 0x756c65, 0.06, sideFloor, 0.96, 2.38, 0.027)
      w.face('flat', 0xc2b7ac, 0.1, sideFloor, 0.88, 2.32, 0.037)
      for (let i = 0; i < 5; i++) w.face('flat', 0x958a81, 0.12, sideFloor + 0.32 + i * 0.42, 0.84, 0.024, 0.046)
      w.ledge(0x534d47, 0.86, sideFloor + 1.15, 0.06, 0.16, 0.1, 0.055)
    }

    // The arch surrounds the open recess, leaving the step run unobstructed.
    const rise = corner ? 0.96 : 0.27
    for (const u of [a, c]) {
      const foot = b.at(...point(w, u, 0)) - 0.23
      w.ledge(trim, u, (foot + ceiling - rise) / 2, 0.15, ceiling - rise - foot, 0.15)
    }
    const arc = (i: number) =>
      w.pt(mid + half * Math.cos((i * Math.PI) / 12), ceiling - rise + rise * Math.sin((i * Math.PI) / 12), 0.065)
    for (let i = 0; i < 12; i++) {
      const l = arc(i),
        r = arc(i + 1)
      b.quad('flat', color, r, l, [l[0], ceiling + 0.05, l[2]], [r[0], ceiling + 0.05, r[2]])
      b.rod(trim, l, r, corner ? 0.24 : 0.15, 'matte', 'box')
    }
    door.face('flat', 0x492d21, 0, floor - 0.16, door.len, 2.64, 0.02)
    for (let i = 0; i < 3; i++)
      door.face('flat', 0x343437, ((i + 0.1) * door.len) / 3, floor + 0.61, door.len * 0.26, 1.49, 0.04)
    for (const u of [door.len * 0.38, door.len * 0.62]) door.ledge(0xc6ac76, u, floor + 1.03, 0.035, 0.3, 0.05, 0.077)
    const exit = corner ? 9.65 : 8.91
    for (const y of [ledge + 0.4, ledge + 3.48]) {
      w.ledge(0x665f54, exit, y, 2.88, 0.09, 1.39, 0.69)
      railing(w, exit, y, 2.88, 1.35, trim)
    }
    for (const d of [1.04, 1.37])
      b.rod(trim, w.pt(exit - 0.91, ledge + 0.4, d), w.pt(exit + 0.91, ledge + 3.48, d), 0.06)
    for (let i = 0; i < 12; i++) w.ledge(trim, exit - 0.91 + i * 0.15, ledge + 0.4 + i * 0.255, 0.17, 0.04, 0.36, 1.21)
  }
  return recordProfile(lot, parts)
}
