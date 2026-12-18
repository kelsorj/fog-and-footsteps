// In metres along Ocean from Lee, with the plaza north of the tracks.
// Keep the mapped site and paths independent of the estimated street furniture.
import { a, b, origin, ways, plazaOutline, terminalDrive, platformLanes, oceanPoint } from './unityLayout'
import { Batch, random, Wall, type Point, type V } from './geometry'
import { urbanTrees } from './trees'
import { terminalLettering } from './ocean'
import type { Walker } from './physics'

const yaw = -Math.atan2(b, a)
const beds: [Point, Point, number][] = [
  [[65, -16.5], [58.5, -37], 2.6],
  [[58.5, -37], [57, -50.7], 2.6],
  [[57, -50.7], [56, -58.5], 2.6],
  [[88, -17], [82.5, -37.8], 2.3],
]
const seats: Point[] = [
  [54.3, -18.2],
  [51.5, -27],
  [49.2, -35.6],
  [46.9, -44.2],
  [44.4, -53.5],
]
export function unityGround(g: CanvasRenderingContext2D) {
  g.save()
  g.transform(a, b, -b, a, ...origin)
  function path(points: Point[]) {
    g.beginPath()
    for (const [x, z] of points) g.lineTo(x, z)
  }
  function area(points: Point[], color: string) {
    path(points)
    g.fillStyle = color
    g.fill()
  }
  function stripe(points: Point[], color: string, width: number) {
    path(points)
    g.lineWidth = width
    g.strokeStyle = color
    g.stroke()
  }
  g.lineCap = 'round'
  g.lineJoin = 'round'
  for (const id of [678969726, 678969728, 660088932]) stripe(ways[id], '#b7b1a4', 3.1)
  stripe(terminalDrive, '#bdb5a8', 20)
  stripe(terminalDrive, '#626365', 15.6)
  for (const p of platformLanes) stripe(p, '#626365', 5.6)
  for (const id of [660001481, 660001485]) area(ways[id], '#c8bbab')
  for (const id of [660001482, 660001484]) stripe(ways[id], '#c8bbab', 1.8)
  // The crossing at the mouth of the loop spans the terminal drive only.
  g.lineCap = 'butt'
  g.setLineDash([0.57, 0.52])
  for (const id of [660088931, 678969731]) stripe(ways[id], '#e4dfcf', 3.1)
  g.setLineDash([])
  stripe(terminalDrive.slice(3), '#b5b0a2', 0.16)
  for (const [x, z] of [ways[660088931][0], ways[660088931][2]]) {
    g.fillStyle = '#e4af39'
    g.fillRect(x - 0.36, z - 1, 0.72, 2)
  }
  area(ways[660088930], '#9d775b')
  g.save()
  path(plazaOutline)
  g.clip()
  g.fillStyle = '#aca79c'
  g.fillRect(30, -76, 40, 67)
  // Original paving motif. Alternate arcs and transverse joints follow the fall.
  for (const [u, v] of [
    [47, -16],
    [66, -42],
    [36, -67],
  ]) {
    for (let r = 2; r < 19; r += 3.2) {
      g.beginPath()
      g.arc(u, v, r, 0, Math.PI * 2)
      g.strokeStyle = '#797875'
      g.lineWidth = 0.68
      g.stroke()
    }
  }
  for (let i = 0; i < 49; i++)
    stripe(
      [
        [30, -5 - i * 1.5],
        [69, -15.5 - i * 1.5],
      ],
      '#888780',
      0.08,
    )
  for (const [u, v] of seats) {
    g.beginPath()
    g.arc(u, v, 1.44, 0, Math.PI * 2)
    g.fillStyle = '#655749'
    g.fill()
  }
  g.restore()
  g.restore()
}

export function unityDetails(batch: Batch, walker: Walker) {
  const colliders: ReturnType<Walker['box']>[] = []
  const r = random(660088933)
  const metal = 0x475e63,
    stone = 0x938e82
  const trees: Point[] = []
  // Radial slatted benches around planted tree wells.
  for (const pt of seats) {
    const [x, z] = oceanPoint(pt)
    const y = batch.at(x, z)
    trees.push([x, z])
    batch.solid('wheel', 0x5f574c, x, y + 0.14, z, 2.52, 0.4, 2.52)
    for (let k = 0; k < 52; k++) {
      const t = (k * Math.PI) / 26,
        dx = Math.cos(t),
        dz = Math.sin(t)
      batch.box(k % 4 ? 0xb0997c : 0x917a63, x + dx * 1.29, y + 0.43, z + dz * 1.29, 0.59, 0.095, 0.122, -t)
      batch.box(0x96836b, x + dx * 1.03, y + 0.63, z + dz * 1.03, 0.09, 0.44, 0.101, -t)
    }
    colliders.push(walker.box(x, y + 0.36, z, 2.65, 1, 2.65, yaw))
  }
  urbanTrees(batch, trees, 0.76)
  // Short sections keep the seat walls grounded on sloping terrain.
  for (const [p, q, w] of beds) {
    const wall = new Wall(batch, ...oceanPoint(p), ...oceanPoint(q))
    const count = Math.ceil(wall.len / 1.65),
      width = wall.len / count
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) * width
      const [x, , z] = wall.pt(u, 0, 0),
        y = batch.at(x, z)
      wall.ledge(stone, u, y + 0.15, width + 0.01, 0.61, w, 0)
      for (const edge of [-1, 1])
        wall.ledge(0xb0aaa0, u, y + 0.48, width - 0.018, 0.085, 0.26, edge * (w / 2 - 0.09))
      wall.ledge(0x5d533f, u, y + 0.46, width, 0.04, w - 0.4, 0)
      colliders.push(walker.box(x, y + 0.2, z, width, 0.66, w, wall.yaw))
      for (let j = 0; j < 5; j++) {
        const h = 0.44 + r() ** 2 * 1.37
        batch.solid(
          'ball',
          j % 2 ? 0x556b34 : 0x80843b,
          ...wall.pt(u + r() - 0.5, y + 0.41 + h * 0.36, (r() - 0.5) * (w - 0.6)),
          1.04,
          h,
          0.94,
          r() * 3,
        )
      }
    }
  }
  for (const [u, v] of [
    [62, -18],
    [58, -31],
    [55, -45],
    [52, -56],
    [84, -15],
    [80, -35],
    [89, -67],
    [121, -78],
  ]) {
    const [x, z] = oceanPoint([u, v]),
      y = batch.at(x, z)
    batch.post(metal, x, y - 0.16, z, 5.96, 0.145)
    batch.post(0x425055, x, y, z, 0.54, 0.24)
    batch.box(0x354451, x - 0.35, y + 5.79, z, 0.91, 0.11, 0.28, yaw)
    batch.box(0xf4e6c8, x - 0.61, y + 5.717, z, 0.41, 0.045, 0.22, yaw)
    colliders.push(walker.box(x, y + 2, z, 0.17, 4.1, 0.17))
  }
  // The bus-only exit signs face traffic on Ocean.
  for (const u of [66.4, 84.1]) {
    const [x, z] = oceanPoint([u, -16])
    const height = batch.at(x, z)
    const sign = new Wall(batch, x, z, x + a, z + b)
    batch.post(metal, x, height - 0.14, z, 3.65, 0.095)
    sign.ledge(0xebe7db, 0, height + 3, 0.78, 1.17, 0.08)
    batch.rod(
      0xc43328,
      sign.pt(0, height + 3.18, 0.041),
      sign.pt(0, height + 3.18, 0.074),
      0.69,
      'matte',
      'wheel',
    )
    sign.ledge(0xfff8e9, 0, height + 3.18, 0.53, 0.11, 0.012, 0.08)
    terminalLettering(sign, height)
    colliders.push(walker.box(x, height + 1.4, z, 0.15, 3, 0.15))
  }
  // Play space by the campus path. The climbing frame is illustrative.
  const [x, z] = oceanPoint([42, -69]),
    y = batch.at(x, z)
  const ring = (k: number): V => [
    x + 2.2 * Math.cos((k * Math.PI) / 4),
    y + 0.69,
    z + 2.2 * Math.sin((k * Math.PI) / 4),
  ]
  for (let i = 0; i < 8; i++) {
    const p = ring(i)
    batch.post(metal, p[0], batch.at(p[0], p[2]) - 0.35, p[2], 1.1, 0.12)
    batch.rod(metal, p, ring(i + 1), 0.08)
    batch.rod(0xba6337, p, [x, y + 2.56, z], 0.09)
  }
  colliders.push(walker.box(x, y + 0.74, z, 3.95, 1.83, 3.95, yaw))
  return colliders
}
