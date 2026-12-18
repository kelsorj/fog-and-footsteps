import { Coach, alloy, frame, glass, red, sides } from './coach'

const silver = 0xd6dbdc,
  blue = 0x087cbf,
  white = 0xf2f2ee
type DoorStyle = 'Metro' | 'BART' | 'Caltrain' | 'PCC'

function door(b: Coach, kind: DoorStyle, x: number, z: number) {
  const s = Math.sign(z),
    pcc = kind === 'PCC',
    cal = kind === 'Caltrain',
    bart = kind === 'BART'
  const bottom = cal ? 0.6 : bart ? 1.03 : 0.37
  const top = cal ? 2.55 : bart ? 3.16 : pcc ? 2.63 : 3.17
  const w = pcc ? 1.14 : 1.55
  const color = pcc ? 0xeedbb0 : cal ? white : silver
  const mid = (top + bottom) / 2
  b.box(frame, x, mid, z, w, top - bottom, 0.048)
  for (const dx of sides) {
    const u = x + dx * w * 0.244
    b.box(color, u, mid, z + s * 0.023, w * 0.476, top - bottom - 0.055, 0.033)
    b.window(
      u,
      cal ? 1.77 : bart ? 2.19 : pcc ? 1.95 : 2.07,
      z + s * 0.048,
      w * (pcc ? 0.39 : 0.31),
      cal ? 0.92 : bart ? 1.38 : pcc ? 1.09 : 1.71,
    )
    if (kind === 'Metro') b.side('flat', red, u, 1.08, z + s * 0.058, w * 0.474, 0.245)
    if (pcc) b.side('flat', frame, u, 0.85, z + s * 0.06, 0.108, 0.503)
  }
  b.side('flat', alloy, x, bottom + 0.022, z + s * 0.067, w, 0.054)
  b.side('flat', frame, x + w * 0.55, 1.43, z + s * 0.041, 0.084, 0.143)
}
function coupler(b: Coach, x: number, y: number) {
  b.box(frame, x - 0.3, y, 0, 1.05, 0.24, 0.39)
  b.box(0x566069, x + 0.085, y, 0, 0.256, 0.405, 0.61)
  b.box(frame, x + 0.22, y, 0, 0.062, 0.315, 0.374)
  for (const s of sides) b.rod(alloy, [x + 0.22, y, s * 0.21], [x + 0.274, y, s * 0.21], 0.112)
}
function lights(b: Coach, x: number, y: number, z: number, tail: boolean) {
  for (const s of sides) {
    b.box(frame, x, y, s * z, 0.112, 0.221, 0.375)
    for (let i = -1; i <= 1; i++)
      b.rod(
        tail ? 0xe12a21 : 0xfff6d6,
        [x + 0.051, y, s * z + i * 0.096],
        [x + 0.069, y, s * z + i * 0.096],
        0.073,
        'unlit',
      )
  }
}

// One half of a bi-directional Siemens car. The second half is turned
// around after assembly so the short cab door and the bellows line up.
export function metro(b: Coach, tail: boolean) {
  const w = 1.305
  b.shell(
    [
      [0.37, 5.23, -5.37, 1.19, frame],
      [0.83, 5.63, -5.37, w, silver],
      [0.95, 5.744, -5.37, w, silver],
      [1.205, 5.759, -5.37, w, red],
      [2.94, 5.378, -5.37, w, silver],
      [3.19, 5.323, -5.37, 1.281, silver],
      [3.38, 5.238, -5.37, 1.17, silver],
      [3.461, 5.12, -5.37, 0.96, silver],
    ],
    0.39,
    0.08,
    red,
  )
  b.trucks(tail ? [2.38] : [2.38, -5.85], w)
  b.gangway(-5.685, 1.9, 2.88, 2.39, 0.656)
  b.box(0x676e70, -0.66, 3.523, 0, 6.185, 0.185, 1.78)
  for (let i = 0; i < 14; i++) b.box(frame, 0.4 + i * 0.117, 3.62, 0, 0.071, 0.028, 1.383)
  if (!tail) b.pantograph(-3.1, 3.58)
  for (const s of sides) {
    const z = s * w
    b.side('flat', frame, -0.502, 2.181, z + s * 0.008, 5.512, 1.45)
    for (let j = 0; j < 4; j++) b.window(-2.555 + j * 1.366, 2.183, z + s * 0.018, 1.348, 1.39)
    b.board('side', 1.11, 2.685, z + s * 0.042, 1.87, 0.318)
    b.window(-5.014, 2.159, z + s * 0.01, 0.536, 1.245)
    b.window(4.431, 2.21, z + 0.011 * s, 1.17, 1.429, true)
    b.badge('MUNI', '#d6dbdc', '#c82324', 1.53, 1.335, z + s * 0.012, 0.87, 0.22)
    b.side('flat', 0x424b50, -0.763, 0.598, z + s * 0.011, 2.671, 0.457)
    for (let j = 0; j < 7; j++) b.side('flat', alloy, -0.763, 0.46 + j * 0.05, z + s * 0.015, 2.46, 0.016)
    for (const u of [-3.993, 3.033]) door(b, 'Metro', u, z + s * 0.017)
    b.triangle(
      'flat',
      red,
      [5.36, 1.206, z + s * 0.02],
      [4.286, 1.206, z + s * 0.02],
      [5.027, 1.682, z + s * 0.02],
    )
    b.side('flat', frame, 2.381, 0.587, z + s * 0.023, 1.224, 0.432)
    b.side('flat', 0x434d55, 2.381, 0.569, z + s * 0.029, 1.063, 0.249)
    b.rod(alloy, [2.38, 0.592, z + s * 0.032], [2.38, 0.592, z + s * 0.056], 0.201)
    b.side('flat', frame, 3.934, 1.334, z + s * 0.031, 0.19, 0.098)
    b.side('flat', frame, 4.976, 2.236, z + s * 0.026, 0.059, 1.35)
  }
  // A continuous red bezel wraps from the skirt around the inset cab.
  const front = (y: number) => 5.759 - (y - 1.205) * 0.22
  for (const s of sides) {
    const edge = (y: number, z: number) => [front(y) + 0.039, y, z * s] as [number, number, number]
    b.quad('flat', red, edge(0.965, 0.76), edge(1.0, 1.154), edge(3.189, 1.04), edge(3.189, 0.862))
    b.quad('flat', red, edge(3.189, 1.04), edge(3.189, 0), edge(3.356, 0), edge(3.29, 0.878))
  }
  b.end('flat', frame, front(2.08) + 0.051, 2.08, 0, 1.824, 2.295, 0.2525)
  b.end('flat', glass, front(2.122) + 0.059, 2.122, 0, 1.734, 1.16, 0.1276)
  b.end('flat', frame, front(2.576) + 0.065, 2.576, 0, 1.725, 0.032, 0.0035)
  for (const s of sides) {
    b.box(0x45494e, 5.654, 0.714, 0.638 * s, 0.342, 0.091, 0.504)
    for (let j = 0; j < 5; j++) b.end('flat', 0x52606a, 5.884, 0.987 + 0.025 * j, 0.608 * s, 0.371, 0.009)
    for (const u of [-0.092, 0.092])
      b.rod(alloy, [6.152, 0.56, s * 0.195 + u], [6.189, 0.56, s * 0.195 + u], 0.073)
    b.rod(frame, [5.62, 0.446, s * 0.405], [6.012, 0.446, s * 0.405], 0.119)
    b.box(0x58636b, 5.806, 0.435, s * 0.426, 0.33, 0.184, 0.119)
  }
  b.board('front', front(2.938) + 0.068, 2.938, 0, 1.713, 0.336, 0.037)
  for (const s of sides)
    b.rod(frame, [front(1.529) + 0.094, 1.529, 0.071 * s], [front(2.246) + 0.094, 2.246, 0.579 * s], 0.026)
  lights(b, 5.811, 1.219, 0.61, tail)
  b.badge('MUNI', '#141b21', '#f6382e', 5.883, 1.178, 0, 0.632, 0.218, true)
  b.box(frame, 5.687, 0.868, 0, 0.242, 0.145, 1.912)
  coupler(b, 5.951, 0.531)
}

export function bart(b: Coach, cab: boolean, tail: boolean) {
  const x = cab ? 10.67 : 10.526
  b.shell(
    [
      [0.61, x - 0.37, -10.433, 1.344, frame],
      [1.15, x - 0.098, -10.433, 1.481, silver],
      [1.61, x, -10.433, 1.548, silver],
      [2.84, x - 0.038, -10.433, 1.554, silver],
      [3.261, x - 0.099, -10.433, 1.493, silver],
      [3.42, x - 0.228, -10.433, 1.33, silver],
      [3.53, x - 0.389, -10.433, 1.086, silver],
    ],
    cab ? 0.406 : 0.13,
    0.13,
  )
  b.trucks([-7.76, 7.76], 1.54, 0.837)
  b.gangway(-10.692, 2.173, 2.4, 1.322, 0.564)
  if (!cab) b.gangway(10.697, 2.173, 2.4, 1.322, 0.544)
  for (const s of sides) {
    const z = s * 1.564
    for (const u of [-7.13, 0, 7.13]) door(b, 'BART', u, z)
    for (const u of [-5.384, -3.565, -1.746, 1.746, 3.565, 5.384]) b.window(u, 2.26, z, 1.712, 1.268)
    b.board('side', -3.565, 3.045, s * 1.556, 2.081, 0.278)
    b.window(-8.701, 2.26, z, 1.306, 1.268)
    b.window(8.69, 2.26, z, 1.234, 1.268)
    b.side('flat', blue, -9.96, 2.03, z, 0.9, 2.619)
    b.badge('BART', '#f5f6f3', '#095988', -9.809, 2.486, z + s * 0.009, 0.784, 0.35)
    if (!cab) b.side('flat', blue, 9.974, 2.018, z, 0.94, 2.61)

    b.side('flat', 0x64747b, 0, 1.512, z, 13, 0.021)
    if (cab) {
      b.side('flat', blue, 9.938, 2.075, z, 0.746, 2.619)
      b.window(9.88, 2.36, z + s * 0.016, 0.481, 1.374)
    }
  }
  if (!cab) return
  b.end('flat', blue, 10.704, 2.533, 0, 2.32, 1.524, 0.051)
  b.end('flat', frame, 10.723, 2.55, 0, 2.289, 1.445, 0.048)
  for (const s of sides) {
    b.end('flat', glass, 10.739, 2.534, s * 0.774, 0.667, 1.304, 0.042)
    b.end('flat', frame, 10.754, 1.336, s * 0.983, 0.249, 0.449)
    b.rod(alloy, [10.764, 1.453, s * 0.988], [10.797, 1.453, s * 0.988], 0.134)
    b.rod(frame, [10.754, 1.98, s * 0.417], [10.763, 2.447, s * 0.964], 0.022)
    b.end('unlit-panel', tail ? 0xfa4533 : 0xfff7db, 10.76, 1.24, s * 0.986, 0.151, 0.243)
    b.end('flat', frame, 10.747, 2.127, s * 0.394, 0.044, 2.171)
    b.end('flat', frame, 10.695, 0.915, s * 0.891, 0.361, 0.119)
  }
  b.end('flat', glass, 10.747, 2.564, 0, 0.736, 1.37, 0.046)
  // Offset to the side of the central emergency exit.
  b.board('front', 10.732, 3.044, 0.776, 0.712, 0.168, 0.0056)
  b.badge('BART', '#d6dbdc', '#065899', 10.763, 1.487, 0, 0.602, 0.256, true)
  b.end('unlit-panel', tail ? 0xe54427 : 0xffce63, 10.678, 3.306, 0, 0.698, 0.065)
  coupler(b, 10.744, 0.696)
}

export function caltrain(b: Coach, cab: boolean, tail: boolean, powered: boolean) {
  const x = cab ? 12.1 : 12.05
  b.shell(
    [
      [0.51, x - 0.15, -11.99, 1.39, frame],
      [0.952, x, -11.99, 1.472, 0x51585e],
      [1.08, x, -11.99, 1.478, red],
      [1.41, x, -11.99, 1.487, white],
      [3.794, cab ? 11.467 : x, -11.99, 1.487, white],
      [4.244, cab ? 11.169 : x, -11.99, 1.432, white],
      [4.448, cab ? 10.952 : x, -11.99, 1.284, red],
      [4.55, cab ? 10.668 : x, -11.99, 0.979, red],
    ],
    cab ? 0.371 : 0.102,
    0.102,
    cab ? red : undefined,
  )
  b.trucks([-9.055, 8.864], 1.465)
  b.gangway(-12.254, 2.242, 2.461, 1.739, 0.559)
  if (!cab) b.gangway(12.254, 2.242, 2.461, 1.739, 0.559)
  if (powered) b.pantograph(-9.643, 4.55)
  for (const s of sides) {
    const z = s * 1.502
    for (const [y, w] of [
      [1.727, 10.267],
      [3.445, 14.173],
    ]) {
      b.side('flat', frame, 0, y, z, w, 1.002)
      const n = y > 2 ? 9 : 7
      for (let i = 0; i < n; i++) b.window(((i - (n - 1) / 2) * w) / n, y, z + s * 0.012, w / n - 0.05, 0.916)
    }
    for (const u of [-6.07, 6.07]) door(b, 'Caltrain', u, z)
    for (const dir of sides) {
      if (cab && dir === 1) continue
      b.window(8.876 * dir, 2.104, z, 1.064, 0.956)
      b.badge('Caltrain', '#f2f2ee', '#b81d26', dir * 10.535, 2.48, z, 0.99, 0.34)
    }
    b.board('side', -6.07, 2.766, z + s * 0.01, 1.725, 0.293)
    if (!cab) continue
    b.quad('flat', red, [7.033, 1.103, z], [11.84, 1.103, z], [10.94, 4.298, z], [4.492, 4.298, z])
    b.window(9.885, 2.695, z + s * 0.014, 2.483, 1.19)
    b.side('flat', red, 9.365, 3.174, z + s * 0.037, 2.587, 0.197)
  }
  if (!cab) return
  const nose = (y: number) => x - 0.265 * (y - 1.41)
  for (const s of sides) {
    const tip = (y: number, z: number) => [nose(y) + 0.085, y, z * s] as [number, number, number]
    b.quad('flat', red, tip(1.127, 1.26), tip(1.127, 0.951), tip(4.28, 0.87), tip(4.28, 1.122))
    b.quad('flat', white, tip(1.568, 0), tip(1.892, 1.18), tip(4.303, 0.984), tip(4.303, 0))
    b.quad('flat', frame, tip(1.184, 0.057), tip(1.184, 1.094), tip(1.87, 1.079), tip(1.482, 0.057))
    b.end(
      'unlit-panel',
      tail ? 0xe94026 : 0xfff2d5,
      nose(1.428) + 0.104,
      1.428,
      s * 0.809,
      0.306,
      0.128,
      0.017,
    )
    for (let i = 0; i < 5; i++) b.end('flat', frame, 12.131, 0.645 + 0.078 * i, s * 0.853, 0.394, 0.047)
  }
  b.end('flat', frame, nose(3.163) + 0.102, 3.163, 0, 1.917, 2.109, 0.28)
  b.end('flat', glass, nose(2.983) + 0.116, 2.983, 0, 1.813, 1.537, 0.204)
  b.end('flat', frame, nose(3.545) + 0.126, 3.545, 0, 1.814, 0.036, 0.0048)
  b.board('front', nose(3.973) + 0.132, 3.973, 0, 1.804, 0.304, 0.041)
  b.badge('Caltrain', '#f2f2ee', '#b81d26', 12.142, 1.854, 0, 0.834, 0.298, true)
  b.rod(frame, [nose(2.226) + 0.152, 2.226, -0.356], [nose(2.546) + 0.154, 2.546, 0.782], 0.042)
  coupler(b, 12.324, 0.804)
}

// Single-ended PCC in the green and cream San Francisco paint scheme.
export function streetcar(b: Coach) {
  const green = 0x20604c,
    cream = 0xefdcb9
  b.shell(
    [
      [0.437, 6.631, -6.561, 1.062, frame],
      [0.693, 6.814, -6.788, 1.21, green],
      [1.252, 6.932, -6.84, 1.253, green],
      [1.497, 6.94, -6.84, 1.253, cream],
      [2.422, 6.807, -6.827, 1.253, green],
      [2.519, 6.799, -6.824, 1.253, cream],
      [2.824, 6.772, -6.71, 1.217, cream],
      [3.074, 6.663, -6.626, 1.111, green],
      [3.262, 6.47, -6.469, 0.847, green],
      [3.31, 6.209, -6.349, 0.42, green],
    ],
    0.571,
    0.613,
  )
  b.trucks([-4.016, 4.016], 1.238)
  for (const s of sides) {
    for (let i = 0; i < 15; i++) {
      const u = -5.68 + i * 0.81
      b.window(u, 1.965, s * 1.264, 0.756, 0.841, true)
      b.window(u, 2.647, s * 1.259, 0.666, 0.265)
    }
    b.side('flat', alloy, 0, 0.712, s * 1.255, 11.971, 0.065)
    b.badge('SAN FRANCISCO', '#efdcb9', '#263d31', -1.679, 1.373, s * 1.261, 1.472, 0.167)
    b.end('flat', glass, 6.906, 2.119, s * 0.391, 0.747, 0.969, 0.062)
    b.rod(frame, [6.991, 1.694, s * 0.071], [6.932, 2.318, s * 0.501], 0.026)
  }
  for (const x of [0.398, 5.256]) door(b, 'PCC', x, 1.286)
  b.end('flat', frame, 6.943, 2.118, 0, 0.05, 0.996, 0.052)
  b.board('front', 6.842, 2.833, 0, 1.605, 0.302, 0.036)
  b.board('side', 4.023, 2.207, 1.296, 1.365, 0.237)
  b.rod(frame, [6.901, 1.211, 0], [7.047, 1.211, 0], 0.422)
  b.rod(0xfff5c8, [7.05, 1.211, 0], [7.085, 1.211, 0], 0.312, 'unlit')
  b.box(alloy, 6.898, 0.784, 0, 0.201, 0.128, 1.842)
  b.box(frame, -1.358, 3.34, 0, 2.025, 0.192, 0.797)
  b.rod(frame, [-0.91, 3.373, 0], [-7.429, 5.468, 0], 0.073)
  b.rod(frame, [-7.332, 5.421, 0], [-6.934, 1.731, 0], 0.017)
}
