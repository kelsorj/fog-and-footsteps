import * as T from 'three'
import { bayBridge, type BaySpan } from './bayBridge'
import { Batch, Wall, roof, type Point, type Building } from './geometry'
import { bounds, trace } from './parkWater'
import type { Street } from './streetDetail'

type Lot = Building & { name: string; levels: number }
export type IslandData = {
  span: BaySpan
  ground: Record<string, Point[][]>
  roads: Street[]
  piers: [number, Point[]][]
  breakwater: Point[]
  trees: Point[]
  lots: Lot[]
  omit: string[]
}
const style: [string, string, number?][] = [
  ['yard', '#899459'],
  ['campus', '#969570'],
  ['hill', '#718151'],
  ['industrial', '#99958c'],
  ['earth', '#b4a07e'],
  ['scrub', '#647345'],
  ['lawn', '#87a05c'],
  ['plaza', '#cbbda7'],
  ['sand', '#e0c79c'],
  ['parking', '#747474'],
  ['service', '#686766', 4],
  ['trail', '#b9af95', 2],
  ['promenade', '#c9bea8', 4],
  ['field', '#6d964b'],
  ['soccer', '#488556'],
  ['baseball', '#759951'],
  ['court', '#4a8288'],
]
function marks(g: CanvasRenderingContext2D, p: Point[], key: string) {
  const [a, b, c] = p
  const len = ([x, z]: Point, [u, v]: Point) => Math.hypot(x - u, z - v)
  let l = len(a, b),
    w = len(b, c)
  let side = a
  if (l < w) {
    ;[l, w] = [w, l]
    side = c
  }
  if (key === 'field' && (p.length !== 5 || l < 100)) return
  g.save()
  g.translate(...b)
  g.rotate(Math.atan2(side[1] - b[1], side[0] - b[0]))
  if ((side[0] - b[0]) * (a[1] + c[1] - 2 * b[1]) < (side[1] - b[1]) * (a[0] + c[0] - 2 * b[0]))
    g.scale(1, -1)
  g.strokeStyle = '#e5e8d4'
  g.lineWidth = l > 50 ? 0.32 : 0.16
  g.fillStyle = '#a3c37a44'
  for (let i = 0; i < 12; i += 2) g.fillRect((l * i) / 12, 0, l / 12, w)
  g.strokeRect(1, 1, l - 2, w - 2)
  const circle = (x: number, y: number, r: number) => {
    g.beginPath()
    g.arc(x, y, r, 0, Math.PI * 2)
    g.stroke()
  }
  g.strokeRect(1, 1, l / 2 - 1, w - 2)
  if (key === 'soccer') circle(l / 2, w / 2, l * 0.085)
  for (let i = 0; i < 2; i++) {
    if (key === 'soccer') {
      g.strokeRect(1, w * 0.2, l * 0.155, w * 0.6)
      g.strokeRect(1, w * 0.36, l * 0.05, w * 0.28)
      circle(1 + l * 0.1, w / 2, 0.24)
    } else {
      for (const m of [13, 20, 45, 65]) g.strokeRect(1, 1, m, w - 2)
      g.strokeRect(1, w / 2 - 7, 4.5, 14)
    }
    g.translate(l, 0)
    g.scale(-1, 1)
  }
  g.restore()
}
function diamond(g: CanvasRenderingContext2D, x: number, z: number, angle: number) {
  g.save()
  g.translate(x, z)
  g.rotate(angle)
  g.fillStyle = '#b78c5e'
  g.beginPath()
  g.moveTo(-4, 4)
  g.arc(0, 0, 40, -1.67, 0.1)
  g.fill()
  g.fillStyle = '#74934a'
  g.fillRect(2, -20, 18, 18)
  g.strokeStyle = '#f4ebd8'
  g.lineWidth = 0.4
  g.strokeRect(0, -22, 22, 22)
  g.beginPath()
  g.moveTo(0, -80)
  g.lineTo(0, 0)
  g.lineTo(80, 0)
  g.stroke()
  g.restore()
}
const cream = 0xe8e4d8,
  blue = 0x466779
function floors(b: Batch, p: Point[], low: number, high: number, n: number, wall: number, terminal = false) {
  const step = (high - low) / n
  roof(b, p, high, 0xcacac3)
  let prev = p.at(-1)!
  for (const next of p) {
    const w = new Wall(b, ...prev, ...next)
    prev = next
    if (w.len < 0.01) continue
    // Divide the elevation into courses so window bands never z-fight the walls.
    const glass = terminal ? 0.42 : 0.65
    w.face('flat', wall, 0, low - 4, w.len, 4)
    for (let i = 0; i < n; i++) {
      const y = low + i * step
      w.face('flat', wall, 0, y, w.len, (1 - glass) * step)
      w.face('flat', i % 3 === 1 ? 0x527588 : blue, 0, y + (1 - glass) * step, w.len, step * glass)
    }
    const bays = Math.ceil(w.len / (terminal ? 9 : 4.2))
    for (let i = 0; i < bays; i++)
      w.ledge(wall, (i * w.len) / bays, (low + high) / 2, terminal ? 0.42 : 0.75, high - low, 0.46)
    w.ledge(cream, w.len / 2, high, w.len, 0.58, 0.98)
  }
}
function hangar(b: Batch, lot: Lot) {
  const pale = lot.name === 'Building 2'
  const w = pale ? new Wall(b, ...lot.p[0], ...lot.p[5]) : new Wall(b, ...lot.p[1], ...lot.p[15])
  const depth = pale ? 82 : 89,
    y = lot.top - 7
  floors(b, lot.p, lot.base, y, 2, cream, true)
  // The broad door faces and barrel vaults run along the former seaplane apron.
  const rise = (i: number) => y + 7 * Math.sin((Math.PI * i) / 24)
  for (let i = 0; i < 24; i++) {
    const x = (w.len * i) / 24,
      u = (w.len * (i + 1)) / 24
    b.quad(
      'flat',
      pale ? 0xd2d3cd : 0x6b7176,
      w.pt(x, rise(i)),
      w.pt(u, rise(i + 1)),
      w.pt(u, rise(i + 1), depth),
      w.pt(x, rise(i), depth),
    )
    for (const v of [0, depth]) {
      b.quad('flat', cream, w.pt(x, y, v), w.pt(u, y, v), w.pt(u, rise(i + 1), v), w.pt(x, rise(i), v))
      w.ledge(i % 3 === 0 ? 0x909e9f : 0xb2bdbc, (x + u) / 2, y - 5, u - x - 0.18, 9, 0.8, v)
    }
    if (i % 4 === 0 && i) w.ledge(cream, x, rise(i) + 0.1, 0.44, 0.25, depth, depth / 2)
  }
}
function building(b: Batch, lot: Lot) {
  const { p, base, top, name, levels } = lot
  if (name === 'Building 2' || name === 'Building 3') return hangar(b, lot)
  if (name === 'Isle House') {
    const w = new Wall(b, ...p[0], ...p[1])
    const tower: Point[] = [
      [5, 26],
      [37, 26],
      [37, 59],
      [7, 63],
    ].map(([u, v]) => {
      const [x, , z] = w.pt(u, 0, v)
      return [x, z]
    })
    floors(b, p, base, base + 12, 3, cream)
    floors(b, tower, base + 12, top, levels - 3, 0xe6e6dd)
    w.ledge(0xaab2b5, 21, top + 1, 17, 2, 16, 43)
    for (let k = 0; k < 4; k++)
      w.ledge(cream, 6 + 10 * k, (top + base + 12) / 2, 1.35, top - base - 11, 1.68, 26)
    return
  }
  if (lot.id === 'island-34313513') {
    floors(b, p, base + 2, top, levels, 0xc6b7a2, true)
    const axis = new Wall(b, ...p[0], ...p[1])
    for (const u of [9, 40]) axis.ledge(0xa6a5a1, u, top + 0.7, 5, 1.4, 3, 15)
    return
  }
  const terminal = name === 'Building One'
  floors(b, p, base, top, levels, name === 'Hawkins' ? 0xb88667 : cream, terminal)
  if (terminal) {
    b.post(cream, 3773, top - 1, -2235, 4, 9)
    b.post(blue, 3773, top + 3, -2235, 2.5, 10)
    b.post(cream, 3773, top + 5.5, -2235, 0.65, 11)
    b.post(0x898686, 3773, top + 6, -2235, 6, 0.14)
  }
}
function waterfront(b: Batch, data: IslandData) {
  for (const [id, p] of data.piers) {
    const closed = p[0][0] === p.at(-1)![0] && p[0][1] === p.at(-1)![1]
    if (closed) roof(b, p.slice(0, -1), 1.8, 0xbab5a6)
    for (let i = 1; i < p.length; i++) {
      const w = new Wall(b, ...p[i - 1], ...p[i])
      if (w.len < 0.01) continue
      w.ledge(0xa29b88, w.len / 2, 1.38, w.len, 0.8, closed ? 0.35 : 2.8)
      for (let d = 0; d < w.len; d += 14) b.box(0x635b56, ...w.pt(d, 0.18), 0.7, 3.6, 0.7)
      if (id === 1036802529 && i === 1) {
        w.ledge(0xebe8db, 20, 6.3, 28, 0.5, 8, 6)
        for (const v of [3, 9]) for (let u = 7; u <= 33; u += 6.5) w.ledge(cream, u, 4, 0.3, 4.5, 0.3, v)
      }
      if (id === 28353139) {
        for (let d = 6; d < w.len; d += 8)
          for (const side of [-1, 1]) {
            w.ledge(0xb1ab99, d, 0.88, 1, 0.6, 11, side * 6)
            if ((d + side) % 5 === 0) continue
            w.ledge(cream, d + 3, 0.62, 3, 1.5, 9, side * 7)
            w.ledge(blue, d + 3, 1.5, 2.1, 0.55, 5.3, side * 7)
            b.box(cream, ...w.pt(d + 3, 7.2, side * 7), 0.18, 12, 0.18)
          }
      }
    }
  }
  for (let i = 1; i < data.breakwater.length; i++) {
    const w = new Wall(b, ...data.breakwater[i - 1], ...data.breakwater[i])
    w.ledge(0xc3bfae, w.len / 2, 0.55, w.len, 1.6, 2.2)
  }
  const y = b.at(3825, -1464)
  for (const dx of [-1, 1]) b.rod(0xc6c4b5, [3825 + dx * 1.5, y, -1464], [3825, y + 21, -1464], 1.15)
}
export class Islands {
  readonly omit
  readonly lots
  private readonly shapes
  constructor(
    b: Batch,
    scene: T.Scene,
    readonly data: IslandData,
  ) {
    this.omit = new Set(data.omit)
    this.lots = new Set(data.lots.map((l) => l.id))
    this.shapes = style.flatMap(([key, color, width]) =>
      data.ground[key].map((p) => ({ key, p, color, width, path: trace(p), ...bounds(p) })),
    )
    const approaches: Street[] = [...data.roads]
    for (const k of ['service', 'trail', 'promenade']) {
      for (const path of data.ground[k]) approaches.push(['', k === 'trail' ? 2 : 4, path])
    }
    bayBridge(b, scene, data.span, approaches)
    const group = new T.Group()
    group.name = 'Treasure Island and Yerba Buena Island'
    for (const lot of data.lots) {
      const model = new T.Group()
      model.name = lot.name
      building(b, lot)
      b.build(model, false)
      group.add(model)
    }
    waterfront(b, data)
    b.build(group, false)
    scene.add(group)
  }
  paint(g: CanvasRenderingContext2D, x: number, z: number, w: number, d: number, inset = false) {
    if (x + w < 3100 || x > 4900 || z + d < -4200 || z > -950) return
    g.save()
    for (const f of this.shapes) {
      if (f.east < x || f.west > x + w || f.north > z + d || f.south < z) continue
      if (f.width) {
        g.lineWidth = f.width
        g.strokeStyle = inset ? '#425958' : f.color
        g.stroke(f.path)
        continue
      }
      g.fillStyle = inset
        ? ['industrial', 'parking', 'plaza', 'earth'].includes(f.key)
          ? '#2c4148'
          : '#26584d'
        : f.color
      g.fill(f.path)
      if (inset) continue
      if (f.key === 'soccer' || f.key === 'field') marks(g, f.p, f.key)
      if (f.key === 'baseball') {
        g.save()
        g.clip(f.path)
        if (f.west > 4350) diamond(g, 4414, -2825, -0.33)
        else if (f.west > 4100) diamond(g, 4246, -3093, -0.32)
        else diamond(g, 3825, -2792, -0.33)
        g.restore()
      }
    }
    if (inset) {
      g.strokeStyle = '#526976'
      g.lineWidth = 2.5
      for (const [, p] of this.data.piers) g.stroke(trace(p))
    } else if (w > 250) {
      g.strokeStyle = '#54565b'
      for (const [, width, p] of this.data.roads) {
        g.lineWidth = width
        g.stroke(trace(p))
      }
    }
    g.restore()
  }
}
