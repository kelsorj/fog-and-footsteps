import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, paneled, point, railing, roundel, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, projection } from './surveyDetails'
import { balcony, roomRoof, streetShell, transverseFlight } from './rowHouse'
import { driveway } from './forestView'
import { gallery, pairedRooms, pairDrive, pairEntry, shutters, type PairHouse } from './avenuePair'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0081713', { anchor: -8816.12, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf6f3ee,
    paint: 0xb5c4c3, roof: 'flat', eave: 38.98, peak: 39.6, door: 5.71, garage: 2.01, cut: 2.8, reach: 2.94,
    enamel: 0xe6e4dd, span: 2.58, width: 1.28, recess: .61 }],
  ['0142465', { anchor: -8806.22, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf5f2ea,
    paint: 0xadaf94, roof: 'flat', eave: 38.96, peak: 39.54, door: 5.67, garage: 1.94, cut: 2.23, reach: 2.98,
    enamel: 0xf2efe4, span: 2.65, width: 1.25, recess: .46 }],
  ['0109951', { anchor: -8806.96, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0x322f35,
    paint: 0xd9b7a8, roof: 'flat', eave: 39, peak: 39.66, door: 5.75, garage: 1.96, cut: 2.01, reach: 3.05,
    enamel: 0xf5ede4, span: 2.63, width: 1.29, recess: .5 }],
  ['0108962', { anchor: -8807.85, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0x3e3836,
    paint: 0xd4bda9, roof: 'hip', eave: 39.05, peak: 39.98, door: 5.79, garage: 1.92, cut: 2.17, reach: 2.86,
    enamel: 0x493532, span: 2.49, width: 1.47, recess: .75 }],
  ['0110630', { anchor: -8808.63, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xfaf4ed,
    paint: 0xbdcabf, roof: 'flat', eave: 39.01, peak: 39.55, door: 5.71, garage: 1.94, cut: 2.61, reach: 2.85,
    enamel: 0xe7e2d9, span: 2.55, width: 1.27, recess: .65 }],
  ['0141774', { anchor: -8809.19, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf7f5f0,
    paint: 0x977b65, roof: 'gable', eave: 38.8, peak: 40.12, door: 5.65, garage: 2.04, cut: 1.86, reach: 2.83,
    enamel: 0x42312d, span: 2.57, width: 1.24, recess: .86 }],
  ['0097298', { anchor: -8819.77, count: 8, edge: 0, outline: 'plain', project: 'right', trim: 0xf8f7ec,
    paint: 0xbaab97, roof: 'hip', eave: 38.6, peak: 40.11, door: 5.83, garage: 1.83, cut: 1.52, reach: 3.92,
    enamel: 0xe8e2d7, span: 2.52, width: 1.84, recess: .39 }],
  ['0097969', { anchor: -8809.0, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0x692729,
    paint: 0xebdfc3, roof: 'slope', eave: 38.55, peak: 39.95, door: 5.96, garage: 1.82, cut: 1.2, reach: 3.35,
    enamel: 0x7e3434, span: 2.39, width: 1.41, recess: .68 }],
  ['0109284', { anchor: -8809.82, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xf3f4f1,
    paint: 0xc1c7c8, roof: 'gable', eave: 38.28, peak: 39.82, door: 5.5, garage: 1.81, cut: 1.69, reach: 3.64,
    enamel: 0xe6e6e1, span: 2.42, width: 1.65, recess: 1.02 }],
  ['0077780', { anchor: -8809.42, count: 10, edge: 6, end: 9, outline: 'plain', project: 'left', trim: 0xf8f6e9,
    paint: 0xd9cfb9, roof: 'hip', eave: 38.09, peak: 39.23, door: 2.02, garage: 5.97, cut: 4.2, reach: 3.44,
    enamel: 0xe6e2dd, span: 2.63, width: 1.71, recess: .39 }],
  ['0129464', { anchor: -8811.48, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf7f6f1,
    paint: 0xd8d4bc, roof: 'hip', eave: 37.53, peak: 38.69, door: 2.15, garage: 5.69, cut: 4.28, reach: 3.27,
    enamel: 0xebe9df, span: 2.55, width: 2.09, recess: 1.18 }],
  ['0143773', { anchor: -8813.19, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf3eee5,
    paint: 0xa29b95, roof: 'flat', eave: 36.73, peak: 37.26, door: 5.72, garage: 1.93, cut: .96, reach: 3.58,
    enamel: 0x484542, span: 2.57, width: 1.28, recess: .72 }],
  ['0142221', { anchor: -8813.98, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xe2dccd,
    paint: 0xb9ac95, roof: 'hip', eave: 36.13, peak: 37.08, door: 5.79, garage: 1.96, cut: 1.55, reach: 3.42,
    enamel: 0xeae5d8, span: 2.58, width: 1.33, recess: .7 }],
  ['0106941', { anchor: -8814.66, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0x292b32,
    paint: 0xefefea, roof: 'flat', eave: 35.42, peak: 36.13, door: 5.45, garage: 1.87, cut: 1.19, reach: 3.32,
    enamel: 0xacb8a2, span: 2.57, width: 1.37, recess: .68 }],
  ['0142601', { anchor: -8815.44, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf8f8ed,
    paint: 0xd5cea9, roof: 'flat', eave: 34.86, peak: 35.6, door: 5.64, garage: 1.97, cut: 1.32, reach: 3.48,
    enamel: 0x686256, span: 2.54, width: 1.37, recess: .92 }],
  ['0077530', { anchor: -8816.33, count: 11, edge: 9, outline: 'plain', project: 'right', trim: 0xefece2,
    paint: 0xe0dcd2, roof: 'gable', eave: 33.89, peak: 35.03, door: 5.65, garage: 1.92, cut: .56, reach: 3.33,
    enamel: 0xe9e8dc, span: 2.6, width: 1.25, recess: .52 }],
  ['0073641', { anchor: -8811.41, count: 4, edge: 2, outline: 'plain', trim: 0xf9f3e9,
    paint: 0xdd9c7d, roof: 'slope', eave: 33.31, peak: 34.51, door: 1.81, garage: 5.22, cut: 4.16, reach: 3.02,
    enamel: 0xf1ecdf, span: 2.51, width: 1.93, recess: .56 }],
  ['0036369', { anchor: -8828.85, count: 8, edge: 0, outline: 'plain', trim: 0xf4f5ef,
    paint: 0x6277a1, roof: 'flat', eave: 32.5, peak: 32.82, door: 1.88, garage: 5.28, cut: 3.86, reach: 3.05,
    enamel: 0xf0eae0, span: 2.67, width: 2.04, recess: .83 }],
  ['0064593', { anchor: -8811.92, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xf5f2ea,
    paint: 0xd9d6c8, roof: 'hip', eave: 31.64, peak: 33.32, door: 1.12, garage: 5.18, cut: 4.11, reach: 2.99,
    enamel: 0x626369, span: 2.72, width: 1.56, recess: 1.94 }],
  ['0057786', { anchor: -8829.81, count: 6, edge: 0, end: 3, outline: 'plain', project: 'right', trim: 0xf5f3ee,
    paint: 0xedebe2, roof: 'slope', eave: 30.71, peak: 32.05, door: 1.22, garage: 5.3, cut: 5.22, reach: 3.09,
    enamel: 0xe1ddd7, span: 2.59, width: 1.89, recess: 1.98 }],
])

const ulloa = '0081713', olive = '0142465', deco = '0109951', pink = '0108962'
const mint = '0110630', brown = '0141774', sand = '0097298', rubble = '0097969'
const grey = '0109284', cream = '0077780', ivoryHip = '0129464', taupe = '0143773'
const stone = '0142221', white = '0106941', yellow = '0142601', teal = '0077530'
const salmon = '0073641', blue = '0036369', port = '0064593', clapboard = '0057786'
const vicente = '0004451'
export const ulloa42EastSite = (id: string) => homes.has(id) || id === vicente

// Stagger the joints on the pale stone courses. Keep the mortar and faces
// behind garage panels, window trim and gate openings.
function masonry(w: Wall, x: number, span: number, foot: number, height: number, rows: number) {
  const palette = [0xb9ad98, 0xcac1b0, 0xd2c6b1, 0xd9cebc, 0xbeb6a9]
  const rise = height / rows
  w.face('flat', 0x8b8072, x, foot, span, height, 0.013)
  for (let j = 0; j < rows; j++) {
    for (let u = 0, i = 0; u < span; i++) {
      const length = Math.min(span - u, i === 0 && j % 2 ? 0.32 : 0.5 + (2 * i + j) % 4 * 0.13)
      if (length > 0.04) w.face('flat', palette[(i * 3 + j * 2) % 5], x + u, foot + j * rise, length - 0.012, rise - 0.015, 0.019)
      u += length
    }
  }
}

// The apartments occupy the whole corner upstairs. At grade the lobby and
// covered drive sit behind the stone pier, facing Vicente, beside seven bays.
function apartments(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p, w = new Wall(b, ...p[4], ...p[13]), flank = new Wall(b, ...p[3], ...p[4])
  const paint = 0xd7c093, rim = 0xb59b75, base = 19.86, deck = 24.62
  shell(b, parts, [...p.slice(0, 4), point(w, 0, -5.63), point(w, 7.79, -5.63),
    point(w, 7.79, 0), ...p.slice(13)], base, deck, paint)
  shell(b, parts, p, deck, 33.68, paint)
  block(w, parts, 0.34, 0.68, 0, 0.66, base, deck, rim)
  block(w, parts, 7.63, 0.58, 0.03, 0.63, base, deck, rim)
  block(w, parts, 5.93, 0.2, -0.41, 5.26, base, deck, rim)
  block(w, parts, 0.22, 0.42, -0.51, 5.3, base, 22.13, rim)
  // Retaining wall between the parking court and the last house.
  block(flank, parts, -2.55, 5.21, -3.84, 0.22, 21.43, 25.34, paint)
  if (!near) return
  const inside = panel(w, 0, 7.79, -5.63)
  const garage = (wall: Wall, u: number, span: number, reach: number) => {
    paneled(wall, u, span, b.at(...point(wall, u, 0)), ivory, rim)
    driveway(wall, u, u, reach, 0xb2a999, span + 0.18)
  }
  garage(inside, 3.12, 4.6, 8.6)
  const sill = b.at(...point(inside, 6.79, 0))
  windowPane(inside, 6.79, sill, 1.37, 2.25, 2, 0.076, iron)
  driveway(inside, 6.79, 6.79, 8.6, 0xb0a99d, 1.43)
  for (let j = 0; j < 7; j++) garage(w, 9.37 + j * 2.88, 2.5, 3.15)
  for (const u of [0, 7.34]) masonry(panel(w, u, u + 0.65, 0.04), 0, 0.65, 21.28, 3.33, 12)
  for (let level = 0; level < 3; level++) {
    const floor = deck + level * 2.98
    for (const u of [1.96, 5.11, 23.2, 26.48])
      windowPane(w, u, floor + 0.65, u < 3 || u > 25 ? 1.87 : 2.38, 1.47, 3, u > 3 && u < 25 ? 1.03 : 0.07, ivory)
    for (const u of [8.14, 12.54, 17.45, 20.55])
      windowPane(w, u, floor + 0.19, u < 9 || u > 20 ? 1.85 : 3.18, 2.04, 3, 0.07, ivory)
    w.ledge(rim, 14.17, floor + 0.11, 14.9, 0.12, 1.17, 0.57)
    railing(w, 14.17, floor + 0.17, 14.86, 1.12, rim)
    if (level < 2) {
      for (let j = 0; j < 16; j++)
        w.ledge(rim, 16.44 - j * 0.266, floor + 0.23 + j * 0.186, 0.27, 0.071, 0.82, 0.65)
      for (const d of [0.19, 1.02]) b.rod(rim, w.pt(16.59, floor + 0.28, d), w.pt(12.33, floor + 3.19, d), 0.11)
    }
    for (const u of [2.35, 6.41, 10.22, 14.02, 17.78, 21.67])
      windowPane(flank, u, floor + 0.61, 2.16, 1.55, 3, 0.068, ivory)
    const end = new Wall(b, ...p[0], ...p[1])
    for (const u of [2, 6.3, 10.6, 14.9]) windowPane(end, u, floor + 0.62, 2.18, 1.56, 3, 0.056)
  }
  for (const x of [2.07, 8.45, 15.74]) shrub(flank, x, 0.93, x < 3 ? 3.18 : 2.68)
}

// The two houses next to the court climb across the frontage before
// turning into a deeper stairwell. Leave the full second flight open.
function steps(w: Wall, parts: Part[], h: PairHouse, sided: boolean, near: boolean, access?: Access) {
  const { door, eave, peak, paint, trim } = h
  const y = eave - 3.08, end = door + 0.71
  transverseFlight(w, h, parts, y - 1.62, end + (sided ? 1.9 : 1.48), end, 1.07, false, near, access, y)
  const tile = sided ? 0x6d655e : 0x555455
  const split = sided ? 2.6 : 2.15
  const room = projection(w, parts, (w.len + split) / 2, w.len - split, y, eave, paint)
  block(w, parts, door, h.width + 0.16, 0.02, 2.17, eave - 0.37, eave, paint)
  roomRoof(room, parts, h, h.roof, tile, peak, 5)
  roomRoof(panel(w, 0, split, 0), parts, h, 'slope', tile, peak - 0.38, 4.5)
  if (!near) return
  windowPane(room, room.len - 1.95, y + 0.75, 2.59, 1.61, 3, 0.07, trim)
  if (sided) {
    for (let j = 0; j < 15; j++) room.ledge(0xd0cabe, room.len / 2, y + 0.08 + j * 0.2, room.len, 0.028, 0.03, 0.028)
    const entry = panel(w, 0, w.len, -1.88)
    windowPane(entry, door, y + 0.11, 1.83, 2.48, 3, 0.03, iron)
    for (let j = -5; j <= 5; j++) entry.ledge(iron, door + j * 0.155, y + 1.24, 0.025, 2.41, 0.03, 0.15)
  } else {
    roundel(room, 0.97, y + 1.99, 0.32, 6, 0.11)
    shrub(w, 0.82, 3.33, 3.39)
    shrub(w, 6.98, 0.64, 1.67)
  }
}

function detail(w: Wall, l: Wall, r: Wall, h: PairHouse, id: string) {
  const { paint, eave, trim } = h
  const y = eave - 2.44, x = l.len / 2
  const wide = id === blue || id === salmon
  const left = id === ulloa ? 1.29 : wide ? 2.63 : id === ivoryHip ? 1.63 : 2.04
  const right = wide ? 2.63 : id === taupe || id === deco || id === stone ? 1.43 :
    id === ivoryHip || id === cream ? 2.45 : 1.66
  const grid = id === brown
  if (id === rubble || id === grey) {
    for (const room of [l, r]) for (let j = 1; j < 15; j++)
      room.ledge(id === rubble ? 0xbeb394 : 0x929c9f, room.len / 2, y - 0.44 + j * 0.193, room.len, 0.027, 0.04, 0.023)
  }
  if (id === stone || id === rubble) {
    if (id === stone) for (const room of [l, r]) masonry(room, 0, room.len, y - 0.46, 2.9, 12)
    const stop = h.door + h.width / 2 + 0.07
    masonry(w, 0, h.door - h.width / 2 - 0.07, y - 3.93, 3.43, 13)
    masonry(w, stop, w.len - stop, y - 3.93, 3.43, 13)
  }
  if (id === deco) {
    for (let j = -4; j <= 4; j++) {
      const rise = 0.53 - Math.abs(j) * 0.09
      r.ledge(paint, x + j * 0.36, eave + 0.58 + rise / 2, 0.34, 0.25 + rise, 0.14, 0.04)
    }
    // Painted lattice panel between garage and entry.
    const bottom = w.b.at(...point(w, 4.21, 0))
    for (let i = 0; i < 13; i++) for (const sign of [-1, 1]) {
      const u = 3.48 + i * 0.12
      const len = Math.min(1.13, sign > 0 ? 5.06 - u : u - 3.43)
      w.b.rod(ivory, w.pt(u, bottom, 0.12), w.pt(u + sign * len, bottom + len, 0.12), 0.036)
      if (len < 1.13) w.b.rod(ivory, w.pt(u, bottom + 1.13, 0.12), w.pt(u + sign * len, bottom + 1.13 - len, 0.12), 0.036)
    }
    for (const room of [l, r]) room.ledge(0x654737, x, y + 2.07, 2.11, 0.088, 0.5, 0.17)
  }
  if (id === yellow) {
    for (const u of [0.19, r.len - 0.19]) r.ledge(paint, u, y + 1.45, 0.18, 3.44, 0.13, 0.046)
    for (const u of [4.18, 6.94]) shrub(w, u, 2.34, 0.55)
  }
  if (id === brown) {
    for (const u of [3.73, 6.98]) w.face('brick', 0x9b4e42, u - (u < 4 ? 0.64 : 0.47), w.b.at(...point(w, u, 0)), 1.09, 0.33, 0.09)
  }
  windowPane(l, id === ulloa ? 0.96 : x, y, left, 1.93, grid ? 4 : wide || id === olive || id === taupe ? 3 : 2, 0.07, trim)
  windowPane(r, x, y + 0.07, right, 1.78, grid || wide || id === cream || id === ivoryHip ? 3 : 2, 0.07, trim)
  if (grid) for (let j = 1; j < 5; j++) {
    l.ledge(trim, x, y + j * 0.36, left, 0.044, 0.034, 0.138)
    r.ledge(trim, x, y + j * 0.36, right, 0.044, 0.034, 0.138)
  }
  if (id === sand || id === ivoryHip || id === grey) shutters(id === ivoryHip ? l : r, y, 1.66, ivory, id !== ivoryHip)
  if (id === rubble) {
    balcony(l, l.len, y - 0.39, 0x752e2b, true)
    for (const u of [0.19, l.len - 0.19]) l.ledge(0x752e2b, u, y + 1, 0.11, 2.9, 0.11, 0.54)
  }
  if (id === teal) for (const room of [l, r]) balcony(room, 1.94, y - 0.08, ivory, false)
  if (id === salmon) {
    gallery(w, eave, 0xf1ceb3)
    const gate = panel(w, 0, w.len, -(h.recess ?? 0) + 0.14)
    const foot = w.b.at(...point(gate, h.door, 0))
    for (let j = 0; j < 5; j++) for (let k = -1; k <= 1; k++) {
      const u = h.door + k * 0.6, v = foot + 0.23 + j * 0.43
      for (const a of [-1, 1]) for (const d of [-1, 1])
        w.b.rod(ivory, gate.pt(u, v + a * 0.22, 0), gate.pt(u + d * 0.31, v, 0), 0.033)
    }
  }
  if (id === blue) {
    for (const t of [0.14, w.len - 0.14]) w.ledge(paint, t, y + 1, 0.28, 2.9, 0.67, 0.29)
    for (const t of [y - 0.35, eave]) w.ledge(paint, w.len / 2, t, w.len, 0.25, 0.67, 0.29)
  }
  if (id === ulloa || id === olive || id === pink || id === ivoryHip || id === yellow) {
    shrub(w, 3.51, 0.98, id === ivoryHip ? 1.24 : 2.16)
    shrub(w, id === ivoryHip ? 0.43 : 7.11, 0.97, 1.85)
  }
  if (id === white) shrub(w, 3.68, 0.71, 2.07)
  if (id === blue) shrub(w, 3.18, 0.86, 1.03)
}

export function ulloa42East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot
  const parts: Part[] = []
  if (id === vicente) {
    if (p.length !== 16 || p[0][0] !== -8812.79) return
    apartments(b, lot, parts, near)
  } else {
    const h = homes.get(id)
    if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
    let w: Wall
    if (id === port || id === clapboard) {
      w = streetShell(b, lot, parts, h)
      steps(w, parts, h, id === clapboard, near, access)
    } else {
      const tile = [pink, rubble, stone, salmon, teal].includes(id) ? 0x7e5548 : 0x595655
      const pair = pairedRooms(b, lot, parts, h, tile, id === teal ? 0x407896 : h.paint,
        [brown, pink, grey].includes(id) ? 'hip' : 'slope', id === salmon ? 1.03 : id === rubble ? 0.67 : 0)
      w = pair.w
      if (id === white) roomRoof(pair.l, parts, { ...h, eave: h.eave + 0.46 }, 'slope', 0x6c443a, h.peak + 0.32, 3.54)
      if (id === sand || id === grey || id === rubble)
        block(w, parts, w.len / 2, 0.62, 0.06, 0.72, h.eave, h.peak + 0.22, h.paint, iron)
      if (near) {
        detail(w, pair.l, pair.r, h, id)
        pairEntry(w, h, [pink, mint, brown, cream, ivoryHip, salmon].includes(id) ? 'round' :
          [deco, sand, stone, teal].includes(id) ? 'cross' : 'bars')
      }
    }
    if (near) {
      const lights = [olive, deco, pink, mint, grey, cream, stone, white, yellow].includes(id) ? 3 : id === salmon ? 4 : 0
      const fill = id === teal ? 0x45718b : id === clapboard ? 0x753e3e : [deco, pink, brown, yellow].includes(id) ? 0xc8ab93 :
        id === mint ? 0x757e76 : id === rubble ? ivory : h.enamel
      const floor = pairDrive(w, h, fill, lights)
      if (id === blue) windowPane(w, h.garage, floor + 1.47, 0.81, 0.43, 1, 0.13, h.enamel)
      if (id === sand) for (const s of [-1, 1]) {
        windowPane(w, h.garage + s * 0.55, floor + 1.61, 0.92, 0.39, 1, 0.13, h.enamel)
        for (let k = 0; k < 3; k++) b.rod(ivory, w.pt(h.garage + s * 0.09, floor + 1.62, 0.22),
          w.pt(h.garage + s * (0.24 + 0.34 * k), floor + 1.98, 0.22), 0.042)
      }
      if (id === ulloa) {
        const side = new Wall(b, ...p[3], ...p[0])
        for (const u of [3.21, 9.07, 14.36]) windowPane(side, u, h.eave - 2.41, 1.38, 1.66, 2, 0.08)
      }
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
