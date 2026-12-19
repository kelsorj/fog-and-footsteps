import * as T from 'three'
import type { Walker } from './physics'
import { Batch, type Point, type V } from './geometry'

// Local x,z, pavement elevation, half-width, lanes and exposed parapets
// (left=1, right=2). Stations follow traffic, including on the lower deck.
type Section = [number, number, number, number, number, number]
type Frame = (offset: number, height?: number) => V
export type ApproachRoad = {
  name: string
  points: Section[]
  fork?: boolean
  covered?: [first: number, last: number]
  stripeRange?: [first: number, last: number]
  barrierLinks?: [station: number, parent: number, parentStation: number][]
  supports: [index: number, left: number, right: number][]
}

const concrete = 0xb6b5ac,
  curb = 0xd3d1c4,
  stripe = 0xf6f4e3,
  asphalt = 0x54575b

// Highway 1 uses one pavement through MacArthur and on both approaches.
// The two surveys run in opposite directions with matching portal samples.
// Walk out to the median barriers, keeping the outer shoulders and lane
// centers fixed. Independent half-widths left cracks on the bends.
export function macArthurMedian(roads: ApproachRoad[]) {
  const edge = new Map<Section, V>()
  const south = roads.find((r) => r.covered && r.name.startsWith('CA 1 Southbound'))
  const north = roads.find((r) => r.covered && r.name.startsWith('CA 1 Northbound'))
  if (!south?.covered || !north?.covered) return edge
  const [start, end] = south.covered
  const sum = start + north.covered[1]
  if (sum !== end + north.covered[0]) return edge
  for (const step of [-1, 1]) {
    for (let i = step < 0 ? start - 1 : start; ; i += step) {
      const a = south.points[i], b = north.points[sum - i]
      if (!a || !b || Math.hypot(a[0] - b[0], a[1] - b[1]) > 11) break
      const center: V = [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2, (a[1] + b[1]) / 2]
      edge.set(a, center)
      edge.set(b, center)
      if ((i < start || i > end) && ((a[5] | b[5]) & 1)) break
    }
  }
  return edge
}

export function westApproach(
  b: Batch,
  scene: T.Scene,
  roads: ApproachRoad[],
  west: Point[],
  title = 'Bay Bridge West Approach',
  surveyed?: Walker,
) {
  const group = new T.Group()
  group.name = title
  // Use a second surface for physics. Striping, light fixtures and other
  // decorative geometry must never lift a walker off the travel lane.
  const walk = surveyed && new Batch(b.terrain, b.materials)
  const median = macArthurMedian(roads)
  const sections: Frame[][] | undefined = roads.some((road) => road.barrierLinks) ? [] : undefined
  for (const { name, points, supports, covered, stripeRange, barrierLinks } of roads) {
    const main = /^(I-80|I-280|US 101|Central Freeway|Presidio Parkway|Presidio Viaduct) (North|South|East|West)bound$/.test(
      name,
    )
    const bus = name.startsWith('Transbay')
    const depth = main ? 1.65 : 1.15
    const angles = points.slice(1).map(([x, z], i) => Math.atan2(z - points[i][1], x - points[i][0]))
    const frames = points.map(([x, z, y, w], i) => {
      // Use the next offshore station to lock both cross sections to the
      // suspension span. All interior joins share a single bisecting axis.
      const a = angles[i - 1],
        c = angles[i]
      let theta: number
      if (i === 0) theta = name === 'I-80 Westbound' ? Math.atan2(z - west[1][1], x - west[1][0]) : c
      else if (i === points.length - 1)
        theta = name === 'I-80 Eastbound' ? Math.atan2(west[1][1] - z, west[1][0] - x) : a
      else theta = Math.atan2(Math.sin(a) + Math.sin(c), Math.cos(a) + Math.cos(c))
      // The adjacent cut-and-cover tunnels have vertical faces at constant x.
      if (surveyed && x > -4680 && (i === 0 || i === points.length - 1))
        theta = Math.cos(theta) < 0 ? Math.PI : 0
      const dx = -Math.sin(theta),
        dz = Math.cos(theta)
      const height = (s: number) => surveyed ? y : Math.max(y, b.at(x + s * dx, z + s * dz) + 0.105)
      const left = height(-w),
        right = height(w)
      const center = median.get(points[i])
      if (center) return (s: number, h = 0): V => {
        if (s >= 0) return [x + s * dx, y + h, z + s * dz]
        const f = -s / w
        return [x + (center[0] - x) * f, y + (center[1] - y) * f + h, z + (center[2] - z) * f]
      }
      return (s: number, h = 0): V => [x + s * dx, left + (right - left) * (s / w + 1) * 0.5 + h, z + s * dz]
    })
    const barrier = (a: Frame, w: number, c: Frame, r: number, side: number, bank: boolean) => {
      const edge = w * side,
        far = r * side
      const face = (x0: number, y0: number, x1: number, y1: number, col: number) =>
        b.quad(
          'flat',
          col,
          a(edge - side * x0, y0),
          c(far - side * x0, y0),
          c(far - side * x1, y1),
          a(edge - side * x1, y1),
        )
      if (bank) face(0.16, -6, 0.16, -depth, 0x96958c)
      walk?.quad('flat', concrete, a(edge, 0), c(far, 0), c(far, 0.86), a(edge, 0.86))
      face(0, -depth, 0, 0.86, concrete)
      face(0, 0.86, 0.28, 0.86, curb)
      face(0.28, 0.86, 0.56, 0, concrete)
      face(0.83, 0.035, 1.02, 0.035, side < 0 && !bus ? 0xe5b348 : stripe)
    }
    if (sections) {
      sections.push(frames)
      for (const [i, parent, j] of barrierLinks ?? []) {
        const mainFrame = sections[parent][j]
        const w = points[i][3], r = roads[parent].points[j][3]
        if (i < points.length / 2) barrier(mainFrame, r, frames[i], w, 1, false)
        else barrier(frames[i], w, mainFrame, r, 1, false)
      }
    }
    let distance = 0
    for (let i = 0; i < points.length - 1; i++) {
      const [x, z, , w, , mask] = points[i]
      const [u, v, , r, lanes, nextMask] = points[i + 1]
      const a = frames[i],
        c = frames[i + 1]
      const len = Math.hypot(x - u, z - v)
      // The carriageway and underside follow the same changing section.
      const tunnel = covered && i >= covered[0] && i < covered[1]
      const joined = median.has(points[i]) && median.has(points[i + 1])
      const pavement = tunnel ? 0x373b40 : bus ? 0x656668 : asphalt
      if (median.has(points[i]) || median.has(points[i + 1])) {
        for (const [l, h] of [[-1, 0], [0, 1]]) {
          b.quad('flat', pavement, a(l * w), a(h * w), c(h * r), c(l * r))
          walk?.quad('flat', asphalt, a(l * w), a(h * w), c(h * r), c(l * r))
        }
      } else {
        b.quad('flat', pavement, a(-w), a(w), c(r), c(-r))
        walk?.quad('flat', asphalt, a(-w), a(w), c(r), c(-r))
      }
      b.quad('flat', 0x827f76, a(w, -depth), a(-w, -depth), c(-r, -depth), c(r, -depth))
      // Fill the short embankments between the street and first pier.
      // Leave the higher sections open for cross streets and other ramps.
      const bank = Math.max(points[i][2] - b.at(x, z), points[i + 1][2] - b.at(u, v)) < 4.3
      for (const side of [-1, 1]) {
        const edge = w * side,
          far = r * side
        if (tunnel || (joined && side < 0)) {
          const s = side < 0 ? 0.1 : 0.35
          b.quad('flat', side < 0 ? 0xe5b348 : stripe,
            a(edge - side * s, .035), c(far - side * s, .035),
            c(far - side * (s + .13), .035), a(edge - side * (s + .13), .035))
          continue
        }
        const open = !(mask & nextMask & (side < 0 ? 1 : 2))
        if (!open) barrier(a, w, c, r, side, bank)
      }
      // Space stripes by arc length so a tight loop has the same rhythm
      // as a long straight section, independent of the OSM node density.
      const between = (s: number, t: number): V => {
        const p = a((w - 0.87) * s, 0.043),
          q = c((r - 0.87) * s, 0.043)
        return [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1]), p[2] + t * (q[2] - p[2])]
      }
      const shared = stripeRange && (i < stripeRange[0] || i >= stripeRange[1])
      for (let k = 1; !shared && k < lanes; k++) {
        const s = (2 * k) / lanes - 1,
          pad = 0.085 / w
        for (let d = -(distance % 10); d < len; d += 10) {
          const from = Math.max(d / len, 0),
            to = Math.min((d + 3.6) / len, 1)
          if (to > from)
            b.quad(
              'flat',
              stripe,
              between(s - pad, from),
              between(s + pad, from),
              between(s + pad, to),
              between(s - pad, to),
            )
        }
      }
      distance += len
      // Keep the original bridge approach together. Divide the longer
      // corridors into independently culled sections for ground views.
      if (points.length > 800 && (i + 1) % 220 === 0) b.build(group)
    }
    for (const [i, left, right] of supports) {
      const at = frames[i],
        half = points[i][3] * 0.78
      // A single central post has a short cap. Paired posts straddle
      // another road and may be asymmetric along the curves.
      const cap = (s: number) => at(s, -depth - 0.51)
      b.rod(concrete, cap(left || -half), cap(right || half), 1.35, 'matte', 'box')
      for (const s of left === right ? [0] : [left, right]) {
        const [x, y, z] = at(s, -depth)
        const foot = b.at(x, z) - 1.5
        if (y > foot) {
          const width = main ? 2.25 : 1.55
          b.post(0xa5a49c, x, foot, z, y - foot, width)
          surveyed?.box(x, (foot + y) / 2, z, width * .83, y - foot, width * .83)
        }
      }
    }
    if (points.length > 800 || name === 'Transbay return') b.build(group)
  }
  b.build(group)
  if (surveyed && walk?.surfaces.size) {
    const geometry = walk.surface('flat').geometry()
    surveyed.ground(new T.Mesh(geometry, b.materials.flat))
    geometry.dispose()
  }
  scene.add(group)
}
