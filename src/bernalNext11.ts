// The west side of Bradford changes from projecting upper stories to a
// series of deeply recessed porches, then a gable and the Powhattan corner.
import { type Batch, type Building, type Point, Wall, cell, roof } from './geometry'
import { ivory, point, panel, shell, volume, type Part } from './houseDetails'
import { portalSteps, type Access } from './portalSteps'
import { apron } from './bernalNext9'
import { recordProfile } from './surveyLevels'

const homes = {
  '0097539': {
    first: [-942, 5624.4],
    count: 4,
    top: 42.27,
    edge: 1.35,
    cap: 42.46,
    paint: 0x656a3a,
    trim: 0x2b322a,
    slab: 36.59,
    drive: 2.96,
  },
  '0098454': {
    first: [-940.23, 5617.05],
    count: 4,
    top: 44.22,
    edge: 1.33,
    cap: 44.43,
    paint: 0x586360,
    trim: 0x242e30,
    slab: 38.47,
    drive: 2.96,
  },
  '0129309': {
    first: [-946.62, 5607.65],
    count: 6,
    top: 45.83,
    edge: 1.17,
    cap: 45.98,
    paint: 0xceb586,
    trim: ivory,
    slab: 40.91,
    drive: 5.98,
  },
  '0155302': {
    first: [-935.66, 5601.6],
    count: 4,
    top: 47.63,
    edge: 1.1,
    cap: 47.76,
    paint: 0xded6c4,
    trim: ivory,
    slab: 42.62,
    drive: 5.44,
  },
  '0157091': {
    first: [-933.87, 5594.08],
    count: 4,
    top: 49.37,
    edge: 1.17,
    cap: 49.52,
    paint: 0x566d80,
    trim: ivory,
    slab: 44.08,
    drive: 4.97,
  },
  '0152271': {
    first: [-932.29, 5587.36],
    count: 4,
    top: 51.1,
    edge: 1.12,
    cap: 51.25,
    paint: 0x60809a,
    trim: ivory,
    slab: 45.75,
    drive: 5.98,
  },
  '0155158': {
    first: [-930.38, 5579.26],
    count: 6,
    top: 52.84,
    edge: 1.12,
    cap: 53.1,
    paint: 0xe6b397,
    trim: 0xdadbd5,
    slab: 47.48,
    drive: 4.94,
  },
  '0078388': {
    first: [-932.43, 5571.78],
    count: 10,
    top: 54.41,
    edge: -0.42,
    cap: 56.2,
    paint: 0xacaea5,
    trim: ivory,
    slab: 48.42,
    drive: 1.77,
  },
  '0122171': {
    first: [-927.02, 5565.05],
    count: 4,
    top: 56.31,
    edge: 1.08,
    cap: 56.42,
    paint: 0xbdb8cf,
    trim: ivory,
    slab: 50.8,
    drive: 4.99,
  },
} as const
type Site = keyof typeof homes
const dark = 0x313335

function solid(
  g: Wall,
  parts: Part[],
  tint: number,
  l: number,
  r: number,
  back: number,
  front: number,
  base: number,
  top: number,
) {
  const u = (l + r) / 2,
    d = (back + front) / 2
  g.ledge(tint, u, (base + top) / 2, r - l, top - base, front - back, d)
  parts.push(volume(g, u, d, r - l, front - back, base, top))
}

function diamond(g: Wall, x: number, y: number, w: number, h: number, tint = ivory) {
  for (const i of [-1, 1])
    for (const j of [-1, 1]) g.b.rod(tint, g.pt(x + i * w, y, 0.06), g.pt(x, y + j * h, 0.06), 0.04)
}

function windowAt(
  g: Wall,
  cx: number,
  y: number,
  w: number,
  h: number,
  bars: number[],
  color: number,
  texture: number,
  grid = false,
) {
  const left = cx - w / 2,
    [u, v, r] = cell(texture)
  g.face('flat', color, left, y, w, h, 0.028)
  g.face('glass', 0xb9cee0, left + 0.063, y + 0.063, w - 0.126, h - 0.126, 0.045, [
    u + 0.014,
    v + 0.012,
    r - 0.014,
    v + 0.077,
  ])
  for (const ratio of bars) g.face('flat', color, left + w * ratio - 0.023, y, 0.046, h, 0.064)
  if (grid) {
    for (let i = 1; i < 4; i++) {
      g.face('flat', ivory, left + w * (0.25 + i * 0.125), y, 0.014, h, 0.063)
      g.face('flat', ivory, left + w * 0.25, y + (h * i) / 4, w / 2, 0.014, 0.064)
    }
  }
  g.ledge(color, cx, y, w + 0.025, 0.052, 0.112, 0.058)
}

function upper(f: Wall, id: Site, near: boolean) {
  const { paint, trim, top, drive } = homes[id]
  const olive = id === '0097539',
    gray = id === '0098454',
    corner = id === '0122171'
  const y = top - (olive || gray || corner ? 2.14 : 1.99)
  if (near) {
    const vertical = corner || id === '0157091'
    const shade = vertical
      ? corner
        ? 0x938fa9
        : 0x3e5769
      : olive
        ? 0x4e5225
        : gray
          ? 0x424845
          : id === '0155302'
            ? 0xb3aa9b
            : 0x486782
    if (vertical)
      for (let x = 0.115; x < f.len; x += 0.118)
        f.face('flat', shade, x, corner ? top - 2.85 : y, 0.015, corner ? 2.85 : top - y, 0.011)
    if (!corner && id !== '0155158' && id !== '0129309') {
      for (let h = vertical ? y : top; h > top - (olive || gray ? 2.85 : 2.56); h -= 0.159)
        f.face('flat', shade, 0, h, f.len, 0.014, 0.013)
    }
  }
  if (olive || gray || corner) {
    for (const i of [0, 1]) {
      const cx = i ? f.len - 1.86 : 1.86
      windowAt(
        f,
        cx,
        y,
        corner ? 2.69 : 2.43,
        1.55,
        gray ? [i ? 0.68 : 0.32] : [0.25, 0.75],
        trim,
        51 + i,
        near && corner,
      )
    }
    if (gray) {
      // Faceted concrete squares run across the skirt and up the right jamb.
      const w = 0.626,
        start = f.len - 0.22 - 5 * w
      for (let col = 0; col < 5; col++)
        for (let row = 0; row < (col === 4 ? 5 : 1); row++) {
          const x = start + w * col,
            h = top - 2.83 + w * row
          const a = f.pt(x, h, 0.023),
            b = f.pt(x + w, h, 0.023),
            c = f.pt(x + w, h + w, 0.023),
            d = f.pt(x, h + w, 0.023)
          const mid = f.pt(x + w * 0.48, h + w * 0.48, 0.149)
          for (const [p, q] of [
            [a, b],
            [b, c],
            [c, d],
            [d, a],
          ])
            f.b.triangle('flat', row % 2 === col % 2 ? 0x808782 : 0xb9bcb0, p, q, mid)
        }
      f.ledge(trim, f.len - 1.79, y - 0.047, 3.19, 0.09, 0.218, 0.088)
    }
    if (corner) {
      diamond(f, f.len / 2, y + 0.775, 0.51, 0.674)
      f.ledge(trim, f.len / 2, y, f.len - 1, 0.063, 0.141, 0.075)
    }
    return
  }
  const peach = id === '0155158',
    sand = id === '0129309',
    slate = id === '0157091'
  const x = f.len * 0.235
  if (!peach) {
    windowAt(f, x, y, sand ? 1.11 : 1.27, 1.48, slate ? [0.5] : [], ivory, 53)
    if (sand) {
      // One casement is pushed outward from the left jamb.
      const a = point(f, x - 0.49, 0.73),
        b = point(f, x + 0.5, 0.082)
      const leaf = new Wall(f.b, ...a, ...b)
      for (const h of [y + 0.05, y + 1.43]) leaf.ledge(ivory, leaf.len / 2, h, leaf.len, 0.052, 0.055, 0)
      for (const u of [0, leaf.len]) leaf.ledge(ivory, u, y + 0.74, 0.046, 1.38, 0.055, 0)
    } else if (!slate) f.face('flat', ivory, x - 0.625, y + 0.7, 1.25, 0.048, 0.076)
  }
  const w = peach ? 2.75 : slate ? 2.61 : 2.89
  windowAt(
    f,
    drive,
    y,
    w,
    1.48,
    peach ? [0.25, 0.5, 0.75] : [0.275, 0.725],
    slate ? 0xb1b8b5 : trim,
    slate ? 55 : 52,
  )
  if (near && (peach || slate || id === '0155302')) {
    const center = id === '0155302'
    const l = drive - (center ? 0.21 : 0.475) * w,
      r = 2 * drive - l
    for (let a = l; a < r - 0.035; a += 0.074)
      f.face(
        'flat',
        peach ? 0xb0baaf : slate ? 0xc3bfb6 : 0x90a5a8,
        a,
        y + (center ? 0.38 : 0.073),
        0.037,
        center ? 1.01 : 1.321,
        0.054,
      )
  }
  if (!sand && !peach)
    for (const h of [y, y + 1.5])
      f.ledge(id === '0155302' ? 0x829aa7 : paint, f.len / 2, h, f.len, 0.041, 0.084, 0.046)
}

function garage(
  g: Wall,
  x: number,
  y: number,
  w: number,
  body: number,
  cols: number,
  rows: number,
  near: boolean,
) {
  const h = 2.15,
    l = x - w / 2
  g.face('flat', cols > 1 ? 0xb7babb : body, l - 0.051, y - 0.28, w + 0.102, h + 0.354, 0.019)
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const left = l + (w * i) / cols,
        low = y + (h * j) / rows
      g.face('flat', body, left + 0.026, low + 0.024, w / cols - 0.052, h / rows - 0.048, 0.039)
      if (near && cols > 2)
        g.face(
          'flat',
          cols === 3 && j === 0 && i !== 1 ? 0x55504d : body,
          left + 0.076,
          low + 0.067,
          w / cols - 0.152,
          h / rows - 0.134,
          0.054,
        )
    }
}

function narrow(
  g: Wall,
  id: Site,
  p: Point[],
  base: number,
  ceiling: number,
  parts: Part[],
  near: boolean,
  access?: Access,
) {
  const { paint, drive, slab, top } = homes[id]
  const corner = id === '0122171',
    olive = id === '0097539'
  const x = corner ? 1.17 : 6.46,
    sill = corner ? 50.45 : olive ? 37.2 : 39.17
  const left = x - 0.75,
    right = x + 0.75,
    depth = olive ? 0.69 : 0.95
  shell(
    g.b,
    parts,
    [
      p[0],
      point(g, left, 0),
      point(g, left, -depth),
      point(g, right, -depth),
      point(g, right, 0),
      ...p.slice(1),
    ],
    base,
    ceiling,
    corner ? paint : olive ? 0x6c6b58 : 0x444c4a,
  )
  const back = panel(g, 0, g.len, -depth)
  back.face('flat', dark, left, sill - 0.24, 1.5, 2.47, 0.025)
  back.face('flat', corner ? ivory : 0x464440, x - 0.39, sill, 0.91, 2.1, 0.038)
  if (corner) {
    for (let i = 0; i < 12; i++) {
      const angle = (i * Math.PI) / 6
      back.b.triangle(
        'flat',
        dark,
        back.pt(x + 0.07, sill + 1.51, 0.049),
        back.pt(x + 0.07 + 0.104 * Math.cos(angle), sill + 1.51 + 0.216 * Math.sin(angle), 0.049),
        back.pt(
          x + 0.07 + 0.104 * Math.cos(angle + Math.PI / 6),
          sill + 1.51 + 0.216 * Math.sin(angle + Math.PI / 6),
          0.049,
        ),
      )
    }
    back.ledge(dark, x - 0.318, sill + 1.02, 0.048, 0.2, 0.051, 0.057)
    diamond(g, 7.66, slab + 1.53, 0.126, 0.146)
  }
  if (olive) {
    solid(g, parts, 0xc1b6a7, 0.485, 1.115, -5.64, -4.96, top, 43.44)
    for (let i = 0; i < 13; i++) g.ledge(dark, left + 0.125 * i, sill + 1.065, 0.024, 2.13, 0.036, 0.024)
    for (const h of [0, 1.06, 2.13]) g.ledge(dark, x, sill + h, 1.5, 0.032, 0.042, 0.024)
    parts.push(volume(g, x, 0.025, 1.5, 0.04, sill - 0.2, sill + 2.13))
    g.b.solid('crown', 0x456037, ...g.pt(5.57, sill + 0.7, 0.574), 0.964, 1.461, 0.97)
  }
  garage(
    g,
    drive,
    slab,
    corner ? 4.78 : 4.84,
    corner ? 0xe9e9e6 : olive ? 0xd9991a : 0x343a39,
    1,
    corner ? 5 : 1,
    near,
  )
  if (!corner)
    for (let i = 0; i < 3; i++) {
      const y = slab + 0.31 - 0.31 * i
      solid(g, parts, olive ? 0x968679 : 0x6e766d, 0.035, 0.43, i * 1.09, (i + 1) * 1.09, y - 1.32, y)
    }
  const run = corner ? 2.4 : 3.32
  apron(g, drive, slab, 4.84, 0, access, run)
  apron(g, x, sill, 1.5, depth, access, run)
}

function porch(
  g: Wall,
  id: Site,
  p: Point[],
  base: number,
  ceiling: number,
  parts: Part[],
  near: boolean,
  access?: Access,
) {
  const { slab: y, edge, paint, drive } = homes[id]
  const front = edge - 0.06,
    split = g.len * 0.42
  const back = panel(g, 0, g.len, -1.04)
  shell(g.b, parts, [point(back, 0, 0), point(back, g.len, 0), ...p.slice(2)], base, ceiling, paint)
  for (const [l, r] of [
    [0, 0.245],
    [g.len - 0.21, g.len],
  ])
    solid(g, parts, paint, l, r, -1.04, front, base, ceiling)
  // Keep room to turn from the drive into the covered porch behind this pier.
  solid(g, parts, paint, split - 0.226, split + 0.226, front - 0.35, front, base, ceiling)
  const sand = id === '0129309',
    cream = id === '0155302',
    slate = id === '0157091',
    blue = id === '0152271',
    peach = id === '0155158'
  solid(g, parts, paint, 0.235, split - 0.224, front - 0.195, front, base, y + (peach ? 0.44 : 0.803))
  if (peach) {
    for (let i = 0; i < 2; i++)
      for (let x = 0.34; x < split - 0.275; x += 0.22)
        diamond(panel(g, 0, g.len, front - 0.16), x, y + 0.55 + i * 0.204, 0.11, 0.102, 0xb4735a)
  }
  if (slate || cream) {
    for (const h of [0.854, 1.079, 1.303])
      g.ledge(dark, split / 2, y + h, split - 0.46, 0.035, 0.04, front - 0.067)
    if (slate) {
      for (let u = 0.28; u < split - 0.213; u += 0.134)
        g.ledge(
          dark,
          u,
          y + 0.803 + (ceiling - y - 0.803) / 2,
          0.021,
          ceiling - y - 0.803,
          0.04,
          front - 0.067,
        )
      parts.push(volume(g, split / 2, front - 0.067, split - 0.46, 0.04, y + 0.803, ceiling))
    }
  }
  const width = sand ? 2.87 : cream ? 2.72 : slate ? 2.42 : blue ? 2.81 : 2.48
  garage(
    back,
    drive,
    y,
    width,
    sand ? 0x6d8087 : cream ? 0x354759 : slate ? 0x92aebb : blue ? 0x38536b : 0xc5886b,
    sand ? 2 : peach ? 3 : slate ? 1 : 4,
    peach ? 5 : 4,
    near,
  )
  if (sand || slate) diamond(back, g.len - 0.57, y + 1.68, 0.126, 0.138)
  // Cypress and street tree hide two door leaves. Keep the recesses in shade.
  back.face('flat', slate ? ivory : dark, 0.65, y, 1.02, 2.165, 0.029)
  back.face(
    'flat',
    sand ? 0x6e3030 : slate ? 0xd2d6ce : blue ? 0xbc5738 : 0x4e4946,
    0.717,
    y,
    0.886,
    2.093,
    0.045,
  )
  if (sand)
    for (let i = 0; i < 3; i++) back.face('flat', 0x50626a, 0.796, y + 0.435 + 0.612 * i, 0.729, 0.333, 0.061)
  if (slate) {
    for (const dx of [-0.831, 0.831])
      back.face('flat', 0x556773, drive + dx - 0.129, y + 0.116, 0.258, 0.136, 0.059)
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 5; j++)
        back.face('flat', 0xa8b6b5, 0.78 + i * 0.26, y + 0.12 + j * 0.389, 0.202, 0.32, 0.06)
    back.face('flat', 0x4c6363, 1.73, y + 0.12, 0.414, 1.914, 0.043)
  }
  if (blue && near)
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5
      g.b.solid(
        'crown',
        0x544335,
        ...back.pt(1.16 + 0.206 * Math.cos(a), y + 1.48 + 0.206 * Math.sin(a), 0.088),
        0.134,
        0.134,
        0.116,
      )
    }
  apron(g, g.len / 2, y, g.len - 0.44, 1.04, access, 2.28)
  const border = sand || cream ? 0xc0b5a4 : 0xb5755d
  solid(g, parts, border, 0.084, split + 0.061, front, 2.912, y - 2, y - 0.28)
  g.ledge(
    sand || slate ? 0xb8ab9b : 0x72594b,
    split * 0.5,
    y - 0.27,
    split - 0.12,
    0.078,
    2.801 - front,
    (2.801 + front) / 2,
  )
  if (sand || blue || slate) {
    for (let i = 0; i < 6; i++)
      g.b.solid(
        'crown',
        blue && i % 2 ? 0x86618a : i % 3 ? 0x658454 : 0x889658,
        ...g.pt(0.4 + (i * (split - 0.894)) / 5, y - 0.089, 2.302 + 0.19 * Math.sin(i)),
        0.456,
        0.38,
        0.506,
      )
    if (blue) {
      g.b.post(0x766052, ...g.pt(1.774, y - 0.26, 2.047), 1.56, 0.096)
      g.b.solid('crown', 0x965445, ...g.pt(1.774, y + 1.276, 2.047), 1.614, 1.486, 1.374)
    }
  }
}

function gable(b: Batch, item: Building, near: boolean, parts: Part[], access?: Access) {
  const { p } = item
  const { paint, top, cap, edge, drive, slab } = homes['0078388']
  const wall = new Wall(b, ...p[2], ...p[3]),
    g = panel(wall, -2.8, wall.len, 0),
    back = panel(g, 0, g.len, -1.5)
  const left = 0,
    right = g.len,
    ridge = 3.73
  const body = [point(back, 0, 0), point(back, g.len, 0), ...p.slice(4)]
  shell(b, parts, body, item.base - 1, top, paint)
  const f = panel(g, 0, g.len, edge)
  solid(g, parts, paint, 0, g.len, -1.5, edge, 51, top)
  // Both roof planes fit the 2023 returns. The collision profile rises
  // in narrow strips so the ridge height does not lift both eaves.
  const a = f.pt(left, top),
    c = f.pt(right, top),
    r = f.pt(ridge, cap)
  const rear = -17.23
  const h = g.pt(left, top, rear),
    j = g.pt(right, top, rear),
    k = g.pt(ridge, cap, rear)
  b.triangle('flat', paint, a, c, r)
  b.triangle('flat', paint, j, h, k)
  b.quad('flat', 0x686966, a, r, k, h)
  b.quad('flat', 0x686966, r, c, j, k)
  for (const tip of [a, c]) b.rod(ivory, r, tip, 0.132)
  for (const side of [left, right])
    for (let i = 0; i < 10; i++) {
      const step = (side - ridge) / 10
      parts.push(
        volume(
          g,
          ridge + (i + 0.5) * step,
          (rear + edge) / 2,
          Math.abs(step),
          edge - rear,
          top,
          cap - (i * (cap - top)) / 10,
        ),
      )
    }
  if (near)
    for (let i = 51.12; i < cap; i += 0.177) {
      const t = Math.max(0, (i - top) / (cap - top))
      f.face('flat', 0x898f88, t * ridge, i, (1 - t) * right, 0.016, 0.015)
    }
  windowAt(f, 1.68, 51.92, 2.758, 1.274, [0.25, 0.75], ivory, 55, near)
  windowAt(f, 5.093, 51.92, 1.034, 1.312, [0.5], ivory, 51)
  windowAt(back, 5.041, 49.235, 1.116, 1.254, [0.5], ivory, 52)
  garage(back, drive, slab, 2.75, ivory, 1, 5, near)
  const floor = 50.95
  for (const [w, x, y] of [
    [back, 3.8, slab],
    [f, 3.681, floor],
    [f, 6.47, floor],
  ] as const) {
    w.face('flat', ivory, x - 0.465, y, 0.93, 2.171, 0.029)
    w.face('flat', x === 6.47 ? 0x545c62 : 0xd6d7d2, x - 0.398, y, 0.796, 2.092, 0.051)
    if (x === 6.47) {
      for (let j = -3; j <= 3; j++) w.ledge(ivory, x + 0.103 * j, y + 1.04, 0.016, 2.08, 0.016, 0.077)
      w.ledge(ivory, x, y + 1.196, 0.81, 0.029, 0.018, 0.078)
    }
    if (x === 3.8)
      for (let i = 0; i < 8; i++) {
        const at = (j: number) =>
          w.pt(x + 0.283 * Math.cos((j * Math.PI) / 8), y + 1.64 + 0.209 * Math.sin((j * Math.PI) / 8), 0.067)
        b.triangle('flat', dark, w.pt(x, y + 1.64, 0.067), at(i), at(i + 1))
      }
  }
  // A thin walkable landing leaves both the lower door and window open.
  const x0 = 3.036,
    x1 = g.len - 0.11,
    center = (x0 + x1) / 2
  g.ledge(ivory, center, floor - 0.082, x1 - x0, 0.164, 2.62, -0.19)
  if (access)
    access.colliders.push(
      access.walker.box(...g.pt(center, floor - 0.082, -0.19), x1 - x0, 0.164, 2.62, g.yaw),
    )
  solid(g, parts, 0x686d65, x0 - 0.076, x1 + 0.087, edge, 1.224, 53.406, 53.54)
  for (const x of [x0 + 0.083, 5.758, 7.17, x1 - 0.05]) {
    solid(
      g,
      parts,
      ivory,
      x - 0.053,
      x + 0.053,
      0.993,
      1.091,
      x === 5.758 || x === x0 + 0.083 ? slab - 0.502 : floor,
      53.42,
    )
  }
  for (const [l, r] of [
    [x0, 5.75],
    [7.183, x1],
  ]) {
    for (const y of [0.211, 0.992]) g.ledge(ivory, (l + r) / 2, floor + y, r - l, 0.07, 0.115, 1.094)
    for (let x = l + 0.108; x < r; x += 0.133) g.ledge(ivory, x, floor + 0.578, 0.034, 0.806, 0.048, 1.094)
    parts.push(volume(g, (l + r) / 2, 1.094, r - l, 0.087, floor, floor + 0.989))
  }
  for (const x of [x0, x1]) {
    for (const y of [0.211, 0.992]) g.ledge(ivory, x, floor + y, 0.085, 0.07, 1.51, 0.338)
    for (let d = -0.34; d < 1.07; d += 0.133) g.ledge(ivory, x, floor + 0.578, 0.048, 0.806, 0.034, d)
    parts.push(volume(g, x, 0.338, 0.085, 1.51, floor, floor + 0.989))
  }
  portalSteps(panel(g, 5.86, 7.08, 1.12), floor, 3.12, near, access, [0, 1.22], 0xa49e8e, undefined, true)
  for (const x of [5.86, 7.08]) {
    const y = b.at(...point(g, x, 4.24))
    parts.push(volume(g, x, 2.68, 0.055, 3.12, y - 0.1, floor + 0.97))
    b.rod(ivory, g.pt(x, floor + 0.976, 1.12), g.pt(x, y + 1.032, 4.24), 0.085)
    for (let i = 0; i <= 16; i++) {
      const t = i / 16
      b.post(ivory, ...g.pt(x, floor + (y - floor) * t, 1.12 + 3.12 * t), 0.998, 0.036)
    }
  }
  apron(g, 1.77, slab, 2.76, 1.5, access, 2.21)
  apron(g, 3.832, slab, 1.308, 1.5, access, 2.21)
}

export function bernalNext11(b: Batch, item: Building, near: boolean, route?: Access): Part[] | undefined {
  const id = item.id as Site
  if (!Object.hasOwn(homes, id)) return
  const { first, count, top, edge, cap, paint } = homes[id]
  const ring = item.p
  if (ring.length !== count || ring[0][0] !== first[0] || ring[0][1] !== first[1]) return
  const parts: Part[] = [],
    access = near ? route : undefined
  if (id === '0078388') {
    gable(b, item, near, parts, access)
    return recordProfile(item, parts)
  }
  const p = id === '0129309' ? [...ring.slice(1), ring[0]] : ring
  const g = new Wall(b, ...p[0], ...p[1])
  const recessed = id !== '0097539' && id !== '0098454' && id !== '0122171'
  const ceiling = top - (recessed ? 2.56 : 2.85),
    f = panel(g, 0, g.len, edge - (recessed ? 0.06 : 0.302))
  const outline = [point(f, 0, 0), point(f, g.len, 0), ...p.slice(2)]
  shell(b, parts, outline, ceiling, top, paint)
  roof(b, outline, ceiling, paint)
  if (id === '0122171') {
    // Three high windows face Powhattan. The side wall sits close to
    // the rising sidewalk, with no second garage or pedestrian opening.
    const side = new Wall(b, ...outline[1], ...outline[2])
    const base = top - 3.46
    side.ledge(paint, side.len / 2, top - 0.082, side.len, 0.384, 0.182, 0.092)
    if (near)
      for (let u = 0.115; u < side.len; u += 0.119)
        side.face('flat', 0x938fa9, u, base, 0.014, top - base, 0.013)
    windowAt(side, side.len * 0.421, top - 1.746, 1.16, 1.216, [0.5], ivory, 54)
    windowAt(side, side.len * 0.594, top - 1.283, 1.498, 0.814, [0.5], ivory, 55)
    windowAt(side, side.len - 0.85, top - 2.02, 1.38, 1.26, [0.5], ivory, 52)
  }
  const color = id === '0155302' ? 0x6f90a6 : paint
  const belt = top - (recessed ? 0.476 : 0.142)
  solid(g, parts, color, 0, g.len, -0.43, edge, belt, cap)
  g.ledge(id === '0155158' ? 0x967662 : 0x969fa0, g.len / 2, cap - 0.011, g.len, 0.036, 0.18, edge - 0.079)
  if (recessed) {
    const rise =
      id === '0129309'
        ? 46.71
        : id === '0155302'
          ? 48.45
          : id === '0157091'
            ? 50.24
            : id === '0152271'
              ? 51.86
              : 53.25
    // The peach house has square shoulders at both ends of a dropped center.
    if (id === '0155158') {
      for (const start of [0, g.len - 1.21])
        solid(g, parts, paint, start, start + 1.21, -0.22, edge, cap, rise)
    } else {
      const start = g.len * 0.724,
        radius = rise - cap
      for (let i = 0; i < 10; i++) {
        const t = (i + 0.5) / 10
        const high = id === '0157091'
          ? rise - radius * Math.sqrt(1 - t ** 2)
          : cap + radius * Math.sqrt(1 - (1 - t) ** 2)
        solid(
          g,
          parts,
          color,
          start + (radius * i) / 10,
          start + (radius * (i + 1)) / 10,
          -0.205,
          edge,
          cap,
          high,
        )
      }
      solid(g, parts, color, start + radius, g.len, -0.205, edge, cap, rise)
    }
    porch(g, id, p, item.base - 1, ceiling, parts, near, access)
  } else narrow(g, id, p, item.base - 1, ceiling, parts, near, access)
  upper(f, id, near)
  return recordProfile(item, parts)
}
