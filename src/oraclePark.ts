import * as T from 'three'
import { Batch, Wall, white, type V, type Point, type Building } from './geometry'
import { artwork, lettering, path, rim, sign, top } from './waterfrontGeometry'

// The surveyed pitch (OSM 500283910) includes foul territory. The mound and
// diamond fix the orientation, the two short angles on the bay side stay intact.
const brick = 0xa35337,
  trim = 0xe9d7ae,
  steel = 0x26413e,
  y = 3.86
const home: Point = [1436.9, 1765.2],
  angle = 0.073
function diamond(g: CanvasRenderingContext2D) {
  g.scale(12, 12)
  g.translate(-1420, -1690)
  g.fillStyle = '#ba835b'
  g.fillRect(1420, 1690, 150, 150)
  g.translate(...home)
  g.rotate(angle)
  g.save()
  // Warning track follows the asymmetric outfield wall.
  g.rotate(-angle)
  g.translate(-home[0], -home[1])
  path(g, [
    [1431, 1759],
    [1457, 1740],
    [1515, 1709],
    [1547, 1754],
    [1543, 1809],
    [1499, 1824],
    [1491, 1816],
    [1476, 1812],
    [1432, 1772],
  ])
  g.closePath()
  g.clip()
  for (let i = -6; i < 17; i++) {
    g.fillStyle = i % 2 ? '#528c47' : '#6ba64e'
    g.fillRect(1420 + i * 8, 1690, 8, 150)
  }
  g.globalAlpha = 0.12
  for (let i = 0; i < 18; i += 2) {
    g.fillStyle = '#183e24'
    g.fillRect(1420, 1690 + i * 8, 150, 8)
  }
  g.restore()
  const circle = (x: number, z: number, r: number, c: string) => {
    g.fillStyle = c
    g.beginPath()
    g.arc(x, z, r, 0, Math.PI * 2)
    g.fill()
  }
  const clay = '#c58a5a'
  g.fillStyle = clay
  g.beginPath()
  g.moveTo(0, 0)
  g.arc(18.44, 0, 29, -0.99, 0.99)
  g.closePath()
  g.fill()
  g.rotate(-Math.PI / 4)
  g.fillRect(-1, -1, 29.45, 29.45)
  g.fillStyle = '#559347'
  g.fillRect(1.4, 1.4, 24.6, 24.6)
  for (const [x, z] of [
    [27.43, 27.43],
    [27.43, 0],
    [0, 27.43],
    [0, 0],
  ])
    circle(x, z, 3.8, clay)
  circle(13.04, 13.04, 2.74, clay)
  circle(-3, 8, 0.7, '#6b4b37')
  g.fillStyle = g.strokeStyle = '#fffbea'
  for (const [x, z] of [
    [27.43, 27.43],
    [27.43, 0],
    [0, 27.43],
    [0, 0],
    [13.04, 13.04],
  ])
    g.fillRect(x - 0.25, z - 0.25, 0.5, 0.5)
  g.lineWidth = 0.16
  path(g, [
    [103, 0],
    [0, 0],
    [0, 94.2],
  ])
  g.stroke()
  g.rotate(Math.PI / 4)
  for (const s of [-1, 1]) {
    g.strokeRect(-0.95, s * 0.31, 1.9, s * 1.26)
    g.strokeRect(22, s * 31, 3, s * 4)
  }
}
type CrossSection = [number, number, number, number]
// Four coordinates per section, from the front rail to the back of the stand.
// Bands interpolate between consecutive sections, so the curved bowl stays open.
const infield: CrossSection[] = [
  [1514, 1702, 1512, 1630],
  [1496, 1711, 1486, 1648],
  [1473, 1723, 1454, 1671],
  [1454, 1734, 1422, 1694],
  [1436, 1748, 1392, 1716],
  [1427, 1755, 1371, 1732],
  [1423, 1763, 1352, 1751],
  [1424, 1771, 1343, 1775],
  [1429, 1780, 1354, 1804],
  [1445, 1796, 1375, 1830],
  [1466, 1817, 1404, 1864],
  [1491, 1835, 1441, 1855],
]
const bleachers: CrossSection[] = [
  [1516, 1703, 1516, 1634],
  [1531, 1724, 1541, 1676],
  [1555, 1751, 1583, 1746],
  [1555, 1783, 1581, 1787],
  [1552, 1813, 1580, 1806],
]
function stand(b: Batch, lots: Building[], sections: CrossSection[], upper: boolean) {
  const pt = ([x, z, a, d]: CrossSection, t: number, h: number): V => [
    x + (a - x) * t,
    y + h,
    z + (d - z) * t,
  ]
  for (let i = 1; i < sections.length; i++) {
    const a = sections[i - 1],
      d = sections[i]
    const band = (u: number, h: number, v: number, k: number, c: number) =>
      b.quad('flat', c, pt(a, u, h), pt(d, u, h), pt(d, v, k), pt(a, v, k), undefined, 0.78)
    const rows = (start: number, end: number, h: number, count: number, rise: number) => {
      for (let r = 0; r < count; r++) {
        const t = start + ((end - start) * r) / count,
          u = start + ((end - start) * (r + 1)) / count
        const l = h + rise * r
        band(t, l, t, l + rise, 0x214443)
        band(t, l + rise, u, l + rise, r % 3 === 0 ? 0x497671 : 0x35625d)
      }
      for (const t of [0, 0.48]) {
        const make = (v: number, h: number, s: number): V => {
          const p = pt(a, v, h),
            q = pt(d, v, h)
          return [p[0] + s * (q[0] - p[0]), p[1] + 0.48, p[2] + s * (q[2] - p[2])]
        }
        b.quad(
          'flat',
          0xb2aa98,
          make(start, h, t),
          make(start, h, t + 0.045),
          make(end, h + count * rise, t + 0.045),
          make(end, h + count * rise, t),
        )
      }
    }
    band(0, -1, 0, 2.6, steel)
    const height = upper ? 29 : 12
    rows(0, upper ? 0.39 : 0.86, 2.6, upper ? 26 : 22, 0.39)
    if (upper) {
      band(0.39, 12.74, 0.43, 12.74, trim)
      band(0.43, 12.74, 0.43, 17, 0x1a3038)
      band(0.4, 17, 0.55, 17, 0xccbc9a)
      band(0.4, 17, 0.4, 18, 0x446370)
      rows(0.4, 0.55, 18, 8, 0.42)
      band(0.55, 21.36, 0.55, 23.4, 0x16252a)
      band(0.53, 23.4, 0.53, 24.5, 0xefd29f)
      rows(0.53, 0.9, 24.5, 21, 0.49)
      band(0.9, 34.79, 0.9, 37, steel)
      band(0.9, 37, 0.69, 38, 0xede8d7)
      band(0.69, 38, 0.69, 37.3, steel)
      band(0.9, 35, 1, height, 0x6b7976)
      for (const u of [0.69, 0.9]) b.rod(steel, pt(a, 0.84, 33), pt(a, u, 38), 0.55)
      for (const h of [13.3, 16.5, 21.9]) b.rod(trim, pt(a, 0.427, h), pt(d, 0.427, h), 0.33)
    } else band(0.86, 11.18, 1, height, 0xb5ad98)
    const p: Point[] = [
      [a[0], a[1]],
      [d[0], d[1]],
      [d[2], d[3]],
      [a[2], a[3]],
    ]
    const w = new Wall(b, a[2], a[3], d[2], d[3])
    w.face('flat', brick, 0, 0, w.len, height + y)
    const n = Math.max(1, Math.floor(w.len / 6)),
      step = w.len / n
    for (let j = 0; j < n; j++) {
      const u = (j + 0.5) * step
      w.ledge(0x763f2f, u, height * 0.5 + y, step * 0.71, height - 0.7, 1)
      for (let l = 5; l < height; l += 6) w.ledge(0x28353a, u, l + 2, step * 0.64, 4, 1.25)
      w.ledge(trim, u, height + y, step * 0.98, 0.85, 1.2)
    }
    if (i === 1 || i === sections.length - 1) {
      const s = i === 1 ? a : d
      b.quad('flat', brick, pt(s, 0, -2), pt(s, 1, -2), pt(s, 1, height), pt(s, 0, 2.5))
    }
    lots.push({ p, id: 'oracle-stand-' + lots.length, base: y, top: height + y })
  }
}
function lights(b: Batch, x: number, z: number, h: number) {
  const a = Math.atan2(1770 - z, 1475 - x),
    dx = Math.sin(a),
    dz = -Math.cos(a)
  const w = new Wall(b, x - dx * 9, z - dz * 9, x + dx * 9, z + dz * 9)
  for (const u of [6, 12]) {
    b.rod(steel, w.pt(u, 3), w.pt(u, h), 0.65)
    for (let l = 10; l < h - 6; l += 6) b.rod(steel, w.pt(u, l), w.pt(18 - u, l + 6), 0.29)
  }
  w.ledge(steel, 9, h, 19, 5, 1)
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 16; i++)
      w.ledge(0xf7f0d3, i * 1.1 + 0.75, h - 1.7 + j * 1.13, 0.83, 0.78, 0.4, 0.68, 'unlit')
}
export function oraclePark(b: Batch, field: Point[], lots: Building[]) {
  const key = artwork(b, 'diamond', 1800, 1800, diamond)
  top(b, field, y + 0.04, white, key, [1420, 1690, 150, 150])
  stand(b, lots, infield, true)
  stand(b, lots, bleachers, false)
  // Brick arcade along the cove and the promenade above right field.
  const wall: Point[] = [
    [1497, 1829],
    [1550, 1812],
    [1577, 1805],
    [1577, 1813],
    [1498, 1838],
    [1458, 1851],
    [1454, 1842],
  ]
  rim(b, wall, 1, y + 7.62, brick)
  top(b, wall, y + 7.62, 0xd9c5a1)
  lots.push({ id: 'right-field', p: wall, base: y, top: y + 7.62 })
  const arcade = new Wall(b, 1497, 1829, 1550, 1812)
  for (let i = 0; i < 12; i++) {
    arcade.ledge(0x273936, i * 4.55 + 2, 7, 3.9, 5, 0.25, -0.14)
    arcade.ledge(trim, i * 4.55 + 2, 10, 4.35, 0.36, 0.35, -0.12)
  }
  for (const p of [
    [1514, 1704],
    [1498, 1828],
  ])
    b.post(0xffc336, p[0], y, p[1], 26, 0.4)
  for (const [x, z, h] of [
    [1507, 1640, 56],
    [1469, 1678, 55],
    [1416, 1715, 54],
    [1375, 1812, 56],
    [1424, 1843, 56],
  ])
    lights(b, x, z, h)
  // Center field scoreboard points toward the plate.
  const board = artwork(b, 'scoreboard', 1024, 384, (g) => {
    g.fillStyle = '#0f2933'
    g.fillRect(0, 0, 1024, 384)
    g.fillStyle = '#ed7535'
    g.fillRect(0, 0, 1024, 96)
    g.textAlign = 'center'
    g.fillStyle = '#fff9e1'
    g.font = 'bold 74px Georgia'
    g.fillText('SAN FRANCISCO', 512, 74)
    g.font = 'bold 42px monospace'
    g.fillStyle = '#efb75b'
    g.fillText('           1 2 3 4 5 6 7 8 9   R H E', 512, 158)
    g.fillStyle = '#f5f5dd'
    g.fillText('VISITORS   0 1 0 0 0 0 0       1 5 0', 512, 227)
    g.fillText('GIANTS     2 0 0 0 0 2         4 7 0', 512, 291)
    g.fillStyle = '#67af9e'
    g.fillRect(48, 335, 928, 6)
  })
  b.box(steel, 1575, 25, 1771, 2, 22, 59)
  sign(b, board, [1573.9, 1742], [1573.9, 1800], 14.5, 21)
  for (let i = 0; i < 8; i++) b.post(steel, 1575, 3, 1745 + i * 7, 13, 0.65)
  b.materials[board].side = T.FrontSide
  const name = lettering(b, 'park-name', 'ORACLE PARK', '#fbf1d7', '#a64123')
  sign(b, name, [1573, 1753], [1573, 1789], 36, 4)
  // Pennants and railings along the arcade make the short wall legible from home plate.
  for (let i = 0; i < 10; i++) {
    const u = i * 5.45 + 2
    b.rod(steel, arcade.pt(u, 11.3, 0.12), arcade.pt(u, 16, 0.12), 0.12)
    b.triangle(
      'flat',
      i % 2 ? 0xd56a30 : 0xe5dbbd,
      arcade.pt(u, 16, 0.12),
      arcade.pt(u, 14.6, 0.12),
      arcade.pt(u + 2.5, 15.35, 0.72),
    )
  }
  const facing = new Wall(b, 1458, 1851, 1577, 1813)
  for (let i = 0; i < 24; i++) {
    const u = i * 5.12 + 3
    facing.ledge(0x374344, u, 6.57, 3.57, 4.84, 0.46, 0.37)
    facing.ledge(trim, u, 9.08, 4.2, 0.39, 0.58, 0.44)
    facing.ledge(steel, u, 11.86, 5.15, 0.27, 0.27, 0.57)
    facing.ledge(steel, u, 11.36, 0.16, 1.09, 0.19, 0.57)
  }
  const gate = new Wall(b, 1514, 1630, 1352, 1748)
  gate.ledge(0x893f29, 100, 20, 200, 32, 3)
  gate.face(name, white, 70, 26, 60, 7, 1.6)
  for (let i = 0; i < 31; i++) {
    gate.ledge(steel, 3 + i * 6.45, 14, 4.8, 16, 1, 1.6)
    gate.ledge(trim, 3 + i * 6.45, 23, 5.3, 0.7, 1.3, 1.75)
  }
  b.materials[name].side = T.FrontSide
  // The left-field fan lot's tilted bottle and oversized leather glove.
  const heel: V = [1520, 18, 1684],
    neck: V = [1536, 27, 1671]
  b.box(steel, 1520, 14.5, 1684, 7, 2.9, 8)
  b.rod(steel, [1535, 13, 1672], neck, 1.5)
  b.rod(0x548b79, heel, neck, 6.8)
  b.rod(0xbd392b, [1526, 21.4, 1679], [1531, 24, 1675], 7)
  b.rod(0x84ad93, neck, [1540, 29.4, 1668], 3.5)
  b.solid('ball', 0x9d5028, 1549, 18, 1711, 7, 7, 10)
  for (let i = -2; i <= 2; i++)
    b.rod(0xb16230, [1548, 18, 1711 + i * 1.5], [1549, 26 - Math.abs(i), 1711 + i * 2.6], 2.5)
}
