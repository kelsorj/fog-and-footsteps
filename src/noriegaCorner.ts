// Noriega and 24th share a station across the x = -7000 tile seam.
// The local axes run along Noriega and south toward its north curb.
import type { MeshLambertMaterial } from 'three'
import { Wall, type Batch, type Building, type Point } from './geometry'
import { arch, ivory, point, ridge, shell, slate, volume, windowPane, type Part } from './houseDetails'
import { fuelPump, priceSign } from './fuelStation'
import { measuredHeight, recordProfile } from './surveyLevels'
import { artwork, lettering } from './waterfrontGeometry'

const origin: Point = [-7000, 3125]
const orange = 0xe95e27,
  blue = 0x284e79,
  aluminum = 0xd2d6d6
type Owned = MeshLambertMaterial[]

export function noriegaPaving(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(...origin)
  g.rotate(Math.atan(0.1))
  g.fillStyle = '#817d77'
  g.fillRect(-26, -11, 37, 38)
  g.fillStyle = '#a59f97'
  for (let u = -26; u < 11; u += 3.7) for (let v = -11; v < 27; v += 3.8) g.fillRect(u, v, 3.65, 3.75)
  g.restore()
}

export function stationDrives(cut: (a: Point, b: Point, radius: number) => void) {
  const at = (u: number, v: number): Point => [
    origin[0] + (u - 0.1 * v) / Math.sqrt(1.01),
    origin[1] + (0.1 * u + v) / Math.sqrt(1.01),
  ]
  for (const x of [-18, -1]) cut(at(x - 3.6, 27.3), at(x + 3.6, 27.3), 1.4)
  for (const z of [-6, 8]) cut(at(14.7, z - 3), at(14.7, z + 3), 1.4)
}

function canopy(w: Wall, main: boolean, top: number, near: boolean, owned: Owned) {
  const x = main ? -9 : 1.45,
    v = main ? 8.45 : -2.65
  const length = main ? 15.9 : 7.75,
    span = main ? 6.95 : 8.02
  const base = top - 0.97
  const roof = new Wall(
    w.b,
    ...point(w, x - span / 2, v + length / 2),
    ...point(w, x + span / 2, v + length / 2),
  )
  const parts = [volume(w, x, v, span, length, base, top)]
  w.ledge(ivory, x, base + 0.1, span, 0.2, length, v)
  ridge(roof, 0, span, base + 0.2, top - 0.07, length, aluminum, aluminum, !main, 0)
  for (const side of [-1, 1]) {
    const start = x - (side * span) / 2,
      end = x + (side * span) / 2
    const rim = new Wall(
      w.b,
      ...point(w, start, v + (side * length) / 2),
      ...point(w, end, v + (side * length) / 2),
    )
    const edge = new Wall(
      w.b,
      ...point(w, end, v + (side * length) / 2),
      ...point(w, end, v - (side * length) / 2),
    )
    for (const wall of [rim, edge]) {
      wall.ledge(aluminum, wall.len / 2, top - 0.48, wall.len + 0.06, 0.96, 0.18)
      wall.ledge(blue, wall.len / 2, base + 0.06, wall.len + 0.06, 0.12, 0.21)
      const a = wall.len * 0.5
      w.b.quad(
        'flat',
        orange,
        wall.pt(a - 2.45, base + 0.13, 0.105),
        wall.pt(a + 0.67, base + 0.13, 0.105),
        wall.pt(a + 2.45, top - 0.11, 0.105),
        wall.pt(a - 0.67, top - 0.11, 0.105),
      )
    }
  }
  // Keep the driveway open on either side of the pump islands.
  const axis = main ? w : new Wall(w.b, ...point(w, x, v), ...point(w, x, v + 1))
  for (const z of main ? [4.35, 12.55] : [0]) {
    const u = main ? x : 0
    const y = w.b.at(...point(axis, u, z))
    axis.ledge(aluminum, u, (base + y) / 2 - 0.1, 0.44, base - y + 0.2, 0.44, z)
    axis.ledge(0x898782, u, y - 0.07, 1.45, 0.4, 4.95, z)
    parts.push(volume(axis, u, z, 1.45, 4.95, y - 0.3, y + 2.14), volume(axis, u, z, 0.44, 0.44, y, base))
    for (const s of [-1, 1]) {
      fuelPump(axis, u, y, z + s * 1.37, near, orange)
      if (near) {
        w.b.post(orange, ...axis.pt(u, y, z + s * 2.27), 1, 0.13)
        axis.ledge(0xffffec, u + s * 2, base, 0.46, 0.06, 1.01, z)
      }
    }
  }
  if (!main) {
    // Vertical returns form a thin, 2.3 m wide sign facing along Noriega.
    const sign = new Wall(w.b, ...point(w, 6, 16.6), ...point(w, 6, 17.6))
    priceSign(sign, parts, 0, 0, 104.66, orange, true)
    if (near && typeof document !== 'undefined') {
      const face = artwork(w.b, 'noriega-fuel', 256, 256, (g) => {
        g.fillStyle = '#f0ede7'
        g.fillRect(0, 0, 256, 256)
        g.fillStyle = '#ed5c24'
        g.beginPath()
        g.arc(128, 128, 121, 0, Math.PI * 2)
        g.fill()
        g.font = 'italic bold 162px Arial'
        g.textAlign = 'center'
        g.strokeStyle = '#ffffff'
        g.lineWidth = 8
        g.strokeText('76', 124, 186)
        g.fillStyle = '#21457a'
        g.fillText('76', 124, 186)
      })
      owned.push(w.b.materials[face] as MeshLambertMaterial)
      for (const s of [-1, 1]) {
        const panel = new Wall(w.b, ...point(w, 6 + s * 0.28, 16.6 + s), ...point(w, 6 + s * 0.28, 16.6 - s))
        panel.face(face, 0xffffff, 0.04, 102.67, 1.92, 1.92)
      }
    }
  }
  return parts
}

function service(w: Wall, lot: Building, top: number, near: boolean) {
  const parts: Part[] = []
  const eave = top - 1.06
  shell(w.b, parts, lot.p, lot.base - 0.74, eave, 0xd1c7b6)
  const front = new Wall(w.b, ...point(w, -23.58, 0.18), ...point(w, -2.58, 0.18))
  ridge(front, 0, front.len, eave, top - 0.07, 11.2, 0x976554, 0xd1c7b6, true)
  parts.push(volume(front, front.len / 2, -5.5, front.len, 11.2, eave, top))
  front.ledge(ivory, front.len / 2, eave - 0.1, front.len, 0.29, 0.55)
  const y = w.b.at(...point(front, 6, 0))
  windowPane(front, 4.68, y + 0.13, 6.34, 2.95, 4, 0.02, blue)
  front.ledge(blue, 4.68, eave - 0.61, 6.57, 0.61, 0.26)
  for (const u of [10.12, 14.11, 18.1]) {
    front.face('flat', 0x252932, u - 1.79, y - 0.31, 3.58, 3.45, 0.06)
    front.ledge(aluminum, u, y + 3.18, 3.63, 0.22, 0.24)
    if (near)
      for (let j = 1; j <= 3; j++) front.ledge(0x474d51, u, y + 2.02 + j * 0.27, 3.54, 0.24, 0.08, 0.1)
  }
  return parts
}

function offices(b: Batch, lot: Building, top: number, near: boolean, owned: Owned) {
  const parts: Part[] = []
  const lower = top - 1.21
  // The flat sheet ends behind the sloping frontage, which spans both stores.
  const side = new Wall(b, ...lot.p[5], ...lot.p[6])
  const rear = [
    point(side, 1.12, 0),
    lot.p[6],
    lot.p[7],
    point(new Wall(b, ...lot.p[0], ...lot.p[7]), 0.47, 0),
  ]
  shell(b, parts, lot.p, lot.base - 0.6, lower - 0.9, 0xb7b0a3)
  shell(b, parts, rear, lower - 0.91, lower, 0xb7b0a3, 0x9d9c99)
  side.ledge(0x44473e, 7.5, lower - 1.2, 8.7, 3.26, 0.32, 0.17)
  side.face('flat', 0x536e7f, 3.25, lower - 1.93, 8.5, 2.21, 0.345)
  side.ledge(0x326345, 7.5, lower - 2.31, 8.5, 0.8, 0.06, 0.35)
  parts.push(volume(side, 7.5, 0.17, 8.7, 0.32, lower - 2.83, lower + 0.43))
  for (const x of [4.1, 10.9]) {
    side.ledge(0x58534c, x, lower - 4.26, 0.12, 3.15, 0.13, 0.16)
    parts.push(volume(side, x, 0.16, 0.12, 0.13, lower - 5.835, lower - 2.685))
  }
  if (near) {
    for (const [x, h] of [
      [4, 0.72],
      [5, 1.17],
      [6, 0.85],
      [7, 1.62],
      [8, 1],
      [9, 0.55],
      [10, 0.71],
    ])
      side.face('flat', 0xa6afb0, x, lower - 1.9, 0.91, h, 0.364)
  }
  const w = new Wall(b, ...lot.p[1], ...lot.p[2])
  // The two storefronts share a red sloping brow with small arched dormers.
  const end = 12.92
  const roof = 0x9c4539
  b.quad(
    'flat',
    roof,
    w.pt(-1.0, lower - 0.89, 0.39),
    w.pt(end, lower - 0.89, 0.39),
    w.pt(end, top, -1.14),
    w.pt(-1, top, -1.14),
  )
  w.ledge(roof, 5.96, top - 0.61, end + 1, 1.22, 0.23, -1.14)
  for (const x of [-1, end])
    b.triangle('flat', ivory, w.pt(x, lower - 0.89, 0.39), w.pt(x, lower - 0.89, -1.14), w.pt(x, top, -1.14))
  w.ledge(ivory, 5.96, lower - 0.91, end + 1, 0.13, 0.83, 0.06)
  parts.push(volume(w, 5.96, -0.41, end + 1, 1.69, lower - 0.95, top))
  for (const u of [1.05, 4.32, 7.59, 10.86]) {
    w.ledge(ivory, u, lower - 0.06, 0.53, 0.94, 0.48, -0.03)
    arch(w, u, lower - 0.44, 0.2, 0.57, 0.22, 0.24, ivory, slate)
  }
  for (const x of [-0.69, 6.02]) {
    const y = b.at(...point(w, x + 3, 0))
    windowPane(w, x + 1.45, y + 0.68, 2.68, 2.27, 1, 0.19, 0x6b6760)
    windowPane(w, x + 5.3, y + 0.68, 2.29, 2.27, 1, 0.19, 0x6b6760)
    windowPane(w, x + 3.48, y, 1.27, 2.95, 1, 0.19, 0x514d49)
    w.ledge(x < 0 ? 0x215843 : 0x73332c, x + 3.32, y + 3.32, 6.69, 0.96, 0.88, 0.39)
    parts.push(volume(w, x + 3.32, 0.39, 6.69, 0.88, y + 2.84, y + 3.8))
    if (x < 0 && near && typeof document !== 'undefined') {
      const key = lettering(b, 'noriega-dental', 'Family Dentistry', '#fff7e4')
      owned.push(b.materials[key] as MeshLambertMaterial)
      w.face(key, 0xffffff, x + 0.48, y + 2.98, 5.8, 0.68, 0.85)
    }
  }
  return parts
}

export function noriegaCorner(b: Batch, lot: Building, near: boolean, owned: Owned) {
  const h = measuredHeight(lot, 'Noriega')
  if (!h) return
  const w = new Wall(b, ...origin, -6990, 3126)
  const top = lot.base + h
  switch (lot.id) {
    case '0123525':
    case '0158763':
      return recordProfile(lot, canopy(w, lot.id === '0123525', top, near, owned))
    case '0019629':
      return recordProfile(lot, service(w, lot, top, near))
    case '0013559':
      return recordProfile(lot, offices(b, lot, top, near, owned))
    case '0173805': {
      const parts: Part[] = []
      shell(b, parts, lot.p, lot.base - 0.5, top, 0xbbb4a4, 0xbfbeb6)
      return recordProfile(lot, parts)
    }
  }
}
