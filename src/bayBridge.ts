import * as T from 'three'
import type { ApproachRoad } from './westApproach'
import type { Street } from './streetDetail'
import { Batch, Wall, roof, type Point, type V } from './geometry'

export type BaySpan = {
  west: Point[]
  tower: Point
  north: Point[]
  south: Point[]
  ramps: Point[][]
  eastApproach: Point[][]
  oakland: Point[]
  terminals: Point[][]
  stacks: [number, number, number][]
}
const steel = 0x586b79,
  white = 0xe6e9e5,
  concrete = 0xabaeac
type Frame = (side: number, up: number) => V

// Give adjacent slices the same transverse axis even on the curved skyway.
// Heights are approximate, relative to the game's sea plane.
function deck(
  b: Batch,
  path: Point[],
  half: number,
  depth: number,
  color: number,
  grade: (dist: number, length: number) => number,
  spacing = 0,
  bike = false,
  roads: Street[] = [],
) {
  const segments = path.slice(1).map(([x, z], i) => new Wall(b, ...path[i], x, z))
  const length = segments.reduce((a, w) => a + w.len, 0)
  const at = (d: number): Frame => {
    const height = grade(d, length)
    let i = 0
    while (i < segments.length - 1 && d > segments[i].len) d -= segments[i++].len
    const w = segments[i]
    const blend = d / w.len
    const a = segments[Math.max(0, i - 1)],
      c = segments[Math.min(segments.length - 1, i + 1)]
    const nx = w.dx + (1 - blend) * a.dx + blend * c.dx,
      nz = w.dz + (1 - blend) * a.dz + blend * c.dz
    const norm = Math.hypot(nx, nz)
    return (side, up) => [
      w.x + w.dx * d - (side * nz) / norm,
      height + up,
      w.z + w.dz * d + (side * nx) / norm,
    ]
  }
  let start = 0
  for (const w of segments) {
    const count = Math.ceil(w.len / 27)
    for (let i = 0; i < count; i++) {
      const a = at(start + (w.len * i) / count),
        c = at(start + (w.len * (i + 1)) / count)
      const band = (l: number, r: number, y: number, col: number) =>
        b.quad('flat', col, a(l, y), a(r, y), c(r, y), c(l, y))
      band(-half, half, 0, half < 10 ? 0x828585 : half > 12 ? 0x696866 : 0x54575b)
      band(half, -half, -depth, color)
      for (const s of [-1, 1]) {
        const x = s * half
        const y = -s * depth
        b.quad(
          'flat',
          color,
          a(x, Math.min(0, y)),
          c(x, Math.min(0, y)),
          c(x, -Math.max(y, 0)),
          a(x, -Math.max(y, 0)),
        )
        b.rod(color, a(x, 0.36), c(x, 0.36), 1.1, 'matte', 'box')
      }
      if (half >= 10) {
        for (const s of [-1, 1]) band(s * (half - 1.2) - 0.11, s * (half - 1.2) + 0.11, 0.04, white)
        for (const lane of [-3, -1, 1, 3]) {
          const k = lane * (half > 12 ? 2.5 : (half - 1.2) / 5)
          const m = at(start + (w.len * (i + 0.43)) / count)
          b.quad('flat', white, a(k - 0.09, 0.05), a(k + 0.09, 0.05), m(k + 0.09, 0.05), m(k - 0.09, 0.05))
        }
      }
      if (bike) {
        band(half, half + 4.8, 0.32, 0xceccbf)
        b.rod(white, a(half + 4.8, 0.7), c(half + 4.8, 0.7), 0.86, 'matte', 'box')
      }
    }
    start += w.len
  }
  if (spacing) {
    for (let s = spacing; s < length - 10; s += spacing) {
      if (bike || path.at(-1)![0] > 7000) {
        const [x, , z] = at(s)(0, 0)
        if (Math.hypot(x - 4809, z + 1845) < 280) continue
      }
      const w = half > 10 ? 7 : 2.5
      // A regular pitch puts two columns across Healy Avenue. Move a
      // bent along its deck before trying a short offset under its cap.
      const [cx, , cz] = at(s)(0, 0)
      const island = roads.length && cx < 4660 && cz > -2060
      const support = island ? clearSupport(roads, at, s, spacing, length, half, w) : [s, 0]
      if (!support) continue
      const frame = at(support[0]),
        [x, y, z] = frame(support[1], -depth)
      if (y > 1) {
        b.box(concrete, x, (y - 3) / 2, z, w, y + 3, w)
        b.rod(
          concrete,
          frame(-half * 0.68, -depth - 1),
          frame(half * 0.68, -depth - 1),
          Math.min(4, w),
          'matte',
          'box',
        )
        if (half > 10) b.box(0x898b82, x, 0.35, z, w + 4, 2, w + 4)
      }
    }
  }
  return { at, length }
}

const westGrade = (s: number, l: number) => Math.min(69, 45 + s * 0.039, 56 + (l - s) * 0.039)
const eastGrade = (s: number, l: number) => Math.min(59, 4.7 + (l - s) * 0.024)
const southGrade = (s: number, l: number) => eastGrade(s, l) - 9 * Math.max(0, 1 - s / 415)

export function bayTraffic({ west, north, south }: BaySpan) {
  function profile(path: Point[], grade: typeof westGrade, westbound: boolean, width: number) {
    const points: ApproachRoad['points'] = []
    let s = 0
    const lengths = path.slice(1).map(([x, z], i) => Math.hypot(x - path[i][0], z - path[i][1]))
    const length = lengths.reduce((a, b) => a + b, 0)
    for (const [i, d] of lengths.entries()) {
      const [x, z] = path[i],
        [u, v] = path[i + 1]
      const count = Math.ceil(d / 27)
      for (let j = 0; j < count; j++) {
        const f = j / count
        points.push([x + (u - x) * f, z + (v - z) * f, grade(s + d * f, length), width, 5, 3])
      }
      s += d
    }
    points.push([...path.at(-1)!, grade(s, length), width, 5, 3])
    return { name: 'Bay Bridge', points: westbound ? points.reverse() : points }
  }
  return [
    profile(west, westGrade, true, 9.6),
    profile(west, (s, l) => westGrade(s, l) - 9, false, 9.6),
    profile(north, eastGrade, true, 11),
    profile(south, southGrade, false, 11),
  ]
}

function western(b: Batch, { west }: BaySpan) {
  const [approach, a, c, anchor, d, e, rim, portal] = west
  const line = [approach, a, c, anchor, d, e, rim, portal]
  const height = westGrade
  const { at, length } = deck(b, line, 10.8, 2.4, steel, height)
  deck(b, line, 10.8, 2, steel, (s, l) => height(s, l) - 9)
  const stations = line.map((p, i) =>
    line.slice(1, i + 1).reduce((v, q, j) => v + Math.hypot(q[0] - line[j][0], q[1] - line[j][1]), 0),
  )
  const start = stations[1] - 356
  for (const s of [0, 100, 200, start, stations[3], stations[6]]) {
    const f = at(s),
      [x, y, z] = f(0, -11)
    const anchorage = s === stations[3]
    b.box(0x858783, x, (y - 3) / 2, z, anchorage ? 37 : 16, y + 3, anchorage ? 37 : 16, 0.71)
    b.box(0xacada5, x, y - 2.5, z, anchorage ? 42 : 30, 5, anchorage ? 41 : 15, 0.71)
    if (anchorage) for (const side of [-1, 1]) b.box(steel, ...f(14 * side, 5), 4, 12, 34, -0.86)
  }
  for (const index of [1, 2, 4, 5]) {
    const f = at(stations[index]),
      top = 160 - f(0, 0)[1]
    for (const side of [-1, 1]) {
      const [x, , z] = f(side * 13.95, 0)
      b.box(steel, x, 78, z, 6.1, 165, 8, 0.71)
      b.box(0x817f74, x, 2, z, 13, 7, 17, 0.71)
    }
    for (let tier = 0; tier <= 5; tier++) {
      const y = 14 + ((top - 16) * tier) / 5
      b.rod(steel, f(-14, y), f(14, y), 2.5, 'matte', 'box')
      if (tier < 5)
        for (const sign of [-1, 1])
          b.rod(steel, f(-14 * sign, y), f(14 * sign, y + (top - 16) / 5), 1.45, 'matte', 'box')
    }
  }
  for (const side of [-1, 1]) {
    for (let s = 0; s < length; s += 14) {
      const f = at(s),
        g = at(Math.min(s + 14, length)),
        edge = 11.15 * side
      b.rod(steel, f(edge, -1), g(edge, -9), 0.53, 'matte', 'box')
      b.rod(steel, f(edge, -9), g(edge, -1), 0.53, 'matte', 'box')
      b.rod(steel, f(edge, -9), f(edge, -1), 0.68, 'matte', 'box')
    }
    // Two suspensions meet at the concrete center anchorage.
    const spans = [start, ...stations.slice(1, 7)]
    for (let j = 1; j < spans.length; j++) {
      const s = spans[j - 1],
        gap = spans[j] - s,
        steps = Math.ceil(gap / 15)
      const cable = (t: number): V => {
        const frame = at(s + gap * t)
        const bend = j === 2 || j === 5 ? (2 * t - 1) ** 2 : (j % 3 === 1 ? t : 1 - t) ** 2
        return frame(side * 13.95, 6 + (154 - frame(0, 0)[1]) * bend)
      }
      for (let n = 0; n < steps; n++) {
        const t = n / steps
        b.rod(steel, cable(t), cable((n + 1) / steps), 1.65)
        b.rod(steel, at(s + gap * t)(side * 11.15, 0), cable(t), 0.45)
      }
    }
  }
}

function clearSupport(
  roads: Street[],
  frame: (d: number) => Frame,
  s: number,
  spacing: number,
  length: number,
  half: number,
  width: number,
) {
  // Reserve the box diagonal and a shoulder outside the painted lane.
  const radius = width / Math.SQRT2 + 1
  const segments = roads.flatMap(([, w, points]) =>
    points.slice(1).map(([x, z], i) => {
      const [a, b] = points[i],
        dx = x - a,
        dz = z - b
      return { a, b, dx, dz, limit: (radius + w / 2) ** 2 }
    }),
  )
  for (let step = 0; step <= spacing * 0.44; step += 2) {
    for (const d of step ? [s - step, s + step] : [s]) {
      if (d < 10 || d > length - 10) continue
      const at = frame(d)
      for (const side of [0, -half * 0.4, half * 0.4]) {
        const [x, , z] = at(side, 0)
        if (
          segments.every(({ a, b, dx, dz, limit }) => {
            const k = T.MathUtils.clamp(((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1), 0, 1)
            return (x - a - k * dx) ** 2 + (z - b - k * dz) ** 2 >= limit
          })
        )
          return [d, side]
      }
    }
  }
}

function eastern(b: Batch, span: BaySpan, roads: Street[]) {
  const grade = eastGrade
  const north = deck(b, span.north, 12.2, 5.1, white, grade, 155, false, roads)
  const south = deck(
    b,
    span.south,
    12.2,
    5.1,
    white,
    southGrade,
    155,
    true,
    roads,
  )
  for (const approach of span.eastApproach)
    deck(b, approach, 12.2, 1, concrete, (s, l) => 4.7 - (1.5 * s) / l)
  const [x, z] = span.tower
  const axis = new Wall(b, x, z, x + 385, z - 193)
  const position = (u: number, v: number, h: number) => axis.pt(u, h, v)
  b.box(concrete, x, 1, z, 28, 5, 25, axis.yaw)
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      b.rod(white, position(6 * i, 5 * j, 1), position(3.5 * i, 2.7 * j, 160), 4.2, 'matte', 'box')
      for (let k = 0; k < 8; k++) {
        const h = 13 + 20 * k
        b.rod(
          white,
          position(0, 0, h),
          position((6 - h * 0.016) * i, (5 - h * 0.014) * j, h),
          2.5,
          'matte',
          'box',
        )
      }
    }
  for (const [side, road] of [
    [-1, north],
    [1, south],
  ] as const) {
    // Locate the tower on each separate polyline, then fan the cable out to the deck edges.
    let mid = 0,
      dist = Infinity
    for (let s = 0; s < 1150; s++) {
      const [a, , c] = road.at(s)(0, 0),
        m = Math.hypot(a - x, c - z)
      if (m < dist) {
        mid = s
        dist = m
      }
    }
    for (const end of [-180, 385]) {
      const edge = (t: number) => road.at(mid + end * t)(side * 12, 0)
      const cable = (t: number): V => {
        const [a, y, c] = edge(1)
        const u = t * (2 - t)
        const foot = axis.pt(0, 160, side * 3.5)
        const [tipX, , tipZ] = axis.pt(end, 0, side * 3.5)
        const [baseX, , baseZ] = axis.pt(end * t, 0, side * 3.5)
        return [baseX + (a - tipX) * u, y + 2 + (foot[1] - 2 - y) * (1 - t) ** 2, baseZ + (c - tipZ) * u]
      }
      const n = end > 0 ? 27 : 13
      for (let k = 0; k < n; k++) {
        const t = k / n
        b.rod(white, cable(t), cable((k + 1) / n), 1.35)
        if (k) b.rod(white, edge(t), cable(t), 0.52)
      }
      const [a, y, c] = road.at(mid + end)(0, 0)
      b.box(concrete, a, (y - 7) / 2, c, 10, y - 2, 15, 0.46)
    }
  }
  for (const [i, ramp] of span.ramps.entries()) {
    const ground = b.at(...ramp[0]),
      end = b.at(...ramp.at(-1)!)
    deck(
      b,
      ramp,
      3.6,
      1.65,
      concrete,
      (s, l) => {
        const k = s / l
        if (i === 0) return 59 - 6 * Math.sin(Math.PI * k)
        if (i === 1) return Math.max(ground, 14) * (1 - k) + 58 * k
        return 52 + (end - 52) * k
      },
      50,
      false,
      roads,
    )
  }
  for (const ring of span.terminals) roof(b, ring, 2.7, 0x808688)
  for (const [left, right, z] of span.stacks) {
    for (let x = left; x < right - 15; x += 92) {
      const color = [0x835e51, 0x456473, 0x979994, 0x577178][Math.abs(Math.floor(x / 92 + z / 36)) % 4]
      const length = Math.min(right - x, 77)
      b.box(color, x + length / 2, 6, z, length, 7, 16)
    }
  }
  // Small gantry silhouettes along the outer quay, for distant orientation.
  const quay = new Wall(b, 6040, -581, 6612, -852)
  for (let d = 70; d < quay.len; d += 112) {
    for (const side of [-1, 1]) {
      const u = d + side * 12
      b.rod(0x558681, quay.pt(u, 2, 7), quay.pt(u, 76, 24), 4, 'matte', 'box')
      b.rod(0x558681, quay.pt(u, 2, 44), quay.pt(u, 76, 24), 4, 'matte', 'box')
      b.rod(0x558681, quay.pt(u, 76, 24), quay.pt(u, 43, -55), 1.6)
      b.rod(0x547172, quay.pt(u, 43, -55), quay.pt(u, 43, 67), 5, 'matte', 'box')
    }
    quay.ledge(0x578180, d, 43, 30, 10, 28, 27)
  }
}

export function bayBridge(b: Batch, scene: T.Scene, span: BaySpan, roads: Street[]) {
  // Soften the boundary where the extract ends inland. This shoreline provides
  // context for the eastern landing and is separate from the playable SF grid.
  const land = new T.Shape(span.oakland.map(([x, z]) => new T.Vector2(x, -z)))
  const geo = new T.ShapeGeometry(land)
  const coast = new T.MeshLambertMaterial({ color: 0x78887c, transparent: true, depthWrite: false })
  coast.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec2 site;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nsite=position.xy;')
    shader.fragmentShader =
      'varying vec2 site;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      diffuseColor.a *= (1.-smoothstep(9500.,12500.,site.x)) * (1.-smoothstep(2430.,4400.,site.y)) * smoothstep(-1930.,-620.,site.y);
      #include <opaque_fragment>`,
      )
  }
  const backdrop = new T.Mesh(geo, coast)
  backdrop.name = 'Oakland shoreline'
  backdrop.position.y = 2.1
  backdrop.rotation.x = -Math.PI / 2
  scene.add(backdrop)
  for (const [name, make] of [
    ['Bay Bridge', () => western(b, span)],
    ['Bay Bridge East Span', () => eastern(b, span, roads)],
  ] as const) {
    const group = new T.Group()
    group.name = name
    make()
    b.build(group, false)
    scene.add(group)
  }
}
