import { type Batch, type Building, Wall } from './geometry'
import { arch, iron, ivory, panel, paneled, point, roundel, shrub, windowPane, type Part } from './houseDetails'
import { block, gate, projection, stoop } from './surveyDetails'
import { avenueSteps, balcony, crossGate, garageArch, roomRoof, streetShell, type AvenueHouse } from './rowHouse'
import { recordProfile } from './surveyLevels'
import { driveway } from './forestView'
import { portalSteps, type Access } from './portalSteps'

type House = AvenueHouse & { end?: number; trim: number; width: number; roof: 'gable' | 'flat' | 'hip' }

const homes = new Map<string, House>([
  ['0107706', { anchor: -8651.52, count: 8, edge: 0, outline: 'plain', project: 'left', trim: 0xded9bf,
    paint: 0xb2b09a, roof: 'gable', eave: 34.50, peak: 35.95, door: 1.86, garage: 5.92, cut: 4.46, reach: 6.1,
    enamel: 0xb1ad94, span: 2.61, width: 1.63, recess: 0 }],
  ['0130203', { anchor: -8665.81, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xece5d9,
    paint: 0x6d8153, roof: 'gable', eave: 34.48, peak: 35.89, door: 1.68, garage: 5.83, cut: 7.1, reach: 6.3,
    enamel: 0x91584d, span: 2.91, width: 2.41, recess: 0 }],
  ['0084754', { anchor: -8670.57, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xaf9588,
    paint: 0x987b70, roof: 'flat', eave: 34.51, peak: 34.82, door: 1.92, garage: 5.72, cut: 7.64, reach: 6.4,
    enamel: 0xe5ded7, span: 2.54, width: 1.94, recess: 0 }],
  ['0136912', { anchor: -8669.19, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe5e2da,
    paint: 0x95d9d5, roof: 'hip', eave: 34.33, peak: 35.65, door: 1.97, garage: 5.46, cut: 6.48, reach: 6.4,
    enamel: 0xe9e5e0, span: 2.57, width: 1.7, recess: 0 }],
  ['0097289', { anchor: -8669.87, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xeae4de,
    paint: 0xc4a78a, roof: 'hip', eave: 34.13, peak: 35.22, door: 1.78, garage: 5.75, cut: 7.26, reach: 6.4,
    enamel: 0xc7a385, span: 2.55, width: 2.55, recess: 1.36 }],
  ['0106239', { anchor: -8670.53, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xe3dacb,
    paint: 0xe4dcc2, roof: 'gable', eave: 34.07, peak: 35.57, door: 1.84, garage: 5.67, cut: 5.14, reach: 6.5,
    enamel: 0xe1dac9, span: 2.29, width: 2.43, recess: 1.22 }],
  ['0087811', { anchor: -8671.27, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0x374361,
    paint: 0xc4d0e3, roof: 'gable', eave: 33.96, peak: 35.48, door: 1.92, garage: 5.72, cut: 6.77, reach: 6.4,
    enamel: 0xd5dbe6, span: 2.48, width: 2.22, recess: 0 }],
  ['0128676', { anchor: -8672.09, count: 4, edge: 2, outline: 'plain', project: 'left', trim: 0xe5d5c9,
    paint: 0xdbc8b5, roof: 'flat', eave: 33.83, peak: 34.59, door: 1.78, garage: 5.84, cut: 6.19, reach: 6.5,
    enamel: 0xc7b8aa, span: 2.51, width: 1.82, recess: 0 }],
  ['0131111', { anchor: -8672.9, count: 4, edge: 2, outline: 'plain', project: 'right', trim: 0xc2628b,
    paint: 0xe2cee0, roof: 'hip', eave: 33.69, peak: 34.85, door: 1.9, garage: 5.83, cut: 6.65, reach: 6.4,
    enamel: 0xb65787, span: 2.65, width: 2.47, recess: 0 }],
  ['0068320', { anchor: -8674.56, count: 8, edge: 6, outline: 'plain', project: 'right', trim: 0xeee7df,
    paint: 0xe7d7a1, roof: 'hip', eave: 33.65, peak: 35.22, door: 5.64, garage: 1.74, cut: -1.41, reach: 6.48,
    enamel: 0xe1d9c5, span: 2.35, width: 1.42, recess: 0 }],
  ['0054004', { anchor: -8680.85, count: 8, edge: 6, outline: 'plain', project: 'left', trim: 0xcbc548,
    paint: 0xeeeae1, roof: 'gable', eave: 33.51, peak: 35.77, door: 2.07, garage: 5.95, cut: 4.55, reach: 6.5,
    enamel: 0xb3ab2f, span: 2.4, width: 1.44, recess: 0 }],
  ['0076205', { anchor: -8679.93, count: 8, edge: 4, end: 7, outline: 'plain', trim: 0xeee7de,
    paint: 0xe6bca9, roof: 'hip', eave: 33.26, peak: 34.68, door: 0.66, garage: 3.42, cut: 4.99, reach: 6.43,
    enamel: 0xbb8a77, span: 2.45, width: 1.24, recess: 0 }],
  ['0080902', { anchor: -8678.01, count: 9, edge: 7, outline: 'plain', project: 'right', trim: 0xe8e4dd,
    paint: 0x7894be, roof: 'hip', eave: 33.14, peak: 34.14, door: 5.6, garage: 1.98, cut: 3.05, reach: 6.45,
    enamel: 0x849dc2, span: 2.23, width: 1.68, recess: 0 }],
  ['0066161', { anchor: -8678.24, count: 10, edge: 6, end: 9, outline: 'plain', project: 'right', trim: 0xeee8db,
    paint: 0xd4b671, roof: 'hip', eave: 32.99, peak: 34.66, door: 5.93, garage: 1.97, cut: 3.04, reach: 6.46,
    enamel: 0xb9965b, span: 2.5, width: 1.91, recess: 0 }],
  ['0072447', { anchor: -8665.68, count: 8, edge: 0, outline: 'plain', project: 'right', trim: 0x286352,
    paint: 0xe1ded5, roof: 'gable', eave: 32.92, peak: 34.56, door: 4.07, garage: 1.98, cut: 3.29, reach: 6.5,
    enamel: 0x416e53, span: 2.26, width: 1.19, recess: 0 }],
  ['0077002', { anchor: -8669.72, count: 6, edge: 2, outline: 'plain', trim: 0xeae2d9,
    paint: 0xe9e1da, roof: 'hip', eave: 32.71, peak: 33.95, door: 0.61, garage: 3.12, cut: 3.97, reach: 6.48,
    enamel: 0xb99377, span: 2.36, width: 1.18, recess: 0 }],
  ['0087341', { anchor: -8668.76, count: 7, edge: 2, end: 4, outline: 'plain', trim: 0xe4dfd4,
    paint: 0xdedddd, roof: 'hip', eave: 32.64, peak: 34.15, door: 0.53, garage: 3.22, cut: 2.99, reach: 6.45,
    enamel: 0xdfdedb, span: 2.46, width: 1.06, recess: 0 }],
  ['0130427', { anchor: -8667.7, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0x2b4d58,
    paint: 0xdddde0, roof: 'gable', eave: 32.56, peak: 34.46, door: 2.05, garage: 5.82, cut: 6.42, reach: 6.43,
    enamel: 0xd8dbe0, span: 2.48, width: 2.23, recess: 0 }],
  ['0128933', { anchor: -8668.56, count: 4, edge: 0, outline: 'plain', project: 'right', trim: 0xf4eddb,
    paint: 0xf4db78, roof: 'hip', eave: 32.45, peak: 33.49, door: 1.71, garage: 5.55, cut: 6.15, reach: 6.38,
    enamel: 0xe3c25f, span: 2.29, width: 1.92, recess: 1.14 }],
  ['0124310', { anchor: -8682.05, count: 6, edge: 2, end: 5, outline: 'plain', project: 'right', trim: 0x4b576a,
    paint: 0xe5dcc4, roof: 'flat', eave: 32.45, peak: 32.92, door: 3.16, garage: 5.98, cut: 7.9, reach: 6.55,
    enamel: 0xb99f7a, span: 2.52, width: 1.38, recess: 0 }],
])

export const lawton42WestSite = (id: string) => homes.has(id)

const shutters = '0107706', olive = '0130203', brown = '0084754', aqua = '0136912'
const tan = '0097289', vine = '0106239', sky = '0087811', deco = '0128676'
const rose = '0131111', cream = '0068320', lemon = '0054004', peach = '0076205'
const blue = '0080902', ochre = '0066161', green = '0072447', white = '0077002'
const gray = '0087341', teal = '0130427', yellow = '0128933', moraga = '0124310'

// The Moraga steps turn left behind the stepped screen. Only the two
// landings and the sloping surfaces carry the walker through the turn.
function cornerSteps(w: Wall, south: Wall, h: House, parts: Part[], near: boolean, access?: Access) {
  const floor = 28.79, landing = 27.46
  stoop(w, h.door, 1.45, landing, 2.18, near, access, 0x948c7f)
  const side = new Wall(w.b, ...point(w, 1.04, 1.17), ...point(w, 1.04, 0))
  portalSteps(side, floor, 1.56, near, access, [], 0x948c7f, landing)
  block(w, parts, 0.52, 1.04, 1.17, 1.17, 25.42, floor, h.paint)
  if (access) access.colliders.push(access.walker.box(...w.pt(0.52, floor - 0.1, 0.585), 1.04, 0.2, 1.17, w.yaw))
  for (let i = 0; i < 6; i++) {
    const x = (i + 0.5) * 0.4
    block(w, parts, x, 0.4, 1.32, 0.15, 25.46, floor + 0.97 - Math.max(i - 2, 0) * 0.48, h.paint)
  }
  block(w, parts, 3.95, 0.14, 3.28, 3.29, 25.54, landing + 0.66, h.paint)
  block(w, parts, 0.03, 0.12, 1.27, 1.27, floor, h.eave, h.paint)
  block(w, parts, 0.59, 1.17, 1.28, 0.13, floor, h.eave, h.paint)
  if (!near) return
  driveway(w, h.door, h.door, h.reach, 0x798378, h.width)
  w.face('flat', 0x594937, 0.12, floor, 0.92, 2.19, 0.048)
  for (const u of [5.3, south.len - 0.82]) windowPane(south, u, floor + 0.58, 1.06, 1.68, 1, 0.04, h.trim)
  windowPane(south, 5, 26.99, 1.68, 0.91, 2, 0.04, h.trim)
  for (const u of [2.83, 3.35]) roundel(w, u, 28.21, 0.18, 4, 0.084)
  windowPane(w, 3.08, 29.62, 0.41, 1.85, 1, 0.06, h.trim)
}

function garage(w: Wall, h: House, id: string) {
  const { garage: x, span, enamel, paint } = h
  const y = w.b.at(...point(w, x, 0))
  driveway(w, x, h.cut, h.reach, id === moraga ? 0x8f998c : 0xbeb5a7, span + 0.21)
  const grid = [blue, ochre, green, lemon, rose, yellow, olive, peach, tan].includes(id)
  if (id === moraga) {
    w.face('flat', enamel, x - span / 2, y, span, 2.31, 0.045)
    w.ledge(iron, x, y + 1.13, 0.023, 2.28, 0.06, 0.07)
    for (const s of [-1, 1]) {
      roundel(w, x + s * 0.61, y + 1.8, 0.22, 16, 0.09)
      for (const d of [0.35, 0.61]) w.ledge(iron, x + s * d, y + 1.02, 0.042, 0.87, 0.04, 0.08)
    }
  } else {
    paneled(w, x, span, y, enamel, grid ? 0xe4ded3 : enamel)
    if (id === peach || id === lemon) {
      const count = id === peach ? 2 : 3
      const width = span / count
      for (let i = 0; i < count; i++)
        w.face('flat', 0x33383d, x - span / 2 + width * i + 0.06, y + 1.74, width - 0.12, 0.32, 0.15)
    }
    if ([white, tan, vine, brown, aqua, ochre].includes(id))
      windowPane(w, x, y + 1.54, span - 0.12, 0.46, 3, 0.13, enamel)
    if (id === sky || id === teal) for (const s of [-1, 1]) for (let i = 0; i < 4; i++)
      w.face('flat', h.trim, x + s * 0.57 - 0.19, y + 0.22 + i * 0.49, 0.38, 0.24, 0.15)
  }
  if ([sky, olive, brown, tan, teal, aqua, ochre, rose].includes(id)) garageArch(w, x, span, y, paint)
  return y
}

function entrance(w: Wall, lot: Building, h: House, parts: Part[], near: boolean, access?: Access) {
  const { id, p } = lot, { door, width, reach, recess = 0, eave, paint } = h
  const stair = id === peach || id === white || id === gray
  if (stair) {
    const i = id === peach ? 2 : 0
    const wall = new Wall(w.b, ...p[i], ...p[i + 1])
    avenueSteps(wall, h, eave - 3.11, 3.82, id === gray ? 1.72 : 2.86, near, access, -1,
      id === gray ? 0xa5a095 : 0x905c4e)
    block(w, parts, -width / 2, width + 0.21, 0.18, 0.44, eave - 1.16, eave - 0.93, paint)
    w.ledge(paint, -width / 2, eave - 0.95, width + 0.36, 0.14, 0.54)
    if (near) {
      const x = -width / 2
      for (const s of [-1, 1]) {
        w.ledge(h.trim, x + s * width / 2, eave - 2.84, 0.14, 3.45, 0.37, 0.07)
        w.b.rod(paint, w.pt(x + s * width / 2, eave - 1.31, 0.22), w.pt(x, eave - 1.11, 0.22), 0.084)
      }
    }
  }
  if (id === shutters && near) {
    const side = new Wall(w.b, ...p[1], ...p[2])
    for (let j = 0; j < 26; j++) side.ledge(0x969785, side.len / 2, eave - j * 0.23, side.len, 0.021, 0.055, 0.018)
  }
  if (id === moraga) cornerSteps(w, new Wall(w.b, ...p[1], ...p[2]), h, parts, near, access)
  if (id === green) {
    block(w, parts, 6.2, 3.16, 0.08, 1.56, eave - 3.08, eave, paint)
    if (near) driveway(w, 6.18, 6.89, reach, 0xb4a996, 2.89)
  }
  if (recess) block(w, parts, door, width + 0.13, 0.01, recess + 0.04, eave - 3.03, eave, paint)
  if (!near) return
  const y = garage(w, h, id)
  if (stair || id === moraga) {
    if (stair) for (const s of [-1, 1]) shrub(w, h.garage + s * 2, 0.66, id === peach ? 1.78 : 1.29)
    return
  }
  const at = panel(w, 0, w.len, -recess)
  driveway(at, door, door, reach + recess, id === teal ? 0xaa6c50 : 0xb6ada0, width + 0.08)
  if (recess) {
    at.face('flat', id === tan ? ivory : id === yellow ? paint : 0x6a4a34, door - 0.51, y, 1.02, 2.25, 0.042)
    windowPane(at, door, y + 0.88, 0.84, 1.24, 2, 0.056, paint)
    if (id === tan) roundel(at, door + 0.91, y + 1.78, 0.29, 4, 0.07)
    if (id === vine || id === tan) {
      shrub(w, 3.37, 0.58, 0.81)
      shrub(w, 3.76, 0.89, 0.61)
    }
    if (id === vine) {
      shrub(w, 0.41, 0.61, 3.16)
      w.b.rod(0x655640, w.pt(0.42, y, 0.58), w.pt(0.62, y + 3.32, 0.71), 0.084)
      w.b.rod(0x655640, w.pt(0.62, y + 3.32, 0.71), w.pt(3.42, y + 3.14, 0.71), 0.06)
      for (let i = 0; i < 8; i++)
        w.b.solid('crown', i % 2 ? 0x38442a : 0x52603b, ...w.pt(0.44 + i * 0.42, y + 3.24, 0.75), 0.92, 0.8 + (i % 3) * 0.21, 0.75)
    }
  } else if (id === green) {
    gate(w, door, width, h.trim, true)
    for (let j = 0; j < 5; j++) w.ledge(h.trim, door, y + 0.42 + j * 0.34, width, 0.051, 0.07, 0.21)
  } else crossGate(w, h, [olive, aqua, sky, rose, blue, ochre, teal].includes(id))
  if ([shutters, blue, ochre, sky, deco, lemon].includes(id)) for (const sign of [-1, 1])
    shrub(w, door + sign * (width / 2 + 0.54), 0.87, id === blue || id === ochre ? 1.62 : 1.12)
  if (id === yellow) for (const s of [-1, 1]) {
    const a = door + s * 1.07
    for (const t of [-1, 1]) {
      w.ledge(ivory, a + t * 0.17, y + 1.42, 0.071, 3.17, 0.081, 0.46)
      for (let j = 0; j < 3; j++)
        w.b.rod(ivory, w.pt(a + t * 0.17, y + j, 0.46), w.pt(a - t * 0.17, y + j + 1, 0.46), 0.057)
    }
  }
}

function crest(w: Wall, eave: number, span: number, paint: number, trim: number) {
  const u = w.len / 2
  arch(w, u, eave - 0.14, span / 2, 0.23, 0.56, 0.14, trim, paint)
  roundel(w, u, eave + 0.31, 0.18, 8, 0.22)
  for (const s of [-1, 1]) for (let i = 0; i < 12; i++) {
    const a = (j: number) => w.pt(u + s * (0.18 + j * 0.052), eave + 0.32 - Math.sin(j * 0.25) * 0.18, 0.22)
    w.b.rod(trim, a(i), a(i + 1), 0.049)
  }
}

function upper(w: Wall, h: House, id: string, parts: Part[], near: boolean) {
  const { paint, roof, eave, peak, trim } = h
  const center = id === peach || id === white || id === gray
  const half = w.len / 2
  const tile = [white, tan, rose].includes(id) ? 0x8e6350 : 0x534f4c
  if (center) {
    const at = projection(w, parts, half, 3.87, eave - 3.06, eave, paint)
    roomRoof(w, parts, h, 'hip', tile)
    if (!near) return
    windowPane(at, at.len / 2, eave - 2.51, 2.6, 2.11, 3, 0.05)
    balcony(at, 2.83, eave - 2.52, ivory, false)
    crest(at, eave, 3.22, paint, trim)
    for (const x of [0.29, half - 1.73, half + 1.73, w.len - 0.26]) for (let j = 0; j < 7; j++)
      w.ledge(trim, x, eave - 0.23 - j * 0.429, 0.44, 0.38, 0.09, x < 0.5 || x > w.len - 0.5 ? 0.06 : 0.59)
    return
  }
  const split = id === shutters ? 4.32 : id === moraga ? 4.12 : half
  function room(left: boolean) {
    const a = left ? 0 : split, c = left ? split : w.len
    return h.project === (left ? 'left' : 'right')
      ? projection(w, parts, (a + c) / 2, c - a, eave - 3.02, eave, paint)
      : panel(w, a, c, 0)
  }
  const l = room(true), r = room(false)
  if (roof === 'gable') {
    const left = id === shutters || id === lemon
    roomRoof(left ? l : r, parts, { ...h, paint: id === olive ? ivory : paint }, 'gable', tile)
    roomRoof(left ? r : l, parts, h, 'slope', tile, eave + (id === lemon ? 1.55 : 0.88))
  } else if (roof === 'flat') {
    roomRoof(l, parts, h, 'flat', tile, peak - (id === moraga ? 0.29 : 0))
    roomRoof(r, parts, h, 'flat', tile, peak - (id === deco ? 0.31 : 0))
  } else if (id === ochre || id === blue || id === yellow) {
    roomRoof(l, parts, h, id === ochre ? 'slope' : 'hip', tile, peak - 0.33)
    roomRoof(r, parts, h, 'hip', tile)
  } else roomRoof(w, parts, h, roof, tile)
  if (id === shutters) block(w, parts, 4.26, 0.82, 0.69, 0.81, eave - 3.01, peak - 0.2, paint)
  if (id === deco) block(w, parts, 3.91, 0.71, -0.21, 0.68, eave, peak + 0.49, paint)
  if (!near) return
  const smallLeft = [shutters, lemon, moraga].includes(id)
  const smallRight = [ochre, olive, rose, tan, vine, aqua, sky, brown, cream, green, teal, yellow].includes(id)
  if (id === lemon) {
    l.ledge(trim, l.len / 2, eave - 0.06, l.len, 0.073, 0.09, 0.09)
    l.ledge(trim, l.len / 2, eave - 2.62, 2.03, 0.12, 0.31, 0.13)
  }
  const hue = [green, teal, moraga, rose].includes(id) ? trim : ivory
  if (id === moraga) windowPane(l, 0.58, eave - 2.63, 1.03, 2.24, 1, 1.3, hue)
  else windowPane(l, l.len / 2, eave - 2.55, smallLeft ? 1.54 : 2.71, 2.12, smallLeft ? 2 : 3, 0.042, hue)
  windowPane(r, r.len / 2, eave - 2.48, smallRight ? 1.48 : 2.63, id === ochre ? 2.26 : smallRight ? 1.88 : 2.05, smallRight ? 2 : 3, 0.054, hue)
  for (const at of [l, r]) {
    const x = at.len / 2
    if (roof !== 'gable' || at !== (id === lemon || id === shutters ? l : r))
      at.ledge(trim, x, eave - 0.04, at.len, 0.1, 0.14, 0.04)
    if (roof === 'flat') at.ledge(paint, x, eave - 0.23, at.len + 0.13, 0.13, 0.37, 0.16)
  }
  if (roof === 'gable' && ![shutters, olive, lemon].includes(id))
    for (let i = 0; i < 6; i++) r.ledge(trim, r.len / 2, eave + 0.32 + i * 0.11, 0.36, 0.074, 0.06, 0.135)
  if (id === shutters) for (const s of [-1, 1]) for (let i = 0; i < 13; i++)
    l.ledge(trim, l.len / 2 + s * 1.09, eave - 0.52 - i * 0.15, 0.52, 0.12, 0.11, 0.044)
  if ([blue, olive, vine, sky, deco, green, ochre, cream, yellow, teal].includes(id)) {
    const bright = [blue, yellow, cream].includes(id)
    balcony(l, 3.13, eave - 2.54, bright ? ivory : id === green ? trim : iron, id === blue || id === yellow)
  }
  if ([shutters, moraga, lemon].includes(id))
    balcony(r, 3.02, eave - 2.51, id === moraga ? iron : trim, id === shutters)
  if (id === lemon || id === ochre) crest(r, eave, 3.32, paint, trim)
  if ([ochre, cream].includes(id))
    for (const x of [0.22, r.len - 0.22]) for (let j = 0; j < 7; j++)
      r.ledge(trim, x, eave - 0.22 - j * 0.42, 0.47, 0.38, 0.12, 0.046)
  if (id === ochre) {
    for (const s of [-1, 1]) r.ledge(ivory, r.len / 2 + 0.38 * s, eave - 1.34, 0.039, 2.27, 0.074, 0.14)
    r.ledge(ivory, r.len / 2, eave - 1.93, 1.47, 0.054, 0.06, 0.15)
  }
  if (id === teal) {
    r.ledge(trim, r.len / 2, eave - 2.54, 2.39, 0.14, 0.34, 0.16)
    for (const x of [0.96, 1.65, 2.34, 3.03]) r.ledge(trim, x, eave - 2.73, 0.047, 0.28, 0.11, 0.11)
    roundel(w, 4.11, eave - 4.51, 0.17, 4, 0.091)
  }
  if (id === lemon) for (const x of [0, l.len]) w.b.rod(trim, l.pt(x, eave, 0.19), l.pt(l.len / 2, peak, 0.19), 0.13)
  if (id === aqua || id === rose) balcony(l, 2.52, eave - 2.56, ivory, false)
  if (id === deco || id === brown) l.ledge(paint, l.len / 2, eave - 2.7, l.len + 0.11, 0.34, 0.53, 0.24)
}

export function lawton42West(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot, h = homes.get(id)
  if (!h || p.length !== h.count || p[0][0] !== h.anchor) return
  const parts: Part[] = []
  const w = streetShell(b, lot, parts, id === green ? { ...h, door: 6.18, width: 2.78, recess: 1.46 } : h)
  entrance(w, lot, h, parts, near, access)
  upper(w, h, id, parts, near)
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
