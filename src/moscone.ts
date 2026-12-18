import { Batch, Wall, type Point, type V, type Building } from './geometry'
import type { SpaceData } from './openSpaces'
import { rectangle, transform } from './skylineSite'
import { urbanTrees } from './trees'
import { lettering, rim, sign, top } from './waterfrontGeometry'

// Local axes follow Howard toward Third, and Fourth toward Folsom. All
// heights are in the terrain datum. The raised garden sits 5 m above Howard.
const yaw = 0.627
const at = (u: number, v: number) => transform(457, 1005, yaw, u, v)
const xyz = (u: number, v: number, y: number): V => {
  const [x, z] = at(u, v)
  return [x, y, z]
}
const silver = 0xe5e9e7,
  steel = 0x66757d,
  glass = 0x6c9bac

// Use the same perimeter for walls, first-person collision, roof queries
// and the inset. Overhanging shade fins and bridges leave the ground free.
function site(b: Batch, lots: Building[]) {
  function mass(id: string, p: Point[], h: number, c: number, roof: number, key = 'flat') {
    rim(b, p, 4, h, c, key)
    top(b, p, h, roof)
    rim(b, p, h - 0.32, h + 0.28, 0xbcbebc)
    lots.push({ id: 'central-' + id, p, base: 4, top: h + 0.28 })
  }
  function box(c: number, u: number, v: number, y: number, w: number, d: number, h: number) {
    b.box(c, ...xyz(u, v, y), w, h, d, yaw)
  }
  function label(id: string, name: string, u: number, v: number, w: number, y: number, side = 1) {
    sign(
      b,
      lettering(b, id, name, '#fafafa', '#284658'),
      at(u - (side * w) / 2, v),
      at(u + (side * w) / 2, v),
      y,
      1.55,
    )
  }
  return { mass, box, label }
}

export function moscone(b: Batch, lots: Building[], s: SpaceData['soma']) {
  const { mass, box, label } = site(b, lots)
  mass('moscone-west', s.west, 44.2, glass, 0xc5c5be, 'curtain')
  // Folded glass bays along Howard. Wrap the horizontal bands around
  // the folds and down Fourth instead of flattening the wall to a box.
  for (const [i, a] of s.west.entries()) {
    const q = s.west[(i + 1) % s.west.length]
    const w = new Wall(b, ...a, ...q)
    const u = (a[0] - 457) * Math.cos(yaw) - (a[1] - 1005) * Math.sin(yaw)
    const v = (a[0] - 457) * Math.sin(yaw) + (a[1] - 1005) * Math.cos(yaw)
    if ((v < -20 && u < -90) || w.len < 1) continue
    for (const h of [16, 23.8, 34.6, 44.2])
      w.ledge(silver, w.len / 2, h, w.len + 0.3, h === 44.2 ? 1.3 : 0.48, 1.16, 0.32)
    const n = Math.ceil(w.len / 4)
    for (let j = 0; j < n; j++) w.ledge(0xbac8cc, (j * w.len) / n, 26, 0.19, 35.8, 0.34, 0.13)
  }
  box(silver, -162, -62, 44.7, 142, 82, 1)
  for (let j = 0; j < 9; j++) box(0xadb1b0, -222 + 15 * j, -62, 45.28, 0.19, 81, 0.16)
  for (let j = 0; j < 4; j++) {
    box(steel, -211 + 32 * j, -91, 46, 23, 11, 1.6)
    for (let k = -2; k <= 2; k++) box(0xc8cfcd, -211 + 32 * j + 4 * k, -91, 47.2, 3.8, 9, 0.9)
  }
  box(silver, -100, -7, 15.8, 34, 14, 0.68)
  label('west-name', 'MOSCONE WEST', -100, 0.07, 18, 14)
  for (let j = 0; j < 6; j++) b.post(silver, ...xyz(-115 + 6 * j, -2.5, 8), 7.6, 0.42)

  mass('moscone', s.north, 30.8, glass, 0xe2e4df, 'curtain')
  mass('moscone-south', s.south, 38.4, glass, 0xe3e5e2, 'curtain')
  mass('moscone-east', s.east, 38.4, glass, 0xe3e5e2, 'curtain')
  mass('moscone-ballroom', s.ballroom, 25.8, 0xc6bbaa, 0xd1cec2)
  box(0xb6b7ae, 139, 134, 26.3, 57, 82, 0.84)
  for (const u of [122, 137, 152]) box(0x96abb1, u, 133, 26.9, 5.4, 73, 0.62)
  // Glazed lobbies and perforated white sun screens, with a cutout
  // for the enclosed bridge. The terrace on South faces the street.
  for (const [lo, hi, v, side, h] of [
    [31, 192, 27.3, -1, 38.6],
    [34, 109, -16.6, 1, 31],
  ]) {
    const u = (lo + hi) / 2
    for (const y of [17.9, 25.2, h]) box(silver, u, v + side * 0.64, y, hi - lo + 0.9, 2.8, 1.1)
    for (let a = lo + 1; a < hi; a += 3.2) {
      if (Math.abs(a - 99) < 5) continue
      const edge = side > 0 && a > 53 && a < 94 ? -9.1 : v
      box(0xcbd4d2, a, edge + side * 0.29, 18, 0.18, 0.61, 17.5)
      box(silver, a, edge + side * 1.42, (h + 25) / 2, 0.34, 2, h - 25)
    }
    for (let a = lo + 4; a < hi; a += 8) b.post(silver, ...xyz(a, v + side * 3, 8), 9.9, 0.55)
  }
  box(silver, 72, -9, 30.74, 43, 3, 1.24)
  box(silver, 70, 24.3, 17.8, 76, 8, 0.58)
  label('north-name', 'MOSCONE NORTH', 73, -8.53, 21, 15)
  label('south-name', 'MOSCONE SOUTH', 69, 20.2, 21, 15.85, -1)
  // Recessed banks of doors and metal shade fins below the lobby signs.
  for (const [u, v, side] of [
    [69, 27.1, -1],
    [73, -9, 1],
  ]) {
    for (let i = -5; i <= 5; i++) {
      box(0x253b45, u + i * 2.65, v, 11.74, 2.56, 0.42, 4.4)
      box(0x5c8595, u + i * 2.65, v + side * 0.25, 11.55, 2.32, 0.12, 3.4)
      box(silver, u + i * 2.65, v + side * 0.35, 11.54, 0.08, 0.12, 3.5)
    }
    for (let i = -3; i <= 3; i++) box(steel, u, v + side * (2 + i * 0.5), 16.91, 32, 0.16, 0.2)
  }
  // Separate rooftop PV strings leave service aisles between banks.
  for (let j = 0; j < 4; j++)
    for (let k = 0; k < 11; k++) {
      const u = 40 + 14.3 * k,
        v = 35 + j * 10.7
      box(0x364c60, u, v, 39, 13.5, 8.7, 0.4)
      for (const d of [-2, 0, 2]) box(0x718390, u, v + d, 39.24, 13.5, 0.08, 0.08)
    }

  // OSM 940154716. A high, glazed corridor between the two lobbies.
  box(0x5c8b9d, 98.8, 5.6, 21, 7.65, 44.8, 6.1)
  for (const y of [17.7, 24.4]) box(silver, 98.8, 5.6, y, 8.45, 45.5, 0.73)
  for (const side of [-1, 1]) {
    const u = 98.8 + side * 3.94
    for (let i = 0; i < 20; i++) box(silver, u, -15 + i * 2.2, 21, 0.16, 0.13, 6.2)
    for (let i = 0; i < 6; i++)
      b.rod(
        silver,
        xyz(u, -16 + i * 7.3, i % 2 ? 18 : 24),
        xyz(u, -16 + (i + 1) * 7.3, i % 2 ? 24 : 18),
        0.35,
      )
  }
}

// OSM paths 25285770, 940154717 and 940154718. Build one continuous
// walking surface so the collision mesh and visible bends agree.
export function gardenBridge(b: Batch) {
  const path = [
    [18.7, -50.5, b.at(...at(18.7, -50.5)) - 0.1],
    [16.4, -31.7, 13.6],
    [12.3, -10.5, 16.15],
    [12.4, -4.4, 16.72],
    [17.3, 0.2, 16.9],
    [21.6, 9.6, 17.2],
    [23.9, 19.6, 17],
    [24.2, 26.6, 16.8],
    [23, 30.7, 16.5],
    [23.1, 47.3, 15.72],
    [23.6, 69.9, b.at(...at(23.6, 69.9)) - 0.1],
  ]
  const edges = path.map(([u, v, h], i) => {
    const a = path[Math.max(0, i - 1)],
      q = path[Math.min(path.length - 1, i + 1)]
    const angle = Math.atan2(q[0] - a[0], q[1] - a[1])
    return (d: number, height = 0) => xyz(u + d * Math.cos(angle), v - d * Math.sin(angle), h + height)
  })
  for (let i = 1; i < edges.length; i++) {
    const a = edges[i - 1],
      q = edges[i]
    b.quad('flat', 0xd2c6b7, a(-3), q(-3), q(3), a(3))
    b.quad('flat', 0xa7aba6, a(-3, -0.78), a(3, -0.78), q(3, -0.78), q(-3, -0.78))
    for (const d of [-3, 3]) {
      b.quad('flat', silver, a(d, -0.78), q(d, -0.78), q(d), a(d))
      b.quad('flat', 0x778c91, a(d), q(d), q(d, 1.23), a(d, 1.23))
      b.rod(silver, a(d, 1.25), q(d, 1.25), 0.18)
      b.rod(silver, a(d), a(d, 1.25), 0.21)
    }
  }
  for (const i of [2, 8, 9]) {
    const [u, v, h] = path[i]
    b.post(0xb4aca0, ...xyz(u, v, 8), h - 8.5, 2)
  }
}
// The raised square behind South is distinct from the gardens across Howard.
export function gardenPaving(g: CanvasRenderingContext2D, square: Point[]) {
  g.save()
  g.beginPath()
  for (const p of square) g.lineTo(...p)
  g.clip()
  g.translate(457, 1005)
  g.rotate(-yaw)
  g.fillStyle = '#ccb49c'
  g.fillRect(-13, 60, 125, 120)
  g.fillStyle = '#8aaf66'
  for (const [u, v, w, d] of [
    [26, 90, 14, 32],
    [50, 104, 39, 18],
    [41, 85, 31, 5],
    [81, 95, 11, 32],
  ]) {
    g.beginPath()
    g.roundRect(u, v, w, d, 2)
    g.fill()
  }
  g.fillStyle = '#bf8356'
  g.beginPath()
  g.ellipse(65, 111, 19, 15, -0.25, 0, Math.PI * 2)
  g.fill()
  g.restore()
}

export function creativity(b: Batch, lots: Building[], s: SpaceData['soma']) {
  const { mass, box } = site(b, lots)
  mass('creativity', s.creativity, 23.8, 0xe1c9ab, 0x9caaa7)
  // Curved entry pavilion and projecting ribs along the theatre.
  b.post(0x579392, ...xyz(-11, 63, 13), 12.4, 21)
  b.post(silver, ...xyz(-11, 63, 25.3), 0.65, 23)
  for (let j = 0; j < 16; j++) {
    const a = (j * Math.PI) / 8
    b.post(
      [0xd86441, 0xf7b854, 0x83a6b4, 0xced5c6][j % 4],
      ...xyz(-11 + 10.5 * Math.cos(a), 63 + 10.5 * Math.sin(a), 14),
      11.3,
      0.8,
    )
  }
  for (let i = 0; i < 4; i++) box(i % 2 ? 0xbac7c2 : 0x6d8f96, -22, 74 + 11.5 * i, 24.2, 24, 10, 1.2)
  for (let i = 0; i < 4; i++) {
    const color = [0xe46b42, 0x4a9497, 0xf2bd55, 0x678ba4][i]
    box(color, -35.6, 73 + i * 11.7, 19.2, 2.2, 9.6, 8.8)
    for (let j = 0; j < 3; j++) box(0x3b5f72, -36.8, 70 + i * 11.7 + j * 3, 19, 1, 2.3, 4.8)
  }
  // LeRoy King Carousel. Faceted glass drum, striped tent, gilt crown.
  const x = -23.7,
    z = 40.2
  mass('carousel', s.carousel, 16.4, 0x90b6ba, 0x876748, 'curtain')
  b.post(0xb54733, ...xyz(x, z, 16.25), 0.86, 21.7)
  for (let i = 0; i < 24; i++) {
    const pt = (j: number, r: number, y: number) =>
      xyz(x + r * Math.cos((j * Math.PI) / 12), z + r * Math.sin((j * Math.PI) / 12), y)
    b.quad(
      'flat',
      i % 2 ? 0x5b8989 : 0xece4c9,
      pt(i, 11, 17),
      pt(i + 1, 11, 17),
      pt(i + 1, 2, 20),
      pt(i, 2, 20),
    )
    b.rod(0xe7bc72, pt(i, 10.15, 10), pt(i, 10.15, 16.5), 0.24)
    b.solid('ball', 0xffcf64, ...pt(i, 10.7, 16.63), 0.27, 0.27, 0.27)
  }
  b.post(0xe4bc69, ...xyz(x, z, 19.8), 1.35, 4)
  b.solid('spire', 0x426564, ...xyz(x, z, 22), 5, 2.2, 5)
  b.solid('ball', 0xf1c474, ...xyz(x, z, 23.2), 0.72, 0.94, 0.72)
  const trees: Point[] = []
  for (const v of [91, 102, 113, 124]) for (const u of [29, 90]) trees.push(at(u, v))
  for (const u of [44, 53, 62, 70]) trees.push(at(u, 87))
  urbanTrees(b, trees, 1.25)
  for (const u of [57, 68]) {
    for (const du of [-2, 2])
      for (const dv of [-2, 2]) b.post(steel, ...xyz(u + du, 107 + dv, 13.5), 4.6, 0.22)
    box(0xd49053, u, 107, 17.4, 4.5, 4.5, 0.42)
    b.solid('spire', 0x428792, ...xyz(u, 107, 19), 7, 3, 7)
    for (const du of [-1, 1]) b.rod(silver, xyz(u + du, 109, 17.5), xyz(u + du, 116, 14.62), 0.75)
  }
}

export function sfmoma(b: Batch, lots: Building[], s: SpaceData['soma']) {
  const { mass, box } = site(b, lots)
  // The brick galleries face Third Street. The roof steps up around
  // the striped skylight (OSM 1365384410), clear of the newer wing.
  const brick = 0xb56347,
    red = 0x89432e,
    dark = 0x303e47
  mass('botta', rectangle(...at(246.6, -79.6), 48.8, 65, yaw), 29.3, brick, 0x90604c)
  for (const [u, w, d, h] of [
    [251, 40, 53, 33],
    [255, 32, 43, 36],
    [260, 22, 35, 38.5],
  ]) {
    box(brick, u, -81, h - 2, w, d, 4)
    box(red, u, -81, h, w + 0.46, d + 0.46, 0.56)
  }
  for (const v of [-102, -61]) {
    for (let i = 0; i < 9; i++) box(red, 222, v, 16.1 + i * 0.6, 0.33, 17, 0.12)
    for (const y of [13.4, 24.5]) {
      box(dark, 222, v, y, 0.21, 12, 2.3)
      for (let i = -3; i <= 3; i++) box(brick, 221.8, v + i * 1.64, y, 0.4, 0.34, 2.4)
    }
    box(red, 221.92, v, 28, 0.7, 20, 1.4)
  }
  box(dark, 221.95, -81, 15, 0.55, 19, 12.2)
  box(0x7798a4, 221.52, -81, 11.8, 0.6, 15, 5.2)
  for (let i = -4; i <= 4; i++) box(steel, 221.1, -81 + i * 1.8, 11.8, 0.3, 0.18, 5.3)
  for (const v of [-93, -69]) {
    box(red, 221, v, 17, 2.6, 3.2, 17)
    box(brick, 220.7, v, 25, 3.4, 4, 1)
  }
  box(steel, 220.4, -81, 15.2, 6.6, 20, 0.48)
  sign(
    b,
    lettering(b, 'sfmoma-name', 'SFMOMA', '#ffffff', '#e34432'),
    at(221.55, -86.5),
    at(221.55, -75.5),
    21.5,
    2.35,
  )
  for (let j = 0; j < 4; j++) {
    box(0x7a493c, 247, -47.05, 13 + 4 * j, 38, 0.36, 0.28)
    box(0x7a493c, 247, -112.22, 13 + 4 * j, 38, 0.36, 0.28)
  }
  // Clip each alternating stone course against an inclined glass plane.
  const ring = (i: number, r: number, h = 52) => {
    const angle = (i * Math.PI) / 32,
      dx = r * Math.cos(angle)
    return xyz(253.2 + dx, -81.2 + r * Math.sin(angle), Math.min(h, 45.5 + 0.56 * dx))
  }
  for (let i = 0; i < 64; i++) {
    for (let j = 0; j < 24; j++) {
      const y = 35 + j * 0.68
      if (y > Math.max(ring(i, 9.6)[1], ring(i + 1, 9.6)[1])) break
      b.quad(
        'flat',
        j % 2 ? 0x333e44 : 0xeceae0,
        ring(i, 9.6, y),
        ring(i, 9.6, y + 0.68),
        ring(i + 1, 9.6, y + 0.68),
        ring(i + 1, 9.6, y),
      )
    }
    b.quad('flat', silver, ring(i, 9.6), ring(i, 8.5), ring(i + 1, 8.5), ring(i + 1, 9.6))
    b.triangle('flat', 0x486578, ring(i, 8.5), ring(i, 0), ring(i + 1, 8.5))
    if (i % 4 === 0) b.rod(steel, ring(i, 8.55), ring(i, 0), 0.19)
  }
  mass('sfmoma', s.expansion, 52.5, 0xd4d5d1, 0xc6ccc9)
  mass('sfmoma-annex', s.annex, 20.5, steel, 0xa3a6a5)
  // Undulating panels along the bowed Snøhetta elevation, with the
  // emergency stair and low annex set back from the Howard corner.
  function panel(i: number, j: number): V {
    const v = -112 + i * 1.5,
      h = 17.2 + j * 1.06
    const u = v < -63 ? 299 + (v + 112) * 0.066 : 302.25 - (v + 63) * 0.079
    const wave = 0.65 * Math.sin(0.17 * i + 0.52 * j) + 0.36 * Math.cos(0.24 * i - 0.35 * j)
    return xyz(u + 1.21 + wave, v, h)
  }
  for (let i = 0; i < 72; i++)
    for (let j = 0; j < 33; j++) {
      b.quad(
        'flat',
        j % 4 ? 0xf0eee7 : 0xe1e1dd,
        panel(i, j),
        panel(i, j + 1),
        panel(i + 1, j + 1),
        panel(i + 1, j),
      )
    }
  for (let i = 0; i < 72; i++)
    b.quad(
      'flat',
      silver,
      panel(i, 33),
      xyz(296, -112 + i * 1.5, 52.5),
      xyz(296, -112 + (i + 1) * 1.5, 52.5),
      panel(i + 1, 33),
    )
  for (const v of [-93, -62, -31]) box(steel, 284, v, 53, 16, 19, 0.98)
  for (const h of [15, 25, 36, 45]) box(dark, 282, -3.35, h, 15, 1, 3)
  for (const v of [-60, -81, -102]) {
    box(0x78909a, 270.65, v, 43.8, 1.16, 12, 3)
    box(silver, 269.6, v, 42.27, 3.1, 13, 0.55)
  }
}
