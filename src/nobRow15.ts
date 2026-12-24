// Jackson to Pacific, Battery to Front. Align the wall breaks with the surveyed
// step in the roofline, especially the tall factory windows north of z -451.16.
// Heights are world elevations. The distant shells keep the same door notches.
import type { Access } from './portalSteps'
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { ivory, panel, point, shell, type Part } from './houseDetails'
import { light, escapeFlight } from './clayEast'
import { artwork } from './waterfrontGeometry'
import { recordProfile } from './surveyLevels'

const iron = 0x2e2826,
  bronze = 0x453937,
  brick = 0x974f3c,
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
  '0004477': [
    876.11,
    4,
    13.54,
    koret,
    [
      [914.3, -423.33],
      [914.3, -441.85],
      [876.11, -441.85],
      [876.11, -423.33],
    ],
  ],
  '0014193': [
    914.17,
    4,
    12.93,
    arches,
    [
      [914.3, -441.85],
      [914.3, -451.16],
      [883.87, -451.16],
      [883.87, -441.85],
    ],
  ],
  '0008052': [
    875.07,
    4,
    19.55,
    warehouse,
    [
      [914.3, -451.16],
      [914.3, -463.62],
      [875.07, -463.62],
      [875.07, -451.16],
    ],
  ],
  '0008857': [
    914.14,
    4,
    18.96,
    white,
    [
      [914.3, -463.62],
      [914.3, -474.55],
      [874.95, -474.55],
      [874.95, -463.62],
    ],
  ],
  '0000899': [
    872.17,
    6,
    15.17,
    north,
    [
      [914.04, -474.55],
      [914.04, -493.05],
      [830.42, -493.05],
      [830.42, -452.46],
      [872.18, -452.46],
      [872.18, -474.55],
    ],
  ],
  '0002531': [
    872.09,
    6,
    15.66,
    south,
    [
      [830.42, -452.46],
      [830.42, -409.23],
      [850.25, -409.23],
      [850.25, -438.4],
      [872.18, -438.4],
      [872.18, -452.46],
    ],
  ],
  '0005528': [
    850.49,
    4,
    21.94,
    awnings,
    [
      [850.25, -409.05],
      [872.39, -409.05],
      [872.39, -438.4],
      [850.25, -438.4],
    ],
  ],
  '0005880': [
    914.55,
    4,
    15.34,
    corner,
    [
      [872.39, -409.12],
      [914.3, -409.12],
      [914.3, -423.33],
      [872.39, -423.33],
    ],
  ],
}
export function nobRow15Site(id: string) {
  return Object.hasOwn(sites, id)
}
export function nobRow15(
  b: Batch,
  lot: Building,
  near: boolean,
  access?: Access,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  if (!nobRow15Site(lot.id)) return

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
    const face = i ? new Wall(w.b, ...p, ...ring[(i + 1) % ring.length]) : w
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

const lines = ['KORET BUILDING', '344']
function text(s: Front, index: number, u: number, yWorld: number, width: number, h: number, out: number, c = 0xffffff) {
  if (!s.near || typeof document === 'undefined') return
  const k = 'front-jackson-signs',
    b = s.w.b
  if (!b.materials[k]) {
    artwork(b, k, 1024, 64, (g) => {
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
  const x = index / 2,
    y = 1
  s.w.face(k, c, u - width / 2, yWorld, width, h, out, [x, y - 1, x + 0.5, y])
}

function roof(s: Front, x: number, z: number, x2: number, z2: number, top: number, c: number) {
  shell(
    s.w.b,
    s.parts,
    [
      [x, z],
      [x, z2],
      [x2, z2],
      [x2, z],
    ],
    s.top,
    top,
    c,
  )
}

function hood(w: Wall, u: number, width: number, y: number) {
  const p = (i: number, d: number) => w.pt(u + width * (i / 8 - 0.5), y + 0.46 * Math.sin((i * Math.PI) / 8), d)
  for (let i = 0; i < 8; i++) {
    w.b.quad('flat', 0x344042, p(i, 0), p(i + 1, 0), p(i + 1, 1.65), p(i, 1.65))
    w.b.rod(iron, p(i, 1.65), p(i + 1, 1.65), 0.085, 'matte', 'box')
    if (!(i % 2)) w.b.rod(iron, p(i, 0), p(i, 1.65), 0.064, 'matte', 'box')
  }
  w.b.rod(iron, p(8, 0), p(8, 1.65), 0.064, 'matte', 'box')
}
function koret(s: Front) {
  const { w, near } = s,
    c = 0x904938
  const [south, entry] = rooms(s, 7.35, c, c, [
    [3.29, 5.63, 0.54],
    [15.24, 17.23, 0.68],
  ])
  crown(s, w, 14.26, c)
  w.ledge(c, 9.32, 14.51, 12.2, 0.5, 0.32, -0.14)
  w.ledge(c, 9.32, 15.03, 6.04, 0.54, 0.32, -0.14)
  cornice(w, 9.02, 0x733c31, 0.13, 0.16)
  if (!near) return
  text(s, 0, 9.32, 14.28, 5.08, 0.54, 0.064, stone)
  for (const u of [1.63, 4.74, 7.86, 11.47, 14.05, 16.31]) {
    grid(w, u, 9.73, 1.23, 2.22, 2, 1, iron)
    w.ledge(iron, u, 11.42, 1.21, 0.065, 0.09, 0.085)
    fan(w, u, 11.95, 1.24, 0.19, 0x6b362a)
    if (u !== 4.74 && u !== 16.31) {
      const y = u === 14.05 ? 3.91 : 4.44
      grid(w, u, y, 1.96, 7.35 - y, 2, 1, iron)
      w.ledge(iron, u, 6.81, 1.96, 0.085, 0.09, 0.084)
    }
    fan(w, u === 4.74 ? 4.46 : u, 7.35, 1.98, 0.29, 0x663527)
  }
  opening(south, 7.35)
  grid(south, south.len / 2, grade(south) + 0.15, south.len - 0.12, 7.2 - grade(south), 2, 1, iron)
  south.ledge(iron, south.len / 2, 6.81, south.len, 0.085, 0.09, 0.084)
  doors(entry, 7.35, iron, 2)
  hood(w, 4.46, 3.72, 7.38)
  hood(w, 15.15, 4.47, 7.35)
}
function arches(s: Front) {
  const { w, near } = s
  const [door] = rooms(s, 6.96, brick, brick, [[4.91, 6.57, 0.64]])
  crown(s, w, 14.04, brick)
  cornice(w, 13.81, 0x713e30, 0.12, 0.2)
  cornice(w, 9.02, 0x7e4031, 0.15, 0.2)
  if (!near) return
  for (const u of [1.36, 3.59, 5.74, 7.87]) {
    for (const y of [6.96, 11.26]) {
      fan(w, u, y, 1.66, 0.83, 0x683a2e, 0x2d3c41)
      w.ledge(iron, u, y, 1.67, 0.106, 0.15, 0.084)
    }
    grid(w, u, 9.47, 1.65, 1.79, 2, 2, iron)
    if (u === 5.74) doors(door, 6.96, iron, 2)
    else {
      light(w, u, 4.62, 1.66, 2.34, 2, iron, 0)
      w.face('flat', 0xb9b3a0, u - 0.74, 4.87, 1.48, 1.42, 0.11)
      for (let j = 0; j < 10; j++) w.face('flat', 0x89877c, u - 0.74, 4.9 + j * 0.141, 1.48, 0.032, 0.118)
    }
    w.ledge(0x60352a, u, 12.81, 0.106, 0.52, 0.11, 0.068)
  }
}
function warehouse(s: Front) {
  const { w, near } = s,
    c = 0x895345
  const [left, right] = rooms(s, 9.28, c, c, [
    [1.37, 5.7, 1.15],
    [6.74, 10.95, 1.15],
  ])
  crown(s, w, 21.12, c)
  if (!near) return
  for (const [i, bay] of [left, right].entries()) {
    const a = bay.len
    opening(bay, 9.28)
    grid(bay, a / 2, 6.86, a - 0.08, 1.81, 3, 1, iron)
    bay.ledge(0x766351, a / 2, 6.58, a, 0.49, 0.24, 0.08)
    if (i === 0) {
      bay.face('flat', 0x655045, 0, 3.41, 3.02, 2.94, 0.052)
      doors(panel(bay, 3.02, a, 0.09), 6.32, 0x85817b)
    } else grid(bay, a / 2, 4.11, a - 0.08, 2.25, 3, 1, iron)
  }
  for (const y of [10.76, 15.64])
    for (const center of [3.58, 8.9]) {
      for (const dx of [-1.48, 0, 1.48]) grid(w, center + dx, y, 1.47, 3.22, 3, 7, iron)
      w.ledge(iron, center, y + 3.22, 4.53, 0.113, 0.22, 0.095)
    }
  escapeFlight(w, 6.22, 4.03, 10.47, 4.88, 1, 0x583e34)
  escapeFlight(w, 6.22, 4.03, 15.35, 0, -1, 0x583e34)
}
function white(s: Front) {
  const { w, near } = s
  // The lower glass is visible between trunks. No reliable door-leaf position.
  const bays = rooms(s, 8.25, ivory, ivory, [
    [0.86, 4.98, 0.32],
    [5.91, 10.05, 0.32],
  ])
  crown(s, w, 19.8, ivory, true)
  cornice(w, 19.32, iron, 0.1, 0.39)
  if (!near) return
  for (const bay of bays) grid(bay, bay.len / 2, 4.31, bay.len, 3.93, 2, 1, iron)
  for (const u of [2.91, 8.01])
    for (const y of [9.82, 14.59]) {
      grid(w, u, y, 3.98, 3.21, 4, 2, bronze)
      w.ledge(ivory, u, y - 0.14, 4.26, 0.19, 0.24, 0.11)
    }
  escapeFlight(w, 3.82, 4.55, 9.57, 4.77, 1, iron)
  escapeFlight(w, 3.82, 4.55, 14.34, 0, -1, iron)
}

// Battery has one continuous frontage. Its two recorded footprints meet
// within an ordinary bay sequence. The deck drops 49 cm north of the join.
const grey = 0xc9c5bd,
  plinth = 0x666462,
  frame = 0x272829
function pier(w: Wall, u: number) {
  w.ledge(plinth, u, 9.13, 0.94, 12.32, 0.17, 0.068)
  w.face('flat', grey, u - 0.21, 14.49, 0.42, 0.63, 0.161)
}
function ribbon(w: Wall, u: number, span: number, level: number, open = false) {
  const count = span < 2 ? 1 : span < 3.9 ? 2 : 3
  if (!open) {
    grid(w, u, level + 0.92, span, 1.17, count, 2, frame)
    w.ledge(grey, u, level + 0.85, span + 0.13, 0.096, 0.228, 0.101)
    grid(w, u, 7.56, span, 3.11, count, 2, frame)
    w.ledge(grey, u, 7.39, span + 0.14, 0.16, 0.272, 0.092)
  }
  grid(w, u, 12.27, span, 1.97, count, 3, frame)
}
function facade(s: Front, w: Wall, breaks: number[], skip: number, level: number) {
  crown(s, w, 16.43, grey)
  if (!s.near) return
  for (const [i, x] of breaks.entries()) {
    pier(w, x)
    if (i === 0 || i === skip) continue
    const delta = x - breaks[i - 1]
    ribbon(w, x - delta * 0.5, delta - 1.95, level)
  }
}
function north(s: Front) {
  const { w, ring, near } = s,
    pacific = wSide(s),
    battery = new Wall(w.b, ...ring[2], ...ring[3])
  const [pair, covered] = rooms(s, 6.85, grey, plinth, [[0.94, 5.76, 0.49]], [[77.79, 82.73, 0.73]])
  roof(s, 842, -485, 846, -478, 20.04, grey)
  roof(s, 846, -475, 855, -465.7, 18.37, grey)
  roof(s, 862, -487, 871.8, -481, 19.02, grey)
  crown(s, w, 16.45, grey)
  facade(s, pacific, [0.48, 5.43, 12.6, 19.71, 26.88, 34.06, 41.23, 48.4, 55.57, 62.74, 69.91, 77.08, 83.12], 12, 4.48)
  facade(s, battery, [0.48, 7.4, 14.35, 21.3, 28.24, 35.14, 40.59], -1, 4.42)
  // The survey picks up a cover extending towards Pacific at the Battery end.
  pacific.ledge(0x56524b, 80.13, 10.82, 6.96, 0.23, 2.15, 1.05)
  if (!near) return
  opening(covered, 6.83)
  grid(pacific, 80.11, 6.96, 4.87, 3.57, 3, 1, frame)
  grid(pacific, 80.11, 12.27, 4.87, 1.97, 3, 3, frame)
  for (const u of [0.46, 6.21, 12.87, 18.02]) pier(w, u)
  for (const u of [2.21, 4.6]) {
    grid(w, u, 7.56, 1.42, 2.49, 1, 3, frame)
    grid(w, u, 12.19, 1.42, 2.18, 1, 3, frame)
  }
  ribbon(w, 9.57, 4.9, 4.21)
  ribbon(w, 15.46, 2.83, 4.21)
  // Keep the horizontal window on the right separate from the glazed pair.
  doors(panel(pair, 1.52, 3.72, 0), 6.85, plinth, 2)
  for (const [x, width] of [
    [0.76, 1.48],
    [4.27, 1.04],
  ])
    light(pair, x, 4.32, width, 2.48, 1, plinth, 0)
}
function south(s: Front) {
  const { w, near } = s,
    jackson = wSide(s)
  const [door, utility] = rooms(s, 6.85, grey, plinth, [[24.03, 26.45, 0.65]], [[17.03, 18.15, 0.13]])
  roof(s, 841.16, -445.95, 857.26, -442.53, 19.7, grey)
  facade(s, w, [7.05, 14.31, 21.59, 28.89, 36.15, 42.75], 3, 4.04)
  // Split at an existing pilaster so the north record owns the seam.
  crown(s, jackson, 16.33, grey)
  if (!near) return
  ribbon(w, 3.53, 5.05, 4.16)
  ribbon(w, 25.24, 5.29, 4, true)
  doors(door, 6.84, plinth, 2)
  grid(w, 25.24, 6.85, 2.42, 2.98, 1, 2, frame)
  const apex = w.pt(25.24, 10.47, 0.081)
  for (const side of [-1, 1]) {
    const x = 25.24 + side * 1.21
    w.b.triangle('flat', frame, w.pt(25.24, 9.8, 0.081), apex, w.pt(x, 9.8, 0.081))
    w.b.rod(grey, w.pt(x, 6.56, 0.161), w.pt(x, 9.8, 0.161), 0.21, 'matte', 'box')
    w.b.rod(grey, w.pt(x, 9.8, 0.161), apex, 0.21, 'matte', 'box')
    w.b.rod(stone, w.pt(25.24 + side * 2.14, 10.21, 0.172), w.pt(25.24, 11.41, 0.172), 0.24, 'matte', 'box')
  }
  for (const u of [0.47, 7.17, 14.09, 19.33]) pier(jackson, u)
  for (const [u, width] of [
    [4.02, 3.25],
    [10.26, 5.04],
    [15.37, 1.71],
  ])
    ribbon(jackson, u, width, 3.88)
  opening(utility, 6.83)
  utility.face('flat', stone, 0.06, 3.63, 1, 2.76, 0.055)
  utility.ledge(iron, 0.87, 4.94, 0.047, 0.29, 0.079, 0.11)
}
function awnings(s: Front) {
  const { w, near } = s,
    c = 0xe1c596,
    wood = 0x6a4531
  const [glass, entry] = rooms(s, 7.37, c, c, [
    [1.99, 5.01, 0.96],
    [6.81, 8.19, 0.41],
  ])
  roof(s, 852, -413.57, 861.21, -412.03, 24.8, c)
  roof(s, 852, -437.37, 857, -434.1, 24.7, c)
  crown(s, w, 23.58, c)
  if (!near) return
  doors(glass, 7.37, frame, 2)
  text({ ...s, w: glass }, 1, 1.51, 6.9, 0.51, 0.24, 0.17)
  doors(entry, 7.31, wood, 2)
  for (const u of [3.51, 8.36, 13.69, 18.72]) {
    for (const y of [9.41, 15.35]) {
      for (const dx of [-0.73, 0.73]) grid(w, u + dx, y, 1.45, 3.52, 2, 2, bronze)
      w.ledge(0xb3a183, u, y - 0.12, 3.21, 0.188, 0.35, 0.149)
    }
  }
  for (const [u, width, center, span] of [
    [8.97, 4.48, 9.7, 2.74],
    [13.95, 4.45, 13.95, 3.83],
    [18.79, 4.5, 18.79, 3.83],
  ]) {
    const edge = (side: number, d: number) => w.pt(u + (side * width) / 2, 7.61 - d * 0.51, d)
    w.b.quad('flat', iron, edge(-1, 1), edge(1, 1), edge(1, 0), edge(-1, 0))
    w.ledge(iron, u, 7.01, width, 0.22, 0.11, 1.01)
    light(w, center, 5.1, span, 2.22, 1, bronze, 0)
    w.ledge(c, center, 4.51, span, 1.17, 0.21, 0.08)
    w.ledge(0x41462f, center, 5.13, span, 0.17, 0.37, 0.17)
    for (let i = 0; i < 10; i++) {
      const x = center + span * (i / 10 - 0.45)
      w.ledge(i % 2 ? 0x536033 : 0x354524, x, 5.22 + 0.062 * Math.sin(i), 0.27, 0.21, 0.21, 0.298)
      if (i % 3 !== 0) w.ledge(i % 2 ? 0xaf362c : 0xcc7738, x, 5.29 + 0.11 * Math.sin(i), 0.108, 0.109, 0.09, 0.39)
    }
  }
}
function corner(s: Front) {
  const { w, near } = s,
    front = wSide(s),
    c = 0xc09a71
  const [recess, door] = rooms(s, 7.36, c, c, [[24.54, 26.91, 0.46]], [[0.26, 1.96, 0.43]])
  roof(s, 896.09, -422.56, 898.84, -419.41, 18.06, c)
  for (const wall of [w, front]) {
    crown(s, wall, 16.12, c)
    cornice(wall, 16.07, iron, 0.34, 0.73)
    cornice(wall, 7.87, bronze, 1.02, 0.71)
    if (near) for (const y of [7.35, 8.23, 8.36, 15.78]) cornice(wall, y, iron, 0.083, 0.78)
  }
  if (!near) return
  opening(recess, 7.34)
  doors(door, 7.36, bronze)
  const sash = (wall: Wall, u: number, width: number) => {
    for (const y of [8.66, 12.21]) {
      light(wall, u, y, width, 2.22, 1, bronze, 0.5)
      wall.ledge(0x9a724f, u, y - 0.09, width + 0.18, 0.16, 0.27, 0.102)
    }
  }
  for (const u of [2.11, 4.39, 5.65, 7.89, 9.24, 11.81]) sash(front, u, u === 2.11 || u === 11.81 ? 1.22 : 0.96)
  for (let i = 0; i < 6; i++) for (const dx of [-1.17, 1.17]) sash(w, 3.61 + i * 6.91 + dx, 1.13)
  const shutters = (wall: Wall, u: number) => {
    wall.face('flat', bronze, u - 1.21, 3.08, 2.42, 4.3, 0.042)
    light(panel(wall, u - 1.18, u + 1.18, 0.056), 1.18, 4.82, 2.27, 2.41, 2, bronze, 0.64)
    for (const side of [-1, 1]) wall.ledge(0x503d2d, u + side * 1.58, 6.05, 0.74, 2.52, 0.135, 0.082)
  }
  for (const u of [4.98, 8.65]) shutters(front, u)
  front.face('flat', bronze, 11.26, 3.35, 1.12, 3.71, 0.049)
  // The tree cover along Jackson leaves the rest of the return unresolved.
  for (const u of [6.17, 12.78, 19.31, 31.62, 37.97]) shutters(w, u)
}
