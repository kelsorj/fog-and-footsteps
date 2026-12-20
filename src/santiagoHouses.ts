import { portalSteps, type Access } from './portalSteps'
import { type Batch, type Building, type Point, Wall, roof } from './geometry'
import {
  type Part, arch, garage, hip, iron, ivory, point, railing, ridge, shrub, slate, panel, volume, windowPane,
} from './houseDetails'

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
const clearAprons = new Set(['-7471,4123.1', '-7471.9,4131.8', '-7472.6,4136.8', '-7471.5,4128.4', '-9309.3,3951.8', '-9309.8,3951.8'])
export function santiagoTree(key: string, x: number, z: number) {
  return (key !== '-30_16' && key !== '-38_15') || !clearAprons.has(x + ',' + z)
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
  // A solid fence closes off the space beside the trellis, short of the
  // next house. The high lattice panel returns along the property line.
  const gap = 6.98
  w.ledge(wood, w.len + gap / 2, y + 0.63, gap, 2.42, 0.13, 0.34)
  parts.push(volume(w, w.len + gap / 2, 0.34, gap, 0.13, y - 0.59, y + 1.84))
  if (near) {
    for (let x = 0; x < gap; x += 0.17) w.ledge(0x502c23, w.len + x, y + 0.63, 0.016, 2.42, 0.04, 0.42)
    for (const u of [w.len - 1.05, w.len - 0.18]) w.ledge(wood, u, y + 1.18, 0.1, 0.79, 0.1, end)
    for (let k = 0; k < 7; k++) {
      w.ledge(ivory, w.len - 0.62, y + 0.94 + k * 0.1, 0.84, 0.042, 0.04, end)
      w.ledge(ivory, w.len - 1 + k * 0.13, y + 1.24, 0.04, 0.6, 0.04, end)
    }
  }
  for (const u of [0.9, 1.9, 3, 4.1]) shrub(w, u, 3.76, u === 4.1 ? 1.57 : 1.3)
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
  garage(w, center, y, 2.52, peach ? 0x89a396 : gray || white ? ivory : 0x8c4942, taupe)
  if (peach) {
    w.ledge(iron, bay / 2, y + 3.45, 1.92, 0.072, 0.057, out + 0.09)
    for (const du of [-0.57, 0.57])
      w.face('flat', 0x394446, center + du - 0.54, y + 1.6, 1.08, 0.23, 0.066)
    for (const sign of [-1, 1]) {
      const x = center - 1.55
      for (const d of [-1, 1])
        w.b.rod(iron, w.pt(x, y + 1.55 + sign * 0.12, 0.06), w.pt(x + d * 0.12, y + 1.55, 0.06), 0.04)
    }
  }
  if (white && near) {
    for (const x of [center - 0.59, center + 0.59]) {
      const peak = w.pt(x, y + 1.77, 0.084)
      for (let j = 0; j <= 6; j++) {
        const t = j * Math.PI / 6
        w.b.rod(iron, peak, w.pt(x + 0.51 * Math.cos(t), y + 1.77 + 0.27 * Math.sin(t), 0.084), 0.045)
      }
    }
  }
  if (gray && near) {
    for (let k = 0; k < 5; k++)
      for (const x of [-0.6, 0.6])
        w.face('flat', 0x4f5353, center + x - 0.54, y + 0.08 + 0.44 * k, 1.08, 0.32, 0.061)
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
  if ((peach || gray) && near) {
    for (let j = 0; j < 4; j++) {
      const u = bay / 2 - 0.78 + 0.39 * j
      w.b.rod(ivory, w.pt(u, y, 0.15), w.pt(u + 0.39, y + 1.05, 0.15), 0.052)
      w.b.rod(ivory, w.pt(u + 0.39, y + 1.05, 0.15), w.pt(u, y + 2.04, 0.15), 0.052)
    }
  }
  if (gable) {
    const tile = taupe ? 0x624238 : 0x625e5f
    ridge(w, 0.06, bay - 0.04, top, top + 1.43, 3.9, tile, color, false, 0.38)
    ridge(w, bay + 0.03, w.len - 0.08, top, top + 0.86, 4.1, tile, color, true)
    w.face('flat', iron, bay / 2 - 0.2, top + 0.28, 0.4, 0.52, 0.4)
    for (let k = 0; k < 6; k++) w.ledge(ivory, bay / 2, top + 0.3 + 0.09 * k, 0.42, 0.04, 0.06, 0.42)
    for (const u of [0.3, 0.56, bay - 0.56, bay - 0.3]) w.ledge(color, u, low - 0.08, 0.12, 0.21, 0.3, 0.13)
    const trim = gray ? ivory : 0x59433a
    w.ledge(trim, bay / 2, top, bay, 0.065, 0.14, 0.38)
    for (const u of [0, bay])
      w.b.rod(trim, w.pt(u, top, 0.42), w.pt(bay / 2, top + 1.44, 0.42), 0.085, 'matte', 'box')
    if (near) {
      for (let x = bay + 0.11; x < w.len; x += 0.19)
        w.b.rod(tile, w.pt(x, top, 0.19), w.pt(x, top + 0.86, -2.05), 0.086)
      if (gray) {
        w.ledge(iron, bay - 0.15, y + 2.35, 0.09, 0.37, 0.34, 0.19)
        w.ledge(ivory, bay - 0.15, y + 2.24, 0.22, 0.22, 0.18, 0.31)
      }
    }
  } else hip(w, w.len, 3.75, top, 0.96, peach ? 0x8e7568 : 0x797470)
  if (peach || gray || taupe) shrub(w, 0.52, 0.88, peach ? 2.08 : 0.86)
  if (gray) shrub(w, 3.65, 0.85, 1.05)
}

const stairLots = new Set(['0148012', '0148991', '0149325', '0146055', '0013892'])
export function santiagoStairs(id: string) {
  return stairLots.has(id)
}

// A landing needs a horizontal surface. A closed outline around the flight
// puts a vertical collision face across the bottom step.
function landing(w: Wall, x: number, v: number, width: number, depth: number, y: number, color: number, path?: Access) {
  w.ledge(color, x, y - 1.6, width, 3.2, depth, v)
  if (path) path.colliders.push(path.walker.box(...w.pt(x, y - 0.1, v), width, 0.2, depth, w.yaw))
}

// The neighboring green and tan houses share a break in the line of
// garages. The flights run in opposite directions after the first landing.
function turningStair(w: Wall, y: number, tan: boolean, paint: number, near: boolean, path?: Access) {
  const sign = tan ? 1 : -1, color = tan ? 0x994b3d : 0xb4aea7
  const start = tan ? -0.44 : w.len + 0.65
  const end = start + sign * 2.88
  const lower = y + 1.32, upper = y + (tan ? 2.45 : 2.65)
  const v = 1.86, half = 0.55
  landing(w, start, v, 1.1, 1.1, lower, color, path)
  landing(w, end, v / 2 + half / 2, 1.1, v + half, upper, paint, path)
  portalSteps(panel(w, start - half, start + half, v + half), lower, 2.07, near, path, [0, 1.1], color)
  const x = end - sign * half
  const flight = new Wall(w.b, ...point(w, x, v - sign * half), ...point(w, x, v + sign * half))
  portalSteps(flight, upper, 1.78, near, path, [tan ? 1.1 : 0], color, lower)
  w.ledge(paint, (start + end) / 2, lower - 1.02, 1.78, 2.03, 1.1, v)
  w.ledge(paint, (start + end) / 2, lower - 0.52, 1.78, 1.1, 0.17, v + half)
  w.face('flat', iron, end - 0.54, upper, 1.08, 2.19, 0.04)
  w.face('flat', 0x584a3e, end - 0.47, upper, 0.94, 2.14, 0.063)
  w.ledge(paint, end, upper + 2.32, 1.33, 0.18, 0.91, 0.38)
  windowPane(w, tan ? 0.84 : 5.65, y + 3.36, tan ? 1.64 : 1.41, 1.57, tan ? 3 : 2, 0, tan ? ivory : iron)
  if (!tan) windowPane(w, start, lower + 0.49, 1.02, 0.69, 2, 0.075, iron)
  for (const u of tan ? [1.66, 2.51] : [3.91]) shrub(w, u, 3.32, 1.16)
  for (let j = 0; j < 12; j++) {
    const t = (j + 0.5) / 12
    const height = (upper - lower) * t + 0.78
    w.ledge(paint, start + sign * (half + 1.78 * t), lower + height / 2 - 0.07, 1.78 / 12, height, 0.16, v + half)
  }
}

function stairHouse(w: Wall, id: string, y: number, top: number, color: number, parts: Part[], near: boolean, path?: Access) {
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
    railing(front, bay / 2, sill, 3.07, 0.79, 0xb5dad9)
    for (let j = 0; j < 3; j++) {
      for (const x of [0.87, 1.78, 2.69])
        front.face('flat', 0x455766, x, y + j * 0.55 + 0.15, 0.77, 0.28, 0.074)
    }
    for (const u of [0.8, 1.7, 2.62, 3.52])
      front.ledge(0xadd5d9, u, y + 1.1, 0.068, 2.2, 0.053, 0.082)
    for (const x of [0.71, bay - 0.71]) front.ledge(slate, x, sill - 0.24, 0.12, 0.38, 0.55, 0.25)
  } else {
    front.ledge(color, bay / 2, top + 0.17, bay, 0.34, 0.36, -0.16)
    front.ledge(cap, bay / 2, top + 0.34, bay + 0.05, 0.12, 0.44, -0.13)
    if (pink) {
      front.ledge(ivory, bay / 2, top + 0.1, bay, 0.12, 0.17, 0.08)
      front.ledge(0x995956, bay / 2, sill + 2.3, 2.86, 0.13, 0.45, 0.18)
    }
  }
  if (!pink && !blue) {
    if (!tan) for (let j = 0; j < 3; j++)
      front.ledge(iron, center, y + 0.59 + j * 0.55, 2.74, 0.055, 0.06, 0.09)
    return turningStair(w, y, tan, color, near, path)
  }
  const stairX = blue ? w.len - 0.89 : w.len + 0.65
  const depth = blue ? 0 : 1.54
  const access = panel(w, stairX - 0.62, stairX + 0.62, depth)
  const floor = y + 2.65
  const stone = pink ? 0xb74c5c : 0x918e87
  landing(access, 0.62, 0.55, 1.24, 1.1, floor, stone, path)
  portalSteps(panel(access, 0, 1.24, 1.1), floor, 3.89, near, path, [0, 1.24], stone)
  access.face('flat', iron, 0, floor, 1.24, 2.29, 0.07)
  access.face('flat', pink ? 0x8a4842 : slate, 0.12, floor, 1, 2.19, 0.095)
  access.ledge(color, 0.62, floor + 2.37, 1.41, 0.2, 0.76, 0.31)
  const span = (blue ? stairX - 0.7 : w.len) - bay
  windowPane(w, bay + span / 2, y + 3.45, blue ? 0.89 : span - 0.35, 1.56, blue ? 1 : 2)
  if (pink) {
    gate(w, bay + 0.6, y, 0.91, false, near)
    for (let k = 0; k < 4; k++)
      front.ledge(ivory, bay / 2, y + 0.08 + k * 0.55, 2.71, 0.053, 0.05, 0.08)
    for (const x of [bay / 2 - 0.46, bay / 2 + 0.46])
      front.ledge(ivory, x, y + 1.15, 0.052, 2.19, 0.043, 0.083)
    front.ledge(ivory, bay / 2, sill + 0.23, 2.41, 0.049, 0.23, 0.14)
  } else {
    for (let k = 0; k < 4; k++)
      front.ledge(0xadd5d9, bay / 2, y + 0.08 + k * 0.55, 2.73, 0.083, 0.055, 0.084)
    for (const u of [0.52, bay - 0.52])
      front.ledge(ivory, u, y + 2.39, 0.13, 0.16, 0.13, 0.09)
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
  if (near) {
    for (let u = 0.08; u < width; u += 0.23) {
      const t = Math.min(1, u / 3.168, (width - u) / 3.168)
      upper.b.rod(0xaaa89d, upper.pt(u, top + 2.93, 0.22), upper.pt(u, top + 2.93 + t * 1.29, 0.22 - t * 2.12), 0.12)
    }
    const grade = w.b.at(...point(w, 0.48, 4.51))
    for (let i = 0; i < 26; i++) {
      const x = Math.cos(i * 2.4), z = Math.sin(i * 2.4)
      const foot = w.pt(0.48 + 0.35 * x, grade, 4.51 + 0.35 * z)
      w.b.triangle('flat', i % 2 ? 0x535638 : 0x757750, foot,
        w.pt(0.48 + x * 1.02, grade + 0.74 + (i % 4) * 0.22, 4.51 + z * 1.02),
        w.pt(0.65 + 0.35 * x, grade + 0.14, 4.64 + 0.35 * z))
    }
  }
  shrub(w, 0.48, 1.06, 1.18)
  shrub(w, 6.94, 1.26, 1)
}

// The corner roof has a higher room set back from both street walls.
// Heights here are elevations from the 2023 lidar, in the game's datum.
function corner(w: Wall, p: Point[], color: number, parts: Part[], near: boolean, path?: Access) {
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
  if (path) path.colliders.push(path.walker.box(...porch.pt(stairX, grade + h - 0.1, 1.14), porch.len + 1.84, 0.2, 2.39, porch.yaw))
  portalSteps(access, grade + h, 4.16, near, path, [], 0x867563)
  for (const u of [0, access.len]) {
    const high = access.pt(u, grade + h + 0.47)
    const low = access.pt(u, grade + 0.48, 4.16)
    w.b.rod(color, high, low, 0.22, 'matte', 'box')
    for (let j = 0; j < 16; j++) {
      const height = h * (1 - j / 16) + 0.54
      access.ledge(color, u, grade + height / 2 - 0.08, 0.21, height, 0.27, j * 0.26 + 0.13)
    }
  }
  for (const x of [-0.87, porch.len + 0.87])
    porch.ledge(color, x, grade + h + 1, 0.22, 2.25, 0.23, 2.07)
  porch.ledge(0xb7ac8e, stairX, grade + h + 2.09, porch.len + 2.3, 0.2, 2.85, 1.37)
  for (let j = 0; j < 18; j++) porch.ledge(0x887f67, j * 0.25 - 0.99, grade + h + 1.95, 0.12, 0.16, 0.22, 2.72)
  const ridgeY = grade + h + 2.46
  porch.ledge(roofColor, stairX, ridgeY, porch.len + 2.18, 0.48, 0.48, 2.2)
  if (near) {
    for (let x = -1; x < porch.len + 1; x += 0.19)
      porch.b.rod(0xb65e40, porch.pt(x, ridgeY - 0.21, 2.52), porch.pt(x, ridgeY + 0.26, 2.16), 0.11)
  }
  for (const x of [-0.18, 0.46, 1.1]) shrub(w, x, 2.67, 2.77)
  for (const x of [u - 1.44, u + 1.44])
    w.ledge(color, x, 84.82, 0.16, 0.33, 4.9, 2.45)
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

export function santiagoHouses(b: Batch, lot: Building, near: boolean, path?: Access) {
  const { id, base } = lot
  const design = fronts.get(id)
  if (!design) return
  const [x, count, edge, color, height] = design
  if (lot.p[0]?.[0] !== x || lot.p.length !== count) return
  // Only the porch projects to the two outer corners at the avenue.
  // The two short returns at the common corner trace the stair landings.
  // Keep the original survey edges as the local frame for the garage bays.
  const p = lot.p.slice()
  if (id === '0013892') p.splice(8, 2)
  if (id === '0149325' || id === '0146055') {
    p[id === '0149325' ? 0 : 4] = [-9281.54, 3948.4]
    p.splice(5, 1)
  }
  const top = base + height
  const parts: Part[] = [{ p, base: base - 2, top }]
  const wall = (i: number) => new Wall(b, ...p[i], ...p[(i + 1) % p.length])
  roof(b, p, top, 0x958b7e)
  for (let i = 0; i < p.length; i++) {
    const side = wall(i)
    side.face('flat', color, 0, base - 2, side.len, height + 2)
    side.ledge(color, side.len / 2, top, side.len, 0.13, 0.14)
  }
  if (id === '0127509') {
    const west = wall(2)
    windowPane(west, 1.77, base + 3.41, 1.52, 1.54, 2)
    if (near) for (let j = base + 0.22; j < top; j += 0.23)
      west.face('flat', 0xcec5bc, 0, j, west.len, 0.018, 0.012)
  }
  const w = new Wall(b, ...lot.p[edge], ...lot.p[(edge + 1) % count])
  const y = b.at(...point(w, w.len / 2, 0.1))
  if (id === '0013892') corner(w, lot.p, color, parts, near, path)
  else if (id === '0150419') thirdStory(w, y, top, color, parts, near)
  else if (id.startsWith('014')) stairHouse(w, id, y, top, color, parts, near, path)
  else twoStory(w, id, y, top, color, parts, near)
  return parts
}

// Use the garage center for the apron and its break in the curb. The corner
// house faces the wider avenue. The garden behind the trellis is fenced off.
export function santiagoDrives(lots: Building[], g?: CanvasRenderingContext2D,
  cut?: (start: Point, end: Point, radius: number) => void) {
  for (const { id, p } of lots) {
    const design = fronts.get(id)
    if (!design || design[0] !== p[0]?.[0] || p.length !== design[1]) continue
    const i = design[2]
    const [x, z] = p[i], [x2, z2] = p[(i + 1) % p.length]
    const width = Math.hypot(x2 - x, z2 - z)
    const garageX = id === '0013892' ? width / 2 : id === '0148012' ? 2.16 :
      id === '0148991' ? 2.08 : id === '0149325' ? 1.755 :
      id === '0146055' ? width - 1.755 : id === '0150419' ? 5.57 : width * 0.77
    const depth = id === '0013892' ? 9.3 : id.startsWith('014') ? 9.85 : 8.2
    if (cut && id !== '0127509') {
      const dx = (x2 - x) / width, dz = (z2 - z) / width
      const at = (v: number): Point => [x + garageX * dx - dz * v, z + garageX * dz + dx * v]
      cut(at(depth - 1), at(depth + 0.5), 1.56)
    }
    if (!g) continue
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
