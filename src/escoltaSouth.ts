import { type Batch, type Building, Wall } from './geometry'
import { garage, hip, iron, ivory, panel, point, railing, ridge, roundel, shell, shrub, windowPane, volume, type Part } from './houseDetails'
import { driveway } from './forestView'
import { block, stoop } from './surveyDetails'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

// The bend has skewed parcels. Use separate wall references for the garage
// and living room, including the two mirrored pairs of shared driveways.
type Site = [
  anchor: number, vertices: number, paint: number, eave: number, ridge: number,
  drive?: [edge: number, center: number, cut: number, reach: number, color: number],
]
const south = new Map<string, Site>([
  ['0072573', [-7940.37, 8, 0xe4ded2, 39.44, 41.91, [0, 1.91, 2.11, 7.87, 0x73423c]]],
  ['0057785', [-7906.43, 6, 0xe9e4d9, 40.32, 42.3, [0, 2.22, 2.58, 4.35, 0x566b92]]],
  ['0088676', [-7894.54, 10, 0xf3f0e7, 40.6, 41.91]],
  ['0102888', [-7902.9, 8, 0x9299ab, 41.33, 43.43]],
  ['0094120', [-7880.83, 10, 0xd3bda4, 41.79, 43.89, [0, 1.76, 2.53, 4.81, 0x998d7b]]],
  ['0077234', [-7894.2, 13, 0xa7b59d, 41.42, 45.45, [11, 1.72, 2.96, 7.47, 0x808577]]],
  ['0083627', [-7880.4, 8, 0xe7d9c3, 41.53, 42.91, [1, 1.65, 1.99, 8.82, 0xe1ddd5]]],
  ['0078050', [-7862.55, 14, 0xc4a17b, 43.11, 45.29, [2, 1.61, 2.31, 9.97, 0x927960]]],
  ['0068478', [-7855.72, 8, 0xdacdb7, 42.96, 45.11, [0, 1.65, 1.91, 10.73, 0xa39785]]],
])

export function escoltaSouthSite(id: string) {
  return south.has(id)
}

function siding(w: Wall, low: number, high: number, width = w.len, color = 0xb3a999) {
  for (let h = low; h < high; h += 0.23) w.ledge(color, width / 2, h, width, 0.018, 0.022, 0.012)
}

function chimney(w: Wall, x: number, y: number, top: number, paint: number) {
  w.ledge(paint, x, (top + y) / 2, 0.74, top - y, 0.69, 0.19)
  w.ledge(paint, x, top - 0.14, 0.94, 0.19, 0.88, 0.19)
  w.ledge(iron, x, top + 0.06, 0.45, 0.14, 0.36, 0.19)
}

function flight(w: Wall, y: number, run: number, near: boolean, access?: Access) {
  stoop(w, w.len / 2, w.len, y, run, near, access, 0x964b36)
  if (!near) return
  const foot = w.b.at(...point(w, w.len / 2, run + 1.1))
  for (const x of [0.04, w.len - 0.04]) {
    w.b.rod(iron, w.pt(x, y + 0.89, 1.1), w.pt(x, foot + 0.96, run + 1.1), 0.043)
    for (let j = 0; j < 6; j++)
      w.b.post(iron, ...w.pt(x, y + (foot - y) * j / 5, 1.1 + run * j / 5), 0.94, 0.046)
  }
}

export function escoltaSouth(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot
  const site = south.get(id)
  if (!site || p.length !== site[1] || p[0][0] !== site[0]) return
  const [, , paint, deck, top, drive] = site
  const parts: Part[] = []
  const wall = (i: number) => new Wall(b, ...p[i], ...p[(i + 1) % p.length])
  const base = lot.base - 1.1
  const roof = 0x5c5551
  if (drive) {
    const [edge, center, cut, reach, color] = drive
    const w = wall(edge)
    const y = b.at(...point(w, center, 0))
    shell(b, parts, p, base, deck, paint)
    if (near) {
      garage(w, center, y, 2.61, color, id === '0094120' || id === '0083627')
      driveway(w, center, cut, reach, id === '0072573' ? 0x8a7d75 : 0xbdb4a8)
      if (id === '0057785' || id === '0072573' || id === '0094120') {
        for (let j = 0; j < 5; j++) w.ledge(ivory, center, y + j * 0.55, 2.63, 0.084, 0.032, 0.069)
        for (let j = 0; j < 4; j++) w.ledge(ivory, center - 1.3 + j * 0.87, y + 1.09, 0.063, 2.22, 0.037, 0.068)
      }
    }
    if (id === '0072573' || id === '0057785') {
      const corner = id === '0072573'
      const trim = corner ? 0x77473a : 0x485b7f
      const face = corner ? wall(2) : panel(w, 4.25, w.len, 0)
      block(face, parts, face.len / 2, face.len, 0, 5.06, deck, deck + 0.37, paint)
      block(face, parts, face.len * 0.58, face.len * 0.72, -4.8, 5.1, deck, top, paint)
      if (near) {
        windowPane(w, center, y + 2.96, 1.34, 1.96, 2, 0, trim)
        w.ledge(trim, center, y + 2.91, 1.59, 0.14, 0.62, 0.29)
        railing(w, center, y + 2.96, 1.53, 0.56, corner ? ivory : trim)
        siding(w, y + 2.59, deck, corner ? w.len : 4.22)
        siding(face, y + 0.17, deck + 0.36)
        windowPane(face, 1.66, y + 3.13, 1.82, 1.73, 2, 0, trim)
      }
      if (corner) {
        const side = wall(7)
        ridge(side, 0, 5.14, deck, 40.51, 6.33, roof, paint, false, 0.04)
        parts.push(volume(side, 2.57, -3.16, 1.59, 6.3, deck, 40.51))
        chimney(panel(side, 0, side.len, -4.19), 8.19, deck, 42.12, paint)
        if (near) {
          siding(side, 36.23, deck)
          for (let j = 0; j < 5; j++)
            side.ledge(trim, 2.57, deck + 0.19 + 0.07 * j, 0.29, 0.047, 0.052, 0.067)
          const bay = wall(1)
          siding(bay, 33.64, deck + 0.34)
          windowPane(bay, 1.73, 36.9, 0.87, 1.72, 1, 0, trim)
          for (const u of [-0.89, -0.25, 0.35]) shrub(w, u, 2.86, 0.53)
          for (const x of [1.08, 4.03, 7.1, 10.34]) {
            windowPane(side, x, 36.73, 1.16, 1.55, 2, 0, trim)
            for (const s of [-1, 1]) side.ledge(trim, x + s * 0.77, 37.51, 0.33, 1.62, 0.077, 0.061)
          }
          windowPane(side, 10.34, 34.38, 1.03, 0.79, 2)
          shrub(w, 0.06, 1.87, 0.92)
        }
        const fence = panel(side, -0.84, 13.74, 1.58)
        for (const span of [fence, new Wall(b, ...point(fence, fence.len, 0), ...point(side, 13.74, 0))]) {
          const y = b.at(...point(span, span.len / 2, 0))
          block(span, parts, span.len / 2, span.len, 0, 0.12, y - 0.78, y + 1.76, 0x846652)
          if (near) for (let i = 0; i < span.len; i += 0.2)
            span.ledge(0x644c40, i, y + 0.63, 0.021, 2.22, 0.03, 0.01)
        }
      } else {
        chimney(face, 3.15, 36.28, 41.72, paint)
        const fence = panel(w, 4.08, 8.21, 3.68)
        const ground = b.at(...point(fence, 2, 0))
        parts.push(volume(fence, 2.05, 0, 4.1, 0.1, ground - 0.43, ground + 1.04))
        if (near) {
          railing(fence, 2.05, ground + 0.16, 4.12, 0, iron)
          fence.ledge(iron, 2.05, ground, 4.12, 0.42, 0.11)
          shrub(w, 5.65, 1.64, 1.38)
          face.face('flat', 0x703e2d, 4.56, 36.81, 1.02, 2.23, 0.05)
        }
        flight(panel(w, 8.6, 9.96, 0), 36.81, 2.73, near, access)
      }
    } else {
      const light = id === '0083627', beige = id === '0094120', green = id === '0077234'
      const ochre = id === '0078050'
      const room = wall(green ? 9 : ochre ? 0 : light ? 3 : 2)
      const trim = ochre ? 0x574337 : ivory
      const high = green ? 43.29 : top
      const roomTop = light ? 42.56 : green ? 42.27 : top
      ridge(room, 0, room.len, deck, roomTop, 7.3, light ? 0xa66b44 : roof, green || ochre ? paint : ivory, false)
      ridge(w, 0, w.len, deck, high, 5.6, roof, beige ? ivory : paint, false)
      parts.push(volume(room, room.len / 2, -3.41, 1.48, 6.68, deck, roomTop),
        volume(w, center, -2.67, 1.27, 5.18, deck, high))
      if (green || ochre) {
        const back = panel(room, 0.29, 6.22, -8.56)
        block(back, parts, 2.96, 5.93, 0, 8.18, deck, green ? top - 0.85 : top - 0.68, paint)
        hip(back, 5.93, 8.18, green ? top - 0.85 : top - 0.68, green ? 0.85 : 0.68, roof)
        parts.push(volume(back, 2.96, -3.03, 2.69, 5.17, deck, top))
        if (near && green) windowPane(back, 1.81, 42.88, 1.54, 1.41, 2)
      }
      if (beige) {
        chimney(room, 2.43, base, 44.13, paint)
        const landing = panel(room, 4.97, 6.21, -6.07)
        shell(b, parts, [point(room, 4.26, -9.02), point(room, 4.27, -6.07),
          point(room, 6.28, -6.07), point(room, 6.13, -9.02)], base, 40.95, paint)
        flight(landing, 38.68, 3.07, near, access)
        if (near) {
          landing.face('flat', iron, 0.09, 38.68, 1.02, 2.09, 0.034)
          for (const u of [2.32, 4.29]) windowPane(wall(3), u, 39.36, 0.93, 1.37, 1)
        }
      }
      else if (!ochre) chimney(w, green ? 0.27 : w.len - 0.24, base, high + 0.37, paint)
      else chimney(panel(room, 0, room.len, -2.14), room.len - 0.46, deck, top + 0.39, 0x96775d)
      if (near) {
        const h = green || light ? 1.29 : 1.63
        windowPane(w, center, deck - h - 0.41, 1.53, h, beige || green ? 1 : 2, 0, trim)
        if (beige) {
          w.ledge(ivory, center, y + 2.65, 1.79, 0.13, 0.52, 0.24)
          railing(w, center, y + 2.72, 1.72, 0.47, ivory)
          windowPane(wall(1), 0.83, 38.78, 1.11, 1.82, 1)
          for (const x of [1.11, 3.67]) windowPane(room, x, 38.78, 1.53, 1.82, 2)
        } else {
          if (!green) for (const s of [-1, 1])
            w.ledge(light ? ivory : 0x7d4c3a, center + s * 0.99, deck - h / 2 - 0.41, 0.41, h, 0.11, 0.08)
          windowPane(room, room.len / 2, deck - 2.43, 2.98, 1.94, 3, 0, trim)
          if (light) windowPane(wall(4), 1.43, deck - 2.39, 1.03, 1.67, 2)
          for (let j = 0; j < 4; j++) shrub(room, 0.79 + j * 1.09, 1.08, light ? 1.57 : 1.06 + 0.13 * j)
        }
        for (const [face, crest] of [[w, high], [room, roomTop]] as const) {
          if (ochre || beige) for (let h = 0.11; h < crest - deck; h += 0.21) face.ledge(0xab9680,
            face.len / 2, deck + h, face.len * (1 - h / (crest - deck)), 0.021, 0.036, 0.206)
          if (!beige) for (let j = 0; j < 4; j++)
            face.ledge(iron, face.len / 2, deck + (crest - deck) * 0.37 + 0.07 * j, 0.32, 0.044, 0.055, 0.214)
        }
        if (ochre) siding(room, 38.52, deck)
      }
    }
  } else if (id === '0088676') {
    const w = wall(0), room = wall(2), end = wall(3)
    const brick = 0x9e4b38, floor = 37.86
    const door = panel(w, 3.35, 5.58, -1.97)
    // Step in the top end of the brick stairs, keeping the bay and the
    // lower return at the right of the stair clear of the landing.
    shell(b, parts, [p[0], point(w, 3.35, 0), point(w, 3.35, -1.97),
      point(w, w.len, -1.97), ...p.slice(2)], base, deck, paint)
    ridge(end, 0, end.len, deck, top, 4.34, roof, paint, false, 0.055)
    parts.push(volume(end, end.len / 2, -2.05, 1.56, 4.02, deck, top))
    hip(panel(w, 0, 5.92, -0.18), 5.92, 8.4, deck, 1.04, roof)
    block(w, parts, 4.65, 2.61, 0, 2.02, 40.23, deck, paint)
    flight(door, floor, 3.83, near, access)
    block(room, parts, 4.44, 0.22, 4.17, 4.17, base, 35.96, brick)
    if (near) {
      door.face('flat', 0x6e5241, 0.53, floor, 1.08, 2.14, 0.04)
      for (const side of [end, room]) {
        side.face('flat', brick, 0, base, side.len, floor - base, 0.018)
        for (let j = 0; j < 19; j++) side.ledge(0xc98268, side.len / 2, floor - j * 0.144, side.len, 0.012, 0.023, 0.026)
      }
      windowPane(room, room.len / 2, 38.24, 3.32, 1.93, 3)
      windowPane(end, 0.93, 38.24, 1.42, 1.93, 1)
      windowPane(end, 1.96, 36.11, 1.04, 1.48, 1)
      windowPane(w, 1.58, 38.32, 1.94, 1.79, 2)
      shrub(w, 1.08, 1.04, 1.88)
    }
  } else {
    const w = wall(4), right = wall(6)
    shell(b, parts, p, base, deck, paint)
    hip(w, w.len, 8.47, deck, top - deck, roof)
    hip(right, right.len, 8.26, deck, top - deck, roof)
    parts.push(volume(w, 3.13, -3.41, 2.81, 3.88, deck, top),
      volume(right, 1.97, -3.26, 1.89, 3.8, deck, top))
    chimney(w, 0.05, 38.65, 42.4, paint)
    const floor = 38.19
    const stair = new Wall(b, ...point(w, 5.89, 0.02), ...point(w, 5.89, 1.4))
    flight(stair, floor, 2.98, near, access)
    block(w, parts, 6.08, 0.38, 1.4, 1.42, base, floor + 0.87, paint)
    if (near) railing(panel(w, 4.81, 5.9, 1.4), 0.54, floor, 1.08, 0)
    if (near) {
      for (const span of [w, right]) {
        span.ledge(ivory, span.len / 2, deck - 0.1, span.len, 0.14, 0.27, 0.13)
        for (let x = 0.06; x < span.len; x += 0.19)
          span.ledge(ivory, x, deck - 0.22, 0.073, 0.17, 0.15, 0.076)
        siding(span, 36.46, floor, span.len, 0x747c8c)
      }
      windowPane(w, 1.38, 38.65, 1.72, 2.06, 3)
      windowPane(right, 1.91, 38.63, 1.86, 2.08, 2)
      roundel(w, 3.19, 40.37, 0.24, 12, 0.063)
      w.ledge(0x8992a4, 5.31, 39.86, 1.71, 3.45, 0.16, 0.061)
      w.ledge(ivory, 5.31, 41.57, 1.86, 0.098, 0.29, 0.064)
      w.face('flat', ivory, 4.7, floor, 1.23, 2.5, 0.155)
      w.face('flat', 0x9b2024, 4.78, floor, 1.07, 2.12, 0.173)
      windowPane(w, 5.32, floor + 2.16, 1.06, 0.36, 4, 0.187)
      for (const sign of [-1, 1]) {
        for (let j = 0; j < 6; j++) {
          const x = (k: number) => w.pt(5.31 + sign * k * 0.118, 41.11 - 0.42 * Math.sin(k * Math.PI / 9), 0.192)
          b.rod(ivory, x(j), x(j + 1), 0.065)
        }
      }
      for (let j = 0; j < 3; j++) shrub(w, 0.32 + j * 0.71, 1.75, 0.74)
      for (let j = 0; j < 27; j++)
        b.solid('crown', [0x921531, 0x6c2535, 0x453d29][j % 3],
          ...right.pt(0.53 + Math.sin(4 * j) * 0.84, 36.47 + j * 0.098, 1.37 + Math.cos(j) * 0.34), 1.14, 0.92, 0.94)
    }
  }
  lot.top = top
  return recordProfile(lot, parts)
}
