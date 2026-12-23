// Pine, uphill from Taylor. Keep projecting front rooms out of the walker's ground footprint.
import { Batch, Wall, roof, type Building, type Point } from './geometry'
import { bay, ivory, iron, point, type Part } from './houseDetails'
import { light, molding } from './hillDetails'
import { sign } from './materials'
import type { Walker } from './physics'
import { recordProfile } from './surveyLevels'

function cleaners(w: Wall, parts: Part[], top: number) {
  const u = w.len / 2
  const y = w.b.at(...point(w, u, 0.25))
  const start = y + 3.17
  w.face('flat', 0xffdfa0, 0, y + 2.32, w.len, 0.85, 0.02)
  w.face('brick', 0xffd4b0, 0, y - 0.65, w.len, 2.98, 0.035, [0, 0, 2.5, 1])
  for (const d of [-1, 1]) {
    for (const off of [2.2, 3.22]) {
      const x = u + d * off
      w.face('flat', 0x362823, x - 0.418, y - 0.46, 0.836, 2.75, 0.065)
      w.ledge(0xae8759, x + 0.32, y + 1, 0.045, 0.22, 0.05, 0.11)
    }
    light(w, u + d * 1.04, y + 0.5, 0.94, 1.7, iron)
    const c = u + d * 1.84
    const edges = bay(
      w,
      [
        [c - 1.81, -0.03],
        [c - 0.78, 1.44],
        [c + 0.78, 1.44],
        [c + 1.81, -0.03],
      ],
      start,
      top,
      0xffdfa0,
      parts,
    )
    for (const [i, side] of edges.entries()) {
      for (let j = 0; j < 3; j++)
        light(side, side.len / 2, start + 0.34 + (j * (top - start)) / 3, i === 1 ? 1.12 : 0.65, 1.88, ivory)
      molding(side, top, ivory)
      side.ledge(ivory, side.len / 2, start, side.len, 0.1, 0.14, 0)
    }
  }
  light(w, u, y + 0.08, 0.85, 2.12, ivory)
  w.ledge(ivory, u, y + 2.74, 3.84, 0.8, 0.3, 0.13)
  w.face(
    'label',
    0xffffff,
    u - 1.83,
    y + 2.4,
    3.66,
    0.68,
    0.3,
    sign('CLEANERS', '#f7f2e9', '#243350', 'bold 73px Georgia'),
  )
}

const metal = 0x393c40
function mirrored(w: Wall, parts: Part[], top: number) {
  const y = w.b.at(...point(w, 5.62, 0.4))
  const sill = y + 3.53
  const h = (top - sill) / 4
  w.face('flat', 0x666665, 0, y - 1, w.len, top - y + 1, 0.01)
  for (let k = 0; k < 4; k++) {
    const floor = sill + k * h
    for (let i = 0; i < 6; i++) w.face('flat', metal, 4.53, floor + (i * h) / 6, 2.33, 0.035, 0.02)
    for (const u of [0.78, w.len - 0.78]) {
      light(w, u, floor + 0.07, 1.29, h - 0.24, metal)
      w.face('flat', 0x849396, u - 0.7, floor, 1.4, 0.85, 0.21)
      w.ledge(metal, u, floor + 0.86, 1.44, 0.05, 0.08, 0.235)
    }
  }
  // Glazed projecting stacks, four floors with alternating narrow operable lights.
  for (const c of [3.07, 8.35]) {
    const faces = bay(
      w,
      [
        [c - 1.5, -0.02],
        [c - 1.5, 1.96],
        [c + 1.5, 1.96],
        [c + 1.5, -0.02],
      ],
      sill,
      top,
      metal,
      parts,
    )
    for (const [i, f] of faces.entries()) {
      for (let k = 0; k < 4; k++) {
        const floor = sill + k * h
        const mid = f.len / 2
        f.face('flat', [0x53616a, 0x738f9b, 0x6688a8, 0x9ebed3][k], 0.07, floor + 0.072, f.len - 0.14, h - 0.144, 0.02)
        f.ledge(metal, mid, floor, f.len, 0.106, 0.11, 0.038)
        if (i === 1) {
          const slider = mid + (k % 2 === 0 ? 0.34 : -0.34)
          f.face('flat', 0x445967, slider - 0.27, floor + 0.11, 0.54, h - 0.22, 0.036)
          for (const d of [-0.28, 0.28]) f.ledge(metal, slider + d, floor + h / 2, 0.065, h, 0.06, 0.064)
          for (const d of [0.12, 0.83]) f.ledge(metal, slider, floor + h * d, 0.54, 0.05, 0.05, 0.065)
        }
      }
    }
  }
  light(w, 2.03, y + 0.56, 3.49, 2.68, metal, 4)
  light(w, 5.52, y + 0.03, 2.36, 3.21, metal, 3)
  w.ledge(ivory, 5.68, y + 1.14, 0.036, 0.62, 0.07, 0.22)
  w.face('flat', 0x17181a, 6.96, y - 0.44, 4.02, 3.65, 0.06)
  for (let i = 0; i < 17; i++) w.ledge(0x54514b, 7.07 + 0.236 * i, y + 1.39, 0.042, 3.58, 0.052, 0.11)
  for (const u of [0.14, 4.14, 6.83, 11.13]) w.ledge(metal, u, y + 1.29, 0.23, 4.44, 0.36, 0.12)
  w.ledge(metal, 8.94, sill - 0.19, 4.35, 0.34, 0.44, 0.15)
}

type Site = {
  vertices: number
  first: number
  last: number
  west: number
  east: number
  top: number
  paint: number
  draw: (w: Wall, parts: Part[], top: number, world: Walker) => void
}

// Main roof levels from the 2023 returns. Match the source ring as well as the ID.
const sites: Record<string, Site> = {
  '0047445': {
    vertices: 4,
    first: 2,
    last: 3,
    west: -327.26,
    east: -319.76,
    top: 81.34,
    paint: 0xffe3ac,
    draw: cleaners,
  },
  '0022791': {
    vertices: 20,
    first: 0,
    last: 9,
    west: -338.65,
    east: -327.26,
    top: 85.95,
    paint: 0x696867,
    draw: mirrored,
  },
}

export function pineWest(b: Batch, world: Walker, lot: Building) {
  const site = sites[lot.id]
  if (!site) return false
  const { vertices, first, last, west, east, top, paint, draw } = site
  const ring = lot.p
  if (ring.length !== vertices || ring[first][0] !== west || ring[last][0] !== east) return false
  const p: Point[] = [...ring.slice(0, first + 1), ...ring.slice(last)]
  const base = lot.base - 2
  const parts: Part[] = [{ p, base, top }]
  world.wall(p, base, top)
  roof(b, p, top, 0xabaaa4, 'roof')
  for (const [i, a] of p.entries()) {
    const w = new Wall(b, ...a, ...p[(i + 1) % p.length])
    w.face('stucco', paint, 0, base, w.len, top - base, 0, [0, 0, w.len / 6, (top - base) / 6])
    if (i === first) draw(w, parts, top, world)
  }
  recordProfile(lot, parts)
  return true
}
