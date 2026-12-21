import { type Batch, type Building, Wall } from './geometry'
import { arch, garage, hip, iron, ivory, panel, point, railing, ridge, shell, shrub, slate, volume, windowPane, type Part } from './houseDetails'
import { paving } from './houseFronts'
import { entry } from './judahShops'
import type { Access } from './portalSteps'
import { block, gate, stoop } from './surveyDetails'
import { recordProfile } from './surveyLevels'

// Forest View Drive, from Sloat south. The short street-facing edges include
// returns on projecting bays. Measure across the full rear wall instead.
// Eave and high point in local elevation meters, followed by the two ends of
// the driveway (along the wall) and the setback to the walk.
type House = [
  x: number, vertices: number, edge: number, eave: number, high: number,
  garage: number, curb: number, yard: number, stucco: number, tile: number, door: number,
  style: 'pediment' | 'arch' | 'gable' | 'split' | 'pair' | 'twin' | 'chimney' | 'gambrel' | 'offset' | 'bow',
  access: 'stairs' | 'gate' | 'entry' | 'round',
]
const houses = new Map<string, House>([
  ['0069784', [-7472.54, 7, 5, 52.2, 53.6, 3.08, 3.31, 5.08, 0xd2aa86, 0x853c3c, 0xad8a74, 'pediment', 'stairs']],
  ['0064363', [-7473.26, 6, 2, 52.15, 52.9, 3.42, 3.54, 4.79, 0xc4aea0, 0x954b3c, 0x332924, 'arch', 'stairs']],
  ['0065776', [-7473.97, 6, 2, 51.99, 53.1, 3.4, 3.43, 4.9, 0xaeaa94, 0x766e5b, 0x958775, 'gable', 'entry']],
  ['0062321', [-7474.78, 6, 2, 51.86, 53.3, 2.5, 2.15, 4.55, 0xe9dcc0, 0x373948, 0xcebda3, 'bow', 'stairs']],
  ['0070262', [-7475.63, 7, 2, 51.79, 53.2, 3.1, 3.89, 5.14, 0xe4d7bd, 0x766e64, 0x9e584a, 'pediment', 'stairs']],
  ['0071855', [-7476.45, 6, 2, 51.69, 52.8, 3.72, 3.39, 4.82, 0xad7e60, 0x8b4c37, 0xe4e2d7, 'offset', 'entry']],
  ['0062854', [-7477.19, 6, 3, 51.51, 53, 3.04, 3.25, 4.79, 0xa59788, 0x814939, 0x9d8478, 'pediment', 'entry']],
  ['0064907', [-7478.08, 7, 3, 51.39, 52, 3.09, 3.36, 4.54, 0xbce0db, 0x515257, 0xa4c7bc, 'pair', 'gate']],
  ['0071316', [-7477.99, 6, 1, 51.29, 51.85, 2.94, 1.79, 4.95, 0xe3bd78, 0xae4932, 0xb7885b, 'split', 'entry']],
  ['0069273', [-7479.59, 6, 3, 51.22, 52.9, 3.08, 3.59, 5, 0xe6ac97, 0x794334, 0xb88a75, 'twin', 'gate']],
  ['0058052', [-7480.37, 4, 2, 51.08, 51.7, 2.78, 2.84, 4.84, 0x66666e, 0x4c4643, 0xb6afa2, 'chimney', 'stairs']],
  ['0073783', [-7481.15, 8, 3, 51.1, 51.78, 3, 2.97, 4.55, 0xccad88, 0x9f432f, 0xcac1b2, 'gambrel', 'stairs']],
  ['0064977', [-7481.94, 6, 2, 50.86, 51.47, 4.52, 3.89, 4.5, 0xb4a598, 0x965841, 0x30282a, 'offset', 'stairs']],
  ['0064665', [-7482.75, 7, 3, 50.84, 52.2, 3.14, 2.77, 4.72, 0xd98c74, 0x8e5541, 0x843f34, 'pediment', 'round']],
  ['0057994', [-7483.42, 5, 3, 50.73, 51.6, 3.15, 3.29, 4.54, 0xe8dfc7, 0xb14d32, 0xb7a68c, 'gable', 'round']],
  ['0065249', [-7484.25, 4, 2, 50.66, 52.2, 3.2, 3.26, 5, 0x958678, 0x804737, 0x413737, 'pediment', 'entry']],
  ['0073025', [-7485.09, 7, 2, 50.89, 52.1, 3.19, 3.72, 4.65, 0xdab995, 0x635750, 0x9c7960, 'pediment', 'stairs']],
  ['0063486', [-7485.89, 4, 2, 50.73, 52.1, 2.76, 3.33, 4.5, 0xf6f3e8, 0x53545b, 0xaa5d33, 'bow', 'gate']],
  ['0062468', [-7486.68, 6, 2, 50.58, 51.3, 3.44, 3.62, 4.78, 0xc8b3a4, 0x984032, 0x2d1e1e, 'arch', 'stairs']],
  ['0062961', [-7487.43, 4, 2, 50.24, 51.5, 3.69, 3.86, 4.59, 0xe2d6c5, 0x3a3d48, 0xdfd8cb, 'offset', 'entry']],
  ['0066085', [-7488.23, 4, 2, 50.23, 51.5, 3.03, 2.58, 5.06, 0x9d9fa5, 0x515155, 0xb6b4b2, 'pediment', 'stairs']],
  ['0065204', [-7488.12, 6, 1, 50.04, 51.7, 3.16, 3.18, 5.12, 0x8a7a6c, 0x564b42, 0xd8c9b5, 'pediment', 'round']],
])

export function forestSite(id: string) {
  return houses.has(id) || id === '0024274' || id === '0044002'
}

export function driveway(w: Wall, garage: number, cut: number, depth: number, color: number, width = 2.68) {
  const at = (t: number, side: number) => {
    const pt = w.pt(garage + t * (cut - garage) + side * width / 2, 0, t * depth)
    pt[1] = w.b.at(pt[0], pt[2]) + 0.068
    return pt
  }
  for (let i = 0; i < 6; i++) {
    const t = i / 6, next = (i + 1) / 6
    w.b.quad('flat', color, at(t, -1), at(next, -1), at(next, 1), at(t, 1))
  }
}

function staircase(w: Wall, u: number, y: number, near: boolean, access?: Access) {
  const wall = panel(w, u - 0.62, u + 0.62, -5.1)
  wall.face('flat', 0x543727, 0.12, y, 1, 2.12, 0.05)
  windowPane(wall, 0.62, y + 1.04, 0.71, 0.79, 2, 0.07)
  stoop(wall, 0.62, 1.24, y, 4, near, access, 0x966651)
  const foot = w.b.at(...point(w, u, 0))
  w.b.rod(iron, wall.pt(1.2, y + 0.87, 1.1), wall.pt(1.2, foot + 0.87, 5.1), 0.043)
  for (let j = 0; j <= 4; j++)
    w.b.post(iron, ...wall.pt(1.2, y + (foot - y) * j / 4, 1.1 + j), 0.89, 0.033)
}

function rowHouse(b: Batch, lot: Building, near: boolean, h: House, access?: Access) {
  const [x, vertices, edge, eave, high, u, curb, yard, paint, tile, leaf, style, approach] = h
  const { id, p } = lot
  if (p.length !== vertices || p[0][0] !== x) return
  const rear = new Wall(b, ...p[edge === 1 ? 0 : 1], ...p[edge === 1 ? vertices - 1 : 0])
  const depth = (rear.x - p[edge][0]) * rear.dz + (p[edge][1] - rear.z) * rear.dx
  if (depth < 17 || depth > 20 || rear.len < 7.2 || rear.len > 8) return
  const w = panel(rear, 0, rear.len, depth)
  const parts: Part[] = []
  const ground = b.at(...point(w, u, 0)), base = Math.min(lot.base, ground) - 1.1
  const belt = ground + 2.7, right = w.len - 1.52, door = right + 0.62
  const stairs = approach === 'stairs'
  const porchDepth = stairs ? 5.1 : 0.59
  const g = panel(w, 0, right, -0.45)
  // Carve the approach from the solid instead of laying stairs inside a collider.
  const outline = [point(w, 0, -depth), point(w, 0, -0.45), point(w, right, -0.45),
    point(w, right, -porchDepth), point(w, right + 1.24, -porchDepth),
    point(w, right + 1.24, -0.35), point(w, w.len, -0.35), point(w, w.len, -depth)]
  shell(b, parts, outline, base, belt, paint)
  const upper = style === 'gambrel' ? 0.8 : style === 'arch' || style === 'gable' ? 0 : 0.22
  const front = style === 'bow' || style === 'pediment' || style === 'gable' ? 0.42 : 0.08
  shell(b, parts, [point(w, 0, -depth), point(w, 0, -front), point(w, right, -front),
    point(w, right, -5.1), point(w, w.len, -5.1), point(w, w.len, -depth)], belt, eave - upper, paint)
  const main = panel(w, 0, right, -front)
  const railColor = ['0071855','0062854','0062961','0064907','0066085'].includes(id) ? ivory : iron
  const trim = id === '0069784' || id === '0070262' || id === '0064665' || id === '0057994' ? iron : ivory
  const red = ['0062854','0070262','0064977','0071316','0064665'].includes(id)
  const path = red ? 0xae5746 : id === '0071855' ? 0x8b9b8c : 0xb7afa2
  const opening = style === 'arch' ? 2.68 : 2.54
  for (const [l, r] of [[0, u - opening / 2 - 0.1], [u + opening / 2 + 0.1, right]])
    block(w, parts, (l + r) / 2, r - l, -0.035, 0.43, base, belt, paint)
  if (style === 'arch') ridge(main, 0, right, eave, high, 5.3, tile, paint, true)
  else if (style === 'gable') {
    ridge(main, 1.15, right, eave, high, 5.6, tile, paint, false, 0.53)
  } else if (style === 'gambrel') {
    // Broken pitch with a steep tile apron on each side of the balcony.
    const peaks = [[0, belt], [1.1, eave], [right / 2, high], [right - 1.1, eave], [right, belt]]
    for (let i = 1; i < peaks.length; i++) {
      const [l, y0] = peaks[i - 1], [r, y1] = peaks[i]
      b.quad('flat', tile, w.pt(l, y0, 0.25), w.pt(r, y1, 0.25), w.pt(r, y1, -5.6), w.pt(l, y0, -5.6))
      b.triangle('flat', paint, w.pt(l, y0, 0.18), w.pt(r, y1, 0.18), w.pt(right / 2, belt, 0.18))
      b.rod(tile, w.pt(l, y0, 0.28), w.pt(r, y1, 0.28), 0.18)
    }
  } else {
    hip(main, right, 4.55, eave - upper, high - eave + upper, tile)
    if (style === 'split') ridge(w, 0, 2.33, eave - 0.11, high + 0.32, 3.17, tile, paint, false)
  }
  // The high return is over the front rooms. Preserve the lower rear deck.
  parts.push(volume(w, right / 2, -1.96, right * 0.52, 2.25, eave - upper, high))
  // Low extensions frame the second, much narrower opening beside the car.
  if (style !== 'arch') {
    const top = style === 'chimney' ? belt + 0.25 : belt + 0.88
    block(w, parts, right + 0.76, 1.52, -0.04, stairs ? 0.26 : 1.24, belt, top, paint)
    w.ledge(style === 'gable' ? tile : paint, right + 0.76, top, 1.56, 0.11, 0.42)
  }
  if (stairs && (id === '0069784' || id === '0070262' || id === '0066085')) {
    // Shallow reveal around the stair. Leave headroom behind the fascia.
    w.ledge(paint, door, belt - 0.05, 1.51, 0.21, 0.35, -0.07)
    for (const sign of [-1, 1]) w.ledge(paint, door + sign * 0.65, ground + 1.14, 0.19, 3.02, 0.48, -0.14)
  }
  if (stairs) staircase(w, door, belt - 0.17, near, access)
  if (near) {
    garage(g, u, ground, opening, leaf, !['arch','chimney','pair'].includes(style) && id !== '0064977')
    if (id === '0064665' || id === '0057994' || style === 'pair') {
      arch(g, u, ground - 0.17, opening / 2, 2.21, 0.33, 0.066, paint, leaf)
      for (const h of [0.53,1.1,1.67,2.08]) g.ledge(id === '0064665' ? iron : paint, u, ground + h, opening, 0.05, 0.03, 0.09)
      g.ledge(iron, u, ground + 1.04, 0.05, 2.14, 0.04, 0.09)
    }
    const inset = panel(w, 0, w.len, -porchDepth)
    if (approach === 'gate') gate(inset, door, 1.19, id === '0064907' ? 0x6e8380 : 0x776b60, true)
    if (approach === 'entry') entry(inset, door, 1.14, 2.24, id === '0071316' ? 0x815530 : 0x554138)
    if (approach === 'round') {
      arch(inset, door, ground - 0.31, 0.6, 2.15, 0.52, 0.037, paint, id === '0064665' ? 0x803426 : 0x554e48)
      for (let j = -3; j <= 3; j++) inset.ledge(iron, door + j * 0.15, ground + 1.12, 0.028, 2.2, 0.04, 0.1)
    }
    paving(w, 0, w.len, yard, id === '0062854' || id === '0069273' || id === '0065249' ? 0xd3bea2 : 0x65813c)
    paving(w, door - 0.51, door + 0.51, yard, path, 0.012)
    driveway(w, u, curb, yard, path)
    if (id === '0069784') {
      shrub(w, 5.16, 1.04, 1.68)
      for (const d of [-1, 1]) for (const j of [0.6,1.22,1.84]) {
        g.ledge(ivory, u + d * 0.62, ground + j, 1.16, 0.06, 0.03, 0.082)
        g.ledge(ivory, u + d * 0.62, ground + j, 0.06, 1, 0.03, 0.083)
      }
    }
    if (style === 'chimney') {
      shrub(w, 0.69, 3.1, 0.79)
      shrub(w, 5.13, 3.1, 0.79)
      arch(w, 2.68, eave - 1.36, 0.44, 0.04, 0.29, 0.09, 0x49484f, paint)
    }
    if (id === '0062961' || id === '0066085') {
      for (const a of [0.85,5.88]) w.ledge(0x385526, a, ground + 0.27, 1.61, 0.71, 0.66, id === '0062961' ? 4 : 1)
    }
    if (id === '0065249' || id === '0066085' || id === '0069784') {
      for (const a of [u,door]) {
        const y = a === door ? belt + 0.53 : eave + 0.03
        const v = a === door ? 0.08 : 0.37
        for (const d of [-1,1]) b.rod(ivory, w.pt(a, y, v), w.pt(a + d * 0.49, y + 0.05, v), 0.063)
        b.solid('ball', ivory, ...w.pt(a, y, v), 0.21, 0.29, 0.13)
      }
    }
    if (style === 'arch') {
      for (const a of [0.7, right - 0.64]) {
        for (let i = 0; i < 3; i++) w.ledge(ivory, a, belt - 0.13 - 0.19 * i, 0.56, 0.18, 0.66 - i * 0.14, 0.04)
        shrub(w, a, 0.9, id === '0062468' ? 1.85 : 1.13)
      }
    }
    if (id === '0071855' || id === '0062854' || id === '0062961' || style === 'bow')
      windowPane(w, u > 3.5 || id === '0062854' ? 0.81 : 4.94, ground + 1, 0.73, 0.92, 2, 0.05)
    if (['0062854', '0062961'].includes(id)) {
      for (const a of id === '0062854' ? [5.09] : [1.04, 5.39]) {
        b.post(0x534334, ...w.pt(a, ground, 1.3), 2.55, 0.1)
        for (let i = 0; i < 5; i++) b.solid('crown', 0x344a26, ...w.pt(a + Math.sin(i * 2) * 0.33, ground + 1.2 + i * 0.39, 1.3), 0.9, 0.75, 0.8)
      }
    }
    if (style === 'bow' || id === '0065776' || id === '0064665' || id === '0057994') {
      shrub(w, 0.79, 1.29, id === '0065776' ? 2.28 : 1.53)
      if (style === 'bow' || id === '0065776') shrub(w, 5.04, 1.23, 1.62)
    }
  }
  if (style === 'chimney' || style === 'gable') {
    block(w, parts, 0.59, 1.17, 0.18, 1.2, base, high + 0.56, paint)
    w.ledge(id === '0057994' ? 0x536483 : tile, 0.59, high + 0.49, 1.3, 0.15, 1.35, -0.45)
  }
  const projected = style === 'pediment' || style === 'bow' || style === 'gable'
  const center = style === 'gable' ? 3.52 : u
  const span = style === 'bow' ? 4.24 : style === 'gable' ? 3.84 : 4.46
  if (projected) {
    block(w, parts, center, span, 0.22, 0.69, belt, eave + 0.04, paint)
    ridge(w, center - span / 2, center + span / 2, eave, style === 'gable' ? high : eave + 0.57, 1.89,
      style === 'gable' ? tile : paint, paint, false, 0.29)
  }
  if (near) {
    if (style === 'twin') for (const x of [0.48,5.52]) {
      for (let j = 0; j < 6; j++) w.ledge(ivory, x, belt + 0.23 + j * 0.48, 0.81, 0.42, 0.17, 0.05)
    }
    const face = projected ? panel(w, 0, right, 0.23) : style === 'gambrel' ? panel(w, 0, right, 0.19) : main
    w.ledge(style === 'arch' || id === '0071855' ? ivory : paint, right / 2, belt, right + 0.17, 0.22, 0.72)
    if (style === 'arch') {
      arch(face, center, belt + 0.23, 1.38, 1.24, 1.36, 0.075, ivory, slate)
      for (const s of [-1, 1]) {
        face.ledge(ivory, center + s * 0.9, belt + 1.34, 0.08, 2.21, 0.13, 0.16)
        face.ledge(ivory, center + s * 1.4, belt + 1.41, 0.46, 0.16, 0.23, 0.14)
      }
      face.ledge(ivory, center, belt + 0.2, 3.21, 0.14, 0.31, 0.12)
    } else if (style === 'pair' || style === 'twin' || style === 'split') {
      for (const s of [-1, 1]) {
        const a = style === 'split' ? 4.02 + s * 0.94 : 3.01 + s * 1.19
        windowPane(face, a, belt + 0.46, 1.48, 2.16, style === 'pair' ? 2 : 1, 0.09, style === 'split' ? iron : ivory)
        if (style !== 'split') railing(face, a, belt + 0.44, 1.79, 0.49)
        if (style === 'twin') arch(face, a, eave - 0.09, 1.1, 0.1, 0.4, 0.07, ivory, paint)
        if (style === 'pair') for (const t of [-1, 1])
          for (let j = 0; j < 9; j++) face.ledge(ivory, a + t * 0.94, belt + 0.6 + 0.21 * j, 0.32, 0.1, 0.1, 0.17)
      }
      if (style === 'split') windowPane(w, 1.18, belt + 1.16, 0.71, 1.3, 2, 0.07, paint)
    } else {
      const a = style === 'chimney' ? 4.59 : center
      const size = style === 'bow' ? 2.13 : style === 'chimney' || id === '0064977' ? 2.29 : 2.95
      windowPane(face, a, belt + 0.5, size, 2.15, style === 'gambrel' || style === 'gable' ? 2 : 3, 0.07, trim)
      if (style === 'offset' && id !== '0064977') windowPane(face, 0.98, belt + 1, 0.76, 1.41, 2, 0.04)
      if (id === '0064977') windowPane(face, 1.68, belt + 0.86, 1.24, 1.72, 2, 0.04)
      if (style === 'bow') windowPane(main, 5.34, belt + 1.18, 0.64, 1.33, 1, 0.07)
      if (style !== 'bow' && style !== 'chimney' && id !== '0064977') {
        face.ledge(paint, a, belt + 0.39, size + 0.44, 0.13, 0.47, 0.23)
        railing(face, a, belt + 0.44, size + 0.33, 0.44, railColor)
      }
      if (style === 'pediment' || style === 'bow') {
        for (const s of [-1, 1]) {
          const end = center + s * (span / 2 - 0.28)
          for (let j = 0; j < 6; j++)
            face.ledge(id === '0069784' || id === '0064665' ? leaf : paint, end, belt + 0.3 + j * 0.51, 0.64, 0.43, 0.095, 0.046)
          b.rod(ivory, face.pt(center, eave + 0.5, 0.11), face.pt(end, eave + 0.02, 0.11), 0.075)
        }
      }
    }
  }
  lot.top = high
  return recordProfile(lot, parts)
}

export function forestHome(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot
  const h = houses.get(id)
  if (h) return rowHouse(b, lot, near, h, access)
  const parts: Part[] = []
  const base = lot.base - 1.1
  if (id === '0024274' && p.length === 6 && p[0][0] === -7489.26) {
    const w = new Wall(b, ...p[2], ...p[3])
    shell(b, parts, p, base, 51.14, ivory)
    block(w, parts, 2.44, 4.73, 0.24, 0.26, 48.12, 51.3, 0x787b7e)
    w.ledge(ivory, -2.04, 51.12, 4.56, 0.17, 0.97, -0.63)
    w.ledge(ivory, 2.44, 51.27, 5.18, 0.19, 0.69, 0.28)
    const sloat = new Wall(b, ...p[5], ...p[0])
    block(sloat, parts, 15.47, 1.22, 0.47, 0.93, base, 52.28, ivory)
    if (near) {
      const left = new Wall(b, ...p[0], ...p[1])
      windowPane(left, 2.13, 48.62, 2.31, 2.07, 2, 0.04)
      windowPane(w, 2.39, 48.69, 3.31, 2.03, 3, 0.26)
      for (const u of [3.4, 7.2, 12.83, 18.64]) windowPane(sloat, u, 48.58, 2.44, 1.84, 3, 0.06)
      paving(w, -4.07, 5.36, 4.74, 0x728449)
      for (const u of [-3.85,-2.41,-0.85,1.35,2.62,3.78]) shrub(w, u, 1.56, u < 0 ? 2.51 : 1.89)
      const fence = panel(w, -4.24, 5.35, 4.67)
      const ground = b.at(...point(fence, 0, 0))
      for (const wall of [fence, new Wall(b, ...point(fence, 9.59, 0), ...point(w, 5.35, -0.2))]) {
        railing(wall, wall.len / 2, ground + 0.18, wall.len, 0)
        parts.push(volume(wall, wall.len / 2, 0, wall.len, 0.07, base, ground + 1))
      }
    }
    lot.top = 51.3
  } else if (id === '0044002' && p.length === 10 && p[0][0] === -7489.86) {
    const w = new Wall(b, ...p[3], ...p[4])
    const inset = new Wall(b, ...p[5], ...p[6])
    const end = new Wall(b, ...p[6], ...p[7])
    const sea = 0x86afaa
    shell(b, parts, p, base, 49.46, sea)
    hip(panel(inset, -4.41, inset.len, 0), inset.len + 4.41, 9.21, 49.46, 1.31, 0x545452)
    w.ledge(ivory, w.len / 2, 49.43, w.len + 0.6, 0.23, 0.78, 0.25)
    if (near) {
      windowPane(w, 1.56, 46.42, 2.93, 2.27, 3, 0.06)
      windowPane(new Wall(b, ...p[4], ...p[5]), 1.46, 46.42, 2.18, 2.27, 2, 0.06)
      windowPane(inset, 4.31, 46.52, 2.76, 2.14, 3, 0.07)
      for (const x of [1.52, 5.82]) windowPane(end, x, 46.52, 2.21, 2.14, 2, 0.08)
      const y = 45.93
      inset.face('flat', 0x49352d, 0.64, y, 1.16, 2.34, 0.04)
      windowPane(inset, 1.22, y + 1.12, 0.76, 0.87, 2, 0.05)
      stoop(inset, 1.22, 1.65, y, 3.11, true, access, 0x9d4532)
      for (const x of [0.41, 2.03]) b.rod(iron, inset.pt(x, y + 0.89, 1.1), inset.pt(x, 44.92, 4.21), 0.06)
      for (const x of [3.08, 4.49, 5.56]) shrub(inset, x, 1.3, 1.66)
    }
    parts.push(volume(inset, 0.84, -3.82, 4.5, 3, 49.46, 50.77))
    lot.top = 50.77
  } else return
  return recordProfile(lot, parts)
}
