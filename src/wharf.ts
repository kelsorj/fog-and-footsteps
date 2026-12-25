import { Batch, Wall, white, contains, type Building, type V, type Elevation, type Point } from './geometry'
import { lettering, rim, sign, top } from './waterfrontGeometry'
import type { Walker } from './physics'

type Piers = { hyde: Point[]; scoma: Point[]; fish: Point[]; landing: Point[] }
export type Harbor = {
  piers: Piers
  water: Point[][]
  docks: Point[][]
  breakwater: Point[]
  sub: [Point, Point]
  sheds: Record<'shedA' | 'shedB' | 'shedD' | 'restaurant', Point[]>
}
const height = 3.52

// The five-metre height grid loses the narrow neck of Pier 47. Use the
// actual deck outlines for landings and collision over the tidal water.
export function pierHeight(piers: Piers, x: number, z: number) {
  if (z < -2290 || z > -1937 || x < -876 || x > -240) return
  if (x < -700) return contains(piers.hyde, x, z) ? height : undefined
  if (contains(piers.fish, x, z) || contains(piers.scoma, x, z) || contains(piers.landing, x, z))
    return height
}

export function gradeWharf(t: Elevation, harbor: Harbor) {
  const { piers } = harbor
  const [west, north, cols, , step] = t.info
  for (let z = -2290; z <= -1875; z += step)
    for (let x = -880; x <= -240; x += step) {
      const i = (x - west) / step + ((z - north) / step) * cols
      // Keep water under the pile-supported spans. Raising these samples to
      // deck level produces a sawtooth sand bar several metres past the edge.
      const offshore =
        z < -2020 ||
        (x > -690 && z < -1995) ||
        (x > -660 && x < -452 && z < -1940) ||
        (x >= -460 && z < -1985)
      if (offshore || harbor.water.some((p) => contains(p, x, z))) t.values[i] = -1.8
      else if (pierHeight(piers, x, z)) t.values[i] = height - 0.13
      if (x >= -360 && x <= -280 && z >= -1985 && z <= -1960 && t.values[i] > 0) t.values[i] = height - 0.08
      // Blend the last land sample to the deck on each side of the harbor.
      if (x >= -470 && x <= -465 && z >= -1940 && z <= -1930) t.values[i] = height - 0.06
      if (x >= -745 && x <= -730 && z >= -2010 && z <= -1980) t.values[i] = height - 0.08
    }
}

// Only the upper faces go into the walkable triangle mesh. The caps,
// fenders and pilings are drawn separately.
export function wharfDeck(b: Batch, p: Point[], timber: boolean) {
  top(b, p, height, timber ? 0x977458 : 0x89817a)
  rim(b, p, height - 0.68, height, 0x544039, 'matte')
  p.forEach((a, i) => {
    const w = new Wall(b, ...a, ...p[(i + 1) % p.length])
    const n = Math.ceil(w.len / 5.2)
    if (w.len < 0.3) return
    w.ledge(0x584538, w.len / 2, height - 0.16, w.len, 0.28, 0.26, 0.1)
    for (let j = 0; j < n; j++) {
      const u = (w.len * j) / n
      const [x, , z] = w.pt(u, 0, -0.2)
      b.post(0x4c3c32, x, -1, z, height + 0.81, 0.44)
      if (w.len < 7 || (!timber && z > -1944)) continue
      b.post(0x624735, x, height - 0.22, z, 0.78, 0.38)
      b.post(0xe4ded0, x, height + 0.55, z, 0.1, 0.39)
    }
    if (timber && w.len > 12) {
      for (let u = 0; u < w.len; u += 2.3) b.post(0x394742, ...w.pt(u, height, -0.2), 1.05, 0.09)
      for (const dy of [0.52, 1.06]) w.ledge(0x404543, w.len / 2, height + dy, w.len, 0.077, 0.07, -0.2)
    }
  })
}

// The museum ships are away during the pier rebuild. Keep the entrance
// recognizable and separate the public approach from the work area.
export function pierGate(b: Batch, player: Walker) {
  const y = b.at(-734.6, -1894)
  for (const x of [-738.35, -734.6, -730.85]) {
    b.post(0x3d4943, x, y - 0.25, -1894, 2.6, 0.15)
    b.box(0x3d4943, x, y + 2.37, -1894, 0.25, 0.15, 0.25)
  }
  for (let j = 0; j < 39; j++) b.box(0x576058, -738.4 + j * 0.2, y + 1, -1894, 0.038, 2, 0.038)
  for (const dy of [0.26, 1.93]) b.box(0x343f3a, -734.6, y + dy, -1894, 7.7, 0.07, 0.08)
  player.box(-734.6, y + 1, -1894, 7.7, 2, 0.14)
  const title = lettering(b, 'hyde-pier', 'HYDE STREET PIER', '#fff6e6', '#384e45')
  sign(b, title, [-738.26, -1893.9], [-734.75, -1893.9], y + 1.21, 0.5)
  const notice = lettering(b, 'hyde-work', 'PIER CLOSED', '#fff9ec', '#953717')
  sign(b, notice, [-734.43, -1893.9], [-730.94, -1893.9], y + 1.21, 0.5)
}

// A full-height gap in the ground plan alone loses the upper floor of
// 3501 California Street. Span the two wings above the public passage.
export function locustPassage(b: Batch, player: Walker) {
  const stone = 0xe1cfb1
  b.box(stone, -3799.15, 86.62, 33.3, 3.65, 4.66, 26.46)
  b.box(0x857967, -3799.15, 89.02, 33.3, 3.7, 0.14, 26.58)
  player.box(-3799.15, 86.62, 33.3, 3.65, 4.66, 26.46)
  for (const z of [20, 46.6]) {
    for (const x of [-3800.86, -3797.44]) {
      b.box(stone, x, 82.53, z, 0.38, 3.9, 0.46)
      b.box(0x827565, x, 81.17, z, 0.44, 0.54, 0.5)
      b.box(0xf2e8d1, x, 84.19, z, 0.55, 0.35, 0.52)
    }
    b.box(0xf5e9cd, -3799.15, 84.47, z, 4.1, 0.34, 0.5)
    b.box(0x4c6975, -3799.15, 86.65, z, 2.45, 2.22, 0.25)
    for (const x of [-3799.6, -3798.7]) b.box(stone, x, 86.65, z, 0.09, 2.26, 0.3)
    b.box(0xf7ebd3, -3799.15, 85.5, z, 2.72, 0.15, 0.46)
  }
  for (let z = 22; z <= 45; z += 4.4) {
    b.box(0x746a5f, -3799.15, 84.24, z, 3.45, 0.18, 0.21)
    b.box(0xffebbb, -3799.15, 84.1, z, 0.64, 0.13, 0.31, 0, 'unlit')
  }
}

// Keep the apron open on the former Shed C site. The plans run clockwise,
// so positive offsets face the quay and negative offsets run into the roof.
export function pierSheds(b: Batch, lots: Building[], sheds: Harbor['sheds']) {
  const cream = 0xeadcc4,
    steel = 0x43585c
  for (const [key, p] of Object.entries(sheds)) {
    const restaurant = key === 'restaurant'
    const y = height + (restaurant ? 4.95 : 9.6)
    lots.push({ id: 'central-wharf-' + key, p, base: height - 0.15, top: y })
    rim(b, p, height - 0.18, y, restaurant ? 0xe7dccc : 0xc9b696)
    top(b, p, y, restaurant ? 0x70645d : 0x958c7d)
    const label = lettering(
      b,
      'wharf-' + key,
      restaurant ? 'SCOMA’S' : 'PIER 45    ' + key.slice(-1),
      '#fff6e3',
      restaurant ? '#873324' : '#254954',
    )
    p.forEach((a, i) => {
      const w = new Wall(b, ...a, ...p[(i + 1) % p.length])
      w.ledge(cream, w.len / 2, y, w.len, 0.38, 0.32)
      if (w.len < 3) return
      const n = Math.max(1, Math.round(w.len / (restaurant ? 2.55 : 8.1)))
      const bay = w.len / n
      for (let j = 0; j < n; j++) {
        const u = (j + 0.5) * bay
        if (restaurant) {
          w.face('flat', 0x28454d, u - bay * 0.44, height + 0.86, bay * 0.88, 2.35, 0.035)
          w.ledge(cream, u, height + 2.59, bay, 0.11, 0.11, 0.09)
          w.ledge(0x922c1f, u, height + 3.35, bay, 0.21, 0.83, 0.35)
          w.ledge(0xe9ddce, u, height + 3.36, 0.26, 0.22, 0.84, 0.36)
        } else {
          w.ledge(cream, u - bay / 2, height + 4.75, 0.48, 9.5, 0.54)
          const loading = j % 3 !== 1
          w.face(
            'flat',
            loading ? 0x687471 : steel,
            u - bay * 0.37,
            height + (loading ? 0 : 1.51),
            bay * 0.74,
            loading ? 4.64 : 2.25,
            0.05,
          )
          w.ledge(cream, u, height + 4.86, bay, 0.28, 0.46)
          w.face('flat', steel, u - bay * 0.43, height + 5.97, bay * 0.86, 1.79, 0.06)
          for (const t of [-0.21, 0, 0.21]) w.ledge(cream, u + bay * t, height + 6.86, 0.11, 1.82, 0.1, 0.09)
        }
      }
      if (restaurant && w.len > 14) w.face(label, white, w.len / 2 - 4, y - 1.32, 8, 1.04, 0.11)
      if (!restaurant && w.dx > 0 && w.len > 44 && a[1] > -2010)
        w.face(label, white, w.len / 2 - 7, y - 2.1, 14, 1.83, 0.34)
      if (restaurant || w.len < 130 || w.dz < 0) return
      for (let u = 11; u < w.len; u += 19) {
        const [x, , z] = w.pt(u, y, -18)
        if (!contains(p, x, z)) continue
        w.ledge(steel, u, y + 0.62, 7, 1.24, 23, -18)
        w.ledge(0xcec8bb, u, y + 1.31, 7.48, 0.27, 23.6, -18)
        for (const side of [-1, 1]) w.ledge(0xb2c3c3, u + side * 3.52, y + 0.63, 0.1, 0.73, 22, -18)
      }
    })
  }
}

// Stations along a hull, from stern to bow. All offsets are in metres.
function hull(w: Wall, sections: V[], color: number, deck: number) {
  for (let j = 1; j < sections.length; j++) {
    const [a, aw, ay] = sections[j - 1],
      [c, cw, cy] = sections[j]
    w.b.quad('flat', deck, w.pt(a, ay, -aw), w.pt(c, cy, -cw), w.pt(c, cy, cw), w.pt(a, ay, aw))
    for (const side of [-1, 1]) {
      w.b.quad(
        'flat',
        color,
        w.pt(a, -0.48, aw * side * 0.78),
        w.pt(c, -0.48, cw * side * 0.78),
        w.pt(c, cy, cw * side),
        w.pt(a, ay, aw * side),
      )
    }
  }
}

function trawler(b: Batch, p: V, q: V, i: number) {
  const w = new Wall(b, p[0], p[2], q[0], q[2])
  const c = [0x953b2b, 0x2f5558, 0xe4e1cc, 0x305575][i % 4],
    trim = 0xfaf2de
  hull(
    w,
    [
      [0, 0, 0.96],
      [0.4, 1.61, 0.96],
      [7, 1.72, 1.09],
      [9, 1.33, 1.31],
      [11, 0, 1.67],
    ],
    c,
    0xb89b7a,
  )
  w.ledge(trim, 6.75, 1.65, 3.6, 1.1, 2.75)
  w.ledge(0x273e43, 6.75, 2.61, 3.44, 0.84, 2.6)
  w.ledge(trim, 6.75, 3.16, 3.86, 0.26, 2.97)
  for (const side of [-1, 1]) {
    for (const u of [5, 6.8, 8.43]) w.ledge(trim, u, 2.58, 0.12, 0.86, 0.15, side * 1.3)
    b.rod(trim, w.pt(4.5, 6.2), w.pt(1.25, 1.11, side * 1.28), 0.049)
  }
  b.post(trim, ...w.pt(4.5, 1.04), 5.56, 0.12)
  w.ledge(trim, 4.5, 5.63, 0.12, 0.13, 3)
  w.ledge(c, 2.28, 1.36, 1.82, 0.63, 2.1)
}

function pampanito(b: Batch, [a, q]: Harbor['sub']) {
  const w = new Wall(b, ...a, ...q)
  const steel = 0x535e62
  hull(
    w,
    [
      [0, 0, 1.06],
      [6, 1.8, 1.5],
      [16, 3.39, 2.32],
      [30, 4.09, 2.56],
      [68, 4.1, 2.56],
      [83, 3.02, 2.65],
      [91, 1.8, 3.1],
      [w.len, 0, 3.32],
    ],
    steel,
    0x343d40,
  )
  w.ledge(0x262d2f, 49, 2.62, 62, 0.24, 5.2)
  w.ledge(steel, 49, 4.21, 12.8, 3.13, 3.38)
  w.ledge(0x212c30, 49, 5.84, 15.6, 0.28, 3.84)
  w.ledge(steel, 50.4, 6.83, 6.4, 1.8, 2.88)
  const number = lettering(b, 'pampanito', '383', '#f7f4e9')
  w.face(number, white, 46.4, 3.35, 5.2, 1.89, -1.71)
  for (const u of [43, 55, 71, 25]) {
    const y = u === 43 || u === 55 ? 5.98 : 2.74
    b.post(steel, ...w.pt(u, y), 0.96, 1.2)
    b.rod(0x333d40, w.pt(u, y + 0.89), w.pt(u + (u < 50 ? -3 : 3), y + 1.63), 0.22)
  }
  for (const u of [48, 49.7, 51.2]) {
    b.post(steel, ...w.pt(u, 7.62), u === 48 ? 5.7 : 4.22, 0.24)
    w.ledge(steel, u, u === 48 ? 13.26 : 11.84, 0.24, 0.16, u === 48 ? 3 : 1)
  }
  for (const side of [-1, 1]) {
    for (let u = 18; u <= 80; u += 3.1) b.post(steel, ...w.pt(u, 2.72, side * 2.46), 0.97, 0.063)
    w.ledge(steel, 49, 3.65, 62, 0.05, 0.05, side * 2.46)
  }
}

export function fishingHarbor(b: Batch, harbor: Harbor, fixed: Batch = b) {
  for (const p of [harbor.breakwater, ...harbor.docks]) {
    const stone = p === harbor.breakwater
    for (let i = 1; i < p.length; i++) {
      const w = new Wall(stone ? fixed : b, ...p[i - 1], ...p[i])
      w.ledge(
        stone ? 0x796f60 : 0x937a62,
        w.len / 2,
        stone ? 0.54 : 0.4,
        w.len + 0.21,
        stone ? 2.2 : 1.09,
        stone ? 4.1 : 1.68,
      )
      const n = Math.ceil(w.len / 8)
      for (let j = 0; j < n; j++) {
        fixed.post(
          stone ? 0xb6b0a2 : 0x50483e,
          ...w.pt((j * w.len) / n, -0.65, 0.61),
          stone ? 2.56 : 4.1,
          stone ? 1.86 : 0.31,
        )
      }
      // Representative craft along the mapped fingers and the inner float.
      if (p.length !== 2) continue
      if (w.len > 12 && w.len < 16 && w.z > -2180 && w.z < -2050 && w.x > -790) {
        trawler(b, w.pt(1.8, 0, 3.28), w.pt(12.8, 0, 3.28), Math.abs(Math.round(w.x)))
      }
      if (w.len > 80 && w.z > -1920) {
        for (let j = 0; j < 5; j++) trawler(b, w.pt(11 + 14 * j, 0, -1.9), w.pt(11 + 14 * j, 0, -12.9), j)
      }
    }
  }
  pampanito(b, harbor.sub)
}
