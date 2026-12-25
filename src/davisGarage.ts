// East parking structure at One Maritime Plaza, between Washington and Clay.
// USGS 2023 elevations are absolute. The old parcel outline overlapped the
// west crosswalk at Davis by a full sidewalk panel.
import { type Batch, type Building, type Point, random, roof, Wall } from './geometry'
import { type Part, shell } from './houseDetails'
import { recordProfile } from './surveyLevels'

const north = -290.48,
  south = -218.45,
  east = 1019.51,
  west = 947.88
const concrete = 0xbcb6a9,
  dark = 0x262629,
  deck = 10.45
const rect = (a: number, b: number, c: number, d: number): Point[] => [
  [a, b],
  [a, d],
  [c, d],
  [c, b],
]

// Vertical recesses ventilate both floors. Some also contain service doors.
function slot(w: Wall, u: number, door: boolean, near: boolean) {
  w.face('flat', dark, u - 0.74, 3.16, 1.48, 6.22, 0.047)
  w.face('flat', 0x52504c, u - 0.74, 6.31, 1.48, 0.32, 0.066)
  if (!near) return
  for (const x of [u - 0.78, u + 0.78]) w.ledge(0xa0998f, x, 6.35, 0.09, 6.24, 0.14, 0.054)
  w.face('flat', 0xd7d1b9, u - 0.45, 8.69, 0.9, 0.058, 0.08)
  if (door) {
    w.face('flat', 0x55595a, u - 0.62, 3.19, 1.24, 2.38, 0.082)
    w.face('flat', 0x282e30, u - 0.52, 4.22, 1.04, 1.2, 0.094)
    w.face('flat', 0xc8c4b5, u - 0.35, 4.46, 0.69, 0.45, 0.108)
  }
}

function side(w: Wall, near: boolean, street: 'Davis' | 'Washington' | 'Clay') {
  const davis = street === 'Davis',
    washington = street === 'Washington'
  const ramp = washington ? east - 965.83 : 965.83 - west
  const pitch = (washington ? east - west : w.len) / 8
  const panel = (start: number, width: number, y: number, h: number) => {
    w.face('flat', concrete, start, y, width, h, 0, undefined, 0.68)
    if (!near) return
    for (let i = 0.14; i < width; i += 0.314) {
      // Skip hidden flutes behind the ground-level ventilation slots.
      const bay = Math.round((start + i) / pitch)
      if (y < 3 && bay >= 1 && bay <= 7 && Math.abs(start + i - bay * pitch) < 0.62) continue
      w.face('flat', 0x918c84, start + i, y, 0.058, h, 0.024, undefined, 0.66)
    }
  }
  panel(0, w.len, 6.64, deck - 6.64)
  for (const [a, b] of davis
    ? [[0, w.len]]
    : [
        [0, ramp - 4.73],
        [ramp + 4.73, w.len],
      ]) {
    panel(a, b - a, 1, 5.47)
  }
  w.face('flat', 0x5c554b, 0, 6.47, w.len, 0.17, 0.01)
  for (let i = 1; i < 8; i++) {
    if (!davis && i === (washington ? 6 : 2)) continue
    slot(w, pitch * i, davis && i === 4, near)
  }
  if (near) {
    for (let j = 0; j < 8; j++) {
      const u = pitch * (j + 0.5)
      const bottom = !davis && Math.abs(u - ramp) < 4.74 ? 6.64 : 3.18
      w.face('flat', 0x5c5850, u - 0.032, bottom, 0.064, deck - bottom, 0.04)
    }
    const vents = davis ? [1.05, w.len - 4.34] : washington ? [1.05] : [0.96, w.len - 4.34]
    for (const a of vents) {
      w.face('flat', 0x393632, a, 3.36, 3.19, 2.97, 0.046)
      for (let i = 0; i < 12; i++) w.ledge(concrete, a + 0.07 + i * 0.276, 4.86, 0.134, 3, 0.18, 0.1)
    }
  }
  // The municipal park polygon under the garden projects beyond the
  // parcel at ground level. Keep the concrete thresholds on the terrain.
  function pave(l: number, r: number, back: number, front: number, tone: number) {
    const vertex = (u: number, v: number) => {
      const p = w.pt(u, 0, v)
      p[1] = w.b.at(p[0], p[2]) + 0.044
      return p
    }
    const step = near ? 2 : 4
    for (let x = l; x < r; x += step)
      for (let z = back; z < front; z += step) {
        const end = Math.min(x + step, r),
          outer = Math.min(z + step, front)
        w.b.quad('flat', tone, vertex(x, z), vertex(x, outer), vertex(end, outer), vertex(end, z))
      }
  }
  pave(0, w.len, 0, street === 'Clay' ? 1.44 : 0.44, 0xaea89e)
  if (davis) return
  // Two side-by-side bays in each return. The apron is open to the
  // recessed shutter line and has a matching low collision footprint.
  const l = ramp - 4.73,
    r = ramp + 4.73
  pave(l, r, -4.1, 0, 0x66625c)
  for (const u of [l, ramp, r]) w.ledge(0x958d7e, u, 3.72, 0.2, 5.44, 4.1, -2.05)
  w.ledge(0x6c655d, ramp, 6.51, r - l, 0.12, 4.1, -2.05)
  for (const u of [l + 2.36, r - 2.36]) {
    w.face('flat', 0x17181b, u - 2.36, 1, 4.72, 5.46, -4.08)
    w.face('flat', washington && u > ramp ? 0x99352e : 0x284d82, u - 1.59, 6.21, 3.18, 0.42, 0.09)
    if (washington && u < ramp) w.face('flat', 0x656567, u - 2.23, 3.22, 4.46, 3, -0.39)
    if (!near) continue
    w.face('flat', 0xeae8d8, u - 0.81, 6.34, 1.62, 0.105, 0.107)
    w.ledge(0xf0ead8, u, 6.38, 1.2, 0.055, 0.12, -2.8)
    if (washington && u < ramp) {
      for (let i = 0; i < 16; i++) w.face('flat', 0x494747, u - 2.23, 3.45 + i * 0.17, 4.46, 0.04, -0.35)
      w.face('flat', 0x232427, u - 2.23, 4.32, 4.46, 0.71, -0.32)
    }
  }
  if (near) {
    const rate = washington ? l - 1.01 : r + 1
    w.face('flat', 0x224672, rate - 0.62, 4.42, 1.24, 1.75, 0.08)
    w.face('flat', 0xece8e2, rate - 0.53, 4.54, 1.06, 1.32, 0.1)
    for (let i = 0; i < 7; i++) w.face('flat', 0x686a73, rate - 0.44, 4.75 + i * 0.14, 0.86, 0.044, 0.12)
    for (const u of [l + 0.36, ramp + 0.32, r - 0.32]) w.b.post(0xddab43, ...w.pt(u, 3.12, -0.62), 1.21, 0.13)
  }
}

// Plaza planters, terraced walks and glazed pavilions above the deck.
// Keep the foliage out of the street tree pass and its ground colliders.
function garden(b: Batch, parts: Part[], near: boolean, walls: Wall[]) {
  const rand = random(237)
  const crown = (x: number, y: number, z: number, w: number, h: number, d: number) =>
    b.solid('crown', rand() < 0.5 ? 0x455d30 : 0x577039, x, y, z, w, h, d)
  for (const w of walls) {
    w.ledge(concrete, w.len / 2, 10.79, w.len, 0.69, 0.28, -0.14)
    if (near) w.ledge(0x645f53, w.len / 2, 11.55, w.len, 0.06, 0.06, -0.24)
    for (let u = 0.52; u < w.len; u += near ? 1.3 : 3.5) {
      if (near) w.ledge(0x645f53, u, 11.35, 0.038, 0.5, 0.038, -0.24)
      if (w !== walls[2] && u > 31 && u < 40) continue
      crown(...w.pt(u, 11.17 + rand() * 0.25, -0.47), near ? 1.9 : 4.1, 0.9 + rand() * 0.86, near ? 1.9 : 4.1)
    }
  }
  const block = (a: number, z: number, x: number, t: number, h: number, c: number, cap: number) => {
    const p = rect(a, z, x, t)
    shell(b, parts, p, deck, h, c, cap)
    return p
  }
  block(946, -267, 971.8, -241, 10.72, concrete, 0x728445)
  block(978.6, -267.8, 1012.2, -240.9, 11.22, concrete, 0xbcb395)
  for (const [a, v, c, t, top] of [
    [978, -285, 998.7, -267.9, 15.68],
    [978, -240.7, 998.7, -223.7, 15.68],
    [989, -266.97, 1007.95, -241.65, 15.96],
  ]) {
    const p = block(a, v, c, t, top, 0x43545b, 0xbcb7b0)
    for (let i = 0; i < 4; i++) {
      const w = new Wall(b, ...p[i], ...p[(i + 1) % 4])
      w.ledge(concrete, w.len / 2, top - 0.32, w.len, 0.66, 0.56, 0.12)
      if (near) for (let j = 0.15; j < w.len; j += 2.31) w.face('flat', 0xabaa9b, j, 10.48, 0.15, top - 10.53, 0.04)
    }
  }
  for (const z of [-281, -228]) {
    for (const x of [951, 966.6, 1005, 1013]) {
      b.post(0x584434, x, 10.46, z, 3.11, 0.27)
      crown(x, 14.65, z, 6.27, 4.6, 6.47)
    }
  }
}

export function davisGarage(b: Batch, lot: Building, near: boolean): Part[] | undefined {
  if (lot.id !== '0000237' || lot.p.length !== 6 || lot.p[0][0] !== 1019.92 || lot.p[0][1] !== -292.33) return
  const footprint: Point[] = [
    [east, north],
    [945.06, north],
    [945.39, -237.21],
    [west, -237.11],
    [west, south],
    [east, south],
  ]
  const parts: Part[] = [{ p: footprint, base: 6.45, top: deck }]
  roof(b, footprint, deck, 0xc6b9a3)
  const wall = (i: number) => new Wall(b, ...footprint[i], ...footprint[(i + 1) % footprint.length])
  const fronts = [wall(0), wall(4), wall(5)]
  side(fronts[0], near, 'Washington')
  side(fronts[1], near, 'Clay')
  side(fronts[2], near, 'Davis')
  for (const i of [1, 2, 3]) {
    const w = wall(i)
    w.face('flat', concrete, 0, 1, w.len, deck - 1)
  }
  const lower: Point[] = []
  for (const [x, z] of footprint) {
    lower.push([x, z])
    if (x === east && z === north)
      lower.push([970.56, north], [970.56, north + 4.1], [961.1, north + 4.1], [961.1, north])
    if (x === west && z === south)
      lower.push([961.1, south], [961.1, south - 4.1], [970.56, south - 4.1], [970.56, south])
  }
  parts.push({ p: lower, base: 1, top: 6.45 })
  for (const x of [961.1, 965.83, 970.56])
    for (const z of [north, south - 4.1]) parts.push({ p: rect(x - 0.1, z, x + 0.1, z + 4.1), base: 1, top: 6.45 })
  // The eastern Washington bay has a closed roller shutter.
  parts.push({ p: rect(965.93, north + 0.39, 970.46, north + 4.1), base: 1, top: 6.45 })
  garden(b, parts, near, fronts)
  return recordProfile(lot, parts)
}
