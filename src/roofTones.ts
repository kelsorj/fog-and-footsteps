// Sorted unsigned pairs of survey ID and median RGB. Apply a light correction
// for the stucco texture's base tint and retain part of the procedural shading.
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
export function roofTone(tones: Uint32Array, id: string, fallback: number) {
  const rgb = lookup(tones, id)
  if (!rgb) return fallback
  const component = (shift: number, gain: number) =>
    Math.min(255, Math.round(((rgb >> shift) & 255) * gain * 0.77 + ((fallback >> shift) & 255) * 0.23))
  return (component(16, 1.16) << 16) | (component(8, 1.2) << 8) | component(0, 1.25)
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
