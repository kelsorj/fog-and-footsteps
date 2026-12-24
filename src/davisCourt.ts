// The Gateway has one delivery entrance at Jackson. The continuous curb
// line at Washington faces a pedestrian plaza with a fountain.
import { type Batch, type Point, type V } from './geometry'
import { type Part } from './houseDetails'

export function courtPaving(g: CanvasRenderingContext2D, near: boolean) {
  g.save()
  g.fillStyle = '#958e85'
  g.fillRect(1019, -396.83, 23, 89.65)
  g.fillStyle = '#645f59'
  g.fillRect(1026.06, -390, 8.62, 56.7)
  g.fillStyle = '#c7bda9'
  for (const x of [1025.4, 1034.68]) g.fillRect(x, -390, 0.66, 56.7)
  g.fillStyle = '#b5aea2'
  g.fillRect(1025.4, -396.83, 9.94, 6.83)
  if (near) {
    // Joints are baked into the existing ground atlas.
    g.strokeStyle = '#342f2933'
    g.lineWidth = 0.067
    g.beginPath()
    for (let z = -389.75; z < -333.3; z += 0.34) {
      g.moveTo(1026.06, z)
      g.lineTo(1034.68, z)
    }
    g.stroke()
  }
  g.restore()
}

const steel = 0x817e75,
  graphite = 0x353433
function rect(parts: Part[], x: number, z: number, u: number, v: number, base: number, top: number) {
  const p: Point[] = [
    [x, z],
    [x, v],
    [u, v],
    [u, z],
  ]
  parts.push({ p, base, top })
}

// The open center is visible from both ends of the court. Build the ring
// and its reveal in the shared mesh, retaining a solid base for walking.
function fountain(b: Batch, parts: Part[], near: boolean) {
  const x = 1030.26,
    z = -322.04,
    y = 5.52,
    radius = 0.99,
    half = 1.91
  const ground = b.at(x, z)
  b.post(0x81745f, x, ground - 0.25, z, 0.45, 5.1)
  b.post(0x697979, x, ground + 0.19, z, 0.02, 4.84)
  rect(parts, x - 1.91, z - 0.39, x + 1.91, z + 0.39, ground - 0.2, 7.43)
  const p: Point[] = []
  const count = near ? 32 : 16
  function pt(i: number, d: number, outer: boolean): V {
    const a = (i * 2 * Math.PI) / count
    const c = Math.cos(a),
      s = Math.sin(a)
    const r = outer ? half / Math.max(Math.abs(c), Math.abs(s)) : radius
    return [x + c * r, y + s * r, z + d]
  }
  for (let i = 0; i < count; i++) {
    const a = pt(i, 0.38, true),
      e = pt(i + 1, 0.38, true)
    const c = pt(i, 0.38, false),
      f = pt(i + 1, 0.38, false)
    const u = pt(i, -0.38, true),
      v = pt(i + 1, -0.38, true)
    const l = pt(i, -0.38, false),
      r = pt(i + 1, -0.38, false)
    b.quad('flat', 0x8d7967, a, e, f, c)
    b.quad('flat', 0x8d7967, v, u, l, r)
    b.quad('flat', 0x645140, c, f, r, l)
    b.quad('flat', 0x786a58, a, u, v, e)
    const t = (i * 2 * Math.PI) / count
    p.push([x + 2.5 * Math.cos(t), z - 2.5 * Math.sin(t)])
  }
  parts.push({ p, base: ground - 0.25, top: ground + 0.21 })
  if (!near) return
  for (let i = 1; i < 32; i++) {
    const dy = (i * half) / 16 - half,
      hole = Math.sqrt(Math.max(0, radius * radius - dy * dy))
    for (const sign of [-1, 1]) b.box(0x695343, x + (sign * (half + hole)) / 2, y + dy, z, half - hole, 0.038, 0.8)
  }
}

// Jackson looking south, with the plaza behind the transverse skywalk.
// The 2023 survey puts the deck at 9.95 m and the fountain top at 7.43 m.
export function davisCourt(b: Batch, near: boolean) {
  const parts: Part[] = []
  const x = 1030.35,
    z = -371.02
  b.box(0xaaa59c, x, 9.62, z, 24.4, 0.65, 3.34)
  rect(parts, 1018.15, -372.69, 1042.55, -369.35, 9.295, 9.945)
  for (const edge of [-372.66, -369.38]) {
    b.box(0xd8d5cc, x, 10.93, edge, 24.4, 0.088, 0.1)
    b.box(0x534f4a, x, 9.44, edge, 24.4, 0.09, 0.08)
    for (let k = 0; k <= (near ? 96 : 16); k++)
      b.box(steel, 1018.15 + (k * 24.4) / (near ? 96 : 16), 10.43, edge, 0.045, 1, 0.045)
  }
  fountain(b, parts, near)
  for (const side of [-1, 1]) {
    const px = x + side * 4.65
    for (const v of [-391.8, -388, -384.2, -380.4, -376.6, -372.8, -369, -365.2]) {
      const y = b.at(px, v)
      b.post(steel, px, y - 0.1, v, 1.03, 0.13)
      if (near) b.post(0xcfc8b9, px, y + 0.82, v, 0.065, 0.14)
      rect(parts, px - 0.07, v - 0.07, px + 0.07, v + 0.07, y - 0.1, y + 0.93)
    }
  }
  // Raised planting strip outside the northeast arcade and the low
  // lettered plinth in front of the fountain, both clear of the entries.
  const planter = (u: number, v: number, w: number, d: number, h: number, green: boolean) => {
    const y = b.at(u, v)
    b.box(graphite, u, y + h / 2 - 0.08, v, w, h + 0.16, d)
    if (green) b.solid('crown', 0x4a6029, u, y + h + 0.13, v, w - 0.07, 0.44, d - 0.08)
    rect(parts, u - w / 2, v - d / 2, u + w / 2, v + d / 2, y - 0.16, y + h)
  }
  planter(1037.83, -388.13, 2.31, 8.6, 0.54, true)
  planter(1032.52, -314.19, 6.9, 1.04, 0.68, false)
  for (let k = 0; k < 4; k++) planter(1025.5 + 3.1 * k, -333.59, 1.4, 1.29, 0.57, true)
  return parts
}
