// Metres in an interior's local frame. Positive x follows the tracks.
// The street flight ends at the concourse. Every other flight starts there,
// including the enclosed BART descent through the Muni level on Market St.
export type Deck = 'Concourse' | 'Muni Metro' | 'BART'
export type Flight = {
  start: number
  end: number
  z: number
  half: number
  steps: number
  top: number
  bottom: number
  landing: number
}
export const liftX = -10,
  liftZ = -3.18,
  linkX = -5.5,
  linkEnd = 26,
  tread = 0.3,
  rise = 0.16
export const linkTo = (id: string) => (id === 'powl' ? 'union' : id === 'union' ? 'powl' : undefined)
export function layout(site: { id: string; muni: string; bart: boolean }) {
  const decks: Deck[] = ['Concourse']
  if (site.muni) decks.push('Muni Metro')
  if (site.bart) decks.push('BART')
  const shared = decks.length === 3
  const deep = site.muni === 'T' || site.id === 'forest'
  const offset = shared ? 1.46 : 0
  const flights = decks.map((_, i): Flight => {
    const steps = !i ? 36 : i === 2 ? 80 : deep ? 72 : 40
    const start = !i ? -26.8 : 0
    const top = !i ? 0 : -36 * rise
    const landing = i === 2 ? 1.8 : 0
    return {
      start,
      end: start + steps * tread + landing,
      z: i === 1 ? offset : -offset,
      half: !i ? 1.1 : shared ? 1.26 : 1.48,
      top,
      bottom: top - steps * rise,
      steps,
      landing,
    }
  })
  const levels = flights.map((f) => f.bottom)
  const gates = shared ? [0.48, 2.44, 4.4] : [0.99, 2.94, 4.88]
  const furniture = decks.map((deck, i) => fixtures(deck, flights.slice(i)))
  return { decks, levels, flights, shared, gates, furniture, link: linkTo(site.id) }
}
export type Layout = ReturnType<typeof layout>
export type Position = { x: number; z: number; deck: number; stairs?: number }
export const hallEnd = (plan: Layout) => plan.flights.at(-1)!.end + 4
export const extent = (deck: Deck) => (deck === 'BART' ? 110 : 68)

export function stairHeight(f: Flight, x: number) {
  const run = x - f.start
  const flat = Math.min(f.landing, Math.max(0, run - (f.steps / 2) * tread))
  return f.top - ((run - flat) / tread) * rise
}
export function height(plan: Layout, p: Position) {
  return p.stairs === undefined ? plan.levels[p.deck] : stairHeight(plan.flights[p.stairs], p.x)
}

function fixtures(deck: Deck, openings: Flight[]) {
  const items: { x: number; z: number; w: number; d: number; bench: boolean }[] = []
  if (deck === 'Concourse') return items
  for (let x = -extent(deck) + 6; x < extent(deck) - 3; x += 12) {
    if (x >= -17 && x <= -3) continue
    for (const side of [-1, 1]) {
      const z = side * 2.22
      // Reserve the shaft and a clear area at the foot of each flight.
      if (openings.some((f) => Math.abs(f.z - z) < f.half + 0.7 && x + 6 > f.start - 1 && x < f.end + 6))
        continue
      items.push({ x, z, w: 0.52, d: 0.52, bench: false })
      if (x + 4 < extent(deck) - 1 && Math.abs(x + 4 - liftX) > 4)
        items.push({ x: x + 4, z, w: 3.35, d: 0.65, bench: true })
    }
  }
  return items
}
const inside = (f: Flight, z: number) => Math.abs(z - f.z) < f.half - 0.28

function permitted(plan: Layout, p: Position, x: number, z: number) {
  const az = Math.abs(z)
  if (p.stairs !== undefined) return inside(plan.flights[p.stairs], z)
  if (Math.abs(x - liftX) < 1.52 && Math.abs(z - liftZ) < 1.51) return false
  if (p.deck === 0) {
    if (plan.link && Math.abs(x - linkX) < 1.48 && z > 4.8 && z < linkEnd - 0.36) return true
    if (x < -16.01 || x > hallEnd(plan) - 0.38 || az > 5.4) return false
    if (x > 2.13 && x < 6.35 && z < -4.4) return false
    if (x < -15.65 && !inside(plan.flights[0], z)) return false
    if (Math.abs(x + 2.1) < 1.03 && plan.gates.some((a) => Math.abs(az - a) < 0.5)) return false
    if (plan.shared && x > -2.45 && x <= 0 && az < 0.48) return false
  } else {
    const deck = plan.decks[p.deck]
    if (Math.abs(x) > extent(deck) - 0.6 || az > 4.52) return false
    if (
      plan.furniture[p.deck].some(
        (o) => Math.abs(x - o.x) < o.w / 2 + 0.28 && Math.abs(z - o.z) < o.d / 2 + 0.28,
      )
    )
      return false
  }
  return !plan.flights.some((f, i) => {
    if (i < p.deck || x <= f.start - 0.3 || x >= f.end + 0.3 || Math.abs(z - f.z) >= f.half + 0.32) return false
    if (!inside(f, z)) return true
    // Only a flight's own landings are open. Intermediate levels see its solid enclosure.
    return !((p.deck === 0 && i > 0 && x <= f.start) || (p.deck === i && x >= f.end))
  })
}

// Substeps prevent diagonal sprinting through a railing. Return true at street level.
export function walk(plan: Layout, p: Position, dx: number, dz: number) {
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.09))
  for (let i = 0; i < steps; i++) {
    const x = p.x + dx / steps,
      z = p.z + dz / steps
    if (p.stairs === undefined) {
      const up = plan.flights[p.deck]
      if (p.x >= up.end && x < up.end && inside(up, p.z)) p.stairs = p.deck
      else if (p.deck === 0 && x > p.x) {
        const down = plan.flights.findIndex((f, j) => j > 0 && p.x <= f.start && x > f.start && inside(f, p.z))
        if (down > 0) p.stairs = down
      }
    }
    if (p.stairs !== undefined) {
      const f = plan.flights[p.stairs]
      if (x >= f.end) {
        p.deck = p.stairs
        p.stairs = undefined
      } else if (x <= f.start) {
        if (!p.stairs) return true
        p.deck = 0
        p.stairs = undefined
      }
    }
    if (permitted(plan, p, x, p.z)) p.x = x
    if (permitted(plan, p, p.x, z)) p.z = z
  }
  return false
}
