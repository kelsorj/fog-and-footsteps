import { type Batch, type Building, Wall } from './geometry'
import { arch, garage, iron, ivory, panel, point, railing, shrub, volume, windowPane, type Part } from './houseDetails'
import { block, gate } from './surveyDetails'
import { driveway } from './forestView'
import { balcony, rowHouse, roomRoof, shortHip, type AvenueHouse as House } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { saddle } from './escondido'
import { stone } from './vicenteWest'

// West frontage of 41st Avenue from Pacheco to Quintara, in walking order.
// Eaves follow the street grade. Several long parcels have their lowest
// point in the rear yard, more than two meters below the garage.
const homes = new Map<string, House>([
  ['0146399', { anchor: -8642.53, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x795749,
    paint: 0xd5b8b4, roof: 'hip', eave: 33.56, peak: 34.56, door: 5.66, garage: 1.88, cut: 3.31, reach: 10.67,
    enamel: 0x89929b, span: 2.61, width: 1.65, recess: 0.58 }],
  ['0147785', { anchor: -8643.43, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x985341,
    paint: 0xefbb12, roof: 'flat', eave: 34.05, peak: 34.88, door: 5.69, garage: 1.93, cut: 2.85, reach: 10.84,
    enamel: 0xd9aa13, span: 2.61, width: 1.75, recess: 0.37 }],
  ['0147870', { anchor: -8643.39, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x535554,
    paint: 0xc4beb0, roof: 'gable', eave: 34.27, peak: 35.94, door: 5.58, garage: 1.85, cut: 1.24, reach: 10.25,
    enamel: 0xb5afa5, span: 2.61, width: 1.38, recess: 0.43 }],
  ['0147672', { anchor: -8654.82, count: 4, edge: 2, outline: 'plain', project: 'right',
    paint: 0xd3c287, roof: 'flat', eave: 34.32, peak: 34.82, door: 5.65, garage: 1.78, cut: 0.46, reach: 10.17,
    enamel: 0xede9db, span: 2.42, width: 1.74, recess: 0 }],
  ['0147261', { anchor: -8655.61, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x974a45,
    paint: 0xe2c1b1, roof: 'hip', eave: 34.46, peak: 35.34, door: 5.71, garage: 1.82, cut: 2.78, reach: 10.66,
    enamel: 0xba8375, span: 2.61, width: 1.55, recess: 0 }],
  ['0135407', { anchor: -8646.53, count: 4, edge: 0, outline: 'plain', project: 'right',
    paint: 0xd5b3bc, roof: 'flat', eave: 34.61, peak: 35.04, door: 5.67, garage: 1.95, cut: 3.17, reach: 10.71,
    enamel: 0xcfa8af, span: 2.61, width: 1.95, recess: 0 }],
  ['0081054', { anchor: -8657.27, count: 10, edge: 8, outline: 'plain', project: 'right',
    paint: 0xd9d6c5, roof: 'flat', eave: 34.69, peak: 35.15, door: 5.55, garage: 1.9, cut: 1.85, reach: 10.38,
    enamel: 0xe3dfc7, span: 2.61, width: 1.84, recess: 0 }],
  ['0143262', { anchor: -8657.92, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x433e3a,
    paint: 0xc9bc95, roof: 'flat', eave: 34.79, peak: 35.24, door: 5.97, garage: 1.95, cut: 2.35, reach: 10.87,
    enamel: 0xd6c490, span: 2.61, width: 1.66, recess: 0 }],
  ['0148718', { anchor: -8658.78, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x69332c,
    paint: 0xeaddbe, roof: 'hip', eave: 34.84, peak: 35.85, door: 5.68, garage: 1.83, cut: 2.06, reach: 10.72,
    enamel: 0xcfc1a6, span: 2.61, width: 1.68, recess: 0.68 }],
  ['0148030', { anchor: -8649.52, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x882d2d,
    paint: 0x748ea8, roof: 'hip', eave: 34.86, peak: 35.91, door: 5.73, garage: 1.94, cut: 2.62, reach: 10.63,
    enamel: 0xd5d9db, span: 2.61, width: 1.53, recess: 0 }],
  ['0062387', { anchor: -8667.0, count: 4, edge: 2, outline: 'plain', project: 'left',
    paint: 0xcdbfaf, roof: 'steps', eave: 34.82, peak: 36.14, door: 5.69, garage: 2.24, cut: 2.67, reach: 9.96,
    enamel: 0xc6beba, span: 2.61, width: 2.02, recess: 0 }],
  ['0113407', { anchor: -8664.67, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x524a44,
    paint: 0xe7994d, roof: 'gable', eave: 34.98, peak: 36.29, door: 5.36, garage: 1.95, cut: 1.96, reach: 10.32,
    enamel: 0xe4dad1, span: 2.61, width: 1.1, recess: 0.71 }],
  ['0032415', { anchor: -8672.87, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x985737,
    paint: 0xb8b59d, roof: 'hip', eave: 34.99, peak: 35.98, door: 5.83, garage: 2.35, cut: 2.83, reach: 10.12,
    enamel: 0xd1cebc, span: 2.61, width: 2.5, recess: 0.62 }],
  ['0075276', { anchor: -8669.35, count: 8, edge: 2, outline: 'plain', project: 'left',
    paint: 0xdbd4c2, roof: 'flat', eave: 34.92, peak: 35.35, door: 5.64, garage: 1.99, cut: 1.3, reach: 10.32,
    enamel: 0xc1b99c, span: 2.61, width: 2.34, recess: 0 }],
  ['0149255', { anchor: -8652.91, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xcdb477,
    paint: 0x505a9c, roof: 'flat', eave: 34.79, peak: 35.32, door: 5.92, garage: 1.96, cut: 1.38, reach: 10.38,
    enamel: 0xcbb672, span: 2.61, width: 1.54, recess: 0.37 }],
  ['0146605', { anchor: -8664.3, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x742e2b,
    paint: 0xe8decd, roof: 'hip', eave: 34.75, peak: 35.98, door: 5.73, garage: 2.04, cut: 2.33, reach: 10.22,
    enamel: 0x733631, span: 2.61, width: 2.64, recess: 1.21 }],
  ['0143194', { anchor: -8665.03, count: 4, edge: 2, outline: 'plain', project: 'left',
    paint: 0xbdc5c9, roof: 'flat', eave: 34.72, peak: 35.09, door: 5.74, garage: 2.06, cut: 1.48, reach: 9.79,
    enamel: 0xbdc7c9, span: 2.61, width: 1.93, recess: 0 }],
  ['0112513', { anchor: -8665.84, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xa05642,
    paint: 0xd1c4ad, roof: 'flat', eave: 34.63, peak: 35.01, door: 5.67, garage: 2.06, cut: 2.78, reach: 10.07,
    enamel: 0xe1dfd7, span: 2.61, width: 2.38, recess: 0 }],
  ['0149705', { anchor: -8666.63, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x813e33,
    paint: 0xd9b855, roof: 'hip', eave: 34.59, peak: 35.76, door: 5.78, garage: 2.38, cut: 1.56, reach: 10.27,
    enamel: 0xe2ded3, span: 2.61, width: 2.24, recess: 0 }],
  ['0146452', { anchor: -8656.63, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x383e43,
    paint: 0x889180, roof: 'hip', eave: 34.49, peak: 35.66, door: 5.78, garage: 2.35, cut: 2.01, reach: 10.22,
    enamel: 0xc2c0b4, span: 2.61, width: 2.18, recess: 0 }],
  ['0129519', { anchor: -8668.1, count: 6, edge: 4, outline: 'plain', project: 'left',
    paint: 0xcfc0a1, roof: 'flat', eave: 34.35, peak: 34.86, door: 5.95, garage: 2.13, cut: 3.22, reach: 9.98,
    enamel: 0xc8bd9c, span: 2.61, width: 2.29, recess: 0 }],
  ['0145655', { anchor: -8668.94, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x444952,
    paint: 0xe0dfdc, roof: 'hip', eave: 34.13, peak: 35.19, door: 5.76, garage: 1.95, cut: 3.31, reach: 10.22,
    enamel: 0x54657c, span: 2.61, width: 2.39, recess: 0.94 }],
  ['0124590', { anchor: -8671.88, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x693a2d,
    paint: 0xdeceac, roof: 'steps', eave: 34.06, peak: 37.14, door: 5.83, garage: 2.08, cut: 2.9, reach: 10.24,
    enamel: 0x6e3935, span: 2.61, width: 2.19, recess: 0 }],
  ['0145273', { anchor: -8670.57, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x4e4b48,
    paint: 0xc0b9ae, roof: 'hip', eave: 33.82, peak: 34.94, door: 5.85, garage: 2.38, cut: 1.86, reach: 10.31,
    enamel: 0xb2ada3, span: 2.61, width: 2.13, recess: 0 }],
])

export const pachecoWestSite = (id: string) => homes.has(id)

const chimneys = new Map([
  ['0135407', 3.62], ['0062387', 0.53], ['0113407', 0.52], ['0032415', 0.52],
  ['0075276', 3.39], ['0146605', 0.55], ['0143194', 0.53], ['0112513', 0.58],
  ['0149705', 0.52], ['0146452', 0.57], ['0129519', 0.63], ['0145655', 3.94], ['0145273', 3.88],
])

function roofs(w: Wall, left: Wall, right: Wall, parts: Part[], id: string, h: House) {
  const { eave, peak, paint, roof, trim } = h
  const tile = trim ?? 0x565450
  if (id === '0124590') {
    // Third story set behind a roof terrace. The two arched lights sit
    // in the parapet, directly above the two lower window groups.
    block(w, parts, w.len / 2, w.len, -1.42, 11.68, eave, peak, paint)
    const back = panel(w, 0, w.len, -1.42)
    for (const x of [1.87, 5.68]) {
      arch(back, x, peak - 0.18, 1.09, 0.18, 0.51, 0.08, paint, 0x586473)
      back.ledge(ivory, x, peak + 0.14, 0.07, 0.69, 0.06, 0.16)
      windowPane(back, x, eave + 0.44, 1.58, 2.02, 2)
    }
    railing(left, left.len / 2, eave, left.len - 0.13, 0.07, iron)
  } else if (id === '0062387') {
    // Two overlapping mono-pitch roofs, with the higher one on the left.
    for (const room of [left, right]) {
      const a = room === left ? eave + 0.72 : eave + 0.54
      const c = room === left ? peak : eave + 0.74
      block(room, parts, room.len / 2, room.len, 0, 5.74, eave, a, paint)
      room.b.triangle('flat', paint, room.pt(0, a), room.pt(room.len, a), room.pt(room.len, c))
      room.b.quad('flat', 0x635d58, room.pt(0, a, 0.28), room.pt(room.len, c, 0.28),
        room.pt(room.len, c, -5.74), room.pt(0, a, -5.74))
      room.b.rod(ivory, room.pt(0, a, 0.29), room.pt(room.len, c, 0.29), 0.16)
      parts.push(volume(room, room.len - 0.37, -2.68, 0.74, 5.18, a, c))
    }
  } else if (id === '0146605' || id === '0145655') {
    saddle(panel(w, 0, w.len, 0.54), parts, eave, peak, 4.14, tile, paint, true)
  } else if (id === '0147785') {
    roomRoof(left, parts, h, 'flat', tile, eave + 0.47)
    saddle(right, parts, eave, eave + 0.62, 3.78, tile, paint, true)
    for (const x of [0.46, right.len - 0.46])
      block(right, parts, x, 0.92, 0.07, 1.36, eave, peak, paint)
  } else if (roof === 'flat') {
    roomRoof(left, parts, h, 'flat', tile, peak - (h.project === 'left' ? 0 : 0.17))
    roomRoof(right, parts, h, 'flat', tile, peak - (h.project === 'right' ? 0 : 0.17))
  } else {
    const l = h.project === 'left'
    if (roof === 'gable') roomRoof(l ? left : right, parts, id === '0113407' ? { ...h, paint: ivory } : h, 'gable', 0x55534f)
    else if (id === '0148030' || id === '0149705')
      roomRoof(l ? left : right, parts, h, 'slope', id === '0148030' ? 0x494f54 : tile)
    else shortHip(l ? left : right, parts, h, id === '0147261' ? 0x595c56 : tile)
    shortHip(l ? right : left, parts, { ...h, peak: peak - (roof === 'gable' ? 0.62 : 0.19) },
      id === '0147261' || id === '0148030' ? 0x4a5055 : tile)
  }
  const x = chimneys.get(id)
  if (x !== undefined) {
    const top = peak + (id === '0146605' || id === '0149705' ? 0.66 : 0.33)
    const stack = id === '0113407' ? ivory : paint
    block(w, parts, x, 0.88, 0.59, 0.74, id === '0113407' ? eave : eave - 2.79, top, stack)
    w.ledge(stack, x, top, 1.01, 0.12, 0.84, 0.22)
    w.ledge(iron, x, top + 0.17, 0.53, 0.23, 0.4, 0.21)
  }
}

function upper(w: Wall, l: Wall, r: Wall, id: string, h: House) {
  const { paint, eave, trim = ivory } = h
  const y = eave - 2.43, lx = l.len / 2, rx = r.len / 2
  const pink = id === '0146399', tan = id === '0124590'
  const color = ['0147261', '0143262', '0149255', '0146605', '0145273'].includes(id) ? trim : ivory
  if (['0062387', '0143262', '0146452', '0145655', '0032415'].includes(id)) {
    for (const room of [l, r]) for (let i = 0; i < 13; i++)
      room.ledge(paint, room.len / 2, eave - 2.89 + 0.23 * i, room.len, 0.207, 0.035, 0.012)
  }
  windowPane(l, lx, y, h.project === 'left' ? 2.51 : 1.99, 1.86, tan || id === '0032415' ? 3 : 2, 0, color)
  windowPane(r, pink ? rx + 0.45 : rx, y, pink ? 1.57 : h.project === 'right' ? 2.42 : 2.04,
    1.92, tan || id === '0147261' ? 3 : 2, 0, color)
  if (id === '0146605') {
    l.ledge(trim, lx - 1.23, y + 0.93, 0.52, 1.94, 0.1, 0.14)
    for (let i = 0; i < 6; i++) w.b.rod(0xa35645, l.pt(lx - 1.47, y + 0.28 * i, 0.21),
      l.pt(lx - 1, y + 0.28 * i + 0.44, 0.21), 0.05)
  }
  if (id === '0129519') {
    for (let j = 1; j < 5; j++) r.ledge(ivory, rx - 1.02 + j * 0.41, y + 0.95, 0.042, 1.94, 0.054, 0.093)
  }
  if (pink || id === '0147870') {
    const x = pink ? 0.73 : rx, m = pink ? y + 1.36 : eave + 0.71
    for (let i = 0; i < 16; i++) {
      const at = (j: number) => r.pt(x + Math.cos(j * Math.PI / 8) * 0.26, m + Math.sin(j * Math.PI / 8) * 0.26, 0.11)
      w.b.triangle('flat', 0x475563, r.pt(x, m, 0.11), at(i), at(i + 1))
      w.b.rod(ivory, at(i), at(i + 1), 0.048)
    }
  }
  if (['0147672', '0135407', '0148718'].includes(id)) balcony(l, 2.59, y - 0.34, trim, id === '0148718')
  if (['0146605', '0143194', '0145655', '0124590'].includes(id)) balcony(r, 2.74, y - 0.37, trim, false)
  if (id === '0081054' || id === '0135407') {
    if (id === '0081054') balcony(w, w.len - 0.87, y - 0.43, iron, false)
    const room = id === '0081054' ? w : l
    for (let u = 0.77; u < room.len - 0.39; u += 0.59)
      room.b.solid('crown', 0x526336, ...room.pt(u, y - 0.02, 0.46), 0.68, 0.57, 0.51)
  }
  if (id === '0113407') {
    l.ledge(ivory, lx, eave - 2.86, l.len, 0.14, 0.23, 0.08)
    for (const room of [l, r]) {
      const span = room === l ? 2.51 : 2.04
      for (let i = 1; i < 10; i++)
        room.ledge(iron, room.len / 2 + span * (i / 10 - 0.5), y + 0.93, 0.023, 1.78, 0.025, 0.13)
    }
  }
  if (id === '0032415') {
    for (let j = 0; j < 15; j++)
      w.b.rod(0xb06b48, r.pt(j * 0.25, y + 0.07, 0), r.pt(j * 0.25, y - 0.36, 0.62), 0.22)
  }
  if (id === '0147870' || id === '0146452') {
    const bay = id === '0146452' ? r : l
    bay.ledge(paint, bay.len / 2, y - 0.09, 2.77, 0.13, 0.58, 0.24)
    for (let j = -2; j <= 2; j++) bay.ledge(ivory, bay.len / 2 + j * 0.55, y - 0.19, 0.08, 0.21, 0.48, 0.21)
  }
}

function lower(w: Wall, lot: Building, h: House) {
  const { garage: g, span, enamel, reach, cut, door: u, width = 1.68, recess = 0, paint, eave } = h
  const { id, p } = lot
  const back = panel(w, 0, w.len, -recess)
  const y = w.b.at(...point(w, g, 0)), landing = w.b.at(...point(back, u, 0))
  const grid = id === '0147785' || id === '0143262' || id === '0147870'
  const glass = !['0146399', '0135407', '0148718', '0062387', '0146605', '0143194',
    '0145655', '0124590', '0149705', '0149255', '0113407'].includes(id)
  garage(w, g, y, span, enamel, glass && !grid)
  if (grid) {
    for (let i = 0; i < 5; i++) w.ledge(ivory, g, y + i * 0.55, span, 0.11, 0.044, 0.09)
    for (const d of [-0.5, 0, 0.5]) w.ledge(ivory, g + d * span, y + 1.1, 0.093, 2.29, 0.041, 0.09)
  }
  if (id === '0148030' || id === '0112513') {
    w.ledge(enamel, g, y + 1.87, span, 0.53, 0.04, 0.081)
    for (const d of [-0.58, 0.58]) for (let j = -2; j <= 2; j++) {
      const h = 0.36 - j * j * 0.051
      w.ledge(0x38414a, g + d + j * 0.18, y + 1.78 + h / 2, 0.145, h, 0.038, 0.124)
    }
  }
  if (id === '0143262') {
    for (const [a, c] of [[0, g - 1.39], [g + 1.39, u - 0.9], [u + 0.9, w.len]])
      stone(w, a, c, y - 0.12, eave - 3.16, true)
  }
  if (id === '0112513') {
    for (const [a, c] of [[0, g - 1.38], [g + 1.38, u - 1.27], [u + 1.27, w.len]])
      for (let j = 0; j < 16; j++) {
        const count = Math.ceil((c - a) / 0.53) + j % 2
        const size = (c - a) / count
        for (let k = 0; k < count; k++) w.ledge(k % 2 ? 0xb3624d : 0x994735, a + (k + 0.5) * size,
          y + j * 0.17, size - 0.014, 0.15, 0.053, 0.04)
      }
  }
  if (id === '0148030') {
    w.ledge(0x853735, u, landing + 1.13, 1.48, 2.37, 0.15, 0.06)
    w.ledge(0x403434, u, landing + 1.56, 0.93, 1.13, 0.045, 0.17)
    w.ledge(0x9f8653, u - 0.56, landing + 0.97, 0.13, 0.07, 0.08, 0.19)
  } else {
    const dark = id === '0124590' || id === '0032415'
    gate(back, u, width - 0.09, dark ? 0x583830 : id === '0147672' || id === '0146399' ? ivory : iron, true)
    if (['0146399', '0147785', '0148718', '0146605', '0146452', '0145655', '0124590', '0145273'].includes(id))
      arch(back, u, landing, width / 2, id === '0147785' ? 1.55 : 2.02, id === '0147785' ? 0.78 : 0.39, 0.057, paint, iron)
  }
  if (['0112513', '0129519', '0149705', '0143262', '0075276'].includes(id)) {
    const grille = id === '0143262' ? 0x615e64 : 0x938e87
    for (let i = -4; i <= 4; i++) {
      const x = u + width * i / 10
      const flip = i % 2 === 0 ? -1 : 1
      for (let j = 0; j < 4; j++) w.b.rod(grille,
        back.pt(x + flip * (j % 2 ? 0.09 : -0.09), landing + 0.55 * j, 0.17),
        back.pt(x - flip * (j % 2 ? 0.09 : -0.09), landing + 0.55 * (j + 1), 0.17), 0.034)
    }
  }
  // Keep the private apron and brick borders behind the public sidewalk.
  const apron = reach - 3.8
  driveway(w, g, cut, apron, 0xb6ada0, 2.83)
  const red = id === '0148718' || id === '0149705'
  driveway(w, u, u, apron, red ? 0xab594a : 0xc3b8a8, red ? 1.16 : width + 0.25)
  if (['0148030', '0032415', '0143194'].includes(id))
    for (const d of [-1.34, 1.34]) driveway(w, u + d, u + d, apron, 0x924c3d, 0.21)
  if (id === '0148718' || id === '0143262' || id === '0112513') {
    for (const x of [u - 1.18, u + 1.18]) {
      w.ledge(0x884331, x, landing + 0.21, 0.69, 0.42, 0.62, 0.89)
      shrub(w, x, 0.89, 0.93)
    }
  }
  if (id === '0148718') {
    for (let j = 0; j <= 8; j++)
      w.b.solid('crown', 0x58542f, ...w.pt(u - 1.31 + j * 0.32, landing + 2.73 - Math.abs(4 - j) * 0.08, 0.29), 0.56, 0.41, 0.66)
  }
  if (id === '0146399' || id === '0145273') {
    const side = new Wall(w.b, ...p[1], ...p[2])
    for (const x of [2.02, 5.9, 8.14]) windowPane(side, x, eave - 2.42, 1.12, 1.51, 2)
    windowPane(side, 6.19, y + 0.96, 1.24, 0.83, 2)
  }
  if (['0147870', '0147261', '0143262', '0148718', '0062387', '0075276', '0149255', '0143194', '0145655', '0145273'].includes(id)) {
    const tall = id === '0147870' || id === '0149255'
    shrub(w, 3.83, 1.19, tall ? 2.4 : 1.12)
    if (id !== '0149255') shrub(w, w.len - 0.42, 1.03, tall ? 1.96 : 0.87)
  }
}

export function pachecoWest(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const { wall, left, right } = rowHouse(b, lot, parts, h)
  roofs(wall, left, right, parts, id, h)
  if (id === '0148030') {
    // Short fenced planting bed at the right edge of the brick-edged apron.
    const x = wall.len - 0.43, y = b.at(...point(wall, x, 7.15))
    block(wall, parts, x, 0.84, 7.76, 1.85, y - 0.39, y + 0.37, 0x774e40)
    parts.push(volume(wall, x, 7.71, 0.84, 0.086, y + 0.33, y + 1.49))
    for (const d of [-0.42, 0.42]) wall.ledge(iron, x + d, y + 0.92, 0.054, 1.21, 0.067, 7.71)
    wall.ledge(iron, x, y + 1.49, 0.89, 0.04, 0.058, 7.71)
    if (near) {
      wall.face('chainLink', ivory, x - 0.42, y + 0.35, 0.84, 1.14, 7.71, [0, 0, 10, 14])
      shrub(wall, x, 6.81, 1.06)
      shrub(wall, 3.96, 1.22, 0.89)
    }
  }
  if (near) {
    upper(wall, left, right, id, h)
    lower(wall, lot, h)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
