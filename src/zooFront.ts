import type { MeshLambertMaterial } from 'three'
import { Batch, Wall, random, type Point, type V } from './geometry'
import type { Walker } from './physics'
import { canvasMaterial } from './waterfrontGeometry'

// Sloat at the zoo. Coordinates in meters east of x = -9440, then south
// of a baseline parallel to Sloat. Fence lines, gate widths and canopy
// envelopes from the 2023 USGS scan. See docs/city-survey.md for views.
const plan = (u: number, v: number): Point => [u - 9440, 4865 + 0.15 * u + v]
const yaw = -Math.atan(0.15)
const iron = 0x393534
const timber = 0x604f41

// Paint before Sloat and its curbs, on the terrain itself. A separate
// plane here left grass showing through the sidewalk on the cross slope.
export function zooGround(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(-9440, 4865)
  g.transform(1, 0.15, 0, 1, 0, 0)
  g.fillStyle = '#bdb5a8'
  g.beginPath()
  g.moveTo(14, 0)
  g.lineTo(297, 2)
  g.lineTo(297, 8)
  g.lineTo(214, 7)
  g.lineTo(214, 11)
  g.lineTo(77, 9.5)
  g.lineTo(74, 22)
  g.lineTo(62, 32)
  g.lineTo(59, 47)
  g.lineTo(51, 44)
  g.lineTo(58, 22)
  g.lineTo(58, 7.5)
  g.lineTo(14, 7)
  g.fill()
  g.strokeStyle = '#908979'
  g.lineWidth = 0.065
  g.beginPath()
  for (let i = 0; i < 9; i++) {
    g.moveTo(58.1, 4 + i * 1.9)
    g.lineTo(75, 4 + i * 1.9)
  }
  g.moveTo(70.9, 3)
  g.lineTo(68, 21)
  g.moveTo(67.8, 3)
  g.lineTo(65, 21)
  g.stroke()
  g.restore()
}

function tree(b: Batch, u: number, v: number, height: number, span: number) {
  const [x, z] = plan(u, v)
  const y = b.at(x, z)
  const r = random(Math.round(u * 100 + v))
  const fork: V = [x + 0.24, y + height * 0.36, z]
  b.rod(0x584939, [x, y - 0.35, z], fork, height * 0.043, 'matte', 'trunk')
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4 + r() * 0.37
    const reach = i === 0 ? 0 : span * (0.2 + r() * 0.19)
    const tx = x + Math.cos(a) * reach + height * 0.064
    const tz = z + Math.sin(a) * reach
    const ty = y + height * (i === 0 ? 0.85 : 0.58 + r() * 0.21)
    const elbow: V = [(tx + x) / 2, ty - 0.23 * height, (tz + z) / 2]
    b.rod(0x60503d, fork, elbow, height * 0.025)
    b.rod(0x645442, elbow, [tx, ty, tz], height * 0.016)
    b.solid('crown', 0x334827, tx, ty - 0.54, tz, span * 0.63, height * 0.36, span * 0.5, a)
    b.solid('crown', i % 2 ? 0x4b612e : 0x425732, tx, ty, tz, span * 0.56, height * 0.32, span * 0.45, a)
  }
}

function sign(b: Batch, owned: MeshLambertMaterial[]) {
  const [x, z] = plan(74.5, 6.1)
  const y = b.at(x, z)
  const w = new Wall(b, ...plan(74.9, 3.5), x, z)
  w.ledge(0x76695a, w.len, y + 0.15, 0.97, 0.75, 0.97)
  w.ledge(0x958678, w.len, y + 0.55, 1.04, 0.1, 1.04)
  w.ledge(timber, w.len, y + 2.46, 0.31, 3.9, 0.31)
  w.ledge(timber, w.len / 2, y + 4.04, w.len + 0.15, 0.29, 0.27)
  w.ledge(0xe4d591, 1.45, y + 3.03, 1.88, 1.37, 0.14)
  for (const u of [0.72, 2.19]) w.ledge(iron, u, y + 3.8, 0.045, 0.28, 0.045)
  const { g, material } = canvasMaterial(512, 384)
  b.materials.zooSign = material
  owned.push(material)
  g.fillStyle = '#435139'
  g.fillRect(0, 0, 512, 89)
  g.fillRect(0, 295, 512, 89)
  g.textAlign = 'center'
  g.fillStyle = '#fff2c2'
  g.font = 'bold 51px sans-serif'
  g.fillText('SAN FRANCISCO', 256, 64, 470)
  g.fillText('& GARDENS', 256, 359)
  g.fillStyle = '#37462c'
  g.font = 'bold 215px serif'
  g.fillText('ZOO', 256, 264, 468)
  w.face('zooSign', 0xffffff, 0.51, y + 2.345, 1.88, 1.37, 0.075)
  const back = new Wall(b, x, z, w.x, w.z)
  back.face('zooSign', 0xffffff, w.len - 2.39, y + 2.345, 1.88, 1.37, 0.075)
}

export function zooFront(b: Batch, west: boolean, player: Walker, owned: MeshLambertMaterial[]) {
  const blocks: ReturnType<Walker['box']>[] = []
  const r = random(west ? 47 : 46)
  function panel(a: number, v: number, end: number, depth: number, rail = false) {
    const w = new Wall(b, ...plan(end, depth), ...plan(a, v))
    const n = Math.ceil(w.len / 2.2)
    const step = w.len / n
    const top = rail ? 2.12 : 2.06
    for (let i = 0; i < n; i++) {
      const mid = (i + 0.5) * step
      const [x, , z] = w.pt(mid, 0)
      const y = b.at(x, z)
      if (rail) {
        w.ledge(0x857765, mid, y + 0.38, step + 0.01, 1.2, 0.66)
        w.ledge(0xa79784, mid, y + 0.99, step + 0.01, 0.12, 0.73)
      } else {
        w.ledge(0x574f47, mid, y + 0.92, step + 0.02, 2.21, 0.12)
      }
      const pitch = step / 12
      for (let j = 0; j < 12; j++) {
        const bottom = rail ? 1 : -0.07
        const h = top + 0.11 * r() - bottom
        w.ledge(
          rail ? iron : j % 3 ? 0x675b4c : 0x605547,
          i * step + (j + 0.5) * pitch,
          y + bottom + h / 2,
          pitch * (rail ? 0.8 : 0.95),
          h,
          0.07,
          0.079,
        )
      }
      w.ledge(iron, mid, y + top, step + 0.02, 0.06, 0.1)
      if (!rail && a >= 99) {
        w.ledge(iron, i * step, y + 2.38, 0.045, 0.77, 0.045)
        for (const offset of [0.24, 0.55]) w.ledge(iron, mid, y + top + offset, step + 0.01, 0.018, 0.018)
      }
    }
    // Follow the grade even on the long section below 47th Avenue.
    const segments = Math.ceil(w.len / 9)
    const width = w.len / segments
    for (let j = 0; j < segments; j++) {
      const [x, , z] = w.pt((j + 0.5) * width, 0)
      blocks.push(player.box(x, b.at(x, z) + 1, z, width, 3.1, rail ? 0.68 : 0.22, w.yaw))
    }
  }
  function pier(u: number, v: number, width: number, h: number, stone = true) {
    const [x, z] = plan(u, v)
    const y = b.at(x, z)
    b.box(stone ? 0x716655 : 0xe0d8c5, x, y + h / 2 - 0.22, z, width, h + 0.44, width, yaw)
    if (stone) {
      const rows = Math.round(h / 0.43)

      for (let k = 0; k < rows; k++) {
        const cols = Math.ceil(width / 0.65) + (k % 2)
        for (let j = 0; j < cols; j++) {
          const dx = width * ((j + 0.5) / cols - 0.5)
          const dz = -width / 2
          b.box(
            [0x796755, 0x83715e, 0x726453, 0x8c7a65][Math.floor(r() * 4)],
            x + Math.cos(yaw) * dx + Math.sin(yaw) * dz,
            y + (h * (k + 0.5)) / rows,
            z + Math.cos(yaw) * dz - Math.sin(yaw) * dx,
            width / cols - 0.014,
            h / rows - 0.016,
            0.08 + r() * 0.08,
            yaw,
          )
        }
      }
    }
    b.box(stone ? 0x948572 : 0xf1e6d0, x, y + h, z, width + 0.05, 0.1, width + 0.05, yaw)
    blocks.push(player.box(x, y + h / 2 - 0.22, z, width, h + 0.44, width, yaw))
  }
  if (west) {
    panel(14, 7, 58, 7.5)
    panel(58, 7.5, 56, 21)
    panel(76.8, 9.3, 99, 9.7)
    panel(76.8, 9.3, 74.6, 21)
    panel(99, 9.7, 190, 10.7)
    for (let u = 99; u < 190; u += 5.7) pier(u, 9.7 + (u - 99) / 91, 0.43, 2.12, false)
    pier(65, 19, 1.18, 2.04)
    pier(57.7, 19, 1.18, 2.04)
    sign(b, owned)
    const [postX, postZ] = plan(74.5, 6.1)
    blocks.push(player.box(postX, b.at(postX, postZ) + 1, postZ, 1, 2.4, 1, yaw))
    // Planters and boulders divide the footpath from the wider drive.
    for (let i = 0; i < 4; i++) {
      const [x, z] = plan(67.5 - i * 0.58, 4.1 + i * 3.45)
      const y = b.at(x, z)
      b.post(0xd3c7ae, x, y, z, 0.84, 1.04)
      b.post(0xf1ead7, x, y + 0.77, z, 0.14, 1.18)
      b.post(0x513f32, x, y + 0.9, z, 0.03, 1)
      for (let j = 0; j < 8; j++) {
        b.rod(
          0x7b903c,
          [x, y + 0.9, z],
          [x + Math.sin(j * 2.4) * 0.46, y + 1.54 + r() * 0.5, z + Math.cos(j * 2.4) * 0.46],
          0.15,
          'matte',
          'trunk',
        )
      }
      blocks.push(player.box(x, y + 0.38, z, 1, 1.08, 1, yaw))
      const [rx, rz] = plan(66.1 - i * 0.56, 4.3 + i * 3.45)
      blocks.push(player.box(rx, b.at(rx, rz) + 0.25, rz, 1.17, 0.68, 0.84, yaw))
      b.solid('crown', 0x766355, rx, b.at(rx, rz) + 0.2, rz, 1.56, 1.05, 1.1, i)
    }
  } else {
    panel(190, 10.7, 214, 11)
    for (let u = 190.2; u < 215; u += 5.7) pier(u, 10.7 + (u - 190) / 80, 0.43, 2.12, false)
    panel(214, 11, 214, 6.6)
    panel(214, 6.6, 223, 6.6, true)
    panel(230.5, 6.6, 276.5, 7.6, true)
    panel(284, 7.6, 297, 7.8, true)
    for (const [u, v] of [
      [223, 6.6],
      [276.5, 7.6],
    ]) {
      for (const edge of [u, u + 7.5]) {
        const side = edge === u ? -1 : 1
        pier(edge, v, 2.38, 4.84)
        pier(edge + side * 1.66, v, 1.05, 3.25)
      }
      const gate = new Wall(b, ...plan(u + 6.4, v), ...plan(u + 1.1, v))
      const [x, , z] = gate.pt(gate.len / 2, 0)
      const y = b.at(x, z)
      for (let j = 0; j < 36; j++)
        gate.ledge(timber, (gate.len * (j + 0.5)) / 36, y + 1.22, 0.131, 2.25 + r() * 0.08, 0.11)
      for (const z of [0.25, 1.17]) gate.ledge(iron, gate.len / 2, y + z, gate.len, 0.095, 0.08, 0.09)
      for (const k of [0, 1])
        b.rod(iron, gate.pt(k * gate.len, y + 0.24, 0.11), gate.pt(gate.len / 2, y + 1.16, 0.11), 0.074)
      blocks.push(player.box(x, y + 1, z, gate.len, 2.6, 0.18, yaw))
    }
    for (let u = 234.2; u < 274; u += 5.55) pier(u, 6.6 + (u - 230.5) / 46, 1.65, 2.18)
  }
  // The scan gives overlapping crowns. Individual stems are approximate.
  const canopy = west
    ? [
        [16, 11, 8, 10],
        [24, 10, 7, 9],
        [33, 12, 7, 9],
        [41, 10, 9, 11],
        [47, 12, 10, 12],
        [54, 10, 11, 10],
        [55, 17, 10, 10],
        [51, 20, 9, 10],
        [52, 25, 10, 12],
        [70, 20, 8.5, 9],
        [75, 25, 10, 12],
        [68, 30, 7, 9],
        [64, 35, 9, 10],
        [50, 35, 9, 9],
        [54, 47, 8, 11],
        [66, 43, 11, 14],
        [73, 39, 10, 13],
        [76, 15, 8, 6],
        [78, 21, 10, 9],
        [83, 13, 5, 7],
        [94, 16, 6, 8],
        [101, 13, 9, 8],
        [108, 17, 11, 12],
        [114, 14, 7, 8],
        [119, 19, 12, 13],
        [127, 18, 12, 13],
        [134, 17, 9, 10],
        [142, 18, 10, 14],
        [149, 15, 7, 9],
        [155, 18, 10, 13],
        [163, 17, 10, 12],
        [169, 13, 8, 9],
        [173, 18, 10, 11],
        [182, 16, 7, 10],
        [187, 21, 8, 12],
      ]
    : [
        [195, 17, 13, 14],
        [201, 16, 10, 9],
        [209, 16, 7, 10],
        [216, 13, 7, 9],
        [221, 11, 7, 6],
        [230, 22, 12, 11],
        [239, 26, 10, 13],
        [278, 23, 9, 12],
        [284, 28, 11, 14],
        [236, 12, 4, 6],
        [244, 24, 13, 10],
        [250, 12, 6, 9],
        [253, 23, 15, 12],
        [260, 22, 9, 12],
        [269, 12, 6, 8],
        [272, 20, 7, 9],
        [290, 20, 11, 13],
        [296, 14, 9, 11],
      ]
  for (const [u, v, h, s] of canopy) tree(b, u, v, h, s)
  // Understory visible between the slatted fence and the high crowns.
  const runs = west
    ? [
        [16, 56, 10],
        [78, 190, 13],
        [67, 75, 21],
      ]
    : [
        [190, 215, 14],
        [238, 274, 16],
      ]
  for (const [start, end, depth] of runs) {
    for (let u = start; u < end; u += 2.4) {
      const [x, z] = plan(u, depth + r())
      b.solid('crown', r() > 0.5 ? 0x344827 : 0x4b5c2e, x, b.at(x, z) + 1.87, z, 4.6, 3.6 + r() * 2.1, 3.9, u)
    }
  }
  return blocks
}
