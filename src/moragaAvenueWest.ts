import { type Batch, type Building, Wall } from './geometry'
import { arch, garage, iron, ivory, panel, paneled, point, railing, roundel, shrub, volume, windowPane, type Part } from './houseDetails'
import { block, gate } from './surveyDetails'
import { driveway } from './forestView'
import { balcony, rowHouse, roomRoof, shortHip, type AvenueHouse as House } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { saddle } from './escondido'
import { shutters } from './yorbaRow'

const homes = new Map<string, House>([
  ['0134125', { anchor: -8591.27, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x646c48,
    paint: 0xe2e2ad, roof: 'gable', eave: 36.59, peak: 38.18, door: 1.76, garage: 5.54, cut: 5.9, reach: 11.05,
    enamel: 0xd1ccab, span: 2.46, width: 1.49, recess: 0 }],
  ['0134993', { anchor: -8592.11, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xeae1c8,
    paint: 0xebddc1, roof: 'hip', eave: 36.72, peak: 38.71, door: 1.85, garage: 5.46, cut: 5.98, reach: 11.43,
    enamel: 0x762d2d, span: 2.46, width: 1.61, recess: 0 }],
  ['0136509', { anchor: -8592.78, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x893539,
    paint: 0xe4e0d8, roof: 'gable', eave: 36.77, peak: 38.27, door: 1.97, garage: 5.51, cut: 6.01, reach: 11.49,
    enamel: 0xe1dad1, span: 2.46, width: 1.68, recess: 0 }],
  ['0134161', { anchor: -8593.54, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xbed5c9,
    paint: 0xb4d9c6, roof: 'hip', eave: 36.83, peak: 38.19, door: 1.84, garage: 5.39, cut: 6.24, reach: 11.4,
    enamel: 0xbddacc, span: 2.46, width: 1.54, recess: 0 }],
  ['0020502', { anchor: -8596.74, count: 10, edge: 4, outline: 'plain', project: 'right', trim: 0xeeece2,
    paint: 0xddd5b5, roof: 'gable', eave: 36.86, peak: 38.09, door: 5.62, garage: 2.2, cut: 3.77, reach: 10.82,
    enamel: 0xe7e4df, span: 2.46, width: 1.69, recess: 0 }],
  ['0062901', { anchor: -8601.58, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xf0e1db,
    paint: 0xe9b8bc, roof: 'gable', eave: 36.69, peak: 38.28, door: 5.63, garage: 2.15, cut: 3.53, reach: 11.39,
    enamel: 0xd8c2ac, span: 2.46, width: 1.43, recess: 0 }],
  ['0081305', { anchor: -8599.03, count: 12, edge: 6, outline: 'plain', trim: 0x723d32,
    paint: 0xbb9077, roof: 'hip', eave: 36.55, peak: 37.88, door: 5.78, garage: 2.09, cut: 3.66, reach: 10.89,
    enamel: 0xb5967d, span: 2.46, width: 1.39, recess: 0.42 }],
  ['0117380', { anchor: -8599.8, count: 8, edge: 2, outline: 'plain', project: 'left', trim: 0xeee7dc,
    paint: 0xd7cab9, roof: 'hip', eave: 36.48, peak: 38.22, door: 5.81, garage: 2.18, cut: 3.41, reach: 11.21,
    enamel: 0xeee9df, span: 2.46, width: 1.34, recess: 0 }],
  ['0052746', { anchor: -8604.97, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe4e5e0,
    paint: 0x657c72, roof: 'gable', eave: 36.21, peak: 37.67, door: 5.94, garage: 2.26, cut: 3.64, reach: 11.31,
    enamel: 0x413d37, span: 2.46, width: 1.29, recess: 0 }],
  ['0035204', { anchor: -8609.5, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xd6bc73,
    paint: 0xedd079, roof: 'flat', eave: 36.07, peak: 36.55, door: 5.83, garage: 2.04, cut: 4.06, reach: 11.26,
    enamel: 0xe6debb, span: 2.46, width: 1.59, recess: 0 }],
  ['0116394', { anchor: -8601.61, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xdee1e5,
    paint: 0xc5cfde, roof: 'hip', eave: 36.23, peak: 37.41, door: 5.76, garage: 1.99, cut: 3.38, reach: 11.2,
    enamel: 0xe7e6e3, span: 2.46, width: 1.49, recess: 0 }],
  ['0049994', { anchor: -8607.4, count: 4, edge: 2, outline: 'plain', trim: 0xe5e3df,
    paint: 0xa3ad94, roof: 'hip', eave: 36.04, peak: 37.04, door: 5.78, garage: 2.01, cut: 3.64, reach: 10.78,
    enamel: 0x47454a, span: 2.46, width: 1.82, recess: 0 }],
  ['0119922', { anchor: -8602.96, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xeae5d5,
    paint: 0xe0d6c6, roof: 'hip', eave: 35.97, peak: 37.62, door: 5.66, garage: 2.18, cut: 3.24, reach: 11.23,
    enamel: 0xd4c6b7, span: 2.46, width: 1.72, recess: 0 }],
  ['0107186', { anchor: -8603.79, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xb6a188,
    paint: 0xe9e1d5, roof: 'gable', eave: 35.9, peak: 37.44, door: 5.58, garage: 2.14, cut: 3.52, reach: 11.41,
    enamel: 0xebdcc9, span: 2.46, width: 1.55, recess: 0 }],
  ['0111064', { anchor: -8590.9, count: 10, edge: 0, outline: 'left', project: 'left', trim: 0x39363a,
    paint: 0xb6c1aa, roof: 'gable', eave: 36.17, peak: 39.19, door: 1.54, garage: 5.31, cut: 6.89, reach: 10.08,
    enamel: 0xb2b5aa, span: 2.46, width: 1.79, recess: 0 }],
  ['0099114', { anchor: -8592.2, count: 12, edge: 0, outline: 'plain', project: 'right', trim: 0xe3dfd5,
    paint: 0xe0cca5, roof: 'gable', eave: 35.67, peak: 37.41, door: 1.68, garage: 5.46, cut: 7.09, reach: 11.34,
    enamel: 0xe9e4d5, span: 2.46, width: 1.42, recess: 0 }],
  ['0134531', { anchor: -8592.94, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x4c595d,
    paint: 0xdfd7c8, roof: 'hip', eave: 35.52, peak: 36.94, door: 1.92, garage: 5.52, cut: 6.72, reach: 11.34,
    enamel: 0xd2c4aa, span: 2.46, width: 1.46, recess: 0 }],
  ['0137301', { anchor: -8593.72, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xd5d0ac,
    paint: 0x97b09a, roof: 'gable', eave: 35.42, peak: 37.67, door: 1.7, garage: 5.41, cut: 6.93, reach: 11.29,
    enamel: 0x889581, span: 2.46, width: 1.46, recess: 0 }],
  ['0154094', { anchor: -8602.88, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe7e5e0,
    paint: 0x90b0da, roof: 'flat', eave: 34.8, peak: 35.17, door: 1.89, garage: 5.72, cut: 6.42, reach: 10.75,
    enamel: 0x90b0da, span: 2.46, width: 1.53, recess: 0 }],
  ['0153094', { anchor: -8594.02, count: 4, edge: 3, outline: 'plain', project: 'left', trim: 0x693d32,
    paint: 0xeeece2, roof: 'gable', eave: 34.57, peak: 35.7, door: 1.88, garage: 5.78, cut: 6.59, reach: 10.77,
    enamel: 0xe9e6de, span: 2.46, width: 1.38, recess: 0 }],
  ['0153874', { anchor: -8605.32, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x422f27,
    paint: 0xd0a77f, roof: 'gable', eave: 33.94, peak: 35.08, door: 1.86, garage: 6.67, cut: 7.72, reach: 9.81,
    enamel: 0xdac0a0, span: 2.91, width: 1.67, recess: 0.96 }],
  ['0132638', { anchor: -8579.03, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0x302c2f,
    paint: 0x797d5a, roof: 'hip', eave: 36.44, peak: 37.95, door: 0.43, garage: 1.97, cut: 1.2, reach: 11.61,
    enamel: 0x575950, span: 2.46, width: 1.14, recess: 0 }],
])

export const moragaAvenueWestSite = (id: string) => homes.has(id)

const widths: Record<string, [number, number]> = {
  '0134125': [1.39, 1.61], '0134993': [2.35, 2.27], '0136509': [1.39, 2.1],
  '0134161': [1.37, 2.46], '0020502': [2.21, 1.49], '0062901': [2.36, 1.43],
  '0081305': [2.12, 1.45], '0117380': [2.3, 1.17], '0052746': [2.31, 1.34],
  '0035204': [2.41, 1.48], '0116394': [2.38, 1.43], '0049994': [1.82, 1.87],
  '0119922': [2.29, 1.42], '0107186': [1.62, 1.13], '0111064': [2.16, 2.34],
  '0099114': [1.55, 2.55], '0134531': [1.45, 1.88], '0137301': [1.39, 2.26],
  '0154094': [1.66, 1.65], '0153094': [1.69, 1.35], '0153874': [1.91, 2.58], '0132638': [2.11, 1.34],
}

// A full upper floor would cover both dormer cheeks and flatten the intervening slope.
function dormers(w: Wall, left: Wall, right: Wall, h: House, parts: Part[], near: boolean) {
  const tile = 0x353339
  block(w, parts, w.len / 2, w.len, 0.04, 6.66, h.eave, 36.86, h.paint)
  saddle(panel(w, 0, w.len, 0.19), parts, 36.86, 39.19, 5.21, tile, h.paint, true)
  w.ledge(tile, w.len / 2, 36.2, w.len, 0.12, 0.16, 0.47)
  for (const r of [left, right]) {
    const big = r === left
    const top = big ? 38.07 : 37.89
    const width = big ? 2.78 : 2.17
    const x = r.len / 2
    const out = big ? 0.03 : 0.42
    block(r, parts, x, width, out, 3.43 + out, h.eave, top, h.paint)
    const end = panel(r, x - width / 2, x + width / 2, out)
    saddle(end, parts, top, big ? 39.45 : 39.02, 3.45, tile, h.paint)
    if (near) {
      windowPane(end, width / 2, h.eave + 0.29, big ? 1.79 : 0.9, 1.48, big ? 3 : 1, 0.052, ivory)
      for (const u of [0, width])
        w.b.rod(ivory, end.pt(u, top, 0.13), end.pt(width / 2, big ? 39.45 : 39.02, 0.13), 0.117)
    }
  }
}

function roofline(w: Wall, left: Wall, right: Wall, parts: Part[], h: House, id: string, near: boolean) {
  const { eave, peak, paint, roof } = h
  if (id === '0111064') return dormers(panel(w, 0, left.len + right.len, 0), left, right, h, parts, near)
  const tile = ['0134993', '0107186', '0099114', '0137301'].includes(id) ? 0x87493c :
    id === '0020502' ? 0xb75837 : id === '0052746' || id === '0136509' ? 0x866c5a : 0x514f50
  if (id === '0116394') {
    // The higher slab begins behind the low blue hip.
    block(w, parts, 3.67, 7.06, -5.51, 8.43, eave, 38.7, paint)
    if (near) for (const x of [1.76, 5.47])
      windowPane(panel(w, 0, w.len, -5.51), x, 36.98, 1.43, 1.15, 2, 0.047, ivory)
  }
  if (id === '0134531') return shortHip(panel(w, 0, w.len, 0.54), parts, h, tile)
  if (!h.project) return saddle(panel(w, 0, w.len, 0.7), parts, eave, peak, 3.5, tile, paint, true)
  if (roof === 'flat') {
    roomRoof(left, parts, h, 'flat', tile, id === '0035204' ? peak - 0.19 : peak)
    roomRoof(right, parts, h, 'flat', tile, id === '0035204' ? peak : peak - 0.18)
    return
  }
  const onRight = ['0020502', '0062901', '0153874'].includes(id)
  const front = onRight ? right : left, rest = onRight ? left : right
  if (roof === 'gable') roomRoof(front, parts, h, 'gable', tile)
  else shortHip(front, parts, h, tile)
  if (['0132638', '0116394', '0117380'].includes(id))
    shortHip(rest, parts, { ...h, peak: peak - 0.22 }, tile)
  else saddle(rest, parts, eave, peak - 0.36, 3.6, tile, paint, true)
  if (near && roof === 'gable') {
    if (id === '0107186') roundel(front, front.len / 2, eave + 0.56, 0.21, 14, 0.14)
    else if (id !== '0020502')
      for (let j = 0; j < 6; j++) front.ledge(id === '0137301' ? iron : ivory, front.len / 2, eave + 0.24 + j * 0.069, 0.25, 0.046, 0.09, 0.09)
  }
}

const balconies: Record<string, [0 | 1, number]> = {
  '0134993': [1, iron], '0136509': [1, ivory], '0134161': [1, ivory],
  '0020502': [0, ivory], gray: [0, iron], '0062901': [0, ivory], '0117380': [0, ivory],
  '0052746': [0, iron], '0116394': [0, ivory], '0119922': [0, ivory], '0107186': [0, 0xb4a492],
  '0111064': [1, iron], '0099114': [1, ivory], '0134531': [1, iron], '0137301': [1, 0xd3cfba],
  '0154094': [0, iron], '0153094': [0, 0x6c4741], '0132638': [0, iron],
}

function finish(w: Wall, left: Wall, right: Wall, h: House, id: string) {
  const { eave, trim = ivory } = h
  const spans = widths[id] ?? [1.54, 1.3]
  const rail = balconies[id]
  for (const [i, r] of [left, right].entries()) {
    const span = spans[i], x = r.len / 2
    const tall = !h.project || rail?.[0] === i
    if ((id === '0136509' && i === 0) || id === '0107186')
      shutters(r, x, eave - 2.29, span, trim)
    else windowPane(r, x, eave - (tall ? 2.65 : 2.3), span, tall ? 2.11 : 1.71, span > 2 ? 3 : 2, 0.037,
      ['0134531', '0153874', '0132638'].includes(id) ? trim : ivory)
    if (rail?.[0] === i) balcony(r, span + 0.46, eave - 2.81, rail[1], id === '0107186')
    if (id === '0035204') {
      if (i === 0) railing(r, x, eave - 2.39, span + 0.04, 0.24, iron)
      else r.ledge(ivory, x, eave - 2.4, span + 0.28, 0.11, 0.34, 0.15)
    }
    if (id === '0035204' || (i === 1 && id === '0154094'))
      r.ledge(ivory, x, eave - (id === '0035204' ? 0.46 : 2.51), span + 0.47, 0.099, 0.39, 0.16)
    if (['0134993', '0136509', '0134161', '0062901', '0052746', '0116394', '0137301'].includes(id))
      for (const u of [0.15, r.len - 0.15]) for (let j = 0; j < 9; j++)
        r.ledge(id === '0136509' ? ivory : trim, u, eave - 0.17 - j * 0.33, j % 2 ? 0.28 : 0.36, 0.31, 0.063, 0.034)
    if (id === '0153094' || id === '0107186') for (let j = 0; j < 14; j++) {
      const y = eave - 0.19 - 0.21 * j
      if (j < 2 || j > 11) r.ledge(0xbcb9b4, x, y, r.len, 0.021, 0.051)
      else for (const s of [-1, 1]) {
        const size = (r.len - span - (id === '0107186' ? 1.14 : 0.19)) / 2
        r.ledge(0xbcb9b4, x + s * (x - size / 2), y, size, 0.019, 0.051)
      }
    }
  }
  if (!h.project) {
    const wood = id === '0081305'
    const color = wood ? trim : 0x39343a
    balcony(w, w.len, eave - 2.97, color, wood)
    w.ledge(wood ? 0xad8669 : 0x5d5254, w.len / 2, eave - 1.48, w.len, 2.93, 0.032, 0.006)
    for (const x of [0.12, w.len / 2, w.len - 0.12]) w.ledge(color, x, eave - 1.48, 0.095, 2.95, 0.11, 0.56)
  }
  if (id === '0020502') {
    for (const x of [0.17, left.len - 0.17]) left.ledge(ivory, x, eave - 1.43, 0.093, 2.91, 0.1, 0.55)
    left.ledge(ivory, left.len / 2, eave - 0.04, left.len, 0.13, 0.7, 0.29)
  }
  if (id === '0134531' || id === 'gray') {
    const r = id === 'gray' ? right : left
    for (const y of [eave - 2.43, eave - 2.67])
      r.ledge(iron, r.len / 2, y, 1.72, 0.058, 0.2, 0.1)
    for (let j = -5; j <= 5; j++) r.ledge(iron, r.len / 2 + j * 0.17, eave - 2.55, 0.029, 0.27, 0.035, 0.18)
  }
  if (id === '0116394') {
    const arch = (t: number) => left.pt(left.len / 2 + t, eave + 0.23 + 0.15 * Math.cos(t * 2.7), 0.11)
    for (let j = -6; j < 6; j++) w.b.rod(ivory, arch(j / 5), arch((j + 1) / 5), 0.11)
  }
}

function lower(w: Wall, h: House, id: string) {
  const { door: u, garage: g, span, enamel, cut, reach, paint, trim = ivory, recess = 0, width = 1.46 } = h
  const y = w.b.at(...point(w, g, 0))
  const drive = ['0132638', '0136509', '0081305'].includes(id) ? 0xa2635c : 0xb9b4a9
  // Stop at the sidewalk without changing the angle of the garage approach.
  const depth = reach - 3.8
  driveway(w, g, g + (cut - g) * depth / reach, depth, drive, span + 0.39)
  if (['0134125', '0136509', 'gray', '0062901', '0081305', '0052746', '0116394', '0049994', '0134531', '0137301', '0154094', '0132638'].includes(id))
    paneled(w, g, span, y, trim, enamel)
  else garage(w, g, y, span, enamel, id === '0035204' || id === '0099114')
  if (['gray', '0116394', '0119922', '0134531', '0107186'].includes(id))
    w.ledge(iron, g, y + 1.68, span - 0.21, 0.29, 0.04, 0.139)
  if (id === '0132638') return
  const at = panel(w, 0, w.len, -recess)
  const floor = w.b.at(...point(at, u, 0))
  driveway(at, u, u, depth + recess, drive, width)
  if (id === '0153874') {
    at.face('flat', 0x49352d, u - 0.54, floor - 0.26, 1.08, 2.48, 0.043)
    arch(w, u, floor, width / 2, 2.11, 0.26, 0.07, paint, trim)
  } else {
    gate(at, u, width, id === '0136509' || id === '0119922' ? 0x87878b : iron, true)
    if (['0134993', 'gray', '0062901', '0081305', '0119922', '0111064', '0134531'].includes(id))
      arch(at, u, floor, width / 2, 1.98, 0.34, 0.061, paint, iron)
  }
  if (id === '0134531' || id === '0134993' || id === '0062901' || id === '0116394') {
    const cap = (j: number) => w.pt(g + j * span / 12, y + 2.22 + 0.14 * Math.cos(j * Math.PI / 6), 0.172)
    for (let j = -6; j < 6; j++) w.b.rod(paint, cap(j), cap(j + 1), 0.159)
  }
  if (id === '0062901' || id === 'gray') {
    for (const x of [0.29, 4.12, 7.12]) driveway(w, x, x === 4.12 ? 4.61 : x, 6.35, 0x915346, 0.63)
    if (id === '0062901') for (const x of [0.42, 4.13, 7.1]) shrub(w, x, 0.81, 1.39)
  }
  if (id === '0117380') {
    for (const s of [-1, 1]) for (let j = 0; j <= 10; j++) {
      const color = s === -1 ? [0x922536, 0x87263a, 0x703239][j % 3] : [0x2c452a, 0x465338, 0x394830][j % 3]
      const t = j * 0.14
      w.b.solid('crown', color, ...w.pt(g + s * Math.min(1.77, 2.95 * Math.cos(t)), y + 2.68 * Math.sin(t), 0.58 + 0.15 * Math.sin(j * 4)), 0.91 + 0.16 * Math.cos(j), 0.94, 1.01)
    }
  }
  if (id === '0136509' || id === '0134161' || id === '0119922' || id === '0137301' || id === '0153094') {
    const x = id === '0119922' ? 0.47 : 3.44
    shrub(w, x, 0.91, id === '0137301' ? 0.78 : 1.94)
    if (id === '0136509') w.b.solid('crown', 0x9d283e, ...w.pt(x, y + 1.96, 0.9), 1.17, 1.31, 1.07)
  }
  if (id === '0049994' || id === '0153874')
    for (const x of id === '0049994' ? [0.49, 3.91] : [0.47, 3.77, 8.84]) {
      w.ledge(0x9b6141, x, floor + 0.12, 0.95, 0.31, 1.05, 0.52)
      shrub(w, x, 0.56, 1.07)
    }
}

function fence(w: Wall, parts: Part[], near: boolean) {
  const n = Math.ceil(w.len / 1.6)
  for (let i = 0; i < n; i++) {
    const u = w.len * (i + 0.5) / n, length = w.len / n
    const y = w.b.at(...point(w, u, 0))
    parts.push(volume(w, u, 0, length, 0.12, y - 0.42, y + 1.07))
    for (const h of [0.24, 0.83]) w.ledge(0x674639, u, y + h, length, 0.092, 0.08)
    if (near) for (let j = 0; j < 8; j++)
      w.ledge(0x593f35, u + length * (j - 3.5) / 8, y + 0.46, 0.11, 1.19, 0.068, 0.057)
  }
}

function corners(b: Batch, lot: Building, w: Wall, parts: Part[], near: boolean) {
  const { id, p } = lot
  if (id === '0132638') {
    fence(panel(w, 3.89, 7.44, 4.71), parts, near)
    fence(new Wall(b, ...point(w, 7.44, 4.71), ...point(w, 7.44, 0)), parts, near)
    if (near) {
      const side = new Wall(b, ...p[1], ...p[2]), back = new Wall(b, ...p[5], ...p[6])
      roundel(w, 5.68, 32.13, 0.39, 10, 0.102)
      gate(back, 0.99, 1.36, iron, true)
      driveway(back, 0.99, 0.99, 6.6, 0xad9e92, 1.41)
      for (const r of [side, back]) for (const x of [1.23, r.len - 1.36])
        windowPane(r, x, 34.11, 1.11, 1.58, 2, 0.049, iron)
      windowPane(back, 4.65, 31.53, 1.16, 1.07, 2, 0.04, iron)
    }
  }
  if (id === '0153874') {
    const side = new Wall(b, ...p[1], ...p[2])
    fence(panel(side, 0, side.len + 3.71, 4.01), parts, near)
    fence(new Wall(b, ...point(side, 0, 0), ...point(side, 0, 4.01)), parts, near)
    fence(new Wall(b, ...point(side, side.len + 3.71, 4.01), ...point(side, side.len + 3.71, -0.05)), parts, near)
    block(side, parts, 4.98, 0.89, -0.53, 0.86, 33.93, 35.31, 0xba9579)
    if (near) {
      side.ledge(0x49423e, 4.98, 35.29, 1.14, 0.21, 1.09, -0.97)
      windowPane(side, 2.23, 31.58, 1.57, 1.71, 2, 0.042, iron)
      windowPane(side, 5.92, 32.13, 0.82, 1.12, 1, 0.042, iron)
      windowPane(side, 6.44, 29.59, 1.22, 0.71, 4, 0.04, iron)
    }
  }
}

function frontage(b: Batch, lot: Building, h: House, parts: Part[], near: boolean) {
  const { id } = lot
  const { wall, left, right } = rowHouse(b, lot, parts, h)
  roofline(wall, left, right, parts, h, id, near)
  corners(b, lot, wall, parts, near)
  if (near) {
    finish(wall, left, right, h, id)
    lower(wall, h, id)
  }
}

export function moragaAvenueWest(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p[0][0] !== h.anchor || p.length !== h.count) return
  const parts: Part[] = []
  if (id === '0020502') {
    // Two adjoining homes share one mapped polygon. Split at the jog
    // between the gray hip and the red-tile porch, retaining both walls.
    const rear = new Wall(b, ...p[0], ...p[1])
    const join = point(rear, rear.len / 2, 0)
    frontage(b, { ...lot, p: [...p.slice(4), p[0], join, p[3]] }, { ...h, edge: 0 }, parts, near)
    frontage(b, { ...lot, id: 'gray', p: [p[2], p[3], join, p[1]] }, {
      ...h, edge: 0, roof: 'hip', project: 'left', paint: 0xc5bfbb, garage: 2.08, door: 5.79,
      trim: 0x87919a, enamel: 0xccc6c2, cut: 3.52, reach: 11.18, peak: 38.23,
    }, parts, near)
  } else frontage(b, lot, h, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
