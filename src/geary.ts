import { outerGeary } from './outerGeary'
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, ivory, panel, point, ridge, roundel, shell, volume, windowPane } from './houseDetails'
import { block, type Site } from './marquee'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'
import { artwork } from './waterfrontGeometry'

const white = 0xf6f4ed,
  stone = 0xe0dcd1,
  sky = 0x89b9cb,
  glass = 0x26333e,
  foil = 0xb89859
const churchLots = new Map<string, [number, number, number, number]>([
  ['0006543', [-6914.62, 10, 3, 6]],
  ['0009347', [-6893.33, 4, 1, 2]],
  ['0001514', [-6623.26, 24, 0, 6]],
  ['0009752', [-6621.5, 17, 7, 8]],
  ['0000911', [-6622.19, 14, 8, 10]],
  ['0001933', [-5192.1, 47, 19, 24]],
  ['0006690', [-5098.72, 17, 16, 6]],
  ['0008312', [-5208.93, 13, 9, 10]],
  ['0008522', [-5245.6, 16, 0, 1]],
  ['0130651', [-5117.75, 4, 1, 2]],
])

function cross(w: Wall, u: number, z: number, bottom: number, top: number) {
  const y = top - (top - bottom) * 0.32
  w.b.rod(foil, w.pt(u, bottom, z), w.pt(u, top, z), 0.069)
  w.b.rod(foil, w.pt(u - 0.38, y, z), w.pt(u + 0.38, y, z), 0.066)
}

// Keep the roof probe on the tower rather than lifting the entire footprint.
function spire(s: Site, u: number, z: number, half: number, base: number, top: number, tint: number) {
  const v = volume(s.w, u, z, 2 * half, 2 * half, base, top)
  s.parts.push(v)
  for (const [i, p] of v.p.entries()) {
    const q = v.p[(i + 1) % 4]
    s.w.b.triangle('flat', tint, [p[0], base, p[1]], [q[0], base, q[1]], s.w.pt(u, top, z))
    if (s.near) s.w.b.rod(stone, [p[0], base, p[1]], s.w.pt(u, top, z), 0.065)
  }
}

function rose(w: Wall, u: number, y: number, r: number, near: boolean) {
  roundel(w, u, y, r, near ? 32 : 16, 0.13)
  if (!near) return
  for (let j = 0; j < 8; j++) {
    const t = (Math.PI * j) / 4
    const petal = (scale: number, side: number) =>
      w.pt(
        u + r * (Math.cos(t) * scale - Math.sin(t) * side),
        y + r * (Math.sin(t) * scale + Math.cos(t) * side),
        0.167,
      )
    w.b.rod(stone, petal(0.14, 0), petal(1, 0), 0.105)
    const tip = (i: number) =>
      petal(0.58 + 0.31 * Math.cos((i * Math.PI) / 6), 0.238 * Math.sin((i * Math.PI) / 6))
    for (let i = 0; i < 12; i++) w.b.rod(stone, tip(i), tip(i + 1), 0.062)
  }
  roundel(w, u, y, r * 0.154, 12, 0.21)
}

function tower(s: Site, u: number) {
  const { w, near } = s,
    b = w.b
  // 2023 first returns put the two belfry centers 11.2 m apart.
  block(s, u - 2.42, u + 2.42, -4.62, 0.43, 53.57, 70.75, white)
  const ring = (half: number, y: number, top: number, tint: number) =>
    block(s, u - half, u + half, -2.1 - half, -2.1 + half, y, top, tint)
  ring(2.66, 70.75, 71, stone)
  ring(2.32, 71, 72.18, white)
  ring(2.46, 72.18, 72.43, stone)
  ring(2.06, 72.43, 75.55, white)
  ring(2.21, 75.55, 75.91, stone)
  spire(s, u, -2.1, 2.04, 75.91, 79.48, white)
  cross(w, u, -2.1, 79.41, 81.2)
  if (!near) return
  const faces = volume(w, u, -2.1, 4.12, 4.12, 0, 1).p
  for (const [j, p] of faces.entries()) {
    const f = new Wall(b, ...p, ...faces[(j + 1) % 4])
    for (const x of [1, 2.06, 3.12]) arch(f, x, 72.73, 0.4, 1.86, 0.47, 0.045, stone, glass)
    for (const x of [0.24, 3.88]) f.ledge(ivory, x, 74, 0.27, 3, 0.19, 0.094)
    for (let k = 0; k < 6; k++) f.ledge(white, 0.45 + 0.63 * k, 71.63, 0.26, 0.89, 0.25, 0.32)
    for (const y of [70.24, 70.51]) f.ledge(stone, 2.06, y, 4.91, 0.117, 0.25, 0.452)
    const face = panel(f, -0.36, 4.48, 0.49)
    for (const h of [62.51, 67.05]) arch(face, 2.42, h, 0.38, 1.53, 0.42, 0.061, stone, glass)
  }
}

function star(s: Site, access?: Access) {
  const { w, lot, near, parts } = s,
    b = w.b
  const center = 8.04
  // The survey puts both small chapels west of their measured centers.
  // Stop the nave behind the entry so the polygon cannot cover the doors.
  const nave = [
    ...lot.p.slice(0, 14),
    point(w, -4.27, -1.3),
    point(w, 0.25, -1.3),
    point(w, 16.1, -1.3),
    ...lot.p.slice(30),
  ]
  shell(b, parts, nave, 53.48, 60.61, white)
  block(s, 0.1, 15.98, -45.43, -0.38, 60.61, 65.84, white)
  ridge(panel(w, 0, 16, -0.38), 0, 16, 65.84, 70.25, 45.05, 0x88796f, white, false, 0.09)
  block(s, -3.82, 18.95, -40.8, -28.45, 60.61, 65.83, white)
  ridge(panel(w, 0, 19, -28.45), -3.82, 18.95, 65.83, 70.27, 12.35, 0x88796f, white, true)
  for (const x of [2.45, 13.63]) tower(s, x)
  // Low polygonal chapels on either side of the main stair.
  for (const x of [-1.92, 18.02]) {
    const ring: Point[] = Array.from({ length: 8 }, (_, i) =>
      point(w, x + 2.06 * Math.cos(((i + 0.5) * Math.PI) / 4), 2.06 * Math.sin(((i + 0.5) * Math.PI) / 4)),
    )
    shell(b, parts, ring, 53.57, 61.5, white)
    for (const [i, p] of ring.entries()) {
      const q = ring[(i + 1) % 8],
        f = new Wall(b, ...q, ...p)
      b.triangle('flat', 0xbcae97, f.pt(0, 61.5), f.pt(f.len, 61.5), w.pt(x, 63.2))
      if (near) {
        arch(f, f.len / 2, 57.29, 0.44, 1.48, 0.46, 0.048, stone, glass)
        for (const y of [55.36, 56.84, 60.27, 61.37])
          f.ledge(stone, f.len / 2, y, f.len + 0.11, 0.13, 0.21, 0.052)
      }
    }
  }
  const g = panel(w, 0, 16, -0.095)
  block(s, 4.84, 11.24, -1.32, -0.095, 53.67, 67.38, white)
  ridge(g, 4.84, 11.24, 67.38, 70.28, 0.79, stone, white, false, 0.15)
  cross(w, center, -0.39, 70.22, 71.63)
  const doors = panel(w, 0, 16, 0.45)
  for (const x of [2.45, center, 13.63]) {
    const front = x === center ? g : doors
    const half = x === center ? 1.61 : 1.06
    arch(front, x, 55.35, half + 0.19, 3, half + 0.23, 0.04, stone, x === center ? sky : ivory)
    arch(front, x, 55.35, half, 2.99, half, 0.082, ivory, 0x271f20)
    if (near) {
      front.ledge(0x433332, x, 57.01, 0.08, 3.25, 0.05, 0.116)
      for (const d of [-1, 1]) b.post(stone, ...front.pt(x + d * (half + 0.17), 55.35, 0.23), 3, 0.22)
    }
  }
  arch(g, center, 61.36, 2.88, 2.48, 2.93, 0.041, stone, sky)
  arch(g, center, 61.61, 2.54, 2.23, 2.57, 0.08, stone, white)
  rose(g, center, 63.93, 1.86, near)
  if (near) {
    for (let k = -5; k <= 5; k++) {
      const x = center + 0.51 * k
      g.ledge(stone, x, 60.89, 0.21, 0.45, 0.26, 0.11)
      g.ledge(stone, x, 69.37 - Math.abs(k) * 0.45, 0.23, 0.78, 0.24, 0.11)
    }
    if (typeof document !== 'undefined') {
      const key = artwork(b, 'star-of-the-sea', 384, 384, (ctx) => {
        ctx.fillStyle = '#f6f4ed'
        ctx.fillRect(0, 0, 384, 384)
        ctx.fillStyle = '#242930'
        ctx.textAlign = 'center'
        ctx.font = 'bold 109px Georgia'
        ctx.fillText('STAR', 192, 109, 359)
        ctx.font = 'italic 80px Georgia'
        ctx.fillText('of the', 192, 221)
        ctx.font = 'bold 116px Georgia'
        ctx.fillText('SEA', 192, 359)
      })
      s.owned.push(b.materials[key] as MeshLambertMaterial)
      doors.face(key, 0xffffff, 12.16, 59.63, 2.94, 2.81, 0.045)
    }
  }
  portalSteps(panel(w, 0.12, 15.96, 0.31), 55.39, 2.95, near, access, [4.82, 11.02])
  block(s, 18.48, 19.48, -40.8, -28.45, 53.41, 65.94, white)
  const side = new Wall(b, ...point(w, 19.48, -28.45), ...point(w, 19.48, -40.8))
  ridge(side, 0, 12.35, 65.94, 70.27, 0.58, stone, white, false, 0.02)
  rose(side, 6.15, 64.19, 1.98, near)
  arch(side, 6.16, 54.07, 2.71, 3.62, 2.1, 0.08, stone, ivory)
  arch(side, 6.16, 54.07, 2.24, 3.62, 1.93, 0.17, stone, 0x362b29)
  if (near) {
    for (const d of [-1, 1]) {
      side.ledge(stone, 6.16 + d * 2.5, 56, 0.24, 3.88, 0.34, 0.21)
      b.rod(stone, side.pt(6.16 + d * 3.24, 59.14, 0.23), side.pt(6.16, 60.84, 0.23), 0.21)
    }
    side.ledge(0x211a18, 6.16, 56, 0.11, 3.86, 0.07, 0.24)
    cross(side, 6.15, -0.23, 70.21, 71.54)
  }
  for (const x of [0.42, 1.75, 10.58, 11.93]) side.ledge(stone, x, 60.18, 0.53, 12.23, 0.52, 0.12)
  if (near)
    for (const i of [31, 32, 33, 34, 35, 36, 37, 41]) {
      const a = new Wall(b, ...lot.p[i], ...lot.p[i + 1])
      const n = Math.max(1, Math.floor(a.len / 2.28))
      for (let j = 0; j < n; j++) arch(a, (a.len * (j + 0.5)) / n, 57, 0.42, 1.43, 0.44, 0.048, stone, glass)
      a.ledge(ivory, a.len / 2, 60.52, a.len + 0.12, 0.16, 0.28, 0.04)
    }
}

function methodist(s: Site) {
  const { w, lot, parts, near } = s,
    b = w.b
  const plaster = 0xe9dfd5,
    lead = 0x473039
  shell(b, parts, lot.p, 53.01, 58.84, plaster)
  block(s, 3.72, 14.67, -23.51, -0.08, 58.84, 64.46, plaster)
  ridge(panel(w, 0, 16, -0.08), 3.72, 14.67, 64.46, 66.77, 23.43, 0x69584a, plaster, false, 0.01)
  block(s, 0.69, 17.18, -28.25, -19.9, 58.84, 65.91, plaster)
  block(s, 5.58, 13.43, -0.74, 0.25, 53.02, 65.11, plaster)
  block(s, 6.62, 12.46, -0.76, 0.31, 65.11, 66.28, plaster)
  ridge(panel(w, 0, 16, 0.31), 6.62, 12.46, 66.28, 67.72, 1.07, stone, plaster, false, 0.07)
  for (const u of [6.82, 12.24]) {
    w.ledge(white, u, 59.62, 0.73, 12.94, 0.52, 0.41)
    for (const y of [63.45, 65.11, 66.02]) w.ledge(stone, u, y, 0.92, 0.13, 0.72, 0.42)
  }
  w.face('flat', lead, 9.41, 65.09, 0.27, 1.24, 0.36)
  arch(w, 9.53, 59.63, 2.02, 3.98, 0.71, 0.41, stone, lead)
  w.ledge(stone, 9.53, 59.51, 4.36, 0.17, 0.28, 0.49)
  w.face('flat', lead, 7.56, 55.78, 3.94, 1.83, 0.32)
  for (const x of [8.56, 9.53, 10.5]) w.ledge(0x291a1e, x, 56.7, 0.07, 1.86, 0.06, 0.37)
  const west = new Wall(b, ...point(w, 16.18, -0.46), ...point(w, 16.18, -19.93))
  block(s, 13.76, 16.18, -19.93, -0.46, 58.84, 63.61, plaster)
  for (const x of [2.38, 6.56, 13.42]) {
    arch(west, x, 60, 0.68, 2.24, 0.47, 0.051, stone, lead)
  }
  const side = new Wall(b, ...point(w, 3.72, -19.9), ...point(w, 3.72, -4.01))
  if (near)
    for (const x of [3.1, 6.68, 10.26, 13.84]) {
      side.ledge(plaster, x, 62.03, 0.31, 6.56, 0.53, 0.07)
      arch(side, x - 1.7, 60.24, 0.66, 2.49, 0.41, 0.056, stone, lead)
    }
  // Open belfry. The returns sit on piers, leaving the sky visible through the paired lancets.
  block(s, 1, 4.94, -4.01, 0.13, 53.08, 64.75, plaster)
  arch(w, 2.97, 53.48, 0.99, 2.81, 0.33, 0.28, stone, 0x842a27)
  w.ledge(0x541d21, 2.97, 55, 0.038, 2.94, 0.058, 0.318)
  for (const h of [60.01, 62.17]) w.face('flat', lead, 2.79, h, 0.36, 1.23, 0.18)
  const ring = volume(w, 2.97, -1.94, 3.87, 3.87, 64.74, 69.35)
  parts.push(ring)
  for (const [i, p] of ring.p.entries()) {
    const f = new Wall(b, ...p, ...ring.p[(i + 1) % 4])
    f.ledge(stone, f.len / 2, 64.69, f.len + 0.27, 0.23, 0.38, 0.02)
    f.ledge(stone, f.len / 2, 69.33, f.len + 0.36, 0.23, 0.39, 0.03)
    for (const x of [0.27, f.len / 2, f.len - 0.27]) {
      f.ledge(plaster, x, 67.04, 0.51, 4.68, 0.48, -0.17)
    }
    for (const x of [1.1, 2.77]) {
      for (const d of [-1, 1])
        b.triangle(
          'flat',
          plaster,
          f.pt(x + d * 0.62, 67.47, 0.069),
          f.pt(x + d * 0.62, 69.25, 0.069),
          f.pt(x, 69.25, 0.069),
        )
    }
    f.ledge(plaster, f.len / 2, 69.72, f.len, 0.63, 0.35, -0.07)
    for (const x of [0.58, f.len / 2, 3.29]) f.ledge(plaster, x, 70.22, 0.65, 0.68, 0.32, -0.07)
  }
  for (const u of [1.42, 4.52])
    for (const z of [-0.39, -3.49]) {
      w.ledge(plaster, u, 69.81, 0.62, 1.56, 0.62, z)
      spire(s, u, z, 0.34, 70.59, 71.28, 0x776962)
    }
  cross(w, 4.37, -0.51, 70.53, 73.02)
}

function neighbors(s: Site, access?: Access) {
  const { lot, parts, near, w } = s,
    b = w.b
  if (lot.id === '0130651') {
    const gray = 0x59656a
    shell(b, parts, lot.p, 53.37, 62.33, gray)
    ridge(w, 0, w.len, 62.33, 63.51, 11.88, 0x454047, gray, true)
    w.ledge(0x3c4549, 4.04, 62.28, 8.35, 0.28, 0.51, 0.21)
    if (!near) return
    windowPane(w, 2.94, 56.9, 3.63, 1.94, 3)
    windowPane(w, 1.4, 60.18, 1.12, 1.62, 1)
    windowPane(w, 3.93, 61.09, 1.32, 0.74, 1)
    windowPane(w, 6.44, 60.18, 1.12, 1.62, 1)
    w.face('flat', 0x37454c, 1.31, 53.72, 3.18, 2.36, 0.04)
    for (const x of [1.84, 2.6, 3.36, 4.12]) w.face('flat', glass, x - 0.33, 55, 0.66, 0.72, 0.084)
    w.face('flat', 0x372521, 5.42, 55.87, 1.82, 3.11, 0.05)
    portalSteps(panel(w, 5.42, 7.24, 0.08), 55.97, 3.25, near, access)
  } else if (lot.id === '0008312') {
    shell(b, parts, lot.p, 53.06, 62.61, stone)
    w.ledge(white, w.len / 2, 62.52, w.len + 0.26, 0.46, 0.57, 0.24)
    for (const u of [2.7, 7.33, 11.94]) {
      arch(w, u, 55.48, 1.49, 1.28, 1.49, 0.055, white, 0x483930)
      if (near) windowPane(w, u, 59.2, 2.36, 2, 3, 0.08)
    }
    portalSteps(panel(w, 10.24, 13.64, 0.04), 55.59, 3.68, near, access)
  } else {
    shell(b, parts, lot.p, 53.07, 64.69, 0xcec7b8)
    w.ledge(stone, w.len / 2, 64.54, w.len + 0.21, 0.21, 0.3, 0.114)
    for (const u of [3.94, 11.34]) windowPane(w, u, 61.39, 6.65, 2.37, 4)
    w.ledge(0xa1998c, w.len / 2, 60.38, w.len, 0.17, 0.35, 0.12)
    if (!near) return
    for (const x of [4.63, 11.66]) windowPane(w, x, 57.02, 5.68, 1.45, 3, 0, 0x555354)
    w.face('flat', glass, 0.71, 53.15, 1.56, 2.94, 0.04)
    w.face('flat', 0x313138, 3.73, 53.19, 10.73, 3.41, 0.04)
  }
}

export function gearyBuilding(
  b: Batch,
  lot: Building,
  near: boolean,
  owned: MeshLambertMaterial[],
  access?: Access,
) {
  const face = churchLots.get(lot.id)
  if (!face || lot.p[0]?.[0] !== face[0] || lot.p.length !== face[1]) return
  const w = new Wall(b, ...lot.p[face[2]], ...lot.p[face[3]])
  const s: Site = { w, lot, near, owned, parts: [] }
  if (lot.id === '0001933') star(s, access)
  else if (lot.id === '0006690') methodist(s)
  else if (!outerGeary(s, access)) neighbors(s, access)
  lot.top = Math.max(...s.parts.map((part) => part.top))
  return recordProfile(lot, s.parts)
}
