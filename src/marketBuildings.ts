import { Batch, Wall, roof, white, random, type Building } from './geometry'
import { cell } from './materials'
import { street } from './hallidieSite'

// Follow each surveyed segment, including the rounded Powell corner of the
// Flood Building. Short facets carry one bay and share continuous string courses.
export function marketFront(b: Batch, lot: Building) {
  const flood = lot.id === '0000866'
  const stone = flood ? 0xd8c8b5 : 0xc1b5a5,
    trim = 0xeee5d6
  const { p, base, top } = lot,
    rand = random(+lot.id)
  const deck = street + 7.6,
    cap = top - 2.0,
    count = flood ? 11 : 7,
    rise = (cap - deck) / count
  roof(b, p, top, 0xbab5ad, 'flat')
  for (let i = 0; i < p.length; i++) {
    const w = new Wall(b, ...p[i], ...p[(i + 1) % p.length]),
      l = w.len
    w.face('flat', stone, 0, base - 2, l, top - base + 2)
    for (const [y, h, d] of [
      [deck - 0.19, 0.54, 0.71],
      [deck + 0.28, 0.32, 0.82],
      [deck + rise * 2, 0.27, 0.49],
      [cap - rise * 2, 0.38, 0.58],
      [cap, 0.49, 0.8],
      [top - 0.94, 0.35, 1.34],
      [top - 0.09, 0.18, 0.53],
    ])
      w.ledge(trim, l / 2, y, l + 0.14, h, d)
    if (l < 2) continue
    const n = Math.max(1, Math.round(l / (flood ? 3.22 : 5.84))),
      width = l / n
    for (let j = 0; j < n; j++) {
      const u = (j + 0.5) * width
      const [x, , z] = w.pt(u, 0),
        y = b.at(x, z)
      w.ledge(0x27353b, u, (y + deck) / 2 - 0.77, width - 0.24, deck - y + 0.56, 0.13, 0.07)
      w.ledge(0x493c31, u, deck - 1.08, width - 0.18, 0.96, 0.19, 0.1)
      w.ledge(0xd3be91, u, deck - 1.61, width - 0.17, 0.08, 0.21, 0.11)
      w.ledge(stone, u - width / 2, (y + deck) / 2 - 0.27, 0.47, deck - y + 0.56, 0.56)
      for (const d of [-0.23, 0.23])
        w.ledge(0x8e8576, u + width * d, (y + deck - 1.6) / 2, 0.08, deck - y - 1.6, 0.1, 0.18)
      for (let k = 0; k < count; k++) {
        const span = width * (flood ? 0.6 : 0.77),
          h = rise * 0.7,
          y = deck + (k + 0.16) * rise
        w.ledge(0x7b7166, u, y + h / 2, span + 0.24, h + 0.18, 0.12, 0.05)
        w.face('glass', white, u - span / 2, y, span, h, 0.13, cell(Math.floor(rand() * 32)))
        if (!flood) for (const s of [-1, 1]) w.ledge(trim, u + (s * span) / 6, y + h / 2, 0.12, h, 0.13, 0.17)
        w.ledge(trim, u, y - 0.06, span + 0.34, 0.17, 0.38, 0.12)
        if (k === count - 1 || k === 1) {
          const r = span * 0.5
          for (let q = 0; q < 8; q++) {
            const a = (q * Math.PI) / 8,
              d = a + Math.PI / 8
            w.b.rod(
              trim,
              w.pt(u + Math.cos(a) * r, y + h - r * 0.52 + Math.sin(a) * r * 0.62, 0.2),
              w.pt(u + Math.cos(d) * r, y + h - r * 0.52 + Math.sin(d) * r * 0.62, 0.2),
              0.17,
              'matte',
              'box',
            )
          }
        }
      }
    }
  }
}
