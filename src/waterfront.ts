import type { HarborTide } from './harborTide'
import { toniFront } from './toniFronts'
import { weillBuilding, weillId } from './ucsfWeill'
import { onQuad, quadGrade } from './koretQuad'
import * as T from 'three'
import { Batch, Wall, type Building, type Point, type Elevation, type Finish, white } from './geometry'
import { ferryBuilding, ferryLocal, terminal } from './ferryBuilding'
import { oraclePark } from './oraclePark'
import { harborPier } from './missionHarbor'
import { lettering, path, top, rim } from './waterfrontGeometry'
import type { Walker } from './physics'

export type WaterfrontData = {
  lots: { id: string; p: Point[]; height: number; style: string }[]
  omit: string[]
  field: Point[]
  stadium: Point[]
  plaza: Point[]
  piers: Point[][]
  arena: Point[][]
  creek: Point[]
  parks: Point[][]
  lawns: Point[][]
  walks: Point[][]
  paving: Point[][]
  trees: Point[]
  parking: Point[]
}
const inBounds = (x: number, z: number) =>
  (x > 1180 && x < 1690 && z > -330 && z < 60) || (x > 440 && x < 1770 && z > 1580 && z < 3360)
// Local frame of each bascule span. Keep the ground under the deck wet.
const crossings = [
  { x: 1380, z: 1941, angle: Math.atan2(82, 35), width: 23.2, length: 76 },
  { x: 1164.22, z: 2098.95, angle: Math.atan2(47, 33), width: 19.4, length: 76 },
  // Islais Creek. The T runs on Third Street, west of the freight bridge.
  { x: 1122, z: 5197, angle: Math.atan2(67, -5.6), width: 29, length: 86 },
  { x: 1218, z: 5198, angle: Math.atan2(159, -13.2), width: 11, length: 172 },
].map((c) => ({ ...c, dx: Math.cos(c.angle), dz: Math.sin(c.angle) }))
const roadLevel = 4.12
export function creekDeck(x: number, z: number) {
  if (x < 1090 || x > 1430 || z < 1890 || z > 5300 || (z > 2150 && z < 5100)) return
  for (const c of crossings) {
    const a = x - c.x,
      d = z - c.z
    if (Math.abs(a * c.dx + d * c.dz) <= c.length / 2 && Math.abs(a * c.dz - d * c.dx) < c.width / 2) return roadLevel
  }
}
function grade(t: Elevation, { field, creek }: WaterfrontData) {
  const [ox, oz, n, , step] = t.info
  const patch = (
    x0: number,
    z0: number,
    x1: number,
    z1: number,
    f: (x: number, z: number, y: number) => number,
  ) => {
    for (let x = x0; x <= x1; x += step)
      for (let z = z0; z <= z1; z += step) {
        const i = (x - ox) / step + ((z - oz) / step) * n
        t.values[i] = f(x, z, t.values[i])
      }
  }
  // Clear the fragmented 5 m raster of the South Beach finger piers.
  // The actual pier lines below are continuous at this scale.
  patch(1660, 1490, 1930, 1820, (x, z, y) => (x > 1692 - (z - 1490) * 0.085 ? -0.6 : y))
  // A level apron, with room for the open passage at the base of the tower.
  patch(1330, -280, 1540, -45, (x, z, y) => {
    const [u, v] = ferryLocal(x, z)
    return Math.abs(u) < 104 && v >= -32 && v < 40 ? 3.4 : y
  })
  patch(1410, 1690, 1570, 1840, (x, z, y) =>
    field.some(([a, d]) => Math.hypot(a - x, d - z) < 11) ||
    (x >= 1420 && x <= 1555 && z >= 1700 && z <= 1830)
      ? 3.86
      : y,
  )
  patch(525, 1900, 1400, 2570, (x, z, y) => {
    for (const c of crossings) {
      const a = x - c.x,
        d = z - c.z
      const u = Math.abs(a * c.dx + d * c.dz),
        v = Math.abs(a * c.dz - d * c.dx)
      if (v < c.width / 2 + 4 && u < 49) {
        if (u < 27) return -0.6
        return Math.min(1, (49 - u) / 8) * (roadLevel - 0.09 - y) + y
      }
    }
    return inside(creek, x, z) ? -0.6 : y
  })
}
// Fourth Street, looking south from Berry (Mapillary 805302145264378).
// Approximate the raised concrete weight, portal and side trusses in the
// existing deck batch. Keep the track envelope clear under the weight.
// USGS B23, local deck axis. Counterweight returns run from -29 to
// -23 m. The deck midpoint lies 3.4 m upstream of the old road axis.
const fourthShift = -7
const fourthEntrance = -21.5 + fourthShift

// Berry end, August 2025 panoramas 805302145264378 and 2583346295336195.
// The operator cabin is on the upstream side. Both platforms sit outside
// the through walks, with the creek railing interrupted at their entrances.
function fourthHouses(b: Batch, w: Wall, walker: Walker) {
  const cream = 0xd6cebc, trim = 0xb8ad97, iron = 0x434848
  for (const side of [-1, 1]) {
    const d = side * 11.4
    w.ledge(0x807a71, -19, 3.83, 7, 0.88, 3.6, d)
    walker.box(...w.pt(-19, 3.83, d), 7, 0.88, 3.6, w.yaw)
    for (const u of [-21.8, -16.2]) w.ledge(0x726f69, u, 1.25, 0.9, 4.4, 2.8, d)
    for (const [u, length, depth, offset] of [[-21.5, 2, 0.09, d + side * 1.75], [-22.45, 0.09, 3.5, d]]) {
      w.ledge(iron, u, 5.22, length, 0.1, depth, offset)
      w.ledge(iron, u, 4.76, length, 0.07, depth, offset)
      walker.box(...w.pt(u, 4.77, offset), length, 1, depth, w.yaw)
    }
    for (const e of [-1, 1]) w.ledge(iron, -22.45, 4.77, 0.1, 1, 0.1, d + e * 1.75)
    w.ledge(cream, -18, 5.67, 4.9, 2.8, 3.3, d)
    walker.box(...w.pt(-18, 5.67, d), 4.9, 2.8, 3.3, w.yaw)
    w.ledge(trim, -18, 7.08, 5.2, 0.25, 3.6, d)
    w.ledge(0x504b43, -20.47, 5.39, 0.06, 2.24, 1.14, d)
    for (const e of [-1, 1]) w.ledge(cream, -20.56, 5.56, 0.24, 2.57, 0.26, d + e * 0.76)
    w.ledge(trim, -20.58, 6.77, 0.3, 0.23, 1.92, d)
    if (side < 0) continue
    w.ledge(0x283d43, -18, 8.13, 4.8, 1.94, 3.22, d)
    for (const e of [-1, 1]) {
      for (let j = -2; j <= 2; j++) w.ledge(cream, -18 + j * 1.19, 8.13, 0.13, 2, 0.14, d + e * 1.61)
      for (const j of [-1, 1]) w.ledge(cream, -18 + e * 2.38, 8.13, 0.15, 2, 0.13, d + j * 0.54)
    }
    w.ledge(cream, -18, 9.17, 5.3, 0.22, 3.75, d)
    w.ledge(iron, -18, 9.36, 5, 0.18, 3.52, d)
    for (let i = 0; i < 12; i++) w.ledge(iron, -22.38 + i * 0.16, 4.34 + i * 0.245, 0.21, 0.12, 0.91, d + 1)
    for (const e of [0.55, 1.45]) {
      const a = w.pt(-22.38, 5.28, d + e)
      b.rod(iron, a, w.pt(-20.5, 8.14, d + e), 0.06, 'matte', 'box')
      w.ledge(iron, -22.38, 4.78, 0.07, 1, 0.07, d + e)
    }
  }
}

function fourthLift(b: Batch, deck: Wall, walker: Walker) {
  const [x, , z] = deck.pt(fourthShift, 0)
  const w = new Wall(b, x, z, x + deck.dx, z + deck.dz)
  fourthHouses(b, w, walker)
  const steel = 0x414849
  const stone = 0xafa99d
  w.ledge(stone, -19, 13.65, 5.8, 4.7, 14.6)
  w.ledge(0x948f85, -19, 15.95, 6, 0.36, 14.9)
  for (const u of [-21.85, -16.15]) {
    w.ledge(steel, u, 11.15, 0.38, 0.36, 15.1)
    for (const side of [-1, 1]) w.ledge(steel, u, 7.64, 0.42, 7.04, 0.38, side * 7.4)
  }
  for (const side of [-1, 1]) {
    const d = side * 7.4
    const beam = (a: number, h: number, z: number, top: number, width: number) =>
      b.rod(steel, w.pt(a, h, d), w.pt(z, top, d), width, 'matte', 'box')
    beam(-17, 11.1, -10, 4.6, 0.52)
    beam(-21, 11.1, -11, 11.1, 0.44)
    beam(-11, 11.1, -11, 4.6, 0.54)
    beam(-11, 11.1, 14, 5.4, 0.36)
    w.ledge(steel, 1.5, 4.55, 25, 0.65, 0.38, d)
    for (let u = -11; u < 14; u += 5) {
      const h = 11.1 - (u + 11) * 0.228
      beam(u, h, u + 5, 4.6, 0.19)
      beam(u + 5, h - 1.14, u + 5, 4.6, 0.22)
    }
  }
}

function bridgeDecks(b: Batch, walker: Walker) {
  for (const [i, c] of crossings.entries()) {
    const w = new Wall(b, c.x, c.z, c.x + c.dx, c.z + c.dz)
    if (i === 1) fourthLift(b, w, walker)
    const half = c.width / 2
    w.ledge(0x606965, 0, roadLevel - 0.59, c.length, 1.1, c.width)
    w.ledge(0x444449, 0, roadLevel - 0.05, c.length, 0.1, c.width - 5)
    walker.box(c.x, roadLevel - 0.6, c.z, c.length, 1.2, c.width, w.yaw)
    for (const side of [-1, 1]) {
      const d = side * (half - 0.12)
      const walk = side * (half - 1.25)
      w.ledge(0xc0b7a7, 0, roadLevel + 0.065, c.length, 0.17, 2.5, walk)
      walker.box(...w.pt(0, roadLevel + 0.065, walk), c.length, 0.17, 2.5, w.yaw)
      const rail = (u: number, length: number) => {
        w.ledge(0x506962, u, 5.18, length, 0.18, 0.24, d)
        walker.box(...w.pt(u, 4.65, d), length, 1.2, 0.22, w.yaw)
      }
      if (i === 1) {
        const start = fourthEntrance - 1, end = fourthEntrance + 1
        rail((start - c.length / 2) / 2, start + c.length / 2)
        rail((end + c.length / 2) / 2, c.length / 2 - end)
      } else rail(0, c.length)
      for (let u = 1 - c.length / 2; u <= c.length / 2; u += 3) {
        if (i !== 1 || Math.abs(u - fourthEntrance) >= 1) w.ledge(0x506962, u, 4.68, 0.16, 1.12, 0.17, d)
      }
      if (i === 1) w.ledge(0xe2b156, 0, 4.14, c.length, 0.04, 0.11, side * 0.14 - 1.7)
    }
  }
}
function marina(b: Batch, data: WaterfrontData) {
  for (const [i, p] of data.piers.entries()) {
    // Mission Creek has its own floating deck and sloping gangways.
    if (p[0][0] === 668.82 && p[0][1] === 2471.92) continue
    for (let j = 1; j < p.length; j++) {
      const w = new Wall(b, ...p[j - 1], ...p[j])
      w.ledge(0xb3ab96, w.len / 2, 0.74, w.len + 0.7, 1.76, 3)
      if (i < 2 || w.len < 50) continue
      for (let u = 9; u < w.len - 5; u += 9) {
        w.ledge(0xbeb7a4, u, 0.61, 1.35, 1.52, 26)
        if (u % 4 === 1) continue
        const v = u % 5 < 3 ? -8 : 8
        w.ledge(0x40546a, u + 4, 0.54, 3.6, 1.26, 12, v)
        w.ledge(0xf6f1e0, u + 4, 1.42, 3.84, 0.81, 12.6, v)
        w.ledge(0x778b97, u + 4, 2.08, 2.85, 0.69, 5.7, v)
        w.ledge(white, u + 4, 2.5, 2.94, 0.26, 6, v)
        if (u % 7 < 3) w.ledge(white, u + 4, 7, 0.1, 9.8, 0.1, v)
      }
    }
  }
}
function missionBay(b: Batch, data: WaterfrontData, lots: Building[]) {
  for (const { id, p, height, style } of data.lots) {
    const ground = Math.max(2, Math.min(...p.map(([x, z]) => b.at(x, z))))
    const weill = id === weillId
    const roof = weill ? 34.12 : ground + height
    lots.push({ id, p, base: ground, top: style === 'arena' ? roof + 3 : roof })
    if (weill) {
      weillBuilding(b, p, ground, roof)
      continue
    }
    if (style === 'arena') {
      // Use the mapped, slightly offset shell, including the two projecting corners.
      const scale = (r: number) => p.map(([x, z]): Point => [1470 + (x - 1470) * r, 2948 + (z - 2948) * r])
      rim(b, scale(0.957), ground - 3, roof, white, 'curtain')
      for (let i = 0; i < 13; i++) {
        const r = 0.966 + 0.042 * Math.sin((i * Math.PI) / 13),
          base = ground + 8 + 2.32 * i
        const edge = scale(r)
        rim(b, edge, base, base + 1.95, i % 2 ? 0xced1d1 : 0xe0e1db)
        top(b, edge, base + 1.95, 0xbcc1c0)
      }
      for (let i = 0; i < 5; i++) {
        const h = roof + i * 0.72,
          edge = scale(0.958 - i * 0.084)
        rim(b, edge, h - 0.85, h, 0x999fa1)
        top(b, edge, h, 0xe5e4dc)
      }
      // Large lettering faces the sky across the oval roof.
      const label = lettering(b, 'chase', 'CHASE CENTER', '#1d416c')
      b.quad(
        label,
        white,
        [1434, roof + 3, 2950],
        [1504, roof + 3, 2956],
        [1505, roof + 3, 2945],
        [1435, roof + 3, 2939],
      )
      const entrance = new Wall(b, 1402, 2982, 1406, 2914)
      entrance.ledge(0xa6b0b8, 34, 11, 54, 2, 12, 5)
      entrance.face(label, white, 12, 11.6, 44, 6, 8)
      continue
    }
    rim(b, p, ground - 2, roof, white, style)
    rim(b, p, roof, roof + 0.55, 0xe2e1d7)
    top(b, p, roof + 0.5, style === 'bronze' ? 0xa99888 : 0xbfc3bf)
    // Glazed lobbies and vertical fins on the wider faces of the new blocks.
    for (let i = 0; i < p.length; i++) {
      const w = new Wall(b, ...p[i], ...p[(i + 1) % p.length])
      // The corner footprints run clockwise in screen coordinates.
      const north = id === 'osm-1311373439'
      const podium = id === 'osm-1311373440' && i === 15
      const south = id === 'osm-1204801750' && (i === 2 || i === 3)
      if ((north && (i === 12 || i === 13)) || podium || south) {
        toniFront(b, new Wall(b, ...p[(i+1)%p.length], ...p[i]), ground, roof, !south)
        continue
      }
      if (w.len < 12) continue
      w.ledge(0x273c47, w.len / 2, ground + 2.1, w.len - 0.1, 4.3, 0.38)
      w.ledge(0xddddd2, w.len / 2, ground + 4.45, w.len, 0.36, 1.8)
      const step = w.len / Math.round(w.len / 5)
      for (let u = step / 2; u < w.len; u += step) {
        const h = style === 'curtain' || style === 'ribbon' ? 4.7 : height
        w.ledge(style === 'bronze' ? 0xc48159 : 0xddd9ce, u, ground + h / 2, 0.42, h, 0.85)
      }
    }
  }
  for (const [i, [x, z]] of data.trees.entries()) {
    if (onQuad(x, z)) continue
    const y = b.at(x, z)
    if (y < 0.7) continue
    const h = 5.4 + (i % 6)
    b.post(0x62412d, x, y - 0.4, z, h * 0.75, 0.42)
    for (let j = 0; j < 3; j++)
      b.solid(
        'crown',
        [0x4b7034, 0x567840, 0x375937, 0x71854b][(i + j) % 4],
        x + 1.55 * Math.cos(j * 2.1),
        y + h * (0.69 + 0.085 * j),
        z + 1.55 * Math.sin(j * 2.1),
        h * 0.68,
        h * 0.64,
        h * 0.65,
        i,
      )
  }
  // Steel arms and counterweights of the Third Street span.
  const bridge = new Wall(b, 1362.5, 1900, 1397.5, 1982)
  for (const side of [-1, 1]) {
    const c = 0x586765,
      d = side * 11.6

    for (let i = 10; i < 80; i += 3) bridge.ledge(c, i, 4.66, 0.22, 1.3, 0.21, d)
    const arm = [
      [20, 4.2],
      [23, 18],
      [31, 24],
      [35, 4.2],
      [23, 18],
      [52, 9],
      [65, 4.2],
      [35, 4.2],
      [31, 24],
      [17, 24],
      [20, 4.2],
    ]
    for (let i = 1; i < arm.length; i++)
      b.rod(
        c,
        bridge.pt(arm[i - 1][0], arm[i - 1][1], d),
        bridge.pt(arm[i][0], arm[i][1], d),
        1,
        'matte',
        'box',
      )
    bridge.ledge(0xaaa598, 19, 20.5, 6, 6, 4, d)
  }
}
function plaza(g: CanvasRenderingContext2D, data: WaterfrontData) {
  g.save()
  const fill = (p: Point[], color: string) => {
    path(g, p)
    g.fillStyle = color
    g.fill()
  }
  fill(data.plaza, '#829566')
  for (const p of data.paving) fill(p, '#b98167')
  const grid = (p: Point[], spacing: number) => {
    g.save()
    path(g, p)
    g.clip()
    g.translate(...p[0])
    g.rotate(-0.63)
    g.fillStyle = '#d4b198'
    for (let t = -200; t <= 200; t += spacing) {
      g.fillRect(t, -200, 0.47, 400)
      g.fillRect(-200, t, 400, 0.47)
    }
    g.restore()
  }
  const apron: Point[] = [
    [1453, -165],
    [1482, -176],
    [1518, -191],
    [1546, -131],
    [1512, -81],
    [1494, -94],
  ]
  fill(apron, '#c3b6a2')
  grid(apron, 6)
  for (const p of data.paving) grid(p, 7)
  // Harry Bridges Plaza spans the central reservation between carriageways.
  const median = [
    [-58, 64],
    [-27, 63],
    [27, 63],
    [55, 64],
    [34, 74],
    [15, 84],
    [0, 90],
    [-20, 91],
    [-43, 83],
  ].map(([u, v]) => terminal(u, v))
  fill(median, '#bc866e')
  grid(median, 6)
  g.save()
  g.translate(1430, -165)
  g.rotate(Math.atan2(178, 91.5))
  g.fillStyle = '#be9072'
  g.fillRect(-100, 23, 201, 20)
  g.fillStyle = '#dac7ab'
  for (let u = -100; u <= 100; u += 5) g.fillRect(u, 23, 0.42, 20)
  g.fillRect(-100, 31, 201, 1)
  g.fillRect(-100, 40, 201, 1)
  g.fillRect(-5, -33, 10, 77)
  for (const v of [36, 78]) {
    g.beginPath()
    g.arc(0, v, 6, 0, Math.PI * 2)
    g.strokeStyle = '#eee1c5'
    g.lineWidth = 0.83
    g.stroke()
  }
  g.restore()
  // The former fountain footprint is left clear, without the dismantled sculpture.
  fill(
    [
      [1241, -193],
      [1277, -195],
      [1286, -168],
      [1268, -162],
      [1246, -171],
    ],
    '#bc9c83',
  )
  for (const [x, z] of [
    [1265, -178],
    [1275, -134],
    [1313, -84],
  ]) {
    g.beginPath()
    g.arc(x, z, 8, 0, Math.PI * 2)
    g.strokeStyle = '#e2bd9a'
    g.lineWidth = 1.2
    g.stroke()
  }
  g.restore()
}
export class Waterfront {
  lots: Building[] = []
  omit: Set<string>
  models = new Set<string>()
  constructor(
    scene: T.Scene,
    t: Elevation,
    finish: Finish,
    public data: WaterfrontData,
    walker: Walker,
    tide: HarborTide,
  ) {
    grade(t, data)
    quadGrade(t)
    this.omit = new Set(data.omit)
    ferryBuilding(scene, t, finish, this.lots, tide)
    const build = (name: string, fn: (b: Batch) => void) => {
      const group = new T.Group()
      group.name = name
      const b = new Batch(t, { ...finish })
      fn(b)
      b.build(group)
      scene.add(group)
      return group
    }
    build('Market Street approach', (b) => {
      for (const [a, d, x, z] of [
        [1233, -152, 1269, -103],
        [1293, -193, 1308, -143],
        [1319, -111, 1355, -61],
        [1289, -92, 1315, -60],
      ]) {
        const w = new Wall(b, a, d, x, z)
        for (let u = 4; u < w.len; u += 9) {
          const [cx, , cz] = w.pt(u, 0)
          const y = b.at(cx, cz)
          b.post(0x694a33, cx, y - 0.5, cz, 5.2, 0.41)
          b.solid('crown', u % 2 ? 0x4e713e : 0x64864a, cx, y + 5, cz, 7.7, 6.4, 7.8, u)
          w.ledge(0xb1a592, u, y + 0.18, 3, 0.49, 3)
          w.ledge(0x865e39, u, y + 0.51, 2.89, 0.18, 0.75, 1.16)
        }
      }
      for (let i = 0; i < 4; i++)
        b.box(0xb29580, 1259, 2.53 - 0.13 * i, -164 + 0.85 * i, 16, 0.95, 0.89, -0.32)
    })
    build('Oracle Park', (b) => oraclePark(b, data.field, this.lots))
    tide.float(build('South Beach Harbor', (b) => marina(b, data)))
    tide.float(build('Mission Creek float', (b) => harborPier(b, walker, tide, scene)))
    build('Mission Bay waterfront', (b) => {
      missionBay(b, data, this.lots)
      bridgeDecks(b, walker)
    })
    for (const l of this.lots) this.models.add(l.id)
    for (const s of [-1, 1]) walker.box(...position(s * 14, 84, 8), 3, 15, 3, -1.096)
  }
  keepTree(x: number, z: number) {
    if (!inBounds(x, z)) return true
    if (x > 1000 && x < 1170 && z > 2790 && z < 2925 && onQuad(x, z)) return false
    if (z < 0) {
      const [u, v] = ferryLocal(x, z)
      return Math.abs(u) > 105 || v > 103
    }
    return !this.lots.some((l) => inside(l.p, x, z)) && !inside(this.data.stadium, x, z)
  }
  inset(g: CanvasRenderingContext2D, x: number, z: number, r: number) {
    if (x + r < 450 || x - r > 1740 || z + r < 1590 || z - r > 3320) return
    g.fillStyle = '#26584d'
    for (const p of [...this.data.parks, this.data.field]) {
      path(g, p)
      g.fill()
    }
    g.fillStyle = '#1b4d64'
    path(g, this.data.creek)
    g.fill()
  }
  paint(g: CanvasRenderingContext2D, x: number, z: number) {
    const d = this.data
    if (x > 1750 || x < 250 || z > 3350 || z < -500) return
    if (z <= 0 && x >= 1000) plaza(g, d)
    else if (z < 1500) return
    g.save()
    const draw = (p: Point[]) => {
      if (p.some(([u, v]) => u > x - 250 && u < x + 500 && v > z - 250 && v < z + 500)) {
        path(g, p)
        g.fill()
      }
    }
    g.fillStyle = '#8fa66d'
    d.parks.forEach(draw)
    g.fillStyle = '#c5bfb5'
    d.arena.forEach(draw)
    if (x >= 1250 && z >= 2750 && z <= 3000) {
      g.save()
      for (const p of d.arena) {
        g.save()
        path(g, p)
        g.clip()
        g.fillStyle = '#a8a7a4'
        g.translate(1380, 2925)
        g.rotate(0.08)
        for (let u = -115; u < 230; u += 5) {
          g.fillRect(u, -144, 0.25, 288)
          g.fillRect(-150, u, 375, 0.25)
        }
        g.restore()
      }
      g.restore()
    }
    g.fillStyle = '#a3b96e'
    d.lawns.forEach(draw)
    g.strokeStyle = '#d8c9ad'
    g.lineWidth = 3.1
    for (const p of d.walks)
      if (p.some(([u, v]) => u > x - 10 && u < x + 260 && v > z - 10 && v < z + 260)) {
        path(g, p)
        g.stroke()
      }
    if (z >= 1500 && z < 2250 && x >= 1000 && x < 1750) {
      g.fillStyle = '#b6856c'
      draw(d.stadium)
      path(g, d.parking)
      g.clip()
      g.fillStyle = '#787778'
      g.fillRect(1360, 2110, 270, 275)
      g.fillStyle = '#cccac2'
      g.translate(1390, 2194)
      g.rotate(0.08)
      for (let u = 0; u < 183; u += 3) for (let v = 5; v < 148; v += 17) g.fillRect(u, v, 0.16, 10)
    }
    g.restore()
  }
}
function position(u: number, v: number, y: number): [number, number, number] {
  const [x, z] = terminal(u, v)
  return [x, y, z]
}
function inside(p: Point[], x: number, z: number) {
  let result = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, b] = p[i],
      [c, d] = p[j]
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) result = !result
  }
  return result
}
