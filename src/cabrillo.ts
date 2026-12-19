import { type Batch, type Building, type Point, Wall } from './geometry'
import {
  bay,
  garage,
  hip,
  iron,
  ivory,
  panel,
  point,
  ridge,
  roundel,
  shell,
  stair,
  volume,
  windowPane,
  type Part,
} from './houseDetails'
import { recordProfile } from './surveyLevels'

// The upper rooms project past the garage wall on several Cabrillo houses.
// Depths and roof levels follow the 2023 point cloud. The December 2022
// street views supply the arrangement of the openings facing the street.
type Front = { w: Wall; p: Point[]; parts: Part[]; near: boolean; y: number }

function entry(w: Wall, u: number, y: number, width: number) {
  w.face('flat', 0x312e2d, u - width / 2, y - 0.24, width, 2.51, 0.026)
  w.face('flat', 0x444849, u - width / 2 + 0.06, y - 0.12, width - 0.12, 2.28, 0.042)
  for (let i = 1; i < 9; i++)
    w.ledge(0x898279, u + width * (i / 9 - 0.5), y + 1.01, 0.034, 2.19, 0.036, 0.057)
  for (const h of [0.7, 1.84]) w.ledge(0x898279, u, y + h, width, 0.04, 0.05, 0.058)
}

function overhang(
  { w, parts }: Front,
  left: number,
  right: number,
  depth: number,
  base: number,
  top: number,
  tint: number,
) {
  const [, front] = bay(
    w,
    [
      [left, 0],
      [left, depth],
      [right, depth],
      [right, 0],
    ],
    base,
    top,
    tint,
    parts,
  )
  front.ledge(ivory, front.len / 2, top - 0.04, front.len + 0.1, 0.11, 0.16, 0.04)
  return front
}

function slider(w: Wall, u: number, y: number, width: number, h: number, trim: number) {
  w.face('flat', trim, u - width / 2, y, width, h, 0.024)
  w.face('flat', 0x354552, u - width / 2 + 0.066, y + 0.06, width - 0.132, h - 0.12, 0.042)
  w.face('flat', 0x526472, u - width * 0.27, y + 0.06, width * 0.54, h - 0.12, 0.052)
  for (const side of [-1, 1]) w.ledge(trim, u + side * width * 0.27, y + h / 2, 0.043, h, 0.047, 0.062)
  w.ledge(trim, u, y, width + 0.08, 0.061, 0.13, 0.062)
}

function darkPair(s: Front) {
  const { w, parts, near, y } = s
  const front = overhang(s, 0, w.len, 0.59, 49.54, 54.37, 0xcac1b9)
  for (const u of [0.1, 3.56, 7.04]) {
    w.ledge(0xcac1b9, u, y + 1.1, 0.2, 2.67, 0.57, 0.28)
    parts.push(volume(w, u, 0.28, 0.2, 0.57, y - 0.24, 49.54))
  }
  hip(w, w.len, 11.8, 54.37, 1.7, 0x6c6c70)
  parts.push(volume(w, w.len / 2, -5.8, w.len - 1, 8, 54.37, 56.07))
  if (!near) return
  garage(w, 1.84, y, 2.92, 0x443d3e, true)
  garage(w, 5.32, y, 2.94, 0x443d3e, true)
  entry(w, 7.78, y, 0.95)
  for (const h of [50.04, 52.58]) {
    slider(front, 1.91, h, 2.53, 1.43, iron)
    slider(front, 5.96, h, 3.19, 1.43, iron)
  }
}

const sand = 0xe5c7ad
function shutters({ w, y, near }: Front) {
  w.ledge(ivory, w.len / 2, 56.14, w.len + 0.1, 0.15, 0.25, 0.03)
  if (!near) return
  const mid = w.len / 2
  entry(w, mid, y, 1.08)
  for (const h of [51.44, 54.41]) roundel(w, mid, h, 0.275, 16, 0.052)
  for (const u of [1.69, w.len - 1.69]) {
    garage(w, u, y, 2.62, 0xdedbd1, false)
    for (const h of [50.56, 53.6]) {
      slider(w, u, h, 1.87, 1.72, iron)
      w.ledge(0xb29a83, u, h + 1.76, 2.81, 0.12, 0.24, 0.071)
      for (const sign of [-1, 1]) {
        const x = u + sign * 1.15
        w.face('flat', ivory, x - 0.206, h, 0.412, 1.72, 0.05)
        for (let j = 0; j < 3; j++)
          w.face('flat', 0xb8b5ad, x - 0.149, h + 0.074 + j * 0.54, 0.298, 0.48, 0.067)
      }
    }
  }
}

function peach(s: Front) {
  const { w, y, near } = s
  const front = overhang(s, 2.24, 5.97, 0.61, 50.49, 56.72, sand)
  if (!near) return
  garage(w, 5.08, y, 2.58, 0xdcd5c8, false)
  entry(w, 7.29, y, 1.26)
  garage(w, 10.44, y, 2.72, 0xdcd5c8, false)
  for (const h of [50.85, 53.99]) {
    slider(front, 1.86, h, 3.06, 1.76, iron)
    roundel(w, 7.63, h + 1.18, 0.3, 16, 0.047)
    windowPane(w, 9.61, h + 0.35, 0.68, 1.34, 1)
  }
}

function pink({ w, y, near }: Front) {
  w.ledge(ivory, w.len / 2, 47.55, w.len + 0.12, 0.19, 0.37, 0.09)
  for (const x of [1.55, w.len - 1.55]) {
    garage(w, x, y, 2.67, 0xc14871, false)
    if (near) w.ledge(0xa13e5f, x, 47.3, 2.77, 0.13, 0.31, 0.13)
  }
}

function lemon(s: Front) {
  const { w, parts, near, y } = s
  // Keep the bottom floor behind the left-hand projecting rooms.
  const right = new Wall(w.b, ...s.p[2], ...s.p[3])
  const front = overhang(s, 0, w.len, 0.27, 47.91, 54.26, 0xf3dda0)
  const steps = panel(w, -1.29, 0, -3.9)
  stair(steps, 0.644, y + 0.3, 1.23, 2.65, 0xd3b494, parts, near)
  if (!near) return
  garage(w, w.len / 2, y, 3.1, ivory, false)
  entry(right, 2.46, y + 0.06, 1.52)
  const side = new Wall(w.b, ...s.p[3], ...s.p[4])
  for (const h of [48.03, 50.93]) side.ledge(ivory, side.len / 2, h, side.len, 0.094, 0.15, 0.07)
  for (const h of [48.64, 51.59]) windowPane(side, 1.3, h, 1.38, 1.66, 2)
  windowPane(side, 1.69, 46.13, 0.84, 0.94, 1)
  for (const side of [front, right]) {
    for (const h of [48.64, 51.59]) windowPane(side, side.len / 2, h, 1.68, 1.66, 2)
    for (const h of [48.03, 50.93]) side.ledge(ivory, side.len / 2, h, side.len, 0.094, 0.15, 0.07)
  }
}

function gable(s: Front) {
  const { w, y, near } = s
  const front = overhang(s, 1.19, 4.95, 0.75, 48.46, 51.64, 0xf4e6b2)
  s.parts.push(volume(w, 3.07, -0.44, 3.74, 2.4, 51.64, 52.37))
  ridge(front, 0, front.len, 51.64, 52.37, 2.4, 0x995648, 0xf4e6b2, false)
  if (!near) return
  garage(w, 3.52, y, 2.45, ivory, true)
  entry(w, 1.63, y, 0.86)
  for (const x of [0.74, 1.87, 3.01]) windowPane(front, x, 49.08, 0.81, 1.91, 2)
  for (const x of [0.53, 5.67]) windowPane(w, x, 49.25, 0.74, 1.73, 1)
}

function longWall(s: Front) {
  const { w, y, near, parts } = s
  const raised = volume(w, 5.57, -3.53, 5.36, 6.94, 51.05, 53.89)
  shell(w.b, parts, raised.p, raised.base, raised.top, 0xe2ddd8)
  const ext = overhang(s, 7.96, 14.7, 1.22, y - 0.23, 51.08, 0xe1dbd6)
  if (!near) return
  for (const u of [1.69, 5.04]) garage(ext, u, y, 2.91, 0xd6c4bc, false)
  ext.ledge(0x968777, 3.37, 47.13, 6.71, 0.17, 0.35, 0.15)
  windowPane(ext, 5.38, 48.12, 1.22, 1.76, 1)
  windowPane(w, 6.53, 45.5, 1.2, 1.54, 2)
  for (const u of [2.5, 5.8]) windowPane(w, u, 48.27, 1.4, 1.83, 2)
  const end = new Wall(w.b, ...s.p[7], ...s.p[8])
  entry(end, 4.48, y, 1.41)
}

function plum(s: Front) {
  const { w, y, near } = s
  const front = overhang(s, 0, w.len, 0.65, 50.61, 53.71, 0xa59aa1)
  hip(w, w.len, 10.4, 53.71, 1.48, 0x747171)
  s.parts.push(volume(w, w.len / 2, -4.8, 7.68, 8, 53.71, 55.19))
  if (!near) return
  garage(w, 3.74, y, 3.79, 0x473834, true)
  garage(w, 7.51, y, 2.28, 0x473834, true)
  for (const x of [2.8, 6.92]) {
    windowPane(w, x, 47.84, 2.68, 1.94, 3)
    windowPane(front, x, 51.26, 2.82, 1.71, 3)
  }
}

function pearl(s: Front) {
  const { w, y, near } = s
  const front = overhang(s, 0, w.len, 0.43, 47.07, 53.49, 0xe3dfd9)
  if (!near) return
  w.face('flat', 0x444549, 0, y - 0.53, w.len, 3.1, 0.015)
  for (const x of [2.16, 5.98]) garage(w, x, y, 2.69, 0x433a30, false)
  for (const h of [47.65, 50.56]) for (const x of [1.55, 3.99, 6.43]) windowPane(front, x, h, 1.81, 1.96, 2)
}

// Two shallow, curved oriels and a white garage sit behind the
// detached pink garage in perspective. The west return is a plain wall.
function rose(s: Front) {
  const { w, near, y, parts } = s
  const trim = 0x9e4556,
    blush = 0xf2c8cd
  const chimney = volume(w, 5.7, -1.1, 0.94, 1.13, 54.13, 55.13)
  shell(w.b, parts, chimney.p, chimney.base, chimney.top, blush)
  for (const center of [1.95, 10.68]) {
    const profile: Point[] = []
    for (let i = 0; i <= 5; i++) {
      const a = (i / 5 - 0.5) * Math.PI
      profile.push([center + 1.64 * Math.sin(a), 1.34 * Math.cos(a)])
    }
    const faces = bay(w, profile, 47.64, 54.15, blush, parts)
    for (const [j, side] of faces.entries()) {
      side.ledge(trim, side.len / 2, 54.06, side.len + 0.11, 0.14, 0.28, 0.071)
      if (near && j > 0 && j < 4)
        for (const h of [48.53, 51.61]) windowPane(side, side.len / 2, h, side.len - 0.03, 1.58, 1, 0, trim)
    }
  }
  if (!near) return
  garage(w, 3.14, y, 3.05, 0xead7cd, false)
  entry(w, 9.73, y, 0.98)
  windowPane(w, 7.59, 52.04, 0.98, 1.09, 2, 0, trim)
  for (const u of [8.56, 11.28]) windowPane(w, u, 46.22, 0.91, 0.75, 1, 0, trim)
}

type Site = [
  firstX: number,
  vertices: number,
  edge: number,
  roof: number,
  paint: number,
  detail: (front: Front) => void,
]
const sites = new Map<string, Site>([
  ['0130659', [-7999.6, 9, 3, 54.13, 0xf2c8cd, rose]],
  ['0032832', [-7743.69, 6, 2, 54.37, 0xc8c0b8, darkPair]],
  ['0053768', [-7734.12, 8, 2, 56.12, sand, shutters]],
  ['0113704', [-7717.91, 6, 2, 56.21, sand, peach]],
  ['0161309', [-8007.95, 4, 3, 47.52, 0xe7b7c4, pink]],
  ['0110651', [-8025.98, 6, 0, 53.64, 0xf2dda2, lemon]],
  ['0050608', [-8024.23, 14, 10, 51.93, 0xf0dea6, gable]],
  ['0047519', [-7986.81, 15, 4, 51.05, 0xe1dbd6, longWall]],
  ['0023739', [-8010.23, 4, 0, 53.71, 0x9c8f91, plum]],
  ['0042314', [-8024.26, 12, 0, 53.42, 0xe0ddd7, pearl]],
])

export function cabrilloBuilding(b: Batch, lot: Building, near: boolean) {
  const site = sites.get(lot.id)
  const { p, id } = lot
  if (!site || p.length !== site[1] || p[0][0] !== site[0]) return
  const [, , edge, top, color, detail] = site
  const w = new Wall(b, ...p[edge], ...p[(edge + 1) % p.length])
  const parts: Part[] = []
  const base = lot.base - 0.57
  // Two roofs drop sharply into the back garden. Split at the measured
  // roof step instead of extending the upper floors to the rear boundary.
  if (id === '0130659') {
    shell(b, parts, [p[0], p[1], p[3], point(w, 13.23, 0), p[7], p[8]], base, top, color)
  } else if (id === '0032832') {
    const corner = point(w, 8.34, -17.6)
    const back = point(w, 2.45, -17.6)
    shell(b, parts, [...p.slice(0, 4), corner, back], base, top, color)
    shell(b, parts, [back, corner, p[4], p[5]], base, 48.78, color)
  } else if (id === '0023739') {
    const a = point(w, 0.01, -12.85),
      d = point(w, 9.31, -12.85)
    shell(b, parts, [p[0], p[1], d, a], base, top, color)
    shell(b, parts, [a, d, p[2], p[3]], base, 50.56, color)
  } else shell(b, parts, p, base, top, color)
  const y = b.at(...point(w, w.len / 2, 0))
  detail({ w, parts, near, y, p })
  lot.top = Math.max(...parts.map((q) => q.top))
  return recordProfile(lot, parts)
}

// Driveway centerlines run to the edge of the nine metre roadway.
// The north sidewalk and its homes cross the 750 m tile boundary.
const drives: [Point, Point, number][] = [
  [[-7743.31, 807.41], [-7742.52, 799.54], 6.86],
  [[-7733.77, 806.89], [-7733.12, 800.5], 7.6],
  [[-7724.53, 807.6], [-7723.91, 801.43], 8.75],
  [[-8010.97, 754.2], [-8011.89, 763.27], 5.97],
  [[-8024.28, 752.87], [-8025.2, 761.92], 3.34],
  [[-8030.22, 752.35], [-8031.12, 761.32], 2.62],
  [[-7997.48, 779.58], [-7996.65, 773.76], 6.53],
  [[-8015.4, 778], [-8014.78, 771.92], 6.95],
  [[-8028.33, 777.08], [-8027.67, 770.61], 6.96],
  [[-7997.49, 756.34], [-7998.33, 764.65], 3.12],
]

export function cabrilloDrives(_lots: Building[], visit: (front: Point, curb: Point, width: number) => void) {
  for (const [front, curb, width] of drives) visit(front, curb, width)
}

// Leave the curbside trees on the same sidewalk, outside the apron and
// clear of the multi-door openings and the adjoining house projections.
export function cabrilloTree(tree: Point): Point {
  const [x, z] = tree
  if (x === -7720.6 && z === 805.1) return [-7718.8, 805.3]
  if (x === -7996.5 && z === 777.4) return [-7992.9, 777.8]
  if (x === -8016.4 && z === 775.7) return [-8010.6, 776.3]
  return tree
}
