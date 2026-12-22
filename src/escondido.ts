import { type Batch, type Building, Wall } from './geometry'
import { arch, bay, garage, hip, iron, ivory, panel, point, railing, ridge, roundel, shell, shrub, slate, windowPane, volume, type Part } from './houseDetails'
import { driveway } from './forestView'
import { block, stoop } from './surveyDetails'
import type { Access } from './portalSteps'
import { recordProfile } from './surveyLevels'

// Follow the original ring to the garage wing. Both end houses face
// across the block, so the street address alone gives the wrong bearing.
type Site = [anchor: number, vertices: number, paint: number, eave: number, peak: number, edge: number]
const houses = new Map<string, Site>([
  ['0029238', [-8115.99, 6, 0x81887d, 42.72, 44.36, 1]],
  ['0047219', [-8094.7, 9, 0xe2e2df, 44.01, 46.82, 8]],
  ['0033239', [-8084.44, 9, 0xf0e7cd, 44.12, 45.27, 3]],
  ['0034447', [-8070.1, 11, 0xe5dacf, 44.34, 45.39, 6]],
  ['0047366', [-8061.38, 11, 0xdfceac, 44.46, 46.72, 4]],
  ['0033530', [-8049.17, 12, 0xdbcdb3, 44.19, 45.06, 4]],
  ['0047000', [-8038.9, 10, 0xf4f1e4, 43.91, 46.58, 3]],
  ['0036390', [-8024.99, 8, 0xf0eae0, 43.99, 44.84, 2]],
  ['0024204', [-8006.88, 8, 0xe7dcc8, 44.15, 45.39, 2]],
  ['0027366', [-7991.11, 8, 0xf6f3e9, 42.11, 43.91, 6]],
  ['0025243', [-7974.17, 8, 0xbab2a5, 41.48, 43.08, 3]],
  ['0029419', [-7916.3, 8, 0xebe8de, 42.06, 43.05, 6]],
])
export function escondidoSite(id: string) {
  return houses.has(id)
}

const terracotta = 0xa0583e, charcoal = 0x56545a

export function approach(w: Wall, x: number, cut: number, reach: number, color: number, width = 2.55, glass = false) {
  const floor = w.b.at(...point(w, x, 0))
  garage(w, x, floor, width, color, glass)
  const offset = Math.max(0, width / 2 - 1.34)
  for (const d of offset ? [-offset, offset] : [0])
    driveway(w, x + d, cut + d, reach, 0xbcb4a9)
}

export function entrance(w: Wall, x: number, y: number, run: number, near: boolean,
  access?: Access, tile = 0xa4533f, color = 0x4c322b, width = 1.42, trim = iron) {
  stoop(w, x, width, y, run, near, access, tile)
  if (!near) return
  w.face('flat', trim, x - 0.59, y, 1.18, 2.23, 0.04)
  w.face('flat', color, x - 0.49, y, 0.98, 2.14, 0.066)
  for (const u of [x - 0.21, x + 0.21])
    for (const h of [0.55, 1.54]) w.ledge(color, u, y + h, 0.36, 0.84, 0.064, 0.09)
  w.ledge(0xc6a172, x + 0.34, y + 1, 0.071, 0.11, 0.08, 0.15)
  for (const side of [-1, 1]) {
    const u = x + side * (width / 2 - 0.025)
    const foot = w.b.at(...point(w, u, run + 1.1))
    w.b.rod(trim, w.pt(u, y + 0.9, 1.1), w.pt(u, foot + 0.97, run + 1.1), 0.055)
    for (let j = 0; j <= 8; j++)
      w.b.post(trim, ...w.pt(u, y + (foot - y) * j / 8, 1.1 + run * j / 8), 0.93, 0.042)
  }
}

export function saddle(w: Wall, parts: Part[], y: number, top: number, depth: number, tile: number, paint: number, across = false) {
  ridge(w, 0, w.len, y, top, depth, tile, paint, across, 0.095)
  parts.push(volume(w, w.len / 2, -depth / 2, w.len * (across ? 1 : 0.34), depth * (across ? 0.34 : 1), y, top))
}

export function pickets(w: Wall, parts: Part[], near: boolean, color = ivory) {
  const y = w.b.at(...point(w, w.len / 2, 0))
  parts.push(volume(w, w.len / 2, 0, w.len, 0.11, y - 0.46, y + 1.02))
  for (const h of [0.21, 0.82]) w.ledge(color, w.len / 2, y + h, w.len, 0.087, 0.075)
  if (near) for (let j = 0; j < w.len; j += 0.148)
    w.ledge(color, j, w.b.at(...point(w, j, 0)) + 0.52, 0.091, 1.04, 0.06, 0.06)
}

export function escondido(b: Batch, lot: Building, near: boolean, access?: Access) {
  const { id, p } = lot
  const site = houses.get(id)
  if (!site || p.length !== site[1] || p[0][0] !== site[0]) return
  const [, , paint, deck, top, edge] = site
  const parts: Part[] = []
  const wall = (i: number) => new Wall(b, ...p[i], ...p[(i + 1) % p.length])
  const w = wall(edge), base = lot.base - 1.08
  if (id === '0029238') {
    const navy = 0x283a5b, side = wall(3)
    shell(b, parts, p, base, deck, paint)
    block(w, parts, 2.45, 4.9, 0, 6.7, deck, top, paint)
    hip(side, side.len, 6.42, deck, 1.05, charcoal)
    entrance(side, 1.13, 39.97, 1.81, near, access, 0xd3b89d)
    if (near) {
      approach(w, 2.45, 2.19, 4.4, 0xc0c1b6, 2.79)
      w.ledge(ivory, 2.45, top, 5.12, 0.14, 0.27, 0.11)
      for (let j = 0; j < 6; j++) w.ledge(iron, 2.45, 38.93 + j * 0.43, 2.83, 0.07, 0.04, 0.085)
      w.ledge(iron, 2.45, 40.04, 0.071, 2.24, 0.05, 0.085)
      for (const x of [0.27, w.len - 0.27]) {
        w.face('flat', navy, x - 0.26, 41.3, 0.52, 2.95, 0.036)
        shrub(w, x, 0.77, 2.13)
      }
      w.ledge(navy, w.len / 2, 41.34, w.len, 0.14, 0.08)
      windowPane(w, 2.45, 41.88, 1.71, 1.97, 2, 0, ivory)
      side.ledge(charcoal, 1.12, 42.51, 2.49, 0.14, 1.36, 0.68)
      windowPane(side, 5.1, 40.33, 2.36, 1.89, 3, 0, ivory)
      const end = wall(4)
      for (const x of [1.26, 8.7, 12.2]) windowPane(end, x, 40.38, 1.66, 1.61, 2, 0, navy)
      end.ledge(paint, 4.46, 41.68, 0.78, 5.34, 0.69, 0.27)
      end.ledge(iron, 4.46, 44.39, 0.91, 0.1, 0.81, 0.27)
      for (let i = 0; i < 4; i++) shrub(side, 2.53 + i * 1.23, 1.06, 0.93)
    }
    const fence = panel(wall(4), 14.71, 25.22, 1.78)
    block(fence, parts, fence.len / 2, fence.len, 0, 0.13, base, 40.64, ivory)
    if (near) for (let j = 0; j < fence.len; j += 0.26)
      fence.ledge(0xc2bdb4, j, 39.71, 0.022, 1.88, 0.032, 0.012)
  } else if (id === '0047219') {
    const face = panel(w, -4.52, 0, 0)
    const rear = panel(w, -7.03, -4.43, -8)
    shell(b, parts, [p[0], p[1], p[2], point(rear, 0, 0), point(rear, rear.len, 0),
      point(face, 0, 0), p[8], point(w, 0, -1.19), point(w, 1.98, -1.19), point(w, 1.98, 0)], base, deck, paint)
    block(w, parts, 0.99, 1.98, 0, 1.2, 43.61, deck, paint)
    saddle(face, parts, deck, top, 6.53, charcoal, paint)
    hip(rear, 2.6, 4.56, deck, 0.97, charcoal)
    hip(w, w.len, 5.6, deck, 1.19, charcoal)
    entrance(panel(w, 0, 1.98, -1.19), 0.99, 41.32, 3.61, near, access)
    const windows = bay(face, [[1.05, 0], [1.55, 0.43], [3.63, 0.43], [4.13, 0]], 41.44, 44.79, paint, parts)
    if (near) {
      approach(face, 2.26, 1.28, 6.08, ivory, 2.86, true)
      approach(rear, 1.3, 1.38, 14.08, ivory, 2.36, true)
      for (const [i, glass] of windows.entries())
        windowPane(glass, glass.len / 2, 41.56, glass.len - 0.11, 2.96, i === 1 ? 2 : 1, 0, 0x848892)
      for (const x of [0.47, 1.66]) windowPane(rear, x, 41.69, 0.88, 1.45, 1)
      railing(w, 2.85, 41.31, 1.72, 0.14)
      w.ledge(paint, 2.85, 39.98, 1.73, 2.66, 0.29, 0.14)
      face.ledge(paint, -0.04, 45.24, 0.51, 3.15, 0.43, -0.42)
      for (const glass of windows) {
        for (let j = 1; j < 11; j++)
          glass.ledge(0xb1b1b4, glass.len / 2, 41.56 + j * 0.27, glass.len - 0.19, 0.025, 0.025, 0.075)
      }
    }
  } else if (id === '0033239' || id === '0034447' || id === '0036390') {
    const blind = id === '0033239', archway = id === '0034447'
    const room = wall(edge + 2)
    shell(b, parts, p, base, deck, paint)
    saddle(room, parts, deck, top, 5.18, terracotta, paint, !archway)
    saddle(w, parts, deck, deck + 0.74, 4.41, terracotta, paint, true)
    entrance(w, w.len - 0.79, 41.32, 3.92, near, access)
    if (near) {
      approach(w, 1.33, blind ? 0.43 : archway ? 0.63 : 0.96, blind ? 8.22 : archway ? 7.3 : 7.55,
        blind ? 0x93a2a4 : archway ? 0x26242a : ivory, 2.35, !archway)
      windowPane(w, 1.37, 42, 2.41, 1.42, 3, 0, archway ? iron : ivory)
      if (archway) {
        arch(room, 3.33, 41.51, 1.39, 1.51, 0.33, 0.055, iron, slate)
        room.ledge(iron, 3.33, 41.53, 2.85, 0.1, 0.13, 0.078)
        room.ledge(iron, 3.33, 42.35, 0.045, 1.64, 0.06, 0.081)
        windowPane(room, 3.4, 39.36, 1.68, 1.38, 2, 0, iron)
        for (let j = 0; j < 7; j++) shrub(room, 0.49 + j * 0.91, 0.77, 0.87)
      } else if (blind) {
        room.ledge(0xb7afa5, 3.1, deck - 0.13, 6.33, 0.16, 0.25, 0.11)
        for (const x of [0.22, 5.99]) room.ledge(ivory, x, 41.63, 0.19, 4.92, 0.167, 0.069)
        for (let j = 0; j < 4; j++) shrub(room, 1.82 + j * 0.75, 1.14, 4.56 - 0.19 * Math.abs(j - 2))
        windowPane(wall(6), 1.45, 41.41, 1.18, 1.6, 1, 0, iron)
        railing(w, 1.37, 41.31, 2.54, 0.37)
      } else {
        for (const x of [2.94, 4.32]) windowPane(room, x, 39.03, 1.03, 1.56, 1)
        windowPane(room, 3.46, 41.31, 3.18, 2.06, 3)
        room.ledge(iron, 3.46, 41.22, 3.53, 0.09, 0.59, 0.25)
        railing(room, 3.46, 41.29, 3.49, 0.53)
        for (const x of [1.76, 5.95]) shrub(room, x, 0.94, 2.68)
      }
    }
  } else if (id === '0047366') {
    const room = wall(8), porch = wall(6), timber = 0x402c2a
    shell(b, parts, p, base, deck, paint)
    saddle(room, parts, deck, top, 6.04, timber, paint)
    saddle(porch, parts, deck, 46.29, 4.25, timber, paint)
    saddle(w, parts, deck, 45.76, 4.16, timber, paint, true)
    entrance(porch, 1.18, 41.17, 3.58, near, access, 0x934734, timber, 1.59, 0x713f31)
    for (const u of [0.3, 2.06]) {
      const foot = b.at(...point(porch, u, 4.68))
      for (let j = 0; j < 13; j++) {
        const high = 41.97 + (foot - 41.17) * j / 13
        porch.ledge(0x914433, u, (high + foot) / 2 - 0.2, 0.19, high - foot + 0.4, 0.28, 1.24 + 0.275 * j)
      }
    }
    const panes = bay(room, [[0.4, 0], [1.03, 0.45], [3.58, 0.45], [4.23, 0]], 41.36, 44.62, paint, parts)
    if (near) {
      approach(w, 1.48, 0.58, 9.51, timber, 2.29)
      windowPane(w, 1.48, 41.99, 1.97, 1.53, 2, 0, timber)
      for (const [i, pane] of panes.entries()) {
        windowPane(pane, pane.len / 2, 41.45, pane.len - 0.04, 3.03, i === 1 ? 3 : 1, 0, timber)
        for (let j = 1; j < 7; j++) pane.ledge(timber, pane.len / 2, 41.46 + j * 0.43, pane.len, 0.04, 0.05, 0.072)
        pane.ledge(timber, pane.len / 2, 44.65, pane.len + 0.12, 0.16, 0.3, 0.1)
      }
      for (const g of [room, porch]) {
        g.ledge(timber, g.len / 2, deck, g.len, 0.13, 0.17, 0.12)
        const pitch = g === room ? top - deck : 46.29 - deck
        for (const s of [-1, 1]) {
          b.rod(timber, g.pt(g.len * (1 + s) / 2, deck, 0.19), g.pt(g.len / 2, deck + pitch, 0.19), 0.155)
          g.ledge(timber, g.len * (0.5 + 0.17 * s), deck + pitch * 0.33, 0.109, pitch * 0.66, 0.13, 0.13)
        }
      }
      for (let j = 0; j < 5; j++) shrub(room, 0.58 + j * 0.83, 1.13, 0.86)
      room.ledge(paint, 4.59, 44.9, 0.52, 3.87, 0.65, -0.43)
      windowPane(wall(9), 1.39, 41.53, 0.93, 2.19, 1, 0, timber)
    }
  } else if (id === '0033530') {
    // The original footprint fills the entire stair with a narrow wedge.
    const front = panel(w, 5.67, 10.26, 2.13)
    shell(b, parts, [...p.slice(0, 5), point(w, 5.67, 0), point(front, 0, 0),
      point(front, front.len, 0), p[10], p[11]], base, deck, paint)
    block(w, parts, 4.47, 1.93, -0.75, 1.53, deck, top - 0.21, paint)
    hip(panel(w, 3.51, 5.43, -0.75), 1.92, 1.56, top - 0.21, 0.21, terracotta)
    saddle(panel(w, 0, 5.77, 0), parts, deck, 44.75, 4.67, terracotta, paint, true)
    hip(front, front.len, 4.32, deck, top - deck, terracotta)
    parts.push(volume(front, 2.28, -1.74, 1.61, 2.15, deck, top))
    const windows = bay(front, [[0, 0], [0.74, 0.46], [3.83, 0.46], [front.len, 0]], base, 44.48, paint, parts)
    entrance(w, 4.61, 41.19, 3.85, near, access)
    if (near) {
      approach(w, 1.99, 0.83, 5.95, ivory, 2.61, true)
      for (const x of [1.05, 2.83]) {
        arch(w, x, 41.47, 0.48, 1.76, 0.38, 0.065, ivory, slate)
        w.ledge(ivory, x, 43.21, 0.99, 0.055, 0.09, 0.09)
        w.ledge(iron, x, 41.4, 1.22, 0.09, 0.42, 0.21)
        railing(w, x, 41.46, 1.22, 0.41)
      }
      for (const [i, pane] of windows.entries()) {
        const mid = pane.len / 2
        arch(pane, mid, 41.47, i === 1 ? 0.79 : 0.34, 1.91, 0.41, 0.053, ivory, slate)
        if (i === 1) {
          for (const side of [-1, 1]) windowPane(pane, mid + 1.18 * side, 41.47, 0.64, 1.91, 1)
          windowPane(pane, mid, 39.29, 1.49, 1.26, 2)
        }
      }
      front.ledge(paint, 4.29, 44.12, 0.54, 2.44, 0.72, -0.89)
      for (let j = 0; j < 4; j++) shrub(front, 0.71 + j * 1.04, 1.38, 0.93)
    }
  } else if (id === '0047000' || id === '0024204') {
    const blue = id === '0047000'
    const trim = blue ? 0x768aa8 : ivory
    const room = wall(edge + 4), porch = wall(edge + 2)
    shell(b, parts, p, base, deck, paint)
    saddle(room, parts, deck, top, 6.18, blue ? charcoal : terracotta, paint)
    saddle(w, parts, deck, blue ? 45.41 : 44.97, 5.51, blue ? charcoal : terracotta, paint, true)
    entrance(porch, porch.len / 2, blue ? 41.04 : 40.94, 3.37, near, access,
      blue ? 0xb29a8d : 0xbc8d68, blue ? 0x6c3128 : 0x997562, 1.74, blue ? iron : 0x92aa9a)
    const glass = blue ? bay(w, [[0.65, 0], [1.14, 0.32], [2.78, 0.32], [3.31, 0]], 41.76, 43.62, trim, parts) : []
    saddle(porch, parts, deck, deck + 0.63, 3.25, blue ? charcoal : terracotta, paint, true)
    if (near) {
      approach(w, 2, blue ? 1.41 : 1.77, blue ? 6.49 : 5.91, blue ? 0x8d2e24 : 0xd9cbb6, 2.76, blue)
      if (blue) {
        windowPane(room, 2.31, 41.52, 2.94, 2.31, 4, 0, trim)
        arch(room, 2.37, 38.97, 0.66, 1.17, 0.23, 0.068, trim, slate)
        room.ledge(ivory, 2.37, 39.51, 0.066, 1.2, 0.07, 0.095)
        for (let j = 0; j < 13; j++) room.ledge(0xd5d0c1, 2.23, 38.83 + j * 0.178, 4.45, 0.022, 0.02, 0.016)
        for (const pane of glass) windowPane(pane, pane.len / 2, 41.85, pane.len - 0.06, 1.63, 1, 0, trim)
        w.ledge(trim, 1.99, 41.73, 2.85, 0.19, 0.41, 0.16)
        windowPane(wall(8), 1.26, 41.56, 1.53, 2.16, 2, 0, trim)
        for (let j = 0; j < 5; j++) shrub(room, 0.56 + j * 0.83, 0.69, 0.53)
      } else {
        arch(room, 2.26, 41.69, 1.34, 1.81, 0.49, 0.082, ivory, slate)
        room.ledge(ivory, 2.26, 42.78, 0.08, 2.2, 0.09, 0.09)
        windowPane(w, 2, 41.41, 2.84, 1.85, 3)
        w.ledge(ivory, 2, 40.97, 3.87, 0.15, 0.72, 0.33)
        for (let j = 0; j < 8; j++) w.ledge(ivory, 0.38 + j * 0.46, 40.84, 0.088, 0.16, 0.81, 0.36)
        w.ledge(ivory, 2, 39.72, 0.078, 2.23, 0.05, 0.074)
        w.face('flat', slate, 0.67, 39.9, 2.66, 0.29, 0.061)
        for (const x of [0.52, 3.73]) shrub(room, x, 0.98, 2.83)
      }
    }
  } else if (id === '0027366') {
    const lower = panel(w, 0, 5.96, -1.39)
    shell(b, parts, [...p.slice(0, 6), point(lower, 0, 0), point(lower, 5.96, 0),
      point(w, 5.96, 0), p[7]], base, deck, paint)
    block(w, parts, 8.78, 5.64, 0, 8.84, deck, top, paint)
    saddle(panel(w, 0, 5.96, 0), parts, deck, 43.52, 6.79, charcoal, paint)
    entrance(lower, 1.35, 39.58, 1.54, near, access, 0xb6a694)
    if (near) {
      approach(w, 8.72, 8.42, 4.18, ivory, 5.07)
      w.ledge(ivory, 8.78, top, 5.9, 0.13, 0.31, 0.11)
      windowPane(w, 8.78, 41.62, 2.37, 1.81, 3)
      for (const x of [7.24, 10.34]) {
        w.ledge(0xb2ab9d, x, 42.54, 0.44, 1.81, 0.058, 0.054)
        for (let i = 0; i < 16; i++) w.ledge(ivory, x, 41.68 + i * 0.112, 0.46, 0.042, 0.07, 0.095)
      }
      for (const x of [0.18, 2.27]) w.ledge(ivory, x, 40.83, 0.13, 2.65, 0.13)
      windowPane(lower, 3.91, 39.92, 2.43, 1.68, 3)
      for (const x of [0.14, 3.45, 4.49, 5.57]) shrub(w, x, 1.29, x < 4 ? 2.5 : 3.94)
    }
  } else if (id === '0025243') {
    const side = wall(5)
    shell(b, parts, p, base, deck, paint)
    for (const roof of [w, side]) {
      hip(roof, roof.len, 8.84, deck, top - deck, charcoal)
      parts.push(volume(roof, roof.len / 2, -3.1, 2.68, 3.54, deck, top))
    }
    entrance(side, 2.25, 39.34, 1.39, near, access)
    if (near) {
      approach(w, 3.54, 2.81, 3.46, 0xcfcabb, 4.88)
      roundel(side, 0.92, 40.48, 0.31, 8, 0.05)
      windowPane(side, 5.01, 39.42, 3.79, 1.68, 3)
      side.ledge(iron, 4.01, 41.4, 6.88, 0.14, 1.13, 0.49)
      for (const x of [1.61, 3.11, 6.61]) side.ledge(iron, x, 40.28, 0.096, 2.13, 0.096, 0.96)
      for (const x of [3.41, 4.52, 5.68, 6.42]) shrub(side, x, 1.64, 2.47)
      shrub(w, 0.47, 0.91, 2.51)
    }
  } else {
    const end = wall(3)
    shell(b, parts, p, base, deck, paint)
    hip(w, w.len, 8.48, deck, top - deck, charcoal)
    parts.push(volume(w, 7.58, -3.11, 6.44, 2.09, deck, top))
    block(end, parts, 1.99, 3.98, 0, 4.87, deck, 42.67, paint)
    entrance(w, 1.26, 39.08, 1.96, near, access)
    // Leave the gate open at the red steps on the cross street.
    pickets(panel(w, -7.32, 0.31, 4.12), parts, near)
    pickets(panel(w, 2.22, 14.99, 4.12), parts, near)
    pickets(new Wall(b, ...point(end, -5.92, 3.04), ...point(w, -7.32, 4.12)), parts, near)
    if (near) {
      windowPane(end, 2.27, 39.93, 2.25, 1.91, 3, 0, iron)
      windowPane(wall(4), 2.33, 39.93, 2.36, 1.91, 3, 0, iron)
      for (const x of [4.59, 8.52, 11.71]) windowPane(w, x, 39.73, 2.16, 1.67, 2)
      w.ledge(charcoal, 1.26, 41.44, 1.82, 0.19, 1.36, 0.61)
      for (const x of [-3.61, -2.13, -0.71, 3.44, 4.62, 5.81]) shrub(w, x, 1.91, 2.7)
      for (let j = 0; j < 7; j++) shrub(end, j * 1.02 - 4.36, 1.8, j < 4 ? 3.49 : 2.41)
    }
  }
  lot.top = top
  return recordProfile(lot, parts)
}
