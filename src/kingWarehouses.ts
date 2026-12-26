import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, Wall } from './geometry'
import { type Part, point, shell, volume } from './houseDetails'
import { recordProfile } from './surveyLevels'
import { artwork, lettering } from './waterfrontGeometry'

const iron = 0x3a3634, glass = 0x384447, mint = 0x799d8c, brick = 0xae6851

function sign(w: Wall, owned: MeshLambertMaterial[], id: string, text: string, x: number, y: number,
  width: number, height: number, depth: number) {
  const key = lettering(w.b, id, text, '#efe6d5')
  owned.push(w.b.materials[key] as MeshLambertMaterial)
  w.face(key, 0xffffff, x - width / 2, y, width, height, depth)
}

function sash(w: Wall, x: number, y: number, width: number, h: number, color: number,
  near: boolean, columns: number, rows: number, out = 0.085) {
  const left = x - width / 2
  w.face('flat', glass, left, y, width, h, out)
  if (!near) return
  w.face('flat', 0x617378, left, y + h * 0.68, width, h * 0.32, out + 0.01)
  for (let j = 0; j <= columns; j++)
    w.face('flat', color, left + j * width / columns - 0.036, y, 0.072, h, out + 0.027)
  for (let j = 0; j <= rows; j++)
    w.face('flat', color, left, y + j * h / rows - 0.04, width, 0.08, out + 0.028)
}

function ladder(w: Wall, mid: number, start: number, step: number, floors: number) {
  for (let f = 0; f < floors; f++) {
    const y = start + f * step
    w.ledge(iron, mid, y, 4.48, 0.11, 1.02, 0.61)
    for (const h of [0.52, 1.04]) w.ledge(iron, mid, y + h, 4.48, 0.044, 0.045, 1.1)
    for (let j = 0; j <= 20; j++) w.face('flat', iron, mid - 2.23 + 0.22 * j, y, 0.033, 1.04, 1.1)
    if (f + 1 === floors) continue
    const s = f % 2 ? -1 : 1
    for (const d of [0.35, 0.9]) w.b.rod(iron, w.pt(mid - s * 1.7, y, d), w.pt(mid + s * 1.7, y + step, d), 0.065)
    for (let j = 1; j < 14; j++) w.ledge(iron, mid + s * (j / 7 - 1) * 1.7, y + step * j / 14, 0.26, 0.04, 0.58, 0.63)
  }
}

function arch(w: Wall, x: number, y: number, near: boolean) {
  sash(w, x, y, 1.21, 2.02, iron, near, 1, 2)
  if (!near) return
  const p = (i: number) => w.pt(x - 0.625 + i * 0.25, y + 2 + 0.16 * Math.sin(i * Math.PI / 5), 0.11)
  for (let i = 0; i < 5; i++) w.b.triangle('flat', iron, w.pt(x, y + 1.97, 0.11), p(i), p(i + 1))
  w.ledge(0xa07b68, x, y - 0.08, 1.49, 0.12, 0.29, 0.14)
}

function townsendBays(w: Wall, front: boolean, near: boolean, owned: MeshLambertMaterial[]) {
  const pitch = w.len / 5
  const paint = front ? mint : 0x3b4349
  const header = front ? 10.46 : 10.64
  w.ledge(paint, w.len / 2, header, w.len, 0.64, 0.46, 0.19)
  for (let j = 0; j < 5; j++) {
    const mid = pitch * (j + 0.5)
    const width = pitch - 0.61
    const floor = w.b.at(...point(w, mid, 0.42)) + 0.13
    const entry = j === 2
    for (let f = 0; f < 5; f++) arch(w, mid, 11.13 + f * 3.4, near)
    w.face('flat', 0x261f1c, mid - width / 2, floor - 0.46, width, header - floor + 0.26, 0.048)
    if (!near) continue
    for (const s of [-1, 1]) w.ledge(paint, mid + s * (width / 2 + 0.075), (header + floor) / 2, 0.14, header - floor + 0.65, 0.32, 0.14)
    const lintel = header - (front ? 1.59 : 0.81)
    sash(w, mid, lintel, width - 0.15, front ? 1.12 : 0.46, paint, true, 7, 2)
    w.ledge(paint, mid, lintel - 0.11, width, 0.23, 0.32, 0.16)
    if (entry) {
      sash(w, mid, floor, 2.92, lintel - floor - 0.73, 0x888275, true, 3, 1)
      if (front) {
        w.ledge(0x8faca1, mid, lintel - 0.11, width - 0.23, 0.46, 0.38, 0.16)
        for (const dx of [-1.44, 0, 1.44]) w.ledge(0x9a9d92, mid + dx, floor + 1.12, 0.05, 2.22, 0.06, 0.19)
        w.face('flat', 0x1e2020, mid - 1.43, floor + 0.12, 2.85, 2.39, 0.135)
        w.face('flat', 0xa1a398, mid - 1.43, floor + 1.05, 2.85, 0.057, 0.18)
        w.ledge(0x888d7c, mid, floor + 0.14, 2.8, 0.18, 0.07, 0.19)
      }
      w.ledge(0xbba58c, mid, floor - 0.11, width, 0.21, 0.61, 0.31)
    } else if (!front || j === 0 || j === 3) {
      w.face('flat', front ? 0x8c9d9c : 0x373533, mid - width / 2, floor, width, lintel - floor - 0.22, 0.08)
      for (let k = 1; k <= 3; k++) w.face('flat', paint, mid - width / 2, floor + k * (lintel - floor - 0.22) / 4, width, 0.064, 0.116)
      if (front) for (const dx of [-0.75, 0.75]) w.face('flat', paint, mid + dx, floor, 0.066, lintel - floor - 0.2, 0.12)
    } else {
      sash(w, mid, floor + 0.11, width - 0.26, lintel - floor - 0.45, paint, true, 4, 3)
    }
  }
  if (near) {
    if (front) {
      // The paired pink outlines are visible behind the second bay grid.
      const x = 1.5 * pitch
      for (const dx of [-0.39, 0.39]) {
        const pts = [[0,0],[-0.61,0.71],[-0.56,1.02],[-0.29,1.11],[0,0.88],[0.29,1.11],[0.56,1.02],[0.61,0.71],[0,0]]
        const outline = pts.map(([u,v]) => w.pt(x + dx + u, 6.23 + v + dx * 0.44, 0.106))
        for (let i = 1; i < outline.length; i++) w.b.rod(0xcb5474, outline[i - 1], outline[i], 0.046)
      }
      for (const j of [1,4]) {
        for (let i = 0; i < 4; i++) w.face('flat', j === 1 ? 0xb3bfba : 0x596067,
          (j + 0.5) * pitch - 2 + i * 1.02, 4.99, 0.93, 0.69, 0.114)
      }
    }
    ladder(w, front ? w.len - pitch / 2 : pitch / 2, 10.89, 3.4, 5)
    if (front) sign(w, owned, 'townsend-name', 'THE TOWNSEND BUILDING', w.len / 2 + 0.82, 10.19, 8.89, 0.56, 0.44)
  }
}

export function townsendBuilding(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const p = lot.p
  if (lot.id !== '0001103' || p.length !== 4 || p[0][0] !== 1413.68 || p[0][1] !== 1634.6) return
  const parts: Part[] = []
  shell(b, parts, p, 3.92, 27.86, brick, 0xa59384)
  for (let i = 0; i < 4; i++) {
    const w = new Wall(b, ...p[i], ...p[(i + 1) % 4])
    if (near) w.face('brick', [2.05, 1.51, 1.23], 0, 3.92, w.len, 23.91, 0.022, [0, 0, w.len / 1.74, 13.9])
    w.ledge(0x8b5441, w.len / 2, 27.78, w.len, 0.25, 0.42, 0.1)
    if (i % 2 === 0) townsendBays(w, i === 0, near, owned)
    else {
      for (let f = 0; f < 5; f++) {
        const y = 11.18 + f * 3.4
        if (near) w.face('flat', 0x753f33, 0, y - 0.51, w.len, 0.17, 0.055)
        for (let j = 0; j < 17; j++) sash(w, (j + 0.5) * w.len / 17, y + 0.28, 1.42, 1.75, iron, false, 1, 1)
      }
    }
  }
  const king = new Wall(b, ...p[0], ...p[1])
  for (const [u,v,width,depth,top] of [[11,-5,7,6,31],[18,-10,6,4,33.8],[12,-27,12,8,30.9],[13,-60,9,6,30.7]]) {
    shell(b, parts, volume(king, u, v, width, depth, 0, 0).p, 27.86, top, 0xaaa5a0)
  }
  return recordProfile(lot, parts)
}

const blue = 0x364955, baseRed = 0x873c32
// 128–136 King. The painted lintel spans the recessed loading bay.
// The first-storey laser returns disappear for about 11 m along King.
export function garciaWarehouse(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const p = lot.p
  if (lot.id !== '0001817' || p.length !== 4 || p[3][0] !== 1383.55 || p[3][1] !== 1656.2) return
  const parts: Part[] = []
  const w = new Wall(b, ...p[3], ...p[0])
  const a = 1.8, c = 13.1
  const ground = [...p, point(w, a, 0), point(w, a, -4.75), point(w, 7.21, -4.75), point(w, c, 0)]
  shell(b, parts, ground, 3.85, 11.12, 0x995746)
  shell(b, parts, p, 11.12, 24.35, 0xa26650, 0xb6aca0)
  b.quad('flat', 0x594039, w.pt(a, 11.11, 0), w.pt(a, 11.11, -4.75), w.pt(7.21, 11.11, -4.75), w.pt(c, 11.11))
  for (let i = 0; i < 4; i++) {
    const face = new Wall(b, ...p[i], ...p[(i + 1) % 4])
    if (near) face.face('brick', [1.43, 1.14, 0.99], 0, 11.12, face.len, 13.2, 0.018, [0, 0, face.len / 1.82, 7.3])
    const columns = i === 3 ? 7 : 8
    for (let j = 0; j < columns; j++) {
      const x = (j + 0.5) * face.len / columns
      for (let f = 0; f < 3; f++) {
        const y = 12.54 + f * 3.92
        sash(face, x, y, 3.5, 2.6, iron, near && i === 3, 4, 2)
        if (near && i === 3) face.ledge(0x784837, x, y - 0.11, 3.67, 0.19, 0.32, 0.12)
      }
    }
    face.ledge(0x97503d, face.len / 2, 24.21, face.len, 0.27, 0.37, 0.11)
  }
  for (const i of [3,4,5,6,7]) {
    const face = new Wall(b, ...ground[i], ...ground[(i + 1) % ground.length])
    if (near) face.face('brick', [1.43, 1.14, 0.99], 0, 4, face.len, 7.09, 0.021, [0, 0, face.len / 1.82, 3.9])
    face.face('flat', baseRed, 0, 4.31, face.len, 1.58, 0.043)
    if (i === 4 || i === 5) sash(face, face.len / 2, 5.98, face.len - 1.08, 4.56, blue, near, 3, 3)
    if (i === 6) {
      sash(face, face.len / 2, 4.81, face.len - 0.98, 5.84, baseRed, near, 5, 2)
      face.ledge(baseRed, face.len / 2, 7.4, face.len, 0.33, 0.25, 0.11)
    }
  }
  for (let i = 0; i < 5; i++) {
    const x = 15.76 + i * 4.73
    const y = b.at(...point(w, x, 0.45)) + 0.12
    const door = i === 0 || i >= 3
    sash(w, x, door ? y : 5.87, 3.01, 10.91 - (door ? y : 5.87), blue, near, 3, 3)
    if (door) {
      w.face('flat', iron, x - 1.5, y - 0.13, 3.01, 3.24, 0.13)
      if (near) sash(w, x, y, 2.38, 2.68, 0x232023, true, 2, 1, 0.17)
    }
    if (near && (i === 1 || i === 2)) {
      w.ledge(0x794739, x, y + 0.26, 1.59, 0.61, 0.48, 0.4)
      for (let j = -1; j <= 1; j++) b.solid('crown', 0x40532c, ...w.pt(x + j * 0.47, y + 0.67, 0.4), 0.62, 0.47, 0.51)
    }
  }
  w.face('flat', 0x875241, a, 11.12, 30, 1.17, 0.043)
  for (const y of [11.12, 12.26]) w.face('flat', 0xd8c8a9, a, y, 30, 0.055, 0.05)
  if (near) {
    const boards = artwork(b, 'king-boards', 512, 128, g => {
      g.fillStyle = '#dedad1'
      g.fillRect(0, 0, 512, 128)
      g.textAlign = 'center'
      g.fillStyle = '#583737'
      g.font = 'bold 29px Arial'
      g.fillText('COOPERSTOWN', 384, 37, 225)
      g.fillText('S.F.', 384, 67)
      g.fillStyle = '#292629'
      g.font = 'bold 19px Arial'
      g.fillText('HALL OF FAME', 384, 94)
      g.font = 'bold 15px Arial'
      g.fillText('BASEBALL CARDS', 384, 113)
      g.fillStyle = '#824b2b'
      g.fillRect(64, 13, 128, 13)
      g.fillStyle = '#424043'
      g.font = 'bold 17px Arial'
      for (const [i, line] of ['MARGARITAS','CHICKEN WINGS','BREAKFAST DAILY'].entries()) g.fillText(line, 128, 54 + i * 26)
    })
    owned.push(b.materials[boards] as MeshLambertMaterial)
    for (const i of [3,4]) {
      const x = 15.76 + i * 4.73
      w.face(boards, 0xffffff, x - 1.52, 8.45, 3.04, 1.52, 0.18, [(i - 3) / 2, 0, (i - 2) / 2, 1])
      w.face('flat', 0x282c30, x - 2.37, 4.44, 4.74, 1.41, 0.05)
      w.ledge(blue, x, 10.42, 0.14, 1.27, 0.16, 0.09)
    }
    for (const x of [14.84, 16.68, 29.03, 30.77]) {
      w.ledge(0xa1977d, x, 5.95, 0.032, 0.51, 0.055, 0.24)
    }
    w.face('flat', iron, 27.24, 5.81, 1, 1.27, 0.15)
    w.face('flat', 0xe1d9be, 27.32, 5.92, 0.84, 1.07, 0.17)
    for (const x of [21.84, 23.52, 25.19]) {
      const y = b.at(...point(w, x, 1))
      w.ledge(0x654536, x, y + 0.94, 0.77, 0.05, 0.72, 1.06)
      b.post(iron, ...w.pt(x, y, 1.06), 0.94, 0.081)
      for (const dx of [-0.57, 0.57]) {
        w.ledge(iron, x + dx, y + 0.52, 0.38, 0.075, 0.4, 1.06)
        b.post(iron, ...w.pt(x + dx, y, 1.06), 0.51, 0.058)
      }
    }
    sign(w, owned, 'garcia-name', '136  ·  DRIED FRUITS  ·  GARCIA & MAGGINI CO.  ·  NUTS  ·  HONEY  ·  128', 16.8, 11.23, 29.65, 0.92, 0.073)
    for (const [x, color] of [[28.02,0x364859],[32.02,0xbd542b]]) {
      b.rod(iron, w.pt(x, 9.61, 0.11), w.pt(x, 11.3, 1.52), 0.06)
      b.quad('flat', color, w.pt(x, 11.25, 1.51), w.pt(x, 10.29, 0.71), w.pt(x - 0.28, 9.05, 0.78), w.pt(x - 0.22, 9.89, 1.56))
    }
  }
  return recordProfile(lot, parts)
}
