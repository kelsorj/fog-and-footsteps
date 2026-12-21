import { type Batch, type Building, Wall } from './geometry'
import { arch, garage, iron, ivory, panel, point, railing, shrub, volume, windowPane, type Part } from './houseDetails'
import { block, gate } from './surveyDetails'
import { driveway } from './forestView'
import { rowHouse, roomRoof, shortHip, type AvenueHouse as House } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { stone } from './vicenteWest'

const homes = new Map<string, House>([
  ['0149787', { anchor: -8626.15, count: 4, edge: 2, outline: 'plain', project: 'left',
    paint: 0xd7d5bf, roof: 'flat', eave: 34.29, peak: 34.87, door: 1.82, garage: 5.73, cut: 5.36, reach: 7.51,
    enamel: 0xc7bdab, span: 2.62, width: 1.38, recess: 0 }],
  ['0124029', { anchor: -8624.39, count: 6, edge: 2, outline: 'plain', project: 'right', trim: 0x536877,
    paint: 0xf2efeb, roof: 'steps', eave: 34.19, peak: 35.39, door: 5.43, garage: 1.88, cut: 1.77, reach: 7.49,
    enamel: 0xf2f1ef, span: 2.62, width: 1.43, recess: 0 }],
  ['0150003', { anchor: -8627.9, count: 4, edge: 2, outline: 'plain', project: 'right',
    paint: 0xbdb093, roof: 'hip', eave: 34.17, peak: 35.36, door: 5.61, garage: 1.84, cut: 1.85, reach: 7.43,
    enamel: 0xe1d6bb, span: 2.62, width: 1.78, recess: 0.79 }],
  ['0149907', { anchor: -8638.32, count: 4, edge: 0, outline: 'plain', project: 'right',
    paint: 0xf5f1e9, roof: 'gable', eave: 34.17, peak: 35.83, door: 5.64, garage: 1.85, cut: 1.62, reach: 7.45,
    enamel: 0xc0d5ca, span: 2.62, width: 1.49, recess: 0.53 }],
  ['0150044', { anchor: -8629.5, count: 4, edge: 2, outline: 'plain', project: 'right',
    paint: 0xe6cbbc, roof: 'flat', eave: 34.34, peak: 35.08, door: 5.73, garage: 1.97, cut: 1.63, reach: 7.52,
    enamel: 0xdecbbc, span: 2.62, width: 1.59, recess: 0 }],
  ['0149002', { anchor: -8630.09, count: 4, edge: 2, outline: 'plain', project: 'right',
    paint: 0xc3bfb2, roof: 'hip', eave: 34.33, peak: 35.32, door: 5.81, garage: 1.86, cut: 1.49, reach: 7.47,
    enamel: 0xdad5cb, span: 2.62, width: 1.4, recess: 0 }],
  ['0150523', { anchor: -8630.87, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x754241,
    paint: 0xedebed, roof: 'gable', eave: 34.32, peak: 35.97, door: 5.52, garage: 1.83, cut: 1.64, reach: 7.56,
    enamel: 0xf3eeea, span: 2.62, width: 1.49, recess: 0 }],
  ['0148461', { anchor: -8631.68, count: 4, edge: 2, outline: 'plain', project: 'right',
    paint: 0xc6b9a0, roof: 'hip', eave: 34.47, peak: 35.46, door: 5.81, garage: 1.91, cut: 2.3, reach: 7.34,
    enamel: 0xf5f3ec, span: 2.62, width: 1.41, recess: 0.38 }],
  ['0147394', { anchor: -8632.56, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x21335d,
    paint: 0x91af33, roof: 'gable', eave: 34.52, peak: 36.07, door: 5.83, garage: 1.89, cut: 1.66, reach: 7.14,
    enamel: 0xb8c0d1, span: 2.62, width: 1.39, recess: 0.54 }],
  ['0065108', { anchor: -8633.3, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0x597485,
    paint: 0x98aabb, roof: 'gable', eave: 34.55, peak: 36.07, door: 5.85, garage: 1.92, cut: 1.28, reach: 7.47,
    enamel: 0xc3c6cb, span: 2.62, width: 1.91, recess: 0 }],
  ['0084769', { anchor: -8628.06, count: 4, edge: 2, outline: 'plain', project: 'right',
    paint: 0xe0d2bb, roof: 'steps', eave: 34.6, peak: 35.82, door: 5.74, garage: 1.84, cut: 1.14, reach: 7.43,
    enamel: 0xe9e3dc, span: 2.62, width: 1.46, recess: 0 }],
  ['0148568', { anchor: -8634.85, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x67606a,
    paint: 0xaba5aa, roof: 'hip', eave: 34.85, peak: 35.97, door: 5.8, garage: 1.9, cut: 1.71, reach: 7.5,
    enamel: 0xe1dfe1, span: 2.62, width: 1.49, recess: 0 }],
  ['0139132', { anchor: -8634.46, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xa18046,
    paint: 0xdabb77, roof: 'hip', eave: 35.01, peak: 36.12, door: 5.73, garage: 1.89, cut: 1.28, reach: 7.51,
    enamel: 0x936144, span: 2.62, width: 1.44, recess: 0.59 }],
  ['0144102', { anchor: -8635.28, count: 4, edge: 2, outline: 'plain', project: 'right',
    paint: 0x876d7d, roof: 'flat', eave: 35.33, peak: 36.13, door: 5.66, garage: 1.86, cut: 1.26, reach: 7.72,
    enamel: 0xede5de, span: 2.62, width: 1.41, recess: 0.76 }],
  ['0142263', { anchor: -8635.96, count: 4, edge: 2, outline: 'plain', project: 'right',
    paint: 0xdbb89d, roof: 'gable', eave: 35.54, peak: 37.12, door: 5.57, garage: 1.81, cut: 1.61, reach: 7.49,
    enamel: 0xd0c5ae, span: 2.62, width: 1.51, recess: 0 }],
  ['0140078', { anchor: -8636.86, count: 6, edge: 2, outline: 'left', project: 'left',
    paint: 0xafb0b8, roof: 'flat', eave: 35.97, peak: 36.78, door: 5.44, garage: 1.57, cut: 1.18, reach: 7.12,
    enamel: 0xccc9c7, span: 2.62, width: 1.59, recess: 0 }],
  ['0142822', { anchor: -8637.56, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xc5ae81,
    paint: 0xeed8c0, roof: 'gable', eave: 36.20, peak: 37.85, door: 5.72, garage: 1.73, cut: 1.18, reach: 7.58,
    enamel: 0xe6daa2, span: 2.62, width: 1.46, recess: 0 }],
  ['0140691', { anchor: -8638.35, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x7c3338,
    paint: 0xe6dfd7, roof: 'gable', eave: 36.89, peak: 37.72, door: 5.76, garage: 1.73, cut: 1.78, reach: 7.68,
    enamel: 0xe8dbd8, span: 2.62, width: 1.52, recess: 0 }],
  ['0142948', { anchor: -8639.14, count: 4, edge: 2, outline: 'plain', project: 'right',
    paint: 0xc7a697, roof: 'hip', eave: 37.29, peak: 38.39, door: 5.62, garage: 1.87, cut: 1.47, reach: 7.5,
    enamel: 0xede5df, span: 2.62, width: 1.54, recess: 0 }],
  ['0042244', { anchor: -8639.92, count: 16, edge: 14, outline: 'plain', project: 'right',
    paint: 0xd4c6a9, roof: 'flat', eave: 37.89, peak: 38.58, door: 5.85, garage: 1.87, cut: 1.58, reach: 7.68,
    enamel: 0x8c7869, span: 2.62, width: 1.62, recess: 0 }],
  ['0142858', { anchor: -8640.74, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x574842,
    paint: 0xb2a694, roof: 'hip', eave: 38.19, peak: 39.24, door: 5.61, garage: 1.86, cut: 1.71, reach: 7.62,
    enamel: 0xe3e1dc, span: 2.62, width: 1.84, recess: 0 }],
  ['0141665', { anchor: -8641.48, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xa3504b,
    paint: 0xe6aea5, roof: 'hip', eave: 38.78, peak: 39.91, door: 5.66, garage: 1.72, cut: 1.78, reach: 7.62,
    enamel: 0xdba79e, span: 2.62, width: 1.47, recess: 0 }],
  ['0142035', { anchor: -8642.28, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x373137,
    paint: 0xa0806a, roof: 'gable', eave: 39.21, peak: 40.98, door: 5.6, garage: 1.85, cut: 1.59, reach: 7.6,
    enamel: 0x848384, span: 2.62, width: 1.44, recess: 0.34 }],
  ['0141956', { anchor: -8654.07, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xa45445,
    paint: 0xe2ae98, roof: 'hip', eave: 39.92, peak: 40.84, door: 5.77, garage: 1.79, cut: 1.92, reach: 7.49,
    enamel: 0xad5a4c, span: 2.62, width: 1.49, recess: 0 }],
])

export const quintaraEastSite = (id: string) => homes.has(id)

// The two broken pitches have a clipped shoulder and a shallow upper ridge.
function gambrel(w: Wall, parts: Part[], h: House, tile: number) {
  const { eave, peak, paint } = h
  const shoulder = eave + (peak - eave) * 0.72
  const span = w.len, mid = span / 2, depth = 6.4
  const outline = [[0, eave], [0.48, shoulder], [mid, peak], [span - 0.48, shoulder], [span, eave]]
  for (let i = 1; i < outline.length; i++) {
    const [a, u] = outline[i - 1], [b, v] = outline[i]
    w.b.quad('flat', tile, w.pt(a, u, 0.1), w.pt(b, v, 0.1), w.pt(b, v, -depth), w.pt(a, u, -depth))
    w.b.triangle('flat', paint, w.pt(mid, eave, 0), w.pt(b, v, 0), w.pt(a, u, 0))
    w.b.triangle('flat', paint, w.pt(mid, eave, -depth), w.pt(a, u, -depth), w.pt(b, v, -depth))
  }
  parts.push(volume(w, mid, -depth / 2, span - 0.96, depth, eave, shoulder),
    volume(w, mid, -depth / 2, span * 0.29, depth, shoulder, peak))
}

function roofs(left: Wall, right: Wall, parts: Part[], h: House, id: string) {
  const { roof, eave, peak, paint } = h
  const tile = id === '0142948' ? 0x994f47 : id === '0142263' ? 0x855044 :
    id === '0147394' ? 0x343850 : 0x544f4d
  const main = id === '0149787' ? left : right, wing = main === left ? right : left
  if (roof === 'steps') gambrel(main, parts, h, tile)
  else if (roof === 'hip') shortHip(main, parts, h, tile)
  else if (id === '0144102') {
    // Tile inset between two stucco uprights above the arch.
    shortHip(main, parts, h, 0xac5944)
    for (const u of [0.32, main.len - 0.32]) block(main, parts, u, 0.64, 0.11, 1.44, eave, peak + 0.17, paint)
  } else roomRoof(main, parts, h, roof, tile)
  if (roof === 'flat' || id === '0140691')
    roomRoof(wing, parts, h, 'flat', tile, peak - 0.27)
  else shortHip(wing, parts, { ...h, peak: eave + 0.67 }, id === '0147394' ? 0x796756 : tile)
  if (id === '0150523') block(main, parts, main.len / 2, 0.73, 0.09, 0.44, peak - 0.56, peak + 0.09, paint)
}

const balconies = new Map([
  ['0147394', 0x202234], ['0065108', 0x4c656c], ['0139132', 0xb4904b],
  ['0140078', ivory], ['0142822', 0xe2cc9b], ['0140691', 0x7c3338],
])
function upper(left: Wall, right: Wall, h: House, id: string) {
  const { paint, eave } = h
  const y = eave - 2.42, l = left.len / 2, r = right.len / 2
  const trim = ['0140691', '0141665', '0141956', '0147394', '0065108'].includes(id) ? h.trim : ivory
  const grid = id === '0150003' || id === '0042244' || id === '0124029'
  const corner = id === '0141956', masonry = id === '0142858'
  const shelf = id === '0150523' || id === '0084769' || corner || id === '0144102'
  for (const w of [left, right]) {
    const wide = w === (id === '0149787' ? left : right) && !corner
    const span = wide ? 2.43 : 1.86
    const x = w.len / 2 + (corner && w === right ? 0.61 : 0)
    if (masonry) stone(w, 0, w.len, eave - 2.91, eave - 0.09, false)
    windowPane(w, x, y, span, wide ? 1.92 : 1.68, grid ? (wide ? 6 : 4) : (wide ? 3 : 2), masonry ? 0.05 : 0, trim)
    if (grid) for (const d of [0.38, 0.82]) w.ledge(ivory, x, y + d, span, 0.036, 0.034, 0.073)
    if (h.roof === 'flat' || id === '0150003') w.ledge(paint, w.len / 2, eave - 0.02, w.len, 0.11, 0.16, 0.06)
  }
  if (shelf) left.ledge(corner ? 0xa45445 : id === '0150523' ? 0x713d3c : ivory, l, y - 0.13, 2.02, 0.11, 0.4, 0.14)
  const rail = balconies.get(id)
  if (rail) {
    left.ledge(rail, l, y - 0.14, 2.69, 0.12, 0.53, 0.21)
    railing(left, l, y - 0.14, 2.62, 0.46, rail)
    for (const dx of [-1.31, 1.31]) left.ledge(rail, l + dx, y + 0.68, 0.067, 0.054, 0.46, 0.23)
  }
  if (id === '0147394') {
    right.b.triangle('flat', ivory, right.pt(0.12, eave, 0.115), right.pt(r, h.peak - 0.14, 0.115),
      right.pt(right.len - 0.12, eave, 0.115))
    for (const u of [0.36, right.len - 0.36])
      right.ledge(0x273560, u, eave - 3.16, 0.43, 0.34, 0.38, -0.16)
    right.ledge(0x273560, r, eave - 2.91, right.len, 0.17, 0.11, 0.066)
  }
  const round = ['0147394', '0065108', '0142822'].includes(id)
  if (round || corner || h.roof === 'steps' || id === '0150523') {
    const x = corner ? 0.82 : r, z = corner ? y + 1.19 : eave + 0.53
    const color = corner ? h.trim! : id === '0147394' ? 0x273560 : ivory
    for (let i = -4; i <= 4; i++)
      right.ledge(color, x, z + i * 0.054, round || corner ? Math.sqrt(25 - i * i) * 0.105 : 0.37, 0.058, 0.081, 0.136)
    for (const d of [-0.1, 0, 0.1]) right.ledge(corner ? paint : iron, x, z + d, 0.27, 0.044, 0.031, 0.199)
  }
  if (id === '0142263') {
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++)
      right.ledge(ivory, r + s * (0.09 + i * i * 0.009), eave + i * 0.113, 0.21, 0.134, 0.073, 0.136)
    right.ledge(ivory, r, eave, right.len, 0.12, 0.12, 0.06)
  }
}

function frontage(w: Wall, h: House, id: string) {
  const { garage: g, span, door, recess = 0, width = 1.45, enamel, eave, paint } = h
  const floor = w.b.at(...point(w, g, 0))
  const back = panel(w, 0, w.len, -recess)
  const base = w.b.at(...point(back, door, 0))
  const grid = id === '0147394' || id === '0140691' || id === '0141665' || id === '0142035'
  garage(w, g, floor, span, enamel, !grid && !['0149787', '0142822', '0150523', '0139132', '0142858', '0042244'].includes(id))
  if (grid) {
    if (id === '0141665')
      for (let i = 0; i < 3; i++) w.face('flat', 0xd9beb6, g - 1.28, floor + i * 0.55, 2.56, 0.55, 0.06)
    const trim = h.trim ?? iron
    for (let i = 0; i <= 4; i++) w.ledge(trim, g, floor + i * 0.55, span, 0.117, 0.058, 0.091)
    for (const dx of [-1.27, 0, 1.27]) w.ledge(trim, g + dx, floor + 1.1, 0.099, 2.31, 0.058, 0.091)
  }
  if (id === '0142858') {
    for (const [a, b] of [[0, 0.49], [3.25, 4.58], [6.67, w.len]])
      stone(w, a, b, floor, eave - 3.11, false)
    stone(w, 0, w.len, floor + 2.51, eave - 3.11, false)
  }
  const white = ['0149787', '0065108', '0042244', '0142263', '0150523'].includes(id)
  gate(back, door, width - 0.09, white ? 0xbababc : iron, !recess)
  if (['0124029', '0150003', '0149907', '0150523', '0148461', '0147394', '0084769', '0139132',
    '0144102', '0142263', '0142822', '0142035', '0141956'].includes(id)) {
    const rise = id === '0144102' ? 0.72 : 0.34
    arch(back, door, base, width / 2, 2.46 - rise, rise, 0.081, id === '0150003' ? ivory : paint, iron)
  }
  if (id === '0142858') driveway(w, 3.85, 3.85, 5.04, 0x8baca0, 1.01)
  if (id === '0142948' || id === '0042244' || id === '0141956')
    w.ledge(id === '0141956' ? 0xac5945 : ivory, w.len / 2, eave - 3.09, w.len, 0.13, 0.14, 0.049)
  const approach = id === '0142858' ? 0x8baca0 : id === '0150044' ? 0xa86f62 : 0xbdb5ac
  driveway(w, g, h.cut, h.reach, approach, span + 0.35)
  driveway(w, door, door, h.reach, approach, width + 0.24)
  if (['0149787', '0149002', '0139132', '0144102', '0142822', '0142948', '0042244', '0141665', '0141956'].includes(id)) {
    shrub(w, 3.93, 1.05, id === '0149787' || id === '0042244' ? 2.36 : 1.16)
    if (id === '0141665' || id === '0042244') shrub(w, 7.02, 1.22, 1.91)
  }
}

export function quintaraEast(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || h.count !== p.length || h.anchor !== p[0][0]) return
  const parts: Part[] = []
  const { wall, left, right } = rowHouse(b, lot, parts, h)
  roofs(left, right, parts, h, id)
  if (id === '0147394' || id === '0142035') {
    const green = id === '0147394'
    const y = b.at(...point(wall, 0, 2.36))
    block(wall, parts, 0.055, 0.15, 4.96, 4.99, y - 0.36, y + (green ? 0.64 : 0.39),
      green ? 0x79523b : 0xc4af92)
    if (green) wall.ledge(0x503a31, 0.055, y + 0.64, 0.18, 0.065, 5, 2.47)
  }
  if (id === '0142948') {
    // Keep both gate passages clear through the low brick boundary.
    const y = b.at(...point(wall, 3.51, 5.22))
    for (const [u, span] of [[3.94, 1.58], [6.84, 0.97]]) {
      block(wall, parts, u, span, 5.33, 0.19, y - 0.49, y + 1.07, 0x965d50)
      wall.ledge(0xba8369, u, y + 1.07, span, 0.078, 0.23, 5.24)
    }
    block(wall, parts, 0.09, 0.18, 5.33, 5.34, y - 0.44, y + 1.07, 0x965d50)
  }
  if (near) {
    upper(left, right, h, id)
    frontage(wall, h, id)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
