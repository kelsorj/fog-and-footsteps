// East Peralta between Samoset and Esmeralda. The survey rings
// extend into the sidewalk. Move the walls back to the measured fronts.
import { type Batch, type Building, type V, Wall, cell, roof } from './geometry'
import { ivory, point, panel, shell, volume, type Part } from './houseDetails'
import { type Access } from './portalSteps'
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three'
import { recordProfile } from './surveyLevels'

const homes = {
  '0125732': {
    at: [-772.15, 5245.85],
    vertices: 4,
    wall: 2,
    end: 1,
    top: 77.09,
    front: 1.223,
    left: 1.194,
    right: 1.166,
    ceiling: 73.889,
    cap: 77.768,
    paint: 0xe7e7d6,
    gate: true,
    entries: [[5.898, 71.518, 1.418, 0.321, 'white']],
    drives: [[1.851, 71.376, 2.763]],
  },
  '0100818': {
    at: [-769.1, 5253.04],
    vertices: 10,
    wall: 2,
    end: 1,
    top: 77.33,
    front: 1.731,
    left: 1.644,
    right: 1.681,
    ceiling: 74.032,
    cap: 77.688,
    paint: 0xdfdfc5,
    gate: true,
    entries: [[1.583, 71.612, 1.577, 0.643, 'silver']],
    drives: [[5.745, 71.668, 2.731]],
  },
  '0139712': {
    at: [-785.84, 5252.21],
    vertices: 10,
    wall: 0,
    end: 1,
    top: 77.53,
    front: 1.379,
    left: 1.233,
    right: 1.271,
    ceiling: 74.153,
    cap: 78.062,
    paint: 0xefefea,
    gate: true,
    entries: [[1.512, 71.809, 1.541, 0.831, 'black']],
    drives: [[5.558, 71.786, 2.717]],
  },
  '0138408': {
    at: [-774.05, 5268.39],
    vertices: 10,
    wall: 2,
    end: 1,
    top: 77.49,
    front: 1.344,
    left: 1.221,
    right: 1.181,
    ceiling: 74.191,
    cap: 77.617,
    paint: 0xb8c4c1,
    gate: false,
    entries: [[1.625, 71.841, 1.709, 0.683, 'dark']],
    drives: [[5.857, 71.806, 2.783]],
  },
  '0125675': {
    at: [-774.54, 5276.09],
    vertices: 4,
    wall: 2,
    end: 1,
    top: 77.43,
    front: 1.692,
    left: 1.446,
    right: 1.565,
    ceiling: 74.176,
    cap: 77.809,
    paint: 0xefd7c6,
    gate: false,
    entries: [[1.658, 71.838, 1.482, 0.715, 'brown']],
    drives: [[5.611, 71.724, 2.831]],
  },
  '0133016': {
    at: [-775.41, 5283.55],
    vertices: 4,
    wall: 2,
    end: 1,
    top: 77.26,
    front: 1.334,
    left: 1.017,
    right: 1.262,
    ceiling: 74.057,
    cap: 77.867,
    paint: 0xbacfe0,
    gate: true,
    entries: [[1.395, 71.724, 1.437, 0.687, 'teal']],
    drives: [[5.668, 71.548, 2.724]],
  },
  '0123684': {
    at: [-776.07, 5291.39],
    vertices: 4,
    wall: 2,
    end: 1,
    top: 77.03,
    front: 1.345,
    left: 1.113,
    right: 1.278,
    ceiling: 73.853,
    cap: 77.443,
    paint: 0xeee5b5,
    gate: true,
    entries: [[1.812, 71.457, 1.585, 0.621, 'black']],
    drives: [[6.157, 71.217, 2.804]],
  },
  '0132746': {
    at: [-788.92, 5290.53],
    vertices: 4,
    wall: 0,
    end: 1,
    top: 76.67,
    front: 1.681,
    left: 1.037,
    right: 1.367,
    ceiling: 73.476,
    cap: 77.109,
    paint: 0xa9dbca,
    gate: false,
    entries: [[1.28, 71.075, 1.397, 0.769, 'yellow']],
    drives: [[5.465, 70.938, 2.723]],
  },
  '0151371': {
    at: [-779.3, 5306.33],
    vertices: 4,
    wall: 2,
    end: 1,
    top: 76.34,
    front: 1.641,
    left: 1.158,
    right: 1.507,
    ceiling: 73.151,
    cap: 76.845,
    paint: 0xbcc3c3,
    gate: false,
    entries: [[1.617, 70.81, 1.463, 0.781, 'dark']],
    drives: [[5.649, 70.603, 2.782]],
  },
  '0153185': {
    at: [-789.63, 5305.32],
    vertices: 6,
    wall: 0,
    end: 3,
    top: 76.0,
    front: 1.369,
    left: 0.711,
    right: 1.237,
    ceiling: 72.752,
    cap: 76.312,
    paint: 0x8f936a,
    gate: true,
    entries: [[1.652, 70.462, 1.488, 0.622, 'silver']],
    drives: [[5.544, 70.262, 2.749]],
  },
  '0140316': {
    at: [-790.66, 5312.93],
    vertices: 4,
    wall: 0,
    end: 1,
    top: 75.6,
    front: 1.429,
    left: 1.121,
    right: 1.306,
    ceiling: 72.426,
    cap: 76.071,
    paint: 0xeadfc5,
    gate: true,
    entries: [[1.328, 70.111, 1.341, 0.567, 'black']],
    drives: [[5.753, 69.886, 2.593]],
  },
  '0151090': {
    at: [-780.67, 5321.5],
    vertices: 4,
    wall: 1,
    end: 1,
    top: 75.26,
    front: 1.589,
    left: 1.451,
    right: 1.061,
    ceiling: 72.005,
    cap: 75.903,
    paint: 0x848d91,
    gate: false,
    entries: [[6.151, 69.535, 1.518, 0.832, 'charcoal']],
    drives: [[1.778, 69.72, 2.722]],
  },
} as const
type Site = keyof typeof homes
const dark = 0x272c31
function mass(
  g: Wall,
  parts: Part[],
  color: number,
  l: number,
  r: number,
  back: number,
  front: number,
  y: number,
  h: number,
) {
  const x = (l + r) / 2,
    d = (back + front) / 2
  g.ledge(color, x, y + h / 2, r - l, h, front - back, d)
  parts.push(volume(g, x, d, r - l, front - back, y, y + h))
}

function glass(g: Wall, x: number, y: number, w: number, h: number, trim: number, bars: number[], pattern = 51) {
  const l = x - w / 2
  const [u, v, r] = cell(pattern)
  g.face('flat', trim, l, y, w, h, 0.033)
  g.face('glass', 0xc6d9eb, l + 0.055, y + 0.056, w - 0.11, h - 0.112, 0.046, [
    u + 0.014,
    v + 0.012,
    r - 0.014,
    v + 0.077,
  ])
  for (const ratio of bars) g.face('flat', trim, l + w * ratio - 0.022, y, 0.044, h, 0.063)
  g.ledge(trim, x, y, w + 0.018, 0.043, 0.097, 0.052)
}
function boards(g: Wall, y: number, h: number, tint: number, u = 0, r = g.len, vertical = false) {
  if (vertical) for (let x = u + 0.106; x < r - 0.014; x += 0.114) g.face('flat', tint, x, y, 0.013, h, 0.012)
  else for (let t = y + 0.166; t < y + h; t += 0.166) g.face('flat', tint, u, t, r - u, 0.014, 0.013)
}

// Door and panel colors, columns, rows and the backlit row from the bottom.
// A single row marks a vertically planked door.
const garages: Record<Site, [number, number, number, number, number]> = {
  '0125732': [0xdfe1d9, ivory, 2, 5, 4],
  '0100818': [0xdadad5, ivory, 4, 4, 4],
  '0139712': [0xc9c8c5, 0xf3f0ec, 12, 1, 0],
  '0138408': [0x9f865f, 0xd9bf94, 10, 1, 0],
  '0125675': [0xa96761, 0xd5887f, 9, 1, 0],
  '0133016': [0x879fb8, 0xd1deeb, 1, 4, 0],
  '0123684': [0x3f444b, 0x696c75, 3, 5, 4],
  '0132746': [0xece7ca, 0xafd0c7, 2, 5, 0],
  '0151371': [0xe6e4e1, ivory, 4, 4, 0],
  '0153185': [0x4f573c, 0x85865f, 1, 2, 0],
  '0140316': [0xb3a891, 0xd8cbbb, 1, 6, 0],
  '0151090': [0x3e483b, 0x53604b, 2, 5, 0],
}
function garage(g: Wall, id: Site, near: boolean) {
  const [x, y, w] = homes[id].drives[0],
    [frame, color, cols, rows, light] = garages[id]
  const h = 2.164
  const l = x - w / 2
  g.face('flat', dark, l - 0.053, y - 0.137, w + 0.106, h + 0.221, 0.028)
  g.face('flat', frame, l, y - 0.131, w, h + 0.131, 0.043)
  const trim = rows === 1 ? 0.008 : id === '0132746' ? 0.054 : 0.038
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const u = l + (w * i) / cols + trim,
        t = y + (h * j) / rows + trim
      g.face('flat', j + 1 === light ? 0x353b44 : color, u, t, w / cols - 2 * trim, h / rows - 2 * trim, 0.053)
      if (near && j + 1 !== light && ['0100818', '0151371', '0123684'].includes(id))
        g.face('flat', frame, u + 0.034, t + 0.033, w / cols - 2 * trim - 0.068, h / rows - 2 * trim - 0.066, 0.058)
    }
  if (id === '0151090' || id === '0153185')
    for (const offset of [-0.79, 0, 0.79]) {
      g.ledge(id === '0151090' ? ivory : 0x4a4d38, x + offset, y + 2.426, 0.124, 0.153, 0.178, 0.074)
    }
  if (id === '0125732' && near)
    for (const sign of [-1, 1]) {
      g.face('flat', 0xaaa99f, x + (w * sign) / 4 - 0.178, y + 0.147, 0.356, 0.118, 0.062)
      for (let k = 0; k < 4; k++)
        g.face('flat', 0x97958b, x + (w * sign) / 4 - 0.178, y + 0.154 + k * 0.028, 0.356, 0.01, 0.068)
    }
}
function entrance(g: Wall, id: Site, parts: Part[], near: boolean) {
  const { gate, ceiling, entries } = homes[id]
  const [x, y, w, inset, style] = entries[0],
    l = x - w / 2
  const f = panel(g, l, x + w / 2, -inset)
  const color = style === 'yellow' ? 0xdfc67c : style === 'brown' ? 0x8b5741 : style === 'charcoal' ? 0x565956 : dark
  f.face('flat', style === 'yellow' ? 0x709483 : 0x5b5f5b, 0, y - 0.146, w, ceiling - y + 0.146, 0.016)
  const width = Math.min(1.045, w * 0.744),
    u = w / 2 - width / 2
  f.face('flat', color, u, y - 0.129, width, 2.193, 0.037)
  if (near) {
    f.ledge(0xb79251, u + width - 0.098, y + 0.962, 0.071, 0.114, 0.079, 0.061)
    if (style === 'yellow') {
      for (let k = 0; k < 3; k++) f.face('flat', 0x303f42, u + 0.068 + k * 0.308, y + 1.643, 0.249, 0.247, 0.048)
      for (let k = 1; k < 6; k++) f.face('flat', 0xb79c5c, u + (k * width) / 6, y + 0.058, 0.012, 1.514, 0.049)
    } else if (style === 'charcoal') f.face('flat', 0x99988e, u + width * 0.351, y + 1.113, width * 0.298, 0.062, 0.052)
    else if (id === '0138408')
      for (let j = 0; j < 5; j++)
        f.face('flat', 0x677275, u + 0.044, y + 0.132 + j * 0.374, width * 0.412, 0.325, 0.046)
  }
  if (!gate) return
  parts.push(volume(g, x, 0.021, w, 0.048, y - 0.179, y + 2.218))
  const steel = style === 'white' ? ivory : style === 'silver' ? 0xbdbfbb : style === 'teal' ? 0x317e78 : 0x252a29
  for (const t of [0.063, 1.002, 2.177]) g.ledge(steel, x, y + t, w, 0.034, 0.039, 0.025)
  for (const j of [0, 1, 2, 3, 4, 5, 6, 7])
    g.ledge(steel, l + 0.047 + (j * (w - 0.094)) / 7, y + 1.11, 0.023, 2.154, 0.041, 0.021)
  if (!near) return
  if (style === 'silver') {
    for (let k = 0; k < 16; k++) {
      const a = (k * Math.PI) / 8
      g.b.rod(
        steel,
        g.pt(x, y + 1.041, 0.036),
        g.pt(x + 0.48 * w * Math.cos(a), y + 1.041 + 0.983 * Math.sin(a), 0.036),
        0.018,
      )
    }
  } else for (let j = 0; j < 10; j++) g.ledge(steel, x, y + 0.147 + 0.21 * j, w, 0.012, 0.02, 0.029)
}
// The blue front peaks above the entry and the white front over its garage.
// The other sloped roofs run parallel to the street.
function crown(f: Wall, id: Site, right: boolean, parts: Part[], near: boolean) {
  const { top, cap, paint } = homes[id],
    x = f.len / 2
  const peaked = id === '0133016' || id === '0139712'
  const hip = ['0125732', '0151371', '0151090'].includes(id)
  const tint = id === '0151090' ? 0x885740 : id === '0133016' ? 0x414f65 : 0x43454b
  if (!peaked && !hip) {
    const clipped = ['0132746', '0123684', '0140316'].includes(id)
    const finalHeight = cap - (clipped && right ? 0.142 : 0)
    mass(f, parts, paint, 0, f.len, -0.282, 0.049, top - 0.089, finalHeight - top + 0.089)
    f.ledge(id === '0153185' ? 0x64694f : ivory, x, finalHeight - 0.028, f.len, 0.056, 0.114, 0.024)
    if (id === '0153185') f.ledge(0x707355, x, top - 2.174, f.len, 0.047, 0.083, 0.029)
    return
  }
  const eave = top - 0.276
  const trim = id === '0133016' ? 0x384e6b : ivory
  if (peaked && right === (id === '0139712')) {
    const apex = f.pt(x, cap, 0.075)
    f.b.triangle('flat', paint, f.pt(0, eave, 0.075), f.pt(f.len, eave, 0.075), apex)
    for (const u of [0, f.len]) {
      const a = f.pt(u, eave, 0.075)
      f.b.quad('flat', tint, a, apex, f.pt(x, cap, -1.487), f.pt(u, eave, -1.487))
      f.b.rod(trim, a, apex, 0.084)
    }
    for (let j = 0; j < 8; j++) {
      const dx = f.len / 8
      parts.push(volume(f, dx * (j + 0.5), -0.706, dx, 1.562, eave, eave + ((cap - eave) * Math.min(j + 1, 8 - j)) / 4))
    }
  } else {
    const high = peaked ? cap - 0.241 : cap
    const p = (u: number, t: number) => f.pt(u, eave + (high - eave) * t, 0.075 - 1.562 * t)
    f.b.quad('flat', tint, p(0, 0), p(f.len, 0), p(f.len, 1), p(0, 1))
    f.face('flat', tint, 0, eave, f.len, 0.289, 0.023)
    for (let j = 0; j < 7; j++)
      parts.push(
        volume(f, x, 0.075 - (1.562 * (j + 0.5)) / 7, f.len, 1.562 / 7, eave, eave + ((high - eave) * (j + 1)) / 7),
      )
    if (near) for (let j = 1; j < 8; j++) f.b.rod(0x383535, p(0, j / 8), p(f.len, j / 8), 0.017)
  }
  f.ledge(trim, x, eave, f.len, 0.086, 0.129, 0.049)
}
// Sash detail and the small lights vary even across houses sharing the plan.
function room(f: Wall, id: Site, right: boolean, parts: Part[], near: boolean) {
  const { top, ceiling } = homes[id]
  const corner = id === '0151090',
    mint = id === '0132746',
    olive = id === '0153185'
  const light = (right && (mint || olive || id === '0151371')) || (corner && !right)
  const x = f.len / 2 + (light ? (right ? 0.384 : -0.322) : 0)
  const grid = ['0138408', '0139712', '0151090', '0125732'].includes(id)
  const w = corner ? 1.248 : olive ? 1.286 : id === '0138408' ? 1.886 : 1.556
  const h = corner ? 1.625 : 1.55
  const y = top - h - (grid ? 0.518 : 0.466)
  const trim = id === '0133016' ? 0x724e55 : id === '0138408' ? 0x69503d : id === '0125675' ? 0x604039 : ivory
  glass(
    f,
    x,
    y,
    w,
    h,
    trim,
    grid && id !== '0139712' ? [0.25, 0.5, 0.75] : [0.5],
    id === '0139712' ? 54 : right ? 57 : 53,
  )
  if (grid)
    for (let j = id === '0139712' ? 2 : 1; j < 6; j += id === '0139712' ? 2 : 1)
      f.face('flat', trim, x - w / 2, y + (j * h) / 6, w, j === 3 ? 0.053 : 0.018, 0.071)
  if (light) {
    const u = right ? 0.526 : f.len - 0.522
    glass(f, u, top - 1.016, 0.819, 0.589, trim, corner ? [0.333, 0.666] : [], 49)
    if (corner) f.face('flat', trim, u - 0.392, top - 0.741, 0.784, 0.025, 0.066)
  }
  if (id === '0151090' && right) {
    f.face('flat', 0xbcc3c2, 0, ceiling, f.len, top - ceiling, 0.009)
    for (const u of [0, f.len - 0.188])
      for (let j = 0; j < 9; j++) f.face('flat', 0x909c9b, u, ceiling + j * 0.324, 0.188, 0.288, 0.022)
  }
  if (mint && right) {
    f.ledge(dark, x, y - 0.032, w + 0.191, 0.067, 0.428, 0.171)
    f.ledge(dark, x, y + 0.472, w + 0.191, 0.032, 0.037, 0.386)
    for (const sign of [-1, 1])
      f.b.rod(dark, f.pt(x + (sign * w) / 2, y - 0.271), f.pt(x + (sign * w) / 2, y - 0.038, 0.356), 0.046)
    if (near)
      for (let j = 0; j < 12; j++)
        f.ledge(dark, x + (j / 11 - 0.5) * (w + 0.158), y + 0.211, 0.024, 0.521, 0.026, 0.378)
  }
  if (id === '0138408') {
    f.face('flat', 0x9b775b, 0, ceiling, f.len, 0.678, 0.023)
    for (let j = 0; j < 5; j++) f.ledge(0x62442f, (f.len * j) / 4, ceiling + 0.336, 0.064, 0.693, 0.094, 0.066)
    if (right)
      for (let j = 0; j < 3; j++)
        f.face('flat', 0xc0aa8d, 0.071 + (j * f.len) / 3, ceiling + 0.091, f.len / 3 - 0.142, 0.507, 0.051)
  }
  if (near && id === '0125675') boards(f, ceiling, top - ceiling, 0xd8baab)
  crown(f, id, right, parts, near)
}
// Carry one concrete slope between neighboring sills. Each recess still
// has its own walkable strip behind the wall and a flat center at the door.
function apron(g: Wall, id: Site, access?: Access) {
  const home = homes[id]
  const openings = [...home.drives, ...home.entries].sort((a, b) => a[0] - b[0])
  const run = 1.324
  for (const [index, [cx, sill, width, inset = 0]] of openings.entries()) {
    const before = openings[index - 1],
      after = openings[index + 1]
    const start = before ? (before[0] + before[2] / 2 + cx - width / 2) / 2 : 0
    const end = after ? (after[0] - after[2] / 2 + cx + width / 2) / 2 : g.len
    const left = before ? (before[1] + sill) / 2 : sill
    const right = after ? (after[1] + sill) / 2 : sill
    const points: V[] = [],
      indices: number[] = []
    const cols = 8
    for (let i = 0; i <= 9; i++) {
      const t = i === 0 ? 0 : (i - 1) / 8
      const d = i === 0 ? -inset : 0.386 + run * t
      for (let j = 0; j <= cols; j++) {
        const fraction = (j * 2) / cols - 1
        const x = cx + fraction * (fraction < 0 ? cx - start : end - cx)
        const fall = Math.max(0, Math.abs(fraction) * 1.5 - 0.5)
        const level = sill + fall * ((fraction < 0 ? left : right) - sill)
        const edge = Math.min(1, x / 0.373, (g.len - x) / 0.373)
        const ground = g.b.at(...point(g, x, d)) + 0.026
        const y = ground + Math.max(0, level - ground) * edge * (1 - t)
        const k = points.length
        points.push(g.pt(x, y, d))
        if (i && j) {
          const a = k - cols - 2
          indices.push(a, k - 1, k, a, k, a + 1)
          if (i === 6) g.b.rod(0x817e78, points[k - 1], points[k], 0.011)
        }
      }
    }
    for (let i = 0; i < indices.length; i += 3)
      g.b.triangle('flat', 0xaca9a1, points[indices[i]], points[indices[i + 1]], points[indices[i + 2]])
    if (access) {
      const mesh = new BufferGeometry()
        .setAttribute('position', new Float32BufferAttribute(points.flat(), 3))
        .setIndex(indices)
      access.colliders.push(access.walker.ground(new Mesh(mesh, [])))
      mesh.dispose()
    }
  }
}
function frontGarden(g: Wall, id: Site, parts: Part[], near: boolean) {
  const { entries, paint } = homes[id]
  const [x, y, w] = entries[0]
  const left = x - w / 2
  if (id === '0132746' || id === '0153185') {
    glass(g, 3.124, y + 1.081, 0.728, 0.994, ivory, [], 49)
    for (const [l, r] of [
      [0.016, left - 0.031],
      [x + w / 2 + 0.059, 3.924],
    ]) {
      const mint = id === '0132746'
      mass(g, parts, mint ? paint : 0x775542, l, r, 0.03, 0.517, y - 0.389, 0.653)
      const count = Math.ceil((r - l) / 0.433)
      for (let j = 0; j < count; j++)
        g.b.solid(
          'crown',
          j % 2 === 0 ? 0x425031 : 0x596340,
          ...g.pt(l + ((j + 0.5) * (r - l)) / count, y + 0.418, 0.293),
          0.487,
          mint ? 0.416 : 0.664,
          0.479,
        )
      if (mint && near) {
        g.ledge(dark, (l + r) / 2, y + 0.557, r - l, 0.027, 0.029, 0.512)
        for (let j = 0; j <= count; j++) g.ledge(dark, l + (j * (r - l)) / count, y + 0.404, 0.023, 0.311, 0.025, 0.512)
      }
    }
  } else if (id === '0151090') {
    glass(g, 4.257, y + 1.129, 0.873, 0.991, ivory, [], 53)
    g.face('flat', ivory, 3.844, y + 1.6, 0.82, 0.04, 0.065)
    g.ledge(0xadaaa0, 4.823, y + 1.39, 0.237, 0.348, 0.142, 0.118)
    g.ledge(0x757676, 4.847, y + 0.819, 0.039, 0.915, 0.04, 0.111)
  } else if (id === '0140316' || id === '0151371') {
    glass(g, 3.172, y + 0.943, 0.828, 0.875, 0x93896f, [], 54)
  } else if (['0125732', '0100818', '0125675', '0133016', '0123684'].includes(id)) {
    const mid = id === '0125732' ? 4.037 : id === '0133016' ? g.len - 0.317 : 3.246
    mass(
      g,
      parts,
      id === '0100818' ? 0x95654d : paint,
      mid - 0.457,
      Math.min(g.len, mid + 0.457),
      0.027,
      0.493,
      y - 0.318,
      0.571,
    )
    const red = id === '0133016'
    for (let j = 0; j < 3; j++)
      g.b.solid(
        'crown',
        red && j !== 1 ? 0xa51e42 : 0x526338,
        ...g.pt(mid + 0.256 * (j - 1), y + (red ? 1.071 : 0.618), 0.331),
        0.649,
        red ? 1.917 : 0.881,
        0.524,
      )
  }
}
export function bernalNext17(b: Batch, item: Building, near: boolean, route?: Access): Part[] | undefined {
  const id = item.id as Site
  if (!Object.hasOwn(homes, id)) return
  const { at, vertices, wall, end, front, top, left, right, ceiling, paint, entries } = homes[id]
  if (item.p.length !== vertices || item.p[0][0] !== at[0] || item.p[0][1] !== at[1]) return
  const p = [...item.p.slice(wall), ...item.p.slice(0, wall)]
  // The olive house has two surveyed front segments joined by a short return.
  const map = new Wall(b, ...p[0], ...p[end]),
    L = map.len
  const g = panel(map, 0, L, -front),
    tail = p.slice(end + 1)
  const parts: Part[] = []
  const [x, , width, inset] = entries[0]
  const l = x - width / 2,
    r = x + width / 2
  const ring = [
    point(g, 0, 0),
    point(g, l, 0),
    point(g, l, -inset),
    point(g, r, -inset),
    point(g, r, 0),
    point(g, L, 0),
    ...tail,
  ]
  shell(b, parts, ring, item.base - 1, ceiling, paint)
  entrance(g, id, parts, near)
  if (id === '0100818' || id === '0139712' || id === '0125675') {
    for (const a of [0, 3.655]) {
      const sign = a === 0 ? 1 : -1
      const f = panel(map, 0, 3.655, -left)
      f.face('flat', paint, Math.min(a, a + 0.371 * sign), ceiling - 0.28, 0.371, 0.302, 0.024)
      f.b.triangle(
        'flat',
        paint,
        f.pt(a + 0.361 * sign, ceiling - 0.28, 0.024),
        f.pt(a + 0.361 * sign, ceiling + 0.02, 0.024),
        f.pt(a + 0.656 * sign, ceiling + 0.02, 0.024),
      )
    }
  }
  garage(g, id, near)
  const split = L * (id === '0151090' ? 0.537 : 0.484)
  const footprint = [
    point(map, 0, -left),
    point(map, split, -left),
    point(map, split, -right),
    point(map, L, -right),
    ...tail,
  ]
  shell(b, parts, footprint, ceiling, top, paint)
  roof(b, footprint, ceiling, paint)
  room(panel(map, 0, split, -left), id, false, parts, near)
  room(panel(map, split, L, -right), id, true, parts, near)
  if (id === '0151090' && near) {
    const f = new Wall(b, ...footprint[3], ...tail[0])
    boards(f, ceiling, top - ceiling, 0x686f74)
    glass(f, f.len * 0.733, ceiling + 1.028, 0.746, 0.9, ivory, [0.5], 53)
  }
  frontGarden(g, id, parts, near)
  apron(g, id, near ? route : undefined)
  return recordProfile(item, parts)
}
