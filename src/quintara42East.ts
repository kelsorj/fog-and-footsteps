import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, shrub, windowPane, type Part } from './houseDetails'
import { block, gate } from './surveyDetails'
import { balcony } from './rowHouse'
import { gallery, meshFence, pairedRooms, pairDrive, pairEntry, yardFence, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0119104', { anchor: -8731.11, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x3f3331,
    paint: 0xe8e6df, roof: 'hip', eave: 32.18, peak: 33.2, door: 1.76, garage: 5.73, cut: 5.82, reach: 3.65,
    enamel: 0x804436, span: 2.54, width: 1.46, recess: 0 }],
  ['0118259', { anchor: -8732.08, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xf8f5ea,
    paint: 0xddb3bc, roof: 'gable', eave: 32.24, peak: 34, door: 1.98, garage: 5.63, cut: 5.53, reach: 3.51,
    enamel: 0xd8b7bf, span: 2.48, width: 1.37, recess: 0 }],
  ['0120242', { anchor: -8732.64, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf8f8f6,
    paint: 0xefece0, roof: 'flat', eave: 32.27, peak: 32.69, door: 1.84, garage: 5.56, cut: 4.81, reach: 3.8,
    enamel: 0x797d87, span: 2.5, width: 1.49, recess: 0 }],
  ['0117770', { anchor: -8733.17, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf8f8f6,
    paint: 0xf4edd9, roof: 'hip', eave: 32.24, peak: 33.5, door: 1.74, garage: 5.6, cut: 5.5, reach: 3.91,
    enamel: 0xf0efeb, span: 2.46, width: 1.72, recess: 0 }],
  ['0111299', { anchor: -8734.23, count: 4, edge: 0, outline: 'plain', trim: 0xf8f7f1,
    paint: 0xc4bfa6, roof: 'slope', eave: 32.33, peak: 32.99, door: 1.73, garage: 5.54, cut: 4.65, reach: 3.79,
    enamel: 0x732735, span: 2.49, width: 1.45, recess: .36 }],
  ['0115203', { anchor: -8735.06, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf8f5f0,
    paint: 0xf4efe5, roof: 'gable', eave: 32.42, peak: 33.81, door: 1.88, garage: 5.68, cut: 4.9, reach: 3.8,
    enamel: 0xeeece5, span: 2.41, width: 1.24, recess: 0 }],
  ['0120857', { anchor: -8735.6, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf7f6f1,
    paint: 0xe9e2d7, roof: 'hip', eave: 32.51, peak: 33.6, door: 1.91, garage: 5.74, cut: 5.41, reach: 3.85,
    enamel: 0xf8f7f3, span: 2.44, width: 1.58, recess: 0 }],
  ['0122571', { anchor: -8736.38, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xb5b0ab,
    paint: 0xc4beb6, roof: 'gable', eave: 32.63, peak: 33.95, door: 1.86, garage: 5.29, cut: 5.55, reach: 3.95,
    enamel: 0xe9e8e4, span: 2.42, width: 1.36, recess: 0 }],
  ['0115157', { anchor: -8737.32, count: 4, edge: 0, outline: 'plain', trim: 0xf4eee1,
    paint: 0xe1bd80, roof: 'flat', eave: 32.66, peak: 33.16, door: 1.86, garage: 5.62, cut: 4.69, reach: 3.81,
    enamel: 0xb08a5f, span: 2.48, width: 1.28, recess: 0 }],
  ['0117385', { anchor: -8738.26, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x82222d,
    paint: 0xc8bba4, roof: 'gable', eave: 32.8, peak: 34.53, door: 1.71, garage: 5.51, cut: 4.79, reach: 3.76,
    enamel: 0x842935, span: 2.44, width: 1.43, recess: 0 }],
  ['0119625', { anchor: -8738.54, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xe8deca,
    paint: 0xa68a77, roof: 'hip', eave: 32.79, peak: 33.8, door: 1.92, garage: 5.64, cut: 4.92, reach: 4.05,
    enamel: 0xe7ddc9, span: 2.26, width: 1.43, recess: 0 }],
  ['0112515', { anchor: -8739.67, count: 4, edge: 0, outline: 'plain', trim: 0xf6f6f1,
    paint: 0xb3aea7, roof: 'slope', eave: 32.78, peak: 33.33, door: 1.74, garage: 5.39, cut: 4.76, reach: 3.93,
    enamel: 0xe3e1d9, span: 2.36, width: 1.38, recess: 0 }],
  ['0120984', { anchor: -8740.24, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf5f4f2,
    paint: 0xacacb6, roof: 'hip', eave: 32.89, peak: 33.9, door: 1.82, garage: 5.49, cut: 5.62, reach: 3.91,
    enamel: 0xe7e7e9, span: 2.49, width: 1.46, recess: 0 }],
  ['0119529', { anchor: -8741.37, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf6f5ec,
    paint: 0xedeeea, roof: 'gable', eave: 32.95, peak: 33.94, door: 1.81, garage: 5.67, cut: 4.81, reach: 3.78,
    enamel: 0xf7f6f0, span: 2.44, width: 1.41, recess: 0 }],
  ['0115431', { anchor: -8741.83, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x332922,
    paint: 0xeee1bc, roof: 'hip', eave: 33.05, peak: 34.1, door: 1.88, garage: 5.74, cut: 5.3, reach: 3.87,
    enamel: 0xb5895a, span: 2.42, width: 1.4, recess: 0 }],
  ['0049855', { anchor: -8742.97, count: 12, edge: 0, outline: 'plain', project: 'left', trim: 0x6d2a30,
    paint: 0x81675d, roof: 'gable', eave: 33.1, peak: 34.23, door: 1.85, garage: 5.32, cut: 4.71, reach: 3.8,
    enamel: 0x75212c, span: 2.41, width: 1.4, recess: 0 }],
  ['0123135', { anchor: -8743.78, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xf3f2f0,
    paint: 0x969189, roof: 'gable', eave: 33.19, peak: 34.9, door: 1.91, garage: 5.5, cut: 5.18, reach: 3.85,
    enamel: 0xe7e9e8, span: 2.4, width: 1.23, recess: 0 }],
  ['0108566', { anchor: -8744.45, count: 4, edge: 0, outline: 'plain', trim: 0xedc1a7,
    paint: 0xd5ae94, roof: 'slope', eave: 33.26, peak: 33.99, door: 1.87, garage: 5.67, cut: 5.4, reach: 3.83,
    enamel: 0xba8c70, span: 2.46, width: 1.39, recess: 0 }],
  ['0118490', { anchor: -8744.93, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xe3dcd1,
    paint: 0xe8d1cd, roof: 'hip', eave: 33.45, peak: 34.4, door: 1.87, garage: 5.77, cut: 5.36, reach: 3.91,
    enamel: 0xc6a99d, span: 2.53, width: 1.68, recess: 0 }],
  ['0091354', { anchor: -8745.96, count: 8, edge: 0, outline: 'plain', project: 'right', trim: 0xf3efea,
    paint: 0xada6a6, roof: 'flat', eave: 33.51, peak: 34.14, door: 1.72, garage: 5.45, cut: 4.71, reach: 3.96,
    enamel: 0xc3bbb9, span: 2.39, width: 1.39, recess: .41 }],
  ['0113060', { anchor: -8746.9, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x263045,
    paint: 0xdfc797, roof: 'hip', eave: 33.68, peak: 34.6, door: 1.84, garage: 5.86, cut: 5.01, reach: 3.64,
    enamel: 0x5678a0, span: 2.48, width: 1.45, recess: 0 }],
  ['0121909', { anchor: -8747.91, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x777a65,
    paint: 0xb0ad94, roof: 'gable', eave: 34.02, peak: 35.35, door: 1.83, garage: 5.62, cut: 4.43, reach: 3.61,
    enamel: 0xeeebe6, span: 2.4, width: 1.42, recess: 0 }],
  ['0121574', { anchor: -8748.6, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x393e43,
    paint: 0xf1f1ed, roof: 'hip', eave: 34.24, peak: 35.3, door: 6.29, garage: 1.94, cut: 1.04, reach: 3.73,
    enamel: 0x3a4147, span: 2.45, width: 1.64, recess: 0 }],
  ['0105101', { anchor: -8717.39, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf3f3ee,
    paint: 0xdbd8bf, roof: 'flat', eave: 32.18, peak: 32.51, door: 8.74, garage: 5.82, cut: 5.47, reach: 3.18,
    enamel: 0xd6d2bd, span: 2.69, width: 1.43, recess: 0 }],
])

export const quintara42EastSite = (id: string) => homes.has(id)

const red = '0119104', pink = '0118259', siding = '0120242', lemon = '0117770', plum = '0111299'
const navy = '0115203', cream = '0120857', weathered = '0122571', ochre = '0115157', scarlet = '0117385'
const cocoa = '0119625', silver = '0112515', brick = '0120984', white = '0119529', straw = '0115431'
const brown = '0049855', shingle = '0123135', peach = '0108566', blush = '0118490', gray = '0091354'
const blue = '0113060', olive = '0121909', rivera = '0121574', quintara = '0105101'

function front(w: Wall, l: Wall, r: Wall, h: PairHouse, id: string) {
  const { eave, trim } = h, y = eave - 2.41
  const porch = [plum, silver, peach].includes(id)
  const narrowRight = id === rivera
  const a = narrowRight ? 2.13 : porch ? 1.95 : id === navy ? 1.18 : 1.42
  const c = narrowRight ? 1.39 : id === gray ? 1.72 : 2.05
  windowPane(l, l.len / 2, y, a, 1.78, 2, 0.061, trim)
  windowPane(r, r.len / 2, y, c, 1.91, 2, 0.061, trim)
  if (porch) {
    gallery(w, eave, trim)
    const cross = (u: number, dx: number, dy: number, bottom: number) => {
      for (const side of [0, 1])
        w.b.rod(trim, w.pt(u, bottom + side * dy, 0.86), w.pt(u + dx, bottom + (1 - side) * dy, 0.86), 0.063)
    }
    for (let j = 0; j < 6; j++) cross(j * w.len / 6, w.len / 6, 0.82, eave - 2.72)
    for (const x of [0.2, w.len / 2, w.len - 0.2])
      for (let j = 0; j < 2; j++) cross(x - 0.19, 0.38, 1.37, eave - 2.77 + j * 1.37)
  }
  if ([siding, pink, lemon, navy, ochre, scarlet, cocoa, blush, gray, olive].includes(id)) {
    const wide = id === ochre || id === gray
    const rail = id === siding || id === gray || id === blush ? 0x605e59 : trim
    balcony(r, wide ? r.len - 0.03 : c + 0.3, y - 0.19, rail, [pink, lemon, navy, ochre, cocoa].includes(id))
  }
  if ([siding, navy, shingle, brown, rivera].includes(id)) for (const face of [l, r]) {
    const dark = id === shingle || id === brown
    for (let i = 0; i < 14; i++) face.ledge(dark ? 0x635b51 : 0xc8c5bc, face.len / 2,
      eave - 0.16 - i * 0.2, face.len, 0.033, 0.036, 0.02)
  }
  if (id === shingle) for (const face of [l, r]) {
    for (let i = 0; i < 14; i++) {
      const span = face.len / 9
      for (let j = 0; j < 9; j++) {
        const color = [0x7b7771, 0xaea8a0, 0x8e887e, 0x9e998e][(j + i * i + i * j) % 4]
        face.ledge(color, (j + 0.5) * span, eave - 0.072 - i * 0.2, span - 0.008, 0.156, 0.042, 0.027)
      }
    }
  }
  if (id === silver) for (const face of [l, r]) for (let i = 0; i < 2; i++) {
    const x = face.len / 2 + (i - 0.5) * 0.92
    for (let j = 0; j < 10; j++) face.ledge(0xe3e1d7, x, y + 0.19 + 0.15 * j, 0.82, 0.058, 0.049, 0.16)
  }
  if ([pink, navy, plum, cocoa, silver, straw, scarlet, brown, olive].includes(id)) {
    const shutter = id === navy ? 0x334268 : id === plum ? 0x682330 : id === straw ? 0xb88b56 : trim
    for (const face of (porch || id === brown) ? [l, r] : [l])
      for (const sign of [-1, 1]) for (let j = 0; j < 10; j++)
        face.ledge(shutter, face.len / 2 + sign * ((face === l ? a : c) / 2 + 0.32),
          y + 0.1 + j * 0.178, 0.51, 0.166, 0.108, 0.074)
  }
  if ([pink, scarlet, shingle, brown].includes(id))
    for (let j = 0; j < 6; j++) l.ledge(iron, l.len / 2, eave + 0.2 + j * 0.077, 0.32, 0.046, 0.09, 0.065)
  if (id === cream || id === straw || id === rivera) {
    const face = id === rivera ? l : r
    const pt = (i: number) => face.pt(face.len / 2 + Math.cos(i * Math.PI / 16) * 1.51,
      eave + Math.sin(i * Math.PI / 16) * 0.56, 0.081)
    for (let i = 0; i < 16; i++) {
      w.b.triangle('flat', h.paint, face.pt(face.len / 2, eave - 0.03, 0.081), pt(i), pt(i + 1))
      w.b.rod(trim, pt(i), pt(i + 1), 0.048)
    }
  }
  if (id === gray || id === ochre) for (const face of [l, r])
    face.ledge(id === gray ? ivory : 0xab7755, face.len / 2, eave - 0.31, face.len - 0.29, 0.14, 0.46, 0.18)
}

function lower(w: Wall, h: PairHouse, id: string) {
  const twoTone = [red, scarlet, straw, peach, blush, blue, rivera, quintara].includes(id)
  const infill = id === cocoa ? 0x926e5c : twoTone ? 0xe6e1d6 : h.enamel
  const y = pairDrive(w, h, infill, [siding, plum].includes(id) ? 0 : id === navy || id === cocoa ? 4 : 3)
  if (id === rivera || id === quintara) {
    windowPane(w, id === rivera ? 5.61 : 2.1, y + 1.08, 1.43, 0.96, 2, 0.065, h.trim)
    return
  }
  const style = [gray, plum, scarlet, siding].includes(id) ? 'bars' : id === lemon ? 'cross' : 'round'
  pairEntry(w, h, style, id === red || id === cream ? 0xba8977 : 0xbdb19f, id === brick ? 0x8c4437 : h.paint)
  if (id === brick || id === shingle) {
    const { door, garage, width, span } = h
    const course = id === brick ? 0x92483e : 0x726d65
    for (let j = 0; j < 4; j++)
      w.ledge(course, garage, y + 2.38 + j * 0.132, span, 0.121, 0.046, 0.026)
    for (let j = 0; j < 2; j++)
      w.ledge(course, door, y + 2.63 + j * 0.132, width, 0.121, 0.046, 0.026)
    for (const [a, c] of [[0, door - width / 2], [door + width / 2, garage - span / 2], [garage + span / 2, w.len]])
      for (let j = 0; j < 22; j++)
        w.ledge(id === brick ? course : j % 2 ? 0x827d73 : course, (a + c) / 2, y + 0.132 * j, c - a, 0.122, 0.042, 0.023)
  }
}

function garden(w: Wall, h: PairHouse, parts: Part[], near: boolean, id: string) {
  const { reach } = h
  if ([red, cream, ochre, brown].includes(id)) for (const x of [0.12, w.len - 0.12]) {
    const y = w.b.at(...point(w, x, reach))
    const color = id === red ? 0x984b3e : id === ochre ? 0xc88d6c : id === brown ? 0x91604d : ivory
    const height = id === brown ? 0.24 : id === cream ? 0.49 : 0.77
    block(w, parts, x, 0.24, reach, reach, y - 0.39, y + height, color, 0x974938)
  }
  if (id === weathered || id === siding) for (const x of id === siding ? [0.53] : [0.66, 3.14]) {
    const d = id === siding ? 1.45 : 2.41, y = w.b.at(...point(w, x, d))
    block(w, parts, x, 0.18, d + 0.09, 0.18, y - 0.32, y + 2.15, 0x674d3a)
    if (near) for (let j = -1; j <= 1; j++) w.b.solid('crown', id === siding ? 0x233821 : 0x413d2f,
      ...w.pt(x + j * 0.44, y + 2.21 - Math.abs(j) * 0.31, d), 1.49, 1.62, 1.48)
  }
  if (!near) return
  if (id === rivera) for (let j = 0; j < 7; j++)
    w.b.solid('crown', j % 2 ? 0x683028 : 0x4a4122, ...w.pt(0.22 + Math.sin(j * 2.4) * 0.14,
      h.eave - 5.44 + j * 0.48, 0.45), 0.82, 0.86, 0.7)
  if (id === navy) for (const x of [0.59, 3.41]) w.ledge(0x58723c, x, w.b.at(...point(w, x, 2)) + 0.026, 1.12, 0.059, reach, reach / 2)
  if ([red, pink, siding, lemon, plum, ochre, silver, brown, shingle, blush, gray, olive].includes(id)) {
    for (const x of [0.54, 3.28]) if (x > 1 || id !== siding)
      shrub(w, x, id === blush ? 2.87 : 0.92, id === pink || id === gray ? 1.93 : id === silver ? 1.16 : 0.81)
  }
}

// Both corners have a low front window instead of an entry on 42nd.
// The side gates are estimates until there is an unobstructed cross view.
function corner(w: Wall, lot: Building, parts: Part[], h: PairHouse, near: boolean) {
  const side = new Wall(w.b, ...lot.p[1], ...lot.p[2])
  const north = lot.id === quintara
  if (north) {
    for (const x of [0.09, 4.01]) yardFence(w, parts, x, h.reach, near, 0x75726b)
    meshFence(panel(w, 0, 4.01, h.reach), parts, near, 0x75726b)
  } else {
    const y = w.b.at(...point(w, 5.9, h.reach))
    block(w, parts, 5.69, 3.61, h.reach, 0.22, y - 0.47, y + 0.69, 0x97483e)
    block(w, parts, w.len - 0.11, 0.22, h.reach, h.reach, y - 0.47, y + 1.33, 0x794839)
  }
  if (!near) return
  gate(side, h.door, h.width, iron, true)
  for (const x of north ? [1.9, 5.2, 8.74, 12.6] : [1.83, 4.2, 9.7, 12.3])
    windowPane(side, x, h.eave - 2.41, 1.19, 1.81, 2, 0.072, h.trim)
  for (const x of [2.19, 11.86]) windowPane(side, x, h.eave - 4.92, 1.33, 1.05, 2, 0.064)
}

export function quintara42East(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const porch = [plum, silver, peach].includes(id)
  const tile = [red, plum, cream, brick, straw, brown].includes(id) ? 0x393b41 :
    id === lemon ? 0x894337 : [shingle, white, pink].includes(id) ? 0x655f56 : 0x795446
  const { w, l, r } = pairedRooms(b, lot, parts, h, tile, h.paint,
    [lemon, cocoa, blush].includes(id) ? 'hip' : 'slope', porch ? 0.94 : 0)
  if (id === rivera || id === quintara) corner(w, lot, parts, h, near)
  garden(w, h, parts, near, id)
  if (near) {
    front(w, l, r, h, id)
    lower(w, h, id)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
