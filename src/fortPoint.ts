import * as T from 'three'
import {
  Batch,
  Wall,
  clamp,
  random,
  white,
  type Building,
  type Point,
  type V,
  type Elevation,
} from './geometry'
import { artwork, path, canvasMaterial } from './waterfrontGeometry'

export type Fort = { exterior: Point[]; court: Point[]; walls: Point[] }
const brick = 0x8b4533,
  coping = 0xc5b9a2,
  charcoal = 0x262829,
  grade = 5.2
// Level the parade ground and sally port without raising the sea wall.
export function gradeFort(t: Elevation) {
  const [west, north, cols, , step] = t.info
  for (let z = -3005; z <= -2920; z += step)
    for (let x = -5620; x <= -5540; x += step) {
      const i = (x - west) / step + (cols * (z - north)) / step
      if (t.values[i] < 2.5) continue
      const blend = clamp(Math.min(x + 5620, -5540 - x, z + 3005, -2920 - z) / 12, 0, 1)
      t.values[i] += (grade - t.values[i]) * blend
    }
}
export function parade(g: CanvasRenderingContext2D, fort: Fort) {
  g.save()
  path(g, fort.exterior)
  g.fillStyle = '#a59886'
  g.fill()
  g.clip()
  g.translate(-5572.87, -2949.29)
  g.rotate(-0.438)
  g.fillStyle = '#766f65'
  for (let j = -55; j < 0; j += 2.5) g.fillRect(-70, j, 140, 0.066)
  for (let i = -60; i <= 46; i += 3) g.fillRect(i, -62, 0.07, 68)
  g.fillStyle = '#baa68e'
  g.fillRect(-2.4, -16, 4.8, 18)
  g.restore()
}

// Brick courses and arched recesses are drawn once for the whole fort.
function masonry(b: Batch) {
  const rnd = random(1861)
  const { g, map, material } = canvasMaterial(512, 512)
  g.fillStyle = '#9c6551'
  g.fillRect(0, 0, 512, 512)
  for (let j = 0; j < 32; j++)
    for (let i = -1; i < 16; i++) {
      const v = Math.floor(rnd() * 27)
      g.fillStyle = 'rgb(' + (130 + v) + ',' + (57 + v) + ',' + (39 + v) + ')'
      g.fillRect(i * 32 + (j % 2) * 16, j * 16, 31, 15)
    }
  map.wrapS = map.wrapT = T.RepeatWrapping
  b.materials['fort-brick'] = material
  return 'fort-brick'
}

function light(b: Batch) {
  const x = -5599.17,
    z = -2971.62
  b.post(coping, x, 18.8, z, 2.1, 4.2)
  for (let i = 0; i < 8; i++) {
    const pt = (j: number, r: number, y: number): V => [
      x + r * Math.cos((j * Math.PI) / 4),
      y,
      z + r * Math.sin((j * Math.PI) / 4),
    ]
    b.rod(charcoal, pt(i, 1.9, 20.6), pt(i, 1.21, 26.2), 0.16)
    b.rod(charcoal, pt(i, 1.9, 20.6), pt(i + 1, 1.21, 26.2), 0.081)
    b.rod(charcoal, pt(i, 1.87, 26.2), pt(i, 1.87, 27.16), 0.067)
    b.rod(charcoal, pt(i, 1.87, 27.16), pt(i + 1, 1.87, 27.16), 0.067)
    b.rod(charcoal, pt(i, 1.13, 26.4), pt(i, 1.13, 28.68), 0.11)
    b.triangle('flat', 0x302f2a, pt(i + 1, 1.45, 28.7), pt(i, 1.45, 28.7), pt(i, 0, 29.75))
  }
  b.post(charcoal, x, 20, z, 6.2, 1.66)
  b.post(charcoal, x, 26, z, 0.35, 4)
  b.post(0xa9c2c2, x, 26.35, z, 2.3, 2.26)
  b.post(charcoal, x, 28.6, z, 0.2, 2.9)
  b.post(charcoal, x, 29.64, z, 0.9, 0.18)
}

// The roof crosses the gate but the ground wall turns into its tunnel.
// The radiused soffit leaves the full width open at pedestrian height.
function entrance(b: Batch, material: string) {
  const w = new Wall(b, -5575, -2948.31, -5570.74, -2950.29)
  const gate = (j: number, h: number, d: number) => w.pt((w.len * j) / 16, h, d)
  for (let i = 0; i < 16; i++) {
    const arch = (j: number) => 8.3 + 1.85 * Math.sqrt(1 - (j / 8 - 1) ** 2)
    const y = arch(i),
      z = arch(i + 1)
    const a = gate(i, y, 0.06),
      c = gate(i + 1, z, 0.06),
      d = gate(i, y, -11.64),
      e = gate(i + 1, z, -11.64)
    b.quad('flat', 0x753928, a, d, e, c)
    b.quad('flat', brick, a, c, gate(i + 1, 19.86, 0), gate(i, 19.86, 0))
    b.quad('flat', brick, e, d, gate(i, 19.86, -11.64), gate(i + 1, 19.86, -11.64))
    b.rod(coping, a, c, 0.38, 'matte', 'box')
  }
  for (const x of [-0.15, w.len + 0.15]) w.ledge(coping, x, 6.8, 0.48, 3.3, 0.67, 0.13)
  w.face(material, white, 0, 11, w.len, 8.8, 0.06, [0, 0, 1.2, 2.2])
  for (const y of [11.5, 15.6]) {
    w.face('flat', charcoal, 1.69, y, 1.28, 2.17, 0.15)
    w.ledge(coping, 2.33, y, 1.6, 0.21, 0.42, 0.11)
    w.ledge(coping, 2.33, y + 2.19, 1.6, 0.21, 0.42, 0.11)
  }
  w.ledge(coping, 2.34, 19.89, 4.8, 0.24, 0.45)
}

export function fortPoint(b: Batch, lots: Building[], f: Fort) {
  lots.push({ id: 'central-fort-point', base: 3, top: 20.1, p: f.walls })
  const material = masonry(b)
  const rings = [f.exterior, f.court]
  const vertices = rings.flat().map(([x, z]): V => [x, 19.42, z])
  const [outer, inner] = rings.map((p) => p.map(([x, z]) => new T.Vector2(x, z)))
  for (const [i, j, k] of T.ShapeUtils.triangulateShape(outer, [inner]))
    b.triangle('flat', 0x746e63, vertices[i], vertices[j], vertices[k])
  const opening = artwork(b, 'fort-vault', 256, 256, (g) => {
    g.beginPath()
    g.moveTo(9, 255)
    g.arc(128, 128, 119, Math.PI, Math.PI * 2)
    g.lineTo(247, 255)
    g.fillStyle = '#251f1d'
    g.fill()
    g.lineWidth = 13
    g.strokeStyle = '#64382b'
    g.stroke()
    g.fillStyle = '#4d3831'
    g.fillRect(26, 165, 204, 90)
  })
  const court = new Set(f.court.map((p) => p.join()))
  const isGate = (w: Wall) =>
    w.len > 11.4 && w.len < 11.9 && Math.abs(w.x + 5575) < 6 && Math.abs(w.z + 2955) < 7
  f.walls.forEach((a, i) => {
    const d = f.walls[(i + 1) % f.walls.length],
      w = new Wall(b, ...a, ...d)
    const passage = isGate(w)
    w.face(material, white, 0, 2, w.len, passage ? 8.3 : 17.88, 0, [0, 0, w.len / 4, passage ? 2.08 : 4.47])
    if (passage || w.len < 0.5) return
    const inside =
      court.has(a.join()) || court.has(d.join()) || (w.z < -2957 && w.z > -2962 && Math.abs(w.x + 5577) < 4)
    w.ledge(coping, w.len / 2, 19.91, w.len + 0.15, 0.24, 0.46)
    if (w.len < 2.7) return
    const bays = Math.max(1, Math.round(w.len / (inside ? 5.3 : 4.5)))
    const step = w.len / bays
    const quarters = w.dz < 0 && w.dx > 0.8
    for (let j = 0; j < bays; j++) {
      const u = step * (j + 0.5)
      for (let level = 0; level < 3; level++) {
        const y = grade + level * 4.52
        if (inside) {
          w.face(opening, white, u - step * 0.45, y, step * 0.9, 4.22, 0.04)
          w.ledge(brick, step * j, y + 2.21, 0.68, 4.48, 0.55, 0.2)
          if (level > 0) {
            w.ledge(coping, u, y, step, 0.19, 0.67, 0.16)
            w.ledge(charcoal, u, y + 1, step, 0.072, 0.09, 0.44)
            for (let post = 0; post < 8; post++)
              w.ledge(charcoal, step * (j + post / 8), y + 0.5, 0.05, 1, 0.055, 0.45)
          }
        } else {
          const width = quarters ? 1.17 : 1.12,
            h = quarters ? 2.08 : 1.36,
            sill = y + 1.06
          w.face('flat', charcoal, u - width / 2, sill, width, h, 0.06)
          w.ledge(coping, u, sill, width + 0.32, 0.18, 0.34, 0.08)
          w.ledge(coping, u, sill + h, width + 0.32, 0.18, 0.34, 0.08)
          if (quarters) {
            w.ledge(0x846f56, u, sill + h / 2, 0.07, h, 0.1, 0.1)
            w.ledge(0x846f56, u, sill + h / 2, width, 0.08, 0.1, 0.1)
          }
        }
      }
    }
  })
  // The brick parapet stands proud of the flat roof. Gun platforms
  // follow the longer walls facing the water.
  for (let i = 0; i < f.exterior.length; i++) {
    const a = f.exterior[i],
      d = f.exterior[(i + 1) % f.exterior.length]
    const w = new Wall(b, ...a, ...d)
    w.ledge(brick, w.len / 2, 19.67, w.len, 0.52, 0.52, -0.22)
    if (w.len < 12 || w.dx > 0.55) continue
    const n = Math.floor(w.len / 8)
    for (let j = 0; j < n; j++) {
      const u = ((j + 0.5) * w.len) / n
      b.post(0x635748, ...w.pt(u, 19.42, -3.7), 0.14, 4.45)
      b.post(0x938372, ...w.pt(u, 19.56, -3.7), 0.09, 3.98)
      b.post(charcoal, ...w.pt(u, 19.65, -3.7), 0.16, 0.84)
    }
  }
  // Two small rooftop stair shelters, located over the ends of the court.
  for (const [x, z] of [
    [-5608.45, -2964.85],
    [-5556.6, -2983.6],
  ]) {
    b.box(0x98674a, x, 20.78, z, 4.2, 2.86, 4.25, 0.44)
    b.box(0x413f39, x, 22.27, z, 4.64, 0.25, 4.69, 0.44)
  }
  entrance(b, material)
  light(b)
}
