import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, railing, shrub, windowPane, type Part, shell, bay, garage } from './houseDetails'
import { approach, entrance, saddle } from './escondido'
import { driveway } from './forestView'
import { block, gate } from './surveyDetails'
import { recordProfile } from './surveyLevels'
import { rowHouse, roomRoof, type Front } from './rowHouse'
import { shutters } from './yorbaRow'
import { portalSteps, type Access } from './portalSteps'

type Texture = (key: string, source: string) => boolean

const sites = new Map<string, [number, number]>([
  ['0124787', [-8751.44, 7]], ['0123471', [-8743.97, 5]], ['0123558', [-8737.69, 8]],
  ['0053687', [-8730.29, 4]], ['0056264', [-8722.82, 4]], ['0051754', [-8712.58, 6]],
  ['0135293', [-8743.34, 8]], ['0134991', [-8742.27, 8]], ['0147245', [-8727.28, 4]],
  ['0135288', [-8723.51, 10]], ['0136934', [-8715.73, 6]], ['0131200', [-8698.11, 4]],
  ['0136104', [-8708.19, 6]], ['0077387', [-8749.83, 4]],
])

export function yorbaEndSite(id: string) { return sites.has(id) }

function highBays(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const { p, id } = lot, square = id === '0123471', yellow = id === '0124787'
  // Join the outside corners of the two bays, which span multiple survey edges.
  const e = yellow || square ? 2 : 3
  const last = yellow ? 6 : square ? 4 : 0
  const w = new Wall(b, ...p[e], ...p[last])
  const top = square ? 30.91 : yellow ? 30.81 : 31.07
  const y = top - 5.86
  const paint = square ? 0xbebcba : yellow ? 0xe4d196 : 0xdfb999
  const brick = square ? 0x925849 : yellow ? 0x8e5342 : 0x873c33
  const base = [p[e], p[last], ...p.slice((last + 1) % p.length, e)]
  const gateX = yellow ? 0.98 : 0.91
  const lower = base.slice()
  if (yellow) lower.splice(1, 0, point(w, 0.36, 0), point(w, 0.36, -0.91), point(w, 1.61, -0.91), point(w, 1.61, 0))
  shell(b, parts, lower, lot.base - 0.88, y, brick)
  shell(b, parts, base, y, top, paint)
  for (const side of [-1, 1]) {
    const mid = w.len / 2 + side * (square ? 2.04 : 1.89)
    const edge = square ? 1.31 : 1.67
    const a = mid - edge, end = mid + edge, angle = square ? 0 : 0.73
    const faces = bay(w, [[a, -0.02], [a + angle, 0.69], [end - angle, 0.69], [end, -0.02]], y, top, paint, parts)
    for (const [j, side] of faces.entries()) {
      side.ledge(0x685249, side.len / 2, top - 0.08, side.len + 0.04, 0.16, 0.11, 0.023)
      if (!near) continue
      for (const floor of [y, y + 2.83]) {
        if (square) {
          side.ledge(0xeeeeeb, 0.055, floor + 1.42, 0.16, 2.91, 0.11, 0.043)
          if (j === 1) for (let k = 1; k < 17; k++) side.ledge(0xaca9a6, k * 0.15, floor + 0.49, 0.019, 1, 0.06, 0)
        }
        windowPane(side, side.len / 2, floor + (square ? 0.99 : 0.89), side.len - (square && j === 1 ? 0.53 : 0.25), 1.48, j === 1 ? 2 : 1, 0.05, yellow ? ivory : iron)
      }
    }
  }
  if (!square) {
    const y = b.at(...point(w, 1.99, 0))
    block(w, parts, 1.99, 1.12, 0.88, 0.91, y - 0.36, y + 0.48, brick)
  }
  if (!near) return
  for (let k = 0; k < 17; k++) {
    const h = y - 0.14 * k
    for (const [x, span] of [[0.15, 0.29], [2.09, 1.06], [w.len - 0.17, 0.33]])
      w.ledge(brick, x, h, span, 0.121, 0.062, 0.01)
  }
  const g = square ? 4.55 : 4.94, shade = yellow ? 0xf4dda5 : square ? 0xb0a8a5 : 0xe5b494
  const depth = yellow ? 5.81 : square ? 5.66 : 5.38
  approach(w, g, yellow ? 4.65 : square ? 4.18 : 4.03, depth, shade, 4.55)
  const h = b.at(...point(w, g, 0))
  if (!square) for (let j = 0; j < 5; j++) for (let k = 0; k < 4; k++) {
    const x = g + (k - 1.5) * 1.12
    w.ledge(0x6a4832, x, h + 0.23 + j * 0.44, 1.11, 0.43, 0.033, 0.073)
    w.ledge(shade, x, h + 0.23 + j * 0.44, 1.03, 0.35, 0.028, 0.098)
  }
  if (yellow) {
    // Each inset panel has a raised diamond.
    for (let j = 0; j < 5; j++) for (let k = 0; k < 4; k++) {
      const x = g + (k - 1.5) * 1.12, mid = h + 0.23 + j * 0.44
      for (const sign of [-1, 1]) for (const dir of [-1, 1])
        b.rod(0x896747, w.pt(x + sign * 0.43, mid, 0.123), w.pt(x, mid + dir * 0.125, 0.123), 0.021)
    }
  }
  const back = panel(w, 0, w.len, yellow ? -0.91 : 0)
  gate(back, gateX, 1.13, yellow ? 0x83543b : iron, true)
  driveway(back, gateX, gateX, depth + (yellow ? 0.91 : 0), 0xb9ac99, 1.24)
  if (yellow || square) shrub(w, 2.12, 0.64, 1.54)
}

// Keep only the window and panel regions of each original wall. The
// image margins contain a signpost and parts of the adjoining houses.
function bluePair(b: Batch, lot: Building, parts: Part[], near: boolean, texture?: Texture) {
  const { p, id } = lot
  const aqua = id === '0053687', enamel = aqua ? 0x79adbc : 0x713a36
  const w = new Wall(b, ...p[3], ...p[0]), y = 25.08
  const upper = panel(w, 0, w.len, 0.67)
  shell(b, parts, p, lot.base - 0.97, y, 0xb8977c)
  shell(b, parts, p, y, 28.34, 0x9eadb7)
  block(w, parts, w.len / 2, w.len, 0.67, 0.71, y, 28.34, aqua ? 0x8ba8bf : 0xa7b6c4)
  upper.ledge(0x687980, w.len / 2, 28.34, w.len + 0.07, 0.16, 0.48, 0.21)
  if (!near) return
  const g = 3.06, floor = b.at(...point(w, g, 0)), depth = aqua ? 5.61 : 5.69
  const key = id + '-3'
  const mapped = texture?.(key, aqua ? '3452499614852778' : '1423191654680142')
  garage(w, g, floor, 4.78, enamel, false)
  if (aqua) driveway(w, g, 2.87, depth, 0xbcb4a9, 4.78)
  if (!aqua) driveway(w, g, 3.33, depth, 0x9b5047, 4.86)
  if (mapped) w.face(key, 0xffffff, g - 2.37, floor - 0.07, 4.74, 2.31, 0.077,
    aqua ? [167 / 288, 1 - 188 / 251, 266 / 288, 1 - 121 / 251] : [126 / 285, 1 - 180 / 242, 282 / 285, 1 - 109 / 242])
  for (const x of [1.96, w.len - 1.96]) {
    if (mapped) {
      upper.ledge(ivory, x, 26.62, 3.17, 1.65, 0.06, 0.02)
      upper.face(key, 0xffffff, x - 1.53, 25.85, 3.06, 1.54, 0.065,
        aqua ? [93 / 288, 1 - 65 / 251, 207 / 288, 1 - 11 / 251] : [115 / 285, 1 - 63 / 242, 230 / 285, 1 - 4 / 242])
    } else windowPane(upper, x, 25.85, 3.06, 1.54, 3)
  }
  if (aqua) for (const x of [0.14, 3.81, 7.48]) upper.ledge(0x90a3b2, x, 26.68, 0.18, 3.19, 0.34, 0.11)
  gate(w, 6.61, 1.18, iron, true)
  driveway(w, 6.61, 6.61, depth, aqua ? 0xb9afa5 : 0x9b5047, 1.31)
  for (const x of [0.26, 5.76, 7.39]) for (let k = 0; k < 19; k++)
    w.ledge(0xceba9e, x, floor + k * 0.14, 0.41, 0.124, 0.075, 0.02)
}

function fortieth(b: Batch, lot: Building, parts: Part[], near: boolean, access?: Access) {
  const { p } = lot, w = new Wall(b, ...p[3], ...p[4])
  const paint = 0xe5dcca, trim = 0x5a4034
  const lower = [p[3], point(w, 1.31, 0), point(w, 1.31, -0.76), point(w, 6.69, -0.76), point(w, 6.69, 0), p[4], p[5], p[0], p[1], p[2]]
  shell(b, parts, lower, lot.base - 0.95, 24.98, paint)
  shell(b, parts, p, 24.98, 28.63, paint)
  block(w, parts, 7.93, 1.34, -3.94, 1.48, 28.03, 28.48, paint)
  block(w, parts, 0.63, 1.03, -0.16, 0.83, 28.63, 29.82, paint)
  w.ledge(iron, 0.66, 29.91, 0.66, 0.18, 0.58, -0.54)
  entrance(panel(w, 0, 9, -5.33), 7.92, 25.31, 4.14, near, access, 0x9d3c32, trim, 1.2)
  if (!near) return
  const back = panel(w, 0, w.len, -0.76)
  for (const x of [2.81, 5.45]) {
    approach(back, x, x - 0.32, 7.49, trim, 2.23)
    for (let k = 0; k < 5; k++) for (const s of [-1, 1])
      back.ledge(0xcfc2a5, x + s * 0.53, 22.68 + k * 0.38 + (k > 2 ? 0.29 : 0), 1, 0.29, 0.038, 0.084)
  }
  back.ledge(trim, 1.58, 23.62, 0.48, 2.28, 0.12, 0.05)
  back.ledge(paint, 1.58, 23.55, 0.4, 1.63, 0.06, 0.11)
  windowPane(w, 3.59, 25.75, 3.01, 1.89, 4, 0, trim)
  w.ledge(trim, 3.59, 25.62, 3.37, 0.11, 0.65, 0.27)
  railing(w, 3.59, 25.69, 3.32, 0.51, trim)
  for (let k = 0; k < 4; k++) w.ledge(trim, 2.06 + 1.02 * k, 25.37, 0.055, 0.48, 0.33, 0.13)
  for (const u of [0.52, 3.95, 7.06]) shrub(w, u, 1.01, 0.89)
  shrub(w, 0.58, 0.7, 1.94)
  const side = new Wall(b, ...p[0], ...p[1])
  for (const x of [1.04, 3.81, 7.6]) windowPane(side, x, 26.15, 1.39, 1.57, 2, 0, trim)
  side.ledge(paint, -1.25, 26.76, 0.11, 2.97, 0.12, -0.12)
  for (const x of [-3.8, -1.24, 0.54, 3.41]) shrub(side, x, 0.99, x === -1.24 ? 2.98 : 1.13)
}

function crossStair(b: Batch, lot: Building, parts: Part[], near: boolean, access?: Access) {
  const { p } = lot, w = new Wall(b, ...p[0], ...p[1]), paint = 0xe7e0ce
  shell(b, parts, p, lot.base - 0.97, 31.04, paint)
  block(w, parts, 6.25, 2.5, 1.43, 1.49, lot.base - 0.57, 25.06, paint)
  const flight = new Wall(b, ...point(w, 5, 0.01), ...point(w, 5, 1.42))
  portalSteps(flight, 25.06, 4.14, near, access, [flight.len], paint)
  // The sloping, solid parapet conceals most of the flight from the street.
  for (let i = 0; i < 20; i++) {
    const x = 0.86 + (i + 0.5) * 4.14 / 20
    const top = 23.11 + (i + 0.5) * 2.88 / 20
    w.ledge(paint, x, (21.94 + top) / 2, 0.209, top - 21.94, 0.14, 1.41)
  }
  if (access) access.colliders.push(access.walker.box(...w.pt(6.25, 24.96, 0.715), 2.5, 0.2, 1.43, w.yaw))
  w.ledge(paint, 3.74, 30.96, 7.6, 0.23, 0.55, 0.22)
  if (!near) return
  for (let j = 0; j < 15; j++) w.ledge(ivory, 0.24 + j * 0.5, 30.64, 0.21, 0.48, 0.43, 0.14)
  for (const u of [1.41, 3.89, 6.26]) windowPane(w, u, 28.38, u === 3.89 ? 1.46 : 1.11, 1.61, u === 3.89 ? 2 : 1)
  w.ledge(ivory, 3.84, 28.22, 6.25, 0.15, 0.27, 0.1)
  windowPane(w, 2.45, 25.39, 2.82, 1.59, 3)
  w.ledge(iron, 6.11, 26.03, 1.81, 2.15, 0.06, 0.044)
  for (let j = -5; j <= 5; j++) w.ledge(ivory, 6.11 + j * 0.16, 26.17, 0.029, 2.2, 0.07, 0.113)
  railing(w, 6.26, 25.06, 2.31, 1.38, ivory)
  approach(panel(w, 0, w.len, 1.43), 6.22, 6.97, 5.24, ivory, 2.34)
  for (let j = 0; j < 5; j++) shrub(w, 1.48 + j * 0.68, 2.04, 1.43)
}

function doubleGarage(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const { p } = lot, w = new Wall(b, ...p[0], ...p[1]), paint = 0xe0cdb3
  const ring = [p[0], point(w, 8.16, 0), point(w, 8.16, -1.42), point(w, 9.51, -1.42), point(w, 9.51, 0), ...p.slice(1)]
  shell(b, parts, ring, lot.base - 0.94, 27.35, paint)
  saddle(w, parts, 27.35, 28.38, 9.07, 0x754335, paint, true)
  if (!near) return
  for (const x of [2.17, 5.06]) approach(w, x, x - 0.17, 6.45, 0xc7b697, 2.41, true)
  for (const x of [1.99, 6.57]) {
    shutters(w, x, 25.03, 1.66, 0x895147)
    railing(w, x, 24.97, 2.27, 0.28)
  }
  windowPane(w, 11.69, 25.09, 2.12, 1.72, 2)
  gate(w, 7.41, 1.14, iron, true)
  gate(panel(w, 0, w.len, -1.42), 8.81, 1.25, iron, true)
  driveway(w, 7.53, 7.53, 6.39, 0xb4a89b, 1.41)
  for (let j = 0; j < 4; j++) shrub(w, 10.29 + j, 1.8, 1.88)
}

type South = Front & { garage: number, cut: number, reach: number, enamel: number, shutters?: number }
const south = new Map<string, South>([
  ['0131200', { edge: 1, outline: 'plain', project: 'right', door: 5.72, recess: 0.62, paint: 0xe3ba97,
    eave: 28.22, peak: 29.44, garage: 2.08, cut: 2.87, reach: 5.86, enamel: 0xe0b492 }],
  ['0136104', { edge: 1, outline: 'right', door: 1.97, recess: 1.1, paint: 0xe49390,
    eave: 28, peak: 28.59, garage: -1.86, cut: -1.86, reach: 5.72, enamel: 0xd2827e, shutters: 0x334742 }],
  ['0136934', { edge: 1, outline: 'right', door: 1.97, paint: 0xe6d7bb,
    eave: 28.1, peak: 29.12, garage: -1.84, cut: -0.95, reach: 5.76, enamel: ivory, shutters: ivory }],
  ['0135288', { edge: 1, outline: 'right', door: 1.93, paint: 0xd1b28b,
    eave: 28.04, peak: 29.19, garage: -1.86, cut: -1.76, reach: 5.88, enamel: 0x60383a, shutters: 0x633c32 }],
  ['0134991', { edge: 7, outline: 'plain', project: 'right', door: 5.66, paint: 0xe4e1d2,
    eave: 27.78, peak: 28.91, garage: 1.81, cut: 1.25, reach: 6.34, enamel: 0xd5d0c6 }],
  ['0135293', { edge: 1, outline: 'plain', project: 'left', door: 1.88, paint: 0xd8cc89,
    eave: 27.56, peak: 28.07, garage: 5.65, cut: 5.31, reach: 6.39, enamel: 0xe1d197 }],
])

function southSide(b: Batch, lot: Building, parts: Part[], h: South, near: boolean) {
  const { id } = lot, pink = id === '0136104', peach = id === '0131200', white = id === '0134991'
  const { wall: w, left, right, setback } = rowHouse(b, lot, parts, h)
  const [a, g] = h.garage > h.door ? [left, right] : [right, left]
  const { door, eave, garage, recess = 0 } = h, reach = h.reach + setback
  roomRoof(a, parts, h, pink ? 'flat' : id === '0136934' || id === '0135293' ? 'hip' : 'gable')
  roomRoof(g, parts, h, pink ? 'flat' : 'hip', 0x5b514b, eave + (pink ? 0.25 : 0.57))
  if (!near) return
  const floor = b.at(...point(w, door, 0)), mid = a.len / 2, trim = pink || white ? 0x283439 : ivory
  approach(w, garage, h.cut, reach, h.enamel, 2.61, !pink && !peach && id !== '0135288')
  if (pink || id === '0136934' || id === '0135288') {
    const x = pink ? -0.63 : -0.17
    w.ledge(h.paint, x, eave + 0.55, 0.62, 1.51, 0.85, -1.72)
    w.ledge(0x514b45, x, eave + 1.38, 0.67, 0.13, 0.93, -1.72)
  }
  if (pink || peach || white) {
    for (let j = 0; j <= 5; j++) w.ledge(trim, garage, floor + j * 0.45, 2.62, 0.093, 0.05, 0.081)
    for (const s of [-1, 1]) w.ledge(trim, garage + s * 0.53, floor + 1.12, 0.09, 2.26, 0.05, 0.081)
  }
  const back = panel(w, 0, w.len, -recess)
  driveway(back, door, door, reach + recess, 0xb6ad99, 1.25)
  if (recess) {
    back.ledge(peach ? 0x5f392d : 0xae6c62, door, floor + 1.09, 1.33, 2.33, 0.09, 0.061)
    if (pink) for (const x of [0.56, 3.4]) for (let j = 0; j < 8; j++)
      w.ledge(0x873e35, x, floor + 0.12 * j, 1.23, 0.113, 0.073, 0.03)
  } else gate(w, door, 1.28, iron, true)
  if (pink || !recess) for (const dir of [-1, 1]) for (let i = 0; i < 3; i++)
    w.ledge(h.paint, door + dir * (0.66 - 0.045 * i), floor + 2.09 + 0.09 * i, 0.09 + 0.087 * i, 0.136, 0.23, 0.078)
  if (h.shutters) shutters(a, mid, eave - 2.44, 1.45, h.shutters)
  else windowPane(a, mid, eave - 2.41, peach ? 1.61 : 1.16, 1.65, 2, 0, white ? iron : ivory)
  windowPane(g, g.len / 2, eave - 2.55, 2.04, 1.79, 3, 0, white ? iron : ivory)
  if (peach) {
    for (const s of [-1, 1]) {
      a.ledge(ivory, mid + 0.93 * s, eave - 1.29, 0.13, 3.49, 0.13, 0.04)
      g.ledge(ivory, g.len / 2 + 0.87 * s, eave - 1.46, 0.08, 2.94, 0.12, 0.63)
      driveway(w, door + 1.17 + s * 0.27, door + 1.17 + s * 0.27, reach - 0.7, 0xb6634e, 0.47)
    }
    g.ledge(ivory, g.len / 2, eave - 2.88, g.len, 0.18, 0.79, 0.33)
    railing(g, g.len / 2, eave - 2.78, g.len, 0.68, ivory)
    a.ledge(ivory, mid, eave - 0.15, a.len, 0.16, 0.16, 0.04)
  }
  if (pink || white) {
    for (const v of [a, g]) v.ledge(trim, v.len / 2, v === a ? eave + (pink ? 0.41 : -0.04) : eave - 2.88, v.len, 0.11, 0.12, 0.07)
    a.ledge(trim, mid, eave - 2.59, 1.58, 0.12, 0.24, 0.08)
  }
  if (id === '0135288') railing(g, g.len / 2, eave - 2.61, 2.23, 0.29)
  if (white || id === '0135293') for (const offset of [-1.38, -0.91, 0.91, 1.38]) shrub(w, door + offset, 3.44, 1.36)
}

export function yorbaEnd(b: Batch, lot: Building, near: boolean, access?: Access, texture?: Texture) {
  const { id, p } = lot, site = sites.get(id)
  if (!site || p[0][0] !== site[0] || p.length !== site[1]) return
  const parts: Part[] = [], h = south.get(id)
  if (h) southSide(b, lot, parts, h, near)
  else if (id === '0053687' || id === '0056264') bluePair(b, lot, parts, near, texture)
  else if (id === '0051754') fortieth(b, lot, parts, near, access)
  else if (id === '0147245') crossStair(b, lot, parts, near, access)
  else if (id === '0077387') doubleGarage(b, lot, parts, near)
  else highBays(b, lot, parts, near)
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
