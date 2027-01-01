import type { RowFront } from './countryClub'

const iron = 0x2a2a2c
const white = 0xf1efe8

// One garage with a picture window over it, on a wall of its own.
const box = (front: Omit<RowFront, 'windows' | 'solo'>, span: number, height: number): RowFront =>
  ({ ...front, solo: true, windows: [[span, height], [span, height]] })

// The narrow half beside it: a gated tunnel to the stair under a small window.
const tunnel = (wall: number, trim: number, gate: number, span: number, height: number, more: Partial<RowFront> = {}) =>
  box({ wall, trim, door: wall, garage: false, gate, ...more }, span, height)

// Fronts keyed by footprint, each with the exact first corner of its street
// wall: its x, and its z where two walls of the footprint start at that x.
// A footprint stepped at mid-width has two walls and two entries.
// Block 060750331004000 between Sloat Boulevard and Ocean Avenue, from the
// side camera of the 2016 drive. The recorded positions drift by up to two
// houses, so each row was counted from its Sloat corner: the tan house with
// blue window frames on Middlefield Drive and the blue cottage on Sylvan.
export const lakeshoreRows: Record<string, [number, RowFront, number?][]> = {
  // Middlefield Drive, east side, north to south. 474677140255792,
  // 270531031402128, 152363906830260, 524492605231333, 812444649675933,
  // 299714758444958, 1106292323189019, 901795303886617, 911238879677146,
  // 472344434053414, 319761919494723 and 2751633581813740.
  '0078786': [[-7722.51, {
    wall: 0xa9ab92, trim: 0xd2d1ba, door: 0xa2a48a, bay: -1, hip: true, tile: 0x5e5a55, single: -1, gate: iron,
    windows: [[2.2, 1.3], [1.8, 1.3]], shutters: 0x24252b, rail: -1, iron: 0xd2d1ba, shelf: 1,
  }]],
  '0077552': [[-7723.18, {
    wall: 0xa9afa6, trim: white, door: 0xe9e8e3, lights: 0xc9cfd0, bay: -1, gable: -1, tile: 0x777b7f, single: -1,
    gate: 0x3a3a3e, windows: [[1.8, 1.6], [1.4, 1.5]], shutters: white, plain: -1, rail: -1, shelf: 1,
  }]],
  '0073370': [[-7724.06, {
    wall: 0xb9a68c, trim: 0x7c5f4e, door: 0x8c6b52, lights: 0x3d3b3c, bay: -1, hip: true, tile: 0x707275,
    single: -1, gate: iron, windows: [[2, 1.5], [1.5, 1.5]], rail: -1, iron: 0x7c5f4e,
  }]],
  '0078912': [[-7724.84, {
    wall: 0x6f9cc6, trim: 0xf1f1ee, door: 0xf1f1ee, lights: 0x596068, bay: -1, gable: -1, end: 0x44618c,
    tile: 0x6c6e72, single: -1, gate: iron, windows: [[2.2, 1.6], [1.5, 1.4]],
  }]],
  '0074573': [[-7725.6, {
    wall: 0xaaa497, trim: 0xe9e6dc, door: 0xb9b1a0, bay: -1, hip: true, tile: 0x5f5b56, single: -1, gate: iron,
    windows: [[2.6, 1.7], [1.6, 1.5]],
  }]],
  '0075384': [[-7726.45, {
    wall: 0xbcb8bc, trim: white, door: 0xb9b5b8, lights: 0x3b3e45, bay: -1, hip: true, tile: 0x7c4439, single: -1,
    gate: 0x8b8b90, windows: [[2.6, 1.7], [1.5, 1.4]],
  }]],
  '0074832': [[-7726.57, {
    wall: 0xe4dec3, trim: white, door: 0xb89a78, lights: 0x3a3a3e, hip: true, tile: 0x604239, single: -1,
    entry: 0xdcd5b8, windows: [[1.3, 1.7], [1.1, 1.7]], shutters: 0x8c4334, brick: 0x8c4a3d,
  }]],
  // The green and sage houses stand forward as canted bays.
  '0071826': [[-7727.38, box({
    wall: 0x95ad88, trim: white, door: 0x87a277, hip: true, tile: 0x57575d, rail: 1, iron: 0xe6e6e2,
  }, 2.7, 1.9)]],
  '0063624': [[-7728.87, {
    wall: 0xe9e5bc, trim: 0xf3f1ea, door: 0xd9c9a0, lights: 0xb9a57c, hip: true, tile: 0x6d6354, single: -1,
    entry: 0xe9e5bc, windows: [[1.3, 1.9], [1.3, 1.9]], shutters: 0xf3f1ea, rail: 0, iron: 0xd9c79c,
  }]],
  '0071791': [[-7728.89, {
    wall: 0x6a96d4, trim: 0xf1f1ee, door: 0x6f99d2, lights: 0x5a78a8, hip: true, tile: 0x7e8186, single: 1,
    windows: [[0.7, 1.1], [2.3, 1.8]],
  }]],
  '0071040': [[-7729.77, box({
    wall: 0xa6b5a0, trim: 0xf3f1ea, door: 0xe6e8e2, lights: 0x9aa7a0, hip: true, tile: 0x3f3d3e,
  }, 2.8, 1.9)]],
  '0071263': [[-7730.41, box({
    wall: 0xdad5c9, trim: 0xf3f1ea, door: 0xeeece6, fascia: 0x7c3f36, hip: true, tile: 0x4c4c52, plants: [0.9, 5.8],
  }, 2.9, 1.9)]],
  '0092625': [[-7731.26, {
    wall: 0xcdb09c, trim: white, door: 0xe9e6de, hip: true, tile: 0x7c7f84, single: -1,
    windows: [[1.1, 1.7], [1.1, 1.7]], rail: -1, twin: true, iron: white, plants: [5.6],
  }]],
  '0089928': [[-7732.14, box({
    wall: 0xe3ddc4, trim: 0xeae6d3, door: 0xe6e1cd, lights: 0x35373c, hip: true, tile: 0x8c9096, rail: 1, iron,
    plants: [0.4, 4.3],
  }, 2.4, 1.9)]],
  '0088506': [[-7732.83, {
    wall: 0xe5e0be, trim: 0xf3f1ea, door: 0xf1f1ee, fascia: 0x7c3434, hip: true, tile: 0x626861, single: 1,
    entry: 0xf1f1ee, windows: [[0.6, 1], [2.3, 1.6]],
  }]],
  '0093365': [[-7733.56, box({
    wall: 0xcfc9be, trim: white, door: white, lights: 0xd5d9d6, hip: true, tile: 0x7c4c3e, rail: 1, iron: 0x3b3b3f,
  }, 2.3, 1.7)]],
  '0090377': [[-7734.37, box({
    wall: 0x868c94, trim: white, door: white, hip: true, tile: 0x414248, shelf: 1,
  }, 2.4, 1.7)]],
  '0091001': [[-7735.14, box({
    wall: 0xccb9ab, trim: white, door: 0xeeece6, hip: true, tile: 0x8e8e8a, plants: [0.7, 5.8],
  }, 2.8, 1.9)]],
  '0087322': [[-7735.92, {
    wall: 0xcab692, trim: 0xf3f1ea, door: 0xdcd7cb, lights: 0xc9ccc8, hip: true, tile: 0x44694a, single: 1,
    entry: 0xf1f1ee, blank: -1, windows: [[1, 1], [2.6, 1.7]],
  }]],
  '0091505': [[-7736.72, box({
    wall: 0xbdad99, trim: white, door: 0x3c3836, hip: true, tile: 0xb25c42, rail: 1,
  }, 2.3, 1.7)]],
  '0089714': [[-7737.6, {
    wall: 0xd6d4c0, trim: white, door: 0xdad4bb, lights: 0xb9a57c, hip: true, tile: 0x60473f, single: 1,
    entry: 0xe6e2d0, blank: -1, windows: [[1, 1], [2.2, 1.8]],
  }]],
  // Sylvan Drive, west side, south to north. 149669557117793,
  // 363683165082845, 301427708236089, 911071209728725, 493469875026818,
  // 341085924076610, 284815633306852, 378158423412066, 915029732396020,
  // 1388965928127036 and 298911708433017. 0074070 is seen only at the
  // edge of two frames.
  '0121858': [[-7684.89, {
    wall: 0xd9d0c1, trim: 0xb03c37, door: 0xe3d9c8, lights: 0x3a3a3e, hip: true, tile: 0x707379, single: -1,
    entry: 0x2f2c2a, windows: [[1.2, 1.6], [1, 1.3]], rail: -1, twin: true, iron,
  }]],
  '0126284': [[-7684.22, {
    wall: 0xe9e9e6, trim: 0xf6f6f3, door: 0xeeeeea, hip: true, tile: 0x4e5056, single: -1,
    windows: [[2.3, 1.6], [1.2, 1.3]],
  }]],
  '0124049': [[-7683.45, {
    wall: 0xcdb08a, trim: 0xf3f1ea, door: 0xd2b78f, lights: 0x35373c, hip: true, tile: 0x57544f, single: -1,
    gate: iron, windows: [[2.2, 1.9], [1.2, 1.4]],
  }]],
  '0099729': [
    [-7682.87, box({ wall: 0xabb6aa, trim: 0xf3f1ea, door: white, lights: 0xd5d9d6, hip: true, tile: 0x3e4048 }, 2.6, 1.7)],
    [-7681.71, tunnel(0xabb6aa, 0xf3f1ea, iron, 1.1, 1.5)],
  ],
  '0104279': [
    [-7682.19, box({
      wall: 0xe6e1c8, trim: 0xf3f1ea, door: white, lights: 0x303136, hip: true, tile: 0x7c4c3e, rail: 1,
    }, 1.3, 1.7)],
    [-7681.04, tunnel(0xe6e1c8, 0xf3f1ea, iron, 1.1, 1.5)],
  ],
  '0107035': [
    [-7681.21, box({ wall: 0xe6e8ea, trim: 0xa0a3a9, door: 0xabadb4, lights: 0x35373c, hip: true, tile: 0x8f9297 }, 1.9, 1.5)],
    [-7680.09, tunnel(0xe6e8ea, 0xa0a3a9, iron, 0.9, 1.4)],
  ],
  '0104548': [
    [-7680.53, box({ wall: 0xdad6df, trim: 0xf6f6f3, door: 0xf1f1ee, lights: 0x35373c, hip: true, tile: 0x6c6e74 }, 1.6, 1.9)],
    [-7679.4, tunnel(0xdad6df, 0xf6f6f3, iron, 1.1, 1.5)],
  ],
  '0102857': [
    [-7679.76, box({ wall: 0x6b8466, trim: 0xe9e6ca, door: 0xcfd1ab, lights: 0x5f7f55, hip: true, tile: 0x716c62 }, 2.5, 1.9)],
    [-7678.61, tunnel(0x6b8466, 0xe9e6ca, iron, 1.2, 1.5)],
  ],
  '0098710': [
    [-7678.93, box({
      wall: 0xd6d6d4, trim: 0x8a9a94, door: 0xd0d0cc, hip: true, tile: 0x4c4e54, rail: 1, iron: 0x93a59f,
    }, 2, 1.6)],
    [-7677.87, tunnel(0xd6d6d4, 0x8a9a94, iron, 1.3, 1.5)],
  ],
  '0077407': [
    [-7678.12, box({
      wall: 0xc5b593, trim: white, door: white, lights: 0xcdbf9f, hip: true, tile: 0x71747a, rail: 1, iron,
    }, 2.4, 1.6)],
    [-7676.92, tunnel(0xc5b593, white, 0x3a3634, 1.1, 1.3)],
  ],
  '0067584': [
    [-7677.38, box({ wall: 0xb8a99e, trim: white, door: 0xd9d2c6, hip: true, tile: 0x45464c, rail: 1, iron: white }, 2.6, 1.7)],
    [-7675.91, tunnel(0xb8a99e, white, 0xdadada, 1.1, 1.5)],
  ],
  '0066461': [
    [-7676.66, box({ wall: 0xe9cbcb, trim: white, door: 0xe6c6c6, hip: true, tile: 0x5a5c62, rail: 1 }, 1.1, 1.6)],
    [-7675.26, tunnel(0xe9cbcb, white, iron, 1, 1.6)],
  ],
  '0065496': [
    [-7675.87, box({
      wall: 0xe1ddcc, trim: white, door: white, gable: 1, tile: 0x8a8478, glass: 0x4a4f55, rail: 1, iron: white,
    }, 2, 1.5)],
    [-7674.38, tunnel(0xe1ddcc, white, iron, 1.2, 1.3, { rail: 1, iron: white })],
  ],
  '0063593': [
    [-7675.16, box({ wall: 0xe6c8c8, trim: white, door: 0xf1f1ee, hip: true, tile: 0x4a4c52, rail: 1, iron: white }, 2, 1.8)],
    [-7673.77, tunnel(0xe6c8c8, white, iron, 1.3, 1.4)],
  ],
  '0064034': [
    [-7674.32, box({ wall: 0x9ea3a2, trim: white, door: 0xf1f1ee, hip: true, tile: 0x414248 }, 2, 1.7)],
    [-7672.99, tunnel(0xa6abaa, white, iron, 1.2, 1.3)],
  ],
  '0062765': [
    [-7673.57, box({
      wall: 0xcab58c, trim: white, door: 0xf1f1ee, hip: true, tile: 0x8c5e46, glass: 0x8a9098, rail: 1, iron,
    }, 2.4, 1.5)],
    [-7672.18, tunnel(0xcab58c, white, 0x3a3634, 1.4, 1.3)],
  ],
  '0075080': [[-7672.61, box({
    wall: 0xe1ddcd, trim: 0xf3f1ea, door: white, fascia: 0x5672a0, hip: true, tile: 0x4a4c54, rail: 1, iron,
    plants: [1.2],
  }, 2.4, 1.8)]],
  '0074070': [[-7672.18, box({ wall: 0xcbb38e, trim: 0xf3f1ea, door: 0xe3d6bd, hip: true, tile: 0x8c5e46 }, 1.6, 1.7)]],
  '0068988': [[-7670.84, box({
    wall: 0x7f818a, trim: 0xe9e6dc, door: 0xb9bcc0, lights: 0xc9ccd0, hip: true, tile: 0x3f4047,
  }, 2.6, 1.9)]],
  '0072192': [[-7670.49, box({
    wall: 0xdfdbca, trim: 0xf3f1ea, door: 0xbcb7a8, lights: 0xcfcabb, hip: true, tile: 0x909294, rail: 1,
    iron: 0xe9e9e5,
  }, 2.8, 1.8)]],
  // The north side wall of 0076376 starts at the same x.
  '0076376': [[-7669.36, box({ wall: 0xcbb689, trim: 0xf6f6f3, door: 0xe9e2cd, hip: true, tile: 0x7c766c }, 2.9, 1.9), 5304.24]],
  // The corner cottage at Sloat has no garage on Sylvan.
  '0046262': [[-7669.44, {
    wall: 0x93b1cd, trim: 0xf3f1ea, door: 0x93b1cd, garage: false, hip: true, tile: 0x9c5540,
    windows: [[2, 1.5], [1.3, 1.4]],
  }]],
}
