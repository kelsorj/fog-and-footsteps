import { type Batch, type Building, Wall } from './geometry'
import { driveway } from './forestView'
import { garage as garageDoor, hip, iron, ivory, panel, point, railing, shell, shrub, volume, windowPane, type Part } from './houseDetails'
import { approach, entrance, saddle } from './escondido'
import { block, gate, projection } from './surveyDetails'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

// 37th Avenue to the row opposite the end of the park. The six connected
// houses south of Yorba have a cantilever over the pedestrian entry.
// Their ground floors end behind it, even when the footprint projects.
type Site = [anchor: number, count: number, edge: number, paint: number, eave: number, top: number]
const sites = new Map<string, Site>([
  ['0102767', [-8469.32, 4, 2, 0x999480, 35.23, 37.04]],
  ['0108697', [-8463.37, 4, 3, 0xe5e0d2, 35.84, 36.37]],
  ['0051408', [-8455.26, 8, 5, 0x79786f, 36.13, 37.52]],
  ['0100321', [-8430.38, 4, 2, 0xe4d9c7, 37.55, 39.11]],
  ['0088483', [-8434.16, 6, 1, 0xd8bf9e, 37.49, 38.64]],
  ['0107559', [-8512.65, 10, 9, 0xd6cbbb, 33.89, 34.52]],
  ['0086977', [-8505.31, 10, 9, 0xe5e1bf, 33.91, 35.12]],
  ['0108012', [-8497.79, 10, 9, 0xb6a382, 34.33, 35.41]],
  ['0106616', [-8489.83, 10, 9, 0xd7b593, 34.71, 35.07]],
  ['0107126', [-8482.74, 10, 9, 0xac8d71, 34.68, 35.88]],
  ['0103165', [-8474.62, 10, 9, 0xe6e2c4, 35.17, 36.29]],
  ['0088028', [-8466.05, 10, 1, 0xbc7b66, 35.42, 38.49]],
])
export function yorbaWestSite(id: string) {
  return sites.has(id)
}

const grey = 0x515055, red = 0x93514a
type Row = [drive: number, cut: number, depth: number, door: number, paint: number, glass: number, shutters?: number]
const row = new Map<string, Row>([
  ['0107559', [1.92, 2.37, 6.06, 1.94, 0xab9880, 1.24]],
  ['0086977', [2.04, 2.36, 5.86, 1.88, ivory, 1.53, 0xede6d2]],
  ['0108012', [2.12, 3.00, 5.98, 1.74, 0xb29971, 1.06, ivory]],
  ['0106616', [2.02, 2.85, 5.9, 2.12, ivory, 1.31]],
  ['0107126', [2.26, 1.93, 6.0, 1.63, 0x928573, 1.16, 0xe2d6c1]],
  ['0103165', [2.25, 2.73, 5.9, 1.78, ivory, 1.29, ivory]],
])

function southern(w: Wall, lot: Building, parts: Part[], site: Site, spec: Row, near: boolean) {
  const { p, id } = lot
  const [, , , paint, eave, peak] = site
  const [garage, cut, depth, door, doorPaint, light, shutters] = spec
  const wing = new Wall(w.b, ...p[1], ...p[2])
  const entry = panel(w, w.len, w.len + wing.len, 0)
  const flat = id === '0107559' || id === '0106616'
  const gateOnly = id === '0107126' || id === '0103165' || id === '0086977'
  const inset = gateOnly ? 0 : 0.87
  const face = panel(entry, door - 0.69, door + 0.69, -inset)
  const ring = [p[9], p[0]]
  if (inset) ring.push(point(entry, door - 0.69, 0), point(face, 0, 0), point(face, 1.38, 0), point(entry, door + 0.69, 0))
  ring.push(point(entry, wing.len, 0), ...p.slice(3, 9))
  const soffit = eave - 3.18
  shell(w.b, parts, ring, lot.base - 1.04, soffit, paint)
  shell(w.b, parts, p, soffit, eave, paint)
  if (flat) block(wing, parts, wing.len / 2, wing.len, 0, 4.81, eave, peak, paint)
  else {
    const tile = id === '0103165' ? red : grey
    hip(w, w.len, 6.77, eave, 0.86, tile)
    if (id === '0107126') saddle(wing, parts, eave, peak, 5.71, tile, paint)
    else {
      hip(wing, wing.len, 6.37, eave, peak - eave, tile)
      parts.push(volume(wing, wing.len / 2, -2.28, 1.52, 2.31, eave, peak))
    }
  }
  if (!near) return
  approach(w, garage, cut, depth, doorPaint, 2.55, true)
  if (id === '0106616' || id === '0103165')
    driveway(entry, door, door, depth - 1.46, id === '0106616' ? 0xa15d5f : 0x884736, id === '0106616' ? 3.91 : 1.22)
  if (gateOnly) gate(entry, door, 1.27, iron, true)
  else {
    const floor = w.b.at(...point(face, 0.69, 0))
    face.face('flat', id === '0106616' ? 0x67534b : iron, 0.11, floor - 0.19, 1.16, 2.32, 0.05)
    face.ledge(0xb8a272, 1.1, floor + 1, 0.09, 0.11, 0.08, 0.09)
  }
  const x = wing.len / 2
  windowPane(w, garage, eave - 2.51, id === '0107559' ? 1.91 : 2.12, 1.99, id === '0108012' ? 3 : 2)
  windowPane(wing, x, eave - 2.38, light, 1.76, 2)
  for (const side of [-1, 1]) {
    if (shutters) {
      const u = x + side * (light / 2 + 0.28)
      wing.ledge(shutters, u, eave - 1.5, 0.53, 1.8, 0.09, 0.08)
      for (let i = 1; i < 5; i++) wing.ledge(shutters, u, eave - 2.4 + i * 0.36, 0.55, 0.072, 0.11, 0.09)
    }
    wing.ledge(paint, x + side * (x - 0.49), soffit - 0.11, 0.41, 0.24, 0.52, -0.19)
  }
  if (id === '0106616') {
    for (let i = -3; i <= 3; i++) {
      const h = 0.22 - Math.abs(i) * 0.06
      wing.ledge(paint, x + 0.32 * i, peak - 0.23 + h / 2, 0.3, 0.46 + h, 0.17, 0.047)
      wing.ledge(paint, x + 0.32 * i, soffit + 0.37, 0.3, 0.74, 0.14, 0.039)
    }
  } else if (id === '0107559') {
    for (let j = 0; j < 11; j++) for (const side of [-1, 1])
      wing.ledge(0xac9f8e, x + side * 1.39, soffit + 0.28 + j * 0.29, 0.83, 0.026, 0.04, 0.034)
  } else {
    w.ledge(paint, w.len - 0.39, eave + 0.47, 0.65, 1.28, 0.73, -1.36)
    w.ledge(iron, w.len - 0.39, eave + 1.13, 0.49, 0.13, 0.52, -1.36)
  }
  if (id === '0107126') {
    railing(w, garage, eave - 2.6, 2.47, 0.38, ivory)
    wing.ledge(0x735745, x, eave - 2.53, 1.99, 0.09, 0.44, 0.18)
  }
  if (id === '0103165') {
    railing(w, garage, eave - 2.48, 2.08, 0.15, ivory)
    for (const u of [0.36, entry.len - 0.46]) shrub(entry, u, 1.32, u < 1 ? 1.2 : 1.88)
  }
}

function north(w: Wall, lot: Building, parts: Part[], site: Site, near: boolean) {
  const [, , , paint, eave, peak] = site
  const olive = lot.id === '0102767', white = lot.id === '0108697'
  const garage = olive ? 5.61 : white ? 2.13 : 2.24
  const door = olive ? 1.97 : white ? 6.21 : 5.76
  const x = olive ? door : garage
  shell(w.b, parts, lot.p, lot.base - 1.06, eave, paint)
  const upper = projection(w, parts, x, 3.78, eave - 3.04, white ? peak : eave, paint)
  if (olive) saddle(w, parts, eave, peak, 6.23, grey, paint, true)
  else if (!white) {
    hip(w, w.len, 7.61, eave, peak - eave, red)
    parts.push(volume(w, 3.94, -2.61, 1.27, 1.93, eave, peak))
    // Fence along the gap before the corner house.
    const fence = new Wall(w.b, ...point(w, w.len, 0.09), -8446.59, 5078.66)
    block(fence, parts, fence.len / 2, fence.len, 0, 0.14, lot.base - 0.65, 32.28, 0xd9c8ac)
    block(fence, parts, fence.len / 2, fence.len, 0, 0.14, 32.28, 33.63, 0x766257)
    if (near) for (let i = 0; i < fence.len; i += 0.21) fence.ledge(0x654f44, i, 32.96, 0.03, 1.34, 0.05, 0.023)
  }
  if (!near) return
  approach(w, garage, olive ? 5.2 : white ? 0.79 : 0.72, olive ? 7.64 : white ? 7.73 : 7.72,
    olive ? 0x726a5b : white ? 0x783636 : ivory, 2.65, true)
  gate(w, door, 1.55, iron, true)
  if (olive || white) {
    const floor = w.b.at(...point(w, garage, 0))
    for (let i = 0; i < 3; i++) for (const side of [-1, 1])
      w.ledge(white ? 0x798386 : 0xb6b09d, garage + side * 0.61, floor + 0.2 + i * 0.53, 1.08, 0.33, 0.03, 0.086)
    railing(upper, 1.89, eave - 2.67, white ? 2.63 : 3.63, 0.36, white ? 0x827b74 : iron)
    upper.ledge(paint, 1.89, eave - 2.74, white ? 2.74 : 3.72, 0.11, 0.58, 0.21)
  } else {
    for (const u of [0.13, 3.65]) upper.ledge(0x4e485a, u, eave - 1.48, 0.27, 3.13, 0.18, 0.09)
    upper.ledge(0x4e485a, 1.89, eave - 2.98, 3.78, 0.21, 0.22, 0.1)
    shrub(w, 0.51, 1.29, 3.47)
    const side = new Wall(w.b, ...lot.p[6], ...lot.p[7])
    for (const u of [2.21, 7.44, 12.72]) windowPane(side, u, eave - 2.31, 1.42, 1.54, 2)
  }
  windowPane(upper, 1.89, eave - 2.53, olive ? 1.39 : 2.16, 2.08, olive ? 2 : 3)
  windowPane(w, olive ? garage : door, eave - 2.47, olive ? 2.16 : 1.56, 1.71, olive ? 3 : 2)
  if (white) {
    upper.ledge(0x879593, 1.89, peak - 0.13, 3.8, 0.13, 0.16, 0.06)
    w.ledge(0x685e52, door, eave - 0.64, 1.94, 0.13, 0.31, 0.13)
  }
  if (olive || white) {
    for (const u of olive ? [0.57, 3.23, 7.29] : [4.31, 4.71]) shrub(w, u, 1.58, olive ? 1.85 : 1.48)
  }
}

function cypress(w: Wall, parts: Part[]) {
  const u = -1.31, v = 1.24
  const y = w.b.at(...point(w, u, v))
  parts.push(volume(w, u, v, 0.65, 0.65, y - 0.53, y + 3.91))
  const fork = w.pt(u - 0.77, y + 3.64, v)
  w.b.rod(0x594d44, w.pt(u, y - 0.36, v), fork, 0.72)
  for (let i = 0; i < 9; i++) {
    const x = u - 1.9 + 2.96 * Math.cos(i * 2.4)
    const z = v + 1.21 + 1.56 * Math.sin(i * 2.4)
    const end = w.pt(x, y + 5.33 + (i % 4) * 0.34, z)
    w.b.rod(0x554637, fork, end, i < 3 ? 0.34 : 0.18)
    w.b.solid('crown', [0x36452b, 0x374a32, 0x425532][i % 3], ...end, 4.91, 2.61, 3.77, i)
  }
}

export function yorbaWest(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot, site = sites.get(id)
  if (!site || p[0][0] !== site[0] || p.length !== site[1]) return
  const [, , edge, paint, eave, peak] = site
  const parts: Part[] = [], base = lot.base - 1.08
  const wall = (i: number) => new Wall(b, ...p[i], ...p[(i + 1) % p.length])
  const w = wall(edge), spec = row.get(id)
  if (spec) southern(w, lot, parts, site, spec, near)
  else if (id === '0088028') {
    const door = wall(9), top = panel(w, -2.54, 2.18, -1.51)
    shell(b, parts, p, base, 32.57, 0x804838)
    shell(b, parts, p, 32.57, eave, paint)
    block(top, parts, 2.36, 4.72, 0, 8.47, eave, peak, 0xd4c8b2)
    block(door, parts, 1.89, 0.97, 0.04, 2.19, base, peak, 0xd4c8b2)
    block(door, parts, 0.69, 1.47, 0, 1.47, 35.21, eave, ivory)
    entrance(door, 0.74, 32.79, 4.23, near, access, 0x635554, 0x4a3934, 1.17)
    if (near) {
      garageDoor(w, 2.43, b.at(...point(w, 2.43, 0)), 4.07, 0xe3ceb4, false)
      driveway(w, 1.28, 1.19, 6.89, 0xb2655e, 7.12)
      for (let i = -5; i <= 5; i++) door.ledge(0x77685f, 0.74 + i * 0.1, 33.89, 0.031, 2.16, 0.042, 0.19)
      for (const u of [0.06, 1.42]) {
        const foot = b.at(...point(door, u, 5.33))
        for (let i = 0; i < 16; i++) {
          const y = 33.67 + (foot + 0.94 - 33.67) * (i + 0.5) / 16
          door.ledge(0x823d35, u, (y + foot) / 2 - 0.14, 0.22, y - foot + 0.28, 0.28, 1.1 + 4.23 * (i + 0.5) / 16)
        }
        b.rod(0xb46c5a, door.pt(u, 33.71, 1.1), door.pt(u, foot + 0.99, 5.33), 0.2)
      }
      windowPane(w, 2.42, 33.31, 2.56, 1.68, 3)
      windowPane(top, 3.53, 35.94, 1.76, 1.58, 2)
      for (let j = 0; j < 30; j++) w.ledge(0x9d6956, j * 0.163, 32.91, 0.021, 0.69, 0.033, 0.02)
      for (const u of [0.38, w.len - 0.39])
        for (let j = 0; j < 13; j++) w.ledge(0xc8997f, u, 30.37 + j * 0.17, 0.7, 0.018, 0.041, 0.037)
    }
  } else if (id === '0100321') {
    const drive = wall(3)
    cypress(w, parts)
    // Upper recessed doorway visible over the side gate.
    shell(b, parts, p, base, 34.41, paint)
    shell(b, parts, [p[0], p[1], p[2], point(w, 5.63, 0), point(w, 5.63, -1.28),
      point(w, 7.15, -1.28), point(w, 7.15, 0), p[3]], 34.41, eave, paint)
    hip(w, w.len, 7.74, eave, peak - eave, grey)
    const upper = projection(drive, parts, 5.74, 3.59, 34.71, eave, paint)
    parts.push(volume(w, 7.61, -2.81, 6.21, 1.72, eave, peak))
    if (near) {
      driveway(w, 9.57, 9.57, 4.36, 0xb6aca0, 1.37)
      gate(w, 9.57, 1.49, iron, true)
      w.face('flat', 0xb5a081, 6.01, 34.41, 0.98, 2.18, -1.24)
      for (const [u, y, width] of [[0.89, 35.05, 1.28], [2.38, 32.94, 1.02], [9.24, 35.65, 0.97],
        [12.49, 33.07, 1.04], [14.07, 35.18, 1.44]]) windowPane(w, u, y, width, 1.32, 2, 0, 0x545a51)
      approach(drive, 5.65, 6.44, 7.85, 0xc8bca7, 2.64)
      windowPane(drive, 0.98, 35.16, 1.33, 1.53, 2)
      windowPane(upper, 1.8, 35, 2.36, 1.98, 2)
      railing(upper, 1.8, 34.91, 2.66, 0.33)
    }
  } else if (id === '0088483') {
    const front = wall(0)
    shell(b, parts, p, base, eave, paint)
    // Join the two back yards along Yorba, stopping just short of the next flight.
    const end: [number, number] = [-8463.17, 5095.17]
    const boards = new Wall(b, ...point(w, 14.33, 0), ...point(w, 14.33, 3.65))
    const rear = new Wall(b, ...point(w, 14.33, 3.65), ...end)
    for (const rail of [boards, rear]) {
      const n = Math.ceil(rail.len / 2.42)
      for (let k = 0; k < n; k++) {
        const x = (k + 0.5) * rail.len / n, width = rail.len / n
        const h = b.at(...point(rail, x, 0)) + 2.02
        const tint = rail === rear && k >= 2 ? 0x806f65 : 0x9b383c
        block(rail, parts, x, width, 0, 0.14, h - 2.49, h, tint)
        if (near) {
          rail.ledge(tint, x, h, width, 0.07, 0.21)
          for (let j = 0; j < 11; j++) rail.ledge(0x59413d, x + j * width / 11 - width / 2, h - 1, 0.018, 2, 0.04, 0.012)
        }
      }
    }
    saddle(front, parts, eave, peak, 5.64, grey, paint, true)
    saddle(panel(front, 4.67, 6.23, 0), parts, eave, 38.01, 1.22, grey, paint)
    if (near) {
      approach(front, 5.46, 6.21, 6.76, ivory, 2.46, true)
      const foot = b.at(...point(front, 5.46, 0))
      for (let j = 0; j < 4; j++) for (let i = -1; i < 2; i++)
        front.ledge(0xc6b9a8, 5.46 + i * 0.79, foot + 0.28 + j * 0.55, 0.71, 0.39, 0.046, 0.097)
      gate(front, 1.64, 1.56, 0x6b6668, true)
      windowPane(front, 1.87, 35.01, 1.45, 1.68, 2, 0, iron)
      windowPane(front, 5.38, 34.57, 2.67, 2.32, 2, 0, iron)
      for (const u of [2.39, 6.48, 11.73]) windowPane(w, u, 35.06, u < 8 ? 1.65 : 1.23, 1.44, 2, 0, iron)
      windowPane(w, 6.48, 32.58, 1.22, 0.97, 2, 0, iron)
      for (const x of [0.29, 3.22, 7.03]) {
        const y = b.at(...point(front, x, 1.04))
        b.post(0x584435, ...front.pt(x, y - 0.14, 1.04), 2.98, 0.12)
        for (let j = 0; j < 4; j++)
          b.solid('crown', 0x475337, ...front.pt(x + 0.32 * (j % 2), y + 1.21 + 0.6 * j, 1.04), 0.88, 0.63, 0.95)
      }
    }
  } else north(w, lot, parts, site, near)
  lot.top = peak
  return recordProfile(lot, parts)
}
