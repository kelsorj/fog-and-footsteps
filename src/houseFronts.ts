import type { Point, Wall } from './geometry'

// Viewed from the street. The two corner houses at Ocean face Ocean.
// Signed distances south of Ocean put each driveway on the correct side
// of Clearfield even when its building belongs to an adjacent terrain tile.
type Front = {
  edge: number
  width: number
  drive: number
  paint: number
  door: number
  glass?: boolean
  panels?: 'solid' | 'frosted'
  balcony?: 'left' | 'right'
  single?: boolean
  rightGarage?: boolean
  vertical?: boolean
  rise?: number
  basement?: boolean
  peak?: 'left' | 'right'
  cap?: number
  split?: [edge: number, width: number]
  gables?: boolean
  hip?: boolean
  hipPitch?: number
  grass?: boolean
  siding?: boolean
  timber?: boolean
  photo?: boolean
  jambs?: number
  apron?: number
  slats?: boolean
  shutter?: boolean
  inset?: boolean
  band?: number
  skirt?: number
  wingBase?: number
}
const ivory = 0xf6f1e3,
  coal = 0x34343b,
  brick = 0x904f40
const fronts = new Map<string, Front>([
  [
    '0064473',
    { edge: 6, width: 8.1, drive: -26.6, paint: 0x526476, door: 0x938682, grass: true, photo: true },
  ],
  [
    '0056753',
    {
      edge: 4,
      width: 8.4,
      drive: -36.6,
      paint: 0x9f9184,
      door: 0x887766,
      balcony: 'left',
      hip: true,
      siding: true,
    },
  ],
  [
    '0051171',
    { edge: 6, width: 3.6, drive: -46.7, paint: 0x39363b, door: 0x302e33, split: [0, 5.8], grass: true },
  ],
  ['0036231', { edge: 4, width: 8.6, drive: -56.7, paint: 0xe7b883, door: 0xf0dfcc }],
  [
    '0051446',
    { edge: 3, width: 8.8, drive: -68.7, paint: 0xd7c2a1, door: 0x777168, single: true, hip: true },
  ],
  [
    '0041830',
    {
      edge: 4,
      width: 8.3,
      drive: -79,
      paint: 0x89afcb,
      door: 0x476175,
      single: true,
      gables: true,
      siding: true,
      glass: true,
    },
  ],
  [
    '0067270',
    {
      edge: 6,
      width: 8.2,
      drive: -86.9,
      paint: 0xbab6af,
      door: ivory,
      hip: true,
      grass: true,
      balcony: 'left',
    },
  ],
  [
    '0059126',
    {
      edge: 6,
      width: 7.8,
      drive: -96.9,
      paint: 0xefdbcc,
      door: brick,
      glass: true,
      balcony: 'left',
      hip: true,
    },
  ],
  ['0092259', { edge: 2, width: 8.4, drive: -107, paint: 0x97928c, door: ivory, siding: true, grass: true }],
  ['0084815', { edge: 2, width: 8.7, drive: -117.1, paint: 0xe3d4bb, door: ivory }],
  [
    '0041801',
    {
      edge: 6,
      width: 3.6,
      drive: -129.5,
      paint: 0xf4e7d7,
      door: 0x744132,
      split: [8, 4.3],
      single: true,
      glass: true,
      timber: true,
      gables: true,
    },
  ],
  [
    '0053691',
    {
      edge: 6,
      width: 3.5,
      drive: -139.7,
      paint: 0xe8e4dc,
      door: 0xa69f95,
      split: [8, 4.8],
      single: true,
      hip: true,
    },
  ],
  [
    '0049215',
    { edge: 4, width: 3.5, drive: -147.5, paint: 0xeeb65e, door: brick, split: [0, 5.8], glass: true },
  ],
  ['0065632', { edge: 6, width: 8.2, drive: 26.5, paint: 0x646c7e, door: 0xb2b3b8, peak: 'left', hip: true }],
  ['0056644', { edge: 6, width: 8, drive: 36.7, paint: 0xd6c3c1, door: ivory, glass: true, hip: true }],
  ['0069582', { edge: 6, width: 7.9, drive: 46.7, paint: 0x473f49, door: ivory, peak: 'left', glass: true }],
  ['0041434', { edge: 2, width: 8.9, drive: 56.2, paint: 0xcd9c8d, door: 0xb39f99, grass: true }],
  ['0061720', { edge: 2, width: 8.5, drive: 66.8, paint: 0x79b1d5, door: 0x8aa9c0, hip: true, glass: true }],
  [
    '0051777',
    {
      edge: 2,
      width: 5.8,
      drive: 77,
      paint: 0xf5ca73,
      door: ivory,
      split: [4, 3.5],
      glass: true,
      grass: true,
    },
  ],
  ['0086972', { edge: 1, width: 8.3, drive: 86.9, paint: 0x653c37, door: ivory, gables: true, photo: true }],
  ['0089919', { edge: 4, width: 8.2, drive: 96.9, paint: 0x56819f, door: ivory, glass: true, hip: true }],
  ['0056829', { edge: 2, width: 8.6, drive: 107, paint: 0xf3eee7, cap: coal, door: 0xbcaa97, glass: true }],
  [
    '0056317',
    {
      edge: 2,
      width: 8.3,
      drive: 117,
      paint: 0x7c9bc6,
      door: 0xa5c1db,
      cap: 0x874f3f,
      glass: true,
      hip: true,
      balcony: 'right',
      grass: true,
    },
  ],
  ['0021448', { edge: 3, width: 9.4, drive: 0, paint: 0xe1ad70, door: ivory, hip: true }],
  ['0025320', { edge: 1, width: 21, drive: 0, paint: 0xa39f94, door: 0x6a5749 }],
  ['0025572', { edge: 1, width: 20.7, drive: 0, paint: 0xf0e6d5, door: 0xd6c9b7 }],
])

// Panorama Drive climbs to the east. An upper living floor can sit above a
// narrow garage on one side and a short basement window on the other.
// Positions are measured along the road from the eastern intersection.
const hill = new Map<string, Front>([
  ['0070701', { edge: 0, width: 5.1, split: [1, 3.6], drive: -88.9, paint: 0x956e79, door: coal, cap: coal }],
  ['0075884', { edge: 0, width: 8.3, drive: -68.7, paint: 0x9c99a2, door: coal, peak: 'left' }],
  [
    '0076922',
    { edge: 0, width: 8.5, drive: -109, paint: 0x6c5766, door: ivory, balcony: 'right', cap: coal },
  ],
  ['0078317', { edge: 0, width: 8.4, drive: -78.8, paint: 0x8cccbc, door: 0xa8b39d, hip: true }],
  ['0081070', { edge: 0, width: 8.2, drive: -98.9, paint: 0xece4d0, door: 0x685857, hip: true, glass: true }],
  ['0098559', { edge: 1, width: 9, drive: -15.5, paint: 0xe0deed, door: coal, single: true, basement: true }],
  [
    '0105597',
    {
      edge: 3,
      width: 8.5,
      drive: -5,
      paint: 0xe7c5bf,
      door: ivory,
      single: true,
      rightGarage: true,
      vertical: true,
      rise: 2.45,
      basement: true,
      peak: 'right',
      siding: true,
    },
  ],
  [
    '0107699',
    {
      edge: 3,
      width: 3.2,
      split: [5, 5.0],
      drive: 79.2,
      paint: 0xecc595,
      door: 0xdab589,
      single: true,
      basement: true,
      cap: 0x6e8b9d,
    },
  ],
  [
    '0108645',
    {
      edge: 0,
      width: 8.3,
      drive: -46.6,
      paint: 0xb49a93,
      door: 0xa8897d,
      single: true,
      basement: true,
      cap: coal,
    },
  ],
  [
    '0110739',
    {
      edge: 0,
      width: 8.1,
      drive: -56.6,
      paint: 0xf0e4d9,
      door: coal,
      single: true,
      basement: true,
      hip: true,
      cap: brick,
    },
  ],
  [
    '0111735',
    {
      edge: 3,
      width: 3.1,
      split: [5, 5.0],
      drive: 109.3,
      paint: 0xc7cbcc,
      door: 0x9c9ea2,
      single: true,
      basement: true,
    },
  ],
  [
    '0115374',
    {
      edge: 0,
      width: 4.8,
      split: [2, 3.5],
      drive: -34.4,
      paint: 0xddbaa6,
      door: 0xb7957b,
      single: true,
      basement: true,
      peak: 'left',
    },
  ],
  [
    '0116569',
    {
      edge: 2,
      width: 3.2,
      split: [4, 5.0],
      drive: 22.2,
      paint: 0xbad7e0,
      door: ivory,
      single: true,
      basement: true,
      cap: 0x748b9c,
    },
  ],
  [
    '0117286',
    {
      edge: 2,
      width: 3.2,
      split: [4, 4.7],
      drive: 119.2,
      paint: 0x9eb6ca,
      door: 0x93adbf,
      single: true,
      basement: true,
      peak: 'right',
    },
  ],
  [
    '0117330',
    {
      edge: 3,
      width: 3.1,
      split: [5, 4.6],
      drive: 29.7,
      paint: 0x869d97,
      door: 0x718984,
      single: true,
      basement: true,
      glass: true,
      cap: coal,
    },
  ],
  [
    '0117434',
    {
      edge: 2,
      width: 3.1,
      split: [4, 4.7],
      drive: 89,
      paint: 0xefcbbb,
      door: ivory,
      single: true,
      basement: true,
      glass: true,
    },
  ],
  [
    '0117847',
    {
      edge: 2,
      width: 3,
      split: [4, 4.9],
      drive: 129.3,
      paint: 0xf5eee1,
      door: ivory,
      single: true,
      basement: true,
      hip: true,
    },
  ],
  [
    '0118258',
    {
      edge: 2,
      width: 3.1,
      split: [4, 4.8],
      drive: 39.9,
      paint: 0xe9949e,
      door: ivory,
      single: true,
      basement: true,
      hip: true,
      cap: 0xaa725c,
    },
  ],
  [
    '0118668',
    {
      edge: 2,
      width: 3.3,
      split: [4, 4.6],
      drive: 58.9,
      paint: 0xbfc7cf,
      door: 0xc8cdd2,
      single: true,
      basement: true,
      peak: 'right',
    },
  ],
  [
    '0121643',
    {
      edge: 2,
      width: 3.2,
      split: [4, 4.8],
      drive: 99.2,
      paint: 0x80746b,
      door: ivory,
      single: true,
      basement: true,
      hip: true,
      siding: true,
    },
  ],
  [
    '0121687',
    {
      edge: 2,
      width: 3.1,
      split: [4, 4.8],
      drive: 69,
      paint: 0x739989,
      door: ivory,
      single: true,
      basement: true,
      siding: true,
      hip: true,
    },
  ],
])

// From Everglade east to Riverton. Positive stations are on the south
// side. Use the center of the actual garage instead of the lot midpoint.
const eucalyptus: Point[] = [
  [-7992.95, 5558.94],
  [-7946.78, 5582.81],
  [-7920.31, 5597.59],
  [-7885.01, 5617.31],
  [-7844.89, 5628.5],
]
const everglade: Point[] = [eucalyptus[0], [-8014.6, 5630.25]]
const springfield: Point[] = [[-7906.67, 5466.45], eucalyptus[2]]
const eucalyptusFronts = new Map<string, Front>([
  // North row. The photo spanning the gray and green homes lands about
  // one parcel off. Preserve the three distinct roofs and model each wall.
  ['0095772', { edge: 2, width: 8.2, drive: -36.3, paint: 0xd5bfa7, door: ivory, grass: true }],
  [
    '0090355',
    { edge: 4, width: 9.2, drive: -48.1, paint: 0xb9ac92, door: 0xc2b6a6, siding: true, shutter: true },
  ],
  [
    '0090762',
    {
      edge: 2,
      width: 8.4,
      drive: -110.4,
      paint: 0xc7b299,
      door: 0xe2d4bb,
      glass: true,
      panels: 'frosted',
      vertical: true,
      siding: true,
      grass: true,
    },
  ],
  [
    '0089034',
    {
      edge: 2,
      width: 8.5,
      drive: -120.8,
      paint: 0xc3c5c6,
      door: 0xf1f0ee,
      glass: true,
      panels: 'frosted',
      grass: true,
      slats: true,
    },
  ],
  [
    '0093322',
    {
      edge: 2,
      width: 8.2,
      drive: -134,
      paint: 0xdce5c9,
      door: 0xe3e8cb,
      panels: 'solid',
      jambs: 0xa05444,
      cap: 0x46634d,
      grass: true,
    },
  ],
  // South row. The outlines step in and out around projecting living rooms.
  [
    '0074524',
    { edge: 4, width: 6, split: [0, 3.4], drive: 48.7, paint: 0xf2e1be, door: 0xd6bc87, balcony: 'right', hip: true },
  ],
  [
    '0092045',
    {
      edge: 0,
      width: 8,
      drive: 59.5,
      paint: 0xe4d2c0,
      door: 0x573d35,
      panels: 'solid',
      hip: true,
      shutter: true,
      grass: true,
    },
  ],
  [
    '0090053',
    {
      edge: 3,
      width: 8.7,
      drive: 71.9,
      paint: 0xd0bc9d,
      door: 0xb39e84,
      single: true,
      basement: true,
    },
  ],
  [
    '0094952',
    {
      edge: 4,
      width: 4.6,
      split: [0, 3.7],
      drive: 79.6,
      paint: 0xe2d7c0,
      door: ivory,
      panels: 'frosted',
      glass: true,
      hipPitch: 0.45,
      hip: true,
      balcony: 'right',
      grass: true,
    },
  ],
  [
    '0099665',
    {
      edge: 4,
      width: 4.3,
      split: [0, 3.8],
      drive: 89.7,
      paint: 0xf4f3ed,
      door: 0x137762,
      panels: 'solid',
      gables: true,
      rise: 0.95,
    },
  ],
  [
    '0096374',
    {
      edge: 4,
      width: 4.5,
      split: [0, 3.8],
      drive: 99.6,
      paint: 0xe2d8c7,
      door: ivory,
      panels: 'frosted',
      glass: true,
      grass: true,
    },
  ],
  [
    '0093644',
    {
      edge: 4,
      width: 4.4,
      split: [0, 3.7],
      drive: 109.6,
      paint: 0xbdbfc4,
      door: ivory,
      panels: 'frosted',
      glass: true,
      balcony: 'right',
    },
  ],
  [
    '0092001',
    {
      edge: 0,
      width: 8.3,
      drive: 117.8,
      paint: 0xb1be92,
      door: 0x9eaa85,
      rightGarage: true,
      single: true,
      hip: true,
    },
  ],
  [
    '0084042',
    {
      edge: 0,
      width: 4.9,
      split: [2, 3.5],
      drive: 124.6,
      paint: 0xe9d9b8,
      door: ivory,
      panels: 'solid',
      single: true,
      rightGarage: true,
      siding: true,
    },
  ],
  [
    '0077089',
    {
      edge: 0,
      width: 5,
      split: [2, 3.4],
      drive: 134.9,
      paint: 0xd8c3ab,
      door: 0x503437,
      panels: 'solid',
      single: true,
      rightGarage: true,
      gables: true,
      inset: true,
    },
  ],
  [
    '0039992',
    {
      edge: 7,
      width: 4.9,
      split: [1, 3.4],
      drive: 145.2,
      paint: 0xfaf8f4,
      door: ivory,
      panels: 'solid',
      single: true,
      rightGarage: true,
      hip: true,
      cap: coal,
      apron: 0xba5645,
    },
  ],
  [
    '0088347',
    {
      edge: 0,
      width: 4.5,
      split: [2, 3.3],
      drive: 158.2,
      paint: 0xc6b28e,
      door: 0xae986f, panels: 'solid',
      hip: true,
      grass: true,
    },
  ],
])

// Sylvan, south from Ocean. At the fifth house on the east side the
// camera locations drift south by about one lot. Count from both corners
// and use the switch from paired to single drives at the split footprints.
const sylvan: Point[] = [
  [-7674.89, 5490.39],
  [-7690.08, 5637.49],
]
const sylvanFronts = new Map<string, Front>([
  // West side. The middle hedge is on the third pair. The pine stands
  // between that pair and the white balcony. The split front starts at the gables.
  [
    '0068535',
    {
      edge: 2,
      width: 8.1,
      drive: 29.6,
      paint: 0xaa5847,
      door: 0x924639,
      cap: 0x803f35,
      grass: true,
      panels: 'solid',
      skirt: brick,
    },
  ],
  [
    '0063019',
    {
      edge: 4,
      width: 8.3,
      drive: 40.4,
      paint: 0xe6d5bf,
      door: 0xb49170,
      grass: true,
      band: 0xc1a280,
      skirt: 0x927863,
    },
  ],
  [
    '0067700',
    {
      edge: 2, width: 8.3, drive: 50.9, paint: 0xc3beb5, door: 0xe4e0d7, cap: 0x867f71,
      grass: true, glass: true, panels: 'frosted',
    },
  ],
  [
    '0069518',
    {
      edge: 0, width: 7.8, drive: 61.4, paint: 0xe9e6dc, door: ivory,
      grass: true, balcony: 'left', panels: 'solid',
    },
  ],
  [
    '0069522',
    {
      edge: 4, width: 3.8, split: [0, 4.6], drive: 72.2, paint: 0xbdbbb9,
      door: 0x312e30, panels: 'solid', gables: true, rise: 0.98,
    },
  ],
  [
    '0044691',
    {
      edge: 2, width: 3.9, split: [4, 4], drive: 82.5, paint: 0xd5cdc4,
      door: 0xeee9e3, panels: 'solid', band: 0x767375, cap: 0x656365,
    },
  ],
  [
    '0087862',
    {
      edge: 4, width: 3.9, split: [0, 4.54], drive: 92.5, paint: 0xcac9b6,
      door: 0x647154, panels: 'frosted', glass: true, band: 0x697550,
    },
  ],
  // East side. Single garage bays are recessed to the left of the living room.
  [
    '0068393',
    { edge: 2, width: 8, drive: -28.3, paint: 0xa6afbc, door: 0xadb4bf, cap: 0x545867, grass: true, panels: 'solid' },
  ],
  [
    '0070394',
    {
      edge: 2,
      width: 7.9,
      drive: -39.1,
      paint: 0xf1c2bf,
      door: ivory,
      glass: true,
      panels: 'frosted',
      band: 0xd77878,
      skirt: brick,
    },
  ],
  [
    '0063656',
    {
      edge: 2,
      width: 8.4,
      drive: -49.6,
      paint: 0xd6c9b2,
      door: 0xb3a58e,
      panels: 'solid',
      gables: true,
      rise: 0.98,
    },
  ],
  [
    '0062298',
    {
      edge: 2,
      width: 8.3,
      drive: -60.3,
      paint: 0xe7cc89,
      door: ivory,
      glass: true,
      band: 0x507696,
      skirt: brick,
    },
  ],
  [
    '0064750',
    { edge: 2, width: 8.2, drive: -70.7, paint: 0xd4c6af, door: 0xb2a392, grass: true, skirt: brick },
  ],
  [
    '0090213',
    {
      edge: 1,
      width: 4.1,
      split: [3, 4],
      drive: -77.9,
      paint: 0xf1f0ed,
      door: 0x424457,
      cap: 0x494957,
      single: true,
      peak: 'left',
      rise: 1,
      glass: true,
      panels: 'frosted',
      wingBase: brick,
    },
  ],
  [
    '0084830',
    {
      edge: 1,
      width: 3.6,
      split: [3, 4.8],
      drive: -87.8,
      paint: 0xbac4ba,
      cap: 0x343538,
      door: ivory,
      single: true,
      glass: true,
      wingBase: 0x4e5e59,
    },
  ],
  [
    '0084569',
    {
      edge: 1,
      width: 3.6,
      split: [3, 4.8],
      drive: -97.9,
      paint: 0xece6d8,
      door: ivory,
      single: true,
      panels: 'solid',
    },
  ],
  [
    '0084239',
    {
      edge: 1,
      width: 3.7,
      split: [3, 4.7],
      drive: -107.8,
      paint: 0xe7b9bc,
      door: 0xd1a7a2,
      single: true,
      balcony: 'left',
      peak: 'right',
      rise: 0.92,
    },
  ],
  [
    '0096648',
    {
      edge: 1,
      width: 3.6,
      split: [3, 4.4],
      drive: -118.1,
      paint: 0x647193,
      door: 0x83879b,
      cap: 0x434559,
      hipPitch: 0.42,
      single: true,
      hip: true,
    },
  ],
])

const clearfield: Point[] = [
  [-8205.23, 5435.5],
  [-8220.22, 5579.91],
  [-8222.46, 5611.76],
]
const panorama: Point[] = [
  [-4313.03, 3594.53],
  [-4334.21, 3587.76],
  [-4355.67, 3591.36],
  [-4446.8, 3616.9],
]
// North side of Sloat, segment 11960201. Drive distances run east along
// the northern carriageway. Left and right refer to the view from the road.
const sloat: Point[] = [
  [-8790.91, 5097.25],
  [-8743.63, 5122.66],
  [-8698.09, 5141.45],
  [-8644.21, 5156.65],
]
type SloatFront = Front & { chimney?: number; lower?: number; pair?: boolean }
const sloatFronts = new Map<string, SloatFront>([
  [
    '0086419',
    {
      edge: 2,
      width: 7.75,
      drive: -19.63,
      paint: 0x909692,
      door: 0x90b9ae,
      rightGarage: true,
      hip: true,
      panels: 'solid',
    },
  ],
  [
    '0034217',
    { edge: 4, width: 7.29, drive: -34.04, paint: 0xe6a4b3, door: 0xcf8696, pair: true, split: [2, 7.03] },
  ],
  [
    '0074535',
    {
      edge: 6,
      width: 9.52,
      drive: -44.74,
      paint: 0xe5dece,
      door: 0xe8e1d5,
      pair: true,
      split: [4, 3.31],
      chimney: 5.69,
      panels: 'solid',
    },
  ],
  [
    '0122419',
    { edge: 2, width: 9.21, drive: 0, paint: 0xe3e4df, door: ivory, siding: true, lower: 0xbcbcb7 },
  ],
  [
    '0131955',
    {
      edge: 2,
      width: 7.77,
      drive: -64.52,
      paint: 0xe9e8e2,
      door: 0xf0f0ef,
      hip: true,
      chimney: 3.7,
      lower: 0x39373b,
      shutter: true,
    },
  ],
  [
    '0117069',
    {
      edge: 4,
      width: 7.68,
      drive: -73.08,
      paint: 0xc18c61,
      door: 0x986845,
      balcony: 'left',
      peak: 'right',
      chimney: 3.64,
      cap: 0x754d39,
    },
  ],
  [
    '0132798',
    {
      edge: 2,
      width: 7.58,
      drive: -80.51,
      paint: 0xc5ab93,
      door: ivory,
      hip: true,
      chimney: 3.65,
      lower: 0x977664,
    },
  ],
  [
    '0129447',
    {
      edge: 3,
      width: 6.98,
      drive: -89.51,
      paint: 0xdbbfb2,
      door: 0xe4c4af,
      balcony: 'left',
      cap: 0x863e34,
      panels: 'solid',
      chimney: 0.26,
    },
  ],
  [
    '0133317',
    { edge: 2, width: 7.7, drive: -96.26, paint: 0xeae9db, door: 0xf1e6c3, peak: 'right', chimney: 3.66 },
  ],
  [
    '0132376',
    {
      edge: 2,
      width: 7.61,
      drive: -105.12,
      paint: 0xd5aa9f,
      door: ivory,
      lower: brick,
      chimney: 0.33,
      cap: 0x814c3f,
      siding: true,
      shutter: true,
    },
  ],
  [
    '0124512',
    {
      edge: 3,
      width: 7.6,
      drive: -117.22,
      paint: 0xa3acba,
      door: 0xe4e4e4,
      rightGarage: true,
      peak: 'left',
      chimney: 7.17,
      lower: 0x915845,
    },
  ],
  [
    '0088580',
    {
      edge: 5,
      width: 7.62,
      drive: -125.54,
      paint: 0xd9bfa9,
      door: 0xe9d6c7,
      rightGarage: true,
      peak: 'left',
      chimney: 7.25,
      cap: 0x72483a,
    },
  ],
  [
    '0056637',
    {
      edge: 2,
      width: 7.61,
      drive: -132.66,
      paint: 0x384c5b,
      door: 0xdbddda,
      rightGarage: true,
      balcony: 'right',
      chimney: 3.72,
      panels: 'solid',
      cap: 0x39373a,
    },
  ],
  [
    '0136661',
    {
      edge: 4,
      width: 3.02,
      drive: -139.95,
      paint: 0xe9e7e1,
      door: 0xf2eeea,
      rightGarage: true,
      split: [2, 3.77],
      panels: 'solid',
    },
  ],
  [
    '0130344',
    {
      edge: 2,
      width: 7.73,
      drive: -144.36,
      paint: 0x95563f,
      door: 0x382f2c,
      balcony: 'left',
      peak: 'right',
      cap: 0x47433e,
      chimney: 3.91,
      panels: 'solid',
    },
  ],
])

function roadAt(path: Point[], distance: number) {
  let remaining = Math.abs(distance)
  for (let i = 1; ; i++) {
    const [x, z] = path[i - 1],
      [u, v] = path[i]
    const length = Math.hypot(u - x, v - z)
    if (remaining <= length || i === path.length - 1) {
      const dx = (u - x) / length,
        dz = (v - z) / length
      return { x: x + dx * remaining, z: z + dz * remaining, dx, dz }
    }
    remaining -= length
  }
}

// Stamp both tiles at a boundary so the curb and the walk collider agree.
export function houseCuts(x: number, z: number, cut: (a: Point, b: Point, r: number) => void) {
  const alongSloat = (x === -9000 || x === -8750) && z === 5000
  const west = x === -8250 && (z === 5250 || z === 5500)
  const alongEucalyptus = x === -8000 && z === 5500
  const alongSylvan = x === -7750 && z === 5500
  if (!alongSloat && !west && !alongEucalyptus && !alongSylvan && !(x === -4500 && z === 3500)) return
  function open(path: Point[], drive: number, single = false) {
    const side = Math.sign(drive) * (path === sloat ? 7 : 4.5)
    const line = roadAt(path, drive)
    const point = (s: number): Point => [
      line.x + s * line.dx - side * line.dz,
      line.z + s * line.dz + side * line.dx,
    ]
    const half = single ? 0.68 : 2.6
    cut(point(-half), point(half), 1.15)
  }
  if (alongSloat) {
    for (const f of sloatFronts.values()) if (f.drive) open(sloat, f.drive, !f.pair)
    return
  }
  if (alongSylvan) {
    for (const f of sylvanFronts.values()) open(sylvan, f.drive, f.single)
    return
  }
  if (alongEucalyptus) {
    for (const f of eucalyptusFronts.values()) open(eucalyptus, f.drive, f.single)
    open(eucalyptus, 33.4)
    open(everglade, -17.8, true)
    open(springfield, -115.6)
    return
  }
  for (const f of (west ? fronts : hill).values())
    if (f.drive) open(west ? clearfield : panorama, f.drive, f.single)
  if (west) {
    cut([-8214.8, 5439.1], [-8219.1, 5438.6], 1.3)
    cut([-8185, 5442.1], [-8181, 5442.5], 1.3)
  }
}

export function paving(w: Wall, u: number, v: number, depth: number, color: number, lift = 0, skew = 0) {
  // Skew is the change in depth per meter along an angled frontage.
  const end = (a: number) => Math.max(0, depth + (a - w.len / 2) * skew)
  const length = Math.max(end(u), end(v))
  const point = (a: number, b: number) => {
    const p = w.pt(a, 0, (b / length) * end(a))
    p[1] = w.b.at(p[0], p[2]) + 0.046 + lift
    return p
  }
  for (let j = 0; j < length; j++) {
    const k = Math.min(j + 1, length)
    w.b.quad('flat', color, point(u, j), point(u, k), point(v, k), point(v, j))
  }
}

function windows(
  w: Wall,
  center: number,
  y: number,
  width: number,
  height: number,
  out: number,
  dark = false,
) {
  const frame = dark ? coal : ivory,
    left = center - width / 2
  w.face('flat', frame, left, y, width, height, out)
  w.face(
    'flat',
    dark ? 0x203041 : 0x435762,
    left + 0.065,
    y + 0.065,
    width - 0.13,
    height - 0.13,
    out + 0.018,
  )
  w.face(
    'flat',
    dark ? 0x334b59 : 0x667987,
    left + 0.065,
    y + height * 0.7,
    width - 0.13,
    height * 0.3 - 0.065,
    out + 0.022,
  )
  for (const offset of [0.23, 0.77]) w.face('flat', frame, left + width * offset, y, 0.05, height, out + 0.03)
  w.ledge(frame, center, y - 0.04, width + 0.18, 0.1, 0.17, out + 0.04)
}

function garage(w: Wall, f: Front, mid: number, width: number, h: number) {
  const [x, , z] = w.pt(mid, 0)
  const y = w.b.at(x, z),
    height = Math.min(h - y - 0.24, 2.4)
  w.face('flat', 0x332f30, mid - width / 2 - 0.08, y - 0.12, width + 0.16, height + 0.2, 0.037)
  w.face('flat', f.door, mid - width / 2, y - 0.09, width, height + 0.09, 0.053)
  const count = f.glass ? 3 : 4
  for (let row = 0; row < 4; row++)
    for (let col = 0; col < count; col++) {
      const pane = f.glass || (row === 3 && f.panels !== 'solid')
      w.face(
        'flat',
        pane ? (f.panels === 'frosted' ? 0x929797 : row === 3 ? 0x303639 : 0x57646a) : 0x635951,
        mid - width / 2 + (width * col) / count + 0.055,
        y + (height * row) / 4 + 0.064,
        width / count - 0.11,
        pane ? height / 4 - 0.13 : 0.025,
        0.068,
      )
    }
  w.ledge(f.paint, mid, y + height + 0.14, width + 0.27, 0.19, 0.19, 0.055)
}

function roofForm(w: Wall, f: Front, left: number, width: number, y: number, right: boolean, front = 0.28) {
  const center = left + width / 2
  const deep = f.hip ? 1.38 : 0
  let rise = f.rise ?? (right ? 1.38 : 1.57)
  if (f.timber) rise = 2.2
  else if (f.hip) rise = Math.min(width * (f.hipPitch ?? 0.3), 1.68)
  else if (f.single && right && f.gables) rise = 0.8
  const rafters = f.timber ? 0x562f25 : ivory
  const a = w.pt(left - 0.12, y, front),
    b = w.pt(left + width + 0.12, y, front)
  const ridge = w.pt(center, y + rise, front - deep),
    back = w.pt(center, y + rise, -5)
  const color = f.timber ? 0x884934 : (f.cap ?? (f.door === brick ? brick : 0x61584f))
  w.b.triangle('flat', f.hip ? color : f.paint, a, b, ridge)
  w.b.quad('flat', color, a, ridge, back, w.pt(left - 0.12, y, -5))
  w.b.quad('flat', color, b, ridge, back, w.pt(left + width + 0.12, y, -5))
  w.b.triangle('flat', color, w.pt(left - 0.12, y, -5), back, w.pt(left + width + 0.12, y, -5))
  if (!f.hip) {
    for (const end of [a, b]) w.b.rod(rafters, end, ridge, 0.16, 'matte', 'box')
    if (f.timber) {
      w.b.rod(rafters, w.pt(center, y, 0.3), ridge, 0.115, 'matte', 'box')
      for (const sign of [-1, 1])
        w.b.rod(
          rafters,
          w.pt(center + sign * width * 0.3, y + 0.8, 0.32),
          w.pt(center, y, 0.32),
          0.11,
          'matte',
          'box',
        )
    }
  }
}

function oceanCorner(w: Wall, f: Front, y: number, top: number, east: boolean) {
  const garageSide = east ? 0 : w.len - 7
  const center = east ? 8.6 : w.len - 8.6
  const belt = y + (top - y) * 0.47
  for (const side of [1.85, 5.15]) garage(w, f, garageSide + side, 2.89, belt)
  w.face('flat', 0x3d3432, center - 0.86, y, 1.72, belt - y - 0.08, 0.066)
  for (let k = 0; k < 5; k++) w.ledge(0x974e39, center, y + k * 0.145, 1.84, 0.17, 0.31, 1.46 - k * 0.29)
  for (const u of east ? [1.85, 5.15, 11.3, 18] : [3, 9, 16.8]) {
    const width = east ? 2.16 : 3.6
    windows(w, u, top - 2, width, 1.2, 0.17, true)
    if (Math.abs(u - garageSide - 3.5) > 4.7) windows(w, u, belt - 1.7, width, 1.22, 0.17, true)
  }
  w.ledge(east ? coal : brick, w.len / 2, belt, w.len, 0.16, 0.31)
  if (east) {
    for (const u of [9.9, 12.7]) w.ledge(coal, u, belt, 0.17, top - y, 0.24, 0.13)
    w.ledge(f.paint, 18.8, top, 1.25, 2, 0.82, -0.67)
  }
  paving(w, garageSide, garageSide + 7, 3.7, 0xcfbca2)
}

function shrub(w: Wall, u: number, out: number, width: number, height: number, color = 0x384b26) {
  const [x, , z] = w.pt(u, 0, out)
  const y = w.b.at(x, z)
  w.b.solid('crown', color, x, y + height * 0.44, z, width, height, width, w.yaw)
  w.b.solid(
    'crown',
    color + 0x091005,
    x,
    y + height * 0.73,
    z,
    width * 0.87,
    height * 0.64,
    width * 0.84,
    w.yaw + 0.52,
  )
}

// The two rows along Eucalyptus have similar paired garages but different
// bay outlines, siding, garage panels and landscaping on nearly every lot.
function eucalyptusTrim(w: Wall, id: string, right: boolean, u: number, span: number,
  floor: number, top: number, out: number, windowWidth: number) {
  const belt = floor + 2.68
  const left = u - span / 2
  const lintel = (paint: number, y: number, h: number) =>
    w.ledge(paint, u, y, span, h, 0.12, out + 0.075)
  const chimney = (x: number, paint = ivory) => {
    w.ledge(paint, x, top + 0.37, 0.67, 1.35, 0.84, -1.79)
    w.ledge(0x574e47, x, top + 1.07, 0.78, 0.12, 0.97, -1.79)
    w.ledge(0x473c36, x, top + 1.21, 0.31, 0.23, 0.34, -1.79)
  }
  const grille = (rows: number, columns: number, paint: number, low = belt + 0.68, height = 1.6) => {
    for (let i = 1; i < columns; i++)
      w.ledge(paint, u + windowWidth * (i / columns - 0.5), low + height / 2, 0.033, height, 0.04, out + 0.096)
    for (let i = 1; i < rows; i++)
      w.ledge(paint, u, low + height * i / rows, windowWidth, 0.033, 0.04, out + 0.096)
  }
  if (id === '0090355' || id === '0096374') {
    grille(8, 4, 0xc4c1b5)
    const paint = id === '0090355' ? 0x99634f : 0x9e5642
    const x = right ? left + span - 0.09 : left + 0.09
    w.ledge(paint, x, floor + 0.08, 0.29, 0.45, 2.43, 1.21)
    shrub(w, x, 1.67, 0.58, 0.45, 0x804037)
    if (id === '0096374') {
      lintel(0xc9b798, belt + 0.27, 0.78)
      for (let k = 0; k < 5; k++) lintel(0xe4d8c3, belt + k * 0.15, 0.038)
      for (let i = 0.12; i < span; i += 0.87)
        w.ledge(0xb3a185, left + i, belt + 0.27, 0.061, 0.82, 0.17, out + 0.09)
    }
  }
  if (id === '0089034' || id === '0090762' || id === '0095772') {
    if (right) chimney(w.len - 0.36)
    if (id === '0090762' || id === '0095772') {
      const x = left + 0.19
      w.b.post(0x614933, ...w.pt(x, floor, 1.31), 1.7, 0.11)
      for (const h of [0.54, 1.18, 1.81])
        w.b.solid('crown', 0x314422, ...w.pt(x, floor + h, 1.31), 0.91, 0.71, 0.94)
    }
    lintel(id === '0089034' ? 0x746f68 : 0x876f57, top + (right ? 0.15 : -0.05), 0.105)
    if (id === '0089034') {
      for (const dir of [-1, 1]) {
        const x = u + dir * 0.34
        for (let j = -2; j <= 2; j++)
          w.b.rod(ivory, w.pt(x, floor + 1.87, 0.09), w.pt(x + 0.29 * j, floor + 2.31, 0.09), 0.037)
      }
      if (right) for (const d of [-0.27, 0.27])
        w.ledge(ivory, u + d, belt + 0.17, 0.13, 0.47, 0.08, out + 0.17)
    } else if (id === '0095772') {
      lintel(ivory, belt, 0.11)
      if (right) for (let j = 0; j < 13; j++)
        w.face('flat', 0x938270, left, belt + 0.22 * j, span, 0.022, out + 0.012)
    } else grille(3, 5, 0xe2e1d9)
  }
  if (id === '0093322') {
    for (const x of [left + 0.12, left + span - 0.12])
      for (let j = 0; j < 9; j++) w.face('flat', 0xd8b19a, x + (j % 2 ? -0.071 : 0.048), floor + 0.26 * j, 0.018, 0.13, 0.026)
    grille(4, 4, 0x9eafa0)
    lintel(0x375e3f, top + (right ? 0.19 : -0.02), 0.16)
    if (right) chimney(left + 0.7)
  }
  if (id === '0092045') {
    for (let j = 0; j < 16; j++)
      w.ledge(0x74534a, u, floor + 0.08 + 0.14 * j, 2.96, 0.039, 0.034, 0.092)
    if (right) {
      lintel(0x665048, belt + 0.56, 0.93)
      for (const dir of [-1, 1]) for (let j = 0; j < 7; j++) {
        const x = u + dir * 1.19, y = belt + 0.79 + j * 0.193
        w.b.rod(0x453638, w.pt(x - 0.2, y, out + 0.14), w.pt(x + 0.2, y + 0.29, out + 0.14), 0.043)
      }
    } else chimney(0.38)
  }
  if (id === '0074524' || id === '0094952') {
    if (right) {
      if (id === '0094952') {
        // The balcony is reached by taller glazed doors with lattice shutters.
        windows(w, u, belt + 0.06, 1.82, 2.27, out + 0.16)
        for (const sign of [-1, 1]) {
          const x = u + sign * 1.12
          w.ledge(ivory, x, belt + 1.21, 0.39, 2.4, 0.07, out + 0.19)
          for (let j = 0; j < 6; j++) for (const k of [-1, 1]) {
            const y = belt + 0.21 + j * 0.38
            w.b.rod(0xa8a399, w.pt(x - 0.16, y + k * 0.16, out + 0.24), w.pt(x + 0.16, y - k * 0.16, out + 0.24), 0.03)
          }
        }
      }
      for (let i = -4; i <= 4; i++) {
        const pos = u + i * 0.31
        w.b.rod(0x564e4c, w.pt(pos - 0.14, belt + 0.17, 0.85), w.pt(pos + 0.14, belt + 0.87, 0.85), 0.034)
      }
    } else if (id === '0094952') {
      const cap = 0xd7cab2
      w.ledge(cap, u, top + 0.21, 1.87, 0.53, 0.3, 0.2)
      w.b.triangle('flat', cap, w.pt(u - 0.97, top + 0.47, 0.36), w.pt(u + 0.97, top + 0.47, 0.36), w.pt(u, top + 1.02, 0.36))
      for (const sign of [-1, 1]) for (let k = 0; k < 5; k++)
        w.ledge(cap, u + sign * 1.78, belt + 0.28 + k * 0.59, 0.32, 0.39, 0.09, out + 0.05)
    }
    const x = right ? left + 0.01 : left + 0.19
    shrub(w, x, 1.16, right ? 0.79 : 0.83, id === '0094952' ? 1.95 : 0.79)
  }
  if (id === '0090053') {
    if (!right) {
      for (let h = 0; h <= 4; h++) lintel(0x967e69, belt + h * 0.14, 0.045)
      chimney(0.73, 0xcbb396)
    } else {
      for (let k = 0; k < 4; k++) shrub(w, left + 0.58 + k * 0.9, 1.06, 0.76, 0.54)
    }
  }
  if (id === '0099665') {
    for (let j = 0; j < 14; j++) w.ledge(0x235445, u, floor + 0.14 + 0.16 * j, 2.87, 0.023, 0.026, 0.087)
    if (!right) w.ledge(0x5c5b58, u, top + 0.38, 0.26, 0.44, 0.08, 0.42)
    for (let j = -7; j <= 7; j++) w.ledge(0xd8d6d1, u + j * 0.22, top - 0.15, 0.026, 0.44, 0.038, out + 0.02)
  }
  if (id === '0093644') {
    grille(7, 4, 0xc1c6c6)
    if (right) {
      for (const x of [0.16, span - 0.16]) w.ledge(ivory, x, (belt + top) / 2, 0.12, top - belt, 0.13, 0.82)
      for (let i = -6; i <= 6; i++) w.ledge(ivory, u + i * 0.22, belt + 0.49, 0.03, 0.89, 0.043, 0.84)
    } else {
      chimney(0.37)
      shrub(w, 0.27, 1.26, 0.75, 0.51)
    }
  }
  if (id === '0092001' && !right) {
    grille(3, 4, ivory, floor + 2.66, 1.93)
    for (let j = 0; j < 6; j++) shrub(w, 0.26 + j * 0.74, 2.18, 0.92, 0.48, 0x405924)
  }
  if (id === '0084042') {
    if (!right) grille(3, 3, ivory, floor + 2.66, 2.04)
    else w.ledge(ivory, u, belt - 0.05, span + 0.23, 0.13, 0.66, 0.28)
  }
  if (id === '0077089') {
    if (!right) {
      for (let j = 0; j < 13; j++) lintel(0x523a37, floor + 2.08 + j * 0.21, 0.031)
      chimney(0.34)
    }
    w.ledge(0xd6c3a8, u, top + 0.32, 0.25, 0.25, 0.12, 0.41)
  }
  if (id === '0039992') {
    if (!right) {
      grille(4, 7, ivory, floor + 2.66, 2.15)
      chimney(0.35)
      for (const x of [u - 1.74, u + 1.74]) w.ledge(ivory, x, floor + 2.15, 0.12, 0.8, 0.13, out + 0.16)
    } else grille(4, 4, ivory)
  }
  if (id === '0088347') {
    lintel(0x858669, belt + 0.29, 0.71)
    if (!right) chimney(0.42, 0xc4ad88)
    else for (const x of [0.21, span - 0.21])
      for (let k = 0; k < 5; k++) w.ledge(ivory, x, belt + 0.34 + k * 0.57, 0.21, 0.19, 0.085, out + 0.07)
    shrub(w, right ? span - 0.05 : 0.25, 1.87, 0.79, 1.87)
  }
}

// Front rooms on Sylvan step out separately, even over paired drives.
// Use the same local axes as the windows so the trim follows each setback.
function sylvanTrim(w: Wall, id: string, right: boolean, x: number, span: number,
  floor: number, bottom: number, top: number, out: number, width: number, height: number) {
  const y = bottom + 0.68, left = x - span / 2, middle = y + height / 2
  const tile = (rise: number, color: number) => {
    const a = top + 0.04, end = out + 0.45, back = end - 2.35
    const slope = (u: number, t: number) => w.pt(u, a + rise * t, end - 2.35 * t)
    w.b.quad('flat', color, slope(left, 0), slope(left + span, 0), slope(left + span, 1), slope(left, 1))
    for (const u of [left, left + span])
      w.b.triangle('flat', color, slope(u, 0), slope(u, 1), w.pt(u, a, back))
    w.ledge(color, x, a + rise / 2, span, rise, 0.06, back)
    for (let k = 0; k <= 20; k++) {
      const u = left + span * k / 20
      w.b.rod(color + 0x0b0704, slope(u, 0), slope(u, 1), 0.083)
    }
  }
  const shutters = (color: number) => {
    for (const s of [-1, 1]) {
      const u = x + s * (width / 2 + 0.23)
      w.ledge(color, u, middle, 0.43, height, 0.06, out + 0.05)
      for (let j = 1; j < 13; j++)
        w.ledge(ivory, u, y + j * height / 13, 0.42, 0.055, 0.075, out + 0.09)
    }
  }
  const divides = (count: number) => {
    for (let j = 1; j < count; j++)
      w.ledge(ivory, x - width / 2 + width * j / count, middle, 0.032, height, 0.045, out + 0.085)
  }
  const belt = floor + 2.68
  if (id === '0068535') {
    tile(0.52, 0x793e33)
    if (right) {
      for (let k = 0; k < 15; k++)
        w.ledge(0x8e4539, x, belt + 0.12 + k * 0.18, span, 0.025, 0.035, out + 0.03)
      w.ledge(0xd48b72, x, y - 0.12, width + 0.32, 0.16, 0.52, out + 0.23)
    }
  } else if (id === '0063019') {
    shutters(0x584e46)
    divides(4)
    for (let k = 0; k < 5; k++)
      w.ledge(0x957457, x, belt + 0.135 * k, span, 0.018, 0.04, out + 0.19)
    for (const s of [-1, 1])
      w.ledge(0xf0dfcc, x + s * (span / 2 - 0.09), middle, 0.14, height + 0.8, 0.13, out + 0.07)
  } else if (id === '0067700' || id === '0069518') {
    tile(id === '0067700' ? 0.69 : 1.08, id === '0067700' ? 0x63564c : 0x803d34)
    if (!right && id === '0067700') shutters(0x8d887e)
    if (!right && id === '0069518') {
      w.ledge(ivory, x, belt - 0.03, span + 0.12, 0.27, 1.35, 0.56)
      for (const h of [0.13, 0.53, 0.99]) w.ledge(ivory, x, belt + h, span, 0.077, 0.081, 1.16)
      for (const s of [-1, 1]) w.ledge(ivory, x + s * (span / 2 - 0.13), (top + belt) / 2, 0.16, top - belt, 0.23, 1.09)
      for (let k = -8; k <= 8; k++) w.ledge(ivory, x + k * 0.18, belt + 0.49, 0.054, 0.93, 0.055, 1.16)
    }
  } else if (id === '0063656' || id === '0069522') {
    if (right === (id === '0069522')) {
      w.ledge(ivory, x, top + 0.38, 0.51, 0.54, 0.15, 0.61)
      for (let k = 0; k < 4; k++)
        w.ledge(0x72675d, x, top + 0.22 + k * 0.1, 0.33, 0.043, 0.06, 0.7)
    }
    w.ledge(ivory, x, belt, span, 0.12, 0.84, 0.35)
    for (const s of [-1, 1]) w.ledge(coal, x + s * (span / 2 - 0.27), belt - 0.33, 0.095, 0.21, 0.13, 0.12)
  } else if (id === '0044691' || id === '0087862') {
    const gray = id === '0044691'
    tile(gray ? 1.8 : 0.63, gray ? 0x595454 : 0x7e7565)
    divides(4)
    for (let k = 0; k < 8; k++)
      w.ledge(gray ? 0x686568 : 0x596444, left + 0.22 + k * span / 8, belt + 0.27, 0.025, 0.68, 0.05, out + 0.18)
    if (gray && right) {
      w.ledge(0xcbbfb2, span - 0.19, top + 0.16, 0.69, 4.78, 0.94, -1.91)
      w.ledge(0x6d453c, span - 0.19, top + 2.56, 0.79, 0.14, 1.04, -1.91)
      shrub(w, 0.15, 1.04, 1.35, 2.28)
      for (let k = 0; k < 5; k++) shrub(w, span - 0.14, 0.62 + k * 0.79, 0.88, 0.87)
    }
    if (!gray && !right) {
      w.ledge(brick, 0.14, floor + 0.48, 0.57, 1.04, 0.69, 0.57)
      for (let j = 0; j < 8; j++)
        w.ledge(0xbf8a7d, 0.14, floor + 0.12 * j, 0.58, 0.016, 0.7, 0.57)
    }
  } else if (id === '0068393') {
    tile(0.7, 0x505361)
    w.ledge(ivory, x, belt - 0.04, span, 0.14, 0.77, 0.36)
    for (const s of [-1, 1]) {
      w.ledge(ivory, x + s * (span / 2 - 0.05), (top + belt) / 2, 0.092, top - belt, 0.22, out + 0.04)
      w.ledge(coal, x + s * 1.01, floor + 0.28, 0.41, 0.14, 0.04, 0.1)
    }
    divides(4)
    for (let j = 1; j < 7; j++)
      w.ledge(ivory, x, y + j * height / 7, width, 0.021, 0.04, out + 0.09)
  } else if (id === '0070394') {
    if (right) {
      tile(1.27, 0x7d403b)
      for (const s of [-1, 1]) for (let j = 0; j < 4; j++)
        w.ledge(0xcf7370, x + s * (span / 2 - 0.24), y - 0.07 + 0.57 * j, 0.29, 0.26, 0.065, out + 0.07)
    }
    divides(12)
    w.ledge(0xad4336, x, floor + 1.54, 0.39, 0.16, 0.03, 0.09)
  } else if (id === '0062298') {
    // Horizontal blue siding turns onto the return over both garages.
    w.ledge(0x4b7390, x, belt + 0.31, span, 0.94, 0.53, out + 0.24)
    for (let k = 0; k <= 4; k++)
      w.ledge(0x7694a6, left + k * span / 4, belt + 0.31, 0.06, 0.94, 0.06, out + 0.53)
    for (let k = 0; k < 5; k++)
      w.ledge(0x345166, x, belt - 0.12 + k * 0.19, span, 0.017, 0.04, out + 0.52)
    for (let k = -1; k <= 1; k++) for (let row = 0; row < 4; row++) {
      if (row === 2) continue
      const u = x + k * 0.98, h = floor + 0.31 + row * 0.6
      w.ledge(0xebe4d6, u, h, 0.75, 0.34, 0.032, 0.09)
      for (const s of [-1, 1]) w.b.rod(coal, w.pt(u, h + 0.07, 0.12), w.pt(u + s * 0.32, h - 0.06, 0.12), 0.032)
    }
    divides(4)
  } else if (id === '0064750') {
    if (right) shutters(0x756b5e)
    else divides(4)
    w.ledge(ivory, x, belt - 0.08, span, 0.12, 0.6, out + 0.17)
  } else if (id === '0090213') {
    if (right) {
      for (let k = 0; k < 9; k++) {
        const h = floor + 0.22 * k
        w.ledge(0xe6ad94, x, h, span, 0.018, 0.02, 0.033)
        for (let j = 0; j < 6; j++)
          w.ledge(0xe6ad94, left + (j + 0.25 + k % 2 * 0.5) * span / 6, h + 0.11, 0.019, 0.22, 0.024, 0.033)
      }
      w.ledge(0x486135, x, bottom + 0.12, width, 0.3, 0.53, 0.31)
    }
    for (const side of [-1, 1]) w.ledge(0x655a56, x + side * (width / 2 + 0.06), middle, 0.15, height + 0.2, 0.23, out + 0.07)
    w.ledge(coal, x, y - 0.06, width + 0.26, 0.12, 0.34, out + 0.11)
  } else if (id === '0084830') {
    if (right) {
      w.face('flat', 0x915447, 0, floor - 0.12, span, 0.9, 0.06)
      for (let j = 0; j < 12; j++)
        w.ledge(0x394844, left + (j + 0.5) * span / 12, (floor + top + 0.8) / 2, 0.032, top - floor - 0.8, out + 0.09, out / 2)
    } else w.ledge(0x3a4545, x, belt + 0.33, span, 0.14, 0.09, out + 0.08)
  } else if (id === '0084569') {
    w.ledge(ivory, x, y - 0.16, width + 0.36, 0.18, 0.43, out + 0.19)
    if (right) w.ledge(0x27412c, x, floor + 0.73, 2.78, 1.45, 1.13, 1.06)
    else for (let k = 0; k < 16; k++)
      w.ledge(0xc2b29c, left + (k + 0.5) * span / 16, (belt + top) / 2, 0.02, top - belt, 0.03, out + 0.012)
  } else if (id === '0084239') {
    if (!right) tile(0.58, 0x6f433f)
    else {
      w.ledge(0x49542d, x, floor + 0.55, 3.65, 1.18, 1.17, 1.17)
      w.ledge(0x606f39, x, floor + 1.37, 2.64, 0.67, 0.96, 0.94)
    }
  } else if (id === '0096648' && right) {
    for (const s of [-1, 1]) {
      const u = x + s * (span / 2 - 0.33)
      w.ledge(0x96a1bb, u, middle, 0.67, height + 1.03, 0.12, out + 0.08)
      for (let j = 0; j <= 5; j++) w.ledge(coal, u, y - 0.27 + j * 0.52, 0.68, 0.034, 0.08, out + 0.14)
    }
    for (let k = 0; k < 6; k++) {
      const u = x - 1.45 + k * 0.48
      for (const s of [0, 1])
        w.b.rod(coal, w.pt(u, bottom + 0.56 * s, 0.43), w.pt(u + 0.48, bottom + 0.56 * (1 - s), 0.43), 0.041)
    }
  }
}

// Leave any independently mapped elevations in place. Narrow passages
// between the houses should not acquire a second apartment frontage.
function houseSide(w: Wall, paint: number, base: number, top: number, mapped: boolean) {
  if (mapped) return false
  w.face('flat', paint, 0, base, w.len, top - base)
  w.ledge(0x796f65, w.len / 2, top, w.len, 0.14, 0.25)
  if (w.len > 7) {
    const count = Math.floor(w.len / 5)
    for (let i = 0; i < count; i++) windows(w, ((i + 0.5) * w.len) / count, top - 1.87, 1.45, 0.99, 0.03)
    w.ledge(ivory, 0.25, (base + top) / 2, 0.08, top - base, 0.09, 0.08)
  }
  return true
}

// These corner lots have entrances on a second street. The short wings
// and setbacks are measured separately from the long side elevations.
function eucalyptusCorner(w: Wall, id: string, edge: number, base: number, top: number) {
  const cream = 0xe6d8c2
  const [x, , z] = w.pt(w.len / 2, 0)
  const y = w.b.at(x, z)
  const wall = (paint: number) => {
    w.face('flat', paint, 0, base, w.len, top - base)
    w.ledge(0x66564c, w.len / 2, top, w.len + 0.23, 0.16, 0.64)
  }
  const doors = (mid: number, double: boolean, depth: number) => {
    const f = { edge, width: w.len, drive: 0, paint: cream, door: 0xe2d7c6 }
    const half = double ? 3.4 : 1.7
    for (const off of double ? [-1.57, 1.57] : [0]) {
      const u = mid + off
      garage(w, { ...f, panels: 'solid' }, u, 2.89, y + 2.68)
      for (const d of [-0.89, 0, 0.89]) {
        for (let j = -2; j <= 2; j++)
          w.b.rod(coal, w.pt(u + d, y + 1.88, 0.09), w.pt(u + d + j * 0.18, y + 2.27 - 0.05 * j * j, 0.09), 0.057)
      }
    }
    paving(w, mid - half, mid + half, depth, 0xcbbca8)
  }
  if (id === '0026635' && edge === 2 && Math.abs(w.len - 15.6) < 0.18) {
    const wide = { edge, width: w.len, drive: 0, paint: cream, door: ivory, panels: 'solid' } as const
    garage(w, wide, 3.67, 5.97, y + 2.7)
    paving(w, 0.3, 7.04, 2.5, 0xcbbca8)
    windows(w, 10.55, y + 0.92, 3.39, 1.66, 0.13)
    for (const u of [9.14, 10.59, 12]) shrub(w, u, 0.86, 1, 0.61)
    paving(w, 7.3, w.len, 2.1, 0x758849)
    for (const u of [13.19, 14.11, 15.12]) shrub(w, u, 0.91, 1.89, 2.96)
    return true
  }
  if (id === '0021146' && [0, 5, 6].includes(edge)) {
    wall(cream)
    if (edge === 0) {
      doors(6.58, false, 2.67)
      paving(w, 0, 4.8, 3.2, 0x849357)
      for (const u of [0.43, 1.75, 3.15, 4.28]) shrub(w, u, 1.13, 1.22, 1.32)
      windows(w, 2.27, top - 2.08, 2.2, 1.54, 0.09)
      windows(w, 6.58, top - 2.21, 3.4, 1.62, 0.14)
    } else if (edge === 5) {
      doors(3.55, true, 2.45)
      w.face('flat', 0x9c9a80, 3.23, y + 3.02, w.len - 3.23, top - y - 3.02, 0.02)
      for (let h = y + 3.12; h < top; h += 0.22)
        w.face('flat', 0x74725c, 3.23, h, w.len - 3.23, 0.017, 0.031)
      w.ledge(0x524940, 8.01, top - 0.07, 10.28, 0.19, 0.87, 0.38)
      for (const u of [4.72, 10.22]) for (const d of [-1, 1])
        w.ledge(ivory, u + d * 1.01, top - 1.35, 0.23, 1.45, 0.11, 0.08)
      for (const u of [4.72, 10.22]) windows(w, u, top - 2.06, 1.74, 1.42, 0.11)
      w.ledge(ivory, 3.6, y + 2.97, 7.11, 0.1, 0.14, 0.16)
      for (let u = 0.15; u < 3.15; u += 0.26) w.ledge(ivory, u, y + 3.44, 0.044, 0.88, 0.06, 0.16)
      w.ledge(ivory, 1.59, y + 3.9, 3.18, 0.06, 0.08, 0.16)
      for (const u of [8.8, 11.14]) {
        windows(w, u, y + 1.36, 0.94, 1.36, 0.1)
        for (let i = -2; i <= 2; i++) w.ledge(coal, u + 0.16 * i, y + 2.04, 0.028, 1.29, 0.04, 0.15)
        shrub(w, u - 0.11, 0.88, 1.58, 1.4)
      }
      paving(w, 7.01, w.len, 1.46, 0x78894e)
    } else {
      w.face('flat', 0x4b3932, 0.56, y + 0.79, 1.25, 2.22, 0.04)
      for (let n = 0; n < 5; n++) w.ledge(brick, 1.2, y + 0.16 * n, 1.58, 0.19, 0.29, 1.31 - n * 0.29)
      for (const u of [3.4, 7.7]) windows(w, u, y + 1.48, 2.36, 1.57, 0.1)
    }
    return true
  }
  const hedge = id === '0016964' && edge === 7
  if (!hedge && !(id === '0021397' && edge === 5)) return false
  wall(hedge ? 0xf1ebdc : cream)
  if (!hedge) w.face('flat', 0x524342, 0, y + 2, 4.65, top - y - 2, 0.05)
  for (const u of [0.25, 0.75]) windows(w, w.len * u, top - 2.64, 3.3, 1.96, 0.14)
  paving(w, 0, w.len, hedge ? 2 : 2.64, hedge ? 0xa85a41 : 0x788852)
  if (hedge) {
    for (const u of [1.75, 6.88]) {
      w.ledge(cream, u, top + 0.34, 0.79, 0.89, 0.93, -1.72)
      w.ledge(coal, u, top + 0.83, 0.92, 0.12, 0.98, -1.72)
    }
    for (const u of [0.25, 0.75]) {
      for (let i = 1; i < 5; i++) w.ledge(ivory, w.len * u, top - 2.64 + i * 0.39, 3.19, 0.033, 0.03, 0.22)
    }
    for (let i = 0; i < 9; i++) {
      const [a, , b] = w.pt(1.93 + i * 0.75, 0, 1.02)
      const h = 3.18 - Math.abs(i - 4) * 0.04
      w.b.solid('ball', 0x2d481e, a, w.b.at(a, b) + h * 0.42, b, 2.65, h, 1.88, w.yaw)
    }
  } else {
    w.ledge(cream, 0.39, top + 0.3, 0.72, 1.25, 0.65, -1.15)
    for (let j = 0; j < 20; j++) w.face('flat', 0x3c3230, j * 0.23, y + 2, 0.023, top - y - 2, 0.065)
    for (const u of [0.8, 3.33, 4.56, 7.85]) shrub(w, u, 1.04, 1.4, u === 3.33 ? 2.1 : 1.6)
  }
  return true
}

function sloatHouse(w: Wall, id: string, f: SloatFront, edge: number, base: number, top: number) {
  const width = w.len
  const wing = edge === f.split?.[0]
  const expected = wing && f.split ? f.split[1] : f.width
  if (Math.abs(width - expected) > 0.1 || w.dx < 0.94) return false
  const half = width / 2
  const [x, , z] = w.pt(half, 0)
  const floor = w.b.at(x, z)
  const belt = floor + 2.59
  const cap = f.cap ?? 0x544f49
  const corner = id === '0034217'
  const splitBay = id === '0136661'
  const wide = id === '0074535'
  const garageFraction = f.rightGarage ? 0.75 : 0.25
  const center = splitBay || corner ? half : width * (wide ? 0.35 : garageFraction)
  if (f.drive) {
    const line = roadAt(sloat, f.drive)
    const cosine = line.dx * w.dx + line.dz * w.dz
    const skew = (w.dx * line.dz - w.dz * line.dx) / cosine
    const depth = ((x - line.x) * line.dz - (z - line.z) * line.dx - 10.3) / cosine
    paving(w, 0, width, depth, 0xbca995, 0, skew)
    if (!wing) {
      const spread = f.pair ? 3.18 : Math.min(1.55, half)
      paving(w, center - spread, center + spread, depth, 0xcfc2b4, 0.015, skew)
      if (id === '0086419') {
        for (const u of [0.93, 3.28]) {
          paving(w, u - 0.85, u + 0.85, depth, ivory, 0.02, skew)
          for (const d of [1.4, 3.7]) {
            const diamond = (a: number, b: number) => {
              const p = w.pt(u + a, 0, d + b)
              p[1] = w.b.at(p[0], p[2]) + 0.085
              return p
            }
            w.b.quad('flat', brick, diamond(-0.62, 0), diamond(0, 0.77), diamond(0.62, 0), diamond(0, -0.77))
          }
        }
      }
    }
  }
  w.face('flat', f.paint, 0, base, width, top - base)
  if (wing && corner) {
    w.ledge(0x975448, half, floor + 0.36, width, 0.78, 0.05)
    windows(w, 2.07, floor + 1.15, 2.79, 1.79, 0.11)
    w.ledge(0x65444a, 5.54, floor + 1.23, 1.68, 2.54, 0.11, 0.09)
    w.ledge(0x9b5862, half, top, width, 0.16, 0.53)
    shrub(w, 1.15, 0.71, 1.14, 1.15)
    return
  }
  if (f.lower) w.face('flat', f.lower, 0, base, width, belt - base, 0.014)
  if (f.lower === brick)
    for (let y = floor; y < belt; y += 0.14) w.face('flat', 0xc38373, 0, y, width, 0.016, 0.022)
  if (f.drive && !wing) {
    if (f.pair) {
      for (const side of [-1, 1]) garage(w, f, center + side * 1.57, 2.79, belt)
    } else garage(w, f, center, Math.min(width - 0.32, 2.92), belt)
  }
  if ((!corner && !wing && !splitBay) || (wing && splitBay)) {
    const entry = wing ? half : width * (wide ? 0.84 : f.rightGarage ? 0.25 : 0.756)
    const gate = id === '0129447' || id === '0132798' || wing || id === '0086419'
    const span = wide || !f.drive ? 2.81 : gate ? 1.88 : id === '0131955' ? 2.32 : 1.47
    w.face('flat', 0x352d2b, entry - span / 2, base, span, belt - base - 0.17, 0.054)
    w.ledge(f.lower ?? f.paint, entry, belt - 0.12, span + 0.31, 0.21, 0.24, 0.09)
    if (gate) {
      for (let i = 0; i <= 9; i++)
        w.ledge(0x797676, entry - span / 2 + (i * span) / 9, floor + 1.12, 0.035, 2.54, 0.045, 0.09)
      for (const h of [0.73, 1.92]) w.ledge(0x878177, entry, floor + h, span, 0.064, 0.07, 0.089)
    }
    if (!gate) {
      const offset = entry - (span > 2 ? 0.16 : 0.48)
      w.face('flat', 0x544238, offset, floor - 0.05, 0.96, 2.12, 0.065)
      w.face('flat', 0x2d383d, offset + 0.13, floor + 1.08, 0.7, 0.81, 0.078)
      w.ledge(0xcca671, offset + 0.79, floor + 0.95, 0.082, 0.082, 0.052, 0.097)
      if (span > 2) windows(w, entry - 0.74, floor + 0.82, 0.72, 1.11, 0.077, true)
    }
    if (id === '0124512' || id === '0056637') {
      for (let i = 0; i < 10; i++) {
        const arc = (k: number) =>
          w.pt(
            entry + (span / 2) * Math.cos((k * Math.PI) / 10),
            belt - 0.74 + 0.62 * Math.sin((k * Math.PI) / 10),
            0.105,
          )
        const a = arc(i),
          b = arc(i + 1)
        w.b.quad('flat', f.paint, b, a, [a[0], belt - 0.1, a[2]], [b[0], belt - 0.1, b[2]])
      }
    }
  }
  if (!f.drive) {
    for (const u of [2.53, 3.39, 4.28]) shrub(w, u, 1.05, 1.57, 1.68)
  }
  if (id === '0088580') {
    for (const u of [0.32, 3.39]) shrub(w, u, 0.98, 0.94, 1.52)
  }
  const bays = wing || splitBay ? 1 : 2
  const bay = width / bays
  for (let j = 0; j < bays; j++) {
    const mid = bay * (j + 0.5)
    const side = j === 0 ? 'left' : 'right'
    const balcony = f.balcony === side
    const peak = f.peak === side
    const out = balcony ? 0.08 : peak || wing || (f.rightGarage ? !j : j) ? 0.52 : 0.26
    const high = top - belt
    w.ledge(balcony ? 0x644d41 : f.paint, mid, belt + high / 2, bay, high, out, out / 2)
    if (id === '0132798' && j === 0) {
      for (let y = belt + 0.22; y < top; y += 0.44) w.face('flat', 0x997c6d, 0, y, bay, 0.024, out + 0.012)
    }
    if (f.siding || id === '0056637') {
      for (let y = belt + 0.1; y < top; y += 0.18)
        w.face('flat', 0x696369, bay * j, y, bay, 0.017, out + 0.012)
    }
    const span = corner ? 1.36 : wide && j ? 1.7 : peak ? 1.86 : Math.min(2.72, bay * 0.67)
    windows(w, mid, belt + (balcony ? 0.16 : 0.68), span, balcony ? 2.11 : 1.55, out + 0.04)
    if (balcony) {
      w.ledge(f.paint, mid, belt, bay, 0.18, 1.08, 0.47)
      for (let k = 0; k <= 14; k++)
        w.ledge(0x503d34, bay * (j + k / 14), belt + 0.53, 0.045, 1.05, 0.04, 0.94)
      w.ledge(0x49342f, mid, belt + 1.05, bay, 0.079, 0.09, 0.94)
      for (const k of [0.04, 0.96]) w.ledge(f.paint, bay * (j + k), belt + high / 2, 0.108, high, 0.11, 0.91)
    }
    if (id === '0056637' && j === 0) {
      for (let i = -4; i <= 4; i++)
        w.ledge(ivory, mid + i * 0.264, belt + 1.46, 0.026, 1.54, 0.03, out + 0.106)
      for (const h of [1.14, 1.74]) w.ledge(ivory, mid, belt + h, span, 0.028, 0.035, out + 0.106)
    }
    if (f.shutter)
      for (const s of [-1, 1])
        w.ledge(
          id === '0131955' ? coal : 0x55716d,
          mid + s * (span / 2 + 0.15),
          belt + 1.42,
          0.23,
          1.56,
          0.12,
          out + 0.08,
        )
    if (id === '0133317') w.ledge(0xd3bc88, mid, belt + 0.58, span + 0.13, 0.09, 0.18, out + 0.12)
    w.ledge(
      corner ? 0x9c545c : cap,
      mid,
      top,
      bay + 0.04,
      0.14,
      balcony ? 1.18 : out + 0.28,
      balcony ? 0.49 : out / 2,
    )
    if (peak) roofForm(w, { ...f, rise: 1.12 }, j * bay, bay, top, !!j, out + 0.17)
  }
  if (f.hip) roofForm(w, f, 0, width, top, false, 0.62)
  if (f.chimney && !wing) {
    const u = f.chimney
    const frontStack = wide || id === '0088580' || id === '0132376'
    const bottom = frontStack ? belt : top - 0.3
    const stackTop = top + (f.hip ? 2.1 : 1.14)
    const height = stackTop - bottom
    const breadth = wide ? 1.19 : 0.65
    const depth = frontStack ? 0.38 : -0.53
    w.ledge(f.paint, u, bottom + height / 2, breadth, height, 0.76, depth)
    w.ledge(cap, u, stackTop, breadth + 0.12, 0.11, 0.83, depth)
  }
  if (id === '0056637') {
    for (let i = 0; i < 18; i++) {
      const h = belt + 0.39 + 0.32 * Math.sin(i * 2.46) + Math.sin(i * 0.74) * 0.11
      w.b.solid(
        'crown',
        [0x672332, 0x7b1d37, 0x472129][i % 3],
        ...w.pt(4.09 + 0.195 * i, h, 1.02),
        0.83,
        0.72,
        0.84,
        w.yaw + i,
      )
    }
    for (const u of [4.06, 7.43]) shrub(w, u, 0.86, 0.72, 2.84)
  }
  if (id === '0130344') {
    for (let i = 0; i < 24; i++)
      w.ledge(
        0x845943,
        width + 0.1 + i * 0.185,
        floor + 0.82 + 0.048 * Math.sin(i * 7),
        0.16,
        1.83,
        0.08,
        -0.17,
      )
    for (const h of [0.3, 1.51]) w.ledge(0x63402f, width + 2.24, floor + h, 4.45, 0.09, 0.08, -0.11)
  }
}

export function houseFront(w: Wall, id: string, edge: number, base: number, top: number, mapped: boolean) {
  const row = sloatFronts.get(id)
  if (row) {
    if (mapped) return false
    if (edge === row.edge || edge === row.split?.[0]) return sloatHouse(w, id, row, edge, base, top) !== false
    return houseSide(w, row.paint, base, top, mapped)
  }
  // On Sloat, a covered vehicle obscures the lower story in the wall
  // crop. The garage and inset entry can be seen from the next house.
  if (id === '0137278' && !mapped) {
    if (edge === 1 && Math.abs(w.len - 12.06) < 0.2) {
      w.face('flat', 0x9e604e, 0, base, w.len, top - base)
      windows(w, 4.65, top - 2.28, 1.24, 1.37, 0.04)
      return true
    }
    if (edge !== 2 || Math.abs(w.len - 7.59) > 0.16) return false
    const [x, , z] = w.pt(3.8, 0)
    const floor = w.b.at(x, z)
    const belt = top - 3.08
    const paint = 0xe3e6e5
    w.face('flat', paint, 0, base, w.len, top - base)
    w.ledge(paint, 5.94, top - 1.49, 3.29, 3.18, 0.68, 0.34)
    w.ledge(ivory, 2.15, top - 0.1, 4.32, 0.15, 0.18, 0.09)
    w.ledge(ivory, 5.94, top - 0.015, 3.34, 0.15, 0.81, 0.38)
    windows(w, 2.18, top - 2.46, 2.41, 1.66, 0.06)
    windows(w, 5.88, top - 2.44, 1.28, 1.63, 0.7)
    w.ledge(paint, 4.38, top + 0.34, 0.52, 0.83, 0.56, -0.85)
    w.ledge(coal, 4.38, top + 0.79, 0.49, 0.14, 0.5, -0.85)
    garage(w, { edge, width: w.len, drive: 0, paint, door: 0xd5d7d6, panels: 'solid' }, 2.23, 2.92, belt)
    w.ledge(0x41403b, 5.97, (floor + belt) / 2, 1.23, belt - floor + 0.09, 0.055, 0.041)
    for (let i = 0; i < 7; i++)
      w.ledge(0x8d908b, 5.44 + i * 0.175, (floor + belt) / 2, 0.024, belt - floor, 0.043, 0.089)
    w.ledge(0xb5b5ae, 5.97, floor + 1.06, 1.2, 0.08, 0.06, 0.095)
    paving(w, 0.25, 7.17, 4.2, 0xc9b4a0)
    return true
  }
  if (id === '0026635' || id === '0021146' || id === '0016964' || id === '0021397')
    return (
      eucalyptusCorner(w, id, edge, base, top) ||
      houseSide(w, id === '0016964' ? 0xf1ebdc : 0xe6d8c2, base, top, mapped)
    )
  const f = fronts.get(id) ?? hill.get(id) ?? eucalyptusFronts.get(id) ?? sylvanFronts.get(id)
  if ((id === '0025320' && (edge === 2 || edge === 4)) || (id === '0025572' && (edge === 0 || edge === 9))) {
    const east = id === '0025320'
    const finish = east ? 0x948981 : 0xe7dfd3
    w.face('flat', finish, 0, base, w.len, top - base)
    const count = w.len > 5 ? 2 : 1
    for (let k = 0; k < count; k++) {
      const u = ((k + 0.5) * w.len) / count
      windows(w, u, top - 4.93, 2.16, 1.54, 0.12)
      if (east && (edge === 4 || k === 1)) {
        w.ledge(finish, u, top - 2.7, 3.2, 0.6, 0.66)
        for (const y of [top - 2.4, top - 1.37]) w.ledge(ivory, u, y, 3.2, 0.1, 0.12, 0.34)
        for (const off of [-1.51, 0, 1.51]) w.ledge(ivory, u + off, top - 1.9, 0.09, 1.08, 0.12, 0.34)
      } else windows(w, u, top - 2.2, 1.81, 1.56, 0.17)
      const [x, , z] = w.pt(u, 0, 0.99)
      w.ledge(0x435525, u, w.b.at(x, z) + 0.48, 2.4, 1.12, 0.96, 0.99)
    }
    return true
  }
  if (!f) return false
  const angledRoad = eucalyptusFronts.has(id) ? eucalyptus : sylvanFronts.has(id) ? sylvan : undefined
  if (f.edge !== edge && f.split?.[0] !== edge)
    return !!angledRoad && houseSide(w, f.paint, base, top, mapped)
  const split = f.split !== undefined
  const right = f.split?.[0] === edge
  const width = w.len
  const expectedWidth = right && f.split ? f.split[1] : f.width
  if (Math.abs(width - expectedWidth) > 0.18) return false
  const [x, , z] = w.pt(width / 2, 0)
  const floor = w.b.at(x, z),
    belt = floor + 2.68,
    trim = f.timber ? 0x572f24 : ivory
  const facingOcean = !f.drive && width > 18
  // A driveway ends at the back of the public walk, never in the road.
  if (f.drive) {
    const line = roadAt(angledRoad ?? (hill.has(id) ? panorama : clearfield), f.drive)
    const setback = Math.abs((x - line.x) * line.dz - (z - line.z) * line.dx)
    const angled = !!angledRoad
    const cosine = angled ? w.dx * line.dx + w.dz * line.dz : 1
    // A changed outline may put the old edge index on a side wall.
    // Never extend its driveway along the street or into the building.
    if (angled && Math.sign(f.drive) * cosine > -0.8) return false
    const depth = Math.max(0, setback - (angledRoad === sylvan ? 6.44 : 7.5)) / Math.abs(cosine)
    const skew = angled ? (w.dx * line.dz - w.dz * line.dx) / cosine : 0
    const strip = (a: number, b: number, color: number, lift = 0) => paving(w, a, b, depth, color, lift, skew)
    const singleRight = f.single && right !== !!f.rightGarage
    const grass = singleRight || (f.single && !split)
    strip(0, width, grass ? 0x809451 : 0xc4b4a3)
    // The single drives run on the recessed half. Carry the lawn out
    // beside them and keep the concrete walk at the side stairs.
    if (angledRoad === sylvan && f.single && !right) {
      strip(-1.24, 0.22, 0x738544, 0.017)
      strip(-1.29, -0.48, 0xc3b39e, 0.028)
    }
    if (angledRoad === sylvan && split && !f.single) {
      strip(right ? 0 : width - 0.32, right ? 0.32 : width, id === '0069522' ? 0x725240 : 0x788746, 0.015)
    }
    if (id === '0069518') strip(-1.7, 0.4, 0x748644, 0.014)
    if (id === '0087862' && !right) {
      strip(-0.88, 0.36, 0x778849, 0.02)
    }
    if (f.single && !split) {
      const u = f.rightGarage ? width * 0.51 : 0.24
      strip(u, u + width * 0.46, f.apron ?? 0xd2beaa, 0.018)
    }
    if (split && !singleRight && f.apron) strip(0, width, f.apron, 0.018)
    if (!f.single && !split && !f.grass) strip(width / 2 - 0.018, width / 2 + 0.018, 0x95897d, 0.025)
    if (id === '0070394' || id === '0062298') {
      // White gravel strips edged in red between concrete drives.
      for (const mid of [0.35, width / 2, width - 0.35]) {
        strip(mid - 0.33, mid + 0.33, brick, 0.018)
        strip(mid - 0.27, mid + 0.27, ivory, 0.031)
      }
    }
    if (id === '0088347') strip(0.04, width - 0.09, 0xa15345, 0.016)
    if (id === '0092045') {
      strip(0, 0.57, 0xa74434, 0.024)
      strip(width - 0.57, width, 0xa74434, 0.024)
    }
    if (f.grass && !singleRight) {
      const positions = split ? [right ? width - 0.36 : 0.36] : [0.35, width / 2, width - 0.35]
      if (id === '0064473') {
        for (const [a, b] of [
          [0, 1.16],
          [3.7, 4.46],
          [7.42, width],
        ])
          strip(a, b, 0x798846, 0.019)
      } else for (const mid of positions) strip(mid - 0.31, mid + 0.31, 0x7d924d, 0.019)
    }
  }
  if (id === '0093322' || id === '0090762' || id === '0092045' || id === '0095772') {
    for (const u of [0.32, width / 2, width - 0.32]) shrub(w, u, 0.86, 0.81, id === '0090762' || id === '0092045' || id === '0095772' ? 1.56 : 1.03)
  }
  if (id === '0067700') {
    for (const u of [0.1, width - 0.1]) shrub(w, u, 1.05, 1.47, 2.94, 0x2d4129)
    shrub(w, width / 2, 1.28, 1.78, 3.49, 0x3f572d)
  }
  if (id === '0069518') {
    const u = width + 0.87
    const [x, , z] = w.pt(u, 0, 2.1)
    const y = w.b.at(x, z)
    w.ledge(0x62493a, u, y + 2.73, 0.22, 5.47, 0.22, 2.1)
    for (let k = 0; k < 7; k++) {
      const size = 2.15 - k * 0.24
      w.b.solid('crown', k % 2 ? 0x293e24 : 0x354827, x, y + 1.4 + k * 0.81, z, size, 1.89, size, k)
      for (let j = 0; j < 5; j++) {
        const at = k + j * 1.257
        w.b.solid('crown', 0x334d2c, x + Math.cos(at) * size * 0.44, y + 1.33 + k * 0.81,
          z + Math.sin(at) * size * 0.44, size * 0.58, 0.73, size * 0.57, at)
      }
    }
  }
  if (id === '0084830' && right) {
    for (let k = 0; k < 6; k++) shrub(w, 2.32 + 0.32 * Math.sin(1.9 * k), 1.35 + 0.24 * Math.cos(1.9 * k), 0.41, 0.43 + k * 0.06, k % 2 ? 0x927784 : 0x697444)
  }
  if (id === '0068393') shrub(w, width - 0.01, 1.15, 1.55, 1.57)
  if (id === '0062298') w.ledge(f.paint, 0.42, top + 0.26, 0.62, 1.31, 0.83, -1.14)
  if (id === '0063656' || id === '0070394') shrub(w, width / 2, 1.04, 0.74, 0.88)
  // On split walls the center of each wall is a garage opening.
  if (id === '0069522' && right) shrub(w, 0.03, 1.04, 0.74, 0.88)
  if (id === '0069518') shrub(w, width / 2, 0.8, 0.66, 1.45)
  if (right && sylvanFronts.has(id) && f.single && id !== '0096648')
    for (const u of [0.68, width - 0.68]) shrub(w, u, 0.82, 0.97, 1.18)
  if ((id === '0069522' && right) || id === '0068393') {
    const u = right ? width - 0.48 : 0.44
    w.ledge(f.paint, u, top + 0.46, 0.82, 1.38, 0.81, -1.48)
    w.ledge(coal, u, top + 1.19, 0.93, 0.1, 0.92, -1.48)
  }
  if (id === '0039992' && !right) for (const u of [0.65, 1.69, 2.73, 3.77]) shrub(w, u, 1.56, 1.53, 1.12)
  if (id === '0092001') {
    shrub(w, 0.83, 0.84, 1.34, 2.44)
    shrub(w, 3.44, 1.15, 2.15, 4.41, 0x1b3829)
  }
  if (id === '0084042' && !right) for (const u of [0.87, 2.46, 4.02]) shrub(w, u, 1.23, 1.36, 1.15)
  if (id === '0095772') {
    paving(w, -6.62, 0, 5.6, 0x78874a)
    for (let i = 0; i < 20; i++)
      w.ledge(0xdfd8c7, -3.91 - i * 0.17, floor + 0.82, 0.158, 2.04, 0.13, 0.58)
    for (const y of [0.15, 1.72, 1.96]) w.ledge(ivory, -5.53, floor + y, 3.43, 0.11, 0.14, 0.65)
    for (let i = 0; i < 21; i++) w.ledge(0x90634b, -0.09 - i * 0.18, floor + 0.88, 0.17, 1.98, 0.08, 0.53)
    for (const h of [0.39, 1.45]) w.ledge(0x78513e, -1.89, floor + h, 3.8, 0.12, 0.08, 0.47)
  }
  const keep = f.photo && mapped
  if (!keep) w.face('flat', f.paint, 0, base, width, top - base)
  const skirt = f.skirt ?? (right ? f.wingBase : undefined)
  if (skirt) {
    const height = f.skirt ? 0.78 : 2.02
    w.face('flat', skirt, 0, base, width, floor + height - base, 0.012)
    if (skirt === brick)
      for (let h = floor; h < floor + height; h += 0.13) w.face('flat', 0xc78d75, 0, h, width, 0.013, 0.019)
  }
  if (facingOcean) {
    oceanCorner(w, f, floor, top, id === '0025320')
    w.ledge(trim, width / 2, top, width + 0.32, 0.17, 0.61)
    return true
  }
  if (!f.drive) {
    for (const pos of [0.26, 0.77]) windows(w, width * pos, floor + 1.68, 3.08, 1.81, 0.15)
    roofForm(w, f, 0, width, top, false)
    for (let k = 0; k < 35; k++) {
      const u = (k * width) / 35
      w.ledge(ivory, u, floor + 0.43, 0.12, 0.92, 0.08, 2.45)
    }
    for (const h of [0.18, 0.65]) w.ledge(ivory, width / 2, floor + h, width, 0.1, 0.08, 2.4)
    return true
  }
  if (f.hip) roofForm(w, f, 0, width, id === '0039992' && right ? top + 1.12 : top, right)
  if (f.jambs) {
    w.face('flat', f.jambs, 0, base, width, belt - base, 0.012)
    for (let h = floor; h < belt; h += 0.13) w.face('flat', 0xc68d6e, 0, h, width, 0.015, 0.019)
  }
  if (keep) {
    if (f.gables) for (const n of [0, 1]) roofForm(w, f, (n * width) / 2, width / 2, top, n > 0)
    if (id === '0064473') {
      w.ledge(f.paint, 0.74 * width, top + 0.14, width * 0.52, 0.29, 0.36)
      w.ledge(0xd4d5d2, 0.74 * width, top + 0.31, width * 0.52 + 0.12, 0.084, 0.46)
      w.ledge(f.paint, width * 0.25, top - 0.12, width * 0.5, 0.26, 0.32, 0.107)
      w.ledge(0xd4d5d2, width * 0.25, top + 0.028, width * 0.51, 0.085, 0.43, 0.102)
    }
    return false // Keep the aligned wall texture on this elevation.
  }
  const count = split ? 1 : 2
  const half = width / count
  for (let i = 0; i < count; i++) {
    const second = split ? right : i === 1
    const singleBay = second !== !!f.rightGarage && f.single
    const center = split
      ? right
        ? Math.min(half / 2, 2.1)
        : Math.max(half / 2, half - 2.1)
      : half * (i + 0.5)
    const ledge = second ? f.balcony === 'right' : f.balcony === 'left'
    const onSylvan = angledRoad === sylvan
    const raisedRight = onSylvan ? f.drive > 0 : f.drive < 0
    const projects = !(split && onSylvan) && second === raisedRight
    const outset = ledge ? 0.08 : projects ? 0.33 : 0.14
    const bottom = singleBay && !f.basement ? floor + 1.98 : belt
    const facePaint = id === '0092045' && second ? 0x856d61 : id === '0084830' && second ? 0x4e5e59 : f.paint
    if (singleBay && f.basement) {
      if (id === '0090053') windows(w, center, floor + 0.77, 2.86, 1.33, 0.1)
      else windows(w, center, floor + 1.24, 1.68, 0.84, 0.1)
    }
    if (f.basement && !singleBay && f.paint !== coal)
      w.face('flat', 0xe8dcc7, half * i, base, half, belt - base, 0.014)
    if (id === '0111735' && second) {
      const entry = center - 1.44
      w.ledge(ivory, entry, floor + 1.09, 1, 2.24, 0.1, 0.064)
      w.ledge(0x766d6a, entry, floor + 1.05, 0.84, 2.11, 0.08, 0.102)
      w.ledge(0xe1d299, entry + 0.31, floor + 0.94, 0.07, 0.08, 0.11, 0.13)
      paving(w, entry - 0.59, entry + 0.59, 2.65, 0xd2beaa, 0.021)
    }
    if (!singleBay) garage(w, f, center, Math.min(2.98, half - 0.68), belt)
    const shingles = id === '0064750' && !second
    w.ledge(
      shingles ? 0xac9984 : f.inset && !second ? 0x654743 : id === '0088347' && second ? 0x858766 : facePaint,
      half * (i + 0.5),
      (bottom + top) / 2,
      half,
      top - bottom,
      outset,
      0.5 * outset,
    )
    if (f.band && id !== '0062298') {
      w.ledge(f.band, half * (i + 0.5), belt + 0.3, half, 0.68, 0.18, outset + 0.07)
      for (let k = 0; k < 4; k++)
        w.ledge(f.band, half * (i + 0.5), belt + k * 0.16, half, 0.03, 0.06, outset + 0.17)
    }
    if (f.slats && second)
      for (let k = 0; k < 3; k++)
        w.ledge(ivory, center, belt + 0.16 * k, half + 0.07, 0.085, 0.18, outset + 0.05)
    if (f.shutter && id !== '0092045')
      for (const side of [-1, 1])
        w.ledge(0x705e4f, center + side * half * 0.41, bottom + 1.5, 0.26, 1.65, 0.085, outset + 0.052)
    if (f.siding && f.vertical) {
      for (let u = half * i + 0.09; u < half * (i + 1); u += 0.19)
        w.face('flat', 0xa9867e, u, bottom, 0.018, top - bottom, outset + 0.012)
    } else if (f.siding || shingles)
      for (let y = bottom + 0.07; y < top - 0.1; y += 0.2)
        w.face('flat', 0x656463, half * i, y, half, 0.019, outset + 0.013)
    const windowHeight = singleBay ? (onSylvan ? Math.min(1.96, top - bottom - 0.87) : 1.96) : Math.min(1.67, (top - bottom) * 0.61)
    const narrow = (id === '0092045' && second) || (id === '0093322' && !second) ||
      (id === '0077089' && second) || (id === '0064750' && second) || (id === '0067700' && !second) || id === '0063019' ||
      (!second && (id === '0090213' || id === '0096648' || id === '0084239' || id === '0084569' || id === '0068535'))
    const windowWidth = narrow ? 1.98 : Math.min(2.9, half * 0.73)
    windows(
      w,
      center,
      bottom + 0.68,
      windowWidth,
      windowHeight,
      outset + 0.034,
      f.paint === 0x39363b || id === '0056829' || id === '0090213' || f.timber,
    )
    if (angledRoad === eucalyptus)
      eucalyptusTrim(w, id, second, center, half, floor, top, outset, windowWidth)
    if (onSylvan) sylvanTrim(w, id, second, half * (i + 0.5), half, floor, bottom, top, outset, windowWidth, windowHeight)
    const eave =
      top +
      (id === '0084042' && second ? 0.59
        : id === '0039992' && second ? 1.12
        : !f.hip && !f.gables && (onSylvan ? projects && id !== '0070394' && id !== '0068393' : second && f.drive < 0)
          ? 0.21
          : 0)
    w.ledge(f.cap ?? trim, half * (i + 0.5), eave, half + 0.11, 0.16, 0.8 + outset, outset * 0.6)
    if (eave > top) {
      if (id === '0039992') w.ledge(f.paint, half / 2, (top + eave) / 2, half, eave - top, 4.8, outset - 2.4)
      else w.face('flat', f.paint, i * half, top, half, eave - top, outset)
    }
    if (id === '0090053' && !second) {
      roofForm(w, { ...f, rise: 1.08 }, 0, width, eave, false, 0.52)
      for (let j = -7; j <= 7; j++) {
        const height = 0.94 - Math.abs(j) * 0.12
        w.ledge(0x937b62, half + j * 0.5, eave + height / 2, 0.031, height, 0.05, 0.56)
      }
    }
    if (f.gables || f.peak === (second ? 'right' : 'left'))
      roofForm(w, { ...f, hip: id === '0090213' }, i * half, half, eave, second, onSylvan ? 0.58 : 0.28)
    if (id === '0090213' && right) {
      w.ledge(f.paint, width - 0.44, top + 0.65, 0.88, 1.73, 0.86, -2.36)
      w.ledge(coal, width - 0.44, top + 1.55, 0.99, 0.13, 1, -2.36)
    }
    if (id === '0036231' || id === '0084815') {
      if (second)
        for (let k = 0; k < 3; k++)
          w.ledge(ivory, center, belt + 0.16 * k, half + 0.07, 0.085, 0.18, outset + 0.05)
      for (const sign of [-1, 1])
        w.b.rod(
          ivory,
          w.pt(center + sign * 1.6, floor + 1.74, 0.08),
          w.pt(center + sign * 1.6, belt, outset + 0.09),
          0.095,
        )
    }
    if (id === '0061720') w.ledge(ivory, half * (i + 0.5), belt + 0.27, half, 0.55, 0.12, outset + 0.012)
    if (f.timber && second) {
      w.face('flat', 0xa26a4c, 0, floor - 0.12, half, 0.92, 0.063)
      for (const k of [0.17, 0.5, 0.83]) w.ledge(trim, half * k, floor + 1.29, 0.15, 1.28, 0.17, 0.15)
    }
    if (ledge && id !== '0069518') {
      w.ledge(trim, center, belt, 3.24, 0.16, 0.9, 0.45)
      for (const u of [-1.54, 0, 1.54]) w.ledge(trim, center + u, belt + 0.47, 0.058, 0.92, 0.06, 0.81)
      for (const h of [0.24, 0.76, 0.94]) w.ledge(trim, center, belt + h, 3.13, 0.046, 0.055, 0.82)
    }
    if (f.timber) {
      for (const u of [0.15, half - 0.15])
        w.ledge(trim, u, (bottom + top) / 2, 0.15, top - bottom, 0.14, outset)
      for (const h of [bottom, top - 0.22]) w.ledge(trim, half / 2, h, half, 0.15, 0.11, outset)
    }
  }
  return true
}

// On these two 25th Avenue walls, car masking stops partway down the
// garages. Continue the jambs to grade under the crop, without stretching
// the photograph. The fractions belong to these specific source frames.
export function entryBelowCrop(w: Wall, key: string, photo: string, base: number, start: number) {
  const brick = key === '0007692-21' && photo === '340171657850009'
  const stone = key === '0017789-0' && photo === '1526743535271228'
  if (!brick && !stone) return false
  const panel = (from: number, to: number, color: number) =>
    w.face('flat', color, w.len * from, base, w.len * (to - from), start - base, 0.044)
  const door = (from: number, to: number, color: number) => {
    panel(from, to, color)
    const [x, , z] = w.pt((w.len * (from + to)) / 2, 0)
    for (let y = w.b.at(x, z) + 0.32; y < start - 0.02; y += 0.38)
      w.face('flat', 0x53483d, w.len * from, y, w.len * (to - from), 0.024, 0.05)
  }
  w.face('flat', brick ? 0x624236 : 0x9c8c78, 0, base, w.len, start - base, 0.026)
  if (brick) {
    door(0.081, 0.257, 0x928a7f)
    panel(0.431, 0.585, 0x181514)
    door(0.642, 0.856, 0x968c7b)
    panel(0.906, 0.96, 0x28211d)
  } else {
    panel(0.16, 0.316, 0x30231f)
    door(0.471, 0.727, 0x7b6656)
    panel(0.799, 0.879, 0x4d3529)
  }
  return true
}

// The parked-car masks on these frames also remove the driveway below the
// door threshold. Register that row to grade, then continue the visible
// jambs behind the transparent areas. Coordinates refer to the source WebP.
export function maskedEntry(
  w: Wall,
  key: string,
  photo: string,
  base: number,
  floor: number,
  top: number,
) {
  const shop = key === '0080278-8' && photo === '216880086544849'
  const aqua = key === '0138258-4' && photo === '616765459721839'
  const cream = key === '0124100-6' && photo === '1107108573145113'
  if (!shop && !aqua && !cream) return
  const width = shop ? 282 : aqua ? 292 : 296
  const panel = (a: number, b: number, color: number, depth = 0.012) =>
    w.face('flat', color, (a / width) * w.len, base, ((b - a) / width) * w.len, floor + 1.9 - base, depth)
  if (shop) {
    panel(0, 167, 0x676f84)
    panel(167, width, 0x214452)
    panel(0, 31, 0x98949d, 0.025)
    panel(72, 86, 0x29242f, 0.025)
    panel(100, 131, 0x97919d, 0.025)
    panel(188, 260, 0x517e87, 0.025)
  } else if (aqua) {
    panel(0, width, 0x9f9f98)
    panel(56, 91, 0x151213, 0.025)
    panel(164, 245, 0x432c29, 0.025)
  } else {
    panel(0, 217, 0x817969)
    panel(0, 14, 0x310f0a, 0.025)
    panel(217, width, 0xa8a096)
    panel(42, 87, 0x130f10, 0.025)
    panel(139, 198, 0x837c74, 0.025)
    panel(144, 146, 0xa99f8c, 0.033)
    for (const y of [0.28, 0.7, 1.12])
      w.face('flat', 0xaaa597, (139 / width) * w.len, floor + y, (59 / width) * w.len, 0.038, 0.033)
    panel(239, 282, 0x282321, 0.025)
    for (const x of [246, 256, 266, 276])
      w.face('flat', 0x706057, (x / width) * w.len, base, 0.035, floor + 1.3 - base, 0.033)
  }
  const sill = shop ? 177 / 245 : aqua ? 193 / 242 : 171 / 225
  return top - (top - floor) / sill
}
