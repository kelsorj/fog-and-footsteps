// Ortega Branch Library. The street falls westwards while the reading room
// stays level. Heights in metres from the 2023 USGS scan, glazing and trim
// from bhousel's September 2016 Mapillary sequence on Ortega (CC BY-SA 4.0).
import type { MeshLambertMaterial } from 'three'
import { Wall, type Batch, type Building, type Point } from './geometry'
import { point, shell, volume, type Part } from './houseDetails'
import { artwork } from './waterfrontGeometry'

const floor = 38.02, metal = 0xaeb5bb, edge = 0x60696e
const east: Point = [-8431.36, 3231.55], west: Point = [-8465.52, 3227.94]
const angle = Math.atan2(west[1] - east[1], west[0] - east[0])
const dx = Math.cos(angle), dz = Math.sin(angle)

// Extend the lower sidewalk under the retaining wall so the 5 m grid
// doesn't turn it into a grassy ramp. Blend back under the terrace.
export function libraryGrade(x: number, z: number, y: number) {
  const u = (x - east[0]) * dx + (z - east[1]) * dz
  const v = (z - east[1]) * dx - (x - east[0]) * dz
  const weight = Math.max(0, Math.min(1, (u + 12) / 6, (52 - u) / 6, (9 - v) / 4, (v + 7) / 4))
  return y + weight * (37.21 - 0.0585 * u - y)
}

export function libraryPaving(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(...east)
  g.rotate(angle)
  g.fillStyle = '#ada79e'
  g.fillRect(-9, 0, 57, 6.5)
  g.fillStyle = '#c2bcb2'
  for (let i = -9; i < 48; i += 1.5) g.fillRect(i, 1.5, 1.44, 5)
  g.restore()
}

// Original illustration for the long exterior wall. The upper edge is
// level but more of the picture is visible at the downhill end.
function hills(g: CanvasRenderingContext2D) {
  const colors = ['#e5b45e', '#fbdfc0', '#ec906a', '#86c6c0', '#b65547', '#f5e4a2']
  g.fillStyle = '#7396cf'
  g.fillRect(0, 0, 4096, 256)
  function oval(x: number, y: number, a: number, b: number, color: string) {
    g.fillStyle = color
    g.beginPath()
    g.ellipse(x, y, a, b, 0, 0, Math.PI * 2)
    g.fill()
  }
  for (let i = 0; i < 34; i++) {
    const x = i * 127, y = 10 + (i * 31) % 36
    if (i % 3) {
      oval(x, y, 33, 7, '#e4edf2')
      oval(x + 7, y - 6, 13, 9, '#e4edf2')
    }
    oval(x, 183 + 27 * Math.sin(i), 196, 125, i % 2 ? '#3d8c87' : '#617ea0')
  }
  for (let i = 0; i < 64; i++) {
    const x = i * 65, y = 40 + i * 1.8 + 26 * Math.sin(i * 0.65)
    g.fillStyle = colors[(7 * i + Math.floor(i / 5)) % colors.length]
    g.fillRect(x, y, 64, 138)
    g.fillStyle = i % 3 ? '#753e40' : '#244964'
    g.fillRect(x - 2, y - 4, 68, 7)
    g.fillRect(x + 27, y + 37, 12, 27)
    for (let col = 0; col < 3; col++) g.fillRect(x + 8 + 19 * col, y + 10, 10, 16)
    if (i % 3 === 2) {
      g.fillRect(x + 58, y - 14, 5, 95)
      oval(x + 60, y - 16, 26, 17, '#194e52')
      oval(x + 45, y - 7, 18, 11, '#438061')
    }
    oval(x, y + 145, 98, 75, i % 2 ? '#bf8a46' : '#216980')
  }
}

function terrace(w: Wall, parts: Part[], near: boolean, owned: MeshLambertMaterial[]) {
  const left = -9, span = 57, center = left + span / 2
  w.ledge(0xbab6af, center, floor - 2, span, 4, 8.5, -2.75)
  parts.push(volume(w, center, -2.75, span, 8.5, floor - 4, floor))
  const paint = near && typeof document !== 'undefined'
  const key = paint ? artwork(w.b, 'ortega-hills', 4096, 256, hills) : 'flat'
  if (paint) owned.push(w.b.materials[key] as MeshLambertMaterial)
  w.face(key, paint ? 0xffffff : 0x5c8395, left, floor - 3.85, span, 3.85, 1.54)
  parts.push(volume(w, center, 1.42, span, 0.16, floor - 0.05, floor + 1.1))
  for (let i = 0; i <= 30; i++)
    w.ledge(edge, left + 1.9 * i, floor + 0.55, 0.052, 1.1, 0.052, 1.42)
  w.ledge(edge, center, floor + 1.1, span, 0.05, 0.061, 1.42)
  if (near) for (let i = 1; i < 10; i++)
    w.ledge(0x81888b, center, floor + i * 0.107, span, 0.012, 0.013, 1.42)
}

function glass(w: Wall, left: number, right: number, height: number, count: number, near: boolean) {
  const span = right - left, pane = span / count
  w.face('flat', 0x324958, left, floor, span, height, 0.061)
  w.face('flat', 0x8195a7, left, floor + 1.96, span, height - 1.96, 0.075, undefined, 0.76)
  for (const h of [0.1, 1.96, 2.52, height])
    w.ledge(0x43545f, left + span / 2, floor + h, span, 0.054, 0.07, 0.096)
  for (let i = 0; i <= count; i++) {
    const u = left + i * pane
    w.ledge(edge, u, floor + height / 2, 0.05, height, 0.105, 0.108)
    if (near && i % 3 === 1 && i < count)
      w.ledge(0x303d45, u + pane / 2, floor + 1.95, pane, 0.081, 0.17, 0.16)
  }
}

export function ortegaLibrary(b: Batch, lot: Building, top: number, near: boolean, owned: MeshLambertMaterial[]) {
  const parts: Part[] = []
  const w = new Wall(b, ...lot.p[2], ...lot.p[3])
  terrace(w, parts, near, owned)
  // Retain the notched outline of the rear rooms. Recess the western
  // corner of the glass wall beneath the projecting metal eave.
  const p = lot.p
  shell(b, parts, [p[0], ...p.slice(5)], floor - 1.2, 42.08, 0xc5c3b9, 0xcac9c4)
  const front = [p[1], p[2], point(w, 25, 0), point(w, 25, -0.57), point(w, 31.65, -0.57), point(w, 31.65, -8.32)]
  shell(b, parts, front, floor - 1.2, 41.28, metal)
  const slope = (u: number) => 44 - 0.069 * u
  // The folded roof falls across the street elevation. The cap extends
  // well past the glazing, with an exposed dark soffit on three edges.
  const corners = [[-2.16, 0.46], [34.7, 0.46], [34.7, -8.48], [-2.16, -8.48]]
  const plane = (drop: number) => corners.map(([u, v]) => w.pt(u, slope(u) - drop, v))
  const high = plane(0), low = plane(0.19)
  b.quad('flat', 0xd1d3d4, high[0], high[1], high[2], high[3])
  b.quad('flat', 0x51585b, low[3], low[2], low[1], low[0])
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    b.quad('flat', metal, low[i], low[j], high[j], high[i])
  }
  for (let i = 0; i < front.length; i++) {
    const [x, z] = front[i], [a, c] = front[(i + 1) % front.length]
    const cap = (x: number, z: number) => slope((x - w.x) * w.dx + (z - w.z) * w.dz) - 0.16
    b.quad('flat', metal, [x, 41.28, z], [a, 41.28, c], [a, cap(a, c), c], [x, cap(x, z), z])
  }
  for (let i = 0; i < 12; i++) {
    const u = -2.16 + i * 3.072
    parts.push(volume(w, u + 1.536, -4.01, 3.072, 8.94, slope(u + 3.072) - 0.19, slope(u)))
  }
  glass(w, 1.7, 19.7, 4.05, 12, near)
  glass(new Wall(b, ...front[3], ...front[4]), 0.06, 6.55, 3.02, 4, near)
  glass(new Wall(b, ...front[4], ...front[5]), 0.05, 7.6, 3.02, 5, near)
  if (near) for (let u = 0.15; u < 25; u += 0.47) {
    const bottom = floor + (u > 1.7 && u < 19.7 ? 4.1 : 0)
    const h = slope(u) - 0.2 - bottom
    w.ledge(0x919ba4, u, bottom + h / 2, 0.042, h, 0.062, 0.028)
  }
  // The planted rear roof falls towards the playground, across the
  // direction of the street roof. Leave the two lower wings visible.
  const a = w.pt(15.4, top, -12.3), c = w.pt(28, top, -12.3)
  const d = w.pt(28, 42.12, -30), e = w.pt(15.4, 42.12, -30)
  b.quad('flat', 0x949265, a, c, d, e)
  b.quad('flat', metal, w.pt(15.4, 42.08, -12.3), w.pt(28, 42.08, -12.3), c, a)
  for (const u of [15.4, 28]) {
    b.triangle('flat', metal, w.pt(u, 42.08, -12.3), w.pt(u, top, -12.3), w.pt(u, 42.12, -30))
    b.rod(0xe0ded3, w.pt(u, top, -12.3), w.pt(u, 42.12, -30), 0.14)
  }
  for (let i = 0; i < 9; i++) {
    const run = 17.7 / 9
    parts.push(volume(w, 21.7, -12.3 - (i + 0.5) * run, 12.6, run, 42.08, top - (top - 42.12) * i / 9))
  }
  w.ledge(0xcccac4, 33.6, 42.26, 11.1, 0.4, 6.3, -15.9)
  parts.push(volume(w, 33.6, -15.9, 11.1, 6.3, 42.06, 42.46))
  return parts
}
