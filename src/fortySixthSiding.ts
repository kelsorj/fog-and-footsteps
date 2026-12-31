import type { Wall } from './geometry'
import { garage } from './houseDetails'

// 46th Avenue east frontage, Mapillary 1087650152985542.
export function yellowSiding(w: Wall, base: number, top: number, near: boolean) {
  const [x,,z] = w.pt(w.len / 2, 0)
  const floor = w.b.at(x,z)
  const trim = 0xf1e5ce
  w.face('flat', 0xe6c98f, 0, base - 1, w.len, top - base + 1, .005)
  if (near) {
    for (let y = top - .15; y > floor; y -= .16)
      w.face('flat', 0xc8a979, 0, y, w.len, .016, .012)
  }
  for (const u of [1.87, 5.58]) {
    w.face('flat', trim, u - 1.11, top - 2.54, 2.22, 1.82, .027)
    w.face('flat', 0x374754, u - 1.04, top - 2.46, 2.08, 1.67, .04)
    for (const dx of [-.48,.48])
      w.face('flat', trim, u + dx, top - 2.46, .045, 1.67, .05)
  }
  w.ledge(trim, 1.87, top - 2.52, 2.25, .18, .18, .05)
  garage(w, 5.56, floor, 2.37, trim, true)
  w.face('flat', 0x373238, 1.03, floor - .24, 1.66, 2.57, .04)
  if (near) for (let i = 0; i <= 12; i++)
    w.face('flat', 0x60595a, 1.03 + i * .135, floor, .035, 2.31, .06)
}
