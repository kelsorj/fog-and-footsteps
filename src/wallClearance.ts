// tools/wall_clearance.py probes the space in front of each wall. Store
// shared spans, independent of the number of bays chosen by the renderer.
// Each sorted pair contains a 24-bit building ID and an 8-bit wall index,
// followed by a roof elevation in decimetres and two 10-bit fractions.
export function blockingRoofs(records: Uint32Array, id: string, edge: number, columns: number) {
  const number = Number(id)
  if (!Number.isInteger(number) || edge >= 256 || !records.length) return
  const key = number * 256 + edge
  let lo = 0, hi = records.length / 2
  while (lo < hi) {
    const mid = (lo + hi) >>> 1
    if (records[mid * 2] < key) lo = mid + 1
    else hi = mid
  }
  if (records[lo * 2] !== key) return
  const limits = new Float64Array(columns).fill(-Infinity)
  for (let k = lo * 2; records[k] === key; k += 2) {
    const packed = records[k + 1]
    const left = ((packed & 1023) * columns) / 1023
    const right = (((packed >>> 10) & 1023) * columns) / 1023
    const height = (packed >>> 20) / 10
    // Ignore contact at the jamb. A span has to reach the middle half
    // of a bay to obstruct the opening.
    for (let i = Math.floor(left); i < right; i++) {
      if (left < i + 0.75 && right > i + 0.25) limits[i] = Math.max(limits[i], height)
    }
  }
  return limits
}
