import { Coach, alloy, frame, glass, red, sides, tire } from './coach'

const silver = 0xc4c8c8

// Xcelsior body. The two halves of a 60-foot coach are positioned
// independently along its trip, with the trolley poles on the rear unit.
export function bus(b: Coach, electric: boolean, articulated: boolean, tail: boolean) {
  const p = articulated ? 4.5 : 6.1
  const front = !tail,
    back = tail || !articulated
  const x = front ? p : p - 0.45,
    a = back ? -p : -p + 0.43,
    mid = (x + a) / 2
  b.shell(
    [
      [0.31, x - 0.15, a + 0.06, 1.21, frame],
      [0.72, x - 0.09, a, 1.26, red],
      [1.39, x, a, 1.26, silver],
      [2.53, x - 0.075, a, 1.26, silver],
      [2.94, x - 0.13, a, 1.26, red],
      [3.05, x - 0.23, a + 0.02, 1.23, silver],
      [3.12, x - 0.32, a + 0.07, 1.11, silver],
    ],
    front ? 0.25 : 0.075,
    0.08,
  )
  b.box(frame, mid, 0.34, 0, x - a - 0.4, 0.25, 1.88)
  b.box(alloy, mid, 3.22, 0, x - a - 1.22, 0.31, 2.09)
  for (let i = 0; i < 3; i++) b.post(frame, a + 1.3 + i * 1.27, 3.38, 0, 0.048, 1.02)
  if (articulated) b.gangway(tail ? p - 0.1 : -p + 0.1, 1.68, 2.64, 2.37, 1.03)
  const axles = tail ? [a + 2.68] : [x - 2.29, a + (articulated ? 1.62 : 2.99)]
  const doorX = back ? a + 4.95 : a + 3.35
  for (const s of sides) {
    for (const axle of axles) {
      b.rod(tire, [axle, 0.52, s * 1.22], [axle, 0.52, s * 1.269], 1.18, 'matte', 'wheel')
      b.wheel(axle, s * 1.29, 1.025)
    }
    b.side('flat', alloy, mid, 1.32, 1.265 * s, x - a - 0.56, 0.052)
    b.side('flat', 0x922b28, mid, 2.545, 1.265 * s, x - a - 0.56, 0.027)
    const windows = (left: number, right: number, n: number) => {
      const pitch = (right - left) / n
      for (let j = 0; j < n; j++) {
        const u = left + (j + 0.5) * pitch
        b.window(u, 1.965, s * 1.271, pitch - 0.07, 1.016, true)
        b.side('flat', alloy, u, 0.99, s * 1.267, 0.015, 0.56)
      }
    }
    if (s === 1) {
      const doors = front ? [doorX, x - 0.935] : [doorX]
      let left = a + 0.26
      for (const door of doors) {
        windows(left, door - 0.63, Math.max(1, Math.round((door - 0.63 - left) / 1.26)))
        b.box(frame, door, 1.42, 1.267, 1.22, 2.22, 0.042)
        for (const j of sides) {
          b.window(door + 0.292 * j, 1.59, 1.298, 0.565, 1.82)
          b.side('flat', red, door + 0.292 * j, 0.542, 1.3, 0.515, 0.26)
          b.side('flat', 0xffca34, door + 0.292 * j, 0.393, 1.31, 0.51, 0.035)
        }
        left = door + 0.63
      }
      if (tail) windows(left, x - 0.21, 2)
      if (front) {
        const u = (doorX + x - 1.53) / 2
        b.board('side', u, 2.269, 1.307, 1.52, 0.256)
        b.badge('MUNI', '#c4c8c8', '#bd211e', u, 1.05, 1.28, 0.91, 0.27)
      }
    } else windows(a + 0.21, x - 0.34, Math.round((x - a - 0.55) / 1.23))
    if (back) {
      b.badge('Clean Air Vehicle', '#d12b28', '#f6f9f9', a + 1.365, 2.731, s * 1.267, 1.98, 0.21)
      for (let k = 0; k < 9; k++) b.side('flat', frame, a + 0.58, 1.5 + k * 0.113, s * 1.301, 0.81, 0.052)
    }
    for (const u of [a + 0.25, x - 0.4]) b.side('flat', 0xffb02e, u, 0.65, s * 1.277, 0.16, 0.065)
  }
  if (front) {
    // Wraparound windshield, stainless nose, folded two-bike rack and stalk mirrors.
    b.end('flat', frame, x + 0.021, 2, 0, 2.17, 1.91, 0.046)
    b.end('flat', glass, x + 0.044, 1.801, 0, 2.08, 1.32, 0.04)
    b.end('flat', 0x141e24, x + 0.045, 2.442, 0, 2.071, 0.068, 0.002)
    b.end('flat', frame, x + 0.061, 1.819, 0, 0.018, 1.34, 0.04)
    for (const u of [-0.17, 0, 0.17]) b.end('unlit-panel', 0xf3b341, x - 0.106, 2.954, u, 0.116, 0.043)
    b.board('front', x + 0.014, 2.715, 0, 2.09, 0.365, 0.011)
    b.box(silver, x + 0.012, 0.91, 0, 0.136, 0.33, 2.23)
    b.box(tire, x + 0.03, 0.425, 0, 0.26, 0.246, 2.4)
    b.badge('MUNI', '#c4c8c8', '#c31e1b', x + 0.087, 0.929, 0, 0.639, 0.214, true)
    for (const s of sides) {
      b.rod(frame, [x + 0.11, 1.114, 0.17 * s], [x + 0.087, 1.478, 0.736 * s], 0.026)
      b.rod(frame, [x + 0.101, 1.421, 0.313 * s], [x + 0.097, 1.571, 0.951 * s], 0.026)
      b.rod(alloy, [x + 0.124, 0.696, s * 0.721], [x + 0.124, 1.083, s * 0.721], 0.031)
      b.rod(alloy, [x + 0.124, 0.696, s * 0.721], [x + 0.124, 0.596, s * 0.943], 0.031)
      b.box(frame, x + 0.093, 0.875, s * 0.911, 0.06, 0.233, 0.408)
      for (const offset of [-0.095, 0.095])
        b.rod(
          0xfff5d7,
          [x + 0.126, 0.868, s * 0.914 + offset],
          [x + 0.138, 0.868, s * 0.914 + offset],
          0.14,
          'unlit',
        )
      b.box(0xffa828, x - 0.13, 2.968, s * 0.872, 0.078, 0.055, 0.156, 0, 'unlit')
      b.rod(frame, [x - 0.34, 2.45, s * 1.21], [x + 0.184, 2.405, s * 1.52], 0.052)
      b.box(frame, x + 0.185, 2.175, s * 1.52, 0.128, 0.464, 0.213)
      for (const u of [0.41, 0.69]) b.rod(frame, [x + 0.203, 0.5, s * u], [x + 0.203, 1.167, s * u], 0.036)
    }
    for (const y of [0.59, 0.78, 1.14]) b.rod(frame, [x + 0.203, y, -0.73], [x + 0.203, y, 0.73], 0.036)
  }
  if (back) {
    b.box(tire, a - 0.076, 0.37, 0, 0.19, 0.19, 2.53)
    b.end('flat', alloy, a - 0.01, 1.76, 0, 1.905, 1.89)
    for (let i = 0; i < 7; i++) b.end('flat', frame, a - 0.024, 2.474 + i * 0.082, -0.35, 1.26, 0.035)
    b.end('flat', frame, a - 0.033, 1.426, 0, 1.897, 0.032)
    b.end('flat', silver, a - 0.052, 0.738, 0, 0.422, 0.196)
    b.badge('sfmta.com', '#9ca5a8', '#1e242a', a - 0.041, 1.326, 0, 0.609, 0.127, true)
    b.board('rear', a - 0.048, 2.752, 0.606, 0.66, 0.36)
    for (const s of sides)
      for (let j = 0; j < 4; j++) {
        const y = 0.565 + j * 0.223
        b.rod(frame, [a, y, s * 1.079], [a - 0.04, y, s * 1.079], 0.192)
        b.rod(j ? 0xe32a1c : alloy, [a - 0.04, y, s * 1.079], [a - 0.05, y, s * 1.079], 0.119, 'unlit')
      }
    if (electric)
      for (const s of sides) {
        b.box(frame, a + 3.8, 3.42, 0.48 * s, 1.61, 0.23, 0.31)
        b.rod(0xf0c934, [a + 4.18, 3.5, 0.48 * s], [a - 1.85, 5.47, 0.37 * s], 0.064)
        b.box(frame, a - 1.81, 5.475, 0.37 * s, 0.44, 0.08, 0.106)
        b.rod(frame, [a - 1.52, 5.38, 0.37 * s], [a - 0.092, 1.66, 0.522 * s], 0.021)
        b.rod(frame, [a, 1.65, 0.52 * s], [a - 0.13, 1.65, 0.52 * s], 0.29)
      }
  }
}
