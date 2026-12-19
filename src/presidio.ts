import * as T from 'three'
import { Batch, clamp, type Elevation, type Finish, type V } from './geometry'
import type { Walker } from './physics'
import type { ApproachRoad } from './westApproach'

type Mouth = {
  x: number
  z: number
  floor: number
  width: number
  inward: number
  slope: number
  girard?: number[]
}
const unit = (v: number) => clamp(v, 0, 1)

// Both tunnel pairs run east-west in game coordinates. A common vertical
// face across each mouth lets adjacent cells share the same terrain cut.
export class ParkwayTunnels {
  readonly mouths: Mouth[] = []
  constructor(
    readonly tubes: ApproachRoad[],
    bridges: ApproachRoad[],
  ) {
    for (const { points: p, fork } of tubes) {
      for (const [a, b] of [
        [p[0], p[1]],
        [p[p.length - 1], p[p.length - 2]],
      ]) {
        if (fork && a === p[0]) continue
        const [x, z, floor, width] = a
        const girard = bridges
          .flatMap((r) => [r.points[0], r.points[r.points.length - 1]])
          .find(([u, v]) => u > x && u - x < 80 && Math.abs(v - z) < 10)
        this.mouths.push({
          x,
          z,
          floor,
          width,
          girard,
          inward: Math.sign(b[0] - x),
          slope: (b[1] - z) / (b[0] - x),
        })
      }
    }
  }
  grade(x: number, z: number, h: number) {
    let weight = 0,
      target = h
    for (const m of this.mouths) {
      const d = (x - m.x) * m.inward
      // The three short eastern approaches rise from the portals to
      // the Girard bridges. Interpolate directly between their abutments.
      if (m.girard && d < 0) {
        const [endX, endZ, endY] = m.girard
        if (x > endX + 7) continue
        const t = unit((x - m.x) / (endX - m.x))
        const offset = Math.abs(z - m.z - (endZ - m.z) * t)
        const blend = unit((m.width + 5 - offset) / 4.3) * unit((endX + 7 - x) / 7)
        if (blend > weight) {
          weight = blend
          target = m.floor - 0.06 + (endY - m.floor - 0.045) * t
        }
        continue
      }
      if (d < -24 || d > 68) continue
      const width = Math.abs(z - m.z - (x - m.x) * m.slope)
      const blend = unit((m.width + 5 - width) / 4.3) * unit((d + 24) / 8) * unit((68 - d) / 11)
      if (blend > weight) {
        weight = blend
        // Western approaches have separate decks.
        const top = m.floor + 7.05
        if (d < 0) target = Math.min(h, m.floor - 0.25)
        else target = top + Math.max(0, h - top) * unit(d / 12)
      }
    }
    return h + (target - h) * weight
  }
  cut(
    x: number,
    z: number,
    tx: number,
    tz: number,
    t: Elevation,
    xyz: number[],
    uv: number[],
    faces: number[],
  ) {
    // Around the staggered west portals a 5 m triangle can span both
    // carriageways. Sample across the median at 1 m intervals, keeping
    // duplicate vertices on the two sides of a mouth for the height jump.
    for (const m of this.mouths) {
      const d = (x + 2.5 - m.x) * m.inward
      if (d < -31 || d > 74 || Math.abs(m.z + (x + 2.5 - m.x) * m.slope - z - 2.5) > m.width + 13) continue
      const edge = this.mouths.find((a) => a.x > x && a.x < x + 5 && Math.abs(a.z - z - 2.5) < a.width + 15)
      if (!edge && !((x >= -4675 && x <= -4595) || (x >= -4050 && x <= -3985))) continue
      const xs = edge ? [x, edge.x, x + 5] : [x, x + 5]
      for (let i = 1; i < xs.length; i++) {
        const first = xyz.length / 3
        for (let k = 0; k <= 5; k++) {
          const v = z + k
          for (const u of [xs[i - 1], xs[i]]) {
            const sample = u === edge?.x ? u + (i === 1 ? -0.001 : 0.001) : u
            xyz.push(u, t.at(sample, v), v)
            uv.push((u - tx) / 250, 1 - (v - tz) / 250)
          }
          const a = first + 2 * k
          if (k < 5) faces.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
        }
      }
      return true
    }
    return false
  }
  build(scene: T.Scene, t: Elevation, finish: Finish, walker: Walker) {
    const group = new T.Group()
    group.name = 'Presidio Parkway portals'
    const b = new Batch(t, finish)
    const walk = new Batch(t, finish)
    const fork = this.tubes.find((r) => r.fork)!
    const parent = this.tubes.find((r) => !r.fork && r.points.some((p) => p[0] === fork.points[0][0]))!
    for (const tube of this.tubes) {
      const p = tube.points
      const dir = Math.sign(p[1][0] - p[0][0])
      const at = (i: number, v: number, h = 0): V => [p[i][0], p[i][2] + h, p[i][1] + dir * v]
      for (let i = 1; i < p.length; i++) {
        const j = i - 1
        const [x, z, , w, lanes] = p[i],
          prev = p[j][3]
        const lane = (u: number, h: number, color: number, width: number) => {
          b.quad(
            'flat',
            color,
            at(j, u * prev - width, h),
            at(j, u * prev + width, h),
            at(i, u * w + width, h),
            at(i, u * w - width, h),
          )
        }
        for (const batch of [b, walk])
          batch.quad('flat', 0x383a3d, at(j, -prev), at(j, prev), at(i, w), at(i, -w))
        b.quad('flat', 0x6c706e, at(j, -prev, 5.65), at(i, -w, 5.65), at(i, w, 5.65), at(j, prev, 5.65))
        if (i % 3 === 1) for (let k = 1; k < lanes; k++) lane((2 * k) / lanes - 1, 0.036, 0xdcdad0, 0.078)
        for (const side of [-1, 1]) {
          // The exit starts inside the main bore. Keep a wall only
          // where its edge is outside the other carriageway.
          const other = tube.fork ? parent : tube === parent ? fork : undefined
          if (
            other &&
            other.points.some(
              (q) => Math.abs(q[0] - x) < 3.9 && Math.abs(q[1] - (z + dir * side * w)) < q[3] + 0.35,
            )
          )
            continue
          const a = side * prev,
            c = side * w
          for (const batch of [b, walk])
            batch.quad('flat', 0xabaeaa, at(j, a), at(i, c), at(i, c, 5.65), at(j, a, 5.65))
          b.quad(
            'flat',
            0x7b8580,
            at(j, a * 0.985),
            at(i, c * 0.985),
            at(i, c * 0.985, 0.9),
            at(j, a * 0.985, 0.9),
          )
          if (i % 2) b.rod(0xffeacc, at(j, a * 0.64, 5.48), at(i, c * 0.64, 5.48), 0.23, 'unlit', 'box')
          lane(side * 0.92, 0.035, side < 0 ? 0xeba941 : 0xebe8db, 0.078)
        }
      }
    }
    for (const { x, z, floor, width: w, inward: d, slope } of this.mouths) {
      b.box(0xbcb3a0, x + d * 0.42, floor + 6.12, z, 1.15, 1, w * 2 + 2.3)
      b.box(0x829361, x + d * 0.55, floor + 6.86, z, 1.2, 0.48, w * 2 + 2.3)
      b.box(0xddd6c8, x - d * 0.27, floor + 7.09, z, 0.53, 0.72, w * 2 + 2.45)
      for (const side of [-1, 1]) {
        b.box(0xaca998, x + d * 0.23, floor + 2.8, z + side * (w + 0.6), 1.25, 7.8, 1.2)
        // Close the exposed cut back to the surrounding hillside.
        const foot: V = [x, floor - 4, z + side * w]
        const back: V = [x, floor - 4, z + side * (w + 4.7)]
        b.quad('flat', 0xaaa48f, foot, back, [x, floor + 1, back[2]], [x, floor + 6.6, foot[2]])
        // Taper the retaining wall along the grade instead of
        // projecting axis-aligned blocks into the outer lanes.
        const wall = (s: number, h: number): V => [
          x - d * s,
          floor + h,
          z - d * s * slope + side * (w + 0.5 + s * 0.12),
        ]
        b.quad('flat', 0xbdb7a6, wall(0, -4), wall(0, 5.7), wall(11, 0.94), wall(11, -4))
        b.rod(0xddd6c8, wall(0, 5.7), wall(11, 0.94), 0.45, 'matte', 'box')
      }
    }
    const mesh = walk.surface('flat').geometry()
    walker.ground(new T.Mesh(mesh, finish.flat))
    mesh.dispose()
    b.build(group)
    scene.add(group)
  }
}
