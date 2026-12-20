import type { MeshLambertMaterial } from 'three'
import { Wall, type Batch, type Building } from './geometry'
import { arch, bay, garage, iron, ivory, panel, point, railing, ridge, shell, volume, windowPane, type Part } from './houseDetails'
import { entry, hood, shopWindow } from './judahShops'
import { portalSteps, type Access } from './portalSteps'
import { recordProfile } from './surveyLevels'
import { artwork } from './waterfrontGeometry'

// Jersey Street. The higher roof runs across the front reading room.
// The narrower rear wing occupies only the stem of the survey polygon.
function library(b: Batch, lot: Building, near: boolean, access?: Access) {
  const w = new Wall(b, ...lot.p[1], ...lot.p[2])
  const u = w.len / 2, y = 69.94
  const stone = 0xd2b9a4, trim = 0xe1cdb6, bronze = 0x564439
  const parts: Part[] = []
  shell(b, parts, lot.p, lot.base - 1.8, 79.31, stone)
  ridge(w, 0, w.len, 79.31, 82.1, 16.1, 0x504739, stone, true, 0.52)
  for (let i = 0; i < 7; i++)
    parts.push(volume(w, u, -8.05, w.len, 16.1 * (7 - i) / 7, 79.31, 79.31 + (82.1 - 79.31) * (i + 1) / 7))
  for (const [h, width, depth] of [[72.79, 0.2, 0.24], [73.12, 0.08, 0.17], [78.7, 0.12, 0.24], [79.06, 0.24, 0.52]])
    w.ledge(trim, u, h, w.len, width, depth)
  for (let i = -2; i <= 2; i++) {
    const x = u + i * 2.8
    windowPane(w, x, 74.58, 2.11, 3.73, 2, 0.03, bronze)
    w.ledge(trim, x, 78.33, 2.36, 0.13, 0.25)
    if (i) windowPane(w, x, 70.72, 0.95, 1.44, 1, 0, bronze)
    if (near) {
      for (const v of [-0.49, 0.49]) w.ledge(trim, x + v, 76.4, 0.031, 3.58, 0.05, 0.1)
      for (const h of [75.4, 76.18, 77.72]) w.ledge(trim, x, h, 1.99, 0.033, 0.05, 0.1)
    }
  }
  w.ledge(trim, u, 74.42, 14.2, 0.19, 0.24)
  w.face('flat', trim, u - 1.67, y, 3.34, 4.35, 0.16)
  w.face('flat', bronze, u - 1.03, y, 2.06, 2.69, 0.2)
  for (const d of [-1, 1]) {
    w.face('flat', 0x22313a, u + d * 0.49 - 0.41, y + 0.39, 0.82, 2.12, 0.22)
    w.ledge(0xb3965e, u + d * 0.12, y + 1.14, 0.045, 0.46, 0.06, 0.27)
    w.ledge(trim, u + d * 1.42, y + 2.08, 0.36, 4.16, 0.3, 0.25)
    const end = w.pt(u + d * 1.82, 74.12, 0.39)
    const peak = w.pt(u, 74.78, 0.39)
    b.triangle('flat', stone, w.pt(u, 74.12, 0.39), end, peak)
    b.rod(trim, end, peak, 0.19)
    const x = u + d * 5.94
    const bed = volume(w, x, 1.74, 7.9, 3.46, lot.base - 1.5, y - 0.19)
    shell(b, parts, bed.p, bed.base, bed.top, 0xaf8b6a, 0x516238)
    w.ledge(trim, x, bed.top, 7.93, 0.12, 0.28, 3.42)
    if (near) railing(w, x, bed.top, 7.88, 3.42)
  }
  w.ledge(trim, u, 74.12, 3.72, 0.21, 0.46, 0.27)
  if (near) for (let i = 0; i < 48; i++) w.ledge(bronze, 0.28 + i * 0.41, 79.17, 0.12, 0.15, 0.48, 0.21)
  // Top surface of the landing is traversable. Wall colliders only close its sides.
  w.ledge(stone, u, y - 0.78, 3.98, 1.56, 1.46, 0.73)
  if (access) access.colliders.push(access.walker.box(...w.pt(u, y - 0.1, 0.73), 3.98, 0.2, 1.46, w.yaw))
  portalSteps(panel(w, u - 1.99, u + 1.99, 1.46), y, 2.18, near, access, [0.08, 3.9], 0x968d82)
  return recordProfile(lot, parts)
}

// Castro Street has two display bays under separate fabric canopies.
// The curved parapet and the side sign face different approaches.
function pharmacy(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const w = new Wall(b, ...lot.p[0], ...lot.p[1])
  const side = new Wall(b, ...lot.p[1], ...lot.p[2])
  const parts: Part[] = []
  const u = 10.96, beige = 0xefe3ce, trim = 0xd1bea5, shade = 0x605959
  shell(b, parts, lot.p, lot.base - 1, 67.49, beige, 0xa6a19b)
  for (const [x, width] of [[3.52, 6.44], [u, 7.24]]) {
    shopWindow(w, x, width, 62.11, 64.54, 6, 0x31343a)
    const l = x - width / 2, r = x + width / 2
    b.quad('flat', shade, w.pt(l, 64.57, 1.46), w.pt(r, 64.57, 1.46), w.pt(r, 65.62), w.pt(l, 65.62))
    hood(w, parts, width, x, 64.43, 0.16, 1.58, shade)
    if (near) for (let j = 0; j <= 4; j++)
      b.rod(0x827c79, w.pt(l, 64.59 + j * 0.26, 1.47 - j * 0.36), w.pt(r, 64.59 + j * 0.26, 1.47 - j * 0.36), 0.045)
  }
  if (near) for (const x of [0, 6.65, 14.57])
    for (let j = 0; j < 3; j++) w.face('flat', 0x63778c, x + 0.18 * j, 63.42 + (j % 2) * 0.18, 0.17, 0.17, 0.27)
  entry(w, u, 2.41, 2.52, iron, 0.12)
  w.ledge(trim, 3.43, 67.43, 6.86, 0.23, 0.29)
  for (const x of [6.97, 14.88]) {
    w.ledge(beige, x, 65.12, 0.63, 6.52, 0.41)
    w.ledge(trim, x, 68.39, 0.74, 0.14, 0.57)
    for (const d of [-1, 1]) b.rod(trim, w.pt(x - 0.29, 67.55 - d * 0.28, 0.24), w.pt(x + 0.29, 67.55 + d * 0.28, 0.24), 0.105)
  }
  const parapet = volume(w, u, -0.82, 7.91, 1.64, 67.49, 68.18)
  shell(b, parts, parapet.p, parapet.base, parapet.top, beige)
  const arc = (i: number) => w.pt(u - 3.59 * Math.cos(i * Math.PI / 24), 68.17 + 1.27 * Math.sin(i * Math.PI / 24), 0.03)
  for (let j = 0; j < 24; j++) {
    b.triangle('flat', beige, w.pt(u, 68.17, 0.03), arc(j), arc(j + 1))
    b.rod(trim, arc(j), arc(j + 1), 0.14)
    if (near && j % 2) b.rod(trim, w.pt(u, 68.17, 0.07), arc(j), 0.047)
  }
  for (let k = 1; k <= 5; k++)
    parts.push(volume(w, u, -0.07, 7.18 * Math.cos((k - 1) * Math.PI / 10), 0.24, 68.18, 68.17 + 1.27 * Math.sin(k * Math.PI / 10)))
  for (const h of [66.77, 67.94]) w.ledge(trim, u, h, 7.41, 0.13, 0.36)
  for (let k = 0; k < 7; k++) {
    const x = k * 6.47 + 0.34
    side.ledge(beige, x, 63.92, 0.38, 7.35, 0.3)
  }
  side.ledge(trim, side.len / 2, 67.43, side.len, 0.16, 0.34)
  side.face('flat', 0xaaa096, 34.5, b.at(...point(side, 35, 0)) - 0.16, 1.56, 2.65, 0.03)
  if (near && typeof document !== 'undefined') {
    const key = artwork(b, 'castro-pharmacy', 768, 144, g => {
      g.fillStyle = '#b32237'
      g.font = 'italic bold 136px Georgia'
      g.textAlign = 'center'
      g.fillText('Walgreens', 384, 109, 756)
    })
    owned.push(b.materials[key] as MeshLambertMaterial)
    w.face(key, 0xffffff, u - 3.1, 65.57, 6.2, 1.13, 0.07)
    side.face(key, 0xffffff, 0.78, 65.56, 5.35, 1.02, 0.06)
  }
  return recordProfile(lot, parts)
}

// Diamond Street. The paired bays start a full floor above the gates.
function diamond(b: Batch, lot: Building, near: boolean) {
  const { p } = lot
  const parts: Part[] = []
  const w = new Wall(b, ...p[2], ...p[9])
  const blue = 0xc8d6d7
  shell(b, parts, [...p.slice(0, 3), ...p.slice(9)], 70.35, 74.64, 0x95a5a5)
  shell(b, parts, p, 74.64, 81.31, blue)
  garage(w, 4.23, 71.81, 4.58, 0xcda891, true)
  for (const u of [0.92, w.len - 0.94]) {
    w.face('flat', 0x332d2a, u - 0.87, 71.51, 1.74, 3.11, 0.035)
    if (near) for (let j = -5; j <= 5; j++) w.ledge(iron, u + j * 0.145, 73.14, 0.039, 2.71, 0.075, 0.065)
  }
  if (near) for (let j = 0; j < 13; j++) w.face('flat', 0x6d8283, 1.82, 72.06 + 0.19 * j, w.len - 3.64, 0.021, 0.014)
  for (let i = 2; i < 9; i++) {
    const wall = new Wall(b, ...p[i], ...p[i + 1])
    for (const y of [75.51, 78.55]) windowPane(wall, wall.len / 2, y, i === 5 ? 2.31 : wall.len - 0.16, 1.65, i === 5 ? 2 : 1, 0, 0x414348)
    wall.ledge(ivory, wall.len / 2, 81.24, wall.len, 0.12, 0.12)
  }
  return recordProfile(lot, parts)
}

function cornerShop(b: Batch, lot: Building, near: boolean) {
  const { p } = lot
  const parts: Part[] = []
  const w = new Wall(b, ...p[10], ...p[11])
  const blue = 0x197e95, white = 0xeeeef0
  // Carry the upstairs corner around the return above the awning.
  const corner = point(w, -0.87, 0)
  shell(b, parts, [...p.slice(0, 6), corner, p[11]], 46.56, 56.75, white)
  const panes = bay(w, [[-1.68, 0], [-1.1, 0.69], [0.27, 0.69], [0.84, 0]], 51.91, 57.02, white, parts)
  for (const pane of panes) windowPane(pane, pane.len / 2, 52.67, pane.len - 0.12, 2.14, 1)
  const shop = panel(w, -0.87, 5.64, 0.035)
  shop.face('flat', blue, 0, 47.03, shop.len, 4.57)
  shopWindow(shop, 1.31, 2.36, 48.12, 50.22, 1, blue)
  shopWindow(shop, 5.21, 2.36, 48.12, 50.22, 1, blue)
  entry(shop, 3.26, 1.49, 2.74, 0x16485b)
  windowPane(shop, shop.len / 2, 50.24, shop.len, 1.29, 11, 0, blue)
  for (let j = 0; j < 11; j++)
    shop.face('flat', 0xbed2d7, j * shop.len / 11 + 0.047, 50.33, shop.len / 11 - 0.094, 1.11, 0.09)
  for (const x of [1.31, 5.21]) shop.ledge(0xa37b57, x, 48.23, 2.24, 0.075, 0.28, 0.16)
  shop.ledge(blue, shop.len / 2, 51.63, shop.len + 0.1, 0.18, 0.4, 0.16)
  entry(w, 6.2, 0.97, 2.72, iron)
  for (const x of [2.91, 4.03, 5.97]) windowPane(w, x, 52.6, 1.05, 2.2, 1)
  w.ledge(iron, 3.47, 52.49, 2.51, 0.15, 0.55, 0.26)
  if (near) {
    railing(w, 3.47, 52.55, 2.43, 0.5)
    for (let j = 0; j < 5; j++)
      b.solid('crown', 0x406032, ...w.pt(2.62 + j * 0.42, 52.87, 0.27), 0.47, 0.74, 0.34)
  }
  const side = new Wall(b, ...p[5], ...corner)
  for (const x of [4.1, 7.28, 10.46]) windowPane(side, x, 52.66, 1.12, 2.08, 1)
  w.ledge(iron, w.len / 2, 56.76, w.len, 0.13, 0.16)
  side.ledge(iron, side.len / 2, 56.76, side.len, 0.13, 0.16)
  return recordProfile(lot, parts)
}

// Survey heights step down along Clipper. Looking north, the first gable
// is the yellow house immediately to the right of the charcoal garage.
function clipper(b: Batch, lot: Building, near: boolean, w: Wall, eave: number, peak: number, color: number, access?: Access) {
  const parts: Part[] = []
  const u = w.len / 2, depth = lot.id === '0114823' ? 8.3 : 9.2
  if (lot.id === '0114823') {
    shell(b, parts, lot.p, lot.base - 0.9, 108.27, color)
    shell(b, parts, [...lot.p.slice(0, 3), point(w, 0, 0), ...lot.p.slice(5)], 108.27, eave, color)
  } else shell(b, parts, lot.p, lot.base - 0.9, eave, color)
  ridge(w, 0, w.len, eave, peak, depth, 0x5e5c59, color, false, 0.27)
  for (let j = 0; j < 6; j++)
    parts.push(volume(w, u, -depth / 2, w.len * (6 - j) / 6, depth, eave, eave + (peak - eave) * (j + 1) / 6))
  for (const x of [0, w.len]) b.rod(ivory, w.pt(x, eave, 0.33), w.pt(u, peak, 0.33), 0.16)
  w.ledge(ivory, u, eave - 1.27, w.len, 0.16, 0.32)
  windowPane(w, u, eave - 0.71, 2.32, 1.72, 3, 0.31)
  if (near) {
    for (const x of [0.22, u, w.len - 0.22]) w.ledge(ivory, x, (x === u ? peak : eave) - 0.14, 0.11, 0.44, 0.46, 0.21)
    for (let j = 0; j < 26; j++) w.face('flat', color, 0, eave - 4.97 + j * 0.176, w.len, 0.016, 0.011, undefined, 0.76)
  }
  if (lot.id === '0149166') {
    const y = 109.2, door = 4.3
    for (const x of [0.87, 2.49]) windowPane(w, x, y + 0.31, 1.42, 2.22, 1)
    w.face('flat', ivory, door - 0.62, y, 1.24, 2.5, 0.05)
    w.face('flat', 0x9e3441, door - 0.52, y, 1.04, 2.38, 0.08)
    w.ledge(0xdcb171, door - 0.38, y + 1.1, 0.1, 0.1, 0.09, 0.13)
    windowPane(w, 5.54, y + 1.56, 0.77, 0.83, 1)
    hood(w, parts, 3.03, 4.55, y + 2.6, 0.16, 1.3, ivory)
    for (const x of [3.23, 5.86]) b.post(ivory, ...w.pt(x, y, 1), 2.61, 0.12)
    w.ledge(color, 4.55, y - 1.19, 2.93, 2.38, 1.18, 0.59)
    railing(w, 5.53, y, 0.92, 1.14)
    if (access) access.colliders.push(access.walker.box(...w.pt(4.55, y - 0.1, 0.59), 2.93, 0.2, 1.18, w.yaw))
    portalSteps(panel(w, door - 0.74, door + 0.74, 1.18), y, 2.01, near, access, undefined, 0x737978)
  } else if (lot.id === '0114823') {
    // This enclosed porch projects beyond the front wall of the attic.
    const porch = new Wall(b, ...lot.p[3], ...lot.p[4])
    windowPane(porch, porch.len / 2, 106.18, 3.56, 1.51, 3)
    porch.ledge(ivory, porch.len / 2, 108.1, porch.len, 0.15, 0.27)
    entry(w, 4.91, 1.18, 3.43, 0x32455c)
    windowPane(w, 5.83, 105.94, 0.57, 1.65, 1)
  } else {
    entry(w, 1.14, 1.23, 2.53, 0x5f584f)
    windowPane(w, u + 0.9, eave - 3.93, 2.91, 2.12, 3)
    hood(w, parts, 2.14, 1.18, eave - 1.76, 0.22, 0.88, ivory)
    if (near) for (const x of [0.26, 2.1]) b.post(ivory, ...w.pt(x, eave - 5.52, 0.67), 3.76, 0.12)
  }
  return recordProfile(lot, parts)
}

function clipperGarage(b: Batch, lot: Building) {
  const parts: Part[] = []
  const w = new Wall(b, ...lot.p[3], ...lot.p[0])
  const gray = 0x58595e, dark = 0x26272a
  shell(b, parts, lot.p, lot.base - 0.6, 115.23, gray)
  shell(b, parts, [point(w, 0, -4.2), point(w, w.len, -4.2), lot.p[1], lot.p[2]], 115.23, 118.23, gray)
  const upper = panel(w, 0, w.len, -4.2)
  for (const x of [1.7, 5.08]) windowPane(upper, x, 115.69, 2.25, 1.58, 2, 0, dark)
  arch(w, 6.11, 108.36, 1.4, 2.21, 0.53, 0.08, gray, dark)
  arch(w, 1.23, 110.02, 0.99, 2.53, 0.5, 0.07, gray, dark)
  windowPane(w, 3.11, 109.89, 1.49, 1.21, 1, 0, dark)
  windowPane(w, 3.68, 112.36, 0.92, 0.88, 1, 0, dark)
  const projection = volume(w, 6.11, 0.42, 3.62, 0.86, 111.24, 115.32)
  shell(b, parts, projection.p, projection.base, projection.top, gray)
  windowPane(w, 6.11, 111.93, 3.11, 1.84, 3, 0.87, dark)
  return recordProfile(lot, parts)
}

export function noeFronts(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[], access?: Access) {
  const { id, p } = lot
  if (id === '0007796' && p.length === 10 && p[0][0] === -2976.56) return library(b, lot, near, access)
  if (id === '0005487' && p.length === 4 && p[0][0] === -2870.27) return pharmacy(b, lot, near, owned)
  if (id === '0025460' && p.length === 16 && p[0][0] === -3046.33) return diamond(b, lot, near)
  if (id === '0079152' && p.length === 12 && p[0][0] === -2581.19) return cornerShop(b, lot, near)
  if (id === '0149166' && p.length === 6 && p[0][0] === -3246.26) return clipper(b, lot, near, new Wall(b, ...p[4], ...p[5]), 113.36, 116.43, 0xf4d69a, access)
  if (id === '0149305' && p.length === 6 && p[0][0] === -3241.79) return clipper(b, lot, near, new Wall(b, ...p[3], ...p[4]), 112.09, 115.22, 0xaeb6ae)
  if (id === '0152500' && p.length === 6 && p[0][0] === -3235.48) return clipper(b, lot, near, new Wall(b, ...p[5], ...p[0]), 110.56, 113.91, 0x9fc6d3)
  if (id === '0114823' && p.length === 9 && p[0][0] === -3229.86) return clipper(b, lot, near, panel(new Wall(b, ...p[5], ...p[6]), -3.8, 2.37, 0), 109.45, 112.61, 0x4b6276)
  if (id === '0146625' && p.length === 4 && p[0][0] === -3253.59) return clipperGarage(b, lot)
}
