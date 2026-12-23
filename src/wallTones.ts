import type { Building, Point, V } from './geometry'
import type { Audit, Face, PhotoMarker } from './wallPhotos'

type Swatches = Record<string, [photo: string, rgb: number]>
type Source = { edge: number; a: Point; b: Point; rgb: number }
export type WallPaint = Record<string, Record<string, Source[]>>

export async function loadSwatches(marker: PhotoMarker): Promise<Swatches> {
  if (!marker.audit) return {}
  try {
    const response = await fetch('./world/wall-tones.json', { cache: 'no-cache' })
    if (response.ok) {
      const data = await response.json()
      if (data?.audit === marker.audit && data.revision === marker.revision) return data.colors ?? {}
    }
  } catch {
    // An offline or stale color table must not disable the photo catalog.
  }
  return {}
}

// The audit may suppress an otherwise clean panel because it is too narrow
// to texture the whole frontage. Such a panel can still supply a paint sample.
export function addSwatch(
  paint: WallPaint,
  tile: string,
  id: string,
  edge: string,
  face: Face,
  samples: Swatches,
  audit: Audit,
  excluded: Record<string, string[]>,
) {
  const key = id + '-' + edge
  const pair = samples[key]
  if (!Array.isArray(pair) || pair[0] !== face.photo || excluded[key]?.includes(face.photo)) return
  const rule = audit.hidden[key]
  if (rule && (rule.length !== 2 || rule[0] !== face.photo || rule[1] !== 'fragment')) return
  const rgb = pair[1]
  if (audit.masks?.[key] || audit.cuts?.[key] || !Number.isInteger(rgb) || rgb <= 0 || rgb > 0xffffff) return
  const lot = (paint[tile] ??= {})
  const sources = (lot[id] ??= [])
  sources.push({ edge: Number(edge), a: face.a, b: face.b, rgb })
}

// Segmented samples are an independent supplement. They never make a
// rejected image eligible for display or change an existing color.
type Masked = {
  manifest: string
  colors: Record<string, [photo: string, rgb: number, support: number]>
}

export async function loadMasked(marker: PhotoMarker): Promise<Masked | undefined> {
  if (!marker.audit) return
  try {
    const response = await fetch('./world/wall-paint.json', { cache: 'no-cache' })
    if (!response.ok) return
    const data = await response.json()
    if (
      data?.version === 1 &&
      data.audit === marker.audit &&
      data.revision === marker.revision &&
      typeof data.manifest === 'string' &&
      data.colors &&
      typeof data.colors === 'object'
    )
      return data
  } catch {
    // Paint is optional. Leave the original wall collection available.
  }
}

const allowed = new Set(['traffic', 'obstruction', 'structure', 'fragment', 'sky', 'street'])
export function addMaskedSwatch(
  paint: WallPaint,
  tile: string,
  id: string,
  edge: string,
  face: Face,
  samples: Masked,
  audit: Audit,
  excluded: Record<string, string[]>,
) {
  if (samples.manifest !== audit.manifest || face.license !== 'CC-BY-SA-4.0') return
  const key = id + '-' + edge
  const pair = samples.colors[key]
  if (!Array.isArray(pair) || pair[0] !== face.photo || excluded[key]?.includes(face.photo)) return
  const [, rgb, support] = pair
  if (
    !Number.isInteger(support) ||
    support < 14 ||
    support > 100 ||
    !Number.isInteger(rgb) ||
    rgb <= 0 ||
    rgb > 0xffffff
  )
    return
  const rule = audit.hidden[key]
  if (rule && (rule[0] !== face.photo || rule.slice(1).some((reason) => !allowed.has(reason)))) return
  const lot = (paint[tile] ??= {})
  const sources = (lot[id] ??= [])
  sources.push({ edge: Number(edge), a: face.a, b: face.b, rgb })
}

const matches = (a: Point, b?: Point) => b && a[0] === b[0] && a[1] === b[1]

export function paintSample(lot: Building, sources?: Source[]) {
  if (!sources?.length || lot.top - lot.base > 32) return
  let r = 0,
    g = 0,
    b = 0
  for (const { edge, a, b: end, rgb } of sources) {
    if (!matches(a, lot.p[edge]) || !matches(end, lot.p[(edge + 1) % lot.p.length])) return
    r += rgb >>> 16
    g += (rgb >>> 8) & 255
    b += rgb & 255
  }
  r /= sources.length
  g /= sources.length
  b /= sources.length
  // Leave distinctly different shopfronts and multicolored wings alone.
  if (
    sources.length > 1 &&
    sources.some(
      ({ rgb }) =>
        Math.max(Math.abs((rgb >>> 16) - r), Math.abs(((rgb >>> 8) & 255) - g), Math.abs((rgb & 255) - b)) >
        22,
    )
  )
    return
  return [r, g, b] as V
}

// Median response of eight vertical orientations in the game under the
// ordinary sky and sun. Multiply in linear light to compensate for the
// plaster texture's warm tint. Preserve directional lighting and shadows.
const stucco = [0.53, 0.77, 1.05, 1.4, 1.85, 2.47, 3.37, 4.97, 8.81]
const distant = [0.23, 0.32, 0.43, 0.56, 0.74, 0.98, 1.33, 1.96, 3.46]
function linear(curve: number[], channel: number) {
  const f = Math.max(0, Math.min(7.25, (channel - 70) / 20))
  const i = Math.floor(f)
  return curve[i] + (curve[i + 1] - curve[i]) * (f - i)
}
export function wallTone(rgb: V, detail: boolean): V {
  const c = detail ? stucco : distant
  return [
    linear(c, rgb[0]),
    linear(c, rgb[1]) * (detail ? 1.16 : 1.06),
    linear(c, rgb[2]) * (detail ? 1.6 : 1.17),
  ]
}

// For a generic facade borrow the local range of hues, not another
// address's photograph. Keep this estimate outside the survey and swatches.
export function blockPaint(samples: number[], seed: number, fallback: number): V | undefined {
  if (samples.length < 5) return
  const rgb = samples[(seed >>> 4) % samples.length]
  const channel = (n: number) => {
    const value = (rgb >>> n) & 255
    return 0.64 * Math.max(92, Math.min(value, 212)) + 0.36 * ((fallback >>> n) & 255)
  }
  return [channel(16), channel(8), channel(0)]
}
