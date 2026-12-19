import { type Batch, type Building, type Point, Wall, roof } from './geometry'
import { arch, garage, iron, ivory, railing, ridge, slate, windowPane } from './houseDetails'

type Part = { p: Point[]; base: number; top: number }

// The survey rings run clockwise. Orient each entrance to the actual street
// edge, including the house around the corner that faces the avenue.
type Front = [x: number, vertices: number, edge: number, color: number, height: number]
const fronts = new Map<string, Front>([
  ['0127509', [-9312.11, 6, 1, 0xf2e9df, 5.55]],
  ['0139852', [-9312.11, 8, 6, 0xe1b49e, 5.56]],
  ['0135886', [-9304.57, 8, 6, 0x878583, 5.53]],
  ['0138069', [-9296.94, 8, 6, 0xe0ddbe, 5.68]],
  ['0150314', [-9311.72, 4, 3, 0xa29180, 6.02]],
  ['0150419', [-9303.45, 4, 2, 0xe4d8b7, 5.91]],
  ['0148012', [-9296.54, 4, 3, 0x546e98, 5.93]],
  ['0148991', [-9288.18, 6, 2, 0xe3b8b5, 5.75]],
  ['0149325', [-9281.65, 6, 3, 0xb3bf9b, 5.92]],
  ['0146055', [-9272.67, 8, 6, 0xd3b79a, 5.55]],
  ['0013892', [-7502.09, 12, 4, 0xeab859, 7.3]],
])

// First returns above the 28th Avenue apron follow a thin overhead line.
// The 2024 view shows clipped shrubs, with clear pavement between them.
// The western point has only low returns beside the cream house.
const clearAprons = new Set(['-7471,4123.1', '-7471.9,4131.8', '-7472.6,4136.8', '-7471.5,4128.4', '-9309.3,3951.8'])
export function santiagoTree(key: string, x: number, z: number) {
  return (key !== '-30_16' && key !== '-38_15') || !clearAprons.has(x + ',' + z)
}

function point(w: Wall, u: number, v: number): Point {
  const [x, , z] = w.pt(u, 0, v)
  return [x, z]
}

function volume(w: Wall, u: number, v: number, width: number, depth: number, base: number, top: number) {
  const l = u - width / 2, r = u + width / 2, a = v - depth / 2, d = v + depth / 2
  return { p: [point(w, l, a), point(w, l, d), point(w, r, d), point(w, r, a)], base, top }
}

function hip(w: Wall, width: number, depth: number, y: number, rise: number, tile: number) {
  const corners = [
    w.pt(-0.06, y, 0.22), w.pt(width + 0.06, y, 0.22),
    w.pt(width + 0.06, y, -depth), w.pt(-0.06, y, -depth),
  ]
  const inset = Math.min(width * 0.46, depth * 0.6)
  const peak = -depth * 0.36
  const left = w.pt(inset, y + rise, peak)
  const right = w.pt(width - inset, y + rise, peak)
  const [a, b, c, d] = corners
  w.b.quad('flat', tile, a, b, right, left)
  w.b.triangle('flat', tile, b, c, right)
  w.b.quad('flat', tile, c, d, left, right)
  w.b.triangle('flat', tile, d, a, left)
  w.b.rod(tile, left, right, 0.09)
  for (const corner of corners) w.b.rod(tile, corner, corner === a || corner === d ? left : right, 0.09)
  w.ledge(iron, width / 2, y, width + 0.14, 0.1, 0.24, 0.12)
}

function gate(w: Wall, u: number, y: number, width: number, round: boolean, near: boolean) {
  if (round) arch(w, u, y - 0.25, width / 2, 2.27, 0.34, 0.06, iron, 0x302929)
  else w.face('flat', 0x342c29, u - width / 2, y - 0.28, width, 2.65, 0.05)
  if (!near) return
  for (let j = 0; j <= 10; j++) {
    const x = (j / 10 - 0.5) * width
    const h = round ? 2.02 + 0.34 * Math.sqrt(1 - (2 * x / width) ** 2) : 2.36
    w.ledge(0xb2afa8, u + x, y + h / 2 - 0.13, 0.033, h + 0.26, 0.035, 0.112)
  }
  for (const h of [0.1, 1.1, 2]) w.ledge(0xb2afa8, u, y + h, width, 0.04, 0.042, 0.12)
}

function shrub(w: Wall, u: number, v: number, height: number) {
  const y = w.b.at(...point(w, u, v))
  for (let i = 0; i < 3; i++)
    w.b.solid('crown', [0x465033, 0x38492c, 0x56613c][i],
      ...w.pt(u + (i - 1) * 0.29, y + height * 0.44, v + (i % 2) * 0.24), 1, height, 1.1)
}

function pergola(w: Wall, y: number, parts: Part[], near: boolean) {
  const wood = 0x693d35
  const span = w.len - 0.38
  for (const u of [0.18, 3.65, 4.9, w.len - 0.18]) {
    w.ledge(wood, u, y + 1.11, 0.12, 3.06, 0.12, 2.5)
    w.ledge(wood, u, y + 2.61, 0.13, 0.12, 2.87, 1.4)
    parts.push(volume(w, u, 2.5, 0.12, 0.12, y - 0.42, y + 2.64))
  }
  w.ledge(wood, w.len / 2, y + 2.58, w.len, 0.16, 0.14, 2.5)
  for (let k = 0; k <= 12; k++)
    w.ledge(wood, 0.18 + (span * k) / 12, y + 2.74, 0.07, 0.09, 2.86, 1.4)
  const end = 4.65
  for (let j = 0; j <= 5; j++)
    w.ledge(wood, 0.18 + span * j / 5, y + 0.34, 0.1, 1.29, 0.1, end)
  for (const h of [0.03, 0.88]) w.ledge(wood, w.len / 2, y + h, span, 0.09, 0.1, end)
  if (near) {
    for (let i = 0; i < span + 0.7; i += 0.27) {
      const a = Math.max(0, i - 0.7), b = Math.min(i, span)
      if (b <= a) continue
      for (const sign of [-1, 1]) {
        const p = (x: number) => w.pt(x + 0.18, y + 0.45 + sign * (x - i + 0.35), end)
        w.b.rod(ivory, p(a), p(b), 0.046, 'matte', 'box')
      }
    }
  }
  parts.push(volume(w, w.len / 2, end, span, 0.1, y - 0.35, y + 0.97))
  w.ledge(wood, w.len - 0.06, y + 0.56, 0.11, 1.98, end, end / 2)
  parts.push(volume(w, w.len - 0.06, end / 2, 0.11, end, y - 0.43, y + 1.55))
  for (const u of [0.9, 1.9, 3, 4.1]) shrub(w, u, 3.76, 1.1)
}

// The left upstairs room projects over the entrance. The gray and taupe
// houses face one another across the street and both have a vented gable.
function twoStory(w: Wall, id: string, y: number, top: number, color: number, parts: Part[], near: boolean) {
  const white = id === '0127509', gray = id === '0135886', taupe = id === '0150314'
  const peach = id === '0139852'
  const gable = gray || taupe
  const bay = w.len * (white ? 0.59 : 0.55)
  const out = white ? 0.1 : 0.34
  const low = y + (white ? 2.69 : 2.52)
  w.ledge(color, bay / 2, (low + top) / 2, bay, top - low, out + 0.03, out / 2 - 0.015)
  if (near && (white || id === '0138069')) {
    const seam = white ? 0xcec5bc : 0xbdb89e
    for (let j = y + 0.22; j < top; j += 0.23) {
      w.face('flat', seam, 0, j, w.len, 0.018, 0.012)
      if (j > low) w.face('flat', seam, 0, j, bay, 0.018, out + 0.012)
    }
  }
  const tall = peach || white || taupe
  windowPane(w, bay / 2, y + (tall ? 3 : 3.37), 1.98, tall ? 2.16 : 1.67, 2, out, peach ? iron : ivory)
  windowPane(w, (bay + w.len) / 2, y + 3.49, taupe ? 1.48 : 1.91, 1.59, 2, 0, peach ? iron : ivory)
  const center = w.len * 0.77
  garage(w, center, y, 2.52, peach ? 0x8ba397 : gray || white ? ivory : 0x8c4942, peach || white || taupe)
  if (gray && near) {
    for (let k = 0; k < 5; k++)
      for (const x of [-0.6, 0.6])
        w.face('flat', 0x665e58, center + x - 0.54, y + 0.08 + 0.44 * k, 1.08, 0.32, 0.061)
  }
  if (white) {
    w.ledge(color, bay / 2, top + 0.17, bay, 0.34, 0.28)
    w.ledge(ivory, bay / 2, top + 0.34, bay + 0.04, 0.08, 0.33)
    w.face('flat', ivory, 1.12, y - 0.32, 1.91, 2.64, 0.04)
    windowPane(w, 2.08, y + 0.53, 0.86, 1.47, 2, 0.04)
    pergola(w, y, parts, near)
    return
  }
  gate(w, bay / 2, y, taupe ? 1.09 : 1.63, gray, near)
  if (gable) {
    const tile = taupe ? 0x624238 : 0x625e5f
    ridge(w, 0.06, bay - 0.04, top, top + 1.43, 3.9, tile, color, false, 0.38)
    ridge(w, bay + 0.03, w.len - 0.08, top, top + 0.86, 4.1, tile, color, true)
    w.face('flat', iron, bay / 2 - 0.2, top + 0.28, 0.4, 0.52, 0.4)
    for (let k = 0; k < 6; k++) w.ledge(ivory, bay / 2, top + 0.3 + 0.09 * k, 0.42, 0.04, 0.06, 0.42)
    for (const u of [0.3, 0.56, bay - 0.56, bay - 0.3]) w.ledge(color, u, low - 0.08, 0.12, 0.21, 0.3, 0.13)
    w.ledge(ivory, bay / 2, top, bay, 0.065, 0.14, 0.38)
  } else hip(w, w.len, 3.75, top, 0.96, peach ? 0x8e7568 : 0x797470)
  if (peach || gray || taupe) shrub(w, 0.52, 0.88, peach ? 2.08 : 0.86)
}

function stair(w: Wall, u: number, y: number, width: number, rise: number, color: number, parts: Part[], near: boolean) {
  const count = Math.round(rise / 0.18)
  const run = count * 0.26
  for (let k = 0; k < count; k++) {
    const h = rise * (1 - k / count)
    w.ledge(color, u, y + h / 2 - 0.23, width, h + 0.46, 0.26, 0.13 + k * 0.26)
    if (near) w.ledge(0xd4c8b9, u, y + h, width, 0.026, 0.065, (k + 1) * 0.26)
  }
  for (const x of [u - width / 2 + 0.04, u + width / 2 - 0.04]) {
    w.b.rod(iron, w.pt(x, y + rise + 0.88), w.pt(x, y + 1.03, run), 0.06)
    for (let j = 0; j <= 4; j++)
      w.b.post(iron, ...w.pt(x, y + (1 - j / 4) * rise, j * run / 4), 1.03, 0.048)
  }
  parts.push(volume(w, u, run / 2, width, run, y - 0.46, y + rise))
}

function stairHouse(w: Wall, id: string, y: number, top: number, color: number, parts: Part[], near: boolean) {
  const blue = id === '0148012', pink = id === '0148991', tan = id === '0146055'
  const bay = blue ? 4.32 : pink ? 4.16 : 3.51
  const center = tan ? w.len - bay / 2 : bay / 2
  const offset = blue ? 0.46 : 0.29
  w.ledge(color, center, (top + y) / 2 - 0.11, bay, top - y + 0.48, offset + 0.03, offset / 2 - 0.015)
  const front = new Wall(w.b, ...point(w, center - bay / 2, offset), ...point(w, center + bay / 2, offset))
  garage(front, bay / 2, y, 2.72, blue ? 0x99c6c8 : pink ? 0xe6bdb5 : tan ? ivory : 0xa2aa92, !tan)
  parts.push(volume(w, center, offset / 2, bay, offset, y - 0.35, top))
  const sill = y + (blue || pink ? 3.03 : 3.32)
  windowPane(front, bay / 2, sill, blue ? 1.89 : 2.38, blue || pink ? 2.28 : 1.71, blue ? 2 : 3, 0,
    id === '0149325' ? iron : ivory)
  const cap = pink ? ivory : color
  if (blue) {
    hip(front, bay, 4.1, top, 1.08, 0x878576)
    front.ledge(0xa4c4c7, bay / 2, sill - 0.08, 3.16, 0.19, 0.84, 0.41)
    railing(front, bay / 2, sill, 3.07, 0.79)
    for (const x of [0.71, bay - 0.71]) front.ledge(slate, x, sill - 0.24, 0.12, 0.38, 0.55, 0.25)
  } else {
    front.ledge(color, bay / 2, top + 0.17, bay, 0.34, 0.36, -0.16)
    front.ledge(cap, bay / 2, top + 0.34, bay + 0.05, 0.12, 0.44, -0.13)
    if (pink) {
      front.ledge(ivory, bay / 2, top + 0.1, bay, 0.12, 0.17, 0.08)
      front.ledge(0x995956, bay / 2, sill + 2.3, 2.86, 0.13, 0.45, 0.18)
    }
  }
  const stairX = tan ? 1.84 : blue ? w.len - 0.89 : w.len + 0.65
  const landing = tan ? 0.79 : blue ? 0 : pink ? 1.54 : 1.12
  const access = new Wall(w.b, ...point(w, stairX - 0.62, landing), ...point(w, stairX + 0.62, landing))
  const height = tan ? 2.45 : 2.65
  stair(access, 0.62, y, 1.24, height, pink ? 0xb74c5c : tan ? 0x914833 : 0x918e87, parts, near)
  access.face('flat', iron, 0, y + height, 1.24, 2.29, 0.07)
  access.face('flat', pink ? 0x8a4842 : slate, 0.12, y + height, 1, 2.19, 0.095)
  access.ledge(color, 0.62, y + height + 2.37, 1.41, 0.2, 0.76, 0.31)
  if (tan) {
    w.ledge(color, stairX, y + 2.32, 1.36, 6.18, landing + 0.08, 0.37)
    parts.push(volume(w, stairX, 0.37, 1.36, landing + 0.08, y - 0.77, y + 5.41))
    w.ledge(color, 0.09, y + 2.24, 2.09, 6.17, 0.96, 0.38)
    windowPane(w, 0.09, y + 3.25, 1.76, 1.58, 3, 0.86)
    shrub(w, 3.36, 2.06, 1.03)
  } else {
    const span = (blue ? stairX - 0.7 : w.len) - bay
    windowPane(w, bay + span / 2, y + 3.45, span - 0.35, 1.56, 2, 0, id === '0149325' ? iron : ivory)
    if (pink) gate(w, bay + 0.6, y, 0.91, false, near)
    else shrub(w, bay + 0.44, 1.04, 1.14)
  }
}

function thirdStory(w: Wall, y: number, top: number, color: number, parts: Part[], near: boolean) {
  w.ledge(color, 1.91, y + 4.23, 3.82, 3.19, 0.37, 0.16)
  windowPane(w, 1.91, y + 3.59, 2.33, 1.44, 3, 0.36)
  windowPane(w, 5.62, y + 3.4, 1.47, 1.73, 2)
  gate(w, 1.91, y, 1.03, false, near)
  garage(w, 5.57, y, 2.59, 0xdacfac, true)
  hip(w, w.len, 2.3, top, 0.65, 0x807e73)
  const upper = new Wall(w.b, ...point(w, 0.17, -1.56), ...point(w, w.len - 0.17, -1.56))
  const width = upper.len
  upper.ledge(color, width / 2, top + 1.45, width, 2.96, 8.82, -4.41)
  parts.push(volume(upper, width / 2, -4.41, width, 8.82, top, top + 2.93))
  hip(upper, width, 5.28, top + 2.93, 1.29, 0x777873)
  for (const u of [1.59, width - 1.59]) windowPane(upper, u, top + 0.87, 2.32, 1.29, 3)
  upper.ledge(color, width - 0.38, top + 3.12, 0.67, 1.93, 0.66, -2.8)
  upper.ledge(iron, width - 0.38, top + 4.1, 0.76, 0.1, 0.77, -2.8)
  shrub(w, 0.48, 1.06, 1.18)
  shrub(w, 6.94, 1.26, 1)
}

// The corner roof has a higher room set back from both street walls.
// Heights here are elevations from the 2023 lidar, in the game's datum.
function corner(w: Wall, p: Point[], color: number, parts: Part[], near: boolean) {
  const roofColor = 0xa24c31
  const side = new Wall(w.b, ...p[3], ...p[4])
  const u = w.len / 2
  garage(w, u, 84.83, 2.58, ivory, false)
  arch(w, u, 87.81, 1.05, 1.61, 0.98, 0.08, ivory, slate)
  if (near) {
    for (let j = -5; j <= 5; j++) {
      const h = 1.61 + Math.sqrt(1 - (j / 5.5) ** 2) * 0.98
      w.ledge(0x9fa7a4, u + j * 0.19, 87.81 + h / 2, 0.072, h, 0.03, 0.13)
    }
    railing(w, u, 87.74, 2.19, 0.25)
  }
  for (const s of [-1, 1]) w.b.rod(ivory, w.pt(u + s * 1.39, 87.21, 0.14), w.pt(u, 87.56, 0.14), 0.074)
  for (const x of [1.55, w.len - 1.55]) {
    for (const [dx, dy] of [[0, 0], [-0.17, -0.17], [0.17, -0.17], [0, -0.34]])
      w.face('flat', 0xa67337, x + dx - 0.06, 90.09 + dy, 0.12, 0.12, 0.04)
  }
  w.ledge(color, u, 91.31, w.len, 0.95, 0.36, -0.15)
  w.ledge(0xf3ce87, u, 91.8, w.len + 0.09, 0.13, 0.42, -0.15)
  w.b.quad('flat', roofColor, w.pt(-0.08, 90.68, 0.39), w.pt(w.len + 0.08, 90.68, 0.39),
    w.pt(w.len + 0.08, 91.47), w.pt(-0.08, 91.47))
  w.ledge(iron, u, 90.65, w.len + 0.15, 0.12, 0.45, 0.19)
  if (near) {
    for (let x = 0; x <= w.len; x += 0.17)
      w.b.rod(0xb65e40, w.pt(x, 90.68, 0.39), w.pt(x, 91.47), 0.094)
  }
  const porch = new Wall(w.b, ...p[7], ...p[10])
  const access = new Wall(w.b, ...p[8], ...p[9])
  const stairX = access.len / 2
  const h = 2.74
  const grade = w.b.at(...point(access, stairX, 3.8))
  porch.ledge(0xb9884d, stairX, grade + h + 0.98, porch.len + 1.93, 2.24, 0.11, 0.03)
  porch.ledge(slate, stairX, grade + h + 0.96, 1, 2.05, 0.09, 0.11)
  porch.ledge(color, stairX, grade + h - 2.3, porch.len + 1.84, 4.58, 2.39, 1.14)
  parts.push(volume(porch, stairX, 1.14, porch.len + 1.84, 2.39, grade - 1, grade + h))
  stair(access, stairX, grade, access.len, h, 0x867563, parts, near)
  for (const x of [-0.87, porch.len + 0.87])
    porch.ledge(color, x, grade + h + 1, 0.22, 2.25, 0.23, 2.07)
  porch.ledge(0xb7ac8e, stairX, grade + h + 2.09, porch.len + 2.3, 0.2, 2.85, 1.37)
  for (let j = 0; j < 18; j++) porch.ledge(0x887f67, j * 0.25 - 0.99, grade + h + 1.95, 0.12, 0.16, 0.22, 2.72)
  shrub(w, 0.39, 2.67, 2.77)
  for (let i = 0; i < 4; i++) shrub(w, 12.85, 1.35 + 1.41 * i, 2.57)

  for (const x of [1.21, 4.4, 7.8, 10.2, 13.25, 17.88]) {
    windowPane(side, x, 87.49, 1.04, x === 4.4 || x > 17 ? 0.94 : 1.75, 2)
    if (x !== 4.4) windowPane(side, x, 84.75, 1.04, 1.22, 2)
  }
  side.ledge(0xab5536, 16.06, 89.53, 1.09, 7.41, 0.72, 0.22)
  side.ledge(iron, 16.06, 93.24, 1.24, 0.16, 0.87, 0.22)
  side.ledge(color, 10.71, 92.13, 9.56, 2.54, 5.5, -4.25)
  side.ledge(0xc0925c, 10.71, 93.43, 9.76, 0.13, 5.64, -4.25)
  for (const x of [7.51, 9.96, 13.12]) windowPane(side, x, 91.37, 1.05, 1.32, 2, -1.5)
  parts.push(volume(side, 10.71, -4.25, 9.56, 5.5, 90.9, 93.4))
}

export function santiagoHouses(b: Batch, lot: Building, near: boolean) {
  const { id, base } = lot
  const design = fronts.get(id)
  if (!design) return
  const [x, count, edge, color, height] = design
  if (lot.p[0]?.[0] !== x || lot.p.length !== count) return
  // Only the porch projects to the two outer corners at the avenue.
  const p = id === '0013892' ? lot.p.filter((_, i) => i !== 8 && i !== 9) : lot.p
  const top = base + height
  const parts: Part[] = [{ p, base: base - 2, top }]
  const wall = (i: number) => new Wall(b, ...p[i], ...p[(i + 1) % p.length])
  roof(b, p, top, 0x958b7e)
  for (let i = 0; i < p.length; i++) {
    const side = wall(i)
    side.face('flat', color, 0, base - 2, side.len, height + 2)
    side.ledge(color, side.len / 2, top, side.len, 0.13, 0.14)
  }
  const w = wall(edge)
  const y = b.at(...point(w, w.len / 2, 0.1))
  if (id === '0013892') corner(w, lot.p, color, parts, near)
  else if (id === '0150419') thirdStory(w, y, top, color, parts, near)
  else if (id.startsWith('014')) stairHouse(w, id, y, top, color, parts, near)
  else twoStory(w, id, y, top, color, parts, near)
  return parts
}

// Stop the paving at the street-side edge of the yard. Positions across
// each frontage follow its modeled garage and garden, in meters.
export function santiagoPaving(g: CanvasRenderingContext2D, lots: Building[]) {
  for (const { id, p } of lots) {
    const design = fronts.get(id)
    if (!design || design[0] !== p[0]?.[0] || p.length !== design[1]) continue
    const i = design[2]
    const [x, z] = p[i], [x2, z2] = p[(i + 1) % p.length]
    const width = Math.hypot(x2 - x, z2 - z)
    const garageX = id === '0013892' ? width / 2 : id === '0148012' ? 2.16 :
      id === '0148991' ? 2.08 : id === '0149325' ? 1.76 : width * 0.77
    const depth = id === '0013892' ? 5.6 : id.startsWith('014') || id.startsWith('015') ? 6.5 : 5.4
    g.save()
    g.translate(x, z)
    g.rotate(Math.atan2(z2 - z, x2 - x))
    g.fillStyle = id === '0013892' ? '#9b7161' : id === '0127509' ? '#737248' : '#948979'
    g.fillRect(0, -0.45, id === '0013892' ? 12.5 : width, depth + 0.45)
    if (id !== '0127509') {
      g.fillStyle = id === '0013892' ? '#887c70' : '#b5aca0'
      g.fillRect(garageX - 1.56, -0.12, 3.12, depth + 0.12)
      g.fillStyle = '#908578'
      for (let j = 1.64; j < depth; j += 1.64) g.fillRect(garageX - 1.56, j, 3.12, 0.08)
    }
    g.restore()
  }
}
