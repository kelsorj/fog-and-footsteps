// Fairmont San Francisco. Compare the Sacramento service drive and Powell
// retaining wall with the hotel entrance before assigning doors to the block.
// Heights are absolute 2023 USGS returns, so every row stays level on the hill.
import { Batch, Wall, cell, random, white, type Building, type Point, type V } from './geometry'
import { panel } from './photos'
import { sign } from './materials'
import { palm, railing, shell, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'
import type { Walker } from './physics'

const cream = 0xece5d5,
  stone = 0xbcb6a9,
  bronze = 0x443f39,
  dark = 0x191b1e
const masonry: V = [1.75, 1.91, 2.2]
function rect(x0: number, z0: number, x1: number, z1: number): Point[] {
  return [
    [x0, z0],
    [x0, z1],
    [x1, z1],
    [x1, z0],
  ]
}
function planter(w: Wall, start: number, length: number, top: number, height: number) {
  w.face('brick', masonry, start, top - height, length, height, 0.02, [0, 0, length / 2.65, height / 2.65])
  w.ledge(0x796058, start + length / 2, top, length, 0.12, 0.3, 0.05)
  for (let i = 0.64; i < length - 0.35; i += 0.76) {
    w.b.solid(
      'crown',
      i % 2 < 1 ? 0x587044 : 0x3f592f,
      ...w.pt(start + i, top + 0.39 + 0.19 * Math.sin(i * 4), -0.23),
      1.72,
      1.61 + 0.37 * Math.sin(i),
      1.42,
      i,
    )
  }
}
function shutter(w: Wall, u: number, sill: number, span: number, height: number, open: number) {
  w.face('flat', 0x121318, u - span / 2, sill - 0.7, span, height + 0.7, 0.037)
  w.face('flat', 0x8f9397, u - span / 2, sill + open, span, height - open, 0.05)
  for (let y = sill + open; y < sill + height; y += 0.11) w.face('flat', 0x4d5359, u - span / 2, y, span, 0.026, 0.06)
  for (const sign of [-1, 1])
    w.ledge(0x636569, u + (sign * span) / 2, sill + height / 2 - 0.3, 0.125, height + 0.62, 0.17, 0.07)
  w.ledge(0x767a81, u, sill + height, span + 0.38, 0.42, 0.47, 0.17)
}
function tower(b: Batch, parts: Part[], lot: Building) {
  const { p } = lot
  shell(b, parts, p, 60, 93.7, stone)
  // A narrow penthouse and the east lift head rise above the flat roof.
  shell(b, parts, rect(-51, -99.65, -11.68, -77.6), 93.7, 162.4, cream)
  shell(b, parts, rect(-50, -97, -35, -80), 162.4, 168.8, stone)
  shell(b, parts, rect(-20, -92, -12.8, -85), 162.4, 169, cream)
  b.post(0xb8b6ab, -14.2, 169, -88, 17, 0.16)
  for (const [x, z, endX, endZ, count] of [
    [-11.68, -99.65, -51, -99.65, 10],
    [-51, -77.6, -11.68, -77.6, 10],
    [-11.68, -77.6, -11.68, -99.65, 5],
    [-51, -99.65, -51, -77.6, 5],
  ]) {
    const w = new Wall(b, x, z, endX, endZ)
    const pitch = w.len / count
    for (let i = 0; i < count; i++) {
      const u = i * pitch
      w.ledge(0xf5ecdb, u + 0.14, 128, 0.34, 68.6, 0.58, 0.1)
      if (count === 5 && i === 2) {
        w.ledge(0xc1a274, u + pitch / 2, 128, pitch - 0.25, 68.6, 0.4, 0.12)
        continue
      }
      for (let j = 0; j < 20; j++) {
        const y = 94.36 + 3.36 * j
        w.face('glass', 0xc3d4dd, u + 0.42, y, pitch - 0.84, 2.32, 0.05, cell(32 + ((i * 7 + j * 3) % 16)))
      }
    }
    w.ledge(cream, w.len / 2, 162.36, w.len + 0.5, 0.48, 0.69, 0.13)
  }
  const north = new Wall(b, ...p[2], ...p[3])
  // Sacramento drops by over seven metres. The base changes from a brick
  // service wall to a loading shutter then a blind concrete return uphill.
  north.face('brick', masonry, 0, 63, 17.42, 8.65, 0.025, [0, 0, 6.55, 3.26])
  for (let i = 0; i < 6; i++) north.ledge(cream, 0.38 + 3.4 * i, 78.84, 0.64, 29.7, 0.41, 0.11)
  for (let y = 71.7; y < 93.5; y += 0.56) north.face('flat', 0x9e978a, 0, y, 17.42, 0.026, 0.04)
  north.face('flat', dark, 1.45, 66.51, 1.27, 2.42, 0.06)
  north.face('flat', 0x565653, 1.54, 66.6, 1.09, 2.25, 0.08)
  north.ledge(stone, 2.09, 67.65, 1.08, 0.11, 0.08, 0.13)
  north.ledge(bronze, 2.09, 69.46, 0.44, 0.23, 0.26, 0.18)
  const dock = 21.6
  north.face('flat', 0x737575, 17.49, 65, 8.45, 7.43, 0.018)
  shutter(north, dock, b.at(-33.64, -100), 6.45, 4.56, 0.85)
  north.face('flat', dark, 26.04, 69.4, 2.11, 10.1, 0.05)
  north.ledge(stone, 27.1, 76.55, 2.12, 0.28, 0.38, 0.09)
  north.ledge(0x787875, 34.34, 75.46, 4.12, 0.14, 1.22, 0.55)
  for (const u of [9.1, 15.9, 30.32, 35.58, 40.13]) {
    north.ledge(bronze, u, 73 + Math.floor(u / 22) * 2.4, 0.31, 0.18, 0.26, 0.12)
  }
  const east = new Wall(b, ...p[0], ...p[1])
  planter(east, 0, east.len, 71.84, 10)
  const bend = new Wall(b, ...p[1], ...p[2])
  planter(bend, 0, bend.len, 71.84, 10)
  for (const w of [east, bend]) {
    for (let y = 73; y < 93.6; y += 0.55) w.face('flat', 0x908679, 0, y, w.len, 0.024, 0.018)
    for (let i = 0.43; i < w.len; i += 3.58) w.ledge(cream, i, 83, 0.67, 20.8, 0.38, 0.07)
  }
}
// The 2023 point cloud over the garden has two isolated high returns amongst
// the pavement and planting. They are palms, not another hotel tower.
function roofGarden(b: Batch) {
  const ground = 88.36
  b.box(0xb9ad98, -34, ground + 0.04, -50.1, 41, 0.08, 32)
  for (const x of [-44.48, -23.42])
    for (const z of [-42.71, -57.49]) {
      b.box(0x769245, x, ground + 0.16, z, 14.33, 0.18, 10.55)
      for (const offset of [-4.62, 4.62]) b.box(0x496431, x, ground + 0.42, z + offset, 13.65, 0.48, 0.61)
    }
  b.post(stone, -34, ground + 0.09, -50, 0.61, 6.84)
  b.post(0x708f93, -34, ground + 0.71, -50, 0.043, 6.09)
  b.post(cream, -34, ground + 0.74, -50, 1.21, 0.83)
  b.post(stone, -34, ground + 1.95, -50, 0.21, 2.03)
  const at = new Wall(b, -50, -50, -12, -50)
  for (const [x, z, high] of [
    [-21.7, -43, 103.99],
    [-25.8, -58.7, 100.14],
  ]) {
    palm(at, x + 50, z + 50, high - b.at(x, z), 1.88)
  }
}
// The hotel has over sixty street arches. Fill each curved fanlight with
// eight triangles in one batch rather than adding a post for each segment.
function fanlight(w: Wall, u: number, base: number, radius: number, h: number, rise: number) {
  const y = base + h
  w.face('flat', dark, u - radius, base, radius * 2, h, 0.064)
  const edge = (i: number) =>
    w.pt(u + radius * Math.cos((i * Math.PI) / 8), y + rise * Math.sin((i * Math.PI) / 8), 0.064)
  for (let i = 0; i < 8; i++) w.b.triangle('flat', dark, w.pt(u, y, 0.064), edge(i), edge(i + 1))
}

// Both vehicle mouths are open to the first bay. Set the collision ring back
// with the inside walls and bridge the openings with the upper storey.
function garage(b: Batch, parts: Part[], lot: Building) {
  const { p } = lot
  const plan: Point[] = [
    ...p.slice(0, 7),
    [-21.71, -14.17],
    [-21.71, -20.1],
    [-16.46, -20.1],
    [-16.46, -14.18],
    [-12.12, -14.19],
    [-12.12, -32.95],
    [-18.65, -32.95],
    [-18.65, -39.96],
    [-12.12, -39.96],
    [-12.12, -77.12],
    ...p.slice(9),
  ]
  shell(b, parts, plan, 61, 77.62, cream)
  shell(b, parts, p, 77.62, 88.36, cream)
  roofGarden(b)
  const corner: Point[] = [p[6], p[7], p[8], [-11.14, -34.4], [-26.78, -34.4]]
  shell(b, parts, corner, 88.36, 93.28, stone)
  const powell = new Wall(b, -12.12, -14.19, -12.12, -77.12)
  const entry = new Wall(b, -18.65, -32.95, -18.65, -39.96)
  entry.face('flat', 0x101114, 0, 71.3, entry.len, 5.93, 0.052)
  const half = entry.len / 2
  entry.ledge(0x383637, half, 75.07, entry.len, 0.17, 6.61, 3.25)
  entry.ledge(0x908e84, half, 76.4, entry.len, 2.61, 0.43, 6.33)
  entry.face(
    'label',
    white,
    0.22,
    75.38,
    entry.len - 0.44,
    0.93,
    6.561,
    sign('F A I R M O N T    G A R A G E', '#706d65', '#ecebdc', 'bold 65px Arial'),
  )
  entry.face(
    'label',
    white,
    0.24,
    74.88,
    entry.len - 0.48,
    0.32,
    6.58,
    sign('EXIT                        ENTER', '#dfdcce', '#4d4b43', 'bold 96px Arial'),
  )
  for (const u of [0, entry.len]) entry.ledge(0x51504f, u, 73.58, 0.07, 3.06, 6.45, 3.26)
  for (const z of [-33.67, -36.45, -39.23]) {
    const y = (x: number) => b.at(x, z) + 0.247
    b.quad(
      'flat',
      cream,
      [-18.5, y(-18.5), z + 0.06],
      [-11.92, y(-11.92), z + 0.06],
      [-11.92, y(-11.92), z - 0.06],
      [-18.5, y(-18.5), z - 0.06],
    )
  }
  const upper = new Wall(b, ...p[8], ...p[9])
  upper.face('brick', masonry, 0, 77.62, upper.len, 10.74, 0.026, [0, 0, upper.len / 1.98, 5.47])
  upper.face('brick', masonry, 0, 88.36, 20.2, 4.92, 0.026, [0, 0, 10.2, 2.49])
  powell.ledge(0x959084, 31.42, 77.64, 62.76, 0.1, 1.07, 0.52)
  for (let i = 0; i < 6; i++) {
    const u = 5.89 + i * 2.14
    fanlight(powell, u, 72.61, 0.78, 2.38, 0.66)
    powell.face('glass', 0x879099, u - 0.73, 72.7, 1.46, 2.3, 0.085, cell(48 + i))
    powell.ledge(0xb5ac95, u, 75.08, 1.95, 0.065, 0.82, 0.41)
    if (i === 2) powell.ledge(cream, u, 73.93, 0.05, 2.2, 0.075, 0.14)
  }
  // Perforated screens and stepped planted retaining wall down to Sacramento.
  for (let i = 0; i < 4; i++) {
    const start = 27.1 + i * 8.6
    for (let row = 0; row < 10; row++) {
      const y = 76.97 - row * 0.51 - (row >= 4 ? 0.31 : 0)
      for (let j = 0; j < 12; j++) powell.face('flat', 0x233034, start + j * 0.523, y, 0.217, 0.217, 0.037)
    }
  }
  planter(powell, 34.86, 13, 72.81, 9)
  planter(powell, 47.86, powell.len - 47.86, 71.84, 9)
  const drive = new Wall(b, -21.71, -20.1, -16.46, -20.1)
  drive.face('flat', dark, 0, 73.04, drive.len, 4.49, 0.06)
  for (let i = 0; i < 4; i++) drive.ledge(0x494b4c, 2.63, 77.48, 5.26, 0.19, 0.32, i * 1.88 + 0.11)
  for (const u of [0.05, drive.len - 0.05]) drive.ledge(0x64605d, u, 75.8, 0.08, 3.53, 5.78, 2.94)
  const hall = new Wall(b, ...p[7], ...p[8])
  hall.face('brick', masonry, 0, 77.63, hall.len, 15.65, 0.036, [0, 0, 7.6, 7.6])
  hall.ledge(cream, hall.len / 2, 93.32, hall.len + 0.18, 0.26, 0.34)
  const mid = hall.len / 2
  for (let j = -2; j <= 2; j++) {
    const u = mid + 2.1 * j
    hall.ledge(cream, u, 90.92, 0.88, 2.27, 0.17, 0.082)
    hall.face('glass', 0xb0b2b1, u - 0.35, 89.87, 0.7, 2.11, 0.19, cell(j + 24))
  }
  // Relief medallion on the otherwise blind California Street ballroom wall.
  for (const [size, color, d] of [
    [3.34, 0x706357, 0.17],
    [3.06, 0xc0b192, 0.32],
    [2.84, 0xa2947a, 0.44],
  ]) {
    b.solid('ball', color, ...hall.pt(mid, 81.98, d), size, size * 1.19, 0.34)
  }
  for (const s of [-1, 1])
    for (const [du, dy] of [
      [1.82, -0.49],
      [1.68, 0],
      [0.43, 1.88],
      [0.36, -1.95],
    ]) {
      b.solid('crown', 0xb3a07c, ...hall.pt(mid + s * du, 81.98 + dy, 0.24), 0.92, 1.16, 0.41)
    }
  const [u0, v0, u1, v1] = sign('F', '#a2947a', '#473d31', 'italic bold 125px Georgia')
  hall.face('label', white, mid - 0.64, 81.2, 1.28, 1.5, 0.632, [u0 + 0.101, v0 + 0.006, u1 - 0.101, v1 - 0.006])
  const wing = new Wall(b, ...p[5], ...p[6])
  for (let j = 0; j < 8; j++) {
    const u = ((j + 0.5) * wing.len) / 8
    for (const [y, span, h] of [
      [78.19, 1.55, 1.64],
      [81.24, 1.92, 3.13],
    ]) {
      wing.ledge(stone, u, y + h / 2, span + 0.33, h + 0.19, 0.164, 0.079)
      wing.face('glass', 0x9d9992, u - span / 2, y, span, h, 0.179, cell(48 + j))
      wing.ledge(cream, u, y - 0.055, span + 0.5, 0.145, 0.36, 0.18)
      wing.ledge(cream, u, y + h + 0.19, span + 0.53, 0.24, 0.24, 0.132)
      wing.ledge(cream, u, y + h + 0.25, 0.47, 0.51, 0.41, 0.247)
      if (h > 2) wing.ledge(stone, u, y + h + 0.54, span + 0.83, 0.13, 0.54, 0.29)
    }
  }
  for (const [y, depth] of [
    [86.4, 0.52],
    [86.7, 0.97],
    [87.13, 0.66],
    [88.36, 0.59],
  ])
    wing.ledge(cream, wing.len / 2, y, wing.len, 0.22, depth, 0.1)
  for (let j = 0.34; j < wing.len; j += 0.39) wing.ledge(cream, j, 87.68, 0.15, 0.96, 0.24, 0.13)
}

// The front bay changes depth twice. A picture of the original columned
// portico sits between real pairs of columns under the balustrade. Build the
// bowed canopy separately so its silhouette and lettering survive side views.
function portico(w: Wall, world: Walker) {
  const b = w.b,
    y = 88.24
  for (let i = 0; i < 5; i++) w.face('glass', white, (i * w.len) / 5, y - 0.44, w.len / 5, 4.67, 0.049, cell(48 + i))
  panel(
    w,
    'fairmont',
    0,
    y + 3.88,
    w.len,
    8.54,
    [
      [58, 188],
      [272, 188],
      [273, 123],
      [56, 123],
    ],
    0.08,
  )
  const center = -55.8
  for (const z of [-62.9, -61.4, -50.2, -48.7]) {
    b.post(cream, -130, y - 0.35, z, 11.36, 0.83)
    world.box(-130, y + 5.2, z, 0.82, 11, 0.82)
    for (const dy of [0, 0.42, 10.2, 10.65]) b.post(stone, -130, y + dy, z, 0.39, 1.05)
  }
  b.box(cream, -129.84, y + 11, center, 1.92, 0.62, 16.4)
  b.box(stone, -129.84, y + 11.42, center, 2.25, 0.3, 16.8)
  for (let i = -16; i <= 16; i++) b.post(cream, -130.71, y + 11.43, center + i * 0.48, 1.02, 0.19)
  b.box(cream, -130.64, y + 12.52, center, 0.72, 0.19, 16.71)
  const hood = new Wall(b, -137.04, center - 4.08, -137.04, center + 4.08)
  const rise = (u: number) => y + 3.15 + 0.46 * (1 - Math.cos((2 * Math.PI * u) / hood.len))
  for (let i = 0; i < 20; i++) {
    const u = (i * hood.len) / 20,
      v = ((i + 1) * hood.len) / 20
    const a = rise(u),
      c = rise(v)
    b.quad('flat', dark, hood.pt(u, a), hood.pt(v, c), hood.pt(v, c + 1.08), hood.pt(u, a + 1.08))
    b.quad('flat', stone, hood.pt(u, a), hood.pt(u, a, -8.43), hood.pt(v, c, -8.43), hood.pt(v, c))
    b.quad(
      'flat',
      dark,
      hood.pt(u, a + 1.08),
      hood.pt(v, c + 1.08),
      hood.pt(v, c + 1.08, -8.43),
      hood.pt(u, a + 1.08, -8.43),
    )
    for (const h of [0, 1.08]) b.rod(cream, hood.pt(u, a + h), hood.pt(v, c + h), 0.074, 'matte', 'box')
  }
  panel(hood, 'fairmont', 2.54, y + 4.2, 3.08, 0.7, [148, 192, 180, 200], 0.032)
  for (const z of [center - 4.08, center + 4.08]) {
    b.box(dark, -132.88, y + 3.68, z, 8.38, 1.04, 0.09)
    b.post(bronze, -137, y - 0.82, z, 5.25, 0.17)
    b.solid('ball', 0xb69a63, -137, y + 4.51, z, 0.26, 0.41, 0.26)
    world.box(-137, y + 1.88, z, 0.2, 5.28, 0.2)
  }
}
function rustication(w: Wall, n: number) {
  const pitch = w.len / n
  for (let i = 0; i <= n; i++) {
    const width = (pitch - 2.13) * (i === 0 || i === n ? 0.5 : 1)
    const u = i * pitch + (i === 0 ? width / 2 : i === n ? -width / 2 : 0)
    for (let k = 0; k < 12; k++) {
      const span = width + (k >= 9 && i > 0 && i < n ? (k - 8) * 0.32 : 0)
      w.ledge(cream, u, 88.58 + k * 0.48, span, 0.416, 0.38, 0.12)
    }
  }
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) * pitch
    fanlight(w, u, 88.33, 1.03, 3.49, 1.15)
    w.face('glass', 0xa19d90, u - 0.97, 88.4, 1.94, 3.35, 0.12, cell(48 + i))
    w.ledge(bronze, u, 90.07, 0.055, 3.42, 0.089, 0.14)
    w.ledge(bronze, u, 91.11, 1.99, 0.108, 0.095, 0.14)
  }
  for (const y of [88.2, 94.04, 94.49]) w.ledge(cream, w.len / 2, y, w.len + 0.17, 0.253, 0.72, 0.22)
}
function topiary(b: Batch, x: number, y: number, z: number, height: number, radius: number) {
  const r = random(Math.round(x * 1e3 + z * 1e2))
  b.solid('crown', 0x344722, x, y + height * 0.5, z, radius * 1.55, height * 0.96, radius * 1.55)
  // Reuse the district leaf atlas. The vertical silhouettes are clipped
  // cypresses on Mason, much slimmer than street trees.
  const count = Math.ceil(6 * height)
  for (let i = 0; i < count; i++) {
    const h = 2 * r() - 1,
      a = i * 2.4
    const width = radius * (0.55 + 0.15 * r())
    const d = radius * Math.sqrt(1 - h * h) * 0.86
    const px = x + Math.sin(a) * d,
      pz = z + Math.cos(a) * d,
      py = y + height * (0.5 + 0.43 * h)
    const v = (s: number, t: number): V => [px + s * Math.cos(a) * width, py + t * width, pz - s * Math.sin(a) * width]
    b.quad('leaves', r() < 0.5 ? 0x415c31 : 0x334724, v(-1, -1), v(1, -1), v(1, 1), v(-1, 1), undefined, 0.62)
  }
}
function courts(b: Batch, world: Walker) {
  const lawn = 88.42
  for (const [z0, z1, cypress] of [
    [-92.7, -76.74, -80.2],
    [-35.4, -20.3, -32.8],
  ]) {
    const z = (z0 + z1) / 2,
      span = z1 - z0
    b.box(0x738b3c, -130.32, lawn - 1, z, 13.35, 2, span)
    world.box(-130.32, lawn - 0.61, z, 13.35, 2.78, span)
    const boundary = new Wall(b, -137.16, z0, -137.16, z1)
    boundary.ledge(cream, span / 2, lawn - 0.52, span, 1.02, 0.38, 0.08)
    railing(boundary, span / 2, lawn, span, 0.14, bronze)
    topiary(b, -133.33, lawn, cypress, 9.07, 2.17)
    for (const zTree of [z0 + 2, z, z1 - 2]) topiary(b, -126.89, lawn, zTree, 4.9 + 0.55 * Math.cos(zTree), 1.48)
  }
  // The retaining walls are continuous around the California and Sacramento
  // corners. Both leave room for the outside sidewalk.
  for (const [z, x] of [
    [-13.54, -123.22],
    [-99.3, -123.11],
  ]) {
    b.box(stone, (x - 137.15) / 2, 86.68, z, 137.15 + x, 5.12, 0.58)
    b.box(cream, (x - 137.15) / 2, 89.26, z, 137.15 + x, 0.22, 0.81)
    world.box((x - 137.15) / 2, 86.9, z, 137.15 + x, 5.34, 0.62)
    const inner = z > -50 ? z - 0.86 : z + 0.86
    for (let i = 0; i < 12; i++) topiary(b, x - 0.7 - i * 1.11, 89.24, inner, 1.62, 0.78)
    b.box(0x282525, -130.3, 91.33, inner, 13.66, 0.21, 2.2)
    for (let i = 0; i < 4; i++) b.post(bronze, -136.7 + i * 4.24, 87.66, inner, 3.64, 0.13)
  }
  // Flower boxes end well before the route between the canopy columns.
  for (const z of [-61, -50.5]) {
    b.box(0x282822, -138.01, 87.93, z, 1.03, 0.65, 6.88)
    world.box(-138.01, 87.93, z, 1.03, 0.65, 6.88)
    for (let i = 0; i < 22; i++) {
      b.solid('crown', 0x536128, -138, 88.27, z - 3.18 + i * 0.302, 1.04, 0.59, 0.62, i)
      b.solid('crown', [0xf2d3b0, 0xb32f36, 0xee8946][i % 3], -138.19, 88.55, z - 3.16 + i * 0.301, 0.38, 0.33, 0.42, i)
    }
  }
  for (const z of [-65.36, -46.11]) {
    b.box(stone, -137.86, 88.28, z, 0.95, 1.18, 0.98)
    world.box(-137.86, 88.28, z, 0.95, 1.18, 0.98)
    b.post(bronze, -137.86, 88.82, z, 2.41, 0.17)
    for (const side of [-1, 0, 1]) {
      const h = 90.74 + (side === 0 ? 0.48 : 0)
      b.rod(bronze, [-137.86, 90.24, z], [-137.86, h, z + side * 0.51], 0.096)
      b.box(0xf6ead7, -137.86, h + 0.26, z + side * 0.51, 0.28, 0.57, 0.28)
      b.solid('spire', bronze, -137.86, h + 0.68, z + side * 0.51, 0.48, 0.32, 0.48)
    }
  }
}

function hotel(b: Batch, parts: Part[], lot: Building, world: Walker) {
  const { p } = lot
  // The lower interior roof of the light well is ~97 m. Keep the stepped
  // penthouse on the California side and the raised east roof, not a uniform slab.
  courts(b, world)
  shell(b, parts, p, 67, 96.81, 0xd4ccbd)
  shell(b, parts, [...p.slice(0, 8), [-121.02, -75.4], [-55.98, -75.4]], 96.81, 119.74, cream)
  shell(
    b,
    parts,
    [[-121.02, -75.4], ...p.slice(8, 11), ...p.slice(13, 16), [-120.72, -35.2], [-100.4, -35.2], [-100.4, -75.4]],
    96.81,
    119.74,
    cream,
  )
  shell(b, parts, rect(-76.1, -75.4, -55.5, -35.2), 96.81, 119.74, cream)
  shell(b, parts, [[-120.72, -35.2], ...p.slice(16, 24), [-55.5, -35.2]], 96.81, 119.74, cream)
  shell(b, parts, [...p.slice(10, 14)], 96.81, 100.67, cream)
  shell(b, parts, rect(-74, -64, -59, -17.44), 119.74, 126.9, stone)
  shell(b, parts, rect(-69, -38, -64, -19), 126.9, 129.8, cream)
  shell(b, parts, rect(-86, -33, -74, -16), 119.74, 125.5, cream)
  shell(b, parts, rect(-111, -26, -97, -17), 119.74, 126.28, stone)
  shell(b, parts, rect(-109, -78, -101, -72), 119.74, 124.87, stone)
  shell(b, parts, rect(-73, -80, -65, -73), 119.74, 125.28, stone)
  for (const i of [0, 2, 4, 5, 7, 11, 15, 17, 18, 20, 22, 23]) {
    const w = new Wall(b, ...p[i], ...p[i + 1])
    const n = Math.round(w.len / 3.84)
    const pitch = w.len / n
    if (i === 11) portico(w, world)
    else rustication(w, n)
    const upper = i === 11 ? new Wall(b, ...p[10], ...p[13]) : w
    const cols = Math.round(upper.len / 3.5)
    const step = upper.len / cols
    for (let j = 0; j < cols; j++) {
      for (let row = i === 11 ? 2 : 0; row < 6; row++) {
        const y = 94.54 + 4.08 * row
        panel(upper, 'fairmont', j * step, y, step, 4.08, [1, 18, 33, 52], 0.063, 0xeee7da)
        upper.ledge(cream, (j + 0.5) * step, y + 0.51, step * 0.63, 0.13, 0.34, 0.097)
      }
    }
    for (const y of [98.42, 115.02, 119.21, 119.83])
      upper.ledge(cream, upper.len / 2, y, upper.len + 0.17, 0.32, 0.79, 0.15)
    if (i === 20 || i === 18 || i === 22) {
      for (let j = 0; j < n; j++) {
        const u = (j + 0.5) * pitch
        if (i === 20 && j === 0) continue
        const y = i === 22 ? 81.71 : 84.26
        w.face('glass', 0xb5a88e, u - 1.12, y, 2.24, 3.03, 0.088, cell(j + 40))
        w.ledge(stone, u, y - 0.12, 2.34, 0.144, 0.31, 0.14)
        if (i === 22) w.face('flat', 0x31363a, u - 1.12, 85.43, 2.24, 1.28, 0.09)
      }
    }
    if (i === 20) {
      w.face('flat', 0x283849, 18.72, 81.19, 1.37, 2.76, 0.08)
      for (const side of [-1, 1]) w.ledge(cream, 19.4 + side * 0.73, 82.48, 0.11, 2.88, 0.17, 0.12)
      w.ledge(bronze, 19.89, 82.25, 0.08, 0.42, 0.16, 0.14)
      w.ledge(stone, 19.4, 83.88, 1.59, 0.15, 0.38, 0.16)
      w.face('flat', dark, 0.6, 82.8, 4.21, 4.28, 0.073)
      w.ledge(dark, 2.75, 87.08, 4.58, 0.6, 1.95, 0.96)
      for (const u of [7, 10, 14.5, 16.3, 22.5, 25.5, 27.2]) {
        const ground = b.at(w.x + u * w.dx, w.z)
        topiary(b, w.x + u, ground, w.z + 0.32, 2.95, 0.58)
      }
    }
    if (i === 0) shutter(w, 10.42, 75.77, 3.61, 3.87, 2.29)
    if (i === 2) {
      w.face('flat', 0x41454a, 11.52, 76.7, 18.8, 6.74, 0.07)
      for (const u of [17.06, 21.4]) {
        const y = b.at(w.x - u, w.z)
        w.face('flat', dark, u - 1.22, y - 0.32, 2.44, 3.1, 0.09)
        w.ledge(bronze, u, y + 2.81, 2.65, 0.17, 0.32, 0.11)
        for (let k = 0; k < 7; k++) w.face('flat', stone, u - 1.1, y + 2.82 + 0.08 * k, 2.2, 0.042, 0.13)
      }
    }
    if (i === 4 || i === 2 || i === 0) {
      for (let j = 0; j < n; j++)
        w.face('glass', 0xb9b5ae, (j + 0.5) * pitch - 0.78, 84.71, 1.57, 2.53, 0.06, cell(24 + j))
    }
  }
  for (const x of [-117, -60]) {
    b.post(0xb09e7b, x, 119.74, -14, 11.2, 0.076)
    b.box(0x8c392c, x + 1.2, 130, -14, 2.4, 1.34, 0.08)
  }
}

export function fairmontBlock(b: Batch, world: Walker, lot: Building): boolean {
  const { id, p } = lot
  if (id !== '0003060' && id !== '0000776' && id !== '0000210') return false
  const parts: Part[] = []
  if (id === '0003060' && p.length === 9 && p[0][0] === -11.28) tower(b, parts, lot)
  else if (id === '0000776' && p.length === 14 && p[0][0] === -56.02) garage(b, parts, lot)
  else if (id === '0000210' && p.length === 28 && p[0][0] === -55.98) hotel(b, parts, lot, world)
  else return false
  for (const part of parts) world.wall(part.p, part.base, part.top)
  recordProfile(lot, parts)
  return true
}
