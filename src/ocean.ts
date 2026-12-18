// Ocean Avenue pilot. Model in metres along the survey edges so roofs, doors
// and collision shapes stay with the footprint as the terrain loads.
import * as T from 'three'
import { Batch, Wall, roof, type Point, type Building, type V } from './geometry'
import { a, b, origin, oceanPoint } from './unityLayout'
import { urbanTrees } from './trees'
import type { Walker } from './physics'

const cream = 0xefe1c9,
  charcoal = 0x383535,
  red = 0x883b32,
  glass = 0x2c424c
const signs = {
  medical: ['LAKESIDE MEDICAL', '#293948', 'transparent'],
  lakeside: ['CENTER', '#293948', 'transparent'],
  randys: ['RANDY’S PLACE', '#582f28', '#f4e5cf'],
  dim: ['Dim the Way', '#ef864a', '#183e34'],
  bank: ['WELLS FARGO', '#edc273', '#742822'],
  diamond: ['Diamond Coffee', '#faf2d9', '#392d27'],
  whole: ['WHOLE FOODS', '#f7f7ed', '#235949'],
  wholeUpper: ['WHOLE', '#f7f7ed', '#235949'],
  wholeLower: ['FOODS', '#f7f7ed', '#235949'],
  restaurant: ['McDonald’s', '#fff9ef', 'transparent'],
  branch: ['I N G L E S I D E   B R A N C H', '#4c423b', 'transparent'],
  auto: ['INTEGRITY AUTOMOTIVE SERVICES', '#242429', 'transparent'],
  smog: ['SMOG CHECK', '#324869', 'transparent'],
  avalon: ['A V A L O N', '#f5f2e3', '#44423e'],
  poke: ['Poke Bowl', '#f1dfcc', '#49372c'],
  station: ['1000', '#eddbb0', '#402e26'],
  vet: ['OCEAN AVENUE', '#293948', '#f4f1ea'],
  care: ['VETERINARY HOSPITAL', '#293948', '#f4f1ea'],
  food: ['FOOD MART', '#ffefbb', '#a82f22'],
  market: ['1015   Groceries   •   Beer   •   Wine', '#532110', '#ecb554'],
  shop: ['KUSHOLOGY', '#a2c369', '#171d1c'],
  cafe: ['Orchids Café', '#f8e6cc', '#4c2329'],
  tea: ['Quickly', '#8b3423', '#ecbd54'],
  beeps: ['BEEP’S', '#6e1f27', 'transparent'],
  burgers: ['BURGERS', '#fff3d0', 'transparent'],
  open: ['OPEN', '#fa7978', '#251d27'],
  coffee: ['Philz Coffee', '#faf7ee', '#414443'],
  acai: ['Açaí R', '#f1dc56', '#2c393c'],
  pakwan: ['PAKWAN', '#f9f5df', '#3f4847'],
  nails: ['TOP NAILS', '#803838', '#f1e3d6'],
  plumbing: ['B J   WATER   PLUMBING', '#f4e5da', '#613c2f'],
  hair: ['OCEAN HAIR DESIGN', '#f6ebdf', 'transparent'],
  gas: ['76', '#fbf5de', '#224689'],
  keepOut: ['DO NOT', '#fff9ef', '#c43328'],
  enter: ['ENTER', '#fff9ef', '#c43328'],
  except: ['EXCEPT', '#21252b', '#ebe7db'],
  muni: ['MUNI', '#21252b', '#ebe7db'],
}
type Sign = keyof typeof signs

// One shared atlas per loaded block. Owned textures are disposed on tile eviction.
function labels(b: Batch, owned: T.MeshLambertMaterial[]) {
  if (b.materials.oceanSigns) return
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 128 * Object.keys(signs).length
  const ctx = canvas.getContext('2d')!
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  Object.entries(signs).forEach(([k, [text, fg, bg]], i) => {
    // Tube lettering on the two independently shaped sign cabinets.
    if (k === 'beeps' || k === 'burgers') {
      ctx.save()
      ctx.translate(256, i * 128 + 64)
      ctx.lineJoin = 'round'
      if (k === 'beeps') {
        ctx.font = 'italic 900 91px Georgia, serif'
        for (const [j, letter] of [...text].entries()) {
          const t = [-2.28, -1.28, -0.28, 0.72, 1.46, 2.12][j]
          ctx.save()
          ctx.translate(90 * t, 5 * t * t - 8)
          ctx.rotate(t * 0.115)
          ctx.fillStyle = '#321c22'
          ctx.fillText(letter, 3, 3)
          ctx.lineWidth = 4.4
          ctx.strokeStyle = '#331b29'
          ctx.strokeText(letter, 0, 0)
          ctx.fillStyle = '#a32d30'
          ctx.fillText(letter, 0, 0)
          ctx.lineWidth = 1.5
          ctx.strokeStyle = '#f7cfab'
          ctx.strokeText(letter, 0, 0)
          ctx.restore()
        }
      } else {
        ctx.font = '900 114px Arial, sans-serif'
        ctx.scale(480 / ctx.measureText(text).width, 1)
        ctx.fillStyle = '#590e1c'
        ctx.fillText(text, 4, 8)
        ctx.fillStyle = fg
        ctx.fillText(text, 0, 3)
        ctx.lineWidth = 1.35
        ctx.strokeStyle = '#98433b'
        ctx.strokeText(text, 0, 3)
      }
      ctx.restore()
      return
    }
    ctx.fillStyle = bg
    ctx.fillRect(0, i * 128, 512, 128)
    ctx.font = k === 'cafe' ? 'italic bold 87px Georgia' : 'bold 94px Arial'
    ctx.fillStyle = fg
    ctx.fillText(text, 256, i * 128 + 69, 472)
  })
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const mat = new T.MeshLambertMaterial({ map, alphaTest: 0.36 })
  owned.push(mat)
  b.materials.oceanSigns = mat
}

function sign(w: Wall, key: Sign, u: number, y: number, width: number, h: number, out: number) {
  const names = Object.keys(signs),
    v = 1 - names.indexOf(key) / names.length
  w.face('oceanSigns', 0xffffff, u - width / 2, y, width, h, out, [
    0,
    v - 0.99 / names.length,
    1,
    v - 0.01 / names.length,
  ])
}

export function terminalLettering(w: Wall, y: number) {
  sign(w, 'keepOut', 0, y + 3.26, 0.47, 0.14, 0.081)
  sign(w, 'enter', 0, y + 2.96, 0.44, 0.14, 0.081)
  sign(w, 'except', 0, y + 2.63, 0.56, 0.16, 0.052)
  sign(w, 'muni', 0, y + 2.46, 0.42, 0.16, 0.052)
}

function glazing(
  w: Wall,
  u: number,
  y: number,
  width: number,
  h: number,
  panes: number,
  out = 0.06,
  trim = charcoal,
  tint = glass,
) {
  w.ledge(trim, u + width / 2, y + h / 2, width + 0.08, h + 0.08, 0.09, out)
  w.face('flat', tint, u, y, width, h, out + 0.05)
  w.face('flat', 0x617583, u, y + h * 0.74, width, h * 0.26, out + 0.052)
  w.ledge(trim, u + width / 2, y + h * 0.74, width, 0.045, 0.06, out + 0.07)
  if (h > 2.2) {
    // Low glass reflections and perimeter kick plates.
    for (let j = 0; j < panes; j++) {
      const left = u + (j * width) / panes + 0.041
      w.face(
        'flat',
        j % 3 ? 0x30404b : 0x374750,
        left,
        y + h * 0.15,
        width / panes - 0.082,
        h * 0.32,
        out + 0.053,
      )
      w.face('flat', 0x4d5e68, left, y + h * 0.665, width / panes - 0.082, h * 0.074, out + 0.053)
    }
    w.ledge(0x807870, u + width / 2, y + 0.145, width, 0.19, 0.041, out + 0.066)
    w.face('flat', 0x39454b, u, y + h * 0.36, width, 0.12, out + 0.06)
  }
  for (let i = 0; i <= panes; i++)
    w.ledge(trim, u + (width * i) / panes, y + h / 2, 0.05, h, 0.05, out + 0.07)
}

function doorway(w: Wall, u: number, y: number, d: number) {
  for (const a of [-0.83, 0, 0.83]) {
    w.ledge(0xbeb6a6, u + a, y + 1.22, 0.066, 2.46, 0.078, d)
  }
  w.ledge(0xbeb6a6, u, y + 2.45, 1.73, 0.085, 0.078, d)
  for (const a of [-0.13, 0.13]) w.ledge(0xede5d3, u + a, y + 1.17, 0.043, 0.49, 0.083, d + 0.06)
}

function shell(b: Batch, p: Point[], lo: number, hi: number, color: number, skip: number[] = []) {
  roof(b, p, hi, 0xb5aba0, 'roof')
  for (const [i, a] of p.entries()) {
    if (skip.includes(i)) continue
    const w = new Wall(b, ...a, ...p[(i + 1) % p.length])
    w.face('flat', color, 0, lo, w.len, hi - lo, 0, undefined, 0.78)
  }
}

function lowPlant(w: Wall, u: number, d: number, h: number) {
  const [x, , z] = w.pt(u, 0, d)
  const y = w.b.at(x, z)
  for (let i = 0; i < 7; i++) {
    w.b.solid(
      'crown',
      i % 2 ? 0x53743e : 0x405932,
      x + Math.cos(i * 2) * h * 0.6,
      y + h * 0.54,
      z + Math.sin(i * 2) * h * 0.6,
      h * 1.15,
      h * (1 + 0.3 * Math.sin(i)),
      h,
    )
  }
}

function station(b: Batch, p: Point[], y: number, owned: T.MeshLambertMaterial[]) {
  const w = new Wall(b, ...p[6], ...p[7]),
    end = w.len
  const plan = (u: number, d: number): Point => {
    const [x, , z] = w.pt(u, 0, d)
    return [x, z]
  }
  const wing = 7.35
  shell(b, p, y - 2, y + 4.4, 0xd9c9b5, [6])
  // Set back the upper floor over the low service wing.
  shell(
    b,
    [...p.slice(0, 6), plan(0.15, -9.5), plan(wing, -9.5), plan(wing, 0), p[7], ...p.slice(8)],
    y + 4.4,
    y + 8.78,
    0xa99988,
  )
  const side = new Wall(b, ...p[5], ...p[6])
  for (let i = 0; i < 3; i++) glazing(side, 0.91 + i * 5.22, y + 5.62, 4.04, 1.39, 5, 0.05, 0xb9b9b1)
  side.ledge(charcoal, 8.14, y + 8.83, 16.3, 0.16, 0.67)
  const clerestory = new Wall(b, ...plan(wing, -6), ...plan(wing, 0))
  glazing(clerestory, 0.65, y + 6.04, 4.45, 1.35, 12, 0.035, cream, 0x91a5a5)
  w.ledge(cream, wing / 2, y + 5.39, wing, 1.98, 6.73, -6.1)
  w.ledge(0x988571, wing / 2, y + 6.41, wing + 0.06, 0.07, 6.86, -6.1)
  w.ledge(cream, 10.35, y + 10.78, 2.3, 4.2, 2.15, -8.4)
  w.ledge(0x7d7060, 10.35, y + 12.94, 2.53, 0.18, 2.42, -8.4)
  b.post(0x8f857b, ...w.pt(10.7, y + 13, -8.4), 2.9, 0.055)
  // Service doors and ribbed brick return on the west end.
  w.face('flat', cream, 0, y - 1, wing + 0.8, 5.5)
  w.ledge(0xb55e40, 1.29, y + 1.91, 2.58, 4.9, 0.42, 0.16)
  for (let i = 0; i < 34; i++) w.ledge(0xa75138, 0.41, y + 0.09 + i * 0.126, 0.78, 0.066, 0.2, 0.39)
  w.ledge(red, 5.19, y + 2.88, 3.92, 0.26, 0.73, 0.33)
  for (const u of [4.26, 6.13]) {
    w.ledge(0x75342c, u, y + 1.25, 1.84, 2.96, 0.12, 0.08)
    w.ledge(0xcdb795, u + (u < 5 ? 0.74 : -0.74), y + 1.14, 0.055, 0.19, 0.06, 0.17)
  }
  sign(w, 'station', 7.46, y + 1.39, 0.52, 0.25, 0.08)
  // The door plane sits behind a projecting lintel and four brick piers.
  const start = 8.04,
    span = (end - start - 0.31) / 3
  w.face('flat', 0x412e28, start - 0.1, y - 1, end - start + 0.1, 5.5)
  for (let i = 0; i < 4; i++) {
    const u = start + i * span
    w.ledge(0xb45b3d, u, y + 1.95, 0.58, 4.92, 1.07, 0.49)
    w.face('brick', 0xffc4a3, u - 0.292, y - 0.4, 0.584, 4.79, 1.03, [0, 0, 0.25, 2.3])
    w.ledge(0x6e3229, u, y + 3.77, 0.18, 0.54, 0.14, 1.08)
    w.ledge(0xffe6b0, u, y + 3.79, 0.105, 0.29, 0.08, 1.18)
    if (i === 3) break
    const half = (span - 0.82) / 2
    for (let j = 0; j < 2; j++) {
      const a = u + 0.41 + j * half
      w.ledge(0x92382e, a + half / 2, y + 1.75, half - 0.035, 4.8, 0.115, 0.105)
      w.ledge(0x863028, a + half / 2, y + 1.24, half - 0.17, 2.35, 0.04, 0.172)
      glazing(w, a + 0.09, y + 2.57, half - 0.18, 1.44, 3, 0.15, 0x512b26, 0x1f2c31)
      w.ledge(0xb5996a, a + (j ? 0.12 : half - 0.12), y + 1.06, 0.045, 0.25, 0.07, 0.205)
    }
  }
  w.ledge(0x7f6b5b, end / 2, y + 4.35, end + 0.5, 0.19, 1.46, 0.62)
  w.ledge(cream, end / 2, y + 4.47, end + 0.47, 0.085, 1.46, 0.62)
  w.ledge(0x63564d, (end + wing) / 2, y + 8.83, end - wing + 0.37, 0.16, 0.57, 0.12)
  // Only the mural is photo surfaced. Unwarp its four corners in the
  // credited pixelpete panorama crop, leaving the apparatus bays fully 3D.
  const map = new T.TextureLoader().load('./ocean/station.webp')
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const mat = new T.MeshLambertMaterial({ map })
  b.materials.stationMural = mat
  owned.push(mat)
  const a = w.pt(wing + 0.24, y + 4.68, 0.044),
    c = w.pt(end - 0.24, y + 8.53, 0.044)
  const uv = (x: number, z: number): Point => [x / 1000, 1 - z / 550]
  b.triangle('stationMural', 0xffffff, a, w.pt(end - 0.24, y + 4.68, 0.044), c, [
    uv(338, 274),
    uv(694, 280),
    uv(694, 207),
  ])
  b.triangle('stationMural', 0xffffff, a, c, w.pt(wing + 0.24, y + 8.53, 0.044), [
    uv(338, 274),
    uv(694, 207),
    uv(338, 190),
  ])
  b.post(0xbdbbb0, ...w.pt(-0.42, y - 0.45, 0.43), 8.1, 0.087)
  for (let k = 0; k < 13; k++)
    w.face('flat', k % 2 ? cream : 0xb43c3a, -0.4, y + 6.33 + 0.09 * k, 1.9, 0.091, 0.48)
  w.face('flat', 0x29426e, -0.4, y + 6.87, 0.81, 0.64, 0.49)
  for (let row = 0; row < 9; row++)
    for (let col = 0; col < (row % 2 ? 5 : 6); col++)
      w.face(
        'flat',
        0xfffcf1,
        -0.36 + col * 0.137 + (row % 2) * 0.067,
        y + 6.91 + row * 0.069,
        0.038,
        0.036,
        0.493,
      )
  // Gate, address plaque and planting strip at the west return.
  side.ledge(0x9c513c, 18.66, y + 1.48, 10.2, 3.52, 0.28, 0.09)
  for (let i = 0; i < 11; i++) lowPlant(side, 9.6 + i * 1.38, 1.31, 1.73 - 0.45 * Math.sin(i * 0.8))
  side.ledge(0xb1aa99, 15.67, y + 0.09, 16.7, 0.69, 0.41, 2.37)
  w.ledge(0x484642, end + 1.75, y + 1.34, 3.49, 3.45, 0.13, -1.35)
  for (let i = 0; i < 5; i++) lowPlant(w, -1.58 + i * 0.83, 1.65, 1.16 - i * 0.086)
  urbanTrees(b, [plan(end + 4.5, -0.35), plan(end + 6.8, -3), plan(end + 3, -6)], 2.52)
}

function hospital(b: Batch, p: Point[], y: number) {
  shell(b, p, y - 1.5, y + 7.45, 0xe2d6c7)
  const front = new Wall(b, ...p[3], ...p[12])
  for (const i of [4, 6, 8, 10]) {
    const a = p[i]
    const u = (a[0] - front.x) * front.dx + (a[1] - front.z) * front.dz
    front.ledge(0xede4d7, u - 0.93, y + 3.34, 2.12, 8.42, 1.2, 0.1)
    if (i < 10) glazing(front, u + 0.21, y + 2.09, 1.31, 4.94, 1, 0.44, 0x272831)
  }
  const side = new Wall(b, ...p[2], ...p[3])
  side.ledge(0x464755, 8.6, y + 3.29, 7.27, 8.05, 0.32, 0.22)
  for (const a of [4.97, 11.38]) {
    side.ledge(0x303642, a, y + 3.52, 0.68, 8.42, 1.02, 0.34)
    side.ledge(0xb3b7b2, a - 0.26, y + 3.52, 0.085, 8.49, 0.18, 0.89)
  }
  // Harold has two recessed openings separated by a masonry pier.
  for (const u of [6.45, 9.84]) {
    glazing(side, u - 1.06, y - 0.16, 2.12, 3.52, 2, 0.36)
    doorway(side, u, y, 0.52)
  }
  side.ledge(0xd4c6b3, 8.14, y + 1.5, 1.16, 3.45, 0.66, 0.61)
  for (let j = 0; j < 12; j++) side.ledge(0x8e8277, 8.14, y + j * 0.25, 1.17, 0.018, 0.03, 0.95)
  for (let i = 0; i <= 12; i++) side.ledge(0x7c7c7a, 5.42 + i * 0.46, y + 6.85, 0.045, 1.04, 0.13, 0.61)
  glazing(side, 5.4, y + 4.51, 5.53, 1.76, 6, 0.54)
  glazing(side, 1.12, y + 5.76, 2.09, 0.45, 1)
  side.ledge(cream, 8.18, y + 3.93, 5.57, 1.38, 0.44, 0.66)
  sign(side, 'vet', 8.18, y + 3.9, 4.39, 0.57, 0.9)
  sign(side, 'care', 8.18, y + 3.36, 4.39, 0.51, 0.9)
  side.ledge(cream, 12.95, y + 5.15, 2.53, 1.46, 0.41, 0.75)
  sign(side, 'vet', 12.95, y + 4.85, 2.48, 0.55, 0.98)
  for (const u of [4.6, 10.6]) palm(front, u, 1.64, 8 + u * 0.069)
}

function palm(w: Wall, u: number, d: number, h: number) {
  const [x, , z] = w.pt(u, 0, d),
    y = w.b.at(x, z)
  w.b.post(0x70533b, x, y - 0.22, z, h, 0.43)
  for (let i = 0; i < 39; i++) {
    const a = i * 2.4,
      r = 1.8 + Math.cos(i) * 0.54
    const point = (s: number, offset: number): V => [
      x + Math.cos(a) * r * s - Math.sin(a) * offset,
      y + h + 1.1 * Math.sin(s * 2.36) - s * s * ((i % 8) - 2) * 0.45,
      z + Math.sin(a) * r * s + Math.cos(a) * offset,
    ]
    for (let k = 0; k < 5; k++) {
      const t = k / 5
      const size = (s: number) => 0.23 * Math.sin(s * Math.PI) + 0.033
      w.b.quad(
        'flat',
        i % 2 ? 0x606b2f : 0x4c672d,
        point(t, -size(t)),
        point(t + 0.2, -size(t + 0.2)),
        point(t + 0.2, size(t + 0.2)),
        point(t, size(t)),
      )
    }
  }
}

function beeps(b: Batch, p: Point[], y: number) {
  shell(b, p, y - 1.65, y + 3.17, 0xf0cc86)
  const counter = new Wall(b, ...p[1], ...p[2])
  counter.ledge(0x56453a, 5.43, y + 3.32, 12.9, 0.22, 3.59, 0.68)
  counter.ledge(0xe7dbc2, 5.43, y + 3.49, 13, 0.13, 3.77, 0.73)
  counter.ledge(0xffedb4, 5.5, y + 1.1, 7.59, 0.17, 0.96, 0.47)
  glazing(counter, 1.74, y + 1.25, 7.53, 1.47, 6)
  sign(counter, 'open', 2.8, y + 2.09, 1.02, 0.42, 0.18)
  for (let i = 0; i <= 8; i++) {
    const u = 2.11 + i * 0.86
    b.post(charcoal, ...counter.pt(u, y - 0.45, 1.24), 1.21, 0.092)
    b.post(red, ...counter.pt(u, y + 0.74, 1.24), 0.109, 0.47)
  }
  for (const u of [1.21, 10.33]) b.post(charcoal, ...counter.pt(u, y - 0.62, 2.27), 3.89, 0.095)
  for (const u of [1.07, 5.7]) palm(counter, u, 3.6, 8.75)
}

// The west face has its rocket at the left and its arrow points into the lot.
// Build a single set of extrusions. Only the type reverses on the east face.
function rocketSign(b: Batch, walker: Walker, colliders?: Collision[]) {
  const x = -5104.06,
    z = 6912.01,
    y = b.at(x, z)
  const panel = new Wall(b, x, z, x - 0.406, z + 0.914)
  b.post(0x1d6b48, x, y - 0.35, z, 4.75, 0.21)
  b.post(0x254737, x, y - 0.15, z, 0.51, 0.29)
  colliders?.push(walker.box(x, y + 1.9, z, 0.23, 4.3, 0.23))
  // Coordinates in centimetres, down from the tip of the starburst.
  const pt = (u: number, v: number, d: number) => panel.pt((u - 338) / 100, y + 7.15 - v / 100, d)
  function cabinet(path: T.Path, depth: number, face: number, edge: number) {
    const ring = path.getPoints(7)
    const triangles = T.ShapeUtils.triangulateShape(ring, [])
    const points = ring.map((p) => [pt(p.x, p.y, -depth), pt(p.x, p.y, depth)])
    for (const [i, j, k] of triangles) {
      b.triangle('flat', face, points[i][0], points[j][0], points[k][0])
      b.triangle('flat', face, points[k][1], points[j][1], points[i][1])
    }
    for (const [i, [a, c]] of points.entries()) {
      const [d, e] = points[(i + 1) % points.length]
      b.quad('flat', edge, a, c, e, d)
    }
  }
  const gold = 0xffbe28,
    scarlet = 0xb91b30,
    green = 0x12573c,
    offWhite = 0xfff4de
  // Wraparound arrow, red reader board and scalloped porcelain enamel cloud.
  cabinet(
    new T.Path()
      .moveTo(31, 195)
      .lineTo(90, 194)
      .lineTo(90, 312)
      .lineTo(421, 312)
      .lineTo(421, 300)
      .lineTo(466, 329)
      .lineTo(421, 358)
      .lineTo(421, 344)
      .lineTo(79, 344)
      .quadraticCurveTo(7, 344, 31, 195),
    0.176,
    gold,
    0xc28618,
  )
  cabinet(
    new T.Path()
      .moveTo(37, 185)
      .lineTo(415, 176)
      .lineTo(415, 324)
      .lineTo(79, 324)
      .quadraticCurveTo(28, 324, 37, 185),
    0.205,
    scarlet,
    0x861429,
  )
  cabinet(
    new T.Path()
      .moveTo(62, 197)
      .bezierCurveTo(56, 132, 112, 98, 152, 103)
      .bezierCurveTo(175, 66, 235, 66, 265, 85)
      .bezierCurveTo(315, 68, 365, 92, 368, 110)
      .bezierCurveTo(449, 114, 460, 235, 386, 231)
      .quadraticCurveTo(355, 236, 325, 221)
      .quadraticCurveTo(290, 243, 245, 220)
      .quadraticCurveTo(202, 248, 166, 223)
      .quadraticCurveTo(89, 249, 62, 197),
    0.23,
    offWhite,
    0xbfb6a8,
  )
  // Flared fins, two-tone hull, nose cone and neon return tubing.
  const shape = (...p: Point[]) => new T.Path(p.map(([u, v]) => new T.Vector2(u, v)))
  cabinet(
    shape([6, 226], [16, 154], [68, 126], [98, 166], [83, 248], [51, 225], [32, 250]),
    0.255,
    green,
    0x123c36,
  )
  cabinet(shape([19, 205], [48, 126], [103, 51], [92, 146], [61, 222]), 0.28, 0x203b37, 0x162d2b)
  cabinet(shape([29, 217], [50, 142], [70, 149], [49, 230]), 0.291, scarlet, 0x84182a)
  cabinet(shape([57, 116], [111, 35], [95, 132]), 0.304, scarlet, 0x891d24)
  for (const d of [-0.318, 0.318]) {
    const tube = (color: number, points: Point[], diam = 0.038) => {
      for (let i = 1; i < points.length; i++) b.rod(color, pt(...points[i - 1], d), pt(...points[i], d), diam)
    }
    tube(0xffed97, [
      [54, 316],
      [70, 332],
      [444, 332],
      [426, 321],
      [444, 332],
      [426, 344],
    ])
    tube(offWhite, [
      [32, 223],
      [51, 145],
      [84, 155],
      [56, 231],
      [32, 223],
    ])
    tube(offWhite, [
      [11, 217],
      [18, 158],
      [53, 128],
      [108, 43],
      [91, 161],
      [82, 235],
      [62, 216],
    ])
    tube(0xffddb9, [
      [60, 113],
      [91, 128],
    ])
    tube(0xffdfa5, [
      [79, 33],
      [141, 52],
    ])
    tube(0xffdfa5, [
      [94, 6],
      [121, 79],
    ])
    tube(0xffdfa5, [
      [136, 11],
      [78, 75],
    ])
    b.solid('ball', 0xffd575, ...pt(109, 43, d), 0.13, 0.13, 0.13)
  }
  for (const side of [1, -1]) {
    const wall = side === 1 ? panel : new Wall(b, x, z, x + 0.406, z - 0.914)
    sign(wall, 'beeps', -side * 0.91, y + 4.97, 3.08, 1.11, 0.238)
    sign(wall, 'burgers', -side * 0.99, y + 3.95, 3.36, 0.92, 0.214)
  }
}

function canopy(
  b: Batch,
  p: Point[],
  y: number,
  place: (x: number, y: number, z: number, w: number, h: number, d: number, yaw: number) => void,
) {
  const w = new Wall(b, ...p[0], ...p[1])
  const length = Math.hypot(p[1][0] - p[2][0], p[1][1] - p[2][1])
  const mid = w.len / 2
  w.ledge(0x2a5286, mid, y + 4.45, w.len, 0.9, length, -length / 2)
  w.ledge(0xf8f5e7, mid, y + 3.99, w.len, 0.12, length, -length / 2)
  sign(w, 'gas', mid, y + 4.05, 0.98, 0.82, 0.02)
  // Freestanding forecourt sign. Prices change, so leave the board unpriced.
  const [sx, sz] = oceanPoint([121.9, 14.5])
  const sy = b.at(sx, sz)
  const pole = new Wall(b, sx, sz, ...oceanPoint([120.9, 14.5]))
  b.post(0x325885, sx, sy - 0.1, sz, 5.78, 0.22)
  pole.ledge(0xede9dc, 0, sy + 4.67, 1.82, 2.35, 0.3)
  sign(pole, 'gas', 0, sy + 4.75, 1.66, 1.0, 0.17)
  for (const h of [3.84, 4.37]) pole.ledge(0xa34331, 0, sy + h, 1.65, 0.4, 0.34)
  place(sx, sy + 1.43, sz, 0.25, 3.06, 0.25, w.yaw)
  const street = new Wall(b, ...p[1], ...p[2])
  sign(street, 'gas', street.len / 2, y + 4.05, 1.05, 0.82, 0.02)
  for (const d of [-2.6, 2.6 - length]) {
    w.ledge(0x877f77, mid, y - 0.08, 4.48, 0.66, 1.35, d)
    w.ledge(0xf3f0ec, mid, y + 2.01, 0.63, 4.16, 0.74, d)
    w.ledge(0x255585, mid, y + 0.58, 0.7, 1.37, 0.84, d)
    place(...w.pt(mid, y + 0.98, d), 4.48, 2.56, 1.35, w.yaw)
    for (const u of [mid - 1.48, mid + 1.48]) {
      w.ledge(0x224a7c, u, y + 0.99, 1.05, 1.62, 0.76, d)
      w.ledge(0xe2e0d7, u, y + 1.67, 1.08, 0.81, 0.83, d)
      for (const j of [-1, 1]) w.ledge(0x1b2c38, u, y + 1.67, 0.67, 0.48, 0.06, d + j * 0.42)
    }
  }
}

const shops: Record<string, [number, number, number, number]> = {
  // First and last street vertex, finish, parapet height
  '0024316': [5, 6, 0xdbc7ac, 6.46],
  '0022396': [0, 1, 0xc6ad90, 8.52],
  '0039980': [0, 1, 0xd48a79, 7.99],
  '0022070': [0, 4, 0xefdbc0, 6.22],
  '0033873': [0, 1, 0xb69273, 7.61],
}
function retail(b: Batch, { id, p }: Building, y: number) {
  const [a, c, color, h] = shops[id]
  shell(b, p, y - 2, y + h, color)
  const w = new Wall(b, ...p[a], ...p[c]),
    mid = w.len / 2
  const food = id === '0024316',
    cannabis = id === '0022396',
    pink = id === '0039980',
    cafe = id === '0022070'
  const trim = food ? 0xe2ae5a : cafe ? 0x493337 : 0x342a2b
  const out = cafe ? 0.78 : 0.1
  w.ledge(trim, mid, y + 1.3, w.len, 4.08, out + 0.1, out / 2)
  glazing(w, 0.32, y + 0.16, w.len - 0.64, 2.39, 6, out + 0.13, 0x493e36, 0x252d32)
  const door = food ? 1.1 : mid
  glazing(w, door - 0.7, y - 0.24, 1.4, 2.92, 2, out + 0.25, food ? charcoal : 0xc7b699, 0x19242b)
  w.ledge(trim, mid, y + 3.04, w.len, 0.99, 0.69, out + 0.25)
  for (const a of [-0.17, 0.17]) w.ledge(0xd1bea2, door + a, y + 1.21, 0.038, 0.4, 0.061, out + 0.361)
  w.ledge(pink ? cream : trim, mid, y + h, w.len + 0.21, 0.14, 0.46, 0.04)
  if (food) {
    sign(w, 'food', mid, y + 2.71, 5.84, 0.76, out + 0.614)
    sign(w, 'market', mid, y + 2.31, w.len - 0.06, 0.43, out + 0.67)
    glazing(w, 0.38, y + 3.73, 5.3, 1.56, 4)
    w.ledge(0xdec8aa, 0.5, y + 6.58, 0.93, 0.68, 0.39)
  } else if (cannabis) {
    w.ledge(0x8c5941, 1.07, y + 5.86, 2.18, 7.88, 0.84, 0.27)
    for (const level of [3.69, 6.38]) glazing(w, 2.39, y + level, 3.85, 1.72, 3)
    w.ledge(0x231e1d, 4.36, y + 5.88, 4.4, 0.8, 0.44, 0.21)
    sign(w, 'shop', 4.37, y + 2.61, 4.42, 0.88, out + 0.62)
  } else if (pink) {
    for (let i = 0; i < 22; i++) w.ledge(cream, 0.16 + i * 0.363, y + 7.64, 0.189, 0.25, 0.45, 0.14)
    w.ledge(cream, mid, y + 7.43, w.len, 0.11, 0.6, 0.1)
    for (const u of [2.03, 5.94]) {
      w.ledge(color, u, y + 5.48, 2.97, 3.38, 1, 0.39)
      glazing(w, u - 1.28, y + 4.47, 2.56, 2.32, 3, 0.93, cream, 0x7c7773)
      w.ledge(cream, u, y + 4.28, 2.98, 0.12, 0.76, 0.63)
    }
  } else if (cafe) {
    sign(w, 'cafe', mid, y + 2.69, 5.12, 0.78, out + 0.61)
    for (const u of [1.89, 5.73]) {
      for (const j of [-1, 0, 1]) glazing(w, u + j * 1.04 - 0.35, y + 3.56, 0.68, 1.7, 1, 0.66)
      for (let i = -8; i <= 8; i++)
        w.ledge(0xad7363, u + i * 0.22, y + h + 0.13 * Math.cos(i * 0.36), 0.23, 0.135, 1.12, 0.45)
    }
  } else {
    for (const u of [1.27, 5.19]) glazing(w, u, y + 4.49, 1.98, 1.56, 2)
    w.ledge(0x593728, w.len - 0.63, y + 1.28, 0.83, 2.65, 0.44, 0.34)
    sign(w, 'tea', mid, y + 2.17, 3.48, 0.61, 0.91)
    w.ledge(0xe5b058, mid, y + 2.75, 3.5, 0.11, 0.95, 0.46)
  }
}

function apartments(b: Batch, p: Point[], y: number) {
  shell(b, p, y - 2, y + 15.91, 0xd1c5b2)
  for (const [i, a] of p.entries()) {
    const w = new Wall(b, ...a, ...p[(i + 1) % p.length])
    const bay = [0, 4, 8, 12, 16, 43, 47, 51].includes(i),
      rust = i === 20 || i === 19
    if (w.len < 2.31) continue
    const n = Math.max(1, Math.round(w.len / 3.91)),
      width = w.len / n
    if (rust || bay) {
      w.ledge(
        rust ? 0xb95542 : 0x696b6a,
        w.len / 2,
        y + (rust ? 10.26 : 12.02),
        w.len,
        rust ? 13.06 : 9.65,
        0.27,
        0.1,
      )
      w.ledge(0x655d50, w.len / 2, y + 16.87, w.len + 0.05, 0.16, rust ? 1.64 : 0.51, 0.28)
      if (bay)
        for (let k = 0; k < 32; k++)
          w.ledge(0x86867e, w.len / 2, y + 7.41 + k * 0.29, w.len, 0.036, 0.06, 0.262)
    }
    for (let k = 0; k < n; k++) {
      const u = width * (k + 0.5),
        ww = width * (bay ? 0.67 : 0.54)
      for (let level = 0; level < 4; level++) {
        glazing(
          w,
          u - ww / 2,
          y + 4.62 + level * 2.92,
          ww,
          1.81,
          2,
          0.32,
          0xf3ede1,
          (i + level) % 3 ? 0x566873 : 0x384b58,
        )
        if (level === 2 && bay) w.ledge(0x656962, u, y + 12.54, ww + 0.3, 0.112, 0.86, 0.5)
      }
      if (i <= 21 || i >= 53) glazing(w, u - width * 0.45, y - 0.24, width * 0.9, 3.57, 3, 0.08, 0x706c62)
    }
    if (i <= 21) {
      if ([0, 8, 12, 18, 20].includes(i)) doorway(w, w.len / 2, y, 0.25)
      w.ledge(0x53504c, w.len / 2, y + 3.31, w.len, 0.71, 0.44, 0.32)
      if (i === 0 || i === 12 || i === 18)
        sign(
          w,
          i === 0 ? 'pakwan' : i === 12 ? 'acai' : 'coffee',
          w.len / 2,
          y + 2.98,
          w.len - 0.26,
          0.67,
          0.57,
        )
    }
    if (i === 8 || i === 12) palm(w, w.len / 2, 2.86, 10.76)
  }
}

// Lee, Brighton and the staggered Plymouth crossing. Shapes and dimensions
// are estimates from the dated views in the survey, in wall-local metres.
function leeCorner(b: Batch, p: Point[], y: number) {
  shell(b, p, y - 2, y + 6.35, 0xe9d7bd)
  for (const i of [3, 4, 5]) {
    const w = new Wall(b, ...p[i], ...p[i + 1])
    w.face('flat', 0x964835, 0, y - 1, w.len, 4.1, 0.02)
    for (let j = 0; j < 7; j++)
      w.ledge(0x573b35, w.len / 2, y + 6.23 + j * 0.15, w.len + 0.29, 0.17, 0.64 - j * 0.07, 0.04)
    if (i === 3) {
      for (let j = 0; j < 4; j++) {
        glazing(w, 1 + 3.25 * j, y + 3.95, 1.55, 1.65, 2)
        glazing(w, 1 + 3.25 * j, y + 1.15, 1.25, 0.96, 1)
      }
      w.ledge(charcoal, w.len - 1.3, y + 4.6, 0.14, 0.12, 2.05, 0.93)
      const blade = new Wall(b, ...p[4], ...p[5])
      blade.ledge(cream, -0.97, y + 4.12, 2, 0.95, 0.21, 1)
      sign(blade, 'randys', -0.97, y + 3.72, 1.94, 0.8, 1.12)
    } else if (i === 4) {
      glazing(w, 0.36, y + 3.24, w.len - 0.72, 2.23, 2)
      w.ledge(0x512c26, 1.54, y + 1.32, 1.48, 2.8, 0.2, 0.12)
      w.ledge(0xe0c79b, 1.13, y + 1, 0.06, 0.35, 0.1, 0.26)
    } else {
      glazing(w, 0.8, y + 1.02, 3.83, 1.21, 3, 0.12, 0x552d26)
      glazing(w, 3.34, y + 4.42, 1.04, 0.64, 1)
      w.ledge(0xcb9074, 2.74, y + 0.89, 4.29, 0.16, 0.32, 0.19)
    }
  }
}

function dimSum(b: Batch, p: Point[], y: number) {
  shell(b, p, y - 1.6, y + 7.04, 0xb3a07d)
  const w = new Wall(b, ...p[5], ...p[6])
  for (const u of [2.1, 7.14]) glazing(w, u - 1.54, y + 4.16, 3.08, 1.68, 3, 0.08, cream)
  glazing(w, 0.37, y + 0.86, 3.41, 1.73, 3, 0.11, cream)
  glazing(w, 4.32, y, 4.84, 2.79, 4, 0.12)
  doorway(w, 6.71, y, 0.32)
  w.ledge(0x183e34, 6.85, y + 3.1, 5.28, 1.12, 0.82, 0.36)
  sign(w, 'dim', 6.85, y + 2.69, 4.95, 0.83, 0.79)
  w.ledge(0x604d3b, 4.76, y + 6.52, 9.74, 0.19, 0.69, 0.32)
  for (let j = 0; j < 18; j++) w.ledge(0x835c40, 0.24 + j * 0.53, y + 6.4, 0.12, 0.24, 0.66, 0.34)
  palm(w, 9.72, 1.74, 7.7)
}

function bayShops(b: Batch, p: Point[], y: number) {
  shell(b, p, y - 2, y + 13.22, 0xbba09b)
  for (const i of [4, 6, 9, 12]) {
    const w = new Wall(b, ...p[i], ...p[i + 1])
    const mid = w.len / 2
    w.ledge(0xf1e5dc, mid, y + 8.52, w.len, 9.56, 0.18, 0.07)
    w.ledge(cream, mid, y + 13.32, w.len + 0.24, 0.32, 0.97, 0.32)
    for (const u of [0.24, mid, w.len - 0.24]) w.ledge(0xf4ecdc, u, y + 13.08, 0.14, 0.35, 0.68, 0.36)
    for (let j = 0; j < 3; j++) {
      glazing(w, 0.44, y + 4.23 + j * 3.04, w.len - 0.88, 2.12, 3, 0.22, cream)
      w.ledge(charcoal, mid, y + 4.38 + j * 3.04, w.len - 0.6, 0.066, 0.16, 0.42)
    }
    glazing(w, 0.06, y - 0.17, w.len - 0.12, 3, 3, 0.1)
    w.ledge(charcoal, mid, y + 3.16, w.len, 0.62, 0.33, 0.13)
    w.face('flat', cream, 0.17, y + 2.91, w.len - 0.34, 0.46, 0.31)
  }
  const center = new Wall(b, ...p[7], ...p[8])
  const m = center.len / 2
  glazing(center, 0.08, y, center.len - 0.16, 2.57, 3)
  doorway(center, m, y, 0.23)
  for (let i = 0; i < 3; i++) {
    const bottom = y + 3.74 + i * 3.02
    glazing(center, 0.48, bottom, center.len - 0.96, 2.23, 2)
    center.ledge(0xa08f83, m, bottom, center.len, 0.2, 1.16, 0.56)
    for (let j = 0; j <= 14; j++)
      center.ledge(charcoal, (j * center.len) / 14, bottom + 0.58, 0.044, 1, 0.065, 1.11)
    center.ledge(charcoal, m, bottom + 1.09, center.len, 0.087, 0.08, 1.11)
  }
}

function brightonBank(b: Batch, p: Point[], y: number) {
  const w = new Wall(b, ...p[5], ...p[6])
  shell(b, p, y - 2, y + 13.38, 0x705b56)
  const side = new Wall(b, ...p[6], ...p[7])
  for (const wall of [w, side]) {
    const n = wall === w ? 5 : 10,
      width = wall.len / n
    wall.ledge(0x443b39, wall.len / 2, y + 8.74, wall.len, 9.45, 0.3, 0.12)
    for (const h of [4, 13.57]) wall.ledge(0xeae6d7, wall.len / 2, y + h, wall.len + 0.76, 0.23, 1.45, 0.56)
    for (let i = 0; i < n; i++) {
      const u = width * (i + 0.5)
      const ww = width * (i === 4 ? 0.73 : 0.56)
      glazing(wall, i * width + 0.25, y - 0.28, width - 0.5, 4, 3)
      for (let k = 0; k < 3; k++) {
        glazing(wall, u - ww / 2, y + 4.41 + k * 3.02, ww, 2.06, 2, 0.36)
        if (k < 2) wall.ledge(i === 4 ? 0x554d43 : 0xb0553f, u, y + 6.93 + k * 3.02, ww, 0.84, 0.17, 0.34)
      }
    }
  }
  const returnWall = new Wall(b, ...p[4], ...p[5])
  for (let k = 0; k < 3; k++)
    glazing(returnWall, 0.31, y + 4.55 + k * 3.02, returnWall.len - 0.62, 1.62, 2, 0.08)
  w.ledge(cream, 0.17, y + 8.73, 0.32, 9.55, 1.27, 0.53)
  for (const u of [5.96, 14.72]) doorway(w, u, y, 0.31)
  sign(w, 'diamond', 4.24, y + 2.55, 4.8, 0.56, 0.24)
  sign(w, 'bank', 14.7, y + 2.65, 3.87, 0.53, 0.24)
  for (const u of [9.6, 11.4]) {
    w.ledge(0xc4933c, u, y + 1.15, 1.68, 2.28, 0.32, 0.22)
    w.ledge(red, u, y + 1.94, 1.57, 0.47, 0.09, 0.41)
    w.ledge(charcoal, u, y + 1.18, 0.8, 0.68, 0.13, 0.43)
  }
  // Short lengths of raised edging and rail. Leave both entrances and
  // the two ATMs open and keep the rails behind the curb.
  for (const [lo, hi] of [
    [0.3, 4.61],
    [7.24, 8.28],
    [16.1, 20.54],
  ]) {
    const mid = (lo + hi) / 2
    const [x, , z] = w.pt(mid, 0, 1.02)
    const base = b.at(x, z)
    w.ledge(0xbaa787, mid, base + 0.18, hi - lo, 0.77, 0.9, 0.7)
    for (let j = 0; j <= 3; j++)
      w.ledge(charcoal, lo + ((hi - lo) * j) / 3, base + 0.95, 0.068, 0.84, 0.068, 1.1)
    for (const h of [0.82, 1.35]) w.ledge(0x514e49, mid, base + h, hi - lo, 0.073, 0.08, 1.1)
  }
}

// Every storefront follows the grade. The parapets span several bays and
// the ground floor steps within them, especially west of Brighton.
function oceanApartments(b: Batch, p: Point[], y: number, grocery: boolean) {
  const w = new Wall(b, ...p[0], ...p[1])
  const top = y + (grocery ? 16.2 : 16.94)
  const n = grocery ? 19 : 14,
    pitch = w.len / n
  shell(b, p, y - 2, top, 0xe4d6be)
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) * pitch
    const [x, , z] = w.pt(u, 0)
    const foot = b.at(x, z)
    const column = grocery ? i === 0 || i === 18 || (i >= 8 && i <= 10) : i < 9 && i % 3 === 0
    const bay = grocery ? (i >= 3 && i <= 7) || [12, 14, 16].includes(i) : [9, 10, 13].includes(i)
    const color = column ? 0xc47b62 : bay ? 0xe2e4e2 : i % 4 === 0 ? 0xede6d5 : 0xe3d7c1
    const entryWing = !grocery && i >= 9
    const sill = top - (entryWing ? 12.48 : 10.43)
    const rise = bay && grocery ? 2.9 : 0
    w.ledge(color, u, (top + sill + rise) / 2, pitch, top - sill - rise, bay ? 0.86 : 0.22, bay ? 0.4 : 0.09)
    if (bay && grocery)
      for (let j = 0; j < 28; j++)
        w.face('flat', 0xb8bfc0, u - pitch / 2, sill + rise + j * 0.264, pitch, 0.023, 0.84)
    for (let k = 0; k < (entryWing ? 4 : 3); k++) {
      const projecting = bay && (!grocery || k > 0)
      const ww = pitch * (column ? 0.61 : i % 3 === 1 ? 0.39 : 0.53)
      glazing(
        w,
        u - ww / 2,
        sill + 0.38 + k * (entryWing ? 2.93 : 3.04),
        ww,
        1.88,
        column ? 3 : 2,
        projecting ? 0.91 : 0.28,
        0x64594e,
        i % 2 ? 0x5e777e : 0x47616c,
      )
    }
    const h = sill - foot
    if (grocery) {
      w.ledge(0x664738, u, sill - 1.02, pitch, 1.99, 0.29, 0.12)
      for (let j = 0; j < 7; j++) w.ledge(0x432d27, u, sill - 0.14 - j * 0.27, pitch, 0.058, 0.14, 0.26)
      if (i === 1) {
        // The Brighton sign is on a solid slatted pier, not across a doorway.
        w.ledge(0x654336, u, foot + h / 2, pitch - 0.21, h + 0.38, 0.39, 0.25)
        for (let t = 0.17; t < h; t += 0.21) w.ledge(0x422d27, u, foot + t, pitch - 0.2, 0.021, 0.046, 0.46)
        w.ledge(0x235949, u, foot + 3.08, 2.78, 2.11, 0.24, 0.59)
        sign(w, 'wholeUpper', u, foot + 3.05, 2.69, 0.97, 0.73)
        sign(w, 'wholeLower', u, foot + 2.2, 2.64, 0.92, 0.73)
        continue
      }
    }
    glazing(w, u - pitch * 0.45, foot - 0.24, pitch * 0.9, h - (grocery ? 1.82 : 0.83), 3, 0.08, 0x4f514e)
    w.ledge(0x524c46, u, sill - (grocery ? 2 : 0.97), pitch, 0.17, 1.18, 0.46)
    if (i === (grocery ? 0 : 1) || i === n - 2) doorway(w, u, foot, 0.25)
  }
  const terrace = grocery ? 1.5 * pitch : 11.5 * pitch
  const floor = top - (grocery ? 10.43 : 9.55)
  w.ledge(charcoal, terrace, floor, pitch, 0.23, 1.64, 0.8)
  for (const h of [0.15, 1.09]) w.ledge(charcoal, terrace, floor + h, pitch, 0.07, 0.07, 1.59)
  for (let k = 0; k <= 15; k++)
    w.ledge(charcoal, terrace + (k / 15 - 0.5) * pitch, floor + 0.63, 0.05, 0.96, 0.05, 1.59)
  if (grocery) {
    const u = w.len - 3.3
    w.ledge(0x235949, u, y + 4.68, 4.04, 1.27, 0.28, 0.5)
    sign(w, 'whole', u, y + 4.18, 3.75, 1.02, 0.67)
    palm(w, 0.67, 2.14, 10.3)
  } else {
    w.ledge(0x686460, 18.9, top + 0.15, 38.2, 0.36, 3.1, 1.01)
    const entrance = w.len - 1.5 * pitch
    w.ledge(charcoal, entrance, y + 3.55, 5.65, 0.19, 1.77, 0.84)
    sign(w, 'avalon', entrance, y + 3.36, 5.35, 0.62, 1.76)
    sign(w, 'poke', 12.8, y + 4.02, 4.23, 0.62, 0.28)
    for (const u of [w.len - 4.13, w.len - 9.21]) palm(w, u, 2.32, 10.22)
  }
  // Return elevations at the three side streets.
  for (const i of [1, grocery ? 3 : 11]) {
    const wall = new Wall(b, ...p[i], ...p[(i + 1) % p.length])
    const count = Math.floor(wall.len / 4.5)
    for (let k = 0; k < count; k++) {
      const u = (wall.len * (k + 0.5)) / count
      if (k % 3 === 1) wall.ledge(0x8c776b, u, top - 5.8, 3, 11.6, 0.38, 0.17)
      for (let r = 0; r < 3; r++)
        glazing(wall, u - 1, top - 3.72 - r * 3.04, 2, 1.85, 2, k % 3 === 1 ? 0.42 : 0.09)
      if (grocery) glazing(wall, u - 1.9, y + 0.8, 3.8, 3.5, 3)
    }
  }
}
function restaurant(b: Batch, p: Point[], y: number) {
  shell(b, p, y - 1, y + 5.51, 0x745346)
  for (const i of [0, 1, 9]) {
    const w = new Wall(b, ...p[i], ...p[(i + 1) % p.length])
    w.ledge(0x433d3b, w.len / 2, y + 4.51, w.len + 0.14, 2.04, 0.33, 0.15)
    w.ledge(0xc8c6b9, w.len / 2, y + 3.47, w.len + 0.92, 0.22, 1.24, 0.53)
    const n = Math.floor(w.len / 3.2)
    for (let j = 0; j < n; j++) {
      const pitch = w.len / n
      glazing(w, pitch * j + 0.22, y + 0.21, pitch - 0.44, 2.81, 3)
    }
    if (i === 0) {
      doorway(w, w.len * 0.39, y, 0.24)
      sign(w, 'restaurant', 6.2, y + 3.89, 6.3, 1.05, 0.35)
      w.ledge(0xe9b337, w.len - 0.25, y + 4.35, 0.55, 1.68, 0.55, 0.33)
    }
  }
  const w = new Wall(b, ...oceanPoint([-131, 14]), ...oceanPoint([-163, 14]))
  for (const u of [4, 13, 26]) {
    palm(w, u, 0.12, 8.84 + (u % 3))
    for (let k = -2; k <= 2; k++) lowPlant(w, u + k * 0.89, 0.1, 0.84)
  }
}

function branchLibrary(b: Batch, p: Point[], y: number) {
  // The broad roof projects beyond the set-back public entrance.
  const w = new Wall(b, ...p[3], ...p[4])
  shell(b, p, y - 1.2, y + 4.41, 0xb39a88)
  const mid = w.len / 2
  w.ledge(0xf0eee5, mid, y + 6.45, w.len + 0.5, 0.38, 12.53, -4.46)
  w.ledge(0x878884, mid, y + 6.68, w.len + 0.58, 0.09, 12.61, -4.46)
  for (const u of [1, 10.9, 18.65, 24.3, 34.98]) w.ledge(0xb0aba3, u, y + 3, 0.3, 6.7, 0.3, 0.19)
  w.ledge(0x876960, 6.37, y + 2.7, 12.76, 6.5, 0.97, 0.35)
  for (let i = 0; i < 9; i++) w.ledge(0xd6cbaf, 6.4, y + 4.69 + i * 0.17, 13.01, 0.09, 1.48, 0.74)
  glazing(w, 0.18, y + 0.41, 7.22, 3.18, 5, 1.01, cream, 0x395650)
  glazing(w, 13.14, y - 0.22, 3.01, 3.58, 3, 0.11, 0x879795)
  doorway(w, 14.63, y + 0.1, 0.28)
  w.ledge(0x60676b, 14.57, y + 3.62, 3.23, 0.56, 1.05, 0.48)
  w.ledge(0x78604d, 17.67, y + 0.44, 2.9, 1.25, 1.16, 0.6)
  glazing(w, 16.36, y + 1.05, 2.65, 1.71, 3, 1.07, cream, 0x233637)
  for (const h of [1.01, 2.86]) w.ledge(cream, 17.69, y + h, 3.12, 0.12, 1.48, 0.71)
  b.post(0xfbf7e6, ...w.pt(14.61, y + 6.21, 0.91), 0.06, 1.07)
  glazing(w, 25.54, y + 0.27, 8.84, 2.18, 6, 0.11, cream)
  sign(w, 'branch', 21.48, y + 2.97, 5.19, 0.49, 0.42)
  for (const u of [24.97, 33.4]) palm(w, u, 2.45, 10.5)
  for (let k = 0; k < 6; k++) lowPlant(w, 7.5 + k * 0.94, 1.72, 0.75)
}

function plymouthShops(b: Batch, p: Point[], y: number, yard: boolean) {
  shell(b, p, y - 1, y + (yard ? 3.73 : 5.46), yard ? 0xbbbeb0 : 0xeae4d9)
  const w = new Wall(b, ...p[yard ? 3 : 2], ...p[yard ? 0 : 3])
  const mid = w.len / 2
  if (yard) {
    w.ledge(0x636760, mid, y + 3.72, w.len + 0.48, 0.22, 0.84, 0.35)
    w.face('flat', 0x949486, 1.6, y + 0.21, w.len - 3.2, 2.52, 0.08)
    for (const u of [1.08, w.len - 1.08]) glazing(w, u - 0.58, y + 2.32, 1.16, 0.52, 2)
    const fence = new Wall(b, ...oceanPoint([-194, 12.5]), ...oceanPoint([-211, 12.5]))
    for (let i = 0; i <= 8; i++) {
      const u = (fence.len * i) / 8
      const [x, , z] = fence.pt(u, 0)
      const base = b.at(x, z)
      fence.ledge(0x787674, u, base + 1.12, 0.086, 2.31, 0.086)
      if (i === 8) continue
      const width = fence.len / 8
      for (const h of [0.16, 2.18]) fence.ledge(0x787674, u + width / 2, base + h, width, 0.068, 0.075)
      // Thin diagonal mesh leaves the yard visible through the gates.
      for (const dir of [-1, 1]) {
        for (let k = -5; k <= 5; k++) {
          const t = k / 6
          const left = Math.max(t, 0),
            right = Math.min(1, 1 + t)
          const node = (f: number) => fence.pt(u + width * f, base + 1.17 + dir * (f - t - 0.5) * 2.02)
          b.rod(0x8f8880, node(left), node(right), 0.012)
        }
      }
    }
    return
  }
  b.triangle('flat', 0xe7e0d2, w.pt(0, y + 5.44), w.pt(w.len, y + 5.44), w.pt(mid, y + 7.22))
  w.ledge(0xf2ede1, mid, y + 7.04, 2.43, 0.55, 0.44)
  w.ledge(0x706054, mid, y + 4.73, w.len, 0.12, 0.41, 0.16)
  w.ledge(charcoal, mid, y + 1.77, 4.15, 3.75, 0.12, 0.06)
  for (let j = 0; j < 15; j++) w.ledge(0x45403e, mid, y + 0.12 + j * 0.23, 3.92, 0.19, 0.08, 0.14)
  glazing(w, w.len - 2.13, y + 0.04, 1.12, 2.47, 1)
  sign(w, 'auto', mid, y + 3.87, 6.22, 0.63, 0.18)
  sign(w, 'smog', mid, y + 5.49, 4.46, 0.82, 0.13)
}

export function brightonGround(g: CanvasRenderingContext2D) {
  g.save()
  g.transform(a, b, -b, a, ...origin)
  g.beginPath()
  g.moveTo(-169, 13)
  g.lineTo(-132, 13)
  g.lineTo(-124, 43)
  g.lineTo(-103, 41)
  g.lineTo(-96, 52)
  g.lineTo(-157, 56)
  g.closePath()
  g.fillStyle = '#726f6d'
  g.fill()
  g.save()
  g.clip()
  g.strokeStyle = '#d6d3c5'
  g.lineWidth = 0.13
  for (let i = 0; i < 13; i++) {
    const u = -168 + i * 2.88
    for (const v of [15, 28, 34, 47]) {
      g.beginPath()
      g.moveTo(u, v)
      g.lineTo(u + 0.85, v + 5.1)
      g.stroke()
    }
  }
  g.restore()
  g.fillStyle = '#79764b'
  for (const u of [-157, -144, -135]) g.fillRect(u - 2.6, 13.3, 5.2, 1.6)
  g.fillStyle = '#978876'
  g.fillRect(-210, 12.6, 15, 12.4)
  g.restore()
}

// Front edge, approximate parapet height and base finish for the next blocks.
// Keep separate entrances even where two shops share a surveyed footprint.
const westFronts: Record<string, [number, number, number]> = {
  '0021599': [2, 5.81, 0xefdaca],
  '0114780': [0, 4.03, 0xc8b29e],
  '0056199': [2, 4.23, 0xc8b9a2],
  '0070510': [1, 9.88, 0xc4b3a1],
  '0005649': [0, 5.62, 0xecdecd],
  '0070587': [7, 5.25, 0xeee6dc],
  '0005409': [0, 5.22, 0xddae99],
  '0005924': [2, 7.43, 0xf0ede5],
  '0029670': [2, 5.83, 0x2687a3],
}
function westShops(b: Batch, { p, id }: Building, y: number) {
  const [edge, h, color] = westFronts[id]
  const w = new Wall(b, ...p[edge], ...p[(edge + 1) % p.length])
  const l = w.len,
    mid = l / 2
  shell(b, p, y - 2, y + h, color)
  w.ledge(cream, mid, y + h, l + 0.07, 0.16, 0.43)
  function store(left: number, right: number, tone: number, door: number) {
    const width = right - left
    const center = (right + left) / 2
    const [x, , z] = w.pt(center, 0)
    const base = b.at(x, z)
    glazing(w, left + 0.16, base + 0.34, width - 0.32, 2.36, 4, 0.07, cream)
    w.ledge(tone, center, base + 0.13, width - 0.28, 0.55, 0.23, 0.1)
    glazing(w, door - 0.84, base - 0.1, 1.68, 2.6, 2, 0.28)
    doorway(w, door, base, 0.39)
    w.ledge(tone, center, base + 3.11, width - 0.04, 0.94, 0.58, 0.27)
    w.ledge(charcoal, center, base + 2.68, width, 0.085, 0.86, 0.36)
    return base
  }
  if (id === '0021599') {
    glazing(w, 0.26, y + 0.55, l * 0.67, 2.14, 4, 0.13, cream)
    glazing(w, 0.33, y - 0.21, 1.39, 2.87, 2, 0.22, cream)
    for (let i = 0; i < 14; i++) w.ledge(0xb6a095, l * 0.85, y + 0.22 + i * 0.17, l * 0.27, 0.035, 0.05, 0.08)
    sign(w, 'plumbing', mid, y + 2.8, l - 0.22, 0.78, 0.17)
    glazing(w, 0.16, y + 3.71, l - 0.32, 1.01, 16, 0.13, cream)
    w.ledge(cream, mid, y + 5.06, l, 0.26, 0.92, 0.36)
    for (let i = 1; i < 19; i++) w.ledge(cream, (l * i) / 19, y + 4.87, 0.18, 0.23, 0.56, 0.27)
    w.ledge(color, mid, y + h, 4.5, 0.82, 0.46)
  } else if (id === '0114780') {
    const base = store(0, l, 0xc1554a, l - 1.39)
    sign(w, 'nails', mid, base + 2.67, l - 0.08, 1.04, 0.58)
    for (const u of [0.91, 2.17]) {
      w.ledge(0xd5bc94, u, base + 0.31, 0.91, 0.66, 0.73, 1.25)
      lowPlant(w, u, 1.25, 0.9)
    }
  } else if (id === '0056199') {
    store(0, l * 0.54, 0x714457, l * 0.41)
    store(l * 0.54, l, 0xe8ded3, l * 0.67)
  } else if (id === '0070510') {
    const base = store(0, l, 0xb43133, l * 0.32)
    for (let j = 0; j < 2; j++) {
      const sill = base + 3.66 + j * 3.02
      const bay = [
        [0.12, 0.02],
        [1.34, 0.76],
        [l - 1.34, 0.76],
        [l - 0.12, 0.02],
      ]
      for (let k = 0; k < 3; k++) {
        const end = (i: number): Point => {
          const [x, , z] = w.pt(bay[i][0], 0, bay[i][1])
          return [x, z]
        }
        const panel = new Wall(b, ...end(k), ...end(k + 1))
        panel.ledge(0xb19781, panel.len / 2, sill + 1.5, panel.len, 3.04, 0.16)
        glazing(panel, 0.17, sill + 0.47, panel.len - 0.34, 1.77, 1, 0.14, cream)
        panel.ledge(cream, panel.len / 2, sill, panel.len, 0.12, 0.25)
      }
    }
    w.ledge(cream, mid, y + h, l + 0.18, 0.24, 1.02, 0.4)
  } else if (id === '0005649') {
    // Shallow tiled arcade. Recess the glass behind the arch trim.
    for (let i = 0; i < 3; i++) {
      const span = l / 3,
        center = span * (i + 0.5)
      glazing(w, i * span + 0.26, y - 0.23, span - 0.52, 3.1, 4, 0.07)
      const arc = (j: number) =>
        w.pt(
          center - (span / 2 - 0.23) * Math.cos((j * Math.PI) / 16),
          y + 2.83 + 1.25 * Math.sin((j * Math.PI) / 16),
          0.16,
        )
      for (let j = 0; j < 16; j++) {
        b.triangle('flat', glass, w.pt(center, y + 2.83, 0.16), arc(j + 1), arc(j))
        b.rod(0xc4ac95, arc(j), arc(j + 1), 0.07)
      }
    }
    doorway(w, mid, y, 0.24)
    const step = l / 3
    w.ledge(0x985838, step / 2, y + h, step, 0.23, 0.64, 0.25)
    w.ledge(color, 2 * step, y + h + 0.37, 2 * step, 0.92, 0.51, 0.16)
    w.ledge(0x985838, 2 * step, y + h + 0.92, 2 * step, 0.23, 0.64, 0.25)
    for (const u of [step, l - 0.24]) w.ledge(cream, u, y + h + 0.36, 0.45, 1.85, 0.72, 0.32)
  } else if (id === '0070587') {
    glazing(w, 1.28, y - 0.14, l - 2.56, 3.09, 3, 0.12)
    for (const u of [0.61, l - 0.61]) glazing(w, u - 0.43, y - 0.14, 0.86, 2.82, 1)
    w.ledge(0x7c4141, mid, y + h, l + 0.13, 0.14, 0.66, 0.26)
    b.triangle('flat', color, w.pt(0.83, y + h, 0), w.pt(l - 0.83, y + h, 0), w.pt(mid, y + h + 0.94, 0))
    for (const u of [0.83, l - 0.83]) b.rod(0x7c4141, w.pt(u, y + h, 0), w.pt(mid, y + h + 0.94, 0), 0.1)
  } else if (id === '0005409') {
    const colors = [0x37855f, 0x9e4a44, 0x563a36, 0x627892, 0xb33733]
    const ends = [0, 0.31, 0.48, 0.69, 0.84, 1]
    for (const [i, tone] of colors.entries()) {
      const lo = l * ends[i],
        hi = l * ends[i + 1]
      const base = store(lo, hi, tone, (lo + hi) / 2)
      if (i === 2) sign(w, 'hair', (lo + hi) / 2, base + 2.87, hi - lo - 0.24, 0.56, 0.58)
    }
    w.ledge(0x705751, mid, y + h - 0.14, l, 0.56, 1.31, 0.43)
  } else if (id === '0005924') {
    w.ledge(cream, 0.48, y + 4.62, 0.41, 9.62, 0.81, 0.37)
    for (const u of [2.19, 10.91, 14.36, 17.74]) glazing(w, u - 1.15, y + 0.48, 2.3, 2.37, 2)
    w.ledge(0xc58664, 6.44, y + 1.59, 4.3, 3.95, 0.45, 0.2)
    for (let i = 0; i < 17; i++) w.ledge(0xafb2b1, 6.44, y - 0.21 + i * 0.203, 3.78, 0.19, 0.11, 0.51)
  } else if (id === '0029670') {
    glazing(w, 1.45, y + 0.34, l - 2.24, 2.36, 4, 0.08, 0xa8bcb7)
    glazing(w, 1.45, y + 3.29, l - 2.24, 1.98, 4, 0.08, 0xa8bcb7)
    doorway(w, 2.36, y, 0.26)
    for (const u of [1.38, l - 0.72]) w.ledge(0x236b7d, u, y + 2.82, 0.13, 5.99, 0.21, 0.1)
  }
}

// Ocean Avenue at Lakeside. Use the actual surveyed shed and hall outlines.
// Small rear structures are screened by the fence. Leave their openings
// unspecified until there is an independent sightline.
const utilityYard = new Set(['0011067', '0031565', '0174113', '0174207', '0176003', '0101447'])
function utilityBuildings(b: Batch, item: Building, walker: Walker, colliders?: Collision[]) {
  const { id, p } = item
  const hall = id === '0011067',
    shed = id === '0031565'
  const edge = hall ? 2 : shed ? 1 : 0
  const y = b.at(...p[edge]),
    top = y + item.top - item.base
  const stone = 0xe7e9e7,
    gray = 0x858d8d
  shell(b, p, y - 3, top, hall || shed ? stone : gray)
  colliders?.push(walker.wall(p, y - 3, top))
  if (!hall && !shed) return
  for (const [i, point] of p.entries()) {
    const w = new Wall(b, ...point, ...p[(i + 1) % p.length])
    const mid = w.len / 2
    w.ledge(stone, mid, top - 0.3, w.len + 0.1, 0.58, 0.46)
    w.ledge(0xb8b9b6, mid, top - 0.74, w.len + 0.16, 0.19, 0.61)
    w.face('flat', gray, 0, y - 1.5, w.len, 3.2, 0.03)
    if (hall && (i === 2 || i === 9)) {
      const n = Math.round(w.len / 4)
      for (let j = 0; j < n; j++) {
        const l = w.len / n
        w.face('flat', 0xc6cbcd, j * l + 0.28, y + 4.2, l - 0.56, 5.56, 0.05)
        w.ledge(stone, j * l + 0.14, y + 7, 0.29, 5.8, 0.33)
      }
    } else if (shed && i === 1) {
      w.ledge(stone, mid, y + 2.1, 4.32, 4.36, 0.36)
      w.face('flat', gray, mid - 1.9, y - 0.05, 3.8, 4, 0.2)
      for (let j = 1; j < 24; j++) w.face('flat', 0x666968, mid - 1.9, y + j * 0.16, 3.8, 0.02, 0.23)
    }
  }
  if (!shed) return
  const fence = new Wall(b, ...p[1], -6455.65, 5880.01)
  for (let j = 0; j <= 8; j++) {
    const u = (fence.len * j) / 8
    const [x, , z] = fence.pt(u, 0)
    const h = b.at(x, z)
    fence.ledge(0x635c57, u, h + 1.25, 0.12, 2.7, 0.13)
    if (j === 8) break
    const span = fence.len / 8
    for (let i = 0; i < 18; i++)
      fence.ledge(0x503c3b, u + ((i + 0.5) * span) / 18, h + 1.17, span / 23, 2.57, 0.07)
    if (j === 1 || j === 3 || j === 6) fence.ledge(stone, u + span / 2, h + 1.64, 0.51, 0.31, 0.04, 0.07)
    colliders?.push(walker.box(...fence.pt(u + span / 2, h + 1.18), span, 2.65, 0.11, fence.yaw))
  }
}

function lakesideMedical(b: Batch, p: Point[], y: number) {
  const h = 12.49,
    stone = 0xd5d0c8,
    steel = 0x959da1
  shell(b, p, y - 3, y + h, stone)
  const w = new Wall(b, ...p[14], ...p[15]),
    l = w.len
  const pier = 0.57 * l
  w.face('flat', 0x35414b, 0, y - 1, l, h + 1, 0.06)
  for (const [u, end] of [
    [0.25, pier - 0.79],
    [pier + 0.79, l - 0.25],
  ]) {
    const width = end - u,
      n = Math.round(width / 0.96)
    for (let row = 0; row < 3; row++) {
      const low = y + 3.45 + row * 3
      w.face('flat', 0x546979, u, low, width, 1.73, 0.12)
      w.face('flat', 0x262f3a, u, low + 1.73, width, 1.27, 0.12)
      w.ledge(steel, (u + end) / 2, low, width, 0.055, 0.11, 0.15)
    }
    for (let j = 0; j <= n; j++) w.ledge(steel, u + (width * j) / n, y + 7.96, 0.045, 9.04, 0.14, 0.21)
  }
  w.ledge(stone, pier, y + 7.98, 1.58, 9.13, 0.63, 0.25)
  glazing(w, 0.4, y + 0.07, pier - 1.37, 3.19, 10, 0.18, steel)
  w.face('flat', 0x171d26, pier - 0.78, y - 0.21, 7.31, 3.49, 0.14)
  w.ledge(steel, pier + 2.84, y + 3.35, 7.45, 0.26, 0.62, 0.28)
  w.ledge(stone, pier + 3.67, y + 4.04, 5.37, 1.16, 0.33, 0.39)
  sign(w, 'lakeside', pier + 3.67, y + 3.53, 5.04, 0.55, 0.59)
  sign(w, 'medical', pier + 3.67, y + 4.04, 5.04, 0.55, 0.59)
}

const fronts: Record<string, number> = {
  '0002047': 14,
  '0017243': 4,
  '0042130': 5,
  '0003654': 7,
  '0004151': 5,
  '0000496': 0,
  '0009661': 0,
  '0000685': 0,
  '0005025': 3,
  '0117498': 3,
  '0011140': 2,
  '0004399': 6,
  '0136561': 0,
  '0116944': 0,
  '0010280': 3,
  '0001339': 8,
}
type Collision = ReturnType<Walker['wall']>
export function oceanBuilding(
  b: Batch,
  item: Building,
  walker: Walker,
  owned: T.MeshLambertMaterial[],
  colliders?: Collision[],
) {
  const { p, id } = item
  if (utilityYard.has(id)) {
    utilityBuildings(b, item, walker, colliders)
    return true
  }
  const edge = fronts[id] ?? shops[id]?.[0] ?? westFronts[id]?.[0]
  if (edge === undefined) return false
  labels(b, owned)
  const y = b.at(...p[edge]) + 0.08
  if (id === '0136561') {
    canopy(b, p, y, (...args) => colliders?.push(walker.box(...args)))
    return true
  }
  if (id === '0004399') station(b, p, y, owned)
  else if (id === '0002047') lakesideMedical(b, p, y)
  else if (id === '0010280') hospital(b, p, y)
  else if (id === '0116944') {
    beeps(b, p, y)
    rocketSign(b, walker, colliders)
  } else if (id === '0001339') apartments(b, p, y)
  else if (id === '0017243') leeCorner(b, p, y)
  else if (id === '0042130') dimSum(b, p, y)
  else if (id === '0003654') bayShops(b, p, y)
  else if (id === '0004151') brightonBank(b, p, y)
  else if (id === '0000496' || id === '0000685') oceanApartments(b, p, y, id === '0000496')
  else if (id === '0009661') restaurant(b, p, y)
  else if (id === '0005025') branchLibrary(b, p, y)
  else if (id === '0117498' || id === '0011140') plymouthShops(b, p, y, id === '0117498')
  else if (westFronts[id]) westShops(b, item, y)
  else retail(b, item, y)
  colliders?.push(walker.wall(p, y - 3, y + (westFronts[id]?.[1] ?? Math.max(4, item.top - item.base))))
  return true
}
