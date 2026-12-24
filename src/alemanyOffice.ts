// Market office at 100 Alemany. bhousel, 2016-10-04: 873415936575541
// (restrooms), 187711363172203 (screen), 316544899862324 and
// 381076709740380 (roadside windows and Putnam end). The market-facing
// wall is largely hidden in these views. Its openings remain unsurveyed.
import { Wall, type Batch, type Building } from './geometry'
import { point, shrub, volume, type Part } from './houseDetails'
import type { Scene } from './irving'
import { recordProfile } from './surveyLevels'
import { lettering } from './waterfrontGeometry'

export function alemanyOffice(b: Batch, lot: Building, near: boolean, owned: Scene['owned'] = []) {
  const { p } = lot
  if (lot.id !== '0036667' || p.length !== 4 || p[0][0] !== -1033.08) return
  const w = new Wall(b, ...p[1], ...p[2])
  const parts: Part[] = []
  const brick = 0x994838,
    olive = 0x767563,
    dark = 0x263239
  const base = Math.min(lot.base, ...p.map((v) => b.at(...v))) - 0.34
  const left = 1.04,
    right = w.len - 1.19
  const face = (u: number, d: number) => point(w, u, -d)
  const a = face(left, 1.12),
    c = face(right, 1.12)
  const e = face(right, 8.04),
    f = face(left, 8.04)
  const end = new Wall(b, ...c, ...e),
    road = new Wall(b, ...e, ...f)
  const rest = new Wall(b, ...f, ...a)
  function box(x: number, d: number, width: number, depth: number, low: number, high: number, color: number) {
    w.ledge(color, x, (low + high) / 2, width, high - low, depth, -d)
    parts.push(volume(w, x, -d, width, depth, low, high))
  }
  const mid = (left + right) / 2
  box(mid, 4.58, right - left, 6.92, base, 8.92, brick)
  box(mid, 4.58, right - left, 6.92, 8.92, 10.21, olive)

  // Shallow butterfly section. USGS returns peak at the two eaves
  // and dip to 10.28 m near the center drain.
  function plane(l: number, r: number, yl: number, yr: number) {
    const pt = (u: number, d: number, y: number) => w.pt(u, y, -d)
    const outer = [pt(0, l, yl), pt(w.len, l, yl), pt(w.len, r, yr), pt(0, r, yr)]
    const inner = [pt(0, l, yl - 0.115), pt(w.len, l, yl - 0.115), pt(w.len, r, yr - 0.115), pt(0, r, yr - 0.115)]
    b.quad('flat', 0x918d7b, outer[0], outer[1], outer[2], outer[3])
    b.quad('flat', olive, inner[3], inner[2], inner[1], inner[0])
    for (const i of [0, 1, 2, 3]) {
      const j = (i + 1) % 4
      b.quad('flat', olive, inner[i], inner[j], outer[j], outer[i])
    }
    parts.push(volume(w, w.len / 2, -(l + r) / 2, w.len, r - l, Math.min(yl, yr) - 0.115, Math.max(yl, yr)))
  }
  plane(0, 5.3, 10.68, 10.28)
  plane(5.3, 8.88, 10.28, 10.53)
  // The higher wall closes the space over the windows below the rafter tails.
  box(mid, 1.19, right - left, 0.14, 10.21, 10.48, olive)
  box(mid, 7.97, right - left, 0.14, 10.21, 10.37, olive)

  // Brick privacy return with three vertically aligned square voids.
  const screen = new Wall(b, ...face(-0.32, 8.04), ...f)
  parts.push(volume(screen, screen.len / 2, 0, screen.len, 0.21, base, 8.92))
  for (const u of [0.25, screen.len - 0.25]) screen.ledge(brick, u, (base + 8.92) / 2, 0.5, 8.92 - base, 0.21)
  for (const [low, high] of [
    [base, 7.46],
    [7.76, 7.98],
    [8.28, 8.48],
    [8.78, 8.92],
  ])
    screen.ledge(brick, screen.len / 2, (low + high) / 2, screen.len - 1, high - low, 0.21)
  parts.push(volume(rest, 4.45, 0.21, 0.49, 0.42, base, 8.14))
  rest.ledge(dark, 4.45, (base + 8.14) / 2, 0.37, 8.14 - base, 0.34, 0.17)
  rest.ledge(0x7c817b, 4.45, 8.15, 0.49, 0.1, 0.42, 0.21)
  if (near) {
    function sign(wall: Wall, center: number, y: number, width: number, text: string) {
      if (typeof document === 'undefined') return
      const key = 'alemany-office-' + text
      if (!b.materials[key]) {
        lettering(b, key, text, '#162430', '#edece3')
        owned.push(b.materials[key] as Scene['owned'][number])
      }
      wall.face(key, 0xffffff, center - width / 2, y, width, 0.43, 0.035)
    }
    for (const wall of [road, end, rest, new Wall(b, ...a, ...c)]) {
      for (let i = 0; i < 20; i++) wall.face('flat', 0x7d4237, 0, 8.89 - i * 0.086, wall.len, 0.009, 0.006)
      wall.ledge(0x814338, wall.len / 2, 8.92, wall.len, 0.055, 0.065, 0.008)
    }
    for (let x = 0.42; x < w.len; x += 1.42) {
      w.ledge(olive, x, 10.46, 0.094, 0.1, 1.19, -0.59)
      w.ledge(olive, x, 10.33, 0.094, 0.1, 0.9, -8.44)
    }
    for (const [wall, count] of [
      [road, 10],
      [end, 4],
    ] as const) {
      const pitch = (wall.len - 0.18) / count
      for (let i = 0; i < count; i++) {
        const x = 0.09 + pitch * (i + 0.5)
        wall.face('flat', dark, x - pitch / 2 + 0.1, 8.99, pitch - 0.2, 0.82, 0.017)
        if (wall === end || i < 2 || i >= 8)
          for (let k = 0; k < 4; k++) wall.ledge(0x616561, x, 9.11 + 0.2 * k, pitch - 0.22, 0.121, 0.07, 0.039)
      }
    }
    sign(rest, 3.52, 9.04, 3.39, 'FARMERS MARKET')
    sign(road, 3.4, 9.85, 3.38, 'FARMERS MARKET')
    sign(road, 0.92, 9.85, 1.12, '100')
    sign(end, end.len - 0.91, 9.85, 1.12, '100')
    for (const x of [1.07, 5.97]) {
      const level = b.at(...point(rest, x, 0))
      rest.face('flat', 0x343632, x - 0.57, level - 0.1, 1.14, 2.32, 0.033)
      rest.face('flat', dark, x - 0.49, level - 0.08, 0.98, 2.2, 0.054)
      rest.ledge(0xa09b88, x + 0.37, level + 1.1, 0.036, 0.26, 0.066, 0.082)
      rest.face('flat', 0x244e88, x - 0.104, level + 1.42, 0.208, 0.27, 0.073)
      rest.face('flat', 0xf1ede1, x - 0.073, level + 1.3, 0.146, 0.132, 0.074)
      rest.ledge(0x51473b, x, 10.14, 0.39, 0.13, 0.3, 0.5)
      rest.ledge(0xffcf80, x, 10.04, 0.32, 0.12, 0.24, 0.5)
    }
    road.ledge(0x85827d, 6.55, 7.81, 1.16, 0.82, 0.23, 0.12)
    for (const x of [1.8, 3.4, 5.1, 9.8, 11.2, 12.6, 14.2]) shrub(road, x, 0.79, x === 11.2 ? 3.1 : 1.69)
  }
  lot.top = 10.68
  return recordProfile(lot, parts)
}
