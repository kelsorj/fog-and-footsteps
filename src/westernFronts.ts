import type { MeshLambertMaterial } from 'three'
import { Wall, type Batch, type Building } from './geometry'
import { arch, garage, hip, ivory, panel, point, ridge, roundel, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import type { Access } from './portalSteps'
import { block, sign, stoop } from './surveyDetails'
import { recordProfile } from './surveyLevels'

const stucco = 0xe4cba2, tile = 0x99513a, stone = 0xbba387, bronze = 0x554338, dark = 0x312825

// The cap follows the roof slope in flight. The uppermost strip is just
// wide enough for the ridge, so it won't lift the camera over the eaves.
function pitched(w: Wall, parts: Part[], depth: number, low: number, high: number, across: boolean,
  cover = tile, wall = stucco) {
  ridge(w, 0, w.len, low, high, depth, cover, wall, across)
  for (let k = 0; k < 8; k++) {
    const f = (8 - k) / 8
    parts.push(volume(w, w.len / 2, -depth / 2, across ? w.len : w.len * f, across ? depth * f : depth,
      low, low + (high - low) * (k + 1) / 8))
  }
}

function portal(w: Wall, u: number, floor: number, half: number, height: number, color: number) {
  arch(w, u, floor, half + 0.28, height, half + 0.37, 0.05, color, stone)
  arch(w, u, floor, half, height, half, 0.15, color, dark)
  w.face('flat', 0x49362a, u - half * 0.72, floor, half * 1.44, height, 0.17)
  w.ledge(bronze, u, floor + height / 2, 0.053, height, 0.05, 0.19)
  for (const x of [u - half - 0.34, u + half + 0.34]) {
    w.ledge(color, x, floor + height / 2, 0.36, height, 0.4)
    for (const h of [floor + 0.21, floor + height]) w.ledge(color, x, h, 0.53, 0.23, 0.51)
  }
}

function archedLight(w: Wall, x: number, bottom: number, height: number, trim: number, near: boolean, out = 0.06) {
  arch(w, x, bottom, 0.66, height, 0.69, out, trim, 0x342f34)
  w.ledge(trim, x, bottom, 1.56, 0.13, 0.22, out)
  if (!near) return
  for (const dx of [-0.22, 0.22]) w.ledge(trim, x + dx, bottom + height / 2, 0.041, height, 0.07, out + 0.04)
  for (let j = 1; j <= 3; j++) w.ledge(trim, x, bottom + j * height / 3, 1.32, 0.052, 0.06, out + 0.04)
  for (let i = 1; i < 6; i++) {
    const a = Math.PI * i / 6
    w.b.rod(trim, w.pt(x, bottom + height, out + 0.05),
      w.pt(x + Math.cos(a) * 0.64, bottom + height + Math.sin(a) * 0.67, out + 0.05), 0.035)
  }
}

function church(b: Batch, lot: Building, near: boolean, access?: Access) {
  const parts: Part[] = [], p = lot.p
  const w = new Wall(b, ...p[14], ...p[15])
  shell(b, parts, p, lot.base - 1, 107.77, stucco)
  const nave = panel(w, -9.91, 49.89, 0)
  block(w, parts, 19.99, 59.8, 0, 19.91, 107.77, 118.26, stucco)
  pitched(nave, parts, 19.91, 118.26, 123.05, true)
  const back = new Wall(b, ...point(nave, nave.len, -19.91), ...point(nave, 0, -19.91))
  for (const side of [panel(w, 0, w.len, 0), panel(back, 19.94, 49.9, 0)]) {
    const span = side.len / 8
    for (let j = 0; j < 8; j++) {
      const x = (j + 0.5) * span
      arch(side, x, 104.4, span / 2 - 0.12, 10.47, 1.49, 0.08, stone, 0xdac29e)
      arch(side, x, 104.4, span / 2 - 0.27, 9.82, 1.46, 0.15, stucco, stucco)
      archedLight(side, x, 108.09, 4.87, bronze, near, 0.24)
      side.ledge(stucco, j * span, 110, 0.32, 16.42, 0.39)
      side.ledge(stone, j * span, 117.42, 0.46, 0.2, 0.5)
    }
    side.ledge(stone, side.len / 2, 104.36, side.len, 0.18, 0.54)
  }
  for (const x of [3, 8, 13, 18, 24, 28]) shrub(w, x, 1.42, 3.7 + 1.3 * Math.cos(x))
  w.ledge(0x4b5528, 15, 102.51, 30, 0.79, 0.72, 2.46)
  const sideDoor = new Wall(b, ...p[19], ...p[20])
  portal(sideDoor, 3.53, 102.65, 1.76, 2.49, 0xba9e86)
  for (const x of [1.39, 5.67]) {
    sideDoor.ledge(stone, x, 105.12, 0.31, 4.97, 0.61)
    for (const h of [103.21, 106.82, 107.29]) sideDoor.ledge(stucco, x, h, 0.52, 0.23, 0.74)
  }
  const low = new Wall(b, ...p[17], ...p[18])
  archedLight(low, 1.63, 103.99, 1.47, bronze, near)
  for (const wall of [low, sideDoor]) wall.ledge(stone, wall.len / 2, 107.55, wall.len, 0.18, 0.44)
  const wing = new Wall(b, ...p[21], ...p[22])
  for (let i = 0; i < 5; i++) archedLight(wing, i * 3.33 + 1.74, 103.82, 1.63, bronze, near)
  // Bell stage above the southeast corner, independent of the long nave.
  const u = -2.82
  block(w, parts, u, 5.6, 3.66, 5.6, 107.77, 128.75, stucco)
  block(w, parts, u, 5.97, 3.85, 5.97, 128.75, 129.33, stone)
  block(w, parts, u, 5.43, 3.58, 5.43, 129.33, 134.37, stone)
  const bell = volume(w, u, 0.865, 5.43, 5.43, 129.33, 134.37).p
  for (let i = 0; i < 4; i++) {
    const face = new Wall(b, ...bell[i], ...bell[(i + 1) % 4])
    for (const x of [1.61, 3.82]) arch(face, x, 129.49, 0.81, 3.39, 0.96, 0.07, stucco, dark)
    for (const x of [0.26, 2.715, 5.17]) face.ledge(stucco, x, 131.73, 0.36, 5.41, 0.44)
    face.face('flat', bronze, 2.48, 125.96, 0.47, 1.43, 0.15)
  }
  block(w, parts, u, 5.91, 3.82, 5.91, 134.37, 134.72, stucco)
  hip(panel(w, u - 2.93, u + 2.93, 3.8), 5.86, 5.86, 134.72, 2.32, 0x726154)
  parts.push(volume(w, u, 0.87, 5.9, 5.9, 134.72, 137.04))
  block(w, parts, u, 0.2, 1.77, 0.2, 137, 139.79, bronze)
  w.ledge(bronze, u, 138.93, 1.69, 0.18, 0.19, 1.67)

  const gable = new Wall(b, ...p[9], ...p[10])
  const front = panel(gable, 0, gable.len, 0.13), center = front.len / 2
  const floor = 103.29, trim = 0xbfaa95
  arch(front, center, floor, 4.06, 9.94, 4.13, 0.09, stone, 0x937964)
  arch(front, center, floor, 3.62, 9.77, 3.73, 0.16, trim, 0xb89c81)
  portal(panel(front, 0, front.len, 0.21), center, floor, 1.34, 3.22, trim)
  front.ledge(trim, center, 109.66, 7.28, 0.26, 0.89)
  roundel(front, center, 112.55, 2.48, 32, 0.28)
  roundel(front, center, 112.55, 0.57, 16, 0.32)
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6
    const at = (r: number) => front.pt(center + r * Math.cos(a), 112.55 + r * Math.sin(a), 0.35)
    b.rod(trim, at(0.59), at(2.44), 0.093)
    if (near) roundel(front, center + 1.83 * Math.cos(a), 112.55 + 1.83 * Math.sin(a), 0.41, 10, 0.36)
  }
  for (const x of [center - 3, center + 3]) front.ledge(trim, x, 106.35, 0.58, 6.19, 0.73)
  for (const x of [1.81, 4.19, 15.7, 18.1]) windowPane(front, x, 107.71, 0.72, 1.4, 1, 0, stone)
  for (const x of [2.48, front.len - 2.48]) {
    block(front, parts, x, 4.59, 5.24, 5.24, 98.06, 102.93, stucco, 0x6e7641)
    front.ledge(0x3a4b27, x, 103.15, 4.43, 0.56, 0.83, 4.74)
    front.ledge(0x40562f, x, 103.39, 2.12, 1.12, 1.76, 2.76)
  }
  stoop(gable, center, 10.32, floor, 4.9, near, access, 0xbaa18c)
  return recordProfile(lot, parts)
}

function rectory(b: Batch, lot: Building, near: boolean, access?: Access) {
  const parts: Part[] = [], w = new Wall(b, ...lot.p[9], ...lot.p[0])
  shell(b, parts, lot.p, lot.base - 1, 107.76, stucco)
  block(w, parts, 9, 18, 0, 10.01, 107.76, 111.78, stucco)
  block(w, parts, 12.2, 11.56, -10, 15.37, 107.76, 111.78, stucco)
  hip(w, 18, 10.01, 111.78, 2.29, tile)
  hip(panel(w, 18, w.len, 0), w.len - 18, 11.2, 107.76, 1.34, tile)
  parts.push(volume(w, 9, -4.97, 18, 10.02, 111.78, 114.07))
  parts.push(volume(w, 24.14, -5.6, 12.27, 11.2, 107.76, 109.1))
  pitched(panel(w, 6.42, 17.98, -7.18), parts, 18.18, 111.78, 114.07, false)
  block(w, parts, 5.62, 0.97, -3.15, 1.21, 112.13, 115.47, stucco, bronze)
  for (const x of [3.31, 6.6, 7.85, 11.36, 15.16]) {
    windowPane(w, x, 108.64, 1.13, 2.17, 1, 0, bronze)
    w.ledge(stone, x, 108.56, 1.31, 0.15, 0.3)
  }
  for (const x of [3.31, 11.36, 15.16, 19.68, 23.93, 28.26])
    archedLight(w, x, 104.05, 1.92, bronze, near)
  for (const x of [0.4, 17.61]) w.ledge(0xc08f6e, x, 107.04, 0.64, 9.49, 0.18)
  for (const x of [2, 9.49, 13.1, 17.4, 21.92, 26.08]) shrub(w, x, 1.73, 4.6)
  portal(w, 7.22, 103.4, 1.05, 2.74, 0xcabfb1)
  w.ledge(0xcabfb1, 7.22, 107.93, 3.18, 0.34, 0.59)
  stoop(w, 7.22, 2.85, 103.4, 1.29, near, access, stone)
  const end = new Wall(b, ...lot.p[0], ...lot.p[1])
  for (const x of [1.64, 5.62, 9.65]) archedLight(end, x, 104.05, 1.92, bronze, near)
  return recordProfile(lot, parts)
}

function courtyardWing(b: Batch, lot: Building, near: boolean, access?: Access) {
  const parts: Part[] = [], w = new Wall(b, ...lot.p[2], ...lot.p[3]), u = w.len / 2
  const cream = 0xdcc6a3
  shell(b, parts, lot.p, 96.4, 109.36, cream)
  hip(w, w.len, 12.83, 109.36, 0.62, tile)
  parts.push(volume(w, u, -6.42, w.len, 12.83, 109.36, 109.98))
  block(w, parts, 2.34, 1.36, -7.06, 1.34, 109.36, 112.44, stone)
  for (const side of [w, new Wall(b, ...lot.p[0], ...lot.p[1])]) {
    for (let j = -4; j <= 4; j++) {
      const x = u + j * 3.24
      if (j !== 0) archedLight(side, x, 99.14, 1.86, cream, near)
      windowPane(side, x, 102.87, 1.41, 2.14, 1, 0, bronze)
      windowPane(side, x, 106.09, 1.36, 2.02, 1, 0, bronze)
    }
    for (const y of [98.55, 102.46, 109.21]) side.ledge(stone, u, y, w.len, 0.13, 0.39)
    for (const x of [7.26, 22.26]) side.ledge(bronze, x, 103.47, 0.12, 11.65, 0.16, 0.17)
  }
  portal(w, u, 98.38, 1.09, 2.42, cream)
  w.ledge(cream, u, 102.59, 4.11, 0.22, 0.75)
  for (const side of [-1, 1]) {
    w.ledge(stone, u + side * 0.93, 104.02, 0.24, 2.87, 0.47)
    b.rod(stone, w.pt(u + side * 1.33, 105.29, 0.18), w.pt(u, 106.15, 0.18), 0.22)
    for (const x of [3.9, 5.6, 8.23]) shrub(w, u + side * x, 1.2, x === 3.9 ? 2.69 : 1.2)
  }
  stoop(w, u, 3.32, 98.38, 1.6, near, access, stone)
  return recordProfile(lot, parts)
}

function bungalow(b: Batch, lot: Building, near: boolean, access?: Access) {
  const parts: Part[] = [], p = lot.p, w = new Wall(b, ...p[6], ...p[7])
  const cream = 0xffefd8, cover = 0x765544
  shell(b, parts, p, 84, 88.86, cream)
  // Garage slopes down to the left. The taller gable sits over the front door.
  block(w, parts, 9.61, 11.54, 0, 11.93, 88.86, 90.06, cream)
  block(w, parts, 10.64, 8.16, -11.91, 2.83, 88.86, 90.06, cream)
  pitched(panel(w, 7.65, w.len, 0), parts, 14.81, 90.06, 91.94, false, cover, cream)
  hip(panel(w, 3.84, 9.62, 0), 5.78, 11.89, 90.06, 1.17, cover)
  parts.push(volume(w, 6.73, -5.94, 5.78, 11.89, 90.06, 91.23))
  block(w, parts, 6.2, 0.37, -3.94, 0.5, 90.4, 91.86, bronze)
  b.triangle('flat', cream, w.pt(0, 88.86), w.pt(3.84, 88.86), w.pt(3.84, 90.06))
  b.quad('flat', cover, w.pt(-0.15, 88.86, 0.21), w.pt(3.91, 90.11, 0.21),
    w.pt(3.91, 90.11, -6.58), w.pt(-0.56, 88.86, -6.58))
  garage(w, 1.96, 86.05, 2.71, bronze, false)
  for (const u of [4.77, 5.86, 6.95]) windowPane(w, u, 87.94, 1.07, 1.54, 1, 0, bronze)
  for (const u of [11.82, 14.11]) windowPane(w, u, 87.96, 1.42, 1.56, 1, 0, bronze)
  arch(w, 9.29, 87.11, 0.94, 1.37, 0.89, 0.13, cream, dark)
  w.face('flat', bronze, 8.87, 87.11, 0.84, 2.02, 0.16)
  stoop(w, 9.29, 1.9, 87.11, 1.14, near, access, stone)
  for (const u of [4.31, 5.89, 7.14, 11.01, 13.04, 14.64]) shrub(w, u, 0.87, 0.81)
  for (const [start, end] of [[3.71, 8.14], [10.47, 15.31]]) {
    const fence = panel(w, start, end, 4.83)
    const h = b.at(...point(fence, fence.len / 2, 0))
    for (const y of [0.19, 0.72]) fence.ledge(ivory, fence.len / 2, h + y, fence.len, 0.07, 0.08)
    for (let x = 0; x < fence.len; x += 0.18) {
      const top = b.at(...point(fence, x, 0)) + 0.96
      fence.ledge(ivory, x, top - 0.53, 0.09, 1.06, 0.046, 0.05)
      if (near) b.triangle('flat', ivory, fence.pt(x - 0.045, top, 0.073), fence.pt(x + 0.045, top, 0.073),
        fence.pt(x, top + 0.085, 0.073))
    }
    parts.push(volume(fence, fence.len / 2, 0, fence.len, 0.08, h - 0.3, h + 1))
  }
  return recordProfile(lot, parts)
}

function hillsideHouse(b: Batch, lot: Building, near: boolean, access?: Access) {
  const parts: Part[] = [], p = lot.p, w = new Wall(b, ...p[3], ...p[4])
  const angled = new Wall(b, ...p[4], ...p[5]), door = new Wall(b, ...p[6], ...p[7])
  const white = 0xe8ebef, edge = 0x37404a
  shell(b, parts, p, 111.84, 118.54, white)
  garage(w, 1.68, 112.96, 2.61, white, true)
  for (const face of [w, angled, door]) face.ledge(edge, face.len / 2, 118.48, face.len + 0.16, 0.21, 0.41)
  for (const x of [0.63, 1.62, 2.61]) windowPane(w, x, 116.01, 0.78, 1.61, 1, 0, edge)
  for (const x of [0.53, 1.63]) windowPane(angled, x, 116.01, 0.78, 1.61, 1, 0, edge)
  arch(door, 1.02, 115.43, 0.87, 2.01, 0.34, 0.09, ivory, dark)
  door.face('flat', bronze, 0.53, 115.43, 0.98, 2.07, 0.13)
  stoop(door, 1.02, 2.02, 115.43, 3.11, near, access, 0x787773)
  for (const x of [0.1, 1.94]) {
    block(door, parts, x, 0.19, 1.15, 1.14, 113.01, 116.21, white, white)
    b.rod(white, door.pt(x, 116.14, 1.1), door.pt(x, 114.12, 4.19), 0.2)
    for (let i = 0; i < 10; i++) door.ledge(white, x, 114.36 - i * 0.1, 0.17, 3.56 - i * 0.2, 0.32, 1.29 + i * 0.31)
  }
  return recordProfile(lot, parts)
}

function chapel(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const parts: Part[] = [], p = lot.p, w = new Wall(b, ...p[18], ...p[19])
  const blue = 0x505989, plum = 0x734768, rose = 0xbc7290, roof = 0x525264
  shell(b, parts, p, 175.8, 185.06, blue)
  block(w, parts, 8.75, 36.5, 0, 12.69, 185.06, 191.09, blue)
  pitched(panel(w, -9.5, 27, 0), parts, 12.69, 191.09, 192.58, true, roof, blue)
  block(w, parts, -7.09, 5.22, 1.05, 2.52, 180.93, 200.41, rose, roof)
  block(w, parts, -7.09, 0.19, -0.01, 0.21, 200.4, 201.96, plum)
  w.ledge(plum, -7.09, 201.4, 1.07, 0.16, 0.17, -0.11)
  const end = new Wall(b, ...p[10], ...p[11])
  const towerEnd = new Wall(b, ...point(w, -9.7, -1.47), ...point(w, -9.7, 1.05))
  for (const wall of [panel(w, -9.7, -4.48, 1.05), towerEnd]) {
    wall.face('flat', dark, 0.38, 194.6, wall.len - 0.76, 5.43, 0.04)
    for (let j = 0; j < 22; j++) wall.ledge(plum, wall.len / 2, 194.7 + j * 0.24, wall.len - 0.76, 0.11, 0.11, 0.08)
    for (const x of [0.18, wall.len / 2, wall.len - 0.18]) wall.ledge(plum, x, 190.69, 0.24, 19.31, 0.27)
  }
  for (const x of [0.23, end.len - 0.23]) end.ledge(rose, x, 186.68, 0.36, 9.15, 0.35)
  end.face('flat', ivory, 0.66, 187.4, end.len - 1.32, 1.41, 0.12)
  for (let j = 1; j < 6; j++) end.ledge(0x474975, end.len / 2, 181.95 + j * 1.38, end.len, 0.09, 0.13)
  if (near) {
    sign(end, owned, 'Sunday 10:30 AM', '#342e43', end.len / 2, 187.94, 5.14, 0.81, 0.16)
    sign(end, owned, 'Celebrate the Goddess', '#342e43', end.len / 2, 187.42, 5.13, 0.58, 0.16)
  }
  for (const x of [1.21, 3.23, 5.59]) shrub(end, x, 1.4, 1.86)
  const annex = new Wall(b, ...p[21], ...p[22])
  annex.face('flat', 0xe8ae55, 0, 179.48, annex.len, 5.59, 0.04)
  annex.ledge(0xe8ae55, annex.len / 2, 185.06, annex.len + 0.53, 0.24, 0.91)
  windowPane(annex, annex.len / 2, 183.42, annex.len - 0.86, 1.35, 4, 0.11, bronze)
  for (const x of [-8.4, -6.8, -5.36, 11.29]) shrub(w, x, 2.12, 2.39)
  const canopy = panel(w, -4.48, w.len, 0)
  block(canopy, parts, canopy.len / 2, canopy.len, 2.23, 2.24, 184.61, 184.92, plum, roof)
  canopy.ledge(ivory, canopy.len / 2, 184.87, canopy.len, 0.074, 0.08, 2.25)
  for (const x of [0.22, 4, 8, 12, 16]) canopy.ledge(plum, x, 182.71, 0.34, 3.88, 0.34, 2.01)
  canopy.face('flat', dark, 4.19, 181.2, 7.78, 3.4, 0.05)
  if (near) {
    for (let i = 0; i < 46; i++) w.ledge(0x424974, 0.15 + 0.3 * i, 187.94, 0.047, 5.97, 0.06)
    roundel(w, 4.12, 187.78, 1.38, 16, 0.14)
  }
  return recordProfile(lot, parts)
}

export function westernFronts(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[], access?: Access) {
  const { id, p } = lot
  if (id === '0001578' && p.length === 23 && p[0][0] === -6513.35) return church(b, lot, near, access)
  if (id === '0006969' && p.length === 10 && p[0][0] === -6498.89) return rectory(b, lot, near, access)
  if (id === '0009941' && p.length === 4 && p[0][0] === -6554.64) return courtyardWing(b, lot, near, access)
  if (id === '0028114' && p.length === 8 && p[0][0] === -5980.72) return bungalow(b, lot, near, access)
  if (id === '0036192' && p.length === 9 && p[0][0] === -5739.16) return hillsideHouse(b, lot, near, access)
  if (id === '0003170' && p.length === 23 && p[0][0] === -4632.24) return chapel(b, lot, near, owned)
}
