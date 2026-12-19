// The roof over the pumps belongs to 19th Avenue. The service shop
// immediately behind it belongs to Ortega and streams in a different tile.
import type { MeshLambertMaterial } from 'three'
import { Wall, type Batch, type Building, type Point } from './geometry'
import { type Part, point, shell, slate, volume, windowPane } from './houseDetails'
import { ortegaLibrary } from './ortegaLibrary'
import { ortegaHome } from './ortegaRow'
import { fuelPump, priceSign } from './fuelStation'
import { measuredHeight, recordProfile } from './surveyLevels'
import { lettering } from './waterfrontGeometry'

const blue = 0x12578a, white = 0xf1f0e9, green = 0x1e524a
const corner: Point = [-6512.48, 3377.46]
type Owned = MeshLambertMaterial[]

function label(w: Wall, owned: Owned, text: string, ink: string, u: number, y: number, width: number, h: number, v: number) {
  if (typeof document === 'undefined') return
  const key = lettering(w.b, 'ortega-' + text, text, ink)
  owned.push(w.b.materials[key] as MeshLambertMaterial)
  w.face(key, 0xffffff, u - width / 2, y, width, h, v)
}

export function ortegaPaving(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(...corner)
  g.rotate(Math.atan(0.1))
  g.fillStyle = '#837e78'
  g.fillRect(-5, -9, 33, 39)
  g.fillStyle = '#aaa39a'
  for (let u = -5; u < 27; u += 5.5)
    for (let v = -9; v < 29; v += 4.875) g.fillRect(u, v, 5.43, 4.805)
  g.restore()
}

export function ortegaCuts(cut: (a: Point, b: Point, radius: number) => void) {
  cut([-6519, 3371], [-6519.6, 3377], 1.55)
  cut([-6520.8, 3389.4], [-6521.45, 3395.6], 1.55)
  cut([-6503.5, 3413], [-6496, 3413.8], 1.45)
}

function pumps(b: Batch, top: number, near: boolean, owned: Owned) {
  const w = new Wall(b, ...corner, -6502.48, 3378.46)
  const u = 7.62, v = 5.1, bottom = top - 1.23
  // The perimeter rim stands 93 cm above the central sheet.
  const parts = [volume(w, u, v, 13.3, 9.25, bottom, top - 0.93)]
  w.ledge(0xc9c9c4, u, bottom + 0.15, 13.3, 0.3, 9.25, v)
  for (const side of [-1, 1]) {
    const x = u + side * 6.53, z = v + side * 4.51
    parts.push(volume(w, x, v, 0.25, 9.25, bottom, top), volume(w, u, z, 13.1, 0.24, bottom, top))
    w.ledge(white, x, top - 0.61, 0.25, 1.22, 9.25, v)
    w.ledge(white, u, top - 0.61, 13.1, 1.22, 0.24, z)
    w.ledge(blue, x, bottom + 0.09, 0.3, 0.18, 9.25, v)
    w.ledge(blue, u, top - 0.74, 12.65, 0.98, 0.29, z)
  }
  if (near) label(w, owned, 'Chevron', '#ffffff', 4.84, top - 1.13, 6.6, 0.83, 9.77)
  // Pump faces look along the driveway, with two islands opposite one
  // another under each pair of columns. Keep the central lane clear.
  for (const x of [4.42, 10.82]) for (const s of [-1, 1]) {
    const z = v + s * 3.18, post = v + s * 1.7
    const y = b.at(...point(w, x, z))
    w.ledge(0x9c9d98, x, (y + bottom) / 2 - 0.15, 0.49, bottom - y + 0.3, 0.49, post)
    w.ledge(slate, x, y + 0.58, 0.65, 1.44, 0.65, post)
    w.ledge(0x93908b, x, y - 0.06, 1.28, 0.41, 2.48, z)
    parts.push(volume(w, x, post, 0.6, 0.6, y - 0.3, bottom), volume(w, x, z, 1.28, 2.48, y - 0.3, y + 2.1))
    fuelPump(w, x, y, z, near, blue)
    if (near) {
      for (const d of [-0.51, 0.51]) b.post(white, ...w.pt(x + d, y, z + s), 1.09, 0.14)
      for (const offset of [-1.65, 1.65]) w.ledge(0xfffae0, x + offset, bottom, 0.54, 0.06, 0.47, z)
    }
  }
  priceSign(w, parts, 1.38, 26.3, 127.62, blue)
  return parts
}

function shop(b: Batch, lot: Building, top: number, near: boolean, owned: Owned) {
  const parts: Part[] = []
  const { p, base } = lot
  const w = new Wall(b, ...p[2], ...p[3])
  shell(b, parts, p, base - 0.7, top - 0.31, 0xb7ae95)
  w.ledge(0xd8d3bf, w.len / 2, top - 0.45, w.len + 0.38, 0.9, 1.22, 0.37)
  parts.push(volume(w, w.len / 2, 0.37, w.len + 0.38, 1.22, top - 0.9, top))
  const floor = b.at(...point(w, 10, 0))
  windowPane(w, 3.47, floor + 0.14, 6.31, 2.51, 5, 0.04, white)
  for (const u of [8.93, 12.91]) {
    w.face('flat', 0x212326, u - 1.82, floor - 0.17, 3.64, 2.91, 0.06)
    w.ledge(0x972344, u, top - 1.12, 3.7, 0.44, 0.23, 0.13)
  }
  w.ledge(blue, 12.9, top - 0.44, 3.78, 0.67, 0.2, 0.96)
  if (near) label(w, owned, 'Auto Service', '#ffffff', 12.9, top - 0.7, 3.7, 0.49, 1.07)
  return parts
}

// The 2023 scan and the lighter eastern half of the 2022 aerial agree
// on a second roof. Keep the southern recess open on both levels.
function pharmacy(b: Batch, lot: Building, top: number, near: boolean, owned: Owned) {
  const { p, base } = lot
  const parts: Part[] = []
  const front = new Wall(b, ...p[1], ...p[2])
  const side = new Wall(b, ...p[0], ...p[1])
  const lower = base + 6.12, cream = 0xe0d9bd
  const split = 23.86
  const a = point(front, 0, -split), c = point(front, front.len, -split)
  shell(b, parts, [a, p[1], p[2], c], base - 1, lower, cream, 0x7f858a)
  shell(b, parts, [p[0], a, c, ...p.slice(3)], base - 1, top, 0xb7a18d, 0xd0cdc4)
  front.ledge(0xa5a599, front.len / 2, lower, front.len + 0.1, 0.17, 0.21)
  for (let j = 0; j < 4; j++) {
    const u = 3.4 + j * 6.8, floor = b.at(...point(front, u, 0))
    windowPane(front, u, floor + 0.08, 6.29, 3.25, 5, 0.03, 0x63685e)
    front.ledge(green, u, floor + 2.56, 6.64, 0.17, 1.42, 0.68)
    parts.push(volume(front, u, 0.68, 6.64, 1.42, floor + 2.47, floor + 2.65))
    if (near) for (const dx of [-2.3, 0, 2.3])
      b.rod(green, front.pt(u + dx, floor + 2.64, 1.31), front.pt(u + dx, floor + 3.59, 0.03), 0.055)
  }
  front.ledge(0xb09679, 32.65, lower - 3.24, 10.95, 6.45, 0.24)
  windowPane(front, 29.04, base + 1.18, 1.64, 2.61, 1, 0.15)
  windowPane(front, 33.49, base + 1.18, 3.84, 2.72, 3, 0.15)
  front.ledge(0x963d33, 36.3, lower - 0.66, 3.7, 1.96, 1.57, 0.65)
  parts.push(volume(front, 36.3, 0.65, 3.7, 1.57, lower - 1.64, lower + 0.32))
  for (let j = 0; j < 3; j++) windowPane(side, side.len - 3.9 - 6.6 * j, base + 0.9, 5.94, 2.69, 4, 0.04, green)
  if (near) {
    label(front, owned, 'CVS pharmacy', '#ae1535', 5.81, lower - 2.03, 9.12, 1.04, 0.06)
    label(side, owned, 'CVS', '#ae1535', side.len - 4.2, lower - 2.03, 8.2, 1.04, 0.06)
  }
  return parts
}

export function ortegaCorner(b: Batch, lot: Building, near: boolean, owned: Owned) {
  const h = measuredHeight(lot, 'Ortega')
  if (!h) return
  const top = lot.base + h
  switch (lot.id) {
    case '0003008': return recordProfile(lot, ortegaLibrary(b, lot, top, near, owned))
    case '0097180': return recordProfile(lot, pumps(b, top, near, owned))
    case '0067970': return recordProfile(lot, shop(b, lot, top, near, owned))
    case '0001668': return recordProfile(lot, pharmacy(b, lot, top, near, owned))
    case '0161468': {
      const parts: Part[] = []
      shell(b, parts, lot.p, lot.base - 0.78, top, 0xc1bfb4, 0xcac6bb)
      const w = new Wall(b, ...lot.p[2], ...lot.p[3])
      w.face('flat', slate, 0.46, lot.base - 0.13, w.len - 0.92, 2.44, 0.03)
      w.ledge(white, w.len / 2, top - 0.16, w.len + 0.26, 0.31, 0.36)
      return recordProfile(lot, parts)
    }
    default: {
      const parts = ortegaHome(b, lot, top, near)
      if (parts) return recordProfile(lot, parts)
    }
  }
}
