// See tools/curb_openings.py. Keep tile views into the compact buffer,
// and only build spatial bins while constructing a walkable tile.
export function openingTiles(words: Uint32Array) {
  const tiles = new Map<string, Uint32Array>()
  for (let i = 0; i < words.length;) {
    if (words[i++] !== 0x53464331) return new Map<string, Uint32Array>()
    const header = words[i++]
    const key = ((header << 24) >> 24) + '_' + ((header << 16) >> 24)
    const count = header >>> 16
    if (!count || i + 2 * count > words.length || tiles.has(key)) return new Map<string, Uint32Array>()
    tiles.set(key, words.subarray(i, i + 2 * count))
    i += 2 * count
  }
  return tiles
}

type Opening = { x: number; z: number; nx: number; nz: number; half: number }
const bin = (v: number) => Math.floor(v / 8)

// Sample the finished curb vertices. Rasterizing the openings on a 1 m
// grid first would leave small lips along diagonal and offset curbs.
export function drivewaySlope(words?: Uint32Array) {
  if (!words?.length) return
  const bins: Opening[][] = []
  for (let i = 0; i < words.length; i += 2) {
    const x = ((words[i] & 65535) - 1000) / 100
    const z = ((words[i] >>> 16) - 1000) / 100
    const angle = ((words[i + 1] & 65535) * Math.PI) / 32768
    const half = (words[i + 1] >>> 16) / 200
    if (half < 0.925 || half > 6) continue
    const nx = Math.cos(angle),
      nz = Math.sin(angle)
    const opening = { x, z, nx, nz, half }
    const range = half + 4
    for (let a = Math.max(0, bin(x - range)); a <= Math.min(31, bin(x + range)); a++)
      for (let b = Math.max(0, bin(z - range)); b <= Math.min(31, bin(z + range)); b++)
        (bins[a + 32 * b] ??= []).push(opening)
  }
  return (x: number, z: number, depth: number) => {
    if (depth >= 1.8) return 1
    const row = bins[bin(x) + 32 * bin(z)]
    if (!row) return 1
    let rise = 1
    for (const cut of row) {
      const dx = x - cut.x,
        dz = z - cut.z
      // Only change the intended face. Ignore a nearby median or return.
      const normal = dx * cut.nx + dz * cut.nz
      const offset = Math.abs(normal - depth)
      if (offset >= 0.75) continue
      const side = Math.abs(dx * cut.nz - dz * cut.nx) - cut.half
      const slope = depth / 1.8 + Math.max(0, side) / 1.2
      rise = Math.min(rise, Math.max(slope, (offset - 0.25) * 2))
    }
    return rise
  }
}
