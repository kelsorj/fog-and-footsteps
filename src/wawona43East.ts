import { type Batch, type Building, Wall } from './geometry'
import { arch, iron, ivory, panel, paneled, point, railing, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, gate, projection } from './surveyDetails'
import { avenueSteps, balcony, garageArch, roomRoof } from './rowHouse'
import type { Access } from './portalSteps'
import { driveway } from './forestView'
import { gallery, meshFence, pairedCap, pairedRooms, pairDrive, pairEntry, shutters, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

const homes = new Map<string, PairHouse>([
  ['0118979', { anchor: -8938.13, count: 6, edge: 3, outline: 'plain', trim: 0xf8f7ed,
    paint: 0xbab7ae, roof: 'hip', eave: 26.45, peak: 27.61, door: 0.72, garage: 3.18, cut: 1.83, reach: 3.42,
    enamel: 0xf4efe2, span: 2.65, width: 1.32, recess: 0 }],
  ['0115152', { anchor: -8939.61, count: 8, edge: 4, outline: 'plain', trim: 0xf5f3ec,
    paint: 0xd2cabb, roof: 'hip', eave: 26.41, peak: 27.63, door: 0.64, garage: 1.89, cut: 0.52, reach: 3.18,
    enamel: 0xe7e1d6, span: 2.68, width: 1.14, recess: 0 }],
  ['0111792', { anchor: -8940.4, count: 6, edge: 4, outline: 'plain', trim: 0xf6f3e4,
    paint: 0x74655d, roof: 'slope', eave: 26.43, peak: 27.39, door: 0.71, garage: 3.15, cut: 2.33, reach: 2.69,
    enamel: 0xe6e0d3, span: 2.75, width: 1.31, recess: 0 }],
  ['0123182', { anchor: -8941.3, count: 6, edge: 4, outline: 'plain', trim: 0xf9f7ed,
    paint: 0xe9e2d2, roof: 'hip', eave: 26.35, peak: 27.62, door: 0.54, garage: 3.07, cut: 1.75, reach: 3.61,
    enamel: 0xf4f1e8, span: 2.75, width: 1.05, recess: 0 }],
  ['0081864', { anchor: -8940.3, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xf9f6ef,
    paint: 0x55595f, roof: 'hip', eave: 26.16, peak: 27.32, door: 0.99, garage: 3.4, cut: 2.04, reach: 3.28,
    enamel: 0xeceae4, span: 2.48, width: 1.34, recess: .38 }],
  ['0103367', { anchor: -8944.52, count: 8, edge: 2, outline: 'plain', project: 'right', trim: 0xf9f7f1,
    paint: 0x4c535f, roof: 'hip', eave: 26.02, peak: 27.06, door: 5.84, garage: 1.88, cut: 1.36, reach: 3.73,
    enamel: 0xeadfd5, span: 2.81, width: 1.33, recess: .46 }],
  ['0112258', { anchor: -8944.42, count: 8, edge: 2, outline: 'plain', project: 'right', trim: 0xf8f5e8,
    paint: 0xeae5d8, roof: 'flat', eave: 25.88, peak: 26.86, door: 5.55, garage: 1.83, cut: 1.66, reach: 4.74,
    enamel: 0xe2dac8, span: 2.86, width: 1.38, recess: .38 }],
  ['0087271', { anchor: -8945.23, count: 8, edge: 2, outline: 'plain', project: 'right', trim: 0x494b48,
    paint: 0xedeade, roof: 'gable', eave: 25.76, peak: 27.06, door: 5.73, garage: 1.98, cut: 1.81, reach: 4.71,
    enamel: 0x41443b, span: 2.77, width: 1.34, recess: .48 }],
  ['0110824', { anchor: -8945.71, count: 8, edge: 1, outline: 'plain', project: 'right', trim: 0xfefef7,
    paint: 0xb6cde1, roof: 'flat', eave: 25.62, peak: 26.5, door: 5.58, garage: 1.95, cut: 1.49, reach: 4.91,
    enamel: 0xeae6df, span: 2.77, width: 1.36, recess: .68 }],
  ['0099803', { anchor: -8946.73, count: 8, edge: 2, outline: 'plain', project: 'right', trim: 0xf5f0e8,
    paint: 0xafa083, roof: 'gable', eave: 25.39, peak: 26.75, door: 5.79, garage: 1.95, cut: 2.11, reach: 4.84,
    enamel: 0xded7c7, span: 2.82, width: 1.33, recess: .6 }],
  ['0110097', { anchor: -8947.6, count: 8, edge: 2, outline: 'plain', project: 'right', trim: 0xfff9ef,
    paint: 0xe6decd, roof: 'flat', eave: 25.28, peak: 26.3, door: 5.55, garage: 1.89, cut: 1.91, reach: 4.84,
    enamel: 0xede8da, span: 2.76, width: 1.38, recess: .31 }],
  ['0102697', { anchor: -8949.51, count: 8, edge: 2, outline: 'plain', project: 'right', trim: 0xf4eee4,
    paint: 0xc4c2ac, roof: 'hip', eave: 25.04, peak: 26.18, door: 5.89, garage: 1.97, cut: 2.5, reach: 4.29,
    enamel: 0xeee9dd, span: 2.78, width: 1.42, recess: .43 }],
])

const corner = '0118979', porch = '0115152', brown = '0111792', lace = '0123182'
const twin = '0081864', charcoal = '0103367', ivoryStep = '0112258', green = '0087271'
const blue = '0110824', taupe = '0099803', cream = '0110097', sage = '0102697', sloat = '0117509'

export const wawona43EastSite = (id: string) => homes.has(id) || id === sloat

function stack(w: Wall, parts: Part[], h: PairHouse, x: number) {
  const top = h.peak + 0.47
  block(w, parts, x, 0.77, -0.34, 0.79, h.eave - 0.12, top, h.paint)
  w.ledge(h.paint, x, top, 0.86, 0.14, 0.86, -0.74)
  w.ledge(iron, x, top + 0.21, 0.26, 0.36, 0.26, -0.74)
  w.ledge(iron, x, top + 0.39, 0.45, 0.07, 0.46, -0.74)
}

// The first four lots leave a slot beside the main room. Use the rear
// edge of the slot for the landing so the steps follow the side wall.
function sideEntries(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean, access?: Access) {
  const { p, id } = lot
  const w = id === porch ? panel(new Wall(b, ...p[4], ...p[5]), 0, 6.38, 0)
    : new Wall(b, ...p[h.edge], ...p[h.edge + 1])
  const j = id === corner ? 1 : 2
  const at = new Wall(b, ...p[j], ...p[j + 1])
  const { eave, paint, trim, garage } = h
  const y = eave - 2.84, half = w.len / 2
  shell(b, parts, p, lot.base - 1, eave, paint)
  if (id === porch) {
    const face = panel(w, 1.76, w.len, 0.59)
    roomRoof(face, parts, h, 'hip', 0x554d45, h.peak, 4.39)
    roomRoof(panel(w, 0, 1.76, 0), parts, h, 'hip', 0x554d45, h.peak - 0.32, 4.21)
  } else roomRoof(w, parts, h, h.roof, id === brown ? 0x5d554f : 0x68645f, h.peak, 4.53)
  if (id !== brown) {
    const run = id === corner ? 3.49 : id === lace ? 3.61 : 4.14
    avenueSteps(at, h, y, run, Math.hypot(p[j + 1][0] - p[h.edge][0], p[j + 1][1] - p[h.edge][1]),
      near, access, -1, 0x908173)
    block(w, parts, w.len - 0.48, 0.97, 0.22, 0.94, y - 0.19, h.peak + 0.69, paint)
  } else {
    block(w, parts, -0.71, 1.52, 0, 1.17, lot.base - 0.31, y + 0.78, paint)
    stack(w, parts, h, w.len - 0.54)
  }
  if (id === corner) meshFence(panel(w, 0.09, w.len, h.reach), parts, near, 0x898580)
  if (!near) return
  const floor = id === porch ? pairDrive(new Wall(b, ...p[6], ...p[7]), h, h.enamel, 2)
    : pairDrive(w, h, id === brown ? 0x897f74 : h.enamel, 0)
  if (id === corner) {
    garageArch(w, garage, h.span, floor, paint)
    w.ledge(ivory, half, y, w.len, 0.18, 0.14, 0.053)
    windowPane(w, 1.63, y + 0.39, 2.71, 1.94, 4, 0.061)
    const flank = new Wall(b, ...p[0], ...p[1])
    for (const x of [1.84, 5.87, 8.98]) windowPane(flank, x, y + 0.62, 1.28, 1.75, 2, 0.076)
    const landing = new Wall(b, ...p[2], ...p[3])
    windowPane(landing, 3.19, y + 0.41, 1.06, 1.94, 1, 0.07)
    for (const x of [0.65, 5.25]) shrub(w, x, 0.74, 1.13)
    for (const s of [-1, 1]) w.ledge(ivory, garage + s * 0.68, floor + 1.08, 0.081, 2.15, 0.064, 0.11)
  } else if (id === porch) {
    const bay = new Wall(b, ...p[6], ...p[7])
    windowPane(bay, 1.89, y + 0.53, 2.88, 1.75, 3, 0.065)
    windowPane(w, 0.94, y + 0.24, 1.21, 2.07, 1, 0.061)
    w.ledge(paint, 0.52, y, 3.53, 0.17, 0.89, 0.32)
    railing(w, 0.52, y, 3.49, 0.76)
    for (const x of [1.59, 5.49]) shrub(w, x, 0.98, 2.45)
  } else if (id === brown) {
    arch(w, -0.71, floor, 0.65, 2.18, 0.29, 0.035, paint, iron)
    gate(w, -0.71, 1.31, iron, true)
    windowPane(w, garage, floor + 1.47, 2.54, 0.45, 2, 0.136, ivory)
    driveway(w, -0.71, -0.71, h.reach, 0xb8aa9b, 1.45)
    gallery(w, eave)
    for (const x of [1.61, 4.57]) windowPane(w, x, y + 0.11, 1.34, 2.22, 2, 0.077)
    for (const x of [1.1, 5.29]) shrub(w, x, 0.78, 0.67)
    b.post(0x644936, ...w.pt(5.78, floor, 1.89), 2.27, 0.12)
    b.solid('crown', 0x3d5837, ...w.pt(5.78, floor + 2.51, 1.89), 2.49, 2.64, 2.51)
  } else {
    for (const s of [-1, 1]) {
      const x = garage + s * 0.86
      windowPane(w, x, y + 0.14, 1.28, 2.18, 2, 0.065)
      windowPane(w, garage + s * 0.59, floor + 1.72, 1.02, 0.33, 3, 0.14)
      const u = garage + s * 1.62
      for (const sign of [-1, 1])
        b.rod(trim, w.pt(u + sign * 0.2, floor + 0.14, 0.09), w.pt(u - sign * 0.2, floor + 2.12, 0.09), 0.071)
      for (let j = 0; j < 14; j++) w.ledge(trim, garage + s * 1.76, y + 0.21 + j * 0.153, 0.41, 0.12, 0.078, 0.091)
    }
    balcony(w, 4.04, y, trim, false)
    for (let j = 0; j < 12; j++) {
      const x = half - 1.75 + j * 0.31
      for (const sign of [-1, 1])
        b.rod(trim, w.pt(x + sign * 0.14, y + 0.19, 0.58), w.pt(x - sign * 0.14, y + 0.69, 0.58), 0.032)
    }
    w.ledge(paint, -0.56, y + 0.06, 1.23, 0.42, 1.08, -0.48)
  }
}

function pair(b: Batch, lot: Building, parts: Part[], h: PairHouse, near: boolean) {
  const { id } = lot, { eave, paint, trim, garage, reach } = h
  const tile = id === sage ? 0x76574b : 0x5c5753
  const { w, l, r } = id === charcoal || id === sage ? pairedCap(b, lot, parts, h, tile)
    : pairedRooms(b, lot, parts, h, tile, paint, 'hip')
  const a = w.len / 4
  if (id !== twin) stack(w, parts, h, 2 * a - 0.37)
  if (id === green || id === blue || id === taupe || id === cream || id === sage) {
    const x = id === sage ? w.len - 0.17 : 0.14, y = b.at(...point(w, x, reach))
    const height = id === sage ? 0.73 : id === taupe ? 0.6 : 0.34
    const color = id === sage ? 0x3e582b : id === taupe ? 0x947057 : 0xa5513e
    block(w, parts, x, 0.23, reach, reach, y - 0.32, y + height, color)
    if (near && id === sage) for (let j = 0; j < 5; j++) shrub(w, x, j * 0.83 + 0.41, height + 0.16)
  }
  if (!near) return
  const y = eave - 2.47, wide = id === twin ? 1.58 : 2.14
  const right = id === twin ? 2.11 : id === sage ? 1.34 : 1.47
  const border = id === green ? 0xc4c3b7 : trim
  if (id === taupe) for (let j = 0; j < 10; j++) l.ledge(paint, a, eave - 0.12 - j * 0.283, l.len, 0.269, 0.058, 0.04)
  windowPane(l, a, y, wide, 1.85, id === twin || id === sage ? 2 : 3, 0.089, border)
  if (id !== twin) l.ledge(trim, a, y + 0.41, wide, 0.095, 0.073, 0.18)
  windowPane(r, a, y + 0.14, right, 1.71, id === twin ? 3 : 2, 0.066, trim)
  if (id === twin || id === taupe) r.ledge(trim, a, y + 0.55, right, 0.092, 0.069, 0.16)
  if (id === green || id === ivoryStep || id === sage)
    shutters(r, y + 0.09, right, id === green ? 0x344642 : ivory, true)
  if (id === taupe || id === green || id === charcoal) {
    const room = id === charcoal ? l : r
    for (const x of [a - 0.71, a, a + 0.71]) room.ledge(id === green ? iron : trim, x, y - 0.1, 0.12, 0.26, 0.38, 0.14)
  }
  if (id === twin) pairDrive(w, { ...h, garage: 6.17, cut: 5.09 }, ivory, 2)
  const infill = id === taupe ? 0x8e816c : id === charcoal || id === green ? ivory : h.enamel
  const lights = [green, cream, sage].includes(id) ? 0 : id === twin ? 2 : 3
  const floor = pairDrive(w, h, infill, lights)
  if (id === cream || id === sage) {
    // The single dark light sits in the middle panel.
    windowPane(w, garage, floor + 1.39, 0.82, 0.43, 1, 0.136, infill)
  }
  if (id === blue) {
    const back = panel(w, 0, w.len, -(h.recess ?? 0))
    for (let j = 0; j < 16; j++) {
      const dot = (k: number) => l.pt(l.len - 0.46 + 0.23 * Math.cos(k * Math.PI / 8),
        y + 1.19 + 0.23 * Math.sin(k * Math.PI / 8), 0.057)
      b.triangle('flat', ivory, l.pt(l.len - 0.46, y + 1.19, 0.057), dot(j), dot(j + 1))
    }
    arch(back, h.door, floor, h.width / 2, 2.02, 0.28, 0.044, paint, 0x708c75)
    driveway(w, h.door, h.door, reach, 0xb5a59b, h.width)
    for (const x of [4.39, 6.85]) shrub(w, x, 0.72, 0.64)
  } else {
    pairEntry(w, h, id === ivoryStep ? 'cross' : [sage, twin, green].includes(id) ? 'round' : 'bars')
    if (id === sage || id === green) {
      for (const x of [4.14, 4.93, 6.95]) shrub(w, x, 0.51, 0.78)
      w.ledge(0x914a3b, 4.41, floor + 0.1, 1.26, 0.22, 0.35, 1.01)
    }
  }
}

function sloatCorner(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p, front = new Wall(b, ...p[2], ...p[3]), side = new Wall(b, ...p[5], ...p[0])
  const paint = 0xe5e2d8
  shell(b, parts, p, 18.02, 25.38, paint)
  const box = projection(front, parts, 5.54, 4.35, 22.07, 25.51, paint)
  block(front, parts, 7.39, 0.82, -2.59, 0.88, 21.93, 26.27, paint)
  if (!near) return
  windowPane(front, 1.86, 22.96, 1.48, 1.38, 2, 0.069)
  windowPane(box, 2.17, 22.71, 3.08, 1.69, 1, 0.071)
  const y = b.at(...point(front, 1.86, 0))
  gate(front, 1.86, 1.62, iron, true)
  arch(front, 1.86, y, 0.94, 2.15, 0.73, 0.041, iron, 0x26262c)
  driveway(front, 1.86, 1.86, 8.48, 0xb57862, 1.45)
  windowPane(front, 5.44, y + 1.24, 1.01, 0.71, 2, 0.065)
  const forward = new Wall(b, ...p[3], ...p[4])
  windowPane(forward, 1.32, 22.91, 1.23, 1.48, 2, 0.07)
  windowPane(forward, 3.61, 19.68, 1.46, 1.44, 4, 0.07)
  for (const u of [1.79, 5.27]) {
    windowPane(side, u, 22.83, 1.41, 1.44, 2, 0.065)
    paneled(side, u, 2.84, b.at(...point(side, u, 0)), iron, 0x454648)
    driveway(side, u, u, 7.57, 0xaca291, 3.32)
  }
}

export function wawona43East(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { p, id } = lot
  const parts: Part[] = []
  if (id === sloat) {
    if (p.length !== 6 || p[0][0] !== -8945.16) return
    sloatCorner(b, lot, parts, near)
  } else {
    const h = homes.get(id)
    if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
    if ([corner, porch, brown, lace].includes(id)) sideEntries(b, lot, parts, h, near, access)
    else pair(b, lot, parts, h, near)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
