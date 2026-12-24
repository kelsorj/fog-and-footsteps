// Jackson and Duncombe. The gate lintel is visible in the June 2022
// panoramas 691009919047963 and 830229861617771. Gate and wall returns
// in the 2023 point cloud span z -410.0 to -410.5, behind the shopfronts.
import { type Batch, type Point, type V, Wall } from './geometry'
import { shell, type Part } from './houseDetails'

const zinc = 0x8e8b85,
  rail = 0x55504a
const zGate = -410.22,
  west = 206.14,
  leaf = 207.28,
  east = 208.31

function ring(x: number, x2: number): Point[] {
  return [
    [x, zGate + 0.037],
    [x2, zGate + 0.037],
    [x2, zGate - 0.037],
    [x, zGate - 0.037],
  ]
}

// The red paving visible beside the stall at 756 ends at the gate.
// Match the existing lip and its feathered inside edge. These small color
// panels do not add a second walk surface or a step at the property line.
function frontage(b: Batch) {
  const rows = [
    [-406.38, 0.188],
    [-407, 0.188],
    [-408, 0.188],
    [-409, 0.081],
    [-409.48, 0.055],
  ]
  const vertex = (x: number, k: number): V => {
    const [z, h] = rows[k]
    return [x, b.at(x, z) + h, z]
  }
  for (let i = 0; i < 9; i++) {
    const x = 197 + i,
      u = x + 0.987
    for (let k = 0; k < rows.length - 1; k++) {
      const shade = [0xa77567, 0xa67262, 0xa16f61, 0xa57365][(i + k) % 4]
      b.quad('flat', shade, vertex(x, k), vertex(u, k), vertex(u, k + 1), vertex(x, k + 1))
    }
  }
}
export function duncombe(b: Batch, parts: Part[], near: boolean) {
  const y = b.at(207.24, zGate),
    lintel = y + 2.32
  // West return, barred section and open east passage. Keep the lintel
  // separate so the walker can pass beneath it in either direction.
  shell(
    b,
    parts,
    [
      [205.702, -409.54],
      [west, -409.54],
      [west, -411.61],
      [205.702, -411.61],
    ],
    y - 0.8,
    y + 3.41,
    0xb63c42,
  )
  parts.push(
    { p: ring(west, leaf), base: y - 0.32, top: lintel },
    { p: ring(leaf, east), base: lintel, top: lintel + 0.39 },
  )
  const face = new Wall(b, west, zGate, east, zGate),
    width = leaf - west
  face.ledge(rail, face.len / 2, lintel + 0.036, face.len, 0.072, 0.082)
  face.ledge(0x6c6d69, width / 2, y + 1.15, width, 2.24, 0.049)
  if (!near) return
  frontage(b)
  face.ledge(zinc, face.len - 0.025, y + 1.15, 0.05, 2.34, 0.088)
  for (const x of [0.036, width - 0.034]) face.ledge(zinc, x, y + 1.16, 0.069, 2.33, 0.088)
  for (const h of [0.07, 0.52, 1.34, 2.04, 2.26]) face.ledge(zinc, width / 2, y + h, width, 0.043, 0.1)
  for (let i = 1; i < 19; i++) face.ledge(0xb1b0a9, (width * i) / 19, y + 1.17, 0.017, 2.19, 0.019, 0.04)
  face.ledge(zinc, face.len / 2, lintel + 0.255, face.len, 0.025, 0.048)
  for (let i = 0; i < 20; i++) {
    const x = ((0.5 + i) * face.len) / 20
    face.ledge(zinc, x, lintel + 0.19, 0.024, 0.38, 0.026)
    face.ledge(zinc, x, lintel + 0.32, 0.045, 0.04, 0.044)
  }
  face.ledge(0xc58b41, 0.69, lintel + 0.085, 0.366, 0.28, 0.038, 0.063)
  face.ledge(0xac8748, width * 0.49, y + 1.48, 0.109, 0.16, 0.038, 0.078)
  // The rail runs down the inside of the eastern wall. End the visible
  // length before it disappears into shadow in the source panorama.
  const grip = (z: number): V => [208.234, b.at(208.24, z) + 0.89, z]
  b.rod(rail, grip(-410.36), grip(-413.07), 0.048)
  for (const z of [-410.36, -411.71, -413.07]) b.rod(rail, grip(z), [208.31, grip(z)[1] - 0.08, z], 0.022)
}
