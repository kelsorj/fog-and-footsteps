import * as R from '@dimforge/rapier3d-compat'
import type { MeshLambertMaterial } from 'three'
import { random, type Batch, type Elevation, type V } from './geometry'
import type { Walker } from './physics'
import { canvasMaterial } from './waterfrontGeometry'

// Mission Dolores Park. Distances along the 19th Street promenade start
// at the foot of the Church steps and increase toward Dolores Street.
const yaw = -Math.atan(0.083)
const dx = Math.cos(yaw)
const dz = -Math.sin(yaw)
const x0 = -2214.2
const z0 = 3280.98
const point = (u: number, v: number, y: number): V => [x0 + dx * u - dz * v, y, z0 + dz * u + dx * v]
const cap = 0xe2d5bf
const stone = 0xc6b59e
const iron = 0x39322c
const floor = 38.06
const landing = 40.39
const stair = 3.9
const curb = -5.86
// The 2023 sidewalk medians 9 m either side of the lamps are 40.20
// and 40.56 m. Taper back onto the coarser terrain beyond the railings.
function sidewalk(v: number) {
  const d = Math.abs(v)
  const h = landing + Math.sign(v) * 0.025 * Math.max(0, Math.min(10, d) - 1.81)
  return h - (v < 0 ? 0.385 : 0.158) * Math.max(0, d - 10)
}
const deck = (u: number) => Math.max(u < 15 ? floor : 38, 38.83 - 0.00485 * (u - 15.2) ** 2)

// 2023 USGS returns put the rail bed at 31.9–32.1 m, the center of
// the footbridge at 38.83 m, and the park-side landing at 38 m.
// Keep the two tracks at grade and tie the landings into the 5 m grid.
export function gradeDolores(terrain: Elevation) {
  const [west, north, width, rows, step] = terrain.info
  if (step !== 5) return
  for (const [x, level] of [
    [-2220, 40.26], [-2215, 37.98],
    [-2205, 32.38], [-2200, 31.86], [-2195, 32.06],
    [-2185, 37.86], [-2180, 37.96],
  ]) {
    const rail = x >= -2205 && x <= -2195
    for (let z = 3270; z <= 3295; z += step) {
      const i = (x - west) / step, j = (z - north) / step
      if (i < 0 || i >= width || j < 0 || j >= rows) continue
      const v = (z - z0) * dx - (x - x0) * dz
      const weight = Math.min(1, ((rail || x === -2220 ? 15 : 9) - Math.abs(v)) / (rail ? 7 : 4))
      if (weight <= 0) continue
      const k = j * width + i
      const target = level + v * (rail ? 0.058 : x < -2205 ? 0.02 : 0)
      terrain.values[k] += (target - terrain.values[k]) * weight
    }
  }
}

// A spawn over the deck belongs on the pedestrian crossing. During a
// walk below it the player's current height selects the lower surface.
export function doloresDeck(x: number, z: number, height?: number, terrain?: Elevation) {
  if (x < -2222 || x > -2179 || z < 3265 || z > 3296) return
  const v = (z - z0) * dx - (x - x0) * dz
  const u = (x - x0) * dx + (z - z0) * dz
  if (u < curb || u > 34.5) return
  if (u <= -stair && Math.abs(v) <= 15) {
    // At either taper the ground eventually rises above the paving.
    const h = sidewalk(v)
    return terrain && Math.abs(v) > 10 ? Math.max(h, terrain.at(x, z)) : h
  }
  if (Math.abs(v) > 1.82) return
  const h = u < 0 ? floor + (landing - floor) * Math.min(1, -u / stair) : deck(u)
  if (height === undefined || height >= h - 0.65) return h
}

// 29246760531674619 shows cloud forms painted on the pavement and
// the two turn signs attached to the black globe standards.
function markings() {
  const { g, material } = canvasMaterial(512, 512)
  for (const side of [-1, 1]) {
    g.save()
    g.translate(side < 0 ? 128 : 384, 128)
    g.fillStyle = '#faf9ed'
    g.fillRect(-128, -128, 256, 256)
    g.strokeStyle = g.fillStyle = '#272426'
    g.lineWidth = 5
    g.strokeRect(-120, -120, 240, 240)
    g.scale(side, 1)
    g.lineWidth = 24
    g.beginPath()
    g.moveTo(-31, 49)
    g.quadraticCurveTo(-31, -44, 35, -44)
    g.stroke()
    g.beginPath()
    g.moveTo(15, -80)
    g.lineTo(82, -44)
    g.lineTo(15, -8)
    g.fill()
    if (side < 0) {
      g.strokeStyle = '#b42d29'
      g.lineWidth = 18
      g.beginPath()
      g.arc(0, 0, 95, 0, 2 * Math.PI)
      g.stroke()
      g.beginPath()
      g.moveTo(-68, 68)
      g.lineTo(68, -68)
      g.stroke()
    } else {
      g.font = 'bold 52px Arial'
      g.textAlign = 'center'
      g.fillText('ONLY', 0, 102)
    }
    g.restore()
  }
  g.beginPath()
  g.rect(0, 256, 512, 256)
  g.clip()
  const rand = random(1917)
  g.fillStyle = '#8798a8'
  g.fillRect(0, 256, 512, 256)
  for (let i = 0; i < 31; i++) {
    const x = rand() * 512, y = 256 + rand() * 256
    g.fillStyle = i % 2 ? '#bbcad0' : '#dae0df'
    for (const a of [-1, 0, 1]) {
      g.beginPath()
      g.ellipse(x + 13 * a, y + 5 * Math.abs(a), 16, a ? 11 : 17, 0, 0, Math.PI * 2)
      g.fill()
    }
  }
  return material
}

export function doloresBridge(b: Batch, player?: Walker, owned?: MeshLambertMaterial[]) {
  const colliders: R.Collider[] = []
  const key = 'dolores-paint'
  const paint = player && owned && typeof document !== 'undefined'
  if (paint) {
    const material = markings()
    owned.push(material)
    b.materials[key] = material
  }
  const box = (c: number, u: number, v: number, y: number, l: number, h: number, w: number, solid = false) => {
    const p = point(u, v, y)
    b.box(c, ...p, l, h, w, yaw)
    if (player && solid) colliders.push(player.box(...p, l, h, w, yaw))
  }

  // Thirteen estimated risers. Use a continuous collision plane so a
  // walker can ascend this short flight without catching a toe.
  const positions: number[] = [], indices: number[] = []
  function row(u: number, h: number) {
    const i = positions.length / 3
    positions.push(...point(u, -1.81, h), ...point(u, 1.81, h))
    if (i) indices.push(i - 2, i - 1, i, i, i - 1, i + 1)
  }
  row(-stair, landing)
  row(0, floor)
  const rise = (landing - floor) / 13
  for (let i = 0; i < 13; i++) {
    const h = landing - rise * (i + 0.5)
    box(stone, -stair + 0.3 * i + 0.15, 0, h - 0.5, 0.3, 1, 3.72)
  }

  // A single concrete arch spans both J tracks. The soffit is inferred
  // from the southern view (4740081269609581), not a measured underside.
  const soffit = (u: number) => Math.max(31.4, deck(u) - 0.58 - 0.00095 * (u - 15) ** 4)
  const color = [0xc1384a, 0xe98939, 0xead047, 0x52a674, 0x4a83b8, 0x7965a1, 0x986d96]
  const sections = 7
  const start = 6.25, end = 24.8
  const span = (end - start) / sections
  const cuts = [0, 1, 2.6, 4.4, start]
  for (let i = 1; i <= sections * 2; i++) cuts.push(start + i * span / 2)
  cuts.push(26.5, 28.3, 29.5, 31, 32.5, 34.5)
  for (let j = 1; j < cuts.length; j++) {
    const a = cuts[j - 1], c = cuts[j], m = (a + c) / 2
    const ya = deck(a), yc = deck(c)
    const arch = m >= start && m < end
    const lower = (u: number) => u < 6 ? 35 : u > 25 ? 34 : soffit(u)
    row(c, yc)
    const top = (u: number, v: number, h = 0) => point(u, v, deck(u) + h)
    const offset = (j % 4) * 0.124
    if (player && (m < 9 || m > 21.5)) {
      const base = Math.min(lower(a), lower(c))
      const h = Math.min(ya, yc) - base - 0.17
      colliders.push(player.box(...point(m, 0, base + h / 2), c - a, h, 3.9, yaw))
    }
    b.quad(paint && m < 29.5 ? key : 'flat', paint && m < 29.5 ? 0xffffff : stone,
      top(a, -1.95), top(a, 1.95), top(c, 1.95), top(c, -1.95),
      [0.004, offset + 0.003, 0.996, offset + 0.127])
    b.quad('flat', 0x877564, point(a, -1.95, lower(a)), point(c, -1.95, lower(c)),
      point(c, 1.95, lower(c)), point(a, 1.95, lower(a)))
    for (const s of [-1, 1]) {
      const v = s * 1.95
      b.quad('flat', stone, point(a, v, lower(a)), point(c, v, lower(c)), top(c, v), top(a, v))
      if (m >= 29.5) continue
      const cheek = (u: number, d: number, h: number) => top(u, d * s, h)
      const band = (shade: number, d: number, w: number, low: number, high: number) => {
        for (const edge of [d, w]) b.quad('flat', shade, cheek(a, edge, low), cheek(c, edge, low),
          cheek(c, edge, high), cheek(a, edge, high))
        b.quad('flat', shade, cheek(a, d, high), cheek(a, w, high), cheek(c, w, high), cheek(c, d, high))
      }
      band(cap, 1.84, 2.24, -0.19, 0.08)
      band(stone, 1.52, 1.84, 0, 1.12)
      band(cap, 1.48, 1.87, 1.12, 1.2)
      if (arch) {
        const shade = color[Math.floor((m - start) / span)]
        b.quad('flat', shade, cheek(a, 1.515, 0.02), cheek(c, 1.515, 0.02), cheek(c, 1.515, 1.12), cheek(a, 1.515, 1.12))
      }
      if (player) colliders.push(player.box(...point(m, 1.68 * s, (ya + yc) / 2 + 0.53), c - a + 0.01, 1.32, 0.32, yaw))
    }
  }
  // Carry the Church sidewalk across the stairhead. Vertical returns
  // support the railing piers above the falling bank on the park side.
  const joints = [-15, -10, -8.4, -6.8, -5.2, -3.5, -1.81, 0, 1.81, 3.5, 5.2, 6.8, 8.4, 10, 15]
  for (let j = 1; j < joints.length; j++) {
    const a = joints[j - 1], c = joints[j]
    const slab = (u: number, v: number, lift = 0) => point(u, v, sidewalk(v) + lift)
    const i = positions.length / 3
    const p = slab(curb, a), q = slab(curb, c), r = slab(-stair, c), t = slab(-stair, a)
    positions.push(...p, ...q, ...r, ...t)
    indices.push(i, i + 1, i + 2, i, i + 2, i + 3)
    b.quad('flat', 0xd0c6b8, p, q, r, t)
    b.quad('flat', stone, p, slab(curb, a, -0.7), slab(curb, c, -0.7), q)
    b.quad('flat', stone, r, slab(-stair, c, -1.5), slab(-stair, a, -1.5), t)
    if (player) {
      b.rod(0x9d9489, p, t, 0.018, 'matte', 'box')
      b.rod(0x9d9489, slab(curb + 0.22, a), slab(curb + 0.22, c), 0.018, 'matte', 'box')
    }
  }
  if (player) {
    const deckShape = R.ColliderDesc.trimesh(new Float32Array(positions), new Uint32Array(indices), R.TriMeshFlags.FIX_INTERNAL_EDGES)
    colliders.push(player.world.createCollider(deckShape))
  }

  // The peak is 4.50 m above the pavement. Repeated ribs and diamond
  // mesh follow the crown from the red panels toward the east landing.
  for (const s of [-1, 1]) {
    const rib = (u: number, t: number) => point(u, s * 1.92 * (1 - t), deck(u) + 1.12 + t * 3.38)
    for (let i = 0; i <= sections; i++) {
      const u = start + i * span
      b.rod(0x926b58, rib(u, 0), rib(u, 1), 0.075)
      if (i === sections) continue
      if (player) b.quad('chainLink', 0xffffff, rib(u, 0), rib(u + span, 0), rib(u + span, 1), rib(u, 1), [0, 0, span * 11, 42])
      for (const t of [0.03, 0.26, 0.51, 0.76]) b.rod(0x897062, rib(u, t), rib(u + span, t), 0.037)
    }

    // Church-side cheek walls and globe standards, seen in
    // 1362202475783477 and 1354674633244955.
    const v = s * 1.68
    for (const t of [1.52, 1.84]) b.quad('flat', stone, point(-stair, s * t, landing - 1),
      point(0, s * t, floor - 0.32), point(0, s * t, floor + 1.2), point(-stair, s * t, landing + 0.91))
    b.quad('flat', cap, point(-stair, s * 1.52, landing + 0.91), point(-stair, s * 1.84, landing + 0.91),
      point(0, s * 1.84, floor + 1.2), point(0, s * 1.52, floor + 1.2))
    if (player) colliders.push(player.box(...point(-stair / 2, v, 39.67), stair, 3.2, 0.32, yaw))
    box(cap, -3.94, v, 40.39, 0.46, 1.85, 0.43, true)
    for (const d of [2.1, 5.8, 9.5]) box(stone, -3.97, d * s, 40.38, 0.52, 1.8, 0.49, true)
    for (const h of [40.56, 41.16]) b.rod(iron, point(-3.96, 2.1 * s, h), point(-3.96, 9.5 * s, h), 0.067)
    if (player) colliders.push(player.box(...point(-3.96, 5.8 * s, 40.7), 0.07, 1.24, 7.4, yaw))
    const lamp = (h: number) => point(-3.86, s * 2.39, h)
    b.post(iron, ...lamp(39.52), 4.25, 0.14)
    b.post(iron, ...lamp(43.46), 0.11, 0.28)
    b.solid('ball', 0xfff0cc, ...lamp(43.9), 0.42, 0.44, 0.42)
    box(iron, -3.98, s * 2.39, 42.83, 0.05, s < 0 ? 0.74 : 0.93, 0.76)
    if (paint) {
      const sign = (d: number, t: number) => point(-4.012, s * 2.39 + d * 0.37, 42.83 + t * (s < 0 ? 0.36 : 0.45))
      const lo = s < 0 ? 0 : 0.5
      b.quad(key, 0xffffff, sign(-1, -1), sign(1, -1), sign(1, 1), sign(-1, 1), [lo + 0.003, 0.503, lo + 0.497, 0.997])
    }
  }
  // The small central plinth divides the two stair approaches.
  box(stone, -3.8, 0, 40.53, 0.58, 1.65, 0.55, true)
  box(cap, -3.8, 0, 41.46, 0.47, 0.3, 0.43)
  box(iron, -4.044, 0, 41.44, 0.018, 0.24, 0.22)
  return colliders
}
