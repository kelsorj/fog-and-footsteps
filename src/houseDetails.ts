import type { Wall } from './geometry'

export const ivory = 0xeee9de,
  iron = 0x393634,
  slate = 0x304353

// The tiled saddles only extend over the front rooms. The survey shows
// nearly level rear roofs behind them, including the notches at the sides.
export function ridge(
  w: Wall,
  left: number,
  right: number,
  y: number,
  high: number,
  depth: number,
  tile: number,
  stucco: number,
  across: boolean,
  overhang = 0.19,
) {
  const b = w.b
  const pitch = (u: number, v: number, h: number) => w.pt(u, h, -v)
  const l = left - 0.08,
    r = right + 0.08
  const a = pitch(l, -overhang, y),
    d = pitch(r, -overhang, y)
  const c = pitch(r, depth, y),
    e = pitch(l, depth, y)
  const p = across ? pitch(l, depth / 2, high) : pitch((l + r) / 2, -overhang, high)
  const q = across ? pitch(r, depth / 2, high) : pitch((l + r) / 2, depth, high)
  if (across) {
    b.triangle('flat', stucco, e, a, p)
    b.triangle('flat', stucco, d, c, q)
    b.quad('flat', tile, a, d, q, p)
    b.quad('flat', tile, p, q, c, e)
    b.rod(tile, a, d, 0.16)
  } else {
    b.triangle('flat', stucco, a, d, p)
    b.triangle('flat', stucco, c, e, q)
    b.quad('flat', tile, a, p, q, e)
    b.quad('flat', tile, p, d, c, q)
    for (const corner of [a, d]) b.rod(tile, corner, p, 0.17)
  }
  b.rod(tile, p, q, 0.14)
}

export function windowPane(
  w: Wall,
  u: number,
  bottom: number,
  span: number,
  height: number,
  panes: number,
  out = 0,
  trim = ivory,
) {
  const l = u - span / 2
  w.face('flat', trim, l, bottom, span, height, out + 0.024)
  w.face('flat', slate, l + 0.09, bottom + 0.09, span - 0.18, height - 0.18, out + 0.04)
  w.face('flat', 0x485a66, l + 0.09, bottom + height * 0.67, span - 0.18, height * 0.33 - 0.09, out + 0.046)
  w.ledge(trim, u, bottom + height * 0.67, span, 0.044, 0.05, out + 0.057)
  for (let i = 1; i < panes; i++)
    w.face('flat', trim, l + (span * i) / panes - 0.032, bottom, 0.064, height, out + 0.052)
  w.ledge(trim, u, bottom, span + 0.12, 0.105, 0.2, out + 0.07)
}

export function arch(
  w: Wall,
  u: number,
  bottom: number,
  half: number,
  straight: number,
  rise: number,
  out: number,
  trim: number,
  fill: number,
  pointed = false,
) {
  const spring = bottom + straight
  w.face('flat', fill, u - half, bottom, 2 * half, straight, out)
  for (const side of [-1, 1]) w.ledge(trim, u + side * half, bottom + straight / 2, 0.12, straight, 0.11, out)
  const point = (i: number) => {
    const t = (Math.PI * i) / 16
    const y = pointed ? Math.sqrt(1 - Math.abs(Math.cos(t))) : Math.sin(t)
    return w.pt(u + half * Math.cos(t), spring + rise * y, out)
  }
  for (let i = 0; i < 16; i++) {
    const a = point(i),
      b = point(i + 1)
    w.b.triangle('flat', fill, w.pt(u, spring, out), a, b)
    w.b.rod(trim, a, b, pointed ? 0.26 : 0.15, 'matte', pointed ? 'box' : 'post')
  }
}

export function garage(w: Wall, u: number, floor: number, width: number, color: number, panes: boolean) {
  const x = u - width / 2
  w.face('flat', 0x493e36, x - 0.09, floor - 0.36, width + 0.18, 2.73, 0.024)
  w.face('flat', color, x, floor - 0.35, width, 2.62, 0.04)
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 3; i++) {
      const topLight = j === 3 && panes
      w.face(
        'flat',
        topLight ? slate : color,
        x + (i * width) / 3 + 0.05,
        floor + j * 0.55 + 0.08,
        width / 3 - 0.1,
        0.4,
        0.052,
        undefined,
        topLight ? 1 : 0.78,
      )
    }
  }
}

export function railing(w: Wall, u: number, floor: number, span: number, out: number) {
  for (const h of [0.08, 0.82]) w.ledge(iron, u, floor + h, span, 0.05, 0.05, out)
  const divisions = Math.ceil(span / 0.2)
  for (let j = 0; j <= divisions; j++)
    w.ledge(iron, u + span * (j / divisions - 0.5), floor + 0.45, 0.026, 0.75, 0.026, out)
}
