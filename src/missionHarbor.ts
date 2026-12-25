import type { HarborTide } from './harborTide'
import * as T from 'three'
import { Batch, Wall, type Building, type Point, type Elevation } from './geometry'
import type { Walker } from './physics'

// Dock coordinates in meters, increasing northeast along the float and
// southeast toward the bank. Keep the dock independent of the tidal bed.
const dx = 0.81730041,
  dz = -0.5762118
const deck = 1.05,
  timber = 0xb99670,
  trim = 0xf4edde,
  steel = 0x44525a
const startU = -162,
  endU = 187
const ramps = [
  [-84, 14],
  [25, 19],
  [119, 25],
] as const
const point = (u: number, v: number): Point => [800 + dx * u - dz * v, 2379 + dz * u + dx * v]

export function harborDeck(x: number, z: number, ground: Pick<Elevation, 'at'>, level = 0) {
  const surface = deck + level
  if (x < 660 || x > 960 || z < 2260 || z > 2490) return
  const u = (x - 800) * dx + (z - 2379) * dz,
    v = (z - 2379) * dx - (x - 800) * dz
  if (v >= 0 && v <= 2.4 && u >= startU && u <= endU) return surface
  for (const [at, end] of ramps) {
    if (Math.abs(u - at) <= 1 && v > 2.4 && v <= end)
      return surface + ((ground.at(...point(at, end)) - surface) * (v - 2.4)) / (end - 2.4)
  }
}

export function harborPier(b: Batch, walker: Walker, tide: HarborTide, scene: T.Scene) {
  const w = new Wall(b, 800, 2379, 800 + dx, 2379 + dz)
  const centerU = (startU + endU) / 2
  w.ledge(timber, centerU, deck - 0.12, endU - startU, 0.24, 2.4, 1.2)
  const platform = walker.box(...w.pt(centerU, deck - 0.12, 1.2), endU - startU, 0.24, 2.4, w.yaw)
  const center = platform.translation()
  tide.follow((level) => platform.setTranslation({ ...center, y: deck - 0.12 + level }))
  for (let u = -160; u < endU; u += 5) {
    w.ledge(0x554d44, u, 0.35, 4.76, 1.02, 2, 1.2)
    w.ledge(0x72533b, u, deck + 0.005, 0.035, 0.015, 2.4, 1.2)
    if (ramps.some(([at]) => Math.abs(u - at) < 1.6)) continue
    const [x, z] = point(u, 2.38)
    b.post(steel, x, -0.4, z, 2.45, 0.24)
    b.post(trim, x, 1.94, z, 0.15, 0.26)
    if (u % 10 === 0) w.ledge(steel, u, 1.64, 0.36, 0.37, 0.27, 2.36)
  }
  for (const [u, end] of ramps) {
    const start = point(u, 2.4),
      finish = point(u, end)
    const ramp = new Batch(b.terrain, b.materials)
    const gangway = new Wall(ramp, ...start, ...finish)
    const rise = b.at(...finish) - deck,
      pitch = Math.atan2(rise, gangway.len)
    const q = new T.Quaternion()
      .setFromAxisAngle(new T.Vector3(0, 1, 0), gangway.yaw)
      .multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), pitch))
    const center = gangway.pt(gangway.len / 2, deck + rise / 2 - 0.1 / Math.cos(pitch))
    const length = Math.hypot(gangway.len, rise) + 0.13
    ramp.solid('box', 0x91968e, ...center, length, 0.2, 2, 0, 'matte', q)
    const floor = walker.box(...center, length, 0.2, 2, q)
    const yaw = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), gangway.yaw)
    const axis = new T.Vector3(0, 0, 1)
    tide.follow((level) => {
      const angle = Math.atan2(rise - level, gangway.len)
      floor.setTranslation({ x: center[0], y: deck + (level + rise) / 2 - 0.1 / Math.cos(angle), z: center[2] })
      floor.setRotation(q.setFromAxisAngle(axis, angle).premultiply(yaw))
      floor.setHalfExtents({ x: (Math.hypot(gangway.len, rise - level) + 0.13) / 2, y: 0.1, z: 1 })
    })
    for (const side of [-0.96, 0.96]) {
      const n = Math.ceil(gangway.len / 2.1)
      for (let j = 0; j <= n; j++) {
        const t = j / n
        gangway.ledge(steel, t * gangway.len, deck + rise * t + 0.49, 0.075, 1.05, 0.075, side)
      }
      for (const h of [0.52, 1.02])
        ramp.rod(steel, gangway.pt(0, deck + h, side), gangway.pt(gangway.len, deck + rise + h, side), 0.075)
    }
    tide.gangway(scene, ramp, finish, start)
  }
}

// First east coordinate and vertex count guard the original footprints.
// Roof elevation and rise follow the 2023 USGS cross sections where available.
// The western four are parallel to the dock. The others face end-on.
const homes: Record<string, [number, number, number, number, number, number, number?]> = {
  // x, vertices, ridge, rise, siding, roof, upper setback at the float
  '0129647': [677.77, 4, 8.1, 4.45, 0xe7e2d9, 0x757e89],
  '0155199': [692.83, 6, 7.51, 0.08, 0xb4c3c9, 0xc1c4ce, 1.45],
  '0142412': [703.59, 8, 6.43, 0.13, 0xe6ebe6, 0xabb0b8, 2.12],
  '0146477': [716.91, 4, 5.92, 0.35, 0x8c9c98, 0xafbdc7],
  '0159297': [735.7, 4, 6.27, 0, 0xd4d8d3, 0xbbbbc1],
  '0159141': [744.02, 4, 5.21, 0, 0x809eaf, 0xc8cad3],
  '0162772': [752.8, 4, 5.32, 0, 0xf5f2e9, 0xb6b9c1],
  '0158874': [769.24, 4, 4.88, 1.23, 0xa76f56, 0xa0a7af],
  '0156429': [780.15, 4, 6.95, 0.75, 0xe9ece9, 0x97b9c6],
  '0160344': [787.89, 4, 6.44, 0, 0xcad3ca, 0xb5c0c8, 3.25],
  '0163449': [805.75, 4, 5.87, 0.09, 0x617f8a, 0x99a1ab, 1.15],
  // A small vessel is visible in the older imagery. The scan shows only
  // water at this berth, so its cabin and height are an approximation.
  '0161770': [820.94, 4, 3.98, 0.12, 0xf1f0ea, 0xb7bbc6],
  '0159046': [844.87, 7, 6.43, 0.02, 0xa7bfc9, 0xb5bcc3],
  '0160348': [866.28, 4, 5.9, 0.78, 0xe0d5bd, 0xc9cdd3],
  '0143863': [883.82, 6, 7.22, 0.83, 0xdee5e4, 0xb0b9c4],
  '0160385': [889.26, 4, 7.74, 0.52, 0x778c9a, 0x999ba1],
  '0159168': [898.39, 4, 7.48, 0.48, 0xdad0bb, 0xc7ccd1],
  '0121829': [905.78, 4, 6.78, 1.39, 0xf4e6d8, 0xaf8585],
  '0135659': [914.27, 4, 7.1, 0.04, 0xd7e3e3, 0x8e98a0, 2.2],
  '0152363': [924.96, 4, 6.5, 0.15, 0x7993aa, 0xa5aaaf, 4.9],
}

function openings(w: Wall, y: number, height: number, entry: boolean, near: boolean) {
  // Keep the door centered behind the gap in the rail.
  const count = entry ? 2 * Math.max(1, Math.floor(w.len / 5)) + 1 : Math.max(2, Math.round(w.len / 2.52)),
    pitch = w.len / count
  for (let i = 0; i < count; i++) {
    const door = entry && i === Math.floor(count / 2)
    if (w.len > 8 && !entry && i === 1 && y === deck) continue
    const x = pitch * (i + 0.5),
      width = door ? 0.92 : Math.min(1.66, pitch * (y === deck ? 0.54 : 0.68))
    const bottom = y + (door ? 0.02 : Math.min(1.08, height * 0.32)),
      h = door ? Math.min(2.12, height * 0.88) : Math.min(1.38, height * 0.53)
    w.face('flat', trim, x - width / 2 - 0.07, bottom - 0.05, width + 0.14, h + 0.12, 0.025)
    w.face('flat', door ? 0x704734 : 0x2d4751, x - width / 2, bottom, width, h, 0.045)
    if (!near) continue
    if (door) w.face('flat', 0x243b44, x - 0.32, bottom + h * 0.41, 0.64, h * 0.51, 0.06)
    else {
      w.face('flat', trim, x - 0.023, bottom, 0.046, h, 0.06)
      w.face('flat', 0x52717b, x - width / 2, bottom + h * 0.7, width, h * 0.3, 0.056)
      w.face('flat', trim, x - width / 2, bottom + h * 0.7, width, 0.04, 0.06)
      w.ledge(trim, x, bottom - 0.05, width + 0.22, 0.09, 0.15, 0.05)
    }
    w.ledge(trim, x, bottom + h + 0.085, width + 0.26, 0.08, 0.19, 0.06)
  }
}

function rail(w: Wall, y: number, length: number, v: number, gap: boolean) {
  for (const s of [-1, 1]) {
    const from = gap ? 0.64 : 0,
      to = length / 2
    for (const h of [0.46, 0.93]) w.ledge(trim, (s * (from + to)) / 2, y + h, to - from, 0.045, 0.045, v)
    const n = Math.ceil((to - from) / 1.38)
    for (let i = 0; i <= n; i++)
      w.ledge(steel, s * (from + ((to - from) * i) / n), y + 0.47, 0.048, 0.94, 0.048, v)
  }
}

export function isFloatingHome(lot: Building) {
  const spec = homes[lot.id]
  return !!spec && spec[0] === lot.p[0]?.[0] && spec[1] === lot.p.length
}

export function floatingHome(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot,
    spec = homes[id]
  if (!spec || spec[0] !== p[0]?.[0] || spec[1] !== p.length) return
  const [, , peak, rise, wall, roof, setback = 0] = spec
  const us = p.map(([x, z]) => (x - 800) * dx + (z - 2379) * dz)
  const vs = p.map(([x, z]) => (z - 2379) * dx - (x - 800) * dz)
  const left = Math.min(...us),
    right = Math.max(...us),
    rear = Math.min(...vs),
    front = Math.max(...vs)
  const u = (left + right) / 2,
    width = right - left,
    half = width / 2
  const w = new Wall(b, ...point(u, 0), ...point(u + 1, 0))
  const eave = peak - rise,
    two = eave > 5.48
  const mid = two ? Math.min(4.08, (deck + eave) / 2) : eave
  const cabin = id === '0161770'
  const back = rear + (cabin ? 1.25 : 0),
    edge = front - (cabin ? 1.35 : 0)
  const bottom = rear - 0.63
  // A dark hull, rubbing strip and timber platform reach the dock at v=0.
  w.ledge(cabin ? 0x263e55 : 0x414748, 0, 0.28, width + 0.65, 1.22, -bottom, bottom / 2)
  w.ledge(0x20282a, 0, 0.8, width + 0.83, 0.19, -bottom + 0.12, bottom / 2)
  w.ledge(timber, 0, 0.97, width + 0.84, 0.16, -bottom + 0.08, bottom / 2)
  function floor(y: number, top: number, face: number, entry: boolean) {
    const height = top - y
    w.ledge(wall, 0, y + height / 2, width, height, face - back, (face + back) / 2)
    const a = point(u - half, face),
      c = point(u + half, face)
    const d = point(u + half, back),
      e = point(u - half, back)
    openings(new Wall(b, ...a, ...c), y, height, entry, near)
    openings(new Wall(b, ...d, ...e), y, height, false, near)
    openings(new Wall(b, ...c, ...d), y, height, false, near)
    openings(new Wall(b, ...e, ...a), y, height, false, near)
  }
  floor(deck, mid, edge, true)
  const face = edge - setback
  if (two) {
    w.ledge(trim, 0, mid, width + 0.22, 0.15, edge - back + 0.21, (edge + back) / 2)
    floor(mid, eave, face, !!setback)
    if (near && setback) {
      rail(w, mid + 0.08, width, edge, false)
      for (const side of [-half, half])
        w.ledge(trim, side, mid + 1, 0.055, 0.055, setback, edge - setback / 2)
    }
  }
  const r = half + 0.16,
    v0 = back - 0.19,
    v1 = face + 0.19
  if (rise < 0.18) {
    w.ledge(roof, 0, peak - 0.065, 2 * r, 0.13, v1 - v0, (v1 + v0) / 2)
    w.ledge(trim, 0, peak - 0.16, 2 * r - 0.08, 0.1, v1 - v0 - 0.04, (v1 + v0) / 2)
  } else {
    for (const s of [-1, 1]) {
      const [a, c] = s === 1 ? [v0, v1] : [v1, v0]
      b.triangle('flat', wall, w.pt(-s * half, eave, a), w.pt(0, peak, a), w.pt(s * half, eave, a))
      b.quad('flat', roof, w.pt(0, peak, a), w.pt(0, peak, c), w.pt(s * r, eave, c), w.pt(s * r, eave, a))
      w.ledge(trim, s * r, eave, rise > 0.6 ? 0.12 : 0.08, 0.15, v1 - v0, (v0 + v1) / 2)
      for (const v of [v0, v1]) b.rod(trim, w.pt(s * r, eave, v), w.pt(0, peak, v), 0.1)
    }
    if (id === '0129647') {
      w.ledge(0x283946, 0, 5.51, 4.1, 1.93, 0.1, v1)
      w.ledge(0x283946, 0, 5.51, 4.1, 1.93, 0.1, v0)
    }
  }
  if (near) {
    rail(w, deck, width + 0.6, -0.1, true)
    rail(w, deck, width + 0.6, bottom + 0.08, false)
    for (let x = -half + 0.21; x < half; x += 2.4) {
      w.ledge(steel, x, 0.51, 0.24, 0.77, 0.17, bottom - 0.08)
    }
    for (const s of [-1, 1]) {
      w.ledge(trim, s * (half + 0.31), deck + 0.93, 0.05, 0.05, -edge, -0.5 * edge)
      w.ledge(trim, s * (half + 0.31), deck + 0.93, 0.05, 0.05, back - bottom, (back + bottom) / 2)
      for (const v of [edge, back]) w.ledge(steel, s * (half + 0.31), deck + 0.47, 0.055, 0.94, 0.055, v)
      for (const v of [edge - 0.05, back + 0.05])
        w.ledge(trim, s * half, (eave + deck) / 2, 0.08, eave - deck, 0.1, v)
      b.rod(steel, w.pt(s * (half + 0.18), deck + 0.08, -0.38), w.pt(s * (half + 0.41), 0.36, 0.03), 0.05)
    }
    if (cabin) {
      w.ledge(trim, 0, peak + 1, 0.065, 2, 0.065, back + 0.65)
      w.ledge(steel, 0, peak + 1.57, 1.28, 0.07, 0.07, back + 0.65)
    }
  }
  return [{ p, base: 0, top: peak }]
}
