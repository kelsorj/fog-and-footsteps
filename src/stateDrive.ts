import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall, clamp, random } from './geometry'
import { point, shrub, volume } from './houseDetails'
import { inclinedSlab } from './inclinedSlab'
import { type Site, sign } from './marquee'
import type { urbanTrees } from './trees'
import { parked } from './parkedCar'
import type { Access } from './portalSteps'
import { measuredHeight, recordProfile } from './surveyLevels'

// Local u runs along the northwest side of the State Drive garage. Between
// the flat ends, the two sides slope in opposite directions. The high side
// meets the NEXT northwest floor at the southwest turn (2023 lidar).
const origin: Point = [-7405.59, 6308.8], end: Point = [-7494.68, 6405.77]
const length = Math.hypot(end[0] - origin[0], end[1] - origin[1])
const dx = (end[0] - origin[0]) / length, dz = (end[1] - origin[1]) / length
const depth = 87.2, half = depth / 2, pitch = 3.1, turn = 17
const purple = 0x594586, gold = 0xf7b729, rail = 0xc5c5be, concrete = 0xa5a29c
const upper = (u: number, side: number) =>
  27 + side * pitch / 2 * clamp((u - turn) / (length - 2 * turn), 0, 1)

export function garageLanding(x: number, z: number, height?: number) {
  if (x < -7495 || x > -7341 || z < 6308 || z > 6465) return
  const u = (x - origin[0]) * dx + (z - origin[1]) * dz
  const v = (z - origin[1]) * dx - (x - origin[0]) * dz
  // Keep landings in clear aisles, away from cars and the split in the deck.
  if (u < 1 || u > length - 1 || v > -1 || v < 1 - depth || Math.abs(v + half) < 1) return
  if ([-10, -20, -29.5, -38, -49, -58, -68, -77].some(row => Math.abs(v - row) < 3)) return
  const y = upper(u, v > -half ? -1 : 1)
  if (height === undefined || height >= y - 0.4) return y
}

// Remove the interpolated hill inside the footprint. Retaining walls
// screen the transition back to the surface along the outside edges.
export function garageGrade(x: number, z: number, ground: number) {
  const u = (x - origin[0]) * dx + (z - origin[1]) * dz
  const v = (z - origin[1]) * dx - (x - origin[0]) * dz
  const inset = Math.min(u, length - u, -v, v + depth)
  return ground + clamp(inset / 5, 0, 1) * (12.4 - ground)
}

export function stateDriveCuts(cut: (a: Point, b: Point, radius: number) => void) {
  cut([-7513.95, 6435.2], [-7503.85, 6423.6], 4.25)
  cut([-7406.39, 6307.59], [-7400.88, 6311.05], 4.5)
}

export function garageDrive(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(...origin)
  g.rotate(Math.atan2(dz, dx))
  g.fillStyle = '#7e824d'
  g.fillRect(10, 0, 141, 7.7)
  g.fillRect(length, -44, 26, 46)
  g.fillStyle = '#69696b'
  g.fillRect(length - 0.5, -40, 26, 39.5)
  g.fillRect(length + 23, -9.8, 13.2, 9.7)
  g.fillRect(-8.5, -8.8, 9, 13.8)
  g.fillStyle = '#ece7d8'
  for (let v = -8.5; v > -40; v -= 2.8) g.fillRect(length + 9, v, 5.1, 0.1)
  g.fillRect(length, -8.5, 25.5, 0.13)
  g.fillRect(length + 14, -4.6, 4.8, 0.48)
  g.beginPath()
  g.moveTo(length + 18.7, -5.48)
  g.lineTo(length + 20.8, -4.36)
  g.lineTo(length + 18.7, -3.24)
  g.fill()
  g.restore()
}

function decks(s: Site, side: number, access?: Access) {
  const { w, near, parts } = s
  const edge = side < 0 ? 0 : -depth, mid = edge + side * half / 2
  for (const [a, c] of [[0, turn], [turn, length - turn], [length - turn, length]]) {
    const y0 = upper(a, side), y1 = upper(c, side)
    for (let k = 0; k <= 4; k++) {
      const lo = y0 - k * pitch, hi = y1 - k * pitch
      inclinedSlab(w, k ? 0x767477 : 0xa4a19a, a, c, lo, hi, mid, half, 0.29, access)
      inclinedSlab(w, purple, a, c, lo + 0.23, hi + 0.23, edge, 0.32, 0.87)
      if (!near) continue
      for (const h of [0.46, 0.79, 1.12]) w.b.rod(rail, w.pt(a, lo + h, edge), w.pt(c, hi + h, edge), 0.052)
      const n = Math.ceil((c - a) / 3.2)
      for (let j = 0; j < n; j++) {
        const u = a + j * (c - a) / n
        w.b.post(rail, ...w.pt(u, upper(u, side) - k * pitch, edge), 1.14, 0.067)
      }
    }
    parts.push(volume(w, (a + c) / 2, edge, c - a, 0.3, 12, Math.max(y0, y1) + 1.12))
  }
  w.ledge(0x847e74, length / 2, 13.32, length, 2.64, 0.33, edge)
  // The southwest exit has a level driveway at the third slab down.
  for (const u of [0, length]) {
    const y = upper(u, side)
    const opening = u === length ? 2 : 3
    for (let k = 0; k <= 4; k++) {
      const open = side < 0 && k === opening ? 8.15 : 0
      const v = mid - open / 2
      w.ledge(concrete, u, y - k * pitch - 0.11, 0.53, 0.88, half - open, v)
      if (near) for (const h of [0.43, 0.77, 1.12])
        w.ledge(rail, u, y - k * pitch + h, 0.055, 0.052, half - open, v)
    }
    const lower = y - opening * pitch
    const gap = side < 0 ? 8.15 : 0
    const plinth = u === length ? 19.25 : 15.7
    w.ledge(0x847e74, u, (12 + plinth) / 2, 0.46, plinth - 12, half - gap, mid - gap / 2)
    parts.push(volume(w, u, mid - gap / 2, 0.53, half - gap, 12, y + 1.12))
    if (!gap) continue
    parts.push(volume(w, u, -gap / 2, 0.53, gap, lower + pitch - 0.55, y + 1.12))
    parts.push(volume(w, u, -gap / 2, 0.53, gap, 12, lower - 0.14))
    w.ledge(0x847e74, u, (12 + lower) / 2, 0.46, lower - 12, gap, -gap / 2)
    if (u === length) {
      const face = new Wall(w.b, ...point(w, u, 0), ...point(w, u, -gap))
      sign(s, face, 'exit', 4.08, lower + pitch - 0.5, 3.4, 0.65, 0.28, ['EXIT ONLY'], '#fcf6e9', '#412d5b')
      inclinedSlab(w, 0x606065, u, u + 11, lower, 19.37, -4.15, 7.95, 0.36, access)
    } else {
      inclinedSlab(w, 0x606065, -8.5, 0, 18.23, lower, -4.15, 7.95, 0.36, access)
    }
  }
  for (let j = 0; j <= 8; j++) {
    const u = j * length / 8
    for (const v of [edge + side * 0.31, edge + side * 21.8, edge + side * 43.22]) {
      const top = upper(u, side)
      w.ledge(concrete, u, (12 + top) / 2, 0.57, top - 12, 0.6, v)
      parts.push(volume(w, u, v, 0.57, 0.6, 12, top))
      if (v === edge + side * 0.31 && j % 2 === 0)
        w.ledge(gold, u, (12 + top) / 2, 0.63, top - 12, 0.17, edge - side * 0.21)
    }
  }
  if (!near) return
  for (const u of [8, 38, 68, 98, 123]) {
    for (const v of [mid + 14, mid - 14]) {
      for (let k = 0; k < 3; k++) w.ledge(0xfff1cb, u, upper(u, side) - k * pitch - 0.34, 2, 0.13, 0.23, v)
    }
  }
  const r = random(313 + side)
  const colors = [0xeae9e3, 0x455169, 0x323338, 0xb7b9bb, 0x883536]
  for (const v of side < 0 ? [-10, -20, -29.5, -38] : [-49, -58, -68, -77]) {
    for (let i = 0; i <= 38; i++) {
      const u = 14 + i * 2.72
      w.ledge(0xebe9d8, u, upper(u, side) + 0.02, 0.1, 0.03, 5, v)
      if (i === 38 || r() > (side < 0 ? 0.09 : 0.26)) continue
      parked(s, u + 1.36, v, upper(u + 1.36, side), colors[Math.floor(r() * colors.length)])
    }
  }
}

function stairs({ w, near, parts }: Site, u: number, edge: number, dir: number, out: number, top: number) {
  const v = edge + out * 1.95
  w.ledge(purple, u, (top + 12) / 2, 3.18, top - 12, 3.95, v)
  w.ledge(rail, u, top - 0.12, 3.68, 0.24, 4.42, v)
  parts.push(volume(w, u, v, 3.18, 3.95, 12, top))
  w.ledge(0x708392, u, top - 1.12, 2.17, 1.11, 0.08, v + out * 2)
  for (let k = 0; k < 4; k++) {
    const y = upper(u, -out) - k * pitch
    for (const [a, c, h0, h1] of [[1.5, 3.8, y, y], [3.8, 6.95, y, y - pitch / 2], [6.95, 8.8, y - pitch / 2, y - pitch / 2]]) {
      const x = u + a * dir, z = u + c * dir
      inclinedSlab(w, gold, Math.min(x, z), Math.max(x, z), dir > 0 ? h0 : h1, dir > 0 ? h1 : h0, v + out * 0.93, 1.92, 0.35)
      const back = (height: number) => 2 * y - pitch - height
      inclinedSlab(w, gold, Math.min(x, z), Math.max(x, z), back(dir > 0 ? h0 : h1),
        back(dir > 0 ? h1 : h0), v - out * 0.93, 1.92, 0.33)
      if (near) for (const h of [0.31, 0.67, 1.04])
        w.b.rod(rail, w.pt(x, h0 + h, v + out * 1.86), w.pt(z, h1 + h, v + out * 1.86), 0.058)
    }
    if (!near) continue
    for (const a of [1.64, 3.8, 6.95, 8.74])
      w.b.post(rail, ...w.pt(u + dir * a, y - (a > 4 ? pitch / 2 : 0), v + out * 1.86), 1.07, 0.066)
    w.ledge(0x263238, u - dir * 1.59, y - 1.58, 0.08, 2.61, 2.63, v)
    for (let i = 0; i < 10; i++) {
      const f = i / 9
      w.ledge(0xf6c446, u + dir * (3.8 + f * 3.15), y - f * pitch / 2, 0.35, 0.13, 1.79, v + out * 0.93)
    }
  }
  parts.push(volume(w, u + 5.2 * dir, v, 7.42, 3.79, 12, upper(u, -out) + 1.05))
}

export function stateGarage(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[],
  access?: Access & { trees?: typeof urbanTrees }) {
  if (lot.id !== '0000034' || measuredHeight(lot) === undefined) return
  const w = new Wall(b, ...origin, ...end)
  const s: Site = { w, near, lot, owned, parts: [] }
  for (const side of [-1, 1]) decks(s, side, access)
  if (near) {
    access?.trees?.(b,
      [point(w, 140, 4.1), point(w, 146.7, 5.4), point(w, 134, -42.9)], 1.49)
    for (let u = 133; u < 154; u += 1.3) shrub(w, u, 1.3, 0.82 + Math.sin(u) * 0.27)
    const lamp = b.at(...point(w, 140, -9.1))
    b.post(0x454749, ...w.pt(140, lamp, -9.1), 6.2, 0.13)
    w.ledge(0x404245, 140, lamp + 6.2, 0.22, 0.14, 2.15, -9.1)
    for (const v of [-10, -8.2]) w.ledge(0x515455, 140, lamp + 6.21, 0.58, 0.21, 0.41, v)
    for (let u = 12; u < 23; u += 0.79) shrub(w, u, 5 + Math.sin(u * 2.4), 0.65 + Math.cos(u) * 0.28)
    for (let u = 23; u < 108; u += 1.37) shrub(w, u, 2.4, 0.58 + 0.29 * Math.sin(u / 3))
    const aisle = new Wall(b, ...point(w, length + 11.5, 0), ...point(w, length + 11.5, 1))
    for (const i of [1, 2, 5, 8]) {
      const v = -9.9 - 2.8 * i
      parked({ ...s, w: aisle }, v, 0, b.at(...point(aisle, v, 0)), [0x686977, 0xd7d4cc, 0x344a58][i % 3])
    }
  }
  // Crossing at either flat end connects the two halves. The topmost run
  // has no continuation above the lower roof at the southwest end.
  for (let j = 0; j < 5; j++) {
    const y = 27 - j * pitch
    inclinedSlab(w, concrete, turn, length - turn, y + 1.08, y + pitch / 2 + 1.08, -half, 0.18, 1.33, access)
    if (!j) inclinedSlab(w, concrete, length - turn, length, y + pitch / 2 + 1.08, y + pitch / 2 + 1.08, -half, 0.18, 1.33, access)
  }
  stairs(s, 13.9, 0, 1, 1, 32.1)
  stairs(s, 117.85, 0, -1, 1, 32.22)
  stairs(s, 119.4, -depth, -1, -1, 33.47)
  stairs(s, 14.2, -depth, 1, -1, 29.8)
  const profile = [...s.parts]
  for (const side of [-1, 1]) for (let j = 0; j < 12; j++) {
    const u = (j + 0.5) * length / 12
    profile.push(volume(w, u, -half - side * half / 2, length / 12, half, 12, upper(u, side)))
  }
  recordProfile(lot, profile)
  return s.parts
}
