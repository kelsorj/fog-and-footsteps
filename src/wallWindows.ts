import { cell, type Point, type Wall } from './geometry'
import type { Audit, Face, PhotoMarker } from './wallPhotos'
import { windowSill } from './openingGrade'

type Table = {
  manifest: string
  rows: Record<string, [photo: string, ...rows: number[][]]>
  garages?: Record<string, [center: number, width: number, bottom: number]>
}
type Measured = { a: Point; b: Point; roof: number; rows: number[][]; garage?: number[] }
export type WallWindows = Record<string, Record<string, Measured>>

export async function loadWindows(marker: PhotoMarker): Promise<Table | undefined> {
  if (!marker.audit) return
  try {
    const res = await fetch('./world/wall-windows.json', { cache: 'no-cache' })
    if (!res.ok) return
    const data = await res.json()
    if (
      data?.version === 1 &&
      data.audit === marker.audit &&
      data.revision === marker.revision &&
      typeof data.manifest === 'string' &&
      data.manifest &&
      data.rows &&
      typeof data.rows === 'object' &&
      !Array.isArray(data.rows)
    )
      return data
  } catch {
    // The ordinary generated window grid also works offline.
  }
}

// Each row stores center depth below the photographed roof, height, and
// nonoverlapping left/right jamb positions measured from A toward B, in cm.
function valid(row: number[], width: number, span: number) {
  if (
    !Array.isArray(row) ||
    row.length < 4 ||
    row.length > 36 ||
    row.length % 2 ||
    !row.every(Number.isSafeInteger)
  )
    return false
  const [depth, height] = row
  if (height < 68 || height > 285 || depth - height / 2 < 5 || depth + height / 2 > span - 175) return false
  let last = 0
  for (let n = 2; n < row.length; n += 2) {
    const left = row[n],
      right = row[n + 1]
    if (left - last < 6 || right - left < 42 || right - left > 500 || right > width - 5) return false
    last = right
  }
  return true
}

const allowed = new Set(['traffic', 'obstruction', 'structure', 'fragment', 'sky', 'street'])
export function addWindows(
  windows: WallWindows,
  tile: string,
  key: string,
  face: Face,
  table: Table,
  audit: Audit,
  excluded: Record<string, string[]>,
) {
  const group = table.rows[key]
  if (
    !Array.isArray(group) ||
    group.length < 1 ||
    group.length > 24 ||
    group[0] !== face.photo ||
    table.manifest !== audit.manifest ||
    face.license !== 'CC-BY-SA-4.0' ||
    face.reviewed ||
    excluded[key]?.includes(face.photo) ||
    audit.masks?.[key] ||
    audit.cuts?.[key]
  )
    return
  const rule = audit.hidden[key]
  if (!rule || rule.length < 2 || rule[0] !== face.photo || rule.slice(1).some((r) => !allowed.has(r))) return
  const { a, b, roof } = face
  const width = 100 * Math.hypot(a[0] - b[0], a[1] - b[1])
  const span = 100 * (roof - face.bottom)
  const [, ...rows] = group
  if (!(width >= 250 && span >= 400 && span <= 3200) || !rows.every((row) => valid(row, width, span))) return
  const item: Measured = { a, b, roof, rows }
  const garage = table.garages?.[key]
  if (Array.isArray(garage) && garage.length === 3 && garage.every(Number.isSafeInteger)) {
    const [center, size, depth] = garage
    if (
      width <= 1351 &&
      size >= 205 &&
      size <= 555 &&
      center - size / 2 >= 19 &&
      center + size / 2 <= width - 19 &&
      depth >= 190 &&
      depth <= span + 1 &&
      span - depth < 356
    )
      item.garage = garage
  }
  if (!rows.length && !item.garage) return
  const lot = (windows[tile] ??= {})
  lot[key] = item
}

function sameEdge(source: Measured, a: Point, b: Point) {
  return source.a[0] === a[0] && source.a[1] === a[1] && source.b[0] === b[0] && source.b[1] === b[1]
}

// These doors have an independently surveyed curb cut and a clear path.
// Keep any separate entrance on its own edge. Otherwise there must be
// space beside the garage for a pedestrian entrance on this same wall.
export function measuredGarage(
  source: Measured,
  a: Point,
  b: Point,
  top: number,
  floor: number,
  separate: boolean,
) {
  if (!source.garage || !sameEdge(source, a, b) || Math.abs(source.roof - top) > 1.55) return
  const [center, width, bottom] = source.garage.map((v) => v / 100)
  if (Math.abs(source.roof - bottom - floor) > 1.25) return
  const left = center - width / 2,
    right = center + width / 2
  return { center, width, left, right, access: separate ? 0 : 3 }
}

export type WindowBand = { sill: number; height: number; jambs: number[] }

// Reject the entire row if it would straddle a floor or penetrate the hill.
// The entrance level is always reserved for the existing frontage logic.
export function fitWindows(
  w: Wall,
  source: Measured,
  a: Point,
  b: Point,
  top: number,
  spacing: number,
  rows: number,
) {
  if (rows < 2 || !(spacing > 0) || Math.abs(source.roof - top) > 1.8 || !sameEdge(source, a, b)) return
  const bands: WindowBand[] = []
  for (const [depth, height, ...jambs] of source.rows) {
    const center = source.roof - depth / 100
    const j = Math.floor((top - center) / spacing)
    const base = top - spacing * (j + 1)
    if (
      j < 0 ||
      j >= rows - 1 ||
      bands[j] ||
      Math.abs(center - (base + 0.53 * spacing)) > Math.min(0.88, 0.26 * spacing)
    )
      continue
    const sill = Math.max(center - height / 200, base + 0.125 * spacing)
    const head = Math.min(center + height / 200, base + 0.89 * spacing, top - 0.34)
    if (head - sill < Math.max(0.72, 0.0067 * height)) continue
    let clear = true
    for (let i = 0; i < jambs.length; i += 2) {
      const u = (jambs[i] + jambs[i + 1]) / 200
      if (windowSill(w, u, (jambs[i + 1] - jambs[i]) / 100, sill) > sill) {
        clear = false
        break
      }
    }
    if (clear) bands[j] = { sill, height: head - sill, jambs }
  }
  return bands
}

export function glazedBand(w: Wall, band: WindowBand, trim: number, seed: number) {
  const { sill, height, jambs } = band
  for (let i = 0; i < jambs.length; i += 2) {
    const left = jambs[i] / 100,
      width = (jambs[i + 1] - jambs[i]) / 100
    const count = Math.ceil(width / 1.98)
    const pane = width / count
    const variant = cell((seed + i * 11) % 64)
    // One sill and a continuous reveal for a group of adjoining lights.
    w.ledge(trim, left + width / 2, sill + height / 2, width + 0.055, height + 0.055, 0.08, 0.026)
    for (let k = 0; k < count; k++) {
      w.face('glass', 0xffffff, left + k * pane + 0.012, sill, pane - 0.024, height, 0.074, variant)
    }
    w.ledge(trim, left + width / 2, sill - 0.06, width + 0.058, 0.14, 0.23, 0.043)
  }
}
