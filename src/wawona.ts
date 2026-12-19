import { type Batch, type Building, type Point, Wall } from './geometry'

// The two neighboring Wawona cottages share a plan, but have different
// rear setbacks, roof pitches, porch trim, doors and window patterns.
export function wawonaCottage(b: Batch, lot: Building, near: boolean) {
  const { id, p, base } = lot
  const blue = id === '0092690'
  if (!(blue && p[0][0] === -6272.34) && !(id === '0064854' && p[0][0] === -6262.07)) return
  const front = p.length - 2
  const w = new Wall(b, ...p[front], ...p[front + 1])
  const len = w.len
  const mid = len / 2
  const stucco = blue ? 0x8b93a2 : 0xa8a39a
  const shingle = blue ? 0x6e6865 : 0x66625a
  const trim = 0xedeae1
  const peak = base + (blue ? 7.16 : 6.72)
  const depth = blue ? 3.95 : 4.42
  const pitch = blue ? 0.62 : 0.55
  const height = (v: number) => peak - Math.abs(v - depth) * pitch
  const coords = (u: number, out: number): Point => {
    const [x, , z] = w.pt(u, 0, out)
    return [x, z]
  }
  const parts = [{ p, base: base - 2, top: peak }]
  const local = p.map(([x, z]) => [(x - w.x) * w.dx + (z - w.z) * w.dz, (x - w.x) * w.dz - (z - w.z) * w.dx])
  const edge = (u: number, v: number) => w.pt(u, height(v), -v)
  // Split both gable ends at the ridge. Follow each step in the rear wall
  // with a separate piece of the back slope, leaving the side yards clear.
  b.quad('flat', shingle, edge(-0.13, -0.28), edge(len + 0.13, -0.28), edge(len + 0.13, depth), edge(-0.13, depth))
  for (let i = 0; i < p.length; i++) {
    const [u, v] = local[i]
    const [r, s] = local[(i + 1) % p.length]
    const wall = (a: number, t: number, d: number, h: number) =>
      b.quad('flat', stucco, w.pt(a, base - 2, -t), w.pt(d, base - 2, -h), edge(d, h), edge(a, t))
    if (i === front - 1 || i === front + 1) {
      const ridge = i === front - 1 ? 0 : len
      wall(u, v, ridge, depth)
      wall(ridge, depth, r, s)
    } else {
      wall(u, v, r, s)
      if (i < front && u - r > 1) {
        b.quad('flat', shingle, edge(r, depth), edge(u, depth), edge(u, v), edge(r, s))
      }
    }
  }
  w.ledge(trim, mid, height(-0.28), len + 0.28, 0.16, 0.16, 0.28)
  const stack = blue ? 1.15 : 2.5
  w.ledge(stucco, stack, peak, 0.72, 2.1, 0.59, -depth + (blue ? 1.1 : 0.35))
  w.ledge(0x555047, stack, peak + 1.09, 0.8, 0.1, 0.66, -depth + (blue ? 1.1 : 0.35))

  // Low three-light shed dormer rising through the street-facing slope.
  const v = blue ? 1.14 : 1.02
  const top = height(v) + 0.93
  const width = blue ? 4.46 : 5.02
  const l = mid - width / 2, r = mid + width / 2
  w.face('flat', stucco, l, height(v), width, 0.93, -v)
  b.triangle('flat', stucco, edge(l, v), w.pt(l, top, -v), edge(l, depth))
  b.triangle('flat', stucco, edge(r, v), edge(r, depth), w.pt(r, top, -v))
  b.quad('flat', shingle, w.pt(l, top, -v), w.pt(r, top, -v), edge(r, depth), edge(l, depth))
  w.ledge(trim, mid, top, width + 0.31, 0.12, 0.35, -v + 0.1)
  if (!near) return parts

  const glass = (u: number, y: number, span: number, h: number, out = 0) => {
    w.face('flat', trim, u - span / 2, y, span, h, out + 0.04)
    w.face('flat', 0x35424b, u - span / 2 + 0.09, y + 0.1, span - 0.18, h - 0.2, out + 0.055)
  }
  for (const i of [-1, 0, 1]) glass(mid + i * width * 0.277, top - 0.78, width * 0.24, 0.62, -v)
  const floor = base + (blue ? 1.54 : 1.31)
  if (!blue) {
    const side = new Wall(b, ...p[front + 1], ...p[0])
    for (const [u, y] of [[1.25, 2.05], [4.05, 2.05], [5.55, 2.05], [7.2, 2.05], [5.55, 4.5]]) {
      side.face('flat', trim, u - 0.52, base + y, 1.04, 1.13, 0.025)
      side.face('flat', 0x38454a, u - 0.44, base + y + 0.08, 0.88, 0.97, 0.04)
      side.ledge(trim, u, base + y, 1.15, 0.085, 0.17, 0.06)
    }
  }
  for (const side of [-1, 1]) {
    const u = mid + side * 3.7
    const tall = !blue
    const sill = floor + (tall ? 0.03 : 0.65)
    const h = tall ? 2.21 : 1.65
    const wide = blue && side < 0
    const span = wide ? 3.05 : 2.14
    glass(u, sill, span, h)
    w.ledge(trim, u, sill, span + 0.18, 0.1, 0.24, 0.08)
    for (const du of (wide ? [-1, 1] : [0])) w.ledge(trim, u + du, sill + h / 2, 0.1, h, 0.095, 0.07)
    for (const pos of [-1, 1]) {
      const center = u + pos * span / 4
      for (let j = 1; j <= (tall ? 4 : 2); j++) {
        const y = sill + (tall ? j * h / 5 : h - j * 0.32)
        w.ledge(trim, wide ? u + pos * 1.23 : center, y, wide ? 0.45 : span / 2, 0.035, 0.06, 0.07)
      }
      if (!wide) w.ledge(trim, center, sill + h * (tall ? 0.5 : 0.8), 0.035, h * (tall ? 1 : 0.4), 0.06, 0.07)
    }
  }
  const door = blue ? 0x8c3432 : trim
  w.face('flat', trim, mid - 0.87, floor, 1.74, 2.47, 0.032)
  w.face('flat', door, mid - 0.54, floor, 1.08, 2.27, 0.06)
  if (blue) w.face('flat', 0x452d29, mid - 0.42, floor + 1.62, 0.84, 0.54, 0.08)
  else for (const x of [-0.61, -0.2, 0.2, 0.61]) w.face('flat', 0x303639, mid + x - 0.15, floor + 0.9, 0.3, 1.21, 0.09)
  w.ledge(0xa9976d, mid + 0.4, floor + 1, 0.08, 0.17, 0.09, 0.11)

  const h = floor + 2.63
  for (const du of [-1.12, 1.12]) {
    w.ledge(trim, mid + du, floor + 1.29, 0.2, 2.65, 0.2, 1.03)
    w.ledge(trim, mid + du, h - 0.15, 0.31, 0.22, 0.31, 1.03)
  }
  w.ledge(trim, mid, h, 3.08, 0.18, 0.17, 1.03)
  for (let i = -3; i <= 3; i++) w.ledge(trim, mid + i * 0.45, h + 0.15, 0.115, 0.14, 1.55, 0.72)
  const rise = floor - b.at(...coords(mid, 2.5))
  const steps = Math.max(1, Math.round(rise / 0.18))
  for (let i = 0; i < steps; i++) {
    const d = i ? 0.31 : 1.25
    w.ledge(0xa05443, mid, floor - i * rise / steps - 0.6, 2.24, 1.2, d, 1.25 + 0.31 * i - d / 2)
  }
  const d = 1.25 + 0.31 * (steps - 1)
  const step = (side: number, out: number) => coords(mid + side * 1.12, out)
  parts.push({ p: [step(-1, 0), step(-1, d), step(1, d), step(1, 0)], base: base - 1, top: floor })
  // Short planting beds flank the steps, leaving the driveway open.
  for (let i = 0; i < 13; i++) {
    const u = mid + (i - 6) * 0.88
    if (Math.abs(mid - u) < 1.6) continue
    const out = 0.7 + (i % 3) * 0.4
    const y = b.at(...coords(u, out))
    const size = (blue ? 0.51 : 0.82) + (i % 4) * 0.095
    b.solid('crown', [0x61723b, 0x617758, 0x4d602e][i % 3], ...w.pt(u, y + size * 0.28, out), 1, size, 1, i)
  }
  if (!blue) {
    for (let i = 0; i < 6; i++) {
      const u = mid - 1.2 + Math.max(i - 3, 0) * 0.57
      const y = h + 0.25 + Math.min(i - 3, 0) * 0.79
      b.solid('crown', i % 2 ? 0x42572a : 0x60783d, ...w.pt(u, y, 1.14), 0.85, 1.02, 0.82, i)
    }
  }
  return parts
}
