import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { iron, ivory, palm, panel, point, roundel, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import { block, projection, sign } from './surveyDetails'
import { avenueSteps, balcony, roomRoof } from './rowHouse'
import { pairDrive } from './avenuePair'
import type { Access } from './portalSteps'
import { panes } from './vicenteEast'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, [number, number, number, number, number, number, number, number]>([
  // Anchor, front edge, eave, peak, landing depth, garage, curb cut, road distance.
  ['0143307', [-8862.1, 2, 26.49, 27.58, 3.89, 2.48, 2.92, 8.54]],
  ['0143960', [-8870.45, 4, 26.65, 28.02, 3.945, 2.4, 1.91, 8.42]],
  ['0143139', [-8871.17, 4, 26.83, 27.16, 3.847, 2.39, 2.38, 8.45]],
  ['0137855', [-8871.98, 4, 26.72, 27.88, 0.887, 2.48, 3.22, 8.09]],
])

function home(b: Batch, lot: Building, parts: Part[], near: boolean, access?: Access) {
  const row = homes.get(lot.id)
  if (!row || lot.p.length !== 6 || row[0] !== lot.p[0][0]) return false
  const [, edge, eave, peak, depth, garage, cut, distance] = row
  const corner = edge === 2, pointed = lot.id === '0143960', blue = lot.id === '0143139'
  const white = lot.id === '0137855'
  const paint = corner ? 0x6f7c7a : blue ? 0xbad1e2 : pointed ? 0xe4d4b9 : 0xeeeae4
  const trim = pointed ? 0x223761 : blue ? 0x8dabc5 : white ? 0xaca394 : 0xe5dbc8
  const w = new Wall(b, ...lot.p[edge], ...lot.p[edge + 1])
  const floor = eave - 3.08, reach = distance - 2.31
  const h = { anchor: row[0], edge, count: 6, outline: 'plain' as const, paint, eave, peak,
    width: 1.02, door: -0.51, garage, cut, span: 2.46, enamel: trim, reach,
    roof: corner ? 'hip' as const : blue ? 'flat' as const : pointed ? 'gable' as const : 'slope' as const }
  shell(b, parts, lot.p, lot.base - 1.06, eave, paint)
  const entry = panel(w, 0, w.len, -depth)
  if (white) block(w, parts, -0.52, 1.06, -depth, 0.44, lot.base - 0.83, eave, paint)
  avenueSteps(entry, h, floor, 3.67, depth, near, access, -1, blue ? 0x974f45 : 0x807674)
  const span = blue ? 4.86 : white ? 2.56 : 4.53
  const room = projection(w, parts, span / 2, span, floor + 0.09, eave, paint)
  const roof = panel(w, 0, w.len, 0.59)
  roomRoof(pointed ? room : roof, parts, h, h.roof, pointed ? trim : 0x655d51)
  const chimney = w.len - (corner ? 0.75 : 0.68)
  const top = white ? 28.49 : blue ? 28.15 : pointed ? 28.28 : 27.98
  block(w, parts, chimney, 1.13, 0.12, 1.83, floor, top, paint)
  w.ledge(trim, chimney, top, 1.32, 0.128, 1.81, -0.67)
  if (white) {
    block(w, parts, 4.45, 3.73, 0.68, 0.74, floor, floor + 0.12, trim)
    w.ledge(0x73695d, 4.45, eave, 3.81, 0.14, 1.08, 0.46)
  }
  if (!near) return true
  if (!corner) {
    for (const x of [0.39, 0.77]) {
      const center = b.at(...point(w, x, 0)) + 1.43
      for (const side of [1, -1]) for (const j of [1, -1])
        b.rod(0x313d52, w.pt(x, center + side * 0.12, 0.07), w.pt(x + j * 0.12, center, 0.07), 0.067)
    }
  }
  const y = pairDrive(w, h, corner ? 0x58635f : pointed ? 0xe6ddce : blue ? paint : trim, pointed ? 4 : 0, blue ? 0xaf7262 : 0xb6ac9c)
  if (white) {
    for (const s of [-1, 1]) windowPane(w, garage + s * 0.61, y + 1.51, 1.08, 0.61, 2, 0.16, trim)
    const gallery = panel(w, 2.59, 6.41, 0.14)
    balcony(gallery, 3.67, floor + 0.15, 0x958573, true)
    for (const x of [2.74, 6.23]) w.ledge(ivory, x, floor + 1.51, 0.11, 3.01, 0.11, 0.74)
    panes(w, 3.58, floor + 0.18, 0.92, 2.42, 2, 4)
    shrub(w, 5.33, 0.36, 2.5)
  } else if (corner) {
    for (const s of [-1, 1]) w.ledge(trim, garage + s * 0.65, y + 1.1, 0.073, 2.29, 0.054, 0.17)
    balcony(room, 3.29, floor + 0.24, ivory, false)
  } else if (pointed) {
    roundel(room, span / 2, eave + 0.58, 0.23, 14, 0.101)
    room.ledge(trim, span / 2, eave, span + 0.07, 0.095, 0.19, 0.08)
    for (const x of [0.73, 1.38, 3.16, 3.81]) room.ledge(paint, x, floor + 0.39, 0.12, 0.24, 0.34, 0.13)
  } else {
    windowPane(room, 3.79, floor + 0.19, 0.94, 2.08, 2, 0.05, trim)
    balcony(panel(room, 2.85, 4.78, 0.05), 1.88, floor + 0.18, trim, false)
  }
  if (!blue) b.post(iron, ...w.pt(chimney, top + 0.01, -0.61), 0.34, 0.13)
  windowPane(room, blue ? 1.22 : span / 2, floor + (corner ? 0.41 : 0.78),
    blue || white ? 1.71 : 2.64, corner ? 2.18 : 1.71, blue || white ? 2 : 3, 0.067, ivory)
  return true
}

// These backyard outbuildings sit beyond the campus boundary. Their
// upper survey returns place both roofs below the classroom eaves.
const rear = new Map([['0167118', 21.45], ['0175722', 19.34]])
const campus = new Map<string, [number, number]>([
  ['0167118', [-8898.6, 4]], ['0175722', [-8916.36, 4]],
  ['0017329', [-8887.38, 16]], ['0001609', [-8899.5, 40]], ['0166736', [-8870.5, 4]],
  ['0176060', [-8877.21, 6]], ['0176062', [-8877.59, 6]],
  ['0176241', [-8882.98, 4]], ['0172665', [-8877.62, 4]],
])

const metal = 0x777974, stucco = 0xd7d3bf, fascia = 0x585c55, brick = 0x985445

// Fence posts follow the grade along 44th. Split the collider at each
// panel so a player cannot pass under the low end on the sloping yard.
function screen(b: Batch, parts: Part[], a: Point, z: Point, near: boolean, wall = false, height = 2.31) {
  const w = new Wall(b, ...a, ...z), n = Math.ceil(w.len / 3.17), step = w.len / n
  for (let j = 0; j < n; j++) {
    const x = (j + 0.5) * step, base = b.at(...point(w, x, 0))
    if (wall) {
      block(w, parts, x, step, 0.07, 0.19, base - 0.47, base + height, stucco, brick)
      w.ledge(brick, x, base + height, step, 0.11, 0.25, 0)
      continue
    }
    parts.push(volume(w, x, 0, step, 0.088, base - 0.4, base + height))
    for (const offset of [0.08, height]) w.ledge(metal, x, base + offset, step, 0.061, 0.056, 0)
    b.post(metal, ...w.pt(x - step / 2, base - 0.21, 0), height + 0.29, 0.051)
    if (!near) continue
    const pitch = step / 12
    for (let i = -9; i < 12; i++) {
      const start = Math.max(i, 0), end = Math.min(12, i + 10)
      for (const s of [-1, 1]) {
        const at = (k: number) => w.pt(x + (k - 6) * pitch, base + height / 2 + s * (k - i - 5) * (height - 0.08) / 10, 0)
        b.rod(metal, at(start), at(end), 0.012)
      }
    }
  }
  return w
}

// The service yard and the pedestrian approach are already omitted from
// the building layer. Anchor their boundaries to the two classroom wings.
function north(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const w = new Wall(b, ...lot.p[0], ...lot.p[1])
  shell(b, parts, lot.p, lot.base - 0.93, 24.45, stucco)
  roomRoof(w, parts, { paint: stucco, eave: 24.45, peak: 25.82 }, 'slope', 0x8c8e88, 25.82, 9.51)
  block(w, parts, 10.42, 20.51, 1.44, 1.51, 23.69, 23.85, fascia)
  const gateLeft: Point = [-8863.91, 2812.19], gateRight: Point = [-8862.9, 2803.13]
  screen(b, parts, [-8866.38, 2835.08], gateLeft, near)
  const gate = screen(b, parts, gateLeft, gateRight, near, false, 2.18)
  screen(b, parts, gateRight, [-8862.59, 2800.18], near)
  const back = new Wall(b, -8862.59, 2800.18, -8885.03, 2797.85)
  block(back, parts, back.len / 2, back.len, 0.12, 0.22, 19.93, 23.31, brick)
  if (!near) return
  for (let i = 1; i < 20; i++) back.ledge(0xd0a490, back.len / 2, 20.97 + i * 0.115, back.len, 0.013, 0.05, 0.138)
  for (let i = 0; i < 5; i++) {
    const x = 2.16 + i * 4.06
    panes(w, x, 21.37, 3.74, 2.19, 5, 3, metal)
    b.post(metal, ...w.pt(x - 1.94, 19.86, 1.26), 3.86, 0.054)
  }
  w.ledge(stucco, 10.24, 20.57, 19.94, 0.31, 1.91, 0.91)
  for (const h of [21.26, 21.65])
    b.rod(metal, w.pt(1.12, h - 0.46, 1.91), w.pt(15.68, h + 0.37, 1.91), 0.066)
  for (const i of [0, 1]) b.rod(metal, gate.pt(0, 21.21 + i * 1.72, 0.08), gate.pt(gate.len, 22.93 - i * 1.72, 0.08), 0.067)
}

function school(b: Batch, lot: Building, parts: Part[], near: boolean, owned: MeshLambertMaterial[]) {
  const edge = (i: number) => new Wall(b, ...lot.p[i], ...lot.p[(i + 1) % lot.p.length])
  const long = edge(34), entry = edge(26)
  shell(b, parts, lot.p, lot.base - 0.94, 23.71, stucco, 0x969890)
  block(long, parts, long.len / 2, long.len, 0.59, 10.89, 23.69, 24.14, stucco, fascia)
  roomRoof(long, parts, { paint: stucco, eave: 24.14, peak: 24.92 }, 'slope', 0x989b96, 24.92, 12)
  block(entry, parts, entry.len / 2, entry.len + 0.72, 0.71, 12.09, 23.7, 24.11, stucco, fascia)
  const yard: Point = [-8870.5, 2901.46], walk: Point = [-8871.08, 2906.24]
  const south: Point = [-8871.54, 2910.28], corner: Point = [-8875.66, 2947.28]
  screen(b, parts, [-8869.63, 2894.75], [-8866.38, 2835.08], near)
  screen(b, parts, walk, yard, near)
  const gate = screen(b, parts, south, walk, near)
  screen(b, parts, [-8871.99, 2914.4], south, near)
  screen(b, parts, [-8874.54, 2937.36], [-8871.99, 2914.4], near, true, 1.47)
  screen(b, parts, [-8874.94, 2941.02], [-8874.54, 2937.36], near, false, 1.32)
  screen(b, parts, corner, [-8874.94, 2941.02], near, true, 1.29)
  screen(b, parts, [-8892.9, 2945.49], corner, near, true, 1.29)
  const shed = new Wall(b, -8869.14, 2843.11, -8868.79, 2839.87)
  block(shed, parts, shed.len / 2, shed.len, 0, 2.47, 19.83, 22.24, 0x858b78)
  roomRoof(shed, parts, { paint: 0x858b78, eave: 22.24, peak: 22.86 }, 'gable', fascia, 22.86, 2.52)
  if (!near) return
  shed.ledge(ivory, shed.len / 2, 22.41, 0.36, 0.17, 0.07)
  for (let i = 0; i < 6; i++) {
    const x = long.len * (i + 0.5) / 6
    panes(long, x, 20.96, 8.21, 2.44, 8, 3, 0xb2b2a7)
    long.ledge(fascia, x, 23.75, long.len / 6, 0.12, 1.21, 0.49)
    if (i % 2 === 0) panes(long, x + 3.23, 20.24, 1.15, 2.6, 2, 2, fascia)
  }
  for (const k of [9, 15, 19, 21, 29]) {
    const f = edge(k)
    panes(f, f.len / 2, 20.86, f.len - 0.59, 2.66, Math.ceil(f.len), 3, 0xbcbbae)
    f.ledge(fascia, f.len / 2, 23.71, f.len + 0.47, 0.16, 1.01, 0.37)
  }
  panes(entry, 5.03, 20.23, 2.07, 2.93, 2, 2, fascia)
  for (const x of [1.94, 7.64]) panes(entry, x, 21.23, 1.92, 1.61, 3, 2, metal)
  const mid = gate.len / 2
  gate.ledge(stucco, mid, 21.61, 3.49, 0.62, 0.061, 0.097)
  sign(gate, owned, 'NORIEGA', '#32493d', mid, 21.62, 1.31, 0.27, 0.14)
  sign(gate, owned, 'CHILD DEVELOPMENT CENTER', '#32493d', mid, 21.36, 3.32, 0.23, 0.14)
  palm(gate, 6.64, -1.04, 7.11, 0.98)
  b.post(0xaeafa9, ...gate.pt(8.91, 19.8, -4.78), 10.76, 0.072)
  for (const x of [-3.29, -2.32, -1.19, 4.71, 5.56]) shrub(gate, x, -0.83, 0.84)
}

function tower(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const { p } = lot, base = lot.base, roof = base + 2.61
  const x = (p[0][0] + p[3][0]) / 2, z = (p[0][1] + p[3][1]) / 2
  for (let i = 0; i < p.length; i++) {
    const w = new Wall(b, ...p[i], ...p[(i + 1) % p.length])
    b.triangle('flat', 0x35595b, w.pt(w.len, roof, 0), w.pt(0, roof, 0), [x, roof + 0.93, z])
    b.rod(0xe2d3a8, w.pt(0, roof, 0), [x, roof + 0.93, z], 0.08)
    b.post(fascia, ...w.pt(0, base - 0.23, 0), 2.86, 0.064)
    if (near) {
      w.ledge(0x375346, w.len / 2, base + 1.59, w.len, 0.07, 0.091)
      for (let j = 1; j < 6; j++) w.ledge(fascia, j * w.len / 6, base + 1.19, 0.046, 0.76, 0.048)
    }
  }
  shell(b, parts, p, base + 0.74, base + 0.87, fascia)
  parts.push({ p, base: base - 0.42, top: roof + 0.93 })
}

export const moraga44WestSite = (id: string) => homes.has(id) || campus.has(id)

export function moraga44West(b: Batch, lot: Building, near: boolean, access?: Access, owned: MeshLambertMaterial[] = []) {
  const parts: Part[] = []
  if (!home(b, lot, parts, near, access)) {
    const shape = campus.get(lot.id)
    if (!shape || lot.p.length !== shape[1] || lot.p[0][0] !== shape[0]) return
    if (lot.id === '0017329') north(b, lot, parts, near)
    else if (lot.id === '0001609') school(b, lot, parts, near, owned)
    else if (lot.id === '0176060' || lot.id === '0176062') tower(b, lot, parts, near)
    else if (lot.id === '0166736') {
      const w = new Wall(b, ...lot.p[0], ...lot.p[1])
      shell(b, parts, lot.p, 19.7, 23.6, 0xc3bea4, fascia)
      w.ledge(fascia, w.len / 2, 23.57, w.len + 0.14, 0.11, 0.23)
      if (near) {
        w.ledge(0x384b49, 4.43, 21.37, 2.58, 2.44, 0.1, 0.064)
        for (const side of [-1, 1]) {
          const x = 4.43 + side * 0.58
          w.ledge(ivory, x, 21.37, 1.15, 2.16, 0.05, 0.15)
          w.ledge(0xa69282, x, 21.64, 0.99, 1.46, 0.04, 0.19)
          w.ledge(0x998677, x, 20.57, 0.99, 0.42, 0.04, 0.19)
        }
      }
    } else shell(b, parts, lot.p, lot.base - 0.36, rear.get(lot.id) ?? 23.39, 0xab9c84, fascia)
  }
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
