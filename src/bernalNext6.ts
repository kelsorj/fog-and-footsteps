// East Bradford below Powhattan. The surveyed rings reach the sidewalk.
// In the 2023 returns the four upper walls line up 6.6 m from the road
// centre. Each lower wall steps back again beneath the overhang.
import { type Batch, type Building, Wall, cell, random } from './geometry'
import { bay, ivory, panel, point, shell, shrub, volume, type Part } from './houseDetails'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const iron = 0x282e32,
  concrete = 0xc1b9aa
const homes = {
  '0149560': {
    first: [-916.16, 5638.89],
    side: 2,
    inset: 1.66,
    roof: 39.89,
    upper: 0xa3907c,
    lower: 0xa79482,
    door: 1.66,
    sill: 34.79,
    drive: 4.96,
    slab: 33.95,
    width: 2.88,
  },
  '0148811': {
    first: [-917.82, 5646.1],
    side: 2,
    inset: 1.52,
    roof: 38.11,
    upper: 0xe8e6ce,
    lower: 0x745741,
    door: 1.87,
    sill: 32.82,
    drive: 5.16,
    slab: 31.97,
    width: 2.67,
  },
  '0146761': {
    first: [-919.55, 5653.64],
    side: 2,
    inset: 1.38,
    roof: 36.2,
    upper: 0x526778,
    lower: 0xe1e4dc,
    door: 1.14,
    sill: 31.09,
    drive: 5.3,
    slab: 30.05,
    width: 2.9,
  },
  '0144449': {
    first: [-919.55, 5653.64],
    side: 1,
    inset: 1.23,
    roof: 34.3,
    upper: 0xe1e3e0,
    lower: 0xd9dcd9,
    door: 1.89,
    sill: 28.97,
    drive: 5.49,
    slab: 28.07,
    width: 2.77,
  },
} as const
type Site = keyof typeof homes

function sliders(
  f: Wall,
  center: number,
  bottom: number,
  width: number,
  trim: number,
  splits: number[],
  tint: number,
) {
  const l = center - width / 2,
    h = 1.51
  f.face('flat', trim, l, bottom, width, h, 0.032)
  // Crop the single unbroken pane beneath the atlas transom.
  const [u, v, r] = cell(48 + (Math.floor(bottom + center) % 16))
  f.face('glass', tint, l + 0.071, bottom + 0.071, width - 0.142, h - 0.142, 0.045, [
    u + 0.013,
    v + 0.012,
    r - 0.013,
    v + 0.077,
  ])
  for (const x of splits) f.face('flat', trim, l + width * x - 0.026, bottom, 0.052, h, 0.063)
  f.ledge(trim, center, bottom, width + 0.038, 0.048, 0.119, 0.054)
}

function courses(f: Wall, floor: number, top: number, color: number) {
  for (let y = top - 0.2; y > floor; y -= 0.183) f.face('flat', color, 0, y, f.len, 0.017, 0.009)
}

// Irregular tan stones set into the darker mortar. Keep the faces behind
// the openings and leave a narrow seam around each clipped corner.
function stone(f: Wall, top: number, height: number) {
  const rand = random(27582),
    colors = [0xc5a483, 0xd8b895, 0xc8aa89, 0xb7906d, 0xd4b59a]
  for (let y = top; y > top - height; y -= 0.34) {
    for (let x = 0; x < f.len - 0.04;) {
      const w = Math.min(0.24 + 0.39 * rand(), f.len - x),
        cut = w * 0.17 * rand(),
        end = w * 0.19 * rand()
      const c = colors[Math.floor(rand() * colors.length)]
      const pt = (u: number, v: number) => f.pt(x + u, y - v, 0.015)
      const a = pt(0.01, 0.175),
        b = pt(w - 0.01, 0.155)
      f.b.quad('flat', c, a, b, pt(w - 0.008 - end, 0.008), pt(0.01 + cut, 0.008))
      f.b.quad('flat', c, pt(0.008 + end, 0.325), pt(w - 0.01 - cut, 0.325), b, a)
      x += w
    }
  }
}

function apron(f: Wall, x: number, y: number, width: number, access?: Access) {
  const left = x - width / 2,
    right = x + width / 2
  // Walkable sill at the top of the short concrete ramp. End the paving
  // on the sidewalk across the 25 percent cross-slope of these lots.
  f.ledge(concrete, x, y - 0.27, width, 0.54, 0.68, 0.34)
  if (access) access.colliders.push(access.walker.box(...f.pt(x, y - 0.1, 0.34), width, 0.2, 0.68, f.yaw))
  const [X, Z] = point(f, left, 0)
  const end = ((X + 913.11) * 163.32 + (Z - 5553.65) * 37.78) / Math.hypot(163.32, 37.78) - 5.62
  const corner = (u: number, d: number) => f.pt(u, f.b.at(...point(f, u, d)) + 0.032, d)
  const b = corner(left, end),
    c = corner(right, end)
  f.b.quad('flat', concrete, f.pt(left, y, 0.68), b, c, f.pt(right, y, 0.68))
  f.b.triangle('flat', concrete, f.pt(right, y, 0.68), f.pt(right, y - 0.54, 0.68), c)
  f.b.triangle('flat', concrete, f.pt(left, y - 0.54, 0.68), f.pt(left, y, 0.68), b)
}

function fan(f: Wall, x: number, y: number) {
  const edge = (i: number) =>
    f.pt(x + 0.5 * Math.cos((i * Math.PI) / 10), y + 0.18 * Math.sin((i * Math.PI) / 10), 0.077)
  for (let i = 0; i < 10; i++) {
    f.b.triangle('flat', iron, f.pt(x, y, 0.077), edge(i), edge(i + 1))
    if (i && i % 2) f.b.rod(ivory, f.pt(x, y, 0.092), edge(i), 0.026)
  }
}

function garage(f: Wall, id: Site, near: boolean) {
  const { drive: x, slab: y, width: w } = homes[id]
  const l = x - w / 2,
    dark = id === '0146761',
    grid = id === '0149560'
  const frame = grid ? 0x857663 : dark ? 0x1a2125 : 0x999a96
  f.face('flat', frame, l - 0.086, y - 0.31, w + 0.172, 2.57, 0.033)
  const rows = grid ? 5 : 4,
    columns = grid ? 3 : 1
  for (let row = 0; row < rows; row++)
    for (let k = 0; k < columns; k++) {
      f.face(
        'flat',
        dark ? 0x354149 : 0xe3e3dc,
        l + (w * k) / columns + 0.026,
        y + (row * 2.2) / rows + 0.018,
        w / columns - 0.052,
        2.2 / rows - (grid ? 0.065 : 0.039),
        0.048,
      )
    }
  if (id === '0148811') {
    for (const u of [x - 0.64, x + 0.64]) {
      fan(f, u, y + 1.87)
      if (near)
        for (let i = 0; i < 5; i++) f.face('flat', 0x969792, u - 0.166, y + 0.11 + 0.034 * i, 0.332, 0.019, 0.067)
    }
  }
}

function gate(f: Wall, id: Site) {
  const { door: x, sill: y } = homes[id],
    pale = id === '0144449'
  const frame = pale ? 0x737b7c : 0x444346
  f.face('flat', 0x171c1f, 0.21, y - 0.28, 2.19, 2.42, 0.027)
  f.face('flat', frame, x - 0.52, y, 1.04, 2.1, 0.048)
  f.face('flat', 0x45545a, x - 0.456, y + 0.88, 0.912, 1.14, 0.063)
  for (let i = 0; i <= 15; i++) f.ledge(frame, 0.26 + i * 0.14, y + 1.46, 0.025, 1.23, 0.03, 0.084)
  for (const h of [0.87, 1.98]) f.ledge(frame, 1.3, y + h, 2.18, 0.048, 0.056, 0.088)
  f.ledge(0xac985f, x - 0.39, y + 1, 0.057, 0.073, 0.059, 0.109)
}

function garden(f: Wall, x: number, width: number, depth: number, height: number, color: number, parts: Part[]) {
  const top = f.b.at(...point(f, x, depth / 2)) + height
  f.ledge(color, x, top - 0.62, width, 1.24, depth, depth / 2)
  f.ledge(ivory, x, top, width + 0.02, 0.044, depth + 0.02, depth / 2)
  parts.push(volume(f, x, depth / 2, width, depth, top - 1.24, top + 0.022))
  return top
}

function yucca(f: Wall, x: number, y: number) {
  f.b.post(0x74563f, ...f.pt(x, y, 0.57), 0.77, 0.12)
  for (let i = 0; i < 25; i++) {
    const t = i * 2.4,
      r = 0.43 + 0.11 * Math.cos(i)
    const c = i % 3 ? 0x687739 : 0x9da554
    f.b.triangle(
      'flat',
      c,
      f.pt(x - 0.088 * Math.sin(t), y + 0.64, 0.57 + 0.088 * Math.cos(t)),
      f.pt(x + 0.088 * Math.sin(t), y + 0.64, 0.57 - 0.088 * Math.cos(t)),
      f.pt(x + r * Math.cos(t), y + 0.91 + 0.42 * Math.sin(i * 1.93), 0.57 + r * Math.sin(t)),
    )
  }
}

function details(id: Site, f: Wall, g: Wall, door: Wall, parts: Part[], near: boolean) {
  const { roof: top, door: x, sill: y } = homes[id]
  if (id === '0149560') {
    f.ledge(0x806d59, f.len / 2, top - 0.62, f.len - 0.45, 0.12, 0.66, 0.31)
    sliders(f, 1.73, top - 2.31, 1.66, ivory, [0.5], 0xb9d6d7)
    sliders(f, 5.43, top - 2.31, 1.74, ivory, [0.5], 0xe2fafc)
    gate(door, id)
    garden(g, 0.57, 1.03, 0.84, 0.61, 0x90503b, parts)
    garden(g, 2.94, 0.93, 1.17, 0.29, 0xc5b7a6, parts)
    for (const u of [6.69, 7.04]) {
      g.face('flat', ivory, u - 0.132, y - 0.14, 0.264, 0.244, 0.039)
      g.face('flat', iron, u - 0.089, y - 0.095, 0.178, 0.156, 0.053)
    }
  } else if (id === '0148811') {
    if (near) courses(f, top - 3.02, top, 0xb8b7a6)
    sliders(f, 2.36, top - 2.23, 1.93, 0xc6c4ba, [0.33, 0.67], 0xe8ffff)
    sliders(f, 5.24, top - 2.23, 1.91, 0xc6c4ba, [0.33, 0.67], 0xebfff8)
    stone(panel(g, 0, 0.18, 0), top - 3.02, 3.73)
    stone(panel(g, 2.46, g.len, 0), top - 3.02, 3.73)
    gate(door, id)
    const ledge = garden(g, 0.69, 1.29, 0.81, 0.52, 0x745741, parts)
    stone(panel(g, 0.045, 1.335, 0.81), ledge, 1.02)
    for (const [u, w] of [
      [0.68, 1.14],
      [3.06, 1.21],
      [7.02, 0.57],
    ]) {
      const h = garden(g, u, w, 1.29, 0.13, 0xb16e58, parts)
      g.ledge(0xa99f93, u, h + 0.039, w - 0.11, 0.049, 1.17, 0.65)
      for (const sign of [-1, 1])
        g.ledge(0xa44d39, u + (sign * (w - 0.075)) / 2, h + 0.048, 0.077, 0.094, 1.29, 0.65)
      g.ledge(0xa44d39, u, h + 0.048, w, 0.094, 0.08, 1.25)
    }
  } else if (id === '0146761') {
    sliders(f, 1.78, top - 2.24, 2.47, iron, [0.28], 0x66fbff)
    sliders(f, 5.93, top - 2.24, 2.59, iron, [0.72], 0xbcd6da)
    if (near) courses(panel(g, 2.46, g.len, 0), top - 6.7, top - 3.02, 0xb4b7ac)
    door.face('flat', 0xdadfda, x - 0.58, y, 1.74, 2.11, 0.028)
    door.face('flat', 0x627983, x - 0.493, y, 0.986, 2.06, 0.046)
    door.face('flat', 0xbbc5c2, x - 0.442, y + 0.09, 0.884, 0.62, 0.063)
    door.face('flat', 0x273337, x + 0.575, y + 0.91, 0.496, 1.106, 0.057)
    door.ledge(iron, x + 0.39, y + 1.05, 0.06, 0.066, 0.079, 0.08)
    g.face('flat', iron, 2.91, y + 0.99, 0.47, 0.143, 0.046)
    for (const [u, w] of [
      [0.23, 0.42],
      [2.96, 1.22],
      [7.26, 0.89],
    ]) {
      const h = garden(g, u, w, 1.14, 0.31, ivory, parts)
      yucca(g, u, h)
    }
  } else {
    sliders(f, 2.5, top - 2.23, 2.07, 0xb9b7ae, [0.23, 0.77], 0xf8f7f4)
    sliders(f, 5.71, top - 2.23, 2.09, 0xb9b7ae, [0.23, 0.77], 0xb9d2e0)
    gate(door, id)
    garden(g, 0.81, 1.49, 0.61, 0.67, ivory, parts)
    garden(g, 3.31, 1.09, 1.11, 0.19, ivory, parts)
    shrub(g, 0.63, 0.64, 1.16)
    shrub(g, 3.35, 0.57, 1.22)
    g.face('flat', iron, 3.11, y + 1.15, 0.22, 0.131, 0.055)
  }
  const pipe = id === '0146761' ? 0x485360 : id === '0149560' ? 0x8c785f : 0xccccc1
  f.b.post(pipe, ...f.pt(f.len - 0.19, top - 3.06, 0.067), 3.07, 0.099)
  g.b.post(pipe, ...g.pt(g.len - 0.19, top - 6.62, 0.067), 3.66, 0.099)
  f.b.rod(pipe, f.pt(f.len - 0.19, top - 3, 0.065), g.pt(g.len - 0.19, top - 3.18, 0.065), 0.098)
}

export function bernalNext6(b: Batch, item: Building, near: boolean, route?: Access): Part[] | undefined {
  const { p } = item,
    id = item.id as Site
  if (!Object.hasOwn(homes, id)) return
  const { first, side, inset, roof, upper, lower, door, sill, drive, slab, width } = homes[id]
  if (p.length !== 4 || p[0][0] !== first[0] || p[0][1] !== first[1]) return
  const w = new Wall(b, ...p[side], ...p[side + 1]),
    parts: Part[] = []
  const f = panel(w, 0, w.len, -inset),
    g = panel(f, 0, w.len, -0.76),
    entry = panel(g, 0, g.len, -0.39)
  const ceiling = roof - 3.02
  shell(
    b,
    parts,
    [
      point(g, 0, 0),
      point(g, 0.18, 0),
      point(entry, 0.18, 0),
      point(entry, 2.46, 0),
      point(g, 2.46, 0),
      point(g, w.len, 0),
      p[(side + 2) % 4],
      p[(side + 3) % 4],
    ],
    item.base - 1,
    roof,
    upper,
  )
  bay(
    g,
    [
      [0, 0],
      [0, 0.76],
      [g.len, 0.76],
      [g.len, 0],
      [2.46, 0],
      [2.46, -0.39],
      [0.18, -0.39],
      [0.18, 0],
    ],
    ceiling,
    roof,
    upper,
    parts,
  )
  g.face('flat', lower, 0, item.base - 1, 0.18, ceiling - item.base + 1, 0.007)
  g.face('flat', lower, 2.46, item.base - 1, g.len - 2.46, ceiling - item.base + 1, 0.007)
  f.ledge(id === '0146761' ? iron : upper, f.len / 2, roof - 0.027, f.len + 0.018, 0.069, 0.16, 0.012)
  garage(g, id, near)
  details(id, f, g, entry, parts, near)
  apron(entry, door, sill, 1.09, near ? route : undefined)
  apron(g, drive, slab, width, near ? route : undefined)
  return recordProfile(item, parts)
}
