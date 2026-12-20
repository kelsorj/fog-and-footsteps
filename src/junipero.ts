import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { panel, point, shell, shrub, volume, windowPane } from './houseDetails'
import { block, sign, type Site } from './marquee'
import { parked } from './parkedCar'
import { type Access, portalSteps } from './portalSteps'
import { measuredHeight, recordProfile } from './surveyLevels'
import type { urbanTrees } from './trees'

// Shared survey frame for the Junipero Serra / 19th intersection. Follow
// Shields east (u), then Beverly south (v). Heights use the USGS datum.
const origin: Point = [-6769.59, 7261.42], east: Point = [-6759.61, 7262.83]
const plaster = 0xede6d8, limestone = 0xd7c3ac, brick = 0x844235, slate = 0x322e32
const bronze = 0x4a352e, cream = 0xfff6e4, metal = 0x857262
type Approach = Access & { trees?: typeof urbanTrees }

function west(w: Wall, x: number, a: number, b: number) {
  return new Wall(w.b, ...point(w, x, a), ...point(w, x, b))
}

function spire({ w, near, parts }: Site) {
  const u = -3.48, v = 31.29
  const width = 6.2
  const corner = (x: number, z: number) => point(w, u + width * x, v + width * z)
  w.ledge(plaster, u, 81.49, width, 12.98, width, v)
  w.ledge(cream, u, 87.99, 6.32, 0.15, 6.32, v)
  parts.push(volume(w, u, v, width, width, 75, 88.07))
  const corners = [corner(-0.5, -0.5), corner(-0.5, 0.5), corner(0.5, 0.5), corner(0.5, -0.5)]
  for (let j = 0; j < 4; j++) {
    const face = new Wall(w.b, ...corners[j], ...corners[(j + 1) % 4])
    face.ledge(limestone, 3.1, 81.51, 1.85, 10.99, 0.19, 0.06)
    for (const x of [2.77, 3.43]) {
      face.ledge(bronze, x, 81.55, 0.43, 10.27, 0.09, 0.18)
      if (near) for (let k = 0; k < 11; k++) face.ledge(metal, x, 76.9 + k * 0.93, 0.44, 0.05, 0.1, 0.22)
    }
  }
  // The square shaft steps back twice before the dark fluted octagon.
  for (const [base, size, h] of [[88, 4.71, 1.63], [89.63, 3.88, 1.29]]) {
    w.ledge(bronze, u, base + h / 2, size, h, size, v)
    w.ledge(metal, u, base + h, size + 0.18, 0.13, size + 0.18, v)
    parts.push(volume(w, u, v, size, size, base, base + h))
    if (near) for (const side of [-1, 1]) for (let i = -3; i <= 3; i++) {
      w.ledge(metal, u + i * size / 8, base + h / 2, 0.08, h, 0.08, v + side * size / 2)
      w.ledge(metal, u + side * size / 2, base + h / 2, 0.08, h, 0.08, v + i * size / 8)
    }
  }
  const at = (i: number, r: number, y: number) =>
    w.pt(u + r * Math.cos(i * Math.PI / 4), y, v + r * Math.sin(i * Math.PI / 4))
  for (const [y, r, top, end] of [[90.9, 1.55, 96.38, 1.23], [96.38, 1.23, 96.96, 0.66], [96.96, 0.66, 106.74, 0.09]]) {
    for (let i = 0; i < 8; i++) {
      w.b.quad('flat', i % 2 ? bronze : 0x382826, at(i, r, y), at(i + 1, r, y), at(i + 1, end, top), at(i, end, top))
      w.b.rod(metal, at(i, r, y), at(i, end, top), top < 97 ? 0.11 : 0.04)
    }
    parts.push(volume(w, u, v, 2 * r, 2 * r, y, top))
  }
  w.b.post(bronze, ...w.pt(u, 106.65, v), 1.93, 0.116)
  w.ledge(bronze, u, 107.82, 0.13, 0.12, 1.28, v)
  parts.push(volume(w, u, v, 0.2, 1.28, 106.74, 108.58))
}

function temple(s: Site, access?: Approach) {
  const { w, near, parts } = s
  block(s, -2.3, 12, 0, 34.04, 69, 79.37, plaster)
  block(s, -3.7, 17.57, 2.4, 10.18, 69, 79.35, limestone)
  // The dark nave roof and the shorter cross gable meet high above the east windows.
  for (const [a, start, end, x, eave, span, peak] of [
    [w, -0.35, 34.36, 4.85, 79.37, 7.55, 86.97],
    [west(w, 17.74, 0, 12), 0, 21.6, 6.31, 79.35, 4.18, 83.23],
  ] as const) {
    for (const side of [-1, 1]) {
      const left = a.pt(x + side * span, eave, start), right = a.pt(x + side * span, eave, end)
      const l = a.pt(x, peak, start), r = a.pt(x, peak, end)
      w.b.quad('flat', slate, left, right, r, l)
      for (const [p, q] of [[left, l], [right, r], [left, right]]) w.b.rod(bronze, p, q, 0.18)
      if (near) for (let i = 1; i < 7; i++)
        w.b.rod(0x413c40, a.pt(x + span * side * i / 7, peak - (peak - eave) * i / 7, start),
          a.pt(x + span * side * i / 7, peak - (peak - eave) * i / 7, end), 0.05)
    }
    for (const z of [start, end])
      w.b.triangle('flat', plaster, a.pt(x - span, eave, z), a.pt(x + span, eave, z), a.pt(x, peak, z))
    for (let i = 0; i < 6; i++) parts.push(volume(a, x, (start + end) / 2,
      2 * span * (1 - i / 6), end - start, eave, eave + (peak - eave) * (i + 1) / 6))
  }
  for (const v of [34.4, -0.38]) {
    w.b.rod(limestone, w.pt(4.85, 83, v), w.pt(4.85, 83, v + Math.sign(v) * 0.13), 2.22)
    w.b.rod(metal, w.pt(4.85, 83, v), w.pt(4.85, 83, v + Math.sign(v) * 0.17), 1.72)
  }
  const nave = west(w, -2.3, 0, 34)
  for (const u of [11.7, 14.5, 17.3, 20.1, 22.9, 25.7]) {
    windowPane(nave, u, 75.85, 1.46, 3.18, 3, 0, limestone)
    const columnBase = u < 20 ? 72.98 : 75.85
    nave.ledge(cream, u - 1.34, (79.48 + columnBase) / 2, 0.38, 79.48 - columnBase, 0.51, 0.16)
    if (near) windowPane(west(w, 12, 34, 0), 34 - u, 75.85, 1.46, 3.18, 3, 0, limestone)
  }
  const transept = west(w, -3.7, 2.4, 10.18)
  for (const u of [2.4, 3.89, 5.38]) windowPane(transept, u, 75, 1.14, 3.61, 2, 0, metal)
  const entry = west(w, -2.31, 19.9, 25.7)
  entry.ledge(bronze, 2.9, 74.44, 4.92, 2.48, 0.21, 0.04)
  for (let i = 0; i < 4; i++) windowPane(entry, 1.13 + 1.18 * i, 73.74, 1.12, 1.82, 1, 0.14, metal)
  entry.ledge(cream, 2.9, 75.76, 6.25, 0.21, 2.33, 1)
  portalSteps(entry, 73.24, 8.52, near, access, [0, 2.9, 5.8], brick)
  block(s, -18.5, -9, 27.31, 41.76, 68, 74.18, limestone)
  block(s, -10.1, -1, 27.37, 35.33, 68, 75.05, plaster)
  const base = west(w, -18.51, 27.31, 41.76)
  for (let i = 0; i < 3; i++) windowPane(base, 2.48 + i * 4.72, 71.63, 3.71, 1.87, 3, 0, metal)
  base.ledge(bronze, 7.22, 74.25, 15.32, 0.21, 10.62, -4.61)
  spire(s)
  if (near) {
    for (let i = 0; i < 14; i++) shrub(w, -19.34, 27.9 + i, 1.15 + 0.17 * Math.sin(i))
    access?.trees?.(w.b, [[...point(w, -17.96, 13.4), 14.92], [...point(w, -17.4, 42.7), 5.85]])
    for (const u of [9.36, 12.42]) base.ledge(metal, u, 70.81, 0.07, 1.6, 0.09, 1.79)
    base.ledge(cream, 10.9, 71.52, 4.44, 1.09, 0.12, 1.79)
    sign(s, base, 'temple', 10.9, 70.99, 4.39, 1.06, 1.88, ['TEMPLE UNITED', 'METHODIST CHURCH'], '#36544b', '#f5efe3')
  }
}

function southWing(s: Site) {
  const { w, near } = s
  block(s, 0, 28.37, 29.98, 41.14, 68, 80.34, plaster)
  block(s, 0, 14.9, 41.14, 61.43, 68, 81.03, brick)
  block(s, 20.12, 28.37, 41.14, 61.43, 68, 80.35, plaster)
  block(s, 14.9, 20.12, 47.62, 61.43, 68, 80.37, limestone)
  w.ledge(0x8c7663, 8.1, 81.4, 8.85, 0.77, 19.85, 51.06)
  block(s, -1.26, 0, 53.25, 61.41, 68, 81.02, brick)
  const face = west(w, 0, 0, 64)
  for (const y of [74.3, 77.74]) {
    windowPane(face, 37.4, y, 2.37, 1.63, 2, 0, metal)
    for (let i = 0; i < 3; i++) {
      const u = 44.42 + i * 6.45
      const out = i === 2 ? 1.27 : 0
      windowPane(face, u, y - 0.48, 4.85, 3.01, 3, out, bronze)
      face.ledge(plaster, u - 2.68, y + 0.89, 0.22, 3.64, 0.55, out + 0.19)
    }
  }
  face.ledge(cream, 51.11, 81.12, 21.34, 0.18, 3.26)
  face.ledge(limestone, 51.11, 77.09, 21.12, 0.23, 3.28)
  face.ledge(limestone, 51.11, 71.94, 21.12, 2.92, 3.23)
  // Stop the parking aisle before the terrain drops to the lower drive.
  block(s, 3.96, 4.36, 61.43, 82.36, 70, 76.22, limestone)
  s.parts.push(volume(w, 4.16, 71.9, 0.14, 20.93, 76.22, 77.2))
  for (const h of [76.64, 77.16]) w.ledge(bronze, 4.16, h, 0.09, 0.08, 20.93, 71.9)
  for (let j = 0; j <= 10; j++) w.ledge(bronze, 4.16, 76.68, 0.09, 0.98, 0.09, 61.5 + 2.08 * j)
  if (!near) return
  const side = west(w, 28.37, 61.43, 29.98)
  for (const v of [3.42, 10.92, 18.42, 25.92]) {
    windowPane(side, v, 77.56, 5.54, 1.91, 4, 0, metal)
  }
  for (const u of [6.3, 10.4, 14.5, 18.6, 22.7]) windowPane(panel(w, 0, 28, 61.43), u, 77.81, 3.44, 1.76, 3)
  // The upper parking court opens onto Beverly. The lower drive opens
  // towards the boulevard, on the west side of the retaining bank.
  for (const u of [7, 12.6, 15.4, 21, 23.8]) {
    const v = u === 7 || u === 21 ? 64.71 : 79.2
    parked(s, u, v, w.b.at(...point(w, u, v)), [0x49565e, 0xccccc5, 0x823335][Math.floor(u) % 3])
  }
  const across = west(w, -13, 0, 64)
  for (const v of [46.89, 56.72])
    parked({ ...s, w: across }, v, 0, w.b.at(...point(w, -13, v)), v < 50 ? 0xbbaea8 : 0x394e59)
}

function center(s: Site, access?: Approach) {
  const { w, parts, near } = s
  // Keep a rounded west corner beneath a square projecting cornice.
  const arc: Point[] = []
  for (let i = 0; i <= 10; i++) {
    const a = i * Math.PI / 20
    arc.push(point(w, -17.58 - 3.65 * Math.cos(a), 78.16 + 3.65 * Math.sin(a)))
  }
  shell(w.b, parts, [point(w, -21.23, 60.65), ...arc, point(w, -10, 81.81), point(w, -10, 60.65)],
    67, 75.42, plaster)
  shell(w.b, parts, [point(w, -16.02, 81.8), point(w, -11, 90.39), point(w, -10, 90.39), point(w, -10, 81.8)],
    68, 75.42, plaster)
  block(s, -21.17, -18.37, 57.34, 60.66, 68, 76.43, plaster)
  const front = west(w, -21.23, 60.65, 81.81)
  const side = panel(w, -21.23, -10, 81.81)
  front.ledge(cream, 10.6, 75.93, 23.45, 1.16, 12.54, -4.98)
  front.ledge(metal, 10.6, 76.49, 23.62, 0.12, 12.62, -4.98)
  windowPane(front, 10.56, 73.1, 14.69, 2.31, 9, 0, bronze)
  for (let j = 0; j < arc.length - 1; j++) {
    const bay = new Wall(w.b, ...arc[j], ...arc[j + 1])
    bay.ledge(slate, bay.len / 2, 74.25, bay.len + 0.02, 2.23, 0.08)
  }
  sign(s, front, 'west', 12.08, 75.54, 9.12, 0.73, 1.31, ['SUKYO MAHIKARI'], '#766658', '#f6f0df')
  sign(s, side, 'south', 4.15, 75.54, 9.12, 0.73, 1.18, ['SUKYO MAHIKARI'], '#766658', '#f6f0df')
  side.ledge(bronze, 3.39, 72.73, 2.88, 4.98, 0.16)
  windowPane(side, 3.39, 71.76, 2.7, 2.47, 2, 0.085, metal)
  const bevel = new Wall(w.b, ...point(w, -16.02, 81.8), ...point(w, -11, 90.39))
  windowPane(bevel, 5.7, 72.91, 3.55, 1.9, 3, 0, metal)
  bevel.ledge(plaster, 5.05, 75.6, 10.61, 0.65, 1.63, 0.49)
  for (let i = 1; i < arc.length; i++) {
    const edge = point(w, -17.58 - 3.68 * Math.cos(i * Math.PI / 20), 78.16 + 3.68 * Math.sin(i * Math.PI / 20))
    w.b.post(bronze, edge[0], 73.16, edge[1], 2.2, 0.061)
  }
  portalSteps(panel(side, 1.7, 4.89, 0.07), 71.78, 4.52, near, access, [0, 3.19])
  if (near) {
    for (let i = 0; i < 18; i++) {
      shrub(w, -23.11, 60.3 + i, 2 + Math.sin(i / 3) * 0.37)
      shrub(w, -24.6, 61.3 + i, 0.93)
    }
    for (let i = 0; i < 7; i++) shrub(w, -22.92 + 0.48 * i, 78.3 + i * 0.72, 1.26)
  }
}

// Two roof plates over the triangular building just south of the court.
// The opening on Beverly is a recessed loading bay. Keep it clear at grade.
function beverly(s: Site) {
  const { parts, near } = s
  const a = new Wall(s.w.b, ...s.lot.p[1], ...s.lot.p[0])
  const plate = (p: Point[], top: number) =>
    shell(a.b, parts, p.map(([x, z]) => point(a, x, z)), 68, top, 0xb9aa93, 0xd2ccc2)
  plate([[0, 0], [0, 24.4], [14.7, 44.1], [20.8, 44.1], [30.5, 37.8],
    [30.5, 9], [23.9, 9], [23.9, 2.74], [30.5, 2.74], [30.5, 0]], 80.4)
  plate([[14.7, 44.1], [29.14, 63.25], [30.5, 61.96], [30.5, 37.8], [20.8, 44.1]], 77.22)
  const side = west(a, 30.5, 0, -1)
  side.ledge(limestone, -5.87, 80, 6.26, 0.8, 6.6, -3.3)
  parts.push(volume(a, 27.2, 5.87, 6.6, 6.26, 79.6, 80.4))
  const back = west(a, 23.9, 0, -1)
  back.ledge(0x232325, -5.87, 77.85, 6.26, 3.5, 0.08, 0)
  for (const k of [3.2, 5.87, 8.54])
    back.ledge(0xfff2c9, -k, 79.55, 0.17, 0.08, 3.89, 3.1)
  const front = new Wall(a.b, ...point(a, 14.7, 44.1), ...point(a, 29.14, 63.25))
  front.ledge(cream, 11.95, 77.15, 24.6, 0.26, 2.14, 0.91)
  const high = new Wall(a.b, ...point(a, 0, 24.4), ...point(a, 14.7, 44.1))
  high.ledge(plaster, 12.3, 80.38, 24.85, 0.22, 1.35, 0.48)
  for (let i = 0; i < 6; i++) windowPane(front, 11.21 + i * 2.29, 74.19, 2.17, 2.73, 1, 0, bronze)
  for (let i = 0; i < 4; i++) windowPane(side, -12.7 - i * 3.27, 77.45, 1.84, 1.48, 2, 0, metal)
  if (!near) return
  front.ledge(slate, 3.51, 72.72, 2.02, 2.88, 0.16)
  for (let i = 0; i < 93; i++) {
    const x = i * 0.246, y = Math.min(76.93, 77 - (x - 8.41) * 0.338)
    if (Math.abs(x - 3.51) > 1.05)
      front.ledge(0xd5d8d4, x, (69.8 + y) / 2, 0.23, y - 69.8, 0.13, 0.11)
  }
  for (let i = 4; i < 15; i++) side.ledge(metal, -i * 2.71, 77.16, 0.042, 6.4, 0.07)
  side.ledge(cream, -1.21, 77.32, 1.15, 2.32, 0.11)
  side.ledge(metal, -1.21, 78.91, 0.38, 0.22, 0.21)
  high.ledge(0x958e80, 12.16, 71.61, 23.89, 1.48, 0.18, 0.11)
  for (let i = 0; i < 7; i++) high.ledge(limestone, 2.01 + 3.54 * i, 75.65, 0.13, 9.33, 0.16, 0.04)
  for (const u of [4.32, 8.98, 13.64, 18.3]) front.ledge(bronze, u, 76.91, 0.33, 0.17, 0.59, 1.14)
  for (const u of [0, 2.74, 9.02]) side.ledge(metal, -u, 78.2, 0.047, 4.29, 0.07)
  for (const y of [74.24, 76.18, 77.18, 79.37]) side.ledge(metal, -23.4, y, 28.7, 0.04, 0.071)
  for (let i = 0; i < 37; i++) side.ledge(0x514441, -27.3 - i * 0.32, 75.34, 0.304, 2.59, 0.12, 0.44)
  for (let i = 0; i < 7; i++) a.ledge(0x998f82, 7.3 + i * 2.31, 80.69, 1.8, 0.52, 2.12, 7.45 + 3.2 * i)
}

export function junipero(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[], access?: Approach) {
  if (lot.id !== '0001472' && lot.id !== '0012649' && lot.id !== '0001868') return
  if (measuredHeight(lot) === undefined) return
  const s: Site = { w: new Wall(b, ...origin, ...east), near, owned, parts: [], lot }
  if (lot.id === '0001472') {
    temple(s, access)
    southWing(s)
  } else if (lot.id === '0012649') center(s, access)
  else beverly(s)
  return recordProfile(lot, s.parts)
}

export function juniperoPaving(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(...origin)
  g.rotate(Math.atan2(east[1] - origin[1], east[0] - origin[0]))
  g.fillStyle = '#738251'
  g.fillRect(-22.2, -1, 29, 44.2)
  g.fillRect(-26.4, 60, 11.5, 21.6)
  g.fillStyle = '#a0644e'
  g.fillRect(-24.2, 19.58, 23, 6.43)
  g.fillRect(-16.9, 12.61, 15.2, 6.98)
  g.fillStyle = '#898376'
  g.fillRect(11, 10.3, 19.6, 19.68)
  g.fillStyle = '#818182'
  g.fillRect(-28.2, 43.33, 24.5, 14)
  g.fillRect(4.1, 61.44, 29.5, 21.69)
  g.fillRect(24, 82.9, 9.6, 11.74)
  g.fillStyle = '#eee9d1'
  for (const v of [62.09, 76.71]) for (let i = 2; i <= 10; i++) g.fillRect(i * 2.8, v, 0.11, 5.04)
  g.restore()
}

export function juniperoCuts(cut: (a: Point, b: Point, radius: number) => void) {
  cut([-6812.37, 7306.88], [-6797.52, 7308.98], 3.95)
  cut([-6743.17, 7338.88], [-6752.08, 7337.62], 4.17)
  cut([-6745.33, 7354.23], [-6755.24, 7352.83], 3.12)
}
