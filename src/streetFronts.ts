import { Wall, type Batch, type Building, type V } from './geometry'
import {
  ivory,
  iron,
  slate,
  railing,
  panel,
  point,
  ridge,
  shell,
  volume,
  shrub,
  type Part,
} from './houseDetails'
import { recordProfile } from './surveyLevels'

// Dimensions in the planes of the original footprints. Camera locations
// drift along the street, so use the recesses in the laser returns for u.
function shutter(w: Wall, u: number, y: number, span: number, height: number, near: boolean) {
  const left = u - span / 2
  w.face('flat', 0x3e3432, left - 0.1, y - 0.28, span + 0.2, height + 0.36, 0.025)
  w.face('flat', 0xa8adb0, left, y - 0.26, span, height + 0.2, 0.04)
  for (const edge of [left - 0.025, left + span + 0.025])
    w.ledge(0x67413a, edge, y + height / 2, 0.05, height, 0.12, 0.07)
  w.ledge(iron, u, y + height, span + 0.18, 0.11, 0.24, 0.09)
  if (!near) return
  for (let h = 0.07; h < height - 0.1; h += 0.115) {
    w.face('flat', 0x61696e, left, y + h, span, 0.027, 0.055)
    w.face('flat', 0xd5d6d6, left, y + h + 0.027, span, 0.018, 0.055)
  }
}

function carroll(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const { p } = lot
  const w = new Wall(b, ...p[2], ...p[3])
  const zinc = 0xa9bea8,
    cap = 0xb8b7b2
  // The right pitch continues across the inset side wing. Keep its
  // notches at both ends. The ridge is 17.7 m from the west jamb.
  const h = [11.12, 11.12, 11.12, 11.17, 11.17, 10.35, 10.25, 11.17]
  const cornice: V[] = p.map(([x, z], i) => [x, h[i], z])
  const base = lot.base - 0.7
  const peak = w.pt(17.7, 12.52),
    rear = w.pt(17.7, 12.52, -29.85)
  const [a, c, d, e, f, g, j, k] = cornice
  for (let i = 0; i < p.length; i++) {
    const one = cornice[i],
      two = cornice[(i + 1) % p.length]
    b.quad('flat', zinc, [one[0], base, one[2]], [two[0], base, two[2]], two, one)
  }
  b.triangle('flat', zinc, d, e, peak)
  b.triangle('flat', zinc, a, c, rear)
  b.quad('flat', cap, d, peak, rear, c)
  b.quad('flat', cap, peak, e, a, rear)
  b.quad('flat', cap, f, g, j, k)
  for (const end of [d, e]) b.rod(0x746957, end, peak, 0.115)
  b.rod(0xb1b2af, peak, rear, 0.16)
  parts.push({ p, base, top: 10.25 }, { p: [p[0], p[1], p[2], p[3]], base: 10.25, top: 11.12 })
  // Approximate the inclined roof for the overhead camera.
  for (let i = 1; i <= 6; i++)
    parts.push(volume(w, 16.75 + i * 0.12, -14.85, 33.48 - i * 4.8, 29.7, 11.12, 11.12 + (i * 1.4) / 6))
  if (near) {
    for (let u = 0.15; u < w.len; u += 0.3) {
      const high = 12.46 - Math.abs(u - 17.7) * (u < 17.7 ? 0.079 : 0.086)
      w.face('flat', 0x86987f, u, base, 0.025, high - base, 0.012)
    }
    const wing = new Wall(b, ...p[4], ...p[5])
    for (let u = 0.15; u < wing.len; u += 0.3)
      wing.face('flat', 0x86987f, u, base, 0.025, 11.11 - 0.1 * u - base, 0.012)
  }
  for (const center of [15.22, 20.67]) shutter(w, center, 4.9, 3.73, 4.53, near)
  shutter(w, 30.8, 4.82, 3.81, 3.19, near)
  w.ledge(0x858c88, 30.8, 8.14, 4.27, 0.22, 0.48, 0.18)
  for (const u of [10.07, 25.98]) {
    const y = b.at(...point(w, u, 0))
    w.face('flat', iron, u - 0.52, y - 0.28, 1.04, 2.47, 0.029)
    w.face('flat', 0x9e3228, u - 0.45, y - 0.25, 0.9, 2.38, 0.05)
    if (near) {
      w.ledge(iron, u - 0.34, y + 1, 0.14, 0.05, 0.08, 0.1)
      for (let side = 0; side < 4; side++) {
        const vertex = (i: number) =>
          w.pt(u + 0.16 * Math.cos((i * Math.PI) / 2), y + 1.4 + 0.16 * Math.sin((i * Math.PI) / 2), 0.065)
        b.triangle(
          'flat',
          [0xf4e3a3, 0xc5cfdf, ivory, 0xd45443][side],
          w.pt(u, y + 1.4, 0.065),
          vertex(side),
          vertex(side + 1),
        )
      }
    }
  }
  for (const u of [7.98, 17.95, 28.25]) {
    w.ledge(iron, u, 9.24, 0.47, 0.31, 0.25, 0.12)
    w.ledge(0xccbc99, u, 9.17, 0.42, 0.14, 0.13, 0.23)
  }
  w.face('flat', ivory, 17.08, 10.34, 1.76, 0.91, 0.034)
  w.face('flat', 0xae3c31, 17.08, 10.62, 1.76, 0.13, 0.054)
  return recordProfile(lot, parts)
}

// A broad central pane between two narrower sashes. The upper sash
// divisions stop at the center light on the green house.
function sash(w: Wall, u: number, y: number, width: number, h: number, frame: number, grid = false) {
  const x = u - width / 2
  w.face('flat', frame, x, y, width, h, 0.034)
  w.face('flat', slate, x + 0.066, y + 0.07, width - 0.132, h - 0.14, 0.05)
  w.face('flat', 0x647380, x + 0.066, y + h * 0.68, width - 0.132, h * 0.32 - 0.07, 0.056)
  if (frame === 0x852738 || frame === ivory || frame === 0xc6dbcb) {
    // Pale curtains behind the glass, leaving the lights at the sides exposed.
    const step = width / 22
    for (let k = 6; k < 16; k++)
      w.face('flat', k % 2 ? 0x9a9fa4 : 0x899399, x + step * k, y + 0.08, step, h - 0.16, 0.061)
  }
  const count = grid ? 6 : 4
  for (let i = 1; i < count; i++) {
    if (i === 2 && !grid) continue
    w.face('flat', frame, x + (width * i) / count - 0.021, y, 0.042, h, 0.073)
  }
  for (const side of [x, x + width * 0.75]) {
    w.face('flat', frame, side, y + h * 0.57, width * 0.25, 0.046, 0.07)
  }
  if (grid) for (const r of [0.32, 0.66]) w.face('flat', frame, x, y + h * r, width, 0.035, 0.078)
  w.ledge(frame, u, y, width + 0.12, 0.075, 0.17, 0.065)
}

function crossStair(
  w: Wall,
  start: number,
  end: number,
  y: number,
  out: number,
  paint: number,
  parts: Part[],
  near: boolean,
) {
  const n = 15,
    rise = 2.63
  for (let i = 0; i < n; i++) {
    const height = ((n - i) * rise) / n,
      width = (end - start) / n
    w.ledge(
      0x948e88,
      start + width * (i + 0.5),
      y + height / 2 - 0.18,
      width,
      height + 0.36,
      1.17,
      out - 0.59,
    )
  }
  const crest = w.pt(start, y + rise + 0.82, out),
    toe = w.pt(end, y + 0.82, out)
  w.b.quad('flat', paint, w.pt(start, y - 0.42, out), w.pt(end, y - 0.42, out), toe, crest)
  w.b.rod(paint, crest, toe, 0.137, 'matte', 'box')
  if (near) w.b.rod(iron, w.pt(start, y + rise + 0.96, out - 1.06), w.pt(end, y + 0.96, out - 1.06), 0.046)
  parts.push(volume(w, (start + end) / 2, out - 0.59, end - start, 1.18, y - 0.42, y + rise))
}

function carriage(
  w: Wall,
  center: number,
  y: number,
  width: number,
  color: number,
  glass: 'diamond' | 'square' | 'strip',
  near: boolean,
) {
  const l = center - width / 2
  w.face('flat', iron, l - 0.08, y - 0.4, width + 0.16, 2.73, 0.028)
  w.face('flat', color, l, y - 0.38, width, 2.6, 0.047)
  if (!near) return
  for (let row = 0; row < 4; row++) {
    const top = row === 3
    if (top && glass === 'diamond') {
      for (const side of [-0.27, 0.27]) {
        const u = center + side
        const pt = (i: number) =>
          w.pt(u + 0.19 * Math.cos((i * Math.PI) / 2), y + 1.89 + 0.19 * Math.sin((i * Math.PI) / 2), 0.078)
        for (let i = 0; i < 4; i++) {
          w.b.triangle('flat', slate, w.pt(u, y + 1.89, 0.078), pt(i), pt(i + 1))
          w.b.rod(ivory, pt(i), pt(i + 1), 0.024)
        }
      }
    } else {
      const n = top && glass === 'square' ? 4 : 2
      for (let j = 0; j < n; j++) {
        const left = l + (j * width) / n + 0.044,
          base = y + 0.056 + row * 0.55
        w.face('flat', top ? slate : color, left, base, width / n - 0.088, 0.435, 0.067, undefined, 0.69)
        if (top && glass === 'square') {
          w.face('flat', color, left, base + 0.215, width / n - 0.088, 0.031, 0.074)
          w.face('flat', color, left + width / n / 2 - 0.06, base, 0.031, 0.435, 0.074)
        }
      }
    }
  }
}

function avenue(b: Batch, lot: Building, near: boolean) {
  const green = lot.id === '0113108',
    tan = lot.id === '0140408'
  const parts: Part[] = []
  const p = lot.p,
    i = green ? 6 : 0
  const w = new Wall(b, ...p[i], ...p[i + 1])
  const width = green ? 7.63 : tan ? 6.7 : 7.55,
    split = w.len
  const floor = b.at(...point(w, 1, 0))
  const stucco = green ? 0xa4bca9 : tan ? 0xcebdad : 0xc0bfe4
  const trim = green ? ivory : tan ? 0x734c4a : 0x292939
  const front = tan ? -2.38 : -2.72
  const bayFace = panel(w, 0, split, -1.25),
    upper = panel(w, 0, width, front)
  const rear = green ? p.slice(0, 6) : p.slice(4)
  const eave = tan ? 32.18 : 33.01
  shell(
    b,
    parts,
    [point(upper, 0, 0), point(upper, width, 0), ...rear],
    lot.base - 1.2,
    eave,
    stucco,
    tan ? 0x918d89 : 0xb7b5b5,
  )
  const bayHeight = green ? 29.26 : 28.96
  shell(
    b,
    parts,
    [point(bayFace, 0, 0), point(bayFace, split, 0), point(upper, split, 0), point(upper, 0, 0)],
    floor - 0.6,
    bayHeight,
    stucco,
  )
  if (green) {
    bayFace.ledge(ivory, split / 2, bayHeight, split + 0.17, 0.14, 0.27, 0.058)
    upper.ledge(stucco, width / 2, 33.38, width, 0.76, 0.34, -0.15)
    upper.ledge(0xe2e2d6, width / 2, 33.79, width + 0.09, 0.11, 0.43, -0.11)
    sash(upper, 3.76, 30.08, 4.2, 1.52, ivory)
  } else {
    parts.push(volume(bayFace, split / 2, -0.53, split * 0.44, 1.08, bayHeight, 29.66))
    ridge(bayFace, 0, split, bayHeight, 29.66, -1.25 - front, 0x57505a, stucco, false)
    if (tan) {
      ridge(upper, 0, width, eave, 34.49, 5.6, 0x60616b, stucco, false, 0.38)
      sash(upper, width / 2, 30.1, 3.41, 1.48, trim, true)
      for (const u of [0.35, width - 0.35])
        b.rod(ivory, upper.pt(u, eave - 0.69), upper.pt(u, eave + 0.08, 0.39), 0.104)
      parts.push(volume(upper, width / 2, -2.8, 2, 5.6, eave, 34.49))
    } else {
      for (let j = 0; j < 3; j++) {
        const span = width - 1.97 * j
        upper.ledge(stucco, width / 2, 33.04 + j * 0.22, span, 0.31, 0.37, -0.13)
        upper.ledge(0x84446d, width / 2, 33.06 + j * 0.22, span, 0.083, 0.12, 0.099)
        upper.ledge(trim, width / 2, 33.15 + j * 0.22, span, 0.114, 0.23, 0.083)
      }
      for (const u of [2, 5.52]) sash(upper, u, 30.12, 2.55, 1.51, trim)
    }
  }
  if (!tan) parts.push(volume(upper, width / 2, -0.15, width, 0.36, eave, green ? 33.83 : 33.65))
  carriage(
    bayFace,
    split / 2,
    floor,
    split - 0.87,
    green ? ivory : tan ? 0xb5897d : 0x34333b,
    green ? 'square' : tan ? 'strip' : 'diamond',
    near,
  )
  sash(bayFace, split / 2, 26.69, split - 0.72, 1.54, green ? 0xc6dbcb : tan ? ivory : trim, tan)
  if (near) {
    const flank = new Wall(b, ...point(bayFace, split, 0), ...point(upper, split, 0))
    sash(flank, flank.len / 2, 26.72, flank.len - 0.23, 1.48, tan ? ivory : trim, true)
  }
  const door = width - 0.68
  if (!tan) {
    upper.face('flat', trim, door - 0.52, floor - 0.37, 1.04, 2.58, 0.024)
    upper.face('flat', green ? 0xd5d8d2 : 0x27232c, door - 0.44, floor - 0.31, 0.88, 2.39, 0.042)
    upper.ledge(0xc5b9a3, door + 0.29, floor + 0.91, 0.09, 0.09, 0.06, 0.071)
  }
  if (tan) {
    const stairs = panel(w, width - 1.84, width - 0.07, front)
    for (let n = 0; n < 14; n++) {
      const high = 2.61 - n * 0.186
      stairs.ledge(0x984936, 0.88, floor + high / 2 - 0.16, 1.73, high + 0.32, 0.248, n * 0.248 + 0.124)
    }
    for (const u of [0, 1.75]) {
      const high = stairs.pt(u, floor + 3.4),
        low = stairs.pt(u, floor + 0.95, 3.48)
      const a = stairs.pt(u, floor - 0.33),
        d = stairs.pt(u, floor - 0.33, 3.48)
      b.quad('flat', stucco, a, d, low, high)
      b.quad('flat', stucco, d, a, high, low)
      b.rod(ivory, high, low, 0.105)
      stairs.ledge(stucco, u, floor + 0.32, 0.15, 1.24, 0.15, 3.45)
    }
    stairs.ledge(0x482f26, 1.48, floor + 2.82, 0.34, 0.14, 0.17, 0.15)
    stairs.ledge(0x716055, 1.48, floor + 3.06, 0.064, 0.47, 0.05, 0.15)
    parts.push(volume(stairs, 0.87, 1.74, 1.76, 3.48, floor - 0.4, floor + 2.61))
    sash(upper, split + 1.67, 26.88, 2.95, 1.48, trim, true)
  } else {
    crossStair(w, split, width - 1.19, floor, -1.25, stucco, parts, near)
    sash(upper, (split + width) / 2, 26.92, width - split - 0.7, 1.39, trim)
    if (near && !green) for (const u of [4.08, 5.19, 6.04]) shrub(w, u, 0.68, 1.16)
  }
  return recordProfile(lot, parts)
}

// The two gables almost twenty metres apart resolve an along-street
// offset in the September camera sequence. The two blue projections
// sit between the peaks, with stairs at opposite ends of the pair.
const row = [
  // id, original corner, vertices, rear left, west and east limits, roof, finish
  ['0126181', -5095.76, 4, 2, -15.45, -7.61, 106.93, 0xb6c599],
  ['0124772', -5099.64, 4, 1, -7.61, 0, 106.83, 0x3e85af],
  ['0130235', -5084.75, 8, 2, 0, 7.5, 106.22, 0x82abda],
  ['0127900', -5088.75, 8, 1, 7.5, 15.1, 105.93, 0xc1b497],
  ['0129679', -5073.94, 7, 2, 15.1, 22.8, 105.74, 0xefe6cf],
] as const

function sanJose(b: Batch, lot: Building, near: boolean, index: number) {
  const parts: Part[] = []
  const [, , , rearLeft, left, right, top, paint] = row[index]
  const axis = new Wall(b, -5090.14, 7911.9, -5086.9, 7908.51)
  const ground = panel(axis, left, right, 0.022 * left)
  const y = b.at(...point(ground, ground.len / 2, 0.3))
  const p = lot.p
  shell(
    b,
    parts,
    [point(ground, 0, 0), point(ground, ground.len, 0), p[rearLeft - 1], p[rearLeft]],
    lot.base - 1,
    top,
    paint,
    0x9b9b9b,
  )
  const stairsLeft = index < 2
  const start = stairsLeft ? ground.len - 5.14 : 0.02
  const end = stairsLeft ? ground.len : 5.12
  const u = (start + end) / 2
  const peak = index === 0 || index === 3
  const high = peak ? top - 0.64 : top + 0.12
  const color = [0xb5bc92, 0x9a2133, 0x953938, 0xac9c77, 0xecd4bd][index]
  const w = panel(ground, start, end, 1.17)
  const bay = volume(ground, u, 0.585, end - start, 1.17, y + 2.66, high)
  shell(b, parts, bay.p, bay.base, bay.top, paint, 0x989b9e)
  // The underside of the cantilever is visible walking up to the door.
  b.quad(
    'flat',
    paint,
    ground.pt(start, bay.base),
    ground.pt(end, bay.base),
    w.pt(w.len, bay.base),
    w.pt(0, bay.base),
  )
  const frame = index === 1 ? 0x852738 : index === 4 ? 0xe0a790 : ivory
  if (peak) {
    const apex = index === 0 ? 107.68 : 106.91
    ridge(w, 0, w.len, high, apex, 3.35, 0x765449, paint, false, 0.13)
    w.ledge(0x6f685b, w.len / 2, high, w.len + 0.13, 0.1, 0.25, 0.09)
    const center = w.len / 2
    w.face('flat', frame, center - 0.21, high + 0.22, 0.42, 0.42, 0.16)
    for (let i = 0; i < 4; i++)
      w.face('flat', iron, center - 0.155, high + 0.26 + 0.085 * i, 0.31, 0.045, 0.18)
    parts.push(volume(w, center, -1.52, 1.4, 3.1, high, apex))
  } else w.ledge(frame, w.len / 2, high, w.len + 0.07, 0.087, 0.17, 0.035)
  if (near && index !== 4) {
    for (let v = y + 2.87; v < high - 0.09; v += 0.21)
      w.face('flat', paint, 0, v, w.len, 0.021, 0.014, undefined, 0.53)
  }
  const slider = stairsLeft ? 3.05 : 2.02
  sash(w, slider, y + 3.49, 2.65, 1.57, frame)
  if (index === 4) railing(w, slider, y + 3.36, 2.75, 0.29)
  const gx = start + slider
  carriage(ground, gx, y, 2.54, color, 'strip', near)
  if (index !== 2 && index !== 0) {
    const door = stairsLeft ? start + 0.84 : 4.23
    ground.face('flat', iron, door - 0.52, y - 0.25, 1.04, 2.42, 0.038)
    ground.face(
      'flat',
      index === 1 ? color : index === 4 ? 0xa14f3a : paint,
      door - 0.45,
      y - 0.24,
      0.9,
      2.33,
      0.055,
    )
    ground.ledge(0xd6b878, door + 0.34, y + 0.9, 0.12, 0.046, 0.084, 0.1)
  }
  const sx = stairsLeft ? 0.81 : ground.len - 0.8
  const stairs = index === 3 ? 0xd5c4a9 : paint
  ground.face('flat', slate, sx - 0.57, y + 2.49, 1.14, 2.19, 0.038)
  if (near) {
    ground.face('flat', index === 1 ? color : paint, sx - 0.47, y + 2.54, 0.94, 2.07, 0.049)
    ground.face('flat', slate, sx - 0.38, y + 3.34, 0.76, 1.12, 0.064)
    for (let j = -2; j <= 2; j++)
      ground.face('flat', ivory, sx + j * 0.15 - 0.012, y + 3.34, 0.024, 1.12, 0.078)
    ground.ledge(iron, sx + 0.32, y + 3.26, 0.14, 0.042, 0.066, 0.093)
    for (let j = 0; j <= 3; j++) ground.face('flat', color, gx - 1.27, y + j * 0.55, 2.54, 0.043, 0.086)
    for (const u of [gx - 1.27, gx, gx + 1.27]) ground.face('flat', ivory, u - 0.022, y, 0.044, 2.22, 0.079)
    if (index === 0)
      for (const u of [gx - 1.011, gx + 1.011])
        for (let j = 0; j < 4; j++)
          ground.face('flat', iron, u - 0.133, y + 0.11 + j * 0.049, 0.266, 0.02, 0.083)
  }
  for (let i = 0; i < 14; i++) {
    const rise = 2.48 * (1 - i / 14)
    ground.ledge(0xa9a49a, sx, y + rise / 2 - 0.12, 1.34, rise + 0.24, 0.225, i * 0.225 + 0.1125)
  }
  for (const side of [-0.72, 0.72]) {
    const a = ground.pt(sx + side, y + 3.27)
    const d = ground.pt(sx + side, y + 0.94, 3.15)
    const l = ground.pt(sx + side, y - 0.4)
    const r = ground.pt(sx + side, y - 0.4, 3.15)
    b.quad('flat', stairs, l, r, d, a)
    b.quad('flat', stairs, r, l, a, d)
    b.rod(stairs, a, d, 0.14, 'matte', 'box')
  }
  parts.push(volume(ground, sx, 1.57, 1.56, 3.15, y - 0.45, y + 2.48))
  if (near && index === 3) {
    shrub(ground, 0.43, 1.45, 1.86)
    shrub(ground, 4.88, 1.08, 1.46)
  }
  return recordProfile(lot, parts)
}

export function streetFronts(b: Batch, lot: Building, near: boolean): Part[] | undefined {
  const { id, p } = lot
  if (id === '0002322' && p.length === 8 && p[0][0] === 442.27) return carroll(b, lot, near)
  if (
    (id === '0113108' && p.length === 10 && p[0][0] === -8515.19) ||
    (id === '0112977' && p.length === 12 && p[0][0] === -8526.49) ||
    (id === '0140408' && p.length === 10 && p[0][0] === -8527.3)
  )
    return avenue(b, lot, near)
  if (id >= '0124772' && id <= '0130235') {
    const index = row.findIndex(([key, x, len]) => key === id && p.length === len && p[0][0] === x)
    if (index !== -1) return sanJose(b, lot, near, index)
  }
}
