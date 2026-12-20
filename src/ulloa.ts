import type { MeshLambertMaterial } from 'three'
import { panel, shrub } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { sign } from './surveyDetails'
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

// Both sides of Claremont use the same world coordinates on either side
// of the tile seam. Limit the slab joints to the open station parcels.
export function ulloaPaving(g: CanvasRenderingContext2D) {
  function concrete(ring: Point[], direction: number) {
    g.save()
    g.beginPath()
    g.moveTo(...ring[0])
    for (const point of ring.slice(1)) g.lineTo(...point)
    g.closePath()
    g.fillStyle = '#898784'
    g.fill()
    g.clip()
    g.translate(...ring[0])
    g.rotate(direction)
    g.fillStyle = '#b6b3ae'
    for (let x = -45; x < 45; x += 4.5)
      for (let z = -45; z < 45; z += 4.5)
        g.fillRect(x, z, 4.44, 4.44)
    g.restore()
  }
  concrete([
    [-5751.8, 4864.7], [-5726.8, 4866.9], [-5729.34, 4888.97], [-5738.2, 4885.2],
    [-5747.41, 4906.82], [-5767.8, 4897.3],
  ], Math.atan2(3.77, 8.86))
  concrete([
    [-5761, 4847.2], [-5775.4, 4845.8], [-5785.3, 4836.57],
    [-5774.57, 4828.56], [-5758.37, 4825.92], [-5747.8, 4825.7],
  ], Math.atan2(-2.64, 16.2))
}

export function portolaDrive(lots: Building[], visit: (at: Point, curb: Point, width: number) => void) {
  const lot = lots.find((b) => b.id === '0123127')
  if (lot?.p.length === 6 && lot.p[0][0] === -4939.93)
    visit([-4933.03, 4788.76], [-4924.48, 4794.68], 3.14)
}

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

type Materials = MeshLambertMaterial[]
type Part = { p: Point[]; base: number; top: number }

// The capture positions drift along Claremont. Locate each freestanding
// sign from its offsets to the canopy ends in two or more street views.
export function forecourtSign(w: Wall, teal: boolean) {
  const u = teal ? 17.59 : -0.84
  const v = teal ? -4.61 : -1.73
  const floor = w.b.at(...planar(w, u, v))
  const height = teal ? 3.25 : 6.8
  const span = teal ? 1.37 : 2.21
  // Price boards face across the street on the teal site and along the
  // canopy on the blue one. The back of each panel has the same lettering.
  const ends = [-1, 1].map((side) => teal
    ? planar(w, u - side * span / 2, v)
    : planar(w, u, v - side * span / 2))
  return { ends, height, span, floor }
}

function board(w: Wall, teal: boolean, parts: Part[], near: boolean, owned: Materials) {
  const { ends, floor, span, height } = forecourtSign(w, teal)
  const face = wall(w.b, ends, 0)
  const brand = teal ? 'VALERO' : 'BEACON'
  const paint = teal ? 0x00849b : 0x275286
  const bottom = floor + (teal ? 0.42 : 3.24)
  const top = floor + height, half = span / 2
  face.ledge(ivory, half, (bottom + top) / 2, span, top - bottom, 0.19)
  parts.push({ p: rectangle(face, half, 0, span, 0.19), base: bottom, top })
  for (const x of [0, span]) {
    face.ledge(ivory, x, (top + floor) / 2 - 0.17, 0.13, height + 0.36, 0.15)
    parts.push({ p: rectangle(face, x, 0, 0.13, 0.15), base: floor - 0.35, top })
  }
  if (teal) {
    for (const side of [-1, 1]) shrub(face, half + side * 0.63, 0.05, 1.07)
    parts.push({ p: rectangle(face, half, 0, 2.54, 0.91), base: floor - 0.3, top: floor + 0.97 })
  }
  for (let i = 0; i < 2; i++) {
    const f = wall(w.b, ends, i)
    f.face('flat', paint, 0.06, bottom + 0.05, span - 0.12, top - bottom - 0.1, 0.106)
    if (!near) continue
    // Show the shape of the tariff strips without inventing fuel prices.
    const band = teal ? 0.38 : 0.45
    for (let j = 0; j < 3; j++) {
      f.face('flat', ivory, 0, bottom + 0.06 + j * band, span, 0.045, 0.115)
      f.face('flat', charcoal, span * 0.57, bottom + 0.12 + j * band, span * 0.37, band - 0.09, 0.119)
    }
    const y = top - (teal ? 0.85 : 1.13)
    const ink = teal ? ivory : 0xf6b438
    for (const side of [-1, 1])
      w.b.rod(ink, f.pt(half, y, 0.15), f.pt(half + side * span * 0.31, top - 0.26, 0.15), 0.16)
    sign(f, owned, brand, '#ffffff', half, y - 0.49, span * 1.7, 0.44, 0.125)
  }
}

// Both corner roofs run along the first long edge. Lidar shows clear ground
// below the eaves. Keep the two pump islands separate at pedestrian height.
function fuel(b: Batch, lot: Building, near: boolean, top: number, owned: Materials) {
  const teal = lot.id === '0109653'
  const w = wall(b, lot.p, 0)
  const mid = w.len / 2 - (teal ? 0.46 : 0)
  const v = teal ? -3.12 : -3.2
  const width = teal ? 14.9 : 12.5,
    depth = teal ? 6.52 : 7.6
  const color = teal ? 0x007999 : 0x204380
  const parts: Part[] = [{ p: rectangle(w, mid, v, width, depth), base: top - 0.8, top }]
  board(w, teal, parts, near, owned)
  if (near) {
    const edge = wall(b, parts[0].p, teal ? 3 : 1)
    sign(edge, owned, teal ? 'VALERO' : 'BEACON', '#ffffff', 2.16, top - 0.6, 6.7, 0.59, 0.031)
    if (teal) {
      b.rod(ivory, edge.pt(3.83, top - 0.43, 0.048), edge.pt(4.58, top - 0.26, 0.048), 0.08)
      b.rod(ivory, edge.pt(4.58, top - 0.26, 0.048), edge.pt(5.55, top - 0.42, 0.048), 0.08)
    }
  }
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
      if (!teal) {
        b.rod(charcoal, w.pt(post, top - 1.92, v), w.pt(post, top - 0.78, v + sign * 1.09), 0.11)
        const x = u + sign * 1.3
        b.rod(ivory, w.pt(x, base + 0.95, v), w.pt(x, base + 0.95, v + sign * 0.51), 0.095)
        b.post(ivory, ...w.pt(x, base + 0.11, v + sign * 0.51), 0.86, 0.095)
      }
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
        const level = b.at(...planar(w, 9.77, 0))
        w.face('flat', 0x767e80, 8.4, level - 0.32, 2.74, 3.56, 0.025)
        w.ledge(ivory, 9.77, level + 3.3, 2.94, 0.14, 0.21, 0.09)
        if (near) {
          w.ledge(0x555853, 9.77, level + 1.54, 0.06, 3.39, 0.08, 0.09)
          for (const u of [8.36, 11.18])
            w.ledge(ivory, u, level + 1.54, 0.14, 3.5, 0.23, 0.08)
        }
      }
      continue
    }
    w.face('flat', teal ? 0xd5d6cc : 0xecebe5, 0, base - 2, w.len, top - base + 2)
    w.ledge(teal ? 0x00647e : 0xf4f2ed, w.len / 2, top - 0.39, w.len, 0.78, 0.32)
    if (i !== front) continue
    const lintel = top - (teal ? 0.85 : 1.15)
    const count = 2
    for (let j = 0; j < count; j++) {
      const u = w.len - 1.26 - (j + 1) * 4.4
      const floor = b.at(...planar(w, u + 2.01, 0))
      const high = lintel - floor
      w.face('flat', charcoal, u, floor - 0.56, 4.03, high + 0.56, 0.03)
      if (near) {
        for (const x of [u, u + 4.03]) {
          w.ledge(0xbcbcbc, x, lintel - high / 2 - 0.26, 0.115, high + 0.56, 0.14, 0.064)
          w.ledge(0x676665, x, floor + 0.18, 0.19, 1.41, 0.16, 0.071)
        }
        if (teal) {
          w.ledge(0x9a3e33, u + 2.02, lintel - 0.21, 3.88, 0.42, 0.16, 0.14)
        } else {
          w.ledge(0x53535a, u + 2, top - 0.44, 0.57, 0.44, 0.45, 0.22)
        }
      }
      if (j === (teal ? 0 : 1)) glazing(w, u + 0.06, floor + 0.37, 3.91, high - 0.45, 4, 4, 0x777c7c)
      if (near) w.ledge(0xf7efe0, u + 2, top - 0.5, 0.43, 0.15, 0.16, 0.4)
    }
    const office = w.len - count * 4.4 - 2.62
    const floor = b.at(...planar(w, office + 0.55, 0))
    const high = lintel - floor
    if (near) {
      w.ledge(0x939691, office + 0.55, lintel - 0.05, 1.25, 0.09, 0.13, 0.12)
      glazing(w, office + 0.08, floor + 0.41, 0.93, Math.min(high - 0.7, 1.55), 1, 1, charcoal)
      w.ledge(0x90969a, office + 0.93, floor + 1.05, 0.04, 0.34, 0.05, 0.128)
      if (!teal) w.ledge(0x555457, office - 1.2, top - 0.46, 0.48, 0.42, 0.49, 0.21)
    }
    glazing(w, 0.65, floor + 0.47, w.len - count * 4.4 - 3.45, high - 0.58, 5, 2, 0x888f90)
    w.face('flat', charcoal, office, floor - 0.23, 1.09, high + 0.23, 0.03)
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
      if (near) {
        for (let h = 2.4; h < 10; h += 2.5)
          w.face('flat', 0xd4d3cd, 0, base + h, w.len, 0.029, 0.015)
      }
      const x = w.len * 0.12
      glazing(w, x, base + 3.57, 3.42, 5.79, 1, 1, charcoal)
      for (const side of [x, x + 3.42]) w.ledge(0x573c36, side, base + 6.46, 0.14, 5.89, 0.27, 0.09)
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
      if (near) {
        for (let j = 0; j <= 5; j++) {
          const x = 0.22 + (w.len - 0.44) * j / 5
          w.ledge(charcoal, x, base + 6.25, 0.14, 8.14, 0.33, 0.15)
          b.rod(charcoal, w.pt(x, top - 1.46, 0.21), w.pt(x, top - 0.57, 1.29), 0.12)
        }
        for (const u of [2.31, 3.52, 5.16, 6.92]) shrub(w, u, 1.41, 1.54 + u / 4)
      }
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
        const floor = b.at(...planar(w, 1.92, 0))
        w.face('flat', ivory, 0.41, floor - 0.45, 3.02, 2.76, 0.022)
        glazing(w, 0.77, base + 3.26, 2.34, 1.5, 3, 1)
        if (near) {
          glazing(w, 0.55, floor + 1.74, 2.74, 0.4, 6, 1)
          for (let j = 1; j <= 3; j++)
            w.ledge(0xbebcb2, 1.92, floor + j * 0.51, 2.99, 0.029, 0.034, 0.043)
          w.ledge(ivory, 1.94, base + 3.19, 2.49, 0.15, 0.26, 0.07)
        }
      } else {
        const at = (u: number, h: number, d: number) => w.pt(u, h, d)
        const mid = w.len / 2
        // The first returns rise over the first 1.5 m of the roof and
        // fall back to the flat deck four metres in from the street.
        const ridge = at(mid, top, -1.55)
        const back = at(mid, top, -3.56)
        const left = at(-0.13, eave, 0.15), right = at(w.len + 0.13, eave, 0.15)
        b.triangle('flat', tile, left, right, ridge)
        b.triangle('flat', tile, at(w.len, eave, -4.18), at(0, eave, -4.18), back)
        for (const side of [-1, 1]) {
          const end = mid + side * (mid + 0.13)
          const a = side < 0 ? left : right
          b.quad('flat', tile, a, at(end, eave, -4.18), back, ridge)
          b.rod(tile, a, ridge, 0.1)
          const edge = at(mid + side * 1.73, eave - 0.07, 0.35)
          const peak = at(mid, eave + 0.71, 0.35)
          b.triangle('flat', color, at(mid, eave - 0.07, 0.35), edge, peak)
          b.quad('flat', tile, edge, peak, at(mid, eave + 0.71, -0.81), at(mid + side * 1.73, eave - 0.07, -0.81))
          b.rod(ivory, edge, peak, 0.115, 'matte', 'box')
        }
        w.ledge(color, mid, eave - 0.32, 3.46, 0.59, 0.38, 0.16)
        w.ledge(ivory, mid, eave - 0.61, 3.54, 0.11, 0.44, 0.16)
        for (const h of [1.07, 4.32]) glazing(w, mid - 1.56, base + h, 3.12, 1.62, 3, 1)
        w.face('flat', 0x564738, 0.16, base - 0.35, 0.98, 2.61, 0.06)
        if (near) {
          for (const h of [1.07, 4.32]) {
            w.ledge(ivory, mid, base + h - 0.05, 3.37, 0.14, 0.31, 0.08)
            for (const side of [-1, 1]) w.ledge(ivory, mid + side * 1.55, base + h + 0.79, 0.13, 1.69, 0.17, 0.08)
          }
          w.ledge(tile, mid, base + 3.4, w.len + 0.22, 0.12, 0.48, 0.21)
          w.ledge(ivory, mid, base + 3.31, w.len + 0.19, 0.09, 0.41, 0.2)
          w.ledge(0x8e7766, 0.67, base + 1.2, 0.76, 1.82, 0.05, 0.097)
          w.ledge(0xc9aa6c, 0.96, base + 1.01, 0.075, 0.16, 0.08, 0.14)
          glazing(w, w.len - 0.87, base + 4.82, 0.69, 1.09, 1, 2)
        }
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
function church(b: Batch, { p, base }: Building, near: boolean, top: number, access?: Access) {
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
      const pairs = i === 3 ? [5.83, 9.91, 13.98] : [2.64, 6.74, 10.82, 14.9]
      if (i === 3) {
        glazing(w, 2.38, base + 4.77, 1.23, 2.02, 2, 4)
        for (const x of [1.86, 3.35, 4.81]) glazing(w, x, base + 1.79, 1.22, 1.38, 2, 3)
      }
      for (const u of pairs) {
        // The sidewalk rises along 24th. Keep the paired sills clear of
        // the uphill end of each opening while holding the lintel level.
        const sill = Math.max(base + 1.24, ...[u, u + 2.22].map((x) => b.at(...planar(w, x, 0.06)) + 0.24))
        for (const x of [u, u + 1.31]) {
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
  if (near) {
    for (const u of [0.54, 1.53, 2.65, 3.58, 4.52, 5.66])
      shrub(front, u, 0.58, 0.69 + 0.19 * Math.sin(u * 5))
    for (const u of [0.53, 4.56]) glazing(front, u, base + 1.16, 1.02, 1.52, 2, 4)
    for (const [k, span] of [2.09, 1.49, 0.93, 0.39].entries())
      front.ledge(ivory, 1.62, base + 8.03 + 0.23 * k, span, 0.24, 0.14, 0.09)
  }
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
    if (near) {
      w.ledge(ivory, mid, base + 8.58, w.len + 0.11, 0.18, 0.19, 0.08)
      for (const x of [0.18, w.len - 0.18]) w.ledge(ivory, x, base + 9.85, 0.31, 3.03, 0.19, 0.06)
      for (let j = 0; j < 7; j++) w.ledge(0x3c3939, mid, base + 8.82 + 0.23 * j, 1.05, 0.055, 0.11, 0.073)
    }
    if (i > 1) continue
    glazing(w, mid - 0.29, base + 5.16, 0.58, 1.67, 1, 4, red)
    if (i === 0) {
      glazing(w, mid - 0.57, base + 1.01, 1.14, 1.38, 2, 4)
    } else {
      arch(w, mid, base + 0.33, 2.35, 3.62, 0x542e2d, 0.06)
      arch(w, mid, base + 0.34, 1.7, 3.13, red, 0.09)
      w.ledge(tile, mid, base + 4.2, w.len + 0.16, 0.17, 0.59, 0.27)
      const floor = base + 0.56
      portalSteps(panel(w, mid - 1.36, mid + 1.36, 0), floor, 1.17, near, access, [], 0x956052)
      if (near) {
        for (const x of [mid - 1.19, mid + 1.19]) {
          w.ledge(ivory, x, base + 1.55, 0.32, 2.38, 0.54, 0.21)
          w.ledge(ivory, x, base + 2.68, 0.51, 0.22, 0.62, 0.24)
        }
        w.ledge(0x662827, mid, floor + 1.38, 0.043, 2.73, 0.068, 0.123)
        for (const side of [-1, 1]) w.ledge(0xcdb88a, mid + side * 0.13, floor + 1.02, 0.05, 0.38, 0.09, 0.15)
      }
    }
  }
  return tower
}

export function ulloaBuilding(b: Batch, lot: Building, near: boolean, owned: Materials = [], access?: Access) {
  const plan = plans.get(lot.id)
  if (!plan || plan[1] !== lot.p.length || plan[0] !== lot.p[0][0]) return
  const top = lot.base + plan[2]
  const parts = [{ p: lot.p, base: lot.base - 2, top }]
  switch (lot.id) {
    case '0109653':
    case '0124804':
      return fuel(b, lot, near, top, owned)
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
      parts.push({ p: church(b, lot, near, top, access), base: lot.base - 1, top })
  }
  return parts
}
