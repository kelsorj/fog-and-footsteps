// Second between Townsend and King (CNN 148000). Distances in metres
// along the traffic centreline, then to the right and left survey curbs.
// Preserve the King approach at the end of the two long, unequal tapers.
const profile = [
  [0, 8.08, 7.46],
  [94, 9.09, 9.86],
  [Math.hypot(68.47, 94.63), 9.21, 9.21],
]

// The Stanford curb survey ends just inside the two junctions.
// Elevation breaks put the sidewalk edges near -2.8 and +4 m from the
// one-way route, with parking on the right toward Brannan.
export const stanford = { id: 12068000, width: 6.8, shift: 0.6 }

// Berry between Fourth and Third. The B23 gutter breaks put the
// pavement centre 1.9 m toward the creek from the one-way route.
export const berry = { id: 2953000, width: 10.8, shift: 1.9 }

export function parkingOffset(id: number, width: number, side: number, distance: number) {
  if (id === 8275000 && side > 0 && distance <= 32.7) return 4.24
  // Surveyed curb lines at Beach and Columbus include parked cars.
  if (id === 4308000) {
    if (side < 0) return distance >= 60 ? -7.85 : -8.25
    return distance >= 70 ? 10.4 : 8.6
  }
  if (id === 2844000) return side * 4.65
  if (id === 2845000) return side * 4.38
  // East curb on Hyde just north of Beach.
  if (id === 7152000 && side > 0 && distance === 28.1) return 4.62
  // Leave room for turning cars at the first Bret Harte stall.
  if (id === 3113000 && side > 0 && distance === 11) return 3.75
  // The southwest curb on Francisco is closer than the nominal half width.
  if (id === 5772000 && side < 0 && distance === 19.3) return -4.05
  // Scott's east curb sits inside the nominal road width at Alhambra.
  if (id === 11716000 && side > 0 && distance === 88.6) return 4.39
  if (id === 11717000 && side > 0 && (distance === 14.7 || distance === 20.6)) return 4.33
  // Keep the two nearest west-side stalls inside the surveyed Baker curb.
  if (id === 2638000 && side < 0 && (distance === 21 || distance === 29)) return -4.32
  if (id === berry.id && width === berry.width) return berry.shift + side * (width / 2 - 1.21)
  if (id === stanford.id) return stanford.shift + side * (width / 2 - 1.21)
  if (id !== 148000) return side * (width / 2 - 1.21)
  const i = distance <= profile[1][0] ? 0 : 1
  const a = profile[i], b = profile[i + 1], curb = side > 0 ? 1 : 2
  const fraction = (distance - a[0]) / (b[0] - a[0])
  return side * (a[curb] + (b[curb] - a[curb]) * fraction - 1.21)
}

// Overlapping strokes let the existing road and sidewalk passes follow
// each curb independently. Only the original centreline gets paint.
export function secondEdges(): [number, number][][] {
  const dx = 68.47 / profile[2][0], dz = 94.63 / profile[2][0]
  return [1, -1].map(side => profile.map(([distance, right, left]): [number, number] => {
    const offset = side * ((side > 0 ? right : left) - 5)
    return [1422.06 + dx * distance - dz * offset, 1510.91 + dz * distance + dx * offset]
  }))
}

// August 2025 approaches. Use the existing ground canvas for stop bars,
// the short green bicycle waiting area and its dashed approach on Townsend.
export function paintTownsend(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(1422.06, 1510.91)
  g.rotate(Math.atan2(-0.588, 0.809))
  g.fillStyle = '#609960'
  g.fillRect(-18.4, 3.25, 2.85, 2.35)
  g.fillStyle = '#e7e5dc'
  g.fillRect(-18.6, 0.25, 0.28, 8.65)
  for (const v of [3.2, 5.6]) {
    for (let u = -29; u < -19; u += 3) g.fillRect(u, v, 1.55, 0.14)
  }
  g.fillRect(16.2, -8.7, 0.28, 8.45)
  g.fillRect(-9.1, -16.6, 8.85, 0.28)
  g.fillRect(0.25, 16.2, 7.15, 0.28)
  g.restore()
}
