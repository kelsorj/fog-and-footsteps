// West Bradford, Bernal Heights Boulevard to Mayflower. Heights are 2023
// point medians in game coordinates. The garage and stair of the gabled
// house project beyond its survey ring. The last house turns onto Mayflower.
import { type Batch, type Building, type Point, Wall, cell } from './geometry'
import { bay, ivory, panel, point, ridge, shell, shrub, volume, type Part } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

type Site = {
  start: [number, number, number, number]
  top: number
  paint: number
  garage: [number, number, number, number] // center, sill, width, setback
  entry: [number, number, number] // center, landing, setback
}
const sites = new Map<string, Site>([
  [
    '0127185',
    {
      start: [-884.61, 5390.88, 4, 0],
      top: 85.27,
      paint: 0x365663,
      garage: [2.89, 76.61, 4.78, 1],
      entry: [6.53, 76.72, 1.24],
    },
  ],
  [
    '0129837',
    {
      start: [-886.09, 5398.46, 4, 0],
      top: 81.79,
      paint: 0x526b7a,
      garage: [1.95, 76.57, 2.71, 0.86],
      entry: [5.75, 76.65, 1.39],
    },
  ],
  [
    '0134918',
    {
      start: [-886.14, 5406.37, 4, 0],
      top: 82.25,
      paint: 0x9e4339,
      garage: [2.84, 76.21, 4.57, 0.34],
      entry: [6.57, 76.5, 0.7],
    },
  ],
  [
    '0099824',
    {
      start: [-888.83, 5413.6, 4, 0],
      top: 84.34,
      paint: 0x616966,
      garage: [2.85, 76.13, 4.84, 0.78],
      entry: [6.42, 76.42, 0.83],
    },
  ],
  [
    '0129041',
    {
      start: [-901.07, 5412.82, 6, 3],
      top: 85.06,
      paint: 0x899fa6,
      garage: [1.7, 75.43, 2.55, -3.06],
      entry: [3.6, 78.66, 0],
    },
  ],
  [
    '0114105',
    {
      start: [-891.82, 5429.1, 8, 0],
      top: 82.99,
      paint: 0x333a3e,
      garage: [1.7, 74.59, 3.02, 0.52],
      entry: [4.12, 74.99, 0.96],
    },
  ],
])
const ink = 0x202632,
  concrete = 0xbbb4a7
function windowGroup(
  w: Wall,
  x: number,
  y: number,
  width: number,
  height: number,
  panes: number,
  rail = 0,
  trim = ivory,
) {
  const left = x - width / 2
  w.face('flat', trim, left, y, width, height, 0.03)
  w.face(
    'glass',
    0x91aaba,
    left + 0.065,
    y + 0.065,
    width - 0.13,
    height - 0.13,
    0.046,
    cell(16 + (Math.floor(x + y) % 16)),
  )
  for (let i = 1; i < panes; i++) {
    const inset = panes === 3 ? (i === 1 ? 0.22 : 0.78) : i / panes
    w.face('flat', trim, left + width * inset - 0.025, y, 0.05, height, 0.063)
  }
  if (rail) w.face('flat', trim, left, y + rail, width, 0.056, 0.066)
  w.ledge(trim, x, y, width + 0.057, 0.058, 0.118, 0.052)
}
function approach(
  w: Wall,
  x: number,
  width: number,
  y: number,
  length: number,
  paint: number,
  near: boolean,
  access?: Access,
  run = 0,
) {
  const landing = 0.76,
    left = x - width / 2,
    right = x + width / 2
  w.ledge(paint, x, y - 0.13, width, 0.26, landing, landing / 2)
  if (access) access.colliders.push(access.walker.box(...w.pt(x, y - 0.1, landing / 2), width, 0.2, landing, w.yaw))
  if (run) portalSteps(panel(w, left, right, landing), y, run, near, access, [], paint)
  const start = landing + run
  // At a garage the apron meets the sill without any treads.
  const pt = (u: number, d: number) => w.pt(u, d === start && !run ? y : w.b.at(...point(w, u, d)) + 0.029, d)
  for (let i = 0; i < 8; i++) {
    const a = start + ((length - start) * i) / 8,
      b = start + ((length - start) * (i + 1)) / 8
    w.b.quad('flat', concrete, pt(left, a), pt(left, b), pt(right, b), pt(right, a))
    if (near && i && i % 3 === 0) w.b.rod(0x938e83, pt(left, a), pt(right, a), 0.018)
  }
}

function courses(w: Wall, floor: number, top: number, trim: number) {
  for (let y = floor + 0.17; y < top; y += 0.17) w.face('flat', trim, 0, y, w.len, 0.015, 0.009)
}

function turn(w: Wall, floor: number, near: boolean, parts: Part[], access?: Access) {
  // The landing by the door is one flight above the intermediate turn.
  // Two level caps keep the walker supported while changing direction.
  const landing = (a: number, b: number, start: number, end: number, y: number) => {
    const x = (a + b) / 2,
      d = (start + end) / 2
    w.ledge(concrete, x, (y + 75) / 2, b - a, y - 75, end - start, d)
    if (access) access.colliders.push(access.walker.box(...w.pt(x, y - 0.1, d), b - a, 0.2, end - start, w.yaw))
  }
  landing(3.0, 4.23, 0, 2.02, floor)
  landing(4.23, 7.14, 0.78, 2.02, 77.44)
  const cross = new Wall(w.b, ...point(w, 4.23, 2.02), ...point(w, 4.23, 0.78))
  portalSteps(cross, floor, 1.71, near, access, [1.24], concrete, 77.44)
  portalSteps(panel(w, 5.94, 7.14, 2.02), 77.44, 2.88, near, access, [0, 1.2], concrete)
  // White wall in front of the transverse run follows the descending treads.
  const paint = 0xd3d7d6
  w.ledge(paint, 4.47, 76.07, 2.9, 2.4, 0.15, 2.12)
  w.ledge(paint, 3.62, 77.94, 1.23, 1.58, 0.15, 2.12)
  for (const v of [2.045, 2.195]) {
    const a = w.pt(4.23, 77.27, v),
      b = w.pt(5.92, 77.27, v),
      c = w.pt(5.92, 77.71, v),
      d = w.pt(4.23, 78.73, v)
    if (v > 2.1) w.b.quad('flat', paint, a, b, c, d)
    else w.b.quad('flat', paint, d, c, b, a)
  }
  w.b.rod(paint, w.pt(4.23, 78.73, 2.12), w.pt(5.92, 77.71, 2.12), 0.16)
  w.b.rod(paint, w.pt(3.02, 78.74, 2.12), w.pt(4.23, 78.74, 2.12), 0.16)
  parts.push(volume(w, 4.47, 2.12, 2.9, 0.15, 74.87, 77.71), volume(w, 3.62, 2.12, 1.23, 0.15, 77.67, 78.73))
  w.ledge(paint, 3.02, 78.53, 0.13, 1.95, 2, 1)
  w.ledge(paint, 4.59, 75.98, 2.59, 1.9, 0.85, 2.62)
  parts.push(volume(w, 4.59, 2.62, 2.59, 0.85, 75.03, 76.93))
  w.b.rod(ink, w.pt(7.14, 78.39, 0.1), w.pt(7.14, 78.39, 2.05), 0.06)
  if (near) for (let v = 0.1; v < 2; v += 0.21) w.b.post(ink, ...w.pt(7.14, 77.43, v), 0.97, 0.035)
}

export function bernalNext4(b: Batch, item: Building, near: boolean, route?: Access): Part[] | undefined {
  const site = sites.get(item.id)
  if (!site) return
  const {
    start: [x, z, n, edge],
    top,
    paint,
    garage: [drive, sill, span, depth],
    entry: [entry, step, recess],
  } = site
  if (item.p.length !== n || item.p[0][0] !== x || item.p[0][1] !== z) return
  const p = [...item.p.slice(edge), ...item.p.slice(0, edge)]
  const w = new Wall(b, ...p[0], ...p[1]),
    width = w.len,
    base = item.base - 1,
    mid = width / 2
  const parts: Part[] = [],
    caps: Part[] = [],
    access = near ? route : undefined
  const teal = item.id === '0127185',
    blue = item.id === '0129837',
    red = item.id === '0134918',
    gray = item.id === '0099824',
    gable = item.id === '0129041',
    modern = item.id === '0114105'
  const f = panel(w, 0, width, -depth),
    door = panel(w, 0, width, -recess)
  const low = teal ? 79.38 : blue ? 79.06 : red ? 79.1 : gray ? 78.82 : 77.18
  const half = blue ? 0.66 : modern ? 0.64 : 0.78
  const l = entry - half,
    r = entry + half
  if (gable) {
    const eave = 82.4
    shell(b, parts, [p[0], p[1], p[2], point(w, -0.16, -9.49)], base, eave, paint)
    shell(b, parts, [point(w, -0.16, -9.49), ...p.slice(3)], base, 81.65, paint)
    ridge(w, 0, width, eave, top, 9.49, 0x424847, paint, false)
    // The attic has a pair of recessed, dark windows beneath the gable.
    const attic = panel(w, 0, width, 0.2)
    windowGroup(attic, mid, 82.64, 1.43, 1.03, 2, 0, ink)
    for (const x of [0, width]) b.rod(ivory, w.pt(x, 82.42, 0.29), w.pt(mid, 85.09, 0.29), 0.125)
    caps.push(volume(w, mid, -4.65, 1.7, 9.59, eave, top))
    if (near) courses(w, 76, eave, 0x657982)
    for (const x of [1.46, 5.99]) {
      for (const s of [-1, 0, 1]) windowGroup(w, x + s * 0.74, 79.48, 0.72, 1.74, 1)
    }
    windowGroup(w, 1.54, 78.33, 1.76, 0.88, 2)
    w.ledge(ivory, mid, eave, width + 0.13, 0.15, 0.26, 0.11)
    w.face('flat', ivory, entry - 0.55, step, 1.1, 2.74, 0.034)
    w.face('flat', 0xc68c4c, entry - 0.45, step, 0.9, 2.16, 0.047)
    w.face('flat', ink, entry - 0.45, step + 2.27, 0.9, 0.35, 0.047)
    if (near) {
      for (let i = 1; i < 8; i++) w.face('flat', 0x7a492c, entry - 0.45, step + i * 0.27, 0.9, 0.026, 0.065)
      for (const x of [2.82, 4.38]) w.ledge(ink, x, 80.85, 0.105, 0.16, 0.14, 0.14)
    }
    bay(
      w,
      [
        [0, 0],
        [0, 3.06],
        [3.34, 3.06],
        [3.34, 0],
      ],
      base,
      78.16,
      paint,
      parts,
    )
    if (near) courses(panel(f, 0, 3.34, 0), 75.32, 78.16, 0x687e83)
    f.ledge(ivory, 1.67, 78.16, 3.47, 0.17, 0.25, 0.04)
    turn(w, step, near, parts, access)
  } else {
    const front: Point[] = [
      point(f, 0, 0),
      point(f, l, 0),
      point(door, l, 0),
      point(door, r, 0),
      point(f, r, 0),
      point(f, width, 0),
    ]
    if (gray) {
      const a = point(w, 0.13, -10.8),
        c = point(w, 7.91, -10.8)
      shell(b, parts, [...front, c, a], base, top, paint)
      shell(b, parts, [a, c, p[2], p[3]], base, 81.9, paint)
    } else shell(b, parts, [...front, ...p.slice(2)], base, top, paint)
    const projection = (left: number, right: number, v: number, tint: number) =>
      bay(
        w,
        [
          [left, -depth],
          [left, v],
          [right, v],
          [right, -depth],
        ],
        low,
        top,
        tint,
        parts,
      )
    if (!modern)
      bay(
        w,
        [
          [l, -recess],
          [l, -depth],
          [r, -depth],
          [r, -recess],
        ],
        low,
        top,
        paint,
        parts,
      )
    if (teal) {
      const [, left, side] = projection(0, 3.68, 0, paint)
      const right = projection(3.68, width, -0.71, paint)[1]
      const flank = new Wall(b, ...point(f, width, 0), ...p[2])
      for (const face of [left, right, flank]) {
        if (near) courses(face, low, top, 0x223e49)
        face.ledge(0x39494b, face.len / 2, top, face.len + 0.08, 0.19, 0.42, 0.12)
      }
      for (const y of [80.12, 82.97]) {
        for (const face of [left, right, side]) {
          const span = face === side ? 0.61 : face.len - 0.71
          face.face('flat', 0x714756, (face.len - span) / 2 - 0.1, y - 0.1, span + 0.2, 1.94, 0.016)
          windowGroup(face, face.len / 2, y, span, 1.74, face === side ? 1 : 3)
        }
        windowGroup(flank, 1.51, y, 1.33, 1.74, 2)
        windowGroup(flank, 9.82, y, 0.73, 1.74, 1, 0, ink)
      }
      for (const x of [0.18, 5.51, width - 0.17]) {
        f.ledge(0x9e5038, x, 77.78, 0.34, 3.2, 0.29, 0.13)
        if (near) for (let y = 76.54; y < 79.37; y += 0.095) f.face('flat', 0x7d402e, x - 0.17, y, 0.34, 0.009, 0.281)
      }
    } else if (blue) {
      const left = panel(f, 0, 3.86, 0),
        right = projection(3.86, width, 0, paint)[1]
      for (const face of [left, right]) {
        if (near) courses(face, low, top, 0x334754)
        face.ledge(0x384f5a, face.len / 2, top, face.len, 0.13, 0.25, 0.07)
      }
      windowGroup(left, 1.95, 79.43, 1.86, 1.82, 2, 0.48)
      windowGroup(right, right.len / 2, 79.58, 1.68, 1.77, 2)
      for (const [a, c] of [
        [0, 0.52],
        [3.36, l],
        [r, width],
      ])
        f.face('flat', 0x324049, a, 76.1, c - a, 1.29, 0.019)
    } else if (red) {
      const upper = projection(0, width, 0, 0xd2cfb4)[1]
      if (near) courses(upper, low, top, 0x8c8a79)
      for (const x of [1.95, 5.79]) windowGroup(upper, x, 79.84, 2.41, 1.71, 2, 0, 0xa8a599)
      w.ledge(0xb29874, mid, top, width + 0.04, 0.18, 0.68, 0.21)
      const diamond = (d: number, v: number, paint: number) =>
        b.quad(
          'flat',
          paint,
          f.pt(0.28 - d, 77.85, v),
          f.pt(0.28, 77.85 - d, v),
          f.pt(0.28 + d, 77.85, v),
          f.pt(0.28, 77.85 + d, v),
        )
      diamond(0.18, 0.05, ivory)
      diamond(0.12, 0.064, ink)
      f.ledge(ivory, 0.28, 77.24, 0.28, 0.104, 0.046, 0.052)
      if (near) for (let i = 0; i < 3; i++) b.post(0x7b2e24, ...f.pt(0.17 + i * 0.09, 75.99, 0.07), 0.79, 0.047)
    } else if (gray) {
      projection(0, width, 0, paint)
      w.face('flat', 0x808785, 0, 81.6, width, top - 81.6, 0.01)
      if (near) for (let u = 0.09; u < width; u += 0.102) w.face('flat', 0x444f50, u, low, 0.013, top - low, 0.02)
      for (const u of [1.92, 5.69]) windowGroup(w, u, 79.52, 2.96, 1.58, 3)
      windowGroup(w, mid, 81.97, 3.14, 1.79, 3)
      w.ledge(0x3d4949, mid, 81.53, width + 0.03, 0.22, 0.36, 0.1)
      w.ledge(0xd5d6c6, mid, 81.44, width, 0.04, 0.36, 0.11)
      w.ledge(ivory, mid, top, width, 0.11, 0.13, 0.04)
    } else {
      // The Mayflower return has two white slab edges meeting the Bradford side.
      const side = new Wall(b, ...p[p.length - 1], ...point(f, 0, 0))
      const right = bay(
        w,
        [
          [r, -depth],
          [r, 0],
          [width, 0],
          [width, -depth],
        ],
        base,
        top,
        0x262f34,
        parts,
      )[1]
      for (const y of [77.51, 80.26]) {
        windowGroup(f, 1.56, y + 0.15, 0.63, 1.78, 1, 0.59, ink)
        windowGroup(right, 1.17, y, 0.52, 2.25, 1, 1.24, ink)
        windowGroup(door, entry, y - 0.13, 1.16, 2.46, 1, 1.16, ink)
        windowGroup(side, y < 80 ? 6.8 : 4.5, y, 3.23, 2.11, 4, 1.27, ink)
        windowGroup(side, side.len - 2.07, y, 0.95, 2.13, 2, 0, ink)
      }
      for (const [h, len] of [
        [79.94, 3.72],
        [top, 5.28],
      ]) {
        w.ledge(ivory, len / 2 - 0.51, h - 0.14, len + 1.02, 0.28, 1.81, -0.18)
        side.ledge(ivory, side.len / 2, h - 0.14, side.len, 0.28, 1.12, 0.46)
      }
      w.ledge(ivory, entry - 0.25, 77.23, 2.03, 0.19, 1.4, -0.28)
      w.ledge(0x343d39, 5.96, 74.84, 2.02, 0.94, 0.9, 0.45)
      parts.push(volume(w, 5.96, 0.45, 2.02, 0.9, 74.37, 75.31))
      shrub(w, 5.94, 0.51, 1.46)
    }
    // Two gates have the same square ironwork. Keep the deeply shaded
    // openings plain where no door panel can be distinguished.
    door.face('flat', 0x1b1c20, l, step - 0.08, 2 * half, 2.34, 0.023)
    if (red || gray) {
      const gate = red ? 0x782e26 : 0x6b2425
      for (let i = 0; i <= 6; i++) door.face('flat', gate, l + (i * half) / 3 - 0.019, step, 0.038, 2.24, 0.052)
      for (let i = 0; i <= 8; i++) door.face('flat', gate, l, step + i * 0.28, half * 2, 0.042, 0.054)
      for (const x of [entry - 0.4, entry + 0.4])
        for (const y of [0.41, 1.79]) door.face('flat', gate, x - 0.12, step + y - 0.12, 0.24, 0.24, 0.061)
      door.face('flat', gate, entry - 0.16, step + 0.96, 0.32, 0.32, 0.061)
    } else if (modern) windowGroup(door, entry, step + 0.07, 0.88, 2.05, 1, 0.49, ink)
    approach(door, entry, half * 2 - 0.06, step, 4.8, concrete, near, access, 0.69)
  }
  const trim = gable || red || gray ? ivory : 0x302e2e
  const metal = teal ? 0x702e37 : blue ? 0xac5828 : red ? 0xe2ded4 : gray ? 0x555d5e : modern ? 0x363b3d : 0x16232b
  f.face('flat', trim, drive - span / 2 - 0.09, sill - 0.31, span + 0.18, 2.66, 0.024)
  f.face('flat', metal, drive - span / 2, sill - 0.31, span, 2.57, 0.037)
  const cols = gable ? 2 : red ? 3 : blue ? 1 : 4,
    rows = teal || gray ? 5 : 4
  if (!modern)
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const glass = gable || (gray && j === 3)
        const tint = glass ? 0x364f5a : teal ? 0x33424c : metal
        f.face(
          'flat',
          tint,
          drive - span / 2 + (i * span) / cols + 0.04,
          sill + (j * 2.25) / rows + 0.044,
          span / cols - 0.08,
          2.25 / rows - 0.088,
          0.048,
          undefined,
          glass || teal ? 1 : 0.88,
        )
      }
  if (red && near)
    for (const x of [drive - 1.5, drive + 1.5])
      for (let i = 0; i < 6; i++) f.face('flat', 0x9f9989, x - 0.13 + i * 0.05, sill + 0.12, 0.021, 0.11, 0.059)
  approach(f, drive, span, sill, gable ? 4.23 : 5, concrete, near, access)
  recordProfile(item, [...parts, ...caps])
  return parts
}
