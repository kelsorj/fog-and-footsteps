import { type Batch, type Building, Wall } from './geometry'
import { bay, iron, ivory, panel, paneled, point, roundel, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, gate, projection } from './surveyDetails'
import { balcony, crossGate, paneledDrive as drive, type AvenueHouse } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { driveway } from './forestView'
import { saddle } from './escondido'
import { entry } from './judahShops'

type House = AvenueHouse & { end?: number; trim: number; width: number }

const homes = new Map<string, House>([
  ['0125536', { anchor: -8586.37, count: 4, edge: 0, outline: 'plain', trim: 0x3f3a3b,
    paint: 0xe9e5d7, roof: 'flat', eave: 33.07, peak: 33.26, door: 8.58, garage: 1.98, cut: 3.51, reach: 7.82,
    enamel: 0xd7d8d6, span: 2.37, width: 1.79, recess: 0 }],
  ['0059415', { anchor: -8589.08, count: 13, edge: 0, end: 3, outline: 'plain', trim: 0x39312c,
    paint: 0x8c5c4e, roof: 'flat', eave: 36.51, peak: 36.7, door: 0.98, garage: 4.46, cut: 3.89, reach: 9.41,
    enamel: 0x704e44, span: 4.37, width: 1.48, recess: 0 }],
  ['0048788', { anchor: -8597.97, count: 12, edge: 4, end: 6, outline: 'plain', trim: 0x60554d,
    paint: 0xc0b7a3, roof: 'flat', eave: 36.55, peak: 37.14, door: 6.62, garage: 2.87, cut: 3.76, reach: 8.5,
    enamel: 0xe0d9cc, span: 4.72, width: 1.88, recess: 0 }],
  ['0117939', { anchor: -8590.35, count: 8, edge: 0, outline: 'plain', trim: 0x8291a3,
    paint: 0xeeeada, roof: 'flat', eave: 36.65, peak: 37.56, door: 1.26, garage: 4.61, cut: 5.56, reach: 8.84,
    enamel: 0xd2cbbd, span: 3.89, width: 1.19, recess: 0 }],
  ['0073086', { anchor: -8590.35, count: 12, edge: 0, outline: 'plain', trim: 0x838b93,
    paint: 0xb9c6d2, roof: 'flat', eave: 36.77, peak: 37.49, door: 6.77, garage: 2.47, cut: 1.75, reach: 8.81,
    enamel: 0xbdc4c8, span: 4.35, width: 1.48, recess: 0 }],
  ['0101495', { anchor: -8606.0, count: 6, edge: 2, end: 5, outline: 'plain', trim: 0xd9c997,
    paint: 0xeeeae2, roof: 'gable', eave: 36.6, peak: 37.7, door: 6.41, garage: 2.94, cut: 2.3, reach: 8.59,
    enamel: 0xe0d9c8, span: 4.35, width: 1.31, recess: 0 }],
  ['0135910', { anchor: -8599.1, count: 4, edge: 0, outline: 'plain', trim: 0xe7e5dd,
    paint: 0x989c9c, roof: 'flat', eave: 34.04, peak: 34.23, door: 6.49, garage: 2.19, cut: 1.98, reach: 7.92,
    enamel: 0xc5c7c8, span: 3.97, width: 1.45, recess: 0 }],
  ['0153187', { anchor: -8600.11, count: 4, edge: 0, outline: 'plain', trim: 0xf6f4eb,
    paint: 0xd9b76f, roof: 'flat', eave: 34.45, peak: 35.04, door: 0.89, garage: 6.42, cut: 6.27, reach: 7.85,
    enamel: 0xd4b572, span: 2.39, width: 1.54, recess: 0 }],
  ['0153855', { anchor: -8608.88, count: 4, edge: 2, outline: 'plain', trim: 0x722d37,
    paint: 0xede7d8, roof: 'flat', eave: 34.1, peak: 35.29, door: 7.43, garage: 2.32, cut: 2.21, reach: 7.9,
    enamel: 0xe3ddcf, span: 2.41, width: 1.43, recess: 0 }],
  ['0124648', { anchor: -8609.78, count: 4, edge: 2, outline: 'plain', trim: 0x403b39,
    paint: 0xc4bdb0, roof: 'flat', eave: 34.57, peak: 35.15, door: 3.35, garage: 9, cut: 8.95, reach: 8.03,
    enamel: 0xa09990, span: 4.17, width: 1.35, recess: 1.42 }],
])

export const irving42WestSite = (id: string) => homes.has(id)

function tall(w: Wall, h: House, id: string, parts: Part[], near: boolean) {
  const { paint, eave, trim, door, width } = h, y = w.b.at(...point(w, door, 0))
  const brown = id === '0059415', twin = id === '0048788', blue = id === '0073086'
  if (h.roof === 'gable') saddle(panel(w, 0.28, 3.96, 0.54), parts, eave, h.peak, 5.8, 0x686364, paint)
  else block(w, parts, w.len / 2, w.len, 0.03, 0.34, eave, h.peak, paint)
  if (brown) {
    const walls = bay(w, [[3.11, -0.02], [3.11, 0.61], [3.52, 1.15], [5.27, 1.15],
      [6.4, 0.44], [6.4, -0.02]], y + 2.82, eave, paint, parts)
    if (!near) return
    for (const t of [y + 3.14, y + 6.17]) {
      for (const a of walls.slice(2, 4)) windowPane(a, a.len / 2, t + 0.29, a.len - 0.22, 1.82, 2, 0.05, ivory)
      windowPane(w, 2.13, t, 1.73, 1.89, 2, 0.042, iron)
      balcony(panel(w, 0.11, 3.11, 0), 2.99, t - 0.08, iron, false)
    }
  } else {
    const left = blue || id === '0101495'
    const x = left ? 2.12 : 5.35
    const spans = twin ? [1.82, 5.95] : [x]
    for (const u of spans) {
      const a = projection(w, parts, u, twin ? 3.21 : 3.68, y + 2.68, eave, paint)
      if (!near) continue
      for (const t of [y + 3.46, y + 6.45]) {
        if (twin) a.face('flat', trim, 0.48, t - 0.49, a.len - 0.96, 0.49, 0.046)
        windowPane(a, a.len / 2, t, twin ? 2.23 : 1.79, 1.54, twin ? 2 : 3, 0.059, ivory)
        if (!twin) a.ledge(trim, a.len / 2, t - 0.075, 2.07, 0.1, 0.31, 0.12)
      }
    }
    if (!near) return
    if (twin) {
      for (let j = 0; j < 37; j++) w.ledge(0xa29884, w.len / 2, y + j * 0.24, w.len, 0.021, 0.027, 0.011)
    } else {
      const u = left ? w.len - 1.81 : 1.76
      for (const t of [y + 2.96, y + 6.08]) windowPane(w, u, t, 2.29, 1.89, 3, 0.072, blue ? ivory : trim)
      balcony(panel(w, u - 1.38, u + 1.38, 0), 2.76, y + 2.88, blue ? 0x767b83 : ivory, !blue)
    }
  }
  if (brown || blue) gate(w, door, width, iron, true)
  else crossGate(w, h, !twin)
  const base = drive(w, h)
  if (!brown && !twin) paneled(w, h.garage, h.span, base, trim, h.enamel)
  if (blue) for (const x of [5.37, 7.69]) shrub(w, x, 0.85, 2.36)
}

function low(w: Wall, h: House, id: string, parts: Part[], near: boolean) {
  const { door, width, eave, peak, paint, trim, garage, span } = h, x = w.len / 2
  const y = w.b.at(...point(w, door, 0)), corner = id === '0124648'
  block(w, parts, x, w.len, 0.035, 0.27, eave, peak, paint)
  if (id === '0153855') block(w, parts, 3.61, 0.67, 0.26, 0.42, eave - 0.56, peak + 0.09, paint)
  if (id === '0135910') block(w, parts, 0.48, 0.96, 0, 1.47, peak, 35.16, ivory)
  if (corner) {
    block(w, parts, door, 1.46, 0, 1.42, y + 2.74, eave, paint)
    block(w, parts, 6.06, 1.18, 0, 1.42, y + 5.7, eave, paint)
    block(w, parts, 6.06, 1.18, 0, 1.42, y - 1.24, y + 2.43, paint)
  }
  if (!near) return
  if (corner) {
    const recessed = panel(w, 0, w.len, -1.42)
    entry(recessed, door, width, 2.29, trim)
    windowPane(recessed, 6.06, y + 2.45, 1.13, 3.19, 1, 0.051, trim)
    roundel(w, 4.78, y + 5.19, 0.29, 8, 0.063)
    roundel(w, 1.36, y + 2.3, 0.28, 8, 0.063)
    for (const s of [-1, 1]) {
      const u = door + s * 0.73
      w.b.triangle('flat', paint, w.pt(u, y + 2.76, 0.012), w.pt(u, y + 2.33, 0.012),
        w.pt(u - s * 0.43, y + 2.76, 0.012))
    }
    for (const u of [1.21, 9.14]) windowPane(w, u, y + 3.62, 1.94, 1.69, 3, 0.06, trim)
    const bands = [[0, door - 0.73], [door + 0.73, 5.47], [6.65, w.len]]
    for (const [l, r] of bands)
      for (let i = 0; i < 37; i++) w.ledge(0x9b958d, (l + r) / 2, y + i * 0.176, r - l, 0.015, 0.02, 0.018)
    drive(w, h)
  } else if (id === '0125536') {
    driveway(w, 3.58, h.cut, h.reach, 0xc3beb7, 6.16)
    for (const u of [garage, 5.18]) paneled(w, u, span, w.b.at(...point(w, u, 0)), h.enamel, h.enamel)
    for (const [u, size] of [[2.27, 1.86], [7.18, 2.74]]) {
      windowPane(w, u, y + 3.21, size, 1.69, 3, 0.064, iron)
      balcony(panel(w, u - 1, u + 1, 0), size + 0.41, y + 3.15, iron, false)
    }
    w.ledge(0xd6cca9, x, eave - 0.23, w.len, 0.16, 0.43, 0.2)
    gate(w, door, width, iron, true)
    windowPane(w, 7.14, y + 1.03, 0.83, 1.26, 4, 0.07, iron)
  } else {
    const gold = id === '0153187', gray = id === '0135910'
    crossGate(w, h)
    const base = drive(w, h)
    paneled(w, garage, span, base, trim, h.enamel)
    if (gold) windowPane(w, garage, base + 1.27, span - 0.15, 0.4, 3, 0.17, trim)
    const u = gold ? 2.41 : 6.11
    if (gray) {
      for (const t of [2.76, 5.49]) w.ledge(trim, x, y + t, w.len, 0.37, 0.12, 0.05)
      for (let i = 0; i < 11; i++) w.ledge(0x686f70, x, y + 3.01 + i * 0.22, w.len, 0.021, 0.031, 0.022)
    } else {
      windowPane(w, gold ? 1.85 : 6.46, y + 1.06, 0.62, 1.22, 3, 0.068, iron)
      for (const s of [-1, 1]) roundel(w, garage + s * 1.69, y + 1.38, 0.17, 4, 0.061)
    }
    if (gold) for (const t of [2.67, 5.19, 6.14]) w.ledge(trim, x, y + t, w.len, 0.16, 0.14, 0.06)
    windowPane(w, u, y + 3.09, 2.57, 1.83, 3, 0.071, trim)
    windowPane(w, gold ? 7.31 : 1.57, y + 3.31, 1.63, 1.57, 2, 0.071, trim)
  }
}

export function irving42West(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const end = h.end ?? (h.edge + 1) % p.length
  const w = new Wall(b, ...p[h.edge], ...p[end])
  const ring = [p[h.edge], ...p.slice(end, h.edge > end ? h.edge : p.length)]
  if (h.edge < end) ring.push(...p.slice(0, h.edge))
  if (id === '0124648') {
    const notch = (x: number, half: number) => [point(w, x - half, 0), point(w, x - half, -1.42),
      point(w, x + half, -1.42), point(w, x + half, 0)]
    ring.splice(1, 0, ...notch(h.door, 0.73), ...notch(6.06, 0.59))
  }
  shell(b, parts, ring, lot.base - 0.93, h.eave, h.paint)
  if (h.eave > 35) tall(w, h, id, parts, near)
  else low(w, h, id, parts, near)
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
