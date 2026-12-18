import type { MeshLambertMaterial } from 'three'
import type { Building, Wall } from './geometry'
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
    { station: 1, edge: 3, length: 27.6, wall: steel, doors: 3, left: 0.04, right: 0.65, windows: 3 },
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
    { station: 6, edge: 3, length: 22.8, wall: brick, doors: 3, left: 0.08, right: 0.69, windows: 3 },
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
      wall: 0x524f4b,
      doors: 2,
      left: 0.1,
      right: 0.75,
      windows: 0,
      glass: true,
    },
  ],
  [
    '0005268',
    { station: 19, edge: 1, length: 17, wall: 0xd5b48c, doors: 3, left: 0.055, right: 0.96, windows: 1 },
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
      wall: 0xc48c64,
      doors: 1,
      left: 0.27,
      right: 0.73,
      windows: 3,
      arch: true,
    },
  ],
  [
    '0007587',
    { station: 25, edge: 1, length: 16.9, wall: 0x884137, doors: 2, left: 0.37, right: 0.965, windows: 4 },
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
    { station: 37, edge: 5, length: 9.2, wall: 0xab7957, doors: 1, left: 0.27, right: 0.73, windows: 1 },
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
) {
  const key = 'engine-sign-' + n
  const { g, material } = canvasMaterial(512, 96)
  w.b.materials[key] = material
  owned.push(material)
  g.fillStyle = ink
  g.font = 'bold 65px sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(label, 256, 49, 500)
  w.face(key, 0xffffff, x - width / 2, y - 0.38, width, 0.76, 0.33)
}

function bay(w: Wall, front: Front, x: number, width: number, lintel: number) {
  const n = front.station,
    radius = width / 2
  const [px, , pz] = w.pt(x, 0)
  const sill = w.b.at(px, pz) - 0.2
  const spring = lintel - (front.arch ? radius : 0)
  const height = spring - sill
  if (height <= 0.2) return
  const paint = n === 51 || (n === 17 && x > w.len * 0.6) ? white : n === 35 ? steel : red
  const casing = n === 24 ? 0.94 : n === 37 ? 0.55 : 0.15
  if (front.arch) {
    arch(w, x, spring, radius + casing, cream, 0.09)
    arch(w, x, spring, radius, dark, 0.11)
    arch(w, x, spring, radius - 0.13, paint, 0.13)
  }
  w.face(
    'flat',
    cream,
    x - radius - casing,
    sill,
    width + 2 * casing,
    height + (front.arch ? 0 : casing),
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
      w.face('flat', n === 51 ? 0xafacad : 0x751a1b, x - radius + 0.12, y, width - 0.24, 0.025, 0.15)
    if (front.glass) {
      for (let j = 0; j < (n === 51 ? 6 : 1); j++) {
        const step = (width - 0.36) / 5
        for (let k = 0; k < 5; k++)
          w.face(
            'flat',
            glass,
            x - radius + 0.18 + step * k,
            spring - 0.91 - 0.58 * j,
            step - 0.07,
            0.49,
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
  17: 0x938378,
  38: 0x82aaa8,
  41: 0xd18b62,
}
const windowWidths: Record<number, number> = {
  24: 0.98,
  25: 1.03,
  28: 0.5,
  29: 1.36,
  31: 3.72,
  35: 1.1,
  37: 2.85,
  40: 0.86,
}
const centers: Record<number, number[]> = {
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
    for (let j = 0; j < 6; j++) {
      const u = i * 2 - 3.5,
        v = j * 2
      w.b.quad('flat', 0xb5aca3, ground(u, v), ground(u, v + 2), ground(u + 2, v + 2), ground(u + 2, v))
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
  w.face(f.wall === white || n === 29 || n === 13 ? 'flat' : 'stucco', f.wall, 0, base, l, top - base, 0, [
    0,
    0,
    l / 5,
    h / 5,
  ])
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
  const upperY = lintel + (top - lintel) * (n === 41 || n === 24 ? 0.45 : 0.31)
  const wh = Math.max(0.48, Math.min(n === 29 || n === 21 ? 1.13 : 2.25, top - upperY - 0.54))
  const width = windowWidths[n] ?? (n === 32 || n === 41 ? l * 0.79 : (span / Math.max(1, f.windows)) * 0.68)
  for (let j = 0; j < f.windows; j++) {
    const t = (j + 0.5) / f.windows
    const u = [31, 25, 6, 19, 17, 20, 39].includes(n) ? start + span * t : l * (centers[n]?.[j] ?? t)
    windowGroup(
      w,
      u,
      upperY,
      width,
      wh,
      Math.max(1, Math.round(width / 1.04)),
      n === 25 || n === 40 ? steel : white,
    )
    if (n === 40 || n === 25) arch(w, u, upperY + wh, width / 2, glass, 0.13)
    if (n === 40) w.ledge(steel, u, upperY + 0.16, width + 0.44, 0.07, 0.35, 0.24)
  }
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
  if (n === 51 || n === 40 || n === 39) {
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
    if (n === 51) windowGroup(w, mid, top + 0.04, 2.07, 1.1, 3, steel)
  }
  if (near) {
    if (n === 1 || n === 16 || n === 29)
      legend(
        w,
        owned,
        n,
        l * (n === 1 ? 0.932 : n === 16 ? 0.88 : 0.84),
        n === 29 ? floor + 2.8 : top - 1.46,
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
