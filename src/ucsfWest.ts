// William J. Rutter Center and the connected Community Center Garage.
// UCSF CAAN 3003, 2023 USGS roof and wall returns. Coordinates follow the
// Gene Friend Way and Fifth Street axes, with the quad to the east.
import { type Batch, type Building, type Point, type V, Wall, roof } from './geometry'
import { type Part, shell } from './houseDetails'
import { recordProfile } from './surveyLevels'

const red = 0xb35442,
  indigo = 0x343652,
  stone = 0xe0d6c3,
  shade = 0x472720,
  bronze = 0x383639
const point = (u: number, v: number): Point => [1029.47 + 0.99665 * u - 0.0818 * v, 2795.25 + 0.0818 * u + 0.99665 * v]
function rect(a: number, z: number, b: number, t: number): Point[] {
  return [point(a, z), point(a, t), point(b, t), point(b, z)]
}

// The high gym roof rises in four blue planes to a square clerestory.
function gymRoof(b: Batch, parts: Part[]) {
  const outer = rect(-50.1, 56.1, -12.5, 93.7)
  const inner = rect(-37.1, 72.1, -26.9, 83.3)
  function lift([x, z]: Point, y: number): V {
    return [x, y, z]
  }
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    b.quad(
      'flat',
      i % 2 ? 0x406287 : 0x385671,
      lift(outer[i], 31.1),
      lift(outer[j], 31.1),
      lift(inner[j], 37.91),
      lift(inner[i], 37.91),
    )
    b.rod(0x6884a4, lift(outer[i], 31.12), lift(inner[i], 37.94), 0.12)
  }
  // Keep the roof probe on the sloping part below the clerestory.
  parts.push({ p: rect(-44, 64, -19, 89), base: 31.1, top: 34.1 })
  shell(b, parts, inner, 37.9, 40.05, 0x556b80, 0x66809c)
}

function opening(w: Wall, mid: number, bottom: number, width: number, height: number, near: boolean, frame = stone) {
  const left = mid - width / 2
  w.face('flat', frame, left, bottom, width, height, 0.025)
  w.face('flat', 0x35454c, left + 0.12, bottom + 0.09, width - 0.24, height - 0.21, 0.05)
  if (!near) return
  w.face('flat', 0x63767f, left + 0.12, bottom + height * 0.46, width - 0.24, height * 0.54 - 0.12, 0.07)
  w.ledge(frame, mid, bottom + 0.04, width, 0.1, 0.21, 0.11)
  w.ledge(shade, mid, bottom + height - 0.045, width, 0.09, 0.26, 0.12)
  if (width > 2.5) w.face('flat', bronze, mid - 0.05, bottom, 0.1, height, 0.09)
}

// Fifth Street inscription in the existing flat-color batch. Small strokes
// only appear in the street model, with no canvas, font or texture allocation.
function lightPanel(w: Wall) {
  const ink = 0x3a3446
  let x = 6.88
  for (const letter of 'BROUGHT TO LIGHT') {
    const stroke = (u: number, y: number, width: number, h: number) =>
      w.face('flat', ink, x + u, 23.28 + y, width, h, 0.12)
    if ('BROUGHL'.includes(letter)) stroke(0, 0, 0.081, 0.69)
    if ('BOUH'.includes(letter)) stroke(0.318, 0, 0.081, 0.69)
    if ('BROGT'.includes(letter)) stroke(0, 0.61, 0.396, 0.08)
    if ('BRH'.includes(letter)) stroke(0, 0.305, 0.396, 0.08)
    if ('BOUGL'.includes(letter)) stroke(0, 0, 0.396, 0.08)
    if ('TI'.includes(letter)) stroke(0.16, 0, 0.08, 0.69)
    if (letter === 'G') {
      stroke(0.318, 0, 0.08, 0.37)
      stroke(0.19, 0.3, 0.16, 0.08)
    }
    if (letter === 'R') {
      stroke(0.318, 0.31, 0.08, 0.38)
      w.b.quad(
        'flat',
        ink,
        w.pt(x + 0.32, 23.28, 0.12),
        w.pt(x + 0.4, 23.28, 0.12),
        w.pt(x + 0.22, 23.61, 0.12),
        w.pt(x + 0.14, 23.61, 0.12),
      )
    }
    x += letter === ' ' ? 0.25 : 0.545
  }
}

export function ucsfWest(b: Batch, lot: Building, near: boolean): Part[] | undefined {
  if (lot.id !== '0000101' || lot.p.length !== 15 || lot.p[0][0] !== 1016.37 || lot.p[0][1] !== 2804.61) return
  const parts: Part[] = []
  function block(u: number, v: number, x: number, z: number, base: number, top: number, color = red, cap = 0xaaa6a1) {
    const ring = rect(u, v, x, z)
    if (!near || color !== red) return shell(b, parts, ring, base, top, color, cap)
    parts.push({ p: ring, base, top })
    roof(b, ring, top, cap)
    for (let i = 0; i < ring.length; i++) {
      const w = new Wall(b, ...ring[i], ...ring[(i + 1) % ring.length])
      w.face('stucco', 0xe68d79, 0, base, w.len, top - base, 0, [0, 0, w.len / 2.45, (top - base) / 2.45])
    }
  }
  function soffit(u: number, v: number, x: number, z: number, y: number) {
    const [p, q, r, s] = rect(u, v, x, z)
      .reverse()
      .map(([x, z]): V => [x, y, z])
    b.quad('flat', shade, p, q, r, s)
  }
  const wall = (u: number, v: number, x: number, z: number) => new Wall(b, ...point(u, v), ...point(x, z))
  const east = (u: number, start: number, end: number) => wall(u, end, u, start)
  const north = (u: number, end: number, v: number) => wall(end, v, u, v)
  const base = (w: Wall) => w.face('flat', stone, 0, 3.2, w.len, 2.58, 0.016)
  // Separate the entry from the upper wall, keeping the lobby setback.
  block(-54, 9.69, -12.5, 33.05, 1, 30.65)
  block(-54, 33.05, -16.9, 56.14, 1, 26.47, shade)
  block(-54, 33.05, -12.5, 56.14, 26.47, 30.65)
  soffit(-16.9, 33.05, -12.5, 56.14, 26.47)
  block(-54, 56.14, -12.5, 93.74, 1, 31.1)
  block(-18.1, 9.65, -12.31, 15.5, 30.65, 48.24, red, 0x823627)
  gymRoof(b, parts)
  // Glazed central atrium framed by the large stucco portal.
  const glass = east(-16.9, 33.05, 56.14)
  const cols = 12
  for (let i = 0; i < cols; i++) {
    const pitch = glass.len / cols
    glass.face('flat', i % 3 === 0 ? 0x536d79 : 0x4a616f, i * pitch + 0.043, 4.32, pitch - 0.086, 22.02, 0.05)
    if (near) glass.ledge(bronze, pitch * i, 15.4, 0.09, 22.1, 0.21, 0.11)
  }
  for (let y = 7.56; y < 26.4; y += 2.7) glass.face('flat', bronze, 0, y, glass.len, 0.105, 0.2)
  for (let i = 0; i < 4; i++) opening(glass, (glass.len * (4.5 + i)) / cols, 4.43, 1.82, 3.1, near, bronze)
  glass.ledge(0x824036, glass.len / 2, 7.85, 10.2, 0.3, 3.9, 1.84)
  const front = east(-12.5, 9.69, 33.05),
    southWing = east(-12.5, 56.14, 93.74)
  base(front)
  base(southWing)
  front.face('flat', shade, 17.85, 10.2, 0.94, 20.45, 0.04)
  front.face('flat', 0xaa4e43, 2.72, 21.92, 13.5, 4.44, 0.05)
  front.face('flat', 0xd6898b, 2.94, 22.16, 13.02, 3.99, 0.075)
  if (near) lightPanel(front)
  for (let i = 0; i < 3; i++) opening(front, 2.98 + i * 4.93, 4.53, 2.56, 3.04, near)
  for (const y of [12.63, 16.77])
    for (let i = 0; i < 6; i++) opening(front, 2.24 + i * 2.43, y, 1.43, 1.37, near, 0x8a4136)
  for (const y of [5.35, 11.96])
    for (let i = 0; i < 7; i++) opening(southWing, 3.34 + 4.91 * i, y, 2.35, 2.69, near, 0x833829)
  const face = north(-79.95, -12.5, 9.69)
  base(face)
  for (const u of [7.44, 16.25, 21.1, 25.96, 31.04, 36.13, 40.65, 48.2, 56.7])
    opening(face, u, 4.48, u > 45 ? 6.75 : 2.95, 3.06, near)
  for (let i = 0; i < 19; i++) opening(face, 6.3 + 3.19 * i, 16.47, 1.22, 1.51, near, 0x914233)
  // Lower western deck, six-lane pool and the two recessed loading bays.
  block(-79.95, 9.69, -54, 84.85, 9.95, 19.91, red, 0xd9c4ab)
  block(-79.95, 9.69, -54, 51.22, 1, 9.95)
  block(-76.7, 51.22, -54, 69.4, 1, 9.95)
  block(-79.95, 69.4, -54, 84.85, 1, 9.95)
  soffit(-79.95, 51.22, -76.7, 69.4, 9.95)
  const west = wall(-79.95, 69.4, -79.95, 92.88)
  base(west)
  for (const mid of [2.6, 8.96]) opening(west, mid, 4.57, 2.35, 3.1, near)
  const south = wall(-54, 93.74, -12.5, 93.74)
  base(south)
  for (const mid of [29.1, 34.1, 39.1]) opening(south, mid, 5.56, 2.63, 2.12, near, 0x86372a)
  block(-79.95, 84.85, -54, 92.88, 10.55, 19.91, red, 0xd9c4ab)
  block(-79.95, 84.85, -76.52, 92.88, 1, 10.55)
  block(-71.48, 84.85, -70.53, 92.88, 1, 10.55)
  block(-64.9, 84.85, -54, 92.88, 1, 10.55)
  block(-70.3, 66.52, -54, 84.5, 19.91, 27.78)
  const dock = wall(-79.95, 92.88, -54, 92.88)
  opening(dock, 14.72, 12.35, 2.19, 2.13, near, 0x86372a)
  soffit(-76.52, 84.85, -64.9, 92.88, 10.55)
  if (near) {
    // Shadow box projecting above the western service court.
    for (const u of [13.56, 15.88]) dock.ledge(red, u, 13.4, 0.18, 2.5, 1.04, 0.52)
    for (const y of [12.24, 14.56]) dock.ledge(red, 14.72, y, 2.35, 0.18, 1.04, 0.52)
    for (const u of [4.5, 9.1, 13.7]) dock.ledge(0x9e6449, u, 11.41, 0.39, 0.21, 0.28, 0.14)
    dock.face('flat', stone, 0, 3.5, 3.42, 2.95, 0.04)
    dock.face('flat', stone, 15.06, 3.5, 10.88, 2.06, 0.04)
    // Very narrow control joints in the blank, unglazed gym wall.
    for (const w of [south, west, dock]) {
      w.face('flat', 0x984b37, 0, 13.25, w.len, 0.035, 0.018)
      for (let u = 6; u < w.len; u += 6) w.face('flat', 0x984b37, u, 5.8, 0.03, w === south ? 25.3 : 14.1, 0.018)
    }
  }
  for (const u of [5.96, 12.19]) {
    dock.face('flat', 0x474244, u - 2.42, 4.19, 4.84, 5.7, -7.91)
    dock.ledge(0x686461, u, 10.3, 4.9, 0.24, 7.8, -4)
  }
  const pool = (u: number, v: number, x: number, z: number, y: number, tint: number) =>
    roof(b, rect(u, v, x, z), y, tint)
  pool(-74.92, 32.67, -58.58, 56.86, 19.94, stone)
  pool(-74.38, 33.24, -59.12, 56.1, 19.98, 0x338caa)
  for (let i = 1; i < 6; i++) {
    const u = -74.38 + (15.26 * i) / 6
    pool(u - 0.06, 33.24, u + 0.06, 56.1, 20.01, 0xe2f0ea)
  }
  for (const w of [wall(-79.95, 9.69, -79.95, 92.88), north(-79.95, -54, 9.69), dock])
    w.ledge(red, w.len / 2, 20.53, w.len, 1.25, 0.28, -0.14)
  // Perforated indigo screen and sloped parking decks at the Owens end.
  block(-136.16, 9.72, -112.51, 48.48, 1, 29.42, indigo, 0x918e8c)
  block(-112.51, 9.72, -79.95, 48.48, 1, 27.92, indigo, 0x918e8c)
  block(-138.69, 41.44, -132.9, 50.55, 1, 33.41)
  block(-89.78, 40.4, -80.51, 51.22, 1, 37.18)
  const garage = north(-136.16, -79.95, 9.72)
  const side = wall(-136.16, 9.72, -136.16, 41.44)
  for (const w of [garage, side]) {
    base(w)
    const pitch = near ? 0.22 : 1.54
    if (near) for (let y = 6.11; y < 27.92; y += 0.55) w.face('flat', 0x515673, 0, y, w.len, 0.025, 0.033)
    for (let i = 0; i < w.len; i += pitch)
      w.face('flat', 0x67698b, i, 5.78, near ? 0.038 : 0.09, i > 32 || w === side ? 23.61 : 22.11, 0.054)
  }
  for (const center of [11.3, 15.98]) {
    opening(side, center, 4.22, 4.44, 3.71, near)
    side.face('flat', 0x17191e, center - 2, 4.08, 4, 3.4, 0.11)
    if (near) side.ledge(0xf5c852, center - 1.97, 4.97, 0.14, 1.32, 0.15, 0.64)
  }
  side.ledge(0xab8464, 13.67, 8.12, 10.12, 0.22, 2.31, 1.08)
  const decks = wall(-133, 48.48, -89.78, 48.48)
  for (let j = 0; j < 7; j++) {
    const y = 5.29 + j * 3.16
    decks.face('flat', 0x302e30, 0, y, decks.len, 2.74, 0.031)
    decks.face('flat', 0xbcb7ac, 0, y + 2.51, decks.len, 0.63, 0.08)
  }
  for (let i = 0; i < 7; i++) decks.ledge(0xafa89c, 3 + i * 6.21, 16.57, 0.64, 22.36, 0.22, 0.22)
  return recordProfile(lot, parts)
}
