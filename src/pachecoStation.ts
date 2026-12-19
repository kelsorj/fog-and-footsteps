import { type Batch, type Building, type Point, Wall } from './geometry'
import { type Part, arch, bay, garage, ivory, point, ridge, shell, slate, volume, windowPane } from './houseDetails'
import { fuelPump, priceSign } from './fuelStation'

// Local offsets from the north-west corner of the canopy, along the roof
// edges in the 2023 USGS scan. The cadastral outline cuts both south corners.
const origin: Point = [-6539.64, 3642.8]
const red = 0xa82044
const white = 0xf3f1e9

export function forecourt(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(...origin)
  g.rotate(Math.atan(0.1))
  g.fillStyle = '#898783'
  g.fillRect(-1, -10, 17, 31)
  g.fillStyle = '#aca9a3'
  for (let x = -1; x < 16; x += 4.25)
    for (let z = -10; z < 21; z += 6.2) g.fillRect(x, z, 4.2, 6.15)
  g.restore()
}

export function pachecoCuts(cut: (a: Point, b: Point, r: number) => void) {
  // Keep the raised sidewalk between the two aprons facing 19th.
  cut([-6540.8, 3637.4], [-6541.3, 3641.7], 1.4)
  cut([-6542.6, 3655.4], [-6543.2, 3661.2], 1.4)
  cut([-6534, 3627.4], [-6529, 3627.9], 1.4)
  cut([-6537.3, 3602.7], [-6537.7, 3606.6], 1.2)
}

export function canopy(b: Batch, top: number, near: boolean) {
  const w = new Wall(b, ...origin, -6529.64, 3643.8)
  const soffit = top - 1.24
  const parts = [volume(w, 7.56, 5.95, 14.91, 11.48, soffit, soffit + 0.32)]
  // The perimeter rises almost a metre above the flat center of the roof.
  w.ledge(0xc7c5bd, 7.56, soffit + 0.16, 14.91, 0.32, 11.48, 5.95)
  for (const s of [-1, 1]) {
    const u = 7.56 + s * 7.35, v = 5.95 + s * 5.64
    w.ledge(white, u, top - 0.62, 0.22, 1.24, 11.5, 5.95)
    w.ledge(white, 7.56, top - 0.62, 14.51, 1.24, 0.2, v)
    parts.push(volume(w, u, 5.95, 0.22, 11.5, soffit, top))
    parts.push(volume(w, 7.56, v, 14.51, 0.2, soffit, top))
    w.ledge(red, u, top - 0.055, 0.25, 0.11, 11.52, 5.95)
    w.ledge(red, 7.56, top - 0.055, 14.5, 0.11, 0.25, v)
    if (near) for (let i = 1; i <= 6; i++) {
      w.ledge(0xbebeb8, u, top - i * 0.18, 0.24, 0.03, 11.5, 5.95)
      w.ledge(0xbebeb8, 7.56, top - i * 0.18, 14.5, 0.03, 0.23, v)
    }
  }

  // Each dispenser sits on a short plinth. Leave the three lanes and
  // the gap between columns open both visually and for the walking camera.
  for (const u of [4.41, 11.45]) for (const s of [-1, 1]) {
    const v = 5.95 + s * 3.51, column = 5.95 + s * 1.83
    const y = b.at(...point(w, u, v))
    w.ledge(white, u, (y + soffit) / 2 - 0.2, 0.42, soffit - y + 0.4, 0.45, column)
    parts.push(volume(w, u, column, 0.42, 0.45, y - 0.4, soffit))
    w.ledge(0x888581, u, y - 0.06, 1.2, 0.46, 2.57, v)
    parts.push(volume(w, u, v, 1.2, 2.57, y - 0.29, y + 2.1))
    fuelPump(w, u, y, v, near)
    if (near) for (const side of [-1, 1]) {
      b.post(red, ...w.pt(u + side * 0.46, y, v + s * 1.06), 0.97, 0.14)
      w.ledge(0xfff4db, u + side * 2.31, soffit, 0.62, 0.06, 0.44, v)
    }
  }
  priceSign(w, parts, -0.52, -8.47, 136.4)
  w.ledge(0x97897d, 15.48, 130.69, 0.32, 3.44, 18.7, 7.22)
  w.ledge(0x365846, 15.48, 132.07, 0.36, 0.68, 7.44, 10.86)
  parts.push(volume(w, 15.48, 7.22, 0.32, 18.7, 128.97, 132.41))
  return parts
}

export function kiosk(b: Batch, { p, base: y }: Building, h: number) {
  const parts: Part[] = []
  const top = y + h
  shell(b, parts, p, y - 0.83, top - 0.15, 0xc69967)
  for (let k = 0; k < p.length; k++) {
    const w = new Wall(b, ...p[k], ...p[(k + 1) % p.length])
    w.ledge(white, w.len / 2, top - 0.48, w.len + 0.24, 0.96, 0.32, 0.07)
    parts.push(volume(w, w.len / 2, 0.07, w.len + 0.24, 0.32, top - 0.96, top))
    if (k === 0) windowPane(w, 4.26, y + 0.62, 4.35, 1.91, 4)
    if (k !== 1) continue
    windowPane(w, 1.65, y + 0.57, 2.85, 1.94, 3)
    w.ledge(ivory, 2.59, y + 0.86, 1.24, 2.11, 0.83, 0.42)
    w.face('flat', 0x457392, 2.04, y + 0.33, 1.09, 1.37, 0.85)
    w.face('flat', slate, 2.14, y + 0.55, 0.89, 0.36, 0.87)
    parts.push(volume(w, 2.59, 0.42, 1.24, 0.83, y - 0.2, y + 1.92))
    b.post(red, ...w.pt(1.46, y - 0.24, 0.57), 1.38, 0.16)
    parts.push(volume(w, 1.46, 0.57, 0.16, 0.16, y - 0.24, y + 1.14))
  }
  return parts
}

// Across Pacheco, only the northern half steps out over the two garage doors.
export function mintCorner(b: Batch, { p, base: y }: Building, h: number) {
  const parts: Part[] = []
  const mint = 0x78baac, shadow = 0x568f83, trim = 0xd8d6bd
  const front = new Wall(b, ...p[2], ...p[3])
  const side = new Wall(b, ...p[3], ...p[4])
  shell(b, parts, p, y - 0.73, y + h - 0.45, mint)
  const [, projection] = bay(front, [[0, -0.06], [0, 0.78], [3.91, 0.78], [3.91, -0.06]],
    y + 2.69, y + h, mint, parts)
  for (const [w, u, top] of [[projection, 2, y + h], [front, 5.59, y + h - 0.45]] as const) {
    w.ledge(trim, u, top - 0.07, 4, 0.14, 0.26, 0.05)
    for (const x of [u - 1.68, u + 1.68]) w.ledge(mint, x, top, 0.5, 0.66, 0.25, -0.06)
    windowPane(w, u, top - 2.61, 1.92, 1.89, 2)
    arch(w, u, y + 3.37, 0.96, 1.81, 0.63, 0.037, shadow, mint, true)
    windowPane(w, u, y + 3.38, 1.92, 1.83, 2, 0.11, 0x535a56)
  }
  for (const u of [1.74, 4.61]) {
    const ground = b.at(...point(front, u, 0))
    front.face('flat', trim, u - 1.36, ground - 0.24, 2.72, 2.53, 0.03)
    for (let j = 0; j < 5; j++) for (const x of [u - 1.27, u + 0.04])
      front.face('flat', j === 4 ? shadow : mint, x, ground + j * 0.44, 1.23, 0.37, 0.053)
    front.face('flat', mint, u - 1.27, ground - 0.19, 2.54, 0.2, 0.054)
  }
  arch(side, 2.55, y + 0.17, 0.66, 1.98, 0.4, 0.05, shadow, slate)
  arch(side, 5.03, y + 1.15, 0.6, 0.99, 0.33, 0.05, shadow, slate)
  for (const u of [2.7, 8.64, 13.95]) for (const floor of [3.62, 6.35])
    windowPane(side, u, y + floor, 1.45, 1.51, 2)
  return parts
}

// The two walls enclosing the forecourt are quite different. The white
// gable ends at the front of the lot. Behind it the roof is nearly flat.
export function stationNeighbor(b: Batch, { p, base: y }: Building, h: number) {
  const parts: Part[] = []
  const w = new Wall(b, ...p[0], ...p[1])
  const eaves = y + 6.46
  shell(b, parts, p, y - 0.79, eaves, 0xe4e1db)
  ridge(w, 0, w.len, eaves, y + h, 4.17, 0x5c5650, 0xe4e1db, true, 0.1)
  parts.push(volume(w, w.len / 2, -2.09, w.len, 4.17, eaves, y + h))
  for (const u of [1.81, 5.67]) {
    windowPane(w, u, y + 3.65, 2.47, 2.1, 3)
    w.ledge(ivory, u, y + 3.46, 2.78, 0.18, 0.32)
  }
  garage(w, 5.67, y + 0.17, 3.39, 0xc5bbae, true)
  w.face('flat', slate, 0.9, y - 0.16, 1.36, 2.57, 0.036)
  return parts
}

// Preserve the photographed street front of the house south of the kiosk.
export function stationWall(w: Wall, id: string, edge: number, base: number, top: number) {
  if (id !== '0098929' || edge !== 1 || w.pt(0, 0)[0] !== -6526.8) return false
  w.face('flat', 0xa65d60, 0, base, w.len, top - base - 2.1)
  w.face('flat', 0xe9d7ce, 0, top - 2.1, w.len, 2.1)
  windowPane(w, w.len - 4.59, top - 4.43, 1.99, 1.56, 2)
  return true
}
