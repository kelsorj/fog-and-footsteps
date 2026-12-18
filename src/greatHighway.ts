import type { Wall } from './geometry'

// East is the road side (edge 0) on all three surveyed dune buildings.
// Keep their original footprints, roof planes and collisions. Front details
// are estimates from the 2023 and 2024 views in docs/visual-audit.json.
const cream = 0xe6d9bd
const stone = 0xb3a589
const concrete = 0xaaa68d

function planting(w: Wall, start: number, end: number, height: number) {
  for (let u = start; u < end; u += 0.49) {
    const [x, , z] = w.pt(u, 0, 0.71 + Math.sin(6 * u) * 0.18)
    const h = height * (0.75 + Math.cos(4 * u) * 0.25)
    const color = Math.sin(9 * u) > 0 ? 0x586439 : 0x707445
    w.b.solid('crown', color, x, w.b.at(x, z) + 0.35 * h, z, 1.19, h, 1.1, u)
  }
}

function grille(w: Wall, x: number, y: number, width: number, height: number) {
  w.face('flat', 0x273235, x - width / 2, y, width, height, 0.024)
  for (let i = 1; i < 4; i++)
    w.face('flat', 0x131817, x - width / 2 + (width * i) / 4 - 0.018, y, 0.036, height, 0.036)
  for (let i = 1; i < 5; i++)
    w.face('flat', 0x131817, x - width / 2, y + (height * i) / 5, width, 0.034, 0.04)
  w.ledge(cream, x, y - 0.032, width + 0.09, 0.064, 0.14, 0.04)
}

function colonnade(w: Wall, edge: number, top: number) {
  const center = w.len / 2
  w.ledge(cream, center, top + 0.12, w.len + 0.08, 0.3, 0.16)
  w.ledge(stone, center, top + 0.18, w.len, 0.18, 0.18)
  w.ledge(cream, center, top - 0.25, w.len + 0.14, 0.11, 0.23)
  w.ledge(cream, center, top - 0.57, w.len, 0.06, 0.19)
  if (edge === 0) {
    const bay = w.len / 10
    w.ledge(cream, center, top - 2.94, w.len, 0.89, 0.16)
    planting(w, 4.5, w.len - 4.5, 0.86)
    for (let i = 0; i <= 10; i++) {
      const x = Math.max(0.1, Math.min(w.len - 0.1, bay * i))
      w.ledge(cream, x, top - 1.38, 0.19, 3.36, 0.25)
      w.ledge(cream, x, top - 0.66, 0.35, 0.12, 0.32)
      w.ledge(cream, x, top - 2.55, 0.32, 0.4, 0.32)
      if (i > 0 && i < 9) grille(w, (i + 0.5) * bay, top - 1.65, 0.79, 0.87)
    }
    for (const x of [bay / 2, w.len - bay / 2]) {
      w.face('flat', cream, x - 0.66, top - 2.38, 1.32, 1.62, 0.03)
      w.b.rod(stone, w.pt(x, top - 1.39, 0.04), w.pt(x, top - 1.39, 0.08), 0.41, 'matte', 'wheel')
    }
    w.ledge(cream, center, top + 0.35, 2 * bay, 0.66, 0.27)
    w.ledge(stone, center, top + 0.35, 2 * bay - 0.32, 0.45, 0.06, 0.13)
  } else if (edge === 3) {
    // Recessed entrance at the southeast corner.
    const door = w.len - 1.03
    w.face('flat', 0x443e36, door - 0.55, top - 2.83, 1.1, 2.02, 0.03)
    for (const side of [-1, 1]) w.ledge(cream, door + side * 0.63, top - 1.87, 0.17, 2.23, 0.28)
    w.ledge(cream, door, top - 0.72, 1.57, 0.2, 0.43)
    grille(w, door - 1.95, top - 1.65, 0.79, 0.87)
    planting(w, 0.6, door - 2.3, 1.36)
  }
}

export function duneWall(w: Wall, id: string, edge: number, base: number, top: number) {
  if (id !== '0036363' && id !== '0166173' && id !== '0153610') return false
  w.face('flat', id === '0036363' ? stone : concrete, 0, base, w.len, top - base)
  if (id === '0036363') colonnade(w, edge, top)
  else if (id === '0166173') {
    const bay = w.len / 3
    if (edge === 3) planting(w, 0.45, w.len - 0.24, 1.68)
    for (let i = 0; i < 3; i++) {
      const x = (i + 0.5) * bay
      w.face('flat', 0x938e78, x - bay * 0.4, top - 0.45, bay * 0.8, 0.28, 0.02)
      if (edge !== 0) continue
      w.face('flat', 0x9b967d, x - bay * 0.4, base, bay * 0.8, top - 0.62 - base, 0.02)
      if (i !== 1) grille(w, x, top - 1.03, 0.7, 0.34)
    }
  } else {
    if (edge === 1) planting(w, 1.4, w.len - 0.5, 1.45)
    w.ledge(cream, w.len / 2, top, w.len, 0.1, 0.14)
    w.ledge(cream, w.len / 2, top - 0.78, w.len, 0.055, 0.16)
    if (edge === 0) {
      for (const x of [w.len * 0.19, w.len * 0.81]) {
        grille(w, x, top - 2.06, 1.1, 1.23)
        for (const side of [-1, 1]) w.ledge(cream, x + side * 0.61, top - 2.62, 0.12, 3.65, 0.18)
      }
      w.face('flat', 0x928d75, w.len / 2 - 0.94, base, 1.88, top - 0.8 - base, 0.02)
    }
  }
  return true
}
