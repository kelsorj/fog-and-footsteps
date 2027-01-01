import { type Batch, type Building, Wall } from './geometry'
import { arch, bay, garage, iron, ivory, panel, point, railing, shrub, windowPane, type Part } from './houseDetails'
import { block, gate } from './surveyDetails'
import { driveway } from './forestView'
import { rowHouse, roomRoof, shortHip, type AvenueHouse as House } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { shutters } from './yorbaRow'

const homes = new Map<string, House>([
  ['0118557', { anchor: -8682.37, count: 4, edge: 0, outline: 'plain', project: 'right',
    paint: 0xede2c7, roof: 'flat', eave: 39.52, peak: 39.78, door: 5.65, garage: 1.96, cut: 2.11, reach: 7.93,
    enamel: 0xe6e2db, span: 2.62, width: 1.39, recess: 0 }],
  ['0114631', { anchor: -8683.23, count: 4, edge: 0, outline: 'plain', project: 'right',
    paint: 0xcbd9ce, roof: 'flat', eave: 39.83, peak: 40.12, door: 5.72, garage: 1.88, cut: 2.42, reach: 7.84,
    enamel: 0xdfe2dd, span: 2.62, width: 1.53, recess: 0.48 }],
  ['0117299', { anchor: -8684.31, count: 4, edge: 0, outline: 'plain', project: 'right',
    paint: 0xbc916b, roof: 'flat', eave: 39.82, peak: 40.08, door: 5.73, garage: 1.96, cut: 3.28, reach: 8.04,
    enamel: 0xb88e6c, span: 2.62, width: 1.57, recess: 0.6 }],
  ['0122028', { anchor: -8685.19, count: 4, edge: 0, outline: 'plain', project: 'right',
    paint: 0xe2b7a5, roof: 'gable', eave: 40.05, peak: 41.34, door: 5.74, garage: 1.84, cut: 2.55, reach: 8.25,
    enamel: 0xa88870, span: 2.62, width: 1.45, recess: 0 }],
  ['0135905', { anchor: -8686.71, count: 4, edge: 0, outline: 'plain', project: 'right',
    paint: 0xbe9583, roof: 'gable', eave: 40.32, peak: 41.58, door: 5.63, garage: 1.95, cut: 4.03, reach: 8.68,
    enamel: 0xefeae0, span: 2.62, width: 1.24, recess: 0 }],
  ['0102077', { anchor: -8688.47, count: 6, edge: 0, outline: 'plain', project: 'right', trim: 0xf5f3ee,
    paint: 0xa6b7ce, roof: 'flat', eave: 40.17, peak: 40.55, door: 5.65, garage: 1.92, cut: 4.06, reach: 9.56,
    enamel: 0xc9d9eb, span: 2.62, width: 1.3, recess: 0 }],
  ['0138241', { anchor: -8701.27, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0x65463a,
    paint: 0xc2b6a5, roof: 'hip', eave: 40.43, peak: 41.38, door: 5.56, garage: 1.92, cut: 3.43, reach: 10.45,
    enamel: 0xd2c5b0, span: 2.62, width: 1.19, recess: 0 }],
  ['0132696', { anchor: -8690.74, count: 4, edge: 0, outline: 'plain', project: 'right',
    paint: 0xe7c2aa, roof: 'flat', eave: 40.42, peak: 40.91, door: 5.81, garage: 2.11, cut: 3.76, reach: 10.42,
    enamel: 0xe9dfce, span: 2.62, width: 1.21, recess: 0.66 }],
  ['0141352', { anchor: -8691.53, count: 4, edge: 0, outline: 'plain', project: 'right',
    paint: 0xb6bcb9, roof: 'flat', eave: 40.61, peak: 41.19, door: 5.53, garage: 1.88, cut: 3.66, reach: 10.46,
    enamel: 0xb5bcb8, span: 2.62, width: 1.11, recess: 0.43 }],
  ['0136884', { anchor: -8692.32, count: 4, edge: 0, outline: 'plain', project: 'right',
    paint: 0xf0eade, roof: 'flat', eave: 40.51, peak: 40.93, door: 5.64, garage: 1.95, cut: 3.26, reach: 10.5,
    enamel: 0xf2f0eb, span: 2.62, width: 1.26, recess: 0 }],
  ['0137461', { anchor: -8693.03, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xefeeea,
    paint: 0xcec9bc, roof: 'gable', eave: 40.55, peak: 41.84, door: 5.69, garage: 1.93, cut: 3.87, reach: 10.37,
    enamel: 0xded9cf, span: 2.62, width: 1.47, recess: 0.85 }],
  ['0134223', { anchor: -8693.81, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x763e50,
    paint: 0xe6cfd7, roof: 'flat', eave: 40.65, peak: 41.01, door: 5.58, garage: 1.9, cut: 1.45, reach: 10.62,
    enamel: 0xd9c4ca, span: 2.62, width: 1.31, recess: 0.73 }],
  ['0121809', { anchor: -8694.27, count: 4, edge: 0, outline: 'plain', project: 'right',
    paint: 0xc18a72, roof: 'gable', eave: 41.25, peak: 42.66, door: 1.93, garage: 5.69, cut: 5.83, reach: 10.16,
    enamel: 0xf3eada, span: 2.62, width: 1.54, recess: 0.57 }],
  ['0118357', { anchor: -8695.06, count: 4, edge: 0, outline: 'plain', project: 'right',
    paint: 0x919562, roof: 'hip', eave: 41.37, peak: 42.36, door: 1.75, garage: 5.73, cut: 6.2, reach: 10.13,
    enamel: 0xe3ded1, span: 2.62, width: 1.16, recess: 0 }],
  ['0119242', { anchor: -8695.92, count: 4, edge: 0, outline: 'plain', project: 'right',
    paint: 0x59759a, roof: 'gable', eave: 41.47, peak: 42.94, door: 2.03, garage: 5.78, cut: 6.86, reach: 10.25,
    enamel: 0xe5e8ec, span: 2.62, width: 1.33, recess: 0.66 }],
  ['0118662', { anchor: -8696.72, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf2f1ea,
    paint: 0xe5dda7, roof: 'hip', eave: 41.49, peak: 42.5, door: 1.94, garage: 5.68, cut: 6.86, reach: 10.15,
    enamel: 0xe2d5a7, span: 2.62, width: 1.22, recess: 0 }],
  ['0122033', { anchor: -8697.51, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf1eee4,
    paint: 0xedbfaa, roof: 'flat', eave: 41.57, peak: 41.95, door: 2.08, garage: 5.72, cut: 7.12, reach: 10.06,
    enamel: 0xe3b19a, span: 2.62, width: 1.33, recess: 0 }],
  ['0118836', { anchor: -8698.12, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x405168,
    paint: 0xf1e6c8, roof: 'gable', eave: 41.72, peak: 42.99, door: 2.11, garage: 5.75, cut: 6.11, reach: 10.25,
    enamel: 0xccc6b4, span: 2.62, width: 1.74, recess: 0 }],
  ['0118332', { anchor: -8699.06, count: 4, edge: 0, outline: 'plain', project: 'right',
    paint: 0xb49e93, roof: 'hip', eave: 41.81, peak: 42.57, door: 2.14, garage: 5.71, cut: 7.01, reach: 10.23,
    enamel: 0x68382a, span: 2.62, width: 1.31, recess: 0.79 }],
  ['0143500', { anchor: -8698.54, count: 8, edge: 0, outline: 'plain', project: 'left',
    paint: 0xedeff0, roof: 'hip', eave: 41.73, peak: 42.69, door: 1.97, garage: 5.75, cut: 6.52, reach: 9.14,
    enamel: 0xeeedef, span: 2.62, width: 1.61, recess: 0 }],
  ['0148092', { anchor: -8699.03, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x943f35,
    paint: 0xeab19d, roof: 'gable', eave: 41.88, peak: 43.06, door: 1.95, garage: 5.78, cut: 6.28, reach: 9.11,
    enamel: 0xd8ab91, span: 2.62, width: 1.36, recess: 0 }],
  ['0150261', { anchor: -8700.15, count: 4, edge: 0, outline: 'plain', project: 'left',
    paint: 0xb4cab1, roof: 'gable', eave: 41.79, peak: 42.96, door: 1.88, garage: 5.66, cut: 5.96, reach: 9.34,
    enamel: 0xc3ccb5, span: 2.62, width: 1.26, recess: 0.41 }],
  ['0146532', { anchor: -8700.63, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x856950,
    paint: 0xc8ac86, roof: 'gable', eave: 41.81, peak: 43.14, door: 1.94, garage: 5.64, cut: 6.54, reach: 9.16,
    enamel: 0xd9caba, span: 2.62, width: 1.32, recess: 0 }],
  ['0147142', { anchor: -8711.74, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0x705546,
    paint: 0xb69f8c, roof: 'flat', eave: 41.45, peak: 41.78, door: 2.1, garage: 5.8, cut: 6.52, reach: 8.92,
    enamel: 0xe5dee0, span: 2.62, width: 1.56, recess: 0.52 }],
])

export const riveraAvenueWestSite = (id: string) => homes.has(id)

function crowns(w: Wall, left: Wall, right: Wall, parts: Part[], h: House, id: string) {
  const { roof, project, eave, peak, paint } = h
  const bay = project === 'left' ? left : right
  const wing = bay === left ? right : left
  const tile = id === '0118662' || id === '0148092' ? 0x753d31 : id === '0119242' ? 0x856b51 : 0x544d48
  const stack = id === '0118836'
  if (stack) {
    // The extra story begins behind the ridge. The front door and
    // blue-trimmed gable stay on the two-story street wall.
    block(w, parts, 3.76, 7.31, -3.41, 9.89, eave, 44.97, 0xe4d6b6)
    block(w, parts, 3.93, 3.59, -3.62, 8.69, 44.97, 45.74, 0xe4d6b6)
  }
  if (roof === 'hip') shortHip(bay, parts, h, tile)
  else roomRoof(bay, parts, h, roof === 'gable' ? 'gable' : 'flat', tile)
  if (roof === 'flat' && id !== '0141352') roomRoof(wing, parts, h, 'flat', tile, peak - 0.12)
  else shortHip(wing, parts, { ...h, peak: eave + (id === '0141352' ? 0.44 : 0.71) }, tile)
  if (['0135905', '0102077', '0138241', '0141352', '0136884', '0137461', '0134223', '0122033'].includes(id)) {
    const x = id === '0134223' ? 4.86 : w.len / 2
    const top = eave + 1.43
    block(w, parts, x, 0.68, -0.31, 0.82, eave, top, paint)
    w.ledge(0x514b45, x, top - 0.08, 0.72, 0.18, 0.84, -0.72)
  }
}

const shutterColors = new Map([
  ['0135905', ivory], ['0138241', 0x805f4a], ['0141352', 0x727e74], ['0134223', 0x764451],
  ['0121809', ivory], ['0118357', ivory], ['0122033', ivory], ['0118332', 0x775648],
])
function upper(l: Wall, r: Wall, h: House, id: string) {
  const { eave, peak, paint } = h
  const y = eave - 2.36, x = l.len / 2, u = r.len / 2
  const blue = id === '0102077', cream = id === '0136884', lavender = id === '0134223'
  const split = id === '0143500'
  if (blue || cream) {
    for (const dx of blue ? [-0.79, 0.79] : [-0.66, -0.33, 0, 0.33, 0.66])
      r.ledge(paint, u + dx, (eave - 3 + peak) / 2, blue ? 0.17 : 0.28, peak - eave + 3.18, 0.13, 0.058)
  }
  const broad = id === '0135905' || lavender || id === '0148092' || split
  windowPane(l, x, y, broad ? 2.28 : 1.7, 1.79, broad || blue ? 3 : 2, 0, id === '0148092' ? 0x9f4936 : ivory)
  const shutter = shutterColors.get(id)
  if (shutter) shutters(r, u, y, 1.55, shutter)
  else windowPane(r, u, y, blue || cream ? 1.26 : 1.59, 1.79, 2, blue || cream ? 0.135 : 0)
  if (lavender || id === '0135905' || id === '0119242' || id === '0122033')
    r.ledge(paint, u, y - 0.18, 1.89, 0.12, 0.43, 0.18)
  if (id === '0119242' || id === '0121809') {
    r.ledge(ivory, u, eave + 0.52, 0.44, 0.45, 0.1, 0.05)
    for (const dz of [-0.1, 0, 0.1]) r.ledge(0x736c63, u, eave + 0.52 + dz, 0.32, 0.052, 0.064, 0.12)
  }
  if (id === '0148092') {
    for (const side of [-1, 1]) {
      l.b.rod(0x944637, l.pt(x, eave + 0.04, 0.11), l.pt(x + side * 0.91, eave + 0.61, 0.11), 0.094)
    }
    l.ledge(0x944637, x, eave, l.len, 0.12, 0.13, 0.085)
  }
  if (id === '0118836') {
    for (const a of [l, r]) {
      for (let j = 1; j <= 4; j++) a.ledge(ivory, a.len / 2, y + j * 0.35, 1.61, 0.028, 0.045, 0.11)
    }
  }
  if (id === '0114631' || id === '0117299' || id === '0122028') {
    l.ledge(paint, x, y - 0.09, l.len - 0.2, 0.17, 0.57, 0.27)
    railing(l, x, y, l.len - 0.23, 0.49, id === '0122028' ? iron : ivory)
  }
  if (split) railing(r, u, y, 2.31, 0.32, ivory)
}

function entrance(w: Wall, h: House, id: string) {
  const { garage: g, enamel, span, trim, door, cut, reach, width = 1.36, recess = 0 } = h
  const floor = w.b.at(...point(w, g, 0))
  garage(w, g, floor, span, enamel, !trim && !['0132696', '0141352', '0118357', '0118332'].includes(id))
  if (trim) {
    if (id === '0147142') w.ledge(0x594338, g, floor + 1.11, span, 2.24, 0.02, 0.08)
    const line = id === '0147142' ? ivory : trim
    // 916989979153340 shows two five-row doors and a glazed fourth row on the pink house.
    const pink = id === '0134223', rows = pink || id === '0137461' ? 5 : 4
    const columns = pink ? 3 : 2
    for (let j = 0; j <= rows; j++) w.ledge(line, g, floor + j * 2.2 / rows, span + 0.05, 0.092, 0.04, 0.099)
    for (let j = 0; j <= columns; j++)
      w.ledge(line, g + span * (j / columns - 0.5), floor + 1.1, 0.091, 2.27, 0.049, 0.106)
    if (pink) {
      for (const dx of [-1, 0, 1])
        w.face('flat', 0x263239, g + span * dx / 3 - span / 6 + 0.06, floor + 1.39, span / 3 - 0.12, 0.3, 0.104)
      for (const dx of [-0.79, 0, 0.79])
        w.ledge(line, door + dx, h.eave - 2.82, 0.1, 0.19, 0.32, 0.14)
      for (const dx of [-1.3, 1.3]) shrub(w, door + dx, 0.63, 0.68)
    }
    if (id === '0138241') for (const dx of [-0.91, -0.31, 0.31, 0.91]) {
      for (const s of [-1, 1])
        w.b.triangle('flat', iron, w.pt(g + dx - 0.16, floor + 1.91, 0.14),
          w.pt(g + dx, floor + 1.91 + 0.15 * s, 0.14), w.pt(g + dx + 0.16, floor + 1.91, 0.14))
    }
  }
  // Leave the public sidewalk and roadway clear of private paving.
  driveway(w, g, cut, reach - 3.8, 0xb7afa3, span + 0.28)
  const back = panel(w, 0, w.len, -recess)
  const gateFloor = w.b.at(...point(back, door, 0))
  if (recess) gate(back, door, width - 0.08, iron, false)
  else {
    gate(back, door, width - 0.08, id === '0138241' || id === '0118357' || id === '0118836' ? 0xa9aaa8 : iron, true)
    if (['0135905', '0118357', '0118662', '0118836', '0143500', '0148092'].includes(id))
      arch(back, door, gateFloor, width / 2, 2.14, 0.35, 0.09, h.paint, iron)
  }
  driveway(w, door, door, reach - 3.8, 0xc1b6a6, width + 0.16)
  if (id === '0118357' || id === '0118662') {
    arch(w, 0.58, gateFloor + 0.92, 0.38, 1.13, 0.18, 0.08, h.paint, iron)
    for (const dx of [-0.21, 0, 0.21]) w.ledge(0xaba39a, 0.58 + dx, gateFloor + 1.51, 0.04, 1.16, 0.04, 0.14)
  }
  if (id === '0121809' || id === '0119242' || id === '0137461' || id === '0118332' || id === '0134223') {
    for (let i = 0; i < 9; i++) {
      const a = (i - 4) / 4
      const height = 0.37 + 0.25 * (id === '0121809' ? Math.abs(a) : a * a)
      w.ledge(h.paint, door + width * 0.109 * (i - 4), h.eave - 3 - height / 2, width / 9,
        height, 0.24, -0.096)
    }
    if (id !== '0137461' && id !== '0134223') {
      const x = door - width / 2 - 0.32
      windowPane(w, x, gateFloor + 0.87, 0.46, 1.39, 1, 0, iron)
      for (const y of [1.32, 1.78]) w.ledge(ivory, x, gateFloor + y, 0.46, 0.035, 0.04, 0.086)
    }
  }
  if (id === '0132696') {
    for (const side of [-1, 1]) shrub(w, door + side * 1.32, 1.52, 1.51)
    for (let j = 0; j < 6; j++) shrub(w, 4.22, 2.45 + j * 1.14, 0.44)
  }
  if (['0118557', '0118357', '0118836', '0143500', '0147142'].includes(id))
    for (const u of [0.53, 3.4]) shrub(w, u, 1.29, id === '0147142' ? 1.5 : 0.62)
}

export function riveraAvenueWest(b: Batch, lot: Building, near: boolean) {
  const { p, id } = lot, h = homes.get(id)
  if (!h || h.count !== p.length || h.anchor !== p[0][0]) return
  const parts: Part[] = []
  const corner = id === '0147142'
  const { wall, left, right } = rowHouse(b, lot, parts, corner ? { ...h, project: undefined } : h)
  // At Santiago the corner light turns onto the cross street.
  if (corner) {
    const [angle, front] = bay(wall, [[-0.36, -0.34], [0.52, 0.55], [left.len, 0.55], [left.len, -0.34]],
      h.eave - 3.01, h.eave, h.paint, parts)
    if (near) windowPane(angle, angle.len / 2, h.eave - 2.36, 1.02, 1.79, 1)
    if (near) upper(front, right, h, id)
  }
  crowns(wall, left, right, parts, h, id)
  if (near) {
    if (!corner) upper(left, right, h, id)
    entrance(wall, h, id)
    if (id === '0118557' || id === '0147142') {
      const north = id === '0118557'
      const side = new Wall(b, ...p[1], ...p[2])
      for (const u of north ? [1.57, 5.48, 10.1] : [2.5, 9.97])
        windowPane(side, u, h.eave - 2.34, 1.44, 1.64, 2)
      windowPane(side, north ? 4.06 : 8.84, h.eave - 5.15, 1.09, 1.15, 2)
      side.ledge(ivory, side.len / 2, h.eave - 3, side.len, 0.089, 0.11, 0.05)
      if (!north) left.ledge(ivory, left.len / 2 + 0.24, h.eave - 0.1, left.len - 0.4, 0.13, 0.31, 0.6)
    }
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
