// East side of Montgomery, from Jackson to Washington and on to Hotaling.
// The historic street walls are offset from the parcel boundaries. Heights
// and seams follow 2023 laser returns, with the dated views for openings.
import { type Access, portalSteps } from './portalSteps'
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { ivory, panel, point, shell, type Part } from './houseDetails'
import { bars, light, escapeFlight } from './clayEast'
import { artwork } from './waterfrontGeometry'
import { recordProfile } from './surveyLevels'

const iron = 0x2e2826,
  bronze = 0x453937,
  brick = 0xac6043,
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

const sites: Record<string, Site> = {
  '0011017': [
    601.71,
    4,
    23.74,
    postscript,
    [
      [579, -394.4],
      [579, -378.83],
      [601.71, -380.44],
      [601.92, -394.4],
    ],
  ],
  '0012328': [
    617.6,
    4,
    16.94,
    gilded,
    [
      [579, -378.83],
      [579, -371.1],
      [618.28, -371.46],
      [618.28, -380.43],
      [601.71, -380.44],
    ],
  ],
  '0004646': [
    579.43,
    4,
    17.97,
    filson,
    [
      [579, -371.1],
      [579, -352.65],
      [600.33, -353.66],
      [617.76, -354.06],
      [618.28, -371.46],
    ],
  ],
  '0026269': [
    600.33,
    4,
    15.17,
    awning,
    [
      [579, -352.65],
      [579, -343.48],
      [600.23, -344.18],
      [600.33, -353.66],
    ],
  ],
  '0025221': [
    600.2,
    4,
    14.05,
    gallery,
    [
      [579, -343.48],
      [579, -333.95],
      [596.5, -335.0],
      [600.2, -335.02],
      [600.23, -344.18],
    ],
  ],
  '0072241': [
    579,
    4,
    16.34,
    printshop,
    [
      [579, -333.95],
      [579, -326.22],
      [589.97, -326.96],
      [596.42, -327.26],
      [596.5, -335.0],
    ],
  ],
  '0014935': [
    597.97,
    7,
    15.94,
    bank,
    [
      [579, -326.22],
      [579, -312.93],
      [581.76, -310.27],
      [598.35, -310.27],
      [597.97, -324.09],
      [589.9, -324.15],
      [589.97, -326.96],
    ],
  ],
  '0087623': [
    605.99,
    6,
    16.74,
    narrow,
    [
      [598.35, -310.27],
      [606.2, -310.27],
      [605.58, -322.18],
      [605.38, -327.6],
      [598.15, -327.45],
      [597.97, -324.09],
    ],
  ],
  '0013408': [
    605.02,
    4,
    16.73,
    highHorse,
    [
      [606.2, -310.27],
      [618.27, -310.27],
      [617.68, -335.75],
      [605.02, -335.81],
      [605.38, -327.6],
      [605.58, -322.18],
    ],
  ],
}
export function nobRow12Site(id: string) {
  return Object.hasOwn(sites, id)
}
export function nobRow12(
  b: Batch,
  lot: Building,
  near: boolean,
  access?: Access,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  if (!nobRow12Site(lot.id)) return

  const [first, count, top, detail, ring] = sites[lot.id]
  if (lot.p.length !== count || lot.p[0][0] !== first) return
  const parts: Part[] = []
  detail({ w: new Wall(b, ...ring[0], ...ring[1]), base: lot.base - 3, top, ring, parts, owned, near, access })
  return recordProfile(lot, parts)
}
type Passage = [left: number, right: number, setback: number]
function rooms(
  s: Front,
  split: number,
  upper: number,
  lower: number,
  front: Passage[],
  side: Passage[] = [],
  third: Passage[] = [],
  back: Passage[] = [],
) {
  const { w, ring, parts, base, top } = s,
    outline: Point[] = []
  const openings: Wall[] = []
  ring.forEach((p, i) => {
    outline.push(p)
    if (i > 3) return
    const face = i ? new Wall(w.b, ...p, ...ring[(i + 1) % ring.length]) : w
    for (const [l, r, d] of [front, side, third, back][i]) {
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
  'POSTSCRIPT',
  '730',
  '722',
  'FILSON',
  '720',
  '714',
  '712',
  'FOSTER GWIN GALLERY',
  '710',
  '708',
  'CANESSA PRINTING CO.',
  '584',
  'HIGH HORSE',
]
function text(s: Front, index: number, u: number, yWorld: number, width: number, h: number, out: number, c = 0xffffff) {
  if (!s.near || typeof document === 'undefined') return
  const k = 'montgomery-washington-signs',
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
function display(w: Wall, l: number, r: number, y: number, top: number, n = 2, c = iron) {
  light(w, (l + r) / 2, y, r - l, top - y, n, c, 0)
  w.ledge(c, (l + r) / 2, top - 1.03, r - l, 0.1, 0.12, 0.085)
}
function upper(w: Wall, u: number, y: number, width: number, h: number, c: number, arched = false) {
  light(w, u, y, width, h, 1, c, 0.52)
  w.ledge(c, u, y - 0.07, width + 0.19, 0.125, 0.245, 0.092)
  if (arched) fan(w, u, y + h, width + 0.17, 0.175, c)
  else w.ledge(c, u, y + h + 0.054, width + 0.16, 0.12, 0.17, 0.068)
}
function numbered(s: Front, w: Wall, i: number, head: number) {
  text({ ...s, w }, i, w.len / 2, head, 0.57, 0.2, 0.145, 0xf3d599)
}
function postscript(s: Front) {
  const { w, ring } = s,
    j = new Wall(w.b, ...ring[3], ...ring[0]),
    c = 0xdedbd3,
    gray = 0x98928b
  const [entry, service, gate, corner] = rooms(
    s,
    9.92,
    c,
    gray,
    [
      [0.29, 1.94, 0.72],
      [13.63, 15.27, 0.32],
    ],
    [],
    [],
    [
      [0.18, 1.82, 0.54],
      [20.98, 22.68, 0.8],
    ],
  )
  for (const wall of [w, j]) {
    cornice(wall, 10.96, c, 0.38, 0.45)
    crown(s, wall, 25.23, ivory)
    if (!s.near) continue
    const count = wall === w ? 7 : 11
    for (let k = 0; k < count; k++) {
      const width = wall.len / count,
        u = (k + 0.5) * width
      fan(wall, u, 9.53, width - 0.26, 0.34, c)
      if (k > 0 && k < count - 1) {
        if (wall === j && k < 3) wall.face('flat', 0x514e50, u - width / 2 + 0.14, 5.06, width - 0.28, 4.47, 0.027)
        else grid(wall, u, 5.48, width - 0.31, 4.03, 2, 3, iron)
      }
      for (const dx of [-1, 1]) wall.ledge(c, u + dx * (width / 2 - 0.06), 7.3, 0.126, 4.66, 0.23, 0.094)
    }
    for (const y of [11.84, 15.91, 19.98])
      for (let k = 0; k < (wall === w ? 3 : 5); k++) {
        const u = (wall.len * (k + 0.5)) / (wall === w ? 3 : 5)
        grid(wall, u, y, 1.85, 2.25, 2, 3, ivory)
        wall.ledge(c, u, y - 0.087, 2.04, 0.17, 0.28, 0.086)
      }
  }
  if (!s.near) return
  for (const door of [entry, corner]) {
    doors(door, 9.52, iron, 2)
    door.ledge(iron, door.len / 2, 8.36, door.len, 0.16, 0.13, 0.074)
  }
  opening(service, 9.51, 0x47464a)
  service.ledge(stone, 0.51, 6.28, 0.036, 0.24, 0.08, 0.071)
  opening(gate, 9.52)
  bars(gate, gate.len / 2, 5.18, gate.len, 3.1, iron)
  text(s, 0, 12.23, 7.66, 1.49, 0.23, 0.17, 0xffdf98)
}
function gilded(s: Front) {
  const { w } = s
  const [door] = rooms(s, 9.55, 0xe2dbce, 0x342d2b, [[2.64, 5.09, 0.27]])
  crown(s, w, 18.19, ivory)
  cornice(w, 10.22, iron, 0.38, 0.34)
  if (!s.near) return
  for (let i = 0; i < 4; i++) upper(w, ((i + 0.5) * w.len) / 4, 10.76, 1.14, 3.32, iron, true)
  for (const a of [0.32, 5.3]) grid(w, a + 1.03, 5.74, 2.01, 3.84, 2, 2, iron)
  for (const x of [0.2, 2.51, 5.21, 7.5]) {
    w.ledge(iron, x, 7.49, 0.34, 4.09, 0.24, 0.092)
    w.ledge(0xbf955f, x, 9.43, 0.35, 0.25, 0.25, 0.1)
    for (const dx of [-0.11, 0.11]) w.ledge(0xa48256, x + dx, 7.53, 0.025, 3.5, 0.04, 0.218)
  }
  cornice(w, 9.94, 0xb99356, 0.094, 0.31)
  doors(door, 9.58, iron, 2)
  text({ ...s, w: door }, 1, 0.31, 7.69, 0.51, 0.19, 0.125)
}
function filson(s: Front) {
  const { w } = s
  const [passage, shop] = rooms(s, 9.37, brick, brick, [
    [8.77, 10.36, 3.64],
    [12.49, 14.27, 0.41],
  ])
  const north = panel(w, 0, 8.41, 0),
    south = panel(w, 8.41, w.len, 0)
  crown(s, north, 19.31, brick)
  cornice(north, 18.63, iron, 0.46, 0.49)
  cornice(south, 16.7, iron, 0.69, 0.54)
  south.ledge(iron, south.len / 2, 9.66, south.len, 0.65, 0.39, 0.115)
  if (!s.near) return
  for (const u of [1.16, 3.14, 5.19, 7.24]) {
    for (const y of [9.72, 13.58]) upper(w, u, y, 0.97, 2.65, iron)
    light(w, u, 5.87, u === 1.16 ? 1.24 : 1.68, 2.73, 1, iron, 0)
  }
  for (let i = 0; i < 5; i++) {
    const u = 9.51 + i * 1.955
    upper(w, u, 10.21, 1.13, 2.99, iron, true)
    if (i === 0 || i === 2) continue
    grid(w, u, 5.71, 1.74, 3.37, 3, 2, iron)
  }
  for (const x of [8.59, 10.49, 12.36, 14.4, 16.35, 18.29]) w.ledge(iron, x, 7.33, 0.21, 4.26, 0.27, 0.109)
  for (let i = 0; i < 20; i++) south.ledge(iron, 0.25 + i * 0.501, 16.15, 0.15, 0.43, 0.46, 0.178)
  south.ledge(iron, 5.03, 9.22, 10.04, 0.48, 0.32, 0.107)
  for (const y of [9.03, 16.06]) cornice(south, y, iron, 0.28, 0.3)
  doors(passage, 9.28, iron, 2)
  doors(shop, 9.13, iron)
  text(s, 2, 9.56, 9.39, 0.55, 0.22, 0.335, 0xfbd588)
  numbered(s, shop, 3, 8.1)
}
function awning(s: Front) {
  const { w } = s,
    plum = 0x4c3539,
    c = 0xd4cabb
  const [entry, side] = rooms(s, 8.66, c, plum, [
    [3.79, 5.35, 0.4],
    [7.72, 8.97, 0.32],
  ])
  crown(s, w, 15.66, ivory, true)
  cornice(w, 9.11, plum, 0.98, 0.22)
  if (!s.near) return
  for (let i = 0; i < 5; i++) light(w, 0.96 + 1.82 * i, 9.76, 0.88, 2.56, 1, bronze, 0.6)
  for (const u of [1.09, 2.83, 6.5]) grid(w, u, 5.83, 1.51, 2.5, 2, 2, plum)
  for (const door of [entry, side]) {
    opening(door, 8.62, plum)
    for (const dx of [0.26, 0.73]) door.ledge(0x3e2c2e, door.len * dx, 6.88, door.len * 0.36, 2.13, 0.059, 0.07)
    door.ledge(stone, door.len * 0.87, 6.3, 0.045, 0.25, 0.07, 0.14)
  }
  numbered(s, entry, 4, 7.75)
  w.b.quad(
    'flat',
    0x74635e,
    w.pt(0.15, 8.75, 0.11),
    w.pt(w.len - 0.15, 8.75, 0.11),
    w.pt(w.len - 0.15, 8.17, 1.06),
    w.pt(0.15, 8.17, 1.06),
  )
  w.ledge(plum, w.len / 2, 8.08, w.len - 0.29, 0.2, 0.052, 1.06)
}
function gallery(s: Front) {
  const { w } = s,
    c = 0x343034,
    clay = 0xb15d44
  const [bay, entry] = rooms(s, 8.6, clay, c, [
    [0.79, 7.07, 1.1],
    [7.79, 8.94, 0.19],
  ])
  crown(s, w, 15.21, iron)
  cornice(w, 9.47, c, 0.48, 0.2)
  if (!s.near) return
  for (const u of [1.54, 3.71, 5.88, 8.05]) upper(w, u, 10.41, 0.97, 2.1, iron, true)
  grid(bay, 1.99, 5.41, 3.8, 3.18, 4, 2, iron)
  const pair = panel(bay, 4.01, 6.25, 0)
  doors(pair, 8.58, iron, 2)
  numbered(s, pair, 5, 7.92)
  bars(w, 2.96, 5.3, 4.37, 0.9, iron)
  doors(entry, 8.61, 0x7e4535)
  numbered(s, entry, 6, 7.8)
  w.ledge(clay, 8.35, 8.94, 1.29, 0.71, 0.125, 0.106)
  text(s, 7, 8.35, 8.85, 1.23, 0.164, 0.18, iron)
}
function printshop(s: Front) {
  const { w } = s,
    green = 0x23493e,
    trim = 0xc7af95
  const [entry, side] = rooms(s, 9.32, 0xe2d6c8, green, [
    [2.47, 5.22, 0.89],
    [5.55, 7.02, 0.21],
  ])
  crown(s, w, 17.83, ivory, true)
  cornice(w, 9.75, trim, 0.19, 0.37)
  if (!s.near) return
  grid(w, 1.38, 5.38, 1.68, 3.8, 3, 3, green)
  for (const u of [1.07, 2.93, 4.79, 6.65]) {
    upper(w, u, 10.44, 1.29, 1.93, trim, true)
    const center = w.pt(u, 13.77, 0.049)
    const arc = (j: number) =>
      w.pt(u + 0.716 * Math.cos((j * Math.PI) / 8), 13.77 + 0.716 * Math.sin((j * Math.PI) / 8), 0.049)
    for (let j = 0; j < 16; j++) {
      w.b.triangle('flat', 0x29282b, center, arc(j), arc(j + 1))
      w.b.rod(trim, arc(j), arc(j + 1), 0.162, 'matte', 'box')
    }
  }
  doors(entry, 9.22, green, 2)
  doors(side, 9.22, green, 2)
  w.ledge(green, 1.4, 8.53, 1.83, 0.42, 0.08, 0.123)
  text(s, 8, 1.38, 8.43, 0.47, 0.196, 0.177, 0xe7bc7c)
  numbered(s, side, 9, 8.12)
  w.ledge(green, w.len / 2, 15.59, 6.83, 0.72, 0.126, 0.064)
  text(s, 10, w.len / 2, 15.41, 6.41, 0.39, 0.136, 0xf1d89c)
}
function bank(s: Front) {
  const { w, ring } = s,
    c = 0xbeb19c,
    low = 0x94836d,
    cut = wSide(s),
    j = new Wall(w.b, ...ring[2], ...ring[3])
  const [stair, shop, entry] = rooms(
    s,
    10.81,
    c,
    low,
    [],
    [[0.72, 3.12, 1.16]],
    [
      [8.18, 9.64, 0.43],
      [13.62, 15.69, 0.55],
    ],
  )
  for (const wall of [w, cut, j]) {
    cornice(wall, 10.88, c, 0.38, 0.52)
    cornice(wall, 15.47, ivory, 0.33, 0.47)
    if (!s.near) continue
    wall.ledge(c, wall.len / 2, 16.78, wall.len, 0.16, 0.27, -0.075)
    for (let x = 0.13; x < wall.len; x += 0.49) wall.ledge(c, x, 16.36, 0.132, 0.77, 0.217, -0.053)
  }
  if (!s.near) return
  for (const wall of [w, j]) {
    const side = wall === j
    for (const [i, x] of (side ? [1.92, 4.24, 6.56, 8.91, 11.24, 14.65] : [2.11, 4.34, 6.57, 8.8, 11.03]).entries()) {
      light(wall, x, 11.94, 1.27, 1.86, 1, bronze, 0)
      wall.ledge(c, x, 13.94, 1.56, 0.16, 0.23, 0.064)
      wall.ledge(stone, x, 14.15, 0.32, 0.36, 0.22, 0.081)
      fan(wall, x, 9.33, 1.7, 0.85, c)
      if (!side || (i !== 3 && i !== 5)) {
        light(wall, x, 6.33, 1.67, 2.99, 1, bronze, 0)
        wall.ledge(iron, x, 8.73, 1.66, 0.12, 0.13, 0.102)
        wall.ledge(iron, x, 5.68, 1.54, 0.4, 0.08, 0.09)
        wall.ledge(0x46522d, x, 6.32, 1.53, 0.33, 0.31, 0.23)
      }
      if (i < 4) {
        wall.b.post(c, ...wall.pt(x + 1.135, 6.17, 0.116), 4.15, 0.43)
        wall.ledge(stone, x + 1.135, 10.33, 0.62, 0.21, 0.55, 0.103)
      }
    }
  }
  const height = grade(stair) + 0.65
  portalSteps(stair, height, 1.54, true, s.access, [], 0x92867a)
  opening(stair, 9.58)
  grid(stair, 1.2, height, 2.22, 9.53 - height, 2, 2, iron)
  doors(shop, 9.31, 0x32523a)
  doors(entry, 9.3, iron, 2)
  j.ledge(low, 14.66, 8.78, 3.48, 0.39, 0.78, 0.33)
}
function restaurant(s: Front, doorsAt: Passage[]) {
  const { w } = s
  const openings = rooms(s, 9.16, 0xe5dcca, 0x5b4c40, doorsAt)
  for (const y of [9.38, 13.05]) cornice(w, y, 0xbcab93, 0.126, 0.21)
  if (s.near) for (const door of openings) doors(door, 9.12, bronze)
  return openings
}
function narrow(s: Front) {
  const { w } = s
  const [left] = restaurant(s, [
    [0.32, 1.51, 1.26],
    [6.35, 7.53, 0.41],
  ])
  crown(s, w, 17.11, ivory)
  if (!s.near) return
  for (const y of [10, 13.74]) for (let i = 0; i < 4; i++) light(w, 1.15 + i * 1.81, y, 0.78, 1.99, 1, bronze, 0.53)
  for (const u of [2.8, 5.03]) display(w, u - 0.99, u + 0.99, 5.36, 9.04, 2, bronze)
  numbered(s, left, 11, 7.72)
}
function highHorse(s: Front) {
  const { w } = s,
    side = wSide(s)
  restaurant(s, [
    [0.34, 1.41, 0.44],
    [9.92, 11.17, 1.23],
  ])
  w.ledge(0xe5dcca, 6.03, 17.02, 12.06, 0.58, 0.2, -0.085)
  w.ledge(0xe5dcca, 8.49, 17.78, 7.1, 0.96, 0.23, -0.085)
  w.ledge(ivory, 8.49, 18.26, 7.15, 0.094, 0.34, 0.033)
  if (!s.near) return
  for (const y of [10, 13.74]) {
    grid(w, 2.46, y, 3.73, 1.99, 3, 2, bronze)
    for (const u of [6.35, 8.31, 10.35]) light(w, u, y, 0.91, 1.99, 1, bronze, 0.53)
    for (const u of [3.71, 8.23, 10.84, 15.89, 18.94]) light(side, u, y, 0.98, 2, 1, bronze, 0.5)
  }
  for (const [u, width] of [
    [3.31, 3.39],
    [7.5, 3.95],
  ])
    display(w, u - width / 2, u + width / 2, 5.29, 9.04, 3, bronze)
  for (const u of [1.53, 5.52, 8.51, 11.18, 15.24, 18.85, 21.85]) light(side, u, 5.71, 1.13, 2.56, 1, bronze, 0)
  for (const y of [9.92, 13.61]) escapeFlight(side, 9.59, 4.22, y, y > 11 ? 0 : 3.69, y > 11 ? -1 : 1, ivory)
  text(s, 12, 7.42, 8.31, 1.92, 0.211, 0.156, 0xedd2a1)
  // The Washington pair is separate from the two globes back at Jackson.
  // USGS globe clusters anchor the posts. The pots behind them are estimates.
  for (const [x, z] of [
    [618.92, -311.43],
    [623.62, -311.59],
  ]) {
    const b = w.b,
      y = b.at(x, z)
    b.post(iron, x, y - 0.06, z, 0.155, 0.4)
    b.post(iron, x, y + 0.09, z, 0.4, 0.22)
    b.post(iron, x, y + 0.47, z, 0.085, 0.265)
    b.post(iron, x, y + 0.49, z, 8.39 - y - 0.49, 0.107)
    b.post(iron, x, 8.28, z, 0.11, 0.28)
    b.solid('ball', 0xffda76, x, 8.61, z, 0.507, 0.565, 0.507)
    b.post(iron, x, 8.875, z, 0.052, 0.122)
    for (const dz of [2.16, 5.21, 8.47]) {
      const u = x + (x < 620 ? -0.12 : 0.06),
        v = z - dz,
        g = b.at(u, v)
      b.post(0x7b4736, u, g - 0.043, v, 0.58, 0.565)
      b.post(0x99503b, u, g + 0.52, v, 0.084, 0.63)
      b.post(0x55432b, u, g + 0.55, v, 1.46, 0.06)
      b.solid('crown', 0x405032, u, g + 1.98, v, 0.94, 1.68, 0.92)
    }
  }
}
