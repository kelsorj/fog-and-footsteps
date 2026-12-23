// The five back-lot footprints on the Oxford / Cambridge block. Only the
// Bacon fence and part of its return are visible from the street. Use the
// 2023 USGS returns here, without assigning a residential frontage or use.
import { type Batch, type Building, Wall } from './geometry'
import { type Part, point, ridge, shell, volume } from './houseDetails'
import { recordProfile } from './surveyLevels'

type Site = [x: number, z: number, eaves: number, high: number]
const sites = new Map<string, Site>([
  ['0174491', [-1962.67, 7361.50, 76.53, 78.58]],
  ['0168655', [-1941.10, 7373.47, 74.40, 74.76]],
  // A nine-meter fallback rose far above all 47 interior returns (74.31 m max).
  ['0174679', [-1951.78, 7383.72, 74.11, 74.29]],
  ['0172974', [-1941.92, 7391.74, 74.14, 74.31]],
  ['0164383', [-1941.57, 7443.37, 75.14, 75.59]],
])

// The 2016 Bacon view shows a closed vertical-board fence topped by three
// panels of open lattice. Keep its collider out of both neighboring stairs.
function baconFence(b: Batch, parts: Part[], near: boolean) {
  const w = new Wall(b, -1962.98, 7357.37, -1969.80, 7357.73)
  const L = w.len
  const high = b.at(...point(w, L / 2, 0)) + 2.20
  const base = Math.min(b.at(w.x, w.z), b.at(...point(w, L, 0))) - 0.28
  const wood = 0x655850
  const board = high - 0.31
  w.ledge(wood, L / 2, (base + board) / 2, L, board - base, 0.09)
  for (const y of [board, high]) w.ledge(0x594d41, L / 2, y, L, 0.066, 0.125)
  for (let j = 0; j <= 3; j++) w.ledge(wood, j * L / 3, (base + high) / 2, 0.12, high - base, 0.14)
  if (near) {
    w.ledge(wood, L / 2, high - 0.155, L, 0.036, 0.052)
    for (let u = 0.15; u < L; u += 0.15) {
      w.face('flat', 0x403933, u, base, 0.014, board - base, 0.048)
      w.ledge(wood, u, high - 0.155, 0.034, 0.31, 0.044)
    }
  }
  parts.push(volume(w, L / 2, 0, L, 0.14, base, high))
}

export function oxfordRear(b: Batch, lot: Building, near: boolean) {
  const site = sites.get(lot.id)
  const p = lot.p
  if (!site || p.length !== 4 || p[0][0] !== site[0] || p[0][1] !== site[1]) return
  const [, , eaves, high] = site
  const parts: Part[] = []
  const w = new Wall(b, ...p[0], ...p[1])
  const depth = Math.hypot(p[3][0] - p[0][0], p[3][1] - p[0][1])
  const wall = 0xb9b0a0
  const cap = 0x827970
  shell(b, parts, p, lot.base - 0.53, eaves, wall, cap)
  if (lot.id === '0174491') {
    // The scan divides this footprint into distinct low and high strips.
    const upper = volume(w, w.len / 2, -depth * 0.27, w.len, depth * 0.54, eaves, high)
    shell(b, parts, upper.p, eaves, high, wall, 0x8c5242)
    baconFence(b, parts, near)
  } else if (lot.id === '0164383') {
    // The larger rear roof rises steadily across the short dimension.
    const a = w.pt(0, high), c = w.pt(w.len, eaves)
    const d = w.pt(w.len, eaves, -depth), e = w.pt(0, high, -depth)
    b.quad('flat', cap, a, c, d, e)
    b.quad('flat', wall, e, a, w.pt(0, eaves), w.pt(0, eaves, -depth))
    b.triangle('flat', wall, w.pt(0, eaves), c, a)
    b.triangle('flat', wall, d, w.pt(0, eaves, -depth), e)
    for (let j = 0; j < 3; j++) parts.push(volume(w, (j + 0.5) * w.len / 3, -depth / 2,
      w.len / 3, depth, eaves, high - j * (high - eaves) / 3))
  } else {
    ridge(w, 0.08, w.len - 0.08, eaves, high, depth, cap, wall, true, 0)
    parts.push(volume(w, w.len / 2, -depth / 2, w.len, depth * 0.61, eaves, high))
  }
  return recordProfile(lot, parts)
}
