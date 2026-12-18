import * as T from 'three'
import { Batch, Wall, white, type Elevation, type Finish, type Rect } from './geometry'
import type { Walker } from './physics'
import stations from './stations.json'

export { stations }
export type Station = (typeof stations)[number]
export type Door = Station['doors'][number]
export const access = stations.flatMap((site) => site.doors.map((door) => ({ site, door })))
export const agency = (site: Station) => (site.bart ? (site.muni ? 'BART  •  Muni' : 'BART') : 'Muni Metro')
export const accent = (site: Station) => (site.bart ? '#0069a5' : '#b52334')
export function outside(door: Door, gap = 4) {
  const d = gap + (door.kind === 'lift' ? 1.15 : 2.7)
  return { x: door.x - Math.cos(door.angle) * d, z: door.z - Math.sin(door.angle) * d }
}

// One page per loaded interior, one shared page for the street signs.
export class Boards {
  private ctx: CanvasRenderingContext2D
  private labels = new Map<string, Rect>()
  material: T.MeshBasicMaterial
  constructor(rows = 16) {
    const c = document.createElement('canvas')
    c.width = 2048
    c.height = rows * 128
    this.ctx = c.getContext('2d')!
    const map = new T.CanvasTexture(c)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    this.material = new T.MeshBasicMaterial({ map, toneMapped: false })
  }
  paint(label: string, bg = '#122936', sub = '') {
    const key = JSON.stringify([label, bg, sub])
    const old = this.labels.get(key)
    if (old) return old
    const g = this.ctx,
      i = this.labels.size,
      x = (i % 4) * 512,
      y = Math.floor(i / 4) * 128,
      h = g.canvas.height
    if (y >= h) throw Error('Station sign page full')
    g.fillStyle = bg
    g.fillRect(x, y, 512, 128)
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = '#faffff'
    g.font = 'bold ' + (sub ? 54 : 68) + 'px Arial'
    g.fillText(label, x + 256, y + (sub ? 46 : 65), 472)
    if (sub) {
      g.font = 'bold 34px Arial'
      g.fillStyle = '#ffe5a3'
      g.fillText(sub, x + 256, y + 99, 472)
    }
    this.material.map!.needsUpdate = true
    const uv: Rect = [(x + 3) / 2048, 1 - (y + 125) / h, (x + 509) / 2048, 1 - (y + 3) / h]
    this.labels.set(key, uv)
    return uv
  }
  sign(
    b: Batch,
    x: number,
    y: number,
    z: number,
    width: number,
    angle: number,
    label: string,
    bg?: string,
    sub?: string,
  ) {
    const u = (Math.sin(angle) * width) / 2,
      v = (-Math.cos(angle) * width) / 2
    const wall = new Wall(b, x - u, z - v, x + u, z + v)
    wall.ledge(0x142630, width / 2, y, width + 0.06, width / 4 + 0.06, 0.09, -0.05)
    wall.face('wayfinding', white, 0, y - width / 8, width, width / 4, 0, this.paint(label, bg, sub))
  }
  dispose() {
    this.material.map!.dispose()
    this.material.dispose()
  }
}

let outsideBoards: Boards | undefined
// Alpha-cut the pavement only in close tiles. Include openings that span a tile boundary.
export function stairOpenings(g: CanvasRenderingContext2D, x: number, z: number) {
  let cut = false
  for (const { door: d } of access) {
    if (
      d.gtfs === 'POWL_7' ||
      d.kind === 'lift' ||
      Math.abs(d.x - x - 125) > 129 ||
      Math.abs(d.z - z - 125) > 129
    )
      continue
    g.save()
    g.translate(d.x, d.z)
    g.rotate(d.angle)
    g.clearRect(-2.67, -1.08, 5.29, 2.16)
    g.restore()
    cut = true
  }
  return cut
}

export function entrances(
  parent: T.Group,
  terrain: Elevation,
  finish: Finish,
  player: Walker,
  x: number,
  z: number,
) {
  const colliders = []
  for (const { site, door: d } of access) {
    if (d.gtfs === 'POWL_7' || d.x < x || d.x >= x + 250 || d.z < z || d.z >= z + 250) continue
    const boards = (outsideBoards ??= new Boards(20))
    const group = new T.Group()
    const lift = d.kind === 'lift',
      ramp = d.kind === 'ramp'
    const front = outside(d, 0),
      h = terrain.at(front.x, front.z),
      half = lift ? 1.15 : 2.7
    group.name = site.name + ' ' + d.kind
    group.position.set(d.x, h, d.z)
    group.rotation.y = -d.angle
    const b = new Batch(terrain, { ...finish, wayfinding: boards.material })
    const rail = 0x9cabb0,
      frame = 0x1b3645,
      roof = 0x557381,
      band = site.bart ? 0x027fc4 : 0xcd3139
    // Steel canopy, illuminated valance, tactile threshold and guard rails.
    b.box(frame, 0, 3.13, 0, half * 2 + 0.46, 0.16, 2.63)
    b.box(roof, 0, 3.24, 0, half * 2 + 0.38, 0.09, 2.54)
    b.box(band, 0, 3, 0, half * 2 + 0.4, 0.12, 2.59)
    b.box(0xffcd35, -half - 0.18, 0.054, 0, 0.36, 0.06, 2.25)
    const type = lift ? '↕  Elevator' : ramp ? '↘  Ramp' : '↓  Stairs'
    boards.sign(b, -half - 0.15, 2.65, 0, 2.48, Math.PI, site.name, accent(site), agency(site) + '     ' + type)
    for (const side of [-1, 1]) {
      const a = side * 1.14
      for (const u of [-half + 0.12, half - 0.12]) b.box(frame, u, 1.13, a, 0.14, 3.9, 0.14)
      b.box(0xfffacd, 0, 3.03, a * 0.7, half * 1.68, 0.04, 0.12, 0, 'unlit')
      b.box(frame, 0, 0.12, a, half * 2, 1.5, 0.17)
      b.box(rail, 0, 0.92, a, half * 2, 0.09, 0.19, 0, 'metal')
      boards.sign(
        b,
        0,
        2.61,
        side * 1.24,
        lift ? 2.3 : 2.88,
        (side * Math.PI) / 2,
        agency(site),
        accent(site),
        site.name + '   ' + type,
      )
      if (lift) {
        b.box(roof, 0, 1.95, a, 2.05, 2.15, 0.09)
        b.box(0x7f9ea8, 0, 1.92, a * 1.05, 1.84, 1.75, 0.04)
        b.box(rail, -1.13, 1.16, side * 0.436, 0.11, 2.31, 0.84)
        b.box(0x405762, -1.196, 1.62, side * 0.436, 0.03, 1, 0.63)
      } else {
        b.box(0x405663, 0, -1.68, a, 5.64, 3.58, 0.26)
        b.rod(rail, [-2.6, 1, side * 0.94], [2.6, -1.8, side * 0.94], 0.063, 'metal')
      }
    }
    b.box(frame, half - 0.07, lift ? 1 : 0, 0, 0.16, lift ? 4 : 6, 2.32)
    if (!lift) {
      boards.sign(
        b,
        half - 0.195,
        1.42,
        0,
        1.91,
        Math.PI,
        '↓  Trains',
        accent(site),
        site.muni.split('').join('   ') + (site.bart ? '   BART' : ''),
      )
      b.box(rail, half - 0.18, 0.79, 0, 0.09, 0.06, 2.27)
    }
    if (lift) {
      b.box(frame, -1.01, 1.2, 0, 0.1, 2.42, 2.1)
      b.box(0x2bfad1, -1.24, 1.13, 0.992, 0.06, 0.12, 0.11, 0, 'unlit')
    } else if (ramp) {
      b.rod(rail, [-2.7, 0, 0], [2.7, -2.8, 0], 0.12)
      b.quad('flat', 0x76828a, [-2.7, 0, 1], [2.7, -2.8, 1], [2.7, -2.8, -1], [-2.7, 0, -1])
    } else
      for (let j = 0; j < 18; j++) {
        const shade = 1 - j / 19
        const color = new T.Color(0x96a0a6).multiplyScalar(shade * shade).getHex()
        b.box(color, -2.55 + j * 0.3, -0.12 - j * 0.16, 0, 0.31, 0.24, 2.2)
        b.box(0x29373c, -2.67 + j * 0.3, 0.006 - j * 0.16, 0, 0.05, 0.013, 2.1)
      }
    colliders.push(player.box(d.x, h + 1, d.z, half * 2, 4, 2.36, -d.angle))
    b.build(group)
    parent.add(group)
  }
  return colliders
}
