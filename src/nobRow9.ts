// North side of Jackson, Beckett to Kearny. Keep the old lot rings for
// identification. The 2023 survey puts the shops roughly a metre forward.
// Public street photos supply the openings and canopy shapes.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { ivory, panel, point, shell, type Part } from './houseDetails'
import { bars, escapeFlight, light } from './clayEast'
import { artwork } from './waterfrontGeometry'
import { recordProfile } from './surveyLevels'

const iron = 0x383435,
  bronze = 0x773b32,
  red = 0xc33429,
  yellow = 0xf3be32
type Front = {
  w: Wall
  ring: Point[]
  base: number
  top: number
  near: boolean
  parts: Part[]
  owned: MeshLambertMaterial[]
}
type Site = [count: number, first: number, deck: number, ring: Point[], detail: (s: Front) => void]
const sites: Record<string, Site> = {
  '0119332': [
    4,
    317.84,
    30.42,
    [
      [318.03, -409.12],
      [323.86, -409.12],
      [323.87, -427.81],
      [318.03, -427.68],
    ],
    lunTing,
  ],
  '0062104': [
    10,
    323.86,
    27.96,
    [
      [323.86, -409.12],
      [332.4, -409.12],
      [332.35, -416.38],
      [331.62, -416.64],
      [331.69, -419.38],
      [332.43, -420.15],
      [332.41, -426.47],
      [329.11, -426.43],
      [327.85, -427.72],
      [323.87, -427.81],
    ],
    massage,
  ],
  '0131362': [
    4,
    332.92,
    24.58,
    [
      [332.4, -409.12],
      [338.31, -409.12],
      [338.14, -427.63],
      [332.92, -427.94],
    ],
    dress,
  ],
  '0013384': [
    16,
    338.31,
    23.77,
    [
      [338.31, -409.12],
      [344.68, -409.12],
      [344.83, -449.99],
      [343.27, -450.01],
      [343.3, -452.12],
      [336.99, -452.15],
      [336.98, -449.77],
      [336.43, -449.86],
      [336.98, -449.07],
      [336.96, -446.78],
      [336.3, -446.19],
      [336.96, -446.08],
      [336.43, -443.04],
      [336.95, -442.96],
      [336.89, -431.32],
      [338.39, -431.19],
    ],
    dumpling,
  ],
  '0006783': [
    8,
    357.23,
    23.21,
    [
      [344.68, -409.12],
      [358.55, -409.12],
      [358.48, -450.19],
      [357.16, -450.19],
      [357.23, -451.94],
      [346.44, -451.86],
      [346.4, -450.07],
      [344.84, -450.07],
    ],
    bund,
  ],
  '0006859': [
    8,
    375.43,
    21.23,
    [
      [360.05, -409.12],
      [376.44, -409.12],
      [375.39, -418.18],
      [375.41, -429.04],
      [375.92, -429.05],
      [375.41, -429.44],
      [375.43, -443.55],
      [360.92, -443.56],
    ],
    theater,
  ],
  '0015637': [
    4,
    383.96,
    21.03,
    [
      [377.89, -409.05],
      [383.96, -409.05],
      [384.53, -452.18],
      [377.85, -452.17],
    ],
    taishan,
  ],
  '0034477': [
    4,
    392.29,
    19.77,
    [
      [385.48, -409.05],
      [392.36, -409.05],
      [392.29, -436.0],
      [385.42, -435.88],
    ],
    medical,
  ],
  '0036490': [
    5,
    399.45,
    22.71,
    [
      [392.83, -409.05],
      [399.3, -409.05],
      [399.45, -437.95],
      [392.85, -437.89],
    ],
    peking,
  ],
  '0008021': [
    11,
    400.22,
    23.34,
    [
      [399.3, -409.05],
      [411.15, -409.05],
      [411.15, -452.73],
      [400.22, -452.83],
      [400.24, -437.01],
      [401.13, -428.25],
      [401.11, -425.41],
      [400.05, -425.1],
      [401.1, -425.0],
      [401.05, -418.04],
      [399.62, -418.04],
    ],
    kearny,
  ],
}
export function nobRow9Site(id: string) {
  return Object.hasOwn(sites, id)
}
export function nobRow9(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[] = []): Part[] | undefined {
  // 0166961 is the suspended sign attached to the theater below.
  // At 0174487 the 2022 and 2024 views show two flush entrance bays.
  // Neither outline is a wall across the walk. Guard both original rings.
  if (
    lot.p.length === 4 &&
    ((lot.id === '0166961' && lot.p[0][0] === 371.92 && lot.p[0][1] === -406.98) ||
      (lot.id === '0174487' && lot.p[0][0] === 403.23 && lot.p[0][1] === -407.86))
  )
    return recordProfile(lot, [])
  if (!nobRow9Site(lot.id)) return
  const [count, first, top, ring, detail] = sites[lot.id]
  if (lot.p.length !== count || lot.p[0][0] !== first) return
  const parts: Part[] = []
  detail({ w: new Wall(b, ...ring[0], ...ring[1]), base: lot.base - 3, top, ring, parts, owned, near })
  return recordProfile(lot, parts)
}
type Passage = [left: number, right: number, setback: number]
function rooms(s: Front, split: number, upper: number, lower: number, front: Passage[], side: Passage[] = []) {
  const { w, ring, parts, base, top } = s,
    outline: Point[] = []
  const openings: Wall[] = []
  ring.forEach((p, i) => {
    outline.push(p)
    if (i > 1) return
    const face = i ? wSide(s) : w
    for (const [l, r, d] of i ? side : front) {
      outline.push(point(face, l, 0), point(face, l, -d), point(face, r, -d), point(face, r, 0))
      openings.push(panel(face, l, r, -d))
      face.ledge(0x665446, (l + r) / 2, split, r - l, 0.05, d, -d / 2)
    }
  })
  shell(w.b, parts, outline, base, split, lower)
  shell(w.b, parts, ring, split, top, upper)
  cornice(w, top, upper)
  return openings
}
function wSide(s: Front) {
  return new Wall(s.w.b, ...s.ring[1], ...s.ring[2])
}
function cornice(w: Wall, y: number, c: number, h = 0.19, d = 0.27) {
  w.ledge(c, w.len / 2, y, w.len + 0.03, h, d, d * 0.4)
}
function grade(w: Wall, x = w.len / 2) {
  return w.b.at(...point(w, x, 0.02))
}
// Keep a deep reveal where a photo shows an open entrance.
// Set a dark back wall inside these openings, without inventing door leaves.
function opening(w: Wall, head: number, c = iron) {
  const foot = grade(w) - 0.54
  w.face('flat', 0x423634, 0, foot, w.len, head - foot, 0.025)
  for (const u of [0.046, w.len - 0.046]) w.ledge(c, u, (foot + head) / 2, 0.09, head - foot, 0.13, 0.064)
}
function doors(w: Wall, head: number, c = bronze, n = 1) {
  const y = grade(w)
  opening(w, head, c)
  for (let i = 0; i < n; i++) {
    const width = w.len / n,
      u = width * (i + 0.5)
    light(w, u, y + 0.17, width - 0.05, 2.12, 1, c, 0)
    w.ledge(ivory, u + 0.32 * width, y + 1.08, 0.034, 0.34, 0.07, 0.17)
  }
  if (head > y + 2.72) light(w, w.len / 2, y + 2.36, w.len - 0.1, head - y - 2.42, n, c, 0)
}
function glass(w: Wall, l: number, r: number, head: number, c = bronze, n = 2, knee = 0.55) {
  const x = (l + r) / 2,
    y = grade(w, x) + knee
  light(w, x, y, r - l, head - y, n, c, 0)
}
function shutter(w: Wall, head: number, c: number) {
  opening(w, head)
  const y = grade(w) - 0.57
  w.face('flat', c, 0.1, y, w.len - 0.2, head - y, 0.052)
  for (let u = y + 0.12; u < head; u += 0.14) w.face('flat', 0x393b39, 0.1, u, w.len - 0.2, 0.012, 0.062)
}
function arched(w: Wall, centers: number[], heights: number[], width: number, h: number, c: number, lintel: number) {
  for (const y of heights)
    for (const x of centers) {
      light(w, x, y, width, h, 1, c, 0.48)
      const p = (i: number) =>
        w.pt(x + width * (i / 6 - 0.5), y + h + 0.026 + 0.147 * Math.sin((i * Math.PI) / 6), 0.089)
      for (let i = 0; i < 6; i++) w.b.rod(lintel, p(i), p(i + 1), 0.131, 'matte', 'box')
      w.ledge(lintel, x, y - 0.071, width + 0.15, 0.109, 0.24, 0.079)
    }
}
function landing(w: Wall, x: number, width: number, c: number, levels: number[], direction = 1) {
  levels.forEach((y, i) => escapeFlight(w, x, width, y, (levels[i + 1] ?? y) - y, i % 2 ? -direction : direction, c))
}
// One sign sheet shared by the near shops on this tile.
const lines = [
  'New Lun Ting Cafe',
  '662 Jackson St.',
  'Body Massage',
  'LING LING CHINESE DRESS',
  'FUSION DUMPLING',
  'NG HING KEE INC.',
  '上海飯店',
  'Bund',
  'Shanghai Restaurant',
  '大 明 星 戲 院',
  'GREAT STAR',
  'THEATER',
  '北京燒餅',
  'Beijing Hamburger',
  '台山美食館',
  'Taishan Restaurant',
  'NORTH EAST MEDICAL SERVICES',
  '東 北 醫 療 中 心',
  'Z & Y PEKING DUCK',
  '608',
  '614',
  'Quickly',
  'WAYNE’S LIQUORS',
  'CHONG QING XIAO MIAN',
  'The Best in Town',
  '過 足 癮',
]
function text(s: Front, index: number, u: number, yWorld: number, width: number, h: number, out: number, c = 0xffffff) {
  if (!s.near || typeof document === 'undefined') return
  const k = 'jackson-beckett-signs',
    b = s.w.b
  if (!b.materials[k]) {
    artwork(b, k, 1024, 1024, (g) => {
      g.font = 'bold 50px Arial'
      g.fillStyle = 'white'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      lines.forEach((label, i) => {
        const x = 256 + 512 * (i % 2),
          y = 32 + Math.floor(i / 2) * 64
        g.save()
        g.translate(x, y)
        g.scale(485 / g.measureText(label).width, 1)
        g.fillText(label, 0, 0)
        g.restore()
      })
    })
    const sheet = b.materials[k] as MeshLambertMaterial
    sheet.vertexColors = true
    s.owned.push(sheet)
  }
  const x = (index % 2) / 2,
    y = 1 - Math.floor(index / 2) / 16
  s.w.face(k, c, u - width / 2, yWorld, width, h, out, [x, y - 1 / 16, x + 0.5, y])
}
function fascia(w: Wall, l: number, r: number, y: number, h: number, d: number, c: number) {
  const u = (l + r) / 2
  w.ledge(c, u, y + h / 2, r - l, h, 0.086, d)
  w.ledge(c, u, y + h - 0.047, r - l, 0.094, d, d / 2)
  for (const x of [l + 0.038, r - 0.038]) w.ledge(c, x, y + h / 2, 0.074, h, d, d / 2)
}
function cloth(w: Wall, l: number, r: number, y: number, rise: number, d: number, c: number) {
  const step = (i: number, x: number) =>
    w.pt(x, y + rise * Math.sin((i * Math.PI) / 8), d * Math.cos((i * Math.PI) / 8))
  for (let i = 0; i < 4; i++) w.b.quad('flat', c, step(i, l), step(i, r), step(i + 1, r), step(i + 1, l))
  w.ledge(c, (l + r) / 2, y - 0.17, r - l, 0.34, 0.05, d)
}
function grill(w: Wall, l: number, r: number, y: number, h: number, c: number) {
  const n = Math.floor((r - l) / 0.3)
  for (let i = 0; i < n; i++)
    for (const step of [0, 1])
      w.b.rod(
        c,
        w.pt(l + ((i + step) * (r - l)) / n, y, 0.169),
        w.pt(l + ((i + 1 - step) * (r - l)) / n, y + h, 0.169),
        0.027,
      )
}
function dentils(w: Wall, top: number, c: number) {
  cornice(w, top - 0.29, c, 0.17, 0.48)
  const n = Math.ceil(w.len / 0.38)
  for (let i = 0; i < n; i++) w.ledge(c, (w.len * (i + 0.5)) / n, top - 0.48, 0.15, 0.25, 0.28, 0.13)
}
function lunTing(s: Front) {
  const { w, near } = s,
    ochre = 0xd2af79,
    wine = 0x862f32
  const [door] = rooms(s, 21.13, ochre, 0x779c8f, [[1.93, 3.09, 0.58]])
  fascia(w, 0.04, 5.79, 19.82, 0.29, 1.25, wine)
  w.face('flat', 0xba7661, 0.12, 20.07, 5.6, 1.24, 0.018)
  cornice(w, 27.23, iron, 0.34, 0.73)
  if (!near) return
  text(s, 0, 2.92, 20.41, 4.94, 0.62, 0.058, 0x6a2721)
  doors(door, 19.79, wine)
  glass(w, 0.23, 1.82, 19.81, ivory, 1, 0.72)
  glass(w, 3.15, 5.53, 19.81, ivory, 2, 0.72)
  for (const [height, centers] of [
    [21.49, [1, 4.79]],
    [24.31, [1, 2.9, 4.79]],
    [27.75, [0.93, 2.25, 3.58, 4.9]],
  ] as const)
    for (const u of centers) light(w, u, height, 0.96, height === 21.49 ? 1.3 : 1.94, 1, wine)
  landing(w, 2.94, 5.66, 0x918887, [21.29, 24.14, 27.59])
  const side = new Wall(w.b, ...s.ring[3], ...s.ring[0])
  cornice(side, 27.23, iron, 0.29, 0.44)
  landing(side, 5.31, 4.18, iron, [20.94, 24.11])
}
function massage(s: Front) {
  const { w, near } = s,
    brick = 0xa15a40,
    cream = 0xe8d5a4
  const [stairs, shop, shade] = rooms(s, 20.41, 0xe3dbcc, 0x853c2e, [
    [0.92, 1.95, 0.88],
    [1.98, 3.28, 0.48],
    [4.16, 7.89, 0.24],
  ])
  shell(
    w.b,
    s.parts,
    [
      [323.91, -416.35],
      [327.85, -416.35],
      [327.85, -427.6],
      [323.91, -427.73],
    ],
    s.top,
    30.29,
    brick,
  )
  fascia(w, 0.13, 8.39, 19.3, 1.33, 1.39, cream)
  for (const u of [0.23, 8.3]) w.ledge(brick, u, 24.21, 0.39, 7.62, 0.17, 0.05)
  for (const h of [23.94, 27.11]) cornice(w, h, brick, 0.2, 0.36)
  if (!near) return
  opening(stairs, 19.27)
  doors(shop, 19.27, iron)
  glass(w, 3.31, 4.11, 19.27, iron, 1)
  shutter(shade, 19.29, 0x767270)
  text(s, 24, 4.23, 20.39, 1.99, 0.21, 1.45, 0x447442)
  text(s, 25, 4.23, 19.62, 2.86, 0.81, 1.45, bronze)
  text(s, 1, 4.24, 19.34, 2.09, 0.26, 1.45, bronze)
  text(s, 2, 7.23, 19.35, 1.74, 0.26, 1.45, iron)
  for (const y of [20.83, 24.44]) {
    arched(w, [1.93, 6.57], [y], 1.83, 2.39, iron, brick)
    arched(w, [4.26], [y], 1.03, 2.4, bronze, brick)
  }
  landing(w, 4.28, 4.43, 0x716860, [20.68, 24.28], -1)
  for (let i = 0; i < 15; i++) w.ledge(brick, 0.41 + i * 0.55, 27.49, 0.11, 0.64, 0.15, 0.068)
}
function dress(s: Front) {
  const { w, near } = s
  const [left, shade, right] = rooms(s, 19.69, 0xf1e0b6, 0xac4939, [
    [0.55, 1.62, 0.29],
    [1.69, 4.31, 0.18],
    [4.37, 5.45, 0.31],
  ])
  cloth(w, 0.08, 5.81, 19.03, 1.17, 1.69, 0x2465af)
  if (!near) return
  doors(left, 18.89, iron)
  shutter(shade, 18.89, 0x898685)
  opening(right, 18.89, ivory)
  right.face('flat', ivory, 0.08, 15.35, right.len - 0.16, 2.93, 0.041)
  text(s, 3, 3.21, 18.91, 4.98, 0.42, 1.73)
  cornice(w, 20.55, ivory, 0.15)
  for (const u of [1.36, 2.96, 4.51]) light(w, u, 20.89, 0.98, 2.06, 1, ivory)
}
function dumpling(s: Front) {
  const { w, near } = s,
    buff = 0xcebb9e
  const [stairs, door] = rooms(s, 19.88, 0xd2c6b6, 0xc6b8a2, [
    [0.46, 1.52, 0.84],
    [1.68, 3.06, 0.86],
  ])
  fascia(w, 0.07, 6.29, 18.38, 1.28, 1.46, 0x292728)
  w.ledge(iron, 4.04, 21.57, 0.23, 5.39, 2.31, 1.1)
  if (!near) return
  opening(stairs, 18.38)
  opening(door, 18.34)
  glass(w, 3.12, 5.96, 18.39, iron, 2, 0.56)
  w.face('flat', 0xece1bf, 3.14, 15.27, 2.78, 1.17, 0.132)
  text(s, 4, 3.68, 18.92, 4.55, 0.62, 1.52, 0xfa9596)
  for (let i = 0; i < 3; i++) w.ledge(red, 4.04, 20.48 + i * 1.27, 0.24, 0.8, 1.37, 1.09)
  arched(w, [1.34, 3.19, 5.06], [20.11], 1.06, 2.02, iron, buff)
  dentils(w, 23.69, 0xa49680)
}
function bund(s: Front) {
  const { w, near } = s
  const [shop, gate, service, restaurant] = rooms(s, 18.67, 0xe9ddce, 0xd8c4ab, [
    [2.38, 3.95, 0.83],
    [6.37, 7.41, 0.34],
    [7.64, 8.68, 0.31],
    [8.83, 13.47, 1.44],
  ])
  fascia(w, 0.08, 6.13, 17.47, 1.03, 1.25, yellow)
  cloth(w, 8.76, 13.67, 17.47, 1.08, 1.52, 0xf7c439)
  if (!near) return
  opening(shop, 17.51)
  glass(w, 0.38, 2.34, 17.49, bronze, 2, 0.47)
  glass(w, 4.01, 5.96, 17.49, bronze, 2, 0.54)
  opening(gate, 17.95)
  bars(gate, 0.52, 14.17, 0.94, 3.72, 0x8a817d)
  opening(service, 17.66)
  service.face('flat', 0xb0aca5, 0.07, 13.67, 0.91, 3.61, 0.048)
  opening(restaurant, 17.17, bronze)
  glass(restaurant, 2.86, 4.47, 17.14, bronze, 1, 0.99)
  for (const x of [9.27, 12.99]) w.b.rod(ivory, w.pt(x, 14, -0.27), w.pt(x, 15.09, -0.27), 0.051)
  text(s, 5, 3.24, 17.59, 4.22, 0.43, 1.31, 0x28487a)
  text(s, 6, 10.27, 17.29, 2.63, 0.56, 1.56, bronze)
  text(s, 7, 12.47, 17.51, 1.37, 0.36, 1.56, iron)
  text(s, 8, 12.47, 17.21, 1.91, 0.23, 1.56, iron)
  arched(w, [1.98, 4.38, 6.83, 9.26, 11.73], [19.27], 1.17, 2.17, 0x846c56, 0xc4ab95)
  dentils(w, 23.09, ivory)
}
// Sweep a ridged roof edge up at each end. The central eaves stand higher
// than the two wings. The ridge, fascia and rafters share this profile.
function eaves(w: Wall, l: number, r: number, y: number, depth: number, near: boolean, tile: number) {
  const n = near ? Math.ceil((r - l) / 0.2) : 8
  const pos = (i: number, back: boolean) => {
    const t = i / n,
      lift = 0.35 * Math.pow(Math.abs(t * 2 - 1), 8)
    return w.pt(l + (r - l) * t, y + (back ? 0.36 : 0) + lift, back ? -0.12 : depth)
  }
  for (let i = 0; i < n; i++) {
    const a = pos(i, false),
      b = pos(i + 1, false),
      c = pos(i + 1, true),
      d = pos(i, true)
    w.b.quad('flat', tile, a, b, c, d)
    w.b.rod(red, a, b, 0.19, 'matte', 'box')
    if (near) {
      w.b.rod(tile, a, d, 0.089)
      if (i % 4 === 1) w.ledge(red, l + ((r - l) * (i + 0.5)) / n, y - 0.22, 0.13, 0.51, depth * 0.77, depth * 0.37)
    }
  }
}
function theater(s: Front) {
  const { w, near } = s,
    blue = 0x53a1c3,
    tile = 0x47846e
  const [exit, hall, store] = rooms(s, 17.06, 0xead9bb, blue, [
    [0.77, 2.36, 0.13],
    [4.91, 11.68, 1.07],
    [13.58, 14.62, 0.48],
  ])
  shell(
    w.b,
    s.parts,
    [
      [364.94, -409.16],
      [371.97, -409.16],
      [371.97, -413.61],
      [364.94, -413.61],
    ],
    s.top,
    22.56,
    ivory,
  )
  shell(
    w.b,
    s.parts,
    [
      [365.24, -439.69],
      [371.1, -439.69],
      [371.1, -442.74],
      [365.24, -442.74],
    ],
    s.top,
    24.51,
    0xb7a894,
  )
  for (const [l, r] of [
    [-0.27, 4.95],
    [11.59, 16.66],
  ])
    eaves(w, l, r, 20.7, 0.72, near, tile)
  eaves(w, 4.36, 12.09, 21.07, 0.95, near, tile)
  eaves(w, 4.36, 12.09, 22.26, 0.95, near, tile)
  // No ground wall at the outer edge of the marquee.
  shell(
    w.b,
    s.parts,
    [
      [364.85, -406.98],
      [371.92, -406.98],
      [371.92, -409.12],
      [364.85, -409.12],
    ],
    17.36,
    18.61,
    ivory,
  )
  w.ledge(0xf3c341, 8.335, 17.36, 7.07, 0.099, 2.14, 1.07)
  w.face('flat', red, 4.87, 17.43, 6.93, 1.12, 2.16)
  cloth(w, 11.84, 16.24, 16.06, 1.18, 1.42, 0xbc3329)
  if (!near) return
  for (const i of [1, 2, 3]) w.ledge(ivory, 1.98 + (i - 1) * 6.19, 23.24, 0.063, 4.59, 0.063, 0.08)
  for (const x of [2.47, 8.27, 14.05]) {
    light(w, x, 19.13, 3.16, 1.08, 9, 0xb7b8a2)
    w.ledge(0xbf9b73, x, 18.89, 3.44, 0.138, 0.24, 0.14)
  }
  const top = panel(w, 5.12, 11.47, -0.04)
  light(top, 3.17, 21.39, 5.97, 0.61, 16, 0xc9b997)
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 3; j++) {
      const u = 5.4 + 1.18 * i,
        t = 0.38 + j * 0.72
      w.ledge(0xb52b1e, u, 17.09, 0.37, 0.37, 0.37, t)
      w.ledge(0xf3c543, u, 16.85, 0.08, 0.13, 0.08, t)
    }
  text(s, 9, 8.33, 17.44, 6.36, 1.06, 2.18, ivory)
  const sign = new Wall(w.b, 364.85, -409.12, 364.85, -406.98)
  text({ ...s, w: sign }, 10, 1.07, 17.96, 2.04, 0.51, 0.025, red)
  text({ ...s, w: sign }, 11, 1.07, 17.47, 1.57, 0.47, 0.025, red)
  opening(exit, 16.36, red)
  exit.face('flat', red, 0.055, 13.71, 1.47, 2.66, 0.055)
  glass(w, 2.41, 4.27, 16.36, red, 2, 0.73)
  w.ledge(red, 2.52, 16.44, 3.69, 0.13, 0.43, 0.18)
  opening(hall, 17.29, bronze)
  bars(hall, 3.38, 13.29, 6.47, 3.81, 0x774a3e)
  w.face('flat', 0xcc4a30, 4.72, 13.3, 0.18, 4.19, 0.03)
  doors(store, 15.93, red)
  glass(w, 12.26, 13.48, 15.96, red, 1, 0.76)
  glass(w, 14.71, 15.76, 15.96, red, 1, 0.76)
  text(s, 12, 14.09, 16.28, 3.51, 0.72, 1.48, 0xffdb7f)
  text(s, 13, 14.09, 15.8, 3.56, 0.48, 1.48, 0xffdb7f)
}
function taishan(s: Front) {
  const { w, near } = s
  const [store] = rooms(s, 16.5, 0xc29b65, 0x9e8362, [[3.03, 4.27, 0.66]])
  cloth(w, 0.04, 6.02, 15.37, 1.41, 1.56, 0x5e5750)
  w.ledge(0xd5b276, 3.14, 18.82, 0.19, 5.31, 2.36, 1.14)
  if (!near) return
  opening(store, 15.18)
  glass(w, 0.38, 2.95, 15.18, iron, 2, 0.37)
  glass(w, 4.36, 5.79, 15.18, iron, 1, 0.48)
  text(s, 14, 3.36, 15.59, 4.7, 0.69, 1.59, 0xff7566)
  text(s, 15, 3.36, 15.19, 4.28, 0.39, 1.6, ivory)
  arched(w, [1.87, 4.27], [17.16], 1.17, 2.37, iron, 0x886342)
  dentils(w, 20.91, ivory)
}
function medical(s: Front) {
  const { w, near } = s,
    gold = 0xc4a056
  const [left, shop, side] = rooms(s, 15.69, ivory, 0xc3ac83, [
    [0.64, 1.53, 0.17],
    [2.65, 4.5, 0.58],
    [5.34, 6.25, 0.44],
  ])
  cloth(w, 0.04, 6.84, 14.98, 1.08, 1.48, 0xa59d93)
  w.ledge(0x993d41, 3.44, 14.67, 6.78, 0.09, 0.12, 1.5)
  cornice(w, 19.58, gold, 0.19, 0.56)
  if (!near) return
  opening(left, 14.71, ivory)
  bars(left, 0.44, 11.83, 0.81, 2.79, ivory)
  doors(shop, 14.72, iron, 2)
  doors(side, 14.63, gold)
  glass(w, 1.72, 2.56, 14.71, iron, 1, 0.12)
  glass(w, 4.51, 5.29, 14.71, iron, 1, 0.12)
  text({ ...s, w: shop }, 20, 0.39, 13.8, 0.46, 0.21, 0.12)
  text(s, 16, 3.44, 15.29, 4.76, 0.36, 1.53, iron)
  text(s, 17, 3.44, 14.81, 4.58, 0.47, 1.53, 0x8e2633)
  for (const x of [1.85, 5.02]) {
    light(w, x, 16.49, 1.34, 1.93, 2, gold, 0.72)
    w.ledge(gold, x, 18.52, 1.53, 0.18, 0.17, 0.074)
  }
  for (const x of [0.52, 2.49, 4.45, 6.38]) w.ledge(gold, x, 19.29, 0.181, 0.41, 0.26, 0.17)
  for (const y of [17.36, 17.78]) w.ledge(0xa1393c, 3.42, y, 0.39, 0.34, 0.13, 0.12)
}
function peking(s: Front) {
  const { w, near } = s
  const [gate, entry] = rooms(s, 15.54, 0xe3d6be, 0xd2c5ad, [
    [0.81, 2.19, 0.29],
    [2.82, 4.19, 0.88],
  ])
  fascia(w, 0.07, 6.39, 15.43, 0.97, 1.34, 0x672b29)
  fascia(w, 2.36, 6.39, 13.94, 1.19, 0.24, iron)
  shell(
    w.b,
    s.parts,
    [
      [393.08, -409.08],
      [399.08, -409.08],
      [399.08, -410.37],
      [393.08, -410.37],
    ],
    s.top,
    23.71,
    ivory,
  )
  eaves(w, 0.02, 6.46, 23.61, 0.98, near, 0xb66b3e)
  eaves(w, 1.82, 4.69, 23.96, 1.48, near, 0xb66b3e)
  if (!near) return
  opening(gate, 14.05, ivory)
  grill(gate, 0.03, 1.35, 11.17, 2.77, 0x8f8c84)
  opening(entry, 13.94)
  glass(w, 4.38, 6.09, 13.91, iron, 1, 0.47)
  text(s, 19, 0.57, 13.44, 0.46, 0.23, 0.041, iron)
  text(s, 18, 3.28, 15.56, 5.82, 0.71, 1.403, ivory)
  for (const h of [16.24, 19.65]) {
    for (const u of [1.98, 4.5]) light(w, u, h + 0.2, 1.6, 2.08, 2, ivory, 0.49)
    for (let i = 0; i < 6; i++) w.ledge(ivory, 0.34 + i * 1.14, h + 0.51, 0.142, 1.19, 0.16, 1.13)
    for (const dy of [0.19, 0.58, 0.88]) w.ledge(ivory, 3.23, h + dy, 6.22, 0.1, 0.14, 1.12)
  }
  landing(w, 3.23, 6.23, ivory, [16.24, 19.65])
  for (const x of [0.26, 6.19]) w.ledge(ivory, x, 19.99, 0.32, 7.28, 0.39, 0.24)
}
function kearny(s: Front) {
  const { w, near } = s,
    side = wSide(s),
    east = { ...s, w: side },
    orange = 0xdf862b,
    tan = 0xd0a370
  const [left, double, tea, lobby, wine, noodle, redDoor, shop, end] = rooms(
    s,
    15.52,
    tan,
    0x494748,
    [
      [0.55, 1.54, 0.56],
      [1.82, 3.44, 0.42],
    ],
    [
      [4.01, 5.36, 0.83],
      [7.99, 9.33, 0.77],
      [12.59, 13.81, 0.56],
      [17.27, 18.69, 0.86],
      [20.49, 22.12, 0.96],
      [32.45, 33.82, 0.53],
      [40.85, 42.11, 0.44],
    ],
  )
  shell(
    w.b,
    s.parts,
    [
      [401.25, -428.62],
      [407.46, -428.62],
      [407.46, -451.11],
      [400.43, -451.11],
      [400.43, -437.02],
    ],
    s.top,
    25.81,
    0xb58c66,
  )
  const low = s.base
  w.face('flat', orange, 4.38, low, 7.47, 15.51 - low, 0.016)
  for (const [l, r, c] of [
    [0, 5.49, orange],
    [5.49, 11.45, 0x9a8464],
    [20.29, 26.71, 0x92343f],
    [36.07, 43.68, 0xb7a996],
  ]) {
    // Color only the wall panels between the passages.
    const edges = [l, r]
    for (const [a, b] of [
      [4.01, 5.36],
      [7.99, 9.33],
      [20.49, 22.12],
      [40.85, 42.11],
    ])
      if (a > l && b < r) edges.splice(1, 0, a, b)
    for (let i = 0; i < edges.length; i += 2)
      side.face('flat', c, edges[i], low, edges[i + 1] - edges[i], 15.5 - low, 0.018)
  }
  for (const face of [w, side]) {
    cornice(face, 15.47, iron, 0.21, 0.47)
    cornice(face, 14.81, iron, 0.17, 0.36)
    cornice(face, 23.24, iron, 0.36, 0.58)
  }
  fascia(w, 8.7, 11.86, 12.97, 0.83, 0.75, orange)
  fascia(side, 0.03, 5.41, 12.95, 0.86, 1.13, orange)
  cloth(side, 5.52, 11.42, 13.44, 0.59, 1.21, 0x18492e)
  fascia(side, 11.47, 15.96, 13.32, 1.27, 0.49, 0xd4d5c2)
  fascia(side, 16.02, 20.29, 13.3, 1.39, 1.14, iron)
  fascia(side, 20.3, 26.68, 13.52, 1.23, 0.44, 0x9b3543)
  fascia(side, 26.72, 31.04, 13.34, 1.14, 0.34, ivory)
  cloth(side, 31.12, 36.11, 13.75, 1.09, 1.56, iron)
  fascia(side, 36.08, 40.65, 13.5, 1.09, 0.94, 0xd6c698)
  if (!near) return
  opening(left, 13.54)
  opening(double, 13.36)
  grill(double, 0.03, 1.58, 10.89, 2.42, iron)
  for (const x of [7.56, 10.26]) light(w, x, 13.86, 2.26, 0.78, 2, bronze, 0)
  glass(w, 4.62, 6.25, 12.73, iron, 1, 1.46)
  glass(w, 10.16, 11.41, 12.66, bronze, 1, 0.97)
  for (const [i, u] of [tea, lobby, wine, noodle, redDoor, shop, end].entries()) {
    if (i === 2 || i === 5) doors(u, 13.4)
    else opening(u, 13.3)
  }
  for (const [l, r] of [
    [0.3, 3.91],
    [11.61, 12.5],
    [13.89, 15.82],
    [16.09, 17.16],
    [18.8, 20.21],
    [22.25, 26.51],
    [26.92, 30.84],
    [31.27, 32.37],
    [33.91, 35.85],
    [36.3, 40.45],
  ]) {
    glass(side, l, r, 13.32, iron, Math.ceil((r - l) / 1.34), 0.47)
  }
  light(side, 2.62, 13.88, 3.86, 0.69, 4, iron, 0)
  bars(side, 8.64, 10.62, 1.41, 2.68, iron)
  text(east, 21, 2.74, 13.02, 4.81, 0.68, 1.19)
  text(east, 22, 13.72, 13.69, 4.04, 0.63, 0.55, iron)
  text(east, 23, 18.15, 13.57, 3.76, 0.53, 1.2, 0xf3be73)
  for (const face of [w, side]) {
    const bays =
      face === w
        ? [2.54, 5.91, 9.24]
        : [
            2.13, 4.47, 6.71, 9.07, 11.21, 13.62, 15.89, 18.27, 20.53, 22.93, 25.16, 27.55, 29.81, 32.17, 34.51, 36.79,
            39.12, 41.39,
          ]
    for (const y of [16.32, 19.73])
      for (const [i, u] of bays.entries()) {
        const width = face === side && i % 2 === 1 ? 0.73 : 1.23
        light(face, u, y, width, 1.99, 1, iron)
        face.ledge(0x8f6747, u, y + 2.07, width + 0.18, 0.17, 0.12, 0.064)
      }
    for (let i = 0; i < 17; i++) face.ledge(0xbc8b5f, 0.26, 15.72 + i * 0.431, 0.56, 0.39, 0.14, 0.043)
    dentils(face, 23.22, iron)
  }
  landing(side, 33.21, 3.07, iron, [15.98, 19.42])
}
