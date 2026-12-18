import * as T from 'three'
import type { Elevation, Point } from './geometry'
import { random } from './geometry'

// Local metres from the POWL_7 entrance, along Market towards Fifth.
// Approximate the existing outline and terraces on the Public Works site plan.
export const angle = 2.51659,
  street = 11.4,
  floor = street - 4.32,
  span = 54,
  run = 9.72
const c = Math.cos(angle),
  s = Math.sin(angle)
export const pt = (u: number, v: number): Point => [-9.58 + c * u - s * v, 838.29 + s * u + c * v]
export const local = (x: number, z: number): Point => [
  (x + 9.58) * c + (z - 838.29) * s,
  -(x + 9.58) * s + (z - 838.29) * c,
]
export const rim: Point[] = [
  [0, -8],
  [span, -8],
  [span, 17],
  [46, 23],
  [38, 23],
  [0, 4],
]
export const atHallidie = (x: number, z: number) => {
  const [u, v] = local(x, z)
  return u >= -13 && u <= span + 2 && v >= -16 && v <= Math.min(24, 9 + 0.5 * u)
}
export function plazaHeight(x: number, z: number) {
  if (x > 0 || x < -80 || z < 830 || z > 890) return
  const [u, v] = local(x, z)
  if (u < 0 || u > span || v < -8 || v > Math.min(4 + 0.5 * u, 23, 17 + 0.75 * (span - u))) return
  const d = Math.min(u, span - u)
  return Math.abs(v) < 3.5 && d < run ? street - ((street - floor) * d) / run : floor
}
export function gradeHallidie(t: Elevation) {
  // The coarse DEM mixes the lower plaza with both carriageways.
  const [west, north, w, , step] = t.info
  for (let x = -120; x <= 45; x += step)
    for (let z = 790; z <= 930; z += step) {
      const a = Math.min(1, Math.max(0, -90 - x, x - 15, 820 - z, z - 900) / 25)
      const k = (x - west) / step + ((z - north) / step) * w
      t.values[k] = street * (1 - a) + a * t.values[k]
    }
}
export const plazaCell = (x: number, z: number) => x >= -80 && x < 0 && z >= 830 && z < 890

// Cut the same aperture in the render mesh and the Rapier ground.
export function plazaSurface(positions: number[], uv: number[], indices: number[]) {
  const hole = rim.map(([u, v]) => new T.Vector2(...pt(u, v)))
  function patch(border: T.Vector2[], holes: T.Vector2[][], y: number) {
    const offset = positions.length / 3
    for (const p of [...border, ...holes.flat()]) {
      positions.push(p.x, y, p.y)
      uv.push((p.x + 250) / 250, 1 - (p.y - 750) / 250)
    }
    for (const [a, b, c] of T.ShapeUtils.triangulateShape(border, holes))
      indices.push(offset + c, offset + b, offset + a)
  }
  patch(
    [new T.Vector2(-80, 830), new T.Vector2(0, 830), new T.Vector2(0, 890), new T.Vector2(-80, 890)],
    [hole],
    street,
  )
  patch(hole, [], floor)
}
export function paving(g: CanvasRenderingContext2D, x: number, z: number) {
  if ((x !== -250 && x !== 0) || z !== 750) return
  const rng = random(328)
  g.save()
  g.beginPath()
  for (const [a, b] of [
    [-67, 829],
    [-10, 820],
    [-10, 750],
    [10, 750],
    [10, 826],
    [30, 839],
    pt(56, -18.6),
    pt(56, 18),
    [-67, 845],
  ])
    g.lineTo(a, b)
  g.closePath()
  g.save()
  g.clip()
  g.fillStyle = '#897465'
  g.fillRect(-70, 749, 105, 150)
  const colors = ['#b77f67', '#aa6953', '#ba785e', '#bc846b', '#a2604f', '#ba8d75']
  for (let j = 0; j < 560; j++)
    for (let i = -140; i < 60; i++) {
      g.fillStyle = colors[Math.floor(rng() * colors.length)]
      g.fillRect(i * 0.5 + (j % 2) * 0.25, 750 + j * 0.25, 0.49, 0.24)
    }
  g.fillStyle = '#d6bc9a'
  for (const a of [-8.2, -3.7, 3.7, 8.2]) g.fillRect(a, 750, 0.36, 67)
  g.restore()
  g.translate(-9.58, 838.29)
  g.rotate(angle)
  // Replace the duplicate divided-road strokes with one streetcar corridor.
  g.fillStyle = '#5d5d60'
  g.fillRect(-54, -37.6, 142, 19.2)
  g.fillStyle = '#757579'
  g.fillRect(-54, -31.6, 142, 7.2)
  g.fillStyle = '#dbb94a'
  g.fillRect(-54, -28.1, 142, 0.2)
  for (const side of [-1, 1]) {
    for (const delta of [-0.72, 0.72]) {
      const v = -28 + side * 1.75 + delta
      g.fillStyle = '#303036'
      g.fillRect(-54, v - 0.16, 142, 0.32)
      g.fillStyle = '#c1beb0'
      g.fillRect(-54, v - 0.05, 142, 0.1)
    }
    g.fillStyle = '#eee6d2'
    for (let u = -52; u < 87; u += 7) g.fillRect(u, -28 + side * 3.9, 3.5, 0.18)
    g.fillRect(-20, -28 + side * 9.5, 74, 0.26)
  }
  for (const u of [-24, 53.5, 70]) for (let j = -9; j <= 9; j++) g.fillRect(u, -28 + j, 3.8, 0.45)
  g.restore()
  // Cable car slots converge on a timber turntable at the foot of Powell.
  g.save()
  g.translate(0, 824.5)
  for (const side of [-1, 1])
    for (const d of [-0.54, 0, 0.54]) {
      g.beginPath()
      g.moveTo(side * 1.75 + d, -75)
      g.lineTo(side * 1.75 + d, -17)
      g.bezierCurveTo(side * 1.75 + d, -12, d, -10, d, -4)
      g.strokeStyle = '#353637'
      g.lineWidth = 0.26
      g.stroke()
      if (d) {
        g.strokeStyle = '#bebbb2'
        g.lineWidth = 0.1
        g.stroke()
      }
    }
  g.beginPath()
  g.arc(0, 0, 5.25, 0, Math.PI * 2)
  g.lineWidth = 0.6
  g.strokeStyle = '#322f2e'
  g.stroke()
  g.clip()
  g.fillStyle = '#45392e'
  g.fillRect(-6, -6, 12, 12)
  for (let j = -20; j < 20; j++) {
    g.fillStyle = j % 3 ? '#b39671' : '#937956'
    g.fillRect(-6, j * 0.32, 12, 0.29)
  }
  g.fillStyle = '#292b2a'
  for (const a of [-0.54, 0, 0.54]) g.fillRect(a - 0.1, -6, 0.2, 12)
  g.restore()
}
