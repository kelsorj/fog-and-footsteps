import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, Wall } from './geometry'
import { arch, panel, point, shell, volume } from './houseDetails'
import { block, type Site } from './marquee'
import { arguelloMarket, laPlaya, laPlayaCanopy, marketNeighbor, serviceBays } from './richmondShops'
import { alexandria } from './richmondTheatre'
import { gymnasium, school } from './richmondSchools'
import { measuredHeight, recordProfile } from './surveyLevels'

const brick = 0x974b39, rib = 0xa95b42, dark = 0x66362e, steel = 0x372e2a

function sash(w: Wall, x: number, y: number, near: boolean) {
  w.face('flat', steel, x - 1.12, y, 2.24, 2.59, 0.036)
  for (const a of [-0.53, 0.53]) {
    w.face('flat', 0x3f525d, x + a - 0.49, y + 0.09, 0.98, 2.4, 0.056)
    if (!near) continue
    w.face('flat', steel, x + a - 0.025, y, 0.05, 2.58, 0.075)
    for (const b of [0.83, 1.63]) w.face('flat', steel, x + a - 0.49, y + b, 0.98, 0.062, 0.07)
  }
  w.ledge(dark, x, y, 2.34, 0.13, 0.24, 0.11)
}

function masonry(w: Wall, y: number, top: number, near: boolean) {
  if (near && w.b.materials.brick)
    w.face('brick', 0xfbb6a1, 0, y, w.len, top - y, 0.016, [0, 0, w.len / 1.48, (top - y) / 1.48])
  w.ledge(dark, w.len / 2, top - 0.1, w.len, 0.2, 0.36)
}

function archedEntry(w: Wall, y: number, near: boolean) {
  const u = w.len / 2
  arch(w, u, y, 1.28, 2.98, 0.54, 0.11, dark, 0x231e1d)
  for (const d of [-1, 1]) {
    w.face('flat', 0x552b24, u + d * 0.52 - 0.5, y, 1, 2.42, 0.125)
    w.face('flat', 0x172229, u + d * 0.52 - 0.4, y + 1.13, 0.8, 1.14, 0.14)
    w.ledge(0xb29664, u + d * 0.18, y + 1.09, 0.08, 0.31, 0.075, 0.18)
    w.ledge(rib, u + d * 1.86, y + 6.57, 0.44, 13.14, 0.46, 0.16)
  }
  sash(w, u, y + 4.45, near)
  sash(w, u, y + 8.35, near)
  arch(w, u, y + 10.92, 1.09, 0.1, 0.96, 0.07, dark, 0x31434c)
}

// Local distances run south along Arguello. The high returns only occupy
// eight meters of the north wing, just behind the arched entrance.
function brickHall(s: Site) {
  const { w, lot, near, parts } = s
  const p = lot.p
  shell(w.b, parts, p, 57.7, 75.76, brick, 0xd4d3cb)
  for (const [i, a] of p.entries()) {
    const side = new Wall(w.b, ...a, ...p[(i + 1) % p.length])
    if (side.len < 3) continue
    masonry(side, 60, 75.76, near)
    if (i === 5 || i === 11) {
      archedEntry(side, i === 5 ? 61.46 : 62.11, near)
      continue
    }
    if (i === 3 || i === 1) {
      // The north end is mostly blank below the parapet.
      for (let x = 0.44; x < side.len; x += 4.33)
        side.ledge(rib, x, 68.86, 0.51, 14.22, 0.4, 0.12)
      side.face('flat', steel, 3, 61.32, 1.2, 2.6, 0.066)
      continue
    }
    if (side.len < 8) continue
    const count = Math.floor(side.len / 3.35)
    const step = (side.len - 1.2) / count
    for (let k = 0; k < count; k++) {
      const x = 0.6 + (k + 0.5) * step
      const first = i === 9 || i === 13 || i === 20 ? 62.98 : 63.36
      for (let j = 0; j < 3; j++) sash(side, x, first + j * 3.97, near)
      side.ledge(rib, x - step / 2, 68.83, 0.37, 13.98, 0.45, 0.11)
    }
  }
  block(s, 28.3, 36.05, -32.4, -9.08, 75.74, 79.22, brick)
  block(s, 82.9, 112.72, -24.3, -1.04, 75.74, 79.45, brick)
  w.ledge(0xcac6b9, 97.81, 79.78, 30, 0.65, 23.47, -12.67)
  parts.push(volume(w, 97.81, -12.67, 30, 23.47, 79.45, 80.11))
  const front = panel(w, 28.2, 36.32, -0.9)
  const tower = volume(front, 4.06, -4.12, 8.12, 8.24, 75.72, 95.61)
  shell(w.b, parts, tower.p, tower.base, tower.top, brick, 0xb29e89)
  for (const [i, a] of tower.p.entries()) {
    const side = new Wall(w.b, ...a, ...tower.p[(i + 1) % 4])
    masonry(side, 75.77, 95.61, near)
    for (const x of [0.51, side.len - 0.51]) {
      side.ledge(rib, x, 86.2, 0.97, 20.96, 0.51, 0.08)
      side.ledge(dark, x, 96.7, 1.04, 0.2, 0.74, 0.09)
    }
    side.ledge(rib, side.len / 2, 95.94, side.len - 1.35, 0.86, 0.34)
    for (const x of [2.14, 4.06, 5.98]) {
      side.face('flat', dark, x - 0.72, 87.62, 1.44, 5.74, 0.05)
      if (near) for (let k = 0; k < 13; k++) side.ledge(brick, x, 87.94 + 0.412 * k, 1.35, 0.17, 0.13, 0.1)
    }
  }
  parts.push(volume(front, 4.06, -4.12, 8.12, 8.24, 95.61, 96.8))
}

// Each hip ends in a small flat light. Heights and centers follow the
// 2023 surface returns. The 2022 aerial shows a wider spacing to the south.
function roofLight(s: Site, u: number, v: number, width: number, depth: number, y: number, top: number) {
  const { w, parts } = s
  const lower = volume(w, u, v, width, depth, y, top)
  const upper = volume(w, u, v, 3.68, 3.55, top - 0.26, top)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    const corner = (p: typeof lower, k: number, h: number): [number, number, number] => [p.p[k][0], h, p.p[k][1]]
    const a = corner(lower, i, y), b = corner(lower, j, y)
    const c = corner(upper, j, top - 0.22), d = corner(upper, i, top - 0.22)
    w.b.quad('flat', 0xb16552, a, b, c, d)
    w.b.rod(0x88493a, a, d, 0.11)
  }
  w.ledge(0xe5d8be, u, top - 0.13, 3.76, 0.26, 3.61, v)
  w.ledge(0xb6c0b9, u, top - 0.024, 3.4, 0.06, 3.26, v)
  parts.push(lower)
}

function terrace(s: Site) {
  const { lot, w, parts, near } = s
  shell(w.b, parts, lot.p, 61, 72.69, 0xd2bb9e, 0x9b9992)
  for (const [i, a] of lot.p.entries()) {
    const face = new Wall(w.b, ...a, ...lot.p[(i + 1) % lot.p.length])
    if (face.len < 5) continue
    const count = Math.floor(face.len / 3.5)
    for (let j = 0; j < count; j++) {
      const x = (j + 0.5) * face.len / count
      sash(face, x, 69.58, near)
      if (w.b.at(...point(face, x, 0)) < 65.8) sash(face, x, 65.98, near)
    }
  }
  for (const x of [23.2, 40.65, 58.1]) {
    for (const v of [-13, -30.5, -48]) roofLight(s, x, v, 16, 15.7, 72.71, v === -30.5 ? 75.5 : 74.8)
  }
  block(s, 5.6, 71.8, -81.2, -64.3, 72.67, 76.71, 0xc8ac92)
  for (const x of [13.1, 25.3, 37.5]) roofLight(s, x, -73.2, 12, 14.8, 76.73, 79.66)
  roofLight(s, 58.3, -73.2, 22.2, 15.6, 76.73, 81.15)
}

const sites = new Map<string, [number, number, (s: Site) => void]>([
  ['0001938', [9, 10, alexandria]],
  ['0001496', [15, 16, gymnasium]],
  ['0000771', [19, 20, school]],
  ['0000514', [1, 14, brickHall]],
  ['0000179', [0, 1, terrace]],
  ['0000497', [11, 0, laPlaya]],
  ['0165961', [2, 3, laPlayaCanopy]],
  ['0006550', [2, 3, arguelloMarket]],
  ['0045217', [0, 1, marketNeighbor]],
  ['0001152', [0, 1, serviceBays]],
])

export function richmondBuilding(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const spec = sites.get(lot.id)
  if (!spec || measuredHeight(lot) === undefined) return
  const [a, c, build] = spec
  const w = new Wall(b, ...lot.p[a], ...lot.p[c])
  const site: Site = { w, lot, parts: [], near, owned }
  build(site)
  return recordProfile(lot, site.parts)
}
