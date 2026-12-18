import * as T from 'three'
import { Batch, Wall, white, type Point, type V } from './geometry'

// Surfaces drawn at model scale, independent of street tile resolution.
export function canvasMaterial(w: number, h: number) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const material = new T.MeshLambertMaterial({ map, side: T.DoubleSide, alphaTest: 0.42 })
  return { g: canvas.getContext('2d')!, map, material }
}
export function artwork(
  b: Batch,
  key: string,
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D) => void,
) {
  const { g, material } = canvasMaterial(w, h)
  draw(g)
  b.materials[key] = material
  return key
}
export function lettering(b: Batch, key: string, text: string, ink: string, background?: string) {
  return artwork(b, key, 1024, 128, (g) => {
    if (background) {
      g.fillStyle = background
      g.fillRect(0, 0, 1024, 128)
    }
    g.textAlign = 'center'
    g.fillStyle = ink
    g.font = 'bold 104px Arial'
    g.fillText(text, 512, 102, 993)
  })
}
export function top(
  b: Batch,
  p: Point[],
  y: number,
  color: number,
  key = 'flat',
  bounds?: [number, number, number, number],
) {
  const triangles = T.ShapeUtils.triangulateShape(
    p.map(([x, z]) => new T.Vector2(x, z)),
    [],
  )
  const v = p.map(([x, z]): V => [x, y, z])
  for (const [a, c, d] of triangles) {
    const [x, z, w, h] = bounds ?? [0, 0, 1, 1]
    const uv = [a, c, d].map((i): Point => [(p[i][0] - x) / w, 1 - (p[i][1] - z) / h])
    b.triangle(key, color, v[a], v[c], v[d], uv)
  }
}
export function rim(b: Batch, p: Point[], lo: number, hi: number, c: number, key = 'flat') {
  // Use the outward face even for single-sided curtain wall materials.
  const order = T.ShapeUtils.isClockWise(p.map(([x, z]) => new T.Vector2(x, z))) ? p : p.slice().reverse()
  order.forEach((a, i) => {
    const w = new Wall(b, ...a, ...order[(i + 1) % order.length])
    w.face(
      key,
      c,
      0,
      lo,
      w.len,
      hi - lo,
      0,
      [0, 0, Math.max(1, Math.round(w.len / 2.5)) / 16, Math.max(1, Math.round((hi - lo) / 3.7)) / 16],
      0.64,
    )
  })
}
export function sign(b: Batch, key: string, p: Point, q: Point, y: number, h: number) {
  const w = new Wall(b, ...p, ...q)
  w.face(key, white, 0, y, w.len, h, 0.05)
}
export function path(g: CanvasRenderingContext2D, p: Point[]) {
  g.beginPath()
  for (const [x, z] of p) g.lineTo(x, z)
}
