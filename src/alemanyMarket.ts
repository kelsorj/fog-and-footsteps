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
const paintedCounters = 16

// Thirteen illustrations and the stall plates share one close-range sheet.
function paint(g: CanvasRenderingContext2D) {
  function oval(x: number, y: number, w: number, h: number, c: string, angle = 0) {
    g.beginPath()
    g.ellipse(x, y, w, h, angle, 0, Math.PI * 2)
    g.fillStyle = c
    g.fill()
  }
  g.scale(0.75, 0.75)
  for (let i = 0; i < 86; i++) {
    const [x, y] = plate(i)
    if (i >= paintedCounters) {
      g.fillStyle = '#173446'
      g.fillRect(x, y, 64, 32)
      g.fillStyle = '#f5e6b5'
      g.fillRect(x + 4, y + 3, 56, 26)
    }
    g.fillStyle = i < paintedCounters ? '#fff8ea' : '#183242'
    g.textAlign = 'center'
    g.font = 'bold 23px sans-serif'
    g.fillText(String(i < 54 ? 2 * i + 2 : 9 + (i - 54) * 2), x + 32, y + 24)
  }
  // The remaining strip holds the fluted awning and parking stencils.
  const [start, row] = plate(86)
  for (let x = start; x < 704; x += 8) {
    g.fillStyle = '#c9cbcc'
    g.fillRect(x, row, 8, 32)
    g.fillStyle = '#899196'
    g.fillRect(x, row, 3, 32)
    g.fillStyle = '#e8e9e9'
    g.fillRect(x + 3, row, 1.5, 32)
  }
  g.fillStyle = '#292d30'
  for (let i = 0; i < 4; i++) g.fillText(String(1 + i * 2), 720 + 32 * i, row + 24)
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
  return [256 + (i % 12) * 64, 768 + Math.floor(i / 12) * 32]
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
  function panel(u: number, d: number, width: number, y: number, h: number, j: number) {
    if (!detail) return
    const a = point(w, u, -d - width / 2),
      z = point(w, u, -d + width / 2)
    const v = (3 - Math.floor(j / 4)) / 4
    for (const face of [new Wall(b, ...a, ...z), new Wall(b, ...z, ...a)])
      face.face(key, 0xffffff, 0, y, width, h, 0.108, [
        (j % 4) / 4 + 0.004,
        v + 0.006,
        ((j % 4) + 1) / 4 - 0.004,
        v + 0.244,
      ])
  }
  const edge = wide ? w : new Wall(b, ...point(w, w.len, -depth), ...point(w, 0, -depth))
  // Mapillary 3405285859697736 shows a continuous loading platform
  // outside the blue roof. The 2023 surface rises from 7.42 to 7.51 m.
  if (wide) {
    const rail = new Wall(b, ...point(w, 0.15, -6.68), ...point(w, -12.55, -6.68))
    for (let i = 0; i < 4; i++) {
      const span = rail.len / 4
      const mid = (i + 0.5) * span
      const top = 7.42 + i * 0.03
      solid(-12.55 + mid, 5.36, span, 2.64, base, top, 0x9c9082)
      if (!near) continue
      const at = rail.len - mid
      rail.ledge(0xe7e8e3, at, top - 0.17, span, 0.31, 0.051, 0.025)
      rail.ledge(0x393638, at, top - 0.34, span, 0.04, 0.08, 0.04)
      for (const dx of [-1.23, -0.62, 0.32, 1.3]) rail.ledge(0x393638, at + dx, top - 0.19, 0.037, 0.037, 0.025, 0.056)
      if (detail) {
        const u = 704 + 32 * i
        rail.face(key, 0xffffff, at - 0.16, top - 0.24, 0.22, 0.23, 0.06, [
          (u + 1) / 1024,
          1 / 1024,
          (u + 31) / 1024,
          31 / 1024,
        ])
        rail.face(key, 0xffffff, at + 0.49, top - 0.296, 0.65, 0.26, 0.06, [
          834 / 1024,
          1 / 1024,
          894 / 1024,
          31 / 1024,
        ])
      }
    }
  }
  for (let i = 0; i <= count; i++) {
    const u = bays[i]?.start ?? w.len - 0.28,
      h = roofAt(u)
    const d = wide ? depth * 0.52 : depth * 0.42
    const span = wide ? 3.54 : 3.26
    const bottom = b.at(...point(w, u, -d))
    const color = wide ? blue : stone
    solid(u, d, 0.21, span, base, h - 0.12, i % 2 ? 0x53675e : 0x865e53)
    panel(
      u,
      d,
      span - 0.08,
      bottom + 0.1,
      h - bottom - 0.37,
      i === 0 ? (wide ? 1 : 0) : 2 + ((i * 5 + (wide ? 7 : 0)) % 11),
    )
    // Concrete returns flare out under the eaves of the blue roof.
    if (wide) {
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
    // At the Tompkins end, photos 129652385855477 and 370027671003580
    // show the front of each partition behind a numbered counter. The
    // first counter is shorter and butts against the end wall.
    // 3405285859697736 and 500303021152953 continue the same details
    // past the crossing to 32, where the parked truck obscures the row.
    const observed = !wide && stalls.length > 0 && stalls[0] <= paintedCounters * 2
    const awning = observed || (!wide && i === 4)
    if (near) {
      for (const edge of [0.05, depth - 0.05])
        w.ledge(wide ? blue : 0xb6b8b5, mid, top - 0.15, end - x, 0.33, 0.105, -edge)
      if (!wide && !awning) w.ledge(lip, mid, top - 0.07, end - x, 0.12, 0.12, -depth)
      if (awning && detail) {
        const [a, v] = plate(86)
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
      const stub = observed && number === 2
      const width = stub ? 1.2 : number === 4 ? 2.04 : number === 18 ? 1.64 : run * 0.36
      const offset = stub ? 0.105 + width / 2 : number === 18 ? 0.41 : (j * run) / 2
      const cx = observed ? u + offset : u + run * (j ? 0.76 : 0.24)
      const v = wide ? depth * 0.34 : depth - 0.98
      const ground = b.at(...point(w, cx, -v))
      const height = observed ? 0.47 : 0.345
      solid(cx, v, width, 0.6, ground - 0.28, ground + height, observed ? 0xb18e7e : stone)
      if (near) w.ledge(observed ? 0x575966 : 0xd3b39b, cx, ground + height + 0.015, width, 0.05, 0.64, -v)
      if (detail) {
        const [a, row] = plate(wide ? 54 + (number - 9) / 2 : number / 2 - 1)
        const at = u + run * (j ? 0.75 : 0.25)
        const left = observed ? w.len - cx - width / 2 + 0.018 : (wide ? at : w.len - at) - 0.31
        const y = observed ? ground + 0.274 : top - 0.31
        const out = observed ? v + 0.308 - depth : wide ? 0.035 : 0.084
        const size = observed ? 0.18 : 0.31
        edge.face(key, 0xffffff, left, y, 2 * size, size, out, [
          (a + 1) / 1024,
          1 - (row + 31) / 1024,
          (a + 63) / 1024,
          1 - (row + 1) / 1024,
        ])
      }
    }
  }
  for (const u of [0.05, w.len - 0.05]) w.ledge(wide ? blue : lip, u, roofAt(u) - 0.11, 0.1, 0.24, depth, -depth / 2)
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
    [169, 26],
    [116, 48],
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
  g.fillRect(40.1, 18.6, 103, 10.35)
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
  g.fillStyle = '#d3c380'
  for (let i = 0; i <= 4; i++) g.fillRect(40.675 - i * 3.08, 18.3, 0.12, 5.3)
  for (let i = 0; i <= 16; i++) g.fillRect(142.365 + i * 3.08, 18.3, 0.12, 5.3)
  g.restore()
}
