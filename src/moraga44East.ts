import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, roundel, shrub, tileEdge, windowPane, type Part } from './houseDetails'
import { block, gate, projection } from './surveyDetails'
import { balcony, roomRoof, streetShell } from './rowHouse'
import { fanlights, gableSweeps, gallery, pairedRooms, pairDrive, pairEntry, quoins, sideDoor, type PairHouse } from './avenuePair'
import { pickets } from './escondido'
import { recordProfile } from './surveyLevels'
import { driveway } from './forestView'

type Home = PairHouse & {
  style: 'pink' | 'moss' | 'taupe' | 'cream' | 'gray' | 'sienna' | 'yellow' | 'cobalt' |
    'sage' | 'rose' | 'siding' | 'mist' | 'snow' | 'navy' | 'gallery' | 'pots' | 'peak' |
    'white' | 'blush' | 'ice' | 'wood' | 'arch' | 'noriega'
}

const homes = new Map<string, Home>([
  ['0105527', { anchor: -8823.15, count: 4, edge: 2, outline: 'plain', style: 'pink', trim: 0x49454d,
    paint: 0xf4f2ea, roof: 'flat', eave: 27.57, peak: 27.83, door: 6.08, garage: 2.31, cut: 1.79, reach: 4.01,
    enamel: 0xe6e0d6, span: 2.68, width: 2.04, recess: 0.78 }],
  ['0135372', { anchor: -8824.18, count: 4, edge: 2, outline: 'plain', style: 'moss', trim: 0x322e30,
    paint: 0x727c70, roof: 'gable', eave: 27.21, peak: 28.79, door: 5.47, garage: 1.83, cut: 1.43, reach: 5.3,
    enamel: 0x373333, span: 2.48, width: 1.34, recess: 0.95 }],
  ['0136528', { anchor: -8836.46, count: 4, edge: 0, outline: 'plain', style: 'taupe', trim: 0x533b3a,
    paint: 0xa69686, roof: 'flat', eave: 27.33, peak: 28.01, door: 5.62, garage: 1.86, cut: 2.05, reach: 5.17,
    enamel: 0x804b41, span: 2.65, width: 1.34, recess: 0.47 }],
  ['0137387', { anchor: -8825.7, count: 4, edge: 2, outline: 'plain', style: 'cream', trim: 0xf4ecde,
    paint: 0xe7dfc7, roof: 'flat', eave: 27.39, peak: 28.18, door: 5.56, garage: 1.81, cut: 1.31, reach: 5.29,
    enamel: 0xe7e0ce, span: 2.64, width: 1.34, recess: 0.41 }],
  ['0143760', { anchor: -8825.9, count: 6, edge: 4, outline: 'plain', style: 'gray', trim: 0xe6e1d9,
    paint: 0xa39b93, roof: 'flat', eave: 27.28, peak: 27.73, door: 5.42, garage: 1.79, cut: 0.89, reach: 6.65,
    enamel: 0xc8c0b5, span: 2.48, width: 1.34, recess: 0.47 }],
  ['0140851', { anchor: -8826.67, count: 6, edge: 4, outline: 'plain', style: 'sienna', trim: 0x3e3a3a,
    paint: 0x916453, roof: 'slope', eave: 27.24, peak: 28.36, door: 5.73, garage: 1.87, cut: 1.99, reach: 6.5,
    enamel: 0x764e3c, span: 2.5, width: 1.34, recess: 0.48 }],
  ['0140909', { anchor: -8827.61, count: 6, edge: 4, outline: 'plain', style: 'yellow', trim: 0xf5ebd9,
    paint: 0xeddc96, roof: 'flat', eave: 27.35, peak: 27.89, door: 5.48, garage: 1.93, cut: 1.28, reach: 6.56,
    enamel: 0xf2ecdd, span: 2.53, width: 1.34, recess: 0.37 }],
  ['0034712', { anchor: -8816.42, count: 12, edge: 6, outline: 'plain', style: 'cobalt', trim: 0xeadfd3,
    paint: 0x525e70, roof: 'slope', eave: 27.26, peak: 28.49, door: 5.52, garage: 1.94, cut: 1.21, reach: 6.63,
    enamel: 0xf1f1ee, span: 2.51, width: 1.34, recess: 0.27 }],
  ['0038653', { anchor: -8825.99, count: 12, edge: 10, outline: 'plain', style: 'sage', trim: 0xe9e7db,
    paint: 0x959785, roof: 'gable', eave: 27.21, peak: 27.99, door: 1.69, garage: 5.44, cut: 4.95, reach: 7.15,
    enamel: 0xbcb9b2, span: 2.48, width: 1.34, recess: 0.61 }],
  ['0119202', { anchor: -8826.77, count: 4, edge: 2, outline: 'plain', style: 'rose', trim: 0xf8ede1,
    paint: 0xdbb3a4, roof: 'flat', eave: 27.13, peak: 27.61, door: 1.76, garage: 5.36, cut: 5.04, reach: 7.03,
    enamel: 0x674136, span: 2.54, width: 1.34, recess: 0.62 }],
  ['0105446', { anchor: -8841.18, count: 8, edge: 0, outline: 'plain', style: 'siding', trim: 0xf0eade,
    paint: 0xe5decf, roof: 'gable', eave: 26.72, peak: 28.23, door: 1.83, garage: 5.62, cut: 5.57, reach: 7.01,
    enamel: 0xe6ddc9, span: 2.6, width: 1.34, recess: 0.29 }],
  ['0110535', { anchor: -8826.78, count: 8, edge: 6, outline: 'plain', style: 'mist', trim: 0x373332,
    paint: 0xa8b6b8, roof: 'hip', eave: 26.82, peak: 27.82, door: 1.91, garage: 5.61, cut: 4.93, reach: 7.07,
    enamel: 0xe6e8e2, span: 2.55, width: 1.34, recess: 0.43 }],
  ['0093010', { anchor: -8827.77, count: 4, edge: 2, outline: 'plain', style: 'snow', trim: 0xf3eee5,
    paint: 0xf1ebe1, roof: 'gable', eave: 26.61, peak: 28.04, door: 1.71, garage: 5.57, cut: 5.18, reach: 6.92,
    enamel: 0xede7e0, span: 2.52, width: 1.34, recess: 0.44 }],
  ['0085331', { anchor: -8827.86, count: 4, edge: 2, outline: 'plain', style: 'navy', trim: 0x4a4850,
    paint: 0xe8e5da, roof: 'flat', eave: 26.55, peak: 26.94, door: 1.7, garage: 5.37, cut: 4.75, reach: 7.07,
    enamel: 0x505563, span: 2.51, width: 1.34, recess: 0.36 }],
  ['0129656', { anchor: -8831.71, count: 4, edge: 2, outline: 'plain', style: 'gallery', trim: 0xf1ece6,
    paint: 0xad9a88, roof: 'slope', eave: 26.33, peak: 27.64, door: 5.69, garage: 1.87, cut: 1.16, reach: 7.25,
    enamel: 0xb9a99a, span: 2.61, width: 1.34, recess: 0.48 }],
  ['0116150', { anchor: -8832.43, count: 8, edge: 6, outline: 'plain', style: 'pots', trim: 0x403733,
    paint: 0x7b8978, roof: 'gable', eave: 26.14, peak: 27.55, door: 5.38, garage: 1.74, cut: 1.82, reach: 8.26,
    enamel: 0xf3ebcf, span: 2.44, width: 1.34, recess: 0.48 }],
  ['0134382', { anchor: -8835.47, count: 8, edge: 6, outline: 'plain', style: 'peak', trim: 0xf5eee1,
    paint: 0x495e8c, roof: 'gable', eave: 26.14, peak: 27.69, door: 1.92, garage: 5.67, cut: 5.16, reach: 7.41,
    enamel: 0xece9e1, span: 2.56, width: 1.34, recess: 0.64 }],
  ['0140375', { anchor: -8845.96, count: 8, edge: 0, outline: 'plain', style: 'white', trim: 0xeee9dd,
    paint: 0xecebe6, roof: 'flat', eave: 26.12, peak: 26.62, door: 5.48, garage: 1.8, cut: 1.13, reach: 7.67,
    enamel: 0xf2f0e7, span: 2.42, width: 1.34, recess: 0.68 }],
  ['0135142', { anchor: -8837.87, count: 8, edge: 6, outline: 'plain', style: 'blush', trim: 0xf8f3ea,
    paint: 0xefdcd2, roof: 'slope', eave: 26.01, peak: 27.04, door: 2.01, garage: 5.63, cut: 5.36, reach: 6.51,
    enamel: 0xefe7de, span: 2.49, width: 1.34, recess: 0.44 }],
  ['0125247', { anchor: -8849.51, count: 6, edge: 0, outline: 'plain', style: 'ice', trim: 0x4e4945,
    paint: 0xc9dce5, roof: 'hip', eave: 25.91, peak: 27.02, door: 5.48, garage: 1.8, cut: 2, reach: 5.64,
    enamel: 0xe2d9c4, span: 2.54, width: 1.34, recess: 0.56 }],
  ['0133366', { anchor: -8841.23, count: 8, edge: 6, outline: 'plain', style: 'wood', trim: 0x403832,
    paint: 0xe3dac2, roof: 'gable', eave: 25.94, peak: 26.64, door: 1.99, garage: 5.83, cut: 4.07, reach: 4.85,
    enamel: 0x57382b, span: 2.47, width: 1.34, recess: 0.42 }],
  ['0136713', { anchor: -8851.9, count: 8, edge: 0, outline: 'plain', style: 'arch', trim: 0x423c37,
    paint: 0xafa192, roof: 'gable', eave: 25.68, peak: 27.39, door: 5.48, garage: 1.82, cut: 0.96, reach: 4.86,
    enamel: 0xf0ecdb, span: 2.56, width: 1.34, recess: 0.53 }],
  ['0103588', { anchor: -8847.93, count: 6, edge: 4, outline: 'plain', style: 'noriega', trim: 0x663939,
    paint: 0xf0eee4, roof: 'flat', eave: 25.98, peak: 26.33, door: 1.73, garage: 4.38, cut: 4.38, reach: 4.02,
    enamel: 0x5e402c, span: 2.84, width: 1.34, recess: 0 }],
])

// The windows and vent face 44th. Follow the step in the Noriega wall
// to the rear garage, keeping the shorter front return for the entrance.
function corner(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const w = streetShell(b, lot, parts, h), { p } = lot
  const front = new Wall(b, ...p[5], ...p[0]), rear = new Wall(b, ...p[1], ...p[2])
  const { eave, trim, door, paint } = h
  const face = projection(front, parts, 3.56, 7.12, eave - 3.02, eave, paint)
  roomRoof(w, parts, h, 'flat')
  w.ledge(trim, w.len / 2 + 0.35, eave + 0.19, w.len + 1.63, 0.19, 0.91, 0.37)
  for (const f of [face, rear]) f.ledge(trim, f.len / 2, eave + 0.18, f.len + 0.89, 0.19, 0.83, 0.33)
  if (!near) return
  windowPane(w, 1.84, eave - 2.59, 2.01, 1.77, 2, 0.04, trim)
  roundel(w, 4.29, eave - 1.78, 0.28, 8, 0.1)
  windowPane(face, 3.01, eave - 2.63, 3.59, 1.93, 3, 0.04, trim)
  for (const x of [1.31, 4.46]) windowPane(rear, x, eave - 2.14, 1.8, 1.36, 2, 0.05, trim)
  gate(front, door, 2.32, iron, true)
  driveway(front, door, door, 1.83, 0xc8bca8, 2.38)
  pairDrive(rear, h, 0x634433, 3)
  for (const [f, x0, x1] of [[w, 0, 9.04], [front, 3.13, 7.1], [rear, 0, 2.73]] as const) {
    const base = b.at(...point(f, x0, 0))
    f.ledge(0x9c5942, (x0 + x1) / 2, base + 0.11, x1 - x0, 0.29, 0.64, 0.43)
    for (let x = x0 + 0.49; x < x1; x += 1.27) shrub(f, x, 0.46, f === w ? 1.87 : 2.53)
  }
}

function fence(w: Wall, parts: Part[], near: boolean) {
  for (const u of [-0.8, 0.63, 3.94, 8.11])
    pickets(new Wall(w.b, ...point(w, u, 0), ...point(w, u, 1.83)), parts, near)
  for (const [a, z] of [[-0.8, 0.63], [3.94, 5.36], [6.8, 8.11]])
    pickets(panel(w, a, z, 1.83), parts, near)
}

function front(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { style, paint, eave, trim, door, span, garage } = h
  const pink = style === 'pink', moss = style === 'moss', cream = style === 'cream'
  const cobalt = style === 'cobalt', sienna = style === 'sienna', rose = style === 'rose'
  const pots = style === 'pots', peak = style === 'peak', arch = style === 'arch'
  const plain = style === 'gallery' || style === 'white' || style === 'navy'
  const right = ['moss', 'taupe', 'cream', 'sage', 'rose', 'pots', 'ice', 'arch'].includes(style)
  const accent = pink ? 0xc98988 : style === 'gray' ? 0xbfbab7 : sienna ? 0xe6d6bc : cobalt ? 0x4f7fa3 : paint
  const tile = sienna || cobalt ? 0x9b4935 : moss || style === 'gallery' || style === 'blush' ||
    style === 'siding' ? 0x624638 : 0x4a4949
  const { w, l, r, main } = pairedRooms(b, lot, parts,
    { ...h, project: plain ? undefined : right ? 'right' : 'left' }, tile, accent, moss ? 'hip' : 'slope',
    h.roof === 'slope' ? style === 'gallery' ? 0.97 : 0.61 : 0)
  if (pink) fence(w, parts, near)
  if (arch) {
    // Close the timber side yard up to the Noriega return.
    const yard = new Wall(b, ...lot.p[1], -8854.02, 2942.33)
    const y = b.at(...lot.p[1]), x = yard.len / 2
    block(yard, parts, x, yard.len, 0, 0.11, y - 0.34, y + 1.97, 0x786353)
    if (near) {
      for (let u = 0.05; u < yard.len; u += 0.15)
        yard.ledge(0x604d41, u, y + 0.97, 0.021, 1.95, 0.04, 0.025)
      for (let u = 0.17; u < yard.len - 0.16; u += 0.16) for (const sign of [1, -1])
        b.rod(0x735746, yard.pt(u - 0.16 * sign, y + 1.96, 0), yard.pt(u + 0.16 * sign, y + 2.29, 0), 0.034)
      yard.ledge(0x594237, x, y + 2.29, yard.len, 0.071, 0.13, 0)
    }
  }
  if (cream || sienna || cobalt || style === 'yellow' || style === 'gray' || style === 'taupe') {
    const x = cream ? 3.31 : style === 'taupe' ? 3.26 : 0.5
    const top = eave + (cream ? 1.57 : 1.17)
    block(w, parts, x, 0.89, 0.13, 1.12, eave - 0.29, top, accent)
    w.ledge(trim, x, top, 1.02, 0.12, 1.28, -0.44)
    if (cream) b.post(0x686b69, ...w.pt(x, top, -0.32), 1.07, 0.12)
  }
  if (peak) {
    block(l, parts, l.len / 2, 0.75, 0.045, 0.49, eave + 1, h.peak + 0.11, paint)
    l.ledge(ivory, l.len / 2, h.peak + 0.11, 0.86, 0.066, 0.51, -0.13)
  }
  if (style === 'blush') roomRoof(l, parts, h, 'slope', tile, h.peak + 0.34, 2.87)
  if (!near) return
  const y = eave - 2.77, base = b.at(...point(w, door, 0))
  const left = l.len / 2, rightMid = r.len / 2
  if (style === 'blush') {
    for (const u of [0.04, l.len - 0.04])
      b.rod(tile, l.pt(u, eave, 0.081), l.pt(u, h.peak + 0.34, -1.42), 0.13)
  }
  const a = pink || pots || arch || moss || style === 'sage' ? 1.84 : style === 'navy' ? 2.68 : 2.27
  const z = moss || arch || style === 'wood' || style === 'ice' ? 2.63 :
    ['taupe', 'cream', 'gray', 'sienna', 'yellow', 'cobalt', 'gallery', 'pots', 'peak', 'blush'].includes(style) ? 1.77 : 2.21
  windowPane(l, pink ? 1.37 : left, y + (a < 2 ? 0.48 : 0.21), a, a < 2 ? 1.55 : 1.88, a < 2 ? 2 : 3, 0.07, trim)
  windowPane(r, rightMid, y + (z < 2 ? 0.39 : 0.16), z, z < 2 ? 1.69 : 2.01, z < 2 ? 2 : 3, 0.07, trim)
  if (pink || style === 'navy') {
    for (const f of [l, r]) f.ledge(ivory, f.len / 2, eave + 0.18, f.len + 0.08, 0.18, 0.68, 0.25)
    if (pink) for (const s of [-1, 1]) for (let i = 0; i < 6; i++)
      w.ledge(0xd2c9b9, door + s * 1.18, base + 0.21 + i * 0.43, 0.34, 0.41, 0.16, 0.06)
  }
  if (pink || rose || style === 'siding') {
    for (const f of pink ? [l] : [l, r]) for (let j = 0; j < 13; j++) {
      f.ledge(rose || pink ? 0xb68173 : 0xb5aa96, f.len / 2, y - 0.08 + j * 0.219, f.len, 0.019, 0.03, 0.02)
    }
  }
  if (rose) {
    for (const f of [l, r]) for (let i = -4; i <= 4; i++)
      f.ledge(ivory, f.len / 2 + i * 0.21, y + 1.17, 0.036, 1.87, 0.04, 0.19)
    for (const x of [0.39, 3.41, 6.99]) {
      w.ledge(0x934f39, x, base + 1.26, 0.74, 2.56, 0.11, 0.03)
      for (let k = 0; k < 17; k++) w.ledge(0xd0b19e, x, base + k * 0.151, 0.74, 0.016, 0.03, 0.1)
      shrub(w, x, 0.99, 2.07)
    }
  }
  if (style === 'yellow' || cream) {
    for (const f of [l, r]) for (let i = 1; i < 15; i++)
      f.ledge(cream ? 0xd0c6ad : 0xd0b97b, f.len * i / 15, y + 1.34, 0.015, 2.89, 0.056, 0.02)
    if (cream) quoins(r, y - 0.11, paint)
  }
  if (sienna || cobalt) {
    if (cobalt) {
      r.face('flat', accent, 0, y - 0.13, r.len, 2.89, 0.043)
      tileEdge(l, eave)
      tileEdge(r, eave)
      l.ledge(0x883334, left, y - 0.1, l.len, 0.17, 0.15, 0.085)
      l.ledge(trim, left, y + 0.71, a, 0.048, 0.052, 0.15)
      r.ledge(trim, rightMid, y + 0.85, z, 0.048, 0.052, 0.15)
    } else l.ledge(0x2a4351, left, eave, l.len, 0.19, 0.18, 0.06)
    const color = cobalt ? 0x466887 : 0xe6d8bb
    r.ledge(cobalt ? 0x883334 : color, rightMid, y - 0.1, r.len, 0.18, 0.7, 0.32)
    for (let i = 0; i < 3; i++) r.ledge(color, rightMid, y + 0.33 * i + 0.19, r.len, 0.053, 0.052, 0.61)
    for (const u of [0.07, rightMid, r.len - 0.07]) r.ledge(color, u, y + 0.39, 0.052, 0.93, 0.048, 0.61)
  }
  if (style === 'gallery') {
    gallery(w, eave)
    for (const f of [l, r]) for (const sign of [1, -1])
      f.ledge(ivory, f.len / 2 + sign * (f === l ? 1.32 : 1.11), y + 1.16, 0.31, 1.87, 0.11, 0.07)
  }
  if (style === 'mist' || style === 'siding' || style === 'snow')
    balcony(r, 3.01, y, style === 'mist' ? iron : ivory, style === 'mist')
  if (arch || style === 'snow') quoins(main, y - 0.12, ivory)
  if (arch) {
    gableSweeps(r, eave, ivory)
    r.ledge(ivory, rightMid, eave + 1.06, 0.11, 0.43, 0.076, 0.09)
    r.ledge(ivory, rightMid, eave, r.len, 0.14, 0.11, 0.08)
    for (const sign of [1, -1])
      b.rod(ivory, r.pt(rightMid, h.peak, 0.14), r.pt(rightMid + sign * rightMid, eave, 0.14), 0.14)
  }
  if (pots || peak) {
    const x = main.len / 2
    main.ledge(ivory, x, eave + 0.66, 0.44, 0.69, 0.11, 0.05)
    for (let i = 0; i < 6; i++) main.ledge(iron, x, eave + 0.41 + 0.095 * i, 0.28, 0.041, 0.04, 0.12)
    if (pots) {
      r.ledge(ivory, x, y + 0.16, 2.97, 0.14, 0.45, 0.15)
      for (const [u, d] of [[3.1, 2.33], [4.1, 4.24], [6.67, 4.24]])
        b.post(0xb16d4d, ...w.pt(u, b.at(...point(w, u, d)), d), 0.42, 0.22)
    }
  }
  if (style === 'sage') {
    gableSweeps(r, eave - 0.19, ivory)
    for (const u of [3.16, 3.99]) shrub(w, u, 0.89, 2.49)
  }
  if (style === 'white') shrub(w, 6.95, 1.06, 3.59)
  if (style === 'blush') {
    r.ledge(ivory, rightMid, y + 0.21, 2.28, 0.16, 0.34, 0.18)
    for (let j = -2; j <= 2; j++) r.ledge(ivory, rightMid + j * 0.42, y + 0.05, 0.11, 0.31, 0.23, 0.1)
  }
  const infill = style === 'yellow' ? 0xe2c986 : moss ? 0x717870 : sienna ? 0xdcc8ab : cobalt ? 0x636975 : pots ? 0x70756b :
    peak ? 0x566787 : style === 'navy' ? 0xd9dbd7 : arch ? 0xd6cfc1 : h.enamel
  const lights = pink || cream || peak || arch || ['mist', 'snow', 'white', 'wood'].includes(style)
  const floor = pairDrive(w, h, infill, lights ? 3 : 0, 0xb9af9e, cobalt ? 3 : 2)
  if (cobalt) {
    const width = (span - 0.12) / 4
    w.face('flat', h.enamel, garage - span / 2, floor + 1.65, span, 0.55, 0.13)
    for (let i = 0; i < 4; i++)
      w.face('flat', 0x343c46, garage - span / 2 + 0.1 + i * width, floor + 1.72, width - 0.08, 0.39, 0.14)
  }
  if (style === 'taupe') for (let j = -6; j <= 6; j++)
    w.ledge(0x885648, garage + j * span / 13, floor + 1.11, span / 13 - 0.016, 2.19, 0.055, 0.16)
  if (style === 'blush') fanlights(w, h, floor, 2)
  const inset = panel(w, 0, w.len, -h.recess!)
  if (style === 'siding') sideDoor(inset, door, h.width, ivory, h.reach + h.recess!)
  else {
    pairEntry(w, h, ['sage', 'cream', 'navy', 'white', 'pink', 'moss', 'yellow'].includes(style) ? 'bars' :
      ['taupe', 'gray', 'rose', 'wood', 'mist', 'snow', 'arch', 'cobalt', 'sienna'].includes(style) ? 'cross' : 'round')
    if (cobalt) for (const sign of [1, -1]) for (let j = 0; j < 6; j++) {
      const x = door + sign * (0.71 + j * 0.05)
      for (const s of [1, -1]) b.rod(ivory, w.pt(x, base + (s > 0 ? 2.16 : 0.61), 0.09),
        w.pt(x + sign * 0.51, base + 1.39, 0.09), 0.031)
    }
    if (['gray', 'yellow', 'sienna', 'navy', 'snow'].includes(style)) {
      for (const s of style === 'gray' ? [-1, 1] : [1]) {
        const x = door + s * 0.99
        windowPane(w, x, base + 0.91, 0.59, 1.35, 2, 0.055, iron)
      }
    }
  }
}

export const moraga44EastSite = (id: string) => homes.has(id)

export function moraga44East(b: Batch, lot: Building, near: boolean) {
  const site = homes.get(lot.id)
  if (!site || site.count !== lot.p.length || site.anchor !== lot.p[0][0]) return
  const parts: Part[] = []
  const h = { ...site, reach: site.reach - 2.31 }
  if (h.style === 'noriega') corner(b, lot, parts, h, near)
  else front(b, lot, parts, h, near)
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
