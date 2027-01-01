import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, point, shrub, windowPane, type Part } from './houseDetails'
import { block } from './surveyDetails'
import { balcony } from './rowHouse'
import { fanlights, pairedRooms, returnHip, pairDrive, pairEntry, quoins, shutters, sideDoor, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  style: 'pink' | 'iron' | 'gray' | 'violet' | 'smoke' | 'coral' | 'lilac' | 'custard' | 'fan' |
    'cedar' | 'pearl' | 'olive' | 'wine' | 'mint' | 'rust' | 'white' | 'ochre' | 'canopy' | 'beige' | 'cocoa' | 'blue'
}

const homes = new Map<string, Home>([
  ['0107965', { anchor: -8864.41, count: 4, edge: 2, outline: 'plain', style: 'pink', trim: 0xf8f1ec,
    paint: 0xe9c3c2, roof: 'hip', eave: 24.04, peak: 25.28, door: 5.86, garage: 2.04, cut: 1.25, reach: 7.09,
    enamel: 0xf5eee4, span: 2.54, width: 1.34, recess: 0.38 }],
  ['0080559', { anchor: -8862.75, count: 4, edge: 2, outline: 'plain', style: 'iron', trim: 0x393238,
    paint: 0xe7decc, roof: 'flat', eave: 23.95, peak: 24.63, door: 5.56, garage: 1.84, cut: 1.2, reach: 7.12,
    enamel: 0xe2dcca, span: 2.52, width: 1.34, recess: 0.69 }],
  ['0112598', { anchor: -8866.07, count: 4, edge: 2, outline: 'plain', style: 'gray', trim: 0xeae6dd,
    paint: 0xe5e1d6, roof: 'gable', eave: 23.93, peak: 25.38, door: 5.67, garage: 1.88, cut: 1.43, reach: 7.03,
    enamel: 0xe2dcd4, span: 2.53, width: 1.34, recess: 0.41 }],
  ['0037486', { anchor: -8866.83, count: 10, edge: 8, outline: 'plain', style: 'violet', trim: 0xe6e1db,
    paint: 0xc69f95, roof: 'flat', eave: 23.83, peak: 24.48, door: 5.99, garage: 1.87, cut: 1.25, reach: 7.14,
    enamel: 0x60455c, span: 2.45, width: 1.34, recess: 0.39 }],
  ['0109429', { anchor: -8867.66, count: 4, edge: 2, outline: 'plain', style: 'smoke', trim: 0xf7f3ec,
    paint: 0xbdb8b0, roof: 'hip', eave: 23.72, peak: 25.12, door: 5.64, garage: 1.82, cut: 1.33, reach: 7.01,
    enamel: 0x817775, span: 2.43, width: 1.34, recess: 0.45 }],
  ['0115990', { anchor: -8868.49, count: 4, edge: 2, outline: 'plain', style: 'coral', trim: 0xf0e9dd,
    paint: 0xc47268, roof: 'flat', eave: 23.76, peak: 24.46, door: 5.63, garage: 1.75, cut: 0.74, reach: 7.14,
    enamel: 0xe9e0d8, span: 2.46, width: 1.34, recess: 0.55 }],
  ['0113953', { anchor: -8883.24, count: 4, edge: 0, outline: 'plain', style: 'lilac', trim: 0xf0eefb,
    paint: 0xd0cde4, roof: 'gable', eave: 23.71, peak: 25.10, door: 5.69, garage: 1.83, cut: 1.32, reach: 7.03,
    enamel: 0xc3bfdc, span: 2.56, width: 1.34, recess: 0.49 }],
  ['0112151', { anchor: -8870.09, count: 4, edge: 2, outline: 'plain', style: 'custard', trim: 0xe9e3d7,
    paint: 0xdfd3b5, roof: 'flat', eave: 23.57, peak: 24.14, door: 5.58, garage: 1.63, cut: 0.97, reach: 7.12,
    enamel: 0xe1dac7, span: 2.47, width: 1.34, recess: 0.43 }],
  ['0046519', { anchor: -8867.16, count: 12, edge: 10, outline: 'plain', style: 'fan', trim: 0x333237,
    paint: 0xe4dfd3, roof: 'hip', eave: 23.42, peak: 24.86, door: 5.72, garage: 1.69, cut: 0.79, reach: 7.06,
    enamel: 0xf4f0de, span: 2.45, width: 1.34, recess: 0.34 }],
  ['0115667', { anchor: -8871.64, count: 4, edge: 2, outline: 'plain', style: 'cedar', trim: 0xf0ece1,
    paint: 0xe4d7c4, roof: 'flat', eave: 23.41, peak: 24.11, door: 5.61, garage: 1.82, cut: 1.17, reach: 7.21,
    enamel: 0x673e2c, span: 2.54, width: 1.34, recess: 0.19 }],
  ['0124687', { anchor: -8872.43, count: 8, edge: 2, outline: 'plain', style: 'pearl', trim: 0xf3f2ed,
    paint: 0xb1aca4, roof: 'gable', eave: 23.35, peak: 24.92, door: 5.61, garage: 1.75, cut: 1.23, reach: 7.1,
    enamel: 0xf4f0e9, span: 2.48, width: 1.34, recess: 0.45 }],
  ['0115749', { anchor: -8873.28, count: 4, edge: 2, outline: 'plain', style: 'olive', trim: 0x664d41,
    paint: 0xe7dccb, roof: 'flat', eave: 23.26, peak: 23.89, door: 5.68, garage: 1.9, cut: 1.03, reach: 7.23,
    enamel: 0x805843, span: 2.51, width: 1.34, recess: 0.4 }],
  ['0112330', { anchor: -8887.45, count: 4, edge: 0, outline: 'plain', style: 'wine', trim: 0x752736,
    paint: 0xeecbc3, roof: 'hip', eave: 23.24, peak: 24.51, door: 5.55, garage: 1.78, cut: 1.75, reach: 7.46,
    enamel: 0x78303b, span: 2.5, width: 1.34, recess: 0.44 }],
  ['0113059', { anchor: -8874.77, count: 4, edge: 2, outline: 'plain', style: 'mint', trim: 0x302f36,
    paint: 0xe2eee5, roof: 'flat', eave: 23.06, peak: 23.76, door: 5.78, garage: 1.7, cut: 1.03, reach: 7.19,
    enamel: 0x313e38, span: 2.47, width: 1.34, recess: 0.48 }],
  ['0111890', { anchor: -8875.53, count: 4, edge: 2, outline: 'plain', style: 'rust', trim: 0xf0eee8,
    paint: 0xa46a5b, roof: 'hip', eave: 22.91, peak: 24.13, door: 5.72, garage: 1.79, cut: 1.08, reach: 7.03,
    enamel: 0xe2daca, span: 2.56, width: 1.34, recess: 0.44 }],
  ['0111974', { anchor: -8876.32, count: 4, edge: 2, outline: 'plain', style: 'white', trim: 0xece8e3,
    paint: 0xefece4, roof: 'flat', eave: 22.8, peak: 23.51, door: 5.91, garage: 1.72, cut: 0.82, reach: 7.24,
    enamel: 0xd6d4d1, span: 2.48, width: 1.34, recess: 0.5 }],
  ['0118764', { anchor: -8879.31, count: 8, edge: 6, outline: 'plain', style: 'ochre', trim: 0x463a39,
    paint: 0xdac6ac, roof: 'gable', eave: 22.67, peak: 23.99, door: 2.04, garage: 5.86, cut: 5.03, reach: 7.57,
    enamel: 0xe5d8c9, span: 2.48, width: 1.34, recess: 0.39 }],
  ['0120436', { anchor: -8891.31, count: 8, edge: 0, outline: 'plain', style: 'canopy', trim: 0xe6e8e3,
    paint: 0xf4f1ec, roof: 'flat', eave: 22.58, peak: 23.13, door: 2.05, garage: 5.86, cut: 5.32, reach: 7.62,
    enamel: 0xf0efee, span: 2.52, width: 1.34, recess: 0.39 }],
  ['0113972', { anchor: -8880.85, count: 8, edge: 6, outline: 'plain', style: 'beige', trim: 0x3b3638,
    paint: 0xe5d6c2, roof: 'hip', eave: 22.53, peak: 23.69, door: 2.13, garage: 5.81, cut: 4.98, reach: 7.48,
    enamel: 0xf0eee6, span: 2.53, width: 1.34, recess: 0.36 }],
  ['0121723', { anchor: -8881.49, count: 8, edge: 6, outline: 'plain', style: 'cocoa', trim: 0x3a2e2e,
    paint: 0xa48d76, roof: 'gable', eave: 22.49, peak: 23.92, door: 2.19, garage: 5.92, cut: 5.62, reach: 7.5,
    enamel: 0xf3eeea, span: 2.46, width: 1.34, recess: 0.51 }],
  ['0128020', { anchor: -8893.13, count: 4, edge: 0, outline: 'plain', style: 'blue', trim: 0xe7e8e2,
    paint: 0x507098, roof: 'hip', eave: 22.52, peak: 23.86, door: 2.14, garage: 6.09, cut: 5.96, reach: 7.71,
    enamel: 0xf0f1ea, span: 2.53, width: 1.34, recess: 0.48 }],
])

function railing(room: Wall, y: number, color: number) {
  const mid = room.len / 2
  room.ledge(color, mid, y, 2.97, 0.12, 0.71, 0.28)
  for (const x of [mid - 1.44, mid, mid + 1.44]) room.ledge(color, x, y + 0.46, 0.08, 0.92, 0.08, 0.59)
  for (let i = 0; i < 4; i++) room.ledge(color, mid, y + 0.19 + i * 0.23, 2.94, 0.052, 0.05, 0.59)
}

function garden(w: Wall, x: number, height: number) {
  const y = w.b.at(...point(w, x, 1.35))
  w.b.post(0x574334, ...w.pt(x, y - 0.19, 1.35), height * 0.71, 0.104)
  w.b.solid('crown', 0x39452a, ...w.pt(x, y + height * 0.69, 1.35), 1.76, height * 0.73, 1.67)
}

// The last five drives cross to the right but only the blue corner house
// has its front room over that driveway. Keep both decisions independent.
export const ortega44EastSite = (id: string) => homes.has(id)

export function ortega44East(b: Batch, lot: Building, near: boolean) {
  const site = homes.get(lot.id)
  if (!site || site.count !== lot.p.length || site.anchor !== lot.p[0][0]) return
  const parts: Part[] = []
  const h: Home = { ...site, reach: site.reach - 2.31 }
  const { style, eave, peak, paint, trim, door, garage } = h
  const pink = style === 'pink', gray = style === 'gray', violet = style === 'violet', smoke = style === 'smoke'
  const coral = style === 'coral', lilac = style === 'lilac', fan = style === 'fan', cedar = style === 'cedar'
  const pearl = style === 'pearl', olive = style === 'olive', wine = style === 'wine', mint = style === 'mint'
  const rust = style === 'rust', white = style === 'white', ochre = style === 'ochre', canopy = style === 'canopy'
  const cocoa = style === 'cocoa', blue = style === 'blue'
  const accent = gray ? 0x777976 : violet ? 0x786e90 : olive ? 0x979474 : paint
  const tile = smoke || gray || rust || lilac ? 0x35343b : ochre ? 0x643f35 : blue || pearl ? 0x857e77 : 0x595551
  const { w, l, r } = pairedRooms(b, lot, parts, { ...h, project: blue ? 'right' : 'left' },
    tile, accent, cocoa ? 'hip' : 'slope')
  const mid = l.len / 2, y = eave - 2.91, base = b.at(...point(w, garage, 0))
  if (blue) {
    const side = new Wall(b, ...lot.p[1], ...lot.p[2])
    returnHip(side, parts, eave, tile)
  }
  if (olive) block(w, parts, 0.03, 0.15, h.reach, h.reach, base - 0.52, base + 0.51, 0xb5a386)
  if (canopy) {
    for (const f of [l, r]) f.ledge(0x213e3b, mid, peak - 0.12, f.len, f === l ? 0.63 : 0.38, 0.22, 0.09)
  }
  if (near) {
    const wide = coral || style === 'iron' || white || canopy || smoke
    const width = wide ? 2.57 : ochre || cocoa ? 2.18 : 2.41
    const high = pink || gray || violet || smoke || fan || lilac || olive || pearl || white || style === 'iron' || style === 'custard'
    const sill = high ? y + 0.2 : y + 0.53
    const jamb = cocoa || style === 'iron' ? ivory : trim
    windowPane(l, mid, sill, width, y + 2.36 - sill, wide || fan || rust || blue || cocoa || mint ? 3 : 2, 0.076, jamb)
    windowPane(r, mid, y + 0.7, wine || rust || cocoa || ochre ? 1.39 : 1.71, 1.63, 2, 0.081, jamb)
    if (style === 'iron' || gray || blue || smoke || wine || mint || cocoa) {
      const tone = wine || mint ? iron : ivory
      for (const f of [l, r]) for (const sign of [-1, 1]) {
        const span = f === l ? width : wine || cocoa ? 1.39 : 1.71
        const bottom = f === l ? sill : y + 0.7
        f.ledge(tone, mid + sign * span * 0.29, (bottom + y + 2.34) / 2, 0.039, y + 2.34 - bottom, 0.044, 0.17)
      }
    }
    if (gray) {
      for (let j = 1; j <= 12; j++) {
        const rise = (peak - eave) / 12
        l.ledge(0xd3ccbe, mid, eave + rise * (j - 0.5), l.len * (1 - (j - 0.5) / 12), rise - 0.009, 0.049, 0.129)
      }
    }
    if (cocoa) for (const f of [l, r]) {
      const span = f === l ? 2.36 : 1.58
      for (const s of [-1, 1]) {
        f.ledge(trim, mid + s * span / 2, y + 1.48, 0.16, 1.96, 0.18, 0.09)
        f.ledge(trim, mid, y + 1.48 + s * 0.95, span + 0.16, 0.16, 0.19, 0.09)
      }
    }
    if (pink || wine || mint || cedar || style === 'beige') quoins(l, y, paint)
    if (violet || white || style === 'custard') railing(l, y + 0.12, trim)
    else if (fan) {
      // 469928187569196 shows one diamond between rectangular side panels.
      l.ledge(ivory, mid, y + 0.09, 2.98, 0.13, 0.62, 0.27)
      l.ledge(ivory, mid, y + 0.98, 2.98, 0.08, 0.08, 0.55)
      for (const side of [-1, 1]) {
        for (const dx of [0.48, 0.96, 1.44]) {
          const u = mid + side * dx
          l.ledge(ivory, u, y + 0.57, 0.064, 0.86, 0.07, 0.55)
          l.ledge(ivory, u, y - 0.04, 0.085, 0.15, 0.55, 0.24)
        }
        l.ledge(ivory, mid + side * 0.96, y + 0.58, 0.96, 0.06, 0.07, 0.55)
        for (const dy of [0.16, 0.98])
          b.rod(ivory, l.pt(mid, y + dy, 0.55), l.pt(mid + side * 0.48, y + 0.57, 0.55), 0.064)
      }
    } else if (high) balcony(l, pink || smoke ? 3.28 : 2.74, y + 0.16, trim,
      gray || lilac || pearl || olive)
    if (h.roof === 'gable') {
      const color = pearl || gray ? 0xe3ded4 : lilac ? 0x9c9ebb : 0x443632
      for (const sign of [1, -1])
        b.rod(color, l.pt(mid, peak, 0.172), l.pt(mid + sign * mid, eave, 0.172), 0.094)
      if (!cocoa) l.ledge(color, mid, eave, l.len, 0.09, 0.12, 0.053)
      if (lilac || pearl || gray) for (let j = 1; j < 6; j++)
        l.ledge(color, mid, eave + (peak - eave) * j / 6, l.len * (1 - j / 6), 0.023, 0.06, 0.161)
    }
    if (coral || rust || blue || wine || mint) l.ledge(trim, mid, sill + 0.43, width, 0.083, 0.066, 0.16)
    if (coral || olive) {
      for (const f of [l, r]) f.ledge(trim, mid, y + 2.49, f.len, 0.111, 0.18, 0.09)
      l.ledge(trim, mid, eave + 0.14, l.len, 0.109, 0.18, 0.09)
    }
    if (olive || smoke || canopy) for (const f of [l, r]) {
      const span = f === l ? width : 1.69
      for (let j = 1; j < 5; j++) f.ledge(ivory, mid + (j - 2.5) * span / 5,
        y + 1.53, 0.026, 1.57, 0.029, 0.151)
      for (const dy of [1.1, 1.51, 1.92]) f.ledge(ivory, mid, y + dy, span, 0.026, 0.047, 0.153)
    }
    if (pearl || wine) shutters(r, y + 0.55, wine ? 1.46 : 1.68, trim, false)
    if (fan || wine || pearl) r.ledge(trim, mid, y + 0.53, 2.05, 0.093, 0.31, 0.13)
    if (white || canopy || violet || style === 'custard') for (const f of [l, r])
      f.ledge(f === l ? accent : paint, mid, y + 2.52, f === l ? 2.94 : 1.98, 0.12, 0.29, 0.127)
    if (mint || cedar || style === 'iron' || coral || canopy || blue)
      for (const x of [0.28, l.len - 0.28]) l.ledge(paint, x, y - 0.089, 0.37, 0.24, 0.56, -0.21)
    const infill = pink || violet || coral || lilac || wine || mint || blue ? paint :
      smoke ? 0xd6cdc3 : olive ? 0x614532 : h.enamel
    const floor = pairDrive(w, h, infill, rust || white || canopy || gray || style === 'beige' ? 3 :
      style === 'iron' || style === 'custard' || ochre || cocoa ? 2 : 0, blue ? 0x9cabb0 : 0xbeb2a1,
      blue || pink || gray || smoke || coral || olive ? 3 : 2)
    if (olive) {
      // 313511313592519 shows solid garage panels and a low olive base.
      const left = garage + h.span / 2, right = door - h.width / 2
      for (const [a, z] of [[0, garage - h.span / 2], [left, right], [door + h.width / 2, w.len]])
        w.ledge(accent, (a + z) / 2, floor + 0.28, z - a, 0.82, 0.08, 0.02)
      r.ledge(trim, r.len / 2, y + 0.06, r.len, 0.11, 0.16, 0.07)
      for (const side of [-1, 1])
        w.ledge(iron, garage + side * 1.53, floor + 1.69, 0.155, 0.27, 0.14, 0.09)
      for (let i = -4; i <= 4; i++)
        w.ledge(0xb2afa4, door + i * 0.14, floor + 1.02, 0.038, 2.04, 0.04, 0.07)
      for (const dy of [0.85, 1.91])
        w.ledge(0xb2afa4, door, floor + dy, 1.21, 0.047, 0.04, 0.07)
    }
    if (fan) fanlights(w, h, floor, 2)
    if (rust) for (let j = -3; j <= 3; j++) windowPane(w, garage + j * 0.297, floor + 1.8, 0.23, 0.17, 1, 0.138, h.enamel)
    if (cedar) sideDoor(panel(w, 0, w.len, -(h.recess ?? 0)), door, 1.23, 0x875133, h.reach + (h.recess ?? 0))
    else pairEntry(w, h, violet || smoke || olive || canopy ? 'bars' :
      style === 'iron' || coral || mint ? 'point' : fan || lilac || ochre || cocoa ? 'cross' : 'round',
      ochre ? 0xb97258 : blue ? 0xa9afb0 : 0xbfb2a2)
    if (canopy) for (let j = 0; j < 9; j++) {
      const radius = 0.84 * Math.sqrt(1 - (j / 9) ** 2)
      w.ledge(0x244c47, door, floor + 2.24 + j * 0.078, 2 * radius, 0.093, radius, radius * 0.47)
    }
    if (violet || white) garden(w, door - 1.35, violet ? 4.11 : 2.67)
    if (cedar) {
      const ground = b.at(...point(w, 7.38, 1.35))
      b.post(0x554335, ...w.pt(7.38, ground - 0.16, 1.35), 4.38, 0.16)
      for (const side of [-1, 0, 1]) {
        const x = 7.54 + side * 1.04
        b.rod(0x554335, w.pt(7.38, ground + 3.24, 1.35), w.pt(x, ground + 4.55, 1.35), 0.13)
        b.solid('crown', 0x303c29, ...w.pt(x, ground + 4.85 - side * 0.21, 1.35), 1.96, 1.46, 2.08)
      }
      shrub(w, 0.17, 0.96, 0.85)
    }
    if (cocoa || white || blue || ochre || wine || canopy || style === 'iron')
      for (const sign of [-1, 1]) {
        const x = door + 1.37 * sign
        if (cocoa) {
          w.ledge(0x604330, x, floor + 0.2, 1.17, 0.41, 0.89, 0.56)
          for (let i = 0; i < 3; i++) {
            const size = 0.71 - i * 0.15
            b.solid('crown', 0x364432, ...w.pt(x, floor + 0.71 + i * 0.48, 0.56), size, size + 0.19, size)
          }
        } else shrub(w, x, 1.42, ochre || white ? 1.32 : 0.68)
      }
    if (cocoa || lilac || fan) for (const sign of [-1, 1])
      b.rod(iron, w.pt(door + 0.68 * sign, floor + 2.07, 0.068), w.pt(door, floor + 2.39, 0.065), 0.069)
    if (blue) {
      const side = new Wall(b, ...lot.p[1], ...lot.p[2])
      for (const u of [0.83, 4.84, 7.23, 11.61]) windowPane(side, u, y + 0.77, 1.12, 1.54, 2, 0.065, trim)
      windowPane(side, 7.64, base + 0.81, 0.94, 1.41, 1, 0.071, iron)
      side.ledge(0x8b4e3f, 6.29, base + 0.13, 12.62, 0.44, 0.94, 0.59)
      for (let i = 0; i < 11; i++) shrub(side, 0.55 + 1.12 * i, 0.62, 0.69 + i % 3 * 0.19)
    }
  }
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
