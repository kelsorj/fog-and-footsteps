import { RepeatWrapping } from 'three'
import { Wall, random, type Point } from './geometry'
import { arch, panel, point, ridge, shrub, volume } from './houseDetails'
import { block, sign, type Site } from './marquee'
import { portalSteps, type Access } from './portalSteps'
import { canvasMaterial } from './waterfrontGeometry'
import { clockDial } from './clockDial'
import { urbanTrees } from './trees'

const brick = 0x984f3e,
  dark = 0x703c32,
  trim = 0xb6684d,
  stone = 0xe1ceb3,
  iron = 0x382e29,
  slate = 0x48444a,
  floor = 30.05

// The clock faces California. The two tower sides have louvers but no dial.
function materials(s: Site) {
  if (!s.near || typeof document === 'undefined') return
  const { g, map, material } = canvasMaterial(512, 512)
  const rand = random(2205)
  g.fillStyle = '#ae7d65'
  g.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 32; i++)
    for (let j = -1; j < 16; j++) {
      const v = Math.floor(rand() * 24)
      g.fillStyle = 'rgb(' + (138 + v) + ',' + (66 + v) + ',' + (49 + v) + ')'
      g.fillRect(j * 32 + 16 * (i % 2), i * 16, 31, 15)
    }
  map.wrapS = map.wrapT = RepeatWrapping
  const clock = clockDial()
  s.w.b.materials.cathedralBrick = material
  s.w.b.materials.cathedralClock = clock
  s.owned.push(material, clock)
}

function masonry(w: Wall, y: number, top: number) {
  if (!w.b.materials.cathedralBrick) return
  w.face('cathedralBrick', 0xffffff, 0, y, w.len, top - y, 0.009, [0, 0, w.len / 3.52, (top - y) / 2.72])
}

function bellTower(s: Site) {
  const { w, near } = s
  // Front edge at Z -17.75. The belfry rises another 12 m above the nave.
  block(s, -3.4, 3.4, -3.43, 3.25, 25, 59.7, brick)
  const corners: Point[] = [
    [-3.4, 3.25],
    [3.4, 3.25],
    [3.4, -3.43],
    [-3.4, -3.43],
  ]
  for (const [i, q] of corners.entries()) {
    const face = new Wall(w.b, ...point(w, ...q), ...point(w, ...corners[(i + 1) % 4]))
    const m = face.len / 2
    masonry(face, 28.5, 59.68)
    for (const u of [0.25, face.len - 0.25]) {
      face.ledge(trim, u, 44, 0.64, 31.6, 0.55, 0.12)
      face.ledge(brick, u, 44, 0.42, 31.6, 0.6, 0.13)
      for (const h of [30.7, 38.2, 45.4, 52.1, 59.5]) face.ledge(dark, u, h, 0.72, 0.22, 0.72, 0.13)
    }
    for (const u of [m - 0.98, m + 0.98]) {
      arch(face, u, 52.95, 0.78, 3.5, 1.36, 0.075, trim, 0x231f21, true)
      if (near) for (let j = 0; j < 12; j++) face.ledge(slate, u, 53.04 + j * 0.31, 1.49, 0.08, 0.16, 0.16)
    }
    face.ledge(dark, m, 52.62, face.len - 0.58, 0.19, 0.26, 0.12)
    face.ledge(trim, m, 59, face.len, 0.22, 0.3, 0.11)
    if (near) for (let j = 0; j < 13; j++) face.ledge(trim, m + 0.44 * (j - 6), 58.7, 0.2, 0.4, 0.22, 0.11)
    if (i === 0) {
      w.b.rod(iron, face.pt(m, 49.1, 0.04), face.pt(m, 49.1, 0.24), 3.98, 'matte', 'wheel')
      if (w.b.materials.cathedralClock)
        face.face('cathedralClock', 0xffffff, m - 1.85, 47.25, 3.7, 3.7, 0.256)
      else w.b.rod(stone, face.pt(m, 49.1, 0.24), face.pt(m, 49.1, 0.27), 3.62, 'matte', 'wheel')
      face.ledge(iron, m, 45.43, 3.96, 1.06, 0.16, 0.105)
      sign(
        s,
        face,
        'hours',
        m,
        44.98,
        3.86,
        0.91,
        0.192,
        ['SON, OBSERVE THE TIME', 'AND FLY FROM EVIL'],
        '#dfbd72',
        '#292627',
      )
      arch(face, m, 40.1, 0.53, 1.67, 0.83, 0.045, dark, 0x432e28, true)
      face.ledge(stone, m, 40.06, 1.23, 0.22, 0.46, 0.23)
      w.b.solid('cone', stone, ...face.pt(m, 40.92, 0.21), 0.65, 1.68, 0.58)
      w.b.solid('ball', stone, ...face.pt(m, 41.65, 0.21), 0.31, 0.4, 0.32)
    }
    const [x, z] = point(w, ...q)
    w.b.post(trim, x, 59.4, z, 1.02, 0.86)
    w.b.solid('cone', slate, x, 60.94, z, 0.96, 1.06, 0.96, Math.PI / 4)
  }
  w.ledge(dark, 0, 59.86, 6.84, 0.32, 6.78, -0.09)
  w.ledge(trim, 0, 60.25, 1.31, 0.74, 1.29, 2.7)
  w.ledge(iron, 0, 61.87, 0.23, 2.9, 0.28, 2.7)
  w.ledge(iron, 0, 62.19, 1.76, 0.23, 0.28, 2.7)
}

function entry(s: Site, access?: Access) {
  const { w, near, parts } = s
  const portal = panel(w, -2.78, 2.78, 3.25)
  portal.face('flat', stone, 0, 29.3, 5.56, 8.82, 0.045)
  for (const [i, r] of [2.08, 1.83, 1.58, 1.36].entries()) {
    arch(
      portal,
      2.78,
      floor,
      r,
      3.35,
      1.35 + r * 0.48,
      0.11 + 0.09 * i,
      i % 2 ? stone : 0xc8b496,
      i === 3 ? 0x271e1e : 0x664e40,
      true,
    )
  }
  sign(
    s,
    portal,
    'church',
    2.78,
    36.65,
    4.48,
    0.94,
    0.08,
    ['OLD ST. MARY’S', 'CATHEDRAL'],
    '#664130',
    '#e1ceb3',
  )
  portal.ledge(stone, 2.78, 38.05, 5.67, 0.25, 0.41, 0.16)
  portal.ledge(iron, 2.78, 33.1, 2.6, 0.19, 0.14, 0.42)
  for (const d of [-1, 1]) {
    const u = 2.78 + 2.32 * d
    portal.ledge(iron, u, 32.45, 0.095, 1.52, 0.18, 0.22)
    portal.ledge(0xffe2a2, u, 32.85, 0.31, 0.52, 0.34, 0.36)
    portal.ledge(iron, u, 33.16, 0.41, 0.13, 0.45, 0.36)
    portal.ledge(0x503325, 2.78 + d * 0.64, 31.52, 1.25, 2.91, 0.09, 0.41)
    for (const y of [30.76, 32.09]) portal.ledge(0x372721, 2.78 + d * 0.64, y, 0.92, 1.06, 0.08, 0.47)
    portal.ledge(0xb79554, 2.78 + d * 0.17, 31.27, 0.055, 0.34, 0.11, 0.54)
  }
  // A center flight and narrower aisles descend to different heights on the hill.
  for (const [u, span, start, run] of [
    [0, 4.44, 3.25, 3.06],
    [-6.29, 2.51, 0, 2.26],
    [6.29, 2.51, 0, 4.16],
  ]) {
    const end = start + 0.93
    w.ledge(stone, u, floor - 0.24, span, 0.48, 0.93, start + 0.465)
    if (access)
      access.colliders.push(access.walker.box(...w.pt(u, floor - 0.1, start + 0.465), span, 0.2, 0.93, w.yaw))
    portalSteps(
      panel(w, u - span / 2, u + span / 2, end),
      floor,
      run,
      near,
      access,
      [0.1, span - 0.1],
      0xc7b7a8,
    )
    for (const side of [-1, 1]) {
      const a = u + side * (span / 2 + 0.31)
      w.ledge(dark, a, 28.42, 0.6, 3.8, end, start ? end / 2 : 0.465)
      w.ledge(trim, a, 30.35, 0.64, 0.12, end + 0.05, end / 2)
      parts.push(volume(w, a, end / 2, 0.6, end, 25, 30.4))
    }
  }
}

function tracery(w: Wall, u: number, y: number, half: number, h: number) {
  arch(w, u, y, half, h, half * 1.36, 0.065, dark, 0x28313b, true)
  for (let i = -1; i <= 1; i++)
    w.ledge(0xbb9c82, u + i * half * 0.5, y + h * 0.52, 0.067, h * 1.04, 0.11, 0.125)
  w.ledge(stone, u, y - 0.08, 2 * half + 0.39, 0.16, 0.34, 0.12)
  w.ledge(dark, u, y + h * 0.65, half * 2, 0.09, 0.1, 0.14)
}

export function cathedral(s: Site, access?: Access) {
  const { w, near, parts } = s
  materials(s)
  // Coordinates along California from the tower center. The cross gable
  // extends farther east than the nave. Leave the side courtyard open.
  block(s, -10.5, 10.5, -43, 0, 18.6, 41.1, brick)
  block(s, -13, -10.5, -40.3, -28.9, 23, 41.1, brick)
  block(s, 10.5, 21, -43, -29, 18.6, 40.83, brick)
  block(s, 20.48, 28.56, -35.55, -19.7, 18.6, 34.55, brick)
  block(s, 10.5, 14.4, -4.6, -0.62, 20.4, 37.62, brick)
  ridge(w, -10.5, 10.5, 41.1, 47.93, 43, slate, brick, false)
  ridge(panel(w, 0, 1, -28.9), -13, 21, 40.88, 45.66, 12.64, slate, brick, true, 0.09)
  ridge(panel(w, 0, 1, -19.7), 20.48, 28.56, 34.55, 37.27, 15.85, slate, brick, false)
  parts.push(
    volume(w, 0, -21.5, 20.99, 43, 41.1, 47.93),
    volume(w, 4, -35.23, 34, 12.64, 40.88, 45.66),
    volume(w, 24.52, -27.62, 8.08, 15.85, 34.55, 37.27),
  )
  masonry(panel(w, -10.5, 10.5, 0), 26, 41.1)
  for (const d of [-1, 1]) {
    const u = d * 6.29
    const side = new Wall(w.b, ...wSide(d, 0), ...wSide(d, 28.9))
    function wSide(dir: number, t: number): Point {
      return point(w, dir * 10.5, dir === 1 ? -t : t - 28.9)
    }
    masonry(side, 25.15, 41.1)
    side.ledge(dark, 14.45, 40.85, 29, 0.56, 0.5)
    for (let j = 0; j < 6; j++) {
      const x = 2.52 + j * 4.72
      side.ledge(trim, x - 2.19, 33.68, 0.5, 14.28, 0.67)
      side.face('flat', iron, x - 1, 26.62, 2, 1.76, 0.04)
      if (near) tracery(side, x, 31, 1.13, 5.2)
      else side.face('flat', 0x29333d, x - 1.12, 31, 2.24, 6.55, 0.025)
    }
    w.ledge(dark, d * 10.13, 34.46, 0.9, 14.44, 0.86, 0.1)
    w.ledge(trim, d * 10.13, 41.89, 1.07, 0.45, 1, 0.1)
    w.b.rod(dark, w.pt(0, 47.86, 0.14), w.pt(d * 10.6, 40.98, 0.14), 0.3, 'matte', 'box')
    tracery(w, u, 36.67, 0.89, 2.76)
    arch(w, u, floor, 1.24, 2.94, 1.86, 0.13, dark, 0x311f1f, true)
    w.ledge(iron, u, 32.63, 2.35, 0.11, 0.13, 0.19)
    w.ledge(brick, d * 8.6, 31.78, 0.6, 8.72, 0.76, 0.15)
    if (near) for (let j = 0; j < 7; j++) shrub(w, d * (7.98 + j * 0.62), 4.18, 1)
  }
  const west = new Wall(w.b, 295, -61.3, 295, -49.9)
  masonry(west, 26, 41.1)
  tracery(west, 5.7, 31, 3.13, 6.61)
  west.ledge(stone, 5.7, 30.76, 10.85, 0.32, 0.42, 0.1)
  for (const u of [2, 5.7, 9.4]) west.face('flat', iron, u - 1, 26.04, 2, 2.74, 0.04)
  const annex = panel(w, 20.48, 28.56, -19.7)
  for (const x of [1.36, 4.04, 6.72])
    for (const y of [24.2, 27.7, 31.2]) annex.face('flat', slate, x - 0.54, y, 1.08, 1.96, 0.045)
  bellTower(s)
  entry(s, access)
  if (near)
    urbanTrees(w.b, [
      [296.1, -30, 12],
      [296, -39, 14],
      [295.7, -46, 12],
      [316.3, -16.7, 8.4],
    ])
}
