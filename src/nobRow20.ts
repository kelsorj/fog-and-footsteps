// Battery and Pacific. The 2023 roof returns distinguish the two older
// brick buildings on the east curb from the taller infill between them.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { ivory, panel, point, shell, type Part } from './houseDetails'
import { light, escapeFlight } from './clayEast'
import { artwork } from './waterfrontGeometry'
import { recordProfile } from './surveyLevels'
import type { Access } from './portalSteps'

const iron = 0x272726,
  teal = 0x618b8f,
  green = 0x1d765b,
  oxide = 0x804637
type Site = { b: Batch; near: boolean; parts: Part[]; owned: MeshLambertMaterial[]; access?: Access }
const lots: Record<string, [x: number, count: number, draw: (s: Site) => void]> = {
  '0002584': [810.39, 9, club],
  '0021683': [782.38, 5, corner],
  '0007236': [869.88, 4, broker],
  '0041060': [839.41, 4, saloon],
}
export function nobRow20Site(id: string) {
  return Object.hasOwn(lots, id)
}
export function nobRow20(
  b: Batch,
  lot: Building,
  near: boolean,
  access?: Access,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  if (!nobRow20Site(lot.id)) return
  const [x, count, draw] = lots[lot.id]
  if (lot.p.length !== count || lot.p[0][0] !== x) return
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
// One small sheet for the permanent fascia and building numbers. Tenant
// names on the green fabric are only confirmed for 2021.
function sign(s: Site, w: Wall, id: number, u: number, y: number, width: number, h: number, out: number) {
  if (!s.near || typeof document === 'undefined') return
  const key = 'pacific-battery-signs'
  if (!s.b.materials[key]) {
    artwork(s.b, key, 1024, 128, (g) => {
      g.fillStyle = 'white'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.font = 'bold 52px Georgia,serif'
      g.fillText('THE OLD SHIP SALOON', 534, 33, 718)
      g.font = 'bold 25px Georgia,serif'
      g.fillText('EST 1851', 952, 33)
      g.font = 'bold 51px Arial'
      g.fillText('701', 64, 97)
      g.fillText('712', 192, 97)
    })
    const sheet = s.b.materials[key] as MeshLambertMaterial
    sheet.vertexColors = true
    s.owned.push(sheet)
  }
  w.face(
    key,
    ivory,
    u - width / 2,
    y,
    width,
    h,
    out,
    id === 0 ? [0, 0.5, 1, 1] : [(id - 1) / 8, 0, id / 8, 0.5],
  )
}
function club(s: Site) {
  const { b, near, parts } = s,
    tan = 0xa17858
  const wall = new Wall(b, 809.32, -515.54, 809.32, -551.02)
  const back: Point[] = [
    [767.12, -551.1],
    [767.12, -538.53],
    [781.13, -538.48],
    [781.16, -536.21],
    [784.68, -536.18],
    [784.68, -515.54],
  ]
  const start = point(wall, 0, 0),
    end = point(wall, wall.len, 0)
  const entrance = 27.9
  const a = entrance - 1.64,
    r = entrance + 1.64
  shell(b, parts, [start, ...inset(wall, a, r, 0.42, 8.84), end, ...back], 2.8, 8.84, tan)
  shell(b, parts, [start, end, ...back], 8.84, 20.1, tan)
  parapet(wall, 20.1, 1.22, tan)
  roofBox(s, 767.12, -551.02, 787.11, -538.6, 20.1, 23.26, tan)
  roofBox(s, 787.11, -549.76, 804.39, -527.61, 20.1, 24.46, 0x7f827d)
  roofBox(s, 787.83, -548.68, 800.67, -540.44, 24.46, 26.93, 0x8e8c83)
  roofBox(s, 804.44, -526.49, 807.49, -518.44, 20.1, 22.97, 0x847c71)
  if (!near) return
  // Horizontal courses run behind the seven two-light bays.
  for (let y = 5.49; y < 21; y += 0.376) {
    if (y < 8.84) {
      wall.face('flat', 0x73503e, 0, y, a, 0.035, 0.013)
      wall.face('flat', 0x73503e, r, y, wall.len - r, 0.035, 0.013)
    } else wall.face('flat', 0x73503e, 0, y, wall.len, 0.035, 0.013)
  }
  const glass = panel(wall, a, r, -0.42)
  const y = grade(wall, entrance)
  glazing(glass, glass.len / 2, y, glass.len, 8.84, 4)
  handle(glass, 1.52, y)
  handle(glass, 1.76, y)
  wall.ledge(0xb0c2b9, entrance, 8.86, 3.53, 0.094, 1.68, 0.6)
  for (let j = 0; j < 7; j++) {
    const u = [3.78, 8.73, 13.97, 19.12, 23.63, entrance, 31.99][j],
      width = j === 6 ? 2.94 : j === 1 ? 4.14 : 3.73
    for (const base of [11.63, 15.57]) light(wall, u, base, width, 2.56, 3, iron, 0.72)
    if (j === 5) {
      light(wall, u, 8.93, 3.28, 1.56, 3, iron, 0)
      continue
    }
    const g = grade(wall, u)
    glazing(wall, u, g, width, 10.49, 2)
    if (j !== 0) {
      for (const side of [-0.25, 0.25])
        wall.face('flat', 0x797a70, u + width * side - width * 0.21, g + 0.34, width * 0.42, 2.19, 0.073)
    } else handle(wall, u + 0.13, g)
  }
}
function broker(s: Site) {
  const { b, near, parts } = s,
    c = 0x95533f
  const w = new Wall(b, 830.32, -550.12, 830.32, -537.79)
  const p = rectangle(830.32, -550.12, 869.91, -537.79)
  shell(
    b,
    parts,
    [p[0], ...inset(w, 1.24, 3.88, 0.26, 8.63), ...inset(w, 10.24, 11.14, 0.35, 8.63), ...p.slice(1)],
    2.93,
    8.63,
    c,
  )
  shell(b, parts, p, 8.63, 14.53, c)
  parapet(w, 14.53, 0.99, c)
  if (!near) return
  for (const u of [2.56, 6.19, 9.82]) {
    const door = u === 2.56,
      y = grade(w, u)
    const f = panel(w, u - 1.32, u === 9.82 ? 10.24 : u + 1.32, door ? -0.26 : 0)
    const sill = door ? y - 0.08 : y + 0.24
    light(f, f.len / 2, sill, f.len, 8.6 - sill, door ? 3 : 2, iron, 0)
    if (door) handle(f, 1.8, y)
    for (const [base, h] of [
      [8.65, 0.91],
      [10.97, 2.27],
    ]) {
      light(w, u, base, 2.74, h, 4, iron, 0.59)
    }
    w.ledge(0x6e4e41, u, 10.86, 2.84, 0.086, 0.22, 0.096)
  }
  panel(w, 10.24, 11.14, -0.35).face('flat', iron, 0, 4.2, 0.9, 4.4, 0.04)
  w.ledge(0x393736, 11.26, 9.49, 0.16, 1.34, 1.02, 0.58)
}
function fabric(w: Wall, a: number, b: number) {
  const u = (a + b) / 2
  w.b.quad('flat', green, w.pt(a, 7.8, 1.29), w.pt(b, 7.8, 1.29), w.pt(b, 8.48, 0.02), w.pt(a, 8.48, 0.02))
  w.ledge(green, u, 7.63, b - a, 0.36, 0.055, 1.26)
  for (const x of [a, b]) w.b.rod(iron, w.pt(x, 7.53, 1.26), w.pt(x, 8.48, 0), 0.04)
}
function corner(s: Site) {
  const { b, parts, near, access } = s
  const w = new Wall(b, 782.5, -507.95, 809.32, -507.95)
  const side = new Wall(b, 809.32, -507.95, 809.32, -515.54)
  // Both streets open on the same red entrance. The corner post has its
  // own collision and the recess has a real lintel and clear approach.
  const p = rectangle(782.5, -515.54, 809.32, -507.95)
  const red = 0xb32828
  shell(
    b,
    parts,
    [
      p[0],
      p[1],
      ...inset(w, 2.99, 4.11, 0.45, 7.52),
      [807.14, -507.95],
      [807.14, -509.85],
      [809.32, -509.85],
      p[3],
    ],
    2.34,
    8.11,
    teal,
  )
  shell(b, parts, p, 8.11, 16.33, teal)
  b.box(teal, 808.23, 8.08, -508.9, 2.18, 0.09, 1.9)
  b.post(red, 809.05, 4.21, -508.21, 3.91, 0.182)
  if (access) access.colliders.push(access.walker.box(809.05, 6.16, -508.21, 0.18, 3.91, 0.18))
  for (const f of [w, side]) {
    parapet(f, 16.33, 0.65, teal)
    f.ledge(0x567979, f.len / 2, 16.6, f.len + 0.43, 0.17, 0.46, 0.113)
    f.ledge(0x446469, f.len / 2, 9.39, f.len + 0.18, 0.12, 0.28, 0.085)
  }
  roofBox(s, 782.72, -511.75, 786.39, -508.54, 16.33, 19.65, teal)
  roofBox(s, 805.15, -513.51, 807.46, -509, 16.33, 18.89, teal)
  if (!near) return
  for (const [f, u] of [
    [w, 24.64],
    [side, 1.9],
  ] as const) {
    const step = f === w ? 1 : -1
    f.ledge(0x739d8f, u, 6.2, 0.127, 2.87, 0.13, 0.04)
    f.b.rod(0x739d8f, f.pt(u, 7.61, 0.049), f.pt(u + 0.49 * step, 8.09, 0.049), 0.12, 'matte', 'box')
  }
  const reveal = panel(w, 2.99, 4.11, -0.45)
  reveal.face('flat', iron, 0, 4.72, reveal.len, 2.78, 0.03)
  // Door faces Battery with the number on a dark transom.
  const back = panel(side, 0, 1.9, -2.18)
  back.face('flat', red, 0, 4.26, back.len, 3.75, 0.028)
  back.face('flat', 0x2a1e20, 0, 7.08, back.len, 0.95, 0.056)
  back.ledge(0x80202a, 0.95, 5.94, 0.037, 2.22, 0.05, 0.064)
  for (const x of [0.83, 1.07]) handle(back, x, grade(w, 25))
  sign(s, back, 1, 0.95, 7.4, 0.83, 0.36, 0.083)
  for (const [a, r] of [
    [4.52, 7.7],
    [8.41, 12.05],
    [12.62, 16.44],
    [17.18, 20.35],
    [20.92, 23.94],
  ]) {
    const u = (a + r) / 2
    const y = grade(w, u)
    glazing(w, u, y, r - a, 7.64, 3)
    if (a >= 17)
      for (let i = 0; i < 3; i++)
        w.face('flat', 0xbea684, a + 0.068 + (i * (r - a)) / 3, y + 0.24, (r - a) / 3 - 0.128, 2.02, 0.071)
  }
  fabric(w, 3.97, 7.96)
  fabric(w, 8.16, 16.71)
  // The last pair of storefronts had an uncovered frame, visible past
  // the two fabric awnings from both ends of the block.
  for (let i = 0; i <= 10; i++) {
    const x = 16.78 + i * 0.747
    b.rod(ivory, w.pt(x, 7.77, 1.19), w.pt(x, 8.54, 0.02), 0.027)
    b.rod(ivory, w.pt(x, 7.77, 1.19), w.pt(x, 7.42, 1.19), 0.027)
  }
  for (const y of [7.42, 7.77]) w.ledge(ivory, 20.515, y, 7.47, 0.031, 0.031, 1.19)
  for (const y of [9.83, 13.24]) {
    for (const u of [1.39, 3.17, 5.51, 9.38, 13.61, 17.64, 21.63, 24.98]) {
      const short = u === 3.17
      light(w, u, y + (short ? 0.64 : 0), short ? 0.63 : 0.99, short ? 1.25 : 1.99, 1, 0x24464d, 0.52)
      w.ledge(0x2a5053, u, y + 2.04, short ? 0.71 : 1.09, 0.12, 0.13, 0.048)
    }
    light(side, 2.41, y - 0.09, 0.96, 2.18, 1, 0xa7a799, 0.57)
    light(side, 6.17, y, 0.88, 1.99, 1, iron, 0.57)
    escapeFlight(side, 2.38, 2.11, y - 0.22, 0, 0, 0x38585e)
  }
}
function saloon(s: Site) {
  const { b, parts, near } = s
  const w = new Wall(b, 830.32, -525.55, 830.32, -507.95)
  const side = new Wall(b, 830.32, -507.95, 839.5, -507.95)
  const p = rectangle(830.32, -525.55, 839.5, -507.95),
    trim = 0x24413f
  shell(
    b,
    parts,
    [
      p[0],
      ...inset(w, 0.89, 1.91, 0.17, 7.36),
      ...inset(w, 2.64, 3.73, 0.17, 7.36),
      p[1],
      ...inset(side, 0.5, 2.57, 0.35, 7.36),
      p[2],
      p[3],
    ],
    2.21,
    7.36,
    oxide,
  )
  shell(b, parts, p, 7.36, 15.33, oxide)
  for (const f of [w, side]) {
    parapet(f, 15.33, 0.95, oxide)
    f.ledge(trim, f.len / 2, 15.63, f.len + 0.61, 0.28, 0.67, 0.18)
    f.ledge(trim, f.len / 2, 15.14, f.len + 0.28, 0.11, 0.32, 0.12)
    if (near) for (let x = 0.16; x < f.len; x += 0.45) f.ledge(trim, x, 15.35, 0.18, 0.28, 0.33, 0.148)
  }
  if (!near) return
  const doors = [panel(w, 0.89, 1.91, -0.17), panel(w, 2.64, 3.73, -0.17), panel(side, 0.5, 2.57, -0.35)]
  for (const [i, d] of doors.entries()) {
    const y = grade(d, d.len / 2)
    d.face('flat', trim, 0, y - 0.24, d.len, 7.59 - y, 0.044)
    if (i !== 0) light(d, d.len / 2, y + 0.81, d.len - 0.06, 7.08 - y, i === 1 ? 1 : 2, iron, 0.59)
    handle(d, d.len - 0.18, y)
  }
  // The sign continues above the Pacific entrance at the corner.
  side.ledge(trim, 1.56, 7.77, 2.55, 0.46, 0.085, 0.096)
  sign(s, side, 0, 1.56, 7.61, 2.49, 0.31, 0.151)
  sign(s, doors[0], 2, 0.51, 6.97, 0.6, 0.29, 0.086)
  for (const [f, positions] of [
    [w, [1.87, 4.77, 7.7, 10.68, 13.59, 16.39]],
    [side, [2.06, 4.82, 7.61]],
  ] as const)
    for (const x of positions)
      for (const y of [9.02, 12.42]) {
        light(f, x, y, 0.95, 1.96, 1, iron, 0.49)
        f.ledge(0x6b3426, x, y + 1.99, 1.08, 0.11, 0.14, 0.054)
      }
  for (const [u, width] of [
    [5.49, 2.22],
    [10.54, 1.53],
    [13.66, 1.5],
    [16.44, 1.4],
  ])
    light(w, u, 5.76, width, 1.61, u === 5.49 ? 2 : 1, iron, 0.52)
  for (const u of [4.25, 7.33]) light(side, u, 5.46, 2.12, 1.82, 2, trim, 0.54)
  w.ledge(ivory, 10.77, 8.1, 13.27, 1.03, 0.175, 0.142)
  w.face('flat', 0x562723, 4.19, 7.64, 13.16, 0.924, 0.247)
  sign(s, w, 0, 10.77, 7.69, 13.09, 0.82, 0.269)
  for (const x of [6.79, 10.38, 14.66]) {
    b.rod(iron, w.pt(x, 8.93, 0), w.pt(x, 8.82, 0.56), 0.047)
    w.ledge(trim, x, 8.79, 0.19, 0.1, 0.19, 0.57)
  }
}
