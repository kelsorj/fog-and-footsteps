import { roof, Wall, type Batch, type Building, type Point } from './geometry'

// From the church east to 16th Ave. The corner is assigned to 16th in
// the survey. All five of these wall runs face Vicente, including that one.
// Heights are relative to each footprint datum, in meters.
const row = new Map([
  ['0040195', { start: -6445.82, edge: 13, rear: 6.78, eave: 6.41, peak: 7.65, color: 0xe6b194, tile: 0xad5e43 }],
  ['0043412', { start: -6436.66, edge: 6, rear: 6.1, eave: 6.18, peak: 7.45, color: 0xe8e5da, tile: 0xb75b39 }],
  ['0075011', { start: -6428.74, edge: 6, rear: 6.72, eave: 6.59, peak: 8.17, color: 0xaaa9a6, tile: 0x696a6a }],
  ['0088628', { start: -6422.93, edge: 5, rear: 6.34, eave: 6.28, peak: 7.56, color: 0xd1beab, tile: 0x95694c }],
  ['0033993', { start: -6411.53, edge: 3, rear: 6.25, eave: 5.94, peak: 7.2, color: 0x8299a4, tile: 0x626563 }],
])
const ivory = 0xeee9de,
  iron = 0x393634,
  slate = 0x304353

// The tiled saddles only extend over the front rooms. The survey shows
// nearly level rear roofs behind them, including the notches at the sides.
function ridge(
  w: Wall,
  left: number,
  right: number,
  y: number,
  high: number,
  depth: number,
  tile: number,
  stucco: number,
  across: boolean,
) {
  const b = w.b
  const pitch = (u: number, v: number, h: number) => w.pt(u, h, -v)
  const l = left - 0.08,
    r = right + 0.08
  const a = pitch(l, -0.19, y),
    d = pitch(r, -0.19, y)
  const c = pitch(r, depth, y),
    e = pitch(l, depth, y)
  const p = across ? pitch(l, depth / 2, high) : pitch((l + r) / 2, -0.19, high)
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

function windowPane(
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

function arch(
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

function garage(w: Wall, u: number, floor: number, width: number, color: number, panes: boolean) {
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

function railing(w: Wall, u: number, floor: number, span: number, out: number) {
  for (const h of [0.08, 0.82]) w.ledge(iron, u, floor + h, span, 0.05, 0.05, out)
  const divisions = Math.ceil(span / 0.2)
  for (let j = 0; j <= divisions; j++)
    w.ledge(iron, u + span * (j / divisions - 0.5), floor + 0.45, 0.026, 0.75, 0.026, out)
}

export function vicenteHouse(batch: Batch, lot: Building, near: boolean) {
  const { id, base, p } = lot
  const house = row.get(id)
  if (!house || p[0][0] !== house.start) return
  const { edge, rear, eave, peak, color, tile } = house
  const next = (edge + 1) % p.length
  const w = new Wall(batch, ...p[edge], ...p[next])
  const peach = id === '0040195',
    white = id === '0043412',
    gray = id === '0075011'
  const blue = id === '0033993'
  const stair = peach || white
  const span = w.len - (stair ? 1.5 : 0)
  const center = span / 2
  const coords = (u: number, v: number): Point => {
    const [x, , z] = w.pt(u, 0, v)
    return [x, z]
  }
  const ground = (u: number, v = 0) => batch.at(...coords(u, v))
  // Small terrain-following patches stop short of the public sidewalk.
  function paving(left: number, right: number, length: number, finish: number) {
    const point = (u: number, v: number) => w.pt(u, ground(u, v) + 0.055, v)
    const columns = Math.ceil(right - left)
    for (let j = 0; j < columns; j++) {
      const a = left + ((right - left) * j) / columns
      const b = left + ((right - left) * (j + 1)) / columns
      for (let i = 0; i < length; i++) {
        const v = Math.min(length, i + 1)
        batch.quad('flat', finish, point(a, i), point(a, v), point(b, v), point(b, i))
      }
    }
  }
  const shell = p.slice()
  // The exterior stairs run back into a cutout, not out across the walk.
  if (stair) shell.splice(next, 1, coords(span, 0), coords(span, -4), coords(w.len, -4))
  const low = base + rear - 0.06
  for (const [i, a] of shell.entries()) {
    const b = shell[(i + 1) % shell.length]
    const wall = new Wall(batch, ...a, ...b)
    wall.face('flat', color, 0, base - 3, wall.len, low - base + 3)
  }
  roof(batch, shell, low, 0x89837a)
  const frontY = base + eave
  const high = base + peak
  // Tile pitches on the first two houses run at right angles to one another.
  const depth = stair ? 3.85 : 4.65
  if (frontY > low) w.ledge(color, center, (low + frontY) / 2, span, frontY - low, depth, -depth / 2)
  ridge(w, 0, span, frontY, high, depth, tile, color, !peach)
  w.ledge(peach ? color : ivory, center, frontY - 0.07, span + 0.1, 0.12, 0.3, 0.05)
  const stack = gray ? span - 0.58 : 0.45
  if (peach || white || gray || blue) {
    w.ledge(color, stack, high - 0.58, 0.64, 1.8, 0.65, -1.55)
    w.ledge(iron, stack, high + 0.34, 0.71, 0.08, 0.72, -1.55)
  }
  const parts = [{ p, base: base - 3, top: high + (id === '0088628' ? 0 : 0.38) }]
  if (!near) return parts
  function shrub(u: number, v: number, size: number) {
    batch.solid('crown', 0x466130, ...w.pt(u, ground(u, v) + 0.75 * size, v), size, 1.67 * size, size, u)
  }
  if (stair) {
    const stairX = span + 0.75,
      first = ground(stairX)
    const landing = base + 3.19
    w.face('flat', 0x332d2b, span + 0.16, landing, 1.14, 2.2, -3.98)
    w.ledge(tile, stairX, landing + 2.4, 1.57, 0.21, 1.1, -3.48)
    const steps = Math.round((landing - first) / 0.183)
    for (let i = 0; i < steps; i++) {
      const d = 4 / steps
      const top = first + ((landing - first) * (i + 1)) / steps
      w.ledge(white ? 0xb87464 : 0xd7b08a, stairX, (top + first - 1) / 2, 1.46, top - first + 1, d, -(i + 0.5) * d)
      w.ledge(color, span + 1.42, (top + first) / 2, 0.15, top - first + 1.6, d, -(i + 0.5) * d)
    }
    batch.rod(iron, w.pt(stairX, first + 0.85, 0), w.pt(stairX, landing + 0.85, -4), 0.05)
    for (let j = 0; j <= 4; j++)
      w.ledge(iron, stairX, first + ((landing - first) * j) / 4 + 0.42, 0.045, 0.86, 0.045, -j)
    if (white) {
      for (const x of [center - 1.13, center + 1.13]) paving(x - 0.44, x + 0.44, 4.5, 0xbfb9b1)
      paving(center - 0.69, center + 0.69, 4.5, 0x88845c)
    } else paving(center - 1.78, center + 1.78, 4.5, 0xbab1a4)
    garage(w, center, ground(center), 2.94, peach ? 0xc19477 : 0xc8c8c1, false)
    if (peach) {
      const stone = 0x905b48
      w.ledge(color, center, base + 4.35, 4.4, 2.99, 0.57, 0.28)
      arch(w, center, base + 3.38, 1.57, 0.31, 2.09, 0.61, stone, slate, true)
      for (const side of [-1, 1]) {
        w.ledge(stone, center + side * 0.73, base + 4.25, 0.085, 1.73, 0.075, 0.66)
        w.ledge(stone, center + side * 1.58, base + 1.6, 0.21, 2.6, 0.18, 0.08)
        windowPane(w, center + side * 2.19, base + 1.5, 0.42, 0.92, 1, 0.01, stone)
      }
      w.ledge(stone, center, base + 3.36, 3.35, 0.13, 0.24, 0.64)
    } else {
      for (const j of [-1, 0, 1]) {
        const u = center + j * 1.8
        arch(w, u, base + 3.01, 0.73, 1.64, 0.81, 0.06, ivory, 0x536671)
        w.ledge(ivory, u, base + 2.97, 1.59, 0.12, 0.39, 0.12)
        railing(w, u, base + 3, 1.5, 0.29)
      }
      for (const u of [0.7, span - 0.7]) shrub(u, 1.02, 1.37)
    }
  } else if (blue) {
    const side = new Wall(batch, ...p[next], ...p[0])
    const hip = high
    paving(0, span, 3.97, 0x6b8045)
    w.ledge(color, 2.55, base + 4.19, 5.06, 3.36, 0.6, 0.29)
    const apex = w.pt(2.55, hip, 0.62)
    batch.triangle('flat', color, w.pt(0, frontY - 0.15, 0.62), w.pt(5.1, frontY - 0.15, 0.62), apex)
    for (const edge of [0, 5.1]) batch.rod(ivory, apex, w.pt(edge, frontY - 0.15, 0.62), 0.12)
    windowPane(w, 2.55, base + 3, 3.36, 1.94, 3, 0.6)
    windowPane(w, 2.59, base + 0.8, 2.88, 1.44, 4)
    windowPane(w, 7.3, base + 3.35, 1.95, 1.7, 2)
    windowPane(w, 7.3, base + 0.87, 1.58, 1.32, 2)
    for (const u of [2.52, 6.4]) garage(side, u, base - 0.12, 3.15, 0xb9beba, true)
    for (const u of [2.06, 6.34, 12.1, 15.36]) windowPane(side, u, base + 3.3, u === 6.34 ? 2.65 : 1.55, 1.78, 2)
    ridge(side, 4.25, 8.43, base + 5.75, base + 6.85, 1.68, tile, color, false)
    for (let i = 0; i < 6; i++) shrub(0.68 + i * 1.52, 1.3, i % 3 ? 0.91 : 1.29)
  } else {
    const u = span * 0.74
    paving(u - 1.56, u + 1.56, 4.09, 0xbab2a8)
    garage(w, u, ground(u), 2.82, 0xbfc1bf, gray)
    const door = span * 0.255
    if (gray) arch(w, door, ground(door), 0.74, 2.15, 0.6, 0.04, color, 0x403d37)
    else w.face('flat', 0x514840, door - 0.69, ground(door), 1.38, 2.48, 0.035)
    w.face('flat', gray ? 0x716960 : 0x826d59, door - 0.54, ground(door) + 0.36, 1.08, 1.97, 0.077)
    w.ledge(0xa39274, door + 0.37, ground(door) + 1.31, 0.08, 0.16, 0.09, 0.12)
    for (let i = 0; i < 3; i++) w.ledge(0xb1a396, door, ground(door) - 0.3 + i * 0.14, 1.33, 0.67, 0.24, 0.6 - i * 0.24)
    w.ledge(ivory, center, base + 2.95, span, 0.13, 0.25, 0.1)
    windowPane(w, door, base + 3.61, 2.28, 1.77, 3)
    w.ledge(gray ? color : ivory, u, base + 4.56, 3.28, 3.52, 0.49, 0.235)
    if (gray) {
      ridge(w, u - 1.64, u + 1.64, frontY - 0.31, high - 0.19, 1.9, ivory, color, false)
      arch(w, u, base + 3.09, 0.86, 1.95, 0.65, 0.52, ivory, slate)
      w.ledge(ivory, u, base + 4.06, 0.073, 2, 0.08, 0.56)
      w.ledge(ivory, u, base + 5.03, 1.73, 0.07, 0.08, 0.56)
      for (const side of [-1, 1])
        batch.rod(ivory, w.pt(u, base + 5.03, 0.55), w.pt(u + side * 0.59, base + 5.52, 0.55), 0.04)
      w.ledge(ivory, u, base + 2.91, 3.34, 0.15, 1.14, 0.54)
      railing(w, u, base + 3, 3.1, 1.07)
    } else {
      arch(w, u, frontY - 0.47, 1.61, 0.25, 0.62, 0.51, ivory, ivory)
      windowPane(w, u, base + 3.34, 1.38, 2.24, 2, 0.5)
      for (const du of [-1.26, 1.26]) w.ledge(color, u + du, base + 4.58, 0.09, 2.87, 0.11, 0.53)
      for (const x of [0.4, 3.06]) shrub(x, 0.81, 0.8)
    }
  }
  return parts
}
