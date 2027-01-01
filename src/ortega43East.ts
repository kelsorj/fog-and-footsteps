import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, roundel, shrub, windowPane, type Part } from './houseDetails'
import { block } from './surveyDetails'
import { balcony, garageArch } from './rowHouse'
import { entry } from './judahShops'
import { driveway } from './forestView'
import { fanlights, gableSweeps, meshFence, quoins, pairedCap, pairedRooms, pairDrive, pairEntry, yardFence, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0142591', { anchor: -8771.21, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf5eee4,
    paint: 0xd28a7c, roof: 'gable', eave: 29.79, peak: 31.02, door: 1.85, garage: 5.65, cut: 5.25, reach: 3.94,
    enamel: 0xf8f3e9, span: 2.62, width: 1.47, recess: 0.26 }],
  ['0144484', { anchor: -8783.13, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xece6dc,
    paint: 0xaa998a, roof: 'hip', eave: 29.68, peak: 30.74, door: 1.79, garage: 5.43, cut: 5.74, reach: 4.11,
    enamel: 0xeae6dc, span: 2.62, width: 1.51, recess: 0.3 }],
  ['0140390', { anchor: -8772.8, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xeeece8,
    paint: 0xb5b2ba, roof: 'gable', eave: 29.48, peak: 30.84, door: 1.85, garage: 5.79, cut: 5, reach: 4.01,
    enamel: 0xf3f1ee, span: 2.63, width: 1.46, recess: 0.27 }],
  ['0139563', { anchor: -8784.57, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xf0eadc,
    paint: 0xadaf9f, roof: 'flat', eave: 29.35, peak: 30.03, door: 1.82, garage: 5.63, cut: 5.83, reach: 4,
    enamel: 0xe7e1cc, span: 2.63, width: 1.49, recess: 0.25 }],
  ['0142922', { anchor: -8773.56, count: 4, edge: 1, outline: 'plain', project: 'left', trim: 0xf6eee4,
    paint: 0x7e8c89, roof: 'hip', eave: 29.12, peak: 30.18, door: 1.74, garage: 5.41, cut: 5.25, reach: 4.03,
    enamel: 0xf5f5eb, span: 2.61, width: 1.65, recess: 1.21 }],
  ['0144580', { anchor: -8786.47, count: 7, edge: 5, end: 1, outline: 'plain', project: 'left', trim: 0xf3f1e4,
    paint: 0xeeeae0, roof: 'hip', eave: 28.97, peak: 30.13, door: 1.79, garage: 5.23, cut: 5.23, reach: 3.61,
    enamel: 0xf3f0e8, span: 2.56, width: 1.47, recess: 0.29 }],
  ['0142148', { anchor: -8775.17, count: 7, edge: 2, end: 5, outline: 'plain', project: 'left', trim: 0x383639,
    paint: 0xc1c6b9, roof: 'gable', eave: 28.84, peak: 30.14, door: 1.83, garage: 5.34, cut: 5.76, reach: 3.65,
    enamel: 0xf3f0e8, span: 2.58, width: 1.49, recess: 0.77 }],
  ['0143750', { anchor: -8775.83, count: 4, edge: 1, outline: 'plain', project: 'left', trim: 0xeae7de,
    paint: 0xbdac94, roof: 'gable', eave: 28.72, peak: 30.03, door: 1.86, garage: 5.41, cut: 4.65, reach: 3.96,
    enamel: 0x452e27, span: 2.58, width: 1.57, recess: 1.04 }],
  ['0143665', { anchor: -8776.78, count: 4, edge: 1, outline: 'plain', project: 'left', trim: 0xf7f5ed,
    paint: 0xe3decc, roof: 'gable', eave: 28.57, peak: 29.93, door: 1.85, garage: 5.52, cut: 5.25, reach: 3.9,
    enamel: 0xf4f3ef, span: 2.68, width: 1.51, recess: 1.46 }],
  ['0142094', { anchor: -8778.27, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf1ece1,
    paint: 0xe6dc90, roof: 'hip', eave: 28.5, peak: 29.73, door: 1.86, garage: 5.51, cut: 5.21, reach: 4.01,
    enamel: 0xdad087, span: 2.58, width: 1.46, recess: 1.25 }],
  ['0048287', { anchor: -8790.07, count: 10, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0x4c3528,
    paint: 0xcda886, roof: 'flat', eave: 28.37, peak: 29.18, door: 1.82, garage: 5.87, cut: 6.81, reach: 3.49,
    enamel: 0x4b3122, span: 2.63, width: 1.51, recess: 0.26 }],
  ['0146141', { anchor: -8779.08, count: 4, edge: 1, outline: 'plain', project: 'left', trim: 0xf6f6f1,
    paint: 0xd1dee2, roof: 'hip', eave: 28.23, peak: 29.33, door: 1.75, garage: 5.36, cut: 4.69, reach: 3.98,
    enamel: 0xf4f5ef, span: 2.59, width: 1.48, recess: 0.27 }],
  ['0139183', { anchor: -8791.63, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x542f25,
    paint: 0xb89762, roof: 'flat', eave: 28.11, peak: 28.83, door: 1.84, garage: 5.69, cut: 4.84, reach: 4.19,
    enamel: 0x52291e, span: 2.64, width: 1.54, recess: 0.34 }],
  ['0142762', { anchor: -8793.33, count: 4, edge: 3, outline: 'plain', project: 'left', trim: 0x65a6a4,
    paint: 0xeae0cc, roof: 'gable', eave: 27.98, peak: 29.32, door: 1.84, garage: 5.49, cut: 5.53, reach: 4.08,
    enamel: 0x60a2a7, span: 2.59, width: 1.46, recess: 0.33 }],
  ['0142902', { anchor: -8781.43, count: 4, edge: 1, outline: 'plain', project: 'left', trim: 0xf3eee1,
    paint: 0xcdb394, roof: 'flat', eave: 27.86, peak: 28.55, door: 1.89, garage: 5.62, cut: 5.19, reach: 4.03,
    enamel: 0xd6bea2, span: 2.64, width: 1.45, recess: 0.32 }],
  ['0072476', { anchor: -8782.93, count: 10, edge: 8, outline: 'plain', project: 'left', trim: 0x7f4949,
    paint: 0xc7c3c9, roof: 'hip', eave: 27.81, peak: 28.85, door: 1.81, garage: 5.52, cut: 5.3, reach: 3.94,
    enamel: 0xcbbdbb, span: 2.61, width: 1.46, recess: 0.26 }],
  ['0132110', { anchor: -8783.72, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x413932,
    paint: 0x9e927c, roof: 'slope', eave: 27.68, peak: 28.52, door: 1.94, garage: 5.74, cut: 6.18, reach: 3.3,
    enamel: 0xefe7d7, span: 2.66, width: 1.51, recess: 0.23 }],
  ['0046329', { anchor: -8795.89, count: 12, edge: 0, outline: 'plain', project: 'left', trim: 0xf6f1eb,
    paint: 0xeee9bd, roof: 'gable', eave: 27.67, peak: 28.91, door: 1.79, garage: 5.35, cut: 5.11, reach: 4,
    enamel: 0xece4ca, span: 2.63, width: 1.51, recess: 1.31 }],
  ['0138984', { anchor: -8785.36, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf3f1ed,
    paint: 0xe1d8d4, roof: 'hip', eave: 27.43, peak: 28.48, door: 1.82, garage: 5.61, cut: 4.32, reach: 3.93,
    enamel: 0xa07463, span: 2.66, width: 1.48, recess: 0.3 }],
  ['0143696', { anchor: -8786.2, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x3d4042,
    paint: 0xc2c3c7, roof: 'hip', eave: 27.35, peak: 28.41, door: 1.76, garage: 5.55, cut: 4.82, reach: 4.01,
    enamel: 0xf4f4ec, span: 2.59, width: 1.53, recess: 0.26 }],
  ['0137483', { anchor: -8786.89, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x363335,
    paint: 0xada189, roof: 'flat', eave: 27.27, peak: 27.97, door: 1.9, garage: 5.74, cut: 5.23, reach: 4.13,
    enamel: 0xf2eddf, span: 2.63, width: 1.52, recess: 0.57 }],
  ['0144218', { anchor: -8787.84, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x343234,
    paint: 0xdeb9b4, roof: 'gable', eave: 27.18, peak: 28.61, door: 1.86, garage: 5.62, cut: 5.54, reach: 4.19,
    enamel: 0xe2d6c7, span: 2.64, width: 1.49, recess: 0.3 }],
  ['0131747', { anchor: -8799.28, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf6f4ef,
    paint: 0xb0bed3, roof: 'hip', eave: 27.06, peak: 28.24, door: 6.12, garage: 1.99, cut: 3.22, reach: 4.07,
    enamel: 0xf1efe8, span: 2.65, width: 1.52, recess: 0.29 }],
  ['0139484', { anchor: -8769.58, count: 4, edge: 1, outline: 'plain', project: 'left', trim: 0x483322,
    paint: 0xad8c60, roof: 'flat', eave: 29.9, peak: 30.56, door: 1.95, garage: 5.74, cut: 5.01, reach: 3.93,
    enamel: 0x533725, span: 2.62, width: 1.49, recess: 0.26 }],
])

const coral = '0142591', shakes = '0144484', mist = '0140390', sage = '0139563'
const tunnel = '0142922', wire = '0144580', railing = '0142148', dark = '0143750'
const crest = '0143665', yellow = '0142094', spruce = '0048287', ice = '0146141'
const terra = '0139183', aqua = '0142762', tan = '0142902', wine = '0072476'
const earth = '0132110', pale = '0046329', rose = '0138984', gray = '0143696'
const sand = '0137483', pink = '0144218', pacheco = '0131747', ortega = '0139484'

export const ortega43EastSite = (id: string) => homes.has(id)

export function ortega43East(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const { eave, peak, paint, trim, door, width, recess = 0, reach } = h
  const tile = [railing, dark, pink, earth].includes(id) ? 0x795542 : 0x454349
  const { w, l, r } = h.roof === 'hip'
    ? pairedCap(b, lot, parts, h, tile, id !== pacheco)
    : pairedRooms(b, lot, parts, id === coral || id === aqua ? { ...h, gambrel: true } : h, tile,
      id === terra ? 0xa47d4e : paint, 'slope', id === earth ? 0.82 : 0)
  const mid = l.len / 2, y = eave - 2.53
  if (id === wire) {
    for (const x of [0.09, w.len - 0.09])
      meshFence(new Wall(b, ...point(w, x, 0.13), ...point(w, x, reach)), parts, near, iron)
    meshFence(panel(w, 0.09, 3.76, reach), parts, near, iron)
    meshFence(panel(w, 3.76, w.len - 0.09, reach), parts, near, iron)
  }
  if (id === pale || id === ortega) yardFence(w, parts, 0.12, reach, near, ivory, id === pale ? 0.77 : 1.29)
  if (id === pacheco) {
    const floor = b.at(...point(w, w.len - 0.37, reach))
    for (let i = 0; i < 3; i++) {
      const run = reach - 0.37 * i
      block(w, parts, w.len - 0.35, 0.63, run, run - 0.09,
        floor - 0.51, floor + 0.18 * (i + 1), 0x977d63)
    }
  }
  if (id === terra) {
    for (const x of [0.29, l.len - 0.29])
      block(l, parts, x, 0.53, 0.074, 0.55, eave - 2.87, peak + 0.44, 0xa47d4e)
  }
  if (id === crest) block(l, parts, mid, 0.83, 0.081, 0.58, peak - 0.41, peak + 0.21, paint)
  if (near) {
    const lights = [mist, crest, yellow, spruce, wine, pacheco, ortega].includes(id)
    const infill = [coral, shakes, tunnel, spruce, ice, terra, aqua, sand, ortega, earth].includes(id) ? paint
      : id === wine ? 0x793f42 : id === dark ? 0xd2bba1 : id === rose ? 0xe2dcd6 : h.enamel
    const base = pairDrive(w, h, infill, lights ? id === mist ? 6 : id === wine || id === ortega ? 3 : 2 : 0,
      0xb9af9e, id === pale || id === earth ? 3 : 2)
    if ([coral, wire, tunnel, pink].includes(id)) fanlights(w, h, base, id === pink ? 4 : id === coral ? 3 : 2)
    if ([tunnel, railing, dark, crest, yellow, pale, sand].includes(id)) {
      if ([railing, crest, yellow, pale].includes(id)) garageArch(w, door, width, base, paint)
      const back = panel(w, 0, w.len, -recess)
      entry(back, door, 1.06, 2.19, 0x43352b)
      driveway(back, door, door, reach + recess, 0xb5afa6, width)
    } else {
      const rounded = [coral, mist, wire, ice, terra, aqua, rose, pink, pacheco].includes(id)
      if (rounded) garageArch(w, door, width, base, id === pink ? ivory : paint)
      pairEntry(w, h, rounded ? 'round' : id === gray || id === shakes ? 'cross' : 'bars')
    }
    for (const room of [l, r]) {
      const wide = (room === l) !== (id === pacheco)
      const span = wide ? id === pacheco ? 1.85 : 2.38 : 1.85
      const bottom = y + (wide ? 0 : 0.16), height = wide ? 1.91 : 1.58
      windowPane(room, mid, bottom, span, height, wide ? 3 : 2, 0.072, id === wine || id === aqua ? ivory : trim)
      if (id === wine || id === aqua) {
        for (const s of [-1, 1]) {
          room.ledge(trim, mid + s * (span / 2 + 0.048), bottom + height / 2, 0.096, height + 0.18, 0.088, 0.07)
          room.ledge(trim, mid, bottom + height / 2 + (height / 2 + 0.048) * s, span + 0.16, 0.096, 0.088, 0.07)
        }
      }
      if (id === pale || id === wire && !wide) {
        for (let j = 1; j < 7; j++)
          room.ledge(trim, mid + (j / 7 - 0.5) * span, bottom + height / 2, 0.025, height, 0.035, 0.153)
        room.ledge(trim, mid, bottom + height / 2, span, 0.034, 0.031, 0.152)
      }
      if (id === shakes) for (let j = 0; j < 9; j++)
        room.ledge(0x8e8073, mid, eave - 0.23 - j * 0.32, room.len, 0.025, 0.04, 0.015)
      if ([wine, gray, rose, sand, pink].includes(id) || wide && [wire, railing, spruce, aqua, tan, pale, earth].includes(id))
        room.ledge(id === wine ? ivory : trim, mid, bottom + 0.42, span, 0.059, 0.048, 0.157)
      if (wide) {
        for (const s of [-1, 1])
          room.ledge(paint, mid + s * (mid - 0.34), eave - 3.05, 0.34, 0.32, 0.55, -0.257)
        if (id === pink || id === yellow || id === crest || id === tunnel)
          quoins(room, eave - 2.92, id === pink ? ivory : paint)
      } else if ([railing, spruce, ice, tan, pale].includes(id))
        balcony(room, 2.4, y + 0.124, id === spruce ? 0x284e41 : id === ice ? 0x6d797c : ivory, id === railing)
      else if ([crest, yellow, gray, rose, terra, ortega, aqua].includes(id)) {
        room.ledge(trim, mid, y + 0.11, 2.11, 0.094, 0.38, 0.158)
        for (const s of [-1, 1]) room.ledge(trim, mid + s * 0.67, y - 0.035, 0.077, 0.28, 0.19, 0.088)
      }
    }
    if (id === sand || id === sage) {
      l.ledge(ivory, mid, eave - 0.031, l.len, 0.151, 0.081, 0.045)
      l.ledge(ivory, mid, eave + 0.18, 0.23, 0.41, 0.094, 0.045)
      if (id === sage) balcony(l, 2.54, y, ivory, false)
    }
    if (id === dark) {
      r.ledge(0x4d342a, mid, y + 0.028, 2.66, 0.12, 0.52, 0.24)
      for (const x of [mid - 1.25, mid + 1.25])
        b.rod(0x4d342a, r.pt(x, y + 0.01, 0.48), r.pt(x, y + 0.54, 0.14), 0.086)
    }
    if (id === crest) for (const x of [0.32, l.len - 0.32])
      l.ledge(paint, x, eave + 0.186, 0.68, 0.47, 0.147, 0.044)
    if (id === pale) {
      // Brick beds flank the straight walk between the pickets and garage.
      driveway(w, 0.65, 0.65, reach, 0x9e6651, 0.69)
      driveway(w, 3.22, 3.13, reach, 0x9e6651, 1.13)
      for (const x of [0.89, 2.75, 3.85]) shrub(w, x, 1.01, 0.78)
      for (let i = 0; i < 4; i++)
        l.ledge(0x716958, mid, eave + 0.57 + i * 0.079, 0.28, 0.039, 0.042, 0.202)
    }
    if (id === terra) for (const x of [0.43, 3.36]) for (let j = 0; j < 3; j++)
      shrub(w, x, 1.61 + 0.81 * j, 0.87)
    if ([pale, railing, mist, pink].includes(id)) for (const x of [0, l.len])
      b.rod(ivory, l.pt(x, eave, 0.129), l.pt(mid, peak, 0.129), 0.079)
    if (id === mist || id === pink) gableSweeps(l, eave, id === pink ? ivory : 0xc6d4de)
    if (id === railing || id === dark || id === mist) {
      if (id === dark) b.triangle('flat', 0x382c32, l.pt(0, eave, 0.135), l.pt(mid, peak, 0.135), l.pt(l.len, eave, 0.135))
      roundel(l, mid, eave + 0.69, 0.203, 14, 0.18)
    }
    if (id === aqua || id === coral || id === crest) {
      l.ledge(iron, mid, eave + 0.55, 0.246, 0.34, 0.093, 0.134)
      for (let k = -2; k <= 2; k++) l.ledge(id === aqua ? trim : paint, mid, eave + 0.55 + k * 0.08, 0.261, 0.031, 0.044, 0.187)
    }
    if (id === terra) for (let j = 0; j < 12; j++) {
      const x = 0.61 + j * (l.len - 1.22) / 11
      b.rod(0xa85340, l.pt(x, peak - 0.14, 0.33), l.pt(x, peak + 0.11, 0.08), 0.122)
    }
    if (id === pacheco) {
      roundel(r, 0.53, y + 1.35, 0.247, 14, 0.131)
      w.ledge(0x8b9bb4, w.len / 2, eave - 2.88, w.len, 0.144, 0.128, 0.048)
    }
    if (id === pacheco || id === ortega) {
      const side = id === pacheco ? new Wall(b, ...p[1], ...p[2]) : new Wall(b, ...p[0], ...p[1])
      for (const x of [1.53, side.len / 2, side.len - 1.65])
        windowPane(side, x, y + 0.16, 1.46, 1.58, 2, 0.073, trim)
    }
    if ([sage, pale, earth, terra, tan, yellow].includes(id)) {
      const high = id === tan || id === sage
      for (const x of [0.43, 3.36]) shrub(w, x, 1.01, high ? 2.49 : id === pale ? 0.77 : 1.18)
    }
    if ([spruce, aqua, mist, wine, sand, shakes].includes(id)) shrub(w, 3.41, 1.04, id === spruce ? 1.65 : 0.98)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
