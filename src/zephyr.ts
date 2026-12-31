import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall, roof } from './geometry'
import { type Part, point, shell, volume, windowPane } from './houseDetails'
import { recordProfile } from './surveyLevels'
import { artwork } from './waterfrontGeometry'

// Hotel Zephyr, bounded by Mason, Jefferson, Powell and Beach.
// The large source polygon includes the two open courts and the smaller
// single-storey building. Dimensions from 2023 first returns, in metres.
const stone = 0xe6dac6,
  white = 0xf4f0e7,
  charcoal = 0x35373b,
  glass = 0x344954
const high = 15.94,
  deck = 7.32,
  cap = 0xbbcbe0,
  parking = 0x8595b0
function rectangle(l: number, n: number, r: number, s: number): Point[] {
  return [
    [l, n],
    [l, s],
    [r, s],
    [r, n],
  ]
}

function trim(
  w: Wall,
  bottom: number,
  height: number,
  width: number,
  u: number,
  glassColor: number,
  panes: number,
  out = 0,
) {
  const start = u - width / 2
  w.face('flat', charcoal, start, bottom, width, height, out + 0.025)
  for (let j = 0; j < panes; j++) {
    const x = start + (j * width) / panes + 0.043
    w.face('flat', glassColor, x, bottom + 0.05, width / panes - 0.086, height - 0.1, out + 0.043)
    w.face('flat', 0x617480, x, bottom + height - 0.45, width / panes - 0.086, 0.39, out + 0.05)
  }
}

function shops(w: Wall, count: number, cedar: boolean) {
  const span = w.len / count
  for (let j = 0; j < count; j++) {
    const x = j * span
    const floor = w.b.at(...point(w, x + span / 2, 0))
    w.face('flat', cedar ? 0x945d39 : stone, x, floor - 0.6, span, deck - floor + 0.62, 0.02)
    trim(w, floor + 0.13, 6.07 - floor, span - 1.92, x + span / 2 - 0.53, glass, Math.ceil(span / 1.85), 0.03)
    trim(w, floor - 0.25, 6.4 - floor, 1.11, x + span - 0.93, 0x243037, 1, 0.03)
    if (cedar) {
      for (let y = 6.24; y < 7.24; y += 0.165) w.face('flat', 0x6e402e, x, y, span, 0.024, 0.055)
      w.ledge(charcoal, x + span / 2, 7.32, span, 0.17, 0.42, 0.15)
      w.ledge(charcoal, x, 5, 0.11, 4.64, 0.18, 0.09)
    }
  }
}

// Three bands of hotel rooms, with the portholes paired either side
// of the room partitions. Use one batched surface for all the circles.
function rooms(w: Wall, count: number, blue = false) {
  const span = w.len / count
  w.face('flat', blue ? 0x638390 : 0x797770, 0, 6.65, w.len, 9.08, 0.03)
  for (let j = 0; j < count; j++) {
    const x = span * j,
      flip = j % 2 === 1
    for (let y = 7.76; y < 15; y += 2.96) {
      w.face('flat', white, x + 0.03, y, span - 0.06, 1.8, 0.044)
      const r = Math.min(0.31, span * 0.1)
      const u = x + (flip ? span - 0.55 : 0.55)
      for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 6,
          step = Math.PI / 6
        w.b.triangle(
          'flat',
          0x233443,
          w.pt(u, y + 0.93, 0.063),
          w.pt(u + r * Math.cos(a), y + 0.93 + r * Math.sin(a), 0.063),
          w.pt(u + r * Math.cos(a + step), y + 0.93 + r * Math.sin(a + step), 0.063),
        )
      }
      const start = flip ? x : x + 1.03
      for (let i = 0; i < 2; i++)
        w.face(
          'flat',
          i ? 0x536a7c : 0x425b71,
          start + 0.034 + (i * (span - 1.03)) / 2,
          y + 0.052,
          (span - 1.03) / 2 - 0.074,
          1.68,
          0.061,
        )
      w.ledge(charcoal, x + span / 2, y, span, 0.068, 0.13, 0.09)
    }
    if (!flip) w.ledge(white, x, 11.25, 0.2, 9.36, 0.29, 0.138)
  }
  w.ledge(white, w.len, 11.25, 0.18, 9.36, 0.29, 0.138)
  w.ledge(white, w.len / 2, 15.79, w.len, 0.22, 0.36, 0.139)
}

function shade(w: Wall, u: number, width: number, color: number, depth: number) {
  const a = u - width / 2,
    d = u + width / 2
  w.b.quad('flat', color, w.pt(a, 6.68, depth), w.pt(d, 6.68, depth), w.pt(d, 7.19), w.pt(a, 7.19))
  w.face('flat', color, a, 6.21, width, 0.47, depth)
  for (const x of [a, d])
    w.b.triangle('flat', color, w.pt(x, 6.21, depth), w.pt(x, 6.68, depth), w.pt(x, 7.19))
  w.ledge(charcoal, u, 6.21, width, 0.065, depth, depth / 2)
}

export function zephyr(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const parts: Part[] = []
  if (lot.id === '0016004' && lot.p.length === 8 && lot.p[0][0] === -83.34) {
    shell(b, parts, lot.p, lot.base - 2, 7.21, stone, 0x727c88)
    if (near) trim(new Wall(b, ...lot.p[1], ...lot.p[2]), 3.62, 2.82, 11.2, 6.5, glass, 8)
    return recordProfile(lot, parts)
  }
  if (lot.id !== '0000090' || lot.p.length !== 38 || lot.p[0][0] !== -19.35) return
  const block = (
    l: number,
    n: number,
    r: number,
    s: number,
    top = high,
    color = stone,
    tint = cap,
    base = 1.45,
  ) => {
    const p = rectangle(l, n, r, s)
    shell(b, parts, p, base, top, color, tint)
    if (base > 5) roof(b, p, base, 0x75716f)
  }
  // Low retail and the parking deck behind the two bedroom wings.
  block(-139.5, -1855, -42, -1834.7, deck, stone, parking)
  block(-139.5, -1834.7, -116.55, -1786.35, deck, stone, parking)
  block(-116.55, -1834.7, -99.6, -1786.35)
  block(-71.27, -1834.7, -54.67, -1786.35)
  block(-99.6, -1788.81, -71.27, -1786.35, 7.21, stone, 0xb8b9bb)
  block(-83.31, -1797.9, -71.27, -1788.81, 7.69, stone, 0xceced0)
  block(-54.67, -1834.7, -42, -1825, deck, stone, parking)
  block(-50.1, -1825, -31.3, -1794, 7.46, stone, parking)
  block(-42, -1834.7, -31.3, -1825, 7.46, stone, parking)
  block(-43.1, -1794, -31.3, -1788, 7.46, stone, parking)
  block(-43.1, -1788, -31.3, -1786.35)
  // The pharmacy wraps the intersection below the Powell hotel wing.
  const corner: Point[] = Array.from({ length: 7 }, (_, i) => {
    const angle = i * Math.PI / 12
    return [-19.35 + 5.35 * Math.cos(angle), -1848.55 - 5.35 * Math.sin(angle)]
  })
  const retail: Point[] = [[-42, -1853.9], [-42, -1834.7], [-14, -1834.7], ...corner]
  shell(b, parts, retail, 1.45, 11.65, stone, cap)
  for (let i = 2; i < retail.length; i++) {
    const w = new Wall(b, ...retail[i], ...retail[(i + 1) % retail.length])
    const curved = i > 2 && i < retail.length - 1
    const count = curved ? 1 : Math.round(w.len / 7)
    const width = w.len / count
    for (let j = 0; j < count; j++) {
      const u = (j + 0.5) * width
      if (curved) {
        w.face('flat', glass, 0, 3, width, 8.25, 0.04)
        if (near && (i === 5 || i === 6)) {
          trim(w, 2.95, 2.47, width, u, 0x203139, 1, 0.08)
          w.ledge(white, u, 4.08, width, 0.06, 0.08, 0.19)
          w.ledge(0xb8b4ab, i === 5 ? width - 0.1 : 0.1, 4.12, 0.05, 0.62, 0.08, 0.23)
        }
        for (const h of [5.45, 6.4, 9.42]) w.ledge(white, u, h, width, 0.1, 0.12, 0.1)
      } else {
        trim(w, 3.89, 2.84, width - 0.38, u, glass, near ? 4 : 1)
        trim(w, 8.15, 2.88, width - 0.38, u, 0x526573, near ? 4 : 1)
        w.ledge(0xa7a9a7, u, 6.8, width, 0.2, 1.17, 0.55)
      }
      w.ledge(0xc2c0b8, j * width, 7.29, curved ? 0.095 : 0.28, 8.53, 0.21, 0.1)
    }
    w.ledge(0xafa99e, w.len / 2, 11.57, w.len + (curved ? 0.38 : 0), 0.22, 1.3, 0.56)
  }
  block(-31.3, -1834.7, -14, -1786.35)
  for (const z of [-1788.3, -1803.35, -1818.52, -1833.68]) {
    const p: Point[] = [
      [-14.2, z + 3.7],
      [-12.76, z],
      [-14.2, z - 3.64],
    ]
    shell(b, parts, p, 7.31, high, white, cap)
    roof(b, p, 7.31, stone)
    if (near)
      for (const j of [0, 1]) {
        const w = new Wall(b, ...p[j], ...p[j + 1])
        for (let y = 7.86; y < 15; y += 2.96) windowPane(w, w.len / 2, y, 3.23, 1.77, 3)
      }
  }
  // Beach Street. The passage is a span, separate from the surrounding
  // solid blocks so a walker can enter the inner drive from the street.
  block(-136.45, -1786.35, -54.67, -1771.35)
  block(-54.67, -1786.35, -43.1, -1771.35, high, stone, cap, 6.63)
  block(-43.1, -1786.35, -14, -1771.35)
  block(-79, -1771.35, -67.26, -1769.59, high, stone, cap, 6.63)
  block(-139.52, -1783.13, -136.45, -1777.43, 15.86, 0x879da0, cap)
  block(-99.6, -1815, -94.2, -1805.8, 6.83, stone, 0x777f89)
  block(-94.2, -1808.5, -84.8, -1805.8, 7.8, stone, 0x818282)
  block(-99.6, -1834.7, -71.27, -1832.3, deck, stone, parking)
  // First returns with several metres of vertical scatter in the garden.
  for (const [x, z, top] of [
    [-81, -1826, 9.58],
    [-86, -1821, 10.07],
    [-82, -1815, 10.52],
    [-77, -1811, 9.95],
  ]) {
    const y = b.at(x, z)
    b.post(0x705641, x, y - 0.2, z, top - y - 1.3, 0.26)
    b.solid('crown', 0x556041, x, top - 2, z, 4.22, 4.21, 4.04)
    b.solid('crown', 0x485336, x - 1, top - 2.94, z + 0.32, 3.45, 3, 3.58)
  }
  if (!near) return recordProfile(lot, parts)
  const sign = (
    w: Wall,
    label: string,
    u: number,
    y: number,
    width: number,
    height: number,
    out: number,
    ink: string,
    ground: string,
  ) => {
    if (typeof document === 'undefined') return
    const lines = label.split('\n')
    const key = artwork(b, 'zephyr-' + label, lines.length > 1 ? 128 : 768, 128 * lines.length, (ctx) => {
      ctx.fillStyle = ground
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
      ctx.fillStyle = ink
      ctx.textAlign = 'center'
      ctx.font = 'bold 109px Arial'
      for (const [i, line] of lines.entries())
        ctx.fillText(line, ctx.canvas.width / 2, 105 + 128 * i, ctx.canvas.width * 0.95)
    })
    owned.push(b.materials[key] as MeshLambertMaterial)
    w.face(key, 0xffffff, u - width / 2, y, width, height, out)
  }
  const south = (l: number, r: number, z = -1771.35) => new Wall(b, l, z, r, z)
  const east = (x: number, s: number, n: number) => new Wall(b, x, s, x, n)
  const west = (x: number, n: number, s: number) => new Wall(b, x, n, x, s)
  const front = south(-79, -67.26, -1769.59)
  rooms(front, 3, true)
  rooms(south(-136.45, -79), 16)
  rooms(south(-67.26, -14), 14)
  for (const x of [-79, -67.26]) {
    block(x - 0.145, -1771.35, x + 0.145, -1769.5, 6.64, white)
    b.box(white, x, 11.28, -1769.52, 0.29, 9.31, 0.23)
  }
  const lobby = south(-79, -67.26)
  trim(lobby, 3.12, 3.44, 11.6, 5.87, 0x203238, 8)
  for (const x of [2.11, 3.67]) {
    trim(lobby, 2.94, 3.14, 1.52, x, glass, 1, 0.075)
    lobby.ledge(white, x, 4.09, 1.43, 0.048, 0.13, 0.18)
  }
  front.ledge(0xa1a19d, 3.14, 6.54, 6.1, 0.23, 3.85, 0.34)
  parts.push(volume(front, 3.14, 0.34, 6.1, 3.85, 6.425, 6.655))
  sign(front, 'zephyr', 3.15, 6.72, 5.37, 1.36, 2.22, '#eceae5', '#25272a')
  for (const [x1, x2, n] of [
    [-136.45, -79, 8],
    [-67.26, -54.67, 2],
    [-43.1, -14, 4],
  ])
    shops(south(x1, x2), n, false)
  const cover = south(-67.26, -43.1)
  for (let i = 0; i < 4; i++) shade(cover, (i + 0.5) * 6.04, 5.96, 0x335f9f, 1.9)
  const diner = east(-14, -1771.35, -1785.45)
  shops(diner, 2, false)
  for (const u of [3.54, 10.56]) shade(diner, u, 6.22, 0x126ac2, 1.12)
  for (let y = 7.83; y < 15; y += 2.96) windowPane(diner, 10.67, y, 2.6, 1.77, 3)
  shade(south(-28, -14), 7, 13.1, 0x126ac2, 1.12)
  diner.ledge(0x0ca4bb, 0.3, 10.52, 1.36, 4.53, 0.35, 0.31)
  sign(diner, 'I\nH\nO\nP', 0.3, 8.31, 1.3, 4.38, 0.5, '#ffffff', '#0fb0bd')
  const powell = east(-14, -1785.45, -1834.7)
  shops(powell, 7, true)
  for (const z of [-1788.3, -1803.35, -1818.52]) rooms(east(-14, z - 3.68, z - 11.26), 2)
  const mason = west(-136.45, -1786.35, -1771.35)
  mason.face('flat', 0x88827b, 0, 3.04, mason.len, 12.7, 0.06)
  trim(mason, 3.45, 2.46, 5.27, 12.37, glass, 3, 0.08)
  const stair = west(-139.52, -1783.13, -1777.43)
  for (let y = 6.65; y < 14; y += 2.93) trim(stair, y, 2.91, 5.7, 2.85, 0x748e8e, 3)
  sign(mason, 'Hotel Zephyr', 12.12, 13.21, 5.48, 1.51, 0.12, '#323034', '#faf6eb')
  const mall = west(-139.5, -1855, -1786.35)
  shops(mall, 10, true)
  mall.ledge(charcoal, mall.len - 3.08, 7.56, 6.2, 2.21, 0.31, 0.16)
  sign(mall, 'MUSEUM ATTRACTIONS', mall.len - 3.08, 6.62, 5.6, 0.67, 0.36, '#ffdb64', '#ac2223')
  shops(new Wall(b, -42, -1855, -139.5, -1855), 14, true)
  if (typeof document !== 'undefined') {
    const cvs = artwork(b, 'zephyr-cvs', 384, 128, g => {
      g.fillStyle = '#ad1523'
      g.font = '900 116px Arial'
      g.fillText('CVS', 4, 105, 376)
    })
    owned.push(b.materials[cvs] as MeshLambertMaterial)
    for (const i of [2, 6, retail.length - 1]) {
      const w = new Wall(b, ...retail[i], ...retail[(i + 1) % retail.length])
      const u = i === 2 ? w.len * 0.75 : i === 6 ? w.len / 2 : w.len / 6
      // Projecting Jefferson sign visible from Powell (120615113635277).
      if (near && i === 6) {
        const mount = new Wall(b, ...retail[8], ...retail[9])
        mount.ledge(charcoal, 0.25, 7.55, 0.09, 0.17, 0.76, 0.38)
        mount.ledge(white, 0.25, 7.55, 0.19, 1.03, 2.05, 1.65)
        for (const dir of [-1, 1]) {
          const x = 0.25 + dir * 0.11
          const [ax,,az] = mount.pt(x, 0, dir < 0 ? 0.64 : 2.66)
          const [bx,,bz] = mount.pt(x, 0, dir < 0 ? 2.66 : 0.64)
          new Wall(b, ax, az, bx, bz).face(cvs, 0xffffff, 0.14, 7.24, 2.2, 0.64, 0.01)
        }
      }
      if (i === 6) w.ledge(white, u, 7.52, 2.28, 0.94, 0.14, 0.25)
      w.face(cvs, 0xffffff, u - 1.02, 7.14, 2.7, 0.8, 0.34)
    }
  }
  for (const [l, r] of [
    [-116.55, -99.6],
    [-71.27, -54.67],
  ]) {
    rooms(new Wall(b, r, -1834.7, l, -1834.7), 4)
    for (const w of [east(r, -1786.35, -1834.7), west(l, -1834.7, -1786.35)]) {
      rooms(w, 12)
      trim(w, 3.8, 2.27, 46.41, 24.2, glass, 28)
    }
  }
  rooms(west(-31.3, -1834.7, -1788), 12)
  // Keep the two rows of parking markings on the low deck.
  for (const z of [-1851.4, -1838.3])
    for (let i = 0; i < 33; i++) b.box(white, -134 + 2.71 * i, deck + 0.02, z, 0.095, 0.024, 5.06)
  return recordProfile(lot, parts)
}
