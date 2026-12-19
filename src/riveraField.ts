import measurements from './riveraLevels.json'
import { type Batch, type Building, Wall, contains } from './geometry'
import { type Part, iron, ivory, point, shrub, volume, windowPane } from './houseDetails'

// Original rings, 2023 USGS first-return heights and 2022 NAIP imagery.
// East and west seating rise in opposite directions toward the two streets.
// The upper booth glazing and aisle positions are estimates.
const levels = new Map(Object.entries(measurements))

export function riveraHeight(lot: Building) {
  const s = levels.get(lot.id)
  if (s && lot.p[0]?.[0] === s.x && lot.p.length === s.vertices) return s.height
}

// Reuse the collider outlines for the overhead camera. The small high
// point above the back rows should never lift the whole trackside view.
const profiles = new WeakMap<Building, Part[]>()
export function riveraRoof(lot: Building, x: number, z: number) {
  const parts = profiles.get(lot)
  if (!parts) return lot.top
  let roof = lot.base
  for (const part of parts) if (part.top > roof && contains(part.p, x, z)) roof = part.top
  return roof
}

function seating(w: Wall, y: number, east: boolean, parts: Part[], near: boolean) {
  const count = east ? 10 : 4
  const front = east ? 1.5 : 0
  const start = east ? 0.53 : 1.05
  const rise = east ? 0.33 : 0.25
  const run = east ? 0.665 : 0.8
  const back = east ? 9.78 : 3.3
  const half = w.len / 2
  const concrete = 0xb7b4ac
  const aluminum = 0xd6dadd
  const aisle = [0.9, half / 2, half * 1.5, w.len - 0.9]
  const block = (a: number, d: number, h: number) => {
    const v = -(a + d) / 2
    w.ledge(concrete, half, y + (h - 1) / 2, w.len, h + 1, d - a, v)
    parts.push(volume(w, half, v, w.len, d - a, y - 1, y + h))
  }
  if (front) block(0, front, start)
  for (let i = 0; i < count; i++) {
    const a = front + i * run
    const h = start + (i + 1) * rise
    block(a, i === count - 1 ? back : a + run, h)
    for (let j = 1; j < aisle.length; j++) {
      const l = aisle[j - 1] + 0.8, r = aisle[j] - 0.8
      w.ledge(aluminum, (l + r) / 2, y + h + 0.045, r - l, 0.09, 0.31, -a - 0.095)
    }
    if (near) for (const u of aisle) {
      w.ledge(0x9f9b93, u, y + h - 0.75 * rise, 1.55, rise / 2, run / 2, run / 4 - a)
      if (i % 2 === 0) w.b.post(iron, ...w.pt(u, y + h, -a - 0.12), 0.96, 0.046)
    }
  }
  const high = y + start + count * rise
  if (near) {
    for (const u of aisle)
      w.b.rod(iron, w.pt(u, y + start + rise + 0.96, -front - 0.12),
        w.pt(u, high + 0.96, -front - (count - 1) * run - 0.12), 0.052)
    for (let i = 0; i <= 34; i++) w.b.post(iron, ...w.pt(w.len * i / 34, high, -back + 0.09), 1.05, 0.052)
    for (const h of [0.5, 1.04]) w.ledge(iron, half, high + h, w.len, 0.06, 0.06, -back + 0.09)
  }
  if (!east) return
  // The high return occupies only the center nine metres of the east stand.
  const center = 33.5
  w.ledge(0xc9c5b8, center, y + 6, 9, 6, 2.9, -8.1)
  w.ledge(0x425263, center, y + 9.08, 9.46, 0.16, 3.42, -8.1)
  w.ledge(0x536477, center, y + 5.78, 9.08, 0.46, 3.05, -8.1)
  w.ledge(concrete, 33.05, y + 4.3, 5.45, 4.6, 1.05, -10.075)
  parts.push(volume(w, center, -8.1, 9, 2.9, y + 3, y + 9.16),
    volume(w, 33.05, -10.075, 5.45, 1.05, y + 2, y + 6.6))
  windowPane(w, center, y + 6.67, 8.52, 1.79, 7, -6.65)
  for (const [u, a, b] of [[29, -9.55, -6.65], [38, -6.65, -9.55]]) {
    const side = new Wall(w.b, ...point(w, u, a), ...point(w, u, b))
    windowPane(side, 1.45, y + 6.67, 2.36, 1.79, 2)
  }
}

// The perimeter slopes down to 39th. Split the rails and colliders into
// short runs so the lower edge stays close to the ground on both streets.
function perimeter(w: Wall, parts: Part[], near: boolean, screened = false) {
  const n = Math.ceil(w.len / 2.55)
  const span = w.len / n
  const paint = 0x28292c
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) * span
    const y = w.b.at(...point(w, u, 0))
    const height = screened ? 2.44 : 2.15
    w.ledge(paint, u - span / 2, y + height / 2 - 0.12, 0.09, height + 0.45, 0.09)
    for (const h of [0.28, height - 0.12]) w.ledge(paint, u, y + h, span, 0.055, 0.055)
    if (screened) w.ledge(0x383738, u, y + height / 2, span, height, 0.026)
    if (near) for (let j = 0; j < 17; j++) {
      const x = u + span * ((j + 0.5) / 17 - 0.5)
      w.ledge(paint, x, y + height / 2, screened ? 0.074 : 0.037, height + 0.14, 0.044, 0.026)
    }
    parts.push(volume(w, u, 0, span, 0.09, y - 0.24, y + height))
  }
}

export function riveraField(b: Batch, lot: Building, near: boolean) {
  const h = riveraHeight(lot)
  if (!h) return
  const { p, base: y, id } = lot
  const parts: Part[] = []
  const edge = id === '0004970' ? 1 : id === '0163747' ? 2 : 0
  const w = new Wall(b, ...p[edge], ...p[edge + 1])
  if (id === '0004970' || id === '0011788') {
    seating(w, y, id === '0004970', parts, near)
    if (id === '0011788') {
      const side = new Wall(b, -8452.9, 3693.8, -8466.75, 3826.14)
      perimeter(side, parts, near)
      for (let u = 80; u < side.len - 1; u += 1.05) shrub(side, u, -0.87, 1.45)
    }
  } else if (id === '0163747') {
    // Retaining edge at the south end of the field, climbing toward 38th.
    for (let j = 0; j < 6; j++) {
      const u = w.len * (j + 0.5) / 6
      const height = 0.4 + j * 0.38
      w.ledge(0x877f73, u, y + height / 2 - 0.4, w.len / 6, height + 0.8, 0.28, -0.14)
      parts.push(volume(w, u, -0.14, w.len / 6, 0.28, y - 0.8, y + height))
    }
    w.ledge(0x877f73, 0.14, y - 0.2, 0.28, 1.2, 3.78, -2.17)
    parts.push(volume(w, 0.14, -2.17, 0.28, 3.78, y - 0.8, y + 0.4))
  } else if (id === '0169630') {
    perimeter(new Wall(b, -8466.75, 3826.14, -8389.2, 3834.45), parts, near)
    perimeter(new Wall(b, -8389.2, 3834.45, -8374.7, 3836.01), parts, near, true)
    // Pale narrow cover. Leave the space below open between the posts.
    w.ledge(ivory, 1.3, y + h - 0.08, 2.6, 0.16, 5.1, -2.55)
    parts.push(volume(w, 1.3, -2.55, 2.6, 5.1, y + h - 0.16, y + h))
    for (const u of [0.16, 2.44]) for (const v of [-0.18, -4.92]) {
      w.ledge(iron, u, y + h / 2 - 0.5, 0.14, h + 1, 0.14, v)
      parts.push(volume(w, u, v, 0.14, 0.14, y - 1, y + h))
    }
  } else {
    // Only the west part of this backyard footprint rises above the fence.
    w.ledge(0xc3b29f, 2.5, y + 0.43, 3, 2.86, 4.4, -2.2)
    w.ledge(0x908882, 2.5, y + 1.92, 3.12, 0.12, 4.52, -2.2)
    parts.push(volume(w, 2.5, -2.2, 3, 4.4, y - 1, y + h))
  }
  profiles.set(lot, parts)
  return parts
}

// Follow the same field frame as the existing yard lines. Draw across
// the tile boundary so both turns and their lane lines remain continuous.
export function riveraTrack(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(-8413.67, 3737.65)
  g.rotate(1.67289)
  const oval = (r: number, width: number, color: string) => {
    g.beginPath()
    g.arc(41, 0, r, -Math.PI / 2, Math.PI / 2)
    g.arc(-41, 0, r, Math.PI / 2, Math.PI * 1.5)
    g.closePath()
    g.lineWidth = width
    g.strokeStyle = color
    g.stroke()
  }
  oval(33.49, 7.5, '#a55f53')
  for (let i = 0; i <= 6; i++) oval(29.83 + 1.22 * i, 0.086, '#ead6bc')
  g.restore()
}
