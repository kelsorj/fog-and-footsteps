import type { MeshLambertMaterial } from 'three'
import { Wall, type Batch, type Building } from './geometry'
import { arch, hip, iron, ivory, point, ridge, roundel, shell, slate, volume, windowPane, type Part } from './houseDetails'
import { entry, hood, shopWindow } from './judahShops'
import { recordProfile } from './surveyLevels'
import { lettering } from './waterfrontGeometry'

// Elevations in the game's USGS datum. Keep the original footprint for the
// foundation, including the projecting vestibule and the recessed gym wall.
function folsom(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const { p } = lot
  const stucco = 0xeadbc3, stone = 0xc29f78, tiles = 0x945539
  const door = new Wall(b, ...p[2], ...p[3])
  const u = door.len / 2
  const floor = b.at(...point(door, u, 0))
  shell(b, parts, p, lot.base - 1, 40.6, stucco, 0x99948b)
  ridge(door, u - 6.6, u + 6.6, 40.6, 44.1, 26, tiles, stucco, false, -1.24)
  for (let i = 1; i <= 7; i++) {
    parts.push(volume(door, u, -13.62, 13.2 * (1 - (i - 0.5) / 7), 24.76, 40.6, 40.6 + i * 0.5))
  }
  const tower = volume(door, u, -2, door.len, 4, 40.6, 47.1)
  shell(b, parts, tower.p, tower.base, tower.top, stucco)
  hip(door, door.len, 4, tower.top, 1.55, tiles)
  parts.push({ ...tower, base: tower.top, top: 48.65 })
  for (const [i, j] of [[1, 2], [2, 3], [0, 1], [3, 0]]) {
    const side = new Wall(b, ...tower.p[i], ...tower.p[j])
    side.ledge(ivory, side.len / 2, 46.93, side.len + 0.12, 0.17, 0.22)
    side.face('flat', iron, side.len / 2 - 0.44, 44.87, 0.88, 1.38, 0.025)
    if (near) for (let k = 0; k < 9; k++)
      side.ledge(0x887668, side.len / 2, 44.94 + k * 0.15, 0.88, 0.055, 0.1, 0.06)
  }
  arch(door, u, floor - 0.21, 1.06, 2.93, 1.03, 0.06, stone, 0x48261e)
  door.ledge(stone, u, floor + 2.65, 2.26, 0.16, 0.26, 0.11)
  door.ledge(iron, u, floor + 1.23, 0.04, 2.66, 0.08, 0.084)
  roundel(door, u, 42.08, 0.71, 20, 0.09)
  for (const i of [0, 4]) {
    const side = new Wall(b, ...p[i], ...p[i + 1])
    const x = i === 0 ? side.len - 1.9 : 1.95
    arch(side, x, 37.17, 0.53, 1.54, 0.59, 0.055, stone, slate)
    side.ledge(ivory, side.len / 2, 40.48, side.len, 0.16, 0.22)
    if (near) {
      side.ledge(iron, x, 38.06, 0.048, 1.86, 0.075, 0.07)
      side.ledge(iron, x, 38.71, 1.1, 0.07, 0.075, 0.07)
    }
  }
  if (near) {
    for (let i = 0; i <= 6; i++) {
      const t = i * Math.PI / 6
      b.rod(stone, door.pt(u, floor + 2.73, 0.12), door.pt(u + Math.cos(t), floor + 2.73 + Math.sin(t), 0.12), 0.055)
    }
    for (const x of [0.36, door.len - 0.36]) roundel(door, x, 39.97, 0.19, 10, 0.045)
    for (let i = 0; i < 8; i++) {
      const t = Math.PI * i / 4
      b.rod(stone, door.pt(u, 42.08, 0.14), door.pt(u + 0.7 * Math.cos(t), 42.08 + 0.7 * Math.sin(t), 0.14), 0.065)
    }
    for (const x of [u - 0.11, u + 0.11]) door.ledge(stone, x, floor + 1.12, 0.05, 0.41, 0.1, 0.12)
  }
  return recordProfile(lot, parts)
}

function cortland(b: Batch, lot: Building, near: boolean) {
  const parts: Part[] = []
  const w = new Wall(b, ...lot.p[2], ...lot.p[3])
  const blue = 0x49778b
  shell(b, parts, lot.p, lot.base - 0.9, 21.24, 0xdeab8a)
  ridge(w, 0, w.len, 21.24, 22.92, 58, 0x969998, 0xdeab8a, false, -3)
  for (let i = 0; i < 4; i++) parts.push(volume(w, w.len / 2, -30.5, 14 - i * 3.6, 55, 21.24, 21.66 + i * 0.42))
  w.ledge(blue, w.len / 2, 21.12, w.len, 0.27, 0.16)
  w.face('flat', blue, 7, lot.base - 0.6, w.len - 7, 2.69, 0.02)
  w.face('flat', 0xb57959, 0.38, 13.65, 4.08, 4.02, 0.03)
  shopWindow(w, 2.42, 4.1, 17.68, 19.07, 3, ivory)
  roundel(w, 2.42, 20, 0.63, 16, 0.04)
  entry(w, 5.95, 2.19, 2.79, ivory)
  if (near) for (let j = -6; j <= 6; j++) w.ledge(ivory, 5.95 + j * 0.16, 14.84, 0.04, 2.66, 0.06, 0.14)
  for (let i = 0; i < 3; i++) windowPane(w, 5.95, 16.13 + 1.43 * i, 2.18, 1.43, 3, 0, iron)
  for (let i = 0; i < 4; i++) {
    const x = 8.65 + i * 1.86
    for (const y of [15.21, 18.95]) windowPane(w, x, y, 1.22, 1.48, 2)
    if (near) for (let j = -3; j <= 3; j++) w.ledge(ivory, x + 0.15 * j, 15.95, 0.033, 1.48, 0.05, 0.11)
  }
  if (near) for (let j = 0; j < 19; j++) w.face('flat', 0x9b694e, 0.38, 13.79 + j * 0.2, 4.08, 0.025, 0.055)
  return recordProfile(lot, parts)
}

function sign(w: Wall, owned: MeshLambertMaterial[], key: string, text: string, u: number, y: number, width: number) {
  if (typeof document === 'undefined') return
  lettering(w.b, key, text, '#9b252b')
  owned.push(w.b.materials[key] as MeshLambertMaterial)
  w.face(key, 0xffffff, u, y, width, width / 10, 0.069)
}

function valencia(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const parts: Part[] = []
  const w = new Wall(b, ...lot.p[7], ...lot.p[8])
  shell(b, parts, lot.p, lot.base - 1, 27.65, 0xeeeae4, 0xc1bdb4)
  ridge(w, 0.5, 18.1, 27.65, 29.48, 26, 0xafa99e, 0xddd6c9, false, -1.1)
  parts.push(volume(w, 9.3, -13.55, 12, 24.9, 27.65, 28.55), volume(w, 9.3, -13.55, 4, 24.9, 28.55, 29.48))
  w.ledge(ivory, w.len / 2, 27.52, w.len, 0.2, 0.38)
  for (const [l, r] of [[0.32, 4.21], [7.19, 11.9], [12.31, 18.76]]) {
    shopWindow(w, (l + r) / 2, r - l, 21.56, 25.09, 4, 0x242323)
    w.ledge(0xb69265, (l + r) / 2, 25.13, r - l + 0.16, 0.12, 0.14, 0.07)
  }
  entry(w, 5.72, 2.54, 3.94, 0x755541)
  if (near) {
    sign(w, owned, 'valencia-motorcycles', 'SAN FRANCISCO', 3.82, 25.91, 3.8)
    // A tank, saddle, engine, fork and wheels above the display bays.
    w.ledge(iron, 11.48, 26.66, 1.27, 0.16, 0.08, 0.09)
    w.ledge(iron, 12.62, 26.81, 1.03, 0.4, 0.1, 0.1)
    w.ledge(iron, 12.18, 26.2, 0.78, 0.61, 0.09, 0.1)
    for (let i = 0; i < 4; i++) w.ledge(0x999894, 12.18, 26.06 + i * 0.11, 0.8, 0.04, 0.05, 0.16)
    b.rod(iron, w.pt(13.37, 26.91, 0.11), w.pt(13.05, 27.15, 0.11), 0.09)
    b.rod(iron, w.pt(10.26, 25.71, 0.17), w.pt(12.4, 25.55, 0.17), 0.16)
    for (const x of [10.78, 14.28]) {
      const rim = (i: number) => w.pt(x + 0.72 * Math.cos(i * Math.PI / 10), 25.98 + 0.72 * Math.sin(i * Math.PI / 10), 0.1)
      for (let i = 0; i < 20; i++) b.rod(iron, rim(i), rim(i + 1), 0.11)
    }
    for (const [x, y, x1, y1] of [[10.78,25.98,11.69,26.68],[11.69,26.68,12.45,25.96],[12.45,25.96,13.37,26.91],[13.37,26.91,14.28,25.98],[11.69,26.68,13.37,26.91],[10.78,25.98,12.45,25.96]])
      b.rod(iron, w.pt(x, y, 0.11), w.pt(x1, y1, 0.11), 0.12)
  }
  return recordProfile(lot, parts)
}

function sanBruno(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const parts: Part[] = []
  const { p } = lot
  const office = new Wall(b, ...p[0], ...p[1])
  const side = new Wall(b, ...p[1], ...p[2])
  const gym = new Wall(b, ...p[2], ...p[3])
  shell(b, parts, p, lot.base - 0.9, 26.1, 0xe9e5dc, 0xcececb)
  hood(office, parts, office.len + 0.32, office.len / 2, 23.18, 0.23, 0.79, ivory)
  hood(side, parts, side.len, side.len / 2, 23.18, 0.23, 0.77, ivory)
  shopWindow(office, office.len / 2, 4.5, 21.24, 22.86, 4)
  entry(side, 1.05, 1.17, 2.66, iron)
  shopWindow(side, 2.93, 1.91, 21.24, 22.86, 2)
  shopWindow(gym, 3.12, 3.37, 21.57, 23.28, 3)
  gym.face('flat', 0x352730, 6.35, 20.21, 4.3, 4.55, 0.028)
  gym.ledge(iron, 8.5, 24.76, 4.51, 0.12, 0.24, 0.07)
  if (near) {
    sign(gym, owned, 'san-bruno-gym', 'AB MIXED MARTIAL ARTS', 0.85, 24.93, 9.74)
    for (let j = 1; j < 27; j++) gym.face('flat', 0x45343d, 6.35, 20.22 + j * 0.166, 4.3, 0.022, 0.04)
  }
  return recordProfile(lot, parts)
}

export function southernFronts(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const { id, p } = lot
  if (id === '0008453' && p.length === 21 && p[0][0] === -1164.06) return folsom(b, lot, near)
  if (id === '0002912' && p.length === 4 && p[0][0] === -855.28) return cortland(b, lot, near)
  if (id === '0001380' && p.length === 9 && p[0][0] === -1693.05) return valencia(b, lot, near, owned)
  if (id === '0008609' && p.length === 8 && p[0][0] === -569.52) return sanBruno(b, lot, near, owned)
}
