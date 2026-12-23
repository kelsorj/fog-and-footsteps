// See tools/curb_openings.py. Keep tile views into the compact buffer,
// and only build spatial bins while constructing a walkable tile.
function groupTiles(words: Uint32Array, signature: number, stride: number) {
  const tiles = new Map<string, Uint32Array>()
  for (let i = 0; i < words.length;) {
    if (words[i++] !== signature) return new Map<string, Uint32Array>()
    const header = words[i++]
    const key = ((header << 24) >> 24) + '_' + ((header << 16) >> 24)
    const count = header >>> 16
    if (!count || i + stride * count > words.length || tiles.has(key)) return new Map<string, Uint32Array>()
    tiles.set(key, words.subarray(i, i + stride * count))
    i += stride * count
  }
  return tiles
}

export function openingTiles(words: Uint32Array) {
  return groupTiles(words, 0x53464331, 2)
}

export function pavingTiles(words: Uint32Array) {
  return groupTiles(words, 0x53465031, 4)
}

export function arcTiles(words: Uint32Array) {
  return groupTiles(words, 0x53464131, 2)
}

export function cornerTiles(words: Uint32Array) {
  return groupTiles(words, 0x53464a31, 1)
}

// The two garage corners precede the two lip corners. Draw the whole
// quadrilateral in each tile so the panel joints also line up at seams.
export function paintDriveways(
  g: CanvasRenderingContext2D,
  x: number,
  z: number,
  words: Uint32Array | undefined,
  near: boolean,
) {
  if (!words?.length) return
  g.save()
  g.fillStyle = '#b8b3a8'
  g.strokeStyle = '#887e72'
  g.lineWidth = 0.09
  const u = new Array<number>(4)
  const v = new Array<number>(4)
  for (let i = 0; i + 3 < words.length; i += 4) {
    let valid = true
    for (let j = 0; j < 4; j++) {
      const a = words[i + j] & 65535,
        b = words[i + j] >>> 16
      if (a > 30000 || b > 30000) valid = false
      u[j] = x + (a - 2500) / 100
      v[j] = z + (b - 2500) / 100
    }
    if (!valid) continue
    g.beginPath()
    g.moveTo(u[0], v[0])
    for (let j = 1; j < 4; j++) g.lineTo(u[j], v[j])
    g.closePath()
    g.fill()
    if (!near) continue
    const depth = Math.hypot(u[3] + u[2] - u[1] - u[0], v[3] + v[2] - v[1] - v[0]) / 2
    const panels = Math.ceil(depth / 2)
    for (let j = 1; j < panels; j++) {
      const t = j / panels
      g.moveTo(u[0] + t * (u[3] - u[0]), v[0] + t * (v[3] - v[0]))
      g.lineTo(u[1] + t * (u[2] - u[1]), v[1] + t * (v[2] - v[1]))
    }
    if (Math.hypot(u[1] - u[0], v[1] - v[0]) > 4) {
      g.moveTo((u[0] + u[1]) / 2, (v[0] + v[1]) / 2)
      g.lineTo((u[3] + u[2]) / 2, (v[3] + v[2]) / 2)
    }
    g.stroke()
  }
  g.restore()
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
