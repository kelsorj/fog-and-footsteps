import type { Point } from './geometry'

export type Segment = { a: Point; b: Point; name: string; major: boolean }

export function streetLabels(
  g: CanvasRenderingContext2D,
  roads: Iterable<Segment>,
  pos: (x: number, z: number) => Point,
  w: number,
  h: number,
  inset: boolean,
) {
  const ranked = []
  for (const { a, b, name, major } of roads) {
    if (!name || /^(Unnamed|Unknown)| (Ramp|Tunl)$/.test(name)) continue
    const [x, y] = pos(...a),
      [u, v] = pos(...b)
    const len = Math.hypot(u - x, v - y)
    if (len < 24) continue
    let angle = Math.atan2(v - y, u - x)
    if (Math.abs(angle) > Math.PI / 2) angle -= Math.sign(angle) * Math.PI
    const dx = (u - x) / len,
      dy = (v - y) / len
    const near = Math.max(0, Math.min(len, (w / 2 - x) * dx + (h / 2 - y) * dy))
    const dist = Math.hypot(x + near * dx - w / 2, y + near * dy - h / 2)
    if (dist > Math.hypot(w, h) / 2) continue
    ranked.push({ x, y, dx, dy, len, angle, name, major, near, score: dist + (major ? 0 : 112) })
  }
  ranked.sort((a, b) => a.score - b.score)
  const labels = new Set<string>(),
    occupied: Point[] = []
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.lineJoin = 'round'
  g.strokeStyle = '#172733'
  g.lineWidth = 3.2
  for (const road of ranked) {
    const { name, major, len, angle, dx, dy } = road
    if (labels.has(name)) continue
    g.font = (major ? '600 11' : '500 10') + 'px system-ui'
    const length = g.measureText(name).width
    if (length > len + 22) continue
    for (const mid of [
      len / 2,
      road.near - length / 2 - 22,
      road.near + length / 2 + 22,
      len * 0.32,
      len * 0.68,
    ]) {
      if (mid < length / 2 - 11 || mid > len - length / 2 + 11) continue
      const x = road.x + mid * dx,
        y = road.y + mid * dy
      const spots: Point[] = []
      let free = true
      for (let j = 0, n = Math.ceil(length / 6); j <= n; j++) {
        const u = x + (j / n - 0.5) * length * dx,
          v = y + (j / n - 0.5) * length * dy
        if (
          u < 11 ||
          v < 13 ||
          u > w - 11 ||
          v > h - 13 ||
          (!inset && ((u < 72 && v < 158) || (u > w - 76 && v < 76) || v > h - 54)) ||
          (inset &&
            (Math.hypot(u - w / 2, v - h / 2) < 22 ||
              (u < 65 && v > h - 34) ||
              (u > w - 44 && v < 43) ||
              (u > w - 66 && v > h - 38) ||
              (Math.abs(u - w / 2) < 24 && v < 22))) ||
          occupied.some(([a, b]) => (a - u) ** 2 + (b - v) ** 2 < 17 ** 2)
        ) {
          free = false
          break
        }
        spots.push([u, v])
      }
      if (!free) continue
      occupied.push(...spots)
      labels.add(name)
      g.save()
      g.translate(x, y)
      g.rotate(angle)
      g.strokeText(name, 0, 0)
      g.fillStyle = major ? '#f4f6f5' : '#bed1dc'
      g.fillText(name, 0, 0)
      g.restore()
      break
    }
  }
  return [...labels].join(', ')
}
