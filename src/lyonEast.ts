// South side of Vallejo east of Lyon. Street photographs from 2021–22
// resolve the driveway openings. The 2023 laser returns show the terraces,
// the setbacks behind them and the separate roof levels.
import * as R from '@dimforge/rapier3d-compat'
import { type Batch, type Building, Wall, cell } from './geometry'
import { type Part, arch, panel, point, railing, shell, volume } from './houseDetails'
import { type Access, portalSteps } from './portalSteps'
import { recordProfile } from './surveyLevels'

const ivory = 0xf1eee4,
  dark = 0x28211e,
  bronze = 0x4c3930,
  pale = 0xdecaae,
  sand = 0xb79772
const sites = new Map([
  ['0038731', [-3189.39, -696.04, 9]],
  ['0056062', [-3175.22, -683.15, 6]],
  ['0020360', [-3150.13, -684.84, 14]],
  ['0073677', [-3094.84, -690.59, 8]],
])
export const lyonEastSite = (id: string) => sites.has(id)

// u increases westward when looking at these houses from Vallejo.
function wall(b: Batch, east: number, west: number, z: number) {
  return new Wall(b, east, z, west, z)
}
function body(w: Wall, parts: Part[], depth: number, base: number, top: number, paint: number, cap = 0x938779) {
  const v = volume(w, w.len / 2, -depth / 2, w.len, depth, base, top)
  shell(w.b, parts, v.p, base, top, paint, cap)
}
function landing(w: Wall, top: number, depth: number, paint: number, route?: Access) {
  w.ledge(paint, w.len / 2, top - 1.51, w.len, 3.02, depth, depth / 2)
  if (route) route.colliders.push(route.walker.box(...w.pt(w.len / 2, top - 0.1, depth / 2), w.len, 0.2, depth, w.yaw))
}
function windowLight(w: Wall, u: number, y: number, width: number, h: number, near: boolean, panes = 1, paint = dark) {
  const x = u - width / 2
  w.face('flat', paint, x, y, width, h, 0.031)
  w.face(
    near ? 'glass' : 'flat',
    near ? 0xa3bbcd : 0x435765,
    x + 0.064,
    y + 0.064,
    width - 0.128,
    h - 0.128,
    0.046,
    cell(16 + (Math.floor(u) % 8)),
  )
  for (let j = 1; j < panes; j++) w.face('flat', paint, x + (width * j) / panes - 0.037, y, 0.074, h, 0.064)
  w.ledge(paint, u, y - 0.013, width + 0.093, 0.069, 0.118, 0.061)
}
function garage(w: Wall, u: number, width: number, y: number, h: number, paint: number, near: boolean, slats = false) {
  const x = u - width / 2
  w.face('flat', 0x1d1a19, x, y - 0.7, width, h + 0.7, 0.024)
  w.face('flat', paint, x + 0.084, y - 0.67, width - 0.168, h + 0.58, 0.046)
  if (!near) return
  const n = slats ? 13 : 4
  for (let j = 0; j < n; j++)
    w.face('flat', slats ? 0x444340 : 0x312d2b, x + 0.084, y + (h * j) / n, width - 0.168, 0.024, 0.057)
  w.ledge(0x171716, u, y + 0.92, 0.13, 0.056, 0.063, 0.08)
}
function bed(w: Wall, parts: Part[], depth: number, y: number, h: number, paint: number, near: boolean) {
  body(w, parts, depth, y - 4, y, paint, 0x514635)
  if (!near) return
  const n = Math.ceil(w.len / 0.56)
  for (let j = 0; j < n; j++)
    w.b.solid(
      'crown',
      j % 2 ? 0x3b502f : 0x52653a,
      ...w.pt(((w.len - 0.54) * (j + 0.5)) / n + 0.27, y + 0.38 * h, -depth * 0.5),
      0.96,
      h * (1 + 0.11 * Math.sin(j * 3)),
      depth * 1.12,
      j * 1.76,
    )
}
function door(w: Wall, u: number, y: number, width: number, height: number, near: boolean) {
  const x = u - width / 2
  w.face('flat', 0x211f1d, x, y, width, height, 0.029)
  w.face('flat', 0x453832, x + 0.1, y + 0.031, width - 0.2, height - 0.135, 0.046)
  if (near) {
    w.face('flat', 0x342923, x + 0.21, y + 0.23, width - 0.42, height - 0.57, 0.062)
    w.ledge(0xaa8f6a, x + 0.195, y + 1.08, 0.034, 0.3, 0.068, 0.089)
  }
}

// 0038731. The tall panes continue across two floors. The narrow center
// panel projects over a recessed black grille reached by four low treads.
function whiteHouse(b: Batch, parts: Part[], near: boolean, route?: Access) {
  const east = -3181.15,
    west = -3194.59
  const w = wall(b, east, west, -694.4)
  body(w, parts, 11.96, 75.2, 86.18, ivory)
  const g = wall(b, -3188.64, west, -695.06)
  body(g, parts, 0.66, 75.2, 80.33, ivory)
  garage(g, 2.83, 4.73, 77.18, 2.39, 0x252426, near, true)
  const l = wall(b, east, -3186.46, -694.9)
  body(l, parts, 0.5, 75.2, 80.33, ivory)
  bed(wall(b, east, -3186.46, -695.83), parts, 0.93, 78.07, 0.71, ivory, near)
  for (const [start, end, d, h, width] of [
    [0, 5.31, 1.04, 86.18, 2.87],
    [5.31, 7.49, 1.45, 86.67, 1.8],
    [7.49, 13.44, 1.02, 86.18, 3.14],
  ]) {
    const pane = panel(w, start, end, d)
    body(pane, parts, d, 80.32, h, ivory)
    const x = (pane.len - width) / 2
    pane.face('flat', 0x222a35, x, 81.21, width, h - 82.11, 0.028)
    pane.face('flat', 0x2e455a, x + 0.046, 81.25, width - 0.092, h - 82.2, 0.051)
    pane.face('flat', 0x22384c, x + 0.046, 83.35, width - 0.092, h - 84.3, 0.052)
    pane.ledge(0x464646, pane.len / 2, h + 0.01, pane.len, 0.076, 0.128, 0.048)
  }
  const entry = wall(b, -3186.46, -3188.64, -694.4)
  const y = 77.56
  landing(entry, y, 0.52, 0x554d49, route)
  portalSteps(panel(entry, 0, entry.len, 0.52), y, 0.98, near, route, [], 0x564d49)
  garage(entry, 1.09, 2.09, y, 2.35, 0x242221, near, true)
  entry.face('flat', 0x50463e, 0.04, 79.91, 2.1, 0.41, 0.033)
  for (let i = 0; i <= 3; i++) entry.ledge(dark, 0.04 + i * 0.7, 79.06, 0.043, 2.57, 0.05, 0.076)
  for (const x of [-3186.39, -3188.71]) {
    const post = wall(b, x + 0.069, x - 0.069, -695.85)
    body(post, parts, 1.45, 75.4, 80.36, ivory)
  }
  const side = new Wall(b, west, -694.4, west, -682.44)
  for (const u of [3.39, 6.13]) for (const bottom of [81.15, 84.07]) windowLight(side, u, bottom, 0.89, 1.19, near)
}

// 0056062. Garage doors are below the shallow arch windows, with the
// stair rising across the frontage toward the west instead of straight in.
function creamHouse(b: Batch, parts: Part[], near: boolean, route?: Access) {
  const w = wall(b, -3167.25, -3178.83, -694.54)
  body(w, parts, 11.54, 74.3, 86.28, 0xd4be99)
  body(wall(b, -3174.12, -3178.83, -683), parts, 1.74, 77.4, 86.28, 0xd4be99)
  body(wall(b, -3167.77, -3177.6, -693.99), parts, 10.34, 86.28, 87.04, 0x62584a)
  body(wall(b, -3177.08, -3177.9, -692.44), parts, 1.13, 86.23, 88.65, 0xc2aa8b)
  w.ledge(dark, w.len / 2, 86.25, w.len + 0.74, 0.21, 0.58, 0.2)
  for (const u of [2.16, 5.79, 9.42]) {
    arch(w, u, 80.79, 0.94, 1.82, 0.21, 0.051, dark, 0x384f67)
    w.ledge(dark, u, 80.76, 2.13, 0.078, 0.19, 0.066)
    const narrow = u === 5.79
    windowLight(w, u, 84.19, narrow ? 0.93 : 1.84, 1.55, near, narrow ? 1 : 2)
    if (u !== 9.42) windowLight(w, u, 78.61, 1.83, 1.28, near, 2)
  }
  const g = wall(b, -3167.27, -3174.35, -697.31)
  body(g, parts, 2.77, 74.12, 78.22, 0x493934)
  for (const u of [1.94, 5.14]) garage(g, u, 2.76, 75.93, 1.99, 0x493634, near)
  g.ledge(0x665139, g.len / 2, 78.31, g.len, 0.19, 0.54, -0.17)
  for (let i = 0; i < 16; i++)
    b.solid('crown', i % 3 ? 0x66642d : 0x514831, ...g.pt(0.28 + i * 0.43, 78.55, -0.16), 0.77, 0.74, 0.94, i * 0.57)
  for (const u of [0.26, 3.54, 6.82]) {
    const box = panel(g, u - 0.33, u + 0.33, 0.44)
    bed(box, parts, 0.44, 76.51, 0.13, 0x6d4030, near)
    for (let j = 0; j < 3; j++) box.face('flat', 0xb39986, 0, 76.16 + j * 0.12, 0.66, 0.015, 0.028)
  }
  const lower = wall(b, -3174.35, -3175.78, -695.86)
  landing(lower, 76.64, 1.17, bronze, route)
  portalSteps(panel(lower, 0, lower.len, 1.17), 76.64, 0.74, near, route, [], bronze)
  const across = new Wall(b, -3178.08, -695.86, -3178.08, -697.03)
  portalSteps(across, 77.47, 2.3, near, route, [], bronze, 76.64)
  const upper = wall(b, -3178.08, -3179.54, -695.86)
  landing(upper, 77.47, 1.17, bronze, route)
  const turn = wall(b, -3177.14, -3179.54, -694.54)
  landing(turn, 78.18, 0.34, bronze, route)
  portalSteps(panel(turn, 0.52, turn.len, 0.34), 78.18, 0.98, near, route, [], bronze, 77.47)
  const wallEnd = wall(b, -3178.83, -3179.58, -694.54)
  body(wallEnd, parts, 0.45, 75.14, 81.69, 0x635242)
  door(w, 10.72, 78.18, 1.61, 2.38, near)
  bed(wall(b, -3175.78, -3179.7, -697.72), parts, 0.68, 76.79, 0.42, 0x584a39, near)
  bed(wall(b, -3174.35, -3177.66, -695.85), parts, 1.31, 78.14, 0.63, 0x564234, near)
  for (const i of [0, 0.5, 1]) {
    const z = i * 2.3
    b.rod(dark, across.pt(1.17, 77.47 - 0.83 * i, z), across.pt(1.17, 78.26 - 0.82 * i, z), 0.04)
  }
  across.b.rod(dark, across.pt(1.17, 78.26, 0.01), across.pt(1.17, 77.44, 2.34), 0.059)
}

// 0020360. Views establish the twin doors and stepped courtyard wall,
// but trees hide the house entrance. Leave the upper approach unverified.
function mansard(b: Batch, parts: Part[], near: boolean) {
  const w = wall(b, -3145.51, -3163.64, -694.11)
  body(w, parts, 9.53, 73.35, 84.32, ivory)
  const ring = volume(w, w.len / 2, -4.77, w.len + 0.32, 9.89, 84.32, 84.35)
  const cap = volume(w, w.len / 2, -4.77, w.len - 3.48, 5.89, 87.27, 88.8)
  for (const [i, start] of ring.p.entries()) {
    const next = (i + 1) % 4
    const p = (v: [number, number], y: number): [number, number, number] => [v[0], y, v[1]]
    b.quad('flat', 0x443c39, p(start, 84.32), p(ring.p[next], 84.32), p(cap.p[next], 87.27), p(cap.p[i], 87.27))
  }
  shell(b, parts, cap.p, cap.base, cap.top, 0x554b45)
  body(wall(b, -3153.73, -3154.49, -692.56), parts, 1.41, 86.73, 90.12, ivory)
  w.ledge(dark, 9, 84.27, w.len + 0.28, 0.16, 0.38, 0.09)
  for (const u of [2.18, 7.05, 11.62, 15.95]) {
    windowLight(w, u, 81.36, 1.47, 2.16, near, 2, bronze)
    const dormer = panel(w, u - 0.87, u + 0.87, 0.01)
    body(dormer, parts, 1.69, 84.34, 86.97, 0x3d3939)
    windowLight(dormer, 0.87, 84.48, 1.29, 2.31, near, 2, ivory)
  }
  const g = wall(b, -3156.46, -3163.76, -697.25)
  body(g, parts, 3.14, 72.97, 78.32, ivory)
  for (const u of [1.89, 5.27]) {
    garage(g, u, 2.69, 75.25, 2.35, 0x363334, near)
    g.ledge(bronze, u, 77.87, 0.18, 0.21, 0.14, 0.09)
  }
  for (let j = 0; j < 4; j++) {
    const x = -3156.46 + 1.6 * j
    const r = wall(b, x + 1.6, x, -697.04)
    body(r, parts, 1.46, 73, 77.76 - 0.51 * j, 0xe0d8cc)
    r.ledge(0xc3baab, 0.8, 77.77 - 0.51 * j, 1.64, 0.11, 0.24)
    if (near && j < 3) {
      b.rod(bronze, r.pt(0.83, 75, 0.07), r.pt(0.83, 76.06 - 0.17 * j, 0.07), 0.052)
      for (const side of [-1, 1])
        b.solid('crown', 0x4e5d39, ...r.pt(0.83 + side * 0.28, 76.04 - 0.17 * j, 0.121), 0.68, 0.4, 0.34)
    }
    bed(panel(r, 0, 1.59, 0.41), parts, 0.4, 75.26 - 0.13 * j, 0.35, 0x99907a, near)
  }
  body(wall(b, -3145.66, -3150.05, -695.74), parts, 0.38, 73, 75.72, ivory)
}

// 0073677. The yellow brick stair bends around the planting in front of
// the garage. Leave the separate straight stairs on Baker outside this lot.
function cornerHouse(b: Batch, parts: Part[], near: boolean, route?: Access) {
  const w = wall(b, -3094.97, -3107.65, -690.43)
  body(w, parts, 9.56, 69.2, 82.72, 0xe7d6b9)
  const high = wall(b, -3095.42, -3103.41, -687.69)
  body(high, parts, 8.28, 82.72, 86, 0xe4d0ad)
  high.ledge(dark, 4, 85.97, 8.29, 0.17, 0.48, 0.17)
  for (let j = 0; j < 18; j++) {
    const edge = (i: number) => high.pt(0.54 + i * 0.37, 85.97 + 0.61 * Math.sin((Math.PI * i) / 18), 0.25)
    b.triangle('flat', pale, edge(j + 1), edge(j), high.pt(3.87, 85.92, 0.25))
    b.rod(dark, edge(j), edge(j + 1), 0.195, 'matte', 'box')
  }
  windowLight(high, 3.89, 83.72, 3.03, 1.56, near, 3, bronze)
  const upper = wall(b, -3094.97, -3100.65, -690.43)
  upper.ledge(bronze, 2.84, 82.64, 5.91, 0.22, 0.62, 0.19)
  for (const u of [1.68, 4]) windowLight(upper, u, 79.78, 1.67, 2.31, near, 2, bronze)
  upper.ledge(dark, 2.83, 79.62, 5.89, 0.19, 1.07, 0.48)
  railing(upper, 2.83, 79.67, 5.79, 0.96, dark)
  const east = new Wall(b, -3094.97, -680.87, -3094.97, -690.43)
  east.ledge(dark, 7.18, 79.62, 4.86, 0.19, 1.06, 0.48)
  railing(east, 7.18, 79.67, 4.78, 0.96, dark)
  for (const u of [5.98, 8.44]) windowLight(east, u, 79.79, 1.85, 2.34, near, 2, bronze)
  windowLight(w, 2.72, 76, 3.29, 2.81, near, 2, ivory)
  windowLight(w, 9.4, 79.95, 2.92, 1.94, near, 3, bronze)
  windowLight(w, 9.4, 76.45, 2.91, 2.12, near, 3, bronze)
  w.ledge(dark, 9.21, 79.31, 6.88, 0.21, 0.46, 0.19)
  for (const u of [7.61, 11.18]) w.ledge(bronze, u, 80.88, 0.52, 1.86, 0.091, 0.073)
  const portal = panel(w, 4.7, 6.8, 0.02)
  door(portal, 1.05, 75.78, 1.75, 2.72, near)
  for (const x of [4.75, 6.75]) w.ledge(sand, x, 77.47, 0.19, 3.54, 0.39, 0.12)
  w.ledge(sand, 5.75, 79.13, 2.16, 0.22, 0.39, 0.12)
  landing(panel(w, 4.66, 6.84, 0), 75.78, 1.06, sand, route)
  const g = wall(b, -3098.77, -3103.96, -697.24)
  body(g, parts, 4.57, 69.2, 73.76, 0xb79667)
  garage(g, 2.83, 3.25, 70.98, 2.35, 0x42332d, near)
  for (const u of [0.55, 4.88]) {
    for (let j = 0; j < 17; j++) g.face('flat', 0x846344, u - 0.25, 71.04 + j * 0.156, 0.5, 0.017, 0.032)
  }
  bed(wall(b, -3103.96, -3107.47, -697.16), parts, 2.67, 72.5, 2.77, 0x594d34, near)
  bed(wall(b, -3101.93, -3106.8, -694.76), parts, 4.32, 75.21, 2.56, sand, near)
  bed(wall(b, -3095.22, -3096.15, -696.33), parts, 5.8, 73.11, 2.36, sand, near)
  if (near)
    for (let i = 0; i < 8; i++) {
      const x = -3099.66 - i * 0.43
      b.solid(
        'crown',
        i % 2 ? 0x435534 : 0x596f3f,
        x,
        74.09 + 0.52 * Math.sin(i),
        -694.7 - 0.55 * Math.sin(i),
        1.32,
        1.58,
        1.21,
        i,
      )
    }
  // Survey rows resolve the bend and a level top. Join successive
  // skewed treads with one continuous walking surface.
  const foot = b.at(-3097.08, -697.36)
  const rise = 75.78 - foot,
    n = Math.ceil(rise / 0.176)
  const vert: number[] = [],
    indices: number[] = []
  const pt = (i: number, side: number, y: number): [number, number, number] => {
    const t = i / n,
      curve = t * t
    return [-3097.08 - 3.6 * curve + side * (0.69 + 0.27 * curve), y, -697.36 + t * 5.87]
  }
  for (let i = 0; i <= n; i++) {
    const y = foot + (rise * i) / n
    vert.push(...pt(i, -1, y), ...pt(i, 1, y))
    if (i === 0) continue
    const k = 2 * i
    indices.push(k - 2, k, k - 1, k - 1, k, k + 1)
    const lo = y - rise / n
    b.quad('flat', sand, pt(i - 1, 1, lo), pt(i - 1, -1, lo), pt(i - 1, -1, y), pt(i - 1, 1, y))
    b.quad('flat', pale, pt(i - 1, -1, y), pt(i, -1, y), pt(i, 1, y), pt(i - 1, 1, y))
    for (const side of [-1, 1]) {
      const a = pt(i - 1, side, y),
        c = pt(i, side, y)
      const first = side < 0 ? a : c,
        last = side < 0 ? c : a
      b.quad('flat', sand, [first[0], 69, first[2]], [last[0], 69, last[2]], last, first)
      b.rod(sand, pt(i - 1, side, lo + 0.12), pt(i, side, y + 0.12), 0.192, 'matte', 'box')
      b.rod(bronze, pt(i - 1, side, lo + 0.84), pt(i, side, y + 0.84), 0.052)
      if (i % 4 === 1 || i === n) b.rod(bronze, pt(i, side, y + 0.1), pt(i, side, y + 0.84), 0.043)
    }
  }
  // Close the vertical faces below each handrail. Otherwise the walker
  // can step through the side of the flight from the driveway below.
  for (const side of [-1, 1]) {
    for (let i = 0; i <= n; i++) {
      const k = vert.length / 3
      vert.push(...pt(i, side, 69), ...pt(i, side, foot + (rise * i) / n + 0.81))
      if (i) indices.push(k - 2, k, k - 1, k - 1, k, k + 1)
    }
  }
  if (route)
    route.colliders.push(
      route.walker.world.createCollider(
        R.ColliderDesc.trimesh(new Float32Array(vert), new Uint32Array(indices), R.TriMeshFlags.FIX_INTERNAL_EDGES),
      ),
    )
}
export function lyonEast(b: Batch, item: Building, near: boolean, route?: Access) {
  const site = sites.get(item.id)
  if (!site || item.p.length !== site[2] || item.p[0][0] !== site[0] || item.p[0][1] !== site[1]) return
  const parts: Part[] = []
  const draw =
    item.id === '0038731'
      ? whiteHouse
      : item.id === '0056062'
        ? creamHouse
        : item.id === '0020360'
          ? mansard
          : cornerHouse
  draw(b, parts, near, near ? route : undefined)
  return recordProfile(item, parts)
}

// Match the modeled landings when a walk begins above the hillside grid.
export function lyonEastHeight(x: number, z: number) {
  if (x < -3189 || x > -3096 || z < -697.78 || z > -690.43) return
  if (x >= -3188.64 && x <= -3186.46 && z >= -695.9 && z <= -694.4) return 77.56 + 0.73 * Math.min(0, z + 694.92)
  if (x >= -3179.54 && x <= -3174.35) {
    if (z >= -697.03 && z <= -695.86) return 76.64 + 0.83 * Math.min(1, Math.max(0, (-3175.78 - x) / 2.3))
    if (z > -695.86 && z <= -694.54 && x <= -3177.66) return 77.47 + 0.71 * Math.min(1, (z + 695.86) / 0.98)
    if (z < -697.03 && x >= -3175.78) return 76.64 - 0.57 * (-697.03 - z)
  }
  if (x >= -3101.81 && x <= -3099.63 && z >= -691.49) return 75.78
  const f = (z + 697.36) / 5.87
  if (f >= 0 && f <= 1 && Math.abs(x + 3097.08 + 3.6 * f * f) <= 0.69 + 0.27 * f * f)
    return 70.514 + (75.78 - 70.514) * f
}
