// UCSF Medical Center, bounded by 16th, Third, Mariposa and the Fourth Street
// plaza. Local x points toward Third. The 2023 USGS returns include the whole
// Bakar Precision Cancer Medicine Building, missing from the older city ring.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, type V, Wall } from './geometry'
import { palm, shell, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'
import { urbanTrees } from './trees'
import { artwork } from './waterfrontGeometry'

type Site = { b: Batch; parts: Part[]; near: boolean; owned: MeshLambertMaterial[] }
const sin = 0.0819,
  cos = Math.sqrt(1 - sin * sin)
const at = (x: number, z: number): Point => [1182 + x * cos - z * sin, 3031 + x * sin + z * cos]
const limestone = 0xdacdb7,
  dark = 0x32444c,
  silver = 0xadbabd,
  green = 0x537681,
  trim = 0x536064

function wall({ b }: Site, x: number, z: number, u: number, v: number) {
  return new Wall(b, ...at(x, z), ...at(u, v))
}
function block(
  { b, parts }: Site,
  x: number,
  z: number,
  u: number,
  v: number,
  lo: number,
  hi: number,
  tone: number,
  roof = 0xb9b8af,
  soffit = false,
) {
  const p = [at(x, z), at(x, v), at(u, v), at(u, z)]
  shell(b, parts, p, lo, hi, tone, roof)
  if (soffit) {
    const [a, d, e, f] = p.map(([x, z]): V => [x, lo, z])
    b.quad('flat', 0x494947, f, e, d, a)
  }
}
function label(site: Site, w: Wall, text: string, y: number, width: number, offset = 0.15) {
  if (!site.near || typeof document === 'undefined') return
  const key = artwork(site.b, 'ucsf-medical-' + text, 512, 64, (g) => {
    g.fillStyle = '#eeeae1'
    g.fillRect(0, 0, 512, 64)
    g.fillStyle = '#163951'
    g.font = 'bold 34px Arial'
    g.textAlign = 'center'
    g.fillText(text, 256, 44, 482)
  })
  site.owned.push(site.b.materials[key] as MeshLambertMaterial)
  w.face(key, 0xffffff, (w.len - width) / 2, y, width, width / 8, offset)
}
// Share the same flat batch across the curtain walls. A few narrow bright
// strips in the nearest view stand in for the two glass faces of each fin.
function glass(w: Wall, bottom: number, top: number, n: number, near: boolean, blue = false, fins = false) {
  const floor = (top - bottom) / n,
    pitch = w.len / Math.round(w.len / 1.52)
  const palette = blue ? [0x496071, 0x587282, 0x668398, 0x738fa3] : [0x39585d, 0x51717a, 0x68858b, 0x7a9898]
  for (let j = 0; j < n; j++) {
    const low = bottom + floor * j
    w.face('flat', palette[Math.min(3, Math.floor((j / n) * 4))], 0, low, w.len, floor - 0.074, 0.043, undefined, 0.52)
    if (!near) continue
    const split = low + floor * 0.33
    w.face('flat', dark, 0, split, w.len, 0.043, 0.062)
    w.face('flat', 0x34424b, 0, low + floor * 0.78, w.len, 0.055, 0.069)
    if (fins && j > 0) {
      for (let i = (j * 3) % 7; i * pitch < w.len - 0.6; i += 9) {
        w.face('flat', 0xd8d4a6, (i + 0.2) * pitch, low + floor * 0.67, 0.39, 0.12, 0.081)
      }
    }
  }
  if (!near) return
  for (let i = 1; i * pitch < w.len - 0.12; i++) {
    const u = i * pitch
    w.face('flat', dark, u, bottom, 0.048, top - bottom, 0.094)
    if (fins) {
      const low = bottom + (i % 4) * 0.3
      w.face('flat', i % 3 ? silver : 0x647e91, u + 0.04, low, 0.076, top - low, 0.14)
      if (i % 3 === 0) w.ledge(0x8b9ea4, u, (top + low) / 2, 0.061, top - low, 0.38, 0.19)
    }
  }
}
// Screened rooftop plant is set inside the parapets. Hospital screens run
// across the long east-west wings with the services lower in the middle.
function screen(site: Site, x: number, z: number, u: number, v: number, deck: number, top: number) {
  block(site, x, z, u, v, deck, top, 0x889090, 0x9b9c92)
  if (!site.near) return
  for (const w of [wall(site, x, z, x, v), wall(site, x, v, u, v), wall(site, u, v, u, z), wall(site, u, z, x, z)])
    for (let y = deck + 0.4; y < top; y += 0.59) w.face('flat', trim, 0, y, w.len, 0.065, 0.027)
}
function bakar(site: Site) {
  const { b, near } = site
  // Recessed ground floor and the overhanging glass on both street fronts.
  block(site, 24.25, 7.7, 100.26, 44.33, 2, 15.1, dark)
  block(site, 100.26, 30.18, 105.96, 44.33, 2, 15.1, limestone)
  glass(wall(site, 100.26, 7.7, 24.25, 7.7), 4.62, 15.1, 2, near)
  glass(wall(site, 100.26, 30.18, 100.26, 7.7), 4.62, 15.1, 2, near)
  block(site, 24.25, 6.52, 33.8, 44.33, 15.1, 35.65, limestone, 0xbebeb4, true)
  block(site, 33.8, 4.06, 105.42, 44.33, 15.1, 35.65, dark, 0xc4c5be, true)
  // North soffit falls toward a long level section, then returns at Third.
  // This wedge sits well above pedestrians. The main overhang is collidable.
  const north = wall(site, 105.42, 4.06, 33.8, 4.06)
  const profile = [
    [0, 9.64],
    [26, 9.64],
    [36, 9.26],
    [49, 10.84],
    [71.62, 15.1],
  ]
  for (let i = 1; i < profile.length; i++) {
    const [l, lo] = profile[i - 1],
      [r, hi] = profile[i]
    b.quad('flat', 0x415969, north.pt(l, lo), north.pt(r, hi), north.pt(r, 15.11), north.pt(l, 15.11))
    b.quad('flat', 0x2c3233, north.pt(l, lo), north.pt(l, lo, -3.65), north.pt(r, hi, -3.65), north.pt(r, hi))
    b.quad(
      'flat',
      silver,
      north.pt(l, lo, 0.03),
      north.pt(r, hi, 0.03),
      north.pt(r, hi + 0.12, 0.03),
      north.pt(l, lo + 0.12, 0.03),
    )
    if (near)
      for (let a = Math.ceil(l / 1.524) * 1.524; a < r; a += 1.524) {
        const y = lo + ((hi - lo) * (a - l)) / (r - l)
        north.face('flat', dark, a, y, 0.053, 15.16 - y, 0.045)
        if (y < 14.4) north.face('flat', silver, a + 0.04, y + 0.55, 0.054, 14.64 - y, 0.064)
      }
  }
  north.face('flat', dark, 0, 13.69, 64, 0.082, 0.064)
  north.face('flat', dark, 0, 11.52, 52, 0.082, 0.064)
  glass(north, 15.1, 35.66, 4, near, true, true)
  const east = wall(site, 105.42, 30.18, 105.42, 4.06)
  east.face('flat', dark, 0, 9.64, east.len, 5.46, 0.012)
  b.quad(
    'flat',
    dark,
    east.pt(0, 9.64),
    east.pt(0, 9.64, -5.16),
    east.pt(east.len, 9.64, -5.16),
    east.pt(east.len, 9.64),
  )
  glass(east, 9.64, 35.65, 5, near, true, true)
  block(site, 105.42, 30.18, 105.96, 44.33, 15.1, 35.65, limestone)
  const end = wall(site, 105.96, 44.33, 105.96, 30.18)
  end.face('flat', 0x593630, 0.7, 5.04, 3.46, 30.6, 0.03)
  glass(wall(site, 24.25, 44.33, 72, 44.33), 13, 35.65, 5, near)
  north.ledge(limestone, 5.66, 10.85, 11.3, 2.34, 0.22, 0.12)
  label(site, wall(site, 105.42, 4.06, 94.1, 4.06), 'UCSF Health', 10.24, 9.6, 0.3)
  // Red-brown reveal at the full-height junction with Gateway.
  const join = wall(site, 33.8, 6.52, 24.25, 6.52)
  join.face('flat', 0x77372b, 0.12, 10.31, 2.05, 25.25, 0.06)
  join.face('flat', limestone, 2.22, 10.31, 7.31, 25.25, 0.06)
  wall(site, 33.8, 4.06, 33.8, 6.52).face('flat', silver, 0, 15.16, 2.46, 20.48, 0.049)
  screen(site, 33.8, 4.32, 105.4, 11.3, 35.65, 40.96)
  screen(site, 99.68, 11.3, 105.4, 44.28, 35.65, 40.88)
  screen(site, 37.25, 16.3, 47.82, 32.35, 35.65, 39.19)
  screen(site, 51.86, 11.3, 66.27, 30.39, 35.65, 39.81)
  screen(site, 69.83, 11.3, 97.91, 23.52, 35.65, 39.65)
  screen(site, 69.83, 23.52, 82.06, 29.49, 35.65, 39.3)
}
// Horizontal green glass bands on the Fourth Street face of Gateway.
function vestibule(w: Wall, grade: number) {
  for (let j = 0; j < 4; j++) {
    const x = j * 1.23
    w.face('flat', silver, x, grade, 1.23, 3.19, 0.18)
    w.face('flat', 0x395c69, x + 0.06, grade + 0.1, 1.11, 2.99, 0.191)
    w.ledge(silver, x + 0.62, grade + 1.1, 0.88, 0.056, 0.09, 0.22)
  }
  w.ledge(trim, 2.46, grade + 3.26, 5.76, 0.26, 0.93, 0.47)
}
function gateway(site: Site) {
  const { near } = site
  block(site, 5.39, 8.0, 24.25, 21.26, 2, 11.46, dark)
  glass(wall(site, 24.25, 8, 5.39, 8), 4.58, 11.46, 1, near)
  block(site, 2.02, 3.49, 24.25, 21.26, 11.46, 37.58, trim, 0x929792, true)
  block(site, 12.28, 21.26, 24.25, 26.72, 2, 37.58, limestone)
  const greenFront = wall(site, 24.25, 3.49, 2.02, 3.49)
  const greenEnd = wall(site, 2.02, 3.49, 2.02, 21.26)
  glass(greenFront, 11.46, 37.58, 5, near)
  glass(greenEnd, 11.46, 37.58, 5, near)
  glass(wall(site, 5.39, 8, 5.39, 21.26), 4.53, 11.46, 1, near)
  for (let i = 0; i < 5; i++) greenEnd.face('flat', 0x6e9399, 1, 12.03 + 5.22 * i, 16.07, 1.34, 0.133)
  label(site, greenEnd, 'UCSF Medical Center', 34.84, 15.61, 0.187)
  block(site, 5.39, 21.26, 12.28, 26.72, 1.9, 45.86, 0x7c7a71)
  const shaft = wall(site, 5.39, 21.26, 5.39, 26.72)
  for (let i = 0; i < 9; i++) shaft.face('flat', dark, 1.45, 6.8 + i * 4.4, 1.54, 2.68, 0.083)
  block(site, 12.28, 26.72, 24.25, 44.33, 2, 35.6, dark)
  block(site, 8.48, 40.62, 12.28, 44.33, 2, 35.6, limestone)
  block(site, 24.25, 6.52, 33.8, 7.7, 2, 15.1, limestone)
  glass(wall(site, 12.28, 26.72, 12.28, 40.62), 4.55, 35.6, 6, near)
  if (near) vestibule(wall(site, 12.28, 27.84, 12.28, 32.76), site.b.at(...at(12.28, 30.3)))
  // Mechanical tower, lift core and the thin roof extending over the corner.
  screen(site, 2.52, 4.61, 24.13, 26.68, 37.58, 48.67)
  // The landing deck is above the north Gateway wing, separate from the
  // elevator shaft. Paint is included in the shared geometry batch.
  const helipad = wall(site, 2.52, 4.61, 2.52, 26.68)
  const stripe = (x: number, z: number, w: number, d: number) => {
    const p = (a: number, b: number) => helipad.pt(b, 48.7, -a)
    site.b.quad('flat', 0xf8f5ed, p(x, z), p(x, z + d), p(x + w, z + d), p(x + w, z))
  }
  stripe(8, 7.3, 1.24, 7.32)
  stripe(12.64, 7.3, 1.24, 7.32)
  stripe(9.24, 10.33, 3.4, 1.24)
  for (const k of [0.62, 20.67]) {
    stripe(k, 0.62, 0.18, 20.23)
    stripe(0.62, k, 20.23, 0.18)
  }
  screen(site, 17.68, 26.72, 24.24, 44.24, 35.6, 48.53)
  screen(site, 24.24, 32.52, 32.63, 44.24, 35.65, 54.96)
  block(site, -0.14, 3.39, 24.78, 26.95, 47.24, 47.69, trim, 0x909493, true)
  block(site, -4.52, 26.94, 12.28, 32.82, 10.36, 11.18, 0x999f9d, 0xbcbfb5, true)
  block(site, -3.14, 28.01, -2.33, 31.66, 2, 10.36, 0x594575)
  label(site, wall(site, -4.52, 26.94, -4.52, 32.82), '1825 Fourth Street', 10.44, 5.31)
  block(site, 3.35, 44.33, 37.65, 108.24, 2, 35.65, limestone)
  const front = wall(site, 3.35, 44.33, 3.35, 108.24)
  glass(front, 4.54, 10.95, 1, near)
  glass(wall(site, 37.65, 108.24, 37.65, 44.33), 12, 35.65, 5, near)
  glass(wall(site, 3.35, 108.24, 20, 108.24), 13, 35.65, 5, near)
  glass(wall(site, 8.48, 44.33, 3.35, 44.33), 13, 35.65, 5, near)
  for (let i = 0; i < 5; i++) {
    const y = 11.66 + i * 4.76
    for (const [x, len] of [
      [6.2, 23.55],
      [31, 11.4],
      [43.7, 18.6],
    ]) {
      front.face('flat', green, x, y, len, 3.26, 0.07)
      front.ledge(silver, x + len / 2, y + 0.04, len, 0.13, 0.63, 0.28)
      if (near) for (let j = x + 1.51; j < x + len; j += 1.51) front.face('flat', trim, j, y, 0.046, 3.26, 0.1)
    }
    front.face('flat', dark, 0.39, y, 3.76, 3.35, 0.07)
  }
  screen(site, 5.55, 46, 35.12, 107.62, 35.65, 40.61)
  block(site, 2.45, 44.4, 38.52, 108.33, 40.65, 41.1, dark, 0xc3c4bf, true)
}
// The two elevated hospital wings share a glazed spine and differ in span.
// The terraces on the east side sit considerably lower than the upper stories.
function ward(w: Wall, lo: number, hi: number, near: boolean) {
  const n = Math.max(1, Math.round((hi - lo) / 4.64))
  const stride = w.len / Math.max(1, Math.round(w.len / 7.25))
  for (let j = 0; j < n; j++) {
    const y = lo + (j * (hi - lo)) / n
    w.face('flat', green, 0, y + 0.38, w.len, 2.85, 0.035)
    w.face('flat', 0x8daba9, 0, y + 2.42, w.len, 0.79, 0.047)
    if (near) {
      w.ledge(silver, w.len / 2, y + 3.36, w.len, 0.16, 0.66, 0.29)
      for (let x = stride / 4; x < w.len; x += stride / 4) w.face('flat', trim, x, y + 0.38, 0.057, 2.85, 0.067)
    }
  }
  for (let a = stride; a < w.len - 0.1; a += stride) w.face('flat', limestone, a - 0.62, lo, 1.24, hi - lo, 0.113)
}
function hospital(site: Site) {
  const { near } = site
  // Service deck between the outpatient building and the adult hospital.
  block(site, 37.65, 44.33, 43.27, 108.24, 2, 12.13, limestone)
  block(site, 36.27, 108.24, 55.18, 117, 2, 12.13, limestone)
  block(site, 36.27, 117, 72, 126.6, 2, 17.71, limestone)
  block(site, 72, 119.68, 104, 135.96, 2, 17.71, limestone, 0x91a064)
  block(site, 20.44, 108.24, 36.27, 126.6, 2, 35.6, dark)
  glass(wall(site, 20.44, 108.24, 20.44, 126.6), 4.43, 35.6, 6, near)
  screen(site, 24, 108.24, 33.9, 126.6, 35.6, 39.2)
  block(site, 13.61, 126.6, 72, 135.96, 2, 35.6, limestone)
  ward(wall(site, 72, 126.6, 36.27, 126.6), 12, 35.6, near)
  block(site, 9.54, 135.96, 105.64, 157.46, 2, 35.57, limestone)
  block(site, 61.52, 157.46, 105.64, 166.25, 2, 35.57, limestone)
  ward(wall(site, 105.64, 166.25, 61.52, 166.25), 21.92, 35.57, near)
  ward(wall(site, 105.64, 135.96, 72, 135.96), 17.72, 35.57, near)
  screen(site, 9.49, 136.14, 105.7, 140.82, 35.57, 40.98)
  screen(site, 9.49, 153.1, 105.7, 157.46, 35.57, 40.97)
  for (const x of [17, 33, 49, 65, 81]) screen(site, x, 141.25, x + 12.6, 152.66, 35.57, 39.34)
  // Planted center terrace, lower glazed link facing Third, and west spine.
  block(site, 20.41, 157.46, 36.3, 210.25, 2, 35.64, dark)
  glass(wall(site, 20.41, 157.46, 20.41, 193.96), 4.5, 35.6, 6, near)
  screen(site, 25.11, 157.46, 33.36, 180.55, 35.64, 39.73)
  block(site, 36.3, 157.46, 61.52, 166.25, 2, 21.95, limestone, 0x849255)
  block(site, 36.3, 166.25, 77.81, 210.25, 2, 21.95, limestone, 0x95a361)
  block(site, 77.81, 166.25, 102.42, 216.94, 2, 17.73, limestone, 0x96a55e)
  for (let i = 0; i < 6; i++)
    block(site, 36.3, 157.46 + i * 8.8, 45.8 + 4.88 * i, 166.26 + i * 8.8, 21.95, 26.44, limestone, 0x9caa6b)
  glass(wall(site, 102.42, 210.25, 102.42, 167.95), 5.22, 11.96, 1, near)
  // Benioff wing, west tower, emergency base and long Mariposa return.
  block(site, -18.58, 194.05, 20.41, 216.94, 2, 35.69, limestone)
  block(site, 36.3, 210.25, 77.81, 216.94, 2, 35.69, limestone)
  block(site, -18.58, 216.94, 105.54, 231.21, 2, 35.69, limestone)
  block(site, -13.53, 231.21, 105.54, 240.21, 2, 35.69, limestone)
  block(site, 62.1, 240.21, 105.54, 249.68, 2, 35.69, limestone)
  block(site, 10.8, 240.21, 62.1, 257.72, 2, 17.44, limestone, 0x96a765)
  block(site, 62.1, 249.68, 100.43, 257.72, 2, 17.44, limestone, 0x96a765)
  glass(wall(site, 10.8, 257.72, 100.43, 257.72), 5.4, 9.32, 1, near)
  ward(wall(site, 10.8, 240.21, 62.1, 240.21), 17.44, 35.69, near)
  ward(wall(site, 62.1, 249.68, 105.54, 249.68), 17.44, 35.69, near)
  ward(wall(site, 105.54, 216.94, 77.81, 216.94), 17.74, 35.69, near)
  ward(wall(site, 77.81, 210.25, 36.3, 210.25), 26.46, 35.69, near)
  ward(wall(site, 20.41, 194.05, -18.58, 194.05), 12, 35.69, near)
  glass(wall(site, -18.58, 194.05, -18.58, 231.21), 4.6, 35.69, 6, near)
  const child = wall(site, -13.53, 240.21, 10.8, 240.21)
  glass(wall(site, -9.94, 240.21, 3.9, 240.21), 12.05, 35.69, 5, near)
  ward(wall(site, 3.9, 240.21, 10.8, 240.21), 12.05, 35.69, near)
  glass(child, 4.67, 11.25, 1, near)
  label(site, child, 'UCSF Benioff Children’s Hospital', 32, 12)
  screen(site, -17.69, 194.05, 16.37, 198.13, 35.69, 40.17)
  screen(site, -17.69, 198.13, -13.93, 216.94, 35.69, 40.17)
  screen(site, -17.71, 217.35, 105.45, 221.86, 35.69, 40.96)
  screen(site, -13.48, 235.56, 105.46, 239.94, 35.69, 40.9)
  for (const x of [-8, 10, 28, 46, 64, 82]) screen(site, x, 222.46, x + 14.95, 234.96, 35.69, 39.38)
  // The planted roof turns back toward Third above a low strip of windows.
  for (let u = 1; u < 44; u += 3.84) {
    const low = wall(site, 102.42, 212, 102.42, 166.25)
    low.face('flat', green, u, 13.36, 2.91, 2.41, 0.07)
    if (near) low.face('flat', trim, u, 14.91, 2.91, 0.06, 0.09)
  }
  const side = wall(site, 10.8, 240.21, 10.8, 257.72)
  glass(side, 6.25, 10.34, 1, near)
  // Glazed ends over paler panels on Third.
  for (const [x, z, v] of [
    [105.64, 135.96, 166.25],
    [105.54, 216.94, 249.68],
  ]) {
    glass(wall(site, x, v - 3, x, z + 6), 17.8, 35.6, 4, near)
    glass(wall(site, x, v - 2, x, z + 1), 5.3, 11.8, 1, near)
    const end = wall(site, x, v, x, z)
    for (let y = 12; y < 35; y += 4.64) end.face('flat', 0xb0aa98, 0, y, end.len, 0.06, 0.018)
  }
  const entry = wall(site, 9.54, 135.96, 9.54, 157.46)
  glass(entry, 4.23, 35.57, 6, near)
  if (near) {
    vestibule(wall(site, 9.54, 145.54, 9.54, 150.46), site.b.at(...at(9.54, 148)))
    vestibule(wall(site, -18.58, 207.54, -18.58, 212.46), site.b.at(...at(-18.58, 210)))
  }
  block(site, -11.51, 144.34, 9.54, 152.4, 10.86, 11.46, limestone, 0xa0a49a, true)
  label(site, wall(site, -11.51, 144.34, -11.51, 152.4), '1855 Fourth Street', 10.7, 7.64)
  for (const z of [144.8, 151.93]) block(site, -8.1, z, -7.34, z + 0.4, 2, 10.86, 0x6c8187)
}
function frontage(site: Site) {
  const { near, b } = site
  const trees: [number, number, number][] = []
  // The raised 16th planters sit behind the through sidewalk.
  for (const [x, end] of [
    [3.06, 24.81],
    [37.02, 63.05],
    [68.39, 99.48],
  ]) {
    const h = b.at(...at(x, 1.57))
    block(site, x, 1.55, end, 5.83, 2, h + 0.91, 0x5a615e, 0x617343)
    if (near) {
      // The existing sidewalk tile already provides trees on 16th.
      wall(site, end, 1.56, x, 1.56).ledge(0x3c5632, (end - x) / 2, h + 1.32, end - x, 0.88, 1.48, -1.69)
    }
  }
  // Low planting along the emergency department and the sign at Mariposa.
  for (const [x, end] of [
    [12, 55],
    [59, 99],
  ]) {
    const y = b.at(...at(x, 258.11))
    block(site, x, 257.75, end, 259.19, 2, y + 0.22, 0x846e50, 0x806e51)
    if (near) {
      const edge = wall(site, x, 259.19, end, 259.19)
      for (let t = 0.7; t < end - x; t += 1.2) edge.ledge(0x78804f, t, y + 0.4, 0.84, 0.41, 0.96, -0.62)
    }
  }
  const marker = b.at(...at(101, 253.7))
  block(site, 100.54, 250.86, 101.92, 256.56, 2, marker + 1.93, 0x656860)
  label(site, wall(site, 101.92, 256.56, 101.92, 250.86), 'UCSF Medical Center', marker + 0.74, 5.19)
  // The emergency wall follows Mariposa behind a dense line of street trees.
  if (near && typeof document !== 'undefined') {
    for (let j = 11; j < 100; j += 5.58) trees.push([...at(j, 259.62), 7.8 + 0.87 * Math.cos(j)])
    for (const j of [11, 24, 142, 157, 174, 189, 206, 220]) {
      palm(wall(site, 106.39, j, 106.39, j - 1), 0, 0, 9.45, 1.21)
    }
    for (let j = 0; j < 4; j++) trees.push([...at(-15.28 + j * 5.96, 243.18), 7.62 + j * 0.3])

    for (let j = 49; j < 108; j += 9.3) trees.push([...at(-1.54, j), 6.94])
    urbanTrees(b, trees)
  }
}
export function ucsfMedical(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]): Part[] | undefined {
  if (lot.id !== '0000036' || lot.p.length !== 46 || lot.p[0][0] !== 1268.98) return
  const site: Site = { b, near, parts: [], owned }
  bakar(site)
  gateway(site)
  hospital(site)
  frontage(site)
  return recordProfile(lot, site.parts)
}
