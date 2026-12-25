// Pacific to Broadway between Battery and Front. Both former courtyard
// footprints on the 33-home parcel share the observed L-shaped structure.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { ivory, panel, point, shell, type Part } from './houseDetails'
import { light } from './clayEast'
import { artwork } from './waterfrontGeometry'
import { recordProfile } from './surveyLevels'
import type { Access } from './portalSteps'

const iron = 0x282929,
  brick = 0x844a3f,
  bronze = 0x554941,
  cream = 0xb8b5a9,
  slate = 0x44444a
type Site = { b: Batch; near: boolean; parts: Part[]; owned: MeshLambertMaterial[]; access?: Access }
const lots: Record<string, [x: number, count: number, draw: (s: Site) => void]> = {
  '0170246': [849.21, 4, battery],
  '0110180': [839.61, 4, pacific],
  '0001732': [871.63, 14, arches],
  '0001579': [913.84, 4, warehouse],
  '0001370': [913.8, 10, front],
}
// The source survey retained two small courtyard footprints. One was
// classified as open ground. Restore the contiguous occupied frontage
// before the low open-space rule runs, including in the survey picker.
const infill: Record<string, Point[]> = {
  '0170246': rectangle(830.61, -537.79, 872.53, -525.55),
  '0110180': rectangle(839.5, -525.55, 872.53, -508.16),
}
export function nobRow21Plan(lot: Building): Building[] | undefined {
  if (!Object.hasOwn(infill, lot.id) || lot.p.length !== 4 || lot.p[0][0] !== lots[lot.id][0]) return
  return [{ ...lot, p: infill[lot.id], top: lot.id === '0170246' ? 31.14 : 31.16 }]
}
export function nobRow21Site(id: string) {
  return Object.hasOwn(lots, id)
}
export function nobRow21(
  b: Batch,
  lot: Building,
  near: boolean,
  access?: Access,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  if (!nobRow21Site(lot.id)) return
  const [x, count, draw] = lots[lot.id]
  if (lot.p !== infill[lot.id] && (lot.p.length !== count || lot.p[0][0] !== x)) return
  const parts: Part[] = []
  draw({ b, parts, near, access, owned })
  return recordProfile(lot, parts)
}
function rectangle(x: number, z: number, r: number, t: number): Point[] {
  return [
    [x, z],
    [x, t],
    [r, t],
    [r, z],
  ]
}
function roofBox(s: Site, x: number, z: number, r: number, t: number, base: number, top: number, c: number) {
  shell(s.b, s.parts, rectangle(x, z, r, t), base, top, c)
}
function parapet(w: Wall, y: number, h: number, color: number) {
  w.ledge(color, w.len / 2, y + h / 2, w.len, h, 0.24, -0.115)
  w.ledge(color, w.len / 2, y + h, w.len + 0.06, 0.095, 0.31, -0.096)
}
function grade(w: Wall, x: number) {
  return w.b.at(...point(w, x, 0.06))
}
function glazing(w: Wall, x: number, y: number, width: number, top: number, panes: number) {
  light(w, x, y - 0.13, width, top - y + 0.13, panes, iron, 1 - 1.1 / (top - y + 0.13))
}
function inset(w: Wall, u: number, r: number, d: number, head: number): Point[] {
  w.ledge(iron, (u + r) / 2, head, r - u, 0.061, d, -d / 2)
  return [point(w, u, 0), point(w, u, -d), point(w, r, -d), point(w, r, 0)]
}
function handle(w: Wall, x: number, y: number) {
  w.ledge(0xccbea5, x, y + 1.05, 0.04, 0.42, 0.072, 0.138)
}
function label(s: Site, w: Wall, key: number, x: number, y: number) {
  if (!s.near || typeof document === 'undefined') return
  const name = 'front-battery-addresses'
  if (!s.b.materials[name]) {
    artwork(s.b, name, 512, 64, (g) => {
      g.fillStyle = 'white'
      g.font = 'bold 48px Arial'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      ;['750', '747', '733', 'FRONT'].forEach((v, i) => g.fillText(v, 64 + 128 * i, 32, 119))
    })
    const mat = s.b.materials[name] as MeshLambertMaterial
    mat.vertexColors = true
    s.owned.push(mat)
  }
  const width = key === 2 ? 1.04 : 0.79
  w.face(name, ivory, x - width / 2, y, width, key === 3 ? 0.18 : 0.35, 0.184, [key / 4, 0, (key + 1) / 4, 1])
}
function solidDoor(w: Wall, u: number, width: number, head: number, c = iron) {
  const y = grade(w, u) - 0.2
  w.face('flat', c, u - width / 2, y, width, head - y, 0.041)
  w.ledge(0xd8c6a1, u + width * 0.37, y + 1.24, 0.035, 0.37, 0.081, 0.096)
}
function pair(w: Wall, u: number, width: number, head: number, n = 4) {
  const y = grade(w, u)
  glazing(w, u, y, width, head, n)
  for (const i of [-1, 1]) handle(w, u + i * 0.125, y)
}
function grids(w: Wall, x: number, width: number, base: number, rows: number, n: number, trim = iron) {
  for (let i = 0; i < rows; i++) {
    const y = base + 3.72 * i
    const step = width / n,
      left = x - width / 2
    w.face('flat', trim, left, y, width, 3.52, 0.045)
    for (let j = 0; j < n; j++) {
      const color = (i + j) % 3 ? 0x6691b4 : 0x719abc
      w.face('flat', color, left + j * step + 0.06, y + 0.08, step - 0.12, 3.34, 0.057, undefined, 0.47)
    }
    w.ledge(iron, x, y + 0.61, width, 0.069, 0.1, 0.09)
    w.ledge(iron, x, y, width, 0.14, 0.12, 0.091)
  }
}
function battery(s: Site) {
  const { b, parts, near } = s
  const wall = new Wall(b, 830.61, -537.79, 830.61, -525.55)
  const p = rectangle(830.61, -537.79, 864.37, -525.55)
  // First two floors are bronze-colored. A double-height entrance to
  // the right drops below the neighboring tower windows at the saloon.
  shell(b, parts, [p[0], ...inset(wall, 9.55, 11.73, 0.88, 8.18), ...p.slice(1)], 2.71, 8.18, bronze)
  shell(b, parts, p, 8.18, 12.19, bronze)
  shell(b, parts, p, 12.19, 16.23, cream)
  const roof: Point[] = [
    [830.32, -537.79],
    [830.32, -529.03],
    [841.46, -529.03],
    [841.46, -525.55],
    [864.37, -525.55],
    [864.37, -537.79],
  ]
  shell(b, parts, roof, 16.23, 31.14, cream)
  b.box(cream, 830.465, 14.22, -533.41, 0.29, 4.06, 8.76)
  const upper = new Wall(b, ...roof[0], ...roof[1])
  parapet(upper, 31.14, 1.1, cream)
  parapet(panel(wall, 8.76, 12.24, 0), 16.23, 1.1, bronze)
  roofBox(s, 864.37, -537.79, 872.53, -527.86, 2.71, 8.94, bronze)
  roofBox(s, 864.37, -527.86, 872.53, -525.55, 2.71, 23.62, cream)
  roofBox(s, 838.11, -532.33, 846.68, -530.42, 31.14, 34.08, 0x9d9484)
  // The rooftop enclosure crosses both footprints. Keep each half in
  // its own profile for the camera and roof survey.
  roofBox(s, 847.56, -530.74, 859.88, -525.55, 31.14, 35.21, 0x948d83)
  if (!near) return
  for (let i = 0; i < 4; i++) {
    const u = 1.91 + i * 1.95
    light(wall, u, 5.67, 1.32, 2.39, 1, iron, 0)
    light(wall, u, 8.77, 1.32, 3.22, 1, iron, 0)
  }
  for (let y = 5.55; y < 12.17; y += 0.16) wall.face('flat', 0x423935, 0, y, 8.76, 0.02, 0.016)
  const gate = panel(wall, 9.55, 11.73, -0.88)
  solidDoor(gate, gate.len / 2, gate.len, 8.14)
  for (let i = 0; i < 5; i++) gate.ledge(0x343231, 0.22 + 0.43 * i, 6.66, 0.052, 2.89, 0.056, 0.073)
  light(wall, 10.64, 8.77, 2.27, 3.22, 2, iron, 0.23)
  light(wall, 10.59, 12.58, 2.28, 3.27, 2, iron, 0.26)
  for (const u of [9.21, 12]) wall.ledge(0xaa884b, u, 6.85, 0.39, 0.44, 0.066, 0.09)
  grids(upper, 4.38, 7.09, 12.67, 5, 4)
  for (const u of [2.63, 4.38, 6.13]) upper.ledge(iron, u, 21.88, 0.113, 18.44, 0.25, 0.124)
}
function pacific(s: Site) {
  const { b, near, parts } = s
  const w = new Wall(b, 839.5, -508.16, 872.53, -508.16)
  const p = rectangle(839.5, -525.55, 872.53, -508.16)
  shell(
    b,
    parts,
    [
      p[0],
      p[1],
      ...inset(w, 1.25, 3.17, 1.89, 8.76),
      ...inset(w, 10.36, 16.98, 1.06, 8.76),
      ...inset(w, 26.87, 32.31, 0.36, 8.76),
      p[2],
      p[3],
    ],
    2.72,
    8.76,
    bronze,
  )
  shell(b, parts, p, 8.76, 8.94, bronze)
  // Two windows project past the inset run of glass on Pacific.
  const ring: Point[] = [
    [841.46, -525.55],
    [841.46, -508.16],
    [849.68, -508.16],
    [849.68, -511.31],
    [856.57, -511.31],
    [856.57, -508.16],
    [866.75, -508.16],
    [866.75, -511.31],
    [872.53, -511.31],
    [872.53, -525.55],
  ]
  shell(b, parts, ring, 8.94, 23.62, cream)
  roofBox(s, 839.5, -522.52, 841.46, -509.07, 8.94, 25.46, cream)
  roofBox(s, 841.46, -525.55, 849.68, -508.16, 23.62, 31.16, cream)
  roofBox(s, 849.68, -525.55, 864.37, -511.31, 23.62, 31.16, cream)
  roofBox(s, 856.57, -511.31, 866.75, -508.16, 23.62, 27.23, cream)
  roofBox(s, 847.56, -525.55, 859.88, -517.33, 31.16, 35.21, 0x948d83)
  parapet(panel(w, 1.96, 10.18, 0), 31.16, 1.1, cream)
  parapet(panel(w, 17.07, 27.25, 0), 27.23, 1.1, cream)
  if (!near) return
  const lobby = panel(w, 10.36, 16.98, -1.06)
  pair(lobby, 3.33, 6.57, 8.61, 6)
  pair(panel(w, 1.25, 3.17, -1.89), 0.96, 1.91, 8.5, 2)
  glazing(w, 6.55, 4.52, 6.44, 8.61, 4)
  glazing(w, 19.42, 4.52, 4.47, 8.61, 3)
  solidDoor(w, 23.93, 3.85, 8.51, bronze)
  const gate = panel(w, 26.87, 32.31, -0.36)
  solidDoor(gate, 2.72, 5.39, 8.56, 0x56483d)
  for (let i = 0; i < 6; i++) gate.face('flat', iron, 0, 4.9 + 0.62 * i, gate.len, 0.03, 0.066)
  for (const [u, width, n, rows, off] of [
    [6.07, 6.97, 4, 6, 0],
    [13.62, 6.76, 3, 6, -3.15],
    [22.16, 8.94, 5, 5, 0],
    [30.09, 5.6, 3, 4, -3.15],
  ]) {
    const face = panel(w, u - width / 2, u + width / 2, off)
    grids(face, width / 2, width, 9.04, rows, n, bronze)
  }
}
function arch(w: Wall, u: number, y: number, span: number, h: number, c: number, blind = false) {
  light(w, u, y, span, h, 4, iron, 0.54)
  // Segmental heads. Cover just the upper two shoulders of the glass.
  const p = (i: number) => w.pt(u + span * (i / 10 - 0.5), y + h - 0.77 * Math.pow(i / 5 - 1, 2), 0.112)
  for (let i = 0; i < 10; i++) {
    const m = u + span * (i / 10 - 0.5)
    w.b.quad('flat', c, p(i), p(i + 1), w.pt(m + span / 10, y + h + 0.01, 0.112), w.pt(m, y + h + 0.01, 0.112))
    w.b.rod(iron, p(i), p(i + 1), 0.068, 'matte', 'box')
  }
  if (blind)
    for (let j = 0; j < 4; j++)
      w.face(
        'flat',
        0x939897,
        u - span / 2 + 0.07 + (j * span) / 4,
        y + 0.13,
        span / 4 - 0.136,
        h * 0.45,
        0.073,
      )
}
function arches(s: Site) {
  const { b, near, parts, access } = s
  const wall = new Wall(b, 830.32, -591.88, 830.32, -550.12)
  const north = new Wall(b, 872.26, -591.88, 830.32, -591.88)
  const edge: Point[] = [
    [830.32, -591.88],
    [830.32, -583.56],
    [831.49, -583.56],
    [831.49, -575.29],
    [832.68, -575.29],
    [832.68, -567],
    [833.86, -567],
    [833.86, -558.94],
  ]
  const court: Point[] = [
    [838.5, -558.94],
    [838.5, -550.12],
    [863.62, -550.12],
    [863.62, -558.94],
    [872.26, -558.94],
    [872.26, -591.88],
  ]
  shell(
    b,
    parts,
    [...edge, ...court, ...inset(north, 1.53, 6.95, 0.67, 9.53), ...inset(north, 9.91, 15.22, 0.52, 9.53)],
    3.62,
    9.53,
    brick,
  )
  shell(b, parts, [...edge, ...court], 9.53, 24.41, brick)
  shell(
    b,
    parts,
    [
      ...edge,
      [855.38, -558.94],
      [855.38, -566.97],
      [863.39, -566.97],
      [863.39, -588.53],
      [855.38, -588.53],
      [855.38, -591.88],
    ],
    24.41,
    31.84,
    brick,
  )
  roofBox(s, 844.21, -586.53, 858.67, -567.34, 31.84, 36.91, 0x8c7263)
  parapet(panel(north, 0, 16.88, 0), 24.41, 0.94, brick)
  parapet(panel(north, 16.88, north.len, 0), 31.84, 0.62, brick)
  const bays = [0, 1, 2, 3].map((i) => new Wall(b, ...edge[2 * i], ...edge[2 * i + 1]))
  for (const w of bays) parapet(w, 31.84, 0.42, brick)
  // The trellis is on the property line, in front of the stepped brick
  // setback. Keep the arch at the south end open all the way to 750.
  const courtWall = new Wall(b, 838.5, -558.94, 838.5, -550.12)
  const lattice = 0x30282a
  for (const [a, r] of [
    [8.04, 9.02],
    [15.36, 16.59],
    [22.7, 24.37],
    [29.94, 31.99],
    [35.03, 35.9],
    [40.86, 41.71],
  ]) {
    const y = grade(wall, a)
    for (const x of [a, r]) {
      wall.ledge(lattice, x, (y + 13.41) / 2, 0.097, 13.63 - y, 0.128)
    }
    // The full span of each pierced trellis panel blocks passage.
    if (access)
      access.colliders.push(access.walker.box(830.32, y + 2, -591.88 + (a + r) / 2, 0.135, 4.4, r - a + 0.135))
    if (near) {
      for (let u = a + 0.38; u < r - 0.19; u += 0.38)
        wall.face('flat', lattice, u, y - 0.14, 0.046, 13.47 - y, 0.05)
      for (let h = y + 0.19; h < 13.42; h += 0.42) wall.face('flat', lattice, a, h, r - a, 0.051, 0.065)
    }
  }
  for (const [z0, z1] of [
    [-583.84, -577.26],
    [-576.5, -570.55],
    [-569.75, -563.14],
    [-562.1, -558.06],
  ]) {
    const y = b.at(830.91, (z0 + z1) / 2)
    // Allow for the uphill end of each bed so the walker cannot step
    // through the front of the planter and get caught behind it.
    roofBox(s, 830.54, z0, 831.21, z1, y - 0.44, y + 0.54, 0x804933)
    if (near) {
      b.box(0x627044, 830.86, y + 0.61, (z0 + z1) / 2, 0.61, 0.2, z1 - z0 - 0.05)
      for (let z = z0 + 0.33; z < z1; z += 0.63)
        b.solid('crown', 0x829058, 830.86, y + 0.74, z, 0.78, 0.51, 0.89)
    }
  }
  if (!near) return
  for (let i = 0; i < 4; i++) {
    const w = bays[i]
    arch(w, 4.19, 7.21, 5.51, 5.05, brick, true)
    for (const y of [13.42, 17.63, 21.83]) light(w, 4.19, y, 5.33, 3.42, 4, iron, 0.35)
    arch(w, 4.19, 26.12, 5.31, 4.48, brick)
  }
  for (let i = 0; i < 5; i++) {
    const x = 4.24 + i * 8.34
    arch(north, x, i < 2 ? 9.62 : 7.01, 5.32, i < 2 ? 2.98 : 5.6, brick, i >= 2)
    for (const y of [13.54, 17.32, 21.08, 24.86, 28.64])
      if (i > 1 || y < 24) light(north, x, y, 5.37, 2.81, 4, iron, 0)
  }
  for (const [a, r, d] of [
    [1.53, 6.95, 0.67],
    [9.91, 15.22, 0.52],
  ]) {
    const gate = panel(north, a, r, -d)
    solidDoor(gate, gate.len / 2, gate.len, 9.5, 0x352728)
    for (let j = 0; j < 7; j++) gate.face('flat', iron, 0, 6.44 + j * 0.39, gate.len, 0.055, 0.066)
  }
  for (let y = 12.19; y <= 13.56; y += 0.42) wall.face('flat', lattice, 8.04, y, 33.66, 0.058, 0.051)
  for (let x = 8.13; x < 41.69; x += 0.45) wall.face('flat', lattice, x, 12.16, 0.048, 1.35, 0.063)
  for (const y of [10.43, 14.67, 19.36]) light(courtWall, 4.39, y, 7.68, 4.16, 8, iron, 0.52)
  pair(courtWall, 4.35, 4.78, 9.38)
  courtWall.ledge(iron, 4.35, 9.64, 5.21, 0.48, 0.46, 0.21)
  label(s, panel(courtWall, 0, courtWall.len, 0.3), 0, 4.35, 9.48)
  courtWall.ledge(0x575350, 4.35, 11.72, 5.23, 0.17, 2.03, 0.98)
}
function windows(
  w: Wall,
  start: number,
  pitch: number,
  n: number,
  levels: number[],
  color: number,
  cells: number,
) {
  for (let i = 0; i < n; i++) {
    const x = start + pitch * (i + 0.5)
    for (const y of levels) {
      light(w, x, y, pitch - 1.07, 2.32, cells, color, 0.71)
      w.ledge(color, x, y - 0.12, pitch - 0.95, 0.135, 0.25, 0.061)
    }
  }
}
function warehouse(s: Site) {
  const { b, near, parts } = s
  const f = new Wall(b, 914.05, -552.85, 914.05, -591.97)
  const n = new Wall(b, 914.05, -591.97, 872.26, -591.97)
  const p = rectangle(872.26, -591.97, 914.05, -552.85)
  shell(
    b,
    parts,
    [
      p[0],
      p[1],
      p[2],
      ...inset(f, 4.79, 10.91, 0.31, 8.63),
      ...inset(f, 18.13, 22.16, 0.46, 8.63),
      p[3],
      ...inset(n, 34.27, 40.92, 0.45, 8.63),
    ],
    2.28,
    8.63,
    slate,
  )
  shell(b, parts, p, 8.63, 20.27, slate)
  for (const w of [f, n]) {
    parapet(w, 20.27, 0.92, slate)
    w.ledge(slate, w.len / 2, 21.12, w.len + 0.37, 0.25, 0.48, 0.147)
    w.ledge(slate, 22.64, 21.52, 3.21, 1.18, 0.46, -0.15)
  }
  if (!near) return
  const trim = 0x857e74
  windows(f, 0, f.len / 5, 5, [9.44, 13.14, 16.84], trim, 6)
  windows(n, 0, n.len / 5, 5, [9.44, 13.14, 16.84], trim, 6)
  for (const w of [f, n])
    for (let j = 0; j < 5; j++) w.ledge(trim, ((j + 0.5) * w.len) / 5, 8.79, w.len / 5 - 1.08, 0.34, 0.16, 0.04)
  for (const u of [4.18, 12.55, 20.9, 29.2]) glazing(n, u, grade(n, u), 6.98, 8.54, 6)
  solidDoor(panel(n, 34.27, 40.92, -0.45), 3.325, 6.65, 8.54, 0x28282a)
  const shop = panel(f, 4.79, 10.91, -0.31),
    door = panel(f, 18.13, 22.16, -0.46)
  pair(shop, shop.len / 2, shop.len, 8.5)
  label(s, shop, 1, 5.53, 7.31)
  pair(door, 2.01, 4.02, 8.54)
  for (const u of [27.36, 35.22]) glazing(f, u, 4.48, 6.36, 8.53, 5)
  for (const u of [3, 12.59]) solidDoor(f, u, 1.19, 7.32)
}
function front(s: Site) {
  const { b, near, parts } = s
  const w = new Wall(b, 872.53, -508.22, 914.05, -508.22)
  const side = new Wall(b, 914.05, -508.22, 914.05, -552.85)
  const p = rectangle(872.53, -552.85, 914.05, -508.22)
  const c = 0x545457
  shell(
    b,
    parts,
    [
      p[0],
      p[1],
      ...inset(w, 0.85, 5.55, 0.51, 8.13),
      ...inset(w, 6.82, 10.82, 0.44, 8.13),
      ...inset(w, 11.13, 12.27, 0.55, 8.13),
      p[2],
      ...inset(side, 20.04, 24.63, 0.83, 8.13),
      p[3],
    ],
    2.34,
    8.13,
    c,
  )
  shell(b, parts, p, 8.13, 19.27, c)
  roofBox(s, 874.99, -551.05, 912.24, -509.62, 19.27, 22.98, c)
  roofBox(s, 876.57, -549.71, 910.84, -511.36, 22.98, 26.57, c)
  roofBox(s, 878.16, -547.87, 908.76, -513.12, 26.57, 30.25, 0x969490)
  roofBox(s, 886.22, -544.56, 901.69, -517.37, 30.25, 33.35, 0x8f8a82)
  roofBox(s, 887.44, -540.04, 897.18, -521.95, 33.35, 34.99, 0x928b84)
  if (!near) return
  for (const f of [w, side]) {
    const dx = f.len / 7
    windows(f, 0, dx, 7, [9.29, 12.51, 15.73], 0x918f89, 4)
    f.ledge(iron, f.len / 2, 8.46, f.len, 0.18, 0.27, 0.098)
    for (let i = f === w ? 2 : 0; i < 7; i++) {
      if (f === side && i === 3) continue
      const x = (i + 0.5) * dx
      glazing(f, x, grade(f, x), dx - 1.2, 7.81, 3)
    }
  }
  for (const [a, r, d] of [
    [0.85, 5.55, 0.51],
    [6.82, 10.82, 0.44],
  ]) {
    const gate = panel(w, a, r, -d)
    solidDoor(gate, gate.len / 2, gate.len, 8.1, 0x5b5955)
    for (let i = 0; i < 21; i++) gate.face('flat', iron, 0, 4.49 + i * 0.171, gate.len, 0.046, 0.064)
  }
  solidDoor(panel(w, 11.13, 12.27, -0.55), 0.57, 1.13, 7.56)
  const door = panel(side, 20.04, 24.63, -0.83)
  pair(door, door.len / 2, door.len, 7.93)
  label(s, side, 2, 22.33, 8.14)
  label(s, side, 3, 22.33, 7.94)
  for (const [x, z, u, v, y] of [
    [874.99, -509.62, 912.24, -509.62, 19.71],
    [876.57, -511.36, 910.84, -511.36, 23.44],
    [912.24, -509.62, 912.24, -551.05, 19.71],
    [910.84, -511.36, 910.84, -549.71, 23.44],
  ]) {
    const f = new Wall(b, x, z, u, v)
    windows(f, 0, f.len / 6, 6, [y], 0x9c9c9a, 4)
  }
}
