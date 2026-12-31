import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, paneled, point, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import { block, gate, projection } from './surveyDetails'
import { garageArch, roomRoof } from './rowHouse'
import { fanlights, pairedRooms, pairDrive, pairEntry, sideDoor, type PairHouse } from './avenuePair'
import { pickets } from './escondido'
import { recordProfile } from './surveyLevels'
import { driveway } from './forestView'

type Home = PairHouse & {
  style: 'corner' | 'aqua' | 'sand' | 'ochre' | 'rose' | 'cream' | 'attic' | 'amber' | 'white' |
    'stripe' | 'tan' | 'pale' | 'navy' | 'buff' | 'brick' | 'mist' | 'stone' | 'lattice' | 'sky' | 'umber' | 'wave'
}

const homes = new Map<string, Home>([
  ['0120276', { anchor: -8849.49, count: 6, edge: 1, end: 4, outline: 'plain', style: 'corner', trim: 0xe6e4d6,
    paint: 0x84856d, roof: 'flat', eave: 25.77, peak: 26.04, door: 4.86, garage: 2.14, cut: 2.14, reach: 5.01,
    enamel: 0xa29687, span: 2.93, width: 1.34, recess: 0 }],
  ['0153284', { anchor: -8848.11, count: 4, edge: 2, outline: 'plain', style: 'aqua', trim: 0x2c3743,
    paint: 0x6bc7c5, roof: 'gable', eave: 25.88, peak: 27.24, door: 5.35, garage: 1.75, cut: 1.54, reach: 7.69,
    enamel: 0x51aaa6, span: 2.51, width: 1.34, recess: 0.34 }],
  ['0152151', { anchor: -8848.95, count: 4, edge: 2, outline: 'plain', style: 'sand', trim: 0xf6efe2,
    paint: 0xb6a68e, roof: 'flat', eave: 25.85, peak: 26.68, door: 5.53, garage: 1.84, cut: 1.93, reach: 7.70,
    enamel: 0xafa79c, span: 2.47, width: 1.34, recess: 0.23 }],
  ['0137854', { anchor: -8847.26, count: 4, edge: 2, outline: 'plain', style: 'ochre', trim: 0xf6f4ec,
    paint: 0xd7c58d, roof: 'flat', eave: 25.65, peak: 26.17, door: 1.88, garage: 5.52, cut: 4.22, reach: 7.51,
    enamel: 0xeae3cf, span: 2.52, width: 1.34, recess: 0.37 }],
  ['0095608', { anchor: -8845.21, count: 6, edge: 2, end: 5, outline: 'plain', style: 'rose', trim: 0xf2d7cf,
    paint: 0x76a9db, roof: 'hip', eave: 25.69, peak: 27.12, door: 1.94, garage: 5.73, cut: 5.45, reach: 6.9,
    enamel: 0xe8abaf, span: 2.66, width: 1.34, recess: 0.59 }],
  ['0097555', { anchor: -8844.38, count: 6, edge: 4, outline: 'plain', style: 'cream', trim: 0x79312d,
    paint: 0xe3dbc4, roof: 'flat', eave: 25.72, peak: 26.49, door: 5.35, garage: 1.82, cut: 2.02, reach: 7.8,
    enamel: 0x8a2929, span: 2.48, width: 1.34, recess: 1.11 }],
  ['0075479', { anchor: -8845.08, count: 4, edge: 2, outline: 'plain', style: 'attic', trim: 0xeeeae3,
    paint: 0xa8adb1, roof: 'gable', eave: 25.61, peak: 26.63, door: 6.16, garage: 1.97, cut: 1.7, reach: 7.58,
    enamel: 0xeceae7, span: 2.91, width: 1.34, recess: 1.21 }],
  ['0154780', { anchor: -8852.92, count: 4, edge: 2, outline: 'plain', style: 'amber', trim: 0x713d32,
    paint: 0xe5c58a, roof: 'gable', eave: 25.64, peak: 26.98, door: 5.35, garage: 1.79, cut: 1.66, reach: 7.85,
    enamel: 0x975541, span: 2.52, width: 1.34, recess: 0.31 }],
  ['0154434', { anchor: -8862.68, count: 4, edge: 0, outline: 'plain', style: 'white', trim: 0xf5f2ec,
    paint: 0xeeeae5, roof: 'hip', eave: 25.57, peak: 27.01, door: 5.28, garage: 1.77, cut: 1.79, reach: 7.64,
    enamel: 0xe1ded7, span: 2.49, width: 1.34, recess: 0.4 }],
  ['0152837', { anchor: -8854.38, count: 4, edge: 2, outline: 'plain', style: 'stripe', trim: 0xf3ece4,
    paint: 0x92999e, roof: 'flat', eave: 25.66, peak: 26.35, door: 5.68, garage: 1.8, cut: 1.75, reach: 7.76,
    enamel: 0xe5e2da, span: 2.52, width: 1.34, recess: 0.29 }],
  ['0152333', { anchor: -8855.11, count: 4, edge: 2, outline: 'plain', style: 'tan', trim: 0xece1d2,
    paint: 0xb6977d, roof: 'hip', eave: 25.58, peak: 26.48, door: 5.75, garage: 1.73, cut: 1.54, reach: 7.60,
    enamel: 0xe3d8c5, span: 2.62, width: 1.34, recess: 0.87 }],
  ['0116073', { anchor: -8855.11, count: 8, edge: 1, outline: 'plain', style: 'pale', trim: 0xf4f1ea,
    paint: 0xe2e3e0, roof: 'gable', eave: 25.42, peak: 26.61, door: 5.31, garage: 1.74, cut: 1.24, reach: 7.70,
    enamel: 0xf5f3ed, span: 2.54, width: 1.34, recess: 0.33 }],
  ['0152115', { anchor: -8856.68, count: 4, edge: 2, outline: 'plain', style: 'navy', trim: 0x3f577d,
    paint: 0x7c98bf, roof: 'flat', eave: 25.37, peak: 26.09, door: 5.74, garage: 1.84, cut: 1.5, reach: 7.75,
    enamel: 0x3f597d, span: 2.48, width: 1.34, recess: 0.21 }],
  ['0150389', { anchor: -8857.46, count: 4, edge: 2, outline: 'plain', style: 'buff', trim: 0xf5f0e6,
    paint: 0xd9bd98, roof: 'hip', eave: 25.26, peak: 26.46, door: 5.68, garage: 1.96, cut: 2.03, reach: 7.86,
    enamel: 0xf4efe5, span: 2.52, width: 1.34, recess: 0.42 }],
  ['0155524', { anchor: -8858.26, count: 4, edge: 2, outline: 'plain', style: 'brick', trim: 0xf7f4e9,
    paint: 0x8b7e72, roof: 'gable', eave: 25.27, peak: 26.98, door: 5.19, garage: 1.66, cut: 1.7, reach: 7.77,
    enamel: 0xece6d9, span: 2.41, width: 1.34, recess: 0.42 }],
  ['0152685', { anchor: -8868.14, count: 4, edge: 0, outline: 'plain', style: 'mist', trim: 0xf2efe8,
    paint: 0xc1bdb6, roof: 'hip', eave: 25.19, peak: 26.53, door: 5.45, garage: 1.68, cut: 1.37, reach: 7.72,
    enamel: 0xf4f0ea, span: 2.54, width: 1.34, recess: 0.4 }],
  ['0150267', { anchor: -8859.96, count: 4, edge: 2, outline: 'plain', style: 'stone', trim: 0xf4ede8,
    paint: 0xb7aca1, roof: 'flat', eave: 25.27, peak: 25.97, door: 5.53, garage: 1.89, cut: 1.91, reach: 7.73,
    enamel: 0xefebe3, span: 2.65, width: 1.34, recess: 0.26 }],
  ['0154606', { anchor: -8860.68, count: 4, edge: 2, outline: 'plain', style: 'lattice', trim: 0x37373e,
    paint: 0xb6c8df, roof: 'gable', eave: 25.04, peak: 26.35, door: 5.46, garage: 1.93, cut: 1.36, reach: 7.71,
    enamel: 0xe5e5e5, span: 2.55, width: 1.34, recess: 0.29 }],
  ['0152207', { anchor: -8861.44, count: 4, edge: 2, outline: 'plain', style: 'sky', trim: 0xf3f0e8,
    paint: 0x90b4de, roof: 'gable', eave: 25.01, peak: 26.45, door: 5.45, garage: 1.81, cut: 1.48, reach: 7.75,
    enamel: 0xecebe4, span: 2.52, width: 1.34, recess: 0.39 }],
  ['0152800', { anchor: -8862.26, count: 4, edge: 2, outline: 'plain', style: 'umber', trim: 0x383841,
    paint: 0xf1efec, roof: 'hip', eave: 24.99, peak: 25.84, door: 5.52, garage: 1.76, cut: 1.76, reach: 7.65,
    enamel: 0xece3cc, span: 2.46, width: 1.34, recess: 0.26 }],
  ['0152378', { anchor: -8872.13, count: 4, edge: 0, outline: 'plain', style: 'wave', trim: 0xf0eae0,
    paint: 0xd9d2be, roof: 'gable', eave: 25.02, peak: 26.27, door: 5.6, garage: 1.69, cut: 2.01, reach: 7.66,
    enamel: 0x699885, span: 2.63, width: 1.34, recess: 0.37 }],
])

// Keep the offset on the long side facing 44th. The short face on
// Noriega has the drive, and a timber deck looks over the side yard.
function corner(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean) {
  const { p } = lot
  const wall = (i: number) => new Wall(b, ...p[i], ...p[i + 1])
  const front = wall(0), first = wall(1), side = wall(3), yard = wall(4)
  const { eave, trim } = h
  shell(b, parts, p, lot.base - 1, eave, h.paint)
  const face = projection(front, parts, 2.04, 4.08, eave - 2.91, eave, h.paint)
  roomRoof(front, parts, h, 'flat')
  const y = eave - 2.96
  block(yard, parts, yard.len / 2, yard.len, 4.62, 4.65, y - 0.24, y, 0x736959)
  const deck = panel(side, side.len, side.len + 4.62, -0.03)
  for (const f of [deck, panel(yard, 0, yard.len, 4.62)]) {
    block(f, parts, f.len / 2, f.len, 0, 0.14, y, y + 1.29, 0xb1aa92)
    for (let u = 0.08; u < f.len; u += 1.64) f.ledge(iron, u, y + 0.63, 0.08, 1.43, 0.09, 0.035)
    f.ledge(iron, f.len / 2, y + 1.33, f.len, 0.05, 0.07, 0.05)
  }
  for (const x of [0.17, yard.len - 0.17])
    block(yard, parts, x, 0.18, 4.55, 0.18, lot.base - 0.45, y, trim)
  for (const [start, end] of [[-5.54, 13.96], [18.54, 22.14]])
    pickets(panel(side, start, end, 2.36), parts, near, 0x874331)
  const fence = panel(side, side.len, 22.1, 1.93)
  block(fence, parts, fence.len / 2, fence.len, 0, 0.16, lot.base - 0.45, lot.base + 1.96, 0x9b9778)
  for (const f of [front, first, side])
    f.ledge(trim, f.len / 2, eave + 0.13, f.len + 1.59, 0.16, 0.93, 0.34)
  if (!near) return
  for (const f of [face, panel(front, 4.08, front.len, 0), first, side])
    for (let i = 0; i < 11; i++) f.ledge(0x6b6e57, f.len / 2, y + i * 0.265, f.len, 0.029, 0.052, 0.026)
  for (const [f, x, span] of [[first, 1.53, 2.62], [side, 1.96, 1.64], [side, 6.77, 1.65],
    [face, 2.05, 2.94], [front, 6.53, 2.81]] as const)
    windowPane(f, x, y + 0.64, span, 1.92, span > 2 ? 3 : 2, 0.085, trim)
  for (const [f, x, span] of [[first, 2.11, 1.19], [side, 0.77, 1.54], [side, 3.79, 1.27],
    [side, 5.42, 1.48], [side, 6.95, 1.28], [front, 7.34, 1.84]] as const)
    windowPane(f, x, y - 1.51, span, 1.17, 2, 0.048, trim)
  pairDrive(front, h, h.enamel, 4)
  gate(front, h.door, 1.48, 0x625b4c, true)
  fence.ledge(0x733c35, fence.len / 2, lot.base + 1.62, fence.len, 0.67, 0.11, 0.13)
  for (const x of [14.21, 18.29]) side.ledge(0x793729, x, lot.base + 1.34, 0.16, 2.73, 0.16, 2.03)
  side.ledge(0x793729, 16.25, lot.base + 2.72, 5.13, 0.19, 0.41, 2.03)
}

// The Ortega garage has painted blue water and a yellow sky. Use a small
// original fan and spiral on the panels, without projecting a photograph.
function seascape(w: Wall, h: Home, y: number) {
  const x = h.garage, half = h.span / 2 - 0.06
  const at = (u: number, v: number) => w.pt(x + u, y + v, 0.158)
  w.face('flat', 0x3667a0, x - half, y + 0.07, 2 * half, 2.09, 0.149)
  const rim = [[half, 0.95], [half, 1.62], [half, 2.16], [0.8, 2.16], [0.39, 2.16],
    [0, 2.16], [-0.39, 2.16], [-0.8, 2.16], [-half, 2.16], [-half, 1.62], [-half, 0.95]]
  for (let i = 0; i < rim.length - 1; i++) {
    const [a, b] = rim[i], [c, d] = rim[i + 1]
    w.b.triangle('flat', i % 2 ? 0xe7ab42 : 0xffda47, at(0, 0.95), at(a, b), at(c, d))
  }
  const spiral = (t: number) => w.pt(x + 0.63 + t * 0.05 * Math.cos(t), y + 0.73 + t * 0.05 * Math.sin(t), 0.189)
  for (let i = 0; i < 35; i++) w.b.rod(0x484e90, spiral(i * 0.3), spiral((i + 1) * 0.3), 0.115)
  for (let i = 0; i < 3; i++) w.ledge(0x72a2b8, x - 0.54, y + 0.27 + i * 0.24, 1.26, 0.043, 0.027, 0.164)
}

function topiary(w: Wall, u: number, d: number, height: number) {
  const y = w.b.at(...point(w, u, d))
  for (const sign of [-1, 1]) {
    const x = u + sign * 0.58
    w.b.rod(0x594635, w.pt(u, y, d), w.pt(x, y + height * 0.65, d), 0.16)
    w.b.solid('crown', 0x374b28, ...w.pt(x, y + height * 0.76, d), 1.58, height * 0.53, 1.39)
  }
  w.ledge(0x9c4a38, u, y + 0.12, 1.44, 0.26, 0.87, d)
}

function courses(w: Wall, y: number, height: number, step: number, color: number) {
  for (let j = step; j < height; j += step)
    w.ledge(color, w.len / 2, y + j, w.len, 0.027, 0.03, 0.019)
}

function front(b: Batch, lot: Building, parts: Part[], site: Home, near: boolean) {
  const { style, eave, trim, garage, door, paint } = site
  const amber = style === 'amber', aqua = style === 'aqua', ochre = style === 'ochre'
  const rose = style === 'rose', attic = style === 'attic', cream = style === 'cream'
  const stripe = style === 'stripe', stone = style === 'stone', wave = style === 'wave'
  const sky = style === 'sky', lattice = style === 'lattice', umber = style === 'umber'
  const tile = amber || wave || ['buff', 'pale', 'brick'].includes(style) ? 0x794435 :
    style === 'tan' || style === 'mist' ? 0x817775 : 0x4c4d53
  const h = { ...site, width: attic ? 2.32 : site.width }
  const { w, l, r, main } = pairedRooms(b, lot, parts, { ...h, project: rose || ochre ? 'left' : 'right' },
    tile, paint, h.roof === 'hip' || lattice ? 'hip' : 'slope')
  const y = eave - 2.91, mid = w.len / 4
  if (ochre || rose) {
    const x = ochre ? 3.94 : 3.78
    block(w, parts, x, 0.9, 0.12, 0.97, eave - 0.19, eave + 1.39, paint)
    b.post(0x56524b, ...w.pt(x, eave + 1.39, -0.31), 0.29, 0.17)
  }
  if (attic) {
    const top = panel(w, 0.39, w.len - 0.46, -5.4)
    block(top, parts, top.len / 2, top.len, 0, 10.98, eave - 0.02, 28.75, paint)
    roomRoof(top, parts, { ...h, eave: 28.75 }, 'gable', tile, 29.86, 10.97)
    if (near) for (const x of [2.04, 4.91]) windowPane(top, x, 26.97, 1.69, 1.38, 2, 0.044, trim)
  }
  if (cream) {
    const x = w.len - 0.14
    block(w, parts, x, 0.18, h.reach, h.reach, lot.base - 0.45, lot.base + 0.64, 0xc3afa0)
  }
  if (!near) return
  const base = b.at(...point(w, garage, 0))
  if (wave || umber) {
    const color = wave ? 0x94694e : 0x966e5c
    for (const f of [panel(w, 0, door - 0.71, 0), panel(w, door + 0.71, w.len, 0)])
      f.face('flat', color, 0, base - 0.43, f.len, y - base + 0.43, 0.014)
    if (wave) {
      const side = new Wall(b, ...lot.p[1], ...lot.p[2])
      side.face('flat', color, 0, base - 0.46, side.len, y - base + 0.46, 0.019)
      for (const f of [side, l, r]) courses(f, y, eave - y, 0.23, 0xa2967d)
      for (const x of [1.69, 5.29, 8.29]) windowPane(side, x, y + 0.62, 1.46, 1.77, 2, 0.06, h.enamel)
      for (const f of [panel(w, 0, door - 0.74, 0), panel(w, door + 0.74, w.len, 0), side])
        courses(f, base, y - base, 0.13, 0x77503a)
      for (let j = 1; j < 6; j++) r.ledge(0x998d79, mid, eave + j * 0.2,
        r.len * (1 - j * 0.16), 0.03, 0.046, 0.04)
    }
  }
  if (stone) {
    const tones = [0x8c7f73, 0xcfc5bb, 0xa5988e, 0x95867a]
    const band = (f: Wall, start: number, height: number) => {
      for (let j = 0; j < height / 0.143; j++) {
        const dx = (j % 3) * 0.16
        for (let k = 0; k * 0.69 - dx < f.len; k++) {
          const u = k * 0.69 - dx, a = Math.max(0, u), z = Math.min(f.len, u + 0.69)
          f.face('flat', tones[(k * 3 + j + Math.floor(j / 3)) % 4], a, start + j * 0.143,
            z - a, 0.093, 0.022)
        }
      }
    }
    band(l, y, h.peak - 0.28 - y)
    band(r, y, h.peak - y)
    for (const f of [panel(w, 0, door - 0.74, 0), panel(w, door + 0.74, w.len, 0)]) band(f, base, y - base)
  }
  if (stripe || style === 'navy') {
    for (const f of [l, r]) f.ledge(stripe ? 0x72343b : trim, mid, y + 0.096, f.len, 0.16, 0.14, 0.06)
    if (stripe) {
      for (const f of [l, r]) f.ledge(0x72343b, mid, eave - 0.18, f.len, 0.115, 0.063, 0.04)
      r.ledge(0x72343b, mid, h.peak - 0.18, r.len, 0.115, 0.063, 0.04)
    }
  }
  const hoods = style === 'sand' || stripe || umber || style === 'tan' || style === 'navy'
  for (const face of [l, r]) {
    const right = face === r
    const span = right ? stone || style === 'mist' ? 2.31 : 1.88 : rose ? 1.24 : 1.43
    const sill = right ? y + 0.44 : y + 0.7
    if (wave) face.face('flat', h.enamel, mid - span / 2 - 0.16, sill - 0.11, span + 0.32, 2.19, 0.06)
    windowPane(face, mid, sill, span, right ? 1.91 : 1.62, rose && right ? 1 : span > 2 ? 3 : 2, 0.105, trim)
    if (right && !cream && !attic)
      face.ledge(trim, mid, sill + 0.43, span, 0.064, 0.054, 0.18)
    if (hoods) face.ledge(stripe || style === 'navy' ? 0x504855 : trim, mid, y + 2.48, span + 0.48, 0.11, 0.46, 0.19)
    if (right && (aqua || amber || sky || style === 'pale' || style === 'buff'))
      for (const x of [0.51, r.len - 0.51]) face.ledge(paint, x, y - 0.13, 0.25, 0.29, 0.45, -0.21)
  }
  if (rose) {
    // Mapillary 767681707265749: segmented pink trim and a three-part sash.
    for (const side of [-1, 1]) {
      for (let row = 0; row < 5; row++)
        l.ledge(h.enamel, mid + side * .87, y + .82 + row * .35, .39, .31, .09, .07)
      r.ledge(trim, mid + side * .48, y + 1.4, .055, 1.9, .06, .17)
    }
    l.ledge(h.enamel, mid, y + .57, 1.54, .14, .25, .09)
    r.ledge(h.enamel, mid, y + 2.42, 2.04, .09, .14, .1)
  }
  if (sky || amber || rose || umber) {
    l.ledge(amber ? trim : paint, mid, y + 0.51, 1.81, 0.18, 0.38, 0.16)
    for (const s of [-1, 0, 1]) l.ledge(amber ? trim : paint, mid + 0.68 * s, y + 0.34, 0.11, 0.26, 0.28, 0.11)
  }
  if (h.roof === 'gable') {
    for (const s of [1, -1]) b.rod(amber ? trim : ivory, r.pt(mid, h.peak, 0.1), r.pt(mid + s * mid, eave, 0.1), 0.098)
    r.ledge(amber ? trim : ivory, mid, eave, r.len, 0.1, 0.11, 0.069)
    if (!attic && !wave) for (let j = 0; j < 6; j++)
      r.ledge(amber ? trim : 0x83878a, mid, eave + 0.31 + j * 0.07, 0.28, 0.035, 0.055, 0.062)
  }
  const red = wave || umber, path = red ? 0xaa4840 : aqua ? paint : style === 'brick' ? 0xa66e61 : 0xb6ab9e
  if (style === 'brick') {
    driveway(w, w.len / 2, w.len / 2, h.reach, 0xa66e61, w.len)
    for (let i = 1; i < 14; i++) {
      const d = i * h.reach / 14
      b.rod(0x986454, w.pt(0, b.at(...point(w, 0, d)) + 0.035, d),
        w.pt(w.len, b.at(...point(w, w.len, d)) + 0.035, d), 0.019)
    }
  }
  const infill = amber || rose || sky || ochre || cream ? paint : style === 'brick' || stripe ? 0x8d8376 :
    style === 'sand' || lattice ? 0xd3cfca : h.enamel
  const lights = ['stripe', 'tan', 'pale', 'mist', 'stone', 'lattice'].includes(style)
  const floor = cream ? base : pairDrive(w, h, infill, lights ? lattice ? 3 : 2 : 0, path)
  if (cream) {
    // The garage and inset entry share one paved yard (Mapillary 1429757884039997).
    const center = (w.len - .24) / 2
    driveway(w, center, center, h.reach, 0xa9a9a6, center * 2)
    paneled(w, garage, h.span, floor, h.enamel, paint)
    windowPane(w, garage, floor + 1.34, h.span - .16, .49, 2, .134, h.enamel)
    for (const x of [.3, 3.6]) w.ledge(h.enamel, x, floor + 2.03, .13, .16, .08, .06)
  }
  if (attic) {
    fanlights(w, h, floor, 2)
    garageArch(w, door, h.width, floor, paint, 0.31)
    w.face('flat', paint, door - h.width / 2 - 0.1, floor + 2.41, h.width + 0.2, y - floor - 2.39, 0.16)
    shrub(w, 4.07, 1.27, 0.76)
  }
  if (lattice) {
    const bed = panel(w, 3.19, 4.96, 2.39)
    for (let i = 0; i < 9; i++) for (const s of [-1, 1])
      b.rod(0x69483a, bed.pt(i * 0.17 + (s < 0 ? 0.4 : 0), base, 0), bed.pt(i * 0.17 + (s > 0 ? 0.4 : 0), base + 1.03, 0), 0.052)
  }
  if (wave) seascape(w, h, floor)
  if (attic || cream) {
    const inset = panel(w, 0, w.len, -h.recess!)
    sideDoor(inset, door, 1.29, attic ? 0x696b74 : 0x57493e, cream ? h.recess! : h.reach + h.recess!)
  } else {
    pairEntry(w, h, stone || stripe || sky || wave || umber ? 'cross' :
      ['white', 'aqua', 'amber', 'buff', 'brick', 'lattice'].includes(style) ? 'round' : 'bars', path)
  }
  if (ochre || style === 'white' || style === 'mist' || stone) {
    for (const x of stone ? [7.16] : ochre ? [0.55, 3.42, 7.32] : [3.76, 6.96])
      topiary(w, x, 1.34, ochre ? 3.71 : 2.78)
  }
  if (aqua || sky || wave || umber || lattice || stripe || style === 'navy' || style === 'pale') {
    for (const s of [-1, 1]) {
      const x = door + s * 1.36
      if (aqua || sky) w.ledge(0xa54936, x, base + 0.14, 1.27, 0.29, 1.64, 0.93)
      shrub(w, x, 1.03, sky || aqua ? 0.69 : lattice || wave ? 1.94 : 1.32)
    }
  }
}

export const noriega44EastSite = (id: string) => homes.has(id) || id === '0176190'

export function noriega44East(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const site = homes.get(lot.id)
  if (lot.id === '0176190' && lot.p.length === 4 && lot.p[0][0] === -8858.61) {
    const w = new Wall(b, ...lot.p[0], ...lot.p[1])
    shell(b, parts, lot.p, lot.base - 0.47, 21.82, 0x908570)
    roomRoof(w, parts, { eave: 21.82, peak: 22.18, paint: 0x908570 }, 'gable', 0x665449, 2.08)
  } else {
    if (!site || site.count !== lot.p.length || site.anchor !== lot.p[0][0]) return
    const h = { ...site, reach: site.reach - 2.31 }
    if (h.style === 'corner') corner(b, lot, parts, h, near)
    else front(b, lot, parts, h, near)
  }
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
