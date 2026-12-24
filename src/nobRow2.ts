// Mason north of the cable car barn. The parcel index points at Marcy Place
// behind these buildings. The visible fronts and doors are on Mason.
import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, bay, ivory, panel, point, shell, type Part } from './houseDetails'
import { bars, door, light, overhead } from './clayEast'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const ink = 0x473e41
const blue = 0xc2d6e1
const red = 0x83463f
const enamel = 0x529788
const peach = 0xdcc1ae
const cream = 0xeeeae2

export function nobRow2Site(id: string) {
  return id === '0104792' || id === '0105274' || id === '0081047'
}
export function nobRow2(b: Batch, lot: Building, near: boolean, access?: Access): Part[] | undefined {
  const { id, p } = lot
  if (!nobRow2Site(id)) return
  const parts: Part[] = []
  const base = lot.base - 3
  // The laser scan places the shared front walls at z = -373.7 and
  // -380.7. The parcel outlines include the overhanging upper floors.
  const a: Point = [-158.07, -373.7], c: Point = [-158.07, -380.7]
  if (id === '0104792') {
    if (p.length !== 12 || p[0][0] !== -176.01) return
    const ring: Point[] = [[-158.07, -367.54], a, ...p.slice(0, 6)]
    const w = new Wall(b, ...ring[0], ...ring[1])
    shell(b, parts, ring, base, 60.12, red)
    shell(b, parts, ring, 60.12, 66.85, blue)
    for (const x of [1.53, 4.55]) {
      const faces = twin(w, x, 3.0, 0.87, 60.12, 66.85, blue, ink, near, parts)
      crown(faces[1], near)
    }
    if (near) {
      // The center panel is solid. The two outer doors sit in arched reveals.
      for (const [x, span] of [[0.64, 0.79], [5.33, 1.03]]) {
        const y = b.at(...point(w, x, 0.1))
        arch(w, x, y - 0.25, span / 2, 2.33, 0.43, 0.036, 0x6e3936, 0x3d2d2b)
        w.face('flat', 0x5d342d, x - span / 2 + 0.04, y - 0.27, span - 0.08, 2.25, 0.068)
        if (x > 3) {
          const inset = panel(w, x - 0.48, x + 0.48, 0.059)
          light(inset, 0.48, y + 0.82, 0.78, 1.18, 1, ink, 0)
          bars(inset, 0.48, y + 0.82, 0.74, 1.14, ink)
          w.ledge(ink, x, y + 0.17, 1.1, 0.33, 0.26, 0.075)
        }
      }
      overhead(w, 2.99, 2.42, 0x793e39, 0x6d3735, 1)
      w.ledge(0xe6d7bb, 3.01, 59.46, 0.38, 0.15, 0.07, 0.14)
    }
  } else if (id === '0105274') {
    if (p.length !== 9 || p[0][0] !== -158.07) return
    const ring = [a, c, p[7], p[8]]
    const w = new Wall(b, ...a, ...c)
    crossStair(w, ring, base, parts, near, access)
    for (const x of [1.64, 5.22]) twin(w, x, 3.23, 1.02, 62.35, 69.0, cream, 0xbab7b1, near, parts)
  } else {
    if (p.length !== 4 || p[0][0] !== -157.3) return
    const ring: Point[] = [c, [-158.07, -388.15], p[2], p[3]]
    const w = new Wall(b, ...ring[0], ...ring[1])
    // The two shaded openings are separate, with a wide pier in between.
    const lower = [c]
    for (const [l, r, depth] of [[3.14, 4.41, 0.47], [5.12, 7.15, 0.96]]) {
      lower.push(point(w, l, 0), point(w, l, -depth), point(w, r, -depth), point(w, r, 0))
      if (near) {
        const back = panel(w, l, r, -depth)
        const y = b.at(...point(w, l, 0))
        const trim = l < 4 ? ink : 0x827265
        back.face('flat', trim, 0, y - 0.42, back.len, 3.1, 0.032)
        if (l < 4) {
          for (let j = 0; j < 5; j++) back.ledge(0x756d65, 0.5, y + 0.6 + j * 0.26, 0.74, 0.18, 0.04, 0.069)
        } else {
          bars(back, 1, y - 0.12, 1.9, 2.44, trim)
          back.ledge(ink, 1, y + 1.11, 0.059, 2.46, 0.08, 0.155)
          w.ledge(0xcaac94, 6.13, y + 2.79, 2.17, 0.21, 0.35, 0.1)
        }
      }
    }
    shell(b, parts, [...lower, ...ring.slice(1)], base, 59.55, peach)
    shell(b, parts, ring, 59.55, 67.46, peach)
    for (const x of [1.97, 5.59]) twin(w, x, 3.17, 0.89, 60.48, 67.46, peach, 0x867466, near, parts)
    w.ledge(0xb69c87, w.len / 2, 67.56, w.len, 0.25, 1.25, 0.6)
    if (near) {
      light(w, 1.07, 57.89, 1.36, 1.01, 2, 0x836e60, 0)
      bars(w, 1.07, 57.89, 1.33, 0.97, 0x8b7a6a)
      w.ledge(0xb69c87, w.len / 2, 59.89, w.len, 0.17, 0.25, 0.11)
      for (let i = 0; i < 22; i++) w.ledge(0xac9480, 0.2 + 0.336 * i, 67.32, 0.098, 0.29, 0.33, 1.04)
    }
  }
  return recordProfile(lot, parts)
}

function twin(w: Wall, u: number, span: number, d: number, base: number, top: number,
  paint: number, trim: number, near: boolean, parts: Part[]) {
  const faces = bay(w, [[u - span / 2, 0], [u - 0.78, d], [u + 0.78, d], [u + span / 2, 0]], base, top, paint, parts)
  for (const f of faces) {
    const x = f.len / 2
    f.ledge(paint, x, base + 0.06, f.len + 0.07, 0.14, 0.16, 0.07)
    if (!near) continue
    for (const y of [base + 0.7, base + 3.95]) {
      light(f, x, y, f.len - 0.26, 1.99, 1, trim, 0.53)
      if (paint === blue) f.ledge(trim, x, y + 2.0, f.len - 0.17, 0.12, 0.16, 0.072)
    }
    f.ledge(trim, x, base + 0.19, f.len + 0.05, 0.06, 0.14, 0.08)
    if (paint === blue) f.ledge(0x61626a, x, base + 3.19, f.len + 0.04, 0.08, 0.16, 0.07)
    else f.ledge(paint, x, top - 0.02, f.len + 0.14, 0.19, 0.28, 0.13)
  }
  return faces
}

// The blue bays project above a lower rear roof. Model their two raised
// parapets independently so the crown does not raise the entire building.
function crown(f: Wall, near: boolean) {
  const mid = f.len / 2
  const pts = [[-mid, 67.68], [-0.56, 67.82], [-0.46, 68.05], [-0.18, 68.07], [0, 68.16],
    [0.18, 68.07], [0.46, 68.05], [0.56, 67.82], [mid, 67.68]]
  for (let i = 1; i < pts.length; i++) {
    const [x, y] = pts[i - 1], [u, v] = pts[i]
    const a = f.pt(mid + x, y), b = f.pt(mid + u, v)
    f.b.quad('flat', blue, f.pt(mid + x, 66.84), f.pt(mid + u, 66.84), b, a)
    if (near) f.b.rod(ink, a, b, 0.066)
  }
  if (!near) return
  for (let j = 0; j < 12; j++) {
    const pt = (i: number) => f.pt(mid + 0.18 * Math.sin(i * Math.PI / 6), 63.29 + 0.26 * Math.cos(i * Math.PI / 6), 0.18)
    f.b.rod(0x656069, pt(j), pt(j + 1), 0.047)
  }
  for (const s of [-1, 1]) f.ledge(0x60606a, mid + s * 0.64, 67.04, 0.045, 1.23, 0.074, 0.07)
}

// The stair runs across the front, then returns along the raised porch.
// The service door sits under its upper landing, separate from the garage.
function crossStair(w: Wall, ring: Point[], base: number, parts: Part[], near: boolean, access?: Access) {
  const p = (u: number, d: number) => point(w, u, -d)
  const floor = 59.36, l = 2.74, r = 6.84, toe = 3.26, top = 5.91, depth = 2.68, width = 1.21
  const shape = [ring[0], p(l, 0), p(l, depth), p(r, depth), p(r, 0), ...ring.slice(1)]
  shell(w.b, parts, shape, base, 62.32, cream)
  shell(w.b, parts, ring, 62.32, 69.0, cream)
  const landing = (a: number, b: number, from: number, to: number) => {
    const center = w.pt((a + b) / 2, floor - 1.63, -(from + to) / 2)
    w.b.box(cream, ...center, b - a, 3.26, to - from, w.yaw)
    if (access) access.colliders.push(access.walker.box(...center, b - a, 3.26, to - from, w.yaw))
  }
  landing(l, r, width, depth)
  landing(top, r, 0, width)
  const start = new Wall(w.b, ...p(top, width), ...p(top, 0))
  portalSteps(start, floor, top - toe, near, access, [width - 0.035], 0xc9c0b1)
  if (access) {
    // Close the triangular space under the cross stair. Leave the toe open.
    for (let j = 0; j < 4; j++) {
      const x = toe + 0.7 + j * 0.5, h = 0.28 + j * 0.43
      access.colliders.push(access.walker.box(...w.pt(x, 56.87 + h / 2, -width / 2), 0.5, h, width, w.yaw))
    }
  }
  if (!near) return
  overhead(w, 1.37, 2.25, enamel, ivory, 2)
  w.face('flat', ivory, 5.92, 56.73, 0.91, 2.52, 0.035)
  w.face('flat', enamel, 5.99, 56.73, 0.77, 2.43, 0.064)
  w.ledge(ink, 6.64, 57.87, 0.051, 0.11, 0.063, 0.098)
  for (const x of [1.01, 2.18]) light(w, x, 60.1, 1.06, 1.9, 1, 0xb5b2ae)
  w.ledge(0xb6ada3, 4.79, 62.32, 4.08, 0.12, depth, -depth / 2)
  const back = panel(w, 0, w.len, -depth)
  back.face('flat', 0xb4a99e, l, floor, r - l, 2.92, 0.018)
  for (const x of [3.88, 4.91, 5.94]) door(back, x, floor, 0.85, 0x4a3833, 0x453832)
  w.ledge(ink, 6.38, floor + 0.94, 0.94, 0.048, 0.048, -0.04)
  for (let i = 0; i <= 5; i++) w.ledge(ink, top + i * 0.18, floor + 0.47, 0.03, 0.94, 0.03, -0.04)
}
