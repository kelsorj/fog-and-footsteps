import { type Batch, type Building, Wall } from './geometry'
import { arch, iron, ivory, panel, point, shrub, windowPane, type Part } from './houseDetails'
import { block, projection } from './surveyDetails'
import { balcony, garageArch, roomRoof, streetShell } from './rowHouse'
import { pickets } from './escondido'
import { entry } from './judahShops'
import { driveway } from './forestView'
import { fanlights, gallery, pairedCap, pairedRooms, pairDrive, pairEntry, quoins, shutters, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0132155', { anchor: -8753.31, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf1eadc,
    paint: 0x6795d1, roof: 'hip', eave: 27.68, peak: 28.83, door: 2.41, garage: 5.75, cut: 5.76, reach: 4.96,
    enamel: 0x86623b, span: 2.68, width: 1.45, recess: 0.35 }],
  ['0140396', { anchor: -8751.39, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x292d3c,
    paint: 0xe6e6e2, roof: 'flat', eave: 27.91, peak: 28.96, door: 5.67, garage: 1.93, cut: 1.21, reach: 7.72,
    enamel: 0x222c40, span: 2.63, width: 1.77, recess: 0.42 }],
  ['0138748', { anchor: -8752.28, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xefe6da,
    paint: 0xaa9c8a, roof: 'flat', eave: 27.99, peak: 28.77, door: 1.83, garage: 5.84, cut: 4.63, reach: 7.62,
    enamel: 0xf3eee5, span: 2.64, width: 1.51, recess: 0.68 }],
  ['0145169', { anchor: -8753.05, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf2ecde,
    paint: 0x515f50, roof: 'gable', eave: 28.19, peak: 29.68, door: 5.27, garage: 1.69, cut: 1.83, reach: 7.62,
    enamel: 0x39483e, span: 2.46, width: 1.59, recess: 0.48 }],
  ['0143335', { anchor: -8753.84, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x3b3735,
    paint: 0xab9d8c, roof: 'hip', eave: 28.33, peak: 29.55, door: 1.99, garage: 5.71, cut: 5.15, reach: 7.61,
    enamel: 0xece9da, span: 2.56, width: 1.55, recess: 0.36 }],
  ['0071254', { anchor: -8754.64, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xe6e9e1,
    paint: 0xd4e9de, roof: 'flat', eave: 28.44, peak: 29.21, door: 5.24, garage: 1.88, cut: 1.17, reach: 7.52,
    enamel: 0xf2f6ea, span: 2.56, width: 1.54, recess: 0.46 }],
  ['0106675', { anchor: -8766.43, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0x323639,
    paint: 0x97ae96, roof: 'hip', eave: 28.51, peak: 29.76, door: 1.88, garage: 5.75, cut: 4.56, reach: 7.52,
    enamel: 0x314b3b, span: 2.51, width: 1.49, recess: 0.38 }],
  ['0145827', { anchor: -8756.29, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xece8dd,
    paint: 0x476343, roof: 'gable', eave: 28.67, peak: 29.97, door: 5.26, garage: 1.8, cut: 1.62, reach: 7.86,
    enamel: 0xe9e5dd, span: 2.53, width: 1.53, recess: 0.36 }],
  ['0143944', { anchor: -8757.0, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x704842,
    paint: 0xe6d8c5, roof: 'flat', eave: 28.79, peak: 29.59, door: 2.11, garage: 5.75, cut: 4.74, reach: 7.53,
    enamel: 0x923f38, span: 2.58, width: 1.42, recess: 0.36 }],
  ['0140328', { anchor: -8757.79, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xeae0cc,
    paint: 0xc4af94, roof: 'hip', eave: 28.95, peak: 29.96, door: 5.08, garage: 1.89, cut: 1.55, reach: 7.51,
    enamel: 0xab9a82, span: 2.58, width: 1.44, recess: 0.23 }],
  ['0142989', { anchor: -8769.63, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xe5e6e0,
    paint: 0xadbfba, roof: 'hip', eave: 29.03, peak: 30.18, door: 2.09, garage: 5.83, cut: 5.13, reach: 7.48,
    enamel: 0xd3d9d7, span: 2.56, width: 1.56, recess: 0.28 }],
  ['0142783', { anchor: -8759.28, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf1ece3,
    paint: 0xd4ceca, roof: 'flat', eave: 29.12, peak: 29.91, door: 5.68, garage: 1.82, cut: 1.34, reach: 7.61,
    enamel: 0xece5df, span: 2.57, width: 1.51, recess: 0.37 }],
  ['0118916', { anchor: -8770.95, count: 8, edge: 0, outline: 'plain', project: 'right', trim: 0xf1efe9,
    paint: 0xcbbbad, roof: 'gable', eave: 29.14, peak: 30.88, door: 5.34, garage: 1.9, cut: 1.66, reach: 7.6,
    enamel: 0xece9e2, span: 2.54, width: 1.37, recess: 0.48 }],
  ['0085546', { anchor: -8758.25, count: 8, edge: 6, outline: 'plain', trim: 0xe9e6dd,
    paint: 0xd9d1c7, roof: 'slope', eave: 29.28, peak: 30.11, door: 5.4, garage: 1.97, cut: 1.62, reach: 7.4,
    enamel: 0xedebe3, span: 2.58, width: 1.54, recess: 0.4 }],
  ['0119278', { anchor: -8759.68, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xf3eee4,
    paint: 0x3d506b, roof: 'hip', eave: 29.38, peak: 30.68, door: 5.71, garage: 1.91, cut: 2.09, reach: 7.55,
    enamel: 0xe4e3d7, span: 2.63, width: 1.53, recess: 0.58 }],
  ['0125913', { anchor: -8760.43, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xf9f3e9,
    paint: 0xe0d5be, roof: 'hip', eave: 29.49, peak: 30.63, door: 5.56, garage: 1.88, cut: 1.45, reach: 7.54,
    enamel: 0xeee8db, span: 2.55, width: 1.47, recess: 0.41 }],
  ['0142631', { anchor: -8762.39, count: 4, edge: 1, outline: 'plain', project: 'left', trim: 0xecece3,
    paint: 0x9aab9e, roof: 'gable', eave: 29.54, peak: 30.94, door: 1.91, garage: 5.65, cut: 5.89, reach: 7.58,
    enamel: 0xf0eee7, span: 2.53, width: 1.55, recess: 0.36 }],
  ['0073536', { anchor: -8776.6, count: 12, edge: 0, outline: 'plain', trim: 0x393e44,
    paint: 0xefefea, roof: 'slope', eave: 29.67, peak: 30.76, door: 2.03, garage: 5.56, cut: 5.22, reach: 5.91,
    enamel: 0xe8e9e2, span: 2.58, width: 1.67, recess: 0.89 }],
  ['0116057', { anchor: -8764.51, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xaab4c1,
    paint: 0xe7e7df, roof: 'slope', eave: 29.76, peak: 30.83, door: 1.86, garage: 5.72, cut: 5.29, reach: 4.64,
    enamel: 0x778bad, span: 2.59, width: 1.46, recess: 0.36 }],
  ['0143190', { anchor: -8778.88, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x453b38,
    paint: 0xbeaa95, roof: 'hip', eave: 29.76, peak: 30.88, door: 5.34, garage: 1.82, cut: 1.57, reach: 5.15,
    enamel: 0xe2dac5, span: 2.58, width: 1.45, recess: 0.37 }],
  ['0140530', { anchor: -8768.83, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf1ece2,
    paint: 0xc4bfb9, roof: 'flat', eave: 29.87, peak: 30.51, door: 5.75, garage: 1.88, cut: 1.45, reach: 5.22,
    enamel: 0xbfbab3, span: 2.56, width: 1.53, recess: 0.38 }],
  ['0144500', { anchor: -8780.34, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf5f1e6,
    paint: 0xdfddda, roof: 'hip', eave: 29.88, peak: 30.88, door: 5.68, garage: 1.92, cut: 1.8, reach: 5.28,
    enamel: 0xe6e2df, span: 2.59, width: 1.46, recess: 0.37 }],
])

const noriega = '0132155', charcoal = '0140396', taupe = '0138748', sage = '0145169'
const vine = '0143335', mist = '0071254', pale = '0106675', pine = '0145827'
const salmon = '0143944', tan = '0140328', ice = '0142989', rose = '0142783'
const sand = '0118916', porch = '0085546', navy = '0119278', buff = '0125913'
const celadon = '0142631', veranda = '0073536', white = '0116057', bronze = '0143190'
const gray = '0140530', ortega = '0144500'

export const noriega43EastSite = (id: string) => homes.has(id)

function clapboard(w: Wall, y: number, color: number) {
  for (let i = 0; i < 14; i++) w.ledge(color, w.len / 2, y + i * 0.206, w.len, 0.024, 0.047, 0.012)
}

function corner(b: Batch, lot: Building, parts: Part[], near: boolean, h: PairHouse) {
  const { p } = lot, { eave } = h, mustard = 0xb58b47
  // The garage opens onto Noriega. The white fence follows the longer wall on 43rd.
  const w = streetShell(b, lot, parts, h)
  const l = panel(w, 0, w.len / 2, 0)
  const r = projection(w, parts, w.len * 0.75, w.len / 2, eave - 2.91, eave, mustard)
  block(w, parts, h.door, h.width + 0.21, 0.028, 0.52, eave - 2.91, eave, h.paint)
  const side = new Wall(b, ...p[1], ...p[2])
  roomRoof(panel(w, 0, w.len, 0.53), parts, h, 'hip', 0x453b36, h.peak, side.len)
  const sill = eave - 2.91
  side.face('flat', mustard, 0, sill, side.len, 2.91, 0.023)
  side.ledge(ivory, side.len / 2, sill, side.len, 0.21, 0.085, 0.05)
  block(w, parts, 4.19, 0.87, 0.82, 0.91, sill - 0.4, eave + 1.21, 0x9a7237, iron)
  const dormer = panel(side, 5.59, 8.46, 0.04)
  roomRoof(dormer, parts, { ...h, paint: mustard }, 'gable', 0x523b2e, eave + 0.89, 2.42)
  pickets(panel(side, -1.42, side.len + 7.73, 3.25), parts, near)
  pickets(panel(w, w.len - 0.31, w.len + 3.23, 1.42), parts, near)
  if (near) {
    pairDrive(w, h, h.enamel, 0)
    pairEntry(w, h, 'bars')
    clapboard(r, sill + 0.12, 0x916933)
    clapboard(side, sill + 0.12, 0x916933)
    windowPane(l, l.len / 2, eave - 2.45, 2.59, 1.81, 3, 0.075, ivory)
    windowPane(r, 2.11, eave - 2.45, 1.85, 1.81, 2, 0.072, ivory)
    shutters(r, eave - 2.45, 1.82, ivory, true)
    for (const x of [0.93, 7.02]) {
      windowPane(side, x, eave - 2.45, 1.68, 1.85, 2, 0.095, ivory)
      const wall = panel(side, x - 1.43, x + 1.43, 0.07)
      if (x > 1) shutters(wall, eave - 2.45, 1.71, ivory, true)
      else wall.ledge(ivory, 2.53, eave - 1.55, 0.46, 1.81, 0.08, 0.07)
    }
    for (const x of [4.19, 10.58]) {
      windowPane(side, x, eave - 4.93, 1.24, 1.43, 2, 0.078, ivory)
      for (let j = -3; j <= 3; j++) side.ledge(ivory, x + j * 0.142, eave - 4.23, 0.03, 1.39, 0.038, 0.181)
    }
  }
}

export function noriega43East(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  if (id === noriega) {
    corner(b, lot, parts, near, h)
    lot.top = Math.max(...parts.map(part => part.top))
    return recordProfile(lot, parts)
  }
  const { eave, peak, paint, trim, garage, door, width, recess = 0, reach } = h
  const tile = [sage, pale, sand, porch, bronze, buff].includes(id) ? 0x795547 : 0x474850
  const dark = 0x505563
  const { w, l, r } = h.roof === 'hip' ? pairedCap(b, lot, parts, h, tile, h.project === 'left')
    : pairedRooms(b, lot, parts, h, tile, id === charcoal ? dark : paint)
  const front = h.project === 'right' ? r : l
  const mid = l.len / 2, y = eave - 2.53
  if (id === charcoal) {
    block(l, parts, 0.32, 0.67, 0.05, 0.92, peak - 0.18, peak + 1.17, dark)
    block(l, parts, 0.32, 0.79, 0.11, 1, peak + 1.15, peak + 1.26, iron)
  }
  if (id === ortega) {
    const side = new Wall(b, ...p[1], ...p[2])
    pickets(panel(side, -0.13, side.len + 0.34, 2.19), parts, near)
    pickets(panel(w, w.len - 0.22, w.len + 2.17, 0.17), parts, near)
    if (near) {
      for (const x of [1.53, 9.62]) windowPane(side, x, y + 0.03, 1.68, 1.71, 2, 0.072, ivory)
      for (const x of [2.29, 6.4, 8.11]) windowPane(side, x, y - 2.53, 1.25, 1.4, 2, 0.07, ivory)
    }
  }
  if (near) {
    const glass = [taupe, mist, tan, rose, sand, porch, buff, celadon, veranda].includes(id)
    const infill = [taupe, vine, mist, pale, pine, salmon, porch, navy, celadon].includes(id) ? paint
      : id === charcoal ? 0xe2e3e7 : h.enamel
    const base = pairDrive(w, h, infill, glass ? id === taupe || id === rose || id === porch ? 3 : 2 : 0)
    if ([mist, pine, salmon, tan, porch, navy, buff, bronze].includes(id)) {
      const color = [pine, navy].includes(id) ? ivory : 0x5a4f44
      for (const x of [garage - h.span / 2 - 0.23, garage + h.span / 2 + 0.23])
        for (const s of [-1, 1]) for (const a of [-1, 1])
          b.rod(color, w.pt(x, base + 1.72 + s * 0.116, 0.081), w.pt(x + a * 0.116, base + 1.72, 0.081), 0.03)
    }
    if (id === buff) w.ledge(h.enamel, garage, base + 1.61, 0.89, 0.49, 0.073, 0.229)
    if (id === pale || id === salmon || id === pine || id === taupe)
      for (const s of [-1, 1]) w.ledge(h.enamel, garage + s * 0.43, base + 1.12, 0.082, 2.2, 0.068, 0.092)
    if (id === bronze) fanlights(w, h, base, 2)
    if (id === pale || id === veranda || id === sand) {
      const at = panel(w, 0, w.len, -recess)
      if (id === veranda) garageArch(w, door, width, base, paint)
      entry(at, door, width - 0.09, 2.19, 0x392d24)
      driveway(at, door, door, reach + recess, 0xb7ac9b, width)
    } else {
      const rounded = [mist, ice, buff, white].includes(id)
      if (rounded) garageArch(w, door, width, base, paint)
      pairEntry(w, h, rounded ? 'round' : [vine, pine, salmon, tan, porch, bronze, gray, ortega].includes(id) ? 'cross' : 'bars')
    }
    if (id === charcoal) for (const sign of [-1, 1]) for (let i = 0; i < 3; i++)
      w.ledge(iron, door + sign * (1.11 + i * 0.18), base + 1.62, 0.046, 1.29, 0.06, 0.04)
    if (id === porch || id === veranda) gallery(w, eave)
    if (id === navy) {
      arch(l, mid, eave - 0.08, 1.54, 0.136, 0.49, 0.116, ivory, paint)
      l.ledge(ivory, mid, eave, 3.17, 0.099, 0.19, 0.07)
    }
    if (id === pine || id === sage || id === navy) quoins(front, eave - 2.91, paint)
    if (h.roof === 'gable') {
      if (id === sand) {
        for (let j = 0; j < 8; j++) r.ledge(0xb6a698, mid, eave + j * 0.2, r.len * (1 - j * 0.2 / (peak - eave)), 0.024, 0.048, 0.109)
      } else {
        for (const x of [0, front.len])
          b.rod(ivory, front.pt(x, eave, 0.11), front.pt(mid, peak, 0.11), 0.084)
        front.ledge(ivory, mid, eave, front.len, 0.1, 0.16, 0.077)
        if (id === pine) {
          front.ledge(ivory, mid, eave + 0.53, 0.38, 0.45, 0.061, 0.106)
          for (let i = 0; i < 5; i++)
            front.ledge(0x9fa39a, mid, eave + 0.41 + i * 0.06, 0.25, 0.023, 0.04, 0.15)
        } else arch(front, mid, eave + 0.3, 0.316, 0.054, 0.27, 0.139, ivory, iron)
      }
    }
    for (const room of [l, r]) {
      const main = room === front
      const same = id === porch || id === veranda
      const wide = !same && main && id !== sand && id !== tan || room === l && id === sand
      const size = wide ? id === white ? 1.92 : 2.38 : same ? 1.63 : 1.62
      const bottom = y + (wide || same ? 0 : 0.127)
      const accent = id === vine && !main || id === charcoal && main ? ivory : trim
      if (id === sand) clapboard(room, eave - 2.81, 0xa99b8c)
      windowPane(room, mid, bottom, size, wide || same ? 1.91 : 1.67, wide ? 3 : 2, 0.072, accent)
      if (id === white) shutters(room, bottom, size, 0x8390a4, true)
      if (id === veranda) for (const s of [-1, 1]) {
        room.ledge(ivory, mid + s * 1.05, bottom + 0.97, 0.37, 1.92, 0.076, 0.056)
        for (const t of [0.38, 1.18, 1.71]) room.ledge(iron, mid + s * 1.05, bottom + t, 0.47, 0.089, 0.061, 0.108)
      }
      if (id === charcoal || id === ice || wide && [pale, sand, navy, buff, gray].includes(id))
        room.ledge(accent, mid, bottom + 0.43, size, 0.056, 0.05, 0.157)
      if (id === taupe || id === salmon || id === rose || id === mist && main)
        room.ledge(id === salmon ? paint : ivory, mid, eave - 0.186, size + 0.47, 0.11, 0.47, 0.231)
      if (main && [vine, sage, pine, tan, celadon].includes(id))
        balcony(room, size + 0.31, bottom, id === sage ? iron : id === vine ? 0x998068 : ivory, id === celadon)
      if (id === salmon && main) {
        for (const dy of [0.14, 0.38]) room.ledge(0x99493c, mid, y + dy, 2.96, 0.059, 0.093, 0.309)
        for (const x of [mid - 1.38, mid + 1.38]) room.ledge(0x99493c, x, y + 0.18, 0.065, 0.49, 0.094, 0.31)
      }
      if (id === ice || id === taupe && main || !main && [vine, mist, pale, salmon, celadon, white].includes(id))
        room.ledge(id === salmon ? 0x873d31 : id === pale ? iron : ivory, mid, bottom - 0.08, size + 0.34, 0.093, 0.44, 0.184)
      if (id === bronze) for (const dy of [0.24, 0.43])
        room.ledge(0xa28c76, mid, eave - 2.9 + dy, room.len, 0.044, 0.065, 0.029)
      if (main && [taupe, bronze, gray, ortega].includes(id)) for (const s of [-1, 1])
        room.ledge(paint, mid + s * 1.06, eave - 3.06, 0.27, 0.33, 0.55, -0.222)
    }
    if (id === vine) {
      for (const x of [0.75, 1.01, 1.25]) for (let j = 0; j < 4; j++)
        b.solid('crown', 0x853632, ...w.pt(x + j * 0.08, base + 0.47 + j * 0.68, 1.49), 0.39, 0.63, 0.33)
      for (const x of [0.56, 3.21]) for (let j = 0; j < 4; j++)
        shrub(w, x, 0.52 + j * 0.13, 2.83 - j * 0.45)
    }
    if ([pine, ice, rose, sand, taupe, veranda, bronze, salmon, tan, pale, ortega].includes(id)) {
      const size = [taupe, bronze, tan, pine].includes(id) ? 0.59 : id === pale ? 2.47 : 1.53
      for (const x of [door - 1.36, door + 1.34]) shrub(w, x, 0.97, size)
    }
    if ([mist, navy, vine, white, sage].includes(id))
      shrub(w, id === mist ? 6.89 : id === navy ? 6.99 : id === white ? 2.95 : 3.23, 1.26, id === sage ? 0.89 : 2.21)
    if (id === porch || id === veranda) {
      const sign = id === porch ? -1 : 1
      for (const x of [door - sign * 1.56, door + sign * 1.49]) for (let i = 0; i < 4; i++)
        shrub(w, x, 1.56 + i * 0.94, 0.51)
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
