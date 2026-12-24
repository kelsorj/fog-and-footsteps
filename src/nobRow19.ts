// The south side of Broadway from Sansome to Battery. One parcel spans
// the taller gray building and the red apartments above the corner store.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { ivory, panel, point, shell, type Part } from './houseDetails'
import { light } from './clayEast'
import { artwork } from './waterfrontGeometry'
import { recordProfile } from './surveyLevels'
import { type Access, portalSteps } from './portalSteps'

const steel = 0x323031,
  gray = 0x9fa2a3,
  brick = 0x95503b,
  terra = 0xa15d49
type Site = { b: Batch; near: boolean; parts: Part[]; owned: MeshLambertMaterial[]; access?: Access }

// The ground grid beneath both buildings tilts through the narrow passage.
// USGS returns in the opening rise from 12.49 at x725 to 12.71 at x744.
// Give the passage a level cross section even between 5 m grid vertices.
// Blend back under the buildings and leave the street edge unchanged.
export function sansomePassage(x: number, z: number, h: number) {
  const t = Math.max(0, Math.min(1, (x - 725) / 5, (755 - x) / 5, (z + 580) / 5, (-560 - z) / 5))
  return h + (12.49 + 0.012 * (x - 725) - h) * t * t * (3 - 2 * t)
}
export function nobRow19Site(id: string) {
  return id === '0001551' || id === '0002289'
}
export function nobRow19(
  b: Batch,
  lot: Building,
  near: boolean,
  access?: Access,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  if (!nobRow19Site(lot.id)) return
  const s: Site = { b, near, parts: [], access, owned }
  if (lot.id === '0001551' && lot.p.length === 15 && lot.p[0][0] === 724.9) {
    sansome(s)
    battery(s)
  } else if (lot.id === '0002289' && lot.p.length === 13 && lot.p[0][0] === 755.35) office(s)
  else return
  return recordProfile(lot, s.parts)
}

function numberPlate(s: Site, w: Wall, id: 0 | 1 | 2, u: number, y: number, out: number) {
  if (!s.near || typeof document === 'undefined') return
  const name = 'broadway-battery-numbers'
  if (!s.b.materials[name]) {
    artwork(s.b, name, 384, 64, (g) => {
      g.fillStyle = 'white'
      g.font = 'bold 48px Arial'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      const addresses = ['255', '799', '755']
      addresses.forEach((text, i) => g.fillText(text, 64 + 128 * i, 32))
    })
    const sheet = s.b.materials[name] as MeshLambertMaterial
    sheet.vertexColors = true
    s.owned.push(sheet)
  }
  const width = id === 2 ? 0.64 : 1.24
  w.face(name, id === 2 ? steel : ivory, u - width / 2, y, width, id === 2 ? 0.27 : 0.46, out, [
    id / 3,
    0,
    (id + 1) / 3,
    1,
  ])
}
function entry(w: Wall, y: number, head: number) {
  const mid = w.len / 2
  light(w, mid, y - 0.03, w.len, head - y, 2, steel, 2.39 / (head - y))
  for (const side of [-0.14, 0.14]) w.ledge(ivory, mid + side, y + 1, 0.039, 0.55, 0.06, 0.134)
}
function screen(w: Wall, y: number, h: number, n: number) {
  light(w, w.len / 2, y, w.len, h, n, steel, 0)
  for (let j = 1; j <= 4; j++) w.face('flat', steel, 0, y + (h * j) / 5, w.len, 0.089, 0.11)
}
function sill(w: Wall, u: number, y: number, width: number, h: number, n = 2) {
  light(w, u, y, width, h, n, steel, 0.54)
  w.ledge(0x787169, u, y - 0.09, width + 0.12, 0.115, 0.3, 0.091)
}
function topEdge(w: Wall, top: number, h: number, c: number) {
  w.ledge(c, w.len / 2, top + h / 2, w.len, h, 0.21, -0.1)
}
function sansome(s: Site) {
  const { b, parts, near } = s
  const west = new Wall(b, 725.37, -591.82, 725.37, -570.68)
  const north = new Wall(b, 755.76, -591.82, 725.37, -591.82)
  // Deep stairwell lights between the three blocks continue to the roof.
  const corner: Point[] = [
    [725.37, -570.68],
    [748.72, -570.68],
    [748.72, -571.08],
    [751.72, -571.08],
    [751.72, -572.24],
    [755.76, -572.24],
    [755.76, -591.82],
  ]
  const lobby: Point[] = [
    [746.56, -591.82],
    [746.56, -590.47],
    [744.08, -590.47],
    [744.08, -591.82],
    [736.48, -591.82],
    [736.48, -590.47],
    [733.95, -590.47],
    [733.95, -591.82],
  ]
  const shaft: Point[] = [
    [725.37, -591.82],
    [725.37, -582.23],
    [726.65, -582.23],
    [726.65, -580.93],
    [725.37, -580.93],
  ]
  const garage: Point[] = [
    [725.37, -578.83],
    [726.44, -578.83],
    [726.44, -572.9],
    [725.37, -572.9],
  ]
  shell(b, parts, [...shaft, ...garage, ...corner, ...lobby], 8.4, 17.76, 0x858585)
  shell(b, parts, [...shaft, ...corner, ...lobby], 17.76, 32.96, gray)
  for (const w of [west, north]) topEdge(w, 32.96, 1.41, gray)
  west.ledge(steel, 15.955, 17.75, 5.93, 0.09, 1.09, -0.53)
  if (!near) return
  const roll = panel(west, 12.99, 18.92, -1.07)
  roll.face('flat', 0x594f45, 0, 12.04, roll.len, 4.41, 0.025)
  for (const u of [0.08, 1.02, 3, 4.91, 5.86]) roll.ledge(steel, u, 14.43, 0.052, 3.51, 0.07, 0.069)
  for (const y of [15.12, 16.21]) roll.ledge(steel, 2.96, y, 5.91, 0.097, 0.07, 0.069)
  for (let i = 0; i < 11; i++) roll.ledge(0x252525, 2.96, 16.39 + i * 0.105, 5.91, 0.066, 0.105, 0.075)
  screen(panel(west, 9.59, 10.89, -1.28), 12.82, 5.57, 1)
  light(west, 5.46, 13.87, 7.62, 4.34, 5, steel, 0.76)
  for (const [w, centers] of [
    [west, [5.13, 15.81]],
    [north, [5.02, 15.18, 25.39]],
  ] as const) {
    for (let i = 0; i < centers.length; i++) {
      const u = centers[i]
      for (let j = -2; j <= 2; j++) {
        if (w === west && i === 0 && j % 2) continue
        light(w, u + j * 1.19, 19.03, 0.69, 2.02, 1, steel, 0.28)
      }
      for (const y of [22.36, 28.04]) sill(w, u, y, 5.76, 4.32, 2)
      if (w === north) light(w, u, 13.07, 6, 4.99, 4, steel, 0.73)
    }
  }
  for (const y of [19.07, 22.4, 28.07]) sill(west, 19.53, y, 1.32, y < 20 ? 2.01 : 4.32, y < 20 ? 2 : 1)
  const door = panel(north, 9.2, 11.68, -1.35),
    other = panel(north, 19.28, 21.81, -1.35)
  entry(door, 12.68, 16.02)
  other.face('flat', steel, 0, 12.98, other.len, 3.03, 0.03)
  for (const w of [other, door, panel(west, 9.59, 10.89, -1.28)])
    for (const y of [16.04, 19.33, 22.65, 25.95, 29.2]) screen(w, y, 3.17, 2)
  north.ledge(0x70362b, 10.44, 16.35, 2.84, 0.23, 1.65, -0.57)
  numberPlate(s, north, 0, 10.44, 16.72, -1.12)
}

function battery(s: Site) {
  const { b, parts, near } = s
  // The shop turns the corner behind round columns. The service wall is
  // further back than the upper apartments along Battery.
  const court: Point[] = [
    [756.94, -591.9],
    [756.94, -577.99],
    [789.74, -577.99],
    [789.74, -577.82],
    [803.74, -577.82],
    [803.74, -573.16],
    [807.43, -573.16],
  ]
  const shop: Point[] = [
    [807.43, -589.47],
    [789.36, -589.47],
    [789.36, -591.9],
  ]
  const east: Point[] = [
    [807.43, -581.3],
    [809.18, -581.3],
    [809.18, -591.9],
  ]
  shell(b, parts, [...court, ...shop], 3.24, 11.91, 0x756f67)
  shell(b, parts, [...court, ...east], 11.91, 27.05, terra)
  // Close the underside where the two rows of street-facing glass turn
  // the corner behind the columns. The wall shells only cap the roof.
  b.box(0xc1a58b, 799.27, 11.9, -590.685, 19.82, 0.16, 2.43)
  b.box(0xc1a58b, 808.305, 11.9, -585.385, 1.75, 0.16, 8.17)
  const north = new Wall(b, 809.18, -591.9, 756.94, -591.9)
  const side = new Wall(b, 809.18, -581.3, 809.18, -591.9)
  const service = new Wall(b, 807.43, -573.16, 807.43, -581.3)
  service.face('flat', 0xbab3a5, 0, 6.16, service.len, 20.81, 0.035)
  for (const w of [north, side]) {
    w.ledge(0x6b645b, w.len / 2, 26.94, w.len + 0.96, 0.22, 1.56, 0.17)
    w.face('flat', 0x7a746b, 0, 22.38, w.len, 4.36, 0.018)
  }
  for (const x of [790.32, 795.12, 799.9, 804.7, 808.56]) {
    const z = -591.17
    b.post(0xc6baaa, x, 6.18, z, 5.74, 0.67)
    if (s.access) s.access.colliders.push(s.access.walker.box(x, 9.07, z, 0.58, 5.77, 0.58))
  }
  if (!near) return
  const glass = new Wall(b, 807.43, -581.3, 807.43, -589.47)
  light(glass, 1.88, 6.88, 3.68, 4.85, 3, steel, 0.74)
  entry(panel(glass, 3.73, 5.85, 0), 7.1, 11.72)
  light(glass, 7.0, 6.99, 2.24, 4.74, 2, steel, 0.74)
  for (const u of [3.71, 5.9]) glass.ledge(ivory, u, 9.29, 0.23, 5.2, 0.23, 0.13)
  numberPlate(s, glass, 1, 4.79, 9.63, 0.14)
  const front = new Wall(b, 807.43, -589.47, 789.36, -589.47)
  light(front, 7.3, 7.15, 14.4, 4.52, 9, steel, 0.7)
  front.face('flat', steel, 14.69, 7.49, 2.76, 3.94, 0.028)
  light(north, 25.21, 9.05, 10.66, 2.24, 7, steel, 0)
  for (let i = 0; i < 9; i++) north.ledge(steel, 25.21, 10.39 + i * 0.077, 10.62, 0.05, 0.07, 0.089)
  service.face('flat', 0x645f57, 3.82, 6.42, 3.94, 2.98, 0.05)
  service.ledge(steel, 5.8, 7.98, 0.046, 2.83, 0.08, 0.112)
  for (let i = 0; i < 8; i++) service.ledge(steel, 5.78, 10.53 + 0.078 * i, 3.87, 0.044, 0.077, 0.084)
  for (const y of [12.79, 16.05, 19.32]) sill(service, 6.08, y, 2.96, 1.97, 3)
  for (const [w, n] of [
    [north, 14],
    [side, 3],
  ] as const) {
    const pitch = w.len / n
    for (let i = 0; i < n; i++) {
      const u = pitch * (i + 0.5)
      for (const y of [12.89, 16.12, 19.36]) {
        if (w === side && i === 1) light(w, u, y + 0.78, 0.67, 0.53, 1, steel, 0)
        else {
          light(w, u, y, 1.83, 1.65, 2, steel, 0)
          w.ledge(0x5a4239, u, y - 0.055, 1.91, 0.12, 0.24, 0.082)
        }
      }
      light(w, u, 23.12, pitch - 0.49, 2.94, 2, steel, 0.53)
      w.ledge(0x9d9487, i * pitch + 0.13, 24.59, 0.29, 4.42, 0.38, 0.125)
    }
  }
}

function office(s: Site) {
  const { b, parts, near, access } = s
  const p: Point[] = [
    [809.3, -551.02],
    [809.3, -570.87],
    [804.83, -570.87],
    [804.83, -573.16],
    [803.74, -573.16],
    [803.74, -577.82],
    [789.74, -577.82],
    [789.74, -571.78],
    [755.35, -571.78],
    [755.35, -551.13],
  ]
  shell(b, parts, p, 2.67, 25.5, brick)
  const w = new Wall(b, ...p[0], ...p[1])
  topEdge(w, 25.5, 1.1, brick)
  const door = new Wall(b, 804.83, -570.87, 804.83, -573.16)
  const landing = new Wall(b, 807.48, -570.87, 807.48, -573.16)
  const h = 7.85
  b.box(0x9f5940, 806.155, h - 0.66, -572.015, 2.65, 1.32, 2.29)
  if (access) access.colliders.push(access.walker.box(806.155, h - 0.114, -572.015, 2.65, 0.228, 2.29))
  portalSteps(landing, h, 1.92, near, access, [2.22], 0xa75b40, 6.62)
  // Raised planting bed is outside the clear stair width.
  shell(
    b,
    parts,
    [
      [807.43, -576.08],
      [807.43, -573.16],
      [809.25, -573.16],
      [809.25, -576.08],
    ],
    5.84,
    7.78,
    0xb7a48d,
  )
  if (!near) return
  for (let i = 0; i < 5; i++) {
    const z = -573.59 - i * 0.49
    b.solid('crown', 0x435935, 808.03, 8.42 + 0.13 * Math.sin(i * 2), z, 1.43, 1.67, 1.04)
    b.solid('crown', i % 2 ? 0x4c653b : 0x536537, 808.73, 8.03 + 0.09 * (i % 3), z, 1.31, 1.13, 1.19)
  }
  // The stairs rise between the red end pier and the lighter service wall.
  new Wall(b, 807.43, -573.16, 804.83, -573.16).face('flat', 0xbab3a5, 0, h, 2.6, 17.55, 0.018)
  door.face('flat', 0x54433c, 0, h, door.len, 17.55, 0.018)
  entry(door, h, 11.87)
  for (const y of [14.09, 18.27, 22.22]) light(door, 1.14, y, 2.08, 2.46, 2, steel, 0.69)
  const pitch = w.len / 4
  for (let i = 0; i < 4; i++) {
    const u = (i + 0.5) * pitch
    light(w, u, 6.04 + i * 0.16, 3.86, 6.4 - i * 0.16, 3, steel, 0.65)
    for (let j = 0; j < 3; j++)
      w.face('flat', 0x68666a, u - 1.84 + j * 1.286, 6.51 + i * 0.16, 1.13, 1.05, 0.101)
    for (let j = 0; j < 20; j++)
      w.face('flat', 0x763c2c, (i + 1) * pitch - 0.49, 6 + j * 0.33, 0.46, 0.019, 0.019)
    for (const y of [14.08, 18.26, 22.23]) {
      const n = i === 3 ? 2 : 3
      for (let j = 0; j < n; j++) light(w, u + (j - 0.5 * (n - 1)) * 1.24, y, 1.07, 2.45, 1, steel, 0.73)
    }
    w.ledge(0x6f4030, u, 12.58, 4.27, 0.17, 0.21, 0.07)
  }
  numberPlate(s, w, 2, w.len - 0.26, 8.1, 0.14)
  w.ledge(brick, w.len / 2, 13.28, w.len, 0.16, 0.17, 0.087)
}
