import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, Wall } from './geometry'
import { iron, panel, point, railing, shell, shrub, volume } from './houseDetails'
import { sign, type Site } from './marquee'
import { portalSteps, type Access } from './portalSteps'
import { measuredHeight, recordProfile } from './surveyLevels'
import type { urbanTrees } from './trees'

type CampusAccess = Access & { trees?: typeof urbanTrees }

const red = 0x8e3839, stucco = 0xe3daca, chalk = 0xf1ece0, coping = 0x423e40
const concrete = 0xb4aca1, glazing = 0x34485c

// All heights are absolute. The sidewalk drops a full story along the west
// wing and the two stands start on different sides of a sloping track.
function mass(s: Site, l: number, r: number, back: number, front: number, top: number, color = red, base = s.lot.base - 2) {
  const p = volume(s.w, (l + r) / 2, (front + back) / 2, r - l, front - back, base, top).p
  shell(s.w.b, s.parts, p, base, top, color, 0xb2ada6)
}

function landing(w: Wall, from: number, to: number, length: number, floor: number, access?: CampusAccess) {
  const mid = (from + to) / 2
  const pos = w.pt(mid, floor - 1.8, length / 2)
  w.ledge(concrete, mid, floor - 1.8, to - from, 3.6, length, length / 2)
  if (access) access.colliders.push(access.walker.box(...pos, to - from, 3.6, length, w.yaw))
}

function garden(s: Site, w: Wall, rows: number[][], access?: CampusAccess) {
  if (!s.near) return
  const trees = rows.map(([u, v, height]): [number, number, number] => {
    const [x, z] = point(w, u, v)
    if (access) access.colliders.push(access.walker.box(x, w.b.at(x, z) + 1.7, z, 0.035 * height, 3.5, 0.035 * height))
    return [x, z, height]
  })
  access?.trees?.(w.b, trees)
}

// White steel frames with paired divided lights. Leave a continuous shadow
// under the eyebrow even when the small muntins disappear in flight.
function windows(w: Wall, left: number, right: number, y: number, h: number, pairs: number, near: boolean) {
  const width = right - left
  w.face('flat', chalk, left, y, width, h, 0.042)
  const pitch = width / pairs
  for (let i = 0; i < pairs; i++) {
    const x = left + pitch * i + 0.11
    w.face('flat', i % 3 ? glazing : 0x40546a, x, y + 0.1, pitch - 0.22, h - 0.2, 0.066)
    if (!near) continue
    w.face('flat', chalk, x + pitch / 2 - 0.14, y + 0.1, 0.06, h - 0.2, 0.085)
    const rows = Math.max(2, Math.round(h / 0.65))
    for (let k = 1; k < rows; k++)
      w.face('flat', 0xd5d3cc, x, y + k * h / rows - 0.022, pitch - 0.22, 0.044, 0.082)
  }
  if (near) w.ledge(chalk, (left + right) / 2, y, width + 0.05, 0.09, 0.15, 0.078)
}

function doors(w: Wall, mid: number, floor: number, count = 1) {
  const left = mid - count * 0.94
  w.face('flat', chalk, left - 0.16, floor - 0.12, 1.88 * count + 0.32, 3.18, 0.047)
  w.face('flat', 0x361f27, left, floor - 0.1, 1.88 * count, 3.0, 0.064)
  for (let i = 0; i < count * 2; i++) {
    const u = left + 0.94 * i
    w.face('flat', 0x852129, u + 0.024, floor, 0.89, 2.27, 0.086)
    w.face('flat', glazing, u + 0.035, floor + 2.35, 0.87, 0.5, 0.086)
    const x = u + (i % 2 ? 0.16 : 0.54)
    w.face('flat', chalk, x, floor + 0.95, 0.24, 1.18, 0.105)
    w.face('flat', glazing, x + 0.04, floor + 1, 0.16, 1.08, 0.12)
  }
}

// Narrow stepped aisle surfaces share the measured slope of each bank.
// Every second tread carries benches, with clear breaks for the aisles.
function stand(s: Site, access?: CampusAccess) {
  const { w, lot, parts, near } = s
  const east = lot.id === '0002404'
  const base = lot.base - 2
  const tread = (left: number, right: number, back: number, front: number, top: number, seats: number) => {
    const u = (left + right) / 2, v = (front + back) / 2
    const width = right - left, depth = front - back
    parts.push(volume(w, u, v, width, depth, base, top))
    if (access) access.colliders.push(access.walker.box(...w.pt(u, (base + top) / 2, v), width, top - base, depth, w.yaw))
    w.ledge(east ? red : 0x807e72, u, (base + top - 0.06) / 2, width, top - base - 0.06, depth, v)
    w.ledge(concrete, u, top - 0.03, width, 0.06, depth, v)
    for (let i = 0; i < seats; i++) {
      const x = left + (i + 0.5) * width / seats, span = width / seats - 1.55
      w.ledge(0xd5d1c8, x, top + 0.19, span, 0.07, 0.31, v)
      if (near) w.ledge(0x625c58, x, top + 0.08, span, 0.16, 0.075, v)
    }
  }
  if (!east) {
    // Two short flights at the projecting ends connect the raised apron
    // to the ground below the visitor seats.
    tread(2.22, 36.28, -1.94, 0, 120.74, 0)
    for (let i = 0; i < 6; i++) {
      const inset = i * 0.37
      tread(inset, inset + 0.37, -1.94, 0, 119.66 + i * 0.18, 0)
      tread(38.13 - inset, 38.5 - inset, -1.94, 0, 119.66 + i * 0.18, 0)
    }
    for (let i = 0; i < 12; i++)
      tread(4.05, 36.1, -1.94 - (i + 1) * 0.51, -1.94 - i * 0.51, 120.92 + 0.18 * i, i % 2 ? 0 : 3)
    tread(4.05, 36.1, -8.26, -8.06, 123.12, 0)
    return
  }
  const run = 10.34 / 24
  for (let i = 0; i < 24; i++)
    tread(i < 18 ? 0 : 12.3, 93.7, -run * (i + 1), -run * i, 120.74 + i * 0.205, i % 2 ? 0 : 6)
  tread(0, 12.3, -10.34, -18 * run, 124.4, 0)
  tread(12.3, 93.7, -10.55, -10.34, 125.96, 0)
  for (const u of [15.6, 31.2, 46.8, 62.4, 78]) {
    portalSteps(panel(w, u - 0.67, u + 0.67, 0), 120.74, 1.86, near, access, [])
  }
  const rear = panel(w, 93.7, 12.3, -10.55)
  rear.ledge(coping, rear.len / 2, 125.92, rear.len, 0.08, 0.28)
  // The street falls away from the field. A short flight runs parallel
  // to the back of the grandstand and meets the rising sidewalk uphill.
  const path = panel(rear, 8.2, 27.6, 0)
  landing(path, 0, path.len, 3.25, 120.27, access)
  const steps = new Wall(w.b, ...point(rear, 8.2, 0.86), ...point(rear, 8.2, 3.25))
  portalSteps(steps, 120.27, 4.75, near, access)
  if (near) railing(path, path.len / 2, 120.27, path.len, 3.23)
  for (let i = 0; i < 13; i++) {
    const x = 0.8 + i * 3.25
    windows(rear, x, x + 2.62, 121.46, 1.18, 2, near)
    if (near) rear.face('flat', 0x642329, x + 1.1, 123.04, 0.3, 0.34, 0.032)
  }
  sign(s, rear, 'school', 2.3, 123.45, 3.3, 1.72, 0.06,
    ['ABRAHAM', 'LINCOLN', 'HIGH', 'SCHOOL'], '#f0e5ca', '#8e3839')
  if (near) {
    for (const x of [5.6, 14.7, 16.3, 26.1, 38.4]) rear.ledge(0xab4744, x, 124.75, 0.13, 2.54, 0.13, 0.08)
    for (let i = 0; i <= 6; i++) {
      const u = 27.6 + i * 2.6
      const y = rear.b.at(...point(rear, u, 3))
      rear.b.post(iron, ...rear.pt(u, y, 3), 1.84, 0.055)
      if (i) {
        const y0 = rear.b.at(...point(rear, u - 2.6, 3))
        for (const h of [0.4, 1.8]) rear.b.rod(iron, rear.pt(u - 2.6, y0 + h, 3), rear.pt(u, y + h, 3), 0.048)
      }
    }
  }
}

// North wing. Local u increases from 22nd toward 24th Avenue. The two
// street ends face in opposite directions and sit at different grades.
function north(s: Site, access?: CampusAccess) {
  const { w, lot, parts, near } = s
  shell(w.b, parts, lot.p, 128, 137.17, red, 0xa29b92)
  mass(s, 0, 41.8, -42.4, 0, 139.31)
  mass(s, 41.8, 111, -13.9, 0, 139.31)
  mass(s, 111, 150.6, -9.9, -1.05, 142.34)
  mass(s, 139.1, 153.44, -44.1, -10.86, 143.88)
  // Taller cream volume breaks the two low red walls on 22nd.
  mass(s, -2.66, 26.7, -42.58, -16.25, 142.92, stucco)
  mass(s, 3.56, 26.9, -80.78, -42.53, 138.34)
  mass(s, 8.1, 26.9, -78.8, -42.53, 139.69)
  mass(s, 27.54, 41.72, -59.01, -42.53, 142.03)
  mass(s, 27.54, 51.88, -78.87, -59.01, 143.65)

  const east = new Wall(w.b, ...point(w, 0, -16.32), ...point(w, 0, 0))
  garden(s, east, [[2.2, 2.2, 6.7], [11.9, 1.85, 7.4]], access)
  doors(east, 5.8, 133.92)
  windows(east, 1.7, 3.43, 134.4, 2.53, 1, near)
  east.ledge(coping, 8.16, 138.55, 16.34, 0.15, 0.55, 0.23)
  portalSteps(panel(east, 4.58, 7.02, 0.1), 133.93, 1.65, near, access)
  const hall = new Wall(w.b, ...point(w, -2.66, -42.58), ...point(w, -2.66, -16.25))
  hall.ledge(coping, 13.1, 142.81, 27.2, 0.21, 1.12, 0.47)
  windows(hall, 2, 24.2, 139.43, 2.63, 12, near)
  const lower = new Wall(w.b, ...point(w, 3.56, -80.78), ...point(w, 3.56, -42.53))
  garden(s, lower, [[5.2, 2.5, 6.5], [25.4, 3, 8.1]], access)
  lower.ledge(coping, 19.1, 138.04, 38, 0.1, 0.23, 0.12)
  for (const [l, r, n] of [[1.6, 4.7, 2], [8, 23, 7], [26, 36, 5]])
    windows(lower, l, r, 135.35, 1.72, n, near)
  if (near) for (const x of [3, 5, 10, 13, 15.1, 17.3, 20.6, 22.5, 28, 31, 34]) shrub(lower, x, 1.2, 1.35)
  for (let x = 4; x < 109; x += 9) windows(w, x, x + 5.9, 135.4, 2.19, 3, near)
  const end = new Wall(w.b, ...point(w, 150.6, -1.05), ...point(w, 150.6, -9.9))
  for (const y of [134.5, 138.24]) windows(end, 1.2, 7.7, y, 2.97, 3, near)

  const west = new Wall(w.b, ...point(w, 153.44, -10.86), ...point(w, 153.44, -44.1))
  const x = 16.62
  windows(west, 2.04, 31.2, 138.7, 3.51, 11, near)
  for (const l of [2.04, 20.6]) windows(west, l, l + 10.59, 134.39, 3.14, 4, near)
  west.ledge(coping, x, 142.68, 32.1, 0.19, 1.41, 0.56)
  west.ledge(coping, x, 137.18, 7.89, 0.21, 2.69, 1.26)
  const floor = 133.57
  doors(west, x, floor, 3)
  landing(west, 0, west.len, 3.02, floor, access)
  portalSteps(panel(west, x - 2.78, x + 2.78, 3.02), floor, 4.46, near, access, [0, 2.78, 5.56])
  for (const start of [0, x + 2.78]) {
    const span = x - 2.78
    if (near) railing(west, start + span / 2, floor, span, 2.98)
    for (let i = 0; near && i < 8; i++) shrub(west, start + 1.35 + i * 1.54, 4.3, 1.4 + i % 3 * 0.4)
  }
}

function auditorium(s: Site) {
  const { w, lot, parts, near } = s
  shell(w.b, parts, lot.p, 127, 137.03, red)
  // The high central roof stops short of the service corridor. A separate
  // classroom bar follows the slight angle of the original south wall.
  mass(s, 4.23, 29.7, -76.34, -25.74, 148.32, stucco, 137)
  mass(s, 0, 35.31, -6.4, 0, 141.29)
  mass(s, 35.31, 45.17, -7.7, 11.42, 142.97)
  const wing = new Wall(w.b, ...lot.p[9], ...lot.p[10])
  mass({ ...s, w: wing }, 0, wing.len, -15.14, 0, 143.68, red, 137)
  for (const y of [134.6, 138.95]) windows(wing, 1.98, wing.len - 2.01, y, 3.1, 18, near)
  for (const y of [134.49, 138.42]) windows(w, 2, 33.2, y, 2.65, 14, near)
  const connector = panel(w, 35.31, 45.17, 11.42)
  for (const y of [134.11, 138.45]) windows(connector, 0.85, 9, y, 3.25, 3, near)
  connector.ledge(coping, 4.95, 142.37, 10.05, 0.16, 1.05, 0.48)
  doors(connector, 5.07, 130.36)
}

// Main classroom block and gym. The long projections in the original
// footprint include the outer ledges and landscaping below the windows.
function school(s: Site, access?: CampusAccess) {
  const { w, near } = s
  // Canopy clusters at 6–12 m from the wall in the lidar. Keep the
  // approach clear in front of the recessed center doors.
  garden(s, w, [
    [9, 8, 16.4], [17, 8.4, 13.2], [24, 8.1, 11.6], [33, 8.5, 11.8], [42, 8, 16],
    [71, 8.4, 13.3], [80, 8.1, 17.2], [88, 8.5, 15.9], [97, 8, 14.8], [106, 8, 13.2],
    [116, 8.5, 11.9], [138, 9.1, 8.6], [147, 9.2, 10.9], [154, 9.3, 7.5], [175, 9.3, 10.1],
  ], access)
  mass(s, 0, 116, -22.32, 0, 147.62)
  mass(s, 48.35, 67.92, -23.64, 1, 150.52)
  for (const a of [5.78, 67.92]) {
    const b = a + 42.13
    mass(s, a, b, 0, 1.1, 147.62)
    const front = panel(w, a, b, 1.1)
    const back = panel(w, b, a, -22.32)
    for (const y of [130.85, 135.12, 139.36, 143.61]) {
      for (const face of [front, back]) {
        for (let j = 0; j < 3; j++) {
          const start = 0.95 + j * 13.65
          if (y > 131) face.face('flat', stucco, start - 0.47, y - 0.09, 13.58, 3.21, 0.022)
          windows(face, start, start + 12.65, y, 3.07, 6, near)
        }
      }
    }
    for (const y of [134.47, 147.26]) front.ledge(coping, 21.06, y, 42.21, 0.21, 1.52, 0.6)
  }
  doors(w, 2.71, 131.22)
  portalSteps(panel(w, 1.45, 3.97, 0.14), 131.22, 1.56, near, access)
  for (const y of [135.42, 139.72, 144.01]) windows(w, 1.59, 3.82, y, 2.16, 1, near)
  const hall = panel(w, 48.35, 67.92, 1)
  for (const y of [135.1, 139.36, 143.62]) windows(hall, 2.03, 17.53, y, 3.07, 7, near)
  hall.ledge(coping, 9.78, 134.31, 10.9, 0.25, 2.03, 1)
  doors(hall, 9.78, 130.56, 3)
  portalSteps(panel(hall, 6.56, 13, 0.16), 130.56, 2.65, near, access)
  mass(s, 116, 127.3, -16.7, -6.4, 133.68)
  mass(s, 127.3, 185.93, -24.04, 0.8, 139.22)
  mass(s, 133.04, 177.04, -28.4, -24.04, 135.07, stucco)
  mass(s, 133.04, 177.04, 0.8, 5.81, 135.07, stucco)
  const gym = panel(w, 133.04, 177.04, 5.81)
  gym.ledge(coping, 22, 134.94, 44.8, 0.25, 1.6, 0.71)
  for (const y of [126.04, 130.58]) windows(gym, 1.16, 42.84, y, 3.14, 18, near)
  windows(panel(w, 133, 177, 0.8), 1, 43, 135.91, 1.78, 18, near)
  w.ledge(coping, 156.6, 139.07, 60, 0.28, 1.98, 1.53)
  const south = new Wall(w.b, ...point(w, 185.93, 0.8), ...point(w, 185.93, -24.04))
  south.ledge(coping, 12.4, 139.06, 25.73, 0.28, 1.48, 0.55)
  windows(south, 1.6, 23.2, 131.15, 3.12, 10, near)
  doors(south, 12.4, 124.18, 2)
  portalSteps(panel(south, 10.12, 14.68, 0.15), 124.18, 2.7, near, access)
}

const sites = new Map<string, [number, number, (s: Site, access?: CampusAccess) => void]>([
  ['0002404', [0, 1, stand]],
  ['0014105', [7, 0, stand]],
  ['0000228', [0, 1, north]],
  ['0000469', [0, 1, auditorium]],
  ['0000231', [1, 2, school]],
])

export function lincolnHigh(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[], access?: CampusAccess) {
  const spec = sites.get(lot.id)
  if (!spec || measuredHeight(lot) === undefined) return
  const [a, c, build] = spec
  const w = new Wall(b, ...lot.p[a], ...lot.p[c])
  const s: Site = { w, lot, near, parts: [], owned }
  build(s, access)
  recordProfile(lot, s.parts)
  return build === stand && access ? [] : s.parts
}
