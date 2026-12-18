import { Batch, roof, Wall, type Building } from './geometry'
import { sloatWings } from './sloatPlan'

// Local elevations in meters. The three entrances and setbacks face Sloat.
// Rear elevations, window spacing and the roof pitches are approximations.
const limestone = 0xd3b28a
const ochre = 0xbe9569
const terra = 0xa15b41
const slate = 0x686468
const metal = 0x373834
const glass = 0x36494e

function panes(
  w: Wall,
  x: number,
  bottom: number,
  width: number,
  height: number,
  nx: number,
  ny: number,
  out: number,
) {
  const left = x - width / 2
  w.face('flat', metal, left - 0.07, bottom - 0.07, width + 0.14, height + 0.14, out)
  w.face('flat', glass, left, bottom, width, height, out + 0.02)
  w.face(
    'flat',
    height < 2 ? 0x536168 : 0x414f56,
    left,
    bottom + height * 0.55,
    width,
    height * 0.45,
    out + 0.03,
  )
  for (let i = 1; i < nx; i++)
    w.face('flat', 0x76736c, left + (width * i) / nx - 0.035, bottom, 0.07, height, out + 0.04)
  for (let i = 1; i < ny; i++)
    w.face('flat', 0x76736c, left, bottom + (height * i) / ny - 0.035, width, 0.07, out + 0.05)
}

function gable(w: Wall, y: number, color: number) {
  const half = w.len / 2
  w.b.triangle('flat', color, w.pt(0, y), w.pt(w.len, y), w.pt(half, y + 1.2))
  const ridge = w.pt(half, y + 1.2, 0.44)
  for (const x of [-0.32, w.len + 0.32]) {
    const eave = w.pt(x, y - 0.08, 0.44)
    w.b.rod(0xefe1bd, eave, ridge, 0.16, 'matte', 'box')
    const back = w.pt(x, y - 0.08, -4.2)
    const crest = w.pt(half, y + 1.2, -4.2)
    if (x < 0) w.b.quad('flat', slate, eave, ridge, crest, back)
    else w.b.quad('flat', slate, ridge, eave, back, crest)
  }
  for (let i = -1; i <= 1; i++) w.face('flat', metal, half + i * 0.85 - 0.34, y + 0.05, 0.68, 0.35, 0.05)
}

function plinth(w: Wall, ground: number, top: number) {
  w.face('flat', slate, 0, ground, w.len, top - ground)
  // Horizontal masonry courses visible below the stucco.
  for (let y = top - 0.32; y > ground; y -= 0.32) w.face('flat', 0x7a7372, 0, y, w.len, 0.017, 0.012)
}

function planter(w: Wall, u: number, width: number, out: number) {
  const [x, , z] = w.pt(u, 0, out)
  const y = w.b.at(x, z)
  w.ledge(0xb39b84, u, y + 0.23, width, 0.66, 0.99, out)
  for (let i = 0.45; i < width; i += 0.78)
    w.b.solid(
      'crown',
      i < 2 ? 0x59633d : 0x707445,
      ...w.pt(u + i - width / 2, y + 0.76, out),
      1.03,
      0.72,
      0.91,
      i,
    )
}

// The low end at 46th has a projecting red bay over a solid pier. It
// reaches only about 19.5 m elevation, below the main 26.5 m roof.
function eastEnd(w: Wall, edge: number, ground: number, top: number) {
  const belt = top - 5.9
  plinth(w, ground, belt)
  w.face('flat', ochre, 0, belt, w.len, top - belt)
  if (edge === 1) {
    panes(w, 3.4, belt - 4.98, 5.64, 4.93, 4, 2, 0.05)
    panes(w, 3.2, belt + 1, 1, 1.6, 1, 1, 0.04)
    w.ledge(terra, w.len - 1.81, belt + 2.95, 4.4, 5.92, 1.35, 0.59)
  } else if (edge === 2) {
    for (const x of [1.7, 4.1]) panes(w, x, belt - 3.85, 0.72, 1.1, 1, 1, 0.04)
    w.ledge(terra, 1.85, belt + 2.95, 4.7, 5.92, 0.65, 0.27)
  }
  if (edge === 1 || edge === 2) {
    for (const y of [belt + 0.67, belt + 3.45])
      panes(w, edge === 1 ? w.len - 1.83 : 1.67, y, 2.42, 1.79, 3, 2, edge === 1 ? 1.29 : 0.64)
  }
}

function portico(w: Wall, base: number, top: number) {
  const x = w.len / 2
  panes(w, x, base + 0.14, 6.5, top - base - 0.4, 6, 3, 0.05)
  w.ledge(0x544635, x, top, 8, 0.39, 5, 2.25)
  w.ledge(0xb59775, x, top + 0.21, 8.18, 0.12, 5.1, 2.25)
  for (const sign of [-1, 1]) {
    const foot = x + sign * 2.6
    w.b.rod(metal, w.pt(foot, base - 0.45, 2.9), w.pt(foot + sign, top, 4.22), 0.32)
    w.b.rod(metal, w.pt(foot, base - 0.45, 2.9), w.pt(foot, top, 1.1), 0.22)
  }
}

export function sloatCourt(batch: Batch, lot: Building) {
  const group = sloatWings.get(lot.id)
  if (!group) return false
  const { id, p, base, top } = lot
  const wing = lot.top === group[0].top
  const west = id === '0009292'
  const middle = id === '0003601'
  const belt = base + 7.8
  const ground = Math.min(...p.map(([x, z]) => batch.at(x, z))) - 1
  roof(batch, p, top, 0x918a81)
  if (wing) {
    const w = new Wall(batch, ...p[0], ...p[1])
    // Low, pale mechanical enclosures centered on each measured roof.
    const [x, z] = p.reduce(([x, z], [u, v]) => [x + u / p.length, z + v / p.length], [0, 0])
    batch.box(0xe0dcd0, x, top + 0.54, z - 2.3, 5.5, 1.1, 10.9, -0.151)
    if (west) {
      w.ledge(0xffefd2, w.len - 0.89, top - 4.9, 1.55, 8.78, 0.2, 0.57)
      planter(w, w.len - 0.94, 2.8, 1.4)
    }
  }
  for (const [i, a] of p.entries()) {
    const w = new Wall(batch, ...a, ...p[(i + 1) % p.length])
    const x = w.len / 2
    if (!wing && !middle && !west) {
      eastEnd(w, i, ground, top)
      continue
    }
    if (!wing && top < 18) {
      plinth(w, ground, top)
      if (west && i === 0) portico(w, base, top)
      else if (!west && i < 2) {
        for (const sign of [-1, 1])
          panes(w, x + (sign * w.len) / 4, base + 0.27, w.len / 2 - 1.1, 2.55, 2, 1, 0.04)
        if (i === 1) planter(w, 2.6, 4.16, 0.86)
      }
      w.ledge(0x99948b, x, top, w.len, 0.18, 0.22)
      continue
    }
    const corner = wing && (west ? i === 0 : middle ? i <= 1 : i <= 2)
    const color = middle || (west ? i === 2 : i === 2 || i === 7) ? terra : corner ? limestone : ochre
    plinth(w, ground, belt)
    if (wing && !west && !middle && i === 3) {
      panes(w, 4.6, base + 0.56, 6.1, 4.35, 4, 2, 0.05)
      for (const u of [10.5, 21, 32]) panes(w, u, base + 0.1, 1.23, 2.7, 1, 2, 0.04)
    } else if (corner) {
      const width = Math.min(w.len * 0.68, 5.4)
      panes(w, x, base + 0.15, width, 7.12, Math.ceil(width / 1.15), 3, 0.04)
      if (west || (middle && i === 1)) panes(w, x, base + 0.08, 2.5, 2.45, 2, 1, 0.12)
    } else if (wing && w.len > 7) {
      const n = Math.floor(w.len / 5)
      for (let j = 0; j < n; j++)
        panes(
          w,
          ((j + 0.5) * w.len) / n,
          base + 1.2,
          j % 3 ? 1.4 : 3.5,
          j % 3 ? 1.4 : 3.6,
          j % 3 ? 1 : 3,
          2,
          0.04,
        )
    }
    const out = corner ? 0.42 : 0
    if (out) w.ledge(color, x, (belt + top) / 2, w.len, top - belt, out, out / 2)
    else w.face('flat', color, 0, belt, w.len, top - belt)
    w.ledge(0x67533f, x, top, w.len + 0.18, 0.17, out + 0.83, out / 2)
    if (wing && ((west && i === 0) || (!middle && !west && i === 0))) gable(w, top, color)
    const bays = middle && i === 1 ? 3 : Math.max(1, Math.round(w.len / 3.85))
    for (let j = 0; j < bays; j++) {
      const width = w.len / bays
      const u = (j + 0.5) * width
      const accent = wing && bays > 3 && j % 3 === 1
      if (accent) w.ledge(terra, u, (top + belt) / 2, width - 0.2, top - belt, 0.28, 0.13)
      for (let level = 0; level < 3; level++) {
        const y = belt + ((top - belt) * (level + 0.22)) / 3
        panes(w, u, y, Math.min(width * 0.61, 2.22), 1.82, 2, 2, accent ? 0.3 : out + 0.025)
      }
    }
  }
  return true
}
