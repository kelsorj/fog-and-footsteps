import { type Batch, type Building, type Point, Wall, roof } from './geometry'

// Survey footprints around Ulloa. Keys include the first vertex so that a
// later change of winding or origin cannot put openings on the wrong street.
const plans = new Map<string, [number, number, number]>([
  // First easting, number of edges, high point above each local datum.
  ['0109653', [-5735.44, 4, 4.94]],
  ['0124804', [-5764.97, 4, 5.16]],
  ['0019323', [-5729.34, 4, 4.38]],
  ['0102040', [-5759.14, 6, 5.24]],
  ['0020176', [-5769.94, 4, 6.22]],
  ['0005543', [-4916.84, 4, 10.93]],
  ['0123127', [-4939.93, 6, 8.32]],
  ['0026713', [-7119.65, 6, 12.26]],
])

function wall(b: Batch, p: Point[], i: number) {
  return new Wall(b, ...p[i], ...p[(i + 1) % p.length])
}

function planar(w: Wall, u: number, v: number): Point {
  const [x, , z] = w.pt(u, 0, v)
  return [x, z]
}

function rectangle(w: Wall, u: number, v: number, width: number, depth: number) {
  const l = u - width / 2,
    r = u + width / 2,
    a = v - depth / 2,
    d = v + depth / 2
  return [planar(w, l, a), planar(w, l, d), planar(w, r, d), planar(w, r, a)]
}

const ivory = 0xf0ede3,
  charcoal = 0x292e33,
  glass = 0x354d5b
function glazing(
  w: Wall,
  left: number,
  bottom: number,
  span: number,
  h: number,
  cols: number,
  rows: number,
  trim = ivory,
) {
  w.face('flat', trim, left, bottom, span, h, 0.035)
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      w.face(
        'flat',
        j === rows - 1 ? 0x496575 : glass,
        left + (i * span) / cols + 0.045,
        bottom + (j * h) / rows + 0.045,
        span / cols - 0.09,
        h / rows - 0.09,
        0.055,
      )
    }
}

// Both corner roofs run along the first long edge. Lidar shows clear ground
// below the eaves. Keep the two pump islands separate at pedestrian height.
function fuel(b: Batch, lot: Building, near: boolean, top: number) {
  const teal = lot.id === '0109653'
  const w = wall(b, lot.p, 0)
  const mid = w.len / 2 - (teal ? 0.46 : 0)
  const v = teal ? -3.12 : -3.2
  const width = teal ? 14.9 : 12.5,
    depth = teal ? 6.52 : 7.6
  const color = teal ? 0x007999 : 0x204380
  const parts = [{ p: rectangle(w, mid, v, width, depth), base: top - 0.8, top }]
  w.ledge(color, mid, top - 0.36, width, 0.72, depth, v)
  w.ledge(teal ? 0xf5c448 : 0x597bb3, mid, top - 0.66, width + 0.03, 0.09, depth + 0.03, v)
  w.ledge(0xdfdcd2, mid, top - 0.76, width - 0.14, 0.08, depth - 0.14, v)
  w.ledge(teal ? 0x646566 : 0xc9c9bf, mid, top - 0.02, width - 0.24, 0.06, depth - 0.24, v)
  for (const side of [-1, 1]) {
    const u = mid + side * (teal ? 3.9 : 3.45)
    const base = b.at(...planar(w, u, v))
    const post = u + side * 0.78
    w.ledge(ivory, post, (top + base) / 2 - 0.52, 0.36, top - base - 0.45, 0.44, v)
    w.ledge(0xaaa69b, u, base, 2.92, 0.3, 1.14, v)
    w.ledge(color, u, base + 0.6, 1.04, 0.93, 0.68, v)
    w.ledge(ivory, u, base + 1.44, 1.04, 0.86, 0.64, v)
    w.ledge(color, u, base + 1.96, 1.22, 0.23, 0.74, v)
    parts.push({ p: rectangle(w, u, v, 2.92, 1.14), base: base - 0.3, top: base + 2.08 })
    parts.push({ p: rectangle(w, post, v, 0.36, 0.44), base: base - 0.3, top: top - 0.8 })
    if (!near) continue
    for (const sign of [-1, 1]) {
      w.ledge(charcoal, u, base + 1.41, 0.7, 0.53, 0.05, v + sign * 0.33)
      w.ledge(0xa9b8bc, u, base + 1.48, 0.43, 0.2, 0.05, v + sign * 0.36)
      w.ledge(0xfff4d7, u, top - 0.82, 0.78, 0.05, 0.43, v + sign * 1.91)
      const a = u + sign * 0.53
      const hose = w.pt(a + sign * 0.14, base + 0.47, v)
      b.rod(charcoal, w.pt(a, base + 1.86, v), hose, 0.048)
      b.rod(charcoal, hose, w.pt(a, base + 1.12, v - 0.27), 0.048)
      b.post(color, ...w.pt(u + sign * 1.3, base + 0.11, v), 0.86, 0.13)
    }
  }
  return parts
}

function service(b: Batch, lot: Building, near: boolean, top: number) {
  const teal = lot.id === '0019323'
  const { p, base } = lot
  const front = teal ? 1 : lot.id === '0102040' ? 4 : 3
  roof(b, p, top - 0.16, 0x8f918c)
  for (let i = 0; i < p.length; i++) {
    const w = wall(b, p, i)
    // On the north corner the office and two lift doors occupy the short
    // Claremont wing. The long wall parallel to Ulloa is largely blank.
    if (lot.id === '0020176') {
      w.face('flat', 0xd4c4ae, 0, base - 2, w.len, top - base + 2)
      if (i === front) {
        if (near) for (let y = base; y < top; y += 0.26) w.face('flat', 0xbdaa92, 0, y, w.len, 0.021, 0.016)
        w.face('flat', 0x807e76, 8.4, base - 0.4, 2.74, 3.68, 0.025)
        w.ledge(ivory, 9.77, base + 3.3, 2.94, 0.14, 0.21, 0.09)
      }
      continue
    }
    w.face('flat', teal ? 0xd5d6cc : 0xecebe5, 0, base - 2, w.len, top - base + 2)
    w.ledge(teal ? 0x00647e : 0xf4f2ed, w.len / 2, top - 0.39, w.len, 0.78, 0.32)
    if (i !== front) continue
    const floor = Math.max(base - 0.2, b.at(...planar(w, w.len / 2, 0)))
    const high = top - floor - 0.88
    const count = 2
    for (let j = 0; j < count; j++) {
      const u = w.len - 1.26 - (j + 1) * 4.4
      w.face('flat', charcoal, u, floor - 0.5, 4.03, high + 0.5, 0.03)
      if (j === (teal ? 0 : 1)) glazing(w, u + 0.06, floor + 0.37, 3.91, high - 0.45, 4, 4, 0x777c7c)
      if (near) w.ledge(0xf7efe0, u + 2, top - 0.5, 0.54, 0.15, 0.16, 0.22)
    }
    glazing(w, 0.65, floor + 0.47, w.len - count * 4.4 - 3.45, high - 0.58, 5, 2, 0x888f90)
    w.face('flat', charcoal, w.len - count * 4.4 - 2.62, floor - 0.23, 1.09, high + 0.23, 0.05)
  }
}

// Portola. Only the side facing the court has a full curtain wall.
function hall(b: Batch, { p, base }: Building, near: boolean, top: number) {
  roof(b, p, top - 0.15, 0xa09f9a)
  for (let i = 0; i < p.length; i++) {
    const w = wall(b, p, i)
    w.face('flat', 0xecebe5, 0, base - 2, w.len, top - base + 2)
    w.ledge(ivory, w.len / 2, top - 0.1, w.len, 0.2, 0.22)
    if (i === 3) {
      const x = w.len * 0.12
      glazing(w, x, base + 3.57, 3.42, 5.79, 1, 1, charcoal)
      w.ledge(charcoal, x + 2.14, base + 6.46, 0.18, 5.74, 0.14, 0.1)
      w.ledge(charcoal, x + 1.71, base + 8.11, 3.4, 0.21, 0.14, 0.1)
      if (near)
        for (let u = 0.72; u < w.len - 0.5; u += 0.86) {
          const ground = b.at(...planar(w, u, 0.72))
          b.solid('crown', 0x45512e, ...w.pt(u, ground + 0.48, 0.72), 1.52, 1.26, 1.35, u)
        }
    } else if (i === 0) {
      w.face('flat', 0x393e40, 0.14, base - 0.68, w.len - 0.28, 10.9, 0.01)
      glazing(w, 0.22, base + 2.2, w.len - 0.44, 7.6, 15, 5, 0x292f34)
      w.ledge(0x4b5358, w.len / 2, top - 0.48, w.len, 0.28, 1.61, 0.64)
    } else if (near) {
      for (let h = 2.4; h < 10; h += 2.5) w.face('flat', 0xd1cfc6, 0, base + h, w.len, 0.035, 0.015)
    }
  }
}

function house(b: Batch, { p, base }: Building, near: boolean, top: number) {
  const color = 0xb7aa99,
    tile = 0x716c64
  const eave = base + 6.79,
    lower = base + 5.84
  const divider = planar(wall(b, p, 0), 3.96, 0)
  const main = [divider, p[1], p[2], p[3], p[4]]
  const garage = [p[0], divider, p[4], p[5]]
  for (const ring of [main, garage]) {
    const h = ring === main ? eave : lower
    roof(b, ring, h, tile)
    for (let i = 0; i < ring.length; i++) {
      const w = wall(b, ring, i)
      w.face('flat', color, 0, base - 1.7, w.len, h - base + 1.7)
      if (i !== 2) continue
      w.ledge(ivory, w.len / 2, h - 0.07, w.len + 0.22, 0.15, 0.3)
      if (ring === garage) {
        w.face('flat', ivory, 0.41, base - 0.45, 3.02, 2.82, 0.022)
        glazing(w, 0.77, base + 3.26, 2.34, 1.5, 3, 1)
        if (near) glazing(w, 0.55, base + 1.74, 2.74, 0.4, 6, 1)
      } else {
        const at = (u: number, h: number, d: number) => w.pt(u, h, d)
        const mid = w.len / 2
        b.triangle('flat', color, at(0, eave, 0), at(w.len, eave, 0), at(mid, top, 0))
        b.triangle('flat', color, at(w.len, eave, -4), at(0, eave, -4), at(mid, top, -4))
        for (const side of [-1, 1]) {
          const end = mid + side * (mid + 0.17)
          const a = at(end, eave, 0.18),
            d = at(end, eave, -4)
          const high = at(mid, top, 0.18),
            back = at(mid, top, -4)
          if (side > 0) b.quad('flat', tile, high, a, d, back)
          else b.quad('flat', tile, a, high, back, d)
          b.rod(ivory, a, high, 0.17, 'matte', 'box')
        }
        for (const h of [1.07, 4.32]) glazing(w, mid - 1.56, base + h, 3.12, 1.62, 3, 1)
        w.face('flat', 0x665248, 0.16, base - 0.35, 0.98, 2.61, 0.06)
        if (near)
          for (let u = 1.65; u < w.len; u += 0.71)
            b.solid('crown', 0x667835, ...w.pt(u, b.at(...planar(w, u, 0.66)) + 0.36, 0.66), 1.12, 0.91, 1.05, u)
      }
    }
  }
}

function arch(w: Wall, u: number, y: number, width: number, height: number, color: number, out: number) {
  const r = width / 2,
    h = y + height - r
  w.face('flat', color, u - r, y, width, h - y, out)
  const edge = (a: number) => w.pt(u + r * Math.cos(a), h + r * Math.sin(a), out)
  for (let i = 0; i < 12; i++)
    w.b.triangle('flat', color, w.pt(u, h, out), edge((i * Math.PI) / 12), edge(((i + 1) * Math.PI) / 12))
}

// 24th Avenue. The short square bell tower rises above the west end of
// the gable. Roof heights follow the two separate lidar profiles.
function church(b: Batch, { p, base }: Building, near: boolean, top: number) {
  const front = wall(b, p, 0),
    eave = base + 8.08,
    high = base + 10.16
  const blue = 0x8996ad,
    red = 0xa1372c,
    tile = 0x934639
  for (let i = 0; i < p.length; i++) {
    const w = wall(b, p, i)
    w.face('flat', blue, 0, base - 2, w.len, eave - base + 2)
    if (i === 3 || i === 1) {
      w.ledge(tile, w.len / 2, eave, w.len, 0.17, 0.28)
      for (let u = 2.74; u < w.len - 3.2; u += 3.02) {
        // The sidewalk rises along 24th. Keep the paired sills clear of
        // the uphill end of each opening while holding the lintel level.
        const sill = Math.max(base + 1.24, ...[u, u + 1.87].map((x) => b.at(...planar(w, x, 0.06)) + 0.24))
        for (const x of [u, u + 0.96]) {
          glazing(w, x, base + 4.22, 0.91, 2.48, 2, near ? 6 : 2)
          if (sill < base + 2.18) glazing(w, x, sill, 0.91, base + 2.62 - sill, 2, near ? 4 : 1)
        }
      }
    }
  }
  const ridge = (v: number) => front.pt(1.62, high, v)
  const left = (v: number) => front.pt(-3.58, eave, v)
  const right = (v: number) => front.pt(6.86, eave, v)
  b.triangle('flat', blue, left(0), right(0), ridge(0))
  b.triangle('flat', blue, right(-19.1), left(-19.1), ridge(-19.1))
  b.quad('flat', tile, left(0.18), ridge(0.18), ridge(-19.36), left(-19.36))
  b.quad('flat', tile, ridge(0.18), right(0.18), right(-19.36), ridge(-19.36))
  b.rod(tile, ridge(0.18), ridge(-19.36), 0.2)
  for (const x of [0.6, 1.69, 4.53]) glazing(front, x, base + 4, 0.92, 2.48, 2, 5)
  const tower = rectangle(front, -1.61, -0.91, 3.25, 3.12)
  const peak = front.pt(-1.61, top, -0.91)
  for (let i = 0; i < tower.length; i++) {
    const w = wall(b, tower, i),
      mid = w.len / 2
    w.face('flat', ivory, 0, base - 1, w.len, top - base + 0.2)
    w.ledge(red, mid, top - 0.84, w.len + 0.17, 0.17, 0.2)
    b.triangle('flat', tile, w.pt(0, top - 0.8), w.pt(w.len, top - 0.8), peak)
    arch(w, mid, base + 8.73, 1.44, 2.31, red, 0.03)
    arch(w, mid, base + 8.73, 1.12, 2.12, charcoal, 0.046)
    if (i > 1) continue
    glazing(w, mid - 0.29, base + 5.16, 0.58, 1.67, 1, 4, red)
    if (i === 0) {
      glazing(w, mid - 0.57, base + 1.01, 1.14, 1.38, 2, 4)
    } else {
      arch(w, mid, base + 0.33, 2.35, 3.62, 0x542e2d, 0.06)
      arch(w, mid, base + 0.34, 1.7, 3.13, red, 0.09)
      w.ledge(tile, mid, base + 4.2, w.len + 0.16, 0.17, 0.59, 0.27)
      if (near)
        for (let j = 0; j < 3; j++)
          w.ledge(0x956c60, mid, base + j * 0.14 - 0.08, 2.72, 0.39, 0.38, 0.95 - j * 0.36)
    }
  }
  return tower
}

export function ulloaBuilding(b: Batch, lot: Building, near: boolean) {
  const plan = plans.get(lot.id)
  if (!plan || plan[1] !== lot.p.length || plan[0] !== lot.p[0][0]) return
  const top = lot.base + plan[2]
  const parts = [{ p: lot.p, base: lot.base - 2, top }]
  switch (lot.id) {
    case '0109653':
    case '0124804':
      return fuel(b, lot, near, top)
    case '0019323':
    case '0102040':
    case '0020176':
      service(b, lot, near, top)
      break
    case '0005543':
      hall(b, lot, near, top)
      break
    case '0123127':
      house(b, lot, near, top)
      break
    case '0026713':
      parts.push({ p: church(b, lot, near, top), base: lot.base - 1, top })
  }
  return parts
}
