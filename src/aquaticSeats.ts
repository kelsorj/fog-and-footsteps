import type { Batch, Point, V } from './geometry'

// Aquatic Park Cultural Landscape Report, East and West Bleachers.
// Paired seaward and landward controls follow OSM ways 854408798–800.
// Keep the break between the center and east banks clear for the walkway.
type Section = [Point, Point]
const west: Section[] = [
  [[-1096.98, -1806.48], [-1099.14, -1802.84]],
  [[-1083.89, -1801.21], [-1087.9, -1797.21]],
  [[-1066.88, -1796.72], [-1073.18, -1789.83]],
]
const center: Section[] = [
  [[-994.59, -1799.93], [-985.76, -1785.91]],
  [[-972.65, -1809.29], [-968.24, -1793.06]],
  [[-957.96, -1816.3], [-950.88, -1801.13]],
]
const east: Section[] = [
  [[-953.84, -1818.56], [-946.4, -1803.32]],
  [[-913.92, -1837.31], [-906.69, -1822.24]],
]

function mix(a: Point, b: Point, t: number): Point {
  return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]
}

function bank(b: Batch, controls: Section[], rows: number, near: boolean) {
  const concrete = 0xcec8b9, riser = 0x999489, rail = 0x525c59
  // Sample each shared corner once. The terrain slopes along the seating
  // as well as up the aisles, especially on the shorter western bank.
  function section(a: Section, d: Section, t: number) {
    const front = mix(a[0], d[0], t), back = mix(a[1], d[1], t)
    let height = b.at(...front)
    const edge: V[] = []
    for (let j = 0; j <= rows; j++) {
      const [x, z] = mix(front, back, j / rows)
      height = Math.max(height + (j ? 0.21 : 0), b.at(x, z) + 0.07)
      edge.push([x, height, z])
    }
    return edge
  }
  const lift = ([x, y, z]: V, h: number): V => [x, y + h, z]
  for (let i = 1; i < controls.length; i++) {
    const a = controls[i - 1], d = controls[i]
    const length = Math.hypot(a[0][0] - d[0][0], a[0][1] - d[0][1])
    const spans = Math.ceil(length / 5)
    let left = section(a, d, 0)
    for (let s = 1; s <= spans; s++) {
      const right = section(a, d, s / spans)
      for (let j = 0; j < rows; j++) {
        const l = left[j], r = right[j], lb = left[j + 1], rb = right[j + 1]
        const lt: V = [l[0], lb[1], l[2]], rt: V = [r[0], rb[1], r[2]]
        b.quad('flat', j % 3 === 1 ? 0xc7c1b4 : concrete, lt, lb, rb, rt)
        b.quad('flat', riser, lt, rt, lift(r, -0.6), lift(l, -0.6))
        if (i === 1 && s === 1)
          b.quad('flat', riser, lt, lift(l, -0.6), lift(lb, -0.6), lb)
        if (i === controls.length - 1 && s === spans)
          b.quad('flat', riser, rt, rb, lift(rb, -0.6), lift(r, -0.6))
      }
      const l = left[rows], r = right[rows]
      b.quad('flat', riser, r, l, lift(l, -0.65), lift(r, -0.65))
      if (near) {
        for (const h of [0.53, 1.02]) b.rod(rail, lift(l, h), lift(r, h), 0.055)
        const mid: V = [(l[0] + r[0]) / 2, (l[1] + r[1]) / 2, (l[2] + r[2]) / 2]
        for (const p of [l, mid])
          b.rod(rail, p, lift(p, 1.02), 0.065)
        if (i === controls.length - 1 && s === spans) b.rod(rail, r, lift(r, 1.02), 0.065)
      }
      left = right
    }
  }
}

export function aquaticSeats(b: Batch, key: string, near: boolean) {
  if (key === '-5_-8') bank(b, west, 4, near)
  if (key === '-4_-8') {
    bank(b, center, 11, near)
    bank(b, east, 11, near)
  }
}
