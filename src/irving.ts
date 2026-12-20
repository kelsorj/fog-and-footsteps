import type { MeshLambertMaterial } from 'three'
import { Wall, type Batch, type Building, type Point } from './geometry'
import {
  arch,
  bay,
  garage,
  iron,
  ivory,
  panel,
  point,
  railing,
  ridge,
  roundel,
  shell,
  volume,
  windowPane,
  type Part,
} from './houseDetails'
import { artwork, lettering } from './waterfrontGeometry'
import { recordProfile } from './surveyLevels'
import { portalSteps, type Access } from './portalSteps'

// Eastern Irving. Fronts face opposite directions on the two sides of the tracks.
// Absolute roof steps follow the 2023 laser returns, with separate low back rooms.
export type Scene = {
  b: Batch
  p: Point[]
  w: Wall
  base: number
  near: boolean
  parts: Part[]
  owned: MeshLambertMaterial[]
  access?: Access
}
const soot = 0x302e30,
  red = 0x8d3435

export function glassDoor(w: Wall, x: number, floor: number, frame: number, width = 1) {
  w.face('flat', frame, x - width / 2, floor - 0.24, width, 2.46, 0.065)
  w.face('flat', 0x283338, x - width / 2 + 0.08, floor + 0.17, width - 0.16, 1.94, 0.074)
  w.ledge(frame, x, floor + 1, width, 0.055, 0.045, 0.09)
  w.ledge(0xd2c09d, x + width / 2 - 0.15, floor + 1.12, 0.035, 0.4, 0.08, 0.13)
}

export function shop(w: Wall, left: number, floor: number, span: number, frame: number, door = 0.5, height = 3.2) {
  const n = Math.max(3, Math.round(span / 1.32))
  const step = span / n
  w.face('flat', frame, left, floor - 0.25, span, height + 0.25, 0.025)
  for (let i = 0; i < n; i++) {
    const entry = i === Math.floor(n * door),
      x = left + i * step + 0.065
    const sill = entry ? -0.12 : 0.47
    w.face('flat', entry ? 0x1c2428 : 0x36434a, x, floor + sill, step - 0.13, height - 0.72 - sill, 0.045)
    w.face('flat', 0x58616a, x, floor + height - 0.64, step - 0.13, 0.55, 0.045)
    if (entry) w.ledge(0xc9b092, x + step - 0.26, floor + 1.05, 0.055, 0.5, 0.09, 0.11)
  }
}

export function sign(
  s: Scene,
  text: string,
  x: number,
  bottom: number,
  width: number,
  h: number,
  depth: number,
  ink = '#fff0cb',
) {
  if (!s.near || typeof document === 'undefined') return
  const key = lettering(s.b, 'irving-' + text, text, ink)
  s.owned.push(s.b.materials[key] as MeshLambertMaterial)
  s.w.face(key, 0xffffff, x, bottom, width, h, depth)
}

export function canopy(w: Wall, left: number, y: number, width: number, c: number) {
  w.b.quad(
    'flat',
    c,
    w.pt(left, y, 1.28),
    w.pt(left + width, y, 1.28),
    w.pt(left + width, y + 0.53, 0),
    w.pt(left, y + 0.53, 0),
  )
  w.ledge(c, left + width / 2, y - 0.2, width, 0.41, 0.085, 1.25)
  for (const x of [left, left + width])
    w.b.triangle('flat', c, w.pt(x, y, 1.28), w.pt(x, y + 0.53, 0), w.pt(x, y, 0))
}

function terrace(w: Wall, center: number, y: number, span: number, near: boolean) {
  w.ledge(iron, center, y, span, 0.1, 0.91, 0.44)
  if (near) railing(w, center, y, span, 0.87)
  for (const x of [center - span / 2 + 0.05, center + span / 2 - 0.05]) {
    w.b.rod(iron, w.pt(x, y - 0.46), w.pt(x, y, 0.84), 0.065)
    w.ledge(iron, x, y + 0.82, 0.05, 0.05, 0.9, 0.44)
  }
}

export function streetTree(s: Scene, u: number, d: number, height: number, crown: number) {
  const { b, w, parts } = s
  const y = b.at(...point(w, u, d))
  b.rod(0x614d3b, w.pt(u, y - 0.21, d), w.pt(u, y + height - 0.45, d), 0.12, 'matte', 'post')
  for (const du of [-0.27, 0.27])
    b.rod(0x86644a, w.pt(u + du, y - 0.23, d), w.pt(u + du, y + 1.39, d), 0.05, 'matte', 'post')
  for (let j = 0; j < 7; j++) {
    const tip = w.pt(u + crown * 0.47 * Math.sin(j * 2.4), y + height - j * 0.21, d + crown * 0.45 * Math.cos(j * 2.4))
    b.rod(0x665542, w.pt(u, y + 1.62, d), tip, 0.056, 'matte', 'post')
    b.solid('crown', [0x657038, 0x505b32, 0x838245][j % 3], ...tip, crown, crown, crown, j)
  }
  parts.push(volume(w, u, d, 0.61, 0.15, y - 0.2, y + 1.54))
}

function crepevine(s: Scene) {
  const { w, base, b, p, parts, near } = s
  const ochre = 0xd6a358
  shell(b, parts, p, base, 91.45, ochre, 0x72777c)
  shell(
    b,
    parts,
    [p[2], p[3], p[4], p[5], point(w, 6.76, -18.6), point(w, 0.44, -18.6)],
    91.45,
    94,
    ochre,
    0x75777b,
  )
  glassDoor(w, 0.56, 85.67, 0x644433, 0.91)
  shop(w, 1.12, 85.75, w.len - 1.42, 0x70432b, 0.51, 3.38)
  canopy(w, 1, 89.07, w.len - 1.2, red)
  sign(s, 'CREPEVINE', 1.15, 88.89, 2.41, 0.34, 1.31)
  streetTree(s, 6.55, 3.52, 3.83, 1.47)
  for (const u of [0.32, 4.28]) {
    const front = bay(
      w,
      [
        [u, -0.02],
        [u, 0.74],
        [u + 3.05, 0.74],
        [u + 3.05, -0.02],
      ],
      89.85,
      93.22,
      ochre,
      parts,
    )[1]
    windowPane(front, 1.52, 90.67, 2.82, 1.97, 3)
    front.ledge(0x664d35, 1.52, 89.92, 3.15, 0.19, 0.24, 0.04)
    if (near)
      for (let j = 0; j < 4; j++) front.ledge(0xb78649, 1.52, 90.16 + j * 0.12, 3.04, 0.025, 0.06, 0.04)
  }
  w.ledge(ivory, w.len / 2, 93.98, w.len, 0.13, 1.04, 0.36)
  // The billboard runs back along the roof rather than across the windows.
  const board = volume(w, 1.5, -3.1, 0.26, 6.04, 95.18, 98.3)
  shell(b, parts, board.p, board.base, board.top, 0xa85037, 0x56493f)
  for (const d of [0.55, 3.11, 5.72]) {
    b.post(iron, ...w.pt(1.5, 94, -d), 1.3, 0.15)
    b.rod(iron, w.pt(1.5, 96, -d), w.pt(0.37, 94, -d), 0.1)
  }
  if (near)
    for (const u of [2.25, 6.36]) {
      b.post(iron, ...w.pt(u, 85.54, 1.6), 0.98, 0.09)
      w.ledge(0xaa7552, u, 86.52, 0.73, 0.065, 0.68, 1.6)
      for (const off of [-0.54, 0.54]) {
        w.ledge(0x94653a, u + off, 86.18, 0.41, 0.07, 0.47, 1.6)
        w.ledge(0x94653a, u + off * 1.32, 86.37, 0.055, 0.51, 0.47, 1.6)
        for (const x of [-0.15, 0.15]) b.post(iron, ...w.pt(u + off + x, 85.46, 1.6), 0.72, 0.048)
      }
    }
}

function blueHouse(s: Scene) {
  const { w, base, b, p, parts, near } = s
  const blue = 0x70869a
  shell(b, parts, p, base, 90.08, blue, 0x77797d)
  shell(b, parts, [p[2], p[3], point(w, w.len, -16), point(w, 0, -16)], 90.08, 98.36, blue, 0x696e75)
  shop(w, 0.14, 85.85, 5.7, 0x543b31, 0.48, 3.28)
  glassDoor(w, 6.83, 85.68, ivory, 1.14)
  w.ledge(0x513834, 2.92, 89.32, 5.75, 0.79, 0.32, 0.19)
  sign(s, 'MEZZE AND MOORE', 0.46, 89.08, 4.98, 0.46, 0.37)
  for (const y of [90.34, 94.34]) {
    for (const x of [0.88, 1.76]) w.ledge(0xb5b9b3, x, y + 1.35, 0.06, 1.93, 0.08, 0.06)
    for (const h of [0.38, 2.32]) w.ledge(0xb5b9b3, 1.32, y + h, 0.88, 0.06, 0.08, 0.06)
    windowPane(w, 3.35, y + 0.21, 2.08, 2.28, 2)
    windowPane(w, 6.14, y + 0.21, 1.06, 2.28, 1)
    terrace(w, y < 94 ? 5.9 : 5.08, y, 3.13, near)
  }
  if (near) {
    for (const x of [4.48, 5.14]) b.rod(iron, w.pt(x, 90.34, 0.71), w.pt(x + 1.26, 94.34, 0.71), 0.06)
    for (let j = 0; j < 15; j++)
      w.ledge(iron, 4.81 + j * 0.084, 90.34 + (4 * j) / 15, 0.67, 0.044, 0.08, 0.71)
  }
  for (const y of [97.57, 98.28]) w.ledge(ivory, w.len / 2, y, w.len + 0.15, 0.14, 0.44, 0.13)
}

function cornerHall(s: Scene) {
  const { w, base, b, p, parts, near } = s
  const aqua = 0x76ada4
  const side = new Wall(b, ...p[7], ...p[0])
  // The auto shop shares the corner footprint. Recess the service bay over
  // the existing six-metre driveway, keeping its sign clear of the opening.
  shell(b, parts, [...p, point(side, 0.54, 0), point(side, 0.54, -2.32),
    point(side, 4.83, -2.32), point(side, 4.83, 0)], base, 92.25, 0xd0c5b7, 0x989692)
  const lintel = volume(side, 2.685, -1.16, 4.29, 2.32, 91.13, 92.25)
  shell(b, parts, lintel.p, lintel.base, lintel.top, ivory, 0x989692)
  side.face('flat', 0x292629, 0.54, 87.6, 4.29, 3.53, -2.3)
  side.ledge(ivory, 3.85, 91.83, 7.7, 1.32, 0.21, 0.09)
  side.ledge(0x704441, 3.85, 92.49, 7.72, 0.13, 0.47, 0.15)
  glassDoor(side, 5.63, 87.8, 0x4d3f36, 1.17)
  windowPane(side, 6.79, 88.25, 1.01, 1.79, 1, 0, soot)
  windowPane(side, 6.17, 90.13, 2.3, 0.91, 3)
  sign({ ...s, w: side }, 'AUTO SERVICE', 0.67, 91.51, 5.64, 0.57, 0.21, '#8a4137')
  w.face('flat', aqua, 0, base, 14.5, 92.23 - base, 0.009)
  for (const [u, end, c] of [
    [0.22, 14.36, 0x574141],
    [14.58, 23.2, 0x70564d],
    [23.41, 34.16, 0xe5ddcb],
  ]) {
    const y = b.at(...point(w, (u + end) / 2, 0))
    shop(w, u, y, end - u, c, 0.76, 4.18)
    w.ledge(c, (u + end) / 2, 91.45, end - u, 0.18, 0.48, 0.16)
  }
  const siding = panel(side, 7.7, side.len, 0)
  siding.face('flat', aqua, 0, base, siding.len, 92.25 - base, 0.01)
  siding.ledge(0x733f40, siding.len / 2, 91.4, siding.len, 0.18, 0.42, 0.17)
  shop(side, 17.05, 86.97, 5.63, 0x574141, 0.57, 4.05)
  windowPane(side, 10.42, 89.13, 1.24, 0.92, 1, 0.025, soot)
  if (near) {
    for (let y = 86.96; y < 91.28; y += 0.26) siding.ledge(0x679991, 4.66, y, 9.32, 0.029, 0.024, 0.025)
    for (let j = 0; j < 32; j++) {
      const edge = (i: number) =>
        side.pt(
          14.7 + Math.sin((Math.PI * i) / 16) * 1.31,
          89.23 + Math.cos((Math.PI * i) / 16) * 1.31,
          0.08,
        )
      b.triangle('flat', 0xab5776, side.pt(14.7, 89.23, 0.08), edge(j), edge(j + 1))
    }
    for (const d of [-1, 1]) {
      const line = (i: number) => side.pt(14.7 + d * 0.77 * Math.sin(i * 0.2), 90.04 - i * 0.156, 0.115)
      for (let j = 0; j < 11; j++) b.rod(ivory, line(j), line(j + 1), 0.068)
    }
  }
}

function missionFront(s: Scene) {
  const { w, base, b, p, parts, near } = s
  shell(b, parts, p, base, 94.62, ivory, 0xd6d5cd)
  // Join the stepped frontage at the outermost pier.
  const front = panel(w, 0, w.len, 0.61)
  front.ledge(ivory, w.len / 2, (94.62 + base) / 2, w.len, 94.62 - base, 1.18, -0.61)
  parts.push(volume(w, w.len / 2, 0.05, w.len, 1.1, base, 94.62))
  const mid = w.len / 2
  front.face('flat', 0x2b2c45, 0, 85, w.len, 3.48, 0.018)
  front.face('flat', 0x492e2b, 0.24, 85.32, 1.71, 2.73, 0.04)
  for (const u of [2.43, 6.68, 10.49]) glassDoor(front, u, 85.6 - u * 0.019, 0x643e35)
  for (const [u, width] of [[4.54, 3.16], [8.6, 2.75], [12.36, 2.61]])
    windowPane(front, u, 85.96, width, 2.18, 1, 0.025, soot)
  front.ledge(0x2b2c45, mid, 89.1, w.len, 1.74, 0.23, 0.09)
  front.ledge(0x693b35, 12.83, 89.19, 0.31, 1.39, 2.25, 1.21)
  for (const dir of [-1, 1]) {
    const side = new Wall(b, ...point(front, 12.83 + dir * 0.16, 1.21 + dir * 1.08),
      ...point(front, 12.83 + dir * 0.16, 1.21 - dir * 1.08))
    side.face('flat', ivory, 0, 88.54, 2.16, 1.31, 0.006)
    roundel(side, 1.08, 89.43, 0.26, 16, 0.019)
    side.face('flat', 0x453d46, 0.25, 88.73, 1.66, 0.18, 0.02)
  }
  front.ledge(0x352f35, mid, 90.24, w.len, 0.17, 0.33, 0.12)
  for (const center of [2.56, mid, w.len - 2.56]) {
    if (center !== mid) front.ledge(0x50413e, center, 93.92, 4.22, 0.35, 0.18, 0.04)
    for (const x of [-1.39, 0, 1.39]) windowPane(front, center + x, 90.86, 1.16, 2.44, 1, 0.03, soot)
  }
  terrace(front, mid, 90.74, 8.53, near)
  if (near) {
    for (let j = 0; j < 6; j++) b.rod(iron, front.pt(3.5 + j * 1.57, 90.16), front.pt(3.5 + j * 1.57, 90.74, 0.84), 0.055)
    for (const u of [4.75, 5.36]) front.ledge(iron, u, 93.31, 0.05, 5.18, 0.055, 0.61)
    for (let j = 0; j < 17; j++) front.ledge(iron, 5.055, 91 + j * 0.3, 0.61, 0.04, 0.05, 0.61)
  }
  for (const u of [0.27, mid - 2.45, mid + 2.45, w.len - 0.27]) {
    front.ledge(ivory, u, 94.05, 0.44, 2.22, 0.38, 0.11)
    front.ledge(0x673f34, u, 95.15, 0.67, 0.15, 0.51, 0.18)
  }
  for (const u of [2.59, w.len - 2.59, mid]) {
    const y = u === mid ? 93.69 : 94.59
    front.ledge(0x784639, u, y, 4.57, 0.21, 0.51, 0.12)
    if (near)
      for (let i = -11; i <= 11; i++)
        b.rod(0xac6652, front.pt(u + 0.2 * i, y + 0.14), front.pt(u + 0.2 * i, y, 0.42), 0.12)
  }
  const head = volume(front, mid, -0.11, 4.56, 0.39, 94.45, 95.21)
  shell(b, parts, head.p, head.base, head.top, ivory)
  for (let j = -6; j < 6; j++) {
    const y = 95.24 + 1.03 * Math.cos((Math.PI * (j + 0.5)) / 12) ** 2
    front.ledge(ivory, mid + (j + 0.5) * 0.38, (y + 95.15) / 2, 0.38, y - 95.15, 0.39, -0.11)
    front.ledge(0x74493a, mid + (j + 0.5) * 0.38, y, 0.4, 0.13, 0.45, -0.09)
  }
  parts.push(volume(front, mid, -0.11, 1.46, 0.39, 95.2, 96.27))
  roundel(front, mid, 95.31, 0.29, 18, 0.14)
}

// The white recessed entrance occupies a whole narrow lot. The bagel
// counter shares the next, much wider, roof with the hardware store.
function shops(s: Scene, id: string) {
  const { b, w, p, parts, base } = s
  const mid = w.len / 2
  if (id === '0020014') {
    // Two display cases turn in toward the pair of doors.
    const ends = [point(w, 2.14, 0), point(w, 2.81, -1.23), point(w, 4.96, -1.23), point(w, 5.58, 0)]
    shell(b, parts, [p[0], ...ends, ...p.slice(1)], base, 90.09, 0x986957, 0x707277)
    const inner = panel(w, 2.81, 4.96, -1.23)
    for (const x of [0.55, 1.59]) glassDoor(inner, x, 85.18, 0x463635)
    for (const edge of [new Wall(b, ...ends[0], ...ends[1]), new Wall(b, ...ends[2], ...ends[3]),
      panel(w, 0, 2.14, 0), panel(w, 5.58, w.len, 0)]) {
      windowPane(edge, edge.len / 2, 85.64, edge.len - 0.05, 2.48, 1, 0, 0x968678)
      edge.ledge(0x422c2a, edge.len / 2, 85.32, edge.len, 0.66, 0.15, 0)
    }
    const head = volume(w, mid, -0.61, 3.45, 1.25, 88.13, 90.09)
    shell(b, parts, head.p, head.base, head.top, 0x723736, 0x707277)
    w.ledge(0xd9ae83, mid, 89.01, w.len - 0.33, 1.43, 0.16, 0.09)
    w.ledge(red, mid, 89.01, w.len - 0.51, 1.23, 0.17, 0.13)
    w.ledge(0x5d3b32, mid, 90.17, w.len, 0.28, 0.57, 0.21)
    w.ledge(0x723736, mid, 88.3, 0.23, 1.03, 1.96, 1.06)
    if (s.near) for (let j = 0; j < 38; j++) {
      const x = j * 0.2 + 0.12
      b.rod(0x894435, w.pt(x, 90.32, 0), w.pt(x, 90.2, 0.56), 0.13)
    }
  }
  if (id === '0018413') {
    const inner = panel(w, 0, w.len, -2.07)
    shell(b, parts, [point(inner, 0, 0), point(inner, w.len, 0), p[1], p[2]], base, 88.24, ivory, 0xd8d7ce)
    windowPane(inner, 3.83, 85.12, 6.55, 2.35, 4, 0, 0x67564b)
    windowPane(inner, 2.18, 82.51, 3.53, 2.23, 2, 0, 0x94724b)
    glassDoor(inner, 4.68, 81.98, 0x765332, 1.31)
    windowPane(inner, 6.32, 82.52, 1.81, 2.22, 1, 0, 0x94724b)
    streetTree(s, 3.53, 2.46, 3.37, 0.49)
    for (const u of [0.19, w.len - 0.19]) {
      const pier = volume(w, u, -1.04, 0.38, 2.21, base, 89.1)
      shell(b, parts, pier.p, base, 89.1, ivory, ivory)
    }
    for (const [bottom, h] of [
      [84.85, 0.5],
      [87.48, 1.62],
    ]) {
      const band = volume(w, mid, -0.97, w.len, 2.22, bottom, bottom + h)
      shell(b, parts, band.p, bottom, bottom + h, ivory, 0xd3ccc4)
    }
    for (const y of [88.58, 89.07]) w.ledge(0xfffaef, mid, y, w.len + 0.18, 0.16, 0.5, 0.28)
  }
  if (id === '0008519') {
    shell(b, parts, p, base, 86.74, 0xc7b38e, 0x928a80)
    shell(b, parts, [p[3], p[0], point(w, w.len, -18.2), point(w, 0, -18.2)], 86.74, 87.59, 0x503638, 0x939089)
    glassDoor(w, 3.45, 82.27, 0x9f7950, 1.48)
    windowPane(w, 1.39, 82.73, 2.45, 2.01, 1, 0, 0x9f7950)
    windowPane(w, 2.55, 84.79, 4.92, 0.78, 2, 0, 0x9f7950)
    for (const x of [0.12, 2.6, 5.04]) w.ledge(0xc49b65, x, 83.92, 0.15, 3.55, 0.21, 0)
    w.ledge(0xbc9b67, 2.57, 86.32, 4.95, 1.62, 0.26, 0.11)
    w.ledge(0x6e8180, 2.57, 86.32, 4.61, 1.34, 0.26, 0.15)
    sign(s, 'The Posh Bagel', 0.44, 85.98, 4.23, 0.67, 0.3, '#18282a')
    // The October views place a dark shop with grille windows between
    // the bagel shop and the painted hardware sign on the next parcel.
    w.face('flat', 0x503638, 5.17, base, w.len - 5.17, 87.57 - base, 0.03)
    for (const [x, width] of [[7.38, 4.05], [12.41, 3.07]]) {
      windowPane(w, x, 83.24, width, 1.91, 6, 0.05, 0x6b6761)
      w.ledge(0x88827d, x, 83.2, width, 0.51, 0.22, 0.08)
    }
    glassDoor(w, 10.15, 82.63, 0x832f2a, 1.41)
    canopy(w, 5.17, 85.46, w.len - 5.2, 0x392f32)
  }
  if (id === '0014229') {
    shell(b, parts, p, base, 88.4, red, 0xbcb8b1)
    const span = w.len
    shop(w, 0, 83.13, span, 0x654336, 0.5, 2.86)
    w.ledge(red, span / 2, 86.91, span, 2.88, 0.29, 0.1)
    for (const u of [0.13, w.len - 0.14]) w.ledge(0xc3986a, u, 84.39, 0.27, 2.74, 0.24, 0.08)
    sign(s, 'PROGRESS HARDWARE', 0.23, 87.71, span - 0.46, 0.54, 0.26)
    sign(s, 'PAINT & SUPPLIES     TOOLS     ELECTRICAL', 0.25, 86.55, span - 0.5, 0.38, 0.26)
    sign(s, '724 IRVING          KEYS MADE', 0.18, 85.65, span - 0.36, 0.27, 0.26)
    w.ledge(ivory, mid, 88.41, w.len, 0.16, 0.5, 0.11)
  }
}

function laundry(s: Scene) {
  const { w, p, parts, base, b, near } = s
  const stone = 0xb1a7a2,
    blue = 0x425f80,
    mid = w.len / 2
  shell(b, parts, p, base, 85.11, stone, 0x77777b)
  // p14 to p0 is the short return in front of the main side wall.
  const side = new Wall(b, ...p[13], ...p[14])
  const step = side.len - 13.74
  shell(b, parts, [...p.slice(0, 8), point(side, step, 0), p[14]], 85.11, 88.32, stone, 0x767980)
  w.face('flat', red, 0.1, 78.04, w.len - 0.2, 3.48, 0.02)
  for (const center of [1.96, 7.61]) windowPane(w, center, 79.08, 3.58, 2.18, 3, 0.03, soot)
  for (const u of [4.24, 5.24]) glassDoor(w, u, 78.38, soot)
  shop(side, side.len - 5.1, 78.53, 4.83, red, 0.75)
  for (const wall of [w, side]) {
    const span = wall === w ? w.len : 5.24
    canopy(wall, wall.len - span, 81.32, span, blue)
  }
  sign(s, 'SUNSET BLUES LAUNDRY', 2.18, 81.16, w.len - 4.36, 0.32, 1.3)
  const projection = bay(
    w,
    [
      [2.2, -0.16],
      [2.2, 0.45],
      [7.28, 0.45],
      [7.28, -0.16],
    ],
    81.96,
    87.94,
    stone,
    parts,
  )[1]
  for (const y of [82.26, 85.31]) {
    windowPane(projection, projection.len / 2, y, 4.41, 2.29, 4, 0, blue)
    for (const u of [1.26, 8.23]) {
      arch(w, u, y, 0.39, 1.93, 0.18, 0.045, blue, 0x414858)
      w.ledge(blue, u, y + 0.95, 0.05, 1.92, 0.09, 0.08)
      w.ledge(blue, u, y, 1.08, 0.14, 0.32, 0.1)
    }
    for (const u of [9.61, 11.95, 15.62, 18.9, 21.51, 23.75]) {
      if (y > 85 && u < step) continue
      windowPane(
        side,
        u,
        y,
        u === 15.62 || u === 21.51 ? 1.96 : 1.16,
        1.88,
        u === 15.62 || u === 21.51 ? 2 : 1,
        0,
        blue,
      )
    }
    projection.ledge(blue, projection.len / 2, y - 0.17, 5.24, 0.18, 0.32, 0.14)
  }
  for (const u of [1.32, 8.25]) {
    w.ledge(stone, u, 88.21, 1.64, 1.31, 0.87, -0.24)
    w.ledge(blue, u, 88.87, 1.81, 0.11, 1.05, -0.22)
  }
  for (const d of [-1, 1]) {
    b.rod(blue, w.pt(mid, 88.65, 0.77), w.pt(mid + d * 3.82, 87.58, 0.77), 0.26)
    if (near)
      for (let j = 1; j < 6; j++)
        w.ledge(0x62574e, mid + d * j * 0.61, 88.39 - j * 0.17, 0.12, 0.21, 0.83, 0.34)
  }
  for (const u of [3.78, 6.35]) {
    windowPane(side, u, 82.22, 1.53, 1.62, 2)
    windowPane(side, u, 79.57, 1.37, 1.38, 2, 0, iron)
  }
  side.face('flat', 0x51463e, 9.02, 78.71, 1.24, 2.47, 0.07)
  windowPane(side, 15.58, 80.31, 1.55, 0.89, 3, 0, iron)
  side.ledge(0x918e88, 17.7, 81.72, 14.0, 0.14, 0.32, 0.11)
  terrace(side, 5.1, 82.13, 4.7, near)
  terrace(side, 20.28, 82.15, 3.75, near)
  terrace(side, 22.11, 85.15, 3.83, near)
  if (near) {
    for (const u of [20.16, 20.81]) b.rod(iron, side.pt(u, 82.15, 0.73), side.pt(u + 1.49, 85.15, 0.73), 0.06)
    for (let j = 0; j < 12; j++)
      side.ledge(iron, 20.49 + j * 0.124, 82.15 + j * 0.25, 0.66, 0.045, 0.09, 0.73)
  }
}

function dormer(s: Scene) {
  const { w, b, p, parts, base, near } = s
  const dark = 0x303048
  shell(b, parts, p, base, 80.89, 0x7caac6, 0x858080)
  garage(w, 1.53, 78.32, 2.52, ivory, false)
  for (const u of [0.65, 1.18, 1.73]) w.face('flat', 0x594c48, u, 79.59, 0.33, 0.32, 0.071)
  glassDoor(w, 3.34, 78.28, iron)
  windowPane(w, 5.22, 78.68, 2.46, 1.83, 1)
  if (near) {
    for (let j = 0; j < 11; j++) w.ledge(0x748292, 4.16 + j * 0.21, 79.4, 0.032, 1.26, 0.023, 0.074)
    for (const u of [0.64, 2.48]) windowPane(w, u, 81.25, 0.57, 1.81, 1, -2.75, iron)
  }
  if (near) railing(w, 3.41, 80.88, 6.3, 0.02)
  const upper = panel(w, 0, w.len, -2.75)
  shell(
    b,
    parts,
    [point(upper, 0, 0), point(upper, w.len, 0), p[3], p[4], ...p.slice(7)],
    80.89,
    87.13,
    dark,
    0x776e6b,
  )
  shell(b, parts, p.slice(4, 8), 80.89, 83.9, dark, 0x8a8381)
  const bow = bay(
    upper,
    [
      [3, -0.09],
      [3.58, 0.48],
      [5.57, 0.48],
      [6.21, -0.09],
    ],
    80.89,
    83.47,
    dark,
    parts,
  )
  for (const wall of bow) windowPane(wall, wall.len / 2, 81.39, wall.len - 0.09, 1.78, 1)
  glassDoor(upper, 1.57, 80.94, 0x773937, 1.13)
  windowPane(upper, 1.64, 84.35, 1.34, 1.92, 1, 0.05)
  windowPane(upper, 4.52, 84.35, 2.98, 1.92, 3, 0.05)
  upper.ledge(ivory, 3.36, 87.07, w.len, 0.19, 0.76, 0.33)
  const attic = volume(upper, 3.39, -3.12, 3.27, 4.78, 87.11, 89.1)
  shell(b, parts, attic.p, attic.base, attic.top, 0xe9dcca, 0x605e61)
  windowPane(upper, 3.39, 87.48, 2.57, 0.91, 6, -0.73)
  upper.ledge(ivory, 3.39, 89.08, 3.53, 0.13, 0.62, -0.55)
}

function lotFence(s: Scene) {
  const { b, parts, near, owned } = s
  const north = new Wall(b, -6102.5, 2220.4, -6120.1, 2218.5)
  const west = new Wall(b, -6120.1, 2218.5, -6122.58, 2241.53)
  const grade = (w: Wall, u: number, d = 0) => b.at(...point(w, u, d))
  const ground = (u: number, d: number) => north.pt(u, grade(north, u, d) + 0.048, d)
  for (let u = 0; u < north.len; u += 1.5)
    for (let d = 0; d > -23; d -= 1.5) {
      const end = Math.min(north.len, u + 1.5)
      b.quad('flat', 0xb79879, ground(u, d), ground(end, d), ground(end, d - 1.5), ground(u, d - 1.5))
    }
  let mesh
  if (near && typeof document !== 'undefined') {
    mesh = artwork(b, '16th-fence', 512, 384, (g) => {
      g.strokeStyle = '#837e78'
      g.lineWidth = 1.9
      g.beginPath()
      for (let i = -18; i < 52; i++)
        for (const d of [-1, 1]) {
          g.moveTo(i * 16, 0)
          g.lineTo(i * 16 + 256 * d, 384)
        }
      g.stroke()
    })
    owned.push(b.materials[mesh] as MeshLambertMaterial)
  }
  // Leave the gate clear for walkers. No solid volume inside the lot.
  for (const [w, start, end] of [
    [north, 0, 4.31],
    [north, 5.98, north.len],
    [west, 0, west.len],
  ] as const) {
    const n = Math.ceil((end - start) / 2.77),
      span = (end - start) / n
    for (let j = 0; j <= n; j++) {
      const u = start + span * j,
        y = grade(w, u)
      b.post(0x706f69, ...w.pt(u, y - 0.21), 2.16, 0.058)
      if (j === n) continue
      const y2 = grade(w, u + span)
      parts.push(volume(w, u + span / 2, 0, span, 0.072, Math.min(y, y2) - 0.1, Math.max(y, y2) + 1.92))
      for (const h of [0.08, 1.89]) b.rod(0x8a837d, w.pt(u, y + h), w.pt(u + span, y2 + h), 0.041)
      if (mesh)
        b.quad(
          mesh,
          0xffffff,
          w.pt(u, y + 0.08),
          w.pt(u + span, y2 + 0.08),
          w.pt(u + span, y2 + 1.89),
          w.pt(u, y + 1.89),
        )
    }
  }
}

function balconies(s: Scene) {
  const { b, w, p, base, parts, near } = s
  const taupe = 0x74544c
  // Two entrances flank the display. The right-hand door is back under the flats.
  shell(b, parts, [p[7], point(w, 6.13, 0), point(w, 6.13, -0.82),
    point(w, w.len - 0.22, -0.82), point(w, w.len - 0.22, 0), ...p.slice(4, 7)], base, 81.68, taupe)
  shell(b, parts, [p[7], p[4], point(w, w.len, -17.83), point(w, 0.3, -17.83)], 81.68, 88.28, taupe, 0xbab8b2)
  glassDoor(w, 1.31, 78.19, 0x392e2c, 1.76)
  windowPane(w, 4.01, 78.69, 3.62, 2.51, 2, 0, soot)
  glassDoor(panel(w, 6.13, w.len - 0.22, -0.82), 0.64, 78.14, 0x426560, 1.17)
  for (const u of [0.23, 5.98]) w.ledge(0xad8569, u, 79.75, 0.29, 3.61, 0.13)
  for (const y of [81.72, 84.83]) {
    windowPane(w, 3.91, y + 0.22, 5.86, 1.74, 5, 0, 0x433d3b)
    const slab = volume(w, 5.28, 0.62, 3.44, 1.31, y - 0.13, y + 0.1)
    shell(b, parts, slab.p, slab.base, slab.top, 0x533d36)
    w.ledge(taupe, 5.28, y + 0.54, 3.44, 1.03, 0.16, 1.22)
    for (const u of [3.64, 6.92]) w.ledge(taupe, u, y + 0.54, 0.16, 1.03, 1.27, 0.63)
    if (near) {
      for (const h of [1.1, 1.28]) w.ledge(iron, 5.28, y + h, 3.53, 0.05, 0.05, 1.22)
      for (const u of [3.64, 5.28, 6.92]) w.ledge(iron, u, y + 1.16, 0.05, 0.28, 0.05, 1.22)
    }
  }
  for (const u of [6.07, 6.72]) b.rod(iron, w.pt(u, 85.9, 0.65), w.pt(u, 89.1, 0.65), 0.054)
  if (near) for (let j = 0; j < 11; j++) w.ledge(iron, 6.395, 86 + j * 0.3, 0.65, 0.04, 0.05, 0.65)
}

function whiteBay(s: Scene) {
  const { w, b, p, parts, base } = s
  shell(b, parts, p, base, 85.15, ivory, 0x918e87)
  shell(b, parts, [p[7], p[0], p[1], p[6]], 85.15, 88.23, ivory, 0x736d64)
  ridge(w, 0, w.len, 88.23, 90.61, 11.4, 0x7f7876, ivory, false)
  parts.push(volume(w, w.len / 2, -5.7, 0.52, 11.4, 88.23, 90.61))
  const attic = volume(w, 2.08, -3.31, 2.12, 4.35, 88.2, 90.36)
  shell(b, parts, attic.p, attic.base, attic.top, ivory, 0x777677)
  windowPane(w, 2.08, 88.57, 1.67, 1.22, 2, -1.135)
  w.ledge(ivory, w.len / 2, 88.24, w.len, 0.28, 0.56, 0.17)
  w.face('flat', 0x426c89, 0, 77.68, w.len, 3.9, 0.015)
  arch(w, 1.29, 78.03, 0.94, 2.17, 0.24, 0.063, 0x325473, soot)
  glassDoor(w, 3.41, 78.1, 0x9ba9ac, 1.18)
  windowPane(w, 5.99, 78.78, 2.23, 1.81, 1, 0.02, 0xc5c6c0)
  w.face('flat', 0xb5b8ab, 2.41, 80.82, 4.81, 0.55, 0.037)
  if (s.near) {
    for (const x of [0.36, 4.02]) {
      const width = x < 1 ? 1.86 : 0.74
      const count = x < 1 ? 14 : 6
      for (let i = 0; i <= count; i++)
        w.ledge(0x949799, x + (i * width) / count, 79.18, 0.023, 2.25, 0.04, 0.116)
      for (const y of [78.24, 79.18, 80.22]) w.ledge(0x999b9b, x + width / 2, y, width, 0.04, 0.06, 0.116)
    }
    roundel(w, 1.29, 79.19, 0.31, 16, 0.17)
    w.ledge(0xbdbeb9, 1.29, 79.18, 0.055, 2.26, 0.046, 0.19)
    for (let i = 0; i <= 12; i++) w.ledge(0x707573, 2.41 + i * 0.4, 81.11, 0.032, 0.57, 0.046, 0.07)
  }
  w.ledge(ivory, w.len / 2, 81.58, w.len, 0.14, 0.59, 0.23)
  const bow = bay(
    w,
    [
      [3.24, -0.03],
      [4.08, 0.67],
      [5.86, 0.67],
      [6.71, -0.03],
    ],
    82.49,
    88.18,
    ivory,
    parts,
  )
  for (const y of [82.96, 86.03]) {
    windowPane(w, 1.64, y, 1.19, 1.61, 1)
    for (const wall of bow) windowPane(wall, wall.len / 2, y - 0.15, wall.len - 0.14, 1.91, 1)
  }
}

function steppedShops(s: Scene, stairSide: boolean) {
  const { w, b, p, parts, base, near } = s
  const color = stairSide ? 0xc9b9a7 : 0xa2acb5
  const width = stairSide ? 7.63 : w.len,
    low = stairSide ? 81.04 : 80.86
  const upper = panel(w, 0, width, -1.96),
    cornice = 0x724c3d
  shell(b, parts, p, base, low, 0xd6c5ad, 0xa99b91)
  shell(
    b,
    parts,
    [point(upper, 0, 0), point(upper, width, 0), ...p.slice(stairSide ? 4 : 2)],
    low,
    87.04,
    color,
    stairSide ? 0x89847d : 0xc3c2bb,
  )
  const shopWidth = stairSide ? w.len : width
  if (stairSide) {
    glassDoor(w, 1.17, 78.01, soot, 0.94)
    windowPane(w, 3.02, 78.68, 2.33, 1.57, 1, 0, soot)
  } else {
    w.face('flat', 0xded7c5, 0, 77.46, shopWidth, 3.36, 0.018)
    glassDoor(w, 1.48, 77.91, 0xcac4b1, 0.9)
    glassDoor(w, 5.9, 77.85, 0xb2ac9f, 0.94)
    for (const [x, width] of [[0.58, 0.78], [3.62, 2.84], [7.04, 1.26]])
      windowPane(w, x, 78.61, width, 1.51, 1, 0.02, 0xd1cbbb)
    for (const u of [1.24, 4, 6.64]) w.ledge(0xbdb3a3, u, 80.51, 2.38, 0.41, 0.09, 0.06)
  }
  w.ledge(stairSide ? iron : ivory, shopWidth / 2, low - 0.02, shopWidth, 0.14, 0.35, 0.14)
  const center = stairSide ? 2.11 : 5.22,
    door = stairSide ? 6.09 : 1.61
  const bow = bay(
    upper,
    [
      [center - 1.74, -0.08],
      [center - 0.87, 0.6],
      [center + 0.87, 0.6],
      [center + 1.74, -0.08],
    ],
    low,
    83.06,
    color,
    parts,
  )
  for (const wall of bow) windowPane(wall, wall.len / 2, low + 0.12, wall.len - 0.18, 1.72, 1, 0, cornice)
  upper.ledge(cornice, center, 83.07, 3.74, 0.12, 0.87, 0.36)
  windowPane(upper, center, 83.98, 3.08, 1.77, 3, 0.02, cornice)
  windowPane(upper, door, 83.98, 1.24, 1.77, 1)
  upper.face('flat', 0x583a32, door - 0.6, low, 1.2, 1.97, 0.06)
  upper.ledge(cornice, door, 83.18, 2.82, 0.31, 1.45, 0.61)
  upper.ledge(cornice, width / 2, 86.61, width, 0.41, 0.84, 0.34)
  if (near) for (let j = 0; j < 17; j++) upper.ledge(0x684535, 0.25 + j * 0.44, 86.32, 0.12, 0.29, 0.38, 0.16)
  if (stairSide) portalSteps(panel(upper, door - 0.77, door + 0.77, 0), low, 3.86, near, s.access, undefined, 0x645753)
}

function endHouse(s: Scene, end: boolean) {
  const { w, p, base, b, parts, near } = s
  const color = end ? 0x9d7866 : 0xb49b92
  const top = end ? 86.71 : 87.48
  const front = end ? w : panel(w, 0, 6.89, 0)
  const left = end ? 0 : 4.26
  shell(
    b,
    parts,
    end ? [p[0], ...p.slice(5)] : [point(w, 0, 0), ...p.slice(1, 14)],
    base,
    top,
    end ? 0x9aab85 : color,
    0x78797f,
  )
  front.face('flat', color, 0, base, front.len, top - base, 0.014)
  if (near) {
    const step = end ? 0.29 : 0.155
    for (let j = 1; 80.24 + j * step < 86.36; j++) {
      const y = 80.24 + j * step
      front.face('flat', end ? 0xb99c84 : 0xa48c84, 0, y, front.len, 0.018, 0.017)
      if (end) for (let u = j % 2 ? 0.31 : 0.68; u < front.len; u += 0.68)
        front.face('flat', 0xb99c84, u, y - step, 0.018, step, 0.017)
    }
  }
  front.face('flat', 0x705346, 0, base, front.len, 80.24 - base, 0.035)
  front.ledge(ivory, front.len / 2, 80.22, front.len, 0.12, 0.31, 0.13)
  garage(
    panel(front, 0, front.len, 0.05),
    end ? 1.48 : 2.14,
    77.8,
    end ? 2.57 : 3.46,
    end ? ivory : 0x493e3b,
    false,
  )
  if (end) {
    windowPane(front, 4.38, 78.19, 2.05, 1.71, 2, 0.06, 0x59453c)
    glassDoor(front, 6.04, 77.69, soot, 1.06)
    const flank = new Wall(b, ...p[5], ...p[6])
    for (const y of [81.27, 84.32]) windowPane(flank, 7.71, y, 0.62, 1.25, 1, 0, 0x939d81)
    lotFence(s)
  } else {
    portalSteps(panel(front, 4.71, 6.65, 1.15), 80.28, 3.03, near, s.access, undefined, 0x5e4c45)
    front.ledge(0x897567, 2.11, 87.39, 2.73, 0.19, 1.84, -0.62)
    front.ledge(0x907872, 2.11, 86.9, 2.47, 0.82, 1.62, -0.64)
  }
  // One flight serves both upper doors, with a level turn above the white garage.
  const landing = end ? 1.14 : 6.02
  const span = end ? 3.54 : 3.02
  front.ledge(0x755d50, landing, 80.2, span, 0.16, 1.18, 0.57)
  if (s.access) s.access.colliders.push(
    s.access.walker.box(...front.pt(landing, 80.2, 0.57), span, 0.16, 1.18, front.yaw),
  )
  if (end) {
    railing(front, 1.2, 80.28, 3.38, 1.14)
    for (const u of [0.25, front.len - 0.27]) front.ledge(color, u, 86.47, 0.56, 0.68, 0.39, 0)
  }
  const entry = left + 1.42
  front.face('flat', end ? 0x872f28 : 0x493534, entry - 0.8, 80.29, 1.6, 2.37, 0.09)
  for (const offset of [-0.61, 0.61]) windowPane(front, entry + offset, 80.63, 0.36, 1.62, 1, 0.09, 0x664334)
  front.ledge(0x594238, entry, 82.94, 2.89, 0.22, 1.51, 0.63)
  for (const d of [-1, 1])
    front.b.rod(0x492f29, front.pt(entry, 83.36, 1.45), front.pt(entry + d * 1.57, 83.02, 1.45), 0.16)
  windowPane(front, entry, 83.93, 1.1, 1.81, 1, 0.06)
  const center = end ? 5.42 : 2.1
  const bow = bay(
    front,
    [
      [center - 1.75, -0.1],
      [center - 0.81, 0.61],
      [center + 0.81, 0.61],
      [center + 1.75, -0.1],
    ],
    80.33,
    end ? 82.94 : 86.21,
    color,
    parts,
  )
  for (const wall of bow) {
    windowPane(wall, wall.len / 2, 80.85, wall.len - 0.18, 1.73, 1)
    if (!end) windowPane(wall, wall.len / 2, 83.93, wall.len - 0.21, 1.81, 1)
  }
  if (end) windowPane(front, center, 83.93, 2.95, 1.79, 3, 0.04)
  for (const y of [86.17, 86.47]) front.ledge(0x715041, front.len / 2, y, front.len, 0.17, 0.71, 0.25)
  if (near)
    for (let j = 0; j < 22; j++)
      front.ledge(0x6c5346, 0.21 + (j * (front.len - 0.42)) / 21, 86.03, 0.078, 0.27, 0.37, 0.16)
}

// The October views put the trunks along the curb. Leave the recessed shop,
// white garage, laundry's neighbor and the fence opening free of trees.
export function irvingTrees(key: string, trees: Point[]): Point[] {
  if (key === '-25_8') return trees
    .filter(([x, z]) => !(x === -6053.2 && z === 2224.2 || x === -6053 && z === 2222.7 ||
      x === -6111.3 && z === 2217.5))
    .map(([x, z]) =>
      x === -6046.3 && z === 2224.7 ? [-6047.2, 2222.23] :
      x === -6063.6 && z === 2223.1 ? [-6064.22, 2220.31] :
      x === -6076.4 && z === 2222.4 ? [-6078.49, 2219.03] :
      x === -6080.7 && z === 2221.8 ? [-6082.15, 2218.52] :
      x === -6090.2 && z === 2220.2 ? [-6091.54, 2217.49] :
      x === -6098.8 && z === 2219.1 ? [-6101.47, 2216.4] : [x, z])
  if (key === '-22_9') return trees
    .filter(([x, z]) => !(x === -5344.1 && z === 2296.5 || x === -5325.3 && z === 2298.9 ||
      x === -5428.8 && z === 2268.8 || x === -5404.4 && z === 2271.7 || x === -5310.6 && z === 2281.8 ||
      x === -5427.4 && z === 2288 || x === -5421.6 && z === 2288.7 ||
      x === -5391.8 && z === 2292.3 || x === -5387.4 && z === 2266.3 ||
      x === -5383.3 && z === 2274.3 || x === -5389.9 && z === 2273.2 ||
      x === -5341.7 && z === 2278.4 || x === -5454.1 && z === 2316 ||
      x === -5291.3 && z === 2283.3 || x === -5295.7 && z === 2282.9))
    .map(([x, z]) =>
      x === -5454.6 && z === 2321.4 ? [-5457.37, 2317.71] :
      x === -5408.4 && z === 2290.7 ? [-5410.43, 2287.34] :
      x === -5401.4 && z === 2291.5 ? [-5402.27, 2288.79] :
      x === -5385.2 && z === 2293.1 ? [-5383.03, 2291.78] :
      x === -5420.3 && z === 2270.2 ? [-5422.5, 2270.18] :
      x === -5414.5 && z === 2270.7 ? [-5415.18, 2271.06] : [x, z])
  return trees
}

export function emptyIrvingLot(lot: Building) {
  return lot.id === '0161745' && lot.p.length === 4 && lot.p[0][0] === -6112.51 && lot.p[0][1] === 2232.46
}

// Vertex count and anchor protect edited footprints from stale wall indices.
const sites = new Map<string, [number, number, number, number]>([
  ['0021188', [6, -5307.75, 2, 3]],
  ['0014674', [10, -5319.54, 2, 3]],
  ['0004052', [8, -5284.01, 0, 1]],
  ['0010147', [9, -5326.92, 8, 5]],
  ['0020014', [6, -5341.13, 0, 1]],
  ['0014229', [4, -5401.27, 2, 3]],
  ['0008519', [4, -5413, 3, 0]],
  ['0018413', [4, -5427.12, 3, 0]],
  ['0026973', [15, -6039.31, 1, 2]],
  ['0089059', [10, -6049.9, 1, 2]],
  ['0035006', [8, -6059.95, 7, 4]],
  ['0139593', [8, -6071.43, 7, 0]],
  ['0113149', [10, -6071.67, 0, 1]],
  ['0084226', [10, -6079.02, 0, 1]],
  ['0098893', [14, -6094.34, 0, 5]],
  ['0116378', [15, -6091.39, 0, 1]],
])
export function irvingBuilding(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[] = [], access?: Access) {
  const { p, id } = lot
  const site = sites.get(id)
  if (!site || p.length !== site[0] || p[0][0] !== site[1]) return
  const base = Math.min(lot.base, ...p.map((pt) => b.at(...pt))) - 0.43
  const wall = new Wall(b, ...p[site[2]], ...p[site[3]])
  const w = id === '0116378' ? panel(wall, wall.len - 6.89, wall.len, 0) : wall
  const s: Scene = { b, p, base, near, owned, w, parts: [], access }
  switch (id) {
    case '0021188':
      crepevine(s)
      break
    case '0014674':
      blueHouse(s)
      break
    case '0004052':
      cornerHall(s)
      break
    case '0010147':
      missionFront(s)
      break
    case '0026973':
      laundry(s)
      break
    case '0089059':
      dormer(s)
      break
    case '0035006':
      balconies(s)
      break
    case '0139593':
      whiteBay(s)
      break
    case '0113149':
    case '0084226':
      steppedShops(s, id === '0113149')
      break
    case '0098893':
    case '0116378':
      endHouse(s, id === '0098893')
      break
    default:
      shops(s, id)
  }
  lot.top = Math.max(...s.parts.map((part) => part.top))
  return recordProfile(lot, s.parts)
}
