import type { V } from './geometry'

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
  return [response[rgb >>> 16] * 2.12, response[(rgb >> 8) & 255] * 2.59, response[rgb & 255] * 3.78]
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
