import { type Batch, type Building, Wall } from './geometry'
import { arch, garage, iron, ivory, panel, point, railing, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, gate } from './surveyDetails'
import { driveway } from './forestView'
import { rowHouse, roomRoof, shortHip, type AvenueHouse as House } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { shutters } from './yorbaRow'

const homes = new Map<string, House>([
  ['0134837', { anchor: -8667.5, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x534d3e,
    paint: 0xd0b984, roof: 'hip', eave: 42.29, peak: 43.05, door: 5.73, garage: 1.97, cut: 2.47, reach: 7.04,
    enamel: 0x675f43, span: 2.62, width: 1.54, recess: 0 }],
  ['0134236', { anchor: -8680.29, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x962e41,
    paint: 0xc8c5c7, roof: 'hip', eave: 42.31, peak: 43.1, door: 1.77, garage: 5.74, cut: 4.49, reach: 7.04,
    enamel: 0xf0eae4, span: 2.62, width: 2.12, recess: 0 }],
  ['0134007', { anchor: -8669.07, count: 4, edge: 2, outline: 'plain', project: 'left',
    paint: 0xc4c095, roof: 'gable', eave: 42.14, peak: 43.32, door: 1.89, garage: 5.74, cut: 4.67, reach: 7.04,
    enamel: 0xefeee6, span: 2.62, width: 1.73, recess: 0 }],
  ['0136303', { anchor: -8669.72, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x635c4e,
    paint: 0xafa395, roof: 'hip', eave: 41.99, peak: 42.78, door: 1.86, garage: 5.78, cut: 4.51, reach: 7.19,
    enamel: 0xcfc6b7, span: 2.62, width: 1.73, recess: 0 }],
  ['0096650', { anchor: -8667.14, count: 4, edge: 2, outline: 'plain', trim: 0x62493b,
    paint: 0xe3c8ba, roof: 'flat', eave: 41.94, peak: 42.25, door: 1.58, garage: 5.48, cut: 5.03, reach: 7.22,
    enamel: 0x774f45, span: 2.62, width: 1.88, recess: 0 }],
  ['0134926', { anchor: -8670.59, count: 4, edge: 2, outline: 'plain', project: 'left',
    paint: 0x989ea6, roof: 'hip', eave: 41.91, peak: 42.62, door: 1.97, garage: 5.75, cut: 4.76, reach: 7.69,
    enamel: 0xe5e4dd, span: 2.62, width: 2.12, recess: 0.8 }],
  ['0129238', { anchor: -8683.71, count: 4, edge: 0, outline: 'plain', project: 'left',
    paint: 0xb7aa96, roof: 'hip', eave: 41.81, peak: 42.55, door: 1.89, garage: 5.74, cut: 5.21, reach: 7.12,
    enamel: 0xe6e5df, span: 2.62, width: 1.68, recess: 0 }],
  ['0097502', { anchor: -8669.61, count: 4, edge: 2, outline: 'plain',
    paint: 0xe2dece, roof: 'flat', eave: 41.68, peak: 41.97, door: 1.96, garage: 5.8, cut: 5.02, reach: 7.24,
    enamel: 0xeae5dd, span: 2.62, width: 1.62, recess: 0 }],
  ['0121057', { anchor: -8672.97, count: 8, edge: 6, outline: 'plain', project: 'left',
    paint: 0xdcb7a3, roof: 'gable', eave: 41.57, peak: 42.69, door: 1.88, garage: 5.84, cut: 5.4, reach: 7.13,
    enamel: 0xe9e4dd, span: 2.62, width: 1.87, recess: 0 }],
  ['0133310', { anchor: -8673.71, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x7d3736,
    paint: 0xead7bb, roof: 'gable', eave: 41.46, peak: 42.64, door: 1.87, garage: 5.72, cut: 5.25, reach: 7.6,
    enamel: 0xebe0c8, span: 2.62, width: 1.47, recess: 0 }],
  ['0081563', { anchor: -8674.66, count: 6, edge: 4, outline: 'plain', project: 'left',
    paint: 0xb74c32, roof: 'hip', eave: 41.26, peak: 41.89, door: 1.85, garage: 5.78, cut: 5.2, reach: 7.1,
    enamel: 0x6c3024, span: 2.62, width: 1.78, recess: 0 }],
  ['0117390', { anchor: -8675.4, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0x383837,
    paint: 0xbcb6ac, roof: 'hip', eave: 41.1, peak: 41.77, door: 1.91, garage: 5.75, cut: 4.29, reach: 7.53,
    enamel: 0xe0dcd0, span: 2.62, width: 2.13, recess: 1.56 }],
  ['0132889', { anchor: -8676.17, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x435b64,
    paint: 0xe6deba, roof: 'hip', eave: 41.02, peak: 41.68, door: 1.96, garage: 5.8, cut: 4.27, reach: 7.66,
    enamel: 0xe8dcc3, span: 2.62, width: 2.28, recess: 0 }],
  ['0112043', { anchor: -8674.25, count: 6, edge: 4, outline: 'plain', trim: 0x7c776d,
    paint: 0xbcb5ab, roof: 'hip', eave: 40.72, peak: 41.38, door: 1.9, garage: 5.79, cut: 4.74, reach: 8.05,
    enamel: 0xd9d5cb, span: 2.62, width: 1.66, recess: 0 }],
  ['0107451', { anchor: -8675.06, count: 4, edge: 2, outline: 'plain',
    paint: 0xadb1b0, roof: 'flat', eave: 40.48, peak: 40.75, door: 1.93, garage: 5.81, cut: 4.6, reach: 7.86,
    enamel: 0xbfbab2, span: 2.62, width: 2.15, recess: 0 }],
  ['0097862', { anchor: -8673.26, count: 6, edge: 4, outline: 'plain', trim: 0x837d72,
    paint: 0xefece5, roof: 'flat', eave: 40.17, peak: 40.47, door: 1.54, garage: 5.23, cut: 4.76, reach: 7.87,
    enamel: 0xd8d4c9, span: 2.62, width: 1.93, recess: 0 }],
  ['0043748', { anchor: -8690.79, count: 6, edge: 0, outline: 'plain', trim: 0x766e8b,
    paint: 0xe5e2dc, roof: 'flat', eave: 39.72, peak: 40.06, door: 1.83, garage: 5.66, cut: 4.52, reach: 7.78,
    enamel: 0xc1bedd, span: 2.62, width: 1.63, recess: 0 }],
  ['0095249', { anchor: -8676.08, count: 4, edge: 2, outline: 'plain',
    paint: 0xd2c4ad, roof: 'hip', eave: 39.16, peak: 39.8, door: 2.11, garage: 5.58, cut: 4.07, reach: 7.87,
    enamel: 0xcab8a4, span: 2.62, width: 1.6, recess: 0 }],
  ['0096050', { anchor: -8678.54, count: 4, edge: 2, outline: 'plain',
    paint: 0xeee7d7, roof: 'flat', eave: 38.72, peak: 39.04, door: 2.78, garage: 5.8, cut: 5.04, reach: 6.81,
    enamel: 0xe9e4d5, span: 2.62, width: 1.89, recess: 0 }],
  ['0094820', { anchor: -8695.16, count: 4, edge: 0, outline: 'plain',
    paint: 0xa5b5a7, roof: 'flat', eave: 38.15, peak: 38.45, door: 1.48, garage: 5.5, cut: 3.78, reach: 5.87,
    enamel: 0xe8e7db, span: 2.62, width: 1.86, recess: 0 }],
])

const garages = '0158241', shops = '0006265'
export const taravalEastSite = (id: string) => homes.has(id) || id === garages || id === shops

// The garages open onto 41st. The adjoining commercial block turns
// the corner and has its display windows and entrances on Taraval.
function corner(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p
  if (lot.id === garages) {
    if (p.length !== 4 || p[0][0] !== -8691.4) return
    const w = new Wall(b, ...p[2], ...p[3])
    shell(b, parts, p, 30.97, 34.99, 0x233667)
    if (near) {
      for (const u of [1.6, 4.37, 7.13]) {
        const y = b.at(...point(w, u, 0)), enamel = u < 2 ? 0x80ab61 : 0x9bb8d7
        w.ledge(enamel, u, (34.48 + y) / 2 - 0.1, 2.43, 34.68 - y, 0.06, 0.039)
        for (let i = -5; i <= 5; i++) w.ledge(0x5d7075, u + i * 0.21, (34.48 + y) / 2,
          0.017, 34.48 - y, 0.024, 0.079)
      }
      driveway(w, w.len / 2, w.len / 2, 4.43, 0xb4aaa0, w.len)
    }
  } else {
    if (lot.id !== shops || p.length !== 6 || p[0][0] !== -8675.06) return
    const side = new Wall(b, ...p[4], ...p[5]), w = new Wall(b, ...p[5], ...p[0])
    shell(b, parts, p, 29.97, 35.14, 0xc5b696)
    block(w, parts, w.len / 2, w.len, 0.04, 0.4, 35.14, 36.08, 0xe5e5df)
    block(w, parts, w.len / 2, w.len, 1.37, 1.42, 34.46, 34.73, 0x89a8ad)
    if (near) {
      side.ledge(0xe5e5df, 17.03, 35.56, 3.58, 1.02, 0.11, 0.05)
      side.ledge(0x2b3f77, 17, 33.05, 3.65, 4.21, 0.14, 0.04)
      windowPane(side, 16.77, 31.43, 2.71, 2.82, 2, 0.11)
      for (const u of [1.45, 3.69]) {
        windowPane(side, u, 32.66, 1.09, 1.17, 3)
        railing(side, u, 32.63, 1.21, 0.18)
      }
      for (const [lo, hi, paint] of [[0, 6.9, 0x263764], [6.9, 12.39, 0x293f38], [12.39, w.len, 0x632e27]]) {
        const u = lo + 0.88, y = b.at(...point(w, u, 0))
        w.ledge(paint, (lo + hi) / 2, 32.56, hi - lo, 3.96, 0.079, 0.062)
        windowPane(w, u, y - 0.03, 1.24, 2.85, 1, 0.11, iron)
        w.ledge(ivory, u + 0.41, y + 1.1, 0.05, 0.4, 0.05, 0.24)
        windowPane(w, (lo + hi + 1.65) / 2, 31.48, hi - lo - 1.96, 2.75, 3, 0.11, iron)
        w.ledge(paint, (lo + hi) / 2, 34.37, hi - lo, 0.31, 0.12, 1.29)
      }
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}

function upstairs(w: Wall, l: Wall, r: Wall, parts: Part[], h: House, id: string, near: boolean) {
  const { eave, peak, paint, roof } = h
  const red = id === '0081563', shuttered = id === '0134236', cream = id === '0133310'
  const terrace = id === '0129238' || id === '0121057'
  const tile = red || cream ? 0x92483b : 0x565253
  // Full-width boxes cantilever over the driveway. The older houses
  // project on just one side, leaving room for an open balcony.
  if (!h.project) {
    block(w, parts, w.len / 2, w.len, 0.55, 0.57, eave - 3.01, eave, id === '0043748' ? 0xb3acd6 : paint)
    l = panel(w, 0, w.len / 2, 0.55)
    r = panel(w, w.len / 2, w.len, 0.55)
  }
  const bayColor = shuttered ? 0x983044 : id === '0117390' ? 0x637182 : paint
  if (bayColor !== paint)
    block(l, parts, l.len / 2, l.len, 0.01, 0.55, eave - 3.01, eave, bayColor)
  if (roof === 'flat') {
    block(w, parts, w.len / 2, w.len, 0.57, 0.63, eave, peak, paint)
    if (id === '0097862' || id === '0096050') {
      const u = id === '0097862' ? w.len - 0.69 : 0.48
      block(w, parts, u, id === '0097862' ? 1.37 : 0.91, 0.64, 0.7, eave - 3, peak + 0.53,
        id === '0097862' ? 0x908574 : paint)
    }
  } else if (!h.project) {
    shortHip(panel(w, 0, w.len, 0.55), parts, h, tile)
  } else {
    if (roof === 'gable') roomRoof(l, parts, cream ? { ...h, paint: tile } : h, 'gable', tile)
    else shortHip(l, parts, h, tile)
    shortHip(r, parts, { ...h, peak: peak - (roof === 'gable' ? 0.48 : 0.05) }, tile)
    if (!red) {
      const u = shuttered || id === '0117390' ? w.len - 0.59 : w.len / 2 + 0.46
      block(w, parts, u, 0.91, 0.12, 0.91, shuttered || id === '0117390' ? eave - 2.73 : eave,
        peak + (shuttered ? 0.92 : 0.54), shuttered ? bayColor : paint)
    }
  }
  if (red) {
    block(w, parts, w.len / 2, w.len, -3.63, 9.18, eave, 44.89, paint)
    if (near) {
      const back = panel(w, 0, w.len, -3.63)
      for (const u of [1.96, 5.71]) windowPane(back, u, 42.15, 2.08, 1.87, 2)
      railing(w, w.len / 2, peak, w.len - 0.12, -1.43, ivory)
      w.ledge(ivory, w.len / 2, peak, w.len, 0.16, 0.39, -1.43)
    }
  }
  if (id === '0096050' || id === '0097862' || id === '0094820') {
    const width = id === '0096050' ? 0.91 : 0.28
    block(w, parts, width / 2, width, 0.64, 0.65, eave - 6.63, eave, paint)
    block(w, parts, w.len - 0.14, 0.28, 0.64, 0.65, eave - 6.63, eave, paint)
  }
  if (!near) return
  const y = eave - 2.23
  if (shuttered || cream || id === '0136303')
    shutters(l, l.len / 2, y, 1.71, shuttered ? ivory : h.trim!, shuttered)
  else if (id === '0097862') {
    for (const x of [2.11, 4.78]) windowPane(w, x, y - 0.13, 2.42, 1.99, 3, 0.55)
  } else {
    const width = id === '0096050' || h.project ? 1.74 : id === '0107451' ? 2.31 : 2.96
    windowPane(l, l.len / 2, y, width, 1.83, width > 2 ? 3 : 2)
  }
  if (id === '0134837') shutters(r, r.len / 2, y, 1.71, 0x574d3d)
  else if (id !== '0097862') {
    const span = h.project ? shuttered || id === '0117390' ? 2.32 : 2.56 : 2.97
    const u = shuttered || id === '0117390' ? 1.36 : r.len / 2
    windowPane(r, u, terrace ? y - 0.59 : y, span, terrace ? 2.36 : 1.83, 3, 0, cream ? h.trim : ivory)
    if (shuttered) {
      r.ledge(ivory, u, eave - 0.57, span + 0.2, 0.18, 0.51, 0.26)
      railing(r, u, y - 0.34, span, 0.27, ivory)
      railing(l, l.len / 2, y - 0.54, 1.91, 0.27, ivory)
    }
  }
  if (id === '0097862') {
    for (let j = 0; j < 9; j++) w.ledge(0x696454, w.len - 0.11 - j * 0.14, eave - 1.07, 0.034, 3.81, 0.07, 0.68)
    for (const u of [2.11, 4.78]) w.ledge(ivory, u, y + 0.32, 2.42, 0.06, 0.07, 0.61)
  }
  if (id === '0096050' || id === '0097862' || id === '0094820') {
    w.ledge(paint, w.len / 2, peak - 0.16, w.len, 0.27, 0.3, 0.63)
    if (id === '0096050') {
      for (let j = 0; j < 15; j++) w.ledge(0xd5ccba, w.len / 2, y - 0.56 + j * 0.19, w.len - 0.78, 0.017, 0.041, 0.552)
      for (const u of [1.99, 5.76]) w.ledge(ivory, u, y + 0.44, u < 3 ? 1.75 : 2.97, 0.07, 0.09, 0.64)
    }
  }
  if (id === '0095249') {
    for (const u of [l.len / 2, r.len * 1.5]) for (const d of [-1, 0, 1]) {
      for (let i = 0; i < 5; i++) {
        const x = u + d * 0.97, v = y + i * 0.286 + 0.19
        w.b.rod(0xd2cdc3, w.pt(x - 0.42, v + 0.21, 0.625), w.pt(x + 0.42, v - 0.05, 0.625), 0.07)
      }
    }
  }
  if (terrace) {
    r.ledge(paint, r.len / 2, y - 0.68, r.len, 0.18, 0.73, 0.37)
    for (const v of [y - 0.56, y + 0.16]) r.ledge(ivory, r.len / 2, v, r.len, 0.053, 0.065, 0.71)
    for (let j = 0; j < 3; j++) for (const s of [-1, 1])
      r.b.rod(ivory, r.pt(j * r.len / 3, y - 0.2 + s * 0.36, 0.71),
        r.pt((j + 1) * r.len / 3, y - 0.2 - s * 0.36, 0.71), 0.038)
  }
}

function lower(w: Wall, h: House, id: string) {
  const { garage: g, cut, reach, enamel, span, door, width = 1.6, recess = 0, eave, paint } = h
  const y = w.b.at(...point(w, g, 0)), back = panel(w, 0, w.len, -recess)
  const floor = w.b.at(...point(back, door, 0))
  driveway(w, g, cut, reach, 0xb1a596, span + 0.18)
  driveway(back, door, door, reach + recess, 0xb5a99a, 1.19)
  garage(w, g, y, span, enamel, ['0136303', '0121057', '0081563', '0117390', '0043748'].includes(id))
  if (id === '0134007' || id === '0096050') {
    for (const u of [g - 0.79, g, g + 0.79]) {
      w.ledge(iron, u, y + 2.04, 0.58, 0.2, 0.04, 0.09)
      w.ledge(enamel, u, y + 2.04, 0.036, 0.21, 0.04, 0.13)
    }
  } else if (id === '0134236') {
    for (const v of [0.29, 1.08, 1.88]) w.ledge(0x992a39, g, y + v, span, 0.42, 0.04, 0.096)
  } else if (['0136303', '0121057', '0117390', '0132889', '0112043', '0107451', '0097862', '0043748'].includes(id)) {
    const edge = h.trim ?? ivory
    for (let j = 0; j <= 5; j++) w.ledge(edge, g, y + j * 0.45, span, 0.1, 0.061, 0.11)
    for (const s of [-1, 1]) for (const d of [span / 6, span / 2])
      w.ledge(edge, g + s * d, y + 1.13, 0.08, 2.29, 0.061, 0.11)
  }
  const round = id === '0134236' || id === '0132889' || id === '0112043'
  if (round) arch(w, door, floor, width / 2, 2.09, 0.28, 0.058, paint, iron)
  const dark = ['0081563', '0107451', '0094820', '0112043'].includes(id)
  gate(back, door, width, dark ? 0x211f20 : 0x625f5e, true)
  if (id === '0117390') {
    for (const s of [-1, 1])
      w.ledge(0x944935, door + s * 1.48, floor + 0.16, 0.83, 0.63, 0.29, 0.11)
    w.ledge(paint, door, eave - 3.33, 2.24, 0.65, 0.18, 0)
  }
  if (round || id === '0097862' || id === '0096650') {
    const color = id === '0134236' ? ivory : 0xafa496
    for (const k of [-1, 1]) for (const sign of [-1, 1]) for (const v of [0.6, 1.59])
      w.b.rod(color, w.pt(door, floor + v + sign * 0.45, 0.196),
        w.pt(door + k * width * 0.47, floor + v, 0.196), 0.03)
  }
  if (['0134837', '0134007', '0136303', '0132889'].includes(id)) {
    for (const s of [-1, 1]) {
      const x = door + s * (width / 2 + 0.47)
      if (id === '0134837') driveway(w, x, x, reach * 0.76, 0x8a7352, 0.9)
      else {
        w.ledge(0x964e37, x, floor + 0.07, 0.82, 0.38, 0.62, 0.61)
        shrub(w, x, 0.78, 0.55)
      }
    }
  }
  if (['0134837', '0133310', '0132889', '0095249', '0097862', '0081563'].includes(id)) {
    for (const s of [-1, 1]) {
      const tall = id === '0134837' || id === '0133310'
      const x = id === '0134837' ? (s < 0 ? 0.23 : 7.35) : door + s * (width / 2 + 0.54)
      shrub(w, x, 1.18, tall ? 2.21 : 0.84)
    }
  }
}

export function taravalEast(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, h = homes.get(id), parts: Part[] = []
  if (!h) return corner(b, lot, parts, near)
  if (h.count !== p.length || h.anchor !== p[0][0]) return
  const { wall, left, right } = rowHouse(b, lot, parts, h)
  upstairs(wall, left, right, parts, h, id, near)
  if (near) {
    lower(wall, h, id)
    if (id === '0134837') {
      const side = new Wall(b, ...p[1], ...p[2])
      for (const u of [3.41, 8.34, 11.32]) windowPane(side, u, h.eave - 2.25, 1.27, 1.8, 2)
      for (const u of [3.48, 6.41, 9.71]) shrub(side, u, 0.78, 1.7)
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
