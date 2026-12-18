import * as T from 'three'
import { Batch, Wall, white, type Building, type Point } from './geometry'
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
  g.fillStyle = cool ? '#709bae' : kind === 'hotel' ? '#b1a598' : '#c6bdac'
  g.fillRect(0, 0, 512, 512)
  for (let row = 0; row < 8; row++)
    for (let bay = 0; bay < 8; bay++) {
      const x = bay * 64,
        y = row * 64,
        shade = (row * 31 + bay * 43 + row * bay * 17) % 29
      const edge = cool ? 1 : kind === 'hotel' ? 3 : 8,
        h = cool ? 57 : kind === 'hotel' ? 39 : 48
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
  const tower = rectangle(485, -273, 60, 33)
  building(b, lots, 'hilton', tower, 119)
  facade(b, tower, 25, 119, 'hotel', 24)
  b.box(0xbaad99, 485, 121, -273, 44, 4, 14)
  b.box(0xa39789, 455, 72, -273, 3.2, 101, 12)
  b.box(0xc1b29d, 439, 16.2, -273, 9.8, 0.74, 17)
  for (const z of [-280, -266]) b.post(0xdad2c1, 435, 8, z, 8, 0.52)
  sign(b, lettering(b, 'hotel-name', 'Hilton', '#ffffff', '#2f4765'), [453.3, -280], [453.3, -266], 112, 3.3)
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
