import { type Batch, type Building, Wall } from './geometry'
import { arch, garage, iron, ivory, panel, point, railing, shrub, volume, windowPane, type Part } from './houseDetails'
import { block, gate } from './surveyDetails'
import { driveway } from './forestView'
import { rowHouse, roomRoof, shortHip, type AvenueHouse as House } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { saddle } from './escondido'
import { shutters } from './yorbaRow'

// On a few parcels the footprint follows the small offsets of the upper
// rooms. Span their full width at grade before projecting the upper bay.
type Site = House & { end?: number; side?: number }
const homes = new Map<string, Site>([
  ['0111507', { anchor: -8662.95, count: 5, edge: 0, outline: 'plain', project: 'left', trim: 0x694437, side: 2, end: 2,
    paint: 0xe9e0cf, roof: 'flat', eave: 33.69, peak: 34.36, door: 6.43, garage: 2.09, cut: 3.52, reach: 9.84,
    enamel: 0xd1c9b9, span: 2.62, width: 1.1, recess: 0 }],
  ['0126170', { anchor: -8664.23, count: 4, edge: 0, outline: 'plain', project: 'left',
    paint: 0xe7e2d4, roof: 'gable', eave: 33.81, peak: 35.31, door: 5.49, garage: 1.84, cut: 2.02, reach: 10.41,
    enamel: 0xb29581, span: 2.62, width: 1.49, recess: 0 }],
  ['0116923', { anchor: -8664.59, count: 4, edge: 0, outline: 'plain', project: 'left',
    paint: 0xdeb154, roof: 'hip', eave: 33.96, peak: 35.57, door: 5.77, garage: 2.03, cut: 2.04, reach: 10.05,
    enamel: 0xe3c37a, span: 2.62, width: 1.43, recess: 0 }],
  ['0115688', { anchor: -8666.16, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x473535,
    paint: 0xc6bda8, roof: 'flat', eave: 34.31, peak: 34.72, door: 5.9, garage: 2.16, cut: 2.69, reach: 10.7,
    enamel: 0xc6b39b, span: 2.62, width: 1.52, recess: 0.53 }],
  ['0120429', { anchor: -8667.13, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x79443e,
    paint: 0xe4babb, roof: 'hip', eave: 34.28, peak: 35.52, door: 5.67, garage: 1.95, cut: 1.68, reach: 10.98,
    enamel: 0xc69083, span: 2.62, width: 1.69, recess: 0 }],
  ['0110402', { anchor: -8667.4, count: 4, edge: 0, outline: 'plain', project: 'left',
    paint: 0xe0ded9, roof: 'hip', eave: 34.46, peak: 35.06, door: 5.69, garage: 2.05, cut: 2.02, reach: 10.34,
    enamel: 0xd7d8d9, span: 2.62, width: 1.43, recess: 0 }],
  ['0119899', { anchor: -8669.14, count: 6, edge: 0, outline: 'plain', project: 'right', end: 3,
    paint: 0xd5e3d8, roof: 'gable', eave: 34.54, peak: 36.43, door: 5.51, garage: 1.82, cut: 1.71, reach: 10.66,
    enamel: 0xe5e9de, span: 2.62, width: 1.34, recess: 0 }],
  ['0116309', { anchor: -8669.9, count: 5, edge: 0, outline: 'plain', project: 'left', trim: 0x622d24, end: 2,
    paint: 0x726f62, roof: 'gable', eave: 34.57, peak: 35.68, door: 5.72, garage: 2.19, cut: 1.86, reach: 10.39,
    enamel: 0x4d5458, span: 2.62, width: 1.54, recess: 0 }],
  ['0060837', { anchor: -8670.34, count: 4, edge: 0, outline: 'plain', project: 'right',
    paint: 0xebe6d6, roof: 'hip', eave: 34.78, peak: 35.85, door: 5.71, garage: 1.97, cut: 1.95, reach: 11.03,
    enamel: 0xd3dce3, span: 2.62, width: 1.45, recess: 0 }],
  ['0118105', { anchor: -8671.26, count: 6, edge: 0, outline: 'plain', project: 'left', trim: 0xb39873, end: 3,
    paint: 0xe6d9bd, roof: 'gable', eave: 34.68, peak: 36.01, door: 5.69, garage: 2.02, cut: 1.46, reach: 10.66,
    enamel: 0xd1c3a8, span: 2.62, width: 1.51, recess: 0 }],
  ['0115821', { anchor: -8671.75, count: 4, edge: 0, outline: 'plain', project: 'left', trim: 0x893a34,
    paint: 0xa48881, roof: 'flat', eave: 34.79, peak: 35.17, door: 5.56, garage: 1.94, cut: 1.95, reach: 10.78,
    enamel: 0x906654, span: 2.62, width: 1.5, recess: 0 }],
  ['0123801', { anchor: -8672.79, count: 4, edge: 0, outline: 'plain', project: 'left',
    paint: 0xeee4d7, roof: 'hip', eave: 34.91, peak: 36.19, door: 5.77, garage: 1.88, cut: 1.6, reach: 11.11,
    enamel: 0xb6a78c, span: 2.62, width: 1.76, recess: 0 }],
  ['0087747', { anchor: -8672.92, count: 10, edge: 0, outline: 'plain', project: 'left', trim: 0x406e64,
    paint: 0xcbdbab, roof: 'hip', eave: 34.91, peak: 35.56, door: 5.63, garage: 1.99, cut: 3.01, reach: 10.33,
    enamel: 0x538479, span: 2.62, width: 1.42, recess: 0.45 }],
  ['0112662', { anchor: -8674.64, count: 10, edge: 0, outline: 'plain', project: 'right',
    paint: 0xf2f1ef, roof: 'gable', eave: 35.13, peak: 37.19, door: 5.64, garage: 1.99, cut: 3.01, reach: 11.16,
    enamel: 0x5f6468, span: 2.62, width: 1.28, recess: 0 }],
  ['0074944', { anchor: -8675.23, count: 8, edge: 0, outline: 'plain', project: 'left',
    paint: 0xcec4a9, roof: 'hip', eave: 35.36, peak: 36.52, door: 5.72, garage: 1.79, cut: 2.08, reach: 11.11,
    enamel: 0xc6bba1, span: 2.62, width: 1.42, recess: 0.45 }],
  ['0094391', { anchor: -8676.09, count: 6, edge: 0, outline: 'plain', project: 'left', trim: 0x5c5142,
    paint: 0xbaa883, roof: 'gable', eave: 35.32, peak: 36.97, door: 5.68, garage: 1.94, cut: 3.16, reach: 11.09,
    enamel: 0xc6ad8d, span: 2.62, width: 1.56, recess: 0 }],
  ['0059624', { anchor: -8676.7, count: 4, edge: 0, outline: 'plain', project: 'left',
    paint: 0xebe4d6, roof: 'hip', eave: 35.96, peak: 37.42, door: 5.68, garage: 1.96, cut: 2.22, reach: 11.01,
    enamel: 0xdeded7, span: 2.62, width: 1.46, recess: 0 }],
  ['0112918', { anchor: -8676.92, count: 4, edge: 0, outline: 'plain', project: 'left',
    paint: 0xebeeeb, roof: 'hip', eave: 36.85, peak: 37.78, door: 5.48, garage: 2.15, cut: 2.07, reach: 10.39,
    enamel: 0xd0d2d3, span: 2.62, width: 1.3, recess: 0 }],
  ['0114247', { anchor: -8678.0, count: 4, edge: 0, outline: 'plain', project: 'right',
    paint: 0xdec8ab, roof: 'gable', eave: 36.82, peak: 38.28, door: 5.78, garage: 2.25, cut: 2.99, reach: 10.51,
    enamel: 0xe2dbd2, span: 2.62, width: 1.66, recess: 0 }],
  ['0124002', { anchor: -8678.78, count: 4, edge: 0, outline: 'plain', project: 'left',
    paint: 0xe2dcd3, roof: 'hip', eave: 37.7, peak: 38.94, door: 5.62, garage: 1.87, cut: 2.54, reach: 10.65,
    enamel: 0xcdada0, span: 2.62, width: 1.43, recess: 0.43 }],
  ['0117691', { anchor: -8678.85, count: 4, edge: 0, outline: 'plain', project: 'left',
    paint: 0xe9e7dc, roof: 'flat', eave: 37.93, peak: 38.36, door: 5.81, garage: 2.14, cut: 1.2, reach: 10.07,
    enamel: 0xe5e5e4, span: 2.62, width: 1.51, recess: 0.46 }],
  ['0118853', { anchor: -8680.07, count: 7, edge: 0, outline: 'plain', project: 'right', end: 4,
    paint: 0xecd3a9, roof: 'gable', eave: 38.37, peak: 40.41, door: 5.79, garage: 1.95, cut: 2.86, reach: 10.36,
    enamel: 0xe9cd90, span: 2.62, width: 1.63, recess: 0.34 }],
  ['0122172', { anchor: -8680.55, count: 4, edge: 0, outline: 'plain', project: 'left',
    paint: 0xccc2aa, roof: 'hip', eave: 38.66, peak: 40.19, door: 5.87, garage: 2.01, cut: 2.09, reach: 10.13,
    enamel: 0x8c5546, span: 2.62, width: 1.56, recess: 0 }],
  ['0125058', { anchor: -8694.4, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0x483f39, side: 5,
    paint: 0xeee8d8, roof: 'gable', eave: 39.04, peak: 40.32, door: 2.2, garage: 5.58, cut: 6.41, reach: 10.01,
    enamel: 0xcdbbaa, span: 2.62, width: 1.34, recess: 0 }],
])

export const quintaraWestSite = (id: string) => homes.has(id)

const galleries = new Set(['0110402', '0087747', '0112918'])
const rails = new Map([
  ['0126170', 0x665e54], ['0116923', ivory], ['0115688', iron], ['0120429', 0xb29c89],
  ['0116309', iron], ['0118105', 0xb39b75], ['0115821', 0x774441], ['0123801', 0xbfa277],
  ['0112662', ivory], ['0074944', ivory], ['0114247', ivory], ['0117691', ivory],
])

function roofline(w: Wall, left: Wall, right: Wall, parts: Part[], h: Site, id: string) {
  const { eave, peak, paint, roof } = h
  const tile = id === '0126170' ? 0x793e35 : id === '0116309' ? 0xb8774e :
    ['0059624', '0087747', '0114247', '0125058'].includes(id) ? 0x966247 :
    id === '0122172' ? 0x696b53 : 0x535151
  if (galleries.has(id)) {
    saddle(panel(w, 0, w.len, 0.68), parts, eave, peak + 0.24, 3.3, tile, paint, true)
  } else if (roof === 'flat') {
    roomRoof(left, parts, h, 'flat')
    roomRoof(right, parts, h, 'flat', tile, peak - 0.12)
  } else {
    const gableLeft = id === '0126170' || id === '0118105' || id === '0094391'
    const a = gableLeft ? left : right, b = gableLeft ? right : left
    if (roof === 'gable') roomRoof(a, parts, h, 'gable', tile)
    else shortHip(a, parts, h, tile)
    shortHip(b, parts, { ...h, peak: eave + (id === '0116923' || id === '0122172' ? 1.23 : 0.84) }, tile)
  }
  // The first high laser returns are several meters behind the eaves.
  // Keep the court opening in the rear wall behind the green gallery.
  if (id === '0087747') {
    block(w, parts, 2.21, 4.19, -4.88, 10.48, eave, 38.16, 0xe2e5be)
    block(w, parts, 5.71, 2.86, -9.52, 5.81, eave, 38.16, 0xe2e5be)
    block(w, parts, 5.74, 2.88, -4.88, 2.83, eave, 38.08, 0xe2e5be)
    roomRoof(panel(w, 0.18, 7.16, -4.88), parts, { ...h, eave: 38.16, paint: 0xe2e5be }, 'gable', tile, 38.67)
  }
  if (id === '0112662' || id === '0124002') {
    const white = id === '0112662'
    block(w, parts, 3.76, 7.14, -3.59, white ? 1.95 : 8.43, eave, white ? 37.72 : 40.42, paint)
    if (white) {
      block(w, parts, 2.09, 4.19, -5.54, 8.11, eave, 37.72, paint)
      block(w, parts, 5.61, 2.91, -9.39, 4.54, eave, 37.72, paint)
    }
  }
}

function balcony(w: Wall, span: number, y: number, color: number, cross: boolean) {
  const x = w.len / 2
  w.ledge(color, x, y - 0.066, span, 0.13, 0.61, 0.27)
  if (!cross) railing(w, x, y, span, 0.55, color)
  else {
    w.ledge(color, x, y + 0.86, span, 0.076, 0.074, 0.55)
    const n = Math.round(span / 1.14), step = span / n
    for (let i = 0; i < n; i++) {
      const u = x - span / 2 + step * i
      for (const sign of [0, 1])
        w.b.rod(color, w.pt(u, y + sign * 0.85, 0.55), w.pt(u + step, y + (1 - sign) * 0.85, 0.55), 0.064)
    }
  }
  for (const s of [-1, 1]) w.ledge(color, x + s * span / 2, y + 0.82, 0.062, 0.059, 0.55, 0.275)
}

function gallery(w: Wall, h: Site) {
  const y = h.eave - 2.94
  balcony(w, w.len - 0.22, y, ivory, true)
  for (const x of [0.2, w.len / 2, w.len - 0.2]) {
    for (const dx of [-0.16, 0.16]) {
      w.ledge(ivory, x + dx, y + 1.46, 0.069, 2.91, 0.08, 0.52)
      for (let i = 0; i < 4; i++) w.b.rod(ivory,
        w.pt(x + dx, y + 0.72 * i, 0.52), w.pt(x - dx, y + 0.72 * (i + 1), 0.52), 0.048)
    }
  }
  w.ledge(h.paint, w.len / 2, h.eave - 0.08, w.len, 0.17, 0.69, 0.29)
}

const shutter = new Map([
  ['0116923', ivory], ['0119899', 0xdce6d7], ['0060837', 0x8393a8], ['0123801', 0x526569],
])
function rooms(w: Wall, l: Wall, r: Wall, h: Site, id: string) {
  const { eave, paint } = h
  const y = eave - 2.38, lx = l.len / 2, rx = r.len / 2
  const rail = rails.get(id), shade = shutter.get(id)
  const bar = id === '0115821' || id === '0111507' || id === '0115688'
  if (id === '0114247') {
    for (const room of [l, r]) {
      for (let i = 0; i < 16; i++)
        room.ledge(i % 2 ? 0xd2bd9e : 0xeee2d0, room.len / 2, eave - 2.9 + i * 0.184, room.len, 0.18, 0.027)
    }
  }
  if (id === '0059624') {
    // The white eyebrow curves under the terra-cotta roof.
    for (let j = 0; j < 16; j++) {
      const a = j * Math.PI / 16, b = a + Math.PI / 16
      const tip = (t: number) => l.pt(lx + lx * Math.cos(t), eave + 0.53 * Math.sin(t), 0.075)
      l.b.triangle('flat', paint, l.pt(lx, eave, 0.075), tip(a), tip(b))
      l.b.rod(ivory, tip(a), tip(b), 0.085)
    }
  }
  const grid = id === '0111507'
  const wide = id === '0124002' || id === '0110402' || id === '0112918'
  if (id !== '0087747') windowPane(l, lx, y, h.side === 5 ? 1.41 : 1.99, rail ? 2.05 : 1.76, grid ? 7 : 2, 0, h.side || id === '0116309' ? h.trim : ivory)
  if (id === '0087747') {
    shutters(l, lx, y, 1.91, 0x4d6954)
    shutters(r, rx, y, 1.91, 0x4d6954)
  } else if (shade) shutters(r, rx, y, 1.58, shade, id === '0119899')
  else windowPane(r, rx, y, wide || h.side === 5 ? 1.94 : 1.43, 1.73, grid ? 6 : 2, 0,
    h.side || id === '0116309' ? h.trim : ivory)
  if (rail) balcony(l, id === '0115688' ? 3.38 : 2.31, y - 0.38, rail, id === '0116923' || id === '0123801' || id === '0074944')
  if (bar) {
    for (const room of [l, r]) room.ledge(h.trim ?? paint, room.len / 2, eave - 0.14, room.len, 0.123, 0.52, 0.2)
  }
  if (galleries.has(id)) gallery(w, h)
  if (['0112662', '0119899', '0118853', '0125058'].includes(id)) {
    for (const dx of [0.16, r.len - 0.16]) for (let i = 0; i < 5; i++)
      r.ledge(id === '0112662' ? 0xb6bac0 : ivory, dx, eave - 2.48 + 0.59 * i, 0.33, 0.32, 0.09, 0.048)
    if (!h.side) {
      r.ledge(paint, rx, y - 0.16, 1.91, 0.13, 0.48, 0.19)
      r.ledge(0x706859, rx, eave + 0.56, 0.39, 0.64, 0.071, 0.128)
      for (let i = 0; i < 4; i++) r.ledge(ivory, rx, eave + 0.32 + i * 0.15, 0.46, 0.044, 0.04, 0.19)
    }
  }
}

function openings(w: Wall, h: Site, lot: Building) {
  const { garage: g, door, width = 1.49, reach, cut, recess = 0, enamel, paint } = h
  const { id, p } = lot
  const floor = w.b.at(...point(w, g, 0))
  const framed = id === '0116923' || id === '0116309' || id === '0115821' || id === '0087747'
  garage(w, g, floor, 2.56, enamel, !framed && !['0094391', '0125058', '0111507'].includes(id))
  if (framed) {
    const trim = id === '0116309' ? iron : ivory
    for (let i = 0; i < 5; i++) w.ledge(trim, g, floor + 0.55 * i, 2.62, 0.093, 0.04, 0.105)
    for (const dx of [-1.27, 0, 1.27]) w.ledge(trim, g + dx, floor + 1.1, 0.09, 2.24, 0.04, 0.108)
  }
  if (id === '0112662' || id === '0114247' || id === '0117691') {
    const trim = id === '0112662' ? 0xa9adb0 : 0xd5d0c3
    for (const h of [0.55, 1.1, 1.65, 2.21]) w.ledge(trim, g, floor + h, 2.58, 0.069, 0.045, 0.12)
    w.ledge(trim, g, floor + 1.08, 0.078, 2.24, 0.042, 0.12)
  }
  const clay = id === '0125058' || id === '0120429'
  driveway(w, g, cut, reach, clay ? 0xbb826c : 0xb9b2a5, 2.84)
  const face = h.side ? new Wall(w.b, ...p[h.side], ...p[h.side + 1]) : w
  const back = panel(face, 0, face.len, -recess)
  const y = w.b.at(...point(back, door, 0))
  gate(back, door, width - 0.08, id === '0126170' || id === '0094391' || id === '0114247' ? ivory : iron, !recess)
  if (!h.side && !['0116309', '0115821', '0074944', '0117691'].includes(id))
    arch(back, door, y, width / 2, 2.08, 0.38, 0.071, paint, iron)
  driveway(face, door, door, h.side ? 6.47 : reach, 0xc2b8a8, width + 0.14)
  if (h.side) {
    const south = h.side === 5
    windowPane(w, south ? 1.97 : 5.96, floor + 1.07, 1.47, 0.89, 3, 0, h.trim)
    for (const x of south ? [1.12, 3.45, 5.8] : [2.44, 5.52, 9.43, 12.17])
      windowPane(face, x, h.eave - 2.29, 1.06, 1.51, 2, 0, h.trim)
    if (south) {
      const rear = new Wall(w.b, ...p[1], ...p[2])
      windowPane(rear, 2.65, h.eave - 2.1, 1.18, 1.23, 2)
    }
    for (const u of south ? [0.6, 2.99] : [4.48, 7.13]) shrub(w, u, 1.42, 0.92)
  }
  if (id === '0114247' || id === '0126170') {
    for (const x of [0.39, 4.03, 6.98]) shrub(w, x, 0.91, id === '0114247' ? 1.74 : 0.38)
  }
  if (id === '0116923' || id === '0118853')
    for (const x of [0.39, 3.66, 6.98]) driveway(w, x, x, reach - 2.68, 0x98574a, 0.68)
  if (['0119899', '0116309', '0123801', '0087747', '0112662', '0059624', '0117691', '0118853', '0122172'].includes(id)) {
    const high = id === '0059624' || id === '0122172'
    shrub(w, 3.96, 1.17, high ? 2.11 : 0.76)
    if (id !== '0116309') shrub(w, 7.04, 0.99, high ? 1.68 : 0.59)
  }
}

export function quintaraWest(b: Batch, lot: Building, near: boolean) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || h.count !== p.length || h.anchor !== p[0][0]) return
  const span = h.end ? { ...lot, p: [p[0], ...p.slice(h.end)] } : lot
  const parts: Part[] = []
  const { wall, left, right } = rowHouse(b, span, parts, galleries.has(id) ? { ...h, project: undefined } : h)
  roofline(wall, left, right, parts, h, id)
  if (id === '0111507') {
    // Fence along the corner yard, ending at the driveway.
    const y = b.at(...point(wall, 5.75, 6.56))
    parts.push(volume(wall, 5.75, 6.56, 4.1, 0.085, y - 0.36, y + 1.12))
    for (const u of [3.7, 5.75, 7.8]) wall.ledge(0x92928c, u, y + 0.43, 0.065, 1.44, 0.065, 6.56)
    wall.ledge(0x92928c, 5.75, y + 1.12, 4.1, 0.055, 0.055, 6.56)
    if (near) b.quad('chainLink', 0xffffff, wall.pt(3.7, y, 6.56), wall.pt(7.8, y, 6.56),
      wall.pt(7.8, y + 1.12, 6.56), wall.pt(3.7, y + 1.12, 6.56), [0, 0, 48, 14])
  }
  if (id === '0112662') {
    const y = b.at(...point(wall, 4.06, 1.31))
    block(wall, parts, 4.06, 1.37, 1.69, 0.22, y - 0.47, y + 0.46, 0x935544)
    wall.ledge(0xc58466, 4.06, y + 0.46, 1.39, 0.07, 0.25, 1.58)
  }
  if (id === '0116309') {
    const y = b.at(...point(wall, 6.98, 3.25))
    block(wall, parts, 7.12, 0.21, 5.17, 5.22, y - 0.56, y + 0.86, 0x844a3b)
  }
  if (near) {
    rooms(wall, left, right, h, id)
    openings(wall, h, lot)
  }
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
