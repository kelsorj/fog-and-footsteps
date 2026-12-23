import { roof, type Batch, type Building, type Point, type V } from './geometry'

// Compact Clannos roof levels and setback outlines from tools/clannos.py.
// Index offsets once and expand only the roofs of active tiles.
export class CityRoofs {
  private offsets = new Map<number, number>()
  private data: Uint32Array

  constructor(data: Uint32Array) {
    this.data = data
    let previous = 0
    for (let k = 0; k < data.length;) {
      const id = data[k],
        count = data[k + 2] >>> 16
      const next = k + 3 + count + (count % 2 === 0 ? 1 : 0)
      if (id <= previous || (count !== 0 && count < 3) || count > 24 || next > data.length) {
        this.offsets.clear()
        return
      }
      this.offsets.set(id, k)
      previous = id
      k = next
    }
  }

  fit(lot: Building, top: number, high: number) {
    const k = this.offsets.get(Number(lot.id))
    if (k === undefined || lot.absoluteRoof) return
    const level = (this.data[k + 2] & 65535) / 100
    const count = this.data[k + 2] >>> 16
    const rise = level - top
    if (level < high + 2.6 || (count ? rise < 0.22 || rise > 3.62 : rise < -1.42 || rise > 0.26)) return
    let signature = 2166136261
    for (const [x, z] of lot.p) {
      signature = Math.imul(signature ^ Math.round(x * 100), 16777619)
      signature = Math.imul(signature ^ Math.round(z * 100), 16777619)
    }
    if (signature >>> 0 !== this.data[k + 1]) return
    if (!count) return { level }
    const [x, z] = lot.p[0]
    const p: Point[] = []
    for (let i = 0; i < count; i++) {
      const packed = this.data[k + 3 + i]
      p.push([x + ((packed << 16) >> 16) / 100, z + (packed >> 16) / 100])
    }
    return { level, cap: { p, base: top, top: level } }
  }
}

// Reuse the tile's roof material, including for weathered flashing on the
// exposed sides. The narrow lower shadow is baked into the vertex colors.
export function raisedRoof(b: Batch, cap: Pick<Building, 'p' | 'base' | 'top'>, tint: number | V) {
  const { p, base, top } = cap
  roof(b, p, top, tint, 'roof')
  for (let i = 0; i < p.length; i++) {
    const [x, z] = p[i],
      [u, v] = p[(i + 1) % p.length]
    const length = Math.hypot(x - u, z - v)
    b.quad(
      'roof',
      tint,
      [x, base, z],
      [u, base, v],
      [u, top, v],
      [x, top, z],
      [0, 0, length / 6, (top - base) / 6],
      0.48,
    )
  }
}
