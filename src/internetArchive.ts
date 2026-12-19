import { Batch, type Building, Wall } from './geometry'
import { arch, panel, point, shrub, volume } from './houseDetails'
import { type Access, portalSteps } from './portalSteps'
import { urbanTrees } from './trees'
import { recordProfile } from './surveyLevels'

const stone = 0xf2f0e9,
  trim = 0xdcd9cf,
  shadow = 0xb3afa5,
  bronze = 0x705e4b
const floor = 53.48

// Funston is the front. The shallow vault spans the depth of the hall.
// Sampled elevations are in the same datum as the 2023 USGS terrain.
function vault(w: Wall) {
  const end = (u: number, t: number) => w.pt(u, 68.9 - 2.6 * t * t, -18.2 - 15.2 * t)
  for (let i = -10; i < 10; i++) {
    const a = i / 10,
      b = (i + 1) / 10
    w.b.quad('flat', 0xbebcb5, end(-16.1, a), end(16.1, a), end(16.1, b), end(-16.1, b))
    for (const u of [-16.1, 16.1]) {
      const p = end(u, u > 0 ? b : a),
        q = end(u, u > 0 ? a : b)
      w.b.triangle('flat', stone, w.pt(u, 66.3, -18.2), p, q)
    }
  }
}

function column(w: Wall, u: number, near: boolean) {
  const ring = (y: number, h: number, d: number) =>
    w.b.solid('wheel', stone, ...w.pt(u, y + h / 2, -0.83), d, h, d)
  w.ledge(trim, u, floor + 0.11, 1.67, 0.22, 1.67, -0.83)
  ring(floor + 0.22, 0.18, 1.59)
  ring(floor + 0.4, 0.15, 1.42)
  ring(floor + 0.55, 9.05, 1.15)
  ring(63.08, 0.17, 1.28)
  ring(63.25, 0.24, 1.52)
  w.ledge(stone, u, 63.59, 1.67, 0.2, 1.67, -0.83)
  if (!near) return
  for (let j = 0; j < 20; j++) {
    const a = (j * Math.PI) / 10
    w.b.post(trim, ...w.pt(u + 0.54 * Math.cos(a), floor + 0.6, -0.83 + 0.54 * Math.sin(a)), 8.92, 0.105)
  }
}

function grille(w: Wall, u: number, y: number, h: number, near: boolean) {
  w.face('flat', bronze, u - 0.55, y, 1.1, h, 0.035)
  if (!near) return
  for (let x = -0.54; x < 0.56; x += 0.135) w.face('flat', shadow, u + x, y, 0.04, h, 0.045)
  for (let v = 0; v < h; v += 0.18) w.face('flat', shadow, u - 0.55, y + v, 1.1, 0.04, 0.05)
}

function archiveSite(lot: Building) {
  return lot.id === '0002068' && lot.p.length === 30 && lot.p[0][0] === -5572.84
}

export function archiveGround(g: CanvasRenderingContext2D, buildings: Building[]) {
  const site = buildings.find(archiveSite)
  if (!site) return
  const [x, z] = site.p[5]
  const [a, b] = site.p[10]
  g.save()
  g.translate((x + a) / 2, (z + b) / 2)
  g.rotate(Math.atan2(b - z, a - x))
  g.fillStyle = '#758d48'
  g.fillRect(-24, -29, 8.3, 30.8)
  g.fillRect(-16.2, -3.1, 6.6, 4.9)
  g.fillRect(9.6, -3.1, 6.6, 4.9)
  g.fillRect(16, -20.7, 5.25, 22.5)
  g.fillStyle = '#9f998e'
  g.fillRect(-29, -36.4, 13, 5.3)
  g.restore()
}

function gardens(w: Wall, near: boolean) {
  // The trees on Clement and the two evergreens framing the stairs
  // stand inside the lot, clear of the walks and the rear driveway.
  const trees = [
    [-13, -0.6, 8.6],
    [13.7, -0.45, 10.4],
    [-19.2, -8, 12.5],
    [-19.6, -13, 11],
    [-19.3, -18.4, 13.8],
    [-19.4, -24, 11.8],
  ]
  if (near) {
    urbanTrees(
      w.b,
      trees.map(([u, v, h]) => [...point(w, u, v), h]),
    )
    for (const side of [-1, 1]) {
      for (let x = 10.2; x < 15.8; x += 0.86) shrub(w, side * x, 1.14, 1.12)
    }
    return
  }
  for (const [u, v, h] of trees) {
    const y = w.b.at(...point(w, u, v))
    w.b.post(0x504338, ...w.pt(u, y - 0.15, v), h * 0.72, 0.42)
    w.b.solid('crown', 0x354c32, ...w.pt(u, y + h * 0.67, v), 5, h * 0.68, 4.6)
  }
}

function portico(w: Wall, near: boolean) {
  const back = panel(w, 0, 1, -3)
  for (const x of [-4.15, 0, 4.15]) {
    back.face('flat', 0x31292a, x - 1.12, floor, 2.24, 3.88, 0.03)
    back.face('flat', 0x352b2c, x - 0.83, 60.8, 1.66, 2.12, 0.035)
    back.ledge(trim, x, floor + 4.05, 2.98, 0.28, 0.36, 0.14)
    for (const side of [-1, 1]) back.ledge(trim, x + side * 1.22, floor + 1.98, 0.2, 3.96, 0.21, 0.09)
    if (!near) continue
    back.ledge(trim, x, 60.76, 2.1, 0.1, 0.21, 0.08)
    for (const side of [-1, 1]) {
      back.ledge(trim, x + side * 0.91, 61.86, 0.16, 2.12, 0.16, 0.07)
      back.ledge(trim, x + side * 1.58, 61.86, 0.82, 1.85, 0.09, 0.035)
    }
    back.face('flat', bronze, x - 0.02, floor, 0.04, 3.88, 0.048)
    for (const d of [-0.16, 0.16]) back.ledge(0xbda464, x + d, floor + 1.24, 0.05, 0.64, 0.07, 0.085)
    const y = floor + 4.19
    const pt = (a: number) => back.pt(x + 1.39 * Math.cos(a), y + 1.39 * Math.sin(a), 0.105)
    for (let i = 0; i < 16; i++) w.b.rod(trim, pt((i * Math.PI) / 16), pt(((i + 1) * Math.PI) / 16), 0.14)
    w.b.rod(shadow, back.pt(x, y + 0.57, 0.04), back.pt(x, y + 0.57, 0.12), 0.7)
    w.b.rod(trim, back.pt(x, y + 0.57, 0.12), back.pt(x, y + 0.57, 0.18), 0.51)
  }
  for (const side of [-1, 1]) {
    for (const x of [2.08, 6.24, 10.37]) column(w, x * side, near)
    const offset = 8.31 * side
    w.ledge(stone, offset, 58.3, 3.92, 10.8, 2.05, -1.98)
    w.b.rod(trim, w.pt(offset, 61.92, -0.96), w.pt(offset, 61.92, -0.84), 1.3)
    w.b.rod(shadow, w.pt(offset, 61.92, -0.84), w.pt(offset, 61.92, -0.77), 1.02)
    grille(panel(w, 0, 1, -0.955), offset, 54.43, 2.92, near)
    w.ledge(stone, offset, 52.55, 2.62, 2.7, 5.7, 0.5)
    w.ledge(trim, offset, 53.94, 2.75, 0.16, 5.79, 0.5)
    w.b.post(shadow, ...w.pt(offset, 54.02, 2.03), 1.1, 0.32)
    w.b.solid('cone', 0xa69b89, ...w.pt(offset, 55.34, 2.03), 0.81, 0.53, 0.81, 0, 'matte')
    w.b.post(bronze, ...w.pt(offset, 55.62, 2.03), 0.1, 0.89)
  }
  w.ledge(stone, 0, 64.73, 22.64, 2.1, 3.6, -1.21)
  w.ledge(trim, 0, 63.79, 22.95, 0.23, 3.85, -1.19)
  w.ledge(trim, 0, 65.17, 23.4, 0.27, 4.08, -1.15)
  w.ledge(stone, 0, 65.81, 23, 0.17, 3.94, -1.25)
  if (near) for (let x = -11.3; x < 11.4; x += 0.32) w.ledge(stone, x, 64.96, 0.18, 0.22, 0.25, 0.66)
}

export function internetArchive(batch: Batch, lot: Building, near: boolean, access?: Access) {
  if (!archiveSite(lot)) return
  const front = new Wall(batch, ...lot.p[5], ...lot.p[10])
  const w = panel(front, front.len / 2, front.len, 0)
  const parts = [volume(w, 0, -18.2, 32.2, 30.4, 50, 68.9), volume(w, 0, -1.2, 22.64, 3.6, 63.68, 65.9)]
  w.ledge(stone, 0, 58.15, 32.2, 16.3, 30.4, -18.2)
  vault(w)
  portico(w, near)
  gardens(w, near)
  for (const side of [-1, 1]) {
    parts.push(
      volume(w, side * 8.31, -0.78, 4.03, 4.44, 50, 63.68),
      volume(w, side * 8.31, 2.42, 2.62, 1.86, 50, 54),
    )
    for (const x of [2.08, 6.24, 10.37]) parts.push(volume(w, x * side, -0.83, 1.45, 1.45, floor, 63.68))
    const u = side * 16.1
    const wall = new Wall(batch, ...point(w, u, -18.2 + 15.2 * side), ...point(w, u, -18.2 - 15.2 * side))
    wall.ledge(trim, 15.2, 64.8, 30.6, 0.39, 0.64)
    wall.ledge(stone, 15.2, 65.08, 30.78, 0.19, 0.8)
    for (let j = 0; j < 9; j++) {
      const x = 2.4 + 3.2 * j
      wall.face('flat', 0x4b4842, x - 0.77, 53.29, 1.54, 1.62, 0.025)
      wall.face('flat', stone, x - 0.035, 53.29, 0.07, 1.62, 0.04)
      wall.face('flat', stone, x - 0.77, 54.42, 1.54, 0.09, 0.045)
      if (j % 2 === 0) grille(wall, x, 58.72, 4.16, near)
    }
  }
  // The old footprint reaches across the Clement driveway. Only the
  // south annex still has a low roof in the laser survey.
  const gate = new Wall(batch, ...point(w, -23, -39.4), ...point(w, -23, -31.7))
  const sill = batch.at(...point(gate, gate.len / 2, 0))
  for (const x of [0, gate.len / 2, gate.len]) {
    gate.ledge(bronze, x, sill + 0.95, 0.11, 2.35, 0.11)
  }
  for (const h of [0.16, 1.64, 1.91]) gate.ledge(bronze, gate.len / 2, sill + h, gate.len, 0.05, 0.05)
  if (near)
    for (let i = 1; i < 48; i++) gate.ledge(0x403932, (gate.len * i) / 48, sill + 1, 0.026, 1.93, 0.026)
  parts.push(volume(gate, gate.len / 2, 0, gate.len, 0.11, sill - 0.2, sill + 2))
  w.ledge(stone, 18.55, 55.45, 4.94, 9.1, 13.6, -27.4)
  w.ledge(trim, 18.55, 60, 5.2, 0.28, 13.87, -27.4)
  parts.push(volume(w, 18.55, -27.4, 4.94, 13.6, 50.9, 60.14))
  const wing = panel(w, 0, 1, -20.6)
  for (const u of [17.36, 19.73]) {
    arch(wing, u, 52.6, 0.98, 2.07, 0.96, 0.04, trim, 0x423935)
    wing.face('flat', 0x534c43, u - 0.8, 57.6, 1.6, 1.27, 0.04)
  }
  w.ledge(trim, 0, floor - 1.25, 22.48, 2.5, 3.8, -1.1)
  if (access) access.colliders.push(access.walker.box(...w.pt(0, floor - 0.1, -1.1), 14, 0.2, 3.8, w.yaw))
  portalSteps(panel(w, -7, 7, 0.8), floor, 3.85, near, access, [4.7, 9.3], 0xbcb6ac)
  return recordProfile(lot, parts)
}
