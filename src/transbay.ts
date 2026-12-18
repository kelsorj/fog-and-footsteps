import * as T from 'three'
import { Batch, random, roof, white, type Point, type V } from './geometry'
import { outline, paint, plan, type RoofPark } from './openSpaces'
import { canvasMaterial, top, rim } from './waterfrontGeometry'

// This is a suspended structure. Keep the routing layer, ground textures
// and pedestrian clearance underneath independent of the gardens above.
export const deckHeight = 26.6
export function transitCenter(b: Batch, data: RoofPark) {
  const [cx, cz, length, width, angle] = data.frame
  const yaw = Math.PI - angle,
    cs = Math.cos(yaw),
    sn = Math.sin(yaw)
  const uv = ([x, z]: Point): Point => [(x - cx) * cs - (z - cz) * sn, (x - cx) * sn + (z - cz) * cs]
  const pt = (u: number, v: number, y: number): V => [cx + u * cs + v * sn, y, cz - u * sn + v * cs]
  const [edge, ...lights] = data.deck[0]
  const y = deckHeight
  const inset = edge.map((p): Point => {
    const [u, v] = uv(p),
      [x, , z] = pt(u * 0.998, v * 0.74, 0)
    return [x, z]
  })
  roof(b, inset, 13.4, 0x918f88)
  rim(b, inset, 13.4, 22.8, 0x91adb7, 'curtain')
  for (let i = 0; i < edge.length; i++) {
    const j = (i + 1) % edge.length
    const [u, v] = uv(edge[i]),
      [q, r] = uv(edge[j])
    const n = Math.max(1, Math.round(Math.hypot(q - u, r - v) / 4))
    const panel = (a: number, k: number, h: number) => pt(u + (q - u) * a, (v + (r - v) * a) * k, h)
    b.quad('flat', 0x97a6aa, panel(0, 0.74, 14), panel(1, 0.74, 14), panel(1, 1, 25.7), panel(0, 1, 25.7))
    for (let m = 0; m < n; m++) {
      const l = m / n,
        c = (m + 0.5) / n,
        h = (m + 1) / n
      for (const s of [l, h]) {
        b.rod(0xe6e4d9, panel(s, 0.74, 14), panel(c, 1.008, 25.9), 0.29, 'matte', 'box')
        b.rod(0xf4f1e8, panel(s, 1.008, 25.9), panel(c, 0.74, 14), 0.18, 'matte', 'box')
      }
    }
    b.rod(0xeff1ec, panel(0, 1, 26.1), panel(1, 1, 26.1), 1, 'matte', 'box')
    b.rod(0x526460, panel(0, 1, 27.45), panel(1, 1, 27.45), 0.22)
    b.rod(0x526460, panel(0, 1, 26.2), panel(0, 1, 27.55), 0.17)
  }

  // The deck crosses First and Fremont. Reserve each cross street,
  // including its sidewalks, instead of dropping columns at fixed intervals.
  for (let u = -193; u < 210; u += 16) {
    if ([-215, -105, 7, 116, 225].some((a) => Math.abs(a - u) < 13)) continue
    for (const s of [-1, 1]) {
      const [x, , z] = pt(u, s * 10, 0),
        floor = b.at(x, z)
      b.post(0xc3bfb4, x, floor - 1, z, 14.5 - floor, 1.05)
      for (const d of [-1, 1]) b.rod(0xe0ded5, [x, 9.7, z], pt(u + d * 5, s * 12, 13.5), 0.7)
    }
  }

  // Lay out the mapped loop, interior plazas, play area and bus fountain
  // once at 8 texels per metre in the long, narrow roof's own coordinate frame.
  const { g, material } = canvasMaterial(Math.ceil(length * 8), Math.ceil(width * 8))
  g.scale(8, 8)
  g.translate(length / 2, width / 2)
  g.rotate(yaw)
  g.translate(-cx, -cz)
  g.fillStyle = '#729551'
  g.fillRect(cx - length, cz - length, length * 2, length * 2)
  g.lineCap = 'round'
  g.lineJoin = 'round'
  const garden = plan(data)
  for (const [, item] of garden) paint(g, item)
  b.materials['park-loop'] = material
  const triangles = T.ShapeUtils.triangulateShape(
    edge.map((p) => new T.Vector2(...p)),
    [],
  )
  const tex = edge.map((p): Point => {
    const [u, v] = uv(p)
    return [u / length + 0.5, 0.5 - v / width]
  })
  const pos = edge.map(([x, z]): V => [x, y, z])
  for (const [i, j, k] of triangles)
    b.triangle('park-loop', white, pos[i], pos[j], pos[k], [tex[i], tex[j], tex[k]])
  for (const p of lights) {
    rim(b, p, y, y + 0.72, 0xdcdace)
    top(b, p, y + 0.73, 0x608a96)
    for (let i = 0; i < p.length; i++) {
      const a = p[i],
        q = p[(i + 1) % p.length]
      b.rod(0xeeeae0, [a[0], y + 0.8, a[1]], [q[0], y + 0.8, q[1]], 0.25)
    }
  }
  // Keep trunks out of the skylights, lawns, loop and fountain.
  const test = document.createElement('canvas').getContext('2d')!
  const allowed = outline([edge, ...lights, ...(data.grass ?? []).map((r) => r[0])])
  const rng = random(851)
  for (let u = -210; u < 214; u += 3.6) {
    for (const side of [-1, 1])
      for (const row of [0, 1, 2]) {
        const [x, , z] = pt(u + rng() * 2, side * (4 + row * 7 + rng() * 3), 0)
        if (!test.isPointInPath(allowed, x, z, 'evenodd')) continue
        if (
          garden.some(([, f]) => {
            if (!f.width) return test.isPointInPath(f.path, x, z, 'evenodd')
            test.lineWidth = 5
            return test.isPointInStroke(f.path, x, z)
          })
        )
          continue
        const h = 3 + rng() * 6
        b.post(0x695442, x, y, z, h * 0.67, 0.24)
        b.solid(
          'crown',
          [0x4b7736, 0x2c563b, 0x697942, 0x87a44d][Math.floor(rng() * 4)],
          x,
          y + h * 0.73,
          z,
          2 + h * 0.4,
          h * 0.7,
          2 + h * 0.38,
          rng() * 3,
        )
      }
  }
  // Glass entrance pavilion and sunshade on the Mission side of the hall.
  const [x, , z] = pt(69, -10, 0)
  b.box(0x557789, x, 9.4, z, 46, 8, 10, yaw)
  for (let u = 47; u < 94; u += 3) b.box(0xdddeda, ...pt(u, -15.2, 9.4), 0.27, 8.4, 0.44, yaw)
  b.box(0xe5e2d3, ...pt(70, -16.4, 12.1), 48, 0.44, 5, yaw)
}
