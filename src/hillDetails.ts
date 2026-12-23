import { Wall, cell } from './geometry'

export function light(w: Wall, u: number, bottom: number, width: number, h: number, trim: number, panes = 1, out = 0) {
  w.ledge(trim, u, bottom + h * 0.5, width + 0.14, h + 0.17, 0.11, out + 0.05)
  w.face(
    'glass',
    0xe5e0da,
    u - width / 2,
    bottom,
    width,
    h,
    out + 0.119,
    cell(16 + (Math.floor(Math.abs(w.z + u * 7)) % 16)),
  )
  for (let i = 1; i < panes; i++)
    w.ledge(trim, u - width / 2 + (i * width) / panes, bottom + h * 0.5, 0.048, h, 0.062, out + 0.15)
  w.ledge(trim, u, bottom + h * (panes > 1 ? 0.73 : 0.52), width, 0.056, 0.07, out + 0.16)
  w.ledge(trim, u, bottom - 0.075, width + 0.24, 0.1, 0.235, out + 0.1)
}

export function molding(w: Wall, y: number, trim: number, teeth = false) {
  w.ledge(trim, w.len / 2, y, w.len + 0.055, 0.145, 0.36, 0.08)
  w.ledge(trim, w.len / 2, y - 0.148, w.len + 0.03, 0.12, 0.23, 0.04)
  if (teeth) {
    const n = Math.ceil(w.len / 0.33)
    for (let i = 0; i < n; i++) w.ledge(trim, (w.len * (i + 0.5)) / n, y - 0.278, 0.111, 0.16, 0.27, 0.08)
  }
}
