import * as R from '@dimforge/rapier3d-compat'
import { random, type Batch, type Elevation, type Point, type V } from './geometry'
import type { Walker } from './physics'

// North of Vallejo, t increases downhill and u increases toward the houses.
// The 2023 USGS returns resolve two straight grades and the short, gently
// sloping landing. The SF Chronicle (Whiting, 2012) counts 62 risers on each.
const axis = (t: number) => -3227.1 + 0.0373 * (t - 616)
const point = (u: number, t: number, y: number): V => [axis(t) + u, y, -t]
const center = 0.6, half = 1.08
const runs = [
  // t start, t end, upper level, lower level, half-width, risers
  [715.35, 718.65, 77.62, 77.6, 2.25, 0],
  [718.65, 736.1, 77.6, 66.2, half, 62],
  [736.1, 739.5, 66.2, 66, 2.05, 0],
  [739.5, 756.95, 66, 55, half, 62],
  [756.95, 760, 55, 54.48, 1.17, 0],
] as const

export function lowerHeight(x: number, z: number): number | undefined {
  if (z > -715.35 || z < -760 || x < -3226 || x > -3218) return
  const t = -z, offset = Math.abs(x - axis(t) - center)
  for (const [a, b, top, foot, width] of runs) {
    if (t >= a && t <= b && offset <= width) return top + (foot - top) * (t - a) / (b - a)
  }
}

// Leave the surrounding driveways and building toes on the existing grid.
// Only the two columns below the deck need cutting. In particular the two
// concave transitions near t=736 and 757 must clear the 5 m terrain chords.
export function gradeLower(terrain: Elevation) {
  const [ox, oz, width, rows, step] = terrain.info
  if (step !== 5) return
  const levels = [77.56, 76.48, 73.2, 69.94, 66.24, 65.36, 62.31, 59.1, 55.29, 54.44]
  for (let i = 0; i < levels.length; i++) {
    const row = (-715 - i * 5 - oz) / step
    if (row < 0 || row >= rows) continue
    for (const x of [-3225, -3220]) {
      const col = (x - ox) / step
      if (col >= 0 && col < width) terrain.values[row * width + col] = levels[i]
    }
  }
}

// The short mapped lane curves west at Green. The paved apron continues
// uphill on that side, with a separate pedestrian path east of the redwoods.
export function paintLower(g: CanvasRenderingContext2D) {
  g.save()
  g.transform(1, 0, 0.0373, -1, axis(0), 0)
  function fill(color: string, p: Point[]) {
    g.fillStyle = color
    g.beginPath()
    for (const [u, t] of p) g.lineTo(u, t)
    g.fill()
  }
  fill('#665c43', [[-10, 718.4], [9.8, 718.4], [9.8, 736.2], [2.4, 736.2], [2.4, 739.3],
    [9.8, 739.3], [9.8, 756.6], [-10, 756.6]])
  g.fillStyle = '#bcb09e'
  g.fillRect(-1.7, 715, 4.6, 3.8)
  g.fillRect(-0.5, 718.65, 2.2, 38.4)
  g.fillRect(-1.45, 736.1, 4.1, 3.4)
  g.fillRect(-7.7, 756.7, 18, 44.8)
  g.fillRect(6.5, 801.5, 3.8, 1.5)
  fill('#585759', [[-7.7, 757], [-1.8, 757], [1.8, 762], [-1.7, 771], [-3.7, 780],
    [-3.7, 795], [-2.6, 802], [-9.4, 802], [-9.3, 767]])
  fill('#6a5744', [[-1.6, 771], [1.7, 763.5], [5.6, 765], [7.1, 771], [7.3, 799],
    [6.5, 803], [0.1, 803], [-2.5, 801], [-3.5, 794], [-3.5, 780]])
  g.restore()
}

export function lyonLower(b: Batch, walker?: Walker): R.Collider[] {
  const colliders: R.Collider[] = [], vertices: number[] = [], indices: number[] = []
  const randomize = random(717)
  const concrete = 0xbdb3a4, edge = 0xd1c7b4, rail = 0x47514e
  const panel = (color: number, a: V, c: V, d: V, e: V) => b.quad('flat', color, a, c, d, e)
  const guard = (u: number, width: number, a: number, c: number, top: number, foot: number, height: number) => {
    if (!walker) return
    const corners: number[] = []
    for (const offset of [u, u + width]) {
      for (const h of [-0.3, height]) corners.push(...point(offset, a, top + h), ...point(offset, c, foot + h))
    }
    const shape = R.ColliderDesc.convexHull(new Float32Array(corners))
    if (shape) colliders.push(walker.world.createCollider(shape))
  }
  for (const [a, c, top, foot, w, steps] of runs) {
    const l = center - w, r = center + w
    const A = point(l, a, top), B = point(r, a, top), C = point(r, c, foot), D = point(l, c, foot)
    // Ease the two convex crests so a running capsule follows the
    // downhill plane instead of launching horizontally at the first step.
    const crest = 0.65
    const samples = steps ? [a, a + crest / 2, a + crest, c] :
      c === 760 ? [a, c] : [a, c - crest, c - crest / 2, c]
    for (const t of samples) {
      const delta = c === 760 ? 0 : Math.max(0, crest - (steps ? t - a : c - t))
      const h = top + (foot - top) * (t - a) / (c - a) - 0.6 * delta * delta / (4 * crest)
      const k = vertices.length / 3
      vertices.push(...point(l, t, h), ...point(r, t, h))
      if (t !== a) indices.push(k - 2, k - 1, k + 1, k - 2, k + 1, k)
    }
    if (!steps) {
      panel(concrete, A, B, C, D)
      for (const u of [l, r])
        panel(0x968d82, point(u, a, top), point(u, c, foot), point(u, c, foot - 1), point(u, a, top - 1))
      for (const [t, h] of [[a, top], [c, foot]]) {
        panel(0x968d82, point(l, t, h), point(r, t, h), point(r, t, h - 1), point(l, t, h - 1))
      }
      continue
    }
    const drop = (top - foot) / steps, run = (c - a) / steps
    for (let i = 0; i < steps; i++) {
      const t = a + i * run, end = t + run, y = top - i * drop
      const nose = end - 0.035
      panel(i % 3 ? concrete : 0xb9b0a1, point(l, t, y), point(r, t, y), point(r, nose, y), point(l, nose, y))
      panel(edge, point(l, nose, y), point(r, nose, y), point(r, end, y), point(l, end, y))
      // From the foot, every tread above eye level is hidden by its
      // riser. Wrap the light concrete nosing down the exposed face.
      const shade = [0x948b7d, 0xa49989, 0x9b9182, 0x9b9182][i % 4]
      const cap = y - 0.033
      panel(shade, point(r, end, y - drop), point(l, end, y - drop), point(l, end, cap), point(r, end, cap))
      panel(edge, point(r, end, cap), point(l, end, cap), point(l, end, y), point(r, end, y))
    }
    // Solid concrete stringers retain the planted banks. The single metal
    // divider ends at each landing, leaving room to cross between lanes.
    for (const side of [-1, 1]) {
      const u = center + side * w, out = u + side * 0.18
      for (const v of [u, out]) {
        panel(0x9e9587, point(v, a, top - 1.3), point(v, c, foot - 1.3), point(v, c, foot + 0.3), point(v, a, top + 0.3))
      }
      panel(edge, point(u, a, top + 0.3), point(out, a, top + 0.3), point(out, c, foot + 0.3), point(u, c, foot + 0.3))
      for (const [t, h] of [[a, top], [c, foot]])
        panel(concrete, point(u, t, h), point(out, t, h), point(out, t, h + 0.3), point(u, t, h + 0.3))
      guard(Math.min(u, out), 0.18, a, c, top, foot, 0.3)
      for (let t = a + 0.35; t < c; t += 0.71) {
        const y = top - (top - foot) * (t - a) / (c - a)
        const h = 0.93 + randomize() * 0.65
        b.solid('crown', randomize() > 0.5 ? 0x546331 : 0x415529,
          ...point(out + side * 0.56, t, y + h * 0.36), 1.05, h * 1.4, 1.38, randomize())
        for (const tilt of [0.04, 0.4]) {
          const leaf = (v: number, dy: number) =>
            point(out + side * (0.04 + dy * tilt), t + v, y + dy - v * 0.52)
          b.quad('leaves', tilt > 0.2 ? 0x8e9d6a : 0x718b50, leaf(-0.65, 0.1), leaf(0.65, 0.1),
            leaf(0.65, h + 0.14), leaf(-0.65, h + 0.14), undefined, 0.55)
        }
      }
    }
    guard(center - 0.03, 0.06, a, c, top, foot, 1)
    b.rod(rail, point(center, a, top + 1.01), point(center, c, foot + 1.01), 0.052)
    for (let i = 0; i <= 10; i++) {
      const t = a + i * (c - a) / 10, y = top - i * (top - foot) / 10
      b.post(rail, ...point(center, t, y - 0.02), 1.03, 0.045)
    }
  }
  // Smooth contact planes follow the measured grades. A capsule cannot
  // reliably autostep 62 times in succession on a 28 cm horizontal tread.
  if (walker) {
    colliders.push(walker.world.createCollider(R.ColliderDesc.trimesh(
      new Float32Array(vertices), new Uint32Array(indices), R.TriMeshFlags.FIX_INTERNAL_EDGES,
    )))
  }
  // Streetlight on the lip of Vallejo, offset east of the open stair.
  const pole = point(2.63, 717.75, 77.6)
  b.post(0x878783, ...pole, 9.1, 0.18)
  b.post(0x71746e, ...pole, 0.41, 0.31)
  b.rod(0x818680, point(2.63, 717.75, 86.55), point(1.73, 719.5, 86.89), 0.1)
  b.solid('ball', 0xa4a7a1, ...point(1.73, 719.5, 86.84), 0.48, 0.25, 0.81)
  if (walker) colliders.push(walker.box(pole[0], pole[1] + 4.5, pole[2], 0.21, 9, 0.21))

  const leaves = [0x42572f, 0x546633, 0x344928, 0x697041, 0x82805c]
  function shrub(u: number, t: number, size: number, height: number) {
    const x = axis(t) + u, y = b.at(x, -t)
    const color = leaves[Math.floor(randomize() * leaves.length)]
    b.solid('crown', color, x, y + height * 0.38, -t, size, height * 1.4, size, randomize() * 3)
  }
  for (const side of [-1, 1]) {
    // Preserve the side path from the middle landing to the east.
    for (let t = 719; t < 756; t += 1.45) {
      if (side > 0 && t > 734.5 && t < 740.5) continue
      for (let i = 0; i < 3; i++) {
        const u = center + side * (3.1 + i * 2.15 + randomize() * 0.6)
        shrub(u, t + randomize() * 0.6, 2.3, 1.15 + randomize() * 1.3)
      }
    }
  }
  // Redwoods above the existing shorter street trees. Their two groups
  // peak about 38 m and 48 m above the planted island in the USGS cloud.
  for (const [u, t, height] of [[4.9, 776.5, 38], [2.5, 786.6, 48]]) {
    const x = axis(t) + u, y = b.at(x, -t)
    b.solid('trunk', 0x664539, x, y + height * 0.43, -t, 1.5, height * 0.9, 1.5)
    if (walker) colliders.push(walker.box(x, y + 4, -t, 1.13, 9, 1.13))
    for (let j = 0; j < 24; j++) {
      const h = (j + 1) / 24, radius = 2.9 - h * 2.6
      const a = j * 2.4
      b.solid('crown', j % 3 === 0 ? 0x273d2c : 0x334a32, x + radius * Math.cos(a),
        y + height * (0.31 + h * 0.62), -t + radius * Math.sin(a),
        5.6 - h * 2.4, 8.4, 5.8 - h * 2.4, a)
    }
  }
  for (let j = 0; j < 46; j++) {
    const t = 766 + randomize() * 36
    const u = t < 774 ? 1.6 + 3.2 * randomize() : -1.65 + 7.1 * randomize()
    shrub(u, t, 1.1 + randomize(), 0.65 + randomize())
  }
  return colliders
}
