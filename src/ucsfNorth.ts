// The two research buildings facing Koret Quad, in their own grid parallel
// to Gene Friend Way. The 2023 USGS returns distinguish the glass edge,
// the recessed ground floor and the rooftop mechanical enclosures.
import { type Batch, type Building, type Point, Wall, roof } from './geometry'
import { shell, type Part, panel } from './houseDetails'
import { recordProfile } from './surveyLevels'

const turn = 0.08184,
  c = Math.cos(turn),
  s = Math.sin(turn)
const at = ([u, v]: Point): Point => [1043.58 + u * c - v * s, 2702.93 + u * s + v * c]
const limestone = 0xd5c6ad,
  ceramic = 0xe2ded4,
  rail = 0xc5c9c7,
  gasket = 0x43545f
type Site = { b: Batch; parts: Part[]; near: boolean }

function body(site: Site, ring: Point[], lo: number, hi: number, color: number, cap = 0xa3a8a8) {
  const p = ring.map(at)
  const b = site.b
  shell(b, site.parts, p, lo, hi, color, cap)
  // Cover the underside of the cantilevers over the pedestrian walk.
  if (lo > 8 && lo < 11) {
    const surface = b.surface('flat'),
      begin = surface.index.length
    roof(b, p, lo, 0xa0998e)
    for (let j = begin; j < surface.index.length; j += 3) {
      const a = surface.index[j]
      surface.index[j] = surface.index[j + 1]
      surface.index[j + 1] = a
    }
  }
  return p.map((a, i) => new Wall(b, ...a, ...p[(i + 1) % p.length]))
}
function rect(
  site: Site,
  x: number,
  z: number,
  u: number,
  v: number,
  lo: number,
  hi: number,
  color: number,
  cap?: number,
) {
  return body(
    site,
    [
      [x, z],
      [x, v],
      [u, v],
      [u, z],
    ],
    lo,
    hi,
    color,
    cap,
  )
}

function curtain(w: Wall, near: boolean, base: number, height: number, levels: number, scale: number, shade = false) {
  const n = Math.max(1, Math.round(w.len / scale)),
    width = w.len / n
  const palette = shade ? [0x354548, 0x394d52, 0x435356, 0x2f4448] : [0x73a1ac, 0x88abb6, 0x7294a0, 0x63858f, 0x86a3a3]
  for (let j = 0; j < levels; j++) {
    const y = base + j * height
    const metal = shade ? gasket : rail
    const sill = levels === 1 ? 0.08 : 0.54
    w.face('flat', metal, 0, y, w.len, 0.16, 0.03)
    w.face('flat', shade ? 0x405052 : 0x4f7583, 0, y + 0.16, w.len, Math.max(0.01, sill - 0.16), 0.032)
    for (let i = 0; i < n; i++) {
      const d = palette[(Math.abs(Math.round(w.x + w.z)) + i + 3 * j) % palette.length]
      const a = i * width
      w.face('flat', d, a + 0.03, y + sill, width - 0.06, height - sill - 0.12, 0.042, undefined, 0.6)
      if (near) w.face('flat', metal, a, y, 0.057, height, 0.063)
    }
    if (near) w.face('flat', metal, 0, y + height * 0.75, w.len, 0.055, 0.077)
    w.face('flat', metal, 0, y + height - 0.14, w.len, 0.14, 0.085)
  }
}
function labs(w: Wall, near: boolean, rock: boolean) {
  const n = Math.max(1, Math.round(w.len / (rock ? 3.95 : 3.53)))
  const step = w.len / n,
    pitch = rock ? 4.95 : 4.78
  for (let j = 0; j < 4; j++) {
    const y = 10.1 + j * pitch
    for (let i = 0; i < n; i++) {
      const l = i * step + step * 0.095,
        span = step * 0.81
      w.face('flat', 0x575851, l, y, span, 3.38, 0.034)
      w.face('flat', i % 3 ? 0x769198 : 0x6b8189, l + 0.08, y + 0.09, span - 0.16, 3.16, 0.058, undefined, 0.46)
      if (near) {
        w.face('flat', rail, l + span / 2 - 0.035, y + 0.09, 0.07, 3.16, 0.065)
        w.face('flat', rail, l, y + 2.31, span, 0.074, 0.073)
      }
    }
    w.face('flat', 0xbcb7aa, 0, y - 0.04, w.len, 0.09, 0.04)
    if (rock) w.ledge(0xe5d7bc, w.len / 2, y + 3.63, w.len, 0.21, 0.48, 0.18)
  }
}
function plant(site: Site, x: number, z: number, u: number, v: number, lo: number, hi: number) {
  const sides = rect(site, x, z, u, v, lo, hi, 0x828c8f, 0xbbc0bf)
  for (const w of sides) {
    const n = Math.ceil(w.len / 3.6)
    for (let i = 0; i < n; i++)
      w.face('flat', i % 2 ? 0x9ba4a2 : 0xa6acab, (i * w.len) / n + 0.04, lo, w.len / n - 0.08, hi - lo - 0.17, 0.025)
    if (site.near) for (let y = lo + 0.32; y < hi - 0.25; y += 0.32) w.face('flat', 0x657176, 0, y, w.len, 0.053, 0.05)
  }
}
function column(site: Site, x: number, z: number, top: number) {
  const [a, b] = at([x, z])
  site.b.post(ceramic, a, 2, b, top - 2, 0.61)
  const p: Point[] = []
  for (let i = 0; i < 8; i++) p.push([a + 0.31 * Math.cos((i * Math.PI) / 4), b - 0.31 * Math.sin((i * Math.PI) / 4)])
  site.parts.push({ p, base: 2, top })
}
// Planted terraces in the research court. Keep the breaks in the 2023
// returns open from Gene Friend Way into the colonnade and between halls.
function garden(site: Site) {
  const { b, near } = site
  for (const [a, v, end, d] of [
    [20.7, 81.6, 28.8, 2.2],
    [30.4, 79.4, 47, 2],
    [53, 79.2, 67.6, 2.5],
    [65, 82.1, 77.5, 2.4],
    [55, 73.1, 59, 2.2],
    [62, 66, 69, 2.3],
    [57, 46.3, 72, 2.6],
  ]) {
    const y = b.at(...at([(a + end) / 2, v + d / 2]))
    rect(site, a, v, end, v + d, y - 0.3, y + 0.33, 0xb4aa92, 0x606137)
    const count = Math.ceil((end - a) / 1.8)
    for (let i = 0; i < count; i++) {
      const [x, z] = at([a + ((i + 0.5) * (end - a)) / count, v + d / 2])
      const h = 1 + 0.18 * ((i + Math.floor(a)) % 3)
      b.solid('crown', i % 2 ? 0x627342 : 0x506733, x, y + 0.3 * h, z, 2.2, h, d, -turn)
    }
  }
  for (const u of [25, 31, 37, 44, 56, 63, 74, 80.5]) {
    const [x, z] = at([u, 87.2])
    const y = b.at(x, z)
    const h = 6.4 + (u % 3) * 0.65
    b.post(0x655547, x, y - 0.2, z, h * 0.75, 0.27)
    site.parts.push({
      p: [
        [x - 0.14, z - 0.14],
        [x - 0.14, z + 0.14],
        [x + 0.14, z + 0.14],
        [x + 0.14, z - 0.14],
      ],
      base: y,
      top: y + h * 0.75,
    })
    b.solid('crown', 0x446035, x, y + h * 0.69, z, 4.1, h * 0.61, 3.65, u)
    if (near) {
      b.solid('crown', 0x58763e, x + 0.8, y + h * 0.8, z - 0.36, 3, 3.25, 3, u)
      b.solid('crown', 0x506831, x - 0.95, y + h * 0.67, z + 0.65, 2.95, 3.32, 2.7, u)
    }
  }
}
function sandler(site: Site) {
  const { near } = site
  const podium = body(
    site,
    [
      [1.9, -1.55],
      [1.9, 79.2],
      [12, 76.2],
      [19.8, 74.3],
      [23.8, 73.35],
      [29, 73.5],
      [34, 71.7],
      [36.1, 68],
      [38.8, 55],
      [41.1, 44.3],
      [44, 40.4],
      [52, 38.4],
      [72.7, 38.4],
      [75, 26],
      [75, -1.55],
      [39, -1.55],
      [39, 3.2],
      [31.8, 3.2],
      [31.8, -1.55],
    ],
    2,
    9.66,
    ceramic,
  )
  for (let i = 3; i <= 12; i++) curtain(podium[i], near, 4.12, 5.52, 1, 1.76, true)
  for (const i of [0, 13, 14, 16, 18]) curtain(podium[i], near, 4.8, 4.2, 1, 2.37, true)
  for (const [x, z] of [
    [24.8, 78],
    [32.7, 76.3],
    [39, 72],
    [41, 63.7],
    [43.1, 55.2],
    [45.1, 46.5],
    [54, 39.8],
    [64.4, 39.8],
  ])
    column(site, x, z, 9.66)
  // The glass bends around the southern tip, then sweeps back into
  // the lab wing. Keep the final mullions normal to each short chord.
  const upper = body(
    site,
    [
      [1.95, -1.58],
      [1.95, 79.6],
      [12, 76.7],
      [19.85, 74.5],
      [19.85, 76.8],
      [24.4, 81.9],
      [28.3, 80.7],
      [32.6, 79.4],
      [36.2, 77.9],
      [39.5, 75.5],
      [42.05, 72.8],
      [43.7, 69.3],
      [44.42, 67],
      [46.15, 59.1],
      [48.3, 50],
      [49.38, 46.1],
      [50.64, 43.4],
      [52.65, 41.7],
      [55.45, 40.9],
      [61.6, 40.75],
      [69.8, 40.55],
      [72.3, 40.45],
      [74.05, 38.9],
      [74.89, 36.3],
      [75.2, 33.5],
      [75.2, -1.62],
      [39, -1.62],
      [39, 3.2],
      [31.8, 3.2],
      [31.8, -1.62],
    ],
    9.66,
    29.91,
    ceramic,
  )
  for (let i = 3; i <= 23; i++) curtain(upper[i], near, 9.68, 4.99, 4, 1.68)
  for (const i of [0, 24, 25, 29]) labs(upper[i], near, false)
  for (const w of [podium[1], podium[2], upper[1], upper[2]]) {
    const lo = w === podium[1] || w === podium[2] ? 4.65 : 10
    for (let y = lo; y < (lo < 5 ? 9.66 : 29.88); y += 0.86) w.face('flat', 0xbdb7a9, 0, y, w.len, 0.027, 0.032)
  }
  for (const w of upper) w.face('flat', rail, 0, 29.63, w.len, 0.27, 0.097)
  plant(site, 5.35, 1.22, 25.1, 68.4, 29.91, 34.74)
  plant(site, 8.6, 2.2, 24.6, 66.5, 34.74, 37.92)
  plant(site, 33, 4.8, 72.9, 26.7, 29.91, 34.67)
  plant(site, 33.25, 8.2, 71.95, 25.86, 34.67, 37.93)
  for (const z of [21.7, 40.33, 58.74]) rect(site, 12.8, z, 21.1, z + 3.95, 37.92, 40.8, 0x919da2, 0x515d5e)
  for (const x of [39.2, 58.2]) rect(site, x, 11.15, x + 4.04, 19.96, 37.93, 40.82, 0x919da2, 0x515d5e)
  garden(site)
}
function rock(site: Site) {
  const { near } = site
  const base = body(
    site,
    [
      [82.4, -1.7],
      [82.4, 49.15],
      [88.7, 49.15],
      [88.7, 81.8],
      [121.1, 81.8],
      [121.1, 38.5],
      [117.35, 38.5],
      [117.35, 21.8],
      [120.06, 21.8],
      [120.06, -1.7],
    ],
    2,
    9.6,
    limestone,
  )
  for (const i of [0, 2, 3, 4, 5, 6, 7, 8]) curtain(base[i], near, 4.27, 5.31, 1, 1.82, true)
  for (const z of [41, 49.4, 57.7, 66, 74.3, 81]) column(site, 125.2, z, 9.6)
  const upper = body(
    site,
    [
      [82.35, -1.7],
      [82.35, 49.2],
      [88.68, 49.2],
      [88.68, 82.2],
      [119.1, 82.2],
      [126.52, 82.2],
      [126.52, 49.16],
      [125.38, 49.16],
      [125.38, 37.4],
      [120.06, 37.4],
      [120.06, 21.8],
      [120.06, -1.7],
    ],
    9.6,
    30.2,
    limestone,
  )
  for (const i of [0, 1, 2, 3, 10, 11]) labs(upper[i], near, true)
  for (const i of [4, 6, 7, 8, 9]) curtain(upper[i], near, 9.63, 5.02, 4, 1.76)
  const east = upper[5]
  curtain(panel(east, 0, 7.45, 0), near, 9.63, 5.02, 4, 1.84)
  labs(panel(east, 7.45, east.len, 0), near, true)
  for (const w of upper) {
    w.ledge(0xe1d8c3, w.len / 2, 30.23, w.len + 0.32, 0.48, 1.38)
    w.ledge(0x9f9585, w.len / 2, 30.53, w.len + 0.5, 0.14, 1.7)
  }
  base[6].ledge(gasket, base[6].len / 2, 7.64, 13.1, 0.21, 3.5, 1.53)
  const mid = base[6].len / 2
  for (const offset of [-1.8, 0]) {
    base[6].face('flat', rail, mid + offset, 4.21, 1.8, 2.87, 0.12)
    base[6].face('flat', 0x2d4247, mid + offset + 0.075, 4.34, 1.65, 2.64, 0.13)
  }
  plant(site, 87.2, 4, 117.84, 36.9, 30.2, 34.13)
  plant(site, 91.49, 36.9, 119.94, 75.82, 30.2, 34.56)
  rect(site, 112.8, 37.85, 116.94, 49.8, 34.56, 38.99, 0xa29d94)
  for (const z of [11.4, 22.1, 55, 64]) {
    const lo = z < 30 ? 34.13 : 34.56
    rect(site, 98, z, 106.6, z + 5.36, lo, lo + 0.84, 0x9c9d96, 0x788586)
  }
}
export function ucsfNorth(b: Batch, lot: Building, near: boolean): Part[] | undefined {
  const site: Site = { b, near, parts: [] }
  if (lot.id === '0000286' && lot.p.length === 16 && lot.p[0][0] === 1043.58) sandler(site)
  else if (lot.id === '0000540' && lot.p.length === 8 && lot.p[0][0] === 1164.68) rock(site)
  else return
  return recordProfile(lot, site.parts)
}
