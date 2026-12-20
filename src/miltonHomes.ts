import { type Batch, type Building, Wall } from './geometry'
import { bay, garage, ivory, panel, point, railing, ridge, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

// Three consecutive Milton fronts and the yellow house on Bosworth.
// The short fingers on the source polygons are exterior stairs. Build
// these outside the main shell so they can be climbed from the street.
const homes = new Map<string, [
  firstX: number, vertices: number, floor: number, eave: number, peak: number,
  depth: number, door: number, color: number, trim: number,
]>([
  ['0128790', [-2773.15, 12, 57.14, 59.93, 63.02, 12.35, 3.15, 0xb5c3c3, ivory]],
  ['0148473', [-2774.11, 10, 57.46, 60.71, 64.92, 9.8, 2.56, 0x8e9fae, ivory]],
  ['0144689', [-2774.35, 8, 57.03, 60.47, 64.22, 11, 4.65, 0x555e66, 0xb9d779]],
  ['0143485', [-2924.52, 8, 57.07, 60.88, 64.77, 10.14, 3.52, 0xe2b878, 0xba925c]],
])

export function hasMiltonHome(id: string) {
  return homes.has(id)
}

export function miltonHome(b: Batch, lot: Building, near: boolean, access?: Access) {
  const spec = homes.get(lot.id)
  if (!spec || lot.p[0]?.[0] !== spec[0] || lot.p.length !== spec[1]) return
  const [, , floor, eave, peak, depth, door, color, trim] = spec
  const porch = lot.id === '0128790', green = lot.id === '0144689', yellow = lot.id === '0143485'
  const red = lot.id === '0148473'
  const p = yellow ? lot.p : [lot.p[0], ...lot.p.slice(5)]
  const w = yellow ? new Wall(b, ...p[6], ...p[7]) : new Wall(b, ...p[0], ...p[1])
  const half = w.len / 2
  const parts: Part[] = []
  shell(b, parts, p, lot.base - 1, eave, color)
  ridge(w, 0.05, w.len - 0.05, eave, peak, depth, yellow ? 0x644f46 : 0x52565c, color, false, 0.23)
  for (const edge of [0, w.len])
    b.rod(trim, w.pt(edge, eave, 0.31), w.pt(half, peak, 0.31), 0.14)
  w.ledge(trim, half, eave, w.len + 0.2, 0.18, 0.51, 0.15)
  if (near && !yellow) {
    for (let y = floor + 0.18; y < peak - 0.35; y += 0.18) {
      const inset = Math.max(0, y - eave) * half / (peak - eave)
      w.face('flat', 0x454748, inset, y, w.len - inset * 2, 0.015, y < eave ? 0.009 : 0.238)
    }
  }
  windowPane(w, half, eave + 0.36, porch ? 1.27 : 1.77, porch ? 1.09 : 1.57, 2, 0.24)
  if (green) {
    for (const d of [-1, 1]) b.rod(trim, w.pt(half + d * 0.97, peak - 1.34, 0.27), w.pt(half, peak - 0.32, 0.27), 0.09)
    windowPane(w, 6.23, 55.08, 1.25, 1.47, 1)
  }
  const park = green ? 2 : yellow ? 5.71 : 5.56
  garage(w, park, b.at(...point(w, park, 0)), 2.76, porch ? 0x929796 : trim, !porch && !yellow)
  const left = park - 1.55, right = park + 1.55
  const windows = bay(w, [[left, 0], [left + 0.49, 0.55], [right - 0.49, 0.55], [right, 0]],
    floor - 0.11, eave - 0.12, color, parts)
  for (const f of windows) windowPane(f, f.len / 2, floor + 0.55, f.len - 0.07, porch ? 1.62 : 2.03,
    f === windows[1] ? 3 : 1, 0, yellow ? trim : ivory)
  w.ledge(trim, park, floor - 0.08, 3.24, 0.16, 0.73, 0.32)
  if (red) {
    windowPane(w, 1.04, floor + 0.46, 1.55, 2.13, 3)
    windowPane(w, 0.92, 55.39, 1.03, 1.19, 2)
  }
  if (yellow) windowPane(w, 1.38, floor + 0.81, 0.98, 1.78, 1)
  w.face('flat', yellow ? 0x71503e : ivory, door - 0.62, floor, 1.24, 2.36, 0.033)
  w.face('flat', red ? 0xaf2733 : 0x443e37, door - 0.53, floor, 1.06, 2.26, 0.049)
  windowPane(w, door, floor + 1.2, 0.8, 0.9, 2, 0.058, red ? 0x982032 : trim)

  const width = yellow ? 1.24 : 1.5
  const l = door - width / 2, r = door + width / 2
  const walk = yellow ? 1.54 : 1.26
  const slab = volume(w, door, walk / 2, width, walk, lot.base - 0.4, floor)
  shell(b, parts, slab.p, slab.base, floor, color)
  if (access) access.colliders.push(access.walker.box(...w.pt(door, floor - 0.09, walk / 2), width, 0.18, walk, w.yaw))
  const stairs = yellow ? new Wall(b, ...point(w, l, 0), ...point(w, l, walk)) : panel(w, l, r, walk)
  portalSteps(stairs, floor, yellow ? 3.2 : 3.64, near, access, yellow ? [] : undefined,
    green ? 0x29282e : yellow ? 0xb5885c : 0x747d85)
  if (near && !green && !yellow) {
    for (const u of [l, r]) {
      const end = b.at(...point(w, u, walk + 3.64)) + 0.99
      b.rod(ivory, w.pt(u, floor + 0.93, walk), w.pt(u, end, walk + 3.64), 0.077)
      for (let i = 0; i <= 18; i++) {
        const y = floor + (end - 0.93 - floor) * i / 18
        b.post(ivory, ...w.pt(u, y, walk + i * 3.64 / 18), 0.93, 0.03)
      }
    }
  }
  if (yellow) {
    const outer = walk + 0.025
    const end = b.at(...point(w, l - 3.2, outer)) + 0.86
    const a = w.pt(l - 3.2, end, outer), c = w.pt(l, floor + 0.86, outer)
    w.b.quad('flat', color, w.pt(l - 3.2, lot.base - 1, outer), w.pt(l, lot.base - 1, outer), c, a)
    b.rod(trim, a, c, 0.13)
    w.ledge(color, door, floor + 0.42, width, 0.88, 0.1, outer)
    w.ledge(trim, door, floor + 0.86, width, 0.12, 0.12, outer)
    if (near) for (const u of [1, 1.76, 2.54]) shrub(w, u, 2.05, 0.86)
  } else if (porch || green) {
    const a = porch ? 0.14 : r, end = porch ? l : w.len - 0.14
    w.ledge(ivory, (a + end) / 2, floor - 0.09, end - a, 0.18, walk, walk / 2)
    if (access) access.colliders.push(access.walker.box(...w.pt((a + end) / 2, floor - 0.09, walk / 2), end - a, 0.18, walk, w.yaw))
    railing(w, (a + end) / 2, floor, end - a, walk)
    w.ledge(trim, porch ? r / 2 : (l + w.len) / 2, eave - 0.1, porch ? r : w.len - l, 0.19, walk + 0.19, walk / 2)
    for (const u of [a, end, porch ? r : l]) b.post(ivory, ...w.pt(u, floor, walk - 0.07), eave - floor, 0.11)
    if (porch) windowPane(w, 1.27, floor + 0.43, 1.44, 1.69, 2)
  }
  // Sample both roof slopes for the flight camera, separately from walk collisions.
  const caps: Part[] = []
  for (let k = 0; k < 6; k++)
    caps.push(volume(w, half, -depth / 2, w.len * (6 - k) / 6, depth, eave, eave + (peak - eave) * (k + 1) / 6))
  recordProfile(lot, [...parts, ...caps])
  lot.top = peak
  return parts
}
