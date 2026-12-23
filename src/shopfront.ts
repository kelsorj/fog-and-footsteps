import type { Wall } from './geometry'

// Street-facing edges from tools/shop_survey.py. A one-story assessor
// record can describe a high sales floor with a parapet above the awning.
export function shopWall(code: number, size: number, edge: number) {
  if (size < 3 || size > 24 || edge < 0 || edge >= size || ((code >>> 24) & 31) !== size) return 0
  if (code >>> 30 || (code & 0xffffff) >>> size || !(code & (1 << edge))) return 0
  return code & (1 << 29) ? 1 : 2
}

// Approximate colors and divisions from the Noriega comparisons. Do not
// bake business names or advertising into the public building geometry.
type Shop = { wall: number; bands: number[] }
const noriega: Record<string, Shop> = {
  '0010956': { wall: 0xf1e4cb, bands: [0xaa3330, 0x312d29, 0x155848] },
  '0011422': { wall: 0x9c4039, bands: [0xab4135, 0x692929, 0x2a5185] },
  '0010965': { wall: 0x73b9cb, bands: [0x9d3836, 0x305a72] },
  '0020777': { wall: 0xdde3dc, bands: [0x497263, 0x493c39] },
  '0025518': { wall: 0xe1c49d, bands: [0xd69c27] },
  '0025697': { wall: 0xe4d4b9, bands: [0x379273, 0xd2d5c7] },
  '0038786': { wall: 0xe4d3bb, bands: [0x1c8065] },
  '0019303': { wall: 0xe7e3dc, bands: [0x26262a] },
  '0010367': { wall: 0xe3ded5, bands: [0x365b7d, 0xb3382e] },
  '0006444': { wall: 0xe3ded5, bands: [0x325581] },
  '0044384': { wall: 0xede4d8, bands: [0x497357, 0x253742] },
  '0064596': { wall: 0xe8dbcd, bands: [0xb52f30, 0xd2bc99] },
}
const colors = [0x375867, 0x246357, 0x954639, 0x3f4947, 0x35465a, 0x724644, 0x686959, 0x2d3438]

export function storefront(w: Wall, id: string, floor: number, ceiling: number) {
  const width = w.len
  if (width < 2.1 || width > 55) return false
  const site = noriega[id]
  const count = Math.max(1, Math.round(width / 6.5), width >= 6 && site ? site.bands.length : 0)
  const span = width / count
  const bays = []
  // Fit all the bays before emitting anything. A failed check must leave
  // the original ground floor intact, even halfway along a steep street.
  for (let i = 0; i < count; i++) {
    const start = span * i
    const grade = [0, 0.5, 1].map((t) => {
      const [x, , z] = w.pt(start + t * span, 0, 0.18)
      return w.b.at(x, z)
    })
    const high = Math.max(...grade)
    const base = Math.min(...grade)
    const cap = Math.min(ceiling - 0.24, high + 3.6)
    if (!Number.isFinite(cap - base) || cap - high < 2.35 || high - base > 0.78) return false
    bays.push({ start, base, high, cap, grade: grade[1] })
  }
  const dark = 0x293034
  const band = colors[Math.imul(+id, 0x9e3779b1) >>> 29]
  for (const [index, { start, base, high, cap, grade }] of bays.entries()) {
    const mid = start + span / 2
    const tint = site ? site.bands[index % site.bands.length] : band
    const lintel = Math.min(cap - 0.18, high + 2.64)
    const top = Math.min(ceiling - 0.17, cap + 0.25)
    if (site)
      w.face(
        'flat',
        site.wall,
        start,
        Math.min(floor, base) - 0.12,
        span,
        ceiling - Math.min(floor, base) + 0.1,
        0.04,
      )
    // Full-width metal surround, transom strip and framed display lights.
    w.face('flat', dark, start + 0.09, base - 0.1, span - 0.18, cap - base + 0.1, 0.07)
    const door = span >= 3.6 ? 1.52 : 1.08
    const side = (span - door) / 2 - 0.21
    const panes = Math.max(1, Math.round(side / 1.45))
    const sill = high + 0.22
    for (const sign of [-1, 1]) {
      const x = sign < 0 ? start + 0.16 : mid + door / 2 + 0.05
      w.ledge(0x827d72, x + side / 2, (sill + base) / 2 - 0.06, side, sill - base + 0.12, 0.14, 0.11)
      for (let j = 0; j < panes; j++) {
        const u = x + (j * side) / panes
        const width = side / panes - 0.04
        // Reuse a frameless crop of the lit glass atlas. Adjacent
        // display panes share one interior within each shop.
        const col = (Math.imul(+id, 2654435761) >>> 29) / 8
        w.face(
          'glass',
          0xd7e6ed,
          u,
          sill,
          width,
          lintel - sill - 0.07,
          0.085,
          [col + 0.019, 0.141, col + 0.106, 0.235],
          0.58,
        )
        w.face('flat', 0x75929c, u, lintel - 0.52, width, 0.43, 0.09)
        w.face('flat', dark, u, lintel - 0.56, width, 0.04, 0.09)
        w.face('flat', 0x829293, u, sill + 0.58, width, 0.035, 0.09)
      }
      w.ledge(dark, mid + sign * (door / 2 + 0.01), (base + lintel) / 2, 0.085, lintel - base, 0.13, 0.15)
    }
    const leaves = door > 1.2 ? 2 : 1
    for (let k = 0; k < leaves; k++) {
      const x = mid - door / 2 + (k * door) / leaves
      w.face('flat', 0x162b32, x + 0.04, grade + 0.1, door / leaves - 0.08, lintel - grade - 0.17, 0.09)
      w.ledge(0xd0c7ae, x + (k ? 0.11 : door / leaves - 0.11), grade + 1.04, 0.035, 0.43, 0.06, 0.16)
    }
    w.ledge(0x8d8a80, mid, grade - 0.02, door, 0.14, 0.3, 0.15)
    const reach = Math.min(0.93, (cap - high - 2.17) * 0.96)
    const hem = lintel + Math.min(0.18, (top - lintel) * 0.45)
    w.ledge(tint, mid, (top + lintel) / 2, span - 0.035, top - lintel, 0.17, 0.11)
    w.ledge(tint, mid, hem - 0.11, span - 0.035, 0.22, 0.07, 0.19 + reach)
    const left = start + 0.018,
      right = start + span - 0.018
    const front = (u: number) => w.pt(u, hem, 0.19 + reach)
    const back = (u: number) => w.pt(u, top, 0.19)
    w.b.quad('flat', tint, front(left), front(right), back(right), back(left))
    w.b.triangle('flat', tint, front(left), back(left), w.pt(left, hem, 0.19))
    w.b.triangle('flat', tint, front(right), w.pt(right, hem, 0.19), back(right))
    w.ledge(dark, mid, hem - 0.035, span - 0.035, 0.06, reach, 0.19 + reach / 2)
  }
  if (id === '0019303' && width > 7 && ceiling - floor > 5) {
    // Ribbed fascia, projecting sign and the two red hardware display racks.
    for (let i = 0; i < 6; i++)
      w.ledge(0xbbb8b2, width / 2, ceiling - 0.43 - 0.2 * i, width, 0.034, 0.12, 0.08)
    w.ledge(0x922524, width - 0.19, ceiling - 0.92, 0.22, 1.56, 1.73, 0.91)
    for (const side of [-1, 1]) {
      const u = width / 2 + side * (width / 2 - 1.23)
      const [x, , z] = w.pt(u, 0, 0.42)
      const y = w.b.at(x, z)
      w.ledge(0xb43733, u, y + 0.61, 1.55, 1.34, 0.66, 0.48)
      for (let j = 0; j < 3; j++) {
        w.ledge(0x422f2e, u, y + 0.32 + j * 0.36, 1.41, 0.28, 0.04, 0.82)
        for (let k = 0; k < 5; k++)
          w.ledge(colors[(j + k) % 8], u + 0.27 * (k - 2), y + 0.29 + j * 0.36, 0.2, 0.22, 0.06, 0.85)
      }
    }
  }
  return true
}
