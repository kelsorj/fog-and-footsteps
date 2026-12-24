import type { Batch } from './geometry'
import type { Walker } from './physics'

// Vallejo, looking north. USGS 2023 roof returns separate the staggered
// shelters. Each roof is level even where the adjacent pair steps uphill.
// The island paving, tactile pads and the ramps belong to the street mesh.
const stops = [
  {
    rail: -1179.42, inward: 1, beacon: -722.81, lights: [-728.73, -750.57],
    roofs: [[-757.18, 2.02], [-741.65, 1.43], [-735.77, 1.43]],
  },
  {
    rail: -1167.24, inward: -1, beacon: -759.94, lights: [-732.21, -754.32],
    roofs: [[-747.24, 1.42], [-740.42, 1.42], [-725.91, 1.42]],
  },
]

const iron = 0x333c43, silver = 0xa1a9a9, shade = 0x717f83, white = 0xe4e6e1

export function vanNessStops(b: Batch, z: number, near: boolean, player?: Walker) {
  const blocks: ReturnType<Walker['box']>[] = []
  const owns = (v: number) => v >= z && v < z + 250
  for (const { rail, inward, roofs, lights, beacon } of stops) {
    const x = (d: number) => rail + inward * d
    const street = (v: number) => b.at(x(1), v)
    for (const [center, width] of roofs) {
      if (!owns(center)) continue
      const y = street(center) + 2.94
      const back = x(-0.1), front = x(width - 0.1), mid = (front + back) / 2
      // The slim scalloped edge is visible from the outside of both islands.
      // Use the shared two-sided batch for the canopy and its folded lips.
      if (near) {
        const height = (i: number) => y + 0.05 * Math.cos(Math.PI * i / 2)
        for (let i = 0; i < 24; i++) {
          const a = center - 2.7 + i * 0.225, c = a + 0.225
          const h = height(i), k = height(i + 1)
          b.quad('flat', white, [back, h, a], [front, h, a], [front, k, c], [back, k, c])
          for (const u of [back, front])
            b.quad('flat', white, [u, h, a], [u, k, c], [u, y - 0.105, c], [u, y - 0.105, a])
        }
        for (const end of [center - 2.7, center + 2.7])
          b.box(white, mid, y - 0.03, end, width, 0.15, 0.035)
        b.box(shade, x(0.2), y - 0.14, center, 0.11, 0.09, 5.3)
      } else b.box(white, mid, y - 0.04, center, width, 0.13, 5.4)

      // Clear panes between the silver mullions, with a frosted end panel.
      // Keep the entire boarding edge open, including under the wider roof.
      for (const offset of near ? [-2.49, -0.83, 0.83, 2.49] : [-2.49, 2.49]) {
        const v = center + offset
        const foot = street(v), top = y - 0.08
        b.box(silver, x(0.2), (foot + top) / 2, v, 0.12, top - foot, 0.105)
        if (near) b.box(shade, mid, y - 0.12, v, width - 0.08, 0.085, 0.085)
      }
      if (!near) continue
      const end = center - inward * 2.49
      const panel = width === 2.02 ? 1.11 : 0.83
      b.box(shade, x(0.2 + panel / 2), y - 1.34, end, panel, 2.07, 0.085)
      b.box(0x93b4ae, x(0.2 + panel / 2), y - 1.34, end, panel - 0.09, 1.93, 0.094)
      b.box(silver, x(0.2 + panel), y - 1.24, end, 0.07, 2.28, 0.09)
      b.box(0x92a6a7, x(0.2), y - 0.53, center, 0.045, 0.04, 5)
      if (player) {
        blocks.push(player.box(x(0.2), y - 1.52, center, 0.14, 3.04, 5.09))
        blocks.push(player.box(x(0.2 + panel / 2), y - 1.34, end, panel + 0.06, 2.13, 0.105))
      }
    }

    // The crossing-side rail drops to an open handrail. Split exactly at
    // the tile seam so neither the fence nor its collider is emitted twice.
    for (const [a, c, bays] of [[-760.6, -750, 5], [-750, -722.7, 13], [-722.7, -721.35, 1]]) {
      if (!owns((a + c) / 2)) continue
      const low = bays === 1
      for (let i = 0; i < bays; i++) {
        const u = a + (c - a) * i / bays, v = a + (c - a) * (i + 1) / bays
        const h = street(u), k = street(v), high = low ? 1.03 : 1.48
        b.box(iron, rail, h + high / 2, u, 0.064, high, 0.065)
        if (low) b.box(iron, rail, k + high / 2, v, 0.06, high, 0.06)
        const bars = low ? 2 : near ? 11 : 3
        for (let j = 0; j < bars; j++) {
          const rise = high - j * (low ? 0.36 : 1.16 / (bars - 1))
          const t = near ? 0.058 : 0.11
          b.quad('flat', iron, [rail, h + rise, u], [rail, k + rise, v],
            [rail, k + rise - t, v], [rail, h + rise - t, u])
        }
        if (near && player)
          blocks.push(player.box(rail, (h + k + high) / 2, (u + v) / 2, 0.084, high + 0.14, v - u))
      }
    }
    if (!near) continue
    // At each end the square signal cap differs from the two cantilever
    // lights. Their poles stay behind the boarding aisle.
    for (const v of [beacon, ...lights]) {
      if (!owns(v)) continue
      const y = street(v)
      b.box(silver, x(0.26), y + 1.91, v, 0.11, 3.82, 0.11)
      if (v === beacon) {
        b.box(shade, x(0.26), y + 3.83, v, 0.36, 0.23, 0.35)
        b.box(white, x(0.26), y + 4, v, 0.61, 0.14, 0.58)
      } else {
        b.box(silver, x(0.99), y + 3.77, v, 1.55, 0.1, 0.105)
        b.box(shade, x(1.42), y + 3.87, v, 0.9, 0.16, 0.54)
        b.box(white, x(1.42), y + 3.76, v, 0.8, 0.07, 0.45)
      }
      if (player) blocks.push(player.box(x(0.26), y + 1.91, v, 0.14, 3.82, 0.14))
    }
  }
  return blocks
}

// Bake the paint into the two adjoining ground textures. Keep it on
// the roadway between crossing bands, independent of the view distance.
export function vanNessPaint(g: CanvasRenderingContext2D) {
  g.save()
  g.lineCap = 'butt'
  g.lineJoin = 'round'
  const line = (color: string, width: number, xs: number[], offset = 0) => {
    g.strokeStyle = color
    g.lineWidth = width
    g.beginPath()
    for (let i = 0; i < xs.length; i += 2) g.lineTo(xs[i] + offset, xs[i + 1])
    g.stroke()
  }
  const red = '#a74e4a', gold = '#ecbc59', white = '#e6e2dc'
  const west = [-1174.12, -615.55, -1174.14, -652, -1174.56, -676, -1174.88, -699.91]
  const east = [-1168.36, -615.55, -1168.66, -631, -1169.46, -655, -1170.94, -676, -1171.26, -699.91]
  const platform = [-1173.3, -721.23, -1173.3, -763, -1173.65, -804.24]
  line(red, 3.63, west)
  line(red, 3.63, east)
  line(red, 7.24, platform)
  for (const offset of [-0.12, 0.12]) {
    line(gold, 0.1, platform, offset)
    line(gold, 0.1, [-1172.2, -659, -1172.75, -676, -1173.07, -699.91], offset)
    line(white, 0.11, platform, Math.sign(offset) * 3.55)
  }
  line(white, 0.13, west, -1.84)
  line(white, 0.13, east, 1.84)
  g.setLineDash([3, 6])
  for (const x of [-1183.86, -1163.46]) line(white, 0.12, [x, -615.7, x - 0.09, -699.8])
  for (const x of [-1183.95, -1163.54]) line(white, 0.12, [x, -721.5, x - 0.09, -804.1])
  g.setLineDash([])
  g.fillStyle = gold
  for (const x of [-1179.34, -1169.35]) g.fillRect(x, -722.12, 2.06, 0.84)
  g.fillRect(-1172.1, -616.43, 1.8, 0.82)
  g.font = 'bold 85px sans-serif'
  g.fillStyle = white
  g.textAlign = 'center'
  for (const [x, z, dir] of [[-1168.6, -620, 1], [-1174.55, -693, -1], [-1171.86, -794, 1]]) {
    g.save()
    g.translate(x, z)
    g.scale(0.011 * dir, 0.021 * dir)
    for (const [i, word] of ['MUNI', 'GGT', 'ONLY'].entries()) g.fillText(word, 0, -i * 222, 210)
    g.restore()
  }
  g.restore()
}
