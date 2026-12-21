import { type MeshLambertMaterial, Quaternion, Vector3 } from 'three'
import { type Batch, type Building, Wall } from './geometry'
import { panel, point, shell, shrub, volume, type Part } from './houseDetails'
import { block, sign, stoop } from './surveyDetails'
import { type Access } from './portalSteps'
import { driveway } from './forestView'
import { panes } from './vicenteEast'
import { recordProfile } from './surveyLevels'

const blue = 0x8294bc, navy = 0x36486a, glazing = 0x30333c, silver = 0xc8c9c5
const brick = 0x995750, lawn = 0x78924a, paving = 0xcdc9bf

export function sunsetSchoolSite(id: string) {
  return id === '0000696' || id === '0005824' || id === '0011951'
}

// The later elevation survey shows planting-height returns across the former portable.
export function formerPortable(lot: Building) {
  return lot.id === '0068334' && lot.p.length === 6 && lot.p[0][0] === -8583.94
}

function inset(w: Wall, a: number, b: number, d: number) {
  return [point(w, a, 0), point(w, a, -d), point(w, b, -d), point(w, b, 0)]
}

function steps(w: Wall, x: number, depth: number, width: number, y: number, run: number, near: boolean, access?: Access, extension = 0) {
  const door = panel(w, 0, w.len, -depth)
  const at = panel(door, 0, door.len, extension)
  if (extension) {
    door.ledge(paving, x, y - 0.55, width, 1.1, extension, extension / 2)
    if (access) access.colliders.push(access.walker.box(...door.pt(x, y - 0.1, extension / 2), width, 0.2, extension, door.yaw))
  }
  stoop(at, x, width, y, run, near, access, paving)
  if (!near) return
  panes(door, x, y, width, 2.75, 4, 3, silver)
  for (const s of [-1, 1]) {
    door.ledge(silver, x + s * 0.12, y + 1, 0.045, 0.56, 0.065, 0.13)
    const u = x + s * (width / 2 - 0.09), d = run + 1.1
    const foot = w.b.at(...point(at, u, d))
    w.b.rod(silver, at.pt(u, y + 0.91, 1.1), at.pt(u, foot + 0.91, d), 0.055)
    for (const [h, v] of [[y, 1.1], [foot, d]]) w.b.post(silver, ...at.pt(u, h, v), 0.94, 0.05)
  }
}

// Original landscape motif in the mural panel at the north corner.
function mural(w: Wall) {
  w.face('flat', 0x85c2e2, 0.44, 29.64, 4.5, 3.4, 0.056)
  for (let i = 0; i < 12; i++) {
    const pt = (a: number) => w.pt(2.44 + Math.cos(a) * 0.45, 32.15 + Math.sin(a) * 0.45, 0.07)
    w.b.triangle('flat', 0xffcd5a, w.pt(2.44, 32.15, 0.07), pt(i * Math.PI / 6), pt((i + 1) * Math.PI / 6))
  }
  w.b.triangle('flat', 0x927051, w.pt(0.44, 29.64, 0.08), w.pt(4.94, 29.64, 0.08), w.pt(4.94, 31.57, 0.08))
  w.b.triangle('flat', 0x609a6b, w.pt(0.44, 29.64, 0.09), w.pt(4.94, 29.64, 0.09), w.pt(0.44, 31.1, 0.09))
  for (const x of [1.09, 3.44, 4.22]) {
    w.face('flat', 0x684c37, x - 0.08, 30.24, 0.16, 1.06, 0.105)
    w.b.triangle('flat', 0x285548, w.pt(x - 0.49, 30.93, 0.12), w.pt(x + 0.49, 30.93, 0.12), w.pt(x, 32.56, 0.12))
  }
}

function school(b: Batch, lot: Building, parts: Part[], near: boolean, owned: MeshLambertMaterial[], access?: Access) {
  const { p } = lot
  const entry = new Wall(b, ...p[5], ...p[6]), front = new Wall(b, ...p[7], ...p[8])
  const lower = [...p.slice(0, 6), ...inset(entry, 8.54, 14.85, 1.06), p[6], p[7],
    ...inset(front, 45.1, 49.05, 1.45), ...p.slice(8)]
  shell(b, parts, lower, lot.base - 1, 32.63, blue)
  shell(b, parts, p, 32.63, 37.83, blue, 0x8e969d)
  for (const w of [entry, front, new Wall(b, ...p[4], ...p[5]), new Wall(b, ...p[8], ...p[9])])
    block(w, parts, w.len / 2, w.len + 2.1, 1.05, 1.1, 37.55, 37.83, navy)
  block(entry, parts, 11.39, 10.07, 2.87, 2.91, 32.64, 33.06, 0x686763)
  block(entry, parts, 7.33, 2.32, 2.65, 2.68, 28.31, 32.67, brick)
  block(front, parts, 47.09, 4.12, 0.84, 2.32, 31.58, 31.79, navy)
  steps(entry, 11.4, 1.06, 3.62, 29.8, 2.36, near, access)
  driveway(entry, 11.4, 11.4, 12.58, paving, 3.67)
  driveway(entry, 4.78, 4.78, 12.58, lawn, 9.54)
  for (let i = 0; i < 9; i++) driveway(front, 2.5 + i * 5, 2.5 + i * 5, 7.18, lawn, 5)
  driveway(front, 47.06, 47.06, 7.18, paving, 3.93)
  if (!near) return
  mural(entry)
  sign(entry, owned, 'SUNSET ELEMENTARY SCHOOL', '#f5f3ea', 11.52, 32.8, 7.36, 0.56, 2.93)
  panes(entry, 10.17, 33.63, 3.94, 2.58, 4, 4, glazing)
  for (const x of [6.02, 16.89, 27.76, 38.63]) {
    for (const y of [29.88, 34.04]) {
      panes(front, x, y, 9.54, 2.59, 8, 4, glazing)
      front.ledge(navy, x, y - 0.1, 9.68, 0.13, 0.23, 0.08)
      for (let i = 0; i < 8; i++) {
        const h = 0.61 * (1 + (i + Math.round(x + y)) % 3)
        front.face('flat', 0xb6bdc2, x - 4.73 + i * 1.1925, y + 2.56 - h, 1.12, h, 0.04)
      }
    }
  }
  for (const y of [29.88, 34.04]) panes(new Wall(b, ...p[8], ...p[9]), 11.77, y, 2.85, 2.43, 3, 4, glazing)
  panes(front, 47.07, 32.71, 3.65, 3.45, 3, 5, glazing)
  panes(panel(front, 45.1, 49.05, -1.45), 1.96, 28.96, 3.82, 2.51, 4, 2, glazing)
  for (const u of [5.53, 6.91, 8.26]) shrub(entry, u, 4.09, 1.23)
}

// Three successive falls in the roof scan, with a high edge at the start of each room.
function annex(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const w = new Wall(b, ...lot.p[2], ...lot.p[3])
  shell(b, parts, lot.p, 31.27, 36.44, blue)
  for (const [a, z] of [[0, 9.75], [9.75, 19.47], [19.47, w.len]]) {
    const high = 37.75, low = 36.49
    const y = (u: number) => high + (low - high) * (u - a) / (z - a)
    for (const v of [0, -11]) {
      b.quad('flat', blue, w.pt(a, 36.44, v), w.pt(z, 36.44, v), w.pt(z, low, v), w.pt(a, high, v))
    }
    b.quad('flat', navy, w.pt(a, 36.44, -11), w.pt(a, 36.44, 0), w.pt(a, high, 0), w.pt(a, high, -11))
    b.quad('flat', 0x8c929e, w.pt(a, high, -11.2), w.pt(a, high, 0.97), w.pt(z, low, 0.97), w.pt(z, low, -11.2))
    b.quad('flat', navy, w.pt(a, high - 0.15, 0.97), w.pt(z, low - 0.15, 0.97), w.pt(z, low, 0.97), w.pt(a, high, 0.97))
    for (let i = 0; i < 8; i++) {
      const dw = (z - a) / 8
      parts.push(volume(w, a + (i + 0.5) * dw, -5.12, dw, 12.17, 36.44, y(a + i * dw)))
    }
    if (near) panes(w, a + 4.84, 33.79, 7.98, 2.26, 7, 3, glazing)
    for (let k = 0; k < 4; k++) {
      const span = (z - a) / 4, u = a + (k + 0.5) * span
      driveway(w, u, u, 26.9, lawn, span)
    }
  }
  for (const [x, v, h] of [[7.8, 5, 3.3], [11.7, 4, 3.95], [16.5, 4.7, 5.24], [18.6, 5.8, 3.3], [22.9, 5.9, 4.6]]) {
    shrub(w, x, v, h * 0.56)
    const y = b.at(...point(w, x, v))
    b.post(0x675447, ...w.pt(x, y, v), h * 0.68, 0.18)
    b.solid('crown', 0x455634, ...w.pt(x, y + h * 0.78, v), h * 1.07, h * 0.74, h * 0.91)
  }
}

// Separate sloping approach along the planters, beside the short central stair.
function ramp(w: Wall, access?: Access) {
  const u = 5.75, width = 1.45, start = 1.68, run = 5.16, top = 29.98
  const foot = w.b.at(...point(w, u, start + run)) + 0.06
  const rot = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), w.yaw)
    .multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.atan2(top - foot, run)))
  const center = new Vector3(...w.pt(u, (top + foot) / 2, start + run / 2))
    .add(new Vector3(0, -0.1, 0).applyQuaternion(rot))
  if (access) access.colliders.push(access.walker.box(center.x, center.y, center.z, width, 0.2, Math.hypot(top - foot, run), rot))
  const a = u - width / 2, z = u + width / 2
  w.b.quad('flat', paving, w.pt(a, top, start), w.pt(a, foot, start + run),
    w.pt(z, foot, start + run), w.pt(z, top, start))
  for (const x of [a, z]) {
    w.b.quad('flat', paving, w.pt(x, top, start), w.pt(x, foot, start + run),
      w.pt(x, foot - 0.41, start + run), w.pt(x, foot - 0.41, start))
    w.b.rod(silver, w.pt(x, top + 0.94, start), w.pt(x, foot + 0.94, start + run), 0.05)
    for (const t of [0, 0.5, 1]) w.b.post(silver, ...w.pt(x, top + (foot - top) * t, start + run * t), 0.94, 0.047)
  }
}

function south(b: Batch, lot: Building, parts: Part[], near: boolean, access?: Access) {
  const { p } = lot, w = new Wall(b, ...p[3], ...p[4])
  shell(b, parts, [...p.slice(0, 4), ...inset(w, 6.53, 9.78, 0.56), ...p.slice(4)], 28.58, 33.27, 0x738499)
  block(w, parts, 15.28, 33.18, 1.38, 17.37, 33.27, 33.56, 0xe2dcca)
  block(w, parts, 10.76, 1.96, 0.16, 0.19, 29.06, 33.28, brick)
  for (const [a, z] of [[0.41, 5], [9.88, 30.38]]) {
    block(w, parts, (a + z) / 2, z - a, 1.37, 1.38, 28.84, 30.39, brick)
    for (let u = a + 0.76; u < z - 0.39; u += 1.07)
      b.solid('crown', 0x445733, ...w.pt(u, 30.79 + Math.sin(u) * 0.08, 0.79), 1.53, 1.29, 1.16)
  }
  // Extend the landing to join the ramp outside the recessed doorway.
  w.ledge(paving, 5.8, 29.39, 1.56, 1.18, 1.68, 0.84)
  if (access) access.colliders.push(access.walker.box(...w.pt(5.8, 29.88, 0.84), 1.56, 0.2, 1.68, w.yaw))
  ramp(w, access)
  steps(w, 8.15, 0.56, 3.14, 29.98, 1.46, near, access, 1.14)
  driveway(w, 8.15, 8.15, 6.84, paving, 3.27)
  if (!near) return
  panes(w, 3.28, 31.22, 4.52, 1.22, 4, 2, silver)
  panes(w, 20.61, 31.22, 17.3, 1.22, 14, 2, silver)
  for (const u of [8.15, 12.24, 28.92]) w.ledge(0xfef5d6, u, 32.94, 0.26, 0.16, 0.19, 0.13)
}

export function sunsetSchool(b: Batch, lot: Building, near: boolean, access?: Access, owned: MeshLambertMaterial[] = []) {
  const { id, p } = lot, parts: Part[] = []
  if (id === '0000696' && p.length === 24 && p[0][0] === -8513.66) school(b, lot, parts, near, owned, access)
  else if (id === '0011951' && p.length === 4 && p[0][0] === -8569.61) annex(b, lot, parts, near)
  else if (id === '0005824' && p.length === 6 && p[0][0] === -8590.15) south(b, lot, parts, near, access)
  else return
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
