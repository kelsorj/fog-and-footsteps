import { type Batch, type Building, Wall } from './geometry'
import { arch, garage, iron, ivory, panel, point, railing, roundel, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import { block, gate } from './surveyDetails'
import { driveway } from './forestView'
import { balcony, rowHouse, roomRoof, shortHip, type AvenueHouse as House } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { pickets, saddle } from './escondido'
import { stone } from './vicenteWest'

// West side of 41st between Ortega and Pacheco. Distances along each street wall in metres.
const homes = new Map<string, House>([
  ['0141139', { anchor: -8618.41, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x933f43,
    paint: 0xded4d1, roof: 'hip', eave: 33.31, peak: 34.46, door: 5.26, garage: 1.63, cut: 1.04, reach: 8.12,
    enamel: 0xd6cecc, span: 2.51, width: 1.48, recess: 0 }],
  ['0134014', { anchor: -8619.01, count: 5, edge: 0, outline: 'plain', project: 'left', trim: 0x6b6f5a,
    paint: 0xe1d6b8, roof: 'gable', eave: 33.6, peak: 34.89, door: 1.93, garage: 5.59, cut: 6.98, reach: 8.06,
    enamel: 0xc7bda3, span: 2.51, width: 1.39, recess: 0 }],
  ['0143486', { anchor: -8631.4, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x7c554b,
    paint: 0xe2e0dd, roof: 'hip', eave: 33.71, peak: 34.64, door: 1.84, garage: 5.18, cut: 5.8, reach: 8.17,
    enamel: 0xe7e4de, span: 2.51, width: 1.46, recess: 0 }],
  ['0139452', { anchor: -8620.28, count: 4, edge: 3, outline: 'plain', project: 'left', trim: 0x958357,
    paint: 0xe3dfd0, roof: 'hip', eave: 33.83, peak: 34.97, door: 2.06, garage: 5.83, cut: 5.23, reach: 8.28,
    enamel: 0xe4dfd6, span: 2.51, width: 1.45, recess: 0 }],
  ['0146287', { anchor: -8622.03, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x595e62,
    paint: 0x989da4, roof: 'hip', eave: 34.01, peak: 34.59, door: 5.91, garage: 2.24, cut: 3.19, reach: 8.84,
    enamel: 0xebe8e1, span: 2.51, width: 2.39, recess: 0 }],
  ['0114461', { anchor: -8634.37, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0x365365,
    paint: 0xe2dec8, roof: 'flat', eave: 34.04, peak: 34.36, door: 5.87, garage: 2.12, cut: 1.11, reach: 9.59,
    enamel: 0xd2c9ab, span: 2.51, width: 2.39, recess: 0 }],
  ['0145916', { anchor: -8624.66, count: 4, edge: 3, outline: 'plain', project: 'left', trim: 0x885039,
    paint: 0xbda784, roof: 'hip', eave: 34.18, peak: 35.43, door: 5.56, garage: 2.17, cut: 2.5, reach: 10.46,
    enamel: 0xd8cdb7, span: 2.51, width: 2.37, recess: 0.62 }],
  ['0144505', { anchor: -8626.21, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xa85d54,
    paint: 0xe8dfcb, roof: 'flat', eave: 34.21, peak: 34.56, door: 5.94, garage: 2.14, cut: 2.12, reach: 10.44,
    enamel: 0xd5c6b9, span: 2.51, width: 2.24, recess: 0 }],
  ['0144332', { anchor: -8637.59, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xb0b6bf,
    paint: 0xbec6cb, roof: 'flat', eave: 34.26, peak: 34.67, door: 5.79, garage: 2.11, cut: 3.65, reach: 10.43,
    enamel: 0x819594, span: 2.51, width: 2.25, recess: 0 }],
  ['0147377', { anchor: -8638.4, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x929d89,
    paint: 0xd7dcd7, roof: 'hip', eave: 34.31, peak: 35.84, door: 5.75, garage: 2.27, cut: 1.17, reach: 10.66,
    enamel: 0xe3e3db, span: 2.51, width: 2.34, recess: 1.68 }],
  ['0141025', { anchor: -8627.61, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x937d60,
    paint: 0xdaca9b, roof: 'flat', eave: 34.41, peak: 35.01, door: 5.58, garage: 2.18, cut: 1.36, reach: 9.59,
    enamel: 0xcdc195, span: 2.51, width: 2.33, recess: 0 }],
  ['0145884', { anchor: -8640.02, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x715045,
    paint: 0xad9292, roof: 'gable', eave: 34.53, peak: 36.16, door: 5.88, garage: 2.21, cut: 1.5, reach: 10.54,
    enamel: 0xe1d9d2, span: 2.51, width: 2.09, recess: 0.97 }],
  ['0144479', { anchor: -8640.75, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x535853,
    paint: 0x788582, roof: 'gable', eave: 34.5, peak: 35.81, door: 5.79, garage: 2.25, cut: 1.23, reach: 10.52,
    enamel: 0xc5c9ca, span: 2.51, width: 2.48, recess: 0 }],
  ['0146959', { anchor: -8630.79, count: 6, edge: 0, outline: 'left', project: 'left', trim: 0xaf9262,
    paint: 0xede4da, roof: 'flat', eave: 34.55, peak: 35.02, door: 5.86, garage: 2.09, cut: 2.54, reach: 8.91,
    enamel: 0xdec78c, span: 2.51, width: 2.32, recess: 1.2 }],
  ['0145378', { anchor: -8642.36, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x41484b,
    paint: 0x923638, roof: 'hip', eave: 34.61, peak: 35.72, door: 5.81, garage: 2.34, cut: 2.22, reach: 10.34,
    enamel: 0xe3dfdd, span: 2.51, width: 2.23, recess: 0 }],
  ['0146534', { anchor: -8643.12, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x376180,
    paint: 0xc7b890, roof: 'hip', eave: 34.62, peak: 35.84, door: 5.94, garage: 2.18, cut: 1.18, reach: 10.65,
    enamel: 0xddd7c3, span: 2.51, width: 2.45, recess: 0.74 }],
  ['0146973', { anchor: -8633.5, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x6c3f36,
    paint: 0x85945f, roof: 'hip', eave: 34.78, peak: 35.67, door: 5.59, garage: 2.05, cut: 2.53, reach: 10.61,
    enamel: 0x9c9e69, span: 2.51, width: 2.46, recess: 0 }],
  ['0137188', { anchor: -8645.64, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x473639,
    paint: 0xeae9e1, roof: 'gable', eave: 34.88, peak: 36.28, door: 5.74, garage: 1.99, cut: 3.08, reach: 11.09,
    enamel: 0xefeae0, span: 2.51, width: 1.48, recess: 0 }],
  ['0143908', { anchor: -8646.27, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x555d57,
    paint: 0xb0b6ac, roof: 'gable', eave: 34.92, peak: 36.26, door: 5.59, garage: 1.65, cut: 3.25, reach: 10.89,
    enamel: 0xe0ddd2, span: 2.51, width: 1.4, recess: 0 }],
  ['0131020', { anchor: -8647.09, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x986251,
    paint: 0xe2d9c4, roof: 'flat', eave: 34.9, peak: 35.55, door: 5.56, garage: 1.94, cut: 3.11, reach: 10.21,
    enamel: 0xece6dc, span: 2.51, width: 2.6, recess: 0 }],
  ['0138897', { anchor: -8647.86, count: 6, edge: 4, outline: 'right', project: 'right', trim: 0xb57970,
    paint: 0xedd6cd, roof: 'flat', eave: 34.69, peak: 35.16, door: 1.84, garage: -2.12, cut: 0.21, reach: 9.02,
    enamel: 0xe5c9bd, span: 2.51, width: 2.36, recess: 0 }],
  ['0113776', { anchor: -8651.07, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x998667,
    paint: 0xdbd9ce, roof: 'flat', eave: 36.93, peak: 37.31, door: 1.01, garage: 4.54, cut: 5.73, reach: 10.58,
    enamel: 0xdbd1ab, span: 4.54, width: 1.38, recess: 0 }],
  ['0123530', { anchor: -8635.27, count: 4, edge: 3, outline: 'plain', project: 'right', trim: 0x984845,
    paint: 0xd6d8d2, roof: 'flat', eave: 36.5, peak: 36.93, door: 1.29, garage: 9.33, cut: 10.52, reach: 7.99,
    enamel: 0xd7d2c3, span: 2.88, width: 1.5, recess: 0 }],
])

export const ortegaWestSite = (id: string) => homes.has(id)

function paneled(w: Wall, x: number, span: number, floor: number, trim: number) {
  garage(w, x, floor, span, 0xe0dbcf, false)
  for (let k = 0; k <= 4; k++) w.ledge(trim, x, floor + k * 0.55, span, 0.085, 0.054, 0.094)
  for (const s of [-0.5, 0, 0.5]) w.ledge(trim, x + span * s, floor + 1.08, 0.09, 2.24, 0.054, 0.094)
}

function apartments(b: Batch, lot: Building, parts: Part[], near: boolean, h: House) {
  const { p, id } = lot, { eave, peak, paint, door, cut, reach, garage: g, span, enamel, trim = ivory } = h
  const w = new Wall(b, ...p[h.edge], ...p[(h.edge + 1) % p.length])
  const corner = id === '0123530'
  shell(b, parts, p, lot.base - 0.96, eave, paint)
  shell(b, parts, p, eave, peak, trim)
  w.ledge(trim, w.len / 2, eave + 0.11, w.len + 0.11, 0.36, 0.52, 0.18)
  if (!near) return
  const floor = b.at(...point(w, g, 0))
  driveway(w, g, cut, reach, 0xbdb5ab, span + 0.26)
  if (!corner) {
    stone(w, 0, w.len, floor - 0.3, eave - 5.93, true)
    garage(w, g, floor, span, enamel, true)
    gate(w, door, 1.33, iron, true)
    for (const u of [0.23, w.len - 0.23]) w.ledge(trim, u, eave - 2.94, 0.45, 5.89, 0.18, 0.06)
    w.ledge(trim, w.len / 2, eave - 5.72, w.len, 0.38, 0.33, 0.11)
    for (const u of [1.9, 5.7]) {
      windowPane(w, u, eave - 5.13, 2.48, 1.88, 2, 0, trim)
      windowPane(w, u, eave - 2.01, 2.43, 1.33, 2, 0, trim)
    }
    return
  }
  // The long 41st Avenue wall has a single garage. The paired bays
  // and the pedestrian entrance turn the corner onto Pacheco.
  paneled(w, g, span, floor, trim)
  w.ledge(trim, 3.88, floor + 0.12, 7.76, 0.71, 0.12, 0.03)
  for (const u of [2.25, 5.54]) windowPane(w, u, floor + 0.88, 1.27, 1.25, 2, 0, iron)
  for (const y of [eave - 4.51, eave - 1.78]) windowPane(w, 6.42, y, 1.37, 1.24, 2, 0, iron)
  windowPane(w, 9.64, eave - 4.54, 2.39, 1.2, 3, 0, iron)
  const side = new Wall(b, ...p[2], ...p[3])
  side.face('flat', trim, 0, lot.base - 0.77, side.len, eave - 5.72 - lot.base + 0.77, 0.019)
  gate(side, door, 1.47, iron, true)
  for (const x of [4.4, 7.55]) {
    paneled(side, x, 2.71, b.at(...point(side, x, 0)), trim)
    driveway(side, x, x + 0.23, 6.95, 0xbdb5ab, 3.15)
  }
  for (const u of [2.1, 7.22]) {
    for (const y of [eave - 5.21, eave - 2.08]) windowPane(side, u, y, 3.18, 1.81, 3)
    railing(side, u, eave - 5.36, 3.43, 0.38, iron)
  }
  const back = new Wall(b, ...p[0], ...p[1])
  back.face('flat', trim, 0, lot.base - 0.54, back.len, eave - lot.base + 0.54, 0.014)
  for (const u of [1.71, 7.22]) for (const y of [eave - 5.02, eave - 2.08])
    windowPane(back, u, y, 2.27, 1.49, 2)
}

function roofs(w: Wall, left: Wall, right: Wall, parts: Part[], id: string, h: House) {
  const { paint, eave, peak, roof, trim = iron } = h
  const [a, other] = h.project === 'left' ? [left, right] : [right, left]
  if (roof === 'flat') {
    roomRoof(a, parts, h, 'flat', trim, id === '0138897' ? peak - 0.24 : peak)
    roomRoof(other, parts, h, 'flat', trim, id === '0138897' ? peak : peak - 0.22)
    if (id === '0141025' || id === '0146959' || id === '0131020') {
      a.ledge(paint, a.len / 2, peak - 0.1, a.len + 0.46, 0.18, 1.36, 0.47)
      other.ledge(paint, other.len / 2, peak - 0.32, other.len + 0.16, 0.18, 1.24, 0.47)
    }
    return
  }
  const tile = ['0143486', '0145916', '0145884', '0146534'].includes(id) ? 0x814e40 : 0x555451
  if (id === '0145378' || id === '0145916' || id === '0146973') {
    saddle(panel(w, 0, w.len, 0.58), parts, eave, peak, 3.58, id === '0145378' ? 0x41484b : tile, paint, true)
    return
  }
  if (roof === 'gable') roomRoof(a, parts, h, 'gable', tile)
  else shortHip(a, parts, h, tile)
  saddle(other, parts, eave, peak - (roof === 'gable' ? 0.47 : 0.15), 3.39, tile, paint, true)
  if (id === '0141139' || id === '0143486' || id === '0139452' || id === '0134014') {
    const u = id === '0141139' ? 0.29 : w.len - 0.31
    block(w, parts, u, 0.55, 0.12, 0.99, eave - 0.32, eave + 0.94, paint)
  }
  if (id === '0137188' || id === '0145884') {
    const peakX = a.len / 2, c = id === '0137188' ? trim : ivory
    for (const x of [0, a.len]) a.b.rod(c, a.pt(x, eave, 0.12), a.pt(peakX, peak, 0.12), 0.108)
    a.ledge(c, peakX, (eave + peak) / 2, 0.082, peak - eave, 0.07, 0.12)
    a.ledge(c, peakX, eave, a.len, 0.097, 0.09, 0.12)
  }
  if (id === '0143908' || id === '0134014' || id === '0144479')
    roundel(a, a.len / 2, eave + 0.5, 0.201, id === '0134014' ? 4 : 12, 0.13)
}

function upper(w: Wall, id: string, h: House, projected: boolean) {
  const { eave, trim = ivory } = h, x = w.len / 2, y = eave - 2.47
  const narrow = ['0141139', '0134014', '0143486', '0139452', '0143908', '0137188'].includes(id)
  const width = narrow ? projected ? 1.91 : 1.57 : Math.min(w.len - 0.64, projected ? 2.97 : 2.24)
  const stripe = id === '0144505' || id === '0138897'
  const paint = id === '0141139' || id === '0139452' || id === '0146973' ? trim : ivory
  if ((id === '0146534' && projected) || (id === '0146973' && !projected))
    w.face('flat', 0x45617b, 0, eave - 3, w.len, 3, 0.012)
  if (stripe && projected) {
    for (const u of [0.12, w.len - 0.12]) w.ledge(trim, u, eave - 1.39, 0.24, 3.19, 0.13, 0.061)
    for (const v of [eave - 2.89, eave + 0.11]) w.ledge(trim, x, v, w.len, 0.22, 0.16, 0.07)
  }
  if (id === '0141025' || id === '0144479') {
    for (let j = 0; j < 17; j++) w.ledge(h.paint, x, eave - 0.11 - j * 0.17, w.len, 0.036, 0.085, 0.037)
  }
  if (id === '0147377' || id === '0145884') {
    const c = id === '0147377' ? trim : 0xe4d4cc
    for (const u of [0.11, w.len - 0.11, x]) w.ledge(c, u, eave - 1.46, 0.15, 2.97, 0.07, 0.045)
    for (const v of [eave - 2.93, eave - 2.34, eave - 0.05]) w.ledge(c, x, v, w.len, 0.14, 0.086, 0.051)
  }
  const tall = id === '0143486' || id === '0141139' || id === '0134014'
  windowPane(w, x, y, width, tall ? 2.01 : 1.76, narrow ? 2 : projected ? 3 : 2, 0.071, paint)
  if (id === '0146287' || id === '0145916') {
    for (let i = 1; i < 14; i++) w.ledge(id === '0146287' ? ivory : iron, x + width * (i / 14 - 0.5),
      y + 0.86, 0.028, 1.72, 0.03, 0.179)
  }
  if (id === '0143486' && !projected) for (const s of [-1, 1]) {
    const u = x + s * (width / 2 + 0.34)
    w.ledge(ivory, u, y + 0.99, 0.53, 1.97, 0.072, 0.08)
    for (let j = 0; j < 6; j++) w.ledge(0xbeb8aa, u, y + 0.2 + j * 0.3, 0.46, 0.21, 0.04, 0.14)
  }
  if (id === '0137188' && projected) railing(w, x, y - 0.12, 2.18, 0.32)
  if (id === '0145378' && !projected) balcony(w, w.len, eave - 2.99, ivory, true)
  if (id === '0141139' || id === '0145916') w.ledge(trim, x, eave - 0.05, w.len, 0.14, 0.19, 0.07)
}

function lower(w: Wall, id: string, h: House) {
  const { garage: g, door: u, width = 1.64, recess = 0, reach, cut, span, enamel, trim = ivory, eave, paint } = h
  const door = panel(w, 0, w.len, -recess)
  const y = w.b.at(...point(w, g, 0)), floor = w.b.at(...point(door, u, 0))
  const rose = id === '0143486' || id === '0144505'
  driveway(w, g, cut, reach, rose ? 0xa76050 : 0xbfb6a6, span + 0.18)
  driveway(door, u, u, reach + recess, rose ? 0xa76050 : 0xa69e93, Math.min(1.44, width))
  if (id === '0144505' || id === '0114461' || id === '0138897') paneled(w, g, span, y, trim)
  else garage(w, g, y, span, enamel, ['0143486', '0146287', '0144332', '0143908', '0144479'].includes(id))
  if (id === '0147377') {
    for (const s of [-1, 1]) for (let j = 0; j < 8; j++) {
      const a = 0.25 + j * 0.37, d = Math.min(1.03, a, 2.21 - Math.max(0, a - 2.21))
      const x = Math.max(0, a - 2.21)
      w.b.rod(0x9a9c95, w.pt(g + s * x * 1.17, y + a - x, 0.09),
        w.pt(g + s * d * 1.17, y + a - d, 0.09), 0.026)
    }
  }
  if (id === '0141139') {
    for (const s of [-1, 1]) for (const d of [-1, 1])
      w.b.rod(trim, w.pt(g + s * span * 0.5, y + 1.1, 0.09), w.pt(g, y + 1.1 + d * 1.01, 0.09), 0.049)
  }
  if (id === '0141025') {
    for (const x of [3.83, 6.99]) w.ledge(0x997d63, x, floor + 0.27, 0.79, 0.66, 0.32, 0.19)
  }
  if (id === '0143908' || id === '0137188') {
    for (let j = 0; j < 7; j++) door.ledge(0x656360, u + (j - 3) * 0.18, floor + 1.13, 0.027, 2.24, 0.03, 0.193)
  }
  if (id === '0144479') {
    door.face('flat', 0x912940, u - 0.52, floor, 1.04, 2.29, 0.06)
    for (const s of [-1, 1]) windowPane(door, u + s * 0.86, floor + 0.44, 0.61, 1.81, 1)
    door.ledge(ivory, u, floor + 2.28, width, 0.094, 0.15, 0.12)
  } else {
    gate(door, u, width - 0.09, id === '0139452' || id === '0137188' ? 0x838382 : iron, true)
    if (['0141139', '0134014', '0143486', '0139452', '0146287', '0145884', '0145378', '0137188', '0143908'].includes(id))
      arch(door, u, floor, width / 2, 2.02, 0.36, 0.053, paint, iron)
  }
  if (id === '0145884') {
    for (const [l, r] of [[0, g - 1.36], [g + 1.36, u - 1.12], [u + 1.12, w.len]])
      stone(w, l, r, y - 0.24, eave - 3.04, true)
  }
  if (id === '0143486' || id === '0134014' || id === '0144332' || id === '0145378' || id === '0146973' || id === '0137188') {
    const x = u < 3 ? 0.62 : 3.69
    if (u < 3) {
      for (const a of id === '0143486' ? [x, 3.21] : [x]) {
        w.ledge(0x914e3d, a, floor + 0.13, 1.09, 0.55, 0.86, 0.44)
        w.b.solid('crown', 0x465436, ...w.pt(a, floor + 0.52, 0.49), 1.02, 0.49, 0.72)
      }
    } else shrub(w, x, 0.86, id === '0146973' ? 2.72 : 1.34)
  }
}

export function ortegaWest(b: Batch, lot: Building, near: boolean) {
  const { p, id } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  if (id === '0113776' || id === '0123530') apartments(b, lot, parts, near, h)
  else {
    // The cream gable spans a kink in the digitized front wall.
    const front = id === '0134014' ? { ...lot, p: [p[0], ...p.slice(2)] } : lot
    const { wall, left, right } = rowHouse(b, front, parts, h)
    roofs(wall, left, right, parts, id, h)
    if (id === '0143908') {
      const boundary = new Wall(b, ...point(wall, 6.98, 0.08), ...point(wall, 6.98, 7.39))
      const base = b.at(...point(boundary, 3.66, 0))
      for (const x of [0, 3.66, 7.31]) b.post(0xa2a4a3, ...boundary.pt(x, base - 0.15), 1.19, 0.057)
      boundary.ledge(0xb9bab6, 3.66, base + 1, 7.32, 0.056, 0.056)
      parts.push(volume(boundary, 3.66, 0, 7.32, 0.062, base - 0.2, base + 1))
      if (near) boundary.face('chainLink', ivory, 0, base, 7.31, 1, 0, [0, 0, 84, 12])
    }
    if (id === '0144479') {
      pickets(panel(wall, 3.54, 4.73, 7.31), parts, near)
      for (const x of [3.59, 7.21]) pickets(new Wall(b, ...point(wall, x, 0.07), ...point(wall, x, 7.31)), parts, near)
    }
    if (near) {
      upper(left, id, h, h.project === 'left')
      upper(right, id, h, h.project === 'right')
      lower(wall, id, h)
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
