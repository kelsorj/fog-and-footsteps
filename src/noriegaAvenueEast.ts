import { type Batch, type Building, Wall } from './geometry'
import { arch, garage, iron, ivory, panel, paneled, point, railing, roundel, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import { block, gate } from './surveyDetails'
import { driveway } from './forestView'
import { balcony, rowHouse, roomRoof, shortHip, type AvenueHouse as House } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { saddle } from './escondido'
import { stone } from './vicenteWest'

// East side of 41st from Noriega to Ortega. Distances along each front in metres.
const homes = new Map<string, House>([
  ['0141264', { anchor: -8565.49, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xdecbb2,
    paint: 0xd3bda2, roof: 'flat', eave: 35.54, peak: 36.33, door: 5.64, garage: 1.98, cut: 2.86, reach: 9.3,
    enamel: 0xdbc6ab, span: 2.48, width: 1.54, recess: 1.47 }],
  ['0142074', { anchor: -8563.61, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x81766d,
    paint: 0xe9e3d6, roof: 'gable', eave: 35.31, peak: 36.69, door: 1.94, garage: 5.91, cut: 4.58, reach: 6.88,
    enamel: 0x875649, span: 2.46, width: 1.48, recess: 0 }],
  ['0133779', { anchor: -8563.23, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x898d92,
    paint: 0xe3e3df, roof: 'hip', eave: 35.04, peak: 36.1, door: 1.96, garage: 5.65, cut: 4.91, reach: 7.54,
    enamel: 0xe7e5df, span: 2.46, width: 2.39, recess: 0.69 }],
  ['0096629', { anchor: -8564.14, count: 6, edge: 4, outline: 'plain', project: 'left', trim: 0x695e56,
    paint: 0xe4decd, roof: 'gable', eave: 34.95, peak: 36.01, door: 1.88, garage: 5.66, cut: 5.15, reach: 7.65,
    enamel: 0xcfc5ae, span: 2.46, width: 1.48, recess: 0 }],
  ['0058836', { anchor: -8577.07, count: 6, edge: 0, outline: 'plain', project: 'left', trim: 0x51483f,
    paint: 0xe8dcaa, roof: 'flat', eave: 35.12, peak: 35.84, door: 1.92, garage: 5.67, cut: 4.47, reach: 7.36,
    enamel: 0xe9e2cf, span: 2.46, width: 1.65, recess: 0 }],
  ['0088877', { anchor: -8561.4, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x657480,
    paint: 0xdce1cc, roof: 'hip', eave: 34.91, peak: 36.05, door: 1.94, garage: 5.55, cut: 4.1, reach: 7.39,
    enamel: 0xa2b29e, span: 2.46, width: 1.7, recess: 0 }],
  ['0141499', { anchor: -8567.38, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe9e5e0,
    paint: 0xc4b39d, roof: 'gable', eave: 34.84, peak: 36.11, door: 1.98, garage: 5.88, cut: 4.69, reach: 7.28,
    enamel: 0x91816c, span: 2.46, width: 1.46, recess: 0 }],
  ['0143135', { anchor: -8568.19, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x91a09d,
    paint: 0xd7e2e6, roof: 'flat', eave: 34.8, peak: 35.36, door: 5.33, garage: 1.85, cut: 1.95, reach: 7.24,
    enamel: 0xd5dcda, span: 2.46, width: 1.45, recess: 0 }],
  ['0140432', { anchor: -8568.97, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x22584f,
    paint: 0xeae9e4, roof: 'hip', eave: 34.6, peak: 35.73, door: 2.1, garage: 5.51, cut: 5.57, reach: 7.09,
    enamel: 0xecece8, span: 2.46, width: 1.54, recess: 0 }],
  ['0144778', { anchor: -8580.51, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xe7e6de,
    paint: 0xb7b4af, roof: 'hip', eave: 34.56, peak: 35.52, door: 5.61, garage: 1.75, cut: 1.74, reach: 7.32,
    enamel: 0xb2b2ad, span: 2.46, width: 1.53, recess: 0 }],
  ['0088236', { anchor: -8570.43, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xece4db,
    paint: 0xdcafa8, roof: 'flat', eave: 34.62, peak: 35.12, door: 1.95, garage: 5.56, cut: 5.24, reach: 7.32,
    enamel: 0xcda49d, span: 2.46, width: 1.51, recess: 0 }],
  ['0105878', { anchor: -8570.46, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0x454646,
    paint: 0xb6c9a9, roof: 'gable', eave: 34.45, peak: 35.57, door: 1.84, garage: 5.61, cut: 4.09, reach: 7.35,
    enamel: 0xa5b99d, span: 2.46, width: 1.81, recess: 0 }],
  ['0081933', { anchor: -8583.21, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0x9a5429,
    paint: 0xe6e4de, roof: 'hip', eave: 34.42, peak: 35.26, door: 1.91, garage: 5.86, cut: 4.88, reach: 7.11,
    enamel: 0xe8dece, span: 2.46, width: 2.36, recess: 0 }],
  ['0055051', { anchor: -8565.25, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x986737,
    paint: 0xd6c087, roof: 'gable', eave: 34.36, peak: 36.18, door: 1.89, garage: 5.66, cut: 4.86, reach: 7.36,
    enamel: 0xe2cb93, span: 2.46, width: 1.47, recess: 0 }],
  ['0105048', { anchor: -8569.83, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x342721,
    paint: 0x796252, roof: 'flat', eave: 34.53, peak: 35.01, door: 5.49, garage: 1.83, cut: 1.89, reach: 7.32,
    enamel: 0x745748, span: 2.46, width: 1.41, recess: 0 }],
  ['0118089', { anchor: -8573.57, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xe5e3df,
    paint: 0x969d91, roof: 'hip', eave: 34.26, peak: 35.25, door: 1.94, garage: 5.49, cut: 4.57, reach: 7.77,
    enamel: 0xa4a19a, span: 2.46, width: 1.39, recess: 0 }],
  ['0119703', { anchor: -8585.61, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0x553336,
    paint: 0xe8e2d2, roof: 'hip', eave: 34.31, peak: 35.13, door: 2.12, garage: 5.72, cut: 5.47, reach: 7.73,
    enamel: 0xe1d9d2, span: 2.46, width: 1.46, recess: 0 }],
  ['0126041', { anchor: -8574.24, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xe7e3dd,
    paint: 0xaaa59b, roof: 'flat', eave: 34.27, peak: 35.04, door: 1.92, garage: 5.54, cut: 5.26, reach: 7.43,
    enamel: 0x575f60, span: 2.46, width: 1.80, recess: 0 }],
  ['0142368', { anchor: -8576.97, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x686967,
    paint: 0xe4e3dd, roof: 'hip', eave: 34.02, peak: 35.08, door: 1.92, garage: 5.71, cut: 4.25, reach: 7.15,
    enamel: 0xe5e3dc, span: 2.46, width: 1.47, recess: 0 }],
  ['0141932', { anchor: -8577.76, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x4a342e,
    paint: 0xeae8e1, roof: 'hip', eave: 33.85, peak: 34.72, door: 5.76, garage: 1.92, cut: 1.58, reach: 7.08,
    enamel: 0xe4dcd0, span: 2.46, width: 1.52, recess: 0 }],
  ['0141812', { anchor: -8578.53, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf2e7d9,
    paint: 0xdcaba6, roof: 'gable', eave: 33.76, peak: 35.09, door: 5.64, garage: 1.96, cut: 1.44, reach: 6.98,
    enamel: 0xa93d41, span: 2.46, width: 1.49, recess: 0 }],
  ['0139864', { anchor: -8590.2, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xe9e5dc,
    paint: 0x907960, roof: 'flat', eave: 33.8, peak: 34.4, door: 5.73, garage: 1.95, cut: 1.47, reach: 7.07,
    enamel: 0x907960, span: 2.46, width: 1.49, recess: 0 }],
])

export const noriegaAvenueEastSite = (id: string) => homes.has(id) || id === '0175780'

function roofline(w: Wall, bay: Wall, other: Wall, parts: Part[], id: string, h: House) {
  const { paint, eave, peak, roof, trim = ivory } = h
  if (roof === 'flat') {
    roomRoof(bay, parts, h, 'flat')
    roomRoof(other, parts, h, 'flat', paint, peak - (id === '0126041' ? 0.54 : 0.22))
    if (id === '0141264' || id === '0139864') {
      for (const [room, cap] of [[bay, peak], [other, peak - 0.22]] as const)
        for (const offset of [0.06, 0.23, 0.37])
          room.ledge(trim, room.len / 2, cap - offset, room.len + 0.05, 0.084, 0.12, 0.065)
    }
    if (id === '0126041') {
      for (const s of [0.14, bay.len - 0.14]) {
        bay.ledge(trim, s, eave - 1.01, 0.2, peak - eave + 3.13, 0.2, 0.1)
        w.b.rod(trim, bay.pt(s, peak - 0.58, 0.16), bay.pt(bay.len / 2, peak - 0.09, 0.16), 0.099)
      }
      other.ledge(trim, other.len / 2, eave, 0.29, 0.94, 0.12, 0.058)
    }
    return
  }
  const tile = id === '0141812' ? 0x95494a : id === '0081933' ? 0x996347 : 0x514e4e
  if (id === '0118089' || id === '0081933') {
    saddle(panel(w, 0, w.len, 0.54), parts, eave, peak, 3.24, tile, paint, true)
  } else {
    if (roof === 'gable') {
      const gable = id === '0141499' ? ivory : id === '0141812' ? tile : paint
      saddle(bay, parts, eave, peak, 6.47, tile, gable)
      const x = bay.len / 2
      if (id === '0141499' || id === '0141812')
        bay.face('flat', id === '0141499' ? ivory : tile, 0, eave - 0.11, bay.len, 0.13, 0.06)
      if (id === '0141812') roundel(bay, x, eave + 0.58, 0.22, 14, 0.11)
      if (id === '0055051') {
        for (let j = -4; j <= 4; j++)
          bay.ledge(0x5b493b, x + j * 0.068, eave + 0.59, 0.074, 0.12 + Math.sqrt(16 - j * j) * 0.115, 0.071, 0.079)
      }
      if (id === '0142074' || id === '0141499') {
        for (let i = 0; i < 4; i++) bay.ledge(iron, x, eave + 0.34 + i * 0.078, 0.21, 0.051, 0.071, 0.12)
        if (id === '0142074') for (const u of [0.21, x, bay.len - 0.21])
          block(bay, parts, u, 0.49, 0.09, 0.34, eave - 0.08, u === x ? peak + 0.13 : eave + 0.46, paint)
      }
    } else shortHip(bay, parts, h, tile)
    saddle(other, parts, eave, peak - (roof === 'gable' ? 0.63 : 0.13), 3.42, tile, paint, true)
  }
  if (id === '0140432' || id === '0119703' || id === '0055051')
    for (const r of [bay, other]) r.ledge(trim, r.len / 2, eave - 0.026, r.len, 0.16, 0.25, 0.11)
  if (id === '0133779' || id === '0105878' || id === '0081933')
    block(w, parts, w.len / 2, 0.69, -0.88, 0.79, eave, peak + 0.48, paint)
}

function windows(bay: Wall, other: Wall, id: string, h: House) {
  const { eave, trim = ivory } = h
  const widths: [number, number] = ({
    '0142074': [2.51, 2.12], '0133779': [1.8, 2.32], '0088877': [1.58, 2.46],
    '0141499': [1.67, 1.36], '0143135': [1.51, 1.29], '0140432': [1.52, 1.23],
    '0144778': [1.61, 1.24], '0088236': [2.38, 1.19], '0081933': [1.76, 2.06],
    '0055051': [1.55, 1.38], '0105048': [2.38, 1.32], '0118089': [2.58, 1.42],
    '0126041': [2.23, 1.34], '0142368': [2.44, 1.34], '0141812': [2.49, 1.94],
  } as Record<string, [number, number]>)[id] ?? [2.23, 1.77]
  for (const [room, width] of [[bay, widths[0]], [other, widths[1]]] as const) {
    const x = room.len / 2
    const color = ['0142074', '0081933', '0055051', '0119703', '0105878', '0142368'].includes(id) ? trim : ivory
    windowPane(room, x, eave - 2.36, width, 1.79, width > 2.15 ? 3 : 2, 0.042, color)
    if (id === '0143135' || id === '0144778' || id === '0126041' || (id === '0088236' && room === bay))
      room.ledge(h.paint, x, eave - 0.44, width + 0.66, 0.127, 0.47, 0.21)
    if (id === '0118089' || id === '0088236')
      for (let i = 1; i < 10; i++) room.ledge(ivory, x + width * (i / 10 - 0.5), eave - 1.49, 0.024, 1.72, 0.04, 0.14)
  }
  if (id === '0141812' || id === '0142074' || id === '0143135' || id === '0141932') {
    for (const a of [0.24, bay.len - 0.24]) bay.ledge(h.paint, a, eave - 3.13, 0.43, 0.28, 0.52, -0.22)
    if (id === '0141812') bay.ledge(ivory, bay.len / 2, eave - 2.96, bay.len, 0.15, 0.19, 0.04)
  }
  if (id === '0088877') for (const s of [-1, 1]) {
    const x = bay.len / 2 + s * 1.07
    bay.ledge(trim, x, eave - 1.45, 0.49, 1.74, 0.062, 0.074)
    for (const d of [-1, 1]) bay.b.rod(0x48566a, bay.pt(x + d * 0.22, eave - 2.29, 0.13),
      bay.pt(x - d * 0.25, eave - 0.63, 0.13), 0.079)
  }
  if (id === '0081933') balcony(other, other.len, eave - 2.96, trim, true)
  if (id === '0105048') {
    const x = bay.len / 2
    bay.ledge(iron, x, eave - 2.69, 3.26, 0.12, 0.61, 0.26)
    railing(bay, x, eave - 2.63, 3.19, 0.54, iron)
    for (const dx of [-1.08, 0, 1.08]) for (const s of [-1, 1])
      bay.b.rod(iron, bay.pt(x + dx - 0.51, eave - 2.21 + s * 0.37, 0.55),
        bay.pt(x + dx + 0.51, eave - 2.21 - s * 0.37, 0.55), 0.045)
  }
  if (id === '0141932' || id === '0088236') railing(other, other.len / 2, eave - 2.97, 2.69, 0.47, ivory)
}

function lower(w: Wall, id: string, h: House) {
  const { door: u, garage: g, span, width = 1.48, trim = ivory, enamel, paint, eave, recess = 0 } = h
  const door = panel(w, 0, w.len, -recess)
  const y = w.b.at(...point(w, g, 0)), floor = w.b.at(...point(door, u, 0))
  const red = id === '0141812'
  driveway(w, g, h.cut, h.reach, red ? 0x963f41 : id === '0055051' ? 0xd3cfc5 : 0xbcb4a9, span + 0.27)
  driveway(door, u, u, h.reach + recess, red ? 0x963f41 : 0xb5ac9e, Math.min(width, 1.39))
  if (['0144778', '0088236', '0081933', '0055051', '0105048', '0118089', '0119703', '0141932', '0141812', '0139864'].includes(id))
    paneled(w, g, span, y, trim, enamel)
  else garage(w, g, y, span, enamel, ['0058836', '0088877', '0141499', '0142368'].includes(id))
  if (id === '0140432' || id === '0142074') {
    const slit = id === '0140432'
    for (const x of slit ? [g] : [g - 0.56, g + 0.56]) w.ledge(iron, x, y + 1.76, slit ? 1.41 : 0.52, 0.23, 0.031, 0.136)
  }
  if (id === '0118089' || id === '0081933')
    for (let i = 0; i < 8; i++) w.ledge(iron, g + (i - 3.5) * 0.27, y + 1.97, 0.17, 0.16, 0.034, 0.14)
  if (id === '0141499')
    for (const [l, r] of [[0, u - 0.79], [u + 0.79, g - 1.31], [g + 1.31, w.len]])
      stone(w, l, r, y - 0.22, eave - 3.02, true)
  if (red) {
    w.ledge(enamel, u, floor + 1.18, width + 0.46, 2.85, 0.04, 0.016)
    for (const [l, r] of [[0, g - 1.3], [g + 1.3, u - 0.78], [u + 0.78, w.len]])
      w.ledge(enamel, (l + r) / 2, floor + 0.17, r - l, 0.87, 0.043, 0.026)
  }
  gate(door, u, width - 0.1, id === '0081933' || id === '0133779' ? 0x888682 : iron, true)
  if (['0142074', '0058836', '0088877', '0105878', '0118089', '0119703', '0126041', '0142368', '0141932', '0141812'].includes(id))
    arch(door, u, floor, width / 2, 2, 0.35, 0.064, red ? enamel : paint, iron)
  if (id === '0088877' || id === '0143135' || id === '0140432' || id === '0141812') {
    for (const s of [-1, 1]) for (const d of [-1, 1])
      door.b.rod(0xa19b8f, door.pt(u + s * 0.63, floor + 1.06, 0.19), door.pt(u, floor + 1.06 + d * 0.95, 0.19), 0.025)
  }
  if (id === '0088877' || id === '0133779' || id === '0088236') {
    for (const a of id === '0088236' ? [3.61] : [0.54, 3.43]) {
      w.ledge(0x944939, a, floor + 0.09, 1.04, 0.56, 0.86, 0.45)
      if (id !== '0133779') shrub(w, a, 0.51, id === '0088236' ? 1.41 : 0.76)
    }
  }
  if (id === '0142074') {
    for (const a of [0.27, 3.61]) shrub(w, a, 0.68, 1.22)
    for (const a of [1.99, 3.12, 4.17]) shrub(w, 0.39, a, 1.29)
  }
  if (id === '0144778') shrub(w, 4.22, 1.05, 2.36)
  if (id === '0139864') {
    const x = 3.89, d = 1.51
    const a = w.b.at(...point(w, x, d))
    w.b.post(0x645244, ...w.pt(x, a - 0.21, d), 3.19, 0.14)
    for (let j = -1; j <= 1; j++) w.b.solid('crown', 0x35452b,
      ...w.pt(x + j * 0.91, a + 3.1 + j * 0.22, d), 2.12, 2.61, 1.99)
  }
}

// Noriega frontage turns onto a mostly blank 41st side wall. The chain link
// on the retaining wall and the tall wood screen are two separate barriers.
function yard(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const w = new Wall(b, ...lot.p[1], ...lot.p[2])
  const side = panel(w, 0, 19.19, 4.65)
  const end = new Wall(b, ...point(w, 0, 1.25), ...point(w, 0, 4.65))
  const wood = new Wall(b, ...lot.p[2], -8575.05, 3029.23)
  block(wood, parts, wood.len / 2, wood.len, 0.046, 0.092, 29.24, 31.96, 0x453231)
  for (const r of [side, end]) {
    const x = r.len / 2, base = b.at(...point(r, x, 0))
    block(r, parts, x, r.len, 0.124, 0.248, base - 0.5, base + 0.41, 0x908c87)
    parts.push(volume(r, x, 0, r.len, 0.066, base + 0.41, base + 1.23))
    r.ledge(0xa7a69e, x, base + 1.23, r.len, 0.046, 0.046)
    const n = Math.ceil(r.len / 3.27)
    for (let j = 0; j <= n; j++) b.post(0xb5b0a8, ...r.pt(j * r.len / n, base + 0.37), 0.91, 0.031)
    if (near) r.face('chainLink', ivory, 0, base + 0.41, r.len, 0.82, 0, [0, 0, r.len * 10, 8.2])
  }
  if (!near) return
  for (let i = 0; i < 40; i++) wood.ledge(0x302322, 0.08 + 0.172 * i, 30.9, 0.018, 2.09, 0.026, 0.06)
  for (const u of [0.91, 11.43]) windowPane(w, u, 33.24, 1.48, 1.57, 2)
  windowPane(w, 8.18, 30.62, 0.83, 1.44, 1)
  w.face('flat', 0x463932, 1.41, 30.92, 1.46, 1.23, 0.026)
  for (const y of [35.49, 35.61, 35.77]) w.ledge(0xd4c2aa, w.len / 2, y, w.len, 0.071, 0.12, 0.065)
}

export function noriegaAvenueEast(b: Batch, lot: Building, near: boolean) {
  const { p, id } = lot, h = homes.get(id)
  const parts: Part[] = []
  if (id === '0175780' && p.length === 4 && p[0][0] === -8560.01) {
    // Roof returns cluster at 32.7–32.8 m behind the wood screen.
    shell(b, parts, p, lot.base - 0.76, 32.78, 0xb2a496)
  } else {
    if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
    const { wall, left, right } = rowHouse(b, lot, parts, h)
    const [bay, other] = h.project === 'left' ? [left, right] : [right, left]
    roofline(wall, bay, other, parts, id, h)
    if (id === '0141264') yard(b, lot, parts, near)
    if (near) {
      windows(bay, other, id, h)
      lower(wall, id, h)
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
