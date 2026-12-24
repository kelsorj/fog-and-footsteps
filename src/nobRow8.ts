// Jackson from Stockton through Pontiac, Duncombe and Jason. The 2023
// returns separate the party walls from the old sign and balcony outlines.
// Storefronts follow the street views rather than the assessor lot labels.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { ivory, panel, point, shell, type Part } from './houseDetails'
import { bars, escapeFlight, light } from './clayEast'
import { artwork } from './waterfrontGeometry'
import { duncombe } from './duncombe'
import { recordProfile } from './surveyLevels'

const iron = 0x393635,
  bronze = 0x7a5039,
  brick = 0x9b513b,
  jade = 0x126955,
  blue = 0x2794bb,
  carmine = 0xac3936,
  gold = 0xffce75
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
  '0017319': [
    18,
    164.29,
    43.75,
    [
      [155.4, -441.39],
      [155.4, -431.61],
      [164.29, -431.75],
      [165.38, -432.92],
      [171.31, -432.9],
      [172.97, -431.8],
      [179.27, -431.79],
      [179.28, -436.56],
      [176.86, -436.55],
      [176.95, -441.88],
      [169.54, -441.93],
      [169.52, -440.47],
      [162.89, -440.42],
      [162.87, -441.28],
    ],
    produce,
  ],
  '0011886': [
    4,
    184.08,
    40.18,
    [
      [155.4, -431.61],
      [155.4, -420.8],
      [184.08, -420.88],
      [184.05, -431.36],
    ],
    citySuper,
  ],
  '0012593': [
    13,
    154.76,
    43.52,
    [
      [155.4, -420.8],
      [155.4, -409.49],
      [184.65, -409.49],
      [184.77, -420.66],
      [178.59, -420.79],
      [178.59, -419.21],
      [164.58, -419.31],
      [164.57, -420.76],
    ],
    photo,
  ],
  '0007678': [
    11,
    196.44,
    40.08,
    [
      [186.94, -409.49],
      [196.89, -409.49],
      [196.44, -452.4],
      [187.88, -452.45],
      [187.88, -442.02],
      [179.43, -442.17],
      [179.52, -436.36],
      [182.75, -436.41],
      [182.87, -431.44],
      [187.04, -431.41],
    ],
    juice,
  ],
  '0011602': [
    9,
    205.69,
    37.39,
    [
      [196.89, -409.49],
      [205.7, -409.49],
      [205.82, -448.27],
      [197.7, -448.29],
      [197.86, -423.51],
      [196.94, -423.51],
    ],
    marquee,
  ],
  '0009600': [
    9,
    215.66,
    37.19,
    [
      [208.31, -409.49],
      [217.47, -409.49],
      [217.46, -452.58],
      [208.35, -452.54],
    ],
    salon,
  ],
  '0010451': [
    6,
    226.71,
    35.52,
    [
      [217.9, -409.49],
      [226.98, -409.49],
      [226.71, -452.58],
      [218.82, -452.62],
      [218.72, -423.44],
      [217.84, -423.5],
    ],
    hall,
  ],
  '0009725': [
    6,
    239.06,
    39.48,
    [
      [229.95, -409.49],
      [238.91, -409.49],
      [239.06, -452.4],
      [229.9, -452.26],
    ],
    bakery,
  ],
  '0027171': [
    4,
    249.37,
    34.14,
    [
      [238.91, -409.49],
      [249.34, -409.49],
      [249.29, -429.48],
      [238.86, -429.43],
    ],
    cinema,
  ],
  '0022150': [
    4,
    249.37,
    34.02,
    [
      [249.34, -409.49],
      [259.77, -409.49],
      [259.83, -430.7],
      [249.29, -430.61],
    ],
    pastry,
  ],
}
export function nobRow8Site(id: string) {
  return Object.hasOwn(sites, id)
}
export function nobRow8(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[] = []): Part[] | undefined {
  if (!nobRow8Site(lot.id)) return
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
// Some supermarket and bakery openings are up during business hours.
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
// Only lettering legible in the street references appears on the common sign sheet.
const lines = [
  '大同超市',
  '聯興超級市場',
  'City Super',
  'PHOTO FOCUS',
  'EWS Enterprises',
  'Tai Sung Jewelry',
  '新潮時裝精品店',
  'HUE AN COMPANY',
  'HERBS & GINSENG',
  '時新果汁',
  'ALL YOU CAN EAT',
  'DELICIOUS',
  'MARK’S BEAUTY SALON',
  '雙喜髮廊',
  'Tung Shing Trading Co.',
  '734 Jackson Street',
  'Wong Lee Bakery',
  '新鮮點心',
  'S & J Hair Salon',
  'Foot Reflexology',
  'GIFT ENTERTAINMENT',
  '電影世界',
  '得利點心',
  'Dick Lee Pastry',
  '1108 Stockton St.',
  '756',
  'JUICY FRUIT',
  '福',
  '寶',
  '佛',
  '具',
  'DIM SUM',
]
function text(s: Front, index: number, u: number, yWorld: number, width: number, h: number, out: number, c = 0xffffff) {
  if (!s.near || typeof document === 'undefined') return
  const k = 'jackson-duncombe-signs',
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
function blade(s: Front, x: number, depth: number, bottom: number, h: number, labels: number[], ink: number) {
  const { w } = s
  for (const [l, r] of [
    [0.1, depth],
    [depth, 0.1],
  ]) {
    const face = new Wall(w.b, ...point(w, x, l), ...point(w, x, r))
    const row = h / labels.length
    labels.forEach((index, i) =>
      text({ ...s, w: face }, index, face.len / 2, bottom + h - row * (i + 1), face.len - 0.09, row, 0.123, ink),
    )
  }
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
function table(w: Wall, l: number, r: number, c: number, y = grade(w, (l + r) / 2)) {
  const width = r - l
  w.ledge(c, (l + r) / 2, y + 0.86, width, 0.11, 0.39, 0.094)
  for (const x of [l + 0.072, r - 0.072]) w.ledge(c, x, y + 0.25, 0.125, 1.25, 0.195, 0.107)
  const n = Math.ceil(width / 0.73)
  for (let i = 0; i < n; i++) {
    const x = l + ((i + 0.5) * width) / n
    w.ledge(i % 2 ? 0xb69266 : 0x98754d, x, y + 0.32, width / n - 0.055, 0.45, 0.24, 0.12)
    w.ledge([0x96863a, 0x8b4b31, 0x56733c][i % 3], x, y + 1.04, width / n - 0.049, 0.245, 0.28, 0.109)
  }
}
function produce(s: Front) {
  const { w, near } = s
  const [shop] = rooms(s, 35.42, 0xded2ba, 0x484038, [[0.58, 9.34, 1.29]])
  fascia(w, 0, w.len, 33.74, 1.63, 1.69, jade)
  cloth(w, 0.37, 9.48, 33.57, 0.63, 1.84, jade)
  cornice(w, 43.48, 0x536558, 0.32, 0.49)
  if (!near) return
  text(s, 0, 5.23, 33.94, 4.81, 1.23, 1.752, 0xffebd5)
  text(s, 0, 5.23, 33.97, 4.75, 1.17, 1.759, 0xb62a46)
  // The small repeated flowers are on the valance, below the main sign.
  for (let i = 0; i < 9; i++) {
    const u = 0.88 + i
    w.ledge(0xf1bbc5, u, 33.4, 0.24, 0.08, 0.016, 1.874)
    w.ledge(0xe77385, u, 33.4, 0.09, 0.23, 0.018, 1.889)
  }
  opening(shop, 34.89)
  table(shop, 1.15, 4.08, bronze)
  table(shop, 5.85, 8.47, bronze)
  arched(w, [2.05, 4.86, 7.71], [35.94, 39.51], 1.61, 2.26, 0xb4ad9b, ivory)
  landing(w, 4.84, 3.14, 0xb6ac9e, [35.73, 39.34], -1)
  for (const x of [0.56, 3.38, 6.37, 9.11]) w.ledge(0xd2c3a4, x, 40.91, 0.203, 4.44, 0.18, 0.077)
}
function citySuper(s: Front) {
  const { w, near } = s
  const [broad, service] = rooms(s, 35.02, 0xe4dfd5, 0x494640, [
    [0.25, 9.16, 0.25],
    [9.27, 10.35, 0.24],
  ])
  shell(
    w.b,
    s.parts,
    [
      [173.22, -421.18],
      [184.04, -421.18],
      [184.04, -430.77],
      [173.22, -430.77],
    ],
    s.top,
    43.37,
    0xbeb4a2,
  )
  fascia(w, 0.04, 10.77, 33.52, 1.53, 1.61, 0x136355)
  cornice(w, 39.61, ivory, 0.21, 0.35)
  if (!near) return
  shutter(broad, 33.96, 0x494745)
  opening(service, 33.98, iron)
  text(s, 1, 5.9, 34.22, 5.54, 0.69, 1.667, 0xec6760)
  text(s, 2, 5.93, 33.61, 4.4, 0.59, 1.667)
  text(s, 24, 9.37, 33.54, 2.24, 0.23, 1.667)
  w.ledge(0xaa573f, 6.61, 37.48, 0.213, 4.63, 1.92, 0.96)
  for (const x of [2.63, 5.38, 8.17]) light(w, x, 35.34, 1.06, 2.29, 1, iron, 0.67)
  for (let i = 0; i < 32; i++) w.ledge(ivory, 0.23 + i * 0.331, 39.4, 0.153, 0.214, 0.15, 0.076)
}
function photo(s: Front) {
  const { w, near } = s,
    side = wSide(s),
    east = { ...s, w: side },
    tan = 0xcfb08b
  const [north, shop, slot, jewelry, herbs] = rooms(
    s,
    35.97,
    tan,
    0xba986a,
    [
      [0.65, 1.9, 0.43],
      [6.43, 8.22, 0.94],
    ],
    [
      [13.43, 14.57, 0.81],
      [14.83, 16.01, 0.72],
      [24.52, 25.74, 0.65],
    ],
  )
  cornice(side, s.top, tan)
  for (const face of [w, side]) {
    cornice(face, 43.16, 0xbca17d, 0.3, 0.52)
    cornice(face, 40.05, 0x92553a, 0.106, 0.166)
  }
  fascia(w, 2.53, 11.28, 35.08, 0.99, 0.22, 0x782a28)
  fascia(w, 2.53, 11.28, 34.47, 0.51, 1.05, 0x244579)
  fascia(side, 14.62, 19.1, 32.77, 0.8, 1.49, carmine)
  fascia(side, 19.1, 24.25, 32.83, 1.31, 1.6, 0xe5b9b1)
  fascia(side, 24.25, 29.22, 31.78, 1.39, 1.5, 0x689fbf)
  if (!near) return
  doors(north, 34.62, 0x77603a)
  opening(shop, 34.63)
  glass(w, 2.67, 6.41, 34.59, iron)
  glass(w, 8.27, 10.97, 34.62, iron)
  for (const x of [8.34, 9.23, 10.12]) w.face('flat', gold, x, 32.17, 0.78, 0.91, 0.13)
  text(s, 3, 7.13, 35.15, 6.36, 0.86, 0.283)
  text(s, 4, 8.57, 34.49, 4.87, 0.47, 1.112)
  w.ledge(0xf1b754, 4.6, 34.72, 3.91, 0.51, 0.083, 1.058)
  arched(w, [2.42, 5.67, 8.9], [36.55, 40.28], 1.15, 2.15, 0x725045, brick)
  glass(side, 0.31, 3.18, 34.83)
  side.face('flat', 0x3b3838, 3.31, 29.13, 10.11, 6.91, 0.015)
  for (const x of [6.28, 10.21, 12.89])
    light(side, x, x === 10.21 ? 33.39 : 33.84, 0.75, x === 10.21 ? 1.16 : 1.78, 1, bronze)
  // Stylize the white leaves on the dark wall without reusing a photograph.
  for (const [x, y, size] of [
    [5.01, 32.92, 0.76],
    [7.85, 33.06, 1.16],
    [11.53, 34.2, 0.81],
  ]) {
    const leaf = (t: number, bend: number) =>
      side.pt(x + size * (bend * 0.64 * t + 0.14 * t * t), y + size * (1.26 * t - 0.59), 0.046)
    side.b.rod(0x918f95, side.pt(x - 0.28, grade(side, x), 0.046), leaf(0, 0), 0.058)
    for (const bend of [-1, 0, 1]) {
      const contour = (t: number, dir: number) => {
        const offset = dir * 0.34 * size * Math.sin(Math.PI * t)
        const [xx, h, z] = leaf(t, bend)
        return side.pt(xx - side.x + offset, h - offset * bend, z - side.z + 0.006 * bend)
      }
      for (let i = 0; i < 7; i++) {
        const t = i / 7,
          u = (i + 1) / 7
        side.b.quad(
          'flat',
          bend === 0 ? 0x94979e : 0x797982,
          contour(t, -1),
          contour(t, 1),
          contour(u, 1),
          contour(u, -1),
        )
        for (const e of [-1, 1]) side.b.rod(0xc4c5c8, contour(t, e), contour(u, e), 0.028)
      }
      side.b.rod(0xc4c5c8, leaf(0, bend), leaf(1, bend), 0.033)
    }
  }
  opening(slot, 32.91)
  opening(jewelry, 32.86)
  glass(side, 16.12, 18.99, 32.84)
  glass(side, 19.2, 24.13, 32.86, iron, 3)
  doors(herbs, 31.89, bronze)
  glass(side, 25.79, 28.93, 31.81)
  text(east, 5, 16.86, 32.88, 4.08, 0.56, 1.55)
  text(east, 6, 21.68, 33.14, 4.58, 0.78, 1.66, iron)
  text(east, 7, 26.76, 32.27, 3.67, 0.54, 1.56, iron)
  text(east, 8, 26.76, 31.94, 2.53, 0.31, 1.56, iron)
  const downhill = [16.19, 18.9, 21.61, 24.32, 27.03]
  arched(side, [1.29, 2.94, 4.59, 7.69, 10.41, 13.36, ...downhill], [36.55, 40.28], 1.16, 2.15, 0x725045, brick)
  arched(side, downhill, [33.68], 1.16, 2.14, 0x725045, brick)
  landing(side, 2.87, 4.67, 0xa87a47, [36.29, 40.01])
}
function boards(w: Wall, base: number, top: number, c: number) {
  for (let y = base; y < top; y += 0.235) w.face('flat', c, 0, y, w.len, 0.021, 0.023)
}
function juice(s: Front) {
  const { w, near } = s,
    tan = 0xdda85d
  const [fruit, entrance, drinks] = rooms(s, 32.48, tan, 0x8e6845, [
    [0.14, 4.39, 1.23],
    [4.52, 5.94, 0.81],
    [6.03, 9.63, 0.77],
  ])
  cloth(w, 0.07, 4.42, 31.54, 0.8, 1.88, 0x068e77)
  fascia(w, 4.42, 9.88, 30.99, 1.43, 1.68, carmine)
  if (!near) return
  opening(fruit, 31.56)
  table(fruit, 0.08, 3.95, bronze, 28.49)
  opening(entrance, 31.01)
  opening(drinks, 31.07)
  drinks.ledge(0x7ab8a4, drinks.len / 2, 28.07, drinks.len - 0.12, 1.15, 0.25, 0.13)
  drinks.ledge(ivory, drinks.len / 2, 28.69, drinks.len, 0.1, 0.45, 0.12)
  w.face('flat', ivory, 7.04, 31.01, 2.21, 1.39, 1.735)
  w.face('flat', 0xe19023, 9.26, 31.01, 0.57, 1.39, 1.735)
  text(s, 9, 5.79, 31.53, 2.17, 0.77, 1.75)
  text(s, 26, 8.14, 31.31, 1.97, 0.46, 1.75, 0xb7493b)
  boards(w, 32.53, s.top, 0xa07541)
  for (const y of [33.17, 36.56]) for (const x of [1.64, 3.91, 6.16, 8.31]) light(w, x, y, 1.15, 2.17, 1, ivory)
  landing(w, 5.02, 4.14, ivory, [32.99, 36.39])
}
function marquee(s: Front) {
  duncombe(s.w.b, s.parts, s.near)
  const { w, near } = s,
    red = 0xbb3e42,
    green = 0x168058
  const [service, door] = rooms(s, 30.91, 0xe5d9bc, red, [
    [0.66, 1.51, 0.27],
    [4.39, 6.25, 0.97],
  ])
  const edge = (i: number) => i * (w.len / 12),
    depth = (i: number) => 1.04 + 1.68 * Math.sin((i * Math.PI) / 12)
  for (let i = 0; i < 12; i++) {
    const strip = new Wall(w.b, ...point(w, edge(i), depth(i)), ...point(w, edge(i + 1), depth(i + 1)))
    strip.ledge(green, strip.len / 2, 30.41, strip.len + 0.013, 1.69, 0.119, 0)
    w.b.quad(
      'flat',
      red,
      w.pt(edge(i), 29.59, 0),
      w.pt(edge(i + 1), 29.59, 0),
      strip.pt(strip.len, 29.59, 0),
      strip.pt(0, 29.59, 0),
    )
    if (near) {
      strip.ledge(0x3c5740, strip.len / 2, 30.26, strip.len, 0.084, 0.113, 0.08)
      strip.ledge(0xd99794, strip.len / 2, 29.94, 0.38, 0.21, 0.062, 0.062)
    }
  }
  for (const x of [0.08, 8.73]) w.ledge(green, x, 30.41, 0.129, 1.69, 1.04, 0.52)
  if (!near) return
  w.face('flat', gold, 7.88, 28.89, 0.77, 0.39, 0.04)
  text(s, 25, 8.27, 28.93, 0.59, 0.27, 0.059, iron)
  opening(service, 29.71, red)
  opening(door, 29.69)
  glass(w, 1.71, 4.33, 29.61, bronze, 3)
  glass(w, 6.31, 7.6, 29.6, bronze, 1)
  w.ledge(0xe4ae44, 4.39, 29.97, 0.59, 1.13, 0.84, 2.88)
  for (const x of [2.35, 6.55]) for (const y of [31.56, 34.62]) light(w, x, y, 2.74, 2.18, 3, red)
  for (let i = 0; i < 4; i++) {
    const x = 4 + i
    const strip = new Wall(w.b, ...point(w, edge(x), depth(x)), ...point(w, edge(x + 1), depth(x + 1)))
    text({ ...s, w: strip }, 27 + i, strip.len / 2, 30.37, 0.59, 0.72, 0.084, iron)
  }
}
function salon(s: Front) {
  const { w, near } = s,
    pink = 0xc78d89
  const [left, shop, right] = rooms(s, 30.07, 0xe5dcc8, 0xd4b894, [
    [0.54, 1.69, 0.73],
    [4.42, 5.67, 0.94],
    [7.98, 8.98, 0.68],
  ])
  cloth(w, 0.05, 4.15, 29.15, 0.97, 1.69, 0xa3615b)
  fascia(w, 4.15, 8.34, 28.44, 1.55, 1.56, pink)
  w.ledge(ivory, 1.37, 31.13, 0.18, 3.18, 1.99, 1.01)
  if (!near) return
  blade(s, 1.37, 1.97, 29.75, 1.47, [11, 31], 0x863a2d)
  doors(left, 28.72, iron)
  glass(w, 1.76, 3.91, 28.77, iron, 1, 1.02)
  opening(shop, 28.43)
  glass(w, 5.75, 7.68, 28.52, bronze, 1)
  doors(right, 28.47, bronze)
  text(s, 11, 1.4, 28.83, 1.77, 0.32, 1.74)
  text(s, 31, 3.14, 28.83, 1.53, 0.32, 1.74)
  text(s, 12, 6.24, 28.56, 3.92, 0.47, 1.617)
  text(s, 13, 6.24, 29.03, 3.4, 0.83, 1.617)
  boards(w, 30.09, s.top, 0xc5b696)
  for (const y of [30.53, 33.83]) for (const x of [1.31, 3.51, 5.72, 7.91]) light(w, x, y, 1.15, 2.19, 1, ivory)
  landing(w, 4.52, 4.15, 0x817777, [30.39, 33.71], -1)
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
function hall(s: Front) {
  const { w, near } = s,
    cream = 0xeadcbd,
    mint = 0x758676,
    ochre = 0xc7ae7e
  const [left, pair] = rooms(s, 29.78, cream, mint, [
    [0.51, 1.58, 0.62],
    [2.18, 4.51, 0.71],
  ])
  shell(
    w.b,
    s.parts,
    [
      [218, -409.74],
      [224.05, -409.74],
      [224.05, -418.4],
      [221.17, -418.4],
      [221.17, -423.07],
      [218, -423.07],
    ],
    s.top,
    38.16,
    cream,
  )
  shell(
    w.b,
    s.parts,
    [
      [219.74, -410.09],
      [220.95, -410.09],
      [220.95, -417.97],
      [219.74, -417.97],
    ],
    38.16,
    38.94,
    cream,
  )
  fascia(w, 0.04, 9.04, 28.55, 1.01, 2.78, ochre)
  w.ledge(ochre, 4.54, 28.53, 9, 0.12, 2.84, 1.42)
  for (const y of [28.54, 29.49]) w.ledge(mint, 4.54, y, 9.16, 0.14, 0.277, 2.81)
  for (let i = 0; i < 3; i++) w.ledge(mint, 4.54, 29.62 + i * 0.17, 2.46 - i * 0.56, 0.196, 0.4, 2.78)
  if (!near) return
  doors(left, 28.05, iron)
  doors(pair, 27.71, 0x662c26, 2)
  w.face('flat', 0xd3a043, 2.19, 27.73, 2.31, 0.47, 0.032)
  glass(w, 4.88, 8.57, 28.12, iron, 1, 0.88)
  grill(w, 4.88, 8.57, 25.22, 2.84, iron)
  w.face('flat', 0x2c4261, 4.84, 24.29, 3.81, 0.91, 0.06)
  for (const y of [30.17, 32.84]) for (const x of [2.45, 6.57]) light(w, x, y, 2.56, 2.04, 2, 0xae9a74)
  landing(w, 4.53, 8.01, iron, [32.66])
  cornice(w, 35.31, 0xd2bf9b, 0.17, 0.46)
  for (const x of [0.26, 4.53, 8.81]) w.ledge(cream, x, 32.44, 0.32, 5.43, 0.28, 0.12)
  const raised = panel(w, 0.1, 6.15, -0.25)
  for (const x of [1.26, 3.02, 4.78]) light(raised, x, 36.17, 1.38, 1.34, 2, 0xb39572)
  cornice(raised, 38.06, cream, 0.15, 0.39)
}
function bakery(s: Front) {
  const { w, near } = s,
    paint = 0x984838,
    orange = 0xd36d30
  const [store, bakes, entry] = rooms(s, 28.46, paint, 0x7a3a32, [
    [0.48, 2.48, 1.11],
    [4.86, 6.87, 1.27],
    [7.62, 8.56, 0.41],
  ])
  fascia(w, 0.08, 4.58, 27.19, 1.49, 1.47, 0xbc3325)
  fascia(w, 4.58, 8.93, 26.61, 0.96, 1.51, orange)
  w.ledge(ivory, 6.27, 28.68, 0.15, 1.26, 2.29, 1.24)
  if (!near) return
  blade(s, 6.27, 2.25, 28.11, 1.14, [17, 16], 0x99391e)
  opening(store, 27.22)
  glass(w, 2.57, 4.3, 27.21, iron, 1, 0.71)
  opening(bakes, 26.67)
  glass(w, 6.94, 7.52, 26.62, iron, 1)
  opening(entry, 26.68)
  bars(entry, 0.47, 23.14, 0.86, 3.47, 0x6f6254)
  glass(w, 4.88, 8.5, 28.46, ivory, 3, 3.36)
  text(s, 14, 2.32, 27.58, 4.14, 0.52, 1.53, gold)
  text(s, 15, 1.46, 27.25, 2.29, 0.29, 1.53)
  text(s, 16, 6.87, 26.86, 3.81, 0.41, 1.57)
  text(s, 17, 6.86, 27.2, 1.94, 0.32, 1.57, iron)
  for (let i = 0; i < 18; i++) w.ledge(orange, 4.7 + i * 0.24, 26.56, 0.217, 0.136, 0.103, 1.51)
  arched(w, [1.16, 2.9, 4.53, 6.19, 7.85], [29.02, 32.44, 35.83], 1.08, 2.08, 0xa99077, 0x713828)
  landing(w, 4.58, 8.48, ivory, [28.83, 32.27, 35.67])
}
function cinema(s: Front) {
  const { w, near } = s,
    lilac = 0x8c85ab
  const [shop, side, video] = rooms(s, 26.64, 0xb46b51, 0x95684b, [
    [1.08, 3.02, 1.26],
    [4.99, 5.98, 0.65],
    [6.72, 8.27, 1.29],
  ])
  shell(
    w.b,
    s.parts,
    [
      [244.04, -416.9],
      [245.83, -416.9],
      [245.83, -419.15],
      [244.04, -419.15],
    ],
    s.top,
    36.37,
    0xb08e73,
  )
  fascia(w, 0.04, 4.87, 25.51, 1.54, 1.65, lilac)
  fascia(w, 6.19, 10.4, 25.33, 1.28, 1.55, blue)
  w.ledge(0xe1b26b, 2.46, 25.24, 4.82, 0.57, 0.096, 1.65)
  if (!near) return
  opening(shop, 25.29)
  glass(w, 3.16, 4.69, 25.41, iron, 1)
  doors(side, 25.15, bronze)
  opening(video, 25.42)
  glass(w, 8.34, 9.91, 25.46, bronze, 1)
  text(s, 18, 2.36, 25.84, 3.06, 0.67, 1.71)
  text(s, 19, 2.41, 25.02, 4.02, 0.45, 1.71, 0x802718)
  text(s, 20, 8.27, 26.02, 3.68, 0.37, 1.61, iron)
  text(s, 21, 8.27, 25.43, 3.36, 0.63, 1.61, iron)
  for (let i = 0; i < 24; i++)
    for (const y of [25.34, 26.49]) w.face('flat', iron, 6.26 + 0.17 * i, y, 0.101, 0.085, 1.615)
  arched(w, [1.2, 3.21, 5.21, 7.22, 9.23], [27.28, 30.59], 1.19, 2.22, 0x574c43, brick)
  landing(w, 5.91, 4.17, iron, [27.09, 30.44])
}
function pastry(s: Front) {
  const { w, near } = s,
    cream = 0xe2d298,
    yellow = 0xdba728
  const [left, gate] = rooms(s, 26.04, cream, 0x8a684d, [
    [0.87, 1.91, 0.65],
    [2.17, 6.66, 0.39],
  ])
  // The center of the west half has a short apron in front of a higher rectangular cap.
  shell(
    w.b,
    s.parts,
    [
      [249.47, -414.93],
      [253.86, -414.93],
      [253.86, -423.59],
      [249.47, -423.59],
    ],
    s.top,
    35.22,
    cream,
  )
  shell(
    w.b,
    s.parts,
    [
      [249.47, -416.81],
      [253.86, -416.81],
      [253.86, -423.59],
      [249.47, -423.59],
    ],
    35.22,
    35.78,
    cream,
  )
  shell(
    w.b,
    s.parts,
    [
      [257.61, -419.74],
      [259.53, -419.74],
      [259.53, -423.55],
      [257.61, -423.55],
    ],
    s.top,
    35.27,
    cream,
  )
  fascia(w, 0.02, 10.42, 24.83, 1.09, 1.68, yellow)
  w.ledge(yellow, 6.65, 27.41, 0.14, 0.95, 2.27, 1.12)
  if (!near) return
  blade(s, 6.65, 2.22, 27.01, 0.84, [10, 31], 0x7f2217)
  opening(left, 24.77)
  opening(gate, 24.81)
  grill(gate, 0.05, 4.41, 21.58, 3.14, 0x80786c)
  glass(w, 6.74, 9.91, 24.77, bronze, 2, 0.79)
  for (const l of [0.04, 8.32]) w.face('flat', 0xa23236, l, 24.84, 2.06, 1.07, 1.737)
  text(s, 22, 5.21, 25.23, 4.44, 0.68, 1.747, 0x892725)
  text(s, 23, 5.21, 24.88, 5.11, 0.39, 1.747, 0x892725)
  arched(w, [1.26, 3.28, 5.24, 7.26, 9.23], [26.36, 29.91], 1.21, 2.21, 0x9e8e73, 0xb69f77)
  landing(w, 5.22, 2.39, 0x726e60, [26.17, 29.71])
}
