// North Jackson from Trenton to Stockton, then north along west Stockton.
// July and August 2025 street views locate the openings. The 2023 returns
// put the walls behind the awning edges traced in several city outlines.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { ivory, panel, point, railing, shell, type Part } from './houseDetails'
import { bars, entryArch, escapeFlight, light } from './clayEast'
import { artwork } from './waterfrontGeometry'
import type { Access } from './portalSteps'
import { stoop } from './surveyDetails'
import { recordProfile } from './surveyLevels'

const iron = 0x363638,
  bronze = 0x59423a,
  jade = 0x116457,
  grey = 0x686868,
  red = 0x903d39,
  mint = 0x83c7bd
type Front = {
  w: Wall
  ring: Point[]
  parts: Part[]
  base: number
  top: number
  near: boolean
  access?: Access
  owned: MeshLambertMaterial[]
}
type Site = [count: number, x: number, roof: number, ring: Point[], draw: (s: Front) => void]
const sites: Record<string, Site> = {
  '0036343': [
    10,
    81.61,
    49.19,
    [
      [75.52, -409.65],
      [84.1, -409.65],
      [84.1, -418.53],
      [82.73, -418.54],
      [82.85, -421.09],
      [84.01, -421.81],
      [84.06, -427.46],
      [81.59, -427.48],
      [81.61, -429.4],
      [75.49, -429.47],
    ],
    trenton,
  ],
  '0007643': [
    12,
    102.6,
    46.94,
    [
      [84.1, -409.65],
      [103.47, -409.65],
      [103.69, -418.1],
      [102.35, -418.12],
      [102.6, -434.37],
      [103.64, -434.35],
      [103.76, -442.08],
      [94.38, -442.23],
      [94.13, -426.35],
      [85.52, -426.49],
      [85.38, -417.74],
      [84.1, -417.76],
    ],
    sage,
  ],
  '0034982': [
    6,
    113.49,
    44.77,
    [
      [105.86, -409.65],
      [119.2, -409.65],
      [119.17, -418.95],
      [113.41, -418.95],
      [113.49, -427.2],
      [106.03, -427.28],
    ],
    office,
  ],
  '0044280': [
    8,
    125.61,
    43.56,
    [
      [119.2, -409.65],
      [134.55, -409.65],
      [134.55, -418.89],
      [125.61, -418.99],
      [124.41, -417.59],
      [123.86, -417.62],
      [123.84, -418.85],
      [119.17, -418.95],
    ],
    corner,
  ],
  '0011434': [
    14,
    133.65,
    47.45,
    [
      [134.55, -427.25],
      [134.55, -439.9],
      [125.64, -439.64],
      [125.66, -438.16],
      [114.32, -438.34],
      [114.3, -439.82],
      [105.75, -439.95],
      [105.56, -427.6],
      [114.24, -427.47],
      [114.26, -429.03],
      [125.6, -428.85],
      [125.58, -427.29],
    ],
    tianTian,
  ],
  '0027432': [
    4,
    134.44,
    42.6,
    [
      [134.55, -439.9],
      [134.55, -446.46],
      [105.92, -446.46],
      [105.75, -439.95],
    ],
    wingSing,
  ],
  '0045367': [
    8,
    105.84,
    43.58,
    [
      [134.55, -446.46],
      [134.55, -452.54],
      [123.04, -452.43],
      [122.9, -451.01],
      [113.88, -450.99],
      [114.03, -452.43],
      [105.84, -452.43],
      [105.92, -446.46],
    ],
    riceRoll,
  ],
  '0009296': [
    8,
    136.15,
    41.93,
    [
      [134.55, -452.54],
      [134.55, -460.69],
      [94.48, -460.89],
      [94.47, -446.35],
      [99.15, -446.35],
      [99.15, -447.32],
      [103.68, -447.32],
      [103.68, -452.43],
    ],
    seafood,
  ],
}
export function nobRow7Site(id: string) {
  return Object.hasOwn(sites, id)
}
export function nobRow7(
  b: Batch,
  item: Building,
  near: boolean,
  access?: Access,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  if (!nobRow7Site(item.id)) return
  const [count, x, top, ring, draw] = sites[item.id]
  if (item.p.length !== count || item.p[0][0] !== x) return
  const parts: Part[] = []
  draw({ w: new Wall(b, ...ring[0], ...ring[1]), parts, ring, base: item.base - 3, top, near, access, owned })
  return recordProfile(item, parts)
}
function band(w: Wall, y: number, c: number, h = 0.17, d = 0.24) {
  w.ledge(c, w.len / 2, y, w.len + 0.02, h, d, d * 0.41)
}
type Slot = [left: number, right: number, depth: number]
// Keep both sides of the turning market in one ground polygon. Cut back
// the collision shell at the doors but keep the signboards above the walk.
function build(s: Front, upper: number, split: number, paint: number, slots: Slot[], sideSlots: Slot[] = []) {
  const { w, ring, base, top, parts } = s
  const outline: Point[] = []
  function entrances(wall: Wall, slots: Slot[]) {
    outline.push([wall.x, wall.z])
    return slots.map(([l, r, d]) => {
      outline.push(point(wall, l, 0), point(wall, l, -d), point(wall, r, -d), point(wall, r, 0))
      wall.ledge(0x695d53, (l + r) / 2, split, r - l, 0.07, d, -d / 2)
      return panel(wall, l, r, -d)
    })
  }
  const backs = entrances(w, slots)
  if (sideSlots.length) backs.push(...entrances(new Wall(w.b, ...ring[1], ...ring[2]), sideSlots))
  shell(w.b, parts, [...outline, ...ring.slice(sideSlots.length ? 2 : 1)], base, split, paint)
  shell(w.b, parts, ring, split, top, upper)
  band(w, top, upper)
  return backs
}
function floor(w: Wall, x = w.len / 2) {
  return w.b.at(...point(w, x, 0.05))
}
function casing(w: Wall, x: number, y: number, width: number, h: number, paint: number, d = 0.11) {
  w.ledge(paint, x, y + h / 2, width, h, d, d / 2)
}
function door(w: Wall, head: number, frame = iron, y = floor(w)) {
  w.face('flat', 0x28272b, 0, y - 0.57, w.len, head - y + 0.57, 0.015)
  const n = w.len > 1.65 ? 2 : 1
  for (let i = 0; i < n; i++) {
    const span = w.len / n,
      x = (i + 0.5) * span
    light(w, x, y + 0.13, span - 0.04, 2.15, 1, frame, 0)
    w.ledge(ivory, x + span * 0.33, y + 1.05, 0.045, 0.37, 0.09, 0.17)
  }
  if (head - y > 2.62) light(w, w.len / 2, y + 2.34, w.len - 0.05, head - y - 2.38, n, frame, 0)
}
function canopy(w: Wall, l: number, r: number, y: number, h: number, d: number, c: number) {
  const x = (l + r) / 2
  w.ledge(c, x, y + h / 2, r - l, h, 0.1, d)
  w.ledge(c, x, y + h - 0.04, r - l, 0.08, d, d / 2)
  for (const u of [l + 0.03, r - 0.03]) w.ledge(c, u, y + h / 2, 0.06, h, d, d / 2)
}
function slope(
  w: Wall,
  l: number,
  r: number,
  y: number,
  d: number,
  rise: number,
  top: number,
  front: number,
  h = 0.42,
) {
  w.b.quad('flat', top, w.pt(l, y, d), w.pt(r, y, d), w.pt(r, y + rise, 0.02), w.pt(l, y + rise, 0.02))
  w.ledge(front, (r + l) / 2, y - h / 2, r - l, h, 0.06, d)
  for (const x of [l + 0.042, r - 0.042]) w.b.rod(iron, w.pt(x, y + rise - 0.04, 0.01), w.pt(x, y - 0.02, d), 0.07)
}
function escape(w: Wall, x: number, span: number, y: number, h: number, c: number, dir = 1) {
  escapeFlight(w, x, span, y, h, dir, c)
  escapeFlight(w, x, span, y + h, 0, -dir, c)
}
function shutter(w: Wall, head: number, c: number) {
  const y = floor(w) - 0.48
  w.face('flat', c, 0, y, w.len, head - y, 0.037)
  for (let h = y + 0.15; h < head; h += 0.16) w.face('flat', 0x48464a, 0, h, w.len, 0.018, 0.049)
  for (const x of [0.044, w.len - 0.044]) w.ledge(grey, x, (y + head) / 2, 0.086, head - y, 0.17, 0.068)
}
// Readable portions of the dated signs, batched in one local sheet.
const labels = [
  '四季瓜果    各種蔬菜    新鮮肉類',
  '818',
  '新聯華超級市場',
  'TIAN TIAN MARKET INC',
  '1117',
  '新永勝點心快餐',
  'WING SING DIM SUM',
  '1125 Stockton St.',
  'RICE ROLL EXPRESS',
  '金門腸粉',
  '生猛海水海鮮',
  '生劏豬肉羊肉',
  '多 興 超',
  'TAX',
]
function word(s: Front, i: number, x: number, y: number, width: number, h: number, out: number, c = 0xffffff) {
  if (typeof document === 'undefined') return
  const { w } = s,
    key = 'stockton-bedford-signs'
  if (!w.b.materials[key]) {
    artwork(w.b, key, 1024, 1024, (g) => {
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillStyle = 'white'
      g.font = 'bold 51px Arial'
      labels.forEach((txt, k) => {
        const width = g.measureText(txt).width
        if (!width) return
        g.save()
        g.translate(512, 32 + 64 * k)
        g.scale(996 / width, 1)
        g.fillText(txt, 0, 0)
        g.restore()
      })
    })
    const sheet = w.b.materials[key] as MeshLambertMaterial
    sheet.vertexColors = true
    s.owned.push(sheet)
  }
  w.face(key, c, x - width / 2, y, width, h, out, [0, 1 - (i + 1) / 16, 1, 1 - i / 16])
}
function counter(w: Wall, l: number, r: number, y: number, c: number, produce = false) {
  const x = (l + r) / 2
  w.face('flat', 0x262324, l, y - 0.66, r - l, 3.45, 0.018)
  w.ledge(c, x, y + 0.81, r - l, 0.12, 0.36, 0.13)
  for (const u of [l + 0.06, r - 0.06, x]) w.ledge(c, u, y + 0.17, 0.105, 1.22, 0.19, 0.13)
  if (!produce) return
  const n = Math.max(2, Math.round((r - l) / 0.64))
  for (let i = 0; i < n; i++) {
    const u = l + ((i + 0.5) * (r - l)) / n
    w.ledge(i % 2 ? 0x947148 : 0xbc9d72, u, y + 0.25, (r - l) / n - 0.09, 0.45, 0.17, 0.11)
    w.ledge([0x71833c, 0x9c5434, 0xc9913d, 0x68873e][i % 4], u, y + 0.98, (r - l) / n - 0.04, 0.22, 0.23, 0.135)
  }
}
function trenton(s: Front) {
  const { w, near } = s
  const [entry, side] = build(s, 0xeac786, 40.94, 0x54463e, [
    [0.36, 1.7, 1.15],
    [6.91, 8.12, 1.06],
  ])
  slope(w, 0, 8.56, 40.25, 1.7, 0.62, 0xba4141, 0x175749, 0.47)
  band(w, 48.93, 0x906946, 0.23, 0.51)
  band(w, 49.28, 0xdec19c, 0.29, 0.65)
  if (!near) return
  door(entry, 40.76, bronze)
  door(side, 40.73, bronze)
  counter(w, 1.76, 6.86, 37.28, 0x8d6b4f, true)
  word(s, 0, 4.25, 39.83, 7.53, 0.35, 1.74)
  for (const y of [41.84, 45.12]) for (const x of [1.93, 4.41, 6.73]) light(w, x, y, 1.22, 2.04, 1, bronze, 0.48)
  for (const y of [41.1, 41.31]) band(w, y, 0xba9166, 0.106, 0.135)
  escape(w, 4.19, 2.23, 41.49, 3.24, 0x725040, -1)
  w.ledge(0x944037, 0.68, 42.07, 0.14, 2.06, 1.22, 0.64)
}
function sage(s: Front) {
  const { w, near } = s,
    paint = 0xb2af83
  const [west, first, gated, service, arch] = build(s, 0xeee6bf, 39.54, paint, [
    [0.24, 2.8, 0.32],
    [3.05, 5.25, 1.07],
    [8.7, 9.71, 0.68],
    [12.63, 15.35, 0.53],
    [15.8, 18.86, 0.53],
  ])
  band(w, 39.58, paint, 0.25, 0.34)
  band(w, 46.78, 0xe2d6b0, 0.3, 0.49)
  if (!near) return
  shutter(west, 39.22, 0x606364)
  door(first, 38.6, bronze)
  door(gated, 38.21)
  shutter(panel(service, 0, 1.69, 0), 38.25, 0xa7a7a1)
  door(panel(service, 1.72, service.len, 0), 38.25, paint)
  for (const [x, width] of [
    [9.21, 0.98],
    [11.18, 2.09],
  ]) {
    const y = floor(w, x) - 0.2
    const gate = x < 10 ? gated : panel(w, x - width / 2, x + width / 2, 0)
    gate.face('flat', 0x322f2e, 0, y, gate.len, 38.2 - y, 0.028)
    bars(gate, gate.len / 2, y, gate.len, 38.2 - y, grey)
  }
  entryArch(arch, arch.len / 2, 2.93, floor(arch), paint, grey)
  for (const [l, r] of [
    [3.03, 5.19],
    [5.52, 8.37],
    [8.7, 18.89],
  ]) {
    for (const y of [38.49, 39.22]) w.ledge(0x8a855d, (l + r) / 2, y, r - l, 0.061, 0.095, 0.056)
    for (const x of [l, r]) w.ledge(0x8a855d, x, 38.85, 0.059, 0.75, 0.095, 0.056)
  }
  for (let i = 0; i < 7; i++) {
    const x = 2.04 + i * 2.54
    for (const y of [40.11, 43.11]) {
      light(w, x, y, 1.31, 1.78, 2, 0xb79779, 0.78)
      w.ledge(red, x, y + 1.48, 1.23, 0.084, 0.074, 0.094)
      for (const dx of [-0.275, 0.275]) w.ledge(red, x + dx, y + 1.6, 0.041, 0.26, 0.052, 0.09)
    }
  }
  escape(w, 9.73, 3, 39.93, 3.04, 0x8a845c, -1)
}
function office(s: Front) {
  const { w, near } = s
  const [stair] = build(s, 0xd7d8d5, 37.9, 0xd6bf9d, [[1.45, 3.99, 2.12]])
  shell(
    w.b,
    s.parts,
    [
      [110.86, -413.28],
      [116.6, -413.28],
      [116.6, -418.06],
      [110.86, -418.06],
    ],
    s.top,
    47.45,
    0xafa393,
  )
  stoop(stair, stair.len / 2, stair.len, 34.66, 0.96, near, s.access, 0xb69678)
  casing(w, w.len / 2, 37.33, w.len, 0.73, 0x353436, 0.59)
  if (!near) return
  door(stair, 37.33, iron, 34.66)
  for (const x of [1.58, 3.86]) {
    w.b.rod(grey, w.pt(x, 35.14, -0.14), w.pt(x, 35.61, -1.07), 0.05)
    w.b.rod(grey, w.pt(x, 34.11, -0.14), w.pt(x, 35.14, -0.14), 0.05)
  }
  word(s, 1, 0.83, 37.03, 0.76, 0.33, 0.069, iron)
  for (let i = 0; i < 6; i++) for (const y of [38.9, 42.15]) light(w, 1.36 + i * 2.1, y, 1.42, 1.37, 1, grey, 0)
  for (let i = 0; i < 4; i++) light(w, 5.88 + i * 1.95, 36.46, 0.96, 0.8, 1, iron, 0)
  for (const x of [2.2, 6.86, 11.53]) w.ledge(iron, x, 37.99, 0.21, 0.19, 0.34, 0.7)
}
function archedPairs(w: Wall, centers: number[], y: number) {
  for (const x of centers)
    for (const sill of [y, y + 3.24]) {
      light(w, x, sill, 2.13, 1.83, 2, 0xd0a387, 0.5)
      w.ledge(red, x, sill + 0.94, 0.113, 1.86, 0.082, 0.113)
      for (const sign of [-1, 1]) {
        w.b.triangle(
          'flat',
          0x725747,
          w.pt(x + sign * 1.075, sill + 1.81, 0.05),
          w.pt(x, sill + 1.81, 0.05),
          w.pt(x, sill + 2.06, 0.05),
        )
        w.b.rod(0xcead94, w.pt(x + sign * 1.09, sill + 1.83, 0.075), w.pt(x, sill + 2.08, 0.075), 0.105)
      }
    }
}
function corner(s: Front) {
  const { w, near, ring } = s,
    other = new Wall(w.b, ...ring[1], ...ring[2])
  const [shut, shop, returnShop, stair] = build(
    s,
    0xe7c9ac,
    36.39,
    0x554339,
    [
      [0.23, 3.77, 0.33],
      [3.98, 5.7, 1.02],
    ],
    [
      [0.19, 1.49, 0.78],
      [6.5, 8.35, 1.98],
    ],
  )
  stoop(stair, stair.len / 2, stair.len, 32.12, 0.8, near, s.access, 0x977f70)
  canopy(w, 0, 3.81, 35.13, 1.08, 0.96, mint)
  canopy(w, 3.81, 15.61, 35.92, 0.25, 1.19, 0x3268ae)
  slope(w, 5.83, 10.58, 35.25, 1.54, 0.53, jade, 0x434748, 0.52)
  slope(w, 10.62, 15.45, 35.11, 1.67, 0.64, jade, 0x434748, 0.54)
  canopy(other, 0, 9.24, 35.25, 1.55, 1.2, mint)
  slope(other, 0.03, 6.08, 34.81, 1.64, 0.39, 0x13544c, 0x952b36, 0.47)
  for (const wall of [w, other]) {
    band(wall, 43.12, 0xc8ac93, 0.21, 0.56)
    band(wall, 43.62, 0xe5c4a9, 0.12, 0.29)
  }
  if (!near) return
  shutter(shut, 35.5, grey)
  door(shop, 35.8)
  door(returnShop, 35.17)
  door(stair, 35.17, bronze, 32.12)
  counter(w, 5.76, 15.26, 32.44, jade, true)
  counter(other, 1.5, 6.2, 31.92, jade, true)
  for (let i = 0; i < 5; i++) other.ledge(jade, 4.64, 35.72 + 0.14 * i, 6.14, 0.041, 0.027, 1.265)
  word({ ...s, w: other }, 12, 4.52, 35.47, 5.1, 1.11, 1.29, 0xf3b4c0)
  archedPairs(w, [2.25, 5.91, 9.68, 13.16], 36.92)
  archedPairs(other, [2.73, 6.79], 36.92)
  escapeFlight(w, 3.93, 4.04, 39.99, 0, 1, 0x928374)
  for (let i = 0; i < 2; i++) w.ledge(grey, 4.46 + 0.45 * i, 38.14, 0.034, 3.74, 0.05, 1.02)
  for (let i = 0; i < 12; i++) w.ledge(grey, 4.68, 36.49 + i * 0.3, 0.48, 0.035, 0.075, 1.02)
  for (let i = 0; i < 9; i++) w.ledge(grey, 0.56 + i * 1.77, 36.57, 0.04, 1.1, 0.04, 1.06)
  w.ledge(grey, 7.62, 37.1, 14.18, 0.045, 0.045, 1.06)
}
// The top storey at 1117 is a covered gallery. The long eaves rise at
// both ends, in front of two outer rooms and a shadowed central opening.
function tianTian(s: Front) {
  const { w, near } = s,
    teal = 0x097c77,
    cream = 0xe5dac9
  const [west, entry, east] = build(s, cream, 35.32, 0x393737, [
    [0.44, 2.06, 1.05],
    [5.09, 7.12, 1.44],
    [10.29, 12.16, 1.25],
  ])
  canopy(w, 0.04, w.len - 0.02, 33.01, 2.2, 1.82, teal)
  for (let i = 0; i < 12; i++) {
    const dx = (w.len - 0.18) / 12,
      x = 0.09 + (i + 0.5) * dx,
      y = 47.63 + 0.36 * Math.pow((i - 5.5) / 5.5, 4)
    w.ledge(0x376558, x, y, dx + 0.033, 0.18, 1.63, 0.79)
    if (near) {
      w.ledge(0xaf8343, x, y - 0.14, dx + 0.03, 0.13, 1.51, 0.74)
      for (const d of [-0.34, 0, 0.34]) w.ledge(0x765532, x + d, y - 0.26, 0.116, 0.16, 1.57, 0.76)
    }
  }
  if (!near) return
  for (const slot of [west, entry, east]) door(slot, 34.82)
  counter(w, 2.1, 5.05, 30.8, bronze, true)
  counter(w, 7.16, 10.23, 30.67, bronze, true)
  word(s, 2, 6.63, 34.19, 8.83, 0.94, 1.89, 0xdf493c)
  word(s, 3, 6.66, 33.69, 7.9, 0.55, 1.89)
  word(s, 4, 6.63, 33.29, 1.17, 0.39, 1.89)
  for (const x of [2.02, 4.89, 7.72, 10.59]) {
    for (const y of [35.73, 39.25]) {
      light(w, x, y, 1.54, 2.05, 2, bronze, 0.8)
      w.ledge(0x576b56, x, y + 2.13, 1.9, 0.23, 0.29, 0.14)
      for (const d of [-0.81, 0.81]) w.ledge(0x546455, x + d, y + 1.88, 0.174, 0.4, 0.23, 0.13)
    }
  }
  band(w, 42.71, 0x68725f, 0.23, 0.66)
  w.face('flat', 0x3a3331, 3.31, 42.84, 6.02, 3.61, 0.038)
  for (const x of [1.83, 10.81]) {
    w.face('flat', mint, x - 1.41, 42.82, 2.82, 4.21, 0.027)
    light(w, x, 43.09, 2.26, 2.37, 3, iron, 0.74)
  }
  for (const x of [0.55, 3.31, 9.33, 12.07]) w.ledge(jade, x, 44.92, 0.15, 4.54, 0.16, 0.147)
  escapeFlight(w, 6.23, 6.6, 35.49, 3.49, 1, ivory)
  escapeFlight(w, 6.23, 6.6, 38.98, 3.89, -1, ivory)
  escapeFlight(w, 6.32, 12.39, 42.87, 0, 1, ivory)
}
function wingSing(s: Front) {
  const { w, near } = s,
    paint = 0xbaa99c,
    vermilion = 0xb72b36
  const [left, right] = build(s, 0xb6b1ac, 34.88, paint, [
    [0.41, 1.54, 0.96],
    [4.06, 5.95, 1.52],
  ])
  canopy(w, 0, w.len, 33.08, 1.91, 1.13, vermilion)
  band(w, 42.35, 0x686057, 0.32, 0.51)
  if (!near) return
  for (let i = 0; i < 30; i++) w.ledge(vermilion, ((i + 0.5) * w.len) / 30, 33.01, 0.21, 0.19, 0.066, 1.13)
  word(s, 5, 3.29, 34.25, 4.78, 0.6, 1.19)
  word(s, 6, 3.29, 33.86, 3.88, 0.38, 1.19)
  word(s, 7, 1.02, 33.27, 1.51, 0.23, 1.19)
  w.ledge(red, 0.11, 36.49, 0.19, 3.47, 1.63, 0.82)
  door(left, 34.3)
  door(right, 34.3, bronze)
  counter(w, 1.56, 4.02, 30.33, 0xe1b57a)
  for (let i = 0; i < 3; i++) {
    const h = 31.55 + i * 0.39
    w.ledge(0xc49766, 2.79, h, 2.43, 0.05, 0.31, 0.14)
    for (let k = 0; k < 5; k++)
      w.ledge((i + k) % 2 ? 0xb4774f : 0xdeae7b, 1.83 + k * 0.47, h + 0.13, 0.44, 0.19, 0.19, 0.09)
  }
  for (const y of [35.52, 38.79]) for (const x of [1.6, 4.99]) light(w, x, y, 1.61, 1.77, 1, grey, 0.69)
  light(w, 3.28, 38.81, 0.86, 1.82, 1, grey, 0)
  w.face('flat', 0xb45349, 2.38, 40.94, 1.81, 0.64, 0.041)
  escapeFlight(w, 3.21, 6.19, 38.47, 0, -1, 0xbbbab4)
  for (const dx of [-0.21, 0.21]) w.b.rod(0xbbbab4, w.pt(3.38 + dx, 35.08, 0.46), w.pt(2.06 + dx, 38.47, 0.95), 0.061)
  for (let i = 0; i < 11; i++)
    w.ledge(0xbbbab4, 3.38 - i * 0.12, 35.08 + i * 0.308, 0.44, 0.055, 0.081, 0.46 + i * 0.045)
}
function riceRoll(s: Front) {
  const { w, near } = s,
    burgundy = 0x801829,
    trim = 0x87867e
  const [left, entrance, right] = build(s, 0xd3d0c6, 34.47, 0x696962, [
    [0.36, 1.52, 0.65],
    [1.85, 4.34, 1.43],
    [4.68, 5.79, 1.06],
  ])
  canopy(w, 0, w.len, 33.02, 1.52, 1.28, burgundy)
  band(w, 34.67, trim, 0.15, 0.22)
  band(w, 42.69, trim, 0.31, 0.47)
  if (!near) return
  for (const v of [left, entrance, right]) door(v, 34.47)
  word(s, 8, 3.47, 33.88, 3.46, 0.39, 1.34)
  word(s, 9, 3.4, 33.29, 2.88, 0.56, 1.34)
  for (const y of [35.48, 39.07]) {
    for (const x of [1.19, 4.91]) light(w, x, y, 1.31, 1.42, 1, trim, 0.81)
    light(w, 3.04, y - 0.07, 1.41, 2.04, 2, trim, 0.8)
  }
  escapeFlight(w, 3.09, 2.22, 35.31, 3.65, -1, 0x777d77)
  escapeFlight(w, 3.03, 5.72, 38.96, 0, -1, 0x777d77)
  w.ledge(jade, 3.04, 38.28, 5.41, 0.73, 0.093, 0.107)
  word(s, 13, 1.21, 38.01, 1.03, 0.45, 0.169)
  w.ledge(ivory, 3.04, 41.74, 5.37, 0.77, 0.097, 0.068)
  for (const x of [0.33, 3.04, 5.76]) w.ledge(trim, x, 42.56, 0.21, 0.68, 0.48, 0.161)
}
function seafood(s: Front) {
  const { w, near } = s,
    trim = 0x807669,
    scarlet = 0xc54132
  const [main, side] = build(s, 0xa88166, 34.52, 0x484748, [
    [0.8, 5.76, 1.39],
    [6.44, 7.66, 0.83],
  ])
  canopy(w, 0.02, w.len - 0.03, 32.45, 1.38, 1.15, scarlet)
  band(w, 41.87, trim, 0.31, 0.46)
  if (!near) return
  casing(w, 4.06, 33.83, 8.05, 0.59, 0xdad1bf, 0.91)
  word(s, 10, 2.16, 32.95, 3.11, 0.53, 1.22, 0xffcf85)
  word(s, 11, 5.5, 32.95, 3.08, 0.53, 1.22, 0xffcf85)
  casing(w, 3.28, 32.17, 4.96, 1.72, iron, 0.13)
  for (let i = 0; i < 6; i++) w.face('flat', grey, 0.8, 32.23 + i * 0.15, 4.96, 0.014, 0.152)
  door(panel(main, 0.11, 2.71, 0), 33.17)
  counter(main, 2.72, 4.91, 30.17, 0xccc3ab)
  door(side, 33.81, bronze)
  for (const x of [1.46, 3.18, 4.91, 6.63]) for (const y of [35.02, 38.26]) light(w, x, y, 1.07, 1.91, 1, bronze, 0.51)
  escape(w, 4.03, 3.38, 34.82, 3.27, iron, 1)
  for (const x of [0.42, w.len - 0.42]) w.ledge(trim, x, 41.88, 0.55, 0.72, 0.58, 0.205)
  band(w, 42.23, 0xc7bda3, 0.18, 0.32)
}
