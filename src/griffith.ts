import { Batch, Wall, type Building, type Point } from './geometry'
import { recordProfile } from './surveyLevels'
import { trace } from './parkWater'
import { urbanTrees } from './trees'
import { top } from './waterfrontGeometry'

export type Griffith = {
  lots: { id: string; p: Point[]; top: number; panels?: Point[]; upper?: Point[] }[]
  site: Point[]
  pads: Point[][]
  courts: Point[][]
}

// Approximate access paving and canopy groups on the cleared parcel.
// The pale foundation strips are flush with the ground and walkable.
const lanes: Point[][] = [
  [
    [736.5, 8165.9],
    [755.5, 8176.2],
    [779.7, 8194.4],
    [791.8, 8212.5],
    [786.6, 8229.0],
    [714.0, 8296.4],
    [665.6, 8317.1],
    [612.9, 8319.7],
    [555.0, 8366.4],
  ],
  [
    [538.5, 8171.0],
    [552.4, 8175.4],
    [612.9, 8236.7],
    [628.4, 8248.0],
    [651.8, 8254.0],
    [670.8, 8244.5],
    [733.0, 8178.8],
    [735.6, 8165.9],
    [696.7, 8120.9],
    [644.8, 8070.8],
    [631.0, 8071.7],
    [557.5, 8147.7],
  ],
  [
    [493.6, 8194.4],
    [538.5, 8171.0],
  ],
  [
    [538.5, 8171.0],
    [614.6, 8248.0],
    [613.7, 8275.6],
    [613.7, 8319.7],
  ],
]
const gardenTrees: Point[] = [
  [840, 8245],
  [845, 8260],
  [865, 8280],
  [790, 8305],
  [800, 8320],
  [715, 8380],
  [720, 8390],
  [740, 8405],
]

export function griffithGround(g: CanvasRenderingContext2D, plan: Griffith) {
  g.save()
  g.clip(trace(plan.site))
  g.fillStyle = '#9d9178'
  g.fill(trace(plan.site))
  for (const path of lanes) {
    g.strokeStyle = '#b5aa99'
    g.lineWidth = 10
    g.stroke(trace(path))
    g.strokeStyle = '#857f79'
    g.lineWidth = 7.2
    g.stroke(trace(path))
  }
  g.lineWidth = 0.38
  g.strokeStyle = '#a79a84'
  g.fillStyle = '#c9c2b3'
  for (const pad of plan.pads) {
    const path = trace(pad)
    g.fill(path)
    g.stroke(path)
  }
  g.restore()
  g.save()
  g.fillStyle = '#c9bdac'
  for (const c of plan.courts) g.fill(trace(c))
  g.fillStyle = '#849059'
  for (const [x, z] of gardenTrees) {
    g.beginPath()
    g.ellipse(x, z, 5, 3, Math.PI / 4, 0, 2 * Math.PI)
    g.fill()
  }
  g.restore()
}

const white = 0xeee8d9
const trim = 0x485157
const charcoal = 0x383c40

function wing(
  b: Batch,
  p: Point[],
  base: number,
  cap: number,
  stories: number,
  podium: boolean,
  upper = false,
) {
  top(b, p, cap, 0xd5d1c9)
  const floor = podium ? cap - 4 * 3.12 : upper ? base : 5.85
  const rise = (cap - floor) / stories
  for (let i = 0; i < p.length; i++) {
    const wall = new Wall(b, ...p[i], ...p[(i + 1) % p.length])
    const n = Math.max(1, Math.round(wall.len / 3.45))
    const span = wall.len / n
    wall.face('flat', 0x8e8376, 0, base, wall.len, cap - base)
    wall.ledge(white, wall.len / 2, cap + 0.11, wall.len, 0.25, 0.24)
    if (podium) wall.ledge(0xb9b4aa, wall.len / 2, floor - 0.13, wall.len, 0.28, 0.45, 0.12)
    for (let j = 0; j < n; j++) {
      const u = span * j
      const mid = u + span / 2
      const [x, , z] = wall.pt(mid, 0)
      const grade = b.at(x, z)
      const panel = (Math.floor(j / 2) + i) % 5
      const color = [white, 0x797b75, 0xcc9135, white, 0x806049][panel]
      wall.face('flat', color, u, floor, span, cap - floor, 0.055)
      if (span < 1.75) continue
      if (podium) {
        // At-grade homes and glazed lobbies line the edge of the podium.
        const entry = n > 1 && (j === Math.floor(n / 2) || j % 6 === 2)
        const vent = !entry && n > 4 && (j + i) % 7 === 0
        const w = span * (entry ? 0.74 : 0.7)
        const sill = grade + (entry ? 0.06 : vent ? 1.03 : 0.85)
        const h = Math.min(floor - 0.6 - sill, entry ? 3 : vent ? 1.48 : 2.24)
        const left = mid - w / 2
        wall.face('flat', entry ? 0x665442 : 0xbcb3a2, u, grade - 0.25, span, floor - grade - 0.45, 0.045)
        wall.face('flat', charcoal, left - 0.12, sill - 0.11, w + 0.24, h + 0.21, 0.06)
        if (vent) {
          for (let r = 0; r < 6; r++) wall.face('flat', 0x686863, left, sill + 0.22 * r, w, 0.08, 0.085)
        } else {
          wall.face('flat', entry ? 0x34525e : 0x526975, left, sill, w, h, 0.084)
          wall.ledge(trim, mid, sill + h / 2, 0.085, h, 0.11, 0.12)
          wall.ledge(trim, mid, sill + h - 0.52, w, 0.08, 0.11, 0.13)
          if (entry) {
            wall.ledge(0xc6a366, mid, sill + h + 0.14, span + 0.4, 0.17, 1.54, 0.74)
            for (const side of [-1, 1])
              wall.ledge(white, mid + side * 0.15, sill + 1.08, 0.032, 0.43, 0.065, 0.17)
          } else wall.ledge(white, mid, sill - 0.095, w + 0.31, 0.15, 0.36, 0.18)
        }
      }
      for (let k = 0; k < stories; k++) {
        const door = !podium && !upper && !k && (j % 3 === 1 || stories === 1)
        const y = door ? grade + 0.02 : floor + rise * k + 0.68
        const h = door ? 2.42 : Math.min(1.9, rise - 0.98)
        const w = Math.min(door ? 1.55 : 2.25, span * 0.68)
        const left = mid - w / 2
        wall.face('flat', charcoal, left - 0.1, y - 0.1, w + 0.2, h + 0.2, 0.081)
        wall.face('flat', door ? 0x415661 : 0x708894, left, y, w, h, 0.105)
        wall.face('flat', trim, mid + 0.1, y, 0.064, h, 0.124)
        wall.face('flat', trim, left, y + 0.52, w, 0.066, 0.124)
        if (door) wall.ledge(trim, mid, y + h + 0.15, w + 0.6, 0.13, 1.13, 0.53)
        else wall.ledge(white, mid, y - 0.07, w + 0.22, 0.11, 0.26, 0.18)
      }
    }
  }
}

export function griffith(b: Batch, lots: Building[], plan: Griffith) {
  for (const { p, id, top: cap, panels, upper } of plan.lots) {
    const base = Math.min(...p.map(([x, z]) => b.at(x, z))) - 0.7
    const stories = panels ? 4 : cap < 10 ? 1 : 3
    const lot = { id: 'central-griffith-' + id, p, base, top: (upper ? 19.5 : cap) + 0.24 }
    if (upper) recordProfile(lot, [{ p, base, top: cap + 0.24 }, { p: upper, base: cap, top: lot.top }])
    lots.push(lot)
    wing(b, p, base, cap, stories, !!panels)
    if (upper) wing(b, upper, cap, 19.5, 1, false, true)
    for (const [x, z] of panels ?? []) {
      b.box(0x8b918f, x, cap + 0.17, z, 9.54, 0.18, 3.92, -Math.PI / 4)
      for (let j = -2; j <= 2; j++) {
        const d = j * 1.89 * Math.SQRT1_2
        b.box(0x354961, x + d, cap + 0.29, z + d, 1.81, 0.1, 3.79, -Math.PI / 4)
      }
    }
  }
  urbanTrees(b, gardenTrees, 0.73)
  urbanTrees(
    b,
    [
      [605.1, 8046.6],
      [626.7, 8026.7],
      [488.4, 8159.8],
      [494.5, 8186.6],
      [478.9, 8216.0],
      [486.7, 8234.1],
      [531.6, 8297.2],
      [587.8, 8254.9],
      [562.7, 8234.1],
      [591.3, 8159.8],
      [625.0, 8161.5],
      [671.6, 8083.8],
      [703.6, 8110.5],
      [720.9, 8083.8],
      [734.7, 8107.1],
      [761.5, 8139.1],
    ],
    1.22,
  )
}
