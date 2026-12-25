// 550 16th Street. Local axes follow Fourth and Campus Way. Roof steps and
// wall returns come from USGS 2023, the entrance from UCSF's first-floor plan,
// and the glazing and south gardens from WRNS, ACLA and the Aug 2025 street views.
import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, type Point, type V, Wall } from './geometry'
import { shell, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'
import { urbanTrees } from './trees'
import { artwork } from './waterfrontGeometry'

const s = 0.0819,
  c = Math.sqrt(1 - s * s)
const at = (x: number, z: number): Point => [1175.26 + c * x - s * z, 2922.44 + s * x + c * z]
const panel = 0xebe9de,
  reveal = 0xa59e90,
  aluminum = 0x8d9696,
  steel = 0x414a4e
const spine = 31.62,
  edge = 68.13,
  east = 77.78
type Site = { b: Batch; parts: Part[]; near: boolean }
function wall(site: Site, x: number, z: number, u: number, v: number) {
  return new Wall(site.b, ...at(x, z), ...at(u, v))
}
function rect(
  { b, parts }: Site,
  x: number,
  z: number,
  u: number,
  v: number,
  lo: number,
  hi: number,
  color: number,
  cap = 0xaaa9a2,
) {
  const ring = [at(x, z), at(x, v), at(u, v), at(u, z)]
  shell(b, parts, ring, lo, hi, color, cap)
  // The exposed underside shades the public walks beneath both wings.
  if (lo === 11.16 || lo === 7.6) {
    const [a, d, e, f] = ring.map(([x, z]): V => [x, lo, z])
    b.quad('flat', 0xb9b4a7, f, e, d, a)
  }
}

// The repeated precast units alternate a narrow light and a wider one.
// Recesses, sill panels and the shadows beside the fins share one surface.
function shutters(w: Wall, near: boolean, levels: number[], bays = Math.round(w.len / 3.08)) {
  const pitch = w.len / bays
  for (let j = 1; j < levels.length; j++) {
    const low = levels[j - 1],
      h = levels[j] - low
    for (let i = 0; i < bays; i++) {
      const left = i * pitch,
        narrow = (i + 2 * j) % 5 < 2
      const a = left + pitch * 0.039,
        b = left + pitch * (narrow ? 0.39 : 0.62)
      for (const [u, width] of [
        [a, pitch * (narrow ? 0.196 : 0.376)],
        [b, pitch * (narrow ? 0.376 : 0.196)],
      ]) {
        const shade = [0x435560, 0x485763, 0x3b4c57, 0x526573][(i + j * 3) % 4]
        w.face('flat', shade, u, low + 0.08, width, h - 0.17, 0.036, undefined, 0.62)
        if (!near) continue
        w.face('flat', 0x747d80, u, low + 0.08, width, h * 0.17, 0.049)
        w.face('flat', 0x687277, u, low + 0.82 * h, width, 0.18 * h - 0.09, 0.049)
        w.face('flat', steel, u, low + 0.08, 0.046, h - 0.18, 0.062)
        w.face('flat', reveal, u + width, low + 0.08, 0.061, h - 0.18, 0.059)
      }
      if (near) {
        const width = pitch * (narrow ? 0.155 : 0.165)
        w.face('flat', 0xcdc9bd, b - width, low + 0.1, width - 0.045, h - 0.2, 0.027)
      }
    }
    w.ledge(panel, w.len / 2, low, w.len + 0.12, j === 1 ? 0.35 : 0.19, 0.42, 0.085)
  }
  w.ledge(panel, w.len / 2, levels.at(-1)!, w.len + 0.24, 0.34, 0.51, 0.13)
}
function curtain(w: Wall, lo: number, hi: number, near: boolean, accent = false) {
  const count = Math.ceil(w.len / 1.55)
  const pitch = w.len / count
  for (let i = 0; i < count; i++) {
    w.face('flat', [0x42616b, 0x4a636b, 0x526e76][i % 3], i * pitch, lo, pitch, hi - lo, 0.034, undefined, 0.44)
    if (near) w.face('flat', accent ? 0xab4729 : steel, i * pitch, lo, accent ? 0.13 : 0.064, hi - lo, 0.054)
  }
  const n = Math.max(1, Math.round((hi - lo) / 3.72))
  for (let k = 1; k < n; k++)
    w.face('flat', accent ? 0xa14224 : steel, 0, lo + ((hi - lo) * k) / n - 0.16, w.len, 0.36, 0.074)
}
function fourth(site: Site, owned: MeshLambertMaterial[]) {
  const { b, near } = site
  const west = 0.34
  const levels = [11.16, 14.95, 18.7, 22.47, 26.96, 30.34]
  rect(site, west, -0.3, spine, edge, 11.16, 30.76, panel)
  shutters(wall(site, west, -0.3, west, edge), near, levels)
  shutters(wall(site, spine, -0.3, west, -0.3), near, levels)
  // Two transparent top floors wrap the courtyard corner, with a rust red
  // accent over the atrium and a thin projecting roof beyond the glass.
  const short = levels.slice(0, 4)
  shutters(wall(site, west, edge, 27.98, edge), near, levels, 9)
  shutters(wall(site, 27.98, edge, spine, edge), near, short, 1)
  curtain(wall(site, 27.98, edge, spine, edge), 22.62, 30.29, near)
  shutters(wall(site, spine, edge, spine, 40.75), near, short, 9)
  curtain(wall(site, spine, edge, spine, 54.12), 22.6, 30.25, near)
  curtain(wall(site, spine, 54.12, spine, 48.52), 22.6, 30.25, near, true)
  shutters(wall(site, spine, 48.52, spine, 40.75), near, [22.47, 26.96, 30.34], 3)
  shutters(wall(site, spine, 40.75, spine, -0.3), near, [26.96, 30.34])
  wall(site, spine, edge, spine, -0.3).ledge(panel, 34.2, 30.68, 70.46, 0.35, 2.45, 0.28)
  wall(site, west, edge, spine, edge).ledge(panel, 15.9, 30.68, 32.84, 0.35, 2.1, 0.2)

  // The glazed street wall is behind the piers. A further setback at the
  // front doors is open to the public right up to the glass.
  for (const [l, r] of [
    [0.24, 36.1],
    [49.13, 64.97],
  ]) {
    rect(site, 6.53, l, spine, r, 1.9, 11.16, aluminum)
    curtain(wall(site, 6.53, l, 6.53, r), 4.38, 11.08, near)
  }
  rect(site, 9.46, 36.1, spine, 49.13, 1.9, 11.16, steel)
  curtain(wall(site, 9.46, 36.1, 9.46, 49.13), 4.27, 11.08, near)
  curtain(wall(site, spine, 49.13, spine, 40.75), 4.27, 11.08, near)
  curtain(wall(site, spine, 64.97, spine, 58.6), 4.27, 11.08, near)
  curtain(wall(site, 6.53, 64.97, spine, 64.97), 4.22, 7.85, near)
  curtain(wall(site, spine, 0.24, 6.53, 0.24), 4.43, 11.08, near)
  const entry = wall(site, 9.46, 40.63, 9.46, 44.55)
  for (let j = 0; j < 4; j++) {
    const u = 0.98 * j
    entry.face('flat', steel, u, 4.39, 0.98, 2.97, 0.09)
    entry.face('flat', 0x567681, u + 0.064, 4.68, 0.85, 2.55, 0.104)
    if (near) entry.ledge(panel, u + 0.48, 5.57, 0.74, 0.05, 0.075, 0.14)
  }
  if (near && typeof document !== 'undefined') {
    const key = artwork(b, 'mission-hall-sign', 512, 64, (g) => {
      g.fillStyle = '#22363d'
      g.fillRect(0, 0, 512, 64)
      g.fillStyle = '#eeeae1'
      g.font = 'bold 41px Arial'
      g.textAlign = 'center'
      g.fillText('UCSF  Mission Hall', 256, 47)
    })
    owned.push(b.materials[key] as MeshLambertMaterial)
    entry.face(key, 0xffffff, -0.12, 7.43, 4.16, 0.52, 0.13)
  }
  for (const v of [2.05, 6.67, 11.27, 15.88, 20.48, 25.09, 29.69, 34.3, 38.9, 46.11, 50.71, 55.32, 59.92, 64.52]) {
    rect(site, 1.48, v - 0.48, 2.55, v + 0.48, 2, 11.17, 0xd6d1c3)
  }
  // Gray corrugated return around the south end of the double-height base.
  if (near) {
    const w = wall(site, spine, 58.56, spine, 49.14)
    for (let j = 0.15; j < w.len; j += 0.53) w.face('flat', 0xb5b7b4, j, 4.13, 0.37, 6.98, 0.056)
    const south = wall(site, 6.53, 64.97, 21.68, 64.97)
    for (let j = 0.15; j < south.len; j += 0.46) south.face('flat', 0xb0b6b2, j, 7.86, 0.34, 3.23, 0.048)
  }
  curtain(wall(site, 21.68, 64.97, spine, 64.97), 7.85, 11.1, near)
}
function campusWay(site: Site) {
  const { near } = site
  const levels = [7.6, 11.16, 14.95, 18.7, 22.47, 26.96]
  rect(site, spine, -0.3, 75.91, 40.75, 7.6, 27.08, panel)
  rect(site, 75.91, -0.3, east, 15.3, 7.6, 27.08, panel)
  rect(site, 75.91, 29.93, east, 40.75, 7.6, 27.08, panel)
  shutters(wall(site, east, -0.3, spine, -0.3), near, levels)
  shutters(wall(site, east, 15.3, east, -0.3), near, levels, 5)
  shutters(wall(site, east, 40.75, east, 29.93), near, levels, 4)
  const core = wall(site, 75.91, 29.93, 75.91, 15.3)
  if (near) {
    for (const y of levels) core.face('flat', reveal, 0, y, core.len, 0.046, 0.024)
    for (let x = 2.9; x < core.len; x += 2.9) core.face('flat', reveal, x, 7.6, 0.04, 19.4, 0.028)
  }
  shutters(wall(site, 38.41, 40.75, east, 40.75), near, levels, 13)
  curtain(wall(site, spine, 40.75, 38.41, 40.75), 7.61, 22.45, near, true)
  shutters(wall(site, spine, 40.75, 38.41, 40.75), near, [22.47, 26.96], 2)
  rect(site, spine, 0.18, 75.91, 37.83, 2, 7.6, steel)
  curtain(wall(site, 75.91, 0.18, spine, 0.18), 4.23, 7.56, near)
  curtain(wall(site, spine, 37.83, 75.91, 37.83), 4.15, 7.55, near)
  for (const x of [36.7, 45.84, 54.98, 64.12, 73.26]) {
    rect(site, x - 0.3, 39.18, x + 0.3, 39.78, 2, 7.61, panel)
  }
}
// Roof decks at 30.76 m and 27.08 m surround a pair of long mechanical
// enclosures with raised parapets. The east end steps back at the blank core.
function plant(site: Site) {
  for (const [x, z, u, v, lo, hi] of [
    [10.04, 6.18, 24.48, 63.7, 30.76, 35.28],
    [24.48, 16.3, 31.62, 29.67, 30.76, 32.56],
    [31.62, 16.3, 71.36, 29.67, 27.08, 31.56],
  ]) {
    rect(site, x, z, u, v, lo, hi, 0x858987, 0x959994)
    const rim = hi + (x === 10.04 ? 1.16 : 1.42)
    for (const [a, b, d, e] of [
      [x, z, x + 0.25, v],
      [u - 0.25, z, u, v],
      [x + 0.25, z, u - 0.25, z + 0.25],
      [x + 0.25, v - 0.25, u - 0.25, v],
    ]) {
      rect(site, a, b, d, e, hi, rim, 0x929796, 0xcad0cc)
    }
    if (site.near)
      for (const w of [
        wall(site, x, z, x, v),
        wall(site, x, v, u, v),
        wall(site, u, v, u, z),
        wall(site, u, z, x, z),
      ]) {
        for (let j = lo + 0.3; j < hi; j += 0.41) w.face('flat', 0x616e70, 0, j, w.len, 0.072, 0.03)
      }
  }
}
// Keep the central walk open from 16th to the glazed court. The city source
// includes a spurious southeast room over the outdoor terrace.
function plaza(site: Site) {
  const { b, near } = site
  const grade = (x: number, z: number) => b.at(...at(x, z))
  const p = (x: number, z: number): V => {
    const [u, v] = at(x, z)
    return [u, grade(x, z) + 0.095, v]
  }
  for (let x = 40; x < 74; x += 2)
    for (let z = 54; z < 80; z += 2) {
      b.quad('flat', 0x83954b, p(x, z), p(x, z + 2), p(x + 2, z + 2), p(x + 2, z))
    }
  for (const [a, v, d, r, h] of [
    [10, 70, 23, 70.95, 1.17],
    [9, 70, 10, 76, 1.17],
    [40, 54, 40.6, 80, 0.43],
    [40.6, 79.4, 74, 80, 0.43],
    [3.3, 70, 4.35, 70.82, 3.22],
  ]) {
    const top = grade(a, v) + h
    rect(site, a, v, d, r, 2, top, 0xb49c77, 0xe2ca9e)
    if (near) {
      const f = wall(site, a, r, d, r)
      for (let y = top - 0.19; y > top - h; y -= 0.2) f.face('flat', 0x776446, 0, y, f.len, 0.017, 0.026)
    }
  }
  for (const [a, z, d] of [
    [10, 78, 14],
    [16, 78, 20],
    [22, 78, 26],
    [12, 74, 16],
    [18, 74, 22],
    [24, 74, 28],
  ]) {
    const y = grade(a, z)
    rect(site, a, z, d, z + 0.49, y - 0.02, y + 0.47, 0x635341, 0x8e7759)
    if (near) wall(site, a, z, d, z).ledge(steel, (d - a) / 2, y + 0.74, d - a, 0.29, 0.12)
  }
  if (near && typeof document !== 'undefined') {
    const trees: [number, number, number][] = []
    for (const x of [13, 19, 25]) for (const z of [72, 76]) trees.push([...at(x, z), 4.1])
    for (const x of [43, 70]) for (let z = 55; z < 80; z += 5) trees.push([...at(x, z), 6.52 + Math.sin(z)])
    for (const x of [46, 52, 58, 64, 70]) for (const z of [44, 50]) trees.push([...at(x, z), 5.6])
    urbanTrees(b, trees)
  }
}
export function ucsfMissionHall(
  b: Batch,
  lot: Building,
  near: boolean,
  owned: MeshLambertMaterial[],
): Part[] | undefined {
  if (lot.id !== '0000378' || lot.p.length !== 12 || lot.p[0][0] !== 1175.26) return
  const site: Site = { b, near, parts: [] }
  fourth(site, owned)
  campusWay(site)
  plant(site)
  plaza(site)
  return recordProfile(lot, site.parts)
}
