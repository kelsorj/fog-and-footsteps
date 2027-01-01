import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, roundel, shrub, tileEdge, windowPane, type Part } from './houseDetails'
import { block } from './surveyDetails'
import { driveway } from './forestView'
import { balcony } from './rowHouse'
import { fanlights, gableSweeps, meshFence, pairedRooms, pairDrive, pairEntry, quoins, returnHip, sideDoor, yardFence, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  style: 'linen' | 'ice' | 'petal' | 'hedge' | 'blush' | 'cool' | 'amber' | 'ruby' | 'finial' | 'tree' |
    'keystone' | 'steel' | 'buff' | 'cream' | 'olive' | 'brick' | 'sky' | 'cement' | 'bone' | 'coffee' |
    'coral' | 'clay' | 'stone' | 'coal'
}

const homes = new Map<string, Home>([
  ['0141891', { anchor: -8886.54, count: 4, edge: 2, outline: 'plain', style: 'linen', trim: 0x52473f,
    paint: 0xcdb599, roof: 'gable', eave: 22.44, peak: 23.94, door: 1.97, garage: 5.9, cut: 4.57, reach: 7.67,
    enamel: 0xbba084, span: 2.44, width: 1.34, recess: 0.49 }],
  ['0142819', { anchor: -8887.4, count: 4, edge: 2, outline: 'plain', style: 'ice', trim: 0xf4f2ef,
    paint: 0xe2e6e1, roof: 'flat', eave: 22.59, peak: 23.24, door: 1.88, garage: 5.81, cut: 5.26, reach: 7.8,
    enamel: 0xe4e3dc, span: 2.67, width: 1.34, recess: 0.24 }],
  ['0142904', { anchor: -8888.25, count: 4, edge: 2, outline: 'plain', style: 'petal', trim: 0xd4927a,
    paint: 0xefe9dd, roof: 'gable', eave: 22.63, peak: 24.27, door: 1.86, garage: 5.84, cut: 5.48, reach: 7.68,
    enamel: 0xc98c72, span: 2.54, width: 1.34, recess: 0.44 }],
  ['0144910', { anchor: -8899.92, count: 4, edge: 0, outline: 'plain', style: 'hedge', trim: 0xe9ded1,
    paint: 0xeae7df, roof: 'hip', eave: 22.75, peak: 23.82, door: 1.87, garage: 5.61, cut: 5.73, reach: 7.68,
    enamel: 0xddd4b8, span: 2.49, width: 1.34, recess: 0.36 }],
  ['0142299', { anchor: -8889.7, count: 4, edge: 2, outline: 'plain', style: 'blush', trim: 0xf4eae1,
    paint: 0xe9c1b9, roof: 'flat', eave: 22.65, peak: 23.37, door: 1.89, garage: 5.75, cut: 4.8, reach: 7.9,
    enamel: 0xe6ddd8, span: 2.52, width: 1.34, recess: 0.22 }],
  ['0140894', { anchor: -8890.37, count: 4, edge: 2, outline: 'plain', style: 'cool', trim: 0xf4f3ea,
    paint: 0xaac0d7, roof: 'gable', eave: 22.64, peak: 24.15, door: 1.96, garage: 5.67, cut: 4.92, reach: 7.71,
    enamel: 0xf2f1ed, span: 2.56, width: 1.34, recess: 0.48 }],
  ['0100089', { anchor: -8886.4, count: 6, edge: 4, outline: 'plain', style: 'amber', trim: 0xf4e8d9,
    paint: 0xd7a469, roof: 'flat', eave: 22.75, peak: 23.27, door: 1.88, garage: 5.65, cut: 4.79, reach: 7.7,
    enamel: 0xf2eadf, span: 2.48, width: 1.34, recess: 0.28 }],
  ['0120360', { anchor: -8888.96, count: 6, edge: 4, outline: 'plain', style: 'ruby', trim: 0x592935,
    paint: 0xe8ddcd, roof: 'gable', eave: 22.66, peak: 24.01, door: 1.91, garage: 5.84, cut: 5.56, reach: 7.45,
    enamel: 0xeadfce, span: 2.52, width: 1.34, recess: 0.54 }],
  ['0074131', { anchor: -8904.06, count: 16, edge: 0, outline: 'plain', style: 'finial', trim: 0xf3eee1,
    paint: 0xede4d1, roof: 'flat', eave: 22.62, peak: 23.16, door: 1.89, garage: 5.86, cut: 4.45, reach: 7.7,
    enamel: 0xe6d8be, span: 2.53, width: 1.34, recess: 0.43 }],
  ['0137726', { anchor: -8893.66, count: 6, edge: 4, outline: 'plain', style: 'tree', trim: 0x494339,
    paint: 0xaeab80, roof: 'hip', eave: 22.45, peak: 23.59, door: 1.79, garage: 5.34, cut: 4.29, reach: 7.65,
    enamel: 0xebe8e0, span: 2.43, width: 1.34, recess: 0.45 }],
  ['0139290', { anchor: -8894.38, count: 4, edge: 2, outline: 'plain', style: 'keystone', trim: 0xf7eee2,
    paint: 0xdcc5ba, roof: 'flat', eave: 22.52, peak: 23.15, door: 1.91, garage: 5.89, cut: 4.82, reach: 7.58,
    enamel: 0xe8e2d9, span: 2.63, width: 1.34, recess: 0.39 }],
  ['0089853', { anchor: -8890.99, count: 4, edge: 2, outline: 'plain', style: 'steel', trim: 0xebe6da,
    paint: 0xa9adb0, roof: 'hip', eave: 22.43, peak: 23.79, door: 2.07, garage: 5.69, cut: 5.08, reach: 7.49,
    enamel: 0x4b5260, span: 2.56, width: 1.34, recess: 0.41 }],
  ['0144168', { anchor: -8907.02, count: 4, edge: 0, outline: 'plain', style: 'buff', trim: 0x42383a,
    paint: 0xb9ab8a, roof: 'gable', eave: 22.28, peak: 23.82, door: 1.84, garage: 5.72, cut: 6.04, reach: 7.6,
    enamel: 0x968264, span: 2.46, width: 1.34, recess: 0.42 }],
  ['0140548', { anchor: -8896.79, count: 4, edge: 2, outline: 'plain', style: 'cream', trim: 0x583735,
    paint: 0xe6e1d6, roof: 'gable', eave: 22.18, peak: 23.58, door: 1.85, garage: 5.69, cut: 5.41, reach: 7.5,
    enamel: 0x874135, span: 2.57, width: 1.34, recess: 0.36 }],
  ['0142467', { anchor: -8897.59, count: 4, edge: 2, outline: 'plain', style: 'olive', trim: 0xf1ecdf,
    paint: 0xb9b58e, roof: 'hip', eave: 22.11, peak: 23.16, door: 1.82, garage: 5.82, cut: 5.61, reach: 7.52,
    enamel: 0xe7e4d6, span: 2.53, width: 1.34, recess: 0.43 }],
  ['0050603', { anchor: -8888.75, count: 12, edge: 5, outline: 'plain', style: 'brick', trim: 0x3b3738,
    paint: 0xc49d8d, roof: 'flat', eave: 22.12, peak: 22.73, door: 1.97, garage: 5.87, cut: 5.49, reach: 7.69,
    enamel: 0x956859, span: 2.48, width: 1.34, recess: 0.24 }],
  ['0054786', { anchor: -8891.26, count: 8, edge: 6, outline: 'plain', style: 'sky', trim: 0xf1ede5,
    paint: 0x9cd1e3, roof: 'gable', eave: 22.05, peak: 23.65, door: 1.92, garage: 5.72, cut: 5.51, reach: 7.47,
    enamel: 0x94c7db, span: 2.51, width: 1.34, recess: 0.39 }],
  ['0144412', { anchor: -8911.0, count: 4, edge: 0, outline: 'plain', style: 'cement', trim: 0xf1eee5,
    paint: 0xadafb1, roof: 'hip', eave: 21.93, peak: 23.18, door: 1.92, garage: 5.92, cut: 5.17, reach: 7.59,
    enamel: 0x949494, span: 2.66, width: 1.34, recess: 0.44 }],
  ['0140004', { anchor: -8900.82, count: 4, edge: 2, outline: 'plain', style: 'bone', trim: 0xe7dfd0,
    paint: 0xe9e8df, roof: 'gable', eave: 21.93, peak: 23.23, door: 1.86, garage: 5.81, cut: 5.21, reach: 7.33,
    enamel: 0xe8e7e2, span: 2.49, width: 1.34, recess: 0.41 }],
  ['0142567', { anchor: -8901.64, count: 4, edge: 2, outline: 'plain', style: 'coffee', trim: 0xe9e3d9,
    paint: 0xd5c697, roof: 'flat', eave: 21.82, peak: 22.47, door: 1.94, garage: 5.88, cut: 5.59, reach: 7.59,
    enamel: 0xc1ac8c, span: 2.54, width: 1.34, recess: 0.49 }],
  ['0140438', { anchor: -8902.39, count: 4, edge: 2, outline: 'plain', style: 'coral', trim: 0xf6eee2,
    paint: 0xe2ae9e, roof: 'flat', eave: 21.76, peak: 22.46, door: 1.82, garage: 5.81, cut: 4.6, reach: 7.61,
    enamel: 0xd6c7af, span: 2.43, width: 1.34, recess: 0.37 }],
  ['0143362', { anchor: -8903.21, count: 4, edge: 2, outline: 'plain', style: 'clay', trim: 0xf3eadc,
    paint: 0xc6aa9c, roof: 'hip', eave: 21.76, peak: 23.22, door: 1.77, garage: 5.6, cut: 4.68, reach: 7.42,
    enamel: 0xf2e9db, span: 2.47, width: 1.34, recess: 0.37 }],
  ['0141091', { anchor: -8914.87, count: 4, edge: 0, outline: 'plain', style: 'stone', trim: 0xe9e5dc,
    paint: 0xa89d8b, roof: 'flat', eave: 21.7, peak: 22.34, door: 5.83, garage: 1.94, cut: 0.81, reach: 7.57,
    enamel: 0xe4dfdd, span: 2.49, width: 1.34, recess: 0.3 }],
  ['0136062', { anchor: -8885.86, count: 4, edge: 2, outline: 'plain', style: 'coal', trim: 0xf7f4eb,
    paint: 0x45474b, roof: 'hip', eave: 22.54, peak: 23.84, door: 1.82, garage: 5.96, cut: 5.84, reach: 7.65,
    enamel: 0xe8e7de, span: 2.6, width: 1.34, recess: 0 }],
])

// Narrow stone courses on the Quintara corner and pink brick at mid-block.
// Break them at the recessed gate so the masonry never covers the passage.
function masonry(w: Wall, h: Home, base: number, side = false) {
  const { door, width, peak } = h
  const colors = h.style === 'stone' ? [0xaba69b, 0xb7b3a8, 0xc8c4bb, 0x928e83] :
    [0xc8a797, 0xc4a098, 0xad8b81, 0xd4b2ad]
  const step = h.style === 'stone' ? 0.167 : 0.128
  for (let j = 0; base + j * step < peak - step; j++) {
    const y = base + j * step
    const spans = side || y > base + 2.81 ? [[0, w.len]] :
      [[0, door - width / 2 - 0.07], [door + width / 2 + 0.07, w.len]]
    for (const [a, b] of spans) {
      for (let u = a, i = 0; u < b; i++) {
        const len = Math.min(b - u, 0.49 + (i * 3 + j * 5) % 7 * 0.113)
        if (len > 0.003) w.face('flat', colors[(i * 7 + j * 5 + j % 3) % 4], u, y, len - 0.003, step - 0.018, 0.014)
        u += len
      }
    }
  }
}

function pediment(l: Wall, h: Home) {
  const { style, eave, peak, trim, paint } = h
  const mid = l.len / 2
  if (style === 'blush') {
    l.b.triangle('flat', paint, l.pt(0, peak, 0), l.pt(l.len, peak, 0), l.pt(mid, peak + 0.49, 0))
    for (const u of [0.14, l.len - 0.14]) l.ledge(paint, u, eave - 1.06, 0.34, 4.11, 0.18, 0.078)
  }
  if (style === 'linen' || style === 'buff') {
    l.ledge(paint, mid, peak - 0.14, 0.87, 0.72, 0.24, 0)
    l.ledge(0x6c5c4d, mid, peak - 0.57, 0.27, 0.39, 0.09, 0.118)
    for (let i = 0; i < 4; i++) l.ledge(paint, mid, peak - 0.74 + 0.095 * i, 0.28, 0.031, 0.05, 0.164)
    for (const x of [0.28, l.len - 0.28]) l.ledge(paint, x, eave + 0.21, 0.57, 0.52, 0.17, 0.04)
  }
  if (style === 'petal' || style === 'sky') gableSweeps(l, eave, trim)
  if (style === 'cool' || style === 'cream') {
    roundel(l, mid, eave + 0.63, 0.215, 16, 0.104)
    for (let i = -1; i <= 1; i++) l.ledge(paint, mid, eave + 0.63 + 0.093 * i, 0.38, 0.04, 0.053, 0.148)
  }
  if (style === 'bone' || style === 'ruby') {
    l.ledge(iron, mid, eave + 0.52, 0.25, 0.41, 0.033, 0.094)
    for (let j = 0; j < 4; j++) l.ledge(paint, mid, eave + 0.38 + 0.097 * j, 0.27, 0.036, 0.06, 0.113)
    return
  }
  if (h.roof !== 'gable' && style !== 'blush') return
  const y = style === 'blush' ? peak : eave
  const height = style === 'blush' ? peak + 0.49 : peak
  const rim = style === 'petal' || style === 'blush' ? trim : paint
  for (const x of [0, l.len]) l.b.rod(rim, l.pt(x, y, 0.13), l.pt(mid, height, 0.13), 0.101)
  l.ledge(rim, mid, y, l.len, 0.104, 0.18, 0.092)
}

// The Pacheco front is filed on the cross street. At Quintara the
// pedestrian and vehicle openings swap sides and the upper glass turns.
export const pacheco44EastSite = (id: string) => homes.has(id)

export function pacheco44East(b: Batch, lot: Building, near: boolean) {
  const site = homes.get(lot.id)
  if (!site || site.count !== lot.p.length || site.anchor !== lot.p[0][0]) return
  const parts: Part[] = []
  const h: Home = { ...site, reach: site.reach - 2.31 }
  const { style, paint, trim, eave, peak, door, garage, reach } = h
  const linen = style === 'linen', ice = style === 'ice', petal = style === 'petal', hedge = style === 'hedge'
  const blush = style === 'blush', cool = style === 'cool', amber = style === 'amber', ruby = style === 'ruby'
  const finial = style === 'finial', tree = style === 'tree', keystone = style === 'keystone', steel = style === 'steel'
  const buff = style === 'buff', cream = style === 'cream', olive = style === 'olive', brick = style === 'brick'
  const sky = style === 'sky', cement = style === 'cement', bone = style === 'bone', coffee = style === 'coffee'
  const coral = style === 'coral', clay = style === 'clay', stone = style === 'stone', coal = style === 'coal'
  const tile = linen || petal || buff || sky || cement ? 0x754934 : cool || clay || tree ? 0x777775 : 0x474447
  const flat = stone || brick || ice || coal
  const accent = coffee ? 0x765537 : linen ? 0xd7c6a8 : paint
  const { w, l, r } = pairedRooms(b, lot, parts, {
    ...h, project: flat ? undefined : 'left', gambrel: ruby || bone,
  }, tile, accent, petal || cool || cement || sky ? 'hip' : 'slope')
  const y = eave - 2.91, mid = l.len / 2, base = b.at(...point(w, garage, 0))
  if (coal) {
    const side = new Wall(b, ...lot.p[1], ...lot.p[2])
    returnHip(side, parts, eave, tile)
    for (const x of [0.41, 3.73]) block(w, parts, x, x < 1 ? 0.77 : 1.53, 0.56, 0.59, base - 0.38, base + 0.41, 0x95897b)
    block(side, parts, 4.52, 9.03, 0.43, 0.21, base - 0.49, base + 1.91, 0x664334)
    if (near) for (let j = 0; j < 48; j++)
      side.ledge(0x815846, 0.09 + 0.187 * j, base + 0.73, 0.15, 2.39, 0.061, 0.454)
    if (near) {
      windowPane(side, side.len - 1.16, y + 0.46, 2.04, 2.01, 2, 0.06, ivory)
      windowPane(side, side.len - 1.75, base + 0.53, 1.58, 1.79, 3, 0.06, 0x453936)
      for (const x of [2.15, 6.59]) windowPane(side, x, y + 0.57, 1.19, 1.68, 2, 0.077, ivory)
    }
  }
  if (stone) {
    const edge = new Wall(b, ...lot.p[1], ...lot.p[2])
    for (const [x, end] of [[3.37, door - 0.89], [door + 0.89, w.len]])
      meshFence(panel(w, x, end, reach), parts, near, 0x85847e)
    yardFence(w, parts, 3.37, reach, near, 0x838078)
    yardFence(w, parts, w.len - 0.05, reach, near, 0x838078)
    if (near) {
      masonry(edge, h, base, true)
      windowPane(edge, 0.77, y + 0.42, 1.39, 1.98, 2, 0.074, trim)
      windowPane(edge, 1.13, base + 0.57, 1.02, 1.53, 2, 0.069, iron)
    }
  }
  if (cement) block(w, parts, 0.02, 0.14, reach, reach, base - 0.46, base + 0.48, 0xb9b6ad)
  if (finial || coffee) for (const x of [0.32, l.len - 0.32])
    block(l, parts, x, 0.66, 0.17, 0.52, y, peak + 0.64, accent)
  if (near) {
    if (stone || brick) masonry(w, h, base)
    pediment(l, h)
    const width = coal || stone ? 1.96 : 2.47
    const span = stone || cream || blush || ruby || steel || brick || coal ? 2.07 : 1.82
    const long = petal || cream || coal || steel || amber || sky || bone || brick || blush
    const low = y + (long ? 0.37 : 0.68)
    const right = blush || cool || amber || cream || cement || coral || stone
    const sill = y + (right ? 0.38 : 0.74)
    const frame = petal ? 0x9e7360 : trim
    windowPane(l, mid, low, width, y + 2.36 - low, steel || olive || petal || amber || ice || cement ? 3 : 2, 0.058, frame)
    windowPane(r, mid, sill, span, y + 2.34 - sill, keystone || finial || olive ? 3 : 2, 0.06, frame)
    if (stone || coal || steel || sky || keystone || coral || amber || cement || brick || petal || coffee)
      l.ledge(frame, mid, low + 0.52, width, 0.064, 0.042, 0.148)
    if (sky || clay || finial || coffee || steel || buff || linen || ice || keystone)
      for (const f of [l, r]) {
        const z = f === l ? low : sill, wide = f === l ? width : span
        for (const s of [-1, 1]) f.ledge(frame, mid + s * wide * 0.31, (z + y + 2.36) / 2, 0.049, y + 2.36 - z, 0.049, 0.15)
      }
    if (petal || cream || ruby) l.ledge(trim, mid, low + 0.35, width, 0.076, 0.17, 0.164)
    if (right && !stone) balcony(r, cool || cream || blush ? 2.91 : 2.59, y + 0.27, ivory, cool || cement)
    if (brick) for (let j = 0; j < 8; j++) r.ledge(iron, mid, sill + 0.13 + j * 0.19, span, 0.048, 0.04, 0.154)
    if (coal) {
      roundel(w, mid * 1.92, y + 1.96, 0.29, 18, 0.079)
      w.ledge(ivory, mid * 1.92, y + 1.96, 0.52, 0.039, 0.06, 0.12)
    }
    if (steel || buff || clay || sky || keystone || bone || linen || cement || cool || coffee) {
      for (const sign of [-1, 1])
        l.ledge(accent, mid + sign * (mid - 0.42), y - 0.16, 0.34, 0.31, 0.54, -0.18)
    }
    if (buff || steel || clay) quoins(l, y, clay ? ivory : accent)
    if (clay) for (const sign of [-1, 1])
      for (let j = 0; j < 5; j++) w.ledge(ivory, door + sign * 0.92, base + 0.26 + 0.51 * j, 0.35, 0.49, 0.08, 0.049)
    if (linen) for (const f of [l, r]) for (let j = 1; j < 14; j++)
      f.ledge(0xb7a78d, mid, y + 0.211 * j, f.len, 0.045, 0.076, 0.019)
    if (finial || coffee) {
      tileEdge(l, peak - 0.02)
      for (const x of [0.33, l.len - 0.33]) {
        if (finial) {
          l.ledge(paint, x, peak + 0.72, 0.78, 0.11, 0.61, 0.04)
          b.post(0x594636, ...l.pt(x, peak + 0.76), 0.39, 0.084)
        }
      }
      for (const sign of [-1, 0, 1]) r.ledge(paint, mid + sign, peak - 0.38, 0.15, 0.17, 0.24, 0.102)
    }
    if (ice || keystone) {
      l.ledge(ivory, mid, peak - 0.32, l.len, 0.11, 0.24, 0.08)
      l.ledge(paint, mid, peak - 0.51, 0.29, 0.44, 0.29, 0.14)
    }
    if (ice || olive || coal || bone || finial || coffee)
      r.ledge(finial ? 0x634339 : trim, mid, sill - 0.16, span + 0.24, 0.13, 0.27, 0.136)
    if (coral || keystone || amber || clay || blush || coffee) {
      for (const f of [l, r]) f.ledge(coral ? 0xc9806b : paint, mid, eave - 0.013, f.len, 0.12, 0.24, 0.084)
    }
    if (coal) {
      sideDoor(w, door, 1.22, 0x6c3030, reach)
      for (const sign of [-1, 1]) {
        w.ledge(ivory, door + sign * 0.89, base + 1.18, 0.19, 2.49, 0.16, 0.09)
        w.ledge(0x735457, door + sign * 0.71, base + 1.11, 0.15, 2.22, 0.139, 0.079)
      }
      w.ledge(ivory, door, base + 2.38, 2.14, 0.17, 0.17, 0.091)
    } else {
      pairEntry(w, h, linen || ice || blush || amber || buff || olive || coffee || clay || stone ? 'cross' :
        coral || brick || keystone ? 'bars' : 'round', stone || coffee ? 0xa66453 : 0xb5aa9a)
    }
    const infill = ruby ? 0x8b2d32 : coal ? 0x717f8c : steel ? 0xe3e0db : petal || cream ? 0xe5d9c3 :
      buff ? 0xc5b296 : cool || blush || amber || olive || keystone || coffee ? paint : h.enamel
    const lights = linen || ice || petal || blush || cool || keystone || brick || bone || coral || clay ? 2 :
      hedge ? 3 : finial ? 4 : 0
    pairDrive(w, h, infill, lights, stone ? 0xb56e60 : bone || brick ? 0xb6897d : 0xb5ada4, hedge || steel ? 3 : 2)
    if (amber || tree || steel || buff || sky) fanlights(w, h, base, steel ? 4 : 2)
    if (cool || hedge || steel || buff || keystone || amber || brick || coal || petal) {
      const path = cool || buff ? 0x658044 : hedge ? 0x948464 : steel || keystone ? 0xdcd1bb :
        brick || petal ? 0xa76351 : amber ? 0xc18771 : 0xe0dace
      const margin = door + h.width / 2 + 0.11
      const edge = Math.min(h.cut, garage) - h.span / 2 - 0.22
      const strip = Math.min(margin + (brick || petal || amber ? 0.21 : 0.61), (margin + edge) / 2)
      if (edge - margin > 0.12 && !coal) driveway(w, strip, strip, reach, path, (strip - margin) * 2)
      if (!brick && !amber && !petal && !coal) driveway(w, 0.49, 0.49, reach, path, 0.87)
      if (coal) driveway(w, door - 0.95, door - 0.95, reach, path, 0.36)
    }
    if (finial) {
      // 825936311654724 shows two brick beds flanking the recessed gate.
      for (const [u, width] of [[0.53, 1.04], [3.47, 1.34]]) {
        w.ledge(0x85483b, u, base + 0.16, width, 0.39, 0.76, 0.48)
        w.ledge(0xaf7260, u, base + 0.36, width + 0.04, 0.06, 0.81, 0.48)
        for (let j = -1; j <= 1; j++)
          b.solid('crown', j ? 0x435237 : 0x58613b,
            ...w.pt(u + j * width * 0.29, base + 0.52, 0.49), width * 0.46, j ? 0.39 : 0.67, 0.64)
      }
      for (const dx of [-0.32, 0, 0.32])
        r.ledge(trim, mid + dx, sill - 0.29, 0.09, 0.16, 0.18, 0.11)
      r.ledge(0x593b34, mid, sill - 0.59, 0.26, 0.37, 0.17, 0.11)
    }
    if (brick) for (const u of [0.79, 3.45])
      b.solid('box', 0x394829, ...w.pt(u, base + 0.29, 0.88), 1.24, 0.58, 0.88, w.yaw)
    if (steel) {
      // 504617280896611 shows pale borders and brick alongside the entry walk.
      for (const u of [0.52, 3.28]) {
        w.ledge(0x695548, u, base + 0.06, 0.86, 0.13, 3.9, 2.02)
        for (const sign of [-1, 1])
          w.ledge(0xf1e7da, u + sign * 0.43, base + 0.1, 0.09, 0.21, 4, 2.02)
        w.ledge(0xf1e7da, u, base + 0.1, 0.94, 0.21, 0.12, 4)
        w.ledge(0x994f38, u, base + 0.16, 0.84, 0.19, 0.13, 1.18)
      }
      shrub(w, 0.51, 1.56, 2.23)
      shrub(w, 3.31, 0.69, 0.57)
    }
    if (hedge || coral) for (const s of [-1, 1]) shrub(w, door + 1.32 * s, 1.29, 2.12)
    if (sky || stone || ice || buff || amber || tree || coffee)
      for (const x of stone ? [4.33, 7.13] : ice ? [2.89, 3.74] : [0.48, 3.23])
        shrub(w, x, stone ? 3.66 : 0.89, ice ? 1.43 : 0.79)
    if (cool || tree) {
      const x = cool ? 0.89 : 3.22, depth = cool ? 2.89 : 2.05
      b.post(0x554131, ...w.pt(x, base - 0.24, depth), 3.55, 0.13)
      for (let i = -1; i <= 1; i++) b.solid('crown', 0x324429,
        ...w.pt(x + i * 1.25, base + 3.47 + i * i * 0.48, depth), 2.47, 2.86, 2.12)
    }
  }
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
