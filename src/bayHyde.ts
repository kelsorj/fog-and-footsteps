import type { Batch } from './geometry'

// Estimated from both Hyde approaches and both Bay approaches.
// Each far-side pole serves the two intersecting traffic phases.
const hyde = [
  { x: -725.1, z: -1539.1, dx: -1, dz: -1 },
  { x: -744.4, z: -1559.1, dx: 1, dz: 1 },
  { x: -725.1, z: -1559.1, dx: -1, dz: 1 },
  { x: -744.4, z: -1539.1, dx: 1, dz: -1 },
]

// Four approaches at Bay and Leavenworth. The traffic phase is keyed
// to the road node, independently of the estimated pole positions.
const leavenworth = [
  { x: -596.7, z: -1558.9, dx: 1, dz: 1 },
  { x: -578.5, z: -1559.1, dx: -1, dz: 1 },
  { x: -596.9, z: -1539.1, dx: 1, dz: -1 },
  { x: -578.7, z: -1539.1, dx: -1, dz: -1 },
]

const franklin = [
  { x:-1331.7, z:-1241.5, dx:1, dz:1 },
  { x:-1310.2, z:-1241.5, dx:-1, dz:1 },
  { x:-1331.7, z:-1214, dx:1, dz:-1 },
  { x:-1310.2, z:-1214, dx:-1, dz:-1 },
]
const gough = [
  { x:-1477.8, z:-1241.1, dx:1, dz:1 },
  { x:-1457.4, z:-1241.2, dx:-1, dz:1 },
  { x:-1477.7, z:-1214, dx:1, dz:-1 },
  { x:-1457.4, z:-1214.1, dx:-1, dz:-1 },
]
const buchanan = [
  { x:-1917.6, z:-1241.1, dx:1, dz:1 },
  { x:-1897.4, z:-1241.1, dx:-1, dz:1 },
  { x:-1917.8, z:-1214.1, dx:1, dz:-1 },
  { x:-1896.6, z:-1214.1, dx:-1, dz:-1 },
]

const broderick = [
  { x:-2948.5, z:-1242.4, dx:1, dz:1 },
  { x:-2927.9, z:-1240.9, dx:-1, dz:1 },
  { x:-2948.6, z:-1212.5, dx:1, dz:-1 },
  { x:-2927.8, z:-1213.3, dx:-1, dz:-1 },
]

// Lyon and the northbound highway share the triangular refuge.
const lyon = [
  { x:-3206.1, z:-1520.5, dx:1, dz:1 },
  { x:-3185.5, z:-1503.2, dx:-1, dz:1 },
  { x:-3198.4, z:-1511.6, dx:-1, dz:-1 },
]

const vanNessFrancisco = [
  { x:-1190.6, z:-1452.1, dx:1, dz:1 },
  { x:-1158.4, z:-1451.8, dx:-1, dz:1 },
  { x:-1190.4, z:-1431.4, dx:1, dz:-1 },
  { x:-1158.4, z:-1432, dx:-1, dz:-1 },
]

const francisco = [
  { x:-3180.2, z:-1447.9, dx:1, dz:1 },
  { x:-3169.1, z:-1433.1, dx:1, dz:-1 },
  { x:-3145.2, z:-1449.5, dx:-1, dz:1 },
  { x:-3125.5, z:-1430.3, dx:-1, dz:-1 },
]

const bakerChestnut = [
  { x:-3098.6, z:-1345.2, dx:1, dz:1 },
  { x:-3093.3, z:-1327.4, dx:1, dz:-1 },
  { x:-3057.6, z:-1344.5, dx:-1, dz:1 },
  { x:-3035.6, z:-1324.8, dx:-1, dz:-1 },
]

function signalArms(poles: typeof franklin) {
  return [{ ...poles[0], reach: 7.5 }, { ...poles[3], reach: -7.5 }]
}

export const bayJunctions = [
  { tile: '-5_-7', x: -1028.07, z: -1546.96, poles: [
    { x: -1037.1, z: -1556.7, dx: 1, dz: 1 },
    { x: -1019.2, z: -1556.7, dx: -1, dz: 1 },
    { x: -1037.1, z: -1537.1, dx: 1, dz: -1 },
    { x: -1019.2, z: -1537.1, dx: -1, dz: -1 },
  ] },
  { tile: '-5_-7', x: -1174.6, z: -1546.81, poles: [
    { x: -1191.4, z: -1558.1, dx: 1, dz: 1 },
    { x: -1158.2, z: -1557, dx: -1, dz: 1 },
    { x: -1192, z: -1535, dx: 1, dz: -1 },
    { x: -1158.2, z: -1536.4, dx: -1, dz: -1 },
  ] },
  { tile: '-4_-7', x: -880.9, z: -1547.11, poles: [
    { x: -889.9, z: -1557.1, dx: 1, dz: 1 },
    { x: -873.3, z: -1557.6, dx: -1, dz: 1 },
    { x: -889.9, z: -1537, dx: 1, dz: -1 },
    { x: -873.3, z: -1537.3, dx: -1, dz: -1 },
  ] },
  // Beach and Hyde. Pole positions estimated from the four curb returns.
  { tile: "-3_-8", x: -735.24, z: -1759.05, poles: [
    { x: -744.7, z: -1768.7, dx: 1, dz: 1 },
    { x: -727.3, z: -1766.6, dx: -1, dz: 1 },
    { x: -744.8, z: -1749.4, dx: 1, dz: -1 },
    { x: -725.5, z: -1749.9, dx: -1, dz: -1 },
  ] },
  { tile: "-3_-7", x: -734.63, z: -1549.14, poles: hyde },
  { tile: "-5_-6", x: -1174.43, z: -1441.14, poles: vanNessFrancisco, arms: signalArms(vanNessFrancisco) },
  { tile: "-13_-7", x: -3196.01, z: -1496.74, poles: lyon, arms: [{ ...lyon[0], reach: 8 }] },
  { tile: "-13_-6", x: -3154.73, z: -1440.04, poles: francisco, arms: signalArms(francisco) },
  { tile: "-13_-6", x: -3067.5, z: -1335.69, poles: bakerChestnut, arms: signalArms(bakerChestnut) },
  { tile: "-12_-5", x: -2938.15, z: -1226.22, poles: broderick, arms: signalArms(broderick) },
  { tile: "-8_-5", x: -1907.61, z: -1227.04, poles: buchanan, arms: signalArms(buchanan) },
  { tile: "-6_-5", x: -1467.58, z: -1227.33, poles: gough, arms: signalArms(gough) },
  { tile: "-6_-5", x: -1320.92, z: -1227.41, poles: franklin, arms: signalArms(franklin) },
  { tile: "-5_-5", x: -1174.55, z: -1227.49, poles: [
    { x: -1192, z: -1241, dx: 1, dz: 1 },
    { x: -1157, z: -1240.6, dx: -1, dz: 1 },
    { x: -1191.4, z: -1213.8, dx: 1, dz: -1 },
    { x: -1157.8, z: -1223.5, dx: -1, dz: -1 },
  ] },
  { tile: "-3_-7", x: -587.76, z: -1549.21, poles: leavenworth },
]
export const bayPoles = bayJunctions.flatMap(j => j.poles)

export function baySignals(b: Batch) {
  // Utility poles and the paired crossarms seen from Leavenworth.
  for (const [x,z] of [[-577.8,-1539.6],[-597.83,-1566.8]]) {
    const y = b.at(x,z)
    b.post(0x614839,x,y-0.2,z,11.6,0.26)
    for (const h of [9.3,11]) {
      b.box(0x5b4735,x,y+h,z,2.62,0.13,0.15)
      for (const d of [-1,0,1]) b.post(0x636966,x+d,y+h,z,0.27,0.1)
    }
  }
  // Keep the span in this tile's near batch. Sag is estimated.
  const south = b.at(-577.8,-1539.6)
  const north = b.at(-597.83,-1566.8)
  for (const offset of [-1, 0, 1]) {
    const wire = (t: number): [number, number, number] => [
      -577.8 + offset - 20.03*t,
      south + (north-south)*t + 11.24 - 2.8*t*(1-t),
      -1539.6 - 27.2*t,
    ]
    for (let i=0; i<6; i++) b.rod(0x312e28,wire(i/6),wire((i+1)/6),0.028)
  }
  baySignalPosts(b, '-3_-7')
}

export function baySignalPosts(b: Batch, tile: string) {
  if (tile === "-5_-7") fortMasonGate(b)
  for (const junction of bayJunctions) {
    if (junction.tile !== tile || !junction.arms) continue
    bayMasts(b, junction.arms)
    if (junction.poles === vanNessFrancisco) {
      // South median tree visible looking down Van Ness from Francisco.
      const x = -1174.8, z = -1421.5, y = b.at(x,z)
      b.post(0x584536,x,y,z,5.6,0.32)
      b.solid('crown',0x435833,x,y+6,z,6.2,5.1,6.5)
      b.solid('crown',0x52683e,x+1.2,y+7,z+1,4.8,4.5,5)
      continue
    }
    if (junction.poles === bakerChestnut || junction.poles === francisco || junction.poles === lyon) continue
    const center = junction.x
    for (const side of [-1,1]) {
      // The west divider curves toward Richardson and has no hedge.
      if (junction.poles === broderick && side < 0) continue
      const z=junction.z-(side<0?0.16:0.38)
      const x=center+side*12
      const y=b.at(x,z)
      b.post(0x666865,x,y,z,8.6,0.18)
      for(const sign of [-1,1]) {
        b.rod(0x696b69,[x,y+8.52,z],[x,y+9.23,z+sign*3.1],0.095)
        b.box(0x666a65,x,y+9.23,z+sign*3.1,0.37,0.17,0.94)
      }
      for(let i=0;i<19;i++) {
        const u=x+side*(i+0.9)
        b.solid('crown',i%2?0x465331:0x526035,u,b.at(u,z)+0.39,z,1.42,0.73,0.96)
      }
    }
  }
  for (const { x, z, dx, dz } of bayJunctions.filter(j => j.tile === tile).flatMap(j => j.poles)) {
    const y = b.at(x, z)
    // At Larkin both lamps stand on the east side of the crossing.
    const tall = tile === "-4_-7" ? dx === -1 : tile !== "-5_-7" && dx === dz
    b.post(0x515453, x, y, z, tall ? 7.8 : 5.1, 0.16)
    b.post(0x494946, x, y, z, 0.6, 0.32)
    if (tall) {
      b.rod(0x575956, [x,y+7.7,z], [x,y+8.35,z+dz*2.7], 0.09)
      b.box(0x62625b, x, y+8.35, z+dz*2.7, 0.35, 0.14, 0.83)
    }
    b.box(0x242c28, x+dx*0.22, y+4, z, 0.4, 1.39, 0.48)
    b.box(0x242c28, x, y+4, z+dz*0.22, 0.48, 1.39, 0.4)
    for (const h of [3.56,4,4.44]) {
      b.rod(0x151a18, [x+dx*0.4,y+h,z], [x+dx*0.45,y+h,z], 0.34)
      b.box(0x202622, x+dx*0.54, y+h+0.18, z, 0.3, 0.04, 0.37)
      b.rod(0x151a18, [x,y+h,z+dz*0.4], [x,y+h,z+dz*0.45], 0.34)
      b.box(0x202622, x, y+h+0.18, z+dz*0.54, 0.37, 0.04, 0.3)
    }
    b.box(0x292d2b, x, y+2.6, z+dz*0.29, 0.47, 0.52, 0.46)
  }
}

// Bay approaches in the August 2025 panoramas. Mast reach and height
// estimated from the crosswalks. Keep each base behind the surveyed curb.
export const jonesArms = [
  { x: -451.8, z: -1558.7, dx: 1, reach: 6.2 },
  { x: -447.1, z: -1540.1, dx: -1, reach: -7.1 },
]

// Shared bases with the far-side heads at Polk.
export const westBayArms = [
  { ...bayJunctions[0].poles[0], reach: 7.5 },
  { ...bayJunctions[0].poles[3], reach: -7.5 },
  { ...bayJunctions[1].poles[0], reach: 7.1 },
  { ...bayJunctions[1].poles[3], reach: -7.1 },
]

export function bayMasts(b: Batch, arms: typeof jonesArms) {
  for (const {x,z,dx,reach} of arms) {
    const y = b.at(x,z)
    if (arms === jonesArms) {
      b.post(0x565957,x,y-0.15,z,5.3,0.2)
      b.post(0x424643,x,y-0.15,z,0.77,0.36)
    }
    const arc = (t: number): [number,number,number] =>
      [x,y+4.9+1.25*t*(2-t),z+reach*t]
    for (let i=0;i<6;i++) b.rod(0x656965,arc(i/6),arc((i+1)/6),0.135)
    const tip = z+reach
    b.box(0x202622,x,y+6.15,tip,0.38,1.44,0.53)
    for (const h of [5.71,6.15,6.59]) {
      b.rod(0x151a18,[x+dx*0.18,y+h,tip],[x+dx*0.25,y+h,tip],0.35)
      b.box(0x202622,x+dx*0.33,y+h+0.18,tip,0.31,0.04,0.37)
    }
  }
}

// Jones crossing, looking west (Mapillary 1317364799983866).
// The two directions read in opposite order from a single viewpoint.
export function jonesPaint(g: CanvasRenderingContext2D) {
  g.save()
  g.translate(-439.45, -1549.78)
  g.fillStyle = 'rgba(246,244,228,0.68)'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = '48px sans-serif'
  for (const direction of [-1, 1]) {
    g.save()
    g.rotate(direction * Math.PI / 2)
    g.scale(0.021, 0.053)
    for (const lane of [1.85, 5.4]) {
      g.fillText('KEEP', lane / 0.021, 1.52 / 0.053, 122)
      g.fillText('CLEAR', lane / 0.021, -1.52 / 0.053, 144)
    }
    g.restore()
  }
  g.restore()
}

// Bay at Fort Mason 21. Position estimated from the opening and street views.
function fortMasonGate(b: Batch) {
  for (let i=-2.5; i<=2.5; i++) {
    const x=-1203.45+i*1.52, z=-1557.3, y=b.at(x,z)
    const end=Math.abs(i)===2.5
    b.post(end ? 0xe1bb54 : 0x292926,x,y,z,0.91,0.14)
    b.post(0xeee5cc,x,y+0.72,z,0.06,0.15)
  }
  for (const side of [-1,1]) {
    const x=-1203.65+side*5, z=-1564, y=b.at(x,z)
    b.box(0xe7dcc3,x,y+1.1,z,1.1,2.4,1.1)
    b.box(0xf8efd9,x,y+2.32,z,1.28,0.16,1.28)
    b.post(0xf6ebd4,x,y+2.4,z,0.38,0.42)
    b.box(0xe6d9be,x+side*2.2,y+0.78,z,3.6,1.8,0.45)
    b.box(0xf7ecd3,x+side*2.2,y+1.7,z,3.7,0.13,0.55)
    for (let i=0;i<9;i++)
      b.post(0x403830,x-side*(0.58+i*0.31),y,z,1.9,0.045)
    for (const h of [0.2,1.7])
      b.box(0x403830,x-side*1.82,y+h,z,2.6,0.07,0.06)
  }
}
