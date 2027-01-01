import { type Batch, type Building, type Point, type V, roof, Wall } from './geometry'

// Lakeshore Plaza, between Sloat Boulevard and Ocean Avenue. Wall colours,
// blank and glazed sides and the two pad roofs follow the 2024 to 2026
// street panoramas listed in docs/city-blocks.md. The ground falls 8 m from
// Sloat to Ocean and the source gives one roof level a footprint, so the
// levels below are estimates read from those panoramas. Shop names and sign
// lettering are left out.
const stucco = 0xdedcd5
const coping = 0xe7e5de
const slate = 0x636a72
const podium = 0x6c737b
const glass = 0x2c393f
const frame = 0xc7cac8
const awning = 0x65726b
const roofing = 0xc2c1ba
const blue = 0x878c94

type Plan = { size: number; x: number; top: number }
const plans: Record<string, Plan> = {
  '0000100': { size: 64, x: -8154.21, top: 41.6 }, // both arms
  '0000203': { size: 56, x: -7991.52, top: 41.2 },
  '0008506': { size: 18, x: -8047.91, top: 41.94 },
  '0010487': { size: 19, x: -8105.85, top: 42.4 },
  '0010017': { size: 18, x: -7974.62, top: 40.3 },
}
// The end of the main building on Sloat stands two storeys above the street.
const sloatEnd = 44.6
export const plazaTop = (id: string) => (id === '0000100' ? sloatEnd : plans[id].top)

const ground = (w: Wall, u: number) => {
  const [x, , z] = w.pt(u, 0, 0.3)
  return w.b.at(x, z)
}
const walls = (b: Batch, p: Point[]) =>
  p.map((a, i) => new Wall(b, ...a, ...p[(i + 1) % p.length])).map((w, i) => [w, i] as const).filter(([w]) => w.len >= 0.08)

// One colour a metre of wall, so a long wall can change colour where the paint does.
function paint(w: Wall, floor: number, top: number, tone: (x: number, z: number) => number) {
  const n = Math.max(1, Math.round(w.len))
  const at = (k: number) => tone(w.x + (w.dx * w.len * (k + 0.5)) / n, w.z + (w.dz * w.len * (k + 0.5)) / n)
  let start = 0
  let last = at(0)
  for (let k = 1; k <= n; k++) {
    const next = k < n ? at(k) : -1
    if (next === last) continue
    const u = (w.len * k) / n
    w.face('flat', last, start, floor, u - start, top - floor)
    start = u
    last = next
  }
}

function shell(b: Batch, p: Point[], top: number, tone: (x: number, z: number) => number, edge = coping) {
  for (const [w] of walls(b, p)) {
    const floor = Math.min(ground(w, 0), ground(w, w.len)) - 1
    paint(w, floor, top, tone)
    w.ledge(edge, w.len / 2, top, w.len + 0.1, 0.28, 0.32)
  }
}

// Shop windows in bays of about six metres, each set on its own ground.
function shops(w: Wall, from: number, to: number, cover: number, lip: number, pane = glass, bar = frame) {
  const n = Math.max(1, Math.round((to - from) / 6.2))
  const span = (to - from) / n
  for (let i = 0; i < n; i++) {
    const u = from + span * (i + 0.5)
    const y = ground(w, u)
    const left = u - span / 2 + 0.3
    const width = span - 0.6
    w.face('flat', pane, left, y + 0.3, width, 2.75, 0.05)
    const panes = Math.max(2, Math.round(width / 1.5))
    for (let j = 1; j < panes; j++) w.face('flat', bar, left + (width * j) / panes - 0.03, y + 0.3, 0.06, 2.75, 0.07)
    w.face('flat', bar, left, y + 2.25, width, 0.06, 0.07)
    if (lip) w.ledge(cover, u, y + 3.45, span, 0.5, lip, lip / 2)
  }
}

// One shop window under a sloped fabric awning.
function shade(w: Wall, from: number, to: number) {
  const y = ground(w, (from + to) / 2)
  w.face('flat', glass, from, y + 0.35, to - from, 2.15, 0.05)
  w.face('flat', frame, (from + to) / 2 - 0.03, y + 0.35, 0.06, 2.15, 0.07)
  w.b.quad('flat', awning, w.pt(from - 0.2, y + 2.55, 0.9), w.pt(to + 0.2, y + 2.55, 0.9), w.pt(to + 0.2, y + 3.3, 0.05), w.pt(from - 0.2, y + 3.3, 0.05))
  w.face('flat', awning, from - 0.2, y + 2.33, to - from + 0.4, 0.22, 0.9)
}

function light(w: Wall, u: number, y: number, size = 0.9) {
  w.face('flat', frame, u - size / 2 - 0.06, y - 0.06, size + 0.12, size + 0.12, 0.03)
  w.face('flat', glass, u - size / 2, y, size, size, 0.05)
}

// A hip over four corners given in footprint order.
function hip(b: Batch, q: Point[], y: number, rise: number, color: number) {
  const long = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) >= Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1])
  const c = long ? q : [q[1], q[2], q[3], q[0]]
  const mid = (a: Point, d: Point): Point => [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2]
  const start = mid(c[3], c[0])
  const end = mid(c[1], c[2])
  const length = Math.hypot(end[0] - start[0], end[1] - start[1])
  const inset = Math.min(Math.hypot(c[2][0] - c[1][0], c[2][1] - c[1][1]) / 2, length / 2 - 0.05) / length
  const eave = c.map(([x, z]): V => [x, y, z])
  const ridge = [inset, 1 - inset].map((t): V => [start[0] + (end[0] - start[0]) * t, y + rise, start[1] + (end[1] - start[1]) * t])
  b.quad('flat', color, eave[0], eave[1], ridge[1], ridge[0])
  b.triangle('flat', color, eave[1], eave[2], ridge[1])
  b.quad('flat', color, eave[2], eave[3], ridge[0], ridge[1])
  b.triangle('flat', color, eave[3], eave[0], ridge[0])
}

function mainBuilding(b: Batch, p: Point[], top: number) {
  // Dark grey from the supermarket's south-west corner round to the loading dock on Ocean.
  const tone = (x: number, z: number) => (z > 5350 && (x < -8172 || (z > 5400 && x < -8137)) ? slate : stucco)
  shell(b, p, top, tone)
  roof(b, p, top, roofing)
  // The west half of the Sloat end stands two storeys above the street. The
  // shop east of it keeps the height of the arms, one storey on Sloat.
  const block: Point[] = [[p[63][0], p[22][1]], p[63], ...p.slice(0, 23)]
  for (const [w] of walls(b, block)) {
    w.face('flat', stucco, 0, top, w.len, sloatEnd - top)
    w.ledge(coping, w.len / 2, sloatEnd, w.len + 0.1, 0.28, 0.32)
  }
  roof(b, block, sloatEnd, roofing)
  for (const [w, i] of walls(b, p)) {
    if (w.len < 3) continue
    const nx = -w.dz
    const nz = w.dx
    const [x, , z] = w.pt(w.len / 2, 0)
    if (i === 62) shops(w, 0.4, w.len - 0.4, coping, 0.6)
    else if (i === 0 || i === 4 || i === 7 || i === 10 || i === 14) {
      shade(w, 0.6, w.len - 0.6)
      if (nz < -0.5) light(w, w.len / 2, ground(w, w.len / 2) + 5)
    } else if ((nx > 0.5 && z > 5262 && z < 5392 && x > -8160 && x < -8139) || (nz < -0.5 && z > 5365 && x > -8160)) {
      // Shop fronts face the car park under a white canopy.
      shops(w, 0.3, w.len - 0.3, coping, 1.5)
    } else if (nx < -0.5 && z > 5262) {
      // Clearfield Drive: a grey lower storey with a railed walk above it
      // from about 5290 to 5350, scored dark grey south of that.
      const n = Math.round(w.len / 8)
      for (let k = 0; k < n; k++) {
        const u = (w.len * (k + 0.5)) / n
        const at = w.z + w.dz * u
        const y = ground(w, u)
        if (at > 5290 && at < 5350) {
          w.ledge(podium, u, y + 1.45, w.len / n, 3.9, 0.3, 0.15)
          w.ledge(0x3f4346, u, y + 4.4, w.len / n, 0.07, 0.07, 0.26)
          if (k % 2) light(w, u, y + 5.1, 1)
        } else if (at > 5350) {
          for (let line = 1; line < 4; line++) w.face('flat', 0x565c63, u - w.len / n / 2, top - 1.7 * line, w.len / n, 0.05, 0.02)
        }
      }
    } else if (nz > 0.5 && w.len > 100) {
      // Ocean Avenue: the dock opening where the grey ends, and a rail along the white wall.
      const dock = (-8150 - w.x) / w.dx
      const end = (-8137 - w.x) / w.dx
      w.face('flat', 0x1e2124, dock, ground(w, dock) + 0.2, end - dock, 3, 0.05)
      w.ledge(0x8a8d8e, (end + w.len) / 2 + 1, ground(w, end + 8) + 4.3, w.len - end - 4, 0.08, 0.08, 0.12)
      for (let line = 1; line < 4; line++) w.face('flat', 0x565c63, 0, top - 1.7 * line, end, 0.05, 0.02)
    }
  }
}

function eastBuilding(b: Batch, p: Point[], top: number) {
  shell(b, p, top, () => blue, 0x9ba0a7)
  roof(b, p, top, roofing)
  for (const [w] of walls(b, p)) {
    if (w.len < 3) continue
    const [x, , z] = w.pt(w.len / 2, 0)
    // Shop fronts face Sloat and the car park. The Everglade and Ocean sides are not seen.
    if ((w.dx < -0.5 && z < 5292) || (-w.dz < -0.5 && x < -8028 && z < 5390)) shops(w, 0.3, w.len - 0.3, 0x5f646c, 1.2)
  }
}

// East of the entrance drive: charcoal walls under a brown hipped roof.
function darkPad(b: Batch, p: Point[], top: number) {
  shell(b, p, top, () => 0x3a3c40, 0x47494d)
  roof(b, p, top, 0x4a4c50)
  const corner: Point = [p[2][0] + p[14][0] - p[1][0], p[2][1] + p[14][1] - p[1][1]]
  hip(b, [p[1], p[2], corner, p[14]], top + 0.16, 2.3, 0x6a4e3e)
  const w = new Wall(b, ...p[1], ...p[2])
  shops(w, 0.5, w.len - 0.5, 0, 0, 0x1b2328, 0x9da2a4)
}

// West of the entrance drive: the bank under a blue pyramid. Its walls read
// tan in the sunlit 2025 panorama and grey in the shaded 2026 ones.
function bank(b: Batch, p: Point[], top: number) {
  shell(b, p, top, () => 0x8a8680, 0x9a968f)
  roof(b, p, top, roofing)
  const door = new Wall(b, ...p[1], ...p[2])
  const y = ground(door, door.len / 2)
  door.ledge(0xe4e2dc, door.len / 2, y + 1.85, 4.4, 3.7, 0.5, 0.25)
  door.face('flat', 0x33292a, door.len / 2 - 1, y + 0.1, 2, 2.6, 0.52)
  const north = new Wall(b, ...p[3], ...p[4])
  for (const u of [4, 8.4, 12.8]) light(north, u, ground(north, u) + 3.4, 1.2)
  const c: Point = [-8109, 5273.2]
  const half = 5
  const base = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([along, out]): V => [
    c[0] + half * (along * north.dx - out * north.dz), top + 0.14, c[1] + half * (along * north.dz + out * north.dx),
  ])
  for (let k = 0; k < 4; k++) b.triangle('flat', 0x5b86b8, base[k], base[(k + 1) % 4], [c[0], top + 4.7, c[1]])
}

// The pad on the Everglade corner: grey, with shop windows to Sloat.
function cornerPad(b: Batch, p: Point[], top: number) {
  shell(b, p, top, () => 0x6d7278, 0x7d8288)
  roof(b, p, top, roofing)
  const north = new Wall(b, ...p[0], ...p[1])
  shops(north, 0.8, north.len - 0.8, 0x5c6066, 0.5)
  const west = new Wall(b, ...p[1], ...p[2])
  for (const u of [2.6, 5.8, 9]) light(west, u, top - 1.5, 0.8)
}

export function lakeshorePlaza(b: Batch, lot: Building) {
  const plan = plans[lot.id]
  if (!plan || lot.p.length !== plan.size || lot.p[0][0] !== plan.x) return false
  if (lot.id === '0000100') mainBuilding(b, lot.p, plan.top)
  else if (lot.id === '0000203') eastBuilding(b, lot.p, plan.top)
  else if (lot.id === '0008506') darkPad(b, lot.p, plan.top)
  else if (lot.id === '0010487') bank(b, lot.p, plan.top)
  else cornerPad(b, lot.p, plan.top)
  return true
}
