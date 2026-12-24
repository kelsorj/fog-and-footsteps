import * as R from '@dimforge/rapier3d-compat'
import { type Batch, type Elevation, type V, random } from './geometry'
import type { Walker } from './physics'
import { canvasMaterial } from './waterfrontGeometry'
import type { MeshLambertMaterial } from 'three'

// Broadway to Vallejo. t is distance north in the game grid. The laser
// profile has eight sloping runs, interrupted by a long mid-block landing.
// Keep the break points separate from the number of visible concrete treads.
const axis = (t: number) => -3227.1 + 0.0373 * (t - 616)
const point = (u: number, t: number, y: number): V => [axis(t) + u, y, -t]
const heading = -Math.atan(0.0373)
const runs = [
  [613, 615.95, 103.03, 102.93, 0],
  [615.95, 621.8, 102.93, 100.64, 15],
  [621.8, 622.5, 100.64, 100.61, 0],
  [622.5, 628.32, 100.61, 98.42, 15],
  [628.32, 630.2, 98.42, 98.38, 0],
  [630.2, 636, 98.38, 96.17, 15],
  [636, 636.8, 96.17, 96.15, 0],
  [636.8, 642.45, 96.15, 94, 15],
  [642.45, 647.55, 94, 93.89, 0],
  [647.55, 653.25, 93.89, 91.72, 15],
  [653.25, 654.18, 91.72, 91.7, 0],
  [654.18, 659.93, 91.7, 89.57, 15],
  [659.93, 661.95, 89.57, 89.55, 0],
  [661.95, 667.65, 89.55, 87.38, 15],
  [667.65, 668.42, 87.38, 87.36, 0],
  [668.42, 674, 87.36, 85.11, 15],
] as const
const center = 0.52
const mix = (a: number, b: number, f: number) => a + (b - a) * Math.max(0, Math.min(1, f))

// Two pairs of side flights switch direction. The axis of the lower pair
// runs across Lyon, down toward the name plaque, then turns toward Vallejo.
export function lyonHeight(x: number, z: number) {
  if (z > -613 || z < -699 || x < -3239 || x > -3211) return
  const t = -z, u = x - axis(t), w = Math.abs(u - center)
  if (t < 674) {
    for (const [a, b, h, end] of runs)
      if (t >= a && t <= b && w <= (a === 642.45 ? 4.4 : 1.43)) return mix(h, end, (t - a) / (b - a))
    return
  }
  if (w > 9.35) return
  if (t < 679.5) {
    if (w > 6.55) return mix(85.11, 83.36, (t - 675.85) / 3.65)
    return t <= 678.15 ? 85.11 : 83.36
  }
  if (t < 691.2) return 83.36
  if (t < 693.5 || (t < 693.8 && w >= 1.48)) return mix(80.39, 83.36, (w - 1.48) / 5.38)
  if (w <= 1.48) return mix(80.39, 78.2, (t - 693.5) / 4.3)
}

// Shape the underlying five-metre grid below the walks. No extra terrain
// tessellation. Keep the two street pavements and the adjoining lots.
export function gradeLyon(terrain: Elevation) {
  const [ox, oz, width, rows, step] = terrain.info
  if (step !== 5) return
  for (let t = 615; t <= 700; t += 5) {
    for (let x = -3235; x <= -3215; x += 5) {
      const i = (x - ox) / step, j = (-t - oz) / step
      if (i < 0 || i >= width || j < 0 || j >= rows) continue
      const k = i + j * width
      const w = Math.abs(x - axis(t) - center)
      if (t < 675 && w < 6.5) {
        const level = lyonHeight(axis(t), -t)!
        terrain.values[k] = level - (t === 615 ? 0.12 : 0.42)
      } else if (t >= 675 && (w < 10.3 || t <= 685)) {
        // Keep the coarse grid under the switchback, even where a returning
        // flight rises well above the recessed approach in the same cell.
        const approach = x === -3225 || x === -3220
        if (t === 675) terrain.values[k] = 84.35
        else if (t === 680) terrain.values[k] = 82.66
        else if (t === 685) terrain.values[k] = 83.21
        else if (t === 690) terrain.values[k] = approach ? 80.68 : 81.3
        else if (t === 695) terrain.values[k] = approach ? 78.25 : 78.94
        else terrain.values[k] = 78.07
      }
    }
  }
}

export function paintLyon(g: CanvasRenderingContext2D) {
  g.save()
  g.transform(1, 0, 0.0373, -1, axis(0), 0)
  g.fillStyle = '#657444'
  g.fillRect(-9.3, 615, 19.6, 82.4)
  g.fillStyle = '#c2b7a6'
  g.fillRect(-0.91, 613, 2.86, 62)
  g.fillRect(-8.83, 674, 18.7, 19.8)
  g.fillRect(-0.98, 693.5, 3, 6.4)
  g.restore()
}

export function lyonSteps(b: Batch, player?: Walker, owned?: MeshLambertMaterial[]) {
  const parts: R.Collider[] = []
  const verts: number[] = [], indices: number[] = []
  const stone = 0xb7ad99, cap = 0xd6cbb8, gray = 0x988e7f, iron = 0x3d4542
  const box = (c: number, u: number, t: number, h: number, w: number, d: number, height: number) =>
    b.box(c, ...point(u, t, h - height / 2), w, height, d, heading)
  function obstacle(u: number, t: number, h: number, w: number, d: number, height: number) {
    if (player) parts.push(player.box(...point(u, t, h - height / 2), w, height, d, heading))
  }
  function ramp(l: number, r: number, a: number, c: number, h: number, y: number, side = false) {
    const k = verts.length / 3
    verts.push(...point(l, a, h), ...point(r, a, side ? y : h), ...point(r, c, y), ...point(l, c, side ? h : y))
    indices.push(k, k + 1, k + 2, k, k + 2, k + 3)
  }
  function landing(l: number, r: number, a: number, c: number, h: number, depth = 1.1) {
    box(stone, (l + r) / 2, (a + c) / 2, h, r - l, c - a, depth)
    ramp(l, r, a, c, h, h)
  }
  function flight(u: number, width: number, a: number, c: number, h: number, y: number, count: number, betweenLandings = false) {
    ramp(u - width / 2, u + width / 2, a, c, h, y)
    const run = (c - a) / (count || 1)
    // At Vallejo the landing itself supplies the first edge. The thirteen
    // intermediate treads divide the full drop into fourteen equal rises.
    if (betweenLandings) box(cap, u, a - 0.009, h + 0.003, width, 0.047, 0.025)
    for (let j = 0; j < (count || 1); j++) {
      const f = betweenLandings ? (j + 1) / (count + 1) : (j + 0.5) / (count || 1)
      const top = mix(h, y, f)
      box(count && j % 3 === 0 ? 0xb4aa98 : stone, u, a + run * (j + 0.5), top, width, run + 0.002, betweenLandings ? 1.75 : 1.15)
      if (count) box(cap, u, a + run * (j + 1) - 0.009, top + 0.003, width, 0.047, 0.025)
    }
    if (!count) {
      // Return the centre rail and kerbs over the short pauses only.
      if (c - a < 2) {
        b.rod(iron, point(u, a, h + 0.94), point(u, c, y + 0.94), 0.053)
        for (const edge of [u - width / 2, u + width / 2])
          b.rod(cap, point(edge, a, h + 0.24), point(edge, c, y + 0.24), 0.26, 'matte', 'box')
      }
      return
    }
    for (const edge of [u - width / 2, u + width / 2]) {
      const railX = count === 15 ? u : edge
      b.rod(cap, point(edge, a, h + 0.24), point(edge, c, y + 0.24), 0.26, 'matte', 'box')
      if (railX === u && edge > u) continue
      b.rod(iron, point(railX, a, h + 0.94), point(railX, c, y + 0.94), 0.053)
      for (let j = 0; j <= 4; j++) {
        b.post(iron, ...point(railX, mix(a, c, j / 4), mix(h, y, j / 4) - 0.18), 1.12, 0.047)
      }
    }
  }
  function balustrade(l: number, r: number, t: number, h: number) {
    const n = Math.round((r - l) / 0.25)
    const mid = (l + r) / 2
    box(gray, mid, t, h + 0.19, r - l, 0.35, 0.22)
    box(cap, mid, t, h + 1.04, r - l, 0.38, 0.14)
    for (let j = 0; j <= n; j++) {
      const u = mix(l, r, j / n)
      if (j % 12 === 0 || j === n) {
        box(stone, u, t, h + 1.08, 0.42, 0.42, 1.12)
        box(cap, u, t, h + 1.16, 0.5, 0.5, 0.1)
      } else {
        b.post(cap, ...point(u, t, h + 0.18), 0.76, 0.099)
        b.post(stone, ...point(u, t, h + 0.31), 0.22, 0.152)
      }
    }
    obstacle(mid, t, h + 1.07, r - l, 0.34, 1.16)
  }
  for (const [a, end, h, y, n] of runs) {
    flight(center, a === 642.45 ? 8.8 : 2.86, a, end, h, y, n)
  }
  for (const side of [-1, 1]) {
    const u = center + side * 3.7
    box(gray, u, 645, 94.4, 0.53, 2.8, 0.5)
    box(cap, u, 645, 94.46, 0.57, 2.85, 0.09)
    obstacle(u, 645, 94.46, 0.57, 2.85, 0.56)
    const q = center + side * 5.43
    balustrade(q - 3.58, q + 3.58, 615, 102.99)
  }

  // The upper terrace ends at a stone overlook. Turn outwards on
  // either side, then descend along the ends of the planted border.
  landing(-8.83, 9.87, 674, 675.85, 85.11)
  landing(-6.03, 7.07, 675.85, 678.15, 85.11, 2.2)
  balustrade(-2.1, 3.15, 677.97, 85.11)
  landing(-8.83, 9.87, 678.15, 679.5, 83.36)
  landing(-8.83, 10.04, 679.5, 691.2, 83.36, 2.85)
  for (const side of [-1, 1]) {
    flight(center + side * 7.95, 2.8, 675.85, 679.5, 85.11, 83.36, 11)
    // The lower pair runs east and west along the face of the wall.
    const l = center + 1.48 * side, r = center + 6.86 * side
    landing(Math.min(r, center + side * 9.35), Math.max(r, center + side * 9.35), 691.2, 693.8, 83.36, 3.6)
    ramp(Math.min(l, r), Math.max(l, r), 691.2, 693.8, side > 0 ? 80.39 : 83.36, side > 0 ? 83.36 : 80.39, true)
    for (let k = 0; k < 17; k++) {
      const u = mix(l, r, (k + 0.5) / 17), h = mix(80.39, 83.36, (k + 0.5) / 17)
      box(stone, u, 692.5, h, 5.38 / 17 + 0.003, 2.6, 3.65)
      box(cap, u, 693.68, h + 0.48, 0.32, 0.26, 1.21)
    }
    b.rod(iron, point(l, 693.67, 81.35), point(r, 693.67, 84.32), 0.05)
    for (let i = 0; i <= 4; i++) b.post(iron, ...point(mix(l, r, i / 4), 693.67, mix(80.48, 83.45, i / 4)), 0.87, 0.05)
    obstacle(center + side * 5.41, 693.68, 84.34, 7.76, 0.22, 5.1)
  }
  // Vallejo faces a retaining wall, not a path over the flower bed.
  box(0xa99d85, center, 691.1, 83.36, 13.65, 0.28, 3.54)
  obstacle(center, 691.1, 83.37, 13.65, 0.28, 3.54)
  balustrade(center - 6.79, center + 6.79, 690.96, 83.36)
  landing(center - 1.48, center + 1.48, 691.2, 693.5, 80.39, 1.54)
  // Mapillary 115499394153395 and 3023318597960820 show all 14 risers.
  flight(center, 2.96, 693.5, 697.8, 80.39, 78.2, 13, true)
  // Lap the level contact surface 1 cm under the last riser so that
  // a downward ray cannot slip through the shared edge at city scale.
  box(stone, center, 698.4, 78.2, 2.98, 1.2, 1.1)
  ramp(center - 1.49, center + 1.49, 697.79, 699, 78.2, 78.2)
  b.rod(iron, point(center, 693.5, 81.33), point(center, 697.8, 79.14), 0.049)
  for (const t of [693.5, 695.65, 697.8]) b.post(iron, ...point(center, t, 80.2 - (2.19 / 4.3) * (t - 693.5)), 1.13, 0.052)
  for (const side of [-1, 1]) {
    const u = center + side * 1.55
    box(stone, u, 697.81, 78.95, 0.49, 0.56, 0.9)
    box(cap, u, 697.81, 79.02, 0.57, 0.62, 0.09)
  }
  // The clipped island leaves two side passages. The taller plants at
  // its corners are outside the landing and the gate at the east edge.
  const rng = random(26887000)
  function bush(u: number, t: number, h: number, size: number) {
    const tone = [0x485d27, 0x566932, 0x365133, 0x688043][Math.floor(rng() * 4)]
    b.solid('crown', tone, ...point(u, t, h + size * 0.34),
      size * 1.33, size * 1.26, size * 1.19, rng() * 4)
    // Reuse the tree atlas. Leaf cards break the silhouette of the larger
    // shrubs, without adding individual meshes or another material.
    if (size > 0.9) {
      for (const a of [0, 2.1, 4.2]) {
        const angle = a + (t % 0.61) * 2 + Math.PI
        const x = Math.sin(angle), z = Math.cos(angle)
        const leaf = (f: number, y: number) => point(
          u + size * (x * 0.57 + z * f), t + size * (z * 0.57 - x * f), h + y * size,
        )
        b.quad('leaves', 0x738551, leaf(-0.73, -0.13), leaf(0.73, -0.13),
          leaf(0.73, 1.09), leaf(-0.73, 1.09), undefined, 0.58)
      }
    }
  }
  function border(l: number, r: number, a: number, end: number, h: number) {
    const mid = (l + r) / 2, t = (a + end) / 2
    box(0x3a5628, mid, t, h + 0.44, r - l, end - a, 0.49)
    for (let i = l + 0.22; i < r; i += 0.42)
      for (let j = a + 0.22; j < end; j += 0.42) bush(i, j, h + 0.06, 0.46 + rng() * 0.14)
  }
  for (let i = 0; i < 3; i++) {
    const w = 5.15 - 1.52 * i, d = 3.04 - 0.89 * i
    const h = 83.36 + 0.18 * i
    box(0x66543e, center, 684.8, h + 0.08, w * 2, d * 2, 0.31)
    for (const sign of [-1, 1]) {
      const a = center + sign * (w - 0.21), c = 684.8 + sign * (d - 0.21)
      border(a - 0.21, a + 0.21, 684.8 - d + 0.42, 684.8 + d - 0.42, h)
      border(center - w, center + w, c - 0.21, c + 0.21, h)
    }
  }
  obstacle(center, 684.8, 84.2, 10.3, 6.08, 1.02)
  for (const a of [-4.05, 5.09]) for (const t of [682.32, 687.28]) {
    bush(a, t, 83.64, 1.29)
  }
  for (let j = 0; j < 76; j++) {
    const angle = rng() * 2 * Math.PI
    const u = center + Math.cos(angle) * (1.6 + rng() * 2.84), t = 684.8 + Math.sin(angle) * (0.78 + rng() * 1.27)
    b.solid('crown', [0xd59772, 0xf3d98e, 0xb04745, 0xedc4a8][j % 4],
      ...point(u, t, 83.94 + rng() * 0.19), 0.18, 0.15, 0.18)
  }
  // Ornamental center and stone plinth at the measured high point.
  box(cap, center, 684.8, 84.18, 1.12, 1.12, 0.7)
  box(gray, center, 684.8, 84.28, 1.3, 1.3, 0.11)
  // A plain gold heart marks the artwork in the flower bed. Use two
  // rings and the shared vertex color batch, with no copy of the painted image.
  const outline = [
    [0, 0.31], [0.19, 0.49], [0.39, 0.51], [0.56, 0.42], [0.64, 0.24], [0.62, 0.06],
    [0.5, -0.13], [0.25, -0.35], [0, -0.53], [-0.25, -0.35], [-0.5, -0.13], [-0.62, 0.06],
    [-0.64, 0.24], [-0.56, 0.42], [-0.39, 0.51], [-0.19, 0.49],
  ]
  for (const s of [-1, 1]) {
    const ring = (i: number, f: number, d: number) => {
      const [u, y] = outline[(outline.length + s * i) % outline.length]
      return point(center + u * f, 684.8 + s * d, 84.81 + y * f)
    }
    for (let i = 0; i < outline.length; i++) {
      b.quad('flat', 0xdb9943, ring(i, 1, 0), ring(i + 1, 1, 0),
        ring(i + 1, 0.79, 0.18), ring(i, 0.79, 0.18))
      b.triangle('flat', 0xe7ad5a, ring(i, 0.79, 0.18), ring(i + 1, 0.79, 0.18), ring(i, 0, 0.26))
    }
    const q = center + s * 5.43
    border(q - 3.5, q + 3.5, 614.17, 614.78, 103.05)
    for (let j = -3; j <= 3; j++) bush(q + j, 614.43, 103.08, 1.03)
    const m = center + s * 4.55
    border(m - 1.68, m + 1.68, 676.25, 678.8, 85.11)
    obstacle(m, 677.51, 86.2, 3.36, 2.51, 3.3)
    for (let j = 0; j < 4; j++) bush(m + (j - 1.5) * 0.61, 677.5, 85.09, 1.72 + rng() * 0.47)
    for (let t = 615.6; t < 674; t += 0.61) {
      const u = center + s * (t > 642 && t < 647.5 ? 5.05 : 1.9)
      const h = lyonHeight(axis(t) + center, -t)!
      bush(u, t, h + 0.17, 0.93 + 0.15 * rng())
      for (let j = 0; j < 2; j++) {
        const q = center + s * (Math.abs(u - center) + 0.8 + 3.15 * rng())
        bush(q, t, b.at(axis(t) + q, -t), 0.61 + 0.61 * rng())
      }
    }
    for (let j = 0; j < 60; j++) {
      const t = 694 + 3.5 * rng(), u = center + s * (3.19 + rng() * 4.52)
      const h = mix(80.14, 78.3, (t - 694) / 3.5)
      bush(u, t, h, 1.25 + rng() * 1.2)
    }
  }
  // Resolve the main approach name on the inset sign panel
  // without a separate material or draw call per letter.
  if (owned && typeof document !== 'undefined') {
    const { g, material } = canvasMaterial(512, 64)
    g.fillStyle = '#3a372e'
    g.fillRect(0, 0, 512, 64)
    g.textAlign = 'center'
    g.font = 'bold 42px Georgia,serif'
    g.fillStyle = '#dfc995'
    g.fillText('L Y O N   S T R E E T', 256, 48, 470)
    b.materials['lyon-name'] = material
    owned.push(material)
    const at = (u: number, y: number) => point(center + u, 691.26 - 0.0373 * u, y)
    b.quad('lyon-name', 0xffffff, at(0.86, 82.38), at(-0.86, 82.38), at(-0.86, 82.6), at(0.86, 82.6))
  }
  if (player) parts.push(player.world.createCollider(R.ColliderDesc.trimesh(
    new Float32Array(verts), new Uint32Array(indices), R.TriMeshFlags.FIX_INTERNAL_EDGES,
  )))
  return parts
}
