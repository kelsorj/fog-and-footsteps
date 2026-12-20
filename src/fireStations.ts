import type { MeshLambertMaterial } from 'three'
import { Wall, roof, type Batch, type Building, type Point } from './geometry'
import type { Part } from './houseDetails'
import { recordProfile } from './surveyLevels'
import { canvasMaterial } from './waterfrontGeometry'

// Layouts from the dated comparisons in docs/visual-audit.json. The edge and
// its approximate length identify a particular elevation, even at a corner.
// Limits are fractions of that wall measured from the left when facing it.
type Front = {
  station: number
  edge: number
  length: number
  wall: number
  doors: number
  left: number
  right: number
  windows: number
  arch?: boolean
  glass?: boolean
}
const cream = 0xf0e5cb,
  white = 0xf5f0e4,
  brick = 0xa95743,
  steel = 0x43454a
const fronts = new Map<string, Front>([
  [
    '0005277',
    { station: 17, edge: 0, length: 19.6, wall: 0xb75a46, doors: 3, left: 0.045, right: 0.87, windows: 3 },
  ],
  [
    '0005468',
    { station: 20, edge: 0, length: 17.2, wall: white, doors: 3, left: 0.045, right: 0.955, windows: 3 },
  ],
  [
    '0008101',
    { station: 39, edge: 0, length: 11.7, wall: white, doors: 2, left: 0.15, right: 0.85, windows: 2 },
  ],
  [
    '0005259',
    { station: 1, edge: 3, length: 27.6, wall: steel, doors: 3, left: 0.04, right: 0.65, windows: 2 },
  ],
  [
    '0011694',
    { station: 3, edge: 2, length: 9, wall: 0x673e3c, doors: 1, left: 0.11, right: 0.89, windows: 0 },
  ],
  [
    '0004470',
    {
      station: 5,
      edge: 0,
      length: 25.8,
      wall: 0x803932,
      doors: 4,
      left: 0.12,
      right: 0.81,
      windows: 0,
      glass: true,
    },
  ],
  [
    '0005849',
    { station: 6, edge: 3, length: 22.8, wall: brick, doors: 3, left: 0.08, right: 0.69, windows: 0 },
  ],
  [
    '0003157',
    { station: 10, edge: 11, length: 28.9, wall: brick, doors: 2, left: 0.37, right: 0.79, windows: 0 },
  ],
  [
    '0004379',
    { station: 11, edge: 7, length: 22.1, wall: brick, doors: 3, left: 0.06, right: 0.94, windows: 3 },
  ],
  [
    '0004939',
    {
      station: 12,
      edge: 0,
      length: 18.5,
      wall: 0xc67955,
      doors: 3,
      left: 0.03,
      right: 0.97,
      windows: 7,
      glass: true,
    },
  ],
  [
    '0003707',
    { station: 13, edge: 1, length: 30, wall: 0x333435, doors: 2, left: 0.07, right: 0.67, windows: 0 },
  ],
  [
    '0006842',
    {
      station: 16,
      edge: 2,
      length: 12.5,
      wall: 0x787574,
      doors: 2,
      left: 0.1,
      right: 0.75,
      windows: 0,
      glass: true,
    },
  ],
  [
    '0005268',
    { station: 19, edge: 1, length: 17, wall: 0xd5b48c, doors: 3, left: 0.055, right: 0.96, windows: 0 },
  ],
  [
    '0007777',
    { station: 21, edge: 2, length: 12.1, wall: white, doors: 2, left: 0.05, right: 0.88, windows: 2 },
  ],
  [
    '0008156',
    {
      station: 24,
      edge: 0,
      length: 9.1,
      wall: 0xd19e76,
      doors: 1,
      left: 0.27,
      right: 0.73,
      windows: 3,
      arch: true,
    },
  ],
  [
    '0007587',
    { station: 25, edge: 1, length: 16.9, wall: 0x9d5745, doors: 2, left: 0.37, right: 0.965, windows: 4 },
  ],
  [
    '0018717',
    { station: 28, edge: 0, length: 10.4, wall: 0xd6986b, doors: 2, left: 0.045, right: 0.955, windows: 5 },
  ],
  [
    '0008081',
    {
      station: 29,
      edge: 1,
      length: 15.2,
      wall: 0xdbcfb9,
      doors: 2,
      left: 0.045,
      right: 0.7,
      windows: 3,
      glass: true,
    },
  ],
  [
    '0006726',
    {
      station: 31,
      edge: 4,
      length: 15.3,
      wall: 0xe6d2c7,
      doors: 2,
      left: 0.075,
      right: 0.925,
      windows: 2,
      arch: true,
    },
  ],
  [
    '0010648',
    { station: 32, edge: 8, length: 11.2, wall: 0x68646b, doors: 2, left: 0.12, right: 0.88, windows: 1 },
  ],
  ['0002522', { station: 35, edge: 0, length: 21, wall: white, doors: 1, left: 0.4, right: 0.6, windows: 6 }],
  [
    '0013176',
    { station: 37, edge: 5, length: 9.2, wall: 0xc2a384, doors: 1, left: 0.27, right: 0.73, windows: 1 },
  ],
  [
    '0004957',
    { station: 38, edge: 2, length: 21.3, wall: cream, doors: 4, left: 0.045, right: 0.955, windows: 5 },
  ],
  [
    '0010508',
    {
      station: 40,
      edge: 12,
      length: 10.9,
      wall: white,
      doors: 2,
      left: 0.08,
      right: 0.92,
      windows: 4,
      arch: true,
    },
  ],
  [
    '0014574',
    { station: 41, edge: 2, length: 8.5, wall: 0xcc8054, doors: 1, left: 0.22, right: 0.78, windows: 1 },
  ],
  [
    '0005341',
    {
      station: 51,
      edge: 2,
      length: 11.8,
      wall: white,
      doors: 2,
      left: 0.05,
      right: 0.95,
      windows: 0,
      glass: true,
    },
  ],
])

// The old fireboat house occupies only the landward part of an L-shaped
// wharf. Keep the deck separate from the walls, inset and collision shape.
// Simplified from OpenStreetMap way 104599984, © OpenStreetMap contributors.
export const fireboatHouse: Building = {
  id: '0002522',
  base: 3,
  top: 11.65,
  p: [
    [1758.87, 479.06],
    [1763.84, 499.36],
    [1777.56, 496.04],
    [1772.59, 475.74],
  ],
}

const red = 0x9f2724,
  dark = 0x31292a,
  glass = 0x365264
function windowGroup(
  w: Wall,
  x: number,
  y: number,
  width: number,
  height: number,
  panes: number,
  trim = cream,
) {
  w.face('flat', trim, x - width / 2 - 0.07, y - 0.07, width + 0.14, height + 0.14, 0.11)
  w.face('flat', glass, x - width / 2, y, width, height, 0.125)
  w.face('flat', 0x73929f, x - width / 2, y + height * 0.72, width, height * 0.24, 0.13)
  for (let j = 1; j < panes; j++)
    w.face('flat', trim, x - width / 2 + (width * j) / panes - 0.026, y, 0.052, height, 0.15)
  w.ledge(trim, x, y - 0.08, width + 0.22, 0.09, 0.21, 0.105)
}

function arch(w: Wall, x: number, spring: number, r: number, color: number, out: number) {
  const point = (i: number) =>
    w.pt(x + Math.cos((i * Math.PI) / 20) * r, spring + Math.sin((i * Math.PI) / 20) * r, out)
  for (let i = 0; i < 20; i++) w.b.triangle('flat', color, w.pt(x, spring, out), point(i), point(i + 1))
}

function legend(
  w: Wall,
  owned: MeshLambertMaterial[],
  n: number,
  x: number,
  y: number,
  width: number,
  label: string,
  ink: string,
  out = 0.38,
) {
  const key = 'engine-sign-' + n + '-' + label
  const pixels = Math.max(96, Math.round(width / 0.76 * 96))
  const { g, material } = canvasMaterial(pixels, 96)
  w.b.materials[key] = material
  owned.push(material)
  g.fillStyle = ink
  g.font = 'bold 65px sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(label, pixels / 2, 49, pixels - 8)
  w.face(key, 0xffffff, x - width / 2, y - 0.38, width, 0.76, out)
}

function bay(w: Wall, front: Front, x: number, width: number, lintel: number) {
  const n = front.station,
    radius = width / 2
  const [px, , pz] = w.pt(x, 0)
  const sill = w.b.at(px, pz) - 0.2
  const spring = lintel - (front.arch ? radius : 0)
  const height = spring - sill
  if (height <= 0.2) return
  const paint = n === 5 || n === 17 && x < w.len * 0.6 ? 0x80342a : n === 51 || (n === 17 && x > w.len * 0.6) ? white : n === 35 ? steel : red
  const casing = n === 24 && front.arch ? 0.94 : n === 37 ? 0.55 : 0.15
  if (front.arch) {
    arch(w, x, spring, radius + casing, cream, 0.09)
    arch(w, x, spring, radius, dark, 0.11)
    arch(w, x, spring, radius - 0.13, paint, 0.13)
  }
  w.face(
    'flat',
    cream,
    x - radius - casing,
    n === 24 && front.arch ? spring - 0.08 : sill,
    width + 2 * casing,
    n === 24 && front.arch ? 0.08 : height + (front.arch ? 0 : casing),
    0.09,
  )
  w.face('flat', dark, x - radius, sill, width, height, 0.11)
  w.face('flat', paint, x - radius + 0.12, sill, width - 0.24, height - (front.arch ? 0 : 0.12), 0.13)
  for (let j = 0; j < 2; j++)
    w.ledge(
      n === 13 ? steel : front.wall,
      x + (j ? 1 : -1) * (radius + 0.085),
      sill + height / 2,
      0.17,
      height,
      0.36,
      0.16,
    )
  if (!front.arch) w.ledge(n === 13 ? steel : cream, x, spring + 0.08, width + 0.35, 0.16, 0.37, 0.17)
  if (n === 16 || n === 35) {
    for (let i = 0; i < 4; i++) {
      const u = x - radius + 0.12 + ((width - 0.24) * i) / 4
      w.face('flat', dark, u, sill, 0.045, height - 0.12, 0.15)
      w.face('flat', glass, u + 0.14, sill + height * 0.49, (width - 0.24) / 4 - 0.26, height * 0.38, 0.17)
    }
  } else {
    for (let y = sill + 0.31; y < spring - 0.2; y += 0.3)
      w.face('flat', n === 51 || paint === white ? 0xafacad : 0x751a1b, x - radius + 0.12, y, width - 0.24, 0.025, 0.15)
    if (front.glass) {
      for (let j = 0; j < (n === 51 ? 6 : 1); j++) {
        const panes = n === 5 ? 4 : 5
        const step = (width - 0.36) / panes
        for (let k = 0; k < panes; k++)
          w.face(
            'flat',
            glass,
            x - radius + 0.18 + step * k,
            spring - (n === 5 ? 1.87 : 0.91) - 0.58 * j,
            step - (n === 5 ? 0.19 : 0.07),
            n === 5 ? 1.32 : 0.49,
            0.17,
          )
      }
    }
  }
}

const bands: Record<number, number> = {
  1: 0x8b8580,
  10: 0xbdb099,
  11: 0xf5efbb,
  12: white,
  13: 0xb0aba5,
  17: 0x7b7877,
  38: 0x82aaa8,
  41: 0xd18b62,
}
const windowWidths: Record<number, number> = {
  12: 1.05,
  17: 2.74,
  24: 0.98,
  25: 1.03,
  28: 0.5,
  29: 1.36,
  31: 3.72,
  35: 1.1,
  37: 3.04,
  40: 0.86,
}
const centers: Record<number, number[]> = {
  1: [0.195, 0.51],
  12: [0.15, 0.265, 0.38, 0.5, 0.62, 0.735, 0.85],
  24: [0.28, 0.5, 0.72],
  29: [0.25, 0.55, 0.73],
  35: [0.09, 0.23, 0.42, 0.58, 0.77, 0.91],
  40: [0.19, 0.32, 0.68, 0.81],
}

function disk(w: Wall, x: number, y: number, r: number, color: number) {
  const rim = (i: number) =>
    w.pt(x + r * Math.cos((i * Math.PI) / 16), y + r * Math.sin((i * Math.PI) / 16), 0.21)
  for (let i = 0; i < 32; i++) w.b.triangle('flat', color, w.pt(x, y, 0.21), rim(i), rim(i + 1))
}

function fireboatRoofAndApron(w: Wall, top: number) {
  const l = w.len,
    tile = 0x83483b
  const a = w.pt(-0.85, top, 0.9),
    b = w.pt(l + 0.85, top, 0.9),
    c = w.pt(l + 0.85, top, -14.9),
    d = w.pt(-0.85, top, -14.9)
  const left = w.pt(6, top + 1.35, -7),
    right = w.pt(l - 6, top + 1.35, -7)
  w.b.quad('flat', tile, a, b, right, left)
  w.b.triangle('flat', tile, b, c, right)
  w.b.quad('flat', tile, c, d, left, right)
  w.b.triangle('flat', tile, d, a, left)
  w.ledge(0x624335, l / 2, top - 0.1, l + 1.7, 0.24, 1.1, 0.36)
  // Follow the wharf grade in small cells so the apron stays at street level.
  const ground = (u: number, v: number) => {
    const point = w.pt(u, 0, v)
    point[1] = w.b.at(point[0], point[2]) + 0.055
    return point
  }
  for (let i = 0; i < 14; i++)
    for (let j = 0; j < 8; j++) {
      const u = i * 2 - 3.5,
        v = j * 2
      w.b.quad('flat', 0xb5aca3, ground(u, v), ground(u, v + 2), ground(u + 2, v + 2), ground(u + 2, v))
    }
}

// Separate the low left engine house on Hoffman from the taller arched hall.
// The source ring follows the two roofs around the back and down the alley.
export function engine24(b: Batch, lot: Building, owned: MeshLambertMaterial[], near: boolean) {
  const { id, p } = lot
  if (id !== '0008156' || p.length !== 10 || p[0][0] !== -3442.85) return
  const hall = [...p.slice(0, 6), p[9]]
  const wing = p.slice(5)
  const parts: Part[] = []
  for (const [outline, high] of [[hall, true], [wing, false]] as const) {
    const top = high ? lot.top : b.at(...p[8]) + 6.1
    const base = Math.min(...outline.map(q => b.at(...q))) - 1
    parts.push({ p: outline, base, top })
    roof(b, outline, top, high ? 0x948981 : 0xb2a695)
    for (const [i, point] of outline.entries()) {
      const w = new Wall(b, ...point, ...outline[(i + 1) % outline.length])
      if (high && i === 0 && stationFront(w, id, i, base, top, owned, near)) continue
      w.face('flat', high ? 0xd19e76 : 0xc8ac99, 0, base, w.len, top - base)
      if (!high && i === 3) {
        const front = fronts.get(id)!
        const x = w.len * 0.59
        bay(w, { ...front, arch: false }, x, 4.25, top - 1.72)
        w.ledge(0xa9b2b1, w.len / 2, top - 1.11, w.len, 1.02, 0.27, 0.14)
        for (let j = 0; j < 8; j++)
          w.face('flat', steel, 0.37 + j * 0.91, top - 1.12, 0.49, 0.079, 0.3)
      }
    }
  }
  return recordProfile(lot, parts)
}

// The return walls of these stations are also visible from the approach.
// Match the whole plan before applying any numbered edge to a new survey.
const returns: Record<number, [number, number]> = {
  19: [10, -7174.66], 20: [12, -4788.62], 21: [8, -3003.49],
  32: [10, -2025.84], 39: [16, -5208.64], 40: [14, -6525.19],
}

export function stationReturn(w: Wall, lot: Building, edge: number, base: number, top: number) {
  const f = fronts.get(lot.id)
  if (!f || edge === f.edge) return false
  const n = f.station, guard = returns[n]
  if (!guard || lot.p.length !== guard[0] || lot.p[0][0] !== guard[1]) return false
  const l = w.len, mid = l / 2
  const [x, , z] = w.pt(mid, 0)
  const floor = w.b.at(x, z)
  w.face('flat', f.wall, 0, base, l, top - base)
  w.ledge(n === 39 || n === 40 ? 0x73483e : cream, mid, top - 0.1, l, 0.21, 0.42, 0.14)
  if (n === 19 && edge === 3) {
    serviceDoor(w, mid - 0.65, floor, red)
    windowGroup(w, mid - 0.65, floor + 4.72, 1.59, 2.17, 2, steel)
    for (const h of [0.96, 1.46]) w.ledge(steel, mid, floor + h, l, 0.05, 0.06, 0.46)
    for (let u = 0.3; u < l; u += 0.63) w.ledge(steel, u, floor + 0.73, 0.035, 1.46, 0.04, 0.46)
  } else if (n === 39 && edge === 2) {
    serviceDoor(w, mid, floor, red)
    w.ledge(0x744032, mid, floor + 2.6, l, 0.19, 0.94, 0.43)
  } else if ((n === 40 || n === 39) && l > 6) {
    for (let u = 1.9; u < l - 1; u += 4.35)
      windowGroup(w, u, top - 2.79, 1.03, 1.79, 2, steel)
  }
  return true
}

function serviceDoor(w: Wall, x: number, floor: number, paint = steel) {
  w.face('flat', dark, x - 0.64, floor - 0.22, 1.28, 2.69, 0.1)
  w.face('flat', paint, x - 0.58, floor - 0.2, 1.16, 2.59, 0.13)
  w.face('flat', glass, x - 0.43, floor + 1.18, 0.86, 1, 0.16)
  w.ledge(cream, x + 0.39, floor + 1.04, 0.18, 0.045, 0.09, 0.16)
}

function balcony(w: Wall, x: number, y: number, width: number) {
  w.ledge(steel, x, y, width, 0.1, 0.48, 0.24)
  w.ledge(steel, x, y + 0.57, width, 0.052, 0.05, 0.45)
  for (let k = 0; k < 12; k++)
    w.ledge(steel, x + width * (k / 11 - 0.5), y + 0.29, 0.032, 0.56, 0.032, 0.45)
}

// Architectural details visible in the paired street photographs.
function stationTrim(w: Wall, f: Front, floor: number, lintel: number, top: number, y: number, wh: number) {
  const n = f.station, l = w.len, mid = l / 2
  if (n === 3) {
    windowGroup(w, l * 0.86, top - 5.3, 1.2, 5.17, 1, steel)
    for (let k = 1; k <= 4; k++) w.ledge(steel, l * 0.86, top - k, 1.12, 0.055, 0.08, 0.21)
  } else if (n === 5) {
    serviceDoor(w, 1.74, floor, 0x482d2c)
    w.ledge(0x263a43, mid, top - 0.04, l, 0.17, 0.65, 0.31)
  } else if (n === 6) {
    const a = l * f.left, width = l * (f.right - f.left)
    const middle = a + width / 2
    windowGroup(w, middle, lintel + 1.25, width, Math.max(top - lintel - 1.75, 0.5), 12)
    w.ledge(0xb6afa5, middle, lintel + 0.7, width, 1.19, 0.46, 0.22)
    for (let j = 0; j <= 3; j++)
      w.ledge(cream, a + j * width / 3, (top + floor) / 2, 0.21, top - floor, 0.48, 0.21)
    serviceDoor(w, l * 0.77, floor, cream)
  } else if (n === 10) {
    serviceDoor(w, l * 0.895, floor, 0x823e35)
    w.ledge(cream, l * 0.89, floor + 2.76, l * 0.19, 0.44, 0.32, 0.21)
  } else if (n === 11) {
    w.ledge(steel, mid, lintel + 0.18, l + 0.47, 0.21, 1.31, 0.55)
    w.ledge(cream, mid, top, l + 0.46, 0.28, 0.91, 0.39)
    // The upstairs ribbon rounds the right corner above the apron.
    const radius = 1.48, a = l - radius
    w.ledge(bands[11], a / 2, (lintel + top) / 2 + 0.17, a, top - lintel - 0.34, radius, radius / 2)
    const ribbon = new Wall(w.b, w.x - w.dz * radius, w.z + w.dx * radius,
      w.x - w.dz * radius + a * w.dx, w.z + w.dx * radius + a * w.dz)
    for (const u of [0.155, 0.5, 0.845]) windowGroup(ribbon, l * u, y, 3.65, wh, 3, white)
    const curve = (k: number, h: number, d = 0) =>
      w.pt(a + (radius + d) * Math.sin(k * Math.PI / 16), h, (radius + d) * Math.cos(k * Math.PI / 16))
    for (let k = 0; k < 8; k++) {
      const low = lintel + 0.34
      w.b.quad('flat', bands[11], curve(k, low), curve(k + 1, low), curve(k + 1, top), curve(k, top))
      w.b.triangle('flat', cream, w.pt(a, top), curve(k, top), curve(k + 1, top))
      w.b.triangle('flat', steel, w.pt(a, low), curve(k + 1, low), curve(k, low))
      w.b.quad('flat', glass, curve(k, y, 0.03), curve(k + 1, y, 0.03),
        curve(k + 1, y + wh, 0.03), curve(k, y + wh, 0.03))
      if (k % 2 === 0) w.b.rod(white, curve(k, y, 0.05), curve(k, y + wh, 0.05), 0.05)
    }
  } else if (n === 12) {
    for (let k = 0; k <= 3; k++) {
      const x = l * (f.left + k * (f.right - f.left) / 3)
      w.ledge(0xb66d51, x, (floor + lintel) / 2, 0.62, lintel - floor, 0.52, 0.2)
      for (let row = 1; row < 23; row++)
        w.ledge(0xe6bd97, x, floor + row * 0.2, 0.62, 0.018, 0.02, 0.46)
      w.ledge(red, x, floor + 1.72, 0.14, 0.48, 0.11, 0.5)
    }
    w.ledge(white, mid, lintel + 0.21, l, 0.32, 0.89, 0.35)
  } else if (n === 13) {
    for (const x of [l * 0.82, l * 0.94]) w.ledge(steel, x, top - 1.3, 0.14, 2.56, 0.34, 0.16)
  } else if (n === 16) {
    serviceDoor(w, l * 0.89, floor, 0x85867d)
    w.ledge(steel, l * 0.425, lintel + 0.68, l * 0.66, 0.89, 0.19, 0.12)
    for (let row = 0; row < 3; row++)
      w.ledge(steel, mid, top - 0.22 - row * 0.18, l, 0.1, 0.41, 0.26)
  } else if (n === 17) {
    w.ledge(cream, mid, lintel + 0.25, l + 0.15, 0.22, 0.69, 0.28)
    w.ledge(bands[17], l * 0.935, floor + 3.54, l * 0.13, 2.09, 0.09, 0.07)
  } else if (n === 19) {
    const a = w.pt(-0.44, top, 0.65), b = w.pt(l + 0.48, top + 1.37, 0.65)
    w.b.triangle('flat', f.wall, w.pt(0, top, 0.02), w.pt(l, top, 0.02), w.pt(l, top + 1.37, 0.02))
    w.b.quad('flat', 0x796554, a, b, w.pt(l + 0.48, top + 1.37, -8), w.pt(-0.44, top, -8))
    w.b.rod(0x624238, a, b, 0.19, 'matte', 'box')
    w.b.quad('flat', f.wall, w.pt(l, top), w.pt(l, top, -8), w.pt(l, top + 1.37, -8), w.pt(l, top + 1.37))
    w.b.triangle('flat', f.wall, w.pt(0, top, -8), w.pt(l, top + 1.37, -8), w.pt(l, top, -8))
    windowGroup(w, mid, y - 0.22, l * 0.72, 1.36, 10, steel)
    w.ledge(steel, mid, y + 0.48, l * 0.72, 0.074, 0.07, 0.18)
  } else if (n === 20) {
    const step = l * (f.right - f.left) / 3
    for (let j = 0; j < 3; j++) {
      const x = f.left * l + (j + 0.5) * step
      w.ledge(0xa27269, x, (lintel + y) / 2, step - 0.25, y - lintel - 0.07, 0.15, 0.13)
      for (let v = -2; v <= 2; v++) w.ledge(cream, x + v * step / 6, (lintel + y) / 2, 0.045, y - lintel, 0.05, 0.23)
    }
  } else if (n === 21) {
    w.ledge(cream, mid, top, l + 0.56, 0.21, 1.19, 0.55)
    for (let j = 0; j <= 2; j++)
      w.ledge(white, l * (f.left + (f.right - f.left) * j / 2), (floor + lintel) / 2, 0.56, lintel - floor, 0.6, 0.25)
  } else if (n === 25) {
    w.ledge(f.wall, 0.67 * l, top + 0.31, l * 0.66, 0.81, 0.46, 0.09)
    w.ledge(0x74352a, 0.67 * l, top + 0.75, l * 0.68, 0.16, 0.63, 0.15)
    w.ledge(cream, 0.67 * l, lintel + 0.38, l * 0.64, 0.61, 0.37, 0.21)
    windowGroup(w, l * 0.2, floor + 1.14, 2.55, 2.58, 3, steel)
    windowGroup(w, l * 0.22, y - 0.34, 2.05, 1.34, 2, steel)
  } else if (n === 29) {
    const height = Math.min(1.62, top - lintel - 1.15)
    if (height > 0) w.ledge(0x89806f, mid, lintel + height / 2, l + 0.15, height, 0.51, 0.21)
    w.ledge(0x332521, l * 0.84, floor + 2.51, 1.64, 1.18, 0.13, 0.12)
    for (const u of [0.032, 0.74]) w.ledge(steel, l * u, floor + 3.21, 0.23, 0.49, 0.36, 0.17)
  } else if (n === 31) {
    serviceDoor(w, l - 1.22, floor, cream)
    for (const u of [0.065, 0.5, 0.935]) {
      w.ledge(red, l * u, floor + 3.32, 0.2, 0.34, 0.26, 0.18)
      for (let i = -1; i <= 1; i++)
        w.ledge(cream, l * u + i * 0.37, (lintel + top) / 2, 0.18, top - lintel - 0.55, 0.31, 0.14)
    }
  } else if (n === 32) {
    for (let u = 0.21; u < 0.98; u += 0.29)
      w.ledge(white, l * u, lintel + 0.28, 0.29, 0.17, 0.54, 0.28)
  } else if (n === 37) {
    w.ledge(cream, mid, lintel + 0.48, 4.72, 0.88, 0.36, 0.19)
    for (const x of [mid - 1.99, mid + 1.99])
      w.ledge(steel, x, floor + 3.84, 0.23, 0.65, 0.32, 0.28)
  } else if (n === 38) {
    w.ledge(cream, mid, lintel + 0.16, l, 0.34, 0.9, 0.4)
    for (let j = 0; j <= 4; j++)
      w.ledge(0xcbaa83, l * (f.left + (f.right - f.left) * j / 4), (floor + lintel) / 2, 0.53, lintel - floor, 0.46, 0.23)
  } else if (n === 40) {
    for (const u of [0.255, 0.745]) balcony(w, l * u, y - 0.14, 2.73)
    for (const u of [0.08, 0.31, 0.69, 0.92]) {
      const h = top + 4.9 * Math.min(u, 1-u) - 0.27
      w.b.rod(0x703827, w.pt(l * u, h - 0.42, 0.03), w.pt(l * u, h, 0.59), 0.16, 'matte', 'box')
    }
  } else if (n === 41) {
    serviceDoor(w, 0.98, floor, steel)
    for (const h of [y, y + wh]) w.ledge(steel, mid, h, l * 0.83, 0.16, 0.45, 0.2)
    w.ledge(steel, mid, y + wh * 0.46, l * 0.79, 0.082, 0.17, 0.21)
  }
}

// Match only the inspected wall. Preserve unrelated photos and avoid placing
// a bay on clipped polygons or a future revision with a different edge order.
export function stationFront(
  w: Wall,
  id: string,
  edge: number,
  base: number,
  top: number,
  owned: MeshLambertMaterial[],
  near: boolean,
) {
  const f = fronts.get(id)
  const l = w.len,
    mid = l / 2
  if (!f || edge !== f.edge || Math.abs(l - f.length) > 0.3) return false
  const [x, , z] = w.pt(mid, 0)
  const floor = w.b.at(x, z),
    h = top - floor,
    n = f.station
  if (h < 5.3) return false
  const start = l * f.left,
    span = (f.right - f.left) * l,
    step = span / f.doors
  const lintel = floor + Math.min(h - 0.66, f.arch ? 5.65 : n === 13 ? 5.55 : 4.62)
  w.face('flat', f.wall, 0, base, l, top - base)
  const band = bands[n]
  if (band)
    w.face(
      'flat',
      band,
      n === 1 ? start : 0,
      lintel + 0.18,
      n === 1 ? span : n === 10 ? l * 0.63 : l,
      top - lintel - 0.18,
      0.05,
    )
  w.ledge(n === 24 || n === 25 || n === 37 ? f.wall : cream, mid, top - 0.08, l + 0.18, 0.19, 0.5, 0.2)
  for (let j = 0; j < f.doors; j++) {
    const width = Math.min(n === 13 ? 8.1 : n === 31 ? 3.75 : 5.35, step - 0.46)
    bay(w, f, start + (j + 0.5) * step, width, lintel)
  }
  if (n === 5 || n === 16) {
    const a = n === 5 ? 0.02 : 0.09,
      b = n === 5 ? 0.98 : 0.93
    windowGroup(
      w,
      mid,
      lintel + 1.22,
      l * (b - a),
      Math.max(0.65, top - lintel - 1.58),
      n === 5 ? 11 : 6,
      steel,
    )
    if (n === 5)
      for (let j = 1; j <= 3; j++)
        w.ledge(0x728485, mid, lintel + 1.2 + (j * (top - lintel - 1.5)) / 4, l, 0.075, 0.43, 0.22)
    else
      for (let y = floor; y < lintel + 1; y += 0.16)
        w.face('flat', 0x26292c, l * 0.8, y, l * 0.16, 0.055, 0.13)
  }
  if (n === 1) {
    windowGroup(w, 0.81 * l, floor + 0.1, l * 0.11, h - 0.62, 2, steel)
    for (let k = 0; k < 3; k++)
      w.ledge(steel, 0.81 * l, floor + h * (0.28 + k * 0.3), l * 0.115, 0.07, 0.2, 0.15)
    for (let k = 0; k < 78; k++)
      w.face('flat', 0xb0ada9, start + (k * span) / 78, lintel + 0.3, 0.05, top - lintel - 0.5, 0.19)
  }
  if (n === 13) {
    disk(w, 0.11 * l, top - 1.88, 0.95, 0xb05247)
    windowGroup(w, 0.83 * l, floor + 0.32, 0.26 * l, lintel - floor - 0.54, 5, steel)
  }
  if (n === 35) {
    fireboatRoofAndApron(w, top)
    for (const i of [0.09, 0.23, 0.77, 0.91]) windowGroup(w, i * l, floor + 1, 1.05, 2.32, 2, steel)
  }
  const upperY = lintel + (top - lintel) * (n === 29 ? 0.48 : n === 41 || n === 24 ? 0.45 : n === 40 ? 0.29 : 0.31)
  const wh = Math.max(0.48, Math.min([17, 20, 21, 29, 11].includes(n) ? 1.11 : [40, 25].includes(n) ? 1.34 : n === 12 ? 1.54 : 2.25, top - upperY - 0.54))
  const width = windowWidths[n] ?? (n === 32 || n === 41 ? l * 0.79 : (span / Math.max(1, f.windows)) * 0.68)
  for (let j = 0; j < f.windows; j++) {
    const t = (j + 0.5) / f.windows
    const u = [31, 25, 6, 19, 17, 20, 39].includes(n) ? start + span * t : l * (centers[n]?.[j] ?? t)
    const narrow = n === 38 && j === 2
    const size = narrow ? 0.59 : width
    windowGroup(
      w,
      u,
      upperY,
      size,
      wh,
      n === 37 ? 2 : Math.max(1, Math.round(size / 1.04)),
      n === 25 || n === 40 ? steel : white,
    )
    if (n === 40 || n === 25) arch(w, u, upperY + wh, width / 2, glass, 0.13)
    if (n === 12 || n === 37 || n === 17 || n === 38 || n === 31 || n === 11)
      w.ledge(white, u, upperY + wh * 0.57, size, 0.052, 0.07, 0.18)
  }
  stationTrim(w, f, floor, lintel, top, upperY, wh)
  if (n === 37 || n === 31) {
    w.ledge(cream, mid, top - 0.6, l + 0.26, 0.24, 0.67, 0.25)
    for (let u = 0.28; u < l; u += 0.49) w.ledge(cream, u, top - 0.9, 0.16, 0.4, 0.27, 0.13)
  }
  if (n === 29 || n === 21 || n === 41 || n === 16 || n === 1 || n === 13)
    w.ledge(n === 21 ? cream : steel, mid, lintel + 0.31, l, 0.21, 0.92, 0.41)
  if (n === 10) {
    windowGroup(w, 0.27 * l, top - 2.05, l * 0.44, 1.4, 6)
    w.face('flat', 0x81352b, l * 0.81, floor, l * 0.15, 3.9, 0.14)
  }
  if (n === 51) {
    const ridge = top + 2.61, peak = w.pt(mid, ridge, -4.84)
    const a = w.pt(-0.56, top, 0.62), c = w.pt(l + 0.56, top, 0.62)
    const d = w.pt(mid, ridge, -12)
    w.b.triangle('flat', 0x874936, a, c, peak)
    for (const [edge, u] of [[a, -0.56], [c, l + 0.56]] as const) {
      w.b.quad('flat', 0x874936, edge, peak, d, w.pt(u, top, -12))
      w.b.rod(0x6a382c, edge, peak, 0.09)
    }
    w.ledge(white, mid, top + 0.77, 2.98, 1.54, 3.7, -1.73)
    w.b.triangle('flat', white, w.pt(mid - 1.49, top + 1.54, 0.12), w.pt(mid + 1.49, top + 1.54, 0.12), w.pt(mid, ridge, 0.12))
    for (const side of [-1, 1]) {
      const u = mid + 1.58 * side
      w.b.quad('flat', 0x5c5147, w.pt(u, top + 1.54, 0.46), w.pt(mid, ridge, 0.46), peak, w.pt(u, top + 1.54, -4.84))
    }
    windowGroup(w, mid, top + 0.15, 2.57, 1.24, 3, steel)
  }
  if (n === 40 || n === 39) {
    const ridge = top + 2.45
    w.b.triangle('flat', white, w.pt(0, top), w.pt(l, top), w.pt(mid, ridge))
    for (const u of [0, l]) {
      w.b.quad(
        'flat',
        0x944936,
        w.pt(u, top, 0.65),
        w.pt(mid, ridge, 0.65),
        w.pt(mid, ridge, -9),
        w.pt(u, top, -9),
      )
      w.b.rod(0x703827, w.pt(u, top, 0.65), w.pt(mid, ridge, 0.65), 0.19, 'matte', 'box')
    }
    if (n === 39) disk(w, mid, top + 0.64, 0.34, steel)
  }
  if (near) {
    if (n === 1) legend(w, owned, n, l * 0.932, top - 0.69, 2.71, 'S F F D', '#eee8dc')
    if (n === 16) legend(w, owned, n, l * 0.425, lintel + 0.68, 7.75, 'SAN FRANCISCO FIRE DEPARTMENT', '#f7f3eb')
    if (n === 13) legend(w, owned, n, l * 0.37, lintel + 0.29, 1.14, '13', '#d9a75b', 0.9)
    if (n === 17) legend(w, owned, n, l * 0.935, floor + 3.61, 1.97, 'S F F D', '#302e33')
    if (n === 29) legend(w, owned, n, l * 0.84, floor + 3.92, 2.12, 'S F F D', '#72382c')
    if (n === 1 || n === 16 || n === 29)
      legend(
        w,
        owned,
        n,
        l * (n === 1 ? 0.932 : n === 16 ? 0.88 : 0.84),
        n === 29 ? floor + 2.51 : n === 16 ? lintel + 0.69 : top - 1.46,
        1.32,
        String(n),
        '#fff9db',
      )
    else if (n === 5 || n === 10)
      legend(
        w,
        owned,
        n,
        l * (n === 5 ? 0.49 : 0.89),
        lintel + 0.68,
        l * (n === 5 ? 0.65 : 0.18),
        n === 5 ? 'SAN FRANCISCO FIRE DEPARTMENT    5' : 'SFFD FIRE MUSEUM',
        '#eee8dc',
      )
    else if (n === 6 || n === 13 || n === 41 || n === 12 || n === 24 || n === 28 || n === 40 || n === 35) {
      const pos = n === 6 ? 0.84 : n === 13 ? 0.11 : 0.5
      legend(
        w,
        owned,
        n,
        l * pos,
        n === 6 || n === 13 ? top - 1.88 : lintel + (n === 24 ? 0.39 : 0.63),
        n === 28 || n === 35 ? 4.7 : 2.65,
        n === 24 ? 'ENGINE NO. 24' : n === 28 ? 'SFFD ENGINE CO. 28' : 'S F F D',
        n === 6 ? '#eee1cb' : '#6a382c',
      )
    }
  }
  return true
}

// Traversable concrete from each group of doors to the near edge of the
// mapped road. Index both ends so crossing a tile seam keeps the same cut.
// Each row contains the center of the apron at the wall, its curb end and width.
const aprons: [Point, Point, number][] = [
  [[218.74, 1442.28], [214.91, 1437.04], 17.34],  // 1
  [[-978.23, 431.81], [-978.24, 426.99], 7.53],  // 3
  [[-2064.71, 970.71], [-2055.95, 970.70], 18.26],  // 5
  [[-2334.65, 2430.43], [-2341.73, 2430.01], 14.39],  // 6
  [[-3370.00, 172.76], [-3361.19, 172.44], 12.63],  // 10
  [[-2259.59, 4513.30], [-2260.48, 4523.35], 19.93],  // 11
  [[-4266.10, 2525.69], [-4260.38, 2525.65], 17.85],  // 12
  [[726.05, -278.52], [721.84, -278.53], 18.48],  // 13
  [[-2281.25, -1116.97], [-2281.38, -1122.20], 8.57],  // 16
  [[985.76, 7395.41], [991.84, 7389.19], 16.68],  // 17
  [[-7190.91, 6053.76], [-7193.31, 6048.06], 15.87],  // 19
  [[-4796.95, 3815.29], [-4794.59, 3806.35], 16.16],  // 20
  [[-2996.07, 1375.69], [-2996.09, 1371.41], 10.48],  // 21
  [[-3442.49, 3817.51], [-3437.16, 3817.93], 4.65],  // 24
  [[-3446.34, 3824.87], [-3437.81, 3825.58], 5.04],  // 24 left wing
  [[154.06, -1155.79], [149.48, -1155.79], 9.98],  // 28
  [[-45.62, 2899.80], [-51.92, 2899.26], 10.41],  // 29
  [[-5571.70, 478.49], [-5563.00, 479.43], 13.49],  // 31
  [[-2015.05, 5922.95], [-2014.16, 5918.96], 8.97],  // 32
  [[1761.36, 489.21], [1737.29, 495.10], 7.40],  // 35
  [[273.21, 3933.06], [281.10, 3933.71], 4.69],  // 37
  [[-1840.82, -12.87], [-1840.84, -7.28], 19.84],  // 38
  [[-5214.32, 4998.55], [-5216.66, 4988.93], 8.66],  // 39
  [[-6510.61, 3951.35], [-6500.94, 3952.37], 9.62],  // 40
  [[-598.23, -248.69], [-591.25, -248.95], 5.23],  // 41
  [[-3871.66, -1712.34], [-3887.51, -1725.66], 14.00],  // 51
]
const byTile = new Map<string, typeof aprons>()
for (const apron of aprons) {
  const [[a, b], [u, v], width] = apron
  const margin = width / 2 + 3
  for (let i = Math.floor((Math.min(a, u) - margin) / 250); i <= Math.floor((Math.max(a, u) + margin) / 250); i++)
    for (let j = Math.floor((Math.min(b, v) - margin) / 250); j <= Math.floor((Math.max(b, v) + margin) / 250); j++) {
      const key = i * 250 + '_' + j * 250
      const local = byTile.get(key) ?? []
      local.push(apron)
      byTile.set(key, local)
    }
}

export function engineDrives(x: number, z: number, visit: (at: Point, curb: Point, width: number) => void) {
  const local = byTile.get(x + '_' + z)
  if (local) for (const [at, curb, width] of local) visit(at, curb, width)
}
