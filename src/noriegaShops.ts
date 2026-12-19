import { Wall, type Point } from './geometry'
import { arch, windowPane } from './houseDetails'

// The pale arcade west of the hardware shop has a sawtooth footprint.
// Keep its real wall returns, then span the two projections with a crest.
const arcade: Record<string, { start: number; end: number }> = {
  '0018815': { start: -7812.4, end: 5 },
  '0020782': { start: -7803.74, end: 4 },
  '0032392': { start: -7795.69, end: 4 },
}

export function noriegaArcade(w: Wall, id: string, p: Point[], i: number, base: number, top: number) {
  const site = arcade[id]
  if (!site || p.length <= site.end || p[0][0] !== site.start || i >= site.end) return false
  const [x, , z] = w.pt(w.len / 2, 0)
  const grade = w.b.at(x, z)
  if (top - grade < 5.6 || w.len < 1) return false
  const west = id === '0018815'
  const peach = 0xecd5be,
    frame = 0x403737
  const mid = w.len / 2
  const lintel = top - 4.1
  w.face('flat', peach, 0, base, w.len, top - base)
  w.ledge(peach, mid, lintel + 0.24, w.len, 0.35, 0.31, 0.145)
  const entry = i === (west ? 2 : 1)
  const sill = grade + (entry ? -0.15 : 0.06)
  const glazing = lintel - sill - 0.42
  windowPane(w, mid, sill, w.len - 0.13, glazing, Math.max(1, Math.round(w.len / 1.18)), 0.025, frame)
  if (entry) w.ledge(0xd9b896, mid + 0.25, grade + 1.13, 0.046, 0.45, 0.09, 0.11)
  w.ledge(
    west ? 0x185542 : 0x4e322c,
    mid,
    lintel - 0.21,
    w.len + 0.05,
    0.4,
    west ? 0.94 : 0.32,
    west ? 0.46 : 0.14,
  )
  if (west && i === 3) {
    w.ledge(0x17605c, mid, top - 1.9, 1.68, 2.55, 0.11, 0.08)
  } else if (i === 0 || i === 2) {
    const half = Math.min(0.69, mid - 0.16)
    arch(w, mid, lintel + 0.72, half, 1.76, 0.68, 0.067, peach, 0x34363d)
    w.ledge(frame, mid, lintel + 1.72, 0.055, 2, 0.075, 0.1)
    w.ledge(frame, mid, lintel + 2.38, half * 2, 0.06, 0.075, 0.1)
  } else {
    windowPane(w, mid, lintel + 1.3, Math.min(1.15, w.len - 0.23), 1.3, 1, 0.04, frame)
  }
  if (i === 1) {
    const chord = new Wall(w.b, ...p[0], ...p[site.end])
    const u = chord.len / 2
    chord.ledge(peach, u, top + 0.03, 3.14, 2.08, 0.24, 1.04)
    chord.ledge(peach, u, top - 0.99, 3.52, 0.18, 0.32, 1.06)
    arch(chord, u, top - 0.8, 1.28, 0.59, 0.91, 1.19, peach, 0xb9967e)
  }
  return true
}
