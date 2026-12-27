import { type Batch, type V, Wall } from './geometry'
import type { Walker } from './physics'

// Metres north from Townsend, then east from the Second Street axis.
// CA_SanFrancisco_1_B23 returns put the canopy at stations 54–57.
const townsendAxis = (s: number, u: number): [number, number] =>
  [1422.06 - 0.586 * s + 0.81 * u, 1510.91 - 0.81 * s - 0.586 * u]

export function paintSecondBikeLane(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(1422.06, 1510.91)
  g.rotate(Math.atan2(-0.586, 0.81))
  g.fillStyle = '#488969'
  g.fillRect(6.94, -87, 1.92, 71)
  g.fillStyle = '#e4e2d9'
  for (const u of [6.84, 8.86]) g.fillRect(u, -87, 0.13, 71)
  for (const s of [24, 76]) {
    for (const sign of [-1, 1]) {
      g.save()
      g.translate(7.94, -s)
      g.rotate(sign * 0.68)
      g.fillRect(-0.08, 0, 0.16, 1)
      g.restore()
    }
  }
  g.restore()
}

// B23 canopy returns centre 5.4 m north of the South Park junction.
// Reverse both axes to reuse the shelter on the west side of Second.
export function paintSouthParkBikeLane(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(1269.73,1299.38)
  g.rotate(Math.atan2(-.584,.812))
  g.fillStyle='#4c9168'
  g.fillRect(-8.5,-19,1.86,69)
  g.fillStyle='#ecece5'
  for (const x of [-8.59,-6.65]) g.fillRect(x,-19,0.12,69)
  for (let s=3;s<26;s+=4) {
    g.fillRect(-6.52,s,2.45,0.12)
    g.fillRect(-4.18,s,0.12,4)
  }
  g.restore()
}

export function secondPlatform(b: Batch, walker: Walker, southPark=false) {
  const axis = southPark ? (s:number,u:number):[number,number] => {
    const d=s-60.57, offset=u-0.51
    return [1269.73+0.584*d-0.812*offset,1299.38+0.812*d+0.584*offset]
  } : townsendAxis
  const floor = (s: number) => b.at(...axis(s, 5.7))
  const pt = (s: number, u: number, h: number): V => {
    const [x, z] = axis(s, u)
    return [x, floor(s) + h, z]
  }
  // Slab follows the hill, narrowing to a short nose at both ends.
  const stations = southPark ? [[43,5.6,6.35],[44,4.68,6.92],[58.9,4.68,6.92],[59.6,5.1,6.5]] : [[38, 5.27, 5.92], [41, 4.61, 6.71], [68, 4.61, 6.71], [71, 5.27, 5.92]]
  for (let j = 1; j < stations.length; j++) {
    const [a, l, r] = stations[j - 1], [c, m, n] = stations[j]
    b.quad('flat', 0xbbb5aa, pt(a, l, 0.22), pt(a, r, 0.22), pt(c, n, 0.22), pt(c, m, 0.22))
    for (const [u, v] of [[l, m], [r, n]]) {
      b.quad('flat', 0x9d5749, pt(a, u, -0.09), pt(c, v, -0.09), pt(c, v, 0.22), pt(a, u, 0.22))
    }
  }
  for (const [s, l, r] of [stations[0], stations[stations.length - 1]]) {
    b.quad('flat', 0x9d5749, pt(s, l, -0.09), pt(s, r, -0.09), pt(s, r, 0.22), pt(s, l, 0.22))
  }
  const canopy = new Wall(b, ...axis(53.48, 5.91), ...axis(56.86, 5.91))
  const base = floor(55.17) + 0.22
  const barriers = []
  for (const u of [0.24, 3.14]) {
    for (const v of [-0.51, 0.51]) {
      const [x, , z] = canopy.pt(u, base, v)
      b.post(0x858687, x, base - 0.1, z, 2.54, 0.085)
    }
    const [x, , z] = canopy.pt(u, base)
    barriers.push(walker.box(x, base + 1.2, z, 0.11, 2.4, 1.08, canopy.yaw))
  }
  canopy.ledge(0x495054, 1.69, base + 0.43, 2.6, 0.16, 0.48, 0.25)
  canopy.ledge(0x727778, 1.69, base + 2.24, 3.54, 0.13, 1.44)
  const roof = (i: number, v: number) =>
    canopy.pt(-0.08 + 3.54 * i / 24, base + 2.36 + 0.105 * Math.cos(i * Math.PI / 4), v)
  for (let i = 0; i < 24; i++) {
    b.quad('flat', 0xc62940, roof(i, -0.78), roof(i + 1, -0.78), roof(i + 1, 0.78), roof(i, 0.78))
    for (const v of [-0.78, 0.78]) b.quad('flat', 0xa81c30, roof(i, v), roof(i + 1, v),
      canopy.pt(-0.08 + 3.54 * (i + 1) / 24, base + 2.24, v), canopy.pt(-0.08 + 3.54 * i / 24, base + 2.24, v))
  }
  const panel = new Wall(b, ...axis(53.72, 5.39), ...axis(53.72, 6.43))
  for (const side of [-1, 1]) {
    panel.face('flat', 0x323638, 0, base + 0.1, panel.len, 2.11, side * 0.04)
    panel.face('flat', 0x778389, 0.07, base + 0.35, 0.9, 1.64, side * 0.05)
  }
  return barriers
}
