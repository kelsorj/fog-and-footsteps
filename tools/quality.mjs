// Track signed vertical edges over a window-sized height. A local gradient
// alone classifies a staircase of near-vertical pixels as perfectly upright.
function lean(luma, w, h) {
  const step = Math.min(12, Math.floor(h / 8))
  if (step < 4) return 0
  const span = 2 * step
  const radius = Math.ceil(span * 0.28)
  const votes = new Float64Array(2 * radius + 1)
  const edge = (i) => luma[i + 1] - luma[i - 1]
  let samples = 0
  for (let y = 2; y + span < h * 0.9; y += 2) {
    for (let x = radius + 2; x < w - radius - 2; x++) {
      const i = y * w + x
      const s = Math.sign(edge(i)),
        strength = Math.abs(edge(i))
      if (strength < 32 || strength < Math.abs(edge(i - 1)) || strength <= Math.abs(edge(i + 1))) continue
      let best = 22,
        drift = 0
      for (let d = -radius; d <= radius; d++) {
        const end = i + span * w + d
        const tail = s * edge(end)
        if (tail < 23 || tail < s * edge(end - 1) || tail <= s * edge(end + 1)) continue
        const mid = i + step * w + Math.floor(d / 2)
        const middle = d % 2 ? Math.max(s * edge(mid), s * edge(mid + 1)) : s * edge(mid)
        const value = Math.min(middle, tail) - 1.5 * Math.abs(d)
        if (value > best) {
          drift = d
          best = value
        }
      }
      if (best <= 22) continue
      samples++
      votes[drift + radius]++
    }
  }
  if (samples < 18) return 0
  let peak = radius
  for (let i = 0; i < votes.length; i++) if (votes[i] > votes[peak]) peak = i
  let mass = 0,
    shift = 0
  for (let i = Math.max(0, peak - 1); i <= Math.min(peak + 1, votes.length - 1); i++) {
    mass += votes[i]
    shift += votes[i] * (i - radius)
  }
  return mass >= samples * 0.55 ? shift / (mass * span) : 0
}

// Score a rectified RGB wall, not a full panorama. Roofline and central
// occlusions are more conspicuous than objects close to a curb.
export function screen(rgb, w, h, density) {
  let pink = 0,
    pale = 0,
    sky = 0,
    trees = 0,
    clipped = 0,
    detail = 0,
    axial = 0,
    edges = 0,
    total = 0,
    cap = 0,
    ncap = 0,
    center = 0,
    lost = 0
  const luma = new Uint8Array(w * h)
  for (let i = 0; i < w * h; i++) {
    const [r, g, b] = [rgb[3 * i], rgb[3 * i + 1], rgb[3 * i + 2]]
    const x = (i % w) / w,
      y = Math.floor(i / w) / h
    const green = g > r * 1.1 && g > b * 1.14 && g - Math.min(r, b) > 9
    const blue = y < 0.65 && b > 130 && b > r * 1.18 && g > r * 1.08 && b > g * 1.055
    const l = (luma[i] = Math.round(0.299 * r + 0.587 * g + 0.114 * b))
    if (y > 0.87) continue
    total++
    if (r > g * 1.21 && b > g * 1.12 && r - g > 17) pink++
    if (green) trees++
    if (blue) sky++
    if (l < 14 || l > 247) clipped++
    if (y < 0.12) {
      ncap++
      if (l > 195 && b > r + 4 && b - g < 27) pale++
      if (blue || l > 247) cap++
    }
    if (x > 0.2 && x < 0.8 && y > 0.08 && y < 0.72) {
      center++
      if (green || blue || l < 13 || l > 249) lost++
    }
    if (x < 0.01 || y < 0.01 || i < w) continue
    const a = Math.abs(l - luma[i - 1]),
      b0 = Math.abs(l - luma[i - w])
    detail += Math.abs(2 * l - luma[i - 1] - luma[i - w])
    if (Math.max(a, b0) > 22) {
      edges++
      if (Math.min(a, b0) * 3 < Math.max(a, b0)) axial++
    }
  }
  const metrics = {
    density,
    cast: pink / total,
    haze: pale / ncap,
    sky: sky / total,
    canopy: trees / total,
    clipping: clipped / total,
    roof: cap / ncap,
    obstruction: lost / center,
    detail: detail / total,
    edges: edges / total,
    alignment: axial / Math.max(edges, 1),
    lean: lean(luma, w, h),
  }
  const reasons = []
  if (!Number.isFinite(density) || density < 8) reasons.push('resolution')
  if (metrics.cast > 0.23) reasons.push('color cast')
  if (metrics.haze > 0.5) reasons.push('washed out roofline')
  if (metrics.sky > 0.075 || metrics.roof > 0.32) reasons.push('sky')
  if (metrics.canopy > 0.13 || metrics.obstruction > 0.17) reasons.push('occlusion')
  if (metrics.clipping > 0.19) reasons.push('exposure')
  if (metrics.detail < 5 || metrics.edges < 0.037) reasons.push('low detail')
  if (metrics.alignment < 0.49) reasons.push('weak structural edges')
  if (Math.abs(metrics.lean) > 0.06) reasons.push('tilted facade')
  const score = Math.round(
    100 *
      Math.max(
        0,
        Math.min(
          1,
          0.35 +
            metrics.alignment * 0.6 +
            Math.min(0.2, metrics.edges) -
            metrics.obstruction * 1.4 -
            metrics.roof * 0.55 -
            metrics.canopy,
        ),
      ),
  )
  if (score < 84) reasons.push('low confidence')
  return {
    accepted: !reasons.length,
    score,
    reasons,
    metrics: Object.fromEntries(Object.entries(metrics).map(([k, v]) => [k, +v.toFixed(3)])),
  }
}
