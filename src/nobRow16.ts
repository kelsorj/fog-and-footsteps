// Jackson and the west side of the Front Street drive. The surveyed upper
// gables, open arches and recessed shops have different footprints.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, Wall } from './geometry'
import { panel, ridge, shell, type Part } from './houseDetails'
import { light } from './clayEast'
import { artwork } from './waterfrontGeometry'
import { recordProfile } from './surveyLevels'

const facade = 0x715f5e,
  chalk = 0xe7e2dd,
  stucco = 0xe9e3d9,
  iron = 0x282427,
  reveal = 0x504342
type Arcade = { b: Batch; near: boolean; parts: Part[]; owned: MeshLambertMaterial[] }
const lots: Record<string, [number, number, (s: Arcade) => void]> = {
  '0011570': [892.78, 12, jackson],
  '0148258': [913.55, 4, corner],
  '0148465': [908.29, 4, returnNorth],
  '0148863': [896.23, 4, returnSouth],
}
export function nobRow16(
  b: Batch,
  lot: Building,
  near: boolean,
  owned: MeshLambertMaterial[] = [],
): Part[] | undefined {
  if (!Object.hasOwn(lots, lot.id)) return
  const [x, n, build] = lots[lot.id]
  if (lot.p.length !== n || lot.p[0][0] !== x) return
  const parts: Part[] = []
  build({ b, near, parts, owned })
  return recordProfile(lot, parts)
}
function solid(s: Arcade, x: number, z: number, x2: number, z2: number, lo: number, hi: number, c: number) {
  shell(
    s.b,
    s.parts,
    [
      [x, z],
      [x, z2],
      [x2, z2],
      [x2, z],
    ],
    lo,
    hi,
    c,
  )
}
const north = -392.58,
  east = 915.36,
  shop = -386.12,
  side = 909.01,
  lintel = 8.42,
  terrace = 9.91
// 5.05 m openings on ~6.1 m centers. The curved intrados is visible from
// inside the walk too. Only the measured piers meet the pavement.
export function jacksonArch(w: Wall, near: boolean, color = facade) {
  const b = w.b,
    segments = near ? 16 : 8,
    spring = 5.43,
    jamb = 0.83,
    r = w.len / 2
  const pt = (i: number, d: number, h: number, offset = 0) => {
    const a = Math.PI * (1 - i / segments)
    return w.pt(r + (r + offset) * Math.cos(a), h + (r + offset) * Math.sin(a), d)
  }
  for (let i = 0; i < segments; i++) {
    const a = pt(i, 0, spring),
      z = pt(i + 1, 0, spring),
      a2 = pt(i, -jamb, spring),
      z2 = pt(i + 1, -jamb, spring)
    b.quad('flat', color, a, z, [z[0], lintel, z[2]], [a[0], lintel, a[2]])
    b.quad('flat', reveal, z2, a2, [a2[0], lintel, a2[2]], [z2[0], lintel, z2[2]])
    b.quad('flat', chalk, z, a, a2, z2)
    b.quad(
      'flat',
      chalk,
      pt(i, 0.021, spring),
      pt(i + 1, 0.021, spring),
      pt(i + 1, 0.021, spring, 0.162),
      pt(i, 0.021, spring, 0.162),
    )
  }
  for (const u of [0, w.len]) {
    w.ledge(chalk, u + (u === 0 ? -0.073 : 0.073), 3.67, 0.164, 3.54, jamb + 0.055, -0.39)
  }
}
function jacksonArches(s: Arcade, first: number, last: number) {
  for (let i = first; i <= last; i++) {
    const x = 914.99 - 6.095 * i
    solid(s, x - 0.52, north, x + 0.52, north + 0.83, 0.22, lintel, facade)
    jacksonArch(new Wall(s.b, x + 5.575, north, x + 0.52, north), s.near)
    if (s.near) s.b.box(0xae9b88, x, lintel - 0.04, north + 3.56, 0.27, 0.19, 5.58, 0)
  }
}
function frontArches(s: Arcade, first: number, last: number) {
  for (let i = first; i <= last; i++) {
    const z = -392.29 + 6.09 * i
    solid(s, east - 0.83, z - 0.54, east, z + 0.54, 0.22, lintel, facade)
    jacksonArch(new Wall(s.b, east, z - 0.54, east, z - 5.55), s.near)
    if (s.near) s.b.box(0xae9b88, east - 3.54, lintel - 0.04, z, 5.61, 0.19, 0.27, 0)
  }
}
function deck(s: Arcade, x: number, z: number, x2: number, z2: number) {
  solid(s, x, z, x2, z2, lintel, terrace, facade)
  // Close the underside of the covered walk. The shop walls start under it.
  s.b.quad('flat', 0x938475, [x, lintel, z], [x2, lintel, z], [x2, lintel, z2], [x, lintel, z2])
}
function screen(s: Arcade, w: Wall) {
  w.ledge(chalk, w.len / 2, terrace - 0.045, w.len, 0.125, 0.21, 0.033)
  w.ledge(iron, w.len / 2, 10.99, w.len, 2.08, 0.124, -0.124)
  if (!s.near) return
  const n = Math.round(w.len / 1.26),
    span = w.len / n
  for (let i = 0; i < n; i++) {
    w.face('flat', 0x58646d, span * i + 0.036, 11.02, span - 0.072, 0.937, -0.043)
    w.face('flat', 0x343539, span * i + 0.036, 10.03, span - 0.072, 0.93, -0.043)
  }
}
function gable(s: Arcade, w: Wall, depth: number, high: number, bay = true) {
  const eave = 15.43
  const box = (inset: number, base: number, top: number): Part => {
    const p = (u: number, d: number): [number, number] => {
      const [x, , z] = w.pt(u, 0, -d)
      return [x, z]
    }
    return { p: [p(inset, 0), p(w.len - inset, 0), p(w.len - inset, depth), p(inset, depth)], base, top }
  }
  shell(s.b, s.parts, box(0, terrace, eave).p, terrace, eave, stucco)
  ridge(w, 0.074, w.len - 0.074, eave, high, depth, 0x544a45, stucco, false, 0.12)
  // The ridge and its two slopes replace the old flat roof in height queries.
  for (let i = 0; i < 3; i++) {
    const dh = (high - eave) / 3
    s.parts.push(box((w.len * (i + 0.5)) / 6, eave + i * dh, eave + (i + 1) * dh))
  }
  if (!s.near) return
  const u = w.len / 2
  if (!bay) {
    light(w, u, 12.52, 2.27, 1.72, 2, iron, 0.67)
    return
  }
  w.ledge(stucco, u, 12.92, 2.93, 5.01, 0.85, 0.42)
  const glazing = panel(w, u - 1.425, u + 1.425, 0.853)
  for (const y of [10.55, 13.06]) {
    light(glazing, 1.425, y, 2.85, 2.23, 3, chalk, 0.66)
    for (const dir of [-1, 1]) {
      const edge = (d: number): [number, number] => {
        const [x, , z] = w.pt(u + dir * 1.468, 0, d)
        return [x, z]
      }
      light(
        new Wall(s.b, ...edge(dir > 0 ? 0.87 : 0), ...edge(dir > 0 ? 0 : 0.87)),
        0.435,
        y,
        0.846,
        2.23,
        1,
        chalk,
        0.66,
      )
    }
  }
  w.ledge(iron, u, 15.44, 3.1, 0.12, 1.02, 0.46)
}
const words = ['205', '209', '2ND', 'GATEWAY']
function sign(
  s: Arcade,
  w: Wall,
  index: number,
  x: number,
  y: number,
  width: number,
  height: number,
  out: number,
  c = chalk,
) {
  if (typeof document === 'undefined') return
  const b = s.b,
    k = 'gateway-arcade-lettering'
  if (!b.materials[k]) {
    artwork(b, k, 512, 256, (g) => {
      g.font = 'bold 49px Arial'
      g.fillStyle = 'white'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      words.forEach((word, i) => {
        g.save()
        g.translate(256, 32 + i * 64)
        g.scale(468 / g.measureText(word).width, 1)
        g.fillText(word, 0, 0)
        g.restore()
      })
    })
    const m = b.materials[k] as MeshLambertMaterial
    m.vertexColors = true
    s.owned.push(m)
  }
  w.face(k, c, x - width / 2, y, width, height, out, [0, 1 - (index + 1) / 4, 1, 1 - index / 4])
}
// The two doors are set in continuous glass about 6.45 m inside the arcade.
// Keep the 205 frosted panels distinct from the darker pair at 209.
function storefront(s: Arcade, x: number, which: number) {
  const w = new Wall(s.b, x + 3.048, shop, x - 3.048, shop),
    u = 3.048
  const y = s.b.at(x, shop - 0.12)
  const pale = which === 0
  w.face('flat', iron, 0, y - 0.42, w.len, 8.76 - y, 0.016)
  for (const [mid, width] of [
    [1.25, 1.57],
    [4.85, 1.57],
  ]) {
    light(w, mid, y + 0.15, width, 2.36, 1, iron, 0)
    if (pale) w.face('flat', 0x99988f, mid - width / 2 + 0.09, y + 0.23, width - 0.18, 2.08, 0.102)
  }
  for (const dx of [-0.478, 0.478]) {
    light(w, u + dx, y + 0.045, 0.95, 2.5, 1, iron, 0.42)
    if (pale) w.face('flat', 0xaea89b, u + dx - 0.39, y + 0.14, 0.78, 2.16, 0.09)
    w.ledge(iron, u + dx, y + 1.1, 0.87, 0.068, 0.067, 0.117)
    w.ledge(chalk, u + dx * 0.37, y + 1.12, 0.038, 0.27, 0.058, 0.166)
  }
  light(w, u, y + 2.64, 5.42, 8.33 - y - 2.64, 4, iron, 0.48)
  for (const edge of [0.2, 5.9]) w.ledge(which === 0 && edge < 1 ? chalk : reveal, edge, 5.83, 0.376, 5.4, 0.36, 0.18)
  if (which < 2) sign(s, w, which, u, y + 2.91, 0.64, 0.282, 0.155)
  else {
    w.ledge(0x235463, u, y + 2.81, 3.03, 0.45, 0.24, 0.32)
    sign(s, w, 3, u, y + 2.7, 2.56, 0.25, 0.45)
    sign(s, w, 2, u, y + 3.11, 0.95, 0.56, 0.183, 0xc7ae45)
  }
}
function gallery(s: Arcade) {
  // Warm display lighting and paintings seen through the 2024 gallery glass.
  const w = new Wall(s.b, 902.6, shop, 896.52, shop)
  w.face('flat', 0xcbb08b, 0.05, 3.52, 5.98, 4.79, 0.028)
  w.face('flat', 0x6c5c50, 0.08, 6.79, 5.94, 1.47, 0.041)
  for (const i of [0, 1, 2, 3]) {
    w.face('flat', i % 2 ? 0xa7865b : 0x8f6953, 0.62 + i * 1.23, 4.68, 0.74, 0.88, 0.054)
    w.face('flat', i % 2 ? 0xc6ad8b : 0xd9c8ac, 0.68 + i * 1.23, 4.74, 0.62, 0.76, 0.068)
  }
  for (const i of [0, 1, 2]) {
    w.ledge(0xffe2a0, 1.22 + i * 1.83, 6.66, 1.33, 0.106, 0.076, 0.087)
  }
  for (const u of [0.07, 2.03, 4.06, 6.01]) w.ledge(iron, u, 5.81, 0.063, 4.82, 0.104, 0.119)
  for (const y of [3.56, 6.49, 7.76]) w.ledge(iron, 3.04, y, 6.06, 0.078, 0.13, 0.12)
  w.ledge(chalk, 0.21, 5.83, 0.48, 5.36, 0.38, 0.18)
}
function jackson(s: Arcade) {
  solid(s, 868.65, shop, 906.1, -380.11, 0.22, lintel, iron)
  deck(s, 868.65, north, 906.1, -380.11)
  jacksonArches(s, 2, 7)
  // The previous tower still occupies the west end of the next span.
  screen(s, new Wall(s.b, 885.09, north, 868.65, north))
  screen(s, new Wall(s.b, 906.1, north, 892.11, north))
  for (const [i, x] of [878.08, 885.09, 892.11, 899.1].entries()) {
    const front = i === 1 ? -392.52 : -390.14
    gable(s, new Wall(s.b, x + 7, front, x, front), -380.11 - front, 17.42)
  }
  if (!s.near) return
  gallery(s)
  for (const i of [0, 1, 2]) storefront(s, 893.44 - 6.096 * i, i)
  const west = new Wall(s.b, 878.2, shop, 868.65, shop)
  light(west, 2.56, 3.57, 3.47, 3.21, 3, iron, 0)
  west.ledge(0x65463a, 5, 6, 8.96, 1.96, 0.16, 0.113)
  // The two dark directories on the outside of the arcade piers.
  for (const x of [896.705, 878.42]) {
    s.b.box(0x493f40, x, 4.8, north - 0.035, 0.27, 0.47, 0.061, 0)
    s.b.box(0xc8a28d, x, 4.98, north - 0.069, 0.22, 0.051, 0.025, 0)
  }
}
function sideLights(s: Arcade, first: number, last: number) {
  if (!s.near) return
  for (let i = first; i <= last; i++) {
    const z = -389.245 + i * 6.09
    const w = new Wall(s.b, side, z + 3.045, side, z - 3.045)
    light(w, 3.045, 3.52, 5.62, 4.78, 4, iron, 0.63)
    w.ledge(reveal, 0.217, 5.79, 0.38, 5.34, 0.3, 0.127)
  }
}
function corner(s: Arcade) {
  solid(s, 906.1, shop, side, -380.11, 0.22, lintel, iron)
  solid(s, 914.47, north, east, north + 0.83, 0.22, lintel, facade)
  deck(s, 906.1, north, east, -380.11)
  jacksonArches(s, 1, 1)
  frontArches(s, 1, 2)
  gable(s, new Wall(s.b, 913.1, -392.52, 906.1, -392.52), 12.41, 17.38)
  screen(s, new Wall(s.b, east, north, 913.1, north))
  screen(s, new Wall(s.b, east, -380.11, east, north))
  sideLights(s, 1, 1)
  if (!s.near) return
  const w = new Wall(s.b, side, shop, 902.6, shop)
  light(w, 3.2, 3.52, 6.06, 4.77, 4, iron, 0.62)
  w.ledge(iron, 0.081, 5.81, 0.21, 5.26, 0.31, 0.13)
  const plaques = new Wall(s.b, east, north, 914.47, north)
  for (const y of [4.61, 5.48]) {
    plaques.ledge(iron, 0.41, y, 0.614, 0.82, 0.076, 0.052)
    for (let i = 0; i < 5; i++)
      plaques.face('flat', 0xbcb8ae, 0.183, y - 0.24 + i * 0.107, 0.34 + (i % 2) * 0.101, 0.02, 0.097)
  }
}
function returnNorth(s: Arcade) {
  solid(s, 896.22, -380.11, side, -361.12, 0.22, lintel, iron)
  deck(s, 896.22, -380.11, east, -361.12)
  frontArches(s, 3, 5)
  screen(s, new Wall(s.b, east, -361.12, east, -380.11))
  sideLights(s, 2, 4)
  gable(s, new Wall(s.b, 907.97, -360.83, 907.97, -367.83), 11.75, 17.43, false)
}
function returnSouth(s: Arcade) {
  solid(s, 896.22, -361.12, side, -355.36, 0.22, lintel, iron)
  deck(s, 896.22, -361.12, east, -355.36)
  frontArches(s, 6, 6)
  screen(s, new Wall(s.b, east, -355.36, east, -361.12))
  sideLights(s, 5, 5)
  // Trim the southern pitch at the neighboring lot boundary.
  gable(s, new Wall(s.b, 907.97, -355.36, 907.97, -360.83), 11.75, 17.42, false)
}
