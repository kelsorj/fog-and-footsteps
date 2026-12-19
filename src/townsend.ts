import { type Batch, type Building, type Point, Wall } from './geometry'
import { type Part, point, volume } from './houseDetails'
import plans from './townsendPlans.json'

const sites = new Map(Object.entries(plans))
const galvanized = 0xa3a9a5, steel = 0x525b5b, footing = 0x696860

// The old survey followed the full concrete pads. The 2023 returns place
// nine short cabinets at their street ends, leaving the track side clear.
export function townsendPlan(lot: Building) {
  const site = sites.get(lot.id)
  if (!site || site.source.length !== lot.p.length ||
    !site.source.every(([x, z], i) => lot.p[i][0] === x && lot.p[i][1] === z)) return
  return { ...lot, p: site.p as Point[], top: site.top }
}

function shed(w: Wall, depth: number, base: number, top: number, front: boolean, near: boolean) {
  const half = w.len / 2
  const paint = front ? 0x417d79 : 0x858c8c
  w.ledge(paint, half, (base + top) / 2 - 0.07, w.len, top - base - 0.14, depth, -depth / 2)
  w.ledge(0xc9cfc7, half, top - 0.07, w.len + 0.34, 0.14, depth + 0.38, -depth / 2)
  if (!near) return
  const rib = front ? 0x68918a : galvanized
  for (let u = 0; u < w.len; u += 0.42)
    w.ledge(rib, u, (base + top) / 2 - 0.1, 0.04, top - base - 0.2, 0.05, 0.015)
  if (!front) return
  // Short end faces the paired tanks. The street wall has a ladder, not shop windows.
  const end = new Wall(w.b, ...point(w, w.len, 0), ...point(w, w.len, -depth))
  end.ledge(0xd2c79f, 2.45, base + 1.35, 1.13, 2.7, 0.09, 0.04)
  end.ledge(steel, 2.82, base + 1.43, 0.13, 0.08, 0.09, 0.13)
  end.ledge(0x304a4b, 1, base + 1.97, 0.9, 0.5, 0.06, 0.03)
  for (let i = 0; i < 5; i++) end.ledge(rib, 1, base + 1.77 + i * 0.1, 0.88, 0.04, 0.07, 0.085)
  for (const u of [14.2, 14.84]) w.ledge(steel, u, (base + top) / 2 + 0.52, 0.06, top - base + 0.7, 0.08, 0.24)
  for (let i = 0; i < 11; i++) w.ledge(galvanized, 14.52, top - 3.1 + i * 0.32, 0.65, 0.04, 0.06, 0.25)
}

function apron(w: Wall, parts: Part[]) {
  const b = w.b
  // The gray enclosure is separate from the taller white housing.
  const floor = b.at(...point(w, 35, 0)) - 0.12
  w.ledge(0x838e94, 35, (floor + 5.46) / 2, 3.1, 5.46 - floor, 4.1)
  w.ledge(galvanized, 35, 5.49, 3.24, 0.07, 4.24)
  w.ledge(steel, 34.45, 4.55, 1.73, 1.33, 0.09, -2.06)
  for (let j = 0; j < 10; j++) w.ledge(0x78838b, 34.45, 4 + j * 0.12, 1.65, 0.08, 0.09, -2.11)
  w.ledge(0xeee8de, 36, 4.81, 0.68, 0.51, 0.04, -2.06)
  w.ledge(0xa33126, 36, 4.98, 0.62, 0.12, 0.04, -2.09)
  parts.push(volume(w, 35, 0, 3.1, 4.1, floor, 5.53))

  // Leave the strip between the fence and sidewalk clear of pole bases.
  for (const u of [8.7, 10, 62.3]) {
    const [x, z] = point(w, u, -7.65)
    const base = b.at(x, z) - 0.12
    b.post(0x544437, x, base, z, 14.1 - base, 0.25)
    w.ledge(0x675748, u, 13.52, 0.13, 0.17, 2.84, -7.65)
    for (const d of [-1.15, 0, 1.15]) w.ledge(steel, u, 13.72, 0.12, 0.25, 0.12, d - 7.65)
    parts.push(volume(w, u, -7.65, 0.25, 0.25, base, 14.1))
  }
  for (const v of [-8.8, -7.65, -6.5]) {
    let wire = w.pt(10, 13.85, v)
    b.rod(steel, w.pt(8.7, 13.85, v), wire, 0.028)
    for (let j = 1; j <= 12; j++) {
      const t = j / 12
      const next = w.pt(10 + 52.3 * t, 13.85 - 4.8 * t * (1 - t), v)
      b.rod(steel, wire, next, 0.028)
      wire = next
    }
  }
  const strip = (u: number, v: number) => w.pt(u, b.at(...point(w, u, v)) + 0.04, v)
  for (let u = -7; u < 71; u++) {
    b.quad('mark', 0x569573, strip(u, -5.49), strip(u + 1, -5.49), strip(u + 1, -7.05), strip(u, -7.05))
  }
}

// Attach the shared yard to just one of the twelve records.
function yard(b: Batch, near: boolean, parts: Part[]) {
  const w = new Wall(b, 840, 1951, 840.814, 1950.419)
  if (near) apron(w, parts)
  for (const u of [44.45, 46.25]) {
    const [x, z] = point(w, u, 0)
    const base = b.at(x, z) - 0.15
    b.post(steel, x, base, z, 0.49, 1.17)
    b.post(0xc7ae82, x, base + 0.49, z, 6.98 - base, 1.42)
    b.post(0xeee2bf, x, 7.47, z, 0.09, 1.45)
    if (near) {
      b.post(steel, x, 7.56, z, 0.14, 0.46)
      for (const y of [4.1, 6.94]) b.post(0x9c8866, x, y, z, 0.07, 1.45)
    }
    parts.push(volume(w, u, 0, 1.4, 1.4, base, 7.56))
  }

  if (!near) return
  const v = -5.1
  for (const [start, end] of [[-7, 32], [32, 38], [38, 71]]) {
    const gate = start === 32
    const count = gate ? 2 : Math.ceil((end - start) / 3)
    const step = (end - start) / count
    const post = (u: number, h: number) => w.pt(u, b.at(...point(w, u, v)) + h, v)
    for (let j = 0; j < count; j++) {
      const u = start + step * j
      const a = post(u, 0), c = post(u + step, 0)
      const low = Math.min(a[1], c[1]) - 0.12, high = Math.max(a[1], c[1]) + 2.25
      b.quad('chainLink', 0xffffff, post(u, 0.15), post(u + step, 0.15),
        post(u + step, 2.22), post(u, 2.22), [0, 0, Math.round(step / 0.14), 15])
      b.rod(steel, post(u, -0.12), post(u, 2.32), 0.067)
      b.rod(galvanized, post(u, 2.22), post(u + step, 2.22), 0.049)
      b.rod(steel, post(u, 0.15), post(u + step, 0.15), 0.044)
      if (gate) b.rod(steel, post(u, j ? 2.22 : 0.15), post(u + step, j ? 0.15 : 2.22), 0.05)
      parts.push(volume(w, u + step / 2, v, step, 0.085, low, high))
    }
    if (end === 71) b.rod(steel, post(end, -0.12), post(end, 2.32), 0.067)
  }
}

export function townsendEquipment(b: Batch, lot: Building, near: boolean) {
  const site = sites.get(lot.id)
  if (!site || site.p !== lot.p) return
  const { p, base, top } = lot
  const w = new Wall(b, ...p[0], ...p[1])
  const depth = Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1])
  const half = w.len / 2
  const parts: Part[] = [{ p, base, top }]
  if (site.kind === 'cabinet') {
    const sill = top - 1.11
    w.ledge(footing, half, (base + sill) / 2, w.len, sill - base, depth, -depth / 2)
    w.ledge(0xc0a577, half, sill + 0.52, w.len - 0.04, 1.04, depth - 0.04, -depth / 2)
    w.ledge(0xe1c89f, half, top - 0.035, w.len + 0.06, 0.07, depth + 0.06, -depth / 2)
    if (near) {
      w.ledge(0x927a56, half, sill + 0.52, 0.018, 1.03, 0.03, -0.018)
      for (const u of [half - 0.06, half + 0.06])
        w.ledge(steel, u, sill + 0.61, 0.025, 0.13, 0.055)
    }
  } else if (site.kind === 'housing') {
    w.ledge(0xc2cacd, half, (base + top) / 2, w.len, top - base, depth - 1, -depth / 2 - 0.5)
    w.ledge(steel, half, (base + 4.88) / 2, w.len, 4.88 - base, 1.02, -0.5)
    const cap = (u: number, out: number) => w.pt(u, 4.88 - out, out)
    b.quad('flat', 0xdbe1e0, cap(0, 0), cap(w.len, 0), cap(w.len, -1), cap(0, -1))
    for (const u of [0, w.len]) b.triangle('flat', galvanized, cap(u, 0), cap(u, -1), w.pt(u, 4.88, -1))
    if (near) for (let i = 0; i < 8; i++) w.ledge(galvanized, half, 3.93 + i * 0.115, w.len - 0.22, 0.045, 0.06, 0.03)
    yard(b, near, parts)
  } else {
    shed(w, depth, base, top, site.kind === 'shed', near)
  }
  return parts
}
