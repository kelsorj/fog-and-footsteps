import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, paneled, point, railing, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import { block } from './surveyDetails'
import { balcony, streetShell } from './rowHouse'
import { driveway } from './forestView'
import { pairedRooms, pairDrive, pairEntry, type PairHouse } from './avenuePair'
import { saddle } from './escondido'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0049145', { anchor: -8761.79, count: 4, edge: 2, outline: 'plain', trim: 0xf0eadd,
    paint: 0xe6ccb7, roof: 'slope', eave: 41.15, peak: 43.1, door: 1.06, garage: 4.57, cut: 4.3, reach: 3.57,
    enamel: 0xb69a85, span: 4.56, width: 1.25, recess: .99 }],
  ['0053775', { anchor: -8762.39, count: 7, edge: 2, end: 6, outline: 'plain', trim: 0xeae5da,
    paint: 0xa68574, roof: 'slope', eave: 41.34, peak: 43.2, door: .94, garage: 4.31, cut: 3.98, reach: 3.31,
    enamel: 0x652f34, span: 4.13, width: 1.35, recess: 1.18 }],
  ['0046240', { anchor: -8763.45, count: 4, edge: 2, outline: 'plain', trim: 0x393435,
    paint: 0xded1a6, roof: 'flat', eave: 41.04, peak: 42.63, door: 1.02, garage: 4.61, cut: 4.17, reach: 3.92,
    enamel: 0xb89d65, span: 4.52, width: 1.33, recess: .83 }],
  ['0054677', { anchor: -8764.18, count: 4, edge: 2, outline: 'plain', trim: 0xf9f8f4,
    paint: 0xe5dacc, roof: 'slope', eave: 40.76, peak: 42.91, door: 1.08, garage: 4.62, cut: 4.05, reach: 4.07,
    enamel: 0xd6cec5, span: 4.54, width: 1.27, recess: .9 }],
  ['0044217', { anchor: -8765.0, count: 4, edge: 2, outline: 'plain', trim: 0xf8f3e6,
    paint: 0xaf9394, roof: 'gable', eave: 40.32, peak: 42.2, door: .99, garage: 4.59, cut: 3.97, reach: 3.18,
    enamel: 0x523b40, span: 4.74, width: 1.25, recess: .79 }],
  ['0049693', { anchor: -8765.77, count: 7, edge: 2, end: 6, outline: 'plain', trim: 0xe1d8c7,
    paint: 0xefe5c3, roof: 'slope', eave: 40.03, peak: 42.02, door: .98, garage: 4.31, cut: 3.97, reach: 3.36,
    enamel: 0xc8c0b4, span: 4.34, width: 1.37, recess: .74 }],
  ['0047177', { anchor: -8766.52, count: 8, edge: 6, outline: 'plain', trim: 0x484140,
    paint: 0xe4ded7, roof: 'gable', eave: 39.67, peak: 41.61, door: 1.06, garage: 4.72, cut: 4.16, reach: 3.27,
    enamel: 0xe8e6e2, span: 4.65, width: 1.38, recess: .96 }],
  ['0048954', { anchor: -8767.39, count: 4, edge: 2, outline: 'plain', trim: 0xefe4d9,
    paint: 0xddbab5, roof: 'flat', eave: 39.16, peak: 40.39, door: 1.03, garage: 4.63, cut: 3.89, reach: 3.39,
    enamel: 0xd2aba6, span: 4.64, width: 1.33, recess: .84 }],
  ['0053636', { anchor: -8768.12, count: 4, edge: 2, outline: 'plain', trim: 0xf9f6ee,
    paint: 0xd4616a, roof: 'slope', eave: 38.46, peak: 40.65, door: 1.01, garage: 4.57, cut: 3.73, reach: 4.01,
    enamel: 0xe5e3df, span: 4.63, width: 1.29, recess: .98 }],
  ['0047557', { anchor: -8768.9, count: 4, edge: 2, outline: 'plain', trim: 0xf8f7f3,
    paint: 0x806f69, roof: 'slope', eave: 38.0, peak: 39.69, door: 1.03, garage: 4.58, cut: 4.07, reach: 3.53,
    enamel: 0xe6e6e6, span: 4.59, width: 1.37, recess: 1.05 }],
  ['0115497', { anchor: -8779.2, count: 6, edge: 4, outline: 'plain', project: 'left', trim: 0x332f32,
    paint: 0xebc4b0, roof: 'flat', eave: 37.51, peak: 38.04, door: 2.26, garage: 5.85, cut: 4.94, reach: 1.02,
    enamel: 0x8c4741, span: 2.48, width: 1.79, recess: 1.29 }],
  ['0133252', { anchor: -8779.96, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x66615c,
    paint: 0xc2c1b0, roof: 'hip', eave: 36.91, peak: 38.21, door: 2.45, garage: 5.67, cut: 4.79, reach: 1.46,
    enamel: 0x696b70, span: 2.45, width: 1.23, recess: .12 }],
  ['0099701', { anchor: -8779.96, count: 8, edge: 1, outline: 'plain', project: 'left', trim: 0xf1eee4,
    paint: 0xf7f6f3, roof: 'flat', eave: 36.43, peak: 37.71, door: 2.36, garage: 5.61, cut: 4.16, reach: 1.74,
    enamel: 0xe8e5df, span: 2.41, width: 1.47, recess: .44 }],
  ['0126103', { anchor: -8793.83, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x352f31,
    paint: 0xe8e0cf, roof: 'slope', eave: 36.35, peak: 37.82, door: 2.13, garage: 8.51, cut: 8.49, reach: 1.77,
    enamel: 0xe6dfce, span: 2.51, width: 1.61, recess: .5 }],
])

const school = '0001621', yard = '0055322', annex = '0015526'
const pale = '0049145', ruby = '0053775', yellow = '0046240', cream = '0054677', mauve = '0044217'
const lemon = '0049693', white = '0047177', pink = '0048954', rose = '0053636', brown = '0047557'
const deck = '0115497', sage = '0133252', chalk = '0099701', taraval = '0126103'

export const santiago42EastSite = (id: string) => homes.has(id) || id === school || id === yard || id === annex

function campus(b: Batch, lot: Building, near: boolean, parts: Part[]) {
  const { id, p } = lot
  if (!santiago42EastSite(id)) return
  const [anchor, count, edge, top] = id === school ? [-8704.34, 24, 8, 39.57] :
    id === yard ? [-8732.88, 4, 2, 38.45] : [-8754.37, 4, 1, 39.32]
  if (p.length !== count || p[0][0] !== anchor) return
  const w = new Wall(b, ...p[edge], ...p[edge + 1])
  shell(b, parts, p, lot.base - 1.32, top, id === school ? 0xe4e1d9 : 0xbda788)
  if (id === school) {
    w.ledge(0xbdbeb5, w.len / 2, top, w.len + 2.48, 0.19, 1.73, 0.75)
    block(w, parts, w.len + 1.52, 3.05, 0.12, 0.22, 33.02, 36.94, 0xb6b6ae)
    if (near) {
      const band = (wall: Wall, start: number, columns: number, rows: number) => {
        const span = columns * 1.38, height = rows * 0.74
        wall.face('flat', 0x792f32, start, top - height - 0.54, span, height, 0.052)
        for (let i = 0; i < columns; i++) for (let j = 0; j < rows; j++)
          wall.face('flat', j === rows - 1 ? 0x98a3a7 : 0x70828c, start + i * 1.38 + 0.069,
            top - (j + 1) * 0.74 - 0.477, 1.25, 0.62, 0.071)
      }
      band(w, 1.36, 2, 3)
      band(w, 4.12, 3, 2)
      band(w, 9.47, 6, 3)
      band(w, 20.22, 10, 4)
      band(w, 34.11, 3, 3)
      w.face('flat', 0xadaea9, 20.22, 33.73, 13.8, 2.35, 0.01)
      const returnWall = new Wall(b, ...p[7], ...p[8])
      returnWall.ledge(0xbdbeb5, 5.17, top, 12.76, 0.19, 1.74, 0.74)
      for (const u of [5.9, 8.07]) shrub(returnWall, u, 0.72, 1.31)
      band(new Wall(b, ...p[1], ...p[2]), 4.84, 26, 2)
    }
  } else if (id === yard) {
    // The classroom is set deep inside the yard. Leave the service drive
    // between the screen and the end wall of the north wing open.
    const screen = panel(w, 1.9, 15.96, 24.97)
    const y = b.at(...point(screen, 7, 0))
    block(screen, parts, 7.03, 14.06, 0, 0.16, y - 0.45, y + 2.23, 0x865b41)
    if (near) {
      for (let j = 1; j < 14; j++)
        screen.ledge(j % 3 === 1 ? 0xbb8154 : 0x543126, 7.03, y + j * 0.16, 14.06, 0.024, 0.04, 0.016)
      for (let j = 0; j <= 5; j++) screen.ledge(0x6c4433, j * 2.81, y + 1.08, 0.082, 2.3, 0.07)
      screen.ledge(0xbacbcb, 12.23, y + 2.57, 2.61, 1.14, 0.08, 0)
    }
  } else {
    w.ledge(0x586054, w.len / 2, top, w.len + 0.59, 0.21, 0.83, 0.34)
    block(w, parts, 8.61, 4.25, 1.71, 1.75, 34.21, 37.52, 0xc9b697)
    const shed = panel(w, 6.48, 10.74, 1.71)
    saddle(shed, parts, 37.52, 38.43, 3.7, 0x55565a, 0xc9b697, true)
    const fence = panel(w, 0, w.len, 2.18)
    const y = b.at(...point(fence, 5.6, 0))
    parts.push(volume(fence, 5.59, -0.06, 11.18, 0.12, y - 0.34, y + 2.25))
    if (near) {
      for (let j = 0; j < 6; j++) fence.ledge(0x777675, j * 2.23, y + 1.12, 0.083, 2.33, 0.09)
      for (const h of [0.1, 2.19]) fence.ledge(iron, 5.59, y + h, 11.18, 0.052, 0.064)
      for (let i = 0; i < 56; i++) fence.ledge(0x979795, i * 0.2, y + 1.12, 0.017, 2.19, 0.032)
      for (let i = 0; i < 5; i++) shrub(w, 2.33 + i, 1.09, 2.39)
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}

// The short valley between these two roof caps sits above one wide
// garage. It is not a notch in the ground floor or a second entrance.
function pairedCaps(b: Batch, lot: Building, parts: Part[], h: PairHouse, tile: number) {
  const w = streetShell(b, lot, parts, h)
  block(w, parts, h.door, h.width + 0.18, 0.053, (h.recess ?? 0) + 0.11, h.eave - 2.93, h.eave, h.paint)
  const l = panel(w, 0, w.len / 2, 0), r = panel(w, w.len / 2, w.len, 0)
  for (const face of [l, r]) {
    const { len } = face, { peak, eave } = h
    const a = face.pt(0.04, eave, 0.31), d = face.pt(len - 0.04, eave, 0.31)
    const c = face.pt(len - 0.5, peak, -1.38), f = face.pt(0.5, peak, -1.38)
    const rear = face.pt(len - 0.04, eave, -3.45), end = face.pt(0.04, eave, -3.45)
    b.quad('flat', tile, a, d, c, f)
    b.quad('flat', tile, f, c, rear, end)
    b.triangle('flat', tile, a, f, end)
    b.triangle('flat', tile, d, rear, c)
    parts.push(volume(face, len / 2, -1.38, len - 1, 0.7, eave, peak))
    face.ledge(tile, len / 2, eave, len, 0.15, 0.48, 0.14)
  }
  return { w, l, r }
}

function upper(w: Wall, l: Wall, r: Wall, h: PairHouse, id: string) {
  const { trim, eave, peak } = h
  const narrow = [deck, sage, chalk, taraval].includes(id)
  const caps = id === ruby || id === lemon
  if (id === yellow) {
    for (const u of [1.01, 2.93]) windowPane(w, u, eave - 2.22, 0.89, 1.81, 1, 0.08, trim)
    windowPane(r, r.len / 2, eave - 2.22, r.len - 0.65, 1.81, 4, 0.08, trim)
    for (const [u, span] of [[1.01, 1.14], [2.97, 1.14], [5.67, 3.13]]) {
      w.ledge(0xf6e9c3, u, peak - 0.71, span, 0.82, 0.17, 0.06)
      w.ledge(0xbfa773, u, peak - 0.71, span - 0.16, 0.66, 0.1, 0.12)
    }
    return
  }
  for (const face of [l, r]) {
    const u = face.len / 2, rail = caps || id === mauve
    const width = caps ? 1.95 : narrow ? face === l ? 2.11 : 2.37 : 2.76
    const bottom = eave - (rail ? 2.62 : 2.32)
    if (id === ruby) face.ledge(0x903440, u, eave - 1.46, width + 0.84, 2.29, 0.06, 0.018)
    if (id === brown || id === rose || id === cream || id === pale)
      for (const sign of [-1, 1]) face.ledge(id === rose ? ivory : id === pale ? 0xc3967c :
        id === cream ? 0x907c6d : 0x47393a, u + sign * (u - 0.13), eave - 1.42, 0.24, 2.87, 0.11, 0.04)
    if (face === r && [deck, sage, chalk, taraval].includes(id)) {
      if (id === deck) face.face('flat', 0x7c4339, 0, eave - 2.96, face.len, 3.06, 0.029)
      else for (let j = 0; j < 25; j++) face.ledge(id === sage ? 0xa7a28e : 0xd2ccc2,
        u, eave - j * 0.24, face.len, 0.019, 0.035, 0.017)
    }
    windowPane(face, u, bottom, width, rail ? 2.11 : 1.82, caps ? 2 : 3, 0.093, trim)
    if (rail) balcony(face, width + 0.69, bottom - 0.12, id === mauve ? iron : ivory, false)
    if (id === mauve || id === cream || id === rose || id === brown || id === pale)
      face.ledge(trim, u, bottom + 0.53, width, 0.068, 0.077, 0.18)
  }
  if (id === pink || id === cream)
    w.ledge(id === pink ? 0xbca595 : 0x9c8d7a, w.len / 2, eave - 1.33, id === pink ? 0.82 : 0.18, 3.1, 0.11, 0.04)
  if (id === chalk || id === taraval || id === sage)
    w.ledge(h.paint, w.len * 0.55, peak - 0.51, 0.81, 2.08, 0.87, -1.12)
}

function planter(w: Wall, parts: Part[], u: number, span: number, depth: number, paint: number, near: boolean) {
  const floor = w.b.at(...point(w, u, depth))
  block(w, parts, u, span, depth, depth + 0.02, floor - 0.34, floor + 0.68, paint, 0x84624b)
  if (!near) return
  for (let i = 0; i < 5; i++) w.ledge(0xccaa92, u, floor + 0.13 * i, span + 0.02, 0.017, depth + 0.05, depth / 2)
}

function gardens(w: Wall, parts: Part[], id: string, near: boolean) {
  if (id === ruby || id === lemon || id === mauve || id === white || id === brown || id === pale) {
    const x = id === brown || id === pale ? 1.98 : 1.92
    const depth = id === lemon ? 2.39 : id === ruby ? 2.27 : id === mauve ? 2.13 : 1.64
    planter(w, parts, x, id === lemon ? 0.73 : 0.46, depth, id === mauve || id === white || id === pale ? 0x91775e : 0x973c32, near)
    if (near && (id === lemon || id === white)) {
      for (let i = 0; i < 3; i++) shrub(w, x, 0.52 + 0.61 * i, id === white ? 1.42 : 2.19)
    }
  }
  if (near && id === sage) for (const u of [1.28, 3.58]) {
    const y = w.b.at(...point(w, u, 0.49))
    w.ledge(0x864433, u, y + 0.11, 0.54, 0.24, 0.48, 0.49)
    shrub(w, u, 0.49, 0.76)
  }
  if (near && (id === rose || id === brown || id === cream))
    shrub(w, 0.11, 1.29, id === rose ? 1.52 : id === brown ? 0.49 : 0.67)
  if (id === deck) planter(w, parts, 0.62, 1.23, 0.16, 0xebc4b0, near)
  if (id === taraval) for (const u of [0.83, 3.3]) {
    const y = w.b.at(...point(w, u, 0.58))
    block(w, parts, u, 0.14, 0.65, 0.14, y - 0.23, y + 1.69, 0x5f4d3b)
    if (near) for (const sign of [-1, 1]) {
      w.b.rod(0x5f4d3b, w.pt(u, y + 0.7, 0.58), w.pt(u + sign * 0.53, y + 1.56, 0.62), 0.107)
      w.b.solid('crown', 0x33452a, ...w.pt(u + sign * 0.49, y + 1.73, 0.67), 1.24, 0.87, 0.91)
    }
  }
}

function lower(w: Wall, h: PairHouse, id: string) {
  const { door, garage, span, eave, enamel, recess = 0, reach } = h
  const y = w.b.at(...point(w, garage, 0))

  if (id === sage || id === deck) {
    const back = panel(w, 0, w.len, -recess)
    const at = w.b.at(...point(back, door, 0))
    driveway(back, door, door, reach + recess, 0xbcb7ac, h.width)
    back.face('flat', 0x473d36, door - 0.56, at, 1.12, 2.21, 0.05)
    back.face('flat', id === sage ? ivory : 0x6e4436, door - 0.47, at + 0.04, 0.94, 2.06, 0.071)
    windowPane(back, door, at + 1, 0.71, 0.91, 1, 0.08, iron)
  } else pairEntry(w, h, id === taraval || id === chalk ? 'cross' : id === ruby || id === lemon ? 'round' : 'bars')
  if (id === taraval || id === chalk || id === deck) {
    windowPane(w, 0.67, eave - 4.51, 1.07, 1.09, 2, 0.06, iron)
    if (id === taraval) {
      windowPane(w, 5.89, eave - 5.02, 1.73, 1.47, 2, 0.083, 0x6f6763)
      return
    }
  }
  if (id === mauve || id === deck) {
    driveway(w, garage, h.cut, reach, 0xbfb8aa, span + 0.22)
    w.face('flat', enamel, garage - span / 2, y, span, 2.27, 0.054)
    if (id === deck) {
      for (let j = 1; j < 11; j++) w.ledge(0x733d34, garage - span / 2 + span * j / 11, y + 1.12, 0.025, 2.23, 0.038, 0.065)
      w.ledge(iron, garage - 0.95, y + 1.18, 0.49, 0.06, 0.11, 0.116)
    }
    if (id === mauve) for (const k of [-1.5, -0.5, 0.5, 1.5]) {
      w.ledge(0xf1ded0, garage + k * 1.11, y + 1.02, 0.43, 1.79, 0.06, 0.081)
      w.ledge(0x895c52, garage + k * 1.11, y + 1.02, 0.35, 1.71, 0.045, 0.121)
    }
  } else {
    const panels = id === sage || id === yellow || id === lemon || id === ruby ? 0xd6cfc4 :
      id === cream ? 0x493936 : enamel
    pairDrive(w, h, panels, id === cream || id === sage || id === brown ? 0 : span > 4 ? 6 : 3)
    if (id === brown) windowPane(w, garage, y + 1.63, span - 0.28, 0.37, 4, 0.22, enamel)
    if (span > 4) for (const k of [-1, 1])
      w.ledge(enamel, garage + k * span / 4, y + 1.1, 0.073, 2.21, 0.063, 0.123)
  }
  if (span < 4) return
  const brick = id === brown || id === ruby ? 0x8a3d36 : id === yellow ? 0xb3854f : 0x957967
  for (const [u, width] of [[0.12, 0.24], [garage - span / 2 - 0.19, 0.37], [w.len - 0.17, 0.34]]) {
    w.ledge(brick, u, eave - 4.38, width, 3.01, 0.13, 0.043)
    for (let i = 0; i < 22; i++) w.ledge(0xc6ab92, u, eave - 2.96 - i * 0.136, width, 0.017, 0.046, 0.119)
  }
  w.ledge(brick, w.len / 2, eave - 2.82, w.len, 0.31, 0.23, 0.086)
}

export function santiago42East(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const { id, p } = lot, h = homes.get(id)
  if (!h) return campus(b, lot, near, parts)
  if (h.count !== p.length || h.anchor !== p[0][0]) return
  const tile = id === rose ? 0x79343c : id === ruby || id === mauve ? 0x694740 : id === cream ? 0x463c3b :
    id === lemon ? 0x8c7775 : 0x535558
  const { w, l, r } = id === ruby || id === lemon ? pairedCaps(b, lot, parts, h, tile) :
    pairedRooms(b, lot, parts, h, tile)
  gardens(w, parts, id, near)
  if (id === deck) {
    // The third floor is set back behind the open balcony.
    block(w, parts, w.len / 2, w.len, -1.45, 11.61, h.eave, 41.04, h.paint)
    const upperWall = panel(w, 0, w.len, -1.45)
    w.ledge(0xb67268, w.len / 2, 37.78, w.len, 0.28, 2.46, -0.37)
    if (near) {
      railing(w, w.len / 2, 37.96, w.len - 0.16, 0.75, 0x84463e)
      for (const u of [1.83, 5.73]) windowPane(upperWall, u, 38.49, 2.72, 1.94, 3, 0.06, iron)
    }
  }
  if (near) {
    upper(w, l, r, h, id)
    lower(w, h, id)
    if (id === taraval) {
      const side = new Wall(b, ...p[1], ...p[2])
      for (const u of [6.82, 10.17]) {
        const y = b.at(...point(side, u, 0))
        paneled(side, u, h.span, y, h.enamel, 0xe3dacb)
        driveway(side, u, u, 6.11, 0xbcb5aa, 2.82)
        windowPane(side, u, h.eave - 2.34, 1.65, 1.86, 2, 0.044, iron)
      }
      windowPane(side, 1.67, h.eave - 2.34, 2.11, 1.86, 3, 0.044, iron)
      windowPane(side, 1.74, h.eave - 4.36, 2.61, 0.87, 3, 0.044, iron)
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
