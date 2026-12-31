import type { Material } from 'three'
import type { Wall } from './geometry'
import { shrub } from './houseDetails'
import { artwork } from './waterfrontGeometry'

// Only the surveyed Beach and Powell faces. The source ring also includes
// the bridge and pier, which do not share the parking structure's elevations.
export function pierGarage(w: Wall, beach: boolean, base: number, top: number, near: boolean, owned: Material[]) {
  const grade = w.b.at(w.x, w.z)
  const step = (top - grade) / 4
  const cream = 0xd7c9ae
  w.face('flat', 0x1f2529, 0, base, w.len, top - base)
  for (let floor = 1; floor <= 4; floor++) {
    const h = grade + step * floor
    w.face('flat', 0x403e39, 0, h - 0.86, w.len, 0.78, 0.03)
    w.ledge(cream, w.len / 2, h - 0.12, w.len, 0.24, 0.68, 0.24)
    w.ledge(0x705044, w.len / 2, h + 0.31, w.len, 0.63, 0.16, 0.43)
  }
  const spans = beach ? 14 : 5
  for (let j = 0; j <= spans; j++) {
    const u = j * w.len / spans
    w.ledge(cream, u, (base + top) / 2, 0.62, top - base, 0.65, 0.24)
    if (near) for (let floor = 1; floor <= 4; floor++)
      w.ledge(cream, u, grade + step * floor - 0.38, 1.39, 0.48, 0.82, 0.3)
  }
  if (!beach) {
    for (const u of [5, w.len - 5])
      w.ledge(0xc8c1ae, u, (top + base) / 2, 10, top - base, 0.82, 0.52)
    if (near) for (let u = 1; u < w.len; u += 1.18) shrub(w, u, 1.45, 1.48)
    return
  }
  w.ledge(0xc8c1ae, 36, (top + base) / 2, 15.4, top - base, 0.82, 0.52)
  if (!near) return
  for (let u = 0; u < w.len; u += 1.18)
    if (u < 14 || u > 24) shrub(w, u, 1.35, 1.23)
  if (typeof document === 'undefined') return
  const key = artwork(w.b, 'pierPublicParking', 512, 160, g => {
    for (let j = 0; j < 16; j++) {
      g.fillStyle = ['#91b0cd', '#85aaca', '#7599bc'][j % 3]
      g.fillRect(j * 32, 0, 32, 160)
    }
    g.fillStyle = '#20354c'
    g.textAlign = 'center'
    g.font = 'bold 76px Arial'
    g.fillText('39', 256, 82)
    g.font = 'bold 39px Arial'
    g.fillText('P U B L I C   P A R K I N G', 256, 139, 490)
  })
  owned.push(w.b.materials[key])
  w.face(key, 0xffffff, 15.55, grade + step, 7.9, step - 0.17, 0.8)
}
