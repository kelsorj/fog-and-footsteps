// The street survey uses Washington, Taylor, Jackson and Mason. The cable
// barn is indexed to Marcy Place on the north side of its service wing.
import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, archedLight, bay, ivory, panel, point, shell, type Part } from './houseDetails'
import { door, light } from './clayEast'
import { stoop } from './surveyDetails'
import { type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const gray = 0x9495a0, pale = 0xe7e5e4, stone = 0xe2dacc
const ochre = 0xc5a365, apricot = 0xd8996d, clay = 0x804a36
const brick = 0xa46350, darkBrick = 0x884f42, iron = 0x383332
type Scene = { b: Batch; p: Point[]; base: number; parts: Part[]; near: boolean; access?: Access }
const sites = {
  '0011810': [29, -284.66, corner],
  '0013612': [14, -256.17, yellow],
  '0005512': [36, -251.38, southCourt],
  '0004114': [30, -221.4, northCourt],
  '0000502': [19, -207.4, barn],
} as const

export function nobRow3Site(id: string): id is keyof typeof sites {
  return Object.hasOwn(sites, id)
}

export function nobRow3(b: Batch, item: Building, near: boolean, access?: Access): Part[] | undefined {
  const { id, p } = item
  if (!nobRow3Site(id)) return
  const [count, x, draw] = sites[id]
  if (p.length !== count || p[0][0] !== x) return
  const parts: Part[] = []
  draw({ b, p, parts, base: item.base - 3, near, access })
  return recordProfile(item, parts)
}

function belt(w: Wall, y: number, paint: number, h = 0.16, d = 0.21) {
  w.ledge(paint, w.len / 2, y, w.len + 0.04, h, d, d * 0.42)
}

function rail(w: Wall, left: number, right: number, y: number, h: number, d: number) {
  const n = Math.ceil((right - left) / 0.16)
  for (let j = 0; j <= n; j++)
    w.ledge(iron, left + j * (right - left) / n, y + h / 2, 0.029, h, 0.03, d)
  for (const k of [0.06, h - 0.03]) w.ledge(iron, (left + right) / 2, y + k, right - left, 0.042, 0.06, d)
}

function notch(w: Wall, l: number, r: number, depth: number) {
  return [point(w, l, 0), point(w, l, -depth), point(w, r, -depth), point(w, r, 0)]
}

function hood(w: Wall, a: number, b: number, ceiling: number, drop: number, trim: number) {
  const pt = (j: number, rise: number) =>
    w.pt(a + (b - a) * (1 - Math.cos(j * Math.PI / 12)) / 2, ceiling + rise, 0.027)
  const at = (i: number) => pt(i, drop * (Math.sin(i * Math.PI / 12) - 1) - 0.18)
  for (let j = 0; j < 12; j++) {
    w.b.quad('flat', trim, at(j), at(j + 1), pt(j + 1, 0.01), pt(j, 0.01))
    w.b.rod(trim, at(j), at(j + 1), 0.10)
  }
}

function recess(w: Wall, l: number, r: number, depth: number, ceiling: number, shade: number) {
  const back = panel(w, l, r, -depth)
  const floor = Math.min(...[l, r].map((u) => w.b.at(...point(w, u, 0)))) - 0.42
  back.face('flat', shade, 0, floor, r - l, ceiling - floor, 0.015)
  w.ledge(shade, (l + r) / 2, ceiling, r - l, 0.12, depth, -depth / 2)
  return back
}

function escape(w: Wall, u: number, levels: number[]) {
  for (const y of levels) {
    w.ledge(0x8a8988, u, y, 2.46, 0.105, 0.83, 0.4)
    rail(w, u - 1.21, u + 1.21, y, 0.85, 0.79)
  }
  for (let j = 1; j < levels.length; j++) {
    const at = (x: number, t: number) =>
      w.pt(u + 0.66 - t * 1.32 + x, levels[j - 1] * (1 - t) + levels[j] * t, 0.91)
    for (const x of [-0.28, 0.28]) w.b.rod(0x94908d, at(x, 0), at(x, 1), 0.042)
    for (let k = 1; k <= 10; k++) w.b.rod(0x94908d, at(-0.28, k / 11), at(0.28, k / 11), 0.036)
  }
}

function corner(s: Scene) {
  const { b, p, parts, base, near, access } = s
  const a: Point = [-284.73, -321.57], c: Point = [-284.73, -310.98], e: Point = [-253.16, -310.98]
  const t = new Wall(b, ...a, ...c), w = new Wall(b, ...c, ...e)
  const ring = [a, c, e, ...p.slice(22)]
  const low = [a, ...notch(t, 4.27, 6.46, 2.63), c, ...notch(w, 12.48, 14.66, 2.18), e, ...p.slice(22)]
  shell(b, parts, low, base, 81.08, gray)
  shell(b, parts, [a, ...notch(t, 4.27, 6.46, 2.63), c, ...ring.slice(2)], 81.08, 83.75, gray)
  shell(b, parts, ring, 83.75, 84.73, gray)
  shell(b, parts, ring, 84.73, 91.82, pale)
  // Taylor and Washington both slope across the thresholds. Give each
  // stair enough run for the lower edge of the sloped sidewalk.
  const floor = 80.85
  const porch = panel(t, 4.27, 6.46, -2.63)
  stoop(porch, porch.len / 2, porch.len, floor, 1.53, near, access, 0x93867b)
  const lower = panel(w, 12.48, 14.66, -2.18)
  stoop(lower, lower.len / 2, lower.len, 78.22, 1.08, near, access, 0x908479)
  // In the corner bay the two street faces share a diagonal light.
  const profile: Point[] = [[0, 0], [1.02, 0.87], [1.02, 2.87], [0, 3.59]]
  const outer = bay(t, profile.map(([d, u]) => [u, d]), 84.73, 91.82, pale, parts)
  const angle = [point(t, 7.4, 0), p[5], p[6], p[7], p[8], point(w, 3.11, 0), c]
  shell(b, parts, angle, 84.73, 91.82, pale)
  const faces = angle.slice(1, -1).map((q, i) => new Wall(b, ...angle[i], ...q))
  for (const x of [11.6, 20.0, 29.52])
    faces.push(...bay(w, [[x - 1.69, 0], [x - 0.94, 0.84], [x + 0.94, 0.84], [x + 1.69, 0]], 84.73, 91.82, pale, parts))
  for (const f of [...faces, ...outer, t, w]) {
    belt(f, 91.84, stone, 0.27, 0.41)
    if (!near) continue
    belt(f, 84.76, stone, 0.22, 0.35)
    belt(f, 88.29, stone)
    const count = Math.round(f.len / 0.29)
    for (let j = 0; j < count; j++) f.ledge(stone, (j + 0.5) * f.len / count, 91.55, 0.11, 0.28, 0.21, 0.12)
    if (f === t || f === w) continue
    for (const y of [85.24, 88.75])
      light(f, f.len / 2, y, f.len - 0.22, 2.28, 1, iron)
  }
  if (!near) return
  recess(t, 4.27, 6.46, 2.63, 83.75, 0x72685e)
  recess(w, 12.48, 14.66, 2.18, 81.08, 0x63594e)
  door(porch, 1.08, floor, 1.2, 0x5b3730, stone)
  door(lower, 1.05, 78.22, 1.25, iron, stone)
  w.face('flat', iron, 10.94, 78.13, 1.02, 2.35, 0.06)
  rail(w, 10.98, 11.91, 78.2, 2.2, 0.11)
  for (const [f, from, to, y] of [[t, 4.27, 6.46, 83.75], [w, 12.48, 14.66, 81.08]] as const) {
    for (const u of [from, to]) f.ledge(stone, u, y - 1.52, 0.19, 3.04, 0.32, 0.08)
    f.ledge(stone, (from + to) / 2, y, to - from + 0.47, 0.18, 0.34, 0.09)
  }
  for (const side of [-1, 1]) b.rod(stone, t.pt(5.36 + side * 1.4, 83.81, 0.15), t.pt(5.36, 84.43, 0.15), 0.17)
  for (const f of [w, t]) {
    for (const x of (f === w ? [6.02, 8.22, 14.98, 16.97, 23.28, 25.28] : [4.7, 6.08])) {
      for (const y of [81.99, 85.65, 89.24]) if (y > 84 || f === w) light(f, x, y, 1.09, 1.41, 1, stone)
    }
    for (const x of (f === w ? [1.29, 11.63, 20.03, 29.62] : [1.75, 8.64]))
      light(f, x, 81.56, 1.92, 2.15, 2, stone)
    for (const x of (f === w ? [3.06, 6.16, 9.2, 16.78, 20.03, 24.03, 26.4, 29.63] : [1.75, 8.64]))
      light(f, x, f === w && x < 10 ? 79.89 : 79.64, 1.34, 0.77, 1, stone, 0)
    escape(f, f === w ? 15.96 : 5.39, [88.44, 91.99])
  }
  for (const [from, to] of [[0, 12.48], [14.66, w.len]])
    w.ledge(stone, (from + to) / 2, 80.84, to - from, 0.16, 0.21, 0.09)
  for (const [from, to] of [[0, 4.27], [6.46, t.len]])
    t.ledge(stone, (from + to) / 2, 80.82, to - from, 0.12, 0.22, 0.07)
}

function yellow({ b, p, base, parts, near, access }: Scene) {
  const a: Point = [-283.74, -363.66], c: Point = [-283.74, -352.24]
  const w = new Wall(b, ...a, ...c)
  const back = [...p.slice(9), ...p.slice(0, 7)]
  const ring = [a, c, ...back]
  const l = 4.64, r = 6.75
  shell(b, parts, [a, ...notch(w, l, r, 2.48), c, ...back], base, 81.78, ochre)
  shell(b, parts, ring, 81.78, 89.66, ochre)
  const porch = panel(w, l, r, -2.48)
  stoop(porch, porch.len / 2, porch.len, 78.71, 1.38, near, access, 0x928171)
  for (const x of [2.19, 9.23]) {
    const faces = bay(w, [[x - 2.08, 0], [x - 1.07, 0.81], [x + 1.07, 0.81], [x + 2.08, 0]], 82.48, 89.47, ochre, parts)
    if (near) for (const face of faces) for (const y of [83.03, 86.21])
      light(face, face.len / 2, y, face.len - 0.28, 2.09, 1, iron)
  }
  belt(w, 89.61, 0xbfa47c, 0.25, 0.74)
  if (!near) return
  recess(w, l, r, 2.48, 81.78, 0x69503c)
  door(porch, 1.05, 78.71, 1.29, 0x4a3227, iron)
  for (const x of [2.21, 9.22]) {
    for (const dx of [-1.15, 0, 1.15]) light(w, x + dx, 79.46, dx ? 0.79 : 1.43, 2.15, 1, iron)
    rail(w, x - 1.57, x + 1.57, 79.34, 0.82, 0.18)
    w.ledge(0xb89064, x, 79.21, 4.19, 0.18, 0.31, 0.09)
  }
  w.face('flat', 0x947655, 0.13, 77.16, 0.9, 1.90, 0.039)
  for (const y of [83.06, 86.25]) light(w, 5.69, y, 1.42, 2.04, 1, iron)
  for (let i = 0; i <= 12; i++) {
    const t = i * Math.PI / 12
    const ray = (r: number) => w.pt(5.7 + Math.cos(t) * r, 81.04 + Math.sin(t) * r, 0.148)
    b.rod(iron, ray(1.18), ray(1.63), 0.04)
  }
}

// The two western wings have matching three-storey fronts set back from
// Taylor. The gap between them is gated. The southern arch is separate.
function courtFront({ b, parts, near }: Scene, w: Wall, north: boolean) {
  const x = north ? 5.95 : 8.76
  const bottom = north ? 77.27 : 77.51
  const top = north ? 87.85 : 87.59
  const faces = bay(w, [[x - 2.16, 0], [x - 0.72, 0.93], [x + 0.72, 0.93], [x + 2.16, 0]], bottom, top, apricot, parts)
  belt(w, top, clay, 0.17, 0.87)
  if (!near) return
  const triple = north ? 11.48 : 2.15
  const narrow = north ? 8.89 : 5.18
  const end = north ? 1.8 : 12.31
  for (const face of faces) belt(face, top, clay, 0.17, 0.31)
  for (let j = 0; j < 3; j++) {
    const y = bottom + 0.44 + 3.15 * j
    for (const f of faces) {
      light(f, f.len / 2, y, f.len - 0.26, 2.22, 1, iron)
      f.ledge(iron, f.len / 2, y + 0.74, f.len - 0.3, 0.042, 0.04, 0.093)
      if (!j) rail(f, 0, f.len, y, 0.88, 0.18)
    }
    if (j || north) light(w, end, y, north ? 1.69 : 1.82, 2.18, 2, iron)
    archedLight(w, narrow, y + 0.17, 0.67, 0xc28a65)
    light(w, triple, y, 2.84, 2.16, 3, iron)
    if (!j) rail(w, triple - 1.49, triple + 1.49, y, 0.88, 0.15)
    if (j === 1) {
      w.ledge(0xcd9d79, triple, y + 2.44, 3.21, 0.11, 0.25, 0.09)
      for (const f of faces) belt(f, y + 2.49, 0xbf865b)
    }
  }
  for (let i = 0; i < 35; i++)
    w.ledge(0x714c3a, i * 0.39 + 0.19, top - 0.16, 0.116, 0.18, 0.48, 0.18)
  if (!north) {
    const y = b.at(...point(w, end, 0))
    hood(w, 10.99, 13.61, 81.42, 1.22, 0xae6a49)
    const inner = recess(w, 10.99, 13.61, 2.51, 81.42, 0x45362b)
    rail(inner, 0.01, inner.len - 0.01, y - 0.42, 3.23, 0.15)
    for (const u of [0.06, 1.31, 2.56]) inner.ledge(iron, u, y + 1.48, 0.09, 3.46, 0.13, 0.12)
  }
}

function southCourt(s: Scene) {
  const { b, p, parts, base, near, access } = s
  const a: Point = [-282.98, -377.94], c: Point = [-282.98, -363.68]
  const w = new Wall(b, ...a, ...c)
  const back = [...p.slice(30), ...p.slice(0, 23)]
  const top = 82.28
  shell(b, parts, [a, ...notch(w, 10.99, 13.61, 2.51), c, ...back], base, 81.42, apricot)
  shell(b, parts, [a, c, ...back], 81.42, top, apricot)
  shell(b, parts, [a, c, p[30], p[31], [-263.55, -366.1], ...p.slice(15, 23)], top, 87.59, apricot)
  courtFront(s, w, false)
  // Closed double gate and tiled arch across the central court.
  const g = new Wall(b, -282.88, -381.33, -282.88, -377.94)
  const y = b.at(...point(g, 1.69, 0))
  if (access) access.colliders.push(access.walker.box(...g.pt(1.69, y + 1.3), g.len, 2.87, 0.16, g.yaw))
  if (!near) return
  rail(g, 0, g.len, y - 0.22, 2.62, 0)
  for (const u of [0, 1.69, g.len]) g.ledge(iron, u, y + 1.14, 0.09, 2.75, 0.14)
  for (const x of [0.79, 2.58]) g.ledge(0xb9915e, x, y + 1.37, 0.32, 0.39, 0.07, 0.07)
  hood(g, 0, g.len, y + 4.14, 0.74, apricot)
  for (const d of [-1, 1]) b.rod(clay, g.pt(1.69, y + 4.43), g.pt(1.69 + d * 1.81, y + 4.05), 0.25, 'matte', 'box')
}

function northCourt(s: Scene) {
  const { b, p, parts, base, near } = s
  const east: Point = [-237.45, -394.91], west: Point = [-283.02, -394.91], end: Point = [-283.02, -381.33]
  const w = new Wall(b, ...east, ...west), t = new Wall(b, ...west, ...end)
  const back = [...p.slice(17, 29)]
  const a = 11.94, r = 15.68, d = 1.75
  // Jackson drops toward the fenced yard. The tree canopy above the
  // eastern retaining wall is excluded from the apartment roof.
  shell(b, parts, [east, ...notch(w, a, r, d), west, end, ...back], base, 74.78, apricot)
  shell(b, parts, [east, west, end, ...back], 74.78, 84.78, apricot)
  shell(b, parts, [[-263.53, -394.91], west, end, ...p.slice(17, 25)], 84.78, 87.85, apricot)
  shell(b, parts, [p[0], p[1], p[28], p[29]], base, 71.94, 0xbda787)
  const fence = new Wall(b, ...p[0], ...p[1])
  belt(fence, 72.68, 0x7e7059, 1.56, 0.17)
  courtFront(s, t, true)
  for (const x of [2.46, 24.47, 33.1, 42.38]) {
    const top = x < 26 ? 84.78 : 87.85
    const faces = bay(w, [[x - 1.89, 0], [x - 0.8, 0.92], [x + 0.8, 0.92], [x + 1.89, 0]], top - 7.34, top, apricot, parts)
    if (near) for (const f of faces) {
      belt(f, top, clay)
      for (const y of [top - 6.93, top - 3.73]) light(f, f.len / 2, y, f.len - 0.31, 2.02, 1, iron)
    }
  }
  if (!near) return
  const archway = recess(w, a, r, d, 74.78, 0x473933)
  hood(w, a, r, 74.78, 0.64, 0xb6734f)
  archway.face('flat', 0x403931, 0.13, 70.72, 3.42, 2.81, 0.063)
  const center = (a + r) / 2
  for (const y of [75.38, 78.68, 81.98]) {
    for (const k of [-1, 0, 1]) arch(w, center + 1.18 * k, y, 0.56, 1.65, 0.5, 0.064, 0xe1b493, 0x4f4039)
    rail(w, a, r, y - 0.06, 0.93, 0.21)
  }
  for (const x of [5.54, 8.04, 18.94, 21.46, 28.25, 36.77, 38.52]) {
    const upper = x < 26 ? 84.78 : 87.85
    for (let j = 0; j < 4; j++) {
      const y = upper - 3.64 - 3.15 * j
      if (y > b.at(...point(w, x, 0)) + 0.55) light(w, x, y, x === 8.04 || j === 3 ? 1.13 : 1.68, 1.86, 2, iron)
    }
  }
  for (let j = 0; j < 11; j++) fence.ledge(0x514d3f, 0.39 + 1.52 * j, 72.68, 0.078, 1.69, 0.19, 0.06)
}

// Two levels of industrial glazing. Mason has round-headed upper lights.
// The lower openings along Washington shorten as the grade rises.
function industrial(w: Wall, u: number, y: number, span: number, spring: number, rise: number) {
  if (spring < y + 0.4) return
  const h = spring - y
  arch(w, u, y, span / 2, h, rise, 0.048, darkBrick, 0x45535c)
  light(panel(w, u - span / 2, u + span / 2, 0.051), span / 2, y, span, h, 6, 0x677072, 0)
  for (let j = 0; j <= 4; j++) w.ledge(0x848985, u, y + h * j / 4, span - 0.09, 0.046, 0.06, 0.158)
  w.ledge(0x828887, u, y + h / 2, 0.094, h, 0.065, 0.16)
  for (let j = -2; j <= 2; j++) {
    const d = rise * Math.sqrt(1 - j * j / 9)
    w.ledge(0x7e8380, u + span * j / 6, spring + d / 2, 0.04, d, 0.051, 0.135)
  }
}

function barn({ b, p, base, parts, near }: Scene) {
  const a: Point = [-215.12, -310.97], c: Point = [-158.04, -310.97], e: Point = [-158.04, -353.17]
  const w = new Wall(b, ...a, ...c), m = new Wall(b, ...c, ...e)
  const shop = new Wall(b, ...p[14], ...p[15])
  const north = new Wall(b, ...p[2], ...p[3])
  const back = [...p.slice(16), ...p.slice(0, 6)]
  // On Jackson the track turns in the opposite direction. The north
  // portal shares its west pier with the edge of the retaining wall.
  const j = [point(north, 0.46, 0), point(north, -1.26, -6.47),
    point(north, 5.18, -6.47), point(north, 6.91, 0)]
  const below = [...p.slice(16), p[0], p[1], p[2], ...j, p[3], p[4], p[5]]
  // The siding bends west as it enters. Keep the track clear through the
  // reveal and use a shaded back wall where the interior is undocumented.
  const mouth = [point(w, 9.15, 0), point(w, 7.62, -5.68), point(w, 13.96, -5.68), point(w, 15.58, 0)]
  const lower = [a, ...mouth, c, ...notch(m, 1.45, 4.84, 0.76), e,
    p[14], ...notch(shop, 2.25, 7.73, 3.74), p[15], ...below]
  const ring = [a, ...mouth, c, e, p[14], p[15], ...below]
  shell(b, parts, lower, base, 63.96, brick)
  shell(b, parts, ring, 63.96, 71.62, brick)
  shell(b, parts, [a, c, e, p[14], p[15], ...back], 71.62, 72.6, brick)
  shell(b, parts, [[-199.65, -312.08], [-188.13, -312.08], [-188.13, -357.6], [-199.65, -357.6]], 72.6, 75.53, darkBrick)
  shell(b, parts, [[-187.12, -360.83], [-169.73, -360.83], [-169.73, -364.94], [-187.12, -364.94]], 72.6, 77.27, 0x877669)
  const stack = (radius: number): Point[] => Array.from({length: 16}, (_, i) =>
    [-196.84 + radius * Math.cos(i * Math.PI / 8), -313.52 - radius * Math.sin(i * Math.PI / 8)])
  shell(b, parts, stack(1.82), 75.53, 86.61, brick)
  shell(b, parts, stack(1.94), 86.61, 87.1, darkBrick, 0x47362e)
  for (const f of [m, w, shop]) {
    belt(f, 72.61, darkBrick, 0.29, 0.32)
    if (near) belt(f, 73.03, 0xa39386, 0.15, 0.37)
  }
  if (!near) return
  const masonry = (f: Wall, a: number, z: number, floor: number, top = 72.62) =>
    f.face('brick', 0xffe5d7, a, floor, z - a, top - floor, 0.014, [0, 0, (z - a) / 2.8, (top - floor) / 2.8])
  masonry(new Wall(b, ...p[0], ...p[1]), 0, 6.11, 62.75)
  masonry(north, 0, 0.46, 64.2)
  masonry(north, 0.46, 6.91, 71.62)
  masonry(north, 6.91, north.len, 64.2)
  belt(north, 72.58, 0x6c5853, 0.28, 0.29)
  hood(north, 0.46, 6.91, 71.62, 1.02, darkBrick)
  const inside = panel(north, -1.26, 5.18, -6.47)
  inside.face('flat', 0x2b2926, 0, 64.45, inside.len, 7.17, 0.04)
  north.ledge(0x4d423a, 2.86, 71.58, 6.34, 0.09, 6.47, -3.24)
  north.ledge(0x596762, 0.82, 68.39, 0.71, 4.3, 0.13, 0.024)
  north.ledge(0xd3a657, 0.82, 67.74, 0.73, 0.2, 0.11, 0.09)
  for (const depth of [1.25, 4.52]) b.solid('ball', 0xf2dfb9, ...north.pt(3.7 - 0.27 * depth, 70.82, -depth), 0.27, 0.26, 0.27)
  masonry(m, 0, 1.45, 58.4)
  masonry(m, 1.45, 4.84, 63.96)
  masonry(m, 4.84, m.len, 57.36)
  masonry(shop, 0, 2.25, 56.85)
  masonry(shop, 2.25, 7.73, 63.96)
  masonry(shop, 7.73, shop.len, 56.85)
  masonry(w, 0, 9.15, 65)
  masonry(w, 9.15, 15.58, 71.62)
  masonry(w, 15.58, w.len, 58.75)
  for (const f of [m, w, shop]) {
    for (const y of [64.24, 64.53, 65.67, 65.88]) belt(f, y, darkBrick, 0.104, 0.23)
  }
  for (const x of [3.18, 8.23, 13.41, 18.63, 23.79, 28.92, 34.07, 39.19]) {
    industrial(m, x, 66.95, 3.0, 69.96, 1.41)
    if (x === 3.18) continue
    const floor = b.at(...point(m, x, 0))
    industrial(m, x, floor + (x === 13.41 ? 0.03 : 0.98), 3.02, 63.56, 0.21)
    if (x === 13.41) m.face('flat', 0x6d7678, x - 1.42, floor - 0.29, 2.84, 1.65, 0.19)
  }
  const main = recess(m, 1.45, 4.84, 0.76, 63.96, 0x5c5350)
  for (const x of [0.95, 2.42]) door(main, x, 59.26, 1.31, 0x756b60, 0xb1a898)
  light(main, 1.69, 62.54, 3.19, 1.2, 5, 0x797671, 0)
  main.face('flat', 0x9ca8a8, 0.03, 61.72, 3.32, 0.72, 0.052)
  m.ledge(0x9ba4a2, 3.12, 63.33, 5.72, 0.29, 2.12, 0.99)
  for (const x of [0.59, 5.71]) b.rod(iron, m.pt(x, 63.45, 1.78), m.pt(x, 65.1, 0.03), 0.039)
  m.ledge(0xb27a42, 0.84, 59.74, 0.49, 1.12, 0.46, 0.19)
  const bay = recess(shop, 2.25, 7.73, 3.74, 63.96, 0x252322)
  hood(shop, 2.25, 7.73, 63.96, 0.48, darkBrick)
  shop.ledge(0x6b7376, 4.99, 62.98, 5.46, 0.81, 0.09, 0.032)
  bay.face('flat', 0x272929, 0, 57.4, 5.47, 5.47, 0.07)
  industrial(shop, 10.1, 58.62, 2.09, 63.22, 0.32)
  for (const x of [4.75, 8.83]) industrial(shop, x, 66.69, 2.57, 70.48, 0.35)
  const track = panel(w, 7.62, 13.96, -5.68)
  track.face('flat', 0x302e2c, 0, 64.51, track.len, 7.11, 0.03)
  w.ledge(0x5e5045, 11.49, 71.56, 6.42, 0.12, 5.68, -2.84)
  hood(w, 9.15, 15.58, 71.62, 1.18, darkBrick)
  for (const x of [22.18, 27.23, 32.3, 37.4, 42.48, 47.61, 52.51]) {
    const y = b.at(...point(w, x, 0))
    industrial(w, x, 66.94, 3.28, 70.86, 0.44)
    if (x !== 22.18) industrial(w, x, Math.max(59.52, y - 0.22), 3.26, 63.69, 0.2)
  }
  for (const x of [21.64, 22.89]) door(w, x, 64.32, 1.12, 0x85776d, ivory)
  light(w, 22.25, 66.82, 3.01, 1.09, 7, ivory, 0)
  // The guard follows the sloping sidewalk. It ends clear of the track
  // and the upper door, leaving the curbside route open.
  for (let j = 0; j < 15; j++) {
    const x = 23.75 + j * 2.04
    const pt = (u: number, h: number) => w.pt(u, b.at(...point(w, u, 1.12)) + h, 1.12)
    b.rod(0x908d89, pt(x, 1.06), pt(x + 2.04, 1.06), 0.067)
    for (let k = 0; k < 8; k++) {
      const u = x + k * 0.255
      b.rod(0x908d89, pt(u, -0.07), pt(u, 1.06), k === 0 ? 0.078 : 0.039)
    }
  }
}
