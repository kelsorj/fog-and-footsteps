import { type Batch, type Building, type Point, roof as cover, Wall } from './geometry'
import { arch, garage, hip, iron, ivory, panel, point, railing, ridge, shell, shrub, slate, stair, volume, windowPane, type Part } from './houseDetails'
import { driveway } from './forestView'
import { paving } from './houseFronts'
import { entry } from './judahShops'
import type { Access } from './portalSteps'
import { block, gate, stoop } from './surveyDetails'
import { recordProfile } from './surveyLevels'

// North to south on the west side. Each garage and curb opening has a
// separate offset, measured from the south end of the street frontage.
type Home = [
  x: number, vertices: number, deck: number, crest: number,
  garage: number, curb: number, yard: number, paint: number, tile: number, leaf: number,
  roof: 'flat' | 'hip' | 'gableL' | 'gableR' | 'double' | 'curve',
  entry: 'bars' | 'arch' | 'open',
]
const sites = new Map<string, Home>([
  ['0103702', [-7513.86, 6, 51.25, 52.8, 2.12, 1.71, 6.83, 0xc9b496, 0x544a46, 0xd4cab9, 'hip', 'open']],
  ['0055827', [-7515.08, 7, 51.21, 51.86, 2.19, 2.19, 6.65, 0xa4b8ae, 0x5e4c48, 0x93ab9c, 'gableR', 'bars']],
  ['0062485', [-7515.02, 10, 51.15, 52.7, 1.78, 1.38, 6.87, 0x966f54, 0x85786c, 0xb07860, 'hip', 'bars']],
  ['0102842', [-7531.42, 5, 51.19, 52.09, 2.04, 2.41, 6.96, 0xe4dbcc, 0x9a948a, 0xded9ca, 'double', 'arch']],
  ['0100504', [-7516.49, 4, 51.08, 52.63, 2.05, 1.99, 6.78, 0xe4e0d9, 0x8a8a8a, 0xe7dfcf, 'hip', 'bars']],
  ['0096350', [-7532.95, 4, 50.93, 52.48, 2.16, 2.91, 6.89, 0xb4b297, 0x6a5450, 0xc9bda5, 'hip', 'arch']],
  ['0107801', [-7518.51, 6, 51.03, 51.76, 2.16, 3.34, 6.79, 0xe9d4a7, 0xa45c48, 0xdcc5a3, 'gableL', 'bars']],
  ['0099389', [-7518.92, 4, 50.89, 52.44, 2.02, 2.00, 6.86, 0xa5a7a3, 0x666c70, 0xf5f2e6, 'hip', 'bars']],
  ['0068022', [-7519.71, 8, 50.86, 51.74, 2.09, 1.98, 6.88, 0xd0c08e, 0xa05a46, 0xc8ab81, 'gableR', 'open']],
  ['0103833', [-7520.59, 4, 50.68, 51.23, 2.16, 3.36, 6.94, 0xb8a38f, 0x877668, 0x86706a, 'curve', 'open']],
  ['0100728', [-7521.36, 7, 50.6, 52.15, 1.81, 1.73, 6.92, 0xa49a90, 0x686e74, 0xb6b8b6, 'hip', 'arch']],
  ['0101068', [-7522.14, 5, 50.49, 51, 2.17, 2.21, 6.95, 0xe4dba7, 0xa8915b, 0xece5d1, 'curve', 'open']],
  ['0103210', [-7523.41, 6, 50.26, 51.81, 2.11, 2.28, 6.87, 0xbcc4a7, 0x96403c, 0xe8d9bd, 'hip', 'bars']],
  ['0051591', [-7525.24, 8, 50.22, 51.77, 1.98, 1.85, 6.93, 0xb0a69a, 0x6c564c, 0xe2d9c8, 'hip', 'open']],
  ['0062512', [-7524.95, 7, 49.67, 51.22, 2.02, 1.67, 6.95, 0xdebab1, 0x5e504c, 0xe0c8b9, 'hip', 'arch']],
  ['0073203', [-7525.63, 6, 49.97, 50.83, 2.06, 2.40, 6.91, 0xf6efdf, 0x8a8078, 0xe3daca, 'gableL', 'open']],
  ['0101883', [-7526.14, 4, 49.91, 51.46, 2.11, 1.98, 7.05, 0x949290, 0x6c7072, 0x8f908c, 'hip', 'arch']],
  ['0101854', [-7526.79, 4, 49.87, 50.81, 2.07, 2.49, 6.91, 0xd9aca0, 0x60484a, 0x8e6462, 'gableL', 'arch']],
  ['0100515', [-7527.94, 6, 49.77, 51.32, 2.02, 2.31, 6.88, 0xece9e1, 0x7c7c7a, 0xf1ece5, 'hip', 'open']],
  ['0102621', [-7528.84, 6, 49.63, 51.18, 2.03, 1.84, 6.89, 0x9a9a84, 0x54565a, 0x302b29, 'hip', 'arch']],
  ['0104220', [-7529.74, 9, 49.55, 51.1, 1.94, 1.46, 7.03, 0xd0ccae, 0x90725e, 0xecdace, 'hip', 'arch']],
  ['0051883', [-7530.43, 6, 49.35, 50.27, 2.01, 1.80, 6.98, 0xa3a29d, 0x7c7467, 0xe8e5de, 'flat', 'open']],
])

// The camera looks west. The house fronts step back by different amounts,
// so take the rear vertices from the original footprint in ring order.
function frontage(b: Batch, p: Point[]) {
  const dx = 0.107, dz = -Math.sqrt(1 - dx * dx)
  const axis = new Wall(b, ...p[0], p[0][0] + dx, p[0][1] + dz)
  const depth = p.map(([x, z]) => (axis.x - x) * dz + (z - axis.z) * dx)
  const face = Math.max(...depth)
  const corners = p.filter((_, i) => face - depth[i] <= 1.85)
    .map(([x, z]) => (x - axis.x) * dx + (z - axis.z) * dz)
  return {
    w: panel(axis, Math.min(...corners), Math.max(...corners), face),
    rear: p.filter((_, i) => face - depth[i] >= 10),
  }
}

function gridded(w: Wall, u: number, y: number, paint: number, trim: number) {
  w.face('flat', trim, u - 1.36, y - 0.3, 2.72, 2.65, 0.04)
  for (let r = 0; r < 4; r++) for (const sign of [-1, 1]) {
    w.face('flat', r === 3 ? slate : paint, u - 0.61 + sign * 0.66, y + r * 0.56, 1.22, 0.46, 0.057)
  }
}

function planting(w: Wall, u: number, d: number, tall: boolean) {
  const ground = w.b.at(...point(w, u, d))
  if (tall) {
    w.b.post(0x594333, ...w.pt(u, ground, d), 2.43, 0.092)
    for (let i = 0; i < 4; i++)
      w.b.solid('crown', 0x3c552c, ...w.pt(u + Math.sin(i * 4) * 0.36, ground + 0.86 + 0.56 * i, d), 1.02, 0.84, 0.98)
  } else shrub(w, u, d, 1.22)
}

function brickFence(w: Wall, base: number, parts: Part[], near: boolean) {
  const fence = panel(w, 0, w.len, 6.78)
  const floor = w.b.at(...point(fence, 3.7, 0))
  for (const [l, r] of [[0, 0.56], [3.56, 4.68], [6.52, w.len]]) {
    block(fence, parts, (l + r) / 2, r - l, 0.17, 0.34, base, floor + 0.63, 0x934231)
    for (const x of [l + 0.17, r - 0.17]) {
      block(fence, parts, x, 0.38, 0.22, 0.44, floor + 0.61, floor + 1.35, 0x8f3f2f)
      fence.ledge(0x793328, x, floor + 1.34, 0.45, 0.07, 0.52)
    }
    if (near) railing(fence, (l + r) / 2, floor + 0.46, r - l, 0)
  }
}

function streetHouse(b: Batch, lot: Building, near: boolean, spec: Home) {
  const [x, vertices, deck, crest, u, curb, yard, paint, tile, door, roof, entrance] = spec
  const { p, id } = lot
  if (p.length !== vertices || p[0][0] !== x) return
  const { w, rear } = frontage(b, p)
  const width = w.len
  if (width < 6.8 || width > 8.1 || rear.length < 2) return
  const ground = b.at(...point(w, u, -0.82)), base = Math.min(lot.base, ground) - 1.05
  const belt = ground + 2.67, hall = width - 1.91
  const step = entrance === 'bars' ? 0.99 : entrance === 'arch' ? 1.19 : 1.45
  const parts: Part[] = []
  const left = u - 1.39, right = u + 1.39
  const at = (x: number, d: number) => point(w, x, -d)
  const front = [at(0, 0.72), at(left, 0.72), at(left, 0.99), at(right, 0.99), at(right, 0.72),
    at(hall - 0.95, 0.72), at(hall - 0.95, step), at(hall + 0.95, step), at(hall + 0.95, 0.72), at(width, 0.72)]
  shell(b, parts, [...front, ...rear], base, belt, paint)
  const split = width * 0.5
  const rightDepth = id === '0055827' ? 0.28 : id === '0100728' ? 0.47 : 0.73
  const upper = [at(0, 0.73), at(split, 0.73), at(split, rightDepth - 0.73),
    at(width, rightDepth - 0.73), at(width, 0.73), ...rear]
  const raised = roof === 'curve' || roof === 'flat'
  const eave = deck - (raised ? 0 : 0.18)
  shell(b, parts, upper, belt, eave, paint)
  const bay = panel(w, split, width, 0.73 - rightDepth)
  const hipRoof = roof === 'hip'
  if (hipRoof) {
    hip(w, width, 4.64, eave, crest - eave, tile)
  } else if (raised) {
    w.ledge(paint, split / 2, deck, split, 0.27, 0.44, -0.56)
    block(bay, parts, bay.len / 2, bay.len, 0, 1.05, deck, crest, paint)
    bay.ledge(ivory, bay.len / 2, crest, bay.len + 0.16, 0.13, 0.37)
    if (roof === 'curve') {
      for (let i = 0; i < 12; i++) {
        const a = (i - 6) / 6, end = (i - 5) / 6
        b.rod(paint, bay.pt((a + 1) * bay.len / 2, crest - 0.12, 0.28 * (1 - a * a)),
          bay.pt((end + 1) * bay.len / 2, crest - 0.12, 0.28 * (1 - end * end)), 0.29)
      }
    }
  } else {
    const first = roof !== 'gableR'
    const gable = id === '0101854' ? 0x66504c : id === '0073203' ? 0xb3a197 : paint
    ridge(w, first ? 0 : split, first ? split : width, eave, crest, 4.45, id === '0055827' ? door : tile, gable, false)
    if (roof === 'double') ridge(w, split, width, eave, crest - 0.23, 4.45, tile, paint, false)
    else ridge(w, first ? split : 0, first ? width : split, eave, crest - 0.19, 4.45, tile, paint, true)
  }
  if (!raised) parts.push(volume(w, split, -1.92, width * 0.64, 2.1, eave, crest))
  if (['0102842', '0107801', '0073203', '0101854'].includes(id)) {
    w.ledge(paint, 0.36, crest - 0.3, 0.58, 2.33, 0.73, -1.12)
    w.ledge(ivory, 0.36, crest + 0.83, 0.69, 0.14, 0.85, -1.12)
    b.post(iron, ...w.pt(0.36, crest + 0.89, -1.12), 0.28, 0.18)
  }
  const glazed = id === '0103210' || id === '0055827'
  if (!glazed) block(w, parts, split / 2, split - 0.21, -0.37, 0.39, belt, eave, paint)
  if (id === '0062512') {
    const c = bay.len / 2
    bay.ledge(paint, c, eave + 0.16, bay.len, 0.4, 0.3)
    bay.ledge(paint, c, eave + 0.45, 1.56, 0.29, 0.32)
    bay.ledge(ivory, c, eave + 0.61, 1.7, 0.07, 0.39)
  }
  if (id === '0101854') brickFence(w, base, parts, near)
  if (near) {
    const garageWall = panel(w, 0, width, -0.99), porch = panel(w, 0, width, -step)
    const grille = ['0103702','0055827','0062485','0100504','0107801','0068022','0101883','0101854','0100515'].includes(id)
    if (grille) gridded(garageWall, u, ground, door, id === '0100515' || id === '0101883' ? iron : id === '0055827' ? 0x496453 : ivory)
    else garage(garageWall, u, ground, 2.66, door, id !== '0102842' && id !== '0073203')
    if (id === '0099389' || id === '0103833') for (const d of [-0.78, 0, 0.78])
      arch(garageWall, u + d, ground + 1.69, 0.35, 0.07, 0.26, 0.069, door, slate)
    const bars = id === '0103210' || id === '0062485' ? ivory : iron
    if (entrance === 'bars') gate(porch, hall, 1.79, bars, true)
    else if (entrance === 'arch') {
      arch(porch, hall, ground - 0.3, 0.91, 2.11, 0.56, 0.058, paint, 0x352b26)
      for (let i = -4; i <= 4; i++) porch.ledge(iron, hall + i * 0.179, ground + 1, 0.036, 2.32, 0.032, 0.11)
    } else entry(porch, hall, 1.56, 2.29, 0x48372d)
    if (id === '0104220' || id === '0103210' || id === '0096350' || id === '0102842') {
      for (const d of [-1, 1]) for (let j = 0; j < 2; j++)
        b.rod(id === '0104220' ? 0x999083 : ivory,
          porch.pt(hall + 0.73 * d, ground + 0.19 + j, 0.18), porch.pt(hall - 0.73 * d, ground + 1.08 + j, 0.18), 0.052)
    }
    const dark = id === '0101854' || id === '0100515' || id === '0102842' || id === '0062512'
    const rail = ['0062485', '0102842', '0100504', '0096350', '0107801', '0101883'].includes(id) ? ivory : iron
    const narrow = id === '0055827' || id === '0051883'
    const l = panel(w, 0, split, glazed ? -0.69 : -0.36)
    windowPane(l, split / 2, belt + (glazed ? 0.71 : 0.39), id === '0096350' ? 1.83 : 2.59,
      glazed ? 1.68 : 2.07, ['0101854','0100515','0101883','0102842'].includes(id) ? 2 : 3, 0.041, dark ? iron : ivory)
    if (!glazed) {
      l.ledge(paint, split / 2, belt + 0.29, 2.91, 0.16, 0.6, 0.22)
      railing(l, split / 2, belt + 0.36, 2.85, 0.48, rail)
    }
    if (id === '0103702' || id === '0100515' || id === '0100728')
      arch(l, split / 2, eave - 0.16, 1.61, 0.14, 0.52, 0.66, id === '0100515' ? iron : ivory, paint)
    if (id === '0051591') arch(bay, bay.len / 2, eave - 0.16, 0.98, 0.16, 0.46, 0.3, ivory, paint)
    if (['0103702', '0062485', '0102842', '0107801', '0051591', '0104220'].includes(id)) {
      l.ledge(ivory, split / 2, belt + 2.52, 2.91, 0.13, 0.51, 0.19)
      for (const d of [-1, 1]) l.ledge(paint, split / 2 + d * 1.27, belt + 0.08, 0.17, 0.4, 0.32, 0.15)
    }
    if (id === '0101068') {
      l.ledge(0xb49b68, split / 2, belt + 2.65, 3.46, 0.19, 0.63, 0.25)
      for (let j = -4; j <= 4; j++) l.ledge(0xb49b68, split / 2 + j * 0.36, belt + 2.51, 0.064, 0.2, 0.42, 0.23)
      for (let i = 0; i < 3; i++) l.ledge(0xb49b68, split / 2, belt + 0.57 + i * 0.33, 3.46, 0.08, 0.07, 0.49)
    }
    const size = narrow ? 1.24 : ['0099389','0107801','0103702'].includes(id) ? 2.14 : 1.69
    const c = bay.len / 2
    windowPane(bay, c, belt + 0.78, size, 1.73, id === '0062485' ? 1 : 2, 0.02, dark ? iron : ivory)
    if (id === '0062485' || id === '0055827' || id === '0101883')
      bay.ledge(ivory, c, belt + 2.63, size + 0.44, 0.11, 0.4, 0.17)
    if (id === '0100515' || id === '0101854' || id === '0101883' || id === '0100504') {
      for (let j = 0; j < 9; j++) bay.ledge(0xa8a59e, c, belt + 0.88 + 0.19 * j, size, 0.026, 0.028, 0.082)
    }
    if (id === '0051883') railing(bay, c, belt + 0.61, 1.39, 0.32)
    if (['0051591','0100728','0103833','0099389','0068022','0107801'].includes(id)) {
      for (const d of [-1, 1]) {
        const shutter = id === '0051591' || id === '0100728' ? 0x26252a : ivory
        bay.ledge(shutter, c + d * (size / 2 + 0.29), belt + 1.63, 0.51, 1.77, 0.086, 0.061)
      }
    }
    if (id === '0103210' || id === '0062512') for (const d of [-1, 1]) for (let j = 0; j < 6; j++)
      bay.ledge(id === '0062512' ? paint : ivory, c + d * (c - 0.23), belt + 0.25 + j * 0.48, 0.46, 0.45, 0.06, 0.045)
    if (id === '0102621') for (let x = 0.2; x < bay.len; x += 0.41)
      bay.ledge(paint, x, (belt + eave) / 2, 0.05, eave - belt, 0.045, 0.014)
    if (id === '0055827' || id === '0100515') {
      for (let i = 0; i < 10; i++) {
        bay.ledge(paint, c, belt + i * 0.28, bay.len, 0.041, 0.042, 0.014)
        if (id === '0055827') l.ledge(paint, split / 2, belt + i * 0.28, split, 0.041, 0.041, 0.014)
      }
    }
    const red = ['0068022','0100504','0107801','0062485','0103702','0101068'].includes(id)
    const paved = ['0102842','0103210','0051883','0073203','0102621','0101854'].includes(id)
    const drive = id === '0101854' ? 0x9f5749 : red ? 0xad6357 : 0xb6aea0
    const lawn = panel(w, 0, width, -0.74)
    paving(lawn, 0.02, width - 0.02, yard + 0.74, paved ? 0xab9c86 : 0x5f793d)
    paving(lawn, hall - 0.61, hall + 0.61, yard + 0.74, id === '0073203' ? 0xab5645 : drive, 0.013)
    driveway(w, u, curb, yard, drive)
    if (id === '0100504' || id === '0051591' || id === '0073203' || id === '0100515') {
      for (const d of [-1,1]) {
        const x = hall + d * 1.26
        if (id === '0051591' || id === '0100504') shrub(w, x, 1.88, 2.74)
        else planting(w, x, 1.8, id === '0073203')
      }
    } else if (['0099389','0068022','0103833','0107801','0101068','0104220'].includes(id)) {
      const x = id === '0104220' || id === '0101068' ? hall - 1.22 : hall + 1.14
      if (id === '0107801' || id === '0101068') planting(w, hall - 1.28, 2.2, true)
      if (id !== '0101068') shrub(w, x, 1.73, 2.34)
    }
  }
  lot.top = crest
  return recordProfile(lot, parts)
}

export function forestWest(b: Batch, lot: Building, near: boolean, access?: Access) {
  const spec = sites.get(lot.id)
  if (spec) return streetHouse(b, lot, near, spec)
  const { p, id } = lot
  const parts: Part[] = []
  const base = lot.base - 1
  if (id === '0031214' && p.length === 8 && p[0][0] === -7512.8) {
    const w = new Wall(b, ...p[7], ...p[0]), paint = 0xe0c2a5, tile = 0x84403a
    const sloat = new Wall(b, ...p[0], ...p[1])
    // The tall part ends at the second corner. West of it there is a low
    // room, and the entry steps rise into the wall beside the garage.
    const back: Point = [-7531.41, 5312.41], jog = 14.9, set = 0.82, steps = 2.6
    const west = [point(sloat, jog, 0), point(sloat, jog, -set), point(sloat, sloat.len, -set), p[2], back, ...p.slice(5)]
    shell(b, parts, [p[0], point(sloat, 5.95, 0), point(sloat, 5.95, -steps), point(sloat, 7.45, -steps),
      point(sloat, 7.45, 0), ...west], base, 49.96, paint)
    shell(b, parts, [p[0], ...west], 49.96, 50.68, paint)
    cover(b, [point(sloat, 5.95, 0), point(sloat, 5.95, -steps), point(sloat, 7.45, -steps), point(sloat, 7.45, 0)], 49.95, paint)
    const low = [p[2], p[3], p[4], back]
    shell(b, parts, low, base, 47.8, paint)
    for (let i = 0; i < 3; i++) {
      const edge = new Wall(b, ...low[i], ...low[i + 1])
      edge.ledge(0x6f5c4c, edge.len / 2, 47.68, edge.len + 0.2, 0.42, 0.24, 0.1)
    }
    hip(w, w.len, 10.63, 50.68, 1.39, tile)
    const rear = panel(sloat, 7.7, sloat.len, -set)
    hip(rear, rear.len, 8.3, 50.68, 1.52, tile)
    parts.push(volume(rear, rear.len / 2, -3, rear.len * 0.3, 2.2, 50.68, 52.2))
    ridge(sloat, 7.7, jog, 50.61, 52.02, 4.2, tile, paint, false, 0.46)
    const entry = panel(sloat, 5.95, 7.45, -steps), street = b.at(...point(sloat, 6.7, 0.7))
    stair(entry, 0.75, street, 1.44, 47.62 - street, 0x7c4440, parts, near)
    block(sloat, parts, 12.5, 2.1, 0.5, 0.56, 47.72, 49.86, paint)
    parts.push(volume(w, w.len / 2, -3.83, w.len * 0.59, 3.6, 50.68, 52.07))
    ridge(w, 0, 3.72, 50.61, 51.84, 4.13, tile, paint, false, 0.46)
    block(w, parts, 7.94, 0.76, 0.21, 0.95, base, 52.13, paint)
    block(w, parts, 5.69, 2.98, 0.39, 0.45, 47.24, 50.62, paint)
    const ground = b.at(...point(w, 0, 0))
    for (const u of [1.85,5.72]) {
      windowPane(w, u, 47.78, u < 3 ? 1.51 : 2.31, 2.45, 2, u < 3 ? 0.09 : 0.42)
      if (near) for (const d of [-1,1]) {
        const x = u + (u < 3 ? 1.09 : 1.38) * d
        w.ledge(0xb29b76, x, 49.01, 0.48, 2.48, 0.11, u < 3 ? 0.14 : 0.45)
      }
    }
    if (near) {
      windowPane(sloat, 1.55, 47.69, 1.86, 2.2, 2, 0.045)
      windowPane(sloat, 4.35, 47.69, 2.3, 2.2, 3, 0.045)
      windowPane(sloat, 12.5, 47.84, 1.92, 1.84, 3, 0.52)
      windowPane(panel(sloat, jog, sloat.len, -set), 1.42, 48.02, 1.36, 1.72, 2, 0.03)
      entry.face('flat', 0x5d3a33, 0.28, 47.62, 0.94, 2.06, 0.05)
      const drive = b.at(...point(sloat, 11.2, 0))
      garage(sloat, 11.2, drive, 4.92, 0xd9c4ac, false)
      for (let i = 1; i < 4; i++) sloat.ledge(0xeadccb, 11.2, drive + i * 0.55, 4.92, 0.07, 0.05, 0.08)
      paving(sloat, 8.5, 13.9, 2, 0x9a5b49)
      for (const x of [14.9, 0.9, 3.4]) shrub(sloat, x, 1.05, x > 5 ? 1.5 : 1.2)
      paving(w, 0, w.len, 6.64, 0x62793e)
      for (const u of [1.1, 3.65, 5.12, 6.73, 7.99]) shrub(w, u, 1.44, u < 3 ? 1.88 : 2.38)
    }
    const line = [point(w, 0, 6.63), point(w, 8.16, 6.63), point(w, 9.76, 5.83), point(w, 10.34, 4.25), point(w, 10.34, 0)]
    const along = (from: number, to: number) => Array.from({ length: 5 }, (_, i) => point(sloat, from + (to - from) * i / 4, 1.92))
    line.push(...along(1.9, 8.2))
    const gap = line.length
    line.push(...along(14.1, 25.1))
    for (let j = 1; j < line.length; j++) {
      if (j === gap) continue
      const fence = new Wall(b, ...line[j - 1], ...line[j])
      const y = b.at(...point(fence, 0, 0))
      parts.push(volume(fence, fence.len / 2, 0, fence.len, 0.094, Math.min(ground,y) - 0.4, y + 1.09))
      if (near) {
        for (const h of [0.29, 0.83]) fence.ledge(0xd4c698, fence.len / 2, y + h, fence.len, 0.1, 0.084)
        for (let a = 0.08; a < fence.len; a += 0.22) {
          fence.ledge(0xe4d7ad, a, y + 0.49, 0.119, 1.11, 0.07, 0.073)
          b.triangle('flat', 0xe4d7ad, fence.pt(a - 0.06, y + 1.04, 0.11), fence.pt(a + 0.06, y + 1.04, 0.11), fence.pt(a, y + 1.17, 0.11))
        }
      }
    }
    const boards = panel(sloat, sloat.len, 22.2, 0.5)
    const sill = b.at(...point(boards, boards.len / 2, 0))
    block(boards, parts, boards.len / 2, boards.len, 0, 0.1, sill - 0.5, sill + 1.66, 0xc9b6ac)
    lot.top = 52.2
  } else if (id === '0057922' && p.length === 10 && p[0][0] === -7532.27) {
    // A low wing wraps the corner and a taller one stands over the garage.
    // The entry is a covered recess at the head of the steps.
    const paint = 0xb9bab2, tile = 0x45464b, moulding = 0x55565a
    const front = new Wall(b, ...p[7], ...p[8]), side = new Wall(b, ...p[5], ...p[6])
    const east = new Wall(b, ...p[8], ...p[9]), north = new Wall(b, ...p[1], ...p[2])
    const w = new Wall(b, ...p[0], ...p[1]), gateWall = new Wall(b, ...p[6], ...p[7])
    const eave = 47.6, upper = 48.9, landing = 45.1, opening = 6.43
    const recess = [point(side, opening, 0), point(side, opening, -1.7), point(gateWall, 1.7, 0)]
    shell(b, parts, [...p.slice(4), p[0]], base, landing, paint)
    shell(b, parts, [p[4], p[5], ...recess, ...p.slice(7), p[0]], landing, eave, paint)
    shell(b, parts, p.slice(0, 5), base, upper, paint)
    cover(b, [recess[0], p[6], recess[2], recess[1]], eave - 0.04, ivory)
    // The corner wing widens to the east before it meets the taller wall.
    const [sw, se, out, ne, nw] = [[-6, 0.25], [6.52, 0.25], [7.24, -3.3], [6.1, -4.72], [-6, -4.72]].map(([u, d]) => front.pt(u, eave, d))
    const crown = [front.pt(-1.5, 50, -2.66), front.pt(2, 50, -2.66)]
    b.quad('flat', tile, sw, se, crown[1], crown[0])
    b.triangle('flat', tile, se, out, crown[1])
    b.triangle('flat', tile, out, ne, crown[1])
    b.quad('flat', tile, ne, nw, crown[0], crown[1])
    b.triangle('flat', tile, nw, sw, crown[0])
    for (const [from, to] of [[sw, crown[0]], [se, crown[1]], [out, crown[1]], crown]) b.rod(tile, from, to, 0.09)
    for (const [from, to] of [[sw, se], [se, out], [out, ne]]) b.rod(iron, from, to, 0.12)
    hip(side, side.len, 6.4, eave, 1.5, tile)
    hip(north, north.len, 4.3, upper, 1.5, tile)
    parts.push(volume(front, 0.2, -2.66, 4.4, 2.4, eave, 50))
    parts.push(volume(side, side.len / 2, -2.3, side.len * 0.3, 2.3, eave, 49.1))
    parts.push(volume(north, north.len / 2, -1.55, north.len * 0.66, 2.2, upper, 50.4))
    block(front, parts, 3.05, 1.45, 0.41, 0.54, base, 47.05, paint)
    block(front, parts, 3.05, 0.88, 0.4, 0.5, 47.05, 49.02, paint)
    block(front, parts, -2.7, 0.86, -1.7, 0.74, 48.2, 50.1, paint)
    for (const [u, d, top] of [[3.05, 0.15, 49.02], [-2.7, -2.07, 50.1]]) {
      front.ledge(moulding, u, top, 1, 0.15, 0.68, d)
      front.ledge(moulding, u, top - 0.42, 0.94, 0.06, 0.6, d)
      b.post(iron, ...front.pt(u, top + 0.05, d), 0.34, 0.2)
    }
    for (const [face, start, top] of [[front, 0, eave], [side, 0, eave], [east, 0, eave], [w, 0, upper], [gateWall, 0, eave]] as const)
      face.ledge(ivory, (start + face.len) / 2, top - 0.15, face.len - start, 0.15, 0.1, 0.06)
    for (const face of [front, east]) face.ledge(moulding, face.len / 2, landing + 0.06, face.len + 0.1, 0.12, 0.1, 0.05)
    block(side, parts, (opening + side.len) / 2, side.len - opening, 0.01, 0.12, landing, landing + 0.48, paint)
    b.post(moulding, ...side.pt(side.len - 0.06, landing, -0.06), eave - landing, 0.055)
    stoop(gateWall, gateWall.len / 2, 1.57, landing, 2.63, near, access, 0x484d56)
    if (near) {
      const floor = b.at(...point(w, 1.74, 0))
      gridded(w, 1.74, floor, 0x3c4045, 0x1f2023)
      windowPane(w, 1.74, floor + 3.02, 2.3, 1.72, 3, 0.07)
      driveway(w, 1.74, 0.92, 5.94, 0x92928b)
      const back = new Wall(b, ...recess[1], ...recess[2])
      back.face('flat', 0x9a5f45, 0.78, landing, 0.92, 2.05, 0.05)
      railing(side, (opening + side.len) / 2, landing + 0.45, side.len - opening - 0.1, -0.05)
      for (const u of [1.15, 4.92]) for (const d of [-0.25, 0.25]) windowPane(front, u + d, 45.6, 0.42, 1.5, 1, 0.03, paint)
      for (const [u, span] of [[0.5, 0.42], [2.5, 0.82], [4.85, 0.82]]) windowPane(side, u, 46.48, span, 0.86, 1, 0.03)
      windowPane(east, 1.5, 45.38, 2.5, 1.86, 3, 0.16)
      for (const u of [-0.9, 1.35, 3.6, 5.75]) shrub(side, u, 1.05, 3.05)
      for (const u of [0.3, 2.5, 4.7]) shrub(side, u, 1.2, 1.15)
      shrub(east, 2.75, 1.05, 3.3)
      for (const [face, u, d] of [[front, 4.5, 1.9], [front, 5.5, 2.3], [front, 6.5, 2.4], [front, 7.7, 1.9], [east, 0.6, 2.1], [east, 1.8, 2.3], [east, 3, 2.2]] as const) {
        const [x, z] = point(face, u, d)
        b.solid('crown', 0x6a7040, x, b.at(x, z) + 0.28, z, 1.25, 0.85, 1.2)
      }
      for (const d of [-0.75, 0.75])
        b.rod(iron, gateWall.pt(gateWall.len / 2 + d, landing + 0.91, 1.1), gateWall.pt(gateWall.len / 2 + d, 44.3, 3.73), 0.054)
    }
    lot.top = 50.4
  } else return
  return recordProfile(lot, parts)
}
