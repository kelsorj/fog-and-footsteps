// East side of Bradford from Mayflower through the bend at Bernal Heights.
// Street details are from the October 2023 survey. Heights are absolute
// USGS elevations, since the backs stand well below the Bradford pavement.
import { type Batch, type Building, type Point, cell, Wall } from './geometry'
import {
  arch,
  bay,
  bow,
  garage,
  hip,
  iron,
  ivory,
  paneled,
  palm,
  panel,
  point,
  railing,
  ridge,
  roundel,
  shell,
  shrub,
  tileEdge,
  volume,
  type Part,
} from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

type Site = [x: number, z: number, n: number, front: number, eave: number, paint: number]
const street = new Map<string, Site>([
  ['0140811', [-871.13, 5453.05, 4, 2, 78.13, 0x505742]],
  ['0131984', [-884.39, 5450.22, 12, 0, 74.42, 0xce8e34]],
  ['0021030', [-871.89, 5476.51, 18, 16, 76.16, 0xd6d2c9]],
  ['0130175', [-873.26, 5484.01, 6, 2, 73.48, 0x677f8c]],
  ['0111510', [-874.43, 5491.02, 6, 2, 73.31, 0xe2dbc5]],
  ['0104297', [-876.41, 5498.93, 10, 4, 76.71, 0xb4b4ae]],
  ['0131185', [-880.23, 5505.33, 4, 2, 72.94, 0x445a6c]],
])
const navy = 0x303b4a,
  brown = 0x674839,
  slate = 0x515d65

function window(w: Wall, u: number, y: number, width: number, h: number, n = 2, trim = ivory, rail = 0, out = 0) {
  const left = u - width / 2
  w.face('flat', trim, left, y, width, h, out + 0.03)
  w.face(
    'glass',
    0x8da7b4,
    left + 0.073,
    y + 0.073,
    width - 0.146,
    h - 0.146,
    out + 0.05,
    cell(16 + (Math.abs(Math.floor(w.x + u + y)) % 16)),
  )
  for (let i = 1; i < n; i++) {
    const t = n === 3 ? (i === 1 ? 0.24 : 0.76) : i / n
    w.face('flat', trim, left + t * width - 0.026, y, 0.052, h, out + 0.064)
  }
  if (rail) w.face('flat', trim, left, y + rail, width, 0.055, out + 0.067)
  w.ledge(trim, u, y, width + 0.053, 0.068, 0.15, out + 0.08)
}

function steps(
  w: Wall,
  u: number,
  y: number,
  run: number,
  near: boolean,
  access?: Access,
  paint = brown,
  open = false,
) {
  const depth = 0.77,
    span = 1.42
  w.face('flat', iron, u - 0.68, y - 0.04, 1.36, 2.35, 0.02)
  w.face('flat', paint, u - 0.5, y, 1, 2.18, 0.049)
  w.ledge(0xcdaf75, u + 0.33, y + 0.95, 0.09, 0.1, 0.064, 0.1)
  w.ledge(paint, u, y - 0.1, span, 0.2, depth, depth / 2)
  if (access) access.colliders.push(access.walker.box(...w.pt(u, y - 0.1, depth / 2), span, 0.2, depth, w.yaw))
  const edge = panel(w, u - span / 2, u + span / 2, depth)
  portalSteps(edge, y, run, near, access, run > 1 ? undefined : [], paint, undefined, open)
  if (run > 1)
    for (const x of [u - span / 2, u + span / 2]) {
      w.ledge(iron, x, y + 0.93, 0.052, 0.053, depth, depth / 2)
      w.b.post(iron, ...w.pt(x, y, 0.04), 0.95, 0.048)
    }
}

export function bradfordEast(b: Batch, item: Building, near: boolean, route?: Access): Part[] | undefined {
  const site = street.get(item.id)
  if (!site || site[2] !== item.p.length || site[0] !== item.p[0][0] || site[1] !== item.p[0][1]) return
  const [, , , first, top, paint] = site
  const p = [...item.p.slice(first), ...item.p.slice(0, first)]
  const w = new Wall(b, ...p[0], ...p[1]),
    L = w.len,
    base = item.base - 1.2
  const parts: Part[] = [],
    roof: Part[] = []
  const access = near ? route : undefined
  const build = (ring: Point[] = p, h = top, color = paint) => shell(b, parts, ring, base, h, color)
  const boards = (face: Wall, l: number, r: number, y: number, end: number, vertical = false, tint = iron) => {
    if (!near) return
    if (vertical) for (let x = l + 0.168; x < r; x += 0.168) face.face('flat', tint, x, y, 0.013, end - y, 0.017)
    else for (let j = end - 0.194; j > y; j -= 0.194) face.face('flat', tint, l, j, r - l, 0.015, 0.017)
  }
  const peak = (high: number, depth: number, trim: number, fill = paint) => {
    ridge(w, 0, L, top, high, depth, trim, fill, false, 0.13)
    for (let j = 1; j <= 9; j++)
      roof.push(volume(w, L / 2, -depth / 2, (L * (10 - j)) / 9, depth, top, top + ((high - top) * j) / 9))
  }
  // Recess the porch into the shell. A stair on top of the unmodified
  // polygon would end at a solid wall, several metres short of the door.
  const porch = (l: number, r: number, setback: number, ceiling: number) => {
    const left = point(w, l, -setback),
      right = point(w, r, -setback)
    build([p[0], point(w, l, 0), left, right, point(w, r, 0), ...p.slice(1)])
    bay(
      w,
      [
        [l, -setback],
        [l, 0],
        [r, 0],
        [r, -setback],
      ],
      ceiling,
      top,
      paint,
      parts,
    )
    return panel(w, l, r, -setback)
  }
  if (item.id === '0140811') {
    build()
    const upper = bay(
      w,
      [
        [0.01, -0.012],
        [0.01, 0.33],
        [L - 0.01, 0.33],
        [L - 0.01, -0.012],
      ],
      74.85,
      top,
      0x8b997d,
      parts,
    )[1]
    boards(upper, 0, 3.74, 74.85, top)
    boards(upper, 3.74, upper.len, 74.85, top, true)
    upper.ledge(0x554c3f, L / 2, top - 0.13, L + 0.14, 0.29, 0.44, 0.11)
    for (const u of [1.88, 5.6]) window(upper, u, 75.54, 1.76, 1.72)
    w.face('flat', iron, 1.12, 72.07, 1.14, 2.43, 0.028)
    for (let i = 0; i <= 10; i++) w.ledge(slate, 1.14 + i * 0.11, 73.31, 0.026, 2.35, 0.05, 0.079)
    for (const h of [72.2, 74.14, 74.4]) w.ledge(slate, 1.69, h, 1.15, 0.054, 0.054, 0.09)
    garage(w, 5.46, 71.72, 2.53, 0x829078, false)
    for (const u of [4.16, 6.76]) w.ledge(ivory, u, 72.84, 0.09, 2.4, 0.074, 0.095)
    for (const u of [3.72, 7.08])
      for (const s of [-1, 1])
        for (const a of [-1, 1]) b.rod(ivory, w.pt(u, 73.51 + s * 0.14, 0.08), w.pt(u + a * 0.14, 73.51, 0.08), 0.033)
    if (near) shrub(w, 3.08, 0.36, 1.45)
  } else if (item.id === '0131984') {
    // The single-storey entrance continues beyond the short cadastral
    // return. Leave a narrow gate between the round window and the next lot.
    const rear = point(w, L, -11.36)
    build([p[0], p[1], rear, ...p.slice(8)])
    const knee = point(w, L, -1.75),
      returnEdge = point(w, 7.22, -1.75)
    // The concrete sill sits just above the sloping sidewalk. Make the
    // approach level so a stationary walker stays on the threshold.
    const entry = panel(w, 4.67, 6.03, -0.94)
    build(
      [
        p[1],
        point(w, 4.67, 0),
        point(entry, 0, 0),
        point(entry, entry.len, 0),
        point(w, 6.03, 0),
        point(w, 7.22, 0),
        returnEdge,
        knee,
      ],
      73.23,
    )
    bay(
      w,
      [
        [4.67, -0.94],
        [4.67, 0],
        [6.03, 0],
        [6.03, -0.94],
      ],
      73.19,
      73.23,
      slate,
      parts,
    )
    entry.face('flat', 0x211f23, 0, 71.1, entry.len, 2.09, 0.024)
    entry.face('flat', 0x42332e, 0.195, 71.17, 0.97, 1.99, 0.045)
    entry.ledge(0xb6ae9d, 0.68, 71.07, 1.35, 0.2, 0.77, 0.385)
    if (access) access.colliders.push(access.walker.box(...entry.pt(0.68, 71.07, 0.385), 1.35, 0.2, 0.77, w.yaw))
    portalSteps(panel(entry, 0.005, 1.355, 0.77), 71.17, 0.39, near, access, [], 0xb6ae9d)
    build([knee, returnEdge, point(w, 7.18, -6.17), ...p.slice(6, 8), p[8], rear], 74.16)
    peak(76.12, 11.34, navy, 0x242930)
    boards(w, 0, L, 71, top)
    window(w, 2.23, 72.18, 2.08, 1.46)
    b.triangle('flat', 0xb37e35, w.pt(1.87, 74.84, 0.16), w.pt(2.75, 74.84, 0.16), w.pt(2.31, 75.29, 0.16))
    const wing = panel(w, L, 7.22, 0)
    wing.face('flat', navy, 6.03 - L, 70.5, 7.22 - 6.03, 1.09, 0.013)
    boards(wing, 6.03 - L, wing.len, 71.59, 73.23)
    wing.ledge(slate, wing.len / 2, 73.16, wing.len + 0.14, 0.16, 0.48, 0.19)
    roundel(wing, 1.95, 72.61, 0.365, 8, 0.097)
  } else if (item.id === '0021030') {
    build()
    // Distinct halves inside the same survey polygon. The two openings on
    // the plain half are boarded in the photographs, with unequal heads.
    w.face('flat', 0xc4c9c6, 7.37, base, L - 7.37, top - base, 0.009)
    w.ledge(ivory, L / 2, top - 0.037, L, 0.12, 0.19, 0.068)
    for (const u of [1.84, 5.56]) {
      const faces = bow(w, parts, u, 3.19, 72.81, 75.56, paint)
      for (const f of faces) {
        window(f, f.len / 2, 73.61, f.len * 0.79, 1.56, 1, ivory, 0.73)
        tileEdge(f, 75.56)
      }
    }
    for (const d of [-1, 1])
      for (const h of [-1, 1])
        b.rod(ivory, w.pt(3.7 + d * 0.104, 75.81, 0.075), w.pt(3.7, 75.81 + h * 0.104, 0.075), 0.043)
    w.face('flat', iron, 0.37, 70.11, 1.68, 2.34, 0.034)
    for (let x = 0.48; x < 2; x += 0.137) w.ledge(slate, x, 71.33, 0.03, 2.23, 0.05, 0.095)
    garage(w, 4.41, 70.12, 2.67, 0x465154, false)
    if (near) for (const u of [2.47, 6.54]) shrub(w, u, 0.44, 1.16)
    window(w, 8.18, 74.19, 1.18, 0.52)
    window(w, 11.61, 73.48, 2.26, 1.28, 3)
    for (const u of [10.31, 12.91]) {
      w.face('flat', ivory, u - 0.17, 73.46, 0.34, 1.31, 0.026)
      if (near) for (let h = 73.55; h < 74.73; h += 0.091) w.face('flat', slate, u - 0.14, h, 0.28, 0.021, 0.048)
    }
    for (const [u, width, h] of [
      [8.97, 2.46, 71.9],
      [12.04, 2.94, 72.5],
    ]) {
      w.face('flat', slate, u - width / 2 - 0.064, 69, width + 0.128, h - 69 + 0.07, 0.023)
      w.face('flat', 0x93958e, u - width / 2, 69, width, h - 69, 0.039)
      for (let x = u - width / 2 + 0.23; x < u + width / 2; x += 0.23)
        w.face('flat', 0x686d69, x, 69, 0.017, h - 69, 0.054)
    }
  } else if (item.id === '0130175') {
    build()
    peak(77.52, 14.24, navy)
    if (near) {
      const tree = new Wall(b, -889.9, 5474.8, -888.9, 5474.8)
      palm(tree, 0, 0, 9.55, 1.13)
      if (route) route.colliders.push(route.walker.box(tree.x, b.at(tree.x, tree.z) + 1.62, tree.z, 0.41, 3.3, 0.41))
    }
    boards(w, 0, L, 68.5, top, true, 0x374c5b)
    w.ledge(navy, L / 2, 72.35, L, 0.19, 0.17, 0.08)
    const shed = bay(
      w,
      [
        [0.02, -0.03],
        [0.02, 1.46],
        [3.6, 1.46],
        [3.6, -0.03],
      ],
      base,
      72.05,
      paint,
      parts,
    )[1]
    boards(shed, 0, shed.len, 68.76, 72.05, true, slate)
    shed.ledge(slate, 1.77, 72.07, 3.77, 0.14, 1.75, -0.68)
    for (const u of [2.31, 4.29]) w.face('flat', navy, u - 0.164, 73.52, 0.328, 1.26, 0.16)
    window(w, L / 2, 73.59, 1.77, 1.16, 2, ivory, 0, 0.16)
    w.ledge(navy, L / 2, 74.94, 4.17, 0.12, 0.22, 0.16)
    if (near)
      for (let j = 0; j < 13; j++) {
        const span = (12 - j) * 0.143
        for (let k = -span; k < span - 0.15; k += 0.173)
          if ((Math.round(k / 0.173) + j) % 2 === 0)
            w.face('flat', 0xc4c8c1, L / 2 + k, 75.02 + j * 0.16, 0.163, 0.153, 0.15)
      }
    arch(w, L / 2, 75.68, 0.16, 0.51, 0.16, 0.19, navy, slate)
    railing(w, L / 2, 72.9, 2.1, 0.37)
    w.ledge(slate, L / 2, 72.94, 2.13, 0.104, 0.43, 0.21)
    steps(w, 4.42, 69.31, 0.93, near, access, navy)
    window(w, 4.27, 69.67, 0.28, 1.68, 1, ivory, 0, 0.055)
    window(w, 5.77, 70.22, 0.94, 1.21, 1, ivory, 0.59)
  } else if (item.id === '0111510') {
    const entry = porch(4.31, 5.89, 2.04, 72.88)
    peak(75.22, 15.91, brown)
    boards(w, 0, 4.31, 70.46, top, false, 0x988976)
    w.ledge(brown, L / 2, top - 0.05, L + 0.19, 0.19, 0.28, 0.095)
    window(w, L / 2, 73.47, 0.89, 0.8, 1, brown, 0, 0.14)
    for (const [u, width] of [
      [0.49, 0.64],
      [1.59, 0.94],
      [2.77, 0.71],
      [3.75, 1.05],
    ])
      window(w, u, 71.19, width, 1.49, 1, brown, u < 3 ? 0.79 : 0)
    // Sill level includes the raised concrete paving above the relief grid.
    paneled(w, 1.91, 2.31, 68.51, brown, 0xd5c8aa)
    w.ledge(0xb6ae9d, 1.91, 68.41, 2.32, 0.2, 0.77, 0.385)
    if (access) access.colliders.push(access.walker.box(...w.pt(1.91, 68.41, 0.385), 2.32, 0.2, 0.77, w.yaw))
    steps(entry, 0.79, 70.48, 3.24, near, access, brown)
    if (near) shrub(w, 3.53, 0.76, 2.02)
  } else if (item.id === '0104297') {
    const entry = porch(0.79, 2.48, 1.55, 72.72)
    const back = panel(w, 0.37, 4.9, -8.5)
    ridge(back, 0, back.len, top, 77.35, 4.49, slate, paint, false)
    roof.push(volume(back, 2.265, -2.25, 1.33, 4.45, top, 77.35))
    w.face('flat', 0xb1795d, 0, base, 0.79, 70.13 - base, 0.009)
    w.face('flat', 0xb1795d, 2.48, base, L - 2.48, 70.13 - base, 0.009)
    for (const [l, r] of [
      [0, 0.79],
      [2.48, L],
    ])
      boards(w, l, r, 67.3, 70.13, false, brown)
    garage(w, 4.24, 67.67, 2.29, 0xd4d2bc, false)
    steps(entry, entry.len / 2, 70.21, 3.45, near, access, slate, true)
    for (const [x, y, width, h] of [
      [1.37, 74.04, 1.6, 1.57],
      [4.32, 74.04, 2.46, 1.57],
      [4.32, 71.08, 2.46, 1.47],
      [0.41, 70.78, 0.69, 1.96],
    ])
      window(w, x, y, width, h, width > 2 ? 3 : width > 1 ? 2 : 1, 0xc9c9c1)
    for (const [l, r, y, h] of [
      [-0.06, L + 0.06, 75.56, 1.19],
      [0.68, 2.58, 72.66, 0.83],
    ]) {
      const cap = panel(w, l, r, 0.43)
      cap.ledge(slate, cap.len / 2, y + h / 2, cap.len, h, 0.46, -0.23)
      boards(cap, 0, cap.len, y, y + h, true, navy)
    }
  } else {
    const entry = porch(0.93, 2.49, 1.18, 72.61)
    hip(w, L, 13.3, top, 2.87, brown)
    for (let i = 1; i <= 8; i++)
      roof.push(volume(w, L / 2, -6.65, L * (1 - (0.9 * (i - 1)) / 8), (13.3 * (9 - i)) / 8, top, top + (2.87 * i) / 8))
    const dormer = panel(w, 0.96, 4.05, -0.28)
    const room = volume(dormer, dormer.len / 2, -1.32, dormer.len, 2.64, top, 73.94)
    shell(b, parts, room.p, room.base, room.top, paint)
    ridge(dormer, 0, dormer.len, 73.94, 75.12, 2.64, slate, paint, false)
    window(dormer, 1.54, 73.06, 1.84, 0.85)
    window(w, 0.5, 70.95, 0.67, 1.46, 1)
    window(w, 5.13, 70.91, 2.61, 1.47, 3)
    steps(entry, 0.78, 69.89, 3.37, near, access, navy, true)
    window(entry, 0.78, 70.77, 0.84, 1.13, 1, ivory, 0, 0.048)
    garage(w, 5.29, 67.33, 2.69, navy, false)
  }
  recordProfile(item, [...parts, ...roof])
  return parts
}
