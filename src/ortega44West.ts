import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, shrub, volume, windowPane, type Part } from './houseDetails'
import { block } from './surveyDetails'
import { balcony } from './rowHouse'
import { fanlights, meshFence, pairedRooms, pairDrive, pairEntry, quoins, returnHip, sideDoor, yardFence, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  style: 'chalk' | 'slate' | 'moss' | 'sky' | 'rose' | 'coal' | 'frost' | 'pink' | 'fern' | 'cloud' |
    'cream' | 'sage' | 'sand' | 'flax' | 'powder' | 'heather' | 'olive' | 'cobalt' | 'caramel' |
    'teal' | 'lemon' | 'melon' | 'wheat' | 'end'
}

const homes = new Map<string, Home>([
  ['0112220', { anchor: -8902.08, count: 4, edge: 0, outline: 'plain', style: 'chalk', trim: 0xd4cbbc,
    paint: 0xece9e0, roof: 'flat', eave: 23.51, peak: 24.08, door: 5.83, garage: 2.12, cut: 2.23, reach: 8.50,
    enamel: 0xe2dad1, span: 2.54, width: 1.34, recess: 0.33 }],
  ['0125020', { anchor: -8916.26, count: 4, edge: 2, outline: 'plain', style: 'slate', trim: 0xece6d8,
    paint: 0xbdb8a1, roof: 'gable', eave: 23.52, peak: 24.96, door: 5.58, garage: 1.82, cut: 2.14, reach: 8.28,
    enamel: 0x485349, span: 2.42, width: 1.34, recess: 0.48 }],
  ['0118009', { anchor: -8903.17, count: 8, edge: 0, outline: 'plain', style: 'moss', trim: 0x568668,
    paint: 0xe3e0ce, roof: 'hip', eave: 23.59, peak: 24.94, door: 5.94, garage: 2.21, cut: 2.21, reach: 8.11,
    enamel: 0x528263, span: 2.49, width: 1.34, recess: 0.43 }],
  ['0118925', { anchor: -8904.33, count: 8, edge: 0, outline: 'plain', style: 'sky', trim: 0x406995,
    paint: 0x8ac4ec, roof: 'flat', eave: 23.57, peak: 24.18, door: 5.75, garage: 1.99, cut: 2.13, reach: 8.52,
    enamel: 0x5082af, span: 2.46, width: 1.34, recess: 0.51 }],
  ['0075855', { anchor: -8906.07, count: 8, edge: 0, outline: 'plain', style: 'rose', trim: 0x3c3332,
    paint: 0xceb9a9, roof: 'hip', eave: 23.44, peak: 24.96, door: 5.88, garage: 1.99, cut: 1.88, reach: 9.42,
    enamel: 0xefecea, span: 2.55, width: 1.34, recess: 0.49 }],
  ['0118161', { anchor: -8921.55, count: 8, edge: 2, outline: 'plain', style: 'coal', trim: 0xf7f4ee,
    paint: 0x454142, roof: 'gable', eave: 23.46, peak: 24.73, door: 5.72, garage: 2.09, cut: 2.06, reach: 10.37,
    enamel: 0x292628, span: 2.57, width: 1.34, recess: 0.41 }],
  ['0111991', { anchor: -8922.32, count: 4, edge: 2, outline: 'plain', style: 'frost', trim: 0xf8f1e8,
    paint: 0xd0e3e9, roof: 'hip', eave: 23.42, peak: 24.79, door: 5.7, garage: 2.05, cut: 1.98, reach: 10.35,
    enamel: 0xf3eee4, span: 2.55, width: 1.34, recess: 0.49 }],
  ['0111720', { anchor: -8909.64, count: 4, edge: 0, outline: 'plain', style: 'pink', trim: 0xf6f4ef,
    paint: 0xeab8c0, roof: 'flat', eave: 23.27, peak: 23.87, door: 5.85, garage: 1.97, cut: 2.60, reach: 10.58,
    enamel: 0xf3efe7, span: 2.49, width: 1.34, recess: 0.55 }],
  ['0115541', { anchor: -8910.53, count: 4, edge: 0, outline: 'plain', style: 'fern', trim: 0xeceee0,
    paint: 0x8ebb96, roof: 'hip', eave: 23.28, peak: 24.65, door: 5.8, garage: 2.16, cut: 2.92, reach: 10.62,
    enamel: 0xefece4, span: 2.64, width: 1.34, recess: 0.48 }],
  ['0113699', { anchor: -8911.22, count: 6, edge: 0, end: 3, outline: 'plain', style: 'cloud', trim: 0x6c6057,
    paint: 0xddd9d2, roof: 'gable', eave: 23.14, peak: 24.46, door: 5.76, garage: 2.16, cut: 2.8, reach: 10.6,
    enamel: 0xe2dfd7, span: 2.49, width: 1.34, recess: 0.53 }],
  ['0122893', { anchor: -8925.33, count: 8, edge: 2, outline: 'plain', style: 'cream', trim: 0xa69887,
    paint: 0xe9e3dc, roof: 'hip', eave: 23.12, peak: 24.35, door: 5.84, garage: 2.28, cut: 2.32, reach: 10.39,
    enamel: 0xebe6e2, span: 2.49, width: 1.34, recess: 0.37 }],
  ['0112824', { anchor: -8926.1, count: 4, edge: 2, outline: 'plain', style: 'sage', trim: 0xf5f0e2,
    paint: 0xcbd1b7, roof: 'flat', eave: 23.01, peak: 23.65, door: 5.84, garage: 2.03, cut: 2.25, reach: 10.39,
    enamel: 0xe3dedb, span: 2.47, width: 1.34, recess: 0.53 }],
  ['0114699', { anchor: -8927.03, count: 4, edge: 2, outline: 'plain', style: 'sand', trim: 0xf7eddb,
    paint: 0xd7bf9f, roof: 'hip', eave: 22.98, peak: 24.36, door: 5.62, garage: 1.86, cut: 1.8, reach: 10.34,
    enamel: 0x734535, span: 2.57, width: 1.34, recess: 0.18 }],
  ['0034753', { anchor: -8914.4, count: 6, edge: 0, end: 3, outline: 'plain', style: 'flax', trim: 0xc4b39f,
    paint: 0xe9e4d9, roof: 'gable', eave: 22.84, peak: 24.23, door: 5.83, garage: 2.22, cut: 2.6, reach: 10.6,
    enamel: 0xe1d5c7, span: 2.55, width: 1.34, recess: 0.42 }],
  ['0078063', { anchor: -8931.67, count: 4, edge: 2, outline: 'plain', style: 'powder', trim: 0xf3f1ed,
    paint: 0x91aaca, roof: 'hip', eave: 22.79, peak: 24.24, door: 5.83, garage: 2.1, cut: 2.21, reach: 10.33,
    enamel: 0xe9e6e0, span: 2.55, width: 1.34, recess: 0.43 }],
  ['0113480', { anchor: -8929.35, count: 4, edge: 2, outline: 'plain', style: 'heather', trim: 0x745a56,
    paint: 0xaba9ae, roof: 'flat', eave: 22.71, peak: 23.49, door: 5.78, garage: 2.1, cut: 1.98, reach: 10.3,
    enamel: 0x867577, span: 2.52, width: 1.34, recess: 0.53 }],
  ['0038688', { anchor: -8916.47, count: 12, edge: 0, outline: 'plain', style: 'olive', trim: 0xeeebe4,
    paint: 0xb2b59e, roof: 'hip', eave: 22.59, peak: 23.86, door: 5.57, garage: 2.01, cut: 2.02, reach: 10.36,
    enamel: 0xf0eee5, span: 2.46, width: 1.34, recess: 0.39 }],
  ['0112009', { anchor: -8930.01, count: 4, edge: 2, outline: 'plain', style: 'cobalt', trim: 0xe6eef2,
    paint: 0x7290be, roof: 'gable', eave: 22.55, peak: 23.93, door: 5.72, garage: 1.99, cut: 1.76, reach: 9.38,
    enamel: 0xe3edf2, span: 2.54, width: 1.34, recess: 0.49 }],
  ['0112316', { anchor: -8916.15, count: 4, edge: 0, outline: 'plain', style: 'caramel', trim: 0xf6eee7,
    paint: 0xc19f80, roof: 'hip', eave: 22.49, peak: 23.74, door: 5.66, garage: 1.94, cut: 1.83, reach: 8.48,
    enamel: 0xf4f0e7, span: 2.52, width: 1.34, recess: 0.37 }],
  ['0119085', { anchor: -8916.76, count: 8, edge: 0, outline: 'plain', style: 'teal', trim: 0x536878,
    paint: 0xdce8f0, roof: 'flat', eave: 22.32, peak: 22.99, door: 5.74, garage: 1.84, cut: 2.12, reach: 8.26,
    enamel: 0x355464, span: 2.49, width: 1.34, recess: 0.42 }],
  ['0112493', { anchor: -8917.76, count: 4, edge: 0, outline: 'plain', style: 'lemon', trim: 0xd7d2c3,
    paint: 0xdcd6a5, roof: 'gable', eave: 22.17, peak: 23.64, door: 5.76, garage: 2.14, cut: 2.76, reach: 8.34,
    enamel: 0xf1ede3, span: 2.53, width: 1.34, recess: 0.41 }],
  ['0111309', { anchor: -8918.16, count: 4, edge: 0, outline: 'plain', style: 'melon', trim: 0xf3efe7,
    paint: 0xe5ad9a, roof: 'hip', eave: 21.96, peak: 23.25, door: 5.63, garage: 1.83, cut: 1.75, reach: 8.12,
    enamel: 0xeee8e0, span: 2.45, width: 1.34, recess: 0.37 }],
  ['0113696', { anchor: -8932.71, count: 8, edge: 6, outline: 'plain', style: 'wheat', trim: 0x373943,
    paint: 0xc4b694, roof: 'hip', eave: 21.76, peak: 23.11, door: 2.02, garage: 5.91, cut: 6.36, reach: 8.08,
    enamel: 0x333942, span: 2.65, width: 1.34, recess: 0.49 }],
  ['0108342', { anchor: -8901.34, count: 6, edge: 0, end: 3, outline: 'plain', style: 'end', trim: 0xf3eee9,
    paint: 0xc3b699, roof: 'hip', eave: 23.36, peak: 24.53, door: 6.07, garage: 2.29, cut: 2.6, reach: 8.50,
    enamel: 0x544a42, span: 2.56, width: 1.34, recess: 0.4 }],
])

// Split the fence around both walks. The woodwork, plinths and the
// planters stop the walker in the same places in either level of detail.
function yards(w: Wall, h: Home, parts: Part[], near: boolean) {
  const { style, reach, door, cut, garage } = h
  const base = w.b.at(...point(w, garage, reach))
  if (style === 'flax') {
    block(w, parts, 4.42, 1.44, 1.27, 1.21, base - 0.24, base + 0.89, 0x8d4538)
    if (near) shrub(w, 4.42, 0.46, 1.42)
  }
  if (style === 'wheat') {
    for (const [left, right] of [[0, door - 0.86], [door + 0.86, 4.36], [w.len - 0.22, w.len]])
      meshFence(panel(w, left, right, reach), parts, near, 0x888682)
    yardFence(w, parts, 0.06, reach, near, 0x939387)
    if (near) for (const u of [0.48, 3.54, w.len - 0.26]) shrub(w, u, reach - 1.07, 1.13)
  }
  if (style !== 'coal' && style !== 'sand') return
  if (style === 'sand') for (const x of [cut + 1.68, door + 0.97]) {
    const d = reach - 0.2
    block(w, parts, x, 0.34, d + 0.19, 0.36, base - 0.5, base + 0.83, 0x978167)
    w.ledge(0xe6d3b6, x, base + 0.86, 0.47, 0.104, 0.48, d)
  }
  const cedar = style === 'coal', timber = cedar ? 0x915233 : 0x753d30
  for (const [x0, x1] of [[0, cut - 1.5], [cut + 1.5, door - 0.84], [door + 0.84, w.len]]) {
    const width = x1 - x0
    if (width < 0.12) continue
    const x = (x0 + x1) / 2
    parts.push(volume(w, x, reach - 0.15, width, 0.16, base - 0.28, base + 0.97))
    for (const u of [x0 + 0.06, x1 - 0.06])
      w.ledge(timber, u, base + 0.43, 0.13, 1.18, 0.14, reach - 0.15)
    for (const dy of [0.19, 0.51, 0.83])
      w.ledge(timber, x, base + dy, width, cedar ? 0.23 : 0.12, 0.12, reach - 0.11)
    if (!cedar && near) for (let j = 0.2; j < width; j += 0.25)
      w.ledge(timber, x0 + j, base + 0.44, 0.05, 0.77, 0.07, reach - 0.11)
  }
  if (cedar) {
    yardFence(w, parts, w.len - 0.08, reach, near, timber, 0.94)
    if (near) for (const dy of [0.18, 0.49, 0.81])
      w.ledge(timber, w.len - 0.08, base + dy, 0.12, 0.23, reach, reach / 2)
  }
}

function flowers(w: Wall, u: number, top: number, color: number) {
  const y = w.b.at(...point(w, u, 1.18))
  w.b.post(0x5c4938, ...w.pt(u, y - 0.17, 1.22), top - 0.44, 0.13)
  for (let i = 0; i < 7; i++) {
    const t = i * Math.PI * 2 / 7, x = u + (color ? 0.72 : 0.43) * Math.sin(t), d = 1.18 + 0.57 * Math.cos(t)
    const h = y + top - 0.59 - i % 3 * 0.33
    w.b.solid('crown', 0x3c522e, ...w.pt(x, h, d), color ? 1.43 : 1.02, color ? 1.42 : 1.69, 1.23)
    if (color) w.b.solid('crown', color, ...w.pt(x, h + 0.39, d + 0.36), 1.02, 0.74, 0.92)
  }
}

export const ortega44WestSite = (id: string) => homes.has(id)

export function ortega44West(b: Batch, lot: Building, near: boolean) {
  const site = homes.get(lot.id)
  if (!site || site.count !== lot.p.length || site.anchor !== lot.p[0][0]) return
  const h = { ...site, reach: site.reach - 2.31 }
  const parts: Part[] = []
  const { style, trim, paint, eave, peak, garage, door } = h
  const slate = style === 'slate', moss = style === 'moss', sky = style === 'sky', rose = style === 'rose'
  const coal = style === 'coal', frost = style === 'frost', pink = style === 'pink', fern = style === 'fern'
  const cloud = style === 'cloud', cream = style === 'cream', sage = style === 'sage', sand = style === 'sand'
  const flax = style === 'flax', powder = style === 'powder', heather = style === 'heather', olive = style === 'olive'
  const cobalt = style === 'cobalt', caramel = style === 'caramel', teal = style === 'teal', lemon = style === 'lemon'
  const melon = style === 'melon', wheat = style === 'wheat', end = style === 'end'
  const tile = melon || lemon || sand || flax ? 0x724738 : cream || cobalt || slate || olive ? 0xa08974 :
    end || coal || cloud ? 0x36363a : 0x716f69
  const accent = slate ? 0x4e5851 : flax ? 0xe1d9c9 : paint
  const project = wheat ? 'right' : 'left'
  // The sand-colored home has an open garage and a flush pedestrian door.
  // Its cutout belongs at the car opening instead of the other side.
  const shell = sand ? { ...h, door: garage, width: h.span, recess: 2.19 } : h
  const { w, l, r } = pairedRooms(b, lot, parts, { ...shell, project }, tile, accent, end || wheat || moss ? 'hip' : 'slope')
  const mid = w.len / 4, y = eave - 2.91
  yards(w, h, parts, near)
  if (end || wheat) {
    const side = end ? new Wall(b, ...lot.p[3], ...lot.p[4]) : new Wall(b, ...lot.p[1], ...lot.p[6])
    returnHip(side, parts, eave, tile)
  }
  if (near) {
    const rail = slate || moss || sky || frost || pink || fern || cloud || cream || sage || flax || cobalt || style === 'chalk'
    const wide = rose || coal || sand || olive || heather || powder || cobalt || teal || caramel || end
    const color = wheat || teal || heather || rose || cloud || sky || cream ? ivory : trim
    const span = wheat ? 1.47 : lemon || melon ? 2.04 : 2.35
    const bottom = y + (rail || wide ? 0.23 : 0.56)
    windowPane(l, mid, bottom, span, y + 2.42 - bottom, wide || wheat || moss ? 3 : 2, 0.077, color)
    windowPane(r, mid, y + (flax || wheat ? 0.31 : 0.76), wheat || flax ? 2.11 : 1.43, wheat || flax ? 2.13 : 1.65, 2, 0.083, color)
    if (wide || moss || wheat) l.ledge(color, mid, y + 0.76, span, 0.082, 0.053, 0.176)
    if (wheat || olive || end) r.ledge(color, mid, y + 1.18, 1.46, 0.061, 0.053, 0.176)
    if (wheat || moss || sky || flax || coal || pink || fern) {
      for (const f of [l, r]) for (const sign of [1, -1]) {
        const width = f === l ? span : wheat || flax ? 2.11 : 1.43
        const low = f === l ? bottom : y + (wheat || flax ? 0.31 : 0.76)
        const c = wheat ? trim : ivory
        f.ledge(c, mid + sign * width * 0.35, (low + y + 2.39) / 2, 0.042, y + 2.38 - low, 0.061, 0.163)
      }
    }
    if (rail) balcony(l, sky || pink || moss ? 3.09 : 2.73, y + 0.19, trim, frost || pink || fern || cloud || cobalt)
    if (wheat || flax) balcony(r, wheat ? 2.71 : 2.32, y + 0.19, trim, false)
    if (teal || sky || pink || sage || heather)
      for (let i = -2; i <= 2; i++) l.ledge(trim, mid + i * 0.72, eave + 0.08, 0.13, 0.13, 0.13, 0.084)
    if (teal || sky || heather || pink || powder || style === 'chalk') {
      for (const f of [l, r]) {
        const width = f === l ? 2.69 : 1.82
        if (!teal) f.ledge(trim, mid, y + (powder ? 0.13 : 2.59), width, 0.096, 0.36, 0.17)
        if (heather || sky || f === r && powder)
          f.ledge(trim, mid, y + (f === r ? 0.57 : 0.09), width, 0.112, 0.45, 0.21)
      }
    }
    if (h.roof === 'gable') {
      const tone = lemon ? 0xe7dfbe : ivory
      for (const sign of [-1, 1])
        b.rod(tone, l.pt(mid, peak, 0.169), l.pt(mid + sign * mid, eave, 0.169), 0.111)
      for (let i = 1; i < 7; i++)
        l.ledge(accent, mid, eave + (peak - eave) * i / 7, l.len * (1 - i / 7), 0.058, 0.076, 0.128)
      l.ledge(tone, mid, eave, l.len, 0.102, 0.17, 0.093)
    }
    if (slate || coal || cloud || flax || cobalt || olive || caramel || lemon) {
      for (const f of caramel || lemon ? [l, r] : [l]) for (let j = 1; j < 12; j++) {
        const dy = 0.247 * j
        f.ledge(accent, mid, y + dy, f.len, 0.045, 0.073, 0.025)
      }
    }
    if (rose || fern || sand || melon) quoins(l, y, accent)
    if (rose || heather || teal) {
      for (const s of [-1, 1]) l.ledge(trim, mid + s * (span / 2 + 0.057), y + 1.33, 0.109, 2.26, 0.104, 0.11)
    }
    if (lemon || wheat || olive || slate) for (const f of [l, r]) {
      const width = f === l ? span : wheat ? 2.09 : 1.41
      for (let j = 0; j < 6; j++)
        f.ledge(olive || lemon ? ivory : color, mid, y + 0.84 + j * 0.29, width, 0.04, 0.071, 0.15)
    }
    if (sand) {
      w.ledge(ivory, w.len / 2, y - 0.014, w.len, 0.17, 0.7, 0.31)
      for (const f of [l, r]) for (let i = -1; i <= 1; i++) f.ledge(ivory, mid + i * 0.69, y + 0.26, 0.61, 0.38, 0.06, 0.072)
      sideDoor(w, door, 1.11, 0xb26f56, h.reach)
    } else {
      pairEntry(w, h, rose || flax || moss || sky || pink || fern || lemon || wheat ? 'cross' :
        coal || cobalt || heather ? 'point' : melon ? 'bars' : 'round', sky || slate || teal ? 0xae665b : 0xbcb1a4)
    }
    const infill = wheat || caramel || melon || olive || sky || moss || cobalt ? paint :
      sand ? 0x2e2724 : h.enamel
    const drive = sand ? { ...h, reach: h.reach + 2.19 } : h
    const floor = pairDrive(sand ? panel(w, 0, w.len, -2.19) : w, drive, infill,
      moss || sage || olive || heather || wheat || teal ? 2 : rose || lemon ? 3 : 0,
      slate ? 0xae635a : powder ? 0xd2cfcb : 0xb5aba0, sky || cobalt || lemon ? 3 : 2)
    if (coal) {
      for (const s of [1, -1]) w.ledge(ivory, garage + s * h.span / 2, floor + 1.1, 0.062, 2.24, 0.049, 0.156)
      w.ledge(ivory, garage, floor + 2.22, h.span, 0.05, 0.06, 0.15)
      w.ledge(ivory, garage + 0.52, floor + 1.16, 0.27, 0.044, 0.058, 0.163)
    }
    if (teal || lemon || heather) for (const sign of [-1, 1]) {
      const x = door + 0.64 * sign
      b.rod(iron, w.pt(x, floor + 2.02, 0.04), w.pt(door, floor + 2.41, 0.04), 0.081)
    }
    if (sand || end) {
      const back = sand ? -2.19 : 0
      w.face('flat', sand ? 0x19191a : 0x493f38, garage - h.span / 2, floor - 0.12, h.span, 2.35, back + 0.181)
      if (end) w.face('flat', 0xb3967c, garage - h.span / 2, floor - 0.2, h.span, 1.45, 0.193)
    }
    if (frost || powder) fanlights(w, h, floor, 2)
    if (fern) for (const s of [-1, 1]) {
      const u = garage + s * 0.55
      w.face('flat', iron, u - 0.49, floor + 1.73, 0.98, 0.23, 0.174)
      for (let j = -2; j <= 2; j++) for (const dir of [1, -1]) {
        const x = u + j * 0.18
        b.rod(ivory, w.pt(x - 0.09 * dir, floor + 1.73, 0.185), w.pt(x + 0.09 * dir, floor + 1.96, 0.185), 0.018)
      }
    }
    if (coal || sky || moss || teal || powder || flax || olive) for (const s of [-1, 1]) {
      const u = garage + 1.64 * s
      for (const a of [-1, 1]) for (const k of [-1, 1])
        b.rod(coal || olive ? ivory : iron, w.pt(u + 0.11 * a, floor + 1.5, 0.12), w.pt(u, floor + 1.5 + 0.11 * k, 0.12), 0.038)
    }
    if (pink || fern || sage || teal || rose || coal || powder || heather || wheat) {
      for (const sign of [-1, 1]) {
        if (pink || fern) flowers(w, door + sign * 1.39, 2.94, 0)
        else if (!powder || sign > 0) shrub(w, door + sign * 1.34, 1.17, sage ? 1.67 : 0.74)
      }
    }
    if (frost || rose || sage) flowers(w, sage ? 0.61 : door - 1.11, sage ? 4.46 : 2.69, 0x9a2643)
    if (wheat || end) {
      const side = wheat ? new Wall(b, ...lot.p[5], ...lot.p[6]) : new Wall(b, ...lot.p[3], ...lot.p[4])
      const sides = wheat ? [1.59, 4.72] : [1.18, 13.42]
      for (const u of sides) windowPane(side, u, y + 0.63, 1.12, 1.72, 2, 0.069, trim)
      if (wheat) windowPane(side, 4.53, floor + 0.53, 1.11, 1.28, 2, 0.059, trim)
      if (end) {
        for (const u of [4.09, 5.73]) windowPane(side, u, y + (u < 5 ? 0.98 : 1.53), 1.08, u < 5 ? 1.36 : 0.81, 2, 0.069, trim)
        for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++)
          side.face('flat', (i + j) % 2 ? 0x81827f : 0x999993, 3.89 + i * 0.205, floor + 0.69 + j * 0.205, 0.19, 0.19, 0.061)
        side.face('flat', 0x324260, 6.79, y + 0.58, 1.32, 1.93, 0.183)
        side.ledge(ivory, 7.45, y + 1.54, 0.051, 1.93, 0.035, 0.22)
        for (const dy of [1.18, 1.85]) side.ledge(ivory, 7.45, y + dy, 1.32, 0.046, 0.033, 0.22)
      }
      if (end) for (const u of [1.82, 3.45, 5.08, 6.71, 8.34, 9.97])
        b.post(0x734335, ...side.pt(u, b.at(...point(side, u, 0.72)) - 0.12, 0.72), 1.21, 0.072)
    }
  }
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
