// The cast-iron shops on the south side of Jackson face the brick row
// between Balance and Sansome. Wall planes and decks follow USGS 2023
// returns. Keep the street apertures from the dated panorama comparisons.
import { type Access, portalSteps } from './portalSteps'
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { ivory, panel, point, shell, type Part } from './houseDetails'
import { bars, light, escapeFlight } from './clayEast'
import { artwork } from './waterfrontGeometry'
import { recordProfile } from './surveyLevels'

const iron = 0x2e2826,
  bronze = 0x453937,
  brick = 0xa35c42,
  stone = 0xd8c9b3
type Front = {
  w: Wall
  ring: Point[]
  base: number
  top: number
  access?: Access
  near: boolean
  parts: Part[]
  owned: MeshLambertMaterial[]
}

type Site = [first: number, count: number, top: number, detail: (s: Front) => void, ring: Point[]]
const south = (l: number, r: number, z: number): Point[] => [
  [r, -394.4],
  [l, -394.4],
  [l, z],
  [r, z],
]
const north = (l: number, r: number): Point[] => [
  [l, -409.25],
  [r, -409.25],
  [r, -427.85],
  [l, -427.85],
]
const sites: Record<string, Site> = {
  '0015666': [
    618.42,
    4,
    18.8,
    westHotaling,
    [
      [618.28, -394.4],
      [601.92, -394.4],
      [601.71, -380.44],
      [618.28, -380.43],
    ],
  ],
  '0008949': [639.62, 4, 19.2, eastHotaling, south(624.34, 639.72, -368.29)],
  '0014840': [647.23, 4, 16.05, aesop, south(639.72, 647.45, -358.95)],
  '0004045': [
    662.69,
    8,
    13.65,
    blitz,
    [
      [662.4, -394.4],
      [647.45, -394.4],
      [647.45, -362.04],
      [662.94, -362.05],
      [662.88, -371.52],
      [662.86, -373.36],
    ],
  ],
  '0004798': [
    685.63,
    10,
    14.85,
    pediments,
    [
      [676.5, -394.4],
      [662.4, -394.4],
      [662.86, -373.36],
      [665.22, -373.35],
      [665.22, -372.52],
      [662.87, -372.54],
      [662.88, -371.52],
      [676.5, -371.53],
    ],
  ],
  '0009741': [689.24, 4, 22.2, bentley, north(668.1, 689.5)],
  '0112751': [695.46, 4, 12.07, balcony, north(689.5, 695.54)],
  '0038644': [695.49, 4, 16.35, sansome, north(695.54, 704.67)],
}
export function nobRow11Site(id: string) {
  return Object.hasOwn(sites, id)
}
export function nobRow11(
  b: Batch,
  lot: Building,
  near: boolean,
  access?: Access,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  if (!nobRow11Site(lot.id)) return

  const [first, count, top, detail, ring] = sites[lot.id]
  if (lot.p.length !== count || lot.p[0][0] !== first) return
  const parts: Part[] = []
  detail({ w: new Wall(b, ...ring[0], ...ring[1]), base: lot.base - 3, top, ring, parts, owned, near, access })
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
// Each fanlight is above the passage, leaving the straight part open.
function fan(w: Wall, x: number, y: number, span: number, rise: number, c: number, fill = iron) {
  const arc = (i: number) =>
    w.pt(x + span * 0.5 * Math.cos((i * Math.PI) / 10), y + rise * Math.sin((i * Math.PI) / 10), 0.052)
  for (let i = 0; i < 10; i++) {
    w.b.triangle('flat', fill, w.pt(x, y, 0.052), arc(i), arc(i + 1))
    w.b.rod(c, arc(i), arc(i + 1), 0.136, 'matte', 'box')
  }
}
function crown(s: Front, w: Wall, y: number, c: number, dentils = false) {
  w.ledge(c, w.len / 2, (s.top + y) / 2, w.len, y - s.top, 0.25, -0.11)
  cornice(w, y, c, 0.145, 0.35)
  if (dentils && s.near) for (let x = 0.16; x < w.len; x += 0.32) w.ledge(c, x, y - 0.2, 0.15, 0.2, 0.23, 0.125)
}
function grid(w: Wall, u: number, y: number, span: number, height: number, n: number, m: number, c: number) {
  light(w, u, y, span, height, n, c, 0)
  for (let i = 1; i < m; i++) w.face('flat', c, u - span / 2, y + (i * height) / m - 0.022, span, 0.044, 0.094)
}

const lines = [
  '463',
  '451',
  'ISABEL',
  'MARANT',
  'Aēsop',
  '435',
  'blitz',
  '407',
  'A.P.C.',
  'BENTLEY',
  '414',
  'ANINE BING',
]
function text(s: Front, index: number, u: number, yWorld: number, width: number, h: number, out: number, c = 0xffffff) {
  if (!s.near || typeof document === 'undefined') return
  const k = 'jackson-hotaling-signs',
    b = s.w.b
  if (!b.materials[k]) {
    artwork(b, k, 1024, 512, (g) => {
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
    y = 1 - Math.floor(index / 2) / 8
  s.w.face(k, c, u - width / 2, yWorld, width, h, out, [x, y - 1 / 8, x + 0.5, y])
}
function reverseSide(s: Front) {
  return new Wall(s.w.b, ...s.ring.at(-1)!, ...s.ring[0])
}
// Deep cast posts, narrow molded returns and a small center boss.
function posts(w: Wall, edges: number[], top: number, trim: number) {
  for (const x of edges) {
    const low = grade(w, x) - 0.18
    w.ledge(trim, x, (low + top) / 2, 0.27, top - low, 0.24, 0.108)
    w.ledge(trim, x, top - 0.17, 0.38, 0.32, 0.31, 0.123)
    w.ledge(trim, x, low + 0.27, 0.36, 0.53, 0.3, 0.123)
    w.face('flat', 0x978776, x - 0.057, low + 0.68, 0.114, top - low - 1.1, 0.232)
    w.ledge(0x9d7859, x, low + 1.98, 0.15, 0.18, 0.095, 0.258)
  }
}
function framed(
  w: Wall,
  x: number,
  y: number,
  width: number,
  height: number,
  trim: number,
  peak = false,
  blind = false,
) {
  if (blind) w.face('flat', 0xcac1b6, x - width / 2, y, width, height, 0.05)
  else light(w, x, y, width, height, 1, iron, 0.54)
  for (const d of [-1, 1]) w.ledge(trim, x + d * (width / 2 + 0.06), y + height * 0.5, 0.14, height + 0.12, 0.18, 0.082)
  const lintel = y + height + 0.09
  w.ledge(trim, x, lintel, width + 0.47, 0.19, 0.295, 0.088)
  w.ledge(trim, x, y - 0.08, width + 0.34, 0.16, 0.23, 0.091)
  if (peak) {
    w.b.triangle(
      'flat',
      trim,
      w.pt(x - width * 0.68, lintel, 0.12),
      w.pt(x + width * 0.68, lintel, 0.12),
      w.pt(x, lintel + 0.29, 0.12),
    )
    for (const d of [-1, 1])
      w.b.rod(trim, w.pt(x + d * (width / 2 + 0.26), lintel, 0.2), w.pt(x, lintel + 0.31, 0.2), 0.14, 'matte', 'box')
  } else fan(w, x, lintel + 0.06, width + 0.32, 0.14, trim, trim)
}
function display(w: Wall, l: number, r: number, y: number, top: number, n = 2, c = iron) {
  light(w, (l + r) / 2, y, r - l, top - y, n, c, 0)
  w.ledge(c, (l + r) / 2, top - 1.03, r - l, 0.1, 0.12, 0.085)
}
// Two distinct globe returns at the alley mouth. The planters are
// approximate from the street views and adjacent foliage, not surveyed bases.
// Keep these small near-only details out of the walkway collision mesh.
function alleyLamp(b: Batch, west: boolean) {
  const x = west ? 618.72 : 623.24,
    z = -392.26,
    y = b.at(x, z),
    black = 0x292522
  b.post(black, x, y - 0.06, z, 0.17, 0.4)
  b.post(black, x, y + 0.1, z, 0.32, 0.235)
  b.post(black, x, y + 0.41, z, 0.08, 0.27)
  b.post(black, x, y + 0.45, z, 8.4 - y - 0.45, 0.102)
  b.post(black, x, 8.23, z, 0.09, 0.2)
  b.post(black, x, 8.31, z, 0.075, 0.32)
  b.solid('ball', 0xf6e6c3, x, 8.6, z, 0.515, 0.57, 0.515)
  b.post(black, x, 8.855, z, 0.05, 0.21)
  b.post(black, x, 8.89, z, 0.11, 0.065)

  const px = west ? 618.73 : 623.84,
    pz = west ? -390.38 : -390.62,
    ground = b.at(px, pz)
  b.post(0x97553c, px, ground - 0.04, pz, 0.27, 0.465)
  b.post(0xb16345, px, ground + 0.22, pz, 0.27, 0.55)
  b.post(0xc87f5e, px, ground + 0.48, pz, 0.095, 0.62)
  b.post(0x4f3627, px, ground + 0.57, pz, 0.022, 0.53)
  b.rod(0x523e2b, [px, ground + 0.58, pz], [px, ground + 2.75, pz + 0.21], 0.08)
  for (const [dx, dy, dz, c] of [
    [0, 2.95, 0.22, 0x485b2f],
    [west ? 0.29 : -0.29, 2.71, 0.38, 0x394929],
    [0, 2.68, -0.12, 0x526536],
  ]) {
    b.solid('crown', c, px + dx, ground + dy, pz + dz, 0.94, 1.15, 0.99)
  }
}
function westHotaling(s: Front) {
  const { w } = s,
    side = reverseSide(s)
  const [shop, entry] = rooms(s, 9.44, 0xdad1c4, 0xc4b8a5, [
    [5.55, 7.91, 0.53],
    [13.71, 15.98, 0.55],
  ])
  crown(s, w, 19.61, ivory, true)
  cornice(w, 10.23, ivory, 0.23, 0.41)
  w.ledge(ivory, 6.73, 8.13, 3.15, 0.28, 1.19, 0.52)
  if (!s.near) return
  alleyLamp(w.b, true)
  posts(w, [0.22, 2.85, 5.49, 8.12, 10.8, 13.47, 16.13], 9.57, ivory)
  for (const x of [1.54, 4.17, 9.47, 12.14]) display(w, x - 1.17, x + 1.17, 5.36, 9.43, 1)
  doors(shop, 9.44, iron, 2)
  doors(entry, 9.44, iron, 2)
  text(s, 0, 6.73, 8.02, 0.63, 0.212, 1.125, iron)
  for (const x of [1.54, 4.17, 6.8, 9.47, 12.14, 14.8]) {
    framed(w, x, 11.12, 1.21, 2.62, ivory)
    framed(w, x, 15.37, 1.21, 2.33, ivory, true)
  }
  for (const x of [5.13, 8.05, 10.91]) for (const y of [11.12, 15.37]) light(side, x, y, 1.05, 2.48, 1, ivory)
  escapeFlight(side, 9.6, 3.92, 11, 4.25, 1, bronze)
  escapeFlight(side, 9.6, 3.92, 15.25, 0, -1, bronze)
  cornice(side, 10.23, ivory, 0.23, 0.4)
}
function eastHotaling(s: Front) {
  const { w } = s,
    side = wSide(s),
    c = 0xc6baaa
  const [entry, shop] = rooms(s, 9.38, c, c, [
    [2.86, 4.99, 0.28],
    [5.39, 7.58, 0.82],
  ])
  crown(s, w, 20.2, ivory, true)
  cornice(w, 10.16, ivory, 0.24, 0.37)
  if (!s.near) return
  alleyLamp(w.b, false)
  posts(w, [0.19, 2.66, 5.18, 7.71, 10.23, 12.75, 15.19], 9.36, ivory)
  w.face('flat', 0xb1a79b, 0.33, 5.71, 2.18, 3.49, 0.018)
  doors(entry, 9.38, iron, 2)
  doors(shop, 9.38, iron, 2)
  text({ ...s, w: entry }, 1, 1.05, 7.49, 0.53, 0.22, 0.1, 0xeecc83)
  text(s, 2, 6.46, 9.68, 1.64, 0.22, 0.037, iron)
  text(s, 3, 6.46, 9.44, 1.81, 0.22, 0.037, iron)
  for (const x of [8.97, 11.49, 13.97]) {
    grid(w, x, 5.66, 2.21, 3.72, 2, 2, iron)
    for (const dx of [-0.64, 0, 0.64]) w.ledge(ivory, x + dx, 5.34, 0.5, 0.42, 0.11, 0.047)
  }
  for (const x of [1.42, 3.92, 6.45, 8.97, 11.49, 13.97]) {
    framed(w, x, 11.17, 1.07, 2.91, ivory, x === 1.42 || x === 13.97, x === 1.42)
    framed(w, x, 15.56, 1.07, 2.79, ivory, false, x === 1.42)
  }
  display(side, 0.25, 1.71, 5.69, 9.38, 1)
  for (const y of [11.17, 15.56]) for (const x of [1.21, 6, 10.8]) framed(side, x, y, 1.04, 2.73, ivory)
}
function aesop(s: Front) {
  const { w } = s,
    c = 0xcbbda7,
    trim = 0x917961
  const [shop, entry] = rooms(s, 9.2, c, 0xe4d6bf, [
    [0.44, 2.13, 0.65],
    [5.54, 7.21, 0.52],
  ])
  crown(s, w, 16.84, trim, true)
  cornice(w, 10.12, trim, 0.22, 0.34)
  if (!s.near) return
  posts(w, [0.28, 2.32, 5.39, 7.45], 9.26, stone)
  doors(shop, 9.21, iron)
  doors(entry, 9.21, iron)
  display(w, 2.44, 5.26, 5.76, 9.2, 3)
  bars(w, 3.85, 5.75, 2.79, 2.32, iron)
  text(s, 4, 3.85, 6.56, 1.05, 0.36, 0.21)
  for (const x of [1.38, 3.87, 6.34]) framed(w, x, 10.93, 1.08, 3.22, trim, x !== 3.87)
}
function blitz(s: Front) {
  const { w } = s,
    c = 0xddd3bc,
    trim = 0xa68f76
  const [office, gate] = rooms(s, 8.98, c, c, [
    [2.71, 4.93, 0.38],
    [7.68, 9.87, 0.44],
  ])
  // The registry joins this shop to a lower wing behind its neighbor.
  shell(
    w.b,
    s.parts,
    [
      [676.78, -371.53],
      [662.88, -371.52],
      [662.94, -362.05],
      [663.1, -354.03],
      [676.56, -354.06],
    ],
    s.base,
    13.05,
    c,
  )
  crown(s, w, 14.54, ivory, true)
  cornice(w, 9.8, trim, 0.19, 0.32)
  if (!s.near) return
  posts(w, [0.17, 2.58, 5.07, 7.55, 10.01, 12.47, 14.79], 9.48, stone)
  for (let i = 0; i < 6; i++) {
    const x = 1.36 + 2.45 * i
    if (i !== 1 && i !== 3) grid(w, x, 5.15, 2.14, 3.82, 3, 4, iron)
    fan(w, x, 9.01, 2.17, 0.36, trim, i < 3 ? iron : c)
    light(w, x, 10.58, 1.13, 2.56, 2, bronze, 0.52)
    w.ledge(trim, x, 13.21, 1.42, 0.16, 0.264, 0.094)
  }
  doors(office, 8.98, iron, 2)
  doors(gate, 8.98, iron, 2)
  bars(gate, gate.len / 2, 5.06, gate.len - 0.08, 3.38, iron)
  text({ ...s, w: office }, 5, 1.11, 7.35, 0.64, 0.27, 0.112, 0xc7a058)
  const sign = new Wall(w.b, ...point(w, 5.04, 0.94), ...point(w, 5.04, 0.04))
  sign.ledge(iron, 0.45, 7.92, 0.9, 0.78, 0.075, 0)
  text({ ...s, w: sign }, 6, 0.45, 7.81, 0.82, 0.27, 0.05)
}
function pediments(s: Front) {
  const { w } = s,
    c = 0xe2d9cb,
    trim = 0x99816d
  const [left, right] = rooms(s, 9.28, c, 0xcebfab, [
    [0.26, 1.74, 0.28],
    [12.28, 13.81, 0.42],
  ])
  crown(s, w, 15.34, c)
  cornice(w, 10.01, trim, 0.19, 0.32)
  // The eastern third is a taller building with a separate escape.
  const ring: Point[] = [
    [685.55, -394.4],
    [676.5, -394.4],
    [676.5, -371.53],
    [676.78, -371.53],
    [676.92, -357.05],
    [685.54, -357.06],
  ]
  const other = { ...s, ring, w: new Wall(w.b, ...ring[0], ...ring[1]), top: 17.35 }
  const [apc] = rooms(other, 8.97, 0xe6ddcf, c, [[4.48, 6.63, 0.52]])
  const j = other.w
  // Pitched roof over the narrow storefront, visible beyond the low parapet.
  for (const x of [0, j.len]) {
    w.b.quad(
      'flat',
      0x95857a,
      j.pt(x, 17.35, 0),
      j.pt(j.len / 2, 18.64, 0),
      j.pt(j.len / 2, 18.64, -22.8),
      j.pt(x, 17.35, -22.8),
    )
  }
  j.b.triangle('flat', c, j.pt(0, 17.35, 0), j.pt(j.len, 17.35, 0), j.pt(j.len / 2, 18.64, 0))
  crown(other, j, 18.65, 0xeee7db)
  if (!s.near) return
  posts(w, [0.14, 1.89, 4.47, 7.07, 9.65, 12.18, 13.97], 9.36, stone)
  doors(left, 9.29, iron)
  doors(right, 9.29, iron)
  for (const x of [3.19, 5.77, 8.36, 10.94]) display(w, x - 1.13, x + 1.13, 5.56, 9.28, 1)
  for (const x of [1.09, 3.19, 5.77, 8.36, 10.94, 13.03]) framed(w, x, 10.56, 1.09, 2.79, trim, x > 1.1 && x < 13)
  posts(j, [0.16, 2.27, 4.43, 6.78, 8.93], 9.05, stone)
  doors(apc, 8.97, iron, 2)
  text({ ...other, w: apc }, 7, 1.07, 7.33, 0.55, 0.21, 0.11, stone)
  for (const x of [1.18, 3.33, 5.61, 7.85]) {
    if (x !== 5.61) display(j, x - 0.94, x + 0.94, 5.03, 8.97, 1)
    light(j, x, 10.12, 1.12, 2.44, 1, iron, 0.54)
    fan(j, x, 12.56, 1.12, 0.52, 0xd3bfa6, iron)
    light(j, x, 14.46, 1.12, 2.12, 1, iron, 0.6)
  }
  escapeFlight(j, 4.55, 4.64, 10.01, 4.27, 1, iron)
  escapeFlight(j, 4.55, 4.64, 14.28, 0, -1, iron)
  const blade = new Wall(j.b, ...point(j, 6.8, 0.93), ...point(j, 6.8, 0.04))
  blade.ledge(iron, 0.44, 8.88, 0.87, 0.38, 0.09, 0)
  text({ ...other, w: blade }, 8, 0.44, 8.77, 0.8, 0.21, 0.058)
}
function bentley(s: Front) {
  const { w } = s,
    side = reverseSide(s),
    rose = 0xc18f7b,
    trim = 0xc49b83
  const [office, boutique] = rooms(s, 9.68, rose, trim, [
    [5.91, 8.21, 0.55],
    [17.45, 19.59, 0.44],
  ])
  crown(s, w, 23.27, rose, true)
  cornice(w, 10.04, trim, 0.26, 0.59)
  if (!s.near) return
  for (const x of [0.53, 5.41, 8.74, 12.21, 15.77, 20.94]) {
    w.ledge(trim, x, 7.23, 0.56, 4.97, 0.3, 0.1)
    if (x === 8.74 || x === 12.21)
      for (let i = 0; i < 9; i++) w.ledge(0xb58671, x, 5.15 + i * 0.51, 0.8, 0.42, 0.29, 0.201)
  }
  for (const [l, r] of [
    [0.95, 5.12],
    [9.22, 11.74],
    [12.67, 15.36],
    [16.08, 17.45],
    [19.59, 20.54],
  ]) {
    display(w, l, r, 5.36, 8.31, r - l > 3 ? 2 : 1)
    grid(w, (l + r) / 2, 8.33, r - l, 1.33, Math.ceil((r - l) / 0.55), 2, iron)
    w.ledge(0x495438, (l + r) / 2, 5.4, r - l, 0.17, 0.29, 0.15)
  }
  doors(office, 8.17, iron, 2)
  doors(boutique, 8.08, ivory, 2)
  for (const [door, x] of [
    [office, 7.06],
    [boutique, 18.52],
  ] as const) {
    grid(door, door.len / 2, 8.3, door.len, 1.37, 4, 2, iron)
    for (const i of [1, 2, 3])
      door.ledge(x > 10 ? ivory : iron, door.len / 2, 5.04 + i * 0.48, door.len, 0.04, 0.038, 0.135)
  }
  text(s, 9, 3.04, 7.91, 2.22, 0.34, 0.129)
  text({ ...s, w: office }, 10, 1.15, 7.64, 0.63, 0.27, 0.11)
  text({ ...s, w: boutique }, 11, 1.07, 7.44, 1.72, 0.21, 0.112)
  // Leaf-off views from both ends show paired bays and a full arch
  // over each end pair on the top floor. The two inner courses are flat.
  for (const y of [10.52, 14.35, 18.34]) {
    for (const x of [2.49, 6.6, 10.7, 14.8, 18.91]) {
      const arch = y > 18 && (x < 3 || x > 18)
      for (const dx of [-0.763, 0.763]) {
        light(w, x + dx, y, 1.37, 2.32, 1, bronze, 0.55)
        if (y < 11) w.ledge(stone, x + dx, y + 2.47, 0.43, 0.38, 0.2, 0.07)
      }
      if (arch) {
        fan(w, x, y + 2.32, 2.96, 1.23, 0xab725a, 0x483b33)
        w.ledge(bronze, x, y + 2.91, 0.078, 1.21, 0.08, 0.084)
      } else w.ledge(trim, x, y + 2.41, 3.28, 0.18, 0.15, 0.08)
    }
    cornice(w, y - 0.13, trim, 0.132, 0.21)
  }
  for (const y of [10.42, 14.25, 18.24]) {
    for (const x of [5.28, 6.94]) light(side, x, y + 0.11, 1.13, 2.14, 1, bronze)
    escapeFlight(side, 6.12, 3.95, y, y < 18 ? 3.94 : 0, y < 13 ? 1 : -1, bronze)
  }
  for (const [x, y] of [
    [3.66, 18.47],
    [9.77, 18.47],
    [9.77, 14.45],
  ])
    light(wSide(s), x, y, 1.09, 2.11, 1, bronze)
  for (const x of [6.1, 12.8]) {
    light(side, x, 6.55, 1.21, 2.18, 1, bronze)
    bars(side, x, 6.55, 1.21, 2.18, iron)
  }
}
function balcony(s: Front) {
  const { w, ring, base, parts } = s,
    c = 0x393536
  // The upper window sits back behind the railing and below the frame.
  const lower: Point[] = [
    ring[0],
    point(w, 0.29, 0),
    point(w, 0.29, -0.55),
    point(w, 2.58, -0.55),
    point(w, 2.58, 0),
    ...ring.slice(1),
  ]
  const upper: Point[] = [
    ring[0],
    point(w, 0.21, 0),
    point(w, 0.21, -0.84),
    point(w, 5.83, -0.84),
    point(w, 5.83, 0),
    ...ring.slice(1),
  ]
  shell(w.b, parts, lower, base, 7.93, c)
  shell(w.b, parts, upper, 7.93, 11.84, c)
  shell(w.b, parts, ring, 11.84, s.top, c)
  cornice(w, 7.94, c, 0.27, 0.27)
  if (!s.near) return
  const entry = panel(w, 0.29, 2.58, -0.55)
  opening(entry, 7.8)
  entry.face('flat', iron, 0.09, 4.64, 1.27, 3.12, 0.05)
  entry.ledge(stone, 1.17, 5.94, 0.047, 0.39, 0.1, 0.113)
  light(entry, 1.82, 4.99, 0.8, 2.67, 1, iron, 0)
  light(w, 4.22, 5.32, 3.13, 2.43, 1, iron, 0)
  w.ledge(0xf1d297, 4.22, 7.61, 2.92, 0.064, 0.05, 0.11)
  const inner = panel(w, 0.21, 5.83, -0.84)
  display(inner, 0, inner.len, 8.07, 11.78, 4)
  w.ledge(c, 3.02, 8.04, 5.89, 0.14, 0.94, -0.36)
  bars(w, 3.02, 8.07, 5.71, 1.07, 0x5d5754)
}
function brickLights(w: Wall, x: number) {
  for (const y of [9.74, 13.15]) {
    light(w, x, y, 1.29, 2.09, 2, bronze, 0.51)
    fan(w, x, y + 2.09, 1.38, 0.149, 0x834630)
  }
}
function sandstone(w: Wall, x: number, y: number, c: number, width = 1.59) {
  fan(w, x, y, width, width / 2, c, iron)
  for (const d of [-1, 1]) w.ledge(c, x + d * (width / 2 + 0.091), (y + 4.61) / 2, 0.234, y - 4.61, 0.205, 0.053)
  for (const a of [-0.89, 0, 0.89])
    w.b.rod(
      0x735645,
      w.pt(x, y, 0.076),
      w.pt(x + Math.sin(a) * width * 0.44, y + Math.cos(a) * width * 0.44, 0.076),
      0.037,
    )
}
function sansome(s: Front) {
  const { w } = s,
    side = wSide(s),
    c = 0xbd7b59
  const [steps, corner] = rooms(s, 7.65, brick, brick, [[0.95, 2.58, 1.13]], [[1.24, 2.76, 0.62]])
  crown(s, w, 17.12, brick)
  crown(s, side, 17.12, brick)
  for (const wall of [w, side]) cornice(wall, 9.19, 0x944d39, 0.108, 0.15)
  if (!s.near) return
  const y = grade(steps) + 0.43
  portalSteps(steps, y, 1.14, s.near, s.access, [], 0x9d9189)
  opening(steps, 7.65)
  steps.face('flat', iron, 0.06, y, 1.51, 7.65 - y, 0.066)
  steps.ledge(stone, 0.35, y + 1.07, 0.044, 0.39, 0.061, 0.144)
  for (const x of [1.765, 4.63, 7.48]) {
    brickLights(w, x)
    sandstone(w, x, 7.65, c)
    if (x !== 1.765) light(w, x, 5.06, 1.59, 2.59, 1, bronze, 0)
  }
  doors(corner, 7.66, iron)
  for (const x of [2, 5.65, 9.3, 12.95, 16.6]) {
    brickLights(side, x)
    sandstone(side, x, 7.65, c, 1.52)
    if (x !== 2) light(side, x, 5.64, 1.54, 2.01, 1, bronze, 0)
  }
  const gold = new Wall(w.b, ...s.ring[2], ...s.ring[3])
  for (const x of [1.68, 4.55, 7.37]) {
    brickLights(gold, x)
    sandstone(gold, x, 7.65, c, 1.42)
    light(gold, x, 5.72, 1.41, 1.93, 1, bronze, 0)
  }
  escapeFlight(gold, 4.55, 3.54, 9.55, 3.45, 1, iron)
  escapeFlight(gold, 4.55, 3.54, 13, 0, -1, iron)
}
