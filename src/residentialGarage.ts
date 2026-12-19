import type { Wall } from './geometry'
import { residentialDoor } from './residentialEntry'

// tools/driveway_survey.py packs the approach depth into the high bits of
// the edge and width bytes for the tree survey. Only the low bits identify
// the opening. Its location is estimated from the cut at the curb.
export function garagePlan(code: number, vertices: number, edge: number, length: number) {
  const access = code >>> 30
  if ((code & 63) !== edge + 1 || ((code >>> 24) & 63) !== vertices) return
  const center = ((code >>> 8) & 255) / 20
  const size = (code >>> 16) & 31
  if (length > 12.75 || size > 25) return
  // Zero access marks a compact wall with a separate pedestrian entry.
  // Only the two compact widths are valid, with a measured approach.
  const depth = ((code >>> 6) & 3) * 8 + ((code >>> 21) & 7)
  if (!access && ((size !== 0 && size !== 25) || depth < 4 || depth > 28)) return
  const width = size === 25 ? 4.75 : (100 + size) / 40
  const left = center - width / 2,
    right = center + width / 2
  if (left < 0.19 || right > length - 0.19 || (access && Math.max(left, length - right) < 1.94)) return
  return { center, width, left, right, access }
}

type Plan = NonNullable<ReturnType<typeof garagePlan>>

function grade(w: Wall, u: number) {
  const [x, , z] = w.pt(u, 0, 0.15)
  return w.b.at(x, z)
}

// Single-unit entrances are estimates too. Keep the existing pedestrian
// door if it clears the garage, otherwise use a free bay alongside it.
// Reject the whole change if either opening won't fit.
export function fitGarage(w: Wall, plan: Plan, ceiling: number, preferred: number) {
  const { left, right, center, width } = plan
  const samples = [left, center - width / 4, center, center + width / 4, right].map((x) => grade(w, x))
  const low = Math.min(...samples)
  const high = Math.max(...samples)
  if (!Number.isFinite(ceiling - high + low) || high - low > 0.42 || ceiling - high < 2.34) return
  const head = Math.min(ceiling - 0.22, high + 2.28)
  if (!plan.access) return { ...plan, low, high, head, entry: undefined, step: high }
  // On a narrow front the midpoint can put the lintel against the
  // garage. Leave at least 1.02 m between its jamb and the entry center.
  const sides = [Math.min(left / 2, left - 1.03), Math.max((w.len + right) / 2, right + 1.03)]
  if (left < w.len - right) sides.reverse()
  for (const entry of [preferred, ...sides]) {
    if (!(plan.access & (entry < center ? 1 : 2))) continue
    if (entry < 0.87 || entry > w.len - 0.87 || Math.abs(entry - center) < width / 2 + 1.02) continue
    const step = grade(w, entry)
    if (ceiling - step < 2.14 || Math.abs(grade(w, entry - 0.65) - grade(w, entry + 0.65)) > 0.27) continue
    return { ...plan, low, high, head, entry, step }
  }
}

type Fit = NonNullable<ReturnType<typeof fitGarage>>
const finishes = [
  [0xe7e4db, 0xc8c5ba],
  [0xcad1ce, 0xacb7b4],
  [0x847368, 0x625349],
  [0xede4d5, 0xcabeb1],
  [0x748384, 0x586b70],
  [0xddc7ab, 0xbba78e],
]

// Closed doors share the existing solid wall. A recessed panel field,
// a band of lights and shadowed jambs keep both openings legible at grade.
export function residentialGarage(w: Wall, fit: Fit, ceiling: number, trim: number, id: string) {
  const { center, width, left, right, low, high, head, entry, step } = fit
  const style = Math.imul(Number(id), 0x45d9f3b) >>> 0
  const [paint, shade] = finishes[style % finishes.length]
  if (entry !== undefined) residentialDoor(w, entry, step, ceiling, trim, id)
  w.face('flat', 0x343537, left - 0.06, low - 0.21, width + 0.12, head - low + 0.24, 0.042)
  w.face('flat', shade, left, low - 0.18, width, head - low + 0.12, 0.051)
  for (const u of [left - 0.09, right + 0.09])
    w.ledge(trim, u, (low + head - 0.18) / 2, 0.14, head - low + 0.24, 0.19, 0.1)
  w.ledge(trim, center, head + 0.085, width + 0.38, 0.17, 0.32, 0.12)
  const columns = width > 4 ? 7 : 4
  const pitch = width / columns
  const row = (head - high - 0.12) / 4
  for (let j = 0; j < 4; j++) {
    const top = head - 0.08 - row * j
    const bottom = j === 3 ? low - 0.14 : top - row + 0.025
    w.face('flat', paint, left + 0.025, bottom, width - 0.05, top - bottom, 0.064)
    if (j === 0 && style & 4) {
      for (let k = 0; k < columns; k++) {
        const x = left + k * pitch + 0.055
        w.face('flat', 0x394044, x, top - row + 0.09, pitch - 0.11, row - 0.16, 0.078)
        w.face('flat', 0x788d92, x + 0.026, top - row + 0.13, pitch - 0.162, row - 0.23, 0.087)
      }
    } else if (style & 8) {
      for (let k = 0; k < columns; k++) {
        const x = left + k * pitch + 0.055
        w.face('flat', shade, x, top - row + 0.09, pitch - 0.11, row - 0.16, 0.078)
        w.face('flat', paint, x + 0.035, top - row + 0.13, pitch - 0.18, row - 0.24, 0.087)
      }
    }
  }
  w.ledge(0x453f3b, center, high + 0.87, 0.22, 0.043, 0.063, 0.11)
}

export function clearsGarage(fit: Fit, u: number, windowWidth: number) {
  const space = windowWidth / 2 + 0.15
  return (
    (fit.entry === undefined || Math.abs(u - fit.entry) > 0.78 + space) &&
    Math.abs(u - fit.center) > fit.width / 2 + 0.2 + space
  )
}
