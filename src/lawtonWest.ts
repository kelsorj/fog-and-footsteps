import type { MeshLambertMaterial } from 'three'
import { Wall, type Batch, type Building, type Point } from './geometry'
import {
  ivory,
  slate,
  point,
  panel,
  ridge,
  shell,
  volume,
  windowPane,
  stair,
  shrub,
  type Part,
} from './houseDetails'
import { fuelPump, priceSign } from './fuelStation'
import { measuredHeight, recordProfile } from './surveyLevels'
import { lettering } from './waterfrontGeometry'

type Owned = MeshLambertMaterial[]
const orange = 0xdb4f26,
  tile = 0x9e553f,
  dark = 0x252127,
  white = 0xf2eee3
const campus = 0xd7a05c,
  stone = 0xc3a27d,
  blue = 0x22677c

// Local metres west and south from the intersection of 42nd and Lawton.
const corner: Point = [-8633.56, 2572.29]
function site(u: number, v: number): Point {
  return [corner[0] - 0.99465 * u - 0.1034 * v, corner[1] - 0.1034 * u + 0.99465 * v]
}

export function lawtonCourt(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(...corner)
  g.rotate(Math.atan2(0.1034, 0.99465))
  g.fillStyle = '#898480'
  g.fillRect(-44, 5, 39, 36.5)
  g.fillStyle = '#a7a097'
  for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) g.fillRect(-44 + 4.86 * i, 5 + j * 5.2, 4.79, 5.13)
  g.fillStyle = '#c4b7a5'
  g.fillRect(-64.4, -14, 4.6, 9.5)
  g.restore()
}

export function lawtonCuts(cut: (a: Point, b: Point, r: number) => void) {
  for (const x of [17, 36]) cut(site(x - 3.7, 4.5), site(x + 3.7, 4.5), 1.3)
  for (const z of [14, 31]) cut(site(4.5, z - 3.5), site(4.5, z + 3.5), 1.3)
  cut(site(61, -4.5), site(63.3, -4.5), 1.2)
}

// The canopy extends about a metre east of the old outline. Its roof and
// its pump islands are separate collision volumes so cars and walkers fit.
function fuel(w: Wall, parts: Part[], top: number, near: boolean) {
  const center = 2.25,
    underside = top - 1.14
  const roof = volume(w, center, -7.36, 7.1, 14.72, underside, top)
  shell(w.b, parts, roof.p, underside, top, white, 0xbcb7af)
  w.ledge(white, center, underside, 7.13, 0.08, 14.73, -7.36)
  for (const [i, a] of roof.p.entries()) {
    const r = new Wall(w.b, ...a, ...roof.p[(i + 1) % 4])
    const inset = r.len > 9 ? 0.9 : 1.27
    w.b.quad(
      'flat',
      orange,
      r.pt(inset, underside + 0.18, 0.022),
      r.pt(r.len - inset, underside + 0.18, 0.022),
      r.pt(r.len - 0.32, top - 0.04, 0.022),
      r.pt(0.32, top - 0.04, 0.022),
    )
  }
  for (const z of [-3.68, -11.04]) {
    const y = w.b.at(...point(w, center, z))
    w.ledge(orange, center, (underside + y) / 2, 0.46, underside - y, 0.46, z)
    w.ledge(orange, center, underside - 0.11, 4.4, 0.21, 1.4, z)
    w.ledge(0x87807b, center, y - 0.04, 1.48, 0.42, 4.72, z)
    parts.push(
      volume(w, center, z, 0.46, 0.46, y, underside),
      volume(w, center, z, 1.48, 4.72, y - 0.25, y + 2.16),
    )
    for (const s of [-1, 1]) {
      fuelPump(w, center, y, z + 1.31 * s, near, orange)
      if (near) {
        // The low rails wrap the ends of both pump islands.
        const end = z + 2.16 * s
        for (const x of [center - 0.51, center + 0.51])
          w.b.post(orange, ...w.pt(x, y, end), 0.89, 0.095)
        w.ledge(orange, center, y + 0.88, 1.09, 0.1, 0.11, end)
        w.ledge(0xfff1c7, center + 2.34 * s, underside - 0.025, 0.47, 0.08, 1.2, z)
      }
    }
  }
  const sign = new Wall(w.b, ...site(8.9, 8.9), ...site(10, 8.9))
  priceSign(sign, parts, 0, 0, top, orange, true)
}

// Preserve the opening in the auto shop. The back wall and the two
// side wings meet below an uninterrupted fascia and a low pitched roof.
function shop(w: Wall, parts: Part[], top: number, near: boolean, owned: Owned) {
  const eave = 32.42,
    base = 27.6,
    n = w.len
  for (const [a, c, d] of [
    [0, 5.65, 0],
    [5.65, 12.6, 6.2],
    [12.6, n, 0],
  ]) {
    const block = volume(w, (a + c) / 2, -(9.75 + d) / 2, c - a, 9.75 - d, base, eave)
    shell(w.b, parts, block.p, base, eave, d ? dark : 0xb9a289)
  }
  ridge(w, 0, n, eave, top, 9.75, tile, stone, true, 0.53)
  parts.push(volume(w, n / 2, -4.87, n, 9.75, eave, top))
  w.ledge(tile, n / 2, eave - 0.19, n + 0.14, 0.41, 0.87, 0.28)
  w.ledge(dark, 9.1, eave - 0.27, 7, 0.16, 6.2, -3.1)
  w.face('flat', slate, 0.36, 28.4, 4.96, 3.41, 0.03)
  for (const x of [0.36, 1.52, 3.4, 5.32]) w.ledge(white, x, 30.12, 0.073, 3.4, 0.1, 0.08)
  for (const x of [5.6, 12.66]) w.ledge(white, x, 30.33, 0.28, 3.96, 0.48, 0.12)
  // The gable faces 42nd. Keep the bay openings on the Lawton side.
  const side = new Wall(w.b, ...point(w, 0, -9.75), ...point(w, 0, 0))
  side.face('flat', 0xd5cfc1, 0, base, 9.75, eave - base, 0.023)
  if (!near) return
  title(side, owned, 'Auto Care', '#ffffff', 2.01, 30.71, 3.26, 0.061, '#852328')
  windowPane(side, 4.27, 29.55, 1.14, 1.24, 1, 0.054)
  for (const u of [6.86, 8.03, 9.2]) {
    side.face('flat', 0x81504b, u - 0.54, 30.94, 1.08, 1.27, 0.05)
    side.ledge(white, u, 31.25, 0.96, 0.077, 0.062, 0.085)
  }
  for (let j = 0; j < 5; j++) side.ledge(dark, 4.87, eave + 0.09 + j * 0.085, 0.72, 0.046, 0.18, 0.11)
  for (const x of [7.35, 10.86]) w.ledge(0xffffdf, x, eave - 0.405, 2.26, 0.063, 0.16, -1.9)
}

function title(
  w: Wall,
  owned: Owned,
  s: string,
  ink: string,
  x: number,
  y: number,
  width: number,
  out: number,
  background?: string,
) {
  if (typeof document === 'undefined') return
  const face = lettering(w.b, s, s, ink, background)
  owned.push(w.b.materials[face] as MeshLambertMaterial)
  w.face(face, 0xffffff, x - width / 2, y, width, width / 8, out)
}

function supplier(w: Wall, near: boolean, owned: Owned) {
  const n = w.len
  w.face('flat', 0x964936, 0.28, 27.42, n - 0.56, 0.96, 0.03)
  w.face('flat', slate, 0.28, 28.38, n - 0.56, 2.4, 0.04)
  w.ledge(white, n * 0.48, 29.13, 0.98, 2.69, 0.1, 0.11)
  w.face('flat', 0x6a7676, n * 0.48 - 0.34, 29.17, 0.68, 1.21, 0.18)
  w.ledge(0x9e4937, n / 2, 31.44, n - 0.53, 1.16, 0.11, 0.1)
  w.ledge(white, n / 2, 31.44, n - 0.6, 1.02, 0.12, 0.14)
  if (near) {
    for (let x = 0.36; x < n - 0.32; x += 0.215)
      if (Math.abs(x - n * 0.48) > 0.5) w.ledge(0x9e9a92, x, 29.35, 0.023, 2.97, 0.04, 0.19)
    title(w, owned, 'CHU SUPPLY', '#25385a', n * 0.56, 31.13, 5.42, 0.23)
  }
}

// The tall window is a shallow projecting bay. Its glass follows the
// pitch of the gable, including the short angled pair above the transom.
function glass(
  w: Wall,
  u: number,
  width: number,
  bottom: number,
  shoulder: number,
  peak: number,
  out: number,
) {
  const l = u - width / 2,
    r = u + width / 2
  const y = (bottom + shoulder) / 2
  if (out > 0.2) w.ledge(campus, u, y - 0.24, width + 0.32, shoulder - bottom + 0.64, out, out / 2)
  w.face('flat', blue, l, bottom, width, shoulder - bottom, out + 0.032)
  for (const x of [l, u, r]) w.ledge(white, x, y, 0.061, shoulder - bottom, 0.07, out + 0.065)
  for (let j = 0; j <= 4; j++) {
    const h = bottom + (j * (shoulder - bottom)) / 4
    w.ledge(j === 0 ? white : 0x9eafaa, u, h, width, 0.046, 0.08, out + 0.06)
  }
  if (peak > shoulder) {
    const a = w.pt(l, shoulder, out + 0.034),
      b = w.pt(r, shoulder, out + 0.034),
      c = w.pt(u, peak, out + 0.034)
    w.b.triangle('flat', blue, a, b, c)
    for (const v of [a, b]) w.b.rod(white, v, c, 0.078)
    w.ledge(white, u, (peak + shoulder) / 2, 0.062, peak - shoulder, 0.08, out + 0.058)
  }
}

function sunset(w: Wall, parts: Part[], top: number, near: boolean, owned: Owned) {
  const n = w.len
  ridge(w, 0, n, 38.95, top, 15.73, 0x916146, campus, false, 0.05)
  parts.push(volume(w, n / 2, -7.865, n, 15.73, 38.95, top))
  const rear = volume(w, n / 2, -19.2, n, 6.94, 38.95, 40.42)
  shell(w.b, parts, rear.p, 38.95, rear.top, campus)
  w.face('flat', stone, 0, 27.3, n, 4.21, 0.024)
  w.face('flat', 0x503a2d, 0.12, 27.68, 4.16, 4.86, 0.06)
  w.ledge(campus, 2.19, 32.75, 4.47, 0.4, 0.52, 0.21)
  w.ledge(campus, 4.26, 30.19, 0.28, 4.98, 0.51, 0.24)
  for (const x of [0.65, 1.65, 2.65, 3.65]) {
    w.face('flat', slate, x - 0.45, 28.08, 0.92, 2.86, 0.075)
    w.ledge(0xb7aba0, x - 0.48, 29.54, 0.06, 2.88, 0.09, 0.105)
  }
  w.face('flat', 0x44392e, n - 2.15, 27.63, 2.05, 4.64, 0.046)
  for (const x of [5.47, 7.49]) windowPane(w, x, 29.09, 1.46, 2.74, 1, 0.035)
  glass(w, n * 0.49, 5.97, 33.94, 39.36, 40.84, 0.48)
  w.ledge(campus, n * 0.49, 33.48, 6.31, 1.02, 0.7, 0.34)
  if (near) title(w, owned, 'SUNSET CHURCH', '#5f361c', 6.51, 32.05, 4.15, 0.11)
  for (const side of [-1, 1]) {
    const start = w.pt(n / 2 + side * n * 0.5, 38.94, 0.118)
    w.b.rod(0xc48e55, start, w.pt(n / 2, top, 0.118), 0.19)
  }
}

function sunsetWing(w: Wall, parts: Part[], near: boolean) {
  const n = w.len
  const wing = volume(w, 2.62, -4.23, 5.25, 8.46, 36.5, 37.69)
  shell(w.b, parts, wing.p, 36.5, wing.top, campus)
  ridge(w, 0, 5.25, wing.top, 38.56, 8.46, 0x936646, campus, false, 0.045)
  parts.push(volume(w, 2.62, -4.23, 5.25, 8.46, wing.top, 38.56))
  const rear = volume(w, n / 2, -21.26, n - 0.48, 3.24, 36.5, 39.3)
  shell(w.b, parts, rear.p, 36.5, rear.top, campus)
  w.face('flat', stone, 0, 27.3, n, 4.22, 0.025)
  glass(w, 2.61, 3.77, 33.73, 37.11, 37.94, 0.086)
  glass(w, 7.49, 3.71, 31.52, 35.89, 35.89, 0.05)
  w.face('flat', 0x916239, 0.69, 27.7, 3.77, 5.17, 0.058)
  w.face('flat', 0xc38f44, 0.85, 27.9, 3.45, 3.47, 0.082)
  if (near) for (let j = 0; j < 11; j++) w.ledge(0x673f27, 2.58, 31.54 + j * 0.112, 3.67, 0.032, 0.05, 0.095)
  w.ledge(0xc58b54, 7.46, 36.47, 4.51, 0.17, 0.28, 0.11)
}

function chapel(w: Wall, parts: Part[], top: number, near: boolean) {
  const mauve = 0x817378,
    n = w.len,
    m = n / 2
  // The narrow street wing rises above the broad, flatter hall to the rear.
  const hall = volume(w, 4, -19.07, 13.55, 18.26, 13, 17.56)
  shell(w.b, parts, hall.p, hall.base, hall.top, mauve)
  const cap = volume(w, 4, -21.52, 8.08, 13.34, 17.56, 19.02)
  shell(w.b, parts, cap.p, cap.base, cap.top, mauve)
  const front = volume(w, m, -7.44, n, 14.88, 13, 20.73)
  shell(w.b, parts, front.p, front.base, front.top, mauve)
  ridge(w, 0, n, 20.73, top, 14.88, 0x633f36, mauve, false, 0.086)
  parts.push(volume(w, m, -7.44, n, 14.88, 20.73, top))
  w.ledge(white, m, top + 0.41, 0.1, 0.96, 0.1, 0.04)
  w.ledge(white, m, top + 0.58, 0.61, 0.104, 0.11, 0.04)
  for (const sign of [-1, 1]) {
    const x = m + sign * (m - 0.1)
    w.b.rod(white, w.pt(x, 20.73, 0.17), w.pt(m, top, 0.17), 0.154)
    w.ledge(white, x, 18.92, 0.28, 3.76, 0.35, 0.13)
    if (near) for (let j = 0; j < 7; j++) w.ledge(white, x, 17.25 + j * 0.5, 0.44, 0.25, 0.27, 0.205)
    w.face('flat', white, m + sign * 1.27 - 0.45, 17.82, 0.9, 2.1, 0.045)
    w.face('flat', 0x293146, m + sign * 1.27 - 0.36, 17.91, 0.72, 1.93, 0.076)
  }
  w.ledge(white, m, 16.98, n, 0.12, 0.47, 0.21)
  w.face('flat', white, m - 0.86, 17.82, 1.72, 2.57, 0.046)
  w.face('flat', 0x293146, m - 0.775, 17.91, 1.55, 2.48, 0.079)
  const peak = w.pt(m, 20.87, 0.126)
  const l = w.pt(m - 0.82, 20.38, 0.126),
    r = w.pt(m + 0.82, 20.38, 0.126)
  w.b.triangle('flat', 0x293146, l, r, peak)
  for (const edge of [l, r]) w.b.rod(white, edge, peak, 0.11)
  w.ledge(white, n - 1.12, 15.79, 1.57, 2.28, 0.13, 0.083)
  for (const x of [n - 1.49, n - 0.75]) windowPane(w, x, 15.39, 0.62, 1.18, 1, 0.12)
  for (const x of [1, 3.54]) windowPane(w, x, 15.46, 0.85, 1.12, 1)
  w.ledge(white, 2.27, 16.02, 1.54, 1.09, 0.09, 0.11)
  shrub(w, 1.54, 0.75, 0.96)
  shrub(w, 3.05, 0.75, 1.06)
  const landing = panel(w, -1.9, 0.03, -2.1)
  const y = w.b.at(...point(w, -0.95, 0.56))
  const stairwell = volume(w, -0.94, -6.05, 1.96, 7.9, 13, 20.39)
  shell(w.b, parts, stairwell.p, 13, 20.39, 0x6d6360)
  landing.face('flat', dark, 0.18, 17.1, 1.56, 2.37, 0.04)
  stair(landing, 0.97, y, 1.88, 17.13 - y, 0x92837c, parts, near)
}

const edges = new Map([
  ['0012142', 0],
  ['0012996', 3],
  ['0019856', 6],
  ['0017887', 2],
  ['0010599', 2],
  ['0052412', 2],
  ['0128146', 1],
])

export function westLawton(b: Batch, lot: Building, near: boolean, owned: Owned) {
  const { id, p, top } = lot
  const edge = edges.get(id)
  if (edge === undefined || measuredHeight(lot, 'Lawton') === undefined) return
  const w = new Wall(b, ...p[edge], ...p[(edge + 1) % p.length])
  const parts: Part[] = []
  switch (id) {
    case '0128146':
      fuel(w, parts, top, near)
      break
    case '0052412':
      shop(w, parts, top, near, owned)
      break
    case '0012142':
      chapel(w, parts, top, near)
      break
    case '0012996':
      shell(b, parts, p, 27.21, 38.95, campus)
      sunset(w, parts, top, near, owned)
      break
    case '0019856':
      shell(b, parts, p, 27.21, 36.5, campus)
      sunsetWing(w, parts, near)
      break
    case '0017887':
      shell(b, parts, p, 27.2, top, 0xc19c77)
      supplier(w, near, owned)
      break
    case '0010599':
      shell(b, parts, p, 27.1, top, 0xb19974)
      w.ledge(0x97714c, w.len / 2, top - 0.37, w.len, 0.74, 0.46, 0.18)
      for (const x of [2.26, 7.67]) w.face('flat', 0x4c4641, x - 1.99, 27.74, 3.98, 3.18, 0.06)
      w.face('flat', dark, 10.31, 27.66, 1.22, 2.77, 0.04)
      if (near)
        for (let j = 0; j < 12; j++) w.ledge(0x302c2b, 7.67, 28.03 + j * 0.24, 3.96, 0.037, 0.044, 0.093)
      break
  }
  return recordProfile(lot, parts)
}
