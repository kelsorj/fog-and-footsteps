import { Coach, frame, sides } from './coach'

const wine = 0x76251a,
  maple = 0xb7652b,
  wood = 0x63301b,
  cream = 0xffe1b2,
  brass = 0xe4b459

// California cars have a central cabin and two open ends. Powell cars
// turn at the terminals and carry the enclosed saloon behind the grip.
export function cableCar(b: Coach, california: boolean, length: number) {
  const p = length / 2
  const left = california ? -1.94 : -p + 0.48,
    right = california ? 1.94 : 0.086
  const mid = (left + right) / 2,
    span = right - left
  b.trucks([-p + 1.72, p - 1.72], 1, 0.536)
  b.box(wood, 0, 0.663, 0, length, 0.18, 2.165)
  b.box(wine, mid, 1.233, 0, span, 1.01, 2.145)
  b.shell(
    [
      [2.902, p, -p, 1.139, cream],
      [3.038, p + 0.07, -p - 0.07, 1.309, wood],
      [3.116, p + 0.083, -p - 0.083, 1.297, frame],
      [3.196, p, -p, 1.056, frame],
    ],
    0.144,
  )
  b.box(wood, 0, 3.298, 0, length - 1.32, 0.237, 1.657)
  b.box(frame, 0, 3.476, 0, length - 1.055, 0.105, 1.9)
  b.box(alloyRoof, 0, 3.536, 0, length - 1.195, 0.038, 1.717)
  for (const s of sides) {
    const z = s * 1.085
    b.box(wood, 0, 0.385, s * 1.19, length - 0.19, 0.124, 0.375)
    for (const t of [1.086, 1.177, 1.271, 1.36]) b.box(brass, 0, 0.452, t * s, length - 0.213, 0.013, 0.021)
    for (let i = 0; i < 9; i++) {
      b.box(frame, (i - 4) * 0.92, 0.52, z, 0.068, 0.28, 0.083)
      b.side('flat', 0xedb358, (i - 4) * 0.741, 3.308, s * 0.833, 0.64, 0.167)
    }
    for (const y of [0.849, 1.531, 1.649]) b.box(brass, mid, y, z, span, 0.038, 0.056)
    const n = california ? 5 : 4
    for (let i = 0; i < n; i++) {
      const u = left + ((i + 0.5) * span) / n
      b.window(u, 2.291, z, span / n - 0.043, 1.137, true)
      b.box(maple, u - (span / n) * 0.5, 2.29, z, 0.065, 1.263, 0.086)
      b.box(maple, u, 2.87, z, span / n, 0.132, 0.086)
    }
    b.badge(
      'SAN FRANCISCO MUNICIPAL RAILWAY',
      '#76251a',
      '#ffdf86',
      mid,
      1.205,
      1.113 * s,
      span - 0.151,
      0.281,
    )
    b.board('blade', mid, 3.291, s * 0.917, span + 0.196, 0.367)
    for (const [start, end] of california
      ? [
          [-p + 0.236, left],
          [right, p - 0.236],
        ]
      : [[right, p - 0.236]]) {
      const u = (start + end) / 2
      b.box(wood, u, 1.489, s * 0.095, end - start, 0.583, 0.09)
      for (let j = 0; j < 5; j++) {
        b.box(maple, u, 1.127, s * (0.202 + j * 0.113), end - start - 0.073, 0.076, 0.103)
        b.box(maple, u, 1.26 + j * 0.126, s * 0.146, end - start - 0.077, 0.092, 0.052)
      }
      for (let j = 0; j <= 4; j++) {
        const a = start + (j * (end - start)) / 4
        b.box(wood, a, 1.84, z, 0.08, 2.19, 0.08)
        b.rod(brass, [a, 1.069, z + s * 0.109], [a, 2.623, z + s * 0.109], 0.04, 'metal')
        for (const y of [1.069, 2.623]) b.box(brass, a, y, z + s * 0.053, 0.052, 0.046, 0.14, 0, 'metal')
      }
    }
    const x = s * (p - 0.156)
    b.box(wine, x, 1.191, 0, 0.153, 0.989, 1.834)
    b.box(cream, x, 1.703, 0, 0.169, 0.085, 1.856)
    for (const u of [-0.84, -0.286, 0.286, 0.84]) b.box(wood, x, 2.327, u, 0.139, 1.202, 0.074)
    for (const u of [-0.562, 0, 0.562]) b.end('flat', 0x385264, x + 0.066 * s, 2.317, u, 0.479, 1.047)
    b.board('front', x + 0.096 * s, 1.504, 0, 1.763, 0.267)
    b.board('plaque', x + 0.096 * s, 0.894, 0, 1.749, 0.248)
    b.rod(brass, [x, 1.184, 0], [x + 0.245 * s, 1.184, 0], 0.354, 'metal')
    b.rod(0xffe2ad, [x + 0.246 * s, 1.184, 0], [x + 0.259 * s, 1.184, 0], 0.284, 'unlit')
    b.post(brass, x, 3.17, 0, 0.148, 0.258, 'metal')
    b.box(frame, x + 0.31 * s, 0.273, 0, 0.053, 0.099, 1.907)
    for (let i = -5; i <= 5; i++) b.box(frame, x, 0.308, i * 0.176, 0.638, 0.062, 0.067)
  }
}
const alloyRoof = 0x414846
