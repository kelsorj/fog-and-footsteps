// Alemany Farmers' Market, 100 Alemany Blvd. The two runs are 174 m and
// 102 m long. Measure along the roofs from the Tompkins end of each run.
// Painted panels are original illustrations, not photographs of the murals.
import { Wall, type Point } from './geometry'
import { point, volume } from './houseDetails'
import type { Scene } from './irving'
import { artwork } from './waterfrontGeometry'

const blue = 0x42749a
const stone = 0xba9981
const lip = 0xe1c676
// The alignment reverses at the pedestrian passage between 60 and 62.
const putnamStart = 62
// Narrow edges along the Putnam run, seen through the blue arches.
const putnamPaint: Record<number, number> = {
  108: 0x254963,
  104: 0x448662,
  100: 0xded49a,
  96: 0x975937,
  92: 0x993731,
  88: 0x983434,
  84: 0x843337,
  80: 0x244637,
  76: 0x4f5b3d,
  72: 0x476889,
  68: 0x3c6172,
  64: 0x773737,
}
const tompkinsPaint: Record<number, number> = {
  38: 0x833c39,
  42: 0x843b34,
  46: 0x4a5372,
  50: 0x5b5861,
  54: 0x9d3b32,
  58: 0xe2d79c,
}

// Thirteen illustrations and the stall plates share one close-range sheet.
function paint(g: CanvasRenderingContext2D) {
  function oval(x: number, y: number, w: number, h: number, c: string, angle = 0) {
    g.beginPath()
    g.ellipse(x, y, w, h, angle, 0, Math.PI * 2)
    g.fillStyle = c
    g.fill()
  }
  g.scale(0.75, 0.75)
  for (let i = 0; i < 106; i++) {
    const [x, y] = plate(i)
    g.fillStyle = i < 54 ? '#fff8ea' : '#183242'
    g.textAlign = 'center'
    g.font = 'bold 23px sans-serif'
    g.fillText(String(i < 54 ? 2 * i + 2 : 1 + (i - 54) * 2), x + 24, y + 24, 42)
  }
  // The remaining strip holds the fluted awning and parking stencils.
  const [start, row] = plate(112)
  for (let x = start; x < 704; x += 8) {
    g.fillStyle = '#c9cbcc'
    g.fillRect(x, row, 8, 32)
    g.fillStyle = '#899196'
    g.fillRect(x, row, 3, 32)
    g.fillStyle = '#e8e9e9'
    g.fillRect(x + 3, row, 1.5, 32)
  }
  g.fillStyle = '#292d30'
  g.font = 'bold 9px sans-serif'
  for (const [i, word] of ['VENDOR', 'PARKING', 'ONLY'].entries()) g.fillText(word, 864, row + 9 + i * 10)
  for (let j = 0; j < 13; j++) {
    g.save()
    g.translate((j % 4) * 256, Math.floor(j / 4) * 256)
    g.beginPath()
    g.rect(0, 0, 256, 256)
    g.clip()
    g.fillStyle = ['#7db2c6', '#85c4c8', '#eec168', '#daa480'][j % 4]
    g.fillRect(0, 0, 256, 256)
    oval(185, 50, 27, 27, '#f7d579')
    for (let k = 0; k < 5; k++)
      oval(
        k % 2 ? 248 : 10,
        172 + k * 24,
        290,
        82,
        ['#63845d', '#436554', '#88a548', '#4b8b73', '#23585c'][k],
        (k % 2 ? 1 : -1) * 0.22,
      )
    if (j === 1) {
      for (const [x, y, r] of [
        [26, 17, 40],
        [136, 40, 43],
        [229, 20, 38],
        [34, 204, 52],
        [123, 223, 43],
        [228, 214, 48],
      ]) {
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4
          oval(
            x + r * 0.62 * Math.cos(a),
            y + r * 0.62 * Math.sin(a),
            r * 0.55,
            r * 0.31,
            i % 2 ? '#bd5e98' : '#e77e99',
            a,
          )
        }
        oval(x, y, r * 0.38, r * 0.38, '#faaf39')
      }
      g.fillStyle = '#142f39'
      g.fillRect(12, 80, 232, 96)
      g.fillStyle = '#f5e7c9'
      g.font = 'bold 40px Georgia'
      g.textAlign = 'center'
      g.fillText('FARMERS', 128, 121, 217)
      g.fillText('MARKET', 128, 162, 203)
    } else if (j >= 2) {
      const green = ['#164444', '#485827', '#2c5b42', '#23464a'][j % 4]
      const orange = ['#df9537', '#ac3a2e', '#d8b751', '#cc6542'][j % 4]
      if (j % 3 === 0) {
        // Orchards, hills and a painted sunrise.
        for (let i = 0; i < 6; i++) {
          const x = 18 + i * 44
          g.fillStyle = '#50352c'
          g.fillRect(x, 65 + 14 * i, 9, 88)
          oval(x, 65 + 14 * i, 39, 44, green)
          for (let l = 0; l < 11; l++) oval(x + 23 * Math.cos(l * 5), 65 + i * 14 + 25 * Math.sin(l * 3), 6, 7, orange)
        }
      } else if (j % 3 === 1) {
        for (let l = 0; l < 21; l++) {
          const x = 10 + l * 12,
            y = 80 + Math.cos(l * 0.58) * 45
          g.fillStyle = green
          g.fillRect(x, y, 5, 228 - y)
          oval(x + 10, y + 53, 36, 11, '#83a857', -0.85)
          oval(x - 20, y + 72, 31, 10, '#407456', 0.79)
          oval(x, y, 9, 34, orange)
          oval(x, y - 7, 4, 18, '#efcd8a')
        }
      } else {
        for (let i = 0; i < 3; i++) {
          const x = 44 + i * 80,
            y = 126 + 51 * Math.cos(i * 2 + j)
          oval(x, y, 57, 48 + 2 * j, green)
          oval(x, y, 51, 45 + 2 * j, orange)
          for (let l = 0; l < 6; l++) oval(x + 19 * Math.cos(l), y + 17 * Math.sin(l), 6, 12, '#f7dd95', l)
          oval(x - 18, y - 49, 38, 12, green, 0.51)
          oval(x + 19, y - 49, 32, 11, '#72a754', -0.6)
        }
      }
    } else {
      // A basket of fruit, fields and the figures visible on the short end.
      for (const x of [55, 188]) {
        oval(x, 171, 41, 86, x === 55 ? '#eee1c7' : '#f4eddd', x === 55 ? 0.38 : -0.3)
        oval(x + (x === 55 ? 24 : -25), 96, 21, 28, '#966344')
        oval(x + (x === 55 ? 21 : -21), 71, 51, 13, '#f8da96', x === 55 ? -0.22 : 0.22)
      }
      oval(121, 209, 62, 34, '#8c5229')
      for (let k = 0; k < 6; k++) oval(121, 228 - 7 * k, 52 + k * 3, 6, k % 2 ? '#d99c49' : '#b4762e')
      for (let i = 0; i < 8; i++) {
        const x = 80 + i * 12,
          y = 183 - 28 * Math.sin(i * 0.45)
        oval(x, y, 14, 15, ['#b73536', '#f8cc3e', '#f0852c', '#80a637'][(i + j) % 4])
        oval(x + 5, y - 12, 8, 3, '#245746', -0.6)
      }
    }
    const shade = g.createLinearGradient(0, 0, 0, 256)
    shade.addColorStop(0, 'rgba(28,32,44,.52)')
    shade.addColorStop(0.6, 'rgba(54,40,26,.04)')
    shade.addColorStop(1, 'rgba(39,34,27,.28)')
    g.fillStyle = shade
    g.fillRect(0, 0, 256, 256)
    g.strokeStyle = '#675149'
    g.lineWidth = 9
    g.strokeRect(0, 0, 256, 256)
    g.restore()
  }
}

function plate(i: number) {
  return [256 + (i % 16) * 48, 768 + Math.floor(i / 16) * 32]
}

// SF Real Estate Division RFP 24-001, exhibit A-2 (2024). Numbered
// vendor spaces share a structural bay in pairs. P is a pedestrian opening.
// The divider spacing within each run is an estimate from the roof survey.
export function marketBays(wide: boolean, length: number) {
  const bays: { start: number; end: number; stalls: number[] }[] = []
  const unit = (length - 0.56) / (wide ? 33 : 56)
  let start = 0.28
  function append(stalls: number[]) {
    const end = start + unit * (stalls.length || 1)
    bays.push({ start, end, stalls })
    start = end
  }
  for (let number = wide ? 9 : 2; number <= (wide ? 71 : 108); number += 4) {
    append([number, number + 2])
    if (number === 14 || number === 58 || number === 41) append([])
  }
  return bays
}

export function marketPavilions(s: Scene, wide: boolean, depth: number) {
  const { b, w, parts, near, base, owned } = s
  const bays = marketBays(wide, w.len)
  const count = bays.length
  // The 2023 returns rise about 1.1 and 1.8 m up the two roofs. A
  // citywide median height leaves almost no headroom at the uphill end.
  const roofAt = (u: number) => (wide ? 10.52 + 0.011 * u : 9.85 + 0.0105 * u)
  const key = 'alemany-art'
  const detail = near && typeof document !== 'undefined'
  if (detail && !b.materials[key]) {
    artwork(b, key, 768, 768, paint)
    owned.push(b.materials[key] as Scene['owned'][number])
  }
  function solid(u: number, d: number, width: number, span: number, y: number, top: number, c: number) {
    w.ledge(c, u, (y + top) / 2, width, top - y, span, -d)
    parts.push(volume(w, u, -d, width, span, y, top))
  }
  function panel(u: number, d: number, width: number, y: number, h: number, j: number, putnamEnd: boolean) {
    if (!detail) return
    const a = point(w, u, -d - width / 2),
      z = point(w, u, -d + width / 2)
    function draw(face: Wall, index: number, tint = 0xffffff) {
      const v = (3 - Math.floor(index / 4)) / 4
      face.face(key, tint, 0, y, width, h, 0.108, [
        (index % 4) / 4 + 0.004,
        v + 0.006,
        ((index % 4) + 1) / 4 - 0.004,
        v + 0.244,
      ])
    }
    draw(new Wall(b, ...a, ...z), j)
    // 513324170077872 shows a floral market sign facing Putnam.
    draw(new Wall(b, ...z, ...a), putnamEnd ? 1 : j, putnamEnd ? 0xabcbff : 0xffffff)
  }
  const edge = wide ? w : new Wall(b, ...point(w, w.len, -depth), ...point(w, 0, -depth))
  // bhousel, 2016-10-04: 740741896605196, 498163598045010,
  // 475630146876856 and 469486921000999 follow the loading side.
  // The white fascia continues beyond both ends of the roof. Only
  // the gap after 43 crosses the deck. The outer elevations are 2023
  // laser samples. Interpolate beneath the opaque roof.
  if (wide) {
    const rail = new Wall(b, ...point(w, 149.5, -6.68), ...point(w, -12.55, -6.68))
    function deck(start: number, end: number, top: number, number: number, recess?: number) {
      const span = end - start
      const mid = (start + end) / 2
      if (recess === undefined) {
        solid(mid, 5.36, span, 2.64, base, top, 0x9c9082)
      } else {
        // 519278392788379 and 855075365222355 show the Putnam
        // shoulders. At both exposed ends the 2023 returns drop to
        // pavement in 0.88 m slots at roughly 3.05 m intervals.
        // The back of each slot stops short of the loading edge.
        solid(mid, 5.89, span, 1.58, base, top, 0x9c9082)
        const shoulder = (a: number, b: number) => solid((a + b) / 2, 4.57, b - a, 1.06, base, top, 0xada49a)
        if (number !== 73) shoulder(start, recess - 0.44)
        shoulder(recess + 0.44, end)
      }
      if (!near) return
      const at = 149.5 - mid
      rail.ledge(0xe7e8e3, at, top - 0.17, span, 0.31, 0.051, 0.025)
      rail.ledge(0x393638, at, top - 0.34, span, 0.04, 0.08, 0.04)
      for (const dx of [-1.23, -0.62, 0.32, 1.3]) rail.ledge(0x393638, at + dx, top - 0.19, 0.037, 0.037, 0.025, 0.056)
      if (!detail) return
      const [x, y] = plate(54 + (number - 1) / 2)
      const uv: [number, number, number, number] = [
        (x + 1) / 1024,
        1 - (y + 31) / 1024,
        (x + 47) / 1024,
        1 - (y + 1) / 1024,
      ]
      rail.face(key, 0xffffff, at - 0.205, top - 0.24, 0.31, 0.23, 0.06, uv)
      rail.face(key, 0xffffff, at + 0.49, top - 0.296, 0.65, 0.26, 0.06, [834 / 1024, 1 / 1024, 894 / 1024, 31 / 1024])
      if (number < 9 || number > 71) return
      // Small square numbers flank the arches above the white strip.
      const label = at + (number % 4 === 1 ? 1.23 : -1.23)
      const y0 = roofAt(mid) - 0.83
      rail.face('flat', 0xc9b398, label - 0.085, y0, 0.17, 0.17, 0.017)
      rail.face(key, 0xffffff, label - 0.078, y0 + 0.014, 0.156, 0.152, 0.021, uv)
    }
    const first = (bays[0].start + 12.55) / 4
    for (let i = 0; i < 4; i++)
      deck(-12.55 + first * i, -12.55 + first * (i + 1), 7.42 + i * 0.03, 1 + i * 2, -11.09 + i * 3.048)
    for (const { start, end, stalls } of bays) {
      const half = (end - start) / 2
      for (const [i, number] of stalls.entries()) {
        const l = start + half * i
        deck(l, l + half, 7.51 + 0.01 * (l + half / 2), number)
      }
    }
    const tail = [8.54, 8.6, 8.65, 8.7, 8.73, 8.7, 8.66, 8.64, 8.65, 8.68, 8.73, 8.81, 8.88, 8.96, 9.01, 9.05]
    const last = bays[count - 1].end
    const span = (149.5 - last) / tail.length
    for (const [i, top] of tail.entries())
      deck(last + i * span, last + (i + 1) * span, top, 73 + 2 * i, 101.86 + i * 3.048)
  }
  for (let i = 0; i <= count; i++) {
    const u = bays[i]?.start ?? w.len - 0.28,
      h = roofAt(u)
    const d = wide ? 4.89 : depth * 0.42
    const span = wide ? 3.54 : 3.26
    const bottom = b.at(...point(w, u, -d))
    const color = wide ? blue : stone
    let paintEdge: number | undefined
    if (!wide) {
      if (i > 0 && bays[i - 1].stalls.length) paintEdge = putnamPaint[bays[i - 1].stalls[1]]
      if (bays[i]?.stalls.length) paintEdge ??= tompkinsPaint[bays[i].stalls[0]]
    }
    solid(u, d, 0.21, span, base, h - 0.12, paintEdge ?? (i % 2 ? 0x53675e : 0x865e53))
    panel(
      u,
      d,
      span - 0.08,
      bottom + 0.1,
      h - bottom - 0.37,
      // 740741896605196 shows green hills on the short end.
      i === 0 ? (wide ? 12 : 0) : 2 + ((i * 5 + (wide ? 7 : 0)) % 11),
      !wide && i === count,
    )
    // Concrete returns flare out under the eaves of the blue roof.
    if (wide) {
      // Red piers on the public side in 2976686802609876 and
      // 935111783914504. The center is obscured from both ends.
      if (i === 1 || i === 2 || i >= count - 2) {
        // The last pier ends flush with the wall beside the first recess.
        const center = i === count ? u - 0.155 : u
        solid(center, 3.3, 0.52, 0.42, base, h - 0.3, i === 1 || i === count ? 0x942933 : 0x79312e)
      }
      for (const sign of [-1, 1]) {
        const v = d + (sign * span) / 2
        const curve = [0, 0.18, 0.43, 0.78, 1.24]
        for (let k = 0; k < 4; k++) {
          const height = [0.98, 0.6, 0.37, 0.28, 0.22]
          for (const offset of [-0.105, 0.105]) {
            const pt = (n: number, top: boolean) => w.pt(u + offset, h - (top ? 0.13 : height[n]), -v - sign * curve[n])
            b.quad('flat', color, pt(k, false), pt(k + 1, false), pt(k + 1, true), pt(k, true))
          }
          b.quad(
            'flat',
            color,
            w.pt(u - 0.105, h - height[k], -v - sign * curve[k]),
            w.pt(u + 0.105, h - height[k], -v - sign * curve[k]),
            w.pt(u + 0.105, h - height[k + 1], -v - sign * curve[k + 1]),
            w.pt(u - 0.105, h - height[k + 1], -v - sign * curve[k + 1]),
          )
        }
      }
    }
    if (i === count) break
    const { end: limit, stalls } = bays[i]
    const run = limit - u
    const x = i === 0 ? 0 : u,
      end = i + 1 === count ? w.len : u + run
    const mid = (x + end) / 2,
      top = roofAt(mid)
    solid(mid, depth / 2, end - x, depth, top - 0.17, top, wide ? 0x527da0 : 0xc1beb4)
    // Parking-side piers and shallow elliptical headers are visible
    // in 518262702515894. Keep the heads above the open pavement.
    if (wide && stalls.length) {
      const color = 0x8c584e
      for (const at of [u + 0.096, limit - 0.096]) w.ledge(color, at, top - 1.72, 0.38, 2.65, 0.41, -6.475)
      const steps = near ? 12 : 6
      const pt = (k: number, v: number, upper = false) => {
        const angle = (k * Math.PI) / steps
        return w.pt(
          u + run / 2 + (run / 2 - 0.265) * Math.cos(angle),
          top - (upper ? 0.11 : 1.08 - 0.55 * Math.sin(angle)),
          -v,
        )
      }
      for (let k = 0; k < steps; k++) {
        b.quad('flat', blue, pt(k, 6.68), pt(k + 1, 6.68), pt(k + 1, 6.68, true), pt(k, 6.68, true))
        b.quad('flat', blue, pt(k + 1, 6.27), pt(k, 6.27), pt(k, 6.27, true), pt(k + 1, 6.27, true))
        b.quad('flat', color, pt(k, 6.27), pt(k + 1, 6.27), pt(k + 1, 6.68), pt(k, 6.68))
      }
    }
    // At the Tompkins end, photos 129652385855477 and 370027671003580
    // show the front of each partition behind a numbered counter. The
    // first counter is shorter and butts against the end wall.
    // 3405285859697736 and 500303021152953 continue the same details
    // past the first crossing. The truck obscures part of 36.
    // Through the blue arches, 187711363172203, 284521596636163,
    // 498163598045010 and 873415936575541 fill in the row to 60.
    // 791850975102028 and 475630146876856 show 62 through 72.
    // As in 1191632081289921 and 285027329831481 at Putnam,
    // the uphill run has the divider behind the second counter.
    // Where digits are indistinct, use the order on exhibit A-2.
    if (near) {
      for (const edge of [0.05, depth - 0.05])
        w.ledge(wide ? blue : 0xb6b8b5, mid, top - 0.15, end - x, 0.33, 0.105, -edge)
      if (!wide && detail) {
        const [a, v] = plate(112)
        b.quad(
          key,
          0xffffff,
          w.pt(end, top - 0.54, -depth - 0.76),
          w.pt(x, top - 0.54, -depth - 0.76),
          w.pt(x, top - 0.02, -depth - 0.06),
          w.pt(end, top - 0.02, -depth - 0.06),
          [(a + 1) / 1024, 1 / 1024, 703 / 1024, 1 - (v + 1) / 1024],
        )
      }
    }
    for (const [j, number] of stalls.entries()) {
      let width = run * 0.36
      let cx = u + run * (j ? 0.76 : 0.24)
      if (!wide) {
        if (number === 4 || number === 106) width = 2.04
        else if (number === 18) width = 1.64
        else if (number === 2) width = 1.2
        else if (number === 108) width = 1.38
        if (number === 2) cx = u + 0.105 + width / 2
        else if (number === 18) cx = u + 0.41
        else if (number === 108) cx = limit + 0.105 - width / 2
        else cx = u + ((j + (number >= putnamStart ? 1 : 0)) * run) / 2
      }
      const v = wide ? depth * 0.34 : depth - 0.98
      const ground = b.at(...point(w, cx, -v))
      const height = wide ? 0.345 : 0.47
      solid(cx, v, width, 0.6, ground - 0.28, ground + height, wide ? stone : 0xb18e7e)
      if (near) w.ledge(wide ? 0xd3b39b : 0x575966, cx, ground + height + 0.015, width, 0.05, 0.64, -v)
      if (detail && !wide) {
        const [a, row] = plate(number / 2 - 1)
        const left = w.len - cx - width / 2 + 0.018
        edge.face(key, 0xffffff, left, ground + 0.274, 0.36, 0.18, v + 0.308 - depth, [
          (a + 1) / 1024,
          1 - (row + 31) / 1024,
          (a + 47) / 1024,
          1 - (row + 1) / 1024,
        ])
      }
    }
  }
  for (const u of [0.05, w.len - 0.05]) {
    const h = roofAt(u)
    const putnam = !wide && u > w.len / 2
    w.ledge(wide ? blue : putnam ? 0xb6b8b5 : lip, u, h - 0.11, 0.1, 0.24, depth, -depth / 2)
    if (putnam && near) {
      // Blue braces under the end eave in 1379001659151116.
      for (const [a, z] of [
        [0.64, 0.08],
        [3.87, depth - 0.08],
      ]) {
        b.rod(putnamPaint[108], w.pt(w.len - 0.18, h - 0.91, -a), w.pt(u, h - 0.19, -z), 0.11, 'matte', 'box')
      }
    }
  }
}

// Surveyed footprint axes in the local ground canvas. Draw on both
// intersected tiles so paint and sidewalk strips continue across x=-1000.
export function alemanyPaving(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(-978.3, 6073.39)
  g.transform(-0.866025, 0.5, 0.5, 0.866025, 0, 0)
  const apron: Point[] = [
    [-10, -6],
    [4, -21],
    [132, -26],
    [168, -10],
    [186, 3],
    // The 2022 overhead and 469486921000999 show asphalt on
    // both sides of the exposed platform through the end of 103.
    [194, 16],
    [197, 34],
    [172, 50],
    [119, 54],
    [84, 54],
    [45, 43],
    [16, 33],
    [-6, 11],
  ]
  g.beginPath()
  for (const p of apron) g.lineTo(...p)
  g.closePath()
  g.fillStyle = '#696869'
  g.fill()
  g.clip()
  g.fillStyle = '#bbb3a7'
  g.fillRect(-0.4, -0.12, 174.5, 5.95)
  g.fillRect(40.1, 18.6, 103, 7.15)
  g.fillRect(27.6, 21.75, 163.15, 4.05)
  // Office paving and planted strip along the screened windows.
  g.fillRect(89, 36.6, 18.9, 8.1)
  g.fillStyle = '#846e55'
  g.fillRect(89.5, 44.25, 18.1, 2.73)
  // Both public crossings on exhibit A-1 line up with P on A-2.
  // Leave the gaps open all the way across the loading lanes.
  const bays = marketBays(false, 173.76)
  g.fillStyle = '#dad8cd'
  for (const { start, end, stalls } of bays) {
    if (!stalls.length) {
      for (let j = 0; j < 17; j++) g.fillRect(start + 0.24, 6.4 + j * 0.71, end - start - 0.48, 0.32)
      continue
    }
    for (const u of [start, (start + end) / 2, end]) {
      g.fillRect(u, -7, 0.115, 5.12)
      g.fillRect(u, 5.95, 0.115, 5.12)
    }
  }
  for (const { start, end, stalls } of marketBays(true, 101.69)) {
    if (!stalls.length) continue
    for (const u of [start, (start + end) / 2, end]) g.fillRect(40.675 + u, 29.3, 0.115, 5.12)
  }
  // 873415936575541 and 381076709740380: clear zones for
  // turning vehicles beside the two short walls, read from the sheds.
  g.save()
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = '900 100px Arial'
  g.scale(0.011, -0.011)
  for (const [u, d] of [
    [86.45, 43.35],
    [118.2, 42.3],
  ]) {
    g.fillText('KEEP', u / 0.011, -d / 0.011 - 48)
    g.fillText('CLEAR', u / 0.011, -d / 0.011 + 48)
  }
  g.restore()
  g.fillStyle = '#d3c380'
  for (let i = 0; i <= 4; i++) g.fillRect(40.675 - i * 3.08, 18.3, 0.12, 5.3)
  for (let i = 0; i <= 16; i++) g.fillRect(142.1 + i * 3.005, 18.3, 0.12, 5.3)
  g.restore()
}
