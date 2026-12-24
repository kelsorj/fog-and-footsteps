// West side of Bradford at Mayflower and just above Bernal Heights Boulevard.
// Each upper room projects over a walkable entry. The October 2023 images
// show a nearly level parapet, even as the street rises towards Mayflower.
import { type Batch, type Building, Wall, cell } from './geometry'
import { bay, hip, ivory, panel, point, railing, shell, shrub, volume, type Part } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const ink = 0x222931,
  marine = 0x28445e,
  blue = 0x7098b6

function light(w: Wall, x: number, y: number, width: number, h: number, trim: number, vertical: boolean, rail: number) {
  const l = x - width / 2
  w.face('flat', trim, l, y, width, h, 0.036)
  w.face(
    'glass',
    0x8da8ba,
    l + 0.076,
    y + 0.075,
    width - 0.152,
    h - 0.15,
    0.052,
    cell(16 + (Math.abs(Math.round(x + y)) % 16)),
  )
  if (vertical) w.face('flat', trim, x - 0.037, y, 0.074, h, 0.07)
  w.face('flat', trim, l, y + rail, width, 0.081, 0.073)
  w.ledge(trim, x, y, width + 0.08, 0.07, 0.16, 0.075)
}

function approach(w: Wall, x: number, span: number, from: number, run: number, color: number) {
  // Follow the crossfall at both edges of the concrete apron.
  const n = Math.ceil(run / 0.64)
  const at = (a: number, j: number) => {
    const d = from + (j * run) / n
    const p = point(w, a, d)
    return w.pt(a, w.b.at(...p) + 0.028, d)
  }
  for (let i = 0; i < n; i++) {
    const l = x - span / 2,
      r = x + span / 2
    w.b.quad('flat', color, at(l, i), at(l, i + 1), at(r, i + 1), at(r, i))
    if (i && i % 3 === 0) w.b.rod(0x897f76, at(l, i), at(r, i), 0.016)
  }
}

function landing(w: Wall, x: number, y: number, width: number, depth: number, paint: number, access?: Access) {
  w.ledge(paint, x, y - 0.125, width, 0.25, depth, depth / 2)
  if (access) access.colliders.push(access.walker.box(...w.pt(x, y - 0.1, depth / 2), width, 0.2, depth, w.yaw))
}

export function bernalNext(b: Batch, item: Building, near: boolean, route?: Access): Part[] | undefined {
  const p = item.p
  const white = item.id === '0150647',
    navy = item.id === '0149917',
    stepped = white || navy
  if (
    p.length !== 6 ||
    !(white
      ? p[0][0] === -899.05 && p[0][1] === 5447.01
      : navy
        ? p[0][0] === -904.1 && p[0][1] === 5469.32
        : item.id === '0136628' && p[0][0] === -906.05 && p[0][1] === 5476.71)
  )
    return
  // The blue front spans one diagonal in the original footprint. Its
  // garage is parallel to the rear wall, about 80 cm behind the bay.
  const w = stepped
    ? new Wall(b, ...p[0], ...p[1])
    : new Wall(b, ...p[0], p[0][0] + p[2][0] - p[3][0], p[0][1] + p[2][1] - p[3][1])
  const parts: Part[] = [],
    access = near ? route : undefined
  const depth = stepped ? 1 : 0.8,
    width = stepped ? 7.65 : 7.54,
    bayWidth = stepped ? w.len : 3.36
  const paint = white ? 0xe3e3df : navy ? 0x303e4d : blue
  const top = white ? 78.48 : navy ? 75.98 : 74.98,
    lower = white ? 75.34 : navy ? 72.94 : 71.77,
    base = item.base - 1
  const caps: Part[] = []
  const f = panel(w, 0, width, -depth)
  shell(b, parts, [point(f, 0, 0), point(f, width, 0), ...p.slice(stepped ? 4 : 2)], base, top, paint)
  const upper = bay(
    w,
    [
      [0, -depth],
      [0, 0],
      [bayWidth, 0],
      [bayWidth, -depth],
    ],
    lower,
    top,
    paint,
    parts,
  )[1]
  const entry = white ? 1.86 : 1.67,
    threshold = white ? 72.99 : navy ? 70.41 : 69.12
  const drive = white ? 5.72 : navy ? 5.63 : 5.48,
    sill = white ? 73.16 : navy ? 70.35 : 69.48,
    doorWidth = white ? 2.74 : 2.91
  const doorL = drive - doorWidth / 2
  if (white) {
    const grooves = (face: Wall, l: number, r: number) => {
      if (!near) return
      for (let y = top - 0.19; y > 72.79; y -= 0.19) {
        if (y >= 76.02 && y <= 77.57) continue
        if (face === upper && y < lower) continue
        face.face('flat', 0x989c9e, l, y, r - l, 0.012, 0.018)
      }
      for (let u = l + 0.21; u < r; u += 0.21) face.face('flat', 0xa2a5a6, u, 76.02, 0.014, 1.55, 0.018)
    }
    grooves(upper, 0, bayWidth)
    grooves(f, bayWidth, width)
    if (near) for (let y = 73.65; y < 75.34; y += 0.19) f.face('flat', 0x989c9e, 0, y, bayWidth, 0.012, 0.018)
    for (const [l, r] of [
      [0, 1.16],
      [2.57, 4.13],
    ]) {
      for (let j = 0; j < 6; j++) {
        const y = 72.5 + j * 0.19,
          span = (r - l) / 3
        for (let i = 0; i < 3; i++)
          f.face(
            'flat',
            [0x93836e, 0xb0a291, 0xc5b5a0, 0x897967][(j * 3 + i) % 4],
            l + i * span,
            y,
            span - 0.016,
            0.179,
            0.026,
          )
      }
    }
    upper.ledge(ivory, bayWidth / 2, top + 0.08, bayWidth + 0.04, 0.19, 0.24, 0.02)
    light(upper, 1.83, 76.03, 1.24, 1.52, ink, false, 0.69)
    light(f, 5.59, 75.96, 1.95, 1.74, ink, false, 0.82)
    f.ledge(0x464343, 2.98, 73.95, 0.42, 0.108, 0.08, 0.077)
    f.ledge(0xe6b883, 2.96, 74.55, 0.16, 0.2, 0.11, 0.115)
    if (near)
      for (const x of [0.57, 3.26]) {
        f.ledge(0x575552, x, 72.57, 1.11, 0.35, 1.91, 1.02)
        shrub(f, x, 1.1, x < 1 ? 1.04 : 1.27)
      }
  } else if (navy) {
    // Low shingle caps span the front two metres. The rear roof stays flat.
    hip(upper, bayWidth, 2.06, top, 0.52, 0x585852)
    hip(panel(f, bayWidth, width, 0), width - bayWidth, 1.31, top, 0.4, 0x585852)
    caps.push(volume(upper, 1.81, -0.81, 1.42, 1.16, top, 76.50), volume(f, 5.61, -0.51, 2, 0.78, top, 76.38))
    light(upper, 1.78, 73.94, 1.83, 1.68, ivory, true, 0.81)
    light(f, 5.77, 73.94, 1.89, 1.59, ivory, true, 0.78)
    for (const x of [0.24, bayWidth - 0.24]) {
      for (let i = 0; i < 6; i++) upper.ledge(ivory, x, lower + 0.29 + i * 0.49, 0.46, 0.44, 0.075, 0.032)
      upper.ledge(ivory, x, lower - 0.16, 0.28, 0.33, 0.63, -0.27)
    }
    upper.ledge(ivory, bayWidth / 2, lower + 0.04, bayWidth, 0.112, 0.153, 0.023)
    upper.ledge(ivory, bayWidth / 2, top - 0.024, bayWidth + 0.14, 0.083, 0.24, 0.078)
    f.ledge(ivory, 5.56, lower + 0.09, 4.1, 0.134, 0.154, 0.036)
    for (const [x, span] of [
      [0.31, 1.07],
      [3.26, 1.44],
    ]) {
      f.ledge(ivory, x, 69.86, span, 0.91, 2.29, 1.14)
      f.ledge(0x584e3f, x, 70.32, span - 0.14, 0.038, 2.1, 1.14)
      if (near) shrub(f, x, 1.05, 1.04)
      parts.push(volume(f, x, 1.14, span, 2.29, 69.38, 70.315))
    }
    f.ledge(0xc3bfaf, 1.67, 71.53, 0.04, 2.09, 0.037, 0.078)
  } else {
    upper.ledge(marine, bayWidth / 2, top - 0.18, bayWidth, 0.082, 0.077, 0.044)
    f.ledge(marine, (width + bayWidth) / 2, top - 0.18, width - bayWidth, 0.082, 0.077, 0.044)
    light(upper, 1.65, 72.63, 1.21, 1.64, marine, true, 0.34)
    light(f, 5.42, 72.39, 2.13, 2.03, marine, false, 0.54)
    f.ledge(marine, 5.42, 72.35, 2.28, 0.124, 0.44, 0.21)
    railing(f, 5.42, 72.34, 2.21, 0.405, marine)
    for (const x of [4.32, 6.52]) {
      f.ledge(marine, x, 72.74, 0.034, 0.83, 0.44, 0.2)
      for (const h of [72.42, 73.16]) f.ledge(marine, x, h, 0.044, 0.048, 0.44, 0.205)
    }
    for (const x of [3.64, 3.76]) f.ledge(0xc1bbaf, x, 69.72, 0.047, 0.72, 0.067, 0.093)
    f.ledge(0x92835e, 3.44, 71.05, 0.34, 0.152, 0.071, 0.085)
  }
  f.face('flat', ink, entry - 0.675, threshold - 0.015, 1.35, 2.24, 0.036)
  f.face('flat', white ? 0x262628 : 0x243349, entry - 0.575, threshold + 0.015, 1.15, 2.113, 0.058)
  f.ledge(0x9e9588, entry + 0.431, threshold + 0.96, 0.053, 0.228, 0.065, 0.087)
  const stone = white ? 0x555557 : navy ? 0x777974 : 0x455f77
  landing(f, entry, threshold, 1.42, 0.82, stone, access)
  const run = white ? 1.03 : navy ? 1.28 : 0.58
  portalSteps(panel(f, entry - 0.71, entry + 0.71, 0.82), threshold, run, near, access, [], stone)
  approach(f, entry, 1.42, 0.82 + run, 3.56, stone)
  // The blue garage has three dark lights and three rows of lighter panels.
  f.face('flat', white ? 0xb9b7b0 : marine, doorL - 0.095, sill - 0.19, doorWidth + 0.19, 2.43, 0.039)
  f.face('flat', white ? 0xe2e1dd : marine, doorL, sill - 0.14, doorWidth, 2.31, 0.056)
  if (navy) {
    f.face('flat', ivory, doorL, sill - 0.11, doorWidth, 2.31, 0.074)
    for (let i = 0; i < 4; i++)
      f.face('flat', ink, doorL + 0.068 + (i * doorWidth) / 4, sill + 1.7, doorWidth / 4 - 0.13, 0.31, 0.09)
    for (let j = 1; j <= 3; j++) f.face('flat', 0xb6b1a4, doorL, sill + 0.54 * j, doorWidth, 0.027, 0.089)
  } else if (white) {
    for (let j = 1; j <= 4; j++) f.face('flat', 0xaaa8a2, doorL, sill + 0.436 * j, doorWidth, 0.018, 0.073)
    f.ledge(ivory, drive, sill + 2.24, doorWidth + 0.29, 0.16, 0.28, 0.117)
  } else
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 4; j++) {
        const x = doorL + 0.061 + (i * doorWidth) / 3,
          y = sill + 0.05 + j * 0.526
        if (j === 3) f.face('glass', 0x799bb4, x, y, doorWidth / 3 - 0.122, 0.384, 0.073, cell(21 + i))
        else f.face('flat', 0x7c9db5, x, y, doorWidth / 3 - 0.122, 0.36, 0.073)
      }
  landing(f, drive, sill, doorWidth, 0.83, 0xb7b1a7, access)
  approach(f, drive, doorWidth + 0.06, 0.81, 4.79, 0xbfb8ad)
  recordProfile(item, [...parts, ...caps])
  return parts
}
