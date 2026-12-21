import { type Batch, type Building, Wall } from './geometry'
import { arch, bay, iron, ivory, panel, point, shell, roundel, shrub, windowPane, type Part } from './houseDetails'
import { block, projection } from './surveyDetails'
import { avenueSteps, balcony, garageArch, paneledDrive, roomRoof, streetShell, type AvenueHouse } from './rowHouse'
import { recordProfile } from './surveyLevels'
import type { Access } from './portalSteps'
import { driveway } from './forestView'

type House = AvenueHouse & { end: number; recess: number; trim: number; width: number; roof: 'gable' | 'hip' }

const homes = new Map<string, House>([
  ['0123623', { anchor: -8642.11, count: 6, edge: 0, end: 3, outline: 'plain', trim: 0xf7eee5,
    paint: 0xe3a8a3, roof: 'hip', eave: 34.89, peak: 36.4, door: 1.27, garage: 5.45, cut: 4.89, reach: 12.45,
    enamel: 0xe8dfd8, span: 2.57, width: 1.36, recess: 3.02 }],
  ['0133666', { anchor: -8655.54, count: 6, edge: 2, end: 5, outline: 'plain', trim: 0x343334,
    paint: 0x77777b, roof: 'hip', eave: 34.85, peak: 36.3, door: 1.25, garage: 5.36, cut: 4.77, reach: 12.43,
    enamel: 0xe7e6df, span: 2.6, width: 1.32, recess: 2.87 }],
  ['0126189', { anchor: -8656.31, count: 6, edge: 2, end: 5, outline: 'plain', trim: 0xeeeeee,
    paint: 0xeee5d4, roof: 'hip', eave: 34.85, peak: 36.4, door: 1.29, garage: 5.46, cut: 4.59, reach: 12.44,
    enamel: 0xddd2bf, span: 2.56, width: 1.34, recess: 3.08 }],
  ['0111641', { anchor: -8656.3, count: 10, edge: 6, end: 9, outline: 'plain', trim: 0xeae7df,
    paint: 0x585659, roof: 'gable', eave: 34.56, peak: 35.92, door: 1.34, garage: 5.43, cut: 3.71, reach: 11.4,
    enamel: 0x434041, span: 2.6, width: 1.4, recess: 3.05 }],
  ['0059260', { anchor: -8643.53, count: 12, edge: 0, end: 3, outline: 'plain', trim: 0x302f30,
    paint: 0xdadbdd, roof: 'gable', eave: 34.75, peak: 36.01, door: 1.27, garage: 5.24, cut: 4.99, reach: 10.73,
    enamel: 0x957768, span: 2.67, width: 1.32, recess: 3.07 }],
])

export function kirkham42WestSite(id: string) {
  return homes.has(id) || id === '0012330'
}

function house(w: Wall, parts: Part[], h: House, id: string, near: boolean, access?: Access) {
  const { paint, trim, eave, garage, span, door, recess } = h
  const pink = id === '0123623', gray = id === '0133666', cream = id === '0126189', vine = id === '0111641'
  const y = eave - 3.13
  const stair = panel(w, 0, w.len, -recess)
  avenueSteps(stair, h, y, 3.75, recess, near, access, -1, 0xaea69c)
  const wing = projection(w, parts, garage, 4.26, y - 0.27, eave, paint)
  roomRoof(wing, parts, h, h.roof, cream ? 0x835646 : 0x584e4a)
  roomRoof(panel(w, 0, garage - 2.13, 0), parts, h, 'hip', 0x625854, eave + 0.58, 3.42)
  // The low front parapet spans the stair well below a barred opening.
  block(w, parts, door, h.width + 0.12, 0, 0.17, y + 0.97, y + 1.16, paint)
  if (!near) return
  w.ledge(paint, door, eave - 0.23, 1.66, 0.46, recess, -recess / 2)
  for (let j = -3; j <= 3; j++) w.ledge(iron, door + j * 0.15, y + 1.64, 0.029, 0.97, 0.047, -0.14)
  w.ledge(iron, door, y + 2.12, h.width, 0.064, 0.06, -0.14)
  // The inner cheek hides the lower flight when seen across the drive.
  const cheek = door + h.width / 2 + 0.04, run = 4.85 - recess
  const ground = w.b.at(...point(w, door, run))
  for (let i = 0; i < 9; i++) {
    const rise = (y - ground) * (1 - i / 9) * run / 3.75 + 0.93
    w.ledge(paint, cheek, ground + rise / 2 - 0.08, 0.14, rise, run / 9, run * (i + 0.5) / 9)
  }
  if (gray) {
    const start = ground + (y - ground) * run / 3.75 + 1.54
    w.b.rod(iron, w.pt(cheek, start, 0), w.pt(cheek, ground + 1.54, run), 0.047)
    for (let i = 0; i <= 8; i++) w.b.post(iron, ...w.pt(cheek, start - (start - ground - 1.54) * i / 8 - 0.8, run * i / 8), 0.8, 0.029)
  }
  if (gray) windowPane(w, 2.65, y + 0.61, 0.69, 1.57, 1, 0.06, ivory)
  const floor = paneledDrive(w, h, garage, pink || id === '0059260' ? 2 : 0)
  if (cream || pink) garageArch(w, garage, span, floor, paint)
  if (cream) for (const u of [garage - 0.77, garage, garage + 0.77])
    arch(w, u, floor + 1.71, 0.3, 0.03, 0.23, 0.131, h.enamel, iron)
  const x = wing.len / 2
  windowPane(wing, x, y + 0.09, cream ? 1.53 : id === '0059260' ? 1.91 : 2.66, 2.17,
    cream || id === '0059260' ? 2 : 3, 0.065, cream ? iron : ivory)
  roundel(w, 2.58, floor + 1.45, 0.13, 4, 0.07)
  if (cream) {
    for (const s of [-1, 1]) for (let j = 0; j < 13; j++)
      wing.ledge(trim, x + s * 1.04, y + 0.19 + j * 0.166, 0.45, 0.149, 0.12, 0.07)
  } else if (vine) {
    roundel(wing, x, eave + 0.51, 0.105, 8, 0.11)
    for (const s of [-1, 1]) w.b.rod(ivory, wing.pt(x + 0.17 * s, eave + 0.39, 0.09),
      wing.pt(x + 0.43 * s, eave + 0.53, 0.09), 0.067)
    for (let j = 1; j < 4; j++) w.ledge(ivory, garage, floor + j * 0.55, span, 0.07, 0.07, 0.16)
    for (const u of [-0.44, 0.44]) w.ledge(ivory, garage + u, floor + 1.1, 0.06, 2.2, 0.07, 0.16)
    w.b.post(0x553c32, ...w.pt(garage + 1.65, floor, 0.82), 2.4, 0.15)
    for (let j = 0; j < 16; j++) w.b.solid('crown', [0x6b172f, 0x941e38, 0x344528][j % 3],
      ...w.pt(garage - 1.91 + j * 0.255, y - 0.19 + 0.19 * Math.sin(j), 0.79), 0.88, 0.84, 0.75)
    for (let j = 0; j < 22; j++) w.ledge(ivory, garage + 1.89, floor + 0.15, 0.065, 0.34, 0.086, j * 0.14)
    w.ledge(ivory, garage + 1.88, floor + 0.16, 0.07, 0.05, 3.07, 1.51)
  } else {
    balcony(wing, pink || gray ? 2.75 : 2.18, y + 0.035, trim, false)
    if (!pink && !gray) roundel(wing, x, eave + 0.54, 0.26, 16, 0.095)
  }
  if (gray) for (let j = 0; j < 4; j++) shrub(w, 2.54, 2.31 + j * 1.03, 0.86)
}

// The three chamfered bays on 42nd and two on Lawton start above the shops.
function workshop(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const p = lot.p, w = new Wall(b, ...p[3], ...p[11])
  const cream = 0xdcd5c3, brown = 0x463932
  const openings = [[20.55, 5.35, 2.38], [26.83, 3.15, 2.99]]
  const ring = [p[0], p[3]]
  for (const [x, width] of openings) {
    const a = x - width / 2, z = x + width / 2
    ring.push(point(w, a, 0), point(w, a, -1.62), point(w, z, -1.62), point(w, z, 0))
  }
  shell(b, parts, [...ring, p[11], p[12]], 28.21, 32.13, cream)
  shell(b, parts, [p[0], p[3], p[11], p[12]], 32.13, 36.16, cream)
  const side = new Wall(b, ...p[0], ...p[3])
  for (const wall of [w, side]) {
    const centers = wall === w ? [2.34, 11.88, 20.67] : [2.35, 7.64]
    for (const x of centers) {
      const faces = bay(wall, [[x - 1.61, 0], [x - 0.93, 0.71], [x + 0.93, 0.71], [x + 1.61, 0]],
        32.87, 36.21, cream, parts)
      if (near) for (const f of faces)
        windowPane(f, f.len / 2, 33.72, f.len - 0.17, 1.92, f.len > 1 ? 2 : 1, 0.055, brown)
    }
    if (!near) continue
    for (let j = 1; j < 39; j++) {
      const height = 36.16 - j * 0.18
      if (wall === w && height < 32.14) continue
      wall.ledge(0xbcb6ab, wall.len / 2, height, wall.len, 0.023, 0.025, 0.012)
    }
    wall.ledge(wall === w ? 0xd69b99 : brown, wall.len / 2, 32.43, wall.len, 0.6, 0.04, 0.044)
    for (const u of wall === w ? [2.33, 15.27, 24.35, 29.56] : [8.64]) {
      wall.face('flat', 0x664637, u - 0.54, 28.83, 1.08, 2.48, 0.08)
      windowPane(wall, u, 31.31, 1.13, 0.64, 1, 0.06, brown)
      wall.ledge(0xc1b288, u + 0.41, 29.96, 0.06, 0.13, 0.085, 0.14)
    }
  }
  block(w, parts, 29.01, 2.94, 0.04, 3, 36.16, 36.4, cream)
  if (!near) return
  for (const u of [7.04, 16.17, 24.92]) windowPane(w, u, 33.65, 3.05, 1.85, 4, 0.065, brown)
  for (const u of [6.36, 9.58, 13.51]) windowPane(w, u, 29.96, 1.57, 1.32, 2, 0.056, brown)
  windowPane(side, 4.42, 29.91, 3.19, 1.31, 3, 0.056, brown)
  arch(w, 16.83, 28.79, 0.55, 2.06, 0.42, 0.075, cream, iron)
  for (const [x, width, height] of openings) {
    const rear = panel(w, x - width / 2, x + width / 2, -1.62)
    rear.face('flat', 0x262425, 0, 28.77, width, height + 0.13, 0.034)
    w.ledge(brown, x, 28.92 + height, width, 0.26, 0.33, 0.135)
    driveway(rear, width / 2, width / 2, 9.87, 0xb8b2a8, width)
  }
}

export function kirkham42West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot, h = homes.get(id), parts: Part[] = []
  if (id === '0012330' && p.length === 13 && p[0][0] === -8655.05) workshop(b, lot, parts, near)
  else if (h && p.length === h.count && p[0][0] === h.anchor)
    house(streetShell(b, lot, parts, h), parts, h, id, near, access)
  else return
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
