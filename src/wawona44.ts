import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, Wall, type Point } from './geometry'
import { iron, ivory, panel, point, roundel, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, gate, projection, sign } from './surveyDetails'
import { balcony, roomRoof, streetShell } from './rowHouse'
import { fanlights, pairedCap, pairedRooms, pairDrive, pairEntry, shutters, type PairHouse } from './avenuePair'
import { driveway } from './forestView'
import { type Access, portalSteps } from './portalSteps'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  recess: number
  style: 'band' | 'shutters' | 'stone' | 'gold' | 'iris' | 'balcony' | 'blue'
}

const homes = new Map<string, Home>([
  ['0132651', { anchor: -9036.74, count: 4, edge: 2, outline: 'plain', style: 'band', trim: 0x333e40,
    paint: 0xdfdacf, roof: 'flat', eave: 22.87, peak: 23.59, door: 5.91, garage: 2.05, cut: 2.32, reach: 4.28,
    enamel: 0x6e9c98, span: 2.61, width: 1.4, recess: 0.83 }],
  ['0138042', { anchor: -9037.47, count: 4, edge: 2, outline: 'plain', style: 'shutters', trim: 0x686b64,
    paint: 0xe2ded8, roof: 'flat', eave: 22.79, peak: 23.79, door: 5.28, garage: 1.86, cut: 2.02, reach: 4.33,
    enamel: 0xe1dcd3, span: 2.58, width: 1.4, recess: 0.91 }],
  ['0132741', { anchor: -9038.33, count: 6, edge: 2, end: 5, outline: 'plain', style: 'stone', trim: 0xe3e3df,
    paint: 0xb5a795, roof: 'flat', eave: 22.76, peak: 23.72, door: 5.81, garage: 2.01, cut: 2.06, reach: 4.44,
    enamel: 0xc5b5a1, span: 2.64, width: 1.4, recess: 0.95 }],
  ['0138536', { anchor: -9039.18, count: 4, edge: 2, outline: 'plain', style: 'gold', trim: 0x973738,
    paint: 0xcfac73, roof: 'gable', eave: 22.69, peak: 23.97, door: 5.53, garage: 1.83, cut: 1.83, reach: 4.39,
    enamel: 0xc5a671, span: 2.55, width: 1.4, recess: 0.81 }],
  ['0135376', { anchor: -9039.89, count: 4, edge: 2, outline: 'plain', style: 'iris', trim: 0xe5e2dc,
    paint: 0xc0baba, roof: 'flat', eave: 22.6, peak: 23.48, door: 5.71, garage: 1.97, cut: 2.2, reach: 4.4,
    enamel: 0xe2dedb, span: 2.55, width: 1.4, recess: 0.76 }],
  ['0105296', { anchor: -9037.55, count: 10, edge: 2, end: 7, outline: 'plain', style: 'balcony', trim: 0xe7e5dc,
    paint: 0xceae9a, roof: 'slope', eave: 22.51, peak: 23.54, door: 5.27, garage: 2.96, cut: 2.47, reach: 4.47,
    enamel: 0xb39579, span: 2.38, width: 1.04, recess: 0.57 }],
  ['0104555', { anchor: -9038.33, count: 6, edge: 2, outline: 'plain', style: 'blue', trim: 0xe6e5dc,
    paint: 0x8da6ab, roof: 'slope', eave: 22.47, peak: 23.69, door: 5.87, garage: 3.11, cut: 2.38, reach: 4.01,
    enamel: 0xc5c4c3, span: 2.47, width: 1.4, recess: 0.92 }],
])

const apartments = new Map([
  ['0031626', { anchor: -9071.41, count: 10, paint: 0x7b88a0, garage: 4.88, door: 1.11, edge: 0 }],
  ['0031429', { anchor: -9071.23, count: 8, paint: 0xd2cfc1, garage: 2.89, door: 6.57, edge: 7 }],
  ['0031092', { anchor: -9072.95, count: 10, paint: 0xc3ab96, garage: 4.74, door: 1.12, edge: 0 }],
  ['0017439', { anchor: -9070.56, count: 6, paint: 0xb0a889, garage: 2.62, door: 0, edge: 0 }],
])

export const wawona44Site = (id: string) =>
  homes.has(id) || apartments.has(id) || id === '0005974' || id === '0003758'

function wall(b: Batch, lot: Building, edge: number, end = (edge + 1) % lot.p.length) {
  return new Wall(b, ...lot.p[edge], ...lot.p[end])
}

// Each stair goes back into a notch between two walls. The ground door
// below the white balcony is independent of the outside stair beside it.
function sideFlight(w: Wall, y: number, near: boolean, access?: Access) {
  const x = w.len / 2
  const at = panel(w, 0, w.len, 1.1)
  portalSteps(at, y, 3.32, near, access, [], 0x928479)
  w.ledge(0x918372, x, y - 1.63, w.len, 3.26, 1.1, 0.55)
  if (access) access.colliders.push(access.walker.box(...w.pt(x, y - 0.1, 0.55), w.len, 0.2, 1.1, w.yaw))
  if (near) {
    w.ledge(0x4e4038, x, y + 1.11, w.len - 0.04, 2.22, 0.082, 0.04)
    driveway(w, x, x, 6.74, 0xb0a798, w.len)
  }
}

function cottage(b: Batch, lot: Building, parts: Part[], h: Home, near: boolean, access?: Access) {
  const { style: s, paint, door, eave, peak, trim } = h
  const y = eave - 2.91
  if (s === 'blue') {
    shell(b, parts, lot.p, lot.base - 1, eave, paint)
    const w = wall(b, lot, 2), stairs = wall(b, lot, 4)
    sideFlight(stairs, y, near, access)
    block(w, parts, w.len + 0.43, 0.86, 0.05, 0.14, y + 0.33, y + 0.62, paint)
    roomRoof(w, parts, h, 'slope', 0x434853)
    if (!near) return
    const grade = pairDrive(w, h, h.enamel, 3)
    const back = panel(w, 0, w.len, -0.26)
    for (let j = 1; j < 17; j++) w.ledge(0x6c8287, w.len / 2, y + j * 0.166, w.len, 0.021, 0.052, 0.022)
    for (const x of [1.78, 4.7]) {
      windowPane(w, x, y + 0.66, 1.46, 1.76, 2, 0.068, trim)
      w.ledge(trim, x, y + 1.19, 1.46, 0.051, 0.049, 0.131)
    }
    for (const dx of [-0.91, 0.91]) w.ledge(iron, h.garage + dx, grade + 0.14, 0.31, 0.16, 0.06, 0.16)
    for (const x of [1.17, 5.31]) shrub(back, x, 1.04, 0.91)
    return
  }
  if (s === 'balcony') {
    const w = streetShell(b, lot, parts, h)
    const bay = projection(w, parts, 3.11, 3.73, y, eave, paint)
    roomRoof(w, parts, h, 'slope', 0x75524a)
    roomRoof(bay, parts, h, 'gable', 0x78594b, peak + 0.16, 2.36)
    sideFlight(wall(b, lot, 8), y, near, access)
    if (!near) return
    pairEntry(w, h, 'bars')
    pairDrive(w, h, 0x997f6a, 0)
    for (const [a, c] of [[0, door - 0.57], [door + 0.57, w.len]])
      w.face('brick', 0xffd4c9, a, y - 3.41, c - a, 3.41, 0.023, [0, 0, (c - a) / 1.42, 2.41])
    windowPane(bay, bay.len / 2, y + 0.31, 2.47, 2.17, 4, 0.069, ivory)
    balcony(bay, 3.52, y + 0.32, ivory, true)
    return
  }
  const { w, l, r } = s === 'shutters' ? pairedCap(b, lot, parts, h, 0x504e4e)
    : pairedRooms(b, lot, parts, { ...h, project: 'right' }, 0x514e4e, paint, 'hip')
  if (s !== 'gold' && s !== 'shutters')
    block(r, parts, r.len / 2, r.len, 0.033, 0.37, peak, peak + (s === 'band' ? 0.63 : 0.24), paint)
  block(w, parts, l.len - 0.37, 0.61, -0.32, 0.91, eave, peak + 0.52, paint)
  block(w, parts, l.len - 0.37, 0.69, -0.28, 0.99, peak + 0.51, peak + 0.61, iron)
  if (!near) return
  const grade = pairDrive(w, h, h.enamel, 0)
  const floor = pairEntry(w, h, s === 'gold' ? 'round' : 'bars')
  if (s === 'stone') fanlights(w, h, grade, 2)
  if (s === 'band') {
    const side = wall(b, lot, 1)
    const green = 0x628a84
    for (const f of [l, side]) {
      f.ledge(green, f.len / 2, y + 1.51, f.len, 1.74, 0.047, 0.026)
      for (let j = 1; j < 8; j++) f.ledge(0x4b736a, f.len / 2, y + 0.64 + j * 0.22, f.len, 0.018, 0.021, 0.051)
    }
    for (const x of [4.83, side.len - 1.13]) windowPane(side, x, y + 0.64, 1.39, 1.74, 2, 0.087, trim)
    windowPane(side, 4.83, grade + 0.81, 0.78, 1.03, 1, 0.059, trim)
    for (const dx of [-0.49, 0, 0.49]) r.ledge(trim, r.len / 2 + dx, y + 0.47, 0.069, 0.13, 0.32, 0.14)
    for (let i = 1; i <= 4; i++) w.ledge(ivory, h.garage, grade + i * 0.46, h.span, 0.051, 0.05, 0.17)
    for (const dx of [-0.43, 0.43]) w.ledge(ivory, h.garage + dx, grade + 1.13, 0.046, 2.28, 0.05, 0.17)
    shrub(w, 4.26, 0.81, 1.26)
  }
  if (s === 'stone' || s === 'iris') {
    const stone = s === 'stone'
    const course = (f: Wall, a: number, c: number, base: number, top: number) => {
      const color = stone ? 0xb0a38e : 0x8e7a72
      f.face('flat', color, a, base, c - a, top - base, 0.015)
      for (let j = 1; base + j * 0.16 < top; j++) {
        const yy = base + j * 0.16
        f.ledge(0x655d55, (a + c) / 2, yy, c - a, 0.014, 0.018, 0.023)
        for (let x = a + 0.13 + j % 3 * 0.21; x < c; x += 0.74)
          f.ledge(0x786b5b, x, yy - 0.08, 0.016, 0.16, 0.017, 0.024)
      }
    }
    course(w, 0, door - 0.74, grade - 0.21, y)
    course(w, door + 0.74, w.len, grade - 0.21, y)
    if (stone) {
      for (const f of [l, r]) course(f, 0, f.len, y, peak)
      for (const u of [3.97, 7.21]) shrub(w, u, 0.76, 2.06)
    } else {
      const back = panel(w, 0, w.len, -h.recess)
      roundel(back, door, floor + 1.18, 0.47, 18, 0.22)
    }
  }
  const small = s === 'band'
  windowPane(l, small ? 0.91 : l.len / 2, y + 0.61, small ? 1.54 : 2.04, 1.79, small ? 2 : 3, 0.076, small ? trim : ivory)
  windowPane(r, r.len / 2, y + 0.69, 1.49, 1.68, 2, 0.074, small ? trim : ivory)
  if (s === 'shutters') shutters(l, y + 0.57, 2.04, trim, true)
  if (s === 'shutters' || s === 'gold') shutters(r, y + 0.61, 1.49, trim, true)
  if (s === 'iris' || s === 'gold') l.ledge(ivory, l.len / 2, y + 1.23, 2.04, 0.058, 0.065, 0.13)
  if (s === 'gold') {
    panel(w, 0, w.len, -h.recess).ledge(trim, door, floor + 1.09, 1.29, 2.12, 0.045, 0.108)
    r.ledge(iron, r.len / 2, y + 0.56, 2.37, 0.13, 0.41, 0.14)
  }
}

function sectional(w: Wall, center: number, span: number, reach: number, paint: number) {
  driveway(w, center, center, reach, 0xb4aa9b, span + 0.26)
  const base = w.b.at(...point(w, center, 0))
  w.ledge(ivory, center, base + 1.01, span, 2.44, 0.081, 0.064)
  const n = span > 3 ? 4 : 2
  for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++)
    w.ledge(paint, center + (i + 0.5 - n / 2) * span / n, base + 0.24 + j * 0.43, span / n - 0.075, 0.35, 0.049, 0.119)
}

function escapeRail(w: Wall, x: number, base: number, flip: boolean) {
  const rail = 0x595961
  w.ledge(rail, x, base, 2.83, 0.084, 0.96, 0.44)
  for (let j = -8; j <= 8; j++) w.ledge(rail, x + j * 0.17, base + 0.51, 0.029, 1.01, 0.049, 0.91)
  w.ledge(rail, x, base + 1.01, 2.83, 0.058, 0.079, 0.91)
  for (const dx of [-1.32, 0, 1.32])
    w.b.rod(rail, w.pt(x + dx, base - 0.47, 0.053), w.pt(x + dx, base, 0.93), 0.047)
  const step = (t: number, dx = 0) => w.pt(x + (flip ? 1 : -1) * (t - 0.5) * 1.61 + dx, base + t * 2.99, 0.96)
  for (const dx of [-0.31, 0.31]) w.b.rod(rail, step(0, dx), step(1, dx), 0.051)
  for (let j = 1; j < 11; j++) w.b.box(rail, ...step(j / 11), 0.62, 0.045, 0.056, w.yaw)
}

// Three deep lots have a double sectional door and a pair of fire escapes.
// The fourth turns onto Wawona, where the entry is between the garages.
function flats(b: Batch, lot: Building, parts: Part[], near: boolean) {
  const h = apartments.get(lot.id)!
  const { paint, edge, garage, door } = h
  const corner = !door, flip = edge === 7, blue = lot.id === '0031626'
  const y = corner ? 19.53 : 19.44
  const top = y + 6.11
  const w = wall(b, lot, edge)
  const side = wall(b, lot, 1)
  const p = lot.p.slice()
  if (corner) p.splice(2, 0, point(side, 6.81, 0), point(side, 6.81, -1.31), point(side, 9.22, -1.31), point(side, 9.22, 0))
  else {
    const a = door - 0.87, c = door + 0.87
    p.splice(edge + 1, 0, point(w, a, 0), point(w, a, -1.17), point(w, c, -1.17), point(w, c, 0))
  }
  shell(b, parts, p, lot.base - 0.92, y, 0xc3b49f)
  shell(b, parts, lot.p, y, top, paint)
  block(w, parts, w.len / 2, w.len + 0.13, 0.29, 4.31, top, top + 0.41, ivory)
  const x = corner ? 6.54 : flip ? 2.22 : w.len - 2.22
  const bay = projection(w, parts, x, corner ? 4.67 : 4.38, y, top, paint)
  if (corner) {
    block(side, parts, side.len / 2, side.len + 0.43, 0.49, 2.01, top, top + 0.41, ivory)
    if (!near) return
    sectional(w, garage, 4.91, 6.39, 0x688391)
    sectional(w, 7.04, 2.33, 6.39, 0x688391)
    sectional(side, 4.48, 3.84, 6.09, 0x688391)
    sectional(side, 12.12, 5.11, 6.09, 0x688391)
    sectional(side, 16.42, 2.53, 6.09, 0x688391)
    const back = panel(side, 0, side.len, -1.31)
    driveway(back, 8.01, 8.01, 7.37, 0xbeb2a0, 2.31)
    gate(back, 8.01, 2.26, iron, true)
    for (const level of [y, y + 2.99]) {
      windowPane(w, 2.04, level + 0.74, 3.41, 1.64, 3, 0.067, ivory)
      windowPane(bay, 3.42, level + 1.32, 1.19, 0.93, 2, 0.061, ivory)
      for (const u of [2.17, 6.22, 10.47, 15.65, 20.49]) windowPane(side, u, level + 0.79, 2.48, 1.53, 3, 0.066, ivory)
      for (const u of [6.22, 15.65]) escapeRail(side, u, level + 0.19, level === y)
    }
    bay.ledge(0xbcb4a6, 1.17, y + 3.01, 1.91, 5.32, 0.053, 0.03)
    return
  }
  if (!near) return
  const back = panel(w, 0, w.len, -1.17)
  gate(back, door, 1.61, iron, true)
  driveway(back, door, door, 7.33, 0xb8ad9c, 1.77)
  sectional(w, garage, 4.69, 6.28, blue ? 0x65728c : flip ? 0xc9c6bf : 0xb59e86)
  const railAt = flip ? 5.98 : 1.63
  for (const level of [y, y + 2.99]) {
    escapeRail(w, railAt, level + 0.33, flip)
    windowPane(w, railAt, level + 0.34, 1.96, 1.99, 2, 0.076, ivory)
    windowPane(bay, 2.19, level + 0.83, 3.34, 1.54, 3, 0.067, flip ? iron : ivory)
  }
  if (blue) for (let u = 0.09; u < bay.len; u += 0.24) bay.ledge(0x657388, u, y + 3, 0.015, 5.96, 0.041, 0.021)
  if (!flip) w.face('brick', 0xffdacb, w.len - 0.33, y - 3.67, 0.33, 3.67, 0.018)
  shrub(w, flip ? 0.36 : 0.24, 0.47, 0.78)
}

// The hotel turns the corner with a narrow polygonal tower. Both drives
// enter from Sloat. The long wall on 44th has paired windows, no shops.
function inn(b: Batch, lot: Building, parts: Part[], near: boolean, owned: MeshLambertMaterial[]) {
  const w = wall(b, lot, 14), right = wall(b, lot, 15), side = wall(b, lot, 17)
  const siding = 0x978a73, ochre = 0xab6648, tile = 0x514c43, trim = 0xe1d4ba
  const floor = 18.56, eave = 21.91
  const p = lot.p.slice()
  const portals = [[0.17, 3.58], [7.21, 11.85]]
  p.splice(15, 0, ...portals.flatMap(([a, c]) => [
    point(w, a, 0), point(w, a, -4.11), point(w, c, -4.11), point(w, c, 0),
  ]))
  shell(b, parts, p, lot.base - 0.91, floor, siding)
  shell(b, parts, lot.p, floor, eave, siding, tile)
  roomRoof(w, parts, { paint: siding, eave, peak: 22.81 }, 'hip', tile, 22.81, 6.79)
  roomRoof(side, parts, { paint: siding, eave, peak: 22.84 }, 'hip', tile, 22.84, 6.84)
  const center = right.len - 1.37
  const ring: Point[] = Array.from({ length: 8 }, (_, j) => {
    const angle = (j - 0.5) * Math.PI / 4
    return point(right, center + 2.27 * Math.sin(angle), -1.04 + 2.27 * Math.cos(angle))
  })
  shell(b, parts, ring, lot.base - 0.69, 23.83, trim)
  const apex = right.pt(center, 25.62, -1.04)
  for (let j = 0; j < ring.length; j++) {
    const f = new Wall(b, ...ring[j], ...ring[(j + 1) % ring.length])
    b.triangle('flat', tile, f.pt(-0.09, 23.79, 0.21), f.pt(f.len + 0.09, 23.79, 0.21), apex)
    f.ledge(tile, f.len / 2, 23.78, f.len + 0.19, 0.14, 0.37, 0.09)
    if (near) {
      for (const y of [15.79, 18.87]) {
        windowPane(f, f.len / 2, y, 1.03, 1.49, 2, 0.058, trim)
        f.ledge(ochre, f.len / 2, y + 2.19, 1.09, 0.91, 0.09, 0.05)
        f.ledge(0x643a30, f.len / 2, y + 2.19, 0.77, 0.63, 0.049, 0.11)
        f.ledge(ochre, f.len / 2, y + 2.19, 0.62, 0.48, 0.032, 0.15)
      }
      roundel(f, f.len / 2, 22.57, 0.47, 10, 0.11)
      for (const x of [0.62, f.len - 0.62]) f.ledge(ochre, x, 23.41, 0.29, 0.44, 0.053, 0.064)
    }
  }
  block(right, parts, center, 0.13, -0.97, 0.13, 23.83, 25.87, tile)
  for (const x of [1.71, 8.72, 14.01, 20.47, 25.22]) {
    const bay = projection(w, parts, x, 3.29, floor, eave, trim)
    if (near) {
      windowPane(bay, bay.len / 2, floor + 0.83, 2.63, 1.84, 3, 0.071, ivory)
      for (const dx of [-0.79, 0.79]) {
        bay.ledge(ochre, 1.65 + dx, floor + 0.38, 1.34, 0.56, 0.084, 0.064)
        bay.ledge(0x66392c, 1.65 + dx, floor + 0.38, 0.97, 0.34, 0.053, 0.119)
      }
      if (x > 12) windowPane(w, x, 15.85, 2.71, 1.49, 3, 0.058, trim)
    }
  }
  if (!near) return
  for (const [a, c] of portals) {
    const rear = panel(w, a, c, -4.11)
    driveway(rear, rear.len / 2, rear.len / 2, 8.67, 0x958c83, rear.len)
    rear.ledge(0x282628, rear.len / 2, floor - 1.78, rear.len, 3.56, 0.079, 0.041)
    w.ledge(0x635546, (a + c) / 2, floor + 0.038, c - a, 0.12, 4.15, -2.04)
  }
  for (const f of [w, side]) for (let j = 1; j <= 17; j++)
    f.ledge(0x736951, f.len / 2, floor + j * 0.19, f.len, 0.025, 0.043, 0.018)
  for (let i = 0; i < 7; i++) {
    const u = 3.37 + i * 3.36
    for (const y of [15.95, 19.14]) {
      side.ledge(trim, u, y + 0.56, 1.53, 2.46, 0.073, 0.039)
      windowPane(side, u, y + 0.12, 1.29, 1.53, 2, 0.112, ivory)
      side.ledge(0x473e38, u, y - 0.21, 1.28, 0.49, 0.067, 0.11)
    }
    side.ledge(0x653830, u, floor - 0.18, 1.32, 0.74, 0.062, 0.106)
    side.ledge(ochre, u, floor - 0.18, 1.17, 0.61, 0.044, 0.155)
  }
  right.ledge(0x244368, 1.78, 19.92, 3.49, 1.08, 0.17, 0.102)
  sign(right, owned, 'HOTEL', '#fff2cf', 1.78, 19.63, 2.92, 0.6, 0.201)
}

// The brick storefront stops at the chamfer. The upper floors step out
// over it, while the single-storey service wing continues east on Sloat.
function market(b: Batch, lot: Building, parts: Part[], near: boolean, owned: MeshLambertMaterial[]) {
  const pink = 0xc58e80, cap = 0x915848, base = lot.base - 0.79
  const floor = 20.01, eave = 26.08
  const p = lot.p, wallAt = (edge: number, end?: number) => wall(b, lot, edge, end)
  const north = wallAt(1, 4), shop = wallAt(4), door = wallAt(5), south = wallAt(9, 12)
  const rear = wallAt(16)
  const notch = (w: Wall, a: number, c: number, d: number) => [
    point(w, a, 0), point(w, a, -d), point(w, c, -d), point(w, c, 0),
  ]
  const front = [p[1], p[4], p[5], ...notch(door, 0.09, door.len - 0.09, 1.15), p[6], p[7], p[8], p[9],
    ...notch(south, 2.51, 5.34, 1.46), p[12], p[14], p[15], ...p.slice(16)]
  shell(b, parts, front, base, floor, 0x9e5f4c)
  const upper = [...p.slice(1, 16), point(wallAt(0), 10.29, 0)]
  shell(b, parts, upper, floor, eave, pink)
  shell(b, parts, upper, eave, eave + 0.53, cap)
  for (const i of [4, 8, 12]) {
    const f = wallAt(i)
    const n = i === 4 ? 1 : 3
    for (let j = 0; j < n; j++)
      block(f, parts, f.len / 2 + (j - (n - 1) / 2) * 0.51, 0.38, -0.69, 0.48, eave, eave + 2.09, pink)
  }
  if (!near) return
  for (let i = 0; i < 15; i++) {
    const f = new Wall(b, ...front[i], ...front[i + 1])
    f.face('brick', 0xffe3cc, 0, base, f.len, floor - base, 0.012, [0, 0, f.len / 1.42, (floor - base) / 1.42])
  }
  for (let i = 1; i <= 14; i++) {
    const f = wallAt(i)
    const wide = f.len > 2.31
    f.ledge(cap, f.len / 2, eave + 0.16, f.len + 0.067, 0.15, 0.23, 0.109)
    for (const y of [floor, floor + 3.03]) {
      const width = wide ? Math.min(f.len - 0.49, 2.69) : f.len * 0.69
      windowPane(f, f.len / 2, y + (wide ? 0.83 : 1.02), width, wide ? 1.63 : 1.39, wide ? 3 : 1, 0.053, 0x473936)
      if (wide) f.ledge(0x967348, f.len / 2, y + 0.91, width, 0.21, 0.069, 0.104)
    }
  }
  const glass = panel(door, 0, door.len, -1.15)
  const lobby = panel(south, 2.51, 5.34, -1.46)
  for (const [f, x, span] of [[north, 1.09, 1.07], [glass, glass.len / 2, 1.63], [lobby, lobby.len / 2, 2.78]] as const) {
    gate(f, x, span, iron, true)
    driveway(f, x, x, 4.97, 0xb0a79b, span)
  }
  sectional(rear, 2.43, 4.29, 5.66, 0xd2c7bc)
  for (const [w, x, width] of [[shop, 4.16, 2.63], [wallAt(6), 1.91, 2.43]] as const) {
    windowPane(w, x, floor - 2.92, width, 1.97, 3, 0.069, 0x684841)
    for (let j = -7; j <= 7; j++) w.ledge(iron, x + j * width / 15, floor - 1.94, 0.024, 1.98, 0.051, 0.16)
    w.ledge(ivory, x, floor - 0.47, width + 0.66, 0.63, 0.23, 0.16)
    sign(w, owned, 'GROCERIES', '#792e23', x, floor - 0.64, width + 0.46, 0.36, 0.29)
  }
}

export function wawona44(b: Batch, lot: Building, near: boolean, access?: Access, owned: MeshLambertMaterial[] = []) {
  const h = homes.get(lot.id), apt = apartments.get(lot.id)
  const parts: Part[] = []
  if (h && h.anchor === lot.p[0][0] && h.count === lot.p.length) cottage(b, lot, parts, h, near, access)
  else if (apt && apt.anchor === lot.p[0][0] && apt.count === lot.p.length) flats(b, lot, parts, near)
  else if (lot.id === '0005974' && lot.p.length === 20 && lot.p[0][0] === -9018.02) market(b, lot, parts, near, owned)
  else if (lot.id === '0003758' && lot.p.length === 18 && lot.p[0][0] === -9073.58) inn(b, lot, parts, near, owned)
  else return
  lot.top = Math.max(...parts.map(part => part.top))
  return recordProfile(lot, parts)
}
