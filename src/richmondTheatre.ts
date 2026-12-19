import type { MeshLambertMaterial } from 'three'
import { type Point, Wall } from './geometry'
import { bay, panel, point, shell, volume } from './houseDetails'
import { type Site } from './marquee'
import { artwork } from './waterfrontGeometry'

const cream = 0xecdcbc, trim = 0xf8ebcc, shadow = 0xbfa883, copper = 0x98513b, red = 0x742f22

// From the Geary frontage around to 18th. Only the sign projects out to
// the full street corner shown in the original roof outline.
function corner(radius: number): Point[] {
  return Array.from({ length: 13 }, (_, k) => {
    const angle = k * Math.PI / 24
    return [19.8 + radius * Math.sin(angle), -6 + radius * Math.cos(angle)]
  })
}

function marquee(s: Site) {
  const { w, parts, near, owned } = s
  const ring: Point[] = [[17.35, -8], [17.35, 3.27], ...corner(9.27), [29.07, -8]]
  const sides = bay(w, ring, 49.41, 50.36, 0xb5ae97, parts)
  let sign
  if (near && typeof document !== 'undefined') {
    sign = artwork(w.b, 'alexandria-marquee', 1536, 112, g => {
      g.fillStyle = '#742f22'
      g.fillRect(0, 0, 1536, 112)
      g.textAlign = 'center'
      g.font = 'bold 96px Arial'
      g.fillStyle = '#fff3d3'
      for (const [i, letter] of Array.from('ALEXANDRIA').entries()) g.fillText(letter, 138 + i * 140, 92)
    })
    owned.push(w.b.materials[sign] as MeshLambertMaterial)
  }
  for (const [i, side] of sides.entries()) {
    const c = side.len / 2
    for (const h of [49.46, 51.34]) {
      side.ledge(copper, c, h, side.len + 0.023, 0.34, 0.27)
      side.ledge(0xcca974, c, h - 0.12, side.len + 0.026, 0.052, 0.3)
    }
    side.ledge(0xccc4af, c, 50.48, side.len + 0.018, 1.72, 0.12)
    if (near) {
      side.ledge(0x806d54, 0, 50.43, 0.047, 1.56, 0.15)
      for (let j = 0; j < 4; j++) side.face('flat', 0xb3a792, 0, 49.84 + 0.36 * j, side.len, 0.025, 0.071)
    }
    if (i < 2 || i >= 14) continue
    side.ledge(red, c, 51.94, side.len + 0.03, 0.94, 0.13)
    if (sign) side.face(sign, 0xffffff, 0, 51.48, side.len, 0.92, 0.076, [(i - 2) / 12, 0, (i - 1) / 12, 1])
  }
}

function cornice(side: Wall, rounded: boolean, near: boolean) {
  const span = side.len + (rounded ? 0.11 : 0.03)
  side.ledge(shadow, side.len / 2, 57.57, span, 0.16, 0.38)
  side.ledge(trim, side.len / 2, 57.77, span, 0.24, 0.52)
  side.ledge(trim, side.len / 2, 59.37, span, 0.4, 0.87, 0.1)
  const n = rounded ? 1 : Math.ceil(span / 4.4)
  for (let j = 0; j < n; j++) {
    const x = j * side.len / n
    if (near) {
      side.ledge(shadow, x, 59.79, 0.18, 0.49, 0.23)
      side.ledge(cream, x, 59.02, 0.25, 0.4, 0.56, 0.12)
    }
    if (rounded) {
      if (near) side.ledge(shadow, x + side.len / 2, 58.27, 0.4, 0.5, 0.05, 0.034)
      continue
    }
    side.ledge(cream, x, 54.38, 0.38, 5.97, 0.41, 0.04)
    side.ledge(trim, x, 57.29, 0.65, 0.33, 0.62, 0.08)
  }
}

function frontage(s: Site) {
  const { w, near } = s
  w.ledge(trim, 9.45, 51.28, 18.9, 0.25, 0.35)
  for (const x of [2.4, 6.67, 10.94, 15.21]) {
    w.face('flat', x < 10 ? 0x283232 : 0x8d8580, x - 1.82, 45.69, 3.64, 3.37, 0.035)
    w.ledge(cream, x - 2.07, 47.38, 0.44, 3.74, 0.4, 0.09)
    w.ledge(0xc8b99c, x, 49.13, 4.15, 0.24, 0.65, 0.22)
    for (const d of [-0.59, 0.59]) {
      w.face('flat', 0x605e55, x + d - 0.43, 51.5, 0.86, 1.36, 0.05)
      if (!near) continue
      for (let k = 1; k < 10; k++)
        w.face('flat', 0x373831, x + d - 0.43, 51.49 + 0.135 * k, 0.86, 0.055, 0.066)
      w.ledge(0x675b49, x + d, 47.45, 0.08, 3.18, 0.14, 0.07)
    }
  }
  w.ledge(0x9b927d, 6.68, 48.9, 5.69, 0.21, 1.12, 0.5)
}

function boardedCorner({ w, near }: Site) {
  // The boards make a square corner below the curved upper wall.
  const side = new Wall(w.b, ...point(w, 25.8, 0), ...point(w, 25.8, -8))
  for (const [face, color] of [[panel(w, 17.35, 25.8, 0), 0x978e88], [side, 0xc68b55]] as const) {
    face.face('flat', color, 0, 45.4, face.len, 4.06, 0.024)
    if (!near) continue
    for (let x = 1.2; x < face.len; x += 1.2)
      face.ledge(0x735c4b, x, 47.44, 0.017, 4.04, 0.022, 0.036)
    face.ledge(0x574d41, face.len / 2, 45.97, face.len, 0.16, 0.09, 0.046)
  }
}

function escape(w: Wall) {
  for (const y of [51.96, 54.77]) {
    w.ledge(0xbda57d, 5.22, y, 3.85, 0.13, 1.28, 0.49)
    w.ledge(trim, 5.22, y + 0.88, 3.85, 0.063, 0.068, 1.11)
    for (let i = 0; i <= 15; i++)
      w.ledge(0xc8b493, 3.34 + i * 0.25, y + 0.46, 0.036, 0.88, 0.036, 1.11)
  }
  for (const d of [0.52, 1.13])
    w.b.rod(0xa08d70, w.pt(6.9, 51.96, d), w.pt(9.94, 48.51, d), 0.088)
  for (let n = 1; n <= 12; n++)
    w.ledge(0xb9a886, 6.9 + n * 0.25, 51.96 - n * 0.286, 0.26, 0.055, 0.62, 0.825)
}

export function alexandria(s: Site) {
  const { lot, w, parts, near } = s
  const p = lot.p
  const arc = corner(6).map(([u, v]) => point(w, u, v))
  const rear = [p[0], p[1], p[2], ...p.slice(6, 10)]
  shell(w.b, parts, [...rear, point(w, 25.8, 0), point(w, 25.8, -8), ...p.slice(17)], 44.5, 49.47, cream)
  shell(w.b, parts, [...rear, ...arc, ...p.slice(16)], 49.47, 60.08, cream, 0xbdb9af)
  shell(w.b, parts, p.slice(2, 7), 46, 52.68, cream)
  frontage(s)
  boardedCorner(s)
  cornice(new Wall(w.b, ...p[9], ...arc[0]), false, near)
  for (let i = 0; i < arc.length - 1; i++) {
    const side = new Wall(w.b, ...arc[i], ...arc[i + 1])
    cornice(side, true, near)
    if (i % 2 === 0) {
      side.ledge(trim, 0, 54.81, 0.28, 5.63, 0.34, 0.09)
      side.ledge(trim, 0, 57.3, 0.56, 0.36, 0.56, 0.08)
    }
  }
  const east = new Wall(w.b, ...arc[12], ...p[17])
  cornice(east, false, near)
  east.ledge(cream, 5.22, 53.4, 3.41, 2.36, 0.6, 0.25)
  if (near) escape(east)
  const side = new Wall(w.b, ...p[18], ...p[19])
  cornice(side, false, near)
  for (let k = 0; k < 6; k++) {
    const u = 1.5 + k * 4.7
    side.ledge(0xd8bf91, u, 55.04, 1.46, 10.34, 0.58, 0.18)
    side.ledge(trim, u, 57.2, 1.7, 0.42, 1, 0.24)
    side.ledge(trim, u, 50.01, 1.86, 0.65, 0.85, 0.22)
  }
  marquee(s)
  auditoriumRoof(s)
}

function auditoriumRoof({ w, parts }: Site) {
  // The higher section sits over the middle 17 m of the auditorium.
  // Set the dark strips on the two roof slopes, split at the ridge.
  const y = (x: number, peak: number) => 60.13 + (peak - 60.13) * (1 - Math.abs(x - 13.6) / 11.2)
  for (const [back, front, peak] of [[-46, -35, 61.08], [-35, -18, 63.25], [-18, -3, 60.98]]) {
    for (const [l, r] of [[2.4, 13.6], [13.6, 24.8]]) {
      const a = w.pt(l, y(l, peak), back), b = w.pt(l, y(l, peak), front)
      const c = w.pt(r, y(r, peak), front), d = w.pt(r, y(r, peak), back)
      w.b.quad('flat', 0xb3b1aa, a, b, c, d)
      w.b.quad('flat', 0x8d897e, w.pt(l, 60.07, front), w.pt(r, 60.07, front), c, b)
      w.b.quad('flat', 0x8d897e, w.pt(r, 60.07, back), w.pt(l, 60.07, back), a, d)
      for (let i = 0; i < 8; i++) {
        const x = l + i * 1.4
        parts.push(volume(w, x + 0.7, (back + front) / 2, 1.4, front - back, 60.07, Math.max(y(x, peak), y(x + 1.4, peak))))
      }
      if (back === -35) continue
      for (let n = 0; n < 4; n++) {
        const v = front - 2.72 - n * 2.16
        const start = Math.max(l, 11.4), end = Math.min(r, 21.28)
        const strip = (x: number, z: number) => w.pt(x, y(x, peak) + 0.055, z)
        w.b.quad('flat', 0x555d62, strip(start, v), strip(start, v + 1.23), strip(end, v + 1.23), strip(end, v))
      }
    }
  }
}
