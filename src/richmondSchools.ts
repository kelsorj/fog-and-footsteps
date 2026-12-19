import { type Building, type Point, Wall } from './geometry'
import { point, roundel, shell, shrub, volume, windowPane } from './houseDetails'
import { block, type Site } from './marquee'

const concrete = 0xc7bfb1, pale = 0xe3ded1, metal = 0x5d6266
const brick = 0x9d7564, tile = 0xb45646, stucco = 0xe9d1ad, blue = 0x53849b

// Each barrel runs along the wall's horizontal axis. The lidar cross
// sections give the two eaves and the crown independently for each roof.
function barrel(
  s: Site, w: Wall, l: number, r: number, back: number, front: number,
  base: number, eave: number, high: number, surface: number, face: number,
) {
  const { b } = w
  const step = (front - back) / 16
  const y = (i: number) => high - (high - eave) * ((i - 8) / 8) ** 2
  const rim = surface === tile ? 0x853e32 : metal
  for (let i = 0; i < 16; i++) {
    const v = back + i * step
    const a = w.pt(l, y(i), v), c = w.pt(r, y(i), v)
    const d = w.pt(l, y(i + 1), v + step), e = w.pt(r, y(i + 1), v + step)
    b.quad('flat', surface, a, d, e, c)
    b.quad('flat', face, w.pt(l, base, v), w.pt(l, base, v + step), d, a)
    b.quad('flat', face, w.pt(r, base, v + step), w.pt(r, base, v), c, e)
    b.rod(rim, a, d, 0.19)
    b.rod(rim, c, e, 0.19)
    if (i && s.near && surface !== tile) {
      for (const x of [l - 0.019, r + 0.019])
        b.rod(0xb8b5a8, w.pt(x, eave, v), w.pt(x, y(i), v), 0.058)
    }
    s.parts.push(volume(w, (l + r) / 2, v + step / 2, r - l, step, base, Math.max(y(i), y(i + 1))))
  }
  const rear = new Wall(b, ...point(w, r, back), ...point(w, l, back))
  rear.face('flat', face, 0, base, r - l, eave - base)
  w.face('flat', face, l, base, r - l, eave - base, front)
  for (const v of [back, front]) b.rod(rim, w.pt(l, eave, v), w.pt(r, eave, v), 0.15)
  if (surface !== tile) {
    for (const x of [l - 0.04, r + 0.04])
      b.rod(rim, w.pt(x, eave, back), w.pt(x, eave, front), 0.16)
  }
}

// The gym is in tile -25_0. Its driveway and the curb on 18th are both
// in -25_-1, so the paving pass there cannot look up the gym by footprint.
export function gymDrive(_lots: Building[], visit: (at: Point, curb: Point, width: number) => void) {
  visit([-6122.26, -10.75], [-6091.81, -7.66], 5.66)
}

function gymForecourt({ w, parts, near }: Site) {
  const b = w.b
  // The fence ends short of the north driveway on 18th Avenue.
  const fence = new Wall(b, ...point(w, 71, -4), ...point(w, 71, -29.3))
  const color = 0x343731
  for (let i = 0; i <= 5; i++) {
    const x = i * fence.len / 5
    const y = b.at(...point(fence, x, 0))
    fence.ledge(concrete, x, y + 0.86, 0.48, 1.96, 0.48)
    fence.ledge(metal, x, y + 1.87, 0.53, 0.12, 0.53)
    if (i === 5) break
    const end = x + fence.len / 5
    const h = b.at(...point(fence, end, 0))
    for (const dh of [0.18, 1.49])
      b.rod(color, fence.pt(x, y + dh), fence.pt(end, h + dh), 0.07)
    const bars = near ? 31 : 13
    for (let k = 1; k < bars; k++)
      b.post(color, ...fence.pt(x + k * (end - x) / bars, y + (h - y) * k / bars + 0.11), 1.56, 0.047)
    parts.push(volume(fence, (x + end) / 2, 0, end - x, 0.28, Math.min(y, h), Math.max(y, h) + 1.89))
  }
  for (let u = 55; u < 71; u += 1.16) shrub(w, u, -36.24, 1.13)
}

export function gymnasium(s: Site) {
  const { lot, w, parts, near } = s
  const p = lot.p
  shell(w.b, parts, p, 40.9, 48.64, concrete, 0xb0aea6)
  for (const [i, a] of p.entries()) {
    const side = new Wall(w.b, ...a, ...p[(i + 1) % p.length])
    const y = w.b.at(...a)
    side.face('flat', brick, 0, 41.6, side.len, y + 1.27 - 41.6, 0.018)
    side.ledge(pale, side.len / 2, 48.57, side.len, 0.18, 0.26)
    if ([4, 8, 12].includes(i)) {
      windowPane(side, side.len / 2, y + 1.38, 1.38, 1.26, 2, 0.04, concrete)
    } else if (i === 0 || i === 25) {
      side.face('flat', 0x343538, 0.75, y - 0.21, 1.04, 2.59, 0.034)
    }
    if (i === 25) {
      windowPane(side, 14.2, 42.77, 7.7, 3.71, 12, 0.052, metal)
      side.ledge(metal, 14.2, 46.62, 8.18, 0.21, 1.47, 0.67)
    }
  }
  barrel(s, w, 3.23, 30.66, -33.45, -0.14, 48.61, 50.96, 54.47, 0x898b89, pale)
  barrel(s, w, 36.2, 48.09, -33.1, -9.63, 48.61, 49.15, 52.06, 0x919493, pale)
  gymForecourt(s)
  // Three rows of lights sit on the curve, with the highest on its crown.
  for (const v of [-25.92, -16.8, -7.68]) {
    const top = Math.abs(v + 16.8) < 1 ? 55.4 : 54.35
    for (let i = 0; i < 6; i++) {
      const u = 5.54 + 3.99 * i
      block(s, u - 1.25, u + 1.25, v - 0.91, v + 0.91, top - 1.42, top, 0xd9e1e0)
      if (near) w.ledge(0xe0e4de, u, top, 2.72, 0.06, 2.03, v)
    }
  }
}

function yard(s: Site) {
  const { w, parts, near } = s
  const wall = new Wall(w.b, ...point(w, -14.9, -1.61), ...point(w, -5.5, -1.61))
  wall.ledge(concrete, 4.7, 59.83, 9.4, 2.29, 0.26)
  parts.push(volume(wall, 4.7, 0, 9.4, 0.26, 58.68, 60.98))
  for (const u of [0.14, 4.7, 9.26]) wall.ledge(0xb6aa94, u, 59.97, 0.33, 2.38, 0.4)
  wall.ledge(0xaaa28f, 4.7, 61.01, 9.4, 0.13, 0.36)
  for (const x of [-13.8, -12.8, -11.8, -8.2, -7.2, 1.1, 2.1, 7.3, 8.3, 12.9])
    shrub(w, x, x < 0 ? -0.51 : 0.81, 0.62)
  for (const u of [-2.78, 16.27]) {
    const v = u < 0 ? -1.5 : -0.13
    const span = 5.36
    const height = (t: number) => 60.97 + 1.27 * Math.sin(Math.PI * t)
    const bars = near ? 25 : 9
    for (let j = 0; j <= bars; j++) {
      const t = j / bars
      const x = u + (t - 0.5) * span
      const a = w.pt(x, height(t), v)
      if (j < bars) w.b.rod(blue, a, w.pt(x + span / bars, height(t + 1 / bars), v), 0.09)
      w.b.rod(blue, a, w.pt(x + Math.min(j, bars - j) * 0.08 * (j < bars / 2 ? -1 : 1), 59.09, v), 0.059)
    }
    for (const x of [u - span / 2, u, u + span / 2])
      w.ledge(blue, x, 60.51, 0.12, x === u ? 3.38 : 2.01, 0.12, v)
    w.ledge(blue, u, 59.14, span, 0.1, 0.13, v)
    parts.push(volume(w, u, v, span, 0.14, 58.99, 62.24))
  }
}

export function school(s: Site) {
  const { w, parts, lot } = s
  const p = lot.p
  // The southwest play yard is behind a low wall, open to the sky.
  const base = [...p.slice(0, 15), point(w, -15, -11), point(w, -5.4, -11), ...p.slice(17)]
  shell(w.b, parts, base, 56.5, 63.16, stucco, 0xbcb1a4)
  block(s, -6.87, 5.94, -32.5, -4.31, 62.98, 67.12, stucco)
  block(s, -6.88, 12.55, -72.43, -45, 62.98, 67.36, stucco)
  block(s, -6.88, 5.83, -72.43, -45, 67.33, 71.18, stucco)
  block(s, 5.83, 12.55, -72.43, -63, 67.33, 71.18, stucco)
  block(s, 0, 4.43, -5, -0.15, 63.13, 66.82, stucco)
  barrel(s, w, -10.1, 12.66, -44.98, -32.73, 63.08, 72.32, 73.6, tile, stucco)
  const north = new Wall(w.b, ...p[28], ...point(w, 21.5, -88.6))
  barrel(s, north, 0, 27.1, 0, 16.16, 63.08, 67.73, 68.99, tile, stucco)
  for (const [i, n] of [[0, 4], [3, 2], [20, 5], [26, 2], [32, 4]]) {
    const side = new Wall(w.b, ...p[i], ...p[i + 1])
    for (let j = 0; j < n; j++)
      windowPane(side, side.len * (j + 0.5) / n, 60.37, 2.7, 1.51, 3)
  }
  for (const u of [-4.83, -1.42, 2.15]) windowPane(w, u, 63.78, 2.52, 1.59, 3, -4.31)
  for (const u of [1.45, 9.5, 12.05]) roundel(w, u, 60.68, 0.17, 12, 0.028)
  w.ledge(stucco, 7.06, 62.1, 13.26, 0.14, 0.24, 0.02)
  w.b.rod(blue, w.pt(4.81, 63.47, 0.08), w.pt(13.74, 63.47, 0.08), 0.24)
  for (const u of [5.15, 9.2, 13.35]) w.ledge(blue, u, 63.29, 0.09, 0.34, 0.11)
  w.ledge(tile, -9.09, 62.68, 11.41, 0.24, 4.53, -8.92)
  parts.push(volume(w, -9.09, -8.92, 11.41, 4.53, 62.56, 62.8))
  for (const u of [-14.55, -10.66, -6.81]) w.ledge(stucco, u, 60.73, 0.26, 3.94, 0.28, -6.86)
  yard(s)
}
