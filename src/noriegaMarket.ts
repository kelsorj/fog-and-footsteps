import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { inclinedSlab } from './inclinedSlab'
import { point, shrub, volume } from './houseDetails'
import { block, sign, type Site } from './marquee'
import type { Access } from './portalSteps'
import { measuredHeight, recordProfile } from './surveyLevels'

// Origin at the southwest corner of the Noriega Street store. Local u points
// along the storefront toward 30th Avenue, positive v toward the street.
const origin: Point = [-7630.01, 3061.46]
const yaw = Math.atan2(7.34, 71.41)
const concrete = 0xc2b298, paving = 0x777474, deck = 88.53

export function marketDrives(cut: (a: Point, b: Point, radius: number) => void) {
  const at = (u: number, v: number): Point => [
    origin[0] + u * Math.cos(yaw) - v * Math.sin(yaw),
    origin[1] + u * Math.sin(yaw) + v * Math.cos(yaw),
  ]
  cut(at(80.9, -47.4), at(80.9, -40.2), 1.4)
  for (const u of [-4.1, 80.9]) cut(at(u, 6), at(u, 12.5), 1.4)
}

export function marketPaving(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(...origin)
  g.rotate(yaw)
  g.fillStyle = '#777476'
  g.fillRect(0, 0, 73, 18)
  g.fillRect(-4.1, 5.4, 85, 7.7)
  g.fillRect(71.6, -48.6, 9.3, 9.5)
  g.fillStyle = '#eee5cd'
  for (let i = 0; i < 25; i++) {
    const u = 3.2 + i * 2.8
    if (Math.abs(u - 30) < 2) continue
    for (const v of [0.5, 13.2]) g.fillRect(u, v, 0.1, 4.8)
  }
  for (let v = 0; v < 18; v += 1.12) g.fillRect(28.5, v, 3, 0.48)
  g.fillStyle = '#b9a680'
  g.fillRect(28.5, 18, 3, 1)
  g.restore()
}

// The 2023 lidar shows a level deck with the last 40 m descending along
// the north wall. Match the bottom of the run to the street terrain.
function parking(s: Site, access?: Access) {
  const { w, near, parts } = s
  for (const [l, r, back, front] of [[3.5, 36, -48.8, -39], [3.5, 10.3, -39, -26.5], [10.3, 71.7, -39, 0]]) {
    const u = (l + r) / 2, v = (front + back) / 2, width = r - l, depth = front - back
    const center = w.pt(u, deck - 0.15, v)
    w.ledge(paving, u, deck - 0.15, width, 0.3, depth, v)
    parts.push(volume(w, u, v, width, depth, deck - 0.3, deck))
    if (access) access.colliders.push(access.walker.box(...center, width, 0.3, depth, w.yaw))
  }
  const guard = (u: number, v: number, width: number, depth: number) => {
    w.ledge(concrete, u, deck + 0.46, width, 1.02, depth, v)
    parts.push(volume(w, u, v, width, depth, deck, deck + 0.97))
  }
  guard(19.75, -48.63, 32.5, 0.32)
  guard(3.67, -37.65, 0.32, 22.3)
  guard(71.53, -23.5, 0.32, 31)
  guard(10.46, -13.25, 0.32, 26.5)
  guard(37.85, -0.25, 55.1, 0.32)
  for (const [a, c, lo, hi] of [[36, 57, deck, 87.08], [57, 76, 87.08, 85.17]]) {
    inclinedSlab(w, paving, a, c, lo, hi, -43.9, 9.8, 0.46, access)
    for (const v of [-48.63, -39.17]) inclinedSlab(w, concrete, a, c, lo + 0.97, hi + 0.97, v, 0.32, 1.35, access)
    w.b.rod(0xe5c063, w.pt(a, lo + 0.02, -43.9), w.pt(c, hi + 0.02, -43.9), 0.105)
  }
  for (const v of [-14.5, -31.5]) for (let i = 0; i <= 18; i++) {
    const u = 14 + i * 2.8
    w.ledge(0xeee8d4, u, deck + 0.016, 0.11, 0.026, 5, v)
    if (near && i < 18) w.ledge(0xbcb7a8, u + 1.4, deck + 0.06, 1.64, 0.12, 0.17, v - 2.12)
  }
}

// Leave the pedestrian crossing, turning aisle and lift lobby open. These
// are representative parked cars, independent of the traffic simulation.
function parked(s: Site, u: number, v: number, y: number, color: number) {
  const { w, parts } = s
  const glass = 0x2e383d
  w.ledge(color, u, y + 0.56, 1.83, 0.69, 4.35, v)
  w.ledge(glass, u, y + 1.1, 1.69, 0.54, 2.76, v - 0.06)
  w.ledge(color, u, y + 1.4, 1.68, 0.085, 2.46, v - 0.05)
  parts.push(volume(w, u, v, 1.83, 4.35, y + 0.15, y + 1.44))
  if (!s.near) return
  for (const side of [-1, 1]) {
    for (const d of [-1.34, 1.34]) {
      w.b.rod(0x242320, w.pt(u + 0.75 * side, y + 0.31, v + d), w.pt(u + 0.96 * side, y + 0.31, v + d), 0.63)
      w.b.rod(0xaca9a3, w.pt(u + 0.96 * side, y + 0.31, v + d), w.pt(u + 0.98 * side, y + 0.31, v + d), 0.35)
    }
    w.ledge(color, u + 0.85 * side, y + 1.13, 0.055, 0.51, 0.1, v)
    w.ledge(0xb42d25, u + side * 0.68, y + 0.73, 0.43, 0.19, 0.09, v + 2.17)
    w.ledge(0xf2e8c8, u + side * 0.66, y + 0.69, 0.47, 0.2, 0.09, v - 2.17)
  }
  w.ledge(0xe1e0d8, u, y + 0.53, 0.37, 0.18, 0.08, v + 2.17)
}

function storefront(s: Site) {
  const { w, near, parts } = s
  const red = 0x9d2426, wood = 0x723f32, glass = 0x273537
  // The first row of columns supports a deep open walkway.
  w.ledge(concrete, 37.65, 87.14, 55.5, 2.2, 0.57, -0.24)
  parts.push(volume(w, 37.65, -0.24, 55.5, 0.57, 86.04, 88.24))
  for (let i = 0; i < 8; i++) {
    const u = 9.8 + 8.3 * i
    w.ledge(concrete, u, 85.11, 0.46, 12.22, 0.57, -0.37)
    parts.push(volume(w, u, -0.37, 0.46, 0.57, 79, 91.22))
    w.ledge(wood, u, 90.52, 0.83, 0.35, 1.2, -0.37)
  }
  for (const v of [-0.82, 0.08]) w.ledge(wood, 39, 90.86, 59.9, 0.28, 0.19, v)
  for (let u = 9.2; u < 69; u += near ? 0.52 : 1.04) w.ledge(wood, u, 91.1, 0.12, 0.18, 2.3, -0.37)
  w.face('flat', glass, 10.35, 84.06, 54.98, 2.22, -6.76)
  w.face('flat', red, 19, 81.3, 36, 2.79, -6.74)
  w.face('flat', glass, 27, 81.5, 17, 3.7, -6.7)
  w.ledge(0xede7cd, 37.4, 87.25, 6.6, 1.28, 0.33, 0.29)
  w.ledge(red, 40.06, 87.25, 1.23, 1.21, 0.04, 0.469)
  if (!near) return
  sign(s, w, 'market', 36.78, 86.66, 5.33, 1.17, 0.48, ['SAFEWAY'], '#211e21', '#ece7d9')
  sign(s, w, 'badge', 40.06, 86.68, 1.16, 1.14, 0.51, ['S'], '#fff', '#bd252b')
  for (let u = 10.34; u < 65.38; u += 0.19) w.ledge(0xb5a68e, u, 87.14, 0.06, 2.2, 0.08, 0.068)
  for (let i = 0; i <= 12; i++) w.ledge(0xb7b3a7, 27 + i * 17 / 12, 83.35, 0.065, 3.74, 0.1, -6.63)
  w.ledge(0xada698, 35.5, 84.94, 17.06, 0.11, 0.12, -6.61)
  for (const u of [38.2, 41.1]) {
    const base = w.b.at(...point(w, u, -1))
    w.ledge(0x57534b, u, base + 1.28, 0.08, 2.56, 0.08, -1)
    w.ledge(red, u, base + 2.45, 2.58, 0.25, 2.55, -1)
    w.ledge(0xc33738, u, base + 2.66, 1.81, 0.18, 1.81, -1)
    w.ledge(0x555147, u, base + 0.89, 2.33, 0.09, 0.77, -1)
  }
  for (let i = 0; i < 3; i++) w.ledge(0x316b87, 16 + i * 1.1, 82.84, 1.06, 2.11, 0.84, -6.3)
  for (let u = 7; u < 70; u += 1.2) if (Math.abs(u - 30) > 2.2) shrub(w, u, 18.8, 0.78)
}

export function noriegaMarket(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[], access?: Access) {
  if (lot.id !== '0000557' || measuredHeight(lot) === undefined) return
  const w = new Wall(b, ...lot.p[4], ...lot.p[5])
  const s: Site = { w, lot, parts: [], near, owned }
  block(s, 10.3, 71.7, -39, -6.8, 79, 88.25, concrete)
  block(s, 3.5, 10.3, -39, -26.5, 79, 88.25, concrete)
  block(s, 3.5, 36, -48.8, -39, 79, 88.25, concrete)
  block(s, 0.35, 10.3, -26.5, -13.25, 79, 89.67, concrete)
  block(s, 65.4, 71.7, -8, 0, 79, 91.6, concrete)
  block(s, 67, 70, -8, -3, 91.6, 92.7, 0x98948a)
  block(s, 1.5, 2.1, -13.25, -0.22, 79, 83.07, concrete)
  parking(s, access)
  storefront(s)
  const colors = [0x454846, 0x9d322b, 0xb8b9b5, 0x384657, 0xe2e0d5]
  for (const i of [1, 2, 6, 7, 10, 15, 16]) parked(s, 15.4 + i * 2.8, -14.36, deck, colors[i % 5])
  for (const i of [0, 3, 8, 11, 13, 14, 17]) parked(s, 15.4 + i * 2.8, -31.36, deck, colors[i % 5])
  for (const i of [3, 5, 6, 7, 11, 15, 17, 18, 21]) {
    const u = 4.6 + i * 2.8
    parked(s, u, 2.95, b.at(...point(w, u, 2.95)), colors[i % 5])
  }
  return recordProfile(lot, s.parts)
}
