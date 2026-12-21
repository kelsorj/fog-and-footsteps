import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, shrub, windowPane, type Part } from './houseDetails'
import { block, stoop } from './surveyDetails'
import { balcony, garageArch } from './rowHouse'
import { entry } from './judahShops'
import { driveway } from './forestView'
import { fanlights, meshFence, quoins, pairedCap, pairedRooms, pairDrive, pairEntry, shutters, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'
import type { Access } from './portalSteps'

const homes = new Map<string, PairHouse>([
  ['0135832', { anchor: -8813.3, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf2eae4,
    paint: 0xdf9c89, roof: 'flat', eave: 29.43, peak: 30.15, door: 5.57, garage: 1.95, cut: 1.8, reach: 4.21,
    enamel: 0xe2e4ee, span: 2.71, width: 1.44, recess: 0.71 }],
  ['0107492', { anchor: -8811.68, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0x493d36,
    paint: 0xe2d19e, roof: 'flat', eave: 29.28, peak: 30.22, door: 5.45, garage: 2.03, cut: 2.44, reach: 4.23,
    enamel: 0x826544, span: 2.76, width: 1.56, recess: 0.24 }],
  ['0134351', { anchor: -8815.01, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf6efe5,
    paint: 0x984f43, roof: 'gable', eave: 29.03, peak: 30.49, door: 5.58, garage: 1.78, cut: 1.73, reach: 4.18,
    enamel: 0xefe8dc, span: 2.8, width: 1.58, recess: 0.82 }],
  ['0139395', { anchor: -8815.81, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x645544,
    paint: 0xafa284, roof: 'flat', eave: 29.14, peak: 29.94, door: 1.89, garage: 5.41, cut: 4.63, reach: 4.21,
    enamel: 0x857564, span: 2.79, width: 1.68, recess: 0.32 }],
  ['0135063', { anchor: -8816.6, count: 6, edge: 2, end: 5, outline: 'plain', project: 'left', trim: 0xf5eee6,
    paint: 0xe8dfcd, roof: 'hip', eave: 29.09, peak: 30.2, door: 1.9, garage: 5.66, cut: 5.73, reach: 4.34,
    enamel: 0xe8dfce, span: 2.69, width: 1.55, recess: 0.84 }],
  ['0131363', { anchor: -8816.89, count: 4, edge: 2, outline: 'plain', trim: 0xf2e4d6,
    paint: 0x856c5f, roof: 'slope', eave: 28.96, peak: 29.86, door: 1.87, garage: 5.47, cut: 5.62, reach: 4.08,
    enamel: 0x744b3e, span: 2.75, width: 1.59, recess: 0.83 }],
  ['0137025', { anchor: -8818.26, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xd4d4d4,
    paint: 0xede8dc, roof: 'hip', eave: 28.88, peak: 29.99, door: 1.95, garage: 5.32, cut: 5.17, reach: 4.03,
    enamel: 0xeeeadf, span: 2.72, width: 1.64, recess: 0.33 }],
  ['0139031', { anchor: -8819.09, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf0eae7,
    paint: 0xcdbdc6, roof: 'flat', eave: 28.71, peak: 29.47, door: 1.8, garage: 5.57, cut: 5.64, reach: 4.17,
    enamel: 0xc9b7be, span: 2.74, width: 1.56, recess: 0.19 }],
  ['0091870', { anchor: -8819.52, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0x548184,
    paint: 0xe9e9df, roof: 'hip', eave: 28.5, peak: 29.62, door: 2.13, garage: 5.59, cut: 4.81, reach: 3.96,
    enamel: 0x405e62, span: 2.77, width: 1.96, recess: 0.66 }],
  ['0130533', { anchor: -8820.27, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe5e1da,
    paint: 0x747458, roof: 'hip', eave: 28.45, peak: 29.53, door: 1.9, garage: 5.44, cut: 5.15, reach: 4.01,
    enamel: 0x676841, span: 2.69, width: 1.62, recess: 0.29 }],
  ['0134098', { anchor: -8821.03, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xeee9e1,
    paint: 0xb2cadb, roof: 'flat', eave: 28.43, peak: 29.21, door: 1.82, garage: 5.48, cut: 4.96, reach: 3.99,
    enamel: 0xf3eee4, span: 2.72, width: 1.55, recess: 0.22 }],
  ['0084065', { anchor: -8821.81, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xe9ded3,
    paint: 0xf2e5db, roof: 'gable', eave: 28.48, peak: 29.72, door: 1.91, garage: 5.47, cut: 4.93, reach: 3.98,
    enamel: 0xf4eee3, span: 2.78, width: 1.85, recess: 0.58 }],
  ['0099873', { anchor: -8821.68, count: 8, edge: 1, outline: 'plain', project: 'left', trim: 0xd2aba2,
    paint: 0xe6decd, roof: 'hip', eave: 28.46, peak: 29.51, door: 1.94, garage: 5.52, cut: 5.23, reach: 4.04,
    enamel: 0xc9806b, span: 2.6, width: 1.59, recess: 0.28 }],
  ['0129914', { anchor: -8823.35, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf3ede5,
    paint: 0xbf885a, roof: 'hip', eave: 28.41, peak: 29.66, door: 1.84, garage: 5.57, cut: 5.54, reach: 4.04,
    enamel: 0x8e8d86, span: 2.64, width: 1.79, recess: 0.23 }],
  ['0037574', { anchor: -8826.0, count: 13, edge: 11, outline: 'plain', project: 'left', trim: 0xe7ded0,
    paint: 0xe6decd, roof: 'hip', eave: 27.94, peak: 29.08, door: 1.89, garage: 5.53, cut: 5.09, reach: 4.09,
    enamel: 0xd5aca0, span: 2.66, width: 1.5, recess: 0.56 }],
  ['0136337', { anchor: -8826.86, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xbba981,
    paint: 0xe4d7a0, roof: 'flat', eave: 27.89, peak: 28.69, door: 5.41, garage: 1.83, cut: 1.95, reach: 4.13,
    enamel: 0x9b9690, span: 2.72, width: 1.53, recess: 0.87 }],
  ['0136988', { anchor: -8837.84, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xf3efed,
    paint: 0x909da2, roof: 'gable', eave: 27.79, peak: 28.99, door: 1.95, garage: 5.61, cut: 4.85, reach: 4.03,
    enamel: 0xf4eee4, span: 2.78, width: 1.64, recess: 0.26 }],
  ['0138086', { anchor: -8828.32, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xe5e1db,
    paint: 0xeee8dc, roof: 'flat', eave: 27.67, peak: 28.39, door: 5.44, garage: 2.08, cut: 1.72, reach: 4.13,
    enamel: 0x415f5b, span: 2.79, width: 1.56, recess: 0.36 }],
  ['0137111', { anchor: -8829.14, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xefe8dc,
    paint: 0xacb18a, roof: 'hip', eave: 27.61, peak: 28.66, door: 1.81, garage: 5.57, cut: 4.96, reach: 4.05,
    enamel: 0xeee9db, span: 2.7, width: 2.19, recess: 0.28 }],
  ['0136297', { anchor: -8829.93, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xe8dfd6,
    paint: 0x90634b, roof: 'flat', eave: 27.42, peak: 28.16, door: 5.5, garage: 1.68, cut: 1.52, reach: 4.23,
    enamel: 0x382c29, span: 2.69, width: 1.51, recess: 0.85 }],
  ['0137831', { anchor: -8830.77, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xf5efe7,
    paint: 0xe6b89c, roof: 'gable', eave: 27.4, peak: 28.61, door: 1.98, garage: 5.62, cut: 5.18, reach: 4.12,
    enamel: 0xe9b79e, span: 2.68, width: 1.61, recess: 0.27 }],
  ['0139533', { anchor: -8831.5, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xf5f0eb,
    paint: 0xc6c5b9, roof: 'flat', eave: 27.39, peak: 28.24, door: 5.53, garage: 1.83, cut: 2.02, reach: 4.29,
    enamel: 0xdfd9cd, span: 2.72, width: 1.59, recess: 0.31 }],
  ['0140211', { anchor: -8842.36, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x393733,
    paint: 0x95927a, roof: 'hip', eave: 27.56, peak: 28.65, door: 5.75, garage: 1.83, cut: 1.31, reach: 4.07,
    enamel: 0x47453d, span: 2.7, width: 1.48, recess: 0 }],
  ['0133767', { anchor: -8812.46, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf8f3ec,
    paint: 0x9e8776, roof: 'flat', eave: 29.7, peak: 30.65, door: 5.47, garage: 1.8, cut: 1.8, reach: 4.21,
    enamel: 0xbfa485, span: 2.7, width: 1.58, recess: 0.59 }],
])

const quintara = '0133767', salmon = '0135832', yellow = '0107492', brick = '0134351'
const taupe = '0139395', ivoryHouse = '0135063', terrace = '0131363', white = '0137025'
const lilac = '0139031', teal = '0091870', olive = '0130533', sky = '0134098'
const cream = '0084065', pink = '0099873', ochre = '0129914', rose = '0037574'
const straw = '0136337', blue = '0136988', pale = '0138086', sage = '0137111'
const brown = '0136297', peach = '0137831', gray = '0139533', rivera = '0140211'

export const quintara43EastSite = (id: string) => homes.has(id)

export function quintara43East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const { paint, trim, eave, peak, door, garage, width, recess = 0 } = h
  const tile = [salmon, ochre, sage, peach].includes(id) ? 0x73473b : [ivoryHouse, teal, white].includes(id) ? 0x767476 : 0x423d3d
  const { w, l, r } = h.roof === 'hip'
    ? pairedCap(b, lot, parts, h, tile, h.project === 'left')
    : id === salmon ? pairedCap(b, lot, parts, h, tile)
    : pairedRooms(b, lot, parts, h, tile, paint, 'hip')
  const mid = l.len / 2, y = eave - 2.44
  const main = h.project === 'right' ? r : l
  const base = b.at(...point(w, door, 0))
  if (id === quintara || id === salmon || id === brick) {
    block(w, parts, l.len - 0.47, 0.56, -0.31, 0.71, eave - 0.27, peak + 0.71, paint)
    block(w, parts, l.len - 0.47, 0.65, -0.25, 0.8, peak + 0.71, peak + 0.84, iron)
  }
  if (id === quintara) {
    // The only approach through the low pickets is to the right-hand door.
    for (const [a, end] of [[0, door - 0.93], [door + 0.93, w.len]]) {
      const x = (a + end) / 2, length = end - a, floor = b.at(...point(w, x, h.reach))
      block(w, parts, x, length, h.reach, 0.09, floor - 0.23, floor + 1.08, 0xbca589)
      if (near) {
        const count = Math.ceil(length / 0.26)
        for (let j = 0; j < count; j++)
          w.ledge(0xcbb498, a + (j + 0.5) * length / count, floor + 0.53, length / count - 0.018, 1.23, 0.06, h.reach)
      }
    }
  } else if (id === terrace) {
    meshFence(panel(w, 0, 0.79, h.reach), parts, near, ivory)
    meshFence(panel(w, 2.94, 3.83, h.reach), parts, near, ivory)
    meshFence(panel(w, 7.16, w.len, h.reach), parts, near, ivory)
  } else if (id === rivera) stoop(w, door, width, 22.09, 0.94, near, access, 0xb5ada1)

  if (near) {
    const red = id === blue || id === brown
    if (id !== quintara) {
      const infill = id === salmon || id === brown ? 0xd69882 : id === yellow ? 0xd5bc89
        : [teal, ochre].includes(id) ? ivory : id === blue || id === sage ? 0xa29e90 : id === rivera ? paint : h.enamel
      const drive = pairDrive(w, h, infill, [taupe, terrace, teal, cream, straw, pale, ochre, brown].includes(id) ? 2 : 0,
        id === brown ? 0xa65743 : id === blue ? 0xa0a38b : 0xbcb2a4)
      if (id === salmon || id === sky || id === ivoryHouse) fanlights(w, h, drive, id === salmon ? 2 : 4)
      if (id === olive) for (const s of [-1, 1])
        b.rod(iron, w.pt(garage, drive + 0.13, 0.15), w.pt(garage + s * 1.22, drive + 2.1, 0.15), 0.053)
    }
    if (id === rivera) {
      w.face('flat', 0x271d1f, door - 0.6, 22.03, 1.2, 2.22, 0.046)
      for (let j = -3; j <= 3; j++) w.ledge(0x533b30, door + j * 0.154, 23.18, 0.137, 2.08, 0.058, 0.086)
      w.ledge(iron, door - 0.39, 23.12, 0.24, 0.048, 0.048, 0.15)
      driveway(w, door, door, h.reach, 0xbab3a7, width)
    } else if ([quintara, brick, ivoryHouse, terrace, rose, straw, brown].includes(id)) {
      const back = panel(w, 0, w.len, -recess)
      entry(back, door, 1.08, 2.16, id === rose ? ivory : 0x412f28)
      driveway(back, door, door, h.reach + recess, red ? 0xa55143 : 0xb7ab9f, width)
    } else {
      const arch = [white, teal, olive, cream, ochre, peach, pink].includes(id)
      if (arch) garageArch(w, door, width, base, paint)
      pairEntry(w, h, arch ? 'round' : 'bars', red ? 0xa44d41 : 0xb6ac9f)
    }
    if (id === brick || id === rivera || id === peach) {
      const color = id === peach ? 0xffe7c4 : id === rivera ? 0xffe5cd : 0xf7bfa7
      let start = 0
      for (const [x, span] of [[door, width], [garage, h.span]].sort(([a], [b]) => a - b)) {
        const top = x === door && id === rivera ? 2.76 : 2.28
        const end = x - span / 2
        w.face('brick', color, start, base - 0.18, end - start, 3.07, 0.022)
        w.face('brick', color, end, base + top, span, 2.89 - top, 0.02)
        start = x + span / 2
      }
      w.face('brick', color, start, base - 0.18, w.len - start, 3.07, 0.022)
    }
    for (const side of [l, r]) {
      const broad = (side === main && [taupe, ivoryHouse, cream, pink, blue, brown].includes(id))
        || (id === salmon && side === l) || id === rivera || (id === brick && side === l)
      const ribbon = id === straw && side === r
      const span = ribbon ? 2.47 : broad ? 2.21 : side === main && id === brick ? 1.32 : 1.6
      const bottom = y + (ribbon ? 0.54 : broad ? 0 : 0.14)
      if (id === brick) side.face('brick', 0xf7bfa7, 0, eave - 2.9, side.len, 2.91, 0.029)
      if (id === peach && side === l || id === yellow && side === r)
        for (let j = 1; j < 20; j++) side.ledge(paint, side.len * j / 20, eave - 1.44, 0.027, 2.89, 0.046, 0.01)
      if (id === rivera || id === quintara && side === l)
        for (let j = 0; j < 11; j++) side.ledge(paint, mid, eave - 2.83 + j * 0.264, side.len, 0.042, 0.052, 0.015)
      windowPane(side, mid, bottom, span, ribbon ? 1.24 : broad ? 1.94 : 1.68, ribbon ? 4 : broad ? 3 : 2, 0.069, trim)
      if (broad && id !== rivera) side.ledge(trim, mid, bottom + 0.45, span, 0.06, 0.054, 0.154)
      if (side === main && id === brick) shutters(side, bottom, span, trim, true)
      if ([gray, taupe, rose].includes(id)) side.ledge(paint, mid, eave - 0.27, span + 0.43, 0.13, 0.37, 0.162)
      if (id === teal || side === l && id === ivoryHouse) quoins(side, eave - 2.93, id === teal ? trim : 0xddd2be)
    }
    if (id === blue || id === peach) {
      l.ledge(iron, mid, eave + 0.5, 0.33, 0.36, 0.068, 0.063)
      for (let i = -2; i <= 2; i++) l.ledge(paint, mid, eave + 0.5 + i * 0.07, 0.34, 0.03, 0.065, 0.125)
    }
    if (id === lilac || id === ivoryHouse) balcony(l, 2.67, eave - 2.68, id === lilac ? 0x776267 : ivory, true)
    if (id === terrace) {
      balcony(w, w.len, eave - 2.79, 0x553a33, true)
      for (const x of [0.11, l.len, w.len - 0.11]) w.ledge(0x553a33, x, eave - 1.4, 0.14, 2.82, 0.12, 0.54)
    }
    if (id === rivera || id === quintara) {
      const flank = new Wall(b, ...p[1], ...p[2])
      if (id === rivera) flank.face('brick', 0xffe5cd, 0, base - 0.4, flank.len, 3.34, 0.03)
      else windowPane(w, 1.62, base + 0.89, 1.28, 1.35, 2, 0.07, trim)
      for (const x of [1.36, flank.len / 2, flank.len - 1.42]) windowPane(flank, x, y + 0.13, 1.53, 1.63, 2, 0.064, trim)
    }
    if ([quintara, salmon, yellow, pale, brown, gray].includes(id)) shrub(w, l.len, 1.16, id === yellow ? 1.81 : 1.32)
    if (id === quintara) {
      shrub(w, 1.19, 1.62, 1.53)
      shrub(w, 6.99, 1.21, 1.39)
    }
    if (id === rivera) for (const x of [4.13, 7.11])
      for (const d of [0.6, 2, 3.38]) shrub(w, x, d, 0.49 + d * 0.05)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
