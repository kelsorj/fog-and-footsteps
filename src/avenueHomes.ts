import { type Batch, type Building, type Point, Wall } from './geometry'
import {
  arch,
  bay,
  garage,
  ivory,
  panel,
  point,
  railing,
  shell,
  volume,
  windowPane,
  type Part,
} from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

// First vertex, ring size, left and right limits of the street wall. In the
// city outlines the intervening vertices often describe an upper room.
const fronts = new Map<string, [number, number, number, number]>([
  ['0028589', [-6334.81, 13, 6, 12]],
  ['0031698', [-6341.36, 16, 6, 11]],
  ['0044247', [-6365.4, 16, 0, 5]],
  ['0139216', [-6416.59, 12, 6, 11]],
  ['0020277', [-6477.25, 24, 6, 18]],
  ['0059560', [-8140.72, 7, 0, 1]],
])
const dark = 0x342f32
const blue = 0x7191be

function bow(
  w: Wall,
  parts: Part[],
  u: number,
  width: number,
  depth: number,
  base: number,
  top: number,
  rows: number[],
  color: number,
  trim: number,
  style: 'plain' | 'pink' | 'flower' | 'grid' | 'glass' = 'plain',
) {
  const l = u - width / 2,
    r = u + width / 2,
    d = width * 0.215
  const sides = bay(
    w,
    [
      [l, 0],
      [l + d, depth],
      [r - d, depth],
      [r, 0],
    ],
    base,
    top,
    color,
    parts,
  )
  for (const [i, f] of sides.entries()) {
    const a = f.len / 2
    f.ledge(trim, a, top - 0.12, f.len + 0.12, 0.18, 0.26, 0.07)
    f.ledge(color, a, top - 0.29, f.len + 0.06, 0.09, 0.16, 0.06)
    f.ledge(trim, a, base + 0.08, f.len + 0.04, 0.14, 0.11, 0.04)
    const span = f.len * (style === 'pink' ? 0.68 : 0.82)
    for (const y of rows) {
      const h = style === 'glass' ? 2.04 : 1.73
      windowPane(f, a, y, span, h, style === 'grid' && i === 1 ? 2 : 1, 0.01, trim)
      if (style !== 'plain' && style !== 'glass') {
        // Light shades behind the ironwork. Leave some glass exposed.
        const slit = style === 'pink' ? 0.32 : 0.14
        const shade = style === 'grid' ? 0x919688 : 0xcfc6ae
        for (const edge of [a - span / 2 + 0.1, a + slit / 2]) {
          const width = (span - slit) / 2 - 0.1
          if (width > 0) f.face('flat', shade, edge, y + 0.11, width, h * 0.56, 0.054)
        }
      }
      if (style === 'pink') {
        f.face('flat', 0xa26658, a - span / 2, y - 0.86, span, 0.58, 0.025)
        f.face('flat', 0xe8b49c, a - span / 2 + 0.041, y - 0.82, span - 0.082, 0.5, 0.033)
      } else if (style === 'flower' || style === 'grid') {
        for (const k of [1, 2, 3]) f.ledge(trim, a, y + k * h * 0.24, span, 0.028, 0.025, 0.082)
        if (i === 1) {
          railing(f, a, y + 0.03, span, 0.15)
          if (style === 'flower') f.ledge(0x967038, a, y + 0.08, span - 0.08, 0.18, 0.24, 0.13)
        }
      }
    }
  }
}

function gate(w: Wall, u: number, y: number, width: number, iron: number, rounded: boolean) {
  if (rounded) arch(w, u, y - 0.3, width / 2, 2.68, 0.34, 0.044, iron, dark)
  else w.face('flat', dark, u - width / 2, y - 0.31, width, 2.89, 0.044)
  for (let k = 0; k <= 10; k++) w.ledge(iron, u + width * (k / 10 - 0.5), y + 1.13, 0.034, 2.72, 0.056, 0.094)
  for (const h of [0.16, 0.31, 1.02, 2.12, 2.39]) w.ledge(iron, u, y + h, width, 0.041, 0.058, 0.095)
}

function pair(w: Wall, lot: Building, p: Point[], parts: Part[]) {
  const pink = lot.id === '0028589',
    left = lot.id === '0031698'
  const color = pink ? 0xe59e9b : left ? 0xf4d2b4 : 0xe2cfae
  const trim = pink ? 0x9b625a : left ? 0x50524d : 0x85746a
  const ground = w.b.at(...point(w, w.len / 2, 0.15))
  const ceiling = ground + (pink ? 3.03 : 2.98)
  const top = pink ? 50.84 : left ? 51.87 : 52.35
  shell(w.b, parts, p, lot.base - 2, top, color)
  if (pink) {
    // A fourth level begins over four meters behind the two oriels.
    const rear = [...p.slice(0, -2), point(w, 0, -4.38), point(w, w.len, -4.38)]
    shell(w.b, parts, rear, top, 53.82, color)
    const back = panel(w, 0, w.len, -4.38)
    for (const u of [1.82, 5.36]) windowPane(back, u, 51.48, 1.85, 1.67, 2)
  }
  const brick = pink ? 0xa65349 : left ? 0xe3c9bb : 0x974e43
  w.face('flat', brick, 0, lot.base - 2, w.len, ceiling - lot.base + 2, 0.012)
  for (let y = ground + 0.11; y < ceiling; y += 0.135)
    w.ledge(pink ? 0xaf6b61 : left ? 0xd0b3a3 : 0xbb8070, w.len / 2, y, w.len, 0.012, 0.012, 0.019)
  const u = left ? w.len - 2.84 : 2.79
  const width = left ? 4.86 : 4.64
  if (!pink && !left) arch(w, u, ground - 0.24, width / 2 + 0.05, 2.46, 0.41, 0.035, brick, ivory)
  garage(w, u, ground, width, pink ? ivory : left ? 0xa06058 : 0xf7e9cb, false)
  if (!pink && !left)
    for (let i = 0; i < 4; i++)
      w.face(
        'flat',
        dark,
        u - width / 2 + (i * width) / 4 + 0.04,
        ground + 1.71,
        width / 4 - 0.08,
        0.32,
        0.066,
      )
  if (pink || left) {
    const n = pink ? 12 : 4
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 5; j++) {
        const a = u - width / 2 + (i * width) / n + 0.046
        w.face(
          'flat',
          pink ? 0xc17c77 : 0xe4b29b,
          a,
          ground + 0.07 + j * 0.43,
          width / n - 0.092,
          0.36,
          0.073,
        )
        if (left)
          w.face('flat', 0x915650, a + 0.043, ground + 0.115 + j * 0.43, width / n - 0.178, 0.27, 0.084)
      }
  }
  gate(w, left ? 0.99 : w.len - 1.04, ground, 1.52, pink ? 0x873e39 : 0xcbc3af, pink)
  for (const center of [1.77, w.len - 1.77])
    bow(
      w,
      parts,
      center,
      3.26,
      0.92,
      ceiling,
      top,
      [ceiling + 1, ceiling + 3.97],
      color,
      trim,
      pink ? 'pink' : left ? 'grid' : 'flower',
    )
  w.ledge(color, w.len / 2, top - 0.1, w.len, 0.2, 0.24, 0.08)
}

// Leave space for a real flight and landing inside the original outline.
// Only the lintel and upper floor cross this opening.
function recessedSteps(
  w: Wall,
  p: Point[],
  parts: Part[],
  base: number,
  top: number,
  color: number,
  l: number,
  r: number,
  run: number,
  floor: number,
  near: boolean,
  access?: Access,
) {
  const depth = run + 1.02
  const q = (u: number, d: number) => point(w, u, -d)
  const split = [p[0], q(l, 0), q(l, depth), q(r, depth), q(r, 0), ...p.slice(1)]
  shell(w.b, parts, split, base, top, color)
  const lintel = panel(w, l, r, 0)
  bay(
    lintel,
    [
      [0, -depth],
      [0, 0],
      [r - l, 0],
      [r - l, -depth],
    ],
    floor + 2.42,
    top,
    color,
    parts,
  )
  const door = panel(w, l, r, -depth)
  door.face('flat', dark, 0, floor, r - l, 2.42, 0.04)
  door.face('flat', 0x593f35, (r - l) / 2 - 0.54, floor, 1.08, 2.27, 0.074)
  const stair = panel(w, l, r, -run)
  portalSteps(stair, floor, run + 0.18, near, access, color === blue ? [] : [0.075, r - l - 0.075])
  if (color === blue) {
    for (const u of [l + 0.12, r - 0.12]) {
      const cheek = volume(w, u, -run / 2 + 0.09, 0.24, run + 0.18, base, floor + 0.86)
      const cap = cheek.p.map(([x, z], i) => [x, i === 1 || i === 2 ? floor - 1.73 : cheek.top, z] as const)
      for (let i = 0; i < 4; i++) {
        const a = cap[i],
          b = cap[(i + 1) % 4]
        w.b.quad('flat', color, [a[0], base, a[2]], [b[0], base, b[2]], [...b], [...a])
      }
      w.b.quad('flat', 0x8ea7c7, [...cap[0]], [...cap[1]], [...cap[2]], [...cap[3]])
      parts.push(cheek)
    }
  }
  const u = (l + r) / 2
  w.ledge(0xa79886, u, floor - 0.105, r - l, 0.21, depth - run, -run - 0.51)
  if (access)
    access.colliders.push(
      access.walker.box(...w.pt(u, floor - 0.105, -run - 0.51), r - l, 0.21, depth - run, w.yaw),
    )
}

function raised(w: Wall, lot: Building, p: Point[], parts: Part[], near: boolean, access?: Access) {
  const ground = (u: number) => w.b.at(...point(w, u, 0.14))
  if (lot.id === '0139216') {
    const floor = ground(1.61) + 2.74
    recessedSteps(w, p, parts, lot.base - 1, 61.81, blue, 0.54, 2.69, 3.68, floor, near, access)
    const y = ground(5.23)
    garage(w, 5.21, y, 2.38, 0xcad1dc, false)
    for (let k = 0; k < 2; k++)
      for (let j = 0; j < 5; j++)
        w.face('flat', 0x7992b7, 4.09 + k * 1.15, y + 0.1 + j * 0.43, 1.07, 0.34, 0.076)
    w.face('flat', 0xede6d8, 6.64, y - 0.28, 0.72, 2.57, 0.06)
    windowPane(w, 7, y + 1.77, 0.6, 0.45, 2, 0.072)
    windowPane(w, 5.34, floor + 0.49, 2.56, 1.87, 3, 0.01)
    for (const u of [1.98, 5.59]) {
      bow(w, parts, u, 3.16, 0.96, 58.69, 61.58, [59.18], blue, ivory)
      w.ledge(0x52749b, u, 58.57, 1.82, 0.24, 0.76, 0.39)
    }
    w.ledge(0x405b73, w.len / 2, 61.76, w.len + 0.08, 0.12, 0.25, 0.08)
    return
  }
  const stone = 0x889199
  const floor = ground(11.04) + 2.55
  recessedSteps(w, p, parts, lot.base - 1.5, 81.15, stone, 10.04, 12.07, 3.38, floor, near, access)
  for (const [l, r] of [
    [0, 10.04],
    [12.07, w.len],
  ]) {
    const u = (l + r) / 2
    w.ledge(ivory, u, floor, r - l, 0.17, 0.26, 0.08)
    if (near)
      for (let y = 71.23; y < floor - 0.1; y += 0.275) w.ledge(0x666e75, u, y, r - l, 0.021, 0.018, 0.015)
  }
  for (const u of [7.94, 14.34]) garage(w, u, ground(u), 2.31, ivory, false)
  for (const u of [1.85, 19.91]) windowPane(w, u, ground(u) + 0.52, 1, 1.12, 2)
  for (const u of [2.31, 6.53, 15.64, 19.8]) {
    bow(w, parts, u, 3.25, 1, 77.93, 81.09, [78.62], stone, ivory)
    windowPane(w, u, 74.99, 2.36, 1.93, 3)
    for (const dx of [-1.06, 1.06]) w.ledge(ivory, u + dx, 77.56, 0.16, 0.65, 0.72, 0.35)
  }
  for (const u of [8.99, 13.05]) for (const y of [75.24, 78.83]) windowPane(w, u, y, 0.86, 1.38, 2)
  windowPane(w, 11.05, 78.64, 1.44, 1.72, 2)
  w.ledge(ivory, 11.05, floor + 2.47, 2.62, 0.21, 0.4, 0.18)
  w.ledge(ivory, w.len / 2, 81.07, w.len, 0.21, 0.41, 0.13)
  for (const i of [1, 3, 5]) {
    const f = new Wall(w.b, ...lot.p[i], ...lot.p[i + 1])
    for (const y of [75.14, 78.56]) windowPane(f, f.len / 2, y, f.len - 0.36, 1.66, 2)
  }
}

function terrace(w: Wall, lot: Building, parts: Part[]) {
  const p = lot.p,
    plaster = 0xa1a69e
  const l = point(w, 0, -2.08),
    r = point(w, 6.05, -2.08)
  shell(w.b, parts, [l, r, ...p.slice(2)], lot.base - 2, 109.21, plaster)
  const garageWall = panel(w, 0.57, 5.57, -1.08)
  shell(w.b, parts, [point(w, 0, -1.08), point(w, 5.98, -1.08), r, l], lot.base - 2, 106, plaster)
  const y = garageWall.b.at(...point(garageWall, 2.5, 1.16))
  garage(garageWall, 2.48, y, 3.47, 0x45443d, false)
  for (const u of [0.03, 4.9]) windowPane(garageWall, u, y + 1.22, 0.63, 1.35, 1, 0.03, dark)
  const face = panel(w, 0, 6.05, -1.08)
  for (const u of [1.59, 4.49])
    bow(face, parts, u, 2.9, 1.11, y + 2.72, 105.97, [103.1], plaster, dark, 'glass')
  const back = panel(w, 0, 6.05, -2.08)
  windowPane(back, 2.44, 106.27, 4.05, 2.32, 3, 0.04, dark)
  back.ledge(0x696b64, 2.48, 109.12, 4.96, 0.2, 1.18, 0.53)
  railing(w, 3.05, 106, 5.12, -0.4)
}

export function avenueHome(b: Batch, lot: Building, near: boolean, access?: Access) {
  const match = fronts.get(lot.id)
  if (!match || lot.p[0]?.[0] !== match[0] || lot.p.length !== match[1]) return
  const [, , l, r] = match
  const w = new Wall(b, ...lot.p[l], ...lot.p[r])
  const parts: Part[] = []
  const p = [...lot.p.slice(l, l + 1), ...lot.p.slice(r), ...lot.p.slice(0, l)]
  if (lot.id === '0139216' || lot.id === '0020277') raised(w, lot, p, parts, near, access)
  else if (lot.id === '0059560') terrace(w, lot, parts)
  else pair(w, lot, [...lot.p.slice(0, l + 1), ...lot.p.slice(r)], parts)
  lot.top = Math.max(...parts.map((q) => q.top))
  return recordProfile(lot, parts)
}
