// Battery, Front, Vallejo and Broadway. Heights are city elevations from
// 2023 USGS returns, with the doors and bay groups taken from street views.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { ivory, panel, point, shell, type Part } from './houseDetails'
import { light } from './clayEast'
import { artwork } from './waterfrontGeometry'
import { recordProfile } from './surveyLevels'

type Site = { b: Batch; near: boolean; parts: Part[]; owned: MeshLambertMaterial[] }
const sites: Record<string, [number, number, (s: Site) => void]> = {
  '0001301': [831.61, 22, tower],
  '0004992': [871.84, 4, broadway],
  '0007101': [913.69, 16, front],
  '0002885': [913.94, 4, parking],
  '0007371': [913.29, 4, brick],
  '0108492': [879.7, 4, pub],
  '0001764': [829.92, 8, battery],
  '0008914': [829.92, 4, studio],
}
export function nobRow22(
  b: Batch,
  lot: Building,
  near: boolean,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  if (!Object.hasOwn(sites, lot.id)) return
  const [x, count, draw] = sites[lot.id]
  if (lot.p.length !== count || lot.p[0][0] !== x) return
  const parts: Part[] = []
  draw({ b, near, owned, parts })
  return recordProfile(lot, parts)
}
const iron = 0x292a2c,
  red = 0x904e45,
  chalk = 0xe7e0d5,
  coping = 0xb4a592
type Recess = [Wall, number, number, number]
function rect(x: number, z: number, r: number, t: number): Point[] {
  return [
    [x, z],
    [x, t],
    [r, t],
    [r, z],
  ]
}
function body(s: Site, p: Point[], low: number, top: number, tint: number) {
  shell(s.b, s.parts, p, low, top, tint)
}
function floor(s: Site, x: number, z: number, r: number, t: number, low: number, top: number, tint: number) {
  body(s, rect(x, z, r, t), low, top, tint)
}
function returnWalls(p: Point[], slots: Recess[], head: number) {
  const below: Point[] = []
  for (const a of p) {
    below.push(a)
    for (const [w, u, v, d] of slots)
      if (Math.hypot(a[0] - w.x, a[1] - w.z) < 1e-6) {
        below.push(point(w, u, 0), point(w, u, -d), point(w, v, -d), point(w, v, 0))
        w.ledge(0x726b60, (u + v) / 2, head, v - u, 0.08, d, -d / 2)
      }
  }
  return below
}
function ground(w: Wall, u: number) {
  return w.b.at(...point(w, u, 0.05))
}
function sign(s: Site, w: Wall, u: number, low: number, span: number, h: number, tag: number, out: number) {
  if (!s.near || typeof document === 'undefined') return
  const key = 'vallejo-front-addresses'
  if (!s.b.materials[key]) {
    artwork(s.b, key, 512, 256, (g) => {
      g.fillStyle = 'white'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      ;['GRUMPY’S', 'INDOOR PUBLIC PARKING', '840', '820', '810'].forEach((t, i) => {
        g.font = i ? 'bold 36px Arial' : 'bold 38px Georgia'
        g.fillText(t, 256, 25 + 50 * i, 498)
      })
    })
    const mat = s.b.materials[key] as MeshLambertMaterial
    mat.vertexColors = true
    s.owned.push(mat)
  }
  const pad = tag < 2 ? 0 : 0.42
  w.face(key, ivory, u - span / 2, low, span, h, out, [
    pad,
    1 - ((tag + 1) * 50) / 256,
    1 - pad,
    1 - (tag * 50) / 256,
  ])
}
function door(w: Wall, a: number, r: number, depth: number, high: number, c = iron, n = 2) {
  const face = panel(w, a, r, -depth),
    m = (r - a) / 2
  const y = ground(face, m) - 0.13
  if (n) light(face, m, y, r - a, high - y, n, c, Math.min(0.82, 2.48 / (high - y)))
  else face.face('flat', c, 0, y, r - a, high - y, 0.04)
  for (const x of n > 1 ? [m - 0.11, m + 0.11] : [m * 1.62])
    face.ledge(coping, x, y + 1.2, 0.05, 0.41, 0.063, 0.135)
}
function cornice(w: Wall, y: number, h: number, c: number) {
  w.ledge(c, w.len / 2, y + h / 2, w.len, h, 0.24, -0.095)
  w.ledge(coping, w.len / 2, y + h, w.len + 0.03, 0.085, 0.36, -0.11)
}
function studio(s: Site) {
  const w = new Wall(s.b, 830.15, -700.7, 830.15, -686.8)
  const n = new Wall(s.b, 860.03, -700.7, 830.15, -700.7)
  const p = rect(830.15, -700.7, 860.03, -686.8),
    c = 0x696b62
  body(
    s,
    returnWalls(
      p,
      [
        [n, 0.65, 5.16, 0.34],
        [n, 5.78, 7.08, 0.65],
      ],
      9.46,
    ),
    3.8,
    9.46,
    c,
  )
  body(s, p, 9.46, 15.58, c)
  floor(s, 830.15, -696.1, 851.93, -686.8, 15.58, 18.68, chalk)
  floor(s, 851.93, -696.1, 860.03, -686.8, 15.58, 17.73, chalk)
  for (const x of [830.15, 844.6]) floor(s, x, -700.65, x + 6.4, -696.1, 15.58, 18.72, chalk)
  for (const wall of [n, w]) cornice(wall, 15.58, 0.2, c)
  if (!s.near) return
  for (const y of [7.88, 11.81]) {
    light(w, 7.1, y, 10.4, 1.71, 8, iron)
    light(n, 18.61, y, 20.57, 1.72, 15, iron)
  }
  light(n, 3.3, 11.81, 3.82, 1.72, 3, iron)
  light(w, 7.1, 16.11, 10.4, 1.58, 5, iron, 0)
  door(n, 0.65, 5.16, 0.34, 9.37, 0x5a5b54, 0)
  door(n, 5.78, 7.08, 0.65, 9.4, iron, 1)
}
function battery(s: Site) {
  const w = new Wall(s.b, 830.15, -686.8, 830.15, -659.12)
  const n = new Wall(s.b, 878.22, -686.8, 830.15, -686.8)
  const p = rect(830.15, -686.8, 878.22, -659.12)
  body(
    s,
    returnWalls(
      p,
      [
        [w, 0.6, 5.71, 1.15],
        [w, 22.35, 25.97, 0.8],
      ],
      11.42,
    ),
    3.5,
    11.42,
    chalk,
  )
  body(s, p, 11.42, 16.11, chalk)
  floor(s, 832.65, -686.41, 875.76, -683, 16.11, 17.79, 0xcec4b4)
  floor(s, 833, -675.52, 875.88, -671.92, 16.11, 17.74, 0xcec4b4)
  cornice(w, 16.11, 1.52, chalk)
  if (!s.near) return
  for (const [a, r, d] of [
    [0.6, 5.71, 1.15],
    [22.35, 25.97, 0.8],
  ]) {
    door(w, a, r, d, 11.32, chalk, 4)
    w.ledge(0x836d49, (a + r) / 2, 11.66, r - a + 0.18, 0.18, 0.9, 0.36)
  }
  sign(s, w, 21.97, 10.35, 0.52, 0.28, 2, 0.07)
  for (const x of [8.54, 14.09, 19.25]) {
    light(w, x, 7.54, 4.6, 3.54, 8, chalk, 0.8)
    // Large central pane with narrow sidelights and divided transom.
    w.face('flat', 0x263038, x - 1.73, 7.63, 3.46, 2.64, 0.12, undefined, 0.54)
  }
  for (let i = 0; i < 13; i++) light(w, 3.06 + i * 1.79, 13.38, 0.87, 1.94, 1, ivory)
  for (const y of [7.21, 12.08]) for (const x of [5.82, 12.2, 17.1]) light(n, x, y, 3.91, 2.94, 6, chalk)
  // Vallejo is open in front of the white garage wall. Leave the
  // vehicle court between the gray wall and the pub unobstructed.
}
function pub(s: Site) {
  const w = new Wall(s.b, 879.69, -700.45, 871.72, -700.45)
  const p = rect(871.72, -700.45, 879.69, -686.8)
  body(s, returnWalls(p, [[w, 5.29, 7.31, 0.47]], 8.13), 3, 8.13, 0x7d4f41)
  body(s, p, 8.13, 9.86, 0x8c523d)
  cornice(w, 9.86, 0.67, 0x744535)
  if (!s.near) return
  w.face('flat', 0xd1b98c, 0.18, 8.81, w.len - 0.36, 1.33, 0.048)
  for (let i = 0; i < 13; i++) w.ledge(iron, 0.33 + i * 0.61, 10.17, 0.27, 0.18, 0.22, 0.08)
  const g = new Wall(s.b, 871.72, -700.45, 871.72, -686.8)
  for (let i = 0; i < 3; i++) light(g, 2.26 + i * 3.31, 6.77, 1.22, 1.75, 2, iron)
  for (const a of [0.25, 1.49, 4.19, 5.22, 7.44]) w.ledge(iron, a, 6.65, 0.13, 3.64, 0.18, 0.054)
  for (const [a, r] of [
    [0.32, 1.42],
    [1.55, 4.12],
    [4.26, 5.14],
    [7.5, 7.89],
  ])
    w.face('flat', 0xe3d5c4, a, 5.16, r - a, 3.02, 0.038)
  w.face('flat', 0x765545, 1.55, 6.54, 2.58, 1.53, 0.074)
  w.ledge(iron, 2.84, 6.5, 2.8, 0.12, 0.21, 0.06)
  door(w, 5.29, 7.31, 0.47, 8.06, 0x27332e, 1)
  const c = 0x2a3431
  w.ledge(c, 3.98, 8.67, 7.62, 0.14, 1.12, 0.47)
  w.ledge(c, 3.98, 8.37, 7.66, 0.64, 0.11, 0.995)
  sign(s, w, 3.98, 8.09, 3.94, 0.56, 0, 1.066)
}
function brick(s: Site) {
  const n = new Wall(s.b, 913.45, -700.45, 879.69, -700.45),
    e = new Wall(s.b, 913.45, -686.8, 913.45, -700.45)
  const p = rect(879.69, -700.45, 913.45, -686.8)
  body(
    s,
    returnWalls(
      p,
      [
        [e, 5.34, 7.83, 0.39],
        [n, 4.86, 6.9, 0.67],
        [n, 15.57, 17.58, 0.56],
      ],
      9.2,
    ),
    2.48,
    9.2,
    red,
  )
  body(s, p, 9.2, 14.72, red)
  for (const w of [e, n]) cornice(w, 14.72, 0.54, red)
  // The western half has a raised roof and a long glazed monitor.
  floor(s, 880.2, -699.51, 897.1, -688.33, 14.72, 16.85, 0xbfb5a9)
  floor(s, 881.5, -695.82, 896.6, -692.48, 16.85, 19.39, 0x8c9390)
  if (!s.near) return
  for (const w of [e, n]) {
    const east = w === e
    for (const x of east ? [2.14, 6.58, 11.13] : [2.21, 5.88, 9.39, 12.91, 16.57, 20.04, 23.61, 27.68, 31.53]) {
      light(w, x, 10.84, 1.15, 2.13, 2, iron)
      if (east ? x === 6.58 : x === 5.88 || x === 16.57) continue
      light(w, x, 6.02, 1.29, 2.88, 2, iron, 0.63)
      for (let k = -3; k <= 3; k++) w.face('flat', iron, x + k * 0.173, 6.05, 0.03, 2.78, 0.147)
    }
  }
  for (const [w, a, r, d] of [
    [n, 4.86, 6.9, 0.67],
    [n, 15.57, 17.58, 0.56],
    [e, 5.34, 7.83, 0.39],
  ] as Recess[]) {
    door(w, a, r, d, 9.16)
    const y = ground(w, a)
    for (const x of [a - 0.17, r + 0.17]) w.ledge(coping, x, (9.17 + y) / 2, 0.34, 9.26 - y, 0.33, 0.1)
    if (w === e) w.ledge(coping, (a + r) / 2, 9.51, r - a + 0.91, 0.73, 0.4, 0.1)
    else {
      const curve = (i: number) =>
        w.pt(
          (a + r) / 2 + ((r - a) / 2 + 0.17) * Math.cos((i * Math.PI) / 10),
          9.18 + 0.68 * Math.sin((i * Math.PI) / 10),
          0.128,
        )
      for (let j = 0; j < 10; j++) w.b.rod(coping, curve(j), curve(j + 1), 0.35, 'matte', 'box')
    }
  }
}
function parking(s: Site) {
  const e = new Wall(s.b, 913.9, -659.12, 913.9, -686.8)
  const p = rect(878.22, -686.8, 913.9, -659.12)
  body(
    s,
    returnWalls(
      p,
      [
        [e, 4.13, 8.88, 0.52],
        [e, 9.96, 15.72, 0.53],
        [e, 16.45, 21.87, 6.65],
        [e, 22.96, 24.12, 0.25],
      ],
      7.66,
    ),
    2.27,
    7.66,
    chalk,
  )
  body(s, p, 7.66, 12.81, chalk)
  floor(s, 880.45, -683.83, 902.11, -670.6, 12.81, 14.86, 0xb8af9d)
  floor(s, 881.34, -676.7, 887.76, -666.41, 14.86, 16.26, 0x908a80)
  cornice(e, 12.81, 1, chalk)
  if (!s.near) return
  for (let i = 0; i < 5; i++) {
    const x = 2.76 + i * 5.54
    light(e, x, 9.14, 3.79, 2.57, 7, chalk)
    for (const y of [9.73, 11.07]) e.face('flat', chalk, x - 1.88, y, 3.76, 0.064, 0.097)
  }
  door(e, 4.13, 8.88, 0.52, 7.53, 0xbdb9b2, 0)
  door(e, 9.96, 15.72, 0.53, 7.53, 0xbdb9b2, 0)
  door(e, 22.96, 24.12, 0.25, 6.81, 0xbdb9b2, 0)
  const bay = panel(e, 16.45, 21.87, -6.65)
  bay.face('flat', 0x191a1b, 0, 3.59, bay.len, 4.07, 0.028)
  e.ledge(0x1f3a52, 9.96, 8.48, 8.24, 0.88, 0.11, 0.08)
  sign(s, e, 9.96, 8.1, 7.96, 0.76, 1, 0.15)
}
function front(s: Site) {
  const w = new Wall(s.b, 914, -632.4, 914, -659.12)
  const c = 0xb9ad99
  const p: Point[] = [
    [894.59, -659.12],
    [894.59, -632.4],
    [914, -632.4],
    [914, -640.43],
    [913.07, -640.43],
    [913.07, -645.76],
    [914, -645.76],
    [914, -653.62],
    [913.07, -653.62],
    [913.07, -659.12],
  ]
  body(
    s,
    returnWalls(
      p,
      [
        [w, 1.41, 6.89, 1.05],
        [panel(w, 13.36, 21.22, 0), 14.51 - 13.36, 19.59 - 13.36, 0.89],
      ],
      9.18,
    ),
    2.2,
    9.18,
    c,
  )
  body(s, p, 9.18, 18.79, c)
  floor(s, 900.43, -644.42, 905.75, -638.82, 18.79, 21.73, 0x887968)
  for (const [a, b, d] of [
    [0, 8.03, 0],
    [8.03, 13.36, -0.93],
    [13.36, 21.22, 0],
    [21.22, 26.72, -0.93],
  ]) {
    const wall = panel(w, a, b, d)
    cornice(wall, 18.79, d ? 0.23 : 1.06, c)
    if (!s.near) continue
    for (const y of [10.05, 13.01, 15.97]) light(wall, wall.len / 2, y, wall.len - 2.31, 2.01, 6, 0x8d8a7f)
    if (d) door(wall, 0.61, wall.len - 0.61, 0.01, 8.38, 0x47483f, 3)
  }
  if (!s.near) return
  door(w, 1.41, 6.89, 1.05, 8.47, iron, 4)
  door(w, 14.51, 19.59, 0.89, 8.54, 0x756858, 0)
}
function broadway(s: Site) {
  const c = 0xa45748
  const w = new Wall(s.b, 872.03, -617.07, 914, -617.07)
  const f = new Wall(s.b, 914, -617.07, 914, -632.4)
  const p = rect(872.03, -632.4, 914, -617.07)
  body(
    s,
    returnWalls(
      p,
      [
        [w, 14.42, 18.7, 1.07],
        [f, 10.67, 14.32, 0.68],
      ],
      8.71,
    ),
    2.18,
    8.71,
    c,
  )
  body(s, p, 8.71, 14.87, c)
  floor(s, 885.6, -626, 893.7, -620.95, 14.87, 17.45, 0x94877c)
  floor(s, 901.2, -630.87, 909.41, -627.63, 14.87, 19.8, 0x8c8071)
  for (const face of [w, f]) cornice(face, 14.87, 1.09, c)
  if (!s.near) return
  for (let j = 0; j < 8; j++) {
    const u = 2.53 + j * 5.24
    for (const h of [9.19, 12.02]) light(w, u, h, 4.55, 2.16, 3, iron, 0)
    if (j !== 3) light(w, u, ground(w, u) - 0.14, 4.55, 8.45 - ground(w, u), 4, iron, 0.73)
  }
  door(w, 14.42, 18.7, 1.07, 8.29)
  w.ledge(0x705950, 16.56, 8.42, 4.4, 0.51, 0.41, 0.13)
  for (let j = 0; j < 3; j++) {
    for (const h of [9.19, 12.02]) light(f, 2.6 + j * 5.07, h, 4.37, 2.16, 3, iron, 0)
    if (j !== 2) light(f, 2.6 + j * 5.07, 4.19, 4.34, 4.07, 4, iron, 0.72)
  }
  door(f, 10.67, 14.32, 0.68, 8.27)
  f.ledge(0x903638, 7.65, 8.34, 15.16, 0.9, 1.02, 0.46)
}
function tower(s: Site) {
  const w = new Wall(s.b, 830.15, -649.22, 830.15, -617)
  const south = new Wall(s.b, 830.15, -617, 853.46, -617)
  const c = 0x995447
  const p: Point[] = [
    [830.15, -649.22],
    [830.15, -637.67],
    [831.69, -637.67],
    [831.69, -628.38],
    [830.15, -628.38],
    [830.15, -617],
    [839.61, -617],
    [839.61, -618.19],
    [843.71, -618.19],
    [843.71, -617],
    [853.46, -617],
    [853.46, -649.22],
  ]
  const left = new Wall(s.b, 831.7, -659.12, 831.7, -649.22)
  const p2 = rect(831.7, -659.12, 851.87, -649.22)
  const mid = new Wall(s.b, 831.69, -637.67, 831.69, -628.38)
  body(
    s,
    returnWalls(
      p,
      [
        [mid, 2.56, 6.7, 0.7],
        [south, 3.18, 6.72, 0.54],
        [panel(south, 13.56, 23.31, 0), 2.62, 6.41, 0.58],
      ],
      11.42,
    ),
    4.15,
    11.42,
    c,
  )
  body(s, p, 11.42, 30.28, c)
  body(s, returnWalls(p2, [[left, 2.75, 6.64, 0.8]], 11.51), 4.26, 11.51, 0xc5b79d)
  body(s, p2, 11.51, 24.89, 0xc5b79d)
  floor(s, 833.66, -648.84, 850.71, -644.31, 30.28, 33.57, 0x947d70)
  floor(s, 837.26, -644.31, 845.22, -637.44, 30.28, 35.96, 0x8f8079)
  floor(s, 834, -627.19, 849.8, -622.58, 30.28, 31.88, 0xaf9083)
  const right = new Wall(s.b, 859.03, -617.07, 872.03, -617.07)
  floor(s, 859.03, -636.9, 872.03, -617.07, 3.75, 17.14, 0xd7c9b6)
  floor(s, 869.57, -659.12, 882.36, -636.9, 3.75, 17.06, 0xd7c9b6)
  floor(s, 870.61, -657.06, 874.83, -650.4, 17.06, 20.08, 0xab9686)
  for (const f of [
    panel(w, 0, 11.55, 0),
    mid,
    panel(w, 20.84, w.len, 0),
    panel(south, 0, 9.46, 0),
    panel(south, 13.56, 23.31, 0),
  ])
    cornice(f, 30.28, 1.48, c)
  cornice(right, 17.14, 1.72, 0xd7c9b6)
  cornice(left, 24.89, 1.06, 0xc5b79d)
  if (!s.near) return
  for (const f of [
    panel(w, 0, 11.55, 0),
    panel(w, 20.84, w.len, 0),
    panel(south, 0, 9.46, 0),
    panel(south, 13.56, 23.31, 0),
  ]) {
    for (let j = 0; j < 5; j++) {
      const y = 12.14 + j * 3.55
      light(f, f.len / 2, y, 3.73, 2.78, 3, iron, 0.42)
      for (const x of [1.42, f.len - 1.42]) light(f, x, y + 0.49, 1.1, 1.63, 1, iron, 0)
    }
    for (const x of [1.43, f.len - 1.43]) light(f, x, 6.35, 1.43, 4.76, 1, iron, 0.8)
    if (f.dx === 0) for (const u of [4.33, 7.14]) light(f, u, 6.79, 1.52, 4.34, 1, iron, 0.77)
  }
  door(south, 3.18, 6.72, 0.54, 11.31)
  door(south, 16.18, 19.97, 0.58, 11.31)
  for (const [face, num, high] of [
    [left, 3, 4],
    [mid, 4, 5],
  ] as [Wall, number, number][]) {
    door(face, 2.75, num === 3 ? 6.64 : 6.7, num === 3 ? 0.8 : 0.7, 11.26, iron, 4)
    face.ledge(iron, 4.7, 11.22, 4.33, 0.21, 1.02, 0.45)
    sign(s, face, 4.7, 11.37, 1.1, 0.42, num, 0.09)
    for (let j = 0; j < high; j++) light(face, 4.7, 12.1 + j * 3.32, 6.17, 2.62, 6, iron, 0.5)
  }
  for (const y of [7.31, 10.57, 13.95]) {
    light(right, 6.36, y, 4.29, 2.94, 4, iron)
    for (const u of [1.7, 11.22]) light(right, u, y + 0.5, 0.5, 1.57, 1, iron, 0)
  }
}
