import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shrub, volume, type Part } from './houseDetails'
import { block, sign, stoop } from './surveyDetails'
import { type Access } from './portalSteps'
import { inclinedSlab } from './inclinedSlab'
import { driveway } from './forestView'
import { panes } from './vicenteEast'
import { recordProfile } from './surveyLevels'

const ivory = 0xe2dfc6, mint = 0xb5cabb, green = 0x547064, blue = 0x899eb5
const frame = 0x292e38, paving = 0xc8c4bb, rail = 0xc4c6c4
const origin = [-8697.84, 2388.14] as const, south = [-8701.18, 2420.43] as const

export function keySchoolSite(id: string) {
  return id === '0000842' || id === '0120786'
}

// One 22 m classroom wing runs across and beyond the old portable outlines.
// Leave the former west end open to the playground.
export function formerKeyPortable(lot: Building) {
  return lot.id === '0120802' && lot.p.length === 4 && lot.p[0][0] === -8673.79
}

function switchback(w: Wall, access?: Access) {
  const landing = (u: number, v: number, width: number, depth: number, y: number) => {
    w.ledge(green, u, y - 0.86, width, 1.7, depth, v)
    w.ledge(paving, u, y - 0.05, width, 0.1, depth, v)
    if (access) access.colliders.push(access.walker.box(...w.pt(u, y - 0.1, v), width, 0.2, depth, w.yaw))
  }
  // The highest run meets the left side of the auditorium landing.
  landing(-11.7, -1.9, 1.6, 1.4, 28.03)
  landing(-17.74, -1.2, 1.48, 2.8, 27.53)
  landing(-11.7, 0.2, 1.6, 2.8, 27.03)
  const foot = w.b.at(...point(w, -17, 0.9)) + 0.03
  for (const [v, a, b] of [[-1.9, 27.53, 28.03], [-0.5, 27.53, 27.03], [0.9, foot, 27.03]]) {
    inclinedSlab(w, paving, -17, -12.5, a, b, v, 1.4, 0.19, access)
    for (const side of [v - 0.67, v + 0.67]) {
      w.b.rod(rail, w.pt(-17, a + 0.91, side), w.pt(-12.5, b + 0.91, side), 0.053)
      for (const t of [0, 0.5, 1]) w.b.post(rail, ...w.pt(-17 + 4.5 * t, a + (b - a) * t, side), 0.91, 0.05)
    }
  }
}

function entry(w: Wall, x: number, width: number, y: number, run: number, near: boolean, access?: Access) {
  stoop(w, x, width, y, run, near, access, paving)
  driveway(w, x, x, run + 4.24, paving, width)
  if (!near) return
  panes(w, x, y, width - 0.36, 2.71, 4, 1, frame)
  w.ledge(frame, x, y + 2.18, width - 0.29, 0.08, 0.12, 0.07)
  for (const s of [-1, 1]) {
    w.ledge(rail, x + s * 0.13, y + 1, 0.04, 0.61, 0.047, 0.14)
    const u = x + s * (width / 2 - 0.1)
    const bottom = w.b.at(...point(w, u, 1.1 + run))
    for (const h of [0.54, 0.92])
      w.b.rod(rail, w.pt(u, y + h, 1.1), w.pt(u, bottom + h, 1.1 + run), 0.055)
    for (const [v, base] of [[1.1, y], [1.1 + run, bottom]]) w.b.post(rail, ...w.pt(u, base, v), 0.94, 0.055)
  }
}

// Narrow staircase lights and paired blue piers separate the four-window rooms.
function classrooms(w: Wall, rooms: number, near: boolean, garden: boolean) {
  const pitch = w.len / rooms, facing = garden ? blue : ivory
  w.ledge(green, w.len / 2, 27.52, w.len, 2.64, 0.12, 0.04)
  for (let j = 0; j < rooms; j++) {
    const x = pitch * (j + 0.5)
    for (const y of [28.99, 32.97]) {
      if (!near) w.face('flat', 0x48515b, x - pitch * 0.35, y, pitch * 0.7, 2.48, 0.035)
      else for (let i = 0; i < 4; i++) {
        const u = x + (i - 1.5) * pitch * 0.186
        panes(w, u, y, pitch * 0.126, 2.49, 1, 4, frame)
        const shade = [0.48, 1.1, 0.16, 1.72, 0.58][(i + j + Math.floor(y)) % 5]
        w.face('flat', 0xaab1ba, u - pitch * 0.059, y + 2.47 - shade, pitch * 0.118, shade, 0.037)
      }
    }
    if (garden && near) {
      driveway(w, x, x, 2.33, 0x887e62, pitch)
      for (let i = -1; i <= 1; i++) shrub(w, x + i * 2.47, 1.07, 1.13)
    }
    if (!j) continue
    for (const s of [-1, 1]) w.ledge(facing, j * pitch + 0.71 * s, 32.08, 0.64, 7.47, 0.22, 0.078)
    if (near) for (const y of [29.57, 33.55]) panes(w, j * pitch, y, 0.75, 1.91, 1, 3, frame)
  }
}

function school(w: Wall, parts: Part[], near: boolean, owned: MeshLambertMaterial[], access?: Access) {
  block(w, parts, 44.35, 88.7, 0, 20.32, 26, 36.91, ivory)
  block(w, parts, 90.21, 3.02, -4.63, 15.69, 26, 36.91, ivory)
  block(w, parts, -2.6, 5.2, -7.12, 13.2, 26, 37.48, blue)
  block(w, parts, -1.06, 2.12, -1.79, 5.33, 26, 37.48, blue)
  block(w, parts, -11.09, 11.78, -7.12, 13.2, 26, 37.74, ivory)
  block(w, parts, -6.24, 21.48, -20.32, 15.22, 26, 37.74, ivory)
  block(w, parts, -6.24, 21.48, -35.54, 7.51, 26, 33.41, ivory)
  block(w, parts, -9.13, 15.7, -6.96, 0.16, 26, 34.7, blue)
  block(w, parts, -9.45, 8.5, -2.6, 4.36, 26, 32.75, mint)
  block(w, parts, -0.96, 1.92, -1.32, 0.47, 26, 33.96, mint)
  block(w, parts, 36.86, 9.16, 2.16, 4.13, 26, 39.51, mint)
  block(w, parts, 86.34, 4.72, 0.68, 0.68, 26, 37.66, green)
  for (const [x, v, width, h] of [[-8.9, -1.42, 5.13, 31.02], [36.86, 3.47, 5.8, 31.1]]) {
    block(w, parts, x, width, v, 1.36, h, h + 0.61, mint)
    w.ledge(blue, x, h + 0.59, width, 0.09, 0.22, v)
  }
  entry(panel(w, -10.9, -6.9, -2.6), 2, 4, 28.03, 2.66, near, access)
  switchback(w, access)
  entry(panel(w, 32.28, 41.44, 2.16), 4.58, 3.92, 28.21, 1.45, near, access)
  classrooms(panel(w, 0, 32.28, 0), 3, near, true)
  classrooms(panel(w, 41.44, 83.98, 0), 4, near, true)
  classrooms(panel(w, 91.72, 4.5, -20.32), 9, near, false)
  if (near) {
    sign(w, owned, 'AUDITORIUM', '#284557', -9.12, 32.45, 6.54, 0.48, -2.48)
    sign(w, owned, 'FRANCIS SCOTT KEY', '#345251', 36.86, 31.18, 5.4, 0.44, 3.59)
    for (const u of [-12.29, -6.15, 33.58, 40.14]) {
      const v = u < 0 ? -2.6 : 2.16
      w.ledge(green, u, 27.32, u < 0 ? 1.89 : 2.6, 2.34, 0.12, v + 0.04)
      for (let i = 0; i < 5; i++) w.ledge(mint, u + 0.17 * (i - 2), 29.93, 0.11, 2.89, 0.26, v + 0.08)
    }
    panes(panel(w, 0, 50, 2.16), 36.86, 32.49, 5.54, 4.92, 4, 6, frame)
    panes(panel(w, -1.92, 0, -1.32), 0.95, 27.03, 1.21, 2.27, 1, 2, frame)
    panes(panel(w, -5.2, -2.12, -7.12), 1.54, 26.99, 2.91, 2.31, 4, 2, frame)
    const north = new Wall(w.b, ...point(w, -16.98, -35.54), ...point(w, -16.98, -7.12))
    for (let i = 0; i < 5; i++) panes(north, 3.14 + 4.87 * i, 29.55, 2.76, 4.56, 2, 6, frame)
    panes(panel(w, 83.98, 88.7, 0.68), 2.36, 29.7, 1.01, 6.87, 1, 8, frame)
  }
}

// The low shed roof rises northward. Both its footprint and pitch come
// from the later survey. Only the east and north walls face the street.
function portable(w: Wall, parts: Part[], near: boolean) {
  block(w, parts, 85.12, 14.34, -32.03, 21.93, 27.24, 31.07, 0x899198)
  inclinedSlab(w, 0x616770, 77.61, 92.58, 32.43, 31.19, -43, 22.37, 0.13)
  parts.push(volume(w, 85.1, -43, 14.97, 22.37, 31.07, 32.43))
  if (!near) return
  const face = panel(w, 92.29, 77.95, -53.96)
  const end = new Wall(w.b, ...point(w, 77.95, -53.96), ...point(w, 77.95, -32.03))
  for (const v of [-32.03, -53.96]) {
    w.b.triangle('flat', 0x899198, w.pt(77.95, 31.07, v), w.pt(77.95, 32.35, v), w.pt(92.29, 31.07, v))
  }
  end.face('flat', 0x899198, 0, 30.93, end.len, 1.4)
  for (let i = 0; i < 8; i++) panes(end, 1.73 + 2.62 * i, 29.63, 2.19, 2.31, 2, 3, frame)
  panes(face, 12.69, 29.66, 2.21, 1.7, 2, 2, frame)
}

function yard(w: Wall, parts: Part[], near: boolean) {
  const b = w.b, fence = panel(w, 93.9, -17.1, -71.33)
  for (let i = 0; i < 30; i++) {
    const x = i * 3.7, floor = b.at(...point(fence, x + 1.85, 0))
    parts.push(volume(fence, x + 1.85, 0, 3.7, 0.12, floor - 0.32, floor + 2.24))
    fence.ledge(blue, x, floor + 1.11, 0.35, 2.53, 0.35)
    fence.ledge(frame, x + 1.85, floor + 2.18, 3.7, 0.067, 0.071)
    if (!near) continue
    fence.face('chainLink', 0xffffff, x, floor, 3.7, 2.18, 0, [0, 0, 43, 26])
    if (i === 16 || i === 5) {
      fence.ledge(frame, x + 1.85, floor + 1.08, 0.067, 2.17, 0.071)
      fence.ledge(frame, x + 1.85, floor + 0.12, 3.7, 0.056, 0.067)
    } else if (i < 6 || i > 19) {
      fence.ledge(frame, x + 1.85, floor + 0.48, 2.64, 0.13, 0.52, -1.04)
      for (const u of [x + 0.87, x + 2.83]) fence.ledge(frame, u, floor + 0.42, 0.064, 0.92, 0.06, -1.28)
      for (const y of [0.69, 0.87]) fence.ledge(frame, x + 1.85, floor + y, 2.64, 0.14, 0.05, -1.28)
    }
  }
  for (let i = 0; i < 11; i++) driveway(fence, i * 10 + 5, i * 10 + 5, -49, 0x777e8a, 10)
  for (const x of [31, 49, 67]) {
    const court = panel(fence, x - 7, x + 7, -9)
    const at = (u: number, v: number) => court.pt(u, b.at(...point(court, u, v)) + 0.103, v)
    for (const u of [0.06, 13.94]) {
      for (let k = 0; k < 7; k++) b.quad('flat', ivory, at(u - 0.06, -4 * k), at(u + 0.06, -4 * k),
        at(u + 0.06, -4 * k - 4), at(u - 0.06, -4 * k - 4))
    }
    for (const v of [0, -14, -28]) {
      b.quad('flat', ivory, at(0, v), at(14, v), at(14, v + 0.1), at(0, v + 0.1))
      if (!v || v === -28) {
        const floor = b.at(...point(court, 7, v))
        b.post(frame, ...court.pt(7, floor, v), 3.57, 0.113)
        court.ledge(ivory, 7, floor + 3.49, 1.61, 1, 0.08, v)
        court.ledge(0xab4937, 7, floor + 3, 0.53, 0.06, 0.52, v + (v ? 0.31 : -0.31))
      }
    }
  }
  // An original color pattern on the yard-facing mural wall.
  const rear = panel(w, 4.5, -16.98, -43.05)
  for (let j = 0; j < 21; j++) {
    const high = 29.7 + Math.sin(j * 0.68)
    rear.face('flat', 0x4678a0, j, 27.26, 1, high - 27.26, 0.04)
    rear.face('flat', [0xdb9538, 0xc75a39, 0xc5983c][j % 3], j, high, 1, 31.56 - high, 0.04)
  }
  b.post(rail, ...w.pt(9.5, 27.47, -51.42), 12.26, 0.123)
  for (const x of [9.5, 14.4]) {
    for (const off of [-1, 1]) for (const d of [5, 7]) b.post(0x95392f, ...fence.pt(x + off, 27.91, -d), 3.09, 0.12)
    fence.ledge(0xe49b2b, x, 29.63, 2.2, 0.16, 2.13, -6)
    inclinedSlab(fence, 0x36558d, x + 1, x + 3.6, 29.71, 28.46, -6, 0.92, 0.11)
  }
}

export function keySchool(b: Batch, lot: Building, near: boolean, access?: Access, owned: MeshLambertMaterial[] = []) {
  const { id, p } = lot, parts: Part[] = []
  const w = new Wall(b, ...origin, ...south)
  if (id === '0000842' && p.length === 36 && p[14][0] === origin[0] && p[15][1] === south[1]) {
    school(w, parts, near, owned, access)
    yard(w, parts, near)
  } else if (id === '0120786' && p.length === 4 && p[0][0] === -8663.58) portable(w, parts, near)
  else return
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
