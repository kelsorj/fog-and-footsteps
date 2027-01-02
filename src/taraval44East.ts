import { type Batch, type Building, Wall } from './geometry'
import { bay, iron, ivory, paneled, panel, point, railing, roundel, shrub, windowPane, type Part } from './houseDetails'
import { block, stoop } from './surveyDetails'
import { balcony, garageArch, roomRoof, streetShell, turningSteps } from './rowHouse'
import { fanlights, meshFence, pairDrive, pairEntry, pairedRooms, quoins, type PairHouse } from './avenuePair'
import { driveway } from './forestView'
import { pickets } from './escondido'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  recess: number
  style: 'corner' | 'north' | 'south' | 'checker' | 'crosses' | 'open' | 'stone' | 'brick'
    | 'doors' | 'crest' | 'blocks' | 'frost' | 'turn' | 'planters' | 'porch' | 'red'
    | 'vermilion' | 'awning' | 'sage' | 'picket' | 'lemon' | 'columns' | 'ulloa'
}

// East side of 44th, Taraval to Ulloa. The central two-story pair faces an
// open court. Its inward stairs and landings sit outside the wall outlines.
const homes = new Map<string, Home>([
  ['0019180', { anchor: -8959.73, count: 10, edge: 8, outline: 'plain', style: 'corner', trim: 0xfaf6eb,
    paint: 0xe2ce9a, roof: 'flat', eave: 28.91, peak: 29.17, door: 5.69, garage: 2.82, cut: 2.94, reach: 2.81,
    enamel: 0xae8e65, span: 3.8, width: 1.34, recess: 0.64 }],
  ['0029561', { anchor: -8986.31, count: 12, edge: 0, outline: 'plain', style: 'north', trim: 0xf4f4ef,
    paint: 0xe3e2df, roof: 'flat', eave: 27.57, peak: 27.83, door: 0, garage: 0, cut: 0, reach: 3,
    enamel: 0xd8d8d8, span: 0, width: 1.34, recess: 0 }],
  ['0027786', { anchor: -8967.7, count: 12, edge: 6, outline: 'plain', style: 'south', trim: 0xf4f4ef,
    paint: 0xe5e3df, roof: 'flat', eave: 27.54, peak: 27.81, door: 0, garage: 0, cut: 0, reach: 3,
    enamel: 0xd8d8d8, span: 0, width: 1.34, recess: 0 }],
  ['0050464', { anchor: -8968.42, count: 4, edge: 2, outline: 'plain', style: 'checker', trim: 0x4c3a37,
    paint: 0xc2aa92, roof: 'gable', eave: 27.25, peak: 28.55, door: 5.57, garage: 1.76, cut: 1.25, reach: 5.35,
    enamel: 0x613d29, span: 2.37, width: 1.34, recess: 0.86 }],
  ['0079917', { anchor: -8970.31, count: 6, edge: 2, end: 5, outline: 'plain', style: 'crosses', trim: 0xf1f3f5,
    paint: 0xc6ced9, roof: 'hip', eave: 27.58, peak: 29.02, door: 5.64, garage: 1.96, cut: 1.86, reach: 5.45,
    enamel: 0xd5d0c0, span: 2.49, width: 1.34, recess: 0.83 }],
  ['0045109', { anchor: -8986.98, count: 4, edge: 0, outline: 'plain', style: 'open', trim: 0xf0f0ee,
    paint: 0xa1c276, roof: 'gable', eave: 28.12, peak: 29.51, door: 5.53, garage: 1.78, cut: 1.4, reach: 6.47,
    enamel: 0x7a8074, span: 2.64, width: 1.34, recess: 0.87 }],
  ['0052461', { anchor: -8975.77, count: 8, edge: 6, outline: 'plain', style: 'stone', trim: 0xf1e8db,
    paint: 0xe6d1c6, roof: 'hip', eave: 28.1, peak: 29.25, door: 5.62, garage: 1.91, cut: 1.94, reach: 6.32,
    enamel: 0xdcc9bc, span: 2.49, width: 1.34, recess: 0.95 }],
  ['0130855', { anchor: -8976.66, count: 4, edge: 2, outline: 'plain', style: 'brick', trim: 0x3f393a,
    paint: 0xbdbbb0, roof: 'hip', eave: 28.05, peak: 29.43, door: 5.55, garage: 1.89, cut: 1.76, reach: 6.31,
    enamel: 0xf0efea, span: 2.43, width: 1.34, recess: 1.03 }],
  ['0102363', { anchor: -8977.46, count: 8, edge: 6, outline: 'plain', style: 'doors', trim: 0xf3f5f1,
    paint: 0xd0d7e1, roof: 'gable', eave: 28.08, peak: 29.3, door: 5.6, garage: 1.94, cut: 1.73, reach: 6.39,
    enamel: 0x818997, span: 2.45, width: 1.34, recess: 0.98 }],
  ['0129718', { anchor: -8978.27, count: 4, edge: 2, outline: 'plain', style: 'crest', trim: 0x9f977b,
    paint: 0xc6c1a1, roof: 'gable', eave: 28.17, peak: 29.68, door: 5.99, garage: 1.99, cut: 1.7, reach: 6.6,
    enamel: 0xcbc3a9, span: 2.56, width: 1.34, recess: 0.87 }],
  ['0130054', { anchor: -8979.04, count: 4, edge: 2, outline: 'plain', style: 'blocks', trim: 0x6a372f,
    paint: 0xdfc6ac, roof: 'hip', eave: 28.13, peak: 29.45, door: 5.56, garage: 1.84, cut: 1.67, reach: 6.21,
    enamel: 0x833d2c, span: 2.36, width: 1.34, recess: 0.88 }],
  ['0113305', { anchor: -8981.74, count: 12, edge: 10, outline: 'plain', style: 'frost', trim: 0xf3f4ef,
    paint: 0xbecdda, roof: 'flat', eave: 27.61, peak: 28.02, door: 1.97, garage: 5.81, cut: 5.93, reach: 6.46,
    enamel: 0xe4eaf0, span: 2.48, width: 1.34, recess: 0.67 }],
  ['0153341', { anchor: -8982.46, count: 6, edge: 2, end: 5, outline: 'plain', style: 'turn', trim: 0x6587b7,
    paint: 0xcbb98b, roof: 'flat', eave: 27.64, peak: 28.1, door: 3.98, garage: 1.52, cut: 1.7, reach: 6.62,
    enamel: 0xf3f2ee, span: 2.51, width: 1.34, recess: 0 }],
  ['0111668', { anchor: -8986.1, count: 10, edge: 6, end: 9, outline: 'plain', style: 'planters', trim: 0x193043,
    paint: 0xebedea, roof: 'flat', eave: 26.08, peak: 26.49, door: 3.56, garage: 6.21, cut: 6.13, reach: 6.68,
    enamel: 0xf6f6f2, span: 2.59, width: 1.34, recess: 0.69 }],
  ['0109719', { anchor: -8978.37, count: 8, edge: 6, outline: 'plain', style: 'porch', trim: 0x302a34,
    paint: 0x5d696b, roof: 'hip', eave: 26.01, peak: 27.38, door: 3.64, garage: 1.5, cut: 1.52, reach: 6.5,
    enamel: 0x444e57, span: 2.62, width: 1.34, recess: 0.42 }],
  ['0112027', { anchor: -8987.84, count: 10, edge: 6, end: 9, outline: 'plain', style: 'red', trim: 0x802828,
    paint: 0x65616a, roof: 'gable', eave: 25.9, peak: 26.69, door: 3.75, garage: 5.99, cut: 5.94, reach: 6.6,
    enamel: 0x66646a, span: 2.53, width: 1.34, recess: 0.67 }],
  ['0106864', { anchor: -8979.98, count: 10, edge: 6, end: 9, outline: 'plain', style: 'vermilion', trim: 0xcd4036,
    paint: 0xebe8e5, roof: 'flat', eave: 25.83, peak: 26.33, door: 3.64, garage: 1.52, cut: 1.5, reach: 6.59,
    enamel: 0xf2f1ec, span: 2.54, width: 1.34, recess: 0.53 }],
  ['0110528', { anchor: -8989.37, count: 8, edge: 6, outline: 'plain', style: 'awning', trim: 0x383947,
    paint: 0xc1c6a8, roof: 'gable', eave: 25.68, peak: 26.17, door: 3.39, garage: 5.96, cut: 5.98, reach: 6.8,
    enamel: 0xebebe6, span: 2.62, width: 1.34, recess: 0.62 }],
  ['0121315', { anchor: -8981.54, count: 8, edge: 6, outline: 'plain', style: 'sage', trim: 0xf0ebe2,
    paint: 0xa7a894, roof: 'gable', eave: 25.53, peak: 26.24, door: 3.73, garage: 1.59, cut: 1.65, reach: 7.32,
    enamel: 0xd1ccbc, span: 2.63, width: 1.34, recess: 0.71 }],
  ['0111141', { anchor: -8990.91, count: 10, edge: 6, end: 9, outline: 'plain', style: 'picket', trim: 0x8a1e37,
    paint: 0x8b8971, roof: 'flat', eave: 25.69, peak: 26.26, door: 3.65, garage: 6.04, cut: 5.98, reach: 6.66,
    enamel: 0x86846e, span: 2.64, width: 1.34, recess: 0.78 }],
  ['0113370', { anchor: -8998.43, count: 10, edge: 0, end: 3, outline: 'plain', style: 'lemon', trim: 0xffdb1e,
    paint: 0x393338, roof: 'gable', eave: 25.79, peak: 27.11, door: 3.74, garage: 1.51, cut: 1.55, reach: 6.66,
    enamel: 0x2d2a30, span: 2.56, width: 1.34, recess: 0.55 }],
  ['0105658', { anchor: -8992.51, count: 10, edge: 6, end: 9, outline: 'plain', style: 'columns', trim: 0xa6bb61,
    paint: 0x5067a2, roof: 'hip', eave: 26.1, peak: 26.87, door: 3.6, garage: 5.99, cut: 5.95, reach: 6.67,
    enamel: 0xeae9e2, span: 2.63, width: 1.34, recess: 0.52 }],
  ['0101179', { anchor: -9000.12, count: 12, edge: 0, end: 3, outline: 'plain', style: 'ulloa', trim: 0xf5eee0,
    paint: 0xf0e2c8, roof: 'hip', eave: 26.12, peak: 26.52, door: 3.87, garage: 1.59, cut: 1.52, reach: 6.62,
    enamel: 0xf5f0e3, span: 2.58, width: 1.34, recess: 0 }],
])

export const taraval44EastSite = (id: string) => homes.has(id)

// Taraval faces a shared outdoor stair. Both flights run parallel to the
// sidewalk, outside the two galleries, and turn at the east landing.
function galleries(b: Batch, lot: Building, parts: Part[], near: boolean, access?: Access) {
  const side = new Wall(b, ...lot.p[4], ...lot.p[5])
  const lo = 23.81, hi = 26.36
  const east = 0.97, west = 6.45, radius = 0.79
  const left = east + radius, right = west - radius
  const deck = (x: number, width: number, v: number, depth: number, y: number) => {
    block(side, parts, x, width, v + depth / 2, depth, y - 0.14, y, 0x695748)
    if (access) access.colliders.push(access.walker.box(...side.pt(x, y - 0.07, v), width, 0.14, depth, side.yaw))
  }
  for (const level of [lo, hi]) {
    deck(side.len / 2, side.len, 0.68, 1.36, level)
    deck(level === lo ? east : west, 2 * radius, 2.54, 2.36, level)
  }
  const across = (x: number, a: number, c: number) => new Wall(b, ...point(side, x, a), ...point(side, x, c))
  portalSteps(across(left, 2.54, 1.36), lo, right - left, near, access, [0, 1.18], 0x674f40, undefined, true)
  portalSteps(across(right, 2.54, 3.72), hi, right - left, near, access, [0, 1.18], 0x674f40, lo, true)
  const eastWing = new Wall(b, ...lot.p[2], ...lot.p[3])
  const westWing = new Wall(b, ...lot.p[6], ...lot.p[7])
  if (!near) return
  for (const face of [westWing, eastWing])
    face.ledge(ivory, face.len / 2, hi + 2.57, face.len + 0.12, 0.17, 0.65, 0.28)
  const stone = b.at(...point(eastWing, 1.63, 0))
  paneled(eastWing, 1.63, 2.86, stone, 0xe7e0cb)
  driveway(eastWing, 1.63, 1.63, 2.18, 0xb6aea1, 2.92)
  for (const x of [east, west]) {
    side.ledge(iron, x, hi - 2.66, 0.11, 5.37, 0.11, 1.29)
    for (const level of [lo, hi]) {
      side.ledge(0x503e31, x, level + 1.08, 0.99, 2.16, 0.061, 0.059)
      windowPane(side, x === east ? 2.66 : 4.81, level + 0.87, 1.56, 1.19, 2, 0.052, ivory)
      for (const f of [eastWing, westWing]) {
        if (level === hi && x === east) {
          for (let j = 0.06; j < f.len; j += 0.16)
            f.ledge(0xc2ae94, j, hi + 1.27, 0.137, 2.52, 0.045, 0.026)
        }
        windowPane(f, x === east ? 1.76 : f.len - 1.73, level + 0.78, 2.47, 1.36, 3, 0.087, ivory)
      }
    }
  }
  for (const level of [lo, hi]) {
    const x = level === lo ? east : west
    railing(side, x, level, 1.58, 3.72)
    railing(side, side.len - x, level, 1.58, 1.36)
    railing(side, (left + right) / 2, level, right - left, 1.36)
    const outer = across(level === lo ? x - radius : x + radius, 1.36, 3.72)
    railing(outer, 1.18, level, 2.36, 0)
  }
  for (const x of [1.11, 2.32, 3.58, 4.87, 6.18, 7.36]) shrub(westWing, x, 0.68, 2.16)
}

function corner(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean, access?: Access) {
  galleries(b, lot, parts, near, access)
  const { paint, eave, peak } = h
  const w = streetShell(b, lot, parts, h, 0)
  roomRoof(w, parts, h, 'flat')
  const wing = bay(w, [[-1.75, -2.22], [-1.43, -0.3], [0.63, 0.69], [2.89, 0.69], [2.89, -0.07]],
    eave - 2.76, eave, 0xcbb491, parts)
  if (!near) return
  w.ledge(ivory, w.len / 2, peak - 0.11, w.len + 0.2, 0.15, 0.61, 0.27)
  for (const face of wing.slice(0, 3)) {
    for (let x = 0.04; x < face.len; x += 0.14)
      face.ledge(0xa7967a, x, eave - 1.37, 0.023, 2.74, 0.04, 0.01)
    windowPane(face, face.len / 2, eave - 1.87, face.len - 0.15, 1.53, 2, 0.056, ivory)
  }
  for (const [x, span] of [[2.71, 3.87], [5.96, 2.22]]) {
    const y = b.at(...point(w, x, 0))
    paneled(w, x, span, y, 0x9e815e, h.enamel, x < 4 ? 3 : 2)
    driveway(w, x, x, h.reach, 0xb4a697, span)
  }
  windowPane(w, 1.17, eave - 4.95, 1.41, 1.21, 2, 0.04, ivory)
  for (const bottom of [eave - 4.95, eave - 2.02])
    windowPane(w, 5.46, bottom, 2.46, 1.28, 3, 0.05, ivory)
}

function court(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { eave, paint, trim } = h
  const w = streetShell(b, lot, parts, h)
  const north = h.style === 'north'
  const side = north ? new Wall(b, ...lot.p[1], ...lot.p[2]) : new Wall(b, ...lot.p[5], ...lot.p[6])
  const u = north ? w.len + 0.98 : -0.98, level = eave - 2.93
  // The two inside walls return along the central walk. Keep the space
  // under each gallery open and let the player turn toward its door.
  const floor = lot.base + 0.58
  block(w, parts, w.len / 2, w.len + 1.18, 0.72, 7.17, eave, h.peak, trim)
  const platform = (depth: number, y: number, width: number, length: number, x: number) => {
    w.ledge(0x9b9081, x, y - 0.094, width, 0.188, length, depth)
    if (access) access.colliders.push(access.walker.box(...w.pt(x, y - 0.094, depth), width, 0.188, length, w.yaw))
  }
  platform(-5.73, level, 1.88, 1.68, u)
  platform(-0.87, floor, 1.89, 1.4, u)
  portalSteps(panel(w, u - 0.71, u + 0.71, -0.17), floor, 1.14, near, access, [0, 1.42], 0x815646)
  portalSteps(panel(w, u - 0.68, u + 0.68, -4.89), level, 3.32, near, access, [0, 1.36], 0x61584b, floor, true)
  if (north) driveway(w, w.len + 2.71, w.len + 2.71, 2.93, 0xb6a99b, 5.4)
  if (!near) return
  for (const face of [w, side])
    for (let i = 0; i < 29; i++) face.ledge(0xa9a8a3, face.len / 2, eave - 0.22 * i, face.len, 0.022, 0.047, 0.013)
  for (const y of [floor, level]) {
    windowPane(w, north ? w.len - 1.47 : 1.47, y + 0.77, 2.84, 1.42, 3, 0.06, trim)
    windowPane(w, north ? 1.25 : w.len - 1.25, y + 1.53, 1.18, 0.79, 2, 0.06, trim)
    windowPane(side, north ? 1.76 : side.len - 1.76, y + 0.77, 2.79, 1.42, 3, 0.06, trim)
    side.ledge(0x46423b, north ? 5.61 : side.len - 5.61, y + 1.11, 1.02, 2.22, 0.07, 0.073)
  }
  railing(w, u, level, 1.72, -6.48)
  for (let j = 1; j <= 3; j++)
    w.ledge(0x574f49, j * 2.12, floor - 0.21, 0.48, 0.17, 0.07, 0.054)
  if (!north) {
    shrub(w, 3.68, 0.92, 4.39)
    shrub(w, 4.67, 0.86, 3.1)
  }
}

function pair(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { style: s, eave, peak, paint, trim, door, garage, span } = h
  const flat = s === 'frost' || s === 'turn'
  const tile = s === 'crest' ? 0x68463b : s === 'crosses' ? 0x393c49 : 0x635f5b
  const { w, l, r } = pairedRooms(b, lot, parts, {
    ...h, project: s === 'frost' ? 'left' : 'right', frontHip: h.roof === 'hip',
  }, tile)
  if (!near) return
  const y = eave - 2.91, x = w.len / 4
  const checker = s === 'checker', crest = s === 'crest'
  if (s === 'stone') {
    for (const [start, end] of [[0, door - 0.76], [door + 0.76, w.len]])
      w.face('flat', 0xb69c8c, start, lot.base - 0.29, end - start, y - lot.base + 0.29, 0.023)
    for (let i = 0; i < 9; i++) {
      const row = lot.base + i * 0.328
      for (const [left, right] of [[0, door - 0.76], [door + 0.76, w.len]]) {
        w.ledge(0xd0bbaa, (left + right) / 2, row, right - left, 0.029, 0.04, 0.048)
        for (let x = left + (i % 2 ? 0.32 : 0.63); x < right; x += 0.72)
          w.ledge(0xd0bbaa, x, row + 0.16, 0.025, 0.32, 0.04, 0.048)
      }
    }
  }
  if (s === 'doors') {
    for (const [start, end] of [[0, door - 0.76], [door + 0.76, w.len]])
      w.face('brick', 0xa76b54, start, lot.base - 0.31, end - start, 0.78, 0.017)
  }
  const drive = checker || s === 'blocks' ? paint : h.enamel
  // The surveyed reach extends across the sidewalk. Trim both strips on
  // the same line and retain the original driveway angle.
  const reach = h.reach - 3
  const paving = { ...h, reach, cut: garage + (h.cut - garage) * reach / h.reach }
  const base = pairDrive(w, paving, drive, s === 'crosses' ? 3 : s === 'brick' || s === 'frost' ? 2 : 0,
    checker ? 0xc44940 : 0xb6ac9e, s === 'crosses' ? 3 : 2)
  if (checker) {
    garageArch(w, garage, span, base, paint, 0.23)
    // Alternate concrete flags with the red drive panels, following the grade.
    const rows = Math.max(1, Math.round(reach / 0.49))
    const flag = (col: number, row: number) => {
      const pt = w.pt(garage + (paving.cut - garage) * row / rows + col * 0.49, 0, row * reach / rows)
      pt[1] = b.at(pt[0], pt[2]) + 0.089
      return pt
    }
    for (let j = 0; j < rows; j++) for (let i = 0; i < 5; i++) {
      if ((i + j) % 2 === 0) continue
      const a = i - 2.5
      b.quad('flat', 0xc8b9a3, flag(a, j), flag(a, j + 1), flag(a + 1, j + 1), flag(a + 1, j))
    }
  }
  if (crest) fanlights(w, h, base, 2)
  if (s === 'doors') {
    w.ledge(iron, garage, base + 1.07, 0.035, 2.13, 0.045, 0.217)
    for (const d of [-1, 1]) {
      w.ledge(h.enamel, garage + d * 0.59, base + 1.11, 1.14, 2.19, 0.07, 0.17)
      windowPane(w, garage + d * 0.59, base + 1.46, 0.43, 0.43, 1, 0.216, ivory)
    }
  }
  pairEntry(w, paving, s === 'frost' || s === 'brick' ? 'bars' : s === 'open' || crest ? 'round' : 'cross',
    checker ? 0xa83a35 : 0xb8ad9d)
  if (!flat) garageArch(w, door, h.width, base, paint, 0.23)
  const light = s === 'crosses' || s === 'doors' || s === 'brick' || crest
  for (const f of [l, r]) {
    const right = f === r
    const juliet = !right && light
    const thin = right && ['crest', 'doors', 'open', 'blocks', 'frost'].includes(s) || !right && checker
    const size = thin ? 1.45 : right && checker || s === 'open' ? 2.65 : 2.12
    const bottom = y + (juliet ? 0.21 : 0.55)
    const frame = checker || s === 'blocks' || s === 'brick' ? trim : ivory
    windowPane(f, x, bottom, size, eave - bottom - 0.43, size > 2.5 || juliet ? 3 : 2, 0.06, frame)
    if (juliet) balcony(f, size + 0.23, bottom, s === 'crosses' ? ivory : iron, s === 'crosses')
    if (s === 'blocks' && !right || checker && right)
      f.ledge(trim, x, eave - 1.04, size, 0.079, 0.05, 0.142)
    if (right && s === 'blocks') quoins(f, y, paint)
    if (right && !flat)
      for (let i = 0.31; i < r.len; i += 0.78) r.ledge(paint, i, y - 0.082, 0.14, 0.19, 0.46, -0.19)
  }
  if (checker) {
    r.ledge(paint, r.len - 0.3, peak - 0.49, 0.58, 1.17, 0.45, -0.2)
    for (const j of [-1, 0, 1]) r.ledge(iron, x + j * 0.23, peak - 0.49 - Math.abs(j) * 0.09, 0.082, 0.082, 0.08, 0.06)
  }
  if (s === 'open') roundel(r, x, eave + 0.43, 0.19, 10, 0.055)
  if (crest) {
    r.ledge(iron, x, eave + 0.47, 0.41, 0.75, 0.057, 0.045)
    for (let j = 0; j < 7; j++) r.ledge(trim, x, eave + 0.17 + j * 0.1, 0.45, 0.034, 0.05, 0.089)
  }
  if (checker || s === 'crosses' || s === 'frost' || s === 'stone')
    shrub(w, w.len / 2, 1.27, s === 'crosses' ? 2.54 : 1.13)
}

// Two different returning flights. On Ulloa the low wall turns under the
// corner window. At midblock the upper stair screens the whole right room.
function turning(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { eave, paint, door, trim } = h
  const corner = h.style === 'ulloa', y = eave - 2.91
  const w = streetShell(b, lot, parts, h, 0)
  roomRoof(w, parts, h, h.roof, 0x565351)
  const reach = h.reach - 3
  const paving = { ...h, reach, cut: h.garage + (h.cut - h.garage) * reach / h.reach }
  turningSteps(w, paving, parts, y, true, 0x938b7e, near, access, false, 1.82, corner ? 0.79 : 1.43, undefined, corner)
  if (corner) {
    const run = Math.min(h.reach - 0.23, 3.6)
    meshFence(panel(w, 3.16, w.len - 1.66, run), parts, near, 0x756960)
    w.ledge(iron, w.len - 0.08, lot.base + 0.52, 0.06, 1.14, 0.06, run)
    meshFence(new Wall(b, ...point(w, w.len, run), ...point(w, w.len, 0)), parts, near, 0x756960)
  }
  if (!near) return
  pairDrive(w, paving, h.enamel, corner ? 3 : 0)
  w.ledge(corner ? ivory : trim, door, y + 1.09, 1.02, 2.18, 0.064, 0.064)
  w.ledge(ivory, door, y + 1.09, 0.89, 2.07, 0.039, 0.114)
  if (corner) {
    for (const dy of [0.5, 1.38]) {
      for (const dx of [-0.21, 0.21])
        w.face('flat', 0xd6cebe, door + dx - 0.14, y + dy - 0.28, 0.28, 0.56, 0.136)
    }
    w.ledge(0x6e6254, door + 0.34, y + 0.96, 0.05, 0.09, 0.05, 0.145)
  }
  w.ledge(paint, door, y + 2.56, 1.83, 0.17, 1.21, 0.58)
  if (!corner) {
    const from = w.len - 0.77
    for (const u of [from - 0.66, from + 0.66]) {
      b.rod(trim, w.pt(u, y - 0.52, 1.82), w.pt(u, lot.base + 0.91, 4.31), 0.113)
      for (let i = 0; i <= 12; i++)
        w.ledge(trim, u, y - 0.96 + i * (lot.base + 1.43 - y) / 12, 0.048, 0.89, 0.049, 1.82 + i * 2.49 / 12)
    }
    b.rod(trim, w.pt(door + 0.67, y + 0.91, 1.91), w.pt(from - 0.67, y - 0.52, 1.91), 0.073)
    w.ledge(trim, w.len / 2, h.peak, w.len, 0.12, 0.14, 0.056)
    windowPane(w, 1.56, y + 0.45, 2.19, 1.68, 3, 0.062, ivory)
    w.ledge(trim, 1.56, y + 0.36, 2.47, 0.12, 0.29, 0.136)
    w.ledge(trim, h.garage, lot.base + 2.21, 2.69, 0.13, 0.11, 0.104)
  } else {
    const side = new Wall(b, ...lot.p[3], ...lot.p[4])
    windowPane(side, 1.33, y + 0.28, 2.29, 1.96, 2, 0.058, ivory)
    windowPane(side, 6.68, y + 1.04, 0.87, 1.12, 1, 0.058, ivory)
    w.ledge(0x5e83a0, w.len - 1.55, y + 0.43, 2.26, 0.33, 0.35, 0.17)
    for (const x of [3.24, 3.73, 4.22]) w.ledge(0x868077, x, lot.base + 1.64, 0.26, 0.38, 0.21, 0.09)
    shrub(w, w.len - 0.31, 5.18, 0.76)
  }
  windowPane(w, w.len - 1.55, y + 0.62, 2.38, 1.72, 3, 0.066, ivory)
}

function cottage(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { eave, peak, door, garage, trim, style: s, paint, recess } = h
  const w = streetShell(b, lot, parts, h), y = eave - 2.91
  const half = w.len / 2, left = garage > half
  const x = left ? 1.42 : w.len - 1.47
  const back = panel(w, 0, w.len, -recess)
  const brick = s === 'columns', gable = h.roof === 'gable', flat = h.roof === 'flat'
  const tile = s === 'red' ? 0x723e34 : s === 'awning' ? 0xb9523b : s === 'porch' ? 0x3f4346 : 0x555351
  if (flat || gable) {
    const mainLeft = flat ? left : s === 'red' || s === 'sage'
    const offset = mainLeft ? 0.81 : -0.81
    const main = mainLeft ? panel(w, 0, half + offset, 0) : panel(w, half + offset, w.len, 0)
    const other = mainLeft ? panel(w, half + offset, w.len, 0) : panel(w, 0, half + offset, 0)
    roomRoof(main, parts, h, h.roof, tile)
    roomRoof(other, parts, h, flat ? 'flat' : 'slope', tile, eave + (flat ? 0.08 : 0.45))
    if (gable && s !== 'lemon') roundel(main, main.len / 2, eave + 0.21, 0.13, 10, 0.056)
  } else roomRoof(w, parts, h, 'hip', tile)
  const portico = s === 'porch' || s === 'lemon'
  if (portico) {
    const face = panel(w, door - 0.97, door + 0.97, 0.49)
    const beam = y + 2.44
    block(w, parts, door, 1.94, 0.5, 1.5, beam - 0.16, beam, paint)
    roomRoof(face, parts, { ...h, eave: beam }, 'gable', tile, beam + 0.61, 1.61)
  } else block(w, parts, door, 1.65, 0.46, 1.34, eave - 0.34, eave, paint)
  stoop(back, door, h.width, y, 2.24, near, access, brick ? 0x834837 : 0x9d948a)
  if (s === 'picket' || s === 'sage' || s === 'lemon') {
    const start = left ? 0.06 : door + 0.91, end = left ? door - 0.91 : w.len - 0.06
    const fenceAt = Math.min(h.reach - 0.26, 3.6)
    pickets(panel(w, start, end, fenceAt), parts, near, s === 'sage' ? 0xa87a54 : ivory)
    if (s === 'picket' || s === 'lemon')
      pickets(new Wall(b, ...point(w, end, fenceAt), ...point(w, end, 1.57)), parts, near)
  }
  if (!near) return
  // The surveyed reach extends across the sidewalk. Trim both strips on
  // the same line and retain the original driveway angle.
  const reach = h.reach - 3
  const paving = { ...h, reach, cut: garage + (h.cut - garage) * reach / h.reach }
  driveway(back, door, door, reach + recess, 0xb7ab9d, h.width)
  const same = s === 'red' || s === 'lemon' || s === 'picket' || s === 'porch'
  pairDrive(w, paving, brick ? paint : h.enamel, s === 'planters' || s === 'red' || s === 'awning' ? 3 : 0, 0xb8afa0, s === 'red' ? 3 : 2)
  const frame = s === 'red' ? 0x762623 : ivory
  const width = s === 'awning' ? 1.88 : 2.35
  windowPane(w, x, y + 0.36, width, 1.97, s === 'picket' ? 2 : 3, 0.064, frame)
  if (s === 'sage' || brick || s === 'red' || s === 'picket' || s === 'planters')
    w.ledge(frame, x, y + (s === 'sage' ? 1.08 : 1.78), width, 0.062, 0.06, 0.147)
  back.ledge(same ? paint : ivory, door, y + 1.09, 1.17, 2.18, 0.062, 0.051)
  back.ledge(trim, door, y + 1.06, 1, 2.11, 0.075, 0.101)
  back.ledge(0xb2986a, door + 0.39, y + 1.09, 0.06, 0.16, 0.095, 0.168)
  if (s === 'lemon') w.ledge(trim, (half + w.len - 0.81) / 2, peak - 0.68, 0.12, 0.56, 0.084, 0.039)
  if (s === 'porch') {
    for (const offset of [-0.22, 0.22]) for (const lift of [0.49, 1.31])
      windowPane(back, door + offset, y + lift - 0.33, 0.34, 0.69, 1, 0.144, ivory)
    roundel(back, door, y + 1.89, 0.151, 10, 0.187)
  }
  if (s === 'sage') {
    for (const d of [-0.22, 0.22]) windowPane(back, door + d, y + 1.12, 0.42, 1.03, 1, 0.14, ivory)
  }
  if (s === 'awning') {
    w.ledge(trim, x, eave - 0.27, 2.22, 0.39, 0.69, 0.34)
    w.ledge(trim, door, eave - 0.27, 1.46, 0.39, 0.69, 0.34)
  }
  if (brick) {
    w.face('brick', 0xad6a53, 0, lot.base - 0.2, 2.84, y - lot.base + 0.46, 0.067)
    for (const d of [-0.79, 0.79]) w.ledge(ivory, door + d, y + 1.27, 0.12, 2.56, 0.12, 0.36)
  }
  if (s === 'planters' || s === 'porch' || s === 'picket') {
    for (const sign of [-1, 1]) {
      const u = door + 0.81 * sign
      back.ledge(paint, u, y - 0.61, 0.23, 2.12, 1.44, 0.69)
      if (s === 'planters') back.ledge(0x95573a, u, y + 0.62, 0.32, 0.37, 0.32, 1.22)
    }
  } else {
    for (const u of [door - 0.69, door + 0.69]) {
      b.rod(iron, back.pt(u, y + 0.93, 1.1), back.pt(u, lot.base + 0.91, 3.34), 0.05)
      for (let j = 0; j <= 3; j++)
        back.ledge(iron, u, y + 0.44 - (y - lot.base) * j / 3, 0.043, 0.96, 0.04, 1.1 + 2.24 * j / 3)
    }
  }
  if (s === 'lemon' || s === 'red' || s === 'vermilion') shrub(w, x, 1.36, 1.96)
}

export function taraval44East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const h = homes.get(lot.id)
  if (!h || lot.p.length !== h.count || lot.p[0][0] !== h.anchor) return
  const parts: Part[] = []
  if (h.style === 'corner') corner(b, lot, parts, h, near, access)
  else if (h.style === 'north' || h.style === 'south') court(b, lot, parts, h, near, access)
  else if (h.style === 'turn' || h.style === 'ulloa') turning(b, lot, parts, h, near, access)
  else if (['planters', 'porch', 'red', 'vermilion', 'awning', 'sage', 'picket', 'lemon', 'columns'].includes(h.style))
    cottage(b, lot, parts, h, near, access)
  else pair(b, lot, parts, h, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
