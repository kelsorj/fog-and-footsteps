// Opposite faces of the hill between Bradford and Carver. USGS 2023 roof
// returns are in local elevation coordinates. The rear grade on Bernal
// Heights Blvd is about four metres below the entrance. Keep the upper
// windows relative to the roof, the garage and gate relative to the drive.
import { type Batch, type Building, cell, Wall } from './geometry'
import { garage, iron, ivory, point, shell, shrub, type Part } from './houseDetails'
import { gate, projection } from './surveyDetails'
import { recordProfile } from './surveyLevels'

type Home = [
  x: number, z: number, vertices: number, side: number, top: number,
  paint: number, trim: number, drive: number, entry: number, width: number,
]
const homes = new Map<string, Home>([
  // Bernal Heights Boulevard, west to east. Each has one wide garage.
  ['0096356', [-944.09, 5505.31, 4, 0, 69.19, 0xd6d2c4, 0x463b32, 0xc5c5bc, 1.49, 5.23]],
  ['0096945', [-935.17, 5504.46, 4, 0, 69.78, 0x476882, 0xe4e6e0, 0xcecdc0, 1.61, 5.17]],
  ['0097836', [-926.48, 5504.88, 4, 0, 70.54, 0xb9c8d1, 0x5e6d79, 0xabb9c2, 1.71, 5.12]],
  ['0101327', [-917.87, 5505.09, 4, 0, 71.18, 0xbac2c8, 0x35404b, 0x26303f, 1.65, 5.08]],
  ['0104668', [-920.18, 5516.84, 4, 2, 71.96, 0xd0b998, 0x54483b, 0xa4baca, 1.66, 5.20]],
  // Powhattan Avenue. Two single doors on each lot. The 2023 oblique
  // confirms new black trim on the fourth home since the 2016 side view.
  ['0147716', [-948.58, 5524.69, 4, 2, 62.86, 0x858d89, 0x444744, 0xe4dfd6, 0.98, 2.40]],
  ['0143375', [-951.25, 5534.53, 4, 0, 62.91, 0xb9bd99, ivory, 0xedeae5, 1.04, 2.62]],
  ['0146451', [-931.68, 5528.49, 4, 2, 63.00, 0xd1d6d7, ivory, 0xeee6d9, 1.12, 2.44]],
  ['0135451', [-934.07, 5538.18, 6, 0, 63.12, 0xc9d1d5, 0x252d32, 0xe5e7e6, 0.94, 2.38]],
  ['0143678', [-926.15, 5540.00, 4, 0, 63.23, 0xa75735, 0xe7d5be, 0x51738b, 1.08, 2.68]],
])

function siding(w: Wall, low: number, high: number, vertical: boolean, paint: number) {
  if (vertical) {
    for (let u = 0.12; u < w.len; u += 0.13)
      w.face('flat', paint, u, low, 0.011, high - low, 0.009, undefined, 0.60)
  } else {
    for (let y = low + 0.12; y < high; y += 0.18)
      w.face('flat', paint, 0, y, w.len, 0.013, 0.011, undefined, 0.51)
  }
}

// One picture light with sliding returns above Bernal, a deep fixed
// upper pane with three short vents on Powhattan.
function picture(w: Wall, u: number, y: number, span: number, h: number, trim: number, vents: boolean) {
  const l = u - span / 2
  w.face('flat', trim, l, y, span, h, 0.028)
  w.face('glass', 0xc9d1d4, l + 0.071, y + 0.076, span - 0.142, h - 0.152, 0.042,
    cell(16 + Math.abs(Math.floor(w.x + 2 * u + y)) % 16))
  const bars = vents ? [0.33, 0.67] : [0.23, 0.77]
  for (const t of bars) w.face('flat', vents ? trim : ivory, l + span * t, y + 0.04, 0.048, (vents ? h * 0.32 : h) - 0.06, 0.055)
  if (vents) w.ledge(trim, u, y + h * 0.31, span, 0.059, 0.063, 0.058)
  w.ledge(trim, u, y, span + 0.077, 0.068, 0.14, 0.052)
}

function uphill(w: Wall, parts: Part[], id: string, home: Home, near: boolean) {
  const [, , , , high, paint, trim, drive, door, span] = home
  const L = w.len
  const blue = id === '0096945', dark = id === '0101327'
  const vertical = id === '0096356' || id === '0104668'
  const low = high - 3.36
  const front = projection(w, parts, L / 2, L - 0.06, low, high, paint)
  if (near && (vertical || blue)) siding(front, low, high, vertical, paint)
  if (id === '0097836') {
    if (near) siding(front, low, high - 2.03, true, paint)
    front.ledge(trim, front.len / 2, high - 2.03, front.len, 0.11, 0.15, 0.04)
  }
  front.ledge(trim, front.len / 2, high - 0.13, front.len + 0.07, 0.26, 0.18, 0.055)
  for (const t of [0.26, 0.74]) picture(front, t * front.len, high - 1.98, front.len * 0.37,
    1.40, vertical ? trim : ivory, false)
  if (id === '0096356') {
    for (const y of [high - 1.98, high - 0.61]) front.ledge(trim, front.len / 2, y, 1.07, 0.08, 0.07, 0.061)
  }
  const mid = L - span / 2 - 0.43
  const base = w.b.at(...point(w, mid, 0))
  const doorY = w.b.at(...point(w, door, 0))
  if (dark) w.face('flat', 0x252931, 0, base - 0.49, L, low - base + 0.49, 0.018)
  const edge = dark ? 0x8d9293 : 0x4f4943
  gate(w, door, 1.44, edge, near)
  w.ledge(0x343335, door, doorY + 2.37, 1.69, 0.09, 0.19, 0.096)
  const left = mid - span / 2
  w.face('flat', iron, left - 0.071, base - 0.37, span + 0.142, 2.74, 0.036)
  w.face('flat', drive, left, base - 0.36, span, 2.61, 0.049)
  if (near) for (let j = 1; j <= 6; j++) w.face('flat', drive, left, base + 0.32 * j, span, 0.02, 0.056, undefined, 0.45)
  if (blue) {
    for (let i = 0; i < 4; i++) w.face('glass', 0x89999b, left + 0.064 + i * span / 4, base + 1.83,
      span / 4 - 0.13, 0.34, 0.062, cell(23))
    if (near) w.ledge(ivory, mid + 0.55, low + 0.66, 0.17, 0.12, 0.17, 0.64)
  }
  if (id === '0104668') for (const x of [left + 0.71, left + span - 0.71])
    w.face('flat', 0x7e7564, x - 0.19, base + 0.26, 0.38, 0.16, 0.061)
  if (near && !dark && id !== '0104668') {
    for (const x of [0.46, left - 0.44]) {
      if (id === '0096356') w.ledge(0x9c5945, x, doorY + 0.04, 0.91, 0.31, 0.54, 0.45)
      shrub(w, x, 0.62, blue ? 1.21 : 0.86)
    }
  }
}

function downhill(w: Wall, parts: Part[], id: string, home: Home, near: boolean) {
  const [, , , , high, paint, trim, drive, door, span] = home
  const L = w.len
  const base = w.b.at(...point(w, L / 2, 0))
  const low = high - 5.81
  const red = id === '0143678', green = id === '0143375'
  const front = projection(w, parts, L / 2, L - 0.06, low, high, paint)
  if (near) {
    siding(front, low, high, false, paint)
    siding(w, base + 2.42, low, false, red ? 0xc5cacc : paint)
    if (red) {
      // Alternating short cedar shingles end at the side corner.
      for (let j = 0; j < 26; j++) {
        const start = 0.11 + (j % 2) * 0.18
        for (let u = start; u < front.len; u += 0.37)
          front.face('flat', paint, u, low + j * 0.22, 0.009, 0.22, 0.014, undefined, 0.54)
      }
    }
  }
  const cap = red ? 0x81442f : ivory
  front.ledge(cap, front.len / 2, high - 0.09, front.len + 0.12, 0.18, 0.26, 0.089)
  for (const t of [0.217, 0.783]) {
    for (const y of [low + 0.42, low + 3.23]) {
      const u = front.len * t, span = front.len * 0.323
      picture(front, u, y, span, 2.04, trim, true)
      if (near && id === '0147716') {
        for (let j = 1; j < 12; j++) front.face('flat', trim, u - span / 2 + span * j / 12, y, 0.019, 0.67, 0.085)
      }
    }
  }
  if (red) {
    // The shingled end house has a solid blue door and narrow sidelight.
    const y = w.b.at(...point(w, door, 0))
    w.face('flat', ivory, door - 0.78, y - 0.18, 1.56, 2.59, 0.034)
    w.face('flat', 0x2d3038, door - 0.7, y - 0.16, 1.4, 2.48, 0.048)
    w.face('flat', drive, door - 0.64, y - 0.12, 0.96, 2.37, 0.064)
    if (near) w.ledge(ivory, door + 0.21, y + 1.06, 0.035, 0.23, 0.04, 0.094)
  } else gate(w, door, 1.39, green ? ivory : 0x574d45, near)
  for (const t of [0.394, 0.812]) {
    const u = t * L
    garage(w, u, w.b.at(...point(w, u, 0)), span, drive, red || green)
  }
  if (!near) return
  if (green || red) {
    const u = door + 0.85
    const points = red ? [u, L * 0.59, L - 0.29] : [u]
    for (const x of points) {
      for (let j = 0; j < 4; j++)
        w.b.solid('crown', j % 2 ? 0x394a26 : 0x4e5d33,
          ...w.pt(x, base + 0.51 + j * 0.65, 0.31), 0.61, 0.93, 0.64)
    }
    const end = red ? L - 0.25 : 2.78
    for (let x = 0.38; x < end; x += 0.33) {
      const y = base + 2.41 + Math.sin(x * 3.61) * 0.13
      w.b.solid('crown', 0x425632, ...w.pt(x, y, 0.38), 0.77, 0.65, 0.58)
      if (x < 3.2) w.b.solid('crown', 0xb64252, ...w.pt(x, y + 0.14, 0.56), 0.42, 0.29, 0.44)
    }
  }
}

export function southernNext(b: Batch, lot: Building, near: boolean) {
  const home = homes.get(lot.id)
  if (!home || lot.p.length !== home[2] || lot.p[0][0] !== home[0] || lot.p[0][1] !== home[1]) return
  const p = lot.p, i = home[3]
  const w = new Wall(b, ...p[i], ...p[i + 1])
  const parts: Part[] = []
  const onPowhattan = home[1] > 5520
  const paint = lot.id === '0143678' ? 0xc5cacc : home[5]
  shell(b, parts, p, lot.base - 0.65, home[4], paint, 0x908e87)
  if (onPowhattan) downhill(w, parts, lot.id, home, near)
  else uphill(w, parts, lot.id, home, near)
  if (near && (lot.id === '0147716' || lot.id === '0143678' || lot.id === '0096356')) {
    const j = lot.id === '0147716' ? 1 : i + 1
    const side = new Wall(b, ...p[j], ...p[j + 1])
    siding(side, lot.base - 0.35, home[4], false, paint)
  }
  return recordProfile(lot, parts)
}
