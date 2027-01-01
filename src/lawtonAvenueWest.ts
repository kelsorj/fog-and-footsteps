import { type Batch, type Building, Wall } from './geometry'
import { arch, garage, iron, ivory, panel, paneled, point, railing, roundel, shell, shrub, windowPane, type Part } from './houseDetails'
import { gate, projection } from './surveyDetails'
import { driveway } from './forestView'
import { avenueSteps, balcony, garageArch, rowHouse, roomRoof, shortHip, type AvenueHouse as House } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { saddle } from './escondido'
import type { Access } from './portalSteps'

const homes = new Map<string, House>([
  ['0144866', { anchor: -8556.35, count: 8, edge: 0, outline: 'plain', trim: 0x562c24,
    paint: 0xaa8565, roof: 'flat', eave: 39.02, peak: 39.37, door: 0.69, garage: 1.71, cut: 1.81, reach: 9.53,
    enamel: 0xaa7358, span: 2.28, width: 1.21, recess: 0 }],
  ['0080209', { anchor: -8556.89, count: 11, edge: 0, outline: 'plain', trim: 0xeae9e4,
    paint: 0xf0ebdf, roof: 'hip', eave: 38.98, peak: 40.19, door: 0.62, garage: 2.27, cut: 2.48, reach: 9.17,
    enamel: 0xf4f3eb, span: 2.56, width: 1.14, recess: 0 }],
  ['0074103', { anchor: -8557.74, count: 6, edge: 0, outline: 'plain', project: 'left', trim: 0xeee8e4,
    paint: 0xeee6d4, roof: 'gable', eave: 38.91, peak: 40.41, door: 5.86, garage: 1.99, cut: 3.05, reach: 9.23,
    enamel: 0xe8e0d7, span: 2.56, width: 1.66, recess: 0 }],
  ['0119188', { anchor: -8559.28, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xefecee,
    paint: 0x859fcb, roof: 'hip', eave: 38.87, peak: 40.68, door: 5.68, garage: 2.05, cut: 2.77, reach: 9.96,
    enamel: 0x7494b4, span: 2.56, width: 1.62, recess: 0 }],
  ['0113048', { anchor: -8560.59, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x6e3a38,
    paint: 0x8d9f61, roof: 'gable', eave: 38.73, peak: 40.26, door: 5.76, garage: 2.22, cut: 2.09, reach: 10.57,
    enamel: 0xcac4a7, span: 2.56, width: 1.55, recess: 0 }],
  ['0084073', { anchor: -8562.1, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xb1ab9e,
    paint: 0xeae9df, roof: 'flat', eave: 38.7, peak: 39.04, door: 5.81, garage: 2.11, cut: 1.65, reach: 11.41,
    enamel: 0xd5d3bf, span: 2.56, width: 1.54, recess: 0 }],
  ['0070439', { anchor: -8562.51, count: 10, edge: 0, outline: 'plain', trim: 0xf9f0e3,
    paint: 0xe1cbb6, roof: 'hip', eave: 38.62, peak: 39.64, door: 5.81, garage: 2.05, cut: 2.63, reach: 10.96,
    enamel: 0xe5dfd2, span: 2.56, width: 1.58, recess: 0 }],
  ['0075988', { anchor: -8563.89, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0x92372d,
    paint: 0xd7ba99, roof: 'hip', eave: 38.61, peak: 40.41, door: 5.97, garage: 2.1, cut: 2.45, reach: 11.55,
    enamel: 0xcfbb9e, span: 2.56, width: 1.67, recess: 0 }],
  ['0113914', { anchor: -8564.84, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xf3f1ed,
    paint: 0x899fc3, roof: 'gable', eave: 38.39, peak: 39.65, door: 6.02, garage: 2.19, cut: 2.46, reach: 11.64,
    enamel: 0x90a0b4, span: 2.56, width: 1.66, recess: 0 }],
  ['0070211', { anchor: -8565.4, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0x8b8077,
    paint: 0xe6dbcc, roof: 'flat', eave: 38.32, peak: 38.66, door: 5.92, garage: 2.08, cut: 2.55, reach: 11.54,
    enamel: 0xeae3d4, span: 2.56, width: 1.46, recess: 0 }],
  ['0078831', { anchor: -8579.49, count: 8, edge: 6, outline: 'plain', trim: 0xeae7df,
    paint: 0xe6e4d6, roof: 'hip', eave: 38.22, peak: 39.68, door: 5.64, garage: 1.96, cut: 2.29, reach: 11.5,
    enamel: 0x687668, span: 2.56, width: 1.49, recess: 0 }],
  ['0073959', { anchor: -8567.11, count: 6, edge: 0, outline: 'plain', project: 'left', trim: 0xf6f1df,
    paint: 0xeeeada, roof: 'gable', eave: 38.08, peak: 39.86, door: 5.9, garage: 2.11, cut: 3.14, reach: 11.6,
    enamel: 0xd8ccba, span: 2.56, width: 1.44, recess: 0 }],
  ['0067035', { anchor: -8567.17, count: 4, edge: 0, outline: 'plain', trim: 0xaa5142,
    paint: 0xdac4b3, roof: 'hip', eave: 37.89, peak: 39.29, door: 5.87, garage: 1.98, cut: 2.69, reach: 10.77,
    enamel: 0x512f29, span: 2.56, width: 1.69, recess: 0 }],
  ['0115268', { anchor: -8568.5, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x9f4741,
    paint: 0xdda895, roof: 'flat', eave: 38.09, peak: 38.44, door: 5.92, garage: 2.16, cut: 2.06, reach: 11.5,
    enamel: 0xc99786, span: 2.56, width: 1.69, recess: 0 }],
  ['0048522', { anchor: -8569.61, count: 10, edge: 0, outline: 'plain', trim: 0xebe9d8,
    paint: 0xdfc19c, roof: 'flat', eave: 38, peak: 38.36, door: 0.71, garage: 1.99, cut: 1.96, reach: 11.77,
    enamel: 0xbd9f7e, span: 2.56, width: 1.14, recess: 0 }],
  ['0058231', { anchor: -8570.26, count: 12, edge: 0, outline: 'plain', project: 'right', trim: 0xf4eee4,
    paint: 0xbeb7a2, roof: 'gable', eave: 37.71, peak: 39.13, door: 1.87, garage: 5.57, cut: 6.73, reach: 11.26,
    enamel: 0xe7e6e2, span: 2.56, width: 1.67, recess: 0 }],
  ['0134259', { anchor: -8570.99, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x624032,
    paint: 0xd0bca1, roof: 'hip', eave: 37.66, peak: 38.93, door: 1.84, garage: 5.55, cut: 6.39, reach: 11.22,
    enamel: 0xc8b294, span: 2.56, width: 1.49, recess: 0 }],
  ['0138877', { anchor: -8571.82, count: 11, edge: 2, outline: 'plain', trim: 0xbbb3a7,
    paint: 0xd7d2c6, roof: 'flat', eave: 37.46, peak: 38.04, door: 1.52, garage: 1.81, cut: 2, reach: 10.71,
    enamel: 0xb9ab9a, span: 2.56, width: 1.44, recess: 0 }],
  ['0135440', { anchor: -8572.49, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf0edf3,
    paint: 0xe3e2e9, roof: 'hip', eave: 37.41, peak: 38.75, door: 1.78, garage: 5.48, cut: 6.03, reach: 11.21,
    enamel: 0xd5d2de, span: 2.56, width: 1.63, recess: 0 }],
  ['0131014', { anchor: -8573.25, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x416886,
    paint: 0xe9ebef, roof: 'gable', eave: 37.29, peak: 38.86, door: 1.88, garage: 5.64, cut: 5.98, reach: 11.42,
    enamel: 0xbbc5cf, span: 2.56, width: 1.46, recess: 0 }],
  ['0152971', { anchor: -8576.68, count: 7, edge: 3, outline: 'plain', trim: 0x312e34,
    paint: 0xacaeb4, roof: 'flat', eave: 37.11, peak: 37.59, door: 0.58, garage: 2.77, cut: 3.15, reach: 11.47,
    enamel: 0x242121, span: 2.56, width: 1.11, recess: 0 }],
  ['0148352', { anchor: -8578.0, count: 6, edge: 2, outline: 'plain', project: 'right', trim: 0x842d29,
    paint: 0xd7c5b2, roof: 'hip', eave: 36.79, peak: 38.66, door: 0.53, garage: 4.32, cut: 5.86, reach: 11.2,
    enamel: 0xd9c5b2, span: 2.56, width: 1.04, recess: 0 }],
  ['0130176', { anchor: -8587.66, count: 10, edge: 8, outline: 'plain', trim: 0xece6d6,
    paint: 0xe3d7a0, roof: 'flat', eave: 36.62, peak: 36.97, door: 0.56, garage: 1.98, cut: 0.01, reach: 11,
    enamel: 0xe6e4db, span: 2.56, width: 1.04, recess: 0 }],
])

export const lawtonAvenueWestSite = (id: string) => homes.has(id)

// The three northern flights are on the right of the garage. The last
// two rise along the opposite wall near Moraga.
const stairs: Record<string, [number, number, number, number]> = {
  '0144866': [2, 34.33, 1.48, 0.6], '0080209': [2, 35.98, 4.04, 0.83],
  '0048522': [2, 34.81, 3.92, 0.88], '0152971': [0, 33.98, 4.16, 2.7],
  '0148352': [0, 33.75, 4.06, 2.96],
}

const openings: Record<string, [number, number]> = {
  '0144866': [2.29, 1.04], '0080209': [2.2, 0], '0074103': [1.82, 1.23],
  '0119188': [2.17, 1.24], '0113048': [2.08, 1.14], '0084073': [2.09, 1.22],
  '0070439': [2.02, 1.42], '0075988': [2.13, 1.18], '0113914': [1.64, 1.39],
  '0070211': [2.24, 1.56], '0078831': [1.74, 1.78], '0073959': [2.14, 1.28],
  '0067035': [1.58, 1.72], '0115268': [2.17, 1.31], '0048522': [2.02, 0],
  '0058231': [1.25, 2.42], '0134259': [1.44, 2.36], '0138877': [1.49, 2.07],
  '0135440': [1.18, 2.23], '0131014': [1.52, 1.44], '0152971': [0, 2.55],
  '0148352': [0, 2.31], '0130176': [1.41, 2.02],
}

function upper(w: Wall, left: Wall, right: Wall, id: string, h: House) {
  const { eave: y, trim = ivory } = h
  const long = id === '0070439' || id === '0067035'
  for (const [i, r] of [left, right].entries()) {
    const x = r.len / 2, span = openings[id][i]
    if (!span) continue
    const tall = span > 1.7 || long || id === '0134259' || id === '0131014' || id === '0113914' && i === 0
    const sash = id === '0119188' ? 0x3c3e46 : id === '0131014' ? 0x3e5665 : ivory
    windowPane(r, x, y - (tall ? 2.55 : 2.14), span, tall ? 2.04 : 1.56, span >= 2 ? 3 : 2, 0.055, sash)
    if (id === '0113914' && i || long && id === '0067035')
      for (const s of [-1, 1]) r.ledge(i && id === '0113914' ? ivory : trim, x + s * (span / 2 + 0.29), y - 1.48, 0.48, 1.92, 0.075, 0.09)
    if (i && (id === '0138877' || id === '0130176') ||
        !i && ['0144866', '0084073', '0070211', '0048522'].includes(id)) {
      for (const sign of [-1, 1]) {
        const a = x + sign * (span / 2 + 0.24)
        r.ledge(0x5c6467, a, y - 1.51, 0.4, 1.99, 0.044, 0.068)
        for (let j = 0; j < 6; j++) r.ledge(0xc5bfb3, a, y - 0.64 - j * 0.33, 0.45, 0.032, 0.047, 0.105)
      }
      r.ledge(h.paint, x, y - 0.36, r.len, 0.16, 0.46, 0.16)
    }
    if (id === '0078831' || id === '0134259' || !i && ['0080209', '0074103', '0119188',
      '0113048', '0084073', '0075988', '0113914', '0073959', '0115268', '0048522', '0131014'].includes(id) ||
      i && ['0058231', '0135440', '0152971', '0148352'].includes(id)) {
      const color = ['0080209', '0074103', '0084073', '0048522', '0113914'].includes(id) ? ivory
        : ['0148352', '0131014', '0113048'].includes(id) ? trim : iron
      balcony(r, span + (id === '0131014' ? 1.64 : 0.44), y - 2.74, color, id === '0131014' || id === '0152971')
    }
    if (!i && ['0080209', '0075988', '0115268'].includes(id) || i && ['0058231', '0135440', '0148352'].includes(id)) {
      const accent = id === '0115268' ? trim : id === '0058231' ? ivory : h.paint
      for (const a of [0.14, r.len - 0.14]) for (let j = 0; j < 9; j++)
        r.ledge(accent, a, y - 0.17 - j * 0.33, j % 2 ? 0.32 : 0.4, 0.31, 0.093, 0.046)
    }
  }
  if (id === '0131014') {
    for (let j = 0; j < 17; j++) {
      const height = (1 - Math.abs(j - 8) / 8.5) * (h.peak - y)
      right.ledge(0x407ca6, (j + 0.5) * right.len / 17, y + height / 2, right.len / 17 - 0.008, height, 0.033, 0.119)
    }
  }
  if (id === '0113048' || id === '0058231' || id === '0131014')
    roundel(right, right.len / 2, y + 0.59, 0.23, 16, 0.162)
  if (id === '0148352') roundel(left, left.len / 2, y - 0.96, 0.34, 8, 0.08)
  if (id === '0152971') roundel(left, 0.34, y - 0.9, 0.18, 16, 0.09)
  if (long) {
    const cross = id === '0070439'
    balcony(w, w.len, y - 2.94, ivory, cross)
    for (const x of [0.25, w.len / 2, w.len - 0.25]) {
      for (const s of [-1, 1]) w.ledge(ivory, x + s * 0.19, y - 1.47, 0.07, 2.94, 0.08, 0.55)
      if (cross) for (let j = 0; j < 3; j++) for (const s of [-1, 1])
        w.b.rod(ivory, w.pt(x - s * 0.19, y - j * 0.71, 0.55), w.pt(x + s * 0.19, y - (j + 1) * 0.71, 0.55), 0.051)
    }
  }
}

function lower(w: Wall, lot: Building, h: House, left: Wall) {
  const { id, p } = lot
  const { garage: g, door: u, width = 1.44, cut, reach, span, trim = ivory, enamel } = h
  const floor = w.b.at(...point(w, g, 0))
  const red = ['0074103', '0075988', '0113914'].includes(id)
  // Preserve the angle to the original curb cut, ending private paving at the sidewalk.
  const apron = reach - 3.8
  driveway(w, g, g + (cut - g) * apron / reach, apron, red ? 0xa95748 : 0xb1a89a, span + 0.37)
  if (['0144866', '0119188', '0113914', '0078831', '0115268', '0048522', '0131014', '0148352'].includes(id))
    paneled(w, g, span, floor, trim, enamel)
  else garage(w, g, floor, span, enamel, ['0080209', '0074103', '0070439', '0070211', '0134259'].includes(id))
  if (['0080209', '0119188', '0078831', '0135440', '0067035'].includes(id))
    garageArch(w, g, span, floor, h.paint)
  if (id === '0148352') {
    w.face('flat', trim, g - span / 2, floor - 0.09, span, 2.38, 0.14)
    for (let j = 0; j < 3; j++) for (let i = -1; i <= 1; i++)
      w.ledge(enamel, g + i * 0.79, floor + 0.4 + 0.74 * j, 0.61, 0.56, 0.04, 0.18)
  }
  if (id === '0113048') for (const s of [-1, 1]) for (let i = 0; i < 6; i++)
    w.ledge(0xa2996b, g + s * 0.59, floor + 0.23 + i * 0.34, 0.9, 0.096, 0.047, 0.12)
  if (stairs[id]) {
    if (id === '0148352') shrub(w, 2.22, 1.21, 1.06)
    if (id === '0144866' || id === '0080209') for (const a of [0.16, w.len - 0.21]) shrub(w, a, 0.71, 0.68)
    return
  }
  if (id === '0130176') {
    const side = new Wall(w.b, ...p[3], ...p[4])
    gate(side, u, width, iron, true)
    driveway(side, u, u, 4.8, 0xb4aca3, width)
    windowPane(left, 1.86, floor + 0.79, 0.86, 1.27, 1, 0.05, ivory)
    for (const a of [0.53, 1.47, 2.65]) shrub(left, a, 1.1, 0.87)
    return
  }
  const door = id === '0138877' ? left : w
  driveway(door, u, u, id === '0138877' ? apron + 0.8 : apron, id === '0075988' ? 0xa95748 : 0xb4ada6, width)
  gate(door, u, width - 0.06, iron, true)
  if (['0119188', '0113048', '0113914', '0078831', '0073959', '0058231', '0135440', '0131014'].includes(id)) {
    const high = id === '0113914'
    arch(door, u, w.b.at(...point(door, u, 0)), width / 2, high ? 1.66 : 2, high ? 0.76 : 0.37, 0.073,
      id === '0058231' ? ivory : h.paint, iron)
  }
  if (id === '0058231') {
    for (const s of [-1, 1]) w.ledge(ivory, u + s * 0.84, floor + 1.13, 0.14, 1.84, 0.14, 0.12)
    w.ledge(ivory, w.len / 2, h.eave - 3.11, w.len, 0.12, 0.18, 0.08)
  }
  if (id === '0119188' || id === '0138877' || id === '0131014' || id === '0074103')
    for (const a of [u - 1.39, u + 1.39]) shrub(door, a, 0.91, id === '0131014' ? 1.25 : 0.81)
  if (id === '0070439' || id === '0115268') for (const a of [u - 1.51, u + 1.37]) shrub(w, a, 0.94, 1.24)
  if (id === '0078831' || id === '0070211') shrub(w, 4.15, 1.01, 1.42)
  if (id === '0113914') for (let j = 0; j < 15; j++)
    w.b.solid('crown', j % 3 === 2 ? 0x8c413e : 0x41422c, ...w.pt(3.83 - Math.max(j - 8, 0) * 0.25 + 0.12 * Math.cos(j * 2),
      floor + 0.33 + Math.min(j, 9) * 0.265, 0.61), 0.58, 0.62, 0.57)
}

export function lawtonAvenueWest(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const { paint, peak, roof, eave } = h
  const parts: Part[] = []
  const { wall: w, ...rooms } = rowHouse(b, lot, parts, id === '0148352' ? { ...h, project: undefined } : h)
  let { left, right } = rooms
  const narrow = id === '0144866' || id === '0080209' || id === '0048522'
  const corner = id === '0130176'
  const inset = id === '0138877'
  const single = id === '0152971' || id === '0148352'
  if (narrow) {
    left = w
    right = new Wall(b, ...p[id === '0080209' ? 3 : 4], ...p[id === '0080209' ? 4 : 5])
  } else if (inset || corner) {
    right = w
    left = new Wall(b, ...p[corner ? 6 : 0], ...p[corner ? 7 : 1])
  } else if (single) {
    const x = id === '0152971' ? 2.77 : 4.32, span = id === '0152971' ? 4 : 4.66
    right = projection(w, parts, x, span, eave - 3.01, eave, paint)
    left = panel(w, 0, x - span / 2, 0)
  }
  const tile = ['0067035', '0075988'].includes(id) ? 0x86352f : id === '0113914' ? 0xa84934
    : ['0131014', '0134259', '0073959', '0080209'].includes(id) ? 0x604139 : 0x514f50
  if (id === '0115268') {
    // The rail crosses both rooms. The third floor starts behind it.
    const terrace = panel(w, 0, w.len, -1.79)
    shell(b, parts, [point(terrace, 0, 0), point(terrace, w.len, 0), p[2], p[3]], eave, 41.11, 0xd7ae98)
    if (near) {
      for (const a of [1.96, 5.64]) windowPane(terrace, a, eave + 0.46, 1.58, 1.91, 2, 0.053, ivory)
      railing(w, w.len / 2, eave, w.len, 0.02, iron)
      w.ledge(0x9f4741, w.len / 2, eave - 0.11, w.len, 0.22, 0.19, 0.04)
      terrace.ledge(tile, w.len / 2, 41.02, w.len, 0.19, 0.26, 0.09)
    }
  } else if (narrow || inset || corner) {
    const [bay, other] = narrow ? [left, right] : [right, left]
    if (roof === 'hip') shortHip(bay, parts, h, tile)
    else roomRoof(bay, parts, h, 'flat')
    roomRoof(other, parts, h, 'flat', paint, peak - (roof === 'hip' ? 0.78 : 0.19))
  } else if (h.project || single) {
    const [bay, other] = h.project === 'left' ? [left, right] : [right, left]
    if (roof === 'hip') shortHip(bay, parts, h, tile)
    else roomRoof(bay, parts, id === '0131014' ? { ...h, paint: 0x345f83 } : h, roof === 'flat' ? 'flat' : 'gable', tile)
    if (roof === 'flat') roomRoof(single ? w : other, parts, h, 'flat', paint, peak - 0.19)
    else saddle(single ? w : other, parts, eave, peak - 0.32, 3.86, tile, paint, true)
  } else if (id === '0078831') shortHip(w, parts, h, tile)
  else saddle(w, parts, eave, peak, 4.06, tile, paint, true)
  if (stairs[id]) {
    const [e, y, run, setback] = stairs[id]
    const at = new Wall(b, ...p[e], ...p[e + 1])
    avenueSteps(at, { ...h, reach: h.reach - 3.8 }, y, run, setback, near, access, narrow ? 1 : -1)
    if (near && narrow) {
      for (let j = 0; j < 8; j++) {
        const v = 1.1 + run * (j + 0.5) / 8, base = b.at(...point(at, 0, v))
        const top = base + (y - base) * (1 - j / 8) + 0.28
        at.ledge(paint, 0.06, (top + base) / 2 - 0.07, 0.11, top - base + 0.14, run / 8, v)
      }
    }
    if (near && (id === '0080209' || id === '0048522')) {
      for (let j = -4; j <= 4; j++) at.ledge(ivory, h.door + j * 0.12, y + 1.08, 0.034, 2.17, 0.05, 0.14)
    }
  }
  if (near) {
    upper(w, left, right, id, h)
    lower(w, lot, h, left)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
