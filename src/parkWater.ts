import * as T from 'three'
import { Batch, clamp, type Elevation, type Finish, type Point, Wall } from './geometry'
import type { Walker } from './physics'

export type Basin = { name: string; level: number; rings: Point[][] }
export type Crossing = [Point, Point]

export function trace(points: Point[]) {
  const path = new Path2D()
  for (const [x, z] of points) path.lineTo(x, z)
  return path
}
export function bounds(points: Point[]) {
  let west = Infinity,
    north = Infinity,
    east = -Infinity,
    south = -Infinity
  for (const [x, z] of points) {
    west = Math.min(west, x)
    north = Math.min(north, z)
    east = Math.max(east, x)
    south = Math.max(south, z)
  }
  return { west: west - 8, north: north - 8, east: east + 8, south: south + 8 }
}

// Each interior ring is dry land, including Strawberry Hill. The hilltop
// reservoir is its own basin, at a different height from the lake below it.
export function basinShape(basin: Basin) {
  const path = new Path2D()
  for (const ring of basin.rings) path.addPath(trace(ring))
  return { ...basin, ...bounds(basin.rings[0]), path }
}
type Shape = ReturnType<typeof basinShape>
export function gradeBasin(t: Elevation, p: Shape, ctx: CanvasRenderingContext2D) {
  const [west, north, w, , s] = t.info
  const merced = p.name === 'Lake Merced'
  // Bring the terrain just below the water. Also ease the first few metres
  // of dry bank so the 5 m terrain triangles don't cover narrow inlets.
  ctx.lineJoin = 'round'
  ctx.lineWidth = 10
  for (let x = Math.ceil(p.west / s) * s; x <= p.east; x += s)
    for (let z = Math.ceil(p.north / s) * s; z <= p.south; z += s) {
      const index = (x - west) / s + ((z - north) / s) * w
      if (!merced && ctx.isPointInStroke(p.path, x, z)) t.values[index] = p.level - 0.04
      else if (ctx.isPointInPath(p.path, x, z, 'evenodd')) t.values[index] = p.level - 0.55
    }
}

export function waterMesh(basin: Shape, material: T.Material) {
  const rings = basin.rings.map((r) => r.slice(0, -1).map(([x, z]) => new T.Vector2(x, z)))
  const faces = T.ShapeUtils.triangulateShape(rings[0], rings.slice(1))
  const geom = new T.BufferGeometry().setFromPoints(
    rings.flat().map((p) => new T.Vector3(p.x, basin.level, p.y)),
  )
  geom.setIndex(faces.flatMap(([a, b, c]) => [c, b, a]))
  const mesh = new T.Mesh(geom, material)
  mesh.name = basin.name || 'Golden Gate Park pond'
  return mesh
}

export class Footbridge {
  readonly edge: Wall
  readonly width: number
  readonly y: number
  readonly span: number
  readonly stone: boolean
  constructor(b: Batch, [a, d]: Crossing, level: number) {
    const edge = (this.edge = new Wall(b, ...a, ...d))
    const stone = (this.stone = edge.len > 20)
    const w = (this.width = stone ? 5.4 : 1.95)
    const span = (this.span = edge.len + 2)
    const y = (this.y = level + (stone ? (a[0] < -6200 ? 1.54 : 2.55) : 0.49))
    const box = (col: number, u: number, h: number, v: number, l: number, height: number, depth: number) =>
      b.box(col, ...edge.pt(edge.len / 2 + u, h, v), l, height, depth, edge.yaw)
    // Where the road survey has no bridge, grade a short approach on
    // either bank to meet the collision deck with no vertical lip.
    const t = b.terrain,
      [west, north, cols, , s] = t.info
    for (const [x, z] of [a, d]) {
      for (let i = Math.floor(x / s) - 2; i <= Math.floor(x / s) + 2; i++)
        for (let j = Math.floor(z / s) - 2; j <= Math.floor(z / s) + 2; j++) {
          const k = (i * s - west) / s + ((j * s - north) / s) * cols
          const along = (i * s - a[0]) * edge.dx + (j * s - a[1]) * edge.dz
          const distance = Math.hypot(i * s - x, j * s - z)
          if (along > 5 && along < edge.len - 5) continue
          const weight = clamp((10.5 - distance) / 4, 0, 1)
          t.values[k] += (y - 0.045 - t.values[k]) * weight
        }
    }
    box(stone ? 0x968b7a : 0x816043, 0, y - 0.14, 0, span, 0.28, w)
    if (stone) {
      // Voussoirs over an open arch and courses of stone on both parapets.
      for (let j = 0; j < 42; j++) {
        const u = span * ((j + 0.5) / 42 - 0.5)
        const h = 0.32 + (y - level + 0.8) * Math.min(1, Math.pow(Math.abs(u) / (span * 0.37), 3))
        box(j % 2 ? 0x8f8574 : 0x978976, u, y - 0.22 - h / 2, 0, span / 42 + 0.012, h, w - 0.08)
      }
      for (const side of [-1, 1]) {
        for (let j = 0; j < 3; j++) {
          const n = Math.ceil(span / 0.84) + (j % 2)
          for (let k = 0; k < n; k++)
            box(
              (k + j) % 3 === 0 ? 0xb4a793 : 0x9f907a,
              span * ((k + 0.5) / n - 0.5),
              y + 0.15 + j * 0.285,
              side * (w / 2 - 0.23),
              span / n - 0.025,
              0.27,
              0.44,
            )
        }
        box(0xc3b69f, 0, y + 0.94, side * (w / 2 - 0.23), span, 0.18, 0.56)
        for (const end of [-1, 1])
          box(0xa6947d, end * (span / 2 - 0.34), y + 0.61, side * (w / 2 - 0.23), 0.74, 1.22, 0.65)
      }
    } else {
      for (let j = 0; j < span - 0.25; j += 0.26) box(0xb09672, j - span / 2 + 0.13, y - 0.02, 0, 0.24, 0.06, w)
      for (const side of [-1, 1]) {
        for (let j = 0; j <= span; j += 1.5) box(0x584733, j - span / 2, y + 0.41, side * 0.92, 0.12, 1.1, 0.12)
        for (const h of [0.52, 1]) box(0x795c41, 0, y + h, side * 0.92, span, 0.1, 0.11)
      }
    }
  }
  height(x: number, z: number) {
    const { edge, width, span } = this
    const dx = x - edge.x,
      dz = z - edge.z
    if (
      Math.abs(dx * edge.dx + dz * edge.dz - edge.len / 2) <= span / 2 &&
      Math.abs(dz * edge.dx - dx * edge.dz) < width / 2
    )
      return this.y
  }
  colliders(p: Walker) {
    const { edge, width, y, span, stone } = this
    const at = (v: number, h: number) => edge.pt(edge.len / 2, h, v)
    return [
      p.box(...at(0, y - 0.16), span, 0.32, width, edge.yaw),
      ...[-1, 1].map((d) =>
        p.box(
          ...at(d * (width / 2 - (stone ? 0.23 : 0.06)), y + 0.52),
          span,
          1.04,
          stone ? 0.47 : 0.12,
          edge.yaw,
        ),
      ),
    ]
  }
}

export function crossings(
  paths: Crossing[],
  lakes: Shape[],
  t: Elevation,
  finish: Finish,
  scene: T.Scene,
  ctx: CanvasRenderingContext2D,
) {
  const b = new Batch(t, finish)
  const bridges = paths.map((path) => {
    const [[x, z], [u, v]] = path
    const lake = lakes.find((s) => ctx.isPointInPath(s.path, (x + u) / 2, (z + v) / 2, 'evenodd'))
    if (!lake) throw Error('Unmapped bridge at ' + path)
    return new Footbridge(b, path, lake.level)
  })
  const root = new T.Group()
  root.name = 'Golden Gate Park footbridges'
  b.build(root)
  scene.add(root)
  return bridges
}
