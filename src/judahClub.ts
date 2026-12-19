import type { MeshLambertMaterial } from 'three'
import { Wall, type Batch, type Building } from './geometry'
import { arch, bay, garage, ivory, panel, point, shell, volume, windowPane, type Part } from './houseDetails'
import { entry, hood, shopWindow } from './judahShops'
import { recordProfile } from './surveyLevels'
import { artwork } from './waterfrontGeometry'

// North frontage, 30th to 31st. Heights are absolute elevations from
// the USGS 2023 scan. See docs/city-survey.md for the street references.
const trim = 0xece5db,
  tile = 0x8a3337,
  metal = 0x343337

function gym(w: Wall, parts: Part[], owned: MeshLambertMaterial[], near: boolean) {
  const width = w.len,
    mid = width / 2
  const blue = 0x47628b,
    red = 0x9d4954
  w.face('flat', tile, 0, 65.7, width, 1.66, 0.025)
  for (const [u, span, n] of [
    [5.15, 8.06, 6],
    [13.18, 3.12, 2],
  ]) {
    shopWindow(w, u, span, 67.16, 69.62, n, metal)
    if (near)
      for (let i = 0; i < n; i++) {
        const left = u - span / 2 + (i * span) / n + 0.063
        w.face('flat', i % 2 ? 0xc8c4c2 : 0xb7b4b5, left, 67.29, span / n - 0.138, 2.18, 0.076)
        for (let j = 0; j < 18; j++)
          w.face('flat', 0x9e9a9a, left, 67.35 + j * 0.12, span / n - 0.138, 0.016, 0.08)
      }
  }
  w.face('flat', metal, 9.27, 66.11, 2.17, 3.55, 0.04)
  for (const x of [9.83, 10.86]) entry(w, x, 1.015, 2.64, 0x263963, 0.036)
  hood(w, parts, width + 0.13, mid, 69.61, 0.16, 0.63, trim)
  w.face('flat', red, 0, 69.77, width, 2.01, 0.033)
  w.face('flat', blue, 0, 71.78, width, 0.93, 0.036)
  for (const y of [69.85, 71.13, 71.57, 71.76]) w.ledge(trim, mid, y, width, 0.061, 0.108, 0.09)
  for (const x of [0.55, width - 0.55]) w.ledge(trim, x, 70.53, 0.54, 1.09, 0.11, 0.1)
  if (!near || typeof document === 'undefined') return
  const key = artwork(w.b, 'american-gymnastics', 2048, 384, (ctx) => {
    ctx.fillStyle = '#fff9ea'
    ctx.font = 'bold 132px Georgia'
    ctx.textAlign = 'center'
    ctx.fillText('AMERICAN GYMNASTICS CLUB', 1024, 317, 1750)
    for (let i = 0; i < 25; i++) {
      ctx.beginPath()
      for (let j = 0; j < 10; j++) {
        const a = (j * Math.PI) / 5 - Math.PI / 2,
          r = j % 2 ? 15 : 36
        ctx.lineTo(((i + 0.5) * 2048) / 25 + r * Math.cos(a), 60 + r * Math.sin(a))
      }
      ctx.fill()
    }
  })
  owned.push(w.b.materials[key] as MeshLambertMaterial)
  w.face(key, 0xffffff, 0, 69.77, width, 2.94, 0.11)
}

function pink(w: Wall, parts: Part[], near: boolean) {
  const rose = 0xb47569
  shopWindow(w, w.len / 2, 6.88, 67.31, 69.65, 6)
  entry(w, 5.12, 1.32, 2.54, metal, 0.044)
  for (const u of [2.06, 13.26]) {
    w.ledge(0x71645c, u, 67.17, 2.92, 0.62, 0.54, 0.35)
    for (let j = -2; j <= 2; j++)
      w.b.solid('crown', 0x556039, ...w.pt(u + j * 0.55, 67.89, 0.35), 0.76, 0.93, 0.72)
  }
  const span = w.len / 4
  for (let n = 0; n < 4; n++) {
    const x = span * (n + 0.5),
      depth = n === 0 ? 0.29 : n === 2 ? 0.96 : 0.64
    const top = n === 0 ? 73.46 : 73.94
    hood(w, parts, span - 0.02, x, 69.62, top - 69.62, depth + 0.06, rose)
    const face = panel(w, n * span, (n + 1) * span, depth)
    for (const offset of [-0.81, 0, 0.81])
      windowPane(face, span / 2 + offset, 70.57, 0.74, 2.13, 1, 0, 0xe1b9a0)
    face.ledge(0xbb9880, span / 2, 72.93, span, 0.083, 0.77, 0.29)
    if (near)
      for (let j = 0; j < 15; j++)
        face.ledge(0xffecdb, ((j + 0.5) * span) / 15, 72.85, 0.066, 0.134, 0.84, 0.32)
    if (n === 2) for (const u of [0.26, span - 0.26]) face.ledge(rose, u, 73.95, 0.48, 0.49, 0.42, -0.19)
  }
}

function peach(w: Wall, lot: Building, parts: Part[]) {
  const stucco = 0xe6bf95
  const side = point(w, 3.21, -12.66)
  const left = point(w, 3.21, 0)
  shell(w.b, parts, [lot.p[0], lot.p[1], lot.p[2], side, left, lot.p[10]], 64, 76.86, stucco, 0xb7b3b3)
  shell(w.b, parts, [side, lot.p[3], lot.p[4], left], 64, 71.12, tile, 0x898488)
  shopWindow(w, 1.13, 1.88, 68.29, 70.02, 2)
  entry(w, 2.64, 1.02, 2.42, metal)
  w.ledge(tile, 1.61, 70.53, 3.22, 0.59, 0.47, 0.21)
  for (const u of [4.38, 9.33]) entry(w, u, 1.14, 2.29, 0x72523f)
  shopWindow(w, 6.81, 3.76, 68.23, 69.82, 2, 0xaea79e)
  w.ledge(tile, 6.81, 67.81, 3.79, 0.86, 0.25, 0.13)
  for (const [x, y] of [
    [5.03, 70.26],
    [9.94, 73.42],
  ]) {
    const faces = bay(
      w,
      [
        [x - 1.71, 0],
        [x - 0.67, 0.89],
        [x + 0.67, 0.89],
        [x + 1.71, 0],
      ],
      y,
      77.07,
      stucco,
      parts,
    )
    for (const f of faces)
      for (let bottom = y + 0.27; bottom < 76; bottom += 3.16)
        windowPane(f, f.len / 2, bottom, f.len - 0.25, 1.86, 1, 0, 0x674f3f)
  }
  for (const u of [8.91, 10.92]) windowPane(w, u, 71.42, 0.99, 1.51, 1, 0, stucco)
  arch(w, 10.8, 67.29, 0.76, 2.32, 0.77, 0.06, ivory, 0x3d2a22)
  for (let j = 0; j < 6; j++) w.face('flat', 0x806452, 10.11, 67.45 + j * 0.14, 1.38, 0.049, 0.096)
}

function thirtieth(w: Wall, lot: Building, parts: Part[], near: boolean) {
  const pink = 0xc49284,
    stone = 0x90574d
  const side = new Wall(w.b, ...lot.p[1], ...lot.p[2])
  const start = point(w, 1, 0)
  shell(w.b, parts, [start, ...lot.p.slice(1, 7), point(w, 1, -8.51)], 62, 77.59, pink, 0xa8a6a1)
  for (const [face, edge, length] of [
    [w, 1, w.len - 1],
    [side, 0, side.len],
  ] as const) {
    face.face('flat', stone, edge, 64, length, 4.58, 0.012)
    face.ledge(trim, edge + length / 2, 77.51, length + 0.32, 0.19, 0.83, 0.21)
  }
  w.face('flat', 0xe1c7b7, 11.55, 68.54, 3.44, 8.94, 0.044)
  windowPane(w, 14.21, 66.72, 1.99, 1, 2, 0.075)
  for (const u of [3.62, 8.23]) garage(w, u, w.b.at(...point(w, u, 0)), 4.39, 0xddcac2, true)
  for (const u of [2.59, 7.45]) {
    const faces = bay(
      w,
      [
        [u - 1.51, 0],
        [u - 1.51, 0.97],
        [u + 1.51, 0.97],
        [u + 1.51, 0],
      ],
      71.17,
      77.46,
      pink,
      parts,
    )
    for (const face of faces)
      for (const y of [71.75, 74.63])
        windowPane(face, face.len / 2, y, face.len - 0.41, 1.51, face.len > 1 ? 3 : 1)
  }
  for (const [x, width] of [
    [3.93, 2.92],
    [7, 1.89],
  ])
    windowPane(w, x, 68.99, width, 1.51, 2)
  for (const u of [5.16, 19.87]) side.ledge(0xe4cdbf, u, 73.02, 3.42, 8.75, 0.14, 0.042)
  for (const y of [68.99, 71.75, 74.63]) {
    windowPane(w, 10.11, y, 1.96, 1.48, 2)
    windowPane(w, 16.78, y, 2.61, 1.51, 3)
    for (const u of [1.82, 5.16, 8.89, 12.54, 16.14, 19.87, 23.81])
      windowPane(side, u, y, 2.41, 1.54, 2, u === 5.16 || u === 19.87 ? 0.13 : 0)
    if (near) {
      side.ledge(metal, 12.54, y - 0.22, 2.73, 0.079, 0.83, 0.43)
      side.ledge(metal, 12.54, y + 0.62, 2.73, 0.054, 0.054, 0.82)
      for (let j = -7; j <= 7; j++) side.ledge(metal, 12.54 + j * 0.18, y + 0.21, 0.036, 0.84, 0.036, 0.82)
      if (y > 69)
        for (const v of [0.52, 0.82])
          w.b.rod(metal, side.pt(11.33, y - 2.85, v), side.pt(13.73, y - 0.22, v), 0.069)
    }
  }
  for (const x of [5.64, 10.91]) garage(side, x, w.b.at(...point(side, x, 0)), 5.01, 0xddd4ce, true)
  entry(side, 14.67, 1.32, 2.71, metal, 0.049)
}

function thirtyFirst(w: Wall, lot: Building, parts: Part[]) {
  const cream = 0xe8d6cb
  // The wall is behind the canopy, and the narrow tower stands back
  // from the sidewalk along 31st.
  const edge = panel(w, 1.01, w.len, -1.67)
  const side = new Wall(w.b, ...point(w, 1.01, -17.31), ...point(w, 1.01, -1.67))
  shell(
    w.b,
    parts,
    [lot.p[0], point(w, 1.01, -17.31), point(w, 1.01, -1.67), point(w, w.len, -1.67)],
    65,
    73.37,
    cream,
    0xaaa5a1,
  )
  const span = edge.len,
    mid = span / 2
  edge.face('flat', tile, 0, 67.2, span, 3.92, 0.032)
  for (const u of [2.4, mid, span - 2.4]) shopWindow(edge, u, 3.7, 68.55, 71.19, 2, metal)
  entry(edge, mid - 0.99, 1.36, 2.58, trim, 0.045)
  edge.ledge(cream, mid, 73.4, span, 0.72, 0.37, -0.14)
  for (const s of [-1, 1]) {
    const p = edge.pt(mid + s * 2.11, 74.17, 0.081),
      q = edge.pt(mid, 74.62, 0.081)
    const a = edge.pt(mid + s * 2.11, 73.73, 0.081),
      d = edge.pt(mid, 73.73, 0.081)
    if (s < 0) w.b.quad('flat', cream, a, d, q, p)
    else w.b.quad('flat', cream, p, q, d, a)
    w.b.rod(tile, p, q, 0.14)
    w.b.rod(tile, a, p, 0.14)
    edge.ledge(tile, mid + (s * (mid + 2.11)) / 2, 73.73, mid - 2.11, 0.14, 0.18, 0.04)
  }
  const y = (u: number) => 71.31 + 0.63 * Math.max(0, 1 - ((u - mid) / 2.26) ** 2)
  for (let j = 0; j < 24; j++) {
    const x = (j * span) / 24,
      l = x + span / 24
    for (const [low, high, tint] of [
      [0, 0.11, tile],
      [0.11, 0.4, cream],
      [0.4, 0.49, metal],
    ]) {
      const pt = (u: number, h: number) => edge.pt(u, y(u) + h, 2.07)
      w.b.quad('flat', tint, pt(x, low), pt(l, low), pt(l, high), pt(x, high))
    }
    w.b.quad(
      'flat',
      0x94857e,
      edge.pt(x, y(x) + 0.48, 2.07),
      edge.pt(l, y(l) + 0.48, 2.07),
      edge.pt(l, y(l) + 0.48, 0),
      edge.pt(x, y(x) + 0.48, 0),
    )
  }
  parts.push(volume(edge, mid, 1.04, span, 2.07, 71.31, 72.43))
  // Carry the corner pier back across the roof and down to the marquee.
  edge.ledge(cream, 0.94, 73.96, 1.88, 4.44, 3.88, -0.81)
  parts.push(volume(edge, 0.94, -0.81, 1.88, 3.88, 71.74, 76.18))
  for (const x of [0.34, 1.73]) edge.ledge(tile, x, 74.05, 0.16, 4.36, 0.22, 1.17)
  side.ledge(tile, side.len - 2.3, 74.07, 0.15, 4.24, 0.19, 0.052)
  side.ledge(tile, side.len / 2, 72.9, side.len, 0.32, 0.089, 0.04)
  side.face('flat', 0xb1a199, 0, 67, side.len, 4.71, 0.03)
}

export function judahClub(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const p = lot.p,
    parts: Part[] = []
  if (lot.id === '0007804' && p.length === 4 && p[0][0] === -7488.42) {
    const w = new Wall(b, ...p[2], ...p[3])
    const front = panel(w, 0, w.len + 1.01, 0)
    shell(
      b,
      parts,
      [p[0], p[1], p[2], point(front, front.len, 0), point(front, front.len, -8.45), point(w, w.len, -8.45)],
      62,
      72.71,
      0xa55a60,
      0x999b9d,
    )
    gym(front, parts, owned, near)
  } else if (lot.id === '0008032' && p.length === 9 && p[0][0] === -7521.74) {
    shell(b, parts, p, 63, 73.28, 0xb77b72, 0xa5a4a4)
    pink(new Wall(b, ...p[0], ...p[1]), parts, near)
  } else if (lot.id === '0051087' && p.length === 11 && p[0][0] === -7520.68) {
    peach(new Wall(b, ...p[4], ...p[10]), lot, parts)
  } else if (lot.id === '0007664' && p.length === 8 && p[0][0] === -7491.44) {
    thirtieth(new Wall(b, ...p[0], ...p[1]), lot, parts, near)
  } else if (lot.id === '0018015' && p.length === 4 && p[0][0] === -7531.72) {
    thirtyFirst(new Wall(b, ...p[2], ...p[3]), lot, parts)
  } else return
  return recordProfile(lot, parts)
}
