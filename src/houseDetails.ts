import { type Batch, type Point, type V, Wall, roof } from './geometry'

export const ivory = 0xeee9de,
  iron = 0x393634,
  slate = 0x304353

// The tiled saddles only extend over the front rooms. The survey shows
// nearly level rear roofs behind them, including the notches at the sides.
export function ridge(
  w: Wall,
  left: number,
  right: number,
  y: number,
  high: number,
  depth: number,
  tile: number,
  stucco: number,
  across: boolean,
  overhang = 0.19,
) {
  const b = w.b
  const pitch = (u: number, v: number, h: number) => w.pt(u, h, -v)
  const l = left - 0.08,
    r = right + 0.08
  const a = pitch(l, -overhang, y),
    d = pitch(r, -overhang, y)
  const c = pitch(r, depth, y),
    e = pitch(l, depth, y)
  const p = across ? pitch(l, depth / 2, high) : pitch((l + r) / 2, -overhang, high)
  const q = across ? pitch(r, depth / 2, high) : pitch((l + r) / 2, depth, high)
  if (across) {
    b.triangle('flat', stucco, e, a, p)
    b.triangle('flat', stucco, d, c, q)
    b.quad('flat', tile, a, d, q, p)
    b.quad('flat', tile, p, q, c, e)
    b.rod(tile, a, d, 0.16)
  } else {
    b.triangle('flat', stucco, a, d, p)
    b.triangle('flat', stucco, c, e, q)
    b.quad('flat', tile, a, p, q, e)
    b.quad('flat', tile, p, d, c, q)
    for (const corner of [a, d]) b.rod(tile, corner, p, 0.17)
  }
  b.rod(tile, p, q, 0.14)
}

export function windowPane(
  w: Wall,
  u: number,
  bottom: number,
  span: number,
  height: number,
  panes: number,
  out = 0,
  trim = ivory,
) {
  const l = u - span / 2
  w.face('flat', trim, l, bottom, span, height, out + 0.024)
  w.face('flat', slate, l + 0.09, bottom + 0.09, span - 0.18, height - 0.18, out + 0.04)
  w.face('flat', 0x485a66, l + 0.09, bottom + height * 0.67, span - 0.18, height * 0.33 - 0.09, out + 0.046)
  w.ledge(trim, u, bottom + height * 0.67, span, 0.044, 0.05, out + 0.057)
  for (let i = 1; i < panes; i++)
    w.face('flat', trim, l + (span * i) / panes - 0.032, bottom, 0.064, height, out + 0.052)
  w.ledge(trim, u, bottom, span + 0.12, 0.105, 0.2, out + 0.07)
}

export function arch(
  w: Wall,
  u: number,
  bottom: number,
  half: number,
  straight: number,
  rise: number,
  out: number,
  trim: number,
  fill: number,
  pointed = false,
) {
  const spring = bottom + straight
  w.face('flat', fill, u - half, bottom, 2 * half, straight, out)
  for (const side of [-1, 1]) w.ledge(trim, u + side * half, bottom + straight / 2, 0.12, straight, 0.11, out)
  const point = (i: number) => {
    const t = (Math.PI * i) / 16
    const y = pointed ? Math.sqrt(1 - Math.abs(Math.cos(t))) : Math.sin(t)
    return w.pt(u + half * Math.cos(t), spring + rise * y, out)
  }
  for (let i = 0; i < 16; i++) {
    const a = point(i),
      b = point(i + 1)
    w.b.triangle('flat', fill, w.pt(u, spring, out), a, b)
    w.b.rod(trim, a, b, pointed ? 0.26 : 0.15, 'matte', pointed ? 'box' : 'post')
  }
}

export function garage(w: Wall, u: number, floor: number, width: number, color: number, panes: boolean) {
  const x = u - width / 2
  w.face('flat', 0x493e36, x - 0.09, floor - 0.36, width + 0.18, 2.73, 0.024)
  w.face('flat', color, x, floor - 0.35, width, 2.62, 0.04)
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 3; i++) {
      const topLight = j === 3 && panes
      w.face(
        'flat',
        topLight ? slate : color,
        x + (i * width) / 3 + 0.05,
        floor + j * 0.55 + 0.08,
        width / 3 - 0.1,
        0.4,
        0.052,
        undefined,
        topLight ? 1 : 0.78,
      )
    }
  }
}

export function railing(w: Wall, u: number, floor: number, span: number, out: number, paint = iron) {
  for (const h of [0.08, 0.82]) w.ledge(paint, u, floor + h, span, 0.05, 0.05, out)
  const divisions = Math.ceil(span / 0.2)
  for (let j = 0; j <= divisions; j++)
    w.ledge(paint, u + span * (j / divisions - 0.5), floor + 0.45, 0.026, 0.75, 0.026, out)
}

export type Part = { p: Point[]; base: number; top: number }

export function point(w: Wall, u: number, v: number): Point {
  const [x, , z] = w.pt(u, 0, v)
  return [x, z]
}

export function volume(w: Wall, u: number, v: number, width: number, depth: number, base: number, top: number) {
  const l = u - width / 2, r = u + width / 2, a = v - depth / 2, d = v + depth / 2
  return { p: [point(w, l, a), point(w, l, d), point(w, r, d), point(w, r, a)], base, top }
}

export function shrub(w: Wall, u: number, v: number, height: number) {
  const y = w.b.at(...point(w, u, v))
  for (let i = 0; i < 3; i++)
    w.b.solid('crown', [0x465033, 0x38492c, 0x56613c][i],
      ...w.pt(u + (i - 1) * 0.29, y + height * 0.44, v + (i % 2) * 0.24), 1, height, 1.1)
}

export function stair(w: Wall, u: number, y: number, width: number, rise: number, color: number, parts: Part[], near: boolean) {
  const count = Math.round(rise / 0.18)
  const run = count * 0.26
  for (let k = 0; k < count; k++) {
    const h = rise * (1 - k / count)
    w.ledge(color, u, y + h / 2 - 0.23, width, h + 0.46, 0.26, 0.13 + k * 0.26)
    if (near) w.ledge(0xd4c8b9, u, y + h, width, 0.026, 0.065, (k + 1) * 0.26)
  }
  for (const x of [u - width / 2 + 0.04, u + width / 2 - 0.04]) {
    w.b.rod(iron, w.pt(x, y + rise + 0.88), w.pt(x, y + 1.03, run), 0.06)
    for (let j = 0; j <= 4; j++)
      w.b.post(iron, ...w.pt(x, y + (1 - j / 4) * rise, j * run / 4), 1.03, 0.048)
  }
  parts.push(volume(w, u, run / 2, width, run, y - 0.46, y + rise))
}

export function hip(w: Wall, width: number, depth: number, y: number, rise: number, tile: number, frontHip = false) {
  const corners = [
    w.pt(-0.06, y, 0.22), w.pt(width + 0.06, y, 0.22),
    w.pt(width + 0.06, y, -depth), w.pt(-0.06, y, -depth),
  ]
  const inset = frontHip ? 0.84 : Math.min(width * 0.46, depth * 0.6)
  const peak = frontHip ? -0.71 : -depth * 0.36
  const left = w.pt(inset, y + rise, peak)
  const right = w.pt(width - inset, y + rise, peak)
  const [a, b, c, d] = corners
  w.b.quad('flat', tile, a, b, right, left)
  w.b.triangle('flat', tile, b, c, right)
  w.b.quad('flat', tile, c, d, left, right)
  w.b.triangle('flat', tile, d, a, left)
  w.b.rod(tile, left, right, 0.09)
  for (const corner of corners) w.b.rod(tile, corner, corner === a || corner === d ? left : right, 0.09)
  w.ledge(iron, width / 2, y, width + 0.14, 0.1, 0.24, 0.12)
}

export function shell(b: Batch, parts: Part[], p: Point[], base: number, top: number, color: number, cap = 0x90867a) {
  parts.push({ p, base, top })
  roof(b, p, top, cap)
  for (let i = 0; i < p.length; i++) {
    const wall = new Wall(b, ...p[i], ...p[(i + 1) % p.length])
    wall.face('flat', color, 0, base, wall.len, top - base)
  }
}

export function panel(w: Wall, start: number, end: number, out: number) {
  return new Wall(w.b, ...point(w, start, out), ...point(w, end, out))
}

// Build a real projection with glazing on the returns. Each span of the
// bow window has its own normal, including the outermost panes.
export function bay(w: Wall, profile: Point[], base: number, top: number, color: number, parts: Part[]) {
  const p = profile.map(([u, v]) => point(w, u, v))
  shell(w.b, parts, p, base, top, color)
  roof(w.b, p, base, color)
  return p.slice(1).map((end, i) => new Wall(w.b, ...p[i], ...end))
}

export function bow(w: Wall, parts: Part[], u: number, span: number, bottom: number, top: number,
  paint: number, count = 3) {
  const stops = count === 3 ? [0, 0.21, 0.79, 1] : count === 4 ? [0, 0.25, 0.5, 0.75, 1] : [0, 0.2, 0.4, 0.6, 0.8, 1]
  const profile: Point[] = [[u - span / 2, -0.03]]
  for (const t of stops) profile.push([u + span * (t - 0.5), 0.38 + 0.53 * Math.sin(t * Math.PI)])
  profile.push([u + span / 2, -0.03])
  return bay(w, profile, bottom, top, paint, parts).slice(1, -1)
}

export function archedLight(w: Wall, u: number, y: number, span: number, trim: number, pointed = false) {
  const rise = pointed ? 1.05 : Math.min(0.78, span * 0.43)
  const spring = y + 2.14 - rise
  arch(w, u, y, span / 2, spring - y, rise, 0.083, trim, slate, pointed)
  w.ledge(trim, u, spring, span, 0.052, 0.054, 0.13)
  w.ledge(trim, u, y, span + 0.15, 0.08, 0.19, 0.12)
  for (const side of [-1, 1]) {
    if (span > 1.6) w.ledge(trim, u + side * span * 0.24, y + 0.95, 0.079, 1.9, 0.057, 0.139)
    else w.b.rod(trim, w.pt(u, spring, 0.12), w.pt(u + side * span * 0.36, spring + rise * 0.68, 0.12), 0.041)
  }
  w.ledge(trim, u, y + 1.06, 0.043, 2.12, 0.041, 0.13)
}

export function roundel(w: Wall, u: number, y: number, radius: number, sides: number, out: number) {
  const edge = (i: number) => {
    const t = 2 * Math.PI * i / sides
    return w.pt(u + radius * Math.cos(t), y + radius * Math.sin(t), out)
  }
  for (let i = 0; i < sides; i++) {
    w.b.triangle('flat', slate, w.pt(u, y, out), edge(i), edge(i + 1))
    w.b.rod(ivory, edge(i), edge(i + 1), 0.09)
  }
}

export function palm(w: Wall, u: number, d: number, h: number, scale = 1) {
  const [x, , z] = w.pt(u, 0, d),
    y = w.b.at(x, z)
  w.b.post(0x70533b, x, y - 0.22, z, h, 0.43 * scale)
  for (let i = 0; i < 39; i++) {
    const a = i * 2.4,
      r = (1.8 + Math.cos(i) * 0.54) * scale
    const point = (s: number, offset: number): V => [
      x + Math.cos(a) * r * s - Math.sin(a) * offset,
      y + h + scale * (1.1 * Math.sin(s * 2.36) - s * s * ((i % 8) - 2) * 0.45),
      z + Math.sin(a) * r * s + Math.cos(a) * offset,
    ]
    for (let k = 0; k < 5; k++) {
      const t = k / 5
      const size = (s: number) => scale * (0.23 * Math.sin(s * Math.PI) + 0.033)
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

export function paneled(w: Wall, x: number, span: number, floor: number, trim: number, enamel = 0xe0dbcf, columns: 2 | 3 = 2) {
  garage(w, x, floor, span, enamel, false)
  for (let k = 0; k <= 4; k++) w.ledge(trim, x, floor + k * 0.55, span, 0.085, 0.054, 0.094)
  for (let i = 0; i <= columns; i++) w.ledge(trim, x + span * (i / columns - 0.5), floor + 1.08, 0.09, 2.24, 0.054, 0.094)
}

export function tileEdge(face: Wall, y: number) {
  face.ledge(0x9c5040, face.len / 2, y, face.len + 0.06, 0.18, 0.42, 0.12)
  const n = Math.round(face.len / 0.19)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * face.len / n
    face.b.rod(i % 2 ? 0xb6664d : 0xae5641, face.pt(x, y + 0.18, -0.06), face.pt(x, y + 0.03, 0.34), 0.129)
  }
}

// Several of the sliding windows have no upper transom. The horizontal
// rail on the remaining sashes is given as a distance above the sill.
export function sash(w: Wall, u: number, y: number, width: number, height: number, panes: number,
  rail = 0, trim = ivory, out = 0) {
  const left = u - width / 2
  w.face('flat', trim, left, y, width, height, out + 0.025)
  w.face('flat', slate, left + 0.072, y + 0.07, width - 0.144, height - 0.14, out + 0.041)
  for (let i = 1; i < panes; i++) {
    const offset = panes === 3 ? (i === 1 ? 0.23 : 0.77) : i / panes
    w.face('flat', trim, left + width * offset - 0.027, y, 0.054, height, out + 0.057)
  }
  if (rail) w.ledge(trim, u, y + rail, width, 0.052, 0.052, out + 0.071)
  w.ledge(trim, u, y, width + 0.083, 0.071, 0.17, out + 0.069)
}
