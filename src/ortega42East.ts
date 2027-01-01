import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, roundel, shrub, windowPane, type Part } from './houseDetails'
import { block, gate } from './surveyDetails'
import { balcony, roomRoof } from './rowHouse'
import { fanlights, gallery, pairedRooms, pairDrive, pairEntry, yardFence, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0124163', { anchor: -8677.52, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf1efe8,
    paint: 0xd6d7d7, roof: 'slope', eave: 31.43, peak: 32.09, door: 1.56, garage: 5.68, cut: 5.32, reach: 3.32,
    enamel: 0xd9d8d1, span: 2.47, width: 1.27, recess: 0 }],
  ['0121291', { anchor: -8678.31, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xefecea,
    paint: 0xb8c4d1, roof: 'gable', eave: 31.48, peak: 32.94, door: 1.66, garage: 5.56, cut: 6.06, reach: 3.53,
    enamel: 0xcfc9c1, span: 2.56, width: 1.27, recess: 0 }],
  ['0126871', { anchor: -8678.94, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf1eadf,
    paint: 0xb8a68d, roof: 'slope', eave: 31.54, peak: 32.21, door: 1.47, garage: 5.59, cut: 5.24, reach: 3.53,
    enamel: 0xb6ab98, span: 2.53, width: 1.31, recess: 0.45 }],
  ['0093809', { anchor: -8677.52, count: 4, edge: 2, outline: 'plain', trim: 0xecebe6,
    paint: 0xd7d5c6, roof: 'slope', eave: 31.84, peak: 32.64, door: 1.76, garage: 5.63, cut: 5.67, reach: 3.79,
    enamel: 0xe4e5df, span: 2.48, width: 1.63, recess: 0 }],
  ['0113858', { anchor: -8678.48, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf4f0e2,
    paint: 0xdeddbc, roof: 'slope', eave: 31.7, peak: 32.57, door: 1.7, garage: 5.55, cut: 5.78, reach: 4.53,
    enamel: 0xe0e0d4, span: 2.51, width: 1.49, recess: 0 }],
  ['0128013', { anchor: -8693.79, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x443e3c,
    paint: 0xd2cfc3, roof: 'hip', eave: 31.71, peak: 32.79, door: 1.87, garage: 5.83, cut: 5.49, reach: 3.98,
    enamel: 0x77706a, span: 2.53, width: 1.39, recess: 0 }],
  ['0137328', { anchor: -8681.85, count: 4, edge: 1, outline: 'plain', project: 'left', trim: 0xa97c6d,
    paint: 0xc4a99a, roof: 'flat', eave: 31.71, peak: 32.17, door: 1.97, garage: 5.63, cut: 4.42, reach: 4.03,
    enamel: 0xa36d5e, span: 2.36, width: 1.78, recess: 0 }],
  ['0108199', { anchor: -8683.8, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0x393839,
    paint: 0xe0e0dc, roof: 'flat', eave: 31.49, peak: 32.21, door: 5.64, garage: 1.93, cut: 2.29, reach: 4.11,
    enamel: 0x94bfcd, span: 2.49, width: 1.29, recess: 0 }],
  ['0105040', { anchor: -8684.43, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0x657b89,
    paint: 0xa54d42, roof: 'gable', eave: 31.5, peak: 32.89, door: 5.58, garage: 1.85, cut: 2.31, reach: 4.12,
    enamel: 0x5d6873, span: 2.53, width: 1.39, recess: 0.43 }],
  ['0107973', { anchor: -8696.53, count: 8, edge: 0, outline: 'plain', project: 'right', trim: 0xe4d9d2,
    paint: 0xd6af98, roof: 'flat', eave: 31.48, peak: 32.5, door: 5.65, garage: 1.92, cut: 2.58, reach: 4.1,
    enamel: 0xb06b59, span: 2.38, width: 1.38, recess: 0 }],
  ['0103672', { anchor: -8686.21, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xd08f77,
    paint: 0xdcb4bc, roof: 'hip', eave: 31.49, peak: 32.54, door: 5.48, garage: 1.92, cut: 2.52, reach: 4.02,
    enamel: 0xc78676, span: 2.38, width: 1.43, recess: 0 }],
  ['0106488', { anchor: -8686.81, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xd6dcd7,
    paint: 0xa9b5b2, roof: 'flat', eave: 31.44, peak: 32.33, door: 5.73, garage: 1.79, cut: 2.39, reach: 4.1,
    enamel: 0xd5d8ce, span: 2.66, width: 1.41, recess: 0.56 }],
  ['0067392', { anchor: -8687.18, count: 6, edge: 4, outline: 'plain', project: 'left', trim: 0x663a42,
    paint: 0xd7d3c8, roof: 'gable', eave: 31.4, peak: 33.13, door: 1.79, garage: 5.65, cut: 4.69, reach: 3.91,
    enamel: 0x642d34, span: 2.47, width: 1.26, recess: 0 }],
  ['0129069', { anchor: -8687.9, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x41526a,
    paint: 0x548bd0, roof: 'hip', eave: 31.17, peak: 32.36, door: 1.86, garage: 5.62, cut: 4.51, reach: 3.89,
    enamel: 0xe4e7ea, span: 2.52, width: 1.32, recess: 0 }],
  ['0128172', { anchor: -8688.68, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe6e4de,
    paint: 0x9b9da4, roof: 'hip', eave: 31.01, peak: 32.08, door: 1.99, garage: 5.92, cut: 4.21, reach: 3.97,
    enamel: 0xdddedc, span: 2.47, width: 1.29, recess: 0 }],
  ['0141459', { anchor: -8690.28, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x59677a,
    paint: 0xb89985, roof: 'gable', gambrel: true, eave: 30.91, peak: 32.74, door: 5.63, garage: 1.83, cut: 1.62, reach: 4.15,
    enamel: 0xd7d9d9, span: 2.51, width: 1.47, recess: 0 }],
  ['0115723', { anchor: -8689.56, count: 10, edge: 6, end: 9, outline: 'plain', project: 'right', trim: 0xeae4ce,
    paint: 0xcfc1a5, roof: 'hip', eave: 30.86, peak: 31.77, door: 5.72, garage: 1.71, cut: 2.72, reach: 4.49,
    enamel: 0x624e40, span: 2.52, width: 1.61, recess: 0.49 }],
  ['0138111', { anchor: -8691.79, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf2eee2,
    paint: 0x958572, roof: 'hip', eave: 30.74, peak: 31.61, door: 5.6, garage: 1.89, cut: 1.64, reach: 4.03,
    enamel: 0xe5e1d9, span: 2.53, width: 1.89, recess: 0 }],
  ['0137860', { anchor: -8692.63, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xe7e5de,
    paint: 0xb4b6a9, roof: 'gable', eave: 30.72, peak: 31.52, door: 5.49, garage: 1.98, cut: 1.76, reach: 4.23,
    enamel: 0xe2dfd3, span: 2.56, width: 1.29, recess: 0 }],
  ['0141868', { anchor: -8693.47, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xebe7de,
    paint: 0xd8d3c8, roof: 'gable', eave: 30.71, peak: 31.93, door: 5.56, garage: 1.79, cut: 1.22, reach: 4.23,
    enamel: 0xbbb29c, span: 2.44, width: 1.33, recess: 0.29 }],
  ['0137335', { anchor: -8705.28, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x33323b,
    paint: 0xdad6db, roof: 'hip', eave: 30.59, peak: 31.48, door: 5.84, garage: 1.86, cut: 1.39, reach: 4.12,
    enamel: 0x663934, span: 2.59, width: 1.35, recess: 0 }],
  ['0128215', { anchor: -8680.47, count: 10, edge: 0, end: 3, outline: 'plain', project: 'left', trim: 0xc2c8cc,
    paint: 0x909db1, roof: 'gable', eave: 31.7, peak: 32.75, door: 1.73, garage: 5.52, cut: 5.53, reach: 3.63,
    enamel: 0xbfc2c2, span: 2.54, width: 1.45, recess: 0 }],
])

export const ortega42EastSite = (id: string) => homes.has(id)

const porch = '0124163', powder = '0121291', sand = '0126871', lattice = '0093809', lemon = '0113858'
const ash = '0128013', peach = '0137328', ice = '0108199', red = '0105040', coral = '0107973'
const pink = '0103672', jade = '0106488', burgundy = '0067392', blue = '0129069', gray = '0128172'
const barn = '0141459', buff = '0115723', stone = '0138111', brick = '0137860', fan = '0141868'
const pacheco = '0137335', ortega = '0128215'

// The curb inventory puts two trunks in the gate walks and one behind
// the street wall. The first two are in the planting strips in the photos.
export function keepOrtegaTree(x: number, z: number) {
  return !(x === -8699.7 && z === 3291.4 || x === -8701.3 && z === 3314.6 || x === -8699.2 && z === 3336.4)
}

function garden(w: Wall, parts: Part[], id: string, h: PairHouse, near: boolean) {
  const { door, eave, peak, reach } = h
  if (id === porch) {
    const y = w.b.at(...point(w, 0, 0))
    block(w, parts, -3.69, 7.4, 0.11, 0.16, y - 0.44, y + 1.92, 0xb6b1a6)
    if (near) for (let j = 0; j < 7; j++) {
      const x = -0.55 - j
      w.ledge(j > 2 && j < 5 ? 0x6e5646 : 0xe1d9c8, x, y + 0.99, 0.96, 1.93, 0.11, 0.15)
      w.ledge(0x827969, x, y + 1.84, 1.02, 0.16, 0.13, 0.23)
    }
  }
  if (id === barn || id === fan || id === pacheco) yardFence(w, parts, w.len - 0.1, reach, near, 0x797570, 1.04, id === pacheco ? 0.27 : 0.15)
  if ([red, pink, burgundy, blue, gray, ortega].includes(id)) {
    const x = id === ortega ? 1.12 : id === pink ? 3.81 : 3.44
    const color = id === red || id === blue || id === gray ? h.paint : 0xcfc3b6
    block(w, parts, x, 0.56, id === ortega ? -5.2 : -2.24, 0.65, eave - 0.14, peak + 0.43, color)
    if (near) w.ledge(0x77716a, x, peak + 0.44, 0.67, 0.11, 0.8, id === ortega ? -5.52 : -2.56)
  }
  if (id === red || id === jade || id === sand) {
    const x = id === sand ? 0.37 : id === red ? 3.68 : 3.9
    const v = id === red ? 1.95 : id === jade ? 2.86 : 0.72
    const y = w.b.at(...point(w, x, v))
    block(w, parts, x, 0.24, v + 0.12, 0.24, y - 0.41, y + 2.53, 0x574137)
    if (near) for (let i = 0; i < 7; i++) {
      const radius = id === jade ? 1.57 : id === red ? 1.08 : 0.74
      const lift = id === jade ? 2.74 : id === red ? 1.38 : 2.05
      w.b.solid('crown', id === jade ? 0x465340 : id === red ? 0x654538 : 0x364127,
        ...w.pt(x + Math.cos(4 * i) * radius * 0.48, y + lift + i * 0.27, v + Math.sin(4 * i) * 0.39),
        radius * 1.31, radius * 1.49, radius * 1.28)
    }
  }
  if (!near) return
  if (id === fan || id === brick || id === ice || id === blue || id === red || id === pink) {
    for (const x of [door - 1.27, door + 1.27]) {
      if (id === fan && x < door || id === brick && x < door || id === red && x < door) continue
      if (id === pink) {
        const u = x + Math.sign(x - door) * 0.19
        const base = w.b.at(...point(w, u, 0.6))
        w.ledge(h.paint, u, base + 0.09, 1.38, 0.2, 1.12, 0.6)
        for (const dx of [-0.39, 0, 0.39]) {
          w.b.post(0x594232, ...w.pt(u + dx, base + 0.17, 0.6), 0.58, 0.046)
          w.b.solid('crown', 0x354028, ...w.pt(u + dx, base + 0.85, 0.6), 0.62, 0.73, 0.78)
        }
      } else shrub(w, x, 0.52, id === fan || id === brick ? 1.64 : 0.83)
    }
  }
  if (id === red) shrub(w, 3.62, 3.31, 0.83)
  if (id === coral || id === stone || id === buff) shrub(w, 7.02, 0.94, id === coral ? 1.59 : 1.31)
  if (id === fan) for (let k = 1; k < 6; k++) shrub(w, w.len - 0.36, 0.66 + 0.58 * k, 0.86)
}

function windows(w: Wall, l: Wall, r: Wall, h: PairHouse, id: string) {
  const { eave, trim, peak } = h
  const main = h.project === 'left' ? l : r
  for (const a of [l, r]) {
    const mid = a.len / 2
    const smaller = [red, burgundy, pink, blue, ice, coral, gray].includes(id)
    const wide = a === main && !smaller || a === l && [red, pink, ice, fan, porch, coral].includes(id) || id === peach
    const width = id === pacheco && a === r ? 1.86 : id === peach && a === r ? 2.01 : wide ? 2.47 : 1.72, bottom = eave - (wide ? 2.36 : 2.18)
    const frame = [ice, burgundy, pink, ash, pacheco].includes(id) ? iron : ivory
    windowPane(a, id === pacheco && a === r ? mid + 0.54 : mid, bottom, width, wide ? 2.06 : 1.74, wide ? 3 : 2, 0.047, frame)
    if ((id === powder && a === l) || id === buff && a === l || a === main && (id === red || id === pink)) {
      for (const sign of [-1, 1]) {
        a.ledge(trim, mid + sign * 1.1, bottom + 0.86, 0.39, 1.78, 0.1, 0.08)
        for (const lift of [0.2, 1.52]) a.ledge(iron, mid + sign * 1.1, bottom + lift, 0.33, 0.038, 0.055, 0.145)
      }
    }
    if (id === porch && a === l || id === lemon && a === r || id === ortega && a === r)
      balcony(a, a.len - 0.27, eave - 2.63, trim, true)
    if (id === brick && a === l) {
      balcony(a, a.len - 0.56, eave - 2.55, ivory, false)
      a.ledge(ivory, mid, eave - 1.65, a.len - 0.56, 0.072, 0.08, 0.57)
    }
    if ((id === red || id === coral || id === brick) && wide)
      a.ledge(ivory, mid, bottom + 0.46, width, 0.081, 0.064, 0.143)
    if (id === gray && a === l) {
      a.ledge(ivory, mid, bottom - 0.087, 1.55, 0.19, 0.39, 0.22)
      for (const dx of [-0.31, 0, 0.31])
        a.b.solid('crown', 0x455433, ...a.pt(mid + dx, bottom + 0.045, 0.22), 0.37, 0.18, 0.28)
    }
    if (id === coral && a === r || id === pink && a === r) for (let i = 0; i < 5; i++) {
      const y = eave - 0.48 - i * 0.49
      for (const s of [0.41, a.len - 0.41]) a.ledge(trim, s, y, 0.81, 0.026, 0.051, 0.051)
    }
    if (id === peach || id === ice || id === jade)
      a.ledge(trim, mid, eave - 0.14, a.len - 0.23, 0.084, 0.26, 0.067)
    if ([barn, stone, red, buff, burgundy, gray, pacheco].includes(id))
      a.ledge(id === pacheco ? ivory : trim, mid, eave - 2.57, width + 0.36, 0.12, 0.25, 0.078)
  }
  if (id === porch) {
    for (const x of [0.15, l.len / 2, l.len - 0.15])
      l.ledge(ivory, x, eave - 1.33, 0.105, 2.65, 0.105, 0.55)
    l.ledge(ivory, l.len / 2, eave, l.len, 0.13, 0.71, 0.31)
  }
  if (id === peach) {
    for (const a of [l, r]) {
      a.ledge(trim, a.len / 2, eave + 0.17, a.len, 0.11, 0.18, 0.06)
      a.ledge(trim, a.len / 2, eave - 0.13, a.len - 0.61, 0.18, 0.44, 0.17)
    }
    for (const lift of [2.17, 2.74])
      r.ledge(trim, r.len / 2, eave - lift, r.len - 0.26, 0.16, 0.33, 0.14)
  }
  if (id === ice) r.ledge(0x87888b, r.len / 2, eave - 2.86, r.len, 0.07, 0.2, 0.07)
  if (id === coral) for (const x of [0.73, r.len - 0.73])
    r.ledge(h.paint, x, eave - 0.92, 0.16, 4.03, 0.22, 0.08)
  if (id === lattice) {
    gallery(w, eave)
    for (let j = 0; j < 3; j++) for (const sign of [-1, 1]) for (let k = 0; k < 3; k++) {
      const x = [0.34, w.len / 2, w.len - 0.34][j]
      w.b.rod(ivory, w.pt(x + sign * 0.26, eave - k * 0.91 - 0.14, 0.87),
        w.pt(x - sign * 0.26, eave - k * 0.91 - 1.01, 0.87), 0.054)
    }
  }
  if (id === fan) for (const s of [0, 1]) {
    for (const d of [0.09, 0.33]) {
      const y = eave + d, x = r.len * s
      w.b.rod(0xa59787, r.pt(x, y, 0.14), r.pt(r.len / 2, peak - 0.11 + d - 0.33, 0.14), 0.046)
    }
  }
  if (id === brick) {
    for (const x of [0.14, r.len - 0.14]) {
      r.ledge(0xd4cfc1, x, eave + 0.14, 0.32, 1.05, 0.24, 0.06)
      for (const rise of [0.03, 0.24])
        w.b.rod(ivory, r.pt(x, eave + rise, 0.16), r.pt(r.len / 2, peak - 0.29 + rise, 0.16), 0.082)
    }
  }
  if (id === barn) for (let k = 0; k < 4; k++) r.ledge(trim, r.len / 2, eave + 0.41 + k * 0.09, 0.36, 0.062, 0.08, 0.12)
  if (id === pacheco) roundel(r, 0.61, eave - 1.12, 0.25, 20, 0.104)
  if (id === barn || id === red) w.ledge(trim, w.len / 2, eave - 2.86, w.len, 0.11, 0.19, 0.079)
}

function openings(w: Wall, h: PairHouse, id: string) {
  const { door, garage, enamel, paint, reach, span } = h
  const path = id === brick ? 0xa45b53 : id === buff ? 0xb06c58 : 0xbfb3a2
  const glass = [ash, coral, ice, peach, pacheco].includes(id) ? 3 : [lattice, lemon, blue, gray, barn].includes(id) ? 2 : id === fan ? 4 : 0
  const face = id === red || id === blue || id === pink ? paint :
    [stone, peach, ortega, ash, brick].includes(id) ? 0xb6a99b : id === burgundy || id === pacheco ? 0xd9d2c5 : enamel
  if (id === brick) {
    const y = w.b.at(...point(w, 3.8, 0))
    w.face('flat', 0x863637, 0, y - 0.24, w.len, h.eave - y - 2.55, 0.014)
    for (let i = 0; i < 23; i++) for (const [x, width] of [[0.3, 0.6], [3.99, 1.42], [6.92, 1.39]])
      w.ledge(0x5e2c2a, x, y + i * 0.12, width, 0.014, 0.02, 0.031)
    w.ledge(0x954544, w.len / 2, y - 0.005, w.len - 0.12, 0.047, reach, reach / 2)
  }
  const floor = pairDrive(w, h, face, glass, path, id === pink ? 3 : 2)
  const kind = [porch, ash, peach, ice, pink, stone, brick, blue].includes(id) ? 'cross' :
    [lemon, lattice, gray, red, burgundy, barn, buff, fan, pacheco].includes(id) ? 'round' : 'bars'
  const entry = pairEntry(w, h, kind, path)
  if (id === red || id === buff) {
    w.face('flat', id === red ? 0x492526 : 0x1c1b1c, door - h.width / 2, entry, h.width, 1.98, 0.02 - (h.recess ?? 0))
    if (id === buff) w.face('flat', 0x25282c, garage - span / 2, floor, span, 2.28, 0.16)
  }
  // The three fanlights in 457012222263107 are glazed semicircles.
  if (id === pink) fanlights(w, h, floor, 3)
  if (id === burgundy || id === stone) for (const sign of [-1, 1])
    windowPane(w, door + sign * 1.15, entry + 0.39, 0.63, 1.54, 1, 0.06, h.trim)
  if (id === barn) w.ledge(h.trim, door, entry + 2.49, 1.92, 0.11, 0.18, 0.08)
  if (id === gray) {
    // 520396362300189 shows a warm tiled base flanking the gate.
    for (const side of [-1, 1]) {
      const u = door + side * 1.34
      for (let j = -1; j <= 1; j++)
        w.ledge(j ? 0xb77b60 : 0xab715a, u + j * 0.43, entry + 0.19, 0.418, 0.56, 0.07, 0.04)
      w.ledge(iron, door + side * 0.92, entry + 1.89, 0.16, 0.21, 0.12, 0.1)
    }
    windowPane(w, 0.65, entry + 0.57, 0.64, 1.48, 1, 0.06, h.trim)
    for (let j = 0; j < 4; j++) w.b.solid('crown', 0x475133,
      ...w.pt(0.54, entry + 0.58 + j * 0.63, 0.76), 0.89 - j * 0.11, 1.24, 0.79)
  }
  if (id === stone) for (const s of [-1, 1]) w.ledge(ivory, garage + s * 0.64, floor + 1.11, 0.079, 2.18, 0.05, 0.146)
  if (id === lattice || id === lemon) for (const x of [0.17, w.len - 0.17])
    w.ledge(0x934e41, x, floor - 0.024, 0.22, 0.24, reach, reach / 2)
}

function endWall(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean) {
  const north = lot.id === ortega
  const { p } = lot, w = north ? new Wall(b, ...p[3], ...p[4]) : new Wall(b, ...p[1], ...p[2])
  if (north) {
    const side = panel(w, 0, 2.83, 0)
    roomRoof(side, parts, h, 'gable', 0x745343, h.peak, 3.82)
    if (!near) return
    const y = b.at(...point(w, 8.86, 0))
    gate(w, 8.86, 1.23, 0x586174, true)
    w.ledge(h.trim, 8.86, y + 2.48, 1.69, 0.127, 0.53, 0.24)
    windowPane(w, 2.09, h.eave - 2.69, 2.15, 1.99, 3, 0.07)
    windowPane(w, 12.15, h.eave - 2.35, 1.13, 1.38, 2, 0.07, iron)
    roundel(w, 6.53, h.eave - 1.43, 0.24, 18, 0.09)
    windowPane(w, 7.06, y + 0.89, 0.71, 1.07, 1, 0.06)
    windowPane(w, 12.04, y + 0.87, 2.13, 1.18, 3, 0.06)
    for (let i = 0; i < 8; i++) shrub(w, 0.68 + i * 0.74, 0.53, 1.33 + 2.07 * Math.sin(i * 0.45))
    for (let i = 0; i < 8; i++) b.solid('crown', 0x993c51,
      ...w.pt(1.07 + i * 0.54, y + 1.11 + Math.sin(i * 1.42), 1.04), 0.44, 0.41, 0.42)
  } else if (near) {
    for (const x of [4.28, 8.76]) windowPane(w, x, h.eave - 2.16, 1.32, 1.67, 2, 0.047)
  }
}

export function ortega42East(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const tile = [porch, barn, ortega, gray].includes(id) ? 0x876455 : id === burgundy ? 0x403637 :
    [lattice, buff, powder].includes(id) ? 0x413f46 : 0x635e5c
  const cover = id === lattice ? 0.91 : h.roof === 'slope' ? 0.61 : 0
  const { w, l, r } = pairedRooms(b, lot, parts, h, tile, h.paint, 'slope', cover)
  if (id === burgundy) b.triangle('flat', tile, l.pt(0, h.eave, 0.025),
    l.pt(l.len / 2, h.peak, 0.025), l.pt(l.len, h.eave, 0.025))
  garden(w, parts, id, h, near)
  if (id === ortega || id === pacheco) endWall(b, lot, parts, h, near)
  if (near) {
    windows(w, l, r, h, id)
    openings(w, h, id)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
