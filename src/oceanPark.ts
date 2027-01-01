import type { MeshLambertMaterial } from 'three'
import { Batch, roof, Wall, type Building, type Point } from './geometry'
import { canvasMaterial } from './waterfrontGeometry'

// Ocean Park Motel at Wawona and 46th. The five source footprints keep
// their survey IDs. The office and low rooms share one L-shaped outline.
const blue = 0x548bac
const edge = 0x285063
const ivory = 0xf0e2c3
const glass = 0x3a5058

// Local coordinates follow the driveway, with v positive towards Wawona.
export function motorCourt(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(-9232, 4761.35)
  g.rotate(0.103)
  g.fillStyle = '#8b8176'
  g.fillRect(-7, -4.6, 43, 9.2)
  g.fillStyle = '#727b48'
  g.fillRect(-0.5, 10.8, 32, 5.3)
  g.fillStyle = '#c5b7a2'
  g.fillRect(-2, 12.6, 30, 1.4)
  g.fillStyle = '#dbd6be'
  for (let x = -6; x < 28; x += 3.6) g.fillRect(x, -0.04, 1.65, 0.08)
  g.restore()
}

function windowGrid(w: Wall, x: number, y: number, width: number, cols = 3, h = 1.55, blinds = false) {
  const u = x - width / 2
  w.face('flat', ivory, u - 0.05, y - 0.05, width + 0.1, h + 0.1, 0.045)
  w.face('flat', glass, u, y, width, h, 0.065)
  w.face('flat', 0x637376, u, y + h / 2, width, h / 2, 0.07)
  if (blinds) {
    w.face('flat', 0xb4aaa0, u, y, width, h, 0.074)
    for (let j = 1; j < 12; j++)
      w.face('flat', 0x92877e, u, y + h * j / 12, width, 0.025, 0.078)
  }
  for (let i = 1; i < cols; i++)
    w.face('flat', ivory, u + (width * i) / cols - 0.022, y, 0.044, h, 0.083)
  for (let j = 1; j < 4; j++) w.face('flat', ivory, u, y + (h * j) / 4, width, 0.034, 0.085)
  w.ledge(ivory, x, y - 0.04, width + 0.18, 0.085, 0.17, 0.063)
}

function band(w: Wall, y: number, depth = 0.36) {
  w.ledge(edge, w.len / 2, y, w.len + 0.03, 0.18, depth * 2)
  w.ledge(0x7fb7c1, w.len / 2, y + 0.105, w.len + 0.025, 0.055, depth * 2)
  for (const u of [0, w.len]) w.b.post(edge, ...w.pt(u, y - 0.09), 0.18, depth * 2)
}

function office(w: Wall, y: number, owned: MeshLambertMaterial[]) {
  // A porthole and a rounded end on the upper bank of casements.
  for (const [u, radius] of [[1.86, 0.39], [5.9, 0.67]]) {
    for (const [r, out, color] of [[radius, 0.02, ivory], [radius - 0.067, 0.036, glass]]) {
      const center = w.pt(u, y + 5.33, out)
      const arc = (a: number) => w.pt(u + r * Math.cos(a), y + 5.33 + r * Math.sin(a), out)
      for (let j = 0; j < 24; j++)
        w.b.triangle('flat', color, center, arc((j * Math.PI) / 12), arc(((j + 1) * Math.PI) / 12))
    }
  }
  windowGrid(w, 6.94, y + 4.71, 2.07, 3, 1.24)
  // Continue the upper sash across the semicircular pane, leaving the porthole clear.
  for (const dy of [-0.31, 0, 0.31]) {
    const chord = Math.sqrt(0.61 ** 2 - dy ** 2)
    w.face('flat', ivory, 5.9 - chord, y + 5.33 + dy, chord, 0.034, 0.085)
  }
  windowGrid(w, 2.86, y + 1.3, 1.81, 3, 1.55, true)
  windowGrid(w, 7.2, y + 1.3, 1.47, 2, 1.55, true)
  const { g, material } = canvasMaterial(512, 640)
  w.b.materials.oceanPark = material
  owned.push(material)
  g.fillStyle = '#211c23'
  g.fillRect(0, 0, 512, 640)
  g.strokeStyle = '#c59357'
  g.lineWidth = 9
  g.strokeRect(10, 10, 492, 620)
  g.textAlign = 'center'
  const line = (s: string, size: number, row: number, ink: string) => {
    g.fillStyle = ink
    g.font = 'bold ' + size + 'px sans-serif'
    g.fillText(s, 256, row, 462)
  }
  line('OCEAN PARK', 76, 108, '#ffab79')
  line('MOTEL', 146, 258, '#ffe29c')
  g.fillRect(31, 291, 450, 6)
  line('KITCHENS', 74, 405, '#fd8b70')
  line('HOT TUB', 74, 521, '#fd8b70')
  g.fillRect(58, 563, 396, 5)
  const [x, , z] = w.pt(0.27, 0, 0.1)
  const [u, , v] = w.pt(0.27, 0, 2.3)
  const sign = new Wall(w.b, x, z, u, v)
  sign.ledge(0x392832, 1.1, y + 4.5, 2.2, 2.75, 0.2)
  for (const side of [sign, new Wall(w.b, u, v, x, z)])
    side.face('oceanPark', 0xffffff, 0, y + 3.125, 2.2, 2.75, 0.11)
  w.b.rod(edge, w.pt(0.27, y + 6.4), w.pt(0.27, y + 5.84, 2.12), 0.04)
}

function hedge(w: Wall, y: number) {
  for (let u = 0.35; u < w.len; u += 0.62)
    w.b.solid('crown', u % 1 > 0.5 ? 0x415630 : 0x4c6235, ...w.pt(u, y + 0.34, 0.5), 1.1, 1, 1.05, u)
}

function lerp(a: Point, b: Point, t: number): Point {
  return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]
}

// Last returns show a step about 9 m behind the sign. Split the collider
// at the same line as the roof. Rear openings are estimates.
export function oceanPark(b: Batch, lot: Building, owned: MeshLambertMaterial[], near: boolean) {
  const { id, p } = lot
  const main = id === '0013326'
  const center = id === '0022614'
  const north = id === '0153536'
  const rear = id === '0156099'
  if (!main && !center && !north && !rear && id !== '0155788') return
  if (main ? p.length !== 11 : p.length !== 4) return
  const y = b.at(...p[main ? 8 : center ? 0 : 2])
  const parts: { p: Point[]; base: number; top: number }[] = []
  function shell(ring: Point[], height: number, seam = -1) {
    const base = y - 2
    const top = y + height
    parts.push({ p: ring, base, top })
    roof(b, ring, top, 0x898a7d)
    return ring.map(([x, z], i) => {
      const w = new Wall(b, x, z, ...ring[(i + 1) % ring.length])
      w.face('flat', blue, 0, base, w.len, top - base)
      if (i !== seam) {
        w.ledge(edge, w.len / 2, top, w.len, 0.13, 0.18)
        if (near) band(w, top - (height > 6 ? 0.51 : 0.97), 0.28)
      }
      return w
    })
  }
  function rooms(w: Wall, count: number, upstairs = false) {
    const pitch = w.len / count
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) * pitch
      windowGrid(w, u, y + (upstairs ? 4.54 : 1.38), Math.min(pitch * 0.5, 1.68))
      if (!upstairs && pitch > 4.1 && (i > 0 || main || center)) {
        w.face('flat', 0x1b414c, u - 1.97, y - 0.32, 0.92, 2.66, 0.035)
        w.face('flat', 0x356374, u - 1.88, y, 0.74, 2.24, 0.06)
      }
    }
  }

  if (rear) {
    // The two dark bays at the end of the drive are closed scenery.
    const walls = shell(p, 6.74)
    const w = walls[2]
    band(w, y + 3.6)
    for (const u of [2.4, w.len - 2.4]) {
      windowGrid(w, u, y + 4.55, 1.85)
      w.face('flat', edge, u - 2.1, y - 0.35, 4.2, 3.35, 0.03)
      w.face('flat', 0x192930, u - 1.95, y - 0.35, 3.9, 3.19, 0.05)
    }
  } else if (main) {
    const a = lerp(p[3], p[2], 0.106)
    const c = lerp(p[9], p[10], 0.264)
    const front = shell([a, ...p.slice(3, 10), c], 7.18, 8)
    const back = shell([p[0], p[1], p[2], a, c, p[10]], 4.49, 3)
    if (near) {
      office(front[6], y, owned)
      for (const w of front.slice(1, 8)) band(w, y + 3.62)
      hedge(front[6], y)
      windowGrid(front[3], 1.45, y + 4.5, 2.66, 4)
      windowGrid(front[3], 1.45, y + 1.27, 2.75, 4)
      windowGrid(front[4], 0.95, y + 4.5, 1.74, 2)
      windowGrid(front[4], 0.95, y + 1.27, 1.74, 2)
      windowGrid(front[5], 0.98, y + 1.27, 1.82)
      windowGrid(front[7], 0.78, y + 4.71, 1.46, 2, 1.24)
      windowGrid(front[7], 0.78, y + 1.3, 1.46, 2)
      for (const u of [4.8, 8]) {
        windowGrid(front[7], u, y + 4.55, 1.68)
        windowGrid(front[7], u, y + 1.32, 1.68)
      }
      rooms(back[1], 2)
      rooms(back[2], 5)
      rooms(back[4], 6)
      rooms(back[5], 4)
    }
  } else if (center) {
    const walls = shell(p, 4.48)
    if (near) {
      for (const u of [0.88, walls[0].len - 0.88]) windowGrid(walls[0], u, y + 1.53, 1.64)
      // The small notice below the left window is too distant to read.
      walls[0].face('flat', 0xa14150, 0.08, y + 0.99, 0.62, 0.39, 0.055)
      hedge(walls[0], y)
      rooms(walls[1], 6)
      rooms(walls[3], 7)
      windowGrid(walls[3], walls[3].len - 0.65, y + 1.53, 1.2, 2)
      for (const u of [3.2, 3.83]) b.post(edge, ...walls[0].pt(u, y + 4.4, -2), 1.02, 0.16)
      // Plantings frame the walk to the office. Keep the center path clear.
      for (let i = 0; i < 7; i++) {
        const u = 1.15 + i * 0.77
        for (const d of [0.57, 4.48])
          b.solid('crown', i % 2 ? 0x374c29 : 0x476335, ...walls[1].pt(u, y + 0.65, d), 1.35, 1.54, 1.32, u)
      }
    }
  } else {
    const walls = shell(p, north ? 7.26 : 6.86)
    if (near) {
      const w = walls[2]
      for (const side of walls) band(side, y + 3.69)
      windowGrid(w, 1.5, y + 1.25, 1.38, 2)
      windowGrid(w, w.len - 1.19, y + 1.25, 2.21)
      windowGrid(w, w.len - 0.92, y + 4.65, 1.72, 2)
      if (north) hedge(w, y)
      else rooms(walls[0], 2, true)
      rooms(walls[1], 2)
      rooms(walls[1], 2, true)
      for (const j of [1.25, 4.65]) {
        windowGrid(walls[3], 0.6, y + j, 1.11, 2)
        windowGrid(walls[3], walls[3].len - 1.75, y + j, 1.5)
      }
      walls[3].face('flat', 0x1b414c, 2.35, y - 0.3, 1.08, 2.77, 0.035)
      for (const u of [1.7, 3.78]) walls[3].ledge(blue, u, y + 0.5, 0.21, 1.31, 0.95, 0.43)
    }
  }
  return parts
}
