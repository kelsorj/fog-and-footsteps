import { type Batch, type Building, Wall } from './geometry'
import { arch, iron, ivory, panel, point, railing, roundel, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import { block } from './surveyDetails'
import { balcony, garageArch, roomRoof } from './rowHouse'
import { pickets } from './escondido'
import { entry } from './judahShops'
import { driveway } from './forestView'
import { fanlights, gallery, pairedCap, pairedRooms, pairDrive, pairEntry, quoins, shutters, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0141875', { anchor: -8789.81, count: 4, edge: 3, outline: 'plain', project: 'right', trim: 0xf4ede3,
    paint: 0xe5d6b0, roof: 'hip', eave: 28, peak: 28.98, door: 5.4, garage: 2.14, cut: 2.48, reach: 10.36,
    enamel: 0xf4f0e4, span: 2.58, width: 1.53, recess: 0.52 }],
  ['0074221', { anchor: -8791.6, count: 8, edge: 0, outline: 'plain', trim: 0xecebe4,
    paint: 0x85827d, roof: 'flat', eave: 28.09, peak: 28.74, door: 1.86, garage: 5.79, cut: 5.47, reach: 10.42,
    enamel: 0xeee8e2, span: 2.6, width: 1.96, recess: 0.25 }],
  ['0095967', { anchor: -8803.19, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xeeeadd,
    paint: 0xccd0bf, roof: 'gable', eave: 28.2, peak: 29.68, door: 5.46, garage: 1.89, cut: 2.45, reach: 10.35,
    enamel: 0xbbbeb0, span: 2.58, width: 1.49, recess: 0.34 }],
  ['0144396', { anchor: -8793.1, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x383334,
    paint: 0xe1d2b5, roof: 'hip', eave: 28.31, peak: 29.54, door: 2.05, garage: 5.86, cut: 5.61, reach: 10.48,
    enamel: 0xe2d6b8, span: 2.64, width: 1.47, recess: 0.37 }],
  ['0105955', { anchor: -8794.06, count: 8, edge: 0, outline: 'plain', trim: 0xf3eee5,
    paint: 0xb0aca5, roof: 'slope', eave: 28.4, peak: 29.41, door: 1.83, garage: 5.49, cut: 6.57, reach: 10.37,
    enamel: 0xe0ddd3, span: 2.53, width: 1.41, recess: 0.46 }],
  ['0073760', { anchor: -8796.97, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xeae8e2,
    paint: 0xd8d6c8, roof: 'gable', eave: 28.63, peak: 30.2, door: 1.98, garage: 5.86, cut: 5.61, reach: 12.56,
    enamel: 0xeeeae0, span: 2.58, width: 1.48, recess: 0.46 }],
  ['0132556', { anchor: -8797.68, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xf3eee0,
    paint: 0xe7dbbb, roof: 'hip', eave: 28.72, peak: 30.19, door: 2.03, garage: 5.45, cut: 5.53, reach: 12.57,
    enamel: 0xeeeae7, span: 2.58, width: 1.47, recess: 0.67 }],
  ['0100023', { anchor: -8796.28, count: 8, edge: 0, outline: 'plain', trim: 0xf1ede3,
    paint: 0xb39b89, roof: 'slope', eave: 28.78, peak: 30.1, door: 2.03, garage: 5.79, cut: 6.33, reach: 10.34,
    enamel: 0xede8de, span: 2.58, width: 1.44, recess: 0.59 }],
  ['0142143', { anchor: -8807.97, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf7f2ec,
    paint: 0xebd39f, roof: 'flat', eave: 28.96, peak: 29.63, door: 5.33, garage: 1.93, cut: 2.93, reach: 10.5,
    enamel: 0xa2aeb2, span: 2.56, width: 1.5, recess: 0.41 }],
  ['0078949', { anchor: -8797.76, count: 12, edge: 0, outline: 'plain', project: 'left', trim: 0xf4efea,
    paint: 0xb8aa8d, roof: 'gable', eave: 29, peak: 30.36, door: 1.94, garage: 5.83, cut: 6.33, reach: 10.39,
    enamel: 0xa99a7d, span: 2.54, width: 1.46, recess: 0.28 }],
  ['0126910', { anchor: -8809.57, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xf2eee7,
    paint: 0xc2d1bc, roof: 'hip', eave: 29.15, peak: 30.52, door: 5.45, garage: 1.92, cut: 2.34, reach: 10.46,
    enamel: 0xbdc7b6, span: 2.57, width: 1.52, recess: 0.36 }],
  ['0114903', { anchor: -8799.3, count: 10, edge: 0, outline: 'plain', project: 'left', trim: 0x683139,
    paint: 0xe2d9c8, roof: 'flat', eave: 29.13, peak: 30.02, door: 2.04, garage: 5.84, cut: 5.68, reach: 10.4,
    enamel: 0x682a2e, span: 2.56, width: 1.51, recess: 0.44 }],
  ['0082964', { anchor: -8812.96, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0x363940,
    paint: 0x909aab, roof: 'hip', eave: 29.24, peak: 30.27, door: 5.73, garage: 1.94, cut: 2.25, reach: 10.2,
    enamel: 0x687a89, span: 2.58, width: 1.62, recess: 0.31 }],
  ['0125176', { anchor: -8800.86, count: 8, edge: 0, outline: 'plain', project: 'right', trim: 0xeae3da,
    paint: 0xd6c8c2, roof: 'gable', eave: 29.25, peak: 31.31, door: 5.82, garage: 2.06, cut: 2.63, reach: 10.17,
    enamel: 0x95887c, span: 2.51, width: 1.48, recess: 0.54 }],
  ['0128304', { anchor: -8814.49, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x34302d,
    paint: 0xe9e3d6, roof: 'slope', eave: 29.31, peak: 30.48, door: 5.16, garage: 1.84, cut: 2.28, reach: 10.39,
    enamel: 0xddd3c1, span: 2.46, width: 1.81, recess: 0.4 }],
  ['0093434', { anchor: -8802.31, count: 12, edge: 0, outline: 'plain', project: 'left', trim: 0x39312f,
    paint: 0xad8866, roof: 'hip', eave: 29.28, peak: 30.43, door: 5.23, garage: 1.86, cut: 2.1, reach: 10.2,
    enamel: 0x242124, span: 2.47, width: 1.68, recess: 0.47 }],
  ['0060955', { anchor: -8821.28, count: 6, edge: 4, outline: 'plain', trim: 0xe9e9e2,
    paint: 0x596f93, roof: 'slope', eave: 29.23, peak: 30.31, door: 5.73, garage: 2.16, cut: 2.68, reach: 10.23,
    enamel: 0xeae5dd, span: 2.61, width: 1.54, recess: 0.32 }],
  ['0138358', { anchor: -8803.99, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0xe7e4d8,
    paint: 0xa29e7d, roof: 'hip', eave: 29.16, peak: 30.66, door: 5.55, garage: 1.96, cut: 2.02, reach: 10.4,
    enamel: 0xaba282, span: 2.52, width: 1.54, recess: 0.37 }],
  ['0125411', { anchor: -8805.41, count: 6, edge: 2, outline: 'plain', project: 'left', trim: 0xe6ebeb,
    paint: 0xf2eddd, roof: 'slope', eave: 29.17, peak: 30.17, door: 1.93, garage: 5.65, cut: 5.53, reach: 10.12,
    enamel: 0xf1eee4, span: 2.58, width: 1.46, recess: 0.56 }],
  ['0142551', { anchor: -8805.41, count: 4, edge: 3, outline: 'plain', project: 'right', trim: 0xebe9e3,
    paint: 0x849065, roof: 'hip', eave: 29.17, peak: 30.57, door: 5.12, garage: 1.72, cut: 2.11, reach: 10.13,
    enamel: 0xd2d5bc, span: 2.54, width: 1.87, recess: 0.45 }],
])

const butter = '0141875', slate = '0074221', mint = '0095967', buff = '0144396'
const porch = '0105955', raised = '0073760', sand = '0132556', rose = '0100023'
const yellow = '0142143', taupe = '0078949', pale = '0126910', red = '0114903'
const gray = '0082964', mauve = '0125176', ivoryArch = '0128304', brown = '0093434'
const navy = '0060955', olive = '0138358', gold = '0125411', ortega = '0142551'
const chapel = '0011965'

export const noriega43WestSite = (id: string) => homes.has(id) || id === chapel

function gardenFence(w: Wall, parts: Part[], near: boolean) {
  const wood = 0x816851
  const y = w.b.at(...point(w, w.len / 2, 0))
  parts.push(volume(w, w.len / 2, 0, w.len, 0.11, y - 0.81, y + 1.11))
  for (const h of [0.27, 0.99]) w.ledge(wood, w.len / 2, y + h, w.len, 0.101, 0.089)
  if (near) for (let j = 0; j < w.len; j += 0.186)
    w.ledge(wood, j, w.b.at(...point(w, j, 0)) + 0.52, 0.131, 1.19, 0.078, 0.061)
}

function noriegaChapel(b: Batch, lot: Building, near: boolean) {
  const p = lot.p
  if (p.length !== 8 || p[0][0] !== -8804.21) return
  const parts: Part[] = []
  const paint = 0xe8e0cb, tile = 0x9c7955
  const end = new Wall(b, ...p[5], ...p[6]), front = new Wall(b, ...p[0], ...p[1])
  const arcade = new Wall(b, ...p[6], ...p[7])
  const h = { paint, eave: 25.08, peak: 27.72 }
  shell(b, parts, p, lot.base - 1, h.eave, paint, tile)
  roomRoof(end, parts, h, 'gable', tile, h.peak, 18.25)
  roomRoof(front, parts, h, 'gable', tile, 26.97, 10.65)
  // The short tower stands on the east end of the ridge, above the 43rd gable.
  const center = end.len / 2
  block(end, parts, center, 0.89, -2.13, 0.89, 27.41, 28.49, ivory)
  block(end, parts, center, 1.07, -2.04, 1.07, 28.39, 28.57, paint)
  const finial = volume(end, center, -2.58, 0.77, 0.77, 28.55, 31.08)
  parts.push(finial)
  for (const [i, a] of finial.p.entries()) {
    const c = finial.p[(i + 1) % 4]
    b.triangle('flat', ivory, [a[0], 28.55, a[1]], [c[0], 28.55, c[1]], end.pt(center, 30.42, -2.58))
  }
  b.rod(iron, end.pt(center, 30.34, -2.58), end.pt(center, 31.08, -2.58), 0.059)
  b.rod(iron, end.pt(center, 30.83, -2.79), end.pt(center, 30.83, -2.37), 0.06)
  const turn = point(end, 22.46, 15.13)
  gardenFence(new Wall(b, ...point(end, -5.97, 15.13), ...turn), parts, near)
  gardenFence(new Wall(b, ...turn, ...point(front, 6.19, 2.03)), parts, near)
  if (near) {
    windowPane(end, 10.67, 22.47, 1.19, 1.39, 2, 0.061, 0xa69f8b)
    windowPane(arcade, 1.73, 22.25, 1.23, 1.48, 2, 0.061, 0xa69f8b)
    for (const x of [5.29, 7.86]) {
      arch(arcade, x, 21.38, 1.12, 2.03, 0.49, 0.067, paint, 0x433b30)
      arcade.ledge(iron, x, 22.44, 0.068, 2.13, 0.118, 0.134)
      driveway(arcade, x, x, 9.28, 0xbfb29f, 2.02)
    }
    roundel(front, front.len / 2, 25.69, 0.44, 18, 0.13)
    for (const x of [1.73, 4.27]) windowPane(front, x, 22.31, 1.24, 1.61, 2, 0.078, 0xbbaf96)
    entry(front, 6.89, 1.22, 2.34, 0x8b7e68)
    driveway(front, 6.89, 6.89, 3.24, 0xc1b2a5, 1.47)
    for (let j = 0; j < 6; j++) shrub(front, 0.73 + j * 0.91, 1.01, 1.15)
    const foot = b.at(...point(end, 16.86, 12.76))
    b.post(0x70533b, ...end.pt(16.86, foot, 12.76), 2.48, 0.146)
    for (const dx of [-1.14, 0, 1.14])
      b.solid('crown', dx ? 0x374126 : 0x405330, ...end.pt(16.86 + dx, foot + (dx ? 2.83 : 3.45), 12.76), 3.96, 3.63, 3.54)
  }
  lot.top = 31.08
  return recordProfile(lot, parts)
}

export function noriega43West(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot
  if (id === chapel) return noriegaChapel(b, lot, near)
  const h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const { eave, peak, paint, trim, garage, door, width, reach, recess = 0 } = h
  const tile = [mint, buff, rose, taupe, olive].includes(id) ? 0x74493a :
    [porch, mauve, gold, ortega, butter].includes(id) ? 0x987253 : 0x4f5054
  const { w, l, r } = h.roof === 'hip' ? pairedCap(b, lot, parts, h, tile, h.project === 'left') :
    pairedRooms(b, lot, parts, h, tile, id === gold ? 0xb6a24e : paint)
  const front = h.project === 'right' ? r : l
  const mid = l.len / 2, y = eave - 2.52
  if (id === slate) for (const x of [0.14, w.len - 0.14])
    pickets(new Wall(b, ...point(w, x, 0.04), ...point(w, x, reach)), parts, near)
  if (id === raised) {
    block(w, parts, w.len / 2, w.len, -2.23, 10.07, eave, 32.02, paint, 0x76726f)
    block(w, parts, w.len / 2, w.len + 0.12, -2.16, 0.23, 31.83, 32.09, ivory)
    if (near) for (const x of [1.04, 6.71])
      windowPane(panel(w, 0, w.len, -2.23), x, 29.74, 0.83, 0.79, 2, 0.05, ivory)
  }
  if (id === ortega || id === gold || id === olive) {
    const x = id === ortega ? 3.37 : id === gold ? w.len - 0.53 : 0.69
    const top = id === ortega ? 31.56 : id === gold ? 31.12 : 31.89
    block(w, parts, x, 1.07, 0.76, 1.13, eave - 2.93, top, paint)
    block(w, parts, x, 0.49, 0.47, 0.51, top, top + 0.24, iron)
  }
  if (near) {
    const glazed = [mint, raised, yellow, red, gray, mauve, ivoryArch, olive].includes(id)
    const fill = [buff, taupe].includes(id) ? paint : id === red ? 0xe7dfc7 : h.enamel
    const base = pairDrive(w, h, fill, glazed ? id === yellow || id === raised || id === red ? 3 : 2 : 0)
    if (id === slate) fanlights(w, h, base, 2)
    if (id === gold) {
      fanlights(w, h, base, 3)
      gallery(l, eave, ivory)
      for (let i = 0; i < 2; i++) for (const s of [-1, 1])
        b.rod(ivory, l.pt(i * mid, y + 0.18 + s * 0.36, 0.847), l.pt((i + 1) * mid, y + 0.18 - s * 0.36, 0.847), 0.056)
    }
    if (id === mauve || id === ivoryArch || id === olive)
      w.ledge(h.enamel, garage, base + 1.13, 0.074, 2.24, 0.043, 0.209)
    if (id === navy) windowPane(w, garage, base + 1.41, 1.19, 0.35, 1, 0.143, ivory)
    const rounded = [raised, sand, rose, mauve, ivoryArch, brown, olive].includes(id)
    if (rounded) garageArch(w, door, width, base, paint)
    if ([slate, sand, rose, mauve, brown, gold].includes(id)) {
      const back = panel(w, 0, w.len, -recess)
      entry(back, door, width - 0.11, 2.18, id === slate ? ivory : 0x3a3029)
      driveway(back, door, door, reach + recess, 0xb4aa9e, width)
    } else pairEntry(w, h, [red, porch, taupe, yellow, ivoryArch, ortega].includes(id) ? 'cross' : rounded ? 'round' : 'bars')
    if (id === slate || id === porch || id === rose || id === navy) {
      gallery(w, eave, id === navy ? 0x27384f : ivory)
      if (id !== slate) for (let j = 0; j < 4; j++) {
        const x = w.len * j / 4, z = w.len * (j + 1) / 4
        for (const d of [0, 1])
          b.rod(id === navy ? iron : ivory, w.pt(x, y + d * 0.82 - 0.17, 0.84), w.pt(z, y + (1 - d) * 0.82 - 0.17, 0.84), 0.038)
      }
    }
    if (id === gray) {
      w.ledge(iron, w.len / 2, y - 0.18, w.len, 0.12, 1.09, 0.48)
      railing(w, w.len / 2, y - 0.11, w.len, 1.02)
    }
    if (id === ivoryArch) arch(l, mid, eave, 1.51, 0.17, 0.59, 0.137, paint, paint)
    if ([mint, ivoryArch, olive, mauve].includes(id)) quoins(front, eave - 2.91, paint)
    if (h.roof === 'gable') {
      for (const x of [0, front.len]) b.rod(ivory, front.pt(x, eave, 0.121), front.pt(mid, peak, 0.121), 0.092)
      if (id === raised) for (let j = 0; j < 8; j++)
        front.ledge(0xb5b1a9, mid, eave + j * 0.18, front.len * (1 - j * 0.18 / (peak - eave)), 0.03, 0.064, 0.109)
      else {
        const high = id === mauve
        front.ledge(high ? iron : ivory, mid, eave + 0.61, 0.42, high ? 0.71 : 0.41, 0.078, 0.119)
        for (let j = -2; j <= 2; j++) front.ledge(high ? 0x534f4b : 0x827665, mid, eave + 0.61 + j * 0.07, 0.37, 0.03, 0.049, 0.172)
      }
    }
    for (const room of [l, r]) {
      const main = room === front
      const wide = main && [butter, buff, yellow, red, gray, ivoryArch, brown].includes(id) || id === olive || id === gold || room === l && id === mauve
      const size = wide ? 2.37 : id === porch || id === navy || id === rose ? 1.98 : 1.63
      const bottom = y + (wide ? 0 : 0.11)
      const accent = id === buff && !main ? ivory : trim
      windowPane(room, mid, bottom, size, wide ? 1.88 : 1.68, wide ? 3 : 2, 0.073, accent)
      if ([yellow, navy, sand, rose, porch].includes(id) && (id !== sand || !main))
        shutters(room, bottom, size, id === navy ? 0x263c67 : id === porch ? 0xc6bfb6 : ivory, true)
      if (id === olive || id === mauve || id === brown || id === yellow || id === pale || id === gold)
        room.ledge(accent, mid, bottom + 0.43, size, 0.059, 0.048, 0.154)
      if (id === red || id === yellow) room.ledge(paint, mid, eave - 0.19, size + 0.43, 0.11, 0.49, 0.226)
      if (main && [mint, buff, sand, taupe].includes(id) || id === raised)
        balcony(room, size + 0.44, bottom, id === raised ? 0x837e77 : ivory, id === mint)
      if (id === brown || [mint, buff, pale].includes(id) && !main)
        room.ledge(id === brown ? 0x362c27 : ivory, mid, bottom - 0.049, size + 0.37, 0.146, 0.41, 0.19)
    }
    if (id === sand || id === taupe || id === yellow || id === red) {
      for (let i = 0; i < 3; i++) {
        const x = (i + 0.5) * 0.24 + (id === sand ? 4.1 : id === taupe ? 0.26 : id === yellow ? 3.9 : 0.11)
        shrub(w, x, 1.48, 0.59 + i * 0.22)
      }
    }
    if (id === ortega) {
      const side = new Wall(b, ...p[2], ...p[3])
      side.face('flat', paint, 0, y - 0.36, side.len, 2.83, 0.028)
      for (let j = 0; j < 14; j++) for (const wall of [side, l])
        wall.ledge(0x637051, wall.len / 2, y - 0.24 + j * 0.197, wall.len, 0.028, 0.042, 0.039)
      for (const x of [2.36, 6.9, 10.73]) windowPane(side, x, y + 0.16, 1.46, 1.59, 2, 0.092, ivory)
    }
    if (id === mint || id === navy || id === yellow) {
      for (const [a, z] of [[0, garage - h.span / 2], [garage + h.span / 2, door - width / 2], [door + width / 2, w.len]]) {
        const n = Math.ceil((z - a) / 0.61)
        for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++)
          w.ledge((i + j) % 3 ? 0x9d5544 : 0xb2745a, a + (i + 0.5) * (z - a) / n, base + 0.136 * j, (z - a) / n - 0.016, 0.123, 0.061, 0.026)
      }
    }
    if ([buff, porch, yellow, taupe, red, gray, brown, gold, olive, ortega].includes(id)) {
      const size = id === gray || id === buff || id === olive ? 1.98 : id === red ? 1.37 : 0.91
      for (const x of [door - 1.36, door + 1.37]) shrub(w, x, 1.08, size)
    }
    if (id === brown || id === taupe)
      for (const x of [door - 1.19, door + 1.41]) for (let j = 0; j < 3; j++)
        shrub(w, x, 3.36 + j * 1.52, 0.88)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
