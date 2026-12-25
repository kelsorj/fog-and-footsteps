// Mission Bay housing, local axes along UCSF Lane and Third Street.
// USGS 2023 wall/roof returns in metres. Elevations are absolute, including
// the steps between the street fronts, inner courts and service penthouses.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, type V, Wall } from './geometry'
import { palm, panel, shell, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'
import { urbanTrees } from './trees'
import { artwork } from './waterfrontGeometry'

const s = 0.0819,
  c = Math.sqrt(1 - s * s)
const at = (x: number, z: number): Point => [1192.55 + x * c - z * s, 2714.13 + x * s + z * c]
const sand = 0xe4c999,
  white = 0xf6f5ed,
  trim = 0xc6c6bd,
  zinc = 0x909da0,
  dark = 0x26333b,
  glass = [0x61858b, 0x587078, 0x476371, 0x759091, 0x8b9994]

type Site = { b: Batch; parts: Part[]; near: boolean }
function box(
  { b, parts }: Site,
  x: number,
  z: number,
  u: number,
  v: number,
  base: number,
  top: number,
  color: number,
  cap = 0xaaa8a2,
) {
  const p = [at(x, z), at(x, v), at(u, v), at(u, z)]
  shell(b, parts, p, base, top, color, cap)
  if (base > 6) {
    const [a, d, e, f] = p.map(([x, z]): V => [x, base, z])
    b.quad('flat', 0x726c5f, f, e, d, a)
  }
}
const wall = ({ b }: Site, x: number, z: number, u: number, v: number) => new Wall(b, ...at(x, z), ...at(u, v))
function storefront(w: Wall, top: number, near: boolean) {
  const n = Math.ceil(w.len / 1.72),
    dx = w.len / n
  w.face('flat', dark, 0, 2, w.len, top - 2, 0.025)
  for (let i = 0; i < n; i++) {
    w.face('flat', [0x304349, 0x283841, 0x3a5157][i % 3], i * dx + 0.042, 3.94, dx - 0.08, top - 4.08, 0.047)
    if (near) w.face('flat', 0x607477, i * dx, 4, 0.045, top - 4, 0.065)
  }
  for (const y of [6.64, 7.94]) if (top > y) w.ledge(dark, w.len / 2, y, w.len, 0.14, 0.17, 0.075)
}
function windows(w: Wall, lo: number, hi: number, floors: number, near: boolean, bays = Math.ceil(w.len / 3.75)) {
  const dx = w.len / bays,
    dy = (hi - lo) / floors
  for (let i = 0; i < floors; i++) {
    const y = lo + i * dy
    if (near) w.face('flat', 0xaba79c, 0, y, w.len, 0.039, 0.018)
    for (let j = 0; j < bays; j++) {
      const a = dx * (j + 0.15),
        width = dx * 0.7
      w.face('flat', glass[(j * 2 + i) % 5], a, y + dy * 0.26, width, dy * 0.5, 0.04)
      if (near) {
        w.face('flat', trim, a + width * 0.53, y + dy * 0.26, 0.065, dy * 0.5, 0.07)
        w.face('flat', 0x444c4e, a, y + dy * 0.735, width, 0.08, 0.075)
        w.face('flat', white, a - 0.06, y + dy * 0.24, width + 0.12, 0.07, 0.07)
      }
    }
  }
}

// Bays project a metre beyond the cream panels. Glazed returns and solid
// sills retain the shadow line even without real-time shadows.
function oriel(w: Wall, u: number, width: number, lo: number, hi: number, n: number, near: boolean, depth = 1) {
  const h = (hi - lo) / n
  w.ledge(0x5b7478, u, lo + (hi - lo) / 2, width, hi - lo, depth, depth / 2)
  for (let i = 0; i < n; i++) {
    const y = lo + i * h
    w.face('flat', glass[(i + 2) % 5], u - width / 2, y, width, h, depth + 0.026)
    w.ledge(white, u, y + 0.14, width + 0.11, 0.27, depth + 0.18, depth / 2)
    if (!near) continue
    w.face('flat', 0x8fb7a9, u - width / 2, y + 0.27, width, h * 0.17, depth + 0.045)
    w.face('flat', trim, u - width / 2, y + h * 0.8, width, 0.063, depth + 0.06)
  }
  if (near)
    for (let j = 0; j <= 3; j++)
      w.ledge(trim, u + (j / 3 - 0.5) * width, (lo + hi) / 2, 0.083, hi - lo, 0.12, depth + 0.052)
}
function longFront(w: Wall, bays: number[], lo: number, hi: number, n: number, near: boolean) {
  let a = 0
  for (const center of bays) {
    const r = center - 3.45
    windows(panel(w, a, r, 0), lo, hi, n, near, 5)
    oriel(w, center, 6.9, lo, hi, n, near)
    a = center + 3.45
  }
  windows(panel(w, a, w.len, 0), lo, hi, n, near)
}
function colonnade(site: Site, x: number, z: number, stop: number, top: number, n: number) {
  for (let j = 0; j <= n; j++) {
    const u = x + ((stop - x) * j) / n
    box(site, u - 0.25, z - 0.25, u + 0.25, z + 0.25, 2, top, trim)
  }
}
function trees(site: Site, points: V[]) {
  const { b, parts, near } = site
  const locations: V[] = []
  for (const [u, v, h] of points) {
    const [x, z] = at(u, v),
      y = b.at(x, z)
    locations.push([x, z, h])
    parts.push({
      p: [at(u - 0.14, v - 0.14), at(u - 0.14, v + 0.14), at(u + 0.14, v + 0.14), at(u + 0.14, v - 0.14)],
      base: y - 0.2,
      top: y + h * 0.46,
    })
    if (near && typeof document !== 'undefined') continue
    b.post(0x594839, x, y - 0.14, z, h * 0.62, 0.25)
    b.solid('crown', 0x6f8b45, x, y + h * 0.71, z, h * 0.69, h * 0.64, h * 0.69, x)
  }
  if (near && typeof document !== 'undefined') urbanTrees(b, locations)
}
function avenue(site: Site, rows: number[]) {
  const line = wall(site, 126.72, 70, 126.72, 0)
  for (const v of rows) {
    const [X, Z] = at(126.72, v),
      grade = site.b.at(X, Z)
    site.parts.push({
      p: [at(126.51, v - 0.21), at(126.51, v + 0.21), at(126.93, v + 0.21), at(126.93, v - 0.21)],
      base: grade - 0.2,
      top: grade + 11,
    })
    if (site.near) palm(line, 70 - v, 0, 11.46 + 0.39 * Math.cos(v), 1.08)
    else {
      const [x, z] = at(126.72, v),
        y = site.b.at(x, z)
      site.b.post(0x70533b, x, y - 0.2, z, 11.46, 0.46)
      site.b.solid('crown', 0x687538, x, y + 11.45, z, 3.97, 2.9, 3.97, v)
    }
  }
}

function lane(site: Site) {
  const { near } = site
  // UCSF Lane. The western projection is a lower, silver courtyard wing.
  box(site, 34.1, -0.15, 123.27, 7.06, 11.04, 31.3, sand)
  box(site, 50.7, 7.06, 120, 15.04, 11.04, 31.3, sand)
  box(site, 34.1, 0.84, 120, 6.83, 2, 11.04, dark)
  box(site, 50.7, 6.83, 120, 15.04, 2, 11.04, zinc)
  box(site, 120, 0.68, 123.27, 6.83, 2, 11.04, dark)
  box(site, 34.1, 0.7, 123.27, 7.06, 31.3, 34.66, 0x56666b)
  box(site, 50.7, 7.06, 120, 15.04, 31.3, 34.09, zinc)
  box(site, 42.3, 7.06, 50.7, 15.04, 2, 24.12, zinc)
  box(site, 42.3, 15.04, 57.22, 25.7, 2, 24.12, zinc)
  box(site, 58.9, 8, 70, 14.55, 34.09, 37.7, zinc)
  box(site, 70, 8, 75.9, 14.55, 34.09, 39.2, zinc)
  box(site, 83.6, 8, 92.4, 14.55, 34.09, 38.52, zinc)
  const front = wall(site, 123.27, -0.15, 34.1, -0.15)
  longFront(front, [23.12, 47.77, 72.37], 11.04, 31.3, 7, near)
  windows(wall(site, 123.27, 0.7, 34.1, 0.7), 31.3, 34.39, 1, near, 27)
  front.ledge(white, front.len / 2, 34.67, 91.6, 0.29, 3.2, 0.42)
  front.ledge(trim, front.len / 2, 34.38, 91.35, 0.13, 3.02, 0.36)
  storefront(wall(site, 120, 0.84, 34.1, 0.84), 11.03, near)
  storefront(wall(site, 123.27, 0.68, 120, 0.68), 11.03, near)
  colonnade(site, 34.5, 0.16, 122.85, 11.04, 14)
  const end = wall(site, 123.27, 7.06, 123.27, -0.15)
  end.face('flat', white, 0, 11.04, end.len, 20.26, 0.023)
  windows(panel(end, 0.26, 2.17, 0), 11.04, 31.3, 7, near, 1)
  oriel(end, 5.39, 1.37, 11.04, 31.3, 7, near, 0.09)
  storefront(wall(site, 123.27, 6.83, 123.27, 0.68), 11.03, near)
  const service = wall(site, 120, 15.04, 120, 7.06)
  service.face('flat', white, 0, 8.1, 7.98, 25.85, 0.025)
  windows(panel(service, 0.42, 2.65, 0), 8.1, 33.95, 9, near, 1)
  windows(panel(service, 6.23, 7.98, 0), 8.1, 33.95, 9, near, 1)
  service.face('flat', sand, 0, 2, 7.98, 6.1, 0.05)
  service.face('flat', dark, 1.42, 3.72, 5.26, 3.2, 0.075)
  if (near) for (let y = 4; y < 6.88; y += 0.19) service.face('flat', 0x52595b, 1.58, y, 4.94, 0.13, 0.091)
  windows(wall(site, 34.1, -0.15, 34.1, 7.06), 11.04, 31.3, 7, near, 2)
  windows(wall(site, 57.22, 15.04, 120, 15.04), 7.8, 33.95, 9, near)
  windows(wall(site, 42.3, 7.06, 42.3, 25.7), 8, 23.8, 5, near)
  windows(wall(site, 57.22, 25.7, 57.22, 15.04), 8, 23.8, 5, near)
  const garden = wall(site, 42.3, 25.7, 57.22, 25.7)
  windows(garden, 8, 23.8, 5, near, 3)
  oriel(garden, 7.46, 4.7, 8, 23.8, 5, near)
  garden.ledge(white, 7.46, 24.18, 17.2, 0.3, 2.2, 0.52)
  avenue(site, [9.2])
}

// Hearst Tower. The taller white slab returns past both ends of the
// sand-colored court wing. Horizontal fins on Third shade the recessed glass.
function hearst(site: Site, owned: MeshLambertMaterial[]) {
  const { b, near } = site
  box(site, 108.3, 20.45, 116.7, 64.5, 2, 47.46, sand)
  box(site, 116.7, 18.84, 123.3, 67.9, 2, 10.22, dark)
  box(site, 116.7, 18.22, 123.3, 68.06, 10.22, 51.39, white)
  box(site, 108.35, 44.1, 116.7, 55.62, 47.46, 50.34, zinc)
  box(site, 109.2, 20.45, 115.17, 22.72, 47.46, 50.16, trim)
  for (const x of [116.7, 123.04]) box(site, x, 18.22, x + 0.26, 68.06, 51.39, 52.6, white, white)
  const street = wall(site, 123.3, 68.06, 123.3, 18.22)
  const shops = wall(site, 123.3, 67.9, 123.3, 18.84)
  storefront(shops, 10.21, near)
  shops.ledge(white, shops.len / 2, 10.15, shops.len, 0.22, 0.5, 0.22)
  for (let i = 0; i < 8; i++) {
    const dx = shops.len / 8,
      a = i * dx
    shops.ledge(0x8b928f, a + 0.18, 6.97, 0.35, 6.23, 0.59, 0.19)
    shops.face('flat', 0x435a5e, a + 0.4, 8.26, dx - 0.44, 1.76, 0.104)
    if (!near) continue
    shops.face('flat', 0xa5aa9d, a + 0.4, 8.04, dx - 0.44, 0.18, 0.107)
    for (const t of [0.35, 0.65]) shops.face('flat', trim, a + t * dx, 8.25, 0.046, 1.83, 0.123)
  }
  windows(wall(site, 108.3, 20.45, 108.3, 64.5), 7.78, 47.46, 14, near)
  const steps = 14,
    h = 40.42 / steps
  for (let j = 0; j < steps; j++) {
    const y = 10.22 + j * h
    for (const u of [1.32, 7.95, 18.82, 29.72, 40.56, 48.34]) {
      const outer = u < 2 || u > 47
      const width = outer ? 0.64 : 2.61
      street.face('flat', glass[(j + 1) % 5], u - width / 2, y + 0.81, width, 1.26, 0.038)
      if (near && !outer) street.face('flat', white, u, y + 0.81, 0.064, 1.26, 0.074)
    }
    for (const center of [13.4, 24.28, 35.16, 45.54]) {
      const w = center > 40 ? 3.68 : 5.64
      street.face('flat', glass[(Math.floor(center) + j) % 5], center - w / 2, y + 0.1, w, h - 0.1, 0.05)
      if (near) {
        street.face('flat', 0x9cafa7, center - w / 2, y + 0.12, w, 0.53, 0.067)
        for (const t of [-0.34, 0, 0.34]) street.face('flat', white, center + t * w, y + 0.1, 0.079, h - 0.1, 0.083)
        street.face('flat', trim, center - w / 2, y + 2.18, w, 0.065, 0.088)
      }
    }
    street.ledge(white, 29.45, y, 38.1, 0.15, 1.17, 0.53)
    if (near) street.face('flat', 0xa7a9a8, 0, y, street.len, 0.038, 0.06)
  }
  // Narrow ends, projecting window bands and the red double-height lobby.
  for (const front of [wall(site, 116.7, 68.06, 123.3, 68.06), wall(site, 123.3, 18.22, 116.7, 18.22)]) {
    oriel(front, 3.3, 5.84, 10.22, 50.64, 14, near, 0.18)
    for (const u of [0.15, 6.45]) front.ledge(white, u, 31.36, 0.3, 42.48, 1.02, 0.28)
  }
  for (const front of [wall(site, 108.3, 64.5, 116.7, 64.5), wall(site, 116.7, 20.45, 108.3, 20.45)]) {
    windows(panel(front, 1.55, 6.76, 0), 7.9, 47.3, 14, near, 1)
    for (const a of [0.62, 7.14]) front.face('flat', 0x486575, a, 5.35, 0.81, 40.67, 0.078)
  }
  storefront(wall(site, 123.3, 18.84, 116.7, 18.84), 10.21, near)
  const lobby = wall(site, 116.7, 67.9, 123.3, 67.9)
  lobby.face('flat', 0x9e3120, 0.4, 3.72, 5.8, 6.4, 0.05)
  for (let i = 0; i < 4; i++) lobby.face('flat', i < 2 ? 0x57382c : 0x6a241f, 0.55 + i * 1.37, 3.89, 1.28, 2.75, 0.08)
  for (const a of [0.39, 2.24, 4.24, 6.08]) lobby.ledge(dark, a, 6.77, 0.09, 6.46, 0.19, 0.14)
  lobby.ledge(0x759c9d, 3.3, 7.26, 7.1, 0.19, 2.35, 1.1)
  if (near && typeof document !== 'undefined') {
    const key = artwork(b, 'hearst-tower', 256, 32, (g) => {
      g.fillStyle = '#9d3220'
      g.fillRect(0, 0, 256, 32)
      g.fillStyle = '#f4f1de'
      g.font = '24px Georgia'
      g.textAlign = 'center'
      g.fillText('Hearst Tower', 128, 26)
    })
    owned.push(b.materials[key] as MeshLambertMaterial)
    lobby.face(key, white, 1.64, 7.57, 3.32, 0.415, 0.26)
  }
  avenue(site, [21.9, 34.45, 46.8, 59.1])
}

// The paired weathering-steel plates in the east plaza lean in opposite
// directions. Their measured edges are over 40 m apart along Gene Friend.
function plaza(site: Site) {
  const { b, parts } = site
  for (const [u, d, top] of [
    [39.85, -1, 19.12],
    [83.45, 1, 18.81],
  ]) {
    const p: Point[] = [at(u - 0.07, 75.06), at(u - 0.07, 79.54), at(u + 0.07, 79.54), at(u + 0.07, 75.06)]
    const bottom = b.at(...at(u, 77.3)) - 0.23
    parts.push({ p, base: bottom, top })
    const pt = (i: number, level: number): V => {
      const [x, z] = p[i]
      return [x + d * 0.067 * level, bottom + (top - bottom) * level, z + d * 0.43 * level]
    }
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      b.quad('flat', i % 2 ? 0x5f3326 : 0x955637, pt(i, 0), pt(j, 0), pt(j, 1), pt(i, 1))
    }
    b.quad('flat', 0xb47753, pt(0, 1), pt(1, 1), pt(2, 1), pt(3, 1))
  }
  const row: V[] = [
    [94, 70.1, 6.96],
    [98.1, 71.11, 6.56],
    [101.47, 70.4, 6.68],
  ]
  for (let i = 0; i < 21; i++) row.push([6 + 5.63 * i, 89, 6.7 + 1.28 * Math.sin(0.66 * i)])
  trees(site, row)
  // A row of low stone benches on the planted side of the promenade.
  for (const u of [12.4, 25.8, 49.1, 61.7, 72.6, 94.3, 106.8]) {
    const grade = b.at(...at(u, 85.1))
    box(site, u - 1.85, 84.69, u + 1.85, 85.51, grade - 0.13, grade + 0.45, 0x9d8970, 0xb6a485)
  }
}

function geneFriend(site: Site) {
  const { near } = site
  // Four main levels over a shaded retail frontage and an inset top floor.
  box(site, 0.35, 57.13, 96.02, 64.49, 10.98, 22.57, sand)
  box(site, 27, 49.37, 85.35, 57.13, 2, 25.13, zinc)
  box(site, 78.8, 38.4, 93.8, 49.37, 2, 20.94, zinc)
  box(site, 85.35, 49.37, 93.8, 57.13, 2, 20.94, zinc)
  box(site, 11.87, 57.13, 91.92, 64.44, 2, 10.98, zinc)
  box(site, 2, 57.13, 94.81, 63.83, 22.57, 25.73, 0x546970)
  box(site, 43.7, 49.47, 52.54, 56.51, 25.13, 28.92, zinc)
  const front = wall(site, 0.35, 64.49, 96.02, 64.49)
  longFront(front, [10.47, 35.23, 59.71, 84.25], 10.98, 22.57, 4, near)
  windows(wall(site, 2, 63.83, 94.81, 63.83), 22.57, 25.68, 1, near, 31)
  front.ledge(white, 47.84, 25.83, 96.97, 0.33, 3.2, 0.01)
  front.ledge(trim, 47.84, 25.54, 96.51, 0.15, 3.02, 0.02)
  windows(wall(site, 0.35, 57.13, 0.35, 64.49), 10.98, 22.57, 4, near, 2)
  windows(wall(site, 96.02, 64.49, 96.02, 57.13), 10.98, 22.57, 4, near, 2)
  windows(wall(site, 78.8, 49.37, 27, 49.37), 8.03, 25.05, 6, near)
  windows(wall(site, 93.8, 38.4, 78.8, 38.4), 7.9, 20.82, 4, near)
  windows(wall(site, 93.8, 57.13, 93.8, 38.4), 7.9, 20.82, 4, near)
  windows(wall(site, 78.8, 38.4, 78.8, 49.37), 7.9, 20.82, 4, near)
  windows(wall(site, 27, 49.37, 27, 57.13), 8.03, 25.05, 6, near)
  windows(wall(site, 27, 57.13, 0.35, 57.13), 10.98, 22.57, 4, near)
  const shops = wall(site, 11.87, 64.44, 91.92, 64.44)
  storefront(shops, 10.96, near)
  storefront(wall(site, 91.92, 64.44, 91.92, 57.13), 10.96, near)
  storefront(wall(site, 11.87, 57.13, 11.87, 64.44), 10.96, near)
  colonnade(site, 0.86, 64.04, 11.39, 10.98, 2)
  colonnade(site, 0.86, 57.72, 11.39, 10.98, 2)
  box(site, 95.3, 57.42, 95.8, 58.02, 2, 10.98, trim)
  const w = shops.len / 14
  for (let i = 0; i < 14; i++) {
    const u = (i + 0.5) * w
    shops.ledge(trim, u - 0.5 * w, 7.45, 0.28, 7.12, 0.38, 0.08)
    shops.face('flat', 0x91a89f, u - w * 0.45, 8.07, w * 0.9, 0.73, 0.089)
    if (!near) continue
    const r = w * 0.44
    site.b.quad(
      'flat',
      0x8a9995,
      shops.pt(u - r, 7.13, 1.66),
      shops.pt(u + r, 7.13, 1.66),
      shops.pt(u + r, 7.86, 0.15),
      shops.pt(u - r, 7.86, 0.15),
    )
    shops.ledge(trim, u, 7.13, 2 * r, 0.09, 0.12, 1.66)
  }
  plaza(site)
}

function fourth(site: Site) {
  const { near } = site
  box(site, 0.09, 0.45, 6.92, 47.48, 2, 27.91, sand)
  box(site, 6.92, 10.76, 15.08, 43.94, 2, 27.91, white)
  box(site, 6.92, 1.64, 25.89, 10.76, 2, 23.53, zinc)
  box(site, 15.08, 10.76, 25.89, 17.95, 2, 23.53, zinc)
  box(site, 6.35, 10.76, 15.08, 20.82, 27.91, 31.65, zinc)
  const front = wall(site, 0.09, 0.45, 0.09, 47.48)
  windows(front, 8.03, 27.91, 7, near, 14)
  storefront(front, 7.99, near)
  front.ledge(white, 23.4, 28.04, 47.48, 0.28, 0.65, 0.16)
  front.ledge(zinc, 24, 7.4, 9.65, 0.16, 1.7, 0.81)
  windows(wall(site, 6.92, 0.45, 0.09, 0.45), 8.03, 27.91, 7, near, 2)
  windows(wall(site, 0.09, 47.48, 6.92, 47.48), 8.03, 27.91, 7, near, 2)
  windows(wall(site, 6.92, 43.94, 15.08, 43.94), 8.03, 27.91, 7, near, 2)
  windows(wall(site, 15.08, 43.94, 15.08, 17.95), 8.03, 27.91, 7, near)
  windows(wall(site, 25.89, 1.64, 6.92, 1.64), 8.03, 23.48, 5, near)
  windows(wall(site, 25.89, 17.95, 25.89, 1.64), 8.03, 23.48, 5, near)
  windows(wall(site, 15.08, 17.95, 25.89, 17.95), 8.03, 23.48, 5, near)
  trees(site, [
    [39, 35, 13.5],
    [49, 36, 14.54],
    [54.2, 41.3, 16.2],
    [43.3, 42.28, 12.1],
    [68, 22.74, 11.83],
    [70.21, 35, 11.54],
  ])
}

export function ucsfHousing(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]): Part[] | undefined {
  const matches = (n: number, x: number, z: number) => lot.p.length === n && lot.p[0][0] === x && lot.p[0][1] === z
  const site: Site = { b, parts: [], near }
  if (lot.id === '0001634' && matches(14, 1224.92, 2724.58)) lane(site)
  else if (lot.id === '0004350' && matches(38, 1314.15, 2743.08)) hearst(site, owned)
  else if (lot.id === '0001629' && matches(18, 1196.79, 2770.42)) geneFriend(site)
  else if (lot.id === '0003398' && matches(15, 1199.72, 2714.78)) fourth(site)
  else return
  return recordProfile(lot, site.parts)
}
