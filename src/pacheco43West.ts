import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, roundel, shrub, windowPane, type Part } from './houseDetails'
import { block } from './surveyDetails'
import { balcony, garageArch } from './rowHouse'
import { entry } from './judahShops'
import { driveway } from './forestView'
import { fanlights, gableSweeps, meshFence, quoins, pairedCap, pairedRooms, pairDrive, pairEntry, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0138996', { anchor: -8842.27, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf3f2f0,
    paint: 0xb8c9da, roof: 'gable', eave: 26.63, peak: 28.08, door: 2.02, garage: 6.04, cut: 6.17, reach: 7.06,
    enamel: 0xf4f2ec, span: 2.67, width: 1.51, recess: 0.25 }],
  ['0143726', { anchor: -8842.99, count: 4, edge: 2, outline: 'plain', trim: 0xf3f2ea,
    paint: 0xd9d0b9, roof: 'flat', eave: 26.88, peak: 27.72, door: 1.85, garage: 5.73, cut: 6.49, reach: 7.21,
    enamel: 0xe8e1ce, span: 2.66, width: 1.47, recess: 0.24 }],
  ['0132643', { anchor: -8843.81, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0x393435,
    paint: 0xab8e89, roof: 'hip', eave: 26.99, peak: 27.94, door: 1.86, garage: 5.57, cut: 5.61, reach: 7.13,
    enamel: 0xebdcce, span: 2.62, width: 1.51, recess: 0.21 }],
  ['0140859', { anchor: -8844.58, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xeae7e1,
    paint: 0xbdbbb6, roof: 'hip', eave: 27.11, peak: 28.31, door: 1.8, garage: 5.8, cut: 6.27, reach: 7.19,
    enamel: 0xe5d49b, span: 2.63, width: 1.58, recess: 0.28 }],
  ['0111434', { anchor: -8845.41, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xeee5d9,
    paint: 0xb6a188, roof: 'hip', eave: 27.29, peak: 28.38, door: 1.77, garage: 5.53, cut: 5.71, reach: 7.13,
    enamel: 0xdbc9ae, span: 2.59, width: 1.53, recess: 0.27 }],
  ['0141940', { anchor: -8835.29, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x44657e,
    paint: 0xeeeadd, roof: 'gable', eave: 27.45, peak: 28.27, door: 1.95, garage: 5.75, cut: 5.98, reach: 7.26,
    enamel: 0xeceae5, span: 2.58, width: 1.58, recess: 0.29 }],
  ['0140503', { anchor: -8846.96, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x3c3634,
    paint: 0xbfbab2, roof: 'gable', eave: 27.53, peak: 28.84, door: 1.96, garage: 5.75, cut: 6.39, reach: 7.21,
    enamel: 0xb7ac99, span: 2.59, width: 1.48, recess: 0.34 }],
  ['0142869', { anchor: -8847.78, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x433e3c,
    paint: 0xf3ede6, roof: 'flat', eave: 27.66, peak: 28.36, door: 1.86, garage: 5.6, cut: 5.78, reach: 7.21,
    enamel: 0x78675d, span: 2.62, width: 1.44, recess: 0.25 }],
  ['0086558', { anchor: -8848.52, count: 10, edge: 8, outline: 'plain', project: 'left', trim: 0xf6efe2,
    paint: 0xddad73, roof: 'gable', eave: 27.69, peak: 28.99, door: 1.88, garage: 5.68, cut: 5.58, reach: 7.19,
    enamel: 0xf4f1ea, span: 2.62, width: 1.46, recess: 0.25 }],
  ['0144732', { anchor: -8849.37, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe9ede2,
    paint: 0xdedb81, roof: 'flat', eave: 27.89, peak: 28.52, door: 1.81, garage: 5.46, cut: 5.87, reach: 7.33,
    enamel: 0x5b889d, span: 2.62, width: 1.52, recess: 0.33 }],
  ['0137961', { anchor: -8838.77, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x433d3c,
    paint: 0xc3aca0, roof: 'hip', eave: 28.01, peak: 29.08, door: 1.92, garage: 5.71, cut: 5.93, reach: 7.04,
    enamel: 0xf4f2ed, span: 2.63, width: 1.48, recess: 0.24 }],
  ['0142957', { anchor: -8850.91, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xa3d6d6,
    paint: 0x799eda, roof: 'flat', eave: 28.11, peak: 28.77, door: 1.93, garage: 5.77, cut: 6.26, reach: 7.31,
    enamel: 0x92cecf, span: 2.61, width: 1.45, recess: 0.32 }],
  ['0142178', { anchor: -8851.63, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xeae9e4,
    paint: 0xe1dfdd, roof: 'hip', eave: 28.31, peak: 29.43, door: 1.85, garage: 5.73, cut: 6.1, reach: 7.18,
    enamel: 0xf1f1eb, span: 2.64, width: 1.58, recess: 0.87 }],
  ['0140752', { anchor: -8852.43, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x312e2c,
    paint: 0xabbf84, roof: 'gable', eave: 28.35, peak: 29.64, door: 1.77, garage: 5.73, cut: 5.82, reach: 7.13,
    enamel: 0x859e55, span: 2.63, width: 1.47, recess: 0.31 }],
  ['0139889', { anchor: -8842.34, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x413838,
    paint: 0xd2c8aa, roof: 'gable', eave: 28.55, peak: 29.95, door: 1.83, garage: 5.47, cut: 5.8, reach: 6.66,
    enamel: 0xf3eede, span: 2.59, width: 1.48, recess: 0.24 }],
  ['0100063', { anchor: -8854.08, count: 14, edge: 10, end: 13, outline: 'plain', project: 'left', trim: 0x8a4c42,
    paint: 0x505239, roof: 'gable', eave: 28.72, peak: 30.04, door: 1.89, garage: 5.34, cut: 6.06, reach: 7.33,
    enamel: 0xab6661, span: 2.62, width: 1.44, recess: 0.3 }],
  ['0069454', { anchor: -8854.92, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xf6f3ea,
    paint: 0x828a76, roof: 'hip', eave: 28.7, peak: 29.81, door: 1.77, garage: 5.57, cut: 5.66, reach: 7.24,
    enamel: 0xecebe2, span: 2.62, width: 1.51, recess: 0.37 }],
  ['0143384', { anchor: -8855.64, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xeeecec,
    paint: 0xdfc6a5, roof: 'hip', eave: 28.92, peak: 29.97, door: 1.9, garage: 5.48, cut: 6.3, reach: 7.22,
    enamel: 0xf5eee9, span: 2.63, width: 1.46, recess: 0.3 }],
  ['0141931', { anchor: -8856.36, count: 4, edge: 2, outline: 'plain', trim: 0xc1c6c9,
    paint: 0x8197b2, roof: 'flat', eave: 28.94, peak: 29.63, door: 1.8, garage: 5.7, cut: 6.14, reach: 7.39,
    enamel: 0x314f70, span: 2.67, width: 1.51, recess: 0.26 }],
  ['0141751', { anchor: -8846.13, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x5a4839,
    paint: 0x9c9079, roof: 'gable', eave: 29.07, peak: 30.45, door: 1.69, garage: 5.45, cut: 6.97, reach: 6.67,
    enamel: 0x897862, span: 2.57, width: 1.46, recess: 0.27 }],
  ['0139725', { anchor: -8857.95, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xefeeeb,
    paint: 0xd8cec1, roof: 'hip', eave: 29.16, peak: 30.24, door: 1.94, garage: 5.77, cut: 5.42, reach: 7.03,
    enamel: 0xf3f1ed, span: 2.66, width: 1.49, recess: 0.32 }],
  ['0146525', { anchor: -8858.71, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf6f1ea,
    paint: 0xe1d791, roof: 'gable', eave: 29.2, peak: 30.48, door: 1.74, garage: 5.26, cut: 5.42, reach: 7.14,
    enamel: 0xf0ede2, span: 2.54, width: 1.43, recess: 0.31 }],
  ['0137830', { anchor: -8859.42, count: 4, edge: 2, outline: 'plain', trim: 0x493632,
    paint: 0xded5bf, roof: 'flat', eave: 29.34, peak: 30.11, door: 1.93, garage: 6.07, cut: 6.12, reach: 7.18,
    enamel: 0x552c29, span: 2.69, width: 1.49, recess: 0.24 }],
  ['0136563', { anchor: -8842.29, count: 4, edge: 1, outline: 'plain', project: 'right', trim: 0xf0e8d7,
    paint: 0xdfcdab, roof: 'hip', eave: 26.46, peak: 27.54, door: 5.84, garage: 1.94, cut: 1.79, reach: 7.05,
    enamel: 0xeadbc3, span: 2.66, width: 1.48, recess: 0.78 }],
])

const frost = '0138996', flax = '0143726', mauve = '0132643', clapboard = '0140859'
const cedar = '0111434', navy = '0141940', dove = '0140503', chalk = '0142869'
const honey = '0086558', lemon = '0144732', clay = '0137961', aqua = '0142957'
const plaster = '0142178', fern = '0140752', round = '0139889', rose = '0100063'
const olive = '0069454', peach = '0143384', denim = '0141931', umber = '0141751'
const cream = '0139725', butter = '0146525', quintara = '0137830', pacheco = '0136563'

export const pacheco43WestSite = (id: string) => homes.has(id)

export function pacheco43West(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const { eave, peak, paint, trim, garage, door, width, recess = 0 } = h
  const tile = [plaster, honey, cedar].includes(id) ? 0x753c35
    : [clay, cream, rose, pacheco].includes(id) ? 0x725647 : 0x4a4b4f
  const { w, l, r } = h.roof === 'hip'
    ? pairedCap(b, lot, parts, h, tile, id !== pacheco)
    : pairedRooms(b, lot, parts, id === honey || id === butter ? { ...h, gambrel: true } : h, tile,
      id === rose ? 0x8796a3 : paint, 'slope')
  const mid = l.len / 2, y = eave - 2.52
  if (id === quintara) {
    // Preserve the open drive next to the chain-link garden enclosure.
    for (const x of [0.08, 4.38])
      meshFence(new Wall(b, ...point(w, x, 0.14), ...point(w, x, h.reach)), parts, near, iron)
    for (const [a, end] of [[0, 1.23], [2.65, 4.42], [7.55, w.len]])
      meshFence(panel(w, a, end, h.reach), parts, near, iron)
  }
  if ([navy, chalk, honey, rose, olive].includes(id)) {
    const x = id === chalk || id === rose || id === olive ? w.len - 0.18 : 0.16
    const front = h.reach - 0.23, y0 = b.at(...point(w, x, front / 2))
    if (id === olive || id === rose) {
      const a = point(w, x, 0.16), z = point(w, x, front)
      meshFence(new Wall(b, ...a, ...z), parts, near, ivory)
    } else block(w, parts, x, 0.22, front, front - 0.15, y0 - 0.39, y0 + 0.47, 0x984831)
  }
  if (id === lemon || id === navy) for (const x of [0.24, l.len - 0.24])
    block(l, parts, x, 0.43, 0.1, 0.62, eave - 2.88, id === lemon ? peak + 0.34 : peak - 0.11, paint)
  if ([flax, denim, quintara].includes(id))
    block(l, parts, 1.51, 3.02, 0.04, 0.32, peak - 0.05, peak + 0.15, paint)
  if (id === fern) block(l, parts, mid, 0.85, 0.05, 0.59, peak - 0.35, peak + 0.13, paint)
  if (near) {
    const infill = [mauve, lemon, aqua, clay, pacheco].includes(id) ? paint
      : id === quintara || id === cream ? 0xeee6d7 : id === umber || id === chalk ? 0xc8bca7 : h.enamel
    const lights = [frost, flax, navy, lemon, clay, plaster, olive, butter, quintara].includes(id) ? 2
      : [cedar, fern].includes(id) ? 4 : 0
    const base = pairDrive(w, h, infill, lights)
    if (id === honey || id === chalk) fanlights(w, h, base, 2)
    if ([olive, honey, plaster, pacheco].includes(id)) {
      const back = panel(w, 0, w.len, -recess)
      if (id === honey || id === pacheco) garageArch(w, door, width, base, paint)
      if (id === olive) {
        for (const s of [-1, 1]) entry(back, door + s * 0.37, 0.73, 2.22, 0x722e26)
      } else entry(back, door, 1.17, 2.18, id === honey ? 0xe1ccae : 0x52483b)
      driveway(back, door, door, h.reach + recess, 0xbfb4a4, width)
    } else {
      const arch = [frost, clapboard, cedar, dove, lemon, clay, fern, round, rose, cream, butter].includes(id)
      if (arch) garageArch(w, door, width, base, paint)
      pairEntry(w, h, arch ? 'round' : id === navy ? 'cross' : 'bars')
    }
    if (id === umber) {
      for (const lift of [0.23, 0.68, 1.1]) for (const s of [-1, 1])
        b.rod(trim, w.pt(garage, base + lift + 0.83, 0.164), w.pt(garage + s * 1.18, base + lift, 0.164), 0.056)
      for (const [a, end] of [[0, door - width / 2], [door + width / 2, garage - h.span / 2], [garage + h.span / 2, w.len]])
        w.ledge(0x685d52, (a + end) / 2, base + 0.38, end - a, 1.17, 0.074, 0.053)
    }
    for (const room of [l, r]) {
      const wide = (room === l) !== (id === pacheco)
      const span = id === pacheco && wide ? 1.85 : wide ? 2.41 : 1.91
      const grid = id === flax || id === lemon && !wide
      windowPane(room, mid, y + (wide ? 0 : 0.16), span, wide ? 1.95 : 1.58, wide ? 3 : 2, 0.062, trim)
      if (wide && ![dove, chalk, clay, rose, denim].includes(id) || [mauve, butter, plaster].includes(id))
        room.ledge(trim, mid, y + 0.48, span, 0.062, 0.045, 0.144)
      if (grid) {
        for (let j = 1; j < 9; j++)
          room.ledge(trim, mid + (j / 9 - 0.5) * span, y + 0.96, 0.022, wide ? 1.97 : 1.6, 0.023, 0.163)
        for (const dy of [0.65, 1.27]) room.ledge(trim, mid, y + dy, span, 0.027, 0.025, 0.166)
      }
      if (wide && h.project) for (const sign of [-1, 1])
        room.ledge(paint, mid + sign * (mid - 0.36), eave - 3.04, 0.37, 0.32, 0.53, -0.249)
      if (wide && [frost, cedar, peach, umber, fern].includes(id))
        quoins(room, eave - 2.92, id === umber ? 0x67564b : id === fern || id === cedar ? paint : ivory)
      if (id === clapboard) for (let j = 0; j < 11; j++)
        room.ledge(0xafaead, mid, eave - 0.23 - j * 0.25, room.len, 0.027, 0.026, 0.018)
      if ((room === l && [denim, flax, pacheco].includes(id)) ||
        (room === r && [cedar, plaster, peach, butter, quintara].includes(id))) {
        room.ledge(trim, mid, y + 0.12, span + 0.22, 0.1, 0.42, 0.16)
        for (const s of [-1, 1]) room.ledge(trim, mid + s * 0.71, y - 0.03, 0.081, 0.32, 0.19, 0.084)
      }
      if (id === aqua || id === flax) for (const lift of [-0.13, -2.86])
        room.ledge(id === flax ? ivory : trim, mid, eave + lift, room.len, 0.14, 0.098, 0.061)
    }
    if ([navy, round, rose, cream].includes(id))
      balcony(r, 2.47, y + 0.05, id === navy || id === rose ? trim : ivory, id === round || id === cream)
    if (id === frost || id === umber) gableSweeps(l, eave, id === frost ? ivory : 0x705f54)
    if (id === lemon) {
      for (let k = 0; k < 12; k++) {
        const x = 0.54 + (l.len - 1.08) * k / 11
        b.rod(0xb9624c, l.pt(x, peak - 0.29, 0.37), l.pt(x, peak + 0.027, 0.069), 0.139)
      }
    }
    if (id === fern || id === butter || id === honey || id === rose) {
      if (id === fern) for (const x of [0.32, l.len - 0.32])
        l.ledge(paint, x, eave + 0.18, 0.64, 0.48, 0.166, 0.044)
      l.ledge(iron, mid, eave + 0.53, 0.23, 0.35, 0.061, 0.14)
      for (let k = -2; k <= 2; k++) l.ledge(paint, mid, eave + 0.53 + k * 0.078, 0.27, 0.032, 0.048, 0.182)
    }
    if (id === rose) {
      for (const [a, end] of [[0, door - width / 2], [door + width / 2, l.len]])
        w.ledge(0x8796a3, (a + end) / 2, base + 1.08, end - a, 2.98, 0.047, 0.031)
      l.ledge(trim, mid, eave - 2.87, l.len, 0.15, 0.1, 0.06)
    }
    if (id === round || id === rose || id === frost || id === umber) {
      for (const x of [0, l.len]) b.rod(id === umber ? 0x715f51 : ivory, l.pt(x, eave, 0.12), l.pt(mid, peak, 0.12), 0.088)
      l.ledge(id === umber ? 0x715f51 : ivory, mid, eave, l.len, 0.092, 0.14, 0.073)
    }
    if (id === cedar) {
      const x = 3.63, at = b.at(...point(w, x, 2.08))
      b.rod(0x674637, w.pt(x, at, 2.08), w.pt(x, at + 3.64, 2.08), 0.23)
      for (const s of [-1, 1]) {
        b.rod(0x674637, w.pt(x, at + 2.44, 2.08), w.pt(x + s * 1.4, at + 4.67, 2.08), 0.146)
        b.solid('crown', 0x37402e, ...w.pt(x + s * 0.97, at + 4.93, 2.08), 2.45, 1.79, 2.33)
      }
      b.solid('crown', 0x4b5b3d, ...w.pt(x, at + 5.22, 2.08), 2.78, 1.88, 2.28)
    }
    if (id === round) roundel(l, mid, eave + 0.72, 0.2, 14, 0.18)
    if (id === pacheco) roundel(r, 0.44, y + 1.34, 0.235, 16, 0.123)
    if (id === pacheco || id === quintara) {
      const flank = id === pacheco ? new Wall(b, ...p[2], ...p[3]) : new Wall(b, ...p[1], ...p[2])
      for (const x of [1.78, flank.len / 2, flank.len - 1.65])
        windowPane(flank, x, y + 0.12, 1.51, 1.62, 2, 0.077, trim)
    }
    if ([denim, navy, cream, quintara, rose, flax].includes(id)) shrub(w, mid * 2, 1.17, id === navy ? 2.72 : 1.18)
    if (id === pacheco) {
      shrub(w, 0.26, 1.33, 3.05)
      shrub(w, w.len - 0.43, 1.79, 2.32)
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
