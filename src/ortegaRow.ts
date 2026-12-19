// North side of Ortega. The setbacks and roof breaks use 2023 USGS returns.
// Street details follow bhousel's September 2016 Mapillary sequence.
import { measuredHeight } from './surveyLevels'
import { type Batch, type Building, type Point, Wall } from './geometry'
import {
  type Part, arch, bay, garage, hip, iron, ivory, panel, point, railing, ridge, shell, shrub, slate, stair, volume, windowPane,
} from './houseDetails'

const shingle = 0x514f51
const homes = {
  '0092275': { edge: 6, body: 6.68, color: 0x8faebb, door: 2.35, width: 2.8 },
  '0080794': { edge: 0, body: 6.6, color: 0xbca796, door: 3.38, width: 2.73 },
  '0078419': { edge: 0, body: 6, color: 0xe6d8ce, door: 2.28, width: 2.65 },
  '0082465': { edge: 4, body: 6.29, color: 0xded6c6, door: 2.05, width: 2.48 },
  '0097107': { edge: 6, body: 6.16, color: 0xafb4ba, door: 2.4, width: 2.65 },
  '0099917': { edge: 6, body: 6.84, color: 0xeee3c2, door: 2.42, width: 2.92 },
  '0150726': { edge: 0, body: 6.14, color: 0x957768, door: 2.75, width: 2.64 },
  '0043321': { edge: 2, body: 8.39, color: 0xe6e2cf, door: 2.91, width: 4.65 },
}

// The Ortega curb runs parallel to the roadway. Project each garage apron
// onto this line rather than continuing the skew of an individual facade.
export function driveways(lots: Building[], visit: (at: Point, curb: Point, width: number) => void) {
  for (const lot of lots) {
    const { id, p } = lot
    const h = homes[id as keyof typeof homes]
    if (!h || !measuredHeight(lot, 'Ortega')) continue
    const a = p[h.edge], b = p[h.edge + 1]
    const k = h.door / Math.hypot(b[0] - a[0], b[1] - a[1])
    const x = a[0] + k * (b[0] - a[0]), z = a[1] + k * (b[1] - a[1])
    const depth = (3355.94 + (x + 7099.22) * 0.10347 - z) / Math.hypot(1, 0.10347) - 4.5
    const run = depth / Math.hypot(1, 0.10347)
    visit([x, z], [x - 0.10347 * run, z + run], h.width + 0.36)
  }
}

function gate(w: Wall, u: number, floor: number, height: number, near: boolean, curved = false) {
  if (curved) arch(w, u, floor - 0.31, 0.75, height, 0.31, 0.042, iron, 0x222328)
  else w.face('flat', 0x272328, u - 0.61, floor - 0.32, 1.22, height + 0.32, 0.038)
  if (!near) return
  for (const dx of [-0.55, 0, 0.55]) w.ledge(iron, u + dx, floor + height / 2, 0.045, height, 0.05, 0.075)
  for (let j = 0; j < 3; j++) for (const s of [-1, 1]) {
    const y = floor + j * height / 3
    w.b.rod(0x8e8986, w.pt(u - s * 0.55, y, 0.085), w.pt(u + s * 0.55, y + height / 3, 0.085), 0.035)
  }
}

function balcony(w: Wall, u: number, floor: number, width: number, parts: Part[], near: boolean) {
  w.ledge(iron, u, floor - 0.07, width, 0.14, 0.61, 0.3)
  parts.push(volume(w, u, 0.3, width, 0.61, floor - 0.14, floor))
  railing(w, u, floor, width, 0.57)
  for (const x of [u - width / 2, u + width / 2]) {
    for (const h of [0.08, 0.82]) w.ledge(iron, x, floor + h, 0.045, 0.045, 0.56, 0.29)
    if (near) w.b.rod(iron, w.pt(x, floor - 0.56), w.pt(x, floor, 0.52), 0.055)
  }
}

function upperArch(w: Wall, u: number, y: number, width: number, rise: number, near: boolean) {
  arch(w, u, y, width / 2, 1.63, rise, 0.053, ivory, slate)
  w.ledge(ivory, u, y + 1.54, width, 0.063, 0.065, 0.084)
  w.ledge(ivory, u, y, width + 0.18, 0.09, 0.16, 0.09)
  if (near) for (const sign of [-1, 1]) {
    w.ledge(ivory, u + sign * width * 0.225, y + 0.84, 0.058, 1.69, 0.06, 0.09)
    for (let i = 0; i < 11; i++)
      w.face('flat', 0xd5d7cf, u + sign * width * 0.36 - width * 0.11, y + 0.15 + i * 0.12, width * 0.22, 0.074, 0.08)
  }
}

function porch(w: Wall, deck: number, eave: number, parts: Part[], near: boolean) {
  w.ledge(ivory, 3.94, deck - 0.105, 7.82, 0.21, 0.96, 0.46)
  parts.push(volume(w, 3.94, 0.46, 7.82, 0.96, deck - 0.21, deck))
  for (const x of [0.12, 3.58, 4.1, 7.11, 7.73]) {
    w.ledge(ivory, x, (deck + eave) / 2, 0.1, eave - deck, 0.1, 0.8)
    for (const y of [deck + 0.94, eave - 0.16]) w.ledge(ivory, x, y, 0.15, 0.16, 0.15, 0.8)
  }
  for (const y of [deck + 0.12, deck + 0.88, eave - 0.05]) w.ledge(ivory, 3.93, y, 7.82, 0.095, 0.15, 0.8)
  for (let i = 1; i < 43; i++) w.ledge(ivory, i * 7.82 / 43, deck + 0.49, 0.06, 0.72, 0.06, 0.8)
  upperArch(w, 2.1, deck + 0.16, 2.75, 0.42, near)
  windowPane(w, 5.67, deck + 0.14, 1.33, 2.05, 2)
}

export function ortegaHome(b: Batch, lot: Building, top: number, near: boolean) {
  const { id, p, base } = lot
  const spec = homes[id as keyof typeof homes]
  if (!spec) return
  const { edge, body, color, door, width } = spec
  const parts: Part[] = []
  const w = new Wall(b, ...p[edge], ...p[edge + 1])
  const floor = b.at(...point(w, door, 0))
  const roof = base + body
  const dark = id === '0092275' || id === '0080794'
  const blue = id === '0097107'
  // On the two deep pitched fronts the eave is below the roof of the rear rooms.
  const drop = id === '0078419' ? 0.81 : id === '0043321' ? 0.47 : 0
  shell(b, parts, p, base - 0.72, roof - drop, color)
  if (drop) {
    const back = p.slice()
    const depth = id === '0078419' ? 2.08 : 4.9
    back[edge] = point(w, 0, -depth)
    back[edge + 1] = point(w, w.len, -depth)
    shell(b, parts, back, roof - drop, roof, color)
  }
  garage(w, door, floor, width, dark ? 0x29292c : blue ? 0x39546a : ivory, !dark)
  if (blue) {
    for (let i = 0; i < 4; i++) w.ledge(ivory, door, floor + i * 0.55, width, 0.09, 0.08, 0.09)
    w.ledge(ivory, door, floor + 1.04, 0.07, 2.35, 0.07, 0.09)
  }

  if (id === '0078419') {
    gate(w, 5.72, floor + 0.33, 1.98, near)
    porch(w, base + 2.84, roof - drop, parts, near)
    ridge(w, 0, w.len, roof - drop, top, 3.02, shingle, color, true, 1.02)
    parts.push(volume(w, 3.93, -1.1, w.len, 3.86, roof - drop, top))
  } else if (id === '0082465') {
    const low = base + 2.89
    const [, front] = bay(w, [[0.08, -0.05], [0.08, 0.58], [4.26, 0.58], [4.26, -0.05]], low, roof, color, parts)
    ridge(front, 0, front.len, roof - 0.1, top, 2.66, 0xa25a3c, color, false, 0.05)
    ridge(w, 4.24, w.len, roof - 0.09, top, 3.02, 0xa85c39, color, true)
    parts.push(volume(w, 3.77, -1.21, w.len, 3.55, roof - 0.1, top))
    upperArch(front, 2.09, low + 0.32, 2.74, 0.43, near)
    upperArch(w, 5.86, low + 0.31, 1.24, 0.59, near)
    balcony(front, 2.09, low + 0.29, 2.94, parts, near)
    balcony(w, 5.86, low + 0.29, 1.47, parts, near)
    gate(w, 5.88, floor + 0.28, 2.16, near, true)
    if (near) for (const u of [0.31, 3.96, 4.48, 7.04]) shrub(w, u, 0.64, 0.51)
    for (let i = 0; i < 4; i++) for (let j = -1; j <= 1; j++)
      w.face('flat', 0xc3b19e, door + 0.79 * j - 0.31, floor + 0.16 + i * 0.55, 0.62, 0.24, 0.064)
  } else if (id === '0099917' || blue) {
    const recess = new Wall(b, ...p[4], ...p[5])
    const mid = recess.len / 2
    gate(recess, mid, floor - 0.33, 2.2, near, blue)
    windowPane(recess, mid, roof - 2.47, 1.31, 1.77, 3, 0, blue ? iron : ivory)
    if (blue) {
      hip(w, w.len, 4.26, roof, top - roof, 0x625e54)
      hip(recess, recess.len, 3.37, roof, 1.06, 0x625e54)
      parts.push(volume(w, 2.4, -2, 4.8, 4.2, roof, top), volume(recess, mid, -1.55, 2.75, 3.32, roof, roof + 1.06))
      arch(w, 2.4, roof - 0.06, 1.46, 0.12, 0.48, 0.03, ivory, color)
      windowPane(w, 2.4, roof - 2.87, 1.96, 2.36, 3)
      balcony(w, 2.4, roof - 2.97, 2.98, parts, near)
      if (near) for (let j = 0; j < 8; j++) for (const u of [0.24, 4.56])
        w.ledge(0x95999d, u, roof - 0.22 - j * 0.36, 0.46, 0.035, 0.09)
    } else {
      const [, front] = bay(w, [[0.1, -0.05], [0.1, 0.5], [4.82, 0.5], [4.82, -0.05]], roof - 3, top, color, parts)
      windowPane(front, 2.36, roof - 2.42, 1.7, 1.8, 3)
      for (const face of [front, recess]) {
        for (const offset of [0, 0.26, 0.69]) face.ledge(0xf8efd5, face.len / 2, roof - offset, face.len, 0.092, 0.14, 0.055)
        if (near) for (let u = 0.18; u < face.len; u += 0.31) face.ledge(0xc9ba9b, u, roof - 0.45, 0.08, 0.16, 0.06, 0.042)
      }
    }
  } else if (dark) {
    const isBlue = id === '0092275'
    const left = isBlue ? 0.28 : 0.15, right = isBlue ? 4.49 : 5.34
    const [, front] = bay(w, [[left, -0.04], [left, 0.59], [right, 0.59], [right, -0.04]], roof - 3.32, roof, color, parts)
    const chimney = isBlue ? 4.95 : 0.35
    const tile = isBlue ? 0x974d32 : shingle
    if (isBlue) {
      windowPane(front, 2.1, roof - 2.72, 3.35, 2.28, 4)
      hip(front, front.len, 3.7, roof, top - roof, tile)
      const landing = new Wall(b, ...p[3], ...p[4])
      stair(landing, 0.7, floor, 1.3, 2.71, color, parts, near)
      landing.face('flat', iron, 0.1, floor + 2.71, 1.2, 2.42, 0.034)
      landing.face('flat', 0xbc2434, 0.18, floor + 2.72, 1.04, 2.32, 0.052)
      landing.ledge(slate, 0.7, floor + 4.55, 0.68, 0.65, 0.035, 0.09)
      landing.ledge(iron, 0.7, floor + 5.2, 1.5, 0.12, 0.76, 0.34)
    } else {
      for (const u of [1.06, 2.35, 3.64]) upperArch(front, u, roof - 2.72, 1.04, 0.26, false)
      gate(w, 5.67, floor, 2.45, near, true)
      if (near) shrub(w, 5.03, 1.31, 0.87)
      ridge(w, 0, w.len, roof - 0.02, roof + 0.77, 1.4, tile, color, true, 0.76)
    }
    const peak = isBlue ? top : roof + 0.77
    parts.push(volume(w, (left + right) / 2, -1.15, right - left, 3.48, roof - 0.1, peak))
    w.ledge(color, chimney, (floor + top) / 2, 0.66, top - floor, 0.74, 0.29)
    w.ledge(iron, chimney, top - 0.09, 0.81, 0.18, 0.88, 0.29)
    parts.push(volume(w, chimney, 0.29, 0.66, 0.74, floor, top))
  } else if (id === '0150726') {
    windowPane(w, door, roof - 2.79, 3.1, 2.44, 3)
    w.ledge(ivory, w.len / 2, roof - 3.1, w.len, 0.18, 0.33, 0.08)
    hip(w, w.len, 3.51, roof, top - roof, shingle)
    parts.push(volume(w, w.len / 2, -1.55, w.len, 3.42, roof, top))
    const side = new Wall(b, ...p[2], ...p[3])
    const y = b.at(...point(side, 0.54, 3.65))
    stair(side, 0.55, y, 1.08, 2.62, 0x944d40, parts, near)
    gate(side, 0.55, y + 2.62, 2.14, near)
  } else {
    gate(w, 6.54, floor + 0.32, 2.2, near)
    for (const u of [0.24, 5.59, 7.44]) {
      const y = b.at(...point(w, u, 1.56))
      w.ledge(0x903c30, u, y + 0.09, 0.45, 0.39, 2.42, 1.56)
      parts.push(volume(w, u, 1.56, 0.45, 2.42, y - 0.105, y + 0.285))
      if (near) for (const v of [0.77, 1.56, 2.35]) {
        b.solid('crown', 0x536135, ...w.pt(u, y + 0.49, v), 0.63, 0.6, 1.03)
      }
    }
    const [, front] = bay(w, [[0.05, -0.04], [0.05, 0.61], [7.65, 0.61], [7.65, -0.04]], roof - 3.51, roof - drop, color, parts)
    windowPane(front, 3.81, roof - 3.01, 5.17, 2.36, 5)
    front.ledge(ivory, 3.81, roof - drop, 7.78, 0.2, 0.42, 0.18)
    // The front plane climbs almost five metres back from the street.
    const high = panel(w, 0, w.len, -4.92)
    b.quad('flat', shingle, front.pt(0, roof - drop), front.pt(front.len, roof - drop), high.pt(w.len, top), high.pt(0, top))
    b.quad('flat', shingle, high.pt(0, top), high.pt(w.len, top), high.pt(w.len, roof, -1.39), high.pt(0, roof, -1.39))
    for (const u of [0, w.len]) {
      b.triangle('flat', color, front.pt(u, roof - drop), high.pt(u, top), high.pt(u, roof - drop))
      b.triangle('flat', color, high.pt(u, roof), high.pt(u, top), high.pt(u, roof, -1.39))
    }
    parts.push(volume(w, w.len / 2, -2.8, w.len, 6.96, roof - drop, top))
  }
  return parts
}
