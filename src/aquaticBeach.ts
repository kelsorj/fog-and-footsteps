import type { Elevation, Point } from './geometry'

// OpenStreetMap way 224941181. Coordinates run clockwise from the bay edge.
const beach: Point[] = [
  [-812.35, -1918.04],
  [-780.49, -1945.83],
  [-747.73, -1974.85],
  [-747.12, -1933.01],
  [-750.88, -1932.78],
  [-753.47, -1937.5],
  [-765.11, -1937.48],
  [-768.23, -1931.91],
  [-787.72, -1921.24],
  [-792.23, -1918.82],
  [-802.82, -1908.47],
  [-802.9, -1897.06],
  [-806.3, -1895.46],
  [-977.57, -1814.59],
  [-1003.23, -1806.03],
  [-1029.28, -1802.12],
  [-1048.96, -1802.6],
  [-1070.61, -1805.82],
  [-1093.55, -1814.67],
  [-1055.42, -1816.68],
  [-991.12, -1827.42],
  [-859.97, -1884.72],
]

// Restore missing foreshore heights in the shared walking and rendering grid.
// Estimate a slope from the mapped waterline to the low berm. Preserve higher
// measured ground, including the eastern approach to Hyde Street Pier.
export function gradeAquaticBeach(terrain: Elevation) {
  const [ox, oz, width, height, step] = terrain.info
  for (let i = Math.max(0, Math.ceil((-1094 - ox) / step)); i < width; i++) {
    const x = ox + i * step
    if (x > -747) break
    const hits: number[] = []
    let prev = beach[beach.length - 1]
    for (const next of beach) {
      if ((prev[0] > x) !== (next[0] > x))
        hits.push(prev[1] + (x - prev[0]) * (next[1] - prev[1]) / (next[0] - prev[0]))
      prev = next
    }
    hits.sort((a,b) => a-b)
    for (let k = 0; k < hits.length; k += 2) {
      const wet = hits[k], dry = hits[k + 1]
      const slope = Math.min(0.32, 2.55 / (dry - wet))
      // Include the first landward sample on the main beach so the
      // five-metre grid cannot leave tidal holes under the promenade.
      const end = x < -806 && dry - wet > step ? dry + step : dry
      for (let j = Math.max(0, Math.ceil((wet - oz) / step)); j < height && oz + j * step <= end; j++) {
        const index = j * width + i
        terrain.values[index] = Math.max(terrain.values[index], (Math.min(dry, oz + j * step) - wet) * slope)
      }
    }
  }
}

export function aquaticSand(g: CanvasRenderingContext2D) {
  g.save()
  g.beginPath()
  for (const [x,z] of beach) g.lineTo(x,z)
  g.closePath()
  g.fillStyle = '#dbc49f'
  g.fill()
  g.clip()
  g.beginPath()
  for (const [x,z] of [...beach.slice(18), ...beach.slice(0,3)]) g.lineTo(x,z)
  g.lineWidth = 10
  g.strokeStyle = '#bca584'
  g.stroke()
  g.restore()
}
