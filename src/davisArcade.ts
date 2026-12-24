// Jackson Street at Davis Court. Open shop arcades and separate residential
// volumes above the terrace. The street-level footprint ends at the piers.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, Wall } from './geometry'
import { shell, type Part } from './houseDetails'
import { jacksonArch } from './nobRow16'
import { recordProfile } from './surveyLevels'
import { vistaFloors } from './vistaNorth'
import { artwork } from './waterfrontGeometry'
const stucco = 0x665858,
  chalk = 0xede6d9,
  bronze = 0x382f29
const north = -392.64,
  deck = 9.91,
  soffit = 8.42,
  pitch = 6.09
function sign(w: Wall, name: string, owned: MeshLambertMaterial[]) {
  if (typeof document === 'undefined') return
  const key = 'court-' + name
  if (!w.b.materials[key]) {
    artwork(w.b, key, 384, 56, (g) => {
      g.fillStyle = '#d2ad68'
      g.font = 'bold 34px Arial'
      g.textAlign = 'center'
      g.fillText(name, 192, 41, 366)
    })
    owned.push(w.b.materials[key] as MeshLambertMaterial)
  }
  w.face(key, 0xffffff, (w.len - 4) / 2, 8.35, 4, 0.58, 0.06)
}
function shop(w: Wall, near: boolean) {
  const n = Math.round(w.len / 1.36),
    span = w.len / n
  for (let i = 0; i < n; i++) {
    w.face('flat', i % 3 === 2 ? 0x414742 : 0x2d3739, i * span + 0.044, 3.5, span - 0.088, 4.27, 0.03)
    if (!near) continue
    w.face('flat', bronze, i * span, 6.26, span, 0.13, 0.041)
    w.face('flat', 0x565346, i * span + 0.08, 7.57, span - 0.16, 0.15, 0.05)
    if (i % 5 < 2) w.ledge(0xb7ad94, i * span + (i % 5 ? 0.13 : span - 0.13), 4.51, 0.045, 0.53, 0.09, 0.07)
  }
}
export function davisArcade(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]): Part[] | undefined {
  const tower = courtTower(lot)
  if (tower) return recordProfile(lot, towerBase(b, near, tower))
  const west = lot.id === '0006559' && lot.p[0][0] === 1018.99
  if (lot.p.length !== 4 || (!west && !(lot.id === '0147991' && lot.p[0][0] === 1051.37))) return
  const parts: Part[] = []
  function box(x: number, z: number, u: number, v: number, lo: number, hi: number, color: number) {
    shell(
      b,
      parts,
      [
        [x, z],
        [x, v],
        [u, v],
        [u, z],
      ],
      lo,
      hi,
      color,
    )
    if (lo === soffit) b.quad('flat', 0x8a7e73, [x, lo, z], [u, lo, z], [u, lo, v], [x, lo, v])
  }
  const dir = west ? -1 : 1
  const start = west ? 1018.78 : 1041.73
  const count = west ? 6 : 2,
    width = west ? pitch : 4.62
  const end = start + dir * count * width,
    back = north + pitch * 4
  const left = Math.min(end, start) - 0.42,
    right = Math.max(end, start) + 0.42
  const inner = start + dir * (west ? pitch : 4.62)
  const corner = start - dir * 0.42
  const color = west ? 0x675453 : 0x625759
  box(left, north - 0.42, right, north + 2 * pitch, soffit, deck, color)
  const u = west ? left : inner,
    v = west ? inner : right
  box(u, north + pitch, v, north + 2 * pitch, 1, soffit, bronze)
  // The glazed returns continue to the bridge, behind the side openings.
  const rear = west ? -370.31 : back + 0.42
  box(west ? 1005.46 : u, north + 2 * pitch, v, rear, 1, soffit, bronze)
  box(west ? 1005.46 : corner, north + 2 * pitch, Math.max(v, corner), rear, soffit, deck, color)
  shop(new Wall(b, v, north + pitch, u, north + pitch), near)
  shop(new Wall(b, inner, west ? rear : north + pitch, inner, west ? north + pitch : rear), near)
  for (let i = 0; i <= count; i++) {
    const x = start + dir * width * i
    box(x - 0.42, north - 0.42, x + 0.42, north + 0.42, 1, soffit, stucco)
    if (i === count) break
    const w = new Wall(
      b,
      Math.max(x, x + dir * width) - 0.42,
      north - 0.42,
      Math.min(x, x + dir * width) + 0.42,
      north - 0.42,
    )
    jacksonArch(w, near, color)
    if (near && !i) sign(w, west ? 'SAFEWAY' : 'STARBUCKS COFFEE', owned)
  }
  for (let i = 0; i < 4; i++) {
    const z = north + (i + 1) * pitch
    box(start - 0.42, z - 0.42, start + 0.42, z + 0.42, 1, soffit, stucco)
    const w = new Wall(b, corner, west ? z - 0.42 : z - pitch + 0.42, corner, west ? z - pitch + 0.42 : z - 0.42)
    jacksonArch(w, near, color)
    if (near && !i) sign(w, west ? 'SAFEWAY' : 'STARBUCKS COFFEE', owned)
  }
  const houseX = west ? corner : 1044.62
  const low = west ? left : houseX,
    high = west ? houseX : right
  box(low, north - 0.01, high, north + 2 * pitch, deck, west ? 16.6 : 16.4, chalk)
  const front = new Wall(b, high, north - 0.01, low, north - 0.01)
  const bays = west ? 6 : 1
  for (let j = 0; j < bays; j++) {
    const mid = ((j + 0.5) * front.len) / bays
    for (const level of [10.11, 13.23]) {
      front.face('flat', 0x696764, mid - 1.36, level, 2.72, 2.76, 0.046)
      front.face('flat', 0x535c61, mid - 1.25, level + 0.1, 2.5, 2.47, 0.072)
      if (near) front.ledge(chalk, mid, level + 1.36, 0.09, 2.72, 0.08, 0.095)
    }
    if (near) front.ledge(0x807976, mid, 10.07, 3.12, 0.23, 0.88, 0.32)
  }
  const side = new Wall(b, houseX, west ? north + 2 * pitch : north, houseX, west ? north : north + 2 * pitch)
  if (west) {
    side.face('flat', 0x8c7767, 5.67, 10.08, 1.22, 6.38, 0.02)
    for (const y of [10.16, 13.36]) side.face('flat', 0x485052, 5.77, y, 1, 2.44, 0.04)
  } else {
    for (const w of [
      new Wall(b, corner, north, corner, north + 18.25),
      new Wall(b, right, north - 0.42, corner, north - 0.42),
    ]) {
      w.ledge(bronze, w.len / 2, 10.95, w.len, 2.06, 0.13, -0.13)
      if (near) for (let x = 0.05; x + 1 < w.len; x += 1.16) w.face('flat', 0x61727a, x, 10.99, 1.08, 0.9, -0.04)
    }
  }
  return recordProfile(lot, parts)
}

// Surveyed residential slabs. Their balconies overhang a narrower lobby
// and a covered walkway, independent of the survey's upper outline.
type CourtTower = 'west' | 'east'
export function courtTower(lot: Building): CourtTower | undefined {
  if (lot.id === '0003630' && lot.p.length === 20 && lot.p[0][0] === 1016.95) return 'west'
  if (lot.id === '0001105' && lot.p.length === 4 && lot.p[0][0] === 1125.88) return 'east'
}
function volume(x: number, z: number, u: number, v: number, base: number, top: number): Part {
  return {
    p: [
      [x, z],
      [x, v],
      [u, v],
      [u, z],
    ],
    base,
    top,
  }
}
function towerVolumes(t: CourtTower) {
  return t === 'west'
    ? [
        volume(993.65, -338.19, 1019.27, -312.57, 9.96, 80.43),
        volume(1002.5, -329.86, 1010.5, -320.86, 80.43, 86.1),
        volume(993, -340.3, 1015.17, -311.8, 0.3, 9.96),
      ]
    : [
        volume(1040.9, -365.98, 1125.36, -343.25, 9.96, 70.33),
        volume(1070.3, -358.3, 1092, -350.3, 70.33, 74.4),
        volume(1039.75, -367.41, 1125.86, -342.74, 0.3, 9.96),
      ]
}
export function courtSkyline(b: Batch, t: CourtTower) {
  const [slab, cap, core] = towerVolumes(t)
  shell(b, [], core.p, core.base, core.top, bronze)
  vistaFloors(b, slab, cap, t === 'west' ? 23 : 20)
}

function towerBase(b: Batch, near: boolean, t: CourtTower) {
  const parts = towerVolumes(t)
  const core = parts[2]
  if (t === 'east') {
    const w = new Wall(b, ...core.p[0], ...core.p[1])
    for (let i = 0; i < 12; i++) {
      w.face('flat', i % 2 ? 0x9e907b : 0x887b69, 2 * i, 3.1, 1.88, 6.74, 0.042)
      if (near) w.ledge(0xc0b69c, i * 2, 6.45, 0.14, 6.94, 0.24, 0.06)
    }
    w.ledge(chalk, w.len / 2, 6.31, w.len, 0.14, 0.2, 0.07)
    return parts
  }
  const x = 1021.17,
    z = -359.43,
    end = z + 8 * pitch
  const canopy = volume(1015.19, z - 0.42, x + 0.42, end + 0.42, soffit, 9.96)
  shell(b, parts, canopy.p, soffit, 9.96, stucco)
  b.quad(
    'flat',
    0x938475,
    [1015.19, soffit, z - 0.42],
    [x + 0.42, soffit, z - 0.42],
    [x + 0.42, soffit, end + 0.42],
    [1015.19, soffit, end + 0.42],
  )
  shop(new Wall(b, 1015.17, -311.8, 1015.17, -340.3), near)
  for (let i = 0; i <= 8; i++) {
    const v = z + i * pitch
    const col = volume(x - 0.42, v - 0.42, x + 0.42, v + 0.42, 1, soffit)
    shell(b, parts, col.p, col.base, col.top, stucco)
    if (i > 0) jacksonArch(new Wall(b, x + 0.42, v - 0.42, x + 0.42, v - pitch + 0.42), near, stucco)
  }
  return parts
}
