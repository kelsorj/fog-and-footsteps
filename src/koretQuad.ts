// Metres along Gene Friend Way and down Fifth, from their intersection.
// 2023 USGS CA_SanFrancisco_1_B23. Ground is the low return in a 1.8 m
// disc at each 5 m terrain node. Zero leaves the existing sample intact.
// Canopy maxima locate stands of trees, not individual surveyed trunks.
import type { Batch, Elevation, Point, V } from './geometry'
import type { Part } from './houseDetails'
import survey from './koretSurvey.json'

const angle = Math.atan2(12, 146.15)
const c = Math.cos(angle),
  s = Math.sin(angle)
export function campusPoint(u: number, v: number): Point {
  return [1029.47 + c * u - s * v, 2795.25 + s * u + c * v]
}
export function onQuad(x: number, z: number) {
  const u = (x - 1029.47) * c + (z - 2795.25) * s
  const v = (z - 2795.25) * c - (x - 1029.47) * s
  return u > 0 && u < 134 && v > 0 && v < 104
}
export function quadGrade(t: Elevation) {
  const [x, z, width, height, step] = t.info
  if (step !== 5) return
  survey.groundCm.forEach((row, j) =>
    row.forEach((value, i) => {
      const a = (1030 - x) / step + i,
        b = (2810 - z) / step + j
      if (value && a >= 0 && b >= 0 && a < width && b < height) t.values[b * width + a] = value / 100
    }),
  )
}

export function quadPaving(g: CanvasRenderingContext2D, near: boolean) {
  g.save()
  g.translate(1029.47, 2795.25)
  g.rotate(angle)
  // The three promenades have a broad, flush paved surface. The east
  // edge joins the existing Fourth Street sidewalk, short of the gutter.
  g.fillStyle = '#c7bfb0'
  g.fillRect(-4.9, -4.25, 144.7, 114)
  g.fillStyle = '#b4aa99'
  for (const y of [1.4, 102.5]) g.fillRect(0, y, 139.8, 2.1)
  g.fillRect(-1, 0, 2.2, 104)
  g.fillStyle = '#b7b5aa'
  g.fillRect(5, 10, 126, 88)
  if (near) {
    g.beginPath()
    for (let i = 0; i <= 139; i += 1.8) {
      g.moveTo(i, -4)
      g.lineTo(i, 109)
    }
    for (let j = -4; j < 110; j += 1.8) {
      g.moveTo(-4, j)
      g.lineTo(139, j)
    }
    g.lineWidth = 0.055
    g.strokeStyle = '#8278657a'
    g.stroke()
  }
  g.fillStyle = '#7f9d56'
  g.fillRect(5, 15, 63.8, 81)
  g.fillStyle = '#91ad5c'
  g.beginPath()
  g.moveTo(72.15, 15)
  g.lineTo(130.6, 15)
  g.lineTo(130.6, 73)
  g.quadraticCurveTo(130.6, 95, 109, 95)
  g.lineTo(72.15, 93)
  g.closePath()
  g.fill()
  g.fillStyle = '#e0d8c9'
  g.fillRect(68.8, 12, 3.35, 86)
  // Diffuse shade is baked once in the existing street texture.
  for (const [u, v, h] of survey.canopy) {
    const r = h * 0.45
    const shade = g.createRadialGradient(u, v, 0.15, u, v, r)
    shade.addColorStop(0, 'rgba(36,56,28,.40)')
    shade.addColorStop(1, 'rgba(36,56,28,0)')
    g.fillStyle = shade
    g.fillRect(u - r, v - r, r * 2, r * 2)
  }
  g.restore()
}

// The street renderer accepts [x, z, height] and reuses its leaf texture.
export const quadCanopy: V[] = survey.canopy.map(([u, v, h]) => [...campusPoint(u, v), h])

export function koretQuad(b: Batch, near: boolean) {
  const parts: Part[] = []
  function solid(u: number, v: number, dx: number, dz: number, y: number, top: number) {
    const p: Point[] = [
      campusPoint(u - dx, v - dz),
      campusPoint(u - dx, v + dz),
      campusPoint(u + dx, v + dz),
      campusPoint(u + dx, v - dz),
    ]
    parts.push({ p, base: y - 0.25, top })
  }
  // Match the street trees with inexpensive distant crowns and keep
  // the same trunk positions at both levels of detail.
  for (const [i, [u, v, h]] of survey.canopy.entries()) {
    const [x, z] = campusPoint(u, v),
      y = b.at(x, z)
    solid(u, v, 0.2, 0.2, y, y + 4)
    if (near) continue
    const pine = h > 11
    const radius = Math.min(h * 0.33, 5.1)
    b.post(0x615243, x, y - 0.38, z, h * 0.84, pine ? 0.5 : 0.28)
    for (let j = 0; j < 3; j++) {
      const a = i * 4.11 + j * 2.4,
        r = j === 0 ? 0 : radius * 0.55
      const X = x + Math.cos(a) * r,
        Z = z + Math.sin(a) * r
      const Y = y + h * (j === 0 ? 0.87 : 0.66 + 0.09 * Math.sin(a))
      const w = radius * (j === 0 ? 1.5 : 1.16)
      b.solid(
        'crown',
        (pine ? [0x3b583a, 0x47663c, 0x2b4c39] : [0x6a813f, 0x7d944a, 0x54703e])[(i + j) % 3],
        X,
        Y,
        Z,
        w,
        h * (pine ? 0.35 : 0.44),
        w,
        a,
      )
    }
  }
  // Low, double-sided concrete seats. Locations are approximate.
  for (const u of [14, 30, 46, 61, 82, 98, 114, 126]) {
    for (const v of [13.8, 97.2]) {
      const [x, z] = campusPoint(u, v),
        y = b.at(x, z)
      b.box(0xb6b09e, x, y + 0.23, z, 4.35, 0.6, 1.15, -angle)
      b.box(0xd7cfc0, x, y + 0.53, z, 4.46, 0.13, 1.28, -angle)
      solid(u, v, 2.18, 0.58, y, y + 0.59)
    }
  }
  // Dreamcatcher. Four raking supports, central bearing and open steel
  // rings. The surveyed crown is around 22 m above the vertical datum.
  function point(u: number, v: number, y: number): V {
    const [x, z] = campusPoint(116.64 + u, 57.04 + v)
    return [x, y, z]
  }
  const steel = 0x5e3c2b
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      const start = point(i * 1.94, j * 2, 7.1)
      b.rod(steel, start, point(-i * 0.18, -j * 0.18, 18.35), 0.31, 'matte', 'box')
      solid(116.64 + i * 1.85, 57.04 + j * 1.92, 0.19, 0.19, 7, 12)
      b.rod(steel, point(0, 0, 17.02), point(i * 4.9, j * 0.84, 21.66 + j * 0.59), 0.23, 'matte', 'box')
    }
  b.rod(steel, point(0, 0, 15.38), point(0, 0, 22.36), 0.49)
  b.rod(steel, point(-5.45, 0, 20.92), point(5.45, 0, 20.92), 0.21, 'matte', 'box')
  const count = near ? 26 : 14
  for (const side of [-1, 1]) {
    const ring = (i: number) =>
      point(
        side * 3.85 + 1.55 * Math.cos((i * 2 * Math.PI) / count),
        side * 0.16,
        19.57 + 1.55 * Math.sin((i * 2 * Math.PI) / count),
      )
    for (let i = 0; i < count; i++) b.rod(0x4e372b, ring(i), ring(i + 1), 0.14)
  }
  return parts
}

// Gene Friend Way east of Fourth. The vehicle centerline runs through a
// double row of trees, south of the pedestrian mall and two steel plates.
// Both terrain tiles use the same origin so the joints line up at x=1250.
export function friendPaving(g: CanvasRenderingContext2D, near: boolean) {
  g.save()
  g.translate(1175.62, 2807.24)
  g.rotate(angle)
  g.fillStyle = '#c7bba9'
  g.fillRect(5.4, -30, 128, 47.6)
  g.fillStyle = '#97948e'
  g.fillRect(5.4, -22.1, 127, 10.6)
  g.fillStyle = '#b19c80'
  g.fillRect(12, -9.8, 118, 13.2)
  g.fillStyle = '#827255'
  for (const x of [12, 51, 95]) {
    const width = x === 51 ? 38 : 33
    g.fillRect(x, -6.8, width, 3.2)
    g.fillRect(x, -1.1, width, 2.7)
  }
  if (near) {
    g.fillStyle = '#a89e8e'
    for (let x = 6.6; x < 133; x += 2.4) {
      g.fillRect(x, -29.7, 0.065, 7.6)
      g.fillRect(x, 3.4, 0.065, 14.2)
    }
    g.fillStyle = '#ddd4c8'
    for (const v of [-22.1, -11.6, 3.4]) g.fillRect(5.4, v, 127, 0.2)
  }
  g.restore()
}
