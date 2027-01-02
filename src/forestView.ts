import { type Batch, type Building, type Point, roof as cover, Wall } from './geometry'
import { arch, garage, hip, iron, ivory, panel, paneled, point, railing, ridge, shell, shrub, slate, stair, volume, windowPane, type Part } from './houseDetails'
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
  ['0069784', [-7472.54, 7, 5, 52.2, 53.75, 3.08, 3.31, 5.08, 0xd2b896, 0x6e4444, 0xb28a70, 'pediment', 'stairs']],
  ['0064363', [-7473.26, 6, 2, 52.15, 52.9, 3.42, 3.54, 4.79, 0xb0a098, 0x925448, 0x2c2a2a, 'arch', 'stairs']],
  ['0065776', [-7473.97, 6, 2, 51.99, 53.34, 3.4, 3.43, 4.9, 0xa8a590, 0x8a8674, 0xc6b894, 'gable', 'entry']],
  ['0062321', [-7474.78, 6, 2, 51.86, 53.41, 2.5, 2.15, 4.55, 0xd9d4c4, 0x3f424c, 0xc2bcae, 'bow', 'stairs']],
  ['0070262', [-7475.63, 7, 2, 51.79, 53.29, 3.1, 3.89, 5.14, 0xdcd8cc, 0x85827c, 0x9a706a, 'pediment', 'stairs']],
  ['0071855', [-7476.45, 6, 2, 51.69, 53.04, 3.72, 3.39, 4.82, 0x8c7668, 0x7a5648, 0xdcdcda, 'offset', 'entry']],
  ['0062854', [-7477.19, 6, 3, 51.51, 53.01, 3.04, 3.25, 4.79, 0xa09890, 0x76564a, 0xa08a84, 'pediment', 'entry']],
  ['0064907', [-7478.08, 7, 3, 51.39, 52.44, 3.09, 3.36, 4.54, 0xaedcd8, 0x5c6066, 0xb4cdc8, 'pair', 'gate']],
  ['0071316', [-7477.99, 6, 1, 51.29, 52.19, 2.94, 1.79, 4.95, 0xcdb47c, 0x9a625a, 0xb89c6e, 'split', 'entry']],
  ['0069273', [-7479.59, 6, 3, 51.22, 52.82, 3.08, 3.59, 5, 0xe2b09c, 0x5e443f, 0xd09a88, 'twin', 'gate']],
  ['0058052', [-7480.37, 4, 2, 51.08, 52.13, 2.78, 2.84, 4.84, 0x66696e, 0x50534f, 0xb2b2b0, 'chimney', 'stairs']],
  ['0073783', [-7481.15, 8, 3, 51.1, 52.15, 3, 2.97, 4.55, 0xb8a48c, 0x98544a, 0xd2d0cc, 'gambrel', 'stairs']],
  ['0064977', [-7481.94, 6, 2, 50.86, 51.66, 4.52, 3.89, 4.5, 0xa39c94, 0x92625a, 0x303033, 'offset', 'stairs']],
  ['0064665', [-7482.75, 7, 3, 50.84, 52.34, 3.14, 2.77, 4.72, 0xc4907e, 0x7e6a5c, 0x9a6c60, 'pediment', 'round']],
  ['0057994', [-7483.42, 5, 3, 50.73, 52.08, 3.15, 3.29, 4.54, 0xdcd6c2, 0xa2564a, 0xc4bca4, 'gable', 'round']],
  ['0065249', [-7484.25, 4, 2, 50.66, 52.21, 3.2, 3.26, 5, 0x8a8782, 0x6a4c40, 0x35302f, 'pediment', 'entry']],
  ['0073025', [-7485.09, 7, 2, 50.89, 52.39, 3.19, 3.72, 4.65, 0xd4b78e, 0x70746c, 0xa08466, 'pediment', 'stairs']],
  ['0063486', [-7485.89, 4, 2, 50.73, 52.38, 2.76, 3.33, 4.5, 0xeeeeea, 0x848890, 0xa67c5c, 'bow', 'gate']],
  ['0062468', [-7486.68, 6, 2, 50.58, 51.3, 3.44, 3.62, 4.78, 0x9f978b, 0x92544a, 0x26262a, 'arch', 'stairs']],
  ['0062961', [-7487.43, 4, 2, 50.24, 51.54, 3.69, 3.86, 4.59, 0xcac8c4, 0x444852, 0xccccca, 'offset', 'entry']],
  ['0066085', [-7488.23, 4, 2, 50.23, 51.73, 3.03, 2.58, 5.06, 0x9aa2aa, 0x5f6664, 0xa6a8aa, 'pediment', 'stairs']],
  ['0065204', [-7488.12, 6, 1, 50.04, 51.59, 3.16, 3.18, 5.12, 0x7f7872, 0x66564c, 0xcfc6b2, 'pediment', 'round']],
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
  const railColor = id === '0057994' ? 0x586a8e : id === '0065776' ? 0xd2cbb0
    : ['0071855','0062854','0062961','0066085'].includes(id) ? ivory : iron
  const rounded = id === '0069784' || id === '0065249'
  const bare = id === '0069784' || id === '0065204'
  const quoin = id === '0069784' ? 0xac8a76 : id === '0064665' ? 0xbc6c66 : paint
  const trim = id === '0069784' || id === '0070262' || id === '0064665' || id === '0057994' ? iron : ivory
  const red = ['0062854','0070262','0064977','0071316','0064665'].includes(id)
  const path = red ? 0xa04c48 : id === '0071855' ? 0x8b9b8c : id === '0069784' ? 0x9299a4 : 0xb7afa2
  const opening = style === 'arch' ? 2.68 : 2.54
  for (const [l, r] of [[0, u - opening / 2 - 0.1], [u + opening / 2 + 0.1, right]])
    block(w, parts, (l + r) / 2, r - l, -0.035, 0.43, base, belt, paint)
  if (style === 'arch') ridge(main, 0, right, eave, high, 5.3, tile, paint, true)
  else if (style === 'gable') {
    ridge(main, 1.15, right, eave, high, 5.6, tile, 0xd2cbb0, false, 0.53)
  } else if (style === 'gambrel') {
    // Broken pitch with a steep tile apron on each side of the balcony.
    const peaks = [[0, belt], [0.8, eave - 0.2], [right / 2, high], [right - 0.8, eave - 0.2], [right, belt]]
    for (let i = 1; i < peaks.length; i++) {
      const [l, y0] = peaks[i - 1], [r, y1] = peaks[i]
      b.quad('flat', tile, w.pt(l, y0, 0.25), w.pt(r, y1, 0.25), w.pt(r, y1, -5.6), w.pt(l, y0, -5.6))
      b.triangle('flat', paint, w.pt(l, y0, 0.18), w.pt(r, y1, 0.18), w.pt(right / 2, belt, 0.18))
      b.rod(tile, w.pt(l, y0, 0.28), w.pt(r, y1, 0.28), 0.18)
    }
  } else {
    hip(main, right, 4.55, eave - upper, high - eave + upper, tile)
    if (style === 'split') ridge(w, 0, 2.33, eave - 0.11, high + 0.15, 3.17, tile, paint, false)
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
      arch(inset, door, ground - 0.31, 0.6, 2.15, 0.52, 0.037, paint, id === '0064665' ? 0x7c544c : 0x554e48)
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
      // One clipped hedge beside the walk at 84, and a pair at the wall of 88.
      if (id === '0062961') w.ledge(0x4c5f34, 1.25, ground + 0.3, 2.4, 0.8, 0.66, 4)
      else for (const a of [0.85,5.88]) w.ledge(0x4c5f34, a, ground + 0.27, 1.61, 0.71, 0.66, 1)
    }
    if (id === '0065249' || id === '0066085' || id === '0069784' || id === '0070262') {
      for (const a of [u,door]) {
        const y = a === door ? belt + 0.53 : eave + 0.24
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
      for (const a of [id === '0062854' ? 5.09 : 1.9]) {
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
    w.ledge(id === '0057994' ? 0x536483 : paint, 0.59, high + 0.49, 1.3, 0.15, 1.35, -0.45)
  }
  const projected = style === 'pediment' || style === 'bow' || style === 'gable'
  const center = style === 'gable' ? 3.52 : u
  const span = style === 'bow' ? 4.24 : style === 'gable' ? 3.84 : 4.46
  if (projected) {
    block(w, parts, center, span, 0.22, 0.69, belt, eave + 0.04, paint)
    if (rounded) {
      // A segmental gable in place of the pitched one, solid back to the hip.
      const half = span / 2 - 0.3, face = panel(w, 0, right, 0.24)
      for (let i = 0; i < 6; i++) w.ledge(paint, center, eave + 0.1 + i * 0.13, 2 * half * Math.sqrt(1 - (i / 6.2) ** 2), 0.14, 1, -0.28)
      arch(face, center, eave - 0.02, half, 0.06, 0.84, 0.03, id === '0065249' ? 0x6a4c40 : paint, paint)
    } else {
      const reach = style === 'bow' ? 0.95 : span / 2
      ridge(w, center - reach, center + reach, eave, style === 'gable' ? high : eave + (style === 'bow' ? 0.5 : 0.92), style === 'bow' ? 1.2 : 2.1,
        style === 'gable' ? tile : paint, style === 'gable' ? 0xd2cbb0 : paint, false, 0.29)
    }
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
        if (style === 'twin') railing(face, a, belt + 0.44, 1.79, 0.49)
        if (style === 'twin') arch(face, a, eave - 0.09, 1.1, 0.1, 0.4, 0.07, ivory, paint)
        if (style === 'pair') for (const t of [-1, 1])
          for (let j = 0; j < 9; j++) face.ledge(ivory, a + t * 0.94, belt + 0.6 + 0.21 * j, 0.32, 0.1, 0.1, 0.17)
      }
      if (style === 'pair') {
        face.ledge(ivory, 3.01, belt + 0.39, 5, 0.13, 0.5, 0.25)
        railing(face, 3.01, belt + 0.44, 4.9, 0.49)
      }
      if (style === 'split') windowPane(w, 1.18, belt + 1.16, 0.71, 1.3, 2, 0.07, paint)
    } else {
      const a = style === 'chimney' ? 4.59 : center
      const size = style === 'bow' ? 2.13 : style === 'chimney' || id === '0064977' ? 2.29 : 2.95
      windowPane(face, a, belt + 0.5, size, 2.15, style === 'gambrel' || style === 'gable' ? 2 : 3, 0.07, trim)
      if (style === 'offset' && id !== '0064977') windowPane(face, 0.98, belt + 1, 0.76, 1.41, 2, 0.04)
      if (id === '0064977') windowPane(face, 1.68, belt + 0.86, 1.24, 1.72, 2, 0.04)
      if (style === 'bow') windowPane(main, 5.34, belt + 1.18, 0.64, 1.33, 1, 0.07)
      if (style !== 'bow' && style !== 'chimney' && id !== '0064977' && !bare) {
        face.ledge(paint, a, belt + 0.39, size + 0.44, 0.13, 0.47, 0.23)
        railing(face, a, belt + 0.44, size + 0.33, 0.44, railColor)
      }
      if (style === 'pediment' || style === 'bow') {
        for (const s of [-1, 1]) {
          const end = center + s * (span / 2 - 0.28)
          for (let j = 0; j < 6; j++)
            face.ledge(quoin, end, belt + 0.3 + j * 0.51, 0.64, 0.43, 0.095, 0.046)
          const reach = style === 'bow' ? 0.95 : span / 2
          if (!rounded) b.rod(id === '0064665' ? quoin : ivory, face.pt(center, eave + (style === 'bow' ? 0.46 : 0.87), 0.1), face.pt(center + s * reach, eave + 0.03, 0.1), 0.085)
        }
      }
    }
  }
  lot.top = high
  return recordProfile(lot, parts)
}

// A slender clipped evergreen.
function cypress(w: Wall, u: number, v: number, height: number, color: number) {
  const y = w.b.at(...point(w, u, v))
  w.b.solid('crown', color, ...w.pt(u, y + height * 0.36, v), 0.85, height * 0.74, 0.85)
  w.b.solid('crown', color, ...w.pt(u, y + height * 0.72, v), 0.5, height * 0.6, 0.5)
}

// Posts of brick or none, with an iron rail between them.
function fenceLine(b: Batch, parts: Part[], line: Point[], height: number, near: boolean, post = 0) {
  for (let j = 1; j < line.length; j++) {
    const run = new Wall(b, ...line[j - 1], ...line[j]), y = b.at(...point(run, run.len / 2, 0))
    parts.push(volume(run, run.len / 2, 0, run.len, 0.09, y - 0.6, y + height))
    if (near) railing(run, run.len / 2, y + height - 0.84, run.len, 0)
  }
  if (post) for (const pt of line) b.box(post, pt[0], b.at(...pt) + height / 2, pt[1], 0.42, height + 0.3, 0.42)
}

// 1145 Sloat Boulevard, from 496672974803588, 192915819323425 and
// 482888076096614, and across Sloat from 146460450798136 and 161858305949090:
// low rooms on Forest View, and an upper floor set back over two garages.
function sloatCorner(b: Batch, lot: Building, near: boolean) {
  const { p } = lot, parts: Part[] = [], base = lot.base - 1.1
  const eave = 51.14, upper = 52.75, siding = 0x7a858f, slates = 0x5a605f, white = 0xe2e1dc, brick = 0x7a4c44
  const w = new Wall(b, ...p[2], ...p[3]), sloat = new Wall(b, ...p[5], ...p[0]), rear = new Wall(b, ...p[4], ...p[3])
  const split = 11, set = 4, hall = 13.1, landing = 47.95
  const at = (u: number, v = 0) => point(sloat, u, v)
  shell(b, parts, [...p.slice(0, 4), point(rear, split, 0), at(split), at(hall - 1.2), at(hall - 1.2, -1.25),
    at(hall + 1.2, -1.25), at(hall + 1.2)], base, eave, white)
  shell(b, parts, [at(hall - 1.2), at(hall - 1.2, -1.25), at(hall + 1.2, -1.25), at(hall + 1.2)], base, landing, brick)
  cover(b, [at(hall - 1.2), at(hall - 1.2, -1.25), at(hall + 1.2, -1.25), at(hall + 1.2)], eave, white)
  sloat.face('flat', white, hall - 1.2, eave - 0.45, 2.4, 0.45)
  shell(b, parts, [point(rear, split, 0), p[4], p[5], at(split)], base, eave - 0.1, white)
  const top = [at(split), point(rear, split, 0), point(rear, set, 0), at(set)]
  shell(b, parts, top, eave - 0.1, upper, siding)
  const low = panel(sloat, split, sloat.len, 0), high = panel(sloat, set, split, 0)
  hip(low, low.len, 8.1, eave, 0.78, slates)
  hip(high, high.len, 8.2, upper, 1.1, slates)
  parts.push(volume(high, high.len / 2, -3, high.len * 0.3, 3, upper, upper + 1.05))
  const east = new Wall(b, ...top[2], ...top[3]), flank = new Wall(b, ...p[4], ...p[5]), corner = new Wall(b, ...p[0], ...p[1])
  for (const [face, y] of [[low, eave], [high, upper], [east, upper], [corner, eave]] as const)
    face.ledge(white, face.len / 2, y - 0.03, face.len + 0.5, 0.19, 0.5, 0.2)
  for (const face of [panel(sloat, 0, split, 0), flank]) face.ledge(siding, face.len / 2, eave - 0.38, face.len + 0.06, 0.62, 0.08, 0.03)
  block(w, parts, 2.44, 4.73, 0.24, 0.26, 48.12, 51.3, siding)
  w.ledge(white, 2.44, 51.27, 5.18, 0.19, 0.69, 0.28)
  block(sloat, parts, 17.8, 1.75, 0.52, 0.7, base, 49.7, white)
  block(sloat, parts, 17.8, 1.25, 0.5, 0.68, 49.7, 52.75, white)
  block(sloat, parts, split + 0.55, 0.85, -1.3, 0.8, eave, 53.35, white)
  for (const [u, y, v] of [[17.8, 52.75, 0.2], [split + 0.55, 53.35, -1.7]]) b.post(iron, ...sloat.pt(u, y, v), 0.36, 0.2)
  const walk = b.at(...at(hall, 1.6))
  stair(sloat, hall, walk, 1.5, landing - walk, 0x86574c, parts, near)
  for (const d of [-1, 1]) block(sloat, parts, hall + d * 1.15, 0.7, 1.1, 1.05, base, landing + 0.1, brick)
  const fence = panel(w, -4.24, 5.35, 4.67)
  const line = [point(fence, 9.59, 0), point(fence, 6.4, 0), point(fence, 3.2, 0), point(fence, 0, 0), at(23.2, 1.95)]
  fenceLine(b, parts, [point(w, 5.35, -0.2), line[0]], 1, near)
  fenceLine(b, parts, [...line, at(20.3, 1.95), at(17.4, 1.95), at(hall + 1.5, 1.95)], 1, near)
  fenceLine(b, parts, [at(hall - 1.6, 1.95), at(7.5, 1.95)], 1, near)
  if (near) {
    const ground = b.at(...point(w, 2, 1.2)), drive = b.at(...at(4.4, 0.2))
    windowPane(corner, 2.13, 48.62, 2.31, 2.07, 1, 0.04)
    for (const d of [-1, 1]) corner.ledge(white, 2.13 + d * 1.5, 49.65, 0.56, 2.2, 0.06, 0.03)
    windowPane(w, 2.39, 48.69, 3.1, 1.95, 3, 0.26)
    for (const u of [15.55, 20.2]) windowPane(sloat, u, 48.6, 1.25, 1.84, 2, 0.04)
    const back = panel(sloat, hall - 1.2, hall + 1.2, -1.25)
    back.face('flat', 0x4a2f2c, 0.5, landing, 1.3, 2.2, 0.04)
    for (const u of [2.8, 5.75]) paneled(sloat, u, 2.4, drive, white, 0x5b6b78, 3)
    windowPane(sloat, 9.6, drive + 1.1, 1.7, 1.3, 3, 0.04)
    for (const u of [1.5, 5.6]) {
      windowPane(high, u, eave + 0.18, 1.2, 1.12, 2, 0.03)
      for (const d of [-1, 1]) high.ledge(white, u + d * 0.84, eave + 0.74, 0.42, 1.2, 0.06, 0.03)
    }
    for (const u of [2.1, 6.9]) windowPane(east, u, eave + 0.22, 1, 1.08, 1, 0.03)
    paving(sloat, 1.3, 7.3, 2.6, 0xb3aca1)
    paving(w, -4.07, 5.36, 4.74, 0x6c7545)
    shrub(w, -4.1, 1.7, 3.6)
    shrub(w, -3.4, 1.4, 3.2)
    w.ledge(0x56622f, -0.85, ground + 0.7, 3.9, 1.5, 0.9, 1.6)
    w.ledge(0x56622f, 2.7, ground + 0.45, 2.6, 1, 0.9, 1.3)
    for (const u of [15.4, 19.4, 20.8]) shrub(sloat, u, 0.95, 1.3)
  }
  lot.top = upper + 1.1
  return recordProfile(lot, parts)
}

// 96 Forest View Drive, from 1212104516768507, 856434036627245 and
// 1090901315968069 of September 2024, with the porch in 1546628042632858 and
// 1314199019856974: low rooms around the corner, a taller block behind them,
// and a garage under a flat roof on Ocean Avenue.
function oceanCorner(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { p } = lot, parts: Part[] = [], base = lot.base - 1.1
  const pale = 0xa9c2b6, deep = 0x7d9c94, shingles = 0x5c5c59, white = 0xe0e3df, brick = 0x94584c
  const eave = 49.46, upper = 50.65, deck = 47.75
  const w = new Wall(b, ...p[3], ...p[4]), inset = new Wall(b, ...p[5], ...p[6]), south = new Wall(b, ...p[6], ...p[7])
  const front = new Wall(b, ...p[8], ...p[9]), north = new Wall(b, ...p[0], ...p[1]), yard = new Wall(b, ...p[9], ...p[0])
  const nw = point(north, 11.2, 0), sw = point(south, 4, -1.3), jog = point(south, south.len, -1.3), se = point(yard, 2.1, 0)
  shell(b, parts, [nw, ...p.slice(1, 8), jog, sw], base, eave, pale)
  shell(b, parts, [p[0], nw, sw, se], base, upper, pale)
  shell(b, parts, [se, jog, p[7], p[8], p[9]], base, deck, deep)
  block(south, parts, 1.85, 3.7, 0.22, 0.25, base, eave, deep)
  const rooms = new Wall(b, ...sw, ...se), side = new Wall(b, ...se, ...p[0]), end = new Wall(b, ...p[7], ...jog)
  hip(rooms, rooms.len, 8.2, upper, 1.75, shingles)
  hip(panel(inset, 0, inset.len, 0), inset.len, 7.2, eave, 1.15, shingles)
  hip(w, w.len, 5, eave, 0.8, shingles)
  const rise = 0.42
  b.quad('flat', shingles, south.pt(0.3, eave, 0.3), south.pt(south.len + 0.2, eave, 0.3), south.pt(south.len - 0.4, eave + rise, -1.32), south.pt(0.3, eave + rise, -1.32))
  b.triangle('flat', shingles, south.pt(south.len + 0.2, eave, 0.3), end.pt(end.len, eave, 0.2), south.pt(south.len - 0.4, eave + rise, -1.32))
  parts.push(volume(rooms, rooms.len / 2, -3, rooms.len * 0.4, 2.4, upper, upper + 1.7))
  for (const [face, y] of [[w, eave], [inset, eave], [south, eave], [end, eave], [rooms, upper], [side, upper], [front, deck]] as const)
    face.ledge(white, face.len / 2, y - 0.07, face.len + 0.3, 0.14, 0.3, 0.1)
  // Porch roof in the angle of the two rooms, on one white post.
  inset.ledge(shingles, 1.25, eave + 0.03, 2.7, 0.12, 1.75, 0.8)
  inset.ledge(white, 1.25, eave - 0.1, 2.7, 0.16, 1.7, 0.8)
  const landing = 45.93
  b.post(white, ...inset.pt(2.5, landing, 1.5), eave - landing, 0.06)
  block(rooms, parts, 5.4, 0.9, -1.8, 0.8, upper, 53, deep)
  b.post(iron, ...rooms.pt(5.4, 53, -2.2), 0.5, 0.22)
  block(w, parts, 2, 0.85, -3.8, 0.8, eave, 51.2, deep)
  const curb = (t: number): Point => [p[9][0] + t, p[9][1] + t * 0.118]
  const ocean = panel(south, -2.2, south.len, 1.75)
  const posts = [point(ocean, ocean.len, 0), point(ocean, 8.3, 0), point(ocean, 5.7, 0), point(ocean, 3.1, 0), point(ocean, 0.5, 0), point(inset, 3.9, 3.1), point(inset, 2.5, 3.3)]
  fenceLine(b, parts, posts, 0.85, near, brick)
  const walk = (t: number): Point => [curb(t)[0], curb(t)[1] + 0.95]
  fenceLine(b, parts, [walk(0.3), walk(3), walk(5.7), walk(8.4), walk(11)], 0.85, near, brick)
  // Boards with lattice above close the yard as far as 3500 Ocean Avenue.
  for (const [from, to, paint, height] of [[0, 11.2, deep, 1.45], [11.2, 19.6, white, 1.9]]) for (let j = 0; j < 3; j++) {
    const run = new Wall(b, ...curb(from + (to - from) * j / 3), ...curb(from + (to - from) * (j + 1) / 3)), y = b.at(...point(run, run.len / 2, 0))
    block(run, parts, run.len / 2, run.len, 0.05, 0.1, y - 0.7, y + height, paint)
    if (paint === white) continue
    for (const h of [0.04, 0.5]) run.ledge(white, run.len / 2, y + height + h, run.len, 0.07, 0.07)
    b.post(white, ...run.pt(0, y, 0), height + 0.66, 0.07)
    if (near) for (let x = 0.12; x < run.len - 0.4; x += 0.24) for (const d of [0, 0.42])
      b.rod(white, run.pt(x + d, y + height + 0.05), run.pt(x + 0.42 - d, y + height + 0.49), 0.026)
  }
  if (near) {
    windowPane(w, 1.56, 46.62, 2.6, 2, 3, 0.06, white)
    windowPane(new Wall(b, ...p[4], ...p[5]), 0.9, 46.62, 1, 2, 1, 0.06, white)
    windowPane(inset, inset.len - 0.68, 46.85, 1.15, 2.05, 1, 0.05, white)
    windowPane(south, 0.98, 46.85, 1.7, 2.05, 2, 0.27, white)
    for (const u of [5, 8.15]) windowPane(south, u, 47.6, 1.05, 1.3, 2, 0.04, white)
    windowPane(end, 0.62, 47.85, 0.95, 1.05, 2, 0.04, white)
    windowPane(rooms, rooms.len - 1.1, 48.6, 1.65, 1.4, 2, 0.04, white)
    windowPane(side, 0.66, 48.6, 0.9, 1.4, 1, 0.04, white)
    windowPane(side, 6.6, 48.6, 1.4, 1.4, 2, 0.04, white)
    const floor = b.at(...point(front, 2.4, 0.1))
    front.face('flat', 0x7fa3a6, 0.35, floor - 0.3, 4.1, 2.65, 0.04)
    for (let j = 0; j <= 5; j++) front.ledge(white, 2.4, floor + j * 0.46, 4.18, 0.09, 0.05, 0.07)
    for (let j = 0; j <= 4; j++) front.ledge(white, 0.35 + j * 1.025, floor + 1.1, 0.09, 2.4, 0.05, 0.07)
    paving(front, 0.2, 4.7, 2.2, 0xaaa59b)
    inset.face('flat', 0x49352d, 0.64, landing, 1.16, 2.34, 0.04)
    windowPane(inset, 1.22, landing + 1.12, 0.76, 0.87, 2, 0.05)
    stoop(inset, 1.22, 1.65, landing, 3.11, true, access, 0x8a5a4c)
    for (const x of [0.41, 2.03]) b.rod(iron, inset.pt(x, landing + 0.89, 1.1), inset.pt(x, 44.92, 4.21), 0.06)
    shrub(inset, 3.5, 1.1, 1.75)
    for (const u of [0.7, 2.3]) shrub(south, u, 1, 1.35)
    for (const [u, h] of [[4.3, 1.8], [5.5, 2], [6.8, 1.55], [7.9, 2.15]]) cypress(south, u, 0.85, h, 0x858a42)
    const bed = new Wall(b, ...curb(0), ...curb(11))
    for (const [u, color] of [[3.1, 0x858a42], [6, 0x858a42], [9.3, 0x5a4444]]) cypress(bed, u, 0.5, 1.7, color)
  }
  lot.top = upper + 1.75
  return recordProfile(lot, parts)
}

export function forestHome(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot
  const h = houses.get(id)
  if (h) return rowHouse(b, lot, near, h, access)
  if (id === '0024274' && p.length === 6 && p[0][0] === -7489.26) return sloatCorner(b, lot, near)
  if (id === '0044002' && p.length === 10 && p[0][0] === -7489.86) return oceanCorner(b, lot, near, access)
}
