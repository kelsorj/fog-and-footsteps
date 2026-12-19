import type { MeshLambertMaterial } from 'three'
import { Wall, type Batch, type Building, type Point } from './geometry'
import {
  arch,
  bay,
  garage,
  iron,
  ivory,
  panel,
  point,
  railing,
  ridge,
  shell,
  shrub,
  slate,
  volume,
  windowPane,
} from './houseDetails'
import { artwork } from './waterfrontGeometry'
import { fuelPump, priceSign } from './fuelStation'
import { type Scene, canopy, shop, sign } from './irving'
import { recordProfile } from './surveyLevels'

// The two bright roofs on the northeast corner of Irving and 19th are
// separate. Only the narrow service building on the east reaches the ground.
const blue = 0x116b9e
const frost = 0xe6e4db
const tile = 0x99503d

export function irvingCourt(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(-6392.17, 2156.23)
  g.rotate(Math.atan(0.1))
  g.fillStyle = '#989491'
  g.fillRect(-4.9, -20.8, 29.7, 34)
  g.fillRect(24.8, 2, 8.7, 11.2)
  g.fillStyle = '#c7c0b5'
  for (let x = 0; x < 6; x++)
    for (let z = 0; z < 7; z++) g.fillRect(-4.9 + x * 4.95, -20.8 + z * 4.85, 4.91, 4.81)
  g.restore()
}

// The north-east corner of 22nd is open parking up to the side
// projection. Leave room for vehicles entering from either street.
export function pharmacyLot(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(-6665.57, 2137.57)
  g.rotate(Math.atan(0.104))
  g.fillStyle = '#807b77'
  g.fillRect(-16.2, -30.2, 16.2, 32.4)
  g.fillStyle = '#e4ddc7'
  for (let x = -15.5; x < -2; x += 2.62) g.fillRect(x, -30.2, 0.11, 4.94)
  for (let z = -9.8; z < 2; z += 2.66) g.fillRect(-5.9, z, 4.73, 0.11)
  g.fillStyle = '#aeaba0'
  for (let z = -9.8; z < 0; z += 2.66) g.fillRect(-1.81, z + 0.47, 0.23, 1.69)
  g.restore()
}

export function marketTrees(key: string, trees: Point[]): Point[] {
  if (key === '-26_8')
    return trees.concat([
      [-6360.6, 2165.7],
      [-6376.6, 2139.4],
    ])
  if (key === '-27_8')
    return trees.map(([x, z]) => (x === -6670.8 && z === 2136.6 ? [-6676.23, 2122.6] : [x, z]))
  return trees
}

export function irvingAprons(cut: (a: Point, b: Point, r: number) => void) {
  cut([-6394.9, 2140.1], [-6395.3, 2144.3], 1.55)
  cut([-6396.8, 2158.2], [-6397.2, 2162.7], 1.55)
  cut([-6389.5, 2172.72], [-6383.2, 2173.37], 1.45)
  cut([-6373.4, 2174.43], [-6367.1, 2175.08], 1.45)
}

function fillingStation(s: Scene) {
  const { b, w, parts, near } = s
  const soffit = 73.52
  const u = 9.3,
    v = -4.85
  // USGS 2023. The pale roof sits below the rim. Do not carry the
  // overhead collider down to street level between the dispenser islands.
  w.ledge(0xbcbebc, u, 73.76, 16, 0.48, 11.7, v)
  parts.push(volume(w, u, v, 16, 11.7, soffit, 74))
  for (const side of [-1, 1]) {
    const x = u + side * 7.96,
      z = v + side * 5.81
    w.ledge(frost, x, 74.11, 0.17, 1.18, 11.8, v)
    w.ledge(frost, u, 74.11, 15.78, 1.18, 0.17, z)
    parts.push(volume(w, x, v, 0.17, 11.8, soffit, 74.7), volume(w, u, z, 15.78, 0.17, soffit, 74.7))
    w.ledge(blue, x, 73.7, 0.21, 0.33, 11.8, v)
    w.ledge(blue, u, 73.99, 15.67, 0.77, 0.22, z)
    w.ledge(0x143758, u, 74.39, 15.67, 0.095, 0.225, z)
  }
  sign(s, 'Chevron', 1.8, 73.57, 4.3, 0.84, 1.083, '#ffffff')
  for (const x of [5.28, 13.32])
    for (const side of [-1, 1]) {
      const z = v + side * 3.56,
        post = v + side * 1.95
      const y = b.at(...point(w, x, z))
      w.ledge(frost, x, (y + soffit) / 2 - 0.14, 0.48, soffit - y + 0.28, 0.48, post)
      w.ledge(0x817e76, x, y - 0.05, 1.31, 0.44, 2.63, z)
      parts.push(
        volume(w, x, post, 0.48, 0.48, y - 0.28, soffit),
        volume(w, x, z, 1.31, 2.63, y - 0.27, y + 2.1),
      )
      fuelPump(w, x, y, z, near, blue)
      if (near)
        for (const edge of [-1, 1]) {
          w.ledge(0xfff5dc, x + edge * 2.6, soffit, 0.73, 0.06, 0.48, z)
          b.post(frost, ...w.pt(x + edge * 0.46, y, z + side * 1.04), 0.92, 0.13)
        }
    }
  priceSign(w, parts, -2.1, 10.97, 75.05, blue, true)
  const east = new Wall(b, ...point(w, 29.7, 9.32), ...point(w, 29.7, 12.36))
  priceSign(east, parts, 1.52, 0, 74.98, blue, true)
}

function serviceBay({ b, w, parts, p, base }: Scene) {
  shell(b, parts, p, base, 73.4, 0xc5aa94, 0xc5c6bc)
  const side = new Wall(b, ...p[2], ...p[3])
  for (const panel of [w, side]) {
    panel.ledge(0xe4d7c6, panel.len / 2, 73.25, panel.len + 0.1, 0.53, 0.26)
    panel.ledge(0x80382e, panel.len / 2, 72.69, panel.len, 0.13, 0.21)
  }
  windowPane(w, 2.59, 69.89, 4.81, 2.29, 2, 0, 0x847974)
  w.face('flat', 0x45382e, 6.86, 69.01, 1.21, 2.35, 0.03)
  for (const x of [4.5, 9.6, 14.7]) {
    const floor = b.at(...point(side, x, 0))
    garage(side, x, floor, 4.4, 0xb7aba1, true)
  }
  shop(side, 17.43, 69.05, 4.49, 0x685953)
  for (const d of [-8.6, -14.8]) {
    w.ledge(0x969698, 4.12, 73.99, 2.23, 1.18, 2.96, d)
    parts.push(volume(w, 4.12, d, 2.23, 2.96, 73.4, 74.58))
  }
}

// Keep only the depth of the red lattice on the inset and in the landing
// mask. Returns higher than the fence are the crowns along Irving.
export function gardenPlan(lot: Building): Building | undefined {
  const { p } = lot
  if (lot.id !== '0125671' || p.length !== 4 || p[0][0] !== -6354.66 || p[0][1] !== 2201.04) return
  return { ...lot, top: 71.89, p: [[-6354.02, 2194.59], p[1], p[2], [-6369.36, 2193.07]] }
}
function lattice({ b, w, base, p, parts, near, owned }: Scene) {
  const wood = 0x804233
  const n = 7,
    span = w.len / n
  let key
  if (near && typeof document !== 'undefined') {
    key = artwork(b, 'irving-lattice', 256, 256, (g) => {
      g.lineWidth = 7
      g.strokeStyle = '#844838'
      g.beginPath()
      for (let i = -12; i < 24; i++)
        for (const d of [-1, 1]) {
          g.moveTo(i * 22, 0)
          g.lineTo(i * 22 + d * 256, 256)
        }
      g.stroke()
    })
    owned.push(b.materials[key] as MeshLambertMaterial)
  }
  const top = 71.89
  parts.push({ p, base, top })
  for (let i = 0; i <= n; i++) {
    const u = i * span
    w.ledge(wood, u, (top + base) / 2, 0.15, top - base, 0.19, -0.095)
    if (i === n) break
    if (key) w.face(key, 0xffffff, u, 69.49, span, 2.29, -0.09)
    else w.face('flat', 0x674338, u, 69.49, span, 2.29, -0.09)
    shrub(w, u + span / 2, -1.7, 1.55 + (i % 3) * 0.41)
  }
  for (const y of [69.51, 71.39, 71.78]) w.ledge(wood, w.len / 2, y, w.len, 0.21, 0.19, -0.095)
  w.ledge(0x6a392c, w.len / 2, (69.49 + base) / 2, w.len, 69.49 - base, 0.13, -0.1)
}

function gabledHome({ b, p, w, base, parts, near }: Scene) {
  const brown = 0x573d32
  shell(b, parts, p, base, 77.53, frost, 0xb6b3ae)
  ridge(w, 0, w.len, 77.23, 78.1, 2.5, tile, frost, true, 0.28)
  parts.push(volume(w, w.len / 2, -1.22, w.len, 2.57, 77.23, 78.1))
  garage(w, 4.88, 67.97, 3.25, 0x53554e, true)
  arch(w, 2.38, 67.53, 0.53, 2.12, 0.57, 0.05, ivory, 0x362e27)
  const [, front] = bay(
    w,
    [
      [3.05, -0.05],
      [3.05, 0.66],
      [6.77, 0.66],
      [6.77, -0.05],
    ],
    70.84,
    77.27,
    frost,
    parts,
  )
  ridge(front, 0, front.len, 77.26, 78.46, 2.22, tile, frost, false)
  parts.push(volume(front, front.len / 2, -1.1, front.len, 2.22, 77.26, 78.46))
  windowPane(front, 1.86, 71.05, 3.14, 2.51, 3, 0, brown)
  arch(w, 0.99, 74.47, 0.48, 1.75, 0.55, 0.045, brown, slate)
  windowPane(w, 0.99, 72.21, 0.67, 0.99, 2)
  for (const [x, r] of [
    [0.54, 0.41],
    [1.86, 0.74],
    [3.18, 0.41],
  ]) {
    arch(front, x, 74.3, r, 1.86, r, 0.04, brown, slate)
    front.ledge(brown, x, 76.13, r * 2, 0.053, 0.08, 0.062)
  }
  for (const y of [70.98, 74.21]) {
    front.ledge(brown, 1.86, y, 3.64, 0.085, 0.44, 0.21)
    if (near) railing(front, 1.86, y, 3.57, 0.41)
  }
  const south = new Wall(b, ...p[7], ...p[8])
  arch(south, 1.6, 74.35, 0.46, 1.38, 0.55, 0.06, brown, slate)
  windowPane(south, 1.6, 71.53, 0.95, 1.83, 2, 0, brown)
}

function brickHall({ w, p, b, base, parts, near }: Scene) {
  const brick = 0x875049,
    sandstone = 0xe2c597
  const side = new Wall(b, ...p[2], ...p[3])
  shell(b, parts, [p[1], p[2], p[3], p[4]], base, 78.32, brick)
  shell(b, parts, [p[0], p[5], ...p.slice(6)], base, 74.47, brick)
  ridge(w, 0, w.len, 78.32, 81.89, side.len, tile, brick, false, 0.24)
  for (let j = 1; j <= 6; j++)
    parts.push(
      volume(
        w,
        w.len / 2,
        -side.len / 2,
        (w.len * (13 - 2 * j)) / 12,
        side.len,
        78.32,
        78.32 + (3.57 * j) / 6,
      ),
    )
  for (const face of [w, side]) {
    face.ledge(sandstone, face.len / 2, 78.17, face.len + 0.07, 0.3, 0.31, 0.06)
    face.ledge(0x73443c, face.len / 2, 70.29, face.len, 0.3, 0.21, 0.05)
  }
  for (let j = 0; j < 4; j++) {
    const x = 5.8 + j * 3.68
    arch(side, x, 70.55, 1.14, 4.18, 1.16, 0.06, sandstone, 0x394042)
    side.ledge(sandstone, x, 70.49, 2.56, 0.17, 0.26, 0.05)
    if (near) {
      for (let i = -2; i <= 2; i++) side.ledge(0x97877a, x + i * 0.38, 72.66, 0.042, 4.22, 0.06, 0.12)
      for (let i = 1; i <= 7; i++) side.ledge(0x97877a, x, 70.55 + i * 0.56, 2.27, 0.047, 0.06, 0.12)
    }
  }
  for (const x of [2, 3.27, 19.62, 21, 24.8]) side.ledge(brick, x, 73.89, 0.27, 8.35, 0.32, 0.08)
  const mid = w.len / 2
  arch(w, mid, 70.55, 2.66, 5.17, 2.88, 0.08, sandstone, sandstone)
  arch(w, mid, 70.55, 2, 5.1, 2.14, 0.19, 0xd4b78d, 0x393836)
  w.ledge(0x795c48, mid, 73.23, 0.1, 5.3, 0.07, 0.24)
  for (const x of [1.39, w.len - 1.39]) w.ledge(brick, x, 73.7, 0.37, 8.84, 0.34, 0.09)
  for (const x of [3.2, 11.8]) shrub(w, x, 1.75, 3.12)
}

// The painted parapet above 22nd & Irving Market is set back behind a
// produce arcade. The east side of the store runs south along 22nd.
function produceMarket(s: Scene) {
  const { w, p, b, parts, base, near } = s
  const green = 0x204638
  const front = panel(w, 0, w.len, -2.31)
  const east = new Wall(b, ...p[4], ...point(front, 0, 0))
  const wall: Point[] = [point(front, 0, 0), point(front, w.len, 0), p[3], p[4]]
  shell(b, parts, wall, base, 74.64, 0xdfd6c6, 0xd0cfca)
  front.ledge(frost, w.len / 2, 73.37, w.len, 5.04, 0.27, 0.09)
  front.ledge(0x444648, w.len / 2, 75.85, w.len + 0.24, 0.13, 0.45, 0.09)
  parts.push(volume(front, w.len / 2, 0.09, w.len, 0.27, 70.85, 75.91))
  for (const x of [0.04, w.len - 0.04]) front.ledge(0x62544c, x, 73.49, 0.14, 4.86, 0.33, 0.11)
  const board = { ...s, w: front }
  sign(board, '22ᴺᴰ & IRVING • • •', 1.64, 73.38, 14.9, 2.06, 0.241, '#923134')
  sign(board, '• • • MARKET', 5.88, 71.61, 11.23, 1.92, 0.243, '#923134')
  for (const face of [front, east]) {
    const z = face === front ? 2.46 : 1.64
    const floor = face === front ? 67.06 : 67.56
    shop(face, 0.17, floor, face.len - 0.34, green, 0.42, 2.83)
    face.b.quad(
      'flat',
      green,
      face.pt(0, 69.9, z),
      face.pt(face.len, 69.9, z),
      face.pt(face.len, 70.96),
      face.pt(0, 70.96),
    )
    face.ledge(green, face.len / 2, 69.76, face.len, 0.31, 0.08, z)
    face.ledge(ivory, face.len / 2, 69.57, face.len, 0.085, 0.082, z)
    parts.push(volume(face, face.len / 2, z / 2, face.len, z, 69.53, 70.96))
    // Keep the aisle and entry gaps open at both detail levels.
    for (let j = 1; j < face.len - 1; j += 1.53) {
      if (Math.abs(j - face.len * 0.42) < 1.93) continue
      parts.push(volume(face, j, 0.85, 1.48, 1.11, base, 69.48))
      if (!near) continue
      const h = b.at(...point(face, j, 1))
      const wood = 0x7e5a3d
      face.ledge(wood, j, h + 0.35, 1.48, 0.78, 0.64, 0.79)
      for (let i = 0; i < 3; i++) {
        const color = [0xb4462b, 0x758642, 0xc79939, 0x546c36][(Math.floor(j) + i) % 4]
        face.ledge(color, j, h + 0.82 + i * 0.2, 1.31, 0.17, 0.44, 1.08 - 0.24 * i)
        face.ledge(wood, j, h + 0.74 + i * 0.2, 1.47, 0.12, 0.16, 1.31 - 0.24 * i)
      }
    }
  }
  const corner = w.pt(0, 69.9, 0.15)
  b.quad('flat', green, east.pt(east.len, 69.9, 1.64), w.pt(-1.64, 69.9, 0.15), corner, front.pt(0, 70.96))
}

function pharmacy(s: Scene) {
  const { w, p, b, parts, base } = s
  const brick = 0x753f35
  shell(b, parts, p, base, 74.76, brick, 0xd6d5cb)
  const side = new Wall(b, ...p[6], ...p[7])
  const office = new Wall(b, ...p[4], ...p[5])
  shop(w, 0.29, 67.19, w.len - 0.58, 0x3b2d2a, 0.19, 3.17)
  w.ledge(frost, w.len / 2, 72.4, w.len, 1.4, 0.22, 0.15)
  office.ledge(frost, office.len / 2, 73.31, office.len - 0.06, 2.31, 0.22, 0.15)
  sign({ ...s, w: office }, 'Walgreens', 0.28, 72.64, 5.93, 1.36, 0.29, '#883737')
  sign(s, 'Walgreens', 0.14, 71.8, 7.43, 1.14, 0.29, '#9e3a42')
  sign(s, 'PHARMACY', 7.79, 71.84, 6.96, 1.08, 0.29, '#9e3a42')
  const roll = (v: number, h: number) => w.pt(v, 70.08 + 1.11 * Math.sin(h), 1.37 * Math.cos(h))
  for (let i = 0; i < 9; i++) {
    const a = (i * Math.PI) / 18,
      c = ((i + 1) * Math.PI) / 18
    b.quad('flat', 0xc15668, roll(2.72, a), roll(14.89, a), roll(14.89, c), roll(2.72, c))
    for (const u of [2.72, 14.89]) b.triangle('flat', 0x9c3947, roll(u, a), roll(u, c), w.pt(u, 70.08))
  }
  parts.push(volume(w, 8.805, 0.69, 12.17, 1.38, 70.08, 71.19))
  const mid = side.len - 3.87
  side.ledge(0x252432, mid, 74.52, 7.77, 7.56, 0.36, 0.21)
  side.ledge(iron, mid, 70.71, 7.8, 0.16, 0.7, 0.41)
  parts.push(volume(side, mid, 0.21, 7.77, 0.36, 70.74, 78.3))
  for (let j = 0; j < 3; j++) w.ledge(iron, 0.51 + j * 0.38, 76.42, 0.18, 3.46, 7.64, -3.79)
}

function cafe(s: Scene) {
  const { w, b, p, base, parts } = s
  const front = panel(w, 0, w.len, -0.08)
  const rear = panel(w, 0, w.len, -14.18)
  const pink = 0xb24250
  shell(
    b,
    parts,
    [point(front, 0, 0), point(front, w.len, 0), point(rear, w.len, 0), point(rear, 0, 0)],
    base,
    74.72,
    0xe9d2b7,
  )
  shell(b, parts, [point(rear, 0, 0), point(rear, w.len, 0), p[7], p[8]], base, 71.73, 0xc6afa1)
  shop(front, 0.13, 67.34, front.len - 0.26, 0x713932, 0.31, 2.81)
  front.ledge(pink, front.len / 2, 70.01, front.len, 1.03, 0.94, 0.46)
  sign({ ...s, w: front }, '韓 國 美 食 坊', 0.4, 69.59, 6.26, 0.89, 0.95)
  for (const i of [0, 3]) {
    const profile = p
      .slice(i, i + 4)
      .map(([x, z]): Point => [
        (x - p[0][0]) * w.dx + (z - p[0][1]) * w.dz,
        (z - p[0][1]) * w.dx - (x - p[0][0]) * w.dz,
      ])
    const faces = bay(
      w,
      [[profile[0][0], -0.12], ...profile, [profile[3][0], -0.12]],
      70.61,
      74.99,
      0xf1dfc6,
      parts,
    )
    for (const face of faces.slice(1, 4)) {
      face.ledge(0x755143, face.len / 2, 74.95, face.len + 0.05, 0.11, 0.15, 0.03)
      if (face.len > 0.89)
        windowPane(face, face.len / 2, 71.47, face.len - 0.31, 1.99, face.len > 1.75 ? 2 : 1, 0, 0x60443a)
    }
  }
  const blade = new Wall(b, ...point(w, 3.72, 0.31), ...point(w, 3.72, 1.55))
  blade.ledge(0xf6c4c3, blade.len / 2, 73.46, blade.len, 4.42, 0.17)
  parts.push(volume(blade, blade.len / 2, 0, blade.len, 0.17, 71.25, 75.67))
  if (s.near && typeof document !== 'undefined') {
    const lettering = artwork(b, 'irving-cafe-blade', 256, 1024, (g) => {
      g.font = 'bold 145px sans-serif'
      g.textAlign = 'center'
      g.fillStyle = '#342d32'
      for (const [i, ch] of [...'韓國美食坊'].entries()) g.fillText(ch, 128, 163 + 192 * i)
    })
    s.owned.push(b.materials[lettering] as MeshLambertMaterial)
    for (const face of [blade, panel(blade, blade.len, 0, 0)])
      face.face(lettering, 0xffffff, 0, 71.25, blade.len, 4.42, 0.102)
  }
}

function bank(s: Scene) {
  const { p, b, w, parts, base } = s
  const west = new Wall(b, ...p[4], ...p[5])
  shell(b, parts, p, base, 73.39, 0xd9d2c7, 0xa7a4a0)
  w.ledge(frost, w.len / 2, 73.31, w.len + 0.1, 0.22, 0.94, 0.31)
  shop(w, 0.41, 67.82, w.len - 1.28, 0x626264, 0.55, 3.04)
  sign(s, 'BANK OF THE ORIENT', 1.64, 71.26, 14.02, 1.09, 0.07, '#962c2e')
  w.ledge(0x979496, 8.4, 73.85, 3.14, 0.92, 1.94, -5.13)
  parts.push(volume(w, 8.4, -5.13, 3.14, 1.94, 73.39, 74.31))
  west.face('flat', frost, 0, base, west.len, 73.39 - base, 0.03)
  west.ledge(frost, west.len / 2, 70.74, west.len, 0.21, 0.92, 0.44)
  garage(west, 4.12, 67.84, 3.1, 0xb5b9bc, false)
  west.face('flat', iron, 5.98, 67.63, 0.87, 2.46, 0.07)
}

function salon(s: Scene) {
  const { w, b, p, base, parts } = s
  const east = new Wall(b, ...p[6], ...p[7])
  shell(b, parts, p, base, 72.63, 0xe6dfd0, 0xada69d)
  const corner = panel(w, 18.61, w.len, 0)
  shop(w, 0.2, 66.95, 18.17, 0x623f35, 0.63, 3.07)
  canopy(w, 0.16, 69.97, 17.93, 0x90473d)
  for (const face of [corner, east]) {
    const len = face.len
    shop(face, 0.16, 66.94, face === east ? 4.34 : len - 0.32, 0x595247, 0.36, 2.86)
    face.ledge(0xf2daaf, len / 2, 69.95, len + 0.37, 0.73, 1.18, 0.54)
    face.ledge(0x62889a, len / 2, 70.4, len + 0.37, 0.21, 1.21, 0.54)
    parts.push(volume(face, len / 2, 0.54, len + 0.37, 1.2, 69.58, 70.51))
    face.ledge(frost, len / 2, 72.53, len + 0.1, 0.21, 0.23, 0.05)
  }
  for (let i = 0; i < 8; i++) windowPane(w, ((i + 0.5) * w.len) / 8, 70.61, w.len / 8 - 0.3, 1.73, 2)
  sign({ ...s, w: east }, 'Salon De Hong Kong', 0.22, 70.78, 8.17, 1.24, 0.05, '#5a4037')
  sign({ ...s, w: east }, '香港美髮', 0.06, 69.57, 7.47, 0.72, 1.16, '#844236')
  // A steel frame above the side wall. Leave changing advertisements out.
  const mid = 4.93
  east.ledge(0x38373c, mid, 76.04, 8.39, 3.72, 0.28, -0.84)
  parts.push(volume(east, mid, -0.84, 8.39, 0.28, 74.18, 77.9))
  east.ledge(0xb56240, mid, 74.47, 8.34, 0.44, 0.08, -0.69)
  for (let i = 0; i < 5; i++) {
    const x = 1.11 + i * 1.92
    b.rod(iron, east.pt(x, 72.6, -0.84), east.pt(x, 77.77, -0.84), 0.13)
    b.rod(iron, east.pt(x, 72.6, -4.59), east.pt(x, 77.07, -0.91), 0.14)
  }
}

const sites = new Map<string, [number, number, number, number, (s: Scene) => void]>([
  ['0025224', [4, -6358.81, 3, 0, serviceBay]],
  ['0025525', [4, -6375.92, 3, 0, fillingStation]],
  ['0039061', [17, -6370.19, 6, 7, gabledHome]],
  ['0007694', [10, -6383.06, 1, 2, brickHall]],
  ['0125671', [4, -6354.02, 1, 2, lattice]],
  ['0005082', [5, -6701.07, 1, 2, produceMarket]],
  ['0007474', [8, -6650.6, 7, 0, pharmacy]],
  ['0017510', [9, -6650.6, 0, 6, cafe]],
  ['0017201', [6, -6638.44, 2, 3, bank]],
  ['0007695', [9, -6736.75, 4, 5, salon]],
])
export function irvingMarket(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[] = []) {
  const site = sites.get(lot.id)
  const { p } = lot
  if (!site || p.length !== site[0] || p[0][0] !== site[1]) return
  const base = Math.min(lot.base, ...p.map((v) => b.at(...v))) - 0.46
  const w = new Wall(b, ...p[site[2]], ...p[site[3]])
  const s: Scene = { b, p, base, near, owned, w, parts: [] }
  site[4](s)
  lot.top = Math.max(...s.parts.map((part) => part.top))
  return recordProfile(lot, s.parts)
}
