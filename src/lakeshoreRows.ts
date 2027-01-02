import type { RowFront } from './countryClub'

const iron = 0x2a2a2c
const white = 0xf1efe8

// One garage with a picture window over it, on a wall of its own.
const box = (front: Omit<RowFront, 'windows' | 'solo'>, span: number, height: number): RowFront =>
  ({ ...front, solo: true, windows: [[span, height], [span, height]] })

// The narrow half beside it: a gated tunnel to the stair under a small window.
const tunnel = (wall: number, trim: number, gate: number, span: number, height: number, more: Partial<RowFront> = {}) =>
  box({ wall, trim, door: wall, garage: false, gate, ...more }, span, height)

// A plain side wall of a low room, whose last metres, or with a negative
// length the first, stop below the roof line of the house.
const low = (wall: number, length: number, fall: number): RowFront =>
  box({ wall, trim: wall, door: wall, garage: false, blank: 1, cut: [length, fall] }, 1, 1)

// A side wall seen over a lower neighbour or down an alley.
const side = (wall: number) => low(wall, 1, 0)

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
  // Block 060750331004001 between Riverton and Middlefield Drives. Each
  // house was matched by its number: the address points of OpenStreetMap
  // put 8 to 92 Riverton and 7 to 95 Middlefield on these footprints, and
  // the numbers 40, 79 and 83 painted on the fronts agree.
  // Riverton Drive, east side, north to south. 1374528512905821,
  // 527648461561883, 462697311479303, 199843898619171, 827236471228806,
  // 1181058885674546, 924383348293792, 825840284689136, 734782447197259 and
  // 213335426919351. 0103406 and 0112599 are seen only along the row, in
  // the forward frames 1592618610931802 and 2764766623853711.
  '0109504': [[-7799.19, {
    wall: 0xc4d3bb, trim: 0xd3dfca, door: 0xa8bb90, bay: 1, hip: true, tile: 0x5e5f63, single: 1, gate: 0x9a9ca4,
    windows: [[1.4, 1.4], [1.9, 1.7]], shutters: 0xa8bb90, plain: -1, rail: 1, iron: 0xe6e8e2,
  }]],
  '0106107': [[-7800.07, {
    wall: 0xb0ab98, trim: 0xe9e6dc, door: 0xc9c2a8, frame: 0xb0ab98, bay: 1, hip: true, tile: 0x4a4b50, single: 1,
    gate: iron, windows: [[1.6, 1.5], [2.3, 1.7]], shutters: 0x6e6c5e, plain: 1,
  }]],
  '0106236': [[-7801.57, {
    wall: 0xc08e90, trim: 0xe6d9cc, door: 0xdcc0b4, lights: 0x5a5352, bay: 1, hip: true, tile: 0x8a5a50, single: 1,
    gate: 0x6a5a5a, windows: [[1.5, 1.4], [2, 1.6]], rail: 1, shelf: -1,
  }]],
  '0108349': [[-7802.39, {
    wall: 0xe9e6da, trim: 0xf3f1ea, door: 0xf1efe8, lights: 0x2c2d33, bay: 1, hip: true, tile: 0xa9acae, single: 1,
    gate: iron, windows: [[1.5, 1.5], [2.2, 1.7]],
  }]],
  '0111599': [[-7803.23, {
    wall: 0xd6c6cd, trim: 0xf3f1ea, door: 0xeeeadf, lights: 0x4a4a50, bay: 1, hip: true, tile: 0x3c3d44, single: 1,
    gate: iron, windows: [[1.3, 1.5], [2.2, 1.7]], shelf: -1,
  }]],
  '0099717': [[-7803.97, {
    wall: 0xd8d0a3, trim: 0xe9e3c3, door: 0xe9e4d0, bay: 1, hip: true, tile: 0x8a7f74, single: 1, gate: 0xb9bcc2,
    windows: [[1.4, 1.5], [1.8, 1.6]], glass: 0x3f4248, shutters: 0xe6e2d3, plain: 1,
  }]],
  // The grey house alone has its garage at the north end, under a gable.
  '0123104': [[-7805.4, {
    wall: 0x95979a, trim: white, door: 0xb9bcbf, lights: 0x4a4c52, bay: -1, gable: -1, end: 0xa9b2bb, tile: 0x4a4b50,
    single: -1, gate: 0xc9ccd0, windows: [[1.5, 1.5], [1.3, 1.5]], shutters: white, plain: -1, rail: -1,
  }]],
  // A roof deck behind the hip gives 40 Riverton its measured height.
  '0109095': [[-7805.44, {
    wall: 0x968a87, trim: white, door: 0x85756c, bay: 1, hip: true, drop: 1.8, tile: 0x77787c, single: 1, gate: iron,
    windows: [[1.5, 1.6], [2.2, 1.9]], glass: 0xc9cdd0,
  }]],
  '0105850': [[-7806.32, {
    wall: 0xa9adb5, lower: 0x977368, trim: white, door: 0x9da1a8, bay: 1, hip: true, tile: 0x6a6b70, single: 1,
    gate: iron, windows: [[1.2, 1.7], [1.9, 1.8]], rail: 1, twin: true, iron,
  }]],
  '0115278': [[-7806.99, {
    wall: 0x758a72, trim: 0xcfc6a8, door: 0x8a8470, fascia: 0x7e937b, bay: 1, single: 1, entry: 0x6e4a40,
    windows: [[1.3, 1.5], [1.9, 1.8]], shutters: 0x74786a, plain: 1,
  }]],
  '0101314': [[-7808.48, {
    wall: 0xc0ab92, lower: 0xb0a89c, trim: 0x7c4a52, door: 0xbfae98, bay: 1, hip: true, tile: 0x77797d, single: 1,
    gate: 0x6a6c74, windows: [[1.2, 1.5], [1.9, 1.6]], glass: 0xc9cdd0, rail: -1, iron: 0x7c4a52,
  }]],
  '0107113': [[-7808.62, {
    wall: 0xd6c8b2, trim: 0x54463f, door: 0xe3d9b8, lights: 0x3a3432, bay: 1, hip: true, tile: 0x45464c, single: 1,
    gate: iron, windows: [[1.4, 1.4], [2.3, 1.8]], shutters: 0x4f4340, plants: [0.5, 3.3],
  }]],
  '0110470': [[-7809.42, {
    wall: 0x979089, trim: 0xe6e3dc, door: 0xeeebe0, lights: 0x2f3036, bay: 1, hip: true, tile: 0x4b4c52, single: 1,
    gate: 0x8a8d95, windows: [[1.5, 1.5], [2.3, 1.5]],
  }]],
  '0113820': [[-7810.23, {
    wall: 0xd9d6c8, trim: 0xe6e3d6, door: 0xe3dcc8, bay: 1, hip: true, tile: 0x7d6450, single: 1, gate: iron,
    windows: [[1.5, 1.5], [1.8, 1.8]], plants: [0.5, 3.4],
  }]],
  '0104638': [[-7811.06, {
    wall: 0xc9c9c4, trim: white, door: 0xb9bfc4, bay: 1, hip: true, tile: 0x6a6c70, single: 1, gate: 0xc9ccd2,
    windows: [[1, 1.5], [1.1, 1.6]], rail: 1, iron: 0xe9e9e6,
  }]],
  '0103406': [[-7811.84, {
    wall: 0xc6bcaa, trim: white, door: 0xe0d8c6, bay: 1, hip: true, tile: 0x6a6560, single: 1, gate: iron,
    windows: [[1.1, 1.4], [1.6, 1.6]],
  }]],
  '0112599': [[-7812.53, {
    wall: 0x8c6e5c, trim: white, door: 0x85594e, lights: 0x5a4038, bay: 1, gable: 1, tile: 0x4f5055, single: 1,
    gate: iron, windows: [[1.1, 1.5], [1.6, 1.8]], shutters: 0x8c4a44, plain: 1,
  }]],
  // A third storey stands back from the eave of 80 Riverton.
  '0092188': [[-7813.37, {
    wall: 0xaaad9f, trim: white, door: 0xe9e8e3, frame: 0x9a9c98, fascia: 0x3f4046, bay: 1, drop: 3.1,
    third: [[2.8, 0.5]], single: 1, gate: iron, windows: [[1.3, 1.5], [1.9, 1.8]], shutters: white, plain: 1, rail: 1,
    plants: [1.9],
  }]],
  '0104551': [[-7814.15, {
    wall: 0xb8a791, trim: 0xe6e1d4, door: 0xc4b094, frame: 0xe9e4d6, bay: 1, hip: true, tile: 0x4d4e54, single: 1,
    gate: iron, windows: [[1.5, 1.4], [1.8, 1.7]], glass: 0x4a4e58, plants: [3.6],
  }]],
  '0112282': [[-7814.89, {
    wall: 0xcdc4b3, trim: white, door: 0xd9d0bd, bay: 1, hip: true, tile: 0x6e615a, single: 1, gate: 0x8a8d96,
    windows: [[1.2, 1.4], [1.4, 1.6]], rail: 1, iron: 0xe6e6e2,
  }]],
  // Middlefield Drive, west side, north to south. The garage halves of the
  // seven houses nearest Sloat stand 0.6 m forward of their gated tunnels.
  // The first five are seen only along the row, in the rear camera frames
  // 502759294411147, 288530339661855 and 877657503092094. The rest face
  // the side camera: 499127271282484, 5705336782810541, 161138725927697,
  // 176891487634860, 1062924797570621, 508123783705660, 134954405320246,
  // 2622515304714094 and 1112801569221648.
  '0074838': [
    [-7746.29, box({
      wall: 0xa8836a, trim: white, door: 0xeeeae0, lights: 0x55555a, bay: 1, hip: true, steep: true, tile: 0x8c6456,
    }, 1.5, 1.6)],
    [-7746.42, tunnel(0xa8836a, white, iron, 0.9, 1.4, { fascia: 0x8c6456 })],
  ],
  '0082171': [
    [-7747.11, box({
      wall: 0xd9c7cc, trim: white, door: 0xe9e4d6, lights: 0x5a5a60, bay: 1, hip: true, tile: 0x707276, rail: 1,
    }, 1.4, 1.7)],
    [-7747.21, tunnel(0xd9c7cc, white, 0x7a7c84, 0.8, 1.5, { fascia: 0x707276 })],
  ],
  '0075970': [
    [-7747.81, box({
      wall: 0xe0d8c0, trim: 0xeae6d6, door: 0xc4ad8c, bay: 1, hip: true, tile: 0x6a6c70, rail: 1, iron,
    }, 1.3, 1.6)],
    [-7747.91, tunnel(0xe0d8c0, 0xeae6d6, iron, 0.9, 1.4, { fascia: 0x6a6c70 })],
  ],
  '0079426': [
    [-7748.66, box({
      wall: 0xe3e0d6, trim: 0xf1efe8, door: 0x8a9aaa, lights: 0xc9d0d6, bay: 1, hip: true, tile: 0x6a6c70,
    }, 1.7, 1.7)],
    [-7748.74, tunnel(0xe3e0d6, 0xf1efe8, 0x5a6068, 0.9, 1.4, { fascia: 0x6a6c70 })],
  ],
  '0080263': [
    [-7749.46, box({
      wall: 0xe9e7e0, trim: white, door: 0xf1efe8, bay: 1, hip: true, tile: 0x6a6c70, shutters: 0x2c2d31, rail: 1,
      iron,
    }, 1.6, 1.7)],
    [-7749.6, tunnel(0xe9e7e0, white, iron, 0.9, 1.4, { shutters: 0x2c2d31, rail: 1, iron, fascia: 0x6a6c70 })],
  ],
  '0072414': [
    [-7750.18, box({
      wall: 0xb5afa8, trim: white, door: 0xe9e6e0, frame: 0xc9c2ba, bay: 1, hip: true, tile: 0x8a4a3c, rail: 1,
      iron: 0xd9dade,
    }, 1.6, 1.8)],
    [-7750.42, tunnel(0xb5afa8, white, 0x6a6c72, 1, 1.4, { fascia: 0x8a4a3c })],
  ],
  '0122023': [
    [-7751.22, box({ wall: 0xd2c88e, trim: 0xbd7474, door: 0xa9b9b0, bay: 1, hip: true, tile: 0x8a4a40 }, 2.2, 1.6)],
    [-7751.32, tunnel(0xd2c88e, 0xbd7474, 0x8a8d96, 1.1, 1.4, { fascia: 0x8a4a40 })],
  ],
  '0121818': [[-7752, {
    wall: 0xdedbd6, trim: 0xd3949f, door: 0xeadbd0, lights: 0x3f4046, bay: -1, hip: true, tile: 0x55575c, single: -1,
    gate: 0x8c8f99, windows: [[2, 1.5], [1.2, 1.4]], shutters: 0xd3949f, plain: -1, rail: -1, iron: 0xd9dade,
  }]],
  '0123928': [[-7752.88, {
    wall: 0xadb6c2, trim: 0xe6e6e2, door: 0xc9ccd0, bay: -1, hip: true, tile: 0x45474d, single: -1, gate: iron,
    windows: [[2.4, 1.8], [1.2, 1.4]], plants: [5.8],
  }]],
  // A tree hides the entry of the peach house.
  '0121510': [[-7753.76, {
    wall: 0xdcc6ac, trim: white, door: 0x6a5a50, bay: -1, hip: true, tile: 0x8a5446, single: -1, gate: iron,
    windows: [[2, 1.7], [1.1, 1.5]], plants: [4.6, 5.8],
  }]],
  '0121851': [[-7754.37, {
    wall: 0xb09a78, trim: white, door: 0x9c8a6c, lights: 0x3a3a3e, bay: -1, hip: true, tile: 0x77787c, single: -1,
    gate: iron, windows: [[1.2, 1.9], [0.9, 1.5]], rail: -1, iron,
  }]],
  '0122385': [[-7755.15, {
    wall: 0xe3e0d8, trim: 0xf1efe8, door: 0xe9e6dc, bay: -1, hip: true, tile: 0x9a9da0, single: -1, gate: 0xb9bcc2,
    windows: [[2.5, 1.7], [1.1, 1.5]], plants: [3.6, 5],
  }]],
  '0123159': [[-7756.04, {
    wall: 0x869e9c, lower: 0xd9d4c0, trim: 0xe6e2d0, door: 0x6a8a86, bay: -1, gable: -1, end: 0x7d9694,
    tile: 0x6e625c, single: -1, gate: 0xb9bcc2, windows: [[2.3, 1.8], [1.2, 1.5]], rail: -1, iron: 0xc9ccd0,
  }]],
  '0124283': [[-7756.97, {
    wall: 0xe9c9cb, trim: 0xf3e9e6, door: 0xf1dcdc, bay: -1, single: -1, gate: iron,
    windows: [[2.2, 1.4], [1, 1.3]], rail: -1, iron: 0xf1efe8, plants: [0.3, 3.4, 4.6, 6.6],
  }]],
  '0094552': [[-7757.66, {
    wall: 0xe6e6e2, trim: 0x86a4c8, door: 0xe3e0d6, bay: -1, hip: true, tile: 0x7a8572, single: -1, gate: iron,
    windows: [[2.2, 1.8], [1, 1.5]], plants: [0.3, 4.4, 6.9],
  }]],
  '0121472': [[-7758.23, {
    wall: 0xccb6b3, lower: 0x977368, trim: white, door: 0xe6dcd6, bay: -1, hip: true, tile: 0x7d6a60, single: -1,
    gate: 0x6a6c72, windows: [[2.2, 1.8], [1, 1.4]], glass: 0xb4b8bc,
  }]],
  '0123506': [[-7759.18, {
    wall: 0xd9d7b8, trim: 0xf1efe8, door: 0xe0dcb4, bay: -1, hip: true, tile: 0x5c5d60, single: -1, gate: 0x9da0a8,
    windows: [[2.5, 1.5], [1.3, 1.3]], glass: 0xc4c8c8, shelf: -1,
  }]],
  '0119178': [[-7759.88, {
    wall: 0xe9e7e0, lower: 0x977368, trim: 0xf1efe8, door: 0xe3e1da, bay: -1, hip: true, tile: 0x7d4438, single: -1,
    gate: 0xd9dade, windows: [[1.6, 1.7], [1.2, 1.4]], glass: 0xc9cbc8, rail: -1, iron: 0xe9e9e6,
  }]],
  '0122406': [[-7760.66, {
    wall: 0xdcdad2, trim: 0xeceae3, door: 0xf1efe8, bay: -1, hip: true, tile: 0xa4a8aa, single: -1, gate: 0xb4b6bc,
    windows: [[2.6, 1.8], [1.2, 1.5]], plants: [0.3, 6.9],
  }]],
  '0121560': [[-7761.36, {
    wall: 0xe6e2d3, trim: 0xf1efe8, door: 0xf1efe8, lights: 0x3a3c42, bay: -1, hip: true, tile: 0x7d4a3c, single: -1,
    gate: iron, windows: [[2, 1.5], [1.3, 1.5]], rail: -1, iron: 0xd9dadc, plants: [2.9, 6.6],
  }]],
  // 87 Middlefield, from the wall photograph cut from 1112560022583111,
  // which shows the number beside its gate.
  '0096731': [[-7762.16, {
    wall: 0xc4b08c, upper: 0xdcd0a8, trim: 0xe9e6dc, door: 0xdcd3a6, lights: 0x3a3c42, bay: -1, hip: true,
    tile: 0x5c5d60, single: -1, gate: iron, windows: [[2.1, 1.9], [1, 1.4]],
  }]],
  // Block 060750331004002, the north end of the next block west, between
  // Sloat Boulevard and the footway Emerald Lane. Riverton Drive, west
  // side, south to north, by house number: 31 is painted on the tan front
  // beside its door. 255517726271309, 484722825907385 and
  // 949852339108386 from the side camera, 240934627783616, 167699518596431,
  // 269337114903219 and 204538764607828 looking along the row. The garage
  // is the south half of every front but number 31.
  '0080460': [[-7828.07, {
    wall: 0xb8a98c, trim: 0xeeeae0, door: 0x70767b, fascia: 0x3a2f2c, bay: -1, hip: true, steep: true, tile: 0x2e2f33,
    single: 1, entry: 0x2b2826, windows: [[1.5, 1.5], [2.9, 1.7]], shelf: -1, rail: 1, plants: [0.5, 3.1, 7.4],
  }]],
  // From 27 north five footprints are stepped at mid-width. At 27 and 23
  // the entry half stands forward, at 15, 11 and 7 the garage half.
  '0082011': [
    [-7827.89, box({
      wall: 0xdfd9bc, trim: 0xe9eef0, door: 0xf1f0ec, lights: 0x8a9096, hip: true, tile: 0x74767a, rail: 1,
      shutters: 0xf0f2f2,
    }, 2, 1.5)],
    [-7826.88, tunnel(0xdfd9bc, 0xe9eef0, 0x1e1f22, 1.6, 1.5, {
      fascia: 0x74767a, shutters: 0xf0f2f2, shelf: 1, plants: [0.5, 3.4],
    })],
  ],
  '0080733': [
    [-7827.08, box({
      wall: 0xaab0a2, trim: 0xf0efe9, door: 0xf0efea, lights: 0x33363c, hip: true, tile: 0x505256, rail: 1,
    }, 1.9, 1.4)],
    [-7826.02, tunnel(0xaab0a2, 0xf0efe9, iron, 1.5, 1.4, { fascia: 0x505256, bay: 1, shelf: 1, plants: [0.5, 3.3] })],
  ],
  // The steep shingled roof over the garage half is drawn as a gable.
  '0074380': [[-7826, {
    wall: 0xddd5b8, trim: 0xf0eee6, door: 0xf0efea, bay: -1, gable: -1, end: 0x8a6c5c, tile: 0x8a6c5c, single: -1,
    gate: iron, windows: [[2, 1.8], [0.9, 1.5]], rail: -1, plants: [4, 6.6],
  }]],
  '0065107': [
    [-7825.15, box({ wall: 0xe4e4de, trim: 0xf3f3ef, door: 0xf0f0ec, gable: 1, tile: 0x4c4e52 }, 2.2, 1.8)],
    [-7825.43, tunnel(0xe4e4de, 0xf3f3ef, iron, 1.3, 1.5, { fascia: 0x4c4e52 })],
  ],
  '0076514': [
    [-7824.39, box({
      wall: 0x6f8560, lower: 0x977368, trim: 0xe9e9e4, door: 0x8f9686, lights: 0x5e646a, bay: 1, hip: true,
      tile: 0x4c4e52, fascia: 0x3c3e42, shutters: 0x2a2c30,
    }, 1.3, 1.6)],
    [-7824.68, tunnel(0x6f8560, 0xe9e9e4, 0x2a2c30, 0.7, 1.5, {
      lower: 0x977368, fascia: 0x3c3e42, shutters: 0x2a2c30, bay: 1,
    })],
  ],
  // The ground floor of the north half is hidden by a hedge.
  '0068312': [
    [-7823.64, box({
      wall: 0xd8d2d8, trim: 0xf1f0f2, door: 0xeeedf0, lights: 0x8a9096, bay: 1, gable: 1, tile: 0x8f7d66,
    }, 2.3, 1.7)],
    [-7823.93, box({ wall: 0xd8d2d8, trim: 0xf1f0f2, door: 0xd8d2d8, garage: false, fascia: 0x8f7d66 }, 1.5, 1.6)],
  ],
  // Springfield Drive, east side, north to south: five detached split-level
  // houses counted from the Sloat corner. The north half is a bedroom over
  // the garage, the south half a lower wing with one wide window, entered
  // from stairs at the side. 142896591143241, 312553710272860,
  // 504396647381709 and 3686513001476979.
  '0047232': [[-7877.91, {
    wall: 0xd8c98f, trim: 0x5a4a42, door: 0x6a5648, lights: 0x2e3238, fascia: 0x4a3c36, single: -1, wing: 1,
    shelf: -1, tile: 0x5a5350, windows: [[2, 1.4], [3, 1.6]], plants: [5.2, 7.6],
  }]],
  '0050288': [[-7879.03, {
    wall: 0xc9b9a0, trim: 0xe9e3d3, door: 0xc9b9a0, lights: 0x2e3238, bay: -1, single: -1, wing: 1, shelf: -1,
    tile: 0x8a8880, windows: [[2.2, 1.5], [2.6, 1.6]], plants: [5, 6.4, 7.8],
  }]],
  '0046775': [[-7880.17, {
    wall: 0xdfdac8, trim: 0xf0ede2, door: 0xf1f0ec, lights: 0x8a9096, single: -1, wing: 1, shelf: -1, tile: 0x6e6560,
    windows: [[2, 1.5], [2, 1.8]], plants: [4.6, 5.8, 8],
  }]],
  '0054159': [[-7881.08, {
    wall: 0xc6bca0, trim: 0xefece2, door: 0xf0efea, bay: -1, single: -1, wing: 1, tile: 0x8a8880,
    windows: [[2.4, 1.2], [2.2, 1.5]], plants: [3.9, 6.8],
  }]],
  // Red siding over the garage only. The rest is stucco.
  '0047931': [[-7882.35, {
    wall: 0xb9b3a0, upper: 0x8c5048, trim: 0xe6e3da, door: 0x8c5048, lights: 0x33363c, bay: -1, single: -1, wing: 1,
    tile: 0x8a8880, windows: [[2.3, 1.4], [2.6, 1.3]], plants: [5.4, 6.6, 7.8],
  }]],
  // Block 060750331004003, west of Springfield Drive between Sloat
  // Boulevard and Emerald Lane, counted from the Sloat corners. Everglade
  // Drive, east side, north to south. 3086768411550614, 313283566812881,
  // 462484878310138, 4049615365098668 and 296836862109643. Three detached
  // split-level houses with the wing on the north half, then two houses
  // of two full storeys over a pair of garages. The corner house comes
  // first: its wing stands a metre forward of its garage block.
  '0027592': [
    [-7952.7, box({
      wall: 0xc4ae9a, trim: 0x9a8060, door: 0xc4ae9a, garage: false, wing: 1, tile: 0x8a8880, plants: [0.9, 2.3, 3.7],
    }, 3.4, 1.6)],
    [-7951.78, box({
      wall: 0xc4ae9a, upper: 0xa5875c, trim: 0x5f5a52, door: 0xc7a983, fascia: 0xb39a78, bay: 1, brick: 0x8c5244,
    }, 2.3, 1.5)],
  ],
  '0045232': [[-7953.73, {
    wall: 0xdedccb, trim: 0x8797ab, door: 0xe4e2d6, fascia: 0xe9e7dc, bay: 1, single: 1, wing: -1, shelf: 1,
    tile: 0x8a8880, windows: [[2.6, 1.6], [2, 1.4]], plants: [1, 2.4, 3.8, 8.6],
  }]],
  '0047561': [[-7954.88, {
    wall: 0xcfc7b6, trim: 0xe8e3d6, door: 0xbfb7a6, lights: 0x33363c, single: 1, wing: -1, gable: 1, tile: 0x55565a,
    windows: [[2, 1.8], [1.4, 1.6]], rail: 1, twin: true, iron,
  }]],
  // Number 20 is on the grey wall beside its stairs.
  '0045355': [[-7955.91, {
    wall: 0x9ea39c, upper: 0xa3b0b6, trim: 0xe9ebe8, door: 0xb4bcc0, frame: 0x6f767c, bay: 1, single: 1, wing: -1,
    shelf: 1, tile: 0x4a4c52, windows: [[2.4, 1.6], [2, 1.5]], shutters: 0x747b82, plain: 1,
  }]],
  '0097954': [[-7957.11, {
    wall: 0x9a6c50, lower: 0xd2bd9e, upper: 0xd2bd9e, trim: 0xe9e4d6, door: 0x85583f, fascia: 0x7a4f42, bay: -1,
    hip: true, tile: 0x5c4a44, brick: 0x8c5244, windows: [[2.2, 1.5], [2.4, 1.5]],
  }, 5305.01]],
  '0091820': [[-7958.08, {
    wall: 0xd6b8a6, trim: 0xebe5da, door: 0xeae4d8, lights: 0x2e3238, bay: -1, brick: 0x8c5244, glass: 0x4a4f57,
    windows: [[2.4, 1.5], [2, 1.4]],
  }]],
  // Springfield Drive, west side, the two houses next to Emerald Lane,
  // south to north: 33 is on the green one. 162361639140849 and
  // 1050362872119554. The wing is the south half of each.
  '0049505': [[-7905.23, {
    wall: 0xa7ae9a, trim: 0xeceee8, door: 0xcfc4b2, lights: 0x3a3f46, single: 1, wing: -1, shelf: 1, tile: 0x8a8880,
    windows: [[2.2, 1.5], [2.3, 1.4]], plants: [1.6, 3],
  }]],
  '0049650': [[-7904.14, {
    wall: 0xd5c49c, trim: 0xeeeadc, door: 0xe6dfcc, lights: 0x33363c, bay: 1, single: 1, wing: -1, rail: 1,
    tile: 0x8a8880, windows: [[2.6, 1.5], [1.6, 1.8]], plants: [2.4, 3.6],
  }]],
  // Block 060750331004004, the same ground from Emerald Lane south to
  // Ocean Avenue. Everglade Drive, east side, north to south, from the ten
  // side frames 2883666865284989 to 474857063850241. Each frame is filed
  // one house south of the house in its middle, so the row was fixed by
  // the lane at one end and by footprint shape: the stepped front of
  // 0100600 and the twin plans of 0085913 and 0084516. Eight houses of
  // two full storeys over a pair of garage doors come first.
  '0069975': [[-7959.43, {
    wall: 0xd6cbb0, upper: 0xdcd3bb, trim: 0xefeadb, door: 0xe2dac4, bay: -1, brick: 0x8c5244, glass: 0x3a3d44,
    windows: [[2.7, 1.6], [1.9, 1.6]], plants: [4.3, 8.1],
  }]],
  '0072001': [[-7960.5, {
    wall: 0xdcc0c6, trim: 0xf3f0f0, door: 0xe9d6da, lights: 0x2e3238, shelf: -1, hip: true, tile: 0x3f4249,
    windows: [[2.7, 1.5], [2.5, 1.5]], plants: [3.9, 7.4],
  }]],
  // The yellow bay stands 1.3 m forward of the half sided in white.
  '0100600': [
    [-7961.88, box({
      wall: 0xd8cc9c, trim: 0xf1efe8, door: 0xe0d6a8, lights: 0x2e3238, bay: 1, fascia: 0xe6dfc0,
    }, 2.4, 1.5)],
    [-7961.04, box({
      wall: 0xe6e4dc, lower: 0xd8cc9c, trim: 0xf1efe8, door: 0xe0d6a8, lights: 0x2e3238, hip: true, tile: 0x6b5a4c,
    }, 2.4, 1.5)],
  ],
  '0050892': [[-7962.67, {
    wall: 0xbab2a6, trim: 0xd9d3c8, door: 0xcac2b4, bay: -1, gable: -1, end: 0xc4bcb0, tile: 0x5a5350,
    glass: 0x2e3034, windows: [[2.7, 1.4], [2.8, 1.4]], plants: [4.2, 8],
  }]],
  '0044704': [[-7964.2, {
    wall: 0xc2ae96, trim: 0xf0ede4, door: 0xd2c3aa, lights: 0x2e3238, bay: -1, shelf: -1, fascia: 0xc9b8a0,
    windows: [[2.5, 1.5], [2.8, 1.5]], plants: [4],
  }]],
  '0093444': [[-7965.06, {
    wall: 0xd5cab6, lower: 0x86726a, trim: 0xf1efe8, door: 0xe4ddcd, lights: 0x33363c, bay: -1,
    windows: [[2.4, 1.5], [1.9, 1.5]], plants: [4.1, 8],
  }]],
  '0098357': [[-7965.75, {
    wall: 0x7c8b7c, trim: 0xeeeee6, door: 0xa6b2a4, lights: 0x33363c, bay: -1, hip: true, steep: true,
    tile: 0x3f434c, shutters: 0xe6e1d2, plain: -1, rail: 1, iron: 0xe9e6dc, windows: [[2.4, 1.7], [1.3, 1.8]],
  }]],
  '0041978': [[-7967.28, {
    wall: 0xe2d6ca, lower: 0xd9b9a6, trim: 0xf1efe8, door: 0xf0ece4, bay: 0, brick: 0x8c4a40,
    windows: [[2.7, 1.4], [2.9, 1.4]],
  }]],
  // Two lower houses of one plan: a wing with one wide window, and 2.6 to
  // 2.8 m behind it a block over a single garage.
  '0085913': [
    [-7967.42, box({
      wall: 0x8aa084, trim: 0xe9ebe4, door: 0x8aa084, garage: false, gable: 1, end: 0x8aa084, tile: 0x6e6258,
    }, 2.6, 2)],
    [-7965.36, box({
      wall: 0x8aa084, trim: 0xe9ebe4, door: 0xeeeeea, lights: 0x33363c, hip: true, tile: 0x6e6258,
    }, 1.5, 1.4)],
  ],
  '0084516': [
    [-7968.86, box({
      wall: 0x80524a, trim: 0xf0efea, door: 0x80524a, garage: false, fascia: 0xe9e9e6, brick: 0x8c4a40,
    }, 2.8, 1.7)],
    [-7966.51, box({ wall: 0xc6bcaa, trim: 0xf0efea, door: 0xeeeeea, lights: 0x33363c, fascia: 0xe9e9e6 }, 1.3, 1.5)],
  ],
  // Springfield Drive, west side, north to south from Emerald Lane. Every
  // footprint is stepped: a wing without a garage, and a block over the
  // garage beside it. The wing is the south wall of each and stands
  // forward, except at number 63, where the block stands forward instead.
  // No other footprint in the row is stepped that way, which fixes the
  // count; 83 is painted on the half-timbered house four doors south.
  // 162361639140849, 575628786677733, 519289442432386, 943588876454664,
  // 333260111568921 and 505755500609567. 465889267826794 is filed 50 m
  // south of the houses it shows, 63 and its neighbours.
  '0086559': [
    [-7906.64, box({
      wall: 0xc4b596, trim: 0xe6dfcd, door: 0xc4b596, garage: false, gable: 1, end: 0xc4b596, tile: 0x6b5a4c,
      plants: [1.2, 2.6, 4],
    }, 2.6, 1.7)],
    [-7908.53, box({
      wall: 0xc4b596, trim: 0xe6dfcd, door: 0xc9c0ac, frame: 0x9c4a40, shutters: 0x9c4a40, shelf: 1, hip: true,
      tile: 0x6b5a4c, fascia: 0x9c4a40,
    }, 1.3, 1.4)],
  ],
  '0081507': [
    [-7907.25, box({
      wall: 0x8b8c8e, trim: 0xf0efea, door: 0x8b8c8e, garage: false, wing: 1, tile: 0x7a7d82, plants: [1.5, 3.2],
    }, 2.2, 1.6)],
    [-7909.63, box({ wall: 0xc2b9a4, trim: 0x6f7680, door: 0xc9c1ae, fascia: 0x6f7680 }, 1.5, 1.5)],
  ],
  '0083089': [
    [-7909.4, box({
      wall: 0xd6c8a6, trim: 0xf3f2ee, door: 0xd6c8a6, garage: false, wing: 1, tile: 0x7d8086, plants: [1, 2.4, 3.8],
    }, 2.6, 1.7)],
    [-7911.67, box({
      wall: 0xd6c8a6, trim: 0xf3f2ee, door: 0xddd2b6, shutters: 0xf0efe8, shelf: 1, hip: true, tile: 0x7d8086,
    }, 1.1, 1.3)],
  ],
  '0030155': [
    [-7909.13, box({
      wall: 0x8c8f99, trim: 0xeeeeea, door: 0xe9e9e6, frame: 0x626a7c, bay: 1, fascia: 0xeeeeea,
    }, 2.4, 1.3)],
    [-7910.32, box({
      wall: 0x8c8f99, trim: 0xeeeeea, door: 0x8c8f99, garage: false, wing: 1, tile: 0xb4b7bd, plants: [1, 2.4],
    }, 2.5, 1.6)],
  ],
  '0086488': [
    [-7911.4, box({
      wall: 0x5f6576, trim: 0xe9eaee, door: 0x5f6576, garage: false, wing: 1, tile: 0x8a8d92, plants: [0.8],
    }, 2.6, 1.6)],
    [-7914.06, box({
      wall: 0x5f6576, trim: 0xe9eaee, door: 0x4a3a34, gable: 1, end: 0x5f6576, tile: 0x8a8d92,
    }, 1.2, 1.4)],
  ],
  '0103719': [
    [-7912.67, box({
      wall: 0x9a987a, trim: 0xf0efe8, door: 0x9a987a, garage: false, hip: true, steep: true, tile: 0x3c3d42,
      plants: [1.2, 3.2],
    }, 2.7, 1.8)],
    [-7915.13, box({
      wall: 0x9a987a, trim: 0xf0efe8, door: 0x9a987a, frame: 0x4a4c40, lights: 0x4a4c40, shutters: 0x55584a,
      shelf: 1, gable: 1, end: 0x9a987a, tile: 0x3c3d42,
    }, 1.2, 1.4)],
  ],
  '0089984': [
    [-7913.56, box({
      wall: 0xd6ca82, trim: 0x4a4c50, door: 0xd6ca82, garage: false, wing: 1, tile: 0x6b5a4c, fascia: 0xe9e6d6,
      plants: [1, 2.8],
    }, 2.3, 1.9)],
    [-7916.13, box({
      wall: 0xd6ca82, trim: 0xe9e6d6, door: 0xd6ca82, gable: 1, end: 0xa9c0a8, tile: 0x6b5a4c,
    }, 1.3, 1.5)],
  ],
  '0084460': [
    [-7914.69, box({
      wall: 0x8a8779, lower: 0x5e4e44, trim: 0xf1f1ee, door: 0x8a8779, garage: false, gable: 1, end: 0x8a8779,
      tile: 0x5a4e48,
    }, 2.6, 1.6)],
    [-7916.38, box({
      wall: 0x8a8779, trim: 0xf1f1ee, door: 0xeeeeea, lights: 0x2e3238, gable: 1, end: 0x8a8779, tile: 0x5a4e48,
    }, 1.8, 1.5)],
  ],
  '0075147': [
    [-7915.58, box({
      wall: 0xd5cfbc, lower: 0xb5aea2, trim: 0xf3f2ee, door: 0xb5aea2, garage: false, wing: 1, tile: 0x5a5350,
      plants: [1, 2.4, 3.8],
    }, 2.6, 1.5)],
    [-7917.18, box({
      wall: 0xb5aea2, trim: 0xf3f2ee, door: 0xeeeeea, lights: 0x2e3238, shutters: 0xf1f0ec, shelf: 1,
      fascia: 0xe9e6dc,
    }, 1.2, 1.4)],
  ],
  // Block 060750331004007 between Gellert Drive and Morningside Drive.
  // Morningside Drive, west side, north to south. The side frames of the
  // 2016 drive show two houses each and overlap by one, and the row was
  // counted from both ends: four houses from Sloat Boulevard in the
  // forward frames 468756511067924 and 163589879015689, and the low
  // corner house on Ocean Avenue in 1194918624279497. The row faces east,
  // so the first half of each front is the south one.
  '0067766': [[-8275.05, {
    wall: 0x9b9b99, trim: 0xf1f1ee, door: 0xf0f0ee, bay: 0, gables: true, end: 0xb9b9b6, tile: 0x5c5450,
    brick: 0x9c4a3c, windows: [[1.5, 1.6], [1.5, 1.6]],
  }]],
  '0061138': [[-8275.4, {
    wall: 0x9da272, upper: 0xb35a2e, trim: 0xf0ecd8, door: 0xa5a980, bay: 1, rail: -1, hip: true, tile: 0x5a4a40,
    windows: [[1.6, 1.7], [2, 1.4]], plants: [0.6, 4.1, 7.6],
  }]],
  '0064708': [[-8276.92, {
    wall: 0x8e6a48, trim: 0xf1efe8, door: 0x7c5a42, bay: 1, shutters: 0xf1efe8, plain: 1, brick: 0x9c4a3c,
    windows: [[1.6, 1.6], [2.2, 1.5]],
  }]],
  // 168874341793459 to 516060449757978. The grey house is stepped, and its
  // wider north wall carries the window box over one garage door.
  '0091784': [[-8277.52, box({
    wall: 0xa8adb4, trim: 0xf1f1ee, door: 0xeeeeec, frame: 0x5a5d63, bay: 1, fascia: 0xf1f1ee, plants: [0.5, 5.5],
  }, 2.8, 1.6)]],
  '0095732': [[-8279.01, {
    wall: 0xa89b8d, trim: 0xefe9df, door: 0xb3a596, lights: 0x4a4240, bay: 1, hip: true, steep: true, tile: 0x6c4038,
    rail: -1, iron, windows: [[1.1, 1.7], [2.6, 1.6]], plants: [4],
  }]],
  // Two split-level houses: boards over one garage on the south, a low
  // wing with a picture window on the north.
  '0057499': [[-8280.02, {
    wall: 0xb7a595, upper: 0xae9884, trim: 0xf0ece4, door: 0xc0ae9a, lights: 0x3a3436, single: -1, bay: -1, wing: 1,
    tile: 0xb8b2a8, windows: [[2, 1.1], [2.4, 1.6]], plants: [5, 6, 7],
  }]],
  '0033545': [[-8280.92, {
    wall: 0xa3a294, upper: 0xa7a99a, trim: 0xd5d2c4, door: 0x9b998d, single: -1, bay: -1, wing: 1, tile: 0xaeada2,
    windows: [[1.8, 1.2], [2.2, 1.5]], plants: [5.2],
  }]],
  // Three stepped fronts: the north wall stands a metre forward, and each
  // wall has its own garage door.
  '0055471': [
    [-8281.39, box({
      wall: 0xdad7ce, trim: 0xf3f2ee, door: 0xe8e5db, lights: 0x33363c, gable: 1, end: 0xcdcdc8, tile: 0x6e6a66,
    }, 2.6, 1.6)],
    [-8282.37, box({ wall: 0xdad7ce, trim: 0xf3f2ee, door: 0xe8e5db, lights: 0x33363c, fascia: 0xe6e4dc }, 1.5, 1.5)],
  ],
  '0056652': [
    [-8282.31, box({
      wall: 0xb3a89c, trim: 0x4f4a48, frame: 0xd8d0c2, door: 0xd9d2c4, lights: 0x2e3034, fascia: 0xc4baac,
    }, 2.6, 1.5)],
    [-8283.25, box({
      wall: 0xb3a89c, trim: 0x4f4a48, frame: 0xd8d0c2, door: 0xd9d2c4, lights: 0x2e3034, fascia: 0xc4baac,
    }, 1.8, 1.4)],
  ],
  '0054826': [
    [-8283.27, box({
      wall: 0xdbd6ca, trim: 0x2f2d2d, frame: 0xf1efe8, door: 0xe9e5d9, lights: 0x2e3034, fascia: 0xf1efe8,
    }, 2.8, 1.5)],
    [-8284.3, box({
      wall: 0xdbd6ca, trim: 0x2f2d2d, frame: 0xf1efe8, door: 0xe9e5d9, lights: 0x2e3034, fascia: 0xf1efe8,
    }, 2, 1.4)],
  ],
  // 457250565568908 and 2991780861105612 for the boarded house with two
  // iron balconies, 1194918624279497 for the two houses south of it. The
  // dark grey house had building work under way in 2016.
  '0089497': [[-8287.62, {
    wall: 0xb9b4a6, trim: 0xe9e6dc, door: 0xe6e1d2, bay: 1, gable: 1, end: 0xc9c5b8, tile: 0x6a625c, rail: -1,
    twin: true, iron: 0x5a5c62, shutters: 0x8a8d94, windows: [[1.3, 1.5], [1.6, 1.5]],
  }]],
  '0042697': [[-8288.74, {
    wall: 0x5f6368, trim: 0xf1f1ee, door: 0xe4e8f0, frame: 0x3848a0, bay: 1, windows: [[1.9, 1.9], [2.2, 1.7]],
  }]],
  '0075123': [[-8289.74, {
    wall: 0xe2dbce, trim: 0xf1efe8, door: 0xe8e3d7, fascia: 0x8e7c7a, brick: 0x8c4a40, rail: -1, twin: true,
    iron: 0xe6e1d6, windows: [[2.4, 1.5], [2.4, 1.5]],
  }]],
  // Gellert Drive, east side, north to south from the cul-de-sac: side
  // frames 892697478240365, 167280808640899 and 311568787020893. The row
  // faces west, so the first half of each front is the north one. These
  // houses are detached and wider than a row house.
  '0026131': [[-8335.48, {
    wall: 0x3e4049, trim: 0xf1f1ee, door: 0x3e4049, garage: false, hip: true, drop: 1.4, tile: 0x6a6a6c,
    windows: [[2.6, 1.5], [3.4, 1.5]], plants: [0.8, 2.3, 3.8, 5.3, 6.8, 8.3],
  }]],
  // The block over the garage, then the first face of its canted bay.
  '0023719': [
    [-8336.67, box({
      wall: 0xe4dfd2, trim: 0xe9e4d6, door: 0xdccfa6, frame: 0xbfb394, glass: 0x34363c, hip: true, steep: true,
      tile: 0x7c3c38,
    }, 2.3, 1.7)],
    [-8336.47, box({
      wall: 0xe4dfd2, trim: 0x3a3a40, door: 0xe4dfd2, garage: false, glass: 0x4a4e58, hip: true, steep: true,
      tile: 0x7c3c38, fascia: 0xe9e4d6,
    }, 1.9, 1.6)],
  ],
  // The gabled wing stands 2.6 m forward of the block over the garage.
  '0019379': [
    [-8334.55, box({
      wall: 0x9c8f80, trim: 0xf1efe8, door: 0xa89a8a, lights: 0x3c3a3a, hip: true, tile: 0x5c5a5c,
    }, 1.8, 1.4)],
    [-8337.81, box({
      wall: 0x9c9080, trim: 0xf1efe8, door: 0x9c9080, garage: false, gable: 1, end: 0x9c9080, tile: 0x5c5a5c,
      plants: [1.5, 3.6],
    }, 3.2, 1.8)],
  ],
  '0024403': [[-8340.41, {
    wall: 0xaac6bd, trim: 0xf3f3f0, door: 0xf0f0f2, frame: 0x5a7fc0, lights: 0x5a7fc0, single: -1, rail: -1,
    iron: 0xf0f0f0, windows: [[1.7, 1.5], [3, 1.9]], plants: [4.4, 7.8],
  }]],
  '0022351': [[-8340.96, {
    wall: 0xa8a48e, lower: 0x8c5a4e, trim: 0xf0efe8, door: 0xb5b09a, single: -1, bay: -1, gables: true,
    end: 0xa8a48e, tile: 0x5a5a5e, windows: [[1.4, 1.7], [1.8, 1.5]], plants: [6.2, 8.4],
  }]],
  // Block 060750331004008, between Morningside and Clearfield Drives.
  // Morningside Drive, east side, north to south, from the side camera of
  // the 2016 drive: 192893649341376, 1621028051439822, 242340077642538,
  // 2967537880126917, 2633351646957683, 826590951266641, 236660924910494
  // and 785237062368431, with 782706859279794 looking south. The four
  // split-level houses are the four lowest footprints, which fixes the count.
  '0061236': [[-8252.03, {
    wall: 0xe0a78f, upper: 0xcd8c6a, trim: white, door: 0xe9b5a0, frame: white, bay: -1, shutters: white,
    plain: -1, windows: [[2.7, 1.5], [1.5, 1.5]], plants: [0.3, 4.1, 7.8],
  }]],
  '0048706': [
    [-8253.7, box({
      wall: 0xd6d3cc, trim: 0xf1f1ee, door: 0xe6e4de, lights: 0x2f3450, fascia: 0x5a5c60, shelf: 1,
    }, 2, 1.5)],
    [-8253.44, box({ wall: 0xd6d3cc, trim: 0xf1f1ee, door: 0xe6e4de, lights: 0x2f3450, fascia: 0x5a5c60 }, 1.8, 1.5)],
  ],
  '0091649': [[-8254.15, {
    wall: 0xcdc4a0, trim: white, door: 0xc9be98, bay: 0, hip: true, tile: 0x6e5e50, brick: 0x9c4a3c,
    windows: [[2.6, 1.4], [2.6, 1.4]],
  }]],
  '0093831': [[-8255.27, {
    wall: 0xd6d0c4, trim: white, door: 0xeeece6, hip: true, tile: 0x7a4c42, rail: 1,
    windows: [[2, 1.5], [1.2, 1.8]],
  }]],
  '0094195': [[-8256.4, {
    wall: 0xa88a76, trim: white, door: 0xc9ad98, frame: white, bay: 0, brick: 0xb48464,
    windows: [[2.4, 1.5], [2.6, 1.5]], plants: [0.5],
  }]],
  // Split-level: a low wing with a shuttered picture window on the north,
  // grey boards over one garage on the south.
  '0046732': [[-8256.96, {
    wall: 0xe9e7e2, upper: 0xb6b6b4, trim: 0xf3f2ee, door: 0xaaa9a6, single: 1, bay: 1, wing: -1, tile: 0x6e6f72,
    shutters: 0x8c9aa6, plain: 1, windows: [[2.6, 1.5], [2, 1.6]], plants: [1.2, 3.4],
  }]],
  '0048653': [[-8258.03, {
    wall: 0xa4ae5c, trim: 0x6f7a34, door: 0xe6e2c0, frame: 0x8a9440, glass: 0x2a2c30, single: 1, wing: -1,
    tile: 0x98a256, rail: 1, iron, shutters: 0x8e9a4a, plain: -1, windows: [[2.2, 1.4], [1.4, 1.8]], plants: [5, 8.4],
  }]],
  '0048065': [[-8259.77, {
    wall: 0xe6cda6, trim: 0x34353a, door: 0x66283c, frame: white, fascia: white, brick: 0xb08062,
    windows: [[2.6, 1.5], [2.4, 1.5]],
  }]],
  '0066575': [[-8260.4, {
    wall: 0xe4e2dc, trim: 0x2c3048, door: 0xf1f1ee, lights: 0x262a3a, bay: 0, brick: 0x9c4a3c,
    windows: [[2.4, 1.4], [2.4, 1.4]],
  }]],
  // Two walls under one steep dark roof: a bay on the north, an iron
  // balcony on the south.
  '0067079': [
    [-8261.36, box({
      wall: 0xb5b3b6, trim: white, door: 0xe6e2d4, frame: 0x4a5068, lights: 0x3a3e4c, bay: 1, hip: true, steep: true,
      tile: 0x3e4046,
    }, 2.4, 1.6)],
    [-8261.74, box({
      wall: 0xb5b3b6, trim: white, door: 0xe6e2d4, frame: 0x4a5068, lights: 0x3a3e4c, rail: 1, iron, hip: true,
      steep: true, tile: 0x3e4046,
    }, 1.1, 1.9)],
  ],
  '0043739': [[-8262.34, {
    wall: 0x9dce92, upper: 0x93c98a, trim: white, door: 0xf1f1ee, lights: 0x30343c, single: 1, bay: 1, wing: -1,
    tile: 0x8fb588, windows: [[2.6, 1.5], [2, 1.3]], plants: [0.6, 2.2, 3.8],
  }]],
  '0051200': [[-8263.13, {
    wall: 0xc9c4b6, upper: 0xa89c8e, trim: white, door: 0xa5a29c, lights: 0x4a4c50, single: 1, bay: 1, wing: -1,
    tile: 0x77787a, shutters: 0xe9e6de, plain: -1, windows: [[2.4, 1.6], [1.6, 1.4]], plants: [5.2, 8.2],
  }]],
  // White in 2016. Dark with an iron balcony in 811247396177948, 2019.
  '0093769': [[-8264.68, {
    wall: 0x5e6862, upper: 0x56605a, trim: 0xe9e9e4, door: 0x5a5e60, bay: -1, rail: 1, iron, brick: 0x9c4a3c,
    windows: [[2.2, 1.5], [1.3, 1.8]],
  }]],
  // Beige in 2016. Yellow over cream in the 2024 panoramas from Ocean
  // Avenue, 1061507235482489 and 839089018342295, which alone show 0074004.
  '0086389': [[-8265.94, {
    wall: 0xd6a63c, lower: 0xd8cfae, trim: white, door: 0xddd3b4, bay: -1, hip: true, tile: 0x8a4a3c,
    brick: 0x9c4a3c, windows: [[2.4, 1.5], [2.2, 1.5]],
  }]],
  '0074004': [[-8266.58, {
    wall: 0xd9d7d0, lower: 0xd9d0aa, trim: white, door: 0xd6cca6, bay: 0, gable: 0, end: 0xd9d7d0, tile: 0x8a8880,
    shutters: 0x33363c, windows: [[1.7, 1.4], [1.9, 1.4]],
  }]],
  // Clearfield Drive, west side, north to south, from the panoramas of
  // October 8, 2026: 1604762288052489, 1678299387628463, 1687617066365467,
  // 1640723684203654, 1803400260862961, 1453695016900371, 1594147336083224,
  // 1099019889549190, 1844646680293663 and 29523116360710615. The first half
  // of each front is its south half. 0064338 keeps its own wall photograph.
  '0083973': [[-8200.32, {
    wall: 0x705f50, trim: 0xeae7e0, door: 0x6c625a, lights: 0xd27c3c, bay: 0, brick: 0xa04c38,
    windows: [[2.6, 1.5], [2.6, 1.5]],
  }]],
  // The south wall is too narrow for the garage door under its balcony.
  '0097405': [
    [-8201.74, box({
      wall: 0x9b9b9d, trim: 0xf1f1ee, door: 0x9b9b9d, garage: false, rail: 1, iron: white, hip: true, steep: true,
      tile: 0x4a4c50,
    }, 1, 1.7)],
    [-8201.39, box({ wall: 0x9b9b9d, trim: 0xf1f1ee, door: 0xa9adb3, hip: true, steep: true, tile: 0x4a4c50 }, 2.2, 1.7)],
  ],
  '0089794': [[-8202.54, {
    wall: 0x8c93a2, trim: 0xf0f0ee, door: 0x8e949c, lights: 0x4a4e58, gable: 0, end: 0x8c93a2, tile: 0x6a6c70,
    windows: [[1.6, 1.4], [2.4, 1.5]],
  }]],
  // Four houses stand in two parts: the garage under the taller south part,
  // and a low wing standing 2.5 to 3 m forward on the north.
  '0087946': [
    [-8207.33, box({
      wall: 0xb5ac9e, trim: white, door: 0xcfd2d2, frame: white, gable: 1, end: 0xe4e2dc, tile: 0x6b4c38,
      shutters: 0xe4e0d4,
    }, 1.5, 1.5)],
    [-8203.79, box({
      wall: 0xd6cdb8, trim: white, door: 0xd6cdb8, garage: false, wing: 1, tile: 0x6b4c38, brick: 0x9a4a3c,
      plants: [3.4],
    }, 2.3, 1.5)],
  ],
  '0080432': [
    [-8208.4, box({
      wall: 0x50697c, trim: 0xf1f1ee, door: 0xc4c8cc, gable: 1, end: 0x50697c, tile: 0x3c3e44, rail: 1,
    }, 1.2, 1.9)],
    [-8204.97, box({
      wall: 0x4c6676, trim: 0xf1f1ee, door: 0x4c6676, garage: false, wing: 1, tile: 0x3c3e44,
      plants: [0.8, 2.3, 3.8],
    }, 2.6, 1.7)],
  ],
  '0064052': [[-8206.47, {
    wall: 0x4a4c50, upper: 0x43454a, trim: 0x2a2b2e, door: 0x6b3420, glass: 0x3a4048, bay: 1,
    windows: [[2.2, 1.4], [2.8, 1.5]],
  }]],
  '0048320': [
    [-8205.83, box({ wall: 0xe6deb8, trim: 0xf3f2ee, door: 0xe2dcc6 }, 2.4, 1.5)],
    [-8207.14, box({ wall: 0xe6deb8, trim: 0xf3f2ee, door: 0xe9e6dc, lights: 0x3a3d44 }, 1.6, 1.5)],
  ],
  '0063853': [[-8208.48, {
    wall: 0xd2b3b4, trim: 0xf3efec, door: 0xd9c6c2, bay: 0, gable: 1, end: 0xcfaeb0, tile: 0x8a7f7c, brick: 0xa8503c,
    windows: [[1.8, 1.4], [2.6, 1.5]], plants: [0.4],
  }]],
  '0066141': [[-8209.62, {
    wall: 0x9a9a9f, trim: 0xf1f1ee, door: 0x9fb2b0, bay: 1, glass: 0x30343a,
    windows: [[2.4, 1.6], [2.8, 1.8]],
  }]],
  '0103353': [
    [-8213.41, box({ wall: 0xe0b356, trim: 0xf0e6c8, door: 0xe2d6b0, hip: true, steep: true, tile: 0x5a5248 }, 1.4, 1.6)],
    [-8210.09, box({
      wall: 0xdfae50, trim: white, door: 0xdfae50, garage: false, hip: true, steep: true, drop: 1.6, tile: 0x5a5248,
      plants: [0.6],
    }, 2.2, 1.5)],
  ],
  '0087881': [
    [-8211.4, box({
      wall: 0x8c9886, trim: 0xdcdcd0, door: 0x8c9886, garage: false, wing: 1, tile: 0x6a6c66,
      plants: [0.9, 2.4, 3.9],
    }, 2.6, 1.5)],
    [-8214.66, box({
      wall: 0x6f7d6c, trim: 0xdcdcd0, door: 0x4a3a2e, gable: 1, end: 0x6f7d6c, tile: 0x6a6c66,
      shutters: 0xb5ad98,
    }, 1.3, 1.5)],
  ],
  // Stepped: blue boards over a white garage storey on both walls.
  '0087168': [
    [-8211.56, box({
      wall: 0x8cc2ea, lower: 0xe2e2e0, trim: 0xf3f3f0, door: 0xf4f4f2, frame: 0xbfc0c0, glass: 0x3a3e48, bay: 1,
    }, 2.8, 1.5)],
    [-8212.49, box({
      wall: 0x8cc2ea, lower: 0xe2e2e0, trim: 0xf3f3f0, door: 0xf4f4f2, frame: 0xbfc0c0, glass: 0x3a3e48, bay: 1,
    }, 1.9, 1.4)],
  ],
  '0093084': [[-8213.87, {
    wall: 0xa39c8c, trim: white, door: 0x3c3e42, gables: true, end: 0x9a9486, tile: 0x77746c, bay: 0,
    windows: [[2.2, 1.4], [2.8, 1.5]],
  }]],
  '0041838': [[-8213.94, {
    wall: 0x5f6672, trim: 0xe4e4e0, door: 0xa9b0ba, fascia: 0xb9b9b5, rail: -1, iron: 0xb4b6b8,
    windows: [[2.4, 1.6], [2.8, 1.5]], plants: [4.4],
  }]],
  // Block 060750331004010, south of Ocean Avenue between Gellert and
  // Morningside Drives. Detached split-level houses: a two-storey part over
  // the garage beside a one-storey wing, mostly on walls of their own.
  // Morningside Drive, west side, north to south, from the left camera of
  // the 2016 drive: 522776318715968, 294899499037343, 823471361882758,
  // 912177239573873, 917928728957137, 311945353731314, 305895344271614,
  // 461393078476533, 958360074909942, 202692878361434, 109178511228107,
  // 1158495171243962, 959073284862648, 767343013968904 and 200134395256592.
  // The row faces east, so each wall starts at its south end. The order was
  // counted from the three-level navy house, the tallest footprint here.
  '0020634': [
    [-8298.74, box({
      wall: 0xe6dfb8, lower: 0xdcc59c, trim: white, door: 0xecdcba, frame: white, lights: 0x5a5c60, double: true,
      hip: true, tile: 0x4c4e54,
    }, 2.4, 1.3)],
    [-8296.36, box({
      wall: 0xd8d1c2, trim: white, door: 0xd8d1c2, garage: false, wing: -1, eave: 1.7, tile: 0x4c4e54,
      shutters: white, brick: 0xa87a62, plants: [0.8],
    }, 2.4, 1.5)],
  ],
  // The garage stood open in the photograph, so its door is a guess.
  '0015794': [
    [-8297.44, box({ wall: 0x7c7478, trim: white, door: 0xdedcd8, double: true, hip: true, tile: 0x505258 }, 2.6, 1.4)],
    [-8299.2, box({
      wall: 0x837a7e, trim: white, door: 0x837a7e, garage: false, wing: -1, eave: 1.4, tile: 0x505258, shutters: white,
      plants: [1, 2.4],
    }, 2.4, 1.4)],
  ],
  '0019527': [
    [-8302.01, box({
      wall: 0xe4bfa8, trim: white, door: 0xeed9c8, frame: white, lights: 0x2c2e34, double: true, hip: true,
      tile: 0x6e4a3e, rail: 1,
    }, 2.2, 1.8)],
    [-8299.59, box({
      wall: 0xe4bfa8, trim: white, door: 0xe4bfa8, garage: false, wing: -1, eave: 1.7, tile: 0x6e4a3e,
      plants: [0.7, 2, 3.3],
    }, 2.2, 1.6)],
  ],
  '0016018': [
    [-8300.53, box({
      wall: 0xd0d0cd, trim: 0xf1f1ee, door: 0xa4abb6, lights: 0xdfe3e8, double: true, hip: true, steep: true,
      tile: 0x55575c,
    }, 2.4, 1.7)],
    [-8301.54, box({
      wall: 0xc8c8c5, trim: 0xf1f1ee, door: 0xc8c8c5, garage: false, wing: -1, eave: 1.3, tile: 0x55575c,
      glass: 0x3a3f4a, plants: [0.8, 5.6],
    }, 2.8, 1.5)],
  ],
  // Flat roofed. The south part is a metre lower.
  '0019654': [
    [-8301.93, box({
      wall: 0xa99b8c, trim: white, door: 0xf0eee8, lights: 0x4a4c50, fascia: 0xd9d4cc, shelf: 1,
    }, 2.8, 1.3)],
    [-8303.59, box({
      wall: 0xa99b8c, trim: white, door: 0xa99b8c, garage: false, wing: -1, eave: 1, tile: 0x8e8478,
      plants: [1.2, 3.4],
    }, 3.2, 1.7)],
  ],
  // Seen at the edges of 311945353731314 and 305895344271614.
  '0021148': [
    [-8306.48, box({
      wall: 0xa99d8e, trim: white, door: 0xe9e6de, lights: 0x3a3c40, double: true, hip: true, tile: 0x4e5056,
      shutters: white,
    }, 1.6, 1.5)],
    [-8304.55, box({
      wall: 0xb6b2a2, trim: white, door: 0xb6b2a2, garage: false, wing: -1, eave: 1.6, tile: 0x4e5056, shutters: white,
      glass: 0x2e3036, plants: [1, 4.2],
    }, 2.2, 1.7)],
  ],
  // Three levels: navy boards over a dark garage door on the north, and on
  // the south a white bay under the dormer.
  '0016973': [
    [-8307.42, box({
      wall: 0x2b3044, trim: white, door: 0x24262e, frame: white, double: true, drop: 1.5, third: [],
    }, 2.6, 1.3)],
    [-8305.93, box({
      wall: 0x2b3044, lower: 0xf0f0ee, upper: 0xf0f0ee, trim: white, door: 0xf0f0ee, glass: 0x34363c, garage: false,
      bay: 1, drop: 1.5, third: [[1.6, 1]], brick: 0x8a4a3c,
    }, 3.2, 1.9)],
  ],
  '0017214': [
    [-8306.55, box({
      wall: 0xd6d6d4, trim: 0xf3f3f0, door: 0xf1f1ee, double: true, hip: true, steep: true, tile: 0x55575c,
      rail: 1, iron,
    }, 2.2, 1.7)],
    [-8307.82, box({
      wall: 0xd6d6d4, trim: 0xf3f3f0, door: 0xd6d6d4, garage: false, wing: -1, eave: 1.3, tile: 0x55575c,
      plants: [1.2, 2.6, 4],
    }, 2.8, 1.5)],
  ],
  // One wall: the wing under its red-brown roof on the south half, one
  // garage under the boards on the north.
  '0018910': [[-8308.9, {
    wall: 0xe0dcc2, trim: 0xf1efe2, door: 0xf3f3f0, single: 1, wing: -1, eave: 1.2, tile: 0x7a5346,
    windows: [[3.4, 1.5], [2, 1.4]], plants: [1.4, 2.8, 4.2],
  }]],
  // Flat roofed. The south part with the picture window stands 2.9 m forward.
  '0017066': [
    [-8311.29, box({ wall: 0xcfc8b6, trim: white, door: 0xcbbfa6, double: true, fascia: 0xe9e6de }, 2.2, 1.2)],
    [-8308.34, box({
      wall: 0xc9c2b2, trim: white, door: 0xc9c2b2, garage: false, fascia: 0xe9e6de, brick: 0xb89a78,
      plants: [0.8, 2.2, 3.6],
    }, 3, 1.5)],
  ],
  '0016848': [
    [-8309.12, box({
      wall: 0xd9cfb8, trim: white, door: 0xf3f3f0, double: true, gable: 1, end: 0xd9cfb8, tile: 0x5a5c60, shelf: 1,
    }, 2.4, 1.5)],
    [-8308.85, box({
      wall: 0xd6ccb6, trim: white, door: 0xd6ccb6, garage: false, wing: -1, eave: 1.4, tile: 0x5a5c60,
    }, 2.4, 1.6)],
  ],
  '0018564': [[-8306.19, {
    wall: 0x8e7f70, trim: white, door: 0x9a8a7a, frame: white, lights: 0x3c3c40, single: 1, wing: -1, eave: 1.5,
    tile: 0x5e5a58, shelf: 1, windows: [[2.8, 1.4], [2.4, 1.3]], plants: [1.8, 5.4],
  }]],
  '0013365': [
    [-8303.78, box({
      wall: 0xd0a680, trim: 0xf0ece0, door: 0xd2b290, frame: 0xecdcc4, lights: 0x4a4038, double: true,
      fascia: 0xc79a70,
    }, 3.4, 1.2)],
    [-8302.46, box({
      wall: 0xd0a680, trim: 0xf0ece0, door: 0xd0a680, garage: false, wing: -1, eave: 1, tile: 0xb89070,
      brick: 0xc9a07c,
    }, 3, 1.6)],
  ],
  '0017469': [
    [-8290.43, box({
      wall: 0xb9c2a8, trim: white, door: 0xb4b8a4, lights: 0xdfe3e0, double: true, hip: true, tile: 0x707478,
      rail: 1,
    }, 2.8, 1.8)],
    [-8285.8, box({
      wall: 0xb4d2b4, trim: white, door: 0xb4d2b4, garage: false, wing: -1, tile: 0x707478, shutters: white,
      brick: 0x8a4a3c,
    }, 2.2, 1.6)],
  ],
  // Gellert Drive, east side, north to south, from the left camera of the
  // same drive: 1120277025106214, 171639054840008, 522900708729825,
  // 301972601532181, 857437748447981, 309790363887833, 238013634743573,
  // 458922548721665 and 1100075330513984. The row faces west, so each wall
  // starts at its north end. Counted from the brick house with the portico
  // and the three-storey house, the two tallest footprints in the row.
  '0017332': [[-8349.45, {
    wall: 0xe6e6e0, trim: white, door: 0xd9d2bc, frame: white, single: -1, wing: 1, eave: 1, tile: 0xc9c9c2, rail: -1,
    windows: [[2.4, 1.7], [2.6, 1.2]], plants: [7, 8.2, 9.4, 10.6, 11.8],
  }]],
  '0014091': [[-8352.13, {
    wall: 0xc4ccb8, trim: 0x8a2c2c, door: 0xf1f1ee, frame: 0xf1f1ee, single: -1, double: true, wing: 1, eave: 1,
    tile: 0x7a2c2c, fascia: 0x8a2c2c, windows: [[3.2, 1.2], [3, 1.5]],
  }]],
  // Two garage doors under the hipped north part, then the gabled wing.
  '0015725': [
    [-8353.36, {
      wall: 0xecebe7, trim: 0x80848c, door: 0xcfd2d6, frame: 0x80848c, hip: true, tile: 0x6a4a40,
      windows: [[1.4, 1.4], [1.4, 1.4]],
    }],
    [-8353.68, box({
      wall: 0xecebe7, trim: 0x80848c, door: 0xecebe7, garage: false, gable: 1, end: 0xecebe7, tile: 0x6a4a40,
      plants: [1, 3.6],
    }, 2.8, 1.5)],
  ],
  '0019058': [[-8354.29, {
    wall: 0xa9b5a6, trim: white, door: 0xe4e2d4, frame: white, lights: 0xd9dcd8, single: -1, gable: -1, wing: 1,
    eave: 1.5, end: 0xa9b5a6, tile: 0x6a6c70, shelf: -1, windows: [[2.2, 1.3], [2.2, 1.5]], plants: [7, 9, 11],
  }]],
  // Brick under cream boards. The portico wall stands 3.6 m forward.
  '0024654': [
    [-8353.13, {
      wall: 0xe9e4d4, lower: 0x8a4a3c, trim: white, door: 0xe6dfd0, lights: 0x4a4a4e, single: -1, entry: 0x3a2c2a,
      hip: true, drop: 1.4, tile: 0x6a4a3e, shutters: 0x6a4a44, rail: -1, twin: true, iron,
      windows: [[1.6, 1.4], [1.6, 1.4]],
    }],
    [-8357.55, box({
      wall: 0xe9e4d4, lower: 0x8a4a3c, trim: white, door: 0xe9e4d4, garage: false, hip: true, drop: 1.4,
      gable: 1, end: 0xe9e4d4, tile: 0x6a4a3e, shutters: 0x6a4a44, rail: 0,
    }, 1.6, 1.7)],
  ],
  '0014157': [
    [-8359.59, box({
      wall: 0xc9c0a4, trim: white, door: 0xf3f3f0, double: true, fascia: 0xdcd8cc, shelf: 1,
    }, 2.8, 1.3)],
    [-8359.35, box({
      wall: 0xdedcd4, trim: white, door: 0xdedcd4, garage: false, wing: 1, eave: 1.7, tile: 0xb4b0a6,
      plants: [5.8, 6.8],
    }, 3.2, 1.6)],
  ],
  '0016939': [[-8359.94, {
    wall: 0xb09a8a, trim: 0xf1efe8, door: 0xf1efe8, single: -1, wing: 1, eave: 1.2, tile: 0x6a7a74, fascia: 0x6a7a74,
    windows: [[2.6, 1.2], [3.2, 1.5]], plants: [7.2, 8.6],
  }]],
  '0015516': [
    [-8362.01, box({
      wall: 0x9cb0d8, lower: 0x8a4a3c, trim: white, door: 0xd4dcea, frame: white, double: true, gable: 1,
      end: 0x9cb0d8, tile: 0x6e6058, shutters: white, shelf: 1,
    }, 2.4, 1.3)],
    [-8360.74, box({
      wall: 0x9cb0d8, trim: white, door: 0x9cb0d8, garage: false, wing: 1, eave: 1.5, tile: 0x8a7464, brick: 0x8a4a3c,
    }, 2.8, 1.6), 5602.44],
  ],
  // Three storeys: a brown garage door under each bay, a balcony over the
  // north bay and a gable over the south one.
  '0036419': [
    [-8360.42, box({
      wall: 0x9a9078, upper: 0x8f866c, trim: 0xe9e4d0, door: 0x7d6a52, lights: 0x4a4038, bay: 1, drop: 2.9,
      third: [[1.8, 1.6]], deck: true, iron, shutters: 0x8c8460,
    }, 1.7, 1.4)],
    [-8360.63, box({
      wall: 0x9a9078, upper: 0x8f866c, trim: 0xe9e4d0, door: 0x7d6a52, lights: 0x4a4038, bay: 1, drop: 2.9,
      third: [[1.2, 0.8]], gable: 1, end: 0x9a9078, tile: 0x6e6a60, shutters: 0x8c8460,
    }, 1.8, 1.4)],
  ],
  // Its two garage doors stand side by side under the north half.
  '0014637': [
    [-8360.44, {
      wall: 0xa6dcdc, trim: white, door: 0xf1f1ee, lights: 0x4a5a60, single: -1, double: true, bay: 0, hip: true,
      drop: 1.5, tile: 0x8c9898, shutters: 0x2c6474, gate: iron, windows: [[2.2, 1.3], [2.2, 1.3]],
    }],
    [-8357.89, box({
      wall: 0xa6dcdc, trim: white, door: 0xa6dcdc, garage: false, hip: true, drop: 1.5, tile: 0x8c9898,
      shutters: 0x2c6474,
    }, 1.5, 1.3)],
  ],
  // A willow hides the middle of this house in 1100075330513984.
  '0014013': [
    [-8355.95, box({
      wall: 0xe6dcc0, trim: 0xf1efe2, door: 0xf3f3f0, hip: true, tile: 0x77787a, rail: 0, iron: 0x4a4038,
    }, 1.8, 1.9)],
    [-8352.35, box({
      wall: 0xeadfc2, trim: 0xf1efe2, door: 0xeadfc2, garage: false, wing: 1, eave: 1.1, tile: 0x77787a,
      shutters: 0xc9b48c, plants: [1.2, 2.6, 4.4, 5.8],
    }, 2.6, 1.4)],
  ],
  // Block 060750331004011, south of Ocean Avenue between Morningside and
  // Clearfield Drives. Morningside Drive, east side, north to south, from
  // the right camera of the 2016 drive: 218821226712785, 172940921381100,
  // 460603048353108, 311032567074187, 913025816144298, 285640169703838,
  // 1247442722338820, 1179037002560962, 368003988008322, 916623408905765,
  // 467213094549930, 505109300677162, 197186522081293, 3920935691330823,
  // 305617207669050, 576218089952398, 462301538396719, 1124228831413557,
  // 3448373958597268 and 463374841395720. Split-level houses 10 m wide: a
  // two-storey part over the garage on the north and a one-storey wing on
  // the south. The row faces west, so each wall starts at its north end.
  // Counted from the house with the canted bay, the one footprint with one.
  '0020626': [[-8273.29, {
    wall: 0xe8c9a4, trim: white, door: 0xf0dcc6, frame: 0xd8a88c, single: -1, wing: 1, eave: 1.4, tile: 0xc68c70,
    fascia: 0xc68c70, brick: 0x8e4638, windows: [[2.2, 1.4], [3, 1.5]],
  }]],
  // The canted bay of its wing is drawn flat.
  '0041900': [[-8274.27, {
    wall: 0xbac4c1, trim: white, door: 0xf1f1ee, single: -1, wing: 1, eave: 1.5, hip: true, tile: 0x55575c,
    shutters: white, plain: 1, shelf: -1, windows: [[1.8, 1.5], [2.6, 1.8]], plants: [5.8, 7.2, 8.6],
  }]],
  '0024197': [[-8276.13, {
    wall: 0xecaea6, trim: 0xb8706c, door: 0xecaea6, frame: 0xd4968f, single: -1, wing: 1, eave: 1.5, tile: 0xb8706c,
    fascia: 0xb8706c, rail: -1, iron: 0xd08e88, brick: 0x9a4a3c, windows: [[2.6, 1.5], [2.8, 1.6]],
    plants: [5.4, 6.6],
  }]],
  // The wing with the stone base stands 1.6 m forward.
  '0024446': [
    [-8275.56, box({
      wall: 0xe8dc9e, trim: white, door: 0xe8dfb4, frame: white, lights: 0xf2eed8, shelf: 1, fascia: white,
    }, 2.2, 1.2)],
    [-8277.37, box({
      wall: 0xe8dc9e, trim: white, door: 0xe8dc9e, garage: false, wing: 1, eave: 1.3, tile: 0xd8d4c6, fascia: white,
      brick: 0xa89070, plants: [0.6, 5.4],
    }, 3.2, 1.6)],
  ],
  '0026458': [
    [-8276.6, box({
      wall: 0xc8c4ba, trim: white, door: 0xc2beb4, frame: white, lights: 0xdedcd4, gable: 1, end: 0xc8c4ba,
      tile: 0x9a9890, shelf: 1,
    }, 2, 1.4)],
    [-8278.59, box({
      wall: 0xc4c0b6, trim: white, door: 0xc4c0b6, garage: false, wing: 1, eave: 1.3, tile: 0xdcdad2, fascia: white,
      brick: 0xbe8880,
    }, 3, 1.6)],
  ],
  '0025689': [[-8279.15, {
    wall: 0xcdd0c2, trim: white, door: 0xd6d4be, frame: white, lights: 0x3a3c40, single: -1, gable: -1, wing: 1,
    eave: 1.6, end: 0xcdd0c2, tile: 0x55575c, shutters: 0xa4a99a, plain: 1, shelf: -1, brick: 0xb8786c,
    windows: [[2, 1.5], [3.4, 1.8]], plants: [0.6, 5.4],
  }]],
  // Steep hipped roofs. The canted bay has a wall of its own.
  '0027695': [
    [-8280.4, box({
      wall: 0xaeb6b4, trim: 0xe9ebe8, door: 0xb4bab8, frame: 0xe9ebe8, lights: 0x4a4e54, hip: true, steep: true,
      tile: 0x7e8084, shelf: 1,
    }, 2.4, 1.5)],
    [-8280.16, box({
      wall: 0xaeb6b4, trim: 0xe9ebe8, door: 0xaeb6b4, garage: false, wing: 1, eave: 0.9, tile: 0x7e8084,
    }, 2.4, 2)],
  ],
  // The garage stood open in the photograph, so its door is a guess.
  '0021635': [[-8282.02, {
    wall: 0xf0f0ec, trim: white, door: 0xdedfda, single: -1, wing: 1, eave: 1.3, tile: 0xdcdcd6, fascia: 0xe6e6e0,
    shutters: white, plain: -1, brick: 0x9a4038, windows: [[1.8, 1.4], [2.4, 1.5]],
  }]],
  '0027929': [
    [-8281.5, box({
      wall: 0xc4b49a, trim: white, door: 0xf1f1ee, lights: 0x3a3c40, gable: 1, end: 0xc4b49a, tile: 0x6a4a40,
      shutters: white, shelf: 1,
    }, 1.4, 1.4)],
    [-8283.47, box({
      wall: 0xc4b49a, trim: white, door: 0xc4b49a, garage: false, wing: 1, eave: 1.3, tile: 0x6a4a40, brick: 0x9a4a3c,
    }, 2.6, 1.7)],
  ],
  // Seen at the edges of 916623408905765 and 467213094549930.
  '0018716': [[-8284.47, {
    wall: 0xe6e0d0, trim: 0xd9cdb4, door: 0xeeeae0, single: -1, wing: 1, eave: 1.4, tile: 0xcfc4ac, fascia: 0xd9cdb4,
    glass: 0x3a3634, brick: 0x8e4638, windows: [[1.6, 1.3], [3.6, 1.8]], plants: [5.6, 7.4, 9.2],
  }]],
  '0022617': [
    [-8283.91, box({ wall: 0xa69c8c, trim: white, door: 0xf1f1ee, gable: 1, end: 0xa69c8c, tile: 0x8a8278 }, 1.6, 1.4)],
    [-8286.22, box({
      wall: 0x9a9082, trim: white, door: 0x9a9082, garage: false, wing: 1, eave: 1.5, tile: 0x8a8278, brick: 0xa04a3a,
      plants: [1, 4.6],
    }, 2, 1.5)],
  ],
  '0022399': [[-8287, {
    wall: 0xecebd4, trim: white, door: 0xe6e4cc, frame: white, lights: 0xdcdac8, single: -1, wing: 1, eave: 1.2,
    tile: 0xd4d6d0, fascia: 0xdfe3e0, shelf: -1, brick: 0x9a4a3c, windows: [[1.8, 1.4], [2.2, 1.5]],
    plants: [0.5, 5.6],
  }]],
  // Tan stucco over the garage, and a brown boarded wing 1.5 m forward.
  '0024466': [
    [-8286.67, box({ wall: 0xd8b894, trim: white, door: 0xf1f1ee, shutters: white, fascia: white }, 1.8, 1.3)],
    [-8288.18, box({
      wall: 0x76675f, trim: white, door: 0x76675f, garage: false, wing: 1, eave: 1.4, tile: 0xe0ddd4, fascia: white,
      brick: 0xa8906c, plants: [0.8, 2.2, 3.6],
    }, 2.6, 1.6)],
  ],
  // Two gables on one wall. The half-timbering is not drawn.
  '0027702': [[-8287.74, {
    wall: 0xb48c88, trim: white, door: 0x946866, frame: 0x8a5a58, single: -1, gables: true, bay: -1, end: 0xb48c88,
    tile: 0x5a3e3a, fascia: 0x8a5a58, windows: [[2, 1.6], [2.2, 1.5]], plants: [5, 6.2, 7.4, 8.6],
  }]],
  '0025978': [
    [-8285.5, box({
      wall: 0xa8b0c4, lower: 0xe6dcc0, trim: white, door: 0xf1f1ee, lights: 0x2e3036, gable: 1, end: 0xa8b0c4,
      tile: 0x8e9094, shutters: white,
    }, 1.3, 1.5)],
    [-8286.42, box({
      wall: 0xa8b0c4, trim: white, door: 0xa8b0c4, garage: false, wing: 1, eave: 1.4, tile: 0x8e9094, shutters: white,
      brick: 0x9a5a48,
    }, 2.2, 1.6)],
  ],
  // Seen at the edges of 576218089952398 and 462301538396719.
  '0019990': [[-8285.22, {
    wall: 0xc6c2b6, trim: white, door: 0xeeeee8, frame: white, lights: 0xdcdcd4, single: -1, wing: 1, eave: 1.2,
    tile: 0xd6d6d0, fascia: 0xe9e9e4, brick: 0xb89a78, windows: [[1.6, 1.4], [2, 1.5]],
  }]],
  // The canted bay of its wing is drawn flat.
  '0021247': [[-8281.74, {
    wall: 0xeeb8b0, trim: 0xb4524e, door: 0xeeb8b0, frame: 0xb4524e, single: -1, wing: 1, eave: 1.7, hip: true,
    tile: 0x5e6064, shelf: -1, windows: [[1.8, 1.6], [2.6, 1.8]], plants: [0.5, 5.2, 8.8],
  }]],
  '0023943': [
    [-8276.91, box({ wall: 0xa69c88, trim: 0xe6e2d6, door: 0xd9d2c0, lights: 0x4a4a48, fascia: 0xc9c2b2 }, 2, 1.4)],
    [-8277.09, box({
      wall: 0xa69c88, trim: 0xe6e2d6, door: 0xa69c88, garage: false, wing: 1, eave: 1.3, tile: 0xc4bdae,
      fascia: 0xc9c2b2, brick: 0x9a4a3c, plants: [0.6, 1.8, 3, 4.2],
    }, 2.8, 1.5)],
  ],
  // Green shingles in the gable over the garage. Its gabled wing is seen
  // along the street in 1117908885353538.
  '0022635': [
    [-8272.99, box({
      wall: 0x8ea48c, lower: 0xb6c6c2, trim: white, door: 0xb9c2c0, frame: white, lights: 0x8e989a, gable: 1,
      end: 0x8ea48c, tile: 0x4a4c50, brick: 0xb88a60,
    }, 1.4, 1.5)],
    [-8270.71, box({
      wall: 0xb6c6c2, trim: white, door: 0xb6c6c2, garage: false, wing: 1, eave: 1, tile: 0x4a4c50, brick: 0xb88a60,
    }, 1.8, 1.6)],
  ],
  // Its north part is at the left edge of 463374841395720.
  '0024785': [
    [-8266.56, box({
      wall: 0x66686c, trim: white, door: 0xf1f1ee, lights: 0x2e3036, hip: true, tile: 0x3e3e42, shutters: white,
      rail: 1, iron,
    }, 1.6, 1.3)],
    [-8265.85, box({
      wall: 0x6c6e72, trim: white, door: 0x6c6e72, garage: false, wing: 1, eave: 1.6, tile: 0x3e3e42,
    }, 2.6, 1.5)],
  ],
  '0019107': [
    [-8259.85, box({ wall: 0xe0b98c, trim: 0x5a3a2c, door: 0xe6c79a, frame: 0xb8924e, fascia: 0xc9a05c }, 2.4, 1.3)],
    [-8259.22, box({
      wall: 0xeee8c6, trim: 0x8a6a3c, door: 0xeee8c6, garage: false, wing: 1, eave: 1.4, tile: 0xd2a866,
      fascia: 0xc9a05c, brick: 0xc4553c, plants: [2.6, 4, 5.4],
    }, 3, 1.6)],
  ],
  // Clearfield Drive, west side, the eleven houses south of the yellow one,
  // north to south, from the 2026 panoramas 39513276894985266,
  // 1650388753454189, 29609029692015202, 1425658725764553, 1961965751449370,
  // 1055637647519270, 1432535949010211, 1138656965365318, 29216064274658191
  // and 1370242711636738. The row faces east, so each wall starts at its
  // south end. Counted from the three split-level houses in a row, whose
  // garage parts stand 2.4 to 3 m behind their wings.
  '0058753': [[-8234.1, {
    wall: 0x2e3230, trim: 0x4a4e4c, door: 0x262a28, glass: 0x59616b, hip: true, tile: 0x4a4e48, rail: -1, iron,
    windows: [[2.8, 1.4], [3, 1.4]],
  }]],
  // The pediment of its wing is drawn as a plain slope.
  '0078601': [
    [-8237.67, box({
      wall: 0xd8c090, trim: white, door: 0xe6dcc0, frame: white, lights: 0xd8ccb0, hip: true, tile: 0x6e665c,
    }, 1.4, 1.5)],
    [-8234.81, box({
      wall: 0xe8dcb2, trim: white, door: 0xe8dcb2, garage: false, wing: 1, eave: 1.2, tile: 0x6e665c,
      plants: [1, 3.4],
    }, 2, 1.6)],
  ],
  '0081701': [
    [-8237.43, box({
      wall: 0xd8bca8, trim: white, door: 0xe0cdb8, gable: 1, end: 0xd8bca8, tile: 0x7a7268, shutters: white,
    }, 1.4, 1.5)],
    [-8234.43, box({
      wall: 0xd4b8a2, trim: white, door: 0xd4b8a2, garage: false, wing: 1, eave: 1.3, tile: 0x7a7268,
      glass: 0x33363c,
    }, 2.4, 1.5)],
  ],
  // Trees hide its wing, so the window there is a guess.
  '0090566': [
    [-8235.94, box({
      wall: 0xeeeeea, trim: white, door: 0xf1f1ee, gable: 1, end: 0x8e96a0, tile: 0x5a5c60, shutters: 0x6a7480,
      shelf: 1,
    }, 1.4, 1.5)],
    [-8233.46, box({
      wall: 0xeeeeea, trim: white, door: 0xeeeeea, garage: false, wing: 1, eave: 1.3, tile: 0x5a5c60, glass: 0x2e3034,
    }, 2, 1.5)],
  ],
  // A garage door under each part. A bougainvillea stands between them.
  '0080762': [
    [-8230.66, box({ wall: 0x8a8c66, trim: white, door: 0x7c8068, glass: 0x22262c, fascia: white }, 2, 1.5)],
    [-8230.92, box({
      wall: 0x8a8c66, trim: white, door: 0x7c8068, glass: 0x22262c, fascia: white, plants: [0.5],
    }, 3, 1.5)],
  ],
  // Both garages are under the wall that stands forward. The entry is recessed on the south.
  '0099427': [[-8228.1, {
    wall: 0x242a3c, trim: white, door: 0xf1f1ee, fascia: white, shelf: -1, windows: [[1.8, 1.3], [2.6, 1.3]],
  }]],
  '0064242': [[-8223.78, {
    wall: 0xeccaa2, trim: white, door: 0xf0e2c8, frame: 0xf4ead6, lights: 0x4a4038, bay: 0, fascia: white,
    windows: [[2, 1.4], [3, 1.5]],
  }]],
  '0062412': [
    [-8219.21, box({ wall: 0xe6beb0, trim: 0xf0e6dc, door: 0xeee2d6, lights: 0x4a4444, shelf: 1 }, 1.8, 1.3)],
    [-8220.44, box({ wall: 0xe6beb0, trim: 0xf0e6dc, door: 0xeee2d6, lights: 0x4a4444, shelf: 1 }, 2, 1.3)],
  ],
  '0060096': [
    [-8213.71, box({
      wall: 0x8e8a68, lower: 0xdcc6ae, trim: white, door: 0xf1f1ee, lights: 0x3a3c40, fascia: 0xe6e0d0,
    }, 2.2, 1.5)],
    [-8214.96, box({
      wall: 0x8e8a68, lower: 0xdcc6ae, trim: white, door: 0xf1f1ee, lights: 0x3a3c40, fascia: 0xe6e0d0,
    }, 2.6, 1.5)],
  ],
  '0061384': [[-8207.59, {
    wall: 0xeceae4, lower: 0x3c3c3e, trim: 0x222224, door: 0xf1f1ee, lights: 0x2a2a2c, fascia: 0x2a2a2c,
    glass: 0x2e3440, bay: -1, rail: 1, iron, windows: [[1.8, 1.4], [2.4, 1.9]],
  }]],
  // The corner house at Lake Merced Boulevard: its Clearfield wall only. A
  // two-car garage under the window on the north half, and a low wing with
  // the chimney on the south.
  '0017580': [[-8198.31, {
    wall: 0xe8decb, trim: 0x4a4038, door: 0x3e3a38, single: 1, double: true, wing: -1, eave: 1.8, blank: -1,
    hip: true, tile: 0x7a5e4c, shutters: 0x4a4038, windows: [[2.4, 1.6], [3.2, 1.7]],
  }]],
  // Block 060750331004012, between Clearfield and Westmoorland Drives from
  // Ocean Avenue to Eucalyptus Drive. Westmoorland Drive, west side, north
  // to south, from the 2016 drive: the right camera in 527767734916445,
  // 2610442215919766, 833727924164182, 3946576622093253 and 284843986632881,
  // the rear camera in 2258536480944821, 953152795454880, 1139142863270857
  // and 316929620014220, and the forward camera in 277335384106220. Four
  // of the right-camera frames are filed 6 to 11 m north of what is at their
  // centre, so the row was counted from both ends and matched by house
  // number: the address points of OpenStreetMap put 111 to 191 on the nine
  // footprints between the corner houses, and 181 is painted on the kerb
  // before the beige house. The row faces east, so each wall starts at its
  // south end.
  // 111, cream under a hipped roof with brown edges. Its north part and the
  // second garage door are seen only in the 2024 panorama 1056674096109769.
  '0069548': [
    [-8147.34, box({
      wall: 0xf0ecc8, trim: white, door: 0xf2f0e2, lights: 0x2a2e36, hip: true, tile: 0x5c5c5e, fascia: 0x4a3c36,
      plants: [0.4],
    }, 1.4, 1.7)],
    [-8146.41, box({
      wall: 0xf0ecc8, trim: white, door: 0xf2f0e2, lights: 0x2a2e36, hip: true, tile: 0x5c5c5e, fascia: 0x4a3c36,
      shelf: 1, plants: [4.3],
    }, 2.6, 1.4)],
  ],
  // 121. The posts before its recessed south window are not drawn.
  '0066904': [[-8147.82, {
    wall: 0xe3e5a3, trim: white, door: 0xe9ebb4, frame: white, lights: 0x23262c, bay: 1, fascia: white, shelf: -1,
    windows: [[2.4, 1.5], [2.4, 1.5]], plants: [0.5, 3.95, 7.4],
  }]],
  // 131: boards over one garage on the south wall, and a stucco bay under a
  // gable over the other on the north wall, half a metre forward.
  '0061183': [
    [-8149.48, box({
      wall: 0x9aa3ae, trim: white, door: 0xb6bcc2, frame: white, lights: 0x23262c, shelf: 1, fascia: 0x5a4c48,
    }, 1.3, 1.5)],
    [-8148.53, box({
      wall: 0x9aa3ae, trim: white, door: 0xb6bcc2, frame: white, lights: 0x23262c, bay: 1, gable: 1, end: 0xa4acb4,
      tile: 0x4e5054,
    }, 2.6, 1.5)],
  ],
  // 141, seen only along the street. Its quoins are not drawn.
  '0061622': [[-8150.43, {
    wall: 0xa7a38a, trim: 0xf1efe6, door: 0xb9b7a6, frame: 0xe6e4d8, lights: 0x8a8c86, bay: 1, hip: true,
    tile: 0x66645e, glass: 0x2e3034, windows: [[1.4, 1.7], [2.4, 1.7]],
  }]],
  // 151, seen only along the street: a tan bay under a brown shingled roof
  // stands 2.9 m forward on the north, and a hedge hides the ground floor of
  // the part behind it, so its garage door is a guess. The finials and the
  // shaped parapet are not drawn.
  '0100085': [
    [-8154.37, box({
      wall: 0xdcc29c, trim: 0xf1efe6, door: 0xd2b890, hip: true, steep: true, tile: 0x604038, shutters: 0xb4583c,
    }, 1.2, 1.4)],
    [-8151.13, box({
      wall: 0xdcc29c, trim: 0xf1efe6, door: 0xdcc29c, garage: false, wing: 1, eave: 1.5, tile: 0x604038,
    }, 1.6, 1.5)],
  ],
  // 161: a gabled part over the garage, and a low wing 3.2 m forward on
  // the north behind a hedge.
  '0090720': [
    [-8155.61, box({
      wall: 0xd8d4c8, trim: white, door: 0xecebe2, lights: 0x23262c, gable: 1, end: 0xe2e0d6, tile: 0x5c4a40,
      shutters: 0xe8e6dc, shelf: 1,
    }, 1.4, 1.5)],
    [-8152.02, box({
      wall: 0xd4d0c4, trim: white, door: 0xd4d0c4, garage: false, wing: 1, eave: 1.2, tile: 0x5c4a40,
      plants: [0.7, 2, 3.3],
    }, 2.4, 1.5)],
  ],
  // 171: a flagstone garage storey. The slanted roof fins are not drawn.
  '0054002': [[-8152.8, {
    wall: 0xe2cebc, lower: 0xcfa88e, trim: 0xa09086, door: 0xf0dcc8, frame: 0xa89a90, lights: 0x2a2e36, bay: 1,
    fascia: 0xe6dccc, shelf: 1, windows: [[2.3, 1.5], [2.9, 1.6]],
  }]],
  // 181. A bougainvillea climbs where the two walls meet.
  '0073465': [
    [-8154.21, box({
      wall: 0xe6d9c6, trim: 0x9c9088, door: 0xf1ecdc, lights: 0x2a2e36, fascia: 0xdcd0bc, plants: [3.2],
    }, 1.9, 1.5)],
    [-8152.99, box({
      wall: 0xe6d9c6, trim: 0x9c9088, door: 0xf1ecdc, lights: 0x2a2e36, bay: 1, fascia: 0xdcd0bc,
    }, 2.8, 1.6)],
  ],
  // 191: brown boards over two brown garage doors. Its stone piers are not
  // drawn.
  '0091275': [
    [-8155.43, box({
      wall: 0x75645a, trim: white, door: 0x6c5c52, frame: white, lights: 0x3c3836, fascia: white,
    }, 2.4, 1.5)],
    [-8154.4, box({
      wall: 0x75645a, trim: white, door: 0x6c5c52, frame: white, lights: 0x3c3836, bay: 1, fascia: white,
    }, 2.6, 1.5)],
  ],
  // The corner house at Eucalyptus Drive: its Westmoorland walls only. The
  // garage stood open in the photographs, so its door is a guess.
  '0033989': [
    [-8161.17, box({
      wall: 0xa9abb9, trim: 0x4e5676, door: 0xa9abb9, garage: false, wing: -1, eave: 1.1, tile: 0x5a5a58,
      plants: [0.8, 2.2, 3.6],
    }, 2.8, 1.5)],
    [-8161.33, box({
      wall: 0xa9abb9, trim: 0x4e5676, door: 0x9a9caa, hip: true, tile: 0x5a5a58, shutters: 0x4e5676, rail: 1, iron,
    }, 1.3, 1.6)],
  ],
  // Block 060750331004013, between Westmoorland and Havenside Drives from
  // Ocean Avenue to Eucalyptus Drive, from the left camera of the 2016
  // drive, which went south on Westmoorland and north on Havenside. Each
  // house is fixed by its number: the address points of OpenStreetMap put
  // 110 to 170 Westmoorland and 111 to 161 Havenside on these footprints,
  // and 150, 170, 141, 151 and 161 are painted on the kerb or the front.
  // Westmoorland Drive, east side, north to south: 497844211416091,
  // 372186780886171, 150097540398764, 317543716381030, 123833213046671,
  // 229976385554335 and 511841400225294. The row faces west, so each wall
  // starts at its north end.
  // 110: grey-beige over a burgundy brick garage storey.
  '0065441': [[-8123.66, {
    wall: 0xbfb6b2, lower: 0x6a2030, trim: white, door: 0xe6e3dc, frame: white, lights: 0x23262c, bay: -1,
    fascia: white, windows: [[2.6, 1.6], [1.7, 1.5]],
  }]],
  // 120. The dark boarded band under its north window is not drawn.
  '0060145': [[-8124.81, {
    wall: 0xacb1b5, trim: white, door: 0xe4e4e2, frame: white, lights: 0x23262c, bay: -1, fascia: white,
    windows: [[2.3, 1.5], [2.5, 1.5]],
  }]],
  // 130: a gable over each half, the north one on a bay.
  '0093479': [[-8125.62, {
    wall: 0xd0d1cd, trim: white, door: 0xe6e6e2, frame: white, lights: 0x23262c, bay: -1, gables: true,
    end: 0xd6d7d3, tile: 0x6a6c6e, glass: 0x2e3034, windows: [[2.7, 1.4], [2.1, 1.4]], plants: [0.5, 4.1, 7.7],
  }]],
  // 140: white boards, with a balcony before the south window.
  '0089172': [[-8126.78, {
    wall: 0xe9ebec, trim: white, door: 0xf1f1ee, frame: 0xd4d6d6, lights: 0x23262c, bay: -1, hip: true,
    tile: 0x64686c, glass: 0xa8acb0, rail: 1, windows: [[2.6, 1.5], [2.2, 1.5]],
  }]],
  // 150: red window frames, roof edge and garage door frames.
  '0088889': [[-8128.02, {
    wall: 0xd3d0c8, trim: 0xa8484a, door: 0xd8d4cc, frame: 0xa03c40, lights: 0x3a3436, hip: true, tile: 0x6a625c,
    fascia: 0xa8484a, rail: 1, windows: [[2.5, 1.5], [2.4, 1.5]], plants: [0.5, 4],
  }]],
  // 170, the corner house at Eucalyptus Drive: two garage doors on the north
  // wall, and a lower wing on a flagstone base 1.5 m forward on the south
  // wall. The entry and its red steps between them are not drawn.
  '0021198': [
    [-8130.4, {
      wall: 0x8e9ebe, trim: white, door: 0xeff0f2, hip: true, tile: 0x3e4048, windows: [[1.9, 1.5], [0.9, 1.1]],
    }],
    [-8132.35, {
      wall: 0x8e9ebe, trim: white, door: 0x8e9ebe, garage: false, hip: true, drop: 0.6, tile: 0x3e4048,
      brick: 0xb09078, windows: [[1.1, 1.5], [2.6, 1.6]],
    }],
  ],
  // Havenside Drive, west side, north to south: 217632039749681,
  // 503059524464169, 457186238873830, 1199867380472694, 151087136957603 and
  // 3860926480689581. The row faces east, so each wall starts at its south
  // end.
  // 111: pink under a steep dark red roof, with a white iron balcony.
  '0062916': [[-8072.86, {
    wall: 0xf2bcbc, trim: white, door: 0xf2bcbc, frame: white, bay: 1, hip: true, steep: true, tile: 0x6e3034,
    rail: -1, iron: 0xf6f4f0, windows: [[1.3, 1.7], [2.4, 1.6]],
  }]],
  // 121: sage boards over the whole garage storey, with a balcony recessed
  // on the south, drawn standing out.
  '0060930': [[-8073.29, {
    wall: 0xc6d0ca, trim: 0x9aa8a0, door: 0xdfe2dd, frame: 0x9aa8a0, lights: 0x23262c, bay: 0, hip: true,
    tile: 0x5c4640, fascia: 0xb4c0b8, glass: 0x30343a, rail: -1, iron: 0x9aa8a0, windows: [[2.1, 1.4], [2.8, 1.5]],
  }]],
  // 131, seen at the edge of two frames: a green garage door under a grey
  // gabled part, and a low cream wing 3.1 m forward on the north.
  '0086824': [
    [-8077.81, box({
      wall: 0x9c9c98, trim: white, door: 0x6cb030, gable: 1, end: 0x9c9c98, tile: 0x6a6c6e, glass: 0x30343a,
    }, 1, 1.5)],
    [-8074.39, box({
      wall: 0xe2e0d2, trim: white, door: 0xe2e0d2, garage: false, wing: 1, eave: 1, tile: 0x6a6c6e, glass: 0x30343a,
    }, 1.7, 1.7)],
  ],
  // 141: one garage under a hipped part, and a gabled wing with a flower
  // shelf 2.5 m forward on the north. Its quoins are not drawn.
  '0085139': [
    [-8078.58, box({
      wall: 0x8e8676, trim: white, door: 0xf0f0ec, lights: 0x23262c, hip: true, tile: 0x6a6c6e, glass: 0x3a3e46,
    }, 1.4, 1.6)],
    [-8075.66, box({
      wall: 0x8e8676, trim: white, door: 0x8e8676, garage: false, gable: 1, end: 0x8e8676, tile: 0x6a6c6e,
      glass: 0x3a3e46, shelf: 1,
    }, 2.6, 1.8)],
  ],
  // 151: a mint part over one garage, and a lower white boarded wing on a
  // mint base 3 m forward on the north. Both roofs are flat.
  '0077413': [
    [-8079.67, box({ wall: 0xc6ead2, trim: white, door: 0xf2f2ee, fascia: white }, 1.6, 1.2)],
    [-8076.31, box({
      wall: 0xeeeeea, lower: 0xc6ead2, trim: white, door: 0xeeeeea, garage: false, wing: 1, eave: 0.6,
      tile: 0xc8cac8,
    }, 2, 1.5)],
  ],
  // 161, the corner house at Eucalyptus Drive: blue-grey boards over a
  // two-car garage door on the north wall, and a low white wing with a row
  // of tall windows 1.2 m forward on the south wall. The entry and its
  // brick steps between them are not drawn. Both roofs are flat.
  '0024579': [
    [-8076.16, box({
      wall: 0xececea, trim: white, door: 0xececea, garage: false, wing: -1, eave: 1.3, tile: 0xc8cac8,
      glass: 0xb4aea4,
    }, 3.4, 1.8)],
    [-8076.89, box({ wall: 0x98a2c0, trim: white, door: 0xeff0f2, double: true, fascia: white }, 2.6, 1.3)],
  ],
  // Block 060750331004014, between Havenside and Everglade Drives from
  // Ocean Avenue to Eucalyptus Drive, from the 2016 drive, which went north
  // on both streets. Each house is fixed by its number: the address points
  // of OpenStreetMap put 110 to 150 Havenside and 111 to 151 Everglade on
  // these footprints, and 151 is on the front of the plum house.
  // Havenside Drive, east side. Only two right-camera frames are cached,
  // 316446886497988 and 796326574328962, which show 130 to 150 and the
  // corner house; 110 is read from the front camera frame 210895113880276
  // at 25 m. The row faces west, so each wall starts at its north end.
  // 110: a low north wing with one tall window, and a garage under a
  // balcony on the south, below a steep dark roof. Its quoins are not drawn.
  '0067278': [[-8049.13, {
    wall: 0xcfd0d4, trim: white, door: 0xc9cacd, frame: white, lights: 0x3a3c42, single: 1, wing: -1, eave: 1.9,
    hip: true, steep: true, tile: 0x4e4f54, rail: 1, windows: [[2, 1.6], [1.2, 1.7]],
  }]],
  // 130: a white boarded balcony across the front, over two white doors
  // between brick planters.
  '0086762': [[-8051.44, {
    wall: 0xb6bcb2, trim: white, door: 0xeceef0, frame: 0xd9dcdf, band: white, hip: true, tile: 0x55585c,
    brick: 0xa04a48, windows: [[2.6, 1.4], [2.8, 1.4]],
  }]],
  // 140: greige over a grey-purple garage storey, with burgundy roof edges.
  // The boarded room on its roof stands back from the front in the
  // photograph and is drawn flush.
  '0085521': [[-8052.53, {
    wall: 0xcbc8bc, lower: 0x7c7a8a, trim: white, door: 0x777484, frame: 0xcfccc4, bay: 0, fascia: 0x8a2c44,
    drop: 1.3, third: [], brick: 0xb09078, windows: [[3, 1.4], [2.3, 1.4]],
  }]],
  // 150: the north half stands out over its garage and the south half
  // stops half a metre lower. Both roofs are flat.
  '0052061': [[-8053.56, {
    wall: 0xb8a288, trim: 0xeee8da, door: 0xc9ad84, frame: 0xeee8da, bay: -1, wing: 1, eave: 0.5, tile: 0xcfc6b4,
    fascia: 0xd8ccb4, windows: [[3.1, 1.7], [1.7, 1.6]], plants: [0.7],
  }]],
  // 1720 Eucalyptus Drive, the pink corner house: its garage is on
  // Havenside under a gable, and a lower gabled wing stands 2.3 m forward
  // on the south. The red pilasters and window bars of the wing, and the
  // entry on Eucalyptus Drive, are not drawn.
  '0024442': [
    [-8052.49, box({
      wall: 0xf3c3cf, trim: 0xdd4a6a, door: 0xf6c9d2, frame: 0xdd4a6a, gable: 1, end: 0xf3c3cf, tile: 0x4a4a50,
      glass: 0x30323a,
    }, 1.9, 1.4)],
    [-8055.2, box({
      wall: 0xf3c3cf, trim: 0xdd4a6a, door: 0xf3c3cf, garage: false, gable: 1, end: 0xf3c3cf, tile: 0x4a4a50,
      fascia: 0xf3c3cf, glass: 0x30323a, brick: 0x8a4a48, drop: 1.2, third: [],
    }, 1.5, 1.6)],
  ],
  // Everglade Drive, west side, from the left camera, north to south:
  // 277353787456195, 272312854399777, 507941523575878, 1684978015043143 and
  // 144121291018550. The row faces east, so each wall starts at its south
  // end.
  // 111: sage under a steep grey roof, with one two-car door, an iron
  // balcony on the south and a bay on the north. The small pediment over
  // the bay and its quoins are not drawn.
  '0062310': [[-7998.6, {
    wall: 0xbfc4ac, trim: 0xe6e2d4, door: 0xe0d9c8, frame: 0xe6e2d4, single: -1, double: true, bay: 1, hip: true,
    steep: true, tile: 0x56585c, rail: -1, iron, windows: [[1.4, 1.7], [2.7, 1.7]],
  }]],
  // 121: taupe, with a sage boarded bay on the north.
  '0089488': [[-7999.24, {
    wall: 0xb0a397, trim: 0xf0eee6, door: 0xa4968c, frame: 0xe6e2d6, bay: 1, upper: 0xb6b8a2, hip: true,
    tile: 0x4a4a50, glass: 0xa8acb0, windows: [[2.3, 1.6], [3.3, 1.7]],
  }]],
  // 131: cream over two roller doors, with taupe frames.
  '0094252': [[-8000.26, {
    wall: 0xdddccb, trim: 0x968c82, door: 0xcfcdbd, frame: 0xa89e90, bay: 0, hip: true, tile: 0x6c707a,
    fascia: 0xe8e6da, glass: 0xb9bcbc, windows: [[2.6, 1.4], [2.6, 1.5]], plants: [4],
  }]],
  // 141: cream over sage boards, with a sage boarded balcony front across
  // the house and brick piers beside the doors.
  '0085991': [[-8001.63, {
    wall: 0xdedfd8, lower: 0xa0a89a, trim: white, door: 0xdcddd6, frame: 0xeeeeea, lights: 0x1e2028, bay: 1,
    band: 0xa9b0a6, hip: true, tile: 0x4c4e54, fascia: 0xe4e4dc, glass: 0xb4b8bc, brick: 0xa85a52,
    windows: [[2.9, 1.35], [2.7, 1.45]],
  }]],
  // 151: plum, with a redwood boarded bay on the north and glazed doors.
  '0081963': [[-8002.02, {
    wall: 0x554c55, trim: 0x3a3238, door: 0x8e949a, frame: 0xf0f0ee, bay: 1, upper: 0x5e3430, hip: true,
    tile: 0x4a4d54, fascia: 0x3a3238, glass: 0xb4b6b8, windows: [[2, 1.4], [2.8, 1.5]],
  }]],
  // Block 060750331004015 between Ocean Avenue and Eucalyptus Drive, from
  // the right camera of the 2016 drive, which went north on Everglade Drive
  // and south on Springfield Drive. The address points
  // number the rows 110 to 160 Everglade and 111 to 151 Springfield; each
  // row was counted from its corner house on Ocean Avenue, and the stepped
  // footprints are the houses photographed with a part standing forward.
  // Everglade Drive, east side, north to south. 738394843510271,
  // 838402767087187, 305190077944667 and 210781670558258.
  '0058411': [[-7975.46, {
    wall: 0xa6b0b7, trim: white, door: 0xdedcd2, frame: white, bay: -1, fascia: 0x5f6e7a, brick: 0xac8f7a,
    windows: [[2.6, 1.6], [3.1, 1.6]],
  }]],
  '0063008': [[-7976.25, {
    wall: 0xd9c8a0, lower: 0x9a6a60, trim: 0x8a4a3e, door: 0xdcc9a0, frame: 0x8a4a3e, bay: -1, fascia: 0x7c4a40,
    shutters: 0x8e4840, plain: -1, windows: [[2.9, 1.7], [1.9, 1.7]],
  }]],
  '0100333': [[-7977.23, {
    wall: 0x8fb2d6, trim: white, door: 0xf2f2ee, frame: white, bay: -1, wing: 1, eave: 0.9, hip: true, steep: true,
    tile: 0x33353c, shutters: white, plain: -1, windows: [[2.3, 1.8], [1, 1.6]],
  }]],
  '0088990': [[-7978.32, {
    wall: 0xbfa98a, trim: white, door: 0xcbb99c, frame: white, single: -1, bay: -1, gable: -1, end: 0xbfa98a,
    tile: 0x4a4a4e, shutters: white, plain: -1, shelf: 1, room: [3.2, 1.25, 0x8c4a44], windows: [[3, 1.6], [1.5, 1.5]],
  }]],
  // 150: a low wing on a brick base stands 3.2 m forward of the garage half.
  '0085861': [
    [-7978.88, box({
      wall: 0x9c7e62, lower: 0x9a6a5c, trim: 0x7c3040, door: 0x9c7e62, garage: false, hip: true, drop: 1.2,
      tile: 0x3e4048, fascia: 0x4a3a34,
    }, 2.25, 1.7)],
    [-7976.23, box({
      wall: 0xa9aa98, trim: 0xe8e4da, door: 0x8c5a48, frame: 0x6c2c2c, gable: 1, end: 0xa9aa98, tile: 0x3e4048,
      shutters: 0x9b8068, rail: 1, iron,
    }, 1.2, 1.7)],
  ],
  // Springfield Drive, west side, north to south. 899477017570823,
  // 2838768206334813, 2918056431850044, 470519844058334, 158991212821593
  // and 905559113563216.
  '0094654': [[-7923, {
    wall: 0xebe0b2, trim: 0xf4f2ea, door: 0xe8dfba, frame: 0xf4f2ea, lights: 0x2c2e36, single: 1, bay: 1, shelf: 1,
    room: [1.8, 1.25], windows: [[1.8, 1.6], [2.5, 1.4]],
  }]],
  '0090521': [[-7923.73, {
    wall: 0xeeece4, trim: 0x66738c, door: 0xcfd0d4, frame: white, lights: 0x3a3d48, bay: 1, fascia: white,
    brick: 0xb89e8a, windows: [[2.7, 1.5], [2.7, 1.6]],
  }]],
  '0097939': [[-7925.15, {
    wall: 0xe6e2c0, trim: 0x26282e, door: 0xe2dec0, frame: 0xd4d0b2, bay: 1, fascia: 0xecead0, brick: 0xa04a40,
    windows: [[2.9, 1.4], [3.2, 1.5]],
  }]],
  '0097089': [[-7926.34, {
    wall: 0xdedfdb, lower: 0x8e9aa8, upper: 0x8e9aa8, trim: white, door: 0xa9afb8, frame: white, lights: 0x30323a,
    bay: 1, hip: true, tile: 0x37393f, brick: 0xa04a3c, windows: [[2, 1.5], [2.7, 1.5]],
  }]],
  // 143 and 151: the garage half stands back and a low wing stands forward.
  '0041088': [
    [-7929.3, box({
      wall: 0x5e4a42, lower: 0xa6aa98, trim: white, door: 0xe9e9e4, frame: white, lights: 0x2c3040, hip: true,
      tile: 0x403e46, rail: 1,
    }, 1.5, 1.9)],
    [-7926.51, box({
      wall: 0xa6aa98, trim: white, door: 0xa6aa98, garage: false, gable: 1, end: 0xa6aa98, hip: true, drop: 1.6,
      tile: 0x403e46,
    }, 1.65, 1.5)],
  ],
  '0040403': [
    [-7927.06, box({
      wall: 0xc0b6b0, trim: white, door: 0xc0b6b0, garage: false, hip: true, drop: 1.45, tile: 0x6a6462,
    }, 2, 1.5)],
    [-7930.62, box({
      wall: 0xc6bdb6, trim: 0xe8e4de, door: 0xb8aea8, frame: 0xe6e2dc, lights: 0x30323c, gable: 1, end: 0xc6bdb6,
      tile: 0x6a6462, rail: 1,
    }, 1.3, 1.4)],
  ],
  // Block 060750331004016 between Ocean Avenue and Eucalyptus Drive, from
  // the left camera of the 2016 drive, which went south on Springfield
  // Drive and north on Riverton Drive. The address points number the rows
  // 110 to 174 Springfield and 111 to 175 Riverton. 150, 166 and 174 are
  // painted on the Springfield kerb, 127 and 135 stand on two Riverton
  // wings and the plate on the pale sage house reads 167. From 126
  // Springfield and 127 Riverton south each footprint is stepped: the garage
  // part stands back on the north and a wing stands forward on the south.
  // The Riverton frames from 0074503 south are filed one house south of the
  // house at their centre.
  // Springfield Drive, east side, north to south. 2642834452685960,
  // 2899573446974300, 175704457758035, 289477296000706, 1399307533768686,
  // 556297615339284, 344012130390469 and 258044399386449.
  '0095525': [[-7899.46, {
    wall: 0xa9ad96, lower: 0x8e5650, trim: white, door: 0xbab8a4, frame: white, bay: -1, hip: true, tile: 0x3c3836,
    rail: -1, twin: true, iron: 0x1c1c1e, windows: [[2.9, 1.6], [2.1, 1.6]],
  }]],
  '0088332': [[-7900.8, {
    wall: 0xb5aba6, trim: white, door: 0xaaa19c, frame: white, bay: -1, hip: true, tile: 0x3a3236,
    windows: [[2.9, 1.5], [2.6, 1.4]],
  }]],
  '0066892': [
    [-7898.89, box({
      wall: 0x8a8882, trim: white, door: 0xe4e6e4, frame: white, hip: true, tile: 0x4f4f53, rail: 1,
    }, 1.1, 1.9)],
    [-7901.43, box({
      wall: 0xd9dedd, lower: 0x8a8882, trim: white, door: 0xd9dedd, garage: false, hip: true, drop: 1.2,
      tile: 0x4f4f53,
    }, 1.8, 1.5)],
  ],
  '0069474': [
    [-7900.01, box({
      wall: 0xbfb29c, trim: white, door: 0xb4aa98, frame: white, lights: 0x2a2c34, shelf: 1,
    }, 1.6, 1.5)],
    [-7902.37, box({
      wall: 0xbab09a, trim: white, door: 0xbab09a, garage: false, drop: 0.6, third: [], shelf: 1,
    }, 2.3, 1.7)],
  ],
  '0092656': [
    [-7899.95, box({
      wall: 0xdedfd0, trim: 0x7a8492, rake: white, door: 0xd6d6c8, frame: 0xeeeee8, lights: 0x2a2c34, gable: 1,
      end: 0xdedfd0, tile: 0x42454e,
    }, 1.3, 1.3)],
    [-7903.53, box({
      wall: 0xdedfd0, lower: 0x8e5650, trim: 0x7a8492, door: 0xdedfd0, garage: false, hip: true, drop: 1.5,
      tile: 0x42454e, fascia: white,
    }, 2.4, 1.65)],
  ],
  '0085559': [
    [-7900.93, box({
      wall: 0x8e927c, trim: 0xe6e4da, door: 0x6e725a, frame: 0x6e725a, gable: 1, end: 0x8e927c, tile: 0x6c6858,
    }, 1.1, 1.5)],
    [-7904.54, box({
      wall: 0x6c7256, lower: 0x989c8a, trim: 0xe6e4da, door: 0x6c7256, garage: false, hip: true, drop: 1.7,
      tile: 0x6c6858,
    }, 2.1, 1.45)],
  ],
  '0108948': [
    [-7902.13, box({
      wall: 0xa9a59c, trim: white, door: 0xeef0f0, frame: white, lights: 0x30323a, hip: true, steep: true,
      tile: 0x3c3e46,
    }, 1.3, 1.4)],
    [-7905.43, box({
      wall: 0xa9a59c, trim: white, door: 0xa9a59c, garage: false, hip: true, steep: true, tile: 0x3c3e46,
    }, 1.6, 1.6)],
  ],
  '0084674': [
    [-7903.39, box({
      wall: 0xa3a19c, trim: white, door: 0xf0f0ee, frame: white, hip: true, tile: 0x55565a,
    }, 1.3, 1.3)],
    [-7906.19, box({
      wall: 0xa3a19c, trim: white, door: 0xa3a19c, garage: false, gable: 1, end: 0xa3a19c, tile: 0x55565a, shelf: 1,
    }, 2.3, 1.6)],
  ],
  '0093463': [
    [-7904.06, box({
      wall: 0xa9b2c0, trim: 0x232838, rake: white, door: 0xc6cad0, frame: white, gable: 1, end: 0xa9b2c0,
      tile: 0x4c5056, rail: 1, iron: 0x1c1c20,
    }, 1.1, 1.5)],
    [-7907.61, box({
      wall: 0xa9b2c0, trim: 0x232838, rake: white, door: 0xa9b2c0, garage: false, gable: 1, end: 0xa9b2c0,
      tile: 0x4c5056,
    }, 2, 1.6)],
  ],
  // Riverton Drive, west side, north to south. 1949311295523865,
  // 530009421329404, 526358368523723, 4386697361358032, 1177312329379476,
  // 297293245433957, 294120122211400 and 1172638066491272. The first two
  // houses step by 1 m at mid-width and have a garage under each part.
  '0045606': [
    [-7844.19, box({
      wall: 0xe0d6c0, trim: white, door: 0xeeeeec, frame: white, lights: 0x30323a, bay: 1, apron: 0xd6c8ac,
      hip: true, tile: 0x464444,
    }, 3.2, 1.5)],
    [-7845.16, box({
      wall: 0xe0d6c0, trim: white, door: 0xeeeeec, frame: white, lights: 0x30323a, bay: 1, apron: 0xd6c8ac,
      hip: true, tile: 0x464444,
    }, 2.8, 1.4)],
  ],
  '0040552': [
    [-7844.93, box({
      wall: 0xe6dfd4, trim: 0x8e5a46, door: 0xe2dbd0, frame: 0x8e5a46, fascia: 0x7c5446, apron: 0x8e5a46,
    }, 2.7, 1.4)],
    [-7845.92, box({
      wall: 0xe6dfd4, trim: 0x8e5a46, door: 0xe2dbd0, frame: 0x8e5a46, fascia: 0x7c5446,
    }, 2.7, 1.4)],
  ],
  '0071045': [
    [-7849.61, box({
      wall: 0x9a8e82, trim: white, door: 0xeeeeea, frame: white, lights: 0x1e2026, gable: 1, end: 0x9a8e82,
      hip: true, drop: 1.1, tile: 0x3f3f47,
    }, 1.1, 1.5)],
    [-7846.95, box({
      wall: 0xe2e0dc, lower: 0x9a8e82, trim: white, door: 0xe2e0dc, garage: false, hip: true, drop: 2.3,
      tile: 0x3f3f47,
    }, 2.4, 1.6)],
  ],
  '0071369': [
    [-7849.61, box({
      wall: 0x6a645c, trim: white, door: 0xdcdcd4, frame: 0xdcdcd4, lights: 0x1e2026, fascia: 0xd8d4c8,
    }, 1.5, 1.2)],
    [-7848.05, box({
      wall: 0xd9d6cc, lower: 0x6a645c, trim: white, door: 0xd9d6cc, garage: false, fascia: 0xd8d4c8, drop: 1,
      third: [], block: 0x6a645c,
    }, 2.1, 1.7)],
  ],
  '0074503': [
    [-7850.66, box({
      wall: 0xa39c96, lower: 0xb5b2ac, trim: white, door: 0xb9b4aa, frame: 0xe4e2dc, fascia: 0xbab6ae,
    }, 1.8, 0.8)],
    [-7849.03, box({
      wall: 0xa39c96, trim: white, door: 0xa39c96, garage: false, fascia: 0xbab6ae, drop: 1, third: [],
    }, 2, 2)],
  ],
  '0087407': [
    [-7852.51, box({
      wall: 0xc6b49c, trim: white, door: 0xeeeeea, frame: white, hip: true, tile: 0x6a4c48, shelf: 1,
    }, 1.4, 1.3)],
    [-7850.52, box({
      wall: 0xc6b49c, trim: white, door: 0xc6b49c, garage: false, gable: 1, end: 0xc6b49c, hip: true, drop: 1.5,
      tile: 0x6a4c48, shelf: 1,
    }, 2.4, 1.6)],
  ],
  '0084416': [
    [-7853.66, box({
      wall: 0xe4dab0, trim: white, door: 0xe6e6e2, frame: white, gable: 1, end: 0xe4dab0, tile: 0x3e4048, shelf: 1,
    }, 1.4, 1.4)],
    [-7851.12, box({
      wall: 0xe4dab0, lower: 0x8e5650, trim: white, door: 0xe4dab0, garage: false, hip: true, drop: 1.5,
      tile: 0x3e4048,
    }, 2.2, 1.8)],
  ],
  '0086776': [
    [-7854.5, box({
      wall: 0xb4c0b4, trim: 0x34363c, door: 0xe6e9e4, frame: 0xe6e9e4, hip: true, tile: 0x5b5e5e, fascia: white,
      rail: 1, iron: 0x1c1c20,
    }, 1.5, 1.7)],
    [-7852.51, box({
      wall: 0xb4c0b4, trim: 0x34363c, rake: white, door: 0xb4c0b4, garage: false, gable: 1, end: 0xb4c0b4,
      hip: true, drop: 1.3, tile: 0x5b5e5e, fascia: white,
    }, 2.2, 1.6)],
  ],
  '0037137': [
    [-7855.43, box({
      wall: 0xaaa49e, trim: white, door: 0xaaa49e, frame: white, hip: true, tile: 0x4c4a46, rail: 1, iron: white,
    }, 1.2, 1.7)],
    [-7853.19, box({
      wall: 0xa49c92, trim: white, door: 0xa49c92, garage: false, hip: true, drop: 1.3, tile: 0x4c4a46,
    }, 2.2, 1.5)],
  ],
  // Block 060750331004017 north of Ocean Avenue, between Springfield Drive
  // and Riverton Drive, from the left camera of the same 2016 drive. The
  // address points number the rows 38 to 88 Springfield and 35 to 87
  // Riverton. Springfield was counted south from the five detached houses
  // of the Sloat block to the pale blue corner house at Ocean Avenue.
  // Riverton was counted south from the footway Emerald Lane and number 31,
  // and 43, 47 and 59 stand beside their doors.
  // Springfield Drive, east side, north to south. 206244647746207,
  // 298189895170398, 522672302439084, 530586221433201, 1846438712179852,
  // 130460529109271, 207554444253023, 811567016437230, 2680231942267252
  // and 732425297453184. Every footprint is stepped: the garage part
  // stands back on the north and a wing stands forward on the south.
  '0047126': [
    [-7880.41, box({
      wall: 0xa6a892, trim: white, rake: 0x5a4038, door: 0xcfccb8, frame: white, gable: 1, end: 0x7a4e48,
      tile: 0x6e4a46, shutters: 0x7a4e48, shelf: 1,
    }, 1.1, 1.4)],
    [-7883.61, box({
      wall: 0xa6a892, trim: white, rake: 0x5a4038, door: 0xa6a892, garage: false, gable: 1, end: 0x7a4e48,
      tile: 0x6e4a46, plants: [1.2, 3.4],
    }, 2.8, 2)],
  ],
  '0033134': [
    [-7882.02, box({
      wall: 0xe9e9e6, trim: white, door: 0xeeeeec, hip: true, tile: 0x8c7a74, shutters: 0xdcdcd8,
    }, 0.9, 1.5)],
    [-7885.17, box({
      wall: 0xe9e9e6, trim: white, door: 0xe9e9e6, garage: false, hip: true, tile: 0x8c7a74, shelf: 1,
      plants: [1, 4],
    }, 2.8, 1.8)],
  ],
  '0080382': [
    [-7883.05, box({ wall: 0xe0dacc, trim: 0x8a9a8a, door: 0xd6c2a0, lights: 0x2c2e34, shelf: 1 }, 2, 1.4)],
    [-7886.24, box({
      wall: 0xd2c0a4, lower: 0xdcd6c8, trim: 0x8a9a8a, door: 0xd2c0a4, garage: false,
    }, 2.6, 1.8)],
  ],
  '0073519': [
    [-7884.82, box({
      wall: 0xb4a682, trim: white, door: 0xeeeeea, hip: true, tile: 0x4a4a52, shutters: 0x1c1c22, shelf: 1,
    }, 1, 1.4)],
    [-7887.26, box({
      wall: 0xb4a682, trim: white, door: 0xb4a682, garage: false, hip: true, tile: 0x4a4a52, shutters: 0x1c1c22,
      plants: [0.8, 2.4, 4],
    }, 2, 1.7)],
  ],
  '0082371': [
    [-7884.91, box({
      wall: 0x8e9084, trim: white, door: 0xdcd9ce, frame: white, lights: 0x25272c, gable: 1, end: 0xdedcd4,
      tile: 0x5a5a5c,
    }, 0.9, 1.2)],
    [-7888.03, box({
      wall: 0xdcdcd0, lower: 0x8e9084, trim: white, door: 0xdcdcd0, garage: false, gable: 1, end: 0xdedcd4,
      tile: 0x5a5a5c, plants: [0.6, 4.3],
    }, 2.6, 1.7)],
  ],
  '0035907': [
    [-7886.21, box({
      wall: 0xa8968a, trim: white, door: 0xa8968a, frame: white, lights: 0x2a2c32, hip: true, tile: 0x444448,
      shelf: 1,
    }, 1, 1.4)],
    [-7889.31, box({
      wall: 0xa8968a, trim: white, door: 0xa8968a, garage: false, hip: true, tile: 0x444448, plants: [1.6],
    }, 2.7, 1.9)],
  ],
  '0080960': [
    [-7886.99, box({
      wall: 0xa4b49a, trim: 0xe9e9e7, door: 0xa8b8a0, frame: 0xe9e9e7, lights: 0x2a2c32, shelf: 1,
    }, 2, 1.4)],
    [-7890.26, box({ wall: 0xa4b49a, trim: 0xe9e9e7, door: 0xa4b49a, garage: false, plants: [1.5] }, 2.6, 1.8)],
  ],
  // The wing of the pink house carries a canted bay window.
  '0034070': [
    [-7888.1, box({
      wall: 0xdcb8ae, trim: 0xe9dcd8, door: 0xdcb8ae, hip: true, tile: 0x7e7e78, shutters: 0xcfa8a0, shelf: 1,
    }, 0.8, 1.3)],
    [-7891.26, box({
      wall: 0xdcb8ae, trim: 0xe9dcd8, door: 0xdcb8ae, garage: false, bay: 1, hip: true, tile: 0x7e7e78, shelf: 1,
    }, 2.2, 1.6)],
  ],
  // From here south the wing is lower than the garage part.
  '0036848': [
    [-7889.78, box({ wall: 0xb25c4c, trim: white, door: 0xb25c4c, frame: white, hip: true, tile: 0x43454a }, 1.1, 1.4)],
    [-7892.2, box({
      wall: 0xb25c4c, trim: white, door: 0xb25c4c, garage: false, hip: true, drop: 0.6, tile: 0x43454a, shelf: 1,
      plants: [1, 3.8],
    }, 2.3, 1.7)],
  ],
  '0074805': [
    [-7890.75, box({
      wall: 0x6a5e56, lower: 0x948c82, trim: 0x3a302a, door: 0x948c82, frame: 0x8a7d70, lights: 0x2e2a28,
      fascia: 0xbcb8ac,
    }, 2.1, 0.8)],
    [-7893.33, box({
      wall: 0x6a5e56, lower: 0x948c82, trim: 0x3a302a, door: 0x6a5e56, garage: false, fascia: 0xbcb8ac, drop: 0.6,
      third: [],
    }, 2, 1.75)],
  ],
  '0072907': [
    [-7891.52, box({
      wall: 0xbcaeaa, trim: white, door: 0xb8aaa6, frame: white, lights: 0x1e2026, gable: 1, end: 0x96989c,
      tile: 0x5a5c60,
    }, 0.9, 1.3)],
    [-7893.99, box({
      wall: 0xbcaeaa, trim: white, door: 0xbcaeaa, garage: false, gable: 1, end: 0x96989c, hip: true, drop: 1,
      tile: 0x5a5c60, plants: [1, 2.4, 3.8],
    }, 1.8, 1.6)],
  ],
  // Riverton Drive, west side, north to south. 305964231060922,
  // 866579180591734, 3896071860448033, 788138185424597, 174452487896733,
  // 469671211007648, 480726996528878 and 4130569640340393. From 35 to 67
  // the entry half stands forward on the north and the garage half stands
  // back under a balcony or a plain window; 47 is one wall.
  '0079852': [
    [-7828.79, tunnel(0xe6e6e4, white, iron, 1.4, 1.65, { hip: true, tile: 0x5a4c4a, plants: [1.2, 2.8] })],
    [-7829.76, box({ wall: 0xe6e6e4, trim: white, door: 0xdcdcd6, hip: true, tile: 0x5a4c4a, rail: 1 }, 2.4, 1.6)],
  ],
  '0081769': [
    [-7829.54, tunnel(0xa48c7a, white, 0x1c1c1e, 1.8, 1.8, { hip: true, tile: 0x4e4e52, fascia: 0x7e6152 })],
    [-7830.51, box({
      wall: 0xa48c7a, trim: white, door: 0xa8968a, frame: 0x9a8472, lights: 0x2a2a2e, hip: true, tile: 0x4e4e52,
      fascia: 0x7e6152, rail: 1, iron: 0x1c1c1e,
    }, 2.3, 1.55)],
  ],
  // A panelled white door stands in the entry of 43.
  '0081709': [
    [-7830.29, box({
      wall: 0xd4d6d0, trim: white, door: 0xd4d6d0, garage: false, entry: 0xe9e9e6, hip: true, tile: 0x5a5c60,
    }, 1.7, 1.55)],
    [-7831.28, box({
      wall: 0xd4d6d0, trim: white, door: 0xe9e9e7, lights: 0x3a3c44, hip: true, tile: 0x5a5c60, rail: 1,
      iron: 0x8a8e98,
    }, 2.3, 1.6)],
  ],
  '0083281': [[-7832.03, {
    wall: 0xe0c8b2, trim: white, door: 0xdcc4ae, frame: white, bay: 1, gable: 1, end: 0xe0c8b2, hip: true,
    tile: 0x66605e, fascia: 0x4a3430, single: -1, entry: 0x8a5a2e, windows: [[2.3, 1.9], [1.6, 1.6]],
  }]],
  '0084853': [
    [-7831.89, tunnel(0xa8aea6, white, 0x1e1e20, 1.7, 1.7, { hip: true, tile: 0x6a6c70, fascia: 0x4a3c38 })],
    [-7832.85, box({
      wall: 0xa8aea6, trim: white, door: 0xeceef0, hip: true, tile: 0x6a6c70, fascia: 0x4a3c38,
    }, 2.1, 1.8)],
  ],
  '0083193': [
    [-7832.67, tunnel(0x7c90b0, white, iron, 1.3, 1.6, {
      gable: 1, end: 0x7c90b0, tile: 0x66686e, plants: [1.4, 2.8],
    })],
    [-7833.65, box({ wall: 0x7c90b0, trim: white, door: 0x8096b6, frame: white, hip: true, tile: 0x66686e }, 2, 2)],
  ],
  '0073165': [
    [-7833.35, tunnel(0xe0c4ba, 0xf0e8e0, iron, 1.6, 1.55, { hip: true, tile: 0x6e5a50 })],
    [-7834.48, box({
      wall: 0xe0c4ba, trim: 0xf0e8e0, door: 0xdcbcb4, frame: 0xf0e8e0, hip: true, tile: 0x6e5a50,
    }, 1.9, 1.8)],
  ],
  '0092300': [
    [-7834.16, tunnel(0xbcb6aa, 0x2c2c30, iron, 1.4, 1.5, { hip: true, tile: 0x7a4c42, fascia: 0xc4beb2 })],
    [-7835.05, box({
      wall: 0xbcb6aa, trim: 0x2c2c30, door: 0xdcdcd8, frame: 0xdcdcd8, lights: 0x4a3c36, hip: true, tile: 0x7a4c42,
      fascia: 0xc4beb2, rail: 1, iron: 0xe4e0d6,
    }, 2.5, 1.8)],
  ],
  '0075711': [
    [-7834.97, tunnel(0xe2d4b8, 0xf0ece0, 0x2a2a2e, 1.8, 1.75, { hip: true, tile: 0x444448 })],
    [-7836.02, box({
      wall: 0xe2d4b8, trim: 0xf0ece0, door: 0xdcd2bc, lights: 0x3a2e2a, hip: true, tile: 0x444448, rail: 1,
      iron: 0xb4b4b6,
    }, 2.1, 1.8)],
  ],
  // At 71, 75 and 87 the garage half stands forward on the south instead,
  // its upper floor over the door.
  '0101539': [
    [-7836.5, tunnel(0xa8b4c4, 0x1e2233, 0x1c1c20, 1.6, 1.6, {
      hip: true, tile: 0x505260, fascia: white, shelf: 1,
    })],
    [-7836.39, box({
      wall: 0xa0bccc, trim: 0x1e2233, door: 0xa8c0cc, frame: 0xa0bccc, bay: 1, hip: true, tile: 0x505260,
      fascia: white,
    }, 2.6, 1.8)],
  ],
  '0100609': [
    [-7837.29, tunnel(0xe9ebe8, 0x26283a, 0x1c1c20, 1.5, 1.5, { hip: true, tile: 0x535459, fascia: 0x7fa848 })],
    [-7837.21, box({
      wall: 0xe9ebe8, trim: 0x26283a, door: 0xeaeaea, frame: 0xe9ebe8, lights: 0x26283a, bay: 1, hip: true,
      tile: 0x535459, fascia: 0x7fa848, rail: 1, iron: 0xb0b2b4,
    }, 2.4, 2)],
  ],
  // 79 and 83 are one wall each, with the balcony of the north half set
  // behind posts.
  '0095291': [[-7838.01, {
    wall: 0xa2b8a2, trim: white, door: 0xe9ecee, frame: 0x20243a, lights: 0x20243a, bay: -1, hip: true,
    tile: 0x4a4e5c, single: -1, gate: 0x1c1c20, windows: [[2.2, 1.8], [1.3, 1.6]], rail: 1, plants: [4.2, 7.2],
  }]],
  '0093924': [[-7838.72, {
    wall: 0xe2dccc, trim: white, door: 0xd9d4c4, frame: 0xe2dccc, bay: -1, hip: true, tile: 0x6e6468, single: -1,
    gate: 0x8a8c90, windows: [[2, 1.6], [1.2, 1.5]], rail: 1, plants: [4.1, 6.6],
  }]],
  // The frame cuts off the south end of 87. The panorama 956085746532923
  // shows the whole front from across Ocean Avenue.
  '0096159': [
    [-7839.51, tunnel(0xe4e0c8, 0x4c4e54, 0xb4b6ba, 1.7, 1.7, { hip: true, tile: 0x5e5050, fascia: 0xe9e6dc })],
    [-7839.45, box({
      wall: 0xe4e0c8, trim: 0x4c4e54, door: 0xcfcfcb, frame: 0xe4e0c8, bay: 1, hip: true, tile: 0x5e5050,
      fascia: 0xe9e6dc,
    }, 2.4, 1.7)],
  ],
  // Block 060750331004018. Eucalyptus Drive, south side, east to west, from
  // the 2016 drive. Kerb numbers 1711 and 1717 fix the order, and what is
  // left of two worn ones, 17.1 and 77, agrees with 1771 and 1777.
  // 962492477922017, 527703398276341, 1389499684761798, 127713219310542,
  // 1433295330348413, 177047690952094, 817947215807407, 535118087863033
  // and 369632837908025.
  // The corner houses at each end are split-level: a garage block at the far
  // end of the long wall and a one-storey wing around the corner. 1701 from
  // 492269685261210, 962492477922017 and 802246444048847.
  '0024630': [
    [-8006.63, {
      wall: 0xc9c2b6, upper: 0xe4e6e8, trim: white, door: 0xe2ded4, bay: 1, single: 1, double: true, wing: -1,
      eave: 1.3, hip: 1, tile: 0x8e8c88, windows: [[2.8, 1.6], [3.2, 1.3]], plants: [1.5, 3.2, 7.6, 9.3],
    }],
    [-8010.03, {
      wall: 0xc9c2b6, trim: white, door: 0xc9c2b6, garage: false, drop: 1.3, hip: true, tile: 0x8e8c88,
      windows: [[2.3, 1.7], [2, 1.7]], plants: [0.9, 3.6, 5.2, 9.2],
    }],
  ],
  '0064339': [[-8039.47, {
    wall: 0xe4ddc8, trim: 0x54463c, door: 0xcbc2b0, frame: 0x80603f, lights: 0x3a3430, bay: -1, hip: true,
    tile: 0x4e4a48, fascia: 0x4a3c36, windows: [[2.5, 1.6], [2.2, 1.5]],
  }]],
  '0067464': [[-8050.29, {
    wall: 0xdccfa2, trim: white, door: 0xf0f0ee, frame: 0xdccfa2, lights: 0x2c3038, bay: -1, hip: true,
    tile: 0x46444a, fascia: 0xe8dcb8, windows: [[2.7, 1.6], [1.8, 1.5]], shutters: 0x3c4638, plain: -1,
  }]],
  // A low wing on the east, then the garage half under its own gable.
  '0032726': [[-8061.2, {
    wall: 0xa3b892, trim: white, door: 0xf1f1ee, frame: 0xd8ddd0, lights: 0x4a5048, bay: 1, single: 1, wing: -1,
    eave: 1.3, gable: 1, end: 0xa3b892, tile: 0x45454b, windows: [[2.1, 1.6], [1.9, 1.5]], plants: [1, 3.6],
  }]],
  // Two storeys of bay windows over the blank east half, one over the garage.
  '0028252': [[-8072.74, {
    wall: 0xdcc2a4, trim: white, door: 0xf1efe8, lights: 0x3a3c44, bay: -1, single: 1, wing: 1, eave: 1.9,
    tower: [2.4, 1.4], tile: 0x56565c, windows: [[2.4, 1.3], [1.6, 1.4]], shutters: 0x3c4250, plants: [3.6],
  }]],
  '0053162': [[-8083.32, {
    wall: 0xb2b3a2, trim: 0xdcdcd4, door: 0xb9b8ac, frame: 0x8e8d82, lights: 0x2c2e30, bay: -1, fascia: 0x96968a,
    brick: 0xa0625a, windows: [[2.3, 1.6], [1.8, 1.5]],
  }]],
  '0090635': [[-8094.19, {
    wall: 0xaeab96, lower: 0x5a5b50, trim: 0xe4e2d8, door: 0x64665f, frame: 0xe0ded4, bay: -1, hip: true,
    tile: 0x56504a, band: 0x9a9a88, brick: 0xa0625a, windows: [[2, 1.6], [1.4, 1.5]],
  }]],
  // A mansard over two storeys with a taller block behind it.
  '0107007': [
    [-8104.97, box({
      wall: 0xdcdcb2, trim: 0xf2f1e2, door: 0xdcdcb2, garage: false, room: [1.5, 1.4], hip: true, steep: true,
      slope: 1.2, drop: 2.5, third: [], tile: 0x5a5b60,
    }, 1.6, 1.6)],
    [-8108.36, box({
      wall: 0xdcdcb2, trim: 0xf2f1e2, door: 0x8a7c70, frame: 0xf2f1e2, hip: true, steep: true, slope: 1.2, drop: 2.5,
      third: [[1.3, 0.8]], tile: 0x5a5b60,
    }, 1.3, 1.8)],
  ],
  // At 1753 and 1759 a low wing stands forward of the garage half.
  '0086121': [
    [-8115.51, box({
      wall: 0xb09e80, trim: white, door: 0xb09e80, garage: false, wing: -1, eave: 1.3, tile: 0x4e4440, plants: [1.9],
    }, 2.6, 1.8)],
    [-8119.01, box({
      wall: 0xae9878, trim: white, door: 0xa8b4be, frame: 0x2c2826, gable: 1, end: 0xae9878, tile: 0x5e5048,
    }, 1.4, 1.9)],
  ],
  '0081195': [
    [-8125.92, box({
      wall: 0xb9a88c, trim: white, door: 0xb9a88c, garage: false, wing: -1, eave: 0.9, tile: 0xd2d0c8,
      planter: 0x96665c, plants: [0.5, 4.4],
    }, 2.8, 1.8)],
    [-8129.44, box({
      wall: 0xb9a88c, trim: white, door: 0xe9e5da, frame: 0x9a8468, lights: 0x4a3c34, rail: 1, iron,
    }, 2, 1.5)],
  ],
  '0064502': [[-8136.52, {
    wall: 0xdde2e6, trim: 0xf4f4f2, door: 0xe2e4e4, bay: -1, hip: true, tile: 0x6a5f55, shutters: 0x2e2a2c,
    windows: [[1.7, 1.5], [1.6, 1.4]],
  }]],
  '0063263': [[-8145.43, {
    wall: 0xe8e7de, lower: 0x9a645c, trim: white, door: 0xe8e6dc, bay: -1, hip: true, tile: 0x5c5350,
    windows: [[2.5, 1.7], [1.7, 1.6]], shutters: 0xf6f6f0, plain: -1, plants: [8],
  }]],
  '0062573': [[-8154.76, {
    wall: 0xbfc4cc, upper: 0x56627a, lower: 0xc4c8d0, trim: white, door: 0x465068, frame: 0xe6e8ea, bay: -1,
    hip: true, tile: 0x50545a, fascia: 0x3a4250, windows: [[2.4, 1.7], [2, 1.8]], rail: 1, iron: 0x3a4458,
    plants: [4.1, 7.9],
  }]],
  '0059133': [[-8164.43, {
    wall: 0xb3a791, lower: 0xe6e4d2, trim: 0xf0eee0, door: 0xdcdac6, bay: -1, hip: true, tile: 0x68544e,
    apron: 0xeceadc, brick: 0xa0625a, windows: [[2.6, 1.4], [2.1, 1.4]],
  }]],
  '0063700': [[-8174.59, {
    wall: 0xc4c2ba, trim: white, door: 0xe6e5de, lights: 0x34343a, bay: -1, hip: true, tile: 0x6c6a6a,
    brick: 0x9c6e64, windows: [[2.5, 1.7], [1.5, 1.6]], shutters: 0xeceae2, plain: -1, plants: [1.2, 4.1],
  }]],
  // 1795 in its paint of 2026, from the panoramas 1096167933414897,
  // 1472106588123515 and 39513276894985266. Its garage block is from
  // 369632837908025 and the wing beside it from 452207719215906.
  '0024251': [
    [-8190.42, {
      wall: 0xd6cab2, trim: 0x4e443c, door: 0xcfc3ac, frame: white, lights: 0x3a3634, bay: -1, single: -1,
      double: true, wing: 1, eave: 1.5, hip: -1, tile: 0x7c6c62, fascia: 0x968876, windows: [[3.2, 1.4], [3, 1.5]],
      plants: [1.6, 3.2, 9.6, 17.6, 19.6],
    }],
    [-8211.43, {
      wall: 0xd6cab2, trim: 0x4e443c, door: 0xd6cab2, garage: false, drop: 1.5, hip: true, tile: 0x7c6c62,
      fascia: 0x968876, windows: [[2, 1.6], [3.2, 1.7]], plants: [0.8, 3.6, 5.2, 7.6],
    }],
  ],
  // Gellert Drive, north side, west to east, from the 2024 panoramas on
  // Lake Merced Boulevard. Their height order matches the footprints:
  // 871756111232260, 1062965328499109, 2805432952951859, 2014123535711630,
  // 1219982975868195, 537859638612379, 1743825813060414 and 831210042550102.
  '0017081': [
    [-8185.83, box({
      wall: 0x969a7e, trim: white, door: 0x969a7e, garage: false, wing: -1, eave: 1.1, tile: 0x66696c,
      plants: [0.9, 2.3, 3.7, 5.1],
    }, 4, 1.9)],
    [-8181.27, box({
      wall: 0x969a7e, trim: white, door: 0xd2cebb, double: true, hip: true, tile: 0x66696c, shelf: 1,
    }, 4, 1.9)],
    // Its Clearfield Drive side, from 1138656965365318, 29216064274658191
    // and 1370242711636738: two storeys of windows, then the low wing.
    [-8197.42, {
      wall: 0x969a7e, trim: white, door: 0x969a7e, garage: false, room: [2.4, 1.5], hip: true, tile: 0x66696c,
      shelf: 1, windows: [[2.6, 1.4], [2.2, 1.4]], plants: [4.9, 6.3, 8.3],
    }],
    [-8189.92, {
      wall: 0x969a7e, trim: white, door: 0x969a7e, garage: false, blank: -1, drop: 1.1, hip: true, flush: -1, tile: 0x66696c,
      planter: 0xb09a88, windows: [[1.8, 1.7], [2.2, 1.7]], plants: [5.4, 7.2],
    }],
  ],
  '0048407': [[-8174.42, {
    wall: 0x8b8f8a, trim: 0x44474c, door: 0x5a5a62, frame: 0x8b8f8a, bay: 1, fascia: 0x4c4e52, drop: 2.3,
    third: [[2.2, 1.5], [2.2, 1.5]], windows: [[3, 1.8], [3, 1.8]],
  }]],
  // Gables over the west half at both upper storeys, a balcony on the east.
  '0043270': [[-8165.08, {
    wall: 0x98a296, trim: white, door: 0xb4b8b4, frame: white, lights: 0x3a4044, bay: -1, gable: -1, end: 0x98a296,
    crown: -1, tile: 0x5c5e62, drop: 2.7, third: [[1.3, 1], [2.6, 1.8]], deck: 1, iron: 0xe4e6e2,
    windows: [[2.6, 1.7], [2.7, 1.8]], plants: [0.5, 4.7, 8.8],
  }]],
  '0025957': [[-8155.37, {
    wall: 0xe4e7ea, lower: 0x8a8e90, trim: 0x54585e, door: white, frame: 0x8a8e90, single: 1, wing: -1, eave: 1.5,
    gable: 1, end: 0xe4e7ea, rake: 0x6a6e74, tile: 0x50545a, windows: [[2.6, 1.3], [2.1, 1.7]],
    planter: 0x8a8e90, plants: [0.9, 2.2, 3.5],
  }]],
  '0022336': [[-8146.25, {
    wall: 0xcfbf88, trim: 0xe8e0b4, door: 0xcaba82, frame: 0xb9a976, single: -1, bay: -1, hip: -1, wing: 1,
    eave: 0.9, tile: 0x46484e, planter: 0xb58672, windows: [[3.2, 1.8], [3.8, 1.9]], plants: [4.9],
  }]],
  '0045097': [[-8135.18, {
    wall: 0x9a7a64, block: 0xa57260, trim: 0xe2dacc, door: 0xb29a7e, frame: 0x9a7a64, lights: 0x3a302a, bay: 0,
    fascia: 0x564842, drop: 2.5, third: [[2.5, 1.6], [2.5, 1.6]], windows: [[3.3, 1.9], [3.1, 1.7]], plants: [5],
  }]],
  '0056023': [[-8124.92, {
    wall: 0xaebfd4, upper: 0x7088a8, trim: white, door: 0xbccfe2, lights: 0x3c4a60, bay: -1, gable: -1,
    end: 0xb6c4d4, tile: 0x5a626e, drop: 2.6, third: [[1.9, 1.3], [1.7, 1.3]], windows: [[2.2, 1.8], [2.1, 1.7]],
    shutters: 0x7088a8, plain: -1, plants: [0.9, 4.6],
  }]],
  // A barn gable in a steep roof, and a railed balcony on the east half.
  '0052609': [[-8114.09, {
    wall: 0xb7a888, trim: 0xe4dcc8, door: 0xbcac8e, frame: 0xa8987a, hip: true, steep: true, drop: 2.5,
    tile: 0x3e3a3e, fascia: 0x3e3634, barn: [5.6, 3.1], third: [[2.7, 1.5]], windows: [[2, 1.6], [2.3, 1.7]], rail: 1,
    iron: 0x985e50, plants: [4.7, 9],
  }]],
  '0045575': [[-8103.3, {
    wall: 0xe4e0cc, trim: 0x46606e, door: 0xdfe3e0, frame: 0x46606e, lights: 0x36444e, bay: -1, fascia: 0x566a72,
    drop: 2.5, third: [[5, 1.7]], windows: [[3.1, 1.8], [3.3, 1.8]],
  }]],
  '0044056': [[-8091.88, {
    wall: 0xdcc2c6, trim: 0xf0e6e8, door: 0xdcc4c8, frame: 0xe9dcde, lights: 0x3c3a44, bay: -1, drop: 2.8,
    third: [[2.2, 1.7], [3, 1.9]], deck: true, open: true, iron: 0xe6dadd, windows: [[2.9, 1.6], [2.9, 1.6]],
    plants: [8.6],
  }]],
  '0037700': [[-8079.53, {
    wall: 0xdcd5ba, trim: white, door: white, lights: 0x2e3038, bay: -1, hip: true, steep: true, tile: 0x2e323c,
    windows: [[2.7, 1.8], [2.7, 1.8]],
  }]],
  // The top storey is glazed from side to side.
  '0051483': [[-8068.1, {
    wall: 0x86827e, trim: 0xe2e4e4, door: 0x5e626a, bay: 1, drop: 2.5,
    third: [[2.3, 1.9], [2.3, 1.9], [2.3, 1.9], [2.3, 1.9]], windows: [[2.7, 1.7], [2.8, 1.8]], plants: [9.1],
  }]],
  '0050841': [[-8056.4, {
    wall: 0x82877a, trim: white, door: 0x989e8c, bay: 1, drop: 2.3, third: [[3, 1.3]],
    windows: [[2.7, 1.6], [2.5, 1.6]], shutters: 0xe6e8e4, plain: -1, plants: [0.7, 9.2],
  }]],
  '0031816': [[-8043.12, {
    wall: 0x8ea0ae, trim: 0xa9b8c2, door: 0x666c7e, frame: 0x8ea0ae, bay: -1, fascia: 0x66727c, drop: 2.7,
    third: [[2.3, 1.5], [2.3, 1.5]], deck: true, open: true, iron: 0xa9b8c2, glass: 0x3a4450,
    windows: [[2.8, 1.8], [2.9, 1.9]],
  }]],
  // The corner house, on its Gellert Drive side. The wall on Everglade Drive
  // keeps its photograph of the entry and the two garages.
  '0027431': [[-8031.54, box({
    wall: 0x8a867c, trim: white, door: 0x8a867c, garage: false, drop: 2.3, third: [[2.2, 1.3], [2.8, 1.3]],
    planter: 0xa67464, plants: [1, 2.6, 7.4, 9.4],
  }, 5, 2)]],
  // Clearfield Drive, east side, north to south, from the 2026 panoramas.
  // 1650388753454189, 39513276894985266, 29609029692015202,
  // 1425658725764553, 1055637647519270 and 1961965751449370.
  '0104408': [[-8211.98, {
    wall: 0xccb69e, trim: white, door: 0xd2b8a4, lights: 0x3a3634, bay: -1, hip: true, steep: true, tile: 0x765048,
    fascia: 0x7e403e, windows: [[2.1, 1.7], [1.2, 1.8]], rail: 1, iron: 0x94685e,
  }]],
  '0089013': [[-8212.5, {
    wall: 0xbbae98, trim: white, door: 0xeaeaec, bay: -1, hip: true, tile: 0x8c6c60, fascia: 0xe9e4d8, shelf: -1,
    windows: [[2.6, 1.5], [2.1, 1.4]],
  }]],
  '0065955': [[-8210.36, {
    wall: 0xe9e5da, trim: 0x5a7352, door: 0xf0f0ee, frame: 0x5a7352, lights: 0x4a5248, bay: -1, hip: true,
    tile: 0x85807a, windows: [[2.6, 1.6], [2, 1.5]], plants: [0.5, 4.1],
  }]],
  '0054487': [[-8207.79, {
    wall: 0xdfb89e, trim: 0xe9dcd0, door: 0xa87468, frame: 0xcc9a86, bay: -1, fascia: 0xbe8672,
    windows: [[2.6, 1.6], [2.2, 1.5]], plants: [4.4, 7.6],
  }]],
  // Everglade Drive, west side, south to north. House number 211 by the
  // stair in 802246444048847 fixes the pair in 247152877186430.
  '0059354': [[-8016.84, {
    wall: 0xa6b9be, trim: white, door: 0xeceeee, bay: 1, hip: true, tile: 0x4e4a4a, apron: 0xbccdd2,
    brick: 0xa0625a, windows: [[2.5, 1.5], [2.9, 1.6]],
  }]],
  '0044349': [[-8013.84, {
    wall: 0xb6ae94, trim: 0xefece0, door: 0xc9c2aa, lights: 0x4a4a48, bay: 1, gable: 1, end: 0xb0a88e,
    tile: 0x4c4a48, shelf: -1, brick: 0xa0625a, windows: [[1.8, 1.7], [2.7, 1.7]], plants: [4.3],
  }]],
  // Block 060750331004019. Gellert Drive, north side, west to east, from the
  // 2024 panoramas on Lake Merced Boulevard. Eighteen houses stand on eighteen
  // footprints, and the three-storey ones are the tall footprints.
  // 831210042550102, 881710346846092, 3745600405651799, 496084709900238,
  // 1481499902569896, 1744293153056891, 1174190903680180, 538692501905812,
  // 1697599350781184, 1095717258553166 and 1822707098139359.
  // The corner house has a gable over one wide window here. Around the corner
  // stands a bay over its garage, then the porch and a small window.
  '0023440': [
    [-8005.66, box({
      wall: 0xd9cfb4, trim: white, door: 0xd9cfb4, garage: false, gable: 0, end: 0xcfc4a8, tile: 0x77706a,
      plants: [0.4, 4.7, 6.1, 9.6],
    }, 6, 1.9)],
    [-7999.69, box({
      wall: 0xd9cfb4, trim: white, door: 0xe2dccb, bay: 0, tile: 0x77706a,
    }, 2.4, 1.5)],
    [-8001.8, box({
      wall: 0xd9cfb4, trim: 0xe6ddc6, door: 0xd9cfb4, garage: false, entry: 0x7a5a48, blank: 0, fascia: 0x77706a,
    }, 1, 1)],
    [-8001.78, {
      wall: 0xd9cfb4, trim: white, door: 0xd9cfb4, garage: false, blank: 1, fascia: 0x77706a,
      windows: [[1.1, 1.5], [1, 1]], plants: [7.6],
    }],
  ],
  '0050884': [[-7995.34, {
    wall: 0x98a4a2, trim: white, door: 0xf0f2f2, lights: 0x3c444a, bay: 1, gable: 1, rise: 0.7, end: 0x98a4a2, rake: 0x565e62,
    fascia: 0x565e62, tile: 0x5c6266, drop: 2.5, third: [[3.8, 1.5]], windows: [[3, 1.8], [2.7, 1.7]],
    plants: [8.9],
  }]],
  '0036703': [[-7984.02, {
    wall: 0xdc9c7c, trim: 0xdccfc4, door: 0xac6450, frame: 0xa45c4a, bay: 1, fascia: 0x96503c, drop: 2.9,
    third: [[3.6, 1.8], [3.6, 1.8]], windows: [[3, 1.9], [3.2, 1.9]],
  }]],
  // Gables over the east half and over the middle of the top storey.
  '0065201': [[-7972.83, {
    wall: 0x5e5652, lower: 0x9cc6cc, trim: white, door: 0xf2f3f2, lights: 0x58686e, bay: 1, gable: 1, rise: 0.7, end: 0x5e5652,
    crown: 0, tile: 0x6c645e, drop: 2.4, third: [[3, 1.5]], windows: [[2.7, 1.8], [2.7, 1.8]], plants: [0.4, 8.9],
  }]],
  '0041105': [[-7962.8, {
    wall: 0xa0a4a6, trim: 0xe4e4e0, door: 0xc8ced2, frame: white, lights: 0x50565c, bay: 0, drop: 2.4,
    third: [[1.8, 1.4], [1.8, 1.4]], windows: [[2.9, 1.6], [3, 1.6]], plants: [9.9],
  }]],
  '0065195': [[-7951.56, {
    wall: 0x6a84ac, trim: 0xe6eaee, door: 0x8494ac, frame: white, lights: 0x4a5870, bay: 1, drop: 2.5,
    fascia: 0x5a6a84, third: [[2.7, 1.5], [2.7, 1.5]], windows: [[3.1, 2], [2.8, 1.8]], plants: [8.6],
  }]],
  // A low lime-green wing on brick, and the garage in the white half.
  '0025537': [
    [-7941.23, box({
      wall: 0x94bc5c, lower: 0xb08c78, trim: white, door: 0x94bc5c, garage: false, drop: 1.3, third: [[1.7, 0.7]],
      fascia: 0x3c464e,
    }, 2.8, 1.8)],
    [-7935.34, box({
      wall: 0xe9ebec, trim: white, sash: 0x46566a, door: 0xe4e6e8, frame: 0x46566a, lights: 0x46566a,
      fascia: 0x3c464e,
    }, 2.4, 1.5)],
  ],
  '0047978': [[-7930.69, {
    wall: 0x98a2a6, trim: white, door: 0xc4ced4, frame: white, lights: 0xb0bcc4, bay: 1, drop: 2.5,
    third: [[2.6, 1.6], [2.4, 1.6]], windows: [[3.8, 1.9], [3.6, 1.9]], plants: [0.5, 5, 9.6],
  }]],
  '0067787': [[-7919.19, {
    wall: 0xa29c8a, trim: 0xe9e4d8, door: 0x5c4640, frame: 0xc8bca8, bay: 1, gable: 1, rise: 0.7, end: 0xa29c8a, crown: 0,
    fascia: 0x6a6056, tile: 0x6a6056, drop: 2.4, third: [[2.8, 1.5]], windows: [[2.6, 1.7], [2.7, 1.7]],
    plants: [0.4, 8.8],
  }]],
  // Two dormer windows in a mansard over white boards.
  '0060274': [[-7908.71, {
    wall: 0xe9eae8, lower: 0xa47c68, trim: white, door: 0xf0f0ee, frame: 0xe4dcd0, bay: 1, hip: true, steep: true,
    drop: 2.5, tile: 0x5c5456, fascia: 0xdcdad4, third: [[2.4, 1.5], [2.4, 1.5]], windows: [[2.6, 1.6], [2.3, 1.6]],
    plants: [0.6, 9.1],
  }]],
  '0042057': [[-7898.39, {
    wall: 0xcfccc0, trim: 0xe2dfd4, sash: 0x8a8c84, door: 0x9a9e98, frame: 0x787a74, bay: 1, fascia: 0x8a8a82,
    drop: 2.6, third: [[2.5, 1.5]], windows: [[2.4, 1.9], [2.5, 1.9]], shutters: 0x7e8486, plants: [9.5],
  }]],
  '0032252': [[-7888.01, {
    wall: 0x8098b8, trim: white, door: 0xf1f2f2, bay: 1, drop: 2.1, third: [[4.8, 1.3]],
    windows: [[3.5, 2], [2.9, 1.8]], plants: [9.6],
  }]],
  '0057528': [[-7876.98, {
    wall: 0x767a72, trim: white, door: 0x4a3a36, frame: 0xe4e2da, bay: 1, gable: 1, rise: 0.6, end: 0x767a72, tile: 0x6c6a62,
    drop: 2.3, third: [[4.2, 1.5]], windows: [[2.9, 1.8], [3, 1.8]], plants: [0.3, 9.2],
  }]],
  '0018653': [[-7865.37, {
    wall: 0xa6acb0, trim: white, door: 0x4c5258, frame: 0x6a7076, lights: 0x343a40, single: 1, wing: -1, eave: 1.2,
    bay: 1, gable: 1, end: 0xa6acb0, tile: 0x5a5e66, windows: [[3.1, 1.7], [2.8, 1.5]],
  }]],
  '0024253': [[-7854.91, {
    wall: 0xdcb8a0, trim: white, door: 0xded6c8, lights: 0x5a4c44, single: 1, wing: -1, eave: 0.9, bay: 1,
    tile: 0xd6d2c8, windows: [[2.8, 1.8], [2.4, 1.5]], plants: [0.7, 2.3, 4.2],
  }]],
  // A steep slate roof over the garage half and a slate slope over the wing.
  '0057913': [[-7844.49, {
    wall: 0xe6e5de, trim: white, door: 0xeeeeea, single: -1, wing: 1, eave: 1.5, hip: -1, steep: true, tile: 0x4a4e5a,
    windows: [[1.9, 1.7], [2.3, 1.7]], rail: -1, iron: white, plants: [3.8, 5.6, 7.4],
  }]],
  '0032026': [[-7835.9, {
    wall: 0xdfd8c6, trim: white, sash: 0x58698a, door: 0xcfcabe, frame: 0xdfd8c6, single: -1, wing: 1, eave: 1,
    bay: -1, gable: -1, end: white, tile: 0x5c6068, windows: [[2.5, 1.7], [2.2, 1.7]], plants: [0.3, 5.4, 7.4],
  }]],
  // One storey over brick at the corner of Middlefield Drive.
  '0025230': [[-7826.96, {
    wall: 0x9cacb8, trim: white, door: 0x9cacb8, garage: false, planter: 0xb07464, hip: true, tile: 0x666a72,
    windows: [[2.9, 1.6], [2.5, 1.6]], plants: [0.9, 2.4, 3.9],
  }]],
  // Eucalyptus Drive, south side, west to east, from the 2016 drive. Each has
  // two walls, the east one standing forward but at 1415.
  // 952212122217450, 475913870186683, 1688227381386378, 1359208421139201,
  // 370201644317731 and 2945057829063436.
  '0069593': [
    [-7838.81, box({
      wall: 0xd6bf9e, trim: 0xf0ead8, door: 0xcdb692, frame: 0x9a987c, apron: 0x9a987c, fascia: white,
    }, 2.3, 1.5)],
    [-7842.87, box({
      wall: 0x9a987c, lower: 0xd6bf9e, trim: 0xf0ead8, door: 0xcdb692, frame: 0x9a987c, hip: true, tile: 0x6a5a50,
      fascia: 0x564640, quoins: 0xf0ead8, plants: [3.6],
    }, 2.6, 1.6)],
  ],
  '0071480': [
    [-7827.92, box({
      wall: 0xd4cac0, lower: 0xe2e2da, trim: white, sash: 0x3c3a3e, door: 0xcec8c0, frame: white, lights: 0x34343a,
      hip: true, tile: 0x72726e, shelf: 1, plants: [4.3],
    }, 2.7, 1.5)],
    [-7832.06, box({
      wall: 0xe2e2da, trim: white, sash: 0x3c3a3e, door: 0xcec8c0, frame: white, lights: 0x34343a, hip: true,
      tile: 0x72726e,
    }, 2.7, 1.5)],
  ],
  '0028012': [
    [-7816.43, box({
      wall: 0xdfdbd0, trim: white, sash: 0x34343a, door: 0xe8deb8, lights: 0x3c3c44, apron: 0xecebe4,
      fascia: 0xe6e2d8, plants: [0.4, 4.6],
    }, 2.5, 1.6)],
    [-7820.96, box({
      wall: 0xdfdbd0, trim: white, sash: 0x34343a, door: 0xe8deb8, lights: 0x3c3c44, fascia: 0xe6e2d8,
      plants: [3.6],
    }, 2.6, 1.6)],
  ],
  '0030922': [
    [-7804.58, box({
      wall: 0xdad3c0, lower: 0xb05a50, trim: 0xe6e0d0, sash: white, door: 0xe2dfd2, lights: 0x3c3c48,
    }, 1.9, 1.8)],
    [-7807.2, box({
      wall: 0xdad3c0, lower: 0xb05a50, trim: 0xe6e0d0, sash: white, door: 0xe2dfd2, lights: 0x3c3c48, bay: 1,
      plants: [0.3, 5.6],
    }, 3.3, 2.1)],
  ],
  // One storey: a two-car garage at the west end, the porch beside it, and
  // two rooms stepping back behind the trees at the corner.
  '0019922': [
    [-7784.85, {
      wall: 0xcfae86, trim: 0xcfae86, door: 0xcca982, frame: 0xa88a68, storey: 0.8, blank: 0, single: 1, double: true,
      entry: 0x6a6a64, hip: true, tile: 0x4a4a4e, fascia: 0x3e3a3a, windows: [[1, 1], [1, 1]],
    }],
    [-7782.06, box({
      wall: 0x9a9a92, trim: white, door: 0x9a9a92, storey: 0.8, blank: 0, garage: false, room: [2, 1.5],
      fascia: 0x3e3a3a,
    }, 1, 1)],
    [-7780.22, box({
      wall: 0xcfae86, trim: white, door: 0xcfae86, storey: 0.8, blank: 0, garage: false, room: [1.1, 1.4],
      fascia: 0x3e3a3a,
    }, 1, 1)],
    [-7783.35, box({
      wall: 0xcfae86, trim: white, door: 0xcfae86, storey: 0.8, blank: 0, garage: false, room: [1.9, 1.6],
      fascia: 0x3e3a3a, plants: [1.2, 4.2],
    }, 1, 1)],
  ],
  // Everglade Drive, east side, north to south. 519650349201050, and the plate
  // 220 beside its garage.
  '0093614': [[-7988.47, {
    wall: 0xb6b4b0, lower: 0x8c8a86, trim: 0xe2dcd4, door: 0x98948e, frame: 0x48444a, bay: -1, gables: true,
    end: 0x84807c, rake: 0x96928e, tile: 0x5c5856, windows: [[2.3, 1.5], [2.9, 1.6]], plants: [4.2, 7.9],
  }]],
  '0092425': [[-7991.61, {
    wall: 0xbcb098, lower: 0xe2e0d6, trim: 0xa89a84, sash: 0x86525a, door: 0xb8a690, frame: 0x86525a, bay: -1,
    hip: true, tile: 0x746458, fascia: 0x6e4648, rail: 1, iron: 0xa89a84, windows: [[2.9, 1.6], [2.2, 1.7]],
    plants: [4.3, 8],
  }]],
  // Middlefield Drive, west side. Only the north half of 221 is clear, in
  // 290384789240647 from the Eucalyptus Drive crossing.
  '0064572': [[-7789.03, {
    wall: 0xc2c6ac, trim: white, door: white, bay: 1, hip: true, tile: 0x8a888a, apron: 0xe6e8da,
    windows: [[2, 1.5], [3.1, 1.6]], plants: [8],
  }]],
  // Block 060750331004020, between Riverton and Middlefield drives. Riverton
  // Drive, east side, north to south, from the side camera of the 2016 drive:
  // 502871277751094, 790540824926178, 351122763013160, 256389962894037,
  // 993150331493822 and 491481938707755. The plates 110, 158, 166 and 182 fix
  // the count. 110 was repainted grey by 1201965081042850 of 2024.
  '0053156': [[-7821.55, {
    wall: 0x8c908e, trim: white, door: 0xbcc4c6, frame: 0xe6e8e6, bay: -1, single: -1, wing: 1, gable: -1,
    end: 0x9ca09e, tile: 0x56585c, shelf: 1, windows: [[1.7, 1.6], [1.7, 1.7]], plants: [0.3, 5.2, 7.9],
  }]],
  // A mansard over the garage half and a lower one over the wing.
  '0076797': [[-7822.62, {
    wall: 0xc4b4ae, trim: 0xe4dad6, sash: white, door: 0xe8e8e6, bay: -1, single: -1, wing: 1, eave: 1, hip: -1,
    steep: true, tile: 0x3c3c42, quoins: 0xcec0ba, windows: [[1.9, 1.5], [2.3, 1.8]], plants: [4.7, 6.1, 7.5],
  }]],
  '0037113': [[-7823.91, {
    wall: 0xaeaca4, trim: 0x98968a, sash: white, door: 0xe4e6e8, frame: 0x8a887e, bay: -1, single: -1, wing: 1,
    eave: 0.7, tile: 0x8a887e, shelf: 1, windows: [[1.8, 1.2], [1.9, 1.5]], plants: [0.3, 7.9],
  }]],
  // Seen only at an angle, in 941916319918961 and 862260044357838.
  '0067020': [[-7825.21, {
    wall: 0x8c98a4, lower: 0x5a4842, trim: white, door: 0xb4bcc8, frame: white, bay: -1, hip: true, tile: 0x56565c,
    windows: [[2.5, 1.6], [1.6, 1.5]], plants: [0.3, 4.1],
  }]],
  // A small gable over the north half stands before one across the house.
  '0069580': [[-7826.06, {
    wall: 0xbeb8ac, lower: 0x827c6e, trim: 0xa89e86, sash: 0x5a5248, door: 0xbab4a8, frame: 0x6c6250, bay: -1,
    gable: 0, gables: -1, end: 0x8a8474, rake: 0xb4ac98, tile: 0x6a6660, windows: [[2.1, 1.4], [2.6, 1.4]],
    plants: [2, 7.7],
  }]],
  '0101307': [[-7827.14, {
    wall: 0xb6aca0, trim: 0xd6cec4, sash: white, door: 0xaeaea2, bay: -1, hip: true, steep: true, tile: 0x5c5046,
    quoins: 0xc4bab0, shutters: 0xdcd6cc, plain: -1, rail: 1, iron: 0x2e2c2c, windows: [[2.5, 1.7], [1.1, 1.8]],
    plants: [0.4, 4.1, 7.6],
  }]],
  '0093107': [[-7828.37, {
    wall: 0xe2e3e4, lower: 0x68727c, trim: 0x5c6672, sash: white, door: 0x6a7480, frame: 0x34384c, bay: -1,
    hip: true, tile: 0x4a4a50, fascia: 0x30323a, apron: 0x6c7682, brick: 0x8c5a50, windows: [[2.5, 1.5], [2.7, 1.5]],
    plants: [4.2],
  }]],
  // From here on each house has two walls, the south one standing forward.
  '0114315': [
    [-7825.63, box({
      wall: 0x9a9c86, trim: 0xc4c6b6, sash: white, door: 0xa0a28e, frame: 0x34343a, hip: true, steep: true,
      tile: 0x3c3e44,
    }, 1.4, 1.5)],
    [-7829.16, box({
      wall: 0x9a9c86, trim: 0xc4c6b6, sash: 0x2c2c34, door: 0x9a9c86, garage: false, hip: true, steep: true,
      drop: 0.7,
      rise: 2, tile: 0x3c3e44, quoins: 0xa8aa96, plants: [0.9, 2.9],
    }, 1.9, 1.8)],
  ],
  '0085065': [
    [-7826.91, box({
      wall: 0xd0cab8, lower: 0xc0ac9e, trim: 0xded6be, sash: white, door: 0xccc6b2, fascia: 0xc6c0ac, shelf: 1,
    }, 1.6, 1.2)],
    [-7830.1, box({
      wall: 0xc0ac9e, trim: 0xded6be, sash: white, door: 0xc0ac9e, garage: false, fascia: 0xc6c0ac, shelf: 1,
    }, 2.5, 1.7)],
  ],
  '0084854': [
    [-7828.12, box({
      wall: 0xb0aca4, trim: white, door: 0x9a988e, frame: 0xd0cec6, lights: 0x3a3c40, fascia: 0xc8c6c0,
    }, 1.9, 1.3)],
    [-7831.31, box({
      wall: 0xa6a298, trim: white, door: 0xa6a298, garage: false, fascia: 0xc8c6c0, plants: [0.5, 1.8, 3.1, 4.3],
    }, 2.4, 1.7)],
  ],
  '0084524': [
    [-7828.96, box({
      wall: 0x98a098, trim: white, door: white, hip: true, tile: 0x4a4c50, shutters: 0x3a404a, shelf: 1,
      plants: [0.3],
    }, 1.2, 1.5)],
    [-7832.15, box({
      wall: 0x98a098, trim: white, door: 0x98a098, garage: false, hip: true, tile: 0x4a4c50, plants: [0.9, 2, 3.8],
    }, 2.5, 1.8)],
  ],
  // 1450 Eucalyptus Drive at the Riverton corner, from 560949564908020 and
  // 285973643159206: one storey on the west, two over the garage pair. The
  // far wall of each corner house is blank and steps down with its wing.
  '0026840': [
    [-7834.85, {
      wall: 0xc6bea8, trim: white, door: 0xe6e2d8, frame: white, single: 1, double: 2, wing: -1, eave: 1.3,
      turn: 3.4, hip: 1,
      tile: 0x5c6068, rail: 1, iron: 0x5a5248, brick: 0xb49a84, porch: 1, entry: 0x6a5444, pair: [4.6, 4.4],
      windows: [[1.9, 1.6], [1, 1.6]], plants: [1, 2.6, 4.2, 5.8],
    }],
    [-7833.32, {
      wall: 0xc6bea8, trim: white, door: 0xc6bea8, garage: false, drop: 1.3, hip: true, tile: 0x5c6068,
      windows: [[2.1, 1.6], [2.5, 1.6]], plants: [2.2, 3.8, 5.4, 7],
    }],
    [-7813.1, {
      wall: 0xc6bea8, trim: white, door: 0xc6bea8, garage: false, blank: 0, wing: 1, eave: 1.3, turn: 3.4, hip: -1,
      tile: 0x5c6068, windows: [[1, 1], [1, 1]],
    }],
  ],
  // Middlefield Drive, west side, south to north, from the same camera:
  // 835426210387053, 299722831715992, 153276473400816, 224049606190355 and
  // 1702463466602265. The plates 191, 151 and 143 fix the count. 119 and 111
  // are seen only from Ocean Avenue, in 1276367063745323 and 873114628093310.
  '0089493': [
    [-7778.05, box({
      wall: 0x62666f, lower: 0x8c5a50, trim: white, door: 0x62666f, garage: false, hip: true, tile: 0x44464c,
    }, 2.5, 1.9)],
    [-7780.66, box({
      wall: 0x62666f, trim: white, door: 0x58607a, frame: white, gable: 1, end: 0x565c70, tile: 0x44464c, shelf: 1,
    }, 1.6, 1.5)],
  ],
  '0085192': [
    [-7776.92, box({
      wall: 0x8c8674, lower: 0x766a5a, trim: 0x703c3e, sash: white, door: 0x766a5a, garage: false, hip: true,
      tile: 0x664844, fascia: 0x5c3436, plants: [3.4],
    }, 2.5, 1.6)],
    [-7779.63, box({
      wall: 0x766a5a, trim: 0xa8a290, sash: white, door: 0x9a8e7e, frame: 0x7a3c40, lights: 0x2e2a2c, hip: true,
      tile: 0x664844, fascia: 0x5c3436, rail: 1, plants: [3.3],
    }, 1.3, 1.8)],
  ],
  '0121068': [
    [-7775.94, box({
      wall: 0x7a8290, trim: 0xd0d6de, sash: white, door: 0x7a8290, garage: false, hip: true, steep: true,
      tile: 0x3e4046, quoins: 0x848c9a, plants: [0.5, 3.4],
    }, 2.3, 1.9)],
    [-7778.47, box({
      wall: 0x7a8290, trim: 0xd0d6de, sash: white, door: 0x6c7686, frame: white, lights: 0x34384a, hip: true,
      steep: true, tile: 0x3e4046,
    }, 1.3, 1.4)],
  ],
  '0081911': [
    [-7774.83, box({
      wall: 0xc6c8c0, trim: white, door: 0xc6c8c0, garage: false, planter: 0xa08a76, plants: [1.2, 4.2],
    }, 2.1, 1.6)],
    [-7777.18, box({
      wall: 0xbcbcb2, trim: white, door: 0xd0d0cc, frame: white, lights: 0x26282e,
    }, 2, 1.3)],
  ],
  '0047657': [
    [-7773.66, box({
      wall: 0xc2beb4, trim: 0x6a6866, sash: 0x2e2e32, door: 0xc2beb4, garage: false, gable: 1, rise: 1.4,
      end: 0xc2beb4,
      rake: 0x4a484a, tile: 0x4c4c50, shelf: 1,
    }, 2.5, 2)],
    [-7776.46, box({
      wall: 0xc2beb4, trim: 0x6a6866, sash: 0x2e2e32, door: 0xc6c2b8, frame: 0xd8d6d0, lights: 0x2c2e34, gable: 1,
      end: 0xc2beb4, rake: 0x4a484a, tile: 0x4c4c50,
    }, 1.5, 1.4)],
  ],
  '0065756': [[-7773.38, {
    wall: 0xbab8ba, trim: white, door: white, lights: 0x3c3e44, bay: 1, apron: 0x4c4a4e, fascia: 0xd8d8d6,
    brick: 0xb09a86, windows: [[2.1, 1.5], [2.6, 1.6]],
  }]],
  '0064316': [[-7772.01, {
    wall: 0xae9a84, trim: white, sash: 0xd8d2c8, door: 0xb6a692, frame: white, lights: 0x26262c, bay: 0, hip: true,
    tile: 0x6a665e, rail: -1, iron: white, windows: [[2.4, 1.6], [2.8, 1.5]], plants: [3.9, 8],
  }]],
  '0068004': [[-7770.79, {
    wall: 0x828a8a, trim: 0xd4d8d8, sash: white, door: 0x6e7a90, frame: 0x7e868c, lights: 0x3a4048, bay: 1, hip: true,
    tile: 0x46484e, windows: [[2.5, 1.5], [2.6, 1.5]], plants: [0.4, 3.9, 7.5],
  }]],
  '0062639': [[-7770.6, {
    wall: 0x8c8078, lower: 0x7c6c62, trim: 0xd2cac0, sash: white, door: white, lights: 0x26262c, bay: 1, gable: 0,
    gables: 1, end: 0xb6aca2, tile: 0x6a6662, windows: [[2.5, 1.5], [2.1, 1.5]], plants: [0.3, 4.3, 8.1],
  }]],
  '0062160': [[-7769.59, {
    wall: 0xdcdedc, trim: white, sash: 0x4c5654, glass: 0x66766f, door: 0x746e68, frame: 0xe8e8e4, bay: -1, hip: true,
    tile: 0x3e4044, windows: [[1.9, 1.5], [2, 1.5]], plants: [7.6],
  }]],
  '0057934': [
    [-7768.39, box({
      wall: 0x868a8c, trim: 0xa2a8ae, sash: white, glass: 0x66766f, door: 0x9aa0a6, frame: white, hip: true,
      tile: 0x666a70,
    }, 1.8, 1.5)],
    [-7767.4, box({
      wall: 0x868a8c, trim: 0xa2a8ae, sash: white, glass: 0x66766f, door: 0x9aa0a6, frame: white, bay: 1, hip: true,
      tile: 0x666a70,
    }, 2.7, 1.6)],
  ],
  // 1400 Eucalyptus Drive at the Middlefield corner, from 177212640923898 and
  // 920146248810545: the garage pair on the west, one storey on the east.
  '0024226': [
    [-7799.65, {
      wall: 0xbeb4a6, upper: 0x7c7468, trim: 0xe4e2dc, door: 0x4a3c3a, frame: 0xd2ccc2, bay: -1, single: -1,
      double: 2,
      wing: 1, eave: 1.3, turn: 3.4, tile: 0x86827c, planter: 0x54423e, porch: -1, entry: 0x4c5846, steps: 0x94483c,
      pair: [4.6, 4.4], windows: [[1.4, 1.5], [2.5, 1.4]], plants: [9.6, 13.4, 15.6],
    }],
    [-7778.71, {
      wall: 0xbeb4a6, trim: 0xe4e2dc, door: 0xbeb4a6, garage: false, drop: 1.3, hip: true, flush: 1, turn: 0,
      tile: 0x86827c,
      planter: 0x54423e, blank: 1, windows: [[2.1, 1.6], [1, 1]], plants: [3.2, 4.8],
    }],
    [-7778.72, box({
      wall: 0xbeb4a6, trim: 0xe4e2dc, door: 0xbeb4a6, garage: false, drop: 1.3, hip: true, flush: -1, turn: 0,
      tile: 0x86827c,
      plants: [0.5],
    }, 2.2, 1.8)],
    [-7778.26, {
      wall: 0xbeb4a6, trim: 0xe4e2dc, door: 0xbeb4a6, garage: false, blank: 0, wing: -1, eave: 1.3, turn: 3.4,
      tile: 0x86827c,
      windows: [[1, 1], [1, 1]],
    }],
    [-7778.07, low(0xbeb4a6, 0.7, 1.3)],
  ],
  // The Ocean Avenue corners, from the 2024 panoramas. 3945 is the Riverton
  // one: 956085746532923, 1584207985782435 and 3813655785615427.
  '0024480': [
    [-7799.98, {
      wall: 0xd6d6d0, upper: 0x868878, trim: 0xe6e6e0, door: 0xccc2ae, frame: 0xe2ded2, lights: 0x3e3c38, bay: -1,
      single: -1, double: 2, wing: 1, eave: 1.3, turn: 3.4, tile: 0x5a5e62, shelf: -1, porch: -1, entry: 0x4a3a34,
      steps: 0x8a483c, pair: [4.6, 4.4], windows: [[1.5, 1.4], [2.5, 1.3]], plants: [10, 13.4, 15.2, 17],
    }],
    [-7821.01, {
      wall: 0x868878, trim: 0xe6e6e0, door: 0x868878, garage: false, drop: 1.3, hip: true, tile: 0x5a5e62,
      windows: [[1.8, 1.6], [1.4, 1.6]], plants: [3.9, 5.1, 6.3],
    }],
    [-7821.39, {
      wall: 0x868878, trim: 0xe6e6e0, door: 0x868878, garage: false, blank: 0, wing: -1, eave: 1.3, turn: 3.4,
      tile: 0x5a5e62,
      windows: [[1, 1], [1, 1]],
    }],
  ],
  // 3901, at Middlefield: 873114628093310 and 1614821152403040.
  '0026069': [
    [-7766.17, box({
      wall: 0x787672, trim: white, door: 0x787672, garage: false, wing: -1, eave: 1.3, turn: 3.4, tile: 0x6c6a68,
      plants: [0.6, 3.6],
    }, 2.3, 1.6)],
    [-7770.53, box({
      wall: 0x787672, trim: white, door: 0x787672, garage: false, wing: -1, eave: 1.3, turn: 0, tile: 0x6c6a68,
      porch: 1,
      entry: 0x3a3432, steps: 0x8a483c,
    }, 2.7, 1)],
    [-7776.38, {
      wall: 0xa0978e, lower: 0x787672, trim: white, door: 0xc8c0c0, frame: white, lights: 0x2c2c30, single: 1,
      double: 2, room: [1.4, 1.3], windows: [[1.8, 1.5], [1.5, 1.5]], plants: [4.9],
    }],
    [-7767.7, {
      wall: 0x787672, trim: white, door: 0x787672, garage: false, drop: 1.3, hip: true, tile: 0x6c6a68,
      windows: [[2, 1.6], [1.7, 1.6]], plants: [2.6, 4.2],
    }],
    [-7787.9, {
      wall: 0x787672, trim: white, door: 0x787672, garage: false, blank: 0, wing: 1, eave: 1.3, turn: 3.4,
      tile: 0x6c6a68,
      windows: [[1, 1], [1, 1]],
    }],
  ],
  // Block 060750331004021, between Middlefield and Sylvan drives. Middlefield
  // Drive, east side, north to south, one frame a house or two from the side
  // camera of the 2016 drive: 838204240174281, 525086392246663,
  // 2968462446729656, 1113559099125467, 869289990595397, 483343462813297,
  // 367763584622970, 784832408840106 and 757106815006323. The plates 142, 166,
  // 174 and 182 fix the count. The Sylvan side is in houseFronts and sylvanEnds.
  '0062480': [[-7745.27, {
    wall: 0x9c8a80, trim: 0xded8d0, sash: white, door: 0xa48c7c, frame: white, bay: -1, hip: true, tile: 0x5a504c,
    shutters: 0x84705f, plain: -1, shelf: -1, brick: 0x8a5552, windows: [[2.7, 1.4], [2.2, 1.6]], plants: [4.2],
  }]],
  '0057009': [[-7746.43, {
    wall: 0x8a8b83, trim: 0xd8dad2, sash: white, door: 0x878880, frame: 0xdcdcd6, lights: 0x383a3e, bay: -1,
    hip: true, tile: 0x48494c, apron: 0x94958d, brick: 0x8f5a4e, windows: [[2.8, 1.5], [2.5, 1.4]], plants: [4.3],
  }]],
  '0066354': [[-7747.3, {
    wall: 0xdedfe0, trim: white, sash: 0x8692aa, door: 0xe8e8e8, frame: 0x7a88a2, bay: -1, hip: true, steep: true,
    tile: 0x3c3d42, quoins: 0xe8e8e6, rail: 1, iron: 0x747f96, windows: [[2.4, 1.8], [1.3, 1.8]], plants: [4.2],
  }]],
  '0062870': [[-7748.54, {
    wall: 0x6f7365, lower: 0x7e5d58, trim: 0xd4d6ce, sash: white, door: 0xe4e4e2, frame: 0xdcdad6, lights: 0x34363e,
    bay: -1, hip: true, tile: 0x404144, windows: [[2.7, 1.5], [2.1, 1.5]], plants: [4.4],
  }]],
  '0061747': [[-7749.72, {
    wall: 0x8e867e, lower: 0x9a9288, trim: 0xe2e0da, sash: white, door: 0xe6e6e4, frame: white, bay: -1, hip: true,
    tile: 0x4a4a4e, brick: 0xa8957e, windows: [[2.7, 1.4], [2.8, 1.4]],
  }]],
  // The next two have a garage part on the north and a room standing forward
  // on the south. 150 has a low parapet arched over that room's window.
  '0068207': [
    [-7748.09, box({
      wall: 0xa0a098, trim: 0x3c3c40, door: 0x4c4a4e, frame: 0xa6a69e, fascia: 0xc6c8c4, hip: true, tile: 0x5c5d60,
    }, 1.9, 1.4)],
    [-7750.52, box({
      wall: 0xa8a69e, lower: 0x8c8c88, trim: 0x3c3c40, door: 0xa8a69e, garage: false, drop: 0.8, storey: 2.9, hip: true,
      fascia: 0xc6c8c4, tile: 0x5c5d60,
    }, 1.9, 1.9)],
    [-7748.52, low(0xa8a69e, 2.1, 0.8)],
    [-7751.08, low(0xa8a69e, -5.4, 0.8)],
  ],
  '0044432': [
    [-7748.43, box({
      wall: 0xa2a29a, trim: 0xdcdcd8, sash: white, door: 0x4e4a50, frame: 0xdcdcd8, fascia: 0xc2c2be, shelf: 1,
    }, 2, 1.4)],
    [-7751.66, box({
      wall: 0xa8a8a0, trim: 0xdcdcd8, sash: white, door: 0xa8a8a0, garage: false, fascia: 0xc2c2be, shelf: 1,
      plants: [0.9, 2.4, 4.2],
    }, 2.4, 2)],
  ],
  '0063662': [[-7752.63, {
    wall: 0xc2beb0, trim: 0xe6e4dc, sash: white, door: 0xe4e4e2, frame: white, lights: 0x36383e, bay: -1, gable: 0,
    gables: -1, end: 0xc8c4b6, tile: 0x4a4648, windows: [[2.8, 1.5], [2.5, 1.5]], plants: [0.3, 4.1, 8],
  }]],
  '0061171': [[-7753.71, {
    wall: 0x8e847c, trim: 0xe0deda, sash: white, door: 0xa29890, frame: white, lights: 0x26282e, bay: -1, hip: true,
    tile: 0x5c5a5a, rail: 1, iron: white, windows: [[2.8, 1.4], [2.3, 1.4]], plants: [0.3, 4.1],
  }]],
  '0061951': [[-7754.83, {
    wall: 0x5b5d63, lower: 0x5f656e, trim: 0xe2e2e4, sash: white, door: 0x8a92a2, frame: white, lights: 0x26282e,
    bay: -1, hip: true, tile: 0x4c4c50, apron: 0x959bab, brick: 0x8c5248, windows: [[2.8, 1.4], [2.8, 1.4]],
  }]],
  // 1350 Eucalyptus Drive at the Middlefield corner, from 991499274719134 and
  // 1126402254506523 on Middlefield and, at an angle, 544688966525327 on
  // Eucalyptus: a garage part, a low room on the corner, and two storeys with
  // the front door in the notch beside it.
  '0032479': [
    [-7754.39, box({
      wall: 0xb4b0a4, trim: 0x77736a, sash: 0x8c887e, door: 0x928b7c, frame: 0x77736a, hip: true, tile: 0x5a5b56,
      rail: 1, iron,
    }, 1.9, 1.6)],
    [-7756.28, box({
      wall: 0xb4b0a4, trim: 0x77736a, sash: 0x8c887e, door: 0xb4b0a4, garage: false, drop: 1.1, hip: true,
      tile: 0x5a5b56, shelf: 1, plants: [0.4, 1.7, 3, 4.3, 5.3],
    }, 3.2, 2.1)],
    [-7756.91, box({
      wall: 0xb4b0a4, trim: 0x77736a, door: 0xb4b0a4, garage: false, blank: 1, wing: -1, eave: 1.1, turn: 3.4,
      tile: 0x5a5b56, porch: 1, entry: 0x3a3230, steps: 0x94483c, plants: [0.8, 2.3],
    }, 1, 1)],
    [-7750.75, {
      wall: 0xb4b0a4, upper: 0x87857b, trim: 0x77736a, sash: 0x8c887e, door: 0xb4b0a4, garage: false, bay: 0,
      hip: true, tile: 0x5a5b56, blank: -1, rail: 1, iron, windows: [[1, 1], [1.5, 1.4]],
      more: [[1.1, 2, 1.7, 1.5], [1.6, 4.9, 1.1, 1.5]], plants: [4.2, 6, 8.2],
    }],
    [-7754.77, low(0xb4b0a4, 1.6, 1.1)],
  ],
  // 1300 Eucalyptus Drive at the Sylvan corner, from 505868420768639,
  // 852179438843745, 298315155125106 and 187713713201103. The plate reads 1300.
  '0025039': [
    [-7721.85, {
      wall: 0x8c847a, lower: 0x82605a, trim: 0xe2e0da, sash: white, door: 0xded8ca, frame: 0xe2ded2, bay: -1,
      single: -1, double: 2, at: 3, wing: 1, eave: 1.3, turn: 3.4, hip: -1, tile: 0x606266, porch: -1, entry: 0x3a3432,
      steps: 0x94483c, pair: [4.8, 0], blank: 1, windows: [[1.5, 1.5], [1, 1]],
      more: [[7.9, 4.5, 1, 1.4], [14.2, 1.7, 3, 1.2], [19.3, 2.2, 1.6, 1.7]], plants: [9.4, 12.9, 14.5, 17, 18.6],
    }],
    [-7701.07, {
      wall: 0x8c847a, trim: 0xe2e0da, sash: white, door: 0x8c847a, garage: false, drop: 1.3, hip: true, flush: 1,
      turn: 0, tile: 0x606266, blank: 0, windows: [[1, 1], [1, 1]], more: [[1.2, 2.2, 1.6, 1.7]], plants: [0.9, 2.6, 4.3],
    }],
    [-7701.11, box({
      wall: 0x8c847a, trim: 0xe2e0da, sash: white, door: 0x8c847a, garage: false, drop: 1.3, hip: true, flush: -1,
      turn: 0, tile: 0x606266, plants: [2.2, 3.5],
    }, 2.4, 1.9)],
    [-7700.67, {
      wall: 0x8c847a, trim: 0xe2e0da, door: 0x8c847a, garage: false, blank: 0, wing: -1, eave: 1.3, turn: 3.4,
      tile: 0x606266, windows: [[1, 1], [1, 1]],
    }],
    [-7700.51, low(0x8c847a, 0.7, 1.3)],
  ],
  // The Ocean Avenue corners, from the 2024 panoramas. 3845, at Middlefield:
  // 1276367063745323, 1229259351596766, 2719645081547972 and 1614821152403040.
  // One of its two garages stands past the house under a screened deck.
  '0019671': [
    [-7721.13, box({
      wall: 0xb09484, trim: 0x9a7868, door: 0xb8a08e, frame: 0x8c5c50, drop: 2.6, storey: 0.35,
      blank: 1, terrace: [0x5c80b0, 8.5],
    }, 1, 1)],
    [-7723.63, {
      wall: 0xb09484, trim: 0xded2c6, sash: white, door: 0xb8a08e, frame: 0x8c5c50, single: -1, at: 1.55, wing: 1,
      eave: 1.3, turn: 3.4, hip: -1, tile: 0x866a5e, shelf: -1, porch: -1, entry: 0x3a2e2a, steps: 0x8a483c,
      pair: [4.8, 0], blank: 1, windows: [[1.6, 1.4], [1, 1]],
      more: [[7.5, 4.5, 1.5, 1.1], [14.3, 1.8, 2.9, 1.1], [19.4, 2.1, 1.9, 1.6]], plants: [4.2, 9.3, 12.9, 15.8, 17.6],
    }],
    [-7744.38, {
      wall: 0xb09484, trim: 0xded2c6, sash: white, door: 0xb09484, garage: false, drop: 1.3, hip: true, tile: 0x866a5e,
      windows: [[2.3, 1.6], [2.4, 1.7]], plants: [1, 3.6, 5.2, 6.8, 8.6],
    }],
    [-7744.83, {
      wall: 0xb09484, trim: 0xded2c6, door: 0xb09484, garage: false, blank: 0, wing: -1, eave: 1.3, turn: 3.4,
      tile: 0x866a5e, cut: [2.55, 2.6], windows: [[1, 1], [1, 1]],
    }],
    [-7722.02, box({
      wall: 0xb09484, trim: 0x9a7868, door: 0xb09484, garage: false, drop: 2.6, storey: 0.35, blank: 1,
      terrace: [0x5c80b0, 0],
    }, 1, 1)],
  ],
  // 3801, at Sylvan: 2216475638708778, 547431994410901, 889453619249687,
  // 1058259291913071 and 1558652681415193. Beige in 830416490892287 of 2016.
  '0021231': [
    [-7688.42, box({
      wall: 0x7e746b, trim: 0xe0dcd6, sash: white, door: 0x7e746b, garage: false, wing: -1, eave: 1.3, turn: 3.4,
      tile: 0x8e908e, blank: 1, porch: 1, entry: 0x35302e, steps: 0x8a3e36,
      more: [[2.1, 2.2, 1.9, 1.7], [5.6, 1.5, 1.8, 0.9], [8.1, 2.2, 1.6, 1.7]], plants: [0.5, 4, 6.9],
    }, 1, 1)],
    [-7700.32, {
      wall: 0x7e746b, lower: 0x967c6c, trim: 0xe0dcd6, sash: white, door: 0x4a4542, frame: 0xd8d4cc, single: 1, at: 8.3,
      hip: true, tile: 0x8e908e, blank: 1, windows: [[1.6, 1.4], [1, 1]],
      more: [[9.1, 1.9, 1.9, 1.4], [1.8, 4.2, 1.8, 0.9], [4.9, 4.4, 1.7, 1.2]], plants: [3.4, 6.2],
    }],
    [-7690.48, box({
      wall: 0x7e746b, trim: 0xe0dcd6, sash: white, door: 0x7e746b, garage: false, drop: 1.3, hip: true, flush: 1,
      turn: 0, tile: 0x8e908e, plants: [0.9],
    }, 2.3, 1.9)],
    [-7689.08, box({
      wall: 0x7e746b, trim: 0xe0dcd6, sash: white, door: 0x7e746b, garage: false, drop: 1.3, hip: true, flush: -1,
      turn: 0, tile: 0x8e908e, plants: [1.9],
    }, 1.8, 1.7)],
    [-7711.62, {
      wall: 0x7e746b, trim: 0xe0dcd6, door: 0x7e746b, garage: false, blank: 0, wing: 1, eave: 1.3, turn: 3.4,
      tile: 0x8e908e, windows: [[1, 1], [1, 1]],
    }],
    [-7689.95, low(0x7e746b, 0.9, 1.3)],
    [-7700.11, low(0x7e746b, 2.1, 1.3)],
  ],
  // Block 060750331002009, between Sylvan and Meadowbrook drives. Meadowbrook
  // Drive, west side, south to north, from the side camera of the 2016 drive:
  // 741218689845443, 266379605182886, 452922842631133, 899811447532184,
  // 1126657131172407, 190832032862169, 1406739973022720, 862553690989938,
  // 297497568524974 and 202262681524281. The plates 189, 183, 165, 159, 147,
  // 141, 123 and 117 fix the count. The Sylvan side is in houseFronts and
  // sylvanEnds.
  '0079674': [
    [-7624.06, {
      wall: 0x8c8280, trim: 0xb2aea6, sash: white, door: 0x855038, frame: 0xc8c4bc, lights: 0x2a2c32, bay: -1, hip: true,
      fascia: 0x6a5c5a, tile: 0x6a4c48, quoins: 0xbab6ae, single: -1, gate: 0x9a948e, windows: [[2.5, 1.9], [1.3, 1.6]],
      plants: [3.9, 6.9],
    }],
    [-7641.6, side(0x8c8280)],
  ],
  '0098870': [
    [-7623.44, box({
      wall: 0xb6b8ac, trim: 0x80504e, sash: white, door: 0x7c4644, frame: 0x80504e, bay: 1, gable: 1, end: 0x80504e,
      rake: 0x3c3234, tile: 0x5c4c4a, rise: 1.2, awning: 0x8e5654,
    }, 2.4, 1.8)],
    [-7623.15, tunnel(0xb6b8ac, 0x80504e, 0x1c1c1e, 1.2, 1.5, {
      sash: white, hip: true, flush: -1, turn: 0, spread: [1, 0], tile: 0x5c4c4a,
    })],
    [-7639.05, side(0xb6b8ac)],
  ],
  '0074258': [
    [-7622.63, {
      wall: 0x77736a, trim: 0x504d49, sash: white, door: 0x625c56, frame: 0xdcdcd8, lights: 0x22242a, bay: -1, hip: true,
      fascia: 0x38363a, tile: 0x6a584c, shelf: -1, single: -1, gate: 0x1c1c1e, windows: [[2.6, 1.7], [1.3, 1.6]],
      plants: [4.3, 7.3],
    }],
    [-7639.97, side(0x77736a)],
  ],
  '0122179': [
    [-7621.84, {
      wall: 0xcfd1d3, trim: 0xdcdddd, sash: white, door: 0xe4e4e4, frame: 0xe8e8e8, lights: 0x3a3c44, bay: -1, rail: -1,
      twin: true, iron: 0x1e1e28, single: -1, gate: 0x1c1c1e, windows: [[2.3, 1.9], [1.3, 1.6]], plants: [0.3],
    }],
    [-7635.58, side(0xcfd1d3)],
  ],
  '0122590': [
    [-7621.1, box({
      wall: 0xc8b8a2, trim: 0xc8b8a2, sash: white, door: 0xcfc0ac, frame: white, lights: 0x26282e, bay: 1, hip: true,
      tile: 0x5a5f68, rail: 1, iron: white,
    }, 2.4, 1.9)],
    [-7620.97, tunnel(0xc8b8a2, 0xc8b8a2, 0xd8d6d0, 1.3, 1.6, {
      sash: white, hip: true, flush: -1, turn: 0, spread: [0.9, 0], tile: 0x5a5f68, plants: [2.9],
    })],
    [-7634.86, side(0xc8b8a2)],
  ],
  '0053679': [
    [-7620.3, {
      wall: 0xd0ba7c, trim: 0xd0ba7c, sash: white, fascia: 0xd8d2c0, door: 0xdcdee2, frame: white, lights: 0x2a2c34,
      bay: -1, wing: 1, eave: 0.6, tile: 0x6e5446, rail: -1, iron, oriel: 1, single: -1, gate: 0x4f4a46,
      windows: [[2.1, 1.8], [2.1, 1.6]], plants: [3.1, 6.1],
    }],
    [-7619.31, low(0xd0ba7c, 2, 0.6)],
    [-7639.3, side(0xd0ba7c)],
    [-7619.75, side(0xd0ba7c)],
  ],
  '0120960': [
    [-7619.51, {
      wall: 0xbfb2a6, trim: 0xc6baae, sash: white, door: 0xdee2e6, frame: white, bay: -1, hip: true, tile: 0x50555e,
      shutters: white, plain: 1, single: -1, gate: 0xd6d4ce, windows: [[1.7, 2.1], [1.1, 1.6]],
    }],
    [-7633.29, side(0xbfb2a6)],
  ],
  '0126889': [
    [-7618.64, {
      wall: 0xd6d8dc, trim: 0xdcdee0, sash: 0x5a918e, door: 0xe0e2e4, frame: 0xe8e8ea, lights: 0x24262c, bay: -1,
      hip: true, tile: 0x62666c, shutters: 0x4a8886, rail: -1, iron: 0xd4d6d6, single: -1, gate: 0xc4c6c8,
      windows: [[2.1, 1.9], [1.2, 1.5]],
    }],
    [-7632.39, side(0xd6d8dc)],
  ],
  '0118025': [
    [-7617.98, box({
      wall: 0xcfcdc8, trim: 0xc6c2b8, sash: 0xd8d4c8, door: 0xc2c0b8, frame: 0xa8a49a, lights: 0x26262c, bay: 1,
      hip: true, tile: 0x5a564e, quoins: 0xd6d4ce, rail: 1, iron: 0xb8b4aa,
    }, 2.3, 2)],
    [-7617.8, tunnel(0xcfcdc8, 0xc6c2b8, 0xb0aaa0, 1.3, 1.5, {
      sash: 0xd8d4c8, hip: true, flush: -1, turn: 0, spread: [0.9, 0], tile: 0x5a564e, plants: [0.2],
    })],
    [-7631.8, side(0xcfcdc8)],
  ],
  '0125256': [
    [-7617.05, box({
      wall: 0xafaaa2, trim: 0x84403f, sash: white, door: 0xe4e4e2, frame: 0xe8e8e6, lights: 0x26262c, bay: 1, hip: true,
      fascia: 0x6a3038, tile: 0x46484e, awning: 0x8c5250,
    }, 2.2, 1.9)],
    [-7617.01, tunnel(0xafaaa2, 0xafaaa2, 0x1c1c1e, 1.1, 1.6, {
      sash: white, hip: true, flush: -1, turn: 0, spread: [0.7, 0], fascia: 0x6a3038, tile: 0x46484e,
    })],
    [-7630.87, side(0xafaaa2)],
    [-7616.67, side(0xafaaa2)],
  ],
  // The gate of 129 is in a low wall beside the house. Stairs climb to the
  // front doors of 123 and 117 in the notches south of each.
  '0072139': [
    [-7615.8, box({
      wall: 0xbab590, trim: 0xe4e2da, sash: white, door: 0xe2dfd0, frame: white, lights: 0x2a2c34, hip: true,
      tile: 0x5a5b62, quoins: 0x94a076, balcony: [2.8, 4.2, iron],
    }, 2.5, 2)],
    [-7616.67, box({
      wall: 0xbab590, trim: 0xbab590, door: 0xbab590, garage: false, blank: 1, gate: 0x1c1c1e, cut: [-2.6, 2.6, 3.6],
    }, 1, 1)],
    [-7633.12, low(0xbab590, 3.6, 2.6)],
    [-7615.61, side(0xbab590)],
  ],
  '0095432': [
    [-7615.63, box({
      wall: 0xa2a2a2, trim: 0xa2a2a2, sash: white, door: 0x787876, frame: 0xd4d4d2, lights: 0x26282c, gable: 1, rise: 1.2,
      rake: 0xa8503f, tile: 0xa85a4a, at: 3,
    }, 2.5, 2.2)],
    [-7619.19, box({
      wall: 0xa2a2a2, trim: 0xa2a2a2, door: 0xa2a2a2, garage: false, blank: 1, entry: 0xc4c6c6, steps: 0x7c3e36, climb: 16,
    }, 1, 1)],
    [-7614.99, side(0xa2a2a2)],
    [-7632.31, side(0xa2a2a2)],
  ],
  '0083601': [
    [-7614.21, box({
      wall: 0x958c7e, trim: 0x2c3242, sash: white, door: 0x8a8078, frame: 0xd8d6d2, lights: 0x22242c, hip: true,
      fascia: 0x2c3242, rake: 0x2c3242, tile: 0x4e5250, pair: [2.2, 0], at: 2.4, balcony: [2.15, 4.9, 0x2c3242, true],
      brows: [1.05, 3.25], spread: [1.3, 0.9], plants: [0.4, 4],
    }, 1, 2)],
    [-7618.28, box({
      wall: 0x958c7e, trim: 0x958c7e, door: 0x958c7e, garage: false, blank: 1, entry: 0x24304a, steps: 0x6a6866, climb: 16,
    }, 1, 1)],
    [-7614.22, side(0x958c7e)],
    [-7631.61, side(0x958c7e)],
  ],
  // 111 is seen from the south in 202262681524281 and whole from the corner
  // in 511405331850173 and 519832730781580.
  '0091273': [
    [-7614.26, {
      wall: 0xc8aeac, trim: 0xded6c6, sash: white, door: 0xe2dece, frame: 0xd2c6b8, lights: 0x22242c, hip: true,
      fascia: 0xd8d0c0, tile: 0x62444a, cut: [-1.8, 1.9, 3.5], single: 1, at: 4.3, gate: 0x4f4a46, blank: 0,
      windows: [[1, 1], [1, 1]], more: [[4.3, 2.75, 1.9, 2.2]], balcony: [4.3, 2.3, white], plants: [2.3, 6.4],
    }],
    [-7630.81, low(0xc8aeac, 3.5, 1.9)],
    [-7613.34, side(0xc8aeac)],
  ],
  // 101 at the Ocean Avenue corner, from the 2024 panoramas 1678887886013627,
  // 1066296834863638, 875178927918086, 1182731556143235 and 511405331850173:
  // a low front round the corner, and two storeys over the garage.
  '0032110': [
    [-7621.39, box({
      wall: 0x77685c, trim: 0xe8e8e4, sash: white, door: 0x75665c, frame: 0xe2e2de, hip: true, fascia: 0x3c3432,
      tile: 0x5c4c42, double: true, at: 5.1, blank: 1, cut: [-2.1, 1.2, 3], slope: 1.1,
      spread: [2.1, 0],
      balcony: [5.05, 5.6, white, true], more: [[1.15, 2.6, 1.1, 1.05], [5.3, 2.75, 1.7, 2.2]],
    }, 1, 1)],
    [-7614.62, box({
      wall: 0x77685c, trim: 0x4a3e38, sash: white, door: 0x77685c, garage: false, drop: 1.2, hip: true, fascia: 0x3c3432,
      tile: 0x5c4c42, blank: 1, more: [[1.5, 2.45, 1.1, 1.95], [3.7, 1.75, 1.6, 1.25]], plants: [3.3, 4.4],
    }, 1, 1)],
    [-7613.34, box({
      wall: 0x77685c, trim: 0x4a3e38, sash: white, door: 0x77685c, garage: false, drop: 1.2, hip: true, flush: -1,
      turn: 0, fascia: 0x3c3432, tile: 0x5c4c42, plants: [0.6],
    }, 3.4, 1.9)],
    [-7612.7, box({
      wall: 0x77685c, trim: 0x4a3e38, sash: white, door: 0x77685c, garage: false, fascia: 0x3c3432, blank: 1,
      cut: [3, 1.2, 0], more: [[0.72, 3.6, 1.2, 1.9]], porch: 1, entry: 0x3a302c, steps: 0x5a4a44,
    }, 1, 1)],
    [-7615.23, box({
      wall: 0x77685c, trim: 0x4a3e38, sash: white, door: 0x77685c, garage: false, drop: 1.2, hip: true, fascia: 0x3c3432,
      tile: 0x5c4c42, blank: 1, more: [[3.4, 2.2, 1.3, 1.5]], spread: [2.5, 0], plants: [4.4],
    }, 1, 1)],
    [-7629.21, {
      wall: 0x77685c, trim: 0x4a3e38, sash: white, door: 0x77685c, garage: false, hip: true, fascia: 0x3c3432,
      tile: 0x5c4c42, windows: [[1, 1.6], [1.7, 1.5]],
    }],
    [-7619.35, { ...low(0x77685c, 3, 1.2), cut: [3, 1.2, 0], fascia: 0x3c3432 }],
    [-7630.75, low(0x77685c, 5.4, 1.2)],
  ],
  // 1200 Eucalyptus Drive at the corner, from 293824582338885, 896191324289124,
  // 500083251185694 and 4088244684565629, with its sides in 741218689845443 and
  // 736657497015767.
  '0060493': [
    [-7642.55, {
      wall: 0xa9adb0, trim: 0x8a9196, sash: white, door: 0xe6e6e6, frame: 0x8a9196, lights: 0x24262c, fascia: 0x757d82,
      single: -1, double: true, at: 3.1, blank: 0, windows: [[1, 1], [1, 1]], cut: [8.9, 1.3, 7.7],
      panels: [[6.2, 2.75, 0x858d92], [9.02, 3.5, 0x90989c]], canopy: [7.5, 3.6, 2.3, 4.9], entry: 0x6c7478, steps: 0x86453a,
      more: [[1.35, 2.3, 2.2, 1.4], [10.7, 3.3, 2.7, 0.95], [15.6, 3.7, 2.7, 1.75]], plants: [6, 9.2, 10.9, 12.2, 14.2, 15.8],
      fence: [-17.4, -0.4, 0x64493e],
    }],
    [-7624.68, box({
      wall: 0xa9adb0, trim: 0x8a9196, sash: white, door: 0xa9adb0, garage: false, blank: 1, fascia: 0x757d82,
      cut: [-8, 1.3, 0], more: [[5.7, 3.5, 2.3, 1.5]], plants: [1.2, 3.4, 5.6],
    }, 1, 1)],
    [-7641.69, box({
      wall: 0xa9adb0, trim: 0x8a9196, sash: white, door: 0xa9adb0, garage: false, blank: 1, fascia: 0x757d82,
      more: [[2.3, 2.3, 2.1, 1.4], [7.55, 2.3, 0.9, 1.4], [2.3, 4.5, 1.6, 0.8]],
    }, 1, 1)],
    [-7623.57, low(0xa9adb0, -8.9, 1.3)],
  ],
  // Block 060750331002010, between Meadowbrook and Forest View drives. Forest
  // View Drive, west side, south to north, from the side camera of the 2016
  // drive: 302501071468946, 526542678722674, 161844535767319, 1570291423178506,
  // 366842131394779, 263916295431343, 295535678910360, 946996922784360 and
  // 480565169926353. The plates 177, 171, 165, 159, 153 and 141 fix the count.
  // Stairs to the front doors climb in passages south of 183, 177 and 171 and
  // north of 159, 153 and 147. The others have a gate under the north bay.
  '0083782': [
    [-7546.54, {
      wall: 0x74766c, trim: 0x3c3840, sash: 0x2c2c34, door: 0x3c3438, frame: 0x34303a, lights: 0x1c1c22, hip: true, pitch: 1.9,
      fascia: 0x3e383c, tile: 0x48524a, rake: 0x3e383c, single: 1, bay: 1, shelf: 1, at: 5.9, blank: -1,
      windows: [[1, 1], [1.4, 1.6]], more: [[3, 1.9, 2.1, 1.55]], arches: [[5.85, 2.9, 1]],
      cut: [-1.6, 2, 3], pass: 0x5c5c58, plants: [2.6, 3.4, 4.4, 7.3],
    }],
    [-7563.07, low(0x74766c, 3, 2)],
    [-7545.66, side(0x74766c)],
  ],
  '0081341': [
    [-7545.66, box({
      wall: 0xd0cec4, trim: 0xd6d4ca, sash: 0x3c1c28, door: 0xcfcab4, frame: 0x8e6c58, hip: true, pitch: 1.9, tile: 0x5c564e,
      shutters: 0x9c8068, panels: [[1.42, 0.55, 0x98806e], [6.43, 0.55, 0x98806e]], balcony: [4.15, 4.4, iron], at: 4.15, mid: [4.15, 4.15],
      cut: [-1.4, 1.9, 3], pass: 0x6c4844, gate: 0x2c2422, spread: [0, 0.6], plants: [2, 6.2],
    }, 2.5, 2.2)],
    [-7562.29, side(0xd0cec4)],
    [-7544.99, side(0xd0cec4)],
  ],
  '0078477': [
    [-7544.99, box({
      wall: 0xc2c5c8, trim: 0xc2c5c8, door: 0xc2c5c8, garage: false, blank: 1, cut: [-1.5, 1.9, 3], pass: 0x6c4844,
      arched: true, doors: [[2.85, 0xdadee4]], stacks: [[1.95, 0.9, 0.5, 0.6, 1.7]], plants: [2.1],
    }, 1, 1)],
    [-7543.98, box({
      wall: 0xc2c5c8, trim: 0xb4aea2, sash: 0xb4aea2, door: 0xd4cfbe, frame: 0xaca490, tile: 0xa05c4c, rake: 0xa05c4c,
      at: 1.8, mid: [1.8, 1.8], peak: [1.65, 5.3, 1.25], balcony: [1.8, 2.9, white], plants: [3.7],
    }, 2.4, 2.1)],
    [-7561.45, side(0xc2c5c8)],
    [-7543.92, side(0xc2c5c8)],
  ],
  '0070006': [
    [-7544.35, box({
      wall: 0x8d918e, trim: 0xb6bab6, sash: white, door: 0x7f8482, frame: 0x989c98, lights: 0x22242a, hip: true, pitch: 1.7,
      tile: 0x4c4c4e, arches: [[2.1, 2.6, 0.5]], at: 2.05, mid: [2.1, 2.1], balcony: [2.1, 3.2, 0x8c9090], plants: [0.4, 3.7],
    }, 2.4, 2)],
    [-7543.24, tunnel(0x8d918e, 0x8d918e, 0x1c1c1e, 1.35, 1.5, {
      sash: white, hip: true, pitch: 1.7, flush: -1, turn: 0, spread: [0.9, 0], fascia: 0xb6bab6, tile: 0x4c4c4e,
    })],
    [-7562.13, side(0x8d918e)],
    [-7542.86, side(0x8d918e)],
  ],
  '0082736': [
    [-7542.42, box({
      wall: 0xb6bbc1, lower: 0xc9ccce, trim: 0xd0d5da, sash: white, door: 0xa4a7ae, frame: 0x8f949c, lights: 0x1e2026,
      fascia: 0xc6cbd0, lattice: [2.05, 4, 0xe0e3e6], plants: [0.1, 3.9],
    }, 2.2, 2.1)],
    [-7543.12, box({
      wall: 0xb6bbc1, lower: 0xc9ccce, trim: 0xc6cbd0, door: 0xb6bbc1, garage: false, blank: 1,
      stacks: [[0.7, 0.85, -1.2, 2.4, 1.6]],
    }, 1, 1)],
    [-7542.63, box({
      wall: 0xb6bbc1, lower: 0xc9ccce, trim: 0xc6cbd0, door: 0xb6bbc1, garage: false, blank: 1, cut: [1.4, 0, 3.8],
      pass: 0x8c8a86, inset: true, entry: 0x7c4a48,
    }, 1, 1)],
    [-7559.59, side(0xb6bbc1)],
    [-7541.89, side(0xb6bbc1)],
  ],
  '0069786': [
    [-7542.53, box({
      wall: 0xc9c3b2, trim: 0xbca890, sash: 0xd0c8b8, door: 0xccb898, frame: 0xa48c6c, lights: 0xbfc4c6, hip: true, steep: true,
      fascia: 0xbca890, tile: 0x684644, at: 3.3, mid: [3.35, 3.35], doors: [[0.95, 0xccb898]], cut: [1.4, 0, 3.8],
      pass: 0x8c8a86, inset: true,
    }, 2.6, 2.1)],
    [-7558.98, side(0xc9c3b2)],
    [-7541.63, side(0xc9c3b2)],
  ],
  '0084696': [
    [-7541.77, box({
      wall: 0xc2b894, trim: 0x34323a, sash: white, door: 0x9a8470, frame: white, lights: 0x1e2026, hip: true, pitch: 1.9,
      fascia: 0x44382f, tile: 0x50524f, at: 2.7, mid: [2.75, 2.75], cut: [1.4, 0, 3.8], pass: 0x807c74, inset: true,
      stacks: [[0.7, 0.9, -1.6, 2.4, 1.5]], plants: [0.6, 5.3],
    }, 2.4, 2)],
    [-7558.19, side(0xc2b894)],
    [-7540.61, side(0xc2b894)],
  ],
  '0062181': [
    [-7540.17, {
      wall: 0xa49488, trim: 0xd6d4d0, sash: white, door: 0xe2e4e6, frame: 0xdcdcdc, lights: 0x3a3a40, bay: 1, hip: 1,
      tile: 0xa25848, rake: 0xa84c38, peak: [0.9, 4.2, 1.25], single: -1, at: 1.5, mid: [1.45, 4.5], gate: 0x1c1a1c,
      arched: true, windows: [[2.3, 1.6], [1.35, 1.6]], plants: [3.3, 6],
    }],
    [-7541.08, box({
      wall: 0xa49488, trim: 0xa49488, door: 0xa49488, garage: false, blank: 1, tile: 0xa84c38,
      stacks: [[0.65, 1.15, 0.6, 0.55, 2.1, 0.85]], plants: [1],
    }, 1, 1)],
    [-7558.71, side(0xa49488)],
    [-7539.37, side(0xa49488)],
  ],
  '0066926': [
    [-7540.07, box({
      wall: 0x7c8070, trim: 0xd8dad4, sash: 0xd8dad4, door: 0x4c424a, frame: 0x8c7c68, lights: 0x201c24, hip: true, pitch: 1.8,
      tile: 0x56564a, quoins: 0x5c6461, rail: 1, iron, at: 1.8, mid: [1.85, 1.85], plants: [0.2],
    }, 2.5, 2.1)],
    [-7539.11, tunnel(0x7c8070, 0xd8dad4, 0x26262a, 1.6, 2.1, {
      hip: true, pitch: 1.8, flush: -1, turn: 0, spread: [0.9, 0], tile: 0x56564a, quoins: 0x5c6461,
      arches: [[2, 1.7, 0.85]], rake: 0x5c6461, end: 0x5c6461, plants: [0.5, 3.3],
    })],
    [-7557.96, side(0x7c8070)],
    [-7538.69, side(0x7c8070)],
  ],
  '0063407': [
    [-7539.36, box({
      wall: 0xbaab92, trim: 0xb0a484, sash: white, door: 0x85746c, frame: 0xa08e6a, lights: 0x26242e, hip: true, pitch: 1.5,
      fascia: 0x8f8c86, tile: 0x57575c, rail: 1, iron: 0xb8ac88, at: 1.95, mid: [2.05, 2.05], plants: [0.4],
    }, 2.6, 1.9)],
    [-7538.13, tunnel(0xbaab92, 0xbaab92, 0x1c1c1e, 1.3, 1.6, {
      sash: white, hip: true, pitch: 1.5, flush: -1, turn: 0, spread: [0.9, 0], fascia: 0x8f8c86, tile: 0x57575c,
      more: [[0.95, 2.1, 0.42, 1.6], [2.75, 2.1, 0.42, 1.6]], plants: [0.5, 3.2],
    })],
    [-7557.27, side(0xbaab92)],
    [-7537.72, side(0xbaab92)],
  ],
  '0069459': [
    [-7538.7, box({
      wall: 0x9e9790, trim: 0xd8d8d4, sash: white, door: 0x6a655e, frame: 0xdcdcd8, hip: true, pitch: 1.5, tile: 0x62675f,
      at: 1.7, mid: [1.75, 1.75], plants: [3.2],
    }, 2.1, 2.2)],
    [-7537.46, tunnel(0x9e9790, 0x9e9790, 0x26241f, 1.5, 1.9, {
      sash: white, hip: true, pitch: 1.5, flush: -1, turn: 0, spread: [0.9, 0], fascia: 0xd8d8d4, tile: 0x62675f, arched: true,
      awning: 0x8a837a, plants: [3.3],
    })],
    [-7556.36, side(0x9e9790)],
    [-7536.92, side(0x9e9790)],
  ],
  '0063487': [
    [-7537.74, box({
      wall: 0x77786a, trim: 0x77786a, sash: white, fascia: 0xdcdcd4, door: 0x6c3c3e, frame: 0x8c8c80, parapet: 0.45,
      at: 2.45, mid: [1.85, 1.85], balcony: [2.1, 3.5, iron], drum: [3.8, -0.95, 0.9], plants: [0.3, 3.6],
    }, 2.1, 2.1)],
    [-7536.53, tunnel(0x77786a, 0x77786a, 0x26262a, 1.8, 1.3, {
      sash: white, fascia: 0xdcdcd4, parapet: 0.45, plants: [2.8],
    })],
    [-7555.95, side(0x77786a)],
    [-7536.05, side(0x77786a)],
  ],
  '0059382': [
    [-7536.82, box({
      wall: 0xc0b296, trim: 0xd6cebe, sash: white, door: 0x6e6e5a, frame: 0xc4beb0, lights: 0x2a303c, hip: true, pitch: 1.4,
      tile: 0x716c64, at: 1.9, mid: [1.95, 1.95],
    }, 2.3, 2.1)],
    [-7535.64, tunnel(0xc0b296, 0xc0b296, 0x1c1c1e, 1, 1.9, {
      sash: white, hip: true, pitch: 1.4, flush: -1, turn: 0, spread: [0.9, 0], fascia: 0xd6cebe, tile: 0x716c64, quoins: 0xb09e7c,
      arches: [[1.9, 1.7, 0.45]],
    })],
    [-7555.12, side(0xc0b296)],
    [-7535.17, side(0xc0b296)],
  ],
  // Meadowbrook Drive, east side, north to south. 112, 118 and 124 are seen
  // whole in 573328586971246, the others at an angle from 477822026760254,
  // 3970098323098535, 266582448531466, 476850406897490, 491466925618796,
  // 157036156364697 and 146324504165717. What stands under the upper floors of
  // 154, 160 and 166 is mostly behind parked cars.
  '0046875': [
    [-7590.24, {
      wall: 0x6b6865, trim: 0x4c4442, sash: white, door: 0x5e5957, frame: 0xe0e0e0, lights: 0x24262c, bay: -1, hip: -1,
      gable: 1, rise: 1.25, rake: 0xb4b0a8, fascia: 0x3a363c, tile: 0x4e504c, shutters: 0x34353e, plain: 1, rail: 1, iron,
      single: 1, gate: 0x1c1c1e, windows: [[1.4, 1.6], [2.5, 1.9]], stacks: [[7, 0.95, -2.4, 2.5, 1.7]],
      plants: [0.5, 3.1, 7.1],
    }],
    [-7569.16, side(0x6b6865)],
    [-7590.16, side(0x6b6865)],
  ],
  '0054905': [
    [-7591.11, {
      wall: 0x9aac96, trim: 0xe2e6e0, sash: white, door: 0x8c9c8a, frame: white, lights: 0x26282c, bay: -1, hip: true,
      pitch: 1.7, tile: 0x5f4c48, quoins: 0x8aa084, shelf: -1, rail: 1, iron: 0xe4e6e2, arches: [[5.85, 2.3, 0.45]],
      single: 1, gate: 0xc8cac6, arched: true, windows: [[1.4, 1.6], [2.8, 2]], plants: [0.7, 3.4, 4.3],
    }],
    [-7572.03, side(0x9aac96)],
    [-7591.44, side(0x9aac96)],
  ],
  '0065437': [
    [-7591.91, {
      wall: 0xc2c5c1, trim: 0xd0d2ce, sash: 0x6c3a40, door: 0xc4c5be, frame: 0xd0d2ce, lights: 0x26282e, bay: -1, hip: true,
      pitch: 1.5, fascia: 0xd0d2ce, tile: 0x5e605e, quoins: 0xb8bbb7, rail: 1, iron: 0x8c5650, arches: [[5.25, 2.5, 0.45]],
      single: 1, gate: 0x54363a, arched: true, windows: [[1.3, 1.6], [2.3, 2]],
    }],
    [-7572.86, side(0xc2c5c1)],
    [-7592.16, side(0xc2c5c1)],
  ],
  '0055871': [
    [-7592.35, tunnel(0xbab1a2, 0xbcb09c, 0x2a2622, 1.3, 1.8, {
      sash: 0xd4cfc2, bay: 1, hip: true, flush: 1, turn: 0, pitch: 1.6, tile: 0x4c4e56, quoins: 0xaa9d88, shelf: 1,
      plants: [0.4, 3.5],
    })],
    [-7592.36, box({
      wall: 0xbab1a2, trim: 0xbcb09c, sash: 0xd4cfc2, door: 0xbfb6a4, frame: 0xc8bfae, lights: 0x26282c, hip: true,
      flush: -1, turn: 0, pitch: 1.6, tile: 0x4c4e56, rail: 1, iron: 0x7c7466, arches: [[1.8, 2.7, 0.6]],
    }, 2.2, 2.2)],
    [-7573.51, side(0xbab1a2)],
    [-7592.26, side(0xbab1a2)],
  ],
  '0065775': [
    [-7593.43, {
      wall: 0xaeb8aa, trim: 0xb8c2b2, sash: 0xccd0c2, door: 0xc2c0b0, frame: 0xcac8ba, lights: 0x26282c, bay: -1,
      parapet: 0.4, mid: [1.3, 4.7], drum: [2.9, 0.9, 0.48], balcony: [4.2, 2.9, 0xc6cabc], single: 1, at: 4.35,
      gate: 0x3a3c3a, windows: [[1.6, 1.3], [1.9, 2]], plants: [0.2],
    }],
    [-7574.44, side(0xaeb8aa)],
    [-7592.97, side(0xaeb8aa)],
  ],
  '0059972': [
    [-7593.95, {
      wall: 0x968977, trim: 0x342c30, sash: 0xe0e0e0, door: 0x403c3a, frame: 0x342c30, bay: -1, hip: true, pitch: 1.6,
      fascia: 0x342c30, tile: 0x74767a, quoins: 0x867a69, shelf: -1, arches: [[1.9, 1.5, 0.6]], rake: 0x968977,
      balcony: [5.7, 3.3, 0x1c1c1e, true], single: 1, gate: 0x1c1c1e, windows: [[1.1, 1.9], [2.2, 1.9]], plants: [0.5],
    }],
    [-7575.21, side(0x968977)],
    [-7594.51, side(0x968977)],
  ],
  '0060084': [
    [-7594.78, {
      wall: 0xc8c1ac, trim: 0xc8c1ac, sash: 0xd6d2c4, door: 0x5a524c, frame: 0xbab29c, bay: -1, gable: -1, rise: 1.2,
      hip: 1, tile: 0x9c6252, rake: 0x9c6252, rail: 1, iron, single: 1, gate: 0x544840, arched: true, blank: -1,
      stacks: [[0.7, 1.15, 0.75, 0.25, 1.9]], windows: [[1, 1], [2.3, 2.1]],
      plants: [3.2],
    }],
    [-7575.84, side(0xc8c1ac)],
    [-7594.75, side(0xc8c1ac)],
  ],
  '0076642': [
    [-7595.21, {
      wall: 0xc9cbca, lower: 0xb9ab94, trim: 0xd6d8d6, sash: 0x4a4c52, door: 0xb0a08a, frame: 0x9c8c76, hip: true,
      pitch: 1.5, tile: 0x62544c, shade: -1, awning: 0x5c5c5a, rail: -1, iron: 0xd8dad8, arches: [[2, 2.7, 0.9]],
      single: 1, gate: 0x6a5846, bay: 1, windows: [[2, 2], [1.3, 1.6]],
    }],
    [-7578.24, side(0xc9cbca)],
    [-7595.57, side(0xc9cbca)],
  ],
  '0067041': [
    [-7595.69, {
      wall: 0xc9cbca, trim: 0xd0d2d0, sash: 0x4a4c52, door: 0xcacac4, frame: 0xd6d6d0, lights: 0x26282c, hip: true,
      pitch: 1.5, fascia: 0x4c4440, tile: 0x62544c, rail: 1, iron: 0x8c8e8c, peak: [4.6, 2, 0.8], rake: 0xd6d8d6,
      blank: -1, single: 1, windows: [[1, 1], [1.8, 2]], plants: [0.4],
    }],
    [-7576.96, side(0xc9cbca)],
    [-7593.13, side(0xc9cbca)],
  ],
  '0077218': [
    [-7597.32, box({
      wall: 0x6a6560, trim: 0x8a867e, sash: 0xcfcfc8, door: 0x6a6560, frame: 0x8a867e, fascia: 0x5a4c44, hip: true, pitch: 1.5,
      tile: 0x54463e, spread: [1.3, 2.2],
      lattice: [2.05, 4, 0xd4d4ce],
    }, 2, 2)],
    [-7596.46, box({ wall: 0x6a6560, trim: 0x5a4c44, door: 0x6a6560, garage: false, blank: 1 }, 1, 1)],
    [-7597.06, box({ wall: 0x6a6560, trim: 0x5a4c44, door: 0x6a6560, garage: false, blank: 1, plants: [0.8] }, 1, 1)],
    [-7579.55, side(0x6a6560)],
    [-7597.05, side(0x6a6560)],
  ],
  '0062833': [
    [-7597.25, box({
      wall: 0xc4c1b2, trim: 0xcdcabc, sash: 0xd8d8d0, door: 0xcdcabf, frame: 0xb4b0a2, hip: true, pitch: 1.7,
      fascia: 0x5c4844, tile: 0x5c504c, rake: 0xcdcabc, shelf: 1, arches: [[2.95, 2.9, 0.85]], at: 2.9, mid: [2.95, 2.95],
      cut: [1.4, 1.9, 3], pass: 0x7c7670, plants: [0.4, 5.6],
    }, 2.6, 1.9)],
    [-7580.3, side(0xc4c1b2)],
    [-7597.84, side(0xc4c1b2)],
  ],
  '0077150': [
    [-7598.34, {
      wall: 0xc2bdae, trim: 0xc9c4b6, sash: 0x7a4448, door: 0xb9b3a4, frame: 0x6e4a46, lights: 0x3a3438, hip: true,
      pitch: 1.8, fascia: 0x5a3c3c, tile: 0x6c6862, shelf: -1, mid: [1.5, 4.6], at: 4.5, single: 1,
      balcony: [4.6, 2.9, 0xe0e0da, true], windows: [[0.8, 1.2], [2, 2]], cut: [1.4, 1.9, 3], pass: 0x7c7670,
      panels: [[0.02, 0.5, 0xb6b1a2]], plants: [3.1, 6.1],
    }],
    [-7581.13, side(0xc2bdae)],
    [-7598.68, side(0xc2bdae)],
  ],
  '0078661': [
    [-7599.4, box({
      wall: 0x98a8b2, trim: 0xdcdfe0, sash: white, door: 0xe0e3e4, frame: 0xc8d0d4, hip: true, pitch: 1.9, fascia: 0xc4ccd0,
      tile: 0x74757a, awning: 0xe6e8e8, at: 2.5, mid: [2.5, 2.5], cut: [1.4, 1.9, 3], doors: [[5.65, 0x52646e]],
      spread: [0.8, -1.4], panels: [[0.02, 0.45, 0x8a9aa6], [4.5, 0.45, 0x8a9aa6]], plants: [4.6],
    }, 2, 2)],
    [-7581.94, side(0x98a8b2)],
    [-7599.52, side(0x98a8b2)],
  ],
  // 100 at the Ocean Avenue corner, from the 2024 panoramas 1182731556143235,
  // 511405331850173, 519832730781580, 1530328401182156 and 1255046979188514: low
  // rooms along Ocean and round the corner, two storeys over the garage.
  '0031427': [
    [-7586.71, box({
      wall: 0x908a84, trim: 0xdcdcd8, sash: white, door: 0xdedfe0, frame: 0xdcdcd8, lights: 0x3a3c44, hip: true,
      fascia: 0xb8b4ae, tile: 0x4a4b50, at: 4.9, blank: 1, cut: [-2.6, 1.2, 3], slope: 1.1, steps: 0x8a5c4c,
      balcony: [4.9, 2.5, iron], more: [[4.9, 2.75, 1.1, 2.2]], doors: [[1.5, 0x2c2c30, 4]], plants: [0.3, 2.7],
    }, 1, 1)],
    [-7588.88, box({
      wall: 0x908a84, trim: 0xdcdcd8, sash: white, shutters: 0xdcdcd8, door: 0x908a84, garage: false, drop: 1.2, hip: true,
      fascia: 0xb8b4ae, tile: 0x4a4b50, plants: [0.4, 4.6],
    }, 1.7, 1.7)],
    [-7574.03, box({
      wall: 0x908a84, trim: 0xdcdcd8, sash: white, shutters: 0xdcdcd8, door: 0x908a84, garage: false, drop: 1.2, hip: true,
      fascia: 0xb8b4ae, tile: 0x4a4b50, mid: [13.3, 13.3], more: [[5.7, 2, 1.7, 1.4], [8.5, 2.6, 1.1, 2]],
      panels: [[7.25, 0.62, 0xd4d4d0]], stacks: [[11.2, 1.3, 0.55, -3, 3], [3, 1, -3.6, 2, 2], [5.4, 0.9, -5, 2, 2.3]],
      plants: [-11.6, -10.4, -7.6, -5, -2.6, -1.2, 0.6, 2.2, 3.6, 7, 9.6, 12], fences: [[-12.2, 0, 0x77695a, -0.6, 1.8]],
    }, 1.1, 1.6)],
    [-7589.37, low(0x908a84, 4, 1.2)],
    [-7574.32, low(0x908a84, 4, 1.2)],
    [-7571.96, box({
      wall: 0x908a84, trim: 0xdcdcd8, sash: white, door: 0x908a84, garage: false, hip: true, fascia: 0xb8b4ae,
      tile: 0x4a4b50, mid: [0.9, 0.9],
    }, 1.3, 1.5)],
    [-7572.89, { ...side(0x908a84), hip: true, tile: 0x4a4b50, fascia: 0xb8b4ae, more: [[8.1, 2, 1.1, 1.5], [4, 2, 1.4, 1.3]] }],
    [-7586.86, side(0x908a84)],
  ],
  // 190 at the Eucalyptus Drive corner, from 742369233102659, 146324504165717
  // and 510876233257321: a gabled house of two storeys behind a low front room.
  '0032808': [
    [-7597.67, box({
      wall: 0xa4907a, trim: 0x6a5048, sash: white, door: 0x6a5850, frame: 0x6a5048, blank: 1, bare: true, storey: 4, at: 1.75, steps: 0x74524a,
      more: [[1.6, 2.2, 1.3, 1.3], [7.4, 1.7, 1.7, 1.3]], doors: [[5, 0x3c302a, 5]], plants: [3.6],
    }, 1, 1)],
    [-7601.34, box({
      wall: 0xa4907a, trim: 0x6a5048, sash: white, door: 0xa4907a, garage: false, blank: 1, tile: 0x50484a,
      fascia: 0x6a5048, cut: [6, 3.3, 3.12], slope: 1, spread: [0.3, 0], arches: [[2.6, 2, 0.5]],
      more: [[2.6, 5.5, 2.7, 1.75]], plants: [0.3, 1.6, 3.4, 4.8],
    }, 1, 1)],
    [-7598.23, low(0xa4907a, 4, 3.3)],
    [-7601.81, box({
      wall: 0xa4907a, trim: 0x6a5048, sash: white, door: 0xa4907a, garage: false, blank: 1, tile: 0x50484a,
      fascia: 0x6a5048, cut: [-3.05, 3.3], saddle: [3.14, 17.6, 11.6, 2, 0, true], stacks: [[4.9, 1.2, 0.5, -3.3, 2.7]],
      more: [[1.9, 5.4, 1.1, 1.6], [7.8, 1.9, 1.5, 1.3], [11.6, 1.9, 1.8, 1.3], [7.8, 4.9, 1.5, 1.3], [11.6, 4.9, 1.8, 1.3]],
      plants: [0.5, 2.6, 6.2, 7.6, 9.4, 11.4, 13.2],
    }, 1, 1)],
    [-7587.79, side(0xa4907a)],
    [-7584.44, side(0xa4907a)],
    [-7584.16, side(0xa4907a)],
    [-7584.78, side(0xa4907a)],
  ],
  // 1100 Eucalyptus Drive at Forest View, from 302501071468946,
  // 207449090933085, 750587105608737, 312855833788603 and 510876233257321. Two
  // boarded gables stand over the low rooms, one to each street.
  '0033447': [
    [-7546.61, box({
      wall: 0xc4b27e, trim: 0xe0e0da, sash: white, door: 0xc8b88a, frame: 0xe4e4de, lights: 0xc4b27e, hip: true,
      tile: 0x54443e, at: 2.25, mid: [2.1, 2.1], balcony: [2.1, 3.7, white, true], flank: [16.6, 1.5], plants: [4.4],
    }, 1.5, 2.2)],
    [-7547.48, box({
      wall: 0xc4b27e, trim: 0xe0e0da, sash: white, door: 0xc4b27e, garage: false, blank: 1, tile: 0x54443e, end: 0xdcdcd8,
      cut: [5, 1.5, 8], saddle: [0, 4.2, 8, 1.3, 1.5], more: [[2.1, 3.95, 1.5, 2]], plants: [0.4, 2.9],
      fences: [[-3.4, 3.4, 0x584440, 4.4, 0.9]],
    }, 1, 1)],
    [-7554.12, box({
      wall: 0xc4b27e, trim: 0xe0e0da, sash: white, door: 0xc4b27e, garage: false, blank: 1, tile: 0x54443e,
      cut: [7.6, 1.5, 3.9], slope: 1.4,
      stacks: [[3, 1.3, 0.55, -3, 0.9, 1.1]], more: [[1.5, 3.7, 0.9, 1.75], [5.2, 3.7, 1.1, 1.75]], plants: [1.9, 4.2, 5.6],
      fences: [[0, 11, 0x584440, 3.3, 0.9]],
    }, 1, 1)],
    [-7564.3, box({
      wall: 0xc4b27e, trim: 0xe0e0da, sash: white, door: 0xc4b27e, garage: false, blank: 1, tile: 0x54443e, end: 0xdcdcd8,
      cut: [11, 1.5, 7], saddle: [-0.1, 8.1, 7, 1.7, 1.5],
      more: [[0.85, 2.85, 1.3, 1.15], [7.2, 2.95, 1.5, 1.2], [9.1, 3.9, 1.6, 2.3]],
      fences: [[0, 10, 0x584440, 1.2, 0.9], [-19.6, -0.4, 0xd2d2ce, 0.3, 1.8]], plants: [-16, -12.5, -8, -4.5, -1.2],
    }, 1, 1)],
    [-7554.37, { ...low(0xc4b27e, 3, 1.5), steps: 0x7c4440, doors: [[1.15, 0x54483c, 5]] }],
    [-7563.09, { ...low(0xc4b27e, 6.5, 1.5), sash: white, trim: 0xe0e0da,
      more: [[2.2, 1.9, 1.3, 1.3], [6, 3.4, 1.5, 1.9], [10.5, 2.85, 1.2, 1.15]] }],
    [-7546.96, side(0xc4b27e)],
  ],
  // 101 Forest View Drive at Ocean Avenue, from the 2024 panoramas
  // 1658595041539634, 1241804443639265, 553437820412888, 1321346792166858 and
  // 538427221910088 and 1123391423195732 of 2025. Past the garage come a gate
  // and a wall in the colour of the house, then the fence of 100 Meadowbrook.
  '0041233': [
    [-7537.64, box({
      wall: 0xbb967a, trim: 0xe2e0da, sash: white, shutters: 0xe2e2de, blind: 0x86ada2, door: 0xb08c74, frame: 0xd8d0c0,
      hip: true, tile: 0x5a524e, double: true, at: 11.5, mid: [1.75, 1.75], peak: [1.75, 3.9, 1], cut: [-3.5, 0.45, 3.6],
      more: [[4.7, 1.8, 1.6, 1.1], [8.1, 1.7, 1.5, 0.95], [13.2, 2.05, 2.2, 1.5, -1]], panels: [[11.15, 0.6, 0xbb967a]],
      stacks: [[3.6, 0.9, -4, 2.2, 1.9], [5.2, 0.9, -6, 2.2, 2.2], [9.4, 1.1, -2.6, 2.4, 1.7]],
      fences: [[-6.05, 8.8, 0xe6e6e2, 1.3, 0.85], [14.5, 18.2, 0x5a4038, 0.25, 1.8],
        [18.2, 24.2, 0xbb967a, 0.3, 1.8]],
    }, 1.2, 1.7)],
    [-7538.2, box({
      wall: 0xbb967a, trim: 0xe2e0da, sash: white, shutters: 0xe2e2de, blind: 0x86ada2, door: 0xbb967a, garage: false,
      cut: [5, 0.45, 0], plants: [3.6],
    }, 1.1, 1.7)],
    [-7536.34, box({
      wall: 0xbb967a, trim: 0xe2e0da, sash: white, door: 0xbb967a, garage: false, hip: true, tile: 0x5a524e,
      arches: [[2.3, 2.3, 0.55]], fences: [[0, 12.35, 0xe6e6e2, 3.6, 0.85]], plants: [0.5],
    }, 1.8, 1.8)],
    [-7536.79, box({
      wall: 0xbb967a, trim: 0xe2e0da, door: 0xbb967a, garage: false, blank: 1, entry: 0x3c302a, steps: 0x4a4644, climb: 6,
    }, 1, 1)],
    [-7552.13, box({
      wall: 0xbb967a, trim: 0xe2e0da, sash: white, shutters: 0xe2e2de, door: 0xbb967a, garage: false, blank: 1, hip: true,
      tile: 0x5a524e, more: [[0.9, 2.05, 1.3, 1.5, 1], [6, 1.9, 1.1, 1.3]],
    }, 1, 1)],
    [-7553.27, side(0xbb967a)],
  ],
  // Block 060750331002011, between Forest View and Inverness drives. Forest
  // View Drive, east side, north to south, from the side camera of the 2016
  // drive: 515973896440790, 932462904236576, 159502346088336, 530996351640083,
  // 208232994443746, 259582215628852, 289704965967023, 1217434258673698,
  // 214977500072970 and 1411254965884420. The plates 116, 128, 140 and 152 fix
  // the count. Stairs climb to the front doors in passages south of 146 to 182.
  // The others have a gate under the north bay.
  '0058582': [
    [-7512.68, {
      wall: 0xa8b6c3, trim: 0xd6d8da, sash: 0xd8dade, door: 0xb0b6bc, frame: 0xd8dade, single: -1, bay: 1, parapet: 0.45, at: 1.55,
      garage: 2.5,
      courses: [0.62, 0x8796a4, 1], rail: -1, iron, gate: 0x1c1c20, arched: true, mid: [1.5, 4.55],
      windows: [[1.5, 2.1], [1.75, 1.8]], plants: [2.9, 5.9],
    }],
    [-7493.5, side(0xa8b6c3)],
    [-7513.57, side(0xa8b6c3)],
  ],
  '0055640': [
    [-7513.57, {
      wall: 0xc8bbaa, trim: 0xd0cfc8, sash: 0xd6d6d2, door: 0xc8bbaa, frame: 0xd4d2ca, lights: 0x2a2a30, single: 1, bay: -1, hip: true,
      pitch: 1.5,
      tile: 0x5c6068, at: 5.5, garage: 2.4, balcony: [5.6, 3.6, white, true], gate: 0x50525c, arched: true, mid: [1.75, 5.5],
      windows: [[1.3, 1.6], [2.2, 1.8]], plants: [0.5],
    }],
    [-7494.41, side(0xc8bbaa)],
    [-7514.19, side(0xc8bbaa)],
  ],
  '0065764': [
    [-7514.38, tunnel(0xd7c7bd, 0xd7c7bd, 0x3a3230, 1.3, 1.8, {
      sash: 0x26242a, hip: true, pitch: 1.6, flush: 1, turn: 0, spread: [0, 0.9], fascia: 0xd0ccc4, tile: 0x705d56,
      courses: [0.6, 0xb0a096], hedges: [[1.5, 3.5, 0.8, 2.5]],
    })],
    [-7513.85, box({
      wall: 0xd7c7bd, trim: 0xd0ccc4, sash: 0x26242a, door: 0xd0cfcb, frame: 0xd0cfcb, hip: true, pitch: 1.6, tile: 0x705d56, at: 1.55,
      garage: 2.4,
      mid: [1.7, 1.7], balcony: [1.6, 3.4, 0xb8b4ae], arches: [[1.8, 2.5, 0.68]], rake: 0xd7c7bd, plants: [3.3],
    }, 2.5, 2.3)],
    [-7495.51, side(0xd7c7bd)],
    [-7514.3, side(0xd7c7bd)],
  ],
  '0067522': [
    [-7515.13, {
      wall: 0xb8c8b9, trim: 0xd6dad6, sash: 0xdadcda, door: 0xd2d6d4, frame: 0xd8dad8, lights: 0xa4b0a8, single: 1, bay: -1, hip: true,
      pitch: 1.5,
      tile: 0x5c6066, at: 5.6, garage: 2.7, balcony: [5.7, 3.2, 0xd8dcd8], peak: [5.55, 2.7, 0.5], gate: 0x26242a, mid: [1.85, 5.6],
      windows: [[1.4, 1.55], [2.4, 1.95]], plants: [0.3, 3.4],
    }],
    [-7496.34, side(0xb8c8b9)],
    [-7515.05, side(0xb8c8b9)],
  ],
  '0061873': [
    [-7515.59, {
      wall: 0xc8b8b8, trim: 0xd4d2d0, sash: 0xdcdee0, door: 0xc6b2b0, frame: 0xd8d6d4, single: 1, bay: -1, hip: true, pitch: 1.3,
      tile: 0x6e6a6e,
      at: 5.72, garage: 2.35, balcony: [5.78, 2.65, iron], gate: 0x1e1e22, arched: true, mid: [1.75, 5.75],
      windows: [[1.4, 1.85], [1.6, 2]], plants: [0.4, 3.1, 7.4],
    }],
    [-7497.16, side(0xc8b8b8)],
    [-7515.86, side(0xc8b8b8)],
  ],
  '0063657': [
    [-7516.39, {
      wall: 0xbfb0a5, trim: 0x9a8a7a, sash: 0xdcdcdc, door: 0xbcae9a, frame: 0x8a7868, fascia: 0x7c6c5e, single: 1, bay: -1, hip: true,
      pitch: 1.3,
      tile: 0x5f5c5e, at: 5.7, garage: 2.2, gate: 0x888c94, mid: [1.8, 5.65], windows: [[1.3, 1.5], [1.5, 1.95]], plants: [0.3, 3.4, 7.3],
    }],
    [-7497.79, side(0xbfb0a5)],
    [-7516.59, side(0xbfb0a5)],
  ],
  '0084228': [
    [-7515.87, box({
      wall: 0xc3c2bf, trim: 0xc6c6ca, door: 0xc3c2bf, garage: false, blank: 1, joints: [[0, 1.74, 0.5, 0x4c484a]],
    }, 1, 1)],
    [-7517.21, box({
      wall: 0x747072, trim: 0xc6c6ca, sash: 0xdcdde0, door: 0x7a6c6c, frame: 0xd8d8d8, hip: true, pitch: 1.9, tile: 0x5c5e6a, at: 1.75,
      garage: 2.3,
      mid: [1.85, 1.85], awning: 0x9c948c, panels: [[4.1, 0.9, 0xc3c2bf]], joints: [[4.1, 0.9, 0.5, 0x4c484a]], cut: [1.3, 1.9, 3.8],
      pass: 0x6c6c6c, plants: [0, 3.4],
    }, 2.5, 2.1)],
    [-7499.88, side(0x747072)],
    [-7517.12, side(0x747072)],
  ],
  '0086484': [
    [-7517.34, box({
      wall: 0xd4bfb7, trim: 0xd6d2d0, sash: 0xdcd6d2, door: 0xd0bab2, frame: 0xdcd8d4, lights: 0x1e2026, hip: true, pitch: 1.7,
      tile: 0x6a6e70,
      at: 2.95, garage: 2.3, mid: [3, 3], arches: [[3.05, 2.8, 0.58]], panels: [[0, 0.85, 0xdcd6d2], [5.3, 0.9, 0xdcd6d2]],
      joints: [[0, 0.85, 0.55, 0xa08e88], [5.3, 0.9, 0.55, 0xa08e88]],
      stacks: [[0.5, 0.8, -1.6, 2.4, 0.8]], cut: [1.3, 1.9, 3.8], pass: 0x585452, plants: [0.6, 4.9],
    }, 2.7, 2.3)],
    [-7500.65, side(0xd4bfb7)],
    [-7517.89, side(0xd4bfb7)],
  ],
  '0081680': [
    [-7518.48, box({
      wall: 0x888a80, trim: 0x5e4650, sash: 0xc8bdaa, door: 0x84867c, frame: 0x7c7e74, lights: 0x848a94, hip: true, pitch: 1.7,
      tile: 0x60504f,
      at: 3.5, garage: 2.35, mid: [4.2, 4.2], more: [[1.2, 1.7, 0.65, 1.15]], quoins: 0x7c7e74, blocks: [0.18, 2.3, 6.2],
      belt: [0x5e4650, 0.13],
      stacks: [[0.5, 0.8, -1.2, 2.4, 0.9]], cut: [1.3, 2.1, 3.8], pass: 0x5c5a56, hedges: [[0, 2.1, 0.6, 2.2], [4.9, 6.2, 0.6, 2]],
    }, 2.6, 2.3)],
    [-7501.38, side(0x888a80)],
    [-7518.63, side(0x888a80)],
  ],
  '0082149': [
    [-7519.49, {
      wall: 0xccccca, lower: 0x8e8f88, trim: 0xd8d8d6, sash: 0xdcdedc, door: 0x96958c, frame: 0xd8d8d6, hip: true, flush: 0, pitch: 1.3,
      tile: 0x80848c,
      single: 1, at: 3.3, garage: 2.4, rail: 0, level: true, shutters: 0xa09c8e, courses: [0.42, 0xa4a4a2], mid: [1.75, 4.85],
      stacks: [[1, 0.7, -3, 2.4, 1.1]], windows: [[1.25, 2.05], [1.25, 2.05]], hedges: [[0, 1.9, 0.8, 1.6], [4.8, 6.5, 0.8, 1.6]],
    }],
    [-7516.72, box({
      wall: 0xccccca, trim: 0xccccca, door: 0xccccca, garage: false, blank: 1, doors: [[0.47, 0x3a3236, 15]], steps: 0x7c5850,
    }, 1, 1)],
    [-7502.3, side(0xccccca)],
    [-7516.8, side(0xccccca)],
  ],
  '0084891': [
    [-7519.72, box({
      wall: 0xc2b19e, trim: 0xdcdcdc, sash: 0xd8d8d8, door: 0x26262c, frame: 0xdcdcdc, fascia: 0x3a3236, hip: true, pitch: 1.5,
      tile: 0x646b75,
      at: 3.15, garage: 2.55, mid: [3.3, 3.3], balcony: [3.15, 3.5, iron], panels: [[0, 0.85, 0xe0e4ec], [5.85, 0.84, 0xe0e4ec]],
      joints: [[0, 0.85, 0.42, 0x8c8a8e], [5.85, 0.84, 0.42, 0x8c8a8e]],
      doors: [[5.3, 0x26262c]], plants: [0.2, 5.6],
    }, 2.6, 2.1)],
    [-7517.36, box({
      wall: 0xc2b19e, trim: 0xc2b19e, door: 0xc2b19e, garage: false, blank: 1, doors: [[0.53, 0x2c2826, 15]], steps: 0x8a847c,
    }, 1, 1)],
    [-7503.07, side(0xc2b19e)],
    [-7517.45, side(0xc2b19e)],
  ],
  '0086832': [
    [-7520.49, {
      wall: 0xdcdccc, trim: 0xdcdcd4, sash: 0xdcdee0, door: 0xd8d8da, frame: 0xd8d8da, lights: 0x26262c, hip: true, pitch: 1.6,
      tile: 0x66646a,
      single: -1, at: 1.8, garage: 2.3, rail: -1, twin: true, iron: 0xd4d4cc, mid: [1.85, 4.5], doors: [[3.65, 0xc8c6c0, 1]],
      more: [[4.5, 4.4, 0.45, 0.75]], cut: [1.25, 2.6, 3.8], pass: 0x7c786e, windows: [[1.15, 1.85], [1.15, 1.85]],
    }],
    [-7503.8, side(0xdcdccc)],
    [-7521.13, side(0xdcdccc)],
  ],
  '0077384': [
    [-7521.3, {
      wall: 0x846e72, trim: 0xd6d4cc, sash: 0xdcdad2, door: 0xd6d4cc, frame: 0xdcdad2, fascia: 0x4a4c52, hip: true, pitch: 2.5,
      tile: 0x5e6572,
      single: 1, at: 3.25, garage: 2.45, shutters: 0xdcdad2, plain: 1, balcony: [1.95, 2.2, iron], mid: [2.05, 5.1],
      stacks: [[0.5, 0.95, -1.6, 2.4, 1.4]], windows: [[0.85, 2.15], [1.7, 1.4]], plants: [0.9, 5.4],
    }],
    [-7518.34, box({
      wall: 0x846e72, trim: 0x846e72, door: 0x846e72, garage: false, blank: 1, doors: [[0.5, 0x3a2e30, 15]], steps: 0x8c8c8e,
    }, 1, 1)],
    [-7504.57, side(0x846e72)],
    [-7513.05, side(0x846e72)],
  ],
  // 188 Forest View Drive at the Eucalyptus Drive corner, from 1411254965884420,
  // 575766280063118 and 2927373034252653: low rooms round the corner, with a
  // boarded storey over the double garage.
  '0039564': [
    [-7522.69, box({
      wall: 0x9b988a, trim: 0xd6d6d2, sash: 0xdcdedc, door: 0x9b988a, garage: false, blank: 1, tile: 0x5e6066, cut: [5.5, 0.9, 3],
      slope: 0.8, turn: 2,
      arches: [[2.4, 2.2, 0.5]], more: [[2.4, 3.3, 2.5, 2]], hedges: [[0.4, 4.8, 1.6, 0.8]], plants: [1.1],
    }, 1, 1)],
    [-7504.8, low(0x9b988a, 3, 0.9)],
    [-7511.55, low(0x9b988a, 2, 0.9)],
    [-7523.23, low(0x9b988a, 2.5, 0.9)],
    [-7521.59, { ...low(0x9b988a, 2.5, 0.9), cut: [2.5, 0.9, 3], slope: 0.8, turn: 0.5, tile: 0x5e6066, trim: 0xd6d6d2 }],
    [-7521.81, low(0x9b988a, 2.5, 0.9)],
    [-7520.41, low(0x9b988a, 4, 0.9)],
    [-7520.75, box({
      wall: 0x9b988a, trim: 0xd6d6d2, sash: 0xdcdedc, door: 0x9b988a, garage: false, blank: 1, tile: 0x5e6066, cut: [10, 0.9, 3.2],
      slope: 0.8, turn: 2,
      more: [[1.6, 3.6, 1.2, 2.2], [8.4, 2.6, 1.35, 1.2]], hedges: [[-0.8, 9.4, 1.7, 0.8]], plants: [3.3, 7.3],
    }, 1, 1)],
    [-7511.37, box({
      wall: 0xa0a598, lower: 0x9b988a, trim: 0xd6d6d2, sash: 0xdcdedc, door: 0xdde0e2, hip: true, pitch: 1.3, tile: 0x5e6066, double: true,
      at: 3,
      courses: [0.3, 0x7c8076], mid: [4.75, 4.75], stacks: [[-0.6, 0.8, -3, 2.4, 1.9]], spread: [5.4, 0], fill: [[-5.5, 0, 0.3, 0]],
    }, 1.6, 1.5)],
    [-7505.56, box({
      wall: 0xa0a598, lower: 0x9b988a, trim: 0xd6d6d2, sash: 0xdcdedc, door: 0xa0a598, garage: false, courses: [0.3, 0x7c8076],
      hedges: [[3.2, 13.4, 2.6, 2.2], [14.6, 17.6, 2.6, 2.2]], fences: [[13.4, 14.6, 0x5c4438, 2.6, 1.7]], plants: [1.2],
    }, 0.9, 1.5)],
  ],
  // Inverness Drive, west side, south to north, from the same drive:
  // 250479626826431, 3980463248699857, 169911251690083, 190410986230866,
  // 491133532085263, 213179460280983, 972553576813837, 133309698731254,
  // 808234810121519 and 240873884324270. The plates 183, 177, 171, 165, 153,
  // 141, 123 and 117 fix the count. Each has its garage on the south half and
  // a gate under the north one. 183 and 159 have a third storey set back.
  '0086140': [
    [-7468.98, box({
      wall: 0xd8d6d2, trim: 0xc4a87c, door: 0xd0cec8, fascia: 0xa88664, hip: true, pitch: 1.5, drop: 2.98, bare: true, tile: 0x7f6c62,
      at: 2.05, garage: 2.4,
      mid: [2.05, 2.05], attic: [0.02, 7.95, 3.8, 11.5, 3], third: [[1.6, 1.15], [1.6, 1.15]],
    }, 2.3, 1.95)],
    [-7467.89, tunnel(0xd8d6d2, 0xc4a87c, 0x1c1a1e, 1.2, 2.05, {
      fascia: 0xa88664, hip: true, pitch: 1.5, flush: -1, turn: 0, spread: [0.9, 0], drop: 2.98, bare: true, tile: 0x7f6c62,
      quoins: 0xc8c6c2,
      arches: [[2.1, 1.3, 0.38]], rake: 0xc4a87c, plants: [0.4, 3.4],
    })],
    [-7468.58, low(0xd8d6d2, 2, 2.98)],
    [-7484.3, low(0xd8d6d2, 3.8, 2.98)],
    [-7467.41, low(0xd8d6d2, -3.8, 2.98)],
  ],
  '0108877': [
    [-7468.17, {
      wall: 0x868669, trim: 0xc4c2b4, sash: 0xd8d8d2, door: 0xc8c2b4, frame: 0x6c3c34, lights: 0x3c3434, hip: true, pitch: 1.4,
      tile: 0x4a4c56,
      single: -1, bay: 1, at: 1.87, garage: 2.2, gate: 0x8a8e96, mid: [1.95, 5.6], windows: [[2.45, 2.3], [1.3, 2.2]], plants: [3.5, 6.8],
    }],
    [-7466.81, side(0x868669)],
    [-7482.96, side(0x868669)],
  ],
  '0101128': [
    [-7466.58, box({
      wall: 0xd0ccca, trim: 0xd2d0ce, sash: 0xd6d4d2, door: 0xb9b5c2, frame: 0x7c808c, fascia: 0xa4a6ac, hip: true, pitch: 1.8,
      spread: [1.5, 0],
      tile: 0x96584e, at: 0.5, garage: 2.45, mid: [0.65, 0.65], balcony: [0.45, 3.7, 0xb4b2b4], fill: [[-1.5, 0, 0.5, 0]],
    }, 2.35, 2.25)],
    [-7466.32, tunnel(0xd0ccca, 0xd0ccca, 0x26262a, 1.35, 1.95, {
      sash: 0xd6d4d2, fascia: 0xa4a6ac, hip: true, pitch: 1.8, flush: -1, turn: 0, spread: [0.9, 0], tile: 0x96584e, arched: true,
      plants: [0.3, 3.4],
    })],
    [-7465.9, side(0xd0ccca)],
    [-7482.23, side(0xd0ccca)],
  ],
  '0100919': [
    [-7466.44, {
      wall: 0xd8d9da, lower: 0xd2d1cc, trim: 0xd6d6d4, sash: 0xd8d8d6, glass: 0x4c4c54, door: 0xdcdcdc, frame: 0xd8d8d6, hip: true,
      pitch: 1.5,
      tile: 0x42434c, single: -1, bay: 1, at: 1.9, garage: 2.3, courses: [0.22, 0xb0b2b4], entry: 0x26242a, arches: [[5.65, 1.6, 0.8]],
      mid: [2, 5.65],
      windows: [[2.5, 2], [1.15, 1.95]], plants: [0.2, 3.7, 7.2],
    }],
    [-7465.17, side(0xd8d9da)],
    [-7481.43, side(0xd8d9da)],
  ],
  '0082365': [
    [-7465.76, {
      wall: 0xbdaa97, trim: 0xd6d6d4, sash: 0xdcdedf, door: 0xd4dade, frame: 0xd8d8d8, hip: true, pitch: 1.5, drop: 2.93, bare: true,
      tile: 0x6a6862,
      single: -1, bay: 1, at: 1.35, garage: 2.1, gate: 0x26242a, arched: true, mid: [1.5, 5.45], peak: [5.45, 1.8, 0.7], end: 0xd6d6d6,
      attic: [-0.22, 7.08, 3.8, 12.9, 2.95, -0.07], third: [[1.5, 1.15], [1.6, 1.15]], windows: [[1.6, 2.3], [1.9, 2.2]], plants: [3, 6.9],
    }],
    [-7482.51, low(0xbdaa97, 3.8, 2.93)],
    [-7464.47, low(0xbdaa97, -3.8, 2.93)],
  ],
  '0096446': [
    [-7464.37, {
      wall: 0xd8dab8, trim: 0xd8d8d8, sash: 0xd8d8d8, glass: 0x4c4c54, door: 0xd8dab8, frame: 0xd8d8d8, lights: 0x24242a, hip: -1,
      pitch: 1.5,
      tile: 0x50545e, gable: 1, rise: 1.5, single: -1, bay: 1, at: 1.9, garage: 2.5, posts: -1, level: true, courses: [0.72, 0xb2b494, 1],
      gate: 0x9a9ca4, arched: true, mid: [2, 6.1], windows: [[2.5, 2.25], [1.3, 1.9]], plants: [0.3, 3.9, 7.4],
    }],
    [-7463.58, side(0xd8dab8)],
    [-7479.85, side(0xd8dab8)],
  ],
  '0075227': [
    [-7464.28, box({
      wall: 0xd4d5d0, trim: 0xd8d8d0, sash: 0xdadad4, door: 0xd2d2c0, frame: 0xd2d2c0, fascia: 0x74c0aa, hip: true, pitch: 1.5,
      tile: 0x5a606c,
      at: 1.6, garage: 2.35, mid: [1.8, 1.8], belt: [0x74c0aa, 0.2],
    }, 2.15, 2.25)],
    [-7463.18, tunnel(0xdcdce0, 0xd8d8d0, 0x26242a, 1.3, 1.85, {
      lower: 0xd4d5d0, fascia: 0x74c0aa, hip: true, pitch: 1.5, flush: -1, turn: 0, spread: [0.9, 0], tile: 0x5a606c, blind: 0x6a5854,
      belt: [0x74c0aa, 0.22], arched: true, plants: [0.5, 3.3],
    })],
    [-7462.77, side(0xd4d5d0)],
    [-7481.45, side(0xd4d5d0)],
  ],
  '0100260': [
    [-7463.1, {
      wall: 0xbab8bb, trim: 0xbab8bb, sash: 0xdcdcde, door: 0xa8a2a4, frame: 0xc4c0c0, lights: 0x5c5658, fascia: 0xd0d0d0, hip: -1,
      pitch: 1.9,
      tile: 0xa44a48, gable: 1, rise: 1.4, rake: 0xa44a48, single: -1, bay: 0, at: 2.1, garage: 2.2, gate: 0x2c2a2e, mid: [2, 5.7],
      windows: [[2.15, 1.85], [1.6, 1.95]], plants: [4.3],
    }],
    [-7462.09, side(0xbab8bb)],
    [-7478.29, side(0xbab8bb)],
  ],
  '0075581': [
    [-7462.67, box({
      wall: 0xbabfcc, trim: 0xd6d8dc, sash: 0xd8dadc, door: 0xa4a8b4, frame: 0xd0d2d8, hip: true, pitch: 1.5, tile: 0x565a60,
      spread: [0.4, 0],
      at: 1.5, garage: 2.3, mid: [1.55, 1.55], balcony: [1.65, 3.2, iron], arches: [[1.65, 2.5, 0.6]], rake: 0xbabfcc, plants: [0],
    }, 2.3, 2.2)],
    [-7461.54, tunnel(0xbabfcc, 0xbabfcc, 0x26262c, 1.2, 1.9, {
      sash: 0xd8dadc, fascia: 0xd6d8dc, hip: true, pitch: 1.5, flush: -1, turn: 0, spread: [0.9, 0], tile: 0x565a60,
      courses: [0.6, 0x949aa8],
      plants: [0.3, 3.5],
    })],
    [-7461.08, side(0xbabfcc)],
    [-7477.51, side(0xbabfcc)],
  ],
  '0101892': [
    [-7461.73, box({
      wall: 0xc3b7aa, lower: 0xbfae9a, trim: 0xd4d6d8, sash: 0xd8dadc, door: 0xbcae9c, frame: 0xd0d0cc, hip: true, pitch: 1.5,
      tile: 0x58606e,
      at: 2.1, garage: 2.2, mid: [2.25, 2.25], rail: 1, iron: 0xd6d6d4, courses: [0.24, 0x988c80], belt: [0xc8cdd4, 0.35],
    }, 2.35, 1.75)],
    [-7460.36, box({
      wall: 0xc3b7aa, lower: 0xbfae9a, trim: 0xc8cdd4, sash: 0xd8dadc, door: 0xbfae9a, garage: false, gate: 0xd6d6d6, tile: 0x58606e,
      bare: true,
      peak: [1.03, 3.8, 1.25], awning: 0xd4d4d4, mid: [0.9, 0.9], fill: [[-0.85, 0, 1, 0], [2, 2.95, 1, 0]], courses: [0.24, 0x988c80],
      belt: [0xc8cdd4, 0.35], plants: [-0.5, 2.4],
    }, 1.4, 1.6)],
    [-7460.54, side(0xc3b7aa)],
    [-7476.68, side(0xc3b7aa)],
  ],
  '0095917': [
    [-7460.21, {
      wall: 0xc3bdab, trim: 0xd6d6d4, sash: 0xd8d8d8, door: 0xbeb8a6, frame: 0xd6d6d2, lights: 0x202026, hip: true, pitch: 1.5,
      tile: 0x604a50,
      single: -1, bay: 1, at: 1.8, garage: 2.55, balcony: [1.9, 3.3, 0xd6d8d8], peak: [1.9, 2.5, 0.5], shutters: 0xdcdee0, plain: -1,
      gate: 0x6a6a72, mid: [1.95, 5.55], windows: [[2.4, 2.3], [1.2, 1.95]], plants: [3.1, 6.8],
    }],
    [-7459.68, side(0xc3bdab)],
    [-7475.99, side(0xc3bdab)],
  ],
  '0100861': [
    [-7459.61, {
      wall: 0x9aadaa, trim: 0xcaccc6, sash: 0xd4d4cc, door: 0xd4d8da, frame: 0xd8dadc, lights: 0x24242c, fascia: 0x9aadaa, tile: 0x50545a,
      gable: 0, gables: 1, rise: 1.15, rake: 0xb4c0bc, single: -1, bay: 1, at: 2.1, garage: 2.45, rail: 1, twin: true, iron, gate: 0x1e1e22,
      stacks: [[0.75, 1.15, -1, 2.4, 2.1]], mid: [2.25, 5.5], windows: [[1.7, 1.8], [1.3, 1.75]], plants: [0.2, 3.9, 6.6],
    }],
    [-7458.94, side(0x9aadaa)],
    [-7475.18, side(0x9aadaa)],
  ],
  '0098783': [
    [-7459.53, {
      wall: 0xd0d0cf, lower: 0xb6a892, upper: 0xb6ab9d, trim: 0xd0d0cc, sash: 0xd8dada, door: 0xb8ac98, frame: 0xc4b8a4, hip: 1, pitch: 1.2,
      tile: 0x6c4a48, gable: -1, rise: 1.3, courses: [2.7, 0xb0b0ae, -1], single: -1, bay: 1, at: 2.35, garage: 2.45,
      balcony: [2.45, 3.1, white, true], shutters: 0xc2b6a4, plain: -1, gate: 0x646a78, arched: true, stacks: [[0.5, 1.1, -1.2, 2.4, 1.9]],
      mid: [2.45, 6], windows: [[2.15, 2.2], [1.15, 1.9]], hedges: [[0.2, 2.2, 2.2, 1], [6, 7.4, 2.2, 0.8]],
    }],
    [-7457.94, side(0xd0d0cf)],
    [-7474.38, side(0xd0d0cf)],
  ],
  // The Ocean Avenue corners, from the panoramas of 2024 and 2025. The house at
  // Inverness Drive, which has no address point: 1090901315968069,
  // 1230746181306548, 856434036627245, 3130433803798712, 713542681022776,
  // 3983079065274507 and 704117949396186. Its west wing holds the garage, and a
  // low porch fills the corner between.
  '0017626': [
    [-7458.51, box({
      wall: 0xa8a0a2, lower: 0x807c82, trim: 0xd6d6d6, sash: 0xdcdcde, door: 0x807c82, garage: false, blank: 1, hip: true, pitch: 1.2,
      tile: 0x504c4e,
      courses: [0.3, 0x928a8e], more: [[1.5, 1.95, 1.3, 1.6], [1.4, 5.3, 1.4, 1.9], [7.5, 1.95, 2.2, 1.5], [7.2, 5.4, 2.6, 2.1]],
      plants: [3.3, 5.3],
    }, 1, 1)],
    [-7458.17, box({
      wall: 0xa8a0a2, lower: 0x807c82, trim: 0xd6d6d6, sash: 0xdcdcde, door: 0x807c82, garage: false, blank: 1, hip: true, pitch: 1.2,
      tile: 0x504c4e,
      courses: [0.3, 0x928a8e], fill: [[10.74, 10.88, 1.15, 0]], stacks: [[4.3, 1.3, 0.55, -3.3, 2.1, 1]],
      more: [[1.2, 1.95, 1.9, 1.5], [1.2, 5.4, 2, 2.1], [7.6, 1.95, 1.3, 1.5], [7.5, 5.4, 1.3, 1.9]], plants: [1.5, 6.2, 9],
    }, 1, 1)],
    [-7468.93, box({
      wall: 0xa8a0a2, lower: 0x807c82, trim: 0xd6d6d6, sash: 0xdcdcde, door: 0x807c82, garage: false, blank: 1, tile: 0x504c4e,
      panels: [[0, 6.95, 0x807c82]], cut: [8, 2.75, 1.6], slope: 0.5, attic: [0, 6.95, 1.6, 3, 0.02], more: [[2.4, 5.3, 2.1, 1.9]],
      doors: [[5.5, 0x3a3234, 3]], steps: 0x7a3a34,
      plants: [2.2],
    }, 1, 1)],
    [-7475.91, box({
      wall: 0x807c82, trim: 0xd6d6d6, sash: 0xdcdcde, door: 0x8c888e, frame: 0xdadada, hip: true, pitch: 1.3, tile: 0x504c4e, storey: 3.3,
      double: true, garage: 5.6, at: 4, mid: [3.5, 3.5], fill: [[0, 0.14, 1.1, 0]], fences: [[8.5, 12.6, 0x807c82, 0, 1.9]],
      hedges: [[9.6, 12.6, -0.9, 2.6]], plants: [9.3],
    }, 1.5, 2.2)],
    [-7484.33, box({
      wall: 0x807c82, trim: 0xd6d6d6, sash: 0xdcdcde, door: 0x807c82, garage: false, blank: 1, hip: true, pitch: 1.2, tile: 0x504c4e,
      more: [[2, 1.95, 1.1, 1.4], [5.6, 1.95, 2.2, 1.5]],
    }, 1, 1)],
    [-7485, side(0xa8a0a2)],
  ],
  // 3545 at Forest View Drive: 1212104516768507, 856434036627245,
  // 1123391423195732, 1314199019856974, 538427221910088, 487109957476266 and
  // 1042737180444021. Cypresses hide the low room on Ocean Avenue.
  '0044468': [
    [-7494.37, box({
      wall: 0xb2a084, lower: 0xb0a28c, trim: 0xdcdcd6, sash: 0xdcdcd6, door: 0xb0a28c, garage: false, blank: 1, hip: true, pitch: 1.3,
      tile: 0x4b453b,
      courses: [0.28, 0x8c785c], belt: [0xdcdcd6, 0.14], stacks: [[2.3, 0.9, -3.4, 2.4, 2]],
      more: [[2.45, 1.8, 1.2, 1.35], [6.85, 1.75, 1.35, 1.35], [1.5, 4.35, 1.05, 1.2], [5.3, 4.35, 1.5, 1.1]],
      fences: [[-6, 0, 0xb2a084, 0, 1.9]], hedges: [[-6, -0.8, -0.9, 2.7]], plants: [3.2, 7.4],
    }, 1, 1)],
    [-7503.02, box({
      wall: 0xb0a28c, trim: 0xdcdcd6, door: 0xb0a28c, garage: false, blank: 1, stacks: [[1.2, 1, 0.6, -3, 1.6]],
    }, 1, 1)],
    [-7503.28, { ...low(0xb4aa9a, 7.2, 1.3), trim: 0xdcdcd6, more: [[5.4, 3.5, 1.2, 1.6]], plants: [1.5, 3.5] }],
    [-7509.68, box({
      wall: 0xb4aa9a, trim: 0xdcdcd6, sash: 0xdcdcd6, door: 0xb4aa9a, garage: false, blank: 1, tile: 0x4b453b, cut: [4, 1.3, 6.3],
      slope: 1.6, turn: 1.6,
      more: [[1.25, 3.3, 2, 1.6]], plants: [1.6],
    }, 1, 1)],
    [-7511.68, box({
      wall: 0xb4aa9a, trim: 0xdcdcd6, sash: 0xdcdcd6, door: 0xd4d4d0, frame: 0xdcdcd6, lights: 0x3a3a40, hip: true, pitch: 1.5,
      tile: 0x4b453b,
      rail: 0, at: 1.95, garage: 2.7,
    }, 2.4, 2.1)],
    [-7495.8, box({
      wall: 0xb2a084, lower: 0xb0a28c, trim: 0xdcdcd6, sash: 0xdcdcd6, door: 0xb0a28c, garage: false, blank: 1, hip: true, pitch: 1.3,
      tile: 0x4b453b,
      courses: [0.28, 0x8c785c], belt: [0xdcdcd6, 0.14], more: [[6, 1.8, 1, 1.3], [9, 1.8, 1, 1.3]],
    }, 1, 1)],
    [-7512.03, side(0xb4aa9a)],
  ],
  // 1000 Eucalyptus Drive at Inverness, from 1074761019679086,
  // 250479626826431, 153061810156475 and 289296252683888: one storey at the
  // corner, two over the pair of garage doors at the west end.
  '0031842': [
    [-7487.36, box({
      wall: 0x7c8680, lower: 0xbccac4, trim: 0xd2d0c4, sash: 0xd6d4c8, door: 0x84908a, frame: 0xa8b6ae, fascia: 0x50565a, hip: true,
      pitch: 1.2,
      tile: 0x62646a, double: 2, at: 3.95, mid: [1.1, 1.1], courses: [0.3, 0x626c66],
    }, 1.6, 1.5)],
    [-7480.57, box({
      wall: 0x7c8680, lower: 0xbccac4, flue: 0xa4ae98, trim: 0xd2d0c4, sash: 0xd6d4c8, door: 0x7c8680, garage: false, blank: 1, storey: 2.7,
      fascia: 0x50565a, hip: true, pitch: 1.5, tile: 0x62646a, courses: [0.3, 0x626c66], stacks: [[6.9, 1.8, 0.55, -2.9, 1.7, 1.2]],
      more: [[4.9, 2.6, 1.2, 1.9], [10.2, 2.6, 1.5, 1.9]], doors: [[2.3, 0xd2d0c4, 4]], steps: 0x7c3c34, plants: [0.8, 5, 8.4, 10.4],
    }, 1, 1)],
    [-7469.64, box({
      wall: 0x7c8680, lower: 0xbccac4, trim: 0xd2d0c4, sash: 0xd6d4c8, door: 0x7c8680, garage: false, storey: 2.7, fascia: 0x50565a,
      hip: true,
      pitch: 1.5, tile: 0x62646a, courses: [0.3, 0x626c66], shutters: 0xd2d0c4, mid: [6.5, 6.5], more: [[0.85, 2.6, 1.5, 1.95]],
      plants: [0.5, 2.2, 4, 5.2, 6.4, 7.6, 8.8],
    }, 2.5, 1.5)],
    [-7487.62, box({
      wall: 0x7c8680, lower: 0xbccac4, trim: 0xd2d0c4, sash: 0xd6d4c8, door: 0x7c8680, garage: false, blank: 1, fascia: 0x50565a,
      courses: [0.3, 0x626c66], more: [[5.5, 2.1, 1.2, 1.3]],
    }, 1, 1)],
    [-7486.88, box({
      wall: 0x7c8680, lower: 0xbccac4, trim: 0xd2d0c4, sash: 0xd6d4c8, door: 0x7c8680, garage: false, blank: 1, fascia: 0x50565a,
      courses: [0.3, 0x626c66], more: [[2.9, 2, 1.2, 1.5]],
    }, 1, 1)],
    [-7468.03, side(0x7c8680)],
  ],
  // Block 060750331002008, between Sylvan and Meadowbrook drives. Sylvan
  // Drive, east side, north to south, from the side camera of the 2016 drive:
  // 320133576127913, 916492792530769, 188200946459548, 130086175732394,
  // 800971010850308, 477936286749506, 463037588114724, 935747993935021,
  // 243019410902282, 828444617766341, 252603073313018 and 256233969524952. The
  // plates 12 and 92 and the angled corners fix the count. Most have open
  // stairs to the front door in a gap at their south end.
  '0071728': [
    [-7644.7, box({
      wall: 0xdccbc9, lower: 0xd2c0b8, trim: 0xd6d4d2, sash: 0xd4d6d8, door: 0xd0cecc, frame: 0xd6d2ce, lights: 0x26262e, hip: true,
      pitch: 1.9, spread: [0.45, 0.6],
      tile: 0x5a4b4d, at: 2.75, garage: 2.1, mid: [2.25, 2.25], belt: [0xdcccc2, 0.14], doors: [[1.15, 0xd0c8c0]],
      hedges: [[-0.3, 0.9, 0.7, 0.75], [3.9, 5.7, 0.7, 0.8]],
    }, 2.3, 2.15)],
    [-7643.97, box({ wall: 0xdccbc9, lower: 0xd2c0b8, trim: 0xd6d4d2, door: 0xdccbc9, garage: false, blank: 1, bare: true, belt: [0xdcccc2, 0.14] }, 1, 1)],
    [-7645.28, box({ wall: 0xdccbc9, lower: 0xd2c0b8, trim: 0xd6d4d2, door: 0xdccbc9, garage: false, blank: 1, bare: true, belt: [0xdcccc2, 0.14] }, 1, 1)],
    [-7641.32, box({
      wall: 0xdccbc9, trim: 0xdccbc9, door: 0xdccbc9, garage: false, blank: 1, doors: [[0.33, 0x4a2c2c, 15]], steps: 0x807870,
    }, 1, 1)],
    [-7626.38, side(0xdccbc9)],
    [-7641.39, side(0xdccbc9)],
  ],
  '0072474': [
    [-7645.41, {
      wall: 0x968b74, trim: 0xccd0d2, sash: 0xc8d2da, door: 0xa09080, frame: 0xc4c4c0, lights: 0x3a342c, fascia: 0xd2d4d4, hip: true,
      pitch: 1.8, spread: [0, 0.6],
      tile: 0x4d5256, single: -1, at: 2.9, garage: 2.2, shutters: 0x758794, balcony: [3, 4.3, 0x66767e],
      arches: [[1.75, 1.7, 0.36], [4.35, 1.7, 0.36]],
      rake: 0x758794, courses: [0.85, 0x7c7260], belt: [0xd2d4d6, 0.2], panels: [[0, 0.6, 0xced0d4, 1], [5, 0.5, 0xced0d4, 1]],
      mid: [1.75, 4.35],
      windows: [[1.2, 1.95], [1.2, 1.95]], plants: [0.5, 5],
    }],
    [-7646.04, box({
      wall: 0x968b74, lower: 0xced0d4, trim: 0xd2d4d4, door: 0x968b74, garage: false, blank: 1, bare: true, courses: [0.85, 0x7c7260],
      belt: [0xd2d4d6, 0.2],
    }, 1, 1)],
    [-7642.72, box({
      wall: 0xa89a7c, trim: 0x968b74, door: 0x968b74, garage: false, blank: 1, doors: [[0.36, 0x4a2c2c, 15]], steps: 0x807870,
    }, 1, 1)],
    [-7627.16, side(0x968b74)],
    [-7642.8, side(0x968b74)],
  ],
  '0064849': [
    [-7646.43, box({
      wall: 0xd4d5d0, trim: 0xb0a49e, sash: 0xd8d8d6, door: 0xb8b3a8, frame: 0x8a7a74, lights: 0x2c2c34, hip: true, pitch: 1.9,
      tile: 0x755055, at: 2.45, garage: 2.35,
      mid: [2.4, 2.4], arches: [[2.4, 2.8, 0.55]], rake: 0xb8aca4, shelf: 1, belt: [0xb0a49e, 0.16], more: [[5.7, 1.75, 0.5, 1.1]],
      plants: [0.4, 4.3, 5.4, 6.4],
    }, 2.6, 2.1)],
    [-7643.43, box({
      wall: 0xd4d5d0, trim: 0xd4d5d0, door: 0xd4d5d0, garage: false, blank: 1, doors: [[0.4, 0x54403a, 15]], steps: 0x807870,
    }, 1, 1)],
    [-7627.93, side(0xd4d5d0)],
    [-7643.52, side(0xd4d5d0)],
  ],
  '0054370': [
    [-7646.94, {
      wall: 0x99918b, trim: 0x4a4442, sash: 0xd2d4d6, door: 0x4c4846, frame: 0x3c3836, hip: true, pitch: 1.8, tile: 0x56575c, single: -1,
      at: 3.2, garage: 2.7,
      awning: 0x4c4644, shade: 0, rail: -1, twin: true, iron, belt: [0x4a4240, 0.15], mid: [2.05, 4.55], cut: [1.2, 2.3, 3.8],
      pass: 0x6c6662,
      windows: [[1.15, 2.05], [1.15, 2.05]],
    }],
    [-7647.56, side(0x99918b)],
    [-7627.98, side(0x99918b)],
  ],
  '0073914': [
    [-7648.34, box({
      wall: 0x8b838c, trim: 0xd6d6da, sash: 0xd8d8dc, door: 0x8d848c, frame: 0xd8d8da, lights: 0x1e1e26, hip: true, pitch: 2.25,
      spread: [1.3, 0.75],
      tile: 0x525459, at: 1.85, garage: 2.15, mid: [1.75, 1.75], balcony: [1.7, 3.3, 0xd8d8dc], belt: [0xd6d6da, 0.18],
      courses: [0.58, 0x6e6670],
      plants: [-0.7, 4.1],
    }, 2.55, 2.25)],
    [-7647.23, box({
      wall: 0x8b838c, trim: 0xd6d6da, door: 0x8b838c, garage: false, blank: 1, bare: true, belt: [0xd6d6da, 0.18],
      courses: [0.58, 0x6e6670],
    }, 1, 1)],
    [-7648.38, box({
      wall: 0x8b838c, trim: 0xd6d6da, door: 0x8b838c, garage: false, blank: 1, bare: true, belt: [0xd6d6da, 0.18],
      courses: [0.58, 0x6e6670],
    }, 1, 1)],
    [-7645.14, box({
      wall: 0x8b838c, trim: 0x8b838c, door: 0x8b838c, garage: false, blank: 1, doors: [[0.4, 0x2e2628, 15]], steps: 0x807870,
    }, 1, 1)],
    [-7629.52, side(0x8b838c)],
    [-7645.23, side(0x8b838c)],
  ],
  '0065100': [
    [-7649.09, {
      wall: 0x9c927c, lower: 0xa8a08a, trim: 0xcfc9b8, sash: 0xd6d6d2, door: 0xcfd2d6, frame: 0xd4d4d2, lights: 0x26282c, hip: true,
      flush: 0, pitch: 1.9,
      tile: 0x565e5e, single: -1, at: 3.05, garage: 2.2, rail: 0, level: true, iron: 0xcfc9b8, mid: [1.8, 5],
      windows: [[1.35, 2.25], [1.35, 2.25]], plants: [0.5, 1.4],
    }],
    [-7644.75, box({
      wall: 0xa39a84, trim: 0xa39a84, door: 0xa39a84, garage: false, blank: 1, doors: [[0.5, 0x4a3c34, 15]], steps: 0x807870,
    }, 1, 1)],
    [-7630.23, side(0xa39a84)],
    [-7649.94, side(0xa39a84)],
    [-7644.86, side(0xa39a84)],
  ],
  '0067476': [
    [-7649.29, box({
      wall: 0xd6d6cf, trim: 0x6a5850, sash: 0xd2d4d4, door: 0xcfcdc4, frame: 0x5e4c46, fascia: 0xd0d0ca, hip: true, pitch: 2.5,
      spread: [0, 0.55],
      tile: 0x5a6066, at: 3.9, garage: 2.3, mid: [3.7, 3.7], shutters: 0xaab0b0, balcony: [3.7, 4.3, iron], doors: [[2.1, 0xb8b0a4]],
      hedges: [[2.9, 6.4, 2.2, 0.8], [4.6, 5.7, 1, 2.5]],
    }, 2.2, 2.25)],
    [-7646.56, box({
      wall: 0xd6d6cf, trim: 0xd6d6cf, door: 0xd6d6cf, garage: false, blank: 1, doors: [[0.45, 0x5a4a44, 15]], steps: 0x807870,
    }, 1, 1)],
    [-7631.09, side(0xd6d6cf)],
    [-7646.71, side(0xd6d6cf)],
  ],
  '0062695': [
    [-7650.92, box({
      wall: 0xcfc2ae, lower: 0xb2aea6, trim: 0xd8d0c0, sash: 0xd8d4ca, door: 0x8c8480, frame: 0x6e6864, hip: true, pitch: 2,
      spread: [0.95, 1.15],
      tile: 0x474d60, at: 1.95, garage: 2.6, mid: [2.2, 2.2], belt: [0xd8ccb6, 0.2], arches: [[2.25, 4.5, 0.24]], rake: 0xd8d0c0,
      panels: [[0.05, 0.13, 0xdcd2be, -1], [0.34, 0.13, 0xdcd2be, -1], [3.98, 0.13, 0xdcd2be, -1], [4.3, 0.13, 0xdcd2be, -1]],
      plants: [-0.6, 3.6, 5.6],
    }, 3.05, 2.25)],
    [-7649.41, box({
      wall: 0xcfc2ae, lower: 0xb2aea6, trim: 0xd8d0c0, door: 0xcfc2ae, garage: false, blank: 1, bare: true, courses: [1, 0xa89c8a],
      belt: [0xd8ccb6, 0.2],
    }, 1, 1)],
    [-7651.44, box({
      wall: 0xcfc2ae, lower: 0xb2aea6, trim: 0xd8d0c0, door: 0xcfc2ae, garage: false, blank: 1, bare: true, courses: [1, 0xa89c8a],
      belt: [0xd8ccb6, 0.2],
    }, 1, 1)],
    [-7647.45, box({
      wall: 0xcfc2ae, trim: 0xcfc2ae, door: 0xcfc2ae, garage: false, blank: 1, doors: [[0.43, 0x4a3430, 15]], steps: 0x807870,
    }, 1, 1)],
    [-7631.72, side(0xcfc2ae)],
    [-7647.54, side(0xcfc2ae)],
  ],
  '0066496': [
    [-7651.52, box({
      wall: 0xcbc8c0, trim: 0xb0a19b, sash: 0xcdc6c0, door: 0xc2beb4, frame: 0x9a8c86, lights: 0x2a2a30, hip: true, pitch: 2.1,
      spread: [1, 1],
      tile: 0x494b56, at: 2.25, garage: 2.2, mid: [1.95, 1.95], balcony: [2.1, 4.6, 0xb4ac9e], plants: [0, 4.7],
    }, 3.2, 2.3)],
    [-7650.53, box({ wall: 0xcbc8c0, trim: 0xb0a19b, door: 0xcbc8c0, garage: false, blank: 1, bare: true, courses: [0.74, 0x96928a] }, 1, 1)],
    [-7651.17, box({ wall: 0xcbc8c0, trim: 0xb0a19b, door: 0xcbc8c0, garage: false, blank: 1, bare: true, courses: [0.74, 0x96928a] }, 1, 1)],
    [-7648.33, box({
      wall: 0xcbc8c0, trim: 0xcbc8c0, door: 0xcbc8c0, garage: false, blank: 1, doors: [[0.4, 0xa09a8c, 15]], steps: 0x807870,
    }, 1, 1)],
    [-7632.63, side(0xcbc8c0)],
    [-7648.43, side(0xcbc8c0)],
  ],
  '0032222': [
    [-7651.63, box({
      wall: 0xd0cec2, trim: 0xd4d2c8, sash: 0xd8d8d6, door: 0xc6cad0, frame: 0x5e4c48, lights: 0x50463e, hip: true, pitch: 1.8,
      tile: 0x5b5053, at: 3.25, garage: 2.3,
      mid: [3.65, 3.65], balcony: [3.75, 3.9, 0x54363c], belt: [0xc4c0b2, 0.1], plants: [0.9, 1.5], hedges: [[4.75, 5.2, 0.5, 2.2]],
    }, 3.05, 1.95)],
    [-7649.02, box({
      wall: 0xd0cec2, trim: 0xd0cec2, door: 0xd0cec2, garage: false, blank: 1, doors: [[0.4, 0x5a4840, 15]], steps: 0x807870,
    }, 1, 1)],
    [-7628.8, side(0xd0cec2)],
    [-7649.11, side(0xd0cec2)],
  ],
  '0060665': [
    [-7652.67, {
      wall: 0xcfd4d6, trim: 0xb8aaa4, sash: 0xd4d6d8, door: 0xb4aea8, frame: 0xa4968e, lights: 0x26262c, hip: true, pitch: 2.8,
      spread: [0, 1.5],
      tile: 0x888f9b, single: 1, bay: -1, at: 4.3, garage: 2.2, balcony: [4.6, 3, 0xc8c8c4], courses: [0.42, 0xa4aaae, -1], mid: [1.3, 4.5],
      more: [[1.6, 4.9, 0.6, 0.75]], windows: [[0.6, 1.4], [2.35, 2.3]], plants: [0.3, 2, 2.9],
    }],
    [-7653.01, box({
      wall: 0xcfd4d6, trim: 0xb8aaa4, door: 0xcfd4d6, garage: false, blank: 1, cut: [1.2, 2, 3.2], pass: 0x807870, gate: 0x8a8a8c,
      bare: true,
    }, 1, 1)],
    [-7634.25, side(0xcfd4d6)],
    [-7653.24, side(0xcfd4d6)],
  ],
  '0068904': [
    [-7653.77, box({
      wall: 0xa4b2ae, trim: 0xd6dada, sash: 0xd6dada, door: 0xb0b6b8, frame: 0xd4d8d8, lights: 0x24242a, hip: true, pitch: 1.7,
      spread: [1.05, 0], tile: 0x575961,
      at: 2.1, garage: 2.3, mid: [2.05, 2.05], awning: 0xd4d8d8, balcony: [1.9, 4.3, 0xd8dcdc], fill: [[-1.05, 0, 1, 0]],
      joints: [[-1.05, 0.75, 0.44, 0x7e8a88], [4.45, 0.7, 0.44, 0x7e8a88]], cut: [1.05, 2, 3.8], pass: 0x807870, plants: [-0.7, 3.8, 4.6],
    }, 2.5, 2.1)],
    [-7635.01, side(0xa4b2ae)],
    [-7653.85, side(0xa4b2ae)],
  ],
  '0065876': [
    [-7654.16, {
      wall: 0xccbcb2, trim: 0xd8d8d6, sash: 0xd8d8d6, glass: 0x8a9c9a, door: 0xd2d4d6, frame: 0xd8d8d6, hip: true, pitch: 1.7,
      tile: 0x565966, single: -1,
      at: 1.75, garage: 2.3, joints: [[0, 0.65, 0.5, 0x9c8c84], [3.2, 0.7, 0.5, 0x9c8c84]], mid: [1.8, 5.3], cut: [1.05, 2.1, 3.8],
      doors: [[5.6, 0x4a4a4e]],
      windows: [[1.05, 2.1], [2.3, 2]], plants: [-0.1, 3.5, 4.4, 7.1],
    }],
    [-7635.85, side(0xccbcb2)],
    [-7654.31, side(0xccbcb2)],
  ],
  '0063745': [
    [-7655.02, box({
      wall: 0x9da39d, trim: 0xb4b8ae, sash: 0xd6d2c6, door: 0xb6b8ac, frame: 0x8a9088, fascia: 0x5a3e42, hip: true, pitch: 1.9,
      tile: 0x545962, at: 3.6, garage: 2.4,
      mid: [3.75, 3.75], awning: 0xc8cfc8, arches: [[3.75, 3.7, 0.45]], rake: 0x5a3e42,
      joints: [[0, 1.95, 0.58, 0x788078], [5.55, 2, 0.58, 0x788078]],
      panels: [[1.95, 0.1, 0x5a3e42], [5.45, 0.1, 0x5a3e42]], doors: [[6.5, 0x3c4640]], plants: [-0.2],
    }, 2.8, 2.2)],
    [-7636.57, side(0x9da39d)],
    [-7655.32, side(0x9da39d)],
  ],
  '0067526': [
    [-7655.65, box({
      wall: 0xdcdcd8, trim: 0x7c5e52, sash: 0x7c5e52, blind: 0xc8ccd0, door: 0xb8b4ac, frame: 0x6a4e46, lights: 0x2c2a30, hip: true,
      pitch: 2.8, tile: 0x74757d,
      at: 2.55, garage: 2.35, mid: [2.45, 2.45], peak: [2.5, 2.3, 0.6], rake: 0xd8d8d4,
      more: [[5.75, 1.85, 0.5, 1.05], [5.8, 4.5, 0.5, 0.85]],
      joints: [[0.1, 0.7, 0.42, 0xa8a8a4], [4.3, 0.7, 0.42, 0xa8a8a4]], cut: [1.05, 2, 3.8], pass: 0x807870, gate: 0x5a4a44,
      plants: [0.4, 4.2, 5.2],
    }, 2.05, 2.1)],
    [-7637.35, side(0xdcdcd8)],
    [-7655.87, side(0xdcdcd8)],
  ],
  '0060399': [
    [-7657.24, box({
      wall: 0xd2d2ce, trim: 0xd6d6d2, sash: 0xd6d8d8, door: 0xd0cec8, frame: 0xd2d0ca, lights: 0x22222a, hip: true, pitch: 1.5,
      spread: [1.35, 1.65],
      tile: 0x66726e, at: 1.8, garage: 2.3, mid: [1.7, 1.7], arches: [[1.75, 3.4, 0.62]], balcony: [1.65, 3.6, 0xb0a090],
      courses: [1, 0xa8a8a4],
      plants: [-0.9, 4],
    }, 3, 2.1)],
    [-7655.97, box({ wall: 0xd2d2ce, trim: 0xd6d6d2, door: 0xd2d2ce, garage: false, blank: 1, bare: true, courses: [1, 0xa8a8a4] }, 1, 1)],
    [-7657.63, box({ wall: 0xd2d2ce, trim: 0xd6d6d2, door: 0xd2d2ce, garage: false, blank: 1, bare: true, courses: [1, 0xa8a8a4] }, 1, 1)],
    [-7656, box({
      wall: 0xd2d2ce, trim: 0xd2d2ce, door: 0xd2d2ce, garage: false, blank: 1, doors: [[0.43, 0x2c2c32, 15]], steps: 0x807870,
    }, 1, 1)],
    [-7638.06, side(0xd2d2ce)],
    [-7656.11, side(0xd2d2ce)],
  ],
  '0084989': [
    [-7657.1, box({
      wall: 0xb1b9c5, trim: 0xd2d4d8, sash: 0xd2d4d8, door: 0xd0ccc0, frame: 0xb0b8c4, lights: 0x26262e, hip: true, pitch: 2.5,
      tile: 0x484247, at: 3.55, garage: 2.4,
      mid: [3.6, 3.6], cut: [1.05, 2.3, 3.8], pass: 0x807870, hedges: [[0.5, 2.4, 1, 2.7], [5, 6.7, 1, 2.5]],
    }, 2.35, 1.7)],
    [-7640.55, side(0xb1b9c5)],
    [-7657.69, side(0xb1b9c5)],
  ],
  '0087785': [
    [-7657.76, box({
      wall: 0xd6cf9c, trim: 0xd8d8d4, sash: 0xd8dadc, door: 0xc4cad2, frame: 0xd0d4d8, lights: 0x22222a, hip: true, pitch: 2.3,
      spread: [0, 1.85], tile: 0x47464d,
      at: 3.25, garage: 2.45, mid: [3.3, 3.3], balcony: [3.35, 3.1, iron], fill: [[4.65, 6.5, 1.4, 0]],
      joints: [[1, 0.85, 0.45, 0xa08c5c], [4.8, 0.75, 0.45, 0xa08c5c]], plants: [0.9, 5.1],
    }, 2.6, 2.1)],
    [-7658.28, box({
      wall: 0xd6cf9c, trim: 0xd6cf9c, door: 0xd6cf9c, garage: false, blank: 1, cut: [1.1, 2.3, 3], pass: 0x807870, bare: true,
    }, 1, 1)],
    [-7641.16, side(0xd6cf9c)],
    [-7658.47, side(0xd6cf9c)],
  ],
  '0079015': [
    [-7658.66, {
      wall: 0xb8b6ac, trim: 0x8c8896, sash: 0xcdd0d4, door: 0xa8acbc, frame: 0x7c7a8c, hip: true, pitch: 2.2, tile: 0x4b444c, single: -1,
      at: 2.05, garage: 2.4,
      rail: -1, twin: true, iron, mid: [2, 4.7], more: [[4.9, 4.2, 0.5, 0.65]], cut: [1.05, 2.1, 3.8], pass: 0x807870,
      windows: [[1.2, 2.1], [1.2, 2.1]], plants: [0.3],
    }],
    [-7641.96, side(0xb8b6ac)],
    [-7659.3, side(0xb8b6ac)],
  ],
  '0085785': [
    [-7660.13, box({
      wall: 0xd4c296, trim: 0xd8d8d4, sash: 0xd6d8da, door: 0xc4ccd6, frame: 0xd4d6d8, fascia: 0x5e3a3c, hip: true, pitch: 2.4,
      spread: [2.3, 0.45], tile: 0x66595d,
      at: 1.45, garage: 2.3, mid: [1.5, 1.5], balcony: [1.5, 3, white], joints: [[2.85, 0.5, 0.45, 0xa08a60]],
      doors: [[4.75, 0x8c8078]], fences: [[4.05, 5.4, 0xd4c296, 0, 2.95]], plants: [3.2],
    }, 2.25, 2.2)],
    [-7659.93, box({
      wall: 0xd4c296, trim: 0xb8a478, sash: 0xd6d8da, door: 0xd4c296, garage: false, bare: true, mid: [1.05, 1.05],
      joints: [[0, 0.5, 0.45, 0xa08a60], [1.6, 0.45, 0.45, 0xa08a60]],
    }, 0.55, 1.25)],
    [-7642.68, side(0xd4c296)],
    [-7656.7, side(0xd4c296)],
  ],
  '0088024': [
    [-7660.9, box({
      wall: 0xd8dad6, trim: 0xd8d8d4, sash: 0xd8d8d4, door: 0xc8c2b6, frame: 0xbcb4a6, lights: 0x24242a, hip: true, pitch: 2.1,
      spread: [1.15, 1.5],
      tile: 0x444954, at: 1.55, garage: 2.2, mid: [1.7, 1.7], awning: 0xd6d8d6, balcony: [1.6, 3.6, 0xd6d8d6],
    }, 2.35, 2.1)],
    [-7659.36, box({ wall: 0xd8dad6, trim: 0xd8d8d4, door: 0xd8dad6, garage: false, blank: 1, bare: true, joints: [[0.5, 1.4, 0.52, 0xa4a6a4]] }, 1, 1)],
    [-7661.28, box({ wall: 0xd8dad6, trim: 0xd8d8d4, door: 0xd8dad6, garage: false, blank: 1, bare: true, joints: [[0.6, 1.4, 0.52, 0xa4a6a4]] }, 1, 1)],
    [-7657.46, box({
      wall: 0xd8dad6, trim: 0xd8dad6, door: 0xd8dad6, garage: false, blank: 1, doors: [[0.48, 0x5a2e2c, 15]], steps: 0x807870,
    }, 1, 1)],
    [-7643.53, side(0xd8dad6)],
    [-7657.56, side(0xd8dad6)],
  ],
  '0063403': [
    [-7661.01, box({
      wall: 0x928f8d, trim: 0x4a403e, sash: 0x34343a, glass: 0x8c9a98, door: 0x4a3c3c, frame: 0x564a48, fascia: 0x8a8684, hip: true,
      pitch: 2.5, drop: 3, bare: true,
      tile: 0x42434b, at: 3.4, garage: 2.7, mid: [3.45, 3.45], balcony: [3.5, 4.3, iron], arches: [[3.45, 3.1, 0.5]], rake: 0x928f8d,
      joints: [[0, 0.8, 0.6, 0x6a6866], [5.85, 0.8, 0.6, 0x6a6866]], attic: [0.1, 7.4, 3.8, 14, 2.9], plants: [5.9],
    }, 2.65, 2.05)],
    [-7643.18, low(0x928f8d, 3.9, 3)],
    [-7661.71, low(0x928f8d, 4.2, 3)],
    [-7658.51, low(0x928f8d, -0.5, 3)],
    [-7658.34, { ...low(0x928f8d, 2, 3), doors: [[0.6, 0x3a2e30, 15]], steps: 0x807870 }],
  ],
  // 96 Sylvan Drive at the Ocean Avenue corner, from 256233969524952,
  // 840123231601897, 1195817184866465 and 449298711496990: low rooms with a
  // red tiled roof on Sylvan, and three storeys over the garage on Ocean.
  '0024098': [
    [-7662.25, box({
      wall: 0x7d857c, trim: 0xd6d8d6, sash: 0xd8dadb, door: 0x7d857c, garage: false, storey: 2.7, fascia: 0x8a3c34, hip: true, pitch: 1.4,
      drop: 3.6, bare: true,
      tile: 0x874a3e, mid: [2.3, 2.3], attic: [0.1, 10.2, 7.8, 12, 3.55], third: [[1.6, 1.1], [1.6, 1.1], [1.2, 1]],
      panels: [[4.3, 2.1, 0x4c534e, -1]], hedges: [[-0.2, 1.6, 0.9, 1.9], [1.6, 4.2, 1.1, 0.9], [4.4, 5.6, 0.9, 1.7]],
    }, 2.8, 2.15)],
    [-7660.49, box({
      wall: 0x7d857c, trim: 0xd6d8d6, door: 0x7d857c, garage: false, blank: 1, fascia: 0x8a3c34, hip: true, pitch: 1.2, flush: -1, turn: 0,
      drop: 3.6, bare: true,
      tile: 0x874a3e, doors: [[1.1, 0x3c443e, 6]], steps: 0x7a4a40, plants: [3.4],
    }, 1, 1)],
    [-7660.92, box({
      wall: 0x7d857c, trim: 0xd6d8d6, sash: 0xd8dadb, door: 0x7d857c, garage: false, storey: 2.7, fascia: 0x8a3c34, hip: true, pitch: 1.2,
      flush: 1, turn: 0, drop: 3.6,
      bare: true, tile: 0x874a3e, mid: [3.6, 3.6], hedges: [[0.2, 5, 1, 0.9]], plants: [1.5],
    }, 1.4, 2)],
    [-7662.98, low(0x7d857c, 3.2, 3.6)],
    [-7642.37, low(0x7d857c, 7.8, 3.6)],
    [-7655.59, box({
      wall: 0x7d857c, trim: 0xd6d8d6, sash: 0xd8dadb, door: 0xd4d6d6, frame: 0xd6d8d6, lights: 0x7a8082, fascia: 0x8a3c34, garage: 4,
      double: true, at: 7.8, storey: 5.6,
      blank: 1, balcony: [7.8, 4.3, white],
      more: [[1.3, 1.9, 1.45, 1.25], [4.1, 1.8, 1, 1.15], [7.9, 2.1, 1.5, 1.2], [1.3, 5, 1.5, 1.25], [4, 4.7, 0.75, 0.9], [6.9, 5.4, 1, 1.9]],
      hedges: [[0.2, 5.4, 1, 0.9]], plants: [1, 4.3],
    }, 1, 1)],
  ],
  // Meadowbrook Drive, west side, south to north, from the panoramas of
  // October 16, 2025, 4344696622432170 to 827947442956986, levelled with their
  // own rotation. The kerb number 35 and the plate 79 fix the count. Each has
  // its garage on the south half and a dark entry under the north bay.
  '0105082': [
    [-7608.83, box({
      wall: 0x6c6258, trim: 0xc8c4bc, sash: 0xd2d2d0, door: 0x8a8076, frame: 0x867c72, fascia: 0x8a7e72, hip: true, pitch: 2,
      tile: 0x645f56, at: 1.93, garage: 2.25,
      mid: [1.88, 1.88], more: [[0.9, 2.2, 0.42, 1.7], [2.87, 2.2, 0.42, 1.7]], plants: [0.1],
    }, 1.25, 1.7)],
    [-7607.61, tunnel(0x6c6258, 0x867c72, 0x1e1c1e, 1.4, 1.85, {
      sash: 0xd2d2d0, fascia: 0x8a7e72, hip: true, pitch: 2, flush: -1, turn: 0, spread: [0.9, 0], tile: 0x645f56, arched: true,
      arches: [[2.05, 1.5, 0.6]], joints: [[0.05, 0.6, 0.5, 0x544c44], [3.35, 0.6, 0.5, 0x544c44]], plants: [0.4, 3.4],
    })],
    [-7607.16, side(0x6c6258)],
    [-7623.53, side(0x6c6258)],
  ],
  '0103269': [
    [-7607.86, box({
      wall: 0xb0aaa4, lower: 0xc2c2be, trim: 0xd0d0ce, sash: 0xd4d4d4, door: 0xd0d0ce, frame: 0xc8c8c6, hip: true, pitch: 1.5,
      tile: 0x55555c, at: 1.9, garage: 2.25,
      mid: [1.92, 1.92], belt: [0xc8c8c4, 0.1], hedges: [[-0.2, 0.9, 2.6, 0.6]],
    }, 2.6, 1.45)],
    [-7606.89, tunnel(0xb8b2ac, 0xc8c8c4, 0x1e1c1e, 1.25, 1.6, {
      lower: 0xc2c2be, sash: 0xd4d4d4, hip: true, pitch: 1.5, flush: -1, turn: 0, spread: [0.9, 0], tile: 0x55555c, peak: [1.95, 1.6, 0.6],
      rake: 0xc8c8c4,
      belt: [0xd0d0cc, 0.14], plants: [0.3, 3.3],
    })],
    [-7606.41, side(0xb6b0aa)],
    [-7622.7, side(0xb6b0aa)],
  ],
  '0107389': [
    [-7607.1, box({
      wall: 0xc2b09a, upper: 0xc9b69f, trim: 0xd0c8b8, sash: 0xd6d4ce, door: 0xbcb4a8, frame: 0xccc2b2, awning: 0xcfc8ba, at: 2.25,
      garage: 2.3, mid: [2.1, 2.1],
      drum: [3.6, -0.75, 0.8, true], plants: [0.4, 1],
    }, 2.15, 2)],
    [-7605.99, tunnel(0xc9b69f, 0xd0c8b8, 0x1e1c1e, 1.35, 1.65, {
      sash: 0xd6d4ce, awning: 0xcfc8ba, parapet: 0.45, belt: [0xc2b09a, 0.1], plants: [0.1, 3],
    })],
    [-7606.12, side(0xc9b69f)],
    [-7621.95, side(0xc9b69f)],
  ],
  '0099274': [
    [-7606.26, box({
      wall: 0x6e6664, trim: 0xd2d2d4, sash: 0xd6d6d8, door: 0x8e96a6, frame: 0x5e5654, lights: 0x24242a, fascia: 0x7a706c, hip: true,
      flush: 0, pitch: 1.6, tile: 0x5a544e,
      at: 1.95, garage: 2.2, mid: [1.92, 1.92], belt: [0xd0d2d6, 0.24], plants: [0.2],
    }, 2.15, 1.55)],
    [-7605.34, box({
      wall: 0x746c6a, trim: 0x8a807c, sash: 0xd6d6d8, door: 0x746c6a, garage: false, gable: 1, rise: 1.5, rake: 0x8a807c, tile: 0x5a544e,
      belt: [0xd0d2d6, 0.24],
      mid: [2.1, 2.1], more: [[0.85, 5.2, 1.4, 1.35]], doors: [[2.6, 0x2a2626]], plants: [0.5, 1.6],
    }, 1.6, 1.65)],
    [-7604.81, side(0x726a68)],
    [-7621.21, side(0x726a68)],
  ],
  '0102169': [
    [-7604.81, {
      wall: 0x6e6d73, trim: 0xa8aab0, sash: 0xd2d4d6, door: 0xcfd4da, frame: 0xc0c4ca, lights: 0x24242c, hip: true, pitch: 2,
      tile: 0x696968, single: -1, bay: 1,
      at: 1.9, garage: 2.25, balcony: [1.85, 3.1, iron], arches: [[1.9, 2.3, 0.55]], gate: 0x1e1c1e, mid: [1.9, 5.65],
      windows: [[2.2, 1.95], [1.25, 1.55]],
    }],
    [-7603.94, side(0x6e6d73)],
    [-7620.4, side(0x6e6d73)],
  ],
  '0045090': [
    [-7604.54, box({
      wall: 0x836558, trim: 0x94705f, sash: 0xd4d4d2, door: 0xaab2bc, frame: 0xd0d2d4, gable: 1, rise: 1.3, rake: 0xa66b54, tile: 0xa66b54,
      at: 2.45, garage: 2.3,
      mid: [2.5, 2.5], stacks: [[0.5, 1.1, -0.6, 2.4, 1.8, 0.8]],
    }, 2.3, 1.6)],
    [-7603.47, tunnel(0x876e62, 0x876e62, 0x1e1a1a, 1.35, 1.6, {
      sash: 0xd4d4d2, hip: true, flush: 0, pitch: 1.6, tile: 0xa66b54, arched: true, more: [[0.75, 4.8, 0.5, 1]],
    })],
    [-7603.05, side(0x836558)],
    [-7618.96, side(0x836558)],
    [-7625.12, side(0x836558)],
  ],
  '0110254': [
    [-7603.58, {
      wall: 0x6f6862, trim: 0x9a948e, sash: 0xd4d6d8, door: 0xd0d4d8, frame: 0xc4c6c8, lights: 0x2a2c32, hip: true, pitch: 1.4,
      tile: 0x4c4c52, single: -1, bay: 1,
      at: 1.95, garage: 2.05, balcony: [1.75, 3.4, iron], gate: 0x1e1c1e, mid: [1.9, 5.3], windows: [[1.4, 2], [1.25, 1.8]], plants: [6.5],
    }],
    [-7602.55, side(0x6f6862)],
    [-7618.77, side(0x6f6862)],
  ],
  '0098515': [
    [-7602.87, {
      wall: 0x6586a0, trim: 0xd2d6da, sash: 0xd6dade, door: 0x8a9eb0, frame: 0xc8d0d8, hip: true, pitch: 1.8, tile: 0x7e5f58, single: -1,
      bay: 1, at: 1.95, garage: 2.15,
      balcony: [1.8, 3.4, iron], arches: [[5.6, 1.9, 0.55]], gate: 0x1e1c1e, quoins: 0xd2d6da, mid: [1.9, 5.6],
      windows: [[2.55, 2.25], [1.5, 1.75]],
      hedges: [[6.9, 7.3, 1, 1.2], [6.9, 7.3, 2.2, 1.1]], plants: [3.2],
    }],
    [-7601.65, side(0x6586a0)],
    [-7617.98, side(0x6586a0)],
  ],
  '0068339': [
    [-7601.83, {
      wall: 0x70655c, trim: 0xc8c6c2, sash: 0xd6d8da, door: 0xd2d6da, frame: 0xc4c8cc, lights: 0x3a4048, fascia: 0x9a9088, hip: true,
      pitch: 1.9, tile: 0x766a5e,
      single: -1, bay: 1, shelf: 1, at: 1.85, garage: 2.3, shutters: 0xd2d6da, balcony: [1.8, 3.5, iron], gate: 0x1e1c1e, mid: [1.88, 5.45],
      windows: [[1.25, 2], [1.2, 1.5]], hedges: [[6.5, 7.3, 0.6, 2.2]], plants: [0.1],
    }],
    [-7600.98, side(0x70655c)],
    [-7620.8, side(0x70655c)],
  ],
  '0099840': [
    [-7601.62, {
      wall: 0x8a857a, trim: 0xd0d2d2, sash: 0xd4d8da, door: 0xced6dc, frame: 0xc8ced2, fascia: 0x9a8c80, hip: true, pitch: 2.1,
      tile: 0xa0664f, single: -1, bay: 1,
      at: 1.75, garage: 2.1, balcony: [1.75, 2.2, iron], gate: 0x2a2420, arched: true, mid: [1.75, 5.4], windows: [[2, 2.05], [1.4, 1.65]],
      hedges: [[2.9, 4.3, 0.8, 2], [7, 7.5, 0.6, 2.9]],
    }],
    [-7600.06, side(0x8a857a)],
    [-7616.55, side(0x8a857a)],
  ],
  '0100434': [
    [-7601.11, {
      wall: 0xcfc8c2, trim: 0xb4b2ae, sash: 0xa8acb0, door: 0x6c727c, frame: 0x8a8c90, lights: 0x24262c, hip: true, pitch: 2,
      tile: 0x6b6464, single: -1, bay: 1,
      at: 2.1, garage: 2.2, balcony: [2.1, 2.3, iron], peak: [5.7, 2.2, 0.65], rake: 0xb4b2ae, gate: 0x1e1c1e, arched: true,
      mid: [2.1, 5.7],
      windows: [[1.6, 2.1], [1.75, 2]], plants: [3.9, 6.9],
    }],
    [-7599.39, side(0xcfc8c2)],
    [-7615.76, side(0xcfc8c2)],
  ],
  '0104185': [
    [-7600.05, {
      wall: 0x8c8886, trim: 0xc8c8c8, sash: 0xd2d4d6, door: 0xa4acb8, frame: 0xcdd0d4, tile: 0x6a6c70, gable: 0, gables: 1, rise: 1.25,
      rake: 0xc8c8c8, single: -1, bay: 1,
      at: 2.25, garage: 2.15, awning: 0xc0c4c4, shade: -1, shutters: 0xb4b8be, plain: -1, gate: 0x1a1a1c, arched: true,
      stacks: [[0.45, 0.95, -1, 2.4, 2.3]],
      mid: [2.25, 5.55], windows: [[1.9, 1.95], [1.2, 1.5]], plants: [0.2],
    }],
    [-7598.61, side(0x8c8886)],
    [-7614.96, side(0x8c8886)],
  ],
  '0094882': [
    [-7598.79, {
      wall: 0x6e849e, trim: 0xb8c4d0, sash: 0xd2d6da, door: 0x5e7088, frame: 0x6a7c92, hip: true, pitch: 1.8, tile: 0x6c6559, single: -1,
      bay: 1, at: 1.9, garage: 2.3,
      shutters: 0x9c6358, balcony: [1.9, 2.5, 0xa8b4c0], gate: 0x2c2e34, arched: true, mid: [1.95, 5.95],
      windows: [[2.3, 2.05], [1.3, 1.55]],
      hedges: [[-0.4, 0.5, 2, 1.1], [-0.4, 0.5, 3, 1.1], [-0.4, 0.5, 1.1, 1.1]], plants: [0.2, 3.7],
    }],
    [-7597.76, side(0x6e849e)],
    [-7614.19, side(0x6e849e)],
  ],
  '0106367': [
    [-7598.46, box({
      wall: 0x524a44, trim: 0xd0d0d0, sash: 0xd4d6d8, door: 0x8a98aa, frame: 0xccd0d4, hip: true, pitch: 1.8, tile: 0x66645c, at: 1.9,
      garage: 2.3, mid: [1.85, 1.85],
      peak: [1.9, 2.6, 0.5], hedges: [[-0.5, 0.4, 2, 0.95], [-0.5, 0.4, 2.9, 0.95]], plants: [3.5],
    }, 2.3, 2)],
    [-7597.39, tunnel(0x544c48, 0xd0d0d0, 0x1c1a1c, 1.25, 1.6, {
      sash: 0xd4d6d8, hip: true, pitch: 1.8, flush: -1, turn: 0, spread: [0.9, 0], tile: 0x66645c, shutters: 0xd0d4da,
      hedges: [[-0.3, 2.9, 3.2, 0.95], [3.5, 4.3, 2.6, 0.9]],
      plants: [0.4, 3.4],
    })],
    [-7596.97, side(0x524a44)],
    [-7613.36, side(0x524a44)],
  ],
  '0063488': [
    [-7596.42, box({
      wall: 0x7c6450, trim: 0xd0ccc4, sash: 0xd4d4d2, door: 0x8e96a0, frame: 0xd0d0cc, hip: true, pitch: 1.7, spread: [3.8, 0],
      tile: 0x61554e, bay: 1, at: -1.9, garage: 2.2,
      mid: [1.95, 1.95], more: [[-1.95, 2.55, 2.1, 2]], fill: [[-3.75, 0, 1.5, 0]], arches: [[1.9, 1.5, 0.5]], doors: [[2.1, 0x2c2c30]],
      plants: [-0.2, 0.9],
    }, 1.25, 2)],
    [-7595.99, side(0x7c6450)],
    [-7615.55, side(0x7c6450)],
  ],
  '0061124': [
    [-7597.03, box({
      wall: 0xd6a244, trim: 0xd6d4cc, sash: 0xd6d6d2, door: 0xa09a90, frame: 0xd4d4d0, hip: true, pitch: 1.6, tile: 0x695b4d, at: 1.9,
      garage: 2.4, mid: [1.95, 1.95],
      balcony: [1.95, 3.3, iron], arches: [[1.9, 3.3, 0.5]], plants: [0.1],
    }, 2.7, 2.15)],
    [-7595.59, tunnel(0xd6a244, 0xd6d4cc, 0x3a2420, 1.2, 1.7, {
      sash: 0xd6d6d2, hip: true, pitch: 1.6, flush: -1, turn: 0, spread: [0.9, 0], tile: 0x695b4d, courses: [0.4, 0xb4872e],
      plants: [0.7, 3.4],
    })],
    [-7595.17, side(0xd6a244)],
    [-7614.89, side(0xd6a244)],
  ],
  '0061978': [
    [-7595.26, {
      wall: 0x7e6450, trim: 0x8a705c, sash: 0xd4d4d0, door: 0xccd0d4, frame: 0xb8b4ae, lights: 0x50565e, single: -1, bay: 1, at: 1.35,
      garage: 2, parapet: 0.45,
      balcony: [1.15, 3.2, iron], drum: [3.3, -0.85, 0.48, true], gate: 0x1e1c1e, fill: [[-0.85, 0, 1.2, 0]], mid: [1.3, 4.9],
      windows: [[1.9, 1.95], [1.65, 1.2]],
      plants: [-0.3, 6],
    }],
    [-7594.37, side(0x7e6450)],
    [-7614.01, side(0x7e6450)],
  ],
  '0068516': [
    [-7595.36, box({
      wall: 0xa37c69, trim: 0xd4d0ca, sash: 0xd6d6d4, door: 0xd2d4d4, frame: 0xc8c4bc, lights: 0x24242a, hip: true, pitch: 1.7,
      tile: 0xa66b56, at: 1.8, garage: 2.4,
      mid: [1.8, 1.8], belt: [0xd0ccc4, 0.15], arches: [[1.95, 2.4, 0.45]],
    }, 2.2, 1.65)],
    [-7594.06, tunnel(0xa48676, 0xd4d0ca, 0x1e1a1a, 1.3, 1.85, {
      sash: 0xd6d6d4, hip: true, pitch: 1.7, flush: -1, turn: 0, spread: [0.9, 0], tile: 0xa66b56, arched: true, belt: [0xd0ccc4, 0.17],
      plants: [0.2, 0.9, 3.3],
    })],
    [-7593.63, side(0xa37c69)],
    [-7613.21, side(0xa37c69)],
  ],
  '0056864': [
    [-7593.73, {
      wall: 0xa09689, trim: 0x6a5e58, sash: 0x6a5e58, door: 0xc2c4bc, frame: 0xa8a49a, lights: 0x26262a, hip: -1, flush: 0, pitch: 2.3,
      tile: 0x666c68, gable: 1, rise: 1.7,
      rake: 0x4e4240, single: -1, bay: 1, at: 1.75, garage: 1.95, balcony: [1.75, 2.3, 0x7a6e66], gate: 0x1e1c1e, arched: true,
      mid: [1.8, 5.75],
      windows: [[2.1, 1.85], [1.35, 1.65]], plants: [0.2, 3.4, 7],
    }],
    [-7593.01, side(0xa09689)],
    [-7612.71, side(0xa09689)],
  ],
  '0055483': [
    [-7593.58, {
      wall: 0xdcdad0, trim: 0xc8c4ba, sash: 0x5c5452, glass: 0x6c6464, door: 0xbcb8b0, frame: 0xc0b6a8, hip: 1, pitch: 1.5, tile: 0x72756e,
      gable: -1, rise: 1.3,
      rake: 0xa09a94, single: -1, bay: 1, at: 2.55, garage: 2.45, balcony: [2.5, 2.9, 0xc0b4a0, true], shutters: 0xb0a69c, plain: -1,
      gate: 0x1e1c1e, arched: true,
      stacks: [[0.5, 1, -0.8, 2.4, 2]], more: [[7.3, 4.9, 0.5, 0.85]], mid: [2.6, 6], windows: [[2.15, 2.1], [1.3, 1.6]],
    }],
    [-7611.89, side(0xdcdad0)],
    [-7591.98, side(0xdcdad0)],
  ],
  '0058459': [
    [-7592.94, box({
      wall: 0x696465, trim: 0xd0d0cc, sash: 0xd4d6d6, door: 0x8e98a6, frame: 0xd0d4d6, hip: true, pitch: 1.9, tile: 0x6c6c64, at: 1.85,
      garage: 2.35, mid: [1.85, 1.85],
      hedges: [[-0.5, 0.4, 2, 1], [-0.5, 0.4, 2.9, 1]],
    }, 2.1, 1.95)],
    [-7591.78, tunnel(0x6b6668, 0xd0d0cc, 0x1a1a1c, 1.4, 1.7, {
      sash: 0xd4d6d6, hip: true, pitch: 1.9, flush: -1, turn: 0, spread: [0.9, 0], tile: 0x6c6c64, arched: true, belt: [0xd0d0cc, 0.15],
      hedges: [[-0.9, 2.2, 3.2, 1]], plants: [0.3, 3.5],
    })],
    [-7591.28, side(0x696465)],
    [-7611.16, side(0x696465)],
  ],
  '0058062': [
    [-7591.43, {
      wall: 0x7c7071, trim: 0x8a7e7c, sash: 0xd0d0d0, door: 0x8e98a4, frame: 0xccd0d2, hip: true, pitch: 2, tile: 0x6a564c, single: -1,
      bay: 1, at: 2.1, garage: 1.95,
      arches: [[1.95, 1.8, 0.45]], belt: [0xc8c4c2, 0.15], gate: 0x1a1a1c, arched: true, mid: [2.05, 5.4],
      windows: [[2.2, 1.9], [1.35, 1.7]],
      hedges: [[1.3, 3.7, 3.2, 0.95], [4.6, 7.2, 3.2, 1.1]], plants: [3.3],
    }],
    [-7610.37, side(0x7c7071)],
    [-7590.53, side(0x7c7071)],
  ],
  // 3700 Ocean Avenue at Meadowbrook Drive, from 875178927918086,
  // 1066296834863638, 1678887886013627, 4344696622432170 and 814468901275993:
  // white gables under a green roof, behind cypresses on both streets.
  '0048915': [
    [-7608.68, box({
      wall: 0xd2d6d6, trim: 0xa8b2b8, sash: 0xd6dade, door: 0xa0acbc, frame: 0xa8b2b8, gable: 1, rise: 1.5, tile: 0x4c5a4c, at: 2.05,
      garage: 2.3, mid: [2.15, 2.15],
      rail: 1, iron, hedges: [[3.7, 4.6, 0.6, 2.9], [-3.4, -0.3, 2.4, 3.2]],
    }, 1.4, 1.9)],
    [-7610.27, box({ wall: 0xd2d6d6, trim: 0xa8b2b8, door: 0xd2d6d6, garage: false, blank: 1, hip: true, pitch: 1.4, flush: 1, turn: 0, tile: 0x4c5a4c }, 1, 1)],
    [-7617.01, box({
      wall: 0xd2d6d4, trim: 0xa8b2b8, door: 0xd2d6d4, garage: false, blank: 1, hip: true, pitch: 1.5, flush: -1, turn: 0, tile: 0x4c5a4c,
      stacks: [[5.1, 1.05, 0.5, -2.6, 2.1]],
      hedges: [[-0.6, 4, 2.4, 3.6], [4, 7.4, 2.8, 3]],
    }, 1, 1)],
    [-7625.33, box({
      wall: 0xd2d6d4, trim: 0xa8b2b8, sash: 0xd2d6d8, door: 0xd2d6d4, garage: false, blank: 1, gable: 1, rise: 1.9, tile: 0x4c5a4c,
      more: [[5.3, 1.85, 0.95, 1.2], [6.75, 1.85, 1.15, 1.2]], hedges: [[0.5, 3.4, 2.2, 3.3], [3.4, 8, 2.4, 2.3]],
    }, 1, 1)],
    [-7623.99, box({
      wall: 0xd2d6d4, trim: 0xa8b2b8, sash: 0xd2d6d8, door: 0xd2d6d4, garage: false, blank: 1, hip: true, pitch: 1.4, tile: 0x4c5a4c,
      more: [[9.5, 1.95, 1.7, 1.3], [7.7, 1.95, 0.7, 1.2]],
    }, 1, 1)],
    [-7608.66, side(0xd2d6d4)],
  ],
  // The Sloat Boulevard corners, from the panoramas of October 2025. 1255 at
  // Sylvan Drive: 3162070347309005, 800627019392404, 694704980336894 and
  // 1264267342138603. Two storeys over the garage, one storey round the corner.
  '0030921': [
    [-7619.36, box({
      wall: 0x444a56, trim: 0x8890a0, sash: 0xb4bcc4, door: 0x444a56, garage: false, blank: 1, fascia: 0x6c7484, belt: [0x8890a0, 0.13],
      more: [[1.1, 1.9, 1.65, 1.35], [5, 1.5, 0.55, 0.9], [3.5, 4.45, 1, 1.3]], plants: [1, 2.4, 4.6],
    }, 1, 1)],
    [-7625.42, box({
      wall: 0x444a56, trim: 0x8890a0, sash: 0xb4bcc4, door: 0x6a7890, frame: 0x30343e, fascia: 0x6c7484, belt: [0x8890a0, 0.13],
      double: true, garage: 4.3, at: 2.55,
      hip: true, pitch: 1, tile: 0x62666c, mid: [2.45, 2.45],
    }, 1.5, 1.3)],
    [-7631.62, box({
      wall: 0x454f5c, trim: 0x8890a0, sash: 0xb4bcc4, door: 0x454f5c, garage: false, storey: 2.75, fascia: 0x6c7484, hip: true, pitch: 1.4,
      flush: 1, turn: 0, spread: [1.1, 0],
      tile: 0x62666c, drop: 1, bare: true, belt: [0x8890a0, 0.12], panels: [[0, 2.85, 0x2a303a], [2.85, 0.85, 0x7c8498]],
      joints: [[2.85, 0.85, 0.42, 0x4a5262]], doors: [[1.9, 0x3a3634, 5]], mid: [4.5, 4.5], stacks: [[6.7, 1.3, 0.5, -1.2, 2.5, 1]],
      attic: [-5, -0.15, 1, 6.8, 0.93], plants: [4.2, 5.4, 7.6],
    }, 1, 1.95)],
    [-7639.4, box({
      wall: 0x454f5c, trim: 0x8890a0, sash: 0xb4bcc4, door: 0x454f5c, garage: false, storey: 2.75, fascia: 0x6c7484, hip: true, pitch: 1.4,
      flush: -1, turn: 0, tile: 0x62666c,
      drop: 1, bare: true, belt: [0x8890a0, 0.12], panels: [[2.5, 0.58, 0x7c8498, -1]], mid: [1.35, 1.35],
    }, 1.4, 1.95)],
    [-7642.48, box({
      wall: 0x4a5868, trim: 0x8890a0, sash: 0xd0d6dc, door: 0x4a5868, garage: false, storey: 2.75, fascia: 0x6c7484, hip: true, pitch: 1.4,
      tile: 0x62666c, drop: 1,
      bare: true, belt: [0x8890a0, 0.12], panels: [[5.3, 0.65, 0x8a92a8, -1], [7.75, 0.65, 0x8a92a8, -1]],
      joints: [[5.3, 0.65, 0.42, 0x4a5262], [7.75, 0.65, 0.42, 0x4a5262]],
      mid: [3, 3], more: [[6.9, 2.3, 1.05, 1.8]], plants: [2.2, 6.3, 7], hedges: [[6.2, 8.2, 1, 1.5]],
    }, 2.5, 2.05)],
    [-7636.41, low(0x454f5c, 3, 1)],
    [-7636.19, low(0x454f5c, 5, 1)],
    [-7644.3, { ...low(0x454f5c, 9, 1), cut: [9, 1, 3.9], slope: 1.3, turn: 1.7, tile: 0x62666c, trim: 0x6c7484 }],
    [-7632.47, side(0x454f5c)],
    [-7624.47, side(0x454f5c)],
  ],
  // 1235 at Meadowbrook Drive: 793708896744578, 2069757943765742,
  // 1162393689147653 and 1869457913645729.
  '0037331': [
    [-7601.93, box({
      wall: 0x76a292, trim: 0xd0d6d2, sash: 0xd2d8d8, door: 0x86aaa0, frame: 0xc4d0ca, belt: [0xd0d6d2, 0.12], double: true, garage: 4.5,
      at: 2.85, bay: 1, gable: 1, rise: 1.35,
      tile: 0x7c7470, mid: [4.55, 4.55], more: [[2.1, 1.8, 0.6, 0.85]],
    }, 1.45, 1.4)],
    [-7590.14, box({
      wall: 0x76a292, trim: 0xd0d6d2, sash: 0xd2d8d8, door: 0x76a292, garage: false, storey: 2.75, hip: true, pitch: 1.3, flush: 1,
      turn: 0, tile: 0x7c7470, drop: 1.25, bare: true,
      belt: [0xd0d6d2, 0.12], peak: [4.4, 9, 1.75], mid: [1.65, 1.65], more: [[7.3, 2.6, 1.4, 2.1]],
      stacks: [[4.3, 1.6, 0.45, -1.6, 2.9, 1.05]],
      panels: [[9, 2.85, 0x4c645e]], doors: [[11.1, 0x3c4844, 5]], steps: 0x7a4a44, attic: [12, 19, 0.9, 7.4, 1.18],
      hedges: [[9.2, 10.4, 0.8, 2.5]], plants: [0.6, 1.8, 3, 5.6, 6.8, 8.2],
    }, 1.4, 2.1)],
    [-7590.68, box({
      wall: 0x76a292, trim: 0xd0d6d2, sash: 0xd2d8d8, door: 0x76a292, garage: false, storey: 2.75, hip: true, pitch: 1.3, flush: -1,
      turn: 0, tile: 0x7c7470, drop: 1.25, bare: true,
      belt: [0xd0d6d2, 0.12], peak: [2.15, 4.5, 1.15], mid: [6.35, 6.35], more: [[2.2, 2.6, 1.7, 2.1]], plants: [1.5, 2.6, 4.3, 5.2],
      hedges: [[7.3, 8.6, 1.3, 1.9]],
    }, 2.75, 2)],
    [-7609.91, low(0x76a292, 12, 1.25)],
  ],
  // Block 060750331002007, between Meadowbrook and Forest View drives. The
  // west side of Forest View is in forestWest. Meadowbrook Drive, east side,
  // north to south, from the panoramas of October 16, 2025, 1972064026697960
  // to 4344696622432170, levelled with their own rotation. Twenty-two houses,
  // 8 to 92, stand between the corner houses on Sloat and Ocean.
  '0070731': [
    [-7567.32, box({
      wall: 0xd2d6da, trim: 0x4a4648, sash: 0xd0d4d6, door: 0x46362e, frame: 0x6a5f58, lights: 0x1e1a1a, fascia: 0x3e3a3a, hip: true,
      pitch: 2.4, tile: 0x5f5b54,
      at: 2.95, garage: 2.3, mid: [2.95, 2.95], peak: [2.7, 4.5, 0.75], rake: 0xd2d6da, balcony: [2.95, 3.3, iron],
      hedges: [[-0.5, 0.5, 1.2, 3.7], [4.1, 5.2, 1.4, 3.8]],
    }, 2.95, 2.15)],
    [-7567.88, box({
      wall: 0xcdd2d8, trim: 0xd4d6d8, door: 0xcdd2d8, garage: false, blank: 1, bare: true, courses: [0.42, 0xa4aab2],
      cut: [1.45, 1.5, 3.8], pass: 0x807870, gate: 0xc4c8cc,
    }, 1, 1)],
    [-7549.17, side(0xd2d6da)],
    [-7567.33, side(0xd2d6da)],
  ],
  '0067712': [
    [-7568.74, {
      wall: 0x4b4b57, trim: 0xb8bcc0, sash: 0xd0d6da, door: 0xaab0bc, frame: 0x9aa0aa, lights: 0x24242c, fascia: 0xa8acb0, hip: true,
      pitch: 1.7, spread: [1.3, 0],
      tile: 0x595c62, single: -1, at: 2.3, garage: 2.2, balcony: [1.85, 4, iron], fill: [[-1.4, 0, 1.2, 0]], mid: [0.55, 3.2],
      windows: [[1.05, 2.1], [1.05, 2.1]],
    }],
    [-7565.32, box({ wall: 0x4b4b57, trim: 0x4b4b57, door: 0x4b4b57, garage: false, blank: 1, doors: [[0.36, 0x3a3236, 15]], steps: 0x5a5658 }, 1, 1)],
    [-7549.85, side(0x4b4b57)],
    [-7565.4, side(0x4b4b57)],
  ],
  '0062194': [
    [-7569.89, {
      wall: 0x73a68a, trim: 0xcfd6d6, sash: 0xd4d8d8, door: 0x86a698, frame: 0x8fb0a4, lights: 0x4a6660, hip: true, flush: 0, pitch: 1.7,
      tile: 0x767a7c, single: -1,
      at: 2.95, garage: 2.1, rail: 0, iron: white, shutters: 0x5f9478, panels: [[0.3, 5, 0xaeb8b8, -1]],
      stacks: [[0.75, 0.85, -1, 2.4, 2.3]], mid: [1.75, 4.2],
      windows: [[1.2, 2.2], [1.2, 2.2]], plants: [4.8, 5.4],
    }],
    [-7566.15, box({ wall: 0x73a68a, trim: 0x73a68a, door: 0x73a68a, garage: false, blank: 1, doors: [[0.5, 0x3e5a4e, 15]], steps: 0x6a7a74 }, 1, 1)],
    [-7550.69, side(0x73a68a)],
    [-7566.26, side(0x73a68a)],
  ],
  '0067208': [
    [-7569.76, box({
      wall: 0x5a6d78, trim: 0x5f717b, sash: 0x22242a, glass: 0x7c8e92, door: 0x2c3036, frame: 0x8a8c8c, lights: 0x1e2024, fascia: 0x4a5660,
      hip: true, pitch: 2.3,
      tile: 0x44464a, at: 2.95, garage: 2.05, mid: [2.75, 2.75], balcony: [2.75, 2.7, iron], belt: [0x66777f, 0.1],
      joints: [[0.05, 0.65, 0.48, 0x3a4852], [5.05, 0.7, 0.48, 0x3a4852]], cut: [1.15, 2.2, 3.8], pass: 0x4a5054, gate: 0x24262a,
    }, 2.2, 2.15)],
    [-7551.54, side(0x5a6d78)],
    [-7570.31, side(0x5a6d78)],
  ],
  '0068175': [
    [-7570.57, {
      wall: 0xc4cad8, lower: 0xa09c98, trim: 0xd4d8dc, sash: 0xd6dade, door: 0xa8acb0, frame: 0xc4c8cc, lights: 0x3a3e44, hip: true,
      pitch: 1.6, tile: 0x595859,
      single: -1, at: 3.35, garage: 2.4, belt: [0xd4d8dc, 0.18], mid: [1.79, 5.06], windows: [[1.2, 2.1], [1.2, 2.1]], plants: [0.3, 1],
      hedges: [[6.3, 7, 0.6, 0.8]],
    }],
    [-7567.88, box({ wall: 0xc4cad8, trim: 0xc4cad8, door: 0xc4cad8, garage: false, blank: 1, doors: [[0.42, 0x4a3e3a, 15]], steps: 0x8a8682 }, 1, 1)],
    [-7552.32, side(0xc4cad8)],
    [-7567.97, side(0xc4cad8)],
  ],
  '0063099': [
    [-7571.37, {
      wall: 0xd6a086, trim: 0x6e4a3c, sash: 0xd6d8d6, door: 0x4c342a, frame: 0x6e4a3c, lights: 0x2c1e1a, fascia: 0xc9a894, hip: true,
      pitch: 1.5, tile: 0x5c6266,
      single: -1, bay: -1, spread: [0, -1.25], at: 1.95, garage: 2.55, balcony: [1.95, 1.4, iron], mid: [1.95, 5.55],
      windows: [[1.05, 2.1], [1.85, 1.95]],
      more: [[6.25, 4, 0.55, 0.8]], joints: [[0.05, 0.6, 0.5, 0xb88468], [3.25, 0.6, 0.5, 0xb88468]], doors: [[5.45, 0x3a2822]],
      cut: [1.25, 2.3, 3.6], plants: [7.6],
    }],
    [-7552.99, side(0xd6a086)],
    [-7571.67, side(0xd6a086)],
  ],
  '0069469': [
    [-7571.67, box({
      wall: 0xa8938a, lower: 0x98867c, trim: 0x8a7468, sash: 0xd2d4d4, door: 0x54423a, frame: 0x6a564c, lights: 0x2c2422, fascia: 0x9a8a82,
      hip: true, pitch: 2.2,
      tile: 0x585b62, at: 2.95, garage: 2.4, mid: [2.9, 2.9], balcony: [2.95, 3.1, iron], arches: [[3, 3.3, 0.5]], belt: [0x8a7468, 0.1],
      joints: [[0.05, 0.9, 0.5, 0x84726a], [4.75, 0.85, 0.5, 0x84726a]], cut: [1.8, 1.65, 3.8], pass: 0x6a625c, gate: 0x46342e,
      plants: [-0.1, 4.6, 7.1],
    }, 2.7, 2.1)],
    [-7553.87, side(0xa8938a)],
    [-7572.9, side(0xa8938a)],
  ],
  '0068584': [
    [-7572.71, box({
      wall: 0x80776c, lower: 0x766d62, trim: 0xa09484, sash: 0x8c8276, door: 0x2e2a28, frame: 0x9a8e80, lights: 0x242222, fascia: 0x46484a,
      hip: true, spread: [0, -1.35], pitch: 1.9,
      tile: 0x5b6061, at: 2.98, garage: 2.25, mid: [2.95, 2.95], balcony: [2.95, 3.1, 0xa09484], arches: [[2.95, 3.2, 0.5]], rake: 0x46484a,
      doors: [[5.35, 0x3a3432]], cut: [1.35, 2.2, 3.8], plants: [4.5, 6.2, 7.1],
    }, 2.3, 2.1)],
    [-7554.59, side(0x80776c)],
    [-7573.44, side(0x80776c)],
  ],
  '0063156': [
    [-7574.35, {
      wall: 0xb09e88, lower: 0x6a6660, trim: 0xd2d4d4, sash: 0xd4d6d6, door: 0x3c3c3e, frame: 0xc8cacc, lights: 0x1e2022, hip: true,
      flush: 0, pitch: 1.7, tile: 0x54504c,
      single: -1, at: 3.5, garage: 2.2, rail: 0, iron: white, shutters: 0x5c2c2e, mid: [1.86, 4.88], windows: [[1.2, 2.1], [1.2, 2.1]],
      hedges: [[-0.2, 1.4, 1, 1.9], [6.2, 7.2, 1.2, 1.9]], plants: [5.9],
    }],
    [-7570.84, box({ wall: 0xb09e88, trim: 0xb09e88, door: 0xb09e88, garage: false, blank: 1, doors: [[0.44, 0x3c302a, 15]], steps: 0x807870 }, 1, 1)],
    [-7555.39, side(0xb09e88)],
    [-7570.95, side(0xb09e88)],
  ],
  '0061792': [
    [-7575.12, box({
      wall: 0xa89281, trim: 0xd2d6d6, sash: 0xd4d8d8, door: 0xaab4be, frame: 0xa89281, lights: 0x3a3a3c, fascia: 0x9a8c7e, hip: true,
      pitch: 2.1, spread: [1.3, 0.75],
      tile: 0x50504c, at: 2.4, garage: 2, mid: [2.2, 2.2], belt: [0xd4d6d6, 0.22], panels: [
        [0, 4.3, 0xd2d6d6, -1], [0.16, 0.26, 0x9c8878, -1], [0.54, 3.2, 0x9c8878, -1], [3.88, 0.26, 0x9c8878, -1],
      ], plants: [-0.9, -0.2],
    }, 2.9, 2.25)],
    [-7573.6, box({ wall: 0xa89281, trim: 0xa89281, door: 0xa89281, garage: false, blank: 1, bare: true }, 1, 1)],
    [-7574.86, box({
      wall: 0xa89281, trim: 0x9a8272, door: 0xa89281, garage: false, blank: 1, bare: true, arched: true, cut: [1.45, 1.9, 3.6],
      pass: 0x6a625a, gate: 0x2a2624, plants: [1.9],
    }, 1, 1)],
    [-7556.2, side(0xa89281)],
    [-7575.02, side(0xa89281)],
  ],
  '0071200': [
    [-7575.23, {
      wall: 0xb89268, lower: 0x94785a, upper: 0x86383a, trim: 0x46262a, sash: 0x40282c, door: 0x3e322c, frame: 0x6a5240, lights: 0x241e1c,
      fascia: 0x342c2c, hip: true,
      pitch: 1.5, tile: 0x68685e, single: -1, bay: -1, at: 1.75, garage: 2.3, quoins: 0xd0bc9a, balcony: [1.73, 2, iron], gate: 0x1e1a18,
      arched: true,
      mid: [1.68, 5], windows: [[1.35, 2.2], [2, 1.45]], plants: [3.1, 3.7, 6.6],
    }],
    [-7572.4, box({ wall: 0xc8963e, trim: 0xc8963e, door: 0xc8963e, garage: false, blank: 1, doors: [[0.5, 0x5a2420, 15]], steps: 0x807870 }, 1, 1)],
    [-7556.96, side(0xb89268)],
    [-7572.52, side(0xb89268)],
  ],
  '0071712': [
    [-7575.83, box({
      wall: 0x7fa0cb, lower: 0x7690b8, trim: 0xa8c0e0, sash: 0xccd8e6, door: 0x64789a, frame: 0x54709c, lights: 0x2a2e3a, hip: true,
      pitch: 1.8, spread: [0.7, 0], tile: 0x605048,
      at: 2.75, garage: 2.25, mid: [2.45, 2.45], shutters: 0x45689c, balcony: [2.45, 3.9, 0xa8c0e0], arches: [[2.5, 2.7, 0.5]],
      plants: [0.2],
    }, 2.2, 2.15)],
    [-7576.44, box({
      wall: 0x7fa0cb, lower: 0x7690b8, trim: 0xa8c0e0, door: 0x7fa0cb, garage: false, blank: 1, bare: true, cut: [1.7, 1.45, 3.8],
      pass: 0x7c90b0, gate: 0x8a9cb8,
    }, 1, 1)],
    [-7557.73, side(0x7fa0cb)],
    [-7575.98, side(0x7fa0cb)],
  ],
  '0067987': [
    [-7576.45, box({
      wall: 0x70523f, trim: 0xd0d4d4, sash: 0xd4d8d8, door: 0xaeb4ba, frame: 0x86705f, lights: 0x3c3836, fascia: 0xc0c4c6, hip: true,
      pitch: 1.7, spread: [0, 1.7], tile: 0x6e7274,
      at: 3.05, garage: 2.2, mid: [2.9, 2.9], joints: [[0, 1.1, 0.5, 0x52392b]], hedges: [[-1, 1.5, 1.6, 1.15], [3.9, 6.3, 1.6, 0.95]],
    }, 3, 2.2)],
    [-7577.45, box({
      wall: 0x70523f, trim: 0xd0d4d4, door: 0x70523f, garage: false, blank: 1, bare: true, joints: [[0.5, 1.1, 0.5, 0x52392b]],
      plants: [0.4],
    }, 1, 1)],
    [-7574.11, box({ wall: 0x70523f, trim: 0x70523f, door: 0x70523f, garage: false, blank: 1, doors: [[0.38, 0x3a2822, 15]], steps: 0x6a5a50 }, 1, 1)],
    [-7558.52, side(0x70523f)],
    [-7574.18, side(0x70523f)],
  ],
  '0061369': [
    [-7577.56, box({
      wall: 0x76766c, trim: 0xd2d4d2, sash: 0xd4d6d6, door: 0xb4b4ac, frame: 0x9a9a92, lights: 0x4a4844, fascia: 0xc4c4be, hip: true,
      pitch: 1.8, spread: [0, 0.8], tile: 0x868a8c,
      at: 2.95, garage: 2.3, mid: [2.9, 2.9], awning: 0xccd0ce, balcony: [2.85, 3.9, iron], joints: [[0.05, 0.9, 0.5, 0x5e5e56]],
      fences: [[1, 1.12, white, 1.2, 3.75], [1.35, 1.47, white, 1.2, 3.75], [4.25, 4.37, white, 1.2, 3.75], [4.6, 4.72, white, 1.2, 3.75]],
    }, 2.3, 2)],
    [-7578.52, box({
      wall: 0x76766c, trim: 0x76766c, door: 0x76766c, garage: false, blank: 1, bare: true, joints: [[0, 0.8, 0.5, 0x5e5e56]],
      cut: [1.5, 2.2, 3.8], pass: 0x5e5a54, gate: 0x2a2624,
      hedges: [[1.6, 2.9, 0.8, 1.7]],
    }, 1, 1)],
    [-7559.33, side(0x76766c)],
    [-7578.07, side(0x76766c)],
  ],
  '0075535': [
    [-7578.3, box({
      wall: 0xd2d6da, trim: 0xc0bcb6, sash: 0xd2d6d8, door: 0xa49488, frame: 0x8c6a58, lights: 0x3c302c, fascia: 0x8a8078, hip: true,
      pitch: 2.1, spread: [0, 0.8], tile: 0x54565c,
      at: 3, garage: 2.6, mid: [2.85, 2.85], balcony: [2.75, 4, 0xc4c6c6], hedges: [[-0.9, 0.5, 1, 2.1], [4.4, 5.6, 1.6, 2.2]],
    }, 2.3, 2.25)],
    [-7578.85, box({
      wall: 0xd2d6da, trim: 0xd2d6da, door: 0xd2d6da, garage: false, blank: 1, bare: true, joints: [[0, 0.85, 0.5, 0xa4a8ac]],
      cut: [1.75, 2.1, 3.8], pass: 0x6a6662,
      gate: 0x2c2826, plants: [2.2],
    }, 1, 1)],
    [-7561.71, side(0xd2d6da)],
    [-7579.02, side(0xd2d6da)],
  ],
  '0094562': [
    [-7578.86, {
      wall: 0x8c98b8, lower: 0x6e84aa, trim: 0xb8c4d6, sash: 0xd0d8de, door: 0x54688a, frame: 0x5a6e92, lights: 0xb8c0c4, fascia: 0x5c3e42,
      single: -1, at: 3.1, garage: 2.3,
      shutters: 0x3e4e68, plain: 1, belt: [0xb8c4d6, 0.13], mid: [1.85, 5.15], windows: [[0.9, 1.9], [1.9, 1.65]], cut: [1.1, 2.75, 3.8],
      pass: 0x4a5468,
      gate: 0x24262e, hedges: [[-1, 0.9, 2, 1.5], [4.6, 7.4, 2, 1.4]],
    }],
    [-7562.45, side(0x8c98b8)],
    [-7579.73, side(0x8c98b8)],
  ],
  '0080412': [
    [-7580.19, box({
      wall: 0x2d4056, lower: 0xd2d6da, trim: 0x3a4656, sash: 0x46586c, door: 0x2a2c34, frame: 0x3a3e46, lights: 0x1c1e24, fascia: 0x40342e,
      hip: true, pitch: 1.7, tile: 0x54463e,
      at: 2, garage: 2.35, mid: [2, 2], peak: [1.95, 3.1, 0.85], rake: 0x40342e, more: [[5.1, 1.25, 0.48, 0.72]], cut: [1.1, 2.6, 3.8],
      pass: 0x6a6662, inset: true,
      plants: [4.1], hedges: [[5.3, 6, 0.6, 1.9]],
    }, 2.2, 2.1)],
    [-7563.17, side(0x2d4056)],
    [-7580.5, side(0x2d4056)],
  ],
  '0087105': [
    [-7580.59, box({
      wall: 0x616a78, trim: 0xc8ccd2, sash: 0xd4d8dc, door: 0xb8bec8, frame: 0xc4c8ce, lights: 0x282a30, fascia: 0xc0c6ce, hip: true,
      pitch: 2, tile: 0x47464a, at: 3, garage: 2.3,
      mid: [2.95, 2.95], panels: [[0, 0.75, 0xb0aab0], [5.35, 0.85, 0xb0aab0]],
      joints: [[0, 0.75, 0.52, 0x46464e], [5.35, 0.85, 0.52, 0x46464e]],
      cut: [1.35, 2.5, 3.8], pass: 0x5a5a5e, gate: 0x1e1e22,
    }, 2.55, 1.95)],
    [-7564.09, side(0x616a78)],
    [-7581.31, side(0x616a78)],
  ],
  '0085166': [
    [-7581.44, box({
      wall: 0x8492ac, trim: 0xa8b0be, sash: 0xc8ced4, glass: 0x343c4a, door: 0x9aa6b8, frame: 0xc4cad2, lights: 0x2c323c, fascia: 0xbcc0c2,
      hip: true, pitch: 1.9, tile: 0x504e4e,
      at: 2.95, garage: 2.35, mid: [2.97, 2.97], joints: [[0.05, 0.85, 0.52, 0x66728a], [5.4, 0.8, 0.52, 0x66728a]],
      cut: [1.35, 1.75, 3.8], pass: 0x5a5e68, gate: 0x26262c,
      plants: [0.1, 6],
    }, 2.7, 2.15)],
    [-7564.77, side(0x8492ac)],
    [-7582.01, side(0x8492ac)],
  ],
  '0086876': [
    [-7582.45, {
      wall: 0x7e9db2, trim: 0xc8d2da, sash: 0xd4dade, door: 0xb8c0ca, frame: 0xc4ccd4, lights: 0x343a42, fascia: 0xbcc8d0, hip: true,
      pitch: 2, tile: 0x383b42, single: -1, at: 3.15,
      garage: 2.3, panels: [[1.93, 0.08, 0xc8d2da, -1]], joints: [[5.65, 0.7, 0.5, 0x58789a]], mid: [1.05, 3.75],
      windows: [[0.55, 1], [2.6, 2.1]],
      cut: [1.25, 2.5, 3.8], pass: 0x5a6670, inset: true,
      hedges: [[-0.1, 1.9, 0.5, 0.5], [4.4, 6.3, 0.5, 0.5], [0, 1.7, 2.3, 0.65], [4.5, 6.2, 2.3, 0.65]],
    }],
    [-7565.52, side(0x7e9db2)],
    [-7582.82, side(0x7e9db2)],
  ],
  '0074016': [
    [-7583, box({
      wall: 0x6c6b70, trim: 0xd0d4da, sash: 0xd2d6da, door: 0xaeb8c8, frame: 0xb8bec8, lights: 0xaeb8c8, fascia: 0x3c3a3c, hip: true,
      pitch: 2, spread: [0, 0.75], tile: 0x50504a,
      at: 3.15, garage: 2.45, mid: [3.1, 3.1], belt: [0xd0d4da, 0.15], panels: [[0, 0.72, 0xd0d4dc]], joints: [[0, 0.72, 0.45, 0x6c7078]],
      plants: [0.2, 5, 5.6],
    }, 2.8, 2.15)],
    [-7584.03, box({
      wall: 0x6c6b70, trim: 0x6c6b70, door: 0x6c6b70, garage: false, blank: 1, bare: true, panels: [[0, 0.72, 0xd0d4dc]],
      joints: [[0, 0.72, 0.45, 0x6c7078]], cut: [1.35, 1.75, 3.8],
      pass: 0x5a5658, gate: 0x242226,
    }, 1, 1)],
    [-7566.36, side(0x6c6b70)],
    [-7583.62, side(0x6c6b70)],
  ],
  '0072892': [
    [-7584.4, box({
      wall: 0x84786e, trim: 0xd4d4d0, sash: 0xd4d6d6, door: 0x6c6460, frame: 0xc8c4be, lights: 0x242222, fascia: 0xd2d2ce, hip: true,
      pitch: 2.3, spread: [1.2, 2], tile: 0x4e4443,
      at: 2.5, garage: 2.6, mid: [2.45, 2.45], awning: 0xd6c4a8, balcony: [2.5, 4.3, iron], fill: [[-1.2, 0, 1, 0], [3.75, 6.1, 0.6, 0]],
      panels: [[-1.2, 0.85, 0xced4dc], [5.25, 0.85, 0xced4dc]], joints: [[-1.2, 0.85, 0.42, 0x6c7078], [5.25, 0.85, 0.42, 0x6c7078]],
      doors: [[4.75, 0xa8b4c4]],
      plants: [-1, -0.3, 6],
    }, 2.9, 2.1)],
    [-7567.2, side(0x84786e)],
    [-7584.14, side(0x84786e)],
  ],
  // 96 Meadowbrook Drive at the Ocean Avenue corner, from 814468901275993,
  // 1435148607548907, 511405331850173 and 1530328401182156: low gold rooms
  // round the corner, and a taller part behind the deck over the garage.
  '0043572': [
    [-7584.61, box({
      wall: 0xd8ae66, trim: 0x6a5a58, sash: 0x6a6466, glass: 0xb8bcc0, door: 0xd8ae66, garage: false, fascia: 0x5a4642, hip: true,
      pitch: 1.5, drop: 1.3, bare: true,
      tile: 0x705e58, mid: [2.6, 2.6], more: [[0.9, 3.75, 0.6, 0.8]], belt: [0xa88448, 0.05], plants: [0.3, 1.8],
    }, 3.4, 2.05)],
    [-7582.83, box({
      wall: 0xd8ae66, trim: 0x6a5a58, door: 0xd8ae66, garage: false, blank: 1, hip: true, pitch: 1.1, flush: 0, turn: 0, drop: 1.3,
      bare: true, fascia: 0x5a4642, tile: 0x705e58,
      doors: [[0.95, 0x4a3a34, 6]], steps: 0x8a6a50,
    }, 1, 1)],
    [-7582.32, box({
      wall: 0xd8ae66, trim: 0x6a5a58, sash: 0x6a6466, glass: 0xb8bcc0, door: 0xd8ae66, garage: false, fascia: 0x5a4642, hip: true,
      pitch: 1.5, drop: 1.3, bare: true,
      tile: 0x705e58, mid: [2.75, 2.75], more: [[0.9, 3.85, 1, 0.8]], belt: [0xa88448, 0.05], fences: [[-5.5, 5.6, 0x5a3a30, 3.2, 1.1]],
    }, 2.9, 2.05)],
    [-7582.77, box({
      wall: 0xd8ae66, trim: 0x6a5a58, sash: 0x6a6466, glass: 0xb8bcc0, door: 0xd8ae66, garage: false, fascia: 0x5a4642, hip: true,
      pitch: 1, drop: 1.3, bare: true, tile: 0x705e58,
      mid: [1.15, 1.15], more: [[5.2, 1.85, 1.3, 1.3], [8.2, 1.6, 1, 0.95]], belt: [0xa88448, 0.05],
      fences: [[-3.2, 0.9, 0x5a3a30, 1.3, 1.1]], plants: [0.9, 2.2, 3.2, 4.4, 6.7, 7.9],
    }, 2.05, 2.05)],
    [-7573.67, box({
      wall: 0xd8ae66, trim: 0x8a7a68, sash: 0xc8ccd0, door: 0x454a54, frame: 0x54545a, lights: 0x6a7078, drop: 2.45, bare: true,
      storey: 0.05, blank: 1, double: true, garage: 4.5, at: 2.7,
      attic: [-4.6, 5.2, 3.9, 5, 2.45], third: [[0, 0], [0, 0], [1.7, 1.95]], crest: 1.6, tile: 0x705e58, balcony: [2.7, 5.2, iron],
      stacks: [[0, 0.95, -5.4, 0, 4.4]],
      fences: [[5.6, 8.2, 0xa8a8b4, 0, 2]], hedges: [[8.4, 24.6, 0.3, 2.9]],
    }, 1, 1)],
    [-7567.42, low(0xd8ae66, 6.2, 1.3)],
    [-7585.09, low(0xd8ae66, 2.6, 1.3)],
    [-7583.06, low(0xd8ae66, 1, 1.3)],
    [-7573.81, low(0xd8ae66, 1.5, 1.3)],
    [-7568.33, low(0xd8ae66, -3.9, 2.45)],
  ],
  // 1225 Sloat Boulevard at Meadowbrook Drive, from 4240835439280024,
  // 2069757943765742, 793708896744578 and 827947442956986: one storey at the
  // corner and two over the garage to the east.
  '0034210': [
    [-7548.16, box({
      wall: 0x9c9a86, trim: 0xb8b4a4, sash: 0xd0d2cc, door: 0xa8a492, frame: 0xc4c0b0, lights: 0x26282a, double: true, garage: 4.3,
      at: 3.2, storey: 2.7, hip: true, pitch: 1.1,
      tile: 0x54595e, mid: [1.55, 1.55], belt: [0xb8b4a4, 0.12], hedges: [[-0.6, 0.8, 0.9, 1]],
    }, 1.8, 1.3)],
    [-7554.99, box({
      wall: 0x9c9a86, trim: 0xb8b4a4, door: 0x9c9a86, garage: false, blank: 1, storey: 3.7, bare: true, fascia: 0x54595e,
      doors: [[0.6, 0x6e4438, 6]], steps: 0x6a4038,
    }, 1, 1)],
    [-7556.07, box({ wall: 0x9c9a86, trim: 0xb8b4a4, door: 0x9c9a86, garage: false, blank: 1, storey: 2.75, drop: 0.95, bare: true }, 1, 1)],
    [-7558.05, box({
      wall: 0x9c9a86, trim: 0xb8b4a4, sash: 0xd0d2cc, door: 0x9c9a86, garage: false, storey: 2.9, hip: true, pitch: 1.6, flush: -1,
      turn: 0, spread: [4.2, 0], drop: 0.95, bare: true,
      tile: 0x54595e, mid: [6.55, 6.55], stacks: [[3.85, 1.6, 0.5, -2.4, 1.5, 1.15]], plants: [3, 5, 6.3, 7.2],
      hedges: [[-1.2, 0.4, 1.4, 0.8]],
    }, 1.9, 2)],
    [-7565.69, box({
      wall: 0x9c9a86, trim: 0xb8b4a4, sash: 0xd0d2cc, door: 0x9c9a86, garage: false, storey: 2.9, hip: true, pitch: 1.9, spread: [0, 4.2],
      drop: 0.95, bare: true, tile: 0x54595e,
      mid: [1.15, 1.15], plants: [-0.3],
    }, 2.05, 2.1)],
    [-7567.12, box({
      wall: 0x9c9a86, trim: 0xb8b4a4, sash: 0xd0d2cc, door: 0x9c9a86, garage: false, storey: 2.9, hip: true, pitch: 1.6, drop: 0.95,
      bare: true, tile: 0x54595e, mid: [2.3, 2.3],
      shutters: 0x5c6462, stacks: [[1.2, 0.75, -4.5, 1, 1.9]], plants: [0.3, 0.9],
    }, 1.65, 2)],
    [-7567.57, low(0x9c9a86, 10.5, 0.95)],
    [-7556.19, low(0x9c9a86, 1.4, 0.95)],
    [-7566.14, low(0x9c9a86, 1.3, 0.95)],
    [-7557.53, low(0x9c9a86, 4.5, 0.95)],
    [-7557.15, low(0x9c9a86, 1.5, 0.95)],
    [-7547.38, side(0x9c9a86)],
    [-7556.31, side(0x9c9a86)],
  ],
  // Block 060750331002006, between Forest View and Inverness drives. The
  // east side of Forest View is in forestView. Inverness Drive, west side,
  // north to south, from the side camera of November 11, 2016, photographs
  // 2894213674165990 to 280636610103315: twenty-two houses, 7 to 91, with the
  // numbers 15, 19, 35, 67, 87 and 91 legible on walls or kerb.
  '0067047': [
    [-7437.65, box({
      wall: 0x7a6c72, trim: 0xd8d6d4, door: 0xb4b2b4, frame: 0x4a4248, lights: 0x35343c, fascia: 0xd8d6d4, hip: true, pitch: 2.2,
      tile: 0x6c5149, at: 4.1, garage: 2.5,
      jut: [1.6, 6.7, true], mid: [4.2, 4.2], shutters: 0xd8d6d4, leaf: 0.7, peak: [4.25, 2.3, 0.5], rake: 0xd8d6d4, end: 0xd8d6d4,
      more: [[0.9, 1.5, 0.5, 1], [0.85, 4.35, 0.5, 0.9]],
      joints: [[1.65, 0.65, 0.5, 0x544a50], [6, 0.65, 0.5, 0x544a50]], fences: [[6.9, 8.1, white, 0.2, 1.2]],
    }, 2.1, 2.15)],
    [-7441.13,
      box({ wall: 0x7a6c72, trim: 0x7a6c72, door: 0x7a6c72, garage: false, blank: 1, doors: [[0.45, 0x3a3236, 15]], steps: 0x6a6466 }, 1,
        1)],
    [-7436.5, side(0x7a6c72)],
    [-7455.88, side(0x7a6c72)],
  ],
  '0062219': [
    [-7438.03, box({
      wall: 0xcac6c0, trim: 0xd8d4ce, door: 0xbeb8b0, frame: 0xb0aaa2, hip: true, flush: 0, pitch: 1.1, tile: 0xa4594c, fascia: 0xd0ccc6,
      rake: 0xa4594c, at: 4.55, garage: 2.2, vault: 0.5,
      jut: [2.6, 6.5], mid: [4.6, 4.6], peak: [4.7, 4.1, 1.4], balcony: [4.65, 2.6, white, true],
      stacks: [[7.15, 1, 0.14, 0.8, 1.6, 0.85]], cut: [-1.55, 2.3, 1.3], slope: 0.5,
      slabs: [[1.55, 2.4, 2.66, 0.14, 0.44, 0xa4594c], [1.55, 2.4, 2.52, 0.14, 0.3, 0xa4594c], [1.55, 2.4, 2.38, 0.14, 0.16, 0xa4594c]],
      rounds: [[1.95, 5.75, 0.95, 2.3, 0.45, 0x5a4038]], plants: [0.4, 2.8, 6.6],
    }, 2.25, 2.2)],
    [-7437.08, side(0xcac6c0)],
    [-7456.64, side(0xcac6c0)],
  ],
  '0052785': [
    [-7438.43, box({
      wall: 0xdedbd6, trim: 0xe4e2de, sash: 0xb4bed0, door: 0xc6c4ba, frame: 0x6f86b0, lights: 0x2c3038, fascia: 0xdedbd6, hip: true,
      pitch: 2, spread: [0.85, 1.35], tile: 0x5a5a62, at: 1.9,
      garage: 2.15, mid: [2.05, 2.05], peak: [2.1, 3.7, 0.8], swags: [[2.1, 0.3, 0x8c96b0]], balcony: [2.05, 3.35, iron],
      fill: [[-0.9, 0, 0.6, 0], [3.55, 5, 0.6, 0]],
      joints: [[-0.9, 0.9, 0.42, 0xaeaaa6], [4.1, 0.9, 0.42, 0xaeaaa6]], hedges: [[-1.25, 0.75, 0.8, 2.6], [3.2, 5, 0.8, 2.5]],
      stacks: [[4.6, 0.7, -4.5, 2, 1.7]],
    }, 2.7, 2.2)],
    [-7439.91, box({
      wall: 0xdedbd6, trim: 0xdedbd6, door: 0xdedbd6, garage: false, blank: 1, bare: true, cut: [-1.55, 1.9, 3.8], pass: 0x6a6664,
      gate: 0x3a3c44, swags: [[0.8, -2.45, 0x8c96b0]],
    }, 1, 1)],
    [-7438.76, side(0xdedbd6)],
    [-7458.98, side(0xdedbd6)],
  ],
  '0043303': [
    [-7439.61, box({
      wall: 0xd2cabc, trim: 0xd6cfc2, sash: 0x66504a, glass: 0xa8b0b6, door: 0xc8b498, frame: 0xb09e88, lights: 0x2a2826, fascia: 0xcabfae,
      hip: true, pitch: 2.1, spread: [0.55, 1], tile: 0x6c5048,
      at: 2.45, garage: 2.6, jut: [-0.1, 4.95], mid: [2.65, 2.65], peak: [2.75, 5, 1.5], rake: 0xcabfae, swags: [[2.75, 0.4, 0xc4baaa]],
      balcony: [2.6, 3.5, 0x8a847c],
      fill: [[-0.72, 0, 0.6, 0], [4.9, 5.95, 0.4, 0]], joints: [[-0.05, 0.6, 0.9, 0xb4ab9c], [4.3, 0.6, 0.9, 0xb4ab9c]],
      rounds: [[-0.15, 5.75, 1.1, 2.1, 0.5, 0x8e847a]],
      doors: [[4.8, 0xc8a88c]], hedges: [[5.5, 6.6, 1.2, 0.3]],
    }, 3.1, 2.35)],
    [-7440.49,
      box({ wall: 0xd2cabc, trim: 0xd2cabc, door: 0xd2cabc, garage: false, blank: 1, bare: true, cut: [-1.05, 1.65, 3.8], plants: [0.3] },
        1, 1)],
    [-7439.41, side(0xd2cabc)],
    [-7460.45, side(0xd2cabc)],
  ],
  '0065954': [
    [-7440.27, box({
      wall: 0xcac7a2, trim: 0xcac7a2, sash: 0x48688e, door: 0xbab694, frame: 0x3e5a80, lights: 0xb0ac8c, fascia: 0x3e4e68, hip: true,
      pitch: 1.6, tile: 0xa65848, at: 2.05, garage: 2, vault: 0.3,
      jut: [3.65, 6.6, true], mid: [2.1, 2.1], balcony: [1.95, 3.3, 0x40608c], more: [[5.3, 2, 0.95, 1.5], [5.05, 4.6, 0.65, 1.1]],
      fill: [[-1.1, 0, 0.3, 0, 1.7]],
      rounds: [[-0.5, 5.75, 0.9, 2.1, 0.35, 0x7e6c58]], hedges: [[-0.15, 1, 0.8, 2.6]],
    }, 2.1, 2.2)],
    [-7439.54, side(0xcac7a2)],
    [-7459, side(0xcac7a2)],
  ],
  '0066171': [
    [-7440.86, box({
      wall: 0xd8d4cd, trim: 0xe2e0dc, glass: 0x8c9a98, door: 0xc8c6c2, frame: 0xa8a49e, lights: 0x26282c, fascia: 0xd0cbc3, hip: true,
      pitch: 2, spread: [1.35, 0], tile: 0x4e5058, at: 1.5, garage: 1.9,
      mid: [1.9, 1.9], arches: [[1.9, 3.1, 0.55]], swags: [[1.9, 0.12, 0xc6c2ba]], balcony: [2.05, 3.5, iron], fill: [[-1.35, 0, 0.6, 0]],
      doors: [[2.9, 0xd4d1cc]],
      joints: [[-1.35, 1, 0.42, 0xb2ada5], [3.75, 0.95, 0.42, 0xb2ada5]], stacks: [[4.3, 0.75, -4, 2, 1.7]],
      hedges: [[-1.1, 0.5, 0.8, 1], [3.6, 4.8, 0.8, 0.7]],
    }, 2.6, 2.45)],
    [-7441.76, box({
      wall: 0xd8d4cd, trim: 0xd8d4cd, door: 0xd8d4cd, garage: false, blank: 1, bare: true, cut: [-1.7, 1.9, 3.8], pass: 0x54463e,
      gate: 0x2a2626,
    }, 1, 1)],
    [-7441.47, side(0xd8d4cd)],
    [-7459.8, side(0xd8d4cd)],
  ],
  '0068125': [
    [-7441.64, box({
      wall: 0xbaa48e, trim: 0xd6d2ca, sash: 0xd6d2ca, door: 0xc4c0b8, frame: 0x8e745c, lights: 0x28282c, fascia: 0x8a7058, hip: true,
      pitch: 1.8, spread: [0.65, 0.8], tile: 0x4e5058, at: 2.35,
      garage: 2.5, vault: 0.55, belt: [0xd8d4cc, 0.28], mid: [1.35, 1.35], more: [[3.85, 2.55, 1.1, 2.05]],
      rounds: [[1.35, 0.5, 1.15, 0.34, 0.34, 0xd8d4cc], [3.85, 0.5, 1.15, 0.34, 0.34, 0xd8d4cc]],
      balcony: [2.5, 4, iron], fill: [[-0.66, 0, 0.7, 0], [5.1, 5.9, 0.6, 0]], stacks: [[5.3, 0.8, -4, 2, 1.5]],
      hedges: [[-1, 0.6, 0.8, 0.9], [3.8, 5.6, 0.8, 0.9]],
    }, 1.1, 2.05)],
    [-7445.69,
      box({ wall: 0xbaa48e, trim: 0xbaa48e, door: 0xbaa48e, garage: false, blank: 1, doors: [[0.5, 0x4a3a30, 15]], steps: 0x8a7a68 }, 1,
        1)],
    [-7441.65, side(0xbaa48e)],
    [-7460.53, side(0xbaa48e)],
  ],
  '0068894': [
    [-7443.02, box({
      wall: 0xb4bad4, trim: 0xdcdee2, door: 0xd2d4d8, frame: 0x9ca2b8, lights: 0x3a3e46, bare: true, tile: 0x56585e, end: 0xdcdee2,
      rake: 0x9ea2ac, peak: [2.9, 5.5, 1.35], at: 3.05, garage: 2.2,
      mid: [3.2, 3.2], stacks: [[5.65, 1.25, 0.16, -2.6, 1.5, 1.1]], doors: [[1, 0xa4aac4]], fill: [[-0.85, 0, 0.3, 0, 1.75]],
      slabs: [[-0.05, 1.35, 3.05, 1, 0.5, 0xb4bad4], [1.35, 4.8, 3.05, 0.12, 0.5, 0xb4bad4], [4.8, 6.3, 3.05, 1, 0.5, 0xb4bad4],
        [1.35, 4.8, 2.1, 0.07, 0.48, white, 0.06],
        [1.35, 4.8, 2.4, 0.07, 0.48, white, 0.06], [1.35, 4.8, 2.7, 0.07, 0.48, white, 0.06], [2.5, 2.58, 3, 0.95, 0.48, white, 0.06],
        [3.65, 3.73, 3, 0.95, 0.48, white, 0.06],
        [-0.6, -0.48, 4.3, 0.9, 0.02, 0x3a3c48], [-0.35, -0.23, 4.3, 0.9, 0.02, 0x3a3c48]],
      hedges: [[4.6, 6.2, 0.9, 2.4], [-1, 0, 0.9, 1.4]],
    }, 2.5, 2.1)],
    [-7441.91, side(0xb4bad4)],
    [-7461.36, side(0xb4bad4)],
  ],
  '0064311': [
    [-7443.49, box({
      wall: 0xdcd9d4, trim: 0xe2e0dc, sash: 0xa49484, door: 0x8c6850, frame: 0x745644, lights: 0x7c5c46, fascia: 0xd6d2cc, hip: true,
      pitch: 2.2, spread: [0.9, 1.1], tile: 0x7c6056, at: 1.75,
      garage: 2.4, vault: 0.6, jut: [-0.85, 4.1, true], mid: [1.7, 1.7], peak: [1.9, 4.4, 0.85], balcony: [1.65, 3.3, 0x9c9086],
      fill: [[-0.95, 0, 0.6, 0], [4.55, 5.9, 0.5, 0]],
      rounds: [[-0.5, 5.75, 0.75, 2.3, 0.37, 0x6a625c]], stacks: [[5.4, 0.9, -2.6, 0, 1.9, 0.75]],
      hedges: [[-1.2, 0.1, 0.8, 1.9], [4.3, 5.5, 0.8, 2.8], [2.9, 4.4, 1.2, 1]],
    }, 2.7, 2.3)],
    [-7444.4, box({ wall: 0xdcd9d4, trim: 0xdcd9d4, door: 0xdcd9d4, garage: false, blank: 1, bare: true, cut: [-0.9, 2, 3.8] }, 1, 1)],
    [-7443.43, side(0xdcd9d4)],
    [-7462.16, side(0xdcd9d4)],
  ],
  '0068063': [
    [-7444.39, box({
      wall: 0xd0cfb6, trim: 0xd6d4bf, sash: 0x2c2e40, glass: 0xaab2b4, door: 0x34363e, frame: 0xb8b49c, lights: 0x24262e, fascia: 0xc4c2aa,
      hip: true, pitch: 1.9, tile: 0x8a8982, at: 3, garage: 2.7,
      mid: [3.3, 3.3], arches: [[3.3, 3.9, 0.7]], swags: [[3.3, 0.22, 0xbcbaa2]], awning: 0x2e2e36, balcony: [3.5, 2.7, iron],
      joints: [[0, 1.3, 0.55, 0xa6a48e], [5.35, 1.4, 0.55, 0xa6a48e]],
      hedges: [[0, 1.9, 0.9, 3.1], [4.5, 6.3, 0.9, 2.9], [6.4, 7.3, 0.8, 2]],
    }, 2.8, 2.4)],
    [-7448.11,
      box({ wall: 0xd0cfb6, trim: 0xd0cfb6, door: 0xd0cfb6, garage: false, blank: 1, doors: [[0.45, 0x3e3430, 15]], steps: 0x8a8678 }, 1,
        1)],
    [-7443.65, side(0xd0cfb6)],
    [-7462.93, side(0xd0cfb6)],
  ],
  '0066930': [
    [-7445.73, box({
      wall: 0x94867e, trim: 0xdcdad8, door: 0x7e726a, frame: 0x62564f, lights: 0x746860, fascia: 0xdcdad8, hip: true, pitch: 2,
      tile: 0x72737a, at: 3.7, garage: 2.3, jut: [5, 7.85, true],
      mid: [3.3, 3.3], glass: 0xb8babc, peak: [3.35, 2.3, 0.28], rake: 0xdcdad8, end: 0x94867e, balcony: [3.3, 2.7, white],
      more: [[6.45, 1.5, 0.6, 1.15], [5.8, 4.8, 0.65, 1.05, 1]], shutters: 0xdcdad8,
      plain: 1, joints: [[1.5, 0.8, 0.5, 0x6e625b], [5.1, 2.7, 0.5, 0x6e625b]], stacks: [[7.35, 0.85, -3.2, 1, 1.7]],
      cut: [-1.5, 1.8, 3.8], doors: [[1.95, 0x5a4e48]],
      hedges: [[7.1, 8.5, 1, 3.3], [4.4, 5.2, 0.8, 1.6]],
    }, 1.85, 2.2)],
    [-7444.46, side(0x94867e)],
    [-7463.71, side(0x94867e)],
  ],
  '0065065': [
    [-7446.41, box({
      wall: 0xc4cab0, trim: 0xc8ceb6, sash: 0x2e3a3c, glass: 0x8a9294, door: 0xc6c6a6, frame: 0x2e3430, lights: 0xd6d6c4, fascia: 0x2e4444,
      hip: true, pitch: 2.1, tile: 0x7e7a76, at: 3.75, garage: 2.2,
      mid: [4.1, 4.1], peak: [4.1, 2.8, 1], rake: 0x2e4444, swags: [[4.1, 0.35, 0x2e4c4e]], balcony: [4.1, 2.8, 0x8a8e8c],
      more: [[6.45, 4.7, 0.5, 1.1]], doors: [[5.5, 0x2e3430]],
      panels: [[1.3, 0.8, 0x2e4c4e, -1], [6.5, 0.8, 0x2e4c4e, -1]], joints: [[1.3, 0.8, 0.42, 0xb8c0a8], [6.5, 0.8, 0.42, 0xb8c0a8]],
      cut: [-1.25, 1.8, 3.8], pass: 0x6a6a5e, gate: 0x2a2c2a,
    }, 2.6, 2.25)],
    [-7445.76, side(0xc4cab0)],
    [-7464.47, side(0xc4cab0)],
  ],
  '0072545': [
    [-7446.9, box({
      wall: 0xc4b496, trim: 0xd8d6d2, door: 0x4a3c34, frame: 0x3c302a, lights: 0x332a26, bare: true, tile: 0xa25a50, rake: 0xa25a50,
      peak: [3.2, 6.4, 1.35], at: 3, garage: 2.6, vault: 0.6,
      mid: [3.2, 3.2], panels: [[0, 1.3, 0xb2776c, -1], [5.15, 1.25, 0xb2776c, -1]], balcony: [3.2, 2.6, 0x7a7670],
      fill: [[-1.05, 0, 0.3, 0, 2.3]], hedges: [[-1.3, 1, 1, 3]],
    }, 2.1, 2.3)],
    [-7446.2, side(0xc4b496)],
    [-7465.25, side(0xc4b496)],
  ],
  '0068473': [
    [-7447.97, {
      wall: 0x8b9592, trim: 0xdcdcda, sash: 0xdcdcda, glass: 0x6e7a88, door: 0xb4b6b4, frame: 0xd4d4d0, lights: 0x8a9290, fascia: 0xaab0ae,
      hip: true, pitch: 2.5, tile: 0x42444e, single: -1, at: 4.35,
      garage: 1.9, mid: [3.9, 6], rail: -1, twin: true, iron, arches: [[3.9, 1.5, 0.5], [6, 1.5, 0.5]], rake: 0xaab0ae,
      swags: [[3.9, 0.22, white], [6, 0.22, white], [0.75, -2.55, white]],
      doors: [[5.75, 0xdcdcd8]], joints: [[1.3, 1.3, 0.42, 0x66706e], [6.95, 0.55, 0.42, 0x66706e]], cut: [-1.3, 2.1, 3.8], pass: 0x5a605e,
      hedges: [[-0.2, 0.5, 0.9, 3.3]], plants: [2, 2.9, 6.7, 7.2],
      windows: [[1.2, 2.3], [1.2, 2.3]],
    }],
    [-7447.79, side(0x8b9592)],
    [-7466.07, side(0x8b9592)],
  ],
  '0071134': [
    [-7448.35, box({
      wall: 0xd6c492, trim: 0xe2dfd8, door: 0xd2bb80, frame: 0xdedad0, lights: 0xd2bb80, fascia: 0xdedad0, hip: true, pitch: 1.6,
      tile: 0xa05648, at: 3.15, garage: 2.2, blank: 1,
      rounds: [[3.3, 1.9, 3.05, 1.45, 1.4, 0xd6c492, 0x5e969c], [3.3, 2.8, 2.5, 2.3, 1.15, 0xa6aeb2, 0xe6e4e0]],
      slabs: [[1.6, 2.1, 2, 0.2, 0.14, 0x5e969c], [4.5, 5, 2, 0.2, 0.14, 0x5e969c], [-0.05, 6.65, 2.9, 0.13, 0.12, 0x5e969c],
        [-0.05, 6.65, 3.3, 0.16, 0.2, 0x5e969c], [1.6, 2.05, 2.95, 0.3, 0.16, 0x5e969c],
        [4.55, 5, 2.95, 0.3, 0.16, 0x5e969c], [0.6, 1.15, 3.95, 0.65, 0.34, 0x4c7e82], [5.2, 5.8, 3.95, 0.65, 0.34, 0x4c7e82]],
      fill: [[-1.05, 0, 0.3, 0, 2.5]], doors: [[-0.5, 0x8894a2]], plants: [0.7, 1.3, 5.1, 5.8],
    }, 1, 1)],
    [-7447.76, side(0xd6c492)],
    [-7466.84, side(0xd6c492)],
  ],
  '0063792': [
    [-7448.68, box({
      wall: 0xd8d1c8, trim: 0xe4e2de, glass: 0xb8bcbe, door: 0xcac2b6, frame: 0xa8a096, lights: 0x3a3836, fascia: 0xe0ddd8, hip: true,
      pitch: 2, spread: [0.95, 1.65], tile: 0x8a7c6c, at: 2, garage: 2.3,
      vault: 0.6, mid: [2.15, 2.15], balcony: [2.15, 3.2, white], fill: [[-0.95, 0, 0.7, 0], [3.35, 5.05, 0.7, 0]],
      joints: [[-0.9, 0.8, 0.42, 0xb0a9a0], [4.2, 0.85, 0.42, 0xb0a9a0]],
      slabs: [[-2.6, 0.5, 3, 1.1, 0.12, 0xd8d1c8], [3.8, 5.1, 3, 1.1, 0.12, 0xd8d1c8], [-2.6, 5.1, 3.05, 0.08, 0.18, 0xc4bdb4]],
      stacks: [[4.6, 0.8, -3.6, 2, 1.7]],
      hedges: [[-1.5, 0.1, 0.9, 2], [3.9, 5.2, 0.9, 1.8]],
    }, 2.85, 2.35)],
    [-7449.79, box({
      wall: 0xd8d1c8, trim: 0xd8d1c8, door: 0xd8d1c8, garage: false, blank: 1, bare: true, cut: [-1.65, 1.85, 3.8], pass: 0x8c867e,
    }, 1, 1)],
    [-7449.28, side(0xd8d1c8)],
    [-7467.68, side(0xd8d1c8)],
  ],
  '0065232': [
    [-7449.13, box({
      wall: 0xaeb2c2, lower: 0xccccd8, trim: 0xe2e2e6, end: 0xccccd8, door: 0xdedfe2, frame: 0xb4b6c2, hip: true, flush: 0, pitch: 1.5,
      spread: [1.15, 0.9], tile: 0x5e6066, at: 2, garage: 2.35,
      gambrel: [2, 3.05, 2.2, 2.45, 0.95], mid: [2.2, 2.2], shutters: 0xe2e2e6, leaf: 0.5, balcony: [2.3, 4, white, true],
      fill: [[-1.15, 0, 0.8, 0], [4.15, 5.05, 1, 0]],
      slabs: [[-2.25, -1.1, 3.15, 0.35, 0.1, 0xccccd8]], stacks: [[4.3, 0.8, -3.4, 1.5, 1.5]], plants: [0.2, 4.1],
    }, 2.35, 2.1)],
    [-7453.54,
      box({ wall: 0xccccd8, trim: 0xccccd8, door: 0xccccd8, garage: false, blank: 1, doors: [[0.5, 0x3c3438, 15]], steps: 0x8a8a92 }, 1,
        1)],
    [-7449.75, side(0xccccd8)],
    [-7468.41, side(0xccccd8)],
  ],
  '0068220': [
    [-7451.51, box({
      wall: 0xd8d3c8, trim: 0xdedad0, sash: 0xdedad8, glass: 0x8a98a8, door: 0x4c444a, frame: 0x3e3639, bare: true, tile: 0xaa5e50,
      rake: 0xaa5e50, peak: [3.9, 5, 0.9], at: 4.1, garage: 2.9, vault: 1.15,
      jut: [1.3, 7.4], mid: [4.45, 4.45], balcony: [4.6, 3.3, 0x4a4446], stacks: [[6.5, 0.95, 0.42, 0.5, 1.15, 0.8]],
      cut: [-1.3, 1.6, 3.8], pass: 0x7a6c62, arched: true, fill: [[6.05, 7.3, 1.8, 0]],
      hedges: [[1.4, 2.7, 0.9, 1.9], [6, 7.2, 0.9, 1.7]],
    }, 2.3, 2.35)],
    [-7451.64, side(0xd8d3c8)],
    [-7469.18, side(0xd8d3c8)],
  ],
  '0069354': [
    [-7451.9, box({
      wall: 0xc4ac92, trim: 0xdedcd8, door: 0xd8d6d2, frame: 0xa88e70, lights: 0xd8d6d2, fascia: 0xdedcd8, hip: true, pitch: 2.1,
      tile: 0x464850, at: 3.25, garage: 2.1, jut: [4.7, 7.35, true],
      mid: [3.2, 3.2], arches: [[3.35, 2.4, 0.66]], rake: 0xc4ac92, swags: [[3.35, 0.22, white], [0.6, -2.35, white]],
      balcony: [3, 2.6, iron], more: [[6.1, 1.5, 0.45, 1], [5.9, 4.7, 0.6, 0.9]],
      joints: [[4.75, 0.6, 0.45, 0x9c8468], [6.75, 0.55, 0.45, 0x9c8468]], stacks: [[7, 0.8, -3.2, 2, 1.3]], cut: [-1.1, 1.7, 3.8],
      doors: [[1.6, 0x4a3e38]], plants: [4.8, 5.7, 6.6],
    }, 2.25, 2.05)],
    [-7450.81, side(0xc4ac92)],
    [-7470.02, side(0xc4ac92)],
  ],
  '0069122': [
    [-7452.52, box({
      wall: 0xa4aaba, trim: 0xdcdce0, sash: 0xe0e0e2, door: 0x4a4648, frame: 0x8c929e, lights: 0x3c383a, bare: true, tile: 0xaa5a48,
      rake: 0xaa5a48, end: 0xdcdce0, peak: [2.15, 4.4, 1.15], at: 4.05,
      garage: 1.7, blank: 1, rounds: [[2.45, 2.85, 2.35, 2.2, 0.55, 0x8a96a8, 0xe2e2e4]], balcony: [2.5, 2.6, 0x8a8c94],
      stacks: [[4.75, 1, 0.35, 0.3, 1.1, 0.65]], doors: [[0.9, 0x8e94a4]],
      slabs: [[0.05, 0.15, 5.75, 2.6, 0.1, 0xdcdce0]], fill: [[5.25, 6.6, 0.8, -0.5]], hedges: [[-1.8, 0, 0.9, 3.4], [4.9, 6, 1, 2.3]],
    }, 1, 1)],
    [-7451.9, side(0xa4aaba)],
    [-7470.91, side(0xa4aaba)],
  ],
  '0052392': [
    [-7453.65, box({
      wall: 0xb9a68f, trim: 0xdedee0, glass: 0xa4aaae, door: 0x6e584a, frame: 0x4e4038, lights: 0x66503f, fascia: 0xd8d6d0, hip: true,
      pitch: 2, tile: 0x6c6f6a, at: 4.7, garage: 2.45, mid: [4.7, 4.7],
      balcony: [4.6, 4.3, iron], belt: [0xdedee0, 0.08], panels: [[1.25, 0.95, 0xdcdee2, -1], [7.3, 1, 0xdcdee2, -1]],
      joints: [[1.25, 0.95, 0.34, 0x8c8c90], [7.3, 1, 0.34, 0x8c8c90]],
      cut: [-1.2, 1.5, 3.8], pass: 0x4a3e38, gate: 0x241f1e, plants: [2.1, 6.2, 6.9], hedges: [[7.7, 8.6, 0.9, 3.2]],
    }, 2.9, 2.25)],
    [-7471.54, side(0xb9a68f)],
    [-7452.27, side(0xb9a68f)],
  ],
  '0075269': [
    [-7454.11, box({
      wall: 0x9a7568, trim: 0xe0dedb, glass: 0xa8acae, door: 0xbeb8ae, frame: 0x8a6a5a, lights: 0x2c2826, fascia: 0x8e6654, hip: true,
      pitch: 2, tile: 0x5c5e5c, at: 4.5, garage: 2.3, mid: [4.65, 4.65],
      peak: [4.7, 3.7, 0.9], rake: 0xc8b8ac, end: 0x9a7568, swags: [[4.7, 0.34, white], [1, -2.25, white]], balcony: [4.65, 3.3, 0xd8d6d2],
      joints: [[1.8, 1.1, 0.47, 0x7c5c50], [6.35, 0.7, 0.47, 0x7c5c50]],
      stacks: [[6.5, 0.75, -3.4, 2, 1.6]], cut: [-1.75, 1.65, 3.8], pass: 0xb8a890, gate: 0xbcb0a0,
    }, 3, 2.4)],
    [-7453.59, side(0x9a7568)],
    [-7472.38, side(0x9a7568)],
  ],
  // 3500 Ocean Avenue at the corner, from 1230746181306548, 1090901315968069
  // and 1005159444741183 of 2024 and 3983079065274507 and 704117949396186 of
  // 2025. The porch and its steps stand before the recess in the long wall. The
  // yard side has a second red bay, over a deck behind a white rail.
  '0044916': [
    [-7471.05, box({
      wall: 0xd6cab0, trim: 0xe0d8c8, sash: 0xe6e2d8, door: 0xd6cab0, garage: false, storey: 3.3, upper: 0xa84c4c, jut: [1.5, 5.4],
      mid: [3.45, 3.45], fascia: 0xe0d8c8, fill: [[7.85, 11.3, 2.4, 0]],
      more: [[0.7, 1.8, 0.65, 1], [6.3, 1.8, 0.65, 1], [8.6, 1.8, 0.65, 1], [10.5, 1.8, 0.65, 1], [3.4, 5.3, 1.6, 1.7],
        [6.3, 5.3, 0.95, 1.7], [8.6, 5.3, 0.95, 1.7], [10.5, 5.3, 0.95, 1.7], [4.2, 7.5, 1.6, 0.8],
        [8.3, 7.5, 1.6, 0.8]], slabs: [[0, 11.35, 6.35, 0.28, 0.1, 0xd2c19e], [7.9, 11.45, 0.1, 0.24, 0.45, 0xe0d8c8],
        [1.44, 5.46, 2.36, 1.9, 0.365, 0xe0d8c8]], plants: [1.2, 3, 5.6, 8.9],
    }, 3.3, 1.65)],
    [-7462.98, box({
      wall: 0xd6cab0, trim: 0xe0d8c8, sash: 0xe6e2d8, door: 0xd6cab0, garage: false, storey: 3.3, upper: 0xa84c4c, jut: [6.2, 8.55],
      mid: [7.35, 7.35], fascia: 0xe0d8c8,
      more: [[4.7, 1.9, 0.9, 1.5], [7.4, 5.3, 0.95, 1.7]],
      slabs: [[3.4, 5.9, 7.95, 4.85, 2.35, 0xd6cab0], [3.3, 6.05, 3.1, 0.14, 2.5, 0x6a645c], [3.85, 5.35, 5.3, 1.8, 2.4, 0xe6e2d8, 0.1],
        [4, 5.2, 5.2, 1.6, 2.43, 0x4a5258, 0.1], [5.86, 5.94, 6.45, 2.45, 2, 0x3a3432, 1.25], [5.9, 6.5, 7.95, 1.5, 2.2, 0xd8d4c8],
        [6.5, 6.85, 7.95, 1.28, 2.2, 0xd8d4c8], [6.85, 7.2, 7.95, 1.06, 2.2, 0xd8d4c8],
        [7.2, 7.55, 7.95, 0.84, 2.2, 0xd8d4c8], [7.55, 7.9, 7.95, 0.62, 2.2, 0xd8d4c8], [7.9, 8.25, 7.95, 0.4, 2.2, 0xd8d4c8],
        [5.9, 6.5, 6.5, 0.95, 2.3, 0xe4e0d6, 0.14], [6.5, 6.85, 6.7, 0.95, 2.3, 0xe4e0d6, 0.14],
        [6.85, 7.2, 6.92, 0.95, 2.3, 0xe4e0d6, 0.14], [7.2, 7.55, 7.14, 0.95, 2.3, 0xe4e0d6, 0.14],
        [7.55, 7.9, 7.36, 0.95, 2.3, 0xe4e0d6, 0.14], [7.9, 8.25, 7.58, 0.95, 2.3, 0xe4e0d6, 0.14]],
    }, 0.95, 1.9)],
    [-7454.39, box({
      wall: 0xd6cab0, trim: 0xe0d8c8, sash: 0xe6e2d8, door: 0xd6cab0, garage: false, storey: 3.3, upper: 0xa84c4c, jut: [0.75, 2.9],
      mid: [1.9, 1.9], fascia: 0xe0d8c8,
      more: [[1.75, 5.35, 1.5, 1.6], [1.9, 7.5, 1.1, 0.7]], plants: [0.5, 2.8],
    }, 1.5, 1.9)],
    [-7454.53, box({
      wall: 0xd6cab0, trim: 0xe4e0d6, sash: 0xe6e2d8, door: 0xdcc88c, frame: 0xe4e0d6, lights: 0x5a5648, drop: 2.15, bare: true, hip: true,
      pitch: 1.3, tile: 0x4e5058, fascia: 0xe4e0d6, at: 1.75, garage: 2.4,
      mid: [1.75, 1.75],
      slabs: [[0.4, 3.1, 3.05, 0.22, 0.2, 0xe4e0d6], [-0.14, 0, 0, 2.15, 0, 0xd6cab0, 6], [-0.1, 3.65, 0, 2.15, -5.9, 0xd6cab0, 0.1]],
    }, 1.8, 1.7)],
    [-7454.11, low(0xd6cab0, -6.1, 2.15)],
    [-7469.93, box({
      wall: 0xd6cab0, trim: 0xe0d8c8, sash: 0xe6e2d8, door: 0xd6cab0, garage: false, storey: 3.3, upper: 0xa84c4c, jut: [4.5, 9.15],
      mid: [6.85, 6.85], fascia: 0xe0d8c8,
      more: [[5.9, 5.3, 1.9, 1.7], [9.9, 5.3, 0.85, 1.9]],
      slabs: [[7.85, 8.65, 5.85, 2, 0.05, 0x5c5a56], [4.4, 9.5, 6.05, 0.16, 1.8, 0x6a625a], [4.4, 9.5, 5, 0.06, 1.8, white, 0.06],
        [4.4, 9.5, 5.85, 0.06, 1.8, white, 0.06],
        [4.4, 4.48, 5.95, 1, 1.8, white, 0.08], [6.1, 6.18, 5.95, 1, 1.8, white, 0.08], [7.8, 7.88, 5.95, 1, 1.8, white, 0.08],
        [9.42, 9.5, 5.95, 1, 1.8, white, 0.08]],
    }, 3.9, 1.65)],
  ],
  // 1101 Sloat Boulevard at the other corner, from 1172828453160576 and
  // 2894213674165990: low rooms around the corner, and an upper floor over the
  // garage.
  '0032502': [
    [-7436.02, box({
      wall: 0xd8d5ca, trim: 0xdedbd2, sash: 0x66808c, glass: 0xb4b8b6, door: 0xd8d5ca, garage: false, storey: 2.9, hip: true, pitch: 1.3,
      drop: 1.5, bare: true, tile: 0x565a62, fascia: 0xd0cabb,
      mid: [2.45, 2.45], shutters: 0xdedbd2, leaf: 0.55, more: [[7.4, 2.75, 1.9, 1.9]], courses: [0.32, 0xbcb9ae],
      slabs: [[6.3, 8.5, 0.72, 0.12, 0.6, 0xb8c0ba], [6.4, 8.4, 3.1, 0.08, 0.3, 0x8aa09c]],
      plants: [1.6], fences: [[-0.9, 0, white, 0.1, 1.2]],
    }, 2.5, 2)],
    [-7435.66, box({
      wall: 0xd8d5ca, trim: 0xdedbd2, sash: 0x66808c, glass: 0xb4b8b6, door: 0xd8d5ca, garage: false, storey: 2.5, hip: true, pitch: 1.3,
      flush: 1, turn: 0, drop: 1.5, bare: true, tile: 0x565a62, fascia: 0xd0cabb,
      mid: [6.85, 6.85], shutters: 0xdedbd2, leaf: 0.45, more: [[3.5, 2.75, 1.9, 1.9]], panels: [[7.95, 4.05, 0xa49e92, -1]],
      stacks: [[5.7, 1, 0.35, -1.9, 1, 0.9]],
      slabs: [[9, 9.95, 2.5, 2.1, 0.04, 0x4c3a38], [7.95, 12, 2.6, 0.14, 0.12, 0x8c4a42], [7.95, 10, 1.55, 0.06, 0.1, 0x9aa0a4, 0.05],
        [8.6, 8.65, 2.5, 0.95, 0.1, 0x9aa0a4, 0.05], [9.3, 9.35, 2.5, 0.95, 0.1, 0x9aa0a4, 0.05],
        [10, 11.3, 4.6, 2, 0.35, 0x8c4a42], [10, 11.3, 4.6, 1.75, 0.65, 0x8c4a42], [10, 11.3, 4.6, 1.5, 0.95, 0x8c4a42],
        [10, 11.3, 4.6, 1.25, 1.25, 0x8c4a42], [10, 11.3, 4.6, 1, 1.55, 0x8c4a42], [10, 11.3, 4.6, 0.75, 1.85, 0x8c4a42],
        [0, 12, 0.02, 0.1, -3.6, 0x565a62, 5.6]], hedges: [[8.2, 9.5, 1.6, 1.25], [11.4, 12.4, 1.8, 1.2]],
    }, 0.85, 1.75)],
    [-7447.53, box({
      wall: 0xd8d5ca, trim: 0xdedbd2, sash: 0x66808c, glass: 0xb4b8b6, door: 0xd0cdc4, frame: 0x5c7890, lights: 0x30282c, storey: 3.05,
      hip: true, pitch: 1.2, tile: 0x4e5058, fascia: 0xd0cabb, double: true, garage: 4.6,
      at: 2.8, jut: [1, 5.6], mid: [4.75, 4.75], more: [[2.4, 1.15, 0.5, 0.7]],
      slabs: [[1.95, 2.9, 1.5, 0.1, 0.55, 0xdedbd2], [3.9, 5.65, 2.15, 0.12, 0.6, 0xdedbd2]], fence: [5.7, 9.2, 0xb8b2a6],
    }, 1.45, 1.4)],
    [-7455.58, low(0xd8d5ca, 12.2, 1.5)],
  ],
  // Block 060750331003001, the outer side of the bend that Country Club and
  // Lakeshore drives make together between Lancaster Lane and Ocean Avenue.
  // Country Club Drive, 300 to 392 and the corner of Ocean Avenue, from the
  // side and front cameras of November 11, 2016, photographs 928753084603916 to
  // 153935910067106, with the numbers 300, 306, 312, 318, 336, 342, 368, 384,
  // 388 and 392 legible on walls or kerb. 300, 306, 324, 330, 342, 348 and 354
  // take their paint from the drive of December 15, 2019.
  '0066158': [
    [-8608.98, {
      wall: 0xb2a694, upper: 0xd9d0b2, lower: 0xd9d0b2, trim: 0xe6e2d2, door: 0xd8d6cc, frame: 0x8f8f90, fascia: 0x857a6a, rake: 0x857a6a,
      end: 0xd9d0b2, hip: true, pitch: 1.6, tile: 0x50564f,
      garage: 2.7, grid: [3, 4, 0, 0xc4c4be], jut: [-0.05, 4.05], windows: [[1.9, 1.6], [1.9, 1.7]], mid: [2.1, 6.05], peak: [2, 4.3, 1.3],
      quoins: 0xf1efe8, blocks: [4.3, 7.85], courses: [0.24, 0x94897a, 1], brick: 0x8e4a40,
      slabs: [[-0.06, 4.06, 3, 0.95, 0.37, 0xa09484], [1.83, 2.17, -0.62, 0.34, 0.67, white, 0.05]],
      stacks: [[-0.3, 0.9, -1.6, 0, 1.5, 0.7]], flue: 0xd9d0b2, alley: [-1.35, -0.1, 0xb4b0a4, 0.8, 0xd9d0b2],
      hedges: [[3.5, 4.7, 0.9, 1.2]],
    }],
    [-8610.81, side(0xd9d0b2)],
    [-8614.44, side(0xd9d0b2)],
    [-8601.48, side(0xd9d0b2)],
  ],
  '0050790': [
    [-8599.83, {
      wall: 0xe2d592, trim: 0x4e362e, sash: 0xd8d6cf, door: 0x553830, frame: 0xe6dba0, garage: 2.8, grid: [4, 6], jut: [-0.05, 4.3],
      windows: [[1.9, 1.8], [2.6, 1.8]], mid: [2.15, 6.6],
      slabs: [[-0.06, 4.31, 2.98, 0.95, 0.37, 0x4e362e], [-0.06, 4.31, 2.34, 0.11, 0.39, 0xe6dba0],
        [-0.06, 4.31, 2.72, 0.11, 0.39, 0xe6dba0], [1.9, 2, 2.6, 0.26, 0.39, 0xe6dba0], [2.2, 2.3, 2.6, 0.26, 0.39, 0xe6dba0],
        [4.35, 9.1, 3.05, 0.22, 0.7, 0x4e362e], [4.5, 9, 0.48, 0.3, 0.05, 0x4e362e], [0.1, 0.26, 5.7, 2.7, 0.32, 0x4e362e, 0.16],
        [4, 4.16, 5.7, 2.7, 0.32, 0x4e362e, 0.16],
        [8.3, 8.44, 5.7, 2.7, 0.5, 0x4e362e, 0.14], [8.7, 8.84, 5.7, 2.7, 0.5, 0x4e362e, 0.14]],
      plants: [8.3],
    }],
    [-8593.36, side(0xe2d592)],
    [-8603.88, side(0xe2d592)],
    [-8591.24, side(0xe2d592)],
  ],
  '0050935': [
    [-8589.7, box({
      wall: 0xc6c5ac, trim: 0x8a7d70, sash: 0xe2e2de, door: 0xb2a598, frame: 0xd6d3bd, bare: true, tile: 0x8c7f78, end: 0xcfcccb,
      rake: 0x8a7d70, at: 5.95, garage: 2.8, grid: [4, 5], mid: [5.95, 5.95],
      peak: [6.05, 4.9, 1.5], cut: [-3.85, 1.2, 3], slope: 2, spread: [0.3, 0], turn: 0, more: [[1.95, 3.55, 2.1, 1.85]],
      panels: [[0, 3.85, 0xd2cac6]], joints: [[0, 3.85, 0.3, 0xb4aca8]],
      slabs: [[4.9, 7, 2.75, 0.5, 0.3, 0xcfceb6], [3.85, 8.25, 3.06, 0.14, 0.12, 0xb2b198]], stacks: [[1.5, 1.05, -2.2, 1.4, 0.9]],
      plants: [0.3, 1.6, 2.7, 3.6],
    }, 1.75, 1.65)],
    [-8590.65, low(0xd2cac6, 3, 1.2)],
    [-8581.6, side(0xc6c5ac)],
    [-8593.1, side(0xc6c5ac)],
  ],
  '0048672': [
    [-8580.37, box({
      wall: 0xdcd8e2, trim: 0x9dbce0, sash: 0x8fb2da, door: 0xdcdde8, frame: 0x9dbce0, fascia: 0x9dbce0, at: 7.1, garage: 2.1,
      grid: [4, 5], mid: [6.95, 6.95], cut: [-5.4, 0.75, 3.2], more: [[3.1, 3.3, 2.6, 2.1]],
      slabs: [[5.3, 9, -0.05, 0.22, 0.6, 0x9dbce0, 1.3], [5.5, 8.7, 3, 0.75, 0.1, 0xdcd5e0]], stacks: [[0.6, 1, -1.4, 2, 0]],
      alley: [-1.35, -0.1, 0x8a8480],
      plants: [0.5, 3.3, 4.2, 4.9, 5.6],
    }, 2.1, 1.65)],
    [-8582.5, low(0xdcd8e2, 3.2, 0.75)],
    [-8571.74, side(0xdcd8e2)],
  ],
  '0065092': [
    [-8569.63, {
      wall: 0xdcdec8, trim: 0xa9b48f, sash: 0xeceee2, door: 0xb6c2a4, frame: 0xe8ead8, fascia: 0xa9b48f, hip: true, pitch: 1.3,
      tile: 0x5d6062, garage: 2.7, grid: [4, 5], jut: [-0.05, 8.05],
      windows: [[1.9, 1.6], [2.5, 1.7]], mid: [1.9, 5.9],
      slabs: [[3.95, 4.05, 2.95, 2.95, 0.38, 0xa9b48f], [3.25, 4, 2.95, 0.5, 0.7, 0xa9b48f], [7.3, 8.1, 2.95, 0.5, 0.7, 0xa9b48f]],
      brick: 0x8e4a3e, stacks: [[1.4, 0.9, -2.4, 2.4, 1.3]], plants: [0.2, 7.7],
    }],
    [-8570.81, side(0xdcdec8)],
    [-8570.43, side(0xdcdec8)],
    [-8561.63, side(0xdcdec8)],
  ],
  '0055278': [
    [-8560.17, {
      wall: 0xdcd0a8, trim: 0xf0ece0, door: 0xe4dcb8, frame: 0xf0ece0, lights: 0x26282a, garage: 2.8, grid: [4, 5],
      windows: [[2.5, 1.7], [2.9, 1.7]], mid: [2.35, 6.2],
      slabs: [[-0.1, 8.7, 3.15, 0.34, 0.5, 0xf0ece0], [-0.15, 2.3, 2.72, 0.24, 0.66, 0xf0ece0], [0.1, 0.2, 2.9, 2.9, 0.42, 0xf0ece0, 0.1],
        [0.4, 0.5, 2.9, 2.9, 0.42, 0xf0ece0, 0.1],
        [7.9, 8, 2.9, 2.9, 0.42, 0xf0ece0, 0.1], [8.3, 8.4, 2.9, 2.9, 0.42, 0xf0ece0, 0.1], [2.4, 4.5, 0.32, 0.1, 1, 0xf0ece0, 1],
        [4.25, 4.35, 2.9, 2.9, 0.1, 0xcfbf92]],
      brick: 0xb89c7c, hedges: [[7.7, 8.9, 1.9, 0.5]], plants: [4.3],
    }],
    [-8557.51, side(0xdcd0a8)],
    [-8551.66, side(0xdcd0a8)],
  ],
  '0061097': [
    [-8549.75, {
      wall: 0xcfc49e, upper: 0xded9b4, lower: 0xd9d2ac, trim: 0x8f7c6c, sash: 0xe6e4da, door: 0x958a84, frame: 0x8f7c6c, fascia: 0x8f7c6c,
      hip: true, pitch: 0.9, tile: 0x5b5654, garage: 2.6, grid: [4, 5, 0, 0x857b75],
      jut: [-0.05, 4.05], windows: [[2.8, 1.7], [2.4, 1.45]], mid: [1.95, 6.05], belt: [0x8f7c6c, 0.2], balcony: [6.15, 4.1, 0x8f7c6c],
      slabs: [[4.5, 4.6, 2.9, 2.9, 0.78, 0xcfc49e, 0.1], [7.95, 8.05, 2.9, 2.9, 0.78, 0xcfc49e, 0.1]],
      stacks: [[0.9, 0.9, -1.6, 2.4, 0.7]], hedges: [[3.4, 4.6, 1.7, 0.5]], plants: [8.1],
    }],
    [-8543.28, side(0xcfc49e)],
    [-8541.98, side(0xcfc49e)],
  ],
  '0058508': [
    [-8540.98, {
      wall: 0x384e6c, upper: 0xdfe3df, trim: 0x384e6c, sash: 0xe6e8ea, door: 0x4c668c, frame: 0xe2e6ea, lights: 0x1c222c, fascia: 0x384e6c,
      garage: 2.6, grid: [4, 5, 1], jut: [-0.05, 3.9], windows: [[2.3, 1.65], [2, 1.5]], mid: [1.55, 5.7],
      slabs: [[-0.06, 3.91, 1.1, 0.03, 0.36, 0xb4bab8], [-0.06, 3.91, 1.75, 0.03, 0.36, 0xb4bab8],
        [-0.06, 3.91, 0.55, 0.03, 0.36, 0xb4bab8], [4.5, 6.9, 2.45, 0.1, 0.4, 0xe2e6ea], [4.8, 4.9, 2.75, 0.3, 0.2, 0xe2e6ea],
        [5.65, 5.75, 2.75, 0.3, 0.2, 0xe2e6ea], [6.5, 6.6, 2.75, 0.3, 0.2, 0xe2e6ea], [-0.35, 4.1, 0.2, 0.3, 0.75, 0x384e6c, 1]],
      stacks: [[-0.3, 0.8, -1, 0, 0.8]], flue: 0xdfe3df, alley: [-1.35, -0.1, 0x8a8480, 0.4, 0xdfe3df], plants: [0.3, 8],
    }],
    [-8530.49, side(0x384e6c)],
    [-8534.16, side(0x384e6c)],
  ],
  '0063945': [
    [-8532.89, {
      wall: 0xd29080, upper: 0xd8d6bc, lower: 0xd8d6bc, trim: 0xd8d6bc, sash: 0xe8e8e0, door: 0xd29280, frame: 0xc4745f, fascia: 0x8f6a56,
      rake: 0x8f6a56, end: 0xd29080, hip: true, pitch: 1.2, tile: 0x7b6156,
      garage: 2.7, jut: [-0.05, 4.25], windows: [[2.1, 1.6], [1.5, 1.6]], mid: [2.05, 6.3], peak: [2, 4.4, 1.1], shutters: 0xa9ab86,
      plain: -1, leaf: 0.5, brick: 0x7c4a42, stacks: [[3.3, 0.9, -3, 2.4, 1.4]],
      slabs: [[5.3, 7.3, 2.5, 0.1, 0.4, 0xa85446], [5.5, 5.62, 2.75, 0.26, 0.24, 0xa85446], [6.95, 7.07, 2.75, 0.26, 0.24, 0xa85446]],
    }],
    [-8527.08, { ...side(0xc98575), lower: 0xd8d6bc, garage: false }],
    [-8519.44, side(0xd29080)],
  ],
  '0076496': [
    [-8526.47, box({
      wall: 0xddd9c4, trim: 0xeeece2, door: 0xddd9c4, garage: false, blank: 1, cut: [5.2, 0.75, 5.9], more: [[1.3, 3.2, 2.1, 2]],
      slabs: [[-0.02, 4.82, 3.95, 0.12, 0.09, 0x7c4e46], [3.3, 3.38, 3.85, 3.05, 0.12, 0xeeece2], [3.65, 3.73, 3.85, 3.05, 0.12, 0xeeece2],
        [3.97, 4.05, 3.85, 3.05, 0.12, 0xeeece2], [0.02, 0.1, 3.85, 3.05, 0.12, 0xeeece2]],
      joints: [],
    }, 1, 1)],
    [-8524.17, low(0xddd9c4, 3.1, 0.75)],
    [-8521.8, box({
      wall: 0xddd9c4, trim: 0xeeece2, door: 0xe6e6de, frame: 0xeeece2, at: 1.75, garage: 2.5, grid: [4, 5, 1, 0xd8d8d0], lights: 0x3a4044,
      mid: [2.2, 2.2], flank: [3.2, 0.8],
      slabs: [[0.9, 3.7, 2.55, 0.1, 0.4, 0xeeece2], [1, 3.6, 2.68, 0.13, 0.36, 0xeeece2, 0.04]], plants: [3.5],
    }, 2.15, 1.6)],
    [-8512.03, low(0xddd9c4, 5.9, 0.75)],
    [-8520.01, side(0xddd9c4)],
  ],
  '0064177': [
    [-8521.61, box({
      wall: 0x98a594, lower: 0xa3a596, trim: 0xbcbba9, door: 0x98a594, block: 0x98a594, end: 0xaeb2a0, rake: 0x6f7468, tile: 0x6a6b66,
      garage: false, blank: 1, bare: true, cut: [5, 0.95, 1.6],
      peak: [2.35, 5, 1.25], more: [[2.35, 3.15, 2.5, 1.8]], joints: [[0, 4.72, 0.26, 0x869282]], attic: [0.05, 4.65, 1.6, 7.5, 1.75],
      loft: 1.15, third: [[1.3, 1.35]],
      panels: [[0, 0.14, 0xbcbba9], [4.58, 0.14, 0xbcbba9]],
      slabs: [[-0.02, 4.74, 5.9, 2.35, 0.03, 0xa3a596, 0.02], [-0.02, 4.74, 3.5, 0.1, 0.08, 0xbcbba9]],
      stacks: [[-0.25, 0.8, -2.6, 2.9, 3.4]], flue: 0x98a594,
      plants: [0.6, 1.5, 2.8, 4],
    }, 1, 1)],
    [-8519.71, low(0xa3a596, 3.1, 1)],
    [-8516.99, box({
      wall: 0xa3a596, trim: 0xbcbba9, door: 0x8a9080, frame: 0x8a8c7e, lights: 0x23282a, bare: true, tile: 0x6a6b66, end: 0xaeb2a0,
      rake: 0x6f7468, at: 1.6, garage: 2.7, grid: [4, 5, 1, 0x80867a], mid: [1.25, 1.25], peak: [1.7, 3.9, 1],
      flank: [0.1, 1], slabs: [[-0.02, 3, 2.95, 0.5, 0.4, 0xa3a596]],
    }, 1.6, 1.8)],
    [-8506.53, low(0x98a594, 2, 1)],
    [-8515.57, side(0xa3a596)],
  ],
  '0061170': [
    [-8518.52, {
      wall: 0xd2beac, trim: 0xd8bfa8, sash: 0xe6e0d8, door: 0xc8b6a4, frame: 0xbaa898, fascia: 0xdccab8, garage: 2.7, grid: [4, 5, 0],
      jut: [-0.05, 4.1], windows: [[2.5, 2], [2.9, 1.9]], mid: [1.75, 5.85],
      courses: [0.27, 0xb8a696, -1],
      slabs: [[3.9, 8.25, 2.2, 0.06, 0.78, 0xd8bfa8, 0.06], [3.9, 8.25, 2.5, 0.06, 0.78, 0xd8bfa8, 0.06],
        [3.9, 8.25, 2.78, 0.06, 0.78, 0xd8bfa8, 0.06], [3.9, 8.25, 3.02, 0.14, 0.82, 0xd8bfa8],
        [3.95, 4.05, 2.9, 2.9, 0.78, 0xd8bfa8, 0.1], [7.55, 7.65, 2.9, 2.9, 0.78, 0xd8bfa8, 0.1],
        [8.05, 8.15, 2.9, 2.9, 0.78, 0xd8bfa8, 0.1], [-0.35, 4.15, 0.2, 0.3, 0.75, 0xdccab8, 1]],
      hedges: [[-0.3, 0.5, 0.8, 1.9], [3.5, 4.5, 0.8, 2.4]],
    }],
    [-8501.89, side(0xd2beac)],
    [-8515.17, side(0xd2beac)],
  ],
  '0059342': [
    [-8515.03, {
      wall: 0xb8bebc, lower: 0x7b92b4, trim: 0xe8eaec, door: 0x889fc2, frame: 0xe8eaec, lights: 0x1e242e, tile: 0x4c5058, end: 0x7b92b4,
      rake: 0xeef0f2, gable: 0, garage: 2.8, grid: [4, 5, 1], jut: [-0.05, 4.8],
      windows: [[3, 1.75], [2.4, 1.5]], mid: [2.5, 6.45], peak: [2.4, 5.1, 1.05],
      slabs: [[-0.06, 4.81, 3.08, 0.16, 0.44, 0x7b92b4], [3.95, 4.25, 1, 0.3, 0.36, 0x7b92b4]],
      stacks: [[-0.3, 0.8, -0.4, 0, 1]], flue: 0x7b92b4, alley: [-1.35, -0.1, 0x6e6a68, 0.7], plants: [0.4, 4.1, 8],
    }],
    [-8498.01, side(0xb8bebc)],
    [-8513.45, side(0xb8bebc)],
  ],
  '0064059': [
    [-8514.18, {
      wall: 0xd6d4cc, upper: 0x40603f, trim: 0xe6e4de, glass: 0x6a605c, door: 0xdcdcdc, frame: 0x4c6b48, lights: 0x23282a,
      fascia: 0xdcdad2, hip: true, pitch: 0.9, tile: 0x5a5d60, garage: 2.7, grid: [4, 5, 1, 0xc2c2c2],
      jut: [-0.05, 4.15, true], windows: [[2.4, 1.5], [1.95, 1.75]], mid: [1.5, 5.95], shutters: 0x4a6a49, plain: -1, leaf: 0.55,
      courses: [0.25, 0x324e33, -1],
      slabs: [[-0.15, 2.9, 2.35, 0.14, 0.65, 0xe6e4de], [0.3, 0.42, 2.62, 0.3, 0.5, 0xe6e4de], [1.2, 1.32, 2.62, 0.3, 0.5, 0xe6e4de],
        [2.1, 2.22, 2.62, 0.3, 0.5, 0xe6e4de], [-0.1, 3.95, 3.02, 0.14, 0.42, 0xe6e4de]],
      stacks: [[-0.3, 0.9, -1.2, 0, 1.2, 0.65]], alley: [-1.35, -0.1, 0x8a7f78], plants: [0.1, 4.05],
    }],
    [-8496.68, side(0xd6d4cc)],
    [-8513.79, side(0xd6d4cc)],
  ],
  '0074657': [
    [-8513.8, box({
      wall: 0xccc4b0, trim: 0xd8ceb4, sash: 0x2d4590, glass: 0x8a8c94, door: 0xccc4b0, garage: false, blank: 1, bare: true, tile: 0x6b6a6c,
      rake: 0xd8ceb4, cut: [5.2, 1, 5.9], peak: [2.4, 5.3, 1.1],
      more: [[2, 3.45, 2.4, 2]], joints: [[0, 0.65, 0.45, 0xa69e8c], [4.2, 0.68, 0.45, 0xa69e8c]],
      slabs: [[0.5, 3.6, 3.72, 0.12, 0.35, 0xd8ceb4], [0.9, 1, 3.95, 0.24, 0.24, 0xd8ceb4], [2, 2.1, 3.95, 0.24, 0.24, 0xd8ceb4],
        [3.1, 3.2, 3.95, 0.24, 0.24, 0xd8ceb4], [2.2, 2.6, 0.5, 0.4, 0.36, white, 0.05]],
      stacks: [[-0.3, 0.8, -1, 1.5, 0]], alley: [-1.35, -0.1, 0x8a8078], plants: [0.5, 1.7, 3],
    }, 1, 1)],
    [-8514.27, low(0xccc4b0, 2.8, 1)],
    [-8511.77, box({
      wall: 0xccc6b4, trim: 0xd8ceb4, sash: 0x2d4590, glass: 0x8a8c94, door: 0xdadbdd, frame: 0x2d4590, lights: 0x2f4a86, fascia: 0xd8ceb4,
      hip: true, pitch: 1, tile: 0x6b6a6c, spread: [0.5, 0], at: 1.8, garage: 2.7, grid: [4, 5, 1, 0xb9bbc2],
      mid: [1.7, 1.7], balcony: [1.75, 2.9, iron], courses: [0.25, 0xb0a78e], flank: [3.4, 1.05],
    }, 1.75, 2.05)],
    [-8497.51, low(0xccc4b0, 5.9, 1)],
    [-8512.14, side(0xccc4b0)],
  ],
  '0073575': [
    [-8515.14, box({
      wall: 0xc6b598, trim: 0xd9cfb6, sash: 0xe2dac4, door: 0xc6b598, garage: false, blank: 1, cut: [5.4, 0.6, 5.9],
      more: [[2.25, 3, 2.5, 2]],
      slabs: [[2.6, 3.9, 3.35, 0.1, 0.3, 0xd9cfb6], [-0.02, 5.12, 3.4, 0.03, 0.02, 0xa99a80]],
      stacks: [[1.4, 1, -2, 2.2, -0.3], [-0.3, 0.8, -1, 1.5, 0.1]], alley: [-1.35, -0.1, 0x8a7f74], plants: [0.8, 1.6],
    }, 1, 1)],
    [-8515.7, low(0xc6b598, 3.4, 0.6)],
    [-8512.66, box({
      wall: 0xc4b492, trim: 0xd9cfb6, sash: 0xe2dac4, door: 0xcabb9e, frame: 0xe2dac4, lights: 0x1e2022, at: 1.7, garage: 2.7,
      grid: [4, 5, 1, 0xb5a78c], mid: [1.55, 1.55], flank: [2.8, 0.65],
      slabs: [[0.3, 2.9, 2.42, 0.1, 0.4, 0xe2dac4], [0.5, 0.6, 2.62, 0.2, 0.3, 0xe2dac4], [1.5, 1.6, 2.62, 0.2, 0.3, 0xe2dac4],
        [2.6, 2.7, 2.62, 0.2, 0.3, 0xe2dac4]],
    }, 1.95, 1.5)],
    [-8498.43, low(0xc6b598, 5.9, 0.6)],
    [-8513.04, side(0xc6b598)],
  ],
  '0095047': [
    [-8516.49, {
      wall: 0x8c8d8e, upper: 0xc4ccc2, trim: 0xe6e8e6, door: 0x9a9a99, frame: 0xe6e8e6, fascia: 0x6e3d3a, hip: true, flush: 0, pitch: 1.3,
      tile: 0x3b3532, garage: 2.7, grid: [4, 5], jut: [-0.05, 4],
      windows: [[2.3, 1.65], [1.5, 1.9]], mid: [1.95, 5.8], belt: [0xe6e8e6, 0.2],
      slabs: [[4, 7.95, 2.2, 0.07, 0.78, white, 0.07], [4, 7.95, 2.5, 0.07, 0.78, white, 0.07], [4, 7.95, 2.78, 0.07, 0.78, white, 0.07],
        [3.95, 8, 3.04, 0.16, 0.82, white], [4, 4.12, 2.9, 2.9, 0.78, white, 0.12], [7.45, 7.57, 2.9, 2.9, 0.78, white, 0.12],
        [7.82, 7.94, 2.9, 2.9, 0.78, white, 0.12]],
      brick: 0x7c4c44, stacks: [[-0.3, 0.9, -0.8, 0, 1.3, 0.7]], flue: 0x8c8d8e, alley: [-1.35, -0.1, 0x7a7470],
    }],
    [-8501.18, side(0x8c8d8e)],
    [-8517.41, side(0x8c8d8e)],
  ],
  '0083317': [
    [-8517.82, {
      wall: 0x8c7868, lower: 0x98998a, trim: 0x6a3438, sash: 0xe6e4de, door: 0xaa9e92, frame: 0x6e3a3e, fascia: 0x6a3438, garage: 2.7,
      grid: [4, 5, 0, 0xbcb2a6], jut: [-0.05, 4.15], windows: [[2.5, 1.8], [2.6, 1.6]], mid: [2, 6.15],
      belt: [0x6a3438, 0.1],
      slabs: [[0.45, 0.68, 2.3, 1.8, 0.37, 0xc9c9b8], [3.32, 3.55, 2.3, 1.8, 0.37, 0xc9c9b8], [0.3, 3.6, 2.68, 0.08, 0.62, 0x746252, 0.3],
        [0.3, 3.6, 2.45, 0.05, 0.62, 0x746252, 0.05],
        [-0.35, 4.4, 0.2, 0.28, 0.75, 0x6a3438, 1]],
      brick: 0xa89a90, alley: [-1.35, -0.1, 0x8a8480], plants: [3.9, 8],
    }],
    [-8502.07, side(0x8c7868)],
    [-8518.11, side(0x8c7868)],
  ],
  '0093455': [
    [-8518.49, {
      wall: 0xc0bfae, upper: 0xacbfab, lower: 0xbfcfbc, trim: 0xe0e6da, door: 0xdde3d8, frame: 0xa8b4a4, lights: 0x1e2426,
      fascia: 0xe0e6da, rake: 0xe0e6da, end: 0xb6c6b4, hip: true, pitch: 1.4, tile: 0x70757a,
      garage: 2.6, grid: [4, 5, 1], jut: [-0.05, 4.5, true], windows: [[2.9, 1.6], [2, 1.35]], mid: [2.25, 6.1], peak: [2.2, 4.8, 1.35],
      courses: [0.28, 0x95a895, -1], belt: [0xe0e6da, 0.16],
      slabs: [[4.55, 7.95, 2.62, 0.14, 0.3, 0xe0e6da], [4.65, 4.73, 2.6, 2.6, 0.2, 0xe0e6da, 0.08],
        [4.9, 4.98, 2.6, 2.6, 0.2, 0xe0e6da, 0.08], [7.3, 7.38, 2.6, 2.6, 0.2, 0xe0e6da, 0.08],
        [7.55, 7.63, 2.6, 2.6, 0.2, 0xe0e6da, 0.08], [2.16, 2.24, -0.95, 0.5, 0.67, 0xe0e6da, 0.04],
        [1.9, 2.5, -0.66, 0.06, 0.67, 0xe0e6da, 0.04]],
      stacks: [[-0.3, 0.9, -0.9, 0, 1.3, 0.7]], flue: 0xb6c6b4, alley: [-1.35, -0.1, 0x8a9088],
      hedges: [[-0.1, 0.5, 1, 1.9], [3.7, 4.7, 1, 2.6], [7.3, 8.2, 1, 2.5]],
    }],
    [-8503.22, side(0xc0bfae)],
    [-8519.07, side(0xc0bfae)],
  ],
  '0029133': [
    [-8519.68, box({
      wall: 0x8fa3a6, trim: 0xe2e2da, door: 0x8fa3a6, glass: 0xb4c2c2, garage: false, blank: 1, bare: true, cut: [10, 0.8], tile: 0x7a6a5c,
      rake: 0xe2e2da, peak: [3, 6.3, 0.75],
      more: [[3.1, 3.2, 3.7, 1.9], [7.5, 3.1, 2.7, 1.75]],
      slabs: [[6.1, 9.7, 0.85, 0.2, 0.5, 0xe2e2da], [-0.3, 6.3, 0.72, 0.16, 0.5, 0xe2e2da]], plants: [0.6, 1.5, 3.2, 4.6, 6.2, 7.3, 8.6],
    }, 1, 1)],
    [-8520.02, {
      wall: 0x8fa3a6, trim: 0xe2e2da, door: 0xd8cba4, frame: 0xe2e2da, fascia: 0xe2e2da, garage: 2.5, single: 1, at: 11.6, blank: 0,
      cut: [-9.3, 0.8, 9.4], hip: true, pitch: 1.2, tile: 0x8a6a54,
      windows: [[1, 1], [1, 1]], more: [[6, 2.55, 2.6, 1.15], [10.6, 1.9, 1.3, 1.35], [12.6, 1.9, 1.3, 1.35], [17, 1.9, 2, 1.15]],
      jut: [9.3, 14.5],
      slabs: [[2.4, 2.55, 5.2, 4.3, 0.08, 0x6a7678]], doors: [[8.5, 0x4a3c34, 6]], steps: 0xd8c486,
      hedges: [[0.8, 7.4, 1.6, 1.3], [14.8, 17.4, 2, 2.4]],
    }],
    [-8500.2, low(0x8fa3a6, 9.3, 0.8)],
    [-8501.29,
      box({ wall: 0x8fa3a6, trim: 0xe2e2da, door: 0x8fa3a6, fascia: 0xe2e2da, garage: false, blank: 1, more: [[6.7, 1.65, 2.1, 1.25]] }, 1,
        1)],
  ],
  // Lakeshore Drive, the outer side of the same bend, 391 on the corner of
  // Lancaster Lane to 495 by Ocean Avenue: twenty-eight houses. 475 to 495 from
  // the side camera of 2016, the rest from the panoramas of September 11, 2024
  // and October 16, 2025 along Lake Merced Boulevard, 20 to 35 m from the walls
  // and partly through the trees between the two roads.
  '0085258': [
    [-8620.3, box({
      wall: 0x5b9fe0, trim: 0x74b0ea, sash: 0x3c4450, door: 0x5b9fe0, garage: false, bare: true, tile: 0x6f6a68, end: 0x4b5864,
      rake: 0x6a6664, mid: [2.9, 2.9], saddle: [-0.2, 5.1, 7, 1.15, 0],
      slabs: [[-0.02, 4.9, 2.75, 0.14, 0.08, 0x4684c2]], courses: [0.3, 0x4f8fcc],
      stacks: [[0.3, 0.9, -2.4, 2, 1.6], [3, 0.8, -6, 2, 1.9]], plants: [0.8, 2.2, 3.9],
    }, 1.9, 1.7)],
    [-8623.8, box({
      wall: 0x5b9fe0, trim: 0x74b0ea, door: 0x5b9fe0, garage: false, blank: 1, hip: true, pitch: 1.5, tile: 0x6f6a68, fascia: 0x74b0ea,
      spread: [4.6, 0], doors: [[1.3, 0x3a4a5c, 4]], steps: 0x9a9690,
    }, 1, 1)],
    [-8627.14, box({ wall: 0x5b9fe0, trim: 0x74b0ea, door: 0x5b9fe0, garage: false, blank: 1, bare: true }, 1, 1)],
    [-8614.51, side(0x5b9fe0)],
    [-8622.33, side(0x5b9fe0)],
  ],
  '0054230': [
    [-8609.99, {
      wall: 0x7ea0d2, trim: 0xd8e2f0, sash: 0xb8cbe6, glass: 0xa4a8a0, door: 0x94b0dc, frame: 0xd8e2f0, lights: 0x46587a, fascia: 0xbccde6,
      garage: 2.9, grid: [4, 5], jut: [-0.05, 4.45], windows: [[2.7, 1.75], [2.4, 1.6]], mid: [2.5, 6.7],
      slabs: [[-0.06, 4.46, 2.96, 0.1, 0.42, 0xd8e2f0], [-0.06, 4.46, 2.66, 0.1, 0.42, 0xd8e2f0], [4.45, 8.95, 3.02, 0.12, 0.34, 0xd8e2f0],
        [4.55, 4.67, 5.6, 2.55, 0.26, 0x6a8cc2, 0.12], [8.45, 8.57, 5.6, 2.55, 0.26, 0x6a8cc2, 0.12],
        [-0.35, 4.7, 0.2, 0.28, 0.75, 0xbccde6, 1]],
      brick: 0x7c4a44, stacks: [[-0.3, 1, -1.2, 0, 1.2]], flue: 0xa9bccc, alley: [-1.3, -0.1, 0x8a8c94],
    }],
    [-8618.19, side(0x7ea0d2)],
    [-8604.63, side(0x7ea0d2)],
  ],
  '0061778': [
    [-8599.67, {
      wall: 0x7c7b80, trim: 0x8c898e, sash: 0x5c5a62, glass: 0xa8b0b2, door: 0xb4b6ba, frame: 0x5a585e, fascia: 0x6a625c, hip: true,
      flush: -1, pitch: 2, tile: 0x66594e, garage: 2.7, jut: [-0.05, 4.1],
      windows: [[2.9, 1.7], [2.6, 1.6]], mid: [2.05, 6.1], stacks: [[-0.1, 0.9, -1.2, 0, 2.3]], plants: [0.1, 3.95, 7.8],
    }],
    [-8607.32, side(0x7c7b80)],
    [-8594.86, side(0x7c7b80)],
  ],
  '0063160': [
    [-8588.82, {
      wall: 0x6e7076, trim: 0x84868c, sash: 0x3a3e46, glass: 0xa4b2b8, door: 0x46403e, frame: 0x34302f, fascia: 0x55575c, hip: true,
      pitch: 1.3, tile: 0x66615e, garage: 2.9, jut: [-0.05, 4.2],
      windows: [[2.6, 1.5], [2.5, 1.5]], mid: [2.2, 6.2], belt: [0x84868c, 0.16], brick: 0x8b8680, stacks: [[-0.2, 0.9, -1.4, 0, 1.6]],
      flue: 0x8c8f94, plants: [0.2, 7.9],
    }],
    [-8596.86, side(0x6e7076)],
    [-8585.28, side(0x6e7076)],
  ],
  '0096116': [
    [-8578, {
      wall: 0xe4dcc4, trim: 0xe8e2d0, glass: 0x7a8488, door: 0xe0dac6, frame: 0xcfc6ac, lights: 0x2c2826, fascia: 0xd8cfb6, hip: true,
      pitch: 2.4, tile: 0x64443e, garage: 2.7, grid: [4, 4, 1, 0xc8c2b0], vault: 0.2, jut: [-0.05, 4.9],
      windows: [[2.4, 1.7], [1, 2]], mid: [2.8, 6.4], arches: [[2.7, 1.7, 0.9]], end: 0xe4dcc4, rake: 0xe8e2d0, balcony: [6.45, 3, iron],
      belt: [0xd6ccb0, 0.14],
      joints: [[0, 0.75, 0.42, 0xbdb498], [4.15, 0.72, 0.42, 0xbdb498], [7.4, 0.68, 0.42, 0xbdb498]], attic: [-1.35, 8.1, 5.3, 8.4, 2.2],
      block: 0xddd2ac,
      slabs: [[-1.36, 0, 0.6, 0.65, -5.3, 0xddd2ac, 8]], alley: [-1.35, -0.1, 0x9a907c], stacks: [[0.7, 0.8, -3, 2.4, 1.6]], plants: [-1.6],
    }],
    [-8585.9, side(0xe4dcc4)],
    [-8575.27, side(0xe4dcc4)],
  ],
  '0078846': [
    [-8566.66, {
      wall: 0xa39c9a, trim: 0x8d8280, sash: 0xaaa09e, door: 0x9c9290, frame: 0xb2a8a6, fascia: 0x8f8684, garage: 2.9, jut: [-0.05, 4.55],
      windows: [[2.9, 1.6], [2.7, 1.6]], mid: [2.25, 6.5],
      slabs: [[-0.35, 2.5, 3, 0.4, 0.75, 0x9a908e], [-0.35, 4.8, 0.2, 0.28, 0.75, 0x8f8684, 1], [-0.1, 8.6, 3.06, 0.12, 0.38, 0x8d8280],
        [4.65, 4.77, 3.05, 3, 0.1, 0x8d8280], [0.5, 0.62, 2.95, 2.95, 0.39, 0xb2a8a6, 0.06]],
      brick: 0x9b7d68, stacks: [[1.2, 1, -2, 2.4, 0.9], [4.9, 0.35, -4, 2.6, 0.9]], alley: [-1.3, -0.1, 0x7e7674],
    }],
    [-8575.03, side(0xa39c9a)],
    [-8565.22, side(0xa39c9a)],
  ],
  '0095911': [
    [-8556.25, {
      wall: 0xd9d2cc, trim: 0xe2dcd6, sash: 0x30323a, glass: 0x8a98a4, door: 0xc8bead, frame: 0xd2c8b6, lights: 0x3b3a38, fascia: 0xcfc8c2,
      rake: 0xe2dcd6, end: 0xd2ccc4, hip: true, flush: 0, pitch: 1.9, tile: 0x68625c,
      garage: 2.5, grid: [4, 4, 1, 0xb5ab9a], jut: [-0.05, 4.1], windows: [[2.5, 1.45], [2.4, 1.45]], mid: [2, 5.95],
      peak: [2.05, 4.5, 1.3], belt: [0xb8b0aa, 0.08], slabs: [[-0.06, 4.11, 2.05, 0.05, 0.37, 0xa8a09a]], brick: 0x7a5044,
      stacks: [[-0.25, 1, -1.2, 0, 2.1, 0.8]], alley: [-1.3, -0.1, 0x7e7670],
    }],
    [-8564.11, side(0xd9d2cc)],
    [-8555.09, side(0xd9d2cc)],
  ],
  '0078822': [
    [-8544.76, {
      wall: 0xc2aa98, trim: 0xded4c8, sash: 0xe8e2da, door: 0x35322f, frame: 0xd8c6b4, fascia: 0xd6ccc0, garage: 2.9, jut: [-0.05, 4.6],
      windows: [[2.9, 1.75], [2.3, 1.5]], mid: [2.4, 6.6],
      slabs: [[5.1, 8.1, 2.6, 0.13, 0.35, 0xe8e2da], [-0.35, 4.85, 0.2, 0.28, 0.75, 0xd6ccc0, 1]], stacks: [[-0.3, 1, -1.4, 0, 1.2]],
      alley: [-1.3, -0.1, 0x8a7a6c], plants: [0.1, 4.4],
    }],
    [-8553.29, side(0xc2aa98)],
    [-8544.93, side(0xc2aa98)],
  ],
  '0046811': [
    [-8533.94, box({
      wall: 0x9c5248, trim: 0x80463c, sash: 0xe6d8d2, glass: 0x9aa6a4, door: 0x9c5248, frame: 0xe6d8d2, bare: true, tile: 0x6e7270,
      end: 0x3e4a48, rake: 0x2e3a3a, shutters: 0x2e3a3c, leaf: 0.55, at: 6.35, garage: 2.9, grid: [5, 5], mid: [6.3, 6.3], plain: 1,
      cut: [-4.7, 1.4, 3], slope: 1.8, spread: [0.35, 0], turn: 0, peak: [6.7, 4.6, 1.2], balcony: [6.35, 3.3, iron],
      more: [[2.15, 3.85, 2, 1.95]], stacks: [[0.4, 0.9, -2.4, 1, 1], [4.2, 0.8, -4.3, 2, 1]],
      slabs: [[0.55, 1.07, 3.85, 1.95, 0.05, 0x2e3a3c], [3.23, 3.75, 3.85, 1.95, 0.05, 0x2e3a3c], [0.7, 3.6, 4.35, 0.14, 0.34, 0x80463c], ],
      hedges: [[0.3, 4.6, 0.9, 1]],
    }, 2.4, 2.05)],
    [-8534.41, low(0x9c5248, 3, 1.4)],
    [-8542.68, side(0x9c5248)],
  ],
  '0063688': [
    [-8521.29, box({
      wall: 0xaca87e, trim: 0xe6e0c8, sash: 0xe6e0c8, door: 0xa5a078, frame: 0x928e68, fascia: 0xe6e0c8, hip: true, pitch: 2.2,
      tile: 0x4a3e3a, at: 6.3, garage: 2.9, mid: [6.35, 6.35], cut: [-4.2, 1.2, 3.2], slope: 2.5, spread: [0.3, 0], turn: 0,
      more: [[2.3, 3.55, 2.4, 1.85]],
      slabs: [[1, 3.6, 4.5, 0.75, 0.3, 0xddd6bc], [1.1, 2.2, 4.42, 0.6, 0.32, 0x908c6a], [2.4, 3.5, 4.42, 0.6, 0.32, 0x908c6a],
        [5, 7.7, 3, 0.95, 0.5, 0xaca87e], [5.3, 7.4, 2.2, 0.1, 0.55, 0xe6e0c8],
        [-0.1, 4.2, 1.28, 0.12, 0.3, 0xe6e0c8], [4.2, 8.6, 0.16, 0.12, 0.3, 0xe6e0c8]],
      stacks: [[0.1, 0.9, -1.2, 0.5, 2]], hedges: [[0.2, 4.1, 0.9, 0.8]],
    }, 1.95, 1.4)],
    [-8524.82, low(0xaca87e, 3.2, 1.2)],
    [-8529.48, side(0xaca87e)],
  ],
  '0046446': [
    [-8507.58, box({
      wall: 0x4c4c50, trim: 0x8d8d8b, sash: 0xa2a29e, glass: 0x8a8470, door: 0x8fa09f, frame: 0x1e1f20, fascia: 0x8d8d8b, at: 2.1,
      garage: 2.7, grid: [3, 4], mid: [2.55, 2.55], cut: [4.9, 0.85, 4.5], more: [[6.3, 3.2, 2.5, 2]],
      slabs: [[1.7, 3.5, 2.3, 0.1, 0.3, 0x8d8d8b], [4.9, 7.8, 3.5, 0.1, 0.35, 0x8d8d8b], [-0.35, 4.3, -0.05, 0.22, 0.6, 0x8d8d8b, 1.3],
        [-0.05, 4.1, 3.05, 0.12, 0.25, 0x3a3a3e]], stacks: [[8.6, 1.1, -1, 0, 0.5]],
      hedges: [[4.2, 8.6, 0.9, 0.8]], plants: [0.1],
    }, 1.5, 1.3)],
    [-8515.65, { ...low(0x4c4c50, 1, 0.85), cut: [-4.5, 0.85] }],
    [-8515.62, side(0x4c4c50)],
  ],
  '0070109': [
    [-8497.42, {
      wall: 0xb7aa96, trim: 0xd0c6b2, sash: 0xcfc6b4, door: 0x9a8874, frame: 0x8a7a68, fascia: 0xc2b6a2, hip: true, pitch: 1.2,
      tile: 0x86807a, garage: 2.8, jut: [4.2, 8.25], windows: [[2.5, 1.6], [2.6, 1.6]], mid: [2, 6.3],
      brick: 0x9c6a50, stacks: [[6.8, 1, -3, 2.4, 1.3], [2.6, 0.5, -5, 2.4, 1.7], [8.45, 1, -1.8, 0, 0.2]], alley: [8.3, 9.4, 0x8a5a4c],
    }],
    [-8503.53, side(0xb7aa96)],
    [-8508.28, side(0xb7aa96)],
  ],
  '0063525': [
    [-8488.27, box({
      wall: 0x46565f, lower: 0x667b88, trim: 0xe0dcd4, door: 0xd9d6d2, frame: 0xe0dcd4, lights: 0x3a3c40, fascia: 0xc6ccce, hip: true,
      pitch: 1.3, tile: 0x7c7f80, spread: [0, 4.4], at: 1.85, garage: 2.5, mid: [1.85, 1.85],
      shutters: 0xe6ddd2, leaf: 0.7,
      slabs: [[0.6, 3.1, 2.3, 0.14, 0.35, 0x3c4a52], [0, 0.5, 5.7, 0.65, 0.16, 0xb38a64], [3.15, 3.55, 5.7, 0.65, 0.16, 0xb38a64]],
      courses: [0.27, 0x3c4b53],
    }, 1.4, 1.45)],
    [-8489.71, box({
      wall: 0x71848f, lower: 0x667b88, trim: 0xe0dcd4, door: 0xd9d6d2, frame: 0xe0dcd4, lights: 0x3a3c40, bare: true, tile: 0x7c7f80,
      end: 0x485964, rake: 0xc6ccce, at: 2.25, garage: 3, mid: [2.45, 2.45], jut: [-0.05, 4.85],
      peak: [2.4, 5.1, 1.1], slabs: [[3.95, 4.75, 5.7, 0.65, 0.16, 0xb38a64]], stacks: [[4.9, 1, -1.6, 0.4, 1.4]],
      alley: [4.9, 6.1, 0x6c7a84, 1],
    }, 3.2, 1.6)],
    [-8492.45, side(0x667b88)],
    [-8502.44, side(0x667b88)],
  ],
  '0040055': [
    [-8481.55, box({
      wall: 0xbccbd2, trim: 0xeef2f2, door: 0xeceeec, frame: 0xdde4e4, lights: 0x5a666c, fascia: 0xe2e8ea, at: 1.9, garage: 2.7,
      mid: [1.9, 1.9],
      slabs: [[-0.05, 3.85, 2.1, 0.07, 0.78, white, 0.07], [-0.05, 3.85, 2.4, 0.07, 0.78, white, 0.07],
        [-0.05, 3.85, 2.7, 0.07, 0.78, white, 0.07], [-0.05, 3.9, 3.06, 0.2, 0.84, white], [-0.02, 0.1, 2.9, 2.9, 0.78, white, 0.12],
        [0.42, 0.54, 2.9, 2.9, 0.78, white, 0.12], [3.3, 3.42, 2.9, 2.9, 0.78, white, 0.12], [3.7, 3.82, 2.9, 2.9, 0.78, white, 0.12],
        [-0.1, 3.9, -0.05, 0.2, 0.95, 0xe2e8ea]], plants: [-0.3, 3.7],
    }, 2.9, 2)],
    [-8482.52, box({
      wall: 0xbccbd2, trim: 0xeef2f2, door: 0xeceeec, frame: 0xdde4e4, lights: 0x5a666c, fascia: 0xe2e8ea, at: 2.1, garage: 2.8,
      mid: [2.3, 2.3], shutters: 0xeef2f2, leaf: 0.75, jut: [-0.05, 4.75],
      stacks: [[4.6, 1, -1.6, 0.4, 1.3]], alley: [4.8, 6, 0x7c8a90, 1], plants: [4.2],
    }, 1.5, 1.8)],
    [-8484.44, side(0xbccbd2)],
    [-8499.96, side(0xbccbd2)],
  ],
  '0068907': [
    [-8478.25, box({
      wall: 0xcf9e84, trim: 0xe6d2c2, sash: 0xf0e8de, glass: 0x4c4e50, door: 0xcda282, frame: 0xb88e6e, lights: 0xae9078, fascia: 0xe6cdb8,
      hip: true, pitch: 1.9, tile: 0x604a44, spread: [0, 4], at: 1.9, garage: 2.6, mid: [1.95, 1.95],
      slabs: [[0.5, 3.4, 2.85, 0.2, 0.3, 0xb98a6c], [3.5, 3.8, 5.6, 0.6, 0.4, 0x9a6a4a]],
    }, 2.5, 1.85)],
    [-8479.16, box({
      wall: 0xd6b09c, lower: 0xcf9e84, trim: 0xe6d2c2, sash: 0xf0e8de, glass: 0x4c4e50, door: 0xcda282, frame: 0xb88e6e, lights: 0xae9078,
      fascia: 0xe6cdb8, bare: true, at: 1.9, garage: 2.5, mid: [1.95, 1.95], jut: [-0.05, 4.05],
      courses: [0.26, 0xc08e74],
      slabs: [[-0.1, 4.15, -0.06, 0.12, 0.6, 0xe6cdb8, 0.9], [-0.06, 4.06, 3.02, 0.12, 0.42, 0xe6d2c2],
        [3.3, 3.9, 5.6, 0.6, 0.3, 0x9a6a4a]], alley: [4.1, 5.3, 0xa07458, 1],
    }, 2.35, 1.75)],
    [-8480.74, side(0xcf9e84)],
    [-8493.54, side(0xcf9e84)],
  ],
  '0064740': [
    [-8473.97, {
      wall: 0x8a8378, trim: 0xe2dfd6, door: 0xd6d0c0, frame: 0x55504a, lights: 0x1e1e1e, fascia: 0xe2dfd6, hip: true, flush: 0, pitch: 2.3,
      tile: 0x6a6a66, garage: 2.6, grid: [3, 4, 1], windows: [[2.6, 1.75], [2.4, 1.65]], mid: [2.05, 6],
      quoins: 0xe2dfd6, blocks: [0.35, 3.75], belt: [0xe2dfd6, 0.08],
      slabs: [[-0.02, 7.92, 2.45, 0.06, 0.06, 0xe2dfd6], [3.98, 4.06, 2.95, 2.95, 0.06, 0xe2dfd6]], brick: 0x8e4a40,
      alley: [8, 9.2, 0x76706a],
    }],
    [-8480.59, side(0x8a8378)],
    [-8489.47, side(0x8a8378)],
  ],
  '0064779': [
    [-8469.74, box({
      wall: 0x9a826c, trim: 0xe4e0d6, glass: 0x3e4244, door: 0xdcd8cc, frame: 0xe4e0d6, fascia: 0xe4e0d6, hip: true, pitch: 2.3,
      tile: 0x6a6c64, spread: [0, 4.4], at: 1.9, garage: 2.7, mid: [1.95, 1.95], balcony: [1.95, 3, 0x6e5a4a],
    }, 2, 2.05)],
    [-8470.74, box({
      wall: 0x9a826c, trim: 0xe4e0d6, glass: 0x3e4244, door: 0xdcd8cc, frame: 0xe4e0d6, fascia: 0xe4e0d6, bare: true, tile: 0x6a6c64,
      end: 0x9a826c, rake: 0xe4e0d6, at: 2.3, garage: 2.8, mid: [2.3, 2.3], jut: [-0.05, 4.55],
      peak: [2.3, 3.4, 1.15], slabs: [[-0.1, 4.6, -0.06, 0.12, 0.6, 0xe4e0d6, 0.9]], courses: [0.26, 0x88725e],
      stacks: [[4.7, 0.9, -1.8, 0.4, 2.2]], alley: [4.6, 5.8, 0x8a6e54, 1],
    }, 2.7, 1.85)],
    [-8472.57, side(0x9a826c)],
    [-8485.27, side(0x9a826c)],
  ],
  '0081226': [
    [-8464.94, {
      wall: 0xa59a8e, trim: 0xe4e0d8, glass: 0x4c5050, door: 0x86776a, frame: 0x9a8c7e, fascia: 0xe4e0d8, garage: 2.9,
      windows: [[2.3, 1.7], [2.9, 1.75]], mid: [2.1, 5.7], jut: [3.7, 8.65],
      slabs: [[-0.2, 8.1, 3.12, 0.32, 0.55, 0xe4e0d8], [5.2, 8.9, 2.62, 0.26, 0.72, 0xe4e0d8], [0, 0.1, 2.9, 2.9, 0.5, 0xe4e0d8, 0.1],
        [7.8, 7.9, 2.9, 2.9, 0.62, 0xe4e0d8, 0.1], [8.3, 8.4, 2.9, 2.9, 0.62, 0xe4e0d8, 0.1],
        [3.4, 9, 0.18, 0.28, 0.85, 0xe4e0d8, 1.2]],
      brick: 0x8a7868, stacks: [[7.6, 1.1, -2.4, 2.4, 1]], alley: [8.7, 9.9, 0x7e7268], plants: [4.3],
    }],
    [-8467.5, side(0xa59a8e)],
    [-8479.21, side(0xa59a8e)],
  ],
  '0058280': [
    [-8461.47, {
      wall: 0xbfaa92, trim: 0xeae6dc, glass: 0x6a7672, door: 0xb9a68c, frame: 0x86765f, fascia: 0xd8ccb4, hip: true, pitch: 2.1,
      tile: 0x6c6a60, garage: 2.3, rail: 0, windows: [[2.2, 2.05], [2.8, 2.05]], mid: [2.1, 6.1],
      stacks: [[8.6, 1, -1.6, 0, 1]], alley: [8.5, 9.7, 0x9a866c], hedges: [[-0.5, 0.6, 1, 1.9], [3.6, 4.8, 1, 1.9], [7.6, 8.7, 1, 1.9]],
    }],
    [-8463.26, side(0xbfaa92)],
    [-8478.82, side(0xbfaa92)],
  ],
  '0081333': [
    [-8460.6, box({
      wall: 0xbccbb8, trim: 0xcad6c6, sash: 0xdce4d8, glass: 0x4c5654, door: 0xc0c8bc, frame: 0xa9b6a5, fascia: 0xd2dccd, at: 1.75,
      garage: 2.7, mid: [1.75, 1.75], slabs: [[-0.02, 3.45, 3.05, 0.1, 0.1, 0xcad6c6]],
    }, 1.9, 1.5)],
    [-8460.26, box({
      wall: 0xbccbb8, trim: 0xcad6c6, sash: 0xdce4d8, glass: 0xb8bcb4, door: 0xc0c8bc, frame: 0xa9b6a5, fascia: 0xd2dccd, at: 2.9,
      garage: 2.9, mid: [2.8, 2.8], jut: [0.3, 5.35], slabs: [[1.1, 4.5, 2.65, 0.42, 0.62, 0xc6d3c2]],
      hedges: [[-4.6, -3.5, 0.9, 2], [5.2, 6.4, 0.9, 1.9]],
    }, 2.5, 1.5)],
    [-8460.8, side(0xbccbb8)],
    [-8475.05, side(0xbccbb8)],
    [-8476.5, side(0xbccbb8)],
  ],
  '0086859': [
    [-8459.82, {
      wall: 0xd0b29a, trim: 0xf0e8de, glass: 0x86948e, door: 0xd4b0a2, frame: 0xf4ece6, fascia: 0xe2d4c4, hip: true, pitch: 1.6,
      tile: 0x55585c, garage: 2.7, grid: [4, 5], jut: [3.3, 8.15], windows: [[2, 1.85], [3.1, 1.85]], mid: [1.75, 5.5],
      slabs: [[-0.15, 8.2, 3.12, 0.2, 0.5, 0xf0e8de], [0, 0.1, 2.9, 2.9, 0.42, 0xf0e8de, 0.1], [0.45, 0.55, 2.9, 2.9, 0.42, 0xf0e8de, 0.1],
        [2.75, 2.85, 2.9, 2.9, 0.42, 0xf0e8de, 0.1], [3.1, 3.2, 2.9, 2.9, 0.42, 0xf0e8de, 0.1],
        [0, 3.2, 2.15, 0.07, 0.42, 0xf0e8de, 0.07], [0, 3.2, 2.45, 0.07, 0.42, 0xf0e8de, 0.07], [0, 3.2, 2.75, 0.07, 0.42, 0xf0e8de, 0.07]],
      stacks: [[8.1, 1.3, -1.4, 0, 1.3, 1]], alley: [8.2, 9.4, 0xa88a70],
    }],
    [-8474.76, side(0xd0b29a)],
    [-8459.76, side(0xd0b29a)],
  ],
  '0066337': [
    [-8461.15, {
      wall: 0xd2d2cc, trim: 0xe6e6e2, glass: 0x5c6468, door: 0xe4e4e0, frame: 0xdadad6, lights: 0x3c4044, fascia: 0x8a8a84, hip: true,
      pitch: 2.4, tile: 0x6a6a64, garage: 2.8, jut: [4.2, 8.1, true], windows: [[1.4, 2.05], [2.3, 1.85]],
      mid: [2.15, 6.3], arches: [[5.9, 2.5, 0.6]], end: 0xd2d2cc, rake: 0xbdbdb8, balcony: [2.15, 3.8, iron],
      joints: [[4.2, 0.6, 0.42, 0xa9a9a4], [7.5, 0.6, 0.42, 0xa9a9a4]], alley: [8.2, 9.4, 0x8a8a88], hedges: [[3.5, 4.6, 1, 2.3]],
      plants: [-0.3],
    }],
    [-8466.21, side(0xd2d2cc)],
    [-8477.83, side(0xd2d2cc)],
  ],
  '0060899': [
    [-8461.94, {
      wall: 0xe0d9c6, trim: 0xe8e0ca, sash: 0x3f6f68, glass: 0x8c9c98, door: 0xe6e0d2, frame: 0xd8ceb4, lights: 0x33383a, fascia: 0xded2b6,
      rake: 0xded2b6, end: 0xe6dcc4, hip: true, pitch: 1.5, tile: 0x7e7e78, garage: 2.7, grid: [4, 4, 1, 0xcfc8b8],
      jut: [4.5, 8.65], windows: [[1.9, 1.75], [2.7, 1.75]], mid: [2.35, 6.65], peak: [6.6, 4.5, 1.2], belt: [0xd2c6a8, 0.06],
      brick: 0xdccfb0, stacks: [[8.7, 1, -1.4, 0, 1.3, 0.7]], alley: [8.7, 9.9, 0x8f8570],
    }],
    [-8460.61, side(0xe0d9c6)],
    [-8478.75, side(0xe0d9c6)],
  ],
  '0093372': [
    [-8463.38, {
      wall: 0x858892, lower: 0x6f727e, trim: 0x94979f, sash: 0xdadce4, glass: 0x56626c, door: 0x7c7f8c, frame: 0x5a5d68, lights: 0x2e3238,
      fascia: 0x6e717d, garage: 2.9, grid: [4, 5], single: -1, at: 1.85, jut: [4.1, 8.05],
      windows: [[3, 1.6], [2.7, 1.6]], mid: [2, 6.35],
      slabs: [[2, 8.08, 3.12, 0.16, 0.5, 0x5f626e], [3.45, 7.4, 5.7, 1.35, 0.14, 0x6c5458], [3.9, 8.35, 0.2, 0.28, 0.75, 0x6e717d, 1]],
      alley: [8.1, 9.3, 0x7a7b82],
      stacks: [[6.5, 1, -2.4, 2.4, 0.9]], hedges: [[-0.5, 0.6, 1, 2.3], [7.2, 8.4, 1, 2.1]],
    }],
    [-8477.78, side(0x858892)],
    [-8462.11, side(0x858892)],
  ],
  '0093285': [
    [-8464.72, {
      wall: 0xceb39c, upper: 0xd9c4b2, lower: 0xd8c4ae, trim: 0x74463e, sash: 0x3a3a42, glass: 0x9aa0a4, door: 0xd6bfa8, frame: 0x7c4c44,
      lights: 0x5c4c48, fascia: 0x6a3a32, rake: 0x6a3a32, end: 0xd9c4b2, hip: true, pitch: 1.3, tile: 0x4e5056,
      garage: 2.6, jut: [4, 8.02], windows: [[2.3, 1.4], [2.6, 1.6]], mid: [2.1, 6.05], peak: [6, 4.3, 1.15],
      courses: [0.26, 0xae947e, -1], belt: [0x74463e, 0.2],
      slabs: [[4.1, 4.2, 3.55, 0.6, 0.3, 0x7c4c44], [4.5, 4.6, 3.55, 0.6, 0.3, 0x7c4c44], [7.4, 7.5, 3.55, 0.6, 0.3, 0x7c4c44],
        [7.8, 7.9, 3.55, 0.6, 0.3, 0x7c4c44]], stacks: [[8.1, 1, -1.4, 0, 1.3, 0.7]], flue: 0xd9c4b2,
      alley: [8.1, 9.3, 0x8f8074], plants: [0, 3.95],
    }],
    [-8479.12, side(0xceb39c)],
    [-8463.45, side(0xceb39c)],
  ],
  '0068583': [
    [-8465.89, {
      wall: 0x7a918c, trim: 0xe6eae6, glass: 0x4c5c5c, door: 0x86a099, frame: 0xdfe6e0, fascia: 0x4a5a56, hip: true, pitch: 2.5,
      tile: 0x454b50, garage: 2.8, grid: [3, 1], jut: [3.8, 7.95, true], windows: [[1.25, 2], [2.6, 1.95]], mid: [1.85, 5.85],
      shutters: 0xe6eae6, plain: 1, leaf: 0.45, balcony: [1.85, 3.3, iron],
      joints: [[3.8, 0.6, 0.42, 0x627873], [7.35, 0.6, 0.42, 0x627873]], arches: [[5.6, 1.6, 0.6]], end: 0x7a918c, rake: 0x7a918c,
      stacks: [[8.15, 1, -1.8, 0, 2, 0.7]],
      alley: [8, 9.2, 0x7c8a86], hedges: [[3.4, 4.5, 1, 1.9]],
    }],
    [-8470.89, side(0x7a918c)],
    [-8482.52, side(0x7a918c)],
  ],
  '0065335': [
    [-8466.45, {
      wall: 0xd2a69e, trim: 0xd9b4ab, sash: 0xe8e4e0, glass: 0x3c4244, door: 0xd0b8ae, frame: 0xc2a097, lights: 0x4c4040, fascia: 0xd2b4aa,
      hip: true, flush: 0, pitch: 1.5, tile: 0x9a9290, garage: 2.5, jut: [4.2, 7.85],
      windows: [[1.5, 2], [2.1, 1.75]], mid: [2.25, 6.15], shutters: 0xdabab0, plain: 1, leaf: 0.55, panels: [[4.2, 3.65, 0xd4a9a1, -1]],
      slabs: [[-0.05, 7.9, 3.1, 0.18, 0.5, 0xd9b4ab], [-0.05, 7.9, 2.78, 0.06, 0.44, 0xd9b4ab, 0.06],
        [-0.05, 4.3, 2.45, 0.06, 0.44, 0xd9b4ab, 0.06], [-0.05, 4.3, 2.12, 0.06, 0.44, 0xd9b4ab, 0.06],
        [0.1, 0.2, 2.9, 2.9, 0.44, 0xd9b4ab, 0.1],
        [0.55, 0.65, 2.9, 2.9, 0.44, 0xd9b4ab, 0.1], [4, 4.1, 2.9, 2.9, 0.44, 0xd9b4ab, 0.1]],
      stacks: [[6.5, 1, -2, 2.4, 1.2]], alley: [7.9, 9.1, 0x8f7a72], plants: [-0.6, 3.2, 3.9, 4.6, 8],
    }],
    [-8471.98, side(0xd2a69e)],
    [-8483.6, side(0xd2a69e)],
  ],
  '0028333': [
    [-8467.5, box({
      wall: 0xa4a8a9, trim: 0xe8e8e4, glass: 0x2c3236, door: 0xa4a8a9, garage: false, blank: 1, cut: [10, 0.85],
      slabs: [[0.95, 6.9, 3.5, 2.05, 0.06, 0xe8e8e4], [1.05, 2.35, 2.85, 1.25, 0.09, 0x2c3236], [2.5, 3.8, 2.85, 1.25, 0.09, 0x2c3236],
        [3.95, 5.25, 2.85, 1.25, 0.09, 0x2c3236], [5.4, 6.8, 2.85, 1.25, 0.09, 0x2c3236],
        [1.05, 2.35, 3.38, 0.42, 0.09, 0x2c3236], [2.5, 3.8, 3.38, 0.42, 0.09, 0x2c3236], [3.95, 5.25, 3.38, 0.42, 0.09, 0x2c3236],
        [5.4, 6.8, 3.38, 0.42, 0.09, 0x2c3236], [-0.35, 7.5, 0.82, 0.22, 0.6, 0xe8e8e4, 1],
        [7.4, 9.42, 0.85, 0.5, 0.05, 0xb8babb, 1.1], [-0.02, 7.4, 3.75, 0.1, 0.1, 0xe8e8e4], [-0.02, 9.42, 5.5, 1.78, 0.05, 0xbcc0c0],
        [8.1, 8.55, 0.35, 0.75, -0.3, 0x8a9096, 0.45]],
      hedges: [[0.3, 7.6, 1, 1]],
    }, 1, 1)],
    [-8487.04, {
      wall: 0xa4a8a9, lower: 0xb4b8b8, upper: 0xb4b8b8, trim: 0xe8e8e4, sash: 0xe8e8e4, glass: 0x4a5258, door: 0xb6b7b6, frame: 0xe8e8e4,
      garage: 2.6, single: -1, at: 2.2, blank: 0, cut: [10.3, 0.85, 9.4], windows: [[1, 1], [1, 1]],
      jut: [-0.05, 8], more: [[1.1, 2, 1.7, 1.5], [6.6, 2, 2.1, 1.5], [13.2, 2.75, 3.4, 1]], joints: [[2.1, 3.3, 0.24, 0x8e9294]],
      slabs: [[-14.1, -0.06, 5.9, 2.5, 0.05, 0x909092, 0.1], [-0.06, 8.05, 3, 0.26, 0.4, 0xe8e8e4],
        [-0.35, 9.7, -0.05, 0.22, 0.75, 0xe8e8e4, 1.3], [4, 6.6, 5.5, 2.42, 0.03, 0xe8e8e4], [4.1, 6.5, 5.5, 2.32, 0.05, 0xb6b7b6],
        [6.9, 8.1, 5.5, 2.3, 0.04, 0xbcc0c0],
        [8.5, 9.7, 4.4, 3.45, 0.05, 0x3e4246], [7.9, 8.05, 5.5, 2.5, 0.35, 0xe8e8e4, 0.15], [9.8, 19.75, 5.5, 1.85, 0.06, 0x9a9ea0],
        [15.3, 19.72, 3.65, 2.75, 0.04, 0x969a9c]],
      doors: [[9.1, 0x5a5e62, 4]], steps: 0x9a9a98, hedges: [[-10, -3, 0.7, 0.7], [6.9, 8.3, 1.2, 0.8]],
      plants: [10.5, 12, 13.5, 15, 16.5, 18],
    }],
    [-8466.48, low(0xa4a8a9, 9.4, 0.85)],
    [-8486.01, box({
      wall: 0xa4a8a9, trim: 0xe8e8e4, glass: 0x4a5258, door: 0xa4a8a9, fascia: 0xe8e8e4, garage: false, blank: 1,
      more: [[9.05, 2, 0.95, 1.5], [4, 2.05, 1.1, 1.2], [4.4, 4.5, 0.7, 0.8], [6.5, 4.5, 0.7, 0.8]],
      slabs: [[-0.05, 9.6, 3, 0.26, 0.12, 0xe8e8e4]],
    }, 1, 1)],
  ],
  '0168834': [
    [-8503.52, side(0xb8b4a8)],
  ],
  // Block 060750331003002, between Lakeshore and Country Club drives from
  // Lancaster Lane down to Berkshire Way. Lakeshore Drive, 387 to 307: 387 to
  // 343 from the side cameras of November 11, 2016, photographs 146811927403096
  // to 1219354935146122, with 343, 347, 351, 355, 363, 367, 371, 375 and 379
  // legible on walls or kerb. 339 to 307 stand behind the planted strip of Lake
  // Merced Boulevard and take their shape from its panoramas of September 11,
  // 2024, 503786625952697 to 859530109544005, and of October 8, 2026.
  '0096186': [
    [-8633.83, box({
      wall: 0xe0bcbc, trim: 0xece6e4, sash: 0xeae6e4, door: 0xe0bcbc, garage: false, blank: 1, bare: true, tile: 0x484a52,
      fascia: 0xcfcacb, cut: [5.2, 1.1, 5.9], more: [[2.15, 3.7, 1.9, 2.2]],
      mansards: [[-0.35, 4.7, 1.1, 1.7, 1.1, 0.35, 6.2]],
      slabs: [[-0.03, 4.43, 5.1, 0.42, 0.06, 0xc24a50], [-0.03, 0.43, 2.13, 0.36, 0.05, 0xc24a50],
        [-0.03, 0.27, 2.53, 0.36, 0.05, 0xc24a50], [-0.03, 0.43, 2.93, 0.36, 0.05, 0xc24a50], [-0.03, 0.27, 3.33, 0.36, 0.05, 0xc24a50],
        [-0.03, 0.43, 3.73, 0.36, 0.05, 0xc24a50], [-0.03, 0.27, 4.13, 0.36, 0.05, 0xc24a50], [-0.03, 0.43, 4.53, 0.36, 0.05, 0xc24a50],
        [3.97, 4.43, 2.13, 0.36, 0.05, 0xc24a50], [4.13, 4.43, 2.53, 0.36, 0.05, 0xc24a50], [3.97, 4.43, 2.93, 0.36, 0.05, 0xc24a50],
        [4.13, 4.43, 3.33, 0.36, 0.05, 0xc24a50], [3.97, 4.43, 3.73, 0.36, 0.05, 0xc24a50], [4.13, 4.43, 4.13, 0.36, 0.05, 0xc24a50],
        [3.97, 4.43, 4.53, 0.36, 0.05, 0xc24a50]],
      plants: [0.5, 1.5, 3.2],
    }, 1, 1)],
    [-8637.82,
      { ...low(0xe0bcbc, 2.9, 1.1),
        slabs: [[-0.03, 0.43, 2.13, 0.36, 0.05, 0xc24a50], [-0.03, 0.27, 2.53, 0.36, 0.05, 0xc24a50],
        [-0.03, 0.43, 2.93, 0.36, 0.05, 0xc24a50], [-0.03, 0.27, 3.33, 0.36, 0.05, 0xc24a50], [-0.03, 0.43, 3.73, 0.36, 0.05, 0xc24a50],
        [-0.03, 0.27, 4.13, 0.36, 0.05, 0xc24a50], [-0.03, 0.43, 4.53, 0.36, 0.05, 0xc24a50], [-0.03, 0.5, 5.1, 0.42, 0.06, 0xc24a50]],
        plants: [1.4] }],
    [-8636.68, box({
      wall: 0xe0bcbc, trim: 0xc24a50, sash: 0xeae6e4, door: 0xe0bcbc, frame: 0xc24a50, lights: 0x26262c, end: 0xe0bcbc, rake: 0xc24a50,
      fascia: 0xcfcacb, tile: 0x484a52, bare: true, at: 1.95, garage: 2.5, grid: [3, 5, 1],
      mid: [1.75, 1.75], shutters: 0xc24a50, leaf: 0.3, arches: [[1.75, 1.5, 0.8]],
      discs: [[1.75, 0.42, 0.16, 0.26, 0.27, 0xe0bcbc, 0xc24a50]], mansards: [[-0.3, 3.85, 0, 1.9, 1, 0.35, 5]], flank: [3.2, 1.2],
      slabs: [[0.75, 2.75, 2.5, 0.12, 0.4, 0xc24a50], [0.9, 1, 2.72, 0.22, 0.3, 0xc24a50], [1.7, 1.8, 2.72, 0.22, 0.3, 0xc24a50],
        [2.5, 2.6, 2.72, 0.22, 0.3, 0xc24a50], [0.75, 2.8, -1.85, 0.24, -0.62, 0xc24a50, 0.05],
        [0.75, 0.81, -1.85, 0.62, -0.61, 0xc24a50, 0.06], [2.74, 2.8, -1.85, 0.62, -0.61, 0xc24a50, 0.06]],
    }, 1.1, 1.5)],
    [-8627.02,
      { ...low(0xe0bcbc, 5.9, 1.1),
        slabs: [[-0.03, 16.23, 5.1, 0.42, 0.06, 0xc24a50], [15.77, 16.23, 2.13, 0.36, 0.05, 0xc24a50],
        [15.93, 16.23, 2.53, 0.36, 0.05, 0xc24a50], [15.77, 16.23, 2.93, 0.36, 0.05, 0xc24a50], [15.93, 16.23, 3.33, 0.36, 0.05, 0xc24a50],
        [15.77, 16.23, 3.73, 0.36, 0.05, 0xc24a50], [15.93, 16.23, 4.13, 0.36, 0.05, 0xc24a50],
        [15.77, 16.23, 4.53, 0.36, 0.05, 0xc24a50]], stacks: [[11.9, 1.05, 0.5, -2.7, 1.5, 0.85]], plants: [13.4, 14.8] }],
    [-8639.9, side(0xe0bcbc)],
  ],
  '0059768': [
    [-8643.78, box({
      wall: 0xb4c4c4, upper: 0x78ab96, trim: 0xe2e6e2, sash: 0xe2e6e2, glass: 0x8c9898, door: 0xe4e8e8, frame: 0x568f78, lights: 0xccd6da,
      fascia: 0xdfe4e0, at: 6.3, garage: 2.6, grid: [3, 5, 1], jut: [4.45, 8.45], mid: [7.05, 7.05],
      cut: [-4.45, 0.8, 3.4], more: [[1, 3.05, 1.7, 1.7]], panels: [[0, 4.45, 0x78ab96]],
      battens: [[0, 4.45, 0.3, 0x62957f, 4.1, 3.25, 0.02], [4.45, 8.45, 0.3, 0x62957f, 2.96, 2.9, 0.36]],
      slabs: [[-0.03, 4.45, 5.5, 1.4, 0.03, 0xb4c4c4], [-0.05, 4.47, 4.14, 0.1, 0.18, 0x8a4238], [4.4, 8.52, 3.08, 0.3, 0.42, 0xdfe4e0],
        [-0.45, 4.5, 0.95, 0.24, 0.6, 0xdfe4e0, 1], [4.1, 8.85, -0.05, 0.26, 0.75, 0xdfe4e0, 1.4]],
      plants: [2, 3.4, 8.2],
    }, 2.5, 1.7)],
    [-8636.17,
      { ...low(0xb4c4c4, 3.4, 0.8), panels: [[13.1, 3.3, 0x78ab96]], more: [[15.95, 3.05, 0.8, 1.7]], trim: 0xe2e6e2, sash: 0xe2e6e2,
        slabs: [[13.1, 16.4, 5.5, 1.4, 0.03, 0xb4c4c4], [13.1, 16.42, 4.14, 0.1, 0.18, 0x8a4238]], stacks: [[12.4, 1, 0.3, -2.3, 0.9]] }],
    [-8651.62,
      { ...side(0xb4c4c4), trim: 0xe2e6e2, sash: 0xe2e6e2, panels: [[0, 2.5, 0x78ab96, -1]],
        more: [[0.45, 2.2, 0.8, 1.7], [4.3, 2.1, 1, 1.1], [9.4, 4.6, 0.7, 1.2]], battens: [[0.9, 2.5, 0.3, 0x62957f, 2.96, 2.9, 0.02]],
        slabs: [[-0.07, 2.55, 3.08, 0.3, 0.12, 0xdfe4e0]] }],
  ],
  '0058929': [
    [-8653.56, {
      wall: 0xd4c1aa, trim: 0x7d6052, sash: 0xe6e2dc, door: 0xd2c0a2, frame: 0x7d6052, garage: 2.6, grid: [3, 5], bare: true,
      jut: [-0.05, 4.35], windows: [[2.8, 1.6], [2.3, 1.5]], mid: [2.3, 6.55],
      slabs: [[-0.05, 4.35, 0, 0.5, 0.35, 0xd4c1aa, 0.7], [-0.6, 5, -0.45, 0.36, 1.1, 0x7d6052, 2.4],
        [2.9, 8.75, 0.08, 0.26, 0.8, 0x7d6052, 1.4], [-0.2, 8.5, 3.35, 0.45, 0.5, 0x7d6052], [-0.05, 4.4, 2.86, 0.1, 0.42, 0x7d6052],
        [-0.45, 2.1, 2.5, 0.34, 0.85, 0x7d6052, 0.5], [-0.42, -0.34, 2.2, 2.6, 0.8, 0x7d6052, 0.08],
        [-0.08, 0, 2.2, 2.6, 0.8, 0x7d6052, 0.08], [8.1, 8.18, 2.9, 2.9, 0.5, 0x7d6052, 0.08], [8.38, 8.46, 2.9, 2.9, 0.5, 0x7d6052, 0.08],
        [3.45, 4.85, 5.9, 0.95, 0.45, 0xa08c7c], [-0.03, 0.75, 5.9, 0.95, 0.06, 0xa08c7c], [7.6, 8.33, 5.9, 0.95, 0.06, 0xa08c7c]],
      alley: [-1.35, -0.1, 0xa59c90, 0.6, 0xdcd4c6], plants: [4.15],
    }],
    [-8660.51, side(0xd4c1aa)],
    [-8644.84, side(0xd4c1aa)],
  ],
  '0063750': [
    [-8663.73, {
      wall: 0xcfc1a8, trim: 0xe4e2dc, door: 0xe6e8ea, frame: 0xd3d6d8, garage: 2.6, grid: [3, 5], jut: [-0.05, 4.25],
      windows: [[2.7, 1.55], [2.3, 1.5]], mid: [2.1, 5.85], fascia: 0xd6d6d4,
      slabs: [[-0.2, 7.95, -0.04, 0.2, 0.85, 0xd6d6d4, 1.4], [4.27, 4.37, 2.9, 2.9, 0.62, 0x9a2c3c, 0.1],
        [7.55, 7.65, 2.9, 2.9, 0.62, 0x9a2c3c, 0.1], [4.27, 7.78, 2.72, 0.14, 0.66, 0x9a2c3c, 0.08],
        [4.27, 7.85, 3.02, 0.14, 0.76, 0x9a2c3c, 0.74],
        [3.5, 4.3, 5.85, 0.7, 0.35, 0x8a5448]],
      stacks: [[-0.3, 0.85, -1.1, 0, 0.9]], alley: [-1.5, -0.35, 0x94807a, 0.8], plants: [0.1, 4, 7.7],
    }],
    [-8670.21, side(0xcfc1a8)],
    [-8653.78, side(0xcfc1a8)],
    [-8659.37, side(0xcfc1a8)],
  ],
  '0051895': [
    [-8672.19, box({
      wall: 0xc8c0ae, trim: 0xe8e6de, sash: 0xefede6, door: 0xc4baa4, frame: 0x8a2a36, bare: true, tile: 0x4a4e58, end: 0xc8c0ae,
      rake: 0x40444e, at: 6.55, garage: 2.4, grid: [3, 5, 0, 0xaaa088], jut: [4.75, 8.45], mid: [6.6, 6.6],
      peak: [6.6, 4, 1.55], cut: [-4.75, 1.2, 3], slope: 1.9, spread: [0.3, 0], turn: 0, saddle: [1.1, 4.05, 2.2, 1.05, 1.15],
      more: [[2.55, 3.75, 2.75, 2.15]], courses: [0.24, 0xa49c8a], joints: [[0, 4.75, 0.24, 0xa49c8a]],
      panels: [[4.75, 3.65, 0xc9bda4, 1]], discs: [[6.6, 0.62, 0.2, 0.2, 0.67, 0x55534e, 0xb8b09e]],
      slabs: [[1.6, 4.5, 4.08, 0.12, 0.22, 0x8a4034], [-0.35, 1.2, 1.32, 0.16, 0.5, 0x40444e], [3.95, 4.8, 1.32, 0.16, 0.5, 0x40444e]],
      stacks: [[-0.35, 0.8, -0.5, -2.6, 0.55]], alley: [-1.9, -0.8, 0x8f837c, 0.9], plants: [0.6, 1.6, 2.7, 3.8],
    }, 1.5, 1.6)],
    [-8661.7, low(0xc8c0ae, 3, 1.2)],
    [-8679.06, side(0xc8c0ae)],
  ],
  '0050621': [
    [-8681.01, box({
      wall: 0xd4c6ac, upper: 0xa27e6a, trim: 0xe8e6e0, sash: 0xe8e6e0, door: 0xa27e6a, frame: 0xe8e6e0, fascia: 0xdfe0de, at: 6.85,
      garage: 2.6, grid: [3, 5], jut: [4.5, 8.85], mid: [6.95, 6.95], cut: [-4.5, 0.85, 3.2], more: [[1.5, 3.2, 2.2, 1.75]],
      courses: [0.26, 0x8a6857],
      slabs: [[0.1, 2.9, 3.45, 2.25, 0.02, 0xa27e6a], [-0.2, 2.75, 3.72, 0.1, 0.42, 0xe8e6e0], [0.1, 0.2, 3.9, 0.18, 0.3, 0xe8e6e0],
        [1.25, 1.35, 3.9, 0.18, 0.3, 0xe8e6e0], [2.45, 2.55, 3.9, 0.18, 0.3, 0xe8e6e0],
        [5.4, 8.9, 2.5, 0.1, 0.8, 0xe8e6e0, 0.45], [5.7, 5.8, 2.68, 0.18, 0.66, 0xe8e6e0, 0.3],
        [7.1, 7.2, 2.68, 0.18, 0.66, 0xe8e6e0, 0.3], [8.5, 8.6, 2.68, 0.18, 0.66, 0xe8e6e0, 0.3], [4.45, 8.9, 3.04, 0.1, 0.42, 0xe8e6e0],
        [-0.4, 4.5, 0.98, 0.22, 0.6, 0xdfe0de, 1], [4.1, 9.25, -0.05, 0.26, 0.75, 0xdfe0de, 1.4]],
      hedges: [[0.2, 4.3, 0.8, 0.8]], plants: [8.5],
    }, 2.6, 1.6)],
    [-8670.12, low(0xd4c6ac, 3.2, 0.85)],
    [-8687.84, side(0xd4c6ac)],
  ],
  '0088199': [
    [-8690.35, {
      wall: 0xc6bfb8, lower: 0xc2bdb8, trim: 0xeceae6, door: 0xc4bfba, frame: 0xeceae6, lights: 0x23263a, garage: 2.7, grid: [3, 5, 1],
      jut: [-0.05, 3.9], windows: [[2.5, 1.6], [2.4, 1.6]], mid: [1.95, 5.75], fascia: 0xd8d4d0,
      slabs: [[-0.15, 7.95, 3.25, 0.38, 0.5, 0xeceae6], [4, 4.1, 2.9, 2.9, 0.45, 0xeceae6, 0.1], [7.5, 7.6, 2.9, 2.9, 0.45, 0xeceae6, 0.1],
        [-0.15, 7.95, -0.03, 0.24, 0.7, 0xd8d4d0, 1.3], [0, 7.8, 3.55, 0.03, 0.025, 0x9f9a95], [0, 7.8, 3.83, 0.03, 0.025, 0x9f9a95],
        [0, 7.8, 4.11, 0.03, 0.025, 0x9f9a95], [0, 7.8, 4.39, 0.03, 0.025, 0x9f9a95], [0, 7.8, 4.67, 0.03, 0.025, 0x9f9a95],
        [0, 7.8, 4.95, 0.03, 0.025, 0x9f9a95], [0, 7.8, 5.23, 0.03, 0.025, 0x9f9a95],
        [3.35, 4.5, 5.9, 0.95, 0.1, 0xa8806e], [-0.03, 0.6, 5.9, 0.95, 0.1, 0xa8806e], [7.3, 7.83, 5.9, 0.95, 0.1, 0xa8806e]],
      stacks: [[1.4, 0.85, -2.2, 2.4, 0.9]], plants: [-0.1, 3.9, 7.9],
    }],
    [-8696.18, side(0xc6bfb8)],
    [-8679.55, side(0xc6bfb8)],
  ],
  '0098271': [
    [-8697.61, {
      wall: 0xc3c1c2, trim: 0x77706f, sash: 0xe4e3e2, door: 0xbab8ba, frame: 0x77706f, lights: 0x343a4e, fascia: 0x77706f, garage: 2.7,
      grid: [4, 4, 0], jut: [-0.05, 3.85], windows: [[2.7, 1.6], [2.8, 1.6]], mid: [1.9, 5.85],
      slabs: [[0.6, 3.2, 1.78, 0.06, 0.43, 0xe4e3e2, 0.06], [4.5, 7.2, 1.78, 0.06, 0.08, 0xe4e3e2, 0.06],
        [-0.75, 5.6, -0.22, 0.14, 1.25, 0x77706f, 0.12], [-0.75, 5.6, -0.22, 0.14, 0.7, 0x77706f, 0.12],
        [-0.6, -0.5, -0.1, 0.12, 1.25, 0x77706f, 1.3], [0.5, 0.6, -0.1, 0.12, 1.25, 0x77706f, 1.3],
        [1.6, 1.7, -0.1, 0.12, 1.25, 0x77706f, 1.3], [2.7, 2.8, -0.1, 0.12, 1.25, 0x77706f, 1.3],
        [3.8, 3.9, -0.1, 0.12, 1.25, 0x77706f, 1.3],
        [5.3, 5.4, -0.1, 0.12, 1.25, 0x77706f, 1.3], [3.85, 7.95, 0.3, 0.42, 0.3, 0x77706f], [-0.08, 3.9, 3.1, 0.24, 0.44, 0x77706f],
        [3.85, 5.35, 2.98, 0.26, 0.85, 0x77706f, 0.6], [5.3, 7.95, 2.98, 0.08, 0.14, 0x77706f],
        [4.05, 4.11, 2.8, 2.95, 0.72, 0x77706f, 0.06], [4.45, 4.51, 2.8, 2.95, 0.72, 0x77706f, 0.06],
        [4.85, 4.91, 2.8, 2.95, 0.72, 0x77706f, 0.06], [3.4, 4.5, 5.75, 0.85, 0.12, 0xb6b5b5], [-0.5, 0.6, 5.75, 1.25, 0.14, 0xb6b5b5],
        [7.3, 8.2, 5.75, 1.25, 0.14, 0xb6b5b5]],
      plants: [-0.6],
    }],
    [-8703.24, side(0xc3c1c2)],
    [-8687.24, side(0xc3c1c2)],
  ],
  '0065710': [
    [-8704.68, box({
      wall: 0xc67f66, trim: 0xa04436, sash: 0xd8d8d4, glass: 0x7c958a, door: 0x62a4b4, frame: 0x8e3c30, lights: 0x23262c, fascia: 0x62a4b4,
      tile: 0x564842, end: 0xc67f66, rake: 0xb25a42, bare: true, at: 6.25, garage: 2.6, grid: [3, 5, 1],
      jut: [4.05, 8.25, true], mid: [6.3, 6.3], quoins: 0xbb735b, cut: [-4.05, 1.2, 3.4], more: [[2, 3.6, 2.7, 1.9]],
      arches: [[2.1, 2.9, 0.75]], discs: [[2.1, -0.75, 0.24, 0.24, 0.27, 0x62a4b4]],
      mansards: [[-0.35, 4.05, 1.2, 1.8, 1.3, 0.35, 4, 1], [3.75, 8.6, 0, 1.7, 1.4, 0.7, 5]],
      slabs: [[-0.05, 4.05, 1.42, 0.2, 0.06, 0x62a4b4], [4.03, 8.27, 0.24, 0.22, 0.38, 0x62a4b4],
        [-0.38, 4, 1.2, 0.12, 0.45, 0xd8d8d4, 0.2], [3.7, 8.65, 0, 0.12, 0.8, 0xd8d8d4, 0.2], [0.7, 3.4, 4.12, 0.14, 0.2, 0x8a4a3a]],
      stacks: [[0.3, 0.85, -2.2, 1.7, 0.6]], alley: [-1.35, -0.1, 0x8a6a5e],
      hedges: [[-0.2, 0.7, 1, 1.7], [0.9, 3.9, 1.1, 1], [7.7, 8.7, 1, 2]],
    }, 1.95, 1.65)],
    [-8693.48, low(0xc67f66, 3.4, 1.2)],
    [-8711.04, side(0xc67f66)],
  ],
  '0051157': [
    [-8712.24, box({
      wall: 0xc4ad8e, trim: 0xe9e8e4, sash: 0xe9e8e4, door: 0xc4ad8e, frame: 0xe9e8e4, lights: 0x2c3240, fascia: 0xe4e6e8, at: 6.6,
      garage: 2.6, grid: [3, 5, 1], jut: [4.55, 8.65], mid: [7, 7], cut: [-4.55, 0.85, 3.3], more: [[1.45, 3.3, 2.7, 1.9]],
      battens: [[4.55, 8.65, 0.3, 0xa48e72, 2.8, 2.7, 0.36]],
      slabs: [[3.62, 3.94, 1.85, 0.32, 0.04, 0x5a6068], [3.62, 3.94, 2.6, 0.32, 0.04, 0x5a6068], [3.62, 3.94, 3.35, 0.32, 0.04, 0x5a6068],
        [-0.45, 3.3, 3.85, 0.1, 0.42, 0xe9e8e4], [0.2, 0.32, 4.03, 0.18, 0.3, 0xe9e8e4], [1.4, 1.52, 4.03, 0.18, 0.3, 0xe9e8e4],
        [2.6, 2.72, 4.03, 0.18, 0.3, 0xe9e8e4], [5.7, 8.4, 2.4, 0.1, 0.75, 0xe9e8e4, 0.4], [6, 6.1, 2.58, 0.18, 0.62, 0xe9e8e4, 0.27],
        [7.9, 8, 2.58, 0.18, 0.62, 0xe9e8e4, 0.27], [4.5, 8.7, 3.1, 0.24, 0.43, 0xe9e8e4],
        [-0.45, 4.6, 0.95, 0.24, 0.6, 0xe4e6e8, 1], [4.1, 9, -0.05, 0.26, 0.75, 0xe4e6e8, 1.4]],
      stacks: [[-0.35, 1, -1.5, -2.5, -0.1]], plants: [0.4, 1.9, 3.8],
    }, 2.4, 1.6)],
    [-8700.66, { ...low(0xc4ad8e, 3.3, 0.85), trim: 0xe9e8e4, sash: 0xe9e8e4, more: [[16.75, 3.3, 0.75, 1.9]] }],
    [-8718.89, side(0xc4ad8e)],
  ],
  '0057594': [
    [-8720.86, {
      wall: 0xb0a294, lower: 0xb89f98, trim: 0xe9e8e4, door: 0xc0a69e, frame: 0xe9e8e4, lights: 0x3c3840, fascia: 0xdcdcd8, garage: 2.7,
      grid: [3, 6, 0], bare: true, tile: 0x6b6866, jut: [-0.05, 4.4], windows: [[2.9, 1.65], [2.4, 1.55]], mid: [2.15, 6.3],
      slabs: [[-0.05, 4.4, 0, 0.3, 0.35, 0xb0a294, 0.6], [-0.4, 4.7, -0.25, 0.24, 0.8, 0xdcdcd8, 1.8],
        [-0.08, 4.43, 3.1, 0.95, 0.44, 0xe9e8e4], [0.05, 1, 3, 0.74, 0.46, 0xbfa69f], [1.12, 2.1, 3, 0.74, 0.46, 0xbfa69f],
        [2.22, 3.2, 3, 0.74, 0.46, 0xbfa69f],
        [3.32, 4.3, 3, 0.74, 0.46, 0xbfa69f], [4.43, 8.15, 2.9, 0.85, 0.1, 0xe9e8e4], [4.5, 5.9, 2.84, 0.68, 0.12, 0xbfa69f],
        [6, 7.1, 2.84, 0.68, 0.12, 0xbfa69f], [7.2, 8.05, 2.84, 0.68, 0.12, 0xbfa69f], [4.4, 8.5, 3.04, 0.12, 0.7, 0xe9e8e4],
        [-0.4, 0.55, 5.7, 1, 0.5, 0x8e4038], [3.55, 4.85, 5.7, 0.6, 0.3, 0x8e4038], [7.75, 8.6, 5.7, 0.9, 0.5, 0x8e4038]],
      mansards: [[4.1, 8.75, 0, 1, 2.6, 0.55, 6, -1]], battens: [[0, 8.4, 0.3, 0x8f7973, 5.7, 2.7, 0.02]], alley: [-1.35, -0.1, 0x8a8078],
      plants: [0, 4.2, 8.2],
    }],
    [-8726.33, side(0xb0a294)],
    [-8708.37, side(0xb0a294)],
  ],
  '0071512': [
    [-8729.25, {
      wall: 0xcdb594, trim: 0xeceae6, door: 0xe6e9ec, frame: 0xd6dadd, garage: 2.6, grid: [4, 4], bare: true, end: 0xcdb594,
      rake: 0xe4e4e2, tile: 0x50545a, fascia: 0xe0e2e2, jut: [-0.05, 4.15], windows: [[2.5, 1.55], [1.9, 1.5]], mid: [2.1, 5.9],
      peak: [2.05, 4.6, 1.15],
      slabs: [[-0.1, 4.2, 3, 0.95, 0.38, 0xe4e6e8], [-0.1, 4.2, 2.35, 0.03, 0.39, 0xbcc0c4], [-0.1, 4.2, 2.54, 0.03, 0.39, 0xbcc0c4],
        [-0.1, 4.2, 2.73, 0.03, 0.39, 0xbcc0c4], [-0.1, 4.2, 2.92, 0.03, 0.39, 0xbcc0c4], [-0.14, 4.22, 2.05, 0.08, 0.46, 0xeceae6],
        [-0.14, 4.22, 3.06, 0.1, 0.46, 0xeceae6], [-0.15, 4.25, 0.26, 0.24, 0.5, 0xeceae6],
        [4.15, 7.72, 2.98, 2.9, 0.04, 0xe4e6e8], [4.2, 7.6, 2.2, 0.03, 0.05, 0xbcc0c4], [4.2, 7.6, 2.39, 0.03, 0.05, 0xbcc0c4],
        [4.2, 7.6, 2.58, 0.03, 0.05, 0xbcc0c4], [4.2, 7.6, 2.77, 0.03, 0.05, 0xbcc0c4], [4.15, 7.75, 0.24, 0.22, 0.3, 0xeceae6],
        [4.2, 4.42, 1, 0.26, 0.07, 0xc9b392], [4.2, 4.42, 1.6, 0.26, 0.07, 0xc9b392],
        [7.35, 7.65, 0.95, 0.28, 0.07, 0xc9b392], [7.35, 7.65, 1.55, 0.28, 0.07, 0xc9b392], [7.35, 7.65, 2.15, 0.28, 0.07, 0xc9b392],
        [7.35, 7.65, 2.75, 0.28, 0.07, 0xc9b392], [-0.3, 0.65, 5.85, 0.7, 0.55, 0x8a4438], [3.45, 4.55, 5.85, 0.75, 0.4, 0x8a4438]],
      mansards: [[3.6, 8.05, 0, 1.3, 2.4, 0.5, 6, -1]], stacks: [[-0.4, 0.9, -1, -0.1, 1.5]], alley: [-1.85, -0.85, 0x6e5a50, 1],
      plants: [0.2, 4.1],
    }],
    [-8734.02, side(0xcdb594)],
    [-8715.99, side(0xcdb594)],
  ],
  '0072738': [
    [-8736.19, box({
      wall: 0xb5aea5, trim: 0xe0e0de, door: 0xb5aea5, garage: false, blank: 1, bare: true, tile: 0x55585c, end: 0xb5aea5, rake: 0xbcbcba,
      cut: [5.9, 0.7, 5.9], peak: [2.55, 5.7, 1], more: [[1.15, 2.75, 1.35, 1.75]],
      slabs: [[0.4, 1.9, 3.1, 0.12, 0.3, 0xe0e0de]], stacks: [[-0.3, 0.85, -2.2, -2, 0.6]], joints: [[0, 5.07, 0.5, 0x9f9991]],
      hedges: [[0.4, 2.2, 1, 1]], plants: [3.2, 4.6],
    }, 1, 1)],
    [-8739.26, low(0xb5aea5, 2.6, 0.7)],
    [-8737.32, box({
      wall: 0xb5aea5, trim: 0xe0e0de, door: 0xd2d1cc, frame: 0xe0e0de, fascia: 0xc8c8c4, tile: 0x4c4f54, bare: true, at: 1.8, garage: 2.6,
      grid: [3, 4], mid: [1.75, 1.75], balcony: [1.75, 3, 0xe0e0de], mansards: [[-0.3, 3.95, 0, 1.05, 2, 0.4, 5]], flank: [3.4, 0.75],
    }, 1.5, 1.7)],
    [-8723, low(0xb5aea5, 5.9, 0.7)],
    [-8739.45, side(0xb5aea5)],
  ],
  '0085091': [
    [-8743.19, box({
      wall: 0xe2e2df, trim: 0x2b2c32, sash: 0x3a3b42, glass: 0x59606c, door: 0xe2e2df, garage: false, blank: 1, bare: true, tile: 0x40444c,
      end: 0xe2e2df, rake: 0x2b2c32, cut: [5.6, 1.25, 5.9], peak: [2.4, 5.2, 2.2], more: [[2.1, 3.5, 1.9, 1.65]],
      slabs: [[0, 4.81, 5.9, 0.85, 0.08, 0x8f8076], [0, 4.81, 4.95, 0.95, 0.04, 0x2b2c32], [0, 4.81, 3.85, 0.12, 0.06, 0x2b2c32],
        [-0.02, 4.83, 1.35, 0.14, 0.08, 0x2b2c32], [0, 0.13, 5, 3.7, 0.06, 0x2b2c32], [0.95, 1.07, 3.9, 2.6, 0.06, 0x2b2c32],
        [3.1, 3.22, 3.9, 2.6, 0.06, 0x2b2c32], [3.95, 4.07, 3.9, 2.6, 0.06, 0x2b2c32], [4.68, 4.81, 5, 3.7, 0.06, 0x2b2c32],
        [2.34, 2.46, 1.25, 2, 0.35, 0x2b2c32, 0.05], [1.3, 1.42, 1.25, 1.25, 0.35, 0x2b2c32, 0.05],
        [3.38, 3.5, 1.25, 1.25, 0.35, 0x2b2c32, 0.05], [1, 3.8, 0.35, 0.12, 0.35, 0x2b2c32, 0.05]],
      discs: [[0.55, -4.48, 0.34, 0.38, 0.06, 0xe2e2df], [1.45, -4.48, 0.34, 0.38, 0.06, 0xe2e2df],
        [2.35, -4.48, 0.34, 0.38, 0.06, 0xe2e2df], [3.25, -4.48, 0.34, 0.38, 0.06, 0xe2e2df], [4.2, -4.48, 0.34, 0.38, 0.06, 0xe2e2df]],
      plants: [0.3, 1.8],
    }, 1, 1)],
    [-8745.83, {
      ...low(0xe2e2df, 2.9, 1.25),
      slabs: [[0, 2.88, 5.9, 0.85, 0.08, 0x8f8076], [0, 2.88, 4.95, 0.95, 0.04, 0x2b2c32], [0, 2.88, 3.85, 0.12, 0.06, 0x2b2c32],
        [0, 2.88, 1.37, 0.12, 0.06, 0x2b2c32], [0, 0.13, 5, 3.7, 0.06, 0x2b2c32],
        [1.1, 1.22, 3.9, 2.6, 0.06, 0x2b2c32], [2.1, 2.22, 3.9, 2.6, 0.06, 0x2b2c32]],
      discs: [[0.5, -4.48, 0.34, 0.38, 0.06, 0xe2e2df], [1.4, -4.48, 0.34, 0.38, 0.06, 0xe2e2df], [2.3, -4.48, 0.34, 0.38, 0.06, 0xe2e2df]],
    }],
    [-8743.41, box({
      wall: 0xe2e2df, trim: 0x2b2c32, sash: 0x3a3b42, glass: 0x59606c, door: 0x36353b, frame: 0x2b2c32, tile: 0x40444c, end: 0xe2e2df,
      rake: 0x2b2c32, bare: true, at: 1.75, garage: 2.6, mid: [1.75, 1.75], peak: [1.75, 3.9, 2], flank: [3, 1.3],
      slabs: [[0, 3.49, 3.05, 0.9, 0.04, 0x2b2c32], [-0.02, 3.51, 0.2, 0.14, 0.08, 0x2b2c32], [0, 0.13, 5.8, 5.8, 0.06, 0x2b2c32],
        [3.36, 3.49, 5.8, 5.8, 0.06, 0x2b2c32], [0.75, 0.87, 2.2, 2.1, 0.06, 0x2b2c32], [2.63, 2.75, 2.2, 2.1, 0.06, 0x2b2c32],
        [1.69, 1.81, 0, 1.8, 0.35, 0x2b2c32, 0.05], [0.95, 1.07, 0, 1.1, 0.35, 0x2b2c32, 0.05], [2.43, 2.55, 0, 1.1, 0.35, 0x2b2c32, 0.05],
        [0.7, 2.8, 0.85, 0.12, 0.35, 0x2b2c32, 0.05]],
      discs: [[0.55, -2.6, 0.32, 0.36, 0.06, 0xe2e2df], [1.35, -2.6, 0.32, 0.36, 0.06, 0xe2e2df], [2.15, -2.6, 0.32, 0.36, 0.06, 0xe2e2df],
        [2.95, -2.6, 0.32, 0.36, 0.06, 0xe2e2df]],
    }, 1.6, 1.5)],
    [-8745.3, {
      ...side(0xe2e2df),
      slabs: [[0, 5.5, 0.2, 0.14, 0.06, 0x2b2c32], [0, 5.5, 2.25, 0.12, 0.05, 0x2b2c32], [0, 5.5, 3.1, 0.12, 0.05, 0x2b2c32],
        [0, 0.13, 5.8, 5.8, 0.05, 0x2b2c32], [1.7, 1.82, 5.8, 5.8, 0.05, 0x2b2c32], [3.5, 3.62, 5.8, 5.8, 0.05, 0x2b2c32]],
    }],
    [-8729.45, low(0xe2e2df, 5.9, 1.25)],
  ],
  '0079097': [
    [-8749.79, box({
      wall: 0xabb1b0, trim: 0xc3c8c6, sash: 0xd8dbd9, glass: 0x8bada2, door: 0xabb1b0, garage: false, blank: 1, cut: [5.5, 0.9, 5.9],
      more: [[2.1, 3.15, 2.1, 1.6]],
      slabs: [[0.7, 3.5, 3.65, 0.14, 0.4, 0xb4bab8], [-0.35, 5, 1.02, 0.26, 0.5, 0xc3c8c6, 0.9]], stacks: [[3.2, 0.9, -3, 2.1, 0.25]],
    }, 1, 1)],
    [-8751.99, low(0xabb1b0, 2.8, 0.9)],
    [-8749.52, box({
      wall: 0xabb1b0, trim: 0xc3c8c6, sash: 0xd8dbd9, glass: 0x8bada2, door: 0xa9b0b0, frame: 0x868d8d, at: 1.8, garage: 2.7,
      grid: [3, 4, 0, 0x959c9c], mid: [1.65, 1.65], flank: [3.1, 0.95], slabs: [[0.6, 2.9, 2.45, 0.14, 0.4, 0xb4bab8]],
    }, 1.7, 1.45)],
    [-8735.14, low(0xabb1b0, 5.9, 0.9)],
    [-8751.34, side(0xabb1b0)],
  ],
  '0096882': [
    [-8755.25, {
      wall: 0x84b6cc, lower: 0xd6dbdf, trim: 0xe9ebec, door: 0xdce0e3, frame: 0xc2c9cf, end: 0xb9bfc4, rake: 0xe2e5e7, tile: 0x62656b,
      gable: 0, garage: 3, jut: [-0.05, 4.05], windows: [[2.5, 1.5], [2.4, 1.5]], mid: [2, 6.2], peak: [2, 4.4, 1],
      slabs: [[4, 4.3, -0.75, 0.4, 0.34, 0x8f979d, 0.04], [-0.1, 4.1, 3.12, 0.2, 0.42, 0x74a8c2], [0, 8.33, 5.8, 0.3, 0.05, 0x74a8c2]],
      stacks: [[-0.35, 0.85, -0.9, 0, 1.2]], flue: 0xb4bcc2, alley: [-1.45, -0.2, 0x9aa4ac, 0.5, 0xd6dbdf],
      hedges: [[3.65, 4.55, 1.3, 1.9]],
    }],
    [-8758.6, { ...side(0x84b6cc), trim: 0xe9ebec, sash: 0xe9ebec, more: [[5.5, 1.5, 1.5, 0.9]] }],
    [-8741.61, side(0x84b6cc)],
  ],
  '0091018': [
    [-8760.72, {
      wall: 0x85878c, trim: 0xe0e0e0, door: 0x686f8a, frame: 0xe2e4e8, end: 0x8e9095, rake: 0x6c6e74, fascia: 0x4e5056, tile: 0x4b4c50,
      bare: true, garage: 2.9, grid: [3, 5], jut: [-0.05, 4.05], windows: [[2.5, 1.6], [1.35, 2]], mid: [2, 6.15],
      quoins: 0x6e7076, shutters: 0x484c56, plain: -1, leaf: 0.5, peak: [2, 2.7, 0.65],
      mansards: [[-0.35, 8.65, 0, 2, 1.5, 0.35, 6.5], [-0.4, 4.4, 0, 2.15, 1.7, 0.75, 5]],
      slabs: [[-0.1, 4.1, 3.2, 0.26, 0.44, 0x4e5056], [0, 8.33, 4.95, 0.26, 0.03, 0x5c6068], [4.85, 5, 1, 0.3, 0.16, 0xd8d8d6],
        [7.3, 7.45, 1, 0.3, 0.16, 0xd8d8d6]],
      stacks: [[-0.4, 0.95, -0.7, -2.8, 2.2]], alley: [-1.8, -0.95, 0x6a6a6c, 0.8], plants: [4.2],
    }],
    [-8763, side(0x85878c)],
    [-8745.92, side(0x85878c)],
  ],
  '0090631': [
    [-8764.89, {
      wall: 0xb5ada2, trim: 0xd8d6d0, door: 0x978a7e, frame: 0xc4bfb6, fascia: 0x8d8a84, tile: 0x64646a, bare: true, garage: 2.9,
      jut: [-0.05, 4.35], windows: [[2.9, 1.5], [1.7, 1.6]], mid: [2.1, 6.35], shutters: 0xb8a296, plain: -1, leaf: 0.45,
      slabs: [[0.4, 3.8, 2.55, 0.12, 0.72, 0xb9b2a6, 0.4], [4.4, 8.42, 2.98, 0.72, 0.05, 0xc6c0b4],
        [4.4, 8.42, 2.28, 0.06, 0.08, 0xd8d6d0]], mansards: [[-0.4, 8.8, 0, 1.3, 3.2, 0.45, 7.5], [-0.45, 4.8, 0, 1, 2.5, 0.85, 5]],
      stacks: [[-0.3, 0.9, -1, -0.1, 1.5]], alley: [-1.45, -0.2, 0x8e867c],
      hedges: [[3.7, 4.6, 1.5, 1.8], [6.6, 8.3, 1.4, 2.3], [-0.4, 0.3, 1.2, 1]],
    }],
    [-8766.45, { ...side(0xb5ada2), more: [[4.2, 1.6, 0.9, 0.8]], sash: 0x3c3c40 }],
    [-8749.68, side(0xb5ada2)],
  ],
  '0074310': [
    [-8766.96, box({
      wall: 0x9dacb1, trim: 0xe4e6e6, block: 0x70777c, door: 0x9dacb1, fascia: 0x565a60, tile: 0x50545a, garage: false, blank: 1,
      bare: true, attic: [0, 4.95, 0, 9, 2.1], crest: 1.2, third: [[2.6, 1.3]], more: [[2.5, 3.9, 2.8, 2.1]],
      mansards: [[-0.3, 5.3, 0.45, 0.5, 0.5, 0.5, 0.05]], slabs: [[0.95, 4.3, 6.8, 2.2, 0.06, 0x9a6c5f]],
      hedges: [[0.95, 4.2, 0.45, 0.35]], plants: [0.35, 4.75], stacks: [[1.3, 0.95, -3.2, 2.9, 4]], flue: 0x8a8e92,
    }, 1, 1)],
    [-8767.88, side(0x9dacb1)],
    [-8765.65, box({
      wall: 0x9dacb1, trim: 0xd4d8d8, sash: 0xe4e6e6, door: 0x5a6668, frame: 0x50565c, end: 0x8a979b, rake: 0x565a60, tile: 0x50545a,
      bare: true, storey: 3.3, at: 1.75, garage: 2.7, mid: [1.75, 1.75], shutters: 0x667075, leaf: 0.5,
      peak: [1.75, 4.2, 1.1],
      slabs: [[0.6, 2.9, 2.55, 0.14, 0.4, 0x667075], [0.8, 0.92, 2.75, 0.2, 0.26, 0x667075], [2.55, 2.67, 2.75, 0.2, 0.26, 0x667075]],
      plants: [3.5],
    }, 1.5, 1.65)],
    [-8750.37, side(0x9dacb1)],
    [-8766.3, side(0x9dacb1)],
  ],
  '0059250': [
    [-8769.68, box({
      wall: 0x8f9a94, trim: 0xe3e5e2, sash: 0xe6e8e5, glass: 0x8b9496, door: 0xdcddda, frame: 0xe3e5e2, fascia: 0xd9dbd8, end: 0x8f9a94,
      rake: 0xe3e5e2, tile: 0x5a5d60, bare: true, at: 6.45, garage: 2.9, grid: [4, 4],
      jut: [4.35, 8.75], mid: [6.5, 6.5], cut: [-4.4, 0.6, 3.4], peak: [6.55, 5, 1.3], saddle: [0.2, 4.3, 3, 0.85, 0.6],
      more: [[2.15, 3.35, 2.6, 1.6]], slabs: [[-0.15, 4.4, 0.7, 0.14, 0.34, 0xd9dbd8]],
      stacks: [[-0.8, 1.05, -2.6, -2.1, 1.5]],
    }, 2.2, 1.6)],
    [-8753.44, low(0x8f9a94, 3.4, 0.6)],
    [-8771.31, { ...side(0x8f9a94), fascia: 0xd9dbd8, hedges: [[3.5, 5.2, 0.7, 2.4]] }],
  ],
  '0054251': [
    [-8771.69, box({
      wall: 0xa79c9a, upper: 0xa79c9a, trim: 0xcfc8c8, sash: 0xd8d6d6, door: 0xdcdedf, frame: 0xc8c6c6, fascia: 0x7a6a6c, end: 0x9c9093,
      rake: 0x7a6a6c, tile: 0x6a5f62, bare: true, at: 7, garage: 2.6, jut: [4.65, 8.95], mid: [6.8, 6.8],
      cut: [-4.65, 0.85, 3.2], peak: [2.35, 5.2, 0.9], more: [[2.1, 3.15, 2.6, 1.7]], mansards: [[4.3, 9.3, 0, 1.15, 2.5, 0.75, 6]],
      slabs: [[4.6, 9, 3.15, 0.26, 0.42, 0x4f474b], [6.1, 6.7, 2.05, 0.28, 0.38, 0xd8dade], [6.9, 7.5, 2.05, 0.28, 0.38, 0xd8dade],
        [6.1, 6.8, 3.6, 0.22, 0.07, 0x3a383e], [7.2, 7.9, 3.6, 0.22, 0.07, 0x3a383e]],
      hedges: [[-0.2, 3.9, 1.3, 1.1]], plants: [4.3],
    }, 1.5, 1.15)],
    [-8755.22, low(0xa79c9a, 3.2, 0.85)],
    [-8772.1, side(0xa79c9a)],
  ],
  // The corner houses of Berkshire Way, each under one wide hipped roof. 50 has
  // its picture windows toward the lake and its garages at the far end of the
  // side street, 2 its garage at the west end and a balcony toward Country Club.
  '0027667': [
    [-8773.1, box({
      wall: 0xaea796, trim: 0xe4e2da, sash: 0xeceae4, glass: 0x7f9a96, door: 0xaea796, fascia: 0x8a8a84, tile: 0x6c6e70, garage: false,
      blank: 1, bare: true, more: [[2.05, 2.05, 3.1, 1.65], [7.5, 2.05, 2.4, 1.65]], mansards: [[-0.75, 10.1, 0, 2.3, 5, 0.75, 20.3]],
      fences: [[-0.8, 8.8, 0x6c4c44, 3, 1.35]], hedges: [[-0.6, 9.2, 2.3, 1.9]],
      stacks: [[0.2, 1.05, -1.6, 2.2, 2.6], [5.6, 1, -7.5, 2.6, 3.1], [3.9, 0.7, -9.2, 2.6, 2.7]],
    }, 1, 1)],
    [-8772.49, box({
      wall: 0xaea796, trim: 0xd8d4c8, sash: 0xe4e2da, door: 0x8f8778, frame: 0x766e62, fascia: 0x8a8a84, blank: 1, bare: true, at: 17.5,
      garage: 2.7, more: [[14.3, 2, 0.95, 1.4], [17.6, 2, 0.95, 1.4]],
      slabs: [[13.6, 15, 2.4, 0.14, 0.4, 0x4f463e], [16.9, 18.3, 2.4, 0.14, 0.4, 0x4f463e], [12.95, 15.75, 5.9, 2.95, 0.04, 0x766e62],
        [13.05, 15.65, 5.9, 2.85, 0.06, 0x8f8778]], hedges: [[0.5, 4.5, 1.3, 1.2]],
    }, 1, 1)],
    [-8753.07,
      { ...side(0xaea796), bare: true, trim: 0xe4e2da, sash: 0xeceae4, more: [[7.3, 2.35, 1.9, 1.75]], hedges: [[4.5, 6.6, 1, 1.2]] }],
    [-8753.14, { ...side(0xaea796), bare: true }],
  ],
  '0025495': [
    [-8719.37, box({
      wall: 0x8e8362, trim: 0x3c342c, sash: 0x3a342e, glass: 0x6c6a70, door: 0x8e8362, fascia: 0x6e675c, tile: 0x625c56, garage: false,
      blank: 1, bare: true, storey: 2.5, panels: [[0, 3.3, 0xcac4a8]], joints: [[0, 3.3, 0.28, 0x8f8a72]],
      more: [[1.6, 2.3, 1.6, 1.4], [1.6, 5.3, 1.8, 1.6], [6.1, 5.3, 2.7, 2.1]], balcony: [6.2, 4.3, 0xc4c9d4],
      mansards: [[-0.9, 11, 0, 2, 5, 0.9, 20.5]],
      slabs: [[4, 8.4, 2.48, 2, 0.02, 0x4a4338], [4.9, 7.3, 2.48, 1.75, 0.03, 0x2e2d33], [3.9, 10.1, 2.85, 0.08, 0.06, 0x5a4c40]],
      stacks: [[9.6, 1, -3.6, 2, 1.7]], hedges: [[4.6, 7.6, 1.4, 1.9], [8.8, 10.2, 1.2, 1.1], [1.6, 3.4, 1.2, 1.3]],
    }, 1, 1)],
    [-8738.9, box({
      wall: 0x8e8362, upper: 0xcac4a8, trim: 0x3c342c, sash: 0x3a342e, glass: 0x6c6a70, door: 0xd6d0b4, frame: 0x40382f, fascia: 0x6e675c,
      blank: 1, bare: true, at: 2.6, garage: 2.6, grid: [4, 6, 0, 0x6a6052], jut: [15.1, 19.66],
      panels: [[0, 4.6, 0xcac4a8], [15.1, 4.48, 0xcac4a8]], joints: [[0, 4.6, 0.28, 0x8f8a72], [15.1, 4.5, 0.28, 0x8f8a72]],
      more: [[2.3, 2.2, 1.5, 1.5], [7.4, 2.2, 2, 1.5], [12.6, 2.2, 2.3, 1.5], [18.2, 2.2, 2.2, 1.5], [12.3, 5.1, 3.6, 1.4],
        [17.9, 5.1, 2, 1.5]],
      slabs: [[1.4, 3.2, 2.55, 0.2, 0.4, 0x4a4640], [4.6, 15.1, 3.05, 0.1, 0.08, 0x5a4c40], [14.35, 14.5, 5.6, 2.6, 0.26, 0x2c2824, 0.15],
        [14.65, 14.8, 5.6, 2.6, 0.26, 0x2c2824, 0.15], [14.95, 15.1, 5.6, 2.6, 0.26, 0x2c2824, 0.15]],
      hedges: [[7.5, 14.4, 1.4, 1.7], [14.7, 19.4, 1.5, 1.4]], fences: [[-13.6, -0.2, 0xa4704a, 0.2, 1.8]],
    }, 1, 1)],
    [-8718.89, { ...side(0x8e8362), bare: true, trim: 0x3c342c, sash: 0x3a342e, more: [[9, 2.2, 1.6, 1.3]] }],
    [-8738.54, { ...side(0xcac4a8), bare: true, trim: 0x3c342c, sash: 0x3a342e, more: [[3, 2.3, 1.6, 1.4], [7, 2.3, 1.6, 1.4]] }],
  ],
  // Country Club Drive, 206 to 296, from the side and front cameras of November
  // 11, 2016, with 278 and 284 from the drive of December 15, 2019. 218, 242, 248,
  // 260, 266 and 296 are legible on the walls and 224 and 278 at the kerb.
  '0095130': [
    [-8718.71, {
      wall: 0xdddcd4, lower: 0xd6d6ce, trim: 0xe9e9e5, glass: 0xa2a59f, door: 0xdcdcd6, frame: 0xe9e9e5, fascia: 0xe2e2de, end: 0xdcdbd0,
      rake: 0xe9e9e5, tile: 0x464950, bare: true, garage: 2.6, grid: [3, 5, 0, 0xc2c2bc], jut: [3.75, 7.97],
      windows: [[2.2, 1.35], [2.8, 1.5]], mid: [1.95, 5.8], peak: [5.86, 4.6, 1.25], courses: [0.2, 0xbdbdb4],
      discs: [[5.86, 0.5, 0.17, 0.17, 0.67, 0xd2d1c6, 0xb4b3aa]],
      slabs: [[0.35, 3.5, 2.5, 0.18, 0.5, 0xe9e9e5], [0.42, 0.5, 2.35, 2.35, 0.45, 0xe9e9e5, 0.08],
        [0.72, 0.8, 2.35, 2.35, 0.45, 0xe9e9e5, 0.08], [3.08, 3.16, 2.35, 2.35, 0.45, 0xe9e9e5, 0.08],
        [3.36, 3.44, 2.35, 2.35, 0.45, 0xe9e9e5, 0.08],
        [3.7, 8.02, 3.14, 0.16, 0.44, 0xe9e9e5], [3.7, 8.02, 0.22, 0.2, 0.46, 0xe9e9e5], [0, 3.75, 2.96, 0.06, 0.05, 0xc8c8c0],
        [3.95, 4.07, 3.68, 0.55, 0.3, 0xe9e9e5], [4.27, 4.39, 3.68, 0.55, 0.3, 0xe9e9e5],
        [7.33, 7.45, 3.68, 0.55, 0.3, 0xe9e9e5], [7.65, 7.77, 3.68, 0.55, 0.3, 0xe9e9e5]],
      mansards: [[-0.35, 8.25, 0, 1, 2.3, 0.45, 7]], stacks: [[7.1, 0.75, -3.6, 2.2, 1.2]],
      hedges: [[-0.35, 0.35, 1, 1.5], [3.45, 4.3, 1, 1.6], [7.5, 8.3, 1, 1.5]],
    }],
    [-8733.1, side(0xdddcd4)],
    [-8717.28, side(0xdddcd4)],
  ],
  '0088406': [
    [-8717.28, box({
      wall: 0xa69586, trim: 0xe6e2d6, sash: 0xe9e6de, door: 0xded9ca, frame: 0xe6e2d6, fascia: 0xe6e2d6, blank: 1, cut: [4.2, 0.6, 2.9],
      at: 1.7, garage: 2.4, grid: [2, 4, 0, 0xc2bdae], more: [[1.65, 2.7, 2.3, 1.6]], panels: [[0, 3.34, 0x4c4852, 1]],
      slabs: [[-0.03, 3.34, 3, 0.1, 0.08, 0xe6e2d6], [-0.4, 3.35, 0.72, 0.26, 0.6, 0xe6e2d6, 1]], plants: [0.2],
    }, 1, 1)],
    [-8730.76, low(0xa69586, 2.9, 0.6)],
    [-8715.3, box({
      wall: 0xa69586, lower: 0x4c4852, trim: 0xe6e2d6, sash: 0xe9e6de, door: 0xded9ca, frame: 0xe6e2d6, fascia: 0xe6e2d6, at: 2.4,
      garage: 2.7, grid: [2, 4, 0, 0xc2bdae], jut: [-0.05, 4.85], mid: [2.35, 2.35], flank: [3.4, 0.65],
      slabs: [[0.95, 1.22, 2.12, 1.62, 0.39, 0xa9b0b0], [3.48, 3.75, 2.12, 1.62, 0.39, 0xa9b0b0], [0.85, 3.85, 2.22, 0.1, 0.44, 0xe6e2d6],
        [1, 3.7, 2.62, 0.05, 0.68, iron, 0.3], [1, 3.7, 2.34, 0.04, 0.68, iron, 0.04], [1, 1.05, 2.72, 0.42, 0.68, iron, 0.05],
        [2.32, 2.37, 2.72, 0.42, 0.68, iron, 0.05], [3.65, 3.7, 2.72, 0.42, 0.68, iron, 0.05],
        [-0.6, 5.35, -0.05, 0.28, 0.8, 0xe6e2d6, 1.5], [-0.75, 0.6, 5.85, 0.75, 0.6, 0xa89882]],
      hedges: [[-0.35, 0.25, 0.9, 3], [4.55, 5.6, 0.9, 2.2]],
    }, 2.15, 1.6)],
    [-8713.61, side(0xa69586)],
  ],
  '0097058': [
    [-8713.72, {
      wall: 0x918f95, trim: 0x2e2e34, sash: 0xe0e0e0, door: 0x8a898f, frame: 0x2e2e34, fascia: 0x2e2e34, garage: 2.6, hip: true, flush: 0,
      pitch: 1.5, tile: 0x50535a, jut: [3.45, 7.72], windows: [[1.5, 2.05], [2.4, 1.65]], mid: [2, 5.5], balcony: [1.75, 3.35, 0x2e2e34],
      grid: [1, 4, 0, 0x7d7c82],
      battens: [[3.45, 7.72, 0.36, 0x7b7a81, 2.96, 2.96, 0.36]],
      slabs: [[0.02, 0.12, 2.96, 2.96, 0.84, 0x2e2e34, 0.1], [3.3, 3.4, 2.96, 2.96, 0.84, 0x2e2e34, 0.1],
        [0, 3.45, 0.02, 0.14, 0.95, 0x2e2e34], [-0.1, 7.8, 3.15, 0.26, 0.5, 0x2e2e34], [4.2, 4.3, 2.3, 1.95, 0.42, 0x2e2e34],
        [6.7, 6.8, 2.3, 1.95, 0.42, 0x2e2e34], [4.2, 6.8, 2.3, 0.1, 0.42, 0x2e2e34], [4.2, 6.8, 0.42, 0.1, 0.42, 0x2e2e34]],
      stacks: [[8.1, 0.95, -1.3, -0.2, 1.9]], alley: [8.6, 9.7, 0x55545a, 0.9], plants: [7.2],
    }],
    [-8715.71, side(0x918f95)],
    [-8726.84, side(0x918f95)],
  ],
  '0077568': [
    [-8710.07, {
      wall: 0xd4d0c0, upper: 0xd0ccbc, trim: 0xe4e2d8, door: 0xd2cfc2, frame: 0xdedbd0, lights: 0x4a4a4e, fascia: 0xdedbd0, garage: 2.9,
      grid: [3, 5, 0, 0xe2e0d6], bare: true, jut: [4.4, 9.02], windows: [[2.7, 1.55], [3, 1.6]], mid: [2.25, 6.9],
      balcony: [2.2, 4.35, 0xd8d5c8],
      battens: [[4.4, 9.02, 0.24, 0xb2aea0, 2.96, 2.96, 0.36]],
      slabs: [[-0.4, 4.4, 0.18, 0.26, 0.75, 0xdedbd0, 1.4], [3.9, 9.7, -0.12, 0.3, 0.95, 0xdedbd0, 1.8],
        [5.6, 9.4, 2.62, 0.2, 0.85, 0xdedbd0, 0.5], [4.35, 9.1, 3.12, 0.18, 0.44, 0xdedbd0],
        [-0.45, 0.1, 5.95, 1, 0.5, 0x9a5044]],
      hedges: [[4.1, 5, 0.8, 1.1]], plants: [8.9],
    }],
    [-8722.6, side(0xd4d0c0)],
    [-8705.08, side(0xd4d0c0)],
  ],
  '0075661': [
    [-8708.02, box({
      wall: 0xd4d0c0, trim: 0xe9e7df, door: 0xcdc8b2, frame: 0x8c3436, fascia: 0x8c3436, tile: 0x6b6a68, bare: true, at: 2, garage: 2.5,
      grid: [3, 5, 0, 0xaea992], mid: [1.95, 1.95], courses: [0.2, 0xb0ac9c], joints: [[0, 3.74, 0.2, 0xb0ac9c]],
      slabs: [[0.95, 2.95, 2.42, 0.16, 0.4, 0x8c3436]], mansards: [[-0.4, 4.15, 0, 1, 2.1, 0.45, 5]], flank: [-3.4, 0.9],
    }, 1.45, 1.6)],
    [-8705.74, { ...low(0xd4d0c0, 2.5, 0.9), joints: [[0, 2.39, 0.2, 0xb0ac9c]] }],
    [-8703.83, box({
      wall: 0xd4d0c0, trim: 0xe9e7df, door: 0xd4d0c0, garage: false, blank: 1, bare: true, tile: 0x5c5c60, end: 0xd4d0c0, rake: 0x8c3436,
      cut: [5.8, 0.9, 5.9], peak: [2.5, 5.7, 1.5], more: [[2.55, 3.3, 2.6, 1.85]],
      joints: [[0, 5.02, 0.2, 0xb0ac9c]],
      slabs: [[1, 4.1, 1.42, 0.12, 0.75, 0xae5446], [1, 4.1, 1.3, 0.14, 0.55, 0xae5446], [1, 4.1, 1.18, 0.14, 0.35, 0xae5446],
        [0.9, 4.2, 3.75, 0.16, 0.5, 0x8c3436], [2.35, 2.65, -0.35, 0.4, 0.34, 0xe9e7df, 0.04]],
    }, 1, 1)],
    [-8700.8, { ...low(0xd4d0c0, 1, 0.9), cut: [-5.9, 0.9] }],
    [-8718.98, side(0xd4d0c0)],
  ],
  '0050767': [
    [-8699.61, box({
      wall: 0xb9b2aa, trim: 0x5e5456, sash: 0xdedcd8, door: 0xd2d0cb, frame: 0x5e5456, lights: 0x2a2c32, fascia: 0x4c4446, tile: 0x5e5c5e,
      end: 0xb4b0a8, rake: 0x4c4446, bare: true, at: 1.8, garage: 2.4, grid: [3, 5, 1, 0xb6b4b0], jut: [-0.05, 3.5], mid: [1.7, 1.7],
      cut: [5.17, 1.15, 3.4], peak: [1.72, 4.2, 1.35], balcony: [1.75, 2.9, iron], more: [[5.75, 3.8, 2.2, 2.15]],
      mansards: [[3.5, 9.05, 1.15, 1.25, 2.6, 0.45, 5, -1]],
      slabs: [[4.05, 4.6, 3.8, 2.15, 0.06, 0x6a6264], [4.1, 4.55, 3.75, 1.3, 0.08, 0xb2aca6], [4.1, 4.55, 2.35, 0.65, 0.08, 0xb2aca6],
        [6.9, 7.45, 3.8, 2.15, 0.06, 0x6a6264], [6.95, 7.4, 3.75, 1.3, 0.08, 0xb2aca6], [6.95, 7.4, 2.35, 0.65, 0.08, 0xb2aca6]],
      stacks: [[8.75, 1, -1.5, -2.3, 0.4]], alley: [9.3, 10.4, 0x6c645f, 1.4], hedges: [[3.5, 8.6, 1, 1.5], [-0.5, 0.25, 0.8, 1.9]],
    }, 1.6, 2)],
    [-8694.07, { ...low(0xb9b2aa, 1, 1.15), cut: [-3.4, 1.15] }],
    [-8713.2, side(0xb9b2aa)],
  ],
  '0100272': [
    [-8692.72, {
      wall: 0xb8a88c, trim: 0x7c2e36, sash: 0xdcdcda, door: 0xdedac8, frame: 0x7c2e36, lights: 0x3a3c40, fascia: 0x7c2e36, end: 0xe0e0dc,
      rake: 0x7c2e36, tile: 0x7e5e4e, bare: true, garage: 2.7, grid: [2, 5, 0, 0xc6c2b0], jut: [3.9, 7.95],
      windows: [[2.6, 1.55], [2.5, 1.55]], mid: [1.95, 5.9], peak: [5.92, 4.6, 1.3], panels: [[0, 3.9, 0xdedfdc, -1]],
      courses: [0.25, 0xbcbdba, -1], battens: [[5, 6.9, 0.3, 0xc2c2be, 0.05, 0.6, 0.66]],
      mansards: [[-0.35, 8.25, 0, 1.15, 1.6, 0.45, 6.5]],
      slabs: [[3, 4.35, 5.85, 0.5, 0.8, 0x9a6050], [-0.4, 0.45, 5.85, 1.1, 0.12, 0x9a6050]], stacks: [[7.3, 0.85, -3.6, 2.2, 1.5]],
      hedges: [[-0.3, 0.3, 0.8, 1.3], [3.05, 3.6, 0.6, 1.9], [3.75, 4.3, 0.6, 1.9]],
    }],
    [-8703.02, side(0xb8a88c)],
    [-8687.03, side(0xb8a88c)],
  ],
  '0096966': [
    [-8685.63, {
      wall: 0x888c7c, trim: 0xe2e2da, door: 0xdadcdf, frame: 0x50363c, lights: 0x1e1e24, fascia: 0x3c4038, end: 0x888c7c, rake: 0x788064,
      tile: 0x414944, bare: true, garage: 2.7, grid: [3, 5, 1, 0xc0c3c8], jut: [3.9, 7.97], quoins: 0x7b806e,
      windows: [[1.3, 1.85], [2.5, 1.7]], mid: [2, 5.95], shutters: 0x5e4044, plain: 1, leaf: 0.6, balcony: [2, 3, iron],
      peak: [5.95, 1.7, 0.55], mansards: [[-0.3, 8.2, 0, 1.5, 1.5, 0.4, 6], [3.55, 8.35, 0, 1.75, 1.9, 0.75, 5]],
      slabs: [[5.25, 6.65, 0.02, 0.56, 0.62, 0x888c7c, 0.7], [3.95, 4.55, 3.3, 0.24, 0.34, 0x888c7c],
        [4.05, 4.5, 3.52, 0.22, 0.24, 0x888c7c], [7.35, 7.95, 3.3, 0.24, 0.34, 0x888c7c], [7.4, 7.85, 3.52, 0.22, 0.24, 0x888c7c],
        [5.5, 6.4, -1.75, 0.3, -1, 0xd6d8d8, 0.05],
        [-0.05, 0.6, 5.85, 1, 0.14, 0xb48e58], [3.3, 3.95, 5.85, 1, 0.14, 0xb48e58]],
      stacks: [[7.3, 0.85, -3.4, 2.2, 1.5]], hedges: [[3.25, 4.4, 0.8, 1.2], [3.5, 4.8, 1.8, 0.8], [7.6, 8.5, 0.8, 1]], plants: [0.3],
    }],
    [-8694.91, side(0x888c7c)],
    [-8679.27, side(0x888c7c)],
  ],
  '0077177': [
    [-8678.04, {
      wall: 0x9a7460, upper: 0xd6d3c4, trim: 0x54342e, sash: 0xe6e6e2, door: 0xcfccbc, frame: 0x54342e, lights: 0x3c3a3a, fascia: 0x45302c,
      tile: 0x94604f, hip: true, flush: 0, pitch: 1.6, garage: 2.7, grid: [2, 5, 0, 0xb6b3a4], jut: [3.9, 7.87],
      windows: [[2.3, 1.9], [2.4, 1.6]], mid: [1.95, 5.9], balcony: [2, 2.9, iron], courses: [0.24, 0xb2b0a2, 1],
      slabs: [[-0.03, 3.9, 3.12, 0.3, 0.06, 0x54342e], [3.85, 7.92, 3.14, 0.18, 0.44, 0x54342e], [4.1, 4.3, 3.45, 0.36, 0.34, 0x54342e],
        [7.4, 7.6, 3.45, 0.36, 0.34, 0x54342e], [-0.05, 0.6, 5.8, 1.05, 0.12, 0xb4a48e], [3.4, 4.5, 5.8, 1.05, 0.12, 0xb4a48e],
        [7.3, 7.85, 5.8, 1.05, 0.12, 0xb4a48e]],
      stacks: [[7.2, 0.85, -3.6, 2.3, 1.4]], plants: [0.1, 3.9],
    }],
    [-8676.18, side(0x9a7460)],
    [-8688.96, side(0x9a7460)],
  ],
  '0058829': [
    [-8670.4, {
      wall: 0xe0e0e0, upper: 0xe0e0e0, trim: 0xd9d6ac, sash: 0xe9e9e6, door: 0xdedfe0, frame: 0xd9d6ac, lights: 0x1e1e22, fascia: 0xdddabc,
      garage: 2.6, grid: [3, 5, 1, 0xd2d0b0], jut: [3.4, 8.45], blank: -1, windows: [[1, 1], [3.1, 1.9]], mid: [1.7, 5.75],
      cut: [-3.4, 0.6, 3.2], more: [[1.65, 2.7, 2.4, 1.6]], panels: [[0, 3.4, 0xd8d4b0]],
      slabs: [[-0.05, 3.42, 3.15, 0.55, 0.36, 0xe0e0e0], [-0.03, 3.4, 5.8, 2.65, 0.02, 0xdcdcd4],
        [-0.5, 3.5, 0.72, 0.26, 0.65, 0xdddabc, 1.1], [2.9, 9.1, -0.06, 0.3, 0.9, 0xdddabc, 1.8]],
      stacks: [[8.85, 0.8, -1.6, -0.2, 0.4]], alley: [8.45, 9.4, 0x8a7a72, 1, 0xe0e0e0],
      hedges: [[-0.5, 0.35, 0.9, 1.6], [3.5, 4.4, 0.9, 2], [7.7, 8.6, 0.9, 2]],
    }],
    [-8681.6, low(0xdedac4, 3.2, 0.6)],
    [-8663.68, side(0xe0e0e0)],
  ],
  '0079716': [
    [-8665.14, box({
      wall: 0xe0d6d4, trim: 0xe9e6e2, glass: 0x8d9398, door: 0xdde0e2, frame: 0xc2593f, lights: 0x3a3c42, fascia: 0xc2593f, end: 0xdcd4d2,
      rake: 0xc2593f, tile: 0x74767a, bare: true, at: 2.05, garage: 2.8, grid: [2, 5, 0, 0xc4c8cc], mid: [1.95, 1.95],
      peak: [2.05, 4.8, 1.05], flank: [-3.4, 0.5],
      slabs: [[1.1, 2.8, 1.38, 0.06, 0.07, 0xe9e6e2], [0, 4.07, 2.96, 0.05, 0.05, 0xc8bebc],
        [0.05, 4.05, -0.3, 0.05, 0.33, 0xb8aeac, 0.04], [0.6, 3.5, -0.6, 0.05, 0.33, 0xb8aeac, 0.04]], plants: [0.1],
    }, 1.8, 1.75)],
    [-8662.09, { ...low(0xe0d6d4, 3, 0.5), slabs: [[0, 2.99, 4.3, 0.13, 0.05, 0xc2593f]] }],
    [-8660.21, box({
      wall: 0xe0d6d4, trim: 0xe9e6e2, glass: 0x8d9398, door: 0xe0d6d4, fascia: 0xc2593f, tile: 0x8a8c90, garage: false, blank: 1,
      bare: true, cut: [5.2, 0.5, 5.9], more: [[2.35, 3.45, 2.5, 2.35]], mansards: [[-0.3, 4.8, 0.5, 0.7, 2, 0.4, 7]],
      slabs: [[1.1, 3.6, 2.62, 0.08, 0.08, 0xe9e6e2], [-0.02, 4.43, 4.3, 0.13, 0.05, 0xc2593f]], stacks: [[3, 1.15, -2.3, 2, 0.9]],
      hedges: [[0.5, 4.3, 0.9, 0.5]],
    }, 1, 1)],
    [-8656.8, { ...low(0xe0d6d4, 1, 0.5), cut: [-5.9, 0.5] }],
    [-8674.14, side(0xe0d6d4)],
  ],
  '0097727': [
    [-8657.17, box({
      wall: 0xa0a5aa, trim: 0xdcdee0, glass: 0x5f656e, door: 0x353b50, frame: 0xdfe2e5, fascia: 0x3e3836, end: 0xa4a9ae, rake: 0x56687e,
      tile: 0x4a4442, bare: true, at: 1.8, garage: 2.6, grid: [3, 5], mid: [1.75, 1.75], arches: [[1.75, 1.6, 0.8]],
      discs: [[1.75, 0.32, 0.21, 0.21, 0.27, 0xa8adb2, 0x54627a]], mansards: [[-0.3, 3.8, 0, 1.85, 1.1, 0.35, 5]], flank: [-3.4, 1.35],
      slabs: [[1.1, 2.4, 1.85, 0.05, 0.07, 0x3a3e46]],
    }, 1.45, 1.95)],
    [-8654.47,
      { ...low(0xa0a5aa, 2.8, 1.35),
        slabs: [[2.31, 2.77, 2.38, 0.36, 0.05, 0x54627a], [2.47, 2.77, 2.78, 0.36, 0.05, 0x54627a],
        [2.31, 2.77, 3.18, 0.36, 0.05, 0x54627a], [2.47, 2.77, 3.58, 0.36, 0.05, 0x54627a], [2.31, 2.77, 3.98, 0.36, 0.05, 0x54627a],
        [2.2, 2.77, 4.75, 0.42, 0.05, 0x54627a]], hedges: [[0.6, 2, 0.8, 1.6]] }],
    [-8652.79, box({
      wall: 0xa0a5aa, trim: 0xdcdee0, glass: 0x5f656e, door: 0xa0a5aa, fascia: 0x3e3836, tile: 0x4a4442, garage: false, blank: 1,
      bare: true, cut: [5, 1.35, 5.9], more: [[2.15, 4, 2.2, 2.1]], mansards: [[-0.35, 4.65, 1.35, 2, 1.2, 0.4, 6.5]],
      slabs: [[1.05, 3.25, 3.3, 0.06, 0.07, 0x3a3e46], [-0.02, 4.33, 4.75, 0.42, 0.05, 0x54627a],
        [-0.02, 0.44, 2.38, 0.36, 0.05, 0x54627a], [-0.02, 0.28, 2.78, 0.36, 0.05, 0x54627a], [-0.02, 0.44, 3.18, 0.36, 0.05, 0x54627a],
        [-0.02, 0.28, 3.58, 0.36, 0.05, 0x54627a], [-0.02, 0.44, 3.98, 0.36, 0.05, 0x54627a], [3.87, 4.33, 2.38, 0.36, 0.05, 0x54627a],
        [4.03, 4.33, 2.78, 0.36, 0.05, 0x54627a], [3.87, 4.33, 3.18, 0.36, 0.05, 0x54627a], [4.03, 4.33, 3.58, 0.36, 0.05, 0x54627a],
        [3.87, 4.33, 3.98, 0.36, 0.05, 0x54627a]], plants: [0.6, 2.2, 3.6],
    }, 1, 1)],
    [-8649.37, { ...low(0xa0a5aa, 1, 1.35), cut: [-5.9, 1.35] }],
    [-8665.79, side(0xa0a5aa)],
  ],
  '0063228': [
    [-8647.46, {
      wall: 0xd4cac0, trim: 0xe9e7e0, door: 0xd8d2c2, frame: 0xe2dfd4, lights: 0x3c3c40, fascia: 0xe4e2dc, end: 0xb4aaa4, rake: 0xe4e2dc,
      tile: 0x77767a, garage: 2.7, grid: [2, 5, 0, 0xc2bcac], jut: [4.2, 8.57], windows: [[2.5, 1.6], [2.3, 1.65]], mid: [1.7, 6.4],
      peak: [6.38, 4.7, 0.95], battens: [[4.9, 7.9, 0.24, 0x968c87, 0.05, 0.5, 0.66]],
      slabs: [[2.55, 4.45, 2.72, 0.34, 0.75, 0xcdbfb0, 0.5], [-0.3, 4.2, 0, 0.24, 0.65, 0xe4e2dc, 1.1]],
      struts: [[2.95, 2.4, 3.55, 0.05, 0.6, 0xe9e7e0, 0.09], [3.2, 2.4, 3.8, 0.05, 0.6, 0xe9e7e0, 0.09],
        [3.75, 2.4, 4.3, 0.05, 0.6, 0xe9e7e0, 0.09], [4, 2.4, 4.5, 0.05, 0.6, 0xe9e7e0, 0.09]],
      plants: [4.2, 8.3],
    }],
    [-8657.34, side(0xd4cac0)],
    [-8640.28, side(0xd4cac0)],
  ],
  '0061602': [
    [-8639.37, {
      wall: 0x9fbcc2, upper: 0xaac6ca, trim: 0xe9ecec, door: 0xcfdde2, frame: 0xe2e9ec, fascia: 0xe2e6e6, garage: 2.6,
      grid: [3, 5, 0, 0xb4c6cc], bare: true, jut: [4.3, 8.65], windows: [[2.6, 1.7], [2.3, 1.6]], mid: [2.4, 7.1],
      joints: [[0, 4.3, 0.26, 0x829fa6]],
      slabs: [[-0.4, 4.4, 0.2, 0.26, 0.7, 0xe2e6e6, 1.3], [3.9, 9.05, -0.1, 0.28, 0.95, 0xe2e6e6, 1.8],
        [4.25, 8.7, 2.28, 0.14, 0.42, 0xe9ecec], [4.25, 8.7, 0.48, 0.1, 0.4, 0xe9ecec], [5.7, 5.8, 2.28, 1.85, 0.42, 0xe9ecec]],
      hedges: [[-0.9, 0.3, 1, 2.4], [3.2, 4.6, 1.6, 0.8]], plants: [4.3],
    }],
    [-8648.05, side(0x9fbcc2)],
    [-8631.69, side(0x9fbcc2)],
  ],
  '0065608': [
    [-8630.81, {
      wall: 0xb9ae9f, trim: 0xdcd8d0, door: 0xb9ada2, frame: 0x6a8082, lights: 0x3c3c40, fascia: 0x647c7e, garage: 2.7, grid: [3, 5],
      bare: true, jut: [3.95, 8.55], windows: [[2.5, 1.65], [3, 1.75]], mid: [1.95, 6.25], shutters: 0x647c7e, leaf: 0.38,
      slabs: [[-0.4, 3.95, 0.28, 0.24, 0.7, 0x647c7e, 1.3], [3.5, 9.05, -0.06, 0.26, 0.95, 0x647c7e, 1.8],
        [0, 3.95, 2.35, 0.03, 0.025, 0x94897c], [0, 3.95, 2.55, 0.03, 0.025, 0x94897c], [0, 3.95, 2.75, 0.03, 0.025, 0x94897c],
        [0, 3.95, 2.95, 0.03, 0.025, 0x94897c], [3.95, 8.55, 2.35, 0.03, 0.36, 0x94897c], [3.95, 8.55, 2.55, 0.03, 0.36, 0x94897c],
        [3.95, 8.55, 2.75, 0.03, 0.36, 0x94897c], [3.95, 8.55, 2.95, 0.03, 0.36, 0x94897c]],
      struts: [[8.95, 2.96, 9.3, 0, 0.2, 0x647c7e, 0.1], [8.95, 2.96, 9.3, 0, -0.9, 0x647c7e, 0.1],
        [8.55, 2.96, 9, 2.96, 0.2, 0x647c7e, 0.1]], stacks: [[8.7, 0.9, -1.9, -0.2, 1.3]], alley: [8.9, 9.85, 0x8d7f76, 1.1],
      hedges: [[-0.5, 0.3, 0.8, 2.2], [3.25, 4.6, 0.8, 2.6], [7.3, 8.5, 0.8, 2.5], [5.4, 7.9, 2.2, 1]],
    }],
    [-8638.57, side(0xb9ae9f)],
    [-8623.07, side(0xb9ae9f)],
  ],
  '0069204': [
    [-8621.97, {
      wall: 0xe2e2dd, trim: 0xe9e9e6, sash: 0x8492aa, door: 0x8c95aa, frame: 0xe4e6ea, fascia: 0x8492aa, end: 0xe2e2dd, rake: 0x8492aa,
      tile: 0x503c3a, bare: true, garage: 2.8, grid: [3, 5], jut: [4.2, 8.35], quoins: 0xd4d4ce, windows: [[1.4, 2], [2.6, 1.85]],
      mid: [2.2, 6.4],
      shutters: 0xcfcfc9, plain: 1, leaf: 0.45, balcony: [2.2, 3.3, 0x6c7278], peak: [6.35, 1.6, 0.45],
      mansards: [[-0.3, 8.6, 0, 1.6, 1.6, 0.4, 6.5], [3.85, 8.75, 0, 1.8, 1.9, 0.75, 5]],
      slabs: [[5.65, 7.05, 0.02, 0.5, 0.62, 0xe2e2dd, 0.7], [4.35, 4.95, 3.3, 0.24, 0.34, 0xe2e2dd],
        [4.45, 4.9, 3.52, 0.22, 0.24, 0xe2e2dd], [7.65, 8.25, 3.3, 0.24, 0.34, 0xe2e2dd], [7.7, 8.15, 3.52, 0.22, 0.24, 0xe2e2dd]],
      stacks: [[7.7, 0.9, -3.2, 2.2, 1.6]], hedges: [[3.4, 4.1, 0.8, 1], [3.6, 4.9, 1.7, 0.8], [7.8, 8.7, 0.9, 1.5], [-0.6, 0.6, 1, 1]],
    }],
    [-8616.87, side(0xe2e2dd)],
    [-8628.7, side(0xe2e2dd)],
  ],
  // Block 060750331003003, the curve between Country Club Drive and Huntington
  // Drive. Country Club Drive, 395 to 447 and the corner of 1 Huntington Drive,
  // from the side and front cameras of November 11, 2016, and the drive of
  // December 14 and 15, 2019. 413, 421, 425, 435 and 441 are legible at the kerb
  // and 409 on the wall.
  '0041997': [
    [-8537.99, box({
      wall: 0xbd9c96, trim: 0xe9e7e2, glass: 0x78828c, door: 0xbccdc8, frame: 0xe9e7e2, fascia: 0xe2e2de, blank: 1, bare: true,
      storey: 2.75, at: 4, garage: 2.5, jut: [-0.05, 5.75], cut: [11.65, 1.3, 9.3],
      more: [[0.95, 2.15, 1.7, 1.65], [10.5, 3.05, 2.8, 1.1], [15.8, 3.5, 2, 1.7]],
      porches: [{ open: [5.85, 8.5, 1.4, -1.1], rise: 0.85, floor: 0x8a6a5c, door: [7.3, 0xe9e7e2] }],
      slabs: [[-0.5, 6.1, -0.02, 0.3, 0.85, 0xe2e2de, 1.3], [5.75, 17.8, 1.28, 0.26, 0.6, 0xe2e2de, 1], [0, 5.7, 1, 0.03, 0.36, 0x9f817c],
        [0, 5.7, 1.8, 0.03, 0.36, 0x9f817c], [0, 5.7, 2.6, 0.03, 0.36, 0x9f817c]],
      plants: [9.6, 12.6, 14.4],
    }, 1, 1)],
    [-8547.41, box({
      wall: 0xbd9c96, trim: 0xe9e7e2, glass: 0x78828c, door: 0xbd9c96, garage: false, blank: 1, bare: true, end: 0xbd9c96, rake: 0xe2e2de,
      tile: 0xc9c8c2, saddle: [-0.45, 9.95, 6, 0.85, 0], more: [[2.3, 2.2, 2.2, 1.6], [8.85, 2.15, 0.85, 1.65]],
      hedges: [[-0.5, 7.8, 1.6, 1.6]],
    }, 1, 1)],
    [-8536.16, box({
      wall: 0xbd9c96, trim: 0xe9e7e2, glass: 0x78828c, door: 0xbd9c96, garage: false, blank: 1, bare: true, end: 0xbd9c96, rake: 0xe2e2de,
      tile: 0xc9c8c2, cut: [5.9, 1.3], peak: [2.7, 5.7, 0.75], more: [[0.75, 3.75, 1.1, 1.8]],
      slabs: [[0.2, 1.3, 3.35, 0.06, 0.07, 0xe9e7e2]], plants: [0.4, 2.3],
    }, 1, 1)],
    [-8538.88, { ...low(0xbd9c96, 5.9, 1.3), plants: [1.6] }],
    [-8541.65, box({
      wall: 0xbd9c96, trim: 0xe9e7e2, glass: 0x8a9298, door: 0xbd9c96, garage: false, blank: 1, bare: true, end: 0xbd9c96, rake: 0xe2e2de,
      tile: 0xc9c8c2, cut: [5.9, 1.3], peak: [1.75, 4.3, 0.7], more: [[1.65, 3.85, 2.7, 1.9]],
      slabs: [[0.3, 3, 3.4, 0.06, 0.07, 0xe9e7e2]], stacks: [[3.9, 0.7, 0.1, -2.7, -0.2]], hedges: [[2.1, 3.9, 1.1, 1.7]],
    }, 1, 1)],
    [-8545.44, { ...low(0xbd9c96, 1, 1.3), cut: [-10.9, 1.3] }],
  ],
  '0036574': [
    [-8542.6, {
      wall: 0x576c62, trim: 0xe9e9e5, sash: 0x38443f, door: 0xe4e6e2, frame: 0xe9e9e5, fascia: 0xe9e9e5, bare: true, garage: 2.6,
      grid: [2, 5, 0, 0x84988c], jut: [-0.05, 4.4], windows: [[2.5, 1.75], [2.5, 1.75]], mid: [2.3, 6.6],
      slabs: [[0.91, 3.69, 2.37, 1.99, 0.365, 0xe9e9e5], [5.21, 7.99, 2.37, 1.99, 0.015, 0xe9e9e5],
        [-0.45, 4.6, -0.04, 0.3, 0.85, 0xe9e9e5, 1.6], [4.1, 9.3, 0.24, 0.26, 0.65, 0xe9e9e5, 1.2],
        [-0.08, 4.43, 3.12, 0.24, 0.42, 0xe9e9e5], [4.4, 8.9, 3.12, 0.24, 0.1, 0xe9e9e5],
        [-0.03, 0.75, 5.95, 0.85, 0.12, 0x8c6e64], [3.7, 5.2, 5.95, 0.85, 0.12, 0x8c6e64], [8.1, 8.93, 5.95, 0.85, 0.12, 0x8c6e64]],
      stacks: [[8.2, 0.85, -3.6, 2.2, 1.1]], plants: [],
    }],
    [-8541.71, side(0x576c62)],
    [-8562.32, side(0x576c62)],
  ],
  '0036676': [
    [-8543.69, {
      wall: 0xe2deb8, trim: 0xefeee6, door: 0xe6e2c6, frame: 0xefeee6, lights: 0x3c3a3a, fascia: 0xefeee6, tile: 0x56565c, hip: true,
      pitch: 2.1, garage: 2.6, grid: [3, 5, 0, 0xcfcaa8], jut: [-0.05, 4.5], windows: [[2.7, 1.7], [2.7, 1.8]], mid: [1.96, 6.45],
      shutters: 0x6a5c58, leaf: 0.5,
      slabs: [[-0.3, -0.1, 0.22, 0.2, 0.66, 0xefeee6, 0.04], [-0, 0.2, 0.22, 0.2, 0.66, 0xefeee6, 0.04],
        [0.3, 0.5, 0.22, 0.2, 0.66, 0xefeee6, 0.04], [0.6, 0.8, 0.22, 0.2, 0.66, 0xefeee6, 0.04],
        [0.9, 1.1, 0.22, 0.2, 0.66, 0xefeee6, 0.04], [1.2, 1.4, 0.22, 0.2, 0.66, 0xefeee6, 0.04],
        [1.5, 1.7, 0.22, 0.2, 0.66, 0xefeee6, 0.04], [1.8, 2, 0.22, 0.2, 0.66, 0xefeee6, 0.04],
        [2.1, 2.3, 0.22, 0.2, 0.66, 0xefeee6, 0.04], [2.4, 2.6, 0.22, 0.2, 0.66, 0xefeee6, 0.04],
        [2.7, 2.9, 0.22, 0.2, 0.66, 0xefeee6, 0.04], [3, 3.2, 0.22, 0.2, 0.66, 0xefeee6, 0.04],
        [3.3, 3.5, 0.22, 0.2, 0.66, 0xefeee6, 0.04], [3.6, 3.8, 0.22, 0.2, 0.66, 0xefeee6, 0.04],
        [3.9, 4.1, 0.22, 0.2, 0.66, 0xefeee6, 0.04], [4.2, 4.4, 0.22, 0.2, 0.66, 0xefeee6, 0.04],
        [4.5, 4.7, 0.22, 0.2, 0.66, 0xefeee6, 0.04], [4.65, 4.85, 0.22, 0.2, 0.66, 0xefeee6, 0.04],
        [4.94, 5.14, 0.22, 0.2, 0.66, 0xefeee6, 0.04], [5.23, 5.43, 0.22, 0.2, 0.66, 0xefeee6, 0.04],
        [5.52, 5.72, 0.22, 0.2, 0.66, 0xefeee6, 0.04], [5.81, 6.01, 0.22, 0.2, 0.66, 0xefeee6, 0.04],
        [6.1, 6.3, 0.22, 0.2, 0.66, 0xefeee6, 0.04], [6.39, 6.59, 0.22, 0.2, 0.66, 0xefeee6, 0.04],
        [6.68, 6.88, 0.22, 0.2, 0.66, 0xefeee6, 0.04], [6.97, 7.17, 0.22, 0.2, 0.66, 0xefeee6, 0.04],
        [7.26, 7.46, 0.22, 0.2, 0.66, 0xefeee6, 0.04], [7.55, 7.75, 0.22, 0.2, 0.66, 0xefeee6, 0.04],
        [7.84, 8.04, 0.22, 0.2, 0.66, 0xefeee6, 0.04], [8.13, 8.33, 0.22, 0.2, 0.66, 0xefeee6, 0.04],
        [8.42, 8.62, 0.22, 0.2, 0.66, 0xefeee6, 0.04], [8.71, 8.91, 0.22, 0.2, 0.66, 0xefeee6, 0.04],
        [9, 9.2, 0.22, 0.2, 0.66, 0xefeee6, 0.04], [0.3, 3.6, 2.45, 0.14, 0.68, 0xefeee6, 0.35], [4.45, 8.93, 3.06, 0.18, 0.68, 0xefeee6],
        [4.55, 4.65, 2.9, 2.9, 0.64, 0xefeee6, 0.1], [4.9, 5, 2.9, 2.9, 0.64, 0xefeee6, 0.1], [8.05, 8.15, 2.9, 2.9, 0.64, 0xefeee6, 0.1],
        [8.4, 8.5, 2.9, 2.9, 0.64, 0xefeee6, 0.1], [4.55, 8.5, 2.3, 0.07, 0.63, 0xefeee6, 0.07],
        [4.92, 4.98, 2.88, 0.6, 0.63, 0xefeee6, 0.05], [5.45, 5.5, 2.88, 0.6, 0.63, 0xefeee6, 0.05],
        [5.97, 6.03, 2.88, 0.6, 0.63, 0xefeee6, 0.05], [6.5, 6.55, 2.88, 0.6, 0.63, 0xefeee6, 0.05],
        [7.02, 7.08, 2.88, 0.6, 0.63, 0xefeee6, 0.05], [7.55, 7.6, 2.88, 0.6, 0.63, 0xefeee6, 0.05],
        [8.07, 8.12, 2.88, 0.6, 0.63, 0xefeee6, 0.05], [4.55, 8.5, 2.58, 0.05, 0.63, 0xefeee6, 0.05],
        [3.95, 5.15, 5.95, 0.75, 0.4, 0x9a5a50],
        [-0.03, 0.55, 5.95, 0.75, 0.12, 0x9a5a50], [8.3, 8.93, 5.95, 0.75, 0.12, 0x9a5a50]],
      stacks: [[8.3, 0.85, -3.8, 2.2, 1.9]], alley: [8.95, 9.95, 0x8f857c, 0.8], hedges: [[-0.3, 0.5, 0.6, 1.5], [8.35, 8.95, 0.6, 1.7]],
      plants: [],
    }],
    [-8542.71, side(0xe2deb8)],
    [-8563.38, side(0xe2deb8)],
  ],
  '0039489': [
    [-8544.9, {
      wall: 0x9c9182, trim: 0xe6e3dc, door: 0xd8d5cf, frame: 0xc9c5bc, lights: 0x3c3a3a, fascia: 0x4a3c36, bare: true, garage: 2.6,
      grid: [3, 5, 0, 0xbdb8b0], jut: [-0.05, 4.1], windows: [[2.6, 1.8], [2.5, 1.8]], mid: [2.1, 6.3],
      slabs: [[-0.5, 9, 0, 0.16, 0.85, 0x4a3c36, 1.7], [-0.05, 4.1, 2.94, 0.62, 0.38, 0xd6cfc2], [4.1, 8.5, 2.94, 0.62, 0.05, 0xd6cfc2],
        [0.4, 3.4, 3.3, 0.28, 0.5, 0x54663a], [4.9, 8, 3.3, 0.28, 0.2, 0x54663a],
        [-0.03, 0.75, 5.9, 0.7, 0.12, 0x8a5448], [3.5, 4.95, 5.9, 0.7, 0.12, 0x8a5448], [7.75, 8.53, 5.9, 0.7, 0.12, 0x8a5448]],
      stacks: [[7.9, 0.85, -3.6, 2.2, 1.1]], hedges: [[3.75, 4.6, 0.5, 2.7]], plants: [0.2, 8.4],
    }],
    [-8543.92, side(0x9c9182)],
    [-8564.46, side(0x9c9182)],
  ],
  '0039830': [
    [-8545.79, {
      wall: 0x978e80, trim: 0xe9e7e0, door: 0xa0978a, frame: 0xe6e3dc, fascia: 0xe9e7e0, end: 0x978e80, rake: 0xe9e7e0, tile: 0x5e5854,
      bare: true, garage: 2.6, grid: [3, 5, 0, 0x857b6e], jut: [-0.05, 3.6], windows: [[2.1, 1.75], [2.9, 1.75]], mid: [1.65, 5.75],
      shutters: 0x3c4054, leaf: 0.36, peak: [1.7, 4.3, 0.75], saddle: [-0.5, 9.05, 7, 1.05, 0], balcony: [5.9, 4.2, iron],
      battens: [[3.6, 8.6, 0.3, 0x7f7669, 2.96, 2.96, 0.02]],
      slabs: [[-0.08, 3.65, 3.06, 0.18, 0.45, 0xe9e7e0], [0.52, 0.68, 3.32, 0.26, 0.38, 0xe9e7e0],
        [2.92, 3.08, 3.32, 0.26, 0.38, 0xe9e7e0], [5.12, 5.28, 3.3, 0.24, 0.3, 0xe9e7e0], [7.72, 7.88, 3.3, 0.24, 0.3, 0xe9e7e0],
        [0.22, 0.38, 0.26, 0.24, 0.6, 0xe9e7e0], [3.02, 3.18, 0.26, 0.24, 0.6, 0xe9e7e0], [3.55, 8.65, 3.06, 0.16, 0.12, 0xe9e7e0]],
      stacks: [[8.3, 0.85, -2.8, 2.2, 1.4]], alley: [8.75, 9.95, 0x8a5a50, 0.8], plants: [0.1, 3.7, 4.5],
    }],
    [-8545.23, side(0x978e80)],
    [-8565.45, side(0x978e80)],
  ],
  '0044401': [
    [-8547.13, {
      wall: 0xcfc4b6, trim: 0xe9e7e0, sash: 0x34364a, door: 0xcbc1b0, frame: 0xe9e7e0, fascia: 0xe2ddd2, tile: 0x50535a, bare: true,
      garage: 2.6, grid: [3, 5], jut: [-0.05, 3.95], windows: [[2.3, 1.78], [2.65, 2]], mid: [1.97, 6],
      balcony: [6.05, 3.4, 0xefeee6, true],
      mansards: [[-0.35, 4.25, 0, 1.7, 1.3, 0.75, 6], [3.9, 8.45, 0, 1.35, 1.3, 0.4, 6]],
      slabs: [[0.68, 3.26, 2.4, 2.02, 0.365, 0xe9e7e0], [4.54, 7.46, 2.62, 2.24, 0.015, 0xe9e7e0],
        [-0.05, 0.6, 0.45, 0.03, 0.36, 0xa89e90], [-0.05, 0.6, 0.8, 0.03, 0.36, 0xa89e90], [-0.05, 0.6, 1.15, 0.03, 0.36, 0xa89e90],
        [-0.05, 0.6, 1.5, 0.03, 0.36, 0xa89e90], [-0.05, 0.6, 1.85, 0.03, 0.36, 0xa89e90], [-0.05, 0.6, 2.2, 0.03, 0.36, 0xa89e90],
        [-0.05, 0.6, 2.55, 0.03, 0.36, 0xa89e90], [-0.05, 0.6, 2.9, 0.03, 0.36, 0xa89e90], [3.3, 3.95, 0.45, 0.03, 0.36, 0xa89e90],
        [3.3, 3.95, 0.8, 0.03, 0.36, 0xa89e90], [3.3, 3.95, 1.15, 0.03, 0.36, 0xa89e90], [3.3, 3.95, 1.5, 0.03, 0.36, 0xa89e90],
        [3.3, 3.95, 1.85, 0.03, 0.36, 0xa89e90], [3.3, 3.95, 2.2, 0.03, 0.36, 0xa89e90], [3.3, 3.95, 2.55, 0.03, 0.36, 0xa89e90],
        [3.3, 3.95, 2.9, 0.03, 0.36, 0xa89e90], [-0.08, 4, 3.1, 0.2, 0.42, 0xe9e7e0], [3.95, 8.1, 3.1, 0.2, 0.08, 0xe9e7e0]],
      stacks: [[7.5, 0.85, -3.6, 2.2, 1.6]], hedges: [[3.6, 4.5, 0.9, 1.3], [-0.5, 0.4, 0.9, 1.3], [7.7, 8.6, 0.9, 1.3]],
    }],
    [-8566.53, side(0xcfc4b6)],
    [-8546.52, side(0xcfc4b6)],
  ],
  '0037356': [
    [-8547.98, {
      wall: 0xdec6ae, trim: 0xeceae4, door: 0xe6e4e0, frame: 0xeceae4, fascia: 0xeceae4, end: 0xe2ddd2, rake: 0xeceae4, tile: 0x66666a,
      hip: true, pitch: 1.7, garage: 2.6, grid: [2, 5, 0, 0xd8bfab], jut: [-0.05, 4.2], windows: [[2.5, 1.7], [3, 1.75]], mid: [2.05, 6.5],
      peak: [2.25, 3.5, 1],
      discs: [[1.75, 0.3, 0.13, 0.13, 0.67, 0xdec6ae, 0xb9a28c], [2.25, 0.3, 0.13, 0.13, 0.67, 0xdec6ae, 0xb9a28c],
        [2.75, 0.3, 0.13, 0.13, 0.67, 0xdec6ae, 0xb9a28c]],
      slabs: [[0.55, 3.55, 2.44, 0.14, 0.7, 0x7a4450, 0.35], [0.83, 0.97, 2.68, 0.24, 0.6, 0xe8d6c2, 0.25],
        [1.98, 2.12, 2.68, 0.24, 0.6, 0xe8d6c2, 0.25], [3.13, 3.27, 2.68, 0.24, 0.6, 0xe8d6c2, 0.25],
        [4.15, 8.93, 3.08, 0.2, 0.7, 0x7a4450], [4.5, 4.6, 2.9, 2.9, 0.65, 0x7a4450, 0.1], [4.95, 5.05, 2.9, 2.9, 0.65, 0x7a4450, 0.1],
        [8, 8.1, 2.9, 2.9, 0.65, 0x7a4450, 0.1], [8.4, 8.5, 2.9, 2.9, 0.65, 0x7a4450, 0.1],
        [4.55, 8.5, 2.4, 0.07, 0.64, 0x7a4450, 0.07], [4.55, 8.5, 2.68, 0.05, 0.64, 0x7a4450, 0.05],
        [-0.03, 0.75, 5.95, 0.75, 0.12, 0xa07a68], [3.6, 5.2, 5.95, 0.75, 0.12, 0xa07a68], [8.1, 8.93, 5.95, 0.75, 0.12, 0xa07a68]],
      stacks: [[8.2, 0.75, -3.6, 2.2, 1.2]], plants: [4.35, 8.7],
    }],
    [-8547.01, side(0xdec6ae)],
    [-8567.51, side(0xdec6ae)],
  ],
  '0036629': [
    [-8548.71, {
      wall: 0xd9d3bd, lower: 0x8c6c64, trim: 0xe6e2d2, sash: 0x30343f, door: 0xcdc9b6, frame: 0xd9d3bd, fascia: 0x8d8a78, bare: true,
      garage: 2.7, jut: [-0.05, 4], windows: [[2.3, 1.7], [2.6, 1.7]], mid: [1.95, 6.35], shutters: 0x98957a, leaf: 0.42,
      slabs: [[4.1, 8.7, 2.32, 1.9, 0.014, 0x9a977e], [-0.45, 4.3, -0.04, 0.32, 0.85, 0x8d8a78, 1.6],
        [3.9, 9.35, 0.26, 0.28, 0.7, 0x8d8a78, 1.3], [-0.08, 4.04, 3.1, 0.2, 0.42, 0xe6e2d2], [4, 8.95, 3.1, 0.2, 0.34, 0xe6e2d2],
        [4.34, 4.46, 3.24, 0.14, 0.26, 0xe6e2d2], [5.39, 5.51, 3.24, 0.14, 0.26, 0xe6e2d2], [6.44, 6.56, 3.24, 0.14, 0.26, 0xe6e2d2],
        [7.49, 7.61, 3.24, 0.14, 0.26, 0xe6e2d2], [8.54, 8.66, 3.24, 0.14, 0.26, 0xe6e2d2], [4.1, 5, 0.65, 0.03, 0.022, 0x807e66],
        [4.1, 5, 0.91, 0.03, 0.022, 0x807e66], [4.1, 5, 1.17, 0.03, 0.022, 0x807e66], [4.1, 5, 1.43, 0.03, 0.022, 0x807e66],
        [4.1, 5, 1.69, 0.03, 0.022, 0x807e66], [4.1, 5, 1.95, 0.03, 0.022, 0x807e66], [7.7, 8.7, 0.65, 0.03, 0.022, 0x807e66],
        [7.7, 8.7, 0.91, 0.03, 0.022, 0x807e66], [7.7, 8.7, 1.17, 0.03, 0.022, 0x807e66], [7.7, 8.7, 1.43, 0.03, 0.022, 0x807e66],
        [7.7, 8.7, 1.69, 0.03, 0.022, 0x807e66], [7.7, 8.7, 1.95, 0.03, 0.022, 0x807e66],
        [-0.05, 0.35, 0.5, 0.03, 0.36, 0xb4ae98], [-0.05, 0.35, 0.85, 0.03, 0.36, 0xb4ae98], [-0.05, 0.35, 1.2, 0.03, 0.36, 0xb4ae98],
        [-0.05, 0.35, 1.55, 0.03, 0.36, 0xb4ae98], [-0.05, 0.35, 1.9, 0.03, 0.36, 0xb4ae98], [-0.05, 0.35, 2.25, 0.03, 0.36, 0xb4ae98],
        [-0.05, 0.35, 2.6, 0.03, 0.36, 0xb4ae98], [3.55, 4, 0.5, 0.03, 0.36, 0xb4ae98], [3.55, 4, 0.85, 0.03, 0.36, 0xb4ae98],
        [3.55, 4, 1.2, 0.03, 0.36, 0xb4ae98], [3.55, 4, 1.55, 0.03, 0.36, 0xb4ae98], [3.55, 4, 1.9, 0.03, 0.36, 0xb4ae98],
        [3.55, 4, 2.25, 0.03, 0.36, 0xb4ae98], [3.55, 4, 2.6, 0.03, 0.36, 0xb4ae98]],
      stacks: [[8.3, 0.8, -3.6, 2.2, 1]], alley: [8.95, 9.95, 0x9c8878, 0.8], plants: [4.3],
    }],
    [-8548.19, side(0xd9d3bd)],
    [-8568.57, side(0xd9d3bd)],
  ],
  '0123842': [
    [-8550.11, {
      wall: 0xe4e2dc, trim: 0xe9e7e2, sash: 0xb8505a, door: 0xe9e9e6, frame: 0x39405a, lights: 0x3c3a3a, fascia: 0xe2e2de, end: 0xe4e2dc,
      tile: 0x46464c, single: -1, at: 1.9, garage: 2.5, grid: [4, 5, 0, 0xc8ccd0], hip: true, flush: 0, pitch: 1.5,
      jut: [3.8, 7.85], windows: [[2, 2.15], [1.65, 2.1]], mid: [2.07, 5.8], shutters: 0xd0606a, plain: -1, leaf: 0.42,
      balcony: [1.9, 3.75, 0x3a3d52, true], panels: [[0, 3.8, 0xc85a66, 1]], battens: [[0, 3.8, 0.24, 0xa8444e, 5.7, 2.6, 0.025]],
      slabs: [[3.76, 7.89, 3.1, 0.2, 0.42, 0x39405a], [-0.05, 3.85, 3.1, 0.2, 0.9, 0x39405a], [0.02, 0.12, 2.9, 2.9, 0.82, 0x3a3d52, 0.1],
        [2.85, 2.95, 2.9, 2.9, 0.82, 0x3a3d52, 0.1], [3.68, 3.78, 2.9, 2.9, 0.82, 0x3a3d52, 0.1], [-0.1, 3.85, 0.12, 0.14, 0.9, 0xe2e2de],
        [5.07, 6.53, 2.5, 1.9, 0.405, 0xa9a276]], mansards: [[3.45, 8.2, 0, 1.5, 1.6, 0.75, 5]],
      porches: [{ open: [4, 7.6, 1.4, 0.4], door: [6.3, 0xb8404a], posts: [[4.8, 0.12], [6.75, 0.12], [7.5, 0.12]],
        sills: [[4, 4.7, 0.75, 0xb8505a], [6.85, 7.6, 0.75, 0xb8505a]] }],
      stacks: [[0.7, 0.85, -3.4, 2.2, 1.7]], hedges: [[-0.5, 0.4, 0.5, 2.6]], plants: [3.9],
    }],
    [-8548.96, side(0xe4e2dc)],
    [-8559.31, side(0xe4e2dc)],
  ],
  '0119613': [
    [-8551.38, {
      wall: 0xdccb98, trim: 0xeae8e0, glass: 0x8496a8, door: 0xe9e9e4, frame: 0xeae8e0, lights: 0x3c3a3a, fascia: 0xeae8e0, end: 0xe9e7e0,
      rake: 0xeae8e0, tile: 0x7a7672, bare: true, single: -1, at: 1.75, garage: 2.5, grid: [4, 5, 0, 0xc8c4b8], jut: [3.6, 8.43],
      windows: [[2.3, 1.7], [2.75, 1.6]], mid: [1.9, 5.95], peak: [6, 5.3, 0.8], battens: [[3.9, 8.1, 0.24, 0xc4c2ba, 0.02, 0.45, 0.66]],
      slabs: [[3.67, 3.83, 0.12, 0.14, 0.68, 0xe9e7e0, 0.05], [3.91, 4.07, 0.12, 0.14, 0.68, 0xe9e7e0, 0.05],
        [4.15, 4.31, 0.12, 0.14, 0.68, 0xe9e7e0, 0.05], [4.39, 4.55, 0.12, 0.14, 0.68, 0xe9e7e0, 0.05],
        [4.63, 4.79, 0.12, 0.14, 0.68, 0xe9e7e0, 0.05], [4.87, 5.03, 0.12, 0.14, 0.68, 0xe9e7e0, 0.05],
        [5.11, 5.27, 0.12, 0.14, 0.68, 0xe9e7e0, 0.05], [5.35, 5.51, 0.12, 0.14, 0.68, 0xe9e7e0, 0.05],
        [5.59, 5.75, 0.12, 0.14, 0.68, 0xe9e7e0, 0.05], [5.83, 5.99, 0.12, 0.14, 0.68, 0xe9e7e0, 0.05],
        [6.06, 6.22, 0.12, 0.14, 0.68, 0xe9e7e0, 0.05], [6.3, 6.46, 0.12, 0.14, 0.68, 0xe9e7e0, 0.05],
        [6.54, 6.7, 0.12, 0.14, 0.68, 0xe9e7e0, 0.05], [6.78, 6.94, 0.12, 0.14, 0.68, 0xe9e7e0, 0.05],
        [7.02, 7.18, 0.12, 0.14, 0.68, 0xe9e7e0, 0.05], [7.26, 7.42, 0.12, 0.14, 0.68, 0xe9e7e0, 0.05],
        [7.5, 7.66, 0.12, 0.14, 0.68, 0xe9e7e0, 0.05], [7.74, 7.9, 0.12, 0.14, 0.68, 0xe9e7e0, 0.05],
        [7.98, 8.14, 0.12, 0.14, 0.68, 0xe9e7e0, 0.05], [8.22, 8.38, 0.12, 0.14, 0.68, 0xe9e7e0, 0.05],
        [-0.4, 3.6, 0, 0.28, 0.7, 0xeae8e0, 1.4], [-0.42, 3.6, -0.27, 0.05, 0.72, 0xa8736a, 1.43], [-0.05, 3.6, 3.1, 0.22, 0.08, 0xeae8e0],
        [3.56, 8.47, 3.1, 0.22, 0.42, 0xeae8e0], [3.5, 3.58, 5.7, 5.6, 0.1, 0xa8736a]],
      porches: [{ open: [4, 8.1, 1.4, 0.4], door: [7, 0x4a4240],
        posts: [[4.15, 0.09], [4.45, 0.09], [4.75, 0.09], [7.1, 0.09], [7.45, 0.09], [7.75, 0.09]],
        sills: [[4, 4.9, 0.9], [7.25, 8.1, 0.9]] }],
      plants: [3.8],
    }],
    [-8550.09, side(0xdccb98)],
  ],
  '0127940': [
    [-8552.79, box({
      wall: 0x959eae, trim: 0xe9e9e6, sash: 0x2c3040, door: 0xe9e9e6, frame: 0xe9e9e6, lights: 0x343a4e, fascia: 0xdadfe5, tile: 0x8a847e,
      bare: true, at: 2.1, garage: 2.6, grid: [3, 5, 1, 0x4a5a80], mid: [2.1, 2.1], mansards: [[-0.35, 3.95, 0, 1.15, 1.3, 0.4, 5]],
      slabs: [[0.86, 3.34, 2.67, 2.29, 0.015, 0xe9e9e6], [1.05, 3.15, 2.12, 0.05, 0.08, 0x2c3040, 0.04],
        [-0.03, 3.9, 3.1, 0.22, 0.08, 0xe9e9e6]], plants: [0.2],
    }, 2.2, 2.05)],
    [-8551.65, box({
      wall: 0x959eae, upper: 0xdadfe5, trim: 0xe9e9e6, sash: 0x2c3040, door: 0x959eae, fascia: 0xdadfe5, tile: 0x8a847e, garage: false,
      bare: true, jut: [-0.05, 4.05], mid: [2.15, 2.15], courses: [0.24, 0xb0b8c4], mansards: [[-0.35, 4.35, 0, 1.4, 1.4, 0.75, 5.5]],
      slabs: [[1.01, 3.29, 2.32, 1.94, 0.365, 0xe9e9e6], [0.08, 0.22, 3.42, 0.36, 0.34, 0xe9e9e6],
        [0.38, 0.52, 3.42, 0.36, 0.34, 0xe9e9e6], [3.48, 3.62, 3.42, 0.36, 0.34, 0xe9e9e6], [3.78, 3.92, 3.42, 0.36, 0.34, 0xe9e9e6]],
      porches: [{ open: [0.8, 3.5, 1.3, 0.45], arch: 1.3, wall: 0x69728a, door: [2.2, 0x39456a],
        sills: [[0.8, 1.25, 0.75], [2.95, 3.5, 0.75]] }], plants: [0.3, 3.8],
    }, 2, 1.7)],
    [-8565.21, { ...side(0x959eae), stacks: [[10.9, 1.1, 0.45, -2.8, 1.5, 0.85]] }],
    [-8551.15, side(0x959eae)],
  ],
  '0122989': [
    [-8553.73, {
      wall: 0xb8bbb8, trim: 0xe6e8e6, door: 0xd2d5d5, frame: 0xe6e8e6, lights: 0x343840, fascia: 0xdcdedc, end: 0xc2c5c2, rake: 0xe6e8e6,
      tile: 0x695853, single: -1, at: 1.75, garage: 2.5, grid: [3, 5, 1, 0xbcc0c0], hip: true, flush: 0, pitch: 1.6, jut: [3.75, 8.13],
      windows: [[2.2, 1.8], [2, 2.1]], mid: [1.9, 5.65], peak: [5.9, 4.8, 1.1],
      battens: [[0, 3.75, 0.28, 0x989b98, 2.96, 2.96, 0.02], [4.3, 7.5, 0.26, 0xa3a6a3, 0.02, 0.5, 0.66]],
      slabs: [[0.6, 3.2, 2.66, 0.12, 0.35, 0xe6e8e6], [-0.03, 3.75, 3.08, 0.14, 0.08, 0xe6e8e6], [3.71, 8.17, 3.08, 0.14, 0.42, 0xe6e8e6]],
      porches: [{ open: [4, 7.9, 1.4, 0.35], door: [6.8, 0xa8404a], posts: [[4.35, 0.1], [4.65, 0.1], [7.1, 0.1], [7.4, 0.1]] }],
      stacks: [[-0.4, 0.9, -1.4, -2.8, 1.9]], plants: [0.1, 3.9, 4.6, 7.9],
    }],
    [-8552.33, side(0xb8bbb8)],
    [-8562.54, side(0xb8bbb8)],
  ],
  '0028436': [
    [-8554.05, box({
      wall: 0x5e6470, trim: 0xe9e9e6, glass: 0x9aa2a8, door: 0x5e6470, garage: false, blank: 1, bare: true, cut: [6.5, 1.35, 10.6],
      more: [[1.3, 3.9, 1.9, 2.1]], joints: [[0, 5.88, 0.3, 0x4a505c]],
      slabs: [[-0.03, 5.9, 5.7, 0.95, 0.04, 0xaaa298], [-0.95, 6.25, 1.36, 0.16, 1, 0x7a6e62, 11.6]],
      hedges: [[-1.6, 10.6, 3.2, 0.9], [-0.5, 0.7, 1.2, 1.6], [4.3, 5.4, 1, 1.4]],
    }, 1, 1)],
    [-8553.47, box({
      wall: 0xaaa298, trim: 0xe9e9e6, glass: 0x9aa2a8, door: 0xaaa298, garage: false, blank: 1, bare: true, cut: [4.6, 1.6, 10.6],
      more: [[1.75, 4.15, 3, 2.15]],
      slabs: [[0.25, 3.25, 3.5, 0.07, 0.08, 0xe9e9e6], [-0.15, 4.95, 1.62, 0.3, 0.85, 0x7a6e62, 11.4]], hedges: [[3.2, 4.3, 1.1, 1.5]],
    }, 1, 1)],
    [-8573.25, box({
      wall: 0xaaa298, trim: 0xe9e9e6, sash: 0xe9e9e6, glass: 0x8f999e, door: 0x565c68, frame: 0x484e5a, lights: 0x23272f, fascia: 0x7a6e62,
      blank: 1, bare: true, storey: 2.7, at: 1.75, garage: 2.8, grid: [3, 4, 0, 0x484e5a], jut: [-0.05, 8.6], cut: [10.68, 1.35],
      panels: [[0, 8.6, 0x5e6470, 1], [16.4, 2.89, 0x5e6470]], more: [[1.25, 2, 1.6, 1.5], [7.45, 2, 1.5, 1.5], [4.9, 4.6, 2.7, 1.5]],
      slabs: [[2.1, 6.65, 2.06, 1.6, 0.365, 0x5e6470], [2.1, 6.65, 0.75, 0.03, 0.37, 0x4a505c], [2.1, 6.65, 1.05, 0.03, 0.37, 0x4a505c],
        [2.1, 6.65, 1.35, 0.03, 0.37, 0x4a505c], [2.1, 6.65, 1.65, 0.03, 0.37, 0x4a505c], [-0.8, 9.1, -0.02, 0.16, 1.1, 0x7a6e62, 9.6],
        [8.6, 20.1, 1.36, 0.16, 0.9, 0x7a6e62, 1.4], [16.4, 19.3, 5.7, 0.95, 0.04, 0xaaa298]],
      porches: [{ open: [8.75, 10.3, 1.3, -1.05], rise: 0.85, floor: 0xa8503f, door: [9.5, 0xd8d4cc] }],
      hedges: [[-7.4, -0.3, 1.1, 0.5], [3.3, 8.3, 1.4, 0.6], [6.6, 8.2, 0.9, 1.5]], fences: [[-7.3, -0.15, 0xc2baae, 0, 2]],
    }, 1, 1)],
    [-8553.53, { ...low(0xaaa298, 1, 1.35), cut: [-10.2, 1.35] }],
    [-8572.22, side(0xaaa298)],
  ],
  // Huntington Drive, west side of the block, from the same drive of 2016. 51 and
  // 45 stand in later photographs too: 51 has been painted green by December 2019.
  '0034725': [
    [-8602.91, box({
      wall: 0xa47a7c, lower: 0x8c605a, trim: 0xe6e4dc, door: 0xa47a7c, garage: false, bare: true, storey: 3.45, tile: 0x7a6058,
      fascia: 0xe2e0d8, jut: [-0.05, 5.4], mid: [2.68, 2.68], shutters: 0xa3ad9c, leaf: 0.72, blind: 0xc6ccce,
      more: [[9.8, 2.5, 2, 1.95, -1]],
      mansards: [[-0.45, 5.8, -0.42, 1, 2.4, 0.75, 9], [4.8, 12.35, 0, 1.3, 3, 0.55, 14.7]],
      slabs: [[0.39, 0.97, 2.43, 0.9, 0.39, 0xdcd8c0], [0.39, 0.97, 1.46, 0.9, 0.39, 0xdcd8c0], [4.39, 4.97, 2.43, 0.9, 0.39, 0xdcd8c0],
        [4.39, 4.97, 1.46, 0.9, 0.39, 0xdcd8c0], [-0.05, 5.4, 0, 0.42, 0.35, 0xa47a7c, 0.8], [-0.07, 5.44, 4.6, 1.17, 0.42, 0x8c605a],
        [-0.39, -0.21, -0.2, 0.16, 0.78, 0xe2e0d8, 0.04], [-0.1, 0.07, -0.2, 0.16, 0.78, 0xe2e0d8, 0.04],
        [0.18, 0.35, -0.2, 0.16, 0.78, 0xe2e0d8, 0.04], [0.47, 0.64, -0.2, 0.16, 0.78, 0xe2e0d8, 0.04],
        [0.75, 0.92, -0.2, 0.16, 0.78, 0xe2e0d8, 0.04], [1.03, 1.2, -0.2, 0.16, 0.78, 0xe2e0d8, 0.04],
        [1.32, 1.49, -0.2, 0.16, 0.78, 0xe2e0d8, 0.04], [1.6, 1.77, -0.2, 0.16, 0.78, 0xe2e0d8, 0.04],
        [1.88, 2.05, -0.2, 0.16, 0.78, 0xe2e0d8, 0.04], [2.17, 2.34, -0.2, 0.16, 0.78, 0xe2e0d8, 0.04],
        [2.45, 2.62, -0.2, 0.16, 0.78, 0xe2e0d8, 0.04], [2.73, 2.9, -0.2, 0.16, 0.78, 0xe2e0d8, 0.04],
        [3.02, 3.19, -0.2, 0.16, 0.78, 0xe2e0d8, 0.04], [3.3, 3.47, -0.2, 0.16, 0.78, 0xe2e0d8, 0.04],
        [3.58, 3.75, -0.2, 0.16, 0.78, 0xe2e0d8, 0.04], [3.87, 4.04, -0.2, 0.16, 0.78, 0xe2e0d8, 0.04],
        [4.15, 4.32, -0.2, 0.16, 0.78, 0xe2e0d8, 0.04], [4.43, 4.6, -0.2, 0.16, 0.78, 0xe2e0d8, 0.04],
        [4.72, 4.89, -0.2, 0.16, 0.78, 0xe2e0d8, 0.04], [5, 5.17, -0.2, 0.16, 0.78, 0xe2e0d8, 0.04],
        [5.28, 5.45, -0.2, 0.16, 0.78, 0xe2e0d8, 0.04], [5.57, 5.74, -0.2, 0.16, 0.78, 0xe2e0d8, 0.04],
        [-0.09, 5.46, 3.48, 0.08, 0.45, 0xa47a7c]],
      porches: [{ open: [5.5, 7.4, 1.2, -3.15], rise: 1.02, floor: 0x94625a, wall: 0xa47a7c, door: [6.5, 0xd8d0c4] }],
      hedges: [[-0.3, 5.2, 1, 0.5]], plants: [5.1, 7.9],
    }, 3.2, 2)],
    [-8599.91, box({
      wall: 0xa47a7c, lower: 0xa47a7c, trim: 0xe6e4dc, door: 0xa47a7c, garage: false, bare: true, blank: 1, storey: 3.45,
      shutters: 0xdcd8c0, leaf: 0.6, more: [[1.6, 2.5, 2, 1.95, 1], [5, 2.2, 1.8, 1.4]],
      slabs: [[3.9, 6.1, 2.62, 0.3, 0.45, 0xdedad0], [6.7, 9.8, 4.6, 2.5, 0.04, 0xe2e0d8], [6.85, 9.65, 4.6, 2.35, 0.06, 0xdfdac4],
        [6.85, 9.65, 2.8, 0.03, 0.065, 0xc4bfa8], [6.85, 9.65, 3.26, 0.03, 0.065, 0xc4bfa8], [6.85, 9.65, 3.72, 0.03, 0.065, 0xc4bfa8],
        [6.85, 9.65, 4.18, 0.03, 0.065, 0xc4bfa8]],
      fences: [[10.2, 18.5, 0xd6d6d2, 1.6, 1.9]], hedges: [[10.4, 18.4, 2.1, 0.5]], plants: [0.4, 2.8, 4.2],
    }, 1, 1)],
    [-8598.64, { ...side(0xa47a7c), lower: 0x8c605a }],
    [-8588.57, { ...side(0xa47a7c), stacks: [[5.2, 1.1, 0.3, -2.4, 1.9]] }],
    [-8586.03, side(0xa47a7c)],
  ],
  '0086639': [
    [-8605.69, {
      wall: 0xa9a6aa, trim: 0xe4e1de, door: 0xb6b3b6, frame: 0xe4dfd2, lights: 0x2c3040, fascia: 0xe2e0dc, bare: true, single: 1, at: 6.45,
      garage: 2.7, grid: [3, 5, 1], jut: [-0.05, 4.5], windows: [[2.5, 1.85], [2.2, 1.75]], mid: [2.2, 6.5], courses: [0.24, 0x918b8e, -1],
      slabs: [[-0.5, 4.8, -0.1, 0.3, 0.9, 0xe2e0dc, 1.8], [4.3, 9, 0.16, 0.26, 0.7, 0xe2e0dc, 1.4],
        [-0.08, 4.54, 3.3, 0.38, 0.42, 0xe4e1de], [4.5, 8.53, 3.3, 0.38, 0.1, 0xe4e1de], [4.81, 4.89, 2.9, 2.9, 0.1, 0xe4e1de],
        [5.16, 5.24, 2.9, 2.9, 0.1, 0xe4e1de]],
      porches: [{ open: [0.1, 4.1, 1.5, 0.35], paint: 0xe2dcd0, door: [1.5, 0x6c747c],
        posts: [[0.85, 0.12], [1.05, 0.1], [3.2, 0.14], [4, 0.14]], sills: [[0.1, 0.8, 0.8], [3.25, 4.1, 0.65]] }],
      plants: [-0.3],
    }],
    [-8590.69, side(0xa9a6aa)],
    [-8601.42, side(0xa9a6aa)],
    [-8603.9, side(0xa9a6aa)],
  ],
  '0093655': [
    [-8606.81, {
      wall: 0x8ca095, upper: 0x9aaea3, trim: 0xe2e6e2, door: 0xe0e4e2, frame: 0xb0bcb5, lights: 0x3c4240, fascia: 0x95a89d, tile: 0x505158,
      hip: true, flush: 0, pitch: 1.5, single: 1, at: 6.1, garage: 2.7, grid: [2, 5, 0, 0xb4bcb8], jut: [-0.05, 4.3],
      windows: [[2.3, 1.95], [1.7, 2.15]],
      mid: [2, 6.2], courses: [0.24, 0x80948a, -1],
      slabs: [[0.71, 3.29, 2.57, 2.19, 0.365, 0x748a7e], [-0.08, 8.33, 3.12, 0.22, 0.44, 0x8ca095],
        [4.3, 8.33, 3.02, 0.12, 0.72, 0x8ca095], [0.4, 0.6, 3.4, 0.3, 0.36, 0x8ca095], [1.53, 1.73, 3.4, 0.3, 0.36, 0x8ca095],
        [2.67, 2.87, 3.4, 0.3, 0.36, 0x8ca095], [3.8, 4, 3.4, 0.3, 0.36, 0x8ca095], [4.42, 4.49, 2.9, 2.9, 0.66, 0xb0bcb5, 0.07],
        [7.76, 7.83, 2.9, 2.9, 0.66, 0xb0bcb5, 0.07], [8.1, 8.17, 2.9, 2.9, 0.66, 0xb0bcb5, 0.07],
        [4.42, 8.17, 2.75, 0.05, 0.66, 0xb0bcb5, 0.05], [4.42, 8.17, 2.5, 0.05, 0.66, 0xb0bcb5, 0.05],
        [4.42, 8.17, 2.25, 0.05, 0.66, 0xb0bcb5, 0.05], [4.42, 8.17, 2, 0.05, 0.66, 0xb0bcb5, 0.05]],
      more: [[0.65, 4.75, 0.5, 1.35], [3.35, 4.75, 0.5, 1.35]],
      porches: [{ open: [1.25, 2.7, 1.2, 0.35], gate: [1.25, 2.7, 0x55585c], door: [2, 0x55585c] }],
      stacks: [[-0.35, 0.9, -1.6, -2.8, 1.6]], plants: [0.6, 4.5, 7.9],
    }],
    [-8592.21, side(0x8ca095)],
    [-8605.11, side(0x8ca095)],
  ],
  '0120433': [
    [-8609.01, {
      wall: 0x8f8985, trim: 0xe9e7e2, door: 0x6e5c54, frame: 0xe6e3dc, fascia: 0xe2e0da, end: 0x8f8985, rake: 0xe9e7e2, tile: 0x67544e,
      hip: true, flush: 0, pitch: 1.5, single: 1, at: 6.15, garage: 2.7, grid: [3, 5], jut: [-0.05, 4.2], windows: [[2.4, 1.9], [2, 2.1]],
      mid: [2.25, 6.2],
      peak: [2.1, 4.6, 1.4], balcony: [6.15, 3.6, 0xefeee8],
      slabs: [[0.91, 3.59, 2.52, 2.14, 0.365, 0xe9e7e2], [4.36, 4.45, 2.9, 2.9, 0.8, 0xefeee8, 0.09],
        [4.71, 4.79, 2.9, 2.9, 0.8, 0xefeee8, 0.09], [7.5, 7.59, 2.9, 2.9, 0.8, 0xefeee8, 0.09],
        [7.86, 7.95, 2.9, 2.9, 0.8, 0xefeee8, 0.09], [0.3, 0.5, 3.34, 0.34, 0.36, 0xc4b6a4], [1.47, 1.67, 3.34, 0.34, 0.36, 0xc4b6a4],
        [2.63, 2.83, 3.34, 0.34, 0.36, 0xc4b6a4], [3.8, 4, 3.34, 0.34, 0.36, 0xc4b6a4], [4.2, 8.15, 0.12, 0.14, 0.86, 0xe9e7e2],
        [1, 2.4, 5, 1.4, -1.47, 0xe9e7e2, 0.02], [1.1, 2.3, 4.92, 1.24, -1.46, 0x5d6872, 0.02]],
      porches: [{ open: [0.3, 3.9, 1.5, 0.35], door: [3.3, 0x4a3e3a] }], hedges: [[-0.9, 0.2, 0.6, 2.8]], plants: [4.3],
    }],
    [-8595.89, side(0x8f8985)],
    [-8607.23, side(0x8f8985)],
  ],
  '0085266': [
    [-8611.04, {
      wall: 0xd8cea4, trim: 0xe9e6da, sash: 0x3a4a42, door: 0xe6e4da, frame: 0xe9e6da, lights: 0x3c3a3a, fascia: 0x4a3634, tile: 0xb8695a,
      bare: true, single: 1, at: 5.3, garage: 3.1, grid: [2, 5, 0, 0xd2c8a8], jut: [-0.05, 3.6], windows: [[2.9, 1.8], [2.8, 1.85]],
      mid: [1.8, 5.9],
      balcony: [5.75, 3.1, iron], mansards: [[-0.35, 3.95, 0, 1.6, 1.3, 0.75, 5], [3.55, 8.25, 0, 1.4, 1.3, 0.45, 5]],
      slabs: [[-0.09, 3.64, 3.12, 0.22, 0.42, 0xe9e6da], [3.6, 7.95, 3.12, 0.22, 0.08, 0xe9e6da], [-0.06, 0.1, 2.96, 2.9, 0.37, 0xe9e6da],
        [3.45, 3.61, 2.96, 2.9, 0.37, 0xe9e6da], [7.77, 7.95, 2.96, 2.9, 0.04, 0xe9e6da]],
      porches: [{ open: [0.45, 2.05, 0.6, 0.45], arch: 0.35, wall: 0x6a6660, door: [1.25, 0x6a463c], paint: 0x46443f,
        posts: [[0.52, 0.03], [0.64, 0.03], [0.76, 0.03], [1.74, 0.03], [1.86, 0.03], [1.98, 0.03]] }], plants: [3.1],
    }],
    [-8610.44, side(0xd8cea4)],
    [-8596.08, side(0xd8cea4)],
    [-8608.64, side(0xd8cea4)],
  ],
  '0126172': [
    [-8613.04, {
      wall: 0xa29c96, trim: 0xefeee8, door: 0xe9e8e4, frame: 0xefeee8, lights: 0x343840, fascia: 0xe2e0d8, tile: 0x4a4e58, bare: true,
      single: 1, at: 5.7, garage: 2.6, grid: [3, 5, 1, 0xc8c4ba], jut: [-0.05, 3.6], windows: [[1.6, 1.95], [2.4, 2.1]], mid: [1.77, 5.85],
      balcony: [5.75, 3.5, 0xefeee8, true], mansards: [[-0.35, 3.95, 0, 2, 1.1, 0.75, 5], [3.55, 8.25, 0, 1.5, 1.1, 0.45, 5]],
      slabs: [[-0.05, 0.41, 0.48, 0.36, 0.4, 0xefeee8], [-0.05, 0.25, 0.88, 0.36, 0.4, 0xefeee8], [-0.05, 0.41, 1.28, 0.36, 0.4, 0xefeee8],
        [-0.05, 0.25, 1.68, 0.36, 0.4, 0xefeee8], [-0.05, 0.41, 2.08, 0.36, 0.4, 0xefeee8], [-0.05, 0.25, 2.48, 0.36, 0.4, 0xefeee8],
        [-0.05, 0.41, 2.88, 0.36, 0.4, 0xefeee8], [3.14, 3.6, 0.48, 0.36, 0.4, 0xefeee8], [3.3, 3.6, 0.88, 0.36, 0.4, 0xefeee8],
        [3.14, 3.6, 1.28, 0.36, 0.4, 0xefeee8], [3.3, 3.6, 1.68, 0.36, 0.4, 0xefeee8], [3.14, 3.6, 2.08, 0.36, 0.4, 0xefeee8],
        [3.3, 3.6, 2.48, 0.36, 0.4, 0xefeee8], [3.14, 3.6, 2.88, 0.36, 0.4, 0xefeee8], [-0.09, 3.64, 3.1, 0.2, 0.42, 0xefeee8],
        [3.6, 7.93, 3.1, 0.2, 0.08, 0xefeee8]],
      porches: [{ open: [0.4, 2.9, 1.3, 0.35], door: [1.65, 0x54403a], sills: [[0.4, 0.9, 0.85], [2.4, 2.9, 0.85]],
        rails: [[0.4, 0.9, 0.9, 1.6], [2.4, 2.9, 0.9, 1.6]] }],
      stacks: [[8.3, 1.1, -1.5, -2.8, 1.8]], hedges: [[3.3, 4.2, 0.7, 1.1]], plants: [0.1],
    }],
    [-8599.94, side(0xa29c96)],
    [-8605.21, side(0xa29c96)],
  ],
  '0121529': [
    [-8615.08, {
      wall: 0x8a9dc4, lower: 0x93a9cc, trim: 0xefeff0, door: 0x8196bc, frame: 0xefeff0, lights: 0x343c54, fascia: 0xd6dce4, tile: 0x66605e,
      hip: true, pitch: 1.3, single: 1, at: 5.85, garage: 2.7, grid: [3, 5, 0], jut: [-0.05, 3.95], windows: [[1.7, 2], [2.5, 2.05]],
      mid: [1.95, 5.85],
      shutters: 0xe2e5ea, leaf: 0.42, courses: [0.24, 0x7486ae],
      slabs: [[0.75, 2.65, 1.9, 0.06, 0.43, 0xefeff0, 0.05], [4.65, 7.05, 1.86, 0.06, 0.08, 0xefeff0, 0.05],
        [-0.09, 3.99, 3.12, 0.22, 0.42, 0xefeff0], [3.95, 7.95, 3.12, 0.22, 0.08, 0xefeff0]],
      porches: [{ open: [0.6, 3.6, 1.4, 0.4], arch: 0.3, paint: 0x7f93ba, door: [1.9, 0x4a4448], posts: [[1.1, 0.1], [2.8, 0.1]],
        sills: [[0.6, 1.1, 0.9]] }],
      stacks: [[8.25, 0.9, -1.6, -2.8, 1.6]], hedges: [[3.5, 4.3, 0.8, 1.2]], plants: [0.1],
    }],
    [-8601.98, side(0x8a9dc4)],
    [-8607.24, side(0x8a9dc4)],
  ],
  '0116611': [
    [-8617.54, {
      wall: 0x708482, trim: 0xd9d4c4, sash: 0x343c40, glass: 0xb4bab8, door: 0xdcd6c4, frame: 0xd9d4c4, fascia: 0xb8b0a2, bare: true,
      single: 1, at: 6.45, garage: 2.7, grid: [3, 5, 0, 0xbfb9a6], jut: [-0.05, 4.45], windows: [[2.5, 2], [2.2, 1.95]], mid: [2.35, 6.5],
      slabs: [[-0.5, 4.75, -0.06, 0.28, 0.9, 0xb8b0a2, 1.8], [4.2, 9, 0.2, 0.26, 0.7, 0xb8b0a2, 1.4],
        [4.45, 4.91, 0.9, 0.08, 0.3, 0xd6d6ce], [4.45, 4.91, 1.4, 0.08, 0.3, 0xd6d6ce], [4.45, 4.91, 1.9, 0.08, 0.3, 0xd6d6ce],
        [4.45, 4.91, 2.4, 0.08, 0.3, 0xd6d6ce],
        [-0.09, 4.49, 3.12, 0.22, 0.42, 0xd9d4c4], [4.45, 8.53, 3.12, 0.22, 0.08, 0xd9d4c4]],
      porches: [{ open: [0.5, 3.9, 1.4, 0.35], door: [2.2, 0x3c3a38], gate: [1.3, 3.1, 0x3c3c3e],
        sills: [[0.5, 1.3, 0.85, 0xd9d4c4], [3.1, 3.9, 0.85, 0xd9d4c4]] }],
      hedges: [[3.7, 4.6, 0.9, 1]], plants: [0.1, 8.2],
    }],
    [-8604.06, side(0x708482)],
    [-8615.04, side(0x708482)],
  ],
  '0057951': [
    [-8618.83, {
      wall: 0xe2e2de, trim: 0xefefec, sash: 0x5f9ab4, door: 0x9cbdd6, frame: 0xefefec, lights: 0x343a44, fascia: 0x8fb4c6, end: 0x9cbdd6,
      rake: 0x6fa3ba, tile: 0x695f5c, hip: true, flush: 0, pitch: 1.6, single: -1, at: 3.5, garage: 2.7, grid: [3, 5, 1], jut: [5.3, 9.93],
      windows: [[2.5, 1.95], [1.7, 1.95]], mid: [3.2, 7.8], panels: [[0, 5.3, 0x9cbdd6, -1]], peak: [7.6, 5, 1.3],
      slabs: [[0, 5.3, 0.25, 0.03, 0.022, 0x86a8c4], [0, 5.3, 0.49, 0.03, 0.022, 0x86a8c4], [0, 5.3, 0.73, 0.03, 0.022, 0x86a8c4],
        [0, 5.3, 0.97, 0.03, 0.022, 0x86a8c4], [0, 5.3, 1.21, 0.03, 0.022, 0x86a8c4], [0, 5.3, 1.45, 0.03, 0.022, 0x86a8c4],
        [0, 5.3, 1.69, 0.03, 0.022, 0x86a8c4], [0, 5.3, 1.93, 0.03, 0.022, 0x86a8c4], [0, 5.3, 2.17, 0.03, 0.022, 0x86a8c4],
        [0, 5.3, 2.41, 0.03, 0.022, 0x86a8c4], [0, 5.3, 2.65, 0.03, 0.022, 0x86a8c4], [1.75, 4.65, 2.72, 0.14, 0.42, 0x5f9ab4, 0.4],
        [2.03, 2.17, 2.96, 0.24, 0.32, 0x5f9ab4, 0.3], [3.13, 3.27, 2.96, 0.24, 0.32, 0x5f9ab4, 0.3],
        [4.23, 4.37, 2.96, 0.24, 0.32, 0x5f9ab4, 0.3], [1.75, 4.65, 2.44, 0.04, 0.42, 0x5f9ab4, 0.04],
        [1.76, 1.8, 2.6, 0.18, 0.42, 0x5f9ab4, 0.04], [2.47, 2.51, 2.6, 0.18, 0.42, 0x5f9ab4, 0.04],
        [3.18, 3.22, 2.6, 0.18, 0.42, 0x5f9ab4, 0.04], [3.89, 3.93, 2.6, 0.18, 0.42, 0x5f9ab4, 0.04],
        [4.6, 4.64, 2.6, 0.18, 0.42, 0x5f9ab4, 0.04], [7.36, 7.84, -0.2, 0.52, 0.68, 0xe2e8ec, 0.04],
        [7.42, 7.78, -0.26, 0.4, 0.7, 0x4a6a94, 0.04], [6.55, 9.05, 2.44, 0.04, 0.75, 0x5f9ab4, 0.04],
        [6.55, 9.05, 2.72, 0.14, 0.75, 0x5f9ab4, 0.4], [6.83, 6.97, 2.96, 0.24, 0.65, 0x5f9ab4, 0.3],
        [8.63, 8.77, 2.96, 0.24, 0.65, 0x5f9ab4, 0.3], [-0.03, 5.3, 3.12, 0.22, 0.08, 0x9cbdd6], [5.26, 9.97, 3.12, 0.22, 0.42, 0x9cbdd6],
        [1.15, 1.75, 4.8, 0.6, 0.05, 0x6a8aa8]],
      porches: [{ open: [5.7, 9.65, 1.4, 0.35], door: [8, 0x9a9ca0], posts: [[5.8, 0.14], [7, 0.14], [8.9, 0.14], [9.55, 0.14]],
        sills: [[5.7, 6.95, 0.7, 0x9a5c50], [8.95, 9.65, 0.7, 0x9a5c50]] }],
      hedges: [[-0.2, 1.9, 0.9, 0.8]], plants: [0.3, 5.4, 9.9],
    }],
    [-8613.36,
      { ...side(0xe2e2de), panels: [[0, 5.58, 0x9cbdd6, -1]],
        slabs: [[0, 5.58, 0.25, 0.03, 0.022, 0x86a8c4], [0, 5.58, 0.49, 0.03, 0.022, 0x86a8c4], [0, 5.58, 0.73, 0.03, 0.022, 0x86a8c4],
        [0, 5.58, 0.97, 0.03, 0.022, 0x86a8c4], [0, 5.58, 1.21, 0.03, 0.022, 0x86a8c4], [0, 5.58, 1.45, 0.03, 0.022, 0x86a8c4],
        [0, 5.58, 1.69, 0.03, 0.022, 0x86a8c4], [0, 5.58, 1.93, 0.03, 0.022, 0x86a8c4], [0, 5.58, 2.17, 0.03, 0.022, 0x86a8c4],
        [0, 5.58, 2.41, 0.03, 0.022, 0x86a8c4], [0, 5.58, 2.65, 0.03, 0.022, 0x86a8c4], [0, 5.6, 3.12, 0.22, 0.08, 0x9cbdd6]] }],
    [-8602.06,
      { ...side(0xe2e2de), panels: [[0, 11.1, 0x9cbdd6, -1]],
        slabs: [[0, 11.1, 0.25, 0.03, 0.022, 0x86a8c4], [0, 11.1, 0.49, 0.03, 0.022, 0x86a8c4], [0, 11.1, 0.73, 0.03, 0.022, 0x86a8c4],
        [0, 11.1, 0.97, 0.03, 0.022, 0x86a8c4], [0, 11.1, 1.21, 0.03, 0.022, 0x86a8c4], [0, 11.1, 1.45, 0.03, 0.022, 0x86a8c4],
        [0, 11.1, 1.69, 0.03, 0.022, 0x86a8c4], [0, 11.1, 1.93, 0.03, 0.022, 0x86a8c4], [0, 11.1, 2.17, 0.03, 0.022, 0x86a8c4],
        [0, 11.1, 2.41, 0.03, 0.022, 0x86a8c4], [0, 11.1, 2.65, 0.03, 0.022, 0x86a8c4], [0, 11.14, 3.12, 0.22, 0.08, 0x9cbdd6]] }],
    [-8617.5, side(0xe2e2de)],
  ],
  '0117084': [
    [-8616.42, box({
      wall: 0xe4e3de, trim: 0xefeeea, door: 0xe4e3de, fascia: 0xdedcd6, end: 0xe4e3de, rake: 0xefeeea, tile: 0x524b48, garage: false,
      bare: true, mid: [2.5, 2.5], shutters: 0x9a4450, leaf: 0.42, mansards: [[-0.35, 5.3, 0, 1.9, 1.2, 0.4, 5.5]], peak: [2.5, 1.9, 0.75],
      slabs: [[1.7, 3.3, 0.02, 0.5, 0.3, 0xe4e3de, 0.5], [-0.03, 0.43, 0.48, 0.36, 0.05, 0xd2d1ca],
        [-0.03, 0.27, 0.88, 0.36, 0.05, 0xd2d1ca], [-0.03, 0.43, 1.28, 0.36, 0.05, 0xd2d1ca], [-0.03, 0.27, 1.68, 0.36, 0.05, 0xd2d1ca],
        [-0.03, 0.43, 2.08, 0.36, 0.05, 0xd2d1ca], [-0.03, 0.27, 2.48, 0.36, 0.05, 0xd2d1ca], [-0.03, 0.43, 2.88, 0.36, 0.05, 0xd2d1ca],
        [4.67, 5.13, 0.48, 0.36, 0.05, 0xd2d1ca], [4.83, 5.13, 0.88, 0.36, 0.05, 0xd2d1ca], [4.67, 5.13, 1.28, 0.36, 0.05, 0xd2d1ca],
        [4.83, 5.13, 1.68, 0.36, 0.05, 0xd2d1ca], [4.67, 5.13, 2.08, 0.36, 0.05, 0xd2d1ca], [4.83, 5.13, 2.48, 0.36, 0.05, 0xd2d1ca],
        [4.67, 5.13, 2.88, 0.36, 0.05, 0xd2d1ca], [-0.05, 5.16, 3.1, 0.2, 0.12, 0xefeeea]],
      porches: [{ open: [0.1, 4.95, 1.5, 0.35], door: [1, 0x9a3a48], posts: [[0.2, 0.18], [1.95, 0.18], [3.95, 0.18], [4.85, 0.18]],
        rails: [[2.05, 3.85, 0.08, 0.85], [4.05, 4.75, 0.08, 0.85]] }],
    }, 1.6, 2)],
    [-8617.58, box({
      wall: 0xe4e3de, trim: 0xefeeea, door: 0xefeeea, frame: 0xefeeea, fascia: 0xdedcd6, tile: 0x524b48, bare: true, at: 1.6, garage: 2.6,
      mid: [1.6, 1.6], balcony: [1.65, 3, 0xefeeea, true], mansards: [[-0.1, 5.1, 0, 1.7, 1.2, 0.4, 5.5]],
      slabs: [[4.32, 4.78, 0.48, 0.36, 0.05, 0xd2d1ca], [4.48, 4.78, 0.88, 0.36, 0.05, 0xd2d1ca], [4.32, 4.78, 1.28, 0.36, 0.05, 0xd2d1ca],
        [4.48, 4.78, 1.68, 0.36, 0.05, 0xd2d1ca], [4.32, 4.78, 2.08, 0.36, 0.05, 0xd2d1ca], [4.48, 4.78, 2.48, 0.36, 0.05, 0xd2d1ca],
        [4.32, 4.78, 2.88, 0.36, 0.05, 0xd2d1ca], [-0.02, 4.77, 3.3, 0.03, 0.022, 0xbfbeb6], [-0.02, 4.77, 3.64, 0.03, 0.022, 0xbfbeb6],
        [-0.02, 4.77, 3.98, 0.03, 0.022, 0xbfbeb6], [-0.02, 4.77, 4.32, 0.03, 0.022, 0xbfbeb6], [-0.02, 4.77, 4.66, 0.03, 0.022, 0xbfbeb6],
        [-0.02, 4.77, 5, 0.03, 0.022, 0xbfbeb6], [-0.02, 4.77, 5.34, 0.03, 0.022, 0xbfbeb6], [-0.02, 4.77, 5.68, 0.03, 0.022, 0xbfbeb6],
        [-0.02, 4.79, 3.1, 0.2, 0.1, 0xefeeea]], stacks: [[4.4, 0.85, -3.4, 2.2, 1.5]], plants: [3.6, 4.6],
    }, 2, 2.05)],
    [-8619.51,
      { ...side(0xe4e3de),
        slabs: [[-0.03, 0.43, 0.48, 0.36, 0.05, 0xd2d1ca], [-0.03, 0.27, 0.88, 0.36, 0.05, 0xd2d1ca],
        [-0.03, 0.43, 1.28, 0.36, 0.05, 0xd2d1ca], [-0.03, 0.27, 1.68, 0.36, 0.05, 0xd2d1ca], [-0.03, 0.43, 2.08, 0.36, 0.05, 0xd2d1ca],
        [-0.03, 0.27, 2.48, 0.36, 0.05, 0xd2d1ca], [-0.03, 0.43, 2.88, 0.36, 0.05, 0xd2d1ca], [0, 5.7, 3.3, 0.03, 0.022, 0xbfbeb6],
        [0, 5.7, 3.64, 0.03, 0.022, 0xbfbeb6], [0, 5.7, 3.98, 0.03, 0.022, 0xbfbeb6], [0, 5.7, 4.32, 0.03, 0.022, 0xbfbeb6],
        [0, 5.7, 4.66, 0.03, 0.022, 0xbfbeb6], [0, 5.7, 5, 0.03, 0.022, 0xbfbeb6], [0, 5.7, 5.34, 0.03, 0.022, 0xbfbeb6],
        [0, 5.7, 5.68, 0.03, 0.022, 0xbfbeb6]] }],
    [-8604.57, { ...side(0xe4e3de), trim: 0xefeeea, sash: 0xefeeea, more: [[4.6, 2, 0.8, 1.1], [8.4, 2, 0.8, 1.1]] }],
    [-8613.44, side(0xe4e3de)],
  ],
  '0088577': [
    [-8604.91, {
      wall: 0xdedbcf, trim: 0xe9e7dd, sash: 0xe9e7dd, door: 0xdedbcf, frame: 0x39415a, fascia: 0x39415a, end: 0xdedbcf, rake: 0x39415a,
      tile: 0x66504a, hip: true, flush: 0, pitch: 1.5, single: 1, at: 5.5, garage: 2.7, grid: [2, 5, 0, 0xbfbaa8], jut: [-0.05, 3.6],
      windows: [[1.7, 2], [2.4, 1.75]], mid: [1.77, 5.7], shutters: 0x4a5268, leaf: 0.44, peak: [1.77, 4.2, 1.25],
      battens: [[3.6, 7.78, 0.28, 0xc0bcae, 2.96, 2.96, 0.02]],
      slabs: [[0.51, 0.81, 2.43, 0.9, 0.39, 0xd9d5c6], [0.51, 0.81, 1.46, 0.9, 0.39, 0xd9d5c6], [2.73, 3.03, 2.43, 0.9, 0.39, 0xd9d5c6],
        [2.73, 3.03, 1.46, 0.9, 0.39, 0xd9d5c6], [4.09, 4.39, 2.18, 0.78, 0.04, 0xd9d5c6], [4.09, 4.39, 1.34, 0.78, 0.04, 0xd9d5c6],
        [7.01, 7.31, 2.18, 0.78, 0.04, 0xd9d5c6], [7.01, 7.31, 1.34, 0.78, 0.04, 0xd9d5c6], [4.6, 6.85, 2.58, 0.12, 0.28, 0x39415a, 0.28],
        [4.75, 4.85, 2.74, 0.16, 0.2, 0x39415a], [5.37, 5.47, 2.74, 0.16, 0.2, 0x39415a], [5.98, 6.08, 2.74, 0.16, 0.2, 0x39415a],
        [6.6, 6.7, 2.74, 0.16, 0.2, 0x39415a], [-0.09, 3.64, 3.08, 0.16, 0.42, 0x39415a], [3.6, 7.8, 3.08, 0.16, 0.08, 0x39415a]],
      porches: [{ open: [0.2, 3.4, 1.5, 0.35], door: [1.8, 0x4a5268], posts: [[0.35, 0.12], [0.65, 0.12], [2.9, 0.12], [3.2, 0.12]] }],
      stacks: [[8.2, 1.3, -1.8, -2.8, 1.7]], hedges: [[3.3, 4, 0.8, 1]], plants: [0, 7.5],
    }],
    [-8610.38,
      { ...side(0xdedbcf), battens: [[0, 4.2, 0.28, 0xc0bcae, 2.96, 2.96, 0.02]], slabs: [[0, 8.75, 3.08, 0.16, 0.08, 0x39415a]] }],
    [-8593.66, side(0xdedbcf)],
  ],
  '0122808': [
    [-8597.11, {
      wall: 0xe2d9c4, trim: 0xece8da, door: 0xe2d9c4, frame: 0xece8da, lights: 0x343a48, fascia: 0xe2dccb, tile: 0x68605c, hip: true,
      pitch: 1.4, single: 1, at: 5.6, garage: 2.6, grid: [3, 5, 1, 0x8f9fb8], jut: [-0.05, 3.9], windows: [[1.7, 2], [2.8, 1.9]],
      mid: [1.9, 5.85],
      shutters: 0x93a8c4, plain: 1, leaf: 0.45, balcony: [6, 3.8, 0x8499b6, true],
      slabs: [[4.1, 4.2, 2.9, 2.9, 0.8, 0x8499b6, 0.1], [4.45, 4.55, 2.9, 2.9, 0.8, 0x8499b6, 0.1],
        [7.45, 7.55, 2.9, 2.9, 0.8, 0x8499b6, 0.1], [7.8, 7.9, 2.9, 2.9, 0.8, 0x8499b6, 0.1], [3.9, 8.25, 0.12, 0.14, 0.86, 0xe2dccb],
        [-0.09, 3.94, 3.1, 0.2, 0.42, 0xece8da], [3.9, 8.12, 3.1, 0.2, 0.12, 0xece8da], [6.95, 8.1, 3.4, 0.03, 0.022, 0xbfb6a0],
        [6.95, 8.1, 3.7, 0.03, 0.022, 0xbfb6a0], [6.95, 8.1, 4, 0.03, 0.022, 0xbfb6a0], [6.95, 8.1, 4.3, 0.03, 0.022, 0xbfb6a0],
        [6.95, 8.1, 4.6, 0.03, 0.022, 0xbfb6a0], [6.95, 8.1, 4.9, 0.03, 0.022, 0xbfb6a0], [6.95, 8.1, 5.2, 0.03, 0.022, 0xbfb6a0],
        [6.95, 8.1, 5.5, 0.03, 0.022, 0xbfb6a0]],
      porches: [{ open: [0.1, 3.85, 1.5, 0.35], door: [1.9, 0x39405a], posts: [[0.2, 0.18], [1, 0.18], [2.9, 0.18], [3.75, 0.18]],
        sills: [[0.2, 0.95, 0.8], [2.95, 3.75, 0.8]] }],
      stacks: [[8.45, 0.9, -1.8, -2.8, 1.7]], hedges: [[3.7, 4.3, 0.8, 0.9]], plants: [0, 8],
    }],
    [-8603.27, side(0xe2d9c4)],
    [-8599.47, side(0xe2d9c4)],
    [-8588.77, side(0xe2d9c4)],
  ],
  '0128821': [
    [-8587.69, {
      wall: 0xa69c92, upper: 0xd9cfba, lower: 0xd6ccb8, trim: 0xe9e5d8, sash: 0xeceae2, door: 0xa69c92, frame: 0xe9e5d8, lights: 0x343840,
      fascia: 0xd9d2c0, end: 0xd9cfba, rake: 0xe4ddcc, tile: 0x584e48, flue: 0xd9cfba, hip: true, flush: 0, pitch: 1.5, single: 1,
      at: 5.75, garage: 2.75, grid: [3, 5, 1],
      jut: [-0.05, 3.8], windows: [[1.85, 1.55], [2.5, 2.1]], mid: [1.85, 5.8], shutters: 0x74757f, plain: 1, leaf: 0.46,
      peak: [1.87, 4.3, 1.25], battens: [[3.8, 7.77, 0.28, 0x8a8077, 2.96, 2.96, 0.02]],
      slabs: [[1.84, 1.9, -0.26, 0.5, 0.68, 0xa69c92, 0.05], [1.62, 2.12, -0.48, 0.06, 0.68, 0xa69c92, 0.05],
        [1.57, 1.64, -0.41, 0.2, 0.68, 0xa69c92, 0.05], [2.1, 2.18, -0.41, 0.2, 0.68, 0xa69c92, 0.05],
        [1.77, 1.97, -0.72, 0.07, 0.68, 0xa69c92, 0.05], [1.77, 1.97, -0.26, 0.07, 0.68, 0xa69c92, 0.05],
        [0.6, 3.1, 2.3, 0.14, 0.65, 0xa69c92, 0.3], [-0.09, 3.84, 3.12, 0.22, 0.42, 0xa69c92], [3.8, 7.8, 3.12, 0.22, 0.08, 0xa69c92]],
      more: [[0.58, 4.7, 0.5, 1], [3.15, 4.7, 0.5, 1]], porches: [{ open: [1.05, 2.65, 1.2, 0.35], arch: 0.3, door: [1.75, 0x9a3a48] }],
      stacks: [[8.15, 0.9, -1.8, -2.8, 1.7]], hedges: [[3.5, 4.2, 0.8, 0.9]], plants: [0, 7.6],
    }],
    [-8590.88, side(0xa69c92)],
    [-8580.39, side(0xa69c92)],
  ],
  '0122149': [
    [-8575.71, {
      wall: 0xa4a19e, trim: 0xe4e7e6, door: 0xa8a5a2, frame: 0xd6dada, lights: 0x343c50, fascia: 0xccd2d0, bare: true, single: 1, at: 6.15,
      garage: 2.7, grid: [3, 5, 1, 0xc8cccc], jut: [-0.05, 4.15], windows: [[2.4, 1.8], [2.3, 1.7]], mid: [2.05, 6.2],
      panels: [[4.1, 4.11, 0xe4e6e5, -1]], battens: [[4.15, 8.2, 0.3, 0xc2c6c6, 2.96, 2.96, 0.03]],
      slabs: [[-0.5, 4.5, -0.06, 0.28, 0.9, 0xccd2d0, 1.8], [3.95, 8.7, 0.2, 0.26, 0.7, 0xccd2d0, 1.4],
        [-0.09, 4.19, 3.08, 0.16, 0.42, 0xe4e7e6], [4.15, 8.23, 3.08, 0.16, 0.08, 0xe4e7e6], [0.48, 0.7, 5.8, 2.6, 0.05, 0xe4e7e6],
        [3.45, 3.67, 5.8, 2.6, 0.05, 0xe4e7e6], [0.48, 3.67, 3.36, 0.24, 0.05, 0xe4e7e6]],
      porches: [{ open: [0.7, 3.45, 1.3, 0.4], door: [1.9, 0xb04450], posts: [[1.2, 0.1], [2.9, 0.1]], sills: [[0.7, 1.2, 0.6]] }],
      hedges: [[3.7, 4.5, 0.8, 1]], plants: [0.1, 7.9],
    }],
    [-8582.88, side(0xa4a19e)],
    [-8570.36, side(0xa4a19e)],
  ],
  '0121423': [
    [-8562.61, {
      wall: 0xdcd7bc, upper: 0x986f5a, trim: 0xe9e6d8, door: 0xa47a68, frame: 0x6a4c40, lights: 0x3c3634, fascia: 0x5a463e, tile: 0x584a44,
      bare: true, single: 1, at: 5.95, garage: 2.6, grid: [3, 5, 0, 0x8a6252], jut: [-0.05, 4.35], windows: [[2.1, 1.85], [2.2, 1.85]],
      mid: [2.05, 6.15],
      battens: [[-0.05, 4.35, 0.26, 0x7a5744, 2.96, 2.96, 0.36]],
      mansards: [[-0.35, 4.7, 0, 1.3, 1.5, 0.75, 5], [4.2, 8.6, 0, 1.15, 1.5, 0.45, 5]],
      slabs: [[1.05, 3.05, 1.83, 0.06, 0.43, 0xe9e6d8, 0.05], [5.1, 7.2, 1.83, 0.06, 0.08, 0xe9e6d8, 0.05],
        [5.13, 5.27, 2.75, 0.24, 0.22, 0x6a4c40], [5.76, 5.9, 2.75, 0.24, 0.22, 0x6a4c40], [6.4, 6.54, 2.75, 0.24, 0.22, 0x6a4c40],
        [7.03, 7.17, 2.75, 0.24, 0.22, 0x6a4c40], [-0.09, 4.39, 3.1, 0.18, 0.42, 0x6a4c40], [0.41, 0.59, 3.34, 0.26, 0.36, 0x6a4c40],
        [1.54, 1.72, 3.34, 0.26, 0.36, 0x6a4c40], [2.68, 2.86, 3.34, 0.26, 0.36, 0x6a4c40], [3.81, 3.99, 3.34, 0.26, 0.36, 0x6a4c40]],
      porches: [{ open: [0.9, 3.7, 1.3, 0.35], door: [2.3, 0x4a3c38], posts: [[1.3, 0.12], [3.3, 0.12]] }],
      stacks: [[8.55, 0.9, -1.8, -2.8, 1.6]], hedges: [[3.8, 4.6, 0.8, 1.1]], plants: [0.1, 7.9],
    }],
    [-8559.76, side(0xdcd7bc)],
  ],
  '0036099': [
    [-8549.4, {
      wall: 0x959380, upper: 0xe2c49c, trim: 0xe9e7e0, sash: 0xeceae4, door: 0xdcc298, frame: 0xe9e7e0, lights: 0x3c3a3a, fascia: 0xe2e0d8,
      tile: 0x44444a, hip: true, flush: 0, pitch: 1.5, single: 1, at: 5.9, garage: 2.7, grid: [2, 5, 0], jut: [-0.05, 3.95],
      windows: [[1.75, 1.9], [2, 2]],
      mid: [1.95, 6.05], shutters: 0x464c60, leaf: 0.44, battens: [[-0.05, 3.95, 0.24, 0xc4a67e, 2.96, 2.96, 0.36]],
      balcony: [5.95, 3.8, 0xefeee8, true],
      slabs: [[0.67, 0.96, 2.33, 0.85, 0.39, 0xe6e6e2], [0.67, 0.96, 1.41, 0.85, 0.39, 0xe6e6e2], [2.93, 3.24, 2.33, 0.85, 0.39, 0xe6e6e2],
        [2.93, 3.24, 1.41, 0.85, 0.39, 0xe6e6e2], [4.64, 4.94, 2.43, 0.9, 0.04, 0xe6e6e2], [4.64, 4.94, 1.46, 0.9, 0.04, 0xe6e6e2],
        [7.16, 7.46, 2.43, 0.9, 0.04, 0xe6e6e2], [7.16, 7.46, 1.46, 0.9, 0.04, 0xe6e6e2], [4.11, 4.2, 2.9, 2.9, 0.8, 0xefeee8, 0.09],
        [4.46, 4.54, 2.9, 2.9, 0.8, 0xefeee8, 0.09], [7.41, 7.5, 2.9, 2.9, 0.8, 0xefeee8, 0.09],
        [7.75, 7.84, 2.9, 2.9, 0.8, 0xefeee8, 0.09], [3.95, 8.1, 0.12, 0.14, 0.86, 0xe2e0d8], [-0.09, 3.99, 3.12, 0.22, 0.42, 0xefeee8],
        [3.95, 8, 3.12, 0.22, 0.12, 0xefeee8]],
      porches: [{ open: [0.5, 3.4, 1.4, 0.35], door: [1.95, 0x54443c], sills: [[0.5, 1.2, 0.8], [2.7, 3.4, 0.8]],
        rails: [[0.5, 1.2, 0.85, 1.6], [2.7, 3.4, 0.85, 1.6]] }],
      stacks: [[8.3, 0.95, -1.8, -2.8, 1.7]], plants: [0, 3.9, 7.8],
    }],
    [-8558.12, side(0x959380)],
    [-8558.27, side(0x959380)],
    [-8548.53, side(0x959380)],
  ],
  // Block 060750331002005, between Inverness Drive and 26th Avenue. Inverness
  // Drive, east side, north to south, from the side cameras of November 11,
  // 2016: twenty houses, 8 to 96, with the numbers 16, 38, 62 and 72 legible on
  // the walls. Where the footprint takes in the overhang of the upper floor the
  // wall below it stands in line with the garage.
  '0052280': [
    [-7413.41, {
      wall: 0xa8a09a, trim: 0xe4e2de, sash: 0xe8e8e6, door: 0xa09890, frame: 0xe4e2de, lights: 0x2a2826, fascia: 0xe8e8e6, tile: 0x50545a,
      bare: true, single: -1, at: 1, garage: 2.5, grid: [2, 5],
      windows: [[2.1, 2.05], [1.3, 1.85]], mid: [0.95, 4.35], shutters: 0x485060, plain: -1, leaf: 0.55, jut: [2.9, 5.95],
      drum: [5.95, 0.9, 0.35, true], fill: [[-1, 0, 1.2, 0]], mansards: [[-1.3, 3.2, 0, 1.2, 1.3, 0.4, 7]],
      slabs: [[2.9, 5.95, 0, 0.5, 0.36, 0xa8a09a, 1.4], [5.95, 6.55, 0, 0.5, 0.22, 0xa8a09a, 1.2],
        [2.85, 6, -0.5, 0.1, 0.44, 0xe8e8e6, 1.5], [6, 6.65, -0.5, 0.1, 0.3, 0xe8e8e6, 1.3], [3.45, 5.3, 0.38, 0.16, 0.6, 0xe8e8e6, 0.3],
        [-0.3, 2.2, 0.4, 0.14, 0.3, 0xe8e8e6],
        [-1, 2.9, 3.02, 0.16, 0.8, 0xa8a09a], [-0.95, 2.9, 2.75, 0.07, 0.78, 0xe8e8e6, 0.06],
        [-0.95, 2.9, 2.45, 0.07, 0.78, 0xe8e8e6, 0.06], [-0.95, 2.9, 2.12, 0.08, 0.78, 0xe8e8e6, 0.08],
        [-0.95, -0.87, 2.9, 0.84, 0.78, 0xe8e8e6, 0.08], [0.95, 1.03, 2.9, 0.84, 0.78, 0xe8e8e6, 0.06],
        [5.3, 5.95, 0.55, 0.03, 0.36, 0x8e8680], [5.3, 5.95, 1.45, 0.03, 0.36, 0x8e8680], [5.3, 5.95, 2.35, 0.03, 0.36, 0x8e8680]],
      porches: [{ open: [3.1, 4.7, 0.9, 0.35], gate: [3.1, 4.7, 0x26242a], door: [3.9, 0x4a4240] }], plants: [2.5, 5, 5.6],
    }],
    [-7394.39, side(0xa8a09a)],
    [-7413.93, side(0xa8a09a)],
  ],
  '0053896': [
    [-7414.02, {
      wall: 0xc4c1be, trim: 0xe9e8e6, door: 0xcdb9ac, frame: 0xe9e8e6, fascia: 0xdcdad6, tile: 0x62656c, bare: true, single: -1, at: 1.35,
      garage: 2.85, grid: [3, 5, 0], windows: [[2.45, 2.3], [2.75, 1.45]], mid: [1.25, 5.05], jut: [2.9, 7.15], fill: [[-0.85, 0, 1.2, 0]],
      balcony: [1.15, 3.2, white, true], mansards: [[-1.2, 3.2, 0, 1.4, 1.3, 0.4, 7], [2.8, 7.5, -0.2, 1.5, 1.3, 0.75, 7]],
      slabs: [[-0.15, 2.65, 0.3, 0.14, 0.55, 0xe9e8e6, 0.55], [-0.2, 0, 0.42, 0.12, 0.55, 0xe9e8e6, 0.04],
        [0.1, 0.3, 0.42, 0.12, 0.55, 0xe9e8e6, 0.04], [0.4, 0.6, 0.42, 0.12, 0.55, 0xe9e8e6, 0.04],
        [0.7, 0.9, 0.42, 0.12, 0.55, 0xe9e8e6, 0.04], [1, 1.2, 0.42, 0.12, 0.55, 0xe9e8e6, 0.04],
        [1.3, 1.5, 0.42, 0.12, 0.55, 0xe9e8e6, 0.04], [1.6, 1.8, 0.42, 0.12, 0.55, 0xe9e8e6, 0.04],
        [1.9, 2.1, 0.42, 0.12, 0.55, 0xe9e8e6, 0.04], [2.2, 2.4, 0.42, 0.12, 0.55, 0xe9e8e6, 0.04],
        [2.5, 2.7, 0.42, 0.12, 0.55, 0xe9e8e6, 0.04], [-0.44, -0.26, 3.14, 0.12, 0.82, 0xe9e8e6, 0.05],
        [-0.17, 0.01, 3.14, 0.12, 0.82, 0xe9e8e6, 0.05], [0.11, 0.29, 3.14, 0.12, 0.82, 0xe9e8e6, 0.05],
        [0.38, 0.56, 3.14, 0.12, 0.82, 0xe9e8e6, 0.05], [0.65, 0.83, 3.14, 0.12, 0.82, 0xe9e8e6, 0.05],
        [0.92, 1.1, 3.14, 0.12, 0.82, 0xe9e8e6, 0.05], [1.2, 1.38, 3.14, 0.12, 0.82, 0xe9e8e6, 0.05],
        [1.47, 1.65, 3.14, 0.12, 0.82, 0xe9e8e6, 0.05], [1.74, 1.92, 3.14, 0.12, 0.82, 0xe9e8e6, 0.05],
        [2.01, 2.19, 3.14, 0.12, 0.82, 0xe9e8e6, 0.05], [2.29, 2.47, 3.14, 0.12, 0.82, 0xe9e8e6, 0.05],
        [2.56, 2.74, 3.14, 0.12, 0.82, 0xe9e8e6, 0.05], [-0.85, -0.1, 5.85, 0.6, 0.5, 0xb0b0ac], [-0.88, -0.07, 5.25, 0.1, 0.55, 0x8c4a44],
        [2.9, 4.1, 5.85, 0.6, 0.5, 0xb0b0ac], [2.87, 4.13, 5.25, 0.1, 0.55, 0x8c4a44], [5.75, 7.1, 5.85, 0.6, 0.5, 0xb0b0ac],
        [5.72, 7.13, 5.25, 0.1, 0.55, 0x8c4a44]],
      porches: [{ open: [4.15, 5.65, 0.9, 0.35], gate: [4.15, 5.65, 0x2c2a30], door: [4.9, 0x4a4240] }], plants: [3.6, 6.4],
    }],
    [-7395.33, side(0xc4c1be)],
    [-7415.13, side(0xc4c1be)],
  ],
  '0053796': [
    [-7414.44, box({
      wall: 0xced6d2, trim: 0xe6e9e6, door: 0xc6cdc9, frame: 0xd8dedb, fascia: 0xe2e6e3, tile: 0x59645f, bare: true, at: 2.25,
      garage: 2.45, grid: [3, 5, 0, 0xb2bab6], mid: [2.05, 2.05], balcony: [2.3, 3.1, 0x9aa2a8],
      fill: [[4, 4.65, 0.3, 0, 2.96], [6.25, 7.9, 0.3, 0, 2.96]],
      mansards: [[-0.35, 4.3, 0, 0.95, 1.3, 0.4, 7], [3.9, 8.3, -0.2, 1.05, 1.3, 1.3, 7]],
      slabs: [[0.72, 1.08, 2.45, 1.95, 0.05, 0xb9c4c8], [3.05, 3.4, 2.45, 1.95, 0.05, 0xb9c4c8], [4.6, 6.3, 3.35, 0.4, 0, 0xced6d2, 0.3]],
      joints: [[0, 0.9, 0.95, 0xaab3ae]],
      porches: [{ open: [4.65, 6.25, 0.9, 0.35], gate: [4.65, 6.25, 0x3a3a40], door: [5.45, 0x4a4240] }], plants: [0.6, 4.3, 6.8],
    }, 1.6, 2.3)],
    [-7415.71,
      box({ wall: 0xced6d2, trim: 0xe6e9e6, door: 0xced6d2, garage: false, bare: true, hung: 0.9, mid: [2.05, 2.05], plants: [] }, 1.45,
        1.95)],
    [-7414.8, box({ wall: 0xced6d2, trim: 0xced6d2, door: 0xced6d2, garage: false, blank: 1, bare: true, hung: 0, plants: [] }, 1, 1)],
    [-7416.2, { ...side(0xced6d2), hung: 0, fill: [[0.85, 19.3, 0.3, 0, 2.96]] }],
    [-7396.18, side(0xced6d2)],
  ],
  '0079202': [
    [-7415.26, {
      wall: 0xa9aeb5, trim: 0xe2e4e6, door: 0xd2d6da, frame: 0xd6dade, lights: 0x3c4048, fascia: 0xdcdfe2, tile: 0x6c7074, bare: true,
      single: -1, at: 2.1, garage: 2.35, grid: [2, 5, 1, 0xb4bac0], windows: [[2.2, 2], [1.35, 1.7]], mid: [2.2, 5.85], jut: [3.75, 7.95],
      arches: [[2.3, 1.8, 0.56]], mansards: [[-0.35, 4.05, 0, 1.5, 1.3, 0.4, 7], [3.65, 8.3, -0.2, 1.6, 1.3, 0.75, 7]],
      slabs: [[3.75, 4.5, 0.5, 0.03, 0.36, 0x8e949c], [3.75, 4.5, 1.05, 0.03, 0.36, 0x8e949c], [3.75, 4.5, 1.6, 0.03, 0.36, 0x8e949c],
        [3.75, 4.5, 2.15, 0.03, 0.36, 0x8e949c], [3.75, 4.5, 2.7, 0.03, 0.36, 0x8e949c], [7.2, 7.95, 0.5, 0.03, 0.36, 0x8e949c],
        [7.2, 7.95, 1.05, 0.03, 0.36, 0x8e949c], [7.2, 7.95, 1.6, 0.03, 0.36, 0x8e949c], [7.2, 7.95, 2.15, 0.03, 0.36, 0x8e949c],
        [7.2, 7.95, 2.7, 0.03, 0.36, 0x8e949c]],
      porches: [{ open: [5.2, 6.7, 0.9, 0.35], gate: [5.2, 6.7, 0x3a3a40], door: [5.95, 0x4a4240] }],
      fences: [[7.95, 8.75, 0x8a5c52, 0.1, 2.1]], plants: [0.1, 2.9, 4.4, 6.9],
    }],
    [-7399.44, side(0xa9aeb5)],
    [-7416.99, side(0xa9aeb5)],
  ],
  '0077920': [
    [-7417.14, {
      wall: 0x9fa5a3, trim: 0xe0e3e4, sash: 0xe6e8e9, door: 0xaeb4b2, frame: 0xc6cbca, lights: 0x3c3e44, fascia: 0xd8dcdd, tile: 0x6a6e72,
      end: 0xb9c0c5, rake: 0xd8dcdd, bare: true, single: -1, at: 1.55, garage: 2.35, grid: [3, 5, 1, 0x8e9492],
      windows: [[2, 1.95], [1.35, 1.55]], mid: [1.3, 4.8],
      jut: [2.75, 6.95], peak: [0.95, 4.2, 1.25], balcony: [1.55, 2.5, white, true], fill: [[-1.15, 0, 1.2, 0]],
      mansards: [[2.6, 7.3, 0, 1, 1.3, 0.75, 7]],
      slabs: [[0.75, 1.05, -0.45, 0.5, 0.34, 0x3e4044], [-1.11, -0.89, 0.12, 0.14, 0.42, 0xe0e3e4, 0.05],
        [-0.81, -0.59, 0.12, 0.14, 0.42, 0xe0e3e4, 0.05], [-0.51, -0.29, 0.12, 0.14, 0.42, 0xe0e3e4, 0.05],
        [-0.21, 0.01, 0.12, 0.14, 0.42, 0xe0e3e4, 0.05], [0.09, 0.31, 0.12, 0.14, 0.42, 0xe0e3e4, 0.05],
        [0.39, 0.61, 0.12, 0.14, 0.42, 0xe0e3e4, 0.05], [0.69, 0.91, 0.12, 0.14, 0.42, 0xe0e3e4, 0.05],
        [0.99, 1.21, 0.12, 0.14, 0.42, 0xe0e3e4, 0.05], [1.29, 1.51, 0.12, 0.14, 0.42, 0xe0e3e4, 0.05],
        [1.59, 1.81, 0.12, 0.14, 0.42, 0xe0e3e4, 0.05], [1.89, 2.11, 0.12, 0.14, 0.42, 0xe0e3e4, 0.05],
        [2.19, 2.41, 0.12, 0.14, 0.42, 0xe0e3e4, 0.05], [2.49, 2.71, 0.12, 0.14, 0.42, 0xe0e3e4, 0.05],
        [2.72, 6.98, 2.3, 0.08, 0.4, 0xc6cbca], [2.95, 3.45, 3.3, 0.34, 0.33, 0xb9bfbd], [6.2, 6.7, 3.3, 0.34, 0.33, 0xb9bfbd],
        [5.9, 6.1, 3.65, 0.2, 0.04, 0xe0e3e4], [6.25, 6.45, 3.65, 0.2, 0.04, 0xe0e3e4], [5.9, 6.1, 4, 0.2, 0.04, 0xe0e3e4],
        [6.25, 6.45, 4, 0.2, 0.04, 0xe0e3e4], [5.9, 6.1, 4.35, 0.2, 0.04, 0xe0e3e4], [6.25, 6.45, 4.35, 0.2, 0.04, 0xe0e3e4]],
      joints: [[-1.15, 1.4, 0.6, 0x868c8a]], stacks: [[-0.55, 0.95, -1.3, 2, 1.6]],
      porches: [{ open: [3.9, 5.25, 0.9, 0.35], gate: [3.9, 5.25, 0x26262a], door: [4.58, 0x4a4240], arch: 0.7 }], plants: [3.2],
    }],
    [-7400.33, side(0x9fa5a3)],
    [-7418.15, side(0x9fa5a3)],
  ],
  '0083186': [
    [-7417.01, box({
      wall: 0xc4c2a6, trim: 0xe6e5dc, door: 0xb0aa8c, frame: 0xe6e5dc, lights: 0x34322e, fascia: 0x9c6056, tile: 0xa0665c, rake: 0x9c6056,
      end: 0xc4c2a6, bare: true, at: 2.8, garage: 2.2, grid: [2, 5, 1, 0x9c967a], mid: [2.55, 2.55], peak: [1.75, 4.2, 1],
      fill: [[4, 5.5, 0.3, 0, 2.96], [7.05, 7.9, 0.3, 0, 2.96]], mansards: [[3.75, 8.3, 0, 1, 1.9, 1.25, 7]],
      stacks: [[0.3, 1.1, 0.25, 0.95, 1.25, 0.95]],
      slabs: [[1.13, 1.27, 3.15, 0.14, 0.16, 0xc4c2a6], [2.48, 2.62, 3.15, 0.14, 0.16, 0xc4c2a6], [3.83, 3.97, 3.15, 0.14, 0.16, 0xc4c2a6],
        [4.15, 4.25, 0.22, 0.14, 1.1, 0xe6e5dc, 0.1], [4.73, 4.83, 0.22, 0.14, 1.1, 0xe6e5dc, 0.1],
        [5.32, 5.42, 0.22, 0.14, 1.1, 0xe6e5dc, 0.1], [5.9, 6, 0.22, 0.14, 1.1, 0xe6e5dc, 0.1],
        [6.48, 6.58, 0.22, 0.14, 1.1, 0xe6e5dc, 0.1], [7.07, 7.17, 0.22, 0.14, 1.1, 0xe6e5dc, 0.1],
        [7.65, 7.75, 0.22, 0.14, 1.1, 0xe6e5dc, 0.1], [3.95, 7.95, 3.05, 0.2, 1.05, 0xd2d0b4, 0.15],
        [4.05, 4.55, 3.4, 0.4, 0.85, 0xd2d0b4, 0.85], [7.35, 7.85, 3.4, 0.4, 0.85, 0xd2d0b4, 0.85],
        [5.4, 7.15, 3.35, 0.4, 0, 0xc4c2a6, 0.3],
        [4.7, 5.3, 4.65, 1.05, 0.03, 0x2e2c28], [4.76, 4.84, 4.62, 1, 0.07, 0xe6e5dc], [4.96, 5.04, 4.62, 1, 0.07, 0xe6e5dc],
        [5.16, 5.24, 4.62, 1, 0.07, 0xe6e5dc]],
      porches: [{ open: [5.5, 7.05, 1.3, 0.35], arch: 0.5, door: [6.1, 0x5a4a40], sills: [[6.55, 7.05, 0.95]] }], plants: [4.2, 7.5],
    }, 2.4, 1.65)],
    [-7418.56,
      box({ wall: 0xc4c2a6, trim: 0xe6e5dc, door: 0xc4c2a6, garage: false, bare: true, hung: 1, mid: [2.1, 2.1], plants: [] }, 1.5, 1.55)],
    [-7417.43, box({ wall: 0xc4c2a6, trim: 0xc4c2a6, door: 0xc4c2a6, garage: false, blank: 1, bare: true, hung: 0, plants: [] }, 1, 1)],
    [-7418.98, { ...side(0xc4c2a6), hung: 0, fill: [[0.95, 16.9, 0.3, 0, 2.96]] }],
    [-7401.39, side(0xc4c2a6)],
  ],
  '0089100': [
    [-7418.81, box({
      wall: 0xd0aeae, trim: 0xd0aeae, sash: 0x3e4250, door: 0xcca2a2, frame: 0x86979c, lights: 0x34363c, fascia: 0x743a40, tile: 0x78524f,
      bare: true, at: 1.4, garage: 2.3, grid: [2, 5, 1, 0x7e9096], mid: [1.35, 1.35],
      fill: [[-1.05, 0, 1.2, 0], [3, 4.9, 0.3, 0, 2.96], [6.25, 6.7, 0.3, 0, 2.96]],
      mansards: [[-1.4, 3.3, 0, 1.2, 1.3, 0.4, 7], [2.9, 7.1, -0.2, 1.35, 1.3, 1.1, 7]],
      slabs: [[-0.05, 2.75, 3.3, 1.25, 0.6, 0xd4b2b2], [0.25, 2.45, 3.28, 1.23, 0.78, 0xd4b2b2],
        [-1.06, -0.84, 0.42, 0.14, 0.1, 0x7e9096, 0.1], [-0.79, -0.57, 0.42, 0.14, 0.1, 0x7e9096, 0.1],
        [-0.51, -0.29, 0.42, 0.14, 0.1, 0x7e9096, 0.1], [-0.23, -0.01, 0.42, 0.14, 0.1, 0x7e9096, 0.1],
        [0.04, 0.26, 0.42, 0.14, 0.1, 0x7e9096, 0.1], [0.32, 0.54, 0.42, 0.14, 0.1, 0x7e9096, 0.1],
        [0.59, 0.81, 0.42, 0.14, 0.1, 0x7e9096, 0.1], [0.86, 1.08, 0.42, 0.14, 0.1, 0x7e9096, 0.1],
        [1.14, 1.36, 0.42, 0.14, 0.1, 0x7e9096, 0.1], [1.42, 1.64, 0.42, 0.14, 0.1, 0x7e9096, 0.1],
        [1.69, 1.91, 0.42, 0.14, 0.1, 0x7e9096, 0.1], [1.96, 2.18, 0.42, 0.14, 0.1, 0x7e9096, 0.1],
        [2.24, 2.46, 0.42, 0.14, 0.1, 0x7e9096, 0.1], [2.52, 2.73, 0.42, 0.14, 0.1, 0x7e9096, 0.1],
        [2.79, 3.01, 0.42, 0.14, 0.1, 0x7e9096, 0.1], [-1.05, 3, 0.28, 0.2, 0.08, 0x7e9096], [-1.05, 3, 0.52, 0.1, 0.05, 0xe2d4b8],
        [0, 0.34, 2.75, 2.1, 0.05, 0xb6bec2], [2.35, 2.7, 2.75, 2.1, 0.05, 0xb6bec2],
        [2.95, 6.75, 0.1, 0.2, 0.78, 0x7e9096, 0.12], [2.99, 3.21, 0.24, 0.14, 0.78, 0x7e9096, 0.1],
        [3.26, 3.48, 0.24, 0.14, 0.78, 0x7e9096, 0.1], [3.53, 3.75, 0.24, 0.14, 0.78, 0x7e9096, 0.1],
        [3.8, 4.02, 0.24, 0.14, 0.78, 0x7e9096, 0.1], [4.07, 4.29, 0.24, 0.14, 0.78, 0x7e9096, 0.1],
        [4.34, 4.56, 0.24, 0.14, 0.78, 0x7e9096, 0.1], [4.61, 4.83, 0.24, 0.14, 0.78, 0x7e9096, 0.1],
        [4.87, 5.09, 0.24, 0.14, 0.78, 0x7e9096, 0.1], [5.14, 5.36, 0.24, 0.14, 0.78, 0x7e9096, 0.1],
        [5.41, 5.63, 0.24, 0.14, 0.78, 0x7e9096, 0.1], [5.68, 5.9, 0.24, 0.14, 0.78, 0x7e9096, 0.1],
        [5.95, 6.17, 0.24, 0.14, 0.78, 0x7e9096, 0.1], [6.22, 6.44, 0.24, 0.14, 0.78, 0x7e9096, 0.1],
        [6.49, 6.71, 0.24, 0.14, 0.78, 0x7e9096, 0.1], [4.75, 6.4, 3.35, 0.4, 0, 0xd0aeae, 0.3]],
      struts: [[3.15, 3.9, 3.6, 3, 0.62, 0x6e7e82, 0.1], [6.8, 3.9, 6.35, 3, 0.62, 0x6e7e82, 0.1]], joints: [[-1.05, 1.1, 0.95, 0xb08888]],
      porches: [{ open: [4.9, 6.25, 0.9, 0.35], gate: [4.9, 6.25, 0xa8a4aa], door: [5.58, 0x4a4240], arch: 0.55 }], plants: [6.6],
    }, 1.9, 2.3)],
    [-7419.19,
      box({ wall: 0xd0aeae, trim: 0x86979c, sash: 0x3e4250, door: 0xd0aeae, garage: false, bare: true, hung: 0.7, mid: [2.2, 2.2],
        awning: 0x7e9096, plants: [] }, 1.5, 1.75)],
    [-7419.55, { ...side(0xd0aeae), hung: 0, fill: [[0.65, 15.5, 0.3, 0, 2.96]] }],
    [-7402.36, side(0xd0aeae)],
  ],
  '0089385': [
    [-7418.98, {
      wall: 0xc6c4c1, trim: 0xe6e5e3, door: 0xe4e4e4, frame: 0xd4d2d0, lights: 0x2c2c30, fascia: 0xdad8d6, tile: 0x6c6f74, bare: true,
      single: -1, at: 2.1, garage: 2.4, grid: [2, 5, 1, 0xcfcfcf], windows: [[2.15, 1.95], [1.25, 1.9]], mid: [1.95, 5.65],
      jut: [3.7, 7.95],
      arches: [[5.65, 1.55, 0.62, 0.3]], swags: [[5.65, 0.52, white]],
      mansards: [[-0.35, 4, 0, 1.2, 1.3, 0.4, 7], [3.6, 8.3, -0.2, 1.1, 1.3, 0.75, 7]],
      slabs: [[3.7, 4.6, 0.5, 0.03, 0.36, 0xa6a4a1], [3.7, 4.6, 0.92, 0.03, 0.36, 0xa6a4a1], [3.7, 4.6, 1.34, 0.03, 0.36, 0xa6a4a1],
        [3.7, 4.6, 1.76, 0.03, 0.36, 0xa6a4a1], [3.7, 4.6, 2.18, 0.03, 0.36, 0xa6a4a1], [3.7, 4.6, 2.6, 0.03, 0.36, 0xa6a4a1],
        [7.05, 7.95, 0.5, 0.03, 0.36, 0xa6a4a1], [7.05, 7.95, 0.92, 0.03, 0.36, 0xa6a4a1], [7.05, 7.95, 1.34, 0.03, 0.36, 0xa6a4a1],
        [7.05, 7.95, 1.76, 0.03, 0.36, 0xa6a4a1], [7.05, 7.95, 2.18, 0.03, 0.36, 0xa6a4a1], [7.05, 7.95, 2.6, 0.03, 0.36, 0xa6a4a1],
        [0.9, 3, 2.92, 0.32, 0.03, 0xb9b7b4], [5, 6.3, 2.85, 0.34, 0.37, 0xb9b7b4], [0, 7.85, 3.14, 0.12, 0.06, 0xd6d4d1]],
      joints: [[0, 0.8, 0.95, 0xa6a4a1]], porches: [{ open: [5.2, 6.75, 0.9, 0.35], gate: [5.2, 6.75, 0xb9b9bd], door: [5.97, 0x4a4240] }],
      plants: [4.5, 7.1],
    }],
    [-7403.27, side(0xc6c4c1)],
    [-7420.58, side(0xc6c4c1)],
  ],
  '0046422': [
    [-7419.94, {
      wall: 0xbcb1a6, trim: 0xe8e6e2, door: 0xbab2a8, frame: 0xe8e6e2, lights: 0x2e2e32, fascia: 0xe2dfda, tile: 0xa06662, bare: true,
      single: -1, at: 2.2, garage: 2.3, grid: [2, 5, 1], windows: [[2.15, 2.05], [1.45, 1.5]], mid: [2.05, 6.1], jut: [4, 7.95],
      balcony: [2.15, 2.4, 0xb6b2ac], mansards: [[-0.35, 4.3, 0, 0.9, 1.3, 0.4, 7], [3.9, 8.3, -0.2, 0.85, 1.3, 0.75, 7]],
      slabs: [[5.2, 7, 0.26, 0.16, 0.55, 0xd0c8be, 0.2], [5.3, 6.9, 0.14, 0.14, 0.5, 0xd0c8be, 0.15],
        [0.96, 1.04, 3.1, 0.1, 0.8, 0x4a4644, 0.05], [1.17, 1.25, 3.1, 0.1, 0.8, 0x4a4644, 0.05],
        [1.38, 1.46, 3.1, 0.1, 0.8, 0x4a4644, 0.05], [1.59, 1.67, 3.1, 0.1, 0.8, 0x4a4644, 0.05],
        [1.8, 1.88, 3.1, 0.1, 0.8, 0x4a4644, 0.05], [2.01, 2.09, 3.1, 0.1, 0.8, 0x4a4644, 0.05],
        [2.21, 2.29, 3.1, 0.1, 0.8, 0x4a4644, 0.05], [2.42, 2.5, 3.1, 0.1, 0.8, 0x4a4644, 0.05],
        [2.63, 2.71, 3.1, 0.1, 0.8, 0x4a4644, 0.05], [2.84, 2.92, 3.1, 0.1, 0.8, 0x4a4644, 0.05],
        [3.05, 3.13, 3.1, 0.1, 0.8, 0x4a4644, 0.05], [3.26, 3.34, 3.1, 0.1, 0.8, 0x4a4644, 0.05], [5.2, 6.95, 3.95, 0.28, 0.06, 0xcac1b6]],
      porches: [{ open: [5.45, 6.7, 0.9, 0.35], gate: [5.45, 6.7, 0x2a2a30], door: [6.08, 0x4a4240], arch: 0.63 }],
      hedges: [[-0.05, 0.85, 0.7, 1.35], [3.75, 4.9, 0.7, 1.35], [3.4, 5.3, 1.5, 0.45], [6.9, 7.8, 0.7, 1.3]], plants: [],
    }],
    [-7400.09, side(0xbcb1a6)],
    [-7421.51, side(0xbcb1a6)],
  ],
  '0089453': [
    [-7420.73, {
      wall: 0xa9a9ae, trim: 0xe0e0e2, sash: 0x3a383a, glass: 0xa4a4a8, door: 0xe0e0e0, frame: 0xd6d6d8, lights: 0x30303a, fascia: 0xd6d6d8,
      tile: 0x74767c, bare: true, single: -1, at: 2.15, garage: 2.3, grid: [3, 5, 1, 0xc6c6ca], windows: [[2.2, 2.05], [1.25, 1.5]],
      mid: [2, 5.8], jut: [3.9, 7.75],
      arches: [[2.05, 2.7, 0.52]], swags: [[2.05, 0.12, 0xc4c4c8]], balcony: [2.1, 2.5, 0xbcbcc0],
      mansards: [[-0.35, 4.2, 0, 1.6, 1.3, 0.4, 7], [3.8, 8.1, -0.2, 1.6, 1.3, 0.75, 7]],
      slabs: [[0.76, 3.24, 2.67, 2.29, 0.015, 0xe0e0e2], [5.04, 6.56, 2.12, 1.74, 0.365, 0xe0e0e2], [3.9, 5, 0.75, 0.03, 0.36, 0x8a8a90],
        [3.9, 5, 1.37, 0.03, 0.36, 0x8a8a90], [3.9, 5, 1.99, 0.03, 0.36, 0x8a8a90], [3.9, 5, 2.61, 0.03, 0.36, 0x8a8a90],
        [6.6, 7.75, 0.75, 0.03, 0.36, 0x8a8a90], [6.6, 7.75, 1.37, 0.03, 0.36, 0x8a8a90], [6.6, 7.75, 1.99, 0.03, 0.36, 0x8a8a90],
        [6.6, 7.75, 2.61, 0.03, 0.36, 0x8a8a90], [5, 6.6, 2.35, 0.03, 0.36, 0x8a8a90], [5, 6.6, 2.75, 0.03, 0.36, 0x8a8a90]],
      porches: [{ open: [5, 6.5, 0.9, 0.35], gate: [5, 6.5, 0x34343a], door: [5.75, 0x4a4240] }], plants: [0.3, 3.7, 4.5, 7.2],
    }],
    [-7405.04, side(0xa9a9ae)],
    [-7422.54, side(0xa9a9ae)],
  ],
  '0059360': [
    [-7421.62, box({
      wall: 0xcbc7c5, trim: 0xd6d2cf, sash: 0x5e4c46, door: 0xcac8c2, frame: 0x80665c, lights: 0x3a3634, fascia: 0x6a564e, tile: 0x685650,
      bare: true, at: 1.9, garage: 2.5, grid: [3, 5, 1], mid: [1.95, 1.95], balcony: [1.7, 3.2, 0x6a5a50],
      arches: [[2, 1.9, 0.5]], discs: [[2, 0.28, 0.16, 0.2, 0.34, 0x8c7a70]], end: 0xd8d4d0,
      fill: [[3.6, 4.55, 0.3, 0, 2.96], [6.05, 7.6, 0.3, 0, 2.96]],
      mansards: [[-0.35, 3.9, 0, 1.5, 1.3, 0.4, 7], [3.5, 8, -0.2, 1.5, 1.3, 1.3, 7]], slabs: [[4.5, 6.1, 3.35, 0.4, 0, 0xcbc7c5, 0.3]],
      porches: [{ open: [4.55, 6.05, 0.9, 0.35], gate: [4.55, 6.05, 0x3e302c], door: [5.3, 0x4a4240] }],
      hedges: [[3.3, 4.2, 0.7, 1.9], [6, 7.2, 0.7, 2.3], [-0.6, 0.2, 0.7, 1.8]], plants: [7.5],
    }, 2.6, 2.3)],
    [-7422.9, box({
      wall: 0xcbc7c5, trim: 0xcbc7c5, sash: 0x5e4c46, door: 0xcbc7c5, garage: false, bare: true, hung: 0.9, mid: [1.85, 1.85], plants: [],
      slabs: [[0, 0.6, 0.5, 0.03, 0.01, 0xa8a4a2], [0, 0.6, 0.92, 0.03, 0.01, 0xa8a4a2], [0, 0.6, 1.34, 0.03, 0.01, 0xa8a4a2],
        [0, 0.6, 1.76, 0.03, 0.01, 0xa8a4a2], [0, 0.6, 2.18, 0.03, 0.01, 0xa8a4a2], [0, 0.6, 2.6, 0.03, 0.01, 0xa8a4a2],
        [3.35, 4, 0.5, 0.03, 0.01, 0xa8a4a2], [3.35, 4, 0.92, 0.03, 0.01, 0xa8a4a2], [3.35, 4, 1.34, 0.03, 0.01, 0xa8a4a2],
        [3.35, 4, 1.76, 0.03, 0.01, 0xa8a4a2], [3.35, 4, 2.18, 0.03, 0.01, 0xa8a4a2], [3.35, 4, 2.6, 0.03, 0.01, 0xa8a4a2],
        [0.75, 0.85, 2.7, 2.35, 0.03, 0xb6b2b0], [2.85, 2.95, 2.7, 2.35, 0.03, 0xb6b2b0]],
    }, 1.4, 1.75)],
    [-7422.02, box({ wall: 0xcbc7c5, trim: 0xcbc7c5, door: 0xcbc7c5, garage: false, blank: 1, bare: true, hung: 0, plants: [] }, 1, 1)],
    [-7423.27, { ...side(0xcbc7c5), hung: 0, fill: [[0.85, 18.7, 0.3, 0, 2.96]] }],
    [-7403.26, side(0xcbc7c5)],
  ],
  '0090534': [
    [-7422.55, {
      wall: 0xaaabaf, trim: 0xe4e5e6, door: 0x50434e, frame: 0xe4e5e6, lights: 0x242228, fascia: 0xd8d9da, tile: 0x6e7074, end: 0xc8cacc,
      rake: 0xe4e5e6, bare: true, single: -1, at: 2.7, garage: 2.7, grid: [2, 5, 0, 0x40353e], windows: [[2.1, 2.05], [1.35, 1.5]],
      mid: [2.5, 6.05],
      shutters: 0xdcdddc, plain: -1, leaf: 0.62, jut: [4.1, 7.95], peak: [6.05, 3.85, 0.95], saddle: [-0.25, 7.5, 6, 1.75, 0],
      balcony: [2.55, 2.45, 0x4a4a50],
      slabs: [[1.25, 3.8, 0.28, 0.16, 0.5, 0x8c6058, 0.5], [1.15, 3.9, 0.2, 0.1, 0.62, 0x9a6a60, 0.62],
        [3.52, 3.72, -0.75, 0.5, 0.34, 0x46484c], [4.1, 7.95, 0, 0.16, 0.42, 0xe4e5e6]],
      stacks: [[0.45, 0.95, -0.5, 2, 1.6]],
      porches: [{ open: [5.1, 6.95, 0.9, 0.35], gate: [5.1, 6.95, 0x332e36], door: [6.03, 0x4a4240] }], plants: [4.5, 4.9, 7.4],
    }],
    [-7406.89, side(0xaaabaf)],
    [-7424.07, side(0xaaabaf)],
  ],
  '0083534': [
    [-7423.5, {
      wall: 0xbad3c4, trim: 0xe6ebe8, door: 0xdfe4e0, frame: 0xe6ebe8, fascia: 0xe2e7e4, tile: 0x6a6e78, end: 0xbad3c4, bare: true,
      single: -1, at: 2.35, garage: 2.85, grid: [2, 4, 0, 0xc8d0cb], windows: [[2.85, 2.1], [1.4, 2.05]], mid: [2, 6], jut: [4.1, 8.15],
      balcony: [2.3, 3.7, 0x9aa6a4], arches: [[6.05, 1.65, 0.68, 0.3]], swags: [[6.05, 0.55, white]],
      mansards: [[-0.35, 4.4, 0, 1.5, 1.3, 0.4, 7], [4, 8.5, -0.2, 1.45, 1.3, 0.75, 7]], doors: [[6.1, 0x33302e]], plants: [0.1, 7.3],
    }],
    [-7407.42, side(0xbad3c4)],
    [-7425.06, side(0xbad3c4)],
  ],
  '0087144': [
    [-7424.51, {
      wall: 0xdcdfd8, trim: 0xe6e8e4, sash: 0xd2d6d4, door: 0xcdd1d4, frame: 0x8e948b, lights: 0x303234, fascia: 0x76343a, tile: 0x6a4e4a,
      end: 0xe2e0cc, rake: 0x76343a, bare: true, single: -1, at: 2.2, garage: 2.55, grid: [3, 5, 1], windows: [[2.5, 2.15], [1.35, 1.5]],
      mid: [2.05, 5.95],
      shutters: 0xa0a4a0, plain: -1, leaf: 0.62, jut: [3.9, 7.65], arches: [[2, 2.75, 0.5]], swags: [[2, 0.1, 0x8e2e34]],
      balcony: [2.15, 3.3, 0xaab0ae], mansards: [[-0.35, 4.2, 0, 1.1, 1.3, 0.4, 7], [3.8, 8, -0.2, 1.3, 1.3, 0.75, 7]],
      slabs: [[0.5, 0.7, 3.14, 0.12, 0.82, 0xe6e8e4, 0.05], [0.78, 0.98, 3.14, 0.12, 0.82, 0xe6e8e4, 0.05],
        [1.06, 1.26, 3.14, 0.12, 0.82, 0xe6e8e4, 0.05], [1.35, 1.55, 3.14, 0.12, 0.82, 0xe6e8e4, 0.05],
        [1.63, 1.83, 3.14, 0.12, 0.82, 0xe6e8e4, 0.05], [1.91, 2.11, 3.14, 0.12, 0.82, 0xe6e8e4, 0.05],
        [2.19, 2.39, 3.14, 0.12, 0.82, 0xe6e8e4, 0.05], [2.47, 2.67, 3.14, 0.12, 0.82, 0xe6e8e4, 0.05],
        [2.75, 2.95, 3.14, 0.12, 0.82, 0xe6e8e4, 0.05], [3.04, 3.24, 3.14, 0.12, 0.82, 0xe6e8e4, 0.05],
        [3.32, 3.52, 3.14, 0.12, 0.82, 0xe6e8e4, 0.05], [3.6, 3.8, 3.14, 0.12, 0.82, 0xe6e8e4, 0.05]],
      porches: [{ open: [5.2, 6.6, 0.9, 0.35], gate: [5.2, 6.6, 0x55585a], door: [5.9, 0x4a4240] }], plants: [-0.1, 4.5, 7.2],
    }],
    [-7408.68, side(0xdcdfd8)],
    [-7425.97, side(0xdcdfd8)],
  ],
  '0087331': [
    [-7426.18, {
      wall: 0x626a68, trim: 0x626a68, sash: 0xd2d6d6, door: 0xd8dde0, frame: 0x3e4540, fascia: 0x565e5c, bare: true, single: -1, at: 1.55,
      garage: 2.45, grid: [1, 5, 0, 0xbcc2c6], windows: [[2.5, 2], [1.9, 1.5]], mid: [1.45, 4], jut: [2.8, 6.65],
      fill: [[-1.15, 0, 1.2, 0]],
      slabs: [[0.06, 2.84, 2.62, 2.24, 0.02, 0x2c3038], [2.91, 5.09, 2.12, 1.74, 0.365, 0x2c3038],
        [2.8, 5.3, 0, 0.45, 0.36, 0x626a68, 1.6], [5.3, 6.65, 0, 0.16, 0.36, 0x626a68, 1.6], [2.77, 5.35, -0.45, 0.06, 0.4, 0x565e5c, 1.7],
        [-1.15, 2.8, 0, 0.1, 0.05, 0x565e5c, 0.3],
        [-0.1, 2.85, 3.1, 0.18, 0.78, 0x6a7270], [0.05, 2.85, 2.25, 0.1, 0.74, 0x26282e, 0.1],
        [0.05, 2.85, 2.86, 0.08, 0.74, 0x26282e, 0.08], [0.07, 0.14, 2.8, 0.6, 0.73, 0x26282e, 0.06],
        [0.25, 0.32, 2.8, 0.6, 0.73, 0x26282e, 0.06], [0.42, 0.49, 2.8, 0.6, 0.73, 0x26282e, 0.06],
        [0.6, 0.67, 2.8, 0.6, 0.73, 0x26282e, 0.06], [0.78, 0.85, 2.8, 0.6, 0.73, 0x26282e, 0.06],
        [0.96, 1.03, 2.8, 0.6, 0.73, 0x26282e, 0.06], [1.15, 1.21, 2.8, 0.6, 0.73, 0x26282e, 0.06],
        [1.33, 1.4, 2.8, 0.6, 0.73, 0x26282e, 0.06], [1.51, 1.57, 2.8, 0.6, 0.73, 0x26282e, 0.06],
        [1.69, 1.75, 2.8, 0.6, 0.73, 0x26282e, 0.06], [1.86, 1.93, 2.8, 0.6, 0.73, 0x26282e, 0.06],
        [2.04, 2.11, 2.8, 0.6, 0.73, 0x26282e, 0.06], [2.22, 2.29, 2.8, 0.6, 0.73, 0x26282e, 0.06],
        [2.4, 2.47, 2.8, 0.6, 0.73, 0x26282e, 0.06], [2.58, 2.66, 2.8, 0.6, 0.73, 0x26282e, 0.06],
        [2.76, 2.83, 2.8, 0.6, 0.73, 0x26282e, 0.06], [5.15, 6.65, 0.35, 0.03, 0.36, 0x4c5452], [5.15, 6.65, 0.97, 0.03, 0.36, 0x4c5452],
        [5.15, 6.65, 1.59, 0.03, 0.36, 0x4c5452], [5.15, 6.65, 2.21, 0.03, 0.36, 0x4c5452], [2.8, 3.6, -0.3, 0.03, 0.37, 0x4c5452],
        [2.8, 3.6, -0.08, 0.03, 0.37, 0x4c5452], [2.8, 3.6, 0.14, 0.03, 0.37, 0x4c5452]],
      porches: [{ open: [3.95, 5.75, 0.9, 0.35], gate: [3.95, 5.75, 0x9aa09c], door: [4.85, 0x4a4240] }], hedges: [[2.9, 4, 0.9, 1.2]],
      plants: [-0.9, 6.2],
    }],
    [-7409.61, side(0x626a68)],
    [-7426.91, side(0x626a68)],
  ],
  '0087031': [
    [-7426.88, {
      wall: 0xd4c2ad, trim: 0xeae7e2, door: 0xc8b2a0, frame: 0xeae7e2, lights: 0x50484a, fascia: 0xe4ddd2, tile: 0xa06260, end: 0xe2e4e4,
      rake: 0xa06260, bare: true, single: -1, at: 2.4, garage: 2.6, grid: [3, 6, 0, 0xddc9ba], windows: [[2.35, 1.65], [1.5, 1.55]],
      mid: [2.2, 6.1],
      jut: [4.05, 7.85], peak: [5.95, 3.8, 1.25], mansards: [[-0.35, 4.3, 0, 1.25, 1.2, 0.4, 7], [4.2, 8.1, 0, 0.6, 1.9, 0.4, 7]],
      slabs: [[0, 4.05, 2.5, 0.12, 0.14, 0xdccbb7], [-0.03, 7.88, 3.14, 0.2, 0.42, 0xd4c2ad],
        [5.05, 7.15, 0.34, 0.14, 0.72, 0xdccbb7, 0.36], [5.25, 6.95, 0.22, 0.16, 0.6, 0xdccbb7, 0.25],
        [0.02, 0.75, 3.45, 0.32, 0.3, 0xd4c2ad], [7.1, 7.83, 3.45, 0.32, 0.3, 0xd4c2ad], [4.05, 4.25, -0.02, 0.12, 0.42, 0xeae7e2, 0.06],
        [4.31, 4.51, -0.02, 0.12, 0.42, 0xeae7e2, 0.06], [4.56, 4.76, -0.02, 0.12, 0.42, 0xeae7e2, 0.06],
        [4.82, 5.02, -0.02, 0.12, 0.42, 0xeae7e2, 0.06], [5.08, 5.28, -0.02, 0.12, 0.42, 0xeae7e2, 0.06],
        [5.34, 5.54, -0.02, 0.12, 0.42, 0xeae7e2, 0.06], [5.59, 5.79, -0.02, 0.12, 0.42, 0xeae7e2, 0.06],
        [5.85, 6.05, -0.02, 0.12, 0.42, 0xeae7e2, 0.06], [6.11, 6.31, -0.02, 0.12, 0.42, 0xeae7e2, 0.06],
        [6.36, 6.56, -0.02, 0.12, 0.42, 0xeae7e2, 0.06], [6.62, 6.82, -0.02, 0.12, 0.42, 0xeae7e2, 0.06],
        [6.88, 7.08, -0.02, 0.12, 0.42, 0xeae7e2, 0.06], [7.14, 7.34, -0.02, 0.12, 0.42, 0xeae7e2, 0.06],
        [7.39, 7.59, -0.02, 0.12, 0.42, 0xeae7e2, 0.06], [7.65, 7.85, -0.02, 0.12, 0.42, 0xeae7e2, 0.06]],
      porches: [{ open: [5.05, 6.95, 0.9, 0.35], gate: [5.05, 6.95, 0x4a484c], door: [6, 0x4a4240] }], plants: [0.2, 7.4],
    }],
    [-7410.46, side(0xd4c2ad)],
    [-7427.77, side(0xd4c2ad)],
  ],
  '0087385': [
    [-7427.17, {
      wall: 0xe0e5e4, trim: 0xe9eceb, sash: 0xe9eceb, door: 0xdde2e2, frame: 0x30343e, lights: 0x30343e, fascia: 0xe9eceb, bare: true,
      single: -1, at: 2.75, garage: 2.4, grid: [2, 5, 0, 0xc6cccd], windows: [[2.4, 2.15], [2, 1.35]], mid: [2.7, 6.5], jut: [5.2, 8.15],
      drum: [5.2, -1.1, 0.35],
      slabs: [[1.36, 4.04, 2.77, 2.39, 0.02, 0x2a2e3a], [5.36, 7.64, 1.97, 1.59, 0.365, 0x2a2e3a],
        [-0.05, 4.3, 0, 0.12, 0.1, 0xe9eceb, 0.4], [5.1, 8.15, 0, 0.32, 0.36, 0xe0e5e4, 1.4], [4.3, 5.1, 0, 0.32, 0.18, 0xe0e5e4, 1.2],
        [5.05, 8.2, -0.32, 0.09, 0.42, 0xe9eceb, 1.5], [4.25, 5.1, -0.32, 0.09, 0.24, 0xe9eceb, 1.3]],
      porches: [{ open: [5.5, 7.3, 0.9, 0.35], gate: [5.5, 7.3, 0x2e2e32], door: [6.4, 0x4a4240] }], hedges: [[-0.9, 0.9, 1.6, 1.2]],
      plants: [5, 7.7],
    }],
    [-7411.43, side(0xe0e5e4)],
    [-7428.67, side(0xe0e5e4)],
  ],
  '0087019': [
    [-7428.85, {
      wall: 0xd6d8c8, trim: 0xe4e5dc, sash: 0xe6e9e8, door: 0xd2d5d6, frame: 0x7e4a46, fascia: 0x8a5450, tile: 0x6c5650, end: 0xd6d8c8,
      rake: 0x8a5450, bare: true, single: -1, at: 2.15, garage: 2.45, grid: [2, 5, 0, 0xb6babc], windows: [[2.5, 2], [1.35, 1.6]],
      mid: [2.05, 5.95],
      jut: [4.1, 7.85], peak: [5.95, 3.9, 1.3], mansards: [[-0.35, 4.3, 0, 1.15, 1.3, 1, 7], [4.2, 8.1, 0, 0.6, 1.9, 0.4, 7]],
      slabs: [[0, 4.05, 3.08, 0.14, 0.92, 0x9a625c], [0.05, 0.25, 3.2, 0.12, 0.92, 0x9a625c, 0.05],
        [0.3, 0.5, 3.2, 0.12, 0.92, 0x9a625c, 0.05], [0.55, 0.75, 3.2, 0.12, 0.92, 0x9a625c, 0.05],
        [0.8, 1, 3.2, 0.12, 0.92, 0x9a625c, 0.05], [1.05, 1.25, 3.2, 0.12, 0.92, 0x9a625c, 0.05],
        [1.3, 1.5, 3.2, 0.12, 0.92, 0x9a625c, 0.05], [1.55, 1.75, 3.2, 0.12, 0.92, 0x9a625c, 0.05],
        [1.8, 2, 3.2, 0.12, 0.92, 0x9a625c, 0.05], [2.05, 2.25, 3.2, 0.12, 0.92, 0x9a625c, 0.05],
        [2.3, 2.5, 3.2, 0.12, 0.92, 0x9a625c, 0.05], [2.55, 2.75, 3.2, 0.12, 0.92, 0x9a625c, 0.05],
        [2.8, 3, 3.2, 0.12, 0.92, 0x9a625c, 0.05], [3.05, 3.25, 3.2, 0.12, 0.92, 0x9a625c, 0.05],
        [3.3, 3.5, 3.2, 0.12, 0.92, 0x9a625c, 0.05], [3.55, 3.75, 3.2, 0.12, 0.92, 0x9a625c, 0.05],
        [3.8, 4, 3.2, 0.12, 0.92, 0x9a625c, 0.05], [0, 4.05, 2.75, 0.07, 0.9, 0x9a625c, 0.06], [0, 4.05, 2.53, 0.07, 0.9, 0x9a625c, 0.06],
        [0, 4.05, 2.31, 0.07, 0.9, 0x9a625c, 0.06], [0, 4.05, 2.06, 0.09, 0.9, 0x9a625c, 0.08],
        [0.01, 0.11, 2.95, 2.95, 0.9, 0x9a625c, 0.1], [3.94, 4.04, 2.95, 2.95, 0.9, 0x9a625c, 0.1],
        [0.4, 0.5, 2.95, 2.95, 0.9, 0x9a625c, 0.1], [3.45, 3.55, 2.95, 2.95, 0.9, 0x9a625c, 0.1],
        [4.05, 7.9, 0.02, 0.18, 0.44, 0x8a5450, 0.1], [4.1, 5.15, 0.75, 0.03, 0.36, 0xb4b6a6], [4.1, 5.15, 1.37, 0.03, 0.36, 0xb4b6a6],
        [4.1, 5.15, 1.99, 0.03, 0.36, 0xb4b6a6], [4.1, 5.15, 2.61, 0.03, 0.36, 0xb4b6a6], [6.75, 7.85, 0.75, 0.03, 0.36, 0xb4b6a6],
        [6.75, 7.85, 1.37, 0.03, 0.36, 0xb4b6a6], [6.75, 7.85, 1.99, 0.03, 0.36, 0xb4b6a6], [6.75, 7.85, 2.61, 0.03, 0.36, 0xb4b6a6],
        [5.15, 6.75, 2.35, 0.03, 0.36, 0xb4b6a6], [5.15, 6.75, 2.65, 0.03, 0.36, 0xb4b6a6], [0.1, 0.85, 5.85, 0.4, 0.5, 0x9c5a50],
        [3.5, 5, 5.85, 0.4, 0.5, 0x9c5a50], [6.5, 7.8, 5.85, 0.4, 0.5, 0x9c5a50]],
      porches: [{ open: [5.1, 6.4, 0.9, 0.35], gate: [5.1, 6.4, 0x2a2626], door: [5.75, 0x4a4240], arch: 0.5 }],
      plants: [0.5, 3.9, 4.6, 7.1],
    }],
    [-7412.36, side(0xd6d8c8)],
    [-7429.62, side(0xd6d8c8)],
  ],
  '0091676': [
    [-7429.01, {
      wall: 0xd8c890, trim: 0xe8e6dc, door: 0xcabb8c, frame: 0xe8e6dc, fascia: 0x66665f, tile: 0x62646a, bare: true, single: -1, at: 2.5,
      garage: 2.7, grid: [4, 6, 0], windows: [[2.7, 2.15], [1.35, 1.65]], mid: [2.35, 6.15], jut: [4.05, 7.95], balcony: [2.45, 3, iron],
      mansards: [[-0.35, 4.35, 0, 1.3, 1.3, 0.4, 7], [3.95, 8.3, -0.2, 1.3, 1.3, 0.75, 7]],
      slabs: [[0.9, 3.65, -0.06, 0.4, 0.42, 0xd8c890, 0.3], [0.8, 3.75, -0.42, 0.1, 0.46, 0xe0d29c, 0.4],
        [0, 0.46, 0.68, 0.36, 0.05, 0x77786f], [0, 0.3, 1.08, 0.36, 0.05, 0x77786f], [0, 0.46, 1.48, 0.36, 0.05, 0x77786f],
        [0, 0.3, 1.88, 0.36, 0.05, 0x77786f], [0, 0.46, 2.28, 0.36, 0.05, 0x77786f], [0, 0.3, 2.68, 0.36, 0.05, 0x77786f],
        [0, 4.05, 3.12, 0.2, 0.06, 0x6e6e68], [4, 8, 3.12, 0.2, 0.42, 0x6e6e68], [4.05, 5.2, 0.75, 0.03, 0.36, 0xb4a674],
        [4.05, 5.2, 1.37, 0.03, 0.36, 0xb4a674], [4.05, 5.2, 1.99, 0.03, 0.36, 0xb4a674], [4.05, 5.2, 2.61, 0.03, 0.36, 0xb4a674],
        [7.1, 7.95, 0.75, 0.03, 0.36, 0xb4a674], [7.1, 7.95, 1.37, 0.03, 0.36, 0xb4a674], [7.1, 7.95, 1.99, 0.03, 0.36, 0xb4a674],
        [7.1, 7.95, 2.61, 0.03, 0.36, 0xb4a674],
        [4.95, 7.65, 2.75, 0.07, 1, 0x2a2a2c, 0.62], [4.95, 7.65, 1.9, 0.05, 1, 0x2a2a2c, 0.05],
        [4.99, 5.01, 2.72, 0.84, 1, 0x2a2a2c, 0.03], [5.17, 5.2, 2.72, 0.84, 1, 0x2a2a2c, 0.03],
        [5.36, 5.39, 2.72, 0.84, 1, 0x2a2a2c, 0.03], [5.54, 5.57, 2.72, 0.84, 1, 0x2a2a2c, 0.03],
        [5.73, 5.76, 2.72, 0.84, 1, 0x2a2a2c, 0.03], [5.91, 5.94, 2.72, 0.84, 1, 0x2a2a2c, 0.03],
        [6.1, 6.13, 2.72, 0.84, 1, 0x2a2a2c, 0.03], [6.29, 6.31, 2.72, 0.84, 1, 0x2a2a2c, 0.03],
        [6.47, 6.5, 2.72, 0.84, 1, 0x2a2a2c, 0.03], [6.66, 6.69, 2.72, 0.84, 1, 0x2a2a2c, 0.03],
        [6.84, 6.87, 2.72, 0.84, 1, 0x2a2a2c, 0.03], [7.03, 7.06, 2.72, 0.84, 1, 0x2a2a2c, 0.03],
        [7.21, 7.24, 2.72, 0.84, 1, 0x2a2a2c, 0.03], [7.4, 7.43, 2.72, 0.84, 1, 0x2a2a2c, 0.03],
        [7.58, 7.61, 2.72, 0.84, 1, 0x2a2a2c, 0.03], [4.3, 4.7, 3.42, 0.3, 0.3, 0xd8c890], [7.3, 7.7, 3.42, 0.3, 0.3, 0xd8c890]],
      porches: [{ open: [5.35, 6.95, 0.9, 0.35], gate: [5.35, 6.95, 0x26242a], door: [6.15, 0x4a4240], arch: 0.45 }],
      plants: [0.6, 4.3, 5, 7.5],
    }],
    [-7413.22, side(0xd8c890)],
    [-7430.63, side(0xd8c890)],
  ],
  // The corner of Ocean Avenue, 96 Inverness Drive, from 322925155853023 and, for
  // the avenue side, 1005159444741183, 1078595830651035 and 1230746181306548 of
  // 2024: a floor over a high base round the corner, its eave 1.2 m lower than
  // that of the rooms over the garage.
  '0042351': [
    [-7429.97, box({
      wall: 0x7f848f, trim: 0xe4e6e8, sash: 0xe8eaec, glass: 0xa4a8aa, door: 0x7f848f, garage: false, storey: 3.3, drop: 1.2, bare: true,
      fascia: 0xe0e2e4, tile: 0x4c4f56, end: 0x7f848f, mid: [2.35, 2.35], arches: [[2.35, 3, 0.4]],
      mansards: [[-0.4, 5.05, 0, 1.9, 2.3, 0.45, 7]],
      slabs: [[0.75, 3.95, 2.85, 0.1, 0.34, 0x8a8f9a], [0, 0.5, 0.45, 0.03, 0.02, 0x62666f], [0, 0.5, 0.85, 0.03, 0.02, 0x62666f],
        [0, 0.5, 1.25, 0.03, 0.02, 0x62666f], [0, 0.5, 1.65, 0.03, 0.02, 0x62666f], [0, 0.5, 2.05, 0.03, 0.02, 0x62666f],
        [0, 0.5, 2.45, 0.03, 0.02, 0x62666f], [0, 0.5, 2.85, 0.03, 0.02, 0x62666f], [0, 0.5, 3.25, 0.03, 0.02, 0x62666f],
        [0, 0.5, 3.65, 0.03, 0.02, 0x62666f], [0, 0.5, 4.05, 0.03, 0.02, 0x62666f], [0, 0.5, 4.45, 0.03, 0.02, 0x62666f],
        [4.1, 4.64, 0.45, 0.03, 0.02, 0x62666f], [4.1, 4.64, 0.85, 0.03, 0.02, 0x62666f], [4.1, 4.64, 1.25, 0.03, 0.02, 0x62666f],
        [4.1, 4.64, 1.65, 0.03, 0.02, 0x62666f], [4.1, 4.64, 2.05, 0.03, 0.02, 0x62666f], [4.1, 4.64, 2.45, 0.03, 0.02, 0x62666f],
        [4.1, 4.64, 2.85, 0.03, 0.02, 0x62666f], [4.1, 4.64, 3.25, 0.03, 0.02, 0x62666f], [4.1, 4.64, 3.65, 0.03, 0.02, 0x62666f],
        [4.1, 4.64, 4.05, 0.03, 0.02, 0x62666f], [4.1, 4.64, 4.45, 0.03, 0.02, 0x62666f]], plants: [0.9, 2.3, 3.7],
    }, 2.85, 2.2)],
    [-7430.49, { ...low(0x7f848f, 1.1, 1.2), plants: [] }],
    [-7429.46, box({
      wall: 0x7f848f, trim: 0xe4e6e8, door: 0x7f848f, garage: false, blank: 1, storey: 3.3, drop: 1.2, bare: true,
      slabs: [[-0.1, 2, 0, 0.16, 0.6, 0xe0e2e4, 2.2], [0.5, 1.4, 3.3, 2.05, 0.03, 0x3c3638], [0, 1.9, 4.8, 1.5, 1, 0x9a5148]],
      hedges: [[0, 1.8, 1.5, 3.5]], plants: [],
    }, 1, 1)],
    [-7429.7, { ...low(0x7f848f, 1.7, 1.2), plants: [] }],
    [-7428.16, box({
      wall: 0x7f848f, trim: 0xe4e6e8, sash: 0xe8eaec, glass: 0xa4a8aa, door: 0x7f848f, garage: false, storey: 3.3, drop: 1.2, bare: true,
      mid: [3.2, 3.2],
      slabs: [[2.05, 4.45, 0.3, 0.14, 0.6, 0xe4e6e8, 0.6], [2.05, 2.25, 0.42, 0.12, 0.6, 0xe4e6e8, 0.04],
        [2.32, 2.52, 0.42, 0.12, 0.6, 0xe4e6e8, 0.04], [2.6, 2.8, 0.42, 0.12, 0.6, 0xe4e6e8, 0.04],
        [2.87, 3.07, 0.42, 0.12, 0.6, 0xe4e6e8, 0.04], [3.15, 3.35, 0.42, 0.12, 0.6, 0xe4e6e8, 0.04],
        [3.42, 3.62, 0.42, 0.12, 0.6, 0xe4e6e8, 0.04], [3.7, 3.9, 0.42, 0.12, 0.6, 0xe4e6e8, 0.04],
        [3.97, 4.17, 0.42, 0.12, 0.6, 0xe4e6e8, 0.04], [4.25, 4.45, 0.42, 0.12, 0.6, 0xe4e6e8, 0.04],
        [0, 0.28, 4.8, 1.5, 1.2, 0x9a5148, 1.2], [0.28, 0.55, 4.8, 1.31, 1.2, 0x9a5148, 1.2], [0.55, 0.83, 4.8, 1.12, 1.2, 0x9a5148, 1.2],
        [0.83, 1.1, 4.8, 0.94, 1.2, 0x9a5148, 1.2], [1.1, 1.38, 4.8, 0.75, 1.2, 0x9a5148, 1.2],
        [1.38, 1.65, 4.8, 0.56, 1.2, 0x9a5148, 1.2], [1.65, 1.93, 4.8, 0.38, 1.2, 0x9a5148, 1.2],
        [1.93, 2.2, 4.8, 0.19, 1.2, 0x9a5148, 1.2]],
      struts: [[0, 2.45, 2.2, 3.85, 1.15, 0x2e2e32, 0.05]], plants: [2.7, 3.6],
    }, 2, 2.05)],
    [-7428.56, box({
      wall: 0x7f848f, trim: 0xe4e6e8, sash: 0xe8eaec, glass: 0xa4a8aa, door: 0x7f848f, garage: false, storey: 3.3, drop: 1.2, bare: true,
      mid: [1, 1], more: [[5.5, 1.45, 1.25, 0.95], [8.85, 1.45, 1.1, 0.95]],
      slabs: [[-0.1, 2.1, 0.3, 0.14, 0.6, 0xe4e6e8, 0.6], [-0.1, 0.1, 0.42, 0.12, 0.6, 0xe4e6e8, 0.04],
        [0.19, 0.39, 0.42, 0.12, 0.6, 0xe4e6e8, 0.04], [0.47, 0.67, 0.42, 0.12, 0.6, 0xe4e6e8, 0.04],
        [0.76, 0.96, 0.42, 0.12, 0.6, 0xe4e6e8, 0.04], [1.04, 1.24, 0.42, 0.12, 0.6, 0xe4e6e8, 0.04],
        [1.33, 1.53, 0.42, 0.12, 0.6, 0xe4e6e8, 0.04], [1.61, 1.81, 0.42, 0.12, 0.6, 0xe4e6e8, 0.04],
        [1.9, 2.1, 0.42, 0.12, 0.6, 0xe4e6e8, 0.04], [3.6, 4.4, 0.4, 0.03, 0.02, 0x62666f], [3.6, 4.4, 0.8, 0.03, 0.02, 0x62666f],
        [3.6, 4.4, 1.2, 0.03, 0.02, 0x62666f], [3.6, 4.4, 1.6, 0.03, 0.02, 0x62666f], [3.6, 4.4, 2, 0.03, 0.02, 0x62666f],
        [3.6, 4.4, 2.4, 0.03, 0.02, 0x62666f], [3.6, 4.4, 2.8, 0.03, 0.02, 0x62666f], [3.6, 4.4, 3.2, 0.03, 0.02, 0x62666f],
        [3.6, 4.4, 3.6, 0.03, 0.02, 0x62666f], [3.6, 4.4, 4, 0.03, 0.02, 0x62666f], [3.6, 4.4, 4.4, 0.03, 0.02, 0x62666f],
        [4.38, 4.42, 4.9, 4.9, 0.02, 0x62666f]], plants: [],
    }, 1.8, 2.05)],
    [-7418.94, { ...low(0x7f848f, 1.6, 1.2), plants: [] }],
    [-7418.8, box({
      wall: 0x7f848f, trim: 0xe4e6e8, sash: 0xe8eaec, glass: 0xa4a8aa, door: 0x6d6a6f, frame: 0xe4e6e8, double: true, garage: 4.1,
      grid: [1, 5, 0, 0x625f64], at: 2.15, blank: 1, storey: 3.1, bare: true, fascia: 0xe0e2e4, tile: 0x4c4f56,
      more: [[4, 1.75, 1.1, 1.2]], fill: [[-1.6, 0, 0.3, 0]],
      mansards: [[-9.9, 0.3, 1.2, 3.3, 4.5, 2.55, 9.9], [-6, 5.4, 0, 2.1, 2.8, 0.45, 9.9]],
      slabs: [[-1.6, 5, 1.95, 0.07, 0.04, 0x62666f], [0.14, 0.26, 3.25, 0.08, 0.06, 0xe4e6e8], [0.35, 0.47, 3.25, 0.08, 0.06, 0xe4e6e8],
        [0.55, 0.67, 3.25, 0.08, 0.06, 0xe4e6e8], [0.76, 0.88, 3.25, 0.08, 0.06, 0xe4e6e8], [0.96, 1.08, 3.25, 0.08, 0.06, 0xe4e6e8],
        [1.17, 1.29, 3.25, 0.08, 0.06, 0xe4e6e8], [1.37, 1.49, 3.25, 0.08, 0.06, 0xe4e6e8], [1.58, 1.7, 3.25, 0.08, 0.06, 0xe4e6e8],
        [1.78, 1.9, 3.25, 0.08, 0.06, 0xe4e6e8], [1.99, 2.11, 3.25, 0.08, 0.06, 0xe4e6e8], [2.19, 2.31, 3.25, 0.08, 0.06, 0xe4e6e8],
        [2.4, 2.52, 3.25, 0.08, 0.06, 0xe4e6e8], [2.6, 2.72, 3.25, 0.08, 0.06, 0xe4e6e8], [2.81, 2.93, 3.25, 0.08, 0.06, 0xe4e6e8],
        [3.01, 3.13, 3.25, 0.08, 0.06, 0xe4e6e8], [3.22, 3.34, 3.25, 0.08, 0.06, 0xe4e6e8], [3.42, 3.54, 3.25, 0.08, 0.06, 0xe4e6e8],
        [3.63, 3.75, 3.25, 0.08, 0.06, 0xe4e6e8], [3.83, 3.95, 3.25, 0.08, 0.06, 0xe4e6e8], [4.04, 4.16, 3.25, 0.08, 0.06, 0xe4e6e8]],
        stacks: [[0.2, 0.7, -4.3, 2, 2.5]],
      fences: [[5.1, 9.9, 0x70747c, 0, 1.9]], hedges: [[10, 14, 0.3, 1.4]], plants: [],
    }, 1, 1)],
    [-7413.82,
      box({ wall: 0x7f848f, trim: 0xe4e6e8, sash: 0xe8eaec, door: 0x7f848f, garage: false, blank: 1, bare: true,
        more: [[1.9, 1.75, 1.8, 1.25], [7.2, 1.75, 1.5, 1.25]], plants: [] }, 1, 1)],
    [-7420.32, low(0x7f848f, 9.9, 1.2)],
    [-7412.76, side(0x7f848f)],
  ],
  // 1045 Sloat Boulevard, from 4004886279604721 and, of March 2020,
  // 147344030703555: rooms over a double garage, and a cottage with a porch
  // beside them, its eave 1.4 m lower. The palm of 2016 was gone by 2020.
  '0036270': [
    [-7394.71, box({
      wall: 0xccb07e, trim: 0xe4e6e6, sash: 0xe6e8ea, glass: 0xa8aeb2, door: 0xdfe3e7, frame: 0xe4e6e6, lights: 0x4a525c, double: true,
      garage: 4.3, at: 2.95, storey: 3, bare: true, jut: [0.2, 4.7], mid: [1.15, 1.15], courses: [0.33, 0xad9366], fascia: 0xe0e2e2,
      tile: 0x5a5e66,
      mansards: [[-0.45, 6.05, 0, 1.25, 2.7, 0.75, 9.3]], fill: [[5.45, 5.6, 8.8, 0]],
      slabs: [[0.38, 0.52, 3.18, 0.14, 0.4, 0xe4e0d0], [1.05, 1.19, 3.18, 0.14, 0.4, 0xe4e0d0], [1.71, 1.85, 3.18, 0.14, 0.4, 0xe4e0d0],
        [2.38, 2.52, 3.18, 0.14, 0.4, 0xe4e0d0], [3.05, 3.19, 3.18, 0.14, 0.4, 0xe4e0d0], [3.71, 3.85, 3.18, 0.14, 0.4, 0xe4e0d0],
        [4.38, 4.52, 3.18, 0.14, 0.4, 0xe4e0d0], [0.2, 4.7, 2.08, 0.05, 0.37, 0xe0d2b0]], plants: [0.3],
    }, 1.75, 1.5)],
    [-7400.2, { ...low(0xccb07e, 1.4, 1.4), plants: [] }],
    [-7401.26, box({
      wall: 0xccb07e, trim: 0xe4e6e6, sash: 0xe6e8ea, glass: 0xa8aeb2, door: 0xccb07e, garage: false, storey: 0.35, drop: 1.4, bare: true,
      mid: [5.6, 5.6], shutters: 0x363e50, leaf: 0.5, more: [[9.55, 2.45, 1.15, 1.95]], fascia: 0xe0e2e2, tile: 0x5a5e66,
      mansards: [[-0.3, 11.5, 0, 1.9, 4.1, 0.5, 9.3]], stacks: [[7.7, 1.4, 0.4, -3.9, 1.95, 1.1]],
      porches: [{ open: [0.1, 3.3, 1.5, 0], wall: 0xc8b8a0, floor: 0x8a4a44, posts: [[0.2, 0.2], [1.72, 0.2], [3.1, 0.2]],
        rails: [[1.8, 3, 1.2, 0.85]] }],
      slabs: [[0.1, 3.3, 4.2, 1.35, 0, 0x8a4a44, 1.5], [1.85, 2.75, 2.85, 2.05, -1.44, 0x2e3a54, 0.05],
        [1.5, 1.72, 2.85, 2.05, -1.44, 0x6a7680, 0.05], [0.35, 1.6, 4.2, 1.2, 0.28, 0x8a4a44], [0.35, 1.6, 4.2, 1, 0.56, 0x8a4a44],
        [0.35, 1.6, 4.2, 0.8, 0.84, 0x8a4a44], [0.35, 1.6, 4.2, 0.6, 1.12, 0x8a4a44], [0.35, 1.6, 4.2, 0.4, 1.4, 0x8a4a44],
        [0.35, 1.6, 4.2, 0.2, 1.68, 0x8a4a44], [8.43, 8.93, 2.45, 1.95, 0.04, 0x363e50], [10.17, 10.67, 2.45, 1.95, 0.04, 0x363e50]],
      hedges: [[2, 11.2, 2, 1.1]], plants: [],
    }, 1.3, 1.95)],
    [-7412.25, { ...low(0xccb07e, 9.1, 1.4), hedges: [[0, 8.9, 2.5, 2.2]], plants: [] }],
    [-7413.78, low(0xccb07e, -12.7, 1.4)],
    [-7394.94,
      box({ wall: 0xccb07e, trim: 0xe4e6e6, sash: 0xe6e8ea, glass: 0xa8aeb2, door: 0xccb07e, garage: false, bare: true, mid: [2.45, 2.45],
        courses: [0.33, 0xad9366], plants: [] }, 1.3, 1.5)],
    [-7394.19,
      box({ wall: 0xccb07e, trim: 0xe4e6e6, sash: 0xe6e8ea, door: 0xccb07e, garage: false, bare: true, mid: [3, 3], plants: [] }, 1.2,
        1.3)],
  ],
  // 1001 Sloat Boulevard, from 345334470286090 and 147344030703555 of March 2020.
  // Tall hedges hide most of the long wing toward 26th Avenue.
  '0011721': [
    [-7358.49, box({
      wall: 0xbaa68a, trim: 0xd8ccb8, door: 0xbaa68a, garage: false, blank: 1, bare: true, stacks: [[3.4, 1.9, 0.35, -2.4, 0.6]],
      hedges: [[0.3, 6.6, 1.3, 2.9], [7.4, 12.4, 1.3, 2.4], [12.6, 14, 0.8, 3.6]], plants: [],
    }, 1, 1)],
    [-7372.95, box({
      wall: 0xbaa68a, trim: 0xd8ccb8, sash: 0xe2dfd8, glass: 0x8c969a, door: 0xbaa68a, garage: false, storey: 3.15, bare: true,
      fascia: 0x6f6459, tile: 0x686a66, mid: [5.45, 5.45], more: [[8.05, 1.55, 2.6, 1.05], [0.6, 2.3, 0.95, 1.5], [5.2, 4.3, 1.7, 0.75]],
      mansards: [[-15.4, 10.9, 0, 1.6, 4.5, 0.9, 14.6]],
      slabs: [[1.85, 3.35, 3.12, 2.55, 0.02, 0x4a4440], [1.88, 1.92, 3.1, 0.9, 0.12, 0xe6e4de, 0.05],
        [2.03, 2.08, 3.1, 0.9, 0.12, 0xe6e4de, 0.05], [2.19, 2.24, 3.1, 0.9, 0.12, 0xe6e4de, 0.05],
        [2.34, 2.39, 3.1, 0.9, 0.12, 0xe6e4de, 0.05], [2.5, 2.55, 3.1, 0.9, 0.12, 0xe6e4de, 0.05],
        [2.65, 2.7, 3.1, 0.9, 0.12, 0xe6e4de, 0.05], [2.81, 2.86, 3.1, 0.9, 0.12, 0xe6e4de, 0.05],
        [2.96, 3.01, 3.1, 0.9, 0.12, 0xe6e4de, 0.05], [3.12, 3.17, 3.1, 0.9, 0.12, 0xe6e4de, 0.05],
        [3.27, 3.32, 3.1, 0.9, 0.12, 0xe6e4de, 0.05], [1.8, 3.4, 2.2, 0.07, 0.14, 0xe6e4de, 0.08],
        [1.8, 3.4, 3.15, 0.08, 0.14, 0xe6e4de, 0.14]],
      hedges: [[-0.5, 3.6, 1.3, 1.5]], plants: [7.5, 9.2],
    }, 2.3, 1.05)],
    [-7382.91,
      box({ wall: 0xbaa68a, trim: 0xd8ccb8, sash: 0xe2dfd8, glass: 0x8c969a, door: 0xbaa68a, garage: false, bare: true, mid: [5, 5],
        more: [[8.3, 1.65, 0.8, 1.1]] }, 1.6, 1.1)],
    [-7358.41, { ...side(0xbaa68a), bare: true, hedges: [[0.5, 7.6, 1.3, 2.9]], plants: [] }],
    [-7359.48, { ...side(0xbaa68a), bare: true }],
    [-7358.97, side(0xbaa68a)],
    [-7381.69, side(0xbaa68a)],
  ],
  // 2999 26th Avenue at the corner of Ocean Avenue, from 1296899528343364 and
  // 1596580031235804 of 2024. A raised front room under a tiled roof, and the
  // stair along its avenue side to an arched landing.
  '0020978': [
    [-7398.8, box({
      wall: 0xc46a4c, trim: 0xe8e4dc, sash: 0xe8e4dc, glass: 0x8a8e92, door: 0xc46a4c, garage: false, blank: 1, storey: 3.75, bare: true,
      fascia: 0xb25c40, tile: 0x985f50, jut: [6.4, 11],
      more: [[7.3, 2.9, 0.9, 1.5], [8.7, 2.9, 1.15, 1.5], [10.25, 2.9, 1.1, 1.5], [4.15, 2.35, 0.9, 1.3], [5.6, 2.35, 0.85, 1.3],
        [4.15, 5.5, 0.9, 1.35]], mansards: [[6.2, 11.2, 0.75, 0.6, 0.6, 0.9, 0.3], [0, 2.3, 0.75, 0.6, 0.6, 0.6, 0.3]],
      slabs: [[8.14, 9.3, 6.1, 2.4, 0.03, 0xe8e4dc], [8.24, 9.2, 6.1, 2.3, 0.05, 0x85878c], [2.5, 3.1, 0, 0.32, 0.06, 0xc46a4c, 0.5],
        [6, 6.5, 0, 0.32, 0.06, 0xc46a4c, 0.5], [2.7, 2.9, -0.32, 0.34, -0.08, 0xe8e4dc, 0.2],
        [6.15, 6.35, -0.32, 0.34, -0.08, 0xe8e4dc, 0.2], [3.83, 3.87, 5.45, 1.25, 0.1, 0x3a3836, 0.03],
        [3.96, 3.99, 5.45, 1.25, 0.1, 0x3a3836, 0.03], [4.08, 4.1, 5.45, 1.25, 0.1, 0x3a3836, 0.03],
        [4.2, 4.22, 5.45, 1.25, 0.1, 0x3a3836, 0.03], [4.32, 4.34, 5.45, 1.25, 0.1, 0x3a3836, 0.03],
        [4.44, 4.46, 5.45, 1.25, 0.1, 0x3a3836, 0.03]], plants: [],
    }, 1, 1)],
    [-7387.88, box({
      wall: 0xc46a4c, trim: 0xe8e4dc, sash: 0xe8e4dc, glass: 0x8a8e92, door: 0xc46a4c, garage: false, blank: 1, storey: 3.75, bare: true,
      cut: [1.85, 1.25], more: [[1.7, 2.95, 0.95, 1.5], [1.5, 5.5, 0.95, 1.35]], rounds: [[3.95, 3.75, 1.35, 2.3, 0.67, 0x4c2a22]],
      slabs: [[0.2, 0.7, 0, 0.32, 0.06, 0xc46a4c, 0.5], [2.55, 3, 0, 0.32, 0.06, 0xc46a4c, 0.5],
        [0.35, 0.55, -0.32, 0.34, -0.08, 0xe8e4dc, 0.2], [2.68, 2.88, -0.32, 0.34, -0.08, 0xe8e4dc, 0.2],
        [2.85, 3.16, 1.25, 1.15, 0.01, 0xc46a4c, 0.4], [3.16, 3.47, 1.25, 0.94, 0.01, 0xc46a4c, 0.4],
        [3.47, 3.78, 1.25, 0.73, 0.01, 0xc46a4c, 0.4], [3.78, 4.08, 1.25, 0.52, 0.01, 0xc46a4c, 0.4],
        [4.08, 4.39, 1.25, 0.31, 0.01, 0xc46a4c, 0.4], [4.39, 4.7, 1.25, 0.1, 0.01, 0xc46a4c, 0.4],
        [3.28, 3.36, 3.72, 0.9, 0.1, 0xe8e4dc, 0.08], [3.46, 3.54, 3.72, 0.9, 0.1, 0xe8e4dc, 0.08],
        [3.64, 3.72, 3.72, 0.9, 0.1, 0xe8e4dc, 0.08], [3.82, 3.9, 3.72, 0.9, 0.1, 0xe8e4dc, 0.08],
        [4, 4.08, 3.72, 0.9, 0.1, 0xe8e4dc, 0.08], [4.18, 4.26, 3.72, 0.9, 0.1, 0xe8e4dc, 0.08],
        [4.36, 4.44, 3.72, 0.9, 0.1, 0xe8e4dc, 0.08], [4.54, 4.62, 3.72, 0.9, 0.1, 0xe8e4dc, 0.08],
        [3.25, 4.65, 2.85, 0.1, 0.12, 0xe8e4dc, 0.12],
        [2.7, 3.27, 2.2, 0.17, 0.14, 0xe8e4dc], [4.63, 4.95, 2.2, 0.17, 0.14, 0xe8e4dc], [1.19, 1.21, 5.45, 1.25, 0.1, 0x3a3836, 0.03],
        [1.31, 1.33, 5.45, 1.25, 0.1, 0x3a3836, 0.03], [1.43, 1.45, 5.45, 1.25, 0.1, 0x3a3836, 0.03],
        [1.55, 1.57, 5.45, 1.25, 0.1, 0x3a3836, 0.03], [1.67, 1.7, 5.45, 1.25, 0.1, 0x3a3836, 0.03],
        [1.79, 1.81, 5.45, 1.25, 0.1, 0x3a3836, 0.03]], plants: [],
    }, 1, 1)],
    [-7383.03, box({
      wall: 0xc46a4c, trim: 0xe8e4dc, door: 0xc46a4c, garage: false, blank: 1, storey: 2.5, drop: 1.25, bare: true, end: 0xc46a4c,
      rake: 0x985f50, tile: 0x985f50, saddle: [-1.2, 5.75, 5.9, 1.5, 0, true], rounds: [[2.95, 2.35, 1.65, 1.8, 0.8, 0x59626a, 0xc4c09a]],
      slabs: [[0.34, 0.46, 0.26, 0.16, 0.3, 0xece8e0], [1.03, 1.15, 0.26, 0.16, 0.3, 0xece8e0], [1.71, 1.83, 0.26, 0.16, 0.3, 0xece8e0],
        [2.4, 2.52, 0.26, 0.16, 0.3, 0xece8e0], [3.08, 3.2, 0.26, 0.16, 0.3, 0xece8e0], [3.77, 3.89, 0.26, 0.16, 0.3, 0xece8e0],
        [4.45, 4.57, 0.26, 0.16, 0.3, 0xece8e0], [5.14, 5.26, 0.26, 0.16, 0.3, 0xece8e0], [0.1, 0.36, 4.95, 2.45, 1.2, 0xa85a42, 1.2],
        [0.36, 0.61, 4.95, 2.28, 1.2, 0xa85a42, 1.2], [0.61, 0.87, 4.95, 2.1, 1.2, 0xa85a42, 1.2],
        [0.87, 1.13, 4.95, 1.93, 1.2, 0xa85a42, 1.2], [1.13, 1.39, 4.95, 1.75, 1.2, 0xa85a42, 1.2],
        [1.39, 1.64, 4.95, 1.58, 1.2, 0xa85a42, 1.2], [1.64, 1.9, 4.95, 1.4, 1.2, 0xa85a42, 1.2],
        [1.9, 2.16, 4.95, 1.23, 1.2, 0xa85a42, 1.2], [2.16, 2.41, 4.95, 1.05, 1.2, 0xa85a42, 1.2],
        [2.41, 2.67, 4.95, 0.88, 1.2, 0xa85a42, 1.2], [2.67, 2.93, 4.95, 0.7, 1.2, 0xa85a42, 1.2],
        [2.93, 3.19, 4.95, 0.52, 1.2, 0xa85a42, 1.2], [3.19, 3.44, 4.95, 0.35, 1.2, 0xa85a42, 1.2],
        [3.44, 3.7, 4.95, 0.18, 1.2, 0xa85a42, 1.2], [3.9, 10, 4.95, 1.2, 1.8, 0xb25840, 0.2]],
        struts: [[0.1, 1.6, 3.7, 4, 1.15, 0xc8a07c, 0.05]], plants: [],
    }, 1, 1)],
    [-7377.54, box({
      wall: 0xc46a4c, trim: 0xe8e4dc, door: 0xc46a4c, garage: false, blank: 1, storey: 2.5, drop: 1.25, bare: true,
      rounds: [[2.85, 2.35, 2.2, 2.35, 1.05, 0x4e5c58, 0xb4b47c]], discs: [[2.85, 0.72, 0.28, 0.2, 0.05, 0xe8e4dc]],
      slabs: [[0.1, 1.1, 1.3, 0.16, 0.16, 0xe2d8b0], [4.6, 5.6, 1.3, 0.16, 0.16, 0xe2d8b0], [0.56, 0.84, 2.5, 1.3, 0.14, 0xd8c88c],
        [4.86, 5.14, 2.5, 1.3, 0.14, 0xd8c88c], [-1.8, 13, 4.95, 1.2, 4.5, 0xb25840, 0.2]], plants: [1.5, 4.2],
    }, 1, 1)],
    [-7377.02, low(0xc46a4c, 6.5, 1.25)],
    [-7397.76,
      box({ wall: 0xc46a4c, trim: 0xe8e4dc, sash: 0xe8e4dc, glass: 0x8a8e92, door: 0xc46a4c, garage: false, blank: 1,
        more: [[10.3, 2.35, 0.9, 1.3]] }, 1, 1)],
    [-7383.29, side(0xc46a4c)],
    [-7382.73, side(0xc46a4c)],
  ],
  // 2991 and 2983 26th Avenue, seen aslant from the corner in 1596580031235804
  // of 2024. Shrubs and parked cars hide the foot of both fronts.
  '0032820': [
    [-7376.85, box({
      wall: 0xdcc8c4, trim: 0xe8dfd8, door: 0xdcc8c4, garage: false, blank: 1, drop: 0.85, bare: true, end: 0xdcc8c4, rake: 0xa05c50,
      tile: 0xa05c50, peak: [3.65, 7.2, 1.5], rounds: [[3.6, 2.75, 2.9, 2.1, 1.15, 0x5c6266, 0xe8dfd8]],
      slabs: [[0.14, 0.26, 0.2, 0.16, 0.3, 0xe8dfd8], [0.99, 1.11, 0.2, 0.16, 0.3, 0xe8dfd8], [1.84, 1.96, 0.2, 0.16, 0.3, 0xe8dfd8],
        [2.69, 2.81, 0.2, 0.16, 0.3, 0xe8dfd8], [3.54, 3.66, 0.2, 0.16, 0.3, 0xe8dfd8], [4.39, 4.51, 0.2, 0.16, 0.3, 0xe8dfd8],
        [5.24, 5.36, 0.2, 0.16, 0.3, 0xe8dfd8], [6.09, 6.21, 0.2, 0.16, 0.3, 0xe8dfd8], [6.94, 7.06, 0.2, 0.16, 0.3, 0xe8dfd8]],
      hedges: [[0, 3.2, 2, 2.5]], plants: [5, 6.6],
    }, 1, 1)],
    [-7378.04, box({
      wall: 0xdcc8c4, trim: 0xe8dfd8, door: 0xdcc8c4, garage: false, blank: 1, drop: 0.85, bare: true, end: 0xdcc8c4, tile: 0xa05c50,
      fascia: 0xe8dfd8, mansards: [[-0.2, 5.2, 0, 1, 1.4, 0.5, 9]], brows: [3.1],
      slabs: [[0.4, 2.4, 3.6, 2.4, 0.02, 0x4a3e3c], [0.2, 2.6, 1.15, 0.16, 0.6, 0xa05c50, 0.6]],
      hedges: [[0.3, 1.9, 2.6, 2.9], [2.9, 4.5, 2.6, 2.7]], plants: [],
    }, 1, 1)],
    [-7394.31, { ...side(0xdcc0c0), bare: true, stacks: [[13.2, 1, 0.15, -0.5, 1.5]] }],
    [-7377.48, side(0xdcc8c4)],
  ],
  '0034568': [
    [-7375.41, box({
      wall: 0xe6e0d9, trim: 0xece8e2, door: 0xe6e0d9, garage: false, blank: 1, drop: 0.8, bare: true, tile: 0xb4664f, fascia: 0xece8e2,
      mansards: [[-0.45, 7.1, 0, 1.15, 2.2, 0.45, 9]], rounds: [[3.9, 3, 1.7, 2.2, 0.85, 0x4a3638, 0xece8e2]],
      slabs: [[-0.06, 0.06, 0.2, 0.16, 0.3, 0xece8e2], [0.78, 0.9, 0.2, 0.16, 0.3, 0xece8e2], [1.61, 1.74, 0.2, 0.16, 0.3, 0xece8e2],
        [2.45, 2.57, 0.2, 0.16, 0.3, 0xece8e2], [3.29, 3.41, 0.2, 0.16, 0.3, 0xece8e2], [4.13, 4.25, 0.2, 0.16, 0.3, 0xece8e2],
        [4.97, 5.08, 0.2, 0.16, 0.3, 0xece8e2], [5.8, 5.92, 0.2, 0.16, 0.3, 0xece8e2], [6.64, 6.76, 0.2, 0.16, 0.3, 0xece8e2],
        [2.9, 4.9, 3.5, 0.12, 0.2, 0xd8cfc4]],
      plants: [2.6, 3.8, 5],
    }, 1, 1)],
    [-7376.66,
      box({ wall: 0xe6e0d9, trim: 0xece8e2, door: 0xe6e0d9, garage: false, blank: 1, drop: 0.8, bare: true, tile: 0xb4664f,
        fascia: 0xece8e2, mansards: [[-0.2, 5.6, 0, 1, 1.5, 0.45, 8]] }, 1, 1)],
    [-7392.21, box({
      wall: 0xe6e0d9, trim: 0xece8e2, sash: 0x4a3638, glass: 0x3c3234, door: 0xe6e0d9, garage: false, blank: 1, bare: true, cut: [8, 0.8],
      more: [[16, 3.4, 0.9, 1.8], [16, 5.9, 1, 1.1]], stacks: [[13.6, 1, 0.12, -0.5, 1.5]],
    }, 1, 1)],
    [-7376.08, side(0xe6e0d9)],
  ],
  // Block 060750331002004, between Inverness Drive and 26th Avenue. Inverness
  // Drive, east side, north to south, from the side cameras of November 11,
  // 2016: eleven houses, 110 to 182, with the number 124 legible on its wall.
  '0087934': [
    [-7434.61, {
      wall: 0xbfc6d1, trim: 0xdfe3ea, sash: 0xe6e8ec, door: 0xc4cad4, frame: 0x8088a0, lights: 0x30343c, fascia: 0x7c849a, tile: 0x666a72,
      bare: true, single: -1, at: 2.15, garage: 2.45, grid: [3, 5, 1], windows: [[2.3, 2.05], [1.15, 1.85]], mid: [2, 5.6],
      jut: [3.8, 7.85],
      balcony: [2.05, 2.6, 0x8a90a0], mansards: [[-0.35, 4.1, 0, 1.35, 1.3, 0.4, 7], [3.7, 8.2, -0.2, 1.5, 1.3, 0.75, 7]],
      slabs: [[4.88, 6.31, 2.47, 2.09, 0.365, 0x8088a0], [4.8, 6.4, 0.42, 0.18, 0.5, 0x8088a0, 0.16],
        [3.8, 4.45, 0.55, 0.03, 0.36, 0x98a0b0], [3.8, 4.45, 1.1, 0.03, 0.36, 0x98a0b0], [3.8, 4.45, 1.65, 0.03, 0.36, 0x98a0b0],
        [3.8, 4.45, 2.2, 0.03, 0.36, 0x98a0b0], [3.8, 4.45, 2.75, 0.03, 0.36, 0x98a0b0], [7.15, 7.85, 0.55, 0.03, 0.36, 0x98a0b0],
        [7.15, 7.85, 1.1, 0.03, 0.36, 0x98a0b0], [7.15, 7.85, 1.65, 0.03, 0.36, 0x98a0b0], [7.15, 7.85, 2.2, 0.03, 0.36, 0x98a0b0],
        [7.15, 7.85, 2.75, 0.03, 0.36, 0x98a0b0], [7.15, 7.9, 3.5, 0.03, 0.02, 0x98a0b0], [7.15, 7.9, 4, 0.03, 0.02, 0x98a0b0],
        [7.15, 7.9, 4.5, 0.03, 0.02, 0x98a0b0], [7.15, 7.9, 5, 0.03, 0.02, 0x98a0b0], [7.15, 7.9, 5.5, 0.03, 0.02, 0x98a0b0],
        [3.5, 5.3, 5.9, 0.4, 0.5, 0x9c6256], [6.9, 7.9, 5.9, 0.4, 0.5, 0x9c6256], [7.94, 7.96, 5.8, 2.3, 0, 0x9a9ca4, 0.03],
        [8.07, 8.1, 5.8, 2.3, 0, 0x9a9ca4, 0.03], [8.2, 8.23, 5.8, 2.3, 0, 0x9a9ca4, 0.03], [8.33, 8.37, 5.8, 2.3, 0, 0x9a9ca4, 0.03],
        [8.47, 8.5, 5.8, 2.3, 0, 0x9a9ca4, 0.03], [8.6, 8.63, 5.8, 2.3, 0, 0x9a9ca4, 0.03], [8.73, 8.77, 5.8, 2.3, 0, 0x9a9ca4, 0.03],
        [7.95, 8.75, 3.55, 0.05, 0.01, 0x9a9ca4, 0.04]],
      joints: [[0, 0.65, 0.55, 0x98a0b0]],
      porches: [{ open: [5.4, 6.75, 0.9, 0.35], gate: [5.4, 6.75, 0x5a5a60], door: [6.08, 0x4a4240] }], plants: [0.3, 4.1, 7.3],
    }],
    [-7418.89, side(0xbfc6d1)],
    [-7436.22, side(0xbfc6d1)],
  ],
  '0092836': [
    [-7435.53, {
      wall: 0xd6d3bc, trim: 0xd6d3bc, sash: 0xe4e6ea, glass: 0x9aa0a6, door: 0xd2cfba, frame: 0x62444a, lights: 0x35282c, fascia: 0xd6d3bc,
      tile: 0xa0a3a6, bare: true, single: -1, at: 3.05, garage: 2.35, grid: [2, 5], windows: [[2.2, 2], [1.4, 1.65]], mid: [2.65, 5.95],
      shutters: 0x62444a, plain: -1, leaf: 0.7, jut: [3.85, 6.9], drum: [6.9, 0.9, 0.35, true],
      mansards: [[-0.35, 4.2, 0, 1.2, 1.3, 0.4, 7]],
      slabs: [[-0.4, 3.75, 0.08, 0.16, 0.48, 0x744c52, 0.1], [3.85, 6.9, 0, 1, 0.36, 0xd6d3bc, 1.4],
        [6.9, 7.55, 0, 1, 0.22, 0xd6d3bc, 1.2], [3.65, 3.85, 2.96, 3.96, 0.2, 0xd6d3bc], [3.8, 6.95, -1, 0.08, 0.42, 0xe8e8e2, 1.5],
        [6.95, 7.65, -1, 0.08, 0.28, 0xe8e8e2, 1.3], [3.85, 6.9, -0.72, 0.03, 0.37, 0xb8b49c], [3.85, 6.9, -0.54, 0.03, 0.37, 0xb8b49c],
        [3.85, 6.9, -0.36, 0.03, 0.37, 0xb8b49c],
        [1.41, 3.89, 2.62, 2.24, 0.015, 0x62444a], [1.35, 3.65, 0.3, 0.12, 0.45, 0xcdc9b0], [5, 6.9, 0.3, 0.1, 0.62, 0xcdc9b0, 0.3],
        [1, 3.9, 3.25, 0.85, 0.85, 0xd6d3bc], [0.75, 1, 3.22, 0.79, 0.6, 0xd6d3bc], [0.85, 4.2, 1.92, 0.07, 0.86, 0x62444a, 0.07],
        [0.85, 4.2, 2.17, 0.07, 0.86, 0x62444a, 0.07],
        [1.02, 1.08, 2.4, 0.5, 0.84, 0x62444a, 0.06], [1.9, 1.97, 2.4, 0.5, 0.84, 0x62444a, 0.06],
        [2.78, 2.85, 2.4, 0.5, 0.84, 0x62444a, 0.06], [3.67, 3.74, 2.4, 0.5, 0.84, 0x62444a, 0.06], [0.25, 0.5, 0.75, 0.4, 0.15, 0xe0ddcc]],
      porches: [{ open: [5.15, 6.85, 0.9, 0.35], gate: [5.15, 6.85, 0x8c8e94], door: [6, 0x4a4240] }], plants: [1.2, 4.9, 7.2],
    }],
    [-7419.71, side(0xd6d3bc)],
    [-7436.96, side(0xd6d3bc)],
  ],
  '0057603': [
    [-7437.19, {
      wall: 0x8a8e94, trim: 0xe4e6e8, sash: 0xe6e8ea, door: 0xe2e2e0, frame: 0xe4e6e8, lights: 0x2a2a2e, fascia: 0xe4e6e8, tile: 0x50525c,
      bare: true, single: -1, at: 1.68, garage: 2.35, grid: [2, 5, 1, 0xcfcfcd], windows: [[2.5, 2.2], [1.5, 1.65]], mid: [1.57, 5.13],
      jut: [3.1, 7.2], fill: [[-0.6, 0, 1.2, 0]],
      balcony: [1.44, 3.4, iron], mansards: [[-0.95, 3.4, 0, 1.35, 1.3, 0.4, 7], [3, 7.55, -0.2, 1.25, 1.3, 0.75, 7]],
      slabs: [[3.1, 4.3, 0.55, 0.03, 0.36, 0x686c72], [3.1, 4.3, 1.1, 0.03, 0.36, 0x686c72], [3.1, 4.3, 1.65, 0.03, 0.36, 0x686c72],
        [3.1, 4.3, 2.2, 0.03, 0.36, 0x686c72], [5.96, 7.2, 0.55, 0.03, 0.36, 0x686c72], [5.96, 7.2, 1.1, 0.03, 0.36, 0x686c72],
        [5.96, 7.2, 1.65, 0.03, 0.36, 0x686c72], [5.96, 7.2, 2.2, 0.03, 0.36, 0x686c72], [3.1, 7.2, 2.72, 0.03, 0.36, 0x686c72],
        [3.05, 7.25, 0.02, 0.22, 0.46, 0xe4e6e8], [-0.6, 3.1, 0.02, 0.2, 0.12, 0xe4e6e8], [4.1, 6.2, 0.38, 0.06, 0.55, 0x74787e, 0.2],
        [3.2, 4.3, 5.8, 0.25, 0.7, 0xc8c8c4], [6.25, 7.2, 5.8, 0.25, 0.7, 0xc8c8c4]],
      joints: [[-0.6, 0.55, 0.55, 0x686c72]],
      porches: [{ open: [4.35, 6.2, 0.9, 0.35], gate: [4.35, 6.2, 0x26262a], door: [5.28, 0x4a4240], arch: 0.35 }],
      plants: [-0.25, 3.6, 6.9],
    }],
    [-7420.58, side(0x8a8e94)],
    [-7438.12, side(0x8a8e94)],
  ],
  '0095902': [
    [-7437.31, {
      wall: 0xdabcb0, trim: 0xe6e8ec, sash: 0xe6e8ec, door: 0xdcdfe2, frame: 0xe6e8ec, lights: 0x2e2a2a, fascia: 0xe6e8ec, tile: 0x64504e,
      drop: 0.5, storey: 2.6, bare: true, single: -1, blank: 1, at: 2.15, garage: 2.4, windows: [[2.4, 2.1], [1.35, 1.7]], mid: [2, 5.7],
      more: [[5.7, 1.95, 1.35, 1.7]], jut: [3.75, 7.65],
      balcony: [2, 2.8, iron], mansards: [[0.1, 4.2, -0.35, 0.95, 1.3, -0.25, 7]],
      slabs: [[0, 3.75, 0, 0.5, 0.01, 0xdabcb0, 0.35], [-0.05, 3.8, -0.5, 0.1, 0.08, 0xe6e8ec, 0.45],
        [3.75, 7.65, 0, 0.85, 0.35, 0xdabcb0, 0.6], [3.7, 4.65, -0.85, 0.1, 0.42, 0xe6e8ec, 0.7],
        [6.75, 7.7, -0.85, 0.1, 0.42, 0xe6e8ec, 0.7], [4.6, 6.8, -0.85, 0.27, 0.35, 0xdabcb0, 0.5],
        [4.95, 6.45, -1.12, 0.12, 0.35, 0xdabcb0, 0.5], [5.3, 6.1, -1.24, 0.12, 0.35, 0xdabcb0, 0.5],
        [0, 3.75, 0.28, 0.12, 0.06, 0xe6e8ec], [3.7, 7.7, 0, 0.12, 0.42, 0xe6e8ec], [3.7, 7.7, 2.7, 0.16, 0.44, 0xe6e8ec],
        [4.6, 6.8, 0.2, 0.08, 1, 0xeaecee, 0.66], [4.61, 4.75, 0.3, 0.1, 1, 0xeaecee, 0.04], [4.8, 4.94, 0.3, 0.1, 1, 0xeaecee, 0.04],
        [4.98, 5.12, 0.3, 0.1, 1, 0xeaecee, 0.04], [5.17, 5.31, 0.3, 0.1, 1, 0xeaecee, 0.04], [5.35, 5.49, 0.3, 0.1, 1, 0xeaecee, 0.04],
        [5.54, 5.68, 0.3, 0.1, 1, 0xeaecee, 0.04], [5.72, 5.86, 0.3, 0.1, 1, 0xeaecee, 0.04], [5.91, 6.05, 0.3, 0.1, 1, 0xeaecee, 0.04],
        [6.09, 6.23, 0.3, 0.1, 1, 0xeaecee, 0.04], [6.28, 6.42, 0.3, 0.1, 1, 0xeaecee, 0.04], [6.46, 6.6, 0.3, 0.1, 1, 0xeaecee, 0.04],
        [6.65, 6.79, 0.3, 0.1, 1, 0xeaecee, 0.04], [3.85, 4.35, 3.1, 0.38, 0.3, 0xdabcb0], [7.05, 7.55, 3.1, 0.38, 0.3, 0xdabcb0],
        [4.79, 4.93, 1.95, 1.72, 0.355, 0xcba99c], [6.47, 6.61, 1.95, 1.72, 0.355, 0xcba99c],
        [3.75, 4.5, 0.55, 0.03, 0.36, 0xb8988c], [3.75, 4.5, 1.15, 0.03, 0.36, 0xb8988c], [3.75, 4.5, 1.75, 0.03, 0.36, 0xb8988c],
        [3.75, 4.5, 2.35, 0.03, 0.36, 0xb8988c], [6.95, 7.65, 0.55, 0.03, 0.36, 0xb8988c], [6.95, 7.65, 1.15, 0.03, 0.36, 0xb8988c],
        [6.95, 7.65, 1.75, 0.03, 0.36, 0xb8988c], [6.95, 7.65, 2.35, 0.03, 0.36, 0xb8988c], [7.7, 8.6, 5.3, 2.1, 0, 0x343234, 0.05]],
      struts: [[4.55, -1.15, 5.7, -1.42, 0.4, 0xe6e8ec, 0.12], [6.85, -1.15, 5.7, -1.42, 0.4, 0xe6e8ec, 0.12],
        [4.6, -0.85, 4.6, -1.15, 0.4, 0xe6e8ec, 0.1], [6.8, -0.85, 6.8, -1.15, 0.4, 0xe6e8ec, 0.1]],
      joints: [[0, 0.65, 0.85, 0xb8988c]],
      porches: [{ open: [5.28, 6.68, 0.9, 0.35], gate: [5.28, 6.68, 0x322a28], door: [5.98, 0x4a4240], arch: 0.6 }], plants: [],
    }],
    [-7421.61, side(0xdabcb0)],
    [-7438.99, side(0xdabcb0)],
  ],
  '0094912': [
    [-7438.24, {
      wall: 0x989a99, trim: 0xe4e6e8, sash: 0xe6e8ea, glass: 0x858a8f, door: 0x98999b, frame: 0xe4e6e8, fascia: 0xe4e6e8, tile: 0x666a70,
      bare: true, single: -1, at: 2.5, garage: 2.8, grid: [4, 5], windows: [[2.75, 2.25], [1.35, 1.65]], mid: [2.35, 6.15],
      jut: [3.9, 7.75], awning: 0xe8eaec, shade: -1, mansards: [[-0.35, 4.2, 0, 1.3, 1.3, 0.4, 7], [3.8, 8.15, -0.2, 1.1, 1.3, 0.75, 7]],
      slabs: [[0.98, 3.72, 2.15, 0.1, 0.09, 0xe6e8ea], [3.85, 7.8, 0.02, 0.24, 0.44, 0xe4e6e8], [0, 3.9, 0.02, 0.22, 0.1, 0xe4e6e8],
        [3.9, 4.6, 0.6, 0.03, 0.36, 0x727473], [3.9, 4.6, 1.2, 0.03, 0.36, 0x727473], [3.9, 4.6, 1.8, 0.03, 0.36, 0x727473],
        [3.9, 4.6, 2.4, 0.03, 0.36, 0x727473], [7.15, 7.75, 0.6, 0.03, 0.36, 0x727473], [7.15, 7.75, 1.2, 0.03, 0.36, 0x727473],
        [7.15, 7.75, 1.8, 0.03, 0.36, 0x727473], [7.15, 7.75, 2.4, 0.03, 0.36, 0x727473],
        [5.25, 6.75, -0.1, 0.32, 0.5, 0xa4a6a8, 0.5], [5.15, 6.85, -0.42, 0.08, 0.56, 0xe4e6e8, 0.6],
        [5.45, 6.55, -0.5, 0.14, 0.46, 0xa4a6a8, 0.4], [5.75, 6.25, -0.64, 0.13, 0.46, 0xa4a6a8, 0.4],
        [-0.05, 0.9, 5.95, 0.3, 0.35, 0x9c6256], [6.9, 7.8, 5.95, 0.35, 0.5, 0x9c6256],
        [7.93, 7.97, 5.9, 2, 0, 0xd8dcde, 0.04], [8.06, 8.1, 5.9, 2, 0, 0xd8dcde, 0.04], [8.2, 8.24, 5.9, 2, 0, 0xd8dcde, 0.04],
        [8.33, 8.37, 5.9, 2, 0, 0xd8dcde, 0.04], [8.46, 8.5, 5.9, 2, 0, 0xd8dcde, 0.04], [8.6, 8.64, 5.9, 2, 0, 0xd8dcde, 0.04],
        [8.73, 8.77, 5.9, 2, 0, 0xd8dcde, 0.04], [7.95, 8.75, 3.9, 0.05, 0.01, 0xd8dcde, 0.05]],
      struts: [[5.2, -0.48, 6, -0.9, 0.52, 0xe4e6e8, 0.1], [6.8, -0.48, 6, -0.9, 0.52, 0xe4e6e8, 0.1]],
      porches: [{ open: [5.35, 6.75, 0.9, 0.35], gate: [5.35, 6.75, 0xc6cace], door: [6.05, 0x4a4240], arch: 0.5 }], plants: [],
    }],
    [-7422.46, side(0x989a99)],
    [-7439.77, side(0x989a99)],
  ],
  '0097644': [
    [-7439.13, {
      wall: 0xaab0b3, trim: 0xe2e6e8, sash: 0xe4e8ea, glass: 0xc2c8cc, door: 0xc8c8bf, frame: 0xa6aaae, fascia: 0x5e4e52, tile: 0x666a72,
      end: 0x564c50, rake: 0x5e4e52, bare: true, single: -1, at: 2.15, garage: 2.7, grid: [3, 5, 0, 0xb4b4aa],
      windows: [[2.6, 2.3], [1.35, 1.65]], mid: [2.2, 5.95], jut: [3.9, 7.85],
      arches: [[5.95, 1.8, 0.4, 0.22]], mansards: [[-0.35, 4.2, 0, 1.2, 1.3, 0.4, 7], [3.8, 8.25, -0.2, 1, 1.3, 0.75, 7]],
      slabs: [[5.05, 6.85, -0.05, 0.3, 0.56, 0x564c50, 0.5], [0.9, 3.5, 1.06, 0.08, 0.1, 0xe4e8ea],
        [0.55, 3.75, 3.02, 0.14, 0.4, 0xe6eaec], [0.76, 0.84, 3.14, 0.12, 0.36, 0xe6eaec], [1.23, 1.31, 3.14, 0.12, 0.36, 0xe6eaec],
        [1.69, 1.77, 3.14, 0.12, 0.36, 0xe6eaec], [2.16, 2.24, 3.14, 0.12, 0.36, 0xe6eaec], [2.63, 2.71, 3.14, 0.12, 0.36, 0xe6eaec],
        [3.09, 3.17, 3.14, 0.12, 0.36, 0xe6eaec], [3.56, 3.64, 3.14, 0.12, 0.36, 0xe6eaec], [0.7, 3.65, 3.42, 0.2, 0.14, 0x8e9296],
        [3.76, 3.88, 5.8, 5.5, 0.12, 0x6a5256, 0.1], [3.68, 3.96, 0.8, 0.32, 0.2, 0x6a5256, 0.2],
        [3.9, 4.65, 2.9, 2.72, 0.355, 0x9a9fa3], [7.1, 7.85, 2.9, 2.72, 0.355, 0x9a9fa3], [3.9, 4.65, 0.55, 0.03, 0.365, 0x7c8286],
        [3.9, 4.65, 1.1, 0.03, 0.365, 0x7c8286], [3.9, 4.65, 1.65, 0.03, 0.365, 0x7c8286], [3.9, 4.65, 2.2, 0.03, 0.365, 0x7c8286],
        [3.9, 4.65, 2.75, 0.03, 0.365, 0x7c8286], [7.1, 7.85, 0.55, 0.03, 0.365, 0x7c8286], [7.1, 7.85, 1.1, 0.03, 0.365, 0x7c8286],
        [7.1, 7.85, 1.65, 0.03, 0.365, 0x7c8286], [7.1, 7.85, 2.2, 0.03, 0.365, 0x7c8286], [7.1, 7.85, 2.75, 0.03, 0.365, 0x7c8286]],
      porches: [{ open: [5.05, 6.9, 1.6, 0.35], wall: 0x8a9093, door: [5.6, 0x4a4240], sills: [[6.45, 6.9, 0.95]] }],
      plants: [0.2, 4.2, 4.8, 7.4],
    }],
    [-7423.42, side(0xaab0b3)],
    [-7440.66, side(0xaab0b3)],
  ],
  '0091643': [
    [-7440.03, {
      wall: 0xd0cfcb, trim: 0xe4e4e1, sash: 0xe6e8ea, glass: 0x8088a0, door: 0xcfcec2, frame: 0xb9b7ab, fascia: 0xe0e0dc, tile: 0x575a62,
      bare: true, single: -1, at: 2.17, garage: 2.4, windows: [[2.55, 2.15], [1.35, 1.55]], mid: [1.98, 5.92], jut: [3.9, 7.85],
      mansards: [[-0.35, 4.2, 0, 1.15, 1.3, 0.4, 7], [3.8, 8.25, -0.2, 0.95, 1.3, 0.75, 7]],
      slabs: [[1.3, 2.66, 2.62, 2.08, 0.1, 0xd6dfe2], [1.96, 2, 2.62, 2.08, 0.11, 0xaab4b8], [0.75, 3.21, 0.9, 0.03, 0.085, 0xe6e8ea],
        [0.75, 3.21, 1.15, 0.03, 0.085, 0xe6e8ea], [0.75, 3.21, 1.4, 0.03, 0.085, 0xe6e8ea], [0.75, 3.21, 1.65, 0.03, 0.085, 0xe6e8ea],
        [0.75, 3.21, 1.9, 0.03, 0.085, 0xe6e8ea], [0.75, 3.21, 2.15, 0.03, 0.085, 0xe6e8ea], [0.75, 3.21, 2.4, 0.03, 0.085, 0xe6e8ea],
        [0.55, 3.45, 0.36, 0.1, 0.45, 0xc4c2ba, 0.45], [0.8, 3.2, 0.36, 0.1, 0.62, 0xc4c2ba, 0.62],
        [0.45, 3.7, 3.15, 0.26, 0.55, 0xd0cfcb], [0.75, 3.4, 3.15, 0.26, 0.82, 0xd0cfcb],
        [0.47, 0.53, 2.92, 0.86, 0.6, 0xb4b8b6, 0.05], [3.62, 3.67, 2.92, 0.86, 0.6, 0xb4b8b6, 0.05],
        [1.08, 1.12, 2.92, 0.86, 0.82, 0xb4b8b6, 0.05], [3.02, 3.07, 2.92, 0.86, 0.82, 0xb4b8b6, 0.05],
        [0.5, 3.65, 2.08, 0.05, 0.84, 0xb4b8b6, 0.06], [0.5, 3.65, 2.3, 0.05, 0.84, 0xb4b8b6, 0.06],
        [0.5, 3.65, 2.52, 0.05, 0.84, 0xb4b8b6, 0.06], [0.5, 3.65, 2.74, 0.05, 0.84, 0xb4b8b6, 0.06],
        [3.58, 3.84, 0.72, 0.36, 0.16, 0xdcdbd7], [1.05, 3.3, 3.96, 0.3, 0.1, 0xcfcec2], [3.55, 5, 5.85, 1.15, 0.05, 0xcac9c5]],
      discs: [[1.62, -3.64, 0.45, 0.28, 0.085, 0x2e2c2e], [2.74, -3.64, 0.45, 0.28, 0.085, 0x2e2c2e]],
      porches: [{ open: [5.05, 6.95, 0.9, 0.35], gate: [5.05, 6.95, 0x34343a], door: [6, 0x4a4240] }], plants: [0.3, 7.3],
    }],
    [-7424.38, side(0xd0cfcb)],
    [-7441.66, side(0xd0cfcb)],
  ],
  '0082053': [
    [-7440.96, {
      wall: 0xe0e2e2, trim: 0xebeded, sash: 0xe8eaec, door: 0xd8dadb, frame: 0xe8eaea, lights: 0x2c2a2e, fascia: 0xe8eaea, tile: 0x655b5d,
      end: 0xe0e2e2, bare: true, single: -1, at: 2.1, garage: 2.15, grid: [2, 5, 1, 0xc6c8ca], windows: [[2.35, 2], [1.35, 1.6]],
      mid: [1.94, 5.6], jut: [3.66, 7.4],
      shutters: 0xcedad6, plain: -1, leaf: 0.6, arches: [[1.94, 2.6, 0.5]], swags: [[1.94, 0.16, white]], balcony: [1.95, 3, white, true],
      mansards: [[-0.35, 3.96, 0, 1.4, 1.3, 0.4, 7], [3.56, 7.8, -0.2, 1.35, 1.3, 0.75, 7]],
      slabs: [[0.45, 0.65, 3.14, 0.12, 0.82, 0xebeded, 0.05], [0.7, 0.9, 3.14, 0.12, 0.82, 0xebeded, 0.05],
        [0.96, 1.16, 3.14, 0.12, 0.82, 0xebeded, 0.05], [1.21, 1.41, 3.14, 0.12, 0.82, 0xebeded, 0.05],
        [1.47, 1.67, 3.14, 0.12, 0.82, 0xebeded, 0.05], [1.72, 1.92, 3.14, 0.12, 0.82, 0xebeded, 0.05],
        [1.98, 2.18, 3.14, 0.12, 0.82, 0xebeded, 0.05], [2.23, 2.43, 3.14, 0.12, 0.82, 0xebeded, 0.05],
        [2.49, 2.69, 3.14, 0.12, 0.82, 0xebeded, 0.05], [2.74, 2.94, 3.14, 0.12, 0.82, 0xebeded, 0.05],
        [3, 3.2, 3.14, 0.12, 0.82, 0xebeded, 0.05], [3.25, 3.45, 3.14, 0.12, 0.82, 0xebeded, 0.05],
        [3.66, 4.22, 0.55, 0.03, 0.36, 0xb4b8ba], [3.66, 4.22, 1.1, 0.03, 0.36, 0xb4b8ba], [3.66, 4.22, 1.65, 0.03, 0.36, 0xb4b8ba],
        [3.66, 4.22, 2.2, 0.03, 0.36, 0xb4b8ba], [3.66, 4.22, 2.75, 0.03, 0.36, 0xb4b8ba], [6.98, 7.4, 0.55, 0.03, 0.36, 0xb4b8ba],
        [6.98, 7.4, 1.1, 0.03, 0.36, 0xb4b8ba], [6.98, 7.4, 1.65, 0.03, 0.36, 0xb4b8ba], [6.98, 7.4, 2.2, 0.03, 0.36, 0xb4b8ba],
        [6.98, 7.4, 2.75, 0.03, 0.36, 0xb4b8ba], [4.14, 4.56, 3.42, 0.4, 0.3, 0xd6d8d8], [6.74, 7.16, 3.42, 0.4, 0.3, 0xd6d8d8],
        [0.55, 0.78, 5.9, 2.5, 0.14, 0x56603f], [0.4, 0.7, 4.2, 0.7, 0.2, 0x4c5838], [3.35, 3.55, 5.9, 2.5, 0.14, 0x56603f],
        [3.3, 3.68, 4.1, 0.6, 0.2, 0x4c5838], [0.5, 1.5, 3.55, 0.24, 0.2, 0x56603f], [1.5, 2.6, 3.5, 0.16, 0.16, 0x4c5838],
        [2.6, 3.6, 3.56, 0.26, 0.2, 0x56603f],
        [7.5, 9.1, 5.95, 2.5, -0.3, 0xdcdede, 0.2], [7.95, 8.7, 5.95, 1.95, -0.27, 0x45423e, 0.05],
        [8, 8.04, 5.95, 1.95, -0.25, 0xd0d2d0, 0.03], [8.15, 8.19, 5.95, 1.95, -0.25, 0xd0d2d0, 0.03],
        [8.3, 8.34, 5.95, 1.95, -0.25, 0xd0d2d0, 0.03], [8.45, 8.48, 5.95, 1.95, -0.25, 0xd0d2d0, 0.03],
        [8.6, 8.63, 5.95, 1.95, -0.25, 0xd0d2d0, 0.03]],
      joints: [[0, 0.5, 0.55, 0xb4b8ba]],
      porches: [{ open: [4.95, 6.45, 0.9, 0.35], gate: [4.95, 6.45, 0xc8c5ba], door: [5.7, 0x4a4240], arch: 0.55 }], plants: [4.3, 6.9],
    }],
    [-7425.1, side(0xe0e2e2)],
    [-7442.67, side(0xe0e2e2)],
  ],
  '0093023': [
    [-7441.86, {
      wall: 0xb9c0ae, trim: 0xe6e9e8, sash: 0xe8eaec, door: 0xd2d6da, frame: 0xe6e9e8, lights: 0x35363a, fascia: 0xdfe3e2, tile: 0x5e6066,
      bare: true, single: -1, at: 1.96, garage: 2.8, windows: [[1.55, 2.25], [1.45, 1.6]], mid: [1.93, 6], jut: [3.85, 7.95],
      balcony: [1.95, 1.75, 0xd4d8d8], mansards: [[-0.35, 4.15, 0, 1.2, 1.3, 0.4, 7], [3.75, 8.3, -0.2, 1.05, 1.3, 0.75, 7]],
      slabs: [[1.05, 2.82, 0.4, 0.14, 0.16, 0xe6e9e8], [5.15, 6.85, 0.4, 0.14, 0.52, 0xe6e9e8, 0.2], [3.8, 8, 2.86, 0.66, 0.42, 0xe4e8ea],
        [3.8, 8, 2.66, 0.04, 0.43, 0xa8aeb2], [3.8, 8, 2.36, 0.04, 0.43, 0xa8aeb2], [1.18, 2.68, 1.95, 0.08, 0.09, 0xe8eaec],
        [4.95, 7.15, 3.5, 0.09, 0.12, 0xe6e9e8], [4.97, 5.35, 5.05, 1.58, 0.04, 0xe6e9e8], [6.75, 7.13, 5.05, 1.58, 0.04, 0xe6e9e8],
        [5.04, 5.28, 4.98, 1.44, 0.06, 0x3a3838], [6.82, 7.06, 4.98, 1.44, 0.06, 0x3a3838], [3.74, 3.84, 5, 4.7, 0.1, 0xaab19f, 0.08]],
      porches: [{ open: [5.4, 6.7, 0.9, 0.35], gate: [5.4, 6.7, 0x55575a], door: [6.05, 0x4a4240] }], plants: [-0.3],
    }],
    [-7426.2, side(0xb9c0ae)],
    [-7443.41, side(0xb9c0ae)],
  ],
  '0089891': [
    [-7442.82, {
      wall: 0xdccfa6, trim: 0xdccfa6, sash: 0xe6e8ec, glass: 0x7c88a0, door: 0xd6c89c, frame: 0xcdbf94, fascia: 0x5c4b4f, tile: 0x6b6160,
      bare: true, single: -1, at: 2.1, garage: 2.25, windows: [[1.5, 2.1], [1.4, 1.75]], mid: [1.95, 6], jut: [3.86, 7.95],
      balcony: [1.9, 2.7, 0x3e4a40], mansards: [[-0.35, 4.16, 0, 1.05, 1.3, 0.4, 7], [3.76, 8.35, -0.2, 1.1, 1.3, 0.75, 7]],
      slabs: [[1.06, 2.84, 2.72, 2.34, 0.015, 0x7c4a50], [5.16, 6.84, 2.37, 1.99, 0.365, 0x7c4a50],
        [5.15, 6.9, 0.3, 0.1, 0.62, 0xd2c498, 0.3], [0.72, 1, 2.55, 2, 0.04, 0xa8aca4], [2.91, 3.19, 2.55, 2, 0.04, 0xa8aca4],
        [0.72, 1, 0.75, 0.03, 0.05, 0x625e58], [0.72, 1, 0.95, 0.03, 0.05, 0x625e58], [0.72, 1, 1.15, 0.03, 0.05, 0x625e58],
        [0.72, 1, 1.35, 0.03, 0.05, 0x625e58], [0.72, 1, 1.55, 0.03, 0.05, 0x625e58], [0.72, 1, 1.75, 0.03, 0.05, 0x625e58],
        [0.72, 1, 1.95, 0.03, 0.05, 0x625e58], [0.72, 1, 2.15, 0.03, 0.05, 0x625e58], [0.72, 1, 2.35, 0.03, 0.05, 0x625e58],
        [2.91, 3.19, 0.75, 0.03, 0.05, 0x625e58], [2.91, 3.19, 0.95, 0.03, 0.05, 0x625e58], [2.91, 3.19, 1.15, 0.03, 0.05, 0x625e58],
        [2.91, 3.19, 1.35, 0.03, 0.05, 0x625e58], [2.91, 3.19, 1.55, 0.03, 0.05, 0x625e58], [2.91, 3.19, 1.75, 0.03, 0.05, 0x625e58],
        [2.91, 3.19, 1.95, 0.03, 0.05, 0x625e58], [2.91, 3.19, 2.15, 0.03, 0.05, 0x625e58], [2.91, 3.19, 2.35, 0.03, 0.05, 0x625e58],
        [0.04, 0.26, 0.2, 0.14, 0.4, 0xa0909a, 0.05], [0.29, 0.51, 0.2, 0.14, 0.4, 0xa0909a, 0.05],
        [0.55, 0.77, 0.2, 0.14, 0.4, 0xa0909a, 0.05], [0.8, 1.02, 0.2, 0.14, 0.4, 0xa0909a, 0.05],
        [1.05, 1.27, 0.2, 0.14, 0.4, 0xa0909a, 0.05], [1.31, 1.53, 0.2, 0.14, 0.4, 0xa0909a, 0.05],
        [1.56, 1.78, 0.2, 0.14, 0.4, 0xa0909a, 0.05], [1.81, 2.04, 0.2, 0.14, 0.4, 0xa0909a, 0.05],
        [2.07, 2.29, 0.2, 0.14, 0.4, 0xa0909a, 0.05], [2.32, 2.54, 0.2, 0.14, 0.4, 0xa0909a, 0.05],
        [2.58, 2.8, 0.2, 0.14, 0.4, 0xa0909a, 0.05], [2.83, 3.05, 0.2, 0.14, 0.4, 0xa0909a, 0.05],
        [3.08, 3.3, 0.2, 0.14, 0.4, 0xa0909a, 0.05], [3.34, 3.56, 0.2, 0.14, 0.4, 0xa0909a, 0.05],
        [3.59, 3.81, 0.2, 0.14, 0.4, 0xa0909a, 0.05], [3.89, 4.11, 0, 0.14, 0.74, 0xa0909a, 0.05],
        [4.15, 4.37, 0, 0.14, 0.74, 0xa0909a, 0.05], [4.4, 4.62, 0, 0.14, 0.74, 0xa0909a, 0.05],
        [4.66, 4.88, 0, 0.14, 0.74, 0xa0909a, 0.05], [4.92, 5.14, 0, 0.14, 0.74, 0xa0909a, 0.05],
        [5.17, 5.39, 0, 0.14, 0.74, 0xa0909a, 0.05], [5.43, 5.65, 0, 0.14, 0.74, 0xa0909a, 0.05],
        [5.69, 5.91, 0, 0.14, 0.74, 0xa0909a, 0.05], [5.94, 6.16, 0, 0.14, 0.74, 0xa0909a, 0.05],
        [6.2, 6.42, 0, 0.14, 0.74, 0xa0909a, 0.05], [6.46, 6.68, 0, 0.14, 0.74, 0xa0909a, 0.05],
        [6.71, 6.93, 0, 0.14, 0.74, 0xa0909a, 0.05], [6.97, 7.19, 0, 0.14, 0.74, 0xa0909a, 0.05],
        [7.23, 7.45, 0, 0.14, 0.74, 0xa0909a, 0.05], [7.48, 7.7, 0, 0.14, 0.74, 0xa0909a, 0.05],
        [7.74, 7.96, 0, 0.14, 0.74, 0xa0909a, 0.05], [0, 3.86, 3.3, 0.1, 0.06, 0xd0c296], [0, 0.95, 3.7, 0.03, 0.02, 0xbcae84],
        [0, 0.95, 4.3, 0.03, 0.02, 0xbcae84], [0, 0.95, 4.9, 0.03, 0.02, 0xbcae84], [0, 0.95, 5.5, 0.03, 0.02, 0xbcae84],
        [3.3, 5.1, 3.7, 0.03, 0.02, 0xbcae84], [3.3, 5.1, 4.3, 0.03, 0.02, 0xbcae84], [3.3, 5.1, 4.9, 0.03, 0.02, 0xbcae84],
        [3.3, 5.1, 5.5, 0.03, 0.02, 0xbcae84], [1.3, 2.9, 4, 0.42, 0.08, 0x3a383e], [4.1, 4.3, 3.75, 0.72, 0.28, 0xd2c498],
        [4.5, 4.7, 3.75, 0.72, 0.28, 0xd2c498], [3.5, 3.78, 0.7, 0.4, 0.18, 0xd2c498]],
      porches: [{ open: [5.15, 7, 0.9, 0.35], gate: [5.15, 7, 0x28282c], door: [6.08, 0x4a4240], arch: 0.55 }],
      hedges: [[3.4, 5, 1.7, 0.7]], plants: [-0.3, 7.4, 7.9],
    }],
    [-7427.05, side(0xdccfa6)],
    [-7444.39, side(0xdccfa6)],
  ],
  '0090737': [
    [-7443.76, {
      wall: 0xbcb198, trim: 0xcdc4ac, sash: 0xe4e6ea, glass: 0x7c868c, door: 0xb8aa92, frame: 0x8e7068, lights: 0x35302e, fascia: 0x766059,
      tile: 0x5d5451, end: 0xcdc4ac, rake: 0xcdc4ac, bare: true, single: -1, at: 2.3, garage: 2.35, grid: [3, 5, 1],
      windows: [[2.6, 2.2], [1.35, 1.7]], mid: [2.16, 6.4], jut: [3.9, 7.95],
      arches: [[2.15, 2.1, 0.42, 0.12]], balcony: [2.1, 3.9, iron],
      mansards: [[-0.35, 4.2, 0, 1.25, 0.9, 0.4, 7], [3.8, 8.35, -0.2, 1.5, 1.25, 0.75, 7]],
      slabs: [[0.72, 3.6, 2.82, 2.44, 0.015, 0x946e66], [5.59, 7.21, 2.32, 1.94, 0.365, 0x946e66], [1.38, 1.52, 2.7, 2.2, 0.1, 0x946e66],
        [2.8, 2.94, 2.7, 2.2, 0.1, 0x946e66], [0.16, 0.34, 3.14, 0.12, 0.82, 0xa09880, 0.05],
        [0.4, 0.58, 3.14, 0.12, 0.82, 0xa09880, 0.05], [0.65, 0.83, 3.14, 0.12, 0.82, 0xa09880, 0.05],
        [0.89, 1.07, 3.14, 0.12, 0.82, 0xa09880, 0.05], [1.13, 1.31, 3.14, 0.12, 0.82, 0xa09880, 0.05],
        [1.38, 1.56, 3.14, 0.12, 0.82, 0xa09880, 0.05], [1.62, 1.8, 3.14, 0.12, 0.82, 0xa09880, 0.05],
        [1.86, 2.04, 3.14, 0.12, 0.82, 0xa09880, 0.05], [2.11, 2.29, 3.14, 0.12, 0.82, 0xa09880, 0.05],
        [2.35, 2.53, 3.14, 0.12, 0.82, 0xa09880, 0.05], [2.59, 2.77, 3.14, 0.12, 0.82, 0xa09880, 0.05],
        [2.84, 3.02, 3.14, 0.12, 0.82, 0xa09880, 0.05], [3.08, 3.26, 3.14, 0.12, 0.82, 0xa09880, 0.05],
        [3.32, 3.5, 3.14, 0.12, 0.82, 0xa09880, 0.05], [3.57, 3.75, 3.14, 0.12, 0.82, 0xa09880, 0.05],
        [3.81, 3.99, 3.14, 0.12, 0.82, 0xa09880, 0.05], [5.55, 7.25, 0.4, 0.07, 0.55, 0x8e7068, 0.2],
        [5.75, 7.05, 2.68, 0.05, 0.64, 0x2a2a2c, 0.28], [5.79, 5.81, 2.66, 0.28, 0.64, 0x2a2a2c, 0.03],
        [5.94, 5.96, 2.66, 0.28, 0.64, 0x2a2a2c, 0.03], [6.08, 6.11, 2.66, 0.28, 0.64, 0x2a2a2c, 0.03],
        [6.24, 6.26, 2.66, 0.28, 0.64, 0x2a2a2c, 0.03], [6.39, 6.42, 2.66, 0.28, 0.64, 0x2a2a2c, 0.03],
        [6.54, 6.56, 2.66, 0.28, 0.64, 0x2a2a2c, 0.03], [6.69, 6.71, 2.66, 0.28, 0.64, 0x2a2a2c, 0.03],
        [6.83, 6.86, 2.66, 0.28, 0.64, 0x2a2a2c, 0.03], [6.99, 7.01, 2.66, 0.28, 0.64, 0x2a2a2c, 0.03],
        [3.9, 4.75, 0.45, 0.03, 0.36, 0x9a8f78], [3.9, 4.75, 0.9, 0.03, 0.36, 0x9a8f78], [3.9, 4.75, 1.35, 0.03, 0.36, 0x9a8f78],
        [3.9, 4.75, 1.8, 0.03, 0.36, 0x9a8f78], [3.9, 4.75, 2.25, 0.03, 0.36, 0x9a8f78], [3.9, 4.75, 2.7, 0.03, 0.36, 0x9a8f78],
        [7.35, 7.95, 0.45, 0.03, 0.36, 0x9a8f78], [7.35, 7.95, 0.9, 0.03, 0.36, 0x9a8f78], [7.35, 7.95, 1.35, 0.03, 0.36, 0x9a8f78],
        [7.35, 7.95, 1.8, 0.03, 0.36, 0x9a8f78], [7.35, 7.95, 2.25, 0.03, 0.36, 0x9a8f78], [7.35, 7.95, 2.7, 0.03, 0.36, 0x9a8f78],
        [0, 0.95, 3.7, 0.03, 0.02, 0x9a8f78], [0, 0.95, 4.25, 0.03, 0.02, 0x9a8f78], [0, 0.95, 4.8, 0.03, 0.02, 0x9a8f78],
        [5.1, 7.05, -1.7, 0.26, -0.44, 0xcdc4ac, 0.12], [3.52, 3.8, 0.7, 0.4, 0.18, 0xa06a5c],
        [6.62, 7.05, 5, 1.75, -0.02, 0xaa9e88, 0.05]],
      struts: [[5.1, -1.7, 5.1, -2.3, -0.5, 0xcdc4ac, 0.09], [5.95, -1.7, 5.95, -2.45, -0.5, 0xcdc4ac, 0.09],
        [7.05, -1.7, 7.05, -2.3, -0.5, 0xcdc4ac, 0.09]],
      porches: [{ open: [5.35, 7.05, 0.9, 0.35], gate: [5.35, 6.62, 0x28282c], door: [6, 0x4a4240], arch: 0.5,
        sills: [[6.62, 7.05, 0.9]] }], hedges: [[3.6, 7.8, 2, 0.8]], plants: [4.1, 7.5],
    }],
    [-7427.97, side(0xbcb198)],
    [-7445.36, side(0xbcb198)],
  ],
  // The corner of Eucalyptus Drive, 950 Eucalyptus, from 289296252683888,
  // 1443825729298283 and, for the drive side, 281445206952797: one floor over a
  // base round the corner, its eave 1.2 m lower than that of the rooms over the
  // garage. The wall between the corner and the recess was not seen.
  '0038850': [
    [-7445.37, {
      wall: 0xc4b6ac, trim: 0xd8d2c8, sash: 0x4c484a, glass: 0xaab2b4, door: 0xc4b6ac, garage: false, storey: 2.85, drop: 1.2, bare: true,
      fascia: 0xd8d2c8, tile: 0x646562, end: 0xc4b6ac, rake: 0xd0c6bc, windows: [[1.5, 1.95], [2.9, 2.1]], mid: [1.9, 6], jut: [3.6, 8.45],
      fill: [[3.6, 8.45, 0, 0.35]],
      arches: [[6, 3.1, 0.5, 0.05]], mansards: [[-0.4, 8.9, 0, 1.55, 3.2, 0.75, 9.8]],
      slabs: [[4.41, 7.59, 2.72, 2.34, 0.365, 0xd8d2c8], [1.01, 2.79, 2.57, 2.19, 0.015, 0xd8d2c8], [5.2, 5.36, 2.6, 2.1, 0.43, 0xd8d2c8],
        [6.64, 6.8, 2.6, 2.1, 0.43, 0xd8d2c8], [4.3, 7.7, 0.34, 0.06, 0.5, 0xb4a69c, 0.15], [7.75, 8.45, 0.42, 0.03, 0.36, 0xa09286],
        [7.75, 8.45, 0.84, 0.03, 0.36, 0xa09286], [7.75, 8.45, 1.26, 0.03, 0.36, 0xa09286], [7.75, 8.45, 1.68, 0.03, 0.36, 0xa09286],
        [7.75, 8.45, 2.1, 0.03, 0.36, 0xa09286], [7.75, 8.45, 2.52, 0.03, 0.36, 0xa09286], [3.6, 4.2, 0.42, 0.03, 0.36, 0xa09286],
        [3.6, 4.2, 0.84, 0.03, 0.36, 0xa09286], [3.6, 4.2, 1.26, 0.03, 0.36, 0xa09286], [3.6, 4.2, 1.68, 0.03, 0.36, 0xa09286],
        [3.6, 4.2, 2.1, 0.03, 0.36, 0xa09286], [3.6, 4.2, 2.52, 0.03, 0.36, 0xa09286], [0, 3.6, 2.78, 0.1, 0.04, 0xcfc2b8],
        [0, 3.6, 3.3, 0.03, 0.02, 0xa09286], [0, 3.6, 3.9, 0.03, 0.02, 0xa09286], [3.6, 8.45, 3.45, 0.03, 0.36, 0xa09286],
        [1.95, 2.35, 4, 0.22, 0.03, 0x5c524c], [6.6, 7, 3.85, 0.16, 0.37, 0x8a5c50], [0, 3.6, 0.02, 0.2, 0.1, 0xd8d2c8],
        [3.55, 8.5, 0.02, 0.22, 0.44, 0xd8d2c8], [3.5, 3.6, 4.6, 4.5, 0.12, 0xb09e92, 0.1]],
      hedges: [[6.2, 9, 1, 0.7]], plants: [0.5, 2.9],
    }],
    [-7445.59,
      box({ wall: 0xc4b6ac, trim: 0xd8d2c8, door: 0xc4b6ac, garage: false, blank: 1, storey: 2.85, drop: 1.2, bare: true,
        stacks: [[1.5, 1.35, 0.35, -2.1, 1.15]], plants: [3.5, 6] }, 1, 1)],
    [-7435.81, low(0xc4b6ac, 1.7, 1.2)],
    [-7435.59, low(0xc4b6ac, 1, 1.2)],
    [-7434.62, { ...side(0xc4b6ac), bare: true }],
    [-7434.89, box({
      wall: 0xc4b6ac, trim: 0xd8d2c8, sash: 0x4c484a, glass: 0xaab2b4, door: 0xdcdfe2, frame: 0xb4a69c, at: 5.7, garage: 3.55, blank: 1,
      storey: 3.2, bare: true, fascia: 0xd8d2c8, tile: 0x646562,
      more: [[3.1, 2.4, 1.55, 1.7], [7.75, 1.95, 0.9, 1.5], [1.9, 5.05, 0.95, 1.35]], mansards: [[-0.4, 8.8, 0, 1.6, 3.6, 0.4, 9.2]],
      slabs: [[2.2, 4, 2.52, 1.94, 0.02, 0xd8d2c8], [7.18, 8.32, 2.07, 1.74, 0.02, 0xd8d2c8], [4, 7.15, 0.85, 0.03, 0.02, 0xa09286],
        [4, 7.15, 1.4, 0.03, 0.02, 0xa09286], [0, 8.4, 0.02, 0.2, 0.1, 0xd8d2c8]], fences: [[9.3, 16.2, 0x3e342f, -0.6, 1.8]],
        plants: [0.6, 2.2, 10.2, 11.9, 13.7],
    }, 1, 1)],
    [-7435.91, low(0xc4b6ac, 9.5, 1.2)],
    [-7426.56, side(0xc4b6ac)],
    [-7425.45, side(0xc4b6ac)],
    [-7434.77, side(0xc4b6ac)],
    [-7436.3, low(0xc4b6ac, 3.4, 1.2)],
  ],
  // The corner of Ocean Avenue, 3445 Ocean Avenue, from 1005159444741183 and
  // 1230746181306548 of 2024 and 704117949396186 and 3983079065274507 of 2025:
  // two storeys over the garage, and a low front room round the corner.
  '0032601': [
    [-7413.59, box({
      wall: 0x857a64, trim: 0xd6cebc, sash: 0xd6cebc, glass: 0x7a8082, door: 0x8a7f68, frame: 0xd0c6ae, garage: 4.75, at: 3.3,
      grid: [4, 5, 0, 0xcabf9f], blank: 1, storey: 3.05, drop: 0.3, bare: true, end: 0xd6d3cc, rake: 0xb4ac9c, tile: 0x595856,
      fascia: 0xb4ac9c, more: [[0.97, 1.9, 1.15, 1.5], [6.9, 1.85, 1.5, 1.6], [7.2, 4.35, 0.85, 1.15]],
      saddle: [0, 8.8, 9.3, 2, 0],
      slabs: [[0.95, 7.85, -0.4, 0.03, 0.33, 0xa8a49c], [1.85, 6.95, -0.8, 0.03, 0.33, 0xa8a49c], [2.75, 6.05, -1.2, 0.03, 0.33, 0xa8a49c],
        [3.6, 5.2, -1.6, 0.03, 0.33, 0xa8a49c], [6.65, 7.75, 3.2, 0.12, 0.1, 0xd6cebc], [0.8, 5.8, 3.16, 0.12, 0.1, 0xd6cebc]],
      fences: [[4.9, 8.8, 0xecebe6, 1.7, 0.95]], plants: [],
    }, 1, 1)],
    [-7422.37, { ...side(0x857a64), drop: 0.3, bare: true, stacks: [[1.5, 0.9, -1, 2, 1.2]] }],
    [-7422.7, { ...side(0x857a64), drop: 0.3, bare: true }],
    [-7423.2, box({
      wall: 0x857a64, trim: 0xd6cebc, sash: 0xd6cebc, glass: 0x5c6264, door: 0x857a64, garage: false, blank: 1, storey: 2.5, drop: 2.2,
      bare: true, end: 0xd6d3cc, rake: 0xb4ac9c, tile: 0x595856, fascia: 0xc4bcaa, more: [[4.2, 2.15, 1.3, 1.9]],
      saddle: [3.2, 10.2, 8.6, 1.5, 0], mansards: [[-0.75, 5.2, 0, 1.45, 3.4, 0.35, 8.4, -1]],
      slabs: [[4.1, 9.3, -0.38, 0.03, 0.33, 0xa8a49c], [5, 8.4, -0.76, 0.03, 0.33, 0xa8a49c], [5.9, 7.5, -1.14, 0.03, 0.33, 0xa8a49c],
        [3.35, 3.47, 3.3, 3.25, 0.06, 0xd6cebc, 0.1]],
      porches: [{ open: [0, 3.35, 1.8, -2.35], wall: 0x6f6654, door: [2, 0xd8d2cc], floor: 0x84453f, rise: 0.85 }],
      fences: [[1.1, 10.1, 0xecebe6, 1.9, 0.95]], plants: [],
    }, 1, 1)],
    [-7428.78, low(0x857a64, 0.8, 2.2)],
    [-7428.7,
      box({ wall: 0x857a64, trim: 0xd6cebc, door: 0x857a64, garage: false, blank: 1, storey: 2.5, drop: 2.2, bare: true,
        stacks: [[0.72, 1.44, 0.02, 0.2, 2.7, 1.25]], slabs: [[0, 1.44, -2.62, 0.2, 0.1, 0xd6cebc, 1]], plants: [] }, 1, 1)],
    [-7430.14, low(0x857a64, 0.7, 2.2)],
    [-7430.23,
      box({ wall: 0x857a64, trim: 0xd6cebc, sash: 0xd6cebc, glass: 0x5c6264, door: 0x857a64, garage: false, blank: 1, storey: 2.5,
        drop: 2.2, bare: true, more: [[2.25, 2.15, 1.35, 1.9]], plants: [] }, 1, 1)],
    [-7433.18, box({
      wall: 0x857a64, trim: 0xd6cebc, sash: 0xd6cebc, glass: 0x5c6264, door: 0x857a64, garage: false, blank: 1, storey: 2.5, drop: 2.2,
      bare: true, end: 0xd6d3cc, rake: 0xb4ac9c, tile: 0x595856, fascia: 0xd6d3cc, more: [[0.85, 2.15, 1.5, 1.9], [6.2, 2.15, 1.3, 1.9]],
      peak: [6.5, 4.3, 1.05], slabs: [[-0.2, 7.5, 0.02, 0.14, 0.34, 0xc8c2b4, 0.3]],
      hedges: [[0.4, 8.4, 3.2, 0.7]], plants: [0.9, 1.9, 2.7, 3.8, 5.2, 6.7, 7.7],
    }, 1, 1)],
    [-7434.75, low(0x857a64, 1.1, 2.2)],
    [-7434.47, low(0x857a64, -11.3, 2.2)],
    [-7414.45, { ...side(0x857a64), drop: 0.3, bare: true }],
  ],
  // 26th Avenue, west side. 3001 at the corner of Ocean Avenue, from
  // 1296899528343364, 1078595830651035 and 1596580031235804 of 2024. Trees hide
  // the south half of its avenue front.
  '0027963': [
    [-7380.45, box({
      wall: 0xd4ac70, upper: 0xe0d2bf, lower: 0xdccfb9, trim: 0xe8e0d2, sash: 0xe8e0d2, glass: 0x868a88, door: 0xd4ac70, garage: false,
      blank: 1, storey: 2.95, bare: true, fascia: 0x8e5248, tile: 0xa07a6e, end: 0xe0d2bf, rake: 0x9a7468, belt: [0xe8e0d2, 0.12],
      jut: [6.8, 11.1], fill: [[6.8, 11.1, 0, 0.35]],
      more: [[1.15, 2.4, 2.1, 1.9], [5.8, 2.4, 1.05, 1.9], [8.93, 2.05, 2.2, 1.55], [13.6, 2.05, 2.05, 1.55]],
      mansards: [[-0.3, 15.1, 0, 1.55, 3.9, 0.3, 7.9]], peak: [8.95, 4.3, 1.1],
      slabs: [[8.78, 9.12, -0.3, 0.44, 0.68, 0x7c564e, 0.04], [6.68, 6.78, 4.9, 4.9, 0.1, 0x8e5248, 0.08],
        [11.12, 11.22, 4.9, 4.9, 0.1, 0x8e5248, 0.08], [8.29, 8.41, 2.05, 1.55, 0.44, 0xe8e0d2], [9.44, 9.56, 2.05, 1.55, 0.44, 0xe8e0d2],
        [9.9, 11, 4.35, 0.95, 0.37, 0x3c3632]],
      plants: [0.9, 2.5, 4.4, 6.3, 8.7, 11.8, 13.3],
    }, 1, 1)],
    [-7395.21, { ...side(0xd4ac70), lower: 0xdccfb9, bare: true }],
    [-7395.37,
      box({ wall: 0xd4ac70, lower: 0xdccfb9, trim: 0xe8e0d2, door: 0xd4ac70, garage: false, blank: 1, storey: 2.95, fascia: 0xe8e0d2,
        plants: [0.8, 2] }, 1, 1)],
    [-7397.86, box({
      wall: 0xd4ac70, trim: 0xe8e0d2, sash: 0xe8e0d2, glass: 0x7f8f8c, door: 0x45403c, frame: 0xc49c62, garage: 2.9, at: 3.8, blank: 1,
      storey: 2.95, fascia: 0xe8e0d2, more: [[1.6, 1.95, 1.15, 1.45], [3.15, 1.95, 1.15, 1.45], [4.5, 1.95, 1.05, 1.45]], plants: [],
    }, 1, 1)],
    [-7398.32, { ...side(0xd4ac70) }],
    [-7400.65, { ...side(0xd4ac70) }],
    [-7380.95,
      box({ wall: 0xd4ac70, lower: 0xdccfb9, trim: 0xe8e0d2, sash: 0xe8e0d2, glass: 0x868a88, door: 0xd4ac70, garage: false, blank: 1,
        storey: 2.95, bare: true, more: [[5.4, 2.3, 2, 1.8]], plants: [1, 2.4, 6.6] }, 1, 1)],
    [-7382.89, { ...side(0xd4ac70), bare: true }],
    [-7401.12, side(0xd4ac70)],
  ],
  // 3011 and 3021, seen aslant from the corner in 1596580031235804 of 2024. Cars
  // hide the foot of 3011, and a shrub that of 3021.
  '0031452': [
    [-7382.65, box({
      wall: 0xdcbeb0, trim: 0xe6e0da, sash: 0xe6e0da, glass: 0x565654, door: 0xdcbeb0, garage: false, blank: 1, storey: 2.9, drop: 1.7,
      bare: true, end: 0xdcbeb0, rake: 0x9c5a50, tile: 0xaa7868, fascia: 0xe6e0da, saddle: [-0.1, 10.8, 6.6, 1.45, 0, true],
      more: [[6.5, 2.6, 2.5, 1.75]], stacks: [[9.4, 1.75, 0.3, -1, 1.9, 1.45]],
      slabs: [[5.6, 5.7, 2.6, 1.75, 0.09, 0xe6e0da], [6.45, 6.55, 2.6, 1.75, 0.09, 0xe6e0da], [7.3, 7.4, 2.6, 1.75, 0.09, 0xe6e0da],
        [0, 10.7, 0, 1.7, -6.6, 0xdcbeb0, 0.1]],
      porches: [{ open: [0.2, 4.9, 1.5, -2.75], wall: 0xcfae9f, door: [4.1, 0xb08a7c], posts: [[0.35, 0.14], [3.3, 0.14]], rise: 0.5 }],
      plants: [8, 10.2],
    }, 1, 1)],
    [-7381.55, low(0xdcbeb0, -6.6, 1.7)],
    [-7399.17, low(0xdcbeb0, 6.6, 1.7)],
  ],
  '0031934': [
    [-7385.54,
      box({ wall: 0xc8b498, trim: 0xe4ddce, sash: 0xe4ddce, glass: 0x565654, door: 0xc8b498, garage: false, blank: 1, storey: 2.9,
        drop: 1.7, bare: true, tile: 0x4c4846, fascia: 0x4c4846, more: [[3.2, 2.2, 0.9, 1.7]],
        mansards: [[-0.1, 5.7, 0, 1.55, 0.7, 0.35, 7]], slabs: [[0, 5.5, 0, 1.7, -5, 0xc8b498, 0.1]], plants: [1.4] }, 1, 1)],
    [-7383.43,
      box({ wall: 0xc8b498, trim: 0xe4ddce, sash: 0xe4ddce, glass: 0x565654, door: 0xc8b498, garage: false, blank: 1, storey: 2.9,
        drop: 1.7, bare: true, tile: 0x4c4846, fascia: 0x4c4846, more: [[1.75, 2.2, 1.9, 1.75]],
        mansards: [[-0.1, 5.15, 0, 1.55, 0.7, 0.35, 7]],
        slabs: [[0.99, 1.11, 2.2, 1.75, 0.09, 0xe4ddce], [2.39, 2.51, 2.2, 1.75, 0.09, 0xe4ddce], [0, 5, 0, 1.7, -7, 0xc8b498, 0.1]],
        plants: [0.9, 2.3] }, 1, 1)],
    [-7382.97,
      box({ wall: 0xc8b498, trim: 0xc8b498, door: 0xc8b498, garage: false, blank: 1, cut: [-7, 1.7], stacks: [[2.9, 1.1, 0.3, 1, 0.9]] },
        1, 1)],
    [-7400.53, low(0xc8b498, 5, 1.7)],
  ],
  // 3089 at the corner of Eucalyptus Drive, from 2841261082780886 and, for the
  // garage side, 281445206952797. Its avenue front was not seen.
  '0021757': [
    [-7412.34, box({
      wall: 0x8a786a, trim: 0xe0dcd2, sash: 0xe2e2e0, glass: 0x8c9296, door: 0xa86a6c, frame: 0xe4e0da, garage: 2.3, at: 5.1,
      grid: [2, 6, 0, 0xe4e0da], blank: 1, storey: 3.95, bare: true,
      more: [[1.75, 2.3, 1.15, 1.4], [3, 2.3, 1.15, 1.4], [5.3, 2.8, 1.25, 1]], stacks: [[0.45, 0.95, 0.3, 1.2, 1]],
      slabs: [[0, 4.3, 0, 0.15, 0.02, 0x8a786a, 0.3]], plants: [],
    }, 1, 1)],
    [-7413.16, box({
      wall: 0x8a786a, trim: 0xe0dcd2, sash: 0xe2e2e0, glass: 0x5c6060, door: 0x8a786a, garage: false, blank: 1, storey: 3.95, bare: true,
      more: [[1.35, 3.2, 0.85, 1.5]],
      slabs: [[2.4, 2.12, 6.5, 2.55, 1.25, 0x94826f, 1.25], [2.12, 1.83, 6.5, 2.35, 1.25, 0x94826f, 1.25],
        [1.83, 1.55, 6.5, 2.16, 1.25, 0x94826f, 1.25], [1.55, 1.26, 6.5, 1.96, 1.25, 0x94826f, 1.25],
        [1.26, 0.98, 6.5, 1.77, 1.25, 0x94826f, 1.25], [0.98, 0.69, 6.5, 1.57, 1.25, 0x94826f, 1.25],
        [0.69, 0.41, 6.5, 1.37, 1.25, 0x94826f, 1.25], [0.41, 0.12, 6.5, 1.18, 1.25, 0x94826f, 1.25],
        [0.12, -0.16, 6.5, 0.98, 1.25, 0x94826f, 1.25], [-0.16, -0.45, 6.5, 0.78, 1.25, 0x94826f, 1.25],
        [-0.45, -0.73, 6.5, 0.59, 1.25, 0x94826f, 1.25], [-0.73, -1.02, 6.5, 0.39, 1.25, 0x94826f, 1.25],
        [-1.02, -1.3, 6.5, 0.2, 1.25, 0x94826f, 1.25], [2.4, 2.12, 6.5, 3.4, 1.4, 0x8a786a, 0.15],
        [2.12, 1.83, 6.5, 3.14, 1.4, 0x8a786a, 0.15], [1.83, 1.55, 6.5, 2.88, 1.4, 0x8a786a, 0.15],
        [1.55, 1.26, 6.5, 2.62, 1.4, 0x8a786a, 0.15], [1.26, 0.98, 6.5, 2.35, 1.4, 0x8a786a, 0.15],
        [0.98, 0.69, 6.5, 2.09, 1.4, 0x8a786a, 0.15], [0.69, 0.41, 6.5, 1.83, 1.4, 0x8a786a, 0.15],
        [0.41, 0.12, 6.5, 1.57, 1.4, 0x8a786a, 0.15], [0.12, -0.16, 6.5, 1.31, 1.4, 0x8a786a, 0.15],
        [-0.16, -0.45, 6.5, 1.05, 1.4, 0x8a786a, 0.15], [-0.45, -0.73, 6.5, 0.78, 1.4, 0x8a786a, 0.15],
        [-0.73, -1.02, 6.5, 0.52, 1.4, 0x8a786a, 0.15], [-1.02, -1.3, 6.5, 0.26, 1.4, 0x8a786a, 0.15]], plants: [],
    }, 1, 1)],
    [-7410.75,
      box({ wall: 0x8a786a, trim: 0xe0dcd2, door: 0x8a786a, garage: false, blank: 1, storey: 3.95, bare: true, tile: 0xa0736a,
        fascia: 0x7a5c56, rounds: [[0.65, 3.9, 1, 2.35, 0.5, 0x46342c]], mansards: [[-0.1, 1.4, 1.35, 0.55, 0.45, 0.45, 0.2]],
        plants: [] }, 1, 1)],
    [-7410.45, box({
      wall: 0x8a786a, trim: 0xe0dcd2, sash: 0xe2e2e0, glass: 0x4c4c52, door: 0x8a786a, garage: false, blank: 1, storey: 3.95, bare: true,
      end: 0x8a786a, rake: 0x6c5448, tile: 0xa0736a, fascia: 0x7a5c56, jut: [5, 6.9],
      more: [[3.8, 3.3, 0.6, 1.75], [4.5, 3.3, 0.55, 1.75], [5.4, 3.35, 0.45, 1.8], [6.25, 3.35, 0.8, 1.8]],
      rounds: [[0.8, 3.25, 0.45, 1.35, 0.22, 0x3e2e28]],
      mansards: [[-0.3, 2.3, 1.35, 0.4, 0.3, 0.4, 0.2], [3.05, 5.35, 0, 0.6, 0.5, 0.3, 0.3]], arches: [[6.75, 2.75, 0.42, 0.32]],
      slabs: [[2.35, 3.05, 0, 0.95, 0.1, 0x8a786a, 0.6], [5.35, 6.95, 0, 0.36, 0.3, 0x8a786a, 0.5],
        [3.35, 4.85, 1.56, 0.42, 0.55, 0xe2e2dc, 0.55], [4.95, 6.95, 1.56, 0.42, 0.95, 0xe2e2dc, 0.6],
        [5.95, 6.65, 6.5, 2.35, 0.05, 0x8c7c74], [5.59, 5.85, 4.55, 0.5, 0.33, 0xe2dfd6], [6.71, 6.97, 4.55, 0.5, 0.33, 0xe2dfd6]],
      struts: [[2.7, -0.9, 2.7, -1.4, -0.2, 0x3c3c42, 0.12], [6.75, -0.8, 6.75, -1.25, 0.1, 0x3c3c42, 0.12]], plants: [],
    }, 1, 1)],
    [-7403.67, box({
      wall: 0x8a786a, trim: 0xe0dcd2, sash: 0xe2e2e0, glass: 0x4c4c52, door: 0x8a786a, garage: false, blank: 1, storey: 3.95, bare: true,
      tile: 0xa0736a, fascia: 0x7a5c56, jut: [0, 1.05], more: [[0.5, 3.35, 0.8, 1.8], [2.25, 3.3, 0.8, 1.75], [2.25, 5.75, 0.75, 1.65]],
      mansards: [[1.2, 2.75, 0, 0.6, 0.5, 0.3, 0.3]],
      slabs: [[2.75, 3.4, 0, 0.95, 0.1, 0x8a786a, 0.6], [0, 1.15, 0, 0.36, 0.3, 0x8a786a, 0.5],
        [-0.05, 1.1, 1.56, 0.42, 0.95, 0xe2e2dc, 0.6], [1.65, 2.9, 1.56, 0.42, 0.55, 0xe2e2dc, 0.55],
        [1.94, 1.96, 5.75, 1.65, 0.1, 0x8a8a8c, 0.03], [2.08, 2.12, 5.75, 1.65, 0.1, 0x8a8a8c, 0.03],
        [2.23, 2.27, 5.75, 1.65, 0.1, 0x8a8a8c, 0.03], [2.38, 2.42, 5.75, 1.65, 0.1, 0x8a8a8c, 0.03],
        [2.53, 2.56, 5.75, 1.65, 0.1, 0x8a8a8c, 0.03]], struts: [[3.07, -0.9, 3.07, -1.4, -0.2, 0x3c3c42, 0.12]], plants: [],
    }, 1, 1)],
    [-7400.32, low(0x8a786a, 0.7, 1)],
    [-7400.24, box({
      wall: 0x8a786a, trim: 0xe8e6e0, sash: 0xe8e6e0, glass: 0x55585a, door: 0x8a786a, garage: false, blank: 1, storey: 3, drop: 1,
      bare: true, tile: 0xa0736a, fascia: 0x604a46, more: [[1.05, 2.85, 1.7, 2.65]], mansards: [[-0.15, 2.75, 0, 0.75, 1, 0.3, 2.4]],
      slabs: [[0.2, 1.9, 1.98, 0.1, 0.09, 0xe8e6e0], [0.2, 1.9, 1.1, 0.1, 0.09, 0xe8e6e0], [0, 0.1, 5.2, 5.2, 0.1, 0x604a46, 0.09],
        [0, 2.5, 0, 1, -2.3, 0x8a786a, 0.2]], plants: [],
    }, 1, 1)],
    [-7397.88,
      box({ wall: 0x8a786a, trim: 0xe0dcd2, door: 0x8a786a, garage: false, blank: 1, storey: 3, drop: 1, bare: true,
        slabs: [[0.55, 1.6, 3, 2.3, 0.02, 0x3a2e2a]], plants: [] }, 1, 1)],
    [-7397.7, box({
      wall: 0x8a786a, trim: 0xe8e6e0, door: 0x8a786a, garage: false, blank: 1, storey: 3, drop: 1, bare: true, end: 0x8a786a,
      rake: 0xa0736a, tile: 0xa0736a, fascia: 0x604a46, saddle: [-0.2, 5.65, 5.6, 1.25, 0, true],
      rounds: [[2.55, 2.55, 1.75, 2, 0.87, 0x50555a, 0xe8e6e0]], stacks: [[2.2, 0.75, -2.6, 2, 1.55]],
      slabs: [[1.76, 3.34, 2.5, 1.05, 0.07, 0xc2c2be], [-0.2, 5.6, 0.02, 0.14, 0.36, 0x604a46, 0.3],
        [0, 0.23, 5.6, 2.55, 1.85, 0xa08a7c, 1.1], [0.23, 0.45, 5.6, 2.34, 1.85, 0xa08a7c, 1.1],
        [0.45, 0.68, 5.6, 2.12, 1.85, 0xa08a7c, 1.1], [0.68, 0.9, 5.6, 1.91, 1.85, 0xa08a7c, 1.1],
        [0.9, 1.12, 5.6, 1.7, 1.85, 0xa08a7c, 1.1], [1.12, 1.35, 5.6, 1.49, 1.85, 0xa08a7c, 1.1],
        [1.35, 1.58, 5.6, 1.27, 1.85, 0xa08a7c, 1.1], [1.58, 1.8, 5.6, 1.06, 1.85, 0xa08a7c, 1.1],
        [1.8, 2.02, 5.6, 0.85, 1.85, 0xa08a7c, 1.1], [2.02, 2.25, 5.6, 0.64, 1.85, 0xa08a7c, 1.1],
        [2.25, 2.48, 5.6, 0.42, 1.85, 0xa08a7c, 1.1], [2.48, 2.7, 5.6, 0.21, 1.85, 0xa08a7c, 1.1],
        [-0.1, 0.16, 5.6, 3.3, 2.02, 0x8a786a, 0.17], [0.16, 0.42, 5.6, 2.97, 2.02, 0x8a786a, 0.17],
        [0.42, 0.68, 5.6, 2.64, 2.02, 0x8a786a, 0.17], [0.68, 0.94, 5.6, 2.31, 2.02, 0x8a786a, 0.17],
        [0.94, 1.2, 5.6, 1.98, 2.02, 0x8a786a, 0.17], [1.2, 1.46, 5.6, 1.65, 2.02, 0x8a786a, 0.17],
        [1.46, 1.72, 5.6, 1.32, 2.02, 0x8a786a, 0.17], [1.72, 1.98, 5.6, 0.99, 2.02, 0x8a786a, 0.17],
        [1.98, 2.24, 5.6, 0.66, 2.02, 0x8a786a, 0.17], [2.24, 2.5, 5.6, 0.33, 2.02, 0x8a786a, 0.17],
        [3.9, 4.35, 5.6, 1.4, 2.1, 0x8a786a, 0.42], [3.95, 4.3, 4.2, 0.6, 2.05, 0x5c5650, 0.32]],
        struts: [[0.2, 2, 2.9, 4.1, 0.8, 0x8a7468, 0.05]], plants: [5.3],
    }, 1, 1)],
    [-7392.19, low(0x8a786a, 5.4, 1)],
    [-7391.59, low(0x8a786a, 6.3, 1)],
    [-7397.36, side(0x8a786a)],
  ],
  // Block 060750331001011, between 20th and 21st Avenues from Ocean Avenue to
  // Eucalyptus Drive, from the side cameras of November 11, 2016 with the street
  // panoramas of 2024 and 2026 at Ocean Avenue. Their places were corrected
  // from the corners of the footprints, and the fronts measured on them.
  // 2845 Ocean Avenue at 21st Avenue: a tiled gable with a tripartite arched window in a tall recess toward 21st Avenue, a round
  // stair tower and a garage wing toward Ocean Avenue.
  '0031117': [
    [-6906.25,
      box({ wall: 0xc6aca1, trim: 0xefece6, door: 0xc6aca1, garage: false, blank: 1, bare: true, drop: 0.4, fascia: 0x8a5a4f,
        tile: 0x94655a, storey: 2.9, fill: [[6, 8.4, 1.2, 0]], mansards: [[-0.3, 8.7, 0, 0.75, 1.5, 0.35, 3]],
      battens: [[2.11, 2.44, 0.33, 0xefece6, 2.11, 1.37, 0.07], [5.01, 5.34, 0.34, 0xefece6, 2.11, 1.37, 0.07]],
      slabs: [[1, 3.6, 5.6, 2.25, 0.04, 0xeceae6], [4, 6.6, 5.6, 2.25, 0.04, 0xeceae6], [1, 3.6, 4.85, 0.03, 0.06, 0xb8b4ae],
        [1, 3.6, 4.1, 0.03, 0.06, 0xb8b4ae], [4, 6.6, 4.85, 0.03, 0.06, 0xb8b4ae], [4, 6.6, 4.1, 0.03, 0.06, 0xb8b4ae],
        [1.85, 2.7, 2.2, 1.55, 0.03, 0xefece6], [1.94, 2.61, 2.11, 1.37, 0.05, 0x5d6872], [1.94, 2.61, 1.68, 0.05, 0.07, 0xefece6, 0.03],
        [1.94, 2.61, 1.22, 0.05, 0.07, 0xefece6, 0.03], [4.75, 5.6, 2.2, 1.55, 0.03, 0xefece6], [4.84, 5.51, 2.11, 1.37, 0.05, 0x5d6872],
        [4.84, 5.51, 1.68, 0.05, 0.07, 0xefece6, 0.03], [4.84, 5.51, 1.22, 0.05, 0.07, 0xefece6, 0.03],
        [1.75, 2.8, 0.6, 0.15, 0.1, 0xefece6], [4.65, 5.7, 0.6, 0.15, 0.1, 0xefece6]] }, 1, 1)],
    [-6914.59,
      box({ wall: 0xc6aca1, trim: 0xefece6, door: 0xc6aca1, garage: false, blank: 1, bare: true, fascia: 0x8a5a4f,
        slabs: [[0.7, 1.55, 2.05, 0.95, 0.03, 0xefece6], [0.79, 1.46, 1.96, 0.77, 0.05, 0x5d6872],
        [0.79, 1.46, 1.6, 0.05, 0.07, 0xefece6, 0.03], [0.75, 1.4, 5, 1.1, 0.03, 0xefece6], [0.84, 1.31, 4.91, 0.92, 0.05, 0x5d6872],
        [0.84, 1.31, 4.47, 0.05, 0.07, 0xefece6, 0.03], [0, 3.1, 0, 0.1, 0.06, 0x94655a, 0.3]] }, 1, 1)],
    [-6919.52,
      box({ wall: 0xc6aca1, trim: 0xefece6, door: 0xc6aca1, garage: false, blank: 1, bare: true, drop: 0.3, fascia: 0x8a5a4f,
        tile: 0x94655a, storey: 5.5, mansards: [[0.9, 5.3, 0, 0.9, 1.6, 0.35, 3]],
        turrets: [[0, 0.15, 1.12, -0.6, 0.85, 0xc6aca1, [0.45, 2.35, 1.05]]],
      rounds: [[3.25, 2.4, 1.7, 1.6, 0.5, 0x5d6872, 0xefece6]],
      battens: [[2.67, 4.68, 0.14, 0xefece6, 3.5, 1, 0.75], [3.17, 3.53, 0.36, 0xefece6, 4.81, 0.92, 0.07]],
      slabs: [[-13.36, 5.09, 0.2, 0.5, -1.7, 0xc6aca1, 0.16], [-1.5, 1.3, 3.4, 1.05, 1.75, 0xd3c5bd, 0.16],
        [-1.6, -1.44, 3.4, 1.05, 1.7, 0xd3c5bd, 1.4], [-1.05, -0.5, 3.17, 0.55, 1.77, 0xe2d6cc], [-0.9, -0.65, 3.02, 0.25, 1.79, 0xa8938a],
        [-0.35, 0.2, 3.17, 0.55, 1.77, 0xe2d6cc], [-0.2, 0.05, 3.02, 0.25, 1.79, 0xa8938a], [0.35, 0.9, 3.17, 0.55, 1.77, 0xe2d6cc],
        [0.5, 0.75, 3.02, 0.25, 1.79, 0xa8938a], [-1.5, 1.3, 3.55, 0.15, 1.75, 0xc6aca1, 1.6], [-1.5, 1.3, 5.8, 2.25, 1.6, 0xc6aca1, 0.16],
        [2.6, 4.75, 3.58, 0.08, 0.75, 0xefece6, 0.75], [2.6, 4.75, 2.55, 0.05, 0.75, 0xefece6, 0.05],
        [2.6, 2.64, 2.55, 0.05, 0.75, 0xefece6, 0.75], [4.71, 4.75, 2.55, 0.05, 0.75, 0xefece6, 0.75],
        [2.9, 3.8, 4.9, 1.1, 0.03, 0xefece6], [2.99, 3.71, 4.81, 0.92, 0.05, 0x5d6872], [2.99, 3.71, 4.38, 0.05, 0.07, 0xefece6, 0.03],
        [4.35, 5.05, 5.7, 7.2, 0.5, 0xc6aca1, 1], [4.25, 5.05, -1.3, 0.2, 0.6, 0xc6aca1, 1.2],
        [4.5, 4.72, -1.5, 0.45, 0.35, 0x8c5f54, 0.24], [4.8, 5.02, -1.5, 0.45, 0.35, 0x8c5f54, 0.24]],
      struts: [[4.78, -0.25, 4.62, -0.1, 0.52, 0x8d7a70, 0.05], [4.62, -0.1, 4.8, 0.25, 0.52, 0x8d7a70, 0.05],
        [4.8, 0.25, 4.62, 0.45, 0.52, 0x8d7a70, 0.05]], hedges: [[-1.7, 1.6, 2.3, 1.1]], plants: [1.95] }, 1, 1)],
    [-6924.58,
      box({ wall: 0xc6aca1, trim: 0xefece6, door: 0xc6aca1, garage: false, blank: 1, bare: true, drop: 0.6, fascia: 0x8a5a4f,
        tile: 0x94655a, rake: 0x94655a, storey: 5.7, jut: [0, 7.9], saddle: [0, 7.9, 3.3, 2.2, 0],
        rounds: [[3.58, 2.9, 3.15, 4, 3.2, 0xad968c], [3.65, 2.75, 2.8, 3.05, 1.7, 0x5d6872, 0xefece6]], plants: [4.4, 6.9],
      battens: [[1.6, 5.1, 0.19, 0xefece6, 2.95, 0.85, 0.95], [2.98, 4.12, 0.57, 0xefece6, 4.61, 0.92, 0.41]],
      slabs: [[0.01, 10.9, 0.4, 1, -3.3, 0xc6aca1, 0.16], [0, 1.5, 5.8, 8.2, 0.75, 0xc6aca1, 1.5],
        [-0.05, 1.55, -2.4, 0.2, 0.8, 0xc6aca1, 1.6], [0.4, 0.62, -2.6, 0.45, 0.4, 0x8c5f54, 0.24],
        [0.9, 1.12, -2.6, 0.45, 0.4, 0x8c5f54, 0.24], [1.5, 5.2, 3.03, 0.08, 0.95, 0xefece6, 0.95],
        [1.5, 5.2, 2.15, 0.05, 0.95, 0xefece6, 0.05], [1.5, 1.54, 2.15, 0.05, 0.95, 0xefece6, 0.95],
        [5.16, 5.2, 2.15, 0.05, 0.95, 0xefece6, 0.95], [2.6, 4.5, 4.7, 1.1, 0.37, 0xefece6], [2.69, 4.41, 4.61, 0.92, 0.39, 0x5d6872],
        [2.69, 4.41, 4.18, 0.05, 0.41, 0xefece6, 0.03]] }, 1, 1)],
    [-6923.84,
      box({ wall: 0xc6aca1, trim: 0xefece6, door: 0xc6aca1, garage: false, blank: 1, bare: true, drop: 0.45, fascia: 0x8a5a4f,
        slabs: [[0.25, 2.35, 2.45, 1.35, 0.03, 0xefece6], [0.34, 2.26, 2.36, 1.17, 0.05, 0x5d6872],
        [0.34, 2.26, 1.8, 0.05, 0.07, 0xefece6, 0.03], [0.15, 2.45, 1.05, 0.2, 0.08, 0xefece6], [0.75, 1.75, 4.9, 1, 0.03, 0xefece6],
        [0.84, 1.66, 4.81, 0.82, 0.05, 0x5d6872], [0.84, 1.66, 4.42, 0.05, 0.07, 0xefece6, 0.03],
        [0, 2.9, 0.05, 0.12, 0.1, 0xbaa196, 0.3]] }, 1, 1)],
    [-6912.31, low(0xc6aca1, 5, 0.4)],
    [-6925.45, low(0xc6aca1, 3, 0.45)],
    [-6924.13, low(0xc6aca1, -1.6, 0.45)],
    [-6906.78, low(0xc6aca1, 1.7, 0.4)],
    [-6916.09, side(0xc6aca1)],
  ],
  // 3090 at the corner of Eucalyptus Drive: a round tiled tower over the gated door between two gables, and white lions at the steps.
  '0026046': [
    [-6938.53,
      box({ wall: 0xcdcfd1, trim: 0xeeeeec, door: 0xcdcfd1, garage: false, blank: 1, bare: true, drop: 0.5, tile: 0x94655a, rake: 0x94655a,
        storey: 5.7, jut: [0, 4.6], saddle: [0, 4.6, 3.4, 1.5, 0], rounds: [[2.8, 2.7, 1.4, 1.75, 0.7, 0xb4b7bb]],
      battens: [[2.09, 3.51, 0.18, 0x2a2a2c, 2.7, 0.8, 0.75]],
      slabs: [[0.1, 11.08, 0.6, 1.1, -3.4, 0xcdcfd1, 0.16], [0.5, 1.4, 1.4, 0.25, 0.8, 0x94655a, 0.45],
        [2, 3.6, 2.78, 0.08, 0.75, 0x2a2a2c, 0.75], [2, 3.6, 1.95, 0.05, 0.75, 0x2a2a2c, 0.05],
        [2, 2.04, 1.95, 0.05, 0.75, 0x2a2a2c, 0.75], [3.56, 3.6, 1.95, 0.05, 0.75, 0x2a2a2c, 0.75], [4.3, 7, 3.1, 0.3, 2.3, 0xcdcfd1]],
      turrets: [[5.65, 0.1, 1.28, -1.2, 0.95, 0xcdcfd1, [0.52, 2.8, 1.15]]], struts: [[5.65, -2.1, 5.65, -3, 0.1, 0x5a5a5c, 0.05]],
      plants: [1, 3, 3.9] }, 1, 1)],
    [-6940.41,
      box({ wall: 0xcdcfd1, trim: 0xeeeeec, door: 0xcdcfd1, garage: false, blank: 1, bare: true, drop: 0.5, tile: 0x94655a, rake: 0x94655a,
        storey: 5.7, fill: [[-2.05, 0, 1.6, 0]], jut: [-2.05, 1.9], saddle: [-2.05, 1.9, 3.6, 1.35, 0],
        rounds: [[-0.1, 2.45, 1.7, 2, 0.8, 0xb0b6ba, 0xeeeeec]],
      slabs: [[-3.4, -2.3, 6, 3.1, 1.6, 0xa8615a, 1.6], [-2.3, -2.1, 6, 2.91, 1.6, 0xa8615a, 1.2],
        [-2.1, -1.9, 6, 2.73, 1.6, 0xa8615a, 1.2], [-1.9, -1.7, 6, 2.54, 1.6, 0xa8615a, 1.2], [-1.7, -1.5, 6, 2.35, 1.6, 0xa8615a, 1.2],
        [-1.5, -1.3, 6, 2.17, 1.6, 0xa8615a, 1.2], [-1.3, -1.1, 6, 1.98, 1.6, 0xa8615a, 1.2], [-1.1, -0.9, 6, 1.79, 1.6, 0xa8615a, 1.2],
        [-0.9, -0.7, 6, 1.61, 1.6, 0xa8615a, 1.2], [-0.7, -0.5, 6, 1.42, 1.6, 0xa8615a, 1.2], [-0.5, -0.3, 6, 1.23, 1.6, 0xa8615a, 1.2],
        [-0.3, -0.1, 6, 1.05, 1.6, 0xa8615a, 1.2], [-0.1, 0.1, 6, 0.86, 1.6, 0xa8615a, 1.2], [0.1, 0.3, 6, 0.67, 1.6, 0xa8615a, 1.2],
        [0.3, 0.5, 6, 0.49, 1.6, 0xa8615a, 1.2], [-3.4, -2.3, 6, 3.05, 1.7, 0xcdcfd1, 0.18], [-2.3, -1.95, 6, 2.82, 1.7, 0xcdcfd1, 0.18],
        [-1.95, -1.6, 6, 2.43, 1.7, 0xcdcfd1, 0.18], [-1.6, -1.25, 6, 2.04, 1.7, 0xcdcfd1, 0.18],
        [-1.25, -0.9, 6, 1.66, 1.7, 0xcdcfd1, 0.18], [-1.3, -0.7, 5.8, 0.55, 2.3, 0xb8ae9e, 0.7],
        [-1.2, -0.8, 5.25, 0.65, 2.25, 0xeeeeec, 0.5], [1.1, 1.7, 5.8, 0.55, 2.3, 0xb8ae9e, 0.7],
        [1.2, 1.6, 5.25, 0.65, 2.25, 0xeeeeec, 0.5]],
      struts: [[-2.3, 1.9, 0.6, 4.4, 1.6, 0x2a2a2c, 0.05], [0.6, 5.4, 0.6, 4.4, 1.6, 0x2a2a2c, 0.05],
        [-0.9, 4, -0.9, 3.1, 1.6, 0x2a2a2c, 0.04]], plants: [-3.9, 1.9] }, 1, 1)],
    [-6940.65,
      box({ wall: 0xcdcfd1, trim: 0xeeeeec, door: 0xcdcfd1, garage: false, blank: 1, bare: true, drop: 0.4, tile: 0x94655a, storey: 5.8,
        mansards: [[-0.1, 10.6, 0, 0.7, 1.6, 0.3, 3]],
      battens: [[2.8, 3.7, 0.22, 0x969da2, 4.11, 0.77, 0.07], [8.52, 9.18, 0.66, 0xeeeeec, 4.11, 0.67, 0.07]],
      slabs: [[0.75, 1.75, 2.15, 1.45, 0.03, 0xeeeeec], [0.84, 1.66, 2.06, 1.27, 0.05, 0x8d949a],
        [0.84, 1.66, 1.45, 0.05, 0.07, 0xeeeeec, 0.03], [4.4, 5.3, 2.15, 1.45, 0.03, 0xeeeeec], [4.49, 5.21, 2.06, 1.27, 0.05, 0x8d949a],
        [4.49, 5.21, 1.45, 0.05, 0.07, 0xeeeeec, 0.03], [6.2, 10.3, 2.7, 2.65, 0.55, 0xcdcfd1], [6.3, 6.75, 2.1, 1.4, 0.57, 0xeeeeec],
        [6.39, 6.66, 2.01, 1.22, 0.59, 0x8d949a], [6.39, 6.66, 1.43, 0.05, 0.6, 0xeeeeec, 0.03], [7.05, 8.75, 2.15, 1.5, 0.57, 0xeeeeec],
        [7.14, 8.66, 2.06, 1.32, 0.59, 0x5d6872], [7.14, 8.66, 1.43, 0.05, 0.6, 0xeeeeec, 0.03], [9.2, 10, 2.1, 1.4, 0.57, 0xeeeeec],
        [9.29, 9.91, 2.01, 1.22, 0.59, 0x8d949a], [9.29, 9.91, 1.43, 0.05, 0.6, 0xeeeeec, 0.03], [2.6, 3.9, 4.2, 0.95, 0.03, 0x969da2],
        [2.69, 3.81, 4.11, 0.77, 0.05, 0x5d6872], [5.9, 10.3, 3.15, 0.13, 0.95, 0x6e7072], [6.1, 6.6, 5.5, 2.1, 0.05, 0xeeeeec],
        [6.65, 7.6, 5.8, 2.45, 0.05, 0x3c3a3a], [8.1, 9.6, 4.2, 0.85, 0.03, 0xeeeeec], [8.19, 9.51, 4.11, 0.67, 0.05, 0x5d6872]],
        hedges: [[1.3, 10.2, 2.2, 1]], plants: [0.6] }, 1, 1)],
    [-6929.47,
      box({ wall: 0xcdcfd1, trim: 0xeeeeec, door: 0xcdcfd1, garage: false, blank: 1, bare: true,
        slabs: [[1.9, 2.8, 2.5, 1.3, 0.03, 0xeeeeec], [1.99, 2.71, 2.41, 1.12, 0.05, 0x8d949a],
        [1.99, 2.71, 1.88, 0.05, 0.07, 0xeeeeec, 0.03], [0.9, 2.9, 4.3, 0.55, 0.03, 0xeeeeec], [0.99, 2.81, 4.21, 0.37, 0.05, 0x5d6872],
        [-0.1, 6.9, 0.05, 0.1, 0.05, 0xc2c4c6, 0.3]], hedges: [[0, 6.5, 2.2, 1.5]] }, 1, 1)],
    [-6921.52, low(0xcdcfd1, 3.4, 0.5)],
    [-6939.23, low(0xcdcfd1, 3, 6.3)],
  ],
  // 2801 Ocean Avenue at 20th Avenue: two storeys under a gabled roof, a pedimented door, gabled dormers over the outer windows, and a garage wing.
  '0049198': [
    [-6871.15,
      box({ wall: 0xefeeea, trim: 0xe2d4cb, door: 0xefeeea, garage: false, blank: 1, bare: true, end: 0xefeeea, tile: 0x5e5a58,
        storey: 5.7, saddle: [-0.3, 13.4, 8.2, 1.6, 0, true],
      battens: [[2.39, 2.71, 0.32, 0x3a3634, 1.61, 1.17, 0.18], [6.33, 6.67, 0.34, 0x3a3634, 1.41, 0.82, 0.09],
        [10.36, 10.7, 0.34, 0x3a3634, 1.61, 1.17, 0.18], [2.29, 2.92, 0.31, 0x3a3634, 4.76, 1.47, 0.08],
        [11.08, 11.77, 0.35, 0x3a3634, 4.76, 1.52, 0.08]],
      slabs: [[0, 13.06, 1.8, 1.8, 0.03, 0xddd0c6], [0, 13.06, 1.92, 0.14, 0.07, 0xd2c2b6], [-0.1, 13.16, 0.15, 0.15, 0.3, 0xe6ddd6, 0.3],
        [1.89, 3.26, 0.3, 0.55, 0.12, 0xefeeea, 1], [2.19, 2.96, -0.25, 0.2, 0.12, 0xefeeea, 0.8],
        [9.84, 11.22, 0.3, 0.55, 0.12, 0xefeeea, 1], [10.15, 10.91, -0.25, 0.2, 0.12, 0xefeeea, 0.8],
        [2.14, 2.96, 1.7, 1.35, 0.14, 0x3a3634], [2.23, 2.87, 1.61, 1.17, 0.16, 0x5d6872], [2.23, 2.87, 1.25, 0.05, 0.18, 0x3a3634, 0.03],
        [2.23, 2.87, 0.85, 0.05, 0.18, 0x3a3634, 0.03], [6.07, 6.94, 1.5, 1, 0.05, 0x3a3634], [6.16, 6.85, 1.41, 0.82, 0.07, 0x5d6872],
        [10.1, 10.96, 1.7, 1.35, 0.14, 0x3a3634], [10.19, 10.88, 1.61, 1.17, 0.16, 0x5d6872],
        [10.19, 10.88, 1.25, 0.05, 0.18, 0x3a3634, 0.03], [10.19, 10.88, 0.85, 0.05, 0.18, 0x3a3634, 0.03],
        [5.56, 6.02, 1.5, 1, 0.06, 0xd2c2b6], [6.99, 7.45, 1.5, 1, 0.06, 0xd2c2b6],
        [2.04, 3.16, 4.85, 1.65, 0.04, 0x3a3634], [2.13, 3.07, 4.76, 1.47, 0.06, 0x5d6872], [2.13, 3.07, 4.42, 0.05, 0.08, 0x3a3634, 0.03],
        [2.13, 3.07, 4.05, 0.05, 0.08, 0x3a3634, 0.03], [2.13, 3.07, 3.68, 0.05, 0.08, 0x3a3634, 0.03],
        [1.27, 1.99, 4.9, 1.75, 0.06, 0xd2c2b6], [3.21, 3.93, 4.9, 1.75, 0.06, 0xd2c2b6], [10.81, 12.04, 4.85, 1.7, 0.04, 0x3a3634],
        [10.9, 11.95, 4.76, 1.52, 0.06, 0x5d6872], [10.9, 11.95, 4.41, 0.05, 0.08, 0x3a3634, 0.03],
        [10.9, 11.95, 4.03, 0.05, 0.08, 0x3a3634, 0.03], [10.9, 11.95, 3.65, 0.05, 0.08, 0x3a3634, 0.03],
        [10.05, 10.76, 4.9, 1.8, 0.06, 0xd2c2b6], [12.09, 12.8, 4.9, 1.8, 0.06, 0xd2c2b6],
        [5.51, 7.24, 5.65, 2.95, 0.1, 0xdcc9be], [5.1, 7.65, 2.75, 0.15, 0.3, 0xd2bfb3], [5.51, 7.24, 2.6, 0.25, 0.2, 0xdcc9be],
        [5.97, 6.99, 5.5, 2.25, 0.12, 0xf4f3f0], [5.66, 5.9, 5.3, 2, 0.12, 0x5d6872], [6.12, 6.83, 3.65, 0.2, 0.14, 0x4a5058],
        [5.1, 7.55, 6.3, 0.65, 1, 0xb4b2ae], [5.2, 7.45, 6.3, 0.45, 1.35, 0xb4b2ae], [5.3, 7.34, 6.3, 0.25, 1.7, 0xb4b2ae],
        [8.57, 9.13, 4.2, 1.05, 0.05, 0xdedad4], [11.73, 12.55, 0, 1.15, -1.3, 0xe6ddd6, 0.6],
        [2.06, 3.1, -0.2, 0.12, 0.12, 0xefeeea, 0.9], [2.24, 2.92, -0.32, 0.12, 0.12, 0xefeeea, 0.7],
        [2.42, 2.74, -0.44, 0.12, 0.12, 0xefeeea, 0.5], [10.02, 11.06, -0.2, 0.12, 0.12, 0xefeeea, 0.9],
        [10.2, 10.87, -0.32, 0.12, 0.12, 0xefeeea, 0.7], [10.37, 10.7, -0.44, 0.12, 0.12, 0xefeeea, 0.5]],
      discs: [[8.73, -4.02, 0.09, 0.09, 0.06, 0x4a4a4c], [8.97, -4.02, 0.09, 0.09, 0.06, 0x4a4a4c],
        [8.73, -3.79, 0.09, 0.09, 0.06, 0x4a4a4c], [8.97, -3.79, 0.09, 0.09, 0.06, 0x4a4a4c], [8.73, -3.56, 0.09, 0.09, 0.06, 0x4a4a4c],
        [8.97, -3.56, 0.09, 0.09, 0.06, 0x4a4a4c], [8.73, -3.33, 0.09, 0.09, 0.06, 0x4a4a4c], [8.97, -3.33, 0.09, 0.09, 0.06, 0x4a4a4c]],
      struts: [[1.73, -0.15, 2.58, -0.65, 0.14, 0x5e5a58, 0.13], [2.58, -0.65, 3.42, -0.15, 0.14, 0x5e5a58, 0.13],
        [9.69, -0.15, 10.54, -0.65, 0.14, 0x5e5a58, 0.13], [10.54, -0.65, 11.37, -0.15, 0.14, 0x5e5a58, 0.13],
        [5, 2.65, 6.38, 2.1, 0.25, 0xd2bfb3, 0.13], [6.38, 2.1, 7.75, 2.65, 0.25, 0xd2bfb3, 0.13]],
        hedges: [[0.2, 4.9, 0.8, 0.9], [7.6, 12.6, 0.8, 0.9]], plants: [3.88, 8.06] }, 1, 1)],
    [-6884.29,
      box({ wall: 0xddd0c6, trim: 0xefeeea, door: 0xddd0c6, garage: false, blank: 1, bare: true, drop: 1.15, tile: 0x5e5a58, storey: 2.95,
        mansards: [[0, 6.1, 0, 0.9, 2.2, 0.35, 7.1, -1]],
      battens: [[3.29, 3.8, 0.51, 0x3a3634, 1.66, 1.02, 0.08]],
      slabs: [[0, 5.78, 5.15, 2.95, 0.03, 0xefeeea], [0, 5.78, 2.25, 0.12, 0.06, 0xd2c2b6], [2.94, 4.14, 1.75, 1.2, 0.04, 0x3a3634],
        [3.03, 4.05, 1.66, 1.02, 0.06, 0x5d6872], [3.03, 4.05, 1.34, 0.05, 0.08, 0x3a3634, 0.03],
        [3.03, 4.05, 1, 0.05, 0.08, 0x3a3634, 0.03], [2.29, 2.89, 1.75, 1.2, 0.06, 0xcfc0b4], [4.2, 4.8, 1.75, 1.2, 0.06, 0xcfc0b4],
        [0.76, 3.11, 5.15, 2.05, 0.05, 0xd8cfc6], [0.87, 3, 5.15, 1.95, 0.07, 0xc4b9ad], [3.22, 5.56, 5.15, 2.05, 0.05, 0xd8cfc6],
        [3.32, 5.45, 5.15, 1.95, 0.07, 0xc4b9ad]] }, 1, 1)],
    [-6871.93,
      box({ wall: 0xefeeea, trim: 0xe2d4cb, door: 0xefeeea, garage: false, blank: 1, bare: true,
        slabs: [[1.09, 2.18, 1.7, 1.25, 0.04, 0x3a3634], [1.18, 2.09, 1.61, 1.07, 0.06, 0x5d6872], [0.98, 2.29, 4.8, 1.6, 0.04, 0x3a3634],
        [1.07, 2.2, 4.71, 1.42, 0.06, 0x5d6872], [0, 5.12, 1.92, 0.14, 0.05, 0xd2c2b6], [3.16, 4.69, 6.2, 8.2, 0.32, 0xefeeea, 0.9],
        [3.11, 4.74, -2, 0.15, 0.37, 0xd8d6d0, 1], [3.82, 4.09, -2.15, 0.25, 0.1, 0x4a4846, 0.3]], hedges: [[0.2, 4.5, 0.8, 0.8]] }, 1, 1)],
    [-6870.96,
      box({ wall: 0xefeeea, trim: 0xe2d4cb, door: 0xefeeea, garage: false, blank: 1, bare: true,
        slabs: [[0.65, 1.64, 1.7, 1.25, 0.04, 0x3a3634], [0.74, 1.54, 1.61, 1.07, 0.06, 0x5d6872], [0.55, 1.74, 4.8, 1.6, 0.04, 0x3a3634],
        [0.64, 1.65, 4.71, 1.42, 0.06, 0x5d6872], [0, 3.16, 1.92, 0.14, 0.05, 0xd2c2b6]] }, 1, 1)],
    [-6884.17, low(0xefeeea, 3, 1.15)],
    [-6890.1, low(0xefeeea, 8, 1.15)],
    [-6890.75, low(0xefeeea, 7, 1.15)],
    [-6884.85, side(0xefeeea)],
    [-6876.59, side(0xefeeea)],
  ],
  // 3007: round-headed dormers in a slate roof, French windows behind iron rails, quoins, and a stair to the side door.
  '0041991': [
    [-6873.17,
      box({ wall: 0xc9c6b5, trim: 0xe8e8e2, door: 0xc9c6b5, garage: false, blank: 1, bare: true, drop: 0.61, tile: 0x6a6d6e, storey: 4.68,
        mansards: [[-0.35, 7.55, 0, 1.5, 1.5, 0.35, 4.1]], alley: [7.25, 8.3, 0xa39f92, 0.3], arches: [[2.75, 1.5, 0.9], [6.1, 1.5, 0.9]],
      battens: [[2.57, 2.93, 0.36, 0xe8e8e2, 0.95, 1.13, 0.29], [5.89, 6.3, 0.41, 0xe8e8e2, 0.95, 1.13, 0.29],
        [2.29, 2.71, 0.41, 0xe8e8e2, 4.59, 1.8, 0.08], [2.23, 2.77, 0.27, 0xe8e8e2, 2.57, 0.32, 0.08],
        [5.69, 6.31, 0.61, 0xe8e8e2, 4.59, 1.8, 0.08], [5.54, 6.46, 0.31, 0xe8e8e2, 2.57, 0.32, 0.08],
        [1.87, 3.33, 0.15, 0x2a2a2c, 4.73, 0.77, 0.35], [5.17, 7.23, 0.15, 0x2a2a2c, 4.73, 0.77, 0.35]],
      slabs: [[-0.03, 7.17, 0.14, 0.75, -4, 0xc9c6b5, 0.16], [1.95, 3.55, 1.22, 1.21, 0.22, 0xc9c6b5],
        [5.3, 6.9, 1.22, 1.21, 0.22, 0xc9c6b5], [2.3, 3.2, 1.04, 1.31, 0.25, 0xe8e8e2], [2.39, 3.11, 0.95, 1.13, 0.27, 0x8d949a],
        [2.39, 3.11, 0.6, 0.05, 0.29, 0xe8e8e2, 0.03], [2.39, 3.11, 0.22, 0.05, 0.29, 0xe8e8e2, 0.03],
        [5.6, 6.6, 1.04, 1.31, 0.25, 0xe8e8e2], [5.69, 6.51, 0.95, 1.13, 0.27, 0x8d949a], [5.69, 6.51, 0.6, 0.05, 0.29, 0xe8e8e2, 0.03],
        [5.69, 6.51, 0.22, 0.05, 0.29, 0xe8e8e2, 0.03], [2.2, 3.3, 1.17, 0.13, 0.3, 0xdcdcd4], [5.5, 6.7, 1.17, 0.13, 0.3, 0xdcdcd4],
        [0, 8, 1.62, 0.13, 0.07, 0xdcdcd4], [0, 8, 4.86, 0.14, 0.06, 0xdcdcd4],
        [2, 3, 4.68, 1.98, 0.04, 0xe8e8e2], [2.09, 2.91, 4.59, 1.8, 0.06, 0x8d949a], [2.09, 2.91, 4.17, 0.05, 0.08, 0xe8e8e2, 0.03],
        [2.09, 2.91, 3.72, 0.05, 0.08, 0xe8e8e2, 0.03], [2.09, 2.91, 3.27, 0.05, 0.08, 0xe8e8e2, 0.03], [2, 3, 2.66, 0.5, 0.04, 0xe8e8e2],
        [2.09, 2.91, 2.57, 0.32, 0.06, 0x8d949a], [5.3, 6.7, 4.68, 1.98, 0.04, 0xe8e8e2], [5.39, 6.61, 4.59, 1.8, 0.06, 0x8d949a],
        [5.39, 6.61, 4.17, 0.05, 0.08, 0xe8e8e2, 0.03], [5.39, 6.61, 3.72, 0.05, 0.08, 0xe8e8e2, 0.03],
        [5.39, 6.61, 3.27, 0.05, 0.08, 0xe8e8e2, 0.03], [5.3, 6.7, 2.66, 0.5, 0.04, 0xe8e8e2], [5.39, 6.61, 2.57, 0.32, 0.06, 0x8d949a],
        [2.4, 2.6, 2.16, 0.23, 0.1, 0xdcdcd4], [5.9, 6.1, 2.16, 0.23, 0.1, 0xdcdcd4],
        [1.8, 3.4, 4.81, 0.08, 0.35, 0x2a2a2c, 0.35], [1.8, 3.4, 4.01, 0.05, 0.35, 0x2a2a2c, 0.05],
        [1.8, 1.84, 4.01, 0.05, 0.35, 0x2a2a2c, 0.35], [3.36, 3.4, 4.01, 0.05, 0.35, 0x2a2a2c, 0.35],
        [5.1, 7.3, 4.81, 0.08, 0.35, 0x2a2a2c, 0.35], [5.1, 7.3, 4.01, 0.05, 0.35, 0x2a2a2c, 0.05],
        [5.1, 5.14, 4.01, 0.05, 0.35, 0x2a2a2c, 0.35], [7.26, 7.3, 4.01, 0.05, 0.35, 0x2a2a2c, 0.35],
        [0.2, 0.66, 1.88, 0.36, 0.05, 0xd8d8d0], [0.2, 0.5, 2.28, 0.36, 0.05, 0xd8d8d0], [0.2, 0.66, 2.68, 0.36, 0.05, 0xd8d8d0],
        [0.2, 0.5, 3.08, 0.36, 0.05, 0xd8d8d0], [0.2, 0.66, 3.48, 0.36, 0.05, 0xd8d8d0], [0.2, 0.5, 3.88, 0.36, 0.05, 0xd8d8d0],
        [0.2, 0.66, 4.28, 0.36, 0.05, 0xd8d8d0], [0.2, 0.5, 4.68, 0.36, 0.05, 0xd8d8d0], [6.59, 7.05, 1.88, 0.36, 0.05, 0xd8d8d0],
        [6.75, 7.05, 2.28, 0.36, 0.05, 0xd8d8d0], [6.59, 7.05, 2.68, 0.36, 0.05, 0xd8d8d0], [6.75, 7.05, 3.08, 0.36, 0.05, 0xd8d8d0],
        [6.59, 7.05, 3.48, 0.36, 0.05, 0xd8d8d0], [6.75, 7.05, 3.88, 0.36, 0.05, 0xd8d8d0], [6.59, 7.05, 4.28, 0.36, 0.05, 0xd8d8d0],
        [6.75, 7.05, 4.68, 0.36, 0.05, 0xd8d8d0], [-0.8, 0.25, 5.99, 7.56, -0.3, 0xc9c6b5, 0.8],
        [-0.9, 0.35, -1.57, 0.14, -0.2, 0xd8d8d0, 1], [-0.7, 0.15, -1.71, 0.27, -0.35, 0xc9c6b5, 0.7]],
      struts: [[1.95, 0.03, 3.55, 0.03, 0.3, 0xe8e8e2, 0.1], [5.3, 0.03, 6.9, 0.03, 0.3, 0xe8e8e2, 0.1]], hedges: [[-0.5, 7.6, 1.6, 0.6]],
      plants: [1.6] }, 1, 1)],
    [-6877.76, low(0xc9c6b5, 4, 0.62)],
    [-6872.33, low(0xc9c6b5, -4, 0.62)],
    [-6876.82, side(0xc9c6b5)],
    [-6891.32, side(0xc9c6b5)],
  ],
  // 3015: a wide window under a shallow tiled roof, a chimney with a tiled gable on top, and brick steps back to the side door.
  '0043444': [
    [-6873.92,
      box({ wall: 0xd9d5c4, trim: 0xf1efe8, door: 0xd9d5c4, garage: false, blank: 1, bare: true, tile: 0x94655a, storey: 3.4,
        mansards: [[-0.4, 7, 0, 0.55, 1.6, 0.4, 3.6], [7.6, 8.9, 1.25, 0.45, 0.4, -3.1, 6]], alley: [7.7, 8.75, 0x94695c, -0.2],
      battens: [[0.95, 2.4, 0.72, 0xf1efe8, 2.46, 1.97, 0.08], [1.51, 2.14, 0.63, 0xf1efe8, 4.91, 1.12, 0.08],
        [3.66, 4.29, 0.64, 0xf1efe8, 4.91, 1.12, 0.08]],
      slabs: [[-0.35, 6.7, 0.08, 0.1, 0.35, 0xdedcd6, 0.3], [0.5, 2.85, 2.55, 2.15, 0.04, 0xf1efe8],
        [0.59, 2.76, 2.46, 1.97, 0.06, 0x6d767e], [0.6, 2.75, 0.95, 0.07, 0.08, 0xf1efe8], [0.4, 2.95, 2.65, 0.12, 0.1, 0xf1efe8],
        [4.8, 5.35, 2, 0.95, 0.04, 0xf1efe8], [4.89, 5.26, 1.91, 0.77, 0.06, 0x6d767e], [4.72, 5.43, 2.08, 0.1, 0.1, 0xf1efe8],
        [0, 5, 3.52, 0.12, 0.12, 0xcbc6b4], [5, 7.7, 3.6, 0.12, 0.06, 0xcbc6b4],
        [1.1, 2.55, 5, 1.3, 0.04, 0xf1efe8], [1.19, 2.46, 4.91, 1.12, 0.06, 0x8d949a], [3.25, 4.7, 5, 1.3, 0.04, 0xf1efe8],
        [3.34, 4.61, 4.91, 1.12, 0.06, 0x8d949a], [6.55, 7.5, 5.6, 7.05, 0.1, 0xd9d5c4, 0.9],
        [6.45, 7.6, -1.05, 0.15, 0.18, 0xcdc8b6, 1.05], [6.45, 7.6, -1.3, 0.15, 0.18, 0xcdc8b6, 1.05],
        [6.7, 7.35, -1.45, 0.3, 0, 0x4a413c, 0.7], [6.55, 6.7, -1.45, 0.3, 0.05, 0xd9d5c4, 0.8],
        [7.35, 7.5, -1.45, 0.3, 0.05, 0xd9d5c4, 0.8]],
      struts: [[6.35, -1.65, 7.03, -2.1, 0.05, 0x94655a, 0.17], [7.03, -2.1, 7.7, -1.65, 0.05, 0x94655a, 0.17],
        [6.35, -1.65, 7.03, -2.1, -0.6, 0x94655a, 0.17], [7.03, -2.1, 7.7, -1.65, -0.6, 0x94655a, 0.17]], plants: [0.1, 6.4] }, 1, 1)],
    [-6876.76, side(0xd9d5c4)],
    [-6891.39, side(0xd9d5c4)],
  ],
  // 3021: grey-green boards under a tall brown roof, a corner window in the part that oversails, and an anchor on the chimney.
  '0044586': [
    [-6875.42,
      box({ wall: 0x9aa18f, trim: 0x4a4540, door: 0x9aa18f, garage: false, blank: 1, bare: true, tile: 0x5c544c, storey: 3.32,
        mansards: [[-0.35, 7.5, 0, 2.35, 1.35, 0.35, 5.5], [-0.3, 4.4, 0, 1.75, 1.05, 1.05, 1], [7.2, 9.2, 1.32, 1.5, 0.8, -3.5, 7]],
        alley: [7.2, 8.6, 0x8a8f88, 0.2],
      battens: [[0.5, 1.83, 0.66, 0x4a4540, 2.58, 2.27, 0.81], [5.02, 5.38, 0.36, 0x4a4540, 1.53, 0.82, 0.08]],
      slabs: [[0, 4.25, 3.42, 3.42, 0.75, 0x9aa18f], [0.08, 2.25, 2.67, 2.45, 0.77, 0x4a4540], [0.17, 2.16, 2.58, 2.27, 0.79, 0x5d6872],
        [0.17, 2.16, 1.85, 0.05, 0.81, 0x4a4540, 0.03], [0.17, 2.16, 1.09, 0.05, 0.81, 0x4a4540, 0.03],
        [0, 2.35, 2.77, 0.12, 0.85, 0x4a4540], [3, 4.3, 3.42, 5.45, 0.95, 0x9aa18f, 1.3], [2.95, 4.35, -1.93, 0.55, 1, 0x5c544c, 1.4],
        [2.9, 4.4, 3.57, 0.17, 0.9, 0x8d9483], [3.05, 4.25, 3.74, 0.17, 0.65, 0x8d9483], [3.2, 4.1, 3.92, 0.18, 0.4, 0x8d9483],
        [0.23, 0.37, 3.57, 0.18, 0.7, 0x5a5850], [0.78, 0.92, 3.57, 0.18, 0.7, 0x5a5850], [1.33, 1.47, 3.57, 0.18, 0.7, 0x5a5850],
        [1.88, 2.02, 3.57, 0.18, 0.7, 0x5a5850], [2.43, 2.57, 3.57, 0.18, 0.7, 0x5a5850],
        [1.3, 2.25, 4.82, 1.05, 0.04, 0x4a4540], [1.39, 2.16, 4.73, 0.87, 0.06, 0x5d6872], [4.75, 5.65, 1.62, 1, 0.04, 0x4a4540],
        [4.84, 5.56, 1.53, 0.82, 0.06, 0x5d6872], [4.84, 5.56, 1.15, 0.05, 0.08, 0x4a4540, 0.03], [4.3, 7.2, 2.57, 0.12, 0.05, 0x8d9483],
        [4.53, 4.57, 2.45, 2.4, 0.025, 0x858c7b], [4.94, 4.98, 2.45, 2.4, 0.025, 0x858c7b], [5.35, 5.39, 2.45, 2.4, 0.025, 0x858c7b],
        [5.76, 5.79, 2.45, 2.4, 0.025, 0x858c7b], [6.16, 6.2, 2.45, 2.4, 0.025, 0x858c7b], [6.57, 6.61, 2.45, 2.4, 0.025, 0x858c7b],
        [6.98, 7.02, 2.45, 2.4, 0.025, 0x858c7b], [4.3, 7.2, 2.75, 0.03, 0.02, 0x8d9483], [4.3, 7.2, 2.93, 0.03, 0.02, 0x8d9483],
        [4.3, 7.2, 3.11, 0.03, 0.02, 0x8d9483], [4.3, 7.2, 3.29, 0.03, 0.02, 0x8d9483], [4.3, 7.2, 3.47, 0.03, 0.02, 0x8d9483],
        [4.3, 7.2, 3.65, 0.03, 0.02, 0x8d9483], [4.3, 7.2, 3.83, 0.03, 0.02, 0x8d9483], [4.3, 7.2, 4.01, 0.03, 0.02, 0x8d9483],
        [4.3, 7.2, 4.19, 0.03, 0.02, 0x8d9483], [4.3, 7.2, 4.37, 0.03, 0.02, 0x8d9483], [4.3, 7.2, 4.55, 0.03, 0.02, 0x8d9483],
        [4.3, 7.2, 4.73, 0.03, 0.02, 0x8d9483], [4.3, 7.2, 4.91, 0.03, 0.02, 0x8d9483], [4.3, 7.2, 5.09, 0.03, 0.02, 0x8d9483],
        [4.3, 7.2, 5.27, 0.03, 0.02, 0x8d9483]],
      struts: [[3.63, -0.98, 3.63, -1.63, 0.98, 0x3a3c38, 0.07], [3.38, -1.2, 3.63, -0.98, 0.98, 0x3a3c38, 0.07],
        [3.63, -0.98, 3.88, -1.2, 0.98, 0x3a3c38, 0.07], [3.48, -1.5, 3.78, -1.5, 0.98, 0x3a3c38, 0.05]],
        hedges: [[-0.8, 6.9, 1.6, 0.75]] }, 1, 1)],
    [-6879.49, side(0x9aa18f)],
    [-6893.07, side(0x9aa18f)],
  ],
  // 3029: three storeys in cream with bowed iron balconies and a tiled roof.
  '0031525': [
    [-6876.18,
      box({ wall: 0xe4d4bd, trim: 0xf1efe8, door: 0xe4d4bd, garage: false, blank: 1, bare: true, drop: 0.4, fascia: 0xcdb9a2,
        tile: 0x94655a, storey: 5.45, mansards: [[-0.4, 7.2, 0, 0.8, 1.6, 0.4, 3.7], [6.9, 8.6, 3.45, 0.45, 0.4, -3.6, 7]],
        alley: [6.8, 8.1, 0x8f8b86, 0],
      battens: [[1.52, 1.98, 0.46, 0xf1efe8, 1.51, 0.92, 0.08], [4.97, 5.33, 0.36, 0xf1efe8, 1.51, 0.92, 0.08],
        [4.19, 5.66, 0.18, 0x2f2a2a, 2, 1.15, 0.5], [1.94, 5.26, 0.18, 0x2f2a2a, 5.65, 1.1, 0.55],
        [3.04, 4.06, 0.51, 0xf1efe8, 7.21, 0.92, 0.08]],
      slabs: [[-1.8, 6.65, 0.15, 0.55, -3.6, 0xe4d4bd, 0.16], [0, 6.85, 3.15, 0.15, 0.1, 0xd8c6ae], [1.2, 2.3, 1.6, 1.1, 0.04, 0xf1efe8],
        [1.29, 2.21, 1.51, 0.92, 0.06, 0x6d767e], [4.7, 5.6, 1.6, 1.1, 0.04, 0xf1efe8], [4.79, 5.51, 1.51, 0.92, 0.06, 0x6d767e],
        [4.1, 5.75, 2.08, 0.08, 0.5, 0x2f2a2a, 0.5], [4.1, 5.75, 0.9, 0.05, 0.5, 0x2f2a2a, 0.05],
        [4.1, 4.14, 0.9, 0.05, 0.5, 0x2f2a2a, 0.5], [5.71, 5.75, 0.9, 0.05, 0.5, 0x2f2a2a, 0.5], [2.1, 2.85, 5.4, 1.9, 0.04, 0xf1efe8],
        [2.19, 2.76, 5.31, 1.72, 0.06, 0x8d949a], [2.19, 2.76, 4.76, 0.05, 0.08, 0xf1efe8, 0.03],
        [2.19, 2.76, 4.19, 0.05, 0.08, 0xf1efe8, 0.03], [2.85, 4.35, 5.4, 1.9, 0.04, 0xf1efe8], [2.94, 4.26, 5.31, 1.72, 0.06, 0x8d949a],
        [4.35, 5.1, 5.4, 1.9, 0.04, 0xf1efe8], [4.44, 5.01, 5.31, 1.72, 0.06, 0x8d949a], [4.44, 5.01, 4.76, 0.05, 0.08, 0xf1efe8, 0.03],
        [4.44, 5.01, 4.19, 0.05, 0.08, 0xf1efe8, 0.03], [1.85, 5.35, 5.73, 0.08, 0.55, 0x2f2a2a, 0.55],
        [1.85, 5.35, 4.6, 0.05, 0.55, 0x2f2a2a, 0.05], [1.85, 1.89, 4.6, 0.05, 0.55, 0x2f2a2a, 0.55],
        [5.31, 5.35, 4.6, 0.05, 0.55, 0x2f2a2a, 0.55], [2.7, 4.4, 7.3, 1.1, 0.04, 0xf1efe8], [2.79, 4.31, 7.21, 0.92, 0.06, 0x6d767e],
        [6.3, 6.65, 5.85, 0.2, 0.04, 0xf4f4f2]],
      struts: [[4.3, 2.55, 4.3, 2.05, 0.3, 0x2f2a2a, 0.05], [5.55, 2.55, 5.55, 2.05, 0.3, 0x2f2a2a, 0.05],
        [3.3, 6, 3.3, 5.65, 0.3, 0x2f2a2a, 0.05], [4.9, 6, 4.9, 5.65, 0.3, 0x2f2a2a, 0.05]], plants: [-0.5, 0.5, 1.3] }, 1, 1)],
    [-6877.97, low(0xe4d4bd, 3, 0.4)],
    [-6875.41, low(0xe4d4bd, -3.6, 0.4)],
    [-6878.14, low(0xe4d4bd, 3, 0.4)],
    [-6887.67, low(0xe4d4bd, 1.8, 0.4)],
    [-6879.36, side(0xe4d4bd)],
    [-6894.82, side(0xe4d4bd)],
  ],
  // 3035: green with white shutters, a long shingled dormer in a barn roof, a scalloped eave, and a brick base.
  '0034394': [
    [-6877.54,
      box({ wall: 0xa3b3a9, trim: 0xf1efe8, door: 0xa3b3a9, garage: false, blank: 1, bare: true, drop: 2.49, tile: 0x5f5b58, storey: 2.9,
        mansards: [[-0.05, 7.3, 0, 2.75, 0.9, 0.35, 3.2, -1]], alley: [7, 8.2, 0x8c8a86, 0.3],
      battens: [[2.14, 2.55, 0.41, 0xf1efe8, -0.97, 1.01, 0.24], [5.71, 6.14, 0.43, 0xf1efe8, -0.97, 1.01, 0.24],
        [1.98, 2.57, 0.59, 0xf1efe8, 2.46, 1.67, 0.08], [5.58, 6.17, 0.58, 0xf1efe8, 2.46, 1.67, 0.08]],
      slabs: [[0, 6.99, 0.08, 2.57, -2.7, 0xa3b3a9, 0.16], [0, 7.95, 0.26, 0.28, 0.3, 0xf1efe8, 0.3],
        [0, 0.3, 0.33, 0.1, 0.3, 0xf1efe8, 0.05], [0.42, 0.72, 0.33, 0.1, 0.3, 0xf1efe8, 0.05],
        [0.84, 1.14, 0.33, 0.1, 0.3, 0xf1efe8, 0.05], [1.26, 1.56, 0.33, 0.1, 0.3, 0xf1efe8, 0.05],
        [1.67, 1.97, 0.33, 0.1, 0.3, 0xf1efe8, 0.05], [2.09, 2.39, 0.33, 0.1, 0.3, 0xf1efe8, 0.05],
        [2.51, 2.81, 0.33, 0.1, 0.3, 0xf1efe8, 0.05], [2.93, 3.23, 0.33, 0.1, 0.3, 0xf1efe8, 0.05],
        [3.35, 3.65, 0.33, 0.1, 0.3, 0xf1efe8, 0.05], [3.77, 4.07, 0.33, 0.1, 0.3, 0xf1efe8, 0.05],
        [4.19, 4.49, 0.33, 0.1, 0.3, 0xf1efe8, 0.05], [4.61, 4.91, 0.33, 0.1, 0.3, 0xf1efe8, 0.05],
        [5.02, 5.33, 0.33, 0.1, 0.3, 0xf1efe8, 0.05], [5.44, 5.74, 0.33, 0.1, 0.3, 0xf1efe8, 0.05],
        [5.86, 6.16, 0.33, 0.1, 0.3, 0xf1efe8, 0.05], [6.28, 6.58, 0.33, 0.1, 0.3, 0xf1efe8, 0.05],
        [6.7, 7, 0.33, 0.1, 0.3, 0xf1efe8, 0.05], [0.8, 7.15, -0.58, 1.8, 0.18, 0xa3b3a9, 1.1], [0.72, 6.25, -2.4, 0.03, 0.2, 0x93a399],
        [0.72, 6.25, -2.18, 0.03, 0.2, 0x93a399], [0.72, 6.25, -1.96, 0.03, 0.2, 0x93a399], [0.72, 6.25, -1.74, 0.03, 0.2, 0x93a399],
        [0.72, 6.25, -1.52, 0.03, 0.2, 0x93a399], [0.72, 6.25, -1.3, 0.03, 0.2, 0x93a399], [0.72, 6.25, -1.08, 0.03, 0.2, 0x93a399],
        [0.75, 7.25, -2.38, 0.13, 0.35, 0xf1efe8, 1.4], [1.85, 2.85, -0.88, 1.19, 0.2, 0xf1efe8],
        [1.94, 2.76, -0.97, 1.01, 0.22, 0x6d8096], [1.94, 2.76, -1.29, 0.05, 0.24, 0xf1efe8, 0.03],
        [1.94, 2.76, -1.62, 0.05, 0.24, 0xf1efe8, 0.03], [5.4, 6.45, -0.88, 1.19, 0.2, 0xf1efe8],
        [5.49, 6.36, -0.97, 1.01, 0.22, 0x6d8096], [5.49, 6.36, -1.29, 0.05, 0.24, 0xf1efe8, 0.03],
        [5.49, 6.36, -1.62, 0.05, 0.24, 0xf1efe8, 0.03], [1.2, 1.8, -0.88, 1.23, 0.22, 0xf1efe8], [2.9, 3.45, -0.88, 1.23, 0.22, 0xf1efe8],
        [4.8, 5.35, -0.88, 1.23, 0.22, 0xf1efe8], [6.5, 7.05, -0.88, 1.23, 0.22, 0xf1efe8],
        [1.6, 2.95, 2.55, 1.85, 0.04, 0xf1efe8], [1.69, 2.86, 2.46, 1.67, 0.06, 0x5d6872], [5.2, 6.55, 2.55, 1.85, 0.04, 0xf1efe8],
        [5.29, 6.46, 2.46, 1.67, 0.06, 0x5d6872], [0.7, 1.5, 2.53, 1.87, 0.07, 0xf1efe8], [3.05, 3.8, 2.53, 1.87, 0.07, 0xf1efe8],
        [4.35, 5.1, 2.53, 1.87, 0.07, 0xf1efe8], [6.65, 7.3, 2.53, 1.87, 0.07, 0xf1efe8], [1.5, 3.05, 2.64, 0.11, 0.1, 0xf1efe8],
        [5.1, 6.65, 2.64, 0.11, 0.1, 0xf1efe8],
        [0, 7.95, 4.48, 0.75, 0.05, 0x94564e], [0, 7, 3.9, 0.03, 0.06, 0xa87068], [0, 7, 4.04, 0.03, 0.06, 0xa87068],
        [0, 7, 4.18, 0.03, 0.06, 0xa87068], [0, 7, 4.32, 0.03, 0.06, 0xa87068], [0, 7, 4.46, 0.03, 0.06, 0xa87068],
        [0.15, 0.95, 0.26, 3.48, -0.9, 0xa3b3a9, 0.7], [8, 9.15, 0.92, 0.22, -2.6, 0xf1efe8, 1.2],
        [8, 9.15, 0.3, 0.09, -2.6, 0xf1efe8, 0.08], [7.12, 7.18, 0.7, 0.45, -2.6, 0xf1efe8, 0.05],
        [7.3, 7.35, 0.7, 0.45, -2.6, 0xf1efe8, 0.05], [7.47, 7.53, 0.7, 0.45, -2.6, 0xf1efe8, 0.05],
        [7.65, 7.7, 0.7, 0.45, -2.6, 0xf1efe8, 0.05], [7.82, 7.88, 0.7, 0.45, -2.6, 0xf1efe8, 0.05],
        [8, 8.05, 0.7, 0.45, -2.6, 0xf1efe8, 0.05], [8.17, 8.22, 0.7, 0.45, -2.6, 0xf1efe8, 0.05]], hedges: [[-1.4, 7.1, 1.6, 0.5]],
        plants: [-0.6] }, 1, 1)],
    [-6876.78, low(0xa3b3a9, -2.7, 2.49)],
    [-6883.36, low(0xa3b3a9, 2.7, 2.49)],
    [-6880.49, side(0xa3b3a9)],
    [-6897.41, side(0xa3b3a9)],
  ],
  // 3043: a tiled gable half hidden by trees, with a gated side entry.
  '0041995': [
    [-6879,
      box({ wall: 0xa69087, trim: 0xe8e6e0, door: 0xa69087, garage: false, blank: 1, bare: true, fascia: 0x94655a, end: 0xa69087,
        tile: 0x94655a, rake: 0x94655a, storey: 3.4, cut: [-2.7, 0.8], jut: [2.7, 7.2], fill: [[2.7, 7.2, 0.2, 0.35, 3.35]],
        saddle: [2.7, 7.2, 3.6, 1, 0], mansards: [[0.9, 2.9, 0.8, 0.7, 1.4, 0.3, 3.4, 1], [7.1, 8.8, 0.9, 0.45, 0.4, -3.4, 7]],
        alley: [7.2, 8.4, 0x7d6c66, 0.05],
      battens: [[1.59, 2, 0.41, 0xe8e6e0, 2.01, 0.92, 0.08], [0.99, 1.6, 0.61, 0xe8e6e0, 4.56, 0.47, 0.08],
        [4.22, 4.68, 0.46, 0xe8e6e0, 1.41, 1.02, 0.41], [4.14, 4.76, 0.31, 0xe8e6e0, 3.06, 0.62, 0.41]],
      slabs: [[-0.2, 0.9, 5.5, 5, 0.3, 0xa69087, 0.9], [-0.25, 0.95, 0.6, 0.15, 0.35, 0x9a857c, 1], [1.3, 2.3, 2.1, 1.1, 0.04, 0xe8e6e0],
        [1.39, 2.21, 2.01, 0.92, 0.06, 0x6d767e], [1.39, 2.21, 1.57, 0.05, 0.08, 0xe8e6e0, 0.03], [0.6, 2, 4.65, 0.65, 0.04, 0xe8e6e0],
        [0.69, 1.91, 4.56, 0.47, 0.06, 0x6d767e], [0, 2.7, 3.5, 0.12, 0.05, 0x94807a], [2.7, 7.2, 3.75, 0.12, 0.4, 0x94807a],
        [3.9, 5, 1.5, 1.2, 0.37, 0xe8e6e0], [3.99, 4.91, 1.41, 1.02, 0.39, 0x6d767e], [3.99, 4.91, 0.92, 0.05, 0.41, 0xe8e6e0, 0.03],
        [3.9, 5, 3.15, 0.8, 0.37, 0xe8e6e0], [3.99, 4.91, 3.06, 0.62, 0.39, 0x6d767e]], hedges: [[-0.8, 7, 1.6, 1]], plants: [0.3, 5.6] },
        1, 1)],
    [-6882.02, side(0xa69087)],
    [-6896.31, side(0xa69087)],
    [-6883.74, side(0xa69087)],
  ],
  // 3049: segmental French windows behind iron balconies, a brown roof between parapets, and two small vented dormers.
  '0038013': [
    [-6879.77,
      box({ wall: 0xd3cbc4, trim: 0xf1efe8, door: 0xd3cbc4, garage: false, blank: 1, bare: true, drop: 2.3, tile: 0x5f554c, end: 0xd3cbc4,
        storey: 2.85, saddle: [0.1, 6.7, 5.4, 1.65, 0, true], alley: [6.85, 8.1, 0x8f8c88, 0.3],
      rounds: [[1.98, 3.05, 1.25, 2.6, 0.35, 0x8d949a, 0xf1efe8], [5.12, 3.05, 1.25, 2.6, 0.35, 0x8d949a, 0xf1efe8]],
      battens: [[1.23, 3.12, 0.16, 0x3a3434, 3.15, 0.9, 0.45], [4.38, 6.37, 0.17, 0x3a3434, 3.15, 0.9, 0.45]],
      slabs: [[-0.35, 6.79, -1.3, 1, -2.6, 0xd3cbc4, 0.16], [0, 0.55, 4.5, 5.2, 0.03, 0xd3cbc4, 0.7],
        [0, 0.35, -0.7, 0.8, -0.6, 0xd3cbc4, 1.4], [6.45, 6.85, 4.5, 5.05, 0.03, 0xd3cbc4, 0.7],
        [6.5, 6.85, -0.55, 0.85, -0.6, 0xd3cbc4, 1.4], [1.94, 2.02, 3.05, 2.65, 0.06, 0xf1efe8], [1.4, 2.55, 1.15, 0.08, 0.06, 0xf1efe8],
        [5.08, 5.16, 3.05, 2.65, 0.06, 0xf1efe8], [4.55, 5.7, 1.15, 0.08, 0.06, 0xf1efe8],
        [1.5, 2.05, -0.3, 0.7, -0.4, 0xd3cbc4, 0.8], [1.62, 1.93, -0.38, 0.57, -0.38, 0x4e4842, 0.1],
        [4.55, 5.1, -0.3, 0.7, -0.4, 0xd3cbc4, 0.8], [4.67, 4.98, -0.38, 0.57, -0.38, 0x4e4842, 0.1],
        [0.5, 6.5, 0.1, 0.12, 0.12, 0xc4bab2], [0, 6.85, 3.32, 0.15, 0.07, 0xc4bab2], [1.15, 3.2, 3.23, 0.08, 0.45, 0x3a3434, 0.45],
        [1.15, 3.2, 2.3, 0.05, 0.45, 0x3a3434, 0.05], [1.15, 1.19, 2.3, 0.05, 0.45, 0x3a3434, 0.45],
        [3.16, 3.2, 2.3, 0.05, 0.45, 0x3a3434, 0.45], [4.3, 6.45, 3.23, 0.08, 0.45, 0x3a3434, 0.45],
        [4.3, 6.45, 2.3, 0.05, 0.45, 0x3a3434, 0.05], [4.3, 4.34, 2.3, 0.05, 0.45, 0x3a3434, 0.45],
        [6.41, 6.45, 2.3, 0.05, 0.45, 0x3a3434, 0.45], [0, 0.6, 3.5, 0.18, 0.05, 0xc4bab2]],
      struts: [[1.45, -0.98, 1.78, -1.22, -0.4, 0xc4bab2, 0.1], [1.78, -1.22, 2.1, -0.98, -0.4, 0xc4bab2, 0.1],
        [4.5, -0.98, 4.83, -1.22, -0.4, 0xc4bab2, 0.1], [4.83, -1.22, 5.15, -0.98, -0.4, 0xc4bab2, 0.1]], plants: [-0.6, 1.4, 3.8, 6.2] },
        1, 1)],
    [-6881.58, low(0xd3cbc4, 3, 1.9)],
    [-6879.08, low(0xd3cbc4, -2.6, 1.9)],
    [-6884.44, low(0xd3cbc4, 0.8, 1.9)],
    [-6883.57, side(0xd3cbc4)],
    [-6899.83, side(0xd3cbc4)],
  ],
  // 3057: a white gable with a pale blue window, and a chimney under a slanting cap of tiles.
  '0028788': [
    [-6880.55,
      box({ wall: 0xefeeea, trim: 0xe6e5e0, door: 0xefeeea, garage: false, blank: 1, bare: true, drop: 0.8, fascia: 0x94655a,
        end: 0xefeeea, tile: 0x94655a, rake: 0x94655a, storey: 3.7, cut: [2.5, 0.35], jut: [0, 4.9], fill: [[0, 4.9, 0.2, 0.35, 3.65]],
        saddle: [0, 4.9, 3.4, 1.35, 0], mansards: [[5, 7.9, 0.35, 0.65, 1.3, 0.35, 3.3, -1], [7.5, 9.4, 1.7, 0.6, 0.5, -3.9, 7]],
        alley: [7.5, 8.8, 0xa47466, 0.4],
      battens: [[1.52, 2.88, 0.46, 0xa9bcc6, 3.06, 2.47, 0.41], [0.94, 3.21, 0.19, 0x2a2a2c, 3.15, 0.85, 0.75],
        [6.22, 6.68, 0.46, 0xa9bcc6, 1.91, 1.02, 0.08]],
      slabs: [[0.22, 7.71, 0.35, 1.15, -3.4, 0xefeeea, 0.16], [1.2, 3.2, 3.15, 2.65, 0.37, 0xa9bcc6],
        [1.29, 3.11, 3.06, 2.47, 0.39, 0x8d949a], [1.29, 3.11, 1.85, 0.05, 0.41, 0xa9bcc6, 0.03],
        [0.85, 3.3, 3.23, 0.08, 0.75, 0x2a2a2c, 0.75], [0.85, 3.3, 2.35, 0.05, 0.75, 0x2a2a2c, 0.05],
        [0.85, 0.89, 2.35, 0.05, 0.75, 0x2a2a2c, 0.75], [3.26, 3.3, 2.35, 0.05, 0.75, 0x2a2a2c, 0.75],
        [4.35, 5.2, 4.75, 5.95, 0.5, 0xefeeea, 0.9], [5.9, 7, 2, 1.2, 0.04, 0xa9bcc6], [5.99, 6.91, 1.91, 1.02, 0.06, 0x6d767e],
        [5.99, 6.91, 1.42, 0.05, 0.08, 0xa9bcc6, 0.03], [5.8, 7.1, 2.1, 0.1, 0.08, 0xe2e0da], [5.2, 7.6, 3.15, 0.15, 0.06, 0xdedcd6],
        [0, 0.1, 0.05, 0.1, 0.3, 0xefeeea]],
      discs: [[4.77, 0.8, 0.2, 0.26, 0.52, 0x4e5a66]],
      struts: [[4.2, -1.55, 5.35, -1, 0.35, 0x94655a, 0.22], [4.2, -1.55, 5.35, -1, -0.1, 0x94655a, 0.22],
        [4.2, -1.55, 5.35, -1, 0.12, 0x94655a, 0.22]], hedges: [[-1.6, 7.4, 1.5, 0.95]], plants: [3.5] }, 1, 1)],
    [-6901.74, low(0xefeeea, 3.4, 0.8)],
    [-6880.26, low(0xefeeea, -3.4, 1.15)],
    [-6884.51, side(0xefeeea)],
  ],
  // 3063: a chimney of rough stone between two tiled slopes, and brick steps back to an arched side entry.
  '0027533': [
    [-6882.08,
      box({ wall: 0xdad6c6, trim: 0xf1efe8, door: 0xdad6c6, garage: false, blank: 1, bare: true, drop: 0.7, tile: 0x94655a, storey: 3.15,
        mansards: [[-0.45, 8.7, 0, 1, 2.4, 0.45, 3.8], [8.2, 9.5, 1.65, 0.6, 0.4, -4.1, 7]], alley: [8.3, 9.4, 0x946458, 0.4],
      battens: [[0.83, 2.17, 0.67, 0xf1efe8, 1.76, 1.52, 0.08], [6.29, 6.71, 0.41, 0xf1efe8, 1.76, 1.07, 0.08],
        [1.52, 1.98, 0.46, 0xf1efe8, 3.71, 0.47, 0.08]],
      slabs: [[-0.05, 8.19, 0.1, 0.8, -3.7, 0xdad6c6, 0.16], [-0.4, 8.65, 0.08, 0.1, 0.4, 0xe2e0da, 0.3],
        [0.4, 2.6, 1.85, 1.7, 0.04, 0xf1efe8], [0.49, 2.51, 1.76, 1.52, 0.06, 0x6d767e], [6, 7, 1.85, 1.25, 0.04, 0xf1efe8],
        [6.09, 6.91, 1.76, 1.07, 0.06, 0x6d767e], [1.2, 2.3, 3.8, 0.65, 0.04, 0xf1efe8], [1.29, 2.21, 3.71, 0.47, 0.06, 0x6d767e],
        [6, 6.6, 3.9, 0.45, 0.04, 0xf1efe8], [6.09, 6.51, 3.81, 0.27, 0.06, 0x6d767e], [4.9, 8.25, 3.22, 0.17, 0.05, 0x9d9892],
        [3.05, 4.85, 4.75, 3.4, 0.4, 0xa69276, 0.6], [3.35, 4.87, 1.35, 0.5, 0.4, 0xa69276, 0.6],
        [3.75, 4.9, 0.85, 2.55, 0.4, 0xa69276, 0.9], [3.85, 4.05, -1.7, 0.4, 0.38, 0x8d7d6a, 0.8],
        [4.6, 4.8, -1.7, 0.4, 0.38, 0x8d7d6a, 0.8], [3.95, 4.7, -2.1, 0.15, 0.38, 0x9a7a68, 0.8],
        [3.08, 3.5, 4.65, 0.32, 0.43, 0x86765f], [3.08, 3.34, 4.31, 0.26, 0.43, 0xbba88a], [3.08, 3.58, 4.03, 0.38, 0.43, 0x746a5e],
        [3.08, 3.38, 3.63, 0.28, 0.43, 0xb0987a], [3.08, 3.44, 3.33, 0.32, 0.43, 0x86765f], [3.08, 3.5, 2.99, 0.26, 0.43, 0xbba88a],
        [3.08, 3.34, 2.71, 0.38, 0.43, 0x746a5e], [3.08, 3.58, 2.31, 0.28, 0.43, 0xb0987a], [3.08, 3.38, 2.01, 0.32, 0.43, 0x86765f],
        [3.08, 3.44, 1.67, 0.26, 0.43, 0xbba88a], [4.41, 4.83, 4.65, 0.32, 0.43, 0xb9a486], [4.57, 4.83, 4.31, 0.26, 0.43, 0x7c6e5c],
        [4.33, 4.83, 4.03, 0.38, 0.43, 0xa8785f], [4.53, 4.83, 3.63, 0.28, 0.43, 0xc4b394], [4.47, 4.83, 3.33, 0.32, 0.43, 0xb9a486],
        [4.41, 4.83, 2.99, 0.26, 0.43, 0x7c6e5c], [4.57, 4.83, 2.71, 0.38, 0.43, 0xa8785f], [4.33, 4.83, 2.31, 0.28, 0.43, 0xc4b394],
        [4.53, 4.83, 2.01, 0.32, 0.43, 0xb9a486], [4.47, 4.83, 1.67, 0.26, 0.43, 0x7c6e5c], [4.41, 4.83, 1.39, 0.38, 0.43, 0xa8785f],
        [4.57, 4.83, 0.99, 0.14, 0.43, 0xc4b394], [3.78, 4.2, 0.85, 0.32, 0.43, 0xbba88a], [3.78, 4.04, 0.51, 0.26, 0.43, 0x746a5e],
        [3.78, 4.28, 0.23, 0.38, 0.43, 0xb0987a], [3.78, 4.08, -0.17, 0.28, 0.43, 0x86765f], [3.78, 4.14, -0.47, 0.32, 0.43, 0xbba88a],
        [3.78, 4.2, -0.81, 0.26, 0.43, 0x746a5e], [3.78, 4.04, -1.09, 0.38, 0.43, 0xb0987a], [3.78, 4.28, -1.49, 0.21, 0.43, 0x86765f],
        [4.46, 4.88, 0.85, 0.32, 0.43, 0x7c6e5c], [4.62, 4.88, 0.51, 0.26, 0.43, 0xc4b394], [4.38, 4.88, 0.23, 0.38, 0.43, 0x8a7a66],
        [4.58, 4.88, -0.17, 0.28, 0.43, 0xa8785f], [4.52, 4.88, -0.47, 0.32, 0.43, 0x7c6e5c], [4.46, 4.88, -0.81, 0.26, 0.43, 0xc4b394],
        [4.62, 4.88, -1.09, 0.38, 0.43, 0x8a7a66], [4.38, 4.88, -1.49, 0.21, 0.43, 0xa8785f], [3.57, 3.93, 3.85, 0.3, 0.43, 0x86765f],
        [4.07, 4.43, 3.85, 0.3, 0.43, 0x86765f], [3.5, 3.9, 2.85, 0.28, 0.43, 0xc4b394], [4, 4.4, 2.85, 0.28, 0.43, 0xc4b394],
        [3.68, 4.02, 1.95, 0.3, 0.43, 0x746a5e], [4.13, 4.47, 1.95, 0.3, 0.43, 0x746a5e]], plants: [-0.3, 1.9, 7] }, 1, 1)],
    [-6902.77, low(0xdad6c6, 3.7, 0.7)],
    [-6880.92, low(0xdad6c6, -3.7, 0.7)],
    [-6885.48, side(0xdad6c6)],
  ],
  // 3071: a low front room under a curved parapet with a garland, with the two-storey part set back behind it.
  '0040404': [
    [-6882.91,
      box({ wall: 0xb6c6a9, trim: 0xe6ebe0, door: 0xb6c6a9, garage: false, blank: 1, bare: true, drop: 1.44, tile: 0x58595b, storey: 3.3,
        mansards: [[-0.45, 6.95, 0, 0.6, 1.7, 0.45, 2.4], [-3.85, 6.95, -1.44, 1.35, 3.6, -1.9, 17]], arches: [[3.22, 3, 0.4, 0.45]],
      slabs: [[0, 6.48, 0, 1.44, -2.3, 0xb6c6a9, 0.16], [1.67, 4.71, 0.2, 0.65, 0.2, 0xb6c6a9, 0.5],
        [1.61, 4.83, -0.32, 0.13, 0.28, 0xc6d4bb, 0.3], [-0.4, 1.61, 0.1, 0.12, 0.45, 0x6a6c68, 0.2],
        [4.83, 6.84, 0.1, 0.12, 0.45, 0x6a6c68, 0.2], [5.23, 5.81, 0, 2.6, -2.5, 0xb6c6a9, 0.6],
        [5.17, 5.86, -2.6, 0.12, -2.45, 0xc6d4bb, 0.7]], swags: [[3.22, 0.3, 0xc9d6bf]], plants: [-0.5, 2.6, 3.4, 6.4] }, 1, 1)],
    [-6887.77,
      box({ wall: 0xb6c6a9, trim: 0xe6ebe0, door: 0xb6c6a9, garage: false, blank: 1, bare: true,
        slabs: [[0.29, 1.61, 2.04, 1.65, 0.04, 0xe6ebe0], [0.38, 1.52, 1.95, 1.47, 0.06, 0x8d949a],
        [0.38, 1.52, 1.48, 0.05, 0.08, 0xe6ebe0, 0.03], [0.38, 1.52, 1, 0.05, 0.08, 0xe6ebe0, 0.03],
        [0.17, 1.72, 2.16, 0.12, 0.08, 0xc6d4bb]] }, 1, 1)],
    [-6885.39,
      box({ wall: 0xb6c6a9, trim: 0xe6ebe0, door: 0xb6c6a9, garage: false, blank: 1, bare: true,
        slabs: [[0.34, 1.44, 4.44, 2.15, 0.03, 0xc6d4bb], [0.44, 1.35, 4.44, 2.07, 0.05, 0x8fa588],
        [0.11, 1.78, 2.19, 0.15, 0.75, 0xc6d4bb], [0.11, 1.72, 5.14, 0.7, 0.9, 0x8f8f8a], [0.23, 1.61, 5.14, 0.45, 1.25, 0x8f8f8a]] }, 1,
        1)],
    [-6885.23, low(0xb6c6a9, 4, 1.44)],
    [-6882.24, low(0xb6c6a9, -2.3, 1.44)],
    [-6902.35, side(0xb6c6a9)],
  ],
  // 3077: a flat-roofed front room with French windows and a balustrade, and a steep slate roof over the set-back part.
  '0033318': [
    [-6884.18,
      box({ wall: 0xc1bda9, trim: 0xf1efe8, door: 0xc1bda9, garage: false, blank: 1, bare: true, drop: 0.74, tile: 0x55575a, storey: 3.7,
        mansards: [[-3.85, 2.3, -0.74, 1.75, 1.3, -1.9, 12]],
        rounds: [[2.1, 3.15, 1.2, 2.15, 0.2, 0x8d949a, 0xf1efe8], [4.1, 3.15, 1.2, 2.15, 0.2, 0x8d949a, 0xf1efe8]],
      slabs: [[-0.75, 5.87, 0, 0.74, -2.2, 0xc1bda9, 0.16], [0, 5.9, 0.12, 0.12, 0, 0xa8a59c, 2.3], [-0.08, 6, 0.35, 0.12, 0.14, 0xcfcbb9],
        [-0.15, 6.05, 0.23, 0.23, 0.24, 0xcfcbb9], [0, 5.95, -0.52, 0.14, 0.05, 0xcfcbb9, 0.16], [0, 0.5, 0, 0.55, 0.03, 0xc1bda9, 0.14],
        [1.8, 2.3, 0, 0.55, 0.03, 0xc1bda9, 0.14], [3.6, 4.1, 0, 0.55, 0.03, 0xc1bda9, 0.14], [5.4, 5.9, 0, 0.55, 0.03, 0xc1bda9, 0.14],
        [0, 5.95, 0, 0.1, 0.04, 0xcfcbb9, 0.14],
        [2.07, 2.13, 3.15, 2.2, 0.06, 0xf1efe8], [4.07, 4.13, 3.15, 2.2, 0.06, 0xf1efe8], [1.55, 2.65, 2.6, 0.04, 0.06, 0xf1efe8],
        [3.55, 4.65, 2.6, 0.04, 0.06, 0xf1efe8], [1.55, 2.65, 2.05, 0.04, 0.06, 0xf1efe8], [3.55, 4.65, 2.05, 0.04, 0.06, 0xf1efe8],
        [1.55, 2.65, 1.5, 0.04, 0.06, 0xf1efe8], [3.55, 4.65, 1.5, 0.04, 0.06, 0xf1efe8], [0.85, 1.42, 3.25, 2.3, 0.07, 0xe2e0d8],
        [2.78, 3.42, 3.25, 2.3, 0.07, 0xe2e0d8], [4.78, 5.35, 3.25, 2.3, 0.07, 0xe2e0d8], [0.8, 5.4, 3.4, 0.15, 0.1, 0xcfcbb9],
        [0.87, 1.4, 1.1, 0.03, 0.08, 0xcfccc2], [0.87, 1.4, 1.28, 0.03, 0.08, 0xcfccc2], [0.87, 1.4, 1.46, 0.03, 0.08, 0xcfccc2],
        [0.87, 1.4, 1.64, 0.03, 0.08, 0xcfccc2], [0.87, 1.4, 1.82, 0.03, 0.08, 0xcfccc2], [0.87, 1.4, 2, 0.03, 0.08, 0xcfccc2],
        [0.87, 1.4, 2.18, 0.03, 0.08, 0xcfccc2], [0.87, 1.4, 2.36, 0.03, 0.08, 0xcfccc2], [0.87, 1.4, 2.54, 0.03, 0.08, 0xcfccc2],
        [0.87, 1.4, 2.72, 0.03, 0.08, 0xcfccc2], [0.87, 1.4, 2.9, 0.03, 0.08, 0xcfccc2], [0.87, 1.4, 3.08, 0.03, 0.08, 0xcfccc2],
        [2.8, 3.4, 1.1, 0.03, 0.08, 0xcfccc2], [2.8, 3.4, 1.28, 0.03, 0.08, 0xcfccc2], [2.8, 3.4, 1.46, 0.03, 0.08, 0xcfccc2],
        [2.8, 3.4, 1.64, 0.03, 0.08, 0xcfccc2], [2.8, 3.4, 1.82, 0.03, 0.08, 0xcfccc2], [2.8, 3.4, 2, 0.03, 0.08, 0xcfccc2],
        [2.8, 3.4, 2.18, 0.03, 0.08, 0xcfccc2], [2.8, 3.4, 2.36, 0.03, 0.08, 0xcfccc2], [2.8, 3.4, 2.54, 0.03, 0.08, 0xcfccc2],
        [2.8, 3.4, 2.72, 0.03, 0.08, 0xcfccc2], [2.8, 3.4, 2.9, 0.03, 0.08, 0xcfccc2], [2.8, 3.4, 3.08, 0.03, 0.08, 0xcfccc2],
        [4.8, 5.33, 1.1, 0.03, 0.08, 0xcfccc2], [4.8, 5.33, 1.28, 0.03, 0.08, 0xcfccc2], [4.8, 5.33, 1.46, 0.03, 0.08, 0xcfccc2],
        [4.8, 5.33, 1.64, 0.03, 0.08, 0xcfccc2], [4.8, 5.33, 1.82, 0.03, 0.08, 0xcfccc2], [4.8, 5.33, 2, 0.03, 0.08, 0xcfccc2],
        [4.8, 5.33, 2.18, 0.03, 0.08, 0xcfccc2], [4.8, 5.33, 2.36, 0.03, 0.08, 0xcfccc2], [4.8, 5.33, 2.54, 0.03, 0.08, 0xcfccc2],
        [4.8, 5.33, 2.72, 0.03, 0.08, 0xcfccc2], [4.8, 5.33, 2.9, 0.03, 0.08, 0xcfccc2], [4.8, 5.33, 3.08, 0.03, 0.08, 0xcfccc2],
        [2.25, 2.95, 0, 2.3, -2.4, 0xc1bda9, 0.7], [2.18, 3.02, -1.9, 0.15, -2.33, 0xcfcbb9, 0.84],
        [2.35, 2.85, -2.3, 0.35, -2.45, 0xc1bda9, 0.6]], plants: [0.9, 5.7] }, 1, 1)],
    [-6886.59,
      box({ wall: 0xc1bda9, trim: 0xf1efe8, door: 0xc1bda9, garage: false, blank: 1, bare: true, fill: [[-1.6, 0, 2.3, 0]],
        slabs: [[-1.6, 1.9, 0.19, 0.19, 0.12, 0xcfcbb9], [-0.6, 0.7, 1.99, 1.45, 0.04, 0xf1efe8], [-0.51, 0.61, 1.9, 1.27, 0.06, 0x8d949a],
        [-0.51, 0.61, 1.5, 0.05, 0.08, 0xf1efe8, 0.03], [-0.51, 0.61, 1.08, 0.05, 0.08, 0xf1efe8, 0.03],
        [-0.35, 0.2, 3.59, 0.65, 0.04, 0xf1efe8], [-0.26, 0.11, 3.5, 0.47, 0.06, 0x5d6872],
        [-0.26, 0.11, 3.29, 0.05, 0.08, 0xf1efe8, 0.03], [0.95, 1.75, 4.09, 2.15, 0.04, 0x6a655a],
        [1.03, 1.67, 4.09, 2.07, 0.06, 0xe6e2d6], [0.85, 1.88, 1.89, 0.25, 0.75, 0xbdb9a8, 0.75],
        [0.95, 1.78, 1.64, 0.25, 0.45, 0xbdb9a8, 0.45], [-0.1, 1.85, 4.84, 0.75, 0.9, 0x9a968a], [-0.05, 1.8, 4.84, 0.5, 1.2, 0x9a968a],
        [0, 1.75, 4.84, 0.28, 1.5, 0x9a968a], [-1.6, -0.1, 4.84, 0.8, 1.1, 0xc1bda9], [-1.6, -0.1, 3.26, 0.05, 1.08, 0x2a2a2c, 0.04],
        [-1.56, -1.54, 4.04, 0.8, 1.08, 0x2a2a2c, 0.03], [-1.39, -1.36, 4.04, 0.8, 1.08, 0x2a2a2c, 0.03],
        [-1.21, -1.19, 4.04, 0.8, 1.08, 0x2a2a2c, 0.03], [-1.04, -1.01, 4.04, 0.8, 1.08, 0x2a2a2c, 0.03],
        [-0.86, -0.83, 4.04, 0.8, 1.08, 0x2a2a2c, 0.03], [-0.69, -0.66, 4.04, 0.8, 1.08, 0x2a2a2c, 0.03],
        [-0.52, -0.48, 4.04, 0.8, 1.08, 0x2a2a2c, 0.03], [-0.34, -0.31, 4.04, 0.8, 1.08, 0x2a2a2c, 0.03],
        [-0.16, -0.13, 4.04, 0.8, 1.08, 0x2a2a2c, 0.03]] }, 1, 1)],
    [-6883.51, low(0xc1bda9, -2.2, 0.74)],
    [-6886.36, low(0xc1bda9, 4, 0.74)],
    [-6903.57, side(0xc1bda9)],
  ],
  // 3085: a brown-grey front room under hipped tiles, with the upper storey and its own tiled roof set back.
  '0036138': [
    [-6885.04,
      box({ wall: 0x958a80, trim: 0xf1efe8, door: 0x958a80, garage: false, blank: 1, bare: true, drop: 1.5, tile: 0x94655a, storey: 3.35,
        mansards: [[-0.45, 7.15, 0, 0.75, 2, 0.45, 2.7], [-3.75, 7.1, -1.5, 1.1, 3.2, -2.1, 17]],
      battens: [[0.78, 0.97, 0.18, 0xf1efe8, 2.11, 1.42, 0.08], [1.53, 2.12, 0.59, 0xf1efe8, 2.11, 1.42, 0.08],
        [2.69, 2.91, 0.21, 0xf1efe8, 2.11, 1.42, 0.08]],
      slabs: [[-1.93, 6.62, 0, 1.5, -2.6, 0x958a80, 0.16], [-0.4, 7.1, 0.08, 0.1, 0.4, 0xe2e0da, 0.3],
        [0.6, 1.15, 2.2, 1.6, 0.04, 0xf1efe8], [0.69, 1.06, 2.11, 1.42, 0.06, 0x8d949a], [0.69, 1.06, 1.78, 0.05, 0.08, 0xf1efe8, 0.03],
        [0.69, 1.06, 1.42, 0.05, 0.08, 0xf1efe8, 0.03], [0.69, 1.06, 1.07, 0.05, 0.08, 0xf1efe8, 0.03],
        [1.15, 2.5, 2.2, 1.6, 0.04, 0xf1efe8], [1.24, 2.41, 2.11, 1.42, 0.06, 0xb4b9bd], [2.5, 3.1, 2.2, 1.6, 0.04, 0xf1efe8],
        [2.59, 3.01, 2.11, 1.42, 0.06, 0x8d949a], [2.59, 3.01, 1.78, 0.05, 0.08, 0xf1efe8, 0.03],
        [2.59, 3.01, 1.42, 0.05, 0.08, 0xf1efe8, 0.03], [2.59, 3.01, 1.07, 0.05, 0.08, 0xf1efe8, 0.03],
        [5.85, 6.5, 0.15, 2.5, -0.8, 0x958a80, 0.7]], discs: [[6.17, 2, 0.17, 0.25, -0.78, 0x4a4440]], plants: [0.3, 1.9, 5.2] }, 1, 1)],
    [-6888.8,
      box({ wall: 0x958a80, trim: 0xf1efe8, door: 0x958a80, garage: false, blank: 1, bare: true,
        slabs: [[0.05, 1.05, 2.3, 1.55, 0.04, 0xf1efe8], [0.14, 0.96, 2.21, 1.37, 0.06, 0x8d949a],
        [0.14, 0.96, 1.89, 0.05, 0.08, 0xf1efe8, 0.03], [0.14, 0.96, 1.55, 0.05, 0.08, 0xf1efe8, 0.03],
        [0.14, 0.96, 1.21, 0.05, 0.08, 0xf1efe8, 0.03], [-0.2, 1.1, 0.1, 0.12, 0.4, 0xe2e0da, 0.3]], plants: [0.2] }, 1, 1)],
    [-6887.77,
      box({ wall: 0x958a80, trim: 0xf1efe8, door: 0x958a80, garage: false, blank: 1, bare: true, tile: 0x94655a,
        mansards: [[0.95, 2, 2.1, 0.4, 0.4, 0.8, 0.1, 1]],
        slabs: [[1.05, 1.8, 4.5, 2.15, 0.04, 0xf1efe8], [1.12, 1.73, 4.5, 2.07, 0.06, 0xd8d6d0], [0.2, 1.85, 5.15, 0.65, 0.9, 0xa27468],
        [0.25, 1.8, 5.15, 0.4, 1.25, 0xa27468], [0.3, 1.75, 5.15, 0.2, 1.6, 0xa27468], [-0.1, 0.2, 5.15, 1.05, 0.9, 0x958a80]],
        discs: [[0.35, -3.65, 0.16, 0.28, 0.05, 0xe2e0da]] }, 1, 1)],
    [-6884.36, low(0x958a80, -2.6, 1.5)],
    [-6887.6, low(0x958a80, 4, 1.5)],
    [-6904.84, side(0x958a80)],
  ],
  // 300 Eucalyptus Drive at 20th Avenue: one storey in brown-grey under a low shingled roof, half-curtained windows, and a clipped hedge round the corner.
  '0025331': [
    [-6887.59,
      box({ wall: 0x918880, trim: 0xf1efe8, door: 0x918880, garage: false, blank: 1, bare: true, tile: 0x7b7d7e, storey: 3.33,
        mansards: [[-0.5, 11.4, 0, 0.85, 3.4, 0.5, 19]],
      battens: [[1.2, 1.67, 0.47, 0xf1efe8, 2.34, 1.67, 0.08], [5, 5.5, 0.51, 0xf1efe8, 2.34, 1.67, 0.08]],
      slabs: [[-0.45, 6.6, 0.15, 0.15, 0.45, 0xf1efe8, 0.3], [0.87, 2, 2.43, 1.85, 0.04, 0xf1efe8],
        [0.96, 1.91, 2.34, 1.67, 0.06, 0x4e5862], [0.97, 1.9, 2.33, 1, 0.07, 0xdcdfe0], [4.65, 5.85, 2.43, 1.85, 0.04, 0xf1efe8],
        [4.74, 5.76, 2.34, 1.67, 0.06, 0x4e5862], [4.75, 5.75, 2.33, 1, 0.07, 0xdcdfe0], [2.85, 3.75, 3.73, 5.05, 0.35, 0x918880, 0.8],
        [2.85, 4.15, 3.73, 2.3, 0.34, 0x918880], [2.8, 3.8, -1.32, 0.15, 0.4, 0xf1efe8, 0.9]], hedges: [[-2.2, 10.6, 2.4, 0.75]],
        plants: [0.2, 3.7] }, 1, 1)],
    [-6885.94,
      box({ wall: 0x918880, trim: 0xf1efe8, door: 0x918880, garage: false, blank: 1, bare: true, drop: 0.08, tile: 0x7b7d7e,
        mansards: [[-0.1, 4.9, 0, 0.5, 1.3, 0.45, 2.5, -1]],
      battens: [[1.88, 2.54, 0.66, 0xf1efe8, 2.31, 1.69, 0.08]],
      slabs: [[0, 4.56, 0.15, 0.15, 0.42, 0xf1efe8, 0.3], [1.46, 2.96, 2.4, 1.87, 0.04, 0xf1efe8],
        [1.54, 2.87, 2.31, 1.69, 0.06, 0x4e5862], [1.55, 2.86, 2.3, 1.05, 0.07, 0xdcdfe0], [1.12, 3.44, 2.87, 0.15, 0.6, 0xf1efe8, 0.6],
        [0.85, 1.05, 2.87, 0.08, 0.6, 0xf1efe8, 0.05], [1.18, 1.38, 2.87, 0.08, 0.6, 0xf1efe8, 0.05],
        [1.51, 1.71, 2.87, 0.08, 0.6, 0xf1efe8, 0.05], [1.84, 2.04, 2.87, 0.08, 0.6, 0xf1efe8, 0.05],
        [2.18, 2.38, 2.87, 0.08, 0.6, 0xf1efe8, 0.05], [2.51, 2.71, 2.87, 0.08, 0.6, 0xf1efe8, 0.05],
        [2.84, 3.04, 2.87, 0.08, 0.6, 0xf1efe8, 0.05], [3.17, 3.37, 2.87, 0.08, 0.6, 0xf1efe8, 0.05],
        [3.5, 3.7, 2.87, 0.08, 0.6, 0xf1efe8, 0.05]], plants: [4] }, 1, 1)],
    [-6906.64,
      box({ wall: 0x918880, trim: 0xf1efe8, door: 0x918880, garage: false, blank: 1, bare: true,
        slabs: [[3.73, 5.04, 1.88, 1.6, 0.04, 0xf1efe8], [3.82, 4.95, 1.79, 1.42, 0.06, 0x6d767e],
        [3.82, 4.95, 1.34, 0.05, 0.08, 0xf1efe8, 0.03], [3.82, 4.95, 0.87, 0.05, 0.08, 0xf1efe8, 0.03]] }, 1, 1)],
    [-6905.74,
      box({ wall: 0x918880, trim: 0xf1efe8, door: 0x918880, garage: false, blank: 1, bare: true,
        slabs: [[0.87, 2.09, 1.93, 1.6, 0.04, 0xf1efe8], [0.96, 2, 1.84, 1.42, 0.06, 0x6d767e]] }, 1, 1)],
    [-6885.49, side(0x918880)],
    [-6897.64, side(0x918880)],
    [-6906.18, side(0x918880)],
    [-6893.55, side(0x918880)],
  ],
  // Block 060750331001010, between 19th and 20th Avenues from Ocean Avenue to
  // Eucalyptus Drive, from the side cameras of November 11, 2016, with the
  // street panoramas of 2024 and 2026 on Ocean Avenue and of 2023 on 19th
  // Avenue. 3017, 3027, 3039 and 3051 19th Avenue stand behind trees there.
  // 3008 20th Avenue: a slate roof between stepped gable ends, a chimney in the southern one, and French windows trimmed in black.
  '0043373': [
    [-6843.97,
      box({ wall: 0xe9e8e6, trim: 0xe2e1de, door: 0xe9e8e6, garage: false, blank: 1, bare: true, tile: 0x55565a, end: 0xe9e8e6,
        rake: 0xe2e1de, storey: 3.45, saddle: [0.3, 6.5, 4.1, 2.05, 0, true],
      battens: [[1.5, 1.95, 0.46, 0xe8e8e6, 3.06, 1.52, 0.09], [4.77, 5.23, 0.46, 0xe8e8e6, 3.16, 1.62, 0.09],
        [0.38, 2.57, 0.17, 0x2a2a2c, 3.23, 0.78, 0.55], [3.68, 5.87, 0.17, 0x2a2a2c, 3.31, 0.86, 0.55],
        [4.72, 5.23, 0.26, 0x2a2a2c, 5.14, 0.98, 0.09]],
      slabs: [[0, 0.32, 0.25, 0.9, 0, 0xe9e8e6, 0.4], [0, 0.32, 0.25, 1.09, -0.4, 0xe9e8e6, 0.35],
        [0, 0.32, 0.25, 1.46, -0.75, 0xe9e8e6, 0.35], [0, 0.32, 0.25, 1.84, -1.1, 0xe9e8e6, 0.35],
        [0, 0.32, 0.25, 2.21, -1.45, 0xe9e8e6, 0.35], [0, 0.32, 0.25, 2.4, -1.8, 0xe9e8e6, 0.6],
        [0, 0.32, 0.25, 2.13, -2.4, 0xe9e8e6, 0.42], [0, 0.32, 0.25, 1.59, -2.82, 0xe9e8e6, 0.43],
        [0, 0.32, 0.25, 1.06, -3.25, 0xe9e8e6, 0.42], [0, 0.32, 0.25, 0.52, -3.67, 0xe9e8e6, 0.42],
        [6.5, 6.82, 0.25, 0.9, 0, 0xe9e8e6, 0.4], [6.5, 6.82, 0.25, 1.02, -0.4, 0xe9e8e6, 0.2],
        [6.5, 6.82, 0.25, 1.26, -0.6, 0xe9e8e6, 0.2], [6.5, 6.82, 0.25, 1.49, -0.8, 0xe9e8e6, 0.2],
        [6.5, 6.82, 0.25, 1.73, -1, 0xe9e8e6, 0.2], [6.3, 6.84, 0.25, 2.65, -1.2, 0xe9e8e6, 1.8],
        [6.22, 6.92, -2.15, 0.15, -1.12, 0xdcdbd8, 1.96], [6.45, 6.7, -2.4, 0.4, -1.95, 0xb9bbbd, 0.25],
        [6.5, 6.82, 0.25, 1.12, -3, 0xe9e8e6, 0.37], [6.5, 6.82, 0.25, 0.77, -3.37, 0xe9e8e6, 0.37],
        [6.5, 6.82, 0.25, 0.42, -3.73, 0xe9e8e6, 0.37],
        [0, 6.84, 0.23, 0.12, 0.08, 0xdcdbd8], [1.1, 2.35, 3.23, 2.5, 0.04, 0x2a2a2c], [1.18, 2.27, 3.15, 1.7, 0.05, 0xe8e8e6],
        [1.27, 2.18, 3.06, 1.52, 0.07, 0x6d767e], [1.18, 2.27, 1.45, 0.64, 0.05, 0xe8e8e6], [1.27, 2.18, 1.36, 0.46, 0.07, 0x6d767e],
        [4.35, 5.65, 3.33, 2.6, 0.04, 0x2a2a2c], [4.45, 5.55, 3.25, 1.8, 0.05, 0xe8e8e6], [4.54, 5.46, 3.16, 1.62, 0.07, 0x6d767e],
        [4.45, 5.55, 1.45, 0.64, 0.05, 0xe8e8e6], [4.54, 5.46, 1.36, 0.46, 0.07, 0x8d949a],
        [0.4, 2.55, 3.45, 0.22, 0.5, 0xe2e1de], [0.3, 2.65, 3.31, 0.08, 0.55, 0x2a2a2c, 0.55],
        [0.3, 2.65, 2.5, 0.05, 0.55, 0x2a2a2c, 0.05], [0.3, 0.34, 2.5, 0.05, 0.55, 0x2a2a2c, 0.55],
        [2.61, 2.65, 2.5, 0.05, 0.55, 0x2a2a2c, 0.55], [3.7, 5.85, 3.53, 0.22, 0.5, 0xe2e1de],
        [3.6, 5.95, 3.39, 0.08, 0.55, 0x2a2a2c, 0.55], [3.6, 5.95, 2.5, 0.05, 0.55, 0x2a2a2c, 0.05],
        [3.6, 3.64, 2.5, 0.05, 0.55, 0x2a2a2c, 0.55], [5.91, 5.95, 2.5, 0.05, 0.55, 0x2a2a2c, 0.55], [4.45, 5.5, 5.3, 1.3, 0.04, 0x2a2a2c],
        [4.5, 5.45, 5.23, 1.16, 0.05, 0x2a2a2c], [4.59, 5.36, 5.14, 0.98, 0.07, 0x5d6872], [4.35, 5.6, 5.4, 0.11, 0.1, 0xe2e1de],
        [3.35, 3.52, 0.65, 0.45, 0.16, 0xcfcecb], [0, 6.84, 7.35, 1.68, 0.04, 0x8d6f62]],
      discs: [[1.72, -0.55, 0.12, 0.17, 0.06, 0x2a2a2c], [1.38, -0.63, 0.17, 0.08, 0.06, 0x2a2a2c],
        [2.06, -0.63, 0.17, 0.08, 0.06, 0x2a2a2c], [5, -0.55, 0.12, 0.17, 0.06, 0x2a2a2c], [4.66, -0.63, 0.17, 0.08, 0.06, 0x2a2a2c],
        [5.34, -0.63, 0.17, 0.08, 0.06, 0x2a2a2c]], hedges: [[0.1, 4.2, 1.7, 1.7]], plants: [0.3, 1.4, 2.5, 3.6, 6.3] }, 1, 1)],
    [-6844.66,
      box({ wall: 0xe9e8e6, trim: 0xe2e1de, door: 0xe9e8e6, garage: false, blank: 1, bare: true,
        slabs: [[0.42, 0.95, 2.1, 1.25, 0.04, 0x2a2a2c], [0.51, 0.86, 2.01, 1.07, 0.06, 0x8d949a],
        [0.51, 0.86, 1.5, 0.05, 0.08, 0x2a2a2c, 0.03], [0, 3.34, 7.35, 1.68, 0.04, 0x8d6f62]] }, 1, 1)],
    [-6841.41,
      box({ wall: 0xe9e8e6, trim: 0xe2e1de, door: 0xe9e8e6, garage: false, blank: 1, bare: true,
        slabs: [[0.06, 0.5, 2.25, 1.25, 0.04, 0x2a2a2c], [0.15, 0.41, 2.16, 1.07, 0.06, 0x8d949a],
        [0.15, 0.41, 1.65, 0.05, 0.08, 0x2a2a2c, 0.03], [0, 2.6, 7.35, 1.68, 0.04, 0x8d6f62]] }, 1, 1)],
    [-6838.8,
      box({ wall: 0xe9e8e6, trim: 0xe2e1de, door: 0xe9e8e6, garage: false, blank: 1, bare: true,
        slabs: [[0.06, 0.85, 2.35, 1.2, 0.04, 0x2a2a2c], [0.15, 0.76, 2.26, 1.02, 0.06, 0x8d949a],
        [0.15, 0.76, 1.78, 0.05, 0.08, 0x2a2a2c, 0.03]] }, 1, 1)],
    [-6838.9,
      box({ wall: 0xe9e8e6, trim: 0xe2e1de, door: 0xe9e8e6, garage: false, blank: 1, bare: true,
        slabs: [[0.06, 1, 2.35, 1.2, 0.04, 0x2a2a2c], [0.15, 0.91, 2.26, 1.02, 0.06, 0x8d949a],
        [0.15, 0.91, 1.78, 0.05, 0.08, 0x2a2a2c, 0.03]] }, 1, 1)],
    [-6826.44, side(0xe9e8e6)],
    [-6839.15, side(0xe9e8e6)],
  ],
  // 3016: olive, two tall windows under clipped pediments that break the brown eave, and a dark hipped roof.
  '0030104': [
    [-6845.09,
      box({ wall: 0x989580, trim: 0xe6e3da, door: 0x989580, garage: false, blank: 1, bare: true, fascia: 0x4f3f3c, tile: 0x46484c,
        storey: 3.1, mansards: [[-0.35, 8.15, 0, 2.05, 2.1, 0.35, 4.6]], alley: [-1.35, -0.1, 0x94806a, -1.4],
      battens: [[1.77, 2.4, 0.63, 0xe6e3da, 2.79, 2.22, 0.35], [5.41, 6.04, 0.63, 0xe6e3da, 2.79, 2.22, 0.35],
        [1.05, 2.89, 0.15, 0x2a2a2c, 3.05, 0.9, 0.7], [4.8, 6.6, 0.15, 0x2a2a2c, 3.05, 0.9, 0.7],
        [1.75, 2.23, 0.48, 0xe6e3da, 5.11, 1.14, 0.08], [5.38, 5.87, 0.49, 0xe6e3da, 5.11, 1.14, 0.08]],
      slabs: [[-0.05, 7.85, 0.35, 0.33, 0.1, 0x4f3f3c], [1.4, 2.76, 0.55, 0.95, 0.3, 0x989580], [5.04, 6.4, 0.55, 0.95, 0.3, 0x989580],
        [1.13, 1.33, 0.8, 0.82, 0.34, 0x4f3f3c], [2.83, 3.03, 0.8, 0.82, 0.34, 0x4f3f3c], [4.77, 4.97, 0.8, 0.82, 0.34, 0x4f3f3c],
        [6.47, 6.67, 0.8, 0.82, 0.34, 0x4f3f3c], [1.5, 2.66, -0.3, 0.15, 0.45, 0x56575b, 1], [5.14, 6.3, -0.3, 0.15, 0.45, 0x56575b, 1],
        [1.36, 2.8, 2.88, 2.4, 0.32, 0xe6e3da], [1.45, 2.71, 2.79, 2.22, 0.34, 0x6d767e], [1.36, 2.8, 1.32, 0.84, 0.33, 0xe6e3da],
        [1.45, 2.71, 1.23, 0.66, 0.35, 0x8d949a], [5, 6.44, 2.88, 2.4, 0.32, 0xe6e3da], [5.09, 6.35, 2.79, 2.22, 0.34, 0x6d767e],
        [5, 6.44, 1.32, 0.84, 0.33, 0xe6e3da], [5.09, 6.35, 1.23, 0.66, 0.35, 0x8d949a], [0.97, 2.97, 3.13, 0.08, 0.7, 0x2a2a2c, 0.7],
        [0.97, 2.97, 2.2, 0.05, 0.7, 0x2a2a2c, 0.05], [0.97, 1.01, 2.2, 0.05, 0.7, 0x2a2a2c, 0.7],
        [2.93, 2.97, 2.2, 0.05, 0.7, 0x2a2a2c, 0.7], [4.72, 6.68, 3.13, 0.08, 0.7, 0x2a2a2c, 0.7],
        [4.72, 6.68, 2.2, 0.05, 0.7, 0x2a2a2c, 0.05], [4.72, 4.76, 2.2, 0.05, 0.7, 0x2a2a2c, 0.7],
        [6.64, 6.68, 2.2, 0.05, 0.7, 0x2a2a2c, 0.7],
        [1.42, 2.56, 5.2, 1.32, 0.04, 0xe6e3da], [1.51, 2.47, 5.11, 1.14, 0.06, 0x8d949a], [1.32, 2.66, 5.3, 0.12, 0.1, 0xe6e3da],
        [5.05, 6.2, 5.2, 1.32, 0.04, 0xe6e3da], [5.14, 6.11, 5.11, 1.14, 0.06, 0x8d949a], [4.95, 6.3, 5.3, 0.12, 0.1, 0xe6e3da],
        [1.36, 2.62, 3.9, 0.04, 0.14, 0x2a2a2c], [5, 6.26, 3.9, 0.04, 0.14, 0x2a2a2c], [3.82, 4, 0.8, 0.45, 0.2, 0x4f3f3c]],
      struts: [[1.1, -0.08, 1.7, -0.5, 0.38, 0x4f3f3c, 0.18], [1.7, -0.5, 2.46, -0.5, 0.38, 0x4f3f3c, 0.18],
        [2.46, -0.5, 3.06, -0.08, 0.38, 0x4f3f3c, 0.18], [4.74, -0.08, 5.34, -0.5, 0.38, 0x4f3f3c, 0.18],
        [5.34, -0.5, 6.1, -0.5, 0.38, 0x4f3f3c, 0.18], [6.1, -0.5, 6.7, -0.08, 0.38, 0x4f3f3c, 0.18]],
      discs: [[2.08, -0.18, 0.34, 0.11, 0.35, 0xe2ddd0], [2.08, -0.04, 0.15, 0.17, 0.36, 0xe2ddd0],
        [5.72, -0.18, 0.34, 0.11, 0.35, 0xe2ddd0], [5.72, -0.04, 0.15, 0.17, 0.36, 0xe2ddd0]],
        hedges: [[-0.1, 7.9, 2.2, 0.7], [-0.05, 1.25, 1.2, 2.1], [6.15, 7.75, 1.2, 1.95]] }, 1, 1)],
    [-6845.96,
      box({ wall: 0x989580, trim: 0xe6e3da, door: 0x989580, garage: false, blank: 1, bare: true,
        slabs: [[0, 4.55, 0.35, 0.33, 0.1, 0x4f3f3c], [1.02, 2.08, 2.35, 1.75, 0.04, 0xe6e3da], [1.11, 1.99, 2.26, 1.57, 0.06, 0x8d949a],
        [4.85, 6.95, 2.35, 1.55, 0.04, 0xe6e3da], [4.94, 6.86, 2.26, 1.37, 0.06, 0x8d949a], [2.9, 3, 6.6, 6.25, 0.08, 0x7a765a],
        [2.7, 3.9, 0.1, 2.05, -0.35, 0xb3a583, 0.75], [2.62, 3.98, -1.7, 0.15, -0.27, 0xa59876, 0.91],
        [5.9, 6.5, 4.25, 0.55, 0.04, 0x4f3f3c], [5.99, 6.41, 4.16, 0.37, 0.06, 0x5d6872]] }, 1, 1)],
    [-6824.61, side(0x989580)],
    [-6840.47, side(0x989580)],
  ],
  // 3020: pale grey with black shutters, a boarded pediment with a scalloped edge, a long iron balcony on brackets, and cloud-pruned pines.
  '0029847': [
    [-6846.8,
      box({ wall: 0xb9bdc4, trim: 0xe4e6ea, door: 0xb9bdc4, garage: false, blank: 1, bare: true, tile: 0x55575b, end: 0xb9bdc4,
        rake: 0x34363c, storey: 3.2, fill: [[-1.12, 0, 1.1, 0]], saddle: [-1.15, 6.75, 4.9, 1.45, 0, true], peak: [2.9, 5, 1.5],
        alley: [-2.15, -1.15, 0x9c9890, -0.75],
      battens: [[1.4, 1.98, 0.58, 0xe4e6ea, 2.89, 2.15, 0.08], [3.51, 4.11, 0.6, 0xe4e6ea, 2.89, 2.15, 0.08],
        [0.08, 5.42, 0.17, 0x34363c, 3.12, 0.94, 0.82], [0.67, 1.2, 0.53, 0x34363c, 5.26, 1.29, 0.08],
        [4.21, 4.74, 0.53, 0x34363c, 5.26, 1.29, 0.08]],
      slabs: [[0.3, 5.5, 0.12, 0.14, 0.3, 0x34363c], [0.4, 0.6, 0.2, 0.1, 0.3, 0x34363c, 0.05], [0.7, 0.9, 0.2, 0.1, 0.3, 0x34363c, 0.05],
        [1, 1.2, 0.2, 0.1, 0.3, 0x34363c, 0.05], [1.3, 1.5, 0.2, 0.1, 0.3, 0x34363c, 0.05], [1.6, 1.8, 0.2, 0.1, 0.3, 0x34363c, 0.05],
        [1.9, 2.1, 0.2, 0.1, 0.3, 0x34363c, 0.05], [2.2, 2.4, 0.2, 0.1, 0.3, 0x34363c, 0.05], [2.5, 2.7, 0.2, 0.1, 0.3, 0x34363c, 0.05],
        [2.8, 3, 0.2, 0.1, 0.3, 0x34363c, 0.05], [3.1, 3.3, 0.2, 0.1, 0.3, 0x34363c, 0.05], [3.4, 3.6, 0.2, 0.1, 0.3, 0x34363c, 0.05],
        [3.7, 3.9, 0.2, 0.1, 0.3, 0x34363c, 0.05], [4, 4.2, 0.2, 0.1, 0.3, 0x34363c, 0.05], [4.3, 4.5, 0.2, 0.1, 0.3, 0x34363c, 0.05],
        [4.6, 4.8, 0.2, 0.1, 0.3, 0x34363c, 0.05], [4.9, 5.1, 0.2, 0.1, 0.3, 0x34363c, 0.05], [5.2, 5.4, 0.2, 0.1, 0.3, 0x34363c, 0.05],
        [-1.12, 0.3, 0.15, 0.15, 0.2, 0x34363c], [5.5, 6.47, 0.15, 0.15, 0.2, 0x34363c],
        [0.28, 0.95, 2.98, 2.33, 0.07, 0x34363c], [2.42, 3.05, 2.98, 2.33, 0.07, 0x34363c], [4.57, 5.28, 2.98, 2.33, 0.07, 0x34363c],
        [0.34, 0.89, 0.75, 0.03, 0.085, 0x4a4c53], [0.34, 0.89, 0.89, 0.03, 0.085, 0x4a4c53], [0.34, 0.89, 1.03, 0.03, 0.085, 0x4a4c53],
        [0.34, 0.89, 1.17, 0.03, 0.085, 0x4a4c53], [0.34, 0.89, 1.31, 0.03, 0.085, 0x4a4c53], [0.34, 0.89, 1.45, 0.03, 0.085, 0x4a4c53],
        [0.34, 0.89, 1.59, 0.03, 0.085, 0x4a4c53], [0.34, 0.89, 1.73, 0.03, 0.085, 0x4a4c53], [2.48, 2.99, 0.75, 0.03, 0.085, 0x4a4c53],
        [2.48, 2.99, 0.89, 0.03, 0.085, 0x4a4c53], [2.48, 2.99, 1.03, 0.03, 0.085, 0x4a4c53], [2.48, 2.99, 1.17, 0.03, 0.085, 0x4a4c53],
        [2.48, 2.99, 1.31, 0.03, 0.085, 0x4a4c53], [2.48, 2.99, 1.45, 0.03, 0.085, 0x4a4c53], [2.48, 2.99, 1.59, 0.03, 0.085, 0x4a4c53],
        [2.48, 2.99, 1.73, 0.03, 0.085, 0x4a4c53], [4.63, 5.22, 0.75, 0.03, 0.085, 0x4a4c53], [4.63, 5.22, 0.89, 0.03, 0.085, 0x4a4c53],
        [4.63, 5.22, 1.03, 0.03, 0.085, 0x4a4c53], [4.63, 5.22, 1.17, 0.03, 0.085, 0x4a4c53], [4.63, 5.22, 1.31, 0.03, 0.085, 0x4a4c53],
        [4.63, 5.22, 1.45, 0.03, 0.085, 0x4a4c53], [4.63, 5.22, 1.59, 0.03, 0.085, 0x4a4c53], [4.63, 5.22, 1.73, 0.03, 0.085, 0x4a4c53],
        [1.02, 2.36, 2.98, 2.33, 0.04, 0xe4e6ea], [1.11, 2.27, 2.89, 2.15, 0.06, 0xaab0b5], [1.05, 2.33, 1.18, 0.08, 0.08, 0xe4e6ea],
        [3.12, 4.5, 2.98, 2.33, 0.04, 0xe4e6ea], [3.21, 4.41, 2.89, 2.15, 0.06, 0xaab0b5], [3.15, 4.47, 1.18, 0.08, 0.08, 0xe4e6ea],
        [0.9, 2.55, 0.58, 0.1, 0.12, 0xe4e6ea], [2.95, 4.7, 0.58, 0.1, 0.12, 0xe4e6ea],
        [-0.05, 5.55, 3.32, 0.2, 0.85, 0xe4e6ea], [0, 5.5, 3.2, 0.08, 0.82, 0x34363c, 0.82], [0, 5.5, 2.23, 0.05, 0.82, 0x34363c, 0.05],
        [0, 0.04, 2.23, 0.05, 0.82, 0x34363c, 0.82], [5.46, 5.5, 2.23, 0.05, 0.82, 0x34363c, 0.82],
        [0.01, 0.23, 3.65, 0.35, 0.55, 0xe4e6ea], [1.76, 1.98, 3.65, 0.35, 0.55, 0xe4e6ea], [3.52, 3.74, 3.65, 0.35, 0.55, 0xe4e6ea],
        [5.27, 5.49, 3.65, 0.35, 0.55, 0xe4e6ea], [-1.12, 0, 3.3, 0.12, 0.05, 0xd2d5da], [5.5, 6.47, 3.3, 0.12, 0.05, 0xd2d5da],
        [0.18, 0.36, 0.6, 0.38, 0.18, 0x34363c], [5.38, 5.56, 0.6, 0.38, 0.18, 0x34363c],
        [0.32, 1.55, 5.35, 1.47, 0.04, 0x34363c], [0.41, 1.46, 5.26, 1.29, 0.06, 0x6d767e], [3.85, 5.1, 5.35, 1.47, 0.04, 0x34363c],
        [3.94, 5.01, 5.26, 1.29, 0.06, 0x6d767e], [-1.1, 6.4, 4, 0.03, 0.02, 0xaaaeb5], [-1.1, 6.4, 4.6, 0.03, 0.02, 0xaaaeb5],
        [-1.1, 6.4, 5.2, 0.03, 0.02, 0xaaaeb5], [-1.1, 6.4, 5.8, 0.03, 0.02, 0xaaaeb5], [-1.1, 6.4, 6.4, 0.03, 0.02, 0xaaaeb5]],
      discs: [[2.9, 0.75, 0.19, 0.19, 0.32, 0x34363c]], struts: [[2.9, -1.45, 2.9, -2, 0.2, 0x34363c, 0.05]],
      hedges: [[-0.95, 6.7, 2.3, 0.6]], plants: [-0.5, 0.7, 1.9, 3.1, 4.3, 5.5] }, 1, 1)],
    [-6847,
      box({ wall: 0xb9bdc4, trim: 0xe4e6ea, door: 0xb9bdc4, garage: false, blank: 1, bare: true, drop: -0.35,
        slabs: [[0.95, 2.35, 2.53, 1.83, 0.04, 0x34363c], [1.04, 2.26, 2.44, 1.65, 0.06, 0xaab0b5],
        [1.04, 2.26, 1.64, 0.05, 0.08, 0x34363c, 0.03], [5.5, 8.1, 2.45, 1.55, 0.04, 0x34363c], [5.59, 8.01, 2.36, 1.37, 0.06, 0xaab0b5],
        [0, 5.4, 3.5, 0.12, 0.05, 0x8d9098], [0.2, 0.4, 0.15, 0.1, 0.1, 0x8a8d94, 0.05], [0.51, 0.71, 0.15, 0.1, 0.1, 0x8a8d94, 0.05],
        [0.81, 1.01, 0.15, 0.1, 0.1, 0x8a8d94, 0.05], [1.12, 1.32, 0.15, 0.1, 0.1, 0x8a8d94, 0.05],
        [1.42, 1.62, 0.15, 0.1, 0.1, 0x8a8d94, 0.05], [1.73, 1.93, 0.15, 0.1, 0.1, 0x8a8d94, 0.05],
        [2.04, 2.24, 0.15, 0.1, 0.1, 0x8a8d94, 0.05], [2.34, 2.54, 0.15, 0.1, 0.1, 0x8a8d94, 0.05],
        [2.65, 2.85, 0.15, 0.1, 0.1, 0x8a8d94, 0.05], [2.95, 3.15, 0.15, 0.1, 0.1, 0x8a8d94, 0.05],
        [3.26, 3.46, 0.15, 0.1, 0.1, 0x8a8d94, 0.05], [3.56, 3.76, 0.15, 0.1, 0.1, 0x8a8d94, 0.05],
        [3.87, 4.07, 0.15, 0.1, 0.1, 0x8a8d94, 0.05], [4.18, 4.38, 0.15, 0.1, 0.1, 0x8a8d94, 0.05],
        [4.48, 4.68, 0.15, 0.1, 0.1, 0x8a8d94, 0.05], [4.79, 4.99, 0.15, 0.1, 0.1, 0x8a8d94, 0.05],
        [5.09, 5.29, 0.15, 0.1, 0.1, 0x8a8d94, 0.05], [5.4, 5.6, 0.15, 0.1, 0.1, 0x8a8d94, 0.05], [2.95, 3.2, -0.55, 0.6, 0.06, 0x34363c],
        [4.8, 5.9, 4.65, 0.75, 0.04, 0x34363c], [4.89, 5.81, 4.56, 0.57, 0.06, 0x5d6872]] }, 1, 1)],
    [-6825.57, side(0xb9bdc4)],
    [-6841.39, side(0xb9bdc4)],
  ],
  // 3028: grey, a hipped front room with a louvred vent, and a raised eave with plaster leaves over the window of the set-back half.
  '0052343': [
    [-6843.2,
      box({ wall: 0xa9adb3, trim: 0xe8e8e8, door: 0xa9adb3, garage: false, blank: 1, bare: true, tile: 0x6a6b6c, end: 0xa9adb3,
        rake: 0xe8e8e8, storey: 4.85, saddle: [-0.25, 9.3, 3.8, 1.4, 0, true], arches: [[1.85, 1.7, 0.45]],
      battens: [[1.51, 2.04, 0.54, 0xe8e8e8, 1.36, 0.97, 0.3]],
      slabs: [[-0.2, 1, 0.15, 0.13, 0.3, 0xe8e8e8, 0.3], [2.7, 4.5, 0.15, 0.13, 0.3, 0xe8e8e8, 0.3], [1, 2.7, 0.35, 0.4, 0.24, 0xa9adb3],
        [1.15, 2.4, 1.45, 1.15, 0.26, 0xe8e8e8], [1.24, 2.31, 1.36, 0.97, 0.28, 0x8d949a], [0.72, 0.9, 0.5, 0.35, 0.2, 0xd8d9da],
        [3.05, 4.1, 1.9, 0.17, 0.7, 0xe8e8e8, 0.7], [3.05, 4.1, 2.05, 0.15, 0.74, 0xe8e8e8, 0.06],
        [3.28, 4.12, 4.33, 2.26, 0.04, 0xe8e8e8], [3.38, 4.02, 4.33, 2.16, 0.06, 0xd2d4d6], [3.6, 3.8, 2.85, 0.4, 0.07, 0xc2c5c8],
        [1.05, 1.5, 4, 0.95, 0.04, 0xe8e8e8], [1.14, 1.41, 3.91, 0.77, 0.06, 0x6d767e], [1.14, 1.41, 3.55, 0.05, 0.08, 0xe8e8e8, 0.03],
        [2.65, 4.1, 5.85, 1.52, 0.7, 0x8c4a44], [2.65, 4.1, 5.85, 1.3, 1, 0x8c4a44], [2.65, 4.1, 5.85, 1.08, 1.3, 0x8c4a44],
        [2.65, 4.1, 5.85, 0.86, 1.6, 0x8c4a44], [2.65, 4.1, 5.85, 0.64, 1.9, 0x8c4a44], [2.2, 2.63, 5.85, 1.65, 0.7, 0xb9bdc2],
        [2.2, 2.63, 5.85, 1.25, 1.3, 0xb9bdc2], [2.2, 2.63, 5.85, 0.9, 1.9, 0xb9bdc2]],
      discs: [[1.85, 0.2, 0.3, 0.1, 0.28, 0xe8e8e8], [1.85, 0.27, 0.14, 0.16, 0.29, 0xe8e8e8]], plants: [0.3, 1.9] }, 1, 1)],
    [-6843.64,
      box({ wall: 0xa9adb3, trim: 0xe8e8e8, door: 0xa9adb3, garage: false, blank: 1, bare: true, drop: 1.35,
        slabs: [[2.72, 3.68, 2.6, 1.7, 0.04, 0xe8e8e8], [2.81, 3.59, 2.51, 1.52, 0.06, 0x3f464e], [0, 3.96, 0.2, 0.12, 0.08, 0xd8d9da]] },
        1, 1)],
    [-6847.58,
      box({ wall: 0xa9adb3, trim: 0xe8e8e8, door: 0xa9adb3, garage: false, blank: 1, bare: true, drop: 1.35, tile: 0x6a6b6c, storey: 4.4,
        mansards: [[-0.35, 5.05, 0, 1.35, 2.3, 0.4, 3.9]],
      battens: [[1.92, 2.77, 0.85, 0xe8e8e8, 2.79, 2.2, 0.08]],
      slabs: [[-4.53, 4.71, 0.1, 1.45, -4, 0xa9adb3, 0.16], [-0.35, 5.05, 0.12, 0.14, 0.42, 0xe8e8e8, 0.3],
        [0, 4.74, 0.35, 0.09, 0.06, 0xd8d9da], [2.2, 2.66, -0.35, 0.43, -0.5, 0xe8e8e8, 0.6],
        [2.27, 2.59, -0.42, 0.3, -0.48, 0x8a8c8e, 0.05], [1.4, 3.28, 2.88, 2.38, 0.04, 0xe8e8e8], [1.49, 3.19, 2.79, 2.2, 0.06, 0x5d6872],
        [2.22, 2.46, 0.5, 0.36, 0.1, 0xe8e8e8], [1.28, 3.4, 3, 0.12, 0.12, 0xe8e8e8]], hedges: [[-0.9, 5, 2.1, 0.65]],
        plants: [0.9, 4.1] }, 1, 1)],
    [-6848.09,
      box({ wall: 0xa9adb3, trim: 0xe8e8e8, door: 0xa9adb3, garage: false, blank: 1, bare: true, cut: [-4, 1.35],
        slabs: [[4.6, 5.6, 3.35, 1.35, 0.04, 0xe8e8e8], [4.69, 5.51, 3.26, 1.17, 0.06, 0x6d767e],
        [4.1, 5, 0.45, 2.35, -0.1, 0xb9bdc2, 0.7], [4.02, 5.08, -1.63, 0.14, -0.04, 0xd8d9da, 0.82],
        [4.4, 4.7, -1.9, 0.45, -0.3, 0xd8d9da, 0.3]] }, 1, 1)],
    [-6828.53, side(0xa9adb3)],
  ],
  // 3036: red tiles over tan plaster, a gable with a dark red panel over the wide window, and its roof swept down over the arched doorway.
  '0047797': [
    [-6843.68,
      box({ wall: 0x968a77, trim: 0xeeeeea, door: 0x968a77, garage: false, blank: 1, bare: true, fascia: 0x4a3230, tile: 0x87574c,
        storey: 5.15, mansards: [[-0.35, 9.9, 0, 0.95, 1.7, 0.35, 3.6]],
      battens: [[0.83, 1.48, 0.65, 0xeeeeea, 1.66, 1.4, 0.1]],
      slabs: [[0.33, 1.98, 1.85, 1.77, 0.04, 0x6a2a30], [0.42, 1.9, 1.75, 1.58, 0.06, 0xeeeeea], [0.51, 1.81, 1.66, 1.4, 0.08, 0x8d949a],
        [0.51, 1.81, 1.22, 0.05, 0.1, 0xeeeeea, 0.03], [0.51, 1.81, 0.75, 0.05, 0.1, 0xeeeeea, 0.03],
        [0.25, 2.05, 1.97, 0.12, 0.09, 0x8a7c65], [1.2, 1.92, 4.3, 1.03, 0.04, 0x2a2a2c], [1.27, 1.85, 4.22, 0.87, 0.06, 0xeeeeea],
        [1.36, 1.76, 4.13, 0.69, 0.08, 0x5d6872], [1.36, 1.76, 3.81, 0.05, 0.1, 0xeeeeea, 0.03], [2.78, 2.88, 2.25, 2.2, 0.08, 0x4a3a38],
        [2.95, 3.45, 6.25, 4.2, 1.1, 0x968a77, 1.1], [3.4, 4.6, 2.3, 0.4, 1.1, 0x968a77, 0.3], [2.95, 3.4, 6.25, 1.4, 1.5, 0x968a77],
        [3.45, 4.6, 6.25, 4.1, 0.03, 0x8a7c65], [3.55, 4.5, 4.57, 2.22, 0.05, 0x7a1f24], [3.9, 4.2, 4.3, 0.07, 0.07, 0xc9a860],
        [3.45, 4.6, 6.25, 1.65, 1.1, 0xb5a58e], [3.45, 4.6, 6.25, 1.42, 1.4, 0xb5a58e], [3.45, 4.6, 6.25, 1.19, 1.7, 0xb5a58e],
        [3.45, 4.6, 6.25, 0.96, 2, 0xb5a58e], [3.45, 4.6, 6.25, 0.73, 2.3, 0xb5a58e], [3.45, 3.62, 2.75, 0.5, 1.09, 0x968a77, 0.28],
        [4.3, 9.3, 0.05, 1.4, -3.9, 0x968a77, 5], [8.95, 9.7, 0.05, 2.5, -5, 0x968a77, 0.8]],
      struts: [[2.75, 1.87, 4.6, 1.15, 1.02, 0x87574c, 0.2], [2.75, 1.87, 4.6, 1.15, 0.82, 0x87574c, 0.2],
        [2.75, 1.87, 4.6, 1.15, 0.62, 0x87574c, 0.2], [2.75, 1.87, 4.6, 1.15, 0.42, 0x87574c, 0.2],
        [2.75, 1.87, 4.6, 1.15, 0.22, 0x87574c, 0.2]],
      discs: [[9.32, 2.45, 0.37, 0.45, -4.98, 0x968a77], [9.32, 2.35, 0.15, 0.32, -4.96, 0x2f2a28]], plants: [0.2, 2.4] }, 1, 1)],
    [-6844.23,
      box({ wall: 0x968a77, trim: 0xeeeeea, door: 0x968a77, garage: false, blank: 1, bare: true, drop: 1.6,
        slabs: [[2.4, 3.5, 2.45, 1.55, 0.04, 0x6a2a30], [2.5, 3.4, 2.37, 1.38, 0.06, 0xeeeeea], [2.59, 3.31, 2.28, 1.2, 0.08, 0x5d6872],
        [0, 3.77, 0.15, 0.15, 0.2, 0x4a3230, 0.2]] }, 1, 1)],
    [-6847.98,
      box({ wall: 0x968a77, trim: 0xeeeeea, door: 0x968a77, garage: false, blank: 1, bare: true, drop: 1.6, fascia: 0x4a3230,
        end: 0x968a77, tile: 0x87574c, rake: 0x87574c, storey: 5.05, jut: [0, 5.12], saddle: [0, 5.12, 3.9, 1.28, 0],
      slabs: [[-0.01, 5.06, 0.15, 1.75, -3.75, 0x968a77, 0.16], [1.82, 3.92, 3.05, 3.9, 0.37, 0x7a262c],
        [1.9, 3.85, 2.97, 2.87, 0.39, 0xeeeeea], [1.99, 3.76, 2.88, 2.69, 0.41, 0x9aa5a8], [2.75, 2.95, -0.25, 0.45, 0.4, 0x5a1a20],
        [1.84, 3.9, -0.75, 0.03, 0.385, 0x651f25], [1.84, 3.9, -0.45, 0.03, 0.385, 0x651f25], [1.84, 3.9, -0.15, 0.03, 0.385, 0x651f25],
        [1.78, 3.96, 3.15, 0.12, 0.45, 0x6a2a30]], plants: [1.7, 4.6] }, 1, 1)],
    [-6848.45, box({ wall: 0x968a77, trim: 0xeeeeea, door: 0x968a77, garage: false, blank: 1, bare: true, cut: [-3.75, 1.6] }, 1, 1)],
    [-6829.25, side(0x968a77)],
  ],
  // 3044: slate blue below and white boards above, a pedimented front room with a many-paned bay, an eight-sided window and a red door.
  '0050917': [
    [-6844.65,
      box({ wall: 0x5d616c, trim: 0xeceef0, door: 0x5d616c, garage: false, blank: 1, bare: true, end: 0xeceef0, tile: 0x43464e,
        storey: 5.35, mansards: [[-0.3, 9.75, 0, 0.95, 1.7, 0.35, 5]], arches: [[2, 2, 0.4]],
      battens: [[1.65, 2.25, 0.61, 0xeceef0, 1.81, 1.25, 0.1]],
      slabs: [[0, 4.43, 2.35, 2.35, 0.03, 0xeceef0], [0, 4.43, 0.3, 0.03, 0.035, 0xc3c6ca], [0, 4.43, 0.6, 0.03, 0.035, 0xc3c6ca],
        [0, 4.43, 0.9, 0.03, 0.035, 0xc3c6ca], [0, 4.43, 1.2, 0.03, 0.035, 0xc3c6ca], [0, 4.43, 1.5, 0.03, 0.035, 0xc3c6ca],
        [0, 4.43, 1.8, 0.03, 0.035, 0xc3c6ca], [0, 4.43, 2.1, 0.03, 0.035, 0xc3c6ca], [0, 4.43, 2.45, 0.18, 0.08, 0xeceef0],
        [0.5, 1.16, 1.9, 1.45, 0.08, 0x484c56], [2.72, 3.38, 1.9, 1.45, 0.08, 0x484c56], [1.25, 2.65, 1.9, 1.43, 0.06, 0xeceef0],
        [1.34, 2.56, 1.81, 1.25, 0.08, 0x9aa3ad], [1.35, 2.55, 0.58, 0.03, 0.09, 0xeceef0], [1.35, 2.55, 0.7, 0.03, 0.09, 0xeceef0],
        [1.35, 2.55, 0.82, 0.03, 0.09, 0xeceef0], [1.35, 2.55, 0.94, 0.03, 0.09, 0xeceef0], [1.35, 2.55, 1.06, 0.03, 0.09, 0xeceef0],
        [1.35, 2.55, 1.18, 0.03, 0.09, 0xeceef0], [1.35, 2.55, 1.3, 0.03, 0.09, 0xeceef0], [1.35, 2.55, 1.42, 0.03, 0.09, 0xeceef0],
        [1.35, 2.55, 1.54, 0.03, 0.09, 0xeceef0], [1.35, 2.55, 1.66, 0.03, 0.09, 0xeceef0], [1.35, 2.55, 1.78, 0.03, 0.09, 0xeceef0],
        [1.89, 1.95, 3.8, 0.7, 0.09, 0xeceef0], [1.58, 2.26, 3.48, 0.06, 0.09, 0xeceef0], [2.95, 3.58, 4.85, 2.4, 0.04, 0x454952],
        [2.95, 3.58, 3, 0.03, 0.05, 0x8a8e98], [2.95, 3.58, 3.55, 0.03, 0.05, 0x8a8e98], [2.95, 3.58, 4.1, 0.03, 0.05, 0x8a8e98],
        [3.6, 4.43, 4.77, 2.28, 0.04, 0xeceef0], [3.7, 4.4, 4.77, 2.18, 0.06, 0xb01c24],
        [3.6, 4.43, 6.45, 1.68, 0.9, 0x8f3f3a], [3.6, 4.43, 6.45, 1.44, 1.2, 0x8f3f3a], [3.6, 4.43, 6.45, 1.2, 1.5, 0x8f3f3a],
        [3.6, 4.43, 6.45, 0.96, 1.8, 0x8f3f3a], [3.6, 4.43, 6.45, 0.72, 2.1, 0x8f3f3a], [2.35, 3.6, 6.45, 1.62, 1, 0x9a5a50],
        [2.35, 3.6, 4.83, 0.08, 1.04, 0x8f4a42]],
      discs: [[1.92, -3.45, 0.5, 0.47, 0.05, 0xeceef0], [1.92, -3.45, 0.35, 0.33, 0.07, 0x3a4256]],
      struts: [[2.1, -0.85, 2.1, -1.5, -1.2, 0xc3c6ca, 0.05], [7, -0.85, 7, -1.5, -1.2, 0xc3c6ca, 0.05]], hedges: [[0.1, 2.2, 1.4, 0.55]],
      plants: [0.6, 1.7] }, 1, 1)],
    [-6845.12,
      box({ wall: 0x5d616c, trim: 0xeceef0, door: 0x5d616c, garage: false, blank: 1, bare: true, drop: 1.85,
        slabs: [[2.75, 3.72, 2.28, 1.66, 0.05, 0xeceef0], [2.84, 3.63, 2.19, 1.48, 0.07, 0x9aa3ad],
        [2.84, 3.63, 1.72, 0.05, 0.09, 0xeceef0, 0.03], [2.84, 3.63, 1.23, 0.05, 0.09, 0xeceef0, 0.03],
        [0, 4.23, 4.6, 1.6, 0.03, 0x484c56], [0, 4.23, 0.14, 0.14, 0.25, 0xeceef0, 0.25]] }, 1, 1)],
    [-6849.33,
      box({ wall: 0x5d616c, trim: 0xeceef0, door: 0x5d616c, garage: false, blank: 1, bare: true, drop: 1.85, end: 0xeceef0, tile: 0x43464e,
        rake: 0xeceef0, storey: 5, jut: [0, 5.03], saddle: [0, 5.03, 4, 1.5, 0],
      battens: [[1.74, 3.51, 0.59, 0xeceef0, 2.63, 1.86, 0.84]],
      slabs: [[0, 5.01, 0.1, 1.95, -4.2, 0xeceef0, 0.16], [-0.1, 1.05, 0.16, 0.18, 0.5, 0xeceef0], [4.1, 5.13, 0.16, 0.18, 0.5, 0xeceef0],
        [0, 0.9, 3, 2.84, 0.39, 0x454952], [4.35, 5.03, 3, 2.84, 0.39, 0x454952], [0, 0.9, 0.8, 0.03, 0.4, 0x8a8e98],
        [0, 0.9, 1.45, 0.03, 0.4, 0x8a8e98], [0, 0.9, 2.1, 0.03, 0.4, 0x8a8e98], [0, 0.9, 2.75, 0.03, 0.4, 0x8a8e98],
        [4.35, 5.03, 0.8, 0.03, 0.4, 0x8a8e98], [4.35, 5.03, 1.45, 0.03, 0.4, 0x8a8e98], [4.35, 5.03, 2.1, 0.03, 0.4, 0x8a8e98],
        [4.35, 5.03, 2.75, 0.03, 0.4, 0x8a8e98], [0.9, 4.35, 2.95, 2.4, 0.78, 0xeceef0], [1.15, 4.1, 0.55, 0.13, 0.78, 0xeceef0],
        [1.65, 3.6, 0.42, 0.12, 0.78, 0xeceef0], [2.15, 3.1, 0.3, 0.09, 0.78, 0xeceef0],
        [1.35, 3.9, 2.72, 2.04, 0.8, 0xeceef0], [1.44, 3.81, 2.63, 1.86, 0.82, 0x9fa6ab], [1.44, 3.81, 2.19, 0.05, 0.84, 0xeceef0, 0.03],
        [1.44, 3.81, 1.72, 0.05, 0.84, 0xeceef0, 0.03], [1.44, 3.81, 1.26, 0.05, 0.84, 0xeceef0, 0.03],
        [1.43, 1.57, 0.62, 0.09, 0.82, 0xd6d9dc, 0.05], [1.68, 1.82, 0.62, 0.09, 0.82, 0xd6d9dc, 0.05],
        [1.93, 2.07, 0.62, 0.09, 0.82, 0xd6d9dc, 0.05], [2.18, 2.32, 0.62, 0.09, 0.82, 0xd6d9dc, 0.05],
        [2.43, 2.57, 0.62, 0.09, 0.82, 0xd6d9dc, 0.05], [2.68, 2.82, 0.62, 0.09, 0.82, 0xd6d9dc, 0.05],
        [2.93, 3.07, 0.62, 0.09, 0.82, 0xd6d9dc, 0.05], [3.18, 3.32, 0.62, 0.09, 0.82, 0xd6d9dc, 0.05],
        [3.43, 3.57, 0.62, 0.09, 0.82, 0xd6d9dc, 0.05], [3.68, 3.82, 0.62, 0.09, 0.82, 0xd6d9dc, 0.05],
        [0.95, 4.3, 4.6, 1.65, 0.72, 0x93574e], [1.55, 1.8, -0.9, 1.05, -2.2, 0xc3c6ca, 0.25]],
      discs: [[2.55, 0.65, 0.18, 0.18, 0.33, 0xc3c6ca], [2.55, 0.65, 0.13, 0.13, 0.34, 0x6d737d]], hedges: [[-0.2, 5.6, 2.3, 0.5]],
      plants: [1.5, 4.7] }, 1, 1)],
    [-6849.8, box({ wall: 0x5d616c, trim: 0xeceef0, door: 0x5d616c, garage: false, blank: 1, bare: true, cut: [-4.2, 1.85] }, 1, 1)],
    [-6830.29, side(0x5d616c)],
  ],
  // 3052: a flat-roofed front room with corner windows and white bands, seen aslant, and a white iron rail on the terrace before the door.
  '0051150': [
    [-6846.46,
      box({ wall: 0xb5ac98, trim: 0xe6e2d6, door: 0xb5ac98, garage: false, blank: 1, bare: true, tile: 0x4a4b50, storey: 4.85,
        mansards: [[-0.45, 9.7, 0, 0.7, 2.3, 0.55, 7]],
      battens: [[1.87, 2.98, 0.56, 0xe6e2d6, 1.66, 1.22, 0.08], [2.24, 2.43, 0.2, 0xe6e2d6, 3.76, 0.67, 0.08],
        [1.48, 3.17, 0.56, 0xe6e2d6, 4.55, 0.8, 1.45]],
      slabs: [[0, 4.56, 0.2, 0.2, 0.3, 0xe6e2d6, 0.3], [1.5, 3.35, 1.75, 1.4, 0.04, 0xe6e2d6], [1.59, 3.26, 1.66, 1.22, 0.06, 0x5d6872],
        [1.4, 3.45, 1.87, 0.12, 0.1, 0xe6e2d6], [0, 4.56, 2.2, 0.25, 0.06, 0xe6e2d6], [2.05, 2.62, 3.85, 0.85, 0.04, 0xe6e2d6],
        [2.14, 2.53, 3.76, 0.67, 0.06, 0x56606a], [2.14, 2.53, 3.56, 0.05, 0.08, 0xe6e2d6, 0.03],
        [2.14, 2.53, 3.34, 0.05, 0.08, 0xe6e2d6, 0.03], [3.7, 4.5, 4.55, 2.25, 0.03, 0x5a2a2e], [3.4, 4.56, 2.2, 0.23, 0.9, 0xe6e2d6, 0.9],
        [3.05, 3.4, 2.2, 0.23, 0.6, 0xe6e2d6, 0.6],
        [0, 4.56, 6.15, 1.55, 1.5, 0xb5ac98], [0, 3.45, 4.7, 0.12, 1.56, 0x8a4a44], [1.2, 3.45, 4.63, 0.08, 1.45, 0xe6e2d6, 1.45],
        [1.2, 3.45, 3.8, 0.05, 1.45, 0xe6e2d6, 0.05], [1.2, 1.24, 3.8, 0.05, 1.45, 0xe6e2d6, 1.45],
        [3.41, 3.45, 3.8, 0.05, 1.45, 0xe6e2d6, 1.45], [3.5, 4.56, 6.15, 1.34, 1.8, 0xd8d4c8], [3.5, 4.56, 6.15, 1.13, 2.1, 0xd8d4c8],
        [3.5, 4.56, 6.15, 0.92, 2.4, 0xd8d4c8], [3.5, 4.56, 6.15, 0.71, 2.7, 0xd8d4c8], [3.5, 4.56, 6.15, 0.5, 3, 0xd8d4c8]],
      discs: [[2.05, -4.13, 0.24, 0.24, 1.47, 0xe6e2d6], [2.05, -4.13, 0.19, 0.19, 1.48, 0xb5ac98],
        [2.95, -4.13, 0.24, 0.24, 1.47, 0xe6e2d6], [2.95, -4.13, 0.19, 0.19, 1.48, 0xb5ac98]], hedges: [[0, 3.4, 2, 0.45]] }, 1, 1)],
    [-6846.97,
      box({ wall: 0xb5ac98, trim: 0xe6e2d6, door: 0xb5ac98, garage: false, blank: 1, bare: true, drop: 1.1,
        slabs: [[1.92, 3.72, 3.13, 1.8, 0.05, 0xe6e2d6], [2.01, 3.63, 3.04, 1.62, 0.07, 0x56606a], [1.95, 3.7, 2.65, 0.14, 0.09, 0xe6e2d6],
        [0, 3.76, 1.15, 0.2, 0.06, 0xe6e2d6], [0, 3.76, 0.31, 0.1, 0.05, 0xe6e2d6], [0, 3.76, 0.11, 0.13, 0.08, 0xe6e2d6],
        [0.9, 3.76, 3.65, 0.12, 0.04, 0x8a4a44]] }, 1, 1)],
    [-6850.71,
      box({ wall: 0xb5ac98, trim: 0xe6e2d6, door: 0xb5ac98, garage: false, blank: 1, bare: true, drop: 1.1,
        slabs: [[-4.66, 4.8, 0.15, 1.25, -3.8, 0xb5ac98, 0.16], [0.05, 4.85, 0.2, 0.11, -0.05, 0x8b8b89, 3.75],
        [4.35, 4.92, 0.15, 1.25, 0.02, 0xb5ac98, 0.85], [4.28, 4.98, -0.95, 0.15, 0.06, 0xc6bfae, 0.95],
        [4.5, 4.75, -1.1, 0.4, -0.3, 0x8a8c8e, 0.3], [0.06, 2.3, 3.13, 1.8, 0.05, 0xe6e2d6], [0.15, 2.21, 3.04, 1.62, 0.07, 0x56606a],
        [0.08, 2.28, 2.65, 0.14, 0.09, 0xe6e2d6], [0, 4.89, 1.15, 0.2, 0.06, 0xe6e2d6], [0, 4.89, 0.31, 0.1, 0.05, 0xe6e2d6],
        [0, 4.89, 0.11, 0.13, 0.08, 0xe6e2d6], [0, 4.89, 3.65, 0.12, 0.04, 0x8a4a44]], hedges: [[-0.2, 3, 1.3, 0.45]], plants: [0.7] }, 1,
        1)],
    [-6851.32, low(0xb5ac98, -3.8, 1.1)],
    [-6831.79, side(0xb5ac98)],
  ],
  // 3060: red tiles over a low front room with a dark-framed window, a wooden balcony on the set-back half, and a small tiled turret.
  '0045619': [
    [-6848.46,
      box({ wall: 0xb3a78c, trim: 0x6a5648, door: 0xb3a78c, garage: false, blank: 1, bare: true, fascia: 0x6a5648, tile: 0x87574c,
        storey: 2.15, mansards: [[-0.35, 4.3, -0.1, 0.6, 1.7, 0.95, 1.5], [1.5, 4.35, -1.35, 0.45, 1.2, -0.3, 3.1]],
      battens: [[0.12, 4.03, 0.24, 0x6a5648, 2.03, 0.78, 0.75]],
      slabs: [[1.7, 4.15, 0.15, 1.5, -0.5, 0xb3a78c, 2.4], [0, 4.15, 2.11, 0.08, 0.75, 0x6a5648, 0.75],
        [0, 4.15, 1.3, 0.05, 0.75, 0x6a5648, 0.05], [0, 0.04, 1.3, 0.05, 0.75, 0x6a5648, 0.75],
        [4.11, 4.15, 1.3, 0.05, 0.75, 0x6a5648, 0.75], [0, 0.17, 2.15, 2.2, 0.77, 0x6a5648, 0.17],
        [1.95, 2.12, 2.15, 2.2, 0.77, 0x6a5648, 0.17], [0, 4.15, 0.15, 0.2, 0.8, 0x6a5648, 0.12], [0, 4.15, 5.35, 3.2, 0.03, 0x958a73]],
        plants: [0.9] }, 1, 1)],
    [-6852.42,
      box({ wall: 0xb3a78c, trim: 0x6a5648, door: 0xb3a78c, garage: false, blank: 1, bare: true, drop: 0.8, fascia: 0x6a5648,
        end: 0xb3a78c, rake: 0x87574c, tile: 0x87574c, storey: 4.55, saddle: [-0.3, 4.72, 6.2, 1.3, 0, true],
      slabs: [[0, 4.72, 0.05, 1.44, -3.1, 0xb3a78c, 0.93], [0, 4.72, 0.05, 1.63, -4.03, 0xb3a78c, 0.93],
        [0, 4.72, 0.05, 1.81, -4.97, 0xb3a78c, 0.93], [0, 4.72, 0.05, 1.9, -5.9, 0xb3a78c, 0.4],
        [0, 4.72, 0.05, 1.73, -6.3, 0xb3a78c, 0.2], [0, 4.72, 0.05, 1.38, -6.5, 0xb3a78c, 0.2], [0, 4.72, 0.05, 1.02, -6.7, 0xb3a78c, 0.2],
        [1.15, 3.2, 2.75, 2.3, 0.04, 0x4a3c34], [1.24, 3.11, 2.66, 2.12, 0.06, 0x9aa5a8], [1.62, 1.68, 2.7, 2.2, 0.08, 0x4a3c34],
        [2.68, 2.74, 2.7, 2.2, 0.08, 0x4a3c34], [1.2, 3.15, 2.18, 0.07, 0.08, 0x4a3c34], [0.95, 3.3, 2.95, 0.1, 0.06, 0xa89c82],
        [-0.15, -0.05, 0.11, 0.12, 0.25, 0x6a5648], [0.42, 0.53, 0.11, 0.12, 0.25, 0x6a5648], [1, 1.1, 0.11, 0.12, 0.25, 0x6a5648],
        [1.57, 1.67, 0.11, 0.12, 0.25, 0x6a5648], [2.15, 2.25, 0.11, 0.12, 0.25, 0x6a5648], [2.73, 2.82, 0.11, 0.12, 0.25, 0x6a5648],
        [3.3, 3.4, 0.11, 0.12, 0.25, 0x6a5648], [3.87, 3.97, 0.11, 0.12, 0.25, 0x6a5648], [4.45, 4.55, 0.11, 0.12, 0.25, 0x6a5648],
        [3.92, 4.1, 0.6, 0.37, 0.25, 0x6a5648]], hedges: [[-0.6, 4.9, 2.1, 0.55]], plants: [0.5, 4] }, 1, 1)],
    [-6852.97,
      box({ wall: 0xb3a78c, trim: 0x6a5648, door: 0xb3a78c, garage: false, blank: 1, bare: true, cut: [-3.5, 0.8],
        slabs: [[2.85, 3.15, 0.47, 0.52, 0.04, 0x4a3c34], [2.5, 3.95, 2.9, 1.75, 0.04, 0x4a3c34], [2.59, 3.86, 2.81, 1.57, 0.06, 0x8d949a],
        [2.4, 4.05, 3, 0.1, 0.08, 0x6a5648]] }, 1, 1)],
    [-6832.96, side(0xb3a78c)],
  ],
  // 3068: sage green with dark red bands and eaves, a flat-topped storey over hipped wings, a chimney, and a white openwork garden wall.
  '0043228': [
    [-6848.44,
      box({ wall: 0x8f9384, trim: 0xe2dcc4, door: 0x8f9384, garage: false, blank: 1, bare: true, fascia: 0x5a262b, tile: 0x6f5a50,
        storey: 5, mansards: [[-0.4, 3, 0, 0.5, 1.2, 0.4, 14.5]],
      battens: [[0.57, 1.13, 0.56, 0xe2dcc4, 1.66, 1.37, 0.09]],
      slabs: [[0.2, 1.5, 1.75, 1.55, 0.05, 0xe2dcc4], [0.29, 1.41, 1.66, 1.37, 0.07, 0x9aa5a8], [2, 2.62, 4.4, 2.85, 0.03, 0x94805c]],
      rounds: [[2.3, 3.55, 0.4, 0.6, 0.18, 0x6d5a40, 0x94805c]], plants: [-0.1, 0.7] }, 1, 1)],
    [-6853.24,
      box({ wall: 0x8f9384, trim: 0xe2dcc4, door: 0x8f9384, garage: false, blank: 1, bare: true, drop: 1.2, fascia: 0x5a262b,
        tile: 0x6f5a50, storey: 4.8,
        mansards: [[-0.4, 3.35, 0, 0.7, 1.7, 0.4, 3.2], [4.15, 6.8, -0.35, 0.5, 1, 0.4, 15.8], [0.2, 6.05, -2.8, 0.25, 1.2, -1.3, 9.3]],
      battens: [[0.54, 1.72, 0.59, 0xe2dcc4, 2.18, 1.89, 0.1], [6.95, 22.9, 0.16, 0xe4e4e0, 3.6, 0.85, -0.33]],
      slabs: [[0.45, 5.8, 0.2, 2.55, -1.6, 0x8f9384, 9], [0.3, 5.95, -2.3, 0.5, -1.4, 0x5a262b, 9.3],
        [3.4, 6.43, 0.1, 0.42, 0.01, 0x8f9384, 1.6], [3.25, 4.2, 4.7, 6.6, 0.14, 0x8f9384, 1.8],
        [3.17, 4.28, -1.85, 0.18, 0.2, 0x5a262b, 0.9], [3.57, 3.87, -2.03, 0.42, -0.15, 0xb9bbbd, 0.3],
        [0.62, 1.76, -0.65, 1.43, -1.55, 0xe2dcc4, 0.05], [0.71, 1.17, -0.74, 1.25, -1.53, 0x9aa5a8, 0.05],
        [1.21, 1.67, -0.74, 1.25, -1.53, 0x9aa5a8, 0.05], [1.8, 2.13, -0.7, 1.33, -1.54, 0x5a262b, 0.06],
        [4.69, 5.62, -0.85, 1.37, -1.55, 0xe2dcc4, 0.05], [4.78, 5.13, -0.94, 1.19, -1.53, 0x9aa5a8, 0.05],
        [5.17, 5.53, -0.94, 1.19, -1.53, 0x9aa5a8, 0.05], [0.15, 2.1, 2.27, 2.07, 0.06, 0xe2dcc4],
        [0.24, 2.01, 2.18, 1.89, 0.08, 0x8796a0], [0.27, 1.98, 0.35, 0.03, 0.1, 0xc4ccd0], [0.27, 1.98, 0.52, 0.03, 0.1, 0xc4ccd0],
        [0.27, 1.98, 0.69, 0.03, 0.1, 0xc4ccd0], [0.27, 1.98, 0.86, 0.03, 0.1, 0xc4ccd0], [0.27, 1.98, 1.03, 0.03, 0.1, 0xc4ccd0],
        [0.27, 1.98, 1.2, 0.03, 0.1, 0xc4ccd0], [0.27, 1.98, 1.37, 0.03, 0.1, 0xc4ccd0], [0.27, 1.98, 1.54, 0.03, 0.1, 0xc4ccd0],
        [0.27, 1.98, 1.71, 0.03, 0.1, 0xc4ccd0], [0.27, 1.98, 1.88, 0.03, 0.1, 0xc4ccd0], [0.27, 1.98, 2.05, 0.03, 0.1, 0xc4ccd0],
        [5.28, 6.12, 1.35, 1.2, 0.06, 0xe2dcc4], [5.37, 6.03, 1.26, 1.02, 0.08, 0x8796a0], [5.4, 6, 0.3, 0.03, 0.1, 0xc4ccd0],
        [5.4, 6, 0.45, 0.03, 0.1, 0xc4ccd0], [5.4, 6, 0.6, 0.03, 0.1, 0xc4ccd0], [5.4, 6, 0.75, 0.03, 0.1, 0xc4ccd0],
        [5.4, 6, 0.9, 0.03, 0.1, 0xc4ccd0], [5.4, 6, 1.05, 0.03, 0.1, 0xc4ccd0], [5.4, 6, 1.2, 0.03, 0.1, 0xc4ccd0],
        [0, 6.43, 2.95, 0.13, 0.05, 0x6a2a30], [4.7, 6.43, 1.5, 0.12, 0.05, 0x6a2a30], [4.2, 4.78, 1.13, 0.11, 0.05, 0x6a2a30],
        [-0.75, 0.1, 0.4, 0.2, 0.05, 0x5a262b, 1.4],
        [6.5, 6.85, 4.8, 2.4, -0.3, 0xe4e4e0, 0.35], [6.85, 23, 4.8, 1.2, -0.35, 0xe4e4e0, 0.2],
        [6.85, 23, 3.6, 0.85, -0.4, 0x4a5046, 0.05], [6.85, 23, 3.36, 0.06, -0.35, 0xe4e4e0, 0.1],
        [6.85, 23, 3.06, 0.06, -0.35, 0xe4e4e0, 0.1], [6.85, 23, 2.8, 0.15, -0.33, 0xe4e4e0, 0.22],
        [-1.6, -0.05, 5.1, 1.9, -2.9, 0x93574e, 0.6], [-1.6, -0.05, 5.1, 1.68, -2.6, 0x93574e, 0.5],
        [-1.6, -0.05, 5.1, 1.46, -2.3, 0x93574e, 0.5], [-1.6, -0.05, 5.1, 1.24, -2, 0x93574e, 0.5],
        [-1.6, -0.05, 5.1, 1.02, -1.7, 0x93574e, 0.5], [-1.95, -1.6, 5.1, 2, -2.3, 0x8f9384, 1.2],
        [-1.95, -1.6, 5.1, 1.45, -1.6, 0x8f9384, 0.8]],
      hedges: [[-0.7, 6.9, 1.5, 0.6]] }, 1, 1)],
    [-6850.14, low(0x8f9384, 5, 1.15)],
    [-6853.59, low(0x8f9384, 17, 0.85)],
    [-6834.04, side(0x8f9384)],
  ],
  // 3090: painted brick under steep slate hips, a bowed window toward Eucalyptus Drive, a door under a shallow arch, and tall chimneys.
  '0010098': [
    [-6856.26,
      box({ wall: 0xdcdde0, trim: 0xeeeff0, door: 0xdcdde0, garage: false, blank: 1, bare: true, tile: 0x585a5e, storey: 4.4,
        mansards: [[-0.35, 8.85, 0, 3.5, 4.4, 0.35, 19.6], [-7.3, 8.85, 0, 3.7, 4.5, -1.95, 15.2],
        [-12.3, -5.5, -0.01, 1.2, 2, -0.6, 14.6]],
      battens: [[3.23, 5.08, 0.37, 0xeeeff0, 2.66, 2.27, 0.66], [2.47, 2.63, 0.16, 0xeeeff0, 2.66, 2.27, 0.35],
        [5.67, 5.83, 0.16, 0xeeeff0, 2.66, 2.27, 0.35]],
      slabs: [[2.25, 6.05, 2.95, 2.95, 0.3, 0xeeeff0], [2.85, 5.45, 2.95, 2.95, 0.6, 0xeeeff0], [2.1, 6.2, 0.07, 0.17, 0.75, 0xeeeff0],
        [2.15, 6.15, 3, 0.15, 0.68, 0xeeeff0], [2.95, 5.35, 2.75, 2.45, 0.62, 0xeeeff0], [3.04, 5.26, 2.66, 2.27, 0.64, 0xa4abb0],
        [3.04, 5.26, 2.23, 0.05, 0.66, 0xeeeff0, 0.03], [3.04, 5.26, 1.78, 0.05, 0.66, 0xeeeff0, 0.03],
        [3.04, 5.26, 1.32, 0.05, 0.66, 0xeeeff0, 0.03], [3.04, 5.26, 0.87, 0.05, 0.66, 0xeeeff0, 0.03],
        [2.3, 2.8, 2.75, 2.45, 0.32, 0xeeeff0], [2.39, 2.71, 2.66, 2.27, 0.34, 0xa4abb0], [2.39, 2.71, 2.23, 0.05, 0.35, 0xeeeff0, 0.03],
        [2.39, 2.71, 1.78, 0.05, 0.35, 0xeeeff0, 0.03], [2.39, 2.71, 1.32, 0.05, 0.35, 0xeeeff0, 0.03],
        [2.39, 2.71, 0.87, 0.05, 0.35, 0xeeeff0, 0.03], [5.5, 6, 2.75, 2.45, 0.32, 0xeeeff0], [5.59, 5.91, 2.66, 2.27, 0.34, 0xa4abb0],
        [5.59, 5.91, 2.23, 0.05, 0.35, 0xeeeff0, 0.03], [5.59, 5.91, 1.78, 0.05, 0.35, 0xeeeff0, 0.03],
        [5.59, 5.91, 1.32, 0.05, 0.35, 0xeeeff0, 0.03], [5.59, 5.91, 0.87, 0.05, 0.35, 0xeeeff0, 0.03],
        [0, 8.45, 3.15, 0.03, 0.01, 0xcfd0d3], [0, 8.45, 3.31, 0.03, 0.01, 0xcfd0d3], [0, 8.45, 3.47, 0.03, 0.01, 0xcfd0d3],
        [0, 8.45, 3.63, 0.03, 0.01, 0xcfd0d3], [0, 8.45, 3.79, 0.03, 0.01, 0xcfd0d3], [0, 8.45, 3.95, 0.03, 0.01, 0xcfd0d3],
        [0, 8.45, 4.11, 0.03, 0.01, 0xcfd0d3], [0, 8.45, 4.27, 0.03, 0.01, 0xcfd0d3],
        [7.7, 8.55, 0.9, 4.5, -6.3, 0xdcdde0, 1.1], [7.62, 8.63, -3.4, 0.2, -6.22, 0xeeeff0, 1.26],
        [-5.4, -4.6, 0, 3.9, -8.6, 0xdcdde0, 0.7], [-5.48, -4.52, -3.7, 0.2, -8.5, 0xeeeff0, 0.9],
        [-3.3, -2.5, -1.6, 2.9, -9.5, 0xdcdde0, 0.7], [-3.38, -2.42, -4.3, 0.2, -9.4, 0xeeeff0, 0.9]],
      hedges: [[3.4, 6, 1.7, 0.5], [6.3, 8.6, 1.3, 0.9], [2.9, 4.4, 1, 1.2]] }, 1, 1)],
    [-6854.17,
      box({ wall: 0xdcdde0, trim: 0xeeeff0, door: 0xdcdde0, garage: false, blank: 1, bare: true, tile: 0xe4e5e8, storey: 4.4,
        arches: [[5.5, 2.75, 0.75]],
      battens: [[1.73, 2.32, 0.59, 0xeeeff0, 2.21, 1.57, 0.09], [3.49, 4.81, 0.19, 0x2a2a2c, 2.6, 0.8, 1.55]],
      slabs: [[1.35, 2.7, 2.3, 1.75, 0.05, 0xeeeff0], [1.44, 2.61, 2.21, 1.57, 0.07, 0xa4abb0],
        [1.44, 2.61, 1.84, 0.05, 0.09, 0xeeeff0, 0.03], [1.44, 2.61, 1.45, 0.05, 0.09, 0xeeeff0, 0.03],
        [1.44, 2.61, 1.06, 0.05, 0.09, 0xeeeff0, 0.03], [2.8, 3.6, 2.1, 1.45, 0.07, 0xd2d4d7], [4.15, 4.85, 4.1, 4.15, 0.33, 0xdcdde0],
        [6.2, 6.9, 4.1, 4.15, 0.33, 0xdcdde0], [4.85, 6.2, 0.2, 0.25, 0.33, 0xdcdde0], [4.85, 6.2, 2.6, 2.4, 0.03, 0x7d7f82],
        [5.35, 6.1, 2.55, 2.05, 0.06, 0xe9eaec], [5.48, 5.97, 1.5, 0.85, 0.08, 0xe9eaec], [5.57, 5.88, 1.41, 0.67, 0.1, 0x8d949a],
        [5.57, 5.88, 1.1, 0.05, 0.12, 0xe9eaec, 0.03], [0.2, 4.1, 2.5, 0.03, 0.01, 0xcfd0d3], [0.2, 4.1, 2.66, 0.03, 0.01, 0xcfd0d3],
        [0.2, 4.1, 2.82, 0.03, 0.01, 0xcfd0d3], [0.2, 4.1, 2.98, 0.03, 0.01, 0xcfd0d3], [0.2, 4.1, 3.14, 0.03, 0.01, 0xcfd0d3],
        [0.2, 4.1, 3.3, 0.03, 0.01, 0xcfd0d3], [0.2, 4.1, 3.46, 0.03, 0.01, 0xcfd0d3], [0.2, 4.1, 3.62, 0.03, 0.01, 0xcfd0d3],
        [0.2, 4.1, 3.78, 0.03, 0.01, 0xcfd0d3],
        [3.3, 6.6, 4.8, 2.2, 1.6, 0x93574e], [3.3, 2.89, 4.8, 2.2, 1.6, 0x93574e, 1.3], [2.89, 2.47, 4.8, 1.99, 1.6, 0x93574e, 1.3],
        [2.47, 2.06, 4.8, 1.77, 1.6, 0x93574e, 1.3], [2.06, 1.65, 4.8, 1.56, 1.6, 0x93574e, 1.3],
        [1.65, 1.24, 4.8, 1.35, 1.6, 0x93574e, 1.3], [1.24, 0.83, 4.8, 1.14, 1.6, 0x93574e, 1.3],
        [0.83, 0.41, 4.8, 0.93, 1.6, 0x93574e, 1.3], [0.41, 0, 4.8, 0.71, 1.6, 0x93574e, 1.3],
        [3.4, 4.9, 2.68, 0.08, 1.55, 0x2a2a2c, 1.55], [3.4, 4.9, 1.85, 0.05, 1.55, 0x2a2a2c, 0.05],
        [3.4, 3.44, 1.85, 0.05, 1.55, 0x2a2a2c, 1.55], [4.86, 4.9, 1.85, 0.05, 1.55, 0x2a2a2c, 1.55]],
      struts: [[3.4, 1.8, 0.1, 3.4, 1.55, 0x2a2a2c, 0.05], [1.7, 3.4, 1.7, 2.5, 1.55, 0x2a2a2c, 0.04],
        [0.1, 4.3, 0.1, 3.4, 1.55, 0x2a2a2c, 0.04]], hedges: [[6.5, 7.9, 1.2, 3], [-1.1, -0.2, 1.4, 2.6], [1.9, 3.9, 2.3, 1]],
        plants: [0.2] }, 1, 1)],
    [-6855.02,
      box({ wall: 0xdcdde0, trim: 0xeeeff0, door: 0xdcdde0, garage: false, blank: 1, bare: true,
        slabs: [[0.15, 1.15, 2.25, 1.85, 0.04, 0xeeeff0], [0.24, 1.06, 2.16, 1.67, 0.06, 0xa4abb0],
        [0.24, 1.06, 1.77, 0.05, 0.08, 0xeeeff0, 0.03], [0.24, 1.06, 1.35, 0.05, 0.08, 0xeeeff0, 0.03],
        [0.24, 1.06, 0.93, 0.05, 0.08, 0xeeeff0, 0.03]] }, 1, 1)],
    [-6854.88,
      box({ wall: 0xdcdde0, trim: 0xeeeff0, door: 0xdcdde0, garage: false, blank: 1, bare: true,
        slabs: [[0.3, 1.5, 2.25, 1.85, 0.04, 0xeeeff0], [0.39, 1.41, 2.16, 1.67, 0.06, 0xa4abb0],
        [0.39, 1.41, 1.77, 0.05, 0.08, 0xeeeff0, 0.03], [0.39, 1.41, 1.35, 0.05, 0.08, 0xeeeff0, 0.03],
        [0.39, 1.41, 0.93, 0.05, 0.08, 0xeeeff0, 0.03], [0.25, 1.55, 2.4, 0.15, 0.2, 0xeeeff0]], hedges: [[-0.3, 1.5, 1.2, 1.1]] }, 1, 1)],
    [-6841.15, side(0xdcdde0)],
    [-6857.24, side(0xdcdde0)],
    [-6851.26, side(0xdcdde0)],
    [-6834.33, side(0xdcdde0)],
  ],
  // 220 Eucalyptus Drive: pale yellow, one storey raised over a tall blank base, with a broad chimney on the side toward 20th Avenue.
  '0054040': [
    [-6827.76,
      box({ wall: 0xcfc69d, trim: 0xf1efe8, door: 0xcfc69d, garage: false, blank: 1, bare: true, fascia: 0xf1efe8, tile: 0x55565a,
        storey: 5.55, mansards: [[-0.95, 14.1, 0, 1.1, 2.8, 0.35, 12.3], [5.4, 14.1, -0.01, 1, 2.6, 1.15, 9]],
        slabs: [[4.85, 5.7, 2.05, 1.55, 0.05, 0xf1efe8], [4.94, 5.61, 1.96, 1.37, 0.07, 0x3a4048]], hedges: [[3, 5.9, 1, 2.2]] }, 1, 1)],
    [-6827.74,
      box({ wall: 0xcfc69d, trim: 0xf1efe8, door: 0xcfc69d, garage: false, blank: 1, bare: true,
        slabs: [[1.4, 3.3, 6.05, 7.6, 0.3, 0xcfc69d, 0.9], [1.32, 3.38, -1.4, 0.17, 0.36, 0xd9d2b0, 1.02]], hedges: [[0, 3.6, 1.2, 1.9]] },
        1, 1)],
    [-6828.19,
      box({ wall: 0xcfc69d, trim: 0xf1efe8, door: 0xcfc69d, garage: false, blank: 1, bare: true,
        slabs: [[0.25, 1.2, 2.1, 1.6, 0.05, 0xf1efe8], [0.34, 1.11, 2.01, 1.42, 0.07, 0x3a4048]], hedges: [[-0.4, 2.6, 1.1, 1.8]] }, 1, 1)],
    [-6828.43,
      box({ wall: 0xcfc69d, trim: 0xf1efe8, door: 0xcfc69d, garage: false, blank: 1, bare: true,
        slabs: [[0.5, 1.5, 2.75, 2, 0.05, 0xf1efe8], [0.59, 1.41, 2.66, 1.82, 0.07, 0x3a4048]], hedges: [[0.2, 2.6, 0.9, 2.2]] }, 1, 1)],
    [-6824.24,
      box({ wall: 0xcfc69d, trim: 0xf1efe8, door: 0xcfc69d, garage: false, blank: 1, bare: true,
        slabs: [[0.1, 2.9, 1.3, 0.2, 1, 0x55565a, 1], [0.5, 1, 3.45, 2.15, 0.08, 0xf1efe8], [2, 2.5, 3.45, 2.15, 0.08, 0xf1efe8],
        [1, 2, 3.45, 2.05, 0.04, 0x6a5a4c], [0.3, 2.7, 6.35, 2.85, 1.1, 0xd8d3c4], [0.3, 2.7, 6.35, 2.4, 1.5, 0xd8d3c4],
        [0.3, 2.7, 6.35, 1.95, 1.9, 0xd8d3c4], [0.3, 2.7, 6.35, 1.5, 2.3, 0xd8d3c4], [0.3, 2.7, 6.35, 1.05, 2.7, 0xd8d3c4]] }, 1, 1)],
    [-6815.93, side(0xcfc69d)],
  ],
  // 2755 Ocean Avenue: pink plaster under dark mansards, an arched porch over a side stair, tall chimneys, and a garage under a shingled hood.
  '0024497': [
    [-6827.92,
      box({ wall: 0xb08e7d, trim: 0xe4d8ce, door: 0xb08e7d, garage: false, blank: 1, bare: true, fascia: 0xe4d8ce, tile: 0x4a4a47,
        storey: 3.3, mansards: [[-0.35, 8.65, 0, 1.85, 1.5, 0.35, 10.9], [5.15, 8.68, 0.33, 0.45, 0.35, 0.45, 1]],
      rounds: [[1.43, 2.4, 0.85, 1.4, 0.2, 0x6d767e, 0xe4d8ce], [4.53, 2.4, 0.85, 1.4, 0.2, 0x6d767e, 0xe4d8ce],
        [6.7, 3.1, 2, 2.2, 0.4, 0x3a3030, 0xb08e7d]],
      battens: [[2.75, 3.35, 0.61, 0xe4d8ce, 4.56, 0.82, 0.08], [6.24, 6.86, 0.31, 0xe4d8ce, 4.36, 0.57, 0.08]],
      slabs: [[0.95, 1.9, 1.75, 0.08, 0.08, 0xe4d8ce], [4.05, 5, 1.75, 0.08, 0.08, 0xe4d8ce], [0.85, 2, 2.53, 0.13, 0.1, 0xe4d8ce],
        [3.95, 5.1, 2.53, 0.13, 0.1, 0xe4d8ce], [1.33, 1.52, 0.95, 0.3, 0.1, 0xe4d8ce], [4.43, 4.62, 0.95, 0.3, 0.1, 0xe4d8ce],
        [5.27, 5.47, 0.95, 0.3, 0.16, 0xe4d8ce], [0, 8.27, 3.4, 0.2, 0.06, 0xe4d8ce],
        [2.35, 3.75, 4.65, 1, 0.04, 0xe4d8ce], [2.44, 3.66, 4.56, 0.82, 0.06, 0x5d6872], [6, 7.1, 4.45, 0.75, 0.04, 0xe4d8ce],
        [6.09, 7.01, 4.36, 0.57, 0.06, 0x5d6872],
        [8.27, 8.55, 7.05, 3.58, 0.02, 0xb08e7d, 0.2], [8.55, 8.83, 7.05, 3.35, 0.02, 0xb08e7d, 0.2],
        [8.83, 9.11, 7.05, 3.12, 0.02, 0xb08e7d, 0.2], [9.11, 9.38, 7.05, 2.9, 0.02, 0xb08e7d, 0.2],
        [9.38, 9.66, 7.05, 2.67, 0.02, 0xb08e7d, 0.2], [9.66, 9.94, 7.05, 2.45, 0.02, 0xb08e7d, 0.2],
        [9.94, 10.22, 7.05, 2.23, 0.02, 0xb08e7d, 0.2], [10.22, 10.5, 7.05, 2, 0.02, 0xb08e7d, 0.2],
        [8.3, 8.54, 5.75, 2.45, -0.18, 0x9a958c, 1.25], [8.54, 8.79, 5.75, 2.23, -0.18, 0x9a958c, 1.25],
        [8.79, 9.03, 5.75, 2.02, -0.18, 0x9a958c, 1.25], [9.03, 9.28, 5.75, 1.8, -0.18, 0x9a958c, 1.25],
        [9.28, 9.52, 5.75, 1.58, -0.18, 0x9a958c, 1.25], [9.52, 9.77, 5.75, 1.37, -0.18, 0x9a958c, 1.25],
        [9.77, 10.01, 5.75, 1.15, -0.18, 0x9a958c, 1.25], [10.01, 10.26, 5.75, 0.93, -0.18, 0x9a958c, 1.25],
        [10.26, 10.5, 5.75, 0.72, -0.18, 0x9a958c, 1.25]],
      struts: [[8.2, 3.2, 10.55, 5.05, 0.02, 0xe4d8ce, 0.2]], hedges: [[-0.4, 8.6, 2.2, 0.7]], plants: [1.2, 3.5, 5.4] }, 1, 1)],
    [-6836.19,
      box({ wall: 0xb08e7d, trim: 0xe4d8ce, door: 0xb08e7d, garage: false, blank: 1, bare: true,
        rounds: [[0.72, 3.2, 1.05, 2.15, 0.3, 0x3a3030, 0xb08e7d]] }, 1, 1)],
    [-6836.36,
      box({ wall: 0xb08e7d, trim: 0xe4d8ce, door: 0xb08e7d, garage: false, blank: 1, bare: true,
        slabs: [[0.25, 1.65, 3.25, 2.5, 0.05, 0xe4d8ce], [0.45, 1.45, 2.7, 1.7, 0.07, 0xe4d8ce], [0.54, 1.36, 2.61, 1.52, 0.09, 0x6d767e],
        [0.54, 1.36, 1.87, 0.05, 0.11, 0xe4d8ce, 0.03], [4.5, 5.95, 3.25, 2.55, 0.05, 0xe4d8ce], [4.72, 5.72, 2.7, 1.75, 0.07, 0xe4d8ce],
        [4.81, 5.63, 2.61, 1.57, 0.09, 0x6d767e], [4.81, 5.63, 1.85, 0.05, 0.11, 0xe4d8ce, 0.03], [0, 2.3, 3.45, 0.2, 0.06, 0xe4d8ce],
        [2.3, 4.5, 6.65, 5, 0.45, 0xb08e7d, 0.7], [2.5, 4.2, 1.65, 0.5, 0.45, 0xb08e7d, 0.7], [2.7, 3.85, 1.15, 3.6, 0.45, 0xb08e7d, 0.9],
        [2.62, 3.93, -2.3, 0.2, 0.5, 0xe4d8ce, 1], [2.85, 3.15, -2.5, 0.4, 0.25, 0x9a8f88, 0.3],
        [3.4, 3.55, -2.5, 0.55, 0.2, 0x9a8f88, 0.2],
        [2.2, 4.4, 7.05, 1.75, 1.7, 0xa39f96], [2.2, 4.4, 7.05, 1.52, 2, 0xa39f96], [2.2, 4.4, 7.05, 1.29, 2.3, 0xa39f96],
        [2.2, 4.4, 7.05, 1.06, 2.6, 0xa39f96]], hedges: [[4.7, 6.7, 1.9, 2.6]] }, 1, 1)],
    [-6821.92,
      box({ wall: 0xb08e7d, trim: 0xe4d8ce, door: 0xb08e7d, garage: false, blank: 1, bare: true, fascia: 0xe4d8ce, tile: 0x4a4a47,
        storey: 3.3, mansards: [[-0.35, 7, 0, 1.7, 1.5, 0.35, 9.4], [-0.15, 6.3, 3.45, 0.65, 0.5, 2.05, 0.3]],
      battens: [[0.45, 0.95, 0.51, 0xe4d8ce, 2.21, 1.17, 0.09], [4.41, 4.74, 0.33, 0xe4d8ce, 1.76, 0.87, 0.09]],
      slabs: [[0.1, 1.3, 2.3, 1.35, 0.05, 0xe4d8ce], [0.19, 1.21, 2.21, 1.17, 0.07, 0x6d767e], [4.15, 5, 1.85, 1.05, 0.05, 0xe4d8ce],
        [4.24, 4.91, 1.76, 0.87, 0.07, 0x6d767e], [0, 6.15, 7.05, 3.55, 1.72, 0xb08e7d, 1.72],
        [0.35, 5.35, 7.05, 3.4, 1.76, 0xeeece8, 0.1], [0.57, 1.43, 3.97, 0.2, 1.78, 0x5d6872], [1.81, 2.66, 3.97, 0.2, 1.78, 0x5d6872],
        [3.04, 3.89, 3.97, 0.2, 1.78, 0x5d6872], [4.28, 5.13, 3.97, 0.2, 1.78, 0x5d6872], [0.4, 5.3, 4.4, 0.03, 1.77, 0xd2cfca],
        [0.4, 5.3, 4.8, 0.03, 1.77, 0xd2cfca], [0.4, 5.3, 5.2, 0.03, 1.77, 0xd2cfca], [0.4, 5.3, 5.6, 0.03, 1.77, 0xd2cfca],
        [0.4, 5.3, 6, 0.03, 1.77, 0xd2cfca]] }, 1, 1)],
    [-6842.81,
      box({ wall: 0xb08e7d, trim: 0xe4d8ce, door: 0xb08e7d, garage: false, blank: 1, bare: true, fascia: 0xe4d8ce, tile: 0x4a4a47,
        storey: 3.35, mansards: [[-0.35, 9.6, 0, 1.85, 1.5, 0.35, 12]], arches: [[3.18, 2.7, 0.55]],
      battens: [[2.9, 3.71, 0.8, 0xe4d8ce, 2.96, 2.22, 0.11], [2.21, 4.4, 0.17, 0x2a2a2c, 3.15, 0.9, 0.45],
        [6.57, 7.18, 0.61, 0xe4d8ce, 5.06, 1.32, 0.08]],
      slabs: [[1.88, 4.54, 0.5, 0.55, 0.24, 0xb08e7d], [2.27, 4.34, 3.1, 2.6, 0.05, 0xe4d8ce], [2.41, 4.2, 3.05, 2.4, 0.07, 0xe4d8ce],
        [2.5, 4.11, 2.96, 2.22, 0.09, 0x8d949a], [2.43, 4.18, 1.25, 0.08, 0.12, 0xe4d8ce], [2.12, 4.49, 3.23, 0.08, 0.45, 0x2a2a2c, 0.45],
        [2.12, 4.49, 2.3, 0.05, 0.45, 0x2a2a2c, 0.05], [2.12, 2.16, 2.3, 0.05, 0.45, 0x2a2a2c, 0.45],
        [4.45, 4.49, 2.3, 0.05, 0.45, 0x2a2a2c, 0.45], [1.56, 1.76, 0.45, 0.33, 0.16, 0xe4d8ce], [4.78, 4.97, 0.45, 0.33, 0.16, 0xe4d8ce],
        [0, 9.31, 3.42, 0.17, 0.06, 0xe4d8ce], [5.96, 8.44, 2.28, 1.88, 0.04, 0x4a3a38], [6.61, 7.33, 2.25, 1.6, 0.06, 0x6a5a54],
        [6.7, 7.24, 2.16, 1.42, 0.08, 0x8d949a], [5.84, 8.59, 2.48, 0.18, 0.3, 0xe4d8ce], [5.98, 8.44, 2.9, 0.42, 0.24, 0xb08e7d],
        [6.27, 8.11, 3.15, 0.25, 0.16, 0xa58473],
        [1.93, 2.59, 5, 1.32, 0.04, 0xe4d8ce], [2.02, 2.5, 4.91, 1.14, 0.06, 0x5d6872], [2.02, 2.5, 4.36, 0.05, 0.08, 0xe4d8ce, 0.03],
        [3.72, 4.42, 5, 1.32, 0.04, 0xe4d8ce], [3.81, 4.33, 4.91, 1.14, 0.06, 0x5d6872], [3.81, 4.33, 4.36, 0.05, 0.08, 0xe4d8ce, 0.03],
        [6.18, 7.58, 5.15, 1.5, 0.04, 0xe4d8ce], [6.27, 7.49, 5.06, 1.32, 0.06, 0x5d6872]],
      alley: [9.45, 10.75, 0x9a8f86, -1.6], hedges: [[2, 5.4, 1.3, 1.4]], plants: [0.5, 6.1, 7.6] }, 1, 1)],
    [-6822.99,
      box({ wall: 0xb08e7d, trim: 0xe4d8ce, door: 0xb08e7d, garage: false, blank: 1, bare: true,
        slabs: [[1.25, 2.41, 2.4, 1.4, 0.05, 0xe4d8ce], [1.34, 2.32, 2.31, 1.22, 0.07, 0x6d767e], [5.4, 6.56, 2.4, 1.4, 0.05, 0xe4d8ce],
        [5.49, 6.47, 2.31, 1.22, 0.07, 0x6d767e]] }, 1, 1)],
    [-6843.09, side(0xb08e7d)],
  ],
  // 2725 Ocean Avenue: one storey in tan plaster under red-brown hips, a wraparound corner window, and pale green shutters.
  '0019105': [
    [-6788,
      box({ wall: 0xa8978b, trim: 0xe9e9e4, door: 0xa8978b, garage: false, blank: 1, bare: true, drop: 0.5, fascia: 0xbfb2a6,
        tile: 0x7a5d54, storey: 3, mansards: [[-0.35, 9.6, 0, 1.5, 4, 0.35, 9.9]],
      battens: [[0.46, 2.3, 0.61, 0xe9e9e4, 2.06, 1.57, 0.09]],
      slabs: [[0.06, 2.7, 2.15, 1.75, 0.05, 0xe9e9e4], [0.15, 2.61, 2.06, 1.57, 0.07, 0x8d949a],
        [0.15, 2.61, 1.69, 0.05, 0.09, 0xe9e9e4, 0.03], [0.15, 2.61, 1.3, 0.05, 0.09, 0xe9e9e4, 0.03],
        [0.15, 2.61, 0.91, 0.05, 0.09, 0xe9e9e4, 0.03], [4.63, 4.97, 0.93, 0.06, 0.09, 0xe9e9e4], [4.77, 4.83, 1.07, 0.34, 0.09, 0xe9e9e4],
        [7.15, 9.05, 2.9, 2.75, 0.06, 0xe9e9e4], [7.45, 8.8, 2.8, 2.1, 0.08, 0x6a6f74], [7.62, 8.08, 2.65, 1.8, 0.1, 0x3f454b],
        [8.17, 8.63, 2.65, 1.8, 0.1, 0x3f454b], [7.45, 8.8, 1.85, 0.07, 0.12, 0xb9bcbe],
        [6.95, 9.2, 5, 2.18, 1.1, 0x6e4340], [6.95, 9.2, 5, 1.98, 1.4, 0x6e4340], [6.95, 9.2, 5, 1.78, 1.7, 0x6e4340],
        [6.95, 9.2, 5, 1.58, 2, 0x6e4340], [6.95, 9.2, 5, 1.38, 2.3, 0x6e4340], [6.95, 9.2, 5, 1.18, 2.6, 0x6e4340],
        [-0.55, 0.55, 4, 6.3, -4.2, 0xa8978b, 1.2], [-0.63, 0.63, -1.95, 0.15, -4.12, 0xbfb2a6, 1.36],
        [6.9, 7.4, -0.6, 2.1, -4.5, 0xa8978b, 0.5], [6.84, 7.46, -2.5, 0.12, -4.44, 0xbfb2a6, 0.62]],
      discs: [[4.8, -0.9, 0.36, 0.36, 0.05, 0xe9e9e4], [4.8, -0.9, 0.25, 0.25, 0.07, 0x4f565d], [8.12, -1.4, 0.2, 0.3, 0.12, 0xb9bcbe]],
      hedges: [[0, 6.6, 1.5, 0.75]] }, 1, 1)],
    [-6796.97,
      box({ wall: 0xa8978b, trim: 0xe9e9e4, door: 0xa8978b, garage: false, blank: 1, bare: true, drop: 0.5, fascia: 0xbfb2a6,
        tile: 0x7a5d54, storey: 3, mansards: [[-0.5, 6.1, 0, 1.75, 4.2, 0.35, 12]],
      battens: [[1.32, 1.68, 0.36, 0xe9e9e4, 2.31, 1.67, 0.09], [3.82, 4.31, 0.5, 0xe9e9e4, 2.51, 1.87, 0.09],
        [3.5, 5.6, 0.19, 0x2a2a2c, 2.75, 0.77, 0.45]],
      slabs: [[0.5, 1.05, 2.4, 1.85, 0.07, 0xa9bcb4], [1.05, 1.95, 2.4, 1.85, 0.05, 0xe9e9e4], [1.14, 1.86, 2.31, 1.67, 0.07, 0x8d949a],
        [1.95, 2.6, 2.4, 1.85, 0.07, 0xa9bcb4], [2.8, 3.48, 2.55, 2, 0.07, 0xa9bcb4], [3.48, 4.65, 2.6, 2.05, 0.05, 0xe9e9e4],
        [3.57, 4.56, 2.51, 1.87, 0.07, 0x7d6a58], [4.65, 5.3, 2.55, 2, 0.07, 0xa9bcb4], [3.4, 5.7, 2.83, 0.08, 0.45, 0x2a2a2c, 0.45],
        [3.4, 5.7, 2.03, 0.05, 0.45, 0x2a2a2c, 0.05], [3.4, 3.44, 2.03, 0.05, 0.45, 0x2a2a2c, 0.45],
        [5.66, 5.7, 2.03, 0.05, 0.45, 0x2a2a2c, 0.45], [3.4, 5.7, 3, 0.18, 0.4, 0xbfb2a6],
        [0.9, 1.5, -0.6, 1.9, -3, 0xa8978b, 0.6], [0.84, 1.56, -2.3, 0.12, -2.94, 0xbfb2a6, 0.72],
        [4.2, 4.8, -0.8, 1.8, -5, 0xa8978b, 0.6], [4.14, 4.86, -2.4, 0.12, -4.94, 0xbfb2a6, 0.72]], hedges: [[0.5, 3.3, 1.9, 2.1]] }, 1,
        1)],
    [-6802.51,
      box({ wall: 0xa8978b, trim: 0xe9e9e4, door: 0xa8978b, garage: false, blank: 1, bare: true, fascia: 0xbfb2a6, tile: 0x7a5d54,
        storey: 3.2, mansards: [[-0.35, 6.2, 0, 1.5, 3, 0.35, 14.8]],
      battens: [[2.62, 3.18, 0.56, 0xe9e9e4, 2.31, 1.82, 0.09], [2.72, 3.08, 0.36, 0xe9e9e4, 4.81, 0.92, 0.09]],
      slabs: [[1.6, 2.25, 2.45, 2.1, 0.07, 0xa9bcb4], [2.25, 3.55, 2.4, 2, 0.05, 0xe9e9e4], [2.34, 3.46, 2.31, 1.82, 0.07, 0x454f5a],
        [2.34, 3.46, 1.97, 0.05, 0.09, 0xe9e9e4, 0.03], [2.34, 3.46, 1.61, 0.05, 0.09, 0xe9e9e4, 0.03],
        [2.34, 3.46, 1.24, 0.05, 0.09, 0xe9e9e4, 0.03], [2.34, 3.46, 0.88, 0.05, 0.09, 0xe9e9e4, 0.03],
        [3.55, 4.3, 2.45, 2.1, 0.07, 0xa9bcb4], [1.55, 4.45, 2.57, 0.14, 0.14, 0xe9e9e4], [1.9, 2.45, 4.9, 1.1, 0.07, 0xa9bcb4],
        [2.45, 3.35, 4.9, 1.1, 0.05, 0xe9e9e4], [2.54, 3.26, 4.81, 0.92, 0.07, 0x5d6872], [3.35, 4.05, 4.9, 1.1, 0.07, 0xa9bcb4]] }, 1, 1)],
    [-6787.84,
      box({ wall: 0xa8978b, trim: 0xe9e9e4, door: 0xa8978b, garage: false, blank: 1, bare: true, drop: 0.5,
        slabs: [[0.7, 2.05, 2.45, 1.9, 0.05, 0xe9e9e4], [0.79, 1.96, 2.36, 1.72, 0.07, 0x8d949a],
        [0.79, 1.96, 1.81, 0.05, 0.09, 0xe9e9e4, 0.03], [0.79, 1.96, 1.24, 0.05, 0.09, 0xe9e9e4, 0.03],
        [2.3, 3.83, 2.15, 1.75, 0.05, 0xe9e9e4], [2.39, 3.74, 2.06, 1.57, 0.07, 0x8d949a], [2.39, 3.74, 1.69, 0.05, 0.09, 0xe9e9e4, 0.03],
        [2.39, 3.74, 1.3, 0.05, 0.09, 0xe9e9e4, 0.03], [2.39, 3.74, 0.91, 0.05, 0.09, 0xe9e9e4, 0.03]] }, 1, 1)],
    [-6791.7,
      box({ wall: 0xa8978b, trim: 0xe9e9e4, door: 0xa8978b, garage: false, blank: 1, bare: true, drop: 0.5,
        slabs: [[0.25, 1.65, 2.25, 1.8, 0.05, 0xe9e9e4], [0.34, 1.56, 2.16, 1.62, 0.07, 0x8d949a],
        [0.34, 1.56, 1.65, 0.05, 0.09, 0xe9e9e4, 0.03], [0.34, 1.56, 1.1, 0.05, 0.09, 0xe9e9e4, 0.03]] }, 1, 1)],
    [-6797.19, low(0xa8978b, 3, 0.5)],
    [-6788.38, low(0xa8978b, 2, 0.5)],
    [-6788.57, low(0xa8978b, 3, 0.5)],
    [-6791.24, low(0xa8978b, 4, 0.5)],
    [-6809.84, side(0xa8978b)],
  ],
  // 3007 19th Avenue: a low hipped front room with one tall window before a set-back upper storey and a broad chimney.
  '0041833': [
    [-6790.23,
      box({ wall: 0xb5a298, trim: 0xd8cec6, door: 0xb5a298, garage: false, blank: 1, bare: true, drop: 2.55, fascia: 0xc9bcb2,
        tile: 0x6b675f, storey: 3.4, mansards: [[-0.35, 8.1, 0, 1.55, 2.8, 0.35, 6], [-2.95, 9.9, -2.55, 1.55, 3.6, -5.35, 16.6]],
        arches: [[3.95, 1.9, 0.35]],
      battens: [[3.72, 4.18, 0.46, 0xd8cec6, 2.66, 2.27, 0.11]],
      slabs: [[-3.17, 7.8, 0.1, 2.65, -5.7, 0xb5a298, 0.16], [3.05, 4.85, 0.3, 0.35, 0.24, 0xb5a298],
        [3.2, 4.7, 2.9, 2.75, 0.05, 0xd8cec6], [3.4, 4.5, 2.75, 2.45, 0.07, 0xd8cec6], [3.49, 4.41, 2.66, 2.27, 0.09, 0x5d6872],
        [-1.3, -0.1, -0.9, 1.35, -5.63, 0xd8cec6, 0.06], [-1.2, -0.2, -1, 1.15, -5.61, 0x8d949a, 0.06],
        [6.3, 8.9, -0.6, 1.7, -5.63, 0xd8cec6, 0.06], [6.4, 7.55, -0.7, 1.5, -5.61, 0x6d767e, 0.06],
        [7.65, 8.8, -0.7, 1.5, -5.61, 0x6d767e, 0.06], [2.8, 4.7, -0.2, 4.5, -5.25, 0xb5a298, 0.9],
        [2.7, 4.8, -4.35, 0.15, -5.2, 0xc9bcb2, 1], [3.4, 4.1, -4.7, 0.35, -5.4, 0x8a8580, 0.4]], plants: [0.6, 1.8, 5.6, 6.8] }, 1, 1)],
    [-6789.4,
      box({ wall: 0xb5a298, trim: 0xd8cec6, door: 0xb5a298, garage: false, blank: 1, bare: true, cut: [-5.7, 2.55],
        slabs: [[6.9, 8.2, 6.55, 3.15, 0.04, 0x4a423e], [11.7, 12.6, 1.65, 1.2, 0.04, 0xd8cec6],
        [11.79, 12.51, 1.56, 1.02, 0.06, 0x6d767e], [5.7, 17, 2.7, 0.15, 0.05, 0xc9bcb2]],
        discs: [[1.7, -3.55, 0.28, 0.42, 0.06, 0xd8cec6], [1.7, -3.55, 0.18, 0.3, 0.08, 0x6d625c]] }, 1, 1)],
    [-6795.86, low(0xb5a298, 7, 2.55)],
    [-6804.75, side(0xb5a298)],
  ],
  // 3063 19th Avenue: grey, a wide dark window beside a tapered chimney, and a long porch on white posts.
  '0027904': [
    [-6799.89,
      box({ wall: 0xa19d93, trim: 0xdcdad2, door: 0xa19d93, garage: false, blank: 1, bare: true, drop: 2.55, fascia: 0xc4c1b8,
        tile: 0x6c6c6a, storey: 3.25,
        mansards: [[-0.35, 9.4, 0, 1, 2.6, 0.35, 5.8], [8.9, 14.4, 0.01, 1, 2.6, 0.95, 14], [2.3, 9.6, -2.55, 1, 2.8, -5.2, 13]],
      battens: [[0.71, 2.19, 0.74, 0xdcdad2, 2.56, 2.02, 0.11]],
      slabs: [[2.6, 9.2, 0.15, 2.7, -5.6, 0xa19d93, 6.9], [0.1, 2.75, 2.75, 2.4, 0.05, 0xdcdad2], [0.25, 2.65, 2.65, 2.2, 0.07, 0xdcdad2],
        [0.34, 2.56, 2.56, 2.02, 0.09, 0x4f565d], [2.75, 4.35, 4.35, 3, 0.3, 0xa19d93, 0.9], [2.95, 4.4, 1.35, 0.7, 0.3, 0xa19d93, 0.9],
        [3.15, 4.45, 0.65, 2.5, 0.3, 0xa19d93, 0.9], [3.08, 4.52, -1.6, 0.15, 0.35, 0xb8b4aa, 1], [3.6, 4, -1.85, 0.45, 0, 0x8a8882, 0.35],
        [2.9, 3.7, -1.2, 1, -5.55, 0xdcdad2, 0.06], [2.98, 3.62, -1.28, 0.84, -5.53, 0x6d767e, 0.06]], plants: [0.4, 1.6, 2.8] }, 1, 1)],
    [-6798.07,
      box({ wall: 0xa19d93, trim: 0xdcdad2, door: 0xa19d93, garage: false, blank: 1, bare: true, drop: 3.35, fascia: 0xdcdad2,
        tile: 0x6c6c6a, storey: 2.45, mansards: [[-0.3, 5.5, 0, 1.5, 2.6, 0.4, 5.2]],
        slabs: [[0.15, 5, 2.3, 2.15, 0.04, 0x4a4742], [0, 0.15, 2.45, 2.4, 0.15, 0xdcdad2, 0.15],
        [2.5, 2.65, 2.45, 2.4, 0.15, 0xdcdad2, 0.15], [5.05, 5.2, 2.45, 2.4, 0.15, 0xdcdad2, 0.15]], plants: [0.9, 2.2, 3.6, 4.7] }, 1, 1)],
    [-6797.81, low(0xa19d93, 16, 2.55)],
    [-6812.72, low(0xa19d93, 7, 2.55)],
    [-6813.29, low(0xa19d93, 3, 2.55)],
    [-6798.31, low(0xa19d93, 6, 2.55)],
    [-6805.46, low(0xa19d93, 7, 2.55)],
    [-6799.57, low(0xa19d93, 3, 2.55)],
    [-6799.01, low(0xa19d93, 2, 3.35)],
    [-6797.52, low(0xa19d93, 2, 2.55)],
    [-6812.26, side(0xa19d93)],
  ],
  // 3075: pink under red-brown roofs, a chimney, a gabled white portico over red steps, and a low brick wall at the pavement.
  '0030584': [
    [-6801.51,
      box({ wall: 0xb99e97, trim: 0xe6dcd6, door: 0xb99e97, garage: false, blank: 1, bare: true, drop: 2.3, fascia: 0xd8cac4,
        tile: 0x694a46, storey: 3.4,
        mansards: [[-0.35, 9.4, 0, 0.95, 2.6, 0.35, 5.7], [8.95, 14.15, -0.01, 0.85, 2.4, 0.4, 14.6],
        [2.35, 9.7, -2.3, 0.95, 2.8, -4.95, 12.9]],
      battens: [[0.72, 2.03, 0.66, 0x6a5a54, 2.21, 1.52, 0.11]],
      slabs: [[2.7, 9.35, 0.2, 2.5, -5.3, 0xb99e97, 6.9], [9.4, 13.6, 5.1, 5.1, 0.1, 0xb99e97, 1.2], [0.2, 2.55, 2.4, 1.9, 0.05, 0xe6dcd6],
        [0.3, 2.45, 2.3, 1.7, 0.07, 0x6a5a54], [0.39, 2.36, 2.21, 1.52, 0.09, 0x8d9a9c],
        [3.15, 4.9, 5.1, 3.3, 0.3, 0xb0977f, 0.9], [3.4, 4.9, 1.8, 0.7, 0.3, 0xb0977f, 0.9], [3.7, 4.9, 1.1, 2.45, 0.3, 0xb0977f, 0.9],
        [3.63, 4.97, -1.1, 0.15, 0.35, 0xc4ad98, 1], [4.1, 4.5, -1.35, 0.45, 0, 0x8f8078, 0.4],
        [5.2, 6.4, -1.5, 0.6, -5.25, 0xe6dcd6, 0.06], [5.28, 5.78, -1.57, 0.46, -5.23, 0x5a5456, 0.06],
        [5.84, 6.32, -1.57, 0.46, -5.23, 0xb9bcba, 0.06], [8.5, 8.95, -2.2, 1, -7, 0xb99e97, 0.5],
        [8.6, 8.85, -3.2, 0.3, -7.1, 0x8f8078, 0.25],
        [6.15, 9.35, 3.35, 2.25, 1.47, 0x5c4b46], [7.2, 8.3, 3.35, 2.1, 1.49, 0x45393a], [5.95, 6.09, 3.4, 2.35, 1.75, 0xe6dcd6, 0.14],
        [6.5, 6.63, 3.4, 2.35, 1.75, 0xe6dcd6, 0.14], [8.88, 9.01, 3.4, 2.35, 1.75, 0xe6dcd6, 0.14],
        [9.36, 9.5, 3.4, 2.35, 1.75, 0xe6dcd6, 0.14], [5.85, 9.6, 1.1, 0.18, 1.8, 0xe6dcd6, 1.6],
        [7.75, 7.52, 1, 0.84, 1.72, 0xd8cac4, 1.6], [7.52, 7.29, 1, 0.73, 1.72, 0xd8cac4, 1.6], [7.29, 7.06, 1, 0.61, 1.72, 0xd8cac4, 1.6],
        [7.06, 6.83, 1, 0.5, 1.72, 0xd8cac4, 1.6], [6.83, 6.59, 1, 0.39, 1.72, 0xd8cac4, 1.6], [6.59, 6.36, 1, 0.28, 1.72, 0xd8cac4, 1.6],
        [6.36, 6.13, 1, 0.16, 1.72, 0xd8cac4, 1.6], [6.13, 5.9, 1, 0.05, 1.72, 0xd8cac4, 1.6], [7.75, 7.98, 1, 0.84, 1.72, 0xd8cac4, 1.6],
        [7.98, 8.21, 1, 0.73, 1.72, 0xd8cac4, 1.6], [8.21, 8.44, 1, 0.61, 1.72, 0xd8cac4, 1.6], [8.44, 8.68, 1, 0.5, 1.72, 0xd8cac4, 1.6],
        [8.68, 8.91, 1, 0.39, 1.72, 0xd8cac4, 1.6], [8.91, 9.14, 1, 0.28, 1.72, 0xd8cac4, 1.6], [9.14, 9.37, 1, 0.16, 1.72, 0xd8cac4, 1.6],
        [9.37, 9.6, 1, 0.05, 1.72, 0xd8cac4, 1.6], [5.9, 9.55, 5.1, 1.72, 1.8, 0x74343a, 1.5], [6.3, 9, 5.1, 1.52, 2.1, 0x74343a],
        [6.3, 9, 5.1, 1.32, 2.4, 0x74343a], [6.3, 9, 5.1, 1.12, 2.7, 0x74343a], [6.3, 9, 5.1, 0.92, 3, 0x74343a],
        [10.25, 12.65, 2.15, 1.83, 0.13, 0xe6dcd6], [10.37, 10.82, 2.03, 1.61, 0.15, 0x5a5456], [11.1, 12.02, 2.03, 1.61, 0.15, 0x59605c],
        [12.28, 12.56, 2.03, 1.61, 0.15, 0x5a5456]],
      struts: [[5.8, 0.95, 7.75, 0.02, 1.78, 0xe6dcd6, 0.14], [7.75, 0.02, 9.7, 0.95, 1.78, 0xe6dcd6, 0.14],
        [5.8, 0.94, 7.75, 0.01, 1.5, 0x694a46, 0.3], [7.75, 0.01, 9.7, 0.94, 1.5, 0x694a46, 0.3],
        [5.8, 0.94, 7.75, 0.01, 1.25, 0x694a46, 0.3], [7.75, 0.01, 9.7, 0.94, 1.25, 0x694a46, 0.3],
        [5.8, 0.94, 7.75, 0.01, 1, 0x694a46, 0.3], [7.75, 0.01, 9.7, 0.94, 1, 0x694a46, 0.3], [5.8, 0.94, 7.75, 0.01, 0.75, 0x694a46, 0.3],
        [7.75, 0.01, 9.7, 0.94, 0.75, 0x694a46, 0.3], [5.8, 0.94, 7.75, 0.01, 0.5, 0x694a46, 0.3],
        [7.75, 0.01, 9.7, 0.94, 0.5, 0x694a46, 0.3], [5.8, 0.94, 7.75, 0.01, 0.25, 0x694a46, 0.3],
        [7.75, 0.01, 9.7, 0.94, 0.25, 0x694a46, 0.3]], discs: [[5.3, -1.2, 0.28, 0.28, 0.05, 0x5a4248]],
        hedges: [[-0.2, 2.9, 1.5, 2.3], [2.9, 5.8, 1.7, 2.7], [9.7, 11.6, 1.7, 2.1], [11.7, 13.6, 1.7, 2]] }, 1, 1)],
    [-6799.51, low(0xb99e97, 16, 2.3)],
    [-6814.04, low(0xb99e97, 7, 2.3)],
    [-6814.56, low(0xb99e97, 3, 2.3)],
    [-6806.91, low(0xb99e97, 7, 2.3)],
    [-6800.49, low(0xb99e97, 2, 2.3)],
    [-6800.89, low(0xb99e97, 4, 2.3)],
    [-6798.84, low(0xb99e97, 5, 3.2)],
    [-6798.44, low(0xb99e97, 3, 2.3)],
    [-6799.97, low(0xb99e97, 4, 2.3)],
    [-6799.09, low(0xb99e97, 3, 2.3)],
    [-6813.64, side(0xb99e97)],
  ],
  // 3095: dusty mauve under grey-green roofs, lattice posts at the porch, and a gabled bay over the garage side on Eucalyptus Drive.
  '0030784': [
    [-6803.23,
      box({ wall: 0xa39390, trim: 0xe4e2dc, door: 0xa39390, garage: false, blank: 1, bare: true, drop: 2.45, fascia: 0xc9c2bc,
        tile: 0x5a5f57, end: 0xa39390, rake: 0xdcd8d2, storey: 2.95, saddle: [-0.3, 9.6, 4.9, 1.1, 0, true],
        mansards: [[4.9, 10.2, 0.57, 0.75, 1.5, 1.15, 2], [9.2, 14.3, -0.4, 0.8, 2.3, 0.45, 13.2],
        [-1, 10.9, -2.45, 0.95, 3.2, -4.5, 12.9]],
      battens: [[1.06, 1.59, 0.54, 0xe4e2dc, 1.96, 1.42, 0.11], [5.99, 6.54, 0.18, 0xe4e2dc, 3, 2.35, 0.9],
        [9.16, 9.74, 0.18, 0xe4e2dc, 3, 2.35, 0.9]],
      slabs: [[0.04, 10.2, 0.15, 2.6, -4.9, 0xa39390, 6.6], [9.9, 14, 4.85, 5.25, 0.1, 0xa39390, 1.2],
        [0.6, 2.05, 2.15, 1.8, 0.05, 0xe4e2dc], [0.7, 1.95, 2.05, 1.6, 0.07, 0xe4e2dc], [0.79, 1.86, 1.96, 1.42, 0.09, 0x4a5258],
        [3.45, 4.85, 4.85, 6.5, 0.35, 0xa98f8c, 0.9], [3.37, 4.93, -1.3, 0.15, 0.4, 0xb9a09c, 1],
        [3.95, 4.35, -1.65, 0.4, 0.05, 0x8a8a84, 0.4], [5.9, 7.3, -1.3, 0.7, -4.85, 0xe4e2dc, 0.06],
        [5.98, 7.22, -1.37, 0.56, -4.83, 0xb9bcba, 0.06], [9.3, 9.8, -2.35, 1, -7, 0xa39390, 0.5],
        [9.42, 9.68, -3.35, 0.35, -7.1, 0x8a8a84, 0.25],
        [5.05, 5.75, 2.05, 1.25, 0.6, 0xe4e2dc], [5.13, 5.67, 1.97, 1.09, 0.62, 0x5a5e5c], [6.6, 9.1, 2.95, 2.2, 0.62, 0x4a4540],
        [7.3, 8.4, 2.95, 2.05, 0.64, 0x39332f], [5.93, 6.05, 3, 2.35, 0.95, 0xe4e2dc, 0.12], [6.48, 6.6, 3, 2.35, 0.95, 0xe4e2dc, 0.12],
        [9.1, 9.22, 3, 2.35, 0.95, 0xe4e2dc, 0.12], [9.68, 9.8, 3, 2.35, 0.95, 0xe4e2dc, 0.12],
        [5.85, 9.85, 4.85, 1.88, 1.1, 0x8c6a60], [7.1, 8.7, 4.85, 1.68, 1.4, 0x8c6a60], [7.1, 8.7, 4.85, 1.48, 1.7, 0x8c6a60],
        [7.1, 8.7, 4.85, 1.28, 2, 0x8c6a60], [7.1, 8.7, 4.85, 1.08, 2.3, 0x8c6a60],
        [10.65, 13.25, 1.63, 1.86, 0.13, 0xe4e2dc], [10.78, 11.18, 1.5, 1.6, 0.15, 0x4a4f52], [11.52, 12.48, 1.5, 1.6, 0.15, 0x55635e],
        [12.85, 13.12, 1.5, 1.6, 0.15, 0x4a4f52], [10.5, 12.9, 4.85, 2.35, 0.13, 0x5a5e52]],
        hedges: [[-0.1, 2, 1.5, 2], [2.1, 4.4, 1.6, 2.1]], plants: [5.3, 10] }, 1, 1)],
    [-6815.31,
      box({ wall: 0xa39390, trim: 0xe4e2dc, door: 0xa39390, garage: false, blank: 1, bare: true, cut: [4.9, 2.45],
        slabs: [[1.65, 2.6, 4.2, 1.2, 0.05, 0xe4e2dc], [1.74, 2.51, 4.11, 1.02, 0.07, 0x8a7c7e],
        [1.74, 2.51, 3.62, 0.05, 0.09, 0xe4e2dc, 0.03], [4.2, 6.55, 4.1, 1.15, 0.05, 0xe4e2dc], [4.29, 6.46, 4.01, 0.97, 0.07, 0x6d767e],
        [0.3, 3.1, 7.5, 1.8, 0.05, 0xdedcd8], [3.6, 6.5, 7.5, 1.8, 0.05, 0xdedcd8], [0.3, 3.1, 6.1, 0.03, 0.07, 0xc2c0bc],
        [0.3, 3.1, 6.45, 0.03, 0.07, 0xc2c0bc], [0.3, 3.1, 6.8, 0.03, 0.07, 0xc2c0bc], [0.3, 3.1, 7.15, 0.03, 0.07, 0xc2c0bc],
        [3.6, 6.5, 6.1, 0.03, 0.07, 0xc2c0bc], [3.6, 6.5, 6.45, 0.03, 0.07, 0xc2c0bc], [3.6, 6.5, 6.8, 0.03, 0.07, 0xc2c0bc],
        [3.6, 6.5, 7.15, 0.03, 0.07, 0xc2c0bc],
        [7.6, 11, 5.3, 2.45, 0.3, 0xe4e2dc], [7.75, 8.5, 5.15, 2.13, 0.32, 0x7d8488], [8.75, 9.85, 5.15, 2.13, 0.32, 0x7d8488],
        [10.1, 10.85, 5.15, 2.13, 0.32, 0x7d8488], [8.6, 9.5, 6.35, 0.7, 0.05, 0xe4e2dc], [8.69, 9.41, 6.26, 0.52, 0.07, 0x5a5456],
        [0, 7.3, 1.55, 0.1, 0.04, 0x8c7d7a]], rounds: [[9.3, 2.95, 1.1, 0.5, 0.35, 0xe4e2dc, 0xd2cec8]],
        struts: [[7.3, 2.4, 9.75, 1.3, 0.4, 0xe4e2dc, 0.14], [9.75, 1.3, 12.5, 2.45, 0.4, 0xe4e2dc, 0.14]],
        hedges: [[6.9, 12.1, 2.6, 0.9]] }, 1, 1)],
    [-6813.88,
      box({ wall: 0xa39390, trim: 0xe4e2dc, door: 0xa39390, garage: false, blank: 1, bare: true, cut: [-3.5, 2.05],
        slabs: [[5.65, 6.05, 1, 0.7, 0.05, 0xe4e2dc], [5.74, 5.96, 0.91, 0.52, 0.07, 0x6d767e], [6.2, 7.35, 1.1, 0.8, 0.05, 0xe4e2dc],
        [6.29, 7.26, 1.01, 0.62, 0.07, 0xaab0b5], [3.5, 13.8, 1.55, 0.1, 0.04, 0x8c7d7a]] }, 1, 1)],
    [-6800.89, low(0xa39390, 15, 2.05)],
    [-6802.14, low(0xa39390, 2, 2.45)],
    [-6802.76, low(0xa39390, 2, 2.45)],
    [-6802.67, low(0xa39390, 3, 3.05)],
    [-6801.36, low(0xa39390, 6, 3.05)],
    [-6801.3, low(0xa39390, 4, 2.05)],
    [-6800.52, low(0xa39390, 3, 2.05)],
  ],
  // Block 060750331001009, between 19th and 20th Avenues from Sloat Boulevard to
  // Ocean Avenue, from the street panoramas of October 7, 2026 on 20th Avenue
  // and Sloat Boulevard, with those of 2024 and 2026 on Ocean Avenue. The
  // nine houses on 19th Avenue show in none of them.
  // 2910 20th Avenue: a white storybook house, half-timbered in rose brown, with a glazed oriel over rough stone, a chimney edged in stone, and a timbered porch between two gables.
  '0030554': [
    [-6823.82,
      box({ wall: 0xe6e4df, trim: 0x96625a, door: 0xe6e4df, garage: false, blank: 1, bare: true, fascia: 0x6a423a, tile: 0x7d5f54,
        end: 0xe6e4df, rake: 0x96625a, storey: 3.2, mansards: [[-0.65, 3.7, -0.8, 0.8, 1, 0.8, 1.35]],
      battens: [[-0.01, 0.61, 0.31, 0xf0f0ec, 0.24, 0.72, 0.55], [1.25, 1.82, 0.28, 0xf0f0ec, 0.24, 0.72, 0.55],
        [2.46, 3.06, 0.3, 0xf0f0ec, 0.24, 0.72, 0.55], [-0.01, 0.61, 0.31, 0xf0f0ec, 2.04, 1.45, 0.55],
        [1.25, 1.82, 0.28, 0xf0f0ec, 2.04, 1.45, 0.55], [2.46, 3.06, 0.3, 0xf0f0ec, 2.04, 1.45, 0.55]],
      slabs: [[-0.55, 3.62, 3.2, 4, 0.5, 0x96625a], [-0.25, 0.85, 0.33, 0.9, 0.51, 0xf0f0ec], [-0.16, 0.76, 0.24, 0.72, 0.53, 0x6d767e],
        [-0.16, 0.76, -0.09, 0.05, 0.55, 0xf0f0ec, 0.03], [1.02, 2.05, 0.33, 0.9, 0.51, 0xf0f0ec],
        [1.11, 1.96, 0.24, 0.72, 0.53, 0x6d767e], [1.11, 1.96, -0.09, 0.05, 0.55, 0xf0f0ec, 0.03], [2.22, 3.3, 0.33, 0.9, 0.51, 0xf0f0ec],
        [2.31, 3.21, 0.24, 0.72, 0.53, 0x6d767e], [2.31, 3.21, -0.09, 0.05, 0.55, 0xf0f0ec, 0.03],
        [-0.25, 0.85, 2.13, 1.63, 0.51, 0xf0f0ec], [-0.16, 0.76, 2.04, 1.45, 0.53, 0x8d949a],
        [-0.16, 0.76, 1.58, 0.05, 0.55, 0xf0f0ec, 0.03], [-0.16, 0.76, 1.1, 0.05, 0.55, 0xf0f0ec, 0.03],
        [1.02, 2.05, 2.13, 1.63, 0.51, 0xf0f0ec], [1.11, 1.96, 2.04, 1.45, 0.53, 0x6d767e], [1.11, 1.96, 1.58, 0.05, 0.55, 0xf0f0ec, 0.03],
        [1.11, 1.96, 1.1, 0.05, 0.55, 0xf0f0ec, 0.03], [2.22, 3.3, 2.13, 1.63, 0.51, 0xf0f0ec], [2.31, 3.21, 2.04, 1.45, 0.53, 0x8d949a],
        [2.31, 3.21, 1.58, 0.05, 0.55, 0xf0f0ec, 0.03], [2.31, 3.21, 1.1, 0.05, 0.55, 0xf0f0ec, 0.03],
        [-0.3, 0.85, 2.9, 0.5, 0.53, 0xe6e4df], [1.02, 2.05, 2.9, 0.5, 0.53, 0xe6e4df], [2.22, 3.3, 2.9, 0.5, 0.53, 0xe6e4df],
        [-0.55, 3.62, -0.67, 0.16, 0.62, 0x5a3a34], [0, 0.2, 3.33, 0.14, 0.5, 0x96625a], [1.07, 1.27, 3.33, 0.14, 0.5, 0x96625a],
        [2.13, 2.33, 3.33, 0.14, 0.5, 0x96625a], [3.2, 3.4, 3.33, 0.14, 0.5, 0x96625a], [0, 3.5, 3.9, 0.7, 0.03, 0xd6cbb4],
        [0.1, 0.6, 3.5, 0.2, 0.05, 0xbfae90], [0.9, 1.45, 3.75, 0.2, 0.05, 0xc8b99e], [2.3, 2.9, 3.55, 0.22, 0.05, 0xbfae90],
        [2.6, 3.2, 3.85, 0.2, 0.05, 0xc8b99e],
        [1.56, 2.14, 4.55, 1.26, 0.05, 0x5b4a3c], [1.66, 2.04, 4.45, 1.06, 0.06, 0x5b4a3c], [1.75, 1.95, 4.36, 0.88, 0.08, 0x8d949a],
        [3.22, 3.5, 4.95, 1.75, 0.06, 0x8a6a58]], hedges: [[0.3, 7.9, 1.5, 0.45], [2.9, 4.1, 0.9, 0.8]] }, 1, 1)],
    [-6822.84,
      box({ wall: 0xe6e4df, trim: 0x96625a, door: 0xe6e4df, garage: false, blank: 1, bare: true, fascia: 0x6a423a, tile: 0x7d5f54,
        end: 0xe6e4df, rake: 0x96625a, storey: 2.95, saddle: [-3.85, 1.45, 9, 2.25, -0.8],
      slabs: [[-3.72, 1.4, 0.75, 1.65, 0, 0xe6e4df, 0.3], [-1.9, -1.74, -1.34, 1.32, 0.06, 0x96625a],
        [-0.64, -0.47, -1.34, 1.1, 0.06, 0x96625a], [-1.35, -1.02, -1.95, 0.66, 0.08, 0xd8c9a8],
        [0.19, 1.43, 5.7, 8.65, 0.35, 0xe6e4df, 1], [0.11, 1.51, -2.95, 0.26, 0.42, 0xd8d6d0, 1.14],
        [0.41, 0.68, -3.21, 0.22, 0.1, 0xb9b2a8, 0.5], [0.9, 1.18, -3.21, 0.22, 0.1, 0xb9b2a8, 0.5],
        [0.19, 1.43, -2.66, 0.29, 0.38, 0x9a7a66],
        [0.19, 0.61, 5.59, 0.32, 0.38, 0xa27a68], [0.19, 0.45, 5.25, 0.26, 0.38, 0x8d6a5a], [0.19, 0.69, 4.97, 0.38, 0.38, 0xa27a68],
        [0.19, 0.49, 4.57, 0.28, 0.38, 0x8d6a5a], [0.19, 0.55, 4.27, 0.32, 0.38, 0xa27a68], [0.19, 0.61, 3.93, 0.26, 0.38, 0x8d6a5a],
        [0.19, 0.45, 3.65, 0.38, 0.38, 0xa27a68], [0.19, 0.69, 3.25, 0.28, 0.38, 0x8d6a5a], [0.19, 0.49, 2.95, 0.32, 0.38, 0xa27a68],
        [0.19, 0.55, 2.61, 0.26, 0.38, 0x8d6a5a], [0.19, 0.61, 2.33, 0.38, 0.38, 0xa27a68], [0.19, 0.45, 1.93, 0.28, 0.38, 0x8d6a5a],
        [0.19, 0.69, 1.63, 0.32, 0.38, 0xa27a68], [0.19, 0.49, 1.29, 0.26, 0.38, 0x8d6a5a], [0.19, 0.55, 1.01, 0.38, 0.38, 0xa27a68],
        [0.19, 0.61, 0.61, 0.28, 0.38, 0x8d6a5a], [0.19, 0.45, 0.31, 0.32, 0.38, 0xa27a68], [0.19, 0.69, -0.03, 0.26, 0.38, 0x8d6a5a],
        [0.19, 0.49, -0.31, 0.38, 0.38, 0xa27a68], [0.19, 0.55, -0.71, 0.28, 0.38, 0x8d6a5a], [0.19, 0.61, -1.01, 0.32, 0.38, 0xa27a68],
        [0.19, 0.45, -1.35, 0.26, 0.38, 0x8d6a5a], [0.19, 0.69, -1.63, 0.38, 0.38, 0xa27a68], [0.19, 0.49, -2.03, 0.28, 0.38, 0x8d6a5a],
        [0.19, 0.55, -2.33, 0.32, 0.38, 0xa27a68], [1.01, 1.43, 5.59, 0.32, 0.38, 0x8d6a5a], [1.17, 1.43, 5.25, 0.26, 0.38, 0xa27a68],
        [0.93, 1.43, 4.97, 0.38, 0.38, 0x8d6a5a], [1.13, 1.43, 4.57, 0.28, 0.38, 0xa27a68], [1.07, 1.43, 4.27, 0.32, 0.38, 0x8d6a5a],
        [1.01, 1.43, 3.93, 0.26, 0.38, 0xa27a68], [1.17, 1.43, 3.65, 0.38, 0.38, 0x8d6a5a], [0.93, 1.43, 3.25, 0.28, 0.38, 0xa27a68],
        [1.13, 1.43, 2.95, 0.32, 0.38, 0x8d6a5a], [1.07, 1.43, 2.61, 0.26, 0.38, 0xa27a68], [1.01, 1.43, 2.33, 0.38, 0.38, 0x8d6a5a],
        [1.17, 1.43, 1.93, 0.28, 0.38, 0xa27a68], [0.93, 1.43, 1.63, 0.32, 0.38, 0x8d6a5a], [1.13, 1.43, 1.29, 0.26, 0.38, 0xa27a68],
        [1.07, 1.43, 1.01, 0.38, 0.38, 0x8d6a5a], [1.01, 1.43, 0.61, 0.28, 0.38, 0xa27a68], [1.17, 1.43, 0.31, 0.32, 0.38, 0x8d6a5a],
        [0.93, 1.43, -0.03, 0.26, 0.38, 0xa27a68], [1.13, 1.43, -0.31, 0.38, 0.38, 0x8d6a5a], [1.07, 1.43, -0.71, 0.28, 0.38, 0xa27a68],
        [1.01, 1.43, -1.01, 0.32, 0.38, 0x8d6a5a], [1.17, 1.43, -1.35, 0.26, 0.38, 0xa27a68], [0.93, 1.43, -1.63, 0.38, 0.38, 0x8d6a5a],
        [1.13, 1.43, -2.03, 0.28, 0.38, 0xa27a68], [1.07, 1.43, -2.33, 0.32, 0.38, 0x8d6a5a], [1.12, 1.45, 5.7, 2.81, 0.4, 0x9c7466],
        [1.45, 3.49, 5.7, 2.75, 0.35, 0xe6e4df], [1.45, 3.49, 3.11, 0.19, 0.42, 0x9c6a5c], [1.47, 3.49, 2.95, 2.7, 0.35, 0x96625a],
        [1.69, 3.23, 1.98, 1.47, 0.36, 0x9a918c], [1.89, 2.88, 1.96, 1.19, 0.38, 0x5a1f22], [2.02, 2.75, 1.85, 0.97, 0.4, 0x431719],
        [2, 3.01, 2.71, 0.55, 0.38, 0xe6e4df], [1.43, 3.54, 0.29, 0.18, 0.42, 0x96625a], [1.45, 1.86, 0.31, 0.95, 0.33, 0xe6e4df, 0.33],
        [1.86, 2.27, 0.31, 0.74, 0.33, 0xe6e4df, 0.33], [2.27, 2.67, 0.31, 0.53, 0.33, 0xe6e4df, 0.33],
        [2.67, 3.08, 0.31, 0.32, 0.33, 0xe6e4df, 0.33], [3.08, 3.49, 0.31, 0.11, 0.33, 0xe6e4df, 0.33]],
      discs: [[2, -2.43, 0.2, 0.28, 0.38, 0xe6e4df], [3.01, -2.43, 0.2, 0.28, 0.38, 0xe6e4df]],
      struts: [[1.45, -0.96, 2.22, -0.3, 0.42, 0x96625a, 0.16], [2.22, -0.3, 2.88, 0.07, 0.42, 0x96625a, 0.16],
        [2.88, 0.07, 3.6, 0.2, 0.42, 0x96625a, 0.16], [0.26, 4.38, 1.34, 3.72, 0.38, 0xa27a68, 0.14],
        [0.35, 0.2, 0.85, -0.19, 0.38, 0xa27a68, 0.12], [0.9, 1.79, 1.34, 2.07, 0.38, 0xa27a68, 0.1]] }, 1, 1)],
    [-6821.61,
      box({ wall: 0xe6e4df, trim: 0x96625a, door: 0xe6e4df, garage: false, blank: 1, bare: true, tile: 0x8a6d60, end: 0xe6e4df,
        rake: 0x96625a, storey: 3.05, saddle: [-1.6, 4.4, 5.6, 1.9, 0, true], peak: [2.45, 2.4, 1.75],
      battens: [[1.82, 2.12, 0.3, 0xf0f0ec, 1.91, 1.35, 0.1], [2.8, 3.1, 0.3, 0xf0f0ec, 1.91, 1.35, 0.1],
        [0.5, 2.3, 0.45, 0x2f2c2c, 3.65, 1.2, 1.3]],
      slabs: [[1.25, 3.65, 0.1, 0.13, 0.1, 0x96625a], [0.5, 4.2, 0.43, 0.12, 0.05, 0x96625a], [1.4, 1.52, 0.35, 0.3, 0.05, 0x96625a],
        [2.4, 2.52, 0.35, 0.3, 0.05, 0x96625a], [3.42, 3.54, 0.35, 0.3, 0.05, 0x96625a], [1.55, 3.4, -0.73, 0.1, 0.34, 0x96625a],
        [1.42, 3.52, 2.15, 1.82, 0.05, 0x96625a], [1.58, 2.36, 2, 1.53, 0.06, 0xf0f0ec], [1.67, 2.27, 1.91, 1.35, 0.08, 0x8d949a],
        [1.67, 2.27, 1.26, 0.05, 0.1, 0xf0f0ec, 0.03], [2.56, 3.34, 2, 1.53, 0.06, 0xf0f0ec], [2.65, 3.25, 1.91, 1.35, 0.08, 0x8d949a],
        [2.65, 3.25, 1.26, 0.05, 0.1, 0xf0f0ec, 0.03],
        [0, 0.45, 5.95, 3, 1.35, 0x9a6a5e, 1.35], [0.45, 0.73, 5.95, 2.81, 1.35, 0x9a6a5e, 1.2],
        [0.73, 1.01, 5.95, 2.61, 1.35, 0x9a6a5e, 1.2], [1.01, 1.29, 5.95, 2.42, 1.35, 0x9a6a5e, 1.2],
        [1.29, 1.56, 5.95, 2.23, 1.35, 0x9a6a5e, 1.2], [1.56, 1.84, 5.95, 2.04, 1.35, 0x9a6a5e, 1.2],
        [1.84, 2.12, 5.95, 1.84, 1.35, 0x9a6a5e, 1.2], [2.12, 2.4, 5.95, 1.65, 1.35, 0x9a6a5e, 1.2],
        [2.4, 2.68, 5.95, 1.46, 1.35, 0x9a6a5e, 1.2], [2.68, 2.96, 5.95, 1.26, 1.35, 0x9a6a5e, 1.2],
        [2.96, 3.24, 5.95, 1.07, 1.35, 0x9a6a5e, 1.2], [3.24, 3.51, 5.95, 0.88, 1.35, 0x9a6a5e, 1.2],
        [3.51, 3.79, 5.95, 0.69, 1.35, 0x9a6a5e, 1.2], [3.79, 4.07, 5.95, 0.49, 1.35, 0x9a6a5e, 1.2],
        [0, 0.45, 5.95, 2.9, 1.45, 0xe6e4df, 0.18], [0.45, 0.77, 5.95, 2.77, 1.45, 0xe6e4df, 0.18],
        [0.77, 1.1, 5.95, 2.55, 1.45, 0xe6e4df, 0.18], [1.1, 1.43, 5.95, 2.33, 1.45, 0xe6e4df, 0.18],
        [1.43, 1.75, 5.95, 2.11, 1.45, 0xe6e4df, 0.18], [1.75, 2.07, 5.95, 1.88, 1.45, 0xe6e4df, 0.18],
        [2.07, 2.4, 5.95, 1.66, 1.45, 0xe6e4df, 0.18], [2.4, 2.73, 5.95, 1.44, 1.45, 0xe6e4df, 0.18],
        [2.73, 3.05, 5.95, 1.22, 1.45, 0xe6e4df, 0.18], [3.05, 3.37, 5.95, 1, 1.45, 0xe6e4df, 0.18],
        [3.37, 3.7, 5.95, 0.78, 1.45, 0xe6e4df, 0.18], [3.7, 4.02, 5.95, 0.56, 1.45, 0xe6e4df, 0.18],
        [4.02, 4.35, 5.95, 0.34, 1.45, 0xe6e4df, 0.18]],
      struts: [[1.6, -0.4, 2.05, -0.7, 0.34, 0x96625a, 0.08], [1.6, -0.4, 2.05, -0.1, 0.34, 0x96625a, 0.08],
        [2.05, -0.7, 2.45, -0.4, 0.34, 0x96625a, 0.08], [2.05, -0.1, 2.45, -0.4, 0.34, 0x96625a, 0.08],
        [2.45, -0.4, 2.9, -0.7, 0.34, 0x96625a, 0.08], [2.45, -0.4, 2.9, -0.1, 0.34, 0x96625a, 0.08],
        [2.9, -0.7, 3.3, -0.4, 0.34, 0x96625a, 0.08], [2.9, -0.1, 3.3, -0.4, 0.34, 0x96625a, 0.08],
        [0.45, 2.97, 4.35, 5.65, 1.48, 0x9c6a5c, 0.2], [0.5, 1.9, 2.35, 3.25, 1.38, 0x2f2c2c, 0.05]], hedges: [[2.45, 4.05, 1.9, 2.3]] },
        1, 1)],
    [-6805.7, side(0xe6e4df)],
    [-6822.04, side(0xe6e4df)],
  ],
  // 2918: brown plaster, a gable over a wide arched window, a square tower with slots and a round balcony, red tiles and red steps.
  '0023236': [
    [-6823.85,
      box({ wall: 0x94826c, trim: 0xe8e6e0, door: 0x94826c, garage: false, blank: 1, bare: true, fascia: 0x7a4238, tile: 0xa05a4a,
        end: 0x94826c, rake: 0x96463c, storey: 3, saddle: [-0.05, 4.85, 7, 1.55, 0.05, false, -0.27],
        mansards: [[4.35, 6.95, -1.25, 0.65, 1, 0.95, 1.5]],
      battens: [[1.78, 3, 0.61, 0xe8e6e0, 2.36, 1.27, 0.1], [2.03, 2.72, 0.68, 0xe8e6e0, 4.63, 1, 0.1]],
      slabs: [[3.5, 4.55, 0.2, 0.8, 0, 0x94826c, 0.3], [3.55, 4.55, -0.58, 0.14, 0.1, 0x96463c, 0.4],
        [0.1, 4.5, 0.12, 0.17, 0.05, 0x94826c], [1.25, 3.5, 2.6, 1.65, 0.05, 0xe8e6e0], [1.5, 3.3, 0.95, 0.3, 0.05, 0xe8e6e0],
        [1.85, 2.95, 0.65, 0.25, 0.05, 0xe8e6e0], [1.38, 3.4, 2.45, 1.45, 0.06, 0xe8e6e0], [1.47, 3.31, 2.36, 1.27, 0.08, 0xaab6b8],
        [1.62, 3.18, 1.02, 0.27, 0.07, 0xaab6b8], [1.97, 2.83, 0.75, 0.25, 0.07, 0xaab6b8], [1.05, 3.55, 2.98, 0.36, 0.35, 0x94826c],
        [0.95, 3.55, 2.68, 0.1, 0.4, 0x7f6d59],
        [3.5, 4.55, 3.88, 2.93, 0.35, 0x94826c], [3.42, 4.62, 1, 0.25, 0.45, 0x8a3a30], [0, 0.95, 5.5, 4.15, 0.2, 0x94826c],
        [0.98, 1.3, 1.4, 0.42, 0.2, 0x94826c, 0.2], [0.65, 0.98, 1.4, 0.3, 0.2, 0x94826c, 0.2],
        [0.32, 0.65, 1.4, 0.17, 0.2, 0x94826c, 0.2], [0, 0.32, 1.4, 0.05, 0.2, 0x94826c, 0.2], [1.5, 3.25, 4.82, 1.37, 0.05, 0xe8e6e0],
        [1.6, 3.15, 4.72, 1.18, 0.06, 0xe8e6e0], [1.69, 3.06, 4.63, 1, 0.08, 0x8d949a], [1.42, 3.33, 4.9, 0.1, 0.12, 0xe8e6e0],
        [4.55, 6.75, 5.5, 6.75, 0.75, 0x94826c, 1.9], [4.95, 5.25, -0.2, 0.9, 0.76, 0x6a5c4b], [5.8, 6.1, -0.2, 0.9, 0.76, 0x6a5c4b],
        [5.1, 6, 2.3, 1.3, 0.77, 0x2a1d19], [5.28, 5.82, 1, 0.2, 0.77, 0x2a1d19], [4.75, 6.05, 3.3, 0.18, 1.3, 0xb0a288],
        [4.75, 6.05, 2.4, 0.14, 1.3, 0xb0a288], [5, 5.8, 3.28, 1, 1.42, 0xa09278], [4.8, 6, 3.12, 0.72, 1.25, 0x8a7c64],
        [5, 5.8, 3.45, 0.17, 1.1, 0x94826c],
        [6.75, 6.89, 5.6, 4.36, 0.1, 0x94826c, 0.25], [6.89, 7.03, 5.6, 3.92, 0.1, 0x94826c, 0.25],
        [7.03, 7.16, 5.6, 3.49, 0.1, 0x94826c, 0.25], [7.16, 7.3, 5.6, 3.05, 0.1, 0x94826c, 0.25],
        [7.3, 8.15, 5.6, 2.75, 0.1, 0x94826c, 0.25], [8.15, 8.3, 5.6, 2.42, 0.1, 0x94826c, 0.25],
        [8.3, 8.45, 5.6, 2.28, 0.1, 0x94826c, 0.25], [8.45, 8.6, 5.6, 2.15, 0.1, 0x94826c, 0.25],
        [8.32, 8.7, 5.9, 2.25, 0.3, 0x9a8872, 0.45], [8.42, 8.6, 4.45, 0.6, 0.36, 0x2a2a2c]],
      struts: [[0, 1.28, 0.9, 0.85, 0.24, 0x96463c, 0.14], [0.9, 0.85, 1.3, 0.8, 0.24, 0x96463c, 0.14],
        [5.65, -1.85, 5.65, -2.6, 0.1, 0x3a3a3c, 0.05], [5.35, -2.25, 5.95, -2.25, 0.1, 0x3a3a3c, 0.05],
        [6.76, -1, 6.78, 0.5, 0.77, 0xb3a28a, 0.06], [6.78, 0.5, 6.95, 1.6, 0.13, 0xb3a28a, 0.08],
        [6.95, 1.6, 7.3, 2.6, 0.13, 0xb3a28a, 0.08], [7.3, 2.6, 8.15, 2.83, 0.13, 0xb3a28a, 0.08],
        [8.15, 2.83, 8.6, 3.4, 0.13, 0xb3a28a, 0.08]], hedges: [[-0.3, 8.2, 1.3, 0.35]], plants: [0.35] }, 1, 1)],
    [-6822.73,
      box({ wall: 0x94826c, trim: 0xe8e6e0, door: 0x94826c, garage: false, blank: 1, bare: true, fascia: 0x7a4238, tile: 0xa05a4a,
        storey: 3, mansards: [[-0.1, 4, 0.05, 0.9, 0.55, 0.45, 0.8, -1]],
      rounds: [[1.75, 2.65, 1.86, 2.1, 0.9, 0xe8e6e0], [1.75, 2.45, 1.44, 1.7, 0.7, 0xb4c2c4]],
      slabs: [[1.05, 2.45, 2.45, 0.5, 0.07, 0x4a4f58], [1.03, 2.47, 1.95, 0.07, 0.07, 0xe8e6e0], [-0.1, 4, 0.18, 0.13, 0.4, 0x7a4238],
        [1.9, 3.45, 6, 2, 0.28, 0x5b2b28], [1.9, 3.45, 6, 1.75, 0.56, 0x5b2b28], [1.9, 3.45, 6, 1.5, 0.84, 0x5b2b28],
        [1.9, 3.45, 6, 1.25, 1.12, 0x5b2b28], [1.9, 3.45, 6, 1, 1.4, 0x5b2b28], [1.9, 3.45, 6, 0.75, 1.68, 0x5b2b28],
        [1.9, 3.45, 6, 0.5, 1.96, 0x5b2b28], [1.9, 3.45, 6, 0.25, 2.24, 0x5b2b28], [3.45, 3.8, 6, 2.2, 1.9, 0x9a8872],
        [3.5, 3.75, 4.5, 0.6, 1.96, 0x2a2a2c]] }, 1, 1)],
    [-6804.58, side(0x94826c)],
    [-6823.12, side(0x94826c)],
  ],
  // 2924: brown-grey, a gable over an arched window with a tiled shelf, and a low tiled roof over the stair wall and the entry.
  '0031237': [
    [-6825.07,
      box({ wall: 0x80715e, trim: 0xe8e6e0, door: 0x80715e, garage: false, blank: 1, bare: true, fascia: 0x7a4238, tile: 0xa05a4a,
        end: 0x80715e, rake: 0x96463c, storey: 3.1, saddle: [-0.05, 4.8, 7, 1.45, 0, false, -0.27],
        mansards: [[4.8, 6.9, 0.85, 0.9, 0.55, 0.45, 0.8, -1]],
      battens: [[0.8, 3.75, 0.18, 0x2f2c2c, 2.78, 0.48, 0.37], [2, 2.65, 0.13, 0x2f2c2c, 4.92, 1.1, 0.14]],
      slabs: [[0.1, 4.7, 0.08, 0.15, 0.05, 0x80715e], [1.05, 3.72, 2.75, 1.65, 0.05, 0xe8e6e0], [1.3, 3.45, 1.1, 0.35, 0.05, 0xe8e6e0],
        [1.75, 3, 0.75, 0.2, 0.05, 0xe8e6e0], [1.22, 3.55, 2.6, 1.45, 0.07, 0x9db0b2], [1.45, 3.3, 1.15, 0.25, 0.07, 0x9db0b2],
        [1.85, 2.9, 0.9, 0.2, 0.07, 0x9db0b2], [2.37, 2.41, 2.6, 1.9, 0.08, 0x7c8f92], [0.65, 3.9, 2.92, 0.14, 0.4, 0x8a3a30],
        [0.72, 0.85, 3.2, 0.28, 0.3, 0x8a3a30], [3.68, 3.82, 3.2, 0.28, 0.3, 0x8a3a30], [0.68, 3.85, 2.32, 0.06, 0.38, 0x2f2c2c, 0.05],
        [1.85, 2.8, 5, 1.25, 0.05, 0xe8e6e0], [1.95, 2.7, 4.9, 1.05, 0.06, 0xe8e6e0], [2.04, 2.61, 4.81, 0.87, 0.08, 0x8d949a],
        [4.72, 4.84, 5.6, 4.75, 0.06, 0x4a3a30], [4.8, 6.9, 0.98, 0.13, 0.4, 0x7a4238], [4.92, 6.22, 2.6, 1.05, 0.05, 0xe8e6e0],
        [5.1, 6.05, 1.55, 0.32, 0.05, 0xe8e6e0], [5.03, 6.11, 2.5, 0.92, 0.07, 0x3a4150], [5.2, 5.95, 1.58, 0.24, 0.07, 0x3a4150],
        [6.5, 6.79, 5.9, 3.1, 0, 0x80715e, 0.2], [6.79, 7.09, 5.9, 2.9, 0, 0x80715e, 0.2], [7.09, 7.38, 5.9, 2.69, 0, 0x80715e, 0.2],
        [7.38, 7.67, 5.9, 2.49, 0, 0x80715e, 0.2], [7.67, 7.97, 5.9, 2.29, 0, 0x80715e, 0.2], [7.97, 8.26, 5.9, 2.08, 0, 0x80715e, 0.2],
        [8.26, 8.56, 5.9, 1.88, 0, 0x80715e, 0.2], [8.56, 8.85, 5.9, 1.68, 0, 0x80715e, 0.2], [8.65, 9, 6.2, 1.75, 0.2, 0x8c7d69, 0.4]],
        struts: [[6.5, 1, 6.5, 2.54, 0.03, 0xa39583, 0.06], [6.5, 2.54, 7.1, 2.95, 0.03, 0xa39583, 0.08],
        [7.1, 2.95, 8.7, 4.1, 0.03, 0xa39583, 0.08]], hedges: [[-0.2, 8.4, 1.4, 0.4]] }, 1, 1)],
    [-6823.93,
      box({ wall: 0x80715e, trim: 0xe8e6e0, door: 0x80715e, garage: false, blank: 1, bare: true, fascia: 0x7a4238, tile: 0xa05a4a,
        storey: 3.1, mansards: [[-0.1, 4.15, 0.45, 0.85, 0.55, 0.45, 0.8, -1]],
      slabs: [[1, 2.78, 2.85, 1.4, 0.05, 0xe8e6e0], [1.2, 2.58, 1.45, 0.3, 0.05, 0xe8e6e0], [1.5, 2.3, 1.15, 0.15, 0.05, 0xe8e6e0],
        [1.13, 2.65, 2.65, 1.17, 0.07, 0x9db0b2], [1.33, 2.45, 1.48, 0.21, 0.07, 0x9db0b2], [1.55, 2.22, 1.27, 0.14, 0.07, 0x9db0b2],
        [1.87, 1.91, 2.65, 1.52, 0.08, 0x5d6d70], [-0.1, 4.15, 0.58, 0.13, 0.4, 0x7a4238], [2.6, 3.75, 6.3, 1.75, 0.28, 0x5b2b28],
        [2.6, 3.75, 6.3, 1.53, 0.56, 0x5b2b28], [2.6, 3.75, 6.3, 1.31, 0.84, 0x5b2b28], [2.6, 3.75, 6.3, 1.09, 1.12, 0x5b2b28],
        [2.6, 3.75, 6.3, 0.88, 1.4, 0x5b2b28], [2.6, 3.75, 6.3, 0.66, 1.68, 0x5b2b28], [2.6, 3.75, 6.3, 0.44, 1.96, 0x5b2b28],
        [2.6, 3.75, 6.3, 0.22, 2.24, 0x5b2b28], [3.75, 4.05, 6.3, 2, 1.8, 0x8c7d69], [3.75, 4.05, 6.3, 2.3, 0.9, 0x8c7d69]] }, 1, 1)],
    [-6807.64, side(0x80715e)],
    [-6824.34, side(0x80715e)],
  ],
  // 2930: cream with maroon timbers, a round turret under a shingled cone, a loggia beside it, and an arched porch at its foot.
  '0020284': [
    [-6826.6,
      box({ wall: 0xe6e0cc, trim: 0xd8d2bd, door: 0xe6e0cc, garage: false, blank: 1, bare: true, drop: 3.55, tile: 0x52302f, storey: 1.95,
        mansards: [[-0.1, 2.6, 0, 0.8, 0.8, 0.25, 2, 1]], rounds: [[1.27, 2.62, 1.57, 2.2, 0.38, 0x9a927c]],
        slabs: [[0.54, 1.23, 2.62, 0.38, 0.06, 0x4a2c2a], [0.54, 1.03, 2.23, 0.38, 0.06, 0x553331],
        [0.54, 0.83, 1.85, 0.38, 0.06, 0x4a2c2a], [1.18, 1.37, 0.32, 0.17, 0.1, 0x3a3a30]] }, 1, 1)],
    [-6827.54,
      box({ wall: 0xe6e0cc, trim: 0x5a2026, door: 0xe6e0cc, garage: false, blank: 1, bare: true, drop: 1.08, tile: 0x8a5547, end: 0xe6e0cc,
        rake: 0xe6e0cc, storey: 2.52, cut: [0.75, 1.66], saddle: [0.3, 5.5, 6.3, 2.95, 0, true],
        mansards: [[3.2, 5.55, 0, 0.95, 1, 0.8, 0.3]], turrets: [[-0.2, -1.32, 1.55, -0.95, 2.1, 0xe6e0cc]],
      battens: [[-0.5, -0.23, 0.13, 0x3a1a1e, 1.56, 1.25, 0.31], [1.73, 2.54, 0.27, 0x3a1a1e, 1.56, 1.13, 0.41],
        [3.96, 4.14, 0.18, 0x3a1a1e, 1.53, 1.25, 0.41], [1.8, 2.22, 0.42, 0x4a2226, 4.33, 1.25, 0.09]],
      slabs: [[0, 0.2, 2.62, 2.61, 0, 0xe6e0cc, 3.6], [5.09, 5.31, 1.86, 1.85, 0, 0xe6e0cc, 4.9],
        [5.31, 6.04, 2.43, 0.19, -0.1, 0x9a938a, 4.6], [-0.75, 0.01, 1.74, 1.55, 0.26, 0x5a2026, 0.3],
        [-0.61, -0.13, 0.19, 0.16, 0.26, 0x5a2026, 0.3], [-0.66, -0.08, 1.65, 1.42, 0.27, 0x5a2026],
        [-0.57, -0.17, 1.56, 1.25, 0.29, 0x8d949a], [-0.57, -0.17, 1.27, 0.05, 0.31, 0x3a1a1e, 0.03],
        [-0.57, -0.17, 0.96, 0.05, 0.31, 0x3a1a1e, 0.03], [-0.57, -0.17, 0.65, 0.05, 0.31, 0x3a1a1e, 0.03],
        [0.65, 5, 2.52, 2.49, 0.35, 0x5a2026], [0.87, 2.98, 1.65, 1.5, 0.36, 0xbdb69f], [1.5, 2.76, 1.65, 1.31, 0.37, 0x5a2026],
        [1.59, 2.67, 1.56, 1.13, 0.39, 0x7f8c98], [1.59, 2.67, 1.2, 0.05, 0.41, 0x3a1a1e, 0.03],
        [1.59, 2.67, 0.83, 0.05, 0.41, 0x3a1a1e, 0.03], [0.82, 3.01, 2.31, 0.61, 0.4, 0xe6e0cc], [3.13, 3.62, 1.62, 1.52, 0.37, 0xe6e0cc],
        [4.43, 4.86, 1.62, 1.52, 0.37, 0xe6e0cc], [3.78, 4.32, 1.62, 1.43, 0.37, 0x5a2026], [3.87, 4.23, 1.53, 1.25, 0.39, 0x8d949a],
        [3.87, 4.23, 1.24, 0.05, 0.41, 0x3a1a1e, 0.03], [3.87, 4.23, 0.93, 0.05, 0.41, 0x3a1a1e, 0.03],
        [3.87, 4.23, 0.62, 0.05, 0.41, 0x3a1a1e, 0.03], [3.13, 3.62, 2.33, 0.55, 0.37, 0xe6e0cc], [3.75, 4.3, 2.33, 0.55, 0.37, 0xe6e0cc],
        [4.43, 4.86, 2.33, 0.55, 0.37, 0xe6e0cc],
        [0.63, 5.48, 0.05, 0.11, 0.5, 0xe6e0cc], [1.5, 2.52, 4.42, 1.42, 0.05, 0x4a2226], [1.59, 2.43, 4.33, 1.25, 0.07, 0x9aa0a2],
        [1.59, 2.43, 3.94, 0.05, 0.09, 0x4a2226, 0.03], [1.59, 2.43, 3.53, 0.05, 0.09, 0x4a2226, 0.03],
        [3.73, 4.37, 4.04, 1.06, 0.05, 0x4a2226], [3.82, 4.28, 3.95, 0.88, 0.07, 0x9aa0a2], [5.31, 6.04, 1.76, 0.09, 0.04, 0xd8d2bd]],
      struts: [[3.78, 2.31, 4.27, 1.8, 0.4, 0x5a2026, 0.07], [3.78, 1.8, 4.27, 2.31, 0.4, 0x5a2026, 0.07],
        [-1.78, -0.8, -1.77, -0.42, -1.21, 0x5a2026, 0.07], [-1.77, -0.42, -1.7, -0.8, -0.93, 0x5a2026, 0.07],
        [-1.7, -0.8, -1.58, -0.42, -0.66, 0x5a2026, 0.07], [-1.58, -0.42, -1.43, -0.8, -0.42, 0x5a2026, 0.07],
        [-1.43, -0.8, -1.22, -0.42, -0.2, 0x5a2026, 0.07], [-1.22, -0.42, -0.99, -0.8, -0.01, 0x5a2026, 0.07],
        [-0.99, -0.8, -0.73, -0.42, 0.13, 0x5a2026, 0.07], [-0.73, -0.42, -0.46, -0.8, 0.22, 0x5a2026, 0.07],
        [-0.46, -0.8, -0.17, -0.42, 0.27, 0x5a2026, 0.07], [-0.17, -0.42, 0.11, -0.8, 0.26, 0x5a2026, 0.07],
        [0.11, -0.8, 0.39, -0.42, 0.21, 0x5a2026, 0.07], [0.39, -0.42, 0.64, -0.8, 0.1, 0x5a2026, 0.07],
        [0.64, -0.8, 0.86, -0.42, -0.05, 0x5a2026, 0.07], [0.86, -0.42, 1.06, -0.8, -0.24, 0x5a2026, 0.07],
        [1.06, -0.8, 1.21, -0.42, -0.46, 0x5a2026, 0.07]] }, 1, 1)],
    [-6822.93,
      box({ wall: 0xe6e0cc, trim: 0x5a2026, door: 0xe6e0cc, garage: false, blank: 1, bare: true,
        slabs: [[0.55, 1.75, 2.6, 1.24, 0.05, 0x5a2026], [0.64, 1.66, 2.51, 1.06, 0.07, 0xb8b49c],
        [0.64, 1.66, 2.19, 0.05, 0.09, 0x5a2026, 0.03], [0.64, 1.66, 1.83, 0.05, 0.09, 0x5a2026, 0.03],
        [-0.6, 0.4, 2.84, 4.18, 0.3, 0xe6e0cc, 1], [-0.65, 0.45, -1.24, 0.14, 0.35, 0xd8d2bd, 1.1],
        [-0.45, -0.2, -1.39, 0.47, 0.1, 0x2f3b52, 0.3], [0, 0.25, -1.39, 0.47, 0.1, 0x2f3b52, 0.3]] }, 1, 1)],
    [-6822.2, low(0xe6e0cc, 3, 1.08)],
    [-6824.09, low(0xe6e0cc, 3, 3.57)],
    [-6824.83, low(0xe6e0cc, 4, 3.57)],
    [-6824.57, low(0xe6e0cc, 3, 3.57)],
    [-6827.76, low(0xe6e0cc, 6, 2.75)],
    [-6806.45, side(0xe6e0cc)],
    [-6823.67, side(0xe6e0cc)],
  ],
  // 2938: white with lavender frames, a wide window on a bracketed overhang, and an eight-sided tower open to the stair.
  '0029478': [
    [-6828.25,
      box({ wall: 0xe4e4e2, trim: 0x85858f, door: 0xe4e4e2, garage: false, blank: 1, bare: true, fascia: 0xdcdcda, tile: 0x9a5548,
        storey: 3.65, mansards: [[-0.2, 4.6, 0.05, 0.85, 0.9, 0.75, 1.6], [3.55, 7.05, -1.5, 0.75, 1.35, 0.3, 2.9]],
      battens: [[5.04, 5.76, 0.14, 0xe4e4e2, 3.3, 0.8, 0.2]],
      slabs: [[-0.02, 4.45, 3.75, 3.7, 0.33, 0xe4e4e2, 1], [-0.02, 1.05, 4.15, 0.42, 0.33, 0xe4e4e2, 1],
        [3.45, 4.45, 4.15, 0.42, 0.33, 0xe4e4e2, 1], [1.5, 4.45, 6.05, 2.35, 0.03, 0xe4e4e2, 0.7],
        [1.05, 3.45, 3.82, 0.13, 0.36, 0xc6ae86], [0, 1.05, 4.17, 0.12, 0.36, 0xc6ae86], [3.45, 4.05, 4.17, 0.12, 0.36, 0xc6ae86],
        [0.25, 0.8, 4.4, 0.23, 0.33, 0xcbbb9c],
        [1.15, 3.45, 3.13, 2.76, 0.35, 0x85858f], [1.28, 1.66, 3, 1.87, 0.37, 0xaab4bd], [1.86, 2.72, 3, 1.87, 0.37, 0xc4ccd2],
        [2.92, 3.34, 3, 1.87, 0.37, 0xaab4bd], [1.28, 1.66, 0.93, 0.46, 0.37, 0x97a3ad], [1.86, 2.72, 0.93, 0.46, 0.37, 0xb5bfc6],
        [2.92, 3.34, 0.93, 0.46, 0.37, 0x97a3ad], [1.05, 3.55, 3.25, 0.14, 0.42, 0x85858f], [1.05, 3.55, 0.25, 0.18, 0.6, 0xe4e4e2],
        [1.78, 2.72, 4.8, 1.01, 0.07, 0x85858f, 0.1], [1.88, 2.24, 4.71, 0.84, 0.09, 0x5d6872, 0.1],
        [2.28, 2.62, 4.71, 0.84, 0.09, 0x9aa4ac, 0.1], [4.15, 4.25, 5.75, 5.7, 0.08, 0xcfcfd0],
        [3.8, 6.85, 5.85, 7.35, -0.35, 0xe4e4e2, 2.2], [4.35, 6.4, 5.85, 7.35, 0.12, 0xe4e4e2, 2],
        [4.95, 5.85, 3.35, 2.45, 0.14, 0x7a6c52], [5.12, 5.7, 0.9, 0.18, 0.14, 0x7a6c52], [5, 5.42, 3.3, 1.8, 0.15, 0x3a2c2a],
        [5.08, 5.3, 3.25, 1.4, 0.16, 0x6a5c58], [4.95, 5.85, 3.4, 0.1, 0.17, 0x6a3a3c], [4.97, 5.83, 3.38, 0.08, 0.2, 0xe4e4e2, 0.2],
        [4.97, 5.83, 2.55, 0.05, 0.2, 0xe4e4e2, 0.05], [4.97, 5.01, 2.55, 0.05, 0.2, 0xe4e4e2, 0.2],
        [5.79, 5.83, 2.55, 0.05, 0.2, 0xe4e4e2, 0.2],
        [5.25, 5.62, 5.3, 0.17, 0.14, 0x6a6a68], [6.4, 6.95, 5.85, 2.35, 0.16, 0xe4e4e2, 0.9],
        [6.3, 6.46, 3.55, 0.42, 0.16, 0xe4e4e2, 0.9], [6.46, 6.62, 3.55, 0.3, 0.16, 0xe4e4e2, 0.9],
        [6.62, 6.79, 3.55, 0.17, 0.16, 0xe4e4e2, 0.9], [6.79, 6.95, 3.55, 0.05, 0.16, 0xe4e4e2, 0.9],
        [6.95, 7.17, 5.95, 2.53, -0.3, 0xe4e4e2, 0.2], [7.17, 7.39, 5.95, 2.41, -0.3, 0xe4e4e2, 0.2],
        [7.39, 7.61, 5.95, 2.29, -0.3, 0xe4e4e2, 0.2], [7.61, 7.84, 5.95, 2.16, -0.3, 0xe4e4e2, 0.2],
        [7.84, 8.06, 5.95, 2.04, -0.3, 0xe4e4e2, 0.2], [8.06, 8.28, 5.95, 1.92, -0.3, 0xe4e4e2, 0.2],
        [8.28, 8.5, 5.95, 1.8, -0.3, 0xe4e4e2, 0.2], [8.5, 8.62, 5.95, 1.55, -0.3, 0xe4e4e2, 0.2]],
      discs: [[5.4, 0.45, 0.15, 0.26, 0.14, 0xe4e4e2, 0x85858f]],
      struts: [[6.95, 3.23, 7.5, 3.5, -0.27, 0xc9c9cc, 0.08], [7.5, 3.5, 8.5, 4.07, -0.27, 0xc9c9cc, 0.08],
        [5.35, -2.1, 5.35, -2.85, -0.9, 0x3a3a3c, 0.05], [5.1, -2.5, 5.6, -2.5, -0.9, 0x3a3a3c, 0.05],
        [0.05, 4.15, 0.5, 4.45, 0.35, 0xc6ae86, 0.08], [0.5, 4.45, 1.05, 4.15, 0.35, 0xc6ae86, 0.08],
        [1.05, 4.15, 1.2, 3.8, 0.35, 0xc6ae86, 0.08], [3.3, 3.8, 3.5, 4.13, 0.35, 0xc6ae86, 0.08],
        [4.05, 4.13, 4.4, 4.4, 0.35, 0xc6ae86, 0.08]] }, 1, 1)],
    [-6828.91,
      box({ wall: 0xe4e4e2, trim: 0x85858f, door: 0xe4e4e2, garage: false, blank: 1, bare: true,
        slabs: [[0.9, 1.75, 3.25, 2.3, 0.05, 0x7a6c52]], discs: [[1.3, 0.45, 0.13, 0.24, 0.06, 0xe4e4e2, 0x85858f]] }, 1, 1)],
    [-6826.57,
      box({ wall: 0xe4e4e2, trim: 0x85858f, door: 0xe4e4e2, garage: false, blank: 1, bare: true, fascia: 0xdcdcda, tile: 0x9a5548,
        storey: 3.65, mansards: [[-0.1, 3.6, 0.4, 0.75, 0.6, 0.4, 1]],
        slabs: [[0.45, 2.05, 0.9, 0.15, 0.1, 0xd2d2d2], [0.5, 2, 2.5, 1.6, 0.05, 0x85858f], [0.6, 0.95, 2.38, 1.38, 0.07, 0xaab4bd],
        [1.08, 1.5, 2.38, 1.38, 0.07, 0xaab4bd], [1.63, 1.9, 2.38, 1.38, 0.07, 0xaab4bd],
        [1.55, 2.9, 5.95, 1.6, 0.28, 0x6a2a2c], [1.55, 2.9, 5.95, 1.4, 0.56, 0x6a2a2c], [1.55, 2.9, 5.95, 1.2, 0.84, 0x6a2a2c],
        [1.55, 2.9, 5.95, 1, 1.12, 0x6a2a2c], [1.55, 2.9, 5.95, 0.8, 1.4, 0x6a2a2c], [1.55, 2.9, 5.95, 0.6, 1.68, 0x6a2a2c],
        [1.55, 2.9, 5.95, 0.4, 1.96, 0x6a2a2c], [1.55, 2.9, 5.95, 0.2, 2.24, 0x6a2a2c], [2.9, 3.2, 5.95, 1.65, 1.9, 0xe4e4e2],
        [2.9, 3.2, 5.95, 1.95, 1.3, 0xe4e4e2], [2.9, 3.2, 5.95, 1.1, 2.2, 0xe4e4e2]], plants: [3.3] }, 1, 1)],
    [-6827.89, box({ wall: 0xe4e4e2, trim: 0x85858f, door: 0xe4e4e2, garage: false, blank: 1, bare: true }, 1, 1)],
    [-6810.76, side(0xe4e4e2)],
    [-6826.96, side(0xe4e4e2)],
  ],
  // 2946: tan pink, a gable over an ogee window, a tiled porch with a round balcony, and a second storey behind with a flared chimney.
  '0042714': [
    [-6828.74,
      box({ wall: 0xb59a86, trim: 0xe6e2da, door: 0xb59a86, garage: false, blank: 1, bare: true, drop: 2.2, fascia: 0x7a4238,
        tile: 0x9a5548, end: 0xb59a86, rake: 0x94473d, storey: 2.8, saddle: [-0.05, 4.8, 15, 1.45, 0.05, false, -0.27],
        mansards: [[4.5, 6.6, 0.45, 0.7, 0.6, 0.35, 1.6]],
      rounds: [[2.32, 2.7, 1.8, 2.22, 0.55, 0xe6e2da], [2.32, 2.58, 1.56, 1.98, 0.48, 0xc4cccf]],
      slabs: [[0.1, 4.7, 0.12, 0.15, 0.05, 0xb59a86], [3.6, 3.8, 0.1, 2.3, -2, 0xb59a86, 13], [2.02, 2.62, 0.6, 0.22, 0.06, 0xe6e2da],
        [2.2, 2.44, 0.4, 0.17, 0.06, 0xe6e2da], [2.12, 2.52, 0.7, 0.24, 0.08, 0xc4cccf], [1.3, 3.35, 2.82, 0.14, 0.12, 0xcdb8a6],
        [0, 0.65, 5.3, 4.52, 0.12, 0xb59a86],
        [4.6, 6.3, 0.55, 0.1, 0.3, 0xd8cbbb], [4.72, 5.95, 0.85, 0.15, 0.06, 0xe6e2da], [4.78, 5.85, 2.35, 1.47, 0.05, 0x3a2622],
        [5.15, 5.7, 2.35, 1.35, 0.07, 0x6a3a30], [4.9, 5.05, 2.3, 0.9, 0.07, 0xc9c3b8], [4.55, 6.1, 3.22, 0.92, 0.6, 0xc0a793],
        [4.75, 5.9, 3.22, 0.92, 0.75, 0xc0a793], [4.45, 6.2, 2.38, 0.12, 0.68, 0xd8cbbb], [4.8, 5.85, 3.4, 0.18, 0.5, 0xb59a86],
        [6.1, 6.45, 5.3, 3.1, 0.02, 0xb59a86, 0.25], [6.45, 6.69, 5.4, 3.03, 0.02, 0xb59a86, 0.25],
        [6.69, 6.94, 5.4, 2.86, 0.02, 0xb59a86, 0.25], [6.94, 7.18, 5.4, 2.69, 0.02, 0xb59a86, 0.25],
        [7.18, 7.43, 5.4, 2.52, 0.02, 0xb59a86, 0.25], [7.43, 7.67, 5.4, 2.36, 0.02, 0xb59a86, 0.25],
        [7.67, 7.91, 5.4, 2.19, 0.02, 0xb59a86, 0.25], [7.91, 8.16, 5.4, 2.02, 0.02, 0xb59a86, 0.25],
        [8.16, 8.4, 5.4, 1.85, 0.02, 0xb59a86, 0.25], [8.35, 8.7, 5.5, 1.5, 0.3, 0xc9b09c, 0.4]],
        struts: [[6.45, 2.14, 7.2, 2.65, 0.05, 0xd3bda9, 0.09], [7.2, 2.65, 8.4, 3.5, 0.05, 0xd3bda9, 0.09]], hedges: [[2, 3.2, 0.9, 1.6]],
        plants: [0, 0.4, 2.3, 2.9, 4, 4.6, 6, 6.6, 7.2] }, 1, 1)],
    [-6827.63,
      box({ wall: 0xb59a86, trim: 0xe6e2da, door: 0xb59a86, garage: false, blank: 1, bare: true, fascia: 0x7a4238, tile: 0x9a5548,
        end: 0xb59a86, rake: 0x94473d, storey: 5, saddle: [-3.25, 0.15, 5, 1.15, -0.22, false, -0.27],
        mansards: [[0.1, 2.9, 0, 0.6, 0.6, 0.35, 1.2, -1]],
      rounds: [[1.6, 4.35, 1.36, 1.6, 0.35, 0xd8c4b4], [1.6, 4.25, 1.14, 1.4, 0.3, 0xdfe2e3]],
      slabs: [[-3.2, 0, 2.4, 2.62, 0.02, 0xb59a86, 0.25], [-1.68, -1.08, 1.02, 0.94, 0.05, 0xf0f0ec],
        [-1.59, -1.17, 0.93, 0.76, 0.07, 0x5d6872], [-1.59, -1.17, 0.58, 0.05, 0.09, 0xf0f0ec, 0.03],
        [-1.75, -1.02, 1.12, 0.12, 0.1, 0xe6e2da], [0, 4, 1.35, 0.09, 0.05, 0xc9b09c], [0.42, 1.68, 1.3, 0.75, 0.05, 0xf0f0ec],
        [0.51, 1.59, 1.21, 0.57, 0.07, 0x7f97a0],
        [2.78, 3.8, 7.6, 7.8, 0.2, 0xbfa792, 0.7], [2.72, 3.86, -0.2, 0.2, 0.28, 0xc9b09c, 0.9],
        [2.62, 3.96, -0.4, 0.2, 0.38, 0xd3bda9, 1.1], [3.15, 3.5, -0.6, 0.5, 0.1, 0x4a5058, 0.35], [2.75, 3.7, 7.7, 1.3, 0.28, 0x6a2a2c],
        [2.75, 3.7, 7.7, 1.11, 0.56, 0x6a2a2c], [2.75, 3.7, 7.7, 0.93, 0.84, 0x6a2a2c], [2.75, 3.7, 7.7, 0.74, 1.12, 0x6a2a2c],
        [2.75, 3.7, 7.7, 0.56, 1.4, 0x6a2a2c], [2.75, 3.7, 7.7, 0.37, 1.68, 0x6a2a2c], [2.75, 3.7, 7.7, 0.19, 1.96, 0x6a2a2c],
        [3.7, 4, 7.7, 1.6, 2, 0xc9b09c]] }, 1, 1)],
    [-6813.79, low(0xb59a86, 17, 2.2)],
    [-6829.56, low(0xb59a86, 3, 2.2)],
    [-6814.25, low(0xb59a86, 3, 2.2)],
    [-6813.08, low(0xb59a86, 3, 2.2)],
    [-6812.82, low(0xb59a86, 3, 2.2)],
    [-6828.02, side(0xb59a86)],
  ],
  // 2952: tan with maroon timbers and wooden shingles, a bay of two windows under a steep gable, and a timbered porch beside it.
  '0031600': [
    [-6830.01,
      box({ wall: 0xb7a591, trim: 0x3a1e20, door: 0xb7a591, garage: false, blank: 1, bare: true, drop: 3.3, tile: 0x6c6055, storey: 3.3,
        mansards: [[-0.1, 3.5, 0.05, 0.4, 0.7, 0.3, 0.9]],
      slabs: [[0.9, 3.35, 3.3, 3.15, 0.12, 0x3a1e20], [1.15, 3.1, 2.15, 1.1, 0.13, 0xe9e9e6], [1.24, 3.01, 2.06, 0.92, 0.15, 0x8fa6ac],
        [1.15, 3.1, 0.92, 0.52, 0.13, 0xe9e9e6], [1.24, 3.01, 0.83, 0.34, 0.15, 0x7f97a0], [1.15, 3.1, 2.98, 0.63, 0.14, 0xb7a591],
        [0.85, 3.35, 3.45, 0.17, 0.2, 0x8a6a4a], [1.9, 2.95, 5.6, 1.5, 0.04, 0x2c2724], [1.95, 2.9, 4.3, 0.03, 0.06, 0x6a655c],
        [1.95, 2.9, 4.5, 0.03, 0.06, 0x6a655c], [1.95, 2.9, 4.7, 0.03, 0.06, 0x6a655c], [1.95, 2.9, 4.9, 0.03, 0.06, 0x6a655c],
        [1.95, 2.9, 5.1, 0.03, 0.06, 0x6a655c], [1.95, 2.9, 5.3, 0.03, 0.06, 0x6a655c], [1.95, 2.9, 5.5, 0.03, 0.06, 0x6a655c]],
        plants: [0.6, 1.4, 3.1] }, 1, 1)],
    [-6831.25,
      box({ wall: 0xb7a591, trim: 0x3a1e20, door: 0xb7a591, garage: false, blank: 1, bare: true, drop: 3.3, tile: 0x6c6055, storey: 3.3,
        mansards: [[-0.2, 1.9, 0.05, 0.4, 0.7, 0.3, 0.9]],
        slabs: [[0, 1.6, 3.3, 3.15, 0.12, 0x3a1e20], [0.32, 1.25, 2.15, 1.1, 0.13, 0xe9e9e6], [0.41, 1.16, 2.06, 0.92, 0.15, 0x8fa6ac],
        [0.41, 1.16, 1.78, 0.05, 0.17, 0xe9e9e6, 0.03], [0.41, 1.16, 1.47, 0.05, 0.17, 0xe9e9e6, 0.03],
        [0.32, 1.25, 0.92, 0.52, 0.13, 0xe9e9e6], [0.41, 1.16, 0.83, 0.34, 0.15, 0x7f97a0], [0.32, 1.25, 2.98, 0.63, 0.14, 0xb7a591],
        [-0.05, 1.65, 3.45, 0.17, 0.2, 0x8a6a4a]], plants: [0.5, 1.3] }, 1, 1)],
    [-6830.58,
      box({ wall: 0xb7a591, trim: 0x3a1e20, door: 0xb7a591, garage: false, blank: 1, bare: true, drop: 3.3, tile: 0x6c6055, end: 0xb7a591,
        storey: 3.3, saddle: [0.1, 9.5, 5.1, 2.6, 0, true] }, 1, 1)],
    [-6829.09,
      box({ wall: 0xb7a591, trim: 0x3a1e20, door: 0xb7a591, garage: false, blank: 1, bare: true, drop: 3.3, fascia: 0x3a1e20,
        tile: 0x6c6055, end: 0xb7a591, rake: 0x3a1e20, storey: 2.4, mansards: [[-0.1, 6, 0, 2.1, 2.2, 0.35, 4.4, 1]],
        saddle: [2.5, 5.9, 6, 1.3, -4.1, false, -4.35],
      battens: [[3.64, 4.4, 0.26, 0xe9e9e6, 2.06, 1.32, 0.35]],
      slabs: [[-4.78, 5.82, 0, 3.3, -4.4, 0xb7a591, 0.16], [-4.7, 2.5, -3.05, 0.25, -4.3, 0x4a3a34, 0.3],
        [2.55, 5.85, -3, 1.12, -4.35, 0xb7a591, 0.3], [3.3, 5.2, -2.9, 1.25, -4.1, 0x3a1e20, 0.4],
        [3.5, 4.25, -3.1, 0.65, -4.08, 0x8fa6ac, 0.1], [4.4, 5, -3.1, 0.65, -4.08, 0x8fa6ac, 0.1],
        [3.5, 5, -3.85, 0.17, -4.08, 0xd8cbbb, 0.1],
        [-1.1, -0.3, 0, 3.4, -2.2, 0xb7a591, 0.8], [-1.2, -0.2, -3.4, 0.18, -2.1, 0xc9b9a6, 1],
        [-1.3, -0.1, -3.58, 0.14, -2, 0xd3c5b3, 1.2], [-0.85, -0.55, -3.72, 0.58, -2.4, 0x5a4a44, 0.3],
        [0, 0.18, 5.5, 5, 1.35, 0x3a1e20, 0.2], [1.78, 1.95, 2.5, 2, 1.35, 0x3a1e20, 0.2], [-0.05, 2, 0.6, 0.15, 1.45, 0x3a1e20, 0.2],
        [0, 1.95, 5.7, 3.2, 1.3, 0xb7a591, 0.2], [0.5, 1.5, 2.5, 1.9, 0.05, 0x54302a],
        [2.75, 5.3, 2.45, 2.25, 0.3, 0x3a1e20], [2.95, 3.3, 2.25, 1.6, 0.32, 0xb7a591], [4.7, 5.1, 2.25, 1.6, 0.32, 0xb7a591],
        [2.95, 3.3, 0.52, 0.2, 0.32, 0xb7a591], [3.45, 4.6, 0.52, 0.2, 0.32, 0xb7a591], [4.7, 5.1, 0.52, 0.2, 0.32, 0xb7a591],
        [3.42, 4.62, 2.15, 1.5, 0.32, 0xe9e9e6], [3.51, 4.53, 2.06, 1.32, 0.34, 0x8fa6ac], [3.51, 4.53, 1.64, 0.05, 0.35, 0xe9e9e6, 0.03],
        [3.51, 4.53, 1.2, 0.05, 0.35, 0xe9e9e6, 0.03],
        [2.7, 3.8, 6, 1.4, 0.28, 0x6f6f6c], [2.7, 3.8, 6, 1.22, 0.56, 0x6f6f6c], [2.7, 3.8, 6, 1.05, 0.84, 0x6f6f6c],
        [2.7, 3.8, 6, 0.88, 1.12, 0x6f6f6c], [2.7, 3.8, 6, 0.7, 1.4, 0x6f6f6c], [2.7, 3.8, 6, 0.52, 1.68, 0x6f6f6c],
        [2.7, 3.8, 6, 0.35, 1.96, 0x6f6f6c], [2.7, 3.8, 6, 0.18, 2.24, 0x6f6f6c], [3.8, 4.15, 6, 1.85, 2.1, 0xcdc6ba],
        [3.9, 4.1, 6, 2, 0.9, 0xb7a591], [2.4, 2.7, 6, 1.3, 2.2, 0xcdc6ba]],
      discs: [[2.45, -0.5, 0.18, 0.24, 0.1, 0x3a2a28]],
      struts: [[1, 0.5, 1, -0.95, 1.47, 0x3a1e20, 0.12], [1, 0.25, 0.45, -0.25, 1.47, 0x3a1e20, 0.1],
        [1, 0.25, 1.55, -0.25, 1.47, 0x3a1e20, 0.1], [-0.05, 0.5, 0.95, -1.05, 1.47, 0x3a1e20, 0.14],
        [0.95, -1.05, 2, 0.5, 1.47, 0x3a1e20, 0.14], [1.85, 1.4, 1.35, 0.55, 1.4, 0x3a1e20, 0.1], [2.6, 3.05, 4, 4, 0.9, 0x4a4644, 0.05]],
        hedges: [[0.15, 2, 2, 3.5], [2, 2.45, 2, 2.2]] }, 1, 1)],
    [-6829.69,
      box({ wall: 0xb7a591, trim: 0x3a1e20, door: 0xb7a591, garage: false, blank: 1, bare: true, tile: 0x6c6055, end: 0xb7a591,
        storey: 5.7, cut: [-4.4, 3.3], saddle: [-1.4, 0.5, 2, 1.55, 3.8, true, -3.85],
        slabs: [[0.2, 2, 5.75, 2.25, 0.05, 0x3a1e20], [0.4, 1.1, 5.55, 1.35, 0.07, 0x4a4a4a], [1.3, 1.85, 5.55, 1.65, 0.07, 0xb7a591],
        [5.6, 6.3, 2.3, 1.2, 0.05, 0xe9e9e6], [5.69, 6.21, 2.21, 1.02, 0.07, 0x8fa6ac]] }, 1, 1)],
    [-6813.33,
      box({ wall: 0xb7a591, trim: 0x3a1e20, door: 0xb7a591, garage: false, blank: 1, bare: true, cut: [5.8, 3.3],
        slabs: [[12.4, 13.55, 5.8, 1.6, 0.05, 0x4a3a34], [12.52, 13.43, 5.68, 1.36, 0.06, 0xe9e9e6],
        [12.61, 13.34, 5.59, 1.18, 0.08, 0x5d6872]] }, 1, 1)],
    [-6830.58, low(0xb7a591, 3, 3.3)],
    [-6829.69, low(0xb7a591, -4.4, 3.3)],
  ],
  // 2960: tan with red tiles, a gable over a stepped window with a white balcony, a clipped porch opening, and an upper storey in two blocks behind.
  '0033488': [
    [-6831.25,
      box({ wall: 0xb89c7e, trim: 0xe8e8e6, door: 0xb89c7e, garage: false, blank: 1, bare: true, drop: 2.8, fascia: 0x7a4238,
        tile: 0x9a5548, end: 0xb89c7e, rake: 0x8c463a, storey: 3.05, saddle: [-0.05, 4.95, 16, 1.6, 0, false, -0.27],
        mansards: [[4.85, 6.8, 1.05, 0.95, 0.6, 0.4, 1.8]],
      battens: [[0.81, 4.03, 0.18, 0xe8e8e6, 2.95, 0.85, 0.55]],
      slabs: [[0.1, 4.8, 0.08, 0.15, 0.05, 0xb89c7e], [3.9, 4.1, 0.25, 3.5, -5, 0xb89c7e, 12.3],
        [3.9, 6.85, 1.05, 4.3, -4.9, 0xb89c7e, 0.3], [6.85, 10.15, 1.05, 3.85, -5, 0xb89c7e, 0.3],
        [3.8, 6.95, -3.17, 0.2, -4.75, 0x80483e, 0.5], [6.85, 10.25, -2.73, 0.2, -4.85, 0x80483e, 0.5],
        [5.2, 5.95, -1.35, 1.6, -4.88, 0x6a3c34, 0.1], [5.32, 5.83, -1.47, 1.38, -4.86, 0xb5bfc6, 0.1],
        [7.4, 9, -1.25, 0.85, -4.98, 0x6a3c34, 0.1], [7.52, 8.88, -1.37, 0.63, -4.96, 0xd3d8da, 0.1],
        [1.05, 3.8, 3, 1.8, 0.05, 0x7a4a40], [1.3, 3.55, 1.2, 0.35, 0.05, 0x7a4a40], [1.8, 3, 0.85, 0.28, 0.05, 0x7a4a40],
        [1.15, 3.7, 2.95, 1.72, 0.07, 0xc4ccd2], [1.4, 3.45, 1.23, 0.28, 0.07, 0xc4ccd2], [1.95, 2.85, 2.95, 2.25, 0.08, 0x47566a],
        [0.7, 4.15, 3.07, 0.12, 0.55, 0xe8e8e6], [0.72, 4.12, 3.03, 0.08, 0.55, 0xe8e8e6, 0.55],
        [0.72, 4.12, 2.15, 0.05, 0.55, 0xe8e8e6, 0.05], [0.72, 0.76, 2.15, 0.05, 0.55, 0xe8e8e6, 0.55],
        [4.08, 4.12, 2.15, 0.05, 0.55, 0xe8e8e6, 0.55], [0.72, 0.8, 2.95, 1.2, 0.55, 0xe8e8e6, 0.08],
        [4.05, 4.13, 2.95, 1.2, 0.55, 0xe8e8e6, 0.08], [0.71, 0.81, 1.75, 0.22, 0.56, 0x8c463a, 0.1],
        [4.04, 4.14, 1.75, 0.22, 0.56, 0x8c463a, 0.1],
        [5.1, 6.2, 2.75, 1.15, 0.05, 0x3c2a22], [5.28, 6.05, 1.6, 0.2, 0.05, 0x3c2a22], [6, 6.2, 2.75, 1.15, 0.06, 0x8a6a50],
        [4.95, 6.7, 1.15, 0.12, 0.25, 0xcbb294], [2.5, 2.95, 5.25, 1.35, 0.04, 0x6a655c]], hedges: [[-0.2, 1.9, 1, 3.2], [3, 6.1, 1, 3.3]],
        plants: [0.3, 1.5, 3.4, 4.4, 5.6] }, 1, 1)],
    [-6830.37,
      box({ wall: 0xb89c7e, trim: 0xe8e8e6, door: 0xb89c7e, garage: false, blank: 1, bare: true, drop: 3.85, fascia: 0x6a3a32,
        tile: 0x80483e, storey: 2, mansards: [[-0.1, 3.95, 0.02, 1.15, 0.6, 0.4, 3.2]],
        slabs: [[1.02, 2.42, 1.82, 1.72, 0.05, 0x6a3c34], [1.14, 2.3, 1.7, 1.5, 0.07, 0x5d6c7a], [1.14, 1.3, 1.7, 1.5, 0.08, 0xd3d8da],
        [2.02, 2.3, 1.7, 1.5, 0.08, 0xd3d8da], [3.1, 3.5, -1.1, 0.5, -0.8, 0x6a7078, 0.3],
        [2.7, 2.95, 4.9, 2.7, 1, 0xb89c7e], [2.95, 3.75, 5.1, 1.4, 0.28, 0x7a5a4a], [2.95, 3.75, 5.1, 1.2, 0.56, 0x7a5a4a],
        [2.95, 3.75, 5.1, 1, 0.84, 0x7a5a4a], [2.95, 3.75, 5.1, 0.8, 1.12, 0x7a5a4a], [2.95, 3.75, 5.1, 0.6, 1.4, 0x7a5a4a],
        [2.95, 3.75, 5.1, 0.4, 1.68, 0x7a5a4a], [2.95, 3.75, 5.1, 0.2, 1.96, 0x7a5a4a], [3.7, 3.88, 5.1, 2.45, 0.6, 0xc9ad90, 0.3],
        [3.88, 4.05, 5.1, 2.1, 0.6, 0xc9ad90, 0.3], [3.75, 4.05, 5.1, 1.6, 1.3, 0xc9ad90], [3.75, 4.05, 5.1, 1, 2, 0xc9ad90]],
        hedges: [[0.6, 2.7, 1.5, 3.1]] }, 1, 1)],
    [-6814.04, low(0xb89c7e, 19, 2.8)],
    [-6832.13, low(0xb89c7e, 3, 2.8)],
    [-6830.86, low(0xb89c7e, -3.2, 3.8)],
    [-6814.8, low(0xb89c7e, 4, 2.8)],
    [-6813.39, low(0xb89c7e, 4, 2.8)],
  ],
  // 2966: dark blue with pale copings, a steep gable, a slanting entry under a shield, and a slate roof before a coped end wall.
  '0033602': [
    [-6832.47,
      box({ wall: 0x3a4f74, trim: 0xdcdfe0, door: 0x3a4f74, garage: false, blank: 1, bare: true, tile: 0x4c525c, end: 0x3a4f74,
        rake: 0xdcdfe0, storey: 3.9, saddle: [0.45, 4.75, 9, 1.95, -0.1, false, -0.27],
      slabs: [[-0.02, 4.9, 0.4, 0.55, 0.02, 0x3a4f74, 0.3], [-0.1, 0.55, -0.1, 0.22, 0.15, 0xdcdfe0, 0.5],
        [4.6, 5.05, 0, 0.2, 0.15, 0xdcdfe0, 0.5], [1.25, 3.8, 0.75, 0.15, 0.12, 0x2a3a58], [1.35, 3.72, 3.75, 3, 0.05, 0xdcdfe0],
        [1.48, 2.42, 1.48, 0.6, 0.06, 0xdcdfe0], [1.57, 2.33, 1.39, 0.42, 0.08, 0x40608e], [2.66, 3.6, 1.48, 0.6, 0.06, 0xdcdfe0],
        [2.75, 3.51, 1.39, 0.42, 0.08, 0x40608e], [1.48, 2.42, 3.62, 1.94, 0.06, 0xdcdfe0], [1.57, 2.33, 3.53, 1.76, 0.08, 0x8a8ea4],
        [2.66, 3.6, 3.62, 1.94, 0.06, 0xdcdfe0], [2.75, 3.51, 3.53, 1.76, 0.08, 0x8a8ea4],
        [1.45, 2.22, 6.15, 1.67, 0.05, 0xdcdfe0], [1.54, 2.13, 6.06, 1.49, 0.07, 0x6a8088], [1.54, 2.13, 5.34, 0.05, 0.09, 0xdcdfe0, 0.03],
        [2.83, 3.6, 6.15, 1.67, 0.05, 0xdcdfe0], [2.92, 3.51, 6.06, 1.49, 0.07, 0x6a8088], [2.92, 3.51, 5.34, 0.05, 0.09, 0xdcdfe0, 0.03]],
      struts: [[0.5, -0.2, 2.6, -2.05, 0.34, 0xdcdfe0, 0.3], [2.6, -2.05, 4.65, -0.15, 0.34, 0xdcdfe0, 0.3]],
      hedges: [[4.7, 6.1, 1.5, 3.6]], plants: [0.3, 1.1] }, 1, 1)],
    [-6833.07,
      box({ wall: 0x3a4f74, trim: 0xdcdfe0, door: 0x3a4f74, garage: false, blank: 1, bare: true,
        slabs: [[-0.05, 2.85, 0.05, 0.25, 0.15, 0xdcdfe0, 0.5], [1.05, 2, 3.6, 1.65, 0.04, 0x10161f],
        [1.2, 1.85, 1.95, 0.2, 0.04, 0x10161f], [1.35, 1.72, 1.25, 0.8, 0.12, 0xdcdfe0], [1.44, 1.63, 1.15, 0.6, 0.14, 0xb5bcc8]] }, 1, 1)],
    [-6831.51,
      box({ wall: 0x3a4f74, trim: 0xdcdfe0, door: 0x3a4f74, garage: false, blank: 1, bare: true, drop: 1.05, fascia: 0x2e3f5e,
        tile: 0x5a606c, storey: 2.85, mansards: [[-0.3, 3.15, 0, 1.4, 1.9, 0.2, 2.6, 1]],
      slabs: [[-6.96, 3.74, 0.05, 1.1, -2.2, 0x3a4f74, 0.16], [3.15, 3.78, 0.35, 0.9, 0, 0x3a4f74, 0.35],
        [3.15, 3.78, 0.35, 1.05, -0.35, 0x3a4f74, 0.34], [3.15, 3.78, 0.35, 1.35, -0.69, 0x3a4f74, 0.34],
        [3.15, 3.78, 0.35, 1.65, -1.02, 0x3a4f74, 0.34], [3.15, 3.78, 0.35, 1.95, -1.36, 0x3a4f74, 0.34],
        [3.15, 3.78, 0.35, 2.01, -1.7, 0x3a4f74, 0.32], [3.15, 3.78, 0.35, 1.84, -2.02, 0x3a4f74, 0.33],
        [3.15, 3.78, 0.35, 1.66, -2.35, 0x3a4f74, 0.32], [3.15, 3.78, 0.35, 1.49, -2.67, 0x3a4f74, 0.33],
        [3.1, 3.82, -0.5, 0.15, 0, 0xdcdfe0, 0.3], [0.52, 2.95, 2.3, 1.57, 0.05, 0xdcdfe0], [0.64, 1.14, 2.17, 1.32, 0.06, 0xdcdfe0],
        [0.73, 1.05, 2.08, 1.14, 0.08, 0x8a8ea4], [1.3, 2.1, 2.17, 1.32, 0.06, 0xdcdfe0], [1.39, 2.01, 2.08, 1.14, 0.08, 0x8a8ea4],
        [2.26, 2.84, 2.17, 1.32, 0.06, 0xdcdfe0], [2.35, 2.75, 2.08, 1.14, 0.08, 0x8a8ea4],
        [-0.7, 0.2, 6.05, 2.95, 1.2, 0x6a7078, 1.2], [0.2, 0.45, 6.05, 2.76, 1.2, 0x6a7078, 1.1],
        [0.45, 0.7, 6.05, 2.57, 1.2, 0x6a7078, 1.1], [0.7, 0.95, 6.05, 2.38, 1.2, 0x6a7078, 1.1],
        [0.95, 1.2, 6.05, 2.19, 1.2, 0x6a7078, 1.1], [1.2, 1.45, 6.05, 2, 1.2, 0x6a7078, 1.1], [1.45, 1.7, 6.05, 1.81, 1.2, 0x6a7078, 1.1],
        [1.7, 1.95, 6.05, 1.62, 1.2, 0x6a7078, 1.1], [1.95, 2.2, 6.05, 1.44, 1.2, 0x6a7078, 1.1],
        [2.2, 2.45, 6.05, 1.25, 1.2, 0x6a7078, 1.1], [2.45, 2.7, 6.05, 1.06, 1.2, 0x6a7078, 1.1],
        [2.7, 2.95, 6.05, 0.87, 1.2, 0x6a7078, 1.1], [2.95, 3.2, 6.05, 0.68, 1.2, 0x6a7078, 1.1],
        [3.2, 3.45, 6.05, 0.49, 1.2, 0x6a7078, 1.1], [-0.7, 0.2, 6.05, 3.75, 1.3, 0x3a4f74, 0.18],
        [0.2, 0.51, 6.05, 3.62, 1.3, 0x3a4f74, 0.18], [0.51, 0.82, 6.05, 3.39, 1.3, 0x3a4f74, 0.18],
        [0.82, 1.13, 6.05, 3.17, 1.3, 0x3a4f74, 0.18], [1.13, 1.44, 6.05, 2.95, 1.3, 0x3a4f74, 0.18],
        [1.44, 1.75, 6.05, 2.73, 1.3, 0x3a4f74, 0.18], [1.75, 2.05, 6.05, 2.5, 1.3, 0x3a4f74, 0.18],
        [2.05, 2.36, 6.05, 2.28, 1.3, 0x3a4f74, 0.18], [2.36, 2.67, 6.05, 2.06, 1.3, 0x3a4f74, 0.18],
        [2.67, 2.98, 6.05, 1.83, 1.3, 0x3a4f74, 0.18], [2.98, 3.29, 6.05, 1.61, 1.3, 0x3a4f74, 0.18],
        [3.29, 3.6, 6.05, 1.39, 1.3, 0x3a4f74, 0.18]],
      struts: [[-0.7, 2.2, 0.2, 2.2, 1.32, 0xdcdfe0, 0.14], [0.2, 2.2, 3.6, 4.65, 1.32, 0xdcdfe0, 0.14],
        [3.22, -0.62, 3.22, -1.82, -0.3, 0xdcdfe0, 0.26, -1.7], [3.22, -1.82, 3.22, -1.12, -1.7, 0xdcdfe0, 0.26, -3],
        [3.46, -0.62, 3.46, -1.82, -0.3, 0xdcdfe0, 0.26, -1.7], [3.46, -1.82, 3.46, -1.12, -1.7, 0xdcdfe0, 0.26, -3],
        [3.7, -0.62, 3.7, -1.82, -0.3, 0xdcdfe0, 0.26, -1.7], [3.7, -1.82, 3.7, -1.12, -1.7, 0xdcdfe0, 0.26, -3]],
        hedges: [[1.3, 2.9, 1.9, 3.7]] }, 1, 1)],
    [-6831.94,
      box({ wall: 0x3a4f74, trim: 0xdcdfe0, door: 0x3a4f74, garage: false, blank: 1, bare: true, cut: [-2.2, 1.05],
        slabs: [[0.95, 2.1, 3.05, 1.55, 0.05, 0xdcdfe0], [1.1, 1.6, 2.93, 1.23, 0.07, 0x4a4f58],
        [1.64, 1.95, 2.93, 1.23, 0.07, 0xb5bcc8]] }, 1, 1)],
    [-6815.88, side(0x3a4f74)],
  ],
  // 2970: ochre, one long slope of the gable running down over the side passage, and a square tower with slots and a round balcony.
  '0019282': [
    [-6833.73,
      box({ wall: 0xb99562, trim: 0xe9e9e6, door: 0xb99562, garage: false, blank: 1, bare: true, fascia: 0x7a4238, tile: 0x9a5548,
        end: 0xb99562, rake: 0x94473d, storey: 3.1, cut: [-3.7, 2], saddle: [3.7, 7.6, 9, 1.3, -0.02, false, -0.27],
        slopes: [[0.05, 1.95, 3.7, -0.02, 6.3]],
        mansards: [[0.25, 2.35, 1.3, 0.06, 0.1, -6.25, 19.4], [2.2, 5.5, -0.9, 0.7, 0.6, -2.9, 6], [6.5, 9.4, -1.6, 0.8, 1.3, 0.95, 2.6]],
      battens: [[4.6, 5.2, 0.12, 0xaea69e, 2.65, 1.65, 0.09], [5.9, 6.7, 0.12, 0xaea69e, 2.65, 1.65, 0.09],
        [4.85, 5.25, 0.11, 0xe9e9e6, 4.55, 0.95, 0.1], [6.06, 6.5, 0.11, 0xe9e9e6, 4.55, 0.95, 0.1]],
      slabs: [[2.3, 5.4, 1, 1.9, -3.2, 0xb99562, 3], [2.25, 2.4, 1.6, 1.6, -3.2, 0xb99562, 17], [0.45, 3.75, 2.14, 0.21, 0.05, 0xb99562],
        [3.72, 7.3, 0.1, 0.16, 0.05, 0xb99562], [0.75, 2, 5.75, 2.25, 0.03, 0x2c1612], [4.38, 6.88, 2.85, 1.9, 0.05, 0xe9e9e6],
        [4.7, 6.55, 0.95, 0.35, 0.05, 0xe9e9e6], [5.1, 6.2, 0.6, 0.28, 0.05, 0xe9e9e6], [4.52, 6.74, 2.7, 1.7, 0.07, 0xc9c2ba],
        [4.85, 6.4, 1, 0.28, 0.07, 0xc9c2ba], [5.25, 5.85, 2.1, 1.6, 0.08, 0x5a6672],
        [4.72, 5.38, 4.65, 1.15, 0.05, 0xe9e9e6], [4.82, 5.28, 4.55, 0.95, 0.07, 0x2c3440], [5.93, 6.62, 4.65, 1.15, 0.05, 0xe9e9e6],
        [6.03, 6.52, 4.55, 0.95, 0.07, 0x2c3440], [3.3, 3.55, 3.95, 0.2, 0.14, 0x3a3a3c],
        [6.7, 9.2, 0.7, 2.3, -0.1, 0xb99562, 2.5], [7.38, 9.2, 5.8, 7.4, 0.74, 0xb99562, 1.5], [7.4, 7.7, -0.6, 0.9, 0.75, 0x957648],
        [8.35, 8.65, -0.6, 0.9, 0.75, 0x957648], [7.5, 7.62, 2.1, 2.1, 0.8, 0x4a342a], [7.78, 8.48, 2.1, 0.95, 0.76, 0xe9e9e6],
        [7.9, 8.36, 1.15, 0.25, 0.76, 0xe9e9e6], [7.88, 8.38, 2.1, 0.92, 0.78, 0x93a8b4], [7.98, 8.28, 1.18, 0.18, 0.78, 0x93a8b4],
        [7.5, 9.05, 3.2, 1.05, 1.4, 0xbf9c69], [7.72, 8.82, 3.2, 1.05, 1.58, 0xbf9c69], [7.45, 9.1, 2.28, 0.16, 1.48, 0xcba674],
        [7.45, 9.1, 3.22, 0.12, 1.48, 0xcba674], [7.7, 8.8, 3.55, 0.35, 1.3, 0xb99562], [8, 8.5, 3.9, 0.35, 1.05, 0xb99562],
        [9.2, 9.39, 5.8, 5.19, 0, 0xb99562, 0.4], [9.39, 9.57, 5.8, 4.67, 0, 0xb99562, 0.4], [9.57, 9.76, 5.8, 4.16, 0, 0xb99562, 0.4],
        [9.76, 9.95, 5.8, 3.65, 0, 0xb99562, 0.4], [9.4, 9.62, 2.5, 2.5, -0.35, 0xb99562, 4.3],
        [9.6, 10.9, 2.8, 2.8, -4.5, 0xb99562, 0.25], [9.9, 10.5, 2.3, 1.2, -4.44, 0xcaa870, 0.1],
        [10, 10.4, 2.25, 1.05, -4.42, 0x3a2a22, 0.1], [8.5, 9.55, 0, 2, -3.4, 0xc9a875, 1], [8.65, 8.9, -2, 0.4, -3.7, 0x6a7078, 0.3],
        [9.1, 9.35, -2, 0.4, -3.7, 0x6a7078, 0.3]],
      struts: [[7.9, -2.2, 7.9, -2.9, -0.9, 0x3a3a3c, 0.05], [7.5, -2.75, 8.3, -2.75, -0.9, 0x3a3a3c, 0.04]],
      hedges: [[2, 3.9, 0.9, 0.85], [4.2, 5.7, 1.2, 1.35]], plants: [6.8, 7.4, 8, 9.8, 10.6] }, 1, 1)],
    [-6834.79, low(0xb99562, 6, 2.2)],
    [-6813.78, low(0xb99562, 4, 1.3)],
    [-6814.53, low(0xb99562, 15, 1.3)],
    [-6827.52, low(0xb99562, 3, 1.3)],
    [-6827.68, low(0xb99562, 7, 1.15)],
    [-6833.22, low(0xb99562, 3, 2.1)],
    [-6832.97, low(0xb99562, 2, 2.1)],
    [-6830.6, side(0xb99562)],
  ],
  // 2978: greige, a round-headed window under a low gable, a square turret over the entry arches, and a tiled wing behind tall shrubs.
  '0040823': [
    [-6832.71,
      box({ wall: 0xab9e92, trim: 0xe9e9e6, door: 0xab9e92, garage: false, blank: 1, bare: true, drop: 0.8, fascia: 0x7a4238,
        tile: 0x9a5548, storey: 2.65, mansards: [[-0.1, 3.85, 0, 0.85, 1.7, 0.4, 1.8, 1]],
        rounds: [[1.84, 2.05, 0.68, 1.4, 0.33, 0x8d949a], [2.76, 2.05, 0.68, 1.4, 0.33, 0x8d949a]],
        slabs: [[-0.01, 10.52, 0.05, 0.85, -1.7, 0xab9e92, 0.16], [1.35, 3.3, 2.2, 0.13, 0.1, 0xe9e9e6],
        [1.35, 3.3, 2.1, 1.6, 0.02, 0xe9e9e6]], hedges: [[0, 1.6, 0.9, 2], [1.7, 3.6, 1.4, 1.6]], plants: [0.5, 2.2, 3.2] }, 1, 1)],
    [-6834.69,
      box({ wall: 0xab9e92, trim: 0xe9e9e6, door: 0xab9e92, garage: false, blank: 1, bare: true, fascia: 0x7a4238, tile: 0x9a5548,
        storey: 3.45, mansards: [[-0.25, 1.75, -0.55, 0.5, 1, 0.3, 1.8]], rounds: [[0.75, 3.35, 0.9, 2, 0.45, 0x3a2c28]],
        slabs: [[0, 1.5, 0.05, 0.6, 0, 0xab9e92, 1.5], [0.2, 0.45, 0.6, 0.75, 0.03, 0x887c70], [0.62, 0.87, 0.6, 0.75, 0.03, 0x887c70],
        [1.05, 1.3, 0.6, 0.75, 0.03, 0x887c70], [0.1, 0.3, 3.35, 1.35, 0.1, 0xd8d2c8], [1.2, 1.4, 3.35, 1.35, 0.1, 0xd8d2c8],
        [0.05, 0.35, 2, 0.15, 0.14, 0xe2ddd4], [1.15, 1.45, 2, 0.15, 0.14, 0xe2ddd4], [0, 1.5, 6.25, 2.9, 0.5, 0xab9e92]],
        hedges: [[-1, 1.1, 1.6, 3.6]] }, 1, 1)],
    [-6835.59,
      box({ wall: 0xab9e92, trim: 0xe9e9e6, door: 0xab9e92, garage: false, blank: 1, bare: true, fascia: 0x7a4238, tile: 0x9a5548,
        end: 0xab9e92, rake: 0x94473d, storey: 3.45, saddle: [-0.05, 5.4, 9, 1.4, 0, false, -0.27],
        rounds: [[2.64, 2.8, 1.96, 2.1, 0.95, 0xe9e9e6], [2.64, 2.68, 1.72, 1.85, 0.84, 0x6f8490]],
      slabs: [[0.1, 5.3, 0.08, 0.15, 0.05, 0xab9e92], [1.55, 3.72, 2.93, 0.16, 0.14, 0xe9e9e6], [1.5, 3.8, 3.13, 0.2, 0.4, 0xab9e92],
        [1.55, 1.9, 3.4, 0.27, 0.35, 0x94887c], [1.65, 1.9, 3.65, 0.25, 0.2, 0x94887c], [3.25, 3.6, 3.4, 0.27, 0.35, 0x94887c],
        [3.3, 3.55, 3.65, 0.25, 0.2, 0x94887c], [3.72, 3.84, 2.85, 0.45, 0.2, 0xe9e9e6], [4.35, 5.42, 2.75, 2.02, 0.05, 0xe9e9e6],
        [4.5, 5.3, 2.63, 1.78, 0.07, 0x6a7480], [4.9, 5, 2.63, 1.78, 0.08, 0xe9e9e6], [4.42, 5.45, 3.05, 0.25, 0.22, 0xe9e9e6],
        [4.3, 5.45, 0.4, 0.35, 0.15, 0xab9e92],
        [2, 2.42, 4.6, 0.6, 0.05, 0xe9e9e6], [2.09, 2.33, 4.51, 0.42, 0.07, 0x4a545e], [2.82, 3.28, 4.95, 0.95, 0.05, 0xe9e9e6],
        [2.91, 3.19, 4.86, 0.77, 0.07, 0x4a545e], [0.6, 0.82, 2.4, 1.45, 0.12, 0xd8d5d0]],
      discs: [[2.55, 0.93, 0.09, 0.09, 0.31, 0x6a5f55], [2.38, 0.75, 0.09, 0.09, 0.31, 0x6a5f55], [2.72, 0.75, 0.09, 0.09, 0.31, 0x6a5f55],
        [2.55, 0.57, 0.09, 0.09, 0.31, 0x6a5f55]], hedges: [[0.6, 3.1, 1.5, 1.6]], plants: [3.6, 4.2] }, 1, 1)],
    [-6836.15,
      box({ wall: 0xab9e92, trim: 0xe9e9e6, door: 0xab9e92, garage: false, blank: 1, bare: true,
        slabs: [[0, 1, 2.75, 2.02, 0.05, 0xe9e9e6], [0.12, 0.9, 2.63, 1.78, 0.07, 0x6a7480], [0, 1.05, 3.05, 0.25, 0.22, 0xe9e9e6],
        [1.9, 2.7, 2.85, 1.6, 0.05, 0xe9e9e6], [1.99, 2.61, 2.76, 1.42, 0.07, 0x8d949a], [1.99, 2.61, 2.07, 0.05, 0.09, 0xe9e9e6, 0.03],
        [0.5, 1.2, 5.05, 1.3, 0.05, 0xe9e9e6], [0.59, 1.11, 4.96, 1.12, 0.07, 0x8d949a], [0.59, 1.11, 4.42, 0.05, 0.09, 0xe9e9e6, 0.03]] },
        1, 1)],
    [-6818.97, low(0xab9e92, 1.7, 0.8)],
  ],
  // 2984: taupe, a chimney with twin flues between a tiled half and a gable whose room stands out over the recessed front door.
  '0074107': [
    [-6836.48,
      box({ wall: 0xa0948a, trim: 0xe9e9e6, door: 0xa0948a, garage: false, blank: 1, bare: true, fascia: 0x7a4a3e, tile: 0x9a6250,
        end: 0xa0948a, rake: 0x7a473e, storey: 3.25, saddle: [3.35, 7.6, 9, 1.2, -0.05, false, 0.13],
        mansards: [[-0.1, 2.95, 0.25, 0.75, 0.7, 0.35, 1.8, 1]],
      slabs: [[3.5, 7.5, 3.25, 3.32, 0.4, 0xa0948a], [2.9, 4.1, 0.85, 2.15, 0.06, 0xa0948a, 0.9],
        [2.84, 4.16, -0.53, 0.12, 0.1, 0x8a7e74, 1], [3.2, 3.5, -1.3, 0.4, -0.25, 0x3a3e44, 0.3],
        [3.6, 3.9, -1.3, 0.4, -0.25, 0xd8d8d6, 0.3], [0.2, 2.58, 2.32, 1.75, 0.05, 0xe9e9e6], [0.32, 0.82, 2.2, 1.51, 0.07, 0xaab6ba],
        [0.95, 1.4, 2.2, 1.51, 0.07, 0x8d949a], [1.62, 2.05, 2.2, 1.51, 0.07, 0x6a7480], [2.15, 2.48, 2.2, 1.51, 0.07, 0xaab6ba],
        [5.12, 7.18, 2.43, 1.86, 0.42, 0xe9e9e6], [5.25, 6.4, 2.3, 1.61, 0.44, 0x93a8ae], [6.5, 7.06, 2.3, 1.61, 0.44, 0x66728a],
        [0.55, 1.75, 5, 1.27, 0.05, 0xa0948a], [0.64, 1.66, 4.91, 1.09, 0.07, 0x3a4248], [0.64, 1.66, 4.39, 0.05, 0.09, 0xc9c9c6, 0.03],
        [0.6, 1.7, 3.75, 0.03, 0.1, 0x2a2c2e], [0.6, 1.7, 3.9, 0.03, 0.1, 0x2a2c2e], [0.6, 1.7, 4.05, 0.03, 0.1, 0x2a2c2e],
        [0.6, 1.7, 4.2, 0.03, 0.1, 0x2a2c2e], [0.6, 1.7, 4.35, 0.03, 0.1, 0x2a2c2e], [0.6, 1.7, 4.5, 0.03, 0.1, 0x2a2c2e],
        [0.6, 1.7, 4.65, 0.03, 0.1, 0x2a2c2e], [0.6, 1.7, 4.8, 0.03, 0.1, 0x2a2c2e], [0.6, 1.7, 4.95, 0.03, 0.1, 0x2a2c2e],
        [4.33, 5.42, 5.07, 1.42, 0.05, 0xe9e9e6], [4.42, 5.33, 4.98, 1.24, 0.07, 0x6a4a48], [4.42, 5.33, 4.38, 0.05, 0.09, 0xe9e9e6, 0.03],
        [5.9, 7.3, 5.9, 2.3, 0.04, 0x5e5650], [6.12, 6.7, 5.85, 2.2, 0.06, 0xe9e9e6], [6.25, 6.38, 4.3, 0.3, 0.08, 0x3a4248],
        [5.4, 5.75, 4.07, 0.1, 0.05, 0x3a3634],
        [7.25, 7.5, 6.15, 2.9, 0.4, 0xa0948a], [5.8, 7.4, 6.15, 0.25, 0.5, 0x8a8682], [7.55, 8.5, 6.15, 1.35, -0.2, 0x2c2e30, 0.05]],
        hedges: [[0, 1.5, 0.6, 0.5]], plants: [6.6] }, 1, 1)],
    [-6837.5,
      box({ wall: 0xa0948a, trim: 0xe9e9e6, door: 0xa0948a, garage: false, blank: 1, bare: true,
        slabs: [[0.2, 1.5, 2.5, 1.9, 0.05, 0xe9e9e6], [0.32, 0.8, 2.38, 1.66, 0.07, 0x66728a], [0.9, 1.38, 2.38, 1.66, 0.07, 0x93a8ae],
        [-0.1, 2.6, 0.13, 0.16, 0.3, 0x7a473e], [4.2, 5, 2.15, 1.1, 0.05, 0xe9e9e6], [4.29, 4.91, 2.06, 0.92, 0.07, 0x8d949a],
        [3.2, 3.8, 4.55, 1.1, 0.05, 0xe9e9e6], [3.29, 3.71, 4.46, 0.92, 0.07, 0x8d949a]] }, 1, 1)],
    [-6820.41, side(0xa0948a)],
    [-6829.84, side(0xa0948a)],
  ],
  // 2990 and 2992: white over a brick foot, a brown gabled roof along the street, black window frames, a slim iron balcony, and a roofed stair at the side.
  '0048229': [
    [-6837.42,
      box({ wall: 0xe4e4e2, trim: 0x2a2a2c, door: 0xe4e4e2, garage: false, blank: 1, bare: true, tile: 0x77584e, end: 0xe4e4e2,
        rake: 0xe4e4e2, storey: 3.05, cut: [1.2, 3.25], saddle: [-0.05, 6.75, 4.1, 1.55, 0, true],
        mansards: [[6.7, 8.1, 3.25, 0.6, 0.5, 0.25, 1.1, -1]],
      battens: [[1.05, 5.01, 0.17, 0x2a2a2c, 2.81, 0.86, 0.53]],
      slabs: [[-0.02, 6.72, 0.05, 0.2, 0.34, 0x4a3230], [6.59, 6.77, 3.45, 3.45, 0, 0xe4e4e2, 1.05],
        [0.89, 1.48, 0.05, 1.45, -1, 0xe4e4e2, 1.8], [0.83, 1.53, -1.3, 0.12, -0.95, 0x4a3a38, 1.9],
        [1.67, 4.92, 2.62, 2.15, 0.05, 0x2a2a2c], [1.82, 2.35, 2.5, 1.93, 0.07, 0xa3b2b8], [2.48, 4.15, 2.5, 1.93, 0.07, 0xaebcc2],
        [3.28, 3.33, 2.5, 1.93, 0.08, 0x2a2a2c], [4.28, 4.79, 2.5, 1.93, 0.07, 0xa3b2b8],
        [0.94, 5.11, 3.03, 0.2, 0.55, 0xe4e4e2], [0.96, 5.09, 2.89, 0.08, 0.53, 0x2a2a2c, 0.53],
        [0.96, 5.09, 2, 0.05, 0.53, 0x2a2a2c, 0.05], [0.96, 1, 2, 0.05, 0.53, 0x2a2a2c, 0.53], [5.05, 5.09, 2, 0.05, 0.53, 0x2a2a2c, 0.53],
        [-0.02, 6.61, 3.12, 0.05, 0.03, 0xc4c4c2], [2.17, 4.53, 5.1, 1.57, 0.05, 0x2a2a2c], [2.25, 2.87, 5.03, 1.4, 0.07, 0x93a0a8],
        [2.92, 3.85, 5.03, 1.4, 0.07, 0xa3b2b8], [3.91, 4.45, 5.03, 1.4, 0.07, 0xb5bfc4], [-0.02, 6.64, 6.35, 1.15, 0.05, 0x76564e],
        [6.18, 6.4, 3.8, 0.15, 0.05, 0x2a2a2c],
        [6.72, 8, 6.35, 2.95, 0.03, 0xd2d2cf], [6.83, 7.79, 6.35, 2.8, 0.05, 0x8a8d88], [6.83, 7.79, 6.2, 0.05, 0.07, 0x5a5e5a],
        [6.83, 7.79, 5.95, 0.05, 0.07, 0x5a5e5a], [6.83, 7.79, 5.7, 0.05, 0.07, 0x5a5e5a], [6.83, 7.79, 5.45, 0.05, 0.07, 0x5a5e5a],
        [6.83, 7.79, 5.2, 0.05, 0.07, 0x5a5e5a], [6.83, 7.79, 4.95, 0.05, 0.07, 0x5a5e5a], [6.83, 7.79, 4.7, 0.05, 0.07, 0x5a5e5a],
        [6.83, 7.79, 4.45, 0.05, 0.07, 0x5a5e5a], [6.83, 7.79, 4.2, 0.05, 0.07, 0x5a5e5a], [7.81, 8.06, 6.35, 3, 0.06, 0xe4e4e2],
        [7.79, 8.09, 6.35, 1.15, 0.1, 0x76564e]], hedges: [[-0.9, 1.1, 1.3, 3.4], [2, 5, 0.9, 0.9]], plants: [8.9] }, 1, 1)],
    [-6837.15,
      box({ wall: 0xe4e4e2, trim: 0x2a2a2c, door: 0xe4e4e2, garage: false, blank: 1, bare: true,
        slabs: [[0.96, 2.25, 2.35, 1.4, 0.05, 0x2a2a2c], [1.07, 1.55, 2.25, 1.2, 0.07, 0xa3b2b8],
        [1.66, 2.14, 2.25, 1.2, 0.07, 0xa3b2b8]] }, 1, 1)],
    [-6834.23,
      box({ wall: 0xe4e4e2, trim: 0x2a2a2c, door: 0xe4e4e2, garage: false, blank: 1, bare: true, tile: 0x77584e,
        mansards: [[-0.1, 1.35, 0.6, 0.45, 0.4, 0.5, 0.2]], slabs: [[0.27, 1.12, 3.15, 2.2, 0.05, 0x5a2422]],
        discs: [[0.7, -1.35, 0.27, 0.14, 0.07, 0xd8d8d6]] }, 1, 1)],
    [-6838.26, low(0xe4e4e2, 2, 3.25)],
    [-6837.28, low(0xe4e4e2, 3, 3.25)],
    [-6817.71, side(0xe4e4e2)],
    [-6834.37, side(0xe4e4e2)],
  ],
  // 2750 Ocean Avenue: white with dark window frames in 2026, blue-green in 2024, a low brown hipped roof, a broad red chimney, and two garages on the avenue.
  '0016759': [
    [-6820.03,
      box({ wall: 0xe2e2de, trim: 0xd2d2ce, door: 0xe2e2de, garage: false, blank: 1, bare: true, storey: 2.55,
        slabs: [[-0.05, 3.75, 2.25, 1.85, 0.05, 0xf0f0ec], [0.05, 0.62, 2.1, 1.55, 0.07, 0x4f6a68], [0.8, 1.37, 2.1, 1.55, 0.07, 0x2f4644],
        [1.55, 2.12, 2.1, 1.55, 0.07, 0x5f7a78], [2.3, 2.87, 2.1, 1.55, 0.07, 0x2f4644], [3.05, 3.62, 2.1, 1.55, 0.07, 0x5f7a78],
        [6.28, 8.95, 2.2, 1.7, 0.05, 0xf0f0ec], [6.4, 6.9, 2.05, 1.42, 0.07, 0x3a4248], [7.1, 8.1, 2.05, 1.42, 0.07, 0x6a8480],
        [8.3, 8.82, 2.05, 1.42, 0.07, 0x3a4248], [5.3, 5.42, 5.05, 5, 0.1, 0xcfcfcb], [7.5, 8.5, 3.75, 0.7, 0.05, 0x4a4a48],
        [7.59, 8.41, 3.66, 0.52, 0.07, 0x4a4a48], [8.8, 10.1, 4.95, 1.9, 0.05, 0x6a5f58]] }, 1, 1)],
    [-6839.9,
      box({ wall: 0xe2e2de, trim: 0x2c3238, door: 0xe2e2de, garage: false, blank: 1, bare: true, storey: 3,
        slabs: [[0, 5.65, 3, 3, 0.4, 0xe2e2de], [1.38, 4.26, 2.18, 1.75, 0.42, 0x2c3238], [1.5, 2.05, 2.07, 1.54, 0.44, 0xe9e9e6],
        [1.58, 1.97, 1.99, 1.38, 0.45, 0x7f97a0], [2.18, 3.46, 2.07, 1.54, 0.44, 0xe9e9e6], [2.26, 3.38, 1.99, 1.38, 0.45, 0x93a8ae],
        [3.58, 4.14, 2.07, 1.54, 0.44, 0xe9e9e6], [3.66, 4.06, 1.99, 1.38, 0.45, 0x7f97a0],
        [5.72, 7.18, 2.18, 1.75, 0.05, 0x2c3238], [5.84, 7.06, 2.07, 1.54, 0.07, 0xe9e9e6], [5.92, 6.98, 1.99, 1.38, 0.08, 0x93a8ae],
        [7.45, 10.3, 6.65, 8.5, 0.55, 0x82463c, 0.95], [7.95, 10.3, 6.65, 8.1, 0.6, 0x8c4c42, 0.9],
        [8.2, 9.5, -1.85, 0.25, 0.3, 0x8a8d90, 0.5], [10.35, 11.15, 2.25, 1.8, 0.05, 0x2c3238], [10.45, 11.05, 2.13, 1.58, 0.07, 0x93a8ae],
        [1.28, 4.05, 5.25, 1.55, 0.05, 0x2c3238], [1.4, 3.93, 5.13, 1.31, 0.07, 0x6a7480], [1.4, 3.93, 4.5, 0.07, 0.08, 0xe9e9e6]],
        hedges: [[1.95, 3.7, 1, 2.7], [4.85, 6.95, 1, 2.7]] }, 1, 1)],
    [-6840.57,
      box({ wall: 0xe2e2de, trim: 0x2c3238, door: 0xe2e2de, garage: false, blank: 1, bare: true, storey: 2.55,
        slabs: [[0.88, 3.62, 2.22, 1.7, 0.05, 0x2c3238], [1, 1.5, 2.1, 1.47, 0.07, 0x6f7f84], [1.72, 2.82, 2.1, 1.47, 0.07, 0x8fa0a4],
        [3, 3.5, 2.1, 1.47, 0.07, 0x6f7f84]], hedges: [[-0.2, 1.8, 1.5, 0.8]] }, 1, 1)],
    [-6835.34,
      box({ wall: 0xe2e2de, trim: 0x2c3238, door: 0xe2e2de, garage: false, blank: 1, bare: true, tile: 0x4b4b4e, fascia: 0x4f4a48,
        storey: 2.55, mansards: [[-5.75, 15.75, 0, 2, 2.3, 0.45, 12.6]],
      battens: [[8.05, 9.7, 0.82, 0xc9c9c4, 5.76, 2.22, 0.09], [11.91, 13.59, 0.84, 0xc9c9c4, 5.76, 2.22, 0.09]],
      slabs: [[0, 1.85, 2.55, 2.3, 0.03, 0x2a2c2e], [0.35, 1.35, 2.5, 2, 0.05, 0x4a4444], [-0.2, 1.95, 6.65, 4.05, 0.4, 0x9a9a94, 0.4],
        [-0.4, -0.2, 6.65, 3.86, 0.4, 0x9a9a94, 1.1], [-0.6, -0.4, 6.65, 3.67, 0.4, 0x9a9a94, 1.1],
        [-0.8, -0.6, 6.65, 3.49, 0.4, 0x9a9a94, 1.1], [-1, -0.8, 6.65, 3.3, 0.4, 0x9a9a94, 1.1],
        [-1.2, -1, 6.65, 3.11, 0.4, 0x9a9a94, 1.1], [-1.4, -1.2, 6.65, 2.92, 0.4, 0x9a9a94, 1.1],
        [-1.6, -1.4, 6.65, 2.74, 0.4, 0x9a9a94, 1.1], [-1.8, -1.6, 6.65, 2.55, 0.4, 0x9a9a94, 1.1],
        [-2, -1.8, 6.65, 2.36, 0.4, 0x9a9a94, 1.1], [-2.2, -2, 6.65, 2.17, 0.4, 0x9a9a94, 1.1],
        [-2.4, -2.2, 6.65, 1.99, 0.4, 0x9a9a94, 1.1], [-2.6, -2.4, 6.65, 1.8, 0.4, 0x9a9a94, 1.1],
        [-2.8, -2.6, 6.65, 1.61, 0.4, 0x9a9a94, 1.1], [-3, -2.8, 6.65, 1.43, 0.4, 0x9a9a94, 1.1],
        [-3.2, -3, 6.65, 1.24, 0.4, 0x9a9a94, 1.1], [-3.4, -3.2, 6.65, 1.05, 0.4, 0x9a9a94, 1.1],
        [-3.6, -3.4, 6.65, 0.86, 0.4, 0x9a9a94, 1.1], [-3.8, -3.6, 6.65, 0.67, 0.4, 0x9a9a94, 1.1],
        [-4, -3.8, 6.65, 0.49, 0.4, 0x9a9a94, 1.1], [-0.2, 1.95, 6.65, 4.11, 0.5, 0xe2e2de, 0.18],
        [-0.52, -0.2, 6.65, 3.99, 0.5, 0xe2e2de, 0.18], [-0.83, -0.52, 6.65, 3.79, 0.5, 0xe2e2de, 0.18],
        [-1.15, -0.83, 6.65, 3.59, 0.5, 0xe2e2de, 0.18], [-1.46, -1.15, 6.65, 3.39, 0.5, 0xe2e2de, 0.18],
        [-1.78, -1.46, 6.65, 3.19, 0.5, 0xe2e2de, 0.18], [-2.09, -1.78, 6.65, 2.99, 0.5, 0xe2e2de, 0.18],
        [-2.41, -2.09, 6.65, 2.78, 0.5, 0xe2e2de, 0.18], [-2.72, -2.41, 6.65, 2.58, 0.5, 0xe2e2de, 0.18],
        [-3.04, -2.72, 6.65, 2.38, 0.5, 0xe2e2de, 0.18], [-3.35, -3.04, 6.65, 2.18, 0.5, 0xe2e2de, 0.18],
        [-3.67, -3.35, 6.65, 1.98, 0.5, 0xe2e2de, 0.18], [-3.98, -3.67, 6.65, 1.78, 0.5, 0xe2e2de, 0.18],
        [-4.3, -3.98, 6.65, 1.58, 0.5, 0xe2e2de, 0.18], [2.82, 5.72, 2.25, 1.75, 0.05, 0x2c3238], [2.94, 3.44, 2.13, 1.51, 0.07, 0x6f7f84],
        [3.62, 4.82, 2.13, 1.51, 0.07, 0x8fa0a4], [5, 5.6, 2.13, 1.51, 0.07, 0x6f7f84], [8.18, 9.78, 1.68, 1.28, 0.05, 0x2c3238],
        [8.3, 8.92, 1.56, 1.04, 0.07, 0x6f7f84], [9.05, 9.66, 1.56, 1.04, 0.07, 0x8fa0a4],
        [11.98, 15.05, 2.35, 1.77, 0.05, 0x2c3238], [12.1, 12.75, 2.23, 1.53, 0.07, 0x8fa0a4], [12.95, 13.9, 2.23, 1.53, 0.07, 0x6f7f84],
        [14.1, 14.93, 2.23, 1.53, 0.07, 0x8fa0a4], [4.35, 5.8, 4.78, 1.38, 0.05, 0xe9e9e6], [4.47, 5, 4.66, 1.14, 0.07, 0x6f7f84],
        [5.15, 5.68, 4.66, 1.14, 0.07, 0x8fa0a4],
        [7.45, 10.3, 5.9, 2.55, 0.04, 0x2c2c2e], [7.55, 10.2, 5.85, 2.4, 0.05, 0x2c2c2e], [7.64, 10.11, 5.76, 2.22, 0.07, 0x5a5a5a],
        [7.64, 10.11, 5.42, 0.05, 0.09, 0xc9c9c4, 0.03], [7.64, 10.11, 5.04, 0.05, 0.09, 0xc9c9c4, 0.03],
        [7.64, 10.11, 4.67, 0.05, 0.09, 0xc9c9c4, 0.03], [7.64, 10.11, 4.3, 0.05, 0.09, 0xc9c9c4, 0.03],
        [7.64, 10.11, 3.94, 0.05, 0.09, 0xc9c9c4, 0.03], [11.3, 14.2, 5.9, 2.55, 0.04, 0x2c2c2e], [11.4, 14.1, 5.85, 2.4, 0.05, 0x2c2c2e],
        [11.49, 14.01, 5.76, 2.22, 0.07, 0x5a5a5a], [11.49, 14.01, 5.42, 0.05, 0.09, 0xc9c9c4, 0.03],
        [11.49, 14.01, 5.04, 0.05, 0.09, 0xc9c9c4, 0.03], [11.49, 14.01, 4.67, 0.05, 0.09, 0xc9c9c4, 0.03],
        [11.49, 14.01, 4.3, 0.05, 0.09, 0xc9c9c4, 0.03], [11.49, 14.01, 3.94, 0.05, 0.09, 0xc9c9c4, 0.03]],
      struts: [[-4.25, 4.35, -0.35, 1.8, 0.42, 0x2a2a2c, 0.05], [-4.25, 5.1, -4.25, 4.35, 0.42, 0x2a2a2c, 0.05],
        [-4.25, 4.8, -0.35, 2.2, 0.42, 0x2a2a2c, 0.03], [0, 1.65, 1.9, 1.65, 0.42, 0x2a2a2c, 0.05]] }, 1, 1)],
    [-6818.87, side(0xe2e2de)],
  ],
  // 2700 Ocean Avenue: blue-grey with white trim in 2026, pink in 2023, three storeys of low gables with shingled skirts, and a porch on white posts at the corner.
  '0016038': [
    [-6802.55,
      box({ wall: 0x9fb0bb, trim: 0xe9e9e6, door: 0x9fb0bb, garage: false, blank: 1, bare: true, drop: 2.6, tile: 0x555a60, end: 0x9fb0bb,
        rake: 0xe9e9e6, storey: 3.1, saddle: [-0.4, 8.7, 5, 1.55, 0, false, -0.27],
        slabs: [[0, 9.16, 0, 2.6, -4.2, 0x9fb0bb, 0.16], [0.1, 8.2, 0.1, 0.18, 0.05, 0x9fb0bb], [2.3, 8, 5.9, 2.45, 0.04, 0xd5d9dc],
        [2.6, 3.4, 3.85, 0.27, 0.05, 0xd5d9dc], [2.69, 3.31, 3.76, 0.09, 0.07, 0x3a4248], [3.6, 4.4, 3.85, 0.27, 0.05, 0xd5d9dc],
        [3.69, 4.31, 3.76, 0.09, 0.07, 0x3a4248], [4.9, 5.7, 3.85, 0.27, 0.05, 0xd5d9dc], [4.99, 5.61, 3.76, 0.09, 0.07, 0x3a4248],
        [5.9, 6.7, 3.85, 0.27, 0.05, 0xd5d9dc], [5.99, 6.61, 3.76, 0.09, 0.07, 0x3a4248], [7, 7.8, 3.85, 0.27, 0.05, 0xd5d9dc],
        [7.09, 7.71, 3.76, 0.09, 0.07, 0x3a4248], [2.35, 7.95, 4.2, 0.03, 0.05, 0xb9c0c4], [2.35, 7.95, 4.7, 0.03, 0.05, 0xb9c0c4],
        [2.35, 7.95, 5.2, 0.03, 0.05, 0xb9c0c4]] }, 1, 1)],
    [-6794.93,
      box({ wall: 0x9fb0bb, trim: 0xe9e9e6, door: 0x9fb0bb, garage: false, blank: 1, bare: true, fascia: 0xe9e9e6, tile: 0x555a60,
        storey: 2.7, mansards: [[-0.2, 4.9, 2.8, 0.55, 0.7, 1, 0.1]],
      slabs: [[0, 4.9, 5.7, 2.9, 0.3, 0x9fb0bb], [0.25, 1.85, 1.8, 1.25, 0.05, 0xe9e9e6], [0.38, 1.02, 1.68, 1.01, 0.07, 0x6a7480],
        [1.12, 1.75, 1.68, 1.01, 0.07, 0x7f8c98], [2.2, 3.75, 1.8, 1.25, 0.05, 0xe9e9e6], [2.32, 2.93, 1.68, 1.01, 0.07, 0x6a7480],
        [3.03, 3.63, 1.68, 1.01, 0.07, 0x7f8c98], [4, 4.6, 1.8, 1.25, 0.05, 0xe9e9e6], [4.1, 4.5, 1.68, 1.01, 0.07, 0x6a7480],
        [-0.05, 1.4, 4.5, 1.25, 0.32, 0xe9e9e6], [0.07, 0.63, 4.38, 1.01, 0.34, 0x6a7480], [0.73, 1.28, 4.38, 1.01, 0.34, 0x7f8c98],
        [1.75, 3.2, 4.5, 1.25, 0.32, 0xe9e9e6], [1.87, 2.43, 4.38, 1.01, 0.34, 0x6a7480], [2.53, 3.08, 4.38, 1.01, 0.34, 0x7f8c98],
        [3.55, 4.35, 4.5, 1.25, 0.32, 0xe9e9e6], [3.66, 4.24, 4.38, 1.01, 0.34, 0x6a7480], [0.9, 4.5, 8.5, 2.55, 0.04, 0x3a3436],
        [0, 4.9, 5.88, 0.18, 0.34, 0xe9e9e6]], hedges: [[-2.6, 4.5, 2.5, 1]] }, 1, 1)],
    [-6793.58,
      box({ wall: 0x9fb0bb, trim: 0xe9e9e6, door: 0x9fb0bb, garage: false, blank: 1, bare: true, tile: 0x555a60, end: 0x9fb0bb,
        rake: 0xe9e9e6, cut: [3.5, 2.6], saddle: [-0.2, 4.9, 9.1, 1.9, 0, true] }, 1, 1)],
    [-6803,
      box({ wall: 0x9fb0bb, trim: 0xe9e9e6, door: 0x9fb0bb, garage: false, blank: 1, bare: true, fascia: 0xe9e9e6, tile: 0x555a60,
        storey: 5, cut: [-3.5, 2.6], mansards: [[-0.7, 8.1, 5.65, 0.68, 0.8, 1, 0.1]],
        slabs: [[3.4, 8.1, 0.2, 0.18, 0.3, 0xe9e9e6], [1.85, 3.2, 4.2, 1.15, 0.05, 0xe9e9e6], [1.95, 2.48, 4.1, 0.95, 0.07, 0x6a7480],
        [2.6, 3.1, 4.1, 0.95, 0.07, 0x8d9ca4], [3.88, 5.15, 4.25, 1.1, 0.05, 0xe9e9e6], [3.98, 4.47, 4.15, 0.9, 0.07, 0x6a7480],
        [4.58, 5.05, 4.15, 0.9, 0.07, 0x8d9ca4], [5.4, 6.75, 4.25, 1.1, 0.05, 0xe9e9e6], [5.5, 6.03, 4.15, 0.9, 0.07, 0x6a7480],
        [6.13, 6.65, 4.15, 0.9, 0.07, 0x8d9ca4],
        [3.85, 5.15, 1.6, 0.98, 0.05, 0xe9e9e6], [3.95, 4.45, 1.5, 0.78, 0.07, 0x6a7480], [4.55, 5.05, 1.5, 0.78, 0.07, 0x8d9ca4],
        [5.4, 6.75, 1.6, 0.98, 0.05, 0xe9e9e6], [5.5, 6.02, 1.5, 0.78, 0.07, 0x6a7480], [6.12, 6.65, 1.5, 0.78, 0.07, 0x8d9ca4],
        [0.72, 2.25, 6.3, 0.52, 0.05, 0xe9e9e6], [0.81, 2.16, 6.21, 0.34, 0.07, 0x2c2c2e]] }, 1, 1)],
    [-6795.46,
      box({ wall: 0x9fb0bb, trim: 0xe9e9e6, door: 0x9fb0bb, garage: false, blank: 1, bare: true, tile: 0x555a60, end: 0x9fb0bb,
        rake: 0xe9e9e6, storey: 3.2, saddle: [-0.5, 12.3, 13.2, 2.2, 0, false, -0.27], slopes: [[0.05, 1.85, -1.25, 2.5, 4.9]],
      slabs: [[0, 4.2, 0.1, 0.18, 0.05, 0x9fb0bb], [-0.4, 0.05, 7.9, 5.6, 0, 0x9fb0bb, 4.9], [0.92, 2.38, 1.35, 1.13, 0.05, 0xe9e9e6],
        [1.03, 1.58, 1.25, 0.93, 0.07, 0x93a8b0], [1.7, 2.28, 1.25, 0.93, 0.07, 0xa3b4ba], [3.3, 5.7, 0.2, 2.95, -1.6, 0xa9b9c3, 1.1],
        [3.25, 5.75, -2.68, 0.14, -1.55, 0xe9e9e6, 1.2], [3.85, 4.25, -2.8, 0.3, -1.9, 0xb9b2a8, 0.4],
        [4.75, 5.15, -2.8, 0.3, -1.9, 0xb9b2a8, 0.4]], hedges: [[-0.5, 4, 2.2, 1.4]] }, 1, 1)],
    [-6790.07,
      box({ wall: 0x9fb0bb, trim: 0xe9e9e6, door: 0x9fb0bb, garage: false, blank: 1, bare: true, tile: 0x555a60, end: 0x9fb0bb,
        rake: 0xe9e9e6, storey: 3.2, saddle: [0.9, 7.1, 4, 1.15, -0.05, false, -0.27], slopes: [[3.6, 1.75, -0.1, 3, 1.2, 1]],
      battens: [[2.06, 2.89, 0.12, 0xe9e9e6, 5.15, 0.95, 1.2]],
      slabs: [[0, 2.95, 7.5, 7.4, 0.01, 0x8797a2], [2.02, 2.88, 5.05, 2.1, 0.04, 0x4a2024], [1.12, 1.26, 5.2, 2.55, 1.15, 0xe9e9e6, 0.14],
        [1.86, 2, 5.2, 2.8, 1.15, 0xe9e9e6, 0.14], [2.95, 3.05, 7.5, 7.4, 0.05, 0xa9b9c3], [2.95, 6.5, 0.04, 0.16, 0.05, 0x9fb0bb],
        [1.1, 3, 7.6, 2.45, 1.2, 0x9fb0bb], [2, 2.95, 5.23, 0.08, 1.2, 0xe9e9e6, 1.2], [2, 2.95, 4.25, 0.05, 1.2, 0xe9e9e6, 0.05],
        [2, 2.04, 4.25, 0.05, 1.2, 0xe9e9e6, 1.2], [2.91, 2.95, 4.25, 0.05, 1.2, 0xe9e9e6, 1.2], [0.9, 1.1, 6.9, 1.75, 1.2, 0xb9bcbc, 1.1],
        [0.7, 0.9, 6.9, 1.54, 1.2, 0xb9bcbc, 1.1], [0.5, 0.7, 6.9, 1.33, 1.2, 0xb9bcbc, 1.1], [0.3, 0.5, 6.9, 1.13, 1.2, 0xb9bcbc, 1.1],
        [0.1, 0.3, 6.9, 0.92, 1.2, 0xb9bcbc, 1.1], [-0.1, 0.1, 6.9, 0.71, 1.2, 0xb9bcbc, 1.1],
        [4.8, 5.35, 4.2, 1, 0.05, 0xe9e9e6], [4.88, 5.27, 4.12, 0.84, 0.07, 0x6a7480], [4.85, 5.3, 3.1, 0.4, 0.05, 0xe9e9e6],
        [4.92, 5.23, 3.04, 0.28, 0.07, 0x6a7480]], struts: [[1.1, 4.2, -0.1, 5.4, 1.18, 0xe9e9e6, 0.07]],
        hedges: [[-9, 8, 5, 1.15], [2.2, 6.9, 2, 1]], plants: [2.6, 3.2] }, 1, 1)],
    [-6783.62,
      box({ wall: 0x9fb0bb, trim: 0xe9e9e6, door: 0x9fb0bb, garage: false, blank: 1, bare: true,
        slabs: [[6.85, 8.3, 4.9, 2.2, 0.05, 0xe9e9e6], [7, 8.15, 3.7, 0.88, 0.07, 0x3a4248], [7, 8.15, 4.75, 0.95, 0.07, 0x3a4248]],
        hedges: [[-4, 13, 4, 1.1]], plants: [2.2, 3.1, 9.2, 10] }, 1, 1)],
    [-6793.58, low(0x9fb0bb, 3.5, 2.6)],
    [-6803.52, low(0x9fb0bb, 2, 2.6)],
    [-6802.89, low(0x9fb0bb, 2, 2.6)],
    [-6782.02, side(0x9fb0bb)],
  ],
  // 345 Sloat Boulevard: white with red-brown trim, an arched window over a dark timber balcony, an ogee window under a gable, and a tall block behind.
  '0021695': [
    [-6821.9,
      box({ wall: 0xe6e4df, trim: 0x86443c, door: 0xe6e4df, garage: false, blank: 1, bare: true, drop: 2.35, fascia: 0x5a3430,
        tile: 0x9c5f50, end: 0xe6e4df, rake: 0x86443c, storey: 4.05, saddle: [5.75, 10.25, 5.9, 1.3, -0.25, false, -0.27],
        mansards: [[-0.35, 5.95, 0, 1.3, 2, 0.35, 5.8, 1]],
        rounds: [[2.52, 4.1, 3.15, 3.55, 1.55, 0x2c2424], [2.53, 4.05, 2.85, 3.36, 1.45, 0x5d7082]],
      battens: [[-0.9, 4.7, 0.2, 0x3a2522, 4, 1.1, 1]],
      slabs: [[0.48, 13.07, 0.05, 2.4, -5.7, 0xe6e4df, 0.16], [5.85, 10.1, 0.15, 0.48, 0.05, 0xe6e4df, 0.35],
        [1.82, 1.97, 4.05, 3.1, 0.07, 0x3a2826], [3.18, 3.33, 4.05, 3.1, 0.07, 0x3a2826], [1.15, 3.9, 1.55, 0.16, 0.07, 0x3a2826],
        [-1, 4.8, 4.2, 0.2, 1, 0x3a2522], [-1, 4.8, 4.08, 0.08, 1, 0x3a2522, 1], [-1, 4.8, 2.95, 0.05, 1, 0x3a2522, 0.05],
        [-1, -0.96, 2.95, 0.05, 1, 0x3a2522, 1], [4.76, 4.8, 2.95, 0.05, 1, 0x3a2522, 1], [2.02, 2.95, 5.95, 1.28, 0.04, 0x3a2a28],
        [4.95, 5.07, 6.85, 6.8, 0.1, 0x3c3434], [5.1, 10.1, 3.67, 0.1, 0.05, 0xd2cfc8], [-0.3, 5.85, 0.13, 0.14, 0.3, 0x5a3430],
        [7, 9.15, 3.1, 2.45, 0.03, 0xd0ccc0], [7.3, 8.85, 0.65, 0.55, 0.03, 0xd0ccc0], [7.7, 8.45, 0.1, 0.45, 0.03, 0xd0ccc0],
        [7.28, 8.62, 3, 1.85, 0.05, 0x2c2c2e], [7.45, 8.45, 1.15, 0.4, 0.05, 0x2c2c2e], [7.72, 8.18, 0.75, 0.38, 0.05, 0x2c2c2e],
        [7.38, 7.9, 2.9, 1.75, 0.07, 0x66788a], [8, 8.52, 2.9, 1.75, 0.07, 0x66788a], [7.55, 8.35, 1.1, 0.27, 0.07, 0x66788a]],
      struts: [[0.3, 4.15, 0.3, 5.35, 0.15, 0x3a2522, 0.14], [2.95, 4.2, 3.35, 5.25, 0.3, 0x3a2522, 0.14],
        [4.55, 4.2, 4.8, 5.25, 0.3, 0x3a2522, 0.14]], hedges: [[5.2, 8, 1, 1.6]], plants: [0.6, 1.4, 8.8, 9.6] }, 1, 1)],
    [-6816.83,
      box({ wall: 0xe6e4df, trim: 0x86443c, door: 0xe6e4df, garage: false, blank: 1, bare: true, fascia: 0x5a3430, tile: 0x9c5f50,
        end: 0xe6e4df, rake: 0x86443c, saddle: [-7.3, 3.1, 9.4, 2, 0, false, -0.27],
        slabs: [[1.3, 2.5, 2.1, 1.6, 0.05, 0x2c2c2e], [1.39, 2.41, 2.01, 1.42, 0.07, 0x66788a],
        [1.39, 2.41, 1.56, 0.05, 0.09, 0x2c2c2e, 0.03], [1.39, 2.41, 1.09, 0.05, 0.09, 0x2c2c2e, 0.03],
        [-0.4, 0.7, 9.2, 12.2, 0.35, 0xe6e4df, 1], [-0.48, 0.78, -2.9, 0.2, 0.42, 0x4a4644, 1.15],
        [-0.25, 0.55, -3.1, 0.3, 0.1, 0x3a3a3c, 0.5]] }, 1, 1)],
    [-6804.71,
      box({ wall: 0xe6e4df, trim: 0x2c2c2e, door: 0xe6e4df, garage: false, blank: 1, bare: true, tile: 0x9a5a50, end: 0xe6e4df,
        rake: 0xe6e4df, storey: 2.85, saddle: [-0.2, 12.15, 5, 1.6, 0, true],
        slabs: [[-0.2, 12, 0.13, 0.14, 0.25, 0x3c2c2c], [7.02, 7.15, 6.55, 6.5, 0.1, 0x2c2c2e], [0, 12, 3.3, 0.05, 0.03, 0xc9c7c2],
        [6.1, 6.88, 1.5, 1.25, 0.05, 0x2c2c2e], [6.19, 6.79, 1.41, 1.07, 0.07, 0x5d7f90], [6.19, 6.79, 1.08, 0.05, 0.09, 0x2c2c2e, 0.03],
        [6.19, 6.79, 0.72, 0.05, 0.09, 0x2c2c2e, 0.03], [8.18, 9.28, 2.05, 1.48, 0.05, 0x2c2c2e], [8.27, 9.19, 1.96, 1.3, 0.07, 0x5d7f90],
        [8.27, 9.19, 1.55, 0.05, 0.09, 0x2c2c2e, 0.03], [8.27, 9.19, 1.12, 0.05, 0.09, 0x2c2c2e, 0.03],
        [11.1, 12, 2.05, 1.48, 0.05, 0x2c2c2e], [11.19, 11.91, 1.96, 1.3, 0.07, 0x5d7f90],
        [11.19, 11.91, 1.55, 0.05, 0.09, 0x2c2c2e, 0.03], [11.19, 11.91, 1.12, 0.05, 0.09, 0x2c2c2e, 0.03],
        [7.38, 8.62, 5.17, 1.57, 0.05, 0x2c2c2e], [7.47, 8.53, 5.08, 1.39, 0.07, 0x2c3a3a], [7.47, 8.53, 4.76, 0.05, 0.09, 0x2c2c2e, 0.03],
        [7.47, 8.53, 4.41, 0.05, 0.09, 0x2c2c2e, 0.03], [7.47, 8.53, 4.06, 0.05, 0.09, 0x2c2c2e, 0.03],
        [11.05, 12, 5.17, 1.57, 0.05, 0x2c2c2e], [11.14, 11.91, 5.08, 1.39, 0.07, 0x2c3a3a],
        [11.14, 11.91, 4.76, 0.05, 0.09, 0x2c2c2e, 0.03], [11.14, 11.91, 4.41, 0.05, 0.09, 0x2c2c2e, 0.03],
        [11.14, 11.91, 4.06, 0.05, 0.09, 0x2c2c2e, 0.03]] }, 1, 1)],
    [-6803.33,
      box({ wall: 0xe6e4df, trim: 0x2c2c2e, door: 0xe6e4df, garage: false, blank: 1, bare: true, storey: 2.85, cut: [5.7, 2.35],
        rounds: [[2.42, 1.95, 0.65, 1.5, 0.3, 0x3a4a54], [2.25, 6.25, 1.3, 2.7, 0.6, 0x2c3a3a]],
        slabs: [[5.2, 12.6, 4, 0.2, 0.9, 0x3c2c2a], [5.2, 12.6, 3.8, 3.15, 0.06, 0x2c2826], [5.1, 12.9, 0.65, 0.2, 0.9, 0x5a3430],
        [5.2, 5.35, 3.8, 3.15, 0.85, 0x3c2c2a, 0.15], [8.9, 9.05, 3.8, 3.15, 0.85, 0x3c2c2a, 0.15],
        [12.45, 12.6, 3.8, 3.15, 0.85, 0x3c2c2a, 0.15]] }, 1, 1)],
    [-6822.55, low(0xe6e4df, 7, 2.35)],
    [-6817.08, side(0xe6e4df)],
  ],
  // Block 060750331001008, between 20th and 21st Avenues from Sloat Boulevard to
  // Ocean Avenue, from the street panoramas of October 7, 2026 on 20th Avenue
  // and Ocean Avenue, and the side camera of November 11, 2016 on 21st Avenue.
  // 401 Sloat Boulevard: light grey plaster, a low gable over an arched window beside a chimney, an upper storey with tiled corners behind it, and an entry under tiles before the north room. Its Sloat side shows in no photograph.
  '0053622': [
    [-6850.68,
      box({ wall: 0xc6c8c6, trim: 0xd8dad8, door: 0xc6c8c6, garage: false, blank: 1, bare: true, drop: 1.6, fascia: 0xc6c8c6,
        tile: 0xa05a4a, end: 0xc6c8c6, rake: 0x96463c, storey: 3.1, saddle: [1, 5.15, 4, 0.6, 0.15, false, -0.27],
        hedges: [[2.3, 4.6, 0.5, 2.9], [0.3, 2, 0.9, 1.6], [6.9, 8.1, 0.9, 1.3]],
      battens: [[2.35, 7.6, 0.16, 0x2f2c2c, 4.9, 1.15, 3.35]],
      rounds: [[3.25, 3.1, 2.3, 2.1, 0.35, 0xd8dad8, undefined, 0.04], [3.25, 3, 2.1, 1.9, 0.3, 0x46564f, undefined, 0.06]],
      slabs: [[0.05, 6.2, 0.2, 0.16, -0.1, 0xa6a7a5, 3.9], [0.05, 0.9, 0.2, 0.16, -4, 0xa6a7a5, 7],
        [6.4, 10.7, 0.2, 0.16, -4, 0xa6a7a5, 3.8], [6.4, 12.5, 0.2, 0.16, -7.8, 0xa6a7a5, 3.3], [0.3, 11.2, 0.2, 0.16, -11, 0xa6a7a5, 3.6],
        [0.9, 6.4, 0.3, 1.9, -4, 0xc6c8c6, 7], [0.85, 2.1, -1, 0.4, -3.75, 0xa05a4a, 0.35], [5, 6.5, -0.85, 0.45, -3.75, 0xa05a4a, 0.35],
        [3.75, 4.35, -1.1, 0.85, -3.85, 0xc6c8c6, 0.8], [-0.35, 0.65, 4.8, 5.3, -2, 0xc6c8c6, 1.3],
        [-0.25, 0.55, -0.5, 0.45, -2.1, 0xc6c8c6, 1.1], [-0.1, 0.4, -0.95, 0.35, -2.3, 0x5a5c5c, 0.5],
        [-0.2, 0.5, -1.3, 0.12, -2.2, 0x4a4c4c, 0.7],
       [2.84, 2.9, 3, 1.85, 0.07, 0xd8dad8], [3.6, 3.66, 3, 1.85, 0.07, 0xd8dad8], [5.28, 5.36, 4.6, 4.3, 0.08, 0x6a6c6c],
        [1.95, 2.3, 5.1, 1.5, 3.5, 0x8a4a42, 0.35], [4.85, 5.2, 5.1, 1.5, 3.5, 0x8a4a42, 0.35], [7.65, 8, 5.1, 1.5, 3.5, 0x8a4a42, 0.35],
        [2.3, 7.65, 3.85, 0.07, 3.36, 0x2f2c2c, 0.05]] }, 1, 1)],
    [-6853.31,
      box({ wall: 0xc6c8c6, trim: 0xd8dad8, door: 0xc6c8c6, garage: false, blank: 1, bare: true, drop: 1.6, fascia: 0x6a4a40,
        tile: 0xa05a4a, storey: 3.1, mansards: [[-0.6, 1.9, 0.5, 0.5, 0.5, 0.8, 0.2]],
        rounds: [[0.83, 3.1, 1.05, 2.25, 0.45, 0x3c3e42, undefined, 0.04]], slabs: [[-0.3, 1.7, 3.25, 0.15, 0.9, 0x8a5548]] }, 1, 1)],
    [-6854.48,
      box({ wall: 0xc6c8c6, trim: 0xe9e9e6, door: 0xc6c8c6, garage: false, blank: 1, bare: true, drop: 1.45,
        slabs: [[0.4, 2.15, 0.65, 0.4, 0.14, 0xa05a4a], [0.95, 2.06, 2.75, 1.2, 0.05, 0xe9e9e6], [1.04, 1.97, 2.66, 1.02, 0.07, 0x434850],
        [0.05, 2.75, 0.05, 0.1, 0.04, 0xd8dad8, 0.25]], hedges: [[0.2, 2.4, 0.8, 1.2]] }, 1, 1)],
    [-6857.43,
      box({ wall: 0xc6c8c6, trim: 0xe9e9e6, door: 0xc6c8c6, garage: false, blank: 1, bare: true, drop: 2.45, tile: 0xa05a4a,
        mansards: [[-0.3, 1.9, 0, 0.45, 0.5, 0.3, 1.2]],
        slabs: [[0.45, 1.35, 1.7, 1.1, 0.05, 0xe9e9e6], [0.54, 1.26, 1.61, 0.92, 0.07, 0x434850]] }, 1, 1)],
    [-6858.21,
      box({ wall: 0xc6c8c6, trim: 0xe9e9e6, door: 0xc6c8c6, garage: false, blank: 1, bare: true, drop: 2.45, tile: 0xa05a4a,
        mansards: [[-0.3, 2.3, 0, 0.45, 0.5, 0.3, 1.2]],
        slabs: [[0.4, 1.7, 1.7, 1.1, 0.05, 0xe9e9e6], [0.49, 1.61, 1.61, 0.92, 0.07, 0x434850]] }, 1, 1)],
    [-6850.06, low(0xc6c8c6, 5, 1.6)],
    [-6854.09, low(0xc6c8c6, 5, 1.6)],
    [-6860.33, low(0xc6c8c6, 3, 2.45)],
    [-6861.39, low(0xc6c8c6, 4, 1.6)],
    [-6864.13, low(0xc6c8c6, 12, 1.6)],
    [-6865.87, low(0xc6c8c6, 11, 1.6)],
    [-6856.47, low(0xc6c8c6, 4, 1.6)],
    [-6853.86, low(0xc6c8c6, 2, 1.6)],
    [-6853.92, low(0xc6c8c6, 3, 1.6)],
    [-6852.66, low(0xc6c8c6, 2, 1.6)],
    [-6852.6, low(0xc6c8c6, 3, 1.6)],
  ],
  // 2915 20th Avenue: yellow plaster with rose-brown trim, a ridge of grey shingles along the front with a gable at each end, a white pediment with a carved oval over a bow of six arched windows, and a porch with columns set back at the south over pale steps.
  '0019453': [
    [-6851.1,
      box({ wall: 0xd8b873, trim: 0x8a4846, door: 0xd8b873, garage: false, blank: 1, bare: true, drop: 0.75, fascia: 0x8a4846,
        tile: 0x7d7c76, end: 0xe9e6dc, rake: 0x8a4846, storey: 3.15, saddle: [-4.9, 0.4, 3.2, 1.65, 0.05, false, 0.5],
      battens: [[-5.63, -4.2, 0.11, 0xcac6ba, 4.07, 0.64, 0.08]],
      rounds: [[-4.02, 2.39, 0.52, 1.83, 0.24, 0x8a4846, undefined, 0.27], [-4.02, 2.27, 0.32, 1.6, 0.14, 0xaab4b4, undefined, 0.29],
        [-3.35, 2.39, 0.62, 1.84, 0.28, 0x8a4846, undefined, 0.47], [-3.35, 2.27, 0.42, 1.61, 0.18, 0x96a3a1, undefined, 0.49],
        [-2.6, 2.39, 0.72, 1.84, 0.3, 0x8a4846, undefined, 0.62], [-2.6, 2.27, 0.52, 1.61, 0.2, 0x96a3a1, undefined, 0.64],
        [-1.81, 2.39, 0.68, 1.84, 0.3, 0x8a4846, undefined, 0.62], [-1.81, 2.27, 0.48, 1.61, 0.2, 0xaab4b4, undefined, 0.64],
        [-1.07, 2.39, 0.68, 1.84, 0.28, 0x8a4846, undefined, 0.47], [-1.07, 2.27, 0.48, 1.61, 0.18, 0x5f6f72, undefined, 0.49],
        [-0.42, 2.39, 0.53, 1.83, 0.24, 0x8a4846, undefined, 0.27], [-0.42, 2.27, 0.33, 1.6, 0.14, 0x7f9298, undefined, 0.29]],
        slabs: [[-6.25, 0.05, 4.75, 4.75, 0, 0xd8b873, 0.25], [-6.6, 1.95, 0.16, 0.16, 0.45, 0x8a4846, 0.14],
        [-5, 0.5, 0.2, 0.17, 0.85, 0x8a4846, 0.85], [-4.5, 0.05, 3.2, 3.15, 0.25, 0xd8b873], [-3.75, -0.65, 3.2, 3.15, 0.45, 0xd8b873],
        [-3, -1.42, 3.2, 3.15, 0.6, 0xd8b873],
        [-5.75, -4.1, 4.15, 0.8, 0.04, 0x8a4846], [-5.65, -4.2, 4.07, 0.64, 0.05, 0x3c4044], [-0.5, 1.25, 4.3, 0.55, 0.04, 0x5f6f72],
        [-6.2, -6.1, 4.65, 4.5, 0.06, 0x5a3e38], [1.5, 1.6, 4.65, 4.5, 0.06, 0x5a3e38],
        [-9.35, -6.3, 4.75, 4.7, -4.9, 0xd8b873, 0.2], [-8.5, -7.5, 2.75, 2.1, -4.86, 0x7a3f34, 0.05],
        [-9.35, -6.3, 4.75, 2, -4, 0xe0cfa4, 0.95], [-8.75, -8.53, 2.75, 2.35, -4.25, 0xf0e8d2, 0.22],
        [-6.72, -6.5, 2.75, 2.35, -4.25, 0xf0e8d2, 0.22], [-9.35, -6.28, 0.4, 0.3, -4.15, 0xd8b873, 0.4],
        [-9.45, -6.28, 0.13, 0.1, -4.05, 0x8a4846, 0.5],
        [-8.55, -6.3, 4.85, 0.61, -1.2, 0xe6dcc0, 0.42], [-8.55, -6.3, 4.85, 0.82, -1.6, 0xe6dcc0, 0.42],
        [-8.55, -6.3, 4.85, 1.04, -2, 0xe6dcc0, 0.42], [-8.55, -6.3, 4.85, 1.25, -2.4, 0xe6dcc0, 0.42],
        [-8.55, -6.3, 4.85, 1.46, -2.8, 0xe6dcc0, 0.42], [-8.55, -6.3, 4.85, 1.67, -3.2, 0xe6dcc0, 0.42],
        [-8.55, -6.3, 4.85, 1.89, -3.6, 0xe6dcc0, 0.42], [-8.55, -6.3, 4.85, 2.1, -4, 0xe6dcc0, 0.42],
        [-8.8, -8.56, 4.75, 2.8, -3.72, 0xece2c8, 0.38], [-8.8, -8.56, 4.75, 2.6, -3.35, 0xece2c8, 0.38],
        [-8.8, -8.56, 4.75, 2.4, -2.97, 0xece2c8, 0.38], [-8.8, -8.56, 4.75, 2.2, -2.6, 0xece2c8, 0.38],
        [-8.8, -8.56, 4.75, 2, -2.22, 0xece2c8, 0.38], [-8.8, -8.56, 4.75, 1.8, -1.85, 0xece2c8, 0.38],
        [-8.8, -8.56, 4.75, 1.6, -1.48, 0xece2c8, 0.38], [-8.8, -8.56, 4.75, 1.4, -1.1, 0xece2c8, 0.38],
        [-10.95, -6.25, 4.75, 5.5, -6.67, 0xd8b873, 0.25], [-10.5, -9.38, 2.05, 1.65, -6.64, 0x8a4846, 0.05],
        [-10.36, -9.52, 1.91, 1.37, -6.62, 0x6f7f84, 0.05], [-10.95, -9.36, 2.8, 0.08, -6.64, 0x8a4846, 0.05]],
      discs: [[-2.25, 0.63, 0.44, 0.34, 0.82, 0x8c7a66, 0x5a4438], [-2.25, 0.63, 0.24, 0.17, 0.85, 0xd9d2c2]],
      hedges: [[-4.3, -2.3, 1.3, 1.2]], plants: [-5.9, -5.2] }, 1, 1)],
    [-6850.94,
      box({ wall: 0xd8b873, trim: 0x8a4846, door: 0xd8b873, garage: false, blank: 1, bare: true, cut: [-3.6, 0.78], fascia: 0x8a4846,
        tile: 0x7d7c76, end: 0xd8b873, rake: 0x8a4846, slopes: [[-0.45, 0.82, 2.25, -0.8, 8], [3.62, 0, 2.25, -0.8, 8]],
      rounds: [[1.26, 2.8, 1.02, 1.62, 0.5, 0x6a4a34, undefined, 0.04], [1.26, 2.7, 0.78, 1.4, 0.38, 0xaab4b4, undefined, 0.06]],
      slabs: [[2.25, 3.62, 0.82, 0.84, 0.02, 0xd8b873, 0.25], [0, 3.7, 0.92, 0.08, 0.05, 0x6a4a34], [1.9, 2.4, 0.65, 0.01, 0.06, 0x5a4a3c],
        [1.9, 2.4, 0.64, 0.04, 0.06, 0x5a4a3c], [1.91, 2.39, 0.6, 0.04, 0.06, 0x5a4a3c], [1.92, 2.38, 0.57, 0.04, 0.06, 0x5a4a3c],
        [1.93, 2.37, 0.53, 0.04, 0.06, 0x5a4a3c], [1.95, 2.35, 0.49, 0.04, 0.06, 0x5a4a3c], [1.97, 2.33, 0.46, 0.04, 0.06, 0x5a4a3c],
        [1.99, 2.31, 0.42, 0.04, 0.06, 0x5a4a3c], [2.01, 2.29, 0.38, 0.04, 0.06, 0x5a4a3c], [2.04, 2.26, 0.35, 0.04, 0.06, 0x5a4a3c],
        [2.07, 2.23, 0.31, 0.04, 0.06, 0x5a4a3c], [2.1, 2.2, 0.27, 0.04, 0.06, 0x5a4a3c], [2.13, 2.17, 0.24, 0.04, 0.06, 0x5a4a3c]] }, 1,
        1)],
    [-6851.67,
      box({ wall: 0xd8b873, trim: 0x8a4846, door: 0xd8b873, garage: false, blank: 1, bare: true, drop: 6.3, fascia: 0x8a4846,
        tile: 0x7d7c76, end: 0xd8b873, rake: 0x8a4846,
        slopes: [[0.45, -5.48, -2.25, -7.1, 0.3, 0.32], [-3.62, -6.3, -2.25, -7.1, 0.3, 0.32]],
      slabs: [[-3.62, 0, -0.8, 4.7, 0.32, 0xd8b873, 0.25], [-6.67, -3.6, -0.8, 5.5, 0.32, 0xd8b873, 0.25],
        [-3.62, -2.25, -5.48, 0.84, 0.32, 0xd8b873, 0.25], [-4, 0.05, -5.38, 0.09, 0.36, 0x8a4846],
        [-6.67, -4.9, -0.8, 4.7, 3.35, 0xd8b873, 0.2], [-4.4, -1.2, -0.8, 2, 2.95, 0xe6d7b0, 0.02]],
      discs: [[-2.2, 6.1, 0.2, 0.2, 0.37, 0xc9a860], [-5.75, 4.4, 0.16, 0.27, 3.38, 0x8f9a98, 0x8a4846]] }, 1, 1)],
    [-6850.66,
      box({ wall: 0xd8b873, trim: 0x8a4846, door: 0xd8b873, garage: false, blank: 1, bare: true, drop: 6.3, fascia: 0x8a4846,
        tile: 0x7d7c76, end: 0xd8b873, rake: 0x8a4846,
        slopes: [[-3.56, -5.5, -1.94, -6.48, 2.5, -5.4], [-0.33, -5.5, -1.94, -6.48, 2.5, -5.4]] }, 1, 1)],
    [-6858.76, low(0xd8b873, 7, 6.3)],
    [-6852.84, low(0xd8b873, 5, 6.3)],
    [-6850.01, low(0xd8b873, 3, 6.3)],
    [-6866.37, side(0xd8b873)],
  ],
  // 2921: white, a tall window of small panes under a boarded gable, a chimney with a gablet of its own, a balcony with turned balusters under a tiled roof, and a round turret at the entry on the side.
  '0026505': [
    [-6853.22,
      box({ wall: 0xe6e4df, trim: 0xc9cac8, door: 0xe6e4df, garage: false, blank: 1, bare: true, drop: 1.1, fascia: 0xe6e4df,
        tile: 0xa05a4a, end: 0xe6e4df, rake: 0x96463c, storey: 2.5, saddle: [0.4, 4.85, 6.3, 1.45, 0, false, -0.27],
      battens: [[2.29, 2.95, 0.33, 0xd0d1ce, 2.16, 1.59, 0.09], [2.29, 2.95, 0.33, 0xd0d1ce, 0.26, 0.29, 0.09]],
      slabs: [[-3.4, 4.71, 0.4, 1.5, -6.25, 0xe6e4df, 0.16], [0.5, 4.65, 0.1, 0.17, 0.05, 0xe6e4df],
        [0.03, 1.05, 4.3, 4.95, 0.04, 0xe6e4df, 0.9], [0.18, 0.9, -0.65, 0.3, 0.04, 0xe6e4df, 0.9],
        [0.35, 0.73, -0.95, 0.3, 0.04, 0xe6e4df, 0.9], [0.33, 0.75, -1.5, 0.22, -0.1, 0x3c3a3a, 0.5],
        [0.26, 0.82, -1.72, 0.1, -0.04, 0x3c3a3a, 0.62], [1.1, 4.15, -0.3, 0.03, 0.06, 0xbcbab4],
        [1.42, 3.85, -0.52, 0.03, 0.06, 0xbcbab4], [1.75, 3.5, -0.74, 0.03, 0.06, 0xbcbab4], [2.05, 3.2, -0.96, 0.03, 0.06, 0xbcbab4],
        [1.5, 1.98, 2.25, 1.77, 0.05, 0xd0d1ce], [1.59, 1.89, 2.16, 1.59, 0.07, 0x5d6668], [1.59, 1.89, 1.79, 0.05, 0.09, 0xd0d1ce, 0.03],
        [1.59, 1.89, 1.39, 0.05, 0.09, 0xd0d1ce, 0.03], [1.59, 1.89, 0.99, 0.05, 0.09, 0xd0d1ce, 0.03],
        [2.04, 3.2, 2.25, 1.77, 0.05, 0xd0d1ce], [2.13, 3.11, 2.16, 1.59, 0.07, 0x4a5356], [2.13, 3.11, 1.79, 0.05, 0.09, 0xd0d1ce, 0.03],
        [2.13, 3.11, 1.39, 0.05, 0.09, 0xd0d1ce, 0.03], [2.13, 3.11, 0.99, 0.05, 0.09, 0xd0d1ce, 0.03],
        [3.24, 3.7, 2.25, 1.77, 0.05, 0xd0d1ce], [3.33, 3.61, 2.16, 1.59, 0.07, 0x5d6668], [3.33, 3.61, 1.79, 0.05, 0.09, 0xd0d1ce, 0.03],
        [3.33, 3.61, 1.39, 0.05, 0.09, 0xd0d1ce, 0.03], [3.33, 3.61, 0.99, 0.05, 0.09, 0xd0d1ce, 0.03],
        [1.5, 1.98, 0.35, 0.47, 0.05, 0xd0d1ce], [1.59, 1.89, 0.26, 0.29, 0.07, 0x5d6668], [2.04, 3.2, 0.35, 0.47, 0.05, 0xd0d1ce],
        [2.13, 3.11, 0.26, 0.29, 0.07, 0x4a5356], [3.24, 3.7, 0.35, 0.47, 0.05, 0xd0d1ce], [3.33, 3.61, 0.26, 0.29, 0.07, 0x5d6668],
        [1.9, 3.35, 4.1, 1.12, 0.04, 0xd0d1ce], [2, 2.56, 4.05, 0.97, 0.06, 0x5d7a80], [2.7, 3.25, 4.05, 0.97, 0.06, 0x46555c],
        [4.3, 4.55, 2.8, 0.1, 0.05, 0x3a3a3c],
        [4.72, 5.35, 4.6, 0.59, 0.1, 0x8f4740, 0.32], [4.72, 5.35, 4.6, 0.78, -0.2, 0x8f4740, 0.32],
        [4.72, 5.35, 4.6, 0.97, -0.5, 0x8f4740, 0.32], [4.72, 5.35, 4.6, 1.16, -0.8, 0x8f4740, 0.32],
        [4.72, 5.35, 4.6, 1.34, -1.1, 0x8f4740, 0.32], [4.72, 5.35, 4.6, 1.53, -1.4, 0x8f4740, 0.32],
        [4.72, 5.35, 4.6, 1.72, -1.7, 0x8f4740, 0.32], [4.72, 5.35, 4.6, 1.91, -2, 0x8f4740, 0.32],
        [4.72, 5.35, 4.6, 2.1, -2.3, 0x8f4740, 0.32], [4.66, 5.9, 4.5, 2, -2.6, 0xb9b6ae, 3.4], [5.35, 5.58, 4.5, 1.5, 0.1, 0xe6e4df, 0.4],
        [5.35, 5.58, 4.5, 1.7, -0.29, 0xe6e4df, 0.4], [5.35, 5.58, 4.5, 1.9, -0.67, 0xe6e4df, 0.4],
        [5.35, 5.58, 4.5, 2.1, -1.06, 0xe6e4df, 0.4], [5.35, 5.58, 4.5, 2.3, -1.44, 0xe6e4df, 0.4],
        [5.35, 5.58, 4.5, 2.5, -1.83, 0xe6e4df, 0.4], [5.35, 5.58, 4.5, 2.7, -2.21, 0xe6e4df, 0.4],
        [-4.8, -1.2, 4.7, 1.05, 0.1, 0xe6e4df, 0.25], [-4.85, -1.15, 3.65, 0.25, 0.15, 0xa05a4a, 0.35]],
      discs: [[0.53, 0.78, 0.12, 0.14, 0.06, 0xa9aaa6, 0x8a8a86], [0.53, 0.48, 0.12, 0.14, 0.06, 0xa9aaa6, 0x8a8a86]],
      struts: [[-0.02, -0.55, 0.53, -1.45, 0.08, 0x96463c, 0.14], [0.53, -1.45, 1.1, -0.55, 0.08, 0x96463c, 0.14],
        [0.05, 1.05, 0.5, 0.62, 0.1, 0xa05a4a, 0.14]] }, 1, 1)],
    [-6856.99,
      box({ wall: 0xe6e4df, trim: 0xc9cac8, door: 0xe6e4df, garage: false, blank: 1, bare: true, drop: 1.25, fascia: 0xe6e4df,
        tile: 0xa05a4a, storey: 2.35, mansards: [[-0.3, 4.6, 0, 0.95, 1.2, 0.4, 4.2, 1]],
      battens: [[3.78, 3.87, 0.08, 0xe6e4df, 2.06, 1.67, 0.09]],
      slabs: [[0.4, 4.25, 1.6, 1.47, 0.03, 0xb4b6b4], [2.35, 3.6, 2.25, 1.95, 0.05, 0x3c3a38], [3.65, 4, 2.15, 1.85, 0.05, 0xe6e4df],
        [3.74, 3.91, 2.06, 1.67, 0.07, 0x7f8c90], [3.74, 3.91, 1.67, 0.05, 0.09, 0xe6e4df, 0.03],
        [3.74, 3.91, 1.25, 0.05, 0.09, 0xe6e4df, 0.03], [3.74, 3.91, 0.83, 0.05, 0.09, 0xe6e4df, 0.03],
        [0.27, 0.41, 2.25, 2.22, 0.35, 0xe6e4df, 0.14], [0.75, 0.87, 1.65, 1.6, 0.1, 0xe6e4df, 0.1],
        [0.25, 4.3, 2.43, 0.13, 0.4, 0xe6e4df], [0.38, 0.53, 2.3, 0.6, 0.38, 0xe9e9e6, 0.12], [0.68, 0.83, 2.3, 0.6, 0.38, 0xe9e9e6, 0.12],
        [0.98, 1.13, 2.3, 0.6, 0.38, 0xe9e9e6, 0.12], [1.29, 1.44, 2.3, 0.6, 0.38, 0xe9e9e6, 0.12],
        [1.59, 1.74, 2.3, 0.6, 0.38, 0xe9e9e6, 0.12], [1.9, 2.05, 2.3, 0.6, 0.38, 0xe9e9e6, 0.12],
        [2.2, 2.35, 2.3, 0.6, 0.38, 0xe9e9e6, 0.12], [2.5, 2.65, 2.3, 0.6, 0.38, 0xe9e9e6, 0.12],
        [2.81, 2.96, 2.3, 0.6, 0.38, 0xe9e9e6, 0.12], [3.11, 3.26, 2.3, 0.6, 0.38, 0xe9e9e6, 0.12],
        [3.42, 3.57, 2.3, 0.6, 0.38, 0xe9e9e6, 0.12], [3.72, 3.87, 2.3, 0.6, 0.38, 0xe9e9e6, 0.12],
        [4.02, 4.17, 2.3, 0.6, 0.38, 0xe9e9e6, 0.12], [0.25, 4.3, 1.69, 0.12, 0.42, 0xe6e4df, 0.16],
        [0.55, 3.5, 4.15, 1.72, 0.05, 0xc6c4bd], [0.6, 3.5, 2.6, 0.03, 0.06, 0xb2b0a8], [0.6, 3.5, 2.9, 0.03, 0.06, 0xb2b0a8],
        [0.6, 3.5, 3.2, 0.03, 0.06, 0xb2b0a8], [0.6, 3.5, 3.5, 0.03, 0.06, 0xb2b0a8], [0.6, 3.5, 3.8, 0.03, 0.06, 0xb2b0a8],
        [0.6, 3.5, 4.1, 0.03, 0.06, 0xb2b0a8], [3.5, 4.25, 4.15, 1.45, 0.06, 0x2c2826]], hedges: [[0.1, 1.5, 0.8, 1.7]] }, 1, 1)],
    [-6858.91,
      box({ wall: 0xe6e4df, trim: 0xc9cac8, door: 0xe6e4df, garage: false, blank: 1, bare: true, tile: 0xa05a4a,
        turrets: [[1.2, -0.15, 1.35, -0.1, 0.75, 0xe6e4df, [0.45, 3.3, 1.9]]],
        struts: [[1.2, -0.8, 1.2, -1.7, -0.15, 0x2f2c2c, 0.05], [0.95, -1.35, 1.45, -1.35, -0.15, 0x2f2c2c, 0.05]] }, 1, 1)],
    [-6852.72, low(0xe6e4df, 8, 1.1)],
    [-6856.52, low(0xe6e4df, 5, 1.1)],
    [-6859.58, low(0xe6e4df, 4, 1.25)],
    [-6875.7, side(0xe6e4df)],
    [-6859.45, side(0xe6e4df)],
  ],
  // 2929: white, a wide uneven gable on dark timbers over a large window and the porch, and a wing with a corner window that overhangs the garden.
  '0024955': [
    [-6854.52,
      box({ wall: 0xe8e7e3, trim: 0xc9cac8, door: 0xe8e7e3, garage: false, blank: 1, bare: true, drop: 0.85, fascia: 0xe8e7e3,
        tile: 0xa05a4a, end: 0xe8e7e3, rake: 0x96463c, storey: 1.95, slopes: [[0.15, 0.05, 4.1, -1.95, 12], [6.35, -0.45, 4.1, -1.95, 12]],
      slabs: [[-4.49, 6.23, 0.15, 1, -11.9, 0xe8e7e3, 0.16], [1.3, 6.3, 0.05, 0.58, 0, 0xe8e7e3, 0.3],
        [2.9, 5.2, -0.7, 0.25, 0.12, 0x3c3436], [0.35, 1.95, 1.85, 1.75, 0.04, 0xb4b0a8], [0.9, 1.78, 1.85, 1.52, 0.06, 0x5a3a32],
        [0.35, 1.95, 0.3, 0.23, 0.1, 0xd8d2c8], [1.95, 2.12, 1.85, 2.2, 0.1, 0xe8e7e3],
        [2.78, 5.2, 1.85, 2.55, 0.05, 0xd6d6d2], [2.9, 3.18, 1.25, 1.3, 0.07, 0x3d4143], [3.44, 4.58, 1.25, 1.3, 0.07, 0x33373a],
        [4.8, 5.1, 1.25, 1.3, 0.07, 0x3d4143], [2.9, 3.18, -0.2, 0.23, 0.07, 0x6f7f84], [3.44, 4.58, -0.2, 0.43, 0.07, 0x6f7f84],
        [4.8, 5.1, -0.2, 0.23, 0.07, 0x6f7f84], [3.44, 4.58, 1.77, 0.47, 0.07, 0xc8b9a8], [2.9, 3.18, 1.77, 0.47, 0.07, 0xa8aaa6],
        [4.8, 5.1, 1.77, 0.47, 0.07, 0xa8aaa6], [2.7, 5.5, 1.99, 0.14, 0.3, 0xa79f95],
        [0.55, 1.9, 3.75, 1.9, 0.78, 0x9a8f86, 0.3], [0.55, 1.9, 3.75, 1.69, 1.06, 0x9a8f86, 0.3],
        [0.55, 1.9, 3.75, 1.47, 1.34, 0x9a8f86, 0.3], [0.55, 1.9, 3.75, 1.26, 1.62, 0x9a8f86, 0.3],
        [0.55, 1.9, 3.75, 1.04, 1.9, 0x9a8f86, 0.3], [0.55, 1.9, 3.75, 0.83, 2.18, 0x9a8f86, 0.3],
        [0.55, 1.9, 3.75, 0.61, 2.46, 0x9a8f86, 0.3], [0.5, 1.95, 3.75, 1.9, 0.5, 0x9a8f86], [5.35, 5.85, -1.05, 0.7, -0.6, 0xe8e7e3, 0.6],
        [5.45, 5.75, -1.75, 0.15, -0.7, 0x5a5c5c, 0.4]],
      struts: [[1.9, -0.43, 2.95, -0.87, 0.14, 0x3c3436, 0.2], [5.15, -0.87, 6.25, -0.37, 0.14, 0x3c3436, 0.2]],
      hedges: [[0.9, 2.6, 2.2, 1.4], [3.1, 4.9, 0.7, 0.9], [5, 6.5, 0.8, 1.5]] }, 1, 1)],
    [-6859.02,
      box({ wall: 0xe8e7e3, trim: 0xc9cac8, door: 0xe8e7e3, garage: false, blank: 1, bare: true, fascia: 0xe8e7e3, tile: 0xa05a4a,
        storey: 2.95, mansards: [[-0.45, 4.2, 0, 0.95, 1.3, 0.75, 7.7, 1]],
      battens: [[0.65, 1.52, 0.29, 0xe9e9e6, 2.01, 1.77, 0.48], [3.29, 3.5, 0.21, 0xe9e9e6, 1.66, 1.07, 0.45]],
      slabs: [[0.15, 3.8, 2.95, 2.95, 0.4, 0xe8e7e3], [0.42, 1.75, 2.1, 1.95, 0.45, 0xe9e9e6], [0.51, 1.66, 2.01, 1.77, 0.47, 0x6b7578],
        [0.51, 1.66, 1.59, 0.05, 0.48, 0xe9e9e6, 0.03], [0.51, 1.66, 1.15, 0.05, 0.48, 0xe9e9e6, 0.03],
        [0.51, 1.66, 0.71, 0.05, 0.48, 0xe9e9e6, 0.03], [0.3, 1.85, 2.22, 0.12, 0.55, 0xe9e9e6], [3.1, 3.7, 1.75, 1.25, 0.42, 0xe9e9e6],
        [3.19, 3.61, 1.66, 1.07, 0.44, 0x59646a], [3.19, 3.61, 1.15, 0.05, 0.45, 0xe9e9e6, 0.03], [0.23, 0.37, 3.1, 0.15, 0.36, 0x3c3436],
        [1.1, 1.24, 3.1, 0.15, 0.36, 0x3c3436], [1.96, 2.1, 3.1, 0.15, 0.36, 0x3c3436], [2.83, 2.97, 3.1, 0.15, 0.36, 0x3c3436]],
        hedges: [[-0.3, 1.1, 1, 1.1]] }, 1, 1)],
    [-6858.84, low(0xe8e7e3, 6, 0.9)],
    [-6853.84, low(0xe8e7e3, -12, 0.4)],
    [-6876.49, side(0xe8e7e3)],
    [-6864.35, side(0xe8e7e3)],
  ],
  // 2935: ochre plaster, two storeys. A gable over a tall arched window stands before a round entry tower and a tiled wing, and the upper storey is set back with a gable of its own, a tiled eave and a chimney at the corner.
  '0032206': [
    [-6855.44,
      box({ wall: 0xd4aa78, trim: 0xe6dfd0, door: 0xd4aa78, garage: false, blank: 1, bare: true, drop: 3.95, fascia: 0x7a4238,
        tile: 0xa8604c, end: 0xd4aa78, rake: 0x96463c, storey: 2.85, saddle: [0.3, 4.95, 7.5, 1.4, 0, false, -0.27],
        mansards: [[-1.3, 4, -3.6, 0.85, 0.9, -7.05, 14]], turrets: [[-1.15, -2.4, 1.15, -1.3, 0.55, 0xd4aa78, [0.55, 2.95, 1.1]]],
      rounds: [[2.6, 2.65, 2.3, 2.45, 1.1, 0xe6dfd0, undefined, 0.05], [2.6, 2.55, 2.04, 2.22, 1, 0xa9b4b8, undefined, 0.07],
        [2.62, 2.55, 0.95, 2.2, 0.35, 0x2c2c30, undefined, 0.08], [0.15, -2.15, 1.74, 1.4, 0.75, 0xe6dfd0, undefined, -7.36],
        [0.15, -2.85, 1.5, 0.58, 0.55, 0xd4aa78, undefined, -7.34], [3.1, -1.65, 1.53, 1.9, 0.68, 0xe6dfd0, undefined, -7.36],
        [3.1, -2.85, 1.29, 0.58, 0.5, 0xd4aa78, undefined, -7.34]],
        slabs: [[-5.75, 4.95, 0.35, 4.2, -7.4, 0xd4aa78, 0.3], [0.35, 4.85, 0.1, 0.17, 0.05, 0xd4aa78],
        [2.08, 2.16, 2.55, 2.1, 0.1, 0xe6dfd0], [3.1, 3.18, 2.55, 2.1, 0.1, 0xe6dfd0], [1.3, 3.8, 2.8, 0.15, 0.14, 0xe6dfd0],
        [0.02, 1.25, 4.65, 3.38, 0.25, 0xd4aa78], [-0.03, 1.3, 1.27, 0.27, 0.36, 0xa05a4a], [0.4, 0.65, 3, 0.2, 0.27, 0xb9966a],
        [3.85, 4.9, 0.85, 5.7, -7, 0xd4aa78, 0.9], [3.78, 4.97, -4.85, 0.22, -6.95, 0xe0c49a, 1],
        [4.2, 4.6, -5.07, 0.38, -7.2, 0x8d8a86, 0.4], [-0.6, 0.9, -2.25, 0.7, -7.33, 0x6f8496, 0.05],
        [0.12, 0.18, -2.25, 0.7, -7.31, 0xe6dfd0, 0.05], [2.46, 3.75, -1.75, 1.2, -7.33, 0x6f8496, 0.05],
        [3.07, 3.13, -1.75, 1.2, -7.31, 0xe6dfd0, 0.05]],
      struts: [[3.85, 0.63, 4.95, 1.35, 0.12, 0xa05a4a, 0.18]], hedges: [[1.2, 3.8, 0.5, 2], [-0.3, 4.8, 1.5, 0.9]] }, 1, 1)],
    [-6857.76,
      box({ wall: 0xd4aa78, trim: 0xe6dfd0, door: 0xd4aa78, garage: false, blank: 1, bare: true, drop: 4.25, fascia: 0x7a4238,
        tile: 0xa8604c, end: 0xd4aa78, rake: 0x96463c, storey: 2.55, saddle: [0.05, 4.75, 6, 1.85, -4, false, -5.85],
        mansards: [[-0.3, 4.4, 0, 1.3, 1.9, 0.35, 5.4, 1]],
      battens: [[3, 4.4, 0.14, 0x2f2c2c, 2.55, 0.65, 1.85]],
      rounds: [[2.45, -4.45, 1.4, 0.8, 0.7, 0xe6dfd0, undefined, -5.53], [2.45, -4.57, 1.1, 0.53, 0.5, 0x6b6a66, undefined, -5.51],
        [1.67, -2.45, 2.07, 1.55, 0.9, 0xe6dfd0, undefined, -5.53], [1.67, -3.15, 1.83, 0.72, 0.7, 0xd4aa78, undefined, -5.51],
        [2.75, 2.4, 1.5, 2.05, 0.65, 0xe6dfd0, undefined, 0.05], [2.75, 2.3, 1.24, 1.83, 0.55, 0xa4b0b4, undefined, 0.07]],
        slabs: [[0.1, 4.6, -3.85, 0.4, -5.55, 0xd4aa78, 0.3], [0.75, 2.58, -2.55, 0.75, -5.5, 0x6f8496, 0.05],
        [1.33, 1.39, -2.55, 0.75, -5.48, 0xe6dfd0, 0.05], [1.94, 2, -2.55, 0.75, -5.48, 0xe6dfd0, 0.05],
        [1.9, 3.6, 2.5, 0.12, 0.12, 0xe6dfd0], [3, 4.5, 3.45, 0.9, 1.9, 0x9a5a44], [1.4, 2.9, 4.55, 1.9, 1.3, 0x9a5a44, 0.32],
        [1.4, 2.9, 4.55, 1.65, 1.6, 0x9a5a44, 0.32], [1.4, 2.9, 4.55, 1.4, 1.9, 0x9a5a44, 0.32],
        [1.4, 2.9, 4.55, 1.15, 2.2, 0x9a5a44, 0.32], [1.4, 2.9, 4.55, 0.9, 2.5, 0x9a5a44, 0.32],
        [1.4, 2.9, 4.55, 0.65, 2.8, 0x9a5a44, 0.32]], hedges: [[-0.2, 1.3, 1, 1.5]] }, 1, 1)],
    [-6854.96,
      box({ wall: 0xd4aa78, trim: 0xe6dfd0, door: 0xd4aa78, garage: false, blank: 1, bare: true, cut: [-7.4, 3.95],
        slabs: [[3.05, 3.8, 6.2, 1.35, 0.05, 0xe6dfd0], [3.14, 3.71, 6.11, 1.17, 0.07, 0x59646a], [9.5, 10.2, 2.7, 1.4, 0.05, 0xe6dfd0],
        [9.59, 10.11, 2.61, 1.22, 0.07, 0x59646a], [9.59, 10.11, 2.03, 0.05, 0.09, 0xe6dfd0, 0.03]] }, 1, 1)],
    [-6872.68, low(0xd4aa78, 5.65, 4.25)],
    [-6857.22, low(0xd4aa78, 3, 4.25)],
    [-6856.28, low(0xd4aa78, 2, 4.25)],
  ],
  // 2939: cream with white timbers under brown shingles, a box of six windows before a steep gable, a chimney edged in stone, and a gablet with four-leaved panels over the wing.
  '0024971': [
    [-6855.3,
      box({ wall: 0xdbd0bc, trim: 0xeeeeea, door: 0xdbd0bc, garage: false, blank: 1, bare: true, fascia: 0xeeeeea, tile: 0x6b5048,
        end: 0xdbd0bc, rake: 0xeeeeea, storey: 3.05, saddle: [-0.65, 3.05, 12, 1.95, 0, false, -0.3],
        mansards: [[-0.1, 3.45, 0, 0.65, 1, 0.8, 0.7]],
      battens: [[0.6, 0.88, 0.27, 0xeeeeea, 0.83, 0.49, 0.49], [1.53, 1.82, 0.28, 0xeeeeea, 0.83, 0.49, 0.49],
        [2.48, 2.77, 0.29, 0xeeeeea, 0.83, 0.49, 0.49], [0.6, 0.88, 0.27, 0xeeeeea, 2.26, 1.12, 0.49],
        [1.53, 1.82, 0.28, 0xeeeeea, 2.26, 1.12, 0.49], [2.48, 2.77, 0.29, 0xeeeeea, 2.26, 1.12, 0.49]],
      slabs: [[0.02, 3.3, 3.05, 3.03, 0.45, 0xeeeeea], [0.38, 1.1, 0.92, 0.67, 0.46, 0xeeeeea], [0.47, 1.01, 0.83, 0.49, 0.48, 0x7f8e92],
        [1.3, 2.05, 0.92, 0.67, 0.46, 0xeeeeea], [1.39, 1.96, 0.83, 0.49, 0.48, 0x59646a], [2.25, 3, 0.92, 0.67, 0.46, 0xeeeeea],
        [2.34, 2.91, 0.83, 0.49, 0.48, 0x7f8e92], [0.38, 1.1, 2.35, 1.3, 0.46, 0xeeeeea], [0.47, 1.01, 2.26, 1.12, 0.48, 0x8d9a98],
        [0.47, 1.01, 1.91, 0.05, 0.49, 0xeeeeea, 0.03], [0.47, 1.01, 1.54, 0.05, 0.49, 0xeeeeea, 0.03],
        [1.3, 2.05, 2.35, 1.3, 0.46, 0xeeeeea], [1.39, 1.96, 2.26, 1.12, 0.48, 0x454e52], [1.39, 1.96, 1.91, 0.05, 0.49, 0xeeeeea, 0.03],
        [1.39, 1.96, 1.54, 0.05, 0.49, 0xeeeeea, 0.03], [2.25, 3, 2.35, 1.3, 0.46, 0xeeeeea], [2.34, 2.91, 2.26, 1.12, 0.48, 0x8d9a98],
        [2.34, 2.91, 1.91, 0.05, 0.49, 0xeeeeea, 0.03], [2.34, 2.91, 1.54, 0.05, 0.49, 0xeeeeea, 0.03],
        [0.4, 1.1, 2.9, 0.35, 0.47, 0xdbd0bc], [1.3, 2.05, 2.9, 0.35, 0.47, 0xdbd0bc], [2.25, 2.98, 2.9, 0.35, 0.47, 0xdbd0bc],
        [0.58, 0.68, -0.2, 0.95, -0.2, 0xeeeeea, 0.1], [1.75, 1.85, -0.2, 0.95, -0.2, 0xeeeeea, 0.1],
        [1.02, 1.36, -0.7, 0.68, -0.2, 0xeeeeea, 0.1], [1.1, 1.28, -0.77, 0.53, -0.18, 0x8a8c8a, 0.1],
        [1.55, 1.9, 4, 0.85, 0.05, 0xeeeeea], [1.63, 1.82, 3.92, 0.67, 0.06, 0x8d9a98],
        [-0.95, 0.02, 4.5, 5.5, 0.1, 0xdbd0bc, 0.9], [-0.85, -0.02, -1, 0.6, 0.05, 0xe4dccb, 0.8],
        [-0.6, -0.15, -1.6, 0.1, 0, 0x5a4a44, 0.5], [-0.95, -0.53, 3.3, 0.32, 0.13, 0xa08c74], [-0.95, -0.69, 2.96, 0.26, 0.13, 0x8c765f],
        [-0.95, -0.45, 2.68, 0.38, 0.13, 0xb39f86], [-0.95, -0.65, 2.28, 0.28, 0.13, 0xa08c74], [-0.95, -0.59, 1.98, 0.32, 0.13, 0x8c765f],
        [-0.95, -0.53, 1.64, 0.26, 0.13, 0xb39f86], [-0.95, -0.69, 1.36, 0.38, 0.13, 0xa08c74], [-0.95, -0.45, 0.96, 0.28, 0.13, 0x8c765f],
        [-0.95, -0.65, 0.66, 0.32, 0.13, 0xb39f86], [-0.95, -0.59, 0.32, 0.26, 0.13, 0xa08c74], [-0.95, -0.53, 0.04, 0.38, 0.13, 0x8c765f],
        [-0.95, -0.69, -0.36, 0.28, 0.13, 0xb39f86], [-0.95, -0.45, -0.66, 0.32, 0.13, 0xa08c74], [-0.4, 0.02, 2.7, 0.32, 0.13, 0x8c765f],
        [-0.24, 0.02, 2.36, 0.26, 0.13, 0xa08c74], [-0.48, 0.02, 2.08, 0.38, 0.13, 0x8c765f], [-0.28, 0.02, 1.68, 0.28, 0.13, 0xa08c74],
        [-0.34, 0.02, 1.38, 0.32, 0.13, 0x8c765f], [-0.4, 0.02, 1.04, 0.26, 0.13, 0xa08c74], [-0.24, 0.02, 0.76, 0.38, 0.13, 0x8c765f],
        [-0.48, 0.02, 0.36, 0.28, 0.13, 0xa08c74], [-0.28, 0.02, 0.06, 0.32, 0.13, 0x8c765f], [-0.34, 0.02, -0.28, 0.26, 0.13, 0xa08c74],
        [-0.4, 0.02, -0.56, 0.34, 0.13, 0x8c765f]], hedges: [[-0.5, 0.4, 0.6, 1.8]], plants: [1, 1.7, 2.4] }, 1, 1)],
    [-6858.96,
      box({ wall: 0xdbd0bc, trim: 0xeeeeea, door: 0xdbd0bc, garage: false, blank: 1, bare: true, drop: 0.3, fascia: 0xeeeeea,
        tile: 0x6b5048, end: 0xdbd0bc, rake: 0xeeeeea, storey: 2.75, saddle: [0.1, 6, 5, 2.25, 0, true], peak: [2.45, 2.2, 1.55],
      battens: [[1.76, 2.09, 0.34, 0xeeeeea, 1.36, 1.07, 0.1], [2.79, 3.1, 0.31, 0xeeeeea, 1.36, 1.07, 0.1]],
      slabs: [[0.1, 6, 0.16, 0.16, 0.1, 0xeeeeea], [1.45, 3.45, 0.05, 0.55, 0.38, 0xeeeeea, 0.38], [1.35, 3.5, 1.6, 1.5, 0.05, 0xeeeeea],
        [1.5, 2.35, 1.45, 1.25, 0.06, 0xeeeeea], [1.59, 2.26, 1.36, 1.07, 0.08, 0x59646a], [1.59, 2.26, 1.03, 0.05, 0.1, 0xeeeeea, 0.03],
        [1.59, 2.26, 0.67, 0.05, 0.1, 0xeeeeea, 0.03], [2.55, 3.35, 1.45, 1.25, 0.06, 0xeeeeea], [2.64, 3.26, 1.36, 1.07, 0.08, 0x59646a],
        [2.64, 3.26, 1.03, 0.05, 0.1, 0xeeeeea, 0.03], [2.64, 3.26, 0.67, 0.05, 0.1, 0xeeeeea, 0.03],
        [3.95, 4.08, 2.6, 2.5, 0.6, 0xeeeeea, 0.13], [5.7, 5.85, 2.6, 2.5, 0.6, 0xeeeeea, 0.13], [4.1, 5.7, 2.6, 2.35, 0.04, 0x5d5148],
        [3.9, 5.9, 4.3, 1.7, 0.7, 0xb9ab95], [4.1, 5.6, 4.4, 1.8, 0.98, 0xa79a86, 0.3], [4.1, 5.6, 4.4, 1.57, 1.26, 0xa79a86, 0.3],
        [4.1, 5.6, 4.4, 1.33, 1.54, 0xa79a86, 0.3], [4.1, 5.6, 4.4, 1.1, 1.82, 0xa79a86, 0.3], [4.1, 5.6, 4.4, 0.87, 2.1, 0xa79a86, 0.3],
        [4.1, 5.6, 4.4, 0.63, 2.38, 0xa79a86, 0.3], [-0.3, 0.1, 4.3, 1.3, 2.4, 0xa89881, 0.4], [-0.3, 1.6, 4.3, 0.55, 2.4, 0xb5a58d, 0.4]],
      struts: [[2.45, -1.5, 2.45, -2.1, 0.4, 0xeeeeea, 0.1]], hedges: [[0.5, 3.6, 1.1, 3.2], [3.8, 5.6, 2.6, 2.6]],
      discs: [[1.85, 0.26, 0.17, 0.17, 0.4, 0xcfc5b2, 0xeeeeea], [2.45, 0.26, 0.17, 0.17, 0.4, 0xcfc5b2, 0xeeeeea],
        [3.05, 0.26, 0.17, 0.17, 0.4, 0xcfc5b2, 0xeeeeea]] }, 1, 1)],
    [-6854.95, side(0xdbd0bc)],
    [-6875.79, side(0xdbd0bc)],
  ],
  // 2945: pale plaster, a square tower with slots over a small iron balcony, a wide arched window behind an iron basket, and a tiled upper storey far back.
  '0031830': [
    [-6857.57,
      box({ wall: 0xe0d5c9, trim: 0xf0eeea, door: 0xe0d5c9, garage: false, blank: 1, bare: true, drop: 2.6, fascia: 0xe0d5c9,
        tile: 0xb05a42, end: 0xe0d5c9, rake: 0xa34f3c, storey: 3.35, saddle: [0.1, 4.95, 7.5, 1.4, 0, false, -0.27],
        mansards: [[-5.3, 5.05, -2.35, 0.4, 0.5, -6.95, 15], [-2, 0.75, -1.1, 0.6, 1.3, 0.25, 2.5]],
      battens: [[-1.35, -0.25, 0.13, 0x2f2c2c, 3.15, 0.7, 0.28], [1.3, 3.7, 0.12, 0xf0eeea, 2.7, 0.45, 0.22],
        [1.9, 3.7, 0.12, 0xf0eeea, 3.35, 0.7, 0.3], [2.28, 2.7, 0.1, 0xf0eeea, 4.45, 0.85, 0.1]],
      rounds: [[-0.7, 3.1, 0.9, 1.9, 0.2, 0xb87a55, undefined, 0], [2.48, 2.6, 2.4, 2.38, 1.05, 0xf0eeea, undefined, 0.05],
        [2.48, 2.55, 2.12, 2.2, 0.95, 0x8fa0a2, undefined, 0.07]],
        slabs: [[-4.96, 5.53, 0.4, 3, -7.3, 0xe0d5c9, 0.16], [0.2, 4.85, 0.1, 0.16, 0.05, 0xe0d5c9],
        [-1.82, 0.45, 5.3, 6.4, -0.02, 0xe0d5c9, 2.2], [-1.28, -1.04, 0.15, 1.05, 0, 0xa89c90, 0.1],
        [-0.44, -0.18, 0.15, 1.05, 0, 0xa89c90, 0.1], [-0.75, -0.28, 3.1, 1.75, 0.01, 0x8a5a3e, 0.1],
        [-1.45, -0.15, 3.32, 0.17, 0.3, 0xb06a5a, 0.35], [-1.4, -0.2, 2.48, 0.05, 0.28, 0x2f2c2c, 0.05],
        [0.08, 1.22, 1.3, 0.38, 0.34, 0xb05a42], [0.2, 0.3, 1.45, 0.15, 0.2, 0xe0d5c9], [0.47, 0.57, 1.45, 0.15, 0.2, 0xe0d5c9],
        [0.73, 0.83, 1.45, 0.15, 0.2, 0xe0d5c9], [1, 1.1, 1.45, 0.15, 0.2, 0xe0d5c9], [1.8, 1.92, 2.55, 1.95, 0.09, 0xf0eeea],
        [3, 3.12, 2.55, 1.95, 0.09, 0xf0eeea], [1.25, 3.72, 2.68, 0.12, 0.2, 0xf0eeea], [1.85, 3.75, 3.38, 0.06, 0.3, 0xf0eeea],
        [2.15, 2.82, 4.55, 1.05, 0.05, 0xf0eeea], [2.25, 2.72, 4.45, 0.85, 0.06, 0x46505a], [0.55, 0.72, 2.93, 0.08, 0.05, 0x3a3a3c]],
      struts: [[3.72, 1.18, 4.97, 1.85, 0.12, 0xb05a42, 0.18]],
      hedges: [[0.15, 1.3, 0.7, 2], [3, 3.9, 0.6, 1], [3.95, 4.9, 0.6, 1.1], [-0.8, 0.05, 1, 1.8], [-1.9, -1.1, 1, 1.5]] }, 1, 1)],
    [-6858.28, box({ wall: 0xe0d5c9, trim: 0xf0eeea, door: 0xe0d5c9, garage: false, blank: 1, bare: true, drop: 2.6 }, 1, 1)],
    [-6860.24,
      box({ wall: 0xe0d5c9, trim: 0xf0eeea, door: 0xe0d5c9, garage: false, blank: 1, bare: true, drop: 2.85, fascia: 0xe0d5c9,
        tile: 0xb05a42, storey: 3.1, mansards: [[-0.3, 3.4, 0, 1.35, 1.6, 0.35, 6, 1]],
        rounds: [[1.98, 2.4, 1.55, 2, 0.75, 0xf0eeea, undefined, 0.05], [2, 2.3, 1.3, 1.75, 0.68, 0xd2cac2, undefined, 0.02]],
        slabs: [[1.15, 2.5, 2.53, 0.13, 0.1, 0xf0eeea], [0.3, 1.6, 5.15, 1.9, 1.4, 0xa0524a, 0.32],
        [0.3, 1.6, 5.15, 1.69, 1.7, 0xa0524a, 0.32], [0.3, 1.6, 5.15, 1.47, 2, 0xa0524a, 0.32],
        [0.3, 1.6, 5.15, 1.26, 2.3, 0xa0524a, 0.32], [0.3, 1.6, 5.15, 1.04, 2.6, 0xa0524a, 0.32],
        [0.3, 1.6, 5.15, 0.83, 2.9, 0xa0524a, 0.32], [0.3, 1.6, 5.15, 0.61, 3.2, 0xa0524a, 0.32], [1.6, 3.6, 4.95, 1.7, 1.2, 0xa0524a]],
        hedges: [[0.1, 1.1, 1.4, 2.1]] }, 1, 1)],
    [-6859.87, low(0xe0d5c9, 3, 2.6)],
    [-6875.4, low(0xe0d5c9, 4.6, 2.85)],
    [-6857.56, low(0xe0d5c9, -7.3, 2.6)],
  ],
  // 2953 and 2955: grey with white timbers, a box of six windows under a half-timbered gable, a chimney edged in stone, a white porch with arched braces, and a gablet with four-leaved panels.
  '0024687': [
    [-6857.93,
      box({ wall: 0xb7bab6, trim: 0xf0f0ee, door: 0xb7bab6, garage: false, blank: 1, bare: true, fascia: 0xf0f0ee, tile: 0x7a6150,
        end: 0xb7bab6, rake: 0x5d6c82, storey: 3.15, saddle: [0.1, 3.5, 6, 1.6, 0, false, 0.05],
      battens: [[0.65, 0.92, 0.28, 0xf0f0ee, 0.78, 0.49, 0.36], [1.64, 1.89, 0.25, 0xf0f0ee, 0.78, 0.49, 0.36],
        [2.6, 2.88, 0.27, 0xf0f0ee, 0.78, 0.49, 0.36], [0.65, 0.92, 0.28, 0xf0f0ee, 2.31, 1.07, 0.36],
        [1.64, 1.89, 0.25, 0xf0f0ee, 2.31, 1.07, 0.36], [2.6, 2.88, 0.27, 0xf0f0ee, 2.31, 1.07, 0.36]],
      slabs: [[0.02, 3.5, 3.15, 3.15, 0.32, 0xf0f0ee], [0.2, 3.45, 3.15, 0.48, 0.33, 0xb7bab6], [0.05, 3.5, 0.15, 0.22, 0.45, 0xf0f0ee],
        [0.42, 1.15, 0.87, 0.67, 0.33, 0xf0f0ee], [0.51, 1.06, 0.78, 0.49, 0.35, 0x6f93a0], [1.42, 2.1, 0.87, 0.67, 0.33, 0xf0f0ee],
        [1.51, 2.01, 0.78, 0.49, 0.35, 0x6f93a0], [2.38, 3.1, 0.87, 0.67, 0.33, 0xf0f0ee], [2.47, 3.01, 0.78, 0.49, 0.35, 0x6f93a0],
        [0.42, 1.15, 2.4, 1.25, 0.33, 0xf0f0ee], [0.51, 1.06, 2.31, 1.07, 0.35, 0x4d5f55], [0.51, 1.06, 1.98, 0.05, 0.36, 0xf0f0ee, 0.03],
        [0.51, 1.06, 1.62, 0.05, 0.36, 0xf0f0ee, 0.03], [1.42, 2.1, 2.4, 1.25, 0.33, 0xf0f0ee], [1.51, 2.01, 2.31, 1.07, 0.35, 0x4d5f55],
        [1.51, 2.01, 1.98, 0.05, 0.36, 0xf0f0ee, 0.03], [1.51, 2.01, 1.62, 0.05, 0.36, 0xf0f0ee, 0.03],
        [2.38, 3.1, 2.4, 1.25, 0.33, 0xf0f0ee], [2.47, 3.01, 2.31, 1.07, 0.35, 0x46525a], [2.47, 3.01, 1.98, 0.05, 0.36, 0xf0f0ee, 0.03],
        [2.47, 3.01, 1.62, 0.05, 0.36, 0xf0f0ee, 0.03],
        [1.15, 1.3, -0.05, 0.8, 0.36, 0xf0f0ee], [2.25, 2.4, -0.05, 0.8, 0.36, 0xf0f0ee], [1.55, 2.03, -0.2, 0.93, 0.37, 0xf0f0ee],
        [1.67, 1.92, -0.32, 0.69, 0.39, 0xb7bab6], [0.8, 1.1, 4.35, 0.95, 0.05, 0x4a4f55], [2.2, 2.45, 3.8, 0.3, 0.12, 0x2f2c2c]],
        plants: [0.8, 1.7, 2.6] }, 1, 1)],
    [-6859.57,
      box({ wall: 0xb7bab6, trim: 0xf0f0ee, door: 0xb7bab6, garage: false, blank: 1, bare: true, fascia: 0xf0f0ee, tile: 0x7a6150,
        end: 0xb7bab6, rake: 0x5d6c82, storey: 3.04, saddle: [1.5, 5.3, 11, 2, -0.2, false, -0.4],
        mansards: [[-0.35, 2.1, 0.47, 0.35, 0.35, 0.35, 1.5]],
      slabs: [[1.93, 3.38, 4.78, 5.88, 0.12, 0xb7bab6, 0.9], [2.09, 3.25, -1.1, 1.01, 0.06, 0xd8d6ce, 0.8],
        [2.04, 3.3, -2.08, 0.11, 0.1, 0xc9c6bd, 0.9], [2.37, 2.65, -2.19, 0.37, -0.2, 0x7f90a0, 0.3],
        [2.77, 3.05, -2.19, 0.37, -0.2, 0x7f90a0, 0.3], [1.93, 2.35, 4.55, 0.32, 0.15, 0xb8917a], [1.93, 2.19, 4.21, 0.26, 0.15, 0xc9b39a],
        [1.93, 2.43, 3.93, 0.38, 0.15, 0xa5806c], [1.93, 2.23, 3.53, 0.28, 0.15, 0xb8917a], [1.93, 2.29, 3.23, 0.32, 0.15, 0xc9b39a],
        [1.93, 2.35, 2.89, 0.26, 0.15, 0xa5806c], [1.93, 2.19, 2.61, 0.38, 0.15, 0xb8917a], [1.93, 2.43, 2.21, 0.28, 0.15, 0xc9b39a],
        [1.93, 2.23, 1.91, 0.32, 0.15, 0xa5806c], [1.93, 2.29, 1.57, 0.26, 0.15, 0xb8917a], [1.93, 2.35, 1.29, 0.38, 0.15, 0xc9b39a],
        [1.93, 2.19, 0.89, 0.28, 0.15, 0xa5806c], [1.93, 2.43, 0.59, 0.32, 0.15, 0xb8917a], [1.93, 2.23, 0.25, 0.26, 0.15, 0xc9b39a],
        [1.93, 2.29, -0.03, 0.38, 0.15, 0xa5806c], [1.93, 2.35, -0.43, 0.28, 0.15, 0xb8917a], [1.93, 2.19, -0.73, 0.32, 0.15, 0xc9b39a],
        [2.96, 3.38, 4.55, 0.32, 0.15, 0xc9b39a], [3.12, 3.38, 4.21, 0.26, 0.15, 0xb8917a], [2.88, 3.38, 3.93, 0.38, 0.15, 0xc9b39a],
        [3.08, 3.38, 3.53, 0.28, 0.15, 0xb8917a], [3.02, 3.38, 3.23, 0.32, 0.15, 0xc9b39a], [2.96, 3.38, 2.89, 0.26, 0.15, 0xb8917a],
        [3.12, 3.38, 2.61, 0.38, 0.15, 0xc9b39a], [2.88, 3.38, 2.21, 0.28, 0.15, 0xb8917a], [3.08, 3.38, 1.91, 0.32, 0.15, 0xc9b39a],
        [3.02, 3.38, 1.57, 0.26, 0.15, 0xb8917a], [2.96, 3.38, 1.29, 0.38, 0.15, 0xc9b39a], [3.12, 3.38, 0.89, 0.28, 0.15, 0xb8917a],
        [2.88, 3.38, 0.59, 0.32, 0.15, 0xc9b39a], [3.08, 3.38, 0.25, 0.26, 0.15, 0xb8917a], [3.02, 3.38, -0.03, 0.38, 0.15, 0xc9b39a],
        [2.96, 3.38, -0.43, 0.28, 0.15, 0xb8917a], [3.12, 3.38, -0.73, 0.21, 0.15, 0xc9b39a],
        [0.02, 1.93, 2.99, 2.3, 0.04, 0x3c3638], [-0.2, 1.93, 4.89, 1.9, 0.9, 0xb7bab6], [-0.26, 1.98, 3.12, 0.16, 1, 0xc2aa92],
        [-0.2, -0.07, 2.99, 2.3, 0.9, 0xf0f0ee, 0.12], [0.41, 0.56, 2.99, 2.3, 0.95, 0xf0f0ee, 0.12],
        [1.87, 2.02, 2.99, 2.3, 0.95, 0xf0f0ee, 0.12], [-0.26, 2.04, 0.77, 0.19, 1, 0xf0f0ee, 0.16]],
      struts: [[0.53, 1.25, 0.97, 0.75, 0.9, 0xf0f0ee, 0.12], [1.93, 1.25, 1.48, 0.75, 0.9, 0xf0f0ee, 0.12],
        [-0.2, 0.63, 1.93, -0.09, 0.35, 0xf0f0ee, 0.14]] }, 1, 1)],
    [-6861.59,
      box({ wall: 0xb7bab6, trim: 0xf0f0ee, door: 0xb7bab6, garage: false, blank: 1, bare: true, drop: 0.3, fascia: 0xf0f0ee,
        tile: 0x7a6150, end: 0xb7bab6, rake: 0x5d6c82, storey: 2.7, saddle: [-0.1, 6, 5, 2.5, 0, true], peak: [2.3, 2.15, 1.5],
      battens: [[1.59, 1.88, 0.3, 0xf0f0ee, 1.64, 1.17, 0.1], [2.54, 2.85, 0.31, 0xf0f0ee, 1.64, 1.17, 0.1],
        [1.9, 4, 0.22, 0x2f2c2c, 3.65, 1, 1.1]],
      slabs: [[0, 3.9, 0.4, 0.15, 0.05, 0xf0f0ee], [1.2, 3.35, 0.3, 0.95, 0.37, 0xf0f0ee, 0.37], [1.42, 2.12, 0.17, 0.7, 0.38, 0xc9cdcb],
        [2.34, 3.04, 0.17, 0.7, 0.38, 0xc9cdcb], [1.2, 3.25, 1.92, 1.62, 0.05, 0xf0f0ee], [1.35, 2.12, 1.73, 1.35, 0.06, 0xf0f0ee],
        [1.44, 2.03, 1.64, 1.17, 0.08, 0x4d5f55], [1.44, 2.03, 1.27, 0.05, 0.1, 0xf0f0ee, 0.03],
        [1.44, 2.03, 0.88, 0.05, 0.1, 0xf0f0ee, 0.03], [2.3, 3.1, 1.73, 1.35, 0.06, 0xf0f0ee], [2.39, 3.01, 1.64, 1.17, 0.08, 0x4d5f55],
        [2.39, 3.01, 1.27, 0.05, 0.1, 0xf0f0ee, 0.03], [2.39, 3.01, 0.88, 0.05, 0.1, 0xf0f0ee, 0.03],
        [3.5, 4.2, 4.55, 1.9, 1.2, 0xd0bba2, 1.2], [3.26, 3.5, 4.55, 1.7, 1.2, 0xd0bba2, 1.2], [3.02, 3.26, 4.55, 1.5, 1.2, 0xd0bba2, 1.2],
        [2.79, 3.02, 4.55, 1.3, 1.2, 0xd0bba2, 1.2], [2.55, 2.79, 4.55, 1.1, 1.2, 0xd0bba2, 1.2],
        [2.31, 2.55, 4.55, 0.9, 1.2, 0xd0bba2, 1.2], [2.08, 2.31, 4.55, 0.7, 1.2, 0xd0bba2, 1.2],
        [1.84, 2.08, 4.55, 0.5, 1.2, 0xd0bba2, 1.2], [3.5, 4.2, 4.55, 1.55, 1.3, 0xb79a84, 0.18],
        [3.17, 3.5, 4.55, 1.39, 1.3, 0xb79a84, 0.18], [2.83, 3.17, 4.55, 1.14, 1.3, 0xb79a84, 0.18],
        [2.5, 2.83, 4.55, 0.88, 1.3, 0xb79a84, 0.18], [2.17, 2.5, 4.55, 0.62, 1.3, 0xb79a84, 0.18],
        [1.83, 2.17, 4.55, 0.36, 1.3, 0xb79a84, 0.18], [1.5, 1.83, 4.55, 0.1, 1.3, 0xb79a84, 0.18]],
      discs: [[1.77, 0.18, 0.26, 0.26, 0.4, 0xe3e5e3, 0x5d6c82], [2.69, 0.18, 0.26, 0.26, 0.4, 0xe3e5e3, 0x5d6c82]],
      struts: [[2.3, -1.35, 2.3, -1.95, 0.35, 0x5d6c82, 0.09], [4, 2.05, 1.9, 3.6, 1.15, 0x6a6e74, 0.05]], plants: [0.4, 1] }, 1, 1)],
    [-6857.52, side(0xb7bab6)],
    [-6878.21, side(0xb7bab6)],
  ],
  // 2959: taupe with red tiles, a round turret over the front door between a wing with an arched window behind iron and a gable over a three-part arch.
  '0031200': [
    [-6861.03,
      box({ wall: 0xbb9f86, trim: 0xe6e0d4, door: 0xbb9f86, garage: false, blank: 1, bare: true, fascia: 0x7a4238, tile: 0x9c4f42,
        end: 0xbb9f86, rake: 0x96463c, storey: 3.2, saddle: [6.55, 10.75, 8, 1.25, 0, false, -0.27],
        mansards: [[-0.2, 4.55, 0.15, 1.2, 1.6, 0.35, 6]], turrets: [[5.4, -0.7, 1.25, -0.65, 0.75, 0xbb9f86]],
      battens: [[1.45, 3.1, 0.13, 0x2f2c2c, 3.15, 1.3, 0.35], [2.06, 2.39, 0.33, 0xe6e0d4, 4.21, 0.64, 0.09]],
      rounds: [[2.24, 2.52, 1.77, 2, 0.85, 0xe6e0d4, undefined, 0.05], [2.23, 2.45, 1.53, 1.82, 0.75, 0x5f8278, undefined, 0.07],
        [5.75, 3.02, 1.06, 2.12, 0.7, 0x3a2c26, undefined, 0.56], [5.75, 3.02, 0.8, 1.97, 0.6, 0x54382c, undefined, 0.58],
        [8.53, 2.4, 2.3, 2.17, 1.25, 0xe6e0d4, undefined, 0.05], [8.53, 2.35, 2.06, 2.02, 1.18, 0x6f8490, undefined, 0.07],
        [8.52, 2.35, 1.07, 2, 0.25, 0x2c2c2e, undefined, 0.08]],
        slabs: [[8.3, 10.7, 5.3, 5.35, 0, 0xbb9f86, 1.7], [6.7, 10.6, 0.1, 0.18, 0.05, 0xbb9f86], [1.3, 3.25, 2.65, 0.13, 0.15, 0xe6e0d4],
        [1.42, 3.15, 1.88, 0.05, 0.35, 0x2f2c2c], [1.6, 2.95, 3.2, 0.06, 0.35, 0x2f2c2c], [1.8, 2.65, 4.3, 0.82, 0.05, 0xe6e0d4],
        [1.89, 2.56, 4.21, 0.64, 0.07, 0x9aa8ac],
       [4.35, 5.95, 3.35, 0.3, 0.75, 0xcbb298], [4.6, 5.7, 3.55, 0.2, 0.65, 0xbb9f86], [4.75, 5.35, 3.05, 0.5, 0.72, 0xd8cdbc, 0.5],
       [7.92, 8, 2.35, 1.9, 0.1, 0xe6e0d4], [9.03, 9.11, 2.35, 1.9, 0.1, 0xe6e0d4], [7.25, 9.8, 2.55, 0.15, 0.16, 0xe6e0d4],
       [5.9, 6.6, 5.1, 2.05, 1.2, 0x8f4740, 1.2], [6.6, 6.82, 5.1, 1.86, 1.2, 0x8f4740, 1.2], [6.82, 7.04, 5.1, 1.66, 1.2, 0x8f4740, 1.2],
       [7.04, 7.27, 5.1, 1.47, 1.2, 0x8f4740, 1.2], [7.27, 7.49, 5.1, 1.27, 1.2, 0x8f4740, 1.2],
       [7.49, 7.71, 5.1, 1.08, 1.2, 0x8f4740, 1.2], [7.71, 7.93, 5.1, 0.88, 1.2, 0x8f4740, 1.2],
       [7.93, 8.16, 5.1, 0.69, 1.2, 0x8f4740, 1.2], [8.16, 8.38, 5.1, 0.49, 1.2, 0x8f4740, 1.2],
       [5.9, 6.6, 5.1, 2.35, 1.3, 0xbb9f86, 0.18], [6.6, 6.9, 5.1, 2.19, 1.3, 0xbb9f86, 0.18], [6.9, 7.2, 5.1, 1.94, 1.3, 0xbb9f86, 0.18],
       [7.2, 7.5, 5.1, 1.68, 1.3, 0xbb9f86, 0.18], [7.5, 7.8, 5.1, 1.42, 1.3, 0xbb9f86, 0.18], [7.8, 8.1, 5.1, 1.16, 1.3, 0xbb9f86, 0.18],
       [8.1, 8.4, 5.1, 0.9, 1.3, 0xbb9f86, 0.18], [8.3, 9.9, 5.5, 1, 1.6, 0x8f4740, 0.32], [8.3, 9.9, 5.5, 0.8, 1.9, 0x8f4740, 0.32],
       [8.3, 9.9, 5.5, 0.6, 2.2, 0x8f4740, 0.32], [9.95, 10.6, 0.1, 1, -1.3, 0xbb9f86, 0.7],
       [9.9, 10.65, -0.9, 0.12, -1.25, 0xcbb298, 0.8], [10.1, 10.45, -1.02, 0.33, -1.4, 0x5a5c5c, 0.35]],
      struts: [[6.55, 2.25, 8.6, 3.7, 0.08, 0x2f2c2c, 0.05], [5.4, -1.4, 5.4, -1.95, -0.7, 0x2f2c2c, 0.04],
        [5.2, -1.7, 5.65, -1.85, -0.7, 0x2f2c2c, 0.08]],
        hedges: [[0.6, 1.4, 1, 1.1], [2.6, 3.3, 1, 1.5], [4.3, 4.95, 1.6, 1.5], [7, 8.1, 2.8, 1.1]] }, 1, 1)],
    [-6862.02, box({ wall: 0xbb9f86, trim: 0xe6e0d4, door: 0xbb9f86, garage: false, blank: 1, bare: true }, 1, 1)],
    [-6861.87, side(0xbb9f86)],
    [-6877.74, side(0xbb9f86)],
  ],
  // 2965: sandy plaster, twin arched windows either side of a pillar in a room that overhangs the garden, a small round turret beside it, and a tiled wing behind tall shrubs.
  '0024581': [
    [-6860.91,
      box({ wall: 0xcfae80, trim: 0xdcc49e, door: 0xcfae80, garage: false, blank: 1, bare: true, fascia: 0x7a4238, tile: 0x95503f,
        end: 0xcfae80, rake: 0x96463c, storey: 3.15, saddle: [0.1, 4.85, 9, 1.4, 0, false, 0.05],
        turrets: [[-0.15, -1.75, 0.95, -0.7, 0.65, 0xcfae80, [0.36, 2.85, 1.4]]],
      rounds: [[1.57, 2.4, 1.19, 2.07, 0.62, 0x6a5238, undefined, 0.34], [1.59, 2.35, 0.98, 1.9, 0.52, 0x6f9a9c, undefined, 0.36],
        [3.26, 2.4, 1.22, 2.07, 0.62, 0x6a5238, undefined, 0.34], [3.27, 2.35, 1, 1.9, 0.52, 0x6f9a9c, undefined, 0.36]],
        slabs: [[0.15, 4.75, 3.18, 3.18, 0.32, 0xcfae80], [0.25, 4.7, 0.1, 0.18, 0.35, 0xcfae80], [0.92, 3.95, 2.5, 0.1, 0.42, 0xdcc49e],
        [2.25, 2.58, 2.4, 1.4, 0.38, 0xdcc49e], [2.2, 2.63, 1, 0.1, 0.42, 0xdcc49e], [0.35, 0.55, 2.9, 0.1, 0.34, 0x4a4038],
        [4.1, 4.75, 0.2, 1, -1.3, 0xcfae80, 0.7], [4.05, 4.8, -0.8, 0.12, -1.25, 0xdcc49e, 0.8],
        [4.3, 4.6, -0.92, 0.53, -1.45, 0x7a7e82, 0.25]],
      hedges: [[2.8, 4.9, 0.9, 2.1], [0.3, 1.8, 2, 0.6]], plants: [0.5, 1.3, 2.1] }, 1, 1)],
    [-6863.53, box({ wall: 0xcfae80, trim: 0xdcc49e, door: 0xcfae80, garage: false, blank: 1, bare: true }, 1, 1)],
    [-6864.04,
      box({ wall: 0xcfae80, trim: 0xdcc49e, door: 0xcfae80, garage: false, blank: 1, bare: true, drop: 0.2, fascia: 0x7a4238,
        tile: 0x95503f, storey: 2.95, mansards: [[-0.1, 4.6, 0, 1.25, 1.6, 0.35, 5, 1]],
        rounds: [[2.31, 2.5, 1.62, 2.12, 0.8, 0x6a5238, undefined, 0.05], [2.31, 2.4, 1.38, 1.9, 0.7, 0x46605a, undefined, 0.07]],
        slabs: [], hedges: [[-0.6, 2.9, 1, 2.9], [2.9, 5, 1.6, 1.9]] }, 1, 1)],
    [-6860.45, side(0xcfae80)],
    [-6880.91, side(0xcfae80)],
  ],
  // 2975: cream, a square tower with slots over an eight-sided white balcony, a shouldered window under the gable, and a tiled wing with an arched window over red steps.
  '0031359': [
    [-6863.23,
      box({ wall: 0xe1d0b6, trim: 0xd3d6d4, door: 0xe1d0b6, garage: false, blank: 1, bare: true, fascia: 0x7a4238, tile: 0x95503f,
        end: 0xe1d0b6, rake: 0x96463c, storey: 3.55, saddle: [2.05, 7, 8, 1.45, 0, false, -0.27],
        mansards: [[-0.15, 2.65, -1.15, 0.65, 1.35, 0.3, 2.9]],
      rounds: [[1.12, 2.55, 1, 1.38, 0.25, 0x9a7a54, undefined, 0.05]],
      slabs: [[2.2, 6.85, 0.1, 0.18, 0.05, 0xe1d0b6], [0.03, 2.35, 0.25, 1.4, 0.02, 0xe1d0b6, 2.4],
        [0.58, 0.86, 0.1, 0.97, 0.04, 0xa5987f], [1.44, 1.72, 0.1, 0.97, 0.04, 0xa5987f], [0.98, 1.5, 2.55, 1.15, 0.07, 0x6a4c34],
        [0.3, 1.95, 2.65, 0.12, 0.62, 0xe9eae6], [0.35, 1.9, 3.47, 0.82, 0.5, 0xe1e2de], [0.6, 1.65, 3.47, 0.82, 0.68, 0xe9eae6],
        [0.72, 1.05, 3.33, 0.56, 0.7, 0xbcbeb8], [1.18, 1.52, 3.33, 0.56, 0.7, 0xbcbeb8], [0.28, 1.97, 3.59, 0.12, 0.62, 0xe9eae6],
        [0.55, 1.7, 3.8, 0.21, 0.4, 0xe1d0b6], [0.8, 1.45, 4.05, 0.25, 0.22, 0xe1d0b6],
        [3, 5.62, 2.8, 1.85, 0.05, 0xd3d6d4], [3.2, 5.42, 0.95, 0.25, 0.05, 0xd3d6d4], [3.45, 5.2, 0.7, 0.2, 0.05, 0xd3d6d4],
        [3.22, 5.4, 2.55, 1.45, 0.07, 0xa3adb0], [3.45, 5.18, 1.1, 0.25, 0.07, 0xa3adb0], [3.75, 4.9, 0.85, 0.14, 0.07, 0xa3adb0],
        [4.28, 4.33, 2.55, 1.8, 0.08, 0x7f8a8e], [2.95, 5.68, 3.13, 0.33, 0.3, 0xe9eae6], [1.95, 3.02, 1.21, 0.28, 0.32, 0xa05a4a],
        [2.05, 2.15, 1.35, 0.14, 0.2, 0xe1d0b6], [2.32, 2.42, 1.35, 0.14, 0.2, 0xe1d0b6], [2.58, 2.68, 1.35, 0.14, 0.2, 0xe1d0b6],
        [2.85, 2.95, 1.35, 0.14, 0.2, 0xe1d0b6], [0, 7, 5.35, 0.6, 0.04, 0x8d4f42]],
      struts: [[5.85, 0.8, 7.02, 1.5, 0.12, 0xa05a4a, 0.18], [1.45, -1.8, 1.45, -2.2, -1.3, 0x2f2c2c, 0.04]],
      hedges: [[0.55, 1.95, 1.1, 1.7], [2.3, 4, 0.8, 1.9], [4.1, 6.9, 0.8, 2.6]] }, 1, 1)],
    [-6865.25,
      box({ wall: 0xe1d0b6, trim: 0xe9eae6, door: 0xe1d0b6, garage: false, blank: 1, bare: true, drop: 0.3, fascia: 0x7a4238,
        tile: 0x95503f, storey: 3.25, mansards: [[-0.25, 3.9, 0, 1.25, 1.5, 0.35, 5, 1]],
        rounds: [[2.14, 2.5, 1.68, 2.03, 0.82, 0xe9eae6, undefined, 0.05], [2.14, 2.4, 1.42, 1.81, 0.72, 0xb3b3ac, undefined, 0.07]],
        slabs: [[1.25, 3.03, 2.61, 0.11, 0.12, 0xe9eae6], [1.8, 3.8, 4.95, 1.55, 1.3, 0x8f4740],
        [0.2, 1.8, 5.25, 1.85, 0.38, 0x8f4740, 0.3], [0.2, 1.8, 5.25, 1.64, 0.66, 0x8f4740, 0.3],
        [0.2, 1.8, 5.25, 1.44, 0.94, 0x8f4740, 0.3], [0.2, 1.8, 5.25, 1.23, 1.22, 0x8f4740, 0.3],
        [0.2, 1.8, 5.25, 1.02, 1.5, 0x8f4740, 0.3], [0.2, 1.8, 5.25, 0.81, 1.78, 0x8f4740, 0.3],
        [0.2, 1.8, 5.25, 0.61, 2.06, 0x8f4740, 0.3], [1.85, 3.75, 2.77, 0.05, 1.25, 0x2f2c2c, 0.05]],
        hedges: [[-0.1, 1.2, 2.1, 0.7], [2.5, 3.2, 1.6, 1.3]] }, 1, 1)],
    [-6862.54, side(0xe1d0b6)],
    [-6880.13, side(0xe1d0b6)],
  ],
  // 2979: pale blue-grey with white timbers under grey shingles, a box of six windows, a chimney edged in brick with twin pots, a curving porch roof, and a gablet over three windows.
  '0019766': [
    [-6862.8,
      box({ wall: 0xbfc9d1, trim: 0xeef0f0, door: 0xbfc9d1, garage: false, blank: 1, bare: true, fascia: 0xeef0f0, tile: 0x5d6066,
        end: 0xbfc9d1, rake: 0xeef0f0, storey: 3.25, saddle: [-1, 2.9, 11, 2.3, 0, false, -0.5],
        mansards: [[-0.1, 3.75, 0, 0.45, 1, 0.75, 0.7]],
      slabs: [[0.02, 3.6, 3.25, 3.23, 0.42, 0xbfc9d1], [0.5, 1.3, 0.85, 0.67, 0.43, 0xeef0f0], [0.59, 1.21, 0.76, 0.49, 0.45, 0x8d99a0],
        [1.5, 2.3, 0.85, 0.67, 0.43, 0xeef0f0], [1.59, 2.21, 0.76, 0.49, 0.45, 0x8d99a0], [2.48, 3.28, 0.85, 0.67, 0.43, 0xeef0f0],
        [2.57, 3.19, 0.76, 0.49, 0.45, 0x8d99a0], [0.5, 1.3, 2.42, 1.47, 0.43, 0xeef0f0], [0.59, 1.21, 2.33, 1.29, 0.45, 0x8a9690],
        [1.5, 2.3, 2.42, 1.47, 0.43, 0xeef0f0], [1.59, 2.21, 2.33, 1.29, 0.45, 0x76857f], [2.48, 3.28, 2.42, 1.47, 0.43, 0xeef0f0],
        [2.57, 3.19, 2.33, 1.29, 0.45, 0x8a9690], [0.5, 1.3, 2.98, 0.36, 0.45, 0xeef0f0], [1.5, 2.3, 2.98, 0.36, 0.45, 0xeef0f0],
        [2.48, 3.28, 2.98, 0.36, 0.45, 0xeef0f0],
        [0.3, 0.4, -0.1, 1.3, -0.4, 0xeef0f0, 0.1], [1.35, 1.45, -0.1, 1.3, -0.4, 0xeef0f0, 0.1],
        [0.75, 1.15, -0.9, 0.75, -0.4, 0xeef0f0, 0.1], [0.84, 1.06, -1, 0.55, -0.38, 0x6a7076, 0.1],
        [0.65, 1.05, 4.5, 1.05, 0.05, 0x59646a]], plants: [1.2, 2, 2.8] }, 1, 1)],
    [-6864.87,
      box({ wall: 0xbfc9d1, trim: 0xeef0f0, door: 0xbfc9d1, garage: false, blank: 1, bare: true, fascia: 0xeef0f0, tile: 0x5d6066,
        end: 0xbfc9d1, rake: 0xeef0f0, storey: 3.3, saddle: [-1.9, 4.4, 5, 2.3, 0.45, true], peak: [0.22, 2.15, 1.35],
      battens: [[0.16, 2.1, 0.23, 0x2f2c2c, 4.15, 1.14, 0.9]],
      slabs: [[-1.89, 0.05, 5.29, 5.3, 0, 0xbfc9d1, 1.6], [-1.89, 1.87, 0.68, 0.15, 0.05, 0xeef0f0],
        [-0.75, 1.19, 0.56, 0.57, 0.28, 0xbfc9d1, 0.3], [-0.75, 1.16, 2.27, 1.6, 0.05, 0xeef0f0],
        [-0.58, -0.18, 2.08, 1.35, 0.06, 0xeef0f0], [-0.49, -0.27, 1.99, 1.17, 0.08, 0x59646a], [-0.13, 0.54, 2.08, 1.35, 0.06, 0xeef0f0],
        [-0.04, 0.45, 1.99, 1.17, 0.08, 0x3d464c], [0.59, 0.96, 2.08, 1.35, 0.06, 0xeef0f0], [0.68, 0.87, 1.99, 1.17, 0.08, 0x59646a],
        [3.92, 5.49, 5.07, 6.67, 0.12, 0xbfc9d1, 0.9], [4.06, 5.38, -1.6, 0.63, 0.07, 0xeef0f0, 0.8],
        [4.43, 4.69, -2.23, 0.51, -0.2, 0x3c3e42, 0.3], [4.83, 5.08, -2.23, 0.51, -0.2, 0x3c3e42, 0.3],
        [3.92, 4.34, 4.84, 0.32, 0.15, 0xa9856f], [3.92, 4.18, 4.5, 0.26, 0.15, 0xc2a78d], [3.92, 4.42, 4.22, 0.38, 0.15, 0x95705c],
        [3.92, 4.22, 3.82, 0.28, 0.15, 0xa9856f], [3.92, 4.28, 3.52, 0.32, 0.15, 0xc2a78d], [3.92, 4.34, 3.18, 0.26, 0.15, 0x95705c],
        [3.92, 4.18, 2.9, 0.38, 0.15, 0xa9856f], [3.92, 4.42, 2.5, 0.28, 0.15, 0xc2a78d], [3.92, 4.22, 2.2, 0.32, 0.15, 0x95705c],
        [3.92, 4.28, 1.86, 0.26, 0.15, 0xa9856f], [3.92, 4.34, 1.58, 0.38, 0.15, 0xc2a78d], [3.92, 4.18, 1.18, 0.28, 0.15, 0x95705c],
        [3.92, 4.42, 0.88, 0.32, 0.15, 0xa9856f], [3.92, 4.22, 0.54, 0.26, 0.15, 0xc2a78d], [3.92, 4.28, 0.26, 0.38, 0.15, 0x95705c],
        [3.92, 4.34, -0.14, 0.28, 0.15, 0xa9856f], [3.92, 4.18, -0.44, 0.32, 0.15, 0xc2a78d], [3.92, 4.42, -0.78, 0.26, 0.15, 0x95705c],
        [3.92, 4.22, -1.06, 0.38, 0.15, 0xa9856f], [3.92, 4.28, -1.46, 0.14, 0.15, 0xc2a78d], [5.07, 5.49, 4.84, 0.32, 0.15, 0xc2a78d],
        [5.23, 5.49, 4.5, 0.26, 0.15, 0xa9856f], [4.99, 5.49, 4.22, 0.38, 0.15, 0xc2a78d], [5.19, 5.49, 3.82, 0.28, 0.15, 0xa9856f],
        [5.13, 5.49, 3.52, 0.32, 0.15, 0xc2a78d], [5.07, 5.49, 3.18, 0.26, 0.15, 0xa9856f], [5.23, 5.49, 2.9, 0.38, 0.15, 0xc2a78d],
        [4.99, 5.49, 2.5, 0.28, 0.15, 0xa9856f], [5.19, 5.49, 2.2, 0.32, 0.15, 0xc2a78d], [5.13, 5.49, 1.86, 0.26, 0.15, 0xa9856f],
        [5.07, 5.49, 1.58, 0.38, 0.15, 0xc2a78d], [5.23, 5.49, 1.18, 0.28, 0.15, 0xa9856f], [4.99, 5.49, 0.88, 0.32, 0.15, 0xc2a78d],
        [5.19, 5.49, 0.54, 0.26, 0.15, 0xa9856f], [5.13, 5.49, 0.26, 0.38, 0.15, 0xc2a78d], [5.07, 5.49, -0.14, 0.28, 0.15, 0xa9856f],
        [5.23, 5.49, -0.44, 0.32, 0.15, 0xc2a78d], [4.99, 5.49, -0.78, 0.26, 0.15, 0xa9856f], [5.19, 5.49, -1.06, 0.38, 0.15, 0xc2a78d],
        [5.13, 5.49, -1.46, 0.14, 0.15, 0xa9856f],
        [2.15, 3.92, 3.01, 2.11, 0.04, 0x8a8486], [1.98, 3.92, 5.07, 2.05, 0.9, 0xbfc9d1], [1.93, 2.07, 3.01, 2.22, 0.9, 0xeef0f0, 0.12],
        [2.67, 2.82, 3.01, 2.22, 0.95, 0xeef0f0, 0.12], [3.98, 4.13, 3.01, 2.22, 0.95, 0xeef0f0, 0.12],
        [1.87, 4.15, 0.87, 0.19, 1, 0xeef0f0, 0.16], [1.98, 2.67, 5.24, 2.22, 0.85, 0xcdb8a0, 0.85],
        [1.78, 1.98, 5.24, 2.03, 0.85, 0xcdb8a0, 1], [1.57, 1.78, 5.24, 1.85, 0.85, 0xcdb8a0, 1],
        [1.37, 1.57, 5.24, 1.66, 0.85, 0xcdb8a0, 1], [1.16, 1.37, 5.24, 1.47, 0.85, 0xcdb8a0, 1],
        [0.96, 1.16, 5.24, 1.28, 0.85, 0xcdb8a0, 1], [0.75, 0.96, 5.24, 1.09, 0.85, 0xcdb8a0, 1],
        [0.55, 0.75, 5.24, 0.91, 0.85, 0xcdb8a0, 1], [0.34, 0.55, 5.24, 0.72, 0.85, 0xcdb8a0, 1],
        [0.14, 0.34, 5.24, 0.53, 0.85, 0xcdb8a0, 1], [1.98, 2.67, 5.24, 1.82, 0.95, 0xb39880, 0.18],
        [1.64, 1.98, 5.24, 1.64, 0.95, 0xb39880, 0.18], [1.3, 1.64, 5.24, 1.32, 0.95, 0xb39880, 0.18],
        [0.96, 1.3, 5.24, 1.01, 0.95, 0xb39880, 0.18], [0.62, 0.96, 5.24, 0.7, 0.95, 0xb39880, 0.18],
        [0.27, 0.62, 5.24, 0.38, 0.95, 0xb39880, 0.18], [-0.07, 0.27, 5.24, 0.07, 0.95, 0xb39880, 0.18]],
      struts: [[1.98, 0.73, 2.78, 0.56, 0.9, 0xeef0f0, 0.16], [2.78, 0.56, 3.92, -0.12, 0.5, 0xeef0f0, 0.18],
        [2.78, 1.36, 3.18, 0.85, 0.95, 0xeef0f0, 0.12], [4.04, 1.36, 3.64, 0.85, 0.95, 0xeef0f0, 0.12],
        [0.22, -0.75, 0.22, -1.37, 0.35, 0xeef0f0, 0.12], [0.1, 4.44, 2.15, 2.73, 0.97, 0xa9856f, 0.12]],
        hedges: [[2.2, 4, 2, 2.2], [-0.6, 4.8, 3.2, 0.7]] }, 1, 1)],
    [-6866.58, box({ wall: 0xbfc9d1, trim: 0xeef0f0, door: 0xbfc9d1, garage: false, blank: 1, bare: true }, 1, 1)],
    [-6862.4, side(0xbfc9d1)],
    [-6883.01, side(0xbfc9d1)],
  ],
  // 2981: white, three dark arched openings, a round turret with red tiles over the entry, and red steps behind the shrubs.
  '0032541': [
    [-6865.87,
      box({ wall: 0xe8e6e0, trim: 0xd8d6d0, door: 0xe8e6e0, garage: false, blank: 1, bare: true, fascia: 0x7a4238, tile: 0x9c4f42,
        end: 0xe8e6e0, rake: 0x96463c, storey: 3.7, saddle: [1.8, 6.75, 9, 1.45, 0, false, -0.27],
        turrets: [[0.95, -0.95, 1, -0.55, 0.8, 0xe8e6e0]],
      rounds: [[4.12, 2.72, 2.47, 2.49, 1.3, 0x22262c, undefined, 0.05], [4.12, 2.65, 2.23, 2.3, 1.2, 0x3a4a5c, undefined, 0.06],
        [0.95, 3.2, 0.8, 2.05, 0.5, 0xb0aca2, undefined, 0.03], [1.1, 3.2, 0.5, 1.85, 0.35, 0x6a4438, undefined, 0.05]],
        slabs: [[1.95, 6.65, 0.1, 0.18, 0.05, 0xe8e6e0], [3.65, 4.82, 2.6, 1.65, 0.08, 0xb9c2bd], [3.52, 3.6, 2.65, 2.05, 0.09, 0x22262c],
        [4.86, 4.94, 2.65, 2.05, 0.09, 0x22262c], [2.85, 5.4, 2.8, 0.1, 0.1, 0xd8d6d0], [3.75, 4.58, 4.75, 1.27, 0.05, 0x22262c],
        [3.85, 4.48, 4.65, 1.07, 0.06, 0x46525a], [2.65, 2.85, 3, 0.1, 0.05, 0x3a3a3c], [1.76, 1.84, 5.5, 5.45, 0.07, 0x7a4a3e],
        [6.15, 6.55, 0.3, 0.65, -1.3, 0xe8e6e0, 0.5], [6.1, 6.6, -0.35, 0.15, -1.25, 0x4a4644, 0.6]],
      struts: [[0.95, -1.3, 0.95, -1.85, -0.95, 0x2f2c2c, 0.04], [0.75, -1.6, 1.15, -1.6, -0.95, 0x2f2c2c, 0.04]],
      hedges: [[4.6, 6.7, 0.8, 2.9], [1, 2, 1.5, 0.9]] }, 1, 1)],
    [-6867.81,
      box({ wall: 0xe8e6e0, trim: 0xd8d6d0, door: 0xe8e6e0, garage: false, blank: 1, bare: true, drop: 0.45, fascia: 0x7a4238,
        tile: 0x9c4f42, storey: 3.25, mansards: [[-0.2, 4.7, 0, 1.35, 1.6, 0.35, 5, 1]],
        rounds: [[2.17, 2.35, 1.77, 2.1, 0.88, 0x22262c, undefined, 0.05], [2.17, 2.27, 1.53, 1.9, 0.78, 0x3a4048, undefined, 0.06]],
        slabs: [[1.6, 2.75, 2.25, 1.1, 0.08, 0xb9b9ae], [3.4, 3.65, 0.6, 0.35, 0.2, 0x3a3a3c], [3.6, 4.9, 5.05, 2.3, 1.3, 0x8f4740, 1.3],
        [4.54, 4.9, 5.05, 2.12, 1.3, 0x8f4740, 1.2], [4.17, 4.54, 5.05, 1.94, 1.3, 0x8f4740, 1.2],
        [3.81, 4.17, 5.05, 1.75, 1.3, 0x8f4740, 1.2], [3.45, 3.81, 5.05, 1.57, 1.3, 0x8f4740, 1.2],
        [3.08, 3.45, 5.05, 1.39, 1.3, 0x8f4740, 1.2], [2.72, 3.08, 5.05, 1.21, 1.3, 0x8f4740, 1.2],
        [2.35, 2.72, 5.05, 1.03, 1.3, 0x8f4740, 1.2], [1.99, 2.35, 5.05, 0.85, 1.3, 0x8f4740, 1.2],
        [1.63, 1.99, 5.05, 0.66, 1.3, 0x8f4740, 1.2], [1.26, 1.63, 5.05, 0.48, 1.3, 0x8f4740, 1.2],
        [3.6, 4.9, 5.05, 2.65, 1.4, 0xe8e6e0, 0.18], [4.58, 4.9, 5.05, 2.56, 1.4, 0xe8e6e0, 0.18],
        [4.25, 4.58, 5.05, 2.42, 1.4, 0xe8e6e0, 0.18], [3.93, 4.25, 5.05, 2.27, 1.4, 0xe8e6e0, 0.18],
        [3.6, 3.93, 5.05, 2.12, 1.4, 0xe8e6e0, 0.18], [3.28, 3.6, 5.05, 1.98, 1.4, 0xe8e6e0, 0.18],
        [2.95, 3.28, 5.05, 1.83, 1.4, 0xe8e6e0, 0.18], [2.62, 2.95, 5.05, 1.69, 1.4, 0xe8e6e0, 0.18],
        [2.3, 2.62, 5.05, 1.54, 1.4, 0xe8e6e0, 0.18], [1.98, 2.3, 5.05, 1.4, 1.4, 0xe8e6e0, 0.18],
        [1.65, 1.98, 5.05, 1.25, 1.4, 0xe8e6e0, 0.18], [1.32, 1.65, 5.05, 1.1, 1.4, 0xe8e6e0, 0.18],
        [1, 1.32, 5.05, 0.96, 1.4, 0xe8e6e0, 0.18], [-0.9, 0.6, 5.55, 0.9, 1.75, 0x8f4740, 0.37],
        [-0.9, 0.6, 5.55, 0.73, 2.1, 0x8f4740, 0.37], [-0.9, 0.6, 5.55, 0.57, 2.45, 0x8f4740, 0.37]],
        hedges: [[2, 4.1, 1.7, 2.2], [-0.2, 1.7, 1.8, 0.9]] }, 1, 1)],
    [-6865.04, side(0xe8e6e0)],
    [-6882.62, side(0xe8e6e0)],
  ],
  // 2995: cream, a hipped roof of grey-green shingles over a front room with one tall window, and beside it a set-back front whose parapet is pierced with small holes. The rear, seen over the garden of 2998, has an upper storey that hangs over the lower one.
  '0056964': [
    [-6867.3,
      box({ wall: 0xe0d0ba, trim: 0xecebe6, door: 0xe0d0ba, garage: false, blank: 1, bare: true, drop: 1.3, fascia: 0xecebe6,
        tile: 0x5c625c, storey: 3.4, mansards: [[-0.35, 6.15, 0, 1.95, 3.2, 0.35, 7.6]],
      slabs: [[0, 5.9, 0.2, 1.5, -7.3, 0xe0d0ba, 0.2], [5.7, 5.89, 5.7, 5.7, 0, 0xe0d0ba, 7.3], [5.85, 8.25, 5.7, 7, -4.2, 0xe0d0ba, 0.25],
        [6.5, 7.2, -0.95, 0.55, -4.15, 0xe0d0ba, 0.3], [7.95, 8.3, -0.95, 0.55, -4.15, 0xe0d0ba, 0.3],
        [5.79, 5.94, -1.05, 0.15, -4.18, 0x6a6258, 0.1], [6.02, 6.17, -1.05, 0.15, -4.18, 0x6a6258, 0.1],
        [5.79, 5.94, -0.72, 0.15, -4.18, 0x6a6258, 0.1], [6.02, 6.17, -0.72, 0.15, -4.18, 0x6a6258, 0.1],
        [5.79, 5.94, -0.4, 0.15, -4.18, 0x6a6258, 0.1], [6.02, 6.17, -0.4, 0.15, -4.18, 0x6a6258, 0.1],
        [6.77, 6.92, -1.05, 0.15, -4.18, 0x6a6258, 0.1], [7.02, 7.17, -1.05, 0.15, -4.18, 0x6a6258, 0.1],
        [6.77, 6.92, -0.72, 0.15, -4.18, 0x6a6258, 0.1], [7.02, 7.17, -0.72, 0.15, -4.18, 0x6a6258, 0.1],
        [6.77, 6.92, -0.4, 0.15, -4.18, 0x6a6258, 0.1], [7.02, 7.17, -0.4, 0.15, -4.18, 0x6a6258, 0.1],
        [5.95, 7.95, 2.4, 2, -4.15, 0xecebe6, 0.1], [6.05, 7.85, 0.9, 0.4, -4.13, 0x7f93a0, 0.1],
        [6.05, 6.9, 2.3, 1.3, -4.13, 0x4a5862, 0.1], [7, 7.85, 2.3, 1.3, -4.13, 0x9aa9ac, 0.1], [5.9, 8.25, 5.7, 1.9, -0.1, 0xb5a997, 4.1],
        [0.38, 2.28, 2.8, 2.35, 0.05, 0xecebe6], [0.5, 2.18, 1.02, 0.47, 0.07, 0x7f93a0], [0.5, 0.92, 2.7, 1.56, 0.07, 0x8d9a98],
        [1.02, 1.68, 2.7, 1.56, 0.07, 0xa9b4b4], [1.78, 2.18, 2.7, 1.56, 0.07, 0x6f7f84], [4.55, 5.35, 1.75, 1.1, 0.05, 0xecebe6],
        [4.68, 5.22, 1.63, 0.86, 0.07, 0x7f93a0], [4.3, 5.2, 5, 1.4, 0.04, 0x8a8478]],
      hedges: [[1, 3.6, 0.7, 2], [3.7, 4.6, 0.9, 1.7], [5.9, 8.3, 0.7, 1.9]], plants: [0.3, 0.9] }, 1, 1)],
    [-6866.68,
      box({ wall: 0xe0d0ba, trim: 0xecebe6, door: 0xe0d0ba, garage: false, blank: 1, bare: true, drop: 4.3,
        slabs: [[0.08, 0.33, 0.05, 0.12, 0.04, 0xb9ab96], [0.46, 0.71, 0.05, 0.12, 0.04, 0xb9ab96],
        [0.83, 1.08, 0.05, 0.12, 0.04, 0xb9ab96], [1.22, 1.47, 0.05, 0.12, 0.04, 0xb9ab96], [1.59, 1.84, 0.05, 0.12, 0.04, 0xb9ab96],
        [1.98, 2.23, 0.05, 0.12, 0.04, 0xb9ab96], [0.22, 0.47, 0.25, 0.12, 0.04, 0xb9ab96], [0.64, 0.89, 0.25, 0.12, 0.04, 0xb9ab96],
        [1.05, 1.3, 0.25, 0.12, 0.04, 0xb9ab96], [1.46, 1.71, 0.25, 0.12, 0.04, 0xb9ab96], [1.88, 2.12, 0.25, 0.12, 0.04, 0xb9ab96]] }, 1,
        1)],
    [-6882.67,
      box({ wall: 0xe0d0ba, trim: 0xecebe6, door: 0xe0d0ba, garage: false, blank: 1, bare: true,
        slabs: [[0, 6.95, 3.45, 3.45, 0.45, 0xe0d0ba, 0.45], [0.18, 1, 2.55, 1.33, 0.46, 0xecebe6],
        [0.27, 0.91, 2.46, 1.15, 0.48, 0x59646a], [1.97, 2.54, 1.91, 1.11, 0.46, 0xecebe6], [2.06, 2.45, 1.82, 0.93, 0.48, 0x59646a],
        [2.06, 2.45, 1.38, 0.05, 0.49, 0xecebe6, 0.03], [3.21, 3.78, 1.91, 1.11, 0.46, 0xecebe6], [3.3, 3.69, 1.82, 0.93, 0.48, 0x59646a],
        [3.3, 3.69, 1.38, 0.05, 0.49, 0xecebe6, 0.03], [5.49, 6.64, 2.58, 1.52, 0.46, 0xecebe6], [5.58, 6.55, 2.49, 1.34, 0.48, 0x59646a],
        [7.26, 8.3, 2.64, 1.51, 0.05, 0xecebe6], [7.35, 8.21, 2.55, 1.33, 0.07, 0x59646a], [0.8, 1.6, 5.35, 1.3, 0.05, 0xecebe6],
        [0.89, 1.51, 5.26, 1.12, 0.07, 0x59646a], [0.89, 1.51, 4.72, 0.05, 0.09, 0xecebe6, 0.03],
        [4.73, 5.73, 4.83, 0.33, 0.05, 0x3a3c3e]] }, 1, 1)],
    [-6866.83, low(0xe0d0ba, -4.2, 4.3)],
    [-6875.55, low(0xe0d0ba, 7.3, 1.3)],
    [-6883.64, side(0xe0d0ba)],
  ],
  // 2800 Ocean Avenue: pale pink, low rooms under tiled eaves with an arched niche, scalloped corbels and brick steps between them, and a flat upper storey that steps back to the west.
  '0086236': [
    [-6884.47,
      box({ wall: 0xe3cfc6, trim: 0xd6c4ba, door: 0xe3cfc6, garage: false, blank: 1, bare: true, drop: 2.75, fascia: 0x6a4238,
        tile: 0xb5684c, storey: 2.95, mansards: [[-0.3, 7.1, 0, 0.9, 1, 0.4, 4.4, 1]],
      slabs: [[0.1, 13.3, 0.15, 0.14, -1.1, 0xb0a69e, 7.3], [13, 16.3, 0.15, 0.14, -0.4, 0xb0a69e, 3.4],
        [9.65, 13.75, 0.25, 3, -1, 0xe3cfc6, 5.8], [8.65, 9.75, 0.25, 3, -2.7, 0xe3cfc6, 4.1], [6.75, 8.75, 0.25, 3, -4.2, 0xe3cfc6, 2.6],
        [10.75, 12.55, -0.8, 1.1, -0.96, 0x5d4a44, 0.1], [10.87, 12.43, -0.92, 0.86, -0.94, 0x9aa6aa, 0.1],
        [7.55, 8.25, -0.45, 1.3, -4.16, 0x8a7a44, 0.1], [6.05, 6.55, 0.25, 2.4, -4, 0xe3cfc6, 0.6],
        [5.95, 6.65, -2.15, 0.2, -3.9, 0xe3cfc6, 0.8], [6.15, 6.45, -2.35, 0.4, -4.1, 0xd6c4ba, 0.3],
        [1.1, 1.72, -0.15, 1.3, -1.2, 0xe3cfc6, 0.6], [1.28, 1.54, -1.45, 0.25, -1.35, 0xe3cfc6, 0.28],
        [1.34, 1.48, -1.7, 0.3, -1.42, 0xd6c4ba, 0.16], [0.42, 2.28, 2.43, 2.13, 0.04, 0x6a5a52], [0.52, 2.18, 0.77, 0.39, 0.06, 0x8d9496],
        [0.52, 1.32, 2.33, 1.46, 0.06, 0x7f888c], [1.4, 2.18, 2.33, 1.46, 0.06, 0x59616a], [5.18, 6.1, 2.13, 1.25, 0.04, 0x6a5a52],
        [5.28, 6, 2.03, 1.05, 0.06, 0x4a545c], [-0.05, 7, 4.75, 1.85, 0.08, 0xe3cfc6]],
      hedges: [[-0.4, 7.4, 1.3, 1.3]], plants: [2.9, 3.9, 4.6] }, 1, 1)],
    [-6877.42,
      box({ wall: 0xe3cfc6, trim: 0xd6c4ba, door: 0xe3cfc6, garage: false, blank: 1, bare: true, drop: 2.8, fascia: 0x6a4238, storey: 3,
        rounds: [[0.28, 0.85, 0.53, 0.5, 0.3, 0xb39c92, undefined, 0.08], [0.89, 0.85, 0.53, 0.5, 0.3, 0xb39c92, undefined, 0.08],
        [1.49, 0.85, 0.53, 0.5, 0.3, 0xb39c92, undefined, 0.08], [2.08, 0.85, 0.53, 0.5, 0.3, 0xb39c92, undefined, 0.08],
        [1.09, 3.1, 1.18, 2.22, 0.55, 0xc9b2a8, undefined, 0.04], [0.94, 3.05, 0.72, 1.95, 0.2, 0xc23a50, undefined, 0.06]],
        slabs: [[-7, -4.5, 0.1, 0.15, 0.3, 0x6a4238], [0.82, 0.95, 1.65, 0.15, 0.07, 0x4a1e28], [0.05, 0.2, 1.65, 0.3, 0.15, 0x2c2c2e],
        [2, 2.15, 1.65, 0.3, 0.15, 0x2c2c2e], [0.5, 1.95, 5.1, 2, 0.58, 0xa85a44, 0.3], [0.5, 1.95, 5.1, 1.8, 0.86, 0xa85a44, 0.3],
        [0.5, 1.95, 5.1, 1.6, 1.14, 0xa85a44, 0.3], [0.5, 1.95, 5.1, 1.4, 1.42, 0xa85a44, 0.3], [0.5, 1.95, 5.1, 1.2, 1.7, 0xa85a44, 0.3],
        [0.5, 1.95, 5.1, 1, 1.98, 0xa85a44, 0.3], [0.5, 1.95, 5.1, 0.8, 2.26, 0xa85a44, 0.3], [0.5, 1.95, 5.1, 0.6, 2.54, 0xa85a44, 0.3],
        [0.3, 2.1, 5, 1.9, 0.3, 0xa85a44], [1.95, 2.3, 5, 1.91, 0.62, 0xe3cfc6, 0.43], [1.95, 2.3, 5, 1.82, 1.05, 0xe3cfc6, 0.43],
        [1.95, 2.3, 5, 1.73, 1.47, 0xe3cfc6, 0.43], [1.95, 2.3, 5, 1.64, 1.9, 0xe3cfc6, 0.43]] }, 1, 1)],
    [-6875.15,
      box({ wall: 0xe3cfc6, trim: 0xd6c4ba, door: 0xe3cfc6, garage: false, blank: 1, bare: true, drop: 2.83, fascia: 0x6a4238,
        tile: 0xb5684c, storey: 2.87, mansards: [[-0.1, 5.85, 0, 0.75, 1.2, 0.4, 3.2, -1]],
        slabs: [[1.73, 3.83, 2.37, 1.5, 0.04, 0x6a5a52], [1.83, 2.27, 2.27, 1.3, 0.06, 0xa39a92], [2.35, 3.3, 2.27, 1.3, 0.06, 0x46605e],
        [3.38, 3.73, 2.27, 1.3, 0.06, 0xa39a92], [0.4, 0.75, 1.67, 0.12, 0.06, 0xc9ab84]], hedges: [[-0.1, 5.9, 1.3, 1.3]],
        plants: [4.9, 5.4] }, 1, 1)],
    [-6869.67,
      box({ wall: 0xe3cfc6, trim: 0xd6c4ba, door: 0xe3cfc6, garage: false, blank: 1, bare: true, drop: 2.8, fascia: 0x6a4238,
        tile: 0xb5684c, storey: 1.9, mansards: [[-0.3, 4.3, 0, 0.75, 1.2, 0.4, 2.7, 1]],
        slabs: [[1.72, 2.88, 1.75, 0.87, 0.04, 0x6a5a52], [1.82, 2.3, 1.65, 0.69, 0.06, 0x9aa09e],
        [2.38, 2.78, 1.65, 0.69, 0.06, 0x4a4a4a]], hedges: [[-1, 3.9, 2.2, 1.7]] }, 1, 1)],
    [-6868.17,
      box({ wall: 0xe3cfc6, trim: 0xd6c4ba, door: 0xe3cfc6, garage: false, blank: 1, bare: true, drop: 2.8, fascia: 0x6a4238,
        tile: 0xb5684c, storey: 1.9, mansards: [[-0.25, 3.3, 0, 0.8, 1.6, 0.4, 3]],
        slabs: [[0.12, 2.1, 1.7, 0.82, 0.04, 0x6a5a52], [0.22, 1.1, 1.6, 0.64, 0.06, 0x46505a], [1.2, 2, 1.6, 0.64, 0.06, 0x7f888c],
        [0.1, 1.7, -0.72, 1, -2.13, 0x5d4a44, 0.1], [0.2, 0.75, -0.82, 0.8, -2.11, 0xb5bcbe, 0.1],
        [0.85, 1.6, -0.82, 0.8, -2.11, 0x46363a, 0.1]], hedges: [[-0.3, 3.4, 1.2, 1.8]] }, 1, 1)],
    [-6871.1, low(0xe3cfc6, 3, 2.8)],
    [-6870.88, low(0xe3cfc6, 14, 2.8)],
    [-6882.86, low(0xe3cfc6, 10, 2.8)],
    [-6877.54, low(0xe3cfc6, 2, 2.8)],
    [-6875.06, low(0xe3cfc6, 2, 2.8)],
    [-6869.2, low(0xe3cfc6, 2, 2.8)],
    [-6867.8, low(0xe3cfc6, 5, 2.8)],
  ],
  // 2900 21st Avenue: olive plaster, two garage doors under a broad window, a strip of tiles along the top and a tiled vent at the corner. Its Sloat side shows in no photograph.
  '0037638': [
    [-6903.45,
      box({ wall: 0xa3a088, trim: 0xd6d3c4, door: 0xa3a088, garage: false, blank: 1, bare: true, fascia: 0xa3a088, tile: 0x8d665a,
        storey: 3.9, mansards: [[-0.1, 6.9, 0, 0.5, 0.4, 0.3, 0.7]],
      slabs: [[0, 6.5, 0.28, 0.28, 0.14, 0xa3a088], [0.35, 0.68, 0.65, 0.4, 0.08, 0xa3a088], [2.22, 4.7, 2.82, 1.89, 0.05, 0xd6d3c4],
        [2.33, 4.58, 2.7, 1.65, 0.07, 0xaebdc6], [0.72, 6.3, 6.5, 2.62, 0.04, 0xb0a791], [0.85, 3.42, 6.5, 2.52, 0.05, 0x8f8670],
        [3.62, 6.18, 6.5, 2.52, 0.05, 0x8f8670], [0.9, 1.66, 4.82, 0.37, 0.07, 0x23272c], [1.74, 2.52, 4.82, 0.37, 0.07, 0x23272c],
        [2.6, 3.36, 4.82, 0.37, 0.07, 0x23272c], [3.7, 4.44, 4.82, 0.37, 0.07, 0x23272c], [4.52, 5.28, 4.82, 0.37, 0.07, 0x23272c],
        [5.36, 6.1, 4.82, 0.37, 0.07, 0x23272c], [0.85, 3.42, 5.25, 0.03, 0.065, 0x756d5a], [0.85, 3.42, 5.67, 0.03, 0.065, 0x756d5a],
        [0.85, 3.42, 6.09, 0.03, 0.065, 0x756d5a], [3.62, 6.18, 5.25, 0.03, 0.065, 0x756d5a], [3.62, 6.18, 5.67, 0.03, 0.065, 0x756d5a],
        [3.62, 6.18, 6.09, 0.03, 0.065, 0x756d5a],
        [5.92, 6.78, 0.1, 0.6, -0.15, 0xa3a088, 0.8], [5.84, 6.86, -0.5, 0.32, -0.08, 0x8d665a, 0.95],
        [6.1, 6.58, -0.82, 0.23, -0.25, 0x8f9aa2, 0.5], [6.02, 6.66, -1.05, 0.1, -0.18, 0x9fabb3, 0.64]],
        hedges: [[-2.4, -0.4, 0.6, 5], [6.6, 8.2, 0.6, 5.4]] }, 1, 1)],
    [-6898.43, side(0xa3a088)],
    [-6885.67, side(0xa3a088)],
  ],
  // 2912: sandy orange plaster, a tall house with two fanlit windows in a gabled front that overhangs the garden, a balcony behind an arch beside it, and red steps that turn back on themselves between brick-capped piers.
  '0025139': [
    [-6904.15,
      box({ wall: 0xcda98a, trim: 0xe2ddd4, door: 0xcda98a, garage: false, blank: 1, bare: true, fascia: 0xcda98a, tile: 0x8a5f54,
        end: 0xcda98a, rake: 0x8a5f54, storey: 3.25, saddle: [0.45, 4.35, 7, 0.75, -0.7, false, 0.5],
        mansards: [[4.1, 7.1, 0, 0.5, 0.45, 0.65, 2.5], [-0.25, 0.7, -0.65, 0.5, 0.4, 0.3, 0.6]],
      rounds: [[1.9, 1.87, 1.04, 2.14, 0.52, 0xe2ddd4, undefined, 0.47], [1.9, 1.77, 0.86, 1.96, 0.46, 0x77818f, undefined, 0.49],
        [3.1, 1.91, 1.04, 2.12, 0.52, 0xe2ddd4, undefined, 0.47], [3.1, 1.81, 0.86, 1.94, 0.46, 0x77818f, undefined, 0.49],
        [5.55, 2.05, 1.4, 1.75, 0.7, 0xa8836a, undefined, 0.31], [5.29, 2.05, 0.82, 1.1, 0.4, 0x6a4236, undefined, 0.33]],
        slabs: [[0, 0.6, 0.05, 0.7, 0, 0xcda98a, 9], [0.6, 4.2, 3.1, 3.8, 0.45, 0xcda98a, 7.5], [4.2, 6.78, 3.25, 3.25, 0.3, 0xcda98a],
        [4.2, 4.35, 3.15, 3.15, 0.38, 0xcda98a], [1.47, 2.33, 1.77, 1.12, 0.5, 0xb9cbd6], [1.38, 2.42, 0.33, 0.1, 0.52, 0xe2ddd4],
        [2.67, 3.53, 1.81, 1.11, 0.5, 0xb9cbd6], [2.58, 3.62, 0.39, 0.1, 0.52, 0xe2ddd4],
       [5.5, 5.68, 2.05, 0.95, 0.34, 0x2c2628], [1.4, 3.06, 4.87, 1.14, 0.04, 0xa9a59c], [1.5, 2.96, 4.77, 0.54, 0.06, 0xb9c6cc],
       [1.5, 2.96, 4.23, 0.4, 0.06, 0x332e30], [5.52, 5.85, 4.79, 0.1, 0.04, 0x6a5040], [5.5, 5.84, 5.65, 0.36, 0.12, 0x26242a],
       [0, 6.5, 6.2, 0.05, 0.03, 0xb08c70]],
      struts: [[1.9, 0.25, 1.9, -0.2, 0.52, 0xe2ddd4, 0.04], [1.9, 0.25, 1.55, -0.05, 0.52, 0xe2ddd4, 0.04],
        [1.9, 0.25, 2.25, -0.05, 0.52, 0xe2ddd4, 0.04], [3.1, 0.3, 3.1, -0.15, 0.52, 0xe2ddd4, 0.04],
        [3.1, 0.3, 2.75, 0, 0.52, 0xe2ddd4, 0.04], [3.1, 0.3, 3.45, 0, 0.52, 0xe2ddd4, 0.04]],
        hedges: [[1.5, 3, 0.9, 0.9], [4.25, 4.7, 0.5, 1.6]] }, 1, 1)],
    [-6901.97,
      box({ wall: 0xcda98a, trim: 0xe2ddd4, door: 0xcda98a, garage: false, blank: 1, bare: true, drop: 0.4, fascia: 0xcda98a,
        tile: 0x8a5f54, storey: 3.75, mansards: [[-0.1, 3.9, 0, 0.5, 0.45, 0.3, 0.8]],
      battens: [[0.9, 2, 0.16, 0x2f2c2c, 2.55, 1.3, 1.2], [2.4, 3.3, 0.16, 0x2f2c2c, 3.45, 1.1, 1.2],
        [1.6, 3, 0.16, 0x2f2c2c, 5.85, 1.3, 2.5]],
      rounds: [[1.94, 1.8, 1.57, 1.85, 0.75, 0xe2ddd4, undefined, 0.04], [1.94, 1.7, 1.35, 1.63, 0.68, 0x77818f, undefined, 0.06]],
      slabs: [[1.26, 2.61, 1.7, 0.5, 0.07, 0xb9cbd6], [1.15, 2.72, 0.8, 0.1, 0.08, 0xe2ddd4], [0, 0.85, 3.8, 2, 1.15, 0x8f4740, 1.15],
        [0.85, 1.12, 3.8, 1.81, 1.15, 0x8f4740, 1.15], [1.12, 1.39, 3.8, 1.62, 1.15, 0x8f4740, 1.15],
        [1.39, 1.67, 3.8, 1.43, 1.15, 0x8f4740, 1.15], [1.67, 1.94, 3.8, 1.24, 1.15, 0x8f4740, 1.15],
        [1.94, 2.21, 3.8, 1.06, 1.15, 0x8f4740, 1.15], [2.21, 2.48, 3.8, 0.87, 1.15, 0x8f4740, 1.15],
        [2.48, 2.76, 3.8, 0.68, 1.15, 0x8f4740, 1.15], [2.76, 3.03, 3.8, 0.49, 1.15, 0x8f4740, 1.15],
        [0, 0.85, 3.8, 1.9, 1.25, 0xcda98a, 0.18], [0.85, 1.15, 3.8, 1.78, 1.25, 0xcda98a, 0.18],
        [1.15, 1.45, 3.8, 1.59, 1.25, 0xcda98a, 0.18], [1.45, 1.75, 3.8, 1.4, 1.25, 0xcda98a, 0.18],
        [1.75, 2.05, 3.8, 1.2, 1.25, 0xcda98a, 0.18], [2.05, 2.35, 3.8, 1.01, 1.25, 0xcda98a, 0.18],
        [2.35, 2.65, 3.8, 0.82, 1.25, 0xcda98a, 0.18], [2.65, 2.95, 3.8, 0.62, 1.25, 0xcda98a, 0.18],
        [2.95, 3.25, 3.8, 0.43, 1.25, 0xcda98a, 0.18], [3.2, 4.3, 7.05, 3.4, 2.5, 0xcda98a, 2.5],
        [3.15, 4.3, 6.95, 3.2, 2.45, 0x8f4740, 2.45], [3.01, 3.15, 6.95, 3.01, 2.45, 0x8f4740, 1.2],
        [2.88, 3.01, 6.95, 2.81, 2.45, 0x8f4740, 1.2], [2.74, 2.88, 6.95, 2.62, 2.45, 0x8f4740, 1.2],
        [2.6, 2.74, 6.95, 2.43, 2.45, 0x8f4740, 1.2], [2.47, 2.6, 6.95, 2.23, 2.45, 0x8f4740, 1.2],
        [2.33, 2.47, 6.95, 2.04, 2.45, 0x8f4740, 1.2], [2.19, 2.33, 6.95, 1.85, 2.45, 0x8f4740, 1.2],
        [2.06, 2.19, 6.95, 1.65, 2.45, 0x8f4740, 1.2], [1.92, 2.06, 6.95, 1.46, 2.45, 0x8f4740, 1.2],
        [1.78, 1.92, 6.95, 1.27, 2.45, 0x8f4740, 1.2], [1.65, 1.78, 6.95, 1.07, 2.45, 0x8f4740, 1.2],
        [1.51, 1.65, 6.95, 0.88, 2.45, 0x8f4740, 1.2], [1.37, 1.51, 6.95, 0.69, 2.45, 0x8f4740, 1.2],
        [1.24, 1.37, 6.95, 0.49, 2.45, 0x8f4740, 1.2], [3.15, 4.3, 6.95, 2.3, 2.55, 0xcda98a, 0.18],
        [2.82, 3.15, 6.95, 2.13, 2.55, 0xcda98a, 0.18], [2.49, 2.82, 6.95, 1.84, 2.55, 0xcda98a, 0.18],
        [2.16, 2.49, 6.95, 1.55, 2.55, 0xcda98a, 0.18], [1.83, 2.16, 6.95, 1.26, 2.55, 0xcda98a, 0.18],
        [1.5, 1.83, 6.95, 0.97, 2.55, 0xcda98a, 0.18],
        [1.95, 2.38, 3.15, 1.3, 1.3, 0xcda98a, 0.35], [1.9, 2.44, 1.85, 0.15, 1.35, 0xa05c48, 0.42],
        [3.35, 3.8, 4.25, 1.15, 1.3, 0xcda98a, 0.35], [3.3, 3.85, 3.1, 0.15, 1.35, 0xa05c48, 0.42],
        [2.85, 3.3, 6.55, 2.45, 2.6, 0xcda98a, 0.35], [2.8, 3.35, 4.1, 0.15, 2.65, 0xa05c48, 0.42],
        [1.15, 1.55, 6.95, 1.6, 2.6, 0xcda98a, 0.35], [1.1, 1.6, 5.35, 0.15, 2.65, 0xa05c48, 0.42],
        [3.95, 4.3, 6.55, 2.95, 2.6, 0xcda98a, 0.35], [3.9, 4.35, 3.6, 0.15, 2.65, 0xa05c48, 0.42], [3.3, 3.5, 2.85, 0.4, 0.3, 0x2f2c2c]],
        hedges: [[3.1, 5, 3.2, 2.6]] }, 1, 1)],
    [-6885.42, side(0xcda98a)],
    [-6902.34, side(0xcda98a)],
  ],
  // 2918: olive-grey plaster under a low tiled hip, a broad arched window in three lights between hung strips, and a curved stair up to a small porch on a twisted column.
  '0047353': [
    [-6906.17,
      box({ wall: 0xada492, trim: 0xe9e9e6, door: 0xada492, garage: false, blank: 1, bare: true, fascia: 0xada492, tile: 0x9a6a5e,
        storey: 3.05, mansards: [[-0.15, 7.2, 0, 1, 1.4, 0.3, 5]],
      rounds: [[3.71, 2.88, 3.78, 2.53, 0.9, 0xe9e9e6, undefined, 0.05], [3.73, 0.85, 1.86, 0.37, 0.36, 0xa5c3c8, undefined, 0.07]],
      slabs: [[0, 7, 0.2, 0.2, 0.1, 0xada492], [0, 0.95, 0.1, 0.55, -0.1, 0xada492, 0.9],
        [-0.08, 1.03, -0.45, 0.25, -0.02, 0xa8604f, 1.05], [0.05, 0.9, -0.7, 0.12, -0.15, 0xa8604f, 0.8],
        [0.38, 0.62, -0.8, 0.4, -0.4, 0x8d99a8, 0.25], [1.82, 5.6, 2.88, 0.13, 0.14, 0xe9e9e6], [2.02, 2.5, 2.68, 1.48, 0.07, 0x9aa8ae],
        [2.1, 2.5, 1.08, 0.2, 0.07, 0x9aa8ae], [2.64, 2.72, 2.75, 1.95, 0.08, 0xada492], [2.8, 4.66, 2.72, 1.87, 0.07, 0xa5c3c8],
        [4.72, 4.8, 2.75, 1.95, 0.08, 0xada492], [4.92, 5.42, 2.72, 1.47, 0.07, 0x9aa8ae], [4.92, 5.3, 1.13, 0.19, 0.07, 0x9aa8ae],
        [0.1, 7, 3.1, 0.04, 0.05, 0x8c8472], [1.75, 5.6, 2.96, 0.04, 0.06, 0x8c8472], [1.42, 1.76, 3.1, 2.8, 0.06, 0xada492],
        [5.62, 5.95, 3.3, 2.9, 0.06, 0xada492], [1.45, 1.72, 3.3, 0.2, 0.12, 0xada492], [5.65, 5.92, 3.52, 0.22, 0.12, 0xada492],
        [2.8, 4.36, 4.8, 0.82, 0.05, 0xe9e9e6], [2.92, 3.52, 4.7, 0.62, 0.07, 0x4f5a60], [3.64, 4.24, 4.7, 0.62, 0.07, 0x4f5a60],
        [0.4, 0.6, 3.88, 0.13, 0.05, 0x2f2f33], [0, 0.28, 5.9, 1.5, 0.12, 0xb89484], [5, 7, 5.9, 0.75, 0.05, 0xa48c80]],
      discs: [[0.5, 1.28, 0.18, 0.17, -0.5, 0x6f7c8c, 0x6f7c8c], [1.58, -3.4, 0.1, 0.1, 0.14, 0x9c937f, 0x9c937f],
        [5.78, -3.62, 0.1, 0.1, 0.14, 0x9c937f, 0x9c937f]], hedges: [[6.25, 7.6, 0.9, 1.6]], plants: [0.9, 1.8, 3.4, 4.5] }, 1, 1)],
    [-6901.37,
      box({ wall: 0xada492, trim: 0xe9e9e6, door: 0xada492, garage: false, blank: 1, bare: true, drop: 0.4, fascia: 0x4a3430,
        tile: 0x9a6a5e, storey: 2.5, mansards: [[-0.25, 2.95, 0, 0.95, 1, 0.6, 1.2]],
      rounds: [[0.86, 1.95, 1.23, 1.95, 0.45, 0xe9e9e6, undefined, 0.05], [0.86, 1.85, 1.03, 1.73, 0.38, 0xa5c3c8, undefined, 0.07],
        [2.42, 2.1, 0.85, 1.82, 0.38, 0x4a3830, undefined, 0.12]],
        slabs: [[1.5, 2.95, 5.3, 5.3, 0.1, 0xada492, 0.4], [1.72, 1.94, 2, 1.45, 0.5, 0xe0dcd2, 0.2],
        [1.66, 2, 0.55, 0.15, 0.55, 0xe0dcd2, 0.3], [2.1, 2.95, 5.2, 3.05, 3.3, 0xb08058, 3.3], [1.91, 2.1, 5.2, 2.85, 3.3, 0xb08058, 2.6],
        [1.73, 1.91, 5.2, 2.66, 3.3, 0xb08058, 2.6], [1.54, 1.73, 5.2, 2.46, 3.3, 0xb08058, 2.6],
        [1.36, 1.54, 5.2, 2.26, 3.3, 0xb08058, 2.6], [1.17, 1.36, 5.2, 2.07, 3.3, 0xb08058, 2.6],
        [0.99, 1.17, 5.2, 1.87, 3.3, 0xb08058, 2.6], [0.8, 0.99, 5.2, 1.68, 3.3, 0xb08058, 2.6],
        [0.61, 0.8, 5.2, 1.48, 3.3, 0xb08058, 2.6], [0.43, 0.61, 5.2, 1.28, 3.3, 0xb08058, 2.6],
        [0.24, 0.43, 5.2, 1.09, 3.3, 0xb08058, 2.6], [0.06, 0.24, 5.2, 0.89, 3.3, 0xb08058, 2.6],
        [-0.13, 0.06, 5.2, 0.69, 3.3, 0xb08058, 2.6], [-0.31, -0.13, 5.2, 0.5, 3.3, 0xb08058, 2.6],
        [2.1, 2.95, 5.2, 3.3, 3.4, 0xada492, 0.18], [1.77, 2.1, 5.2, 3.1, 3.4, 0xada492, 0.18],
        [1.43, 1.77, 5.2, 2.78, 3.4, 0xada492, 0.18], [1.1, 1.43, 5.2, 2.46, 3.4, 0xada492, 0.18],
        [0.77, 1.1, 5.2, 2.13, 3.4, 0xada492, 0.18], [0.43, 0.77, 5.2, 1.81, 3.4, 0xada492, 0.18],
        [0.1, 0.43, 5.2, 1.48, 3.4, 0xada492, 0.18], [-0.1, 0.35, 5.3, 1.45, 3.5, 0xada492, 0.5]],
      struts: [[0.3, 3.5, 0.9, 2.4, 3.35, 0xe4e4e0, 0.07], [0.9, 2.4, 2.6, 1.35, 3.35, 0xe4e4e0, 0.07],
        [2.6, 1.95, 2.6, 1.35, 3.35, 0xe4e4e0, 0.07], [1.6, 2.6, 1.6, 1.95, 3.35, 0xe4e4e0, 0.07],
        [0.7, 3.5, 0.7, 2.75, 3.35, 0xe4e4e0, 0.07]], hedges: [[-0.6, 0.7, 0.9, 3.7]], plants: [1.2] }, 1, 1)],
    [-6901.53, low(0xada492, 2, 2.4)],
    [-6902.13, low(0xada492, 4, 4.7)],
    [-6903.21, low(0xada492, 2, 4.7)],
    [-6903.35, low(0xada492, 4, 4.7)],
    [-6905.62, low(0xada492, 4, 4.7)],
    [-6890.72, side(0xada492)],
    [-6906.88, side(0xada492)],
  ],
  // 2924: pink plaster under a tiled eave, a broad arched window above two windows with scrolled grilles, and grey steps that climb straight back into a recess at the south end. Trees hide its northern half.
  '0021523': [
    [-6907.33,
      box({ wall: 0xcf9fa2, trim: 0xe6e2e0, door: 0xcf9fa2, garage: false, blank: 1, bare: true, fascia: 0x4e3640, tile: 0xa0645c,
        storey: 3.15, mansards: [[-0.2, 7.5, 0, 0.85, 1, 0.35, 4.5]], cut: [1.7, 6.35],
      battens: [[3.13, 3.61, 0.24, 0xe6e2e0, 4.16, 0.8, 0.1], [4.49, 4.74, 0.24, 0xe6e2e0, 4.16, 0.72, 0.1]],
      rounds: [[4.17, 2.5, 2.5, 2.2, 0.75, 0xe6e2e0, undefined, 0.05], [4.12, 0.7, 1.2, 0.27, 0.26, 0x6f727c, undefined, 0.07]],
      slabs: [[7.18, 7.3, 6.65, 6.65, 0, 0xcf9fa2, 5.7], [7.3, 9, 3.35, 3.35, -5.6, 0xcf9fa2, 0.2],
        [7.55, 8.5, 3.15, 2, -5.56, 0xd9d2d0, 0.1], [7.65, 8.4, 3.1, 1.85, -5.54, 0x6b4a44, 0.1],
        [7.35, 8.98, 6.7, 0.6, 0.05, 0xb2b4b2, 0.34], [7.35, 8.98, 6.7, 0.79, -0.27, 0xb2b4b2, 0.34],
        [7.35, 8.98, 6.7, 0.99, -0.59, 0xb2b4b2, 0.34], [7.35, 8.98, 6.7, 1.19, -0.91, 0xb2b4b2, 0.34],
        [7.35, 8.98, 6.7, 1.38, -1.23, 0xb2b4b2, 0.34], [7.35, 8.98, 6.7, 1.58, -1.55, 0xb2b4b2, 0.34],
        [7.35, 8.98, 6.7, 1.78, -1.87, 0xb2b4b2, 0.34], [7.35, 8.98, 6.7, 1.98, -2.19, 0xb2b4b2, 0.34],
        [7.35, 8.98, 6.7, 2.17, -2.51, 0xb2b4b2, 0.34], [7.35, 8.98, 6.7, 2.37, -2.83, 0xb2b4b2, 0.34],
        [7.35, 8.98, 6.7, 2.57, -3.15, 0xb2b4b2, 0.34], [7.35, 8.98, 6.7, 2.76, -3.47, 0xb2b4b2, 0.34],
        [7.35, 8.98, 6.7, 2.96, -3.79, 0xb2b4b2, 0.34], [7.35, 8.98, 6.7, 3.16, -4.11, 0xb2b4b2, 0.34],
        [7.35, 8.98, 6.7, 3.35, -4.43, 0xb2b4b2, 0.34], [7.35, 8.98, 6.7, 3.55, -4.75, 0xb2b4b2, 0.34],
        [8.9, 8.98, 6.65, 0.5, 0.1, 0xb2b4b2, 0.3], [1.8, 2.6, 0.05, 0.65, -0.6, 0xcf9fa2, 0.7],
        [1.72, 2.68, -0.6, 0.12, -0.52, 0xa0645c, 0.85], [1.9, 2.1, -0.72, 0.28, -0.8, 0x6f7c8c, 0.2],
        [2.3, 2.5, -0.72, 0.18, -0.8, 0x6f7c8c, 0.2],
       [3.02, 3.44, 2.4, 1.7, 0.07, 0xaebfc2], [3.52, 4.72, 2.4, 1.7, 0.07, 0x6f727c], [4.8, 5.32, 2.4, 1.65, 0.07, 0xaebfc2],
       [2.85, 5.5, 2.57, 0.1, 0.14, 0xe6e2e0], [2.8, 3.95, 4.35, 1.18, 0.05, 0xe6e2e0], [2.92, 3.82, 4.25, 0.98, 0.06, 0xe6e2e0],
       [3.01, 3.73, 4.16, 0.8, 0.08, 0x5b6a72], [3.01, 3.73, 3.78, 0.05, 0.1, 0xe6e2e0, 0.03], [4.18, 5.05, 4.35, 1.1, 0.05, 0xe6e2e0],
       [4.28, 4.95, 4.25, 0.9, 0.06, 0xe6e2e0], [4.37, 4.86, 4.16, 0.72, 0.08, 0x5b6a72], [4.37, 4.86, 3.82, 0.05, 0.1, 0xe6e2e0, 0.03]],
      struts: [[8.95, 5.45, 8.95, 5.15, 0.1, 0xeeeeee, 0.06]],
      hedges: [[-0.9, 0.3, 0.6, 2.7], [4.75, 7, 0.8, 4.2], [2.2, 4.2, 1.2, 1.9], [-1, 7.3, 2, 0.6]] }, 1, 1)],
    [-6902.23,
      box({ wall: 0xcf9fa2, trim: 0xe6e2e0, door: 0xcf9fa2, garage: false, blank: 1, bare: true, fascia: 0x4e3640, tile: 0xa0645c,
        storey: 3.15, mansards: [[-0.1, 1.8, 0, 0.85, 1, 0.35, 2]],
        slabs: [[0.35, 1.15, 2.55, 1.5, 0.05, 0xe6e2e0], [0.44, 1.06, 2.46, 1.32, 0.07, 0x5b6a72],
        [0.44, 1.06, 1.82, 0.05, 0.09, 0xe6e2e0, 0.03]] }, 1, 1)],
    [-6908.46, low(0xcf9fa2, -5.7, 6.35)],
    [-6886.79, side(0xcf9fa2)],
    [-6902.39, side(0xcf9fa2)],
  ],
  // 2930: maroon plaster with grey strips, two gables side by side, a porch behind a stepped opening over a swelling balcony, and a window that steps up under a brown hood.
  '0027491': [
    [-6908.5,
      box({ wall: 0x63474b, trim: 0x8f888c, door: 0x63474b, garage: false, blank: 1, bare: true, drop: 0.65, fascia: 0x8f888c,
        tile: 0xb5543f, end: 0x63474b, rake: 0xb5543f, storey: 3.1, slopes: [[-0.1, 0, 4.75, -1.75, 11], [7.4, -0.6, 4.75, -1.75, 11]],
      slabs: [[1.9, 7.25, 0.1, 0.75, 0, 0x63474b, 0.3], [0.4, 1.9, 0.1, 0.26, 0, 0x63474b, 0.3], [0.68, 2.14, 1.8, 1.2, 0.03, 0x1c1719],
        [0.82, 2, 0.6, 0.2, 0.03, 0x1c1719], [1.2, 1.65, 0.4, 0.15, 0.03, 0x1c1719], [0.68, 0.98, 1.8, 1.1, 0.04, 0x5a4244],
        [0.5, 2.25, 1.95, 0.13, 0.5, 0x77585a], [0.6, 2.15, 2.85, 0.93, 0.38, 0x63474b], [0.5, 2.25, 2.7, 0.52, 0.48, 0x63474b],
        [0.66, 2.1, 3.1, 0.24, 0.34, 0x4b4058], [4.6, 4.9, -0.92, 0.48, 0.04, 0x3a2629],
        [3.32, 6.05, 2.05, 1.57, 0.05, 0x8f888c], [4.02, 5.3, 0.5, 0.5, 0.05, 0x8f888c], [4.18, 5.14, 0, 0.22, 0.05, 0x8f888c],
        [3.42, 3.94, 1.95, 1.35, 0.07, 0xa9b4b8], [4.1, 5.24, 1.95, 1.35, 0.07, 0x8c999f], [4.1, 5.24, 0.44, 0.36, 0.07, 0x7d8b93],
        [4.25, 5.08, 0.08, 0.23, 0.07, 0x7d8b93], [5.4, 5.96, 1.95, 1.35, 0.07, 0xa9b4b8], [2.85, 3.02, 2.5, 0.65, 0.3, 0x8f888c, 0.3],
        [2.9, 5.3, 2.1, 0.1, 0.35, 0x8f888c], [3.85, 5.25, 4.22, 0.54, 0.05, 0x8f888c], [3.95, 5.15, 4.12, 0.36, 0.07, 0x26262e],
        [2.55, 2.78, -0.25, 0.37, 0.18, 0x3a2a2e], [6.75, 6.98, -0.15, 0.35, 0.18, 0x3a2a2e]],
      struts: [[0.75, 3.12, 1.35, 3.95, 0.16, 0x8f888c, 0.13], [2, 3.12, 1.4, 3.95, 0.16, 0x8f888c, 0.13],
        [1.38, 3.12, 1.38, 4, 0.2, 0x8f888c, 0.13], [3.15, 0.3, 3.9, 0.15, 0.14, 0x71453a, 0.26],
        [3.9, 0.15, 4.2, -0.4, 0.14, 0x71453a, 0.24], [4.15, -0.42, 5.25, -0.42, 0.14, 0x71453a, 0.26],
        [5.2, -0.4, 5.5, 0.15, 0.14, 0x71453a, 0.24], [5.5, 0.15, 6.3, 0.38, 0.14, 0x71453a, 0.26],
        [4.75, -1.75, 4.75, -2.05, 0.1, 0x8f888c, 0.14]], hedges: [[-0.95, 0.4, 0.9, 3.3], [2.4, 5.1, 1.5, 2.3], [5.3, 7.5, 0.9, 3.4]],
        plants: [0.8, 1.6] }, 1, 1)],
    [-6906.59,
      box({ wall: 0x63474b, trim: 0x8f888c, door: 0x63474b, garage: false, blank: 1, bare: true, fascia: 0x8f888c, tile: 0xb5543f,
        end: 0x63474b, rake: 0xb5543f, storey: 3.05, saddle: [-0.35, 4.25, 6, 1.2, 0, false, 0.1],
      battens: [[0.7, 2.8, 0.16, 0x2f2c2c, 4.65, 0.95, 1.35]],
      slabs: [[0, 3.35, 2.63, 0.16, 0.05, 0x8f888c], [0, 3.35, 0.75, 0.14, 0.05, 0x8f888c], [0.92, 2.98, 2.47, 1.74, 0.05, 0x8f888c],
        [1.65, 2.35, 0.75, 0.35, 0.05, 0x8f888c], [0.85, 1.02, 0.65, 0.65, 0.05, 0x8f888c], [1.05, 1.6, 2.4, 1.57, 0.06, 0x4a3c42],
        [1.14, 1.51, 2.31, 1.39, 0.08, 0xb4bcba], [1.73, 2.27, 2.4, 1.87, 0.06, 0x4a3c42], [1.82, 2.18, 2.31, 1.69, 0.08, 0x6d777c],
        [2.38, 2.9, 2.4, 1.53, 0.06, 0x4a3c42], [2.47, 2.81, 2.31, 1.35, 0.08, 0xb4bcba], [1.85, 2.1, -0.55, 0.35, 0.15, 0x3a2a2e],
        [2.85, 3.35, 5.95, 2.2, 1.3, 0x8a6a5c, 1.3], [2.62, 2.85, 5.95, 2.01, 1.3, 0x8a6a5c, 1.2],
        [2.38, 2.62, 5.95, 1.82, 1.3, 0x8a6a5c, 1.2], [2.15, 2.38, 5.95, 1.63, 1.3, 0x8a6a5c, 1.2],
        [1.91, 2.15, 5.95, 1.44, 1.3, 0x8a6a5c, 1.2], [1.68, 1.91, 5.95, 1.25, 1.3, 0x8a6a5c, 1.2],
        [1.44, 1.68, 5.95, 1.06, 1.3, 0x8a6a5c, 1.2], [1.21, 1.44, 5.95, 0.87, 1.3, 0x8a6a5c, 1.2],
        [0.97, 1.21, 5.95, 0.68, 1.3, 0x8a6a5c, 1.2], [0.73, 0.97, 5.95, 0.49, 1.3, 0x8a6a5c, 1.2],
        [2.85, 3.35, 5.95, 1.7, 1.4, 0x63474b, 0.18], [2.54, 2.85, 5.95, 1.66, 1.4, 0x63474b, 0.18],
        [2.24, 2.54, 5.95, 1.58, 1.4, 0x63474b, 0.18], [1.93, 2.24, 5.95, 1.5, 1.4, 0x63474b, 0.18],
        [1.62, 1.93, 5.95, 1.43, 1.4, 0x63474b, 0.18], [1.32, 1.62, 5.95, 1.35, 1.4, 0x63474b, 0.18],
        [1.01, 1.32, 5.95, 1.28, 1.4, 0x63474b, 0.18], [0.71, 1.01, 5.95, 1.21, 1.4, 0x63474b, 0.18],
        [0.4, 0.71, 5.95, 1.13, 1.4, 0x63474b, 0.18], [0.1, 0.5, 5.85, 2.1, 1.5, 0x63474b, 0.5],
        [0.05, 0.55, 3.75, 0.1, 1.55, 0xa77c70, 0.6]], discs: [[2, -0.55, 0.1, 0.1, 0.07, 0x3a3038, 0x3a3038]] }, 1, 1)],
    [-6906.96, low(0x63474b, 3, 0.65)],
    [-6892.48, side(0x63474b)],
    [-6909.22, side(0x63474b)],
  ],
  // 2934: white plaster, a long tiled slope from the porch up to the gable over an arched window, and a north room with domed pylons either side of a tile strip.
  '0078203': [
    [-6910.28,
      box({ wall: 0xdfe1db, trim: 0xeeeeec, door: 0xdfe1db, garage: false, blank: 1, bare: true, drop: 1.55, fascia: 0xeeeeec,
        tile: 0xac5140, end: 0xdfe1db, rake: 0xac5140, storey: 2.1,
        slopes: [[-0.6, 0.05, 4.45, -2.15, 9], [6.65, -0.98, 4.45, -2.15, 9], [-0.6, 0.05, 1.7, -0.92, 1, 0.95],
        [3.05, -0.1, 1.7, -0.92, 2.4, 0.95]],
      slabs: [[2.25, 6.45, 0.1, 1.1, 0, 0xdfe1db, 0.3], [0.5, 2.25, 0.1, 0.5, 0, 0xdfe1db, 0.3], [0, 6.45, 0.1, 1.65, -9, 0xdfe1db, 0.2],
        [-0.12, 0.02, 0.1, 1.65, -1.7, 0xdfe1db, 7.4], [6.33, 6.45, 0.1, 1.1, 0, 0xdfe1db, 9], [0.05, 2.75, 3.8, 3.8, 0.65, 0xdfe1db, 0.7],
        [0.3, 2.6, 0.05, 0.35, 0.65, 0xdfe1db, 0.7], [1.55, 1.85, -0.35, 0.3, 0.72, 0xdfe1db], [2.5, 2.75, 0.5, 0.5, 0.78, 0xdfe1db],
        [3.05, 5.3, 2.2, 0.12, 0.18, 0xeeeeec], [-0.15, 0, 3.7, 3.2, 0.1, 0xdfe1db, 1.7]],
      struts: [[3.1, -0.8, 3.9, -1.35, 0.05, 0xcfd1cb, 0.08], [4.9, -1.4, 5.8, -1, 0.05, 0xcfd1cb, 0.08],
        [5.8, -1, 6.2, -0.4, 0.05, 0xcfd1cb, 0.08]],
        rounds: [[1.55, 2.5, 1.4, 2.2, 0.65, 0xeeeeec, undefined, 0.67], [1.55, 2.5, 1.2, 2.1, 0.6, 0x54504e, undefined, 0.69],
        [4.18, 2.1, 2, 2.4, 0.98, 0xeeeeec, undefined, 0.05], [4.18, 2, 1.68, 2.16, 0.84, 0xb5b9c6, undefined, 0.08],
        [4.45, -1.45, 0.6, 0.25, 0.3, 0xcfd1cb]], hedges: [[0.35, 3.9, 1.9, 2.1], [5.2, 7, 1.1, 1.6]], plants: [4.4, 5] }, 1, 1)],
    [-6908.2,
      box({ wall: 0xdfe1db, trim: 0xeeeeec, door: 0xdfe1db, garage: false, blank: 1, bare: true, fascia: 0xdfe1db, tile: 0xac5140,
        storey: 3.35, mansards: [[1.2, 2.65, 0.23, 0.5, 0.4, 0.25, 0.3]],
      battens: [[1.36, 2.76, 0.35, 0xeeeeec, 3.01, 1.85, 0.15]],
      slabs: [[0.2, 1.25, 5.65, 6, 0.1, 0xdfe1db, 0.9], [0.3, 1.15, -0.35, 0.2, 0.08, 0xdfe1db, 0.85],
        [2.6, 3.6, 0.45, 0.75, 0.1, 0xdfe1db, 0.9], [2.7, 3.5, -0.3, 0.17, 0.08, 0xdfe1db, 0.85], [1.1, 3.02, 3.1, 2.03, 0.12, 0xeeeeec],
        [1.19, 2.93, 3.01, 1.85, 0.14, 0xadb7c6], [1.25, 2.7, 0.5, 0.13, 0.06, 0xcfd1cb], [2.5, 3.4, 5.85, 2.4, 1.5, 0x8f4740, 1.5],
        [2.35, 2.5, 5.85, 2.21, 1.5, 0x8f4740, 1.1], [2.21, 2.35, 5.85, 2.02, 1.5, 0x8f4740, 1.1],
        [2.06, 2.21, 5.85, 1.83, 1.5, 0x8f4740, 1.1], [1.92, 2.06, 5.85, 1.64, 1.5, 0x8f4740, 1.1],
        [1.77, 1.92, 5.85, 1.45, 1.5, 0x8f4740, 1.1], [1.63, 1.77, 5.85, 1.25, 1.5, 0x8f4740, 1.1],
        [1.48, 1.63, 5.85, 1.06, 1.5, 0x8f4740, 1.1], [1.34, 1.48, 5.85, 0.87, 1.5, 0x8f4740, 1.1],
        [1.19, 1.34, 5.85, 0.68, 1.5, 0x8f4740, 1.1], [1.05, 1.19, 5.85, 0.49, 1.5, 0x8f4740, 1.1],
        [2.5, 3.4, 5.85, 2.35, 1.6, 0xdfe1db, 0.18], [2.2, 2.5, 5.85, 2.15, 1.6, 0xdfe1db, 0.18],
        [1.9, 2.2, 5.85, 1.83, 1.6, 0xdfe1db, 0.18], [1.6, 1.9, 5.85, 1.5, 1.6, 0xdfe1db, 0.18],
        [1.3, 1.6, 5.85, 1.18, 1.6, 0xdfe1db, 0.18]],
      struts: [[1.25, 2.65, 1.6, 2.35, 0.17, 0xeeeeec, 0.06], [1.6, 1.7, 2.05, 1.4, 0.17, 0xeeeeec, 0.06],
        [2.05, 1.4, 2.5, 1.6, 0.17, 0xeeeeec, 0.06], [2.35, 1.95, 2.75, 2.25, 0.17, 0xeeeeec, 0.06],
        [0.8, 4.4, 2.3, 3.5, 0.5, 0xeeeeec, 0.05]], plants: [2, 2.6], hedges: [[-1.2, 0.6, 2.4, 0.8]] }, 1, 1)],
    [-6910.31, low(0xdfe1db, -9, 0.55)],
    [-6908.55, low(0xdfe1db, 3, 1.55)],
    [-6898.62, side(0xdfe1db)],
  ],
  // 2940: grey plaster with blue and white woodwork under red tiles, a canted bay between turned columns, a swelling balcony before an arched porch, and a shuttered window over brick steps.
  '0043777': [
    [-6910.77,
      box({ wall: 0xa8a3a1, trim: 0x62749a, door: 0xa8a3a1, garage: false, blank: 1, bare: true, drop: 0.7, fascia: 0xa8a3a1,
        tile: 0xaf4d3f, end: 0xa8a3a1, rake: 0xaf4d3f, storey: 2.8, slopes: [[0, 0, 4.4, -1.8, 9], [6.85, -0.7, 4.4, -1.8, 9]],
      battens: [[3.85, 5.05, 0.14, 0x3c4358, 3.85, 0.73, 0.14]],
      rounds: [[1.42, 1.5, 1.44, 1.42, 0.7, 0x2b272a, undefined, 0.04], [1.48, 3.4, 0.72, 0.4, 0.35, 0x8f8a89, undefined, 0.04]],
      slabs: [[1.8, 6.75, 0.1, 0.8, 0, 0xa8a3a1, 0.3], [0.5, 1.8, 0.1, 0.28, 0, 0xa8a3a1, 0.3], [2.7, 6.2, 2.48, 3.13, 0.32, 0xa8a3a1],
        [3.45, 5.72, 2.48, 3.13, 0.62, 0xa8a3a1], [2.6, 6.35, -0.58, 0.14, 0.48, 0xb9b5b3], [3.35, 5.85, -0.58, 0.16, 0.78, 0xb9b5b3],
        [2.62, 6.3, 1.84, 0.14, 0.42, 0x62749a], [3.35, 5.82, 1.84, 0.14, 0.72, 0x62749a], [3, 5.95, 2.55, 0.09, 0.4, 0xb9b5b3],
        [2.76, 3.42, 1.7, 2.15, 0.33, 0x62749a], [2.85, 3.33, 1.61, 1.97, 0.35, 0x9fabbb], [3.66, 5.5, 1.7, 2.2, 0.63, 0x62749a],
        [3.78, 5.38, 1.62, 2, 0.65, 0xe9e9e6], [3.9, 5.26, 1.52, 1.8, 0.66, 0xbfc1bd], [5.74, 6.16, 1.7, 2.15, 0.33, 0x62749a],
        [5.83, 6.07, 1.61, 1.97, 0.35, 0x9fabbb], [3.46, 3.64, 1.7, 2.3, 0.74, 0xeaeae8, 0.18], [5.52, 5.7, 1.7, 2.3, 0.74, 0xeaeae8, 0.18],
       [1.1, 1.65, 1.35, 0.75, 0.05, 0x5d6068], [0.34, 0.68, 1.5, 0.6, 0.1, 0xeaeae8], [0.3, 0.74, 0.9, 0.16, 0.14, 0xeaeae8],
       [0.55, 2.35, 2.45, 0.97, 0.45, 0xa8a3a1], [0.38, 2.52, 2.3, 0.58, 0.58, 0xb4b0ae], [0.6, 2.3, 1.6, 0.12, 0.55, 0xb9b5b3],
       [0.62, 2.28, 2.88, 0.36, 0.36, 0xa8a3a1], [0.55, 2.35, 2.6, 0.08, 0.42, 0xb9b5b3], [2.3, 2.85, 4.1, 1.45, 0.28, 0xa8a3a1],
       [2.22, 2.92, 5.3, 1.2, 0.4, 0xa8a3a1], [0.78, 2.18, 4.7, 1.3, 0.04, 0x8f8a89], [3.72, 5.18, 3.9, 0.82, 0.05, 0x3c4358],
       [3.85, 5.05, 3.78, 0.58, 0.07, 0x6d747c]],
      discs: [[4.4, 2, 0.13, 0.15, 0.1, 0x8d6a66, 0x8d6a66]], hedges: [[1, 1.95, 0.9, 1.4], [3.55, 4.65, 1, 1.3]], plants: [5.4, 6.2] }, 1,
      1)],
    [-6908.81,
      box({ wall: 0xa8a3a1, trim: 0x62749a, door: 0xa8a3a1, garage: false, blank: 1, bare: true, drop: 0.05, fascia: 0xe2e2e0,
        tile: 0xaf4d3f, storey: 3.25, mansards: [[-0.15, 3.6, 0, 0.75, 0.9, 0.35, 4]],
      slabs: [[0.55, 3.15, 0.4, 0.3, 0.1, 0x62749a], [0.62, 3.15, 2.25, 1.9, 0.05, 0x62749a], [0.6, 3.2, 2.3, 0.17, 0.14, 0x62749a],
        [0.66, 0.8, 2.6, 0.35, 0.14, 0x62749a], [0.84, 3, 2.1, 1.71, 0.07, 0xe9e9e6], [0.92, 1.52, 2.03, 1.56, 0.08, 0xbcc1c6],
        [1.66, 2.24, 2.03, 1.56, 0.08, 0xd0d2d0], [2.38, 2.94, 2.03, 1.56, 0.08, 0xd0d2d0], [1.66, 2.24, 0.5, 0.03, 0.09, 0x9a9fa4],
        [1.66, 2.24, 0.64, 0.03, 0.09, 0x9a9fa4], [1.66, 2.24, 0.78, 0.03, 0.09, 0x9a9fa4], [1.66, 2.24, 0.92, 0.03, 0.09, 0x9a9fa4],
        [1.66, 2.24, 1.06, 0.03, 0.09, 0x9a9fa4], [1.66, 2.24, 1.2, 0.03, 0.09, 0x9a9fa4], [1.66, 2.24, 1.34, 0.03, 0.09, 0x9a9fa4],
        [1.66, 2.24, 1.48, 0.03, 0.09, 0x9a9fa4], [1.66, 2.24, 1.62, 0.03, 0.09, 0x9a9fa4], [1.66, 2.24, 1.76, 0.03, 0.09, 0x9a9fa4],
        [1.66, 2.24, 1.9, 0.03, 0.09, 0x9a9fa4], [2.38, 2.94, 0.5, 0.03, 0.09, 0x9a9fa4], [2.38, 2.94, 0.64, 0.03, 0.09, 0x9a9fa4],
        [2.38, 2.94, 0.78, 0.03, 0.09, 0x9a9fa4], [2.38, 2.94, 0.92, 0.03, 0.09, 0x9a9fa4], [2.38, 2.94, 1.06, 0.03, 0.09, 0x9a9fa4],
        [2.38, 2.94, 1.2, 0.03, 0.09, 0x9a9fa4], [2.38, 2.94, 1.34, 0.03, 0.09, 0x9a9fa4], [2.38, 2.94, 1.48, 0.03, 0.09, 0x9a9fa4],
        [2.38, 2.94, 1.62, 0.03, 0.09, 0x9a9fa4], [2.38, 2.94, 1.76, 0.03, 0.09, 0x9a9fa4], [2.38, 2.94, 1.9, 0.03, 0.09, 0x9a9fa4],
        [-0.3, 1.15, 6.15, 0.6, 2.3, 0xb58258, 0.32], [-0.3, 1.15, 6.15, 0.8, 2, 0xb58258, 0.32],
        [-0.3, 1.15, 6.15, 1, 1.7, 0xb58258, 0.32], [-0.3, 1.15, 6.15, 1.2, 1.4, 0xb58258, 0.32],
        [-0.3, 1.15, 6.15, 1.4, 1.1, 0xb58258, 0.32], [2.8, 3.2, 4.95, 1.7, 1.4, 0xb58258, 1.4],
        [2.56, 2.8, 4.95, 1.5, 1.4, 0xb58258, 1.3], [2.31, 2.56, 4.95, 1.3, 1.4, 0xb58258, 1.3],
        [2.07, 2.31, 4.95, 1.1, 1.4, 0xb58258, 1.3], [1.83, 2.07, 4.95, 0.9, 1.4, 0xb58258, 1.3],
        [1.59, 1.83, 4.95, 0.7, 1.4, 0xb58258, 1.3], [1.34, 1.59, 4.95, 0.5, 1.4, 0xb58258, 1.3], [2.8, 3.2, 4.95, 2, 1.5, 0xa8a3a1, 0.18],
        [2.48, 2.8, 4.95, 1.82, 1.5, 0xa8a3a1, 0.18], [2.16, 2.48, 4.95, 1.52, 1.5, 0xa8a3a1, 0.18],
        [1.84, 2.16, 4.95, 1.22, 1.5, 0xa8a3a1, 0.18], [1.52, 1.84, 4.95, 0.92, 1.5, 0xa8a3a1, 0.18],
        [1.2, 1.52, 4.95, 0.62, 1.5, 0xa8a3a1, 0.18], [-0.9, -0.05, 5.85, 1.5, 2.4, 0xa8a3a1, 1.6],
        [-0.3, 0, 5.85, 2.5, 0.8, 0xa8a3a1, 0.8], [1, 1.4, 3.67, 0.08, 0.05, 0x2c2c30]], hedges: [[1.1, 3, 2.3, 2.1]] }, 1, 1)],
    [-6909.17, low(0xa8a3a1, 3, 0.7)],
    [-6894.52, side(0xa8a3a1)],
    [-6911.45, side(0xa8a3a1)],
  ],
  // 2946: yellow plaster, a pointed window framed in dark blue under a small gable between domed buttresses, a vent chimney, and red steps between curving walls up to an arched porch with black columns.
  '0085046': [
    [-6912.03,
      box({ wall: 0xbfb88e, trim: 0xe9e9ea, door: 0xbfb88e, garage: false, blank: 1, bare: true, fascia: 0xbfb88e, tile: 0x9c4b41,
        end: 0xbfb88e, rake: 0x9c4b41, storey: 3.75, saddle: [1.1, 5.25, 7, 1.05, 0, false, -0.27],
      slabs: [[1.1, 5.25, 0.15, 0.17, 0.05, 0xbfb88e], [0.3, 1.15, 0.4, 0.87, 0.16, 0xbfb88e, 1],
        [0.4, 1.05, -0.47, 0.18, 0.1, 0xbfb88e, 0.85], [0.35, 1.1, 5.35, 4.95, 0.08, 0xbfb88e], [5.2, 6.02, 0.45, 0.85, 0.16, 0xbfb88e, 1],
        [5.3, 5.92, -0.4, 0.2, 0.1, 0xbfb88e, 0.85], [5.25, 5.8, 5.35, 4.9, 0.08, 0xbfb88e], [0.55, 0.9, 3.25, 2.55, 0.1, 0xaaa37c],
        [5.4, 5.7, 3.25, 2.55, 0.1, 0xaaa37c], [-0.05, 0.55, 0.15, 0.8, -1, 0xbfb88e, 0.7], [0.05, 0.6, -0.65, 0.12, -0.95, 0x35343c, 0.6],
        [0.2, 0.45, -0.77, 0.23, -1.1, 0x35343c, 0.25], [0.1, 0.55, -1, 0.11, -1, 0x35343c, 0.45],
        [2.08, 4.42, 3.43, 0.55, 0.05, 0x2b2e4c], [2.09, 4.41, 2.88, 0.16, 0.05, 0x2b2e4c], [2.11, 4.39, 2.72, 0.16, 0.05, 0x2b2e4c],
        [2.16, 4.34, 2.55, 0.16, 0.05, 0x2b2e4c], [2.22, 4.28, 2.39, 0.16, 0.05, 0x2b2e4c], [2.3, 4.2, 2.23, 0.16, 0.05, 0x2b2e4c],
        [2.39, 4.11, 2.07, 0.16, 0.05, 0x2b2e4c], [2.49, 4.01, 1.9, 0.16, 0.05, 0x2b2e4c], [2.61, 3.89, 1.74, 0.16, 0.05, 0x2b2e4c],
        [2.73, 3.77, 1.58, 0.16, 0.05, 0x2b2e4c], [2.87, 3.63, 1.42, 0.16, 0.05, 0x2b2e4c], [3.01, 3.49, 1.25, 0.16, 0.05, 0x2b2e4c],
        [3.17, 3.33, 1.09, 0.16, 0.05, 0x2b2e4c], [2.2, 4.3, 3.35, 0.41, 0.07, 0xaab9c2], [2.2, 4.3, 2.94, 0.15, 0.07, 0xaab9c2],
        [2.23, 4.27, 2.79, 0.15, 0.07, 0xaab9c2], [2.27, 4.23, 2.63, 0.15, 0.07, 0xaab9c2], [2.33, 4.17, 2.48, 0.15, 0.07, 0xaab9c2],
        [2.4, 4.1, 2.32, 0.15, 0.07, 0xaab9c2], [2.48, 4.02, 2.17, 0.15, 0.07, 0xaab9c2], [2.57, 3.93, 2.01, 0.15, 0.07, 0xaab9c2],
        [2.67, 3.83, 1.86, 0.15, 0.07, 0xaab9c2], [2.78, 3.72, 1.71, 0.15, 0.07, 0xaab9c2], [2.91, 3.59, 1.55, 0.15, 0.07, 0xaab9c2],
        [3.04, 3.46, 1.4, 0.15, 0.07, 0xaab9c2], [3.18, 3.32, 1.24, 0.15, 0.07, 0xaab9c2], [1.85, 4.65, 3.63, 0.22, 0.2, 0xe9e9ea],
        [4.15, 4.6, 3.85, 0.22, 0.16, 0xe9e9ea], [1.9, 2.3, 3.85, 0.22, 0.16, 0xe9e9ea], [2.5, 3.82, 4.63, 0.66, 0.05, 0xe9e9ea],
        [2.6, 3.72, 4.53, 0.46, 0.07, 0x84968f], [2.85, 3.5, -0.07, 0.14, 0.1, 0x8d7a5c], [1.15, 5.2, 5.45, 0.7, 0.05, 0x94857a],
        [0, 0.1, 5.15, 4.8, 0.06, 0x5f3034], [-0.02, 0.35, 0.35, 0.12, 0.1, 0x5f3034]],
      hedges: [[0.85, 2.2, 1, 3.3], [4.8, 6.35, 1, 3.1]] }, 1, 1)],
    [-6908.07,
      box({ wall: 0xbfb88e, trim: 0xe9e9ea, door: 0xbfb88e, garage: false, blank: 1, bare: true, drop: 0.15, fascia: 0xbfb88e,
        tile: 0x9c4b41, storey: 3.2, mansards: [[-0.2, 2.7, 0, 0.6, 0.6, 0.35, 0.8], [1.55, 3.3, 0.6, 0.7, 0.7, 1.15, 0.2]],
      rounds: [[2.26, 2.85, 0.84, 1.9, 0.42, 0x6a5a3c, undefined, 0.92], [3.1, 2.85, 0.2, 1.65, 0.12, 0x6a5a3c, undefined, 0.92]],
      slabs: [[0.25, 1.75, 3, 2.1, 0.05, 0x6a6a5c], [0.33, 1.68, 2.92, 1.57, 0.07, 0xa3bfc8], [0.33, 1.68, 1.3, 0.32, 0.07, 0x8fa9b4],
        [0.15, 1.6, 3.15, 0.17, 0.14, 0xe9e9ea], [1.6, 3.2, 5.4, 4.9, 0.9, 0xbfb88e, 1], [2.1, 2.6, 2.85, 1.55, 0.94, 0x54402e],
        [1.68, 1.84, 2.6, 0.75, 1, 0x1f2126, 0.16], [1.62, 1.9, 2.84, 0.24, 1.04, 0xe9e9ea, 0.24],
        [1.62, 1.9, 1.85, 0.2, 1.04, 0x9a8c66, 0.24], [2.72, 2.9, 2.6, 0.75, 1, 0x1f2126, 0.16],
        [2.66, 2.96, 2.8, 0.2, 1.04, 0xe9e9ea, 0.24], [2.66, 2.96, 1.85, 0.2, 1.04, 0x9a8c66, 0.24],
        [2.3, 3.2, 5.7, 2.25, 2, 0x8f4740, 2], [2.03, 2.3, 5.7, 2.05, 2, 0x8f4740, 1.15], [1.76, 2.03, 5.7, 1.86, 2, 0x8f4740, 1.15],
        [1.49, 1.76, 5.7, 1.66, 2, 0x8f4740, 1.15], [1.22, 1.49, 5.7, 1.47, 2, 0x8f4740, 1.15], [0.95, 1.22, 5.7, 1.27, 2, 0x8f4740, 1.15],
        [0.68, 0.95, 5.7, 1.08, 2, 0x8f4740, 1.15], [0.41, 0.68, 5.7, 0.88, 2, 0x8f4740, 1.15], [0.14, 0.41, 5.7, 0.69, 2, 0x8f4740, 1.15],
        [-0.13, 0.14, 5.7, 0.49, 2, 0x8f4740, 1.15], [2.3, 3.2, 5.7, 2.82, 2.1, 0xbfb88e, 0.18],
        [1.93, 2.3, 5.7, 2.55, 2.1, 0xbfb88e, 0.18], [1.57, 1.93, 5.7, 2.09, 2.1, 0xbfb88e, 0.18],
        [1.2, 1.57, 5.7, 1.63, 2.1, 0xbfb88e, 0.18], [-0.6, 0.1, 5.5, 1.35, 1.2, 0xbfb88e, 0.2],
        [0.1, 1.6, 5.5, 1.5, 1.2, 0xbfb88e, 0.31]], struts: [[0.1, 4.1, 1.7, 2.9, 1.2, 0xbfb88e, 0.2]], plants: [2.2, 2.9] }, 1, 1)],
    [-6908.79, low(0xbfb88e, 4, 4.95)],
    [-6909.68, low(0xbfb88e, 2, 4.95)],
    [-6909.82, low(0xbfb88e, 4, 4.95)],
    [-6912.09, low(0xbfb88e, 4, 4.95)],
    [-6897.49, side(0xbfb88e)],
    [-6912.62, side(0xbfb88e)],
  ],
  // 2950: beige plaster, a shouldered window behind an iron rail under a long gable, a round stair tower with slots and a sailing vane over an arched door, a panelled balcony, and a south room with a scrolled buttress.
  '0034664': [
    [-6910.67,
      box({ wall: 0xc4b8a6, trim: 0xd2c8b8, door: 0xc4b8a6, garage: false, blank: 1, bare: true, fascia: 0xc4b8a6, tile: 0x8f4440,
        end: 0xc4b8a6, rake: 0x8f4440, storey: 3.55, slopes: [[-0.7, 0.05, 3.3, -1.7, 9], [5.45, -0.65, 3.3, -1.7, 9]],
        turrets: [[5.5, 0.35, 1.4, -1.25, 0.7, 0xc4b8a6, [0.85, 2.95, 1.5]]],
      battens: [[2.2, 4.75, 0.14, 0x2f2c2c, 2.25, 0.78, 0.34]],
      rounds: [[0.06, 5.45, 0.72, 2.45, 0.3, 0x5d5348, undefined, 0.57]],
      slabs: [[1, 4.5, 0.1, 0.8, 0, 0xc4b8a6, 0.3], [0.2, 1, 0.1, 0.43, 0, 0xc4b8a6, 0.3], [2.2, 4.68, 2.35, 1.72, 0.05, 0xd9d0c2],
        [2.42, 4.45, 0.63, 0.28, 0.05, 0xd9d0c2], [2.7, 4.18, 0.35, 0.28, 0.05, 0xd9d0c2], [3.02, 3.86, 0.07, 0.2, 0.05, 0xd9d0c2],
        [2.34, 4.42, 2.23, 1.53, 0.07, 0xa9b6b8], [2.6, 4.28, 0.7, 0.25, 0.07, 0xa9b6b8], [2.85, 4.02, 0.45, 0.26, 0.07, 0xa9b6b8],
        [4.55, 5, 5.55, 4.7, 0.25, 0xc4b8a6], [4.5, 5.1, 0.85, 0.2, 0.32, 0xd2c8b8], [2.15, 4.8, 1.49, 0.05, 0.34, 0x2f2c2c, 0.05],
        [4.95, 5.2, 0, 1.1, 1.72, 0x8f8270, 0.2], [5.85, 6.1, 0, 1.1, 1.72, 0x8f8270, 0.2], [4.5, 6.9, 5.95, 3, 1.95, 0x8f4740, 1.95],
        [4.32, 4.5, 5.95, 2.81, 1.95, 0x8f4740, 1.25], [4.14, 4.32, 5.95, 2.61, 1.95, 0x8f4740, 1.25],
        [3.96, 4.14, 5.95, 2.42, 1.95, 0x8f4740, 1.25], [3.79, 3.96, 5.95, 2.23, 1.95, 0x8f4740, 1.25],
        [3.61, 3.79, 5.95, 2.04, 1.95, 0x8f4740, 1.25], [3.43, 3.61, 5.95, 1.84, 1.95, 0x8f4740, 1.25],
        [3.25, 3.43, 5.95, 1.65, 1.95, 0x8f4740, 1.25], [3.07, 3.25, 5.95, 1.46, 1.95, 0x8f4740, 1.25],
        [2.89, 3.07, 5.95, 1.26, 1.95, 0x8f4740, 1.25], [2.71, 2.89, 5.95, 1.07, 1.95, 0x8f4740, 1.25],
        [2.54, 2.71, 5.95, 0.88, 1.95, 0x8f4740, 1.25], [2.36, 2.54, 5.95, 0.69, 1.95, 0x8f4740, 1.25],
        [2.18, 2.36, 5.95, 0.49, 1.95, 0x8f4740, 1.25], [4.5, 6.9, 5.95, 3.15, 2.05, 0xc4b8a6, 0.18],
        [4.16, 4.5, 5.95, 3.02, 2.05, 0xc4b8a6, 0.18], [3.82, 4.16, 5.95, 2.8, 2.05, 0xc4b8a6, 0.18],
        [3.48, 3.82, 5.95, 2.58, 2.05, 0xc4b8a6, 0.18], [3.14, 3.48, 5.95, 2.36, 2.05, 0xc4b8a6, 0.18],
        [2.8, 3.14, 5.95, 2.14, 2.05, 0xc4b8a6, 0.18], [4.9, 5.7, 2.95, 0.35, 2.05, 0xc4b8a6, 0.18],
        [5.6, 7.6, 3.15, 0.9, 2.3, 0xc4b8a6, 1.4], [5.5, 7.7, 2.33, 0.12, 2.38, 0xd9d0c2, 1.5],
        [5.5, 7.7, 3.23, 0.12, 2.38, 0xd9d0c2, 1.5], [5.85, 6.55, 2.99, 0.54, 2.33, 0xb3a794], [6.75, 7.4, 2.99, 0.54, 2.33, 0xb3a794],
        [5.9, 7.2, 3.65, 0.45, 1.9, 0xc4b8a6, 1.1],
        [-0.5, -0.08, 5.75, 3.55, 0.55, 0xc4b8a6, 0.55], [-0.08, 0.34, 5.75, 3.35, 0.55, 0xc4b8a6, 0.55],
        [0.34, 0.76, 5.75, 3.15, 0.55, 0xc4b8a6, 0.55], [0.76, 1.18, 5.75, 2.95, 0.55, 0xc4b8a6, 0.55],
        [1.18, 1.6, 5.75, 2.75, 0.55, 0xc4b8a6, 0.55], [0.05, 0.38, 5.45, 2.15, 0.58, 0x2f2c2c]],
      struts: [[1, 0.95, 2.15, 0.4, 0.1, 0x8f4440, 0.16], [-0.6, 1.9, 1.75, 2.97, 0.36, 0x8f4440, 0.2, 0.1],
        [5.5, -1.9, 5.5, -2.5, 0.35, 0x2f2c2c, 0.05], [5.2, -2.15, 5.8, -2.15, 0.35, 0x2f2c2c, 0.05],
        [5.3, -2.45, 5.7, -2.45, 0.35, 0x2f2c2c, 0.07], [2.1, 3.65, 4.6, 2.35, 0.3, 0xd2c8b8, 0.08]],
        hedges: [[3.2, 3.8, 3, 1.5], [4.2, 7.4, 2.9, 1.6]] }, 1, 1)],
    [-6913.4,
      box({ wall: 0xc4b8a6, trim: 0xd2c8b8, door: 0xc4b8a6, garage: false, blank: 1, bare: true, fascia: 0xd2c8b8, tile: 0x8f4440,
        storey: 3.55, mansards: [[-1.6, 4.7, 0, 0.8, 1, 0.4, 6]],
      battens: [[1.45, 3.55, 0.14, 0x2f2c2c, 2.85, 0.75, 0.42]],
      rounds: [[2.3, 2.85, 1.7, 2.25, 0.85, 0xd9d0c2, undefined, 0.05], [2.3, 2.75, 1.46, 2.03, 0.78, 0x9fb2b8, undefined, 0.07]],
      slabs: [[2.25, 2.32, 2.75, 1.9, 0.08, 0x3a3a3e], [1.4, 3.6, 2.93, 0.1, 0.42, 0x2f2c2c, 0.4],
        [1.4, 3.6, 2.13, 0.06, 0.42, 0x2f2c2c, 0.05], [0.05, 0.4, 3.05, 0.65, 1, 0xc4b8a6, 1],
        [0.05, 0.4, 2.4, 0.45, 1.15, 0xc4b8a6, 1.15], [0.05, 0.4, 1.95, 0.45, 0.6, 0xc4b8a6, 0.6],
        [0.05, 0.4, 1.5, 0.45, 0.8, 0xc4b8a6, 0.8], [0.05, 0.4, 1.05, 0.6, 0.35, 0xc4b8a6, 0.35]], hedges: [[-0.3, 4.6, 1.6, 2.2]] }, 1,
        1)],
    [-6895.64, side(0xc4b8a6)],
    [-6913.81, side(0xc4b8a6)],
  ],
  // 2960: pale pink plaster, a gabled front with three arched windows behind iron, and a deep white timber balcony on braces under the eave. A hedge hides its entry.
  '0033967': [
    [-6914.25,
      box({ wall: 0xd5c4bf, trim: 0xeeeef0, door: 0xd5c4bf, garage: false, blank: 1, bare: true, fascia: 0xeeeef0, tile: 0x813f45,
        end: 0xd5c4bf, rake: 0xeeeef0, storey: 3.45, saddle: [-0.15, 3.85, 8, 1.2, 0, false, 0.8],
        mansards: [[3.7, 9.6, 0, 1.05, 1.2, 1.2, 5]],
      battens: [[0.4, 3.3, 0.15, 0x2f2c2c, 2.33, 0.63, 0.74], [4.6, 8.1, 0.36, 0xc9cbd2, 3.1, 0.7, 0.92],
        [6.08, 6.42, 0.34, 0xeeeef0, 2.96, 1.87, 0.09], [7.2, 7.5, 0.31, 0xeeeef0, 2.96, 1.87, 0.09],
        [6.2, 7.15, 0.13, 0x2f2c2c, 4.75, 0.65, 0.14]],
      rounds: [[0.78, 2.3, 0.6, 1.65, 0.3, 0xe4dad6, undefined, 0.52], [0.78, 2.2, 0.44, 1.47, 0.24, 0x8a93ab, undefined, 0.54],
        [1.85, 2.3, 1.2, 2.2, 0.6, 0xe4dad6, undefined, 0.52], [1.85, 2.2, 0.98, 1.99, 0.5, 0x8a93ab, undefined, 0.54],
        [2.92, 2.3, 0.6, 1.65, 0.3, 0xe4dad6, undefined, 0.52], [2.92, 2.2, 0.44, 1.47, 0.24, 0x8a93ab, undefined, 0.54]],
        slabs: [[-0.05, 3.75, 6.25, 6.25, 0.5, 0xd5c4bf], [0.35, 3.35, 2.45, 0.15, 0.68, 0xe4dad6], [0.5, 0.75, 2.73, 0.28, 0.6, 0xe4dad6],
        [1.7, 1.95, 2.73, 0.28, 0.6, 0xe4dad6], [2.9, 3.15, 2.73, 0.28, 0.6, 0xe4dad6], [0.35, 3.35, 1.73, 0.05, 0.74, 0x2f2c2c, 0.05],
        [3.88, 9, 3.4, 0.25, 0.95, 0xeeeef0, 0.95], [3.9, 8.98, 2.37, 0.14, 0.96, 0xeeeef0, 0.12],
        [3.95, 8.95, 3.15, 0.78, 0.9, 0xe0e1e5, 0.06], [3.95, 4.12, 3.15, 2.9, 0.94, 0xeeeef0, 0.16],
        [4.3, 4.55, 3.15, 2.9, 0.94, 0xeeeef0, 0.2], [8.05, 8.2, 3.15, 2.9, 0.94, 0xeeeef0, 0.16],
        [8.38, 8.68, 3.15, 2.9, 0.94, 0xeeeef0, 0.2], [3.85, 9.05, 0.35, 0.35, 0.98, 0xeeeef0, 0.98],
        [8.9, 8.98, 3.15, 0.9, 0.9, 0xeeeef0, 0.9],
        [5.55, 7.9, 3.15, 2.4, 0.04, 0xeeeef0], [5.82, 6.68, 3.05, 2.05, 0.05, 0xeeeef0], [5.91, 6.59, 2.96, 1.87, 0.07, 0x7380a8],
        [5.91, 6.59, 2.61, 0.05, 0.09, 0xeeeef0, 0.03], [5.91, 6.59, 2.24, 0.05, 0.09, 0xeeeef0, 0.03],
        [5.91, 6.59, 1.86, 0.05, 0.09, 0xeeeef0, 0.03], [5.91, 6.59, 1.49, 0.05, 0.09, 0xeeeef0, 0.03],
        [6.95, 7.75, 3.05, 2.05, 0.05, 0xeeeef0], [7.04, 7.66, 2.96, 1.87, 0.07, 0x7380a8], [7.04, 7.66, 2.61, 0.05, 0.09, 0xeeeef0, 0.03],
        [7.04, 7.66, 2.24, 0.05, 0.09, 0xeeeef0, 0.03], [7.04, 7.66, 1.86, 0.05, 0.09, 0xeeeef0, 0.03],
        [7.04, 7.66, 1.49, 0.05, 0.09, 0xeeeef0, 0.03], [4.2, 4.4, 3.9, 0.5, 0.75, 0xe4dad6, 0.75],
        [4.2, 4.4, 4.35, 0.45, 0.45, 0xe4dad6, 0.45], [4.2, 4.4, 4.7, 0.35, 0.2, 0xe4dad6, 0.2],
        [4.65, 4.85, 3.9, 0.5, 0.75, 0xe4dad6, 0.75], [4.65, 4.85, 4.35, 0.45, 0.45, 0xe4dad6, 0.45],
        [4.65, 4.85, 4.7, 0.35, 0.2, 0xe4dad6, 0.2], [8.15, 8.35, 3.9, 0.5, 0.75, 0xe4dad6, 0.75],
        [8.15, 8.35, 4.35, 0.45, 0.45, 0xe4dad6, 0.45], [8.15, 8.35, 4.7, 0.35, 0.2, 0xe4dad6, 0.2],
        [8.6, 8.8, 3.9, 0.5, 0.75, 0xe4dad6, 0.75], [8.6, 8.8, 4.35, 0.45, 0.45, 0xe4dad6, 0.45], [8.6, 8.8, 4.7, 0.35, 0.2, 0xe4dad6, 0.2],
        [6.05, 7.25, 4.8, 0.75, 0.05, 0xe4dad6], [6.2, 7.1, 4.7, 0.55, 0.07, 0x39404f], [7.4, 9.2, 5.23, 0.04, 0.05, 0xb5a5a0]],
        hedges: [[-1.2, 3.4, 1.9, 2.4], [4.6, 7.4, 1.2, 1.2]] }, 1, 1)],
    [-6896.79, side(0xd5c4bf)],
    [-6907.16, side(0xd5c4bf)],
    [-6915.14, side(0xd5c4bf)],
  ],
  // 2966: white plaster combed rough, a wide window with a moulded head under a gable, a small round balcony before the arched door, a ship for a vane, and tiled red steps behind a wall.
  '0025136': [
    [-6915.23,
      box({ wall: 0xe0e1dc, trim: 0xeeeeec, door: 0xe0e1dc, garage: false, blank: 1, bare: true, fascia: 0xe0e1dc, tile: 0x6f3136,
        end: 0xe0e1dc, rake: 0x97423f, storey: 3, slopes: [[-0.35, -1.1, 2.45, -2.1, 11], [5.1, -0.7, 2.45, -2.1, 11]],
        mansards: [[4.95, 7.15, 0.35, 0.65, 0.45, 0.4, 0.2]],
      battens: [[0.9, 3.85, 0.15, 0xeeeeec, 1.9, 0.48, 0.5], [2, 2.48, 0.12, 0xeeeeec, 4.35, 1.3, 0.14]],
      rounds: [[5.85, 2, 1.46, 1.48, 0.7, 0xeeeeec, undefined, 0.04], [5.85, 2, 1.26, 1.38, 0.62, 0x5c3c34, undefined, 0.06]],
      slabs: [[0, 4.3, 0.1, 1.22, 0, 0xe0e1dc, 0.3], [4.3, 4.95, 0.1, 0.82, 0, 0xe0e1dc, 0.3], [0, 0.2, 0.1, 1.2, 0, 0xe0e1dc, 11],
        [4.78, 4.95, 0.1, 0.8, 0, 0xe0e1dc, 11], [5, 6.8, 0.1, 0.9, -0.35, 0xe0e1dc, 1.6], [4.92, 6.9, -0.8, 0.18, -0.28, 0x6f3136, 1.75],
        [2.2, 2.75, -1, 0.18, 0.1, 0xcfd0ca], [2.3, 2.65, -1.18, 0.17, 0.08, 0xcfd0ca],
        [1.12, 3.72, 1.92, 1.77, 0.05, 0xeeeeec], [1.3, 3.55, 0.15, 0.27, 0.05, 0xeeeeec], [1.9, 2.95, -0.12, 0.2, 0.05, 0xeeeeec],
        [0.95, 1.35, 0.05, 0.15, 0.16, 0xeeeeec], [3.5, 3.88, 0.15, 0.15, 0.16, 0xeeeeec], [1.24, 3.6, 1.8, 1.55, 0.07, 0x4b586b],
        [1.45, 3.4, 0.25, 0.23, 0.07, 0x4b586b], [2, 2.85, 0.02, 0.18, 0.07, 0x4b586b], [0.8, 3.85, 2.4, 0.15, 0.38, 0xeeeeec],
        [1.05, 3.75, 2.25, 0.37, 0.3, 0xd6d7d2], [0.85, 3.9, 1.45, 0.05, 0.5, 0xeeeeec, 0.05],
        [1.88, 2.58, 4.42, 1.42, 0.05, 0xeeeeec], [1.98, 2.48, 4.3, 1.2, 0.07, 0x6c747c], [5.42, 6.28, 2, 1, 0.08, 0x774a3c],
        [5.02, 6.7, 2.88, 0.93, 0.3, 0xeeeeec], [5.2, 6.5, 2.9, 0.97, 0.55, 0xeeeeec], [4.98, 6.75, 2, 0.12, 0.62, 0xe0e1dc],
        [5.3, 6.4, 3.2, 0.3, 0.42, 0xe0e1dc], [5.5, 6.2, 3.5, 0.3, 0.28, 0xe0e1dc], [5.65, 6.05, 3.78, 0.28, 0.14, 0xcfd0ca],
        [6.5, 6.85, 5.9, 5.5, 0.06, 0xe0e1dc]],
      struts: [[5.8, -0.95, 5.8, -1.5, -1, 0x9a9ca0, 0.04], [5.5, -1.35, 6.1, -1.35, -1, 0x9a9ca0, 0.08],
        [5.65, -1.55, 6, -1.55, -1, 0x9a9ca0, 0.14], [4.85, 3.35, 5.2, 3.9, 0.1, 0xe0e1dc, 0.2], [5.2, 3.9, 5.5, 5.7, 0.1, 0xe0e1dc, 0.2]],
        hedges: [[-1.4, 0.1, 0.8, 3], [0.2, 1.7, 0.7, 1.6]], plants: [5, 6.2] }, 1, 1)],
    [-6914.35,
      box({ wall: 0xe0e1dc, trim: 0xeeeeec, door: 0xe0e1dc, garage: false, blank: 1, bare: true, fascia: 0xeeeeec, tile: 0x6f3136,
        storey: 3, mansards: [[-0.3, 4.25, 0, 0.75, 0.8, 0.45, 5]],
      rounds: [[1.92, 2.42, 1.73, 1.97, 0.6, 0xeeeeec, undefined, 0.05], [1.91, 2.28, 1.42, 1.7, 0.5, 0x5f7488, undefined, 0.07],
        [1.57, 2.25, 0.65, 1.5, 0.4, 0xaebcb6, undefined, 0.08]],
        slabs: [[0.24, 0.36, 0.02, 0.12, 0.4, 0xeeeeec, 0.35], [1.11, 1.24, 0.02, 0.12, 0.4, 0xeeeeec, 0.35],
        [1.99, 2.11, 0.02, 0.12, 0.4, 0xeeeeec, 0.35], [2.86, 2.98, 0.02, 0.12, 0.4, 0xeeeeec, 0.35],
        [3.74, 3.86, 0.02, 0.12, 0.4, 0xeeeeec, 0.35], [3, 3.5, 3.15, 0.15, 0.05, 0xb9b2a0], [3.25, 3.5, 0.5, 0.2, 0.14, 0xcfd0ca],
        [0, 0.53, 6.4, 4.24, 0.5, 0xe0e1dc, 0.5], [0.53, 1.06, 6.4, 3.94, 0.5, 0xe0e1dc, 0.5], [1.06, 1.59, 6.4, 3.63, 0.5, 0xe0e1dc, 0.5],
        [1.59, 2.11, 6.4, 3.32, 0.5, 0xe0e1dc, 0.5], [2.11, 2.64, 6.4, 3.01, 0.5, 0xe0e1dc, 0.5],
        [2.64, 3.17, 6.4, 2.71, 0.5, 0xe0e1dc, 0.5], [3.17, 3.7, 6.4, 2.4, 0.5, 0xe0e1dc, 0.5],
        [3.15, 4.7, 6.8, 2.1, 0.76, 0x8f4740, 0.28], [3.15, 4.7, 6.8, 1.86, 1.02, 0x8f4740, 0.28],
        [3.15, 4.7, 6.8, 1.61, 1.28, 0x8f4740, 0.28], [3.15, 4.7, 6.8, 1.37, 1.54, 0x8f4740, 0.28],
        [3.15, 4.7, 6.8, 1.13, 1.8, 0x8f4740, 0.28], [3.15, 4.7, 6.8, 0.89, 2.06, 0x8f4740, 0.28],
        [3.15, 4.7, 6.8, 0.64, 2.32, 0x8f4740, 0.28], [2.85, 3.15, 6.6, 2.12, 0.85, 0xe0e1dc, 0.36],
        [2.85, 3.15, 6.6, 1.98, 1.2, 0xe0e1dc, 0.36], [2.85, 3.15, 6.6, 1.83, 1.55, 0xe0e1dc, 0.36],
        [2.85, 3.15, 6.6, 1.68, 1.9, 0xe0e1dc, 0.36], [4.7, 4.98, 6.6, 2.68, 0.86, 0xe0e1dc, 0.37],
        [4.7, 4.98, 6.6, 2.44, 1.22, 0xe0e1dc, 0.37], [4.7, 4.98, 6.6, 2.2, 1.58, 0xe0e1dc, 0.37],
        [4.7, 4.98, 6.6, 1.96, 1.94, 0xe0e1dc, 0.37], [4.7, 4.98, 6.6, 1.72, 2.3, 0xe0e1dc, 0.37]],
      struts: [[-0.1, 1.78, 3.75, 3.95, 0.3, 0xeeeeec, 0.1, 0.02]], plants: [1.5] }, 1, 1)],
    [-6896.66, side(0xe0e1dc)],
    [-6914.74, side(0xe0e1dc)],
  ],
  // 2970: white plaster with a parapet of battlements and tile strips, a great parabolic window in three lights, a broad chimney over a patch of bare stone, and a red stair straight up to the arched door.
  '0039128': [
    [-6916.81,
      box({ wall: 0xdcdee4, trim: 0xececec, door: 0xdcdee4, garage: false, blank: 1, bare: true, fascia: 0xdcdee4, tile: 0x70383c,
        storey: 3.85,
        mansards: [[1.05, 2.25, 0.23, 0.5, 0.35, 0.28, 0.3], [3.2, 4.6, 0.05, 0.45, 0.35, 0.28, 0.3],
        [5.5, 6.65, 0.45, 0.5, 0.35, 0.28, 0.3]],
      battens: [[3.68, 4.62, 0.47, 0xececec, 5.18, 0.5, 0.1]],
      rounds: [[3.9, 3.5, 3.4, 2.85, 2.3, 0xececec, undefined, 0.05], [3.9, 3.38, 3.08, 2.57, 2.1, 0x8c939e, undefined, 0.07],
        [6.94, 6.15, 1.57, 2.85, 0.35, 0xa78c7e, undefined, 0.18]],
        slabs: [[0, 1.05, 0.05, 0.55, 0, 0xdcdee4, 0.5], [2.2, 3.25, 0.05, 0.62, 0.02, 0xdcdee4, 0.5],
        [4.55, 5.5, 0.05, 0.45, 0.02, 0xdcdee4, 0.5], [6.45, 7.78, 6.25, 6.85, 0.16, 0xdcdee4, 1],
        [6.38, 7.8, -0.6, 0.1, 0.2, 0xc3c5ca, 1.1], [7.1, 7.4, -0.1, 0.05, 0.2, 0x9a9ca2], [6.85, 7.4, -0.7, 0.25, 0, 0xb5a79a, 0.6],
        [7, 7.25, -0.95, 0.3, -0.15, 0xd0d2d6, 0.3], [1.05, 2.25, 0.35, 0.14, 0.12, 0xececec], [3.2, 4.6, 0.19, 0.14, 0.12, 0xececec],
        [5.5, 6.5, 0.57, 0.12, 0.12, 0xececec], [2.6, 2.92, 0.1, 0.3, 0.05, 0xa8977e], [2.68, 2.84, 0.03, 0.16, 0.07, 0x5f4a44],
        [4.92, 5.22, 0.25, 0.3, 0.05, 0xa8977e], [5, 5.14, 0.18, 0.16, 0.07, 0x5f4a44],
       [3.12, 3.3, 3.38, 2.28, 0.1, 0xececec], [4.55, 4.75, 3.38, 2.23, 0.1, 0xececec], [3.42, 4.44, 3.38, 2.43, 0.08, 0xa2a8b0],
       [3.3, 4.55, 1.23, 0.06, 0.1, 0xececec], [2.1, 5.7, 3.6, 0.15, 0.2, 0xececec], [3.25, 5.05, 5.35, 0.85, 0.05, 0xececec],
       [3.35, 4.95, 5.27, 0.68, 0.06, 0xececec], [3.44, 4.86, 5.18, 0.5, 0.08, 0x6d757e], [5.6, 5.9, 4.4, 0.3, 0.05, 0xc3c5ca]],
       hedges: [[0.4, 1.9, 0.9, 2.3], [2.3, 4.7, 1.1, 2.6], [4.6, 6.4, 1.2, 1.5]], plants: [6.8, 7.4] }, 1, 1)],
    [-6913.72,
      box({ wall: 0xdcdee4, trim: 0xececec, door: 0xdcdee4, garage: false, blank: 1, bare: true, drop: 0.25, fascia: 0xdcdee4,
        tile: 0xa84c3c, storey: 3.1, mansards: [[-0.3, 1.7, 0, 0.7, 0.8, 0.45, 2]],
      rounds: [[0.66, 3.15, 1.32, 2.27, 0.62, 0xececec, undefined, 0.04], [0.66, 3.15, 1.16, 2.17, 0.55, 0x6a5650, undefined, 0.05]],
      slabs: [[1.3, 1.55, 6.2, 6.2, 0.02, 0xdcdee4], [-0.35, 0.02, 6.2, 4.55, 0.1, 0xdcdee4, 0.4],
        [-0.4, 0.08, 1.65, 0.13, 0.14, 0xececec, 0.45], [0.22, 1.1, 3.15, 1.8, 0.07, 0x5e3a33], [0.38, 0.94, 2.85, 0.75, 0.08, 0x4b2c27],
        [0.52, 0.8, 1.88, 0.28, 0.08, 0x2c2224], [-0.02, 1.32, 6.35, 3.2, 0.37, 0x8f4740, 0.29],
        [-0.02, 1.32, 6.35, 2.98, 0.64, 0x8f4740, 0.29], [-0.02, 1.32, 6.35, 2.77, 0.91, 0x8f4740, 0.29],
        [-0.02, 1.32, 6.35, 2.55, 1.18, 0x8f4740, 0.29], [-0.02, 1.32, 6.35, 2.34, 1.45, 0x8f4740, 0.29],
        [-0.02, 1.32, 6.35, 2.12, 1.72, 0x8f4740, 0.29], [-0.02, 1.32, 6.35, 1.91, 1.99, 0x8f4740, 0.29],
        [-0.02, 1.32, 6.35, 1.69, 2.26, 0x8f4740, 0.29], [-0.02, 1.32, 6.35, 1.48, 2.53, 0x8f4740, 0.29],
        [-0.02, 1.32, 6.35, 1.26, 2.8, 0x8f4740, 0.29], [-0.02, 1.32, 6.35, 1.05, 3.07, 0x8f4740, 0.29],
        [-0.02, 1.32, 6.35, 0.83, 3.34, 0x8f4740, 0.29], [-0.02, 1.32, 6.35, 0.62, 3.61, 0x8f4740, 0.29],
        [-0.34, -0.02, 6.4, 3.67, 0.65, 0xdcdee4, 0.36], [-0.34, -0.02, 6.4, 3.41, 1, 0xdcdee4, 0.36],
        [-0.34, -0.02, 6.4, 3.14, 1.35, 0xdcdee4, 0.36], [-0.34, -0.02, 6.4, 2.88, 1.7, 0xdcdee4, 0.36],
        [-0.34, -0.02, 6.4, 2.62, 2.05, 0xdcdee4, 0.36], [-0.34, -0.02, 6.4, 2.36, 2.4, 0xdcdee4, 0.36],
        [-0.34, -0.02, 6.4, 2.09, 2.75, 0xdcdee4, 0.36], [-0.34, -0.02, 6.4, 1.83, 3.1, 0xdcdee4, 0.36],
        [-0.6, 1.7, 6.6, 0.6, 3.9, 0x8f4740, 0.4], [-1, 1.9, 6.8, 0.55, 4.25, 0x8f4740, 0.5]], plants: [-0.9] }, 1, 1)],
    [-6910.6,
      box({ wall: 0xdcdee4, trim: 0xececec, door: 0xdcdee4, garage: false, blank: 1, bare: true, drop: 0.25, storey: 3.1,
        slabs: [[0.2, 1.1, 2.7, 1.2, 0.05, 0xececec], [0.29, 1.01, 2.61, 1.02, 0.07, 0x5f6c78],
        [0.29, 1.01, 2.12, 0.05, 0.09, 0xececec, 0.03]] }, 1, 1)],
    [-6900.59, side(0xdcdee4)],
    [-6917.72, side(0xdcdee4)],
  ],
  // 2974: beige plaster, an arched window behind a railed shelf under a gable, a chimney with twin pots and a round tower behind it, and a low south room over red steps.
  '0031946': [
    [-6918.04,
      box({ wall: 0xcfc7c0, trim: 0xe2dcd6, door: 0xcfc7c0, garage: false, blank: 1, bare: true, fascia: 0xcfc7c0, tile: 0x9a4743,
        end: 0xcfc7c0, rake: 0x9a4743, storey: 3.4, saddle: [0, 5.15, 8, 1.3, 0, false, -0.27],
        turrets: [[5.35, -1.35, 0.95, 0.05, 0.45, 0xcfc7c0]],
      battens: [[1.45, 3.95, 0.14, 0x2f2c2c, 3.1, 0.75, 0.34], [2.24, 2.8, 0.13, 0x2f2c2c, 4.9, 1.1, 0.14]],
      rounds: [[2.42, 3.05, 1.95, 2.5, 0.9, 0xe2dcd6, undefined, 0.05], [2.42, 2.98, 1.65, 2.3, 0.78, 0x54606a, undefined, 0.07]],
      slabs: [[0.1, 4.9, 0.1, 0.17, 0.05, 0xcfc7c0], [3.62, 4.88, 0.2, 0.88, 0.1, 0xcfc7c0, 0.9],
        [3.52, 4.98, -0.68, 0.12, 0.16, 0xcfc7c0, 1.02], [3.4, 4.8, -0.8, 0.4, 0.06, 0xcfc7c0, 0.85],
        [3.35, 4.85, -1.2, 0.1, 0.1, 0xcfc7c0, 0.95], [3.6, 3.95, -1.3, 0.4, -0.2, 0xcfc7c0, 0.4],
        [4.1, 4.45, -1.3, 0.45, -0.2, 0xcfc7c0, 0.4], [3.7, 4, -1.7, 0.18, -0.25, 0x2c2a2c, 0.35],
        [4.2, 4.5, -1.75, 0.17, -0.25, 0x2c2a2c, 0.35], [1.88, 1.96, 2.98, 1.98, 0.08, 0xe2dcd6], [2.9, 2.98, 2.98, 1.98, 0.08, 0xe2dcd6],
        [1.35, 4.05, 3.52, 0.42, 0.36, 0xcfc7c0], [1.4, 4, 2.38, 0.05, 0.34, 0x2f2c2c, 0.05],
        [0.4, 1.45, 4.1, 2.85, 0.36, 0xcfc7c0], [0.25, 1.4, 1.25, 0.25, 0.46, 0x9a4743], [0.5, 1.35, 4.25, 0.15, 0.28, 0xb5ada6],
        [0.65, 1.2, 4.4, 0.15, 0.16, 0xb5ada6], [2.1, 3, 5, 1.3, 0.05, 0xe2dcd6], [2.24, 2.8, 4.88, 1.06, 0.07, 0x4b4046]],
        struts: [[3.7, 1.7, 3.8, 0.8, 0.2, 0x2f2c2c, 0.06]], hedges: [[0, 4.9, 1, 0.9]], plants: [0.4, 3.7] }, 1, 1)],
    [-6917.08,
      box({ wall: 0xcfc7c0, trim: 0xe2dcd6, door: 0xcfc7c0, garage: false, blank: 1, bare: true, drop: 0.9, fascia: 0xcfc7c0,
        tile: 0x9a4743, storey: 2.7, mansards: [[-0.5, 4.2, 0, 1.1, 1.7, 0.35, 3]],
        rounds: [[1.62, 2.1, 1.45, 1.65, 0.6, 0xe2dcd6, undefined, 0.05], [1.62, 2, 1.21, 1.44, 0.52, 0x6f8494, undefined, 0.07]],
        slabs: [[0, 0.6, 5, 2.4, 1.2, 0x8f4740, 1.2], [0.6, 0.86, 5, 2.21, 1.2, 0x8f4740, 1.1], [0.86, 1.13, 5, 2.02, 1.2, 0x8f4740, 1.1],
        [1.13, 1.39, 5, 1.83, 1.2, 0x8f4740, 1.1], [1.39, 1.65, 5, 1.64, 1.2, 0x8f4740, 1.1], [1.65, 1.92, 5, 1.45, 1.2, 0x8f4740, 1.1],
        [1.92, 2.18, 5, 1.25, 1.2, 0x8f4740, 1.1], [2.18, 2.45, 5, 1.06, 1.2, 0x8f4740, 1.1], [2.45, 2.71, 5, 0.87, 1.2, 0x8f4740, 1.1],
        [2.71, 2.97, 5, 0.68, 1.2, 0x8f4740, 1.1], [2.97, 3.24, 5, 0.49, 1.2, 0x8f4740, 1.1], [0, 0.6, 5, 2.9, 1.3, 0xcfc7c0, 0.18],
        [0.6, 0.94, 5, 2.75, 1.3, 0xcfc7c0, 0.18], [0.94, 1.27, 5, 2.5, 1.3, 0xcfc7c0, 0.18], [1.27, 1.61, 5, 2.25, 1.3, 0xcfc7c0, 0.18],
        [1.61, 1.95, 5, 2, 1.3, 0xcfc7c0, 0.18], [1.95, 2.29, 5, 1.75, 1.3, 0xcfc7c0, 0.18], [2.29, 2.62, 5, 1.5, 1.3, 0xcfc7c0, 0.18],
        [2.62, 2.96, 5, 1.25, 1.3, 0xcfc7c0, 0.18], [2.96, 3.3, 5, 1, 1.3, 0xcfc7c0, 0.18]], hedges: [[-0.8, 1.9, 1.8, 1.9]] }, 1, 1)],
    [-6901.2, side(0xcfc7c0)],
    [-6917.49, side(0xcfc7c0)],
  ],
  // The white house between 2974 and 2998 shows only from the corner of Ocean Avenue: tiled eaves, two blind arches with a window in each, and a north wing over a small tiled hood.
  '0041378': [
    [-6918.67,
      box({ wall: 0xdfdfd8, trim: 0xd0d0c8, door: 0xdfdfd8, garage: false, blank: 1, bare: true, fascia: 0x8f4a42, tile: 0xb0604f,
        storey: 3.4, mansards: [[-0.25, 6.95, 0, 0.85, 1.7, 0.35, 5]],
        rounds: [[3.42, 3.3, 1.25, 2.62, 0.6, 0xc9c9c2, undefined, 0.04], [3.43, 3.15, 0.9, 2.05, 0.35, 0xa9afa6, undefined, 0.06],
        [5.1, 3.3, 1.2, 2.56, 0.58, 0xc9c9c2, undefined, 0.04], [5.09, 3.15, 0.86, 2, 0.35, 0xa9afa6, undefined, 0.06]],
        slabs: [[3.4, 3.46, 3.15, 1.95, 0.07, 0xe2e2dc], [5.06, 5.12, 3.15, 1.9, 0.07, 0xe2e2dc]], hedges: [[-2.6, 2.6, 1, 2.3]] }, 1, 1)],
    [-6916.31,
      box({ wall: 0xdfdfd8, trim: 0xd0d0c8, door: 0xdfdfd8, garage: false, blank: 1, bare: true, fascia: 0x8f4a42, tile: 0xb0604f,
        storey: 3.4, mansards: [[-0.25, 5.1, -0.55, 0.7, 0.9, 0.35, 4]],
        slabs: [[0, 4.68, 0.1, 0.65, 0, 0xdfdfd8, 5.2], [2.2, 3.6, 1.55, 1.5, 0.05, 0xeeeeea], [2.32, 2.84, 1.43, 1.26, 0.07, 0x6a7478],
        [2.96, 3.48, 1.43, 1.26, 0.07, 0x9aa39a]] }, 1, 1)],
    [-6916.84,
      box({ wall: 0xdfdfd8, trim: 0xd0d0c8, door: 0xdfdfd8, garage: false, blank: 1, bare: true,
        slabs: [[0, 0.3, 1.45, 0.3, 0.1, 0x8f3c36, 0.1]] }, 1, 1)],
    [-6902.96, side(0xdfdfd8)],
    [-6919.3, side(0xdfdfd8)],
  ],
  // 2998, at the corner of Ocean Avenue: pink plaster, three arched windows over a dark beam in the western gable, and on the avenue side a three-arched loggia under a tiled slope, a hanging bay and two chimneys.
  '0027743': [
    [-6919.7,
      box({ wall: 0xdcc4bf, trim: 0xece6e0, door: 0xdcc4bf, garage: false, blank: 1, bare: true, fascia: 0xe6dcd6, tile: 0xb5654f,
        end: 0xdcc4bf, rake: 0x8a4640, storey: 2.8, saddle: [4.1, 10.35, 5, 1.15, 0, false, 0.1],
        mansards: [[-0.25, 4.3, 0, 0.9, 1.2, 0.35, 4.5]],
      rounds: [[5.66, 2.35, 1.12, 2.05, 0.5, 0xece6e0, undefined, 0.17], [5.66, 2.25, 0.82, 1.83, 0.4, 0xb6b8ae, undefined, 0.19],
        [7.17, 2.35, 1.77, 2.37, 0.85, 0xece6e0, undefined, 0.17], [7.17, 2.25, 1.43, 2.11, 0.7, 0xb6b8ae, undefined, 0.19],
        [8.67, 2.35, 1.14, 2.05, 0.5, 0xece6e0, undefined, 0.17], [8.67, 2.25, 0.84, 1.83, 0.4, 0xb6b8ae, undefined, 0.19]],
        slabs: [[4.2, 10.1, 2.85, 2.85, 0.15, 0xdcc4bf], [1.65, 3.9, 2.15, 1.47, 0.05, 0xece6e0], [1.75, 2.72, 2.05, 1.27, 0.07, 0xaab0a8],
        [2.82, 3.1, 2.05, 1.27, 0.07, 0x5d5a58], [3.2, 3.8, 2.05, 1.27, 0.07, 0xaab0a8], [2.15, 3.1, 4.3, 1.05, 0.05, 0x3a3234],
        [7.12, 7.2, 2.25, 1.95, 0.2, 0x6a6660], [4.95, 9.3, 2.5, 0.15, 0.24, 0xece6e0], [4.9, 9.2, 3.12, 0.26, 0.4, 0x4a2c2e],
        [6.75, 7.62, 4.55, 1.27, 0.05, 0x3a3234]], hedges: [[-0.4, 4.4, 0.8, 1.6], [4.5, 6.3, 0.9, 1.9]], plants: [7.2, 8.1, 9] }, 1, 1)],
    [-6921.56,
      box({ wall: 0xdcc4bf, trim: 0xece6e0, door: 0xdcc4bf, garage: false, blank: 1, bare: true, fascia: 0xe6dcd6, tile: 0xb5654f,
        storey: 2.8,
        rounds: [[2.42, 2.8, 1.95, 2.4, 0.9, 0xc9b0ab, undefined, 0.05], [2.42, 2.7, 1.75, 2.2, 0.82, 0xe3d0cb, undefined, 0.06]],
        slabs: [[0.05, 3.55, 0.28, 0.28, 0.06, 0xe9dad5], [0.05, 3.5, 2.82, 0.06, 0.06, 0xc9b0ab], [1.02, 2, 4.45, 1.3, 0.05, 0xece6e0],
        [1.12, 1.9, 4.35, 1.12, 0.07, 0xece6e0], [1.21, 1.81, 4.26, 0.94, 0.09, 0x5c6268], [1.21, 1.81, 3.81, 0.05, 0.11, 0xece6e0, 0.03],
        [3.1, 3.5, 5.6, 2.35, 1.45, 0xa86650, 1.45], [2.85, 3.1, 5.6, 2.16, 1.45, 0xa86650, 1.3],
        [2.61, 2.85, 5.6, 1.98, 1.45, 0xa86650, 1.3], [2.36, 2.61, 5.6, 1.79, 1.45, 0xa86650, 1.3],
        [2.12, 2.36, 5.6, 1.6, 1.45, 0xa86650, 1.3], [1.87, 2.12, 5.6, 1.42, 1.45, 0xa86650, 1.3],
        [1.63, 1.87, 5.6, 1.23, 1.45, 0xa86650, 1.3], [1.38, 1.63, 5.6, 1.05, 1.45, 0xa86650, 1.3],
        [1.14, 1.38, 5.6, 0.86, 1.45, 0xa86650, 1.3], [0.89, 1.14, 5.6, 0.67, 1.45, 0xa86650, 1.3],
        [0.65, 0.89, 5.6, 0.49, 1.45, 0xa86650, 1.3], [3.1, 3.5, 5.6, 2.4, 1.55, 0xdcc4bf, 0.18],
        [2.9, 3.1, 5.6, 2.26, 1.55, 0xdcc4bf, 0.18], [2.7, 2.9, 5.6, 2.03, 1.55, 0xdcc4bf, 0.18],
        [2.5, 2.7, 5.6, 1.79, 1.55, 0xdcc4bf, 0.18], [3.05, 3.45, 5.5, 2.5, 1.6, 0xdcc4bf, 0.3]], plants: [-3] }, 1, 1)],
    [-6918.16,
      box({ wall: 0xdcc4bf, trim: 0xece6e0, door: 0xdcc4bf, garage: false, blank: 1, bare: true, drop: 1.3, fascia: 0xdcc4bf,
        tile: 0xb5654f, end: 0xdcc4bf, rake: 0xb5654f, storey: 1.5, slopes: [[-0.15, 0, 3.8, -1.4, 2.6], [6.95, -0.65, 3.8, -1.4, 2.6]],
      battens: [[10.48, 10.87, 0.39, 0xece6e0, 0.63, 0.91, 0.15]],
      rounds: [[0.81, 1.88, 1.22, 1.73, 0.55, 0xe6d6d1, undefined, 0.03], [0.81, 1.82, 1.06, 1.59, 0.5, 0x8f7a78, undefined, 0.05],
        [2.52, 1.42, 1.75, 1.62, 0.72, 0xe6d6d1, undefined, 0.03], [2.52, 1.36, 1.57, 1.48, 0.66, 0x4a3c3e, undefined, 0.05],
        [5.1, 1.1, 1.7, 2.02, 0.8, 0xe6d6d1, undefined, 0.05], [5.1, 1, 1.44, 1.78, 0.68, 0xb9b2b0, undefined, 0.07]],
        slabs: [[1.9, 7.1, 0.05, 0.75, 0, 0xdcc4bf, 0.3], [0.5, 1.9, 0.05, 0.25, 0, 0xdcc4bf, 0.3], [7, 7.14, 4.4, 5.1, 0, 0xdcc4bf, 1],
        [0.62, 1.34, 1.82, 1.27, 0.06, 0xa9918e], [4.38, 5.82, 0.05, 0.07, 0.08, 0xece6e0], [4.9, 5.65, 3.18, 1.18, 0.05, 0xece6e0],
        [4.98, 5.57, 3.1, 1.02, 0.06, 0xece6e0], [5.07, 5.48, 3.01, 0.84, 0.08, 0x6a7278], [5.07, 5.48, 2.62, 0.05, 0.1, 0xece6e0, 0.03],
        [6.55, 6.95, 0.3, 0.6, 0.14, 0xdcc4bf],
        [0.05, 7.1, 1.56, 0.06, 0.03, 0xc9b0ab], [4.4, 9.4, -1.1, 0.9, -0.95, 0xdcc4bf, 7], [8.85, 12.9, 4.6, 5.95, -0.9, 0xdcc4bf, 0.25],
        [7, 7.62, 0.2, 1.05, -0.86, 0xece6e0, 0.1], [7.08, 7.54, 0.1, 0.87, -0.84, 0x8a949c, 0.1],
        [8.6, 12.25, 1.75, 2.8, 0.1, 0xdcc4bf, 1.1], [8.5, 12.35, 1.8, 0.1, 0.14, 0x9a7a74, 1.1], [8.78, 9.55, 1, 1.48, 0.11, 0xece6e0],
        [8.86, 9.47, 0.92, 1.32, 0.12, 0xece6e0], [8.95, 9.38, 0.83, 1.14, 0.14, 0x7a848c], [8.95, 9.38, 0.28, 0.05, 0.15, 0xece6e0, 0.03],
        [10.1, 11.25, 0.8, 1.25, 0.11, 0xece6e0], [10.2, 11.15, 0.72, 1.09, 0.12, 0xece6e0], [10.29, 11.06, 0.63, 0.91, 0.14, 0x9aa4a8],
        [11.7, 12.05, 0.92, 1.32, 0.12, 0xece6e0], [11.79, 11.96, 0.83, 1.14, 0.14, 0x7a848c],
        [11.79, 11.96, 0.28, 0.05, 0.15, 0xece6e0, 0.03], [9.92, 10.68, 3.18, 1.18, -0.86, 0xece6e0, 0.1],
        [10.02, 10.58, 3.08, 0.98, -0.84, 0x6a7278, 0.1],
        [1.4, 2.25, -0.5, 2, -2.6, 0xdcc4bf, 0.8], [1.35, 2.3, -2.5, 0.12, -2.55, 0xb5654f, 0.9],
        [1.6, 2.05, -2.62, 0.33, -2.75, 0xb5654f, 0.45], [1.68, 1.95, -2.95, 0.35, -2.8, 0xeae6e0, 0.3],
        [11.45, 12.25, -0.9, 1.25, -0.2, 0xdcc4bf, 0.8], [11.35, 12.35, -2.15, 0.3, -0.12, 0xb5654f, 1],
        [12.35, 18, 4.6, 2.55, 0.35, 0xdcc4bf, 0.25], [0, 12.4, 4.6, 0.8, 0.05, 0xb89c8c]],
      mansards: [[8.4, 12.45, -1.05, 0.5, 0.6, 0.45, 0.6]],
      struts: [[9.5, 1.8, 9.35, 2.1, 0.05, 0xdcc4bf, 0.16, -0.85], [11.3, 1.8, 11.15, 2.1, 0.05, 0xdcc4bf, 0.16, -0.85]],
      hedges: [[2.9, 4.8, 1, 2.7]], plants: [0.9, 5.2, 7, 8.3, 11] }, 1, 1)],
    [-6917.97, low(0xdcc4bf, 3, 1.3)],
    [-6909.26, low(0xdcc4bf, 3, 5.4)],
    [-6908.58, low(0xdcc4bf, 4, 5.4)],
    [-6906.3, low(0xdcc4bf, 3, 5.4)],
    [-6904.13, side(0xdcc4bf)],
  ],
}

// The roof survey has one level of 45.44 m for these five houses on Meadowbrook
// Drive, drawn as a raised section on each. In the photographs their roofs step
// down the street one by one and nothing stands on them. The same goes for the
// hipped roofs of 165 Forest View Drive and of 148, 154 and 166 Meadowbrook, and
// for 164, 170 and 182 Forest View Drive and 147, 153, 165, 171 and 177 Inverness,
// and for the single storeys of 300 and 220 Eucalyptus Drive under their shallow hips.
export const evenRoofs = new Set([
  '0079674', '0098870', '0074258', '0122179', '0122590', '0070006', '0060084', '0076642', '0077218',
  '0082149', '0084891', '0077384', '0108877', '0101128', '0100919', '0096446', '0075227',
  '0067047', '0065954', '0068125', '0068894', '0068063', '0072545', '0071134', '0065232', '0069122',
  '0025331', '0054040',
])

// The survey gives 160 Meadowbrook Drive 7.4 m, half a storey more than the
// houses on either side. Its eave is in line with theirs in 476850406897490,
// and nothing stands above the row in 477822026760254. At 360 Country Club
// Drive the survey height is that of the third storey over the front room. The
// eave below it is in line with the houses beside it in 390568675307464. At
// 315 Lakeshore Drive it lies between the eave of the garage and that of the
// third storey over the room beside it, in 1036653514903137. At 1 Huntington
// Drive it lies between the eave of the two storeys over the garage and that of
// the low front, in 216944903156620 and 1108446252973233. At 25 Huntington Drive
// it is more than a metre above the eave of the single storey over the brick
// base, in 794813941142703 and 474641687294797. At 3001 26th Avenue it is a
// metre above the eave, in 1596580031235804 and 1078595830651035. At 3071, 3077
// and 3085 20th Avenue it is that of the slopes over the set-back storey, whose
// eave is about a metre lower in 207110054307872, 492495931950990 and
// 1955107894654401, and so it is at 2801 Ocean Avenue in 1539080248029177 and at
// 300 Eucalyptus Drive in 124231222999739. At 3049 20th Avenue it is most of a
// storey above the parapet behind the roof in 372841517364938 and 814709539401481.
// Between 20th and 19th Avenues it is one to two metres above the eaves at 3060,
// 3068 and 3090 20th Avenue, 2725 Ocean Avenue and 3007 19th Avenue, in
// 277660570675382, 960239991386173, 1841997986923990 and 2265241533675761, and
// most of a metre below that of the upper storey at 3075 19th Avenue, in
// 273253755083970. The other twelve there differ from it by 0.6 m at most.
// Between 21st and 20th Avenues it is again that of the slopes at 2929 and 2939
// 20th Avenue, whose eaves are about 1.4 m lower in 1177624248045680 and
// 40479475918334371, and it is 1.4 m below the flat upper storey of 2800 Ocean
// Avenue in 1539080248029177 and 0.8 m below that of 401 Sloat Boulevard in
// 1508262654497864. The other 26 there differ from it by less than a metre.
export const lakeshoreHeights: Record<string, number> = {
  '0067041': 5.75, '0064177': 5.6, '0074310': 6.1, '0028436': 5.55, '0034725': 4.55, '0027963': 5.1,
  '0049198': 6, '0038013': 7.04, '0040404': 5.3, '0033318': 5.2, '0036138': 5.45, '0025331': 4,
  '0043373': 6.3, '0030104': 6.25, '0029847': 6.5, '0052343': 4.9, '0047797': 5.4, '0050917': 5.45,
  '0051150': 5.1, '0045619': 4.1, '0043228': 4.85, '0010098': 3.9, '0054040': 5.4,
  '0024497': 6.05, '0019105': 4.75, '0041833': 7.25, '0027904': 6.35, '0030584': 6.95, '0030784': 6.75,
  '0021695': 9.03, '0030554': 5.39, '0023236': 5.28, '0031237': 5.57, '0020284': 5.73, '0029478': 5.55,
  '0042714': 7.3, '0031600': 8.75, '0033488': 8.47, '0033602': 6.65, '0019282': 5.58, '0040823': 5.8,
  '0074107': 5.75, '0048229': 6.05, '0016759': 5.95, '0016038': 7.84,
  '0053622': 6.45, '0019453': 5.7, '0026505': 5.8, '0024955': 4.8, '0032206': 8.9, '0024971': 4.85,
  '0031830': 8.2, '0024687': 5.25, '0031200': 5.25, '0024581': 5.2, '0031359': 5.5, '0019766': 5.4,
  '0032541': 5.75, '0056964': 6.55, '0086236': 7, '0037638': 5.5, '0025139': 6.1, '0047353': 5.2,
  '0021523': 5.5, '0027491': 5.1, '0078203': 4.6, '0043777': 5.2, '0085046': 4.95, '0034664': 5.35,
  '0033967': 5.3, '0025136': 5.3, '0039128': 5.5, '0031946': 5.1, '0041378': 5, '0027743': 5.4,
}

// Corner houses with a low wing around two walls. Their flat roof ends at the
// ridge of the wing's slopes instead of at the eave, so that it does not hang
// over them.
export const lakeshoreRoofs: Record<string, [number, number][]> = {
  '0024630': [
    [-8026.69, 5559.7], [-8029.42, 5568.71], [-8013.27, 5573.85], [-8010.73, 5566.89],
    [-8017.34, 5564.96], [-8016.66, 5562.63],
  ],
  '0024251': [
    [-8190.86, 5598.66], [-8190.42, 5589.04], [-8200.92, 5588.72], [-8201.01, 5591.38],
    [-8207.98, 5591.17], [-8207.85, 5598.15],
  ],
  '0017081': [
    [-8180.93, 5657.59], [-8184.85, 5650.81], [-8197.42, 5657.43], [-8192.71, 5665.47],
    [-8191.44, 5666.82], [-8189.92, 5665.92], [-8186.99, 5664.2], [-8184, 5669.31],
    [-8181.36, 5667.78], [-8181.27, 5667.94], [-8176.05, 5664.85], [-8180.42, 5657.29],
  ],
  '0024480': [
    [-7800.96, 5498.06], [-7799.98, 5488.91], [-7810.49, 5487.65], [-7810.67, 5490.07],
    [-7817.72, 5489.22], [-7817.91, 5494.06], [-7811, 5494.7], [-7811.18, 5497.12],
  ],
  '0026840': [
    [-7814.11, 5618.89], [-7813.1, 5609.76], [-7823.21, 5608.64], [-7823.54, 5611.04],
    [-7830.34, 5610.29], [-7831.06, 5614.66], [-7824.15, 5615.39], [-7824.48, 5617.8],
  ],
  '0024226': [
    [-7781.92, 5614.54], [-7788.59, 5613.94], [-7788.4, 5611.52], [-7798.53, 5610.6],
    [-7799.65, 5620], [-7789.18, 5621.14], [-7788.98, 5618.71], [-7781.82, 5619.49],
    [-7781.45, 5616.23], [-7782.1, 5616.16],
  ],
  '0026069': [
    [-7776.38, 5491.31], [-7786.89, 5490.19], [-7787.9, 5499.38], [-7777.8, 5500.44],
    [-7777.43, 5498.04], [-7770.69, 5498.74], [-7769.96, 5494.38], [-7776.75, 5493.71],
  ],
  '0032479': [
    [-7738.44, 5612.47], [-7754.39, 5610.81], [-7754.77, 5614.49], [-7752.9, 5614.71],
    [-7753.25, 5617.71], [-7750.26, 5618.06], [-7750.54, 5620.47], [-7750.75, 5622.25],
    [-7739.54, 5623.38],
  ],
  '0025039': [
    [-7704.31, 5618.93], [-7710.96, 5618.36], [-7710.79, 5615.93], [-7720.91, 5615.07],
    [-7721.85, 5624.38], [-7711.46, 5625.44], [-7711.29, 5623.01], [-7704.2, 5623.74],
    [-7703.9, 5620.73], [-7704.5, 5620.68],
  ],
  '0019671': [
    [-7723.63, 5498.44], [-7734.01, 5497.32], [-7733.86, 5499.78], [-7741.1, 5499],
    [-7741.33, 5503.96], [-7733.57, 5504.54], [-7733.43, 5506.99], [-7724.58, 5507.66],
    [-7723.69, 5499.09],
  ],
  '0021231': [
    [-7700.32, 5501.21], [-7710.72, 5500.18], [-7711.62, 5508.86], [-7701.05, 5509.98],
    [-7700.85, 5507.56], [-7693.6, 5508.33], [-7693.33, 5505.73], [-7692.46, 5505.83],
    [-7692.08, 5502.47], [-7700.35, 5501.59],
  ],
  '0068207': [
    [-7734.88, 5566.87], [-7734.41, 5562.28], [-7748.09, 5560.87], [-7748.52, 5564.34],
    [-7747.12, 5564.5], [-7747.68, 5569.45], [-7734.13, 5571.51], [-7733.58, 5567.03],
  ],
  '0072139': [
    [-7615.61, 5541.13], [-7632.31, 5539.51], [-7633.12, 5547.36], [-7620.37, 5548.69],
    [-7619.18, 5545.47], [-7615.8, 5546.71],
  ],
  '0091273': [
    [-7630.08, 5517.06], [-7630.81, 5524.22], [-7617.73, 5525.73], [-7617.51, 5523.95],
    [-7614.04, 5524.35], [-7613.34, 5518.79],
  ],
  '0032110': [
    [-7618.6, 5518.25], [-7618.75, 5510.4], [-7621.9, 5510.4], [-7623.98, 5510.04],
    [-7623.46, 5507.08], [-7629.21, 5506.06], [-7630.75, 5517],
  ],
  '0060493': [
    [-7633.56, 5631.65], [-7632.6, 5623.75], [-7641.69, 5622.85], [-7642.55, 5630.98],
  ],
  '0031427': [
    [-7571.96, 5515.41], [-7572.89, 5524.34], [-7586.86, 5522.78], [-7586.77, 5518.6],
    [-7583.78, 5518.54], [-7583.7, 5514.66],
  ],
  '0032808': [
    [-7584.78, 5628.27], [-7584.44, 5623.19], [-7597.67, 5621.75], [-7598.23, 5627.94],
    [-7598.24, 5633.24], [-7587.94, 5634.48], [-7587.79, 5633.56], [-7584.16, 5633.96],
    [-7583.59, 5628.41],
  ],
  '0033447': [
    [-7546.96, 5625.65], [-7563.09, 5623.83], [-7563.82, 5630.3], [-7546.61, 5630.58],
  ],
  '0041233': [
    [-7541.28, 5518.95], [-7541.14, 5515.6], [-7552.13, 5515.13], [-7553.27, 5524.82],
    [-7536.34, 5526.62], [-7535.89, 5522.09], [-7536.79, 5522], [-7536.54, 5520.13],
    [-7538.2, 5519.91],
  ],
  '0062833': [
    [-7580.44, 5601.44], [-7580.3, 5600.07], [-7597.25, 5598.32], [-7597.73, 5604.56],
    [-7594.74, 5604.8], [-7594.85, 5606.19], [-7581.13, 5607.7], [-7580.98, 5606.38],
    [-7578.79, 5606.63], [-7578.24, 5601.69],
  ],
  '0069786': [
    [-7541.8, 5581.1], [-7545.57, 5580.65], [-7545.41, 5579.33], [-7558.11, 5578.03],
    [-7558.4, 5580.52], [-7559.67, 5580.41], [-7559.57, 5579.45], [-7560.76, 5579.28],
    [-7561.18, 5584.59], [-7558.89, 5584.79], [-7558.98, 5585.53], [-7542.53, 5587.26],
  ],
  '0077150': [
    [-7581.94, 5615.37], [-7581.13, 5607.7], [-7598.34, 5605.91], [-7598.62, 5612.27],
    [-7595.62, 5612.4], [-7595.68, 5613.8],
  ],
  '0078477': [
    [-7543.92, 5602.45], [-7560.67, 5600.62], [-7561.45, 5608.27], [-7547.96, 5609.72],
    [-7547.74, 5608.24], [-7544.77, 5608.67], [-7544.5, 5606.77], [-7543.98, 5606.84],
  ],
  '0078661': [
    [-7582.74, 5622.98], [-7581.94, 5615.37], [-7598.28, 5613.71], [-7599.4, 5614.85],
    [-7599.49, 5619.85], [-7596.49, 5619.91], [-7596.52, 5621.31],
  ],
  '0081341': [
    [-7544.99, 5610.15], [-7561.45, 5608.27], [-7562.29, 5615.83], [-7548.61, 5617.12],
    [-7548.34, 5615.75], [-7545.39, 5616.32], [-7544.33, 5610.81],
  ],
  '0082736': [
    [-7542.31, 5588.68], [-7545.94, 5587.53], [-7545.77, 5586.93], [-7558.84, 5585.55],
    [-7559.59, 5593.12], [-7543.12, 5594.77], [-7543.02, 5593.73], [-7542.42, 5593.79],
    [-7541.95, 5589.76], [-7542.63, 5589.69],
  ],
  '0083782': [
    [-7545.66, 5617.69], [-7562.29, 5615.83], [-7563.07, 5623.48], [-7549.52, 5625.08],
    [-7549.34, 5623.49], [-7546.36, 5623.83],
  ],
  '0084696': [
    [-7540.82, 5573.54], [-7544.58, 5572.97], [-7544.39, 5571.74], [-7557.31, 5570.31],
    [-7558.19, 5578.02], [-7541.77, 5579.7],
  ],
  '0081680': [
    [-7502.26, 5598.91], [-7501.38, 5591.31], [-7518.48, 5589.51], [-7518.6, 5595.86],
    [-7514.81, 5595.93], [-7514.83, 5597.23],
  ],
  '0084228': [
    [-7500.75, 5583.79], [-7499.88, 5576.29], [-7515.87, 5574.63], [-7517.21, 5575.74],
    [-7517.14, 5580.77], [-7513.34, 5580.72], [-7513.32, 5582.02],
  ],
  '0086484': [
    [-7500.65, 5583.94], [-7517.34, 5582.05], [-7517.79, 5588.25], [-7514.01, 5588.53],
    [-7514.1, 5589.83], [-7501.45, 5591.3],
  ],
  '0086832': [
    [-7504.63, 5621.64], [-7503.8, 5614.17], [-7520.49, 5612.34], [-7521.03, 5618.7],
    [-7517.24, 5619.02], [-7517.34, 5620.27],
  ],
  '0086140': [
    [-7472.76, 5631.4], [-7471.97, 5623.51], [-7483.42, 5622.37], [-7484.19, 5630.19],
  ],
  '0082365': [
    [-7469.54, 5600.74], [-7468.26, 5593.55], [-7481.12, 5592.18], [-7482.4, 5599.37],
  ],
  '0039564': [
    [-7504.8, 5630.13], [-7519.69, 5628.62], [-7520.2, 5633], [-7518.7, 5633.2], [-7518.85, 5635],
    [-7511.3, 5635.65], [-7511.37, 5637.64], [-7505.73, 5638.21], [-7505.56, 5636.75],
    [-7502.57, 5637.03], [-7502.06, 5632.62], [-7505.05, 5632.34],
  ],
  '0017626': [
    [-7468.98, 5522.92], [-7469.09, 5524], [-7476, 5523.29], [-7475.91, 5522.33],
    [-7484.33, 5521.46], [-7485, 5530.4], [-7458.51, 5533.09], [-7458.17, 5524.29],
  ],
  '0044468': [
    [-7494.37, 5519.86], [-7503.02, 5518.95], [-7503.57, 5524], [-7510.02, 5523.87],
    [-7511.68, 5524.54], [-7512.03, 5528.8], [-7495.8, 5530.82],
  ],
  '0054370': [
    [-7646.94, 5323.53], [-7647.47, 5330.2], [-7643.68, 5330.5], [-7643.77, 5331.7],
    [-7629.52, 5333.18], [-7629.39, 5331.86], [-7628.63, 5331.94], [-7627.98, 5325.95],
  ],
  '0060665': [
    [-7635.06, 5386.26], [-7634.25, 5378.92], [-7652.67, 5376.54], [-7653.63, 5382.64],
    [-7653.01, 5382.72], [-7653.08, 5383.23], [-7649.91, 5383.66], [-7650.06, 5384.74],
  ],
  '0067526': [
    [-7638.17, 5416.4], [-7637.35, 5408.86], [-7655.65, 5406.93], [-7655.84, 5413.48],
    [-7652.04, 5413.59], [-7652.07, 5414.64],
  ],
  '0068904': [
    [-7635.85, 5393.74], [-7635.01, 5386.26], [-7653.24, 5384.42], [-7653.77, 5385.47],
    [-7653.84, 5390.66], [-7650.04, 5390.71], [-7650.05, 5391.76],
  ],
  '0079015': [
    [-7642.8, 5446.66], [-7641.96, 5438.73], [-7658.66, 5437.24], [-7659.21, 5443.79],
    [-7655.43, 5444.11], [-7655.51, 5445.16],
  ],
  '0084989': [
    [-7641.29, 5431.46], [-7640.55, 5424.06], [-7657.1, 5421.98], [-7657.61, 5428.71],
    [-7653.82, 5429], [-7653.9, 5430.05],
  ],
  '0087785': [
    [-7641.96, 5438.73], [-7641.16, 5431.47], [-7657.76, 5429.75], [-7658.93, 5434.29],
    [-7658.28, 5434.38], [-7658.4, 5436.16], [-7655.4, 5436.36], [-7655.48, 5437.46],
  ],
  '0063403': [
    [-7657.24, 5460.46], [-7658.01, 5467.72], [-7644.08, 5469.19], [-7643.32, 5461.93],
  ],
  '0024098': [
    [-7642.37, 5469.67], [-7654.49, 5468.49], [-7655.59, 5478.78], [-7645.76, 5480.37],
    [-7645.27, 5477.77], [-7643.5, 5478.01], [-7642.99, 5476.78],
  ],
  '0030921': [
    [-7619.36, 5294.36], [-7625.48, 5293.63], [-7625.42, 5293.14], [-7630.35, 5292.57],
    [-7630.43, 5293.24], [-7631.5, 5293.39], [-7632.47, 5301.5], [-7624.83, 5302.31],
    [-7624.47, 5299.09], [-7620, 5299.62],
  ],
  '0037331': [
    [-7602.01, 5296.14], [-7601.93, 5295.38], [-7607.42, 5294.8], [-7607.78, 5298.45],
    [-7609.25, 5298.29], [-7609.91, 5304.14], [-7602.97, 5304.82],
  ],
  '0070731': [
    [-7549.96, 5318.44], [-7549.17, 5310.86], [-7566.69, 5308.88], [-7567.32, 5309.43],
    [-7567.88, 5314.98], [-7567.86, 5315.04], [-7564.32, 5313.66], [-7563.79, 5315.01],
  ],
  '0067208': [
    [-7552.32, 5341], [-7551.54, 5333.46], [-7569.05, 5331.57], [-7569.76, 5332.16],
    [-7570.22, 5337.98], [-7566.43, 5338.28], [-7566.52, 5339.43],
  ],
  '0063099': [
    [-7553.87, 5356.27], [-7552.99, 5348.67], [-7571.37, 5346.7], [-7571.62, 5353.26],
    [-7568.02, 5353.4], [-7568.07, 5354.65],
  ],
  '0069469': [
    [-7554.66, 5363.81], [-7553.87, 5356.27], [-7571.67, 5354.51], [-7572.6, 5360.13],
    [-7568.86, 5360.76], [-7569.13, 5362.3],
  ],
  '0068584': [
    [-7555.48, 5371.33], [-7554.59, 5363.82], [-7572.71, 5361.93], [-7573.31, 5368.1],
    [-7569.53, 5368.46], [-7569.66, 5369.81],
  ],
  '0061792': [
    [-7557.01, 5386.6], [-7556.2, 5378.95], [-7573.6, 5377.11], [-7574.39, 5378.22],
    [-7575.12, 5378.14], [-7575.62, 5382.37], [-7574.86, 5382.46], [-7574.91, 5383.15],
    [-7571.32, 5383.42], [-7571.43, 5384.87],
  ],
  '0071712': [
    [-7558.6, 5401.65], [-7557.73, 5394.22], [-7575.14, 5392.28], [-7575.83, 5392.87],
    [-7576.44, 5398.03], [-7576.42, 5398.12], [-7572.74, 5397.14], [-7572.31, 5398.78],
  ],
  '0061369': [
    [-7560.19, 5417.05], [-7559.33, 5409.41], [-7577.56, 5407.23], [-7578.52, 5412.55],
    [-7578.36, 5413.39], [-7574.63, 5412.66], [-7574.34, 5414.13],
  ],
  '0075535': [
    [-7562.45, 5424.55], [-7561.71, 5416.88], [-7578.3, 5414.83], [-7579.36, 5420.06],
    [-7578.85, 5420.12], [-7578.91, 5421.01], [-7575.12, 5421.26], [-7575.23, 5423],
  ],
  '0094562': [
    [-7563.28, 5431.78], [-7562.45, 5424.55], [-7578.86, 5422.78], [-7579.6, 5429.02],
    [-7575.83, 5429.47], [-7575.95, 5430.49],
  ],
  '0080412': [
    [-7563.99, 5439.49], [-7563.17, 5431.79], [-7579.82, 5430.11], [-7580.19, 5430.59],
    [-7580.45, 5436.64], [-7576.66, 5436.81], [-7576.7, 5437.9],
  ],
  '0087105': [
    [-7564.84, 5447.04], [-7564.09, 5439.49], [-7580.59, 5437.73], [-7581.18, 5443.91],
    [-7577.4, 5444.27], [-7577.53, 5445.61],
  ],
  '0085166': [
    [-7565.57, 5454.61], [-7564.77, 5447.05], [-7581.44, 5445.23], [-7581.91, 5451.46],
    [-7578.12, 5451.75], [-7578.22, 5453.09],
  ],
  '0086876': [
    [-7565.52, 5454.68], [-7582.45, 5452.78], [-7582.76, 5459.08], [-7578.96, 5459.27],
    [-7579.02, 5460.52], [-7566.36, 5462],
  ],
  '0074016': [
    [-7567.2, 5469.94], [-7566.36, 5462], [-7583, 5460.31], [-7584.03, 5466.06],
    [-7583.88, 5466.79], [-7580.16, 5466.04], [-7579.89, 5467.36],
  ],
  '0034210': [
    [-7548.16, 5300.83], [-7553.68, 5300.16], [-7553.77, 5300.87], [-7554.79, 5300.74],
    [-7554.99, 5302.29], [-7556, 5302.17], [-7555.96, 5305.89], [-7556.31, 5309.49],
    [-7547.38, 5310.7], [-7546.64, 5304.59], [-7548.58, 5304.35],
  ],
  '0043572': [
    [-7567.9, 5482], [-7567.42, 5477.23], [-7578.2, 5476.18], [-7578.7, 5481.1],
  ],
  '0043303': [
    [-7439.41, 5345.1], [-7459.61, 5343.08], [-7460.45, 5350.8], [-7444.23, 5352.06],
    [-7444.04, 5351.03], [-7440.3, 5351.71], [-7440.16, 5350.93], [-7439.61, 5350.99],
    [-7439.02, 5346.08],
  ],
  '0052785': [
    [-7438.76, 5337.73], [-7458.2, 5335.71], [-7458.98, 5343.15], [-7443.49, 5343.77],
    [-7442.97, 5342.31], [-7439.39, 5343.58], [-7439.07, 5342.67], [-7438.43, 5342.74],
    [-7438.02, 5339.19], [-7438.59, 5339.12],
  ],
  '0066171': [
    [-7441.47, 5360.33], [-7459, 5358.62], [-7459.8, 5366.05], [-7445.54, 5367.64],
    [-7445.37, 5365.99], [-7441.59, 5366.37], [-7441.45, 5364.99], [-7440.86, 5365],
  ],
  '0064311': [
    [-7443.43, 5382.89], [-7461.3, 5381.42], [-7462.16, 5389], [-7448.15, 5389.86],
    [-7448, 5388.97], [-7444.25, 5389.59], [-7444.09, 5388.62], [-7443.49, 5388.68],
    [-7443.05, 5384.12],
  ],
  '0066930': [
    [-7444.46, 5398.16], [-7462.85, 5396.58], [-7463.71, 5403.84], [-7449.48, 5405.36],
    [-7449.24, 5403.88], [-7445.49, 5404.49],
  ],
  '0065065': [
    [-7445.76, 5406.23], [-7463.64, 5403.85], [-7464.47, 5411.66], [-7450.19, 5413.12],
    [-7450.08, 5411.92], [-7446.3, 5412.25],
  ],
  '0068473': [
    [-7447.79, 5421.03], [-7465.2, 5419.18], [-7466.07, 5426.8], [-7451.74, 5428.2],
    [-7451.74, 5427.18], [-7447.94, 5427.27],
  ],
  '0063792': [
    [-7449.28, 5436.06], [-7466.84, 5434.23], [-7467.68, 5441.93], [-7453.55, 5443.14],
    [-7453.3, 5441.51], [-7449.54, 5442.08], [-7449.39, 5441.08], [-7448.68, 5441.16],
    [-7448.28, 5437.78], [-7449.02, 5437.69],
  ],
  '0068220': [
    [-7451.74, 5452.19], [-7451.64, 5451.25], [-7468.41, 5449.49], [-7469.18, 5457.1],
    [-7455.16, 5457.73], [-7454.8, 5456.48], [-7451.15, 5457.54], [-7449.81, 5452.93],
  ],
  '0069354': [
    [-7450.81, 5458.9], [-7469.18, 5457.1], [-7470.02, 5464.44], [-7455.66, 5465.81],
    [-7455.5, 5464.72], [-7451.74, 5465.27],
  ],
  '0052392': [
    [-7471.54, 5479.87], [-7457.4, 5481.56], [-7457.2, 5480.37], [-7453.45, 5481],
    [-7452.27, 5473.87], [-7470.86, 5472.28],
  ],
  '0075269': [
    [-7453.59, 5482.27], [-7471.54, 5479.87], [-7472.38, 5487.3], [-7457.88, 5488.92],
    [-7457.77, 5487.32], [-7453.98, 5487.59],
  ],
  '0062219': [
    [-7437.08, 5330.09], [-7455.83, 5328.27], [-7456.64, 5335.84], [-7441.86, 5337.37],
    [-7441.74, 5336.23], [-7439.13, 5336.05], [-7437.84, 5336.22],
  ],
  '0044916': [
    [-7454.53, 5492.95], [-7460.49, 5492.29], [-7460.07, 5488.68], [-7469.93, 5487.58],
    [-7471.05, 5498.46], [-7463.2, 5499.2], [-7462.98, 5496.86], [-7454.39, 5497.71],
    [-7453.48, 5494.28],
  ],
  '0032502': [
    [-7447.59, 5311.81], [-7447.53, 5311.17], [-7453.11, 5310.6], [-7453.49, 5314.28],
    [-7454.91, 5314.13], [-7455.58, 5320.2], [-7448.5, 5320.95],
  ],
  '0050935': [
    [-8581.6, 5267.29], [-8584.72, 5249.97], [-8593.1, 5251.98], [-8591.16, 5264.47],
    [-8590.65, 5264.44], [-8590.21, 5265.73], [-8586.42, 5265.08], [-8585.91, 5268.03],
  ],
  '0048672': [
    [-8571.74, 5265.64], [-8573.76, 5248.19], [-8582.5, 5249.22], [-8580.71, 5263.37],
    [-8575.34, 5262.8], [-8575, 5265.98],
  ],
  '0076496': [
    [-8512.03, 5278.13], [-8521.3, 5283.24], [-8519, 5287.42], [-8521.8, 5288.95],
    [-8520.01, 5292.29], [-8507.75, 5285.69],
  ],
  '0064177': [
    [-8506.53, 5287.39], [-8520.15, 5294.03], [-8518.25, 5298.31], [-8516.99, 5298.24],
    [-8515.57, 5301.4], [-8503.06, 5295.8],
  ],
  '0074657': [
    [-8497.51, 5335.38], [-8507.93, 5334.39], [-8508.4, 5339.26], [-8511.77, 5338.98],
    [-8512.14, 5342.71], [-8498.24, 5344.07],
  ],
  '0073575': [
    [-8498.43, 5345.64], [-8509.28, 5344.46], [-8509.84, 5349.52], [-8512.66, 5349.2],
    [-8513.04, 5352.7], [-8499.35, 5354.19],
  ],
  '0046811': [
    [-8534.01, 5215.89], [-8538.71, 5215.78], [-8538.64, 5212.78], [-8542.68, 5212.68],
    [-8543.52, 5229.88], [-8534.41, 5230.33],
  ],
  '0063688': [
    [-8529.48, 5213.07], [-8533.05, 5230.06], [-8524.82, 5231.74], [-8522.13, 5218.39],
    [-8526.18, 5217.28], [-8525.34, 5214.2],
  ],
  '0046446': [
    [-8511.25, 5218.92], [-8513.22, 5222.96], [-8517.62, 5220.81], [-8523.56, 5232.06],
    [-8515.62, 5236.23], [-8507.58, 5220.71],
  ],
  '0029133': [
    [-8501.29, 5395.23], [-8500.2, 5385.63], [-8509.71, 5384.65], [-8510.78, 5394.13],
  ],
  '0028333': [
    [-8477.74, 5397.51], [-8476.73, 5388.16], [-8486.01, 5386.97], [-8487.04, 5396.5],
  ],
  '0054251': [
    [-8755.22, 5387.82], [-8768.49, 5388.06], [-8768.71, 5392.7], [-8771.9, 5392.56],
    [-8772.1, 5396.8], [-8755.16, 5396.66],
  ],
  '0059250': [
    [-8753.44, 5378.08], [-8766.34, 5376.73], [-8767.17, 5381.05], [-8770.51, 5380.41],
    [-8771.31, 5384.59], [-8754.38, 5386.61],
  ],
  '0079097': [
    [-8744.58, 5326.28], [-8746.78, 5330.43], [-8749.52, 5328.97], [-8751.34, 5332.28],
    [-8739.12, 5338.81], [-8735.14, 5331.27],
  ],
  '0085091': [
    [-8738.26, 5317.42], [-8740.9, 5321.44], [-8743.41, 5319.76], [-8745.3, 5322.7],
    [-8733.84, 5330.04], [-8729.45, 5322.93],
  ],
  '0072738': [
    [-8731.49, 5308.66], [-8734.56, 5312.7], [-8737.32, 5310.65], [-8739.45, 5313.59],
    [-8728.16, 5321.98], [-8723, 5315.07],
  ],
  '0051157': [
    [-8700.66, 5294.36], [-8710.13, 5284.15], [-8713.63, 5287.06], [-8715.74, 5284.52],
    [-8718.89, 5287.14], [-8707.17, 5300.16],
  ],
  '0065710': [
    [-8702.52, 5277.99], [-8705.64, 5280.57], [-8707.8, 5277.95], [-8711.04, 5280.62],
    [-8699.7, 5293.21], [-8693.48, 5287.55],
  ],
  '0050621': [
    [-8670.12, 5268.23], [-8679, 5257.4], [-8682.51, 5260.22], [-8684.51, 5257.73],
    [-8687.84, 5260.41], [-8676.8, 5273.87],
  ],
  '0051895': [
    [-8670.45, 5251.47], [-8674.33, 5254.22], [-8676.06, 5251.77], [-8679.06, 5253.9],
    [-8668.91, 5267.91], [-8661.7, 5262.54],
  ],
  '0059768': [
    [-8642.52, 5235.95], [-8646.65, 5237.6], [-8647.91, 5234.44], [-8651.62, 5235.92],
    [-8643.66, 5251.41], [-8636.17, 5247.35],
  ],
  '0096186': [
    [-8631.39, 5234.26], [-8635.38, 5236.07], [-8636.68, 5233.21], [-8639.9, 5234.66],
    [-8634.42, 5246.94], [-8627.02, 5243.54],
  ],
  '0088406': [
    [-8728.47, 5365.35], [-8730.76, 5373.27], [-8720.02, 5377.14], [-8718.92, 5373.99],
    [-8715.3, 5375.27], [-8713.61, 5370.72],
  ],
  '0075661': [
    [-8713.78, 5334.1], [-8718.98, 5341.04], [-8708.02, 5349.45], [-8705.74, 5346.49],
    [-8708.53, 5344.37], [-8705.5, 5340.37],
  ],
  '0050767': [
    [-8697.37, 5340.15], [-8699.99, 5337.97], [-8696.75, 5334.08], [-8708, 5325.34],
    [-8713.2, 5332.27], [-8699.61, 5342.84],
  ],
  '0058829': [
    [-8675.45, 5296.61], [-8681.6, 5302.09], [-8672.34, 5312.42], [-8669.63, 5310.36],
    [-8667.69, 5312.91], [-8663.68, 5309.86],
  ],
  '0079716': [
    [-8667.59, 5290.27], [-8674.14, 5295.93], [-8665.14, 5306.12], [-8662.09, 5303.43],
    [-8663.95, 5301.2], [-8660.62, 5298.47],
  ],
  '0097727': [
    [-8659.39, 5283.89], [-8665.79, 5288.95], [-8657.17, 5299.23], [-8654.47, 5296.97],
    [-8656.38, 5294.45], [-8653.04, 5291.89],
  ],





  '0041997': [
    [-8537.99, 5380.64], [-8537.38, 5374.92], [-8546.73, 5373.9], [-8547.41, 5379.59],
  ],
  '0028436': [
    [-8573.25, 5508.96], [-8564.67, 5509.8], [-8563.69, 5500.1], [-8572.22, 5499.32],
  ],
  '0034725': [
    [-8601.45, 5501.55], [-8599.06, 5510.64], [-8587.51, 5507.58], [-8589.48, 5498.89],
  ],






  '0042351': [
    [-7420.4, 5501.57], [-7413.82, 5502.3], [-7412.76, 5493.54], [-7419.35, 5492.77],
  ],
  '0036270': [
    [-7394.71, 5317.22], [-7400.27, 5316.25], [-7401.3, 5325.55], [-7394.19, 5326.27],
    [-7393.49, 5320.53], [-7394.94, 5320.37],
  ],
  '0020978': [
    [-7383.29, 5499.73], [-7382.73, 5495.24], [-7397.76, 5493.81], [-7398.8, 5505.57],
    [-7387.95, 5507.11], [-7387.88, 5506.49], [-7385, 5506.9], [-7384.35, 5499.63],
  ],
  '0032820': [
    [-7382.5, 5481.89], [-7390.37, 5481.28], [-7391.19, 5488.94], [-7393.94, 5488.66],
    [-7394.31, 5492.25], [-7383.6, 5493.6],
  ],
  '0034568': [
    [-7381, 5468.5], [-7388.59, 5467.74], [-7389.45, 5475.59], [-7391.75, 5475.32],
    [-7392.21, 5479.11], [-7382.2, 5480.38],
  ],





  '0038850': [
    [-7434.89, 5644.02], [-7426.56, 5645.03], [-7425.45, 5636.04], [-7433.78, 5635.02],
    [-7434.77, 5635.27], [-7435.08, 5638.38],
  ],
  '0032601': [
    [-7413.59, 5528.92], [-7422.37, 5527.94], [-7422.7, 5530.04], [-7423.5, 5536.98],
    [-7414.45, 5537.97],
  ],
  '0031452': [
    [-7389.05, 5555.04], [-7388.13, 5544.57], [-7398.89, 5543.62], [-7399.17, 5553.9],
  ],
  '0031934': [
    [-7401.47, 5555.34], [-7402.03, 5560.74], [-7400.48, 5560.92], [-7400.6, 5562.03],
    [-7400.02, 5562.08], [-7400.53, 5566.04], [-7390.5, 5567.08], [-7389.94, 5556.5],
  ],
  '0021757': [
    [-7412.54, 5634.45], [-7413.22, 5637.02], [-7413.24, 5637.85], [-7412.34, 5637.95],
    [-7413.16, 5645.12], [-7410.75, 5645.35], [-7410.45, 5646.62], [-7403.67, 5647.72],
    [-7400.32, 5647.77], [-7400, 5645.2], [-7397.8, 5645.4], [-7397.85, 5640.47],
    [-7397.36, 5636.06],
  ],
  '0031117': [
    [-6913.9, 5585.08], [-6914.59, 5585.79], [-6917.7, 5585.47], [-6917.66, 5584.65],
    [-6921.49, 5584.22], [-6922.51, 5593.35], [-6916.96, 5594.41], [-6916.09, 5593.84],
    [-6907.94, 5594.66], [-6907.38, 5589.12], [-6906.78, 5589.18], [-6906.44, 5585.94],
  ],
  '0026046': [
    [-6921.52, 5718.51], [-6935.15, 5717], [-6935.87, 5726.03], [-6922.66, 5728.54],
    [-6922.31, 5725.45], [-6920.5, 5725.68], [-6920.18, 5723.13], [-6922.01, 5722.9],
    [-6920.8, 5720.69],
  ],
  '0049198': [
    [-6871.15, 5585.07], [-6884.15, 5583.75], [-6884.96, 5591.74], [-6884.73, 5591.76],
    [-6884.85, 5592.91], [-6876.76, 5593.75], [-6876.59, 5592.13], [-6871.93, 5592.6],
    [-6870.96, 5587.97],
  ],
  '0041991': [
    [-6876.95, 5596.73], [-6876.82, 5595.56], [-6889.61, 5594.11], [-6889.81, 5595.87],
    [-6892.1, 5595.62], [-6892.49, 5599.03], [-6890.88, 5599.22], [-6891.32, 5603.06],
    [-6877.85, 5604.58], [-6877.76, 5603.88], [-6877.15, 5603.95], [-6876.3, 5596.81],
  ],
  '0031525': [
    [-6879.49, 5629.96], [-6879.36, 5628.19], [-6893.04, 5626.91], [-6893.2, 5628.56],
    [-6895.51, 5628.34], [-6895.84, 5631.68], [-6894.41, 5631.82], [-6894.82, 5636],
    [-6888.56, 5636.61], [-6887.57, 5636.89], [-6887.67, 5637.88], [-6879.96, 5638.39],
    [-6879.01, 5629.99],
  ],
  '0034394': [
    [-6880.64, 5640.65], [-6880.49, 5639.23], [-6896.48, 5637.53], [-6897.41, 5646.69],
    [-6883.45, 5648.14], [-6883.36, 5647.4], [-6880.22, 5647.74], [-6879.46, 5640.78],
  ],
  '0038013': [
    [-6883.72, 5662.46], [-6883.57, 5660.99], [-6897.54, 5659.51], [-6898.06, 5664.33],
    [-6899.38, 5664.19], [-6899.83, 5668.43], [-6884.53, 5670.05], [-6884.44, 5669.22],
    [-6882.39, 5669.78], [-6881.67, 5662.67],
  ],
  '0028788': [
    [-6884.7, 5673.55], [-6884.51, 5671.85], [-6900.82, 5670.24], [-6901.74, 5679.32],
    [-6883.94, 5681.14], [-6883.65, 5673.65],
  ],
  '0027533': [
    [-6885.67, 5684.06], [-6885.48, 5682.74], [-6901.84, 5681.11], [-6902.77, 5690.2],
    [-6885.75, 5692.34], [-6884.6, 5684.17],
  ],
  '0040404': [
    [-6884.53, 5693.56], [-6898.67, 5692.38], [-6899.08, 5696.36], [-6901.83, 5696.09],
    [-6902.35, 5701.21], [-6887.77, 5703.2], [-6887.59, 5701.43], [-6885.39, 5701.6],
    [-6885.23, 5700], [-6885.2, 5700],
  ],
  '0033318': [
    [-6885.7, 5704.85], [-6904.46, 5702.94], [-6904.91, 5706.9], [-6903.09, 5707.68],
    [-6903.57, 5712.13], [-6889.1, 5713.86], [-6889, 5712.8], [-6886.59, 5712.55],
    [-6886.45, 5711.43],
  ],
  '0036138': [
    [-6886.95, 5715.28], [-6901.15, 5714.22], [-6901.51, 5718.09], [-6904.32, 5717.81],
    [-6904.84, 5723.02], [-6889.89, 5725], [-6888.8, 5724.91], [-6888.69, 5723.74],
    [-6887.82, 5723.79],
  ],
  '0052343': [
    [-6828.53, 5635.76], [-6843.12, 5634.12], [-6844.11, 5643.3], [-6832.26, 5644.46],
    [-6832.14, 5643.37], [-6829.49, 5643.65],
  ],
  '0047797': [
    [-6829.81, 5651.81], [-6829.25, 5646.73], [-6843.68, 5644.92], [-6844.23, 5649.52],
    [-6844.71, 5654.56], [-6832.88, 5655.45], [-6832.78, 5654.38], [-6828.44, 5654.77],
    [-6828.19, 5652.46],
  ],
  '0050917': [
    [-6830.29, 5657.64], [-6844.65, 5655.99], [-6845.12, 5660.4], [-6845.15, 5660.4],
    [-6845.62, 5665.39], [-6833.97, 5666.43], [-6833.85, 5665.23], [-6831.23, 5665.48],
  ],
  '0051150': [
    [-6831.79, 5668.55], [-6846.36, 5666.6], [-6847.54, 5675.99], [-6835.49, 5677.22],
    [-6835.38, 5676.13], [-6832.6, 5676.4],
  ],
  '0045619': [
    [-6832.96, 5679.47], [-6848.46, 5677.84], [-6849.5, 5686.74], [-6836.56, 5688.31],
    [-6836.41, 5686.95], [-6833.7, 5687.24],
  ],
  '0043228': [
    [-6834.04, 5690.32], [-6848.44, 5688.51], [-6848.7, 5691.13], [-6850.06, 5690.98],
    [-6850.14, 5691.68], [-6850.46, 5697.39], [-6837.77, 5698.3], [-6837.71, 5697.79],
    [-6834.94, 5698.07],
  ],
  '0019105': [
    [-6802.56, 5607.74], [-6808.34, 5607.11], [-6809.84, 5620.64], [-6804.02, 5621.16],
  ],
  '0041833': [
    [-6795.07, 5625.56], [-6806.3, 5624.37], [-6807.16, 5631.8], [-6805.34, 5632.53],
    [-6804.75, 5635.54], [-6796.23, 5636.47],
  ],
  '0027904': [
    [-6811.49, 5704.19], [-6812.26, 5711.16], [-6805.26, 5711.58], [-6805.4, 5712.89],
    [-6804.56, 5704.93],
  ],
  '0030584': [
    [-6814.55, 5718.81], [-6814.56, 5718.92], [-6812.84, 5719.1], [-6813.64, 5726.13],
    [-6806.71, 5726.69], [-6806.91, 5728.55], [-6806.8, 5728.56], [-6804.96, 5719.8],
  ],
  '0030784': [
    [-6814.24, 5737.16], [-6815.31, 5747.41], [-6808.13, 5748.28], [-6805.7, 5738.1],
  ],
  '0020284': [
    [-6806.45, 5434.7], [-6818.93, 5433.15], [-6819.13, 5435.05], [-6822.1, 5434.75],
    [-6822.2, 5435.69], [-6822.74, 5440.92], [-6822.93, 5442.05], [-6823.67, 5444.2],
    [-6807.59, 5445.83], [-6806.02, 5440.21], [-6806.9, 5439.08], [-6805.95, 5438.19],
    [-6805.66, 5435.6],
  ],
  '0042714': [
    [-6827.18, 5460.3], [-6827.63, 5463.44], [-6828.02, 5467.42], [-6814.92, 5468.89],
    [-6813.95, 5467.94], [-6813.69, 5465.95], [-6814.53, 5464.83], [-6814.25, 5462.38],
    [-6813.68, 5461.93],
  ],
  '0031600': [
    [-6824.23, 5469.65], [-6825.31, 5480.09], [-6814.59, 5481.2], [-6813.07, 5476.18],
    [-6813.77, 5475.17], [-6812.73, 5471.76], [-6813.33, 5470.87],
  ],
  '0033488': [
    [-6826.82, 5485.52], [-6827.66, 5491.77], [-6815.47, 5493.11], [-6814.8, 5487.42],
    [-6814.63, 5487.17],
  ],
  '0033602': [
    [-6815.88, 5494.95], [-6828.54, 5493.43], [-6829.75, 5504.07], [-6817.05, 5505.22],
    [-6815.49, 5500.48], [-6816.23, 5499.42], [-6815.12, 5497.05],
  ],
  '0019282': [
    [-6834.18, 5508.51], [-6834.62, 5512.04], [-6835.48, 5512.95], [-6834.62, 5514.28],
    [-6830.34, 5514.93], [-6830.46, 5516.24], [-6830.6, 5517.52], [-6815.78, 5519.1],
    [-6814.14, 5512.81], [-6814.83, 5511.82], [-6813.78, 5509.5], [-6813.96, 5509.6],
    [-6827.76, 5507.9], [-6827.93, 5509.28],
  ],
  '0040823': [
    [-6818.97, 5519.08], [-6831.02, 5517.84], [-6832.13, 5528.31], [-6819.39, 5529.44],
    [-6819.09, 5526.72], [-6820.09, 5526.64], [-6819.77, 5523.61], [-6818.32, 5521.16],
  ],
  '0048229': [
    [-6818.5, 5549.54], [-6817.71, 5541.73], [-6837.42, 5539.58], [-6838.13, 5546.34],
    [-6837.15, 5546.42], [-6834.23, 5546.74], [-6834.37, 5547.98],
  ],
  '0016038': [
    [-6793.64, 5558.28], [-6793.58, 5557.7], [-6798.38, 5557.14], [-6799.45, 5566.24],
    [-6794.93, 5566.75], [-6795.46, 5571.59], [-6791.27, 5572.08], [-6791.46, 5573.8],
    [-6790.07, 5574.33], [-6783.62, 5575.19], [-6782.02, 5560.44],
  ],
  '0021695': [
    [-6816.87, 5392.33], [-6816.83, 5392.33], [-6816.99, 5394.16], [-6817.06, 5395.15],
    [-6804.71, 5396.48], [-6803.33, 5384.52], [-6816.24, 5382.59],
  ],
  '0053622': [
    [-6854.57, 5389.06], [-6854.03, 5383.59], [-6861, 5382.9], [-6861.54, 5388.37],
  ],
  '0019453': [
    [-6854.52, 5392.81], [-6868.22, 5391.13], [-6868.87, 5397.49], [-6870.51, 5399.6],
    [-6870.33, 5401.93], [-6869.55, 5403.47], [-6866.37, 5404.25], [-6858.83, 5405],
    [-6858.76, 5404.33], [-6858.36, 5400.33], [-6855.3, 5400.63],
  ],
  '0026505': [
    [-6873.12, 5405.63], [-6874.14, 5406.7], [-6874.36, 5408.96], [-6875.21, 5409.5],
    [-6875.7, 5414.92], [-6859.8, 5416.58], [-6858.93, 5408.52], [-6859.45, 5407.37],
  ],
  '0024955': [
    [-6865.69, 5418.47], [-6874.46, 5417.64], [-6875.56, 5418.63], [-6875.76, 5420.68],
    [-6874.3, 5423.12], [-6876.13, 5422.98], [-6876.49, 5427.09], [-6867.86, 5427.86],
    [-6867.19, 5429.09], [-6866.83, 5429.13],
  ],
  '0032206': [
    [-6863.36, 5441.73], [-6862.33, 5431.11], [-6872.24, 5430.19], [-6873.06, 5433.23],
    [-6872.11, 5435.08], [-6873.41, 5436.66], [-6873.64, 5438.9], [-6872.68, 5440.65],
  ],
  '0031830': [
    [-6864.86, 5455.34], [-6874.36, 5454.39], [-6875.34, 5455.78], [-6874.82, 5458.91],
    [-6875.94, 5461.11], [-6875.92, 5463.68], [-6875.4, 5464.73], [-6864.88, 5465.83],
  ],
  '0056964': [
    [-6874.56, 5548.54], [-6873.94, 5542.67], [-6870.86, 5542.99], [-6870.62, 5540.7],
    [-6882.67, 5539.33], [-6883.64, 5548.96], [-6875.7, 5549.79], [-6875.55, 5548.43],
  ],
  '0086236': [
    [-6874.77, 5558.76], [-6870.7, 5559.26], [-6869.99, 5553.5], [-6876.94, 5552.65],
    [-6877.26, 5555.23], [-6875.37, 5555.46], [-6875.56, 5556.95], [-6874.56, 5557.07],
  ],
  '0025139': [
    [-6885.42, 5388.26], [-6901.29, 5386.45], [-6901.97, 5393.25], [-6902.34, 5396.93],
    [-6886.45, 5398.52], [-6886.33, 5397.31], [-6885.19, 5396.43], [-6884.45, 5389.13],
  ],
  '0047353': [
    [-6906.17, 5401.89], [-6906.88, 5408.9], [-6891.77, 5410.32], [-6891.14, 5404.05],
    [-6889.97, 5404.2], [-6889.63, 5401.21], [-6890.84, 5401.05], [-6890.72, 5399.83],
    [-6901.37, 5398.76], [-6901.53, 5400.29], [-6903.72, 5401.64],
  ],
  '0021523': [
    [-6907.33, 5411.82], [-6908.25, 5419.06], [-6902.69, 5419.77], [-6887.81, 5422.63],
    [-6886.26, 5417.33], [-6887.05, 5416.34], [-6886.15, 5415.58], [-6885.9, 5413.64],
    [-6886.79, 5412.53], [-6902.23, 5410.77], [-6902.39, 5412.31],
  ],
  '0027491': [
    [-6908.69, 5427.74], [-6909.22, 5433.08], [-6890.22, 5434.89], [-6890.15, 5434.12],
    [-6889.03, 5434.22], [-6888.86, 5432.36], [-6889.98, 5432.25], [-6889.6, 5427.95],
    [-6891.93, 5427.74], [-6891.66, 5425.24], [-6892.48, 5424.2], [-6906.59, 5422.65],
    [-6906.96, 5426.01], [-6903.54, 5426.54], [-6903.71, 5428.24],
  ],
  '0078203': [
    [-6908.55, 5437.93], [-6901.28, 5437.8], [-6901.31, 5444.25], [-6894.38, 5445.5],
    [-6893.85, 5440.3], [-6896.49, 5440.03], [-6896.21, 5437.25], [-6898.72, 5437],
    [-6898.62, 5436.06], [-6908.2, 5435.1],
  ],
  '0043777': [
    [-6910.95, 5450.77], [-6911.45, 5455.78], [-6895.44, 5457.27], [-6894.98, 5451.96],
    [-6894, 5451.02], [-6893.72, 5448.43], [-6894.52, 5447.42], [-6908.81, 5445.96],
    [-6909.17, 5449.15], [-6905.8, 5449.58], [-6905.97, 5451.27],
  ],
  '0085046': [
    [-6912.03, 5460.9], [-6912.62, 5466.68], [-6898.42, 5468.11], [-6897.49, 5458.82],
    [-6908.07, 5457.69], [-6908.26, 5459.31], [-6908.79, 5459.27], [-6910.2, 5460.67],
  ],
  '0027743': [
    [-6915.57, 5555.07], [-6911.05, 5555.55], [-6910.94, 5554.66], [-6909.26, 5554.83],
    [-6905.23, 5555.23], [-6904.63, 5549.28], [-6903.69, 5549.43], [-6903.21, 5544.93],
    [-6904.13, 5544.29], [-6919.7, 5542.82], [-6921.56, 5552.78], [-6917.97, 5553.23],
    [-6915.41, 5553.48],
  ],
}
