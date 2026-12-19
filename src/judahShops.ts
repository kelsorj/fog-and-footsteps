import type { MeshLambertMaterial } from 'three'
import { Wall, type Batch, type Building, type Point } from './geometry'
import { bay, garage, ivory, panel, point, shell, volume, windowPane, type Part } from './houseDetails'
import { recordProfile } from './surveyLevels'
import { artwork } from './waterfrontGeometry'

// Fronts on both sides of 28th Avenue. The two ends of the frontage
// can span multiple survey edges (for instance, under the two white bays).
// Elevations are in metres in the local USGS datum. See docs/city-survey.md.
type Site = [x: number, vertices: number, start: number, end: number, roof: number, wall: number, cap: number]
const sites = new Map<string, Site>([
  ['0052636', [-7194.45, 5, 1, 2, 78.65, 0xeeeae9, 0x9a9c9b]],
  ['0017647', [-7214.79, 4, 1, 2, 75.55, 0xceaf98, 0xa8aaad]],
  ['0045762', [-7219.34, 4, 0, 1, 79.48, 0xf3ebda, 0xa4a09b]],
  ['0020482', [-7226.67, 6, 0, 1, 77.4, 0xecece8, 0xaaa8a1]],
  ['0067520', [-7243.87, 7, 2, 6, 77.25, 0x783f33, 0xb5b5ae]],
  ['0034446', [-7241.61, 6, 0, 1, 76.35, 0x566275, 0x959494]],
  ['0112646', [-7251.46, 4, 1, 2, 74.02, 0x566275, 0xb1ada3]],
  ['0015522', [-7258.98, 4, 1, 2, 75.1, 0xf5f4ed, 0xa7adb1]],
  ['0019673', [-7318.46, 10, 0, 1, 73.02, 0x998574, 0x99958d]],
  ['0017357', [-7328.95, 4, 0, 1, 72.18, 0xb69d89, 0x898d90]],
  ['0023106', [-7327.51, 4, 2, 3, 71.82, 0x774033, 0xb0aba4]],
])
const trim = 0xf6f2ed,
  frame = 0x31373a,
  navy = 0x183e84

export function entry(w: Wall, u: number, width: number, height: number, color: number, out = 0) {
  const base = w.b.at(...point(w, u, 0))
  w.face('flat', frame, u - width / 2, base - 0.25, width, height + 0.25, out + 0.035)
  w.face('flat', color, u - width / 2 + 0.06, base - 0.21, width - 0.12, height + 0.15, out + 0.05)
  w.face('flat', 0x202c33, u - width / 2 + 0.13, base + 0.36, width - 0.26, height - 0.5, out + 0.063)
  w.ledge(color, u, base + 1, width - 0.13, 0.064, 0.04, out + 0.09)
  w.ledge(0xe5dace, u + width * 0.32, base + 1.18, 0.036, 0.38, 0.048, out + 0.114)
}

export function shopWindow(
  w: Wall,
  u: number,
  width: number,
  bottom: number,
  top: number,
  panes: number,
  color = frame,
) {
  w.face('flat', color, u - width / 2, bottom, width, top - bottom, 0.038)
  const span = width / panes
  for (let i = 0; i < panes; i++) {
    const x = u - width / 2 + i * span
    w.face(
      'flat',
      i % 2 ? 0x354852 : 0x2d3d47,
      x + 0.04,
      bottom + 0.07,
      span - 0.08,
      top - bottom - 0.13,
      0.05,
    )
    w.face('flat', 0x54717a, x + 0.04, top - 0.47, span - 0.08, 0.41, 0.055)
  }
  w.ledge(color, u, bottom, width, 0.07, 0.16, 0.08)
}

// Make the overhang part of the camera's elevation lookup, with its
// underside above walking height. This also keeps the roofline in far tiles.
export function hood(
  w: Wall,
  parts: Part[],
  width: number,
  u: number,
  y: number,
  h: number,
  depth: number,
  color: number,
) {
  w.ledge(color, u, y + h / 2, width, h, depth, depth / 2 - 0.06)
  parts.push(volume(w, u, depth / 2 - 0.06, width, depth, y, y + h))
}

export function judahShops(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const site = sites.get(lot.id)
  if (!site || lot.p[0]?.[0] !== site[0] || lot.p.length !== site[1]) return
  const [, , left, right, top, color, cap] = site
  const parts: Part[] = []
  const w = new Wall(b, ...lot.p[left], ...lot.p[right])
  const mid = w.len / 2
  const grade = (u: number) => b.at(...point(w, u, 0))
  const floor = grade(mid)
  const sign = (
    text: string,
    u: number,
    y: number,
    width: number,
    height: number,
    out: number,
    ink: string,
  ) => {
    if (!near || typeof document === 'undefined') return
    const lines = text.split('\n')
    const key = artwork(b, 'judah-' + lot.id, 768, 128 * lines.length, (ctx) => {
      ctx.fillStyle = ink
      ctx.textAlign = 'center'
      for (const [index, line] of lines.entries()) {
        ctx.font = 'bold 109px Arial'
        const scale = 724 / ctx.measureText(line).width
        ctx.save()
        ctx.translate(384, 128 * index + 103)
        ctx.scale(scale, 1)
        if (text === 'ACTNET') {
          ctx.lineWidth = 9
          ctx.strokeStyle = '#f5e6d1'
          ctx.strokeText(line, 0, 0)
        }
        ctx.fillText(line, 0, 0)
        ctx.restore()
      }
    })
    owned.push(b.materials[key] as MeshLambertMaterial)
    w.face(key, 0xffffff, u - width / 2, y, width, height, out)
  }
  const base = lot.base - 2
  let ring = lot.p
  if (lot.id === '0052636') {
    ring = [lot.p[0], lot.p[1], lot.p[2], point(w, w.len, -7.9)]
    const side = new Wall(b, ...lot.p[2], ...lot.p[3])
    shell(b, parts, [lot.p[2], lot.p[3], lot.p[4], ring[3]], base, 76.45, color, cap)
    garage(side, side.len / 2, grade(w.len), side.len - 0.64, ivory, false)
  }
  if (lot.id === '0067520') ring = [...lot.p.slice(0, 3), lot.p[6]]
  if (lot.id === '0017647') {
    // The upper lights are behind the canopy. Only the shallow vestibule
    // projects to the street edge of the surveyed outline.
    ring = [lot.p[0], point(w, 0, -1.94), point(w, w.len, -1.94), lot.p[3]]
    shell(b, parts, [ring[1], lot.p[1], lot.p[2], ring[2]], base, 73.65, color, cap)
  }
  shell(b, parts, ring, base, top, color, cap)

  switch (lot.id) {
    case '0052636': {
      hood(w, parts, w.len + 0.46, mid, 77.51, 0.16, 0.92, trim)
      for (const u of [1.55, 5.56, 9.42, 13.5]) windowPane(w, u, 75.56, 2.58, 1.54, 3)
      hood(w, parts, 13.4, 6.46, 74.14, 0.91, 1.04, navy)
      sign('ACTNET', 6.5, 74.21, 6.1, 0.77, 1.0, '#b72f26')
      for (const u of [2.65, 10.28]) {
        shopWindow(w, u, 4.94, 72.06, 74.12, 3)
        if (near) for (let i = -13; i <= 13; i++) w.ledge(frame, u + i * 0.18, 73.1, 0.026, 2.1, 0.028, 0.107)
      }
      for (const u of [5.82, 7.1]) entry(w, u, 1.26, 74.12 - grade(u), frame)
      break
    }
    case '0017647': {
      const high = panel(w, 0, w.len, -1.94)
      shopWindow(high, mid, w.len - 0.22, 73.67, 75.44, 9, 0x916950)
      hood(w, parts, w.len + 0.16, mid, 72.99, 0.82, 0.7, navy)
      sign('K U M O N', mid, 73.03, 3.48, 0.71, 0.67, '#c8edff')
      entry(w, 1.4, 1.16, 2.4, trim)
      shopWindow(w, 0.5, 0.56, 71.32, 72.91, 1, ivory)
      shopWindow(w, 4.87, 4.72, 71.34, 72.91, 4, ivory)
      w.ledge(0xb3937c, 4.84, 71.62, 0.12, 2.61, 0.23, 0.11)
      break
    }
    case '0045762': {
      for (const u of [2.85, 5.77]) garage(w, u, grade(u), 2.67, trim, false)
      entry(w, 0.74, 1.09, 2.37, 0x423b36)
      hood(w, parts, 3.45, w.len - 1.73, 72.98, 6.5, 0.58, color)
      for (const y of [74, 77.03]) {
        windowPane(w, 1.94, y, 2.76, 1.76, 3, 0, frame)
        windowPane(w, 5.69, y, 1.65, 1.76, 2, 0.53, frame)
      }
      w.ledge(0x3b3838, mid, 79.26, w.len, 0.48, 0.45)
      hood(w, parts, 3.53, 5.72, 79.21, 0.67, 0.69, 0x35333a)
      b.triangle('flat', frame, w.pt(4, 79.82, 0.64), w.pt(7.43, 79.82, 0.64), w.pt(5.75, 80.38, 0.64))
      break
    }
    case '0020482': {
      entry(w, 0.87, 1.1, 2.44, 0x495257)
      garage(w, 4.69, grade(4.69), 4.27, trim, false)
      for (let i = 0; i < 3; i++) w.face('flat', frame, 3.32 + i * 1.27, floor + 1.87, 0.19, 0.13, 0.065)
      hood(w, parts, w.len, mid, 73.39, 3.98, 0.54, color)
      windowPane(w, 1.66, 74.35, 1.27, 1.86, 2, 0.49)
      windowPane(w, 4.97, 74.35, 3.23, 1.86, 3, 0.49)
      w.ledge(trim, mid, top - 0.09, w.len, 0.18, 0.76, 0.23)
      break
    }
    case '0067520': {
      entry(w, 0.58, 0.87, 2.55, 0x6c4d3c)
      entry(w, w.len - 0.57, 0.85, 2.55, trim)
      shopWindow(w, mid, 4.94, floor + 0.39, 72.94, 5, ivory)
      w.ledge(ivory, mid, 71.92, 4.94, 0.07, 0.075, 0.08)
      for (const u of [mid - 1.82, mid + 1.82]) {
        const profile: Point[] = [
          [u - 1.63, 0],
          [u - 0.79, 0.76],
          [u + 0.79, 0.76],
          [u + 1.63, 0],
        ]
        for (const face of bay(w, profile, 73.36, top, trim, parts)) {
          windowPane(face, face.len / 2, 74.13, face.len - 0.23, 2.04, 1, 0, frame)
          face.ledge(0x284341, face.len / 2, 76.82, face.len + 0.1, 0.27, 0.29, 0.08)
        }
      }
      break
    }
    case '0034446': {
      hood(w, parts, 0.99, 0.56, 72, 1.6, 0.42, 0x364450)
      entry(w, 0.56, 0.83, 2.49, ivory)
      shopWindow(w, 3.4, 3.5, 70.09, 71.84, 1, trim)
      entry(w, 6.21, 1.37, 2.6, frame)
      for (const u of [2.28, 5.91]) windowPane(w, u, 73.42, 2.13, 1.88, 3)
      hood(w, parts, 3.81, 3.35, 72.05, 1.08, 0.24, 0x6c3726)
      sign('FIVE RIVERS\nINDIAN CUISINE', 3.35, 72.12, 3.36, 0.92, 0.21, '#f8da89')
      w.ledge(frame, 4.51, 74, 0.11, 1.37, 1.14, 0.52)
      w.ledge(0x843f31, 4.51, 74, 0.18, 1.26, 0.9, 0.66)
      w.ledge(0x37434e, mid, 76.27, w.len, 0.19, 0.4, 0.05)
      b.triangle('flat', color, w.pt(0, top), w.pt(w.len, top), w.pt(mid, 77.3))
      break
    }
    case '0112646': {
      w.face('flat', 0xe8e2db, 0.97, floor - 0.3, 4.11, 3.08, 0.02)
      shopWindow(w, 3, 2.85, floor + 0.59, floor + 2.13, 1)
      entry(w, 5.6, 1.03, 2.86, frame)
      sign("MR. SINGH'S CURRY PIZZA", mid, 72.47, 5.53, 0.61, 0.095, '#be2921')
      break
    }
    case '0015522': {
      const red = 0xbd2423
      w.ledge(red, w.len * 0.25, 74.82, mid, 0.23, 0.23, 0.06)
      for (const u of [0.44, w.len - 0.44]) {
        const tint = u < mid ? red : trim
        hood(w, parts, 0.85, u, floor - 0.42, 7.22, 0.45, tint)
        w.ledge(tint, u, floor + 3.2, 0.54, 7.2, 0.23, 0.47)
      }
      for (const y of [71.85, 73.56, 74.51]) w.ledge(0xcccbc6, mid, y, w.len - 1.69, 0.08, 0.17, 0.07)
      entry(w, 4.41, 1.52, 2.83, ivory)
      shopWindow(w, 2.38, 2.63, floor + 0.48, 71.58, 2)
      w.face('flat', red, 5.29, floor - 0.26, 4.65, 3.07, 0.022)
      shopWindow(w, 7.62, 4.63, floor + 0.72, 71.46, 3)
      sign('MATHNASIUM', 7.49, 72.32, 3.89, 0.52, 0.07, '#2d2f34')
      w.ledge(red, 7.49, 72.27, 3.55, 0.067, 0.11, 0.06)
      const side = new Wall(b, ...lot.p[2], ...lot.p[3])
      windowPane(side, 2.38, 70.71, 1.48, 1.83, 1, 0, 0xbec4c2)
      break
    }
    case '0019673': {
      const side = new Wall(b, ...lot.p[2], ...lot.p[3])
      shopWindow(w, mid, w.len - 0.51, 71.25, 72.31, 4, 0xb4a490)
      entry(w, w.len - 0.84, 1.14, 3.16, 0x675749)
      for (let i = 0; i < 22; i++) w.ledge(0x80766b, 0.2 + i * 0.34, 72.77, 0.018, 0.74, 0.08)
      side.ledge(color, side.len / 2, top, side.len, 0.21, 0.45)
      for (let i = 0; i < 3; i++) w.ledge(0xc2b9af, mid, 73.06 + i * 0.12, w.len, 0.087, 0.3, 0.11 - i * 0.06)
      break
    }
    case '0017357': {
      const rear = [point(w, 0, -7.3), point(w, w.len, -7.3), lot.p[2], lot.p[3]]
      shell(b, parts, rear, top - 0.05, 74.22, color, cap)
      for (const u of [0.29, 3.58, w.len - 0.2]) {
        hood(w, parts, 0.42, u, grade(u) - 0.33, 6.16, 0.47, 0xc4af9d)
      }
      shopWindow(w, 1.91, 2.72, 67.27, 71.07, 2, 0x624e42)
      entry(w, 1.49, 1.23, 2.68, frame, 0.04)
      w.ledge(color, 7, 71.08, 6.77, 0.18, 0.32, 0.1)
      w.ledge(color, 7, 69.05, 0.22, 4.15, 0.36, 0.13)
      b.quad(
        'flat',
        0xb65332,
        w.pt(0, 72.15, 0.29),
        w.pt(w.len, 72.15, 0.29),
        w.pt(w.len, 73.04, -0.53),
        w.pt(0, 73.04, -0.53),
      )
      if (near)
        for (let i = 0; i < 45; i++) {
          const u = 0.09 + i * 0.234
          b.rod(0xa84928, w.pt(u, 72.13, 0.32), w.pt(u, 73.04, -0.53), 0.16)
        }
      break
    }
    case '0023106': {
      hood(w, parts, w.len, mid, 71.95, 0.23, 1.32, 0x715d4d)
      w.ledge(0x412f24, mid, 71.8, w.len, 0.34, 0.37, 0.04)
      shopWindow(w, mid, w.len - 0.86, 67.12, 70.93, 9)
      entry(w, 2.45, 1.14, 3.15, frame, 0.04)
      w.ledge(0x814834, 7.01, 68.59, 4.46, 2.86, 0.22, 0.22)
      if (near)
        for (let i = 0; i < 14; i++) w.ledge(0x693526, 7.01, 67.23 + i * 0.204, 4.46, 0.014, 0.02, 0.341)
      sign('Sunset Dental Care', 7.01, 68.89, 3.12, 0.31, 0.365, '#eee8db')
      break
    }
  }
  return recordProfile(lot, parts)
}
