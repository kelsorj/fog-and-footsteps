import type { Griffith } from './griffith'
import type { Housing } from './housing'
import type { Harbor } from './wharf'
import type { Sunnydale } from './sunnydale'
import type { Headlands } from './goldenGate'
import type { Fort } from './fortPoint'
import type { Yard } from './pier70'
import { peacePaving } from './japantown'
import type { Point } from './geometry'
import { bounds, trace } from './parkWater'

type Frame = [number, number, number, number, number]
type Field = { rings: Point[][]; sport: string; frame: Frame; id: number }
type Track = { rings: Point[][]; lines: Point[][]; id: number }
const fills = {
  park: '#849864',
  yardPaving: '#828d94',
  playMat: '#708e83',
  paving: '#c2b6a7',
  grass: '#97b565',
  garden: '#58844d',
  scrub: '#738549',
  wood: '#45683d',
  wetland: '#64847a',
  sand: '#d9c49d',
  beach: '#dbc8a4',
  play: '#bc865b',
  pool: '#469397',
  parking: '#68696a',
  swimming: '#36a9bb',
}
type Ground = Partial<Record<keyof typeof fills, Point[][][]>> & { walk: Point[][]; steps: Point[][] }
export type RoofPark = Ground & { deck: Point[][][]; frame: Frame }
export type SpaceData = Ground & {
  fields: Field[]
  tracks: Track[]
  trees: Point[]
  roof: RoofPark
  omit: string[]
  headlands: Headlands
  fort: Fort
  harbor: Harbor
  sunnydale: Sunnydale
  housing: Housing
  griffith: Griffith
  low: Record<string, number>
  yardRoofs?: Record<string, { p: Point[]; height: number }>
  yard: Yard
  works: Point[][]
  soma: Record<
    | 'north'
    | 'west'
    | 'south'
    | 'east'
    | 'ballroom'
    | 'square'
    | 'creativity'
    | 'carousel'
    | 'expansion'
    | 'annex',
    Point[]
  >
  museum: Point[][]
}

export function outline(rings: Point[][]) {
  const result = new Path2D()
  for (const ring of rings) result.addPath(trace(ring))
  return result
}

type Paint = { path: Path2D; color: string; width?: number; field?: Field; lanes?: Path2D }

export function plan(data: Ground) {
  const items: [Point[], Paint][] = []
  for (const key of Object.keys(fills) as (keyof typeof fills)[]) {
    for (const rings of data[key] ?? []) {
      const item: Paint = { path: outline(rings), color: fills[key] }
      if (key === 'swimming') {
        const { west, north, east, south } = bounds(rings[0])
        const rim = trace(rings[0])
        rim.closePath()
        // Illustrative lane ropes in the two east–west lap pools on Drumm.
        if (rings[0].length === 4 && east - west > 15) {
          const count = Math.round((south - north) / 2.3)
          for (let i = 1; i < count; i++) {
            const z = north + ((south - north) * i) / count
            rim.moveTo(west, z)
            rim.lineTo(east, z)
          }
        }
        item.lanes = rim
      }
      items.push([rings[0], item])
    }
  }
  for (const line of data.walk) items.push([line, { path: trace(line), color: '#d2c5ac', width: 2.25 }])
  for (const line of data.steps) items.push([line, { path: trace(line), color: '#a29888', width: 2.4 }])
  return items
}

function pitchColor(sport: string) {
  if (sport.includes('basketball')) return '#957765'
  if (sport === 'tennis' || sport === 'pickleball') return '#487e85'
  if (sport.includes('volleyball') || sport === 'boules') return '#c8b18b'
  if (sport === 'skateboard') return '#999791'
  if (sport.includes('baseball') || sport === 'softball') return '#819956'
  return '#63945a'
}

function mark(g: CanvasRenderingContext2D, p: Path2D, field: Field) {
  const {
    sport,
    frame: [cx, cz, w, d, a],
  } = field
  g.save()
  g.clip(p, 'evenodd')
  g.translate(cx, cz)
  g.rotate(a)
  g.strokeStyle = '#f2f0dc'
  g.lineWidth = w > 40 ? 0.24 : 0.14
  const line = (x: number, y: number, u: number, v: number) => {
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(u, v)
    g.stroke()
  }
  const circle = (x: number, r: number) => {
    g.beginPath()
    g.arc(x, 0, r, 0, Math.PI * 2)
    g.stroke()
  }
  const x = w / 2 - 0.22,
    z = d / 2 - 0.22
  if (
    sport.includes('soccer') ||
    sport.includes('football') ||
    sport === 'rugby_union' ||
    sport === 'lacrosse'
  ) {
    g.fillStyle = '#bada8838'
    for (let j = 0; j < 12; j += 2) g.fillRect(-w / 2 + (j * w) / 12, -d / 2, w / 12, d)
    g.strokeRect(-x, -z, 2 * x, 2 * z)
    line(0, -z, 0, z)
    if (sport.includes('football')) {
      const unit = (2 * x) / 120
      for (let i = 10; i <= 110; i += 5) {
        const h = -x + unit * i
        line(h, -z, h, z)
        for (const k of [-1, 1])
          for (let j = 1; j < 5 && i < 110; j++)
            line(h + j * unit, k * z * 0.32, h + j * unit, k * z * 0.32 + 0.6)
      }
    } else if (sport.includes('soccer')) {
      circle(0, Math.min(z * 0.29, 9.15))
      for (const s of [-1, 1]) {
        g.strokeRect(x * s, -z * 0.61, -s * x * 0.315, z * 1.22)
        g.strokeRect(x * s, -z * 0.29, -s * x * 0.108, z * 0.58)
      }
    } else if (sport === 'lacrosse') for (const s of [-1, 1]) circle(x * s * 0.7, z * 0.23)
    else for (const s of [-1, 1]) line(s * x * 0.56, -z, s * x * 0.56, z)
  } else if (sport === 'four_square') {
    const shades = ['#5385a0', '#bf6652', '#cc9c54', '#559271']
    for (let i = 0; i < 4; i++) {
      g.fillStyle = shades[i]
      g.fillRect(i & 1 ? 0 : -x, i & 2 ? 0 : -z, x, z)
    }
    g.strokeRect(-x, -z, x * 2, z * 2)
    line(0, -z, 0, z)
    line(-x, 0, x, 0)
  } else if (sport === 'tennis' || sport === 'pickleball') {
    const l = Math.min(x, sport === 'tennis' ? 11.89 : 6.71),
      h = Math.min(z, sport === 'tennis' ? 5.49 : 3.05)
    // The six Lincoln High courts have brick red playing surfaces.
    g.fillStyle = field.id >= 865527407 && field.id <= 865527412 ? '#ad5d57' : '#416c88'
    g.fillRect(-l, -h, 2 * l, 2 * h)
    g.strokeRect(-l, -h, 2 * l, 2 * h)
    line(0, -h, 0, h)
    if (sport === 'tennis') {
      g.strokeRect(-l, -h * 0.75, 2 * l, h * 1.5)
      g.strokeRect(-l * 0.54, -h * 0.75, l * 1.08, h * 1.5)
      line(-l * 0.54, 0, l * 0.54, 0)
    } else
      for (const s of [-1, 1]) {
        line(l * s * 0.32, -h, l * s * 0.32, h)
        line(l * s * 0.32, 0, l * s, 0)
      }
  } else if (sport.includes('basketball')) {
    if (field.id === 74143793) {
      g.fillStyle = '#3c6681'
      g.fillRect(-x, -z, 2 * x, 2 * z)
    }
    g.strokeRect(-x, -z, 2 * x, 2 * z)
    line(0, -z, 0, z)
    circle(0, z * 0.22)
    for (const s of [-1, 1]) {
      g.strokeRect(x * s, -z * 0.31, -x * s * 0.4, z * 0.62)
      circle(x * s * 0.6, z * 0.23)
      circle(x * s * 0.9, z * 0.86)
    }
  } else if (sport.includes('baseball') || sport === 'softball') {
    // The boundary alone doesn't identify home plate on a shared rectangle.
    // Mark only a corner flanked by long, nearly perpendicular foul lines.
    const ring = field.rings[0]
    let best = 0,
      theta = 0,
      origin: Point | undefined
    ring.forEach(([u, v], i) => {
      const l = ring[(i + ring.length - 1) % ring.length],
        r = ring[(i + 1) % ring.length]
      const b = Math.atan2(l[1] - v, l[0] - u),
        c = Math.atan2(r[1] - v, r[0] - u)
      const n = Math.min(Math.hypot(l[0] - u, l[1] - v), Math.hypot(r[0] - u, r[1] - v))
      if (n > best && n > d * 0.28 && Math.abs(Math.cos(b - c)) < 0.25 && ring.length > 5) {
        origin = [u, v]
        best = n
        theta = Math.atan2(Math.sin(b) + Math.sin(c), Math.cos(b) + Math.cos(c))
      }
    })
    if (origin && w < 160) {
      g.rotate(-a)
      g.translate(origin[0] - cx, origin[1] - cz)
      g.rotate(theta)
      g.translate(d * 0.11, 0)
      const base = Math.min(d * 0.255, 19.4)
      g.fillStyle = '#bb8a61'
      g.beginPath()
      g.moveTo(-4, 0)
      g.arc(0, 0, base * 2.36, -0.89, 0.89)
      g.closePath()
      g.fill()
      g.fillStyle = '#709151'
      g.beginPath()
      g.moveTo(base * 0.15, 0)
      g.lineTo(base, base * 0.85)
      g.lineTo(base * 1.85, 0)
      g.lineTo(base, -base * 0.85)
      g.fill()
      g.fillStyle = '#bb8a61'
      g.beginPath()
      g.arc(base, 0, base * 0.18, 0, Math.PI * 2)
      g.fill()
      for (const s of [-1, 1]) line(0, 0, w, w * s)
      g.fillStyle = '#f5edd5'
      for (const [u, v] of [
        [0, 0],
        [1, 1],
        [2, 0],
        [1, -1],
      ])
        g.fillRect(u * base - 0.52, v * base - 0.52, 1.04, 1.04)
    }
  }
  g.restore()
}

export function paint(g: CanvasRenderingContext2D, item: Paint) {
  g.fillStyle = item.color
  if (item.width) {
    g.lineWidth = item.width
    g.strokeStyle = item.color
    g.stroke(item.path)
  } else {
    g.fill(item.path, 'evenodd')
    if (item.lanes) {
      g.save()
      g.clip(item.path, 'evenodd')
      g.strokeStyle = '#f2ecd7'
      g.lineWidth = 0.13
      g.stroke(item.lanes)
      g.restore()
    }
    if (item.field) mark(g, item.path, item.field)
  }
}

// A path shared by adjacent tiles is always drawn in world coordinates.
export class OpenSpaces {
  private cells = new Map<string, Paint[]>()
  readonly omit: Set<string>
  constructor(readonly data: SpaceData) {
    this.omit = new Set(data.omit)
    const items = plan(data)
    for (const track of data.tracks) {
      // The red surface at Lincoln High continues inside both bends.
      // The marked football pitch is painted over the center below.
      if (track.id === 7767098 && track.rings.length === 2)
        items.push([track.rings[1], { path: trace(track.rings[1]), color: '#a95c52' }])
      const lanes = new Path2D()
      for (const ring of [...track.rings, ...track.lines]) {
        const path = trace(ring)
        path.closePath()
        lanes.addPath(path)
      }
      items.push([
        track.rings[0],
        { path: outline(track.rings), lanes, color: track.lines.length >= 3 ? '#ad5647' : '#568094' },
      ])
    }
    for (const field of data.fields) {
      // The Noriega center has painted lines on a paved play yard.
      if (field.id === 1202312173) {
        const yard: Point[] = [[-8862.59, 2800.18], [-8884.97, 2797.85], [-8891.2, 2856.32], [-8868.62, 2858.7]]
        items.push([yard, { path: outline([yard]), color: '#767779' }])
        items.push([field.rings[0], { path: outline(field.rings), color: '#d6d2be', width: 0.075 }])
        continue
      }
      items.push([field.rings[0], { field, path: outline(field.rings), color: field.id === 74143793 ? '#46715e' : pitchColor(field.sport) }])
    }
    for (const [p, item] of items) {
      const { west, north, east, south } = bounds(p)
      for (let i = Math.floor(west / 250); i <= Math.floor(east / 250); i++)
        for (let j = Math.floor(north / 250); j <= Math.floor(south / 250); j++) {
          const key = i + '_' + j
          if (!this.cells.has(key)) this.cells.set(key, [])
          this.cells.get(key)!.push(item)
        }
    }
  }
  paint(g: CanvasRenderingContext2D, x: number, z: number, inset = false) {
    const items = this.cells.get(x / 250 + '_' + z / 250)
    if (!items) return
    g.save()
    for (const item of items) {
      if (!inset) {
        paint(g, item)
        if (x === -2000 && z === 250 && item.color === fills.paving) {
          g.save()
          g.clip(item.path, 'evenodd')
          peacePaving(g)
          g.restore()
        }
      } else if (!item.width) {
        g.fillStyle = item.field
          ? '#346758'
          : item.color === fills.pool
            ? '#1b4d64'
            : item.color === fills.parking
              ? '#425361'
              : '#26584d'
        g.fill(item.path, 'evenodd')
      }
    }
    g.restore()
  }
}
