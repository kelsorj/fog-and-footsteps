// Vallejo east of the Baker steps. 2021 and 2022 street views distinguish
// the two dark garages at the corner from the single door up the driveway.
// The 2023 USGS returns put the front walls east of the older tile rings.
import { Quaternion, Vector3 } from 'three'
import { bakerHeight } from './bakerStair'
import { type Batch, type Building, type Point, Wall, cell } from './geometry'
import { type Part, arch, panel, railing, ridge, shell, volume } from './houseDetails'
import { type Access, portalSteps } from './portalSteps'
import { recordProfile } from './surveyLevels'

// Match existing trunks to the curbside plantings in the photographs
// and clusters of low laser returns. Keep the Vallejo sidewalk continuous.
export function bakerEastTree(p: Point): Point {
  const [x, z] = p
  if (x === -3063.6 && z === -699.6) return [-3065.55, -700.44]
  if (x === -3057.4 && z === -700.1) return [-3061.82, -700.81]
  if (x === -3050.3 && z === -699.7) return [-3051.1, -700.88]
  if (x === -3047 && z === -699.9) return [-3045.15, -700.76]
  if (x === -3035.3 && z === -698.9) return [-3035.88, -700.64]
  return p
}
const dark = 0x29242a,
  iron = 0x252222,
  cream = 0xf1e9d9,
  tile = 0x473d39
function slab(w: Wall, parts: Part[], depth: number, base: number, top: number, color: number) {
  const v = volume(w, w.len / 2, -depth / 2, w.len, depth, base, top)
  shell(w.b, parts, v.p, base, top, color)
}
function front(b: Batch, east: number, west: number, z: number) {
  return new Wall(b, east, z, west, z)
}
function pane(
  w: Wall,
  u: number,
  y: number,
  width: number,
  h: number,
  paint: number,
  n: number,
  near: boolean,
  bar = 0,
) {
  const x = u - width / 2
  w.face('flat', paint, x, y, width, h, 0.036)
  w.face(
    near ? 'glass' : 'flat',
    near ? 0x99aec0 : 0x3d4a58,
    x + 0.065,
    y + 0.065,
    width - 0.13,
    h - 0.13,
    0.047,
    cell(16 + (Math.floor(u) % 8)),
  )
  for (let j = 1; j < n; j++) w.face('flat', paint, x + (width * j) / n - 0.031, y, 0.062, h, 0.065)
  if (bar) w.face('flat', paint, x, y + bar, width, 0.066, 0.07)
  if (near) w.ledge(paint, u, y - 0.04, width + 0.095, 0.074, 0.12, 0.068)
}
function door(w: Wall, u: number, y: number, width: number, h: number, paint: number, near: boolean, n = 0) {
  const x = u - width / 2
  w.face('flat', iron, x, y - 0.58, width, h + 0.58, 0.036)
  w.face('flat', paint, x + 0.085, y - 0.5, width - 0.17, h + 0.38, 0.06)
  if (!near) return
  if (n) {
    for (let j = 1; j < n; j++) w.face('flat', iron, x + 0.07, y + (j * h) / n, width - 0.14, 0.026, 0.073)
  } else w.ledge(0xdacbb2, u - width * 0.33, y + 1.03, 0.06, 0.18, 0.065, 0.093)
}
function platform(w: Wall, y: number, depth: number, color: number, route?: Access) {
  w.ledge(color, w.len / 2, y - 1.22, w.len, 2.44, depth, depth / 2)
  if (route) route.colliders.push(route.walker.box(...w.pt(w.len / 2, y - 0.09, depth / 2), w.len, 0.18, depth, w.yaw))
}
function bushes(w: Wall, u: number, y: number, count: number, out: number) {
  for (let j = 0; j < count; j++)
    w.b.solid('crown', j % 2 ? 0x36432d : 0x495c38, ...w.pt(u + 0.43 * j, y + 0.32, out), 0.65, 0.84, 0.7, 2 * j)
}

// Gray corner house. The dark base is slightly behind the three glass
// bands. The small side landing connects to the lower Baker flight.
function corner(b: Batch, parts: Part[], near: boolean, route?: Access) {
  const smoke = 0x95928e,
    trim = 0x2b2a29
  const w = front(b, -3065.32, -3074.44, -697.54)
  const lower = panel(w, 0, w.len, -0.24)
  slab(lower, parts, 16.82, 68, 73.06, smoke)
  slab(w, parts, 17.06, 73.06, 83.16, smoke)
  slab(front(b, -3065.32, -3074.44, -680.47), parts, 2.72, 72, 80.09, smoke)
  lower.face('flat', 0x453b39, 0.58, 68.8, w.len - 1.16, 3.86, 0.019)
  door(lower, 1.38, 69.65, 1.09, 2.44, 0x382f2c, near)
  for (const u of [4.13, 6.92]) door(lower, u, 69.82, 2.74, 2.42, 0x3e322c, near, 5)
  if (near) lower.ledge(cream, 2.27, 71.7, 0.155, 0.52, 0.088, 0.09)
  const side = new Wall(b, -3074.44, -697.54, -3074.44, -680.48)
  for (const sideWall of [w, side]) {
    const width = sideWall === w ? 7.04 : 3.83
    sideWall.face('flat', 0x554942, 1.03, 79.22, width, 1.22, 0.018)
    for (const [y, bar] of [
      [74.15, 0.52],
      [77.34, 0],
      [80.26, 0.55],
    ]) {
      const n = sideWall === w ? 4 : 2
      for (let j = 0; j < n; j++)
        pane(sideWall, 1.03 + (width * (j + 0.5)) / n, y, width / n - 0.035, 2.12, trim, 2, near, bar)
    }
    sideWall.ledge(0xb0aaa2, sideWall.len / 2, 83.13, sideWall.len + 0.12, 0.17, 0.21, 0.04)
    const span = sideWall === side ? 5.22 : sideWall.len
    sideWall.ledge(0xaba39e, span / 2, 73.72, span, 0.1, 0.12, 0.04)
  }
  const sideDoor = panel(side, 5.98, 7.92, 0)
  arch(sideDoor, 0.97, 72.05, 0.62, 2.46, 0.52, 0.042, smoke, dark)
  door(sideDoor, 0.97, 72.04, 1.1, 2.46, 0x767478, near)
  platform(sideDoor, 72.08, 2.78, 0xbcb19f, route)
  for (const u of [6.94, 11.27, 14.74]) {
    pane(side, u, 77.48, 1.27, 1.84, trim, 2, near)
    pane(side, u, 80.54, 1.27, 1.81, trim, 2, near)
  }
  for (const u of [10.75, 14.4]) {
    const bow = panel(side, u - 1.38, u + 1.38, 0.65)
    slab(bow, parts, 0.65, 76.48, 80.2, smoke)
    pane(bow, 1.38, 77.18, 2.31, 2.17, trim, 3, near)
  }
  if (near) {
    bushes(side, 1.03, 70.52, 7, 1.28)
    bushes(side, 8.51, 72.34, 4, 1.02)
  }
}

// The crossing serves a separate house. Its black garage faces the end
// of the landing. Preserve the surveyed 2023 setback behind the apron.
function driveway(b: Batch, parts: Part[], near: boolean, route?: Access) {
  const w = new Wall(b, -3074.56, -674.35, -3074.56, -667.18)
  slab(w, parts, 8.94, 75.7, 89.74, 0x786551)
  slab(new Wall(b, -3065.61, -674.35, -3065.61, -667.18), parts, 3.55, 75.7, 89.37, 0x786551)
  w.face('flat', 0x292525, 0, 76.72, 4.19, 4.12, 0.021)
  door(w, 1.94, 77.72, 3.11, 2.49, 0x373434, near, 4)
  for (const u of [1.41, 2.47]) w.face('flat', 0x0c1011, u, 77.42, 0.04, 2.6, 0.083)
  // Continue the sloped crossing for the last 90 cm, without adding a
  // horizontal step on the downhill side of the garage threshold.
  const a = -674.1,
    c = -670.77,
    x = -3075.46,
    edge = -3074.56
  const lo = bakerHeight(x, a)!,
    hi = bakerHeight(x, c)!
  b.quad('flat', 0xb3a695, [x, lo, a], [x, hi, c], [edge, hi, c], [edge, lo, a])
  b.quad('flat', 0x877f74, [edge, lo - 1, a], [x, lo - 1, a], [x, lo, a], [edge, lo, a])
  if (route) {
    const tilt = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.atan2(hi - lo, c - a))
    const center = new Vector3(0, -0.08, 0).applyQuaternion(tilt)
    route.colliders.push(
      route.walker.box(
        (x + edge) / 2,
        (lo + hi) / 2 + center.y,
        (a + c) / 2 + center.z,
        edge - x,
        0.16,
        Math.hypot(c - a, hi - lo),
        tilt,
      ),
    )
  }
  const n = front(b, -3062.06, -3074.56, -674.35)
  for (const y of [81.36, 84.53, 87.17]) {
    for (const u of [1.74, 5.46]) pane(w, u, y, 2.38, 1.72, dark, 2, near)
    for (const u of [2.17, 6.15, 10.36]) pane(n, u, y, 2.23, 1.72, dark, 2, near)
  }
  w.ledge(dark, w.len / 2, 89.69, w.len + 0.21, 0.19, 0.26, 0.064)
  const planter = panel(w, 3.72, 6.82, 1.12)
  slab(planter, parts, 1.12, 76, 78.69, 0x968777)
  if (near) bushes(w, 3.94, 78.66, 6, 0.55)
}

// Half-timbered tower and pointed window. The covered stair runs across
// the front of the gabled room and turns into the side of the tower.
function gothic(b: Batch, parts: Part[], near: boolean, route?: Access) {
  const wood = 0x603f36
  const tower = front(b, -3060.82, -3065.31, -697.44)
  slab(tower, parts, 8.85, 68, 82.43, cream)
  slab(front(b, -3053.45, -3063.65, -688.58), parts, 6.63, 70, 82.18, cream)
  for (const u of [0.08, 1.13, 2.38, 3.49, 4.38]) tower.ledge(wood, u, 77.46, 0.115, 9.9, 0.15, 0.05)
  for (const y of [72.55, 74.19, 76.37, 79.54, 82.36]) tower.ledge(wood, 2.25, y, 4.5, 0.15, 0.18, 0.038)
  for (const y of [72.65, 74.39, 76.73])
    pane(tower, 3.33, y, 1.78, y < 73 ? 1.43 : 1.75, wood, 2, near, y < 73 ? 0 : 1.27)
  pane(tower, 2.84, 79.89, 3.02, 2.08, wood, 4, near, 1.44)
  const w = front(b, -3053.45, -3060.81, -695.34)
  slab(w, parts, 6.75, 68, 77.16, cream)
  ridge(w, 0.48, 6.45, 77.16, 81.47, 6.73, tile, cream, false, 0)
  arch(w, 3.47, 74.16, 1.24, 2.93, 1.53, 0.026, 0xcac0ab, 0x38434c, true)
  w.ledge(cream, 3.47, 75.75, 0.12, 3.25, 0.16, 0.08)
  w.ledge(0xa49785, 3.47, 74.12, 2.81, 0.15, 0.26, 0.1)
  for (const sign of [-1, 1]) {
    b.rod(cream, w.pt(3.47, 77.34, 0.11), w.pt(3.47 + 0.53 * sign, 77.99, 0.11), 0.1)
    b.rod(cream, w.pt(3.47 + 0.53 * sign, 77.99, 0.11), w.pt(3.47, 78.42, 0.11), 0.1)
  }
  const garage = front(b, -3058.06, -3060.81, -697.31)
  slab(garage, parts, 1.96, 68, 72.31, cream)
  arch(garage, 1.38, 69.4, 1.15, 2.08, 0.25, 0.016, 0xd2c5b1, 0xb8ab96)
  door(garage, 1.38, 69.56, 2.21, 2.07, 0xe1d5bf, near, 4)
  const entrance = new Wall(b, -3060.82, -695.36, -3060.82, -697.12)
  platform(entrance, 73.31, 1.58, cream, route)
  arch(entrance, 0.87, 73.31, 0.63, 1.93, 0.39, 0.045, wood, iron)
  for (let j = 0; j < 6; j++) entrance.ledge(0x9d968a, 0.35 + 0.2 * j, 74.29, 0.035, 1.96, 0.04, 0.078)
  const top = panel(entrance, 0, entrance.len, 1.58)
  portalSteps(top, 73.31, 5.32, near, route, [1.64], 0x805a49)
  // Continuous white cheek and canopy following the slope.
  const side = top.len + 0.052
  const edge = (d: number, off: number) => top.pt(side, 73.31 - 0.677 * d + off, d)
  b.quad('flat', cream, edge(0, -5.65), edge(0, 0.79), edge(5.32, 0.79), edge(5.32, -2))
  b.quad('flat', wood, edge(0, 2.32), top.pt(0, 75.63), top.pt(0, 72.03, 5.32), edge(5.32, 2.32))
  b.rod(wood, edge(0, 2.32), edge(5.32, 2.32), 0.19)
  b.post(wood, ...edge(5.08, 0.04), 2.27, 0.128)
  entrance.ledge(wood, 0.88, 75.66, 2.08, 0.21, 1.72, 0.77)
  if (near) {
    for (const u of [1.21, 3.68, 4.13]) tower.b.solid('crown', 0x9a3e35, ...tower.pt(u, 72.93, 0.22), 0.68, 0.43, 0.48)
    bushes(tower, 2.71, 72.3, 4, 0.26)
    const bed = front(b, -3055.91, -3057.94, -697.41)
    bed.ledge(cream, 1.01, 69.1, 2.02, 2.22, 0.57, 0.12)
    bushes(bed, 0.19, 70.22, 5, 0.16)
    for (let j = 0; j < 7; j++)
      b.solid('crown', 0xa93936, ...bed.pt(0.12 + 0.28 * j, 70.69 + 0.22 * Math.sin(j * 2), 0.32), 0.31, 0.38, 0.38, j)
    bushes(garage, 0.39, 73.31, 5, 0.06)
  }
}

// Projecting gable with the smaller paired dormer on the downhill side.
function brown(b: Batch, parts: Part[], near: boolean, route?: Access) {
  const stucco = 0xb39982,
    wood = 0x735f50
  const w = front(b, -3043.66, -3053.42, -696.14)
  slab(w, parts, 4.06, 67.5, 74.97, stucco)
  slab(front(b, -3044.35, -3052.67, -692.07), parts, 13.54, 69, 82.86, stucco)
  const upper = panel(w, 0, w.len, 1.31)
  slab(upper, parts, 5.37, 74.97, 78.25, stucco)
  ridge(upper, 4.76, 9.69, 78.25, 81.54, 5.37, tile, stucco, false, 0)
  ridge(upper, 0.04, 4.76, 78.25, 81.88, 5.37, tile, stucco, true)
  const dormer = panel(upper, 1.39, 4.08, -0.46)
  slab(dormer, parts, 1.96, 78.36, 79.97, wood)
  ridge(dormer, 0, 2.69, 79.97, 81.18, 1.96, tile, stucco, false)
  pane(dormer, 1.34, 78.56, 2.32, 1.27, wood, 4, near)
  for (const u of [1.14, 2.38, 3.62, 5.92, 7.16, 8.4]) pane(upper, u, 75.99, 1.12, 1.85, wood, 2, near, 1.37)
  for (const u of [0.49, 1.76, 3, 4.21, 4.81, 5.3, 6.54, 7.78, 9.02, 9.62]) {
    upper.ledge(wood, u, 76.68, 0.12, 3.41, 0.15, 0.051)
    upper.ledge(wood, u, 74.65, 0.16, 0.67, 0.27, -0.02)
  }
  upper.ledge(wood, 4.88, 75.01, 9.79, 0.18, 0.23, 0.041)
  for (const u of [6.54, 7.78]) upper.ledge(wood, u, 79.34, 0.117, 2.15, 0.15, 0.051)
  for (const u of [6.03, 7.22]) pane(upper, u, 78.67, 0.27, 0.87, wood, 1, near)
  pane(upper, 8.37, 78.53, 0.8, 0.98, wood, 1, near)
  for (const u of [1.29, 3.87, 8.56]) arch(w, u, 73.13, 0.33, 0.92, 0.33, 0.047, wood, 0x3f474c)
  for (const u of [5.34, 6.21]) arch(w, u, 72.49, 0.41, 0.83, 0.36, 0.047, wood, iron)
  const bay = panel(w, 0, 5.08, 0.98)
  slab(bay, parts, 0.98, 67.4, 71.94, stucco)
  door(bay, 0.71, 69.1, 1.04, 2.19, 0x554337, near)
  door(bay, 3.16, 69.12, 3.16, 2.26, 0x3a3533, near, 4)
  arch(w, 8.61, 70.45, 0.71, 1.91, 0.57, 0.05, stucco, 0x392820)
  const entrance = panel(w, 7.82, 9.4, 0)
  platform(entrance, 70.45, 0.57, 0xa69987, route)
  portalSteps(panel(entrance, 0, entrance.len, 0.57), 70.45, 1.85, near, route, [], 0xa18a79)
  if (near) {
    w.ledge(stucco, 6.52, 68.87, 2.3, 1.48, 0.73, 0.43)
    bushes(w, 5.68, 69.54, 5, 0.48)
  }
}

// Cream half-timbering above three paired French windows. Two white
// dormer fronts are separate from the broad central roof light.
function balcony(b: Batch, parts: Part[], near: boolean) {
  const ochre = 0xc8b192
  const w = front(b, -3036.08, -3043.64, -697.42)
  slab(w, parts, 7.71, 66.8, 77.82, ochre)
  slab(front(b, -3036.55, -3043.64, -689.7), parts, 9.41, 68.9, 80.58, ochre)
  ridge(w, 0.06, w.len - 0.06, 77.82, 82.07, 7.71, tile, ochre, true)
  const attic = panel(w, 0, w.len, 0.13)
  for (const u of [1.47, 6.08]) {
    const g = panel(attic, u - 1.03, u + 1.03, 0)
    slab(g, parts, 1.82, 77.82, 78.87, ochre)
    ridge(g, 0, 2.06, 78.87, 80.34, 1.82, tile, ochre, false, 0)
    pane(g, 1.03, 77.07, 1.57, 1.73, cream, 4, near, 0.82)
    for (const s of [-1, 1]) {
      b.rod(cream, g.pt(1.03, 80.34, 0.18), g.pt(1.03 + s * 1.12, 78.87, 0.18), 0.148)
      b.rod(cream, g.pt(1.03, 76.99, 0.11), g.pt(1.03 + s * 0.91, 76.06, 0.11), 0.132)
    }
    g.ledge(cream, 1.03, 79.55, 0.115, 1.46, 0.17, 0.082)
  }
  const top = panel(w, 2.3, 5.2, -1.86)
  slab(top, parts, 1.6, 79.6, 81.79, cream)
  pane(top, 1.45, 80.12, 2.62, 1.48, cream, 3, near)
  for (const u of [0.13, 0.47, 2.45, 3.3, 4.25, 5.06, 7.05, 7.43]) attic.ledge(cream, u, 76.9, 0.115, 2.1, 0.17, 0.084)
  for (const s of [-1, 1])
    b.rod(cream, attic.pt(3.78 + s * 1.13, 76.01, 0.11), attic.pt(3.78 + s * 0.53, 77.89, 0.11), 0.142)
  for (const y of [75.88, 77.85]) attic.ledge(cream, 3.78, y, w.len, 0.15, 0.33, 0.012)
  for (const u of [1.42, 3.78, 6.14]) {
    pane(w, u, 72.92, 1.48, 2.26, cream, 4, near, 0.97)
    if (near) for (const j of [1, 2, 3, 4, 5]) w.face('flat', cream, u - 0.71, 72.92 + 0.38 * j, 1.42, 0.027, 0.072)
  }
  const side = new Wall(b, -3036.08, -689.71, -3036.08, -697.42)
  for (const u of [3.04, 4.26, 5.47]) pane(side, u, 73.38, 1.09, 1.81, cream, 3, near, 0.96)
  w.ledge(iron, 3.78, 72.86, 7.22, 0.19, 0.78, 0.37)
  if (near) railing(w, 3.78, 72.97, 7.13, 0.74)
  for (const u of [0.38, 2.43, 4.92, 7.12]) b.rod(iron, w.pt(u, 72.29, 0.01), w.pt(u, 72.81, 0.72), 0.071)
  // The pointed entry is set beside the garage beneath the balcony.
  arch(w, 1.065, 68.48, 0.62, 2.18, 0.31, 0.048, cream, 0x2e2523, true)
  door(w, 4.59, 68.8, 4.51, 2.37, 0xada18d, near)
  for (const u of [2.37, 3.23, 4.61, 6, 6.81]) w.ledge(cream, u, 69.93, 0.106, 2.51, 0.122, 0.083)
  for (const y of [69.89, 71.09]) w.ledge(cream, 4.59, y, 4.56, 0.099, 0.11, 0.085)
  if (near)
    for (const u of [0.31, 1.86, 7.12]) {
      w.ledge(0x694c3e, u, 68.61, 0.58, 0.95, 0.52, 0.26)
      bushes(w, u, 69.01, 1, 0.21)
    }
}

// The yellow terrace and paired dark garage are below a house set well
// back from Vallejo. Keep the steps open on the uphill side of the wall.
function terrace(b: Batch, parts: Part[], near: boolean, route?: Access) {
  const sand = 0xe1c58d
  const wall = front(b, -3029.34, -3034.69, -697.41)
  slab(wall, parts, 7.39, 66.8, 72.43, sand)
  for (const u of [1.39, 3.96]) {
    arch(wall, u, 68.34, 1.16, 2.43, 0.63, 0.041, sand, 0x252422)
    if (near) for (let j = -4; j <= 4; j++) wall.face('flat', 0x403d36, u + 0.22 * j, 68.31, 0.019, 2.57, 0.059)
  }
  for (const u of [0.59, 2.12, 3.19, 4.78]) wall.ledge(0x865b39, u, 71.9, 0.23, 0.23, 0.072, 0.037)
  wall.ledge(iron, 2.68, 71.53, 0.146, 0.68, 0.142, 0.128)
  const upper = front(b, -3029.34, -3036.04, -685.79)
  slab(upper, parts, 4.12, 70, 84.07, 0xd7ba94)
  slab(front(b, -3029.34, -3036.04, -681.66), parts, 11.11, 71, 87.14, 0xd7ba94)
  for (const y of [76.9, 80.63]) {
    for (const u of [2.29, 3.34, 4.39]) arch(upper, u, y, 0.47, 1.44, u === 3.34 ? 0.91 : 0.45, 0.05, tile, 0x334751)
    upper.ledge(iron, 3.34, y - 0.04, 3.71, 0.18, 1.11, 0.52)
    if (near) railing(upper, 3.34, y + 0.06, 3.68, 1.05)
  }
  upper.ledge(tile, 3.35, 83.94, 7, 0.26, 0.85, 0.29)
  const path = front(b, -3034.7, -3036.04, -688.92)
  platform(path, 73.13, 1.08, 0x99897a, route)
  portalSteps(panel(path, 0, path.len, 1.08), 73.13, 7.45, near, route, [], 0xbd9273)
  if (near) {
    railing(wall, wall.len / 2, 72.43, wall.len, -0.12)
    bushes(wall, 0.34, 72.58, 12, -0.37)
    for (const u of [1.46, 3, 4.45]) b.solid('crown', 0x364928, ...wall.pt(u, 74.71, -4.15), 2.59, 5.34, 4.2, 1.42 * u)
  }
}
const sites = new Map<string, [number, number, number, typeof corner]>([
  ['0024516', [-3066.78, -698.28, 9, corner]],
  ['0145548', [-3075.54, -667.27, 4, driveway]],
  ['0050928', [-3066.79, -697.61, 13, gothic]],
  ['0056472', [-3046.04, -698.03, 11, brown]],
  ['0070797', [-3037.49, -697.78, 10, balcony]],
  ['0119374', [-3037.63, -674.42, 6, terrace]],
])
export function bakerEast(b: Batch, item: Building, near: boolean, route?: Access) {
  const site = sites.get(item.id)
  if (!site || item.p.length !== site[2] || item.p[0][0] !== site[0] || item.p[0][1] !== site[1]) return
  const parts: Part[] = []
  site[3](b, parts, near, near ? route : undefined)
  return recordProfile(item, parts)
}
