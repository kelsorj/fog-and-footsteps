import { Wall, contains, type Batch, type Building, type Point } from './geometry'
import { point, shell, shrub, volume, type Part } from './houseDetails'
import type { MeshLambertMaterial } from 'three'
import { artwork } from './waterfrontGeometry'
import { urbanTrees } from './trees'
import { recordProfile } from './surveyLevels'

// This hillside block spans three street levels. Heights here are absolute
// 2023 USGS returns, including the exposed decks on both sides of the tower.
const cement = 0xd3d2c9,
  interior = 0x22262c,
  pitch = 3.1
function side(b: Batch, p: Point[], i: number) {
  return new Wall(b, ...p[i], ...p[(i + 1) % p.length])
}

// Short strips follow the grade down to the garden and along Hillway.
function strip(w: Wall, left: number, right: number, start: number, end: number, color: number) {
  const vertex = (u: number, d: number) => w.pt(u, w.b.at(...point(w, u, d)) + 0.055, d)
  for (let u = left; u < right; u += 1.5)
    for (let d = start; d < end; d += 1.5) {
      const r = Math.min(right, u + 1.5),
        e = Math.min(end, d + 1.5)
      w.b.quad('flat', color, vertex(u, d), vertex(u, e), vertex(r, e), vertex(r, d))
    }
}

function trees(w: Wall, size: number, places: Point[]) {
  urbanTrees(
    w.b,
    places.map(([u, d]) => point(w, u, d)),
    size,
  )
}

function arcade(w: Wall, top: number, near: boolean) {
  const n = Math.max(1, Math.round(w.len / 5.48)),
    step = w.len / n
  const low = Math.min(...[0, w.len / 2, w.len].map((u) => w.b.at(...point(w, u, 0)))) - 1.2
  for (let i = 0; i <= n; i++) w.b.post(cement, ...w.pt(i * step, low, 0.16), top + 1.2 - low, 0.77)
  for (let y = top; y > low - pitch; y -= pitch) {
    w.ledge(cement, w.len / 2, y + 0.51, w.len, 1.38, 0.35, 0.13)
    if (!near) continue
    // Shallow arch cast into the underside of each concrete spandrel.
    for (let i = 0; i < n; i++) {
      const pos = (j: number) => w.pt((i + j / 8) * step, y - 0.19 - 0.4 * (j / 4 - 1) ** 2, 0.29)
      for (let j = 0; j < 8; j++) {
        const a = pos(j),
          c = pos(j + 1)
        w.b.quad(
          'flat',
          cement,
          a,
          c,
          w.pt((i + (j + 1) / 8) * step, y - 0.12, 0.29),
          w.pt((i + j / 8) * step, y - 0.12, 0.29),
        )
        w.b.quad(
          'flat',
          0x797876,
          w.pt((i + j / 8) * step, a[1], 0),
          w.pt((i + (j + 1) / 8) * step, c[1], 0),
          c,
          a,
        )
      }
    }
  }
}

// Follow the ramp edge in distance order, so the parapets meet across
// every facet, including the wrap past vertex zero on Carl.
function winding(b: Batch, ring: Point[], base: number, drop: number, parts: Part[]) {
  const curve: Point[] = [ring[0]]
  for (let i = 1; i < ring.length; i++) {
    const w = side(b, ring, i - 1)
    curve.push(point(w, w.len * 0.25, 0), point(w, w.len * 0.75, 0))
  }
  curve.push(ring[ring.length - 1])
  const walls = curve.slice(1).map((_, i) => side(b, curve, i))
  const length = walls.reduce((s, w) => s + w.len, 0)
  const hub: Point = [(curve[0][0] + curve.at(-1)![0]) / 2, (curve[0][1] + curve.at(-1)![1]) / 2]
  let at = 116.2
  for (const w of walls) {
    const end = at - (drop * w.len) / length
    const a = point(w, 0, 0),
      c = point(w, w.len, 0)
    b.triangle('flat', 0x9b9e9c, w.pt(0, at), w.pt(w.len, end), [hub[0], 116.2, hub[1]])
    parts.push({ p: [a, c, hub], base, top: at })
    // Recess the shadowed slots slightly to leave a lip at the ramp edge.
    const band = (color: number, lo: number, hi: number, out: number) =>
      b.quad(
        'flat',
        color,
        w.pt(0, at + lo, out),
        w.pt(w.len, end + lo, out),
        w.pt(w.len, end + hi, out),
        w.pt(0, at + hi, out),
      )
    for (let y = 0; at + y > base - 4; y -= pitch) {
      band(cement, y - 0.53, y + 1.18, 0)
      band(interior, y - 2, y - 0.46, -0.025)
    }
    at = end
  }
}

function stripes(w: Wall, p: Point[], top: number, depths: number[]) {
  for (const d of depths)
    for (let u = 1.2; u < w.len; u += 2.65) {
      if (![d, d + 2.4, d + 4.8].every((depth) => contains(p, ...point(w, u, -depth)))) continue
      const corners = volume(w, u, -d - 2.4, 0.09, 4.8, top, top + 0.025).p
      const [a, c, e, f] = corners.map(([x, z]): [number, number, number] => [x, top + 0.025, z])
      w.b.quad('flat', 0xe9e4d7, a, c, e, f)
    }
}

function screen(w: Wall, top: number, near: boolean) {
  const y = w.b.at(...point(w, w.len / 2, 0)) - 0.7
  w.face('flat', 0xc7beae, 0, y, w.len, top - y, 0.05)
  if (!near) return
  const count = Math.round(w.len / 1.72),
    step = w.len / count
  for (let j = 0; j < 10; j++)
    for (let k = 0; k < count; k++) {
      const u = (k + 0.26 + (j % 2) * 0.5) * step
      const h = top - (j + 1) * 1.66
      if (h + 1.65 < y) continue
      w.face('flat', 0x474441, u - 0.15, h, 0.28, 1.48, 0.09)
      w.ledge(0xe1d9cb, u - 0.16, h + 0.74, 0.07, 1.51, 0.15, 0.13)
    }
}

function parking(
  b: Batch,
  p: Point[],
  base: number,
  parts: Part[],
  near: boolean,
  owned: MeshLambertMaterial[],
) {
  const west = p.slice(10, 33)
  const high = [...p.slice(7, 11), ...p.slice(32, 46)]
  const east = [...p.slice(5, 8), p[45], p[46]]
  for (const deck of [west, east, high]) {
    const top = deck === high ? 119.3 : 116.2
    shell(b, parts, deck, base, top, cement, 0xa6a7a5)
    for (const i of deck === west ? [12, 13, 22] : deck === east ? [6] : [7, 8, 39, 40, 44]) {
      const w = side(b, p, i)
      w.face('flat', interior, 0, base, w.len, top - base, 0.012)
      arcade(w, top, near)
    }
    if (near) {
      if (deck === west) {
        stripes(side(b, p, 12), deck, top, [1, 13, 18, 30])
        stripes(side(b, p, 13), deck, top, [1, 13, 18, 30])
      } else if (deck === east) stripes(side(b, p, 6), deck, top, [1, 13])
      else stripes(side(b, p, 40), deck, top, [1, 13])
    }
  }
  // Slotted screen between the two parking wings at the Irving entrance.
  for (const i of [9, 10, 11]) screen(side(b, p, i), 117.43, near)
  const portal = side(b, p, 8)
  const lintel = 105.87
  const step = portal.len / 9
  for (let j = 0; j < 2; j++) {
    const x = portal.len - step * (j + 1)
    portal.face('flat', 0x24211f, x + 0.37, 100.25, step - 0.74, lintel - 100.25, 0.33)
    if (j === 0) portal.face('flat', 0x525859, x + 0.42, 101.1, step - 0.84, 1.7, 0.35)
  }
  if (near && typeof document !== 'undefined') {
    const key = artwork(b, 'irving-parking', 512, 128, (g) => {
      g.fillStyle = '#25769c'
      g.fillRect(0, 0, 512, 128)
      g.fillStyle = '#e6f1ed'
      g.font = 'bold 72px Arial'
      g.fillText('UCSF', 24, 90)
    })
    owned.push(b.materials[key] as MeshLambertMaterial)
    portal.face(key, 0xffffff, portal.len - 2 * step + 0.43, lintel - 0.04, step - 0.86, 1.12, 0.39)
  }
  winding(b, [...p.slice(46), ...p.slice(0, 6)], base, 2.67, parts)
  for (let i = 14; i < 22; i++) {
    const w = side(b, p, i)
    w.face('flat', interior, 0, base, w.len, 116.2 - base, 0.014)
    for (let y = 116.2; y > base - 2; y -= pitch)
      w.ledge(cement, w.len / 2, y + 0.35, w.len + 0.1, 1.68, 0.24, 0.08)
  }
  if (near) {
    trees(side(b, p, 6), 3.05, [
      [11.8, 12],
      [22, 7.5],
    ])
    trees(side(b, p, 51), 2.65, [[2.2, 4.3]])
    strip(side(b, p, 6), 1, 23.8, 0.1, 9, 0x61764a)
    strip(portal, 1, 7 * step, 0.1, 2.7, 0x53693f)
    strip(portal, 7 * step, portal.len, 0.1, 8.1, 0x95928a)
  }
  if (near)
    for (const i of [0, 1, 2, 3, 8, 48, 49, 50, 51, 52, 53]) {
      const w = side(b, p, i)
      for (let u = 0.6; u < w.len; u += 1.22)
        if (i !== 8 || (u < 7 * step - 0.5 && u % 12 < 8)) shrub(w, u, 1.36, 0.91 + (u % 1) * 0.58)
    }
}

function mechanical(
  w: Wall,
  parts: Part[],
  u: number,
  d: number,
  sx: number,
  sz: number,
  y: number,
  top: number,
) {
  const box = volume(w, u, -d, sx, sz, y, top)
  shell(w.b, parts, box.p, y, top, 0xb9b8ae, 0xd2d1ca)
}

function tower(b: Batch, p: Point[], base: number, parts: Part[], near: boolean) {
  shell(b, parts, p, base, 156.5, 0xa9a798, 0xbcbab5)
  const front = side(b, p, 7)
  mechanical(front, parts, 13.4, 23, 24, 23, 156.5, 161.05)
  mechanical(front, parts, 13, 21.5, 5, 10, 161.05, 162.35)
  if (near) {
    trees(front, 1.8, [
      [6, 5.3],
      [19.5, 5.5],
      [9.6, 13],
      [25.3, 13.5],
    ])
    trees(front, 3.6, [[34.4, 7.7]])
    strip(front, 1, 36, 0.4, 11.9, 0x728152)
    strip(front, 1, 36, 11.9, 15.6, 0xaf806d)
    for (const u of [4.5, 7.1, 14, 15.4, 23.5, 24.8, 27, 32]) shrub(front, u, 10.9, 1.24)
  }
  for (const i of [0, 1, 2, 7, 8]) {
    const w = side(b, p, i)
    const n = Math.round(w.len / 1.56)
    const stride = w.len / n
    for (let j = 0; j < (i === 7 || i === 2 ? 8 : 9); j++) {
      const y = 156.5 - 4.05 * (j + 1)
      w.face('flat', 0x374850, 0, y, w.len, 3.76, 0.024)
      w.face('flat', 0x202e38, 0, y + 2.82, w.len, 0.86, 0.035)
      w.ledge(cement, w.len / 2, y + 3.78, w.len + 1.62, 0.58, 1.16, 0.38)
      if (!near) continue
      for (let k = 0; k <= n; k++) {
        w.ledge(0x8a8b80, k * stride, y + 1.74, 0.071, 3.5, 0.095, 0.075)
        if (k < n && (k * 7 + j * 3) % 13 < 4)
          w.face(
            'flat',
            0x5d6a6d,
            k * stride + 0.04,
            y + 2.15 - 0.45 * (k % 3),
            stride - 0.08,
            0.64 + 0.45 * (k % 3),
            0.046,
          )
      }
      w.ledge(0xb5b5a7, w.len / 2, y + 0.32, w.len + 0.18, 0.12, 0.24, 0.13)
    }
  }
}

function westWing(b: Batch, p: Point[], base: number, parts: Part[], near: boolean) {
  const front = side(b, p, 8)
  shell(b, parts, p, base, 127.55, 0xc5bfae, 0xb8b4ab)
  const shaft = [p[4], p[5], p[6], p[7], p[8], point(front, 12.6, 0), p[3]]
  shell(b, parts, shaft, 127.55, 138.36, 0xa5c1c1, 0xb7b9b6)
  const w = side(b, shaft, 4)
  w.face('flat', 0xa5c1c1, 0, base, w.len, 138.36 - base, 0.018)
  for (const x of [2.1, 7.95]) {
    w.ledge(0xc3d4cf, x, 131.04, 1.85, 14.65, 0.32, 0.18)
    if (near)
      for (let y = 124.25; y < 138.36; y += 1.05) w.face('flat', 0x95aaa7, x - 0.93, y, 1.86, 0.05, 0.35)
  }
  mechanical(front, parts, 6.1, 20.3, 6.3, 7.6, 138.36, 144.1)
  mechanical(front, parts, 32.5, 21, 32.3, 29.5, 127.55, 128.87)
  mechanical(front, parts, 56.4, 20.4, 13.7, 38.4, 127.55, 141.93)
  mechanical(front, parts, 56.1, 7.3, 9, 10, 141.93, 144.96)
  shell(
    b,
    parts,
    [p[0], point(front, 65, -40.7), point(front, 65, -14.5), p[15], p[16]],
    127.55,
    131.93,
    0xc6c5b9,
    0xb0b2ab,
  )
  if (near) {
    const returning = side(b, p, 13)
    returning.ledge(0xb6ada1, 9.4, 128.06, 9.3, 2.13, 0.94, 0.43)
    for (let j = 0; j < 6; j++) returning.face('flat', 0x444e50, 5.11 + j * 1.45, 127.38, 1.32, 1.43, 0.94)
    returning.face('flat', 0x3b3533, 5.6, 121.86, 7.9, 5.06, 0.048)
    for (const u of [5.3, 13.7]) b.post(0xd6cbc1, ...returning.pt(u, 121.86, 0.54), 5.23, 0.5)
    strip(returning, 0, 4.8, 0.1, 3.5, 0x65734b)
    strip(returning, 14.2, 17.5, 0.1, 3.5, 0x65734b)
    strip(returning, 4.8, 14.2, 0.1, 8.8, 0xb48872)
    trees(returning, 2.08, [
      [8.4, 4.8],
      [15.1, 7.6],
    ])
    for (let u = 1.2; u < 17; u += 1.16) if (u < 5 || u > 14) shrub(returning, u, 2, 0.86)
    for (const u of [1.2, 3.02, 14.2]) {
      const rail = (x: number, h: number) => returning.pt(x, b.at(...point(returning, x, 3.67)) + h, 3.67)
      for (const h of [0.63, 1.07]) b.rod(0x686e65, rail(u, h), rail(u + 1.82, h), 0.063)
      b.rod(0x686e65, rail(u, 0), rail(u, 1.07), 0.06)
    }
    for (let u = 14; u < 46; u += 1.4) shrub(front, u, 0.89, 0.72)
    for (let u = 14; u < 35; u += 1.6)
      b.post(0x777e78, ...front.pt(u, b.at(...point(front, u, 1.9)), 1.9), 1.06, 0.058)
    for (const y of [0.61, 1.03]) {
      const rail = (u: number) => front.pt(u, b.at(...point(front, u, 1.9)) + y, 1.9)
      for (let u = 14; u < 34; u += 2) b.rod(0x777e78, rail(u), rail(u + 2), 0.055)
    }
  }
}

function court(b: Batch, p: Point[], base: number, parts: Part[], near: boolean) {
  shell(b, parts, p, base, 127.93, 0xc5bcac, 0xb5b4ae)
  const w = side(b, p, 3)
  if (near) {
    trees(w, 3.15, [
      [7.2, 8.3],
      [21.6, 7.4],
    ])
    trees(w, 1.95, [
      [2.5, 22.7],
      [23.5, 23.5],
    ])
    strip(w, 0, 28.5, 0.3, 5.1, 0xaf806d)
    strip(w, 0, 10.4, 5.1, 17.7, 0x74864e)
    strip(w, 16.2, 28.5, 5.1, 17.7, 0x74864e)
    strip(w, 10.4, 16.2, 5.1, 30, 0xb48872)
    strip(w, 0, 10.4, 17.7, 21.7, 0xaf806d)
    strip(w, 16.2, 28.5, 17.7, 21.7, 0xaf806d)
    for (const u of [1.2, 3.6, 8.4, 10.1, 17.3, 20, 23.2, 25.3, 27.4]) shrub(w, u, 16.8, 1.12)
  }
  mechanical(w, parts, 4.2, 9.1, 2.4, 8, 127.93, 131.1)
  mechanical(w, parts, 12.7, 9.3, 5.5, 7.1, 127.93, 131.92)
  w.face('flat', 0x3d5058, 0, 118.75, w.len, 8.6, 0.04)
  for (const y of [123.4, 127.35]) w.ledge(0x746458, w.len / 2, y, w.len, 0.54, 1.3, 0.6)
  for (let j = 0; j <= 19; j++) {
    const u = (w.len * j) / 19
    w.ledge(0x51473e, u, 123.15, 0.12, 8.57, 0.25, 0.13)
    if (j % 4 === 0) b.post(0x594a3e, ...w.pt(u, 118.88, 0.98), 8.33, 0.29)
    if (near && j % 4 === 2) shrub(w, u, 2.6, 1.1)
  }
}

// Cut the old Hillway block down to the retaining wall, including on
// the inset map and in tests for an unobstructed landing.
const hillway: Point[] = [
  [-4642.1, 2421.07],
  [-4641.69, 2421.12],
  [-4639.89, 2404.23],
  [-4640.3, 2404.19],
]
export function hillwayPlan(lot: Building) {
  if (lot.id === '0026205' && lot.p.length === 12 && lot.p[0][0] === -4635.02)
    return { ...lot, p: hillway, top: 124.4 }
}
const sites = new Map<string, [number, number]>([
  ['0000167', [54, -4643.5]],
  ['0003770', [12, -4707.66]],
  ['0000939', [9, -4659.55]],
  ['0007342', [6, -4700.56]],
  ['0000465', [17, -4733.92]],
  ['0026205', [4, hillway[0][0]]],
])
export function parnassus(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[] = []) {
  const { p, id } = lot
  const site = sites.get(id)
  if (!site || p.length !== site[0] || p[0][0] !== site[1]) return
  const parts: Part[] = []
  const base = Math.min(lot.base, ...p.map((pt) => b.at(...pt))) - 0.42
  if (id === '0000167') parking(b, p, base, parts, near, owned)
  if (id === '0000939') tower(b, p, base, parts, near)
  if (id === '0000465') westWing(b, p, base, parts, near)
  if (id === '0007342') court(b, p, base, parts, near)
  if (id === '0003770') {
    shell(b, parts, p, base, 123.1, 0xb4b0a6, 0x73787d)
    const w = side(b, p, 0)
    for (const u of [3.3, 9.7, 16.2]) mechanical(w, parts, u, 14.2, 3, 6.8, 123.1, 124.12)
  }
  // Hillway is a sloping drive under tree cover. No enclosed building
  // in the laser returns here. Keep the middle open for the walker.
  if (id === '0026205') {
    const w = side(b, p, 1)
    if (near) {
      strip(w, 0, 16.7, 0.32, 7.17, 0x8e8a86)
      trees(w, 3.44, [
        [5, -3.54],
        [14.2, -2.21],
      ])
    }
    for (let i = 0; i < 7; i++) {
      const u = 1.2 + i * 2.42
      const y = b.at(...point(w, u, -0.205))
      const wall = volume(w, u, -0.205, 2.43, 0.41, y - 1.4, y + 0.74)
      shell(b, parts, wall.p, wall.base, wall.top, 0xac9380)
      if (near) shrub(w, u, -0.96, 1.41)
    }
  }
  lot.top = Math.max(...parts.map((part) => part.top))
  return recordProfile(lot, parts)
}
