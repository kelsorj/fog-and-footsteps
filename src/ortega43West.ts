import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, shrub, windowPane, type Part } from './houseDetails'
import { block } from './surveyDetails'
import { balcony, garageArch } from './rowHouse'
import { entry } from './judahShops'
import { driveway } from './forestView'
import { meshFence, quoins, pairedCap, pairedRooms, pairDrive, pairEntry, type PairHouse } from './avenuePair'
import { stone } from './vicenteWest'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0116827', { anchor: -8811.23, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xf4efdc,
    paint: 0xede7d8, roof: 'hip', eave: 29.13, peak: 30.37, door: 2.03, garage: 5.92, cut: 6.8, reach: 6.82,
    enamel: 0xb8937b, span: 2.64, width: 1.52, recess: 0.3 }],
  ['0115701', { anchor: -8823.31, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xe1d4bb,
    paint: 0xb8ab94, roof: 'flat', eave: 29.01, peak: 29.76, door: 1.94, garage: 5.9, cut: 6.42, reach: 6.84,
    enamel: 0xe4dccc, span: 2.66, width: 1.53, recess: 0.32 }],
  ['0121192', { anchor: -8824.05, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xeae4dc,
    paint: 0xbdae8d, roof: 'hip', eave: 29, peak: 30.08, door: 1.72, garage: 5.46, cut: 5.74, reach: 6.81,
    enamel: 0xe5d8bd, span: 2.62, width: 1.53, recess: 0.94 }],
  ['0125138', { anchor: -8813.61, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xf4eee5,
    paint: 0xac9b89, roof: 'hip', eave: 28.77, peak: 30.02, door: 1.93, garage: 5.57, cut: 5.94, reach: 6.91,
    enamel: 0xf5f1e9, span: 2.58, width: 1.5, recess: 0.32 }],
  ['0114032', { anchor: -8825.59, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0x373031,
    paint: 0xd2a093, roof: 'flat', eave: 28.62, peak: 29.3, door: 2.02, garage: 5.76, cut: 6.59, reach: 6.85,
    enamel: 0xf6eee2, span: 2.65, width: 1.51, recess: 0.41 }],
  ['0124435', { anchor: -8815.36, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xf0ece7,
    paint: 0xa69e90, roof: 'gable', eave: 28.54, peak: 29.85, door: 1.9, garage: 5.54, cut: 7.24, reach: 6.83,
    enamel: 0xe9e3d6, span: 2.65, width: 1.48, recess: 0.29 }],
  ['0125332', { anchor: -8827.18, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0x3c3533,
    paint: 0x9db791, roof: 'gable', eave: 28.43, peak: 29.7, door: 1.78, garage: 5.26, cut: 5.9, reach: 6.78,
    enamel: 0xb5c2a1, span: 2.54, width: 1.41, recess: 0.29 }],
  ['0115474', { anchor: -8816.79, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xe2dccc,
    paint: 0xe5dbc0, roof: 'flat', eave: 28.27, peak: 29.06, door: 1.93, garage: 5.75, cut: 6.63, reach: 6.92,
    enamel: 0xe4c9a6, span: 2.62, width: 1.48, recess: 0.31 }],
  ['0122645', { anchor: -8828.68, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xf2eee6,
    paint: 0xa4999b, roof: 'hip', eave: 28.11, peak: 29.22, door: 1.86, garage: 5.63, cut: 6.25, reach: 6.89,
    enamel: 0x662934, span: 2.61, width: 1.51, recess: 0.24 }],
  ['0116385', { anchor: -8829.53, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xf1e8de,
    paint: 0xe4d5a6, roof: 'flat', eave: 28.02, peak: 28.81, door: 1.97, garage: 5.82, cut: 5.92, reach: 7,
    enamel: 0x682331, span: 2.65, width: 1.49, recess: 0.22 }],
  ['0120782', { anchor: -8830.35, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0x382f31,
    paint: 0xe0dfdc, roof: 'hip', eave: 27.83, peak: 28.91, door: 1.9, garage: 5.82, cut: 6.84, reach: 6.8,
    enamel: 0xf5f5f1, span: 2.67, width: 1.54, recess: 0.29 }],
  ['0122316', { anchor: -8819.87, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xe9e4e1,
    paint: 0xbfb59b, roof: 'hip', eave: 27.8, peak: 28.93, door: 1.93, garage: 5.6, cut: 6.62, reach: 6.86,
    enamel: 0xe3e2df, span: 2.54, width: 1.46, recess: 0.3 }],
  ['0115493', { anchor: -8831.96, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xebeae4,
    paint: 0x939eaa, roof: 'flat', eave: 27.69, peak: 28.32, door: 1.98, garage: 5.93, cut: 6.33, reach: 6.84,
    enamel: 0xe2dfd8, span: 2.67, width: 1.56, recess: 0.23 }],
  ['0121658', { anchor: -8832.82, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xece8df,
    paint: 0x878462, roof: 'gable', eave: 27.7, peak: 29.04, door: 1.8, garage: 5.55, cut: 6.39, reach: 6.73,
    enamel: 0xf0e7d1, span: 2.59, width: 1.46, recess: 0.26 }],
  ['0036775', { anchor: -8833.49, count: 12, edge: 10, outline: 'plain', project: 'left', trim: 0x384757,
    paint: 0xa4c2d3, roof: 'gable', eave: 27.49, peak: 28.85, door: 1.96, garage: 5.86, cut: 6.46, reach: 6.83,
    enamel: 0x2f4857, span: 2.68, width: 1.49, recess: 0.37 }],
  ['0115627', { anchor: -8834.33, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xf2e6e1,
    paint: 0xd1b2a5, roof: 'flat', eave: 27.38, peak: 28.06, door: 1.92, garage: 5.77, cut: 6.06, reach: 6.76,
    enamel: 0xc8a696, span: 2.64, width: 1.52, recess: 0.27 }],
  ['0123171', { anchor: -8823.62, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xf1f3ee,
    paint: 0xd5e0e1, roof: 'hip', eave: 27.26, peak: 28.27, door: 1.68, garage: 5.56, cut: 6.61, reach: 6.81,
    enamel: 0xf3f2ec, span: 2.57, width: 1.07, recess: 0.19 }],
  ['0118036', { anchor: -8836.03, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0x3a312b,
    paint: 0xddd0b2, roof: 'flat', eave: 27.02, peak: 27.77, door: 1.93, garage: 5.92, cut: 6.8, reach: 6.72,
    enamel: 0xad8960, span: 2.57, width: 1.48, recess: 0.33 }],
  ['0121289', { anchor: -8836.6, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0x344e44,
    paint: 0xe8e8e0, roof: 'gable', eave: 26.78, peak: 28.11, door: 1.83, garage: 5.53, cut: 5.8, reach: 6.8,
    enamel: 0x364c40, span: 2.62, width: 1.44, recess: 0.32 }],
  ['0119898', { anchor: -8837.51, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xf7f3ec,
    paint: 0x82a994, roof: 'flat', eave: 26.49, peak: 27.32, door: 1.9, garage: 5.87, cut: 6.64, reach: 7,
    enamel: 0x43524b, span: 2.62, width: 1.56, recess: 0.79 }],
  ['0136800', { anchor: -8838.17, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xe9e4d7,
    paint: 0xded8c8, roof: 'flat', eave: 25.97, peak: 26.77, door: 6.08, garage: 1.95, cut: 1.77, reach: 6.74,
    enamel: 0x4e6457, span: 2.63, width: 1.47, recess: 0.31 }],
  ['0095617', { anchor: -8815.54, count: 4, edge: 3, outline: 'plain', project: 'left', trim: 0xe0e4e1,
    paint: 0x86a78b, roof: 'flat', eave: 28.43, peak: 29.1, door: 1.69, garage: 5.82, cut: 5.64, reach: 2.3,
    enamel: 0x597765, span: 2.69, width: 1.46, recess: 0.3 }],
])

const cream = '0116827', buff = '0115701', khaki = '0121192', rock = '0125138'
const pink = '0114032', gray = '0124435', sage = '0125332', stepped = '0115474'
const mauve = '0122645', wine = '0116385', white = '0120782', tan = '0122316'
const slate = '0115493', olive = '0121658', blue = '0036775', rose = '0115627'
const mist = '0123171', sand = '0118036', spruce = '0121289', mint = '0119898'
const pacheco = '0136800', ortega = '0095617'

export const ortega43WestSite = (id: string) => homes.has(id)

function siding(w: Wall, eave: number, color: number) {
  for (let j = 0; j < 20; j++)
    w.ledge(color, w.len / 2, eave - 2.88 + j * 0.18, w.len, 0.026, 0.041, 0.011)
}

export function ortega43West(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const { eave, peak, paint, trim, door, width, recess = 0, reach, garage, span } = h
  const tile = [cream, khaki, rock, sage, tan].includes(id) ? 0x936948 : id === gray ? 0x6c463d : 0x454349
  const { w, l, r } = h.roof === 'hip' ? pairedCap(b, lot, parts, h, tile, true) : pairedRooms(b, lot, parts, h, tile)
  const mid = l.len / 2, y = eave - 2.51
  const corner = id === pacheco || id === ortega
  if (id === rock) {
    for (const x of [0.08, w.len - 0.08])
      meshFence(new Wall(b, ...point(w, x, 0.11), ...point(w, x, reach)), parts, near, iron)
    meshFence(panel(w, 0.08, 3.64, reach), parts, near, iron)
    meshFence(panel(w, 3.64, w.len - 0.08, reach), parts, near, iron)
  }
  if (id === mauve || id === tan || id === white) {
    const x = id === tan ? 3.51 : w.len - 0.105
    const base = b.at(...point(w, x, reach))
    block(w, parts, x, 0.19, reach, reach, base - 0.52, base + 0.27, id === mauve ? 0x91867e : 0x965549)
  }
  if (id === khaki || id === cream) {
    const color = id === cream ? 0x995e48 : 0x682e2b
    const x = id === cream ? w.len - 0.11 : 3.43
    const base = b.at(...point(w, x, reach))
    block(w, parts, x, 0.19, reach, reach, base - 0.51, base + (id === cream ? 0.46 : 1.48), color)
    if (id === khaki) {
      block(w, parts, x / 2, x, reach, 0.14, base - 0.33, base + 1.42, color)
      if (near) for (let j = 0; j < 20; j++)
        w.ledge(0x764440, 0.1 + j * 0.17, base + 0.68, 0.13, 1.46, 0.055, reach)
    }
  }
  if (corner) {
    const side = id === ortega ? new Wall(b, ...p[2], ...p[3]) : new Wall(b, ...p[1], ...p[2])
    if (id === ortega) {
      for (let j = -2; j < 6; j++) {
        const x = (j + 0.5) * side.len / 6, base = b.at(...point(side, x, 3))
        block(side, parts, x, side.len / 6, 3, 0.14, base - 0.32, base + 1.62, 0x635551)
        if (near) for (let k = -6; k <= 6; k++)
          side.ledge(0x796963, x + k * side.len / 78, base + 0.77, 0.156, 1.72, 0.046, 3)
      }
    }
    if (near) {
      const color = id === ortega ? 0x65876d : 0xb9b3a5
      for (const wall of [side, l, r]) siding(wall, eave, color)
      stone(side, 0, side.len, lot.base - 0.42, eave - 3, true)
      if (id === ortega) {
        for (const [x, span, lift] of [[0.76, 1.24, 0], [6.58, 0.92, 0.84], [9.27, 1.83, 0.84], [14.89, 1.46, 0]])
          windowPane(side, x, y + lift, span, 1.85 - lift, span < 1 ? 1 : 2, 0.071, trim)
        for (const x of [0.78, 2.34, 4.21, 6.05, 8.16, 11.84, 13.39, 14.51])
          shrub(side, x, 1.36, 2.74)
      } else {
        for (const x of [1.38, 5.32, 10.93]) windowPane(side, x, y + 0.25, 1.49, 1.48, 2, 0.071, trim)
        windowPane(side, 6.82, y - 2.21, 1.41, 1.04, 2, 0.07, trim)
      }
    }
  }
  if (near) {
    const lights = [buff, khaki, sage, tan, slate, blue, wine, spruce, pacheco].includes(id)
    const infill = [cream, wine, blue, sand, spruce, mint, pacheco, ortega].includes(id) ? 0xe7e2d9
      : id === pink || id === gray ? paint : h.enamel
    const base = pairDrive(w, h, infill, lights ? id === blue ? 3 : 2 : 0)
    const rounded = [cream, khaki, rock, gray, sage, mauve, white, tan, blue].includes(id)
    if (rounded) garageArch(w, door, width, base, paint)
    if (id === mist || id === blue || id === pink || id === sand || id === mint) {
      const back = panel(w, 0, w.len, -recess)
      entry(back, door, id === mist ? 0.96 : 1.32, 2.24, id === sand ? 0x8f6c51 : id === mist ? 0xd5dae1 : 0x272628)
      driveway(back, door, door, reach + recess, 0xb5afa6, width)
      if (id === mist || id === sand) {
        const color = id === mist ? 0x858285 : 0xbba785
        back.face('flat', color, door - 0.41, base, 0.82, id === mist ? 1.97 : 1.57, 0.126)
        if (id === sand) for (let i = -5; i <= 5; i++)
          back.ledge(iron, door + i * 0.11, base + 1.07, 0.034, 2.16, 0.036, 0.153)
      }
      if (id === mist) windowPane(w, 2.95, base + 1.16, 0.58, 1.18, 1, 0.069, trim)
    } else pairEntry(w, h, rounded ? 'round' : [wine, rose, olive, stepped].includes(id) ? 'cross' : 'bars')
    if (corner || id === rock) {
      const left = Math.min(door - width / 2, garage - span / 2)
      const right = Math.max(door + width / 2, garage + span / 2)
      const start = id === pacheco ? garage + span / 2 : door + width / 2
      const end = id === pacheco ? door - width / 2 : garage - span / 2
      for (const [a, z] of [[0, left], [start, end], [right, w.len]])
        stone(w, a, z, base - 0.32, eave - 3, corner)
      stone(w, 0, w.len, base + 2.54, eave - 3, corner)
      if (id === rock) for (const room of [l, r]) stone(room, 0, room.len, y - 0.29, eave - 0.07, false)
    }
    for (const room of [l, r]) {
      const wide = room === (id === pacheco ? r : l)
      const size = wide ? 2.35 : id === pacheco ? 1.07 : 1.79
      const x = room === l && id === pacheco ? 0.8 : mid
      const bottom = y + (wide ? 0 : 0.16), tall = wide ? 1.85 : 1.55
      windowPane(room, x, bottom, size, tall, wide ? 3 : 2, 0.073, trim)
      if ([pink, gray, sage, rock, sand, blue, spruce, mint, white].includes(id) || wide && [slate, rose, mist].includes(id))
        room.ledge(trim, x, bottom + 0.42, size, 0.055, 0.041, 0.153)
      if (id === olive || id === blue && wide || id === slate && !wide) {
        for (let j = 1; j < 7; j++)
          room.ledge(trim, x + (j / 7 - 0.5) * size, bottom + tall / 2, 0.023, tall, 0.032, 0.152)
        room.ledge(trim, x, bottom + tall / 2, size, 0.03, 0.031, 0.152)
      }
      if ([stepped, pink, buff, mint].includes(id) || wide && id === pacheco || !wide && id === rose)
        room.ledge(id === pink ? 0xb08273 : trim, x, bottom + tall + 0.12, size + 0.47, 0.131, 0.54, 0.243)
      if (id === khaki || !wide && [cream, gray, sage, olive, blue, rose, sand].includes(id))
        room.ledge(id === khaki ? 0x8d4437 : trim, x, bottom - 0.084, size + 0.36, 0.128, 0.36, 0.171)
      if (wide && [cream, white, tan, olive, blue, mist, pacheco].includes(id) || !wide && id === mauve)
        balcony(room, size + 0.29, bottom, [white, blue, mauve, pacheco].includes(id) ? iron : ivory, id === tan || id === cream)
    }
    if (id === olive) {
      w.face('flat', 0x292626, garage - span / 2, base - 0.12, span, 2.35, 0.129)
      w.ledge(ivory, garage, base + 2.27, span + 0.11, 0.091, 0.082, 0.146)
    }
    if (id === rose || id === spruce) for (const s of [-1, 1]) {
      const x = garage + s * 0.62
      w.ledge(iron, x, base + 1.93, 0.53, 0.23, 0.046, 0.126)
      for (const dx of [-0.14, 0, 0.14]) w.ledge(h.enamel, x + dx, base + 1.93, 0.053, 0.24, 0.036, 0.161)
    }
    if (id === slate || id === mist || id === tan) r.ledge(ivory, mid, y + 0.08, 2.13, 0.16, 0.42, 0.19)
    if (id === olive) quoins(l, eave - 2.91, ivory)
    if (id === wine) {
      for (const room of [l, r]) room.ledge(0x8d4039, mid, peak - (room === l ? 0.18 : 0.46), room.len, 0.085, 0.128, 0.058)
      r.ledge(0x732c34, mid, eave - 0.48, 2.13, 0.38, 0.83, 0.403)
    }
    if (h.roof === 'gable') {
      for (const x of [0, l.len]) b.rod(trim, l.pt(x, eave, 0.126), l.pt(mid, peak, 0.126), 0.07)
      l.ledge(iron, mid, eave + 0.47, 0.27, 0.39, 0.086, 0.133)
      for (let k = -2; k <= 2; k++) l.ledge(paint, mid, eave + 0.47 + k * 0.076, 0.304, 0.027, 0.039, 0.183)
    }
    if (id === white || id === rose || id === rock) {
      for (const x of [0.41, 3.33]) shrub(w, x, 1.92, 0.62)
    }
    if ([rock, sage, stepped, wine, slate, olive, rose, mint, pacheco].includes(id)) {
      for (const x of id === pacheco ? [3.39] : [0.46, 3.39]) shrub(w, x, 1.07, id === pacheco || id === mint ? 2.43 : id === slate ? 1.68 : 0.98)
      if (id === pacheco) shrub(w, 4.38, 1.12, 2.11)
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
