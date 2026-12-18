import { Batch, type Building, type V } from './geometry'
import { rectangle } from './skylineSite'

// Location from way 1458363734. The Planning Department's 2019 survey
// describes twelve posts, five conical copper roofs and a nine-ring finial.
export const pagoda = { x: -1920.25, z: 477.6 }
const concrete = 0xd2ccbc,
  bright = 0xeee7d9,
  shade = 0x978f80
const patina = 0x4c7169,
  metal = 0x36564f,
  gold = 0xd4a65a

export function peacePaving(g: CanvasRenderingContext2D) {
  g.save()
  g.strokeStyle = '#a29589'
  g.lineWidth = 0.14
  g.beginPath()
  for (let i = 0; i < 12; i++) {
    g.moveTo(-1932 + i * 4, 434.6)
    g.lineTo(-1932 + i * 4, 489.5)
  }
  for (let i = 0; i < 14; i++) {
    g.moveTo(-1933.5, 436 + i * 4)
    g.lineTo(-1886, 436 + i * 4)
  }
  g.stroke()
  g.translate(pagoda.x, pagoda.z)
  for (const r of [6.5, 7.5, 8, 9.5, 10]) {
    g.beginPath()
    g.arc(0, 0, r, 0, 2 * Math.PI)
    g.strokeStyle = r === 9.5 ? '#ded6c4' : '#948378'
    g.lineWidth = r === 9.5 ? 0.92 : 0.28
    g.stroke()
  }
  g.restore()
}

function tower(b: Batch, lots: Building[]) {
  const { x, z } = pagoda,
    base = b.at(x, z)
  const point = (i: number, r: number, h: number): V => [
    x + r * Math.cos((i * Math.PI) / 24),
    base + h,
    z + r * Math.sin((i * Math.PI) / 24),
  ]
  function band(color: number, r: number, h: number, s: number, k: number) {
    for (let i = 0; i < 48; i++)
      b.quad('flat', color, point(i, r, h), point(i, s, k), point(i + 1, s, k), point(i + 1, r, h))
  }
  for (let j = 0; j < 3; j++) {
    const r = 4.3 - 0.5 * j,
      h = 0.3 + 0.18 * j
    band(shade, r, -0.55, r, h)
    band(concrete, r, h, 0, h)
  }
  for (let i = 0; i < 48; i += 4) {
    b.rod(concrete, point(i, 1.84, 0.5), point(i, 1.84, 19.5), 0.37, 'matte', 'box')
  }
  for (let j = 0; j < 5; j++) {
    const r = 7.01 - j * 0.457,
      h = 6 + 3.5 * j
    b.post(shade, x, base + h - 1.68, z, 0.42, 4.65)
    band(metal, r, h - 1.42, 1.96, h - 0.14)
    band(patina, r, h - 1.21, 1.96, h)
    band(bright, r, h - 1.42, r, h - 1.21)
    band(metal, 1.96, h, 0, h)
    for (let i = 0; i < 48; i++) {
      b.rod(concrete, point(i, 1.88, h - 1.07), point(i, r - 0.21, h - 1.65), 0.26, 'matte', 'box')
      b.rod(0x658680, point(i, r - 0.02, h - 1.2), point(i, 2, h + 0.01), 0.047)
    }
  }
  b.post(metal, x, base + 20, z, 8.76, 0.54)
  b.post(concrete, x, base + 20, z, 1.8, 1.64)
  for (let i = 0; i < 9; i++) {
    const r = 1.44 - 0.091 * i,
      h = 22.3 + i * 0.67
    band(metal, r, h - 0.16, 0.24, h + 0.08)
    band(patina, r, h, 0.24, h + 0.22)
    band(0x95a397, r, h - 0.16, r, h)
  }
  b.solid('ball', gold, x, base + 28.84, z, 0.96, 0.94, 0.96)
  b.solid('spire', gold, x, base + 29.79, z, 0.72, 1.38, 0.72)
  const p: [number, number][] = []
  for (let i = 0; i < 48; i += 4) {
    const [u, , v] = point(i, 4.3, 0)
    p.push([u, v])
  }
  lots.push({ id: 'central-pagoda', p, base: base - 1, top: base + 30.48 })
}

export function buildPeacePlaza(b: Batch, lots: Building[]) {
  tower(b, lots)
  // Preserve the open north-south route. The east side's mapped planter
  // and bench pairs alternate with existing tree positions.
  for (const [i, z] of [455.6, 458.9, 462.2, 465.6, 473.1, 476.4, 479.8, 483.1].entries()) {
    const treeX = i % 2 ? -1897.7 : -1894.2
    for (const x of [-1897.7, -1894.2]) {
      const h = b.at(x, z),
        planter = x === treeX
      b.box(shade, x, h - 0.1, z, 1.69, 0.91, 1.68)
      b.box(concrete, x, h + 0.38, z, 1.76, 0.15, 1.76)
      if (planter) {
        b.box(0x506139, x, h + 0.46, z, 1.4, 0.1, 1.4)
        for (let j = 0; j < 7; j++)
          b.solid(
            'crown',
            j % 2 ? 0x65813e : 0x728543,
            x + Math.cos(j * 0.9) * 0.54,
            h + 0.6,
            z + Math.sin(j * 0.9) * 0.54,
            0.58,
            0.54,
            0.56,
          )
      } else {
        for (let j = -4; j <= 4; j++) b.box(0x895638, x, h + 0.5, z + j * 0.18, 1.69, 0.1, 0.163)
      }
      lots.push({
        id: 'central-seat-' + i + '-' + x,
        p: rectangle(x, z, 1.75, 1.75),
        base: h - 1,
        top: h + 0.55,
      })
    }
  }
  // Continuous fascia and sheltered bays along the two mall edges.
  for (const side of [-1, 1]) {
    const wall = side === 1 ? -1885.9 : -1933.4
    const y = side === 1 ? 52.24 : 49.1
    const x = wall - side * 0.96
    b.box(0x504842, x, y, 462.1, 2.24, 0.38, 55.2)
    b.box(0xc1ad93, x, y + 0.24, 462.1, 2.31, 0.16, 55.25)
    for (let j = 0; j <= 11; j++) {
      const z = 435 + 4.93 * j
      b.box(0x58493a, x, y - 3.94, z, 0.22, 7.9, 0.25)
      b.box(concrete, x, y - 0.53, z, 2.33, 0.46, 0.35)
    }
  }
}
