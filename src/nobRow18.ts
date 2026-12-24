// Sansome, east side uphill from Pacific. Preserve the narrow gap north of
// 840 and the stepped entrance behind the canopy on Pacific.
import { type Access, portalSteps } from './portalSteps'
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { ivory, panel, point, shell, type Part } from './houseDetails'
import { light, escapeFlight } from './clayEast'
import { artwork } from './waterfrontGeometry'
import { recordProfile } from './surveyLevels'

const iron = 0x2e2826,
  bronze = 0x453937,
  brick = 0x844735,
  glass = 0x272727
type Front = {
  w: Wall
  ring: Point[]
  base: number
  top: number
  near: boolean
  parts: Part[]
  owned: MeshLambertMaterial[]
  access?: Access
}

type Site = [first: number, count: number, top: number, detail: (s: Front) => void, ring: Point[]]

const sites: Record<string, Site> = {
  '0003237': [
    724.54,
    4,
    30.12,
    pacific,
    [
      [725.45, -550.31],
      [725.45, -507.96],
      [746.54, -507.96],
      [746.14, -550.31],
    ],
  ],
  '0019444': [
    745.84,
    4,
    31.09,
    brickOffice,
    [
      [725.36, -561.24],
      [725.36, -550.31],
      [746.14, -550.31],
      [745.71, -561.24],
    ],
  ],
  '0031327': [
    748.69,
    6,
    28.94,
    escape,
    [
      [725.42, -568.98],
      [725.42, -561.24],
      [747.45, -561.24],
      [747.45, -564.05],
      [748.69, -564.05],
      [748.69, -568.42],
    ],
  ],
}
export function nobRow18Site(id: string) {
  return Object.hasOwn(sites, id)
}
export function nobRow18(
  b: Batch,
  lot: Building,
  near: boolean,
  access?: Access,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  if (!nobRow18Site(lot.id)) return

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
function crown(s: Front, w: Wall, y: number, c: number, dentils = false) {
  w.ledge(c, w.len / 2, (s.top + y) / 2, w.len, y - s.top, 0.25, -0.11)
  cornice(w, y, c, 0.145, 0.35)
  if (dentils && s.near) for (let x = 0.16; x < w.len; x += 0.32) w.ledge(c, x, y - 0.2, 0.15, 0.2, 0.23, 0.125)
}
function grid(w: Wall, u: number, y: number, span: number, height: number, n: number, m: number, c: number) {
  light(w, u, y, span, height, n, c, 0)
  for (let i = 1; i < m; i++) w.face('flat', c, u - span / 2, y + (i * height) / m - 0.022, span, 0.044, 0.094)
}

const lines = ['394', '840']
function text(
  s: Front,
  index: number,
  u: number,
  yWorld: number,
  width: number,
  h: number,
  out: number,
  c = 0xffffff,
) {
  if (!s.near || typeof document === 'undefined') return
  const k = 'pacific-sansome-numbers',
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

function pilasters(w: Wall, n: number) {
  const span = w.len / n
  for (let i = 0; i < n; i++) {
    const m = (i + 0.5) * span
    for (const y of [13.76, 18.63, 22.81, 26.53]) {
      for (const dx of [-1.71, 0, 1.71]) {
        const h = y < 16 ? 3.13 : y < 20 ? 2.54 : y < 24 ? 2.1 : 1.89
        grid(w, m + dx, y, 1.24, h, 1, y < 20 ? 3 : 2, 0x5a5244)
        w.ledge(0xb6a280, m + dx, y - 0.03, 1.32, 0.083, 0.173, 0.08)
      }
    }
  }
  for (let i = 0; i <= n; i++) {
    const x = i === 0 ? 0.38 : i === n ? w.len - 0.38 : i * span
    w.ledge(0xe1c8a3, x, 21.04, 0.77, 16.76, 0.18, 0.07)
    for (let y = 13.13; y < 29.27; y += 0.57) w.face('flat', 0xbba27f, x - 0.37, y, 0.74, 0.025, 0.171)
  }
  for (const y of [12.54, 12.88, 22.12, 25.71, 29.32])
    cornice(w, y, y < 14 ? 0x897663 : 0xd4bf99, y === 12.54 ? 0.37 : 0.17, 0.37)
}
function pacific(s: Front) {
  const { w } = s
  const [service, gate, center, entry] = rooms(
    s,
    12.73,
    0xddc6a6,
    0x948170,
    [[1.69, 2.94, 0.83]],
    [
      [0.86, 6.55, 0.31],
      [8.32, 13.17, 0.39],
      [14.58, 20.04, 1.53],
    ],
  )
  const side = wSide(s)
  crown(s, w, 30.42, 0xe9d9bc, true)
  crown(s, side, 30.7, 0xe9d9bc, true)
  roof(s, 742.89, -535.5, 746.06, -513.05, 33.54, 0x9b907f)
  const landing = grade(side, 17.34) + 0.43
  portalSteps(entry, landing, 1.53, s.near, s.access, [0.19, entry.len - 0.19], 0xa86145)
  if (!s.near) return
  pilasters(w, 6)
  pilasters(side, 3)
  doors(service, 12.45, iron)
  for (let j = 0; j < 6; j++)
    for (const dx of [-1.72, 0, 1.72]) {
      const u = (w.len * (j + 0.5)) / 6 + dx + (j === 0 && dx === 0 ? 0.34 : 0)
      if (u < 2.97 || u > 39.55) continue
      const y = grade(w, u)
      light(w, u, y + 0.39, 1.24, Math.min(1.69, 11.77 - y), 1, 0x615644, 0)
      w.ledge(0xaba08f, u, y + 0.35, 1.39, 0.11, 0.19, 0.1)
    }
  for (const g of [gate, center]) {
    grid(g, g.len / 2, 7.32, g.len, 4.86, 4, 2, iron)
    for (let j = 0.12; j < g.len; j += 0.155) g.ledge(iron, j, 8.42, 0.041, 3.31, 0.056, 0.22)
    for (const y of [7.21, 9.79]) g.ledge(iron, g.len / 2, y, g.len, 0.088, 0.063, 0.226)
  }
  side.ledge(0x968472, 10.55, 12.21, 21.1, 0.91, 0.37, 0.126)
  text({ ...s, w: side }, 0, 10.55, 11.96, 1.21, 0.43, 0.335, iron)
  opening(entry, 11.66)
  grid(entry, 2.73, landing + 0.07, 5.22, 11.49 - landing, 4, 2, iron)
  for (const u of [2.55, 2.91]) entry.ledge(ivory, u, landing + 1.13, 0.047, 0.53, 0.065, 0.146)
  side.ledge(iron, 17.31, 10.56, 4.85, 0.18, 2.03, 0.69)
  for (const dx of [-2.04, 2.04])
    side.b.rod(iron, side.pt(17.31 + dx, 11.74, 0.06), side.pt(17.31 + dx, 10.56, 1.69), 0.044)
}
function brickOffice(s: Front) {
  const { w } = s
  const [entry] = rooms(s, 15.81, brick, 0x763b2c, [[7.49, 9.63, 0.56]])
  crown(s, w, 31.36, bronze, true)
  roof(s, 728.47, -553.93, 735.93, -550.84, 33.09, bronze)
  if (!s.near) return
  doors(entry, 15.23, glass, 2)
  for (const [x, width] of [
    [3.17, 4.52],
    [6.27, 1.46],
  ]) {
    grid(w, x, 11.52, width, 4.01, width > 2 ? 3 : 1, 2, glass)
    w.face('flat', 0x9c9c94, x - width / 2 + 0.09, 11.61, width - 0.18, 1.38, 0.101)
  }
  for (const x of [0.49, 10.15]) w.ledge(0xcbbaa3, x, 11.28, 0.74, 1.39, 0.11, 0.068)
  for (const y of [16.6, 20.38, 24.15, 27.93]) {
    for (const i of [1.48, 3.44, 5.46, 7.47, 9.43]) light(w, i, y, 1.49, 2.31, 2, bronze, 0)
  }
  cornice(w, 15.88, bronze)
  cornice(w, 26.99, 0x6f3729)
}
function escape(s: Front) {
  const { w } = s
  const [grille, pair] = rooms(s, 15.93, 0x985b43, brick, [
    [3.35, 5.36, 0.29],
    [5.68, 7.21, 0.47],
  ])
  crown(s, w, 30.48, 0x473d33, true)
  for (const u of [0.43, 2.89, 5.51, 7.48]) {
    const y = grade(w, u)
    shell(
      w.b,
      s.parts,
      [point(w, u - 0.21, 0.07), point(w, u - 0.21, 0.51), point(w, u + 0.21, 0.51), point(w, u + 0.21, 0.07)],
      y - 0.2,
      y + 0.52,
      0x8c543d,
    )
    if (s.near)
      for (const dx of [-0.19, 0, 0.19])
        w.b.rod(
          0x4b6439,
          w.pt(u, y + 0.49, 0.26),
          w.pt(u + dx, y + 0.97 - Math.abs(dx), 0.33),
          0.118,
          'matte',
          'box',
        )
  }
  if (!s.near) return
  opening(grille, 15.83)
  for (let x = 0.085; x < grille.len; x += 0.17) grille.ledge(iron, x, 13.61, 0.045, 2.59, 0.059, 0.098)
  for (let y = 12.42; y < 14.97; y += 0.27) grille.ledge(iron, grille.len / 2, y, grille.len, 0.037, 0.062, 0.115)
  text(s, 1, 4.35, 15.18, 0.77, 0.29, -0.165)
  doors(pair, 15.63, 0x8d7457, 2)
  grid(w, 1.94, 12.48, 1.89, 3.09, 1, 2, glass)
  w.face('flat', 0xb8bcaf, 1.1, 14.21, 1.68, 0.82, 0.11)
  for (const y of [16.28, 20.05, 23.76, 27.12]) {
    for (const u of [1.4, 3.91, 6.36]) {
      light(w, u, y, 1.54, y < 22 ? 2.74 : 2.03, 2, 0x544033, 0.74)
      w.ledge(0x673f2c, u, y - 0.06, 1.66, 0.132, 0.24, 0.08)
    }
  }
  for (const y of [15.94, 19.52, 23.17, 26.71]) escapeFlight(w, 4.02, 2.63, y, y < 26 ? 3.56 : 0, 1, iron)
  cornice(w, 15.96, bronze)
  cornice(w, 19.57, brick, 0.15)
  for (const u of [0.33, 2.69, 5.47, 7.4]) w.ledge(brick, u, 22.42, 0.29, 13.07, 0.18, 0.07)
}
