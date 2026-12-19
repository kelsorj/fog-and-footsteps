import type { Point, V } from './geometry'

// Sorted unsigned pairs of survey ID and median RGB.
export function lookup(tones: Uint32Array, id: string) {
  const key = Number(id)
  if (!Number.isInteger(key)) return 0
  let lo = 0,
    hi = tones.length / 2
  while (lo < hi) {
    const i = Math.floor((lo + hi) / 2)
    if (tones[i * 2] < key) lo = i + 1
    else hi = i
  }
  if (tones[lo * 2] !== key) return 0
  return tones[lo * 2 + 1]
}
// The roof material multiplies vertex colors by a warm plaster texture.
// A packed sRGB color clips at white before it can compensate for that
// multiplication. Keep surveyed tints in linear light through batching.
// This response curve was measured on horizontal roofs under the game sun.
const response = Float32Array.from({ length: 256 }, (_, value) => {
  const input = 34 + value * 0.79 + Math.max(0, value - 140) ** 2 * 0.0075
  return (input / 255) ** 2.2
})

export function roofTone(tones: Uint32Array, id: string, fallback: number): number | V {
  const rgb = lookup(tones, id)
  if (!rgb || rgb > 0xffffff) return fallback
  return tint(rgb)
}

function tint(rgb: number): V {
  return [response[rgb >>> 16] * 2.12, response[(rgb >> 8) & 255] * 2.59, response[rgb & 255] * 3.78]
}

// Share both seam endpoints. Each half follows the original perimeter
// between the two surveyed cuts, including a cut on the closing edge.
export function roofSections(p: Point[], data: number[]) {
  if (!Array.isArray(data) || data.length !== 9 || !data.every(Number.isFinite)) return
  const [x, z, n, i, t, j, u, first, second] = data
  if (n !== p.length || n < 3 || p[0][0] !== x || p[0][1] !== z) return
  if (!Number.isInteger(i) || !Number.isInteger(j) || i < 0 || i >= j || j >= n) return
  if (t <= 0 || t >= 1 || u <= 0 || u >= 1) return
  if (![first, second].every((rgb) => Number.isInteger(rgb) && rgb > 0 && rgb <= 0xffffff)) return
  function cut(edge: number, fraction: number): Point {
    const a = p[edge],
      b = p[(edge + 1) % n]
    return [a[0] + (b[0] - a[0]) * fraction, a[1] + (b[1] - a[1]) * fraction]
  }
  const a = cut(i, t),
    b = cut(j, u)
  return [
    { ring: [a, ...p.slice(i + 1, j + 1), b], tone: tint(first) },
    { ring: [b, ...p.slice(j + 1), ...p.slice(0, i + 1), a], tone: tint(second) },
  ]
}

export async function loadPairs(url: string) {
  try {
    const r = await fetch(url)
    if (r.ok) {
      const bytes = await r.arrayBuffer()
      if (bytes.byteLength % 8 === 0) return new Uint32Array(bytes)
    }
  } catch {}
  return new Uint32Array()
}

// Per-wall grades may expose a basement or bury part of a floor. Avoid
// compressing all of the recorded stories into an uphill half-wall.
export function storyRows(stories: number, height: number) {
  if (stories > 0 && height / stories >= 2.55 && height / stories <= 4.25) return stories
  return Math.max(1, Math.round(height / 3.22))
}
