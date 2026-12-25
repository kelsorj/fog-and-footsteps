// Helen Diller Family Cancer Research Building, 1450 Third Street.
// Local axes follow Mission Bay Boulevard South and Third Street.
// Absolute USGS 2023 elevations. The metal and glass office wing steps
// down towards the boulevard. Travertine and sunshades face UCSF Lane.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, type V, Wall } from './geometry'
import { palm, shell, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'
import { artwork } from './waterfrontGeometry'

const s = 0.0819,
  c = Math.sqrt(1 - s * s)
const at = (x: number, z: number): Point => [1285.26 + c * x - s * z, 2616.84 + s * x + c * z]
const aluminum = 0xc6cbca,
  stone = 0xd8cab7,
  brick = 0xb18668,
  steel = 0x495358,
  shadow = 0x242d31
const glazing = [0x526c72, 0x637e83, 0x577176, 0x61767c, 0x607e80]
const step = 4.89

// Deep aluminum spandrels, narrow transoms and dark continuous sunshades.
// The south-facing screens project far enough to see through from below.
function ribbon(w: Wall, rows: number, near: boolean, shade = false, glassOnly = false) {
  const count = Math.ceil(w.len / 1.49),
    dx = w.len / count
  for (let j = 0; j < rows; j++) {
    const y = 9.73 + j * step
    w.face('flat', glassOnly ? shadow : steel, 0, y, w.len, 2.32, 0.042)
    w.face('flat', glazing[j], 0, y + 0.1, w.len, 2.08, 0.061)
    w.ledge(shade ? stone : aluminum, w.len / 2, y - 0.13, w.len, 0.23, 0.38, 0.14)
    w.ledge(steel, w.len / 2, y + 2.28, w.len, 0.12, shade ? 1.77 : 0.42, shade ? 0.82 : 0.18)
    if (!near) continue
    for (let k = 0; k < count; k++) {
      const u = k * dx
      w.face('flat', glazing[(j * 3 + k) % 5], u + 0.068, y + 0.14, dx - 0.075, 1.7, 0.079)
      w.face('flat', 0x26383a, u, y + 0.055, 0.054, 2.18, 0.103)
      if (k % 2 === 0) w.face('flat', 0xa2a3a0, u, y - 1.89, 0.026, 1.57, 0.032)
    }
    w.face('flat', steel, 0, y + 1.74, w.len, 0.052, 0.104)
    w.face('flat', shade ? 0xa4917b : 0x899499, 0, y - 1.26, w.len, 0.045, 0.027)
    if (shade) {
      for (let k = 1; k <= 4; k++) w.ledge(aluminum, w.len / 2, y + 2.42, w.len, 0.07, 0.13, k * 0.41)
      for (let k = 0; k <= count; k += 2) w.ledge(trim, k * dx, y + 2.34, 0.09, 0.18, 1.84, 0.91)
    }
  }
}
const trim = 0xe4e2d8
function stoneBase(w: Wall, near: boolean) {
  w.face('flat', brick, 0, 2, w.len, 5.48, 0.024)
  w.face('flat', 0x75665b, 0, 7.48, w.len, 0.7, 0.026)
  if (!near) return
  for (let y = 3.98; y < 7.48; y += 0.34) w.face('flat', 0x876a53, 0, y, w.len, 0.026, 0.05)
  for (let y = 7.51; y < 8.18; y += 0.095) w.face('flat', 0x413f39, 0, y, w.len, 0.046, 0.054)
}
function entry(w: Wall, near: boolean) {
  w.face('flat', shadow, 0, 2, w.len, 6.33, 0.024)
  const n = Math.ceil(w.len / 1.68),
    d = w.len / n
  for (let i = 0; i < n; i++) {
    w.face('flat', 0x324748, i * d + 0.05, 3.72, d - 0.1, 4.35, 0.046)
    if (near) w.face('flat', 0x82898b, i * d, 3.69, 0.046, 4.55, 0.07)
  }
  w.ledge(steel, w.len / 2, 6.52, w.len, 0.15, 0.18, 0.1)
  for (const dir of [-1, 1]) {
    const u = w.len / 2 + dir * 0.64
    w.face('flat', aluminum, u - 0.64, 3.47, 1.28, 3.07, 0.081)
    w.face('flat', shadow, u - 0.56, 3.55, 1.12, 2.89, 0.094)
    if (near) w.ledge(trim, u - dir * 0.45, 4.73, 0.045, 0.72, 0.12, 0.12)
  }
}
function palms(b: Batch, parts: Part[], near: boolean) {
  const front = new Wall(b, ...at(42.45, 83), ...at(42.45, 0))
  for (const v of [13.2, 25.92, 38.15, 50.6, 62.45, 73.6]) {
    const [x, z] = at(42.45, v),
      grade = b.at(x, z)
    const h = 11.45 + 0.35 * Math.cos(v * 0.39)
    parts.push({
      p: [at(42.24, v - 0.21), at(42.24, v + 0.21), at(42.66, v + 0.21), at(42.66, v - 0.21)],
      base: grade - 0.25,
      top: grade + h,
    })
    if (near) palm(front, 83 - v, 0, h, 1.18)
    else {
      b.post(0x70533b, x, grade - 0.22, z, h, 0.46)
      b.solid('crown', 0x637036, x, grade + h, z, 4.27, 3.71, 4.27, v)
    }
  }
}

export function ucsfDiller(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]): Part[] | undefined {
  if (lot.id !== '0000622' || lot.p.length !== 20 || lot.p[0][0] !== 1323.81 || lot.p[0][1] !== 2620.22) return
  const parts: Part[] = []
  function block(x: number, z: number, u: number, v: number, base: number, top: number, color: number, cap = 0xadaead) {
    const p = [at(x, z), at(x, v), at(u, v), at(u, z)]
    shell(b, parts, p, base, top, color, cap)
    if (base === 8.17) {
      const [a, d, e, f] = p.map(([x, z]): V => [x, base, z])
      b.quad('flat', 0x68625b, f, e, d, a)
    }
  }
  const east = (x: number, z: number, v: number) => new Wall(b, ...at(x, v), ...at(x, z))
  const west = (x: number, z: number, v: number) => new Wall(b, ...at(x, z), ...at(x, v))
  const north = (x: number, u: number, z: number) => new Wall(b, ...at(u, z), ...at(x, z))
  const south = (x: number, u: number, z: number) => new Wall(b, ...at(x, z), ...at(u, z))

  // The entrance on Third sits behind a row of columns below the office
  // wing. Retain this sidewalk and the undercut at the northeast corner.
  block(2, 3.2, 35.96, 59.65, 1.8, 8.17, brick)
  block(-0.11, 9, 2, 59.65, 1.8, 8.17, brick)
  stoneBase(east(35.96, 3.2, 34.6), near)
  stoneBase(north(2, 35.96, 3.2), near)
  entry(east(35.96, 34.6, 59.65), near)
  for (let i = 0; i < 6; i++) east(35.96, 3.2, 34.6).face('flat', 0x3c4141, 3.09 + i * 4.83, 4.37, 0.49, 2.32, 0.068)
  for (const v of [35.2, 41.1, 47, 52.9, 58.8]) {
    const [x, z] = at(37.5, v)
    b.post(trim, x, 2, z, 6.17, 0.6)
    parts.push({ p: [at(37.2, v - 0.3), at(37.2, v + 0.3), at(37.8, v + 0.3), at(37.8, v - 0.3)], base: 2, top: 8.17 })
  }

  // A lower double row of windows wraps the boulevard. The north-facing
  // notch and the two setbacks are separate from the tall lab wing.
  block(0, 0.16, 26.35, 5.82, 8.17, 18.68, aluminum)
  block(2, 5.82, 22.64, 8.96, 8.17, 18.68, aluminum)
  block(26.35, 4.17, 31.27, 5.82, 8.17, 18.68, 0x49626b)
  block(22.64, 5.82, 31.27, 12.84, 8.17, 13.8, 0x5d767d)
  block(31.27, 0.16, 38.72, 8.96, 8.17, 18.68, aluminum)
  block(31.27, 8.96, 38.72, 18.5, 8.17, 23.61, aluminum)
  block(22.64, 12.84, 31.27, 18.5, 8.17, 23.61, aluminum)
  block(22.64, 18.5, 38.72, 59.65, 8.17, 28.38, aluminum)
  ribbon(north(0, 26.35, 0.16), 2, near)
  ribbon(north(31.27, 38.72, 0.16), 2, near)
  ribbon(west(0, 0.16, 5.82), 2, near)
  ribbon(east(38.72, 0.16, 8.96), 2, near)
  ribbon(east(38.72, 8.96, 18.5), 3, near)
  ribbon(east(38.72, 18.5, 59.65), 4, near)
  const corner = north(31.27, 38.72, 8.96)
  corner.face('flat', 0x547079, 0, 18.71, 7.45, 4.83, 0.059)
  corner.ledge(trim, 3.73, 23.65, 8.55, 0.3, 2.4, 0.8)
  if (near) for (let i = 0; i < 6; i++) corner.ledge(steel, i * 1.46, 21.14, 0.062, 4.8, 0.09, 0.08)
  north(31.27, 38.72, 18.5).face('flat', 0x577077, 0, 23.75, 7.45, 3.06, 0.08)
  block(22.64, 12.84, 33.18, 18.5, 23.61, 31.76, stone)
  block(22.64, 18.5, 33.18, 54.1, 28.38, 31.76, 0x9aa5a7)

  // Travertine volume to the west, the service core and the lower south
  // return. Roof screens and plant sit above the two flat lab roofs.
  block(-0.11, 8.96, 16.32, 59.65, 8.17, 28.66, stone)
  block(16.32, 8.96, 22.64, 59.65, 8.17, 33.86, stone)
  block(1.86, 59.65, 36.53, 66.36, 1.8, 33.86, trim)
  block(-0.11, 66.36, 38.72, 82.68, 1.8, 28.67, stone)
  ribbon(west(-0.11, 8.96, 59.65), 4, near)
  ribbon(west(-0.11, 66.36, 82.68), 4, near)
  const service = north(-0.11, 16.32, 8.96)
  service.face('flat', steel, 0, 22.05, 16.43, 2.33, 0.04)
  for (const z of [23.54, 30.36, 38.55, 46.18, 53.76]) block(6.35, z, 15.65, z + 4.84, 28.66, 31.44, 0x84878a)
  for (const u of [4.8, 27.6]) block(u, 67.36, u + 6.42, 76.42, 28.67, 31.58, 0x828385)
  for (const u of [2.61, 26.8]) {
    block(u, 78.76, u + 9.49, 81.04, 28.67, 31.5, 0x575d60, 0x818383)
    if (near)
      for (let y = 28.9; y < 31.49; y += 0.24)
        south(u, u + 9.49, 81.04).face('flat', 0x858686, 0, y, 9.49, 0.066, 0.047)
  }
  for (const u of [10.9, 14.98, 24.32, 26.05]) {
    const [x, z] = at(u, 74.14)
    b.post(0xb5b8b7, x, 28.67, z, 3.78, 1.45)
  }

  // The UCSF Lane facade has two pairs of recessed service doors.
  const lane = south(-0.11, 38.72, 82.68)
  ribbon(lane, 4, near, true)
  stoneBase(lane, near)
  for (const u of [8.42, 20.85]) {
    lane.face('flat', 0x6b5c50, u, 2.7, 7.11, 5.42, 0.065)
    for (const x of [u + 0.28, u + 3.62]) {
      lane.face('flat', 0xc0bcb1, x, 3.16, 3.12, 4.98, 0.09)
      if (near) for (let y = 3.28; y < 8.13; y += 0.21) lane.face('flat', 0xafa99e, x, y, 3.12, 0.034, 0.11)
    }
    for (const x of [u - 0.1, u + 3.45, u + 7.18]) lane.ledge(trim, x, 5.64, 0.29, 5.1, 0.37, 0.15)
  }
  const end = east(38.72, 66.36, 82.68)
  stoneBase(end, near)
  ribbon(east(38.72, 74.07, 82.68), 4, near)
  for (const u of [11.96, 14.61]) end.face('flat', 0x3a3c38, u, 4.42, 0.5, 2.5, 0.076)
  if (near) {
    for (let y = 8.81; y < 28.63; y += 0.8) end.face('flat', 0xa8a297, 8.68, y, 7.61, 0.033, 0.022)
    for (let u = 8.64; u < 16.22; u += 1.87) end.face('flat', 0xaca295, u, 8.19, 0.031, 20.42, 0.022)
    if (typeof document !== 'undefined') {
      const key = artwork(b, 'ucsf-diller-sign', 512, 128, (g) => {
        g.fillStyle = '#393531'
        g.font = 'bold 33px Arial'
        for (const [i, line] of ['Helen Diller Family', 'Cancer Research', 'Building'].entries())
          g.fillText(line, 1, i * 39 + 36, 505)
      })
      owned.push(b.materials[key] as MeshLambertMaterial)
      end.face(key, 0xffffff, 9.96, 14.92, 5.53, 1.38, 0.09)
    }
  }
  palms(b, parts, near)
  return recordProfile(lot, parts)
}
