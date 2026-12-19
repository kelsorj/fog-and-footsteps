import { type Batch, type Building, Wall } from './geometry'
import { measuredHeight, recordProfile } from './surveyLevels'
import { quintaraHouse } from './quintaraHouses'
import { type Part, arch, iron, ivory, panel, point, ridge, shell, shrub, stair, volume, windowPane } from './houseDetails'

const pine = 0x204c3c
const trim = 0x35624e
const blooms = [0xf7c955, 0xe17087, 0xf0efe0, 0xc23b47, 0xb899d6, 0xfa9254]

// Each bench has a single solid base. Smaller buckets and blooms face out
// toward the customer and are drawn in batches only on the near tile.
function flowers(w: Wall, parts: Part[], near: boolean, rows: number) {
  const n = Math.floor(w.len / 0.38)
  const depth = rows * 0.38
  const y = w.b.at(...point(w, w.len / 2, -depth / 2))
  parts.push(volume(w, w.len / 2, -depth / 2, w.len, depth, y - 0.2, y + rows * 0.26 + 0.32))
  for (let row = 0; row < rows; row++) {
    const h = y + 0.19 + row * 0.29
    const v = -0.19 - 0.38 * row
    w.ledge(pine, w.len / 2, h - 0.05, w.len, 0.1, 0.38, v)
    for (const u of [0.08, w.len - 0.08])
      w.ledge(trim, u, (y + h) / 2 - 0.12, 0.08, h - y + 0.24, 0.08, v)
    for (let j = 0; j < n; j++) {
      const u = (j + 0.5) * w.len / n
      const color = blooms[(j * 5 + row * 3 + Math.floor(j / 3)) % blooms.length]
      const top = h + 0.42 + ((row + 2 * j) % 5) * 0.032
      w.b.post(j % 4 ? 0x373a36 : ivory, ...w.pt(u, h, v), 0.26, 0.21)
      w.b.solid('crown', j % 2 ? 0x4c662f : 0x2d543e, ...w.pt(u, top - 0.12, v), 0.38, 0.43, 0.36)
      w.b.solid('crown', color, ...w.pt(u, top, v + 0.04), 0.26, 0.22, 0.26)
      if (near) for (const side of [-1, 1])
        w.b.solid('crown', j % 3 ? color : ivory, ...w.pt(u + side * 0.12, top - 0.063, v + 0.11), 0.13, 0.15, 0.15)
    }
  }
}

// Southwest corner, 19th and Quintara. The old U-shaped outline omits
// the sloping canvas out front and the covered space between the wings.
// Heights relative to the tile base come from 2023 USGS first returns.
function flowerStand(b: Batch, lot: Building, near: boolean, height: number) {
  const w = new Wall(b, ...lot.p[10], ...lot.p[0])
  const y = lot.base
  const parts: Part[] = []
  const section = (color: number, u: number, v: number, width: number, depth: number, low: number, high: number) => {
    w.ledge(color, u, y + (low + high) / 2, width, high - low, depth, v)
    parts.push(volume(w, u, v, width, depth, y + low, y + high))
  }
  // Back and end panels, with an open passage between the displays.
  section(pine, 3.8, -6.69, 9.36, 0.13, -0.35, 2.73)
  section(trim, -0.8, -4.04, 0.15, 5.25, -0.35, 2.89)
  section(pine, 8.4, -5.05, 0.15, 3.24, -0.35, 2.68)
  section(pine, 1, -4.14, 3.48, 0.92, -0.32, 1)
  section(0x93978c, 0.91, -4.05, 3.78, 5.68, 2.81, height)
  section(trim, 0.91, -1.25, 3.78, 0.1, 2.42, 2.88)
  section(0x747d72, 5.72, -4.32, 5.84, 5.14, 2.56, 2.71)
  section(trim, 2.84, -4.29, 0.08, 5.2, 2.49, 2.87)
  section(pine, 3.78, -0.75, 7.8, 2.15, 2.35, 2.48)
  section(pine, 8.05, -1.35, 1.14, 1.03, 2.36, 2.51)
  for (const [u, v, h] of [[0, 0, 2.42], [3, 0, 2.42], [7.51, 0, 2.42], [8.42, -1.7, 2.62], [2.76, -3.9, 2.84]])
    section(pine, u, v, 0.1, 0.1, -0.55, h)

  // Interior shelving is an estimate. Leave the approach and center aisle clear.
  for (const u of [0, 2.6, 5.2, 7.8])
    w.ledge(trim, u, y + 1.43, 0.09, 2.66, 0.1, -6.55)
  for (const h of [0.74, 1.39]) {
    w.ledge(0xbda98d, 3.9, y + h, 7.98, 0.065, 0.42, -6.4)
    for (let i = 0; i < 13; i++) {
      w.b.post(0x8d8276, ...w.pt(i * 0.62 + 0.19, y + h + 0.03, -6.41), 0.29, 0.26)
      w.b.solid('crown', i % 2 ? 0x618245 : 0x44683a,
        ...w.pt(i * 0.62 + 0.19, y + h + 0.41, -6.41), 0.45, 0.39, 0.41)
    }
  }
  for (let u = -4.36; u > -10; u -= 0.86) shrub(w, u, -0.08, 1.21)
  const width = 8.04
  for (let j = 0; j < 36; j++) {
    const l = j * width / 36 - 0.25, r = (j + 1) * width / 36 - 0.25
    const c = j % 2 ? 0x779880 : 0xf1ebd3
    b.quad('flat', c, w.pt(l, y + 2.19, 2.02), w.pt(r, y + 2.19, 2.02),
      w.pt(r, y + 2.51, 0.28), w.pt(l, y + 2.51, 0.28))
    w.face('flat', c, l, y + 1.99, r - l, 0.2, 2.02)
    if (near) b.triangle('flat', c, w.pt(l, y + 1.99, 2.02),
      w.pt((l + r) / 2, y + 1.93, 2.02), w.pt(r, y + 1.99, 2.02))
  }
  for (const u of [0, 3, 7.51]) b.rod(pine, w.pt(u, y + 2.13, 2.02), w.pt(u, y + 1.75), 0.045)
  const bench = (a: number, v: number, d: number, t: number, rows: number) =>
    flowers(new Wall(b, ...point(w, a, v), ...point(w, d, t)), parts, near, rows)
  bench(-0.72, 1.39, 3.22, 1.39, 3)
  bench(4.56, 1.39, 7.88, 1.39, 3)
  bench(7.88, 1.39, 9.45, -1.44, 2)
  bench(9.45, -1.44, 9.45, -4.9, 2)
  bench(-3.66, 1.17, -0.74, 1.17, 2)
  return parts
}

// 10th Avenue. The street falls over two metres along the south facade.
// Its window sills and tiled ledge stay level and the entrance is up the
// steps on the east return. Only the upper floor reaches the main ridge.
function cornerHouse(b: Batch, lot: Building, near: boolean, height: number) {
  const { base: y, p } = lot
  const w = new Wall(b, ...p[2], ...p[3])
  const stucco = 0xf1e9d7, tile = 0xa95d40, glass = 0x354349
  const parts: Part[] = []
  const ledge = y + 6.19, eave = y + 9.09
  shell(b, parts, p, y - 1, ledge, stucco)
  const upper = panel(w, 1.12, 15.28, -1.57)
  const plan = volume(upper, upper.len / 2, -3.4, upper.len, 6.8, ledge, eave)
  shell(b, parts, plan.p, ledge, eave, stucco)
  ridge(upper, 0, upper.len, eave, y + height, 6.89, tile, stucco, true)
  // Follow the pitch for the high camera rather than lifting the lower ledge.
  for (let i = 0; i < 8; i++) {
    const h = eave + (y + height - eave) * Math.min(i + 1, 8 - i) / 4
    parts.push(volume(upper, upper.len / 2, -(i + 0.5) * 0.85, upper.len, 0.85, eave, h))
  }
  const front = panel(w, -0.1, w.len + 0.1, 0.21)
  b.quad('flat', tile, front.pt(0, ledge), front.pt(front.len, ledge),
    front.pt(front.len, ledge + 0.56, -1.8), front.pt(0, ledge + 0.56, -1.8))
  front.ledge(tile, front.len / 2, ledge, front.len, 0.13, 0.14)
  if (near) for (let u = 0; u < front.len; u += 0.19)
    b.rod(0xc4805c, front.pt(u, ledge), front.pt(u, ledge + 0.56, -1.8), 0.081)
  windowPane(w, 1.96, y + 4.39, 0.82, 0.95, 1, 0, iron)
  for (let i = 0; i < 5; i++) {
    const u = 4.25 + i * 2.1
    arch(w, u, y + 3.83, 0.82, 1.01, 0.61, 0.028, stucco, glass)
    w.ledge(iron, u, y + 4.83, 1.56, 0.046, 0.06, 0.06)
    for (const off of [-0.32, 0.32]) w.ledge(iron, u + off, y + 4.57, 0.043, 1.48, 0.05, 0.065)
    w.ledge(ivory, u, y + 3.82, 1.79, 0.11, 0.21, 0.085)
    windowPane(upper, 1.43 + i * 2.47, y + 7.01, 1.47, 1.6, 3, 0, iron)
  }

  const side = new Wall(b, ...p[5], ...p[0])
  const gable = new Wall(b, ...point(upper, upper.len, 0), ...point(upper, upper.len, -6.8))
  for (const u of [1.78, 3.39, 5]) windowPane(gable, u, y + 7.02, 1.32, 1.54, 2, 0, iron)
  arch(side, 1.85, y + 3.85, 0.79, 1.09, 0.42, 0.036, stucco, glass)
  const room = volume(side, 5.54, 0.84, 3.27, 1.68, y - 0.8, ledge)
  shell(b, parts, room.p, room.base, room.top, stucco)
  side.ledge(tile, 5.54, ledge + 0.06, 3.54, 0.16, 2, 0.84)
  garageDoor(side, y)
  windowPane(side, 5.54, y + 3.83, 2.15, 1.64, 4, 1.68, iron)
  const door = new Wall(b, ...point(side, 3.905, 0), ...point(side, 3.905, 1.68))
  const landing = y + 2.97
  arch(door, 0.84, landing, 0.59, 2.11, 0.39, 0.035, stucco, 0x473126)
  const ground = b.at(...point(door, 0.84, 2.9))
  stair(door, 0.84, ground, 1.54, landing - ground, 0x986557, parts, near)
  // Low iron fence follows the street grade in short sections.
  for (let i = 0; i < 10; i++) {
    const u = 0.69 + 1.38 * i
    const a = b.at(...point(w, u - 0.69, 1.85))
    const d = b.at(...point(w, u + 0.69, 1.85))
    for (const h of [0.18, 0.95])
      b.rod(iron, w.pt(u - 0.69, a + h, 1.85), w.pt(u + 0.69, d + h, 1.85), 0.048)
    const n = near ? 9 : 1
    for (let k = 0; k < n; k++)
      b.post(iron, ...w.pt(u - 0.69 + 1.38 * k / n, a + (d - a) * k / n, 1.85), 1.08, k ? 0.031 : 0.065)
    parts.push(volume(w, u, 1.85, 1.38, 0.07, Math.min(a, d), Math.max(a, d) + 1.08))
  }
  shrub(w, 14.32, 0.88, 4.33)
  for (let i = 0; i < 7; i++) shrub(side, -1.98, 0.28 + i * 0.74, 0.81)
  return parts
}

function garageDoor(side: Wall, y: number) {
  side.face('flat', 0x30332f, 4.1, y - 0.48, 2.88, 2.99, 1.71)
  for (let j = 0; j < 4; j++)
    side.ledge(0x414338, 5.54, y + 0.25 + j * 0.6, 2.81, 0.55, 0.05, 1.72)
}

export function quintaraBuilding(b: Batch, lot: Building, near: boolean) {
  const h = measuredHeight(lot, 'Quintara')
  if (!h) return
  if (lot.id === '0160548') return recordProfile(lot, flowerStand(b, lot, near, h))
  if (lot.id === '0082557') return recordProfile(lot, cornerHouse(b, lot, near, h))
  const house = quintaraHouse(b, lot, h, near)
  if (house) return recordProfile(lot, house)
}
