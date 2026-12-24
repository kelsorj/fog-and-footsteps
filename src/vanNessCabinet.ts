import type { Batch, Building, Point } from './geometry'
import type { Part } from './houseDetails'
import { recordProfile } from './surveyLevels'

// West sidewalk just south of Vallejo. The 2023 returns have two separate
// flat tops. The taller bank sits south of the shorter, narrower case.
const old: Point[] = [
  [-1189.98, -686.64], [-1190.01, -690.26], [-1191.32, -690.24], [-1191.28, -686.62],
]
const tall = { west: -1190.4, east: -1189.2, north: -688.22, south: -687.11, top: 43.42 }
const low = { west: -1190.15, east: -1189.44, north: -689.14, south: -688.22, top: 42.67 }
const outline: Point[] = [
  [tall.east, tall.south], [tall.east, tall.north], [low.east, low.south], [low.east, low.north],
  [low.west, low.north], [low.west, low.south], [tall.west, tall.north], [tall.west, tall.south],
]

function matches(lot: Building, ring: Point[]) {
  return lot.id === '0175871' && lot.p.length === ring.length &&
    ring.every(([x, z], i) => lot.p[i][0] === x && lot.p[i][1] === z)
}

export function vanNessCabinetPlan(lot: Building): Building {
  if (!matches(lot, old)) return lot
  return { ...lot, p: outline.map(([x, z]) => [x, z]), top: tall.top }
}

export function vanNessCabinet(b: Batch, lot: Building, near: boolean) {
  if (!matches(lot, outline)) return
  const parts: Part[] = []
  for (const { west, east, north, south, top } of [tall, low]) {
    const x = (west + east) / 2, z = (north + south) / 2
    const base = b.at(x, z) - 0.13, foot = base + 0.47
    const w = east - west, d = south - north
    parts.push({ p: [[east, south], [east, north], [west, north], [west, south]], base, top })
    b.box(0x948e82, x, (base + foot) / 2, z, w + 0.06, foot - base, d + 0.02)
    b.box(0x929d9b, x, (foot + top) / 2, z, w, top - foot, d)
    if (!near) continue
    b.box(0x727b7b, x, top - 0.027, z, w + 0.045, 0.054, d + 0.04)
    b.box(0x68716e, east + 0.006, (foot + top) / 2, z, 0.012, top - foot - 0.13, d - 0.09)
    b.box(0x9fa9a7, east + 0.014, (foot + top) / 2, z, 0.015, top - foot - 0.17, d - 0.13)
    b.box(0x414b49, east + 0.034, foot + 0.78, north + 0.15, 0.036, 0.13, 0.045)
  }
  // Two narrow posts on the curb side in the June 2022 and April 2023
  // panoramas. Their offsets are approximate. Keep the building side open.
  if (near) for (const z of [-689.46, -686.79]) {
    const x = -1189.06, base = b.at(x, z), top = base + 1.16
    b.post(0xa8adac, x, base, z, top - base, 0.096)
    b.post(0x737e7e, x, top - 0.044, z, 0.044, 0.112)
    parts.push({ p: [[x - 0.05, z - 0.05], [x - 0.05, z + 0.05], [x + 0.05, z + 0.05], [x + 0.05, z - 0.05]], base, top })
  }
  return recordProfile(lot, parts)
}
