// The Jackson entrance to Vista North. The tower footprint is not the
// pedestrian footprint. Its northwest corner is an open, L-shaped walk.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, Wall } from './geometry'
import { shell, type Part } from './houseDetails'
import { isVistaNorth, vistaArcade, vistaDeck } from './vistaPlan'
import { jacksonArch } from './nobRow16'
import { recordProfile } from './surveyLevels'
import { urbanTrees } from './trees'
import { artwork } from './waterfrontGeometry'

const arcade = 0x534944,
  stone = 0xccc4b6,
  bronze = 0x382e28,
  lintel = 8.42
type Site = { b: Batch; near: boolean; parts: Part[] }

export function vistaNorth(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]): Part[] | undefined {
  const s: Site = { b, near, parts: [] }
  if (lot.id === '0156698' && lot.p.length === 5 && lot.p[0][0] === 930.94) booth(s)
  else if (isVistaNorth(lot)) {
    podium(s, owned)
    s.parts.push(...towerParts())
  } else return
  return recordProfile(lot, s.parts)
}
function rect(s: Site, x: number, z: number, u: number, v: number, bottom: number, top: number, color: number) {
  shell(
    s.b,
    s.parts,
    [
      [x, z],
      [x, v],
      [u, v],
      [u, z],
    ],
    bottom,
    top,
    color,
  )
}
function glazing(w: Wall, near: boolean, top: number, width: number) {
  const n = Math.round(w.len / width)
  const step = w.len / n
  for (let i = 0; i < n; i++) {
    const x = i * step + 0.04
    w.face('flat', i % 3 ? 0x394344 : 0x45433f, x, 3.44, step - 0.08, top - 3.54, 0.015)
    if (!near) continue
    w.face('flat', 0x545852, x, top - 0.78, step - 0.08, 0.66, 0.024)
    w.face('flat', 0x4e4640, x, top - 0.865, step - 0.08, 0.084, 0.024)
    if (i % 5 === 2) {
      w.face('flat', bronze, x, 5.54, step - 0.08, 0.08, 0.035)
      w.ledge(0xb89970, x + 0.1, 4.43, 0.035, 0.41, 0.082, 0.055)
    }
  }
}
function booth(s: Site) {
  // The 6.31 m roof returns end several metres short of the old
  // block outline. The three boxes north of it are planters.
  const { b, near } = s
  const p: Point[] = [
    [923.45, -379.05],
    [923.45, -375.96],
    [930.5, -375.96],
    [930.5, -380.42],
    [929.82, -382.16],
    [927.42, -382.16],
  ]
  shell(b, s.parts, p, 1.8, 6.12, bronze)
  for (let i = 0; i < p.length; i++) {
    const w = new Wall(b, ...p[i], ...p[(i + 1) % p.length])
    glazing(w, near, 6.05, 1.1)
    w.ledge(0x796e5f, w.len / 2, 6.18, w.len + 0.27, 0.21, 0.55, 0.09)
  }
  shell(
    b,
    s.parts,
    [
      [923.14, -379.19],
      [923.14, -375.65],
      [930.84, -375.65],
      [930.84, -380.51],
      [930.04, -382.52],
      [927.32, -382.52],
    ],
    6.12,
    6.31,
    bronze,
    0x675f51,
  )
  for (let i = 0; i < 3; i++) {
    const x = 924.7 + i * 1.82
    rect(s, x - 0.81, -386, x + 0.81, -384.7, 2.71, 4.14, 0xbebcaf)
    b.solid('crown', 0x657133, x, 4.18, -385.35, 1.6, 0.46, 1.2)
    if (!near) continue
    const y = i === 1 ? 6.46 : 6.89
    b.post(0x785e46, x, 4.16, -385.35, y - 4.16, 0.125)
    for (let k = 0; k < 12; k++) {
      const angle = (k * Math.PI) / 6
      b.rod(
        0x415428,
        [x, y, -385.35],
        [x + 0.69 * Math.cos(angle), y + 0.32 * Math.cos(5 * angle), -385.35 + 0.69 * Math.sin(angle)],
        0.093,
      )
    }
  }
  if (typeof document !== 'undefined')
    urbanTrees(b, [
      [923.35, -387.45, 8.8],
      [930.35, -387.45, 9.4],
    ])
}
function podium(s: Site, owned: MeshLambertMaterial[]) {
  const { b, near } = s
  const { x, z, pitch } = vistaArcade
  const last = 5 * pitch
  shell(b, s.parts, vistaDeck(), lintel, 9.96, arcade)
  b.quad(
    'flat',
    0x9a8a78,
    [x - 0.52, lintel, z - 0.52],
    [x + last + 0.52, lintel, z - 0.52],
    [x + last + 0.52, lintel, z + last + 0.52],
    [x - 0.52, lintel, z + last + 0.52],
  )
  s.parts.push(core())
  glazing(new Wall(b, 960.69, -386.12, 942.43, -386.12), near, 8.26, 1.18)
  glazing(new Wall(b, 942.43, -386.12, 942.43, -368.1), near, 8.26, 1.18)
  for (let i = 0; i <= 5; i++) {
    const u = x + i * pitch,
      v = z + i * pitch
    rect(s, u - 0.52, z - 0.52, u + 0.52, z + 0.31, 0.28, lintel, arcade)
    if (i) rect(s, x - 0.52, v - 0.52, x + 0.31, v + 0.52, 0.28, lintel, arcade)
    if (i === 5) break
    jacksonArch(new Wall(b, u + pitch - 0.52, z - 0.52, u + 0.52, z - 0.52), near, arcade)
    jacksonArch(new Wall(b, x - 0.52, v + 0.52, x - 0.52, v + pitch - 0.52), near, arcade)
    if (near) {
      b.box(0x9d9082, u, lintel - 0.05, z + 3.12, 0.23, 0.14, 5.62)
      b.box(0x9d9082, x + 3.12, lintel - 0.05, v, 5.62, 0.14, 0.23)
    }
  }
  if (!near || typeof document === 'undefined') return
  const key = 'vista-north-lettering'
  if (!b.materials[key]) {
    artwork(b, key, 256, 48, (g) => {
      g.fillStyle = 'white'
      g.font = '36px Arial'
      g.fillText('vista', 36, 35)
      g.font = 'bold 36px Arial'
      g.fillText('North', 111, 35)
    })
    const m = b.materials[key] as MeshLambertMaterial
    m.vertexColors = true
    owned.push(m)
  }
  new Wall(b, x + pitch, z - 0.52, x, z - 0.52).face(key, 0xf8f6ec, 1.57, 8.43, 2.95, 0.55, 0.025)
}

export { isVistaNorth }
function core(): Part {
  return {
    p: [
      [942.43, -386.12],
      [942.43, -368.1],
      [960.69, -368.1],
      [960.69, -386.12],
    ],
    base: 0.28,
    top: lintel,
  }
}
function towerParts(): Part[] {
  return [
    {
      p: [
        [938.79, -392.9],
        [938.79, -367.28],
        [964.41, -367.28],
        [964.41, -392.9],
      ],
      base: 9.96,
      top: 80.4,
    },
    {
      p: [
        [947.6, -384.6],
        [947.6, -375.6],
        [955.6, -375.6],
        [955.6, -384.6],
      ],
      base: 80.4,
      top: 86.5,
    },
  ]
}
// Render these floors once in the persistent skyline. The block renderer
// supplies the arcade and takes the same upper volumes for collision.
export function vistaSkyline(b: Batch) {
  const [{ p, base, top }, cap] = towerParts()
  const support = core()
  // The solid interior supports the tower even when the street tile is out of range.
  shell(b, [], support.p, support.base, base, bronze)
  vistaFloors(b, { p, base, top }, cap, 23)
}

export function vistaFloors(b: Batch, { p, base, top }: Part, cap: Part, count: number) {
  shell(b, [], p, base, top, stone)
  shell(b, [], cap.p, cap.base, cap.top, 0xb4ac9f)
  // USGS returns repeat every 3.04 m. Keep railings as flat bands.
  for (let side = 0; side < 4; side++) {
    const w = new Wall(b, ...p[side], ...p[(side + 1) % 4])
    for (let level = 0; level < count; level++) {
      const y = base + level * Math.min(3.04, (top - base) / count)
      const bays = Math.round(w.len / 3.2)
      for (let j = 0; j < bays; j++) {
        const u = (j * w.len) / bays + 0.28
        const glass = [0x60656c, 0x56595e, 0x65686f, 0x7b7c7b, 0x52585e][(level * level + 3 * j + side) % 5]
        w.face('flat', glass, u, y + 0.63, 2.64, 1.93, 0.022)
        w.face('flat', stone, u + 1.3, y + 0.63, 0.058, 1.93, 0.038)
        w.face('flat', stone, u, y + 2.08, 2.64, 0.048, 0.039)
      }
      for (const u of w.len > 50 ? [0.52, 11, 21, w.len - 27, w.len - 17, w.len - 6.52] : [0.52, w.len - 6.52]) {
        w.ledge(0xaba396, u + 3, y, 6, 0.21, 2.13, 1.03)
        w.face('flat', 0x8d8981, u, y, 6, 1.12, 2.08)
        w.face('flat', 0x504e4e, u, y + 1.12, 6, 0.082, 2.08)
        for (const end of [u, u + 6]) {
          b.quad(
            'flat',
            0x969085,
            w.pt(end, y, 0),
            w.pt(end, y, 2.08),
            w.pt(end, y + 1.12, 2.08),
            w.pt(end, y + 1.12, 0),
          )
        }
      }
    }
    w.ledge(0xb6ad9d, w.len / 2, top - 0.12, w.len + 0.21, 0.31, 0.24)
  }
}
