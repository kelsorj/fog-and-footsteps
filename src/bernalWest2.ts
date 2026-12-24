// Three houses on the west side of Bradford. The chartreuse corner has
// two angled window walls between its garage and Bernal Heights Boulevard.
import { type Batch, type Building, type Point, Wall, cell } from './geometry'
import { bay, ivory, panel, point, ridge, shell, shrub, volume, type Part } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

type Site = [x: number, z: number, n: number, top: number, color: number]
const sites = new Map<string, Site>([
  ['0148079', [-899.81, 5446.84, 4, 77.84, 0x40434b]],
  ['0150943', [-901.68, 5454.24, 6, 76.73, 0x8e8b7d]],
  ['0029641', [-923.7, 5472.87, 10, 73.83, 0xb7af58]],
])
const stone = 0xaea699,
  dark = 0x282830
function sash(w: Wall, x: number, y: number, width: number, h: number, n: number, rail = 0) {
  const l = x - width / 2
  w.face('flat', ivory, l, y, width, h, 0.034)
  w.face(
    'glass',
    0x97b1c5,
    l + 0.074,
    y + 0.073,
    width - 0.148,
    h - 0.146,
    0.052,
    cell(16 + (Math.abs(Math.floor(w.x + x)) % 16)),
  )
  for (let j = 1; j < n; j++) {
    const t = n === 3 ? (j === 1 ? 0.23 : 0.77) : j / n
    w.face('flat', ivory, l + width * t - 0.029, y, 0.058, h, 0.073)
  }
  if (rail) w.face('flat', ivory, l, y + rail, width, 0.057, 0.075)
  w.ledge(ivory, x, y, width + 0.072, 0.062, 0.16, 0.076)
}
function apron(w: Wall, x: number, width: number, start: number, reach: number, color: number) {
  const pt = (a: number, d: number) => w.pt(a, w.b.at(...point(w, a, d)) + 0.027, d)
  const n = Math.ceil(reach / 0.62)
  for (let i = 0; i < n; i++) {
    const l = x - width / 2,
      r = x + width / 2,
      a = start + (reach * i) / n,
      z = start + (reach * (i + 1)) / n
    w.b.quad('flat', color, pt(l, a), pt(l, z), pt(r, z), pt(r, a))
  }
}
function landing(w: Wall, x: number, y: number, span: number, paint: number, access?: Access) {
  w.ledge(paint, x, y - 0.145, span, 0.29, 0.79, 0.395)
  if (access) access.colliders.push(access.walker.box(...w.pt(x, y - 0.1, 0.395), span, 0.2, 0.79, w.yaw))
}
function porch(w: Wall, x: number, y: number, run: number, paint: number, near: boolean, access?: Access) {
  w.face('flat', dark, x - 0.65, y - 0.04, 1.3, 2.32, 0.045)
  w.face('flat', paint, x - 0.52, y, 1.04, 2.15, 0.068)
  w.ledge(0xb6a589, x + 0.36, y + 1, 0.079, 0.107, 0.075, 0.11)
  landing(w, x, y, 1.38, stone, access)
  portalSteps(panel(w, x - 0.69, x + 0.69, 0.79), y, run, near, access, [], stone)
  apron(w, x, 1.38, run + 0.79, 2.75, stone)
}
function garage(w: Wall, x: number, y: number, width: number, paint: number, access?: Access) {
  w.face('flat', ivory, x - width / 2 - 0.074, y - 0.2, width + 0.148, 2.5, 0.031)
  w.face('flat', paint, x - width / 2, y - 0.16, width, 2.36, 0.046)
  for (let j = 1; j < 5; j++) w.face('flat', dark, x - width / 2, y + j * 0.433, width, 0.014, 0.057)
  landing(w, x, y, width, stone, access)
  apron(w, x, width + 0.06, 0.78, 4.54, 0xc1b8ab)
}

export function bernalWest2(b: Batch, item: Building, near: boolean, route?: Access): Part[] | undefined {
  const site = sites.get(item.id),
    p = item.p
  if (!site || p.length !== site[2] || p[0][0] !== site[0] || p[0][1] !== site[1]) return
  const [, , , top, paint] = site,
    parts: Part[] = [],
    caps: Part[] = []
  const base = item.base - 1,
    access = near ? route : undefined
  const bed = (w: Wall, x: number, d: number, width: number, depth: number, y: number, c: number) => {
    w.ledge(c, x, y - 0.32, width, 0.64, depth, d)
    w.ledge(0x514538, x, y, width - 0.082, 0.047, depth - 0.082, d)
    parts.push(volume(w, x, d, width, depth, y - 0.64, y + 0.024))
    if (near) shrub(w, x, d, 0.94)
  }
  if (item.id === '0029641') {
    const face = (j: number) => new Wall(b, ...p[j], ...p[(j + 1) % p.length])
    // The last short panel overhangs a shaded entry. Keep the wall below
    // it aligned to the garage, with room for the walk to the threshold.
    const f = face(6),
      turn = point(f, 7.57, 0)
    shell(b, parts, [...p.slice(0, 8), turn], base, top, paint)
    bay(
      f,
      [
        [3.797, 0],
        [3.797, 0.856],
        [7.57, 0.856],
        [7.57, 0],
      ],
      70.97,
      top,
      paint,
      parts,
    )
    for (const j of [1, 2, 3, 4, 5, 6, 7, 8, 9]) {
      const w = face(j)
      if (near) for (let x = 0.125; x < w.len; x += 0.125) w.face('flat', 0x7c783c, x, 70.99, 0.014, top - 71.16, 0.018)
      w.ledge(ivory, w.len / 2, top - 0.127, w.len + 0.067, 0.11, 0.145, 0.063)
      w.ledge(0x676b60, w.len / 2, top + 0.031, w.len + 0.081, 0.102, 0.197, 0.086)
    }
    sash(face(1), 5.84, 71.47, 1.99, 1.63, 2)
    sash(face(3), 0.94, 71.32, 0.97, 1.46, 1)
    for (const j of [4, 5]) {
      const w = face(j),
        u = w.len / 2
      sash(w, u, 68.49, 1.42, 1.71, 2)
      sash(w, u, 71.61, 1.42, 1.65, 2)
      if (near) for (let y = 68.62; y < 70.09; y += 0.083) w.face('flat', 0x4f5d59, u - 0.62, y, 1.24, 0.022, 0.065)
      const ground = b.at(...point(w, u, 0.86))
      bed(w, u, 0.84, w.len - 0.12, 1.06, ground + 0.26, 0x9b5137)
    }
    sash(f, 1.87, 71.39, 2.08, 1.71, 3)
    sash(face(8), 1.87, 71.48, 1.58, 1.55, 2)
    garage(f, 1.81, 68.19, 2.61, 0x242b42, access)
    porch(f, 5.7, 68.87, 0.72, 0x564230, near, access)
    bed(f, 4.03, 1.28, 1.04, 1.91, 69.04, 0x99513a)
    if (near) shrub(f, 6.98, 1.03, 1.68)
  } else {
    const slate = item.id === '0148079'
    const w = slate
      ? new Wall(b, ...p[3], p[3][0] + p[1][0] - p[2][0], p[3][1] + p[1][1] - p[2][1])
      : new Wall(b, ...p[3], ...p[4])
    const width = slate ? 7.63 : 7.54,
      depth = slate ? 0.79 : 1.01,
      bayWidth = slate ? 3.71 : 3.63,
      low = slate ? 74.71 : 73.61
    const f = panel(w, 0, width, -depth)
    const front: Point[] = [point(f, 0, 0)]
    if (!slate) front.push(point(f, 0.83, 0), point(f, 0.83, -0.93), point(f, 2.64, -0.93), point(f, 2.64, 0))
    front.push(point(f, width, 0), p[1], p[2])
    shell(b, parts, front, base, top, paint)
    const upper = bay(
      w,
      [
        [0, -depth],
        [0, 0],
        [bayWidth, 0],
        [bayWidth, -depth],
      ],
      low,
      top,
      paint,
      parts,
    )[1]
    if (slate) {
      ridge(upper, 0, bayWidth, top, 78.67, 1.92, 0x353942, paint, false, 0.066)
      caps.push(volume(w, 1.855, -0.99, 1.24, 1.86, top, 78.67))
      ridge(panel(f, bayWidth, width, 0), 0, width - bayWidth, top, 78.12, 1.8, 0x383933, paint, true)
      if (near) {
        for (let y = low + 0.135; y < top; y += 0.205) {
          upper.face('flat', dark, 0, y, bayWidth, 0.021, 0.016)
          f.face('flat', dark, bayWidth, y, width - bayWidth, 0.021, 0.016)
        }
        for (let y = top + 0.12; y < 78.59; y += 0.173) {
          const inset = (bayWidth * 0.5 * (y - top)) / 0.83
          upper.face('flat', dark, inset, y, bayWidth - 2 * inset, 0.026, 0.079)
        }
      }
      for (let j = 0; j < 16; j++) {
        const y = 71.34 + j * 0.21
        for (const [l, r] of [
          [0, 1.13],
          [2.41, 4.18],
          [7.22, width],
        ]) {
          const n = Math.ceil((r - l) / 0.56)
          for (let k = 0; k < n; k++)
            f.face(
              'flat',
              [0xa07355, 0xbe8a60, 0x8e654e, 0xc9a27f][(j * 3 + k) % 4],
              l + (k * (r - l)) / n,
              y,
              (r - l) / n - 0.014,
              0.199,
              0.035,
            )
        }
      }
      sash(upper, 1.85, 75.55, 1.27, 1.63, 1, 0.79)
      sash(f, 5.66, 75.38, 1.94, 1.62, 2, 0.5)
      f.ledge(0x5d4a3f, 5.66, 75.31, 2.1, 0.17, 0.38, 0.17)
      if (near)
        for (let j = 0; j < 6; j++) {
          const x = 4.82 + j * 0.334
          f.ledge(0xa45339, x, 75.48, 0.25, 0.22, 0.24, 0.18)
          b.solid('crown', 0x557340, ...f.pt(x, 75.69, 0.18), 0.25, 0.34, 0.23)
        }
      garage(f, 5.7, 72.11, 2.83, 0x36393b, access)
      porch(f, 1.77, 72.09, 1.07, dark, near, access)
      for (let x = 1.17; x < 2.42; x += 0.115) f.ledge(0x535665, x, 73.2, 0.035, 2.22, 0.048, 0.165)
      for (const y of [72.13, 74.29]) f.ledge(0x535665, 1.77, y, 1.29, 0.045, 0.07, 0.162)
      bed(f, 3.34, 0.96, 1.4, 1.89, 72.13, 0x454444)
      bed(f, 0.48, 1.22, 0.82, 1.61, 71.81, 0x454444)
    } else {
      const lintel = volume(w, 1.735, -1.475, 1.81, 0.93, low, top)
      shell(b, parts, lintel.p, lintel.base, top, paint)
      for (const rise of [0.05, 0.29]) {
        upper.ledge(ivory, 1.815, top - rise, 3.64, 0.092, 0.105, 0.055)
        f.ledge(ivory, 5.58, top - rise - 0.147, 3.97, 0.084, 0.093, 0.05)
      }
      sash(upper, 1.8, 74.57, 1.36, 1.74, 1, 0.8)
      sash(f, 5.57, 74.22, 2.03, 1.91, 2, 0.62)
      f.face('flat', 0xbec4c4, 4.63, 74.29, 1.876, 0.497, 0.084)
      garage(f, 5.62, 71.24, 2.89, 0x733333, access)
      porch(panel(f, 0, 3.62, -0.93), 1.73, 71.14, 0.96, 0x642e2c, near, access)
      bed(f, 3.36, 0.94, 1.43, 1.81, 71.21, 0xcac4aa)
      bed(f, 7.33, 0.79, 0.43, 1.51, 71.56, 0xcac4aa)
    }
  }
  recordProfile(item, [...parts, ...caps])
  return parts
}
