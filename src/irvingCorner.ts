import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, Wall } from './geometry'
import {
  arch,
  bay,
  garage,
  ivory,
  panel,
  point,
  railing,
  ridge,
  roundel,
  shell,
  volume,
  windowPane,
} from './houseDetails'
import { block, sign, type Site } from './marquee'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

// From Irving north along the west side of 21st. The view in the 2016
// sequence often centers the next address. Use the two-story gable, the
// two sets of brick bays and the garage widths to register this row.
const fronts = new Map<string, [number, number, number, number]>([
  ['0004417', [-6635.67, 4, 0, 1]],
  ['0013893', [-6623.9, 8, 6, 7]],
  ['0073504', [-6602.7, 8, 0, 1]],
  ['0050071', [-6602.1, 8, 3, 0]],
  ['0129692', [-6614.57, 9, 5, 6]],
  ['0022717', [-6600.47, 8, 0, 1]],
  ['0128250', [-6615.76, 10, 4, 9]],
  ['0037020', [-6599.93, 9, 0, 1]],
])
const bronze = 0x3a3232,
  red = 0x99332b,
  ochre = 0xdfa350,
  wine = 0x7a332d
function ground(w: Wall, u: number) {
  return w.b.at(...point(w, u, 0.12))
}
function door(w: Wall, u: number, y: number, span: number, metal = bronze) {
  w.face('flat', metal, u - span / 2, y - 0.27, span, 2.88, 0.05)
  w.face('flat', 0x223036, u - span / 2 + 0.092, y + 0.12, span - 0.184, 2.35, 0.068)
  for (const x of [-0.055, 0.055]) w.ledge(0xb9b2a3, u + x, y + 1.15, 0.036, 0.51, 0.09, 0.107)
  w.ledge(metal, u, y + 1.29, 0.067, 2.55, 0.09, 0.084)
}
function bank(s: Site) {
  const { w, parts, lot } = s
  const { p } = lot,
    b = w.b
  const side = new Wall(b, ...p[1], ...p[2])
  const pink = 0xd0b8a8,
    band = 0xa88e79,
    dark = 0x302e32
  // Lower rear roof, taller L along both streets and a cut-in corner doorway.
  const back = point(w, 6.34, -7.54)
  const rear = point(w, 6.34, -23.48)
  const joint = point(side, 15.46, -12.61)
  const rearCorner = point(side, 23.7, -12.61)
  const street = point(w, 6.34, 0)
  const east = point(side, 15.46, 0)
  const a = point(w, w.len - 3.81, 0),
    turn = point(w, w.len - 3.81, -1.42),
    end = point(side, 1.42, 0)
  const base = lot.base - 1.7
  shell(b, parts, [p[0], street, back, rear, p[3]], base, 73.45, pink)
  shell(b, parts, [back, point(w, w.len - 12.66, -7.54), joint, rearCorner, rear], base, 72.28, pink)
  shell(b, parts, [joint, east, p[2], rearCorner], base, 73.68, pink)
  const main = [street, a, turn, end, east, joint, point(w, w.len - 12.66, -7.54), back]
  shell(b, parts, main, base, 75.83, pink)
  shell(b, parts, [a, p[1], end, turn], 70.78, 75.83, pink)
  block(s, w.len - 0.79, w.len, -1.39, 0, base, 70.83, pink)
  const inside = panel(w, w.len - 3.81, w.len - 0.79, -1.42)
  door(inside, 1.5, ground(w, w.len - 2), 2.72, 0x888077)
  // Inward panels behind piers on Irving and the return onto 21st.
  for (let i = 0; i < 6; i++) {
    const u = 8.12 + i * 3.98
    windowPane(w, u, 71.9, 3.33, 2.94, 2, 0.05, dark)
    if (i < 5) windowPane(w, u, 67.79, 3.12, 2.81, 2, 0.05, dark)
    w.ledge(pink, u - 1.89, 73.16, 0.42, 3.79, 0.51, 0.19)
    if (i < 5) w.ledge(pink, u - 1.89, 69.16, 0.42, 3.7, 0.51, 0.19)
  }
  for (const u of [2.55, 10.4]) windowPane(side, u, 71.92, u < 4 ? 3.24 : 1.76, 2.88, 2, 0.045, dark)
  windowPane(side, 2.94, 67.83, 2.84, 2.8, 2, 0.04, dark)
  for (const [f, start, stop] of [
    [w, 6.34, w.len],
    [side, 0, 15.46],
  ] as const) {
    f.ledge(band, (start + stop) / 2, 75.26, stop - start + 1.1, 0.88, 1.46, 0.61)
    f.ledge(ivory, (start + stop) / 2, 75.77, stop - start + 1.15, 0.16, 1.52, 0.63)
  }
  w.ledge(band, (w.len + 6.34) / 2, 71.22, w.len - 5.19, 1.26, 1.58, 0.58)
  side.ledge(band, 4.95, 71.22, 12.32, 1.26, 1.58, 0.58)
  for (const [f, key, u] of [
    [w, 'irving', w.len - 3.62],
    [side, 'avenue', 3.72],
  ] as const) {
    f.ledge(0x07588c, u, 71.21, 7.46, 1.05, 0.19, 1.43)
    sign(s, f, key, u, 70.73, 7.12, 0.96, 1.54, ['Citibank     花旗銀行'], '#fff', '#095991')
  }
  for (const u of [1.47, 4.51]) windowPane(w, u, 68.34, 2.64, 2.09, 3)
  // The salon uses the last section of the side wall, below the lower roof.
  windowPane(side, 17.98, 71.21, 2.04, 1.96, 2, 0.035, dark)
  windowPane(side, 21.64, 71.21, 2.42, 1.96, 2, 0.035, dark)
  for (const u of [19.24, 22.19]) windowPane(side, u, 67.85, 2.28, 2.21, 1, 0.035, dark)
  door(side, 17.08, 67.46, 1.46)
  side.ledge(0x603260, 19.77, 70.55, 7.63, 0.69, 1.17, 0.55)
  sign(s, side, 'salon', 19.77, 70.25, 7.33, 0.6, 1.15, ['Salon de Annie'], '#fff1d1', '#562c57')
}

type House = Site & { access?: Access }
function landing({ access, w }: House, l: number, r: number, back: number, front: number, floor: number) {
  if (access)
    access.colliders.push(
      access.walker.box(
        ...w.pt((l + r) / 2, floor - 0.08, (back + front) / 2),
        r - l,
        0.16,
        front - back,
        w.yaw,
      ),
    )
}

// The stair runs parallel to the wall. Its sloping parapet hides most of
// the treads from the opposite sidewalk. Keep both inside the front apron.
function stairWing(s: House, x: number, dir: number, floor: number, color: number, end: number) {
  const { w, near } = s
  const y = ground(w, x)
  const run = Math.round((floor - y) / 0.18) * 0.26
  const a = x + dir * run
  const stairFace = new Wall(
    w.b,
    ...point(w, x, dir < 0 ? 0.08 : 1.24),
    ...point(w, x, dir < 0 ? 1.24 : 0.08),
  )
  portalSteps(stairFace, floor, run, near, s.access, [])
  const left = Math.min(x, end),
    right = Math.max(x, end)
  block(s, left, right, 0.01, 1.24, s.lot.base - 1, floor, color)
  landing(s, left, right, 0.01, 1.24, floor)
  const f = w.pt(a, y + 0.82, 1.26),
    g = w.pt(x, floor + 0.88, 1.26)
  w.b.quad('flat', color, w.pt(a, y - 0.36, 1.26), w.pt(x, y - 0.36, 1.26), g, f)
  w.b.rod(color, f, g, 0.16, 'matte', 'box')
  block(s, left, right, 1.13, 1.33, floor - 0.05, floor + 0.88, color)
}

function redFront(s: House) {
  const { w, lot, parts } = s
  const f = ground(w, 7.5) + 2.64
  shell(w.b, parts, lot.p, lot.base - 2, 75.86, red)
  for (const side of [-1, 1]) {
    const x = w.len / 2 + side * 2.92
    stairWing(s, x, side, f, red, w.len / 2)
    const garageFace = panel(w, 0, w.len, 1.24)
    garage(garageFace, w.len / 2 + side * 1.42, ground(w, x), 2.33, 0x9a3628, true)
    garageFace.ledge(ochre, w.len / 2 + side * 1.42, f - 0.16, 2.45, 0.1, 0.11, 0.1)
    const u = w.len / 2 + side * 1.52
    arch(w, u, f, 1.05, 1.54, 0.42, 0.042, red, bronze)
    for (let j = 0; j < 4; j++)
      windowPane(w, w.len / 2 + side * (1.29 + 1.43 * j), 73.19, 1.12, 1.87, 2, 0.035, 0xc4906b)
    for (let j = 0; j < 3; j++)
      windowPane(w, w.len / 2 + side * (3.63 + 1.38 * j), f + 0.32, 1.05, 1.72, 1, 0.029, bronze)
    w.ledge(red, w.len / 2 + side * 3.75, 75.9, 7.48, 0.44, 0.45, 0.17)
  }
  const mid = 11.19
  block(s, 7.51, w.len, -0.32, 0, 75.86, 76.58, red)
  block(s, 9.15, 13.23, -0.32, 0, 76.58, 77.25, red)
  block(s, 10.41, 11.97, -0.32, 0, 77.25, 77.78, red)
  w.ledge(ochre, mid, 75.91, 7.02, 0.25, 0.85, 0.32)
  w.ledge(0x60524a, mid, 76.06, 7.12, 0.17, 0.95, 0.37)
  for (let j = 0; j < 14; j++) w.ledge(ochre, 8.05 + j * 0.48, 75.66, 0.16, 0.34, 0.61, 0.16)
  roundel(w, mid, 76.89, 0.34, 16, 0.126)
  w.ledge(red, w.len / 2, 72.53, w.len, 0.19, 0.25, 0.1)
  door(w, 0.61, ground(w, 0.61), 0.76)
  door(w, w.len - 0.61, ground(w, w.len - 0.61), 0.76)
}

function tanFront(s: House) {
  const { w, lot, parts } = s
  const f = ground(w, 5) + 2.5
  const tan = 0xd5bc9a
  shell(w.b, parts, lot.p, lot.base - 2, 75.54, tan)
  stairWing(s, 4.28, -1, f, tan, w.len - 0.04)
  const gate = panel(w, 0, w.len, 1.24)
  garage(gate, 5.96, ground(w, 5.96), 2.66, ivory, true)
  door(w, 6.58, f, 1.32)
  windowPane(w, 2.53, f + 0.5, 4.38, 1.6, 4)
  windowPane(w, 3.8, 73, 5.71, 1.83, 5)
  windowPane(w, 7.17, 73.32, 0.49, 1.26, 1)
  for (const y of [75.27, 75.49, 75.7]) w.ledge(tan, w.len / 2, y, w.len, 0.2, 0.48, 0.08)
  for (const u of [0.53, 3.92, w.len - 0.53]) w.ledge(tan, u, 75.92, 0.92, 0.36, 0.46, 0)
}

function brickFront(s: Site) {
  const { w, lot, parts, near } = s
  const y = ground(w, 3.2)
  const sand = 0xe0bea4
  shell(w.b, parts, lot.p.slice(0, 4), lot.base - 1.5, 76.1, sand)
  w.face('flat', 0x753b30, 0, y - 0.7, w.len, 3.99, 0.022)
  if (near)
    for (let j = 0; j < 25; j++)
      for (let k = 0; k < 23; k++) {
        const u = (k + 0.5 * (j % 2)) * 0.32
        w.face(
          'flat',
          [0x934e3e, 0xad7560, 0x754e48, 0xb28d79, 0x703d34][(3 * j + 7 * k + j * k) % 5],
          u,
          y - 0.24 + j * 0.139,
          0.302,
          0.118,
          0.028,
        )
      }
  arch(w, 3.04, y - 0.26, 2.55, 2.58, 0.34, 0.042, 0x9f7663, 0xb89f86)
  const face = panel(w, 0, w.len, 0.055)
  garage(face, 3.04, y, 4.86, 0xbba48a, false)
  for (let i = 0; i < 4; i++)
    for (let k = 0; k < 5; k++) face.ledge(wine, 1.24 + 1.2 * i, y + 0.2 + k * 0.42, 0.8, 0.083, 0.03, 0.084)
  door(w, 6.56, y, 1.19)
  for (let i = 0; i < 9; i++) w.ledge(0x817b76, 6.03 + i * 0.13, y + 1.14, 0.025, 2.5, 0.025, 0.14)
  for (const u of [1.81, 5.56]) {
    const sides = bay(
      w,
      [
        [u - 1.5, 0],
        [u - 0.81, 0.99],
        [u + 0.81, 0.99],
        [u + 1.5, 0],
      ],
      y + 3.23,
      76.12,
      sand,
      parts,
    )
    for (const [i, f] of sides.entries()) {
      for (const level of [y + 3.74, y + 6.64])
        windowPane(f, f.len / 2, level, f.len - 0.33, 1.87, i === 1 ? 2 : 1)
      f.ledge(wine, f.len / 2, y + 3.22, f.len + 0.06, 0.23, 0.16, 0.05)
      f.ledge(wine, f.len / 2, 76.13, f.len + 0.08, 0.12, 0.19, 0.07)
    }
  }
}

function blueGable(s: House) {
  const { lot, w, parts, near } = s
  const blue = 0x899bb9
  const y = ground(w, 2.4)
  shell(w.b, parts, [...lot.p.slice(0, 3), point(w, 0, -4.3), ...lot.p.slice(5)], lot.base - 1.3, 72.04, blue)
  ridge(w, 0, w.len, 72.04, 73.08, 4.11, 0x737578, blue, false, 0.24)
  parts.push(volume(w, w.len / 2, -1.98, 0.66, 4.18, 72.04, 73.08))
  garage(w, w.len / 2, y, 2.62, ivory, false)
  for (const [u, width] of [
    [0.98, 0.81],
    [2.51, 1.87],
    [4.06, 0.8],
  ])
    windowPane(w, u, 69.85, width, 1.7, 1)
  roundel(w, 2.52, 72.25, 0.16, 12, 0.27)
  for (const x of [0, w.len])
    w.b.rod(ivory, w.pt(x, 72.01, 0.32), w.pt(w.len / 2, 73.04, 0.32), 0.15, 'matte', 'box')
  block(s, -1.05, 0, -4.31, -3.48, lot.base - 1, y + 2.59, blue)
  landing(s, -1.05, 0, -4.31, -3.48, y + 2.59)
  const steps = panel(w, -1.05, 0, -3.48)
  portalSteps(steps, y + 2.59, 3.85, near, s.access, [0.06])
  door(panel(w, -1.05, 0, -4.31), 0.52, y + 2.59, 0.91, ivory)
}

function gate(w: Wall, u: number, y: number, width: number) {
  door(w, u, y, width)
  for (let i = 1; i < 9; i++) {
    const x = u + width * (i / 9 - 0.5)
    w.ledge(0xa39f96, x, y + 1.17, 0.031, 2.57, 0.037, 0.19)
  }
}

function diamond(s: Site) {
  const { lot, w, parts } = s
  const y = ground(w, 4.47),
    brown = 0x975f4a,
    cream = 0xdfc7ae
  shell(w.b, parts, lot.p, lot.base - 1.3, 76.14, brown)
  gate(w, 1, y, 1.14)
  w.face('flat', 0x402e28, 1.92, y - 0.24, 5.31, 2.57, 0.019)
  w.face('flat', brown, 2.02, y - 0.22, 5.11, 2.43, 0.036)
  for (const [r, color, out] of [
    [1.67, cream, 0.06],
    [1.01, brown, 0.083],
  ]) {
    const mid = y + 1.08
    w.b.quad(
      'flat',
      color,
      w.pt(4.57 - r, mid, out),
      w.pt(4.57, mid - r * 0.52, out),
      w.pt(4.57 + r, mid, out),
      w.pt(4.57, mid + r * 0.52, out),
    )
  }
  const f = panel(w, 0, 3.98, 0.96)
  block(s, 0, 3.98, 0, 0.96, 70.07, 76.14, wine)
  f.face('flat', cream, 0.17, 70.28, 3.64, 5.7, 0.016)
  for (const h of [70.89, 73.51]) {
    f.face('flat', wine, 0.59, h - 0.13, 2.8, 1.74, 0.035)
    windowPane(f, 1.99, h, 2.53, 1.48, 3, 0.06)
  }
  for (const h of [70.78, 73.57]) {
    for (const u of [4.56, 7.14]) windowPane(w, u, h, 0.86, 1.61, 1)
    w.ledge(bronze, 5.84, h - 0.12, 3.66, 0.11, 0.83, 0.41)
    railing(w, 5.84, h - 0.08, 3.67, 0.81)
  }
  for (const u of [5.63, 6.05]) {
    w.b.rod(bronze, w.pt(u + 0.48, 70.67, 0.49), w.pt(u - 0.48, 73.46, 0.49), 0.045)
    w.ledge(bronze, u, 75.26, 0.05, 3.66, 0.05, 0.53)
  }
  for (let j = 0; j < 10; j++) {
    w.ledge(bronze, 6.32 - 0.096 * j, 70.76 + 0.28 * j, 0.49, 0.04, 0.14, 0.49)
    w.ledge(bronze, 5.84, 73.76 + 0.32 * j, 0.49, 0.04, 0.06, 0.53)
  }
}

function porch(s: House) {
  const { w, parts, lot, near } = s
  const gray = 0xc8c6bb,
    edge = 0xe5e0d6
  const y = ground(w, 5.29),
    floor = y + 2.51
  // Only the stair projects to vertices 6 and 7. Keep the entry behind the posts.
  shell(w.b, parts, [...lot.p.slice(0, 5), lot.p[9]], lot.base - 1, 75.68, gray)
  block(s, 0, w.len, 0, 0.89, 71.96, 75.68, gray)
  const f = panel(w, 0, w.len, 0.89)
  for (const u of [2.15, 5.35]) windowPane(f, u, 72.72, 1.62, 1.93, 2, 0.028, edge)
  for (const h of [72.08, 72.25, 75.39, 75.62]) f.ledge(edge, w.len / 2, h, w.len + 0.12, 0.14, 0.39, 0.14)
  for (let i = 0; i < 14; i++) f.ledge(edge, 0.24 + 0.54 * i, 75.15, 0.16, 0.29, 0.38, 0.12)
  const panes = bay(
    w,
    [
      [0.08, 0],
      [0.76, 0.87],
      [2.51, 0.87],
      [3.26, 0],
    ],
    y - 0.9,
    71.96,
    gray,
    parts,
  )
  for (const f of panes) windowPane(f, f.len / 2, floor + 0.51, f.len - 0.17, 1.91, 1)
  block(s, 3.25, w.len, 0, 0.94, lot.base - 1, floor, gray)
  landing(s, 3.25, w.len, 0, 0.94, floor)
  for (const u of [3.58, 4.49, 6.06, 7.23])
    w.ledge(ivory, u, (floor + 71.96) / 2, 0.16, 71.96 - floor, 0.16, 0.72)
  for (const u of [4.31, 6.25]) door(w, u, floor, 1.12, ivory)
  for (const u of [3.86, 6.76]) railing(w, u, floor, 1.38, 0.95)
  portalSteps(panel(w, 4.51, 6, 0.94), floor, 3.56, near, s.access)
}

function stucco(s: Site) {
  const { w, lot, parts } = s
  const color = 0xe9d9bd,
    y = ground(w, 3)
  shell(w.b, parts, lot.p, lot.base - 1, 72.42, color)
  garage(w, 2.68, y, 4.46, ivory, false)
  gate(w, 6.67, y, 1.17)
  for (const x of [1.89, 5.61]) windowPane(w, x, 69.51, 2.95, 1.62, 3, 0.034, bronze)
  for (const v of [68.73, 71.88]) w.ledge(ivory, w.len / 2, v, w.len + 0.05, 0.15, 0.36, 0.15)
  for (const u of [0.89, 3.75, 6.58])
    block(s, u - 0.89, u + 0.89, -0.27, 0, 72.42, u === 3.75 ? 72.91 : 72.64, color)
}

const renderers: Record<string, (site: House) => void> = {
  '0004417': bank,
  '0013893': redFront,
  '0073504': tanFront,
  '0050071': brickFront,
  '0129692': blueGable,
  '0022717': diamond,
  '0128250': porch,
  '0037020': stucco,
}
export function irvingCorner(
  b: Batch,
  lot: Building,
  near: boolean,
  owned: MeshLambertMaterial[],
  access?: Access,
) {
  const match = fronts.get(lot.id)
  if (!match || lot.p[0]?.[0] !== match[0] || lot.p.length !== match[1]) return
  const [, , l, r] = match
  const s: House = { lot, w: new Wall(b, ...lot.p[l], ...lot.p[r]), parts: [], near, owned, access }
  renderers[lot.id](s)
  lot.top = Math.max(...s.parts.map((p) => p.top))
  return recordProfile(lot, s.parts)
}
