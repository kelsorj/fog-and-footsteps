import { Wall, roof, type Batch, type Building, type Point } from './geometry'
import { bay, iron, ivory, panel, point, railing, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import { projection } from './surveyDetails'
import { measuredHeight, recordProfile } from './surveyLevels'
import { universityGrille } from './universityTerrace'

// West side of University from Bacon. The long face of the green corner
// house, including its entrance and only garage, is around the corner.
type Home = {
  edge: number
  paint: number
  trim: number
  base: number
  garage: number
  width: number
  curb: Point
  leftGate?: boolean
}
const brick = 0x985746, buff = 0xbaa18a, wine = 0x993f3b, brown = 0x795548
const row = new Map<string, Home>([
  ['0067541', { edge: 1, paint: 0xd7e5bd, trim: 0x796c65, base: 0xd7e5bd, garage: 13.25, width: 4.67, curb: [-1565.20, 7288.92] }],
  ['0110293', { edge: 0, paint: 0xe6e8e5, trim: 0x837a76, base: buff, garage: 3.20, width: 4.69, curb: [-1543.34, 7300.26] }],
  ['0110084', { edge: 0, paint: 0x9a9a7a, trim: 0x6e6956, base: buff, garage: 3.11, width: 4.62, curb: [-1542.12, 7307.70] }],
  ['0108666', { edge: 2, paint: 0x999d9e, trim: ivory, base: brick, garage: 3.14, width: 4.88, curb: [-1540.84, 7315.53] }],
  ['0074005', { edge: 0, paint: 0xd4a27c, trim: 0xb87830, base: buff, garage: 2.92, width: 4.53, curb: [-1539.56, 7323.39] }],
  ['0069243', { edge: 0, paint: ivory, trim: wine, base: buff, garage: 3.09, width: 4.92, curb: [-1538.42, 7330.31] }],
  ['0068587', { edge: 0, paint: ivory, trim: 0x7e9fb4, base: ivory, garage: 3.03, width: 4.59, curb: [-1537.14, 7338.15] }],
  ['0074261', { edge: 0, paint: 0xf2dda1, trim: 0xba6c46, base: 0xe9c989, garage: 3.07, width: 4.63, curb: [-1535.92, 7345.58] }],
  ['0061243', { edge: 0, paint: 0xeae4d9, trim: 0x924433, base: 0xb47b65, garage: 4.46, width: 4.54, curb: [-1532.53, 7366.28], leftGate: true }],
  ['0058317', { edge: 3, paint: 0xf1e4df, trim: 0xa35941, base: brown, garage: 2.13, width: 3.84, curb: [-1531.08, 7375.16] }],
  ['0040535', { edge: 2, paint: 0xe8deca, trim: 0x795c47, base: brown, garage: 5.26, width: 4.16, curb: [-1530.03, 7381.56], leftGate: true }],
  ['0055268', { edge: 6, paint: 0xeadfcb, trim: 0x716153, base: 0xb49f8c, garage: 3.03, width: 4.8, curb: [-1528.43, 7391.35] }],
])

export function baconCornerDrives(lots: Building[], visit: (at: Point, curb: Point, width: number, cut: boolean) => void) {
  for (const lot of lots) {
    const h = row.get(lot.id)
    if (!h || measuredHeight(lot) === undefined) continue
    const [x, z] = lot.p[h.edge], [x2, z2] = lot.p[h.edge + 1]
    const t = h.garage / Math.hypot(x2 - x, z2 - z)
    visit([x + t * (x2 - x), z + t * (z2 - z)], h.curb, h.width, false)
  }
}

// A single fenced parcel in the 2023 street sequence. Both original rings
// have ground-level lidar returns. Preserve their source IDs in the survey.
export function vacantUniversityLot(lot: Building) {
  return lot.p.length === 4 && (
    lot.id === '0142068' && lot.p[0][0] === -1559.61 ||
    lot.id === '0150774' && lot.p[0][0] === -1563.73
  )
}

export function universityFence(b: Batch, near: boolean) {
  const w = new Wall(b, -1539.28, 7365.17, -1541.55, 7350.20)
  const y = b.at(...point(w, w.len / 2, 0))
  w.ledge(0xded2af, w.len / 2, y + 0.48, w.len, 1.98, 0.12)
  w.ledge(0x99876b, w.len / 2, y + 1.47, w.len, 0.045, 0.16)
  if (near) for (let x = 0.04; x < w.len; x += 0.13)
    w.ledge(0xc5b99b, x, y + 0.48, 0.028, 1.93, 0.04, 0.069)
  return volume(w, w.len / 2, 0, w.len, 0.14, y - 0.51, y + 1.49)
}

function garageDoor(w: Wall, id: string, h: Home) {
  const { garage: u, width } = h
  const y = w.b.at(...point(w, u, 0)), l = u - width / 2
  const glass = id === '0108666'
  const grid = glass || id === '0074005' || id === '0074261' || id === '0061243' || id === '0110084'
  const fill = glass ? 0x777678 : id === '0110084' ? h.paint : id === '0110293' ? 0xc9cbca
    : id === '0074261' || id === '0074005' ? 0xf2deb4 : ivory
  w.face('flat', iron, l - 0.06, y - 0.32, width + 0.12, 2.72, 0.023)
  w.face('flat', grid ? h.trim : 0xc2bdb5, l, y - 0.31, width, 2.65, 0.038)
  const gap = grid ? 0.046 : 0.014
  for (let j = 0; j < 5; j++) {
    for (let i = 0; i < 4; i++) {
      const a = l + width * i / 4
      w.face('flat', fill, a + gap, y + j * 0.46 + (j ? gap : -0.29), width / 4 - gap * 2,
        0.46 - gap + (j ? -gap : 0.29), 0.052)
      if (j === 4 && id === '0058317') {
        const x = a + width / 8
        for (let k = 0; k < 4; k++)
          w.b.triangle('flat', iron, w.pt(x + 0.34 * Math.cos(k * Math.PI / 4), y + 1.96 + 0.23 * Math.sin(k * Math.PI / 4), 0.067),
            w.pt(x, y + 1.96, 0.067), w.pt(x + 0.34 * Math.cos((k+1) * Math.PI / 4), y + 1.96 + 0.23 * Math.sin((k+1) * Math.PI / 4), 0.067))
      }
    }
  }
  if (glass || id === '0074005' || id === '0058317') return
  const lights = ['0067541', '0068587', '0055268'].includes(id) ? 4 : 2
  for (let i = 0; i < lights; i++)
    w.face('flat', 0x343433, u + width * ((i - lights / 2) / 4) + 0.057, y + (lights === 4 ? 1.97 : 1.48),
      width / 4 - 0.114, 0.23, 0.068)
}

function baconReturn(w: Wall, lot: Building, h: Home, floor: number, top: number, parts: Part[], near: boolean) {
  const end = new Wall(w.b, ...lot.p[0], ...lot.p[1])
  const front = projection(end, parts, end.len / 2, end.len, floor, top, h.paint)
  for (const x of [2.16, 6.28]) {
    windowPane(front, x, floor + 0.72, x < 3 ? 2.57 : 1.67, 1.46, 2, 0, h.trim)
    windowPane(end, x, floor - 1.58, 1.39, 1.01, 2, 0, h.trim)
    if (near) for (let i = -4; i <= 4; i++)
      end.ledge(iron, x + i * 0.14, floor - 1.07, 0.022, 1, 0.028, 0.096)
    shrub(end, x, 0.34, 0.48)
  }
  if (near) for (let x = 0.09; x < front.len; x += 0.19)
    front.ledge(0xb2bc98, x, (top + floor) / 2, 0.019, top - floor, 0.023, 0.012)
  front.ledge(ivory, end.len / 2, top - 0.13, end.len, 0.19, 0.08, 0.041)
  for (const x of [1.94, 4.23, 6.18, 7.42])
    windowPane(w, x, floor + 0.9, x === 6.18 ? 0.67 : 1.21, 1.28, 2, 0, h.trim)
  windowPane(w, 8, floor - 1.39, 1.32, 0.9, 2, 0, h.trim)
  universityGrille(w, 3.49, floor - 0.17, near)
  w.ledge(ivory, 3.49, floor - 0.06, 1.98, 0.11, 1, 0.43)
}

// Tile caps cover the angled bay windows, while the neighboring shingle
// canopy spans both railings. Keep the metalwork below the upper sill.
export function tileCap(w: Wall, u: number, span: number, top: number, tile: number, near: boolean) {
  const lo = u - span / 2, hi = u + span / 2
  const left = w.pt(lo, top - 0.71, 0.21), right = w.pt(hi, top - 0.71, 0.21)
  const a = w.pt(lo + 0.25, top, -0.33), c = w.pt(hi - 0.25, top, -0.33)
  w.b.quad('flat', tile, left, right, c, a)
  w.b.triangle('flat', tile, left, a, w.pt(lo, top - 0.71, -0.33))
  w.b.triangle('flat', tile, right, w.pt(hi, top - 0.71, -0.33), c)
  w.ledge(tile, u, top - 0.71, span, 0.095, 0.29, 0.1)
  if (near) for (let j = 1; j <= 5; j++)
    w.ledge(tile, u, top - 0.71 + j * 0.116, span - j * 0.08, 0.037, 0.07, 0.22 - j * 0.089)
}

function upper(w: Wall, id: string, h: Home, floor: number, top: number, parts: Part[], near: boolean) {
  const span = w.len
  const pink = id === '0058317'
  if (pink || id === '0040535') {
    const u = pink ? 2.64 : span - 2.02, l = u - 1.92, r = u + 1.92
    const faces = bay(w, [[l,-0.05],[l,0.16],[l+0.67,0.81],[r-0.67,0.81],[r,0.16],[r,-0.05]],
      floor, top - 0.6, h.paint, parts)
    for (const k of [1, 2, 3]) {
      const f = faces[k]
      windowPane(f, f.len / 2, top - 2.47, f.len - 0.15, 1.51, k === 2 ? 3 : 1, 0, brown)
    }
    tileCap(faces[2], faces[2].len / 2, 3.53, top, h.trim, near)
    if (!pink) windowPane(w, 1.91, top - 2.47, 1.42, 1.51, 2, 0, brown)
    if (near) for (let i = 1; i < 15; i++) w.ledge(0xb9afa4, span / 2, floor + i * 0.19, span, 0.015, 0.02, 0.012)
    return
  }
  const rails = id === '0055268', olive = id === '0110084'
  const f = projection(w, parts, span / 2, span - 0.04, floor, top - (rails ? 0.57 : 0.02), h.paint)
  if (rails) tileCap(f, f.len / 2, f.len, top, h.trim, near)
  else {
    const color = id === '0061243' || id === '0069243' || id === '0074261' ? h.trim
      : id === '0074005' ? 0xf1d388 : olive ? 0x686354 : ivory
    f.ledge(color, f.len / 2, top - 0.15, f.len, 0.27, 0.19, 0.084)
  }
  if (near && (id === '0108666' || olive))
    for (let i = 1; i < 14; i++) f.ledge(0x676459, f.len / 2, floor + i * 0.19, f.len, 0.016, 0.021, 0.011)
  if (near && rails)
    for (let x = 0.12; x < f.len; x += 0.21) f.ledge(buff, x, floor + 1.19, 0.017, 2.36, 0.028, 0.011)
  const y = floor + (rails || id === '0061243' ? 0.43 : 0.72)
  for (const pos of olive ? [0.195, 0.5, 0.805] : [0.263, 0.737]) {
    const u = f.len * pos
    const width = olive ? 1.71 : id === '0110293' ? 2.1 : id === '0108666' ? 2.57 : 3.08
    windowPane(f, u, y, width, 1.5, olive || id === '0110293' ? 2 : 3, 0, olive ? ivory : h.trim)
    if (id === '0110293' || id === '0074261') {
      for (const d of [-1, 1]) f.ledge(h.trim, u + d * (width / 2 + 0.19), y + 0.75, 0.35, 1.5, 0.06, 0.045)
    }
    if (rails) {
      f.ledge(buff, u, y, 3.18, 0.115, 0.49, 0.21)
      railing(f, u, y, 3.15, 0.42)
      f.ledge(buff, u, y + 0.84, 3.2, 0.049, 0.071, 0.43)
      for (const d of [-1, 1]) f.ledge(iron, u + d * 1.56, y + 0.82, 0.049, 0.06, 0.44, 0.22)
    }
  }
  if (id === '0069243' || id === '0068587') {
    for (const dy of [0, 1.5]) f.ledge(h.trim, f.len / 2, y + dy, f.len, 0.072, 0.057, 0.046)
    for (const x of [0.04, f.len - 0.04]) f.ledge(h.trim, x, floor + 1.43, 0.071, 2.86, 0.06, 0.043)
  }
}

export function baconCornerHome(b: Batch, lot: Building, near: boolean) {
  const h = row.get(lot.id)
  if (!h) return
  const height = measuredHeight(lot)
  if (height === undefined) return
  const { id, p, base } = lot, top = base + height, floor = base + 2.72
  const w = new Wall(b, ...p[h.edge], ...p[h.edge + 1])
  const parts: Part[] = []
  // Keep the photographed parking bay open under the second storey. The
  // inset sides and back stop the walker, the overhead slab leaves clearance.
  if (id === '0069243') {
    const l = h.garage - h.width / 2, r = l + h.width
    const recess: Point[] = [p[0], point(w, l, 0), point(w, l, -5), point(w, r, -5), point(w, r, 0), ...p.slice(1)]
    shell(b, parts, recess, base - 0.73, floor, h.base)
    const back = panel(w, l, r, -5)
    back.face('flat', 0x443d36, 0, base - 0.64, h.width, 3.28, 0.02)
    w.ledge(0x564c41, h.garage, floor - 0.19, h.width, 0.38, 0.13)
    roof(b, p, floor, 0x665444)
  } else {
    shell(b, parts, p, base - 0.73, floor, h.base)
    garageDoor(w, id, h)
  }
  shell(b, parts, p, floor, top, h.paint)
  if (id === '0067541') baconReturn(w, lot, h, floor, top, parts, near)
  else {
    upper(w, id, h, floor, top, parts, near)
    const gate = h.leftGate ? 1.01 : w.len - (id === '0058317' ? 0.74 : 1.09)
    if (id === '0058317' || id === '0055268' || id === '0074261' || id === '0040535') {
      const width = id === '0058317' ? 1.06 : 1.24
      w.face('flat', 0x352825, gate - width / 2 - 0.061, base - 0.27, width + 0.122, 2.61, 0.03)
      const color = id === '0040535' ? 0x402e28 : id === '0074261' ? 0x9e6536 : id === '0058317' ? 0x4c2926 : brown
      w.face('flat', color, gate - width / 2, base - 0.19, width, 2.45, 0.057)
      if (id === '0058317') w.ledge(ivory, gate, base + 2.28, 1.23, 0.092, 0.27, 0.097)
      w.ledge(0xc5b791, gate + width * 0.35, base + 1.04, 0.094, 0.08, 0.086, 0.098)
    } else universityGrille(w, gate, floor - 0.26, near)
    if (id === '0040535') shrub(w, 2.29, 0.47, 0.82)
    if (id === '0061243') {
      for (const u of [1.97, 7.29]) {
        const y = b.at(...point(w, u, 0.5))
        w.ledge(brown, u, y + 0.11, 0.35, 0.42, 0.36, 0.5)
        b.solid('crown', 0x506235, ...w.pt(u, y + 0.73, 0.5), 0.42, 1.03, 0.43)
      }
    }
    if (id === '0068587') for (const x of [0.39, 5.57])
      w.face('flat', brick, x - 0.27, base - 0.32, 0.54, 1.09, 0.033)
  }
  return recordProfile(lot, parts)
}
