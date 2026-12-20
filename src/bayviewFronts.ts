import type { MeshLambertMaterial } from 'three'
import { Wall, type Batch, type Building } from './geometry'
import { bay, garage, iron, ivory, panel, point, railing, ridge, shell, volume, windowPane, type Part } from './houseDetails'
import { entry, shopWindow } from './judahShops'
import { portalSteps, type Access } from './portalSteps'
import { block, sign } from './surveyDetails'
import { recordProfile } from './surveyLevels'

// Evans Avenue. Keep the forecourt open under the overhanging classroom.
// Separate the rear wing, stair drum and clerestory in the height profile.
function college(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const parts: Part[] = [], p = lot.p
  const w = new Wall(b, ...p[25], ...p[26])
  const stone = 0xb8ab99, dark = 0x756b64, glass = 0x30414b
  const back = panel(w, 0, w.len, -6.45)
  shell(b, parts, [...p.slice(0, 26), point(w, 0, -6.45), point(w, w.len, -6.45), ...p.slice(27)],
    lot.base - 1, 25.36, stone)
  // The drum continues above the roof on the left. Its vertical flutes
  // are detail only, so the wall used by the walker stays identical.
  const ring = Array.from({ length: 32 }, (_, j) => {
    const angle = Math.PI * j / 16
    return point(w, -0.44 + 2.26 * Math.cos(angle), -1.49 + 2.26 * Math.sin(angle))
  })
  shell(b, parts, ring, 15.2, 31.92, 0xa59e8e)
  if (near) for (const [x, z] of ring) b.post(0x958e80, x, 17.11, z, 14.74, 0.046)
  block(w, parts, -2.1, 18.9, -6.46, 12.23, 25.36, 30.91, stone)
  block(w, parts, 11.07, 1.24, -3.92, 2.56, 15.36, 27.3, dark)
  block(w, parts, w.len - 0.77, 1.54, 0, 6.45, 15.46, 29.2, stone)
  block(w, parts, 6.49, 12.99, 0, 6.46, 23.1, 24.41, stone)
  block(w, parts, 3.9, 7.8, 0, 6.47, 24.41, 27.16, stone)
  block(w, parts, 6.49, 12.99, 0, 6.48, 27.16, 29.2, stone)
  for (const y of [23.09, 27.15]) w.ledge(dark, 6.5, y, 13, 0.09, 6.44, -3.22)
  for (const y of [18.01, 20.74, 24.42]) shopWindow(back, 7.1, 12.3, y, y + 2.33, 8, iron)
  for (const x of [3.7, 5.2]) entry(back, x, 1.49, 2.62, iron, 0.12)
  // The setback behind the upper opening exposes the gallery wall.
  back.face('flat', dark, 7.72, 25.36, 5.35, 1.81, 0.03)
  const wing = new Wall(b, ...p[22], ...p[23])
  block(wing, parts, wing.len / 2, wing.len, 0, 11, 25.36, 29.12, stone)
  for (let j = 0; j < 4; j++) {
    const x = 3.36 + j * 6.6
    wing.face('flat', glass, x - 2.93, 16.4, 5.86, 4.05, 0.04)
    for (const y of [21.1, 24.82]) windowPane(wing, x, y, 5.9, 3.07, 4, 0, dark)
    wing.ledge(stone, x - 3.21, 22.65, 0.42, 12.92, 0.51)
  }
  if (near) {
    sign(w, owned, 'SOUTHEAST COMMUNITY FACILITY COMMISSION', '#3e3932', 5.79, 28.24, 8.17, 0.49)
    sign(w, owned, 'CITY & COUNTY OF SAN FRANCISCO', '#3e3932', 5.79, 27.81, 6.62, 0.46)
    sign(w, owned, 'CITY COLLEGE OF SAN FRANCISCO', '#362f28', 5.3, 23.47, 6.72, 0.53)
  }
  return recordProfile(lot, parts)
}

// The front right wall steps back 3.42 m from the lower wing.
// The stairs run parallel to this wall and land on the left.
function tabernacle(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[], access?: Access) {
  const parts: Part[] = [], p = lot.p
  const w = new Wall(b, ...p[9], ...p[0]), low = new Wall(b, ...p[7], ...p[8])
  const sand = 0xd5c9af, navy = 0x333c4e, floor = 21.68
  shell(b, parts, p, 18.37, 25.1, sand)
  block(w, parts, -2.74, 18.51, 0, 17.43, 25.1, 27.53, sand)
  block(w, parts, 3.17, 6.34, 0.08, 1.73, 27.53, 28.55, sand)
  ridge(panel(w, -11.99, 6.5, -1.73), 0, 18.49, 27.53, 29.32, 15.6, 0x776e65, sand, false)
  for (let k = 0; k < 6; k++) parts.push(volume(w, -2.74, -9.53, 18.49 * (6 - k) / 6, 15.6, 27.53, 27.53 + 1.79 * (k + 1) / 6))
  for (const x of [1.7, 5.01, 8.32, 11.08]) {
    windowPane(low, x, 19.71, 1.95, 1.47, 3, 0, iron)
    low.ledge(0xbcb59e, x - 1.13, 22.09, 0.17, 5.87, 0.17)
  }
  w.ledge(navy, 4.66, 24.67, 0.18, 2.43, 0.21, 0.17)
  w.ledge(navy, 4.66, 25.18, 0.99, 0.15, 0.21, 0.17)
  if (near) {
    sign(w, owned, 'SAINT PAUL TABERNACLE', '#242335', 3.23, 27.29, 5.92, 0.68)
    sign(w, owned, 'BAPTIST CHURCH', '#242335', 4.17, 26.68, 4.14, 0.62)
  }
  w.face('flat', 0x302927, 0.1, floor, 1.76, 2.19, 0.06)
  w.ledge(iron, 1, 22.77, 0.061, 2.21, 0.075, 0.12)
  block(w, parts, 1.14, 2.28, 2.77, 2.77, 24.05, 24.29, 0x877c6d)
  w.ledge(0x8c8276, 1, 20.27, 2, 2.82, 2.65, 1.325)
  windowPane(w, 1, 19.55, 1.62, 1.41, 4, 2.65, iron)
  if (access) access.colliders.push(access.walker.box(...w.pt(1, floor - 0.1, 1.325), 2, 0.2, 2.65, w.yaw))
  railing(w, 1, floor, 2, 2.65)
  const stairs = new Wall(b, ...point(w, 2, 2.65), ...point(w, 2, 0.21))
  portalSteps(stairs, floor, 3.86, near, access, [0, stairs.len], 0x837971)
  return recordProfile(lot, parts)
}

function brickHouse(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const w = new Wall(b, ...lot.p[0], ...lot.p[1])
  const gray = 0xb6b6b1, brick = 0x9c5a47, clay = 0x984d37
  shell(b, parts, lot.p, lot.base - 1, 30.57, brick)
  shell(b, parts, lot.p, 30.57, 34.78, gray)
  w.ledge(ivory, w.len / 2, 30.62, w.len, 0.17, 0.53, 0.23)
  if (near) {
    for (let j = 0; j < 23; j++) w.face('flat', 0x814739, 0, 27.27 + j * 0.143, w.len, 0.014, 0.013)
    for (let j = 0; j < 12; j++) w.face('flat', 0xacaba6, 0, 30.75 + j * 0.33, w.len, 0.016, 0.013)
  }
  garage(w, 6.97, 27.69, 3.12, 0x684c43, true)
  w.face('flat', 0x392e29, 0.61, 27.19, 1.96, 2.78, 0.06)
  for (let j = 0; j < 9; j++) w.ledge(iron, 0.69 + j * 0.22, 28.59, 0.056, 2.73, 0.052, 0.1)
  for (const u of [2.37, 7.2]) {
    const faces = bay(w, [[u - 1.78, 0], [u - 0.97, 0.54], [u + 0.97, 0.54], [u + 1.78, 0]],
      30.72, 33.83, gray, parts)
    for (const face of faces) windowPane(face, face.len / 2, 31.35, face.len - 0.08, 1.94, face === faces[1] ? 2 : 1)
    const a = w.pt(u - 2, 33.86, 0.74), c = w.pt(u + 2, 33.86, 0.74), top = w.pt(u, 34.44, 0)
    b.triangle('flat', clay, a, c, top)
    b.triangle('flat', clay, a, top, w.pt(u - 2, 33.86))
    b.triangle('flat', clay, c, w.pt(u + 2, 33.86), top)
    w.ledge(ivory, u, 33.83, 4.04, 0.14, 0.79, 0.39)
    if (near) for (let k = -10; k <= 10; k++)
      b.rod(0xc57c5b, w.pt(u + k * 0.19, 33.89, 0.79), w.pt(u + k * 0.19, 34.48 - Math.abs(k) * 0.055), 0.076)
  }
  for (const x of [0.39, w.len / 2, w.len - 0.39])
    block(w, parts, x, 0.7, 0.06, 0.5, 34.78, 35.06, gray, clay)
  return recordProfile(lot, parts)
}

function blueGable(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = [], w = new Wall(b, ...lot.p[1], ...lot.p[2])
  const blue = 0x46546b, half = w.len / 2
  shell(b, parts, lot.p, lot.base - 1, 40.61, blue)
  ridge(w, 0, w.len, 40.61, 42.61, 12.06, 0x565863, blue, false)
  for (const edge of [0, w.len]) b.rod(ivory, w.pt(edge, 40.61, 0.26), w.pt(half, 42.61, 0.26), 0.12)
  for (let j = 0; j < 8; j++)
    parts.push(volume(w, half, -6.03, w.len * (8 - j) / 8, 12.06, 40.61, 40.61 + 0.25 * (j + 1)))
  if (near) for (let j = 0; j < 31; j++) w.face('flat', 0x39445a, 0, 34.65 + j * 0.19, w.len, 0.014, 0.01)
  garage(w, 1.71, 34.85, 2.69, ivory, true)
  garage(w, 4.91, 35.09, 2.86, 0x4a505c, false)
  w.ledge(iron, 4.91, 37.55, 3.14, 0.13, 0.4, 0.18)
  windowPane(w, 1.28, 38.31, 1.12, 1.49, 1)
  windowPane(w, 3.97, 40.73, 1.34, 0.71, 2, 0.22)
  return recordProfile(lot, parts)
}

function cleaners(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const parts: Part[] = [], w = new Wall(b, ...lot.p[3], ...lot.p[0])
  const umber = 0x533e37, salmon = 0xd58a64, brick = 0xa8745f
  shell(b, parts, lot.p, lot.base - 1, 15.71, salmon)
  const x = w.len / 2
  w.ledge(brick, x, 11.34, w.len, 0.93, 0.14)
  for (const u of [0.12, 2.25, 4.39, 6.48]) w.ledge(umber, u, 12.42, 0.16, 3.32, 0.16, 0.12)
  for (const u of [7.72, 11.22]) {
    shopWindow(w, u, 2.14, 11.78, 13.62, 2, iron)
    w.ledge(0x24336b, u, 12.09, 2.12, 0.3, 0.1, 0.07)
  }
  entry(w, 9.48, 1.28, 2.47, iron)
  w.ledge(0x30292a, 9.46, 13.81, 5.91, 0.44, 0.76, 0.37)
  const a = w.pt(0, 13.99, 0.83), d = w.pt(w.len, 13.99, 0.83)
  const l = w.pt(0, 15.43), r = w.pt(w.len, 15.43)
  b.quad('flat', umber, a, d, r, l)
  b.triangle('flat', umber, l, w.pt(0, 13.99), a)
  b.triangle('flat', umber, d, w.pt(w.len, 13.99), r)
  parts.push(volume(w, x, 0.41, w.len, 0.83, 13.99, 15.43))
  if (near) for (let j = 0; j < 10; j++) w.ledge(0x735444, x, 14 + j * 0.144, w.len, 0.04, 0.05, 0.84 - j * 0.083)
  block(w, parts, 9.4, 6.08, 0.59, 0.61, 15.25, 15.97, ivory)
  if (near) sign(w, owned, 'FOUR MILE CLEANERS', '#a6213b', 9.4, 15.26, 5.87, 0.69, 0.62)
  return recordProfile(lot, parts)
}

export function bayviewFronts(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[], access?: Access) {
  const { id, p } = lot
  if (id === '0000745' && p.length === 44 && p[0][0] === 335.58) return college(b, lot, near, owned)
  if (id === '0007576' && p.length === 10 && p[0][0] === 350.28) return tabernacle(b, lot, near, owned, access)
  if (id === '0038305' && p.length === 8 && p[0][0] === 328.58) return brickHouse(b, lot, near)
  if (id === '0150248' && p.length === 4 && p[0][0] === -406.31) return blueGable(b, lot, near)
  if (id === '0035489' && p.length === 4 && p[0][0] === 274.07) return cleaners(b, lot, near, owned)
}
