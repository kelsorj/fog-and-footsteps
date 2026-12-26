import { type Batch, type Building, Wall } from './geometry'
import { type Part, point, shell, volume } from './houseDetails'
import { recordProfile } from './surveyLevels'

const grey = 0x959aa3, base = 0x686b72, shade = 0x484e55, trim = 0xb8bbc2
const red = 0x852831, enamel = 0x9c3742, glass = 0x343940

function arch(w: Wall, x: number, radius: number, spring: number, color: number, out: number, steps: number) {
  const p = (j: number) => w.pt(x + radius * Math.cos(j * Math.PI / steps),
    spring + radius * Math.sin(j * Math.PI / steps), out)
  for (let j = 0; j < steps; j++) w.b.triangle('flat', color, w.pt(x, spring, out), p(j), p(j + 1))
}

function windowBay(w: Wall, x: number, width: number, door: boolean, near: boolean, pale: boolean) {
  const sill = door ? 5.58 : 7.84, r = width / 2, spring = 12.22
  const frame = door ? shade : red
  if (!near) {
    w.face('flat', frame, x - r, sill, width, spring - sill, 0.075)
    w.face('flat', glass, x - r + 0.15, sill + 0.29, width - 0.3, spring - sill - 0.29, 0.09)
    arch(w, x, r, spring, frame, 0.076, 5)
    return
  }
  const n = 14
  if (door) {
    const main = width > 2.56
    const edge = main ? trim : red
    arch(w, x, r + 0.26, spring, edge, 0.08, n)
    arch(w, x, r, spring, glass, 0.112, n)
    w.face('flat', edge, x - r - 0.26, sill, width + 0.52, spring - sill, 0.077)
    w.face('flat', 0x282629, x - r, sill, width, spring - sill, 0.09)
    for (const y of [10.02, 12.16]) w.ledge(frame, x, y, width, 0.16, 0.16, 0.12)
    for (const dx of [-0.71, 0, 0.71]) {
      w.face('flat', frame, x + dx - 0.045, 10.03, 0.09, 3, 0.132)
      w.face('flat', 0x434247, x + dx - 0.31, 7.14, 0.62, 2.52, 0.103)
    }
    for (const dx of [-0.12, 0.12]) w.ledge(0xc6ab76, x + dx, 7.92, 0.045, 0.53, 0.072, 0.15)
    return
  }
  w.face('flat', frame, x - r, sill, width, spring - sill, 0.075)
  arch(w, x, r, spring, frame, 0.076, n)
  w.face('flat', glass, x - r + 0.14, sill + 0.29, width - 0.28, spring - sill - 0.29, 0.082)
  arch(w, x, r - 0.14, spring, glass, 0.085, n)
  if (pale) w.face('flat', 0xb7b3a6, x - r + 0.15, 9.04, width - 0.3, 2.17, 0.093)
  for (const dir of [-1, 1]) {
    w.face('flat', frame, x + dir * r * 0.34 - 0.057, sill, 0.114, spring - sill + r * 0.9, 0.113)
    w.ledge(trim, x + dir * (r + 0.12), 10.98, 0.16, 6.92, 0.17, 0.144)
  }
  for (const y of [9, 11.18, 12.15]) w.face('flat', frame, x - r, y, width, 0.115, 0.12)
  if (pale) w.ledge(base, x, 11.68, width, 0.74, 0.13, 0.114)
  if (!door) w.ledge(trim, x, sill - 0.08, width + 0.18, 0.14, 0.24, 0.15)
}

function elevation(w: Wall, count: number, side: number, near: boolean) {
  const end = 2.67, step = (w.len - 2 * end) / count
  w.face('flat', base, 0, 5.18, w.len, 2.52, 0.028)
  w.ledge(shade, w.len / 2, 14.98, w.len, 0.38, 0.32, 0.102)
  w.ledge(trim, w.len / 2, 15.29, w.len, 0.2, 0.38, 0.115)
  w.ledge(grey, w.len / 2, 16.37, w.len, 0.24, 0.36, 0.1)
  for (let i = 0; i < count; i++) {
    const mid = end + step * (i + 0.5)
    const entrance = side === 0 && i === 2
    const door = entrance || (side === 2 && i === 4)
    w.face('flat', base, mid - step * 0.42, 7.7, step * 0.84, 6.81, 0.046)
    windowBay(w, mid, step * 0.655, door, near, !door && (side !== 3 || i % 4 <= 1))
    if (near && entrance) {
      w.ledge(trim, mid, 14.63, step + 1.34, 0.33, 0.76, 0.16)
      for (const sign of [-1, 1]) w.ledge(trim, mid + sign * 1.54, 10.44, 0.43, 8.05, 0.52, 0.15)
    }
    if (near && i > 0) {
      const u = mid - step / 2
      w.ledge(grey, u, 11.03, 0.79, 6.96, 0.26, 0.1)
      diamond(w, u, 15.58, 0.3)
    }
  }
  for (const x of [end / 2, w.len - end / 2]) {
    w.ledge(0x858a94, x, 11.6, end + 0.16, 10.66, 0.56, 0.14)
    w.face('flat', enamel, x - 0.99, 14.67, 1.98, 1.35, 0.44)
    diamond(w, x, 13.31, 0.54)
    if (near) {
      for (const dx of [-0.69, 0.69]) diamond(w, x + dx, 14.74, 0.3)
      w.ledge(grey, x, 17.04, 2.08, 0.26, 0.5, 0.13)
    }
  }
}

function diamond(w: Wall, x: number, y: number, r: number) {
  w.b.quad('flat', enamel, w.pt(x, y - r, 0.46), w.pt(x + r, y, 0.46),
    w.pt(x, y + r, 0.46), w.pt(x - r, y, 0.46))
}

// Second, Stanford and Townsend, August 2025. The survey places the
// cornice below the inset roof, with a raised central strip over the hall.
export function townsendArches(b: Batch, lot: Building, near: boolean) {
  const p = lot.p
  if (lot.id !== '0002333' || p.length !== 4 || p[0][0] !== 1403.75 || p[0][1] !== 1506.84) return
  const parts: Part[] = []
  shell(b, parts, p, 5.15, 16.72, grey)
  for (const i of [0, 2, 3]) elevation(new Wall(b, ...p[i], ...p[(i + 1) % 4]), i === 3 ? 11 : 5, i, near)
  const w = new Wall(b, ...p[3], ...p[0])
  shell(b, parts, volume(w, 24, -12.68, 43.8, 20.92, 16.7, 18.31).p, 16.7, 18.31, 0x746e60, 0x968e7b)
  shell(b, parts, volume(w, 24, -12.68, 30, 5.4, 18.3, 20.48).p, 18.3, 20.48, 0x626469, 0xaaa99d)
  for (const i of [0, 2, 3]) {
    const edge = new Wall(b, ...p[i], ...p[(i + 1) % 4])
    const corner = (x: number, back: boolean) => edge.pt(x, back ? 18.33 : 16.69, back ? -2.24 : -0.45)
    b.quad('flat', 0x857961, corner(0.42, false), corner(edge.len - 0.42, false),
      corner(edge.len - 2.19, true), corner(2.19, true))
    if (near) for (let u = 2.3; u < edge.len - 2.25; u += 1.04) {
      b.quad('flat', 0xe0cb94, corner(u, false), corner(u + 0.12, false),
        corner(u + 0.12, true), corner(u, true))
    }
  }
  if (near) {
    for (const h of [18.57, 19.12]) w.ledge(shade, 24, h, 41, 0.044, 0.045, -2.52)
    for (let u = 3.5; u < 45; u += 2.05) w.ledge(shade, u, 18.7, 0.05, 0.9, 0.05, -2.52)
    for (const u of [11, 26, 39]) w.ledge(0x94928b, u, 19.2, 0.85, 1.92, 0.88, -6)
  }
  const lane = new Wall(b, ...p[1], ...point(new Wall(b, ...p[0], ...p[1]), 30.1, 0))
  parts.push(volume(lane, lane.len / 2, -0.3, lane.len, 0.1, 6.38, 10.42))
  for (const y of [6.7, 10.15]) lane.ledge(red, lane.len / 2, y, lane.len, 0.13, 0.16, -0.3)
  const bars = near ? 30 : 8
  for (let i = 0; i <= bars; i++) lane.face('flat', red, i * lane.len / bars, 6.35, 0.064, 4.07, -0.3)
  return recordProfile(lot, parts)
}
