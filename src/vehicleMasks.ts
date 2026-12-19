import { blendWallFinish } from './wallFinish'
import type * as T from 'three'
import type { Facades } from './facades'
import districtMasks from './districtMasks.json'

export type Mask = number[][]
const local = districtMasks as unknown as Record<string, [[string, number, number[]] | string, Mask]>

// Remove the actual masked pixels before building mipmaps. Pull color from
// unmasked neighbors at successively wider scales and interpolate it back into
// the hole. The resulting fill is an approximation, never photographic evidence.
// Operate only inside this wall's UV rectangle so adjacent atlas entries cannot bleed.
function repair(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  polygons: Mask,
  metres?: number,
) {
  const holes = polygons.length ? contours(w, h, polygons) : undefined
  const pixels = ctx.getImageData(x, y, w, h)
  const original = pixels.data
  if (!holes && !hasGaps(original)) return
  // Start with known colors only. Rebuilding at half resolution keeps
  // the interpolation bounded for megapixel walls on the original atlas.
  const source = document.createElement('canvas')
  source.width = w
  source.height = h
  const s = source.getContext('2d', { willReadFrequently: true })!
  s.putImageData(pixels, 0, 0)
  if (holes) {
    s.globalCompositeOperation = 'destination-out'
    s.drawImage(holes, 0, 0)
  }
  const levels = [source]
  while (levels.at(-1)!.width > 1 || levels.at(-1)!.height > 1) {
    const prev = levels.at(-1)!
    const next = document.createElement('canvas')
    next.width = Math.ceil(prev.width / 2)
    next.height = Math.ceil(prev.height / 2)
    next.getContext('2d', { willReadFrequently: true })!.drawImage(prev, 0, 0, next.width, next.height)
    levels.push(next)
  }
  for (let i = levels.length - 1; i >= 0; i--) {
    const c = levels[i],
      g = c.getContext('2d', { willReadFrequently: true })!
    g.globalCompositeOperation = 'destination-over'
    if (i === levels.length - 1) {
      g.fillStyle = '#a29684'
      g.fillRect(0, 0, 1, 1)
    } else g.drawImage(levels[i + 1], 0, 0, c.width, c.height)
  }
  const filled = s.getImageData(0, 0, w, h).data
  const excluded = holes?.getContext('2d')!.getImageData(0, 0, w, h).data
  if (excluded)
    for (let k = 0; k < original.length; k += 4) {
      if (!excluded[k + 3]) continue
      // A little fine grain keeps the fill from looking like a glossy decal.
      const noise = ((Math.imul(k, 2654435761) >>> 28) - 7) * 0.47
      for (let j = 0; j < 3; j++) original[k + j] = filled[k + j] + noise
    }
  // Recovered panels have additional transparent cutouts. Keep the surveyed
  // image intact and blend only on the copy that goes to the GPU.
  if (metres) blendWallFinish(original, filled, w, h, metres, excluded)
  ctx.putImageData(pixels, x, y)
}
function hasGaps(data: Uint8ClampedArray) {
  for (let i = 3; i < data.length; i += 4) if (data[i] < 128) return true
  return false
}

function contours(w: number, h: number, polygons: Mask) {
  const mask = document.createElement('canvas')
  mask.width = w
  mask.height = h
  const g = mask.getContext('2d', { willReadFrequently: true })!
  g.lineWidth = Math.max(2, Math.max(w, h) * 0.008)
  for (const points of polygons) {
    g.beginPath()
    for (let i = 0; i < points.length; i += 2) g.lineTo((points[i] * w) / 1000, (points[i + 1] * h) / 1000)
    g.closePath()
    g.fill()
    g.stroke()
  }
  return mask
}
function surface(texture: T.Texture) {
  const c = document.createElement('canvas')
  const image = texture.image as HTMLImageElement
  c.width = image.width
  c.height = image.height
  const g = c.getContext('2d', { willReadFrequently: true })!
  g.drawImage(image, 0, 0)
  texture.image = c
  texture.needsUpdate = true
  return g
}
export function finishWallTexture(texture: T.Texture, mask?: Mask, metres?: number) {
  if (!mask?.length && !metres) return
  const g = surface(texture)
  repair(g, 0, 0, g.canvas.width, g.canvas.height, mask ?? [], metres)
}
export function cleanPage(texture: T.Texture, walls: Facades, page: number) {
  let g: CanvasRenderingContext2D | undefined
  for (const [key, f] of Object.entries(walls)) {
    if (f.page !== page) continue
    const result = local[key]
    if (!result?.[1].length || JSON.stringify(result[0]) !== JSON.stringify([f.photo, page, f.uv])) continue
    g ??= surface(texture)
    const [u, v, r, t] = f.uv,
      { width: w, height: h } = g.canvas
    repair(
      g,
      Math.round(w * u),
      Math.round(h * (1 - t)),
      Math.round(w * (r - u)),
      Math.round(h * (t - v)),
      result[1],
    )
  }
}

// A row of parked cars can leave an entire blank strip. On a steep street,
// step the exposed masonry foundation with the terrain instead of painting
// invented windows over it. Small patches retain the interpolated finish.
export function foundation(w: import('./geometry').Wall, key: string, entry: Facades[string]) {
  const result = local[key]
  if (
    !result ||
    JSON.stringify(result[0]) !== JSON.stringify([entry.photo, entry.page, entry.uv]) ||
    w.len < 8
  )
    return
  const span = entry.top - entry.base
  const region = result[1].find((poly) => {
    const xs = poly.filter((_, i) => !(i % 2)),
      ys = poly.filter((_, i) => i % 2)
    return Math.max(...xs) - Math.min(...xs) > 510 && Math.min(...ys) > 520
  })
  if (!region) return
  const n = Math.max(2, Math.round(w.len / 3.2)),
    unit = w.len / n
  for (let i = 0; i < n; i++) {
    const u = unit * (i + 0.5)
    const ground = (a: number) => w.b.at(w.x + a * w.dx, w.z + a * w.dz)
    const left = ground(i * unit),
      right = ground((i + 1) * unit),
      floor = Math.min(left, right)
    let top = floor
    for (let j = 0; j < region.length; j += 2) {
      const a = (region[j] * w.len) / 1000
      if (Math.abs(a - u) < unit * 0.65) top = Math.max(top, entry.top - (span * region[j + 1]) / 1000)
    }
    if (top < floor + 0.1) continue
    top = Math.min(top + 0.09, Math.max(left, right) + 2.55)
    const h = top - floor + 0.56
    w.face('stucco', 0xad9a82, i * unit, floor - 0.56, unit, h, 0.07, [0, 0, unit / 4, h / 4], 0.8)
    w.ledge(0x877668, u, top - 0.069, unit, 0.14, 0.17, 0.104)
    w.ledge(0xc8b8a0, u, top + 0.025, unit, 0.08, 0.22, 0.1)
    for (let k = 1; k * 0.42 < h; k++) w.ledge(0x66594f, u, top - k * 0.42, unit, 0.017, 0.022, 0.077)
    for (const side of [-1, 1])
      w.ledge(0x897765, u + side * (unit * 0.5 - 0.014), top - h / 2, 0.022, h, 0.018, 0.076)
    if (top - Math.max(left, right) > 1.18 && i % 2 === 0) {
      w.ledge(0x766959, u, top - 0.65, 1.14, 0.53, 0.08, 0.116)
      w.ledge(0x2a2f31, u, top - 0.65, 1.04, 0.431, 0.06, 0.17)
      for (let j = -2; j <= 2; j++) w.ledge(0x514c45, u, top - 0.65 + 0.075 * j, 1, 0.035, 0.04, 0.204)
    }
  }
}
