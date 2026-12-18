import {
  Batch,
  Wall,
  clamp,
  random,
  white,
  type Point,
  type V,
  type Building,
  type Elevation,
} from './geometry'
import { rectangle } from './skylineSite'
import { artwork, lettering, path, top } from './waterfrontGeometry'

// Clockwise outlines from tools/pier70.py. Sloping ground, sill heights,
// steel sections and colours approximate the exterior of each structure.
export type Yard = Record<
  | 'loft'
  | 'buildingTwo'
  | 'machine'
  | 'machineWing'
  | 'annex'
  | 'station'
  | 'stack'
  | 'maxwell'
  | 'shed'
  | 'slip'
  | 'beach'
  | 'northCrane'
  | 'southCrane'
  | 'shore',
  Point[]
>

const iron = 0x473d36,
  rust = 0x884c34,
  red = 0xb73b26,
  slate = 0x46515a,
  cream = 0xc5bca6,
  pale = 0xddd4c3

export function coveWater(shore: Point[]) {
  const bay = new Path2D()
  bay.moveTo(...shore[0])
  for (const a of shore.slice(1)) bay.lineTo(...a)
  bay.lineTo(shore[0][0], shore[shore.length - 1][1])
  bay.closePath()
  return bay
}

// Survey elevations antedate the beach. Use the mapped tide line and
// ramp toe for the same 5 m samples used by collision and aerial rendering.
function gradeCove(t: Elevation, shore: Point[]) {
  const [west, north, cols, , step] = t.info
  const bay = coveWater(shore)
  const test = document.createElement('canvas').getContext('2d')!
  for (let z = 3385; z <= 3510; z += step)
    for (let x = 1400; x <= 1490; x += step) {
      const i = (x - west) / step + ((z - north) / step) * cols
      let distance = Infinity
      for (let j = 1; j < shore.length; j++) {
        const [u, v] = shore[j - 1],
          [a, b] = shore[j]
        const dx = a - u,
          dz = b - v
        const along = clamp(((x - u) * dx + (z - v) * dz) / (dx * dx + dz * dz), 0, 1)
        distance = Math.min(distance, Math.hypot(x - u - dx * along, z - v - dz * along))
      }
      const slope = z < 3450 ? 0.115 : 0.19
      if (test.isPointInPath(bay, x, z)) t.values[i] = -Math.min(1.4, distance * slope)
      else {
        const mix = clamp((33 - distance) / 12, 0, 1)
        t.values[i] += (Math.min(3.6, distance * slope) - t.values[i]) * mix
      }
    }
}

// The old DEM samples demolished roofs and excavations on the regraded
// blocks. Blend to the new 22nd Street apron, keeping Irish Hill and the bay.
export function gradeShipyard(t: Elevation, shore: Point[]) {
  gradeCove(t, shore)
  const [west, north, cols, , step] = t.info
  for (let z = 3750; z <= 4360; z += step)
    for (let x = 1470; x <= 1740; x += step) {
      const i = (x - west) / step + ((z - north) / step) * cols
      const blend = clamp(Math.min(x - 1470, 1740 - x, z - 3750, 4360 - z) / 38, 0, 1)
      if (t.values[i] <= 0) continue
      const h = 4.05 + clamp((z - 3880) / 112, 0, 1) * 2.45 - clamp((x - 1645) / 95, 0, 1) * 1.8
      t.values[i] += (h - t.values[i]) * blend
    }
}

// Interpret the marked slipway as paving, with crib blocks to either side.
function slipway(g: CanvasRenderingContext2D) {
  for (const [i, color] of ['#dca632', '#52829a', '#c68d29'].entries()) {
    const u = 7 + i * 6.1
    const z = -76 + i * 9
    g.beginPath()
    g.moveTo(u, -5)
    g.bezierCurveTo(u - 3, -13, u - 2.8, -21, u - 2.8, z)
    g.quadraticCurveTo(u - 2.8, z - 15, u, z - 23)
    g.quadraticCurveTo(u + 2.8, z - 15, u + 2.8, z)
    g.bezierCurveTo(u + 2.8, -21, u + 3, -13, u, -5)
    g.strokeStyle = color
    g.lineWidth = 0.29
    g.stroke()
  }
}

// Show the unfinished alignments as graded strips with marker stakes.
// They have no lane paint or names on the street map.
function workSites(g: CanvasRenderingContext2D, works: Point[][]) {
  g.save()
  for (const p of works) {
    path(g, p)
    g.lineWidth = 10
    g.strokeStyle = '#988974'
    g.stroke()
    g.lineWidth = 8.6
    g.strokeStyle = '#b6a791'
    g.stroke()
    g.setLineDash([1, 2.4])
    g.lineWidth = 6.3
    g.strokeStyle = '#b0a18c'
    g.stroke()
    g.setLineDash([])
  }
  g.restore()
}
export function markers(b: Batch, works: Point[][]) {
  for (const p of works)
    for (let j = 1; j < p.length; j++) {
      const w = new Wall(b, ...p[j - 1], ...p[j])
      for (let u = 6; u < w.len - 6; u += 10)
        for (const v of [-4.8, 4.8]) {
          const [x, , z] = w.pt(u, 0, v)
          const h = b.at(x, z)
          b.post(0xb65822, x, h - 0.1, z, 0.82, 0.17)
          b.post(cream, x, h + 0.72, z, 0.17, 0.18)
        }
    }
}

export function yardPaving(g: CanvasRenderingContext2D, d: Yard, works: Point[][], x: number, z: number) {
  if (x < 1250 || x > 1750 || z < 3250 || z > 4250) return
  g.save()
  if (z < 3750) {
    path(g, d.beach)
    g.fillStyle = '#d9bd91'
    g.fill()
    path(g, d.slip)
    g.fillStyle = '#a99e8b'
    g.fill()
    g.clip()
    const [a, b] = d.slip
    g.translate(...a)
    g.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]))
    g.fillStyle = '#8d8476'
    for (let v = 0; v < 144; v += 4) g.fillRect(-5, -v, 44, 0.15)
    g.fillStyle = '#615548'
    for (const u of [1, 2.4, 12, 14, 24.5, 26]) g.fillRect(u, -143, 0.22, 146)
    g.fillStyle = '#d4ae58'
    slipway(g)
  } else {
    // Concrete apron and panel joints behind the retained frame.
    g.translate(...d.loft[1])
    g.rotate(0.074)
    g.fillStyle = '#b8b1a5'
    g.fillRect(-10, -79, 101, 111)
    g.fillStyle = '#9c958a'
    for (let u = -9; u < 94; u += 3.15) g.fillRect(u, -79, 0.085, 111)
    for (let v = -78; v < 32; v += 3.15) g.fillRect(-10, v, 101, 0.085)
    g.fillStyle = '#978b76'
    g.fillRect(-43, 36, 128, 54)
    g.fillRect(104, -66, 66, 74)
    g.fillRect(104, 30, 65, 100)
    g.fillStyle = '#c1b6a3'
    g.fillRect(-67, 136, 140, 161)
  }
  g.restore()
  if (z >= 3750) workSites(g, works)
}

function steel(b: Batch, a: V, c: V, d = 0.22, color = iron) {
  b.rod(color, a, c, d, 'matte', 'box')
}

function glazing(b: Batch) {
  const r = random(1922)
  return artwork(b, 'sash', 384, 256, (g) => {
    g.fillStyle = '#252c2e'
    g.fillRect(0, 0, 384, 256)
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 6; j++) {
        const v = 28 + Math.floor(36 * r()) + j * 7
        g.fillStyle = 'rgb(' + v + ',' + (v + 15) + ',' + (v + 21) + ')'
        g.fillRect(i * 48 + 2, j * 42.6 + 2, 45, 40)
        g.fillStyle = 'rgba(209,221,216,.36)'
        g.fillRect(i * 48 + 2, j * 42.6 + 2, 45, 1)
      }
    g.fillStyle = '#303536'
    g.fillRect(189, 0, 6, 256)
    g.fillRect(0, 125, 384, 6)
  })
}
function cladding(b: Batch) {
  const r = random(70)
  return artwork(b, 'oxide', 512, 512, (g) => {
    for (let i = 0; i < 64; i++) {
      const v = Math.floor(r() * 35)
      const tone = g.createLinearGradient(0, 0, 0, 512)
      tone.addColorStop(0, 'rgb(' + (105 + v) + ',' + (63 + v) + ',' + (41 + v) + ')')
      tone.addColorStop(0.22 + r() * 0.62, 'rgb(' + (118 + v) + ',' + (84 + v) + ',' + (64 + v) + ')')
      tone.addColorStop(1, 'rgb(' + (86 + v) + ',' + (51 + v) + ',' + (36 + v) + ')')
      g.fillStyle = tone
      g.fillRect(i * 8, 0, 8, 512)
      g.fillStyle = 'rgba(38,18,5,.38)'
      g.fillRect(i * 8, 0, 2, 512)
      g.fillStyle = 'rgba(255,240,200,.24)'
      g.fillRect(i * 8 + 2, 0, 1, 512)
      for (let j = 0; j < 6; j++) g.fillRect(i * 8 + 2, 22 + j * 89, 2, 2)
    }
  })
}

function register(lots: Building[], key: string, p: Point[], base: number, height: number) {
  lots.push({ id: 'central-yard-' + key, p, base, top: height })
}

// Building 12. Five bands of glazed monitors, the central one double-width.
// The ridge and the glass run all the way across the former mold loft.
export function moldLoft(b: Batch, lots: Building[], d: Yard) {
  const p = d.loft
  const sash = glazing(b),
    panel = cladding(b)
  const title = lettering(b, 'loft-name', 'BLDG 12', '#fff0ca', '#a7311e')
  const street = 6.5,
    roof = 21.4
  register(lots, 'loft', p, street, 24.66)
  top(b, p, roof, 0x807b73)
  p.forEach((a, i) => {
    const w = new Wall(b, ...a, ...p[(i + 1) % p.length])
    const n = Math.round(w.len / 6.25),
      dx = w.len / n
    for (let j = 0; j < n; j++) {
      const u = dx * j
      w.face(panel, white, u, street - 2, dx, roof - street + 2)
      for (const [y, h] of [
        [6.85, 4.6],
        [12.6, 2.15],
        [16.6, 3.63],
      ]) {
        w.face(sash, y < 10 ? 0xb7b2a1 : white, u + 0.22, y, dx - 0.44, h, 0.08)
        w.ledge(iron, u + dx / 2, y, dx, 0.13, 0.19, 0.13)
      }
      w.ledge(iron, u, 13.78, 0.29, 15.6, 0.39, 0.14)
      w.ledge(0x93604a, u, 13.78, 0.4, 15.6, 0.08, 0.35)
    }
    w.ledge(iron, w.len / 2, roof, w.len + 0.23, 0.34, 0.82)
    w.ledge(rust, w.len / 2, 11.92, w.len, 0.31, 0.77, 0.28)
    // Projecting red portals face 22nd, Maryland and Louisiana.
    if (i < 3) {
      const u = w.len / 2
      for (const s of [-1, 1]) w.ledge(red, u + s * 4.25, 9.16, 0.52, 5.58, 1.8, 0.95)
      w.ledge(red, u, 12.37, 9, 1.68, 1.9, 0.94)
      w.face(title, white, u - 3.5, 11.74, 7, 1.32, 1.93)
      for (let j = -2; j <= 2; j++) w.ledge(iron, u + j * 1.1, 8.37, 0.11, 3.78, 0.1, 0.2)
    }
  })
  const front = new Wall(b, ...p[1], ...p[2])
  const width = front.len
  for (const [v, depth] of [
    [-7, 6],
    [-20, 6],
    [-37, 12],
    [-54, 6],
    [-67, 6],
  ]) {
    const y = roof + 1.14
    front.ledge(slate, width / 2, y, width, 2.28, depth, v)
    for (const side of [-1, 1]) {
      const wall = new Wall(b, ...(side === 1 ? p[1] : p[2]), ...(side === 1 ? p[2] : p[1]))
      for (let i = 0; i < 16; i++)
        wall.face(
          sash,
          0xbac4c8,
          (i * width) / 16 + 0.07,
          roof + 0.26,
          width / 16 - 0.14,
          1.7,
          side * v + depth / 2 + 0.04,
        )
    }
    for (const s of [-1, 1]) {
      const u = s < 0 ? 0 : width
      const a = front.pt(u, roof + 2.28, v - depth / 2 - 0.18),
        c = front.pt(u, roof + 2.28, v + depth / 2 + 0.18)
      const m = front.pt(width / 2, 24.66, v - depth / 2 - 0.18),
        n = front.pt(width / 2, 24.66, v + depth / 2 + 0.18)
      if (s < 0) b.quad('flat', 0xaca79c, a, c, n, m)
      else b.quad('flat', 0x958e80, c, a, m, n)
      for (const dz of [-depth / 2, depth / 2])
        b.triangle(
          'flat',
          slate,
          front.pt(u, roof + 2.28, v + dz),
          front.pt(width / 2, roof + 2.28, v + dz),
          front.pt(width / 2, 24.66, v + dz),
        )
    }
  }
}

// The envelope of Building 15 is gone. Only the two rows of supports
// touch the ground. The eight bays bridge the street without closing it.
export function frame(b: Batch, lots: Building[], d: Yard) {
  const w = new Wall(b, ...d.loft[1], ...d.loft[2])
  const near = 1.65,
    far = 24.3,
    pitch = (w.len - 4) / 8
  const low = 18.45,
    high = 22.54
  for (let i = 0; i <= 8; i++) {
    const x = 2 + i * pitch
    const pt = (v: number, y: number) => w.pt(x, y, v)
    for (const v of [near, far]) {
      const [a, , z] = pt(v, 0)
      register(lots, 'post-' + i + '-' + v, rectangle(a, z, 0.84, 0.84, w.yaw), 6.5, low)
      w.ledge(0x888278, x, 6.69, 0.88, 1.35, 0.9, v)
      w.ledge(iron, x, 12.55, 0.36, 12.1, 0.43, v)
      for (const j of [-1, 1]) w.ledge(0x745444, x, 12.55, 0.53, 12.1, 0.08, v + 0.22 * j)
      steel(b, pt(v, low - 2.6), pt(v + (v === near ? 2.9 : -2.9), low), 0.26)
      if (i < 8) w.ledge(iron, x + pitch / 2, low - 0.22, pitch, 0.49, 0.29, v)
      for (const s of [-1, 1])
        if (i + s >= 0 && i + s <= 8) steel(b, pt(v, low - 1.95), w.pt(x + 2.2 * s, low, v), 0.19)
    }
    steel(b, pt(near, low), pt(far, low), 0.31)
    for (let j = 0; j <= 8; j++) {
      const v = near + ((far - near) * j) / 8,
        h = low + (high - low) * (1 - Math.abs(4 - j) / 4)
      if (j > 0 && j < 8) steel(b, pt(v, low), pt(v, h), 0.13)
      if (j === 8) continue
      const next = v + (far - near) / 8,
        hy = low + (high - low) * (1 - Math.abs(3 - j) / 4)
      steel(b, pt(v, h), pt(next, hy), 0.32, 0x714c39)
      if (j > 0 && j < 7) steel(b, pt(v, j % 2 ? low : h), pt(next, j % 2 ? hy : low), 0.14)
      if (i < 8 && j % 2 === 0) steel(b, pt(v, h), w.pt(x + pitch, h, v), 0.22)
    }
  }
}

// Repeated industrial sash and projecting piers. All openings follow the
// mapped perimeter, including the L-shaped courtyard at Sophie Maxwell.
export function shops(b: Batch, lots: Building[], d: Yard) {
  const sash = glazing(b)
  const shells = [
    ['annex', 4.35, 13, 2, 0x914f36],
    ['machine', 4.55, 13.4, 1, 0x974e35],
    ['machineWing', 4.6, 10, 2, 0xa8583a],
    ['buildingTwo', 4.65, 24, 6, 0xc5b6a0],
    ['shed', 4.55, 11.8, 1, 0xdcd6c8],
    ['station', 7.45, 18, 2, 0x854d38],
    ['maxwell', 6.5, 26.8, 8, 0x995037],
  ] as const
  for (const [key, base, height, floors, color] of shells) {
    const p = d[key],
      upper = base + height
    const housing = key === 'maxwell',
      concrete = key === 'buildingTwo'
    register(lots, key, p, base, upper)
    top(b, p, upper, housing ? 0xc5c6c1 : 0x817b72)
    p.forEach((a, i) => {
      const w = new Wall(b, ...a, ...p[(i + 1) % p.length])
      w.face('flat', color, 0, base - 4, w.len, height + 4)
      w.ledge(housing ? iron : cream, w.len / 2, upper, w.len + 0.18, 0.42, 0.49)
      if (w.len < 2.4) return
      const bays = Math.max(1, Math.round(w.len / (housing ? 3.25 : 5.84))),
        step = w.len / bays
      const rise = (height - 1.06) / floors
      for (let j = 0; j < bays; j++) {
        const u = j * step
        if (!housing) w.ledge(concrete ? cream : color, u + 0.02, base + height / 2, 0.55, height, 0.59, 0.1)
        for (let r = 0; r < floors; r++) {
          const y = base + r * rise + Math.min(1.75, rise * 0.28)
          const width = step * (housing ? 0.57 : concrete ? 0.83 : 0.75)
          const h = rise * (housing ? 0.6 : concrete ? 0.66 : 0.65)
          w.face(
            housing ? 'flat' : sash,
            housing ? (r % 3 === 1 ? 0x394b55 : 0x26333a) : white,
            u + (step - width) / 2,
            y,
            width,
            h,
            0.11,
          )
          w.ledge(housing ? iron : cream, u + step / 2, y - 0.08, width + 0.17, 0.15, 0.34, 0.14)
          if (housing) {
            w.ledge(iron, u + step / 2, y + h / 2, 0.09, h, 0.12, 0.19)
            if ((j + 1) % 3 === 0) w.ledge(0x674b3c, u, y + h / 2, 0.095, rise, 0.12, 0.07)
          }
        }
      }
      if (concrete || housing)
        for (let j = 1; j < floors; j++)
          w.ledge(housing ? 0x733d2f : pale, w.len / 2, base + rise * j, w.len, housing ? 0.1 : 0.26, 0.23)
    })
  }
  // The machine shop's long clerestories and the roof plant at Station A.
  const hall = new Wall(b, ...d.machine[0], ...d.machine[4])
  for (const v of [9.5, 29.5]) {
    hall.ledge(slate, 73, 18.84, 139, 1.85, 6, v)
    hall.ledge(0xb8afa1, 73, 19.86, 140, 0.3, 6.65, v)
    for (let j = 0; j < 24; j++) hall.face(sash, white, 4 + j * 5.73, 18.19, 5.48, 1.29, v + 3.05)
  }
  for (let i = 0; i < 6; i++) b.box(0x554e45, 1499 - i * 0.92, 26.35, 4250 + i * 11, 11, 1.9, 6, -0.08)
  const sign = lettering(b, 'port', 'PORT OF SAN FRANCISCO', '#223943')
  const shed = new Wall(b, ...d.shed[2], ...d.shed[3])
  shed.face(sign, white, 6.3, 13.36, 34, 2.54, 0.37)
  b.box(0x606d70, 1604, 34.5, 4218, 8, 2.5, 15, -0.082)
  b.box(0xb6a792, 1569, 30.28, 3891, 9, 3.4, 9, -0.077)
  b.box(slate, 1569, 32.1, 3891, 9.6, 0.37, 9.6, -0.077)
}

// The conserved cranes have no booms. Leave space below the gantries,
// including where the path passes between the legs of the northern crane.
export function craneCove(b: Batch, lots: Building[], d: Yard) {
  for (const key of ['northCrane', 'southCrane'] as const) {
    const p = d[key],
      large = key === 'northCrane'
    const x = p.reduce((s, v) => s + v[0] / 4, 0),
      z = p.reduce((s, v) => s + v[1] / 4, 0)
    const base = b.at(x, z),
      deck = base + (large ? 16.5 : 13.6)
    const c = large ? 0x586364 : 0x49555a
    const point = (i: number, t: number, y: number): V => [x + (p[i][0] - x) * t, y, z + (p[i][1] - z) * t]
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      const [a, v] = p[i],
        ground = b.at(a, v)
      register(lots, key + i, rectangle(a, v, 1.45, 1.45, -0.54), ground, deck)
      b.box(0x8d8471, a, base - 0.32, v, 1.73, 3.1, 1.73, -0.54)
      b.box(iron, a, base + 1.18, v, 1.56, 0.31, 1.52, -0.54)
      for (const t of [1, 0.82]) {
        steel(b, point(i, t, base + 1.28), point(i, t * 0.56, deck), 0.43, c)
      }
      for (let l = 0; l < 5; l++) {
        const t = 1 - l * 0.088,
          y = base + ((deck - base) * l) / 5
        steel(b, point(i, t, y + 1.18), point(i, (t - 0.088) * 0.82, y + (deck - base) * 0.2), 0.18, c)
      }
      steel(b, point(i, 0.56, deck), point(j, 0.56, deck), 0.66, c)
      steel(b, point(i, 0.73, base + 6.4), point(j, 0.56, deck), 0.41, c)
      steel(b, point(j, 0.73, base + 6.4), point(i, 0.56, deck), 0.41, c)
      steel(b, point(i, 0.78, base + 6.4), point(j, 0.78, base + 6.4), 0.37, c)
      steel(b, point(i, 0.82, deck + 1.75), point(j, 0.82, deck + 1.75), 0.08, iron)
      steel(b, point(i, 0.82, deck), point(i, 0.82, deck + 1.75), 0.09, iron)
    }
    b.box(c, x, deck + 0.19, z, large ? 8.4 : 5.55, 0.71, large ? 8.55 : 5.78, -0.54)
    b.post(slate, x, deck + 0.53, z, 1.44, large ? 5.72 : 4.04)
    b.post(iron, x, deck + 1.97, z, 0.36, large ? 6 : 4.36)
  }
  const w = new Wall(b, ...d.slip[0], ...d.slip[1])
  for (let j = 0; j < 22; j++)
    for (const u of [4, 22]) {
      const v = -4 - j * 5.5,
        [x, , z] = w.pt(u, 0, v)
      const h = b.at(x, z)
      if (h < 0.68) continue
      w.ledge(0x6e5942, u, h + 0.08, 1.6, 0.52, 1.09, v)
      w.ledge(0x574331, u, h + 0.43, 1.24, 0.24, 1.22, v)
    }
}

// Tapered exhaust stack beside the surviving Unit 3 structure. Its mapped
// height is relative to the base, not to the powerhouse roof.
export function stack(b: Batch, lots: Building[], d: Yard) {
  const x = 1747.71,
    z = 4325.13,
    y = b.at(x, z),
    h = 91.44
  register(lots, 'stack', d.stack, y, y + h)
  const at = (i: number, v: number, r = 5.24 - (2.23 * v) / h): V => [
    x + Math.cos((i * Math.PI) / 16) * r,
    y + v,
    z + Math.sin((i * Math.PI) / 16) * r,
  ]
  for (let i = 0; i < 32; i++) {
    for (let j = 0; j < 16; j++) {
      const a = (h * j) / 16,
        c = (h * (j + 1)) / 16
      b.quad(
        'flat',
        j === 15 ? 0x756b5b : j % 2 ? 0xc1b399 : 0xb8ab96,
        at(i, a),
        at(i, c),
        at(i + 1, c),
        at(i + 1, a),
      )
    }
    b.quad('flat', 0x666058, at(i, h), at(i, h, 2.5), at(i + 1, h, 2.5), at(i + 1, h))
    b.quad('flat', 0x2f3030, at(i, h, 2.5), at(i, h - 6, 2.5), at(i + 1, h - 6, 2.5), at(i + 1, h, 2.5))
    for (const v of [29, 61, 86]) {
      const r = 6.14 - (2.23 * v) / h
      steel(b, at(i, v, r), at(i + 1, v, r), 0.34, iron)
      steel(b, at(i, v, r), at(i, v + 1, r), 0.08)
      steel(b, at(i, v + 1, r), at(i + 1, v + 1, r), 0.07)
      steel(b, at(i, v, r), at(i, v), 0.21)
    }
  }
  for (const i of [15.6, 16.4]) steel(b, at(i, 5, 5.38), at(i, 89, 3.42), 0.13, iron)
}
