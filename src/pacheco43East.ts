import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, roundel, shrub, windowPane, type Part } from './houseDetails'
import { block } from './surveyDetails'
import { balcony, garageArch } from './rowHouse'
import { entry } from './judahShops'
import { driveway } from './forestView'
import { fanlights, gableSweeps, meshFence, quoins, pairedCap, pairedRooms, pairDrive, pairEntry, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'
import { stone } from './vicenteWest'

const homes = new Map<string, PairHouse>([
  ['0142428', { anchor: -8793.83, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf3dbc4,
    paint: 0xbc998c, roof: 'flat', eave: 27.02, peak: 27.77, door: 1.76, garage: 5.72, cut: 4.94, reach: 2.34,
    enamel: 0xe9cdb6, span: 2.68, width: 1.54, recess: 0.18 }],
  ['0139872', { anchor: -8794.57, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xd7c5af,
    paint: 0xeee7d9, roof: 'gable', eave: 27.11, peak: 27.92, door: 5.71, garage: 1.88, cut: 2.02, reach: 2.21,
    enamel: 0x624433, span: 2.64, width: 1.45, recess: 0.25 }],
  ['0141483', { anchor: -8795.38, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xeceae1,
    paint: 0x61886d, roof: 'gable', eave: 27.19, peak: 28.51, door: 5.72, garage: 1.89, cut: 1.25, reach: 2.31,
    enamel: 0x598261, span: 2.68, width: 1.53, recess: 0.78 }],
  ['0141046', { anchor: -8807.34, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf4f2e7,
    paint: 0xaaa2a1, roof: 'hip', eave: 27.31, peak: 28.55, door: 5.52, garage: 1.82, cut: 1.38, reach: 2.13,
    enamel: 0xe7e4dc, span: 2.57, width: 1.52, recess: 0.29 }],
  ['0144285', { anchor: -8807.32, count: 4, edge: 0, outline: 'plain', trim: 0xf1efed,
    paint: 0xb6c1b7, roof: 'flat', eave: 27.44, peak: 28.14, door: 5.67, garage: 1.71, cut: 1.6, reach: 2.81,
    enamel: 0x777d83, span: 2.56, width: 1.5, recess: 0.3 }],
  ['0143905', { anchor: -8796.57, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf5efed,
    paint: 0xf1e9dd, roof: 'hip', eave: 27.51, peak: 28.56, door: 5.49, garage: 1.81, cut: 1.06, reach: 3.16,
    enamel: 0xf2eae3, span: 2.62, width: 1.53, recess: 0.25 }],
  ['0141031', { anchor: -8796.85, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xe7ded3,
    paint: 0xa5874f, roof: 'hip', eave: 27.78, peak: 28.77, door: 5.54, garage: 1.82, cut: 1.8, reach: 3.89,
    enamel: 0x57251d, span: 2.68, width: 1.53, recess: 0.29 }],
  ['0140279', { anchor: -8797.53, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf6f0e7,
    paint: 0xe4bbbc, roof: 'gable', eave: 27.92, peak: 29.31, door: 5.84, garage: 1.87, cut: 2.18, reach: 3.97,
    enamel: 0xf6ede2, span: 2.62, width: 1.49, recess: 0.24 }],
  ['0140772', { anchor: -8798.37, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xe4d2be,
    paint: 0xd8c7ba, roof: 'hip', eave: 28.06, peak: 29.07, door: 5.62, garage: 1.88, cut: 1.16, reach: 3.75,
    enamel: 0xd3c4b6, span: 2.6, width: 1.49, recess: 0.25 }],
  ['0145603', { anchor: -8809.92, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf4f1ec,
    paint: 0xa3a9b5, roof: 'gable', eave: 28.18, peak: 29.04, door: 5.57, garage: 1.88, cut: 0.84, reach: 4.05,
    enamel: 0xf6f2ec, span: 2.55, width: 1.42, recess: 0.26 }],
  ['0141502', { anchor: -8799.87, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf1ece4,
    paint: 0xebdfce, roof: 'gable', eave: 28.29, peak: 29.57, door: 5.87, garage: 1.92, cut: 1.87, reach: 4.08,
    enamel: 0xf5f0e9, span: 2.67, width: 1.47, recess: 0.26 }],
  ['0142407', { anchor: -8800.68, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf6f0e7,
    paint: 0xb8a17e, roof: 'gable', eave: 28.44, peak: 29.61, door: 5.61, garage: 1.86, cut: 1.39, reach: 3.93,
    enamel: 0xf0ede1, span: 2.63, width: 1.5, recess: 0.24 }],
  ['0061874', { anchor: -8794.77, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xefede5,
    paint: 0xefe9df, roof: 'flat', eave: 28.46, peak: 29.22, door: 5.69, garage: 1.86, cut: 0.96, reach: 3.96,
    enamel: 0xeee6d9, span: 2.61, width: 1.5, recess: 0.29 }],
  ['0085540', { anchor: -8813.11, count: 6, edge: 0, outline: 'plain', project: 'right', trim: 0xf8f1e5,
    paint: 0xb7a978, roof: 'gable', eave: 28.58, peak: 29.93, door: 5.58, garage: 1.81, cut: 1.23, reach: 4.01,
    enamel: 0x96723a, span: 2.6, width: 1.5, recess: 0.23 }],
  ['0143882', { anchor: -8803.11, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x654537,
    paint: 0xd7a589, roof: 'flat', eave: 28.76, peak: 29.4, door: 5.57, garage: 1.79, cut: 1.64, reach: 3.98,
    enamel: 0xf2dbbb, span: 2.65, width: 1.47, recess: 0.92 }],
  ['0141839', { anchor: -8803.75, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xeedbd2,
    paint: 0xaf777c, roof: 'hip', eave: 28.81, peak: 29.93, door: 5.66, garage: 1.8, cut: 2.1, reach: 3.94,
    enamel: 0xa76c70, span: 2.72, width: 1.52, recess: 0.33 }],
  ['0062289', { anchor: -8804.83, count: 12, edge: 10, outline: 'plain', project: 'right', trim: 0xeee4d7,
    paint: 0xaf9f78, roof: 'flat', eave: 28.87, peak: 29.58, door: 5.63, garage: 1.9, cut: 1.48, reach: 4.02,
    enamel: 0x715d4a, span: 2.58, width: 1.49, recess: 0.28 }],
  ['0145041', { anchor: -8806.12, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x8a3b35,
    paint: 0xddd4bf, roof: 'hip', eave: 29.03, peak: 30.27, door: 5.5, garage: 1.89, cut: 2.17, reach: 4.03,
    enamel: 0xf4eadc, span: 2.63, width: 1.47, recess: 0.32 }],
  ['0142008', { anchor: -8817.55, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x5b4638,
    paint: 0xc1bebc, roof: 'gable', eave: 29.14, peak: 30.52, door: 5.86, garage: 1.96, cut: 1.94, reach: 3.36,
    enamel: 0xf2ebe3, span: 2.67, width: 1.51, recess: 0.25 }],
  ['0140199', { anchor: -8808.16, count: 5, edge: 3, outline: 'plain', project: 'right', trim: 0x453a38,
    paint: 0xebdecd, roof: 'gable', eave: 29.25, peak: 30.58, door: 5.17, garage: 1.73, cut: 0.71, reach: 2.21,
    enamel: 0xf6f0e9, span: 2.54, width: 1.5, recess: 0.26 }],
  ['0137286', { anchor: -8820.11, count: 5, edge: 1, outline: 'plain', project: 'right', trim: 0xf3f1ed,
    paint: 0xb6b2a7, roof: 'gable', eave: 29.36, peak: 30.63, door: 5.47, garage: 1.74, cut: 0.72, reach: 1.77,
    enamel: 0xe9ebea, span: 2.53, width: 1.52, recess: 0.86 }],
  ['0141572', { anchor: -8810.33, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xefe7dc,
    paint: 0xe6daca, roof: 'hip', eave: 29.45, peak: 30.51, door: 5.55, garage: 1.82, cut: 1.14, reach: 2.26,
    enamel: 0xf2ebe1, span: 2.58, width: 1.43, recess: 0.24 }],
  ['0142325', { anchor: -8811.13, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf8f6ea,
    paint: 0xb9c7d7, roof: 'flat', eave: 29.55, peak: 30.32, door: 5.59, garage: 1.78, cut: 1.6, reach: 2.14,
    enamel: 0xf0ece6, span: 2.67, width: 1.54, recess: 0.24 }],
  ['0141995', { anchor: -8822.67, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x554f45,
    paint: 0x938d75, roof: 'hip', eave: 29.64, peak: 30.71, door: 5.77, garage: 1.79, cut: 1.1, reach: 2.31,
    enamel: 0x484339, span: 2.67, width: 1.48, recess: 0.73 }],
])

const pacheco = '0142428', rail = '0139872', green = '0141483', gray = '0141046'
const mint = '0144285', white = '0143905', ochre = '0141031', pink = '0140279'
const blush = '0140772', blue = '0145603', ivoryHouse = '0141502', buff = '0142407'
const grid = '0061874', dutch = '0085540', tile = '0143882', salmon = '0141839'
const bronze = '0062289', stripe = '0145041', peakHouse = '0142008', terrace = '0140199'
const garden = '0137286', cream = '0141572', sky = '0142325', quintara = '0141995'

export const pacheco43EastSite = (id: string) => homes.has(id)

export function pacheco43East(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const { eave, peak, paint, trim, garage, door, width, recess = 0 } = h
  const cap = [white, gray, cream, ochre, quintara, terrace].includes(id) ? 0x653f32
    : [ivoryHouse, garden, pink, blush].includes(id) ? 0x737272 : 0x443e3d
  const { w, l, r } = h.roof === 'hip'
    ? pairedCap(b, lot, parts, h, cap)
    : pairedRooms(b, lot, parts, id === dutch ? { ...h, gambrel: true } : h, cap, paint, 'slope')
  const mid = l.len / 2, y = eave - 2.48
  if (id === pacheco) {
    meshFence(panel(w, 0, 1.01, h.reach), parts, near, iron)
    for (const [a, end] of [[2.57, 4.51], [4.51, w.len]])
      meshFence(panel(w, a, end, h.reach), parts, near, iron)
  }
  if (id === mint) {
    const lattice = panel(w, 3.15, 4.68, 0.45)
    meshFence(lattice, parts, false, ivory)
    if (near) {
      const y0 = b.at(...point(lattice, 0, 0))
      for (const dy of [0.026, 1]) lattice.ledge(ivory, 0.765, y0 + dy, 1.53, 0.053, 0.06, 0)
      for (const dir of [1, -1]) for (let k = -6; k < 10; k++) {
        const start = k * 0.153, left = Math.max(start, 0), right = Math.min(start + 1, 1.53)
        const pt = (x: number) => lattice.pt(x, y0 + (dir === 1 ? x - start : 1 + start - x), 0.02 * dir)
        b.rod(ivory, pt(left), pt(right), 0.061)
      }
    }
  }
  if (id === gray) {
    const at = b.at(...point(w, 3.88, 0.83))
    block(w, parts, 3.88, 1.36, 1.16, 0.72, at - 0.23, at + 0.49, 0xb2a090)
    if (near) shrub(w, 3.88, 0.82, 0.83)
  }
  if (id === garden || id === peakHouse) {
    for (const x of [0.34, l.len + 0.22, w.len - 0.36]) {
      const floor = b.at(...point(w, x, 1))
      const end = h.reach - 0.12
      block(w, parts, x, 0.36, end, end - 0.19, floor - 0.29, floor + 0.18, 0x905241)
    }
  }
  if (id === tile || id === blue || id === rail) for (const x of [0.24, r.len - 0.24])
    block(r, parts, x, 0.43, 0.11, 0.58, eave - 2.87, id === tile ? peak + 0.19 : peak - 0.13, paint)
  if (near) {
    const infill = [pacheco, mint, gray, tile, quintara, pink].includes(id) ? paint
      : id === rail ? 0xe0d6be : id === ochre ? 0xc58a43 : id === garden ? 0x722626 : h.enamel
    const lights = [rail, gray, mint, white, ochre, blush, buff, grid, garden, quintara].includes(id)
    const base = pairDrive(w, h, infill, lights ? id === white ? 1 : 2 : 0, 0xb9af9e, id === cream ? 3 : 2)
    if (id === salmon) {
      for (const dx of [-0.38, 0.38]) {
        const x = h.garage + dx
        w.b.quad('flat', iron, w.pt(x - 0.14, base + 1.62, 0.17), w.pt(x + 0.14, base + 1.62, 0.17),
          w.pt(x + 0.23, base + 1.86, 0.17), w.pt(x - 0.23, base + 1.86, 0.17))
      }
      shrub(w, w.len - 0.61, 0.91, 1.88)
    }
    if (id === pink || id === blue || id === ivoryHouse) fanlights(w, h, base, id === pink ? 4 : id === blue ? 3 : 2)
    if (id === tile || id === garden || id === quintara) {
      garageArch(w, door, width, base, paint)
      const back = panel(w, 0, w.len, -recess)
      entry(back, door, 1.05, 2.19, 0x392a25)
      driveway(back, door, door, h.reach + recess, 0xb5afa6, width)
    } else {
      const rounded = [green, gray, white, pink, ivoryHouse, buff, dutch, peakHouse, cream].includes(id)
      if (rounded) garageArch(w, door, width, base, id === green || id === gray ? ivory : paint)
      pairEntry(w, h, rounded ? 'round' : 'bars')
    }
    if (id === ochre) {
      for (const [a, end] of [[0, garage - h.span / 2], [garage + h.span / 2, door - width / 2], [door + width / 2, w.len]])
        stone(w, a, end, base - 0.22, base + 2.24, true)
      stone(w, 0, w.len, base + 2.33, eave - 2.91, true)
    }
    if (id === mint || id === sky || id === pacheco || id === quintara)
      w.ledge(id === mint ? 0x89919c : trim, w.len / 2, eave - 2.88, w.len, 0.14, 0.1, 0.045)
    for (const side of [l, r]) {
      const wide = side === r && ![pacheco, mint].includes(id) || side === l && id === pacheco
      const span = wide ? 2.31 : 1.85
      const frame = id === ochre || id === stripe ? ivory : trim
      windowPane(side, mid, y + (wide ? 0 : 0.18), span, wide ? 1.96 : 1.58, wide ? 3 : 2, 0.071, frame)
      if (wide && ![blush, tile, buff, terrace, salmon].includes(id) || [gray, ochre, pink].includes(id))
        side.ledge(frame, mid, y + 0.48, span, 0.057, 0.05, 0.155)
      if (id === grid || id === green && side === r) {
        for (let j = 1; j < 11; j++)
          side.ledge(frame, mid + (j / 11 - 0.5) * span, y + 0.97, 0.025, wide ? 1.89 : 1.54, 0.029, 0.182)
        for (const lift of [0.63, 1.21]) side.ledge(frame, mid, y + lift, span, 0.03, 0.026, 0.18)
      }
      if (side === r && [pink, gray, buff, peakHouse].includes(id))
        quoins(side, eave - 2.9, id === gray || id === pink ? ivory : 0xcab497)
      if (side === r && id !== mint && id !== pacheco) for (const s of [-1, 1])
        side.ledge(paint, mid + s * (mid - 0.34), eave - 3.05, 0.34, 0.29, 0.56, -0.26)
      if (id === mint) side.ledge(0x89919c, mid, eave - 0.17, side.len, 0.11, 0.095, 0.05)
      if (([rail, salmon, terrace, garden].includes(id) && side === l) || (side === r && id === sky))
        balcony(side, span + 0.69, y + 0.03, id === rail ? 0x644935 : id === salmon ? paint : ivory, id === terrace)
      if (([pacheco, white, blush, dutch, tile, stripe].includes(id) && side === l) || id === pacheco && side === r) {
        side.ledge(id === stripe ? trim : paint, mid, y + 0.08, 2.09, 0.093, 0.36, 0.17)
        for (const s of [-1, 1]) side.ledge(paint, mid + 0.71 * s, y - 0.12, 0.084, 0.34, 0.19, 0.087)
      }
    }
    if (id === garden || id === rail) {
      const tint = id === garden ? ivory : 0x644935
      for (const lift of [0.3, 0.58]) l.ledge(tint, mid, y + lift, 2.56, 0.074, 0.066, 0.596)
    }
    if (id === green || id === ivoryHouse || id === garden || id === terrace) {
      for (let j = 0; j < 5; j++) r.ledge(paint, mid, eave + j * 0.23, r.len - j * 0.68, 0.042, 0.046, 0.114)
      roundel(r, mid, eave + 0.64, 0.21, 12, 0.171)
    }
    if (id === pink || id === blue || id === rail || id === garden || id === green)
      for (const x of [0, r.len]) b.rod(ivory, r.pt(x, eave, 0.139), r.pt(mid, peak, 0.139), 0.086)
    if (id === pink) gableSweeps(r, eave, ivory)
    if (id === green || id === pink || id === blue || id === rail || id === terrace)
      r.ledge(ivory, mid, eave, r.len, 0.082, 0.088, 0.1)
    if (id === peakHouse) {
      for (const x of [0.32, r.len - 0.32]) r.ledge(paint, x, eave + 0.22, 0.65, 0.49, 0.154, 0.042)
      r.ledge(paint, mid, peak - 0.13, 0.66, 0.37, 0.15, 0.032)
    }
    if (id === blue || id === pink) {
      for (const x of [0.27, r.len - 0.27]) r.ledge(ivory, x, eave - 1.47, 0.15, 2.94, 0.12, 0.097)
      r.ledge(ivory, mid, eave - 2.84, r.len, 0.17, 0.12, 0.097)
    }
    if (id === buff || id === dutch || id === peakHouse) {
      r.ledge(iron, mid, eave + 0.52, 0.31, 0.39, 0.09, 0.16)
      for (let i = -2; i <= 2; i++) r.ledge(paint, mid, eave + 0.52 + i * 0.079, 0.33, 0.035, 0.06, 0.22)
    }
    if (id === tile) {
      for (let j = 0; j < 12; j++) {
        const x = 0.53 + j * (r.len - 1.06) / 11
        b.rod(0xad5945, r.pt(x, peak - 0.47, 0.28), r.pt(x, peak - 0.09, 0.043), 0.136)
      }
    }
    if (id === green) {
      // Two parallel runners with grass between them, beside a separate walk.
      const at = (x: number, d: number) => w.pt(x, b.at(...point(w, x, d)) + 0.091, d)
      for (const [a, end] of [[0, 0.59], [1.42, 2.33], [3.17, 4.99], [6.46, w.len]])
        b.quad('flat', 0x778749, at(a, 0.2), at(a, h.reach), at(end, h.reach), at(end, 0.2))
    }
    if ([green, ochre, blush, buff, salmon, peakHouse, quintara].includes(id))
      shrub(w, l.len, 1.02, id === salmon ? 1.88 : id === blush ? 1.51 : 0.91)
    if (id === pacheco || id === quintara) {
      const flank = new Wall(b, ...p[1], ...p[2])
      for (const x of [1.1, flank.len / 2, flank.len - 1.19])
        windowPane(flank, x, y + 0.17, 1.37, 1.54, 2, 0.068, trim)
      if (id === quintara) roundel(r, 0.48, y + 1.42, 0.29, 14, 0.104)
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
