// 2460 Lyon. June 2022 Vallejo views, the Lyon landing photograph in
// SFGATE (July 2025) and the 2023 USGS cloud. Origins are the corners
// of the survey roof polygon, not the faces of the walls below the eaves.
import { type Batch, type Building, type Point, Wall, cell, random, roof } from './geometry'
import { arch, panel, point, shell, shrub, volume, type Part } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const stone = 0xd3c6b1,
  shadow = 0xa79784,
  trim = 0xeee3cc,
  iron = 0x252625,
  green = 0x3d5149
const sill = 84.35

// A neutral base keeps the light buff bond distinct from the red brick
// elsewhere in the city. Keep the joints close in tone at oblique angles.
function bond(w: Wall, top: number) {
  const rise = top - sill
  w.face('stucco', 0xffe3c5, 0, sill, w.len, rise, 0, [0, 0, w.len / 3, rise / 3], 1.12)
  for (let y = sill + 0.02; y < top; y += 0.093) w.face('flat', 0xa47953, 0, y, w.len, 0.009, 0.013)
}

function sash(w: Wall, u: number, y: number, span: number, height: number, near: boolean) {
  const x = u - span / 2
  w.face('flat', 0x6c5846, x - 0.055, y - 0.055, span + 0.11, height + 0.11, 0.035)
  w.face('flat', trim, x, y, span, height, 0.049)
  w.face(
    near ? 'glass' : 'flat',
    near ? 0xcec6b6 : 0x6b767a,
    x + 0.09,
    y + 0.08,
    span - 0.18,
    height - 0.17,
    0.06,
    cell(16 + (Math.floor(u) % 5)),
  )
  if (!near) return
  w.face('flat', trim, x, y + height * 0.56, span, 0.065, 0.075)
  w.face('flat', trim, u - 0.022, y, 0.044, height, 0.076)
  w.ledge(stone, u, y - 0.042, span + 0.19, 0.114, 0.213, 0.068)
}

function balcony(w: Wall, u: number, width: number, y: number, depth: number, paint: number, near: boolean) {
  w.ledge(stone, u, y - 0.07, width + 0.13, 0.14, depth + 0.08, depth / 2)
  for (const dy of [0.06, 0.83]) {
    w.ledge(paint, u, y + dy, width, 0.048, 0.042, depth)
    for (const s of [-1, 1]) w.ledge(paint, u + (s * width) / 2, y + dy, 0.042, 0.048, depth, depth / 2)
  }
  const n = Math.ceil(width / 0.19)
  for (let j = 0; j <= n; j++) {
    const x = u + width * (j / n - 0.5)
    w.ledge(paint, x, y + 0.44, 0.03, 0.78, 0.03, depth)
    if (near && paint === iron && j < n)
      for (const s of [-1, 1])
        w.b.rod(iron, w.pt(x, y + 0.44 + s * 0.34, depth), w.pt(x + width / n, y + 0.44 - s * 0.34, depth), 0.022)
  }
}

function garage(w: Wall, u: number, near: boolean) {
  arch(w, u, 77.11, 1.17, 2.82, 1.21, 0.082, 0x92816b, green)
  if (!near) return
  w.ledge(iron, u, 79.93, 2.31, 0.085, 0.08, 0.108)
  for (let i = 0; i < 4; i++) {
    const x = u + (i - 1.5) * 0.55
    for (let j = 0; j < 4; j++) {
      w.face('flat', 0x253d38, x - 0.236, 77.66 + j * 0.538, 0.472, 0.439, 0.099)
      w.face('flat', 0x495c51, x - 0.206, 77.69 + j * 0.538, 0.412, 0.38, 0.109)
    }
  }
  for (let i = -6; i <= 6; i++) {
    const a = (i * Math.PI) / 14
    w.b.rod(
      shadow,
      w.pt(u + 1.25 * Math.sin(a), 79.93 + 1.27 * Math.cos(a), 0.059),
      w.pt(u + 1.83 * Math.sin(a), 79.93 + 1.89 * Math.cos(a), 0.059),
      0.029,
    )
    if (i % 2 === 0)
      w.b.rod(iron, w.pt(u, 79.93, 0.105), w.pt(u + 1.135 * Math.sin(a), 79.93 + 1.15 * Math.cos(a), 0.105), 0.037)
  }
}

function vallejo(w: Wall, parts: Part[], near: boolean) {
  const mid = w.len / 2
  if (near) {
    // Narrow apron on the existing crossfall. Keep the paving clear
    // of the public walk and preserve the same ground for collisions.
    const paving = (u: number, v: number) => w.pt(u, w.b.at(...point(w, u, v)) + 0.019, v)
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 2; j++) {
        const u = mid - 3.49 + i * 1.75,
          v = j * 1.03
        w.b.quad('flat', 0xb0a18d, paving(u, v), paving(u, v + 1.01), paving(u + 1.73, v + 1.01), paving(u + 1.73, v))
      }
    }
  }
  for (const y of [78.07, 78.54, 79.01, 79.48, 79.95, 80.42, 80.89, 81.36, 81.83, 82.3, 82.77, 83.24, 83.71, 84.18])
    w.face('flat', shadow, 0, y, w.len, 0.029, 0.018)
  for (const u of [mid - 1.51, mid + 1.51]) garage(w, u, near)
  w.face('flat', 0x524c43, mid - 0.18, 79.42, 0.36, 0.31, 0.05)
  for (const u of [2.6, 4.69, mid, 7.91, 10]) sash(w, u, 82.29, 0.84, 1.42, near)
  for (const u of [2.67, mid, 9.93]) {
    sash(w, u, 84.54, 1.57, 2.53, near)
    balcony(w, u, 1.84, 84.55, 0.32, iron, near)
    sash(w, u, 88.86, u === mid ? 2.42 : 1.59, 2.03, near)
  }
  balcony(w, mid, 4.2, 88.32, 1.07, trim, near)
  for (const x of [-1.89, -1.08, 1.08, 1.89])
    w.b.rod(stone, w.pt(mid + x, 87.42, 0.06), w.pt(mid + x, 88.22, 1), 0.19, 'matte', 'box')
  for (const dx of [-3.8, -1.31, 0, 1.31, 3.8]) sash(w, mid + dx, 92.03, Math.abs(dx) > 3 ? 2.1 : 1.01, 1.86, near)
  for (const u of [1.1, 10.93]) {
    if (near) {
      w.ledge(iron, u + (u > 5 ? -1.21 : 1.39), 79.62, 0.27, 0.52, 0.29, 0.19)
      w.ledge(0xd1b390, u + (u > 5 ? -1.21 : 1.39), 79.64, 0.19, 0.36, 0.075, 0.323)
      shrub(w, u, 0.73, 2.06)
    }
    const bed = volume(w, u, 0.56, 1.71, 1.13, 76.1, w.b.at(...point(w, u, 0.56)) + 0.12)
    shell(w.b, parts, bed.p, bed.base, bed.top, shadow, 0x5f503c)
  }
  // Narrow arched service opening below the small eastern terrace.
  const side = volume(w, -0.61, -0.93, 1.22, 1.85, 76.1, 80.74)
  shell(w.b, parts, side.p, side.base, side.top, stone)
  arch(w, -0.61, 77.06, 0.488, 1.88, 0.46, 0.046, shadow, green)
  w.ledge(trim, -0.61, 81.03, 1.23, 0.56, 0.14, 0.015)
}

function address(w: Wall, x: number, out: number) {
  // Diagonal numerals on the short limestone post beside the garden railing.
  const digits = ['01346', '1256', '023456', '012345']
  const segments = [
    [0, 1, 1, 1],
    [1, 1, 1, 0.5],
    [1, 0.5, 1, 0],
    [1, 0, 0, 0],
    [0, 0, 0, 0.5],
    [0, 0.5, 0, 1],
    [0, 0.5, 1, 0.5],
  ]
  for (const [i, digit] of digits.entries()) {
    const p = (a: number, b: number) =>
      w.pt(x + (i - 1.5) * 0.097 + (a - 0.5) * 0.07, 83.83 + i * 0.049 + b * 0.132, out)
    for (const s of digit) {
      const [x0, y0, x1, y1] = segments[+s]
      w.b.rod(iron, p(x0, y0), p(x1, y1), 0.016)
    }
  }
}

// The terrain grid lies below this short extension of the public landing.
// Keep direct arrivals on the same two load-bearing treads as a walk.
const width = Math.hypot(13.61, 0.5)
export function lyonHouseHeight(x: number, z: number) {
  if (x < -3214.7 || x > -3213.4 || z < -686 || z > -683) return
  const dx = x + 3198.08,
    dz = z + 695.92
  const along = (-0.5 * dx + 13.61 * dz) / width
  const out = (-13.61 * dx - 0.5 * dz) / width - 12.68
  if (Math.abs(along - 11.92) <= 1.21 && out >= 2.39 && out <= 3.34) return out > 3.11 ? 83.55 : 83.72
}

function garden(w: Wall, parts: Part[], near: boolean, route?: Access) {
  const mid = w.len / 2
  // The public walk ends just below 83.4 m. Only the first two steps
  // are outside the closed gate. A second short flight leads to the door.
  const apron = panel(w, mid - 1.21, mid + 1.21, 2.88)
  portalSteps(apron, 83.72, 0.46, near, undefined, [], stone, 83.38)
  w.ledge(stone, mid, 82.32, 2.43, 2.8, 2.88, 1.44)
  if (route)
    route.colliders.push(
      route.walker.box(...w.pt(mid, 83.45, 3.225), 2.42, 0.2, 0.23, w.yaw),
      route.walker.box(...w.pt(mid, 83.62, 2.65), 2.42, 0.2, 0.92, w.yaw),
    )
  w.ledge(trim, mid, 84.07, 2.42, 0.68, 0.14, 0.07)
  portalSteps(panel(w, mid - 1.21, mid + 1.21, 0.14), 84.41, 1.04, near, undefined, [], trim, 83.72)
  // The fence line continues along both planted beds above the bank.
  for (const side of [-1, 1]) {
    const x = mid + side * 3.11
    const bed = volume(w, x, 1.34, 3.8, 2.68, 78.7, 83.55)
    shell(w.b, parts, bed.p, bed.base, bed.top, stone, 0x51473a)
    if (near)
      for (let j = -1; j <= 1; j++) w.b.solid('crown', 0x486334, ...w.pt(x + j * 1.06, 84.04, 1.56), 1.39, 1.46, 1.56)
    w.ledge(iron, x, 85.5, 3.8, 0.078, 0.075, 2.39)
    w.ledge(iron, x, 83.63, 3.8, 0.078, 0.075, 2.39)
    for (let j = 0; j <= 22; j++)
      w.ledge(iron, x + 3.8 * (j / 22 - 0.5), 84.58, j % 11 ? 0.032 : 0.075, 2.1, 0.047, 2.39)
    parts.push(volume(w, x, 2.39, 3.8, 0.075, 83.51, 85.59))
  }
  for (const y of [83.79, 84.53]) w.ledge(iron, mid, y, 2.42, 0.05, 0.048, 2.39)
  for (let i = -7; i <= 7; i++) w.ledge(iron, mid + i * 0.164, 84.16, i ? 0.029 : 0.054, 0.78, 0.038, 2.39)
  parts.push(volume(w, mid, 2.39, 2.42, 0.048, 83.62, 84.57))
  // Private post, uphill of the end of the public balustrade.
  const x = mid - 5.36
  w.ledge(stone, x, 83.32, 0.53, 1.73, 0.48, 2.96)
  w.ledge(trim, x, 84.21, 0.59, 0.084, 0.55, 2.96)
  parts.push(volume(w, x, 2.96, 0.53, 0.48, 82.46, 84.24))
  if (near) address(w, x, 3.22)
}

function lyon(w: Wall, parts: Part[], near: boolean, route?: Access) {
  const mid = w.len / 2
  w.face('flat', 0x332c24, mid - 2.46, 84.33, 4.92, 3.34, 0.043)
  for (const dx of [-2.46, -1.22, 1.22, 2.46]) {
    const x = mid + dx
    w.ledge(stone, x, 85.91, 0.29, 3.21, 0.32, 0.17)
    for (const y of [84.44, 87.41]) w.ledge(trim, x, y, 0.395, 0.19, 0.4, 0.21)
  }
  for (const dx of [-1.83, -0.54, 0.54, 1.83]) {
    const x = mid + dx
    w.face('flat', 0x594939, x - 0.47, 84.47, 0.94, 2.8, 0.086)
    w.face('flat', 0x232824, x - 0.4, 84.93, 0.8, 2.23, 0.103)
    if (near) w.ledge(0xb49d7a, x - Math.sign(dx) * 0.38, 85.56, 0.036, 0.26, 0.083, 0.151)
  }
  w.ledge(stone, mid, 87.73, 5.46, 0.42, 0.65, 0.25)
  w.ledge(trim, mid, 87.97, 5.64, 0.1, 0.76, 0.27)
  for (let j = -8; j < 8; j++) {
    const edge = (i: number) => w.pt(mid + i * 0.18, 88.01 + 0.52 * (1 - (i / 8) ** 2), 0.34)
    w.b.triangle('flat', stone, edge(j + 1), edge(j), w.pt(mid, 88.007, 0.34))
    w.b.rod(trim, edge(j), edge(j + 1), 0.123)
  }
  for (const dx of [-2.33, 0, 2.33]) {
    sash(w, mid + dx, 88.7, dx === 0 ? 0.8 : 1.58, 2.23, near)
    sash(w, mid + dx, 91.96, 1.44, 1.92, near)
  }
  if (near) {
    // Carved stone surrounds extend from the ribbon course to the cornice.
    for (const dx of [-2.33, 0, 2.33]) {
      for (const side of [-1, 1]) {
        const u = mid + dx + side * 0.813
        w.ledge(stone, u, 93, 0.19, 2.1, 0.14, 0.1)
        for (const y of [92, 93.98]) w.ledge(trim, u, y, 0.288, 0.17, 0.17, 0.114)
      }
    }
    for (const side of [-1, 1]) {
      w.ledge(stone, mid + side * 0.545, 89.84, 0.161, 2.21, 0.149, 0.1)
      for (let j = 0; j < 25; j++) {
        const width = j % 2 ? 0.71 : 0.86
        w.face(
          'flat',
          j % 2 ? 0xbf9266 : 0xb1835b,
          side > 0 ? w.len - width : 0,
          84.53 + 0.378 * j,
          width,
          0.347,
          0.021,
        )
      }
    }
    w.ledge(trim, mid, 90.98, 1.27, 0.19, 0.19, 0.124)
    w.b.solid('ball', stone, ...w.pt(mid, 88.34, 0.47), 0.51, 0.52, 0.33)
  }
  garden(w, parts, near, route)
}

export function lyonHouse(b: Batch, item: Building, near: boolean, route?: Access) {
  if (item.id !== '0009856' || item.p.length !== 25 || item.p[0][0] !== -3198.08 || item.p[4][1] !== -679.04) return
  const parts: Part[] = []
  const f = new Wall(b, ...item.p[0], ...item.p[1])
  // A ~1.7 m westward offset of the survey ring would put a wall across
  // the private stair. Use the 2023 facade plane 12.68 m along the axis.
  const p: Point[] = [
    [-0.86, 0.65],
    [11.74, 0.65],
    [11.74, 5.98],
    [12.68, 5.98],
    [12.68, 17.86],
    [11.74, 17.86],
    [11.74, 23.36],
    [-2.41, 23.36],
    [-2.41, 13.68],
    [0.6, 13.68],
    [0.6, 7.83],
    [-0.86, 7.83],
  ].map(([u, a]) => point(f, u, -a))
  const main = { p, base: 75.6, top: 94.94 }
  parts.push(main)
  roof(b, p, main.top, 0xa39581)
  for (const [i, start] of p.entries()) {
    const w = new Wall(b, ...start, ...p[(i + 1) % p.length])
    const span = w.len
    w.face('flat', stone, 0, main.base, span, sill - main.base)
    if (near && (i <= 5 || i === 11)) bond(w, main.top)
    else w.face('flat', 0xb4875c, 0, sill, span, main.top - sill)
    if (span < 1) continue
    for (const [y, h, d] of [
      [84.36, 0.17, 0.28],
      [91.71, 0.16, 0.19],
      [94.08, 0.28, 0.32],
      [94.63, 0.21, 0.66],
      [94.79, 0.09, 0.72],
    ])
      w.ledge(y > 94 ? trim : stone, span / 2, y, span + d, h, d, 0.43 * d)
    if (near) for (let x = 0.22; x < span; x += 0.48) w.ledge(trim, x, 94.42, 0.117, 0.26, 0.46, 0.28)
    if (i === 0) vallejo(w, parts, near)
    else if (i === 3) lyon(w, parts, near, near ? route : undefined)
    else if (i === 11) {
      for (const y of [84.47, 88.61, 92.02]) sash(w, span - 2.44, y, 1.61, 1.93, near)
    } else if (i === 1 || i === 5) {
      for (const y of [84.45, 88.51]) sash(w, span / 2, y, 1.58, 2.24, near)
      for (const x of [-1.31, 0, 1.31]) sash(w, span / 2 + x, 91.96, 1.05, 1.94, near)
    }
  }
  // The Vallejo bank runs up to the north end of the private terrace.
  const bank = volume(f, 13.69, -5.27, 3.88, 3.15, 78.67, 83.41)
  shell(b, parts, bank.p, bank.base, bank.top, stone, 0x535236)
  if (near) {
    const rng = random(9856)
    for (let j = 0; j < 5; j++) {
      const u = 12.93 + j * 0.5
      for (let k = 0; k < 3; k++) {
        const out = 0.18 + 0.38 * rng() - k * 1.43
        const level = b.at(...point(f, u, out))
        b.solid(
          'crown',
          j % 2 ? 0x485c2f : 0x3d562d,
          ...f.pt(u, level + 0.72 + k * 0.29, out),
          1.55 + 0.46 * rng(),
          1.92 + k * 0.8 + 0.8 * rng(),
          1.76 + 0.49 * rng(),
          6.28 * rng(),
        )
      }
      b.solid('crown', 0x536437, ...f.pt(u, 83.64, -3.88 - 0.52 * rng()), 1.84, 1.65 + 0.86 * rng(), 2.03, 6.28 * rng())
    }
  }
  // Two lower rear projections sit below the upper-storey windows.
  for (const [x, depth, width, top] of [
    [6.38, 5.02, 4.36, 89.02],
    [-0.94, 4.52, 3.21, 88.24],
  ]) {
    const half = width / 2
    const outline = [
      [half, 0],
      [half, depth - 0.95],
      [half - 0.93, depth],
      [0.93 - half, depth],
      [-half, depth - 0.95],
      [-half, 0],
    ]
    shell(
      b,
      parts,
      outline.map(([u, v]) => point(f, x + u, -23.36 - v)),
      80.68,
      top,
      0xb4875c,
    )
  }
  for (const [d, a, width, depth, top] of [
    [5.7, 12, 8.52, 12.84, 95.22],
    [-0.69, 3.94, 1.12, 2.04, 97.17],
    [-1.99, 20, 1.11, 2.12, 97.14],
    [4.5, 20, 1.11, 2.12, 97.1],
  ]) {
    const upper = volume(f, d, -a, width, depth, 94.9, top)
    shell(b, parts, upper.p, upper.base, top, 0xaf8970, 0x83766c)
  }
  return recordProfile(item, parts)
}
