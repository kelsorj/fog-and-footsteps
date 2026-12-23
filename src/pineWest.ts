import { steps } from './masonRow'
import { escapeStairs } from './pineRow'
// Pine, uphill from Taylor. Keep projecting front rooms out of the walker's ground footprint.
import { Batch, Wall, cell, roof, type Building, type Point } from './geometry'
import { arch, bay, bow, garage, railing, shrub, ivory, iron, point, type Part } from './houseDetails'
import { light, molding } from './hillDetails'
import { sign } from './materials'
import type { Walker } from './physics'
import { recordProfile } from './surveyLevels'

function cleaners(w: Wall, parts: Part[], top: number) {
  const u = w.len / 2
  const y = w.b.at(...point(w, u, 0.25))
  const start = y + 3.17
  w.face('flat', 0xffdfa0, 0, y + 2.32, w.len, 0.85, 0.02)
  w.face('brick', 0xffd4b0, 0, y - 0.65, w.len, 2.98, 0.035, [0, 0, 2.5, 1])
  for (const d of [-1, 1]) {
    for (const off of [2.2, 3.22]) {
      const x = u + d * off
      w.face('flat', 0x362823, x - 0.418, y - 0.46, 0.836, 2.75, 0.065)
      w.ledge(0xae8759, x + 0.32, y + 1, 0.045, 0.22, 0.05, 0.11)
    }
    light(w, u + d * 1.04, y + 0.5, 0.94, 1.7, iron)
    const c = u + d * 1.84
    const edges = bay(
      w,
      [
        [c - 1.81, -0.03],
        [c - 0.78, 1.44],
        [c + 0.78, 1.44],
        [c + 1.81, -0.03],
      ],
      start,
      top,
      0xffdfa0,
      parts,
    )
    for (const [i, side] of edges.entries()) {
      for (let j = 0; j < 3; j++)
        light(side, side.len / 2, start + 0.34 + (j * (top - start)) / 3, i === 1 ? 1.12 : 0.65, 1.88, ivory)
      molding(side, top, ivory)
      side.ledge(ivory, side.len / 2, start, side.len, 0.1, 0.14, 0)
    }
  }
  light(w, u, y + 0.08, 0.85, 2.12, ivory)
  w.ledge(ivory, u, y + 2.74, 3.84, 0.8, 0.3, 0.13)
  w.face(
    'label',
    0xffffff,
    u - 1.83,
    y + 2.4,
    3.66,
    0.68,
    0.3,
    sign('CLEANERS', '#f7f2e9', '#243350', 'bold 73px Georgia'),
  )
}

const metal = 0x393c40
function mirrored(w: Wall, parts: Part[], top: number) {
  const y = w.b.at(...point(w, 5.62, 0.4))
  const sill = y + 3.53
  const h = (top - sill) / 4
  w.face('flat', 0x666665, 0, y - 1, w.len, top - y + 1, 0.01)
  for (let k = 0; k < 4; k++) {
    const floor = sill + k * h
    for (let i = 0; i < 6; i++) w.face('flat', metal, 4.53, floor + (i * h) / 6, 2.33, 0.035, 0.02)
    for (const u of [0.78, w.len - 0.78]) {
      light(w, u, floor + 0.07, 1.29, h - 0.24, metal)
      w.face('flat', 0x849396, u - 0.7, floor, 1.4, 0.85, 0.21)
      w.ledge(metal, u, floor + 0.86, 1.44, 0.05, 0.08, 0.235)
    }
  }
  // Glazed projecting stacks, four floors with alternating narrow operable lights.
  for (const c of [3.07, 8.35]) {
    const faces = bay(
      w,
      [
        [c - 1.5, -0.02],
        [c - 1.5, 1.96],
        [c + 1.5, 1.96],
        [c + 1.5, -0.02],
      ],
      sill,
      top,
      metal,
      parts,
    )
    for (const [i, f] of faces.entries()) {
      for (let k = 0; k < 4; k++) {
        const floor = sill + k * h
        const mid = f.len / 2
        f.face('flat', [0x53616a, 0x738f9b, 0x6688a8, 0x9ebed3][k], 0.07, floor + 0.072, f.len - 0.14, h - 0.144, 0.02)
        f.ledge(metal, mid, floor, f.len, 0.106, 0.11, 0.038)
        if (i === 1) {
          const slider = mid + (k % 2 === 0 ? 0.34 : -0.34)
          f.face('flat', 0x445967, slider - 0.27, floor + 0.11, 0.54, h - 0.22, 0.036)
          for (const d of [-0.28, 0.28]) f.ledge(metal, slider + d, floor + h / 2, 0.065, h, 0.06, 0.064)
          for (const d of [0.12, 0.83]) f.ledge(metal, slider, floor + h * d, 0.54, 0.05, 0.05, 0.065)
        }
      }
    }
  }
  light(w, 2.03, y + 0.56, 3.49, 2.68, metal, 4)
  light(w, 5.52, y + 0.03, 2.36, 3.21, metal, 3)
  w.ledge(ivory, 5.68, y + 1.14, 0.036, 0.62, 0.07, 0.22)
  w.face('flat', 0x17181a, 6.96, y - 0.44, 4.02, 3.65, 0.06)
  for (let i = 0; i < 17; i++) w.ledge(0x54514b, 7.07 + 0.236 * i, y + 1.39, 0.042, 3.58, 0.052, 0.11)
  for (const u of [0.14, 4.14, 6.83, 11.13]) w.ledge(metal, u, y + 1.29, 0.23, 4.44, 0.36, 0.12)
  w.ledge(metal, 8.94, sill - 0.19, 4.35, 0.34, 0.44, 0.15)
}

const jade = 0xa6c3b7,
  teal = 0x619397,
  bone = 0xf2e3c5

function hedge(w: Wall, world: Walker, u: number, span: number, d: number) {
  const y = w.b.at(...point(w, u, d))
  w.ledge(0x889a76, u, y, span, 1.28, 0.68, d)
  world.box(...w.pt(u, y, d), span, 1.28, 0.68, w.yaw)
  const n = Math.ceil(span / 1.1)
  for (let i = 0; i < n; i++) {
    const x = u + ((i + 0.5) / n - 0.5) * span
    shrub(w, x, d, 1.45 + 0.23 * Math.sin(i * 6.8))
    for (let j = 0; j < 6; j++)
      w.b.solid(
        'crown',
        j % 3 ? 0xba5554 : 0xf4bec3,
        ...w.pt(x + 0.46 * Math.sin(j * 3.78), y + 1.12 + 0.19 * Math.cos(i + j * 2.1), d + 0.47),
        0.115,
        0.113,
        0.127,
      )
  }
  for (let k = 0; k < 2; k++) w.ledge(jade, u, y + 0.61 * k, span, 0.063, 0.07, d + 0.68)
  for (let i = 0; i < span - 0.32; i += 0.21) {
    const x = u - span / 2 + i
    for (const j of [0, 1])
      w.b.rod(jade, w.pt(x, y + 0.61 * j, d + 0.68), w.pt(x + 0.32, y + 0.61 * (1 - j), d + 0.68), 0.034)
  }
}

function innWing(w: Wall, parts: Part[], top: number, world: Walker) {
  const band = top - 6.69
  const c = w.len / 2
  const y = w.b.at(...point(w, 5.67, 0.4))
  w.face('flat', jade, 0, y - 1, w.len, top - y + 1, 0.018, [0, 0, w.len / 5, (top - y + 1) / 5])
  light(w, 5.71, band - 3.31, 2.38, 2.95, bone, 3, 0.04)
  for (const off of [-1.49, 1.49]) w.ledge(bone, 5.71 + off, band - 1.87, 0.21, 3.72, 0.36, 0.25)
  for (const direction of [-1, 1]) {
    const u = c + direction * 1.9
    const lower = direction < 0
    const start = lower ? band - 3.35 : band
    const panels = bow(w, parts, u, 3.77, start, top, jade, 3)
    for (const [j, f] of panels.entries()) {
      const x = f.len / 2
      for (let k = lower ? -1 : 0; k < 2; k++) {
        const base = band + k * 3.345
        const span = f.len - 0.26
        light(f, x, base + 0.67, span, 2.18, bone, j === 1 ? 2 : 1)
        const n = j === 1 ? 7 : 3
        for (let l = 1; l < n; l++) f.ledge(bone, x + span * (l / n - 0.5), base + 2.57, 0.036, 0.56, 0.06, 0.15)
      }
      molding(f, top, bone, true)
      molding(f, start, bone)
      f.ledge(0x567f7b, x, top - 0.49, f.len, 0.11, 0.08, 0.035)
    }
  }
  for (let i = 0; i < 3; i++) {
    const u = 0.73 + i * 1.1
    light(w, u, y - 0.22, 0.76, band - 3.4 - y, iron, 1, 0.03)
    for (let l = -2; l <= 2; l++)
      w.ledge(iron, u + l * 0.14, (band - 3.35 + y) / 2, 0.03, band - 3.35 - y + 0.16, 0.04, 0.22)
  }
  hedge(w, world, 5.8, 3.1, 1.11)
}

// The two Pine wings share a parcel. Only the corner has the arched street entrance.
function innEntrance(w: Wall, parts: Part[], top: number, world: Walker) {
  const u = 3.86,
    y = w.b.at(...point(w, u, 0.2))
  const dark = 0x212125,
    reach = 2.71,
    radius = 1.38,
    line = y + 2.95
  arch(w, u, y - 0.25, 1.24, 3.11, 1.3, 0.1, bone, 0x232324)
  w.face('flat', 0xc2b09f, u - 1.06, y, 2.12, 1.19, 0.144)
  for (let j = 0; j < 6; j++) w.face('flat', 0x514a44, u - 1.06, y + j * 0.19, 2.12, 0.061, 0.165)
  for (let i = -13; i <= 13; i++) w.ledge(dark, u + i * 0.09, y + 1.37, 0.032, 2.81, 0.047, 0.242)
  w.ledge(dark, u, y + 1.05, 2.33, 0.12, 0.09, 0.248)
  w.ledge(dark, u, y + 2.79, 2.33, 0.12, 0.09, 0.248)
  const pt = (i: number, j: number) => {
    const a = (i * Math.PI) / 16,
      b = (j * Math.PI) / 10
    return w.pt(
      u + radius * Math.cos(a) * Math.cos(b),
      line + 1.16 * Math.sin(a),
      reach + 1.08 * Math.cos(a) * Math.sin(b),
    )
  }
  for (let i = 0; i < 16; i++) {
    const strip = (n: number, v: number) =>
      w.pt(u + radius * Math.cos((n * Math.PI) / 16), line + 1.16 * Math.sin((n * Math.PI) / 16), v)
    w.b.quad('flat', dark, strip(i, 0), strip(i + 1, 0), strip(i + 1, reach), strip(i, reach))
    if (i > 7) continue
    for (let j = 0; j < 10; j++) {
      if (i === 7) w.b.triangle('flat', dark, pt(i, j), pt(i + 1, j), pt(i, j + 1))
      else w.b.quad('flat', dark, pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1))
      if (i === 0) {
        const front = new Wall(
          w.b,
          ...point(
            w,
            u + radius * Math.cos(((j + 1) * Math.PI) / 10),
            reach + 1.08 * Math.sin(((j + 1) * Math.PI) / 10),
          ),
          ...point(w, u + radius * Math.cos((j * Math.PI) / 10), reach + 1.08 * Math.sin((j * Math.PI) / 10)),
        )
        front.face('flat', dark, 0, line - 0.35, front.len, 0.36)
        front.ledge(teal, front.len / 2, line - 0.35, front.len, 0.055, 0.046, 0.01)
      }
    }
  }
  for (const d of [-1, 1]) {
    const at = u + d * radius
    const a = point(w, at, d < 0 ? 0 : reach),
      b = point(w, at, d < 0 ? reach : 0)
    const side = new Wall(w.b, ...a, ...b)
    side.ledge(dark, reach / 2, line - 0.18, reach, 0.36, 0.04)
    side.face(
      'label',
      0xffffff,
      0,
      line - 0.35,
      reach,
      0.36,
      0.025,
      sign('One Thousand Pine', '#211f21', '#e1c598', 'italic bold 60px Georgia'),
    )
    side.ledge(teal, reach / 2, line - 0.35, reach, 0.055, 0.065)
    const ground = w.b.at(...point(w, at, reach))
    w.b.rod(0x8a7357, w.pt(at, ground - 0.22, reach), w.pt(at, line, reach), 0.051)
    world.box(...w.pt(at, line - 1.58, reach), 0.06, 3.16, 0.06, w.yaw)
    w.ledge(bone, u + d * 1.23, y + 1.27, 0.18, 2.76, 0.26, 0.15)
    w.ledge(0xb09669, u + d * 1.26, y + 2.24, 0.22, 0.51, 0.24, 0.31)
  }
  light(w, 1.17, y + 1, 1.72, 2.45, bone, 2)
  light(w, 6.87, y + 1, 1.67, 2.53, bone, 2)
  hedge(w, world, 1.12, 2.06, 1.11)
  hedge(w, world, 6.91, 2.63, 1.1)
  const start = top - 10.45
  const left = bay(
    w,
    [
      [0.04, -0.03],
      [0.04, 1.19],
      [0.95, 2.04],
      [2.67, 2.04],
      [3.51, 1.19],
      [3.51, -0.03],
    ],
    start,
    top,
    teal,
    parts,
  )
  for (const f of left.slice(1, -1)) innWindows(f, start, top, true)
  const turret: Point[] = [
    [5.05, -0.05],
    [5.05, 0.68],
  ]
  for (let k = 0; k <= 6; k++) {
    const a = (k * Math.PI) / 6
    turret.push([6.96 - 1.91 * Math.cos(a), 0.52 + 1.56 * Math.sin(a)])
  }
  turret.push([8.87, -0.76], [8.06, -1.58], [6.26, -1.58])
  const curve = bay(w, turret, start, top, teal, parts)
  for (const f of curve.slice(2, -1)) innWindows(f, start, top, false)
  molding(w, top, bone, true)
  w.ledge(bone, w.len / 2, start - 0.03, w.len, 0.14, 0.27, 0.1)
}

function innWindows(f: Wall, start: number, top: number, thick: boolean) {
  for (let i = 0; i < 3; i++) {
    const y = start + ((top - start) * i) / 3
    const center = f.len / 2
    if (thick) light(f, center, y + 0.72, f.len - 0.29, 2.28, bone)
    else {
      f.face('glass', 0xd7e5e9, 0.039, y + 0.68, f.len - 0.078, 2.37, 0.035, cell(17 + i))
      f.ledge(bone, 0.015, y + 1.875, 0.071, 2.4, 0.11, 0.067)
      f.ledge(bone, center, y + 1.93, f.len, 0.064, 0.108, 0.069)
    }
    for (const h of [0.05, 0.61, 3.09]) f.ledge(bone, center, y + h, f.len + 0.05, 0.13, 0.22, 0.052)
  }
  molding(f, top, bone, thick)
}

function taylorInn(w: Wall, parts: Part[], top: number, world: Walker) {
  const start = top - 10.45
  w.face('flat', jade, 0, start - 6.2, w.len, top - start + 6.2, 0.017, [0, 0, w.len / 5, (top - start + 6.2) / 5])
  light(w, 1.37, start - 2.83, 1.86, 2.47, bone, 2, 0.06)
  for (const u of [5.64, 13.35, 19.18]) {
    const base = u === 5.64 ? start : start + 3.48
    const fs = bay(
      w,
      [
        [u - 1.88, -0.03],
        [u - 1.02, 0.87],
        [u + 1.02, 0.87],
        [u + 1.88, -0.03],
      ],
      base,
      top,
      teal,
      parts,
    )
    for (const f of fs) {
      if (base === start) innWindows(f, start, top, true)
      else {
        for (const y of [base, base + 3.48]) {
          light(f, f.len / 2, y + 0.72, f.len - 0.31, 2.28, bone)
          molding(f, y + 0.46, bone)
        }
        molding(f, top, bone)
      }
    }
    const floor = w.b.at(...point(w, u, 0.32))
    light(w, u, base - 2.62, 2.89, 2.26, bone, 3, 0.05)
    if (base - floor > 3.85) light(w, u, floor - 0.35, 2.5, 1.24, teal, 3, 0.05)
  }
  for (let i = 0; i < 3; i++) {
    const y = start + i * 3.48
    arch(w, 9.47, y + 0.95, 0.54, 1.13, 0.31, 0.075, bone, 0x5c6766)
    light(w, 9.47, y + 1.04, 0.78, 1.05, bone, 1, 0.12)
    w.ledge(bone, 9.47, y + 0.91, 1.34, 0.14, 0.2, 0.085)
    const u = 2.4
    w.ledge(teal, u, y + 0.46, 2.56, 0.08, 1.33, 0.62)
    railing(w, u, y + 0.46, 2.56, 1.27, teal)
    if (i === 2) continue
    for (const d of [-0.29, 0.29])
      w.b.rod(teal, w.pt(u - 1, y + 0.46, 0.78 + d), w.pt(u + 1, y + 3.94, 0.78 + d), 0.065)
    for (let k = 1; k < 15; k++)
      w.ledge(teal, u - 1 + (2 * k) / 15, y + 0.46 + (k * 3.48) / 15, 0.62, 0.04, 0.105, 0.78)
  }
  hedge(w, world, 1.57, 2.98, 0.62)
  const at = (u: number, h: number) => w.pt(u, w.b.at(...point(w, u, 0.53)) + h + 0.14, 0.53)
  for (let u = 3; u < w.len - 0.45; u += 0.31) {
    for (const h of [0, 0.68]) w.b.rod(jade, at(u, h), at(u + 0.31, h), 0.067)
    for (const d of [0, 0.155]) {
      w.b.rod(jade, at(u + d, 0), at(u + d + 0.29, 0.68), 0.04)
      w.b.rod(jade, at(u + d, 0.68), at(u + d + 0.29, 0), 0.04)
    }
  }
  for (const u of [8.16, 9.28, 16.8]) shrub(w, u, 0.21, 1.37)
}

const wine = 0x803933
function woodEntry(w: Wall, u: number, y: number, span: number) {
  w.face('flat', 0x292223, u - span / 2, y - 0.21, span, 2.92, 0.084)
  for (const side of [-1, 1]) {
    const x = u + side * (span - 0.32) * 0.25
    w.ledge(0x805039, x, y + 1.16, span * 0.5 - 0.19, 2.37, 0.106, 0.12)
    w.face('glass', 0xcebba0, x - span * 0.15, y + 0.51, span * 0.3, 1.71, 0.19, cell(35))
    w.ledge(0xc39f65, u + side * 0.09, y + 1.12, 0.041, 0.34, 0.046, 0.227)
  }
}

// The west stair is below the left bow. The right bow runs down to the garage lintel.
function whiteBows(w: Wall, parts: Part[], top: number, world: Walker) {
  const c = w.len / 2,
    y = w.b.at(...point(w, 5.5, 0.3)),
    band = top - 10.01
  w.face('flat', 0xf1e8de, 0, y - 1, w.len, top - y + 1, 0.01)
  const landing = steps(w, world, 1.86, 2.94, 8, 0x9d5d58)
  woodEntry(w, 1.86, landing, 2.89)
  // The iron gate spans the drive to the west. The house steps remain outside it.
  const gate = new Wall(w.b, -354.01, 94.09, -346.41, 94.09)
  const low = gate.b.at(...point(gate, gate.len / 2, 0))
  for (let i = 1; i < 47; i++) gate.ledge(iron, (gate.len * i) / 47, low + 1.22, 0.026, 2.41, 0.036)
  for (const h of [0.09, 2.4]) gate.ledge(iron, gate.len / 2, low + h, gate.len, 0.061, 0.065)
  for (const x of [0.06, gate.len / 2, gate.len - 0.06]) gate.ledge(iron, x, low + 1.21, 0.09, 2.57, 0.096)
  for (const x of [1.05, 6.53]) gate.ledge(ivory, x, low + 1.29, 0.69, 0.48, 0.07, 0.15)
  world.box(...gate.pt(gate.len / 2, low + 1.21, 0), gate.len, 2.52, 0.1, gate.yaw)
  garage(w, 5.23, y, 2.73, 0x646668, false)
  w.ledge(0x5a3329, 7.19, y + 0.86, 0.72, 2.64, 0.14, 0.1)
  for (const side of [-1, 1]) {
    const faces = bow(w, parts, c + side * 1.89, 3.72, side < 0 ? band + 0.76 : y + 2.35, top, 0xede8de, 5)
    for (const [i, f] of faces.entries()) {
      if (i % 2 === 1) continue
      const x = f.len / 2
      for (let k = 0; k < 3; k++) {
        const base = band + 3.34 * k
        if (k === 0 && side > 0) {
          f.face('flat', 0x3d4448, 0.04, y + 2.45, f.len - 0.08, 1.87, 0.08)
          f.ledge(ivory, x, y + 3.26, f.len, 0.06, 0.095, 0.105)
        } else light(f, x, base + (k === 0 ? 1.02 : 0.62), f.len - 0.13, 2.02, ivory)
      }
      molding(f, top, ivory)
    }
  }
  escapeStairs(w, c, band + 0.83, 3.12, 2.14, 0x413d3a, 3)
  w.ledge(iron, c, band - 0.18, 0.055, 2.05, 0.061, 1.11)
}

function victorian(w: Wall, parts: Part[], top: number, world: Walker) {
  const y = w.b.at(...point(w, 1.7, 0.33)),
    band = top - 7.26
  const paint = 0xaabcc6,
    trim = 0xf2dfbe
  w.face('flat', paint, 0, y - 1, w.len, top - y + 1, 0.01)
  garage(w, 1.66, y, 2.86, wine, false)
  const u = 5.38
  const landing = steps(w, world, u, 1.89, 11, 0x968074)
  woodEntry(w, u, landing, 2.23)
  arch(w, u, landing - 0.09, 1.24, 2.07, 0.45, 0.055, trim, 0x332421)
  for (const d of [-1, 1]) {
    const x = u + d * 1.44
    w.ledge(ivory, x, band - 1.36, 0.21, 2.97, 0.27, 0.34)
    w.ledge(wine, x, band - 1.0, 0.34, 0.17, 0.35, 0.34)
    for (const offset of [0, 0.95]) {
      shrub(w, x, offset + 0.62, 2.21)
      for (let j = 0; j < 11; j++)
        w.b.solid(
          'crown',
          j % 2 ? 0xca3b67 : 0xef8095,
          ...w.pt(x + 0.39 * Math.sin(j * 2.7), y + 1.31 + 0.63 * Math.cos(j * 2.4), offset + 0.93),
          0.127,
          0.14,
          0.15,
        )
    }
    world.box(...w.pt(x, y + 0.57, 1.03), 0.7, 1.54, 1.86, w.yaw)
    const c = w.len / 2 + d * 1.89
    const edges = bay(
      w,
      [
        [c - 1.83, -0.025],
        [c - 1.83, 0.49],
        [c - 0.81, 1.1],
        [c + 0.81, 1.1],
        [c + 1.83, 0.49],
        [c + 1.83, -0.025],
      ],
      d < 0 ? y + 2.32 : band,
      top,
      paint,
      parts,
    )
    for (const f of edges.slice(1, -1)) {
      if (d < 0) light(f, f.len / 2, y + 2.49, f.len - 0.31, 1.99, trim)
      for (let k = 0; k < 2; k++) {
        const floor = band + 3.63 * k
        light(f, f.len / 2, floor + 0.78, f.len - 0.34, 2.27, trim)
        for (const off of [0.43, 3.16]) f.ledge(wine, f.len / 2, floor + off, f.len, 0.11, 0.18, 0.08)
        f.ledge(trim, 0.033, floor + 1.81, 0.096, 2.83, 0.16, 0.09)
        f.ledge(trim, f.len / 2, floor + 3.28, f.len + 0.062, 0.11, 0.29, 0.115)
      }
      molding(f, top, trim, true)
      molding(f, band, trim)
    }
  }
}

function triple(w: Wall, u: number, y: number, width: number, trim: number, grille = false) {
  for (const d of [-1, 0, 1]) {
    const span = d === 0 ? 0.46 : 0.22
    light(w, u + 0.375 * d * width, y, width * span - 0.09, 2.02, trim, 1, 0.03)
  }
  if (grille) w.face('clubFence', iron, u - width / 2, y - 0.15, width, 2.28, 0.246, [0, 0, 5, 1])
}

function blueEscape(w: Wall, parts: Part[], top: number) {
  const paint = 0x9faabc
  const y = w.b.at(...point(w, 2, 0.36)),
    c = w.len / 2
  const band = top - 9.71
  w.face('flat', 0x354158, 0, y - 1, w.len, band - y + 1, 0.017)
  w.face('flat', paint, 0, band, w.len, top - band, 0.017)
  triple(w, 2.02, y + 0.16, 3.27, ivory, true)
  w.face('flat', 0x17171a, 4.23, y - 0.12, 2.88, band - y + 0.12, 0.05)
  w.face('clubFence', 0x4e4c4b, 4.23, y - 0.12, 2.88, band - y + 0.12, 0.17, [0, 0, 5, 1])
  for (const d of [-1, 1]) {
    const u = c + d * 1.99
    const faces = bay(
      w,
      [
        [u - 1.77, -0.02],
        [u - 1.77, 0.49],
        [u - 0.91, 1.36],
        [u + 0.91, 1.36],
        [u + 1.77, 0.49],
        [u + 1.77, -0.02],
      ],
      band,
      top,
      paint,
      parts,
    )
    for (const f of faces.slice(1, -1)) {
      for (let i = 0; i < 3; i++) light(f, f.len / 2, band + 0.49 + i * 3.17, f.len - 0.34, 1.98, ivory)
      molding(f, top, iron, true)
    }
  }
  for (let i = 0; i < 3; i++) light(w, c, band + 0.42 + i * 3.17, 1.01, 2.3, ivory)
  escapeStairs(w, c, band + 0.29, 3.17, 1.64, iron, 3)
  w.ledge(ivory, c, top + 0.195, w.len, 0.48, 0.21)
  arch(w, c, top - 0.04, 1.53, 0.39, 0.75, 0.15, iron, ivory)
  light(w, c, top + 0.25, 0.43, 0.48, iron, 1, 0.19)
}

function ornate(w: Wall, parts: Part[], top: number) {
  const y = w.b.at(...point(w, 5.62, 0.23)),
    band = top - 6.45,
    c = w.len / 2
  const paint = 0xd5c698,
    accent = 0x95845c
  w.face('flat', 0x716e6c, 0, y - 1, w.len, band - y + 1, 0.01)
  w.face('flat', paint, 0, band, w.len, top - band, 0.015)
  w.face('flat', 0x202020, 0.44, y - 0.39, 3.24, 2.71, 0.05)
  light(w, 5.66, y + 0.08, 2.25, 2.31, bone, 2, 0.06)
  w.ledge(iron, 5.63, y + 1.08, 0.085, 2.22, 0.08, 0.27)
  w.ledge(0xa18a5c, 5.61, y + 1.04, 0.21, 0.07, 0.1, 0.32)
  for (const d of [-1, 1]) w.ledge(bone, 5.66 + d * 1.23, y + 1.13, 0.12, 2.55, 0.16, 0.18)
  for (let i = 0; i < 7; i++) w.ledge(0x373430, 2.06, y + 0.26 * i, 3.07, 0.22, 0.08, 0.127)
  for (const d of [-1, 1]) {
    const u = c + d * 1.92
    triple(w, u, band - 2.53, 3.04, bone)
    const [left, f, right] = bay(
      w,
      [
        [u - 1.44, -0.03],
        [u - 1.44, 1.07],
        [u + 1.44, 1.07],
        [u + 1.44, -0.03],
      ],
      band,
      top,
      paint,
      parts,
    )
    for (const side of [left, right])
      for (let j = 0; j < 2; j++) light(side, side.len / 2, band + 0.62 + j * 3.02, 0.7, 1.94, bone)
    const m = f.len / 2
    for (let j = 0; j < 2; j++) {
      const base = band + 3.02 * j
      light(f, m, base + 0.69, 1.87, 1.94, bone, 2)
      molding(f, base + 0.33, accent)
      for (const side of [-1, 1]) {
        f.ledge(bone, m + side * 1.14, base + 1.41, 0.17, 2.21, 0.24, 0.14)
        f.ledge(accent, m + side * 1.14, base + 2.58, 0.28, 0.18, 0.32, 0.17)
      }
    }
    for (let i = -4; i <= 4; i++) f.ledge(ivory, m + i * 0.25, top - 0.55 - 0.015 * i * i, 0.25, 0.13, 0.27, 0.18)
    molding(f, top, bone, true)
    railing(f, m, band + 0.48, 2.66, 0.45, iron)
  }
  escapeStairs(w, c, band + 0.32, 3.03, 2.12, iron, 2)
  molding(w, top, bone, true)
}

function seaGreen(w: Wall, parts: Part[], top: number) {
  const c = w.len / 2,
    y = w.b.at(...point(w, c, 0.4)),
    band = top - 6.49
  const paint = 0xafc5bd,
    red = 0x9e5146
  w.face('flat', paint, 0, y - 0.93, w.len, top - y + 0.93, 0.013)
  w.face('flat', 0x445156, 0, y - 0.86, w.len, 2.34, 0.024)
  arch(w, c, y - 0.08, 1.16, 2.87, 1.07, 0.054, ivory, 0x353131)
  w.ledge(0x61392d, c, y + 1.31, 1.52, 2.65, 0.18, 0.144)
  w.face('glass', 0xc4c6bf, c - 0.57, y + 0.33, 1.14, 2.03, 0.25, cell(34))
  w.ledge(ivory, c, y + 2.83, 2.59, 0.17, 0.33, 0.19)
  w.ledge(0xc5ab8b, c - 0.69, y + 1.25, 0.05, 0.29, 0.09, 0.28)
  for (const s of [-1, 1])
    for (let i = 0; i < 10; i++) w.ledge(0xccd7c9, c + s * 1.47, y + 0.27 + i * 0.51, 0.53, 0.46, 0.22, 0.1)
  for (const d of [-1, 1]) {
    w.ledge(ivory, c + d * 0.94, y + 1.37, 0.19, 2.85, 0.34, 0.24)
    const u = c + d * 3.69
    light(w, u, y - 0.26, 2.36, 1.44, ivory, 2)
    light(w, u, y + 1.92, 2.79, 2.14, ivory, 2)
    const fs = bay(
      w,
      [
        [u - 1.77, -0.02],
        [u - 1.77, 0.83],
        [u + 1.77, 0.83],
        [u + 1.77, -0.02],
      ],
      band,
      top,
      paint,
      parts,
    )
    const face = fs[1]
    for (let k = 0; k < 2; k++) {
      const h = band + 3.18 * k
      if (d < 0) light(w, c, h + 0.44, 2.21, 2.16, ivory, 2)
      light(face, face.len / 2, h + 0.44, 2.36, 2.12, ivory, 2)
      for (const side of [-1, 1]) face.ledge(red, face.len / 2 + side * 1.36, h + 1.48, 0.19, 2.22, 0.145, 0.072)
      for (const f of fs) {
        f.ledge(red, f.len / 2, h + 0.12, f.len, 0.25, 0.17, 0.09)
        molding(f, h - 0.07, ivory)
      }
    }
    for (const f of fs) molding(f, top, ivory, true)
  }
  escapeStairs(w, c, band + 0.15, 3.2, 3.82, 0xb7cfc6, 2)
  molding(w, top, ivory, true)
}

type Site = {
  vertices: number
  first: number
  last: number
  west: number
  east: number
  top: number
  front?: number
  paint: number
  draw: (w: Wall, parts: Part[], top: number, world: Walker) => void
}

// Main roof levels from the 2023 returns. Match the source ring as well as the ID.
const sites: Record<string, Site> = {
  '0018298': {
    vertices: 18,
    first: 0,
    last: 4,
    west: -369.3,
    east: -361.77,
    top: 83.28,
    paint: 0x9faabc,
    draw: blueEscape,
    front: 95.57,
  },
  '0023134': {
    vertices: 14,
    first: 0,
    last: 1,
    west: -376.8,
    east: -369.29,
    top: 84.47,
    paint: 0xd5c698,
    draw: ornate,
    front: 95.32,
  },
  '0014959': {
    vertices: 19,
    first: 0,
    last: 3,
    west: -388.25,
    east: -376.8,
    top: 84.08,
    paint: 0xafc5bd,
    draw: seaGreen,
    front: 96.58,
  },
  '0039787': {
    vertices: 16,
    first: 7,
    last: 15,
    west: -346.41,
    east: -338.65,
    top: 84.08,
    paint: 0xe4d6c6,
    draw: whiteBows,
  },
  '0037907': {
    vertices: 23,
    first: 0,
    last: 5,
    west: -361.76,
    east: -354.01,
    top: 82.72,
    paint: 0xaabcc6,
    draw: victorian,
  },
  '0026817': {
    vertices: 25,
    first: 0,
    last: 5,
    west: -312.07,
    east: -303.25,
    top: 83.47,
    paint: jade,
    draw: innEntrance,
  },
  '0052447': { vertices: 13, first: 7, last: 8, west: -319.76, east: -312.06, top: 81.35, paint: jade, draw: innWing },
  '0047445': {
    vertices: 4,
    first: 2,
    last: 3,
    west: -327.26,
    east: -319.76,
    top: 81.34,
    paint: 0xffe3ac,
    draw: cleaners,
  },
  '0022791': {
    vertices: 20,
    first: 0,
    last: 9,
    west: -338.65,
    east: -327.26,
    top: 85.95,
    paint: 0x696867,
    draw: mirrored,
  },
}

export function pineWest(b: Batch, world: Walker, lot: Building) {
  const site = sites[lot.id]
  if (!site) return false
  const { vertices, first, last, west, east, top, paint, draw } = site
  const ring = lot.p
  if (ring.length !== vertices || ring[first][0] !== west || ring[last][0] !== east) return false
  const p: Point[] =
    draw === innEntrance
      ? [[west, 94.79], [-303.91, 94.79], [-303.91, 73.97], ...ring.slice(18)]
      : [...ring.slice(0, first + 1), ...ring.slice(last)]
  if (site.front !== undefined) {
    p[first] = [west, site.front]
    p[first + 1] = [east, site.front]
  }
  const base = lot.base - 2
  const parts: Part[] = [{ p, base, top }]
  world.wall(p, base, top)
  roof(b, p, top, 0xabaaa4, 'roof')
  for (const [i, a] of p.entries()) {
    const w = new Wall(b, ...a, ...p[(i + 1) % p.length])
    w.face('stucco', paint, 0, base, w.len, top - base, 0, [0, 0, w.len / 6, (top - base) / 6])
    if (i === 1 && draw === innEntrance) taylorInn(w, parts, top, world)
    if (i === first) draw(w, parts, top, world)
  }
  recordProfile(lot, parts)
  return true
}
