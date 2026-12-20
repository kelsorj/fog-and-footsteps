import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, type V, Wall } from './geometry'
import { arch, bay, garage, iron, panel, point, railing, ridge, shell, shrub, volume, windowPane } from './houseDetails'
import { block, sign, type Site } from './marquee'
import { portalSteps, type Access } from './portalSteps'
import { measuredHeight, recordProfile } from './surveyLevels'

const sand = 0xc6af99, trim = 0xefe1c9, wood = 0x503327, tile = 0x602e2a

function tiledSlope({ w, near }: Site, a: V, b: V, peak: V) {
  w.b.triangle('flat', tile, a, b, peak)
  if (!near) return
  const rows = Math.ceil((peak[1] - a[1]) / 0.16)
  for (let j = 1; j < rows; j++) {
    const t = j / rows
    const edge = (p: V): V => [
      p[0] + t * (peak[0] - p[0]), p[1] + t * (peak[1] - p[1]), p[2] + t * (peak[2] - p[2]),
    ]
    w.b.rod(0x4e251f, edge(a), edge(b), 0.033, 'matte', 'box')
  }
}

// West-facing frontages, increasing south along 19th. The front planes
// in the source rings include the stairs, planters and projecting bay.
function holyWord(s: Site) {
  const { w, lot, parts, near } = s
  const x = w.len / 2
  const p = lot.p
  const back = [p[0], p[1], p[2], p[3], p[4], point(w, -0.12, -6), point(w, 15.16, -6), p[7]]
  shell(w.b, parts, back, 129, 133.7, sand)
  block(s, 0, 8.34, -16.46, -5.99, 133.68, 134.69, sand)
  block(s, 8.34, w.len, -26.5, -5.99, 133.68, 134.96, sand)
  ridge(panel(w, 0, w.len, -6), 8.4, 15.05, 134.96, 136.22, 20.5, tile, sand, false, 0)
  parts.push(volume(w, 11.72, -16.25, 6.67, 20.5, 134.96, 136.22))

  // The two front slopes meet off center and at different elevations.
  // The small entrance pediment is independent of the high point behind it.
  const eave = 134.82
  for (const [a, b] of [[0, x - 1.3], [x + 1.3, w.len]]) block(s, a, b, -6, -0.9, 129, eave, sand)
  block(s, x - 1.3, x + 1.3, -6, -2.23, 129, eave, sand)
  block(s, x - 1.3, x + 1.3, -2.23, -0.9, 134.1, eave, sand)
  const split = 8.4
  const a = w.pt(0, eave, -0.8), b = w.pt(split, eave, -0.8), c = w.pt(w.len, eave, -0.8)
  const d = w.pt(0, eave, -6), e = w.pt(split, 137.19, -6), f = w.pt(w.len, eave, -6)
  const g = w.pt(split, 138.35, -6)
  tiledSlope(s, a, b, e)
  tiledSlope(s, d, a, e)
  tiledSlope(s, b, c, g)
  tiledSlope(s, c, f, g)
  w.b.triangle('flat', sand, b, g, e)
  w.b.triangle('flat', sand, d, e, w.pt(split, eave, -6))
  w.b.triangle('flat', sand, f, w.pt(split, eave, -6), g)
  w.b.rod(0x69352b, a, e, 0.09)
  w.b.rod(0x69352b, c, g, 0.09)
  parts.push(volume(w, split / 2, -3.4, split, 5.2, eave, 137.19),
    volume(w, (split + w.len) / 2, -3.4, w.len - split, 5.2, eave, 138.35))
  w.ledge(iron, split, 138.93, 0.13, 1.44, 0.13, -5.85)
  w.ledge(iron, split, 139.19, 1, 0.12, 0.14, -5.85)
  parts.push(volume(w, split, -5.85, 1, 0.15, 138.3, 139.65))

  const face = panel(w, 0, w.len, -0.9)
  face.ledge(trim, x, 134.71, w.len + 0.08, 0.22, 0.34)
  face.ledge(trim, x, 134.38, w.len, 0.09, 0.22)
  for (const side of [-1, 1]) {
    const column = x + side * 1.55
    block(s, column - 0.25, column + 0.25, -0.94, -0.52, 130.11, 134.8, trim)
    if (near) {
      for (let j = 0; j < 10; j++) w.ledge(sand, column, 131.19 + j * 0.33, 0.51, 0.021, 0.42, -0.72)
      w.ledge(0x624c3c, column, 133.07, 0.44, 0.63, 0.07, -0.5)
      for (let j = 0; j < 4; j++) w.face('flat', 0xb49c78, column - 0.16, 132.93 + j * 0.08, 0.32, 0.018, -0.45)
    }
    for (let i = 0; i < 4; i++) {
      const u = x + side * (2.68 + i * 1.32)
      face.face('flat', trim, u - 0.53, 130.51, 1.06, 3.39, 0.03)
      face.face('flat', sand, u - 0.44, 133.07, 0.88, 0.74, 0.054)
      const door = i === 3 && side < 0
      face.face('flat', door ? wood : 0x924d48, u - 0.44, 130.53, 0.88, 2.44, 0.064)
      if (door || !near) continue
      for (let j = -2; j <= 2; j++) face.ledge(0xb17568, u + j * 0.17, 132.02, 0.019, 1.89, 0.02, 0.082)
    }
    const bed = x + side * 4.32
    const y = w.b.at(...point(w, bed, 0))
    block(s, bed - 2.01, bed + 2.01, -0.74, -0.03, y - 0.4, y + 0.27, 0x875046)
    for (let j = -2; j <= 2; j++) shrub(w, bed + j * 0.72, -0.49, 1.31)
  }
  const entry = panel(w, 0, w.len, -2.22)
  arch(entry, x, 130.58, 0.89, 2.47, 0.29, 0.05, wood, 0x63534a)
  for (let j = -1; j <= 1; j++) entry.ledge(wood, x + j * 0.46, 131.96, 0.085, 2.62, 0.085, 0.102)
  entry.ledge(wood, x, 131.58, 1.76, 0.09, 0.09, 0.105)
  const portico = panel(w, x - 1.85, x + 1.85, -0.53)
  portico.ledge(trim, 1.85, 134.59, 3.76, 0.4, 0.73, -0.125)
  ridge(portico, 0, 3.7, 134.8, 136.26, 2.55, tile, sand, false)
  for (const u of [0.04, 3.66]) w.b.rod(trim, portico.pt(u, 134.78, 0.04), portico.pt(1.85, 136.15, 0.04), 0.26)
  sign(s, portico, 'church', 1.85, 134.59, 3.22, 0.3, 0.25, ['HOLY WORD CHURCH'], '#513b2b', '#efe1c9')
}

function landing(s: Site, access: Access | undefined, u: number, v: number, width: number, depth: number, y: number, color: number) {
  const { w } = s
  w.ledge(color, u, y - 0.1, width, 0.2, depth, v)
  s.parts.push(volume(w, u, v, width, depth, y - 0.2, y))
  if (access) access.colliders.push(access.walker.box(...w.pt(u, y - 0.1, v), width, 0.2, depth, w.yaw))
}

function northHouse(s: Site, access?: Access) {
  const { w, parts, near, lot } = s
  const rose = 0xe3c4ba
  // The street gable only covers the first twelve meters. Two steps
  // down lead to a small pitched roof beyond the side light well.
  const p = lot.p
  shell(w.b, parts, [p[0], p[1], point(w, 0, -15), point(w, 7.5, -15), ...p.slice(4)], 129, 133.07, rose)
  ridge(panel(w, 0.06, 7.69, -18.71), 0, 7.63, 133.07, 134.86, 7.52, 0x857565, rose, false)
  parts.push(volume(w, 3.88, -22.47, 7.63, 7.52, 133.07, 134.86))
  block(s, 0, 7.5, -15, -11.9, 129, 136.19, rose)
  block(s, 0, w.len, -11.91, -1.17, 129, 138.88, rose)
  block(s, 0, 5.36, -1.18, -0.67, 133.45, 138.86, rose)
  const upper = panel(w, 0, w.len, -0.67)
  ridge(upper, 0.02, 5.36, 138.88, 140.98, 11.24, 0x776861, rose, false, 0.09)
  parts.push(volume(w, 2.69, -6.29, 5.34, 11.24, 138.87, 140.98))
  ridge(panel(w, 5.26, 7.47, -1.17), 0, 2.21, 138.88, 140.98, 10.74, 0x776861, rose, true)
  parts.push(volume(w, 6.36, -6.54, 2.21, 10.74, 138.88, 140.98))
  windowPane(upper, 2.68, 133.95, 3.79, 1.68, 3, 0, 0xc6ada1)
  for (const u of [1.87, 3.55]) windowPane(upper, u, 136.87, 1.16, 1.66, 1, 0, 0xb89887)
  for (let j = 0; j < 7; j++) upper.ledge(iron, 2.69, 139.52 + 0.102 * j, 0.43, 0.06, 0.08, 0.12)

  const lower = panel(w, 0, w.len, -1.17)
  garage(lower, 1.75, 130.54, 2.22, wood, false)
  if (near) {
    lower.face('flat', 0x76906b, 3.58, 131.96, 0.59, 0.63, 0.035)
    for (let i = 0; i <= 3; i++) {
      lower.ledge(0x4e6142, 3.58 + i * 0.196, 132.27, 0.025, 0.63, 0.04, 0.06)
      lower.ledge(0x4e6142, 3.88, 131.96 + i * 0.21, 0.6, 0.025, 0.04, 0.06)
    }
  }
  lower.face('flat', wood, 6.05, 133.3, 0.96, 2.07, 0.03)
  windowPane(lower, 6.48, 136.81, 1.41, 1.56, 1)
  w.ledge(trim, 6.43, 136.55, 2.19, 0.16, 1.14, -0.63)
  railing(w, 6.43, 136.61, 2.16, -0.07)
  if (near) for (const u of [5.35, 6.07, 6.79]) {
    for (const j of [0, 1]) w.b.rod(trim, w.pt(u, 136.63 + j * 0.84, -0.05), w.pt(u + 0.72, 137.47 - j * 0.84, -0.05), 0.047)
  }

  // This flight runs along the street, with a separate door below the landing.
  const stair = new Wall(w.b, ...point(w, 6.02, -1.16), ...point(w, 6.02, -0.02))
  portalSteps(stair, 133.3, 3.12, near, access, [1.1], 0xbba99b)
  block(s, 6.02, w.len, -1.17, -0.03, 129, 133.11, rose)
  landing(s, access, (6.02 + w.len) / 2, -0.6, w.len - 6.02, 1.14, 133.3, rose)
  w.face('flat', wood, 6.29, 130.32, 0.97, 2.32, 0.01)
  railing(w, 6.79, 133.31, w.len - 6.02, -0.055)
}

function southHouse(s: Site, access?: Access) {
  const { w, parts, near, lot } = s
  const yellow = 0xf2dead
  const p = lot.p
  shell(w.b, parts, [p[0], p[1], point(w, -1.38, -5), point(w, 0, -5),
    point(w, 0, -3.9), point(w, w.len, -3.9), ...p.slice(7)], 130, 137.18, yellow)
  const steps = panel(w, -1.37, -0.025, -3.9)
  portalSteps(steps, 134.23, 3.95, near, access, [0.11], 0xa78468)
  landing(s, access, -0.7, -4.45, 1.36, 1.1, 134.23, 0xc4a685)
  w.face('flat', wood, -1.2, 134.19, 0.95, 2.2, -4.97)
  block(s, 0, w.len, -3.91, -1.58, 130, 137.28, yellow)
  for (const [a, b] of [[0, 1.68], [4.56, w.len]]) block(s, a, b, -1.58, 0, 130, 133.8, yellow)
  garage(panel(w, 0, w.len, -1.58), 3.12, 131.24, 2.58, 0xc8ad8f, true)
  block(s, 0, w.len, -1.59, 0, 133.8, 137.76, yellow)
  block(s, 1.24, 5, -0.32, 0, 137.76, 137.93, yellow)
  ridge(w, 1.27, 4.97, 137.93, 138.12, 0.33, 0xc4af8d, yellow, false, 0.02)
  parts.push(volume(w, 3.12, -0.16, 3.7, 0.32, 137.93, 138.12))
  const profile: Point[] = [[1.39, 0], [2.27, 0.77], [3.97, 0.77], [4.85, 0]]
  const faces = bay(w, profile, 133.79, 136.92, yellow, parts)
  for (const f of faces) {
    windowPane(f, f.len / 2, 134.62, f.len - 0.23, 1.87, 1, 0, 0xcab792)
    for (const y of [133.83, 136.88]) f.ledge(trim, f.len / 2, y, f.len + 0.08, 0.14, 0.16)
    tiledSlope(s, f.pt(0, 136.97), f.pt(f.len, 136.97), w.pt(3.12, 137.46))
  }
  parts.push(volume(w, 3.12, 0.39, 3.46, 0.78, 136.92, 137.46))
}

const sites = new Map<string, [number, number, (s: Site, access?: Access) => void]>([
  ['0009454', [5, 6, holyWord]],
  ['0026448', [2, 3, northHouse]],
  ['0121440', [4, 6, southHouse]],
])

export function nineteenthBuilding(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[], access?: Access) {
  const spec = sites.get(lot.id)
  if (!spec || measuredHeight(lot) === undefined) return
  const [a, c, build] = spec
  const w = new Wall(b, ...lot.p[a], ...lot.p[c])
  const s: Site = { w, lot, near, parts: [], owned }
  build(s, access)
  return recordProfile(lot, s.parts)
}

export function nineteenthDrives(lots: Building[], visit: (at: Point, curb: Point, width: number) => void) {
  for (const lot of lots) {
    if (!sites.has(lot.id) || measuredHeight(lot) === undefined) continue
    if (lot.id === '0026448') visit([-6541.37, 3673.29], [-6544.46, 3672.97], 2.39)
    if (lot.id === '0121440') visit([-6544.19, 3698.86], [-6547.11, 3698.56], 2.79)
  }
}
