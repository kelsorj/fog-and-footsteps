// East Powell and the north side of Jackson, through Adele Court to Trenton.
// The upper facade is close to the 2023 USGS wall line. At shop level the
// doorways step back individually, leaving a continuous steep sidewalk.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { ivory, panel, point, railing, shell, type Part } from './houseDetails'
import { bars, entryArch, escapeFlight, light } from './clayEast'
import { artwork } from './waterfrontGeometry'
import type { Access } from './portalSteps'
import { stoop } from './surveyDetails'
import { recordProfile } from './surveyLevels'

const iron = 0x343434,
  bronze = 0x594138,
  jade = 0x3a7067,
  blue = 0x8ea8bd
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
type Site = [count: number, x: number, roof: number, edge: Point[], draw: (s: Front) => void]
const sites: Record<string, Site> = {
  '0109266': [
    4,
    26.01,
    48.63,
    [
      [8.94, -452.55],
      [8.94, -446.21],
      [26.1, -446.21],
      [26.2, -452.55],
    ],
    pale,
  ],
  '0026509': [
    8,
    8.56,
    52.09,
    [
      [8.94, -446.21],
      [8.94, -434.05],
      [26.1, -434.05],
      [26.1, -446.21],
      [19.01, -446.21],
      [19.02, -439.3],
      [15.88, -439.31],
      [16.01, -446.21],
    ],
    charcoal,
  ],
  '0027060': [
    12,
    8.94,
    53.65,
    [
      [8.94, -434.05],
      [8.94, -422.04],
      [15.1, -422.04],
      [15.09, -423.16],
      [19.63, -423.18],
      [19.64, -422.04],
      [26.1, -422.04],
      [26.1, -434.05],
      [19.8, -434.05],
      [19.81, -431.79],
      [15.01, -431.77],
      [15, -434.05],
    ],
    checks,
  ],
  '0025228': [
    4,
    8.99,
    53.7,
    [
      [8.94, -409.66],
      [26.39, -409.66],
      [26.1, -422.04],
      [8.94, -422.04],
    ],
    office,
  ],
  '0014565': [
    6,
    46.24,
    54.02,
    [
      [33.02, -409.66],
      [50.48, -409.66],
      [50.45, -428.55],
      [46.24, -428.36],
      [46.21, -426],
      [33.12, -426.13],
    ],
    salon,
  ],
  '0013978': [
    4,
    68.09,
    51.91,
    [
      [50.48, -409.66],
      [68.19, -409.66],
      [68.14, -426.86],
      [50.53, -426.91],
    ],
    market,
  ],
}
export function nobRow6Site(id: string) {
  return Object.hasOwn(sites, id)
}
export function nobRow6(
  b: Batch,
  item: Building,
  near: boolean,
  access?: Access,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  if (!nobRow6Site(item.id)) return
  const [count, x, top, ring, draw] = sites[item.id]
  if (item.p.length !== count || item.p[0][0] !== x) return
  const parts: Part[] = []
  draw({ w: new Wall(b, ...ring[0], ...ring[1]), parts, ring, base: item.base - 3, top, near, access, owned })
  return recordProfile(item, parts)
}

function band(w: Wall, y: number, c: number, h = 0.17, d = 0.24) {
  w.ledge(c, w.len / 2, y, w.len + 0.02, h, d, 0.41 * d)
}
type Slot = [l: number, r: number, depth: number]
function build(s: Front, upper: number, split: number, paint: number, slots: Slot[]) {
  const { w, parts, ring, base, top } = s,
    outline = [ring[0]]
  const backs = slots.map(([l, r, d]) => {
    outline.push(point(w, l, 0), point(w, l, -d), point(w, r, -d), point(w, r, 0))
    w.ledge(0x675b50, (r + l) / 2, split, r - l, 0.07, d, -d / 2)
    return panel(w, l, r, -d)
  })
  shell(w.b, parts, [...outline, ...ring.slice(1)], base, split, paint)
  shell(w.b, parts, ring, split, top, upper)
  band(w, top, upper)
  return backs
}
function cap(s: Front, x: number, z: number, u: number, v: number, h: number, c: number) {
  shell(
    s.w.b,
    s.parts,
    [
      [x, z],
      [u, z],
      [u, v],
      [x, v],
    ],
    s.top,
    h,
    c,
  )
}
function floor(w: Wall, x = w.len / 2) {
  return w.b.at(...point(w, x, 0.05))
}
function glass(w: Wall, trim: number, split: number, leaves = 1, y = floor(w)) {
  const width = w.len / leaves
  w.face('flat', 0x29282d, 0, y - 0.65, w.len, split - y + 0.65, 0.02)
  for (let i = 0; i < leaves; i++) {
    const x = width * (i + 0.5)
    w.ledge(trim, x, y + 1, width - 0.025, 2.62, 0.058, 0.055)
    light(panel(w, i * width, (i + 1) * width, 0.087), width / 2, y + 0.21, width - 0.12, 2.05, 1, trim, 0)
    w.ledge(ivory, x + width * 0.34, y + 1.04, 0.045, 0.34, 0.045, 0.19)
  }
  if (split - y > 2.68) light(w, w.len / 2, y + 2.4, w.len - 0.09, split - y - 2.44, leaves, trim, 0)
}
function display(w: Wall, l: number, r: number, head: number, posts: number, trim: number, base = 0.4) {
  const y = floor(w, (l + r) / 2) + base
  light(w, (l + r) / 2, y, r - l, head - y, posts, trim, 0)
}
function shade(w: Wall, l: number, r: number, low: number, h: number, out: number, paint: number, skirt = false) {
  const x = (l + r) / 2
  w.ledge(paint, x, low + h / 2, r - l, h, 0.09, out)
  w.ledge(paint, x, low + h - 0.04, r - l, 0.08, out, out / 2)
  for (const u of [l + 0.03, r - 0.03]) w.ledge(paint, u, low + h / 2, 0.06, h, out, out / 2)
  if (skirt) {
    w.b.quad(
      'flat',
      paint,
      w.pt(l, low, out),
      w.pt(r, low, out),
      w.pt(r, low - 0.22, out + 0.52),
      w.pt(l, low - 0.22, out + 0.52),
    )
    const n = Math.ceil((r - l) / 0.22)
    for (let i = 0; i < n; i++)
      w.ledge(paint, l + ((i + 0.5) * (r - l)) / n, low - 0.29, (r - l) / n - 0.008, 0.145, 0.04, out + 0.52)
  }
}

// One shared sheet per near batch, restricted to legible parts of the dated signs.
const signs = [
  'Sunshine & Baby',
  '890 JACKSON',
  'BEAUTY SALON',
  '850 JACKSON ST.',
  'M.P. SEAFOOD MARKET',
  '870',
  '中    山',
  '',
]
function caption(
  s: Front,
  line: number,
  x: number,
  y: number,
  width: number,
  h: number,
  out: number,
  paint = 0xffffff,
) {
  if (typeof document === 'undefined') return
  const { w } = s,
    key = 'jackson-adele-signs'
  if (!w.b.materials[key]) {
    artwork(w.b, key, 512, 512, (g) => {
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillStyle = 'white'
      g.font = 'bold 50px Arial'
      signs.forEach((text, row) => g.fillText(text, 256, 32 + row * 64, 498))
    })
    const sheet = w.b.materials[key] as MeshLambertMaterial
    sheet.vertexColors = true
    s.owned.push(sheet)
  }
  w.face(key, paint, x - width / 2, y, width, h, out, [0, 1 - (line + 1) / 8, 1, 1 - line / 8])
}
function flights(w: Wall, x: number, width: number, paint: number, heights: number[], direction = 1) {
  heights.forEach((y, i) =>
    escapeFlight(w, x, width, y, (heights[i + 1] ?? y) - y, (i % 2 ? -1 : 1) * direction, paint),
  )
}

function pale(s: Front) {
  const { w, near, top } = s
  const [shop] = build(s, 0xf2e6c9, 43.99, 0xddd3bc, [[0.46, 4.53, 1.32]])
  cap(s, 13.86, -446.52, 23.11, -450.5, 51.45, 0xd2c4ae)
  cap(s, 15.23, -446.85, 20.76, -449.02, 52.15, 0xbcae9c)
  shade(w, -0.02, w.len, 43.1, 0.74, 0.86, 0x143831)
  band(w, top, blue, 0.21, 0.44)
  if (!near) return
  glass(panel(shop, 0, 1.09, 0), iron, 43.95)
  display(shop, 1.16, 4, 43.62, 3, bronze, 0.25)
  glass(panel(w, 4.67, 5.79, 0), iron, 43.92)
  display(w, 5.82, 6.27, 43.59, 1, jade)
  for (const x of [0.19, w.len - 0.19]) w.ledge(blue, x, 46.03, 0.25, 4.42, 0.13, 0.06)
  for (const x of [1.61, 4.68]) {
    w.face('flat', blue, x - 0.42, 44.49, 0.84, 1.07, 0.026)
    light(w, x, 45.04, 0.85, 1.68, 2, iron, 0)
    w.ledge(blue, x, 46.87, 1.28, 0.24, 0.21, 0.09)
  }
  caption(s, 6, 3.15, 46.47, 2.06, 0.4, 0.053, 0xa63e39)
  band(w, 44.47, blue, 0.12, 0.12)
  for (let i = 0; i < 15; i++) {
    const x = 0.47 + i * 0.386
    w.ledge(blue, x, 47.73, 0.105, 0.4, 0.2, 0.092)
    for (const dir of [-1, 1]) {
      w.b.rod(blue, w.pt(x, 44.16, 0.077), w.pt(x + dir * 0.193, 44.39, 0.077), 0.048)
      w.b.rod(blue, w.pt(x, 47.83, 0.102), w.pt(x + dir * 0.19, 48.07, 0.102), 0.074)
    }
  }
  band(w, 48.17, blue, 0.09, 0.19)
}

function charcoal(s: Front) {
  const { w, near } = s
  const [shop, stair] = build(s, 0x837c76, 45.11, 0x625650, [
    [4.47, 6.12, 1.07],
    [8.96, 11.41, 1.84],
  ])
  cap(s, 16.53, -434.3, 19.42, -435.83, 54.43, 0x8e8682)
  shade(w, 0.01, 8.77, 44.04, 1.02, 1.13, 0xe4ac2b)
  band(w, 51.93, ivory, 0.26, 0.45)
  stoop(stair, stair.len / 2, stair.len, 42.32, 0.74, near, s.access, 0xa39b94)
  if (!near) return
  caption(s, 0, 4.5, 44.19, 6.57, 0.72, 1.186, 0x994032)
  for (const [l, r] of [
    [0.44, 4.26],
    [6.22, 8.65],
  ]) {
    display(w, l, r, 44.25, 2, bronze, 0.63)
    const y = floor(w, (l + r) / 2) + 0.63
    bars(w, (l + r) / 2, y, r - l, 44.26 - y, iron)
  }
  glass(shop, bronze, 45.08)
  glass(stair, iron, 45.1, 2, 42.32)
  for (const x of [8.98, 11.39])
    for (let i = 0; i < 4; i++)
      w.ledge(ivory, x + (x < 10 ? 1 : -1) * 0.053 * i, 44.57 + 0.104 * i, 0.16 + 0.082 * i, 0.12, 0.24, 0.1)
  for (const x of [1.93, 6.01, 10.18]) {
    for (const y of [45.68, 48.84]) light(w, x, y, 2.26, 2.02, 3, 0xb5b6ae, 0.83)
    if (x !== 6.01)
      for (const y of [45.35, 48.44])
        for (let i = 0; i < 8; i++)
          w.b.rod(
            ivory,
            w.pt(x - 0.73 + i * 0.18, y + 0.075 * Math.cos((Math.PI * i) / 2), 0.09),
            w.pt(x - 0.55 + i * 0.18, y + 0.075 * Math.cos((Math.PI * (i + 1)) / 2), 0.09),
            0.081,
          )
  }
  flights(w, 6.01, 3.32, iron, [45.25, 48.44], -1)
}

function checker(w: Wall, l: number, r: number, y: number, rows: number) {
  const n = Math.ceil((r - l) / 0.136)
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < n; i++)
      w.face('flat', (i + j) % 2 ? ivory : 0x232638, l + ((r - l) * i) / n, y + 0.135 * j, (r - l) / n, 0.135, 0.025)
}
function checks(s: Front) {
  const { w, near } = s,
    trim = 0x777e71
  const [left, right, side] = build(s, 0xe0ccb2, 46.03, 0x48546a, [
    [2.38, 3.68, 0.94],
    [7.13, 8.44, 1.17],
    [10.45, 11.71, 1.31],
  ])
  cap(s, 13.55, -423.18, 14.97, -425.12, 56.1, 0xb9a891)
  band(w, 53.62, trim, 0.26, 0.51)
  if (!near) return
  glass(left, iron, 45.86)
  glass(right, iron, 45.86)
  glass(side, bronze, 45.86)
  checker(w, 0.27, 11.73, 45.76, 1)
  for (const [l, r] of [
    [0.43, 2.33],
    [3.73, 7.09],
    [8.48, 10.04],
  ]) {
    const foot = floor(w, l) + 0.11
    checker(w, l, r, foot, 3)
    light(w, (l + r) / 2, foot + 0.41, r - l, 45.65 - foot - 0.41, r - l > 3 ? 2 : 1, iron, 0.82)
  }
  for (const y of [46.63, 50.06]) for (const x of [1.86, 4.48, 7.32, 9.96]) light(w, x, y, 1.37, 2, 2, trim, 0.77)
  band(w, 46.11, trim, 0.13)
  flights(w, 5.88, 4.17, trim, [46.24, 49.57], -1)
}

function office(s: Front) {
  const { w, ring, near } = s,
    brick = 0x954e3e,
    cream = 0xd8c1a3,
    trim = 0x744f41
  const [lobby] = build(s, cream, 45.73, brick, [[6.47, 11.14, 2.07]])
  cap(s, 14.89, -415.85, 19.14, -421.13, 55.06, 0xbba98e)
  shell(
    w.b,
    s.parts,
    [
      [15.02, -416.68],
      [17.9, -416.68],
      [17.9, -419.7],
      [15.02, -419.7],
    ],
    55.06,
    57.98,
    0x968c74,
  )
  if (!near) return
  const side = new Wall(w.b, ...ring[1], ...ring[2]),
    powell = new Wall(w.b, ...ring[3], ...ring[0])
  const strip = (a: Wall, x: number) => {
    a.face('flat', 0x272932, x - 0.59, 45.73, 1.18, 7.95, 0.025)
    for (const y of [46.76, 50.76]) light(a, x, y, 1.16, 2.77, 1, iron, 0.74)
    for (const u of [x - 0.61, x + 0.61]) a.ledge(trim, u, 49.72, 0.064, 8, 0.118, 0.055)
  }
  for (let i = 0; i < 6; i++) strip(w, 2.12 + 2.64 * i)
  for (let i = 0; i < 4; i++) {
    strip(powell, 1.66 + 3 * i)
    strip(side, 1.47 + 3.02 * i)
  }
  for (const [wall, parts] of [
    [
      w,
      [
        [0, 6.47],
        [11.14, w.len],
      ],
    ],
    [powell, [[0, powell.len]]],
  ] as const)
    for (const [l, r] of parts)
      for (let y = 42.05; y < 45.7; y += 0.117) wall.face('flat', 0xc1806e, l, y, r - l, 0.009, 0.013)
  for (const x of [6.59, 11.02]) w.ledge(0x53515a, x, 43.47, 0.24, 4.53, 0.31, 0.01)
  glass(panel(lobby, 1.07, 3.55, 0), iron, 45.67, 2)
  for (const [l, r] of [
    [0.04, 1.03],
    [3.59, 4.63],
  ])
    display(lobby, l, r, 45.59, 1, iron, 0.2)
  caption(s, 1, 13.63, 44.53, 2.98, 0.35, 0.047, 0xf1e0bf)
  railing(w, 13.67, 42.91, 5.03, 0.19, iron)
  w.face('flat', 0x62646b, 11.13, 40.49, w.len - 11.13, 2.43, 0.039)
  w.ledge(0x595c64, 16.93, 43.74, 0.26, 3.98, 0.24, 0.05)
  powell.face('flat', 0x393d42, 0.46, 42.63, 0.96, 2.58, 0.036)
  flights(powell, 1.67, 2.96, iron, [45.97, 49.97])
  side.face('flat', 0x545660, 0, 38.84, side.len, 6.89, 0.034)
  light(side, 5.74, 43.02, 9.08, 2.58, 9, iron, 0)
  flights(side, 10.38, 3.07, iron, [45.96, 49.96])
  railing(w, w.len / 2, 53.7, w.len - 0.55, -0.35, iron)
}

function salon(s: Front) {
  const { w, near, ring } = s,
    paint = 0xefd398
  const [shutter, second, green, beauty] = build(s, paint, 44.02, paint, [
    [0.32, 3.05, 0.6],
    [5.77, 6.95, 0.98],
    [7.49, 9.92, 0.59],
    [14.56, 15.94, 0.73],
  ])
  band(w, 53.89, jade, 0.21, 0.49)
  shade(w, 0.06, 3.16, 43.33, 0.7, 0.84, ivory, true)
  shade(w, 3.19, 7.05, 43.24, 0.78, 0.83, 0xedd061)
  shade(w, 7.09, 10.41, 43.13, 0.83, 0.94, 0x117457)
  shade(w, 13.25, 17.18, 42.79, 1.14, 1.12, 0x124c9a)
  if (!near) return
  glass(shutter, iron, 43.38, 2)
  for (let i = 0; i < 8; i++) {
    const dx = shutter.len / 8
    for (const y of [41.16, 42.14])
      for (const j of [0, 1])
        shutter.b.rod(iron, shutter.pt(dx * (i + j), y, 0.24), shutter.pt(dx * (i + 1 - j), y + 0.98, 0.24), 0.036)
  }
  display(w, 3.42, 5.7, 43.52, 2, ivory)
  glass(second, iron, 43.43)
  glass(green, ivory, 43.61, 2)
  glass(beauty, 0xc9a451, 43.08)
  for (const [l, r] of [
    [13.34, 14.51],
    [15.97, 17.05],
  ])
    display(w, l, r, 43.18, 1, iron)
  caption(s, 2, 15.18, 43.02, 3.49, 0.61, 1.18)
  caption(s, 5, 8.83, 43.34, 2.13, 0.43, 1.005, 0x143d6a)
  entryArch(w, 11.8, 2.06, floor(w, 11.8), jade, iron)
  band(w, 53.62, 0x926f46, 0.095, 0.33)
  for (let i = 0; i < 6; i++) {
    const x = 1.63 + 2.83 * i
    for (const y of [44.44, 47.43, 50.41]) light(w, x, y, 1.74, 1.84, 2, jade, 0.52)
    for (let k = -2; k <= 2; k++) w.ledge(jade, x + 0.254 * k, 52.36, 0.2, 0.45 - 0.15 * Math.abs(k), 0.19, 0.094)
  }
  flights(w, 11.86, 3.55, ivory, [44.1, 47.07, 50.01], -1)
  const side = new Wall(w.b, ...ring[5], ...ring[0])
  for (const y of [44.44, 47.43, 50.41]) for (const x of [2.74, 5.79, 10.34]) light(side, x, y, 1.18, 1.79, 2, jade)
  side.face('flat', bronze, 5.06, 39.62, 1.3, 2.75, 0.031)
  flights(side, 5.84, 2.6, iron, [44.1, 47.07, 50.01], -1)
  band(side, 53.89, jade, 0.21, 0.49)
}

function market(s: Front) {
  const { w, near, ring } = s,
    paint = 0xe4cba6,
    trim = 0x52645d
  const [sideDoor, herbs, fish] = build(s, paint, 42.18, 0xd3b790, [
    [0.93, 2.04, 0.75],
    [5.42, 6.89, 1.03],
    [11.36, 13.31, 1.41],
  ])
  cap(s, 55.86, -415.65, 59.08, -421.51, 53.12, 0xc4b39a)
  band(w, 52.53, paint, 0.65, 0.3)
  band(w, 52.94, 0xd4bb96, 0.16, 0.49)
  shade(w, 5.16, 11.17, 41.18, 1.17, 0.95, 0xba302c)
  shade(w, 11.21, w.len, 40.91, 1.38, 1.09, 0x1780b9, true)
  if (!near) return
  glass(sideDoor, bronze, 42.04)
  glass(herbs, bronze, 41.68)
  glass(fish, iron, 41.34)
  w.face('flat', 0x292725, 2.54, 39.08, 2.49, 2.76, 0.035)
  bars(w, 3.79, 39.24, 2.4, 2.54, 0x787775)
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI * i) / 8,
      b = (Math.PI * (i + 1)) / 8
    w.b.rod(
      ivory,
      w.pt(3.8 + 0.83 * Math.cos(a), 40.52 + 0.85 * Math.sin(a), 0.19),
      w.pt(3.8 + 0.83 * Math.cos(b), 40.52 + 0.85 * Math.sin(b), 0.19),
      0.045,
    )
  }
  display(w, 7, 10.15, 41.72, 2, trim, 0.28)
  w.face('flat', 0x524b42, 10.17, 38.64, 0.9, 3.02, 0.04)
  display(w, 13.37, 17.49, 41.06, 2, iron, 0.38)
  caption(s, 3, 8.17, 41.44, 4.59, 0.54, 1.01)
  caption(s, 4, 14.42, 41.31, 5.93, 0.61, 1.15)
  for (const y of [42.68, 45.61, 48.56])
    for (const [x, width] of [
      [1.66, 1.77],
      [4.21, 2.41],
      [7.44, 2.56],
      [10.48, 1.77],
      [12.78, 1.69],
      [15.39, 2.46],
    ])
      light(w, x, y, width, 1.79, width > 2 ? 3 : 2, trim, 0)
  for (const x of [1.18, 6.28, 11.37, 16.47]) w.ledge(trim, x, 51.06, 0.31, 0.39, 0.14, 0.06)
  band(w, 50.46, trim, 0.087, 0.23)
  flights(w, 4.39, 3.14, 0xb59b81, [42.29, 45.24, 48.18], 1)
  const side = new Wall(w.b, ...ring[1], ...ring[2])
  for (const y of [42.68, 45.61, 48.56])
    for (const x of [2.62, 6.1, 9.48, 13.79]) light(side, x, y, 1.39, 1.84, 2, trim, 0)
  display(side, 0.58, 2.3, 40.73, 2, trim, 0.84)
  shade(side, 0, 2.88, 40.91, 1.38, 1.05, 0x1780b9)
  flights(side, 6.12, 3.33, 0xb59b81, [42.29, 45.24, 48.18])
  band(side, 52.53, paint, 0.65, 0.3)
  band(side, 52.94, 0xd4bb96, 0.16, 0.49)
}

// July and August 2025 show open glazing at the Trenton corner. The first
// trunk is inside the shop. Retain both slots in the seeded tree sequence.
export function nobRow6Canopies(limits: Map<string, number>) {
  limits.set('60.3,-409.9', 0)
  limits.set('69.2,-411.4', 0)
}
