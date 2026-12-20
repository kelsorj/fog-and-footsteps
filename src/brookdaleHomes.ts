import { Wall, type Batch, type Building } from './geometry'
import { garage, iron, ivory, point, roundel, shell, shrub, windowPane, type Part } from './houseDetails'
import { block, gate, projection } from './surveyDetails'
import { measuredHeight, recordProfile } from './surveyLevels'

// Ordered downhill from the eastern bend. Trim and colors follow the 2016
// sequence as a row since camera positions can drift across a parcel line.
type Front = [edge: number, layout: 'bay' | 'pair' | 'left' | 'right' | 'flats', wall: number,
  door: number, trim: number]
const homes = new Map<string, Front>([
  ['0121346', [3, 'bay', 0xe8dfd2, ivory, 0x743d41]],
  ['0121000', [6, 'bay', 0xf2eee6, 0xd2d6dc, 0x678197]],
  ['0099249', [2, 'bay', 0x85815c, 0x656249, ivory]],
  ['0106339', [6, 'pair', 0x948e83, 0x88817a, 0x4f4e4c]],
  ['0122545', [4, 'bay', 0xe2b5af, 0xa38c83, ivory]],
  ['0119871', [4, 'bay', 0xb98e69, 0xe9d9b4, 0x6a4533]],
  ['0057077', [6, 'left', 0x448441, 0x498745, ivory]],
  ['0127359', [4, 'left', 0xedd4a8, ivory, 0xd2b886]],
  ['0132146', [2, 'left', 0xc8c0b2, 0xe0dfda, ivory]],
  ['0092558', [2, 'left', 0xc9988e, 0x4878a5, 0x897975]],
  ['0080769', [2, 'left', 0xc6ceb1, ivory, 0x798c59]],
  ['0103034', [2, 'right', 0xdcacb8, 0xd9babd, 0x713f48]],
  ['0133031', [2, 'right', 0xe4ce9f, 0xe4d7b8, 0xa6875f]],
  ['0136362', [2, 'right', 0xd6a488, 0xc09578, 0x764b39]],
  ['0141033', [2, 'right', 0xd37e71, ivory, 0xf0c3a7]],
  ['0144997', [2, 'right', 0x939f96, ivory, 0x69736b]],
  ['0126862', [8, 'right', 0xe9bfac, ivory, ivory]],
  // The gray Hamilton Street flats are a separate building from the pink neighbor.
  ['0149927', [0, 'flats', 0x979493, ivory, ivory]],
])

// Brookdale curves continuously. Distances are measured along each wall
// from its uphill corner, facing the row from the roadway.
export function brookdaleOpenings(lot: Building) {
  const home = homes.get(lot.id)
  if (!home || measuredHeight(lot) === undefined) return
  const [edge, layout] = home
  const [x, z] = lot.p[edge], [a, b] = lot.p[(edge + 1) % lot.p.length]
  const length = Math.hypot(a - x, b - z)
  const narrow = layout === 'bay' || layout === 'pair'
  const flats = layout === 'flats'
  const span = narrow ? 2.93 : flats ? 4.79 : Math.min(4.7, length * 0.57)
  const right = layout === 'right'
  const u = narrow ? 2.13 : right ? length - span / 2 - 0.47 : span / 2 + 0.49
  const gateX = right ? 1.39 : length - (narrow ? 1.86 : flats ? 1.06 : 1.32)
  return { edge, u, gateX, span, narrow, flats }
}

// The pink houses on either side of the green one have different stone
// facing below the belt. Keep the masonry clear of each opening.
function stone(w: Wall, a: number, b: number, bottom: number, top: number, light: boolean) {
  const colors = light ? [0xcc9186, 0xba8077, 0xd39991, 0xc48077] : [0xdac6af, 0xcca894, 0xb09381, 0xe3bda5]
  for (let row = 0; bottom + row * 0.33 < top - 0.08; row++) {
    const y = bottom + row * 0.33
    for (let j = 0, x = a; x < b - 0.08; j++) {
      const end = Math.min(b, x + (j === 0 && row % 2 ? 0.27 : 0.42 + 0.09 * ((row + j) % 3)))
      const d = Math.min(0.044, (end - x) / 5), high = Math.min(top, y + 0.32)
      const drift = (row + j) % 2 === 0 ? d : -d
      w.b.quad('flat', colors[(row * 3 + j * 5) % 4],
        w.pt(x + d - drift, y, 0.022), w.pt(end - d - drift, y, 0.022),
        w.pt(end - d + drift, high, 0.022), w.pt(x + d + drift, high, 0.022))
      x = end
    }
  }
}

function entryDetail(w: Wall, x: number, id: string, trim: number) {
  const y = w.b.at(...point(w, x, 0))
  const paint = id === '0057077' || id === '0099249' ? ivory : trim
  for (const sign of [-1, 1]) {
    for (const h of [0.41, 1.09, 1.77])
      for (const k of [-1, 1])
        w.b.rod(paint, w.pt(x, y + h + k * 0.34, 0.18), w.pt(x + sign * 0.51, y + h, 0.18), 0.036)
  }
  if (id === '0121346' || id === '0106339' || id === '0119871') {
    const arch = (i: number) => w.pt(x + Math.cos(i * Math.PI / 10) * 0.84, y + 2.22 + 0.37 * Math.sin(i * Math.PI / 10), 0.18)
    for (let i = 0; i < 10; i++) w.b.rod(trim, arch(i), arch(i + 1), 0.1)
  }
}

function upperDetail(w: Wall, id: string, x: number, top: number, right: boolean, width: number, trim: number) {
  const sill = top - 2.36
  if (id === '0121346' || id === '0121000' || id === '0106339' || id === '0119871') {
    const paint = id === '0106339' ? 0x4f4d4d : id === '0119871' ? 0x644535 : trim
    w.ledge(paint, x, sill + 1.66, width + 0.33, 0.13, 0.25, 0.08)
    if (right) {
      w.ledge(paint, x, sill - 0.12, width + 0.17, 0.14, 0.23, 0.1)
      if (id !== '0121000') {
        w.ledge(paint, x, top - 0.14, w.len, 0.09, 0.21, 0.08)
        roundel(w, x, top - 0.13, 0.22, 12, 0.19)
      }
      for (const d of [-1, 1]) w.ledge(paint, x + d * width / 2, sill + 0.77, 0.12, 1.62, 0.18, 0.07)
    }
    if (id === '0121346') {
      for (let j = -5; j <= 5; j++) w.ledge(iron, x + j * 0.17, sill + 0.76, 0.025, 1.51, 0.043, 0.14)
      w.ledge(iron, x, sill + 0.36, width, 0.043, 0.055, 0.15)
    }
  }
  if (right && (id === '0121000' || id === '0106339' || id === '0099249' || id === '0119871')) {
    w.face('flat', trim, x - width / 2 + 0.08, sill + 0.05, width - 0.16, 0.32, 0.11)
    w.ledge(ivory, x, sill + 0.39, width - 0.12, 0.065, 0.05, 0.126)
  }
  if (id === '0099249') {
    if (right) {
      for (const d of [-1, 1]) {
        const u = x + d * (width / 2 + 0.22)
        w.ledge(ivory, u, sill + 0.73, 0.43, 1.74, 0.11, 0.08)
        w.ledge(iron, u, sill + 1.21, 0.045, 0.26, 0.06, 0.16)
        w.ledge(iron, u, sill + 1.24, 0.17, 0.041, 0.06, 0.16)
      }
    } else {
      for (const d of [-0.92, 0, 0.92]) w.ledge(ivory, x + d, sill - 0.19, 0.11, 0.34, 0.18, 0.08)
    }
  }
  if (id === '0141033' || id === '0103034' || id === '0133031' || id === '0106339') {
    const light = id === '0106339' ? 0x938f89 : right ? 0xc0af9d : 0xc6c4bb
    for (let j = 0; j < 10; j++) {
      const u = x + (j - 4.5) * (width - 0.2) / 10
      w.ledge(light, u, sill + 0.76, (width - 0.2) / 10 - 0.014, 1.33, 0.031, 0.072)
    }
  }
  if (id === '0144997' || id === '0136362') {
    for (const side of [-1, 1]) {
      const u = x + side * (width / 2 + 0.22)
      w.ledge(0x575955, u, sill + 0.76, 0.39, 1.53, 0.08, 0.048)
      for (let j = 0; j < 9; j++) w.ledge(trim, u, sill + 0.1 + j * 0.165, 0.4, 0.038, 0.08, 0.08)
    }
  }
  if (id === '0122545' && right) {
    for (let i = -5; i <= 5; i++) w.ledge(ivory, x + i * 0.17, sill + 0.78, 0.034, 1.54, 0.055, 0.13)
    w.ledge(ivory, x, top - 0.26, w.len, 0.08, 0.21, 0.12)
  }
  if (id === '0092558' || id === '0141033' || id === '0133031' || (id === '0126862' && right)) {
    const paint = id === '0092558' ? 0x8f919a : id === '0141033' ? 0xb96c69 : 0xd1b890
    w.ledge(paint, x, sill + 1.74, width + 0.26, 0.17, 0.13, 0.06)
  }
  if (id === '0144997' || id === '0136362' || id === '0080769' || id === '0057077' || (id === '0132146' && right)) {
    const columns = right ? 4 : 5
    for (let j = 1; j < columns; j++)
      w.ledge(ivory, x + width * (j / columns - 0.5), sill + 0.76, 0.028, 1.46, 0.03, 0.09)
    for (let k = 1; k <= 4; k++) w.ledge(ivory, x, sill + k * 0.31, width, 0.028, 0.033, 0.09)
  }
}

export function brookdaleHome(b: Batch, lot: Building, near: boolean) {
  const home = homes.get(lot.id)
  if (!home) return
  const height = measuredHeight(lot)
  if (height === undefined) return
  const { id } = lot
  const [, layout, color, door, trim] = home
  const { edge, u, span, gateX, narrow, flats } = brookdaleOpenings(lot)!
  const w = new Wall(b, ...lot.p[edge], ...lot.p[(edge + 1) % lot.p.length])
  const parts: Part[] = []
  const rear = lot.id === '0080769'
  const high = lot.base + height, top = rear ? high - 2.92 : high
  const mid = w.len / 2
  shell(b, parts, lot.p, lot.base - 0.85, top, color)
  if (rear) block(w, parts, mid, w.len - 0.38, -7.3, 6.9, top, high, color)
  block(w, parts, mid, w.len, 0.19, 0.18, top - 0.17, top, trim, trim)
  const floor = b.at(...point(w, u, 0))
  const portal = narrow ? 1.75 : flats ? 1.22 : 1.44
  const green = id === '0057077', rose = id === '0103034', blue = id === '0092558'
  const header = id === '0122545' || id === '0132146'
  garage(w, u, floor, span, door, flats || rear || green || header)
  gate(w, gateX, portal, green || id === '0099249' ? ivory : iron, near)
  if (near) {
    if (narrow || green || id === '0136362' || id === '0144997' || id === '0126862')
      entryDetail(w, gateX, id, trim)
    if (rose || blue) {
      const bottom = Math.min(floor, b.at(...point(w, gateX, 0))) - 0.43
      const belt = top - 3.04
      w.face('flat', blue ? 0xb67670 : 0x92786b, 0, bottom, w.len, belt - bottom, 0.012)
      const holes = [[u - span / 2 - 0.06, u + span / 2 + 0.06], [gateX - portal / 2, gateX + portal / 2]]
      if (rose) holes.reverse()
      let from = 0
      for (const [left, right] of holes) {
        stone(w, from, left, bottom, belt, blue)
        stone(w, left, right, b.at(...point(w, (left + right) / 2, 0)) + 2.38, belt, blue)
        from = right
      }
      stone(w, from, w.len, bottom, belt, blue)
      for (let j = 1; j <= 5; j++) {
        const h = belt + j * (top - belt) / 6
        w.face('flat', blue ? 0xac7d73 : 0xb58188, 0, h, w.len, 0.017, 0.009)
      }
      if (blue) w.face('flat', 0x344352, u - 0.97, floor + 1.61, 1.94, 0.41, 0.063)
      else for (const x of [0.08, w.len - 0.08])
        w.ledge(trim, x, (belt + top) / 2, 0.13, top - belt, 0.11, 0.06)
    }
    const grid = id === '0141033' ? color : trim
    const insetGlass = id === '0144997'
    const rows = insetGlass || id === '0141033' || (narrow && id !== '0121000' && id !== '0119871') ? 5 : 4
    if (insetGlass) w.face('flat', 0x344352, u - span / 2, floor + 1.35, span, 0.45, 0.063)
    const cols = green || id === '0121000' || id === '0119871' || rear ? 1 : id === '0099249' ? 2 : narrow ? 3 : 4
    if (!flats && id !== '0119871') {
      for (let i = 1; i < rows; i++)
        w.ledge(grid, u, floor + i * 2.25 / rows, span, 0.071, 0.03, 0.078)
      for (let i = 1; i < cols; i++)
        w.ledge(grid, u + span * (i / cols - 0.5), floor + 1.1, 0.063, 2.27, 0.03, 0.078)
    }
    if (flats || rear) {
      const lights = rear ? 6 : 4
      for (let i = 1; i < lights; i++)
        w.ledge(door, u + span * (i / lights - 0.5), floor + 1.94, 0.074, 0.51, 0.054, 0.08)
    }
    if (id === '0106339') {
      for (let j = 0; j < 5; j++) for (let i = -1; i <= 1; i++)
        w.ledge(0xa49c91, u + i * span / 3, floor + (j + 0.5) * 0.45, span / 3 - 0.29, 0.23, 0.06, 0.069)
    }
    if (id === '0141033' || id === '0144997' || id === '0121346') {
      for (const side of [-1, 1])
        w.ledge(iron, u + side * span * 0.34, floor + 0.29, 0.21, 0.075, 0.05, 0.116)
    }
    if (id === '0119871') {
      for (const sign of [-1, 1]) {
        const x = u + sign * 0.59
        for (let i = -2; i <= 2; i++)
          b.rod(iron, w.pt(x, floor + 1.92, 0.12), w.pt(x + 0.21 * i, floor + 2.21 - 0.044 * i * i, 0.12), 0.069)
      }
    }
    if (green || rear || id === '0127359') {
      for (const h of [0.92, 1.81]) roundel(w, 0.24, floor + h, 0.11, 4, 0.09)
      if (green) {
        for (let j = -1; j <= 1; j++) w.ledge(ivory, u + span * j / 3, floor + 1.94, span / 3 - 0.22, 0.07, 0.06, 0.12)
      }
    }
    if (id === '0099249' || id === '0121346') shrub(w, 4.26, 0.53, 1.41)
    if (id === '0121346') {
      shrub(w, w.len - 0.58, 0.64, 1.64)
      const end = new Wall(b, ...lot.p[2], ...lot.p[3])
      for (const d of [0.86, 2.25, 7.82]) windowPane(end, end.len - d, top - 2.36, 1.21, 1.52, 2, 0.1, trim)
      end.ledge(trim, end.len / 2, top - 0.12, end.len, 0.16, 0.31)
    }
  }
  if (green) w.ledge(color, 0.52, top + 0.23, 1.04, 0.79, 1.17, -0.49)
  if (rear) w.ledge(trim, mid, top - 2.94, w.len, 0.14, 0.08, 0.04)
  const upper = flats ? projection(w, parts, mid, w.len - 0.05, top - 6.03, top - 0.1, color) : w
  for (const side of [-1, 1]) {
    const center = mid + side * mid * 0.5
    const peachBay = id === '0126862' && side > 0
    const projects = peachBay || (narrow && (side > 0 || layout === 'pair'))
    const face = projects ? projection(w, parts, center, mid - 0.16, top - 3.06, top - 0.19, color) : upper
    const x = projects ? face.len / 2 : center
    const width = flats ? 2.65 : narrow ? (projects ? 2.06 : 1.84) : side < 0 ? 2.37 : 1.89
    windowPane(face, x, top - 2.36, width, 1.52, flats || (!narrow && side < 0) ? 3 : 2, 0, ivory)
    if (flats) {
      windowPane(face, x, top - 5.43, width, 1.57, 3)
      if (near) for (const h of [2.93, 5.74]) {
        face.ledge(0x807c79, x, top - h, 2.58, 0.37, 0.07, 0.038)
        for (let j = -1; j <= 1; j++)
          face.ledge(0x938f8a, x, top - h + j * 0.11, 2.6, 0.026, 0.06, 0.078)
      }
    } else if (near) upperDetail(face, id, x, top, side > 0, width, trim)
    if (projects) {
      face.ledge(trim, x, top - 2.94, face.len, 0.18, 0.13, 0.05)
      if (side > 0) {
        // Close the projecting cornice back to the main roof.
        face.ledge(color, x, top - 0.12, face.len, 0.28, 0.56, -0.27)
        const stepped = !peachBay
        const len = id === '0119871' ? 1.56 : id === '0099249' ? face.len * 0.48 : face.len
        if (stepped) {
          const middle = id === '0099249' ? face.len - len / 2 : len / 2
          face.ledge(color, middle, top + 0.09, len, 0.22, 0.51, -0.24)
          face.ledge(trim, middle, top + 0.21, len + 0.05, 0.09, 0.68, -0.23)
          if (near) face.ledge(trim, x, top - 0.014, face.len, 0.046, 0.16, 0.04)
        }
      }
    }
    if (peachBay && near) {
      for (let j = 1; j < 12; j++) {
        if (j < 3 || j > 9) face.ledge(0xc09388, x, top - j * 0.25, face.len, 0.024, 0.04, 0.02)
      }
    } else if (projects && near) {
      if (id === '0121346' || id === '0106339' || id === '0119871') {
        for (const end of [0.37, face.len - 0.37]) {
          face.ledge(trim, end, top - 3.09, 0.36, 0.23, 0.58, -0.26)
          face.ledge(trim, end, top - 3.26, 0.23, 0.16, 0.38, -0.17)
        }
      }
      face.ledge(trim, x, top - 0.76, width + 0.22, 0.11, 0.17, 0.08)
      for (const k of [-1, 1]) face.ledge(trim, x + k * 1.01, top - 2.67, 0.11, 0.45, 0.16, 0.07)
    }
  }
  return recordProfile(lot, parts)
}
