// Fourth Street, USGS CA_SanFrancisco_1_B23. The wings recede diagonally
// in plan above the fourth rail, exposing a pair of triangular terraces.
import { Wall, white, type Batch, type Point } from './geometry'
import { campusPoint as uv } from './koretQuad'
import { lettering, top } from './waterfrontGeometry'

export const weillId = 'osm-976652370'
const soffit = 12.17,
  terrace = 27.35,
  deck = 33.02
const pillars = [20.6, 28.35, 36.1, 43.85, 66.85, 74.6, 82.35, 90.1].map((v) => uv(160.1, v))

// Retain the mapped east service notch in each ring.
function tiers(p: Point[]) {
  const back = p.slice(1, 7)
  const podium = [
    uv(163.5, 18.11),
    ...back,
    uv(163.5, 92.78),
    uv(163.5, 64.04),
    uv(164.75, 64.04),
    uv(164.75, 46.72),
    uv(163.5, 46.72),
  ]
  const middle = [
    uv(156.09, 18.11),
    ...back,
    uv(156.09, 92.78),
    uv(156.09, 64.04),
    uv(164.75, 64.04),
    uv(164.75, 46.72),
    uv(156.09, 46.72),
  ]
  const upper = [
    uv(156.12, 18.11),
    ...back,
    uv(156.12, 92.78),
    uv(174.3, 64.04),
    uv(178.7, 64.04),
    uv(178.7, 46.72),
    uv(174.3, 46.72),
  ]
  return { podium, middle, upper }
}
export function weillSolids(p: Point[], base: number, roof: number) {
  const { podium, middle, upper } = tiers(p)
  return [
    { p: podium, base, top: soffit },
    { p: middle, base: soffit, top: terrace },
    { p: upper, base: terrace, top: roof },
    ...pillars.map(([x, z]) => ({
      p: [
        [x - 0.26, z - 0.26],
        [x + 0.26, z - 0.26],
        [x + 0.26, z + 0.26],
        [x - 0.26, z + 0.26],
      ] as Point[],
      base,
      top: soffit,
    })),
  ]
}

export function weillBuilding(b: Batch, p: Point[], ground: number, roof: number) {
  const { podium, middle, upper } = tiers(p)
  const pale = 0xeeeae6,
    silver = 0xb4c0c1,
    dark = 0x284651
  for (const [x, z] of pillars) b.post(silver, x, ground - 0.4, z, soffit - ground + 0.4, 0.54)
  function skin(ring: Point[], low: number, high: number, rails: number[]) {
    for (let i = 0; i < ring.length; i++) {
      const w = new Wall(b, ...ring[(i + 1) % ring.length], ...ring[i])
      const wing = i === 7 || i === 11,
        screen = wing && low >= soffit
      const n = Math.ceil(w.len / 1.5),
        height = high - low
      w.face('flat', low < soffit ? dark : screen ? 0x748c99 : 0x466675, 0, low, w.len, height)
      for (const y of rails) {
        w.face('flat', 0x91a7b0, 0, y - 0.95, w.len, 0.88, 0.018)
        w.face('flat', i === 9 ? silver : pale, 0, y - 0.07, w.len, screen ? 0.16 : 0.3, 0.042)
      }
      for (let j = 0; j <= n; j++) {
        w.face('flat', silver, (j * w.len) / n - 0.043, low, 0.086, height, 0.067)
      }
      if (screen) {
        const count = Math.ceil(w.len / 0.59)
        for (let j = 0; j < count; j++)
          w.ledge(pale, ((j + 0.5) * w.len) / count, (low + high) / 2, 0.12, height, 0.52, 0.36)
        for (const y of rails) w.ledge(pale, w.len / 2, y, w.len, 0.16, 0.64, 0.34)
      } else if ((i === 0 || i === 6) && low >= soffit) {
        // A pale end panel with three deeply framed openings.
        const span = w.len / 3
        w.face('flat', pale, 0, low, w.len, 1.2, 0.132)
        for (let j = 0; j <= 3; j++)
          w.face('flat', pale, Math.max(0, j * span - 3), low, j === 0 || j === 3 ? 3 : 6, height, 0.13)
        w.face('flat', pale, 0, high - 1.5, w.len, 1.5, 0.14)
      }
      w.ledge(pale, w.len / 2, high - 0.13, w.len, 0.26, 0.35, 0.12)
    }
  }
  skin(podium, ground - 2, soffit, [8.6, 11.84])
  skin(middle, soffit, terrace, [13.42, 18.37, 22.7, 27.14])
  skin(upper, terrace, roof, [28.52, 32.93])
  for (const [v, end] of [
    [18.11, 46.72],
    [64.04, 92.78],
  ]) {
    const w = new Wall(b, ...uv(156.09, v), ...uv(156.09, end))
    w.ledge(0x93887d, w.len / 2, soffit - 0.07, w.len, 0.14, 7.6, -3.7)
  }
  top(b, middle, terrace, 0xb9bfc0, 'roof')
  top(b, upper, deck, 0xb7babe, 'roof')
  const w = new Wall(b, ...uv(164.75, 46.72), ...uv(164.75, 64.04))
  const mid = w.len / 2
  w.ledge(0x9b714a, mid, 10.35, w.len + 0.1, 0.32, 10.1, 5.05)
  for (let j = 1; j < 34; j++) w.ledge(0x714932, (j * w.len) / 34, 10.18, 0.045, 0.055, 10.1, 5.05)
  w.ledge(pale, mid, 10.56, w.len + 0.1, 0.74, 0.4, 9.98)
  for (const u of [mid - 2.43, mid, mid + 2.43]) {
    w.ledge(silver, u, ground + 1.56, 2.38, 3.12, 0.22, 0.22)
    for (const dx of [-0.55, 0.55]) w.face('flat', dark, u + dx - 0.51, ground + 0.12, 1.02, 2.88, 0.36)
  }
  const sign = lettering(b, 'ucsf-weill', 'Joan and Sanford I. Weill Neurosciences Building', '#213943', '#ebece7')
  w.face(sign, white, 0.6, 10.24, w.len - 1.2, 0.64, 10.21)
  const box = (c: number, u: number, v: number, w: number, d: number, y: number, h: number) => {
    const [x, z] = uv(u, v)
    b.box(c, x, y + h / 2, z, w, h, d, -Math.atan2(12, 146.15))
  }
  for (const [v, end, riser] of [
    [21, 46, 41],
    [61, 91, 66],
  ]) {
    box(0xa9afb0, 203, (v + end) / 2, 42, end - v, deck, 4.33)
    for (let j = 1; j < 9; j++) box(0xcbd0d0, 203, (v + end) / 2, 42.13, end - v + 0.12, deck + j * 0.46, 0.1)
    box(0x919b9c, 189, riser, 4.7, 5, 37.35, 6.45)
    box(0x667276, 189, riser, 4.85, 5.14, 43.58, 0.26)
  }
  box(0x688794, 204, 53.5, 46, 5, deck, 0.84)
  for (let u = 181; u <= 227; u += 2) box(silver, u, 53.5, 0.1, 5.25, deck, 0.92)
}
