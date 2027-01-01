import { DoubleSide, type Material, type MeshLambertMaterial, MeshStandardMaterial, RepeatWrapping } from 'three'
import { clockDial } from './clockDial'
import { type Batch, type Building, type Point, type Rect, type V, Wall, white } from './geometry'
import { rectangle } from './skylineSite'
import { artwork } from './waterfrontGeometry'

// Saints Peter and Paul Church, 666 Filbert Street, on the north side of
// Washington Square. The plan, the tower axes and the levels come from the
// 2023 USGS lidar. The facade follows the parish history and the photographs
// listed in docs/landmark-review.md. Heights are absolute. On the facade u
// runs east from the nave axis and v runs north from the facade plane.
export const saintsPeterPaul = {
  name: 'Saints Peter and Paul Church',
  // DataSF footprint that also holds the rectory and the northwest wing.
  lot: '0001265',
  // The single far-view box baked for that footprint.
  proxy: [68, -1061.25] as Point,
  axis: 76.85,
  front: -1036.75,
  back: -1085.7,
  half: 15.2,
  // Sidewalk at the main door and the floor at the top of its steps.
  street: 24.8,
  floor: 26.1,
  // Tower axes east and west of the nave axis, 4.6 m behind the facade.
  tower: 10.35,
  towerZ: -1041.35,
  roof: 45.5,
  cornice: 49,
  gable: 54.5,
  // Tops of the two gold crosses: 58 m or 191 ft above the sidewalk.
  peak: 82.85,
}
const site = saintsPeterPaul
export const spires: V[] = [-1, 1].map((s) => [site.axis + s * site.tower, site.peak, site.towerZ])
export function churchProxy(x: number, z: number) {
  return x === site.proxy[0] && z === site.proxy[1]
}

const stone = 0xd9d1bf,
  pale = 0xefeadf,
  trim = 0xe4ddcd,
  carved = 0xc6b99f,
  hollow = 0xa99d84,
  dark = 0x2a2521,
  pane = 0x34404e,
  granite = 0x9f9d97,
  gold = 0xd8a736,
  bronze = 0x4b4033,
  gravel = 0xa3a096,
  stucco = 0xe4dac2,
  sash = 0xf3eee2,
  amber = 0x9c7a42,
  tile = 0xa4532f,
  ridge = 0x8d4427

const STONE = 'sppStone',
  SOLID = 'sppSolid',
  ATLAS = 'sppOrnament',
  ASHLAR = 'sppAshlar',
  CLOCK = 'sppClock'
type P2 = [number, number]
const cell = (x: number, y: number, w: number, h: number): Rect => [
  x / 2048,
  1 - (y + h) / 1024,
  (x + w) / 2048,
  1 - y / 1024,
]
const art = {
  rose: cell(0, 0, 448, 448),
  sheaf: cell(448, 0, 256, 256),
  monogram: cell(704, 0, 256, 256),
  tympanum: cell(448, 264, 320, 220),
  relief: cell(776, 264, 192, 100),
  tracery: cell(776, 372, 192, 152),
  lombard: (n: number) => cell(0, 540, 64 * n, 176),
  frieze: (w: number) => cell(0, 724, w, 88),
  gallery: cell(1024, 0, 1024, 192),
  niche: cell(1024, 200, 482, 192),
  gloria: cell(1024, 400, 1024, 108),
  muove: cell(1024, 512, 245, 108),
  penetra: cell(1280, 512, 285, 108),
  risplende: cell(1576, 512, 452, 108),
  universo: cell(1024, 624, 522, 108),
  dante: cell(1556, 624, 491, 108),
}
// Meters of wall covered by one repeat of the coursed stone.
const course = 3.6

function circle(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
  g.beginPath()
  g.arc(x, y, r, 0, Math.PI * 2)
}
function drawRose(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
  g.save()
  g.translate(x, y)
  g.fillStyle = '#ece6d8'
  circle(g, 0, 0, r)
  g.fill()
  g.strokeStyle = '#b6ab93'
  g.lineWidth = 3
  for (const ring of [r - 2, r * 0.91]) {
    circle(g, 0, 0, ring)
    g.stroke()
  }
  const glass = r * 0.82
  g.fillStyle = '#27303c'
  circle(g, 0, 0, glass)
  g.fill()
  for (let i = 0; i < 12; i++) {
    g.fillStyle = ['#3f5f9250', '#7c4a4a40', '#4d7a7c40'][i % 3]
    g.beginPath()
    g.arc(0, 0, glass - 8, (i * Math.PI) / 6 + 0.1, ((i + 1) * Math.PI) / 6 - 0.1)
    g.arc(0, 0, 44, ((i + 1) * Math.PI) / 6 - 0.1, (i * Math.PI) / 6 + 0.1, true)
    g.fill()
  }
  // Twelve colonnettes, cusped heads at the rim and a ring of small circles.
  g.strokeStyle = '#efe9dc'
  g.lineCap = 'round'
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6,
      m = a + Math.PI / 12
    g.lineWidth = 7
    g.beginPath()
    g.moveTo(Math.cos(a) * 34, Math.sin(a) * 34)
    g.lineTo(Math.cos(a) * glass * 0.84, Math.sin(a) * glass * 0.84)
    g.stroke()
    g.lineWidth = 6
    circle(g, Math.cos(m) * glass * 0.72, Math.sin(m) * glass * 0.72, glass * 0.185)
    g.stroke()
    g.lineWidth = 5
    circle(g, Math.cos(a) * glass * 0.9, Math.sin(a) * glass * 0.9, glass * 0.075)
    g.stroke()
  }
  g.lineWidth = 9
  circle(g, 0, 0, glass)
  g.stroke()
  g.lineWidth = 7
  circle(g, 0, 0, 34)
  g.stroke()
  g.fillStyle = '#efe9dc'
  circle(g, 0, 0, 15)
  g.fill()
  g.restore()
}
function drawMedallion(g: CanvasRenderingContext2D, x: number, y: number, r: number, monogram: boolean) {
  g.save()
  g.translate(x, y)
  g.fillStyle = '#e5decd'
  circle(g, 0, 0, r)
  g.fill()
  g.strokeStyle = '#ac9f84'
  g.lineWidth = 3
  for (const ring of [r - 2, r * 0.9, r * 0.69]) {
    circle(g, 0, 0, ring)
    g.stroke()
  }
  g.beginPath()
  for (let i = 0; i <= 56; i++) {
    const a = (i * Math.PI) / 28,
      d = r * (i % 2 ? 0.86 : 0.73)
    g.lineTo(Math.cos(a) * d, Math.sin(a) * d)
  }
  g.stroke()
  g.fillStyle = '#d3c9b2'
  circle(g, 0, 0, r * 0.66)
  g.fill()
  g.strokeStyle = '#9d9075'
  g.lineWidth = 4
  if (monogram) {
    // Interlaced initials in the east medallion.
    for (const [a, b, c, d] of [
      [-18, -4, 26, 40],
      [18, -4, 26, 40],
      [0, 14, 44, 22],
    ]) {
      g.beginPath()
      g.ellipse(a, b, c, d, 0, 0, Math.PI * 2)
      g.stroke()
    }
  } else {
    // A bound sheaf with rays in the west medallion.
    for (let i = -5; i <= 5; i++) {
      g.beginPath()
      g.moveTo(i * 3, 46)
      g.quadraticCurveTo(i * 5, 0, i * 12, -56 + Math.abs(i) * 5)
      g.stroke()
    }
    g.fillStyle = '#9d9075'
    g.fillRect(-22, 14, 44, 8)
  }
  g.restore()
}
function drawTympanum(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const r = w / 2,
    cx = x + r,
    cy = y + r
  g.fillStyle = '#cdc2a9'
  g.beginPath()
  g.moveTo(x, y + h)
  g.lineTo(x, cy)
  g.arc(cx, cy, r, Math.PI, 0)
  g.lineTo(x + w, y + h)
  g.closePath()
  g.fill()
  g.strokeStyle = '#a4977b'
  g.lineWidth = 5
  g.beginPath()
  g.arc(cx, cy, r - 8, Math.PI, 0)
  g.stroke()
  // The pierced lobes around the figure of Christ.
  g.fillStyle = '#332e29'
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (1.08 + (i * 0.84) / 8)
    circle(g, cx + Math.cos(a) * r * 0.74, cy + Math.sin(a) * r * 0.74, 11)
    g.fill()
  }
  g.fillStyle = '#e8e1d0'
  g.strokeStyle = '#e8e1d0'
  circle(g, cx, cy - 58, 16)
  g.fill()
  g.lineWidth = 4
  circle(g, cx, cy - 58, 25)
  g.stroke()
  g.beginPath()
  g.moveTo(cx - 22, cy - 40)
  g.lineTo(cx + 22, cy - 40)
  g.lineTo(cx + 96, cy - 6)
  g.lineTo(cx + 92, cy + 10)
  g.lineTo(cx + 38, cy - 2)
  g.lineTo(cx + 46, y + h - 6)
  g.lineTo(cx - 46, y + h - 6)
  g.lineTo(cx - 38, cy - 2)
  g.lineTo(cx - 92, cy + 10)
  g.lineTo(cx - 96, cy - 6)
  g.closePath()
  g.fill()
}
function drawRelief(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const r = w / 2
  g.fillStyle = '#cbbfa5'
  g.beginPath()
  g.arc(x + r, y + h, r, Math.PI, 0)
  g.closePath()
  g.fill()
  g.strokeStyle = '#a4977b'
  g.lineWidth = 4
  g.beginPath()
  g.arc(x + r, y + h, r - 6, Math.PI, 0)
  g.stroke()
  g.fillStyle = '#e1d9c6'
  for (let i = 0; i < 7; i++) {
    const a = x + 30 + i * 22,
      top = y + h - 44 - Math.sin((i * Math.PI) / 6) * 26
    g.fillRect(a - 7, top + 12, 14, y + h - top - 12)
    circle(g, a, top + 6, 7)
    g.fill()
  }
}
function drawTracery(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  // Two lights under a quatrefoil, 71 px to the meter, open to the sky.
  g.save()
  g.translate(x, y)
  g.strokeStyle = '#efeadf'
  g.lineWidth = 9
  g.lineCap = 'butt'
  const spring = h - 21,
    half = w / 4
  for (const side of [-1, 1]) {
    g.beginPath()
    g.moveTo(w / 2 + side * (w / 2 - 5), h)
    g.lineTo(w / 2 + side * (w / 2 - 5), spring)
    g.stroke()
    g.beginPath()
    g.arc(w / 2 + side * half, spring, half - 5, Math.PI, 0)
    g.stroke()
  }
  g.beginPath()
  g.moveTo(w / 2, h)
  g.lineTo(w / 2, spring)
  g.stroke()
  circle(g, w / 2, 50, 30)
  g.stroke()
  g.lineWidth = 6
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4
    circle(g, w / 2 + Math.cos(a) * 12, 50 + Math.sin(a) * 12, 10)
    g.stroke()
  }
  g.restore()
}
function drawLombard(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  // Small round arches on corbels under a cornice. Vertical sides let the
  // band shear along a gable while the arches stay upright.
  g.fillStyle = '#ece7db'
  g.fillRect(x, y, w, h)
  g.fillStyle = '#f6f2e9'
  g.fillRect(x, y, w, 20)
  g.fillStyle = '#b5aa92'
  g.fillRect(x, y + 20, w, 5)
  for (let i = 0; i * 64 < w; i++) {
    const a = x + i * 64
    g.fillStyle = '#c3b9a5'
    g.beginPath()
    g.moveTo(a + 13, y + 150)
    g.lineTo(a + 13, y + 64)
    g.arc(a + 32, y + 64, 19, Math.PI, 0)
    g.lineTo(a + 51, y + 150)
    g.closePath()
    g.fill()
    g.fillStyle = '#d5cdbc'
    g.beginPath()
    g.moveTo(a + 21, y + 150)
    g.lineTo(a + 21, y + 66)
    g.arc(a + 32, y + 66, 11, Math.PI, 0)
    g.lineTo(a + 43, y + 150)
    g.closePath()
    g.fill()
    g.fillStyle = '#d5ccb8'
    g.fillRect(a - 7, y + 150, 14, 14)
    g.fillRect(a + 57, y + 150, 14, 14)
  }
}
function drawFrieze(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  g.fillStyle = '#d6cdb8'
  g.fillRect(x, y, w, h)
  g.fillStyle = '#a99c80'
  g.fillRect(x, y + 3, w, 4)
  g.fillRect(x, y + h - 7, w, 4)
  g.strokeStyle = '#9d9076'
  g.lineWidth = 4
  g.beginPath()
  for (let i = 0; i * 16 <= w; i++) g.lineTo(x + i * 16, y + (i % 2 ? 14 : 38))
  g.stroke()
  for (let i = 0; i * 32 < w; i++) g.strokeRect(x + i * 32 + 7, y + 48, 18, 22)
}
function drawGallery(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  count: number,
  statue: boolean,
) {
  const unit = w / count,
    half = unit * 0.34
  g.fillStyle = '#e4ddcc'
  g.fillRect(x, y, w, h)
  for (let i = 0; i < count; i++) {
    const cx = x + (i + 0.5) * unit
    g.fillStyle = '#6a6153'
    g.beginPath()
    g.moveTo(cx - half, y + h - 14)
    g.lineTo(cx - half, y + 72)
    g.arc(cx, y + 72, half, Math.PI, 0)
    g.lineTo(cx + half, y + h - 14)
    g.closePath()
    g.fill()
    if (statue && i === (count - 1) / 2) {
      g.fillStyle = '#ece5d5'
      circle(g, cx, y + 78, 9)
      g.fill()
      g.fillRect(cx - 11, y + 88, 22, h - 104)
    } else {
      // A narrow stained light set deep in each arch.
      const light = g.createLinearGradient(0, y + 70, 0, y + h - 22)
      light.addColorStop(0, '#34425c')
      light.addColorStop(0.5, '#514a46')
      light.addColorStop(1, '#2f3b52')
      g.fillStyle = light
      g.beginPath()
      g.moveTo(cx - half * 0.5, y + h - 22)
      g.lineTo(cx - half * 0.5, y + 80)
      g.arc(cx, y + 80, half * 0.5, Math.PI, 0)
      g.lineTo(cx + half * 0.5, y + h - 22)
      g.closePath()
      g.fill()
    }
    g.strokeStyle = '#f3eee2'
    g.lineWidth = 5
    g.beginPath()
    g.arc(cx, y + 72, half + 3, Math.PI, 0)
    g.stroke()
  }
  g.fillStyle = '#f3eee2'
  for (let i = 0; i <= count; i++) {
    const a = x + i * unit
    g.fillRect(a - 5, y + 70, 10, h - 84)
    g.fillRect(a - 9, y + 62, 18, 10)
    g.fillRect(a - 8, y + h - 22, 16, 8)
  }
  g.fillRect(x, y, w, 12)
  g.fillRect(x, y + h - 14, w, 14)
}
function drawLine(g: CanvasRenderingContext2D, x: number, y: number, w: number, text: string) {
  g.fillStyle = '#ddd5c2'
  g.fillRect(x, y, w, 108)
  g.fillStyle = '#b5aa92'
  g.fillRect(x, y, w, 5)
  g.fillRect(x, y + 103, w, 5)
  g.fillStyle = '#6b5a3c'
  g.font = 'bold 70px Georgia, "Times New Roman", serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(text, x + w / 2, y + 58, w - 26)
}
function drawAshlar(g: CanvasRenderingContext2D) {
  g.fillStyle = '#d8d0bf'
  g.fillRect(0, 0, 256, 256)
  const tones = ['#d6cebc', '#dbd4c3', '#d4ccb9', '#ddd6c6', '#d8d0bf']
  for (let row = 0; row < 8; row++) {
    let a = -((row * 53) % 96)
    for (let i = 0; a < 256; i++) {
      const wide = [96, 64, 112, 80][(row + i) % 4]
      g.fillStyle = tones[(row * 3 + i * 2) % 5]
      g.fillRect(a + 1, row * 32 + 1, wide - 2, 30)
      a += wide
    }
  }
  g.fillStyle = '#b9b09c40'
  for (let row = 0; row < 8; row++) g.fillRect(0, row * 32, 256, 2)
}

// Textures need a canvas. Without one, as in the unit tests, the model keeps
// its full geometry and leaves the painted ornament out.
function materials(b: Batch) {
  b.materials[STONE] = new MeshStandardMaterial({ vertexColors: true, roughness: 0.78, side: DoubleSide })
  // Closed shapes are single sided, so that steep lit faces do not shade themselves.
  b.materials[SOLID] = new MeshStandardMaterial({ vertexColors: true, roughness: 0.78 })
  if (typeof document === 'undefined') return false
  const decal = (m: Material) => {
    m.polygonOffset = true
    m.polygonOffsetFactor = -2
    m.polygonOffsetUnits = -2
  }
  artwork(b, ATLAS, 2048, 1024, (g) => {
    drawRose(g, 224, 224, 220)
    drawMedallion(g, 576, 128, 124, false)
    drawMedallion(g, 832, 128, 124, true)
    drawTympanum(g, 448, 264, 320, 220)
    drawRelief(g, 776, 264, 192, 100)
    drawTracery(g, 776, 372, 192, 152)
    drawLombard(g, 0, 540, 1024, 176)
    drawFrieze(g, 0, 724, 1024, 88)
    drawGallery(g, 1024, 0, 1024, 192, 12, false)
    drawGallery(g, 1024, 200, 482, 192, 5, true)
    // Paradiso I, 1–2, as it is split between the piers and the portal.
    drawLine(g, 1024, 400, 1024, 'LA GLORIA DI COLUI CHE TUTTO')
    drawLine(g, 1024, 512, 245, 'MUOVE')
    drawLine(g, 1280, 512, 285, 'PENETRA')
    drawLine(g, 1576, 512, 452, 'E RISPLENDE')
    drawLine(g, 1024, 624, 522, 'PER L’UNIVERSO')
    drawLine(g, 1556, 624, 491, 'DANTE · PARADISO')
  })
  decal(b.materials[ATLAS])
  artwork(b, ASHLAR, 256, 256, drawAshlar)
  const map = (b.materials[ASHLAR] as MeshLambertMaterial).map!
  map.wrapS = map.wrapT = RepeatWrapping
  decal(b.materials[ASHLAR])
  b.materials[CLOCK] = clockDial()
  decal(b.materials[CLOCK])
  return true
}

// A box between two offsets east of the axis and two depths behind the facade.
function blk(b: Batch, c: number, u0: number, u1: number, y0: number, y1: number, v0: number, v1: number) {
  b.box(
    c,
    site.axis + (u0 + u1) / 2,
    (y0 + y1) / 2,
    site.front - (v0 + v1) / 2,
    Math.abs(u1 - u0),
    y1 - y0,
    Math.abs(v1 - v0),
  )
}
// The same in world coordinates.
function box3(b: Batch, c: number, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) {
  b.box(c, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0))
}
// A box on a wall, between two positions along it and two distances out from it.
function slab(w: Wall, c: number, u0: number, u1: number, y0: number, y1: number, o0: number, o1: number) {
  w.ledge(c, (u0 + u1) / 2, (y0 + y1) / 2, Math.abs(u1 - u0), y1 - y0, Math.abs(o1 - o0), (o0 + o1) / 2)
}
function poly(w: Wall, c: number, p: P2[], out: number, key = STONE) {
  const at = ([u, y]: P2) => w.pt(u, y, out)
  const uv = ([u, y]: P2): Point => [u / course, y / course]
  for (let i = 1; i < p.length - 1; i++)
    w.b.triangle(key, c, at(p[0]), at(p[i]), at(p[i + 1]), [uv(p[0]), uv(p[i]), uv(p[i + 1])])
}
// A band with vertical ends that may climb a gable.
function strip(w: Wall, key: string, c: number, a: P2, e: P2, h: number, out: number, uv?: Rect) {
  w.b.quad(key, c, w.pt(a[0], a[1], out), w.pt(e[0], e[1], out), w.pt(e[0], e[1] + h, out), w.pt(a[0], a[1] + h, out), uv)
}
function ring(w: Wall, c: number, u: number, y: number, r0: number, r1: number, out: number, n = 14) {
  for (let i = 0; i < n; i++) {
    const s = (Math.PI * i) / n,
      t = (Math.PI * (i + 1)) / n
    w.b.quad(
      STONE,
      c,
      w.pt(u + r0 * Math.cos(s), y + r0 * Math.sin(s), out),
      w.pt(u + r1 * Math.cos(s), y + r1 * Math.sin(s), out),
      w.pt(u + r1 * Math.cos(t), y + r1 * Math.sin(t), out),
      w.pt(u + r0 * Math.cos(t), y + r0 * Math.sin(t), out),
    )
  }
}
function barrel(w: Wall, c: number, u: number, y: number, r: number, o0: number, o1: number, n = 14) {
  for (let i = 0; i < n; i++) {
    const s = (Math.PI * i) / n,
      t = (Math.PI * (i + 1)) / n
    w.b.quad(
      STONE,
      c,
      w.pt(u + r * Math.cos(s), y + r * Math.sin(s), o0),
      w.pt(u + r * Math.cos(t), y + r * Math.sin(t), o0),
      w.pt(u + r * Math.cos(t), y + r * Math.sin(t), o1),
      w.pt(u + r * Math.cos(s), y + r * Math.sin(s), o1),
    )
  }
}
// The wall between a round arch and a level line above it.
function above(w: Wall, c: number, u: number, y: number, r: number, top: number, out: number, n = 12) {
  for (let i = 0; i < n; i++) {
    const a = -r + (2 * r * i) / n,
      d = -r + (2 * r * (i + 1)) / n
    const ha = Math.sqrt(Math.max(0, r * r - a * a)),
      hd = Math.sqrt(Math.max(0, r * r - d * d))
    w.b.quad(STONE, c, w.pt(u + a, y + ha, out), w.pt(u + d, y + hd, out), w.pt(u + d, top, out), w.pt(u + a, top, out))
  }
}
function disc(w: Wall, c: number, u: number, y: number, r: number, o0: number, o1: number, shape = 'post') {
  w.b.rod(c, w.pt(u, y, o0), w.pt(u, y, o1), r * 2, 'matte', shape)
}
function frustum(b: Batch, c: number, x: number, z: number, y0: number, r0: number, y1: number, r1: number) {
  for (let i = 0; i < 8; i++) {
    const s = ((i + 0.5) * Math.PI) / 4,
      t = ((i + 1.5) * Math.PI) / 4
    // Wound to face outwards.
    b.quad(
      SOLID,
      c,
      [x + r0 * Math.cos(t), y0, z + r0 * Math.sin(t)],
      [x + r0 * Math.cos(s), y0, z + r0 * Math.sin(s)],
      [x + r1 * Math.cos(s), y1, z + r1 * Math.sin(s)],
      [x + r1 * Math.cos(t), y1, z + r1 * Math.sin(t)],
    )
  }
}
// Walls are numbered south, east, north and west. Each is centered on its
// face and runs left to right for someone looking at it from outside.
const outward = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
]
function side(b: Batch, x: number, z: number, k: number, r: number) {
  const [nx, nz] = outward[k]
  return new Wall(b, x + nx * r, z + nz * r, x + nx * r + nz, z + nz * r - nx)
}

function massing(b: Batch, front: Wall) {
  const { half, roof, tower } = site,
    length = site.front - site.back
  // The portal is cut through a 2.4 m front wall. The nave and aisles follow.
  for (const s of [-1, 1]) blk(b, stone, s * 3.85, s * half, 19, roof, 0, 2.4)
  blk(b, stone, -3.85, 3.85, 19, 24.4, 0, 2.4)
  blk(b, stone, -3.85, 3.85, 35.95, roof, 0, 2.4)
  above(front, stone, 0, 32.1, 3.85, 35.95, 0, 16)
  blk(b, stone, -half, half, roof, 47.6, 0, 0.9)
  blk(b, stone, -half + 0.02, half - 0.02, 19, roof, 2.4, length)
  // Nearly flat roofs behind low parapets. The nave stands 1.8 m above the aisles.
  blk(b, gravel, -half + 0.35, half - 0.35, roof, roof + 0.08, 0.9, length - 0.35)
  for (const s of [-1, 1]) blk(b, stone, s * (half - 0.35), s * half, roof, 46.1, 9.2, length)
  blk(b, stone, -half, half, roof, 46.1, length - 0.35, length)
  blk(b, stone, -6.6, 6.6, roof, 47.3, 10.25, 39.25)
  blk(b, gravel, -6.4, 6.4, 47.3, 47.38, 10.45, 39.05)
  blk(b, stone, -10.85, -2.85, roof, 50.5, 42.95, 48.45)
  blk(b, gravel, -10.65, -3.05, 50.5, 50.58, 43.15, 48.25)
  // A shallow sanctuary wall closes the north end. There is no curved apse.
  blk(b, stone, -7.35, 6.65, 19, 44.6, length, length + 2)
  blk(b, stone, -13.35, -7.35, 19, 41.5, length, length + 2)
  blk(b, stone, 6.65, 10.65, 19, 41.5, length, length + 2)
  for (const s of [-1, 1]) blk(b, stone, s * (tower - 4.6), s * (tower + 4.6), roof - 0.1, 48.6, 0.05, 9.2)
}

function portal(front: Wall, painted: boolean) {
  const b = front.b,
    { floor } = site,
    spring = 32.1
  const radius = [4.3, 3.85, 3.15, 2.45, 1.75],
    depth = [0.07, -0.7, -1.25, -1.8, -2.4]
  for (let i = 0; i < 4; i++) {
    ring(front, [pale, carved, trim, carved][i], 0, spring, radius[i + 1], radius[i], depth[i])
    barrel(front, [trim, hollow, carved, hollow][i], 0, spring, radius[i + 1], depth[i + 1], depth[i])
  }
  for (const s of [-1, 1]) {
    slab(front, pale, s * 3.85, s * 4.3, 24.4, spring, 0, 0.07)
    slab(front, pale, s * 3.8, s * 4.4, spring - 0.6, spring, 0, 0.16)
    for (let i = 1; i < 4; i++) {
      // Three orders step back to the door, each with a column in its angle.
      slab(front, i % 2 ? trim : stone, s * radius[i + 1], s * radius[i], 19, spring, depth[4], depth[i])
      const u = s * (radius[i + 1] + 0.35),
        out = depth[i] + 0.3
      b.post(carved, ...front.pt(u, floor + 0.3, out), spring - floor - 0.9, 0.5)
      slab(front, trim, u - 0.32, u + 0.32, floor, floor + 0.3, out - 0.32, out + 0.32)
      slab(front, pale, u - 0.34, u + 0.34, spring - 0.6, spring, out - 0.34, out + 0.34)
    }
  }
  // Eight risers climb from the sidewalk inside the splayed jambs.
  const street = b.at(site.axis, site.front + 1),
    rise = (floor - street) / 8
  slab(front, granite, -3.85, 3.85, 19, floor, -2.4, -1.75)
  for (let j = 1; j < 8; j++) {
    const out = -1.75 + 0.33 * (j - 1),
      wide = out > -0.4 ? 4.25 : 3.85
    slab(front, granite, -wide, wide, 19, floor - j * rise, out, out + 0.33)
  }
  for (const s of [-1, 1]) {
    b.rod(bronze, front.pt(s * 1.6, street + 1.1, 0.5), front.pt(s * 1.6, floor + 0.95, -1.7), 0.06)
    b.post(bronze, ...front.pt(s * 1.6, street, 0.5), 1.1, 0.05)
    b.post(bronze, ...front.pt(s * 1.6, floor, -1.7), 0.95, 0.05)
  }
  slab(front, dark, -1.45, 1.45, floor, 30.8, -2.4, -2.33)
  for (const s of [-1, 1]) slab(front, 0x5a3f2c, s * 1.45, s * 0.95, floor, 30.0, -2.33, -2.27)
  slab(front, 0x4a3324, -1.45, 1.45, 30.0, 30.8, -2.33, -2.29)
  slab(front, pale, -1.75, 1.75, 30.8, 31.45, -2.4, -2.15)
  if (!painted) return
  front.face(ATLAS, white, -1.4, 30.83, 2.8, 0.58, -2.13, art.universo)
  front.face(ATLAS, white, -1.75, 31.45, 3.5, 2.4, -2.36, art.tympanum)
}

// A gabled doorway in each tower bay. Both open at the sidewalk, which is
// 1.5 m lower on the west, so a stone panel fills in above the west door.
function sideDoor(front: Wall, u: number, sill: number, painted: boolean) {
  const b = front.b,
    head = 27.75,
    top = Math.min(head, sill + 2.45)
  slab(front, pale, u - 1.6, u + 1.6, head, 29.5, 0, 0.22)
  slab(front, trim, u - 1.1, u + 1.1, top, head, 0, 0.06)
  slab(front, dark, u - 1.1, u + 1.1, sill, top, 0, 0.04)
  slab(front, 0x5a3f2c, u - 1.1, u + 1.1, sill, top, 0.04, 0.07)
  slab(front, dark, u - 0.02, u + 0.02, sill, top, 0.07, 0.09)
  slab(front, pale, u - 1.5, u + 1.5, head, head + 0.4, 0, 0.34)
  ring(front, pale, u, head + 0.4, 1.15, 1.42, 0.3, 10)
  for (const s of [-1, 1]) {
    slab(front, granite, u + s * 1.12, u + s * 1.58, 19, 26.1, 0, 0.36)
    b.post(carved, ...front.pt(u + s * 1.35, 26.1, 0.2), head - 26.1, 0.26)
    slab(front, pale, u + s * 1.6, u + s * 1.9, 26.1, 30.15, 0, 0.3)
    b.solid('ball', pale, ...front.pt(u + s * 1.75, 30.32, 0.15), 0.36, 0.36, 0.36)
  }
  slab(front, pale, u - 1.95, u + 1.95, 29.4, 29.62, 0, 0.42)
  poly(front, pale, [[u - 1.8, 29.62], [u + 1.8, 29.62], [u, 31.2]], 0.36)
  for (const s of [-1, 1])
    b.quad(STONE, trim, front.pt(u + s * 1.8, 29.62, 0.36), front.pt(u, 31.2, 0.36), front.pt(u, 31.2, 0), front.pt(u + s * 1.8, 29.62, 0))
  b.solid('spire', pale, ...front.pt(u, 31.55, 0.18), 0.32, 0.7, 0.32)
  b.solid('ball', pale, ...front.pt(u, 31.93, 0.18), 0.2, 0.2, 0.2)
  if (painted) front.face(ATLAS, white, u - 1.15, head + 0.4, 2.3, 1.2, 0.26, art.relief)
}

function facade(front: Wall, painted: boolean) {
  const b = front.b,
    { half, tower, cornice, gable } = site
  // The granite base is level with the floor, so it shows 2 m at the west
  // end of the falling sidewalk and half a meter at the east end.
  for (const s of [-1, 1]) {
    slab(front, granite, s * 4.3, s * (tower - 1.1), 19, site.floor, 0, 0.14)
    slab(front, granite, s * (tower + 1.1), s * half, 19, site.floor, 0, 0.14)
  }
  portal(front, painted)
  const bays: [number, number][] = [
    [-13.05, -7.65],
    [-5.75, 5.75],
    [7.65, 13.05],
  ]
  for (const s of [-1, 1]) {
    // Narrow lights with gabled hoods beside the portal, and the notice boards.
    slab(front, sash, s * 5.02 - 0.34, s * 5.02 + 0.34, 27.25, 30.1, 0, 0.1)
    slab(front, amber, s * 5.02 - 0.22, s * 5.02 + 0.22, 27.4, 30.0, 0.1, 0.13)
    poly(front, pale, [[s * 5.02 - 0.5, 30.1], [s * 5.02 + 0.5, 30.1], [s * 5.02, 30.75]], 0.16)
    slab(front, pale, s * 5.02 - 0.5, s * 5.02 + 0.5, 27.05, 27.25, 0, 0.2)
    slab(front, sash, s * 6.95 - 0.9, s * 6.95 + 0.9, 26.3, 27.5, 0, 0.09)
    slab(front, 0x26282b, s * 6.95 - 0.78, s * 6.95 + 0.78, 26.42, 27.38, 0.09, 0.12)
    // Four piers rise from pendant corbels that carry the Evangelists' symbols.
    for (const p of [tower - 3.65, tower + 3.65]) {
      const u = s * p
      slab(front, trim, u - 0.95, u + 0.95, 32.35, 47.6, 0, 0.45)
      for (const groove of [-0.32, 0.32]) slab(front, carved, u + groove - 0.07, u + groove + 0.07, 35, 46.8, 0.45, 0.47)
      slab(front, pale, u - 0.85, u + 0.85, 32, 32.35, 0, 0.85)
      slab(front, trim, u - 0.65, u + 0.65, 31.4, 32, 0, 0.64)
      slab(front, pale, u - 0.45, u + 0.45, 30.8, 31.4, 0, 0.45)
      slab(front, trim, u - 0.25, u + 0.25, 30.2, 30.8, 0, 0.3)
      b.solid('ball', pale, ...front.pt(u, 30.12, 0.15), 0.32, 0.32, 0.3)
      slab(front, carved, u - 0.27, u + 0.27, 32.35, 33.5, 0.45, 0.8)
      b.solid('ball', carved, ...front.pt(u, 33.72, 0.64), 0.4, 0.42, 0.4)
      for (const wing of [-1, 1])
        b.box(trim, ...front.pt(u + wing * 0.5, 33.5, 0.55), 0.44, 1.75, 0.12, wing * 0.55)
    }
    // Relief medallions and small lights above the inscription.
    const u = s * tower
    disc(front, pale, u, 34.3, 1.85, 0, 0.1, 'wheel')
    slab(front, sash, s * 8.05 - 0.32, s * 8.05 + 0.32, 32.9, 34.4, 0, 0.06)
    slab(front, pane, s * 8.05 - 0.22, s * 8.05 + 0.22, 33, 34.3, 0.06, 0.09)
    for (const [a, y] of [
      [8.1, 43.35],
      [12.6, 43.35],
      [8.1, 46.15],
    ])
      slab(front, dark, s * a - 0.16, s * a + 0.16, y - 0.38, y + 0.38, 0, 0.08)
  }
  for (const s of [-1, 1]) sideDoor(front, s * tower, b.at(site.axis + s * tower, site.front + 0.3) + 0.05, painted)
  for (const [u0, u1] of bays) {
    // Inscription band, patterned frieze and the arcaded gallery.
    if (u0 !== -5.75) {
      slab(front, trim, u0 - 0.05, u1 + 0.05, 31.3, 32, 0, 0.1)
      slab(front, pale, u0 - 0.05, u1 + 0.05, 32, 32.25, 0, 0.22)
    }
    slab(front, carved, u0, u1, 36.7, 37.7, 0, 0.04)
    slab(front, pale, u0, u1, 37.65, 37.85, 0, 0.3)
    slab(front, hollow, u0, u1, 37.85, 40, 0, 0.03)
    slab(front, pale, u0, u1, 40, 40.25, 0, 0.32)
  }
  for (const s of [-1, 1]) {
    slab(front, trim, s * 4.4, s * 5.75, 31.3, 32, 0, 0.1)
    slab(front, pale, s * 4.4, s * 5.75, 32, 32.25, 0, 0.22)
  }
  // Rose window, 14 ft across the glass.
  disc(front, pale, 0, 42.6, 2.6, 0, 0.22, 'wheel')
  disc(front, pane, 0, 42.6, 2.13, 0.22, 0.24, 'wheel')
  // False gable between the towers, 7 m above the nave roof, and its cross.
  const shape: P2[] = [
    [-5.75, 47.6],
    [5.75, 47.6],
    [5.75, cornice],
    [0, gable],
    [-5.75, cornice],
  ]
  poly(front, stone, shape, 0, painted ? ASHLAR : STONE)
  poly(front, stone, shape, -0.9)
  for (const s of [-1, 1]) {
    b.quad(STONE, trim, front.pt(s * 5.75, cornice, 0), front.pt(0, gable, 0), front.pt(0, gable, -0.9), front.pt(s * 5.75, cornice, -0.9))
    b.rod(pale, front.pt(s * 5.95, cornice - 0.12, 0.18), front.pt(-s * 0.1, gable + 0.14, 0.18), 0.36, 'matte', 'box')
  }
  slab(front, pale, -0.4, 0.4, gable - 0.1, gable + 0.5, -0.65, 0.3)
  slab(front, gold, -0.21, 0.21, gable + 0.5, gable + 3.9, -0.32, -0.02)
  slab(front, gold, -1.12, 1.12, gable + 2.55, gable + 2.97, -0.32, -0.02)
  if (!painted) return
  for (const [u0, u1] of bays) {
    const wide = u1 - u0,
      center = u0 === -5.75
    front.face(ATLAS, white, u0, 36.7, wide, 1, 0.06, art.frieze(center ? 1024 : 482))
    front.face(ATLAS, white, u0, 37.85, wide, 2.15, 0.05, center ? art.gallery : art.niche)
    front.face(ASHLAR, white, u0, 40.25, wide, 7.35, 0.02, [u0 / course, 40.25 / course, u1 / course, 47.6 / course])
    if (!center)
      front.face(ASHLAR, white, u0, 32.25, wide, 4.45, 0.02, [u0 / course, 32.25 / course, u1 / course, 36.7 / course])
  }
  front.face(ATLAS, white, -2.6, 40, 5.2, 5.2, 0.26, art.rose)
  front.face(ATLAS, white, -tower - 1.85, 32.45, 3.7, 3.7, 0.12, art.sheaf)
  front.face(ATLAS, white, tower - 1.85, 32.45, 3.7, 3.7, 0.12, art.monogram)
  front.face(ATLAS, white, -13, 31.38, 5.3, 0.55, 0.12, art.gloria)
  front.face(ATLAS, white, -5.72, 31.38, 1.28, 0.55, 0.12, art.muove)
  front.face(ATLAS, white, 4.43, 31.38, 1.3, 0.55, 0.12, art.penetra)
  front.face(ATLAS, white, 7.7, 31.38, 2.3, 0.55, 0.12, art.risplende)
  front.face(ATLAS, white, 10.7, 31.38, 2.3, 0.55, 0.12, art.dante)
  // Corbel arcades climb both slopes of the gable.
  strip(front, ATLAS, white, [-5.75, 47.4], [0, gable - 1.6], 1.6, 0.06, art.lombard(10))
  strip(front, ATLAS, white, [0, gable - 1.6], [5.75, 47.4], 1.6, 0.06, art.lombard(10))
}

// A corner turret: a drum, an open stage of four colonnettes and a steep cone.
function pinnacle(b: Batch, x: number, z: number, y: number, r: number, foot: number, open: number, cone: number, rod: number) {
  b.post(pale, x, y, z, foot, r * 2.05)
  let h = y + foot
  for (const i of [-1, 1]) for (const j of [-1, 1]) b.post(pale, x + i * r * 0.6, h, z + j * r * 0.6, open, r * 0.44)
  h += open
  b.post(pale, x, h - 0.45, z, 0.45, r * 1.8)
  b.post(pale, x, h, z, 0.42, r * 2.12)
  h += 0.42
  b.solid('spire', pale, x, h + cone / 2, z, r * 2, cone, r * 2, Math.PI / 8)
  b.post(pale, x, h + cone - 0.2, z, rod + 0.2, 0.09)
  b.solid('ball', pale, x, h + cone + rod * 0.4, z, 0.24, 0.24, 0.24)
}

function bellTower(b: Batch, x: number, west: boolean, painted: boolean) {
  const z = site.towerZ,
    { cornice } = site
  // Base: capped corner piers, a gable on every face and four tall turrets.
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      const cz = j > 0 ? site.front - 0.55 : z - 3.65
      b.box(pale, x + i * 3.65, 48.15, cz, 2.2, 1.1, 2.2)
      b.box(pale, x + i * 3.65, cornice - 0.15, cz, 2.5, 0.3, 2.5)
      pinnacle(b, x + i * 3.65, z + j * 3.65, cornice, 0.83, 1.5, 3, 2.95, 0.4)
    }
  for (let k = 0; k < 4; k++) {
    const w = side(b, x, z, k, 4.6)
    poly(w, pale, [[-2.6, 48.6], [2.6, 48.6], [0, 50.6]], 0.02)
    for (const s of [-1, 1]) b.rod(pale, w.pt(s * 2.75, cornice - 0.1, 0.16), w.pt(-s * 0.08, 50.72, 0.16), 0.3, 'matte', 'box')
    if (painted) {
      strip(w, ATLAS, white, [-2.6, 47.6], [0, 49.2], 1.4, 0.07, art.lombard(5))
      strip(w, ATLAS, white, [0, 49.2], [2.6, 47.6], 1.4, 0.07, art.lombard(5))
      // The two front caps stand 0.4 m proud of the base to finish the facade piers.
      for (const s of [-1, 1]) {
        const forward = (k === 1 && s < 0) || (k === 3 && s > 0) ? 0.4 * s : 0
        w.face(ATLAS, white, s * 3.65 + forward - 1.1, 47.6, 2.2, 1.1, k ? 0.17 : 0.57, art.lombard(4))
      }
    }
    // The outer flank of each base has three small lights and a roundel.
    if (k === (west ? 3 : 1)) {
      for (const u of [-1.1, 0, 1.1]) {
        slab(w, sash, u - 0.36, u + 0.36, 39.3, 41.2, 0.25, 0.31)
        slab(w, pane, u - 0.26, u + 0.26, 39.4, 41.1, 0.31, 0.34)
      }
      disc(w, pale, 0, 46.6, 0.62, 0, 0.08)
      disc(w, pane, 0, 46.6, 0.42, 0.08, 0.11)
    }
  }
  // Belfry: four piers around an open bell chamber with a traceried arch per face.
  b.box(bronze, x, 50.9, z, 4.4, 0.2, 4.4)
  b.box(pale, x, 59.5, z, 4.4, 0.4, 4.4)
  b.solid('cone', bronze, x, 53.5, z, 1.7, 1.6, 1.7)
  b.box(dark, x, 54.45, z, 2.7, 0.24, 0.24)
  for (const i of [-1, 1]) for (const j of [-1, 1]) b.box(pale, x + i * 2.175, 54.15, z + j * 2.175, 1.65, 11.1, 1.65)
  for (let k = 0; k < 4; k++) {
    const w = side(b, x, z, k, 3)
    slab(w, pale, -1.35, 1.35, 48.6, 51, -0.5, 0)
    slab(w, pale, -1.35, 1.35, 56.75, 59.7, -0.5, 0)
    slab(w, pale, -1.5, 1.5, 50.95, 51.12, -0.45, 0.2)
    above(w, pale, 0, 55.4, 1.35, 56.75, 0, 10)
    above(w, trim, 0, 55.4, 1.35, 56.75, -0.5, 10)
    barrel(w, trim, 0, 55.4, 1.35, -0.5, 0, 10)
    ring(w, pale, 0, 55.4, 1.35, 1.58, 0.05, 10)
    for (const s of [-1, 1]) b.post(trim, ...w.pt(s * 1.2, 51.1, -0.14), 4.3, 0.22)
    b.post(trim, ...w.pt(0, 51.1, -0.25), 3.8, 0.16)
    // Each face ends in a gable between the upper turrets.
    poly(w, pale, [[-2.3, 59.7], [2.3, 59.7], [0, 61.3]], 0)
    for (const s of [-1, 1]) b.rod(pale, w.pt(s * 2.45, 59.72, 0.12), w.pt(-s * 0.06, 61.42, 0.12), 0.24, 'matte', 'box')
    if (!painted) continue
    w.face(ATLAS, white, -1.35, 54.6, 2.7, 2.15, -0.25, art.tracery)
    // The west tower carries a clock towards the square and towards Powell Street.
    if (west && (k === 0 || k === 3)) w.face(CLOCK, white, -1.2, 57.5, 2.4, 2.4, 0.1)
    else {
      strip(w, ATLAS, white, [-2.25, 58.55], [0, 60.1], 1.15, 0.05, art.lombard(4))
      strip(w, ATLAS, white, [0, 60.1], [2.25, 58.55], 1.15, 0.05, art.lombard(4))
    }
  }
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      b.box(pale, x + i * 2.4, 59.7, z + j * 2.4, 1.9, 0.3, 1.9)
      pinnacle(b, x + i * 2.4, z + j * 2.4, 59.85, 0.68, 0.35, 2.45, 2.9, 0.9)
    }
  // Drum, open lantern of eight columns, then the spire in two stages.
  b.post(pale, x, 59.7, z, 5.4, 4.1)
  b.post(pale, x, 65, z, 0.25, 5.3)
  b.post(pale, x, 65.25, z, 0.95, 4.3)
  b.solid('cone', bronze, x, 67.9, z, 1.3, 1.3, 1.3)
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * Math.PI) / 4,
      c = Math.cos(a),
      s = Math.sin(a)
    b.post(pale, x + c * 1.62, 66.2, z + s * 1.62, 3.4, 0.36)
    b.solid('spire', pale, x + Math.cos(a - Math.PI / 8) * 1.8, 71.75, z + Math.sin(a - Math.PI / 8) * 1.8, 0.8, 1.1, 0.8)
    if (painted)
      b.quad(
        ATLAS,
        white,
        [x + c * 2.09, 63.5, z + s * 2.09],
        [x + Math.cos(a + Math.PI / 4) * 2.09, 63.5, z + Math.sin(a + Math.PI / 4) * 2.09],
        [x + Math.cos(a + Math.PI / 4) * 2.09, 64.7, z + Math.sin(a + Math.PI / 4) * 2.09],
        [x + c * 2.09, 64.7, z + s * 2.09],
        art.lombard(3),
      )
  }
  b.post(pale, x, 69.6, z, 0.8, 3.8)
  b.post(pale, x, 70.4, z, 0.4, 4.6)
  b.post(pale, x, 70.8, z, 0.4, 4)
  frustum(b, pale, x, z, 71.2, 1.75, 76, 0.85)
  b.post(pale, x, 75.95, z, 0.35, 2)
  frustum(b, pale, x, z, 76.3, 0.8, 78.75, 0.4)
  b.solid('ball', pale, x, 78.95, z, 1.05, 0.5, 1.05)
  b.solid('ball', pale, x, 79.3, z, 0.8, 0.42, 0.8)
  b.solid('ball', pale, x, 79.6, z, 0.58, 0.36, 0.58)
  // Latin cross, its arms east to west so that it faces the square.
  const foot = 79.7,
    top = site.peak
  b.box(gold, x, (foot + top) / 2, z, 0.2, top - foot, 0.2)
  b.box(gold, x, top - 1.1, z, 2.1, 0.2, 0.2)
}

function flanks(b: Batch, painted: boolean) {
  const { axis, half, front, back } = site
  const east = new Wall(b, axis + half, front, axis + half, front - 1)
  const west = new Wall(b, axis - half, back, axis - half, back + 1)
  const length = front - back
  for (const w of [east, west]) {
    const from = w === east ? 0 : length
    const at = (v: number) => Math.abs(from - v)
    for (let i = 0; i < 7; i++) {
      const u = at(13.5 + i * 5)
      slab(w, sash, u - 0.8, u + 0.8, 41.2, 43.9, 0, 0.06)
      slab(w, pane, u - 0.62, u + 0.62, 41.35, 43.75, 0.06, 0.09)
    }
    if (!painted) continue
    for (let i = 0; i < 5; i++) {
      const a = at(9.2 + i * 7.95),
        e = at(9.2 + (i + 1) * 7.95)
      w.face(ATLAS, white, Math.min(a, e), 45, 7.95, 1.1, 0.02, art.lombard(14))
    }
  }
}

// Rectory at 666 Filbert, its links to the church and the northwest wing.
function rectory(b: Batch) {
  box3(b, stucco, 44.1, 58.6, 19, 35.6, -1056.3, -1037)
  box3(b, sash, 43.65, 59.05, 35.6, 35.9, -1056.75, -1036.55)
  box3(b, sash, 44.02, 58.68, 27.5, 27.75, -1056.38, -1036.92)
  // Hipped clay tile roof with its ridge running north to south.
  const eave = 35.9,
    top = 38.4,
    x0 = 43.75,
    x1 = 58.95,
    north = -1056.65,
    south = -1036.65,
    x = 51.35,
    a = -1049.3,
    c = -1044
  b.quad(STONE, tile, [x0, eave, north], [x0, eave, south], [x, top, c], [x, top, a])
  b.quad(STONE, tile, [x1, eave, south], [x1, eave, north], [x, top, a], [x, top, c])
  b.triangle(STONE, tile, [x0, eave, north], [x1, eave, north], [x, top, a])
  b.triangle(STONE, tile, [x1, eave, south], [x0, eave, south], [x, top, c])
  b.rod(ridge, [x, top, a], [x, top, c], 0.3)
  for (const ex of [x0, x1]) {
    b.rod(ridge, [ex, eave, north], [x, top, a], 0.24)
    b.rod(ridge, [ex, eave, south], [x, top, c], 0.24)
  }
  box3(b, stucco, 47.6, 48.9, 35.9, 39.3, -1041.8, -1040.6)
  box3(b, stucco, 58.6, 61.67, 19, 35.8, -1046, -1037.2)
  box3(b, gravel, 58.6, 61.67, 35.8, 35.88, -1045.9, -1037.3)
  box3(b, stucco, 58.9, 61.67, 19, 30, -1075.5, -1046)
  const south2 = new Wall(b, 44.1, -1037, 58.6, -1037)
  const west = new Wall(b, 44.1, -1056.3, 44.1, -1037)
  for (const [w, places] of [
    [south2, [1.6, 4.4, 7.25, 10.1, 12.9]],
    [west, [1.8, 5, 8.2, 11.4, 14.6, 17.6]],
  ] as [Wall, number[]][])
    for (const y of [24.5, 28.6, 32.3])
      for (const u of places) {
        if (w === south2 && y === 24.5 && u === 7.25) continue
        slab(w, sash, u - 0.64, u + 0.64, y - 0.14, y + 1.94, 0, 0.06)
        slab(w, pane, u - 0.48, u + 0.48, y, y + 1.8, 0.06, 0.09)
      }
  // Entrance under a small hood.
  const ground = b.at(51.35, -1036.5)
  slab(south2, 0x4a3324, 6.55, 7.95, ground, ground + 2.5, 0, 0.08)
  slab(south2, sash, 6.3, 8.2, ground + 2.5, ground + 2.8, 0, 0.7)
  // Northwest wing around the sunken court behind the rectory.
  box3(b, stucco, 50.3, 56.6, 19, 36.5, -1086, -1075.7)
  box3(b, gravel, 50.6, 56.6, 36.5, 36.58, -1085.7, -1076)
  box3(b, stucco, 56.6, 61.67, 19, 40.9, -1086, -1079)
  box3(b, stucco, 56.6, 61.67, 19, 36.6, -1079, -1075.7)
  box3(b, stucco, 50, 50.3, 19, 27.6, -1075.7, -1056.3)
  const court = new Wall(b, 50.3, -1086, 50.3, -1075.7)
  for (const y of [25.2, 29.2, 33])
    for (const u of [2, 5.15, 8.3]) {
      slab(court, sash, u - 0.64, u + 0.64, y - 0.14, y + 1.94, 0, 0.06)
      slab(court, pane, u - 0.48, u + 0.48, y, y + 1.8, 0.06, 0.09)
    }
}

export function buildSaintsPeterPaul(b: Batch, lots: Building[]) {
  const { axis, front, back, half, tower, towerZ } = site
  const painted = materials(b)
  const south = new Wall(b, axis, front, axis + 1, front)
  massing(b, south)
  facade(south, painted)
  bellTower(b, axis - tower, true, painted)
  bellTower(b, axis + tower, false, painted)
  flanks(b, painted)
  rectory(b)
  // Streamed colliders and the overhead camera use these in place of the old footprint.
  const lot = (id: string, x0: number, x1: number, z0: number, z1: number, base: number, top: number) =>
    lots.push({
      id: 'central-saints-peter-paul-' + id,
      p: rectangle((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, Math.abs(z1 - z0)),
      base,
      top,
    })
  lot('nave', axis - half, axis + half, back - 2, front, 23, 47.4)
  for (const s of [-1, 1]) {
    const x = axis + s * tower
    lot('tower' + s, x - 4.6, x + 4.6, towerZ - 4.6, towerZ + 4.6, 23, 61.3)
    lot('spire' + s, x - 2.3, x + 2.3, towerZ - 2.3, towerZ + 2.3, 65.3, site.peak)
  }
  lot('rectory', 44.1, 58.6, -1056.3, -1037, 23, 38.4)
  lot('link', 58.6, axis - half, -1046, -1037.2, 23, 35.8)
  lot('aisle', 58.9, axis - half, -1075.5, -1046, 23, 30)
  lot('wing', 50.3, axis - half, -1086, -1075.7, 23, 40.9)
  lot('yard', 50, 50.3, -1075.7, -1056.3, 23, 27.6)
}
