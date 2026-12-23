// Goldman Tennis Center, Golden Gate Park. Origin at the stadium net, u to
// the next bank of courts, v south along the sideline. See docs/block-audit.md.
import { Batch, Wall, random, cell, roof, type Point, type Building } from './geometry'
import { point, type Part } from './houseDetails'
import { sign, type Site } from './marquee'
import type { Walker } from './physics'
import type { MeshLambertMaterial } from 'three'

const origin: Point = [-4744.5, 1717.28],
  angle = 0.10472
const c = Math.cos(angle),
  s = Math.sin(angle)
export function goldmanPoint(u: number, v: number): Point {
  return [origin[0] + c * u - s * v, origin[1] + s * u + c * v]
}
function local(x: number, z: number): Point {
  const a = x - origin[0],
    d = z - origin[1]
  return [a * c + d * s, d * c - a * s]
}

// Each group shares a surround. The east bank turns towards the park path.
type Bank = { u: number; v: number; columns: number; rows?: number; yaw?: number; mini?: boolean; stadium?: boolean }
export const banks: Bank[] = [
  { u: 0, v: 0, columns: 1, stadium: true },
  { u: 39.19, v: 0.72, columns: 3 },
  { u: -9.69, v: 41.04, columns: 3 },
  { u: 32.69, v: 41.02, columns: 2 },
  { u: 10.12, v: -39.26, columns: 2 },
  { u: 46.48, v: -36.06, columns: 2 },
  { u: 84.08, v: -72.26, columns: 3, yaw: -0.386 },
  { u: 24.6, v: -66.94, columns: 2, rows: 2, yaw: -Math.PI / 2, mini: true },
  { u: 50.16, v: -66.84, columns: 1, mini: true },
]
function layout(bank: Bank) {
  const { mini, columns, rows = 1, yaw = 0 } = bank
  const pitch = mini ? 8.46 : 14.72,
    run = mini ? 18.18 : 37.15
  const width = columns * pitch + (bank.stadium ? 2.8 : mini ? 0.64 : 1.72)
  const depth = rows * run
  const co = Math.cos(yaw),
    si = Math.sin(yaw)
  const at = (u: number, v: number) => goldmanPoint(bank.u + co * u - si * v, bank.v + si * u + co * v)
  const centers: Point[] = []
  for (let i = 0; i < columns; i++)
    for (let j = 0; j < rows; j++) centers.push([(i - (columns - 1) / 2) * pitch, (j - (rows - 1) / 2) * run])
  return { ...bank, at, width, depth, centers }
}
const groups = banks.map(layout)
export function insideGoldman(x: number, z: number) {
  if (x < -4805 || x > -4610 || z < 1600 || z > 1795) return false
  const [u, v] = local(x, z)
  if (v > -51 && v < 22 && u > -38 && u < -6) return true
  return groups.some((g) => {
    const a = u - g.u,
      b = v - g.v,
      co = Math.cos(g.yaw ?? 0),
      si = Math.sin(g.yaw ?? 0)
    return Math.abs(co * a + si * b) < g.width / 2 + 2 && Math.abs(co * b - si * a) < g.depth / 2 + 2
  })
}

// Use surveyed grades on the playing surfaces. Preserve the existing relief
// at the site perimeter and the drop into the showcase court.
export function goldmanGrade(x: number, z: number, h: number) {
  const [u, v] = local(x, z)
  const inset = Math.max(Math.abs(u) - 6.4, Math.abs(v) - 14.65)
  if (inset < 4.4) return 73.7 + (Math.max(0, inset) * 1.28) / 4.4
  // A level promenade runs along the west wall. Blend into the uphill
  // path beyond the planter, leaving the road edge at its original elevation.
  const margin = Math.min(u + Math.max(28, 33 + 0.41 * (v + 24)), v + 64, -u - 7, 20 - v)
  if (margin > 0) return h + (74.94 - h) * Math.min(1, margin / 4)

  return h
}

export function paintGoldman(g: CanvasRenderingContext2D, x: number, z: number, width: number, depth: number) {
  if (x > -4600 || x + width < -4810 || z > 1800 || z + depth < 1595) return
  g.save()
  g.translate(...origin)
  g.rotate(angle)
  function area(fill: string, ring: Point[]) {
    g.beginPath()
    for (const p of ring) g.lineTo(...p)
    g.closePath()
    g.fillStyle = fill
    g.fill()
  }
  area('#575d61', [
    [-37, 18],
    [-7, -13],
    [0, -60],
    [4, -77],
    [56, -77],
    [102, -98],
    [115, -66],
    [63, -49],
    [63, 20],
    [50, 61],
    [-34, 61],
    [-49, 34],
  ])
  area('#c0b4a0', [
    [-24, -58],
    [-14, -58],
    [-8, -48],
    [-7, -17],
    [11, -17],
    [11, 21],
    [-32, 21],
    [-34, 49],
    [-49, 35],
    [-48, 23],
    [-31, -24],
    [-25, -51],
  ])
  area('#cabbac', [
    [-25, -55],
    [-21, -60],
    [-5, -73],
    [-3, -69],
    [-20, -51],
    [-24, -44],
  ])
  area('#68635c', [
    [-32, -57],
    [-29, -56],
    [-33, -25],
    [-49, 12],
    [-51, 10],
    [-35, -26],
  ])
  area('#6f8241', [
    [-15, -50],
    [-12, -55],
    [-8, -43],
    [-15, -43],
  ])
  for (const bank of groups) {
    g.save()
    g.translate(bank.u, bank.v)
    g.rotate(bank.yaw ?? 0)
    const { mini, centers, width: w, depth: d } = bank
    g.fillStyle = '#637e73'
    g.fillRect(-w / 2, -d / 2, w, d)
    for (const [u, v] of centers) {
      g.save()
      g.translate(u, v)
      const a = mini ? 3.05 : 5.485,
        b = mini ? 6.705 : 11.885
      g.fillStyle = mini ? '#46657d' : '#426481'
      g.fillRect(-a, -b, 2 * a, 2 * b)
      g.strokeStyle = '#faf9e6'
      g.lineWidth = 0.145
      g.lineCap = 'butt'
      g.strokeRect(-a, -b, 2 * a, 2 * b)
      if (!mini) g.strokeRect(-4.115, -b, 8.23, b * 2)
      g.beginPath()
      for (const side of [-1, 1]) {
        const y = side * (mini ? 2.13 : 6.4),
          l = mini ? a : 4.115
        g.moveTo(-l, y)
        g.lineTo(l, y)
        g.moveTo(0, y)
        g.lineTo(0, mini ? side * b : 0)
        if (!mini) {
          g.moveTo(0, side * b)
          g.lineTo(0, side * (b - 0.28))
        }
      }
      g.stroke()
      g.restore()
    }
    g.restore()
  }
  g.restore()
}

const metal = 0x293b3d,
  concrete = 0xc6bcae
export function goldmanCourts(b: Batch, near: boolean, walker: Walker) {
  const solids: ReturnType<Walker['box']>[] = []
  for (const group of groups) {
    const { at, mini, stadium, centers } = group
    const l = group.width / 2,
      d = group.depth / 2
    const pos = (u: number, v: number, up: number): [number, number, number] => {
      const [x, z] = at(u, v)
      return [x, b.at(x, z) + up, z]
    }
    function barrier(a: Point, end: Point, net = false) {
      const w = new Wall(b, ...at(...a), ...at(...end)),
        n = Math.ceil(w.len / 3)
      const low = pos(...a, 0.06),
        right = pos(...end, 0.06)
      const top = pos(...a, net ? (mini ? 0.91 : 1.07) : 3.22),
        high = pos(...end, net ? (mini ? 0.865 : 0.915) : 3.22)
      if (near) b.quad('chainLink', 0xffffff, low, right, high, top, [0, 0, w.len * (net ? 18 : 11), net ? 17 : 35])
      b.rod(net ? 0xf6f3e7 : metal, top, high, net ? 0.064 : 0.055, 'matte', 'box')
      if (!net && near) b.rod(metal, low, right, 0.055, 'matte', 'box')
      for (let j = 0; j <= (net ? 0 : n); j++) {
        const [x, , z] = w.pt((w.len * j) / n, 0)
        b.post(metal, x, b.at(x, z) - 0.13, z, (net ? (mini ? 0.94 : 1.1) : 3.28) + 0.13, 0.085)
      }
      if (near)
        solids.push(
          walker.box(
            ...w.pt(w.len / 2, (low[1] + right[1]) / 2 + (net ? 0.38 : 1.3)),
            w.len,
            net ? 1.14 : 4,
            0.084,
            w.yaw,
          ),
        )
    }
    for (const [u, v] of centers)
      for (const side of [-1, 1]) barrier([u + side * (mini ? 3.35 : 6.36), v], [u, v], true)
    for (const side of [-1, 1]) {
      barrier([-l, side * d], [l, side * d])
      // Leave an opening in each sideline, away from the posts.
      const gate = mini ? 3.3 : 4.7
      barrier([side * l, -d], [side * l, gate - 1.02])
      barrier([side * l, gate + 1.02], [side * l, d])
      if (!mini)
        for (const v of [-12, 11]) {
          const base = pos(side * l, v, 0),
            cap = pos(side * l, v, 8.1)
          b.post(metal, ...base, 8.1, 0.14)
          b.rod(metal, cap, pos(side * (l - 1.01), v, 8.1), 0.115)
          b.box(0x343637, ...pos(side * (l - 1), v, 8.06), 0.84, 0.18, 0.47, -angle - (group.yaw ?? 0))
          if (near) b.box(0xe3e4d6, ...pos(side * (l - 1), v, 7.955), 0.74, 0.04, 0.4, -angle - (group.yaw ?? 0))
        }
      if (stadium) {
        const w = new Wall(b, ...at(side * l, -d), ...at(side * l, d))
        for (let j = 0; j < 3; j++)
          for (const [start, end] of [
            [3, 21.95],
            [25, 34],
          ]) {
            const u = (start + end) / 2,
              out = -side * (0.5 + j * 0.71),
              height = 74.91 + j * 0.36
            w.ledge(concrete, u, height - 0.64, end - start, 1.28, 0.72, out)
            w.ledge(0x89745c, u, height + 0.035, end - start, 0.08, 0.66, out)
            if (near) solids.push(walker.box(...w.pt(u, height - 0.6, out), end - start, 1.34, 0.72, w.yaw))
          }
      }
    }
  }
  return solids
}

// The old footprint follows the pre-renovation building. Preserve the survey ID
// but use the wedge between the entrance walk and the west stadium terrace.
const nw = goldmanPoint(-15.6, -42.7),
  sw = goldmanPoint(-38.3, 11.3)
const se = goldmanPoint(-13.5, 18.3),
  ne = goldmanPoint(-8, -41.7)
export function goldmanPlan(lot: Building) {
  if (lot.id !== '0011349' || lot.p.length !== 8 || lot.p[0][0] !== -4777.34) return
  return { ...lot, p: [nw, sw, se, ne], base: 74.96, top: 79.36 }
}

export function goldmanClub(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  if (lot.id !== '0011349' || lot.p.length !== 4 || lot.p[0][0] !== nw[0]) return
  const w = new Wall(b, ...nw, ...sw),
    east = new Wall(b, ...se, ...ne)
  const parts: Part[] = []
  const site: Site = { w, parts, lot, near, owned }
  const left = 22.4,
    right = 30.1
  const p = [nw, point(w, left, 0), point(w, left, -2.47), point(w, right, -2.47), point(w, right, 0), sw, se, ne]
  parts.push({ p, base: 70, top: lot.top })
  roof(b, lot.p, lot.top, 0x8d9393, 'roof')
  for (const [i, a] of p.entries()) {
    const wall = new Wall(b, ...a, ...p[(i + 1) % p.length])
    const glass = i === 2 || i === 6 || i === 5
    wall.face('flat', glass ? 0x324146 : 0xd1cbbd, 0, 70, wall.len, lot.top - 70)
    wall.ledge(metal, wall.len / 2, 79.18, wall.len + 0.05, 0.32, 0.31, 0.06)
    if (glass) {
      const count = Math.ceil(wall.len / 1.54)
      for (let j = 0; j < count; j++) {
        const dx = wall.len / count,
          u = (j + 0.5) * dx
        wall.face('glass', 0xb8d8df, u - dx / 2 + 0.04, 75.08, dx - 0.08, 3.61, 0.05, cell(32 + (j % 12)))
        wall.ledge(metal, u - dx / 2, 76.99, 0.058, 4.02, 0.14, 0.09)
        if (i === 2 && j === 2) wall.ledge(0xd3b989, u + 0.42, 76.18, 0.057, 0.89, 0.12, 0.16)
      }
      wall.ledge(metal, wall.len / 2, 77.73, wall.len, 0.08, 0.15, 0.075)
      wall.ledge(0x525655, wall.len / 2, 74.47, wall.len, 1.27, 0.26, 0.1)
    } else if (near && wall.len > 8) {
      for (let j = 0; j < 21; j++) wall.ledge(0xb6b0a5, wall.len / 2, 75.23 + j * 0.19, wall.len, 0.016, 0.022, 0.012)
    }
  }
  w.ledge(0x343938, (left + right) / 2, 78.92, right - left, 0.27, 4.2, -0.59)
  w.ledge(0x986f46, (left + right) / 2, 78.76, right - left, 0.08, 4.18, -0.59)
  for (const [start, end] of [
    [0, left],
    [right, w.len],
  ])
    w.ledge(0xd7d2c4, (start + end) / 2, 79.48, end - start, 0.63, 0.29, 0.05)
  east.ledge(metal, east.len / 2, 79.12, east.len, 0.28, 1.63, 0.63)
  for (let j = 0; j < 13; j++) b.post(metal, ...east.pt(0.6 + (j * (east.len - 1.2)) / 12, 74.21, 1.21), 4.85, 0.115)
  sign(site, w, 'west', left - 2.25, 77.05, 3.73, 0.58, 0.06, ['GOLDMAN TENNIS CENTER'], '#eee6cb', '#483c35')
  const rim = new Wall(b, ...goldmanPoint(-25, -51), ...goldmanPoint(-31, -24))
  const marker = new Wall(b, ...goldmanPoint(4, -61.6), ...goldmanPoint(-7.6, -59.1))
  for (const wall of [rim, marker]) {
    wall.ledge(concrete, wall.len / 2, 74.82, wall.len, 1.88, 0.32)
    const ends = [point(wall, 0, 0), point(wall, wall.len, 0), point(wall, wall.len, -0.27), point(wall, 0, -0.27)]
    parts.push({ p: ends, base: 73.8, top: 75.76 })
  }
  sign(
    site,
    marker,
    'garden',
    marker.len - 2.48,
    75.19,
    4.43,
    0.71,
    0.19,
    ['GOLDMAN TENNIS CENTER'],
    '#fff4df',
    '#493932',
  )
  if (near) {
    for (let j = 0; j < 3; j++) b.post(0x747978, ...w.pt(-3.5, 74.82, 1.14 + 1.51 * j), 1.07, 0.12)
    const rng = random(11349)
    const plant = (x: number, z: number, size: number) => {
      const y = b.at(x, z)
      b.solid(
        'crown',
        rng() < 0.5 ? 0x556d37 : 0x364d2a,
        x,
        y + size * 0.33,
        z,
        size * 1.16,
        size,
        size * 1.04,
        rng() * 3,
      )
      if (size > 1.3) return
      for (let j = 0; j < 3; j++) {
        const d = size * (0.11 + rng() * 0.2)
        b.solid(
          'crown',
          rng() < 0.45 ? 0x964877 : 0xc36999,
          x + (rng() - 0.5) * size * 0.73,
          y + size * (0.62 + 0.19 * rng()),
          z + (rng() - 0.5) * size * 0.73,
          d * 1.3,
          d,
          d,
          rng() * 3,
        )
      }
    }
    for (let j = 0; j < 21; j++) {
      const [x, , z] = w.pt(-1.5 - rng() * 3.6, 0, -0.58 - j * 0.41)
      plant(x, z, 1.01 + rng() * 1.16)
    }
    for (let j = 0; j < rim.len - 1; j += 0.67) {
      const [x, , z] = rim.pt(0.5 + j, 0, 0.77 + rng() * 0.52)
      plant(x, z, 0.65 + 0.61 * rng())
      if (j < 4) continue
      const [a, , d] = rim.pt(j, 0, 5.6 + 1.4 * rng())
      plant(a, d, 0.9 + 1.55 * rng())
    }
    for (let j = 0; j < marker.len; j += 0.84) {
      const [x, , z] = marker.pt(j, 0, 0.77 + 0.6 * rng())
      plant(x, z, j < 6 ? 1.2 + rng() * 1.21 : 0.47 + 0.31 * rng())
      const [a, , d] = marker.pt(j, 0, -1.46)
      plant(a, d, 1.38 + 1.1 * rng())
    }
  }
  return parts
}
