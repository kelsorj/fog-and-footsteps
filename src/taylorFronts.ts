// Two houses between the Huntington service lane and the market. The west
// faces step down the hill. Only the upper storeys project toward the street.
import { Batch, Wall, roof, type Building, type Point } from './geometry'
import { arch, bay, ivory, iron, point, shrub, type Part } from './houseDetails'
import { light, molding } from './hillDetails'
import type { Walker } from './physics'
import { recordProfile } from './surveyLevels'

function upper(w: Wall, parts: Part[], y: number, top: number, paint: number, curved: boolean) {
  const step = (top - y) / 2
  for (const u of [w.len * 0.258, w.len * 0.742]) {
    const half = w.len * 0.209
    const outline: Point[] = curved
      ? Array.from({ length: 7 }, (_, i) => [u + (half * (i - 3)) / 3, 0.97 * Math.sin((i * Math.PI) / 6) - 0.02])
      : [
          [u - half, -0.03],
          [u - 0.92, 0.89],
          [u + 0.92, 0.89],
          [u + half, -0.03],
        ]
    const faces = bay(w, outline, y, top, paint, parts)
    for (const f of faces) {
      molding(f, top, ivory)
      if (!curved) molding(f, y, ivory)
    }
    for (let i = 0; i < 3; i++) {
      const pane = curved ? new Wall(w.b, ...point(w, ...outline[i * 2]), ...point(w, ...outline[i * 2 + 2])) : faces[i]
      for (let j = 0; j < 2; j++)
        light(
          pane,
          pane.len / 2,
          y + 0.47 + step * j,
          pane.len - 0.22,
          step - 1.04,
          curved ? 0x525354 : ivory,
          1,
          curved ? 0.077 : 0,
        )
    }
    for (const d of [-0.6, 0.6]) {
      w.ledge(ivory, u + d, y - 0.12, 0.19, 0.23, 0.81, 0.4)
      w.b.rod(ivory, w.pt(u + d, y - 0.52, 0.04), w.pt(u + d, y - 0.14, 0.68), 0.148, 'matte', 'box')
    }
  }
}

function grayHouse(w: Wall, parts: Part[], world: Walker, top: number, paint: number) {
  const cap = 80.9,
    gate = 5.81
  const street = w.b.at(...point(w, gate, 0.1)) + 0.09
  const floor = street + 2.66
  w.face('flat', paint, 0, street - 3, w.len, top - street + 3)
  w.face('flat', 0x858485, 0, street - 2.6, w.len, floor - street + 2.6, 0.021, [0, 0, 1.8, 1], 0.86)
  // The small uphill door and band of basement lights are separate from
  // the arched metal grille on the downhill half.
  const y = w.b.at(...point(w, 3.23, 0.15)) + 0.1
  w.ledge(0x635a50, 3.23, y + 0.76, 0.96, 2.33, 0.09, 0.057)
  w.ledge(0xb6afa4, 3.23, y + 0.74, 0.86, 2.28, 0.08, 0.118)
  w.ledge(iron, 2.91, y + 1.03, 0.073, 0.115, 0.081, 0.19)
  light(w, 1.54, floor - 0.54, 1.73, 0.43, iron, 3, 0.057)
  w.ledge(0x9d2a29, 2.91, floor + 0.24, 0.22, 0.22, 0.21, 0.19)
  arch(w, gate, street - 0.28, 1.32, 2.57, 0.32, 0.068, 0x85817b, 0x292520)
  const steel = 0x878681
  for (let j = 0; j < 27; j++) w.ledge(steel, gate, street + 0.088 * j, 2.61, 0.034, 0.039, 0.131)
  for (const d of [-0.66, 0.66]) w.ledge(steel, gate + d, street + 1.24, 0.068, 2.63, 0.091, 0.16)
  w.ledge(steel, gate - 0.68, street + 1.12, 0.21, 0.38, 0.16, 0.24)
  w.ledge(0x343438, gate - 1.69, street + 1.96, 0.21, 0.42, 0.22, 0.16)
  for (const u of [1.95, gate]) {
    for (const d of [-0.83, 0, 0.83]) light(w, u + d, floor + 0.39, 0.7, 1.89, 0x424b47)
    w.ledge(ivory, u, floor + 0.24, 2.71, 0.27, 0.24, 0.11)
    for (let j = 0; j < 14; j++) w.ledge(0xa39888, u - 1.2 + j * 0.183, floor + 0.24, 0.064, 0.1, 0.051, 0.235)
  }
  shrub(w, 7.49, 0.56, 1.55)
  world.box(...w.pt(7.46, street + 0.27, 0.56), 0.61, 1.4, 0.64, w.yaw)
  upper(w, parts, cap, top, paint, true)
}

function clapboardHouse(w: Wall, parts: Part[], world: Walker, top: number, paint: number) {
  const gate = 1.84,
    span = 2.79,
    depth = 1.87
  const street = w.b.at(...point(w, gate, 0.1)) + 0.12
  const deck = street + 6 * 0.159,
    cap = 82.95,
    base = street - 4
  w.face('cladding', 0xffdfbf, 0, cap, w.len, top - cap, 0, [0, -1.36, w.len / 5, 0])
  const right = gate + span / 2
  w.face('flat', paint, right, base, w.len - right, cap - base)
  for (let y = base; y < cap; y += 0.158) w.face('flat', 0xa68167, right, y, w.len - right, 0.013, 0.012)
  w.face('flat', paint, 0, base, gate - span / 2, cap - base)
  // Two doors inside the covered stair, with the wall and collision set
  // back by the same distance so the player can reach the landing.
  w.face('flat', 0x9d856c, gate - span / 2, base, span, cap - base, -depth)
  for (const d of [-1, 1]) {
    w.ledge(0xa18870, gate + (d * span) / 2, cap - 3.6, 0.09, 7.2, depth, -depth / 2)
    const door = gate + d * 0.584
    w.ledge(0x545042, door, deck + 1.29, 1.15, 2.59, 0.12, -depth + 0.053)
    w.ledge(0x292521, door, deck + 1.29, 0.99, 2.39, 0.075, -depth + 0.14)
    light(w, door, deck + 0.99, 0.74, 1.29, 0x443832, 1, -depth + 0.18)
    w.ledge(0xba915b, door - d * 0.35, deck + 1.02, 0.065, 0.25, 0.076, -depth + 0.36)
    for (let i = 0; i < 8; i++) {
      const at = (j: number) =>
        w.pt(
          gate + ((d * span) / 2) * Math.sin((Math.PI * j) / 16),
          cap - 0.91 + 0.6 * Math.cos((Math.PI * j) / 16),
          0.02,
        )
      w.b.rod(ivory, at(i), at(i + 1), 0.124, 'matte', 'box')
    }
  }
  w.ledge(ivory, gate, cap - 0.13, span, 0.26, depth, -depth / 2)
  for (let i = 0; i < 6; i++) {
    const tread = depth / 6,
      y = street + 0.159 * (i + 1),
      out = -tread * (i + 0.5)
    w.ledge(0x968675, gate, y - 1, span, 2, tread, out)
    w.ledge(ivory, gate, y - 0.035, span, 0.066, 0.05, out + tread / 2)
    world.box(...w.pt(gate, y - 1, out), span, 2, tread, w.yaw)
  }
  const drive = w.len - 1.27
  const level = w.b.at(...point(w, drive, 0))
  w.ledge(0x946e4e, drive, level + 0.76, 2.54, 2.9, 0.13, 0.06)
  for (let j = 0; j < 5; j++) w.ledge(0x876148, drive, level + 0.45 * j, 2.5, 0.033, 0.058, 0.14)
  light(w, 4.27, deck - 1.34, 0.88, 0.87, 0x725440, 2, 0.02)
  for (const u of [4.45, 6.67]) {
    light(w, u, deck + 0.38, 1.37, 2.55, ivory)
    for (let i = 0; i < 12; i++) w.ledge(iron, u - 0.625 + i * 0.114, deck + 1.68, 0.024, 2.47, 0.03, 0.195)
    w.ledge(ivory, u, deck + 2.99, 1.72, 0.16, 0.31, 0.06)
  }
  w.ledge(ivory, (right + w.len) / 2, deck - 0.11, w.len - right, 0.12, 0.22, 0.08)
  upper(w, parts, cap, top, paint, false)
}

export function taylorFronts(b: Batch, world: Walker, lot: Building) {
  const gray = lot.id === '0019235'
  if (!gray && lot.id !== '0036438') return false
  const first = gray ? 0 : 15,
    last = gray ? 1 : 20
  const x = gray ? -284.18 : -283.91,
    left = gray ? 62.14 : 53.94,
    right = gray ? 69.92 : 61.95
  if (
    lot.p.length !== (gray ? 25 : 24) ||
    lot.p[first][1] !== left ||
    lot.p[last][1] !== right ||
    lot.p[first][0] !== (gray ? -285.14 : x)
  )
    return false
  const p: Point[] = [...lot.p.slice(0, first), [x, left], [x, right], ...lot.p.slice(last + 1)]
  const top = gray ? 87.82 : 89.57,
    base = lot.base - 2,
    paint = gray ? 0xc2c0ba : 0xeac6a2
  const parts: Part[] = [{ p, base, top }]
  const outline = p.slice()
  if (!gray)
    outline.splice(
      first + 1,
      0,
      [x, left + 0.445],
      [x + 1.87, left + 0.445],
      [x + 1.87, left + 3.235],
      [x, left + 3.235],
    )
  world.wall(outline, base, top)
  roof(b, p, top, 0xb5b1ae, 'roof')
  for (const [i, a] of p.entries()) {
    const w = new Wall(b, ...a, ...p[(i + 1) % p.length])
    if (i === first) {
      if (gray) grayHouse(w, parts, world, top, paint)
      else clapboardHouse(w, parts, world, top, paint)
      molding(w, top, ivory, true)
    } else {
      w.face('flat', paint, 0, base, w.len, top - base)
      if (w.dx > 0.95 && w.len > 4)
        for (let u = 1.68; u < w.len - 1; u += 3.1)
          for (let j = 0; j < 3; j++) light(w, u, top - 2.88 - j * 3.25, 1.17, 1.95, ivory)
    }
  }
  recordProfile(lot, parts)
  return true
}
