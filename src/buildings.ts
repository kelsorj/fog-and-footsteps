import { taylorNorth } from './taylorNorth'
import { parkHouse } from './huntingtonPark'
import { chapterHouse, cathedralWings } from './graceCampus'
import { nobHillSite } from './nobHillSites'
import { pineWest } from './pineWest'
import { huntington } from './huntington'
import { apartmentRoof, californiaFront, californiaRoof } from './californiaFronts'
import { taylorFronts } from './taylorFronts'
import { pineRow } from './pineRow'
import { hillFront, hillBuilding } from './nobHillFronts'
import { masonRow } from './masonRow'
import { residentialDoor } from './residentialEntry'
import { lookup } from './roofTones'
import { shopWall, storefront } from './shopfront'
import { floodMansion } from './floodMansion'
import { blockingRoofs } from './wallClearance'
import { projected, type Facades } from './facades'
import { panel, photoKey } from './photos'
import { Batch, Wall, choose, random, roof, white, type Building, type Point, type V } from './geometry'
import { cell, sign } from './materials'
import type { Walker } from './physics'

const limestone = 0xe5dac0,
  stucco = 0xe6e0cd,
  bronze = 0x3a3530,
  slate = 0x41464b
const plaster = [0xffefda, 0xffe4bf, 0xf0edea, 0xfcecd0, 0xdde3de, 0xd4b6a1, 0xfff7e5, 0xe1dacd]
function front(
  w: Wall, r: () => number, period: number, top: number, fairmont: boolean, brick: boolean,
  id: string, edge: number, clearance: Uint32Array, retail: boolean,
) {
  const n = Math.max(1, Math.round(w.len / period)),
    pitch = w.len / n
  if (w.len < 1.45) return
  const bx = w.x + (w.dx * w.len) / 2,
    bz = w.z + (w.dz * w.len) / 2
  const blocked = blockingRoofs(clearance, id, edge, n)
  // The original district shares the same parcel and street-facing wall
  // checks as streamed buildings. A missing match cannot create a shop.
  const shop = retail && !blocked && storefront(w, id, w.b.at(bx, bz), top)
  const prime = shop || (bx > -330 && bx < 60 && Math.abs(bz) < 105)
  const h = fairmont ? 4.25 : 3.22
  const floors = Math.ceil((top - w.b.at(bx, bz) + w.len * 0.15) / h)
  const trim = fairmont ? 0xfaefd5 : brick ? 0xd8c6a7 : 0xd8d3c7
  const width = Math.min(pitch * 0.62, 2.2)
  const offset = brick ? 24 : fairmont ? 0 : choose([0, 24, 48], r)
  const bays = !brick && !fairmont && r() < 0.31 && n > 3
  w.ledge(trim, w.len / 2, top - 0.32, w.len + 0.14, 0.28, 0.46)
  w.ledge(trim, w.len / 2, top + 0.18, w.len, 0.38, 0.21)
  w.ledge(slate, w.len / 2, top - 0.63, w.len, 0.095, 0.26)
  if (fairmont || brick) w.ledge(trim, w.len / 2, top - h, w.len, 0.2, 0.36)
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) * pitch
    const ground = w.b.at(w.x + u * w.dx, w.z + u * w.dz) + 0.15
    const limit = blocked?.[i] ?? -Infinity
    const bay = bays && i % 3 !== 0 && limit <= ground + 4
    const glassOut = bay ? 0.49 : 0.046
    if (bay && top > ground + 6)
      w.ledge(trim, u, (ground + 4 + top - 0.75) / 2, pitch * 0.91, top - ground - 4.75, 0.48, 0.22)
    if (prime && !shop && limit <= ground && ground + 3.48 < top) {
      w.ledge(brick ? 0xb8a998 : 0xcac3b4, u, ground + 1.52, pitch + 0.01, 4, 0.15)
      w.ledge(trim, u, ground + 3.48, pitch, 0.23, 0.34)
      const entry = n >= 2 && i === Math.floor(n / 2) && pitch > 1.8
      if (entry && !fairmont) {
        residentialDoor(w, u, ground, ground + 3.4, trim, id)
      } else {
        w.face('glass', white, u - width * 0.5, ground + 0.82, width, 2.03, 0.096, cell(Math.floor(r() * 24)))
        w.ledge(trim, u, ground + 0.78, width + 0.2, 0.11, 0.24, 0.095)
      }
    }
    for (let j = 0; j < floors; j++) {
      const bottom = top - (j + 1) * h + 0.5
      if (bottom < ground + (prime ? 3.48 : 0.4)) break
      const variant = offset + Math.floor(r() * (offset === 48 ? 16 : 24))
      if (bottom < limit) continue
      if (prime && fairmont) {
        panel(
          w,
          'fairmont',
          u - pitch / 2,
          bottom - 0.45,
          pitch,
          h,
          [1, 18, 33, 52],
          0.043,
          0xeee7da,
        )
        w.ledge(trim, u, bottom - 0.03, width + 0.16, 0.12, 0.19, 0.11)
        continue
      }
      w.face('glass', white, u - width / 2, bottom, width, h * 0.665, glassOut, cell(variant))
      if ((prime && j >= floors - 8) || fairmont) {
        w.ledge(trim, u, bottom - 0.055, width + 0.23, 0.11, 0.235, glassOut)
        if (brick || fairmont) w.ledge(trim, u, bottom + h * 0.675, width + 0.16, 0.15, 0.17, glassOut)
      }
    }
    if (fairmont) {
      w.ledge(limestone, u - pitch * 0.49, top - 16, 0.32, 23, 0.28, 0.04)
      w.ledge(limestone, u - pitch * 0.49, top - 4, 0.6, 0.4, 0.44, 0.12)
    }
  }
}

export function architecture(
  b: Batch, list: Building[], physics?: Walker, facades: Facades = {}, clearance = new Uint32Array(),
  shops = new Uint32Array(),
  roofColor: (item: Building, fallback: number) => number | V = (_, fallback) => fallback,
) {
  for (const item of list) {
    const { p, id, base } = item
    const r = random(Number(id))
    const fair = !!physics && id === '0000210'
    if (physics && (
      taylorNorth(b, physics, item) ||
      parkHouse(b, physics, item) || chapterHouse(b, physics, item) || nobHillSite(b, physics, item) ||
      taylorFronts(b, physics, item) || pineRow(b, physics, item) || pineWest(b, physics, item) ||
      masonRow(b, physics, item) || hillBuilding(b, physics, item)
    )) continue
    if (physics && id === '0001136' && p.length === 34 && p[0][0] === -180.38) {
      floodMansion(b, physics, item)
      continue
    }
    if (physics && id === '0000550' && p.length === 64 && p[0][0] === -375.62) {
      cathedral(b, physics, item)
      continue
    }
    const measured = physics && californiaRoof(item)
    const apartment = id === '0004653' && measured !== undefined
    const top = fair ? 125 : measured ?? item.top
    const club = id === '0004352'
    const brick = !fair && !apartment && (club || r() < 0.34)
    const color = fair
      ? 0xfff6dc
      : brick
        ? choose([0xffe8d6, 0xd5a494, 0xbd9691, 0xd9bcb3], r)
        : choose(plaster, r)
    const period = fair ? 3.38 : 2.7 + r() * 1.35
    const highrise = !physics && top - base > 35
    const style = id === '0000769' ? 0 : id === '0001729' ? 1 : Math.floor(r() * 3)
    const retail = physics && !fair ? lookup(shops, id) : 0
    if (physics) physics.wall(p, base - 6, top)
    roof(b, p, top, roofColor(item, choose([0xaaa8a6, 0xd3ccbf, 0xe2deda, 0x888c8f], r)), 'roof')
    for (let a = 0; a < p.length; a++) {
      const w = new Wall(b, ...p[a], ...p[(a + 1) % p.length])
      if (w.len < 0.015) continue
      const h = top - base + 4
      if (physics) {
        if (huntington(w, item, a, physics) || californiaFront(w, item, a, physics) || projected(w, item, a, facades) || hillFront(w, item, a, physics)) continue
        const scale = brick ? 3.3 : 6
        w.face(
          brick ? 'brick' : 'stucco',
          apartment ? 0xfbf4e8 : color,
          0,
          base - 4,
          w.len,
          h,
          0,
          [0, 0, w.len / scale, h / scale],
          0.51,
        )
        if (club) universityClub(w, top)
        else if (fair && w.x < -128 && w.dz > 0.99) portico(w, top)
        else if (apartment && a === 1) {
          apartments(w, top)
          apartmentRoof(w, item, physics, top)
        } else if (apartment && (a === 0 || a === 2)) {
          // California returns toward the garage and the hotel are solid party walls.
          w.ledge(stucco, w.len / 2, top, w.len, 0.42, 0.53)
        } else front(w, r, period, top, fair, brick, id, a, clearance, !!shopWall(retail, p.length, a))
      } else if (highrise) {
        const h = top - base + 4,
          cols = Math.max(1, Math.round(w.len / 2.2))
        w.face(
          'office' + style,
          white,
          0,
          base - 4,
          w.len,
          h,
          0,
          [0, 0, cols / 16, Math.round(h / 3.46) / 16],
          0.53,
        )
        if (top > 112 && w.len > 3.5) {
          w.ledge(0x807e77, w.len / 2, top, w.len, 1.36, 1.26)
          if (style === 0)
            for (let j = 0; j < cols; j += 2) w.ledge(0x605148, (j * w.len) / cols, top - h / 2, 0.43, h, 0.87)
        }
      } else {
        w.face(
          'distant',
          color,
          0,
          base - 4,
          w.len,
          h,
          0,
          [0, 0, Math.max(1, Math.round(w.len / 3.2)) / 8, Math.max(1, Math.round(h / 3.6)) / 8],
          0.54,
        )
      }
    }
    if (item.roof) {
      const [x, z, radius] = item.roof
      const size = Math.min(radius * 0.57, 7),
        height = Math.min(size * 0.48, 3)
      b.box(0xaba79b, x, top + height / 2, z, size, height, size * 0.83)
      b.box(slate, x, top + height, z, size + 0.22, 0.18, size * 0.83 + 0.22)
      if (physics && radius > 4) {
        // Alternate service layouts within the surveyed clear roof radius.
        const limit = Math.min(radius * 0.66, 15)
        const single = radius < 8 || r() < 0.44
        const side = r() < 0.5 ? -1 : 1
        for (const s of single ? [side] : [-1, 1]) {
          const span = limit * (0.5 + r() * 0.4)
          for (let v = -span + 1.25; v <= span - 1.15; v += 3.13) {
            if (r() < 0.21) continue
            const a = x + limit * s,
              d = z + v
            b.box(0x676963, a, top + 0.11, d, 2.18, 0.22, 2.49)
            b.solid('condenser', white, a, top + 0.68, d, 1.83, 1.04, 2.2, 0, 'condenser')
            const y = top + 0.025
            b.quad(
              'shadow', white, [a - 2, y, d + 2.3], [a + 2, y, d + 2.3],
              [a + 2, y, d - 2.3], [a - 2, y, d - 2.3],
            )
          }
          b.box(0xb4aba0, x + s * limit * 0.63, top + 0.22, z, limit * 0.68, 0.37, 0.46)
          b.box(0xb4aba0, x + s * limit, top + 0.19, z, 0.46, 0.37, span * 1.85)
        }
      }
    }
    if (!physics) continue
    if (fair) fairmont(b, physics)
    if (id === '0000551') tower(b, -100, 55, top, 159, 29, 31, 0xc19b7f)
    if (id === '0000776') tower(b, -36, -55, top, 156, 32, 33, 0xd5d0c4)
  }
}

function tower(b: Batch, x: number, z: number, base: number, top: number, w: number, d: number, c: number) {
  b.box(c, x, (top + base) / 2, z, w, top - base, d)
  const r = random(42)
  const p: Point[] = [
    [x - w / 2, z + d / 2],
    [x + w / 2, z + d / 2],
    [x + w / 2, z - d / 2],
    [x - w / 2, z - d / 2],
  ]
  for (let i = 0; i < 4; i++) {
    const wall = new Wall(b, ...p[i], ...p[(i + 1) % 4])
    const n = Math.floor(wall.len / 3)
    for (let y = top - 4; y > base; y -= 3.3) {
      wall.ledge(0xe2dcca, wall.len / 2, y - 0.24, wall.len, 0.32, 0.58)
      for (let j = 0; j < n; j++)
        wall.face(
          'glass',
          white,
          0.3 + (j * wall.len) / n,
          y,
          wall.len / n - 0.5,
          2.5,
          0.082,
          cell(24 + Math.floor(r() * 24)),
        )
    }
    for (let j = 0; j <= n; j++) wall.ledge(c, (j * wall.len) / n, (top + base) / 2, 0.37, top - base, 0.76)
  }
  b.box(c, x, top + 1, z, w * 0.54, 2, d * 0.6)
  b.post(slate, x, top + 2, z, 6, 0.16)
}
// Brick arches on the corner of Powell and California. Fit the strip to
// the surveyed walls and keep the lower bays level as the street descends.
function universityClub(w: Wall, top: number) {
  const bays = Math.max(1, Math.round(w.len / 8.7)),
    pitch = w.len / bays
  const stone = 0xb59873,
    brick = 0x744037
  w.ledge(brick, w.len / 2, top - 7, w.len, 14, 0.16)
  for (let i = 0; i < bays; i++) {
    const u = pitch * i
    panel(
      w,
      'club',
      u,
      top - 10.5,
      pitch,
      9.76,
      [
        [242, 172],
        [325, 175],
        [322, 95],
        [240, 80],
      ],
      0.12,
    )
    for (let j = 0; j < 3; j++) {
      const center = u + (pitch * (j + 0.5)) / 3
      const [x, , z] = w.pt(center, 0)
      const ground = w.b.at(x, z)
      const height = top - 10.5 - ground
      w.ledge(brick, center, ground + height / 2, pitch / 3 + 0.005, height + 0.9, 0.19)
      w.face('stucco', 0xb29980, center - pitch / 6, ground - 0.66, pitch / 3, 1.86, 0.16, [0, 0, 1, 0.5], 0.63)
      for (let k = 0; k < 3; k++)
        w.ledge(0x796152, center, ground + 0.1 + k * 0.36, pitch / 3, 0.022, 0.18, 0.08)
      panel(w, 'club', center - pitch / 6, ground + 1.2, pitch / 3, height - 1.26, [243, 135, 272, 172], 0.12)
      w.ledge(stone, center, ground + 1.2, pitch / 3, 0.16, 0.4)
      w.ledge(bronze, center, ground + 1.5 + height * 0.31, 0.052, height * 0.65, 0.1, 0.15)
      w.ledge(bronze, center, ground + height * 0.55, pitch * 0.53, 0.073, 0.1, 0.15)
      w.ledge(brick, center + pitch / 6, top - 5.6, 0.15, 9.8, 0.32)
    }
  }
  for (const dy of [0.2, 0.66, 10.57]) w.ledge(stone, w.len / 2, top - dy, w.len + 0.42, 0.22, 0.57)
  w.ledge(bronze, w.len / 2, top - 0.39, w.len + 0.5, 0.16, 0.68)
}

// Stonework, entry and window bays from 1055 California Street.
function apartments(w: Wall, top: number) {
  const y = 87.94, mid = w.len / 2, tone = 0xeee6d7
  // Three openings either side of the arch. Sample the clear window instead
  // of repeating the foreground tree, hedge and lamps on the building.
  const pitch = (mid - 1.91) / 3
  panel(w, 'california', 0, y, w.len, 4.6, [102, 103, 112, 183], 0.048, tone)
  for (const d of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const u = mid + d * (1.91 + (j + 0.5) * pitch)
      panel(w, 'california', u - 0.97, y, 1.94, 4.6, [231, 103, 256, 183], 0.061, tone)
    }
  }
  panel(w, 'california', mid - 1.91, y, 3.82, 4.6, [119, 103, 168, 183], 0.061, tone)
  w.ledge(stucco, mid, y + 0.095, 2.95, 0.12, 0.36, 0.15)
  w.ledge(0x292729, mid, y - 0.32, w.len, 0.84, 0.1, 0.025)
  w.ledge(stucco, mid, y + 4.6, w.len, 0.13, 0.32)
  const h = (top - y - 4.6) / 7
  for (let i = 0; i < 7; i++) {
    const bottom = y + 4.6 + h * i
    panel(w, 'california', 0, bottom, w.len, h, i ? [0, 0, 288, 42] : [0, 42, 288, 103], 0.048, tone)
    // The higher crop ends just above the windows. Cover the cut edge
    // with the lintel, leaving a short strip of wall below the next floor.
    if (i) for (const pixel of [44, 85, 144, 202, 244]) {
      const u = w.len * pixel / 288
      w.ledge(0xd0c6b7, u, bottom + h - 0.18, 1.95, 0.36, 0.125, 0.076)
      w.ledge(stucco, u, bottom + h - 0.41, 2.04, 0.113, 0.22, 0.086)
    }
    const span = i ? 3.24 : 6.22
    w.ledge(stucco, mid, bottom + 0.05, span, 0.17, 0.68, 0.27)
    w.ledge(bronze, mid, bottom + 0.94, span, 0.045, 0.04, 0.58)
    for (const d of [-1, 1]) {
      w.ledge(bronze, mid + d * span / 2, bottom + 0.94, 0.04, 0.045, 0.56, 0.32)
      w.ledge(bronze, mid + d * span / 2, bottom + 0.52, 0.045, 0.84, 0.045, 0.58)
    }
  }
  w.ledge(stucco, mid, top, w.len + 0.45, 0.48, 0.78)
}

function portico(w: Wall, top: number) {
  const y = 87.92
  // The photo ends at the top of the canopy, above the street entrance.
  const n = 5
  for (let i = 0; i < n; i++)
    w.face('glass', white, (i * w.len) / n, y - 0.23, w.len / n, 3.88, 0.05, cell(i + 48))
  panel(
    w,
    'fairmont',
    0,
    y + 3.6,
    w.len,
    top - y - 3.6,
    [
      [65, 228],
      [263, 228],
      [258, 3],
      [70, 3],
    ],
    0.08,
  )
  for (const u of [0.24, w.len - 0.24]) {
    w.ledge(limestone, u, y + 18, 0.44, 37, 0.57)
    w.ledge(stucco, u, y + 14, 0.92, 0.58, 0.85)
  }
  w.ledge(stucco, w.len / 2, top, w.len + 0.45, 0.5, 0.87)
}
function fairmont(b: Batch, world: Walker) {
  const y = 87.9
  // Align the porte-cochère with the projecting bay on Mason.
  for (const z of [-62.9, -61.4, -50.2, -48.7]) {
    b.post(stucco, -130, y, z, 11, 0.82)
    world.box(-130, y + 5.5, z, 0.82, 11, 0.82)
    for (const dy of [0, 0.53, 10.2, 10.65]) b.post(limestone, -130, y + dy, z, 0.38, 1.1)
  }
  b.box(stucco, -129.84, y + 11, -55.8, 1.92, 0.62, 16.4)
  b.box(limestone, -129.84, y + 11.42, -55.8, 2.25, 0.3, 16.8)
  b.box(0x242629, -133, y + 4.1, -55.8, 9, 0.69, 9.1)
  const w = new Wall(b, -137.54, -60.35, -137.54, -51.25)
  w.face(
    'label',
    white,
    0,
    y + 3.73,
    w.len,
    0.78,
    0,
    sign('F A I R M O N T', '#221f20', '#fbeab9', 'bold 72px Georgia'),
  )
  for (const z of [-60, -51.6]) {
    b.post(bronze, -136.8, y - 0.62, z, 4.65, 0.19)
    world.box(-136.8, y + 1.72, z, 0.19, 4.65, 0.19)
  }
  for (const x of [-117, -60]) {
    b.post(0xb09e7b, x, 125, -14, 7, 0.076)
    b.box(0x8c392c, x + 1.2, 131, -14, 2.4, 1.34, 0.08)
  }
}

function cathedral(b: Batch, world: Walker, lot: Building) {
  const stone = 0xc7bba5,
    gray = 0x827d72,
    y = 94.62
  // East-facing nave with stepped buttresses, paired bell towers and rose tracery.
  function mass(x: number, z: number, w: number, d: number, h: number) {
    b.box(stone, x, y + h / 2 - 6, z, w, h + 12, d)
    world.box(x, y + h / 2 - 6, z, w, h + 12, d)
    b.box(gray, x, y + h, z, w + 0.6, 0.6, d + 0.6)
  }
  cathedralWings(b, world, lot)
  for (const s of [-1, 1]) {
    const z = -39 + s * 14
    mass(-339, z, 14, 12, 48)
    for (const dx of [-6, 6])
      for (const dz of [-5, 5]) {
        b.box(stone, -339 + dx, y + 25, z + dz, 2, 52, 2)
        b.solid('spire', gray, -339 + dx, y + 54, z + dz, 1.8, 7, 1.8)
      }
    const wall = new Wall(b, -331.96, z + 6, -331.96, z - 6)
    panel(
      wall,
      'cathedral',
      0,
      y,
      12,
      48,
      s === 1
        ? [
            [36, 369],
            [114, 369],
            [113, 27],
            [44, 27],
          ]
        : [
            [215, 369],
            [284, 369],
            [286, 27],
            [216, 27],
          ],
    )
    for (const h of [19, 30, 46]) b.box(limestone, -339.6, y + h, z, 15, 0.39, 12.48)
    for (const u of [0.8, 11.2]) wall.ledge(stone, u, y + 24, 0.49, 48, 0.57, 0.26)
  }
  // Match the entrances and rose window to the individual 3D masses.
  // The gable uses just the triangular stone section above the balustrade.
  const facade = new Wall(b, -330.4, -30, -330.4, -48)
  const h = 34
  b.box(stone, -333.4, y + h / 2, -39, 6, h, 18)
  world.box(-333.4, y + h / 2, -39, 6, h, 18)
  panel(facade, 'cathedral', 0, y, 18, h, [114, 126, 215, 370])
  for (const u of [0.48, 17.52]) facade.ledge(stone, u, y + 17, 0.46, 34, 0.89, 0.32)
  facade.ledge(gray, 9, y + 29.4, 17.5, 0.17, 0.55, 0.17)
  const gable = b.surface(photoKey('cathedral')),
    offset = gable.xyz.length / 3
  gable.xyz.push(...facade.pt(3, y + h), ...facade.pt(15, y + h), ...facade.pt(9, y + h + 5.8))
  gable.index.push(offset, offset + 1, offset + 2)
  gable.rgb.push(1, 1, 1, 1, 1, 1, 1, 1, 1)
  gable.uv.push(133 / 330, 1 - 126 / 384, 196 / 330, 1 - 126 / 384, 165 / 330, 1 - 86 / 384)
  // Follow the surveyed slope without burying the treads in the terrain.
  const stepHeight = (j: number) => y - 0.14 * Math.min(j, 12) - 0.195 * Math.max(0, j - 12)
  for (let j = 0; j <= 35; j++) {
    const h = stepHeight(j),
      x = -330 + j * 0.8
    b.box(stone, x, h - 1.5, -39, 0.8, 3, 16.8)
    world.box(x, h - 1.5, -39, 0.8, 3, 16.8)
    b.box(gray, x + 0.402, h - 0.025, -39, 0.012, 0.045, 16.8)
    // The broad stair wraps the corner toward California. Pair the return
    // tread with the same riser on Taylor so there is no diagonal gap.
    const run = 0.51
    const width = 0.8 * (j + 1)
    const zFront = -30.6 + run * j
    if (j) {
      b.box(stone, x, h - 1.5, -30.6 + run * j / 2, 0.8, 3, run * j)
      world.box(x, h - 1.5, -30.6 + run * j / 2, 0.8, 3, run * j)
    }
    b.box(stone, -330.4 + width / 2, h - 1.5, zFront + run / 2, width, 3, run)
    world.box(-330.4 + width / 2, h - 1.5, zFront + run / 2, width, 3, run)
    b.box(gray, -330.4 + width / 2, h - 0.025, zFront + run + 0.002, width, 0.045, 0.012)
    for (const xRail of [-317, -311]) {
      if (xRail > x + 0.4 || h < b.at(xRail, zFront)) continue
      if (j % 3 === 0) {
        b.post(bronze, xRail, h - 0.1, zFront, 1.03, 0.065, 'metal')
        world.box(xRail, h + 0.44, zFront, 0.065, 1, 0.065)
      }
      if (j < 35)
        b.rod(bronze, [xRail, h + 0.93, zFront], [xRail, stepHeight(j + 1) + 0.93, zFront + run], 0.074, 'metal')
    }
    for (const z of [-47, -42.7, -35.3, -31]) {
      if (j % 4 === 0) {
        b.post(bronze, x, h - 0.1, z, 1.03, 0.065, 'metal')
        world.box(x, h + 0.44, z, 0.065, 1, 0.065)
      }
      if (j < 35) b.rod(bronze, [x, h + 0.93, z], [x + 0.8, stepHeight(j + 1) + 0.93, z], 0.074, 'metal')
    }
  }
}
