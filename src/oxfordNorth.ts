// Oxford, Bacon, Cambridge and Wayland. Count the 2016 Mapillary frontages
// from each corner rather than the drifting GPS points. The paired Wayland
// bays face the reverse way from Cambridge. Heights are 2023 USGS elevations.
import { type Batch, type Building, cell, Wall } from './geometry'
import {
  arch, bay, bow, garage, iron, ivory, panel, point, railing, ridge, roundel,
  shell, shrub, volume, type Part,
} from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

type Style = 'shake' | 'shutters' | 'siding' | 'stripe' | 'spanish' | 'round' | 'twin' | 'single'
  | 'wood' | 'balconies' | 'box' | 'medallion' | 'arched' | 'red'
type House = [
  firstX: number, vertices: number, left: number, right: number,
  style: Style, color: number, trim: number, paint: number,
  eaves: number, high: number, depth: number, entry: number, rise: number,
]
const houses = new Map<string, House>([
  // Oxford north of the claret house. The upper shingles
  // continue around the two Bacon corners.
  ['0135525', [-1968.6, 4, 2, 3, 'shake', 0xe4ccb0, 0x967452, 0xdac7aa, 84.86, 84.86, 0, 6.52, 1.32]],
  ['0133265', [-1967.97, 4, 2, 3, 'shutters', 0xc1c5aa, 0x9a513b, 0xd4d3bc, 84.57, 85.88, 12.2, 6.48, 1.34]],
  ['0136860', [-1965.88, 4, 2, 3, 'siding', 0xded4bb, 0xe9e5d8, 0xd3c9b4, 84.43, 84.43, 0, 6.4, 1.25]],
  ['0133827', [-1965.35, 4, 2, 3, 'stripe', 0xc6c3bb, 0x564538, 0xd5d3cb, 84.14, 85.52, 12.3, 6.45, 1.37]],
  ['0037648', [-1954.95, 6, 4, 5, 'spanish', 0xbf7153, 0xe8cdae, 0x653628, 83.15, 83.15, 0, 1.48, 0.53]],
  // Bacon east of Oxford.
  ['0123699', [-1955.21, 6, 0, 1, 'shutters', 0x9cc8ae, 0x866042, 0xd0cab3, 83.29, 83.78, 11.7, 6.52, 1.28]],
  ['0136759', [-1947.6, 4, 0, 1, 'siding', 0xe7dfcf, 0xeee9e5, 0xece6e2, 83.07, 83.07, 0, 6.29, 1.14]],
  ['0133913', [-1940.15, 4, 0, 1, 'shutters', 0xbbb7a6, 0x914d3c, 0xe0dcd6, 82.29, 83.76, 12.6, 6.55, 1.31]],
  ['0132988', [-1938.17, 4, 2, 3, 'stripe', 0xcbd1c6, 0x605246, 0xdadbd6, 81.96, 83.39, 12.45, 6.49, 1.35]],
  // Wayland from the Oxford corner lot to the timber fence.
  ['0078907', [-1938.05, 8, 3, 4, 'round', 0xe4e2cd, 0xe9e6da, 0xbfbea6, 78.83, 81.51, 17.4, 6.87, 0]],
  ['0079173', [-1930.51, 8, 3, 4, 'twin', 0xeee7dc, 0xe4d6c7, 0xd9aaa4, 78.23, 81.29, 17.2, 7, 0]],
  ['0079296', [-1924.08, 8, 2, 3, 'single', 0xe7d4b5, 0xe4cba9, 0xe0c6a9, 77.57, 80.58, 17.3, 6.9, 0]],
  ['0077705', [-1921.24, 8, 0, 1, 'round', 0xe2d9cc, 0xc8a091, 0xc49489, 76.95, 79.98, 17.4, 6.7, 0]],
  // Cambridge from Bacon toward Wayland.
  ['0135409', [-1912.85, 4, 0, 1, 'shake', 0xe6dece, 0x645747, 0xddd6c8, 80.51, 80.51, 0, 6.32, 1.04]],
  ['0129294', [-1910.68, 4, 0, 1, 'shutters', 0xcfc078, 0xa79076, 0xe6d8bf, 79.64, 81.03, 10.2, 6.6, 1.26]],
  ['0112565', [-1909.43, 6, 0, 1, 'shutters', 0xe5d7c2, 0x985443, 0xe1dcd5, 78.88, 80.22, 10.2, 6.47, 1.19]],
  ['0111724', [-1908.72, 6, 0, 3, 'wood', 0xaaa5a0, 0x84543e, 0x827b73, 79.63, 79.63, 0, 1.32, 0]],
  ['0076404', [-1907.45, 4, 0, 1, 'balconies', 0xb44e40, 0xeee0bc, 0x62352b, 79.42, 79.42, 0, 1.29, 0.34]],
  ['0065767', [-1905.65, 6, 0, 3, 'box', 0xd4b990, 0xf0dec2, 0xb67e62, 77.86, 77.86, 0, 1.28, 0]],
  ['0071308', [-1922.8, 7, 2, 6, 'medallion', 0xb4c7be, 0xe2ddc9, 0xc6ad96, 77.45, 77.45, 0, 6.25, 0]],
  ['0068754', [-1921.51, 8, 2, 7, 'arched', 0xdcb6a0, 0x9b5947, 0xc4947e, 77.32, 77.32, 0, 6.31, 0]],
  ['0059938', [-1920.34, 5, 2, 4, 'box', 0xc7cbbf, 0x504e46, 0x998b73, 77.18, 77.18, 0, 6.36, 0]],
  ['0068325', [-1919.12, 7, 2, 6, 'box', 0xd4cdbc, 0x536458, 0xb4a38d, 77.1, 77.1, 0, 1.21, 0]],
  ['0054782', [-1917.2, 8, 6, 7, 'red', 0xe0cfa9, 0x974a3d, 0xbf9d81, 76.95, 76.95, 0, 6.39, 0]],
  ['0077130', [-1914.65, 8, 6, 7, 'round', 0xe9dfc6, 0xdacbb6, 0xcf9990, 74.58, 77.42, 16.7, 0.74, 0]],
  ['0083356', [-1913.4, 8, 6, 7, 'single', 0xe3ceb1, 0xdcc1a7, 0xae7568, 74.46, 77.41, 16.7, 0.73, 0]],
  ['0079252', [-1912.27, 8, 6, 7, 'twin', 0xe9e3d4, 0xeadfc9, 0xb27557, 74.39, 77.35, 16.6, 0.74, 0]],
  ['0081802', [-1911.07, 8, 6, 7, 'single', 0xece0cf, 0xe1ccb9, 0xc8a696, 74.34, 77.24, 16.65, 0.73, 0]],
  ['0069817', [-1909.83, 10, 8, 9, 'round', 0xe9e4d8, 0xd4c4b1, 0xbaa184, 74.32, 77.1, 16.7, 0.74, 0]],
])

const tile = 0xac5135
function light(w: Wall, u: number, y: number, width: number, h: number, panes = 2, edge = ivory, sash = false) {
  const l = u - width / 2
  w.face('flat', edge, l, y, width, h, 0.025)
  w.face('glass', 0xc5cdd1, l + 0.08, y + 0.08, width - 0.16, h - 0.16, 0.046,
    cell(16 + Math.abs(Math.floor(u + w.z + y)) % 16))
  for (let j = 1; j < panes; j++) {
    const t = panes === 3 ? j === 1 ? 0.24 : 0.76 : j / panes
    w.face('flat', edge, l + width * t - 0.026, y, 0.052, h, 0.06)
  }
  if (sash) w.ledge(edge, u, y + h * 0.35, width, 0.055, 0.04, 0.075)
  w.ledge(edge, u, y, width + 0.08, 0.081, 0.16, 0.06)
}

function grille(w: Wall, u: number, y: number, width: number, color: number, near: boolean) {
  w.face('flat', iron, u - width / 2, y - 0.23, width, 2.54, 0.04)
  if (near) {
    for (let j = -5; j <= 5; j++) w.ledge(color, u + j * width / 11, y + 1.13, 0.031, 2.3, 0.05, 0.1)
    for (const h of [0.15, 1.87, 2.28]) w.ledge(color, u, y + h, width, 0.05, 0.054, 0.105)
  }
}

type Site = { id: string; w: Wall; near: boolean; house: House; parts: Part[]; grade: number; path?: Access }
function porch({ w, near, house, path }: Site) {
  const [, , , , , , , , , , , u, rise] = house
  const y = w.b.at(...point(w, u, 0)) + rise
  if (!rise) return y
  const depth = 0.61
  const width = 1.58
  const brick = rise < 0.8
  const color = brick ? 0x985442 : 0x8e857a
  w.ledge(color, u, y - 1.1, width, 2.2, depth, depth / 2)
  if (path) path.colliders.push(path.walker.box(...w.pt(u, y - 0.1, depth / 2), width, 0.2, depth, w.yaw))
  portalSteps(panel(w, u - width / 2, u + width / 2, depth), y, brick ? 0.82 : 2.16, near, path, [0, width], color)
  return y
}

// The shingles flare out above the large first-floor window. Carry that
// flare around the corner rather than repeating garages down Bacon.
function shake(w: Wall, y: number, top: number, color: number, near: boolean) {
  const face = (a: number, b: number, d: number, tint: number) =>
    w.b.quad('flat', tint, w.pt(0, a, d), w.pt(w.len, a, d), w.pt(w.len, b, 0.04), w.pt(0, b, 0.04))
  face(y, top, 0.47, color)
  if (near) for (let k = 0; k < 16; k++) {
    const h = (top - y) / 16
    w.face('flat', iron, 0, y + k * h, w.len, 0.018, 0.49 - 0.43 * k / 16)
  }
}

function splitLevel(s: Site, side?: Wall) {
  const { w, house, near, id, grade, parts } = s
  const [, , , , style, color, trim, paint, top, , , entry] = house
  const floor = porch(s)
  const L = w.len
  const narrow = id === '0112565'
  const garageX = narrow ? L * 0.30 : L * 0.36, high = top - 2.31, lower = grade + 3.19
  const stripe = style === 'stripe'
  const stepped = style === 'shutters' || stripe
  const shutter = id === '0133913' || id === '0133265' || id === '0129294'
  const gold = id === '0129294', corner = style === 'shake'
  if (stepped) {
    w.face('flat', trim, 0, grade - 0.38, L - 2.4, 2.89, 0.01)
    if (near && !stripe) for (let k = 1; k < 15; k++)
      w.face('flat', 0xd7bda5, 0, grade + k * 0.16, L - 2.4, 0.017, 0.017)
  }
  garage(w, garageX, grade, L * (narrow ? 0.43 : 0.57), paint, !gold && !stripe && !narrow && id !== '0135525')
  if (narrow) {
    // The small service door sits between the garage and the stair.
    w.face('flat', 0xd0cec4, 4.05, grade - 0.19, 0.99, 2.46, 0.028)
    if (near) for (let j = 0; j < 14; j++) w.face('flat', 0xa7a597, 4.11, grade + 0.12 * j + 0.44, 0.86, 0.043, 0.045)
  }
  if (stripe && near) for (let j = -1; j <= 1; j++)
    w.face('flat', iron, garageX + 1.08 * j, grade, 0.047, 2.27, 0.065)
  if (id === '0133265') for (let j = 0; j < 4; j++)
    w.ledge(ivory, garageX, grade + j * 0.55 + 0.06, L * 0.57, 0.079, 0.05, 0.07)
  if (id === '0133827') {
    w.face('flat', 0x9f423b, entry - 0.52, floor, 1.04, 2.11, 0.053)
    w.ledge(ivory, entry - 0.41, floor + 0.98, 0.07, 0.11, 0.09, 0.074)
  } else if (id === '0135409' || stripe || narrow || id === '0133913')
    grille(w, entry, floor, 1.29, id === '0112565' ? iron : ivory, near)
  else {
    const paint = gold ? 0x51603b : id === '0135525' ? 0x704634 : id === '0136759' ? 0xe8e7e6 : 0xbfb8a3
    w.face('flat', ivory, entry - 0.71, floor, 1.42, 2.17, 0.03)
    w.face('flat', paint, entry - 0.25, floor, 0.9, 2.09, 0.047)
    w.face('flat', 0x595649, entry - 0.63, floor + 0.1, 0.31, 1.93, 0.054)
    if (near) {
      if (id === '0136759') arch(w, entry + 0.19, floor + 1.59, 0.29, 0.07, 0.26, 0.059, ivory, 0x514e51)
      w.ledge(ivory, entry - 0.13, floor + 0.96, 0.071, 0.12, 0.09, 0.113)
      w.ledge(iron, entry, floor + 2.58, 0.15, 0.24, 0.17, 0.1)
    }
  }
  // The upper half-level is set forward of the landing. The two vertical
  // shake panels flanking the center lights are specific to the striped pair.
  let upper = w
  if (corner || style === 'siding') {
    if (corner) shake(w, top - 2.94, top, trim, near)
    else {
      upper = panel(w, 0, L, 0.42)
      bay(w, [[0, -0.04], [0, 0.42], [L, 0.42], [L, -0.04]], top - 2.94, top, trim, parts)
      if (near) for (let j = 0; j < 14; j++) upper.face('flat', 0xb8ad9f, 0, top - j * 0.21, L, 0.018, 0.012)
    }
    for (const u of [L * 0.32, L * 0.69]) {
      if (corner) {
        w.ledge(trim, u, high + 0.77, 1.62, 1.61, 0.42, 0.21)
        upper = panel(w, 0, L, 0.42)
      }
      light(upper, u, high, 1.47, 1.48)
    }
  } else {
    if (stripe) for (const u of [0.61, L - 2.94]) {
      w.face('flat', trim, u - 0.57, grade + 2.51, 1.14, top - grade - 2.52, 0.028)
      if (near) for (let j = 1; j < 29; j++) w.face('flat', iron, u - 0.57, grade + 2.5 + j * 0.19, 1.14, 0.022, 0.046)
    }
    light(w, garageX, high, stripe ? 2.99 : 3.21, 1.54, 3)
    light(w, entry, high, 1.46, 1.5)
    if (id === '0123699' && near) railing(w, garageX, high, 3.31, 0.34)
  }
  if (shutter || corner || style === 'siding') {
    for (const sign of [-1, 1]) {
      const col = id === '0135525' ? trim : ivory
      w.face('flat', col, garageX + sign * 1.79 - 0.18, lower, 0.36, 1.81, 0.028)
      if (shutter) w.face('flat', ivory, garageX + sign * 1.78 - 0.16, high, 0.32, 1.54, 0.033)
    }
  }
  light(w, garageX, lower, stripe ? 2.93 : 3.24, 1.81, 3, ivory, true)
  w.ledge(corner ? trim : color, L / 2, top, L, 0.14, 0.56, 0.1)
  if (side) {
    shake(side, top - 2.94, top, trim, near)
    for (const u of [2.4, side.len - 2.2]) {
      side.ledge(trim, u, high + 0.77, 1.9, 1.61, 0.42, 0.21)
      light(panel(side, 0, side.len, 0.42), u, high, 1.76, 1.46, 2)
    }
    side.face('flat', 0x8e5442, 0, grade - 1.35, side.len, 1.62, 0.021)
    if (near) {
      for (let j = 0.2; j < side.len; j += 0.24)
        side.face('flat', 0xb7a085, j, grade - 1.21, 0.015, top - 2.94 - grade + 1.21, 0.017)
      if (id === '0135409') for (const u of [3, 6, 9, 11]) shrub(side, u, 0.59, 1.62)
    }
  }
  if (near) {
    if (id === '0135525' || gold) for (const u of [0.37, L - 2.26]) shrub(w, u, 2.04, 1.24)
    if (id === '0132988' || id === '0136860') shrub(w, 5.14, 1.07, 1.1)
  }
}

function spanish(s: Site) {
  const { w, near, grade, house, parts } = s
  const [, , , , , color, trim, paint, top] = house
  const door = porch(s)
  const u = w.len * 0.682
  garage(w, u, grade, 3.46, paint, true)
  arch(w, 1.48, door, 0.57, 1.93, 0.55, 0.039, trim, iron)
  grille(w, 1.48, door, 0.98, iron, near)
  light(w, 1.48, grade + 4.12, 1.13, 1.65, 2, trim, true)
  for (const x of [0.68, 2.28]) w.face('flat', 0x543333, x - 0.2, grade + 4.1, 0.4, 1.68, 0.067)
  const sill = grade + 3.17
  w.ledge(trim, u, sill, 4.19, 0.18, 0.83, 0.36)
  for (const sign of [-1, 0, 1]) {
    const c = u + sign * 1.23
    arch(w, c, sill + 0.11, 0.56, 1.85, sign ? 0.49 : 0.71, 0.046, trim, 0x293044)
    w.ledge(iron, c, sill + 1.58, 1.08, 0.058, 0.064, 0.1)
  }
  if (near) {
    railing(w, u, sill + 0.1, 4.04, 0.76)
    for (const x of [2.91, 7.23]) {
      w.ledge(0x9d543e, x, grade + 0.26, 0.72, 0.68, 1.32, 0.62)
      shrub(w, x, 0.51, 1.37)
    }
  }
  const edge = top - 0.99
  w.b.quad('flat', tile, w.pt(0, edge, 0.47), w.pt(w.len, edge, 0.47), w.pt(w.len, top + 0.17, 0), w.pt(0, top + 0.17, 0))
  for (let j = 0.21; j < w.len; j += 0.61) w.ledge(trim, j, edge - 0.11, 0.12, 0.27, 0.48, 0.23)
  const front = panel(w, u - 2.07, u + 2.07, 0.29)
  ridge(front, 0, front.len, edge - 0.37, top - 0.38, 1.28, tile, color, false)
  parts.push(volume(w, u, 0.37, 4.19, 0.81, sill - 0.09, sill + 0.1))
}

// Repeated paired bays occur at both ends of Wayland. Individual roof
// silhouettes and door handedness are retained at both draw distances.
function paired(s: Site) {
  const { w, parts, near, grade, house, id } = s
  const [, , , , style, color, trim, paint, top, , , entry] = house
  const left = entry > w.len / 2, round = style === 'round'
  const split = w.len * (style === 'twin' ? 0.5 : left ? 0.548 : 0.452)
  garage(w, w.len * (left ? 0.42 : 0.58), grade, w.len * 0.67, paint, false)
  // The pavement falls toward Cambridge. Set the arch at the entrance
  // elevation independently of the garage on the other side of the lot.
  const floor = w.b.at(...point(w, entry, 0))
  const recessed = id === '0069817' || id === '0077130'
  const entryWall = recessed ? panel(w, 0, w.len, -1.02) : w
  arch(entryWall, entry, floor - 0.23, 0.54, 2.51, 0.26, 0.035, color, iron)
  if (recessed) {
    // The terminal corner has a barred side window and an open arch
    // ahead of the entrance. Keep the apron clear through to the return.
    w.ledge(color, entry, (top + floor + 2.48) / 2, 1.31, top - floor - 2.48, 1.09, -0.5)
    if (id === '0069817') {
      const side = new Wall(w.b, ...point(w, entry - 0.64, -1.02), ...point(w, entry - 0.64, 0))
      light(side, 0.53, floor + 1.09, 0.69, 1.06, 3, iron)
    }
  } else grille(w, entry, floor, 1.01, iron, near)
  for (const first of [true, false]) {
    const start = first ? 0 : split, end = first ? split : w.len
    const mid = (start + end) / 2, size = end - start
    const main = first === left
    const bottom = grade + (main ? 2.78 : 2.86)
    const faces = bow(w, parts, mid, size - 0.31, bottom, top - 0.06, color)
    for (const face of faces) {
      const span = face.len - 0.13
      const y = bottom + 0.79, height = top - y - 0.48
      if (main && round && face === faces[1]) {
        arch(face, face.len / 2, y, span / 2, height - 0.43, 0.42, 0.06, trim, 0x424957)
        if (near) {
          face.face('glass', 0xc9cfd6, 0.09, y, span - 0.06, height - 0.42, 0.069, cell(17))
          face.ledge(ivory, face.len / 2, y + height * 0.4, span, 0.039, 0.05, 0.081)
        }
      } else light(face, face.len / 2, y, span, height, 1, ivory, true)
      face.ledge(trim, face.len / 2, bottom + 0.052, face.len, 0.097, 0.16, 0.06)
    }
    const cap = panel(w, start, end, 0.88)
    if (main && round) {
      cap.face('flat', color, 0, top - 0.28, size, 1.15)
      cap.ledge(trim, size / 2, top + 0.88, size + 0.19, 0.16, 0.26)
      if (near) roundel(cap, size / 2, top + 0.29, 0.295, 12, 0.06)
    } else if (main || style === 'twin') {
      ridge(cap, 0, size, top - 0.17, top + 0.64, 3.13, tile, color, false)
      if (style === 'single')
        arch(cap, size / 2, top - 0.28, size * 0.27, 0.12, 0.27, 0.26, trim, color)
    }
  }
  w.ledge(tile, w.len / 2, top, w.len, 0.17, 0.59, 0.26)
  if (id === '0079173' && near)
    for (const u of [0.38, 5.87]) shrub(w, u, 0.71, 0.92)
}

function balconies(s: Site) {
  const { w, parts, house, near, grade } = s
  const [, , , , style, color, trim, paint, top, , , entry] = house
  const door = porch(s)
  const modern = style === 'wood'
  const mid = w.len / 2
  if (modern) {
    w.face('flat', 0x756a63, 0.28, grade - 0.21, w.len - 0.56, 2.79, 0.027)
    w.face('flat', 0x754329, entry - 0.63, door - 0.11, 1.26, 2.48, 0.05)
    w.ledge(ivory, entry + 0.41, door + 1.11, 0.04, 0.88, 0.09, 0.11)
    const l = mid + 0.37
    w.face('flat', iron, l - 1.5, grade - 0.18, 3, 2.46, 0.05)
    for (let k = 0; k < 4; k++) for (const x of [l - 1.4, l + 0.06])
      w.face('glass', 0xb8b6af, x, grade + k * 0.55 + 0.03, 1.31, 0.43, 0.079, cell(17))
    w.face('flat', paint, w.len - 1.38, grade, 0.96, 2.27, 0.053)
  } else {
    garage(w, w.len * 0.675, grade, w.len * 0.469, paint, true)
    grille(w, entry, door, 1.37, iron, near)
  }
  const span = 3.61, a = mid - span / 2, b = mid + span / 2
  const front = modern
    ? bay(w, [[a, -0.03], [a, 0.74], [b, 0.74], [b, -0.03]], grade + 2.95, top, trim, parts)[1] : w
  if (modern && near) for (let h = grade + 2.97; h < top; h += 0.21)
    front.face('flat', 0x5e4132, 0, h, front.len, 0.014, 0.007)
  for (const y of [grade + 3.23, grade + 6.45]) {
    if (modern) light(front, span / 2, y + 0.21, 2.88, 2.18, 3, iron, true)
    else {
      light(w, mid, y, 2.11, 2.33, 2, iron)
      w.ledge(trim, mid, y + 2.43, 2.41, 0.15, 0.22, 0.12)
      w.ledge(trim, mid, y - 0.08, 3.63, 0.21, 0.95, 0.4)
      if (near) railing(w, mid, y, 3.45, 0.83)
      for (const sign of [-1, 1]) w.ledge(trim, mid + sign * 1.37, y - 0.29, 0.29, 0.42, 0.47, 0.25)
    }
    for (const x of [1.07, w.len - 1.07]) {
      light(w, x, y + 0.28, modern ? 0.61 : 0.99, 1.87, 1, modern ? iron : trim)
      if (!modern) for (const sign of [-1, 1]) w.ledge(0x553736, x + sign * 0.67, y + 1.21, 0.31, 1.94, 0.07, 0.043)
    }
  }
  for (const x of [0.3, w.len - 0.44]) {
    w.ledge(modern ? 0xcfcac4 : 0x925546, x, grade + 0.13, 0.68, 0.5, 1.19, 0.58)
    if (near) shrub(w, x, 0.56, 0.68)
  }
  w.ledge(color, mid, top, w.len, 0.16, 0.4, 0.2)
}

function cambridge({ id, w, grade, parts, house, near }: Site) {
  const [, , , , style, color, trim, paint, top, , , entry] = house
  const left = entry > w.len / 2, mid = w.len * (left ? 0.30 : 0.70)
  const width = w.len * 0.474
  garage(w, mid, grade, width, paint, false)
  grille(w, entry, grade, 1.93, iron, near)
  w.ledge(0x5b5651, entry, grade + 1.18, 1.97, 0.43, 0.04, 0.148)
  const a = mid - width / 2, b = mid + width / 2
  const canted = style === 'red' || id === '0059938'
  const projection: [number, number][] = canted ? [[a - 0.39, -0.03], [a, 0.79], [b, 0.79], [b + 0.39, -0.03]] :
    [[a, -0.03], [a, 0.72], [b, 0.72], [b, -0.03]]
  const red = style === 'red', arched = style === 'arched'
  const y = grade + 2.83
  const walls = bay(w, projection, y, red || arched ? y + 3.22 : top, red ? trim : color, parts)
  const front = walls[1]
  front.ledge(trim, width / 2, y, width + 0.16, 0.19, 0.29, 0.08)
  for (const upper of [false, true]) {
    const h = y + (upper ? 3.75 : 0.76)
    const face = upper && (red || arched) ? w : front
    const center = face === w ? mid : width / 2
    if (arched && !upper) {
      arch(front, center, h, 0.48, 1.74, 0.47, 0.059, ivory, 0x565970)
      for (const sign of [-1, 1]) light(front, center + sign * 0.99, h, 0.84, 1.69, 1)
      ridge(front, 0, width, h + 2.34, h + 3.01, 1.27, tile, color, false)
    } else light(face, center, h, width - 0.61, 1.76, red ? 2 : 3, ivory, true)
    if (canted && face === front) for (const side of [walls[0], walls[2]])
      light(side, side.len / 2, h, side.len - 0.16, 1.74, 1)
    light(w, entry, h, 1.58, 1.69)
    for (const [target, x, n] of [[face, center, width - 0.42], [w, entry, 1.74]] as const)
      target.ledge(trim, x, h - 0.07, n, 0.084, 0.22, 0.056)
  }
  if (style === 'medallion' && near) {
    roundel(front, width / 2, y + 3.14, 0.24, 12, 0.06)
    roundel(w, entry, y + 3.14, 0.16, 12, 0.06)
  }
  if (near && style !== 'red') for (const u of [entry - 1.1, entry + 1.1])
    shrub(w, u, 0.42, 0.53)
}


// At Wayland the two small gable ends meet a glazed stair behind a
// short metal fence. This side is visible for the full street approach.
function wayland(s: Site, lot: Building) {
  const { near, parts, house, w } = s
  const p = lot.p
  const back = new Wall(w.b, ...p[1], ...p[2])
  const stair = new Wall(w.b, ...p[3], ...p[6])
  const front = new Wall(w.b, ...p[7], ...p[8])
  const y = house[8]
  const cream = house[5]
  for (const wall of [back, front]) ridge(wall, 0, wall.len, y - 0.39, y + 0.92, 2.93, tile, cream, false)
  const projecting = bow(back, parts, back.len / 2, 4.72, y - 3.53, y - 0.08, cream)
  for (const f of projecting)
    light(f, f.len / 2, y - 2.94, f.len - 0.14, 2.37, f === projecting[1] ? 2 : 1, ivory, true)
  light(stair, stair.len / 2, y - 5.95, stair.len - 0.08, 5.91, 4, ivory, true)
  stair.ledge(ivory, stair.len / 2, y - 1.48, stair.len, 0.09, 0.1, 0.1)
  for (let k = 0; k < 4; k++)
    light(front, front.len * (k + 0.5) / 4, y - 1.25, front.len / 4 - 0.13, 0.66, 1)
  for (const u of [1.8, 4.94]) {
    light(front, u, y - 5.43, 2.69, 1.57, 3, iron)
    if (near) for (let k = -6; k <= 6; k++)
      front.ledge(iron, u + k * 0.2, y - 4.62, 0.034, 1.63, 0.06, 0.14)
  }
  if (near) railing(stair, stair.len / 2, y - 5.86, stair.len, 0.36)
}

export function oxfordNorth(b: Batch, lot: Building, near: boolean, access?: Access) {
  const house = houses.get(lot.id)
  if (!house || lot.p[0]?.[0] !== house[0] || lot.p.length !== house[1]) return
  const [, , l, r, style, color, , , eaves, high, depth] = house
  const p = lot.p.filter((_, i) => i <= l || i >= r)
  const w = new Wall(b, ...lot.p[l], ...lot.p[r])
  const grade = b.at(...point(w, w.len / 2, 0))
  const parts: Part[] = []
  if (lot.id === '0069817' || lot.id === '0077130') {
    const u = house[11]
    p.splice(l + 1, 0, point(w, u - 0.64, 0), point(w, u - 0.64, -1.02),
      point(w, u + 0.64, -1.02), point(w, u + 0.64, 0))
  }
  shell(b, parts, p, Math.min(lot.base - 0.61, grade - 0.45), eaves, color)
  if (depth > 0) {
    const tiled = style === 'single' || style === 'twin' || style === 'round'
    ridge(w, 0.08, w.len - 0.08, eaves, high, depth, tiled ? tile : 0x857d76, color, true, -0.41)
    // Three slabs retain the lower eaves and the high rear ridge for roof
    // checks. All begin above the shell and stay out of the front apron.
    for (let k = 0; k < 3; k++) {
      const peak = k === 1 ? high : eaves + (high - eaves) * 0.61
      parts.push(volume(w, w.len / 2, -depth * (k + 0.5) / 3, w.len, depth / 3, eaves, peak))
    }
  }
  const s = { id: lot.id, w, near, house, parts, grade, path: near ? access : undefined }
  switch (style) {
    case 'spanish': spanish(s); break
    case 'siding': case 'shutters': case 'stripe': splitLevel(s); break
    case 'shake': {
      splitLevel(s, new Wall(b, ...p[1], ...p[2]))
      break
    }
    case 'round': case 'twin': case 'single': paired(s); break
    case 'wood': case 'balconies': balconies(s); break
    default: cambridge(s)
  }
  if (lot.id === '0069817') wayland(s, lot)
  return recordProfile(lot, parts)
}
