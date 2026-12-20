// Irving between 7th and 9th. Check both sides of a panorama against the
// corners. Some of the retail units share a roof and a city footprint.
import type { MeshLambertMaterial } from 'three'
import { Wall, type Batch, type Building } from './geometry'
import { arch, bay, iron, ivory, panel, point, railing, ridge, shell, volume, windowPane } from './houseDetails'
import { canopy, glassDoor, shop, sign, streetTree, type Scene } from './irving'
import { recordProfile } from './surveyLevels'

const charcoal = 0x373538
const oxblood = 0x883538

function portal(s: Scene, edge: number, left: number, right: number, depth: number, head: number, top: number, color: number) {
  const { w, b, parts, base, p } = s
  // Keep the returns in the footprint so the walking mesh ends at the door.
  const inside = panel(w, left, right, -depth)
  const outline = [
    ...p.slice(0, edge + 1),
    point(w, left, 0),
    point(inside, 0, 0),
    point(inside, inside.len, 0),
    point(w, right, 0),
    ...p.slice(edge + 1),
  ]
  shell(b, parts, outline, base, top, color)
  const lintel = volume(w, (left + right) / 2, -depth / 2, right - left, depth, head, top)
  shell(b, parts, lintel.p, head, top, color)
  return inside
}

function resale(s: Scene) {
  const { w, near } = s
  const blue = 0x9dcac9
  const peach = 0xeac290
  const door = portal(s, 3, 2.66, 4.11, 1.1, 89.08, 91.47, blue)
  glassDoor(door, 0.73, 85.96, 0x374142, 1.21)
  w.face('flat', peach, 6.25, s.base, w.len - 6.25, 91.47 - s.base, 0.018)
  for (const [left, end, c] of [[0, 6.25, blue], [6.25, w.len, peach]]) {
    const mid = (left + end) / 2
    w.ledge(c, mid, 91.87, end - left, 0.83, 0.28)
    for (const y of [89.22, 92.31]) w.ledge(left ? ivory : 0xdef0e8, mid, y, end - left, 0.16, 0.42, 0.12)
    if (near) for (let i = 0; i < 7; i++) w.ledge(left ? 0xd4a883 : 0x85abaa, mid, 89.54 + 0.38 * i, end - left, 0.02, 0.03, 0.04)
  }
  for (const [a, b] of [[0.12, 2.65], [4.12, 6.24], [6.99, 8.05], [9.06, 11.53]]) {
    windowPane(w, (a + b) / 2, 86.52, b - a, 2.31, 1, 0.04, charcoal)
    w.face('flat', a > 6 ? 0xbab291 : 0x91bcbb, a, 87.32, b - a, 1.49, 0.15)
  }
  glassDoor(w, 8.55, 86.08, charcoal)
  w.ledge(0x494849, 3.18, 90.63, 3.81, 0.99, 0.14, 0.11)
  sign(s, "Chloe's Closet", 1.46, 90.35, 3.4, 0.61, 0.2)
  for (const [x, y, text, c] of [[7.68, 90.61, 'INTEGRATIVE', 0x877782], [9, 90.12, 'HEALTH', 0x7a9990]] as const) {
    w.ledge(c, x + 1.04, y + 0.22, 2.09, 0.48, 0.12, 0.12)
    sign(s, text, x + 0.04, y + 0.03, 2, 0.37, 0.19)
  }
}

function wells(s: Scene) {
  const { w, near } = s
  const gray = 0x867975
  const inside = portal(s, 0, 0.5, 4.57, 0.84, 87.47, 88.31, gray)
  for (const x of [1.15, 2.86]) {
    glassDoor(inside, x, 83.64, charcoal, 1.65)
    windowPane(inside, x, 85.88, 1.62, 1.39, 1, 0, charcoal)
  }
  glassDoor(w, 6.48, 83.45, charcoal, 1.26)
  glassDoor(w, 13.69, 83.11, 0x564443, 1.21)
  for (const [left, span, n] of [[5.83, 1.31, 1], [7.27, 5.21, 3], [13.07, 1.25, 1]]) {
    windowPane(w, left + span / 2, 85.86, span, 1.45, n, 0, charcoal)
  }
  for (const x of [7.92, 9.3]) {
    s.parts.push(volume(w, x, 0.19, 1.27, 0.38, 83.48, 85.65))
    w.ledge(0xb3b6b4, x, 84.56, 1.27, 2.18, 0.25, 0.1)
    w.ledge(0x9e2426, x, 84.72, 1.07, 1.73, 0.16, 0.27)
    if (near) {
      w.ledge(0x2b323b, x, 84.77, 0.73, 0.48, 0.11, 0.36)
      w.ledge(0x79777d, x, 84.37, 0.84, 0.1, 0.33, 0.48)
      sign(s, 'ATM', x - 0.31, 85.19, 0.62, 0.23, 0.36)
    }
  }
  w.ledge(0x68534c, 7.54, 87.96, 14.99, 1.11, 0.38, 0.17)
  sign(s, 'WELLS FARGO', 3.12, 87.54, 8.88, 0.83, 0.39)
  const blade = new Wall(s.b, ...point(w, 13.25, 0), ...point(w, 13.25, 1.37))
  w.ledge(oxblood, 13.25, 86.46, 0.18, 1.32, 1.38, 0.69)
  sign({ ...s, w: blade }, 'WELLS', 0.09, 86.47, 1.18, 0.38, 0.1)
  sign({ ...s, w: blade }, 'FARGO', 0.09, 86.08, 1.18, 0.38, 0.1)
}

function lale(s: Scene) {
  const { w } = s
  const rose = 0xd89698
  const entrance = portal(s, 1, 5.81, 7.43, 0.61, 85.87, 87.52, 0x322e33)
  glassDoor(entrance, 0.81, 82.69, iron, 1.21)
  w.face('flat', 0xab6449, 0.27, 82.62, 5.53, 3.06, 0.04)
  for (const y of [86.35, 86.64, 86.93]) w.ledge(rose, 3.94, y, 7.74, 0.17, 0.07, 0.09)
  w.ledge(rose, 4.11, 86.67, 2.37, 1, 0.17, 0.12)
  sign(s, 'Lale', 2.07, 86.39, 4.1, 0.58, 0.22, '#382832')
}

function gables(s: Scene, cafe: boolean) {
  const { w, b, p, base, parts, near } = s
  const top = cafe ? 89.76 : 91.5
  const trim = cafe ? 0x3e3033 : 0xf2e3d8
  const color = cafe ? 0xeee4d5 : 0xb4887c
  const mid = w.len / 2
  // The footprint of the salmon front includes upper bows, clear below.
  shell(b, parts, cafe ? p : [p[0], ...p.slice(6)], base, top, color)
  const sill = top - 3.45
  for (const u of [2.34, w.len - 2.34]) {
    const front = bay(w, [[u - 1.57, -0.04], [u - 1.57, 0.82], [u + 1.57, 0.82], [u + 1.57, -0.04]],
      sill, top - 0.55, color, parts)[1]
    windowPane(front, 1.57, sill + 0.44, 2.84, 2.03, 3, 0, trim)
    ridge(front, -0.03, 3.17, top - 0.54, top + 0.07, 1, 0x60423b, color, false)
    front.ledge(trim, 1.57, top - 0.56, 3.27, 0.11, 0.43, 0.12)
    if (near) for (const u of [0.32, 1.53, 2.83]) front.ledge(color, u, sill - 0.07, 0.21, 0.18, 0.5, -0.31)
  }
  windowPane(w, mid, sill + 1.12, 1.29, 1.31, 2, 0, trim)
  w.ledge(color, mid, top + 0.12, w.len, 0.28, 0.33)
  for (const u of [2.34, mid, w.len - 2.34]) {
    w.ledge(color, u, top + 0.42, 1.83, 0.43, 0.34)
    ridge(w, u - 0.84, u + 0.84, top + 0.61, top + 1.06, 0.3, trim, color, false)
  }
  ridge(panel(w, mid - 1, mid + 1, 0.72), 0, 2, top - 0.32, top + 0.6, 0.85, 0x563b35, 0x563b35, false)
  if (cafe) {
    glassDoor(w, 1.08, 82.58, iron, 1.26)
    for (const u of [2.96, 4.02, 5.39]) glassDoor(w, u, 82.44, 0x4f3530, 1.04)
    windowPane(w, 8.21, 82.94, 4.04, 2.12, 3, 0, iron)
    canopy(w, 0.04, 85.17, w.len - 0.08, 0xaa353a)
    streetTree(s, 0.31, 3.51, 4.61, 0.85)
  } else {
    shop(w, 0.14, 84.14, 4.39, ivory, 0.48, 3.19)
    glassDoor(w, 5.1, 83.98, 0x435563)
    shop(w, 5.71, 83.87, 3.81, charcoal, 0.68, 3.22)
    w.ledge(0xbf5031, 7.62, 86.99, 3.93, 0.79, 0.19, 0.14)
    w.ledge(0x689253, 6.39, 86.99, 0.98, 0.72, 0.07, 0.26)
    streetTree(s, 1.35, 3.43, 4.44, 1.24)
  }
}

function archedBank(s: Scene) {
  const { w, p, b, parts, base, near } = s
  const stone = 0xb3a494
  const mid = w.len / 2
  shell(b, parts, p, base, 94.44, stone, 0x94908b)
  const side = new Wall(b, ...p[4], ...p[0])
  for (const wall of [w, new Wall(b, ...p[0], ...p[1]), side]) {
    for (const [y, h] of [[85.87, 0.21], [86.21, 0.09], [93.84, 0.15], [94.44, 0.36]]) {
      if (wall === w && y < 87) {
        const width = mid - 1.45
        for (const u of [width / 2, w.len - width / 2]) w.ledge(0xc3b8aa, u, y, width, h, 0.47, 0.15)
      } else wall.ledge(0xc3b8aa, wall.len / 2, y, wall.len + 0.14, h, 0.47, 0.15)
    }
    if (near) for (let j = 0; j < wall.len / 0.38; j++)
      wall.ledge(0x988a78, j * 0.38, 94.08, 0.15, 0.23, 0.27, 0.14)
  }
  for (const u of [1.09, 2.64, w.len - 2.64, w.len - 1.09]) {
    w.ledge(0xc5b7a5, u, 89.98, 0.68, 7.52, 0.32, 0.18)
    for (const y of [86.45, 93.42]) w.ledge(0xd4c8b7, u, y, 0.95, 0.31, 0.53, 0.23)
  }
  arch(w, mid, 87.99, 1.69, 2.21, 1.98, 0.13, 0xe5d8c7, 0x39404c)
  for (const offset of [-0.57, 0.57]) w.ledge(0xb1a997, mid + offset, 90.03, 0.06, 4.07, 0.08, 0.18)
  w.ledge(0xb1a997, mid, 90.31, 3.35, 0.08, 0.08, 0.18)
  w.ledge(0xb1a997, mid, 88.17, 3.92, 0.27, 0.63, 0.18)
  for (const u of [mid - 0.62, mid + 0.62]) glassDoor(w, u, 84.51, iron, 1.23)
  w.ledge(0x41557b, mid, 87.08, 3.74, 0.57, 0.9, 0.42)
  if (near) for (let j = 0; j <= 18; j++)
    w.ledge(0xafa493, mid - 1.26 + j * 0.14, 85.83, 0.026, 2.44, 0.04, 0.21)
}

function emporium(s: Scene) {
  const { w, b, p, base, parts } = s
  const stone = 0xc1a88d
  shell(b, parts, p, base, 90.11, stone, 0x818081)
  const side = new Wall(b, ...p[1], ...p[2])
  const cut = 14.23
  shell(b, parts, [p[0], p[1], point(side, cut, 0), point(w, 0, -cut)], 90.11, 93.74, stone)
  glassDoor(w, 1, 85.02, charcoal, 1.19)
  windowPane(w, 1, 87.31, 1.19, 0.78, 1, 0, charcoal)
  for (const [u, width] of [[3.08, 1.62], [4.85, 1.62], [7.71, 1.04]]) {
    windowPane(w, u, 85.63, width, 2.42, 1, 0.03, charcoal)
  }
  glassDoor(w, 6.46, 84.91, charcoal, 1.27)
  windowPane(w, 6.46, 87.21, 1.27, 0.84, 1, 0, charcoal)
  w.ledge(0xdec58c, 4.62, 89.04, 5.65, 1.09, 0.21, 0.16)
  sign(s, 'Emporium', 2.04, 88.69, 3.58, 0.64, 0.29, '#462f1f')
  w.ledge(0x92332c, 6.82, 89.04, 0.93, 0.78, 0.06, 0.3)
  w.ledge(0x483631, 8.17, 89.17, 0.22, 1.05, 1.61, 0.8)
  for (const [u, span] of [[1.42, 1.19], [4.31, 1.13], [7.22, 2.14]]) {
    windowPane(w, u, 90.19, span, 1.98, span > 2 ? 2 : 1, 0, charcoal)
  }
  for (const [u, span] of [[1.53, 2.64], [7.21, 1.22], [8.73, 1.22], [12.14, 2.28]]) {
    windowPane(side, u, 90.19, span, 1.98, span > 2 ? 2 : 1, 0, charcoal)
  }
  for (const [wall, width] of [[w, w.len], [side, cut]] as const) {
    for (const y of [88.16, 90.12, 92.23, 93.68]) wall.ledge(0x806b5f, width / 2, y, width, 0.13, 0.26, 0.12)
  }
  windowPane(side, 1.64, 85.55, 2.82, 2.49, 2, 0, iron)
}

function seventhCorner(s: Scene) {
  const { b, w, p, base, parts, near } = s
  const sand = 0xe4d3b9
  // Bring the two stacked rows of polygonal windows out over the stores.
  const side = new Wall(b, ...p[13], ...p[1])
  const corner = point(w, 16.56, -0.65)
  shell(b, parts, [p[1], p[2], point(w, 0, -0.51), point(w, 14.83, -0.51), corner, p[13]], base, 97.59, sand, 0x908d8c)
  const front = panel(w, 0, 14.8, -0.51)
  shop(front, 0.07, 86.34, 5.14, 0x77695d, 0.58, 3.12)
  canopy(front, 0, 89.17, 5.31, 0x476583)
  glassDoor(front, 6.31, 86.4, 0x9e7653, 1.21)
  shop(front, 7.06, 86.51, 7.54, 0x605454, 0.85, 3.16)
  canopy(front, 7.04, 89.36, 7.73, 0x855559)
  const low = 89.98
  for (const mid of [1.91, 6.35, 10.91, 15.21]) {
    const bow = bay(w, [[mid - 1.64, -0.66], [mid - 1.16, 0.5], [mid + 1.16, 0.5],
      [mid + 1.64, -0.66]], low, 98.04, sand, parts)
    for (const panel of bow) {
      const wide = panel.len > 1.6
      for (const y of [90.88, 94.39]) windowPane(panel, panel.len / 2, y, panel.len - 0.36, 2.13, wide ? 2 : 1)
      for (const y of [90.07, 97.49, 98.04]) panel.ledge(0xf6ebdc, panel.len / 2, y, panel.len + 0.06, 0.15, 0.26, 0.06)
    }
  }
  for (const y of [90.16, 93.76]) {
    railing(w, 8.65, y, 2.45, 0.97)
    w.ledge(0xa08e79, 8.65, y, 2.45, 0.13, 1.13, 0.37)
    if (near) for (let j = 0; j < 14; j++)
      w.ledge(0xb3a893, 9.43 - j * 0.115, y + j * 0.253, 0.61, 0.06, 0.22, 0.7)
  }
  for (const y of [90.88, 94.39]) {
    windowPane(side, side.len - 1.91, y, 2.41, 2.06, 2)
    windowPane(side, 1.18, y, 1.97, 2.06, 1)
  }
  const sideBay = bay(side, [[5.37, -0.06], [5.97, 0.77], [8.37, 0.77], [8.97, -0.06]], low, 98.04, sand, parts)
  for (const face of sideBay) for (const y of [90.88, 94.39])
    windowPane(face, face.len / 2, y, face.len - 0.25, 2.06, face.len > 2 ? 2 : 1)
  side.face('flat', 0x8c5243, 2.8, base, side.len - 2.8, low - base, 0.02)
  windowPane(side, 1.51, 86.98, 2.46, 2.35, 2, 0.04)
  windowPane(side, side.len - 1.91, 87.21, 1.56, 1.25, 2, 0.04)
  for (const y of [90.04, 93.71]) {
    railing(side, 4.12, y, 2.12, 0.92)
    side.ledge(0xb5a084, 4.12, y, 2.12, 0.11, 0.8, 0.32)
  }
  streetTree(s, 2.18, 3.29, 4.46, 1.26)
}

function pizzeria(s: Scene) {
  const { b, w, p, base, near, parts } = s
  const navy = 0x324255
  const green = 0x196044
  shell(b, parts, p, base, 89.33, ivory, 0x8e8c88)
  const porch = new Wall(b, ...p[5], ...p[6])
  shop(new Wall(b, ...p[3], ...p[4]), 0.09, 83.47, 4.56, 0x4b6456, 0.61)
  for (const [left, tint] of [[0, 0x875248], [4.6, 0xdfc58e]]) {
    shop(porch, left + 0.1, 83.73 + left * 0.04, 4.37, tint, left ? 0.16 : 0.78, 3.13)
    porch.ledge(tint, left + 2.3, 88.17, 4.59, 2.37, 0.16, 0.1)
    porch.ledge(left ? charcoal : ivory, left + 2.3, 87.54, 4.39, 1.14, 0.28, 0.23)
    if (left) canopy(porch, 4.64, 86.85, 4.51, 0xe1ca8b)
  }
  sign({ ...s, w: porch }, 'POKE ORIGIN', 0.28, 87.26, 4, 0.6, 0.39, '#542e28')
  const side = new Wall(b, ...p[8], ...p[9])
  for (const wall of [w, side]) {
    wall.face('flat', green, 0, 83.76, wall.len, 1.59, 0.023)
    wall.ledge(oxblood, wall.len / 2, 89.32, wall.len, 0.18, 0.32, 0.12)
  }
  for (const [mid, width] of [[2.06, 3.82], [6.81, 3.95], [13.35, 4.92]]) {
    windowPane(w, mid, 85.32, width, 1.92, 2, 0.03, iron)
  }
  glassDoor(w, 4.41, 84.04, green, 0.96)
  glassDoor(w, 9.86, 84.15, iron, 1.74)
  const shade = 87.07
  canopy(w, 0, shade, w.len, navy)
  if (near) for (let x = 0; x < w.len - 0.14; x += 0.28) {
    b.quad('flat', 0xc69063, w.pt(x, shade + 0.015, 1.28), w.pt(x + 0.13, shade + 0.015, 1.28),
      w.pt(x + 0.13, shade + 0.545), w.pt(x, shade + 0.545))
  }
  sign(s, 'RESTAURANT', 0.89, 86.91, 3.44, 0.31, 1.31)
  sign(s, 'PIZZERIA', 7.12, 86.91, 2.43, 0.31, 1.31)
  sign(s, "PASQUALE'S", 12.57, 86.91, 3.26, 0.31, 1.31)
  w.ledge(oxblood, w.len - 0.1, 89.09, 0.3, 1.39, 2.71, 1.35)
  const blade = new Wall(b, ...point(w, w.len - 0.1, 0), ...point(w, w.len - 0.1, 2.7))
  sign({ ...s, w: blade }, 'PIZZERIA', 0.14, 88.62, 2.41, 0.68, 0.17)
}

function restaurantRow(s: Scene) {
  const { b, w, p, base, parts, near } = s
  shell(b, parts, p, base, 90.18, 0x776560, 0x797676)
  const green = 0x3f7356
  const brick = 0x754838
  // Five businesses share a continuous roof edge. The last one has a
  // much higher fascia above the adjacent restaurant awnings.
  for (const [a, end, c, door] of [
    [0, 5.26, green, 0.68], [5.26, 10.03, charcoal, 0.26], [10.03, 15.29, charcoal, 0.28],
    [15.29, 25.32, 0xab3042, 0.24], [25.32, w.len, 0x302f45, 0.69],
  ]) {
    const span = end - a
    const floor = b.at(...point(w, (a + end) / 2, 0))
    shop(w, a + 0.09, floor, span - 0.18, a > 20 ? ivory : brick, door, 3.14)
    w.ledge(c, a + span / 2, 88.85, span, 2.48, 0.31, 0.09)
    if (a < 25) {
      for (let k = a + 0.2; k < end; k += 1.24)
        w.ledge(0x978576, k, floor + 1.49, 0.055, 1.96, 0.05, 0.08)
      canopy(w, a, 87.71, span, c)
      w.ledge(0xbbab93, a + span / 2, 89.83, span, 0.26, 0.94, 0.39)
    }
  }
  sign(s, 'CAFE RAIN TREE', 0.35, 87.55, 4.51, 0.31, 1.31)
  w.ledge(0xe3d9c7, 7.61, 88.96, 4.37, 1.21, 0.15, 0.18)
  sign(s, 'Dumpling', 5.61, 88.93, 3.97, 0.46, 0.27, '#692b22')
  sign(s, 'Fantasy', 6.32, 88.43, 3, 0.46, 0.27, '#692b22')
  sign(s, 'Banh Mi', 10.88, 88.74, 2.84, 0.39, 0.27)
  sign(s, 'CRUNCH', 11.97, 88.31, 2.52, 0.4, 0.27)
  sign(s, 'SUNSET INDIAN CUISINE', 16.37, 87.52, 7.95, 0.36, 1.31)
  sign(s, 'CROSSROADS', 30.43, 88.17, 6.51, 0.67, 0.27)
  const side = new Wall(b, ...p[3], ...p[4])
  windowPane(side, side.len - 1.96, 85.25, 3.65, 2.49, 3, 0, brick)
  streetTree(s, 15.15, 3.09, 3.9, 1.23)
  if (near) for (let u = 0.38; u < 25.3; u += 0.93) w.ledge(iron, u, 89.69, 0.08, 0.1, 1.16, 0.52)
}

function ninthCorner(s: Scene) {
  const { w, b, p, base, parts, near } = s
  const blue = 0x344579
  shell(b, parts, p, base, 86.73, 0xcfc6b7, 0x7e7d77)
  const front = new Wall(b, ...p[13], ...p[4])
  const strip = panel(front, 0, front.len, 0.87)
  strip.ledge(0x906644, strip.len / 2, 84.15, strip.len, 5.17, 0.92, -0.45)
  parts.push(volume(front, front.len / 2, 0.43, front.len, 0.88, base, 86.73))
  for (const [x, width, c] of [[0, 4.61, ivory], [4.61, strip.len - 4.61, 0x3a4b43]]) {
    shop(strip, x + 0.15, 81.93 - x * 0.04, width - 0.3, c, 0.47, 3.44)
    canopy(strip, x, 85.04, width, c)
  }
  const side = new Wall(b, ...p[4], ...p[9])
  const west = panel(side, 0, 20.08, 1.25)
  west.ledge(blue, 10.04, 84.13, 20.08, 5.16, 1.31, -0.64)
  parts.push(volume(side, 10.04, 0.61, 20.08, 1.28, base, 86.73))
  glassDoor(west, 1.23, 81.42, charcoal, 1.69)
  windowPane(west, 5.04, 82.53, 5.77, 1.58, 5, 0, ivory)
  west.ledge(0x9c4434, 4.13, 84.61, 8.15, 1.1, 0.19, 0.14)
  windowPane(west, 10, 85.22, 19.91, 0.91, 31)
  west.ledge(iron, 10, 86.71, 20.2, 0.23, 0.69, 0.23)
  if (near) {
    // A simplified skyline on the blue wall, below the clerestory.
    for (let i = 0; i < 12; i++) {
      const x = 9.71 + i * 0.48
      const y = 83.15 + [0.18, 0.5, 0.28, 0.72, 1.18, 0.56][i % 6]
      for (const u of [x, x + 0.43]) b.rod(0x8f9cc0, west.pt(u, 82.48, 0.04), west.pt(u, y, 0.04), 0.025)
      west.ledge(0x8f9cc0, x + 0.22, y, 0.46, 0.026, 0.026, 0.04)
    }
  }
  const shoes = panel(w, w.len - 10.92, w.len, 0)
  shop(shoes, 0.15, 82.19, shoes.len - 0.36, 0x493d3a, 0.68, 3.59)
  shoes.ledge(0xddd9cd, shoes.len / 2, 87.08, shoes.len, 1.09, 0.31, 0)
  shoes.ledge(0xddd9cd, shoes.len / 2, 87.71, 5.98, 0.34, 0.31, 0)
  canopy(shoes, 0, 85.43, shoes.len - 0.06, 0x233e68)
  sign({ ...s, w: shoes }, 'WALK RUN HIKE PLAY LIVE', 1.86, 85.26, 3.88, 0.31, 1.31)
  sign({ ...s, w: shoes }, 'on the run', 6.11, 85.26, 3.22, 0.31, 1.31)
}

const fronts = new Map<string, [number, number, number, number, (s: Scene) => void]>([
  ['0035967', [9, -5303.2, 3, 4, resale]],
  ['0009259', [6, -5399.39, 0, 1, wells]],
  ['0017415', [4, -5417.56, 1, 2, lale]],
  ['0017481', [8, -5422.26, 0, 1, (s) => gables(s, true)]],
  ['0043570', [20, -5389.71, 0, 6, (s) => gables(s, false)]],
  ['0015647', [5, -5377.66, 1, 2, archedBank]],
  ['0016180', [4, -5348.83, 0, 1, emporium]],
  ['0018628', [15, -5280.68, 3, 12, seventhCorner]],
  ['0007524', [10, -5375.5, 7, 8, pizzeria]],
  ['0004805', [8, -5314.85, 4, 5, restaurantRow]],
  ['0004904', [14, -5444.28, 8, 9, ninthCorner]],
])

export function eighthAvenue(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[] = []) {
  const { p, id } = lot
  const front = fronts.get(id)
  if (!front || p.length !== front[0] || p[0][0] !== front[1]) return
  const base = Math.min(lot.base, ...p.map((pt) => b.at(...pt))) - 0.43
  const w = new Wall(b, ...p[front[2]], ...p[front[3]])
  const parts: Scene['parts'] = []
  front[4]({ b, p, base, near, owned, w, parts })
  lot.top = Math.max(...parts.map((part) => part.top))
  return recordProfile(lot, parts)
}
