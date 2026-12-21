import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, shrub, type Part } from './houseDetails'
import { block, sign, stoop } from './surveyDetails'
import type { Access } from './portalSteps'
import { inclinedSlab } from './inclinedSlab'
import { driveway } from './forestView'
import { panes } from './vicenteEast'
import { recordProfile } from './surveyLevels'

const ivory = 0xe1d9b9, blue = 0x406376, tile = 0x914e43, paving = 0xbeb7ab
const rail = 0xa3a5a1, frame = 0xbfc2bf, door = 0x1e263a
const hall = '0000649', school = '0001083'

export function ulloaSchoolSite(id: string) {
  return id === hall || id === school
}

// Landings and graded approaches have their own walking surfaces.
// The long hall approach changes direction just before the sidewalk.
function pad(w: Wall, u: number, v: number, width: number, depth: number, floor: number, access?: Access) {
  w.ledge(ivory, u, floor - 0.78, width, 1.45, depth, v)
  w.ledge(paving, u, floor - 0.06, width, 0.12, depth, v)
  if (access) access.colliders.push(access.walker.box(...w.pt(u, floor - 0.1, v), width, 0.2, depth, w.yaw))
}

function ramp(w: Wall, a: number, b: number, left: number, right: number, v: number, access?: Access) {
  inclinedSlab(w, ivory, a, b, left - 0.18, right - 0.18, v, 1.72, 1.52)
  inclinedSlab(w, paving, a, b, left, right, v, 1.72, 0.18, access)
  for (const d of [v - 0.8, v + 0.8]) {
    const count = Math.ceil((b - a) / 1.85)
    for (let j = 0; j <= count; j++)
      w.b.post(rail, ...w.pt(a + j * (b - a) / count, left + j * (right - left) / count, d), 0.92, 0.055)
    for (const h of [0.53, 0.91]) w.b.rod(rail, w.pt(a, left + h, d), w.pt(b, right + h, d), 0.049)
    w.b.rod(ivory, w.pt(a, left + 0.05, d), w.pt(b, right + 0.05, d), 0.13)
  }
}

function entry(w: Wall, u: number, y: number) {
  w.face('flat', door, u - 1.07, y, 2.14, 2.18, 0.125)
  w.ledge(frame, u, y + 1.08, 0.043, 2.18, 0.044, 0.15)
  for (const s of [-1, 1]) {
    w.ledge(frame, u + s * 0.18, y + 1.24, 0.18, 0.87, 0.04, 0.14)
    w.ledge(door, u + s * 0.18, y + 1.24, 0.115, 0.79, 0.04, 0.17)
    w.ledge(frame, u + s * 0.081, y + 0.87, 0.039, 0.36, 0.06, 0.21)
  }
}

function ribbon(w: Wall, start: number, width: number, y: number, n: number, near: boolean, hall = false) {
  const height = hall ? 3.85 : 2.81
  if (!near) {
    w.face('flat', 0x728181, start, y, width, height, 0.054)
    return
  }
  panes(w, start + width / 2, y, width, height, n, 4, frame)
  const pitch = width / n
  for (let i = 0; i < n; i++) {
    if (hall && (i === 7 || i === 8)) continue
    const lift = i % 5 === 2 || i % 4 === 3 ? 0.62 : 0.25
    w.face('flat', hall ? 0x867b71 : 0xb4bab7, start + i * pitch + 0.03,
      y + lift * height, pitch - 0.064, (1 - lift) * height, 0.037)
  }
  w.ledge(rail, start + width / 2, y - 0.04, width + 0.09, 0.08, 0.24, 0.1)
}

function garden(w: Wall, start: number, end: number, offset: number, near: boolean) {
  const x = (start + end) / 2, y = w.b.at(...point(w, x, offset))
  const n = Math.ceil((end - start) / 2.83)
  for (let j = 0; j <= n; j++) {
    const u = start + (end - start) * j / n
    w.b.post(0x856956, ...w.pt(u, y - 0.4, offset), 1.46, 0.08)
    if (j % 2 && near) shrub(w, u, offset * 0.64, 0.75 + (j % 5) * 0.23)
  }
  for (const h of [0.12, 1]) w.ledge(0x856956, x, y + h, end - start, 0.08, 0.07, offset)
}

function northWing(b: Batch, lot: Building, parts: Part[], near: boolean, access?: Access) {
  const p = lot.p, w = new Wall(b, ...p[5], ...p[6]), classrooms = new Wall(b, ...p[7], ...p[8])
  const floor = 22.83
  shell(b, parts, p, 20.41, 27.76, ivory)
  block(w, parts, w.len / 2, w.len, 0.03, 18.26, 27.73, 27.82, ivory)
  w.ledge(blue, w.len / 2, 27.83, w.len + 0.31, 0.19, 1.55, 0.56)
  classrooms.ledge(blue, 16.89, 27.74, 33.78, 0.16, 1.26, 0.41)
  ribbon(w, 0.75, 19.08, floor + 0.17, 16, near, true)
  ribbon(classrooms, 0.81, 30.87, 24.22, 26, near)
  garden(classrooms, 5.22, 28.27, 10.53, near)
  pad(w, 10.29, 1.33, 3.27, 2.66, floor, access)
  const turn = 22.33, middle = 22.3
  ramp(w, 11.925, turn - 0.88, floor, middle, 1.78, access)
  pad(w, turn, 1.78, 1.76, 1.76, middle, access)
  const path = new Wall(b, ...point(w, turn, 2.66), ...point(w, turn, 8.78))
  ramp(path, 0, path.len, middle, b.at(...point(path, path.len, 0)), 0, access)
  if (!near) return
  for (const u of [2.39, 4.23, 6.18, 9.23, 11.58, 14.25, 17.56, 19.13, 23.3, 26.61]) shrub(classrooms, u, 3.2, 1.6)
  entry(w, 10.29, floor)
  for (const u of [8.71, 11.88]) {
    b.post(rail, ...w.pt(u, floor, 0.94), 0.96, 0.05)
    w.ledge(rail, u, floor + 0.94, 0.06, 0.06, 0.96, 0.48)
  }
  w.ledge(rail, 10.29, floor + 0.94, 3.24, 0.06, 0.06, 2.59)
  for (const i of [1.8, 3.23, 4.61, 6.18, 7.39, 13.56, 15.91, 18.16]) shrub(w, i, 0.68, 1.23)
  driveway(w, turn, turn, 9.05, paving, 1.96)
}

// Glazed squares and fine joints on the lobby returns and the yard wing.
function tiles(w: Wall, y: number, height: number, near: boolean) {
  w.face('flat', tile, 0, y, w.len, height, 0.012)
  if (!near) return
  for (let x = 0.48; x < w.len; x += 0.48)
    w.face('flat', 0xb27e6c, x, y, 0.018, height, 0.018)
  for (let h = 0.48; h < height; h += 0.48)
    w.face('flat', 0xb27e6c, 0, y + h, w.len, 0.019, 0.019)
}

function mainWing(b: Batch, lot: Building, parts: Part[], near: boolean, access: Access | undefined, owned: MeshLambertMaterial[]) {
  const p = lot.p, w = new Wall(b, ...p[1], ...p[2]), south = new Wall(b, ...p[3], ...p[4])
  const floor = 23.38, center = 7.21, depth = 5.28
  shell(b, parts, p, 20.71, 27.56, ivory)
  // The lobby and its blue-edged canopy stand above the classroom eaves.
  block(w, parts, w.len / 2, w.len, 0, 12.31, 27.53, 28.91, tile)
  block(w, parts, 0.1, 0.22, depth, depth + 0.08, 21.66, 29.03, tile)
  block(w, parts, w.len / 2, w.len, depth, depth + 0.05, 28.63, 28.93, blue)
  block(w, parts, w.len - 0.11, 0.24, depth + 0.32, depth + 0.38, 21.64, 29.92, tile)
  for (const u of [0.1, w.len - 0.11]) w.ledge(blue, u, 26.32, 0.41, u < 1 ? 5.53 : 7.29, 0.31, depth + (u < 1 ? 0 : 0.41))
  w.ledge(blue, w.len / 2, 28.82, w.len, 0.53, 0.25, depth + 0.12)
  const returnWall = new Wall(b, ...point(w, w.len - 0.24, 0), ...point(w, w.len - 0.24, depth))
  const left = new Wall(b, ...point(w, 0.23, depth), ...point(w, 0.23, 0))
  for (const face of [left, w, returnWall]) {
    const height = face === returnWall ? 7.84 : 6.53
    tiles(face, 22.08, height, near)
  }
  south.ledge(blue, south.len / 2, 27.61, south.len + 0.19, 0.19, 1.55, 0.51)
  ribbon(south, 3.31, south.len - 5.62, 23.63, 46, near)
  garden(south, 0.24, south.len - 0.33, 3.67, near)
  const walk = new Wall(b, ...point(w, 1.47, 1.1), ...point(w, 1.47, 10.46))
  pad(w, 1.47, 0.55, 1.78, 1.1, floor, access)
  ramp(walk, 0, walk.len, floor, b.at(...point(walk, walk.len, 0)), 0, access)
  stoop(w, center, 9.72, floor, 1.31, near, access, tile)
  // The southern exit is in the gap between the classrooms and the tiled wing.
  const yard = new Wall(b, ...p[5], ...p[6]), landing = 23.22
  tiles(yard, 21.24, 6.32, near)
  block(yard, parts, 1.96, 3.87, 10.16, 10.21, 26.26, 26.58, blue)
  pad(yard, 2.69, 4.24, 5.3, 8.48, landing, access)
  stoop(panel(yard, 0, 3.87, 8.48), 1.96, 3.82, landing, 1.88, near, access, tile)
  ramp(yard, 5.34, 17.79, landing, b.at(...point(yard, 17.79, 7.59)), 7.59, access)
  if (!near) return
  for (const u of [0.91, 2.25, 3.75, 5.12]) shrub(south, u, 1.26, 1.26)
  panes(w, center, floor, 6.68, 4.68, 6, 6, frame)
  for (const s of [-1, 1]) {
    entry(w, center + s * 1.52, floor)
    w.face('flat', door, center + s * 4.18 - 0.31, floor + 1.06, 0.62, 1.37, 0.035)
    for (let i = 0; i < 3; i++) w.ledge(frame, center + s * 4.18, floor + 1.38 + i * 0.37, 0.44, 0.04, 0.05, 0.071)
  }
  sign(returnWall, owned, 'ULLOA SCHOOL', '#f5ece0', 2.63, 26.75, 4.05, 0.66, 0.05)
  driveway(w, center, center, 13.12, paving, 10.61)
  for (const u of [2.56, 4.75, 9.67, 11.89]) {
    const end = w.b.at(...point(w, u, 2.41))
    for (const [d, y] of [[1.1, floor], [2.41, end]]) b.post(rail, ...w.pt(u, y, d), 0.93, 0.047)
    for (const h of [0.57, 0.93]) b.rod(rail, w.pt(u, floor + h, 1.1), w.pt(u, end + h, 2.41), 0.05)
  }
  for (const v of [5.3, 6, 6.7]) {
    for (const u of [2.68, 3.4]) b.post(blue, ...w.pt(u, 22.51, v), 1.03, 0.079)
    w.ledge(blue, 3.04, 23.54, 0.76, 0.08, 0.08, v)
  }
  entry(yard, 1.96, landing)
  panes(yard, 13.24, 25.36, 17.42, 1.26, 12, 1, rail)
  for (const u of [19.9, 23.73, 27.12]) yard.face('flat', 0x775755, u - 0.92, 21.65, 1.84, 2.85, 0.053)
  driveway(yard, 1.96, 1.96, 14.52, paving, 3.87)
  driveway(yard, 18.56, 18.56, 14.52, paving, 1.96)
}

export function ulloaSchool(b: Batch, lot: Building, near: boolean, access?: Access, owned: MeshLambertMaterial[] = []) {
  const { id, p } = lot
  if (p.length !== 14 || !ulloaSchoolSite(id) || p[0][0] !== (id === hall ? -8763.94 : -8835.07)) return
  const parts: Part[] = []
  if (id === hall) northWing(b, lot, parts, near, access)
  else mainWing(b, lot, parts, near, access, owned)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
