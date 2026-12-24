// Bradford, between the cedar and olive houses. The raised front strip
// and the small roof stacks are separate from the main roof in the survey.
import { type Batch, type Building, Wall, cell, roof } from './geometry'
import { ivory, panel, point, shell, volume, type Part } from './houseDetails'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'
import { apron } from './bernalNext9'

const homes = {
  '0097586': {
    first: [-947.13, 5646.6],
    top: 36.85,
    crown: 37.04,
    edge: 1.36,
    stack: [0.72, 5.35, 37.93],
    paint: 0x85bf8c,
    base: 0xe2e4df,
    trim: 0x55483f,
    entry: 6.5,
    sill: 31.72,
    drive: 2.96,
    slab: 31.14,
  },
  '0098168': {
    first: [-945.39, 5639.07],
    top: 38.62,
    crown: 38.81,
    edge: 1.33,
    stack: [0.69, 5.2, 40.01],
    paint: 0xe4e3d7,
    base: 0xddd8c6,
    trim: 0xa13e3d,
    entry: 6.35,
    sill: 33.54,
    drive: 2.94,
    slab: 32.91,
  },
  '0099436': {
    first: [-943.69, 5631.83],
    top: 40.44,
    crown: 40.65,
    edge: 1.24,
    stack: [0.95, 5.32, 41.54],
    paint: 0xa2a8ab,
    base: 0xdcdacf,
    trim: 0xe5e9eb,
    entry: 6.47,
    sill: 35.36,
    drive: 2.95,
    slab: 34.76,
  },
} as const
type Site = keyof typeof homes
const dark = 0x25272b

function windows(f: Wall, id: Site, near: boolean) {
  const { top, trim } = homes[id],
    mint = id === '0097586',
    red = id === '0098168'
  const y = top - 2.05,
    width = red ? 2.46 : 2.53
  if (near) {
    if (red)
      for (let h = top - 0.135; h > top - 2.85; h -= 0.135)
        f.face('flat', 0xb3afa1, 0, h, f.len, 0.016, 0.012)
    else
      for (let u = 0.128; u < f.len - 0.01; u += 0.128)
        f.face('flat', mint ? 0x5c8d69 : 0x737a7e, u, top - 2.85, 0.013, 2.85, 0.012)
  }
  if (mint) for (const h of [y, y + 1.51]) f.ledge(trim, f.len / 2, h, f.len - 1.13, 0.048, 0.135, 0.068)
  for (const side of [0, 1]) {
    const x = side ? f.len - 1.85 : 1.85,
      l = x - width / 2
    f.face('flat', trim, l, y, width, 1.51, 0.034)
    const [u, v, r] = cell((mint ? 56 : red ? 51 : 53) + side)
    f.face('glass', 0xbad5eb, l + 0.06, y + 0.06, width - 0.12, 1.39, 0.046, [
      u + 0.014,
      v + 0.012,
      r - 0.014,
      v + 0.077,
    ])
    // Blinds are drawn to different heights even within each pair.
    const drop = mint ? (side ? 0.22 : 1.34) : red ? (side ? 1.13 : 0.22) : side ? 0 : 1.33
    if (drop) {
      const inset = mint && !side ? 0.237 : 0.028,
        left = l + width * inset,
        span = width * (1 - 2 * inset)
      f.face('flat', mint && !side ? 0xd1d3cc : 0x898e94, left, y + 1.44 - drop, span, drop, 0.059)
      if (near)
        for (let j = 0.06; j < drop; j += 0.06) {
          if (mint && !side) f.face('flat', 0xa9aaa8, left + j, y + 1.44 - drop, 0.017, drop, 0.066)
          else f.face('flat', 0xb3b6b3, left, y + 1.44 - j, span, 0.012, 0.066)
        }
    }
    for (const ratio of [0.236, 0.764])
      f.face('flat', red ? dark : trim, l + ratio * width - 0.021, y, 0.042, 1.51, 0.074)
    if (red) for (const a of [l, l + width]) f.ledge(trim, a, top - 1.425, 0.088, 2.85, 0.104, 0.057)
    if (!mint) f.ledge(trim, x, y, width + 0.05, 0.042, 0.122, 0.064)
  }
}

// Both four-column doors have a glazed band in the second row down.
// The red door is up in the 2023 panorama but closed in both 2016 angles.
function garage(g: Wall, id: Site, near: boolean) {
  const { drive: x, slab: y, trim } = homes[id],
    gray = id === '0099436'
  const columns = gray ? 8 : 4,
    rows = gray ? 4 : 5,
    w = 4.84 / columns,
    h = 2.17 / rows
  const body = gray ? 0xe7e8e8 : id === '0097586' ? 0x7db68a : 0xe6e1c9
  g.face('flat', gray ? 0xb8baba : trim, x - 2.475, y - 0.36, 4.95, 2.59, 0.021)
  for (let i = 0; i < columns; i++) {
    const left = x - 2.42 + i * w
    for (let j = 0; j < rows; j++) {
      const bottom = y + j * h
      const glazed = j === 3
      g.face('flat', gray || !glazed ? body : dark, left + 0.028, bottom + 0.028, w - 0.056, h - 0.056, 0.043)
      if (gray) {
        if (glazed) {
          g.face('flat', dark, left + 0.084, bottom + 0.104, w - 0.168, h - 0.208, 0.054)
          const cx = left + w / 2,
            cy = bottom + h / 2
          for (const sign of [-1, 1])
            for (const dir of [-1, 1])
              g.b.rod(ivory, g.pt(cx + dir * 0.212, cy, 0.067), g.pt(cx, cy + sign * 0.172, 0.067), 0.021)
        } else if (near) g.face('flat', 0xdadcdc, left + 0.082, bottom + 0.09, w - 0.164, h - 0.18, 0.058)
      }
    }
    if (near && (i === 0 || i === columns - 1))
      for (const delta of [-0.08, 0.08])
        g.face('flat', 0x646764, left + w / 2 + delta - 0.071, y + 0.119, 0.142, 0.151, 0.065)
  }
  g.face('flat', 0x666261, x + (gray ? 1.36 : 1.7), y + (gray ? 1.34 : 1.04), 0.312, 0.069, 0.071)
}

function gate(g: Wall, id: Site, parts: Part[], near: boolean) {
  const { entry: x, sill: y } = homes[id]
  const mint = id === '0097586',
    color = mint ? 0xaea99d : 0x716e68
  const back = panel(g, 0, g.len, -0.69)
  back.face('flat', dark, x - 0.746, y - 0.24, 1.492, 2.454, 0.021)
  // The gate is clearly visible. Preserve the shade behind it where
  // neither view resolves the details of the door itself.
  back.face('flat', mint ? 0x78746c : 0x494a49, x - 0.23, y, 0.933, 2.11, 0.035)
  for (const d of [-0.737, -0.279, 0.73]) g.ledge(color, x + d, y + 1.075, 0.036, 2.15, 0.041, 0.024)
  for (const h of [0.04, 1.07, 2.11]) g.ledge(color, x, y + h, 1.49, 0.031, 0.039, 0.024)
  for (const k of [0, 1]) {
    const cx = x + 0.225,
      cy = y + 0.55 + 1.035 * k
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4
      const at = (radius: number, angle: number) =>
        g.pt(cx + radius * Math.cos(angle), cy + radius * Math.sin(angle), 0.035)
      const end = at(j % 2 ? 0.661 : 0.47, a)
      if (near) {
        const bend = at(0.31, a + (mint ? 0.302 : 0.13))
        g.b.rod(color, at(0, a), bend, 0.018)
        g.b.rod(color, bend, end, 0.018)
      } else g.b.rod(color, at(0, a), end, 0.02)
    }
    if (near)
      for (const sign of [-1, 1])
        for (const vert of [-1, 1])
          g.b.rod(
            color,
            g.pt(x - 0.51, cy + vert * 0.442, 0.032),
            g.pt(x - 0.51 + sign * 0.21, cy, 0.032),
            0.017,
          )
  }
  parts.push(volume(g, x, 0.025, 1.502, 0.04, y - 0.24, y + 2.145))
  g.ledge(dark, x - 0.924, y + 1.89, 0.197, 0.101, 0.04, 0.04)
}

function divider(g: Wall, id: Site, parts: Part[], near: boolean) {
  const { slab } = homes[id],
    red = id === '0098168'
  const brick = red ? 0x935b4a : 0xb0aca4
  for (let i = 0; i < 3; i++) {
    const y = slab + 0.29 - 0.324 * i,
      d = 0.58 + 1.16 * i
    g.ledge(brick, 0.23, y - 0.71, 0.449, 1.42, 1.16, d)
    g.ledge(red ? 0xaa705a : ivory, 0.23, y, 0.478, 0.064, 1.165, d)
    parts.push(volume(g, 0.23, d, 0.449, 1.16, y - 1.42, y + 0.032))
    if (near)
      for (let j = 1; j <= 5; j++)
        g.ledge(red ? 0x865544 : 0x9d9890, 0.23, y - j * 0.092, 0.452, 0.009, 1.163, d)
    if (red || i === 0)
      g.b.solid('crown', i === 0 ? 0x526342 : 0x7c854f, ...g.pt(0.219, y + 0.206, d), 0.601, 0.564, 0.871)
  }
}

export function bernalNext10(b: Batch, item: Building, near: boolean, route?: Access): Part[] | undefined {
  const { p } = item,
    id = item.id as Site
  if (!Object.hasOwn(homes, id)) return
  const { first, top, crown, edge, stack, paint, base, trim, entry, sill, drive, slab } = homes[id]
  if (p.length !== 4 || p[0][0] !== first[0] || p[0][1] !== first[1]) return
  const g = new Wall(b, ...p[0], ...p[1]),
    lip = 0.35,
    f = panel(g, 0, g.len, edge - lip)
  const l = entry - 0.756,
    r = entry + 0.756,
    ceiling = top - 2.85,
    parts: Part[] = []
  shell(
    b,
    parts,
    [p[0], point(g, l, 0), point(g, l, -0.69), point(g, r, -0.69), point(g, r, 0), ...p.slice(1)],
    item.base - 1,
    ceiling,
    base,
  )
  const upper = [point(f, 0, 0), point(f, f.len, 0), ...p.slice(2)]
  shell(b, parts, upper, ceiling, top, paint)
  roof(b, upper, ceiling, base)
  const height = crown - top + 0.12,
    rear = 0.55
  g.ledge(trim, g.len / 2, crown - height / 2, g.len + 0.035, height, edge + rear, (edge - rear) / 2)
  g.ledge(0x71787a, g.len / 2, crown - 0.011, g.len + 0.046, 0.03, lip + 0.026, edge - lip / 2)
  parts.push(volume(g, g.len / 2, (edge - rear) / 2, g.len, edge + rear, crown - height, crown))
  const [u, d, high] = stack
  g.ledge(base, u, (top + high) / 2, 0.63, high - top, 0.68, -d)
  g.ledge(0x7d7f80, u, high - 0.055, 0.694, 0.11, 0.749, -d)
  parts.push(volume(g, u, -d, 0.694, 0.749, top, high))
  windows(f, id, near)
  garage(g, id, near)
  gate(g, id, parts, near)
  // Meet the sidewalk before the uphill path crosses the low side of each drive.
  const run = 3.32
  apron(g, drive, slab, 4.84, 0, near ? route : undefined, run)
  apron(g, entry, sill, 1.5, 0.69, near ? route : undefined, run)
  divider(g, id, parts, near)
  return recordProfile(item, parts)
}
