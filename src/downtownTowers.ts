import * as T from 'three'
import { Batch, Wall, roof, white, type Building, type Point, type Rect, type V } from './geometry'
import type { Walker } from './physics'
import { rectangle, transform } from './skylineSite'
import { canvasMaterial, lettering, sign, top, rim } from './waterfrontGeometry'

const stone = 0xddd4c1,
  trim = 0xf0e6d4,
  bronze = 0x544c40,
  glass = 0x34505a
// Promenade axis from OSM 462445107, 48211286/81/92/93, 27146048/47,
// 8920446. Keep the offset at Davis. Heights and shop depths are estimates.
const route: Point[] = [
  [797, -155.8],
  [944, -155.8],
  [1016, -148.5],
  [1046, -148.5],
  [1122, -155.2],
  [1215, -155.2],
]
const deck = 11.65,
  half = 3.05
// Straight flights approximate the approaches at either end. The stair
// at Four turns northeast toward the plaza (way 132121547).
const flights = [
  { x: 797, z: -155.8, yaw: Math.PI, run: 16, base: 4.26 },
  { x: 1215, z: -155.2, yaw: 0.72, run: 15.6, base: 3.43 },
]
export function promenade(x: number, z: number, height = Infinity) {
  if (x < 780 || x > 1231 || z < -170 || z > -145) return
  for (const f of flights) {
    const [u, v] = transform(0, 0, -f.yaw, x - f.x, z - f.z)
    if (u < 0 || u > f.run || Math.abs(v) > 2.1) continue
    const y = deck + ((f.base - deck) * u) / f.run
    if (height >= y) return y
  }
  if (height < deck || x < 797 || x > 1215) return
  for (let i = 1; i < route.length; i++) {
    const [a, b] = route[i - 1],
      [c, d] = route[i]
    if (x <= c) return Math.abs(z - b - ((d - b) * (x - a)) / (c - a)) <= half ? deck : undefined
  }
}

// A repeating facade keeps the full skyline visible without an instance for
// every window. Vary the blinds over eight stories and eight bays.
function windows(b: Batch, kind: 'center' | 'park' | 'hotel') {
  const { material, g, map } = canvasMaterial(512, 512)
  const cool = kind === 'park'
  g.fillStyle = cool ? '#709bae' : kind === 'hotel' ? '#c4c0b5' : '#c6bdac'
  g.fillRect(0, 0, 512, 512)
  for (let row = 0; row < 8; row++)
    for (let bay = 0; bay < 8; bay++) {
      const x = bay * 64,
        y = row * 64,
        shade = (row * 31 + bay * 43 + row * bay * 17) % 29
      const edge = cool ? 1 : kind === 'hotel' ? 3 : 8,
        h = cool ? 57 : kind === 'hotel' ? 31 : 48
      g.fillStyle = cool ? '#264456' : '#4a4843'
      g.fillRect(x + edge, y + 2, 64 - 2 * edge, h + 5)
      const pane = g.createLinearGradient(x, y, x, y + h)
      pane.addColorStop(0, cool ? '#8cb5c5' : kind === 'hotel' ? '#586772' : '#726c61')
      pane.addColorStop(1, cool ? '#386078' : '#343331')
      g.fillStyle = pane
      g.fillRect(x + edge + 2, y + 5, 60 - 2 * edge, h)
      if (shade < 11) {
        g.fillStyle = cool ? '#cad9dc55' : '#e7debc55'
        g.fillRect(x + edge + 2, y + 5, 60 - 2 * edge, 10 + shade * 2)
      }
      g.fillStyle = cool ? '#375c71' : '#474443'
      g.fillRect(x + 31, y + 4, 2, h + 1)
      if (kind === 'hotel') {
        // A balcony front across the lower third of each opening.
        g.fillStyle = '#8f8e86'
        g.fillRect(x + edge, y + h - 7, 64 - 2 * edge, 14)
      }
      if (!cool) {
        g.fillStyle = '#efe7d9'
        g.fillRect(x, y, 3, 64)
        g.fillRect(x + edge, y + 8 + h, 64 - 2 * edge, 2)
      }
    }
  map.wrapS = map.wrapT = T.RepeatWrapping
  b.materials[kind] = material
}

// Coordinates are absolute heights. A common perimeter drives the ground
// walls and the walker's obstruction test. Upper floors have their own caps.
function building(b: Batch, lots: Building[], id: string, p: Point[], h: number) {
  lots.push({ id: 'central-' + id, p, base: b.at(...p[0]) - 2, top: h })
}
function facade(
  b: Batch,
  p: Point[],
  lo: number,
  hi: number,
  kind: 'center' | 'park' | 'hotel',
  floors: number,
) {
  const tone = kind === 'park' ? 0xa2b2b6 : stone
  for (let i = 0; i < p.length; i++) {
    const w = new Wall(b, ...p[i], ...p[(i + 1) % p.length]),
      n = Math.max(1, Math.round(w.len / (kind === 'hotel' ? 3.65 : 2.45)))
    w.face(kind, white, 0, lo, w.len, hi - lo, 0, [0, 0, n / 8, floors / 8])
    if (kind === 'center')
      for (let j = 0; j <= n; j += 2) w.ledge(stone, (w.len * j) / n, (lo + hi) / 2, 0.42, hi - lo, 0.62)
    if (kind === 'hotel')
      for (let j = 0; j <= n; j += 4) w.ledge(0xb3a18b, (w.len * j) / n, (lo + hi) / 2, 0.75, hi - lo, 0.9)
    w.ledge(tone, w.len / 2, hi - 0.62, w.len + 0.38, 1.28, 0.64)
  }
  top(b, p, hi, 0x989590)
}
function shops(
  b: Batch,
  lots: Building[],
  name: string,
  x: number,
  z: number,
  w: number,
  d: number,
  h: number,
) {
  const p = rectangle(x, z, w, d)
  building(b, lots, name, p, h)
  b.box(glass, x, (h + 1) / 2, z, w, h - 1, d)
  for (let i = 0; i < 4; i++) {
    const wall = new Wall(b, ...p[i], ...p[(i + 1) % 4]),
      n = Math.ceil(wall.len / 5)
    for (let j = 0; j < n; j++) {
      wall.ledge(stone, (j * wall.len) / n, (h + 1) / 2, 0.64, h - 1, 0.82)
      wall.ledge(bronze, ((j + 0.5) * wall.len) / n, (h + 1) / 2, 0.115, h - 1, 0.21)
      wall.ledge(
        j % 3 === 0 ? 0x92614a : 0x506761,
        ((j + 0.5) * wall.len) / n,
        7.74,
        wall.len / n - 0.35,
        0.52,
        1.5,
        0.53,
      )
    }
  }
  for (let y = 10.6; y < h; y += 4.4) b.box(stone, x, y, z, w + 0.84, 1.65, d + 0.86)
  b.box(trim, x, h - 0.2, z, w + 0.55, 0.4, d + 0.55)
  b.box(0xaba698, x, h + 0.015, z, w - 0.6, 0.05, d - 0.6)
}
function stairs(b: Batch, player: Walker) {
  for (const { x, z, yaw, run, base } of flights) {
    const drop = deck - base,
      slope = -Math.atan2(drop, run)
    const at = (u: number, v: number) => transform(x, z, yaw, u, v)
    const rotation = new T.Quaternion().setFromEuler(new T.Euler(0, yaw, slope, 'YXZ'))
    const [a, c] = at(run / 2 + 0.25 * Math.sin(slope), 0)
    player.box(
      a,
      (deck + base) / 2 - 0.25 * Math.cos(slope),
      c,
      Math.hypot(run, drop) + 0.12,
      0.5,
      4.2,
      rotation,
    )
    const n = Math.ceil(drop / 0.17)
    for (let j = 0; j < n; j++) {
      const [u, v] = at(((j + 0.5) * run) / n, 0)
      b.box(
        j % 2 ? 0xc8b7a1 : 0xd7c6ad,
        u,
        deck - ((j + 0.5) * drop) / n - 0.23,
        v,
        run / n + 0.02,
        0.46,
        4.2,
        yaw,
      )
    }
    for (const side of [-1, 1]) {
      const [u, v] = at(run / 2, side * 2)
      b.solid('box', stone, u, (deck + base) / 2, v, Math.hypot(run, drop), 1, 0.25, 0, 'matte', rotation)
      player.box(u, (deck + base) / 2, v, Math.hypot(run, drop), 1, 0.25, rotation)
      b.solid(
        'box',
        bronze,
        u,
        (deck + base) / 2 + 0.95,
        v,
        Math.hypot(run, drop),
        0.09,
        0.09,
        0,
        'matte',
        rotation,
      )
      for (let j = 1; j < 8; j++) {
        const [px, pz] = at((run * j) / 8, side * 2)
        b.post(bronze, px, deck - (drop * j) / 8 + 0.45, pz, 0.54, 0.08)
      }
    }
  }
}

function pavers(b: Batch) {
  const { g, material, map } = canvasMaterial(512, 512)
  g.fillStyle = '#d6b59a'
  g.fillRect(0, 0, 512, 512)
  for (let j = 0; j < 32; j++)
    for (let i = -1; i < 16; i++) {
      g.fillStyle = ['#af735a', '#b47960', '#c2886d', '#a46850'][Math.abs(i * 5 + j * 7 + i * j) % 4]
      g.fillRect(32 * i + 16 * (j % 2), 16 * j, 31, 15)
    }
  for (let i = 0; i <= 9; i++) {
    g.strokeStyle = i % 3 ? '#613d3290' : '#f5d3ac'
    g.lineWidth = i % 3 ? 2 : 5
    g.beginPath()
    g.arc(256, 256, 18 + 19 * i, 0, Math.PI * 2)
    g.stroke()
  }
  map.wrapS = T.RepeatWrapping
  b.materials.pavers = material
}

function crossing(b: Batch, player: Walker) {
  stairs(b, player)
  pavers(b)
  for (let i = 1; i < route.length; i++) {
    const w = new Wall(b, ...route[i - 1], ...route[i])
    const span = (color: number, y: number, width: number, h: number, offset = 0) => {
      const pt = w.pt(w.len / 2, y, offset)
      b.box(color, ...pt, w.len + 0.3, h, width, w.yaw)
      player.box(...pt, w.len + 0.3, h, width, w.yaw)
    }
    span(0xad9b82, deck - 0.46, half * 2, 0.92)
    const p = (u: number, v: number) => w.pt(u, deck + 0.014, v)
    const edge = half - 0.25
    b.quad('pavers', white, p(0, edge), p(w.len, edge), p(w.len, -edge), p(0, -edge), [
      0,
      0,
      Math.round(w.len / (2 * edge)),
      1,
    ])
    for (let u = 6; u < w.len; u += 17) {
      for (const side of [-1, 1]) {
        b.post(bronze, ...w.pt(u, deck, side * 2.46), 3.14, 0.12)
        b.post(0x413c35, ...w.pt(u, deck + 3.16, side * 2.46), 0.22, 0.39)
        b.solid('ball', 0xffeac0, ...w.pt(u, deck + 3.49, side * 2.46), 0.49, 0.48, 0.49)
      }
    }
    for (const side of [-1, 1]) {
      span(stone, deck + 0.29, 0.3, 1.06, side * (half - 0.13))
      w.ledge(bronze, w.len / 2, deck + 1.05, w.len, 0.09, 0.12, side * (half - 0.13))
      const n = Math.ceil(w.len / 3)
      for (let j = 0; j < n; j++) {
        const u = ((j + 0.5) * w.len) / n
        b.post(bronze, ...w.pt(u, deck + 0.77, side * (half - 0.13)), 0.32, 0.075)
        if (j % 4 !== 0) continue
        if (j % 8 === 0) {
          w.ledge(bronze, u, deck + 0.24, 2.44, 0.46, 0.54, side * 2.31)
          for (let k = 0; k < 4; k++)
            w.ledge(0xba875c, u, deck + 0.5, 2.56, 0.09, 0.12, side * (2.06 + k * 0.15))
        }
        w.ledge(0xb59376, u, deck + 0.73, 2.6, 0.49, 0.68, side * (half - 0.14))
        for (let k = -2; k <= 2; k++)
          b.solid(
            'crown',
            k % 2 ? 0x4b713f : 0x637f44,
            ...w.pt(u + k * 0.5, deck + 1, side * (half - 0.14)),
            0.88,
            0.58,
            0.79,
          )
      }
    }
  }
  for (const [x, z] of [
    [804, -155.8],
    [835, -155.8],
    [910, -155.8],
    [941, -155.8],
    [1015, -148.5],
    [1047, -148.5],
    [1120, -155.2],
    [1156, -155.2],
    [1212, -155.2],
  ]) {
    for (const side of [-1, 1]) {
      const v = z + side * 2.25
      b.post(stone, x, 2, v, 8.8, 1.05)
      player.box(x, 6.4, v, 1, 8.8, 1)
    }
    b.box(trim, x, 10.5, z, 2, 0.74, 6.34)
  }
}

export function center(b: Batch, lots: Building[], player: Walker) {
  windows(b, 'center')
  // The two shorter towers face Clay. The tall west tower fronts Sacramento.
  // Step the slab plates along the mapped building parts rather than treating
  // a podium, its tower and its connecting bridges as a single block.
  for (const [i, [x, z, w, d, high]] of [
    [873, -135, 76, 31, 176.6],
    [978, -176, 79, 33, 133.5],
    [1082, -176, 78, 33, 133.5],
    [1184, -178, 63, 35, 177.4],
  ].entries()) {
    const tall = i === 0 || i === 3
    shops(b, lots, 'ec-base-' + i, x, z, w, d, 17)
    const layers = tall ? 5 : 3
    for (let j = 0; j < layers; j++) {
      const band = j - Math.floor(layers / 2)
      const a = x + (i % 2 === 0 ? 1 : -1) * band * 2,
        v = z + (band * d) / layers
      const length = w - (tall ? [0, 9, 25][Math.abs(band)] : Math.abs(band) * 5)
      const h = high - Math.abs(band) * (tall ? (i === 0 ? 16 : 10) : 7.8)
      const p = rectangle(a, v, length, d / layers + 0.02)
      facade(b, p, 17, h, 'center', Math.round((h - 17) / 3.85))
      building(b, lots, 'ec-' + i + '-' + j, p, h)
      if (!band)
        for (const end of [-1, 1]) {
          b.box(0xc0b8a6, a + end * length * 0.23, h + 1.18, v, 12, 2.35, d / layers - 0.7)
          for (let k = -1; k <= 1; k++)
            b.post(0x777269, a + end * length * 0.23 + 3.5 * k, h + 2.36, v, 0.32, 2.85)
        }
    }
    const v = i === 0 ? -177.5 : -129.3
    const podium = i === 0 ? 26 : 17.4
    if (i === 0) shops(b, lots, 'ec-north', x, v, 77, 33, podium)
    else
      for (const side of [-1, 1]) {
        const u = x + side * 24.6
        shops(b, lots, 'ec-shops-' + i + '-' + side, u, v, 27.4, 23, podium)
        for (let j = 0; j < 3; j++) {
          const a = u - 8 + j * 8
          b.box(0x877452, a, podium + 0.5, v, 5, 1, 3.5)
          b.solid('crown', 0x59744b, a, podium + 1.62, v, 5.1, 2, 4)
        }
      }
    const plaque = lettering(
      b,
      'ec-sign-' + i,
      ['ONE', 'TWO', 'THREE', 'FOUR'][i] + '  EMBARCADERO CENTER',
      '#f7e8c8',
      '#3c372e',
    )
    const front = i === 0 ? z + d / 2 + 0.45 : v + 11.98
    const u = x + (i === 0 ? 0 : -24.6)
    sign(b, plaque, [u - 8, front], [u + 8, front], 9.73, 1.78)
  }
  // Support the indoor portions of the walk between the street spans.
  for (const [x, z, length, angle] of [
    [873, -155.8, 74, 0],
    [978, -152.35, 77, -0.101],
    [1083, -151.75, 76, 0.088],
    [1184, -155.2, 60, 0],
  ]) {
    b.box(0xad9b82, x, 10.31, z, length, 0.9, 5.3, angle)
    for (let u = -20; u < 24; u += 20)
      for (const v of [-2.25, 2.25]) {
        const [a, c] = transform(x, z, angle, u, v)
        b.post(stone, a, 1, c, 9, 1.14)
        player.box(a, 5.5, c, 1.1, 9, 1.1)
      }
  }
  crossing(b, player)
}

// Park Tower's lower gallery and two stepped office volumes, OSM
// 611390934 and parts 693630045/47/48. Leave the Beale driveway open.
export function parkTower(b: Batch, lots: Building[]) {
  windows(b, 'park')
  const yaw = 0.627
  const at = (u: number, v: number) => transform(1267, 385, yaw, u, v)
  const base = [at(-26, 25), at(30, 25), at(25, -6), at(15, -30), at(-26, -30)]
  building(b, lots, 'park-tower', base, 49)
  rim(b, base, 1, 10, glass)
  facade(b, base, 10, 49, 'park', 10)
  for (let i = 0; i < base.length; i++) {
    const w = new Wall(b, ...base[i], ...base[(i + 1) % base.length])
    for (let u = 0; u < w.len; u += 4.2) {
      w.ledge(0xc0c8c6, u, 6, 0.46, 8, 0.65)
      w.ledge(0x8eabb3, u, 29, 0.17, 38, 0.17)
    }
    w.ledge(0xe6e2da, w.len / 2, 9.6, w.len, 0.52, 1.94, 0.66)
  }
  for (const [u, width, h, rows] of [
    [-19.5, 13, 116, 16],
    [-3, 20, 187, 32],
  ]) {
    const [x, z] = at(u, 3.5)
    const p = rectangle(x, z, width, 43, yaw)
    facade(b, p, 49, h, 'park', rows)
    building(b, lots, 'park-tower-' + u, p, h)
    b.box(0x7a929b, x, h + 1.32, z, width - 5, 2.6, 28, yaw)
    for (const side of [-1, 1]) {
      for (let i = 0; i < 9; i++) {
        const [a, v] = at(u + side * width * 0.5, -17 + i * 5.1)
        b.box(0xbcd2d8, a, (49 + h) / 2, v, 0.26, h - 49, 0.15, yaw)
      }
    }
  }
  for (const [u, lo, hi] of [
    [-26, 52, 114],
    [7, 52, 183],
    [-13, 122, 183],
  ]) {
    for (let y = lo; y < hi; y += 13) {
      const [x, z] = at(u + (u > 0 ? 1 : -1), 13)
      b.box(0xbed0d0, x, y, z, 3.25, 0.48, 19, yaw)
      b.box(0x4b6954, x, y + 0.64, z, 1.45, 0.84, 16, yaw)
    }
  }
}

// 750 Kearny above its podium, in world meters. Wall planes, roof levels,
// end cores and the raised deck follow USGS 2023 lidar first returns. The
// pool, turf, rails and furniture are as filmed from 555 California in 1971.
// Rectangles are west, north, east, south.
export const hotelRoof = {
  body: [460.4, -282.4, 515.4, -263.4] as Rect,
  bays: [465.5, 510.3],
  cores: [457, 517.5],
  podium: 25,
  gravel: 95.3,
  parapet: 97.5,
  core: 104.8,
  deck: 97.7,
  water: 97.5,
  box: [472.3, -279.95, 488.4, -267.85] as Rect,
  // 40 by 20 feet.
  pool: [474.4, -276, 486.6, -269.9] as Rect,
}
const corners = ([w, n, e, s]: Rect): Point[] => [
  [w, n],
  [e, n],
  [e, s],
  [w, s],
]
// Four walls and a cap. A height per corner gives the sloped concrete caps.
function block(b: Batch, r: Rect, lo: number, hi: number | Rect, c: number, cap = c) {
  const p = corners(r)
  const v = p.map(([x, z], i): V => [x, typeof hi === 'number' ? hi : hi[i], z])
  p.forEach(([x, z], i) => {
    const j = (i + 1) % 4
    b.quad('flat', c, [x, lo, z], [p[j][0], lo, p[j][1]], v[j], v[i])
  })
  b.quad('flat', cap, v[0], v[1], v[2], v[3])
}
// The band between two rectangles. Different heights give a slope or a wall.
function band(b: Batch, outer: Rect, y: number, inner: Rect, v: number, c: number, sides = [0, 1, 2, 3]) {
  const p = corners(outer),
    q = corners(inner)
  for (const i of sides) {
    const j = (i + 1) % 4
    b.quad(
      'flat',
      c,
      [p[i][0], y, p[i][1]],
      [p[j][0], y, p[j][1]],
      [q[j][0], v, q[j][1]],
      [q[i][0], v, q[i][1]],
    )
  }
}
function hotelTower(b: Batch, lots: Building[]) {
  const concrete = 0xbebab0,
    pale = 0xf0eee8
  const { podium: lo, gravel, parapet, core } = hotelRoof
  const [west, north, east, south] = hotelRoof.body,
    [a, c] = hotelRoof.bays,
    [outerWest, outerEast] = hotelRoof.cores
  const shaft: Rect = [0, -277.25, 0, -268.15]
  building(b, lots, 'hilton', corners([west, north - 1.9, east, south + 1.9]), parapet)
  building(b, lots, 'hilton-core-west', corners([outerWest, shaft[1], a, shaft[3]]), core)
  building(b, lots, 'hilton-core-east', corners([c, shaft[1], outerEast, shaft[3]]), core)
  // Six bays of rooms on each long side. Piers carry a parapet screen that
  // stands clear of the window wall, as the returns through the gap show.
  for (const w of [new Wall(b, a, south, c, south), new Wall(b, c, north, a, north)]) {
    w.face('hotel', white, 0, lo, w.len, 61.6, 0, [0, 0, 12 / 8, 22 / 8])
    // Above 22 room floors the film shows a tall glazed floor, then a
    // top floor in the shade of the parapet screen.
    for (const [y, h, c] of [
      [86.6, 1.2, concrete],
      [87.8, 3.6, 0x22292c],
      [91.4, 1.2, concrete],
      [92.6, gravel - 92.6, 0x22292c],
    ])
      w.face('flat', c, 0, y, w.len, h)
    for (let i = 0; i <= 6; i++)
      w.ledge(concrete, (w.len * i) / 6, (lo + parapet) / 2, 0.8, parapet - lo, 1.92, 0.96)
    w.ledge(concrete, w.len / 2, parapet - 1.3, w.len, 2.6, 0.9, 1.45)
  }
  roof(b, corners([a, north, c, south]), gravel, 0xa9a898)
  // Plain concrete end blocks. Each has a stair and elevator core between
  // two lower fins, all with pale caps that slope away from the core.
  for (const [u, v, fin] of [
    [west, a, west],
    [c, east, east - 3.3],
  ]) {
    block(b, [u, north, v, south], lo, parapet, concrete)
    block(b, [fin, north, fin + 3.3, shaft[1]], parapet, [98.7, 98.7, 100.65, 100.65], concrete, pale)
    block(b, [fin, shaft[3], fin + 3.3, south], parapet, [100.65, 100.65, 98.7, 98.7], concrete, pale)
  }
  block(b, [outerWest, shaft[1], 459.7, shaft[3]], lo, [103.1, core, core, 103.1], concrete, pale)
  block(b, [459.7, shaft[1], a, shaft[3]], lo, core, concrete)
  block(b, [c, shaft[1], 514.5, shaft[3]], lo, core, concrete)
  block(b, [514.5, shaft[1], outerEast, shaft[3]], lo, [core, 102.6, 102.6, core], concrete, pale)
  b.box(concrete, 512.3, core + 0.55, -272.75, 3.6, 1.1, 3.9)
  // The sign stands off the west core.
  b.box(0x2f4765, 455.7, 98.55, -273, 0.3, 8.5, 10)
  for (const z of [-276.5, -269.5]) for (const y of [96, 101]) b.box(0x6d6a64, 456.4, y, z, 1.2, 0.2, 0.2)
  sign(b, lettering(b, 'hotel-name', 'Hilton', '#ffffff', '#2f4765'), [455.5, -278], [455.5, -268], 98.7, 2.6)
}
function hotelPool(b: Batch) {
  const { gravel, deck, water, box, pool } = hotelRoof
  const [west, north, east, south] = box
  const concrete = 0xbdb8a8,
    dark = 0x252a27,
    chrome = 0xd4d9da,
    blue = 0x2f86b8
  // The deck is a box 2.4 m above the gravel with battered sides. The south
  // side steps down a ledge to a ribbed skirt.
  const foot: Rect = [west - 1.1, north - 1.1, east + 1.1, south + 1.15]
  band(b, foot, gravel, box, deck, concrete, [0, 1, 3])
  band(b, box, deck, box, deck - 0.5, 0xc4c2b8, [2])
  for (let i = 0; i < 8; i++) {
    const at = (k: number): Rect => [
      west + (foot[0] - west) * k,
      0,
      east + (foot[2] - east) * k,
      south + (foot[3] - south) * k,
    ]
    const lift = (k: number) => deck - 0.5 + (gravel - deck + 0.5) * k
    band(b, at(i / 8), lift(i / 8), at((i + 1) / 8), lift((i + 1) / 8), i % 2 ? 0x625e55 : 0x726e64, [2])
  }
  for (const [x, u] of [
    [west, foot[0]],
    [east, foot[2]],
  ])
    b.triangle('flat', concrete, [x, deck, south], [x, deck - 0.5, south], [u, gravel, foot[3]])
  // Turf, a dark blue tile border and the water a step below it.
  const border: Rect = [pool[0] - 0.25, pool[1] - 0.25, pool[2] + 0.25, pool[3] + 0.25]
  band(b, box, deck, border, deck, 0x2b5240)
  band(b, border, deck, pool, deck, 0x173f82)
  band(b, pool, deck, pool, water, 0x173f82)
  roof(b, corners(pool), water, 0x0c98cc)
  for (const x of [475.4, 485.6])
    for (const side of [-0.25, 0.25])
      b.post(chrome, x + side, water - 0.1, pool[1] - 0.1, 1.15, 0.05, 'metal')
  // Black slat screen to the north, a solid panel under the south rail and
  // open rails on the sides, with a gap at the west stair.
  const stair = -274.3
  for (const [x, z, u, v, panel, h] of [
    [west + 0.3, north + 0.12, east - 0.3, north + 0.12, 1.25, 1.5],
    [east - 0.3, south - 0.12, west + 0.3, south - 0.12, 0.8, 1.3],
    [east - 0.3, north + 0.12, east - 0.3, south - 0.12, 0, 1.1],
    [west + 0.3, north + 0.12, west + 0.3, stair - 0.8, 0, 1.1],
    [west + 0.3, stair + 0.8, west + 0.3, south - 0.12, 0, 1.1],
  ]) {
    const w = new Wall(b, x, z, u, v),
      n = Math.max(1, Math.round(w.len / 2))
    for (let i = 0; i <= n; i++) b.post(dark, ...w.pt((w.len * i) / n, deck), h, 0.06)
    w.ledge(dark, w.len / 2, deck + h, w.len, 0.06, 0.07)
    if (panel) w.ledge(dark, w.len / 2, deck + panel / 2, w.len, panel, 0.06)
  }
  for (const x of [west + 0.3, east - 0.3])
    for (const z of [north + 0.12, south - 0.12]) {
      b.post(dark, x, deck, z, 1.6, 0.08)
      b.solid('ball', 0xfff6e0, x, deck + 1.75, z, 0.34, 0.34, 0.34)
    }
  b.box(0xeeeae0, (west + east) / 2 + 0.6, deck + 0.06, north + 0.5, 12.2, 0.12, 0.16)
  // Two umbrellas over round tables, loungers and potted shrubs on the north turf.
  for (const [x, z] of [
    [474.5, -278.5],
    [486.9, -278.5],
  ]) {
    b.post(chrome, x, deck, z, 2.1, 0.05, 'metal')
    b.solid('cone', 0xf4f3ee, x, deck + 2.2, z, 2.2, 0.5, 2.2)
    b.post(blue, x, deck + 0.66, z, 0.06, 1)
    b.post(0xf4f3ee, x, deck, z, 0.66, 0.1)
    for (const [u, v] of [
      [0.85, 0.2],
      [-0.5, 0.75],
      [-0.45, -0.75],
    ])
      b.box(0x2b7f93, x + u, deck + 0.25, z + v, 0.45, 0.5, 0.45)
  }
  for (const [x, c] of [
    [476.6, blue],
    [480.4, blue],
    [484.3, 0xe6b23c],
  ]) {
    b.box(c, x, deck + 0.3, -277.8, 0.62, 0.1, 1.3)
    b.box(c, x, deck + 0.55, -278.75, 0.62, 0.1, 0.65)
  }
  for (const x of [479.7, 481.3]) b.box(0xf4f3ee, x, deck + 0.2, -278.6, 0.45, 0.4, 0.45)
  for (const x of [473.2, 478.1, 483.3, 487.6]) {
    b.box(0xeeeae0, x, deck + 0.22, -279.2, 0.5, 0.44, 0.5)
    b.solid('crown', 0x2c4a22, x, deck + 1.1, -279.2, 0.9, 1.4, 0.9)
  }
  for (const x of [473.2, 487.55]) b.box(0xc0392f, x, deck + 0.2, -277.4, 0.7, 0.4, 0.5)
  // West stair down to a boardwalk along the core, between clipped hedges.
  const foots = 468,
    steps = 13
  for (let i = 1; i < steps; i++) {
    const h = (i * (deck - gravel)) / steps
    b.box(
      concrete,
      foots + ((i - 0.5) * (west - foots)) / (steps - 1),
      gravel + h / 2,
      stair,
      (west - foots) / (steps - 1),
      h,
      1.4,
    )
  }
  for (const z of [stair - 0.75, stair + 0.75])
    b.quad(
      'flat',
      dark,
      [foots, gravel, z],
      [west, deck, z],
      [west, deck + 0.95, z],
      [foots, gravel + 0.95, z],
    )
  b.box(0x6c6a60, 466.85, gravel + 0.05, -274.4, 1.3, 0.1, 13.2)
  b.box(0x6c6a60, 467.75, gravel + 0.05, stair, 0.5, 0.1, 1.6)
  for (const [x, z, v] of [
    [465.88, -277.2, -270.8],
    [467.82, -280, -276.9],
    [467.82, -273.1, -269.1],
  ])
    b.box(0x36451f, x, gravel + 0.55, (z + v) / 2, 0.62, 1.1, v - z)
  // Spun aluminum ventilators, one west of the deck and six in the east bays.
  for (const [x, z] of [
    [469.05, -270.75],
    ...[491.8, 499.25, 506.7].flatMap((x): Point[] => [
      [x, -275.3],
      [x, -271.1],
    ]),
  ]) {
    b.box(0x4a4944, x, gravel + 0.08, z, 1.5, 0.16, 1.5)
    b.post(0xc3c8c9, x, gravel + 0.16, z, 0.55, 1, 'metal')
    b.solid('ball', 0xd5d9da, x, gravel + 1, z, 1.56, 0.8, 1.56, 0, 'metal')
  }
  b.box(0xeeeae0, 499.6, gravel + 0.2, -279, 19.8, 0.14, 0.14)
}

// The 2026 bridge demolition freed the Kearny frontage. Keep Portsmouth
// Square at grade, with temporary perimeter panels during reconstruction.
export function kearny(b: Batch, lots: Building[]) {
  windows(b, 'hotel')
  const p: Point[] = [
    [439, -277],
    [439, -269],
    [444, -262],
    [459, -262],
    [454, -254],
    [516, -254],
    [514, -269],
    [517, -269],
    [517, -277],
    [514, -277],
    [516, -291],
    [455, -292],
    [460, -284],
    [444, -285],
  ]
  building(b, lots, 'hilton-base', p, 25)
  rim(b, p, 3, 25, 0xb2a391)
  top(b, p, 25, 0x9c9588)
  for (const y of [16.4, 20.5, 24.3]) rim(b, p, y, y + 1.45, glass)
  hotelTower(b, lots)
  hotelPool(b)
  b.box(0xc1b29d, 439, 16.2, -273, 9.8, 0.74, 17)
  for (const z of [-280, -266]) b.post(0xdad2c1, 435, 8, z, 8, 0.52)
  const fence = rectangle(371, -253, 73, 80)
  for (let i = 0; i < 4; i++) {
    const w = new Wall(b, ...fence[i], ...fence[(i + 1) % 4])
    const count = Math.ceil(w.len / 3)
    for (let j = 0; j < count; j++) {
      const u = ((j + 0.5) * w.len) / count,
        [x, , z] = w.pt(u, 0)
      const y = b.at(x, z)
      w.ledge(j % 5 === 0 ? 0x365f5c : 0x47716d, u, y + 0.66, w.len / count, 3.04, 0.16)
      w.ledge(0xc3c6ba, u, y + 2.18, w.len / count, 0.1, 0.25)
    }
    building(
      b,
      lots,
      'square-fence-' + i,
      rectangle(w.x + (w.dx * w.len) / 2, w.z + (w.dz * w.len) / 2, w.len, 0.2, w.yaw),
      b.at(w.x, w.z) + 2.2,
    )
  }
}

// The Webster Street link between the two malls is enclosed. Only the
// roadway beneath it is accessible in the game.
export function webster(b: Batch) {
  const x = -2046.7,
    z = 454
  b.box(0x64544a, x, 48, z, 37, 0.98, 13.8)
  b.box(0x58696b, x, 50.4, z, 37, 3.9, 12.85)
  b.box(0x70473a, x, 52.6, z, 38, 0.7, 14.6)
  b.box(0xb9a289, x, 53, z, 37.8, 0.28, 14.3)
  for (const side of [-1, 1]) {
    for (let i = -10; i <= 10; i++) b.box(0x9d7756, x + 1.76 * i, 50.3, z + 6.46 * side, 0.18, 3.85, 0.23)
    for (const y of [48.66, 51.83]) b.box(0xe5d9bd, x, y, z + 6.62 * side, 37, 0.61, 0.39)
  }
}
