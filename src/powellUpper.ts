// The two houses just uphill from Dawson Place are split across the core
// and streamed tiles. The upper windows jut out over the Mason sidewalk.
// The entrance stairs run inside the lots and must stay clear at grade.
import { type Batch, type Building, type Point, type V, Wall, cell } from './geometry'
import { bay, panel, point, railing, shell, shrub, type Part } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'
import type { Walker } from './physics'

const ivory = 0xe8e2d6,
  grey = 0x89837a,
  iron = 0x383735,
  green = 0xc1be9f

function sash(w: Wall, u: number, y: number, width: number, h: number, panes = 1, trim = ivory) {
  w.face('flat', trim, u - width / 2, y, width, h, 0.035)
  const span = (width - 0.08) / panes
  for (let j = 0; j < panes; j++) {
    const left = u - width / 2 + 0.07 + span * j
    w.face(
      'glass',
      0xc5d5ce,
      left,
      y + 0.07,
      span - 0.06,
      h - 0.14,
      0.059,
      cell(16 + (Math.floor(Math.abs(u) * 5 + j) % 12)),
    )
  }
  w.ledge(trim, u, y + h * 0.57, width - 0.08, 0.051, 0.065, 0.085)
  w.ledge(trim, u, y - 0.046, width + 0.14, 0.09, 0.21, 0.077)
}
function siding(w: Wall, bottom: number, top: number, color: number) {
  for (let y = bottom + 0.19; y < top; y += 0.216) w.face('flat', color, 0, y, w.len, 0.018, 0.019)
}
function bays(
  w: Wall,
  parts: Part[],
  centers: number[],
  bottom: number,
  top: number,
  paint: number,
  near: boolean,
  clapboard: boolean,
) {
  for (const center of centers) {
    const faces = bay(
      w,
      [
        [center - 1.5, 0],
        [center - 0.88, 0.72],
        [center + 0.88, 0.72],
        [center + 1.5, 0],
      ],
      bottom,
      top - 0.22,
      paint,
      parts,
    )
    if (!near) continue
    for (const f of faces) {
      if (clapboard) siding(f, bottom, top - 0.22, 0xc3bbae)
      for (let j = 0; j < 2; j++) {
        const y = bottom + (top - bottom) * (0.091 + j / 2)
        sash(f, f.len / 2, y, f.len - 0.24, 1.95)
        f.ledge(paint, f.len / 2, y - 0.29, f.len + 0.07, 0.19, 0.22, 0.041)
      }
      f.ledge(ivory, f.len / 2, top - 0.29, f.len + 0.19, 0.16, 0.43, 0.17)
    }
    for (const side of [-1, 1])
      w.b.rod(
        grey,
        w.pt(center + side * 0.64, bottom - 0.33),
        w.pt(center + side * 0.64, bottom, 0.63),
        0.149,
        'matte',
        'box',
      )
  }
  w.ledge(ivory, w.len / 2, top - 0.092, w.len + 0.13, 0.23, 1.26, 0.42)
  w.ledge(paint, w.len / 2, top + 0.065, w.len + 0.21, 0.104, 1.4, 0.49)
}

function porch(
  w: Wall,
  lot: Building,
  ring: Point[],
  parts: Part[],
  u: number,
  span: number,
  depth: number,
  floor: number,
  lintel: number,
  top: number,
  paint: number,
  near: boolean,
  access?: Access,
) {
  const left = u - span / 2,
    right = u + span / 2
  const at = (x: number, d: number) => point(w, x, d)
  const p = [ring[0], at(left, 0), at(left, -depth), at(right, -depth), at(right, 0), ...ring.slice(1)]
  shell(w.b, parts, p, lot.base - 3, lintel, paint)
  shell(w.b, parts, ring, lintel, top, paint)
  const back = panel(w, left, right, -depth)
  // Walker.wall has no floor. Match the full landing with one box and
  // let portalSteps add its sloped collider below the visible treads.
  const landing = 1.02
  back.ledge(grey, span / 2, floor - 0.28, span, 0.56, landing, landing / 2)
  if (access)
    access.colliders.push(
      access.walker.box(...back.pt(span / 2, floor - 0.28, landing / 2), span, 0.56, landing, w.yaw),
    )
  portalSteps(panel(w, left, right, -depth + landing), floor, depth - landing, near, access, [], 0x866859)
  if (!near) return
  back.ledge(0x716457, span / 2, lintel - 0.034, span, 0.068, depth, depth / 2)
  back.face('flat', iron, 0, floor, span, lintel - floor, 0.035)
  back.ledge(0x685442, span / 2, floor + 1.16, 1.12, 2.32, 0.117, 0.087)
  back.face('glass', 0x837e6a, span / 2 - 0.435, floor + 0.72, 0.87, 1.46, 0.17, cell(42))
  back.ledge(0xbd9768, span / 2 + 0.43, floor + 0.93, 0.061, 0.18, 0.121, 0.19)
  w.ledge(grey, u, lintel + 0.079, span + 0.27, 0.15, 0.29, 0.115)
  w.ledge(ivory, u, lintel + 0.191, span + 0.52, 0.091, 0.53, 0.195)
}

export function powellUpper(b: Batch, world: Walker, lot: Building): boolean {
  const p = lot.p
  if (lot.id !== '0020854' || p.length !== 12 || p[0][0] !== -138.76) return false
  const w = new Wall(b, ...p[0], ...p[1])
  const parts: Part[] = []
  const top = 90.28,
    u = 5.93
  porch(w, lot, p, parts, u, 2.01, 4.55, 79.96, 82.16, top, green, true, { walker: world, colliders: [] })
  for (const [l, r] of [
    [0, u - 1.005],
    [u + 1.005, w.len],
  ]) {
    w.face('flat', grey, l, 74.25, r - l, 5.62, 0.026)
    for (let y = 76.36; y <= 79.75; y += 0.331) w.face('flat', 0x746d66, l, y, r - l, 0.028, 0.05)
    w.ledge(green, (l + r) / 2, 79.91, r - l, 0.145, 0.21, 0.066)
    w.ledge(grey, (l + r) / 2, 80.064, r - l, 0.15, 0.135, 0.045)
  }
  w.face('flat', 0x423e39, 3.77, 76.78, 0.94, 2.82, 0.076)
  w.face('flat', 0x665c52, 3.84, 76.86, 0.8, 2.68, 0.097)
  for (const c of [1.89, 9.25]) {
    sash(w, c, 80.34, 2.19, 1.69, 2)
    const y = c < 5 ? 77.99 : 79.02
    const span = c < 5 ? 2.03 : 1.21
    w.face('flat', 0x5d5750, c - span / 2, y, span, 79.66 - y, 0.076)
    w.ledge(grey, c, y, span + 0.16, 0.117, 0.23, 0.12)
    for (let i = 0; i < 10; i++)
      w.ledge(iron, c + span * (i / 9 - 0.5), (y + 79.66) / 2, 0.033, 79.66 - y, 0.047, 0.134)
  }
  for (const x of [u - 1.11, u + 1.11]) {
    w.ledge(iron, x, 79.54, 0.13, 0.27, 0.19, 0.105)
    w.ledge(0xd7b37d, x, 79.55, 0.14, 0.17, 0.13, 0.17)
  }
  bays(w, parts, [1.92, 5.93, 9.93], 82.78, top, green, true, false)
  const escapeAt = 3.96
  for (const y of [83.14, 86.86]) {
    w.ledge(iron, escapeAt, y, 2.71, 0.091, 0.82, 1.09)
    railing(w, escapeAt, y, 2.71, 1.47, iron)
    for (const s of [-1, 1]) w.ledge(iron, escapeAt + s * 1.32, y + 0.82, 0.056, 0.053, 0.79, 1.1)
  }
  const back = new Wall(b, ...p[6], ...p[7])
  for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) sash(back, 2.02 + j * 4, 80.28 + k * 3.47, 1.68, 1.83, 2)
  for (const part of parts) world.wall(part.p, part.base, part.top)
  recordProfile(lot, parts)
  return true
}

// Clay at Mason. The cylindrical corner rests above the garage level.
// The first two square bays on Mason face the fire escape, well clear of
// the ground level grilles. The only front door faces Clay, up the stair.
function clayCorner(b: Batch, lot: Building, near: boolean, access?: Access) {
  const parts: Part[] = []
  const ring: Point[] = [[-130.25, -197.32], [-137.62, -197.32], [-138.29, -196.65], [-138.29, -177.02], lot.p[14]]
  const clay = new Wall(b, ...ring[0], ...ring[1])
  const mason = new Wall(b, ...ring[2], ...ring[3])
  const cream = 0xd9cbb2,
    trim = 0x524f41,
    top = 84.49
  const floor = 74.03,
    lintel = 77.02,
    u = 1.91,
    half = 1.19
  porch(clay, lot, ring, parts, u, half * 2, 7.05, floor, lintel, top, cream, near, access)
  const arc: Point[] = []
  for (let i = 0; i <= 9; i++) {
    const angle = Math.PI * (-0.18 + (i * 0.86) / 9)
    arc.push([-137.32 - 1.81 * Math.sin(angle), -196.34 - 1.81 * Math.cos(angle)])
  }
  shell(b, parts, arc, 73.92, top, cream)
  for (let k = 0; k < 9; k++) {
    const f = new Wall(b, ...arc[k], ...arc[k + 1])
    for (const h of [74.05, 77.57, 80.97, 84.31]) f.ledge(trim, f.len / 2, h, f.len + 0.07, 0.138, 0.27, 0.08)
    if (!near) continue
    if (k % 2 === 1) {
      const span = new Wall(b, ...arc[k - 1], ...arc[k + 1])
      for (let j = 0; j < 3; j++) {
        const outside = panel(span, 0, span.len, 0.104)
        sash(outside, span.len / 2, 74.61 + j * 3.41, span.len - 0.08, 2.17)
      }
    }
  }
  bays(clay, parts, [1.86], 77.64, top, cream, near, false)
  bays(mason, parts, [4.73, 13.16], 77.64, top, cream, near, false)
  for (const f of [clay, mason]) {
    for (const y of [77.48, 84.26]) f.ledge(trim, f.len / 2, y, f.len + 0.14, 0.15, 0.65, 0.22)
    if (!near) continue
    for (let i = 0.2; i < f.len; i += 0.54) f.ledge(trim, i, 84.16, 0.12, 0.21, 0.53, 0.26)
  }
  if (near) {
    siding(mason, 70.39, 77.25, 0xa59d88)
    for (const y of [73.95, 77.49]) mason.ledge(trim, mason.len / 2, y, mason.len, 0.123, 0.16, 0.042)
    for (const x of [4.73, 8.97, 13.16, 17.46]) {
      sash(mason, x, 74.64, 2.21, 2.13, 2)
      for (let i = -6; i <= 6; i++) mason.ledge(iron, x + i * 0.168, 75.7, 0.026, 2.1, 0.033, 0.139)
      if (x === 8.97 || x === 17.46) for (const h of [78.08, 81.41]) sash(mason, x, h, 2.28, 2.1, 2)
    }
    for (const h of [78.02, 81.44]) {
      mason.ledge(grey, 8.97, h, 3.57, 0.059, 0.91, 0.44)
      railing(mason, 8.97, h, 3.57, 0.91, grey)
      for (const x of [7.21, 10.73]) b.rod(grey, mason.pt(x, h - 0.76), mason.pt(x, h, 0.85), 0.046)
    }
    sash(mason, 4.76, 71.54, 2.04, 1.34, 2)
    sash(mason, 1.73, 71.53, 0.97, 1.34)
    for (const x of [1.73, 4.76]) {
      const n = x < 2 ? 2 : 6
      for (let i = -n; i <= n; i++) mason.ledge(iron, x + i * 0.16, 72.19, 0.03, 1.31, 0.037, 0.127)
    }
    mason.face('flat', ivory, 9.74, 72.95, 0.87, 0.66, 0.04)
    for (let j = 0; j < 5; j++) mason.face('flat', iron, 9.83, 73.02 + 0.1 * j, 0.7, 0.058, 0.064)
    const garageAt = 5.57,
      sill = b.at(...point(clay, garageAt, 0.1))
    clay.face('flat', ivory, garageAt - 1.42, sill - 0.31, 2.84, 3.45, 0.048)
    clay.face('flat', cream, garageAt - 1.28, sill + 1.99, 2.56, 0.96, 0.074)
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 5; j++) {
        const left = garageAt - 1.29 + 1.31 * i
        clay.face('flat', 0xb7b1a1, left, sill - 0.17 + j * 0.43, 1.26, 0.384, 0.083)
        if (j === 0 || j === 4)
          for (const a of [0.29, 0.68]) clay.face('flat', iron, left + a, sill + j * 0.43, 0.28, 0.147, 0.102)
      }
    for (const s of [-1, 1]) {
      const c = u + s * half
      clay.ledge(0xb4a58d, c, 72.37, 0.31, 4.34, 0.37, 0.108)
      b.post(ivory, ...clay.pt(c, 74.35, 0.14), 1.5, 0.245)
      for (const y of [74.42, 75.84]) clay.ledge(ivory, c, y, 0.34, 0.18, 0.44, 0.128)
      const at = (j: number) =>
        clay.pt(u + s * half * Math.cos((j * Math.PI) / 24), lintel - half + half * Math.sin((j * Math.PI) / 24), 0.119)
      for (let j = 0; j < 12; j++) {
        const a = at(j),
          d = at(j + 1)
        const l: V = [a[0], lintel + 0.03, a[2]],
          r: V = [d[0], lintel + 0.03, d[2]]
        if (s === 1) b.quad('flat', cream, d, a, l, r)
        else b.quad('flat', cream, a, d, r, l)
        b.rod(ivory, a, d, 0.174, 'matte', 'box')
      }
    }
    const rear = new Wall(b, ...ring[3], ...ring[4])
    siding(rear, 74.71, top, 0xb9ad95)
    for (const x of [1.7, 5.28, 6.75]) for (const y of [75.12, 78.39, 81.42]) sash(rear, x, y, 1.12, 1.89)
  }
  return recordProfile(lot, parts)
}

export function powellUpperWorld(b: Batch, lot: Building, near: boolean, access?: Access): Part[] | undefined {
  const p = lot.p
  if (lot.id === '0036221' && p.length === 15 && p[0][0] === -130.2) return clayCorner(b, lot, near, access)
  if (lot.id !== '0097544' || p.length !== 11 || p[0][0] !== -119.98) return undefined
  const parts: Part[] = []
  const ring = [p[6], p[10], ...p.slice(0, 6)]
  const w = new Wall(b, ...ring[0], ...ring[1])
  const u = 4.68,
    top = 88.12
  const floor = b.at(...point(w, u, 0)) + 1.48
  porch(w, lot, ring, parts, u, 1.76, 3.53, floor, floor + 2.37, top, ivory, near, access)
  bays(w, parts, [1.55, 4.66], 81.22, top, ivory, near, true)
  if (near) {
    for (const [l, r] of [
      [0, u - 0.88],
      [u + 0.88, w.len],
    ]) {
      const f = panel(w, l, r, 0)
      f.face('flat', 0x834d3e, 0, 73, f.len, floor - 73, 0.031)
      siding(f, floor, 81.22, 0xb8afa3)
    }
    sash(w, 1.75, floor + 0.67, 2.06, 1.92, 3, grey)
    for (const x of [1.57, 3.18, 5.97]) shrub(w, x, 0.44, 1.36)
    const side = new Wall(b, ...p[5], ...p[6])
    siding(side, 75, top, 0xc5bbad)
    for (let i = 0; i < 3; i++)
      for (const x of [1.56, 4.23, 9.96, 13.44, 16.72]) sash(side, x, 77.85 + 3.56 * i, 1.11, 1.74)
  }
  return recordProfile(lot, parts)
}
