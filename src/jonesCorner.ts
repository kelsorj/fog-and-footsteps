// The Pacific and Jones footprint follows the upper bays, including the
// corner turret. The 2023 ground returns place the faces at z = -494.0
// and x = -430.34. Neither the bays nor the turret touch the sidewalk.
import { type Batch, type Building, type Point, Wall } from './geometry'
import { bay, panel, point, shell, type Part } from './houseDetails'
import { light, cladding, overhead, bars } from './clayEast'
import { recordProfile } from './surveyLevels'

const base = 0x52433e,
  paint = 0x918c7d,
  trim = 0xded7c7,
  dark = 0x292624

// Exterior openings are inset only up to the visible grilles and doors.
function openings(w: Wall, ring: Point[], stops: number[][], near: boolean) {
  for (const [u, width, depth] of stops) {
    const a = u - width / 2,
      c = u + width / 2
    ring.push(point(w, a, 0), point(w, a, -depth), point(w, c, -depth), point(w, c, 0))
    if (!near) continue
    const inset = panel(w, a, c, -depth)
    const floor = w.b.at(...point(w, u, 0))
    if (width > 2.6) {
      overhead(inset, width / 2, width - 0.16, 0x393331, dark, 4)
    } else if (width > 1.5) {
      inset.face('flat', 0x191b1c, 0, floor - 0.36, width, 3.02, 0.02)
      bars(inset, width / 2, floor - 0.25, width - 0.04, 2.85, 0x3a3431)
      for (let i = 1; i < 15; i++) inset.ledge(dark, width / 2, floor + i * 0.17, width, 0.025, 0.036, 0.17)
      inset.ledge(0xbba265, width / 2, floor + 1.02, 0.08, 0.36, 0.12, 0.21)
      w.ledge(trim, u, floor + 2.69, width + 0.42, 0.2, 0.18, 0.08)
      for (const s of [-1, 1]) {
        w.ledge(trim, u + s * (width / 2 + 0.085), floor + 1.25, 0.17, 3, 0.14, 0.06)
        const t = u + s * (width / 2 + 0.41)
        w.ledge(dark, t, floor + 2.31, 0.16, 0.34, 0.17, 0.12)
        w.ledge(trim, t, floor + 2.31, 0.09, 0.25, 0.065, 0.217)
      }
    } else {
      inset.face('flat', 0x514c48, 0, floor - 0.31, width, 2.5, 0.03)
      w.ledge(trim, u, floor + 2.18, width + 0.14, 0.09, 0.11, 0.06)
      inset.ledge(dark, 0.11, floor + 1, 0.07, 0.09, 0.08, 0.07)
    }
    w.ledge(base, u, floor + 2.83, width, 0.1, depth, -depth / 2)
  }
}

export function jonesCorner(b: Batch, lot: Building, near: boolean): Part[] | undefined {
  const p = lot.p
  if (lot.id !== '0004592' || p.length !== 29 || p[0][0] !== -408.05 || p[13][1] !== -461.65) return
  const parts: Part[] = []
  const east: Point = [-408.05, -494],
    corner: Point = [-430.34, -494],
    south: Point = [-430.34, -461.65]
  const pacific = new Wall(b, ...east, ...corner),
    jones = new Wall(b, ...corner, ...south)
  const ring: Point[] = [east]
  const garages = [
    [0.91, 0.98, 0.2],
    [4.07, 2.77, 0.34],
    [7.09, 2.79, 0.34],
    [10.66, 2.85, 0.34],
    [14.04, 3.31, 0.34],
  ]
  openings(pacific, ring, garages, near)
  ring.push(corner)
  const gates = [
    [6.56, 2.18, 0.43],
    [16.65, 0.94, 0.19],
    [19.52, 2.18, 0.43],
    [25.39, 0.95, 0.18],
    [30.93, 2.08, 0.44],
  ]
  openings(jones, ring, gates, near)
  ring.push(south, ...p.slice(14))
  shell(b, parts, ring, lot.base - 2, 89.4, base)
  const upper = [east, corner, south, ...p.slice(14)]
  shell(b, parts, upper, 89.4, 95.4, paint)
  // Stepped decks rise with Jones, above the common street wall.
  shell(
    b,
    parts,
    [[-413.6, -494], corner, south, [-411.1, -462], [-411.6, -480.8], [-413.6, -481.5]],
    95.39,
    96.52,
    paint,
  )
  shell(b, parts, [[-412.2, -482], [-430.34, -482], south, [-411.5, -462]], 96.51, 97.1, paint)
  shell(b, parts, [[-412.2, -467.9], [-430.34, -467.9], south, [-412.2, -462]], 97.09, 97.92, paint)

  const rows = (w: Wall, x: number, width: number, sill: number, n: number) => {
    if (!near) return
    for (let i = 0; i < n; i++) light(w, x, sill + i * 3.23, width, width < 0.78 ? 1.35 : 1.84, 1, trim, 0.54)
  }
  const projection = (w: Wall, u: number, sill: number, top: number, depth = 0.94, width = 3.45) => {
    const faces = bay(
      w,
      [
        [u - width / 2, -0.02],
        [u - 0.84, depth],
        [u + 0.84, depth],
        [u + width / 2, -0.02],
      ],
      sill - 0.9,
      top,
      paint,
      parts,
    )
    for (const f of faces) {
      rows(f, f.len / 2, f.len - 0.27, sill, 3)
      if (near) cladding(f, sill - 0.75, top, 0x847868)
    }
  }
  projection(pacific, 2.48, 85.42, 95.4)
  projection(pacific, 16.65, 85.42, 96.52)
  for (const [u, width] of [
    [6.1, 1.02],
    [7.56, 0.74],
    [9.25, 0.71],
    [10.66, 0.73],
    [12.46, 1.12],
    [13.73, 1.12],
  ])
    rows(pacific, u, width, 85.42, 3)

  // Continuous polygonal bow wraps the northwest corner above the plinth.
  const arc: Point[] = []
  for (let i = 0; i <= 6; i++) {
    const a = (i * Math.PI) / 4
    arc.push([-429.7 + 1.81 * Math.cos(a), -493.31 - 1.81 * Math.sin(a)])
  }
  shell(b, parts, arc, 84.51, 96.52, paint)
  for (let i = 0; i < 6; i++) {
    const f = new Wall(b, ...arc[i], ...arc[i + 1])
    if (i % 2 === 1) rows(f, f.len / 2, 1.04, 85.42, 3)
    if (near) cladding(f, 84.65, 96.5, 0x847868)
  }
  for (const u of [6.56, 19.52, 30.77])
    projection(
      jones,
      u,
      u < 10 ? 86.3 : u < 22 ? 87.98 : 89.35,
      u < 10 ? 96.52 : u < 22 ? 97.1 : 97.92,
      0.58,
      3.13,
    )
  for (const u of [10.66, 15.55, 23.53, 27.9]) {
    const y = u < 12 ? 84.12 : u < 20 ? 84.94 : 86.22
    projection(jones, u, y + 3.23, u < 12 ? 96.52 : u < 20 ? 97.1 : 97.92)
    rows(jones, u - 0.57, 1.05, y, 1)
    rows(jones, u + 0.57, 1.05, y, 1)
  }

  // Step the dark base and narrow trim above the four rising garage roofs.
  for (const [w, stops, top] of [
    [
      pacific,
      [
        [0, 82.44],
        [3.12, 82.71],
        [5.66, 83.07],
        [9.07, 83.38],
        [12.14, 83.68],
        [17.4, 83.64],
        [19.49, 83.98],
      ],
      95.4,
    ],
    [
      jones,
      [
        [0, 83.98],
        [7.76, 84.69],
        [13, 85.28],
        [20.82, 86.13],
        [25.04, 86.98],
        [29.48, 87.65],
      ],
      96.52,
    ],
  ] as const) {
    for (let i = 0; i < stops.length; i++) {
      const [u, y] = stops[i],
        width = (stops[i + 1]?.[0] ?? w.len) - u
      // Split the finish around each reveal so the rising plinth never covers a gate.
      const end = u + width
      const strip = (left: number, right: number, bottom: number, band: boolean) => {
        if (right - left < 0.002) return
        w.face('flat', paint, left, bottom, right - left, 89.43 - bottom, 0.006)
        if (near && band) w.ledge(trim, (left + right) / 2, bottom, right - left, 0.085, 0.07, 0.03)
      }
      let cursor: number = u
      for (const [center, span] of w === pacific ? garages : gates) {
        const left = Math.max(u, center - span / 2),
          right = Math.min(end, center + span / 2)
        if (right <= left) continue
        const head = w.b.at(...point(w, center, 0)) + (span > 2.6 ? 2.54 : span > 1.5 ? 2.7 : 2.18)
        strip(cursor, left, y, true)
        strip(left, right, Math.max(head, y), head <= y)
        cursor = right
      }
      strip(cursor, end, y, true)
    }
    if (near) cladding(w, 88.2, top - 0.08, 0x847868)
  }
  return recordProfile(lot, parts)
}
