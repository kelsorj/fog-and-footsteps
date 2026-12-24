// Washington above the recreation center and Taylor north of Washington.
// Distances run downhill on Washington, south on Taylor. Heights are
// local 2023 USGS surface elevations. Keep each surveyed rear court.
import { type Batch, type Building, type Point, Wall } from './geometry'
import { arch, bay, ivory, panel, point, shell, type Part } from './houseDetails'
import { bars, door, light, overhead } from './clayEast'
import { stoop } from './surveyDetails'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

const iron = 0x383437
const cream = 0xe9dcbf
const timber = 0x55372c
type Site = [vertices: number, firstX: number, start: number, end: number, roof: number]
const sites: Record<string, Site> = {
  '0028234': [21, -242.38, 6, 12, 87.79],
  '0027839': [20, -233.83, 10, 15, 84.15],
  '0027215': [19, -225.41, 9, 14, 82.59],
  '0024843': [19, -225.45, 0, 5, 81.34],
  '0029606': [27, -273.6, 20, 26, 91.13],
  '0026324': [16, -274.78, 9, 15, 90.97],
  '0025310': [20, -258.58, 13, 19, 90.5],
  '0024724': [16, -274.79, 9, 15, 90.23],
}
type Front = {
  ring: Point[]
  w: Wall
  base: number
  top: number
  parts: Part[]
  near: boolean
  access?: Access
}
export function nobRowSite(id: string) {
  return Object.hasOwn(sites, id)
}
export function nobRow(b: Batch, item: Building, near: boolean, access?: Access): Part[] | undefined {
  const { p, id } = item
  if (!nobRowSite(id)) return
  const [n, x, start, end, top] = sites[id]
  if (p.length !== n || p[0][0] !== x) return
  const ring = [p[start], ...p.slice(end), ...p.slice(0, start)]
  if (id === '0024724') ring[0] = [-284.43, -352.25]
  if (id === '0026324' || id === '0024724') ring[1] = [-284.59, ring[1][1]]
  const w = new Wall(b, ...ring[0], ...ring[1])
  const front: Front = { w, ring, parts: [], near, top, base: item.base - 3, access }
  switch (id) {
    case '0028234':
      whitePorch(front)
      break
    case '0027839':
    case '0027215':
    case '0024843':
      stepped(front, id === '0024843')
      break
    case '0029606':
      taylor(front, false, 0x5b5052, 0x32292d, 0x643c30, 80.92)
      break
    case '0026324':
      taylor(front, true, 0x5a5662, ivory, 0x593931, 80.72)
      break
    case '0025310':
      taylor(front, false, 0x868773, 0xdcd1b9, 0xc3b9a7, 80.5)
      break
    case '0024724':
      taylor(front, true, 0xe8bdb5, ivory, 0x95493e, 80.33)
      break
  }
  // Raised rear roof areas are separate from the flat fronts.
  if (id === '0029606' || id === '0025310') {
    const [a, c, d, e, h] = id === '0029606'
      ? [-275.9, -322.96, -260.4, -325.52, 92.61]
      : [-268.61, -339.29, -265.75, -342.02, 92.86]
    shell(b, front.parts, [[a, c], [d, c], [d, e], [a, e]], top, h, 0x928375)
  }
  return recordProfile(item, front.parts)
}

function glazing(face: Wall, y: number, trim: number, h: number, panes = 1, rail = 0.55) {
  light(face, face.len / 2, y, face.len - 0.26, h, panes, trim, rail)
}

// The gated center has two windows above it, offset a half floor
// from the three levels of windows in each full-height angled bay.
function stepped({ w, ring, parts, base, top, near }: Front, last: boolean) {
  const half = w.len / 2
  const span = half - 0.96
  const profile: Point[] = []
  for (const u of [0, w.len - span])
    profile.push([u, 0], [u + 0.84, 0.94], [u + span - 0.84, 0.94], [u + span, 0])
  const front = profile.map(([u, d]) => point(w, u, d))
  shell(w.b, parts, [...front, ...ring.slice(2)], base, top, cream)
  for (let i = 0; i < 7; i++) {
    const face = new Wall(w.b, ...front[i], ...front[i + 1])
    face.ledge(iron, face.len / 2, top - 0.22, face.len + 0.06, 0.26, 0.12, 0.044)
    face.ledge(cream, face.len / 2, top + 0.06, face.len + 0.04, 0.28, 0.18)
    if (!near || i === 3) continue
    for (let j = 0; j < 3; j++) {
      glazing(face, top - 9.22 + j * 3.04, iron, 1.86, face.len > 1.4 ? 2 : 1, 0)
    }
    if (i === 6) {
      const y = w.b.at(...point(face, face.len / 2, 0))
      face.face('flat', iron, 0.08, y - 0.33, face.len - 0.16, 2.3, 0.034)
      if (last) overhead(face, face.len / 2, face.len - 0.24, 0xb8ad98, iron, 1)
      else bars(face, face.len / 2, y - 0.23, face.len - 0.23, 2.14)
    }
    if (last && i === 5) {
      glazing(face, top - 11.74, iron, 1.48)
      face.face('flat', ivory, 0.59, top - 10.71, 0.29, 0.18, 0.12)
    }
  }
  if (!near) return
  for (const y of [top - 7.7, top - 4.64]) light(w, half, y, 1.39, 1.8, 3, iron, 0)
  const y = w.b.at(...point(w, half, 0))
  arch(w, half, y - 0.28, 0.87, 2.63, 0.25, 0.059, iron, 0x211e21)
  bars(w, half, y - 0.18, 1.71, 2.52, 0x68666a)
  w.ledge(iron, half, y + 1.08, 0.076, 2.54, 0.104, 0.16)
  if (last) w.face('flat', ivory, half - 0.44, y + 1.79, 0.88, 0.44, 0.21)
}

// A curved opening above a real recess. Only fill the spandrel above
// the arch so the stair and the set-back doors are visible through it.
function lintel(w: Wall, l: number, r: number, ceiling: number, drop: number) {
  for (let i = 0; i < 12; i++) {
    const at = (j: number, h: number) => w.pt(l + (r - l) * (1 - Math.cos(j * Math.PI / 12)) / 2, ceiling - h, 0.02)
    const p = (j: number) => at(j, 0.08 + drop * (1 - Math.sin(j * Math.PI / 12)))
    w.b.quad('flat', ivory, p(i), p(i + 1), at(i + 1, -0.06), at(i, -0.06))
    w.b.rod(0xe2dcd0, p(i), p(i + 1), 0.09)
  }
}
function whitePorch({ w, ring, parts, base, top, near, access }: Front) {
  const p = (u: number, d: number) => point(w, u, -d)
  // The uphill gap is gated, with a raised concrete base. The fence
  // peaks at 78.2 m on the survey line just north of the sidewalk.
  const gate = new Wall(w.b, -253.21, -311.13, -250.65, -311.13)
  gate.ledge(0xb7b2a8, 1.75, 75.56, 1.62, 1.19, 0.16)
  gate.ledge(0x978c7c, 1.28, 77.81, 2.56, 0.76, 0.12)
  if (near) {
    bars(gate, 0.47, 75.08, 0.9, 2.45, 0x8c8a83)
    bars(gate, 1.75, 76.12, 1.62, 1.34, 0x8c8a83)
  }
  if (access) access.colliders.push(access.walker.box(...gate.pt(1.28, 76.47, 0), 2.56, 3.45, 0.13, gate.yaw))
  const l = 2.62, r = 4.23, depth = 3.34
  const open = [ring[0], p(l, 0), p(l, depth), p(7.97, depth), p(7.97, 0), ...ring.slice(1)]
  shell(w.b, parts, open, base, 80.44, ivory)
  shell(w.b, parts, ring, 80.44, top, ivory)
  shell(w.b, parts, [p(r, 0), p(7.97, 0), p(7.97, 0.99), p(r, 0.99)], base, 76.26, ivory)
  shell(w.b, parts, [p(l, 0), p(r, 0), p(r, 0.52), p(l, 0.52)], 77.35, 80.44, ivory)
  const landing = (a: number, b: number, h: number) => {
    w.ledge(0xb5a798, (a + b) / 2, h - 1, b - a, 2, 2.35, -2.165)
    if (access) access.colliders.push(access.walker.box(...w.pt((a + b) / 2, h - 0.1, -2.165), b - a, 0.2, 2.35, w.yaw))
  }
  landing(l, r, 74.98)
  landing(6.69, 7.97, 77.07)
  portalSteps(panel(w, l, r, -1), 74.98, 1, near, access, [], 0xb5a798)
  const turn = new Wall(w.b, ...p(6.69, depth), ...p(6.69, 0.99))
  portalSteps(turn, 77.07, 2.46, near, access, [], 0xb5a798, 74.98)
  const left = bay(w, [[0, 0], [0.94, 1.23], [2.87, 1.23], [3.92, 0]], 77.28, top, ivory, parts)
  const right = bay(w, [[4.77, 0], [5.5, 1.23], [7.43, 1.23], [8.43, 0]], 80.46, top, ivory, parts)
  shell(w.b, parts, [p(2.1, 12.7), p(4.94, 12.7), p(4.94, 18.2), p(2.1, 18.2)], top, 90.28, ivory)
  if (!near) return
  for (const face of [...left, ...right]) {
    for (const y of [78.12, 81.39, 84.69]) if (y > 80 || left.includes(face)) glazing(face, y, 0xddd9d1, 1.96)
    face.ledge(0x954d36, face.len / 2, top + 0.13, face.len + 0.29, 0.25, 0.51, 0.12)
    for (const x of [0.23, face.len - 0.23]) face.ledge(0xbaada0, x, top - 0.11, 0.12, 0.27, 0.29, 0.1)
  }
  lintel(w, l, r, 77.35, 0.68)
  lintel(w, r, 7.97, 80.44, 0.97)
  w.face('flat', 0xcfc9be, 0.35, 74.42, 0.96, 2.03, 0.04)
  w.face('flat', ivory, 0.4, 74.42, 0.86, 1.99, 0.07)
  overhead(w, 6.48, 2.6, 0xe9e5dd, 0xb9b1a8, 3)
  for (let j = 0; j < 3; j++) w.ledge(ivory, r + (j + 0.5) * 1.24, 76.37 + j * 0.45, 1.25, 0.74 + j * 0.9, 0.25, -0.094)
  // Tint the walls within the covered landing and close its soffit.
  const back = panel(w, 0, w.len, -depth)
  back.face('flat', 0x77675b, l, 74.8, 7.97 - l, 5.64, 0.017)
  for (const u of [l + 0.015, 7.96]) {
    const end = new Wall(w.b, ...p(u, 0), ...p(u, depth))
    end.face('flat', 0xae9d8c, 0, 74.18, depth, 6.25)
  }
  w.ledge(0x907e73, 5.32, 80.46, 5.34, 0.14, depth, -depth / 2)
  w.b.rod(iron, w.pt(2.68, 75.16, 0), w.pt(2.68, 75.93, -1.19), 0.052)
  w.b.rod(iron, w.pt(2.68, 75.93, -1.19), w.pt(2.68, 75.93, -depth), 0.052)
  w.b.rod(iron, w.pt(l, 75.93, -depth + 0.12), w.pt(r, 75.93, -depth + 0.12), 0.052)
  w.b.rod(iron, w.pt(r, 75.93, -depth + 0.12), w.pt(6.69, 78.04, -depth + 0.12), 0.052)
  for (const u of [5.13, 6.17, 7.21]) door(back, u, 77.07, 0.94, timber, 0x94705d)
}

// Four alternating stairs on Taylor. The granite sills and the upper
// rooms project over the sidewalk. The garage and service doors do not.
function taylor({ w, ring, parts, base, top, near, access }: Front, left: boolean, paint: number, trim: number, plinth: number, floor: number) {
  const pink = plinth === 0x95493e, dark = trim === 0x32292d
  const half = w.len / 2, stair = left ? half / 2 : half * 1.5, garage = w.len - stair
  const sign = left ? 1 : -1
  const l = stair - 1.28, r = stair + 1.28
  const depth = pink ? 3.96 : 3.42
  const notch = [ring[0], point(w, l, 0), point(w, l, -depth), point(w, r, -depth), point(w, r, 0), ...ring.slice(1)]
  const over = floor + 3.54
  const garageX = garage - sign * 0.42
  const setback = !dark && !left ? 0.78 : 0
  const ground = notch.slice()
  if (setback) {
    const a = garageX - 1.24, b = garageX + 1.24
    ground.splice(1, 0, point(w, a, 0), point(w, a, -setback), point(w, b, -setback), point(w, b, 0))
    w.ledge(plinth, garageX, floor + 0.14, 2.48, 0.11, setback, -setback / 2)
  }
  shell(w.b, parts, ground, base, floor + 0.13, plinth)
  shell(w.b, parts, notch, floor + 0.13, over, paint)
  shell(w.b, parts, ring, over, top, paint)
  const porch = panel(w, l, r, -depth)
  stoop(porch, 1.28, 2.56, floor, depth - 1.1, near, access, 0x968c82)
  for (const u of [stair, garage]) {
    const faces = bay(w, [[u - half / 2, 0], [u - 0.98, 1.1], [u + 0.98, 1.1], [u + half / 2, 0]], over, top, paint, parts)
    for (const face of faces) {
      const mid = face.len / 2
      face.ledge(trim, mid, top - 0.01, face.len + 0.13, 0.28, 0.33, 0.12)
      if (!near) continue
      for (const y of [over + 0.55, over + 3.81]) {
        glazing(face, y, trim, 2.1, 1, 0.65)
        const width = face.len - 0.32
        if (dark) {
          for (const d of [-1, 1]) for (const c of [-0.25, 0.25]) {
            const p = (s: number) => face.pt(mid + (c + d * s * 0.24) * width, y + 1.72 + s * 0.31, 0.108)
            w.b.rod(ivory, p(-1), p(1), 0.025)
          }
        } else {
          if (left && !pink && face === faces[1] && y < over + 1) {
            for (const s of [-1, 1])
              w.b.rod(trim, face.pt(0.98 + 0.98 * s, y + 2.28, 0.15), face.pt(0.98, y + 2.56, 0.15), 0.14, 'matte', 'box')
          }
          face.ledge(trim, mid, y + 2.22, face.len + 0.04, 0.12, 0.19, 0.095)
          for (let i = -2; i <= 2; i++) {
            face.ledge(trim, mid + width * i / 5, y + 2.1, 0.092, 0.17, 0.17, 0.14)
            if (pink) face.ledge(trim, mid + width * i / 6, y + 1.72, 0.025, 0.67, 0.03, 0.115)
          }
          if (pink) face.ledge(trim, mid, y + 1.72, width, 0.028, 0.04, 0.12)
        }
      }
      face.ledge(trim, mid, over + 0.07, face.len + 0.05, 0.16, 0.23, 0.09)
    }
  }
  if (!near) return
  porch.face('flat', 0x53483e, 0, floor, porch.len, over - floor, 0.011)
  for (const u of [l + 0.009, r - 0.009]) {
    const end = new Wall(w.b, ...point(w, u, 0), ...point(w, u, -depth))
    end.face('flat', dark ? 0x413d3d : pink ? 0xa77773 : 0x65605d, 0, floor + 0.13, depth, over - floor - 0.13)
  }
  const service = garage + sign * (half / 2 - 0.53)
  const garagePaint = dark ? 0x30282a : pink ? 0xdbbcb6 : left ? 0xd5d5d3 : 0xa9957e
  overhead(panel(w, 0, w.len, -setback), garageX, 2.32, garagePaint, dark || !left ? iron : trim, 3, left && !pink)
  door(w, service, w.b.at(...point(w, service, 0)), 0.74, dark ? 0x534c48 : 0xd5d1c6, trim)
  w.ledge(trim, garage, floor + 0.22, half - 0.08, 0.14, 0.25, 0.12)
  for (const dx of [-1.15, 0, 1.15]) {
    const width = dx === 0 ? 1.36 : 0.72
    light(w, garage + dx, floor + 0.67, width, 2.1, 1, trim, 0.67)
    for (const s of [-1, 0, 1]) w.ledge(trim, garage + dx + width * 0.2 * s, floor + 2.4, 0.028, 0.59, 0.034, 0.109)
    if (!left && !dark && dx === 0) {
      for (const s of [-1, 1]) for (const c of [-0.31, 0.31])
        w.b.rod(iron, w.pt(garage + c - s * 0.3, floor + 2.13, 0.12), w.pt(garage + c + s * 0.3, floor + 2.7, 0.12), 0.032)
    }
    if (pink) bars(w, garage + dx, floor + 0.71, width - 0.05, 2.04, trim)
  }
  w.ledge(0x9a9083, stair, over + 0.063, 2.56, 0.13, depth, -depth / 2)
  for (const u of [l - 0.18, r + 0.18]) {
    w.ledge(trim, u, floor + 1.79, 0.3, 3.22, 0.35, 0.13)
    for (const y of [floor + 0.25, over - 0.37]) w.ledge(trim, u, y, 0.49, 0.19, 0.44, 0.17)
  }
  for (let i = -3; i <= 3; i++) w.ledge(trim, stair + 0.43 * i, over - 0.1, 0.12, 0.2, 0.87, 0.42)
  const count = !left && !dark ? 3 : 2
  for (let j = 0; j < count; j++) {
    const u = ((j + 0.5) * porch.len) / count
    if (pink) {
      porch.face('flat', timber, u - 0.6, floor, 1.2, 2.4, 0.06)
      for (const y of [floor + 0.17, floor + 1.16]) porch.face('flat', 0x674437, u - 0.49, y, 0.98, 0.89, 0.081)
    } else door(porch, u, floor, count === 3 ? 0.77 : 1.09, timber, trim)
  }
  if (!left && !dark) w.b.solid('ball', 0xffe5af, ...w.pt(stair, over - 0.56, -0.88), 0.29, 0.34, 0.29)
}
