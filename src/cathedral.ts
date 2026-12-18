import { Quaternion, Vector3 } from 'three'
import { Batch, type Building, type V } from './geometry'
import type { Walker } from './physics'
import { rectangle } from './skylineSite'

// OSM 7814696 (nave and annex) and 7814688 (pedestrian deck).
// Use the plaza as the vertical datum, independent of the sloping parking lot.
export const cathedral = { x: -1546.3, z: 631, base: 66.45 }
const stone = 0xd7cfc1,
  cream = 0xefe7d8,
  lintel = 0xb0a99e,
  glass = 0x34444f,
  bronze = 0x594737
const terraces = [
  [0, 0, 77.6, 77.6],
  [0, -67.3, 40, 57],
  [-49.65, 0, 21.7, 17.5],
  [49.4, 0, 21.2, 17.5],
]
const stairs = [
  { side: -1, edge: 66, bottom: 63.95, run: 5.5, count: 16 },
  { side: 1, edge: 70, bottom: 63.2, run: 10, count: 22 },
]
export function cathedralFloor(x: number, z: number) {
  x -= cathedral.x
  z -= cathedral.z
  if (Math.abs(x) > 71 || z < -96 || z > 39) return
  for (const [a, b, w, d] of terraces)
    if (Math.abs(x - a) <= w / 2 && Math.abs(z - b) <= d / 2) return cathedral.base
  if (Math.abs(z) > 8.75) return
  for (const { side, edge, bottom, run } of stairs) {
    const depth = edge - side * x
    if (depth >= 0 && depth <= run) return bottom + ((cathedral.base - bottom) * depth) / run
  }
}
export function cathedralColliders(player: Walker) {
  const { x, z, base } = cathedral
  for (const [a, b, w, d] of terraces) player.box(x + a, base - 0.36, z + b, w, 0.72, d)
  for (const { side, edge, bottom, run } of stairs) {
    const angle = -side * Math.atan2(base - bottom, run)
    player.box(
      x + side * (edge - run / 2) + Math.sin(angle),
      (base + bottom) / 2 - Math.cos(angle),
      z,
      Math.hypot(run, base - bottom),
      2,
      17.5,
      new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), angle),
    )
  }
  for (const s of [-1, 1]) player.box(x + s * 19.7, base + 0.48, z - 67.3, 0.5, 0.96, 57)
}

function forecourt(b: Batch) {
  for (const [a, z, w, d] of terraces) b.box(0xc1b5a3, a, -0.37, z, w, 0.74, d)
  for (const { side, edge, bottom, run, count } of stairs)
    for (let i = 0; i < count; i++) {
      const h = cathedral.base - bottom
      b.box(
        stone,
        side * (edge - (run * (i + 0.5)) / count),
        -h * (1 - (i + 1) / count) - 1,
        0,
        run / count,
        2,
        17.5,
      )
    }
  // The square paving pattern stops at the three doorways.
  for (let i = 0; i < 9; i++)
    for (let j = -1; j <= 1; j++) {
      const z = -92 + i * 5.9,
        x = j * 5.9
      b.box(0x995f49, x, 0.013, z, 5.35, 0.026, 5.35)
      b.box(0xc7ae90, x, 0.032, z, 3.35, 0.02, 3.35, Math.PI / 4)
    }
  for (const s of [-1, 1]) {
    b.box(lintel, 19.7 * s, 0.47, -67.3, 0.5, 0.94, 57)
    b.box(stone, 19.7 * s, 0.98, -67.3, 0.58, 0.1, 57)
    for (let j = 0; j < 5; j++) {
      const z = -44 - j * 10.5
      b.box(lintel, 17 * s, -3.5, z, 1.3, 6.5, 1.3)
      b.post(0x48433b, 12 * s, 0, z, 3.5, 0.13)
      for (const dx of [-0.48, 0, 0.48]) {
        b.rod(bronze, [s * 12, 2.86, z], [s * 12 + dx, 3.58, z], 0.086)
        b.solid('ball', 0xf7e9c2, s * 12 + dx, 3.77, z, 0.47, 0.59, 0.47)
      }
    }
    for (const u of [-43, -56]) for (const v of [-7, 7]) b.box(lintel, u * s, -4, v, 1.2, 7.5, 1.2)
  }
}
function facade(b: Batch, yaw: number) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  function box(color: number, u: number, h: number, r: number, w: number, height: number, depth: number) {
    b.box(color, u * c - r * s, h, -u * s - r * c, w, height, depth, yaw)
  }
  box(glass, 0, 6, 35.3, 70.8, 12, 0.32)
  for (const sign of [-1, 1]) {
    for (let j = 0; j < 6; j++) box(0x252a2a, sign * (22 + j * 2.67), 6, 35.6, 0.2, 12, 0.31)
    box(lintel, sign * 14.3, 6, 35.7, 16, 12, 0.7)
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 6; j++)
        box((i + j) % 4 ? stone : 0xd1c9bb, sign * (8 + i * 3.16), 1 + j * 2, 36.05, 3.12, 1.96, 0.21)
    for (const t of [6.35, 18.75, 22.15]) box(cream, sign * t, 6, 36.18, 0.56, 12, 1.13)
  }
  box(bronze, 0, 6, 35.61, 12, 12, 0.27)
  box(0x322e2a, 0, 7.9, 35.79, 11.6, 7.66, 0.22)
  for (let i = -4; i <= 4; i++) {
    box(i % 2 ? 0x69533d : 0x47382b, i * 1.31, 1.92, 35.82, 1.23, 3.78, 0.26)
    box(0xb58b4c, i * 1.31 + 0.42, 1.36, 36.02, 0.062, 1.2, 0.12)
    box(0x876540, i * 1.29, 7.4, 35.95, 0.35, 4.6 - Math.abs(i) * 0.6, 0.24)
  }
}

// Eight ruled patches. Each half of a square eave sweeps into one edge
// of a cross arm. The two halves at each corner share their diagonal seam.
function roof(b: Batch) {
  const rise = 60.96,
    eave = 13.6,
    gold = 0xc69c4f
  b.box(stone, 0, 12.6, 0, 78.5, 1.46, 78.5)
  b.box(cream, 0, 13.45, 0, 78.9, 0.3, 78.9)
  const tile = [0xece7dd, 0xeae5db, 0xe9e4d9, 0xede8df]
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      for (const swap of [false, true]) {
        function pt(u: number, t: number): V {
          const x = 1 + 30.4 * u * (1 - t)
          const z = 31.4 * (1 - t) + (20.3 - 19.3 * u) * t
          return [sx * (swap ? z : x), eave + t * (rise - eave), sz * (swap ? x : z)]
        }
        for (let i = 0; i < 16; i++)
          for (let j = 0; j < 26; j++) {
            const a = i / 16,
              c = (i + 1) / 16,
              d = j / 26,
              f = (j + 1) / 26
            b.quad('flat', tile[(i * 3 + j) % 4], pt(a, d), pt(c, d), pt(c, f), pt(a, f))
          }
      }
  for (const s of [-1, 1]) {
    for (const swap of [false, true]) {
      const pt = (u: number, t: number): V => {
        const r = s * (31.4 - 11.1 * t)
        return swap ? [r, eave + t * (rise - eave), u] : [u, eave + t * (rise - eave), r]
      }
      b.quad('flat', 0x232f42, pt(-1, 0), pt(1, 0), pt(1, 1), pt(-1, 1))
      for (const u of [-1, 1]) b.rod(cream, pt(u, 0), pt(u, 1), 0.35, 'matte', 'box')
      for (let j = 1; j < 25; j++) b.rod(0x695947, pt(-1, j / 25), pt(1, j / 25), 0.09)
    }
    const yaw = s === 1 ? 0 : Math.PI / 2
    b.box(glass, 0, rise - 0.18, 0, 40.6, 0.36, 2, yaw)
    for (const v of [-1, 1]) b.box(cream, v * Math.sin(yaw), rise, v * Math.cos(yaw), 40.6, 0.38, 0.44, yaw)
  }
  b.box(gold, 0, rise + 8.38, 0, 0.7, 16.76, 0.7)
  b.box(gold, 0, rise + 11.25, 0, 9.5, 0.69, 0.69)
}

export function buildCathedral(b: Batch, lots: Building[]) {
  const { x, z, base } = cathedral
  forecourt(b)
  b.box(lintel, 0, -6, 0, 71, 12, 71)
  for (let i = 0; i < 4; i++) facade(b, (i * Math.PI) / 2)
  roof(b)
  lots.push({ id: 'central-cathedral', p: rectangle(x, z, 71.2, 71.2), base: base - 12, top: base + 13.6 })
  // Low rear wing around open courts, stepping down towards Cleary Court.
  function wing(u: number, v: number, w: number, d: number) {
    b.box(0xb9ad9b, u, -8.2, v, w, 9.5, d)
    b.box(stone, u, -3.35, v, w + 0.4, 0.36, d + 0.4)
    b.box(0x948d84, u, -3.17, v, w - 0.7, 0.1, d - 0.7)
    lots.push({
      id: 'central-annex-' + u + '-' + v,
      p: rectangle(x + u, z + v, w, d),
      base: 53,
      top: base - 3.12,
    })
  }
  wing(0, 80, 106, 12)
  wing(0, 49, 29, 30)
  wing(0, 69, 70, 10)
  for (const s of [-1, 1]) {
    wing(s * 30, 49, 16, 30)
    wing(s * 50, 62, 6, 24)
    wing(s * 42.5, 54, 9, 8)
    for (let j = 0; j < 15; j++) b.box(glass, s * (2 + j * 3.48), -6, 86.1, 2.27, 3, 0.2)
  }
}
