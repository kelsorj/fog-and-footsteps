import * as T from 'three'
import type { Wall } from './geometry'
import type { Walker } from './physics'
import type { fitGarage } from './residentialGarage'

type Garage = NonNullable<ReturnType<typeof fitGarage>>

function elevation(w: Wall, u: number, v: number) {
  const [x, , z] = w.pt(u, 0, v)
  return w.b.at(x, z)
}

// tools/entrance_stairs.py stores one-based edge, living floors, then
// center, rise and total projection in units of five centimetres.
function fitFlight(w: Wall, code: number, garage: Garage, top: number) {
  const entry = ((code >>> 8) & 255) / 20
  const rise = ((code >>> 16) & 63) / 20
  const run = ((code >>> 22) & 127) / 20
  const slope = rise / (run - 0.82)
  if (
    code >>> 29 ||
    entry < 0.87 ||
    entry > w.len - 0.85 ||
    rise < 1.1 ||
    run < 2.25 ||
    run > 5.25 ||
    slope < 0.46 ||
    slope > 0.91 ||
    Math.abs(garage.center - entry) < garage.width / 2 + 1.02 ||
    !(garage.access & (entry < garage.center ? 1 : 2))
  )
    return

  // Anchor the lowest riser at the rendered approach. Scan elevations and
  // terrain are independent, so only the difference in height transfers.
  const street = elevation(w, entry, run)
  const step = street + rise
  if (!Number.isFinite(step) || step + 2.52 > top || step - garage.high < 0.8 || step - garage.high > 3.45)
    return
  let base = street
  for (const offset of [-0.81, 0, 0.81]) {
    for (let j = 0; j <= 8; j++) {
      const depth = (run * j) / 8
      const y = elevation(w, entry + offset, depth)
      if (
        !Number.isFinite(y) ||
        y > street + (run - depth) * 0.28 + 0.09 ||
        Math.abs(y - street) > 0.12 + (run - depth) * 0.25
      )
        return
      base = Math.min(base, y)
    }
  }
  return { entry, step, street, base: base - 0.22, rise, run }
}

export function raisedEntry(
  w: Wall,
  code: number,
  edge: number,
  garage: Garage,
  floor: number,
  top: number,
  rows: number,
) {
  const living = (code >>> 6) & 3
  if (!living || living + 1 !== rows || (code & 63) !== edge + 1 || code >>> 29) return
  // Leave sufficient clearance for both openings even on cross slopes.
  const band = Math.max(floor + 2.57, garage.head + 0.3, garage.step + 2.4)
  const level = (top - band) / living
  if (!(level >= 2.55 && level <= 4.16) || band - floor > 3.14) return
  const flight = code > 255 ? fitFlight(w, code, garage, top) : undefined
  return { band, level, flight }
}

type Layout = NonNullable<ReturnType<typeof raisedEntry>>
type Flight = NonNullable<Layout['flight']>

export function foundationTrim(w: Wall, layout: Layout, trim: number) {
  const { band, flight } = layout
  const left = flight ? flight.entry - 0.86 : w.len
  const right = flight ? flight.entry + 0.86 : w.len
  for (const [start, end] of [
    [0, left],
    [right, w.len],
  ]) {
    if (end - start < 0.12) continue
    w.ledge(trim, (start + end) / 2, band - 0.02, end - start, 0.14, 0.25, 0.095)
    w.face('flat', 0x625853, start, band - 0.15, end - start, 0.06, 0.047)
  }
}

export function exteriorSteps(
  w: Wall,
  f: Flight,
  trim: number,
  world: Walker,
  colliders: ReturnType<Walker['box']>[],
) {
  const { entry, rise, street, step, base, run } = f
  const landing = 0.82
  const count = Math.ceil(rise / 0.18)
  const height = rise / count
  const stride = (run - landing) / count
  const paint = 0x545251
  const slab = 0xbeb4a7
  const block = (u: number, v: number, width: number, length: number, y: number, color: number) => {
    w.ledge(color, u, (y + base) / 2, width, y - base, length, v)
  }
  block(entry, landing / 2, 1.64, landing, step, slab)
  for (let j = 0; j < count; j++) {
    const depth = run - (j + 0.5) * stride
    const y = street + (j + 1) * height
    block(entry, depth, 1.64, stride, y - 0.038, 0xa3998e)
    w.ledge(slab, entry, y - 0.019, 1.65, 0.038, stride + 0.026, depth + 0.013)
  }
  // The walking surface follows the pitch line just below the nosings.
  // One sloped collider avoids catching the capsule on a short tread.
  const angle = Math.atan2(rise, run - landing)
  const rotation = new T.Quaternion().setFromEuler(new T.Euler(angle, w.yaw, 0, 'YXZ'))
  colliders.push(
    world.box(...w.pt(entry, (step + base) / 2, landing / 2), 1.64, step - base, landing, w.yaw),
    world.box(
      ...w.pt(
        entry,
        street + rise / 2 - 0.09 * Math.cos(angle),
        (run + landing) / 2 - 0.09 * Math.sin(angle),
      ),
      1.64,
      0.18,
      Math.hypot(run - landing, rise),
      rotation,
    ),
  )
  for (const side of [-1, 1]) {
    const x = entry + side * 0.749
    // Concrete stringers with narrow metal handrails. Keep their lower
    // edges below terrain all the way back to the wall.
    block(x, landing / 2, 0.16, landing, step + 0.26, trim)
    const rail = (v: number, y: number) => w.pt(x, y + 0.91, v)
    for (let j = 0; j < count; j++) {
      const depth = run - (j + 0.5) * stride
      const y = street + (j + 1) * height
      block(x, depth, 0.16, stride, y + 0.26, trim)
      if (j % 3 === 0 || j === count - 1)
        w.ledge(paint, x, y + 0.575 - height / 4, 0.042, 0.67 - height / 2, 0.042, depth)
    }
    w.b.rod(paint, rail(0, step), rail(landing, step), 0.06)
    w.b.rod(paint, rail(landing, step), rail(run, street), 0.06)
    colliders.push(
      world.box(...w.pt(x, (step + 0.91 + base) / 2, run / 2), 0.16, step + 0.91 - base, run, w.yaw),
    )
  }
}
