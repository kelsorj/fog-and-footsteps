import { Batch, Wall, type Point, type V, white } from './geometry'
import { Quaternion, Vector3 } from 'three'
import type { Walker } from './physics'
import { lettering } from './waterfrontGeometry'

const limestone = 0xd3cab6,
  ashlar = 0xb2ad9f,
  light = 0xefe3c9,
  bronze = 0x39494b,
  slate = 0x566b73,
  gilt = 0xd4a350

// Local x points toward Civic Center Plaza, local z toward Grove Street.
// Heights follow City Hall's mapped building parts, with the tip at 307 ft 6 in.
export const cityHall = { x: -1098, z: 1260, base: 19.4, height: 93.73 }
// Match the stair runs to the different sidewalk elevations at Polk and Van Ness.
// Use continuous ramps for the character controller so a tread never catches a foot.
const stairs = [1, -1].map((side) => ({
  side,
  bottom: side === 1 ? 19.54 : 19.89,
  top: cityHall.base + 3.75,
}))
const run = 7,
  edge = 56
export function hallStepHeight(x: number, z: number) {
  if (Math.abs(z - cityHall.z) > 15) return
  const dx = x - cityHall.x
  const depth = edge - Math.abs(dx)
  if (depth < 0 || depth > run) return
  const { bottom, top } = stairs[dx > 0 ? 0 : 1]
  return bottom + ((top - bottom) * depth) / run
}
export function hallColliders(player: Walker) {
  for (const { side, bottom, top } of stairs) {
    const angle = -side * Math.atan2(top - bottom, run)
    const rotation = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), angle)
    player.box(
      cityHall.x + side * (edge - run / 2) + 2 * Math.sin(angle),
      (top + bottom) / 2 - 2 * Math.cos(angle),
      cityHall.z,
      Math.hypot(run, top - bottom),
      4,
      30,
      rotation,
    )
  }
}

function dome(b: Batch) {
  const at = (i: number, r: number, h: number): V => [
    r * Math.cos((i * Math.PI) / 32),
    h,
    r * Math.sin((i * Math.PI) / 32),
  ]
  function shell(color: number, ...levels: Point[]) {
    for (let j = 1; j < levels.length; j++)
      for (let i = 0; i < 64; i++) {
        b.quad(
          'flat',
          color,
          at(i, ...levels[j - 1]),
          at(i, ...levels[j]),
          at(i + 1, ...levels[j]),
          at(i + 1, ...levels[j - 1]),
        )
      }
  }
  function band(color: number, r: number, h: number, thick: number) {
    shell(color, [r - 1.45, h - 0.35], [r, h], [r, h + thick], [r - 1.5, h + thick + 0.16])
  }
  b.box(ashlar, 0, 34, 0, 39.5, 10, 39.5)
  for (const y of [32, 37, 38.7]) b.box(light, 0, y, 0, 40.3, 0.58, 40.3)
  shell(limestone, [19.4, 39], [17.1, 41], [16.5, 44], [14.8, 46], [14.8, 55], [14, 58], [13.5, 60])
  for (const h of [40, 43, 45, 55.5, 56.75, 59.8])
    band(h === 56.75 ? gilt : light, h < 46 ? 17.9 : h < 58 ? 16.4 : 14.9, h, 0.51)
  for (let j = 0; j < 32; j++) {
    const angle = (j * Math.PI) / 16
    b.box(bronze, ...at(j * 2, 14.8, 50.35), 0.18, 6.9, 1.57, -angle)
    b.box(gilt, ...at(j * 2, 14.92, 51.7), 0.08, 0.14, 1.65, -angle)
    const [x, , z] = at(2 * j + 1, 15.5, 0)
    b.post(light, x, 45.4, z, 10.1, 1.12)
    b.post(ashlar, x, 45.6, z, 0.7, 1.55)
    b.post(light, x, 54.5, z, 0.78, 1.64)
    if (j % 2 === 0) b.solid('ball', gilt, ...at(j * 2, 14.7, 58.4), 0.89, 1.4, 0.89)
  }
  const cap: Point[] = [
    [14.23, 60],
    [13.85, 63.4],
    [13, 66.7],
    [11.52, 69.8],
    [9.3, 72.5],
    [6.6, 74.42],
    [4.6, 75.4],
    [3.2, 76],
  ]
  shell(slate, ...cap)
  for (let i = 0; i < 64; i += 2) {
    for (let j = 1; j < cap.length; j++) {
      const a = cap[j - 1],
        d = cap[j]
      b.rod(i % 4 === 0 ? gilt : bronze, at(i, a[0] + 0.12, a[1]), at(i, d[0] + 0.12, d[1]), 0.25)
    }
    if (!(i % 4)) {
      b.solid('ball', gilt, ...at(i, 14.15, 62.1), 1.74, 2.5, 1.74)
      b.solid('ball', bronze, ...at(i, 14.44, 62.1), 1.42, 2.08, 1.42)
    }
  }
  shell(bronze, [5.4, 75], [4, 77], [3.8, 80], [2.4, 81], [1.6, 85], [1.5, 88], [0, 91.4])
  for (const h of [75.4, 77.6, 80.3, 81.2, 87.6, 88.3]) band(gilt, h < 81 ? 4.6 : 2.47, h, 0.31)
  for (let i = 0; i < 8; i++) {
    const [x, , z] = at(i * 8, 2, 0)
    b.post(gilt, x, 81, z, 6.8, 0.46)
    b.solid('ball', gilt, ...at(i * 8, 3.95, 79), 0.64, 1.24, 0.64)
  }
  b.solid('ball', gilt, 0, 90.6, 0, 1.55, 1.55, 1.55)
  b.post(gilt, 0, 90.9, 0, 2.83, 0.32)
}

function facade(w: Wall, n: number, entry = false) {
  const width = w.len / n
  for (const [y, h, d, c] of [
    [2, 1, 0.8, ashlar],
    [6.8, 0.65, 1, light],
    [7.55, 0.24, 1.25, light],
    [22.3, 0.6, 1, ashlar],
    [23.2, 0.72, 1.57, light],
    [27.38, 0.44, 1.4, light],
    [28, 0.56, 2.12, light],
    [29.9, 0.52, 0.78, ashlar],
  ])
    w.ledge(c, w.len / 2, y, w.len + 0.2, h, d)
  for (let i = 0; i < n; i++) {
    const u = width * (i + 0.5)
    if (entry && Math.abs(u - w.len / 2) < 15) continue
    w.ledge(ashlar, u - width / 2, 15, 0.62, 14.4, 0.58)
    for (const [h, height] of [
      [2.5, 3.3],
      [8.24, 5.62],
      [14.7, 3.05],
      [18.65, 2.95],
      [24.4, 2.33],
    ]) {
      const span = width * 0.56
      w.face('flat', bronze, u - span / 2, h, span, height, 0.07)
      w.ledge(0x847c67, u, h + height / 2, 0.11, height, 0.08, 0.15)
      w.ledge(0xc3b9a1, u, h + height * 0.71, span, 0.11, 0.08, 0.15)
      w.ledge(light, u, h - 0.04, span + 0.43, 0.23, 0.64)
    }
    w.ledge(light, u, 14.13, width * 0.7, 0.34, 0.8)
    if (i % 3 === 1) w.ledge(ashlar, u, 29.24, width * 0.73, 1.27, 0.5)
  }
}

export function buildHall(b: Batch) {
  // Perimeter galleries and two internal light courts.
  for (const s of [-1, 1]) {
    b.box(limestone, 32 * s, 13, 0, 24, 34, 126)
    b.box(limestone, 0, 13, 50 * s, 40, 34, 26)
    b.box(0x827f75, 32 * s, 30, 0, 23, 0.24, 125)
    b.box(0x827f75, 0, 30, 50 * s, 40, 0.24, 25)
    b.box(0x8a999d, 0, 18, 28.5 * s, 40, 0.68, 17)
    const front = new Wall(b, 44 * s, 63 * s, 44 * s, -63 * s)
    facade(front, 32, true)
    facade(new Wall(b, -44 * s, 63 * s, 44 * s, 63 * s), 22)
    for (const dz of [-1, 1]) {
      b.box(ashlar, s * 43, 14, dz * 56, 3, 32, 13.8)
      for (const offset of [-6, -2, 2, 6]) {
        b.post(light, 45 * s, 7, dz * 56 + offset, 16.2, 1.22)
        b.post(ashlar, 45 * s, 21.56, dz * 56 + offset, 0.84, 1.62)
      }
      b.box(light, s * 44, 23.2, dz * 56, 4, 0.88, 15)
      b.box(ashlar, s * 44, 28.6, dz * 56, 4, 1.18, 15)
    }
    const { bottom, top } = stairs[s === 1 ? 0 : 1]
    for (let i = 0; i < 20; i++) {
      const depth = edge - 44 - (i * run) / 20
      const rise = bottom - cityHall.base + ((i + 1) * (top - bottom)) / 20
      front.ledge(ashlar, 63, rise - 2.5, 30, 5, depth, depth / 2)
    }
    front.ledge(ashlar, 63, 2.15, 31, 3.2, 5.2, 2)
    front.ledge(bronze, 63, 12.35, 29, 18.88, 0.15, 0.31)
    for (let k = -3; k <= 3; k++) {
      const u = 63 + k * 4.26
      const [x, , z] = front.pt(u, 0, 4.05)
      b.post(light, x, 3.65, z, 18.93, 1.68)
      for (const h of [3.63, 4.25, 21.39, 22.06]) b.post(h === 21.39 ? gilt : light, x, h, z, 0.5, 2.12)
      if (k < 3) {
        front.ledge(limestone, u + 2.13, 10.01, 3.7, 0.62, 0.49, 0.67)
        front.ledge(gilt, u + 2.13, 6.8, 0.12, 5.78, 0.26, 0.56)
        front.ledge(gilt, u + 2.13, 15.6, 0.1, 10.7, 0.18, 0.56)
        for (const y of [8.31, 13, 18.4]) front.ledge(gilt, u + 2.13, y, 3.5, 0.13, 0.17, 0.57)
      }
    }
    for (const [y, h, w, d, c] of [
      [22.65, 0.65, 32, 6, light],
      [24, 2.15, 30, 5.5, limestone],
      [25.36, 0.6, 32, 6.35, light],
      [27.85, 0.43, 32, 6.4, ashlar],
      [28.96, 1.3, 31, 6, light],
    ])
      front.ledge(c, 63, y, w, h, d, d / 2 - 0.15)
    front.face(
      lettering(b, 'city-title', 'S A N   F R A N C I S C O   C I T Y   H A L L', '#534335'),
      white,
      53,
      23.14,
      20,
      1.73,
      5.42,
    )
    for (let i = -14; i <= 14; i++) front.ledge(light, 63 + i, 26.6, 0.22, 2.1, 0.38, 5.6)
    for (const i of [-13, -7, 7, 13]) {
      const [x, , z] = front.pt(63 + i, 0, 4)
      b.post(light, x, 29, z, 1.24, 1.4)
      b.solid('ball', light, x, 30.63, z, 1.38, 1.48, 1.38)
    }
  }
  b.box(limestone, 0, 13, 0, 40, 34, 40)
  dome(b)
}

export function civicPlaza(b: Batch) {
  for (const sign of [-1, 1]) {
    const z = 1260 + sign * 45
    for (const [x, d] of [
      [-921, 0],
      [-922, sign * 9],
    ]) {
      const y = b.at(x, z + d)
      // Two rope climbing structures in the paired Helen Diller play areas.
      b.post(0xf9ba49, x, y, z + d, 6.3, 0.25)
      const ray = (i: number, f: number): V => [
        x + Math.cos(i * 0.5236) * 4 * f,
        y + 6 * (1 - f),
        z + d + Math.sin(i * 0.5236) * 4 * f,
      ]
      for (let i = 0; i < 12; i++) {
        b.rod(0xa44723, ray(i, 0.05), ray(i, 1), 0.099)
        for (const j of [0.33, 0.6, 0.81]) b.rod(0xcf6323, ray(i, j), ray(i + 1, j), 0.07)
      }
    }
    for (const x of [-997, -975, -931]) {
      const y = b.at(x, z)
      for (let i = -2; i <= 2; i++) b.box(0x8a795c, x, y + 0.44, z + i * 8, 1, 0.72, 3.1)
    }
  }
}
