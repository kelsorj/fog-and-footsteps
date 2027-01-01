import { type Batch, type Building, Wall } from './geometry'
import { iron, ivory, panel, paneled, point, roundel, shrub, tileEdge, windowPane, type Part } from './houseDetails'
import { block } from './surveyDetails'
import { driveway } from './forestView'
import { balcony, roomRoof } from './rowHouse'
import { fanlights, gableSweeps, pairedRooms, pairDrive, pairEntry, quoins, returnHip, sideDoor, type PairHouse } from './avenuePair'
import { recordProfile } from './surveyLevels'

type Home = PairHouse & {
  recess: number
  style: 'milk' | 'salmon' | 'mint' | 'lawn' | 'olive' | 'round' | 'sage' | 'field' | 'ivory' | 'plinth' | 'cedar' |
    'willow' | 'brick' | 'straw' | 'canopy' | 'celadon' | 'ribbon' | 'taupe' | 'blue' | 'butter' | 'ocean' |
    'flax' | 'pearl' | 'oat'
}

const homes = new Map<string, Home>([
  ['0141182', { anchor: -8934.14, count: 4, edge: 2, outline: 'plain', style: 'milk', trim: 0x443e3c,
    paint: 0xeae6dc, roof: 'gable', eave: 22.03, peak: 23.5, door: 5.69, garage: 1.96, cut: 2.74, reach: 8.05,
    enamel: 0xe9e5de, span: 2.58, width: 1.34, recess: 0.45 }],
  ['0139087', { anchor: -8934.87, count: 4, edge: 2, outline: 'plain', style: 'salmon', trim: 0x793d34,
    paint: 0xd8977e, roof: 'hip', eave: 22.35, peak: 23.49, door: 5.81, garage: 1.93, cut: 2.53, reach: 8.01,
    enamel: 0x812d23, span: 2.51, width: 1.34, recess: 0.49 }],
  ['0142794', { anchor: -8935.67, count: 4, edge: 2, outline: 'plain', style: 'mint', trim: 0x332e30,
    paint: 0xbbe0c8, roof: 'gable', eave: 22.46, peak: 23.98, door: 5.63, garage: 1.87, cut: 2.16, reach: 8.08,
    enamel: 0xf2eee4, span: 2.53, width: 1.34, recess: 0.34 }],
  ['0049417', { anchor: -8937.51, count: 6, edge: 4, outline: 'plain', style: 'lawn', trim: 0xeeeae2,
    paint: 0xa3b7aa, roof: 'flat', eave: 22.54, peak: 23.33, door: 5.71, garage: 1.92, cut: 2.26, reach: 9.23,
    enamel: 0xe8e7de, span: 2.6, width: 1.34, recess: 0.22 }],
  ['0141430', { anchor: -8939.34, count: 4, edge: 2, outline: 'plain', style: 'olive', trim: 0xf0e9db,
    paint: 0x8e896e, roof: 'hip', eave: 22.6, peak: 23.84, door: 5.72, garage: 1.91, cut: 2.76, reach: 10.14,
    enamel: 0xeee9e4, span: 2.51, width: 1.34, recess: 0.38 }],
  ['0143757', { anchor: -8940.07, count: 4, edge: 2, outline: 'plain', style: 'round', trim: 0xf8f1e9,
    paint: 0xb4c7b7, roof: 'gable', eave: 22.58, peak: 24.16, door: 5.91, garage: 1.78, cut: 3.3, reach: 10.31,
    enamel: 0xf0ebe0, span: 2.51, width: 1.34, recess: 0.59 }],
  ['0140627', { anchor: -8940.8, count: 4, edge: 2, outline: 'plain', style: 'sage', trim: 0xeee8dd,
    paint: 0xa4b29a, roof: 'gable', eave: 22.69, peak: 23.98, door: 5.88, garage: 1.91, cut: 2.96, reach: 10.27,
    enamel: 0xf1ebdf, span: 2.52, width: 1.34, recess: 0.47 }],
  ['0140444', { anchor: -8941.66, count: 4, edge: 2, outline: 'plain', style: 'field', trim: 0xe8e6df,
    paint: 0xa6a8b3, roof: 'hip', eave: 22.67, peak: 24.06, door: 5.67, garage: 1.85, cut: 2.62, reach: 10.15,
    enamel: 0xe0deda, span: 2.5, width: 1.34, recess: 0.35 }],
  ['0144615', { anchor: -8942.41, count: 6, edge: 2, end: 5, outline: 'plain', style: 'ivory', trim: 0x38363b,
    paint: 0xe7e2d8, roof: 'flat', eave: 22.58, peak: 23.19, door: 5.27, garage: 1.79, cut: 1.83, reach: 9.9,
    enamel: 0xeae7df, span: 2.51, width: 1.34, recess: 0.27 }],
  ['0056313', { anchor: -8931.84, count: 13, edge: 0, end: 4, outline: 'plain', style: 'plinth', trim: 0xf2eee6,
    paint: 0xd1c7b7, roof: 'hip', eave: 22.48, peak: 23.66, door: 5.22, garage: 1.61, cut: 1.71, reach: 10.02,
    enamel: 0xaa9a83, span: 2.46, width: 1.34, recess: 0.45 }],
  ['0135128', { anchor: -8944.12, count: 4, edge: 2, outline: 'plain', style: 'cedar', trim: 0xe8e3d7,
    paint: 0xa99575, roof: 'flat', eave: 22.49, peak: 23.18, door: 6.11, garage: 2.35, cut: 3.01, reach: 10.59,
    enamel: 0xd9c8ab, span: 2.53, width: 1.34, recess: 0.26 }],
  ['0144702', { anchor: -8944.85, count: 4, edge: 2, outline: 'plain', style: 'willow', trim: 0xefece3,
    paint: 0xe1d6ba, roof: 'gable', eave: 22.39, peak: 23.78, door: 5.72, garage: 1.84, cut: 2.87, reach: 10.27,
    enamel: 0xe6daba, span: 2.41, width: 1.34, recess: 0.6 }],
  ['0138112', { anchor: -8945.64, count: 7, edge: 2, end: 6, outline: 'plain', style: 'brick', trim: 0xf4eee9,
    paint: 0xd68793, roof: 'flat', eave: 22.29, peak: 23.05, door: 5.71, garage: 1.91, cut: 2.8, reach: 10.4,
    enamel: 0xece7e1, span: 2.52, width: 1.34, recess: 0.56 }],
  ['0142128', { anchor: -8946.42, count: 4, edge: 2, outline: 'plain', style: 'straw', trim: 0xeeece2,
    paint: 0xb7a588, roof: 'gable', eave: 22.27, peak: 23.66, door: 5.81, garage: 1.76, cut: 2.36, reach: 10.21,
    enamel: 0xb19776, span: 2.48, width: 1.34, recess: 0.36 }],
  ['0073864', { anchor: -8952.75, count: 8, edge: 2, end: 7, outline: 'plain', style: 'canopy', trim: 0xe0d5b4,
    paint: 0xe5dbbe, roof: 'flat', eave: 22.15, peak: 22.88, door: 5.84, garage: 1.91, cut: 3.28, reach: 10.51,
    enamel: 0xbdb493, span: 2.63, width: 1.34, recess: 0.62 }],
  ['0099562', { anchor: -8947.89, count: 6, edge: 4, outline: 'plain', style: 'celadon', trim: 0xf1ebe2,
    paint: 0xc8d0ba, roof: 'hip', eave: 22, peak: 23.1, door: 5.74, garage: 1.89, cut: 3.3, reach: 10.21,
    enamel: 0xdcd9c9, span: 2.48, width: 1.34, recess: 0.4 }],
  ['0042119', { anchor: -8938.01, count: 11, edge: 0, outline: 'plain', style: 'ribbon', trim: 0x3b3031,
    paint: 0xf3e8dc, roof: 'gable', eave: 21.86, peak: 23.49, door: 5.67, garage: 1.95, cut: 3.55, reach: 10.4,
    enamel: 0xc69b92, span: 2.51, width: 1.34, recess: 0.4 }],
  ['0065554', { anchor: -8949.6, count: 10, edge: 8, outline: 'plain', style: 'taupe', trim: 0x29272a,
    paint: 0x998d82, roof: 'flat', eave: 21.91, peak: 22.56, door: 5.76, garage: 1.79, cut: 2.38, reach: 10.58,
    enamel: 0x333032, span: 2.56, width: 1.34, recess: 0.36 }],
  ['0141923', { anchor: -8949.31, count: 4, edge: 2, outline: 'plain', style: 'blue', trim: 0xfaf9ee,
    paint: 0xb1bfc7, roof: 'gable', eave: 21.91, peak: 23.42, door: 5.92, garage: 1.86, cut: 3.61, reach: 9.25,
    enamel: 0xebebe8, span: 2.65, width: 1.34, recess: 0.44 }],
  ['0058537', { anchor: -8938.29, count: 6, edge: 0, outline: 'plain', style: 'butter', trim: 0x6b3130,
    paint: 0xecd69e, roof: 'hip', eave: 21.7, peak: 22.9, door: 5.66, garage: 1.84, cut: 2.6, reach: 8.37,
    enamel: 0x69212a, span: 2.49, width: 1.34, recess: 0.49 }],
  ['0142339', { anchor: -8938.4, count: 6, edge: 0, end: 3, outline: 'plain', style: 'ocean', trim: 0xf3f2ed,
    paint: 0x749edc, roof: 'flat', eave: 21.51, peak: 22.29, door: 5.44, garage: 1.67, cut: 1.64, reach: 8.03,
    enamel: 0xe3dfda, span: 2.48, width: 1.34, recess: 0.32 }],
  ['0142648', { anchor: -8939.82, count: 4, edge: 0, outline: 'plain', style: 'flax', trim: 0xeae6d9,
    paint: 0xafa991, roof: 'gable', eave: 21.34, peak: 22.81, door: 5.88, garage: 1.86, cut: 2.93, reach: 8.43,
    enamel: 0xe7e4dc, span: 2.45, width: 1.34, recess: 0.39 }],
  ['0138492', { anchor: -8951.43, count: 4, edge: 2, outline: 'plain', style: 'pearl', trim: 0x312f31,
    paint: 0xf3f1e7, roof: 'hip', eave: 21.25, peak: 22.31, door: 1.84, garage: 6.04, cut: 6.43, reach: 8.38,
    enamel: 0xe8e5d9, span: 2.53, width: 1.34, recess: 0.49 }],
  ['0144098', { anchor: -8922.46, count: 4, edge: 0, outline: 'plain', style: 'oat', trim: 0x5e5a58,
    paint: 0xd3bda5, roof: 'flat', eave: 21.68, peak: 22.31, door: 5.62, garage: 1.75, cut: 2.84, reach: 8.26,
    enamel: 0xdbbf9b, span: 2.49, width: 1.34, recess: 0.49 }],
])

// The lower courses stop at both jambs, even on houses where the gate
// is well behind the street wall. Keep the stone pattern fixed per home.
function veneer(w: Wall, h: Home, base: number, height: number) {
  const stone = h.style === 'field', stacked = h.style === 'cedar'
  const step = stone ? 0.34 : stacked ? 0.16 : 0.127
  const colors = stone ? [0x796d62, 0xd3c6b0, 0x948371, 0xebd9ca, 0xaa9a89] :
    stacked ? [0xab8566, 0xc7a78a, 0x927357, 0xdabda4, 0xbda184] :
      [0x9a6352, 0xa6786c, 0xc28578, 0xbb8266, 0x974f42]
  const { door, garage, width, span } = h
  const left = garage - span / 2 - 0.02, right = garage + span / 2 + 0.02
  for (let j = 0; j * step < height; j++) {
    const y = base + j * step
    const sections = j * step > 2.29 ? [[0, door - width / 2 - 0.08], [door + width / 2 + 0.08, w.len]] :
      [[0, left], [right, door - width / 2 - 0.08], [door + width / 2 + 0.08, w.len]]
    for (const [a, end] of sections) {
      for (let x = a, i = 0; x < end - 0.014; i++) {
        const idx = (j * 4 + i * 2 + (i * j) % 7) % 5
        const len = Math.min(end - x, (stacked ? 0.66 : 0.31) + (j * 7 + i * 3) % 5 * 0.047)
        if (stone) {
          const u = x + len / 2, v = y + step * 0.5
          for (let k = 0; k < 6; k++) {
            const at = (n: number) => w.pt(u + len * 0.55 * Math.cos(n * Math.PI / 3),
              v + step * 0.61 * Math.sin(n * Math.PI / 3), 0.031)
            w.b.triangle('flat', colors[idx], w.pt(u, v, 0.043), at(k), at(k + 1))
          }
        } else w.face('flat', colors[idx], x, y, len - 0.013, step - 0.014, 0.029)
        x += len
      }
    }
  }
}

function cap(r: Wall, h: Home) {
  const { eave, peak, style, paint } = h
  const mid = r.len / 2
  if (style === 'milk' || style === 'willow') {
    r.ledge(iron, mid, eave + 0.46, 0.28, 0.42, 0.043, 0.093)
    for (let j = 0; j < 4; j++) r.ledge(paint, mid, eave + 0.32 + j * 0.097, 0.3, 0.04, 0.06, 0.143)
    return
  }
  const steps = style === 'sage' || style === 'blue' || style === 'flax'
  const rim = style === 'ribbon' ? 0xdcaea2 : style === 'flax' ? paint : ivory
  if (steps) {
    r.ledge(paint, mid, peak - 0.06, 0.77, 0.65, 0.22, 0)
    r.ledge(rim, mid, peak + 0.27, 0.89, 0.091, 0.27, 0.058)
    for (const u of [0.28, r.len - 0.28]) {
      r.ledge(paint, u, eave + 0.19, 0.55, 0.43, 0.16, 0.041)
      r.ledge(rim, u, eave + 0.44, 0.63, 0.087, 0.24, 0.081)
    }
    if (style !== 'flax') for (let j = 0; j < 5; j++)
      r.ledge(iron, mid, peak - 0.38 - 0.074 * j, 0.19, 0.036, 0.05, 0.139)
  }
  if (style === 'round') {
    r.b.triangle('flat', ivory, r.pt(0, eave, 0.069), r.pt(r.len, eave, 0.069), r.pt(mid, peak, 0.069))
    roundel(r, mid, eave + 0.65, 0.225, 16, 0.111)
    for (const d of [-1, 0, 1]) r.ledge(paint, mid, eave + 0.65 + 0.103 * d, 0.38, 0.061, 0.05, 0.15)
  }
  if (style === 'mint' || style === 'ribbon') gableSweeps(r, eave, rim)
  if (style === 'ocean') {
    for (const u of [0.19, r.len - 0.19]) r.ledge(paint, u, peak - 1.48, 0.41, 3.83, 0.26, 0.063)
    for (const d of [0, -0.17]) for (const u of [0.23, r.len - 0.23])
      r.b.rod(ivory, r.pt(u, peak + d, 0.211), r.pt(mid, peak + 0.48 + d, 0.211), 0.096)
    r.b.triangle('flat', paint, r.pt(0, peak, 0), r.pt(r.len, peak, 0), r.pt(mid, peak + 0.48, 0))
  }
  if (h.roof !== 'gable') return
  for (const u of [0, r.len]) r.b.rod(rim, r.pt(u, eave, 0.142), r.pt(mid, peak, 0.142), 0.099)
  if (!steps) r.ledge(rim, mid, eave, r.len, 0.112, 0.19, 0.084)
}

export const pacheco44WestSite = (id: string) => homes.has(id)

export function pacheco44West(b: Batch, lot: Building, near: boolean) {
  const site = homes.get(lot.id)
  if (!site || site.count !== lot.p.length || site.anchor !== lot.p[0][0]) return
  const parts: Part[] = []
  const h = { ...site, reach: site.reach - 2.31 }
  const { style, trim, paint, eave, peak, door, garage, reach } = h
  const milk = style === 'milk', salmon = style === 'salmon', mint = style === 'mint', lawn = style === 'lawn'
  const olive = style === 'olive', round = style === 'round', sage = style === 'sage', field = style === 'field'
  const white = style === 'ivory', plinth = style === 'plinth', cedar = style === 'cedar', willow = style === 'willow'
  const brick = style === 'brick', straw = style === 'straw', canopy = style === 'canopy', celadon = style === 'celadon'
  const ribbon = style === 'ribbon', taupe = style === 'taupe', blue = style === 'blue', butter = style === 'butter'
  const ocean = style === 'ocean', flax = style === 'flax', pearl = style === 'pearl', oat = style === 'oat'
  const tile = olive || mint || flax ? 0x713e34 : field || salmon || straw ? 0x825d43 : butter || celadon ? 0x393a41 : 0x696760
  const flat = lawn || pearl || oat || cedar || taupe
  const accent = butter ? 0xe9dfc8 : round ? 0xbccebf : paint
  const { w, l, r } = pairedRooms(b, lot, parts,
    { ...h, peak: pearl ? peak - 0.23 : peak, project: flat ? undefined : 'right', gambrel: milk || willow }, tile, accent, plinth || ribbon || round ? 'hip' : 'slope')
  const mid = l.len / 2, y = eave - 2.91, base = b.at(...point(w, garage, 0))
  if (oat || pearl) {
    const side = new Wall(b, ...lot.p[1], ...lot.p[2])
    if (pearl) {
      returnHip(side, parts, eave, tile)
      roomRoof(panel(w, -0.06, w.len / 2 + 0.18, 0.29), parts, h, 'slope', tile, peak, 3.05)
    }
    if (near) {
      const start = pearl ? side.len - 1.14 : 1.15
      windowPane(side, start, y + 0.41, 1.97, 1.91, 2, 0.068, trim)
      windowPane(side, start, base + 0.56, 1.5, 1.69, 3, 0.064, trim)
      for (const x of [5.79, pearl ? 1.76 : 9.15]) {
        windowPane(side, x, y + 0.71, 1.29, 1.46, 2, 0.075, trim)
        windowPane(side, x, base + 0.76, 1.19, 1.18, 2, 0.075, trim)
      }
      if (pearl) side.ledge(0xbcc6cb, side.len / 2, y - 0.012, side.len, 0.18, 0.092, 0.037)
      else for (let j = 1; j < 15; j++)
        side.ledge(0x9d907c, side.len / 2, y + j * 0.19, side.len, 0.037, 0.061, 0.021)
    }
  }
  if (cedar) for (const x of [0.39, r.len - 0.39])
    block(r, parts, x, 0.77, 0.14, 0.34, y, peak + 0.45, paint)
  if (butter) block(w, parts, 3.68, 1.33, 0.78, 0.81, base - 0.24, base + 0.39, 0xa55c4d)
  if (near) {
    cap(r, h)
    const wide = ocean || brick || milk || ribbon || salmon || mint || sage || blue || butter || field || pearl || cedar
    const low = y + (wide ? 0.31 : 0.56), sill = y + (plinth || pearl || ocean || brick || canopy ? 0.41 : 0.74)
    const span = oat || sage || flax || blue || taupe ? 2.58 : 2.32
    const width = oat || pearl || plinth || brick || lawn || ribbon ? 2.09 : 1.98
    windowPane(l, mid, sill, width, y + 2.34 - sill, mint || cedar || salmon || ribbon || ocean || straw ? 3 : 2, 0.076, trim)
    windowPane(r, mid, low, span, y + 2.37 - low, butter || round || mint || field || sage || flax || ribbon || brick ? 3 : 2, 0.079, trim)
    if (salmon || mint || lawn || olive || round || sage || field || cedar || celadon || ocean || butter || pearl)
      r.ledge(salmon || butter ? ivory : trim, mid, low + 0.48, span, 0.062, 0.053, 0.167)
    if (pearl || olive || field || celadon || mint || ribbon) l.ledge(trim, mid, sill + 0.48, width, 0.056, 0.045, 0.17)
    if (pearl || olive || blue || white || round || butter || field || oat || ocean || ribbon || taupe)
      for (const f of [l, r]) for (const sign of [-1, 1]) {
        const lo = f === l ? sill : low
        f.ledge(trim, mid + sign * (f === l ? width : span) * 0.316, (lo + y + 2.34) / 2,
          0.049, y + 2.34 - lo, 0.056, 0.167)
      }
    if (cedar || brick || ribbon || taupe) for (const f of [l, r]) {
      const lo = f === l ? sill : low, size = f === l ? width : span
      for (let j = -2; j <= 2; j++) {
        f.ledge(trim, mid, lo + (y + 2.35 - lo) * (j + 3) / 6, size, 0.025, 0.034, 0.163)
        f.ledge(trim, mid + size * j / 6, (lo + y + 2.35) / 2, 0.023, y + 2.35 - lo, 0.036, 0.162)
      }
    }
    if (milk || salmon || butter || cedar || oat) {
      const color = milk || butter ? 0xb6a799 : cedar ? 0x806549 : salmon ? 0xb17465 : 0xaf9e84
      for (const f of [l, r]) for (let j = 1; j < 15; j++) {
        f.ledge(color, mid, y + 0.194 * j, f.len, 0.039, 0.052, 0.028)
        if (butter) f.ledge(0xe9dfc8, mid, y + 0.194 * j, f.len, 0.15, 0.039, 0.021)
      }
    }
    if (straw) for (const f of [l, r]) for (let i = 1; i < 15; i++)
      f.ledge(0x978971, i * f.len / 15, y + 1.46, 0.033, 2.87, 0.056, 0.012)
    if (plinth || canopy || brick || ocean) balcony(l, 2.57, y + 0.18, brick ? 0x734042 : trim, brick)
    if (sage || blue || field) quoins(r, y, blue ? ivory : paint)
    if (cedar) tileEdge(panel(r, 0.68, r.len - 0.68, 0.04), peak - 0.07)
    if (plinth || field || cedar || brick || straw) veneer(w, h, base - 0.05, plinth ? 1.03 : 2.81)
    if (lawn) {
      r.ledge(paint, mid, peak + 0.07, r.len, 0.31, 0.19, 0.014)
      w.ledge(0x87998c, w.len / 2, eave + 0.32, w.len, 0.081, 0.19, 0.083)
    }
    if (pearl) {
      roundel(w, mid * 1.75, y + 1.71, 0.29, 16, 0.103)
      w.ledge(0xbcc6cb, w.len / 2, y - 0.012, w.len, 0.18, 0.092, 0.037)
      w.ledge(0xbcc6cb, mid * 1.75, y + 1.71, 0.59, 0.038, 0.04, 0.137)
    }
    if (!flat && !brick && !straw) for (const x of [0.48, r.len - 0.48])
      r.ledge(paint, x, y - 0.143, 0.38, 0.29, 0.48, -0.17)
    if (blue || round || ribbon || pearl) for (const sign of [-1, 1]) {
      for (let j = 0; j < 5; j++)
        w.ledge(pearl ? 0xbcc6cb : ribbon ? 0xdcb3ad : ivory, door + sign * 0.91, base + 0.24 + j * 0.48, 0.33, 0.45, 0.076, 0.04)
    }
    if (ribbon) for (let j = 0; j < 3; j++) l.ledge(0xd9a59c, mid + (j - 1) * 0.77, y + 0.32, 0.69, 0.49, 0.094, 0.039)
    if (butter || celadon) l.ledge(butter ? trim : ivory, mid, sill - 0.13, width + 0.26, 0.107, 0.41, 0.168)
    if (cedar) {
      const inner = panel(w, 0, w.len, -h.recess)
      sideDoor(inner, door, 1.32, 0x753627, reach + h.recess)
      inner.ledge(0x743828, door, base + 1.32, 1.16, 1.51, 0.052, 0.219)
      windowPane(inner, door, base + 0.68, 0.64, 1.28, 1, 0.26, 0x673325)
      for (const s of [-1, 1]) inner.ledge(0x723b2c, door + s * 0.59, base + 1.13, 0.11, 2.27, 0.11, 0.152)
    } else {
      pairEntry(w, h, salmon || field || white || plinth || ribbon || ocean || oat || lawn ? 'cross' :
        taupe || brick ? 'bars' : 'round', salmon ? 0x94a9a8 : butter ? 0xaa5647 : 0xb6ad9f)
    }
    const infill = salmon || butter || mint || round || field ? paint : brick ? 0x9b9894 :
      blue ? 0xb3b8b7 : cedar ? 0xb2a284 : h.enamel
    const lights = salmon || mint || round || white || plinth || brick || straw || celadon || butter ? 2 :
      lawn || blue || ribbon ? 3 : 0
    if (lawn) {
      paneled(w, garage, h.span, base, h.enamel, infill, 3)
      windowPane(w, garage, base + 1.38, h.span - 0.19, 0.45, 3, 0.134, h.enamel)
      // Two concrete ribbons through grass, with a separate straight walk to the gate.
      for (const d of [-1.31, -0.71, 0, 0.71, 1.31]) {
        const track = Math.abs(d) === 0.71
        driveway(w, garage + d, h.cut + d, reach, track ? 0xaca897 : 0x536b37, track ? 0.62 : d ? 0.58 : 0.8)
      }
      driveway(w, 6.95, 6.95, reach, 0x536b37, 1.04)
    } else pairDrive(w, h, infill, lights, butter ? 0xaa5647 : 0xb7afa2, ribbon || blue ? 3 : 2)
    if (olive || oat) fanlights(w, h, base, 2)
    if (butter) {
      // The red apron spans the entire lot, including the strip behind the planter.
      const margin = h.span / 2 + 0.135
      const fill = (a: number, d: number, left: number, right: number) => {
        const pt = (u: number, v: number) => w.pt(u, b.at(...point(w, u, v)) + 0.068, v)
        for (let j = 0; j < 6; j++) {
          const next = (j + 1) / 6, t = j / 6
          const edge = (v: number, x: number, end: number) => pt(x + v * (end - x), v * reach)
          b.quad('flat', 0xaa5647, edge(t, a, left), edge(next, a, left), edge(next, d, right), edge(t, d, right))
        }
      }
      fill(0, garage - margin, 0, h.cut - margin)
      fill(garage + margin, door - h.width / 2, h.cut + margin, door - h.width / 2)
      driveway(w, (door + h.width / 2 + w.len) / 2, (door + h.width / 2 + w.len) / 2, reach, 0xaa5647, w.len - door - h.width / 2)
    }
    if (lawn || olive || round || white || sage || straw || ocean || blue) {
      const color = lawn || straw ? 0x536b37 : olive ? 0xa45748 : ocean || blue ? 0x715848 : 0x958878
      const a = garage + (lawn ? 1.6 : h.span / 2 + 0.14)
      const width = door - h.width / 2 - a - 0.09
      if (width > 0.1) {
        const shift = Math.max(0, h.cut - garage) / 2
        driveway(w, a + width / 2, a + width / 2 + shift, reach, color, width - shift * 2)
      }
    }
    if (butter) {
      for (const offset of [-0.73, 0, 0.73])
        l.ledge(trim, mid + offset, sill - 0.29, 0.085, 0.25, 0.31, 0.14)
      // Keep the low beds between the garage and gate openings.
      for (const [start, end] of [[3.41, 4.84], [6.49, w.len - 0.08]]) {
        const count = Math.ceil((end - start) / 0.29)
        const step = (end - start) / count
        for (let j = 0; j < count; j++) {
          const x = start + (j + 0.5) * step
          const ground = b.at(...point(w, x, 0.48))
          w.ledge(j % 2 ? 0x9f5442 : 0xaf6253, x, ground + 0.13, step - 0.009, 0.24, 0.5, 0.48)
          b.solid('crown', j % 2 ? 0x536137 : 0x3c4b2e, ...w.pt(x, ground + 0.31, 0.45),
            step + 0.08, j % 2 ? 0.32 : 0.21, 0.39)
        }
      }
    }
    if (plinth || sage || celadon || oat || lawn || field || flax || canopy || blue || pearl) {
      const centers = pearl ? [0.54] : lawn ? [6.38] : blue ? [4.11] : [3.83, w.len - 0.43]
      for (const x of centers) shrub(w, x, 1.19, sage || lawn || celadon ? 1.68 : 0.88)
    }
    if (ocean) {
      for (const sign of [-1, 1]) {
        b.rod(0x60493c, w.pt(3.52 + sign * 0.32, base - 0.22, 3.61), w.pt(3.14 + sign * 0.67, base + 2.37, 3.65), 0.149)
        for (let j = 0; j < 5; j++) {
          const t = j * Math.PI * 0.4
          b.solid('crown', j % 2 ? 0x344728 : 0x3c4c2c, ...w.pt(3.12 + sign * 0.72 + 0.51 * Math.cos(t),
            base + 2.16 + 0.14 * j, 3.59 + 0.48 * Math.sin(t)), 1.43, 1.14, 1.22)
        }
      }
    }
  }
  lot.top = Math.max(...parts.map(p => p.top))
  return recordProfile(lot, parts)
}
