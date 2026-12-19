// Recovery WebPs have transparent cutouts (cars, trees, image boundaries).
// Bias interpolation toward vertical features at grade. Color samples come from this wall's
// visible pixels after the vehicle masks are applied. Never sample a cutout,
// another wall or a previously interpolated pixel.
export function blendWallFinish(
  data: Uint8ClampedArray,
  fill: Uint8ClampedArray,
  width: number,
  height: number,
  metres: number,
  excluded?: Uint8ClampedArray,
) {
  if (
    !(metres > 0) ||
    !Number.isFinite(metres) ||
    width < 1 ||
    height < 1 ||
    fill.length !== data.length ||
    data.length !== width * height * 4
  )
    return 0
  const scale = height / metres
  const limit = Math.floor(Math.min(0.39 * height, 2.7 * scale))
  const sample = Math.max(3, Math.round(Math.min(scale * 0.25, height * 0.045)))
  const row = width * 4
  const depths = new Uint16Array(width)
  // Running sums across the last clear strip. Preserve the vertical
  // boundaries of jambs and doors. Soften texture as distance increases.
  const sums = new Float32Array((width + 1) * 4)
  for (let x = 0; x < width; x++) {
    const k = 4 * x
    let pos = data.length - row + k
    while (pos >= 0 && data[pos + 3] < 128) pos -= row
    const depth = (data.length - row + k - pos) / row
    for (let c = 0; c < 4; c++) sums[k + 4 + c] = sums[k + c]
    if (depth > limit || pos < row * sample) continue
    let r = 0,
      g = 0,
      b = 0,
      n = 0
    // Skip the antialiased edge where foreground colors can bleed in.
    for (let j = pos - row; j >= pos - row * sample && data[j + 3] === 255 && !excluded?.[j + 3]; j -= row) {
      r += data[j]
      g += data[j + 1]
      b += data[j + 2]
      n++
    }
    if (n < 3) continue
    depths[x] = depth
    sums[k + 4] += r / n
    sums[k + 5] += g / n
    sums[k + 6] += b / n
    sums[k + 7]++
  }
  let changed = 0
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const depth = depths[x]
      const offset = data.length - (y + 1) * row + x * 4
      if (data[offset + 3] >= 128) continue
      const distance = depth - y
      const grain = ((Math.imul(offset, 2654435761) >>> 28) - 7.5) * 0.55
      if (distance > 0) {
        const radius = 1 + Math.floor(distance * 0.1)
        const left = Math.max(0, x - radius) * 4
        const right = Math.min(width, x + radius + 1) * 4
        const count = sums[right + 3] - sums[left + 3]
        const weight = 0.85 * Math.min(1, count / (radius + 1)) * (1 - (0.6 * distance) / limit)
        for (let c = 0; c < 3; c++) {
          const above = (sums[right + c] - sums[left + c]) / count
          data[offset + c] = fill[offset + c] * (1 - weight) + above * weight + grain
        }
      } else {
        for (let c = 0; c < 3; c++) data[offset + c] = fill[offset + c] + grain
      }
      data[offset + 3] = 255
      changed++
    }
  }
  return changed
}
