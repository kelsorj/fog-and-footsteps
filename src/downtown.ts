import type { HarborTide } from './harborTide'
import { griffith } from './griffith'
import { workingDecks, pierFittings } from './workingPiers'
import { pierGate, wharfDeck, locustPassage, fishingHarbor, pierSheds } from './wharf'
import { housing } from './housing'
import { sunnydale } from './sunnydale'
import { fortPoint } from './fortPoint'
import { foundations } from './goldenGate'
import { moldLoft, frame, shops, craneCove, stack, markers } from './pier70'
import { center, parkTower, kearny, webster } from './downtownTowers'
import { academy, deYoung, musicConcourse } from './concourse'
import { buildPeacePlaza } from './japantown'
import { buildCathedral, cathedral } from './cathedral'
import { buildSaintsPeterPaul, saintsPeterPaul } from './saintsPeterPaul'
import { urbanTrees } from './trees'
import * as T from 'three'
import {
  Batch,
  Wall,
  white,
  type Building,
  type Finish,
  type Elevation,
  type Point,
  type V,
} from './geometry'
import { rectangle, transform } from './skylineSite'
import { buildHall, cityHall, civicPlaza } from './civic'
import { type SpaceData } from './openSpaces'
import { transitCenter } from './transbay'
import type { Walker } from './physics'
import { moscone, creativity, sfmoma, gardenBridge } from './moscone'
import { lettering } from './waterfrontGeometry'

// Way 436484314. The side gardens leave the two mapped cross paths at
// v = 9.5 and 39.5 open to Beale, along with a continuous central court.
const bealeYaw = 0.627
export function bealePaving(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(1021.5, 209)
  g.rotate(-bealeYaw)
  g.fillStyle = '#b4a592'
  g.fillRect(0, 0, 43.4, 46.6)
  g.fillStyle = '#d2c4b2'
  g.fillRect(14.4, 6.8, 19.2, 35)
  for (const v of [9.5, 39.5, 45.5]) g.fillRect(1, v - 1.12, 42.4, 2.24)
  for (const u of [2.3, 17, 31]) g.fillRect(u - 1.12, 7, 2.24, 38.5)
  g.strokeStyle = '#907e6d'
  g.lineWidth = 0.13
  for (const side of [0, 1]) g.strokeRect(18.5 + side * 0.5, 12 + side * 0.5, 11 - side, 25 - side)
  g.fillStyle = '#967f6c'
  for (let i = 0; i <= 4; i++)
    for (let j = 0; j <= 10; j++) g.fillRect(18.8 + i * 2.5, 12.3 + j * 2.4, 0.4, 0.4)
  g.restore()
}

function bealePlaza(b: Batch, lots: Building[]) {
  const at = (u: number, v: number) => transform(1021.5, 209, bealeYaw, u, v)
  const trees: Point[] = []
  for (const u of [9, 38.4])
    for (const v of [15.8, 24.5, 33.2]) {
      const [x, z] = at(u, v),
        y = b.at(x, z)
      const side = u === 9 ? 1 : -1
      const box = (c: number, du: number, dv: number, h: number, w: number, dy: number, d: number) => {
        const [a, q] = at(u + du, v + dv)
        b.box(c, a, y + h, q, w, dy, d, bealeYaw)
      }
      box(0x938578, 0, 0, -0.07, 4.52, 1.08, 6.4)
      box(0xd9c8ac, 0, 0, 0.49, 4.65, 0.16, 6.56)
      box(0x405e39, 0, 0, 0.6, 4.14, 0.18, 6.06)
      trees.push([x, z])
      for (const sign of [-1, 1]) {
        for (let i = 0; i < 7; i++) {
          const [a, q] = at(u - 1.68 + i * 0.56, v + sign * 2.53)
          b.solid('crown', i % 2 ? 0x73934d : 0x557136, a, y + 0.84, q, 0.83, 0.74, 1.1)
          b.solid('ball', i % 2 ? 0xc47049 : 0xe6b85b, a, y + 1.14, q, 0.28, 0.16, 0.3)
        }
        // Benches face the open center. Gaps between beds admit foot traffic.
        for (const j of [-1, 1]) box(0x4c4f48, side * 2.6, sign * 1.4 + j * 0.87, 0.17, 0.5, 0.52, 0.12)
        for (let j = 0; j < 4; j++) box(0x916044, side * (2.39 + j * 0.15), sign * 1.4, 0.46, 0.13, 0.1, 2.46)
        box(0x865637, side * 2.35, sign * 1.4, 0.78, 0.11, 0.45, 2.46)
      }
      const [a, q] = at(u + side * 0.3, v)
      lots.push({
        id: 'central-beale-' + u + '-' + v,
        p: rectangle(a, q, 5.2, 6.45, bealeYaw),
        base: y - 0.4,
        top: y + 0.92,
      })
    }
  urbanTrees(b, trees, 1.35)
}

function monument(b: Batch, lots: Building[]) {
  const stone = 0xd9d7c7,
    bronze = 0x637d68
  const x = 72,
    z = 473,
    y = b.at(x, z)
  for (const [h, r, d] of [
    [-0.5, 6, 0.8],
    [0.3, 5, 0.34],
    [0.64, 4.7, 0.28],
    [0.92, 3.9, 2.2],
    [3.12, 4.2, 0.31],
    [3.43, 3.6, 0.3],
    [3.73, 2.8, 0.5],
    [4.23, 2.43, 0.35],
    [4.58, 2, 20.1],
    [24.68, 2.36, 0.45],
    [25.13, 2.84, 1.35],
    [26.48, 3.39, 0.46],
    [26.94, 2.51, 0.49],
  ]) {
    b.post(stone, x, y + h, z, d, r)
  }
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8
    b.post(0xb6b4ab, x + Math.cos(a), y + 4.65, z + Math.sin(a), 19.85, 0.075)
    b.solid('ball', stone, x + 1.4 * Math.cos(a), y + 25.85, z + 1.4 * Math.sin(a), 0.62, 1.12, 0.62)
  }
  b.post(bronze, x, y + 27.4, z, 0.25, 1.7)
  b.solid('cone', bronze, x, y + 28.5, z, 1.42, 1.8, 1.25)
  b.solid('ball', bronze, x, y + 29.48, z, 0.8, 0.72, 0.68)
  b.solid('ball', bronze, x, y + 30.06, z, 0.49, 0.61, 0.49)
  for (const s of [-1, 1])
    b.rod(bronze, [x, y + 29.5, z], [x + s * 0.74, y + 29.2 + s * 0.57, z + 0.22], 0.26)
  b.rod(bronze, [x - 0.75, y + 27.8, z + 0.22], [x - 0.75, y + 30.7, z + 0.22], 0.1)
  for (const side of [-1, 1]) b.box(0x745440, x, y + 2.02, z + side * 1.93, 1.74, 1.48, 0.16)
  lots.push({ id: 'central-dewey', base: y, top: y + 30.7, p: rectangle(x, z, 5, 5) })
  for (const [i, [u, v]] of [
    [24, 462],
    [24, 484],
    [122, 462],
    [122, 484],
    [73, 450],
  ].entries()) {
    const h = b.at(u, v)
    const d = i === 4 ? 7 : 13,
      w = i === 4 ? 13 : 10.7
    b.box(0x607a76, u, h + 1, v, w, 4.96, d)
    b.box(0xe9dfcd, u, h + 3.54, v, w + 0.8, 0.61, d + 0.66)
    b.box(0x8b897e, u, h + 3.89, v, w + 0.21, 0.13, d)
    for (let j = -2; j <= 2; j++)
      for (const s of [-1, 1]) b.box(0xd6caba, u + w * 0.5 * s, h + 1.16, v + j * d * 0.24, 0.34, 4.62, 0.37)
    lots.push({ id: 'central-kiosk-' + i, p: rectangle(u, v, w, d), base: h - 1, top: h + 4 })
  }
  for (const s of [-1, 1])
    for (let j = -3; j <= 3; j++) {
      const a = 72 + j * 9,
        c = 474 + 22 * s,
        h = b.at(a, c)
      if (s < 0 && Math.abs(j) < 2) continue
      b.box(0xbcb5a2, a, h + 0.15, c, 6.5, 0.82, 2.22)
      b.box(0x517941, a, h + 0.71, c, 6, 0.4, 1.8)
      b.box(0x836044, a, h + 0.53, c - s * 1.44, 5.3, 0.18, 0.64)
    }
}
function memorial(b: Batch, lots: Building[]) {
  const w = new Wall(b, 506.6, 894.5, 451.8, 934.2)
  w.ledge(0x79746b, w.len / 2, 13.45, w.len, 8.5, 11, -5.5)
  w.ledge(0xc1ac89, w.len / 2, 17.77, w.len + 0.6, 0.39, 11.8, -5.3)
  w.ledge(0x394745, w.len / 2, 13.78, w.len, 5.63, 0.16, 0.06)
  const pos = w.pt(w.len / 2, 0, -5.5)
  lots.push({ id: 'central-memorial', p: rectangle(pos[0], pos[2], w.len, 11, w.yaw), base: 9, top: 18 })
  for (let i = 0; i < 18; i++) {
    const u = ((i + 0.5) * w.len) / 18
    w.ledge(0x647d76, u, 13.8, 3.43, 4.8, 0.2, 0.25)
    w.ledge(0xbbb29d, u - 1.82, 14.2, 0.35, 6.1, 0.55, 0.39)
    w.ledge(0x476a5a, u, 18.66, 3.6, 1.4, 1.62, -1.3)
  }
  w.face(
    lettering(b, 'memorial-name', 'MARTIN LUTHER KING, JR. MEMORIAL', '#f1e8d8', '#424c49'),
    white,
    28,
    16.38,
    12,
    0.86,
    0.85,
  )
  // A curved sheet of water falls in front of the recessed stone panels.
  const pt = (u: number, y: number, d: number): V => w.pt(u, y, d + Math.sin((u / w.len) * Math.PI) * 1.8)
  for (let j = 0; j < 128; j++) {
    const u = 1 + j * 0.515
    if (j > 52 && j < 78) continue
    b.quad(
      'flat',
      [0x89b9bb, 0x648d95, 0xb3cdc8, 0x6a949c][j % 4],
      pt(u, 11.12, 1.4),
      pt(u + 0.52, 11.12, 1.4),
      pt(u + 0.52, 17.58, 0.63),
      pt(u, 17.58, 0.63),
    )
    b.rod(0xc4dcd7, pt(u, 11.52, 1.4), pt(u + 0.57, 11.52, 1.4), 0.44)
  }
  // Stone stage at the northeast edge of the lawn.
  b.post(0xc5bba1, 467, 10.85, 867, 1.6, 11.5)
  b.post(0x96866c, 467, 11.95, 867, 0.29, 12.7)
}

export function buildDowntown(scene: T.Scene, t: Elevation, finish: Finish, data: SpaceData, player: Walker, tide: HarborTide) {
  const lots: Building[] = []
  function build(name: string, fn: (b: Batch) => void) {
    const group = new T.Group()
    group.name = name
    const b = new Batch(t, { ...finish })
    fn(b)
    b.build(group)
    scene.add(group)
    return group
  }
  const { x, z, base } = cityHall
  const group = build('San Francisco City Hall', buildHall)
  group.position.set(x, base, z)
  lots.push({ id: 'central-hall', p: rectangle(x, z, 88, 126), base: base - 3, top: base + 30 })
  for (const s of [-1, 1])
    lots.push({ id: 'central-porch-' + s, p: rectangle(x + 47 * s, z, 6, 31), base, top: base + 30 })
  build('St. Mary’s Cathedral', (b) => buildCathedral(b, lots)).position.set(
    cathedral.x,
    cathedral.base,
    cathedral.z,
  )
  build(saintsPeterPaul.name, (b) => buildSaintsPeterPaul(b, lots))
  build('Japantown Peace Plaza', (b) => buildPeacePlaza(b, lots))
  build('de Young Museum', (b) => deYoung(b, lots, data.museum))
  build('California Academy of Sciences', (b) => academy(b, lots))
  build('Music Concourse', (b) => musicConcourse(b, lots))
  build('Potrero and Hunters View', (b) => housing(b, lots, data.housing))
  build('Sunnydale Village', (b) => sunnydale(b, lots, data.sunnydale))
  build('Alice Griffith', (b) => griffith(b, lots, data.griffith))
  build('Locust Street passage', (b) => locustPassage(b, player))
  build('Hyde Street entrance', (b) => pierGate(b, player))
  build('Pier 45 sheds', (b) => pierSheds(b, lots, data.harbor.sheds))
  build('Hyde Street breakwater and pilings', (fixed) => {
    tide.float(build('Hyde Street Harbor', (b) => fishingHarbor(b, data.harbor, fixed)))
  })
  const names = {
    scoma: 'Pier 47',
    hyde: 'Hyde Street Pier',
    fish: 'Pier 45',
    landing: 'Inner lagoon landing',
  }
  for (const key of ['scoma', 'hyde', 'fish', 'landing'] as const) {
    const pier = build(names[key], (b) => wharfDeck(b, data.harbor.piers[key], key === 'hyde'))
    const deck = pier.getObjectByName('flat')
    if (deck instanceof T.Mesh) player.ground(deck)
  }
  const decks = build('Pier 33 and shipyard decks', workingDecks).getObjectByName('flat')
  if (decks instanceof T.Mesh) player.ground(decks)
  build('Pier 33 shelter and pier fittings', (b) => pierFittings(b, player))
  build('Fort Point', (b) => fortPoint(b, lots, data.fort))
  build('Golden Gate pylons', (b) => foundations(b, lots))
  build('Pier 70 Building 12', (b) => moldLoft(b, lots, data.yard))
  build('Building 15 frame', (b) => frame(b, lots, data.yard))
  build('Dogpatch workshops', (b) => shops(b, lots, data.yard))
  build('Crane Cove Park', (b) => craneCove(b, lots, data.yard))
  build('Potrero Power Station', (b) => stack(b, lots, data.yard))
  build('Central waterfront worksites', (b) => markers(b, data.works))
  build('Embarcadero Center', (b) => center(b, lots, player))
  build('Park Tower', (b) => parkTower(b, lots))
  build('Kearny at Portsmouth Square', (b) => kearny(b, lots))
  build('Webster Street bridge', webster)
  build('Civic Center Plaza', civicPlaza)
  build('50 Beale Street Plaza', (b) => bealePlaza(b, lots))
  build('Union Square', (b) => monument(b, lots))
  build('Hyde Street bridge', (b) => hydeBridge(b, player))
  build('Broadway Tunnel portals', (b) => broadway(b, lots))
  build('Yerba Buena Gardens', (b) => memorial(b, lots))
  build('Moscone Center', (b) => moscone(b, lots, data.soma))
  const crossing = build('Howard Street garden bridge', gardenBridge)
  const deck = crossing.getObjectByName('flat')
  if (deck instanceof T.Mesh) player.ground(deck)
  build('Children’s Creativity Museum', (b) => creativity(b, lots, data.soma))
  build('SFMOMA', (b) => sfmoma(b, lots, data.soma))
  build('Salesforce Park', (b) => transitCenter(b, data.roof))
  const [a, c, , , angle] = data.roof.frame
  const yaw = Math.PI - angle
  const [u, v] = transform(a, c, yaw, 69, -10)
  lots.push({ id: 'central-lobby', p: rectangle(u, v, 46, 10, yaw), base: 5, top: 13.4 })
  return lots
}

// The two bores below Russian Hill are not surface streets. Model the
// paired openings at the ends of Broadway's split carriageways, leaving
// the parallel residential blocks on either side clear of the headwalls.
function broadway(b: Batch, lots: Building[]) {
  for (const [x, z, side] of [
    [-93, -597.2, 1],
    [-679, -594.6, -1],
  ]) {
    const h = b.at(x + 4 * side, z)
    const stone = 0xc0b5a5
    const slab = (c: number, u: number, v: number, y: number, w: number, d: number, height: number) =>
      b.box(c, x + side * u, h + y, z + v, w, height, d)
    slab(stone, -1, 0, 2.1, 4, 20.6, 11)
    slab(0x88867d, -0.1, 0, 7.6, 3.6, 21.2, 0.58)
    slab(0xe0d8c7, -0.2, 0, 8, 3.9, 21.6, 0.42)
    for (const v of [-4.5, 4.5]) {
      slab(0x252929, 1.08, v, -0.1, 0.16, 8.3, 6.9)
      for (let i = 0; i < 24; i++) {
        const pt = (j: number, r: number, out: number): V => [
          x + side * out,
          h + 3.29 + r * 0.65 * Math.sin((j * Math.PI) / 24),
          z + v + r * Math.cos((j * Math.PI) / 24),
        ]
        b.triangle('flat', 0x252929, pt(i, 4.15, 1.17), pt(i + 1, 4.15, 1.17), pt(0, 0, 1.17))
        b.quad(
          'flat',
          i % 2 ? 0xcfc4b7 : 0xe1d7c2,
          pt(i, 4.15, 1.32),
          pt(i + 1, 4.15, 1.32),
          pt(i + 1, 4.49, 1.32),
          pt(i, 4.49, 1.32),
        )
      }
      for (const d of [-1, 1]) {
        slab(0xe0d8c7, 1.2, v + 4.31 * d, 0.41, 0.39, 0.33, 5.86)
        slab(0xf5c889, 1.24, v + 1.6 * d, 4.8, 0.22, 0.94, 0.12)
      }
    }
    const w = new Wall(b, x + side * 1.84, z + 6 * side, x + side * 1.84, z - 6 * side)
    w.face(
      lettering(b, 'broadway-' + side, 'BROADWAY TUNNEL', '#433a32', '#d3cabc'),
      white,
      0,
      h + 6.38,
      w.len,
      0.93,
    )
    for (const d of [-1, 1])
      for (let j = 0; j < 6; j++) slab(stone, 3 + j * 2, d * 9.7, 1 - j * 0.47, 2.2, 1.12, 10 - j * 0.99)
    lots.push({
      id: 'central-broadway-' + side,
      p: rectangle(x - side, z, 4.7, 20.6),
      base: h - 4,
      top: h + 8.2,
    })
  }
}

// Hyde crosses the cut on OSM bridge 26938417. The relief already
// contains the lower roadway. Keep that surface for walking underneath.
export function hydeDeck(x: number, z: number, height = Infinity) {
  if (Math.abs(x + 734) > 9.4 || Math.abs(z + 599) > 21) return
  if (height >= 61.77) return 61.77
}
function hydeBridge(b: Batch, player: Walker) {
  const x = -734,
    z = -599,
    h = hydeDeck(x, z)!
  b.box(0xaea797, x, h - 0.65, z, 18.8, 1.2, 42)
  b.box(0x48494b, x, h - 0.07, z, 11, 0.14, 42)
  player.box(x, h - 0.32, z, 18.8, 0.64, 42)
  for (const s of [-1, 1]) {
    b.box(0xc4bcac, x + 7.4 * s, h + 0.065, z, 3.8, 0.17, 42)
    player.box(x + 7.4 * s, h + 0.065, z, 3.8, 0.17, 42)
    b.box(0xdad2c5, x + 9.2 * s, h + 0.61, -596, 0.44, 1.42, 33)
    player.box(x + 9.2 * s, h + 0.6, -596, 0.44, 1.4, 33)
    b.box(0xb6af9f, x, h - 3.25, -596 + 11.2 * s, 18.8, 6.35, 1.7)
    for (let j = -4; j <= 4; j++) b.box(0x89857f, x + 9.2 * s, h + 0.54, -596 + j * 3.5, 0.54, 0.69, 2.38)
  }
}
