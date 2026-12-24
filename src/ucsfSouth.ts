// The city footprint 0000033 combines Genentech Hall and Byers Hall. Coordinates
// are metres east and south from Fifth at The Feeney Way in the campus grid.
// UCSF Mission Bay existing plan, 2023 USGS roof survey, August 2025 16th views.
import { BufferGeometry, Float32BufferAttribute, Mesh, type MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, type V, Wall } from './geometry'
import { shell, type Part } from './houseDetails'
import type { Access } from './portalSteps'
import { urbanTrees } from './trees'
import { recordProfile } from './surveyLevels'
import { artwork } from './waterfrontGeometry'

const s = 0.0819,
  c = Math.sqrt(1 - s * s)
const stone = 0xdbccb6,
  trim = 0xb4a58e,
  bronze = 0x464c4b,
  metal = 0x899391,
  roof = 0xa29f96
const point = (x: number, z: number): Point => [1020.9 + x * c - z * s, 2899.64 + x * s + z * c]
function vertex(x: number, z: number, y: number): V {
  const [u, v] = point(x, z)
  return [u, y, v]
}

function glazing(w: Wall, low: number, high: number, bands: number, bays: number, near: boolean, continuous = false) {
  const h = (high - low) / bands,
    pitch = w.len / bays
  const gap = continuous ? 0.05 : Math.min(1.93, pitch * 0.29)
  const panes = Math.max(1, Math.round((pitch - gap) / 1.6))
  for (let row = 0; row < bands; row++) {
    const sill = low + row * h + (continuous ? 0.08 : 0.61)
    const height = h - (continuous ? 0.14 : 1.14)
    for (let j = 0; j < bays; j++) {
      const a = pitch * j + gap / 2,
        width = pitch - gap
      const tone = [0x527e83, 0x56848b, 0x578285, 0x69949a][(j + row) % 4]
      w.face('flat', tone, a, sill, width, height, 0.034, undefined, 0.53)
      if (!near) continue
      w.face('flat', 0x365761, a, sill, width, height * 0.27, 0.055)
      w.face('flat', 0x638385, a, sill + height * 0.82, width, height * 0.18, 0.059)
      w.face('flat', bronze, a, sill + height * 0.82, width, 0.068, 0.07)
      w.face('flat', bronze, a, sill + height * 0.27, width, 0.074, 0.07)
      for (let i = 1; i < panes; i++) w.face('flat', bronze, a + (width * i) / panes - 0.032, sill, 0.064, height, 0.08)
    }
    if (continuous && row > 0) w.ledge(bronze, w.len / 2, sill - 0.1, w.len, 0.19, 0.26, 0.1)
    if (near && !continuous) w.face('flat', trim, 0, low + row * h + 0.19, w.len, 0.036, 0.025)
  }
  if (near && !continuous) for (let j = 1; j < bays; j++) w.face('flat', trim, j * pitch, low, 0.035, high - low, 0.018)
}

// The run projects into the quad in a wide arc. Two continuous curved
// strips support the player without one physics object per visible tread.
function entrance(b: Batch, parts: Part[], near: boolean, owned: MeshLambertMaterial[], access?: Access) {
  const center = 64.35,
    segments = 20,
    floor = 11.52
  const foot = (i: number) => 8.21 + 7.5 * (Math.max(0, Math.abs(i - segments / 2) - 3.5) / 6.5) ** 1.7
  const x = (i: number) => center + i - segments / 2
  const grade = (i: number) => b.at(...point(x(i), foot(i))) - 0.07
  const levels = Array.from({ length: segments + 1 }, (_, i) => grade(i))
  const low = Math.min(...levels.slice(6, 15))
  levels.fill(low, 6, 15)
  const count = Math.max(1, Math.ceil((floor - Math.min(...levels)) / 0.174))
  const z = (i: number, t: number) => foot(i) + 9.7 * t
  const y = (i: number, t: number) => levels[i] + (floor - levels[i]) * t
  const pt = (i: number, t: number, h = t): V => vertex(x(i), z(i, t), y(i, h))
  const positions: number[] = [],
    indices: number[] = []
  const stride = near ? 1 : 2
  for (let i = 0; i < segments; i += stride) {
    const j = i + stride
    for (let n = 0; n < count; n++) {
      const a = n / count,
        d = (n + 1) / count
      b.quad('flat', trim, pt(j, a), pt(i, a), pt(i, a, d), pt(j, a, d))
      b.quad('flat', 0xd1c6b4, pt(j, a, d), pt(i, a, d), pt(i, d), pt(j, d))
    }
    b.quad('flat', stone, pt(j, 1), pt(i, 1), vertex(x(i), 35.2, floor), vertex(x(j), 35.2, floor))
  }
  for (let i = 0; i <= segments; i++) {
    positions.push(...pt(i, 0), ...pt(i, 1), ...vertex(x(i), 35.2, floor))
    const k = 3 * i
    if (i < segments) for (const u of [k, k + 1]) indices.push(u, u + 1, u + 3, u + 3, u + 1, u + 4)
  }
  if (access) {
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(positions, 3))
    g.setIndex(indices)
    access.colliders.push(access.walker.ground(new Mesh(g, b.materials.flat)))
    g.dispose()
  }
  for (const i of [1, 5, 15, 19]) {
    const hand = (t: number): V => vertex(x(i), z(i, t), y(i, t) + 1.04)
    b.rod(metal, hand(0), hand(1), 0.067)
    if (near) for (let j = 0; j <= 6; j++) b.rod(metal, pt(i, j / 6), hand(j / 6), 0.048)
  }
  // Concave beam returns to the low colonnade on either side of the stairs.
  const rim = (i: number) =>
    point(center + 11 * Math.sin((i * Math.PI) / 20), 15.85 + 8.56 * Math.cos((i * Math.PI) / 20))
  for (let i = -10; i < 10; i++) {
    const w = new Wall(b, ...rim(i + 1), ...rim(i))
    w.ledge(stone, w.len / 2, 15.68, w.len + 0.08, 0.98, 0.95)
    if (i % 5 === 0) {
      const [u, v] = rim(i)
      b.post(stone, u, i === -10 ? 3.4 : floor, v, i === -10 ? 11.91 : 3.78, 0.65)
    }
  }
  if (near && typeof document !== 'undefined') {
    const key = 'ucsf-genentech'
    artwork(b, key, 512, 56, (g) => {
      g.fillStyle = '#3b4047'
      g.font = 'bold 39px Arial'
      g.textAlign = 'center'
      g.fillText('UCSF Genentech Hall', 256, 43, 488)
    })
    owned.push(b.materials[key] as MeshLambertMaterial)
    for (let i = -3; i < 3; i++) {
      const w = new Wall(b, ...rim(i + 1), ...rim(i))
      w.face(key, 0xffffff, 0, 15.29, w.len, 0.81, 0.5, [(2 - i) / 6, 0, (3 - i) / 6, 1])
    }
  }
  for (const [a, d] of [
    [47, 54.35],
    [74.35, 92.25],
  ]) {
    const w = new Wall(b, ...point(d, 15.85), ...point(a, 15.85))
    w.ledge(stone, w.len / 2, 15.68, w.len, 0.98, 0.95)
    shell(b, parts, [point(a, 16.6), point(a, 35.15), point(d, 35.15), point(d, 16.6)], 2, floor, trim, stone)
    for (let k = a + 1; k < d; k += 5.2) {
      const [u, v] = point(k, 15.85)
      b.post(stone, u, 3.4, v, 11.91, 0.7)
      parts.push({
        p: [point(k - 0.32, 15.5), point(k - 0.32, 16.2), point(k + 0.32, 16.2), point(k + 0.32, 15.5)],
        base: 3.4,
        top: 15.31,
      })
    }
  }
  const lobby = new Wall(b, ...point(82, 35.15), ...point(47, 35.15))
  glazing(lobby, floor, 35.9, 5, 7, near, true)
  lobby.ledge(metal, lobby.len / 2, 14.5, 17.5, 0.24, 6.8, 3.25)
  if (near) for (const u of [12, 15, 18, 21]) lobby.face('flat', 0x223438, u, 11.52, 2.8, 2.86, 0.14)
}

export function ucsfSouth(
  b: Batch,
  lot: Building,
  near: boolean,
  owned: MeshLambertMaterial[],
  access?: Access,
): Part[] | undefined {
  if (lot.id !== '0000033' || lot.p.length !== 55 || lot.p[0][0] !== 1091.73) return
  const parts: Part[] = []
  const box = (a: number, l: number, d: number, r: number, base: number, top: number, color = stone, cap = roof) =>
    shell(b, parts, [point(a, l), point(a, r), point(d, r), point(d, l)], base, top, color, cap)
  const wall = (a: number, l: number, d: number, r: number) => new Wall(b, ...point(a, l), ...point(d, r))
  const panel = (w: Wall, count: number, from = 5.26, to = 30.14) => glazing(w, from, to, 5, count, near)

  // West wing and south wing of Genentech Hall form an offset pair. West
  // service rooms and the lower court behind the south wing end well below
  // the main parapet. The roof plant connects across the central atrium.
  box(-44.4, 10.8, 47, 45.45, 2, 31.42)
  box(-48.7, 13.2, -44.4, 44.8, 2, 29.96, trim)
  box(-35.65, 45.45, 6.95, 58.95, 2, 12.16)
  box(-23.8, 58.95, 6.95, 75.15, 2, 10.67, trim)
  box(6.95, 45.45, 79.34, 87.35, 2, 31.44)
  box(47, 35.15, 79.34, 45.45, 2, 36.78, bronze)
  box(79.34, 35.15, 92.25, 49.97, 2, 29.93, bronze)
  panel(wall(47, 10.8, -44.4, 10.8), 13)
  panel(wall(47, 35.15, 47, 10.8), 4)
  panel(wall(-48.7, 13.2, -48.7, 44.8), 5)
  panel(wall(-44.4, 45.45, 6.95, 45.45), 7)
  panel(wall(6.95, 45.45, 6.95, 87.35), 6)
  panel(wall(79.34, 87.35, 79.34, 49.97), 5)
  const sixteenth = wall(6.95, 87.35, 79.34, 87.35)
  panel(sixteenth, 10, 4.42, 30.9)
  glazing(wall(79.34, 49.97, 92.25, 49.97), 5.6, 29.8, 5, 3, near, true)
  glazing(wall(-23.8, 75.15, 6.95, 75.15), 4.36, 9.54, 1, 4, near, true)
  for (const [a, d] of [
    [-44.4, 3],
    [6.4, 47],
  ]) {
    const w = wall(d, 10.8, a, 10.8)
    w.ledge(trim, w.len / 2, 30.84, w.len + 0.36, 0.38, 1.07, 0.38)
  }
  entrance(b, parts, near, owned, access)
  // Byers Hall's glazed east edge stands on an open colonnade along Fourth.
  box(92.25, 9.52, 130.05, 78.38, 2, 31.02)
  box(130.05, 9.52, 134.34, 78.38, 9.96, 31.02, bronze)
  const east = wall(134.34, 78.38, 134.34, 9.52)
  glazing(east, 10, 30.53, 4, 13, near, true)
  glazing(wall(130.05, 78.38, 130.05, 9.52), 4.6, 9.95, 1, 12, near, true)
  glazing(wall(92.25, 9.52, 92.25, 35.15), 5.4, 29.81, 5, 5, near, true)
  panel(wall(92.25, 49.97, 92.25, 78.38), 4)
  east.ledge(stone, east.len / 2, 10.12, east.len + 0.35, 0.78, 4.55, -2.09)
  for (let i = 0; i < 12; i++) {
    const v = 10.23 + 6.13 * i
    box(133.04, v - 0.49, 134.35, v + 0.49, 2, 9.95)
  }
  for (const north of [true, false]) {
    const v = north ? 9.52 : 78.38
    const main = north ? wall(120.96, v, 92.25, v) : wall(92.25, v, 120.96, v)
    const end = north ? wall(134.34, v, 122.9, v) : wall(122.9, v, 134.34, v)
    glazing(main, 5.5, 30.18, 5, 5, near, true)
    glazing(end, 10.15, 30.27, 4, 3, near, true)
    main.ledge(bronze, main.len / 2, 30.99, main.len + 2.55, 0.24, 3.0, 0.95)
    end.ledge(bronze, end.len / 2, 31.08, end.len + 1.6, 0.24, 2.92, 0.78)
    end.ledge(stone, end.len / 2, 10.12, end.len, 0.72, 0.6, 0.01)
    for (let j = 1; j < 5; j++) main.ledge(stone, main.len / 2, 5.5 + 4.94 * j, main.len, 0.74, 0.54, 0.1)
    if (near) for (let j = 1; j < 5; j++) end.ledge(metal, end.len / 2, 10.15 + 5.03 * j, end.len, 0.12, 0.32, 0.1)
  }
  east.ledge(bronze, east.len / 2, 31.08, east.len + 4.45, 0.24, 3.0, 0.76)
  for (const [a, l, d, r, h] of [
    [-37, 17, 36, 42, 36.82],
    [-36, 42, 47, 50, 36.69],
    [47, 35.38, 77, 51, 37.48],
    [11, 50, 72, 76, 36.66],
    [93.6, 16, 119.5, 71, 34.82],
  ]) {
    box(a, l, d, r, 29.96, h, metal, 0xa9aaa5)
    if (near)
      for (const v of [l, r]) {
        const w = v === l ? wall(d, v, a, v) : wall(a, v, d, v)
        for (let j = 31.92; j < h; j += 0.42) w.face('flat', 0x5f6662, 0, j, w.len, 0.09, 0.032)
      }
  }
  // Broad rooftop air handlers and the two raised groups above Byers.
  for (const [a, l, d, r, h] of [
    [-34, 21, -20, 38, 39.1],
    [-16, 20, -10, 38, 37.92],
    [-5, 20, 33, 38, 40.23],
    [14, 54, 38, 72, 38.52],
    [48, 54, 67, 72, 38.29],
    [98, 27, 114, 33, 42.34],
    [98, 53, 114, 59, 42.24],
  ]) {
    box(a, l, d, r, 34.32, h, 0x888c89, 0xb6b7b0)
    const w = wall(a, r, d, r)
    const n = Math.ceil(w.len / 4)
    for (let j = 0; j < n; j++) {
      w.face('flat', 0x636662, (j * w.len) / n + 0.13, h - 1.15, w.len / n - 0.26, 0.95, 0.042)
      if (near) b.post(0x6c7270, ...vertex(a + ((j + 0.5) * w.len) / n, (l + r) / 2, h), 0.21, 2.28)
    }
  }
  // The tree strip is inside the 16th Street walk. Avoid adding a second
  // row on the public sidewalk, which already has city tree records.
  if (near && typeof document !== 'undefined') {
    const canopy: [number, number, number][] = []
    for (const [first, last, v] of [
      [-18, 1, 81.2],
      [8, 77, 89.3],
      [88, 116, 82.5],
    ]) {
      for (let u = first; u <= last; u += 5.7) canopy.push([...point(u, v), 6.7 + Math.sin(u) * 0.64])
    }
    urbanTrees(b, canopy)
  }
  // The corner at Fourth and 16th has a shadowed entry and a supporting
  // column. The shaded glass is recessed behind the limestone surround.
  for (const v of [9.52, 78.38]) {
    const w = v === 9.52 ? wall(130.05, v, 122.92, v) : wall(122.92, v, 130.05, v)
    w.face('flat', 0x263739, 0.44, 4.2, w.len - 0.88, 5.46, 0.036)
    w.face('flat', bronze, w.len / 2, 4.2, 0.1, 5.46, 0.042)
    w.ledge(stone, w.len / 2, 9.81, w.len, 0.4, 0.8, 0.29)
  }
  return recordProfile(lot, parts)
}
