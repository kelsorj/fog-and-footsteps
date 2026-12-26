import type { MeshLambertMaterial } from 'three'
import { type Batch, type Building, Wall } from './geometry'
import { type Part, palm, point, shell, volume } from './houseDetails'
import { recordProfile } from './surveyLevels'
import { artwork } from './waterfrontGeometry'

const basalt = 0x35373a, brick = 0xaa604b, cream = 0xe5dece, silver = 0xadb4b2

export function glazing(w: Wall, mid: number, y: number, width: number, h: number, near: boolean, depth = 0.08, dark = false) {
  const left = mid - width / 2
  w.face('flat', dark ? 0x334045 : 0x627d89, left, y, width, h, depth)
  if (!near) return
  w.face('flat', dark ? 0x445054 : 0x8fa7ad, left, y + h * 0.63, width, h * 0.37, depth + 0.01)
  for (const f of [0,0.27,0.72,1]) w.face('flat', silver, left + f * width - 0.035, y, 0.07, h, depth + 0.023)
  for (const f of [0,0.63,1]) w.face('flat', silver, left, y + f * h, width, 0.064, depth + 0.026)
}

export function masonry(w: Wall, base: number, roof: number) {
  w.face('brick', [1.9,1.31,1.08], 0, base, w.len, roof - base, 0.019, [0,0,w.len / 1.03,(roof - base) / 1.03])
}

// 188 King has five broad bays, with a garage and a recessed lobby at the east end.
export function king188(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[]) {
  const p = lot.p
  if (lot.id !== '0002549' || p.length !== 8 || p[0][0] !== 1273.72 || p[0][1] !== 1735.86) return
  const parts: Part[] = []
  const w = new Wall(b, ...p[0], ...p[1])
  const step = w.len / 5
  const start = 4 * step + 0.8, end = w.len - 0.82
  const ground = [p[0], point(w, start, 0), point(w, start, -2.18), point(w, end, -2.18), point(w, end, 0), ...p.slice(1)]
  shell(b, parts, ground, 4.02, 8.35, brick)
  shell(b, parts, p, 8.35, 37.03, brick)
  if (near) {
    masonry(w, 8.36, 37.01)
    for (let j = 0; j < 5; j++) masonry(new Wall(b, ...ground[j], ...ground[j + 1]), 4.03, 8.34)
  }
  b.quad('flat', basalt, w.pt(start, 8.34), w.pt(end, 8.34), w.pt(end, 8.34,-2.18), w.pt(start, 8.34,-2.18))
  for (let i = 0; i < 5; i++) {
    const x = (i + 0.5) * step
    const y = b.at(...point(w, x, 0.41)) + 0.12
    const width = step - 1.62
    glazing(w, x, 8.63, width, 3.93, near)
    if (i === 0 || i === 3) {
      w.face('flat', i ? 0x808483 : 0xb7b6af, x - width / 2, y - 0.33, width, 8.47 - y, 0.061)
      if (near && !i) {
        w.face('flat', 0xd1cebf, x - 0.58, y - 0.12, 1.18, 2.39, 0.115)
        w.face('flat', 0x73726c, x + 0.39, y + 0.92, 0.074, 0.21, 0.13)
      }
      if (near && i) for (let k = 0; k < 9; k++) w.face('flat', 0x717571, x - width / 2, y + k * 0.31, width, 0.024, 0.08)
    } else {
      glazing(w, x, y - 0.14, width - 0.12, 8.43 - y, near, i === 4 ? -2.1 : 0.08, i === 4)
    }
    if (i) w.ledge(silver, x, 8.48, width + 0.41, 0.17, 1.69, 0.79)
    for (let k = 0; k < 6; k++) {
      const bottom = 13.69 + k * 3.88
      glazing(w, x, bottom, width, 2.98, near)
      if (near) {
        for (const side of [-1,1]) w.ledge(cream, x + side * (width / 2 + 0.14), bottom + 1.49, 0.27, 3.43, 0.44, 0.21)
        w.face('flat', 0x59707d, x - width / 2, bottom, width, 0.93, 0.28)
        w.ledge(silver, x, bottom + 0.99, width, 0.06, 0.072, 0.32)
      }
      for (const y0 of [bottom - 0.12, bottom + 3.11]) w.ledge(cream, x, y0, width + 0.48, 0.24, 0.49, 0.21)
    }
  }
  if (near) {
    const key = artwork(b, 'king-188', 512, 256, g => {
      g.fillStyle = '#8b4030'
      g.fillRect(0, 128, 512, 128)
      g.fillStyle = '#e4c594'
      g.textAlign = 'center'
      g.font = 'italic 49px Georgia'
      g.fillText('For Lease', 128, 204)
      g.fillText('Retail Space', 384, 204, 244)
      g.fillStyle = '#393934'
      g.font = 'bold 105px Arial'
      g.fillText('188', 256, 103)
    })
    owned.push(b.materials[key] as MeshLambertMaterial)
    for (const j of [1,2]) w.face(key, 0xffffff, (j + 0.5) * step - 1.58, 5.39, 3.16, 2.39, 0.14, [(j - 1) / 2,0,j / 2,0.5])
    w.face(key, 0xffffff, 4.5 * step - 1.42, 8.55, 2.84, 0.71, 1.61, [0,0.5,1,1])
    const back = new Wall(b, ...p[5], ...p[6])
    const mural = artwork(b, 'third-mural', 512, 256, g => {
      g.fillStyle = '#85b8cd'
      g.fillRect(0, 0, 512, 256)
      g.textAlign = 'center'
      g.fillStyle = '#1b3046'
      g.font = '58px Arial'
      g.fillText('COME,', 256, 90)
      g.fillText('TAKE A SEAT', 256, 165)
    })
    owned.push(b.materials[mural] as MeshLambertMaterial)
    back.face(mural, 0xffffff, 0.56, 15.1, back.len - 1.11, 7.74, 0.16)
  }
  for (const j of [1,2]) {
    const side = new Wall(b, ...p[j], ...p[j + 1])
    const count = j === 5 ? 3 : 7
    for (let k = 0; k < 6; k++) for (let col = 0; col < count; col++)
      glazing(side, (col + 0.5) * side.len / count, 13.82 + k * 3.88, 2.83, 2.57, false)
  }
  for (const [x,z,a,c,h] of [[14,-21,12,11,40.73],[4,-17,4,8,39.65]])
    shell(b, parts, volume(w, x, z, a, c, 0, 0).p, 37.03, h, 0xa19f9a)
  return recordProfile(lot, parts)
}

// The previous King Street photograph cut off the first letters of the
// shop name and projected a traffic light onto the display window.
export function thirdKingSignal(at: (x: number, z: number) => number) {
  const length = Math.hypot(9.16, 6.42)
  const dx = 9.16 / length, dz = -6.42 / length
  const x = 1264.56 + dx * 2.93 - dz * 3.9
  const z = 1742.28 + dz * 2.93 + dx * 3.9
  return { x: x + dx * 0.27 - dz * 0.41, z: z + dz * 0.27 + dx * 0.41,
    y: at(x, z) + 4.73, angle: Math.atan2(-dx, -dz) }
}

export function baseballCorner(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[],
  sidePhoto: (key: string, source: string) => boolean) {
  const p = lot.p
  if (lot.id !== '0007874' || p.length !== 10 || p[9][0] !== 1264.56 || p[9][1] !== 1742.28) return
  const parts: Part[] = []
  const king = new Wall(b, ...p[9], ...p[0])
  const third = new Wall(b, ...p[8], ...p[9])
  shell(b, parts, p, 4.19, 12.62, basalt)
  for (const w of [king,third]) {
    const side = w === third
    const start = side ? w.len - 14 : 0
    const span = w.len - start
    w.face('flat', 0xc49a79, start, 9.18, span, 3.39, 0.052)
    w.ledge(basalt, w.len / 2, 12.63, w.len, 0.17, 0.29, 0.12)
    if (near) {
      for (let x = start + 0.2; x < w.len; x += 0.21)
        w.face('flat', 0xb68967, x, 9.22, 0.019, 3.28, 0.072)
    }
    for (const [u,width] of (side ? [[2.7,4.66],[7.48,4.28],[11.72,3.42]] : [[1.26,1.82],[4.01,3.08],[6.89,0.91]])) {
      const x = start + u, y = b.at(...point(w, x, 0.43)) + 0.1
      glazing(w, x, y - 0.14, width, 9.06 - y, near, 0.09, true)
      if (near) w.ledge(0x262833, x, 8.98, width + 0.17, 0.18, 0.36, 0.17)
    }
  }
  const key = '0007874-8'
  const stop = third.len - 14
  if (near && sidePhoto(key,'713704638367978')) {
    third.face(key, [1.74,1.69,1.61], 0, 4.58, stop, 8.04, 0.04, [0,0,stop / third.len,1])
  } else {
    for (let j = 0; j < 6; j++) glazing(third, (j + 0.5) * stop / 6, 5.3, 3.74, 3.63, false)
  }
  king.face('flat', 0x454547, 9.11, 5, 1.39, 2.92, 0.08)
  if (near) {
    const sign = artwork(b, 'baseballism', 512, 128, g => {
      g.fillStyle = '#594035'
      g.fillRect(0, 0, 512, 128)
      g.fillStyle = '#dac8b1'
      g.textAlign = 'center'
      g.font = 'bold 102px Georgia'
      g.fillText('BASEBALLISM', 256, 101, 504)
    })
    owned.push(b.materials[sign] as MeshLambertMaterial)
    king.face(sign, 0xffffff, 0.84, 9.97, 5.18, 1.77, 0.17)
    third.face(sign, 0xffffff, stop + 2.16, 10.48, 4.24, 1.13, 0.17)
    for (const y of [9.93,11.78]) king.ledge(0x715443, 3.43, y, 5.38, 0.083, 0.29, 0.15)
    for (const x of [0.25,5.92,10.91]) king.ledge(0x232527, x, 8.46, 0.11, 0.36, 0.19, 0.17)
    king.ledge(0xbfa889, 4.02, 5.64, 2.71, 0.33, 0.09, 0.16)
    const pole = king.pt(2.93, 0, 3.9)
    const floor = b.at(pole[0], pole[2]) + 0.12
    b.post(0x546365, pole[0], floor, pole[2], 5.65, 0.145)
    king.ledge(0x252928, 3.2, floor + 4.61, 0.42, 1.42, 0.42, 3.91)
    king.ledge(0x292d2e, 2.61, floor + 2.61, 0.46, 0.52, 0.39, 3.91)
    for (const y of [4.17,4.61,5.05]) b.rod(0x131617, king.pt(3.2, floor + y, 4.11), king.pt(3.2, floor + y, 4.29), 0.285)
    for (const [x,h,r,color] of [[4.72,1.04,0.62,0x353936],[6.51,0.84,0.24,0xe3e0d6]]) {
      const q = king.pt(x, 0, 3.68)
      b.post(color, q[0], b.at(q[0], q[2]) + 0.11, q[2], h, r)
    }
  }
  return recordProfile(lot, parts)
}

// Third has a 19.48 m carriageway north of King and 14 m to the south.
// Use a short dashed crossing between the two different curb offsets.
export function paintThirdKing(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(1264.63, 1764.62)
  g.rotate(Math.atan2(-66.44, 92.13))
  g.fillStyle = '#518a63'
  g.fillRect(7.25, -104, 1.98, 86)
  g.fillStyle = '#eeeae1'
  for (const x of [7.11,9.23]) g.fillRect(x, -104, 0.14, 86)
  for (let s = -13; s < 18; s += 4) {
    const u = 7.28 - (s + 13) * 0.077
    g.fillStyle = '#538f67'
    g.fillRect(u, s, 1.94, 2)
    g.fillStyle = '#eeeae1'
    for (const x of [u - 0.18, u + 1.94]) g.fillRect(x, s, 0.18, 2)
  }
  g.restore()
}

export function kingArcade(b: Batch, lot: Building, near: boolean, owned: MeshLambertMaterial[],
  relief: (key: string, source: string) => boolean) {
  const p = lot.p
  if (lot.id !== '0003007' || p.length !== 16 || p[12][0] !== 1303.43 || p[12][1] !== 1714.25) return
  const parts: Part[] = []
  const w = new Wall(b, ...p[12], ...p[13])
  shell(b, parts, [...p.slice(0,12), ...p.slice(14)], 4.02, 8.97, brick)
  shell(b, parts, p, 8.97, 37.12, brick)
  b.quad('flat', 0x81776c, w.pt(0,8.95), w.pt(w.len,8.95), w.pt(w.len,8.95,-3.36), w.pt(0,8.95,-3.36))
  const pitch = (w.len - 1.6) / 4
  if (near) masonry(w, 8.98, 37.08)
  for (let i = 0; i < 5; i++) {
    const x = 0.8 + pitch * i
    const floor = b.at(...point(w,x,0.45)) + 0.11
    const pier = volume(w,x,-0.81,1.58,1.62,4,8.97)
    shell(b,parts,pier.p,4.02,8.97,brick)
    if (near) {
      masonry(new Wall(b, ...pier.p[1], ...pier.p[2]), 4.03, 8.94)
      w.ledge(cream, x, floor + 0.34, 1.68, 1.03, 1.75, -0.81)
      w.ledge(0x889092, x, floor + 2.17, 0.21, 0.49, 0.16, 0.08)
    }
    if (i === 4) continue
    const mid = x + pitch / 2
    glazing(w,mid,floor - 0.15,pitch - 1.69,9.01 - floor,near,-3.02,true)
    glazing(w,mid,9.38,pitch - 1.76,2.52,near)
    for (let k = 0; k < 6; k++) {
      const y = 13.83 + k * 3.69
      glazing(w, mid, y, pitch - 2.17, 2.95, near)
      if (i % 2 === 0) {
        w.ledge(silver, mid, y - 0.22, pitch - 1.91, 0.47, 0.61, 0.29)
        if (near) for (const dx of [-2.33,0,2.33]) w.ledge(silver, mid + dx, y + 1.62, 0.21, 3.7, 0.56, 0.26)
      }
    }
    if (near) {
      for (const dx of [-1.94,1.94]) {
        w.ledge(cream, mid + dx, floor + 0.34, 0.88, 0.71, 0.74, -0.46)
        b.solid('crown', 0x3c5634, ...w.pt(mid + dx, floor + 1.12, -0.46), 0.87, 1.13, 0.81)
      }
      palm(w, mid - 1.43, 3.04, 10.6 + i % 2, 0.99)
    }
  }
  for (const j of [0,7,9,10,14,15]) {
    const side = new Wall(b, ...p[j], ...p[(j + 1) % p.length])
    const n = Math.max(1, Math.round(side.len / 4))
    for (let i = 0; i < n; i++) for (let k = 0; k < 8; k++)
      glazing(side, (i + 0.5) * side.len / n, 6 + k * 3.82, side.len / n - 0.84, 2.43, false)
  }
  w.ledge(cream, w.len / 2, 12.77, w.len, 1.52, 0.51, 0.24)
  w.ledge(basalt, w.len / 2, 8.89, 4.21, 0.19, 1.98, 0.86)
  if (near) {
    // Retain just the carved band. The original lower photograph includes
    // parked cars, a light pole and a blurred strip across the entrances.
    const band = '0003007-12'
    if (relief(band, '25073152618948531')) {
      // Use unobstructed medallions between the photographed poles.
      for (let k = 0; k < 5; k++) {
        const center = [0.048,0.285,0.494,0.731,0.896][k]
        w.face(band, [1.78,1.62,1.57], k * pitch, 11.91, 1.61, 1.77, 0.51,
          [center - 0.041,0.212,center + 0.041,0.279])
      }
    }
    const key = artwork(b,'king-bravado',512,96,g => {
      g.fillStyle = '#ece6da'
      g.fillRect(0,0,512,96)
      g.fillStyle = '#a33130'
      g.fillRect(0,0,245,96)
      g.textAlign = 'center'
      g.font = 'bold 29px Arial'
      g.fillText('ITALIAN COFFEE BAR',375,40,244)
      g.fillText('and LOUNGE',375,76)
      g.fillStyle = '#ffffff'
      g.font = 'bold 52px Arial'
      g.fillText('BRAVADO',122,68,228)
    })
    owned.push(b.materials[key] as MeshLambertMaterial)
    w.face(key,0xffffff,0.8 + 2.5 * pitch - 2.48,8.12,4.96,0.85,0.09)
  }
  shell(b, parts, volume(w, 19, -12, 7, 8, 0, 0).p, 37.12, 40.8, 0x93918d)
  return recordProfile(lot, parts)
}
