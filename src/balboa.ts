import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall, roof } from './geometry'
import { arch, bay, ivory, point, shell, volume, windowPane, type Part } from './houseDetails'
import { entry, shopWindow } from './judahShops'
import { recordProfile } from './surveyLevels'
import { artwork } from './waterfrontGeometry'

// The laser scan puts the tower axis 10.85 m east of the footprint's
// southwest corner. The party walls in the city inventory miss the actual
// facade breaks. Use one street axis for the theater and both neighbors.
const sites = new Map<string, [number, number]>([
  ['0008879', [-7995.3, 7]],
  ['0029931', [-8014.09, 7]],
  ['0015213', [-7985.78, 5]],
  ['0035039', [-7976.22, 6]],
  ['0037996', [-7968.99, 10]],
])
const stucco = 0xf4e2bc,
  molding = 0xdfc79e,
  gold = 0xe7b162,
  oxblood = 0x8d342c,
  bronze = 0x5d3027
type Site = {
  w: Wall
  lot: Building
  parts: Part[]
  near: boolean
  owned: MeshLambertMaterial[]
}

function offset(w: Wall, l: number, r: number, v: number) {
  return new Wall(w.b, ...point(w, l, v), ...point(w, r, v))
}
function block(
  { w, parts }: Site,
  l: number,
  r: number,
  back: number,
  front: number,
  base: number,
  top: number,
  tint: number,
) {
  const q = volume(w, (l + r) / 2, (back + front) / 2, r - l, front - back, base, top)
  shell(w.b, parts, q.p, base, top, tint)
}

// Fixed lettering only. Keep the show board independent of today's program.
function sign(
  s: Site,
  w: Wall,
  key: string,
  u: number,
  y: number,
  width: number,
  h: number,
  out: number,
  lines: string[],
  ink: string,
  bg: string,
) {
  if (!s.near || typeof document === 'undefined') return
  const vertical = lines.length > 4
  const W = vertical ? 192 : 1024,
    H = vertical ? 1536 : Math.round((1024 * h) / width)
  const id = artwork(w.b, 'balboa-' + key, W, H, (g) => {
    g.fillStyle = bg
    g.fillRect(0, 0, W, H)
    const step = H / lines.length
    g.fillStyle = ink
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = 'bold ' + Math.round(step * 0.88) + 'px Arial'
    for (const [i, line] of lines.entries()) g.fillText(line, W / 2, (i + 0.54) * step, W * 0.9)
  })
  s.owned.push(w.b.materials[id] as MeshLambertMaterial)
  w.face(id, 0xffffff, u - width / 2, y, width, h, out)
}

function marquee(s: Site) {
  const { w, parts, near } = s,
    b = w.b
  const c = 10.85
  const shape: Point[] = [
    [7.38, 0.49],
    [7.38, 1.46],
    [c, 4.45],
    [14.32, 1.46],
    [14.32, 0.49],
  ]
  const ring = shape.map(([u, v]) => point(w, u, v))
  const base = 58.44,
    top = 60.32
  parts.push({ p: ring, base, top })
  roof(b, ring, top, bronze)
  for (let i = 1; i < ring.length - 1; i++)
    b.triangle(
      'flat',
      0x603933,
      w.pt(shape[0][0], base, shape[0][1]),
      w.pt(shape[i][0], base, shape[i][1]),
      w.pt(shape[i + 1][0], base, shape[i + 1][1]),
    )
  for (const [j, a] of ring.entries()) {
    const side = new Wall(b, ...a, ...ring[(j + 1) % ring.length])
    const span = side.len
    side.face('flat', oxblood, 0, base, span, top - base)
    if (j !== 1 && j !== 2) continue
    side.face('flat', ivory, 0.09, 58.69, span - 0.18, 1.29, 0.03)
    for (const y of [58.52, 58.64, 60.02, 60.19]) side.ledge(oxblood, span / 2, y, span, 0.083, 0.14, 0.077)
    if (near) {
      sign(
        s,
        side,
        'board-' + j,
        span / 2,
        58.69,
        span - 0.22,
        1.29,
        0.041,
        ['BALBOA', 'THEATRE', 'SAN FRANCISCO'],
        '#242025',
        '#fff7da',
      )
      for (const h of [59.12, 59.55]) side.ledge(bronze, span / 2, h, span - 0.14, 0.024, 0.024, 0.058)
      for (let k = 0; k < 22; k++)
        side.face('unlit', 0xffdd92, ((k + 0.34) * span) / 22, 58.54, 0.058, 0.054, 0.154)
    }
  }
  for (const [u, v] of shape.slice(1, 4)) {
    b.post(oxblood, ...w.pt(u, 58.36, v), 2.17, 0.33)
    if (near) for (let j = 0; j < 11; j++) b.post(gold, ...w.pt(u, 58.58 + j * 0.151, v), 0.048, 0.35)
  }
  for (const u of [7.82, 13.88])
    b.rod(bronze, w.pt(u, 62.46, 0.55), w.pt(u, 60.25, 1.46 + (0.44 * 2.99) / 3.47), 0.047)
  // Projecting blade with readable faces in both travel directions.
  block(s, c - 0.15, c + 0.15, 0.46, 1.98, 60.27, 68.7, oxblood)
  for (const d of [-1, 1]) {
    const x = c + 0.15 * d
    const side = new Wall(b, ...point(w, x, 1.22 + 0.76 * d), ...point(w, x, 1.22 - 0.76 * d))
    sign(s, side, 'blade-' + d, 0.76, 60.79, 1.38, 7.57, 0.019, [...'BALBOA'], '#ffe8af', '#8b2e26')
    for (const u of [0.065, 1.455]) side.ledge(gold, u, 64.5, 0.036, 8.19, 0.04, 0.036)
    for (const y of [60.68, 68.44]) side.ledge(gold, 0.76, y, 1.46, 0.049, 0.04, 0.036)
  }
  for (const h of [60.66, 68.52]) w.ledge(oxblood, c, h, 0.45, 0.15, 1.66, 1.22)
}

function theater(s: Site) {
  const { w, lot, parts, near } = s,
    b = w.b
  const back = lot.p
  const floor = lot.base - 0.64
  // Recess the three entrance banks so the player can walk under the canopy.
  shell(
    b,
    parts,
    [
      back[0],
      back[1],
      back[2],
      back[3],
      point(w, 0, -16.02),
      point(w, 1.49, -16.02),
      point(w, 1.49, -2.87),
      point(w, 19.91, -2.87),
      point(w, 19.91, -20.94),
      point(w, 18.34, -20.94),
    ],
    floor,
    60.01,
    stucco,
  )
  block(s, 1.49, 8.45, -20.55, -2.87, 60.01, 62.44, stucco)
  block(s, 15.36, 19.91, -20.94, -2.87, 60.01, 62.44, stucco)
  block(s, 8.45, 15.36, -10.36, -2.87, 60.01, 62.75, stucco)
  block(s, 1.49, 19.91, -2.87, 0.36, 58.37, 62.5, stucco)
  block(s, 1.49, 19.91, 0.02, 0.39, 62.5, 63.08, stucco)
  for (const [l, r] of [
    [1.49, 3.41],
    [7.11, 8.18],
    [13.52, 14.59],
    [18.15, 19.91],
  ])
    block(s, l, r, -2.87, 0.36, floor, 58.37, stucco)
  const inset = offset(w, 0, 19.91, -2.87)
  for (const [l, r] of [
    [3.41, 7.11],
    [8.18, 13.52],
    [14.59, 18.15],
  ]) {
    const mid = (l + r) / 2
    inset.face('flat', 0x2e2626, l, floor, r - l, 58.37 - floor, 0.025)
    if (near) {
      for (const x of [mid - 0.55, mid + 0.55]) entry(inset, x, 1.08, 2.48, bronze, 0.06)
      for (const x of [l + 0.31, r - 0.31]) shopWindow(inset, x, 0.54, 55.68, 58.14, 1, bronze)
      w.ledge(0x664237, mid, 58.33, r - l, 0.08, 3.25, -1.25)
    }
  }
  block(s, 6.89, 14.81, -7.91, 0.57, 62.5, 63.76, stucco)
  block(s, 6.89, 14.81, -0.03, 0.58, 58.38, 65.06, stucco)
  // A scalloped masonry parapet continues behind the two-sided vertical sign.
  const cap = (x: number, half: number, rise: number, front: number) => {
    const h = (i: number) => 65.06 + rise * Math.sin((Math.PI * i) / 12) ** 2
    for (let j = 0; j < 12; j++) {
      const a = x - half + (j * half) / 6,
        c = a + half / 6
      for (const d of [-0.03, front])
        b.quad('flat', stucco, w.pt(a, 65.03, d), w.pt(c, 65.03, d), w.pt(c, h(j + 1), d), w.pt(a, h(j), d))
      b.quad(
        'flat',
        molding,
        w.pt(a, h(j), front),
        w.pt(c, h(j + 1), front),
        w.pt(c, h(j + 1), -0.03),
        w.pt(a, h(j), -0.03),
      )
    }
  }
  cap(10.85, 2.65, 1.16, 0.58)
  for (const x of [9.08, 12.62]) arch(w, x, 59.94, 0.39, 0.96, 0.4, 0.6, molding, 0x474642)
  windowPane(w, 10.85, 60, 1.84, 1.39, 2, 0.604, molding)
  for (const x of [7.58, 14.12]) {
    w.ledge(stucco, x, 61.68, 1.27, 6.79, 0.46, 0.526)
    arch(w, x, 63.53, 0.24, 0.86, 0.25, 0.77, molding, 0xb9a183)
    cap(x, 0.635, 0.39, 0.756)
  }
  for (const x of [1.49, 14.81]) {
    const end = x < 5 ? 6.89 : 19.91
    for (const h of [58.45, 61.79, 62.38, 63.02])
      w.ledge(molding, (end + x) / 2, h, end - x, 0.075, 0.17, 0.42)
    if (near)
      for (let j = 0; j < 10; j++) {
        const mid = x + ((j + 0.5) * (end - x)) / 10
        b.quad(
          'flat',
          0xe0c7a1,
          w.pt(mid - 0.225, 62.09, 0.424),
          w.pt(mid, 61.87, 0.424),
          w.pt(mid + 0.225, 62.09, 0.424),
          w.pt(mid, 62.31, 0.424),
        )
      }
  }
  for (const x of [2.38, 3.91, 6.24, 15.32, 17.59, 19.18]) {
    arch(w, x, 60.04, 0.31, 0.91, 0.31, 0.424, molding, 0x3c4243)
    if (near) {
      w.ledge(molding, x, 60.97, 0.64, 0.063, 0.06, 0.48)
      w.ledge(molding, x, 60.03, 0.82, 0.095, 0.16, 0.49)
    }
  }
  for (const x of [5.07, 16.42]) windowPane(w, x, 60, 1.23, 1.39, 2, 0.391, molding)
  if (near) {
    w.face('flat', molding, 1.97, 55, 1.12, 2.31, 0.39)
    for (const x of [7.61, 14.08]) {
      w.ledge(bronze, x, 56.93, 0.86, 1.32, 0.11, 0.421)
      w.face('flat', ivory, x - 0.38, 56.33, 0.76, 1.19, 0.49)
      w.face('flat', x < 10 ? 0x45717a : 0x683951, x - 0.32, 56.51, 0.64, 0.96, 0.499)
      w.face('flat', ivory, x - 0.23, 57.29, 0.46, 0.047, 0.5)
      b.triangle(
        'flat',
        gold,
        w.pt(x - 0.31, 56.54, 0.502),
        w.pt(x + 0.24, 57.17, 0.502),
        w.pt(x + 0.17, 56.54, 0.502),
      )
    }
  }
  marquee(s)
}

function apartments(s: Site) {
  const { w, lot, parts, near } = s
  const peach = 0xf4d6b7,
    cream = 0xfff2d7,
    p = lot.p
  shell(
    w.b,
    parts,
    [p[0], p[1], p[2], point(w, 1.49, 0), point(w, 1.49, -16.02), point(w, -0.11, -16.02)],
    54.76,
    64.95,
    peach,
  )
  block(s, -8.81, 1.49, -15.96, -3.2, 64.95, 67.31, peach)
  const faces = bay(
    w,
    [
      [-4.37, 0],
      [-3.52, 1.04],
      [-0.13, 1.04],
      [1.04, 0],
    ],
    61.42,
    65.12,
    peach,
    parts,
  )
  for (const [j, f] of faces.entries()) {
    f.ledge(cream, f.len / 2, 61.54, f.len + 0.06, 0.19, 0.28, 0.063)
    f.ledge(cream, f.len / 2, 65.08, f.len + 0.12, 0.14, 0.26, 0.081)
    if (near) windowPane(f, f.len / 2, 62.1, f.len - 0.37, 1.89, j === 1 ? 2 : 1, 0, cream)
  }
  if (!near) return
  w.ledge(cream, -3.86, 61.38, 10.67, 0.12, 0.16, 0.09)
  windowPane(w, -7.15, 62.17, 2.61, 1.76, 2, 0, cream)
  for (const x of [-5.78, -2.06]) windowPane(w, x, 59.12, 3.31, 1.85, 4, 0, cream)
  for (const x of [-8.14, -4.88, 0.26]) entry(w, x, 1.14, 2.52, 0x8b8d7d)
  for (const [x, width] of [
    [-6.56, 1.71],
    [-2.24, 3.68],
  ]) {
    shopWindow(w, x, width, 55.73, 57.98, 2, cream)
    w.face('flat', 0xd8d1c2, x - width / 2 + 0.09, 55.82, width - 0.18, 2.08, 0.068)
  }
}

function tileShop(s: Site) {
  const { w, near, parts } = s
  const rose = 0xab7f70,
    brown = 0x67493f
  block(s, 19.91, 30.1, -20.94, 0.84, 54.8, 59.62, rose)
  block(s, 19.91, 30.1, -20.94, -4.22, 59.62, 62.32, rose)
  const a = w.pt(19.91, 59.62, 1.17),
    b = w.pt(30.1, 59.62, 1.17),
    c = w.pt(30.1, 62.32, -4.22),
    d = w.pt(19.91, 62.32, -4.22)
  w.b.quad('flat', 0x8f4438, a, b, c, d)
  w.b.triangle('flat', rose, a, d, w.pt(19.91, 59.62, -4.22))
  w.b.triangle('flat', rose, b, c, w.pt(30.1, 59.62, -4.22))
  const f = offset(w, 0, 30.1, 0.84)
  f.ledge(brown, 25.005, 58.69, 10.14, 1.78, 0.26, 0.09)
  f.ledge(0xd1a889, 25, 59.58, 10.24, 0.13, 0.43, 0.23)
  if (!near) return
  for (let j = 0; j < 52; j++) {
    const x = 20 + j * 0.196
    w.b.rod(
      [0x99574c, 0xa76152, 0xb56d59][j % 3],
      w.pt(x, 59.66, 1.19),
      w.pt(x, 62.36, -4.21),
      0.115,
      'matte',
      'post',
    )
  }
  for (let j = 0; j < 42; j++) f.ledge(0x422f2a, 22.81 + j * 0.109, 58.91, 0.053, 1.18, 0.13, 0.244)
  for (const x of [21.39, 28.92]) entry(f, x, 1.51, 2.55, bronze)
  shopWindow(f, 25, 4.88, 56.06, 57.94, 3, bronze)
  f.ledge(0x66352f, 25, 56, 5.13, 0.12, 0.25, 0.105)
  for (const x of [23.35, 25.02, 26.65]) f.face('flat', 0x9caba9, x - 0.69, 56.19, 1.38, 1.28, 0.066)
  sign(s, f, 'kims', 21.49, 58.35, 2.45, 0.77, 0.26, ["KIM'S", 'RESTAURANT'], '#fbebd1', '#443830')
  sign(s, f, 'purple', 28.67, 58.37, 2.31, 0.8, 0.26, ['Purple Kow'], '#f0d9e9', '#674460')
}

function cafe(s: Site, red: boolean) {
  const { lot, w, near, parts } = s
  const left = red ? 37.6 : 30.1,
    right = red ? 45.17 : 37.6,
    mid = (left + right) / 2,
    span = right - left
  const tint = red ? 0xa44936 : 0x923839,
    canopy = red ? 0xb91c2b : 0x326eaa
  const top = red ? 62.38 : 61.13
  const p = lot.p
  shell(
    w.b,
    parts,
    [...p.slice(0, red ? 6 : 2), point(w, left, 1.14), point(w, right, 1.14)],
    54.61,
    red ? 61.03 : 60.35,
    tint,
  )
  block(s, left, right, red ? -0.62 : 0.68, 1.14, red ? 61.03 : 60.35, top, tint)
  const f = offset(w, 0, 46, 1.14)
  f.ledge(red ? 0xaf674a : ivory, mid, top - 0.06, span, 0.14, 0.34, 0.12)
  shopWindow(f, mid, span - 0.66, red ? 56.24 : 55.86, 58.49, 5)
  f.ledge(0x333132, mid, 55.49, span - 0.61, red ? 1.47 : 0.71, 0.21, 0.024)
  const lip = red ? 58.18 : 57.99
  f.ledge(canopy, mid, lip + 0.36, span - 0.28, 0.72, 1.03, 0.46)
  parts.push(volume(f, mid, 0.46, span - 0.28, 1.03, lip, lip + 0.72))
  f.b.quad(
    'flat',
    canopy,
    f.pt(left + 0.14, lip + 0.72, 0.98),
    f.pt(right - 0.14, lip + 0.72, 0.98),
    f.pt(right - 0.14, lip + 1.28, 0),
    f.pt(left + 0.14, lip + 1.28, 0),
  )
  for (const u of [left + 0.14, right - 0.14])
    f.b.triangle('flat', canopy, f.pt(u, lip + 0.72, 0.98), f.pt(u, lip + 1.28, 0), f.pt(u, lip + 0.72, 0))
  if (!near) return
  entry(f, mid - 0.83, 1.3, 2.63, 0x22272b, 0.136)
  sign(
    s,
    f,
    lot.id,
    mid,
    lip + 0.065,
    span - 0.42,
    0.6,
    1,
    red ? ['FUWA DUMPLING    福娃饺子'] : ['Phở  Kim Sơn'],
    '#fff1d7',
    red ? '#b91522' : '#2c679d',
  )
  if (red) {
    for (const u of [38.43, 40.36, 42.29, 44.22]) f.b.post(0xc42c29, ...f.pt(u, 57.55, 0.59), 0.44, 0.29)
    f.ledge(0xd0a493, mid, 60.85, span, 0.095, 0.18, 0.08)
    f.ledge(0x873a29, right - 0.39, 61.53, 0.22, 0.84, 1.41, 0.67)
  } else {
    for (const y of [59.69, 60.52]) f.ledge(0xf5d6b4, mid, y, span - 0.76, 0.061, 0.073, 0.05)
    for (const u of [left + 0.39, right - 0.39]) f.ledge(0xf5d6b4, u, 60.11, 0.06, 0.88, 0.082, 0.05)
    for (let i = 0; i < 26; i++) f.ledge(ivory, left + 0.12 + i * 0.29, 60.88, 0.11, 0.16, 0.19, 0.084)
  }
}

// Sparse low planting is visible at the curb in place of the canopy
// generated for these inventory points. Never move unrelated trees.
const planters = new Map<number, number>([
  [-8017.2, 550.3],
  [-8012.3, 550.4],
  [-7993.8, 552.6],
  [-7990.9, 552.6],
  [-7987.6, 553.4],
  [-7983.8, 553.9],
  [-7979.8, 554.2],
  [-7976.8, 554.2],
  [-7972.8, 554.7],
])
export function balboaPlanter(x: number, z: number) {
  return planters.get(x) === z
}

function plants(s: Site) {
  const { w, near } = s
  const ranges: Record<string, number[]> = {
    '0029931': [-0.92],
    '0008879': [3.96],
    '0015213': [22.59, 25.48, 28.84],
    '0035039': [32.67, 36.68],
    '0037996': [39.67, 43.69],
  }
  for (const u of ranges[s.lot.id]) {
    const [x, z] = point(w, u, u < 26 ? 4.32 : 4.66),
      y = w.b.at(x, z)
    w.b.box(0x775a49, x, y + 0.023, z, 1.33, 0.081, 0.83, w.yaw)
    const tall = u < 30
    const h = tall ? 1.75 : 0.24
    if (tall) w.b.post(0x684835, x, y - 0.17, z, h + 0.17, 0.104)
    if (near) {
      for (let j = 0; j < 5; j++) {
        const height = u === 28.84 ? 0.71 : j % 2 ? 0.41 : 0.28
        w.b.solid(
          'crown',
          [0x46552e, 0x727135, 0x884e33][j % 3],
          x + 0.23 * (j - 2),
          y + height * 0.41,
          z + 0.14 * Math.sin(j * 2.4),
          0.47,
          height,
          0.53,
          j,
        )
      }
      if (tall) w.b.solid('crown', 0x53572a, x, y + h + 0.05, z, 0.55, 0.53, 0.56, u)
      for (let j = 0; j < 52; j++) {
        const angle = j * 2.4,
          dx = Math.cos(angle),
          dz = Math.sin(angle)
        w.b.triangle(
          'flat',
          [0x777934, 0x62692d, 0x848345][j % 3],
          [x + 0.12 * dz, y + h, z - 0.12 * dx],
          [x - 0.12 * dz, y + h, z + 0.12 * dx],
          [x + 0.54 * dx, y + h + (j % 6) * 0.14 - 0.19, z + 0.54 * dz],
        )
      }
    }
  }
}

export function balboaBuilding(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const match = sites.get(lot.id)
  if (!match || lot.p[0]?.[0] !== match[0] || lot.p.length !== match[1]) return
  const w = new Wall(b, -8015.83, 545.7, -7998.18, 547.4)
  const s: Site = { w, lot, near, owned, parts: [] }
  if (lot.id === '0008879') theater(s)
  else if (lot.id === '0029931') apartments(s)
  else if (lot.id === '0015213') tileShop(s)
  else cafe(s, lot.id === '0037996')
  plants(s)
  lot.top = Math.max(...s.parts.map((q) => q.top))
  return recordProfile(lot, s.parts)
}
