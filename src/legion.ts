import * as T from 'three'
import { Batch, clamp, type Building, type Elevation, type Finish, type Point, type V } from './geometry'

// The court axis runs from the rear rotunda to the fountain. Dimensions
// follow OSM 21115818 and its building parts, in local survey metres.
const bearing = -0.5564,
  cx = -8076.85,
  cz = -459.75,
  floor = 116.58
const c = Math.cos(bearing),
  s = Math.sin(bearing)
export function court(u: number, v: number): Point {
  return [cx + c * u - s * v, cz + s * u + c * v]
}
export function courtCrossing(g: CanvasRenderingContext2D, x: number, z: number) {
  if (x > -7980 || x + 250 < -8020 || z > -485 || z + 250 < -530) return
  g.save()
  g.translate(cx, cz)
  g.rotate(bearing)
  g.fillStyle = '#d9cfb8'
  g.fillRect(76, -5, 23, 10)
  g.fillStyle = '#58575a'
  g.fillRect(81, -5, 10, 10)
  g.fillStyle = '#edece2'
  for (let u = 81.25; u < 91; u += 1.15) g.fillRect(u, -5, 0.58, 10)
  g.restore()
}

export function paintCourt(g: CanvasRenderingContext2D, x: number, z: number, w: number, d: number) {
  if (x > cx + 36 || x + w < cx - 36 || z > cz + 36 || z + d < cz - 36) return
  g.save()
  g.translate(cx, cz)
  g.rotate(bearing)
  g.fillStyle = '#d6cbb4'
  g.fillRect(-21, -18, 47, 36)
  g.fillStyle = '#bcae96'
  for (let u = -20; u < 25; u += 2) g.fillRect(u, -18, 0.06, 36)
  for (let v = -18; v < 18; v += 2) g.fillRect(-20, v, 46, 0.06)
  g.restore()
}
const stone = 0xe4dac5,
  ivory = 0xf9f2dd,
  sand = 0xb7a68e,
  copper = 0x85a59b,
  bronze = 0x344238
const sides = [-1, 1]
export function legion(scene: T.Scene, t: Elevation, finish: Finish, lots: Building[]) {
  const [west, north, w, , res] = t.info
  for (let x = -8140; x < -8000; x += res)
    for (let z = -510; z < -400; z += res) {
      const u = c * (x - cx) + s * (z - cz),
        v = c * (z - cz) - s * (x - cx)
      const weight = clamp(Math.min(u + 34, 52 - u, 31 - Math.abs(v)) / 11, 0, 1)
      const i = (x - west) / res + ((z - north) / res) * w
      t.values[i] += (floor - t.values[i]) * weight
    }
  const root = new T.Group()
  root.name = 'Legion of Honor'
  root.position.set(cx, floor, cz)
  root.rotation.y = -bearing
  const b = new Batch(t, finish)
  const solid = (u: number, v: number, width: number, depth: number, h: number) => {
    const a = width / 2,
      d = depth / 2
    lots.push({
      id: 'west-' + lots.length,
      p: [court(u - a, v - d), court(u + a, v - d), court(u + a, v + d), court(u - a, v + d)],
      base: 103,
      top: floor + h,
    })
  }
  function column(u: number, v: number, h: number, diam: number) {
    b.post(stone, u, 0.15, v, h - 0.85, diam)
    for (const [y, r, d] of [
      [0, 1.5, 0.31],
      [0.3, 1.32, 0.23],
      [h - 0.85, 1.22, 0.28],
      [h - 0.58, 1.39, 0.31],
      [h - 0.27, 1.6, 0.27],
    ])
      b.post(ivory, u, y, v, d, diam * r)
    b.box(ivory, u, h - 0.04, v, diam * 1.55, 0.24, diam * 1.55)
  }
  // Three solid wings enclose the open Court of Honor on the west and sides.
  for (const j of sides) {
    const z = j * 24
    solid(-18.5, z, 88, 12.4, 15)
    b.box(stone, -18.5, 2.4, z, 88, 20, 12.4)
    for (const y of [0.3, 10.96, 12.41, 13.03]) b.box(y < 1 ? sand : ivory, -18.5, y, z, 88.9, 0.36, 13.24)
    for (let k = -60; k <= 24; k += 4.2) {
      b.box(ivory, k, 5.51, z + 6.23 * j, 0.5, 11, 0.27)
      b.box(0x7b8984, k + 1.95, 6.79, z + 6.21 * j, 1.9, 3.69, 0.09)
      b.box(sand, k + 1.95, 4.96, z + 6.33 * j, 2.29, 0.19, 0.3)
    }
    for (let k = -56; k < 23; k += 10) {
      b.box(0xb2c3bf, k, 13.32, z, 8.62, 0.88, 7)
      for (let x = -4; x <= 4; x += 2) b.box(ivory, k + x, 13.81, z, 0.14, 0.15, 7.1)
    }
    // Recessed colonnades open onto three sides of the court.
    b.box(stone, 0, 9.33, j * 15.2, 41, 1.55, 5.56)
    b.box(ivory, 0, 10.26, j * 15.2, 41, 0.46, 6.21)
    b.box(0xc2c3b9, 0, 10.6, j * 15.2, 41, 0.28, 5.45)
    for (let k = -19.2; k <= 19.3; k += 3.2) column(k, j * 13.1, 8.6, 0.82)
    b.box(stone, 22.45, 9.32, j * 9.71, 5.32, 1.58, 9.35)
    b.box(ivory, 22.45, 10.24, j * 9.71, 6.02, 0.45, 9.35)
    for (const k of [6.45, 9.67, 12.89, 16.11]) column(24, j * k, 8.6, 0.88)
    solid(22.46, 9.98 * j, 4.5, 8.8, 10)
    for (const k of [6, 9, 12, 15]) b.box(0x43504b, 24.05, 3.21, k * j, 0.16, 6.41, 0.064)
    for (let k = 5.75; k <= 17.4; k += 0.205) b.box(bronze, 23.84, 3.3, k * j, 0.048, 6.6, 0.043)
    for (const h of [0.42, 5.89, 6.26]) b.box(bronze, 23.84, h, 11.5 * j, 0.1, 0.1, 12)
  }
  solid(-41.5, 0, 42, 36, 16.7)
  b.box(stone, -41.5, 2.28, 0, 42, 20, 36)
  b.box(ivory, -41.5, 12.63, 0, 42.8, 0.72, 36.74)
  for (const j of sides) {
    b.quad('flat', copper, [-63, 13, j * 7], [-19.6, 13, j * 7], [-23, 16, 0], [-59, 16, 0])
    b.quad('flat', copper, [-48, 13, 18 * j], [-35, 13, 18 * j], [-41.5, 16, 14 * j], [-41.5, 16, 14 * j])
    for (const z of [10.8, 14.2]) column(-18.6, j * z, 9.6, 1)
    b.box(stone, -17.9, 10.5, j * 12.5, 5, 1.9, 11)
    b.box(0x455653, -20.42, 4.26, j * 11, 0.3, 8.5, 3)
  }
  b.post(stone, -61, 0, 0, 13.6, 13.6)
  b.solid('ball', copper, -61, 13.28, 0, 13.48, 11.8, 13.48)
  b.post(ivory, -61, 19, 0, 1.04, 1.47)
  b.box(stone, -17.4, 11.96, 0, 6.65, 3.36, 15.28)
  b.box(ivory, -17.4, 13.75, 0, 7.12, 0.54, 15.8)
  for (const z of [-5.85, -3.51, -1.17, 1.17, 3.51, 5.85]) column(-14.8, z, 10.4, 1.07)
  for (const z of [-4, 0, 4]) b.box(bronze, -20.42, 4.1, z, 0.32, 8.2, 2.63)
  // Front gate. The arch and pediment have no opaque face across the passage.
  const profile = new T.Shape()
  profile.moveTo(-5.55, 0)
  profile.lineTo(-5.55, 15)
  profile.lineTo(5.55, 15)
  profile.lineTo(5.55, 0)
  profile.lineTo(2.92, 0)
  profile.absarc(0, 6.98, 2.92, 0, Math.PI, false)
  profile.lineTo(-2.92, 0)
  profile.closePath()
  const gate = new T.Mesh(
    new T.ExtrudeGeometry(profile, { depth: 4.85, bevelEnabled: false }),
    new T.MeshLambertMaterial({ color: stone }),
  )
  gate.rotation.y = Math.PI / 2
  gate.position.x = 19.9
  gate.castShadow = true
  root.add(gate)
  for (const j of sides) {
    solid(22.33, 4.24 * j, 4.88, 2.64, 16)
    for (const z of [3.58, 5.07]) column(25.13, z * j, 10.96, 1.01)
  }
  for (const [y, width] of [
    [11, 6.72],
    [11.52, 6.36],
    [13, 6.4],
    [15.28, 5.98],
  ])
    b.box(ivory, 22.69, y, 0, width, 0.41, 12.45)
  for (let i = 0; i < 17; i++) {
    const pos = (k: number): V => [
      24.84,
      6.98 + 3.15 * Math.sin((Math.PI * k) / 17),
      3.15 * Math.cos((Math.PI * k) / 17),
    ]
    b.rod(ivory, pos(i), pos(i + 1), 0.45, 'matte', 'box')
  }
  // Raised panel over the museum doors.
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 104
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#5c5143'
  ctx.textAlign = 'center'
  ctx.font = 'bold 83px Georgia'
  ctx.fillText('HONNEUR ET PATRIE', 512, 83)
  const letters = new T.CanvasTexture(canvas)
  letters.colorSpace = T.SRGBColorSpace
  const plaque = new T.Mesh(
    new T.PlaneGeometry(13.24, 1.34),
    new T.MeshLambertMaterial({ map: letters, alphaTest: 0.42 }),
  )
  plaque.position.set(-14, 11.81, 0)
  plaque.rotation.y = Math.PI / 2
  root.add(plaque)
  // Seated bronze at the mapped location of The Thinker.
  solid(10.37, 0, 2.5, 2.5, 4)
  for (const [y, h, d] of [
    [0.16, 0.32, 2.5],
    [0.78, 1.08, 1.93],
    [1.4, 0.2, 2.23],
  ])
    b.box(sand, 10.37, y, 0, d, h, d)
  b.solid('crown', bronze, 10.12, 2.04, 0, 1.44, 1.26, 1.5)
  b.rod(bronze, [9.96, 2.51, 0], [10.56, 3.32, 0], 0.72)
  b.solid('ball', bronze, 10.91, 3.52, 0, 0.53, 0.61, 0.54)
  for (const j of sides) {
    b.rod(bronze, [10.02, 2.61, j * 0.26], [10.99, 2.56, j * 0.38], 0.36)
    b.rod(bronze, [10.99, 2.56, j * 0.38], [10.72, 1.57, j * 0.38], 0.27)
    b.rod(bronze, [10.49, 3.24, j * 0.37], [11.02, 2.74, j * 0.32], 0.23)
    b.rod(bronze, [11.02, 2.74, j * 0.32], j > 0 ? [11.14, 3.32, 0.11] : [10.69, 2.42, -0.41], 0.18)
  }
  b.build(root)
  scene.add(root)
}
