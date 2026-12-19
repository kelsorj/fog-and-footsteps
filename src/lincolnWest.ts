import { Wall, type Point } from './geometry'
import {
  arch,
  bay,
  garage,
  iron,
  ivory,
  panel,
  point,
  railing,
  hip,
  shell,
  volume,
  windowPane,
} from './houseDetails'
import { shop, sign, type Scene } from './irving'
import { pumpCanopy } from './pumpCanopy'

// A pair of chamfered bays leaves the garage and pedestrian entry on
// one line at grade. The old full-height facets split both doorways.
export function windows(
  s: Scene,
  left: number,
  width: number,
  y: number,
  top: number,
  levels: number,
  color: number,
  trim: number,
) {
  const { w, parts, near } = s
  const edge = width * 0.23
  const walls = bay(
    w,
    [
      [left, 0],
      [left + edge, 0.66],
      [left + width - edge, 0.66],
      [left + width, 0],
    ],
    y,
    top,
    color,
    parts,
  )
  for (const f of walls) {
    const center = f.len / 2
    for (let k = 0; k < levels; k++) {
      windowPane(f, center, y + 0.49 + k * 2.96, f.len * 0.83, 1.94, f === walls[1] ? 2 : 1, 0, trim)
    }
    f.ledge(trim, center, top - 0.16, f.len + 0.08, 0.18, 0.19, 0.07)
    f.ledge(trim, center, top - 0.32, f.len + 0.03, 0.07, 0.14, 0.035)
    if (near) for (let i = 0.13; i < f.len; i += 0.32) f.ledge(trim, i, top - 0.44, 0.094, 0.17, 0.14, 0.045)
  }
}

const red = 0xb93920,
  yellow = 0xf7b620
export function nineteenthPumps(s: Scene) {
  pumpCanopy(s, 72.39, 72.93, 73.35, yellow, red, [
    [4.07, 5.96],
    [12.11, 5.96],
  ])
  for (const n of [1, 3]) {
    const w = new Wall(s.b, ...s.p[n], ...s.p[(n + 1) % 4])
    w.ledge(ivory, 1.14, 72.86, 1.44, 0.83, 0.07, 0.136)
    sign({ ...s, w }, 'Shell', 0.48, 72.58, 1.32, 0.49, 0.18, '#9e2116')
  }
}

// The 2023 roof lies north of much of the earlier mapped shop. Use the
// same survey frame as the pumps. Its side entrance is under a curved roof.
export function washBuilding(s: Scene) {
  const { b, parts, base } = s
  const w = new Wall(b, -6362.71, 2000.78, -6378.82, 1999.19)
  const box = (a: number, c: number, d: number, e: number) => [
    point(w, a, -d),
    point(w, c, -d),
    point(w, c, -e),
    point(w, a, -e),
  ]
  const plan = box(-15.34, -6.12, -8.17, 14.03)
  shell(b, parts, plan, base, 72.75, 0xa39586, 0xc3bebb)
  const front = new Wall(b, ...plan[1], ...plan[2])
  for (const [j, k] of [
    [0, 1],
    [1, 2],
    [2, 3],
  ]) {
    const face = new Wall(b, ...plan[j], ...plan[k])
    face.face('flat', iron, 0, base, face.len, 69.23 - base, 0.03)
    face.ledge(ivory, face.len / 2, 72.23, face.len + 0.22, 0.91, 0.31, 0.14)
    face.ledge(0xe58627, face.len / 2, 72.62, face.len + 0.22, 0.39, 0.37, 0.18)
    face.ledge(ivory, face.len / 2, 72.9, face.len + 0.22, 0.18, 0.34, 0.17)
  }
  const north = new Wall(b, ...plan[0], ...plan[1])
  sign({ ...s, w: north }, 'CAR WASH', 0.57, 70.77, 3.41, 0.52, 0.074, '#ce710b')
  shop(front, 3.08, 68.18, 7.38, iron, 0.6, 3.21)
  front.ledge(iron, 14.9, 70.14, 7.88, 3.92, 0.13, 0.08)
  for (const u of [13.05, 16.75]) garage(panel(front, 0, front.len, 0.16), u, 68.19, 3.44, 0x575755, true)
  sign({ ...s, w: front }, 'AUTO SERVICE', 11.62, 71.02, 6.3, 0.69, 0.17, '#ffd695')
  // Height samples run east to west, with a steeper fall toward the houses.
  const arc = [73.53, 73.97, 74.34, 74.65, 74.85, 74.97, 75, 75]
  for (let i = 0; i < 7; i++) {
    const u = i - 22.34
    const h = arc[i],
      next = arc[i + 1]
    const edge = (d: number, y: number, delta: number) => w.pt(u + delta, y, -d)
    b.quad('flat', 0xa09e99, edge(-8.84, h, 0), edge(-8.84, next, 1), edge(12.82, next, 1), edge(12.82, h, 0))
    b.quad(
      'flat',
      0xc6c1b6,
      edge(-8.84, h - 0.27, 0),
      edge(12.82, h - 0.27, 0),
      edge(12.82, next - 0.27, 1),
      edge(-8.84, next - 0.27, 1),
    )
    for (const d of [-8.84, 12.82])
      b.quad('flat', ivory, edge(d, h, 0), edge(d, next, 1), edge(d, next - 0.32, 1), edge(d, h - 0.32, 0))
    parts.push(volume(w, u + 0.5, -1.99, 1, 21.66, h - 0.32, next))
  }
  for (const u of [-22.34, -15.48]) {
    const top = u < -20 ? 73.5 : 74.96
    w.ledge(0xc9bda7, u, (top + base) / 2, 0.27, top - base, 18.99, -2.67)
    parts.push(volume(w, u, -2.67, 0.27, 18.99, base, top))
    b.post(ivory, ...w.pt(u, 68.12, 8.51), top - 68.24, 0.22)
    parts.push(volume(w, u, 8.51, 0.22, 0.22, base, top))
  }
  w.ledge(iron, -18.84, 73.03, 6.71, 1.26, 0.18, 6.42)
  parts.push(volume(w, -18.84, 6.42, 6.71, 0.18, 72.4, 73.66))
  shell(b, parts, box(-25.85, -22.48, -0.49, 15.45), base, 71.89, 0xb59363)
}

export function rearUtility({ b, p, w, base, parts }: Scene) {
  shell(b, parts, p, base, 71.11, 0xb2a597, 0xaca295)
  w.face('flat', iron, 1.18, 68.41, 1.28, 2.18, 0.03)
}

export function nineteenthPaving(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(-6362.71, 2000.78)
  g.rotate(Math.atan2(1.59, 16.11))
  g.fillStyle = '#a39c92'
  g.fillRect(-16.86, -15.6, 39.1, 43.1)
  g.fillStyle = '#bfb4a2'
  for (let j = 0; j < 9; j++)
    for (let k = 0; k < 8; k++) g.fillRect(-16.84 + k * 4.86, -15.58 + j * 4.78, 4.82, 4.74)
  g.fillStyle = '#817c75'
  for (const u of [16.84, 20.1]) g.fillRect(u, -8.63, 0.22, 24.6)
  g.restore()
}
export function nineteenthAprons(cut: (a: Point, b: Point, r: number) => void) {
  cut([-6380, 1989], [-6380.66, 1995.53], 1.63)
  cut([-6382.9, 2017.5], [-6383.62, 2024.65], 1.61)
  cut([-6373.24, 1983.44], [-6361.1, 1984.68], 1.61)
  cut([-6347.69, 1986.02], [-6341.3, 1986.74], 1.54)
}

export function whiteEnd(s: Scene) {
  const { b, p, w, base, parts } = s
  shell(b, parts, [p[14], ...p.slice(3, 14)], base, 77.77, 0xe2e0da, 0xc8c7c0)
  garage(w, 4.34, 68.62, 2.6, 0xc4c5c2, true)
  w.face('flat', iron, 6.19, 68.43, 1.19, 3.92, 0.027)
  w.face('flat', ivory, 0.46, 68.5, 0.91, 2.45, 0.025)
  windows(s, 2.13, 3.25, 71.36, 78.04, 2, 0xe2e0da, ivory)
  windowPane(w, 1.13, 71.98, 0.91, 1.77, 1)
  windowPane(w, 6.97, 74.91, 0.93, 1.8, 1)
  w.ledge(ivory, w.len / 2, 77.64, w.len, 0.18, 0.29, 0.12)
}

export function redEnd(s: Scene) {
  const { b, p, w, base, parts } = s
  const plum = 0x835557
  shell(b, parts, p, base, 79.94, plum, 0x9b8c83)
  const penthouse = volume(w, 3.69, -4.02, 7.34, 7.92, 79.94, 82.11)
  shell(b, parts, penthouse.p, 79.94, 82.11, plum)
  garage(w, 5.49, 68.78, 2.97, 0xccc4c1, false)
  w.face('flat', iron, 0.38, 68.53, 2.87, 2.74, 0.032)
  for (const u of [1.88, 5.49]) {
    windows(s, u - 1.72, 3.44, 71.56, 78.75, 2, plum, 0xeee1d4)
    windowPane(w, u, 80.12, 1.85, 1.21, 2)
    w.ledge(plum, u, 79.23, 2.59, 0.48, 0.53, 0.21)
  }
}

function escape(w: Wall, u: number, level: number, near: boolean) {
  const y = 77.89 + 3.23 * level
  w.ledge(0x777572, u, y, 2.91, 0.117, 0.98, 0.47)
  if (!near) return
  railing(w, u, y + 0.06, 2.86, 0.95)
  for (const a of [-1, 1]) {
    const edge = u + a * 1.4
    w.b.rod(iron, w.pt(edge, y - 0.54, 0.02), w.pt(edge, y, 0.86), 0.042)
    w.ledge(iron, edge, y + 0.87, 0.04, 0.05, 0.91, 0.48)
    if (level > 0)
      w.b.rod(0x999590, w.pt(u + 1.19, y, 0.55 + 0.22 * a), w.pt(u - 1.1, y - 3.23, 0.55 + 0.22 * a), 0.06)
  }
  if (level > 0)
    for (let k = 0; k < 14; k++)
      w.ledge(0xb8b1a4, u + 1.19 - (k * 2.29) / 14, y - (k * 3.23) / 14, 0.21, 0.048, 0.5, 0.55)
}

export function cornerTower(s: Scene) {
  const { w, b, parts, base, near } = s
  const color = 0xe1d7c9,
    stone = 0xb8b4ae
  const corners = [
    [0, 0],
    [17.05, 0],
    [17.05, 10.53],
    [11.81, 10.53],
    [11.81, 18.99],
    [17.05, 18.99],
    [17.05, 27.94],
    [0, 27.94],
  ]
  const plan = corners.map(([x, d]) => point(w, x, -d))
  shell(b, parts, plan, base, 97.68, color, 0xc8c6c0)
  shell(b, parts, volume(w, 8.37, -13.74, 5.75, 5.54, 97.68, 101.42).p, 97.68, 101.42, stone)
  shell(b, parts, volume(w, 8.62, -29.18, 17.03, 2.42, base, 78.28).p, base, 78.28, stone)
  const front = panel(w, 0, 17.05, 0)
  const side = new Wall(b, ...plan[7], ...plan[0])
  for (const f of [front, side]) {
    f.ledge(ivory, f.len / 2, 97.47, f.len + 0.17, 0.33, 0.41, 0.12)
    for (const [i, x] of (f === front ? [2, 8.48, 15.3] : [2.29, 24.94]).entries()) {
      const sill = f === front && i === 1 ? 80.68 : 77.35
      const walls = bay(
        f,
        [
          [x - 1.54, 0],
          [x - 0.81, 0.58],
          [x + 0.81, 0.58],
          [x + 1.54, 0],
        ],
        sill,
        97.45,
        color,
        parts,
      )
      for (const bw of walls) {
        bw.ledge(ivory, bw.len / 2, sill + 0.08, bw.len + 0.055, 0.16, 0.11, 0.025)
        for (let j = 0; j < 6; j++) {
          const y = 78.28 + j * 3.23
          if (y > sill) windowPane(bw, bw.len / 2, y, bw.len - 0.09, 1.86, bw === walls[1] ? 2 : 1)
        }
      }
    }
    for (let j = 0; j < 6; j++) {
      const y = 78.28 + j * 3.23
      for (const x of f === front ? [5.07, 11.82] : [5.49, 8.3, 11.28, 14.72, 18.09, 21.62])
        windowPane(f, x, y, 1.17, 1.87, 1)
      escape(f, f === front ? 11.86 : 14.73, j, near)
    }
    const doorXs = f === front ? [1.73, 4.84, 15.24] : [2.01, 5.27, 8.54, 11.81, 15.08, 18.35]
    for (const x of doorXs) garage(f, x, b.at(...point(f, x, 0.33)), 2.65, stone, true)
  }
  arch(front, 8.48, 73.83, 1.61, 2.94, 1.97, 0.05, stone, stone)
  arch(front, 8.48, 73.83, 1.37, 2.93, 1.72, 0.135, ivory, 0x372b28)
  arch(front, 8.48, 73.83, 1.14, 2.9, 1.53, 0.218, stone, 0x131516)
  for (const x of [6.57, 10.36]) {
    front.ledge(stone, x, 78.32, 0.69, 0.89, 0.084, 0.04)
    front.ledge(ivory, x, 78.32, 0.52, 0.65, 0.1, 0.086)
  }
  front.face('flat', 0x585859, 11.26, 73.76, 1.19, 2.79, 0.07)
}

export function creamGable({ w, b, base, p, parts }: Scene) {
  const cream = 0xe1d8c9
  shell(b, parts, p, base, 82.43, cream, 0x98958d)
  // The right half projects over the entrance. Place the joinery on the
  // actual wall faces, not on the chord joining the two front corners.
  const left = new Wall(b, ...p[5], ...p[0])
  const right = new Wall(b, ...p[1], ...p[2])
  hip(left, left.len, 5.07, 82.43, 0.93, iron)
  hip(right, right.len, 5.62, 82.43, 1.42, 0x4f5153)
  parts.push(volume(w, w.len / 2, -2.53, w.len, 5.07, 82.43, 83.85))
  garage(left, 1.79, 73.86, 3.18, cream, false)
  arch(right, 1.93, 73.54, 0.78, 2.22, 0.34, 0.06, ivory, 0x333437)
  right.ledge(cream, 2, 76.52, 4.12, 0.17, 0.21, 0.09)
  for (const y of [77.11, 80.08]) {
    windowPane(left, 1.81, y, 1.79, 1.6, 2, 0, iron)
    windowPane(right, 2, y, 1.85, 1.61, 2, 0, iron)
  }
}
